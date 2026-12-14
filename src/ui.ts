import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { config } from "./config.ts";
import { allMemorySources, memoryTriggers, type Entry, type Kind } from "./corpus.ts";
import { mutedIds, readFeedback, setMuted } from "./feedback.ts";
import {
  briefSubagent,
  displayTitle,
  evaluate,
  mainRepoRoot,
  memoryInScope,
  ownWords,
  repoName,
  sessionScopes,
  toAntigravity,
} from "./hook.ts";
import { readHookLog } from "./log.ts";
import { ask, requestSync, semanticSearch, type SemanticHit } from "./semantic.ts";
import { Store } from "./store.ts";
import { Triggers } from "./triggers.ts";
import { uiHtml } from "./ui-html.ts";

const MAX_BODY_BYTES = 64 * 1024;
const DEFAULT_LOG_LIMIT = 200;
const MAX_LOG_LIMIT = 1000;
const DEFAULT_SEARCH_LIMIT = 25;
const MAX_SEARCH_LIMIT = 60;
const SEMANTIC_TIMEOUT_MS = 5000;
const SYNC_TIMEOUT_MS = 30000;
const SEMANTIC_KINDS: Kind[] = ["memory", "rule", "rule-section", "project-rule", "context"];

type UiContext = {
  activeSessions: () => number;
};

type RepoInfo = {
  name: string;
  path: string;
  segment: string;
  scopes: string[];
};

const uiStore = new Store();

function refreshStore(): Store {
  uiStore.refresh("all");
  return uiStore;
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function errJson(status: number, message: string): Response {
  return json({ error: message }, status);
}

async function readJsonBody<T>(req: Request): Promise<{ ok: true; data: T } | { ok: false; res: Response }> {
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return { ok: false, res: errJson(413, `Request body exceeds ${MAX_BODY_BYTES} bytes limit`) };
  if (!raw.trim()) return { ok: false, res: errJson(400, "Request body is required") };
  try {
    return { ok: true, data: JSON.parse(raw) as T };
  } catch {
    return { ok: false, res: errJson(400, "Invalid JSON body") };
  }
}

function isLinkedWorktree(dir: string): boolean {
  try {
    return statSync(join(dir, ".git")).isFile();
  } catch {
    return false;
  }
}

function discoverRepos(): RepoInfo[] {
  const out: RepoInfo[] = [];
  for (const root of config.projectRoots) {
    if (!existsSync(root)) continue;
    const segment = basename(root).includes("BRIGHTY") ? "Brighty" : "Personal";
    for (const name of readdirSync(root).sort()) {
      if (name.startsWith(".") || name.includes("-wt-") || name.endsWith("-old")) continue;
      const dir = join(root, name);
      try {
        if (!statSync(dir).isDirectory()) continue;
      } catch {
        continue;
      }
      if (isLinkedWorktree(dir)) continue;
      out.push({ name, path: dir, segment, scopes: [...sessionScopes(dir)] });
    }
  }
  return out;
}

function shortScope(scope: string): string {
  const marker = "-ATTORIQ-";
  const idx = scope.indexOf(marker);
  return idx >= 0 ? scope.slice(idx + marker.length) : scope;
}

function serializeEntry(store: Store, e: Entry, muted: Record<string, string>, includeBody = false) {
  const isMemory = e.kind === "memory";
  const body = includeBody ? (e.kind === "rule" ? store.fullBody(e) : e.body) : e.body.slice(0, 260);
  return {
    id: e.id,
    kind: e.kind,
    scope: e.scope,
    shortScope: shortScope(e.scope),
    title: isMemory ? displayTitle(e.title) : e.title,
    triggers: isMemory ? memoryTriggers(e.title) : [],
    repos: e.repos ?? [],
    source: e.source,
    line: e.line,
    muted: muted[e.id] ?? null,
    body,
    bodyLength: e.body.length,
    ...(includeBody && isMemory ? { neighbours: store.neighbours(e.id) } : {}),
  };
}

function percentile(values: number[], p: number): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.floor(sorted.length * p));
  return sorted[idx] ?? 0;
}

function updateMemoryReposFile(file: string, repos: string[]): void {
  const projectsRoot = realpathSync(config.projectsDir);
  const resolved = realpathSync(file);
  if (!resolved.startsWith(`${projectsRoot}/`) || !resolved.endsWith(".md") || basename(resolved) === "MEMORY.md") {
    throw new Error("Refusing to edit file outside project memory directory");
  }
  const raw = readFileSync(resolved, "utf8");
  const cleanRepos = [...new Set(repos.map((r) => r.trim()).filter((r) => /^[A-Za-z0-9._-]+$/.test(r)))];
  let next: string;
  if (raw.startsWith("---\n")) {
    const end = raw.indexOf("\n---", 4);
    if (end === -1) throw new Error("Malformed frontmatter in memory file");
    const fmLines = raw.slice(4, end).split("\n").filter((l) => !/^repos:\s*/.test(l));
    if (cleanRepos.length) {
      const trigIdx = fmLines.findIndex((l) => /^triggers:\s*/.test(l));
      const repoLine = `repos: "${cleanRepos.join(", ")}"`;
      if (trigIdx >= 0) fmLines.splice(trigIdx + 1, 0, repoLine);
      else fmLines.push(repoLine);
    }
    next = `---\n${fmLines.join("\n")}${raw.slice(end)}`;
  } else if (cleanRepos.length) {
    next = `---\nrepos: "${cleanRepos.join(", ")}"\n---\n\n${raw}`;
  } else {
    next = raw;
  }
  const tmp = `${resolved}.${process.pid}.tmp`;
  writeFileSync(tmp, next, "utf8");
  renameSync(tmp, resolved);
}

