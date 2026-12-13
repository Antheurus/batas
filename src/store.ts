// The corpus held in memory, parsed straight from its source files: the rules alone parse in ~8 ms, everything in ~265
// ms (7,990 entries), so a per-call hook parses what it needs and the long-lived MCP server keeps it all, re-parsing only
// files whose mtime moved. Search is semantic and lives in batasd; the SQLite + FTS5 index this replaced could only
// match words, and a database file shared between live sessions was the source of the "disk I/O error" class.
import { readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { config } from "./config.ts";
import { allSources, type Entry, type Kind, type Source } from "./corpus.ts";
import { semanticSearch } from "./semantic.ts";

const LINK_TO = /_linked to (\S+?) of ([A-Z]?\d+)_/g;
const WIKI = /\[\[([^\]]+)\]\]/g;

export type Hit = Entry & { score: number; snippet: string };

export class Store {
  private byId = new Map<string, Entry>();
  private bySource = new Map<string, { mtime: number; ids: string[] }>();

  // `cacheFile` keeps parsed entries across processes, keyed by each file's mtime: the prompt hook is a fresh process
  // per call and parsing every project's memories cost it ~25-35 ms of a 150 ms budget.
  refresh(scope: "rules" | "all" = "all", extra: Source[] = [], cacheFile?: string): { changed: number; removed: number } {
    const sources = [...allSources(scope), ...extra];
    // Entries are only as current as the parser that made them: a cache written by an older corpus.ts is dropped whole.
    const parser = cacheFile ? statSync(join(import.meta.dir, "corpus.ts")).mtimeMs : 0;
    let cache: Record<string, { mtime: number; entries: Entry[] }> = {};
    let dirty = false;
    if (cacheFile) {
      try {
        const saved = JSON.parse(readFileSync(cacheFile, "utf8")) as { parser?: number; files?: typeof cache };
        if (saved.parser === parser && saved.files) cache = saved.files;
      } catch {}
    }
    const seen = new Set<string>();
    let changed = 0;
    for (const src of sources) {
      seen.add(src.file);
      let mtime: number;
      try {
        mtime = statSync(src.file).mtimeMs;
      } catch {
        continue;
      }
      if (this.bySource.get(src.file)?.mtime === mtime) continue;
      this.drop(src.file);
      let entries: Entry[] = [];
      const cached = cache[src.file];
      if (cached?.mtime === mtime) entries = cached.entries;
      else {
        try {
          entries = src.parse();
        } catch (err) {
          console.error(`batas: failed to parse ${src.file}: ${String(err)}`);
        }
        if (cacheFile) {
          cache[src.file] = { mtime, entries };
          dirty = true;
        }
      }
      for (const e of entries) this.byId.set(e.id, e);
      this.bySource.set(src.file, { mtime, ids: entries.map((e) => e.id) });
      changed++;
    }
    if (cacheFile && dirty) {
      // Written aside and renamed in: concurrent hook processes each see a whole file, never a half-written one.
      try {
        const tmp = `${cacheFile}.${process.pid}`;
        writeFileSync(tmp, JSON.stringify({ parser, files: cache }));
        renameSync(tmp, cacheFile);
      } catch {}
    }
    let removed = 0;
    if (scope === "all") {
      for (const file of [...this.bySource.keys()].filter((f) => !seen.has(f))) {
        this.drop(file);
        removed++;
      }
    }
    return { changed, removed };
  }

  private drop(file: string) {
    for (const id of this.bySource.get(file)?.ids ?? []) this.byId.delete(id);
    this.bySource.delete(file);
  }

  get(id: string): Entry | undefined {
    const exact = this.byId.get(id);
    if (exact) return exact;
    let best: Entry | undefined;
    for (const e of this.byId.values()) if (e.id.includes(id) && (!best || e.id.length < best.id.length)) best = e;
    return best;
  }