function extractInjectedText(output: object): string {
  const o = output as {
    reason?: string;
    hookSpecificOutput?: { additionalContext?: string; permissionDecisionReason?: string; updatedInput?: { prompt?: string } };
  };
  return (
    o.hookSpecificOutput?.additionalContext ??
    o.hookSpecificOutput?.permissionDecisionReason ??
    o.hookSpecificOutput?.updatedInput?.prompt ??
    o.reason ??
    ""
  );
}

async function handleSimulate(req: Request): Promise<Response> {
  const parsed = await readJsonBody<{
    cwd?: string;
    event?: string;
    prompt?: string;
    command?: string;
    filePath?: string;
    code?: string;
    toolName?: string;
    reply?: string;
    useSemantic?: boolean;
    isFollowUp?: boolean;
  }>(req);
  if (!parsed.ok) return parsed.res;

  const body = parsed.data;
  const event = body.event ?? "prompt";
  if (!["prompt", "bash", "file", "subagent", "stop"].includes(event)) {
    return errJson(400, `Unsupported event "${event}". Expected: prompt, bash, file, subagent, stop.`);
  }

  const started = performance.now();
  const cwd = body.cwd?.trim() || undefined;
  const store = refreshStore();
  const triggers = Triggers.load();
  const scopes = sessionScopes(cwd);
  const repo = repoName(cwd);
  const mainRoot = mainRepoRoot(cwd);

  const allMems = store.entries("memory");
  let ownCount = 0;
  let boundCount = 0;
  for (const m of allMems) {
    const kind = memoryInScope(m, scopes, repo);
    if (kind === "own") ownCount++;
    else if (kind === "bound") boundCount++;
  }
  const excludedCount = allMems.length - ownCount - boundCount;

  const sid = `sim-${crypto.randomUUID()}`;
  const sessionFile = join(config.sessionsDir, `${sid}.json`);
  if (body.isFollowUp && repo) {
    mkdirSync(config.sessionsDir, { recursive: true });
    writeFileSync(
      sessionFile,
      JSON.stringify({
        injected: [],
        hinted: [],
        lastPrompt: [],
        muted: [],
        touched: [],
        started: Date.now(),
        bashStart: 0,
        spent: 0,
        pending: [],
        listed: [repo],
      }),
    );
  }

  let strictHits: SemanticHit[] | undefined;
  let recallHits: SemanticHit[] | undefined;
  let result: { output: object; fired: string[] } = { output: {}, fired: [] };
  let agyOutput: object = {};

  try {
    const promptText = body.prompt ?? "";
    const wantSemantic = body.useSemantic !== false && (event === "prompt" || event === "subagent") && ownWords(promptText).trim().length > 0;
    if (wantSemantic) {
      const query = ownWords(promptText).trim().slice(0, 4000);
      [strictHits, recallHits] = await Promise.all([
        semanticSearch(query, {
          kinds: SEMANTIC_KINDS,
          scope: repo,
          memoryScopes: [...scopes],
          limit: 12,
          timeoutMs: SEMANTIC_TIMEOUT_MS,
        }),
        semanticSearch(query, {
          kinds: ["memory"],
          limit: 8,
          timeoutMs: SEMANTIC_TIMEOUT_MS,
        }),
      ]);
    }

    if (event === "prompt") {
      if (!promptText.trim()) return errJson(400, "prompt is required for event=prompt");
      result = evaluate({ session_id: sid, cwd, hook_event_name: "UserPromptSubmit", prompt: promptText }, store, triggers, strictHits);
      agyOutput = toAntigravity({ event: "PreInvocation" }, result.output);
    } else if (event === "subagent") {
      if (!promptText.trim()) return errJson(400, "prompt is required for event=subagent");
      const subStore = new Store();
      subStore.refresh("rules", allMemorySources());
      result = await briefSubagent(
        { session_id: sid, cwd, hook_event_name: "PreToolUse", tool_name: "Agent", tool_input: { prompt: promptText } },
        subStore,
        strictHits,
      );
      agyOutput = toAntigravity({ event: "PreToolUse", toolName: "invoke_subagent" }, result.output);
    } else if (event === "bash") {
      const cmd = body.command?.trim() ?? "";
      if (!cmd) return errJson(400, "command is required for event=bash");
      result = evaluate({ session_id: sid, cwd, hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: cmd } }, store, triggers);
      agyOutput = toAntigravity({ event: "PreToolUse", toolName: "run_command" }, result.output);
    } else if (event === "file") {
      const filePath = body.filePath?.trim() ?? "";
      if (!filePath) return errJson(400, "filePath is required for event=file");
      const tool = body.toolName === "Read" || body.toolName === "Write" || body.toolName === "Edit" ? body.toolName : "Edit";
      const tool_input =
        tool === "Read"
          ? { file_path: filePath }
          : tool === "Write"
            ? { file_path: filePath, content: body.code ?? "" }
            : { file_path: filePath, new_string: body.code ?? "" };
      result = evaluate({ session_id: sid, cwd, hook_event_name: "PreToolUse", tool_name: tool, tool_input }, store, triggers);
      agyOutput = toAntigravity({ event: "PreToolUse", toolName: tool === "Read" ? "read_file" : tool === "Write" ? "write_file" : "edit_file" }, result.output);
    } else if (event === "stop") {
      const reply = body.reply ?? "";
      if (!reply.trim()) return errJson(400, "reply is required for event=stop");
      result = evaluate({ session_id: sid, cwd, hook_event_name: "Stop", last_assistant_message: reply }, store, triggers);
      agyOutput = toAntigravity({ event: "Stop" }, result.output);
    }
  } finally {
    try {
      if (existsSync(sessionFile)) rmSync(sessionFile, { force: true });
    } catch {}
  }

  const injectedText = extractInjectedText(result.output);
  const firedDetails = result.fired.map((id) => {
    const e = store.get(id);
    if (!e) return { id, kind: id.startsWith("cue:") ? "cue" : "guard", title: id, scope: null, relation: id.startsWith("cue:") ? "cue" : "rule" };
    const relation = e.kind === "memory" ? memoryInScope(e, scopes, repo) : "rule";
    return {
      id: e.id,
      kind: e.kind,
      title: e.kind === "memory" ? displayTitle(e.title) : e.title,
      scope: shortScope(e.scope),
      relation,
    };
  });

  const formatHit = (h: SemanticHit) => {
    const e = store.get(h.id);
    const relation = h.kind === "memory" && e ? memoryInScope(e, scopes, repo) : h.kind;
    return {
      id: h.id,
      kind: h.kind,
      scope: shortScope(h.scope),
      title: h.kind === "memory" ? displayTitle(h.title) : h.title,
      cosG: Number((h.cos.g ?? 0).toFixed(4)),
      cosE: Number((h.cos.e ?? 0).toFixed(4)),
      ref: h.ref !== undefined ? Number(h.ref.toFixed(4)) : null,
      gap: h.ref !== undefined ? Number(((h.cos.g ?? 0) - h.ref).toFixed(4)) : null,
      relation,
    };
  };

  return json({
    scopeInfo: {
      cwd: cwd ?? null,
      repo: repo ?? null,
      mainRepoRoot: mainRoot ?? null,
      scopes: [...scopes],
      ownCount,
      boundCount,
      excludedCount,
    },
    fired: firedDetails,
    bytes: injectedText.length,
    budgetBytes: config.inject.sessionBytes,
    injectedText,
    claudeOutput: result.output,
    antigravityOutput: agyOutput,
    strictHits: strictHits ? strictHits.map(formatHit) : null,
    recallHits: recallHits ? recallHits.map(formatHit) : null,
    ms: Math.round(performance.now() - started),
  });
}

const MCP_TOOL_CATALOG = [
  { name: "check", alwaysLoad: true, runnable: true, description: "Check a Bash command, file path, or intent against batas triggers and semantic lessons before acting." },
  { name: "recall", alwaysLoad: true, runnable: true, description: "Search rules, references, memories, and project docs across all repos by meaning via batasd." },
  { name: "get", alwaysLoad: false, runnable: true, description: "Fetch the full verbatim text (and [[linked]] neighbours for memories) of any entry id." },
  { name: "status", alwaysLoad: false, runnable: true, description: "Report corpus counts, batasd index state, active limits, mutes, and 24h hook telemetry." },
  { name: "record", alwaysLoad: false, runnable: false, description: "Write a project memory (with triggers and optional repos:) or draft a lesson after duplicate check." },
  { name: "mute", alwaysLoad: false, runnable: false, description: "Permanently mute or unmute a noisy rule, memory, or cue id in muted.json." },
  { name: "log_progress", alwaysLoad: false, runnable: false, description: "Prepend a session entry to a project's docs/progress.md." },
  { name: "log_changelog", alwaysLoad: false, runnable: false, description: "Prepend a versioned customer-facing release entry to docs/changelog.md." },
];

type SuiteCase = {
  id: string;
  name: string;
  category: "isolation" | "binding" | "recall" | "guard";
  repo: string;
  cwd: string;
  prompt?: string;
  command?: string;
  pass: boolean;
  ms: number;
  summary: string;
  detail: string;
  bytes: number;
  fired: string[];
};