  fullSection(e: Entry): string | undefined {
    const [family, addr] = e.id.split(":");
    const name = family ? config.familyFullText[family] : undefined;
    if (!name || !addr) return undefined;
    const ref = this.get(`ref:references/${name}#${addr.toLowerCase()}`);
    if (!ref || ref.title !== addr) return undefined;
    return ref.body.replace(/^## .*\n/, "").replace(/^_linked from [^\n]*\n+/, "").trim();
  }

  // A family item as it is shown and injected: its verbatim full-text section when that is longer than the condensed
  // item, else the item itself, so a missing reference degrades to the item and never throws.
  fullBody(e: Entry): string {
    const full = this.fullSection(e);
    return full && full.length > e.body.length ? full : e.body;
  }

  entries(kind?: Kind): Entry[] {
    const all = [...this.byId.values()];
    return kind ? all.filter((e) => e.kind === kind) : all;
  }

  memories(scope: string): Entry[] {
    return this.entries("memory").filter((e) => e.scope === scope);
  }

  memoriesInScopes(scopes: Set<string>): Entry[] {
    return this.entries("memory").filter((e) => scopes.has(e.scope));
  }

  boundMemories(repo: string, excludeScopes: Set<string>): Entry[] {
    return this.entries("memory").filter((e) => !excludeScopes.has(e.scope) && !!e.repos?.includes(repo));
  }

  links(id: string): { dst: string; kind: string }[] {
    const body = this.byId.get(id)?.body ?? "";
    return [
      ...[...body.matchAll(LINK_TO)].map((m) => ({ dst: `${m[1]}#${m[2]}`, kind: "linked_to" })),
      ...[...body.matchAll(WIKI)].map((m) => ({ dst: m[1] ?? "", kind: "wiki" })),
    ];
  }

  // Memories linked to one memory by [[name]], both ways: the ones it names and the ones naming it, resolved in its own
  // project first (1,259 of 1,318 links on 2026-11-26) and then by a name only one other project uses. Built per call
  // rather than kept beside refresh(): ~1,000 memories take a few ms, and refresh() is on the hook's hot path.
  neighbours(id: string): { id: string; dir: "to" | "from" }[] {
    const all = this.entries("memory");
    const nameOf = (e: Entry) => [e.id.slice(e.id.lastIndexOf("/") + 1), e.title.match(/^\[[^\]]*\] (.+?) — /)?.[1]].filter(Boolean) as string[];
    const local = new Map<string, string>();
    const global = new Map<string, string[]>();
    for (const e of all)
      for (const n of nameOf(e)) {
        local.set(`${e.scope}\u0000${n}`, e.id);
        global.set(n, [...new Set([...(global.get(n) ?? []), e.id])]);
      }
    const resolve = (from: Entry, raw: string) => {
      const n = raw.split("|")[0]?.split("#")[0]?.replace(/\.md$/, "").trim() ?? "";
      const other = global.get(n) ?? [];
      return local.get(`${from.scope}\u0000${n}`) ?? (other.length === 1 ? other[0] : undefined);
    };
    const targets = (e: Entry) => [...e.body.matchAll(WIKI)].map((m) => resolve(e, m[1] ?? "")).filter((x): x is string => !!x && x !== e.id);
    const self = this.byId.get(id);
    if (!self || self.kind !== "memory") return [];
    const out = new Map<string, "to" | "from">();
    for (const t of targets(self)) out.set(t, "to");
    for (const e of all) if (e.id !== id && !out.has(e.id) && targets(e).includes(id)) out.set(e.id, "from");
    return [...out].map(([nid, dir]) => ({ id: nid, dir }));
  }

  // undefined = batasd is not answering (it is started on the way); [] = it answered and nothing is close.
  async search(query: string, opts: { kinds?: Kind[]; scope?: string; limit?: number; timeoutMs?: number } = {}): Promise<Hit[] | undefined> {
    const hits = await semanticSearch(query, opts);
    if (!hits) return undefined;
    return hits.map((h) => {
      const e = this.byId.get(h.id);
      const body = e?.body ?? "";
      return {
        id: h.id,
        kind: h.kind,
        scope: h.scope,
        title: e?.title ?? h.title,
        body,
        source: h.source,
        line: e?.line ?? 1,
        score: h.score,
        snippet: body.replace(/^#+ .*\n/, "").slice(0, 240),
      };
    });
  }

  stats(): { kind: string; n: number }[] {
    const n = new Map<string, number>();
    for (const e of this.byId.values()) n.set(e.kind, (n.get(e.kind) ?? 0) + 1);
    return [...n].map(([kind, c]) => ({ kind, n: c })).sort((a, b) => b.n - a.n);
  }
}