async function handleTestSuite(): Promise<Response> {
  const started = performance.now();
  const store = refreshStore();
  const triggers = Triggers.load();
  const cases: SuiteCase[] = [];

  const runPromptCase = async (
    id: string,
    name: string,
    category: SuiteCase["category"],
    cwd: string,
    prompt: string,
    useSemantic: boolean,
    check: (r: { fired: string[]; text: string; strictHits?: SemanticHit[] }) => { pass: boolean; summary: string; detail: string },
  ) => {
    const t0 = performance.now();
    const sid = `suite-${crypto.randomUUID()}`;
    const sfile = join(config.sessionsDir, `${sid}.json`);
    const repo = repoName(cwd) ?? basename(cwd);
    const scopes = sessionScopes(cwd);
    try {
      let strictHits: SemanticHit[] | undefined;
      if (useSemantic) {
        strictHits = await semanticSearch(ownWords(prompt).trim().slice(0, 4000), {
          kinds: SEMANTIC_KINDS,
          scope: repoName(cwd),
          memoryScopes: [...scopes],
          limit: 12,
          timeoutMs: SEMANTIC_TIMEOUT_MS,
        });
      }
      const res = evaluate({ session_id: sid, cwd, hook_event_name: "UserPromptSubmit", prompt }, store, triggers, strictHits);
      const text = extractInjectedText(res.output);
      const verdict = check({ fired: res.fired, text, strictHits });
      cases.push({
        id,
        name,
        category,
        repo,
        cwd,
        prompt,
        pass: verdict.pass,
        ms: Math.round(performance.now() - t0),
        summary: verdict.summary,
        detail: verdict.detail,
        bytes: text.length,
        fired: res.fired,
      });
    } finally {
      try {
        if (existsSync(sfile)) rmSync(sfile, { force: true });
      } catch {}
    }
  };

  const repos = discoverRepos();
  const repoPath = (name: string, fallback: string) => repos.find((r) => r.name === name)?.path ?? fallback;

  const turboPath = repoPath("module-enterprise-architecture-service", "/tmp/turbo-ea-probe");
  const cctPath = repoPath("cc-toriq", "/tmp/cc-toriq-probe");
  const funnelPath = repoPath("module-cco-command-center-service-fe-v2", "/tmp/funnel-fe-probe");
  const mposPath = repoPath("mendadak-pos", "/tmp/mendadak-pos-probe");

  const turboScopes = sessionScopes(turboPath);
  const turboRepo = repoName(turboPath);
  const isForeignForTurbo = (id: string): boolean => {
    const e = store.get(id);
    if (!e || e.kind !== "memory") return false;
    return !memoryInScope(e, turboScopes, turboRepo);
  };

  await runPromptCase(
    "turbo-real-leak",
    "TurboEA: real 'terlalu AI' prompt blocks mendadak-pos & otofiliate",
    "isolation",
    turboPath,
    "ini perlu diperbaiki, jujur aja masih terlalu AI, gua pengen beneran bagus, nih ambil aja dari sini https://design4users.com/dashboard-design-concepts/",
    true,
    ({ fired, text, strictHits }) => {
      const foreignFired = fired.filter(isForeignForTurbo);
      const strictMems = (strictHits ?? []).filter((h) => h.kind === "memory");
      const foreignVecMems = strictMems.filter((h) => isForeignForTurbo(h.id));
      const pass = foreignFired.length === 0 && foreignVecMems.length === 0 && !text.includes(" · triggers:");
      return {
        pass,
        summary: pass
          ? `0 foreign memories in hook & batasd strict pool (${strictMems.length} own allowed)`
          : `Leaked ${foreignFired.length} hook / ${foreignVecMems.length} vector foreign memories`,
        detail: `fired=[${fired.join(", ")}] | batasd_strict_foreign=${foreignVecMems.length} | batasd_strict_own=${strictMems.length - foreignVecMems.length}/${strictHits?.length ?? 0}`,
      };
    },
  );

  await runPromptCase(
    "turbo-megabomb",
    "TurboEA: mega-bomb across 5 foreign repos leaks 0 memories",
    "isolation",
    turboPath,
    "gas aja jangan dibatasi, absen error, dashboard otofiliate karya seni, klipsia canva, kirim wa pakai gowa, balas dm instagram",
    true,
    ({ fired, text }) => {
      const foreignFired = fired.filter(isForeignForTurbo);
      const pass = foreignFired.length === 0 && !text.includes(" · triggers:");
      return {
        pass,
        summary: pass ? `0 foreign memories (${fired.length} global rule hints allowed)` : `Leaked foreign memories: ${foreignFired.join(", ")}`,
        detail: `fired=[${fired.join(", ")}] | bytes=${text.length}`,
      };
    },
  );

  await runPromptCase(
    "cct-gas-dibatasi",
    "cc-toriq: 'gas aja / dibatasi' blocks video-maker & mendadak-pos",
    "isolation",
    cctPath,
    "iya lah lu gas aja, jadi tolong lu TEST SE ANCUR ANCURNYA, apa yang harus dibatasi",
    true,
    ({ fired, text }) => {
      const bad = fired.filter((f) => f.includes("video-maker") || f.includes("mendadak-pos") || f.includes("otofiliate"));
      const pass = bad.length === 0 && !text.includes(" · triggers:");
      return {
        pass,
        summary: pass ? `0 foreign leaks (fired: ${fired.length ? fired.join(", ") : "none"})` : `Leaked: ${bad.join(", ")}`,
        detail: `fired=[${fired.join(", ")}] | bytes=${text.length}`,
      };
    },
  );

  await runPromptCase(
    "funnel-first-cue",
    "Funnel FE: unrelated first prompt emits 1-line cue only (no title dump)",
    "binding",
    funnelPath,
    "rapikan padding tombol di header",
    false,
    ({ fired, text }) => {
      const hasCue = fired.some((f) => f.startsWith("cue:repo:"));
      const hasBound = store.boundMemories(repoName(funnelPath) ?? "", sessionScopes(funnelPath)).length > 0;
      const pass = hasBound ? hasCue && !text.includes("memory:") && text.length < 360 : fired.length === 0;
      return {
        pass,
        summary: hasBound ? (pass ? `1-line cue only (${text.length} B), 0 memory titles dumped` : `Unexpected cue/dump: ${text.slice(0, 120)}`) : "Skipped (no Funnel FE bound memories in test fixture)",
        detail: text || "{}",
      };
    },
  );

  await runPromptCase(
    "funnel-bound-trigger",
    "Funnel FE: SSE & chart prompt lists bound Funnel BE memories cleanly",
    "binding",
    funnelPath,
    "pasang sse live streaming dan chart buat ceo di funnel",
    true,
    ({ fired, text }) => {
      const hasBound = store.boundMemories(repoName(funnelPath) ?? "", sessionScopes(funnelPath)).length > 0;
      const mems = fired.filter((f) => f.startsWith("memory:"));
      const foreign = mems.filter((m) => !m.includes("module-cco-command-center-service"));
      const pass = hasBound ? mems.length > 0 && foreign.length === 0 && !text.includes("### memory:") && !text.includes(" · triggers:") : true;
      return {
        pass,
        summary: hasBound ? (pass ? `${mems.length} bound Funnel BE memories listed (title-only, 0 foreign)` : `mems=${mems.length}, foreign=${foreign.length}`) : "Skipped (no Funnel FE fixture)",
        detail: `fired=[${fired.join(", ")}] | bytes=${text.length}`,
      };
    },
  );

  await runPromptCase(
    "mpos-own-fires",
    "Mendadak POS: own project trigger still recalls own memory",
    "binding",
    mposPath,
    "kirim email pemberitahuan ke merchant tapi ini terlalu ai",
    false,
    ({ fired, text }) => {
      const hasOwn = store.memoriesInScopes(sessionScopes(mposPath)).length > 0;
      const ownHit = fired.some((f) => f.includes("mendadak-pos/"));
      const foreign = fired.filter((f) => f.startsWith("memory:") && !f.includes("mendadak-pos/") && !store.get(f)?.repos?.includes("mendadak-pos"));
      const pass = hasOwn ? ownHit && foreign.length === 0 && !text.includes(" · triggers:") : true;
      return {
        pass,
        summary: hasOwn ? (pass ? `Own memory fired (${fired.length} items, 0 foreign, no triggers bag)` : `ownHit=${ownHit}, foreign=${foreign.length}`) : "Skipped (no mendadak-pos fixture)",
        detail: `fired=[${fired.join(", ")}] | bytes=${text.length}`,
      };
    },
  );

  // Bash destructive rule guard check
  {
    const t0 = performance.now();
    const sid = `suite-${crypto.randomUUID()}`;
    const sfile = join(config.sessionsDir, `${sid}.json`);
    try {
      const res = evaluate({ session_id: sid, cwd: cctPath, hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "git stash push -- a.ts" } }, store, triggers);
      const text = extractInjectedText(res.output);
      const pass = res.fired.includes("lessons:C18") && text.length > 0;
      cases.push({
        id: "bash-guard-c18",
        name: "Bash guard: 'git stash push' injects lessons:C18 full rule",
        category: "guard",
        repo: repoName(cctPath) ?? "cc-toriq",
        cwd: cctPath,
        command: "git stash push -- a.ts",
        pass,
        ms: Math.round(performance.now() - t0),
        summary: pass ? `lessons:C18 injected (${text.length} B)` : `Expected lessons:C18, got [${res.fired.join(", ")}]`,
        detail: `fired=[${res.fired.join(", ")}]`,
        bytes: text.length,
        fired: res.fired,
      });
    } finally {
      try {
        if (existsSync(sfile)) rmSync(sfile, { force: true });
      } catch {}
    }
  }

  // On-demand cross-project recall check (verifying recall is NOT restricted by hook isolation)
  {
    const t0 = performance.now();
    const hits = await semanticSearch("dashboard artsy otofiliate karya seni", { kinds: ["memory"], limit: 5, timeoutMs: SEMANTIC_TIMEOUT_MS });
    const hasMemories = store.entries("memory").some((m) => m.id.includes("otofiliate/dashboard-design-readable-over-artsy"));
    const found = (hits ?? []).some((h) => h.id.includes("otofiliate/dashboard-design-readable-over-artsy"));
    const pass = !hits ? false : hasMemories ? found : true;
    cases.push({
      id: "recall-cross-project",
      name: "On-demand MCP recall: cross-project search still reaches otofiliate",
      category: "recall",
      repo: "global",
      cwd: turboPath,
      prompt: "dashboard artsy otofiliate karya seni",
      pass,
      ms: Math.round(performance.now() - t0),
      summary: !hits ? "batasd offline or timed out" : pass ? `Found across projects (${hits.length} hits)` : "Cross-project recall missed otofiliate",
      detail: hits ? hits.map((h) => `${h.id} (g=${(h.cos.g ?? 0).toFixed(3)})`).join("\n") : "batasd returned undefined",
      bytes: 0,
      fired: (hits ?? []).slice(0, 3).map((h) => h.id),
    });
  }

  const passed = cases.filter((c) => c.pass).length;
  return json({
    passed,
    total: cases.length,
    allPassed: passed === cases.length,
    ms: Math.round(performance.now() - started),
    cases,
  });
}

async function handleMcpInvoke(req: Request, ctx: UiContext): Promise<Response> {
  const parsed = await readJsonBody<{ tool?: string; args?: Record<string, unknown> }>(req);
  if (!parsed.ok) return parsed.res;
  const tool = String(parsed.data.tool ?? "").trim();
  const args = parsed.data.args && typeof parsed.data.args === "object" ? parsed.data.args : {};
  const started = performance.now();
  const store = refreshStore();

  if (tool === "recall") {
    const query = String(args.query ?? "").trim();
    if (!query) return errJson(400, "recall requires a non-empty query");
    const kind = String(args.kind ?? "").trim() as Kind | "";
    const scope = String(args.scope ?? "").trim() || undefined;
    const limit = Math.min(25, Math.max(1, Number(args.limit ?? 8) || 8));
    const hits = await store.search(query, { kinds: kind ? [kind] : undefined, scope, limit, timeoutMs: SEMANTIC_TIMEOUT_MS });
    if (!hits) return errJson(503, "batasd is warming up — retry in a few seconds");
    return json({
      tool,
      ms: Math.round(performance.now() - started),
      count: hits.length,
      items: hits.map((h) => ({
        id: h.id,
        kind: h.kind,
        scope: shortScope(h.scope),
        title: h.kind === "memory" ? displayTitle(h.title) : h.title,
        score: h.score,
        snippet: h.snippet,
        neighbours: h.kind === "memory" ? store.neighbours(h.id) : [],
      })),
    });
  }

  if (tool === "check") {
    const cmd = String(args.command ?? "").trim() || undefined;
    const file = String(args.file ?? "").trim() || undefined;
    const intent = String(args.intent ?? "").trim() || undefined;
    if (!cmd && !file && !intent) return errJson(400, "check requires at least one of command, file, or intent");
    const triggers = Triggers.load();
    const matched = triggers.match({ cmd, path: file, prompt: intent, repo: file ? repoName(file) : undefined });
    const rules = matched
      .map((m) => {
        const e = store.get(m.id);
        return e
          ? { id: e.id, via: m.via, pattern: m.pattern, title: e.title, body: e.kind === "rule" ? store.fullBody(e) : e.body }
          : { id: m.id, via: m.via, pattern: m.pattern, title: m.id, body: "" };
      });
    const semantic = intent
      ? await store.search(intent, { kinds: SEMANTIC_KINDS, limit: 6, timeoutMs: SEMANTIC_TIMEOUT_MS })
      : undefined;
    return json({
      tool,
      ms: Math.round(performance.now() - started),
      matchedRules: rules,
      relatedSemantic: (semantic ?? []).map((h) => ({
        id: h.id,
        kind: h.kind,
        scope: shortScope(h.scope),
        title: h.kind === "memory" ? displayTitle(h.title) : h.title,
        score: h.score,
      })),
    });
  }

  if (tool === "get") {
    const id = String(args.id ?? "").trim();
    if (!id) return errJson(400, "get requires an entry id (e.g. gotcha:B1 or memory:...)");
    const entry = store.get(id);
    if (!entry) return errJson(404, `Entry "${id}" not found`);
    return json({
      tool,
      ms: Math.round(performance.now() - started),
      entry: serializeEntry(store, entry, mutedIds(), true),
    });
  }

  if (tool === "status") {
    const batasd = await ask<{ ok: boolean; entries?: number; synced_at?: number; syncing?: boolean; pid?: number }>({ op: "status" }, 800);
    return json({
      tool,
      ms: Math.round(performance.now() - started),
      status: {
        mcp: { endpoint: `http://${config.http.host}:3481/mcp`, pid: process.pid, activeSessions: ctx.activeSessions() },
        batasd: batasd ?? { ok: false },
        corpus: store.stats(),
        mutedCount: Object.keys(mutedIds()).length,
        limits: config.inject,
      },
    });
  }

  return errJson(400, `Tool "${tool}" is either unknown or write-only in the UI runner. Runnable tools: recall, check, get, status.`);
}

export async function handleUiRequest(req: Request, ctx: UiContext): Promise<Response> {
  const url = new URL(req.url);
  const { pathname, searchParams } = url;

  if (req.method === "GET" && (pathname === "/" || pathname === "/index.html")) {
    return new Response(uiHtml(), {
      status: 200,
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    });
  }

  if (req.method === "GET" && (pathname === "/favicon.svg" || pathname === "/logo.svg")) {
    const svgPath = join(import.meta.dir, "..", "assets", "logo-batas.svg");
    if (existsSync(svgPath)) {
      return new Response(readFileSync(svgPath, "utf8"), {
        status: 200,
        headers: { "content-type": "image/svg+xml; charset=utf-8", "cache-control": "no-cache" },
      });
    }
  }

  if (req.method === "GET" && pathname === "/api/overview") {
    const store = refreshStore();
    const muted = mutedIds();
    const feedback = readFeedback();
    const repos = discoverRepos();
    const now = Date.now();
    const rows24h = readHookLog(now - 24 * 3600 * 1000);
    const firedRows = rows24h.filter((r) => r.fired.length > 0);
    const errorRows = rows24h.filter((r) => !!r.error);
    const msList = rows24h.map((r) => r.ms);
    const byteList = firedRows.map((r) => r.bytes ?? 0);
    const allMemories = store.entries("memory");
    const boundMemoriesTotal = allMemories.filter((m) => (m.repos?.length ?? 0) > 0).length;

    const hourMs = 3600 * 1000;
    const endHour = Math.floor(now / hourMs) * hourMs;
    const startHour = endHour - 23 * hourMs;
    const buckets = Array.from({ length: 24 }, (_, idx) => {
      const ts = startHour + idx * hourMs;
      const d = new Date(ts);
      const label = `${String(d.getHours()).padStart(2, "0")}:00`;
      return { ts, label, calls: 0, fired: 0, bytesSum: 0, bytesCount: 0, ms: [] as number[] };
    });
    for (const r of rows24h) {
      const t = Date.parse(r.ts);
      const idx = Math.floor((t - startHour) / hourMs);
      if (idx < 0 || idx >= 24) continue;
      const b = buckets[idx]!;
      b.calls++;
      b.ms.push(r.ms);
      if (r.fired.length > 0) {
        b.fired++;
        b.bytesSum += r.bytes ?? 0;
        b.bytesCount++;
      }
    }
    const hourly24h = buckets.map((b) => ({
      ts: b.ts,
      label: b.label,
      calls: b.calls,
      fired: b.fired,
      avgBytes: b.bytesCount ? Math.round(b.bytesSum / b.bytesCount) : 0,
      p95Ms: Math.round(percentile(b.ms, 0.95)),
    }));

    const batasd = await ask<{ ok: boolean; entries?: number; synced_at?: number; syncing?: boolean; pid?: number }>({ op: "status" }, 800);
    return json({
      batasd: batasd ?? { ok: false },
      mcp: { host: config.http.host, activeSessions: ctx.activeSessions(), pid: process.pid },
      stats: store.stats(),
      totals: {
        entries: store.entries().length,
        memories: allMemories.length,
        boundMemories: boundMemoriesTotal,
        repos: repos.length,
        muted: Object.keys(muted).length,
        feedback: feedback.length,
      },
      activity24h: {
        calls: rows24h.length,
        fired: firedRows.length,
        errors: errorRows.length,
        p50Ms: Math.round(percentile(msList, 0.5)),
        p95Ms: Math.round(percentile(msList, 0.95)),
        avgFiredBytes: byteList.length ? Math.round(byteList.reduce((a, b) => a + b, 0) / byteList.length) : 0,
        maxFiredBytes: byteList.length ? Math.max(...byteList) : 0,
      },
      hourly24h,
      limits: {
        inject: config.inject,
        semantic: config.semantic,
        latencyBudgetMs: config.latencyBudgetMs,
      },
    });
  }

  if (req.method === "GET" && pathname === "/api/projects") {
    const store = refreshStore();
    const allMems = store.entries("memory");
    const allProjectRules = [...store.entries("project-rule"), ...store.entries("context")];
    const rows24h = readHookLog(Date.now() - 24 * 3600 * 1000);
    const firesByRepo = new Map<string, number>();
    for (const r of rows24h) {
      if (!r.repo || !r.fired.length) continue;
      const name = basename(r.repo);
      firesByRepo.set(name, (firesByRepo.get(name) ?? 0) + 1);
    }
    const projects = discoverRepos().map((r) => {
      const scopeSet = new Set(r.scopes);
      let own = 0;
      let bound = 0;
      for (const m of allMems) {
        const rel = memoryInScope(m, scopeSet, r.name);
        if (rel === "own") own++;
        else if (rel === "bound") bound++;
      }
      const rules = allProjectRules.filter((e) => e.scope === r.name).length;
      return {
        name: r.name,
        path: r.path,
        segment: r.segment,
        ownMemories: own,
        boundMemories: bound,
        excludedMemories: allMems.length - own - bound,
        projectRules: rules,
        recentFires24h: firesByRepo.get(r.name) ?? 0,
      };
    });
    return json({ totalMemories: allMems.length, projects });
  }

  if (req.method === "GET" && pathname.startsWith("/api/projects/")) {
    const targetName = decodeURIComponent(pathname.slice("/api/projects/".length));
    const repo = discoverRepos().find((r) => r.name === targetName);
    if (!repo) return errJson(404, `Project "${targetName}" not found under configured project roots`);
    const store = refreshStore();
    const muted = mutedIds();
    const scopeSet = new Set(repo.scopes);
    const allMems = store.entries("memory");
    const ownMemories = allMems
      .filter((m) => memoryInScope(m, scopeSet, repo.name) === "own")
      .map((m) => serializeEntry(store, m, muted, false));
    const boundMemories = allMems
      .filter((m) => memoryInScope(m, scopeSet, repo.name) === "bound")
      .map((m) => serializeEntry(store, m, muted, false));
    const projectRules = [...store.entries("project-rule"), ...store.entries("context")]
      .filter((e) => e.scope === repo.name)
      .map((e) => serializeEntry(store, e, muted, false));
    return json({
      ...repo,
      ownMemories,
      boundMemories,
      projectRules,
      excludedMemories: allMems.length - ownMemories.length - boundMemories.length,
    });
  }

  if (req.method === "GET" && pathname === "/api/entries") {
    const store = refreshStore();
    const muted = mutedIds();
    const q = (searchParams.get("q") ?? "").trim();
    const kind = (searchParams.get("kind") ?? "").trim() as Kind | "";
    const scopeFilter = (searchParams.get("scope") ?? "").trim().toLowerCase();
    const mode = searchParams.get("mode") === "semantic" ? "semantic" : "local";
    const limit = Math.min(MAX_SEARCH_LIMIT, Math.max(1, Number(searchParams.get("limit") ?? DEFAULT_SEARCH_LIMIT) || DEFAULT_SEARCH_LIMIT));

    if (mode === "semantic" && q) {
      const hits = await semanticSearch(q, {
        kinds: kind ? [kind] : undefined,
        limit,
        timeoutMs: SEMANTIC_TIMEOUT_MS,
      });
      if (!hits) return errJson(503, "batasd semantic search is starting up — retry in a few seconds");
      const items = hits
        .map((h) => {
          const e = store.get(h.id);
          if (!e) return null;
          if (scopeFilter && !e.scope.toLowerCase().includes(scopeFilter)) return null;
          return {
            ...serializeEntry(store, e, muted, false),
            score: h.score,
            cosG: Number((h.cos.g ?? 0).toFixed(4)),
            cosE: Number((h.cos.e ?? 0).toFixed(4)),
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);
      return json({ mode: "semantic", total: items.length, items });
    }

    const ql = q.toLowerCase();
    const pool = store.entries(kind || undefined).filter((e) => {
      if (scopeFilter && !e.scope.toLowerCase().includes(scopeFilter)) return false;
      if (!ql) return true;
      return (
        e.id.toLowerCase().includes(ql) ||
        e.title.toLowerCase().includes(ql) ||
        e.body.toLowerCase().includes(ql) ||
        (e.repos ?? []).some((r) => r.toLowerCase().includes(ql))
      );
    });
    return json({
      mode: "local",
      total: pool.length,
      items: pool.slice(0, limit).map((e) => serializeEntry(store, e, muted, false)),
    });
  }

  if (req.method === "GET" && pathname === "/api/entry") {
    const id = (searchParams.get("id") ?? "").trim();
    if (!id) return errJson(400, "Query parameter id is required");
    const store = refreshStore();
    const entry = store.get(id);
    if (!entry) return errJson(404, `Entry "${id}" not found`);
    return json(serializeEntry(store, entry, mutedIds(), true));
  }

  if (req.method === "POST" && pathname === "/api/simulate") {
    return handleSimulate(req);
  }

  if (req.method === "POST" && pathname === "/api/test-suite") {
    return handleTestSuite();
  }

  if (req.method === "GET" && pathname === "/api/mcp/info") {
    const batasd = await ask<{ ok: boolean; entries?: number; synced_at?: number; syncing?: boolean; pid?: number }>({ op: "status" }, 800);
    return json({
      endpoint: `http://${config.http.host}:3481/mcp`,
      pid: process.pid,
      activeSessions: ctx.activeSessions(),
      batasd: batasd ?? { ok: false },
      tools: MCP_TOOL_CATALOG,
    });
  }

  if (req.method === "POST" && pathname === "/api/mcp/invoke") {
    return handleMcpInvoke(req, ctx);
  }

  if (req.method === "GET" && pathname === "/api/logs") {
    const hours = Math.min(168, Math.max(1, Number(searchParams.get("hours") ?? 24) || 24));
    const limit = Math.min(MAX_LOG_LIMIT, Math.max(1, Number(searchParams.get("limit") ?? DEFAULT_LOG_LIMIT) || DEFAULT_LOG_LIMIT));
    const offset = Math.max(0, Number(searchParams.get("offset") ?? 0) || 0);
    const repoFilter = (searchParams.get("repo") ?? "").trim().toLowerCase();
    const eventFilter = (searchParams.get("event") ?? "").trim();
    const clientFilter = (searchParams.get("client") ?? "").trim();
    const sessionFilter = (searchParams.get("session") ?? "").trim().toLowerCase();
    const firedOnly = searchParams.get("firedOnly") === "1";
    const q = (searchParams.get("q") ?? "").trim().toLowerCase();
    const sortBy = searchParams.get("sort") ?? "ts";
    const sortDir = searchParams.get("dir") === "asc" ? 1 : -1;

    const all = readHookLog(Date.now() - hours * 3600 * 1000).reverse();
    const filtered = all.filter((r) => {
      if (firedOnly && !r.fired.length) return false;
      if (eventFilter && r.event !== eventFilter) return false;
      const client = r.client ?? "claude";
      if (clientFilter && client !== clientFilter) return false;
      if (repoFilter && !(r.repo ?? "").toLowerCase().includes(repoFilter)) return false;
      if (sessionFilter && !(r.session ?? "").toLowerCase().includes(sessionFilter)) return false;
      if (q) {
        const hay = `${r.event ?? ""} ${r.tool ?? ""} ${r.repo ?? ""} ${r.session ?? ""} ${r.fired.join(" ")} ${r.error ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (sortBy === "ms") filtered.sort((a, b) => (a.ms - b.ms) * sortDir);
    else if (sortBy === "bytes") filtered.sort((a, b) => ((a.bytes ?? 0) - (b.bytes ?? 0)) * sortDir);
    else if (sortBy === "ts" && sortDir === 1) filtered.reverse();

    const msList = filtered.map((r) => r.ms);
    const bytesList = filtered.filter((r) => r.fired.length).map((r) => r.bytes ?? 0);
    return json({
      total: filtered.length,
      offset,
      limit,
      summary: {
        fired: filtered.filter((r) => r.fired.length > 0).length,
        errors: filtered.filter((r) => !!r.error).length,
        p50Ms: Math.round(percentile(msList, 0.5)),
        p95Ms: Math.round(percentile(msList, 0.95)),
        avgFiredBytes: bytesList.length ? Math.round(bytesList.reduce((a, b) => a + b, 0) / bytesList.length) : 0,
      },
      rows: filtered.slice(offset, offset + limit).map((r) => ({
        ...r,
        client: r.client ?? "claude",
        repoName: r.repo ? basename(r.repo) : null,
      })),
    });
  }

  if (req.method === "GET" && pathname === "/api/mutes") {
    return json({
      muted: mutedIds(),
      feedback: readFeedback().reverse().slice(0, 100),
    });
  }

  if (req.method === "POST" && pathname === "/api/mute") {
    const parsed = await readJsonBody<{ id?: string; reason?: string }>(req);
    if (!parsed.ok) return parsed.res;
    const id = parsed.data.id?.trim() ?? "";
    const reason = parsed.data.reason?.trim() || "muted via batas UI";
    if (!id) return errJson(400, "id is required");
    setMuted(id, reason);
    return json({ ok: true, id, reason, muted: mutedIds() });
  }

  if (req.method === "DELETE" && pathname === "/api/mute") {
    const id = (searchParams.get("id") ?? "").trim();
    if (!id) return errJson(400, "Query parameter id is required");
    setMuted(id, null);
    return json({ ok: true, id, muted: mutedIds() });
  }

  if (req.method === "POST" && pathname === "/api/memory/repos") {
    const parsed = await readJsonBody<{ id?: string; repos?: string[] }>(req);
    if (!parsed.ok) return parsed.res;
    const id = parsed.data.id?.trim() ?? "";
    if (!id.startsWith("memory:")) return errJson(400, "id must be a memory: entry");
    if (!Array.isArray(parsed.data.repos)) return errJson(400, "repos must be an array of repo names");
    const store = refreshStore();
    const entry = store.get(id);
    if (!entry || entry.kind !== "memory") return errJson(404, `Memory "${id}" not found`);
    try {
      updateMemoryReposFile(entry.source, parsed.data.repos);
      uiStore.refresh("all");
      requestSync();
      const updated = uiStore.get(id);
      return json({
        ok: true,
        id,
        repos: updated?.repos ?? [],
        entry: updated ? serializeEntry(uiStore, updated, mutedIds(), true) : null,
      });
    } catch (err) {
      return errJson(400, err instanceof Error ? err.message : String(err));
    }
  }

  if (req.method === "POST" && pathname === "/api/batasd/sync") {
    const res = await ask<{ ok: boolean; changed?: number; removed?: number; total?: number }>({ op: "sync", wait: true }, SYNC_TIMEOUT_MS);
    if (!res) return errJson(503, "batasd did not answer — starting in background, retry shortly");
    return json(res);
  }

  if (pathname.startsWith("/api/")) {
    return errJson(404, `Unknown API endpoint: ${req.method} ${pathname}`);
  }
  return new Response("not found", { status: 404 });
}
