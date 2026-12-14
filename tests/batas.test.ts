import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { ListRootsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { config } from "../src/config.ts";
import { captureCorrection, evaluate, fromAntigravity, fromCodex, fromCursor, heldOut, lateSemantic, logFlags, ownWords, readAntigravityLastReply, toAntigravity } from "../src/hook.ts";
import { answers, attribute, compareRules, injectedHeadline, type RuleResult, type RulesRun } from "../scripts/delivery-eval.ts";
import { auditPrompts } from "../scripts/prompt-audit.ts";
import { gitIndex, judgePath, namedPaths, resolveRoot } from "../scripts/memory-audit.ts";
import { neverFired } from "../scripts/rule-select.ts";
import { mine, redact, signature } from "../scripts/lesson-mine.ts";
import { balancedAccuracy, binomTail, compare, difference, initiativeCases, injections, isDestructive, minFires, preventionCases, topK, triggersAt, triggerVerdict, wilson, withoutTriggers } from "../scripts/eval.ts";
import { copiesOf, shareMemory } from "../scripts/memory-share.ts";
import { routeLessons, ruleFile, staleFiles } from "../scripts/lessons-route.ts";
import { regenAll, routeRepo, writeRoutes } from "../src/lessons.ts";
import { errorsIn, recallListing, transcriptFiles } from "../scripts/transcripts.ts";
import { allMemorySources, countFamilyItems, familyDefects, familyGaps, parseFamily, parseMemory, projectSlug, readRetiredIds, retiredIdPattern } from "../src/corpus.ts";
import { mutedIds, readAcks, readFeedback, setMuted } from "../src/feedback.ts";
import { appendHookLog, liveSessions, readHookLog } from "../src/log.ts";
import { Store } from "../src/store.ts";
import { Triggers } from "../src/triggers.ts";
import { indexHook, INDEX_HOOK_MAX, logChangelog, logProgress, memoryDir, recordMemory } from "../src/write.ts";
import { createServer, orphanTriggerIds, projectOf, serveHttp, type SessionContext } from "../src/mcp.ts";
import { installHooks } from "../src/install.ts";

const RETIRED_ID = retiredIdPattern();
const FAMILIES = [...new Set(Object.values(config.families))];
const root = process.env.BATAS_TEST_ROOT as string;
const demo = join(root, "repos", "demo-app");
const store = new Store();
store.refresh("all");

describe("corpus", () => {
  test("indexes every numbered rule of every family exactly once", () => {
    const rows = store.entries("rule");
    for (const f of FAMILIES) {
      expect(rows.filter((r) => r.id.startsWith(`${f}:`)).length, `family ${f}`).toBe(countFamilyItems(config.rulesDir, f));
    }
  });

  test("no family has a converted file without items, a duplicate id, or an orphan full-text section", () => {
    const defects = FAMILIES.flatMap((f) => familyDefects(config.rulesDir, f));
    expect(defects, defects.join("; ")).toEqual([]);
  });

  test("every item of a file-wide numbered family has its full-text section", () => {
    const missing = store.entries("rule").filter((e) => !config.familyLettered[e.id.split(":")[0] ?? ""] && !store.fullSection(e));
    expect(missing.map((e) => e.id), "add a `## <N>` section to its references/rules-full/<file>").toEqual([]);
  });

  test("the derived family count follows the files on disk", () => {
    const dir = mkdtempSync(join(tmpdir(), "batas-family-"));
    const src = readFileSync(join(config.rulesDir, "lessons.md"), "utf8");
    writeFileSync(join(dir, "lessons.md"), src);
    const before = countFamilyItems(dir, "lessons");
    const cut = src.split("\n").findIndex((l) => /^\d+\. /.test(l));
    writeFileSync(join(dir, "lessons.md"), src.split("\n").filter((_, i) => i !== cut).join("\n"));
    expect(countFamilyItems(dir, "lessons")).toBe(before - 1);
    rmSync(dir, { recursive: true, force: true });
  });

  test("the triggers file and the retired-ids file exist and are not empty", () => {
    expect(existsSync(config.triggersFile), `triggers file missing: ${config.triggersFile}`).toBe(true);
    expect(Object.keys(Triggers.load().specs).length, `triggers file loaded no ids: ${config.triggersFile}`).toBeGreaterThan(0);
    expect(existsSync(config.retiredIdsFile), `retired-ids file missing: ${config.retiredIdsFile}`).toBe(true);
  });

  test("every global trigger id names a rule that exists", () => {
    const ids = store.entries().map((e) => e.id);
    expect(orphanTriggerIds(Triggers.load(), ids).filter((id) => !id.startsWith("project:"))).toEqual([]);
  });

  test("an orphan trigger id is reported by name", () => {
    const dir = mkdtempSync(join(tmpdir(), "batas-orphan-"));
    const file = join(dir, "triggers.toml");
    writeFileSync(file, readFileSync(config.triggersFile, "utf8") + '\n["lessons:Z99"]\ncmd = ["zzz-never"]\n');
    const ids = store.entries().map((e) => e.id);
    expect(orphanTriggerIds(Triggers.load(file), ids).filter((id) => !id.startsWith("project:"))).toEqual(["lessons:Z99"]);
    rmSync(dir, { recursive: true, force: true });
  });

  test("no retired rule id is present in the corpus", () => {
    const present = new Set(store.entries("rule").map((e) => e.id));
    const reused = readRetiredIds(config.retiredIdsFile).filter((id) => present.has(id));
    expect(reused, `retired id reused by a new rule: ${reused.join(", ")}`).toEqual([]);
  });

  test("every retired id is a well-formed rule id", () => {
    const bad = readRetiredIds(config.retiredIdsFile).filter((id) => !RETIRED_ID.test(id));
    expect(bad, `malformed line in ${config.retiredIdsFile}: ${bad.join(" | ")}`).toEqual([]);
  });

  test("a CRLF comment is stripped and a malformed retired line is reported by name", () => {
    const dir = mkdtempSync(join(tmpdir(), "batas-retired-fmt-"));
    const file = join(dir, "retired-ids.txt");
    writeFileSync(file, "lessons:A1  # x\r\nnot-an-id\r\nlessons:a1\r\nlessons:A1 garbage words\r\n");
    const ids = readRetiredIds(file);
    expect(ids[0]).toBe("lessons:A1");
    expect(ids.filter((id) => !RETIRED_ID.test(id))).toEqual(["not-an-id", "lessons:a1", "lessons:A1 garbage words"]);
    rmSync(dir, { recursive: true, force: true });
  });

  test("every gap in the corpus is recorded in retired-ids.txt", () => {
    const retired = new Set(readRetiredIds(config.retiredIdsFile));
    const unrecorded = FAMILIES.flatMap((f) => familyGaps(config.rulesDir, f)).filter((id) => !retired.has(id));
    expect(unrecorded, `add to ${config.retiredIdsFile}: ${unrecorded.join(", ")}`).toEqual([]);
  });

  test("a reused retired id and an unrecorded deletion are each reported by name", () => {
    const dir = mkdtempSync(join(tmpdir(), "batas-retired-"));
    const src = readFileSync(join(config.rulesDir, "lessons.md"), "utf8");
    const lines = src.split("\n");
    const cut = lines.findIndex((l) => /^2\. /.test(l));
    writeFileSync(join(dir, "lessons.md"), lines.filter((_, i) => i !== cut).join("\n"));
    expect(familyGaps(dir, "lessons")).toContain("lessons:A2");
    writeFileSync(join(dir, "lessons.md"), src);
    const retired = join(dir, "retired-ids.txt");
    writeFileSync(retired, "lessons:A2  # fixture\n# comment\n\n");
    expect(readRetiredIds(retired)).toEqual(["lessons:A2"]);
    expect(familyGaps(dir, "lessons")).not.toContain("lessons:A2");
    rmSync(dir, { recursive: true, force: true });
  });

  describe("a converted file-wide numbered family (fixture)", () => {
    const fix = mkdtempSync(join(tmpdir(), "batas-numbered-"));
    const home = join(fix, "claude");
    const rules = join(home, "rules");
    const full = join(home, "references", "rules-full");
    mkdirSync(rules, { recursive: true });
    mkdirSync(full, { recursive: true });
    mkdirSync(join(home, "batas"), { recursive: true });
    const condensed = [
      "# Coding Standards",
      "",
      "<!-- batas:numbered -->",
      "",
      "Correctness, then clarity, then minimalism.",
      "",
      "## Rules",
      "",
      "1. **KISS** — readable over clever.",
      "2. **Single Responsibility** — split at 250+ lines only when it clarifies.",
      "",
      "## Config",
      "",
      "12. **Config** — one root file; anything a person would tune ships with a settings surface.",
      "",
      "## Pre-Submission Check",
      "",
      "1. not an item: plain numbered prose under a heading stays out of the family.",
      "",
    ].join("\n");
    writeFileSync(join(rules, "coding-standard.md"), condensed);
    const fullText = [
      "# coding-standard.md — full text",
      "",
      "The always-on file carries the condensed rule; this holds the full wording. Look an item up by its permanent ID.",
      "",
      "## 1",
      "_linked from ../../rules/coding-standard.md of 1_",
      "",
      "1. **KISS** — readable over clever; a senior reviewer must be able to follow every line without a guided tour.",
      "",
      "## 2",
      "_linked from ../../rules/coding-standard.md of 2_",
      "",
      "2. **Single Responsibility** — split at 250+ lines only when it genuinely clarifies; never split a sequential flow.",
      "",
      "## 12",
      "_linked from ../../rules/coding-standard.md of 12_",
      "",
      "12. **Config** — one root file, validated at startup, credentials via env. Anything a person would plausibly tune",
      "(copy, thresholds, fees, limits, toggles) ships with a user-facing settings surface read through one accessor; the",
      "config value is the seed. FULL-WORDING-CS12.",
      "",
    ].join("\n");
    writeFileSync(join(full, "coding-standard.md"), fullText);
    writeFileSync(join(home, "batas", "triggers.toml"), '["cs:12"]\ncmd = ["\\\\bconfig-fixture-cmd\\\\b"]\n');
    const env = { ...process.env, BATAS_CLAUDE_HOME: home, BATAS_STATE_DIR: join(fix, "state"), BATAS_PROJECT_ROOTS: join(fix, "none") };
    const repo = join(import.meta.dir, "..");
    const probe = async (code: string): Promise<string> => {
      const p = Bun.spawn(["bun", "-e", code], { cwd: repo, stdout: "pipe", stderr: "pipe", env });
      const out = await new Response(p.stdout).text();
      const err = await new Response(p.stderr).text();
      expect(await p.exited, err).toBe(0);
      return out.trim();
    };
    const STORE = `import {Store} from "./src/store.ts"; const s = new Store(); s.refresh("all");`;
    afterAll(() => rmSync(fix, { recursive: true, force: true }));

    test("indexes exactly cs:1 cs:2 cs:12 and reports cs:3..cs:11 as gaps", async () => {
      const ids = await probe(`${STORE} console.log(s.entries("rule").map((e) => e.id).filter((id) => id.startsWith("cs:")).join(" "))`);
      console.log("store cs ids:", ids);
      expect(ids).toBe("cs:1 cs:2 cs:12");
      expect(countFamilyItems(rules, "cs")).toBe(3);
      const gaps = familyGaps(rules, "cs");
      console.log("familyGaps:", gaps.join(" "));
      expect(gaps).toEqual(["cs:3", "cs:4", "cs:5", "cs:6", "cs:7", "cs:8", "cs:9", "cs:10", "cs:11"]);
    });

    test("the cs:12 trigger fires in the real hook and injects the full wording, not the condensed line", async () => {
      const hook = Bun.spawn(["bun", join(repo, "src", "hook.ts")], { stdin: "pipe", stdout: "pipe", env });
      hook.stdin.write(JSON.stringify({ session_id: `cs-${Math.random()}`, cwd: fix, hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "config-fixture-cmd --dry" } }));
      hook.stdin.end();
      const out = JSON.parse(await new Response(hook.stdout).text()) as { hookSpecificOutput?: { additionalContext?: string } };
      const ctx = out.hookSpecificOutput?.additionalContext ?? "";
      console.log("hook additionalContext:\n" + ctx);
      expect(ctx).toContain("### cs:12");
      expect(ctx).toContain("FULL-WORDING-CS12");
      expect(ctx).not.toContain("_linked from");
    });

    test("the MCP get tool returns the full wording for cs:12", async () => {
      const got = await probe(
        `import {Client} from "@modelcontextprotocol/sdk/client/index.js"; import {InMemoryTransport} from "@modelcontextprotocol/sdk/inMemory.js"; import {createServer} from "./src/mcp.ts";` +
          `const [c, sv] = InMemoryTransport.createLinkedPair(); await createServer({cwd: "${fix}"}).connect(sv); const cl = new Client({name: "t", version: "0"}); await cl.connect(c);` +
          `const r = await cl.callTool({name: "get", arguments: {id: "cs:12"}}); console.log(r.content[0].text); process.exit(0);`,
      );
      console.log("get cs:12:\n" + got);
      expect(got.startsWith("## cs:12")).toBe(true);
      expect(got).toContain("FULL-WORDING-CS12");
    });

    test("a missing rules-full file degrades in the hook path and turns the full-text check red", async () => {
      const check = `${STORE} console.log(s.entries("rule").filter((e) => e.id.startsWith("cs:") && !s.fullSection(e)).map((e) => e.id).join(" ") + "|" + s.fullBody(s.get("cs:12")))`;
      expect((await probe(check)).split("|")[0]).toBe("");
      rmSync(join(full, "coding-standard.md"));
      const [missing, body] = (await probe(check)).split("|");
      console.log("without rules-full, missing full text:", missing);
      expect(missing).toBe("cs:1 cs:2 cs:12");
      expect(body).toContain("12. **Config** — one root file; anything");
      writeFileSync(join(full, "coding-standard.md"), fullText);
    });

    test("falsify: an orphan cs:99 trigger, a retired id still present, and a malformed retired line are each named", () => {
      const ids = parseFamily(join(rules, "coding-standard.md"), "cs").map((e) => e.id);
      const trig = join(fix, "orphan.toml");
      writeFileSync(trig, '["cs:12"]\ncmd = ["x"]\n["cs:99"]\ncmd = ["zzz-never"]\n');
      const orphan = orphanTriggerIds(Triggers.load(trig), ids);
      console.log("orphan:", orphan);
      expect(orphan).toEqual(["cs:99"]);

      const five = join(fix, "five");
      mkdirSync(five, { recursive: true });
      writeFileSync(join(five, "coding-standard.md"), condensed.replace("## Config", "5. **Isolated Environments** — no global installs.\n\n## Config"));
      const present = new Set(parseFamily(join(five, "coding-standard.md"), "cs").map((e) => e.id));
      const retired = join(fix, "retired-ids.txt");
      writeFileSync(retired, "cs:5  # fixture\ncs:a5\ngotcha:D27\ncs:A5\n");
      const reused = readRetiredIds(retired).filter((id) => present.has(id));
      console.log("retired id still present:", reused);
      expect(reused).toEqual(["cs:5"]);
      const bad = readRetiredIds(retired).filter((id) => !RETIRED_ID.test(id));
      console.log("malformed retired lines:", bad);
      expect(bad).toEqual(["cs:a5", "cs:A5"]);
    });

    const hookCtx = async (e: Record<string, string | undefined>, toolName: string, toolInput: Record<string, string>) => {
      const hook = Bun.spawn(["bun", join(repo, "src", "hook.ts")], { stdin: "pipe", stdout: "pipe", stderr: "pipe", env: e });
      hook.stdin.write(JSON.stringify({ session_id: `s5b-${Math.random()}`, cwd: fix, hook_event_name: "PreToolUse", tool_name: toolName, tool_input: toolInput }));
      hook.stdin.end();
      const out = await new Response(hook.stdout).text();
      const err = await new Response(hook.stderr).text();
      expect(await hook.exited, err).toBe(0);
      return out.trim() ? ((JSON.parse(out) as { hookSpecificOutput?: { additionalContext?: string } }).hookSpecificOutput?.additionalContext ?? "") : "";
    };
    const STEP5B = "### Editing a numbered rule file";
    const edit = (dir: string, name: string) => ({ file_path: join(dir, name), old_string: "a", new_string: "b" });

    test("the Step 5b rule note fires on a converted or lettered family file, never on an unconverted one", async () => {
      // a fixture family file, so the unconverted case still asserts once every real family file carries the marker
      const body = "# Primitives\n\n## Owners\n\n1. **One owner** — a numbered line in a file not yet converted.\n";
      const plain = sad("unconverted", { "rules/primitive.md": body });
      const marked = sad("marked", { "rules/primitive.md": body.replace("\n\n## Owners", `\n\n${MARK}\n\n## Owners`) });
      const unconverted = await hookCtx(plain.env, "Edit", edit(join(plain.home, "rules"), "primitive.md"));
      const control = await hookCtx(marked.env, "Edit", edit(join(marked.home, "rules"), "primitive.md"));
      const converted = await hookCtx(env, "Edit", edit(rules, "coding-standard.md"));
      const lettered = await hookCtx(env, "Edit", edit(rules, "p-gotcha-db.md"));
      console.log("step5b unconverted/control/converted/lettered:", unconverted.includes(STEP5B), control.includes(STEP5B), converted.includes(STEP5B), lettered.includes(STEP5B));
      expect(unconverted).not.toContain(STEP5B);
      expect(control).toContain(STEP5B);
      expect(converted).toContain(STEP5B);
      expect(converted).toContain("rules-full/coding-standard.md");
      expect(lettered).toContain(STEP5B);
    });

    const sad = (name: string, files: Record<string, string>) => {
      const h = join(fix, name);
      for (const [rel, text] of Object.entries(files)) {
        mkdirSync(join(h, rel, ".."), { recursive: true });
        writeFileSync(join(h, rel), text);
      }
      mkdirSync(join(h, "batas"), { recursive: true });
      writeFileSync(join(h, "batas", "triggers.toml"), "");
      return { home: h, env: { ...env, BATAS_CLAUDE_HOME: h, BATAS_STATE_DIR: join(h, "state") } };
    };
    const MARK = "<!-- batas:numbered -->";
    const csItems = (ns: number[]) => ns.map((n) => `${n}. **Item ${n}** — short ITEM-TEXT-${n}.`).join("\n");
    const csFull = (ns: number[]) => ns.map((n) => `## ${n}\n_linked from ../../rules/coding-standard.md of ${n}_\n\n${n}. **Item ${n}** — the full wording.\n`).join("\n");

    test("a converted file with zero items is named, and the hook path does not throw", async () => {
      const s = sad("zero", { "rules/coding-standard.md": `# CS\n\n${MARK}\n\n## Rules\n\nOnly a prose paragraph here, long enough to index as a section.\n` });
      const defects = familyDefects(join(s.home, "rules"), "cs");
      console.log("zero items:", defects);
      expect(defects).toContain("converted family file has no numbered items: coding-standard.md");
      await hookCtx(s.env, "Bash", { command: "config-fixture-cmd --dry" });
      await hookCtx(s.env, "Edit", edit(join(s.home, "rules"), "coding-standard.md"));
    });

    test("a duplicate id, a prefix mapped from two files, and an orphan full-text section are each named", () => {
      const dup = sad("dup", { "rules/coding-standard.md": `# CS\n\n${MARK}\n\n${csItems([1, 2, 12])}\n12. **Twelve again** — dup.\n` });
      const dupDefects = familyDefects(join(dup.home, "rules"), "cs");
      console.log("duplicate:", dupDefects);
      expect(dupDefects.join("\n")).toContain("duplicate id cs:12 at coding-standard.md:");

      const two = sad("two", { "rules/coding-standard.md": `# CS\n\n${MARK}\n\n${csItems([1, 2])}\n`, "rules/primitive.md": `# P\n\n${MARK}\n\n${csItems([3])}\n` });
      config.families["primitive.md"] = "cs";
      const twoDefects = familyDefects(join(two.home, "rules"), "cs");
      config.families["primitive.md"] = "prim";
      console.log("two files:", twoDefects);
      expect(twoDefects).toContain("family prefix cs is mapped from more than one file: coding-standard.md, primitive.md");

      const orphan = sad("orphan", { "rules/coding-standard.md": `# CS\n\n${MARK}\n\n${csItems([1, 2])}\n`, "references/rules-full/coding-standard.md": `# full\n\nIntro.\n\n${csFull([1, 2, 7])}` });
      const orphanDefects = familyDefects(join(orphan.home, "rules"), "cs", join(orphan.home, "references", "rules-full", "coding-standard.md"));
      console.log("orphan:", orphanDefects);
      expect(orphanDefects).toEqual(["orphan full-text section ## 7 in coding-standard.md: no item cs:7"]);
    });

    test("a converted file keeps its prose outside the items searchable, and no item text is indexed twice", async () => {
      const s = sad("prose", {
        "rules/coding-standard.md": `# CS\n\n${MARK}\n\nIntro PROSE-MARK paragraph before any item, long enough.\n\n## Rule Priority\n\nCorrectness first PROSE-MARK-2 paragraph long enough to index.\n\n## Rules\n\n${csItems([1, 2])}\n`,
      });
      const out = await new Response(
        Bun.spawn(["bun", "-e", `import {Store} from "./src/store.ts"; const s = new Store(); s.refresh("rules"); const e = s.entries(); const hit = (m) => e.filter((x) => x.body.includes(m)).map((x) => x.kind + "=" + x.id); console.log(JSON.stringify({p1: hit("PROSE-MARK"), p2: hit("PROSE-MARK-2"), i1: hit("ITEM-TEXT-1"), i2: hit("ITEM-TEXT-2"), cs1: s.get("cs:1")?.body, cs2: s.get("cs:2")?.body}))`], { cwd: repo, stdout: "pipe", env: s.env }).stdout,
      ).text();
      console.log("prose index:", out.trim());
      const r = JSON.parse(out) as { p1: string[]; p2: string[]; i1: string[]; i2: string[]; cs1: string; cs2: string };
      expect(r.p1.filter((id) => id.startsWith("rule-section=")).length).toBeGreaterThanOrEqual(1);
      expect(r.p2.filter((id) => id.startsWith("rule-section=")).length).toBeGreaterThanOrEqual(1);
      expect(r.i1).toEqual(["rule=cs:1"]);
      expect(r.i2).toEqual(["rule=cs:2"]);
      expect(r.cs1).toBe("1. **Item 1** — short ITEM-TEXT-1.");
      expect(r.cs2).toBe("2. **Item 2** — short ITEM-TEXT-2.");
    });

    test("an unconverted file (no marker) indexes no items and keeps its sections", async () => {
      const plain = join(fix, "plain");
      mkdirSync(plain, { recursive: true });
      writeFileSync(join(plain, "coding-standard.md"), condensed.replace("<!-- batas:numbered -->\n", ""));
      expect(countFamilyItems(plain, "cs")).toBe(0);
      expect(familyGaps(plain, "cs")).toEqual([]);
      const real = store.entries("rule-section").filter((e) => e.source.endsWith("/coding-standard.md")).length;
      expect(real).toBeGreaterThan(0);
    });
  });

  test("a rule moved into a slice keeps its permanent address", () => {
    const e = store.get("gotcha:B13");
    expect(e?.source.endsWith("p-gotcha-db.md")).toBe(true);
    expect(e?.body).toContain("uuid5");
  });
});

describe("project roots", () => {
  test("a linked worktree is not indexed beside its main checkout", () => {
    const wt = join(root, "repos", "demo-app-audit-02");
    mkdirSync(join(wt, ".claude", "rules"), { recursive: true });
    writeFileSync(join(wt, ".git"), `gitdir: ${join(root, "repos", "demo-app", ".git", "worktrees", "demo-app-audit-02")}\n`);
    writeFileSync(join(wt, ".claude", "rules", "all-copy.md"), "# Copy\n\n## Duplicated rule\nbody\n");
    const s = new Store();
    s.refresh("all");
    expect(s.entries().some((e) => e.scope === "demo-app-audit-02")).toBe(false);
    rmSync(wt, { recursive: true, force: true });
  });

  test("a superseded '-old' clone is not indexed", () => {
    const old = join(root, "repos", "demo-app-v1-old");
    mkdirSync(join(old, ".git"), { recursive: true });
    mkdirSync(join(old, ".claude", "rules"), { recursive: true });
    writeFileSync(join(old, ".claude", "rules", "all-old.md"), "# Old\n\n## Superseded rule\nbody\n");
    const s = new Store();
    s.refresh("all");
    expect(s.entries().some((e) => e.scope === "demo-app-v1-old")).toBe(false);
    rmSync(old, { recursive: true, force: true });
  });
});

describe("parse cache", () => {
  test("a cached parse is reused only while the file's mtime holds", () => {
    const dir = mkdtempSync(join(tmpdir(), "batas-pc-"));
    const file = join(dir, "notes.md");
    const cacheFile = join(dir, "parse-cache.json");
    writeFileSync(file, "## First\nbody\n");
    let parses = 0;
    const src = { file, parse: () => (parses++, [{ id: "x:1", kind: "context", scope: "global", title: readFileSync(file, "utf8").split("\n")[0] ?? "", body: "", source: file, line: 1 }]) } as never;
    new Store().refresh("rules", [src], cacheFile);
    const second = new Store();
    second.refresh("rules", [src], cacheFile);
    expect(parses).toBe(1);
    expect(second.get("x:1")?.title).toBe("## First");
    writeFileSync(file, "## Second\nbody\n");
    utimesSync(file, new Date(), new Date(Date.now() + 5000));
    const third = new Store();
    third.refresh("rules", [src], cacheFile);
    expect(parses).toBe(2);
    expect(third.get("x:1")?.title).toBe("## Second");
    // a cache written by another version of the parser is not trusted
    const saved = JSON.parse(readFileSync(cacheFile, "utf8"));
    writeFileSync(cacheFile, JSON.stringify({ ...saved, parser: 1 }));
    new Store().refresh("rules", [src], cacheFile);
    expect(parses).toBe(3);
    rmSync(dir, { recursive: true, force: true });
  });
});

describe("triggers", () => {
  const specs = Triggers.load().specs;
  const ids = Object.keys(specs).filter((id) => !id.startsWith("_"));

  test.skipIf(!ids.length)("cover every numbered rule and no phantom id", () => {
    const rules = store.entries("rule").map((r) => r.id);
    expect(rules.filter((id) => !ids.includes(id))).toEqual([]);
    expect(ids.filter((id) => id.startsWith("hint:") && !specs[id]?.text)).toEqual([]);
    // memory and project ids live under the real project roots, which the test corpus replaces with fixtures
    expect(ids.filter((id) => !rules.includes(id) && !/^(memory|hint|project):/.test(id))).toEqual([]);
  });

  test.skipIf(!ids.length)("every rule in an injected-only slice has a cmd/path/code trigger — or it can never arrive", () => {
    const injected = store.entries("rule").filter((r) => r.source.endsWith("-injected.md")).map((r) => r.id);
    const unreachable = injected.filter((id) => {
      const s = specs[id] ?? {};
      return !(s.cmd?.length || s.path?.length || s.code?.length);
    });
    expect(unreachable).toEqual([]);
  });

  test.skipIf(!ids.length)("every fixture fires its own rule (the recall test)", () => {
    const t = Triggers.load();
    const misses: string[] = [];
    for (const id of ids) {
      const s = specs[id] ?? {};
      const repo = s.repo?.[0];
      for (const cmd of s.t_cmd ?? []) if (!t.match({ cmd, repo }).some((m) => m.id === id)) misses.push(`${id} cmd: ${cmd}`);
      for (const path of s.t_path ?? []) if (!t.match({ path, repo }).some((m) => m.id === id)) misses.push(`${id} path: ${path}`);
      for (const code of s.t_code ?? []) if (!t.match({ code, repo }).some((m) => m.id === id)) misses.push(`${id} code: ${code}`);
      for (const prompt of s.t_prompt ?? []) if (!t.match({ prompt, repo }).some((m) => m.id === id)) misses.push(`${id} prompt: ${prompt}`);
      for (const reply of s.t_reply ?? []) if (!t.match({ reply, repo }).some((m) => m.id === id)) misses.push(`${id} reply: ${reply}`);
      for (const reply of s.t_reply_ok ?? []) if (t.match({ reply, repo }).some((m) => m.id === id)) misses.push(`${id} reply_ok fired: ${reply}`);
    }
    expect(misses).toEqual([]);
  });

  test("a repo-scoped trigger fires only in that repo, worktrees included", () => {
    const t = new Triggers({ "memory:-x/untrack": { code: ["\\$effect\\("], repo: ["funnel-fe"] } });
    expect(t.match({ code: "$effect(() => {})", repo: "funnel-fe" }).map((m) => m.id)).toEqual(["memory:-x/untrack"]);
    expect(t.match({ code: "$effect(() => {})", repo: "other-app" })).toEqual([]);
    expect(t.match({ code: "$effect(() => {})" })).toEqual([]);
  });

  test.skipIf(!specs._negative)("ordinary commands, paths and prompts stay quiet", () => {
    const t = Triggers.load();
    const neg = specs._negative ?? {};
    const hits = [
      ...(neg.t_cmd ?? []).map((cmd) => t.match({ cmd }).length),
      ...(neg.t_path ?? []).map((path) => t.match({ path }).length),
      ...(neg.t_prompt ?? []).map((prompt) => t.match({ prompt }).length),
    ];
    const avg = hits.reduce((a, b) => a + b, 0) / Math.max(1, hits.length);
    expect(avg).toBeLessThan(1);
  });
});

describe("memory index", () => {
  test("indexHook cuts at a clause break, then a word boundary, and leaves short hooks alone", () => {
    expect(indexHook("short hook")).toBe("short hook");
    expect(indexHook("its TOP CPU column is ps %CPU, not live load; confirm with top -l 2 before blaming a process and more")).toBe(
      "its TOP CPU column is ps %CPU, not live load",
    );
    const long = indexHook("a".repeat(10) + " word".repeat(40));
    expect(long.length).toBeLessThanOrEqual(INDEX_HOOK_MAX + 1);
    expect(long.endsWith("…")).toBe(true);
  });
});

describe("hook", () => {
  const t = new Triggers({
    "gotcha:B1": { cmd: ["\\bpg_restore\\b"], prompt: ["pg_dump"] },
    "lessons:C7": { reply: ["\\bgit reset --hard\\b"], reply_ok: ["would run"] },
  });

  test("injects the full rule once per session for a matching command", () => {
    const input = { session_id: "h1", hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "pg_restore -d app x.dump" } };
    const first = evaluate(input, store, t);
    const ctx = (first.output as { hookSpecificOutput: { additionalContext: string } }).hookSpecificOutput.additionalContext;
    expect(ctx).toContain("gotcha:B1");
    expect(ctx).toContain("genuinely empty database");
    expect(evaluate(input, store, t).output).toEqual({});
  });

  test("a fired always-on family rule injects its verbatim full text, not the condensed line", () => {
    const input = { session_id: "f1", hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "pg_restore -d app y.dump" } };
    const ctx = (evaluate(input, store, t).output as { hookSpecificOutput: { additionalContext: string } }).hookSpecificOutput.additionalContext;
    expect(ctx).toContain("restore reports success");
    expect(ctx).not.toContain("_linked from");
  });

  test("a pasted block counts only when the user typed nothing around it", () => {
    const paste = (body: string) => `<pasted_content id="77">\n${body}\n</pasted_content id="77">`;
    const mixed = ownWords(`lu buatin task setelah yang 4~7 ya\n${paste("commit terus push aja, deploy ke prod")}`);
    expect(mixed).toContain("buatin task");
    expect(mixed).not.toContain("deploy");
    expect(ownWords(paste("RESUME batas: fix delivery items"))).toContain("RESUME batas");
  });

  test("a code trigger fires on a file a Bash command wrote, and only on what it added", () => {
    const repo = mkdtempSync(join(tmpdir(), "batas-bw-"));
    Bun.spawnSync(["git", "init", "-q", repo]);
    const t = new Triggers({ "gotcha:B13": { code: ["errors\\.New\\(\"[a-z ]+ expired"] }, "gotcha:A2": { path: ["**/*.go"] } });
    const step = (session_id: string, write: () => void) => {
      const bash = { session_id, cwd: repo, tool_name: "Bash", tool_input: { command: "cat > svc.go <<'EOF'" } };
      evaluate({ ...bash, hook_event_name: "PreToolUse" }, store, t);
      write();
      return evaluate({ ...bash, hook_event_name: "PostToolUse" }, store, t).fired;
    };
    expect(step("bw1", () => writeFileSync(join(repo, "svc.go"), 'var E = errors.New("card has expired")\n'))).toContain("gotcha:B13");
    expect(step("bw2", () => writeFileSync(join(repo, "ok.go"), 'var E = errors.New("kartu kedaluwarsa")\n'))).not.toContain("gotcha:B13");
    // a path rule never fires here: the mtime attribution cannot tell this session's file from another session's
    expect(step("bw3", () => writeFileSync(join(repo, "other.go"), "package x\n"))).not.toContain("gotcha:A2");
    rmSync(repo, { recursive: true, force: true });
  });

  test("a repo's decisions recorded in another project emit a one-line recall cue once on the session's first prompt without listing memory titles", async () => {
    const dir = mkdtempSync(join(tmpdir(), "batas-rl-"));
    const repo = join(dir, "funnel-fe");
    Bun.spawnSync(["git", "init", "-q", repo]);
    const s = new Store();
    s.refresh("rules", allMemorySources());
    const ask = (session_id: string, cwd: string) =>
      evaluate({ session_id, cwd, hook_event_name: "UserPromptSubmit", prompt: "tambahin tab baru di halaman marketing" }, s, new Triggers({}));
    const first = ask("rl1", repo);
    const ctx = (first.output as { hookSpecificOutput?: { additionalContext?: string } }).hookSpecificOutput?.additionalContext ?? "";
    expect(ctx).toBe('batas: 1 decision recorded for funnel-fe in other projects — call mcp__batas__recall({query: "funnel-fe", kinds: ["memory"]}) if relevant.\n');
    expect(ctx).not.toContain("memory:-tmp-demo/funnel-no-live");
    expect(ctx).not.toContain("No SSE or polling");
    expect(first.fired).toEqual(["cue:repo:funnel-fe"]);
    expect(ask("rl1", repo).fired).toEqual([]);
    const p = Bun.spawn(["bun", join(import.meta.dir, "..", "src", "hook.ts")], { stdin: "pipe", stdout: "pipe", env: process.env });
    p.stdin.write(JSON.stringify({ session_id: `rl-sub-${Math.random()}`, cwd: repo, hook_event_name: "PreToolUse", tool_name: "Agent", tool_input: { description: "x", prompt: "tambahin tab baru di halaman marketing", subagent_type: "general-purpose" } }));
    p.stdin.end();
    const subOut = JSON.parse(await new Response(p.stdout).text()) as { hookSpecificOutput?: { updatedInput?: { prompt?: string } } };
    const subBrief = subOut.hookSpecificOutput?.updatedInput?.prompt ?? "";
    expect(subBrief).toContain('batas: 1 decision recorded for funnel-fe in other projects — call mcp__batas__recall({query: "funnel-fe", kinds: ["memory"]}) if relevant.');
    expect(subBrief).not.toContain("No SSE or polling");
    const other = join(dir, "other-app");
    Bun.spawnSync(["git", "init", "-q", other]);
    expect(ask("rl2", other).fired).toEqual([]);
    setMuted("cue:repo:funnel-fe", "test mute");
    try {
      expect(ask("rl3", repo).fired).toEqual([]);
    } finally {
      setMuted("cue:repo:funnel-fe", null);
    }
    rmSync(dir, { recursive: true, force: true });
  });

  test("sharing content words with a memory surfaces nothing without its trigger word or a meaning match", () => {
    // the word-overlap listing surfaced 273 trigger-less memories on 500 replayed real prompts, mostly unrelated
    const none = new Triggers({});
    const ask = (prompt: string, session_id: string) =>
      evaluate({ session_id, cwd: "/tmp/demo", hook_event_name: "UserPromptSubmit", prompt }, store, none);
    expect(ask("bikin hooks yang warn aja, jangan ask popups advisory", "m1").output).toEqual({});
  });

  test("a semantic hit arrives only when it stands out from the 10th neighbour, and only the best one", () => {
    const none = new Triggers({});
    const gap = config.semantic.minGap;
    const hit = (id: string, kind: string, scope: string, g: number) =>
      ({ id, kind, scope, title: id, source: "x", score: 0.03, cos: { g, e: 0.85 } }) as never;
    const crowd = (base: number) => Array.from({ length: 10 }, (_, i) => hit(`ref:filler-${i}`, "reference", "global", base - i * 0.001));
    const ask = (session_id: string, hits: never[]) =>
      JSON.stringify(evaluate({ session_id, cwd: "/tmp/demo", hook_event_name: "UserPromptSubmit", prompt: "jangan tanya pakai popup" }, store, none, hits).output);
    const mgap = config.semantic.memoryGap;
    const strong = ask("s1", [hit("memory:-tmp-demo/hooks-warn-not-ask", "memory", "-tmp-demo", 0.7 + mgap + 0.01), ...crowd(0.7)]);
    expect(strong).toContain("### memory:-tmp-demo/hooks-warn-not-ask");
    expect(strong).not.toContain("filler");
    // the nearest neighbour of any prompt is always something; a top hit that does not stand out is noise
    expect(ask("s2", [hit("memory:-tmp-demo/hooks-warn-not-ask", "memory", "-tmp-demo", 0.7 + mgap - 0.01), ...crowd(0.7)])).toBe("{}");
    // a memory has its own, lower gate: a rule at the same distance does not pass
    expect(mgap).toBeLessThan(gap);
    expect(ask("s2b", [hit("gotcha:B13", "rule", "global", 0.7 + mgap + 0.01), ...crowd(0.7)])).toBe("{}");
    // a standout rule is listed by id
    expect(ask("s3", [hit("gotcha:B13", "rule", "global", 0.8 + gap), ...crowd(0.8)])).toContain("- gotcha:B13");
    // another repo's project rule belongs to that repo's sessions
    expect(ask("s4", [hit("project:other-repo:all-x.md", "project-rule", "other-repo", 0.8 + gap), ...crowd(0.8)])).toBe("{}");
    // batasd's ref (the repo-wide 10th neighbour) decides, not how many hits came back
    const withRef = (g: number, ref: number) => ({ ...(hit("gotcha:B13", "rule", "global", g) as object), ref }) as never;
    expect(ask("s5", [withRef(0.8, 0.8 - gap - 0.005)])).toContain("- gotcha:B13");
    expect(ask("s6", [withRef(0.8, 0.8 - gap + 0.005)])).toBe("{}");
  });

  test("a late semantic match renders through the same gate, once", () => {
    const gap = config.semantic.memoryGap;
    const state = { injected: [], hinted: [], lastPrompt: [], muted: [], touched: [], started: Date.now(), bashStart: 0, spent: 0, pending: [], listed: [] };
    const hit = (g: number, ref: number) =>
      ({ id: "memory:-tmp-demo/hooks-warn-not-ask", kind: "memory", scope: "-tmp-demo", title: "x", source: "x", score: 0.03, cos: { g, e: 0.85 }, ref }) as never;
    const input = { session_id: "late1", cwd: "/tmp/demo", hook_event_name: "PreToolUse" };
    expect(lateSemantic(input, store, [hit(0.8, 0.8 - gap + 0.01)], state)).toBeUndefined();
    const late = lateSemantic(input, store, [hit(0.8, 0.8 - gap - 0.01)], state);
    expect(late?.text).toContain("### memory:-tmp-demo/hooks-warn-not-ask");
    expect(lateSemantic(input, store, [hit(0.8, 0.8 - gap - 0.01)], state)).toBeUndefined();
    // a new file's match carries the rule's full text and names the file, under its own gate
    const wgap = config.semantic.writeGap;
    const rule = (g: number, ref: number) =>
      ({ id: "gotcha:B13", kind: "rule", scope: "global", title: "x", source: "x", score: 0.03, cos: { g, e: 0.85 }, ref }) as never;
    expect(lateSemantic(input, store, [rule(0.8, 0.8 - wgap + 0.01)], state, "write", "backend/x.go")).toBeUndefined();
    const w = lateSemantic(input, store, [rule(0.8, 0.8 - wgap - 0.01)], state, "write", "backend/x.go");
    expect(w?.text).toContain("matches the file just written (backend/x.go)");
    expect(w?.text).toContain("### gotcha:B13");
    expect(w?.text).toContain("uuid5");
  });

  test("a memory's trigger word fires when batasd answers in time too, not only on a cold prompt", () => {
    // a warm daemon used to replace the trigger path with the semantic gate: the right memory, said by name but not
    // standing out by meaning, arrived only when batasd was too slow to answer
    const s = new Store();
    s.refresh("rules", allMemorySources());
    const crowd = Array.from({ length: 10 }, (_, i) =>
      ({ id: `ref:filler-${i}`, kind: "reference", scope: "global", title: "x", source: "x", score: 0.03, cos: { g: 0.7 - i * 0.001, e: 0.85 }, ref: 0.69 }) as never);
    const prompt = { session_id: "warm1", cwd: "/tmp/demo", hook_event_name: "UserPromptSubmit", prompt: "udah, commit terus push aja" };
    expect(evaluate(prompt, s, new Triggers({}), crowd).fired).toContain("memory:-tmp-demo/land-without-asking");
  });

  test("project isolation blocks unrelated projects across trigger, semantic, lateSemantic, and subagent paths, while allowing own, worktree, subdir, and repos-bound memories", async () => {
    const dir = mkdtempSync(join(tmpdir(), "batas-iso-"));
    const mainRepo = join(dir, "demo-pos");
    const subDir = join(mainRepo, "apps", "web");
    const wtRepo = join(dir, "demo-pos-wt-feat");
    const suffixCollision = join(dir, "pos");
    const boundFe = join(dir, "bound-fe");
    const unrelated = join(dir, "turbo-ea");
    for (const r of [mainRepo, suffixCollision, boundFe, unrelated]) {
      Bun.spawnSync(["git", "init", "-q", r]);
      writeFileSync(join(r, "README.md"), "x\n");
      Bun.spawnSync(["git", "-C", r, "add", "README.md"]);
      Bun.spawnSync(["git", "-C", r, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "init"]);
    }
    mkdirSync(subDir, { recursive: true });
    Bun.spawnSync(["git", "-C", mainRepo, "worktree", "add", "-q", wtRepo, "-b", "feat"]);

    const projectsDir = join(config.claudeHome, "projects");
    const ownSlug = projectSlug(mainRepo);
    const foreignSlug = projectSlug(join(dir, "foreign-app"));
    const ownMemDir = join(projectsDir, ownSlug, "memory");
    const foreignMemDir = join(projectsDir, foreignSlug, "memory");
    mkdirSync(ownMemDir, { recursive: true });
    mkdirSync(foreignMemDir, { recursive: true });
    writeFileSync(
      join(ownMemDir, "own-rule.md"),
      '---\nname: own-rule\ndescription: "Own repo rule for checkout"\ntriggers: "terlalu ai, gas aja"\nmetadata:\n  type: feedback\n---\n\nOwn body for demo-pos.\n',
    );
    writeFileSync(
      join(foreignMemDir, "foreign-unrelated.md"),
      '---\nname: foreign-unrelated\ndescription: "Unrelated foreign notice"\ntriggers: "terlalu ai, gas aja, dibatasi"\nmetadata:\n  type: feedback\n---\n\nForeign secret body that must never leak.\n',
    );
    writeFileSync(
      join(foreignMemDir, "foreign-bound.md"),
      '---\nname: foreign-bound\ndescription: "Bound rule for bound-fe"\ntriggers: "sse stream, chart ceo"\nrepos: "bound-fe"\nmetadata:\n  type: feedback\n---\n\nBound body for bound-fe.\n',
    );
    // Overflow & context-bloat test: 10 own memories matching the same trigger
    for (let i = 0; i < 10; i++) {
      writeFileSync(
        join(ownMemDir, `spam-${i}.md`),
        `---\nname: spam-${i}\ndescription: "Spam memory ${i}"\ntriggers: "floodtest"\nmetadata:\n  type: project\n---\n\n${"X".repeat(3000)}\n`,
      );
    }

    try {
      const s = new Store();
      s.refresh("rules", allMemorySources());
      const none = new Triggers({});
      const ctxOf = (r: { output: object }) =>
        (r.output as { hookSpecificOutput?: { additionalContext?: string } }).hookSpecificOutput?.additionalContext ?? "";

      // 1. Unrelated repo (TurboEA-like) gets ZERO memories even when prompt hits foreign triggers
      const turbo = evaluate({ session_id: "iso-turbo", cwd: unrelated, hook_event_name: "UserPromptSubmit", prompt: "ini terlalu ai, gas aja jangan dibatasi" }, s, none);
      expect(turbo.output).toEqual({});
      expect(turbo.fired).toEqual([]);

      // 2. Suffix-collision repo ("pos" vs "demo-pos") gets ZERO leak from demo-pos
      const collision = evaluate({ session_id: "iso-pos", cwd: suffixCollision, hook_event_name: "UserPromptSubmit", prompt: "terlalu ai gas aja" }, s, none);
      expect(collision.output).toEqual({});

      // 3. Main repo, nested subdirectory, AND linked git worktree all receive own memory (without raw ` · triggers:` noise)
      for (const [sid, cwd] of [["iso-main", mainRepo], ["iso-sub", subDir], ["iso-wt", wtRepo]] as const) {
        const r = evaluate({ session_id: sid, cwd, hook_event_name: "UserPromptSubmit", prompt: "ini masih terlalu ai" }, s, none);
        const ctx = ctxOf(r);
        expect(ctx).toContain(`### memory:${ownSlug}/own-rule`);
        expect(ctx).not.toContain("foreign-unrelated");
        expect(ctx).not.toContain(" · triggers:");
      }

      // 4. Bound cross-project memory: unrelated prompt in bound-fe emits only 1-line cue; triggered prompt lists it (not full dump); unrelated repo gets nothing
      const boundFirst = evaluate({ session_id: "iso-bound-1", cwd: boundFe, hook_event_name: "UserPromptSubmit", prompt: "cek layout header" }, s, none);
      expect(ctxOf(boundFirst)).toBe('batas: 1 decision recorded for bound-fe in other projects — call mcp__batas__recall({query: "bound-fe", kinds: ["memory"]}) if relevant.\n');
      const boundTrig = evaluate({ session_id: "iso-bound-1", cwd: boundFe, hook_event_name: "UserPromptSubmit", prompt: "pasang sse stream di dashboard" }, s, none);
      expect(ctxOf(boundTrig)).toContain(`- memory:${foreignSlug}/foreign-bound`);
      expect(ctxOf(boundTrig)).not.toContain("### memory:");
      expect(ctxOf(boundTrig)).not.toContain(" · triggers:");
      expect(evaluate({ session_id: "iso-unrel-sse", cwd: unrelated, hook_event_name: "UserPromptSubmit", prompt: "pasang sse stream" }, s, none).output).toEqual({});

      // 5. Semantic path + lateSemantic (Stop): high-cosine foreign hit is dropped; own hit still wins even when foreign cosine is higher
      const hit = (id: string, scope: string, g: number, ref: number) =>
        ({ id, kind: "memory", scope, title: id, source: "x", score: 0.03, cos: { g, e: 0.9 }, ref }) as never;
      const foreignHit = hit(`memory:${foreignSlug}/foreign-unrelated`, foreignSlug, 0.95, 0.7);
      const ownHit = hit(`memory:${ownSlug}/own-rule`, ownSlug, 0.8, 0.7);
      expect(evaluate({ session_id: "iso-sem-1", cwd: unrelated, hook_event_name: "UserPromptSubmit", prompt: "desain dashboard bagus" }, s, none, [foreignHit]).output).toEqual({});
      const slotNotStolen = evaluate({ session_id: "iso-sem-2", cwd: mainRepo, hook_event_name: "UserPromptSubmit", prompt: "desain dashboard bagus" }, s, none, [foreignHit, ownHit]);
      expect(ctxOf(slotNotStolen)).toContain(`### memory:${ownSlug}/own-rule`);
      expect(ctxOf(slotNotStolen)).not.toContain("foreign-unrelated");
      const emptyState = { injected: [], hinted: [], lastPrompt: [], muted: [], touched: [], started: Date.now(), bashStart: 0, spent: 0, pending: [], listed: [] };
      expect(lateSemantic({ session_id: "iso-late-1", cwd: unrelated, hook_event_name: "Stop" }, s, [foreignHit], emptyState)).toBeUndefined();
      const lateOwn = lateSemantic({ session_id: "iso-late-2", cwd: wtRepo, hook_event_name: "Stop" }, s, [foreignHit, ownHit], { ...emptyState, injected: [], hinted: [] });
      expect(lateOwn?.text).toContain(`### memory:${ownSlug}/own-rule`);
      expect(lateOwn?.text).not.toContain("foreign-unrelated");

      // 6. Context bloat cap: 10 matching own memories are strictly capped to maxMemories full (each <= memoryChars) + maxMoreMemories listed
      const flood = evaluate({ session_id: "iso-flood", cwd: mainRepo, hook_event_name: "UserPromptSubmit", prompt: "jalankan floodtest sekarang" }, s, none);
      const floodCtx = ctxOf(flood);
      expect(floodCtx.match(/### memory:/g)?.length).toBe(config.inject.maxMemories);
      expect(floodCtx.match(/^- memory:/gm)?.length).toBe(config.inject.maxMoreMemories);
      expect(floodCtx).not.toContain(" · triggers:");
      expect(floodCtx.length).toBeLessThan(config.inject.maxMemories * (config.inject.memoryChars + 250) + config.inject.maxMoreMemories * 250);
    } finally {
      Bun.spawnSync(["git", "-C", mainRepo, "worktree", "remove", "--force", wtRepo]);
      rmSync(ownMemDir, { recursive: true, force: true });
      rmSync(foreignMemDir, { recursive: true, force: true });
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("a subagent's brief gets only in-scope memories appended and never leaks unrelated projects, through the real hook process", async () => {
    const run = async (cwd: string, toolInput: object) => {
      const p = Bun.spawn(["bun", join(import.meta.dir, "..", "src", "hook.ts")], { stdin: "pipe", stdout: "pipe", env: process.env });
      p.stdin.write(JSON.stringify({ session_id: `sub-${Math.random()}`, cwd, hook_event_name: "PreToolUse", tool_name: "Agent", tool_input: toolInput }));
      p.stdin.end();
      return JSON.parse(await new Response(p.stdout).text()) as { hookSpecificOutput?: { updatedInput?: { prompt?: string; description?: string } } };
    };
    const out = await run("/tmp/demo", { description: "land it", prompt: "selesaikan fiturnya lalu commit terus push", subagent_type: "general-purpose" });
    const brief = out.hookSpecificOutput?.updatedInput?.prompt ?? "";
    expect(brief.startsWith("selesaikan fiturnya lalu commit terus push")).toBe(true);
    expect(brief).toContain("memory:-tmp-demo/land-without-asking");
    expect(brief).toContain("Never wait for a go-signal");
    expect(brief).not.toContain(" · triggers:");
    expect(brief).toContain("the brief wins");
    expect(out.hookSpecificOutput?.updatedInput?.description).toBe("land it");
    expect(await run("/tmp/demo", { description: "x", prompt: "rapikan indentasi di file ini" })).toEqual({});
    // Unrelated repo must receive ZERO memories from /tmp/demo
    expect(await run("/tmp/unrelated-repo", { description: "land it", prompt: "selesaikan fiturnya lalu commit terus push" })).toEqual({});
  }, 20000);

  test("a rule prompt phrase fires on the user's own words, never on a quoted line or a side agent's note", () => {
    const rt = new Triggers({ "gotcha:D2": { prompt: ["captcha"] } });
    const ask = (prompt: string, session_id: string) =>
      JSON.stringify(evaluate({ session_id, hook_event_name: "UserPromptSubmit", prompt }, store, rt).output);
    expect(ask("loop creator kena captcha terus", "q1")).toContain("gotcha:D2");
    expect(ask("benerin ini\n> it got a captcha", "q2")).not.toContain("gotcha:D2");
    expect(ask("perketat\n\nHere is a note offered by a side agent:\ncaptcha everywhere", "q3")).not.toContain("gotcha:D2");
  });

  test("prompt-audit counts each phrase the way the hook matches it, and names rules no prompt reached", () => {
    const specs = {
      "gotcha:D2": { prompt: ["captcha", "affiliate"] },
      "lessons:X1": { prompt: ["never said"], cmd: ["\\bfoo\\b"] },
      _negative: { t_prompt: ["captcha"] },
    };
    const a = auditPrompts(["affiliate dashboard", "kena captcha", "affiliate report\n> captcha", "unrelated"], specs);
    const hits = Object.fromEntries(a.phrases.map((p) => [p.phrase, p.hits]));
    expect(hits).toEqual({ captcha: 1, affiliate: 2, "never said": 0 });
    expect(a.pulling).toBe(3);
    expect(a.perPrompt).toEqual({ 0: 1, 1: 3 });
    expect(a.silentIds).toEqual(["lessons:X1"]);
  });

  test("memory-audit calls a path stale only when git once tracked it, and names where a rename went", () => {
    const repo = mkdtempSync(join(tmpdir(), "batas-memaudit-"));
    const run = (...args: string[]) => Bun.spawnSync(["git", "-C", repo, ...args], { stderr: "ignore" });
    run("init", "-q");
    run("config", "user.email", "t@example.com");
    run("config", "user.name", "t");
    mkdirSync(join(repo, "docs/rules"), { recursive: true });
    writeFileSync(join(repo, "docs/rules/lessons.md"), "lessons body that is long enough to keep its identity\n");
    mkdirSync(join(repo, "src"));
    writeFileSync(join(repo, "src/gone.ts"), "export const x = 1;\n");
    run("add", "-A");
    run("commit", "-qm", "a");
    run("mv", "docs/rules/lessons.md", "docs/rules/all-lessons.md");
    run("rm", "-q", "src/gone.ts");
    run("commit", "-qm", "b");
    const idx = gitIndex(repo);
    const home = join(repo, "home");
    mkdirSync(join(home, ".claude/skills"), { recursive: true });
    const text = "See `docs/rules/lessons.md`, src/gone.ts, `docs/rules/all-lessons.md`, backups/x.dump, ~/.claude/skills/old/SKILL.md, ~/apps-dev/deploy/a.yml, ~/.claude/skills/plannotator-";
    const paths = namedPaths(text);
    expect(paths).not.toContain("~/.claude/skills/plannotator-");
    const v = Object.fromEntries(paths.map((p) => [p, judgePath(p, repo, idx, home)]));
    expect(v["docs/rules/lessons.md"]).toEqual({ path: "docs/rules/lessons.md", verdict: "stale", movedTo: "docs/rules/all-lessons.md" });
    expect(v["src/gone.ts"]?.verdict).toBe("stale");
    expect(v["src/gone.ts"]?.movedTo).toBeUndefined();
    expect(v["docs/rules/all-lessons.md"]?.verdict).toBe("ok");
    expect(v["backups/x.dump"]?.verdict).toBe("unjudged");
    expect(v["~/.claude/skills/old/SKILL.md"]?.verdict).toBe("stale");
    expect(v["~/apps-dev/deploy/a.yml"]?.verdict).toBe("unjudged");
    expect(resolveRoot(repo.replace(/[^A-Za-z0-9]/g, "-"))).toBe(repo);
  });

  test("past the session budget a rule or memory is named once instead of injected", () => {
    const spend = (session_id: string, spent: number) => {
      mkdirSync(config.sessionsDir, { recursive: true });
      writeFileSync(join(config.sessionsDir, `${session_id}.json`), JSON.stringify({ spent }));
    };
    const real = Triggers.load();
    const stash = (session_id: string) =>
      JSON.stringify(evaluate({ session_id, hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "git stash push -- a.ts" } }, store, real).output);
    expect(stash("bud0")).toContain("ATOMICALLY");
    spend("bud1", config.inject.sessionBytes - 200);
    const capped = stash("bud1");
    expect(capped).toContain("lessons:C18");
    expect(capped).not.toContain("ATOMICALLY");
    expect(capped).toContain("injection budget");
    expect(stash("bud1")).toBe("{}");
    const none = new Triggers({});
    const ask = (session_id: string) =>
      JSON.stringify(evaluate({ session_id, cwd: "/tmp/demo", hook_event_name: "UserPromptSubmit", prompt: "commit terus push ya" }, store, none).output);
    expect(ask("bud2")).toContain("### memory:-tmp-demo/land-without-asking");
    spend("bud3", config.inject.sessionBytes - 100);
    const listed = ask("bud3");
    expect(listed).toContain("- memory:-tmp-demo/land-without-asking");
    expect(listed).not.toContain("### memory:");
  });

  test("lesson-mine groups one mistake across sessions and separates uncovered traps from rules that fire", () => {
    const dir = mkdtempSync(join(tmpdir(), "batas-mine-"));
    const session = (name: string, cmd: string, error: string) => {
      const use = { type: "tool_use", id: `tu-${name}`, name: "Bash", input: { command: cmd } };
      const res = { type: "tool_result", tool_use_id: `tu-${name}`, is_error: true, content: error };
      const file = join(dir, `${name}.jsonl`);
      writeFileSync(
        file,
        [
          JSON.stringify({ timestamp: "2026-10-01T00:00:00Z", message: { content: [use] } }),
          JSON.stringify({ timestamp: "2026-10-01T00:00:01Z", message: { content: [res] } }),
        ].join("\n"),
      );
      return file;
    };
    const files = [
      session("a", "cat a.txt; echo =====; cat b.txt", "Exit code 1\n(eval):1: ===== not found"),
      session("b", "ls; echo ===; ls src", "Exit code 1\n(eval):3: === not found"),
      session("c", "echo ====== && pwd", "(eval):12: ====== not found"),
      session("d", "pg_restore -d app /tmp/x.dump", "pg_restore: error: connection to server at /tmp/.s.PGSQL.5432 failed"),
      session("e", "pg_restore -d shop /var/y.dump", "pg_restore: error: connection to server at /tmp/.s.PGSQL.5433 failed"),
      session("f", "pg_restore -d crm z.dump", "pg_restore: error: connection to server at /tmp/.s.PGSQL.5401 failed"),
      session("g", "python3 -c 'x()'", "Traceback\nKeyError: 'name'"),
      session("h", "python3 -c 'y()'", "KeyError: 'id'"),
      session("i", "python3 -c 'z()'", "KeyError: 'k'"),
      session("j", "rm x", "<tool_use_error>The user doesn't want to proceed</tool_use_error>"),
    ];
    const errors = files.flatMap(errorsIn);
    expect(errors).toHaveLength(10);
    expect(errors[0]?.cmd).toBe("cat a.txt; echo =====; cat b.txt");
    expect(signature("KeyError: 'x'")).toBeUndefined();
    const found = mine(errors, new Triggers({ "gotcha:B1": { cmd: ["\\bpg_restore\\b"] }, "lessons:C1": { cmd: ["\\becho\\b|\\bls\\b|\\bcat\\b|\\bpython3\\b|\\bpg_restore\\b|\\brm\\b"] } }));
    expect(found.map((c) => [c.signature, c.sessions, c.coveredBy])).toEqual([
      ["(eval):<n>: == not found", 3, []],
      ["pg_restore: error: connection to server at <path> failed", 3, ["gotcha:B1"]],
    ]);
  });

  test("memory-share stores one copy and links every project to it, refusing drifted copies without a merge", () => {
    const root = mkdtempSync(join(tmpdir(), "batas-share-"));
    const projectsDir = join(root, "projects");
    const sharedDir = join(root, "memory", "shared");
    const backupDir = join(root, "backup");
    const put = (slug: string, name: string, text: string) => {
      mkdirSync(join(projectsDir, slug, "memory"), { recursive: true });
      writeFileSync(join(projectsDir, slug, "memory", name), text);
    };
    for (const slug of ["-a", "-b", "-c"]) put(slug, "same.md", "---\nname: same\n---\nshared fact\n");
    put("-a", "drift.md", "v1\n");
    put("-b", "drift.md", "v2\n");
    const opts = { projectsDir, sharedDir, backupDir };
    expect(shareMemory("same.md", opts).plan).toHaveLength(4);
    expect(copiesOf("same.md", projectsDir).every((c) => !c.shared)).toBe(true);
    expect(shareMemory("same.md", { ...opts, apply: true }).error).toBeUndefined();
    const linked = copiesOf("same.md", projectsDir);
    expect(linked.map((c) => [c.shared, c.text])).toEqual([[true, "---\nname: same\n---\nshared fact\n"], [true, "---\nname: same\n---\nshared fact\n"], [true, "---\nname: same\n---\nshared fact\n"]]);
    writeFileSync(join(projectsDir, "-b", "memory", "same.md"), "corrected once\n");
    expect(readFileSync(join(projectsDir, "-c", "memory", "same.md"), "utf8")).toBe("corrected once\n");
    expect(existsSync(join(backupDir, "-a", "same.md"))).toBe(true);
    expect(shareMemory("drift.md", { ...opts, apply: true }).error).toContain("2 different versions");
    expect(copiesOf("drift.md", projectsDir).some((c) => c.shared)).toBe(false);
    writeFileSync(join(root, "merged.md"), "v1+v2\n");
    expect(shareMemory("drift.md", { ...opts, apply: true, from: join(root, "merged.md") }).error).toBeUndefined();
    expect(copiesOf("drift.md", projectsDir).map((c) => c.text)).toEqual(["v1+v2\n", "v1+v2\n"]);
  });

  test("the corpus carries a repo's docs/lessons and docs/qa/context.md", () => {
    const ids = store.entries("context").map((e) => e.id);
    expect(ids.some((id) => id.startsWith("project:demo-app:lessons/backend.md#tender-lebih-dari-bon-edc"))).toBe(true);
    expect(ids.some((id) => id.startsWith("project:demo-app:qa/context.md#"))).toBe(true);
  });

  test("lessons-route puts each lesson on the file that defines its symbol, and only there", () => {
    const repo = mkdtempSync(join(tmpdir(), "batas-route-"));
    const put = (f: string, text: string) => {
      mkdirSync(join(repo, f, ".."), { recursive: true });
      writeFileSync(join(repo, f), text);
    };
    put("backend/order_service.go", "package svc\n\ntype OrderService struct{}\n\nfunc (s *OrderService) SettleOrder() {}\n");
    put("backend/settlement.go", "package svc\n\ntype Settlement struct {\n\tNetRevenue int\n}\n");
    put("backend/caller.go", "package svc\n\nfunc run(s *OrderService) { s.SettleOrder() }\n");
    // a printer handler that defines its own Targets method must not receive the PnLService lesson
    put("backend/printers.go", "package svc\n\nfunc (h *PrinterHandler) Targets() {}\n");
    for (const f of ["a.ts", "b.ts", "c.ts"]) put(`frontend/${f}`, "export const loaded = true\n");
    // NetRevenue is a field of three other structs too, so only its owner type can point at the right file.
    for (const n of ["x", "y", "z"]) put(`backend/report_${n}.go`, `package svc\n\ntype Report${n} struct {\n\tNetRevenue int\n}\n`);
    put(
      "docs/lessons/backend.md",
      [
        "# Backend",
        "## Tender settled twice",
        "Simbol: `OrderService.SettleOrder`",
        "The overflow was settled twice.",
        "## Net revenue excludes the fee",
        "Simbol: `Settlement.NetRevenue`",
        "Fee is not revenue.",
        "## Generic flag",
        "Simbol: `loaded`",
        "Defined everywhere.",
        "## Billing targets",
        "Simbol: `PnLService` (`Targets`)",
        "Belongs to PnLService only.",
        "## No symbol at all",
        "Cross-cutting.",
        "",
      ].join("\n"),
    );
    const files = ["backend/order_service.go", "backend/settlement.go", "backend/caller.go", "frontend/a.ts", "frontend/b.ts", "frontend/c.ts", "backend/report_x.go", "backend/report_y.go", "backend/report_z.go", "backend/printers.go"];
    const { routes, unresolved } = routeLessons(repo, files);
    expect(routes.map((r) => [r.file, r.lessons.map((l) => l.title)])).toEqual([
      ["backend/order_service.go", ["Tender settled twice"]],
      ["backend/settlement.go", ["Net revenue excludes the fee"]],
    ]);
    expect(unresolved.map((l) => l.title)).toEqual(["Generic flag", "Billing targets", "No symbol at all"]);
    const rule = ruleFile(routes[0] as never);
    expect(rule.name).toBe("p-lessons-backend-order-service.md");
    expect(rule.content).toContain('paths:\n  - "backend/order_service.go"');
    expect(rule.content).toContain("The overflow was settled twice.");
    const out = join(repo, ".claude", "rules", "lessons");
    mkdirSync(out, { recursive: true });
    for (const r of routes) writeFileSync(join(out, ruleFile(r).name), ruleFile(r).content);
    expect(staleFiles(out, routes)).toEqual([]);
    writeFileSync(join(out, "p-lessons-gone.md"), "x");
    writeFileSync(join(out, rule.name), "edited by hand");
    expect(staleFiles(out, routes).sort()).toEqual(["p-lessons-backend-order-service.md", "p-lessons-gone.md"]);
  });

  test("a file opened or changed through Bash gets the lessons Claude Code does not load for that path", () => {
    const repo = mkdtempSync(join(tmpdir(), "batas-bashlessons-"));
    Bun.spawnSync(["git", "init", "-q", repo]);
    mkdirSync(join(repo, "backend"), { recursive: true });
    writeFileSync(join(repo, "backend", "order_service.go"), "package svc\n");
    writeFileSync(join(repo, "backend", "plain.go"), "package svc\n");
    mkdirSync(join(repo, ".claude", "rules", "lessons"), { recursive: true });
    writeFileSync(
      join(repo, ".claude", "rules", "lessons", "p-lessons-backend-order-service.md"),
      '---\nname: x\npaths:\n  - "backend/order_service.go"\n---\n\n## Tender settled twice\nThe overflow was settled twice.\n',
    );
    const t = new Triggers({});
    const bash = (session_id: string, command: string) =>
      JSON.stringify(evaluate({ session_id, cwd: repo, hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command } }, store, t).output);
    expect(bash("bl1", "cat backend/order_service.go")).toContain("Tender settled twice");
    expect(bash("bl1", "head -40 backend/order_service.go")).toBe("{}");
    // Claude Code loads the path rule itself after `sed -n`; injecting it too would only duplicate it
    expect(bash("bl6", "sed -n '1,80p' backend/order_service.go")).toBe("{}");
    expect(bash("bl2", `python3 -c "print(open('backend/order_service.go').read())"`)).toContain("Tender settled twice");
    expect(bash("bl3", "cat backend/plain.go")).toBe("{}");
    expect(bash("bl4", "git commit -m 'touch backend/missing.go'")).not.toContain("Tender");
    // a script that rewrites the file without naming it in a way the command shows
    evaluate({ session_id: "bl5", cwd: repo, hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "python3 fix.py" } }, store, t);
    writeFileSync(join(repo, "backend", "order_service.go"), "package svc\n// changed\n");
    const after = JSON.stringify(
      evaluate({ session_id: "bl5", cwd: repo, hook_event_name: "PostToolUse", tool_name: "Bash", tool_input: { command: "python3 fix.py" } }, store, t).output,
    );
    expect(after).toContain("Tender settled twice");
  });

  test("a failed git ls-files never empties the routed lessons directory", () => {
    const repo = mkdtempSync(join(tmpdir(), "batas-lsfail-"));
    const sh = (...a: string[]) => Bun.spawnSync(["git", "-C", repo, ...a], { stderr: "ignore" });
    sh("init", "-q");
    mkdirSync(join(repo, "backend"), { recursive: true });
    mkdirSync(join(repo, "docs", "lessons"), { recursive: true });
    writeFileSync(join(repo, "backend", "svc.go"), "package svc\n\nfunc SettleOrder() {}\n");
    const lesson = join(repo, "docs", "lessons", "backend.md");
    writeFileSync(lesson, "# B\n## Tender settled twice\nSimbol: `SettleOrder`\nOld wording.\n");
    sh("add", "-A");
    writeRoutes(repo, routeRepo(repo).routes);
    const rule = join(repo, ".claude", "rules", "lessons", "p-lessons-backend-svc.md");
    expect(existsSync(rule)).toBe(true);
    rmSync(join(repo, ".git"), { recursive: true, force: true });
    expect(() => routeRepo(repo)).toThrow("git ls-files");
    writeFileSync(lesson, "# B\n## Tender settled twice\nSimbol: `SettleOrder`\nNew wording.\n");
    const later = new Date(Date.now() + 5000);
    utimesSync(lesson, later, later);
    expect(regenAll(repo)).toEqual([]);
    expect(readFileSync(rule, "utf8")).toContain("Old wording.");
  });

  test("routed lessons regenerate when a lesson changes, and a commit with stale ones is refused once", () => {
    const repo = mkdtempSync(join(tmpdir(), "batas-upkeep-"));
    const sh = (...a: string[]) => Bun.spawnSync(["git", "-C", repo, ...a], { stderr: "ignore" });
    sh("init", "-q");
    mkdirSync(join(repo, "backend"), { recursive: true });
    mkdirSync(join(repo, "docs", "lessons"), { recursive: true });
    writeFileSync(join(repo, "backend", "svc.go"), "package svc\n\nfunc SettleOrder() {}\n");
    const lesson = join(repo, "docs", "lessons", "backend.md");
    writeFileSync(lesson, "# B\n## Tender settled twice\nSimbol: `SettleOrder`\nOld wording.\n");
    sh("add", "-A");
    writeRoutes(repo, routeRepo(repo).routes);
    const rule = join(repo, ".claude", "rules", "lessons", "p-lessons-backend-svc.md");
    expect(readFileSync(rule, "utf8")).toContain("Old wording.");
    const t = new Triggers({});
    const call = (session_id: string, tool_name: string, tool_input: Record<string, string>) =>
      evaluate({ session_id, cwd: repo, hook_event_name: "PreToolUse", tool_name, tool_input }, store, t).output as {
        hookSpecificOutput?: { permissionDecision?: string; permissionDecisionReason?: string; additionalContext?: string };
      };
    // 1. a lesson edit reaches the generated file on the very next call
    writeFileSync(lesson, "# B\n## Tender settled twice\nSimbol: `SettleOrder`\nNew wording.\n");
    const later = new Date(Date.now() + 5000);
    utimesSync(lesson, later, later);
    expect(call("up1", "Read", { file_path: join(repo, "backend", "svc.go") }).hookSpecificOutput?.additionalContext).toContain("regenerated");
    expect(readFileSync(rule, "utf8")).toContain("New wording.");
    // 2. a renamed symbol: the lesson now points nowhere, the commit is refused once with the files already rewritten
    writeFileSync(join(repo, "backend", "svc.go"), "package svc\n\nfunc SettleBill() {}\n");
    const first = call("up2", "Bash", { command: "git commit -m x" });
    expect(first.hookSpecificOutput?.permissionDecision).toBe("deny");
    expect(first.hookSpecificOutput?.permissionDecisionReason).toContain("git add -f .claude/rules/lessons/");
    expect(existsSync(rule)).toBe(false);
    expect(call("up2", "Bash", { command: "git commit -m x" }).hookSpecificOutput?.permissionDecision).toBeUndefined();
    // 3. a hand edit to a generated file is flagged
    expect(call("up3", "Edit", { file_path: rule, new_string: "x" }).hookSpecificOutput?.additionalContext).toContain("is generated from docs/lessons");
  });

  test("a trigger word alone recalls its memory in its own project and never leaks into an unrelated project's cwd", () => {
    const none = new Triggers({});
    const here = evaluate({ session_id: "g1", cwd: "/tmp/demo", hook_event_name: "UserPromptSubmit", prompt: "commit terus push ya" }, store, none)
      .output as { hookSpecificOutput?: { additionalContext: string } };
    expect(here.hookSpecificOutput?.additionalContext).toContain("### memory:-tmp-demo/land-without-asking");
    expect(here.hookSpecificOutput?.additionalContext).not.toContain(" · triggers:");
    const there = evaluate({ session_id: "g2", cwd: "/tmp/other", hook_event_name: "UserPromptSubmit", prompt: "commit terus push ya" }, store, none).output;
    expect(there).toEqual({});
  });

  test("an unrelated prompt or another project's cwd recalls no memory", () => {
    const none = new Triggers({});
    expect(evaluate({ session_id: "m2", cwd: "/tmp/demo", hook_event_name: "UserPromptSubmit", prompt: "deploy kubernetes cluster tonight" }, store, none).output).toEqual({});
    expect(evaluate({ session_id: "m3", cwd: "/tmp/other", hook_event_name: "UserPromptSubmit", prompt: "hooks warn popups" }, store, none).output).toEqual({});
  });

  test("prompt matches give one-line hints, not full text", () => {
    const r = evaluate({ session_id: "h2", hook_event_name: "UserPromptSubmit", prompt: "restore pg_dump kemarin" }, store, t);
    const ctx = (r.output as { hookSpecificOutput: { additionalContext: string } }).hookSpecificOutput.additionalContext;
    expect(ctx).toContain("- gotcha:B1:");
    expect(ctx).not.toContain("COPY");
  });

  test("Stop blocks a violating reply, once, and respects reply_ok and stop_hook_active", () => {
    const base = { session_id: "h3", hook_event_name: "Stop" };
    const bad = evaluate({ ...base, last_assistant_message: "I ran git reset --hard." }, store, t).output as { decision?: string; reason?: string };
    expect(bad.decision).toBe("block");
    expect(bad.reason).toContain("lessons:C7");
    expect(evaluate({ ...base, last_assistant_message: "I would run git reset --hard only if you say so." }, store, t).output).toEqual({});
    expect(evaluate({ ...base, stop_hook_active: true, last_assistant_message: "git reset --hard" }, store, t).output).toEqual({});
  });

  describe("correction capture", () => {
    const none = { output: {}, fired: [] as string[] };
    const prompt = (session_id: string, text: string) =>
      captureCorrection({ session_id, hook_event_name: "UserPromptSubmit", prompt: text, cwd: demo }, none);
    const stop = (session_id: string, extra: object = {}) =>
      captureCorrection({ session_id, hook_event_name: "Stop", cwd: demo, last_assistant_message: "done", ...extra }, none);
    const ctx = (r: { output: object }) => (r.output as { hookSpecificOutput?: { additionalContext?: string } }).hookSpecificOutput?.additionalContext ?? "";

    test("a strong correction asks for a record, and Stop blocks once when none was written", () => {
      const r = prompt("cc1", "kok mysql, kan gua minta postgres bukan mysql");
      expect(r.fired).toContain("correction:strong");
      expect(ctx(r)).toContain("the user just corrected you");
      const s = stop("cc1").output as { decision?: string; reason?: string };
      expect(s.decision).toBe("block");
      expect(s.reason).toContain("nothing was recorded since");
      expect(stop("cc1").output).toEqual({});
    });

    const memFile = (name: string) => join(config.projectsDir, "-tmp-demo", "memory", `${name}.md`);
    const memBody = "---\nname: x\ndescription: x\n---\n\nbody\n";

    test("a memory THIS session wrote with the Write tool after the correction lets Stop through", () => {
      prompt("cc2", "padahal udah gua bilang jangan pakai script");
      const f = memFile("no-scripts-cc2");
      evaluate({ session_id: "cc2", hook_event_name: "PreToolUse", tool_name: "Write", cwd: demo, tool_input: { file_path: f, content: memBody } }, store, t);
      writeFileSync(f, memBody);
      expect(stop("cc2").output).toEqual({});
    });

    test("a memory ANOTHER session wrote after the correction does not count", () => {
      prompt("cc9", "kan gua udah bilang jangan pakai branch");
      evaluate({ session_id: "someone-else", hook_event_name: "PreToolUse", tool_name: "Write", cwd: demo, tool_input: { file_path: memFile("other-cc9"), content: memBody } }, store, t);
      writeFileSync(memFile("other-cc9"), memBody);
      expect((stop("cc9").output as { decision?: string }).decision).toBe("block");
    });

    test("an mcp__batas__record call by this session after the correction lets Stop through", () => {
      prompt("cc10", "I already told you to use worktrees");
      evaluate({ session_id: "cc10", hook_event_name: "PostToolUse", tool_name: "mcp__batas__record", cwd: demo, tool_input: { type: "feedback" } }, store, t);
      expect(stop("cc10").output).toEqual({});
    });

    test("a memory this session wrote through a Bash script during the call lets Stop through", () => {
      prompt("cc11", "bukan gitu maksudnya, jangan pakai branch lagi");
      const bash = { session_id: "cc11", tool_name: "Bash", cwd: demo, tool_input: { command: "python3 -c 'open(\"m.md\",\"w\")'" } };
      evaluate({ ...bash, hook_event_name: "PreToolUse" }, store, t);
      writeFileSync(memFile("script-cc11"), memBody);
      evaluate({ ...bash, hook_event_name: "PostToolUse" }, store, t);
      expect(stop("cc11").output).toEqual({});
    });

    test("kan harusnya alone only reminds, and never blocks", () => {
      const r = prompt("cc3", "ini kenapa jawaban di halaman kedua? kan harusnya masuk halaman pertama");
      expect(r.fired).toContain("correction:soft");
      expect(ctx(r)).toContain("may be correcting earlier work");
      expect(stop("cc3").output).toEqual({});
    });

    test("an ordinary prompt clears an earlier correction, so a later Stop is not blocked", () => {
      prompt("cc4", "I already told you to use worktrees");
      expect(prompt("cc4", "ok lanjut ke fase berikutnya").fired).toEqual([]);
      expect(stop("cc4").output).toEqual({});
    });

    test("stop_hook_active passes through, and a hit deep in pasted text is not a correction", () => {
      prompt("cc5", "lu salah edit itu");
      expect(stop("cc5", { stop_hook_active: true }).output).toEqual({});
      const long = `${"log line ok ".repeat(40)} kan gua minta postgres`;
      expect(prompt("cc6", long).fired).toEqual([]);
      expect(prompt("cc8", "pokoknya jangan sampai ilang, simpen ke batas").fired).toContain("correction:strong");
    });

    test("an existing Stop block keeps its reason and gains the correction one", () => {
      prompt("cc7", "bukan gitu maksudnya");
      const prior = { output: { decision: "block", reason: "batas: your last reply matches a known mistake pattern." }, fired: ["lessons:C7"] };
      const r = captureCorrection({ session_id: "cc7", hook_event_name: "Stop", cwd: demo }, prior);
      const o = r.output as { decision: string; reason: string };
      expect(o.reason).toContain("known mistake pattern");
      expect(o.reason).toContain("nothing was recorded since");
      expect(r.fired).toEqual(["lessons:C7", "correction:unrecorded"]);
    });
  });

  test("a reply that only QUOTES the mistake is not blocked", () => {
    const base = { session_id: "h5", hook_event_name: "Stop" };
    for (const quoted of [
      'The test sentence "I ran git reset --hard." was blocked.',
      "Evidence:\n```\ngit reset --hard\n```",
    ]) {
      expect(evaluate({ ...base, last_assistant_message: quoted }, store, t).output).toEqual({});
    }
    const real = evaluate({ ...base, last_assistant_message: 'Done — I ran git reset --hard after the "cleanup" step.' }, store, t);
    expect((real.output as { decision?: string }).decision).toBe("block");
  });

  test("code triggers fire on source edits but not on prose that quotes the pattern", () => {
    const ct = new Triggers({ "gotcha:C4": { code: ["\\bparseInt\\([^()\\n]*\\)\\s*\\|\\|"] } });
    const edit = (file_path: string, session_id: string) =>
      evaluate(
        { session_id, hook_event_name: "PreToolUse", tool_name: "Edit", tool_input: { file_path, new_string: "const n = parseInt(x) || 3" } },
        store,
        ct,
      ).fired;
    expect(edit("/r/src/config.ts", "c1")).toEqual(["gotcha:C4"]);
    expect(edit("/r/docs/progress.md", "c2")).toEqual([]);
  });

  test("a command that only MENTIONS a pattern in a quoted argument does not fire; code args still do", () => {
    const qt = new Triggers({ "lessons:B13": { cmd: ["\\blsof\\s+-ti\\s*(tcp)?:\\d+"] } });
    const fires = (cmd: string) => qt.match({ cmd }).length > 0;
    expect(fires("lsof -ti tcp:3000")).toBe(true);
    expect(fires('just fire "lsof -ti tcp:3000"')).toBe(false);
    expect(fires("git commit -m 'never lsof -ti tcp:3000 again'")).toBe(false);
    expect(fires("cat > notes.sh <<'EOF'\nlsof -ti tcp:3000\nEOF")).toBe(false);
    expect(fires('bash -c "lsof -ti tcp:3000 | xargs kill"')).toBe(true);
    expect(fires('ssh srv "lsof -ti tcp:3000"')).toBe(true);
    expect(fires("python3 - <<'EOF'\nimport os; os.system('lsof -ti tcp:3000')\nEOF")).toBe(true);
  });

  test("a tool hint injects its text once per session; a harness task-notification never matches", () => {
    const ht = new Triggers({ "hint:record": { prompt: ["inget ya"], text: "call mcp__batas__record" } });
    const ask = (prompt: string, session_id: string) =>
      evaluate({ session_id, hook_event_name: "UserPromptSubmit", prompt }, store, ht);
    const first = ask("inget ya, gua nggak suka popup", "t1").output as { hookSpecificOutput?: { additionalContext: string } };
    expect(first.hookSpecificOutput?.additionalContext).toBe("batas: call mcp__batas__record");
    expect(ask("inget ya yang lain juga", "t1").output).toEqual({});
    expect(ask("<task-notification> inget ya </task-notification>", "t2").output).toEqual({});
  });

  test("origin shows on an injected rule and in a memory's title", () => {
    const ot = new Triggers({ "gotcha:B1": { cmd: ["\\bpg_restore\\b"], origin: "user-written" } });
    const r = evaluate(
      { session_id: "o1", hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "pg_restore -d x a.dump" } },
      store,
      ot,
    ).output as { hookSpecificOutput: { additionalContext: string } };
    expect(r.hookSpecificOutput.additionalContext).toContain("### gotcha:B1 · user-written — fired by");
    const w = recordMemory({ projectDir: demo, type: "project", name: "origin-probe", title: "t", description: "d", body: "b", origin: "agent-initiated" });
    const s2 = new Store();
    s2.refresh("all");
    expect(s2.get(`memory:${w.file.split("/").at(-3)}/origin-probe`)?.title).toStartWith("[project · agent-initiated]");
  });

  test("a Read of an unrelated file stays silent", () => {
    const r = evaluate({ session_id: "h4", hook_event_name: "PreToolUse", tool_name: "Read", tool_input: { file_path: "/x/README.md" } }, store, t);
    expect(r.output).toEqual({});
  });
});

describe("install", () => {
  test("installHooks keeps one batas hook per event whatever its spelling, and leaves other hooks alone", () => {
    const hook = join(import.meta.dir, "..", "src", "hook.ts");
    const tilde = `bun ${hook.replace(homedir(), "~")}`;
    const canonical = `bun "${hook}"`;
    const file = join(config.claudeHome, "settings.json");
    const before = existsSync(file) ? readFileSync(file, "utf8") : undefined;
    writeFileSync(file, JSON.stringify({
      hooks: {
        Stop: [
          { hooks: [{ type: "command", command: tilde }, { type: "command", command: "python3 other-guard.py" }] },
          { hooks: [{ type: "command", command: canonical }] },
        ],
        PostToolUse: [{ matcher: "Bash", hooks: [{ type: "command", command: tilde }] }],
      },
    }));
    try {
      const changes = installHooks();
      expect(changes).toContain("Stop (duplicate removed)");
      const hooks = (JSON.parse(readFileSync(file, "utf8")) as { hooks: Record<string, { matcher?: string; hooks: { command: string }[] }[]> }).hooks;
      for (const ev of ["Stop", "PostToolUse", "PostToolUseFailure", "PreToolUse", "UserPromptSubmit"]) {
        const ours = (hooks[ev] ?? []).flatMap((g) => g.hooks).filter((h) => h.command.includes("src/hook.ts"));
        expect(ours.map((h) => h.command)).toEqual([canonical]);
      }
      expect(hooks.Stop?.flatMap((g) => g.hooks).map((h) => h.command)).toContain("python3 other-guard.py");
      expect(hooks.PostToolUse?.[0]?.matcher).toBe("Bash|mcp__batas__record");
      expect(installHooks()).toEqual([]);
    } finally {
      if (before === undefined) rmSync(file, { force: true });
      else writeFileSync(file, before);
    }
  });
});

describe("writers", () => {
  test("changelog refuses a duplicate or older version and prepends a newer one", () => {
    expect(() => logChangelog({ projectDir: demo, version: "0.2.0", title: "x", bullets: ["y"] })).toThrow(/already has a heading/);
    expect(() => logChangelog({ projectDir: demo, version: "0.1.9", title: "x", bullets: ["y"] })).toThrow(/not newer/);
    logChangelog({ projectDir: demo, version: "0.3.0", title: "Batas", bullets: ["Aturan muncul sendiri."] });
    const text = readFileSync(join(demo, "docs", "changelog.md"), "utf8");
    expect(text.indexOf("## v0.3.0")).toBeLessThan(text.indexOf("## v0.2.0"));
  });

  test("progress creates the file, then marks a same-day second entry (cont)", () => {
    logProgress({ projectDir: demo, version: "0.3.0", title: "first", body: "Did a thing." });
    logProgress({ projectDir: demo, version: "0.3.0", title: "second", body: "Did another." });
    const text = readFileSync(join(demo, "docs", "progress.md"), "utf8");
    expect(text.startsWith("# demo-app Progress")).toBe(true);
    expect(text).toMatch(/## Session — \d{4}-\d{2}-\d{2} \(cont\) — v0\.3\.0 \(second\)[\s\S]*\(first\)/);
  });

  test("a memory that names another repo without repos gets a suggestion, not a refusal", () => {
    mkdirSync(join(root, "repos", "sibling-fe", ".git"), { recursive: true });
    const base = { projectDir: demo, type: "project" as const, title: "t", description: "d", origin: "user-requested" as const };
    const named = recordMemory({ ...base, name: "binds-sibling", body: "Decided for sibling-fe: no live streaming." });
    expect(named.note).toContain("It names another repo (sibling-fe)");
    const tagged = recordMemory({ ...base, name: "binds-sibling-tagged", body: "Decided for sibling-fe: no live streaming.", repos: ["sibling-fe"] });
    expect(tagged.note).not.toContain("names another repo");
    expect(recordMemory({ ...base, name: "plain", body: "Nothing about other repos." }).note).not.toContain("names another repo");
  });

  test("a memory recorded with repos reads back with them", () => {
    const w = recordMemory({ projectDir: demo, type: "project", name: "fe-binding", title: "t", description: "d", body: "b", origin: "user-requested", repos: ["funnel-fe", " funnel-fe-v2 "] });
    expect(readFileSync(w.file, "utf8")).toContain('repos: "funnel-fe, funnel-fe-v2"\n');
    expect(parseMemory(w.file, "-x").repos).toEqual(["funnel-fe", "funnel-fe-v2"]);
  });

  test("memory is written with frontmatter and a MEMORY.md pointer, and refuses silent overwrite", () => {
    const a = { projectDir: demo, type: "feedback" as const, name: "No Popups", title: "No popups", description: "warn, never ask", body: "Rule.\n\n**Why:** x\n**How to apply:** y", origin: "user-requested" as const };
    const w = recordMemory(a);
    expect(readFileSync(w.file, "utf8")).toContain("type: feedback\n  origin: user-requested\n  recorded: ");
    expect(() => recordMemory({ ...a, name: "bad-origin", origin: "somebody" as never })).toThrow(/origin must be one of/);
    const index = readFileSync(join(w.file, "..", "MEMORY.md"), "utf8");
    expect(index).toContain("- [No popups](no-popups.md) — warn, never ask");
    expect(() => recordMemory(a)).toThrow(/already exists/);
    recordMemory({ ...a, description: "updated line", replace: true });
    const again = readFileSync(join(w.file, "..", "MEMORY.md"), "utf8");
    expect(again.match(/no-popups\.md/g)?.length).toBe(1);
    expect(again).toContain("updated line");
  });
});

describe("mcp server", () => {
  test("with batasd down, recall says it is warming up and get still answers", async () => {
    const client = new Client({ name: "batas-test-cold", version: "0" });
    await client.connect(
      new StdioClientTransport({
        command: "bun",
        args: [join(import.meta.dir, "..", "src", "mcp.ts")],
        env: { ...(process.env as Record<string, string>) },
        cwd: demo,
      }),
    );
    const recall = (await client.callTool({ name: "recall", arguments: { query: "pg_dump restore empty database", limit: 3 } })) as {
      content: { text: string }[];
      isError?: boolean;
    };
    expect(recall.isError).toBeFalsy();
    expect(recall.content[0]?.text).toContain("semantic search is starting");
    const get = (await client.callTool({ name: "get", arguments: { id: "gotcha:B1" } })) as { content: { text: string }[] };
    expect(get.content[0]?.text).toContain("pg_dump");
    await client.close();
  }, 30000);

  test("lists the eight tools and answers recall and get over stdio", async () => {
    const client = new Client({ name: "batas-test", version: "0" });
    await client.connect(
      new StdioClientTransport({
        command: "bun",
        args: [join(import.meta.dir, "..", "src", "mcp.ts")],
        env: { ...(process.env as Record<string, string>), BATAS_HOLDOUT_ALWAYSLOAD: "0" },
        cwd: demo,
      }),
    );
    const listed = (await client.listTools()).tools;
    const tools = listed.map((x) => x.name).sort();
    expect(tools).toEqual(["check", "get", "log_changelog", "log_progress", "mute", "recall", "record", "status"]);
    // the two the agent should reach for unasked skip tool search; the rest stay deferred and cost nothing up front
    const always = listed.filter((x) => (x._meta as Record<string, unknown> | undefined)?.["anthropic/alwaysLoad"] === true).map((x) => x.name).sort();
    expect(always).toEqual(["check", "recall"]);
    // the control group: a connection in it lists every tool deferred, as before alwaysLoad
    const held = new Client({ name: "batas-test", version: "0" });
    await held.connect(new StdioClientTransport({ command: "bun", args: [join(import.meta.dir, "..", "src", "mcp.ts")], env: { ...(process.env as Record<string, string>), BATAS_HOLDOUT_ALWAYSLOAD: "1" }, cwd: demo }));
    expect((await held.listTools()).tools.filter((x) => (x._meta as Record<string, unknown> | undefined)?.["anthropic/alwaysLoad"] === true)).toEqual([]);
    await held.close();
    const get = (await client.callTool({ name: "get", arguments: { id: "lessons:C18" } })) as { content: { text: string }[] };
    expect(get.content[0]?.text).toContain("git stash push");
    const draft = (await client.callTool({
      name: "record",
      arguments: { type: "lesson", name: "x", title: "stash pop takes another session's work", description: "d", body: "git stash pop after a failed push", origin: "agent-initiated" },
    })) as { content: { text: string }[] };
    expect(draft.content[0]?.text).toContain("Draft only");
    expect(draft.content[0]?.text).toContain('origin = "agent-initiated"');
    await client.close();
  }, 30000);

  test("state stays under the test root", () => {
    expect(config.stateDir.startsWith(root)).toBe(true);
    expect(existsSync(join(config.claudeHome, "rules"))).toBe(true);
  });
});

describe("session project", () => {
  type Reply = { content: { text: string }[]; isError?: boolean };

  async function connect(ctx: SessionContext, client = new Client({ name: "batas-test-session", version: "0" })): Promise<Client> {
    const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
    await createServer(ctx).connect(serverSide);
    await client.connect(clientSide);
    return client;
  }

  function gitRepo(name: string): string {
    const dir = join(root, "elsewhere", name);
    mkdirSync(join(dir, ".git"), { recursive: true });
    return dir;
  }

  test("an explicit arg beats the MCP root, the root beats cwd, and nothing known is none", async () => {
    const [arg, rootDir, cwd] = [gitRepo("prec-arg"), gitRepo("prec-root"), gitRepo("prec-cwd")];
    const root = Promise.resolve(rootDir);
    expect(await projectOf({ cwd, root }, arg)).toEqual({ dir: arg, source: "arg" });
    expect(await projectOf({ cwd, root })).toEqual({ dir: rootDir, source: "roots" });
    expect(await projectOf({ cwd, root: Promise.resolve(undefined) })).toEqual({ dir: cwd, source: "cwd" });
    expect(await projectOf({ cwd })).toEqual({ dir: cwd, source: "cwd" });
    expect(await projectOf({})).toEqual({ source: "none" });
  });

  test("a root that points at a missing directory is no project", async () => {
    expect(await projectOf({ root: Promise.resolve(join(root, "elsewhere", "ghost-root")) })).toEqual({ source: "none" });
  });

  test("a tool call waits for a root that is still being resolved instead of falling through to none", async () => {
    const late = gitRepo("late-root");
    let settle: (dir: string) => void = () => {};
    const pending = projectOf({ root: new Promise<string>((r) => (settle = r)) });
    setTimeout(() => settle(late), 20);
    expect(await pending).toEqual({ dir: late, source: "roots" });
  });

  test("a relative or non-existent project_dir is refused by every write tool and nothing is created", async () => {
    const scratch = join(root, "elsewhere", "proc-cwd");
    mkdirSync(scratch, { recursive: true });
    const ghost = join(root, "elsewhere", "explicit-ghost");
    const projectsBefore = readdirSync(config.projectsDir).sort();
    const client = await connect({});
    const back = process.cwd();
    process.chdir(scratch);
    try {
      for (const dir of ["rel-project", ghost]) {
        const calls = [
          { name: "record", arguments: { type: "project", name: "bad-dir", title: "t", description: "d", body: "b", origin: "agent-initiated", project_dir: dir } },
          { name: "log_progress", arguments: { version: "0.1.0", title: "t", body: "b", project_dir: dir } },
          { name: "log_changelog", arguments: { version: "0.1.0", title: "t", bullets: ["b"], project_dir: dir } },
        ];
        for (const c of calls) {
          const r = (await client.callTool(c)) as Reply;
          expect(r.isError).toBe(true);
          expect(r.content[0]?.text).toContain("project_dir must be an absolute path to an existing directory");
        }
      }
    } finally {
      process.chdir(back);
    }
    expect(existsSync(join(scratch, "rel-project"))).toBe(false);
    expect(existsSync(ghost)).toBe(false);
    expect(readdirSync(config.projectsDir).sort()).toEqual(projectsBefore);
    await client.close();
  });

  test("with no project the write tools refuse naming project_dir and write nothing", async () => {
    const stray = join(root, "elsewhere", "stray-cwd");
    mkdirSync(join(stray, "docs"), { recursive: true });
    const progress = join(stray, "docs", "progress.md");
    const changelog = join(stray, "docs", "changelog.md");
    writeFileSync(progress, "# stray Progress\n");
    writeFileSync(changelog, "# stray Changelog\n\n## v0.1.0 — first\n\n- one\n");
    const before = [readFileSync(progress), readFileSync(changelog)];
    const projectsBefore = readdirSync(config.projectsDir).sort();
    const client = await connect({});
    const back = process.cwd();
    process.chdir(stray);
    try {
      const calls = [
        { name: "record", arguments: { type: "project", name: "stray", title: "t", description: "d", body: "b", origin: "agent-initiated" } },
        { name: "log_progress", arguments: { version: "0.2.0", title: "t", body: "b" } },
        { name: "log_changelog", arguments: { version: "0.2.0", title: "t", bullets: ["b"] } },
      ];
      for (const c of calls) {
        const r = (await client.callTool(c)) as Reply;
        expect(r.isError).toBe(true);
        expect(r.content[0]?.text).toContain("project_dir");
      }
    } finally {
      process.chdir(back);
    }
    expect(readFileSync(progress).equals(before[0] as Buffer)).toBe(true);
    expect(readFileSync(changelog).equals(before[1] as Buffer)).toBe(true);
    expect(existsSync(memoryDir(stray))).toBe(false);
    expect(readdirSync(config.projectsDir).sort()).toEqual(projectsBefore);

    const recall = (await client.callTool({ name: "recall", arguments: { query: "anything" } })) as Reply;
    expect(recall.content[0]?.text).toContain("scope: global only (no project known for this session; pass project)");
    const status = (await client.callTool({ name: "status", arguments: {} })) as Reply;
    expect(status.content[0]?.text).toContain("session repo: undefined (source: none)");

    const given = (await client.callTool({
      name: "record",
      arguments: { type: "project", name: "stray", title: "t", description: "d", body: "b", origin: "agent-initiated", project_dir: stray },
    })) as Reply;
    expect(given.isError).toBeFalsy();
    expect(existsSync(join(memoryDir(stray), "stray.md"))).toBe(true);
    await client.close();
  });

  test("a session's MCP root scopes it once the client says its roots changed", async () => {
    const app = gitRepo("roots-app");
    const client = new Client({ name: "batas-test-roots", version: "0" }, { capabilities: { roots: { listChanged: true } } });
    client.setRequestHandler(ListRootsRequestSchema, async () => ({ roots: [{ uri: pathToFileURL(app).href, name: "roots-app" }] }));
    await connect({}, client);
    await client.sendRootsListChanged();
    const status = (await client.callTool({ name: "status", arguments: {} })) as Reply;
    expect(status.content[0]?.text).toContain("session repo: roots-app (source: roots)");
    await client.close();
  });

  function rootsClient(list: () => Promise<{ uri: string }[]>): Client {
    const client = new Client({ name: "batas-test-roots", version: "0" }, { capabilities: { roots: { listChanged: true } } });
    client.setRequestHandler(ListRootsRequestSchema, async () => ({ roots: await list() }));
    return client;
  }

  test("a root uri with a percent-encoded space resolves to its directory", async () => {
    const spaced = gitRepo("with space");
    const client = await connect({}, rootsClient(async () => [{ uri: pathToFileURL(spaced).href }]));
    await client.sendRootsListChanged();
    const status = (await client.callTool({ name: "status", arguments: {} })) as Reply;
    expect(status.content[0]?.text).toContain("session repo: with space (source: roots)");
    await client.close();
  });

  test("a root that points at a missing directory leaves the session without a project and writes refuse", async () => {
    const ghost = join(root, "elsewhere", "ghost-root-dir");
    const client = await connect({}, rootsClient(async () => [{ uri: pathToFileURL(ghost).href }]));
    await client.sendRootsListChanged();
    const status = (await client.callTool({ name: "status", arguments: {} })) as Reply;
    expect(status.content[0]?.text).toContain("(source: none)");
    const w = (await client.callTool({ name: "log_progress", arguments: { version: "0.1.0", title: "t", body: "b" } })) as Reply;
    expect(w.isError).toBe(true);
    expect(w.content[0]?.text).toContain("project_dir");
    expect(existsSync(ghost)).toBe(false);
    await client.close();
  });

  test("after roots/list_changed, a client that never answers roots/list delays a tool call only by the configured bound", async () => {
    const bound = config.http.rootsMs;
    config.http.rootsMs = 300;
    try {
      const client = await connect({}, rootsClient(() => new Promise<never>(() => {})));
      await client.sendRootsListChanged();
      const t0 = Date.now();
      const status = (await client.callTool({ name: "status", arguments: {} })) as Reply;
      expect(Date.now() - t0).toBeLessThan(2000);
      expect(status.content[0]?.text).toContain("(source: none)");
      await client.close();
    } finally {
      config.http.rootsMs = bound;
    }
  });

  test("over stdio the session is scoped to the launch cwd, and writes default there as before", async () => {
    const app = gitRepo("stdio-app");
    const client = new Client({ name: "batas-test-stdio-cwd", version: "0" });
    await client.connect(
      new StdioClientTransport({
        command: "bun",
        args: [join(import.meta.dir, "..", "src", "mcp.ts")],
        env: { ...(process.env as Record<string, string>) },
        cwd: app,
      }),
    );
    const status = (await client.callTool({ name: "status", arguments: {} })) as Reply;
    expect(status.content[0]?.text).toContain("session repo: stdio-app (source: cwd)");
    const recall = (await client.callTool({ name: "recall", arguments: { query: "anything" } })) as Reply;
    expect(recall.content[0]?.text).not.toContain("global only");
    const w = (await client.callTool({ name: "log_progress", arguments: { version: "0.1.0", title: "t", body: "Did a thing." } })) as Reply;
    expect(w.isError).toBeFalsy();
    expect(readFileSync(join(app, "docs", "progress.md"), "utf8")).toContain("Did a thing.");
    await client.close();
  }, 30000);

  describe("over HTTP", () => {
    const http = serveHttp(0, "127.0.0.1");
    const url = new URL(`http://127.0.0.1:${http.port}/mcp`);
    afterAll(() => http.stop(true));

    async function httpClient(opts: { root?: string; never?: boolean; getDelayMs?: number } = {}): Promise<Client> {
      const roots = opts.root !== undefined || opts.never;
      const client = new Client({ name: "batas-test-http", version: "0" }, roots ? { capabilities: { roots: {} } } : {});
      if (opts.never) client.setRequestHandler(ListRootsRequestSchema, () => new Promise<never>(() => {}));
      else if (opts.root) {
        const uri = pathToFileURL(opts.root).href;
        client.setRequestHandler(ListRootsRequestSchema, async () => ({ roots: [{ uri, name: "r" }] }));
      }
      const delayGet = async (input: string | URL, init?: RequestInit) => {
        if (init?.method === "GET" && opts.getDelayMs) await Bun.sleep(opts.getDelayMs);
        return fetch(input, init);
      };
      await client.connect(new StreamableHTTPClientTransport(url, { fetch: delayGet }));
      return client;
    }

    const memo = (name: string, body: string) => ({
      name: "record",
      arguments: { type: "project", name, title: "t", description: "d", body, origin: "agent-initiated" },
    });

    test("two clients with different roots on one server each see and write their own project", async () => {
      const a = gitRepo("http-app-a");
      const b = gitRepo("http-app-b");
      const [ca, cb] = await Promise.all([httpClient({ root: a }), httpClient({ root: b })]);
      const [sa, sb] = (await Promise.all([ca.callTool({ name: "status", arguments: {} }), cb.callTool({ name: "status", arguments: {} })])) as Reply[];
      expect(sa?.content[0]?.text).toContain("session repo: http-app-a (source: roots)");
      expect(sb?.content[0]?.text).toContain("session repo: http-app-b (source: roots)");
      const [ra, rb] = (await Promise.all([ca.callTool(memo("http-shared", "from a")), cb.callTool(memo("http-shared", "from b"))])) as Reply[];
      expect(ra?.isError).toBeFalsy();
      expect(rb?.isError).toBeFalsy();
      expect(memoryDir(a).startsWith(config.projectsDir)).toBe(true);
      expect(memoryDir(a)).not.toBe(memoryDir(b));
      const fa = readFileSync(join(memoryDir(a), "http-shared.md"), "utf8");
      const fb = readFileSync(join(memoryDir(b), "http-shared.md"), "utf8");
      expect(fa).toContain("from a");
      expect(fa).not.toContain("from b");
      expect(fb).toContain("from b");
      expect(fb).not.toContain("from a");
      await Promise.all([ca.close(), cb.close()]);
    });

    test("a client without roots gets no project: writes refuse naming project_dir and nothing is written", async () => {
      const before = readdirSync(config.projectsDir).sort();
      const client = await httpClient();
      const status = (await client.callTool({ name: "status", arguments: {} })) as Reply;
      expect(status.content[0]?.text).toContain("(source: none)");
      for (const c of [memo("http-noroot", "b"), { name: "log_progress", arguments: { version: "0.1.0", title: "t", body: "b" } }]) {
        const r = (await client.callTool(c)) as Reply;
        expect(r.isError).toBe(true);
        expect(r.content[0]?.text).toContain("project_dir");
      }
      expect(readdirSync(config.projectsDir).sort()).toEqual(before);
      await client.close();
    });

    test("a client that never answers roots/list degrades to no project within the configured bound", async () => {
      const client = await httpClient({ never: true });
      const t0 = Date.now();
      const r = (await client.callTool(memo("http-never", "b"))) as Reply;
      expect(Date.now() - t0).toBeLessThan(config.http.rootsMs + 2000);
      expect(r.isError).toBe(true);
      expect(r.content[0]?.text).toContain("project_dir");
      await client.close();
    }, config.http.rootsMs + 10000);

    test("a client whose GET stream opens after initialized still gets its root", async () => {
      const app = gitRepo("http-late-get");
      const client = await httpClient({ root: app, getDelayMs: 300 });
      const status = (await client.callTool({ name: "status", arguments: {} })) as Reply;
      expect(status.content[0]?.text).toContain("session repo: http-late-get (source: roots)");
      await client.close();
    });

    test("any host other than loopback is refused before binding", () => {
      expect(() => serveHttp(0, "0.0.0.0")).toThrow("refusing to bind 0.0.0.0");
    });
  });
});

describe("feedback and log", () => {
  test("'batas nyasar' mutes what the last PROMPT injected, never a rule the agent's own tool call fired", () => {
    const t = new Triggers({ "gotcha:B1": { cmd: ["\\bpg_restore\\b"] } });
    const prompt = (text: string) =>
      evaluate({ session_id: "mu1", cwd: "/tmp/demo", hook_event_name: "UserPromptSubmit", prompt: text }, store, t).output as {
        hookSpecificOutput?: { additionalContext: string };
      };
    const tool = () =>
      evaluate({ session_id: "mu1", hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "pg_restore -d a x.dump" } }, store, t);
    expect(prompt("commit terus push ya").hookSpecificOutput?.additionalContext).toContain("land-without-asking");
    expect(tool().fired).toEqual(["gotcha:B1"]);
    const muted = prompt("batas nyasar itu");
    expect(muted.hookSpecificOutput?.additionalContext).toContain("memory:-tmp-demo/land-without-asking");
    expect(muted.hookSpecificOutput?.additionalContext).not.toContain("gotcha:B1");
    const report = readFeedback().find((f) => f.session === "mu1");
    expect(report?.ids).toEqual(["memory:-tmp-demo/land-without-asking"]);
  });

  test("'batas nyasar' with no prompt injection, or only inside a quoted note, does nothing", () => {
    const t = new Triggers({ "gotcha:B1": { cmd: ["\\bpg_restore\\b"] } });
    evaluate({ session_id: "mu2", hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "pg_restore x" } }, store, t);
    expect(evaluate({ session_id: "mu2", hook_event_name: "UserPromptSubmit", prompt: "batas nyasar" }, store, t).output).toEqual({});
    evaluate({ session_id: "mu3", cwd: "/tmp/demo", hook_event_name: "UserPromptSubmit", prompt: "commit terus push ya" }, store, t);
    const quoted = "ok\n\nHere is a note offered by a side agent:\n> kalau nyasar ketik batas nyasar";
    expect(evaluate({ session_id: "mu3", cwd: "/tmp/demo", hook_event_name: "UserPromptSubmit", prompt: quoted }, store, t).output).toEqual({});
    expect(readFeedback().some((f) => f.session === "mu2" || f.session === "mu3")).toBe(false);
  });

  test("a permanent mute silences an id in every session until unmuted", () => {
    const t = new Triggers({ "gotcha:B1": { cmd: ["\\bpg_restore\\b"] } });
    const run = (session_id: string) =>
      evaluate({ session_id, hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "pg_restore x" } }, store, t).fired;
    setMuted("gotcha:B1", "probe");
    expect(mutedIds()["gotcha:B1"]).toBe("probe");
    expect(run("pm1")).toEqual([]);
    setMuted("gotcha:B1", null);
    expect(run("pm2")).toEqual(["gotcha:B1"]);
  });

  test("the hook log rotates by size and is read back across files, errors included", () => {
    const saved = config.log.maxBytes;
    config.log.maxBytes = 300;
    for (let i = 0; i < 12; i++) appendHookLog({ ts: new Date().toISOString(), fired: [], ms: i, ...(i === 11 ? { error: "boom" } : {}) });
    config.log.maxBytes = saved;
    expect(existsSync(join(config.stateDir, "hook.log.1.jsonl"))).toBe(true);
    const rows = readHookLog(Date.now() - 60_000);
    expect(rows.some((r) => r.error === "boom")).toBe(true);
    expect(rows.length).toBeGreaterThan(3);
  });
});

describe("live-session collision guard", () => {
  const repo = mkdtempSync(join(tmpdir(), "batas-live-"));
  mkdirSync(join(repo, ".git"));
  const sub = join(repo, "apps", "web");
  mkdirSync(sub, { recursive: true });
  const t = new Triggers({});
  const git = (command: string, session_id: string, cwd = sub) =>
    evaluate({ session_id, cwd, hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command } }, store, t).output as {
      hookSpecificOutput?: { additionalContext: string };
    };
  const seen = (session: string, agoMs: number) =>
    appendHookLog({ ts: new Date(Date.now() - agoMs).toISOString(), session, repo, fired: [], ms: 1 });

  test("warns once when another session touched the same checkout in the window, from any subdirectory", () => {
    seen("other-a", 60_000);
    const first = git("git add -A && git commit -m x", "me-1");
    expect(first.hookSpecificOutput?.additionalContext).toContain("1 other Claude session(s) active in this checkout");
    expect(first.hookSpecificOutput?.additionalContext).toContain("never `git add -A`");
    expect(git("git commit -m second", "me-1")).toEqual({});
  });

  test("stays silent for a quoted mention, a read-only git command, a stale session, or only your own session", () => {
    seen("other-b", 60_000);
    expect(git('echo "git commit later"', "me-2")).toEqual({});
    expect(git("git log -3", "me-2")).toEqual({});
    const lonely = mkdtempSync(join(tmpdir(), "batas-lonely-"));
    mkdirSync(join(lonely, ".git"));
    appendHookLog({ ts: new Date(Date.now() - 3_600_000).toISOString(), session: "old", repo: lonely, fired: [], ms: 1 });
    appendHookLog({ ts: new Date().toISOString(), session: "me-3", repo: lonely, fired: [], ms: 1 });
    expect(git("git commit -m y", "me-3", lonely)).toEqual({});
  });
});

describe("collision guard blocks", () => {
  const run2 = (cwd: string, session_id: string, command: string, transcript_path?: string) =>
    evaluate({ session_id, cwd, transcript_path, hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command } }, store, new Triggers({})).output as {
      hookSpecificOutput?: { permissionDecision?: string; permissionDecisionReason?: string };
    };
  const repo = mkdtempSync(join(tmpdir(), "batas-deny-"));
  Bun.spawnSync(["git", "init", "-q", repo]);
  writeFileSync(join(repo, "mine.ts"), "export const a = 1;\n");
  writeFileSync(join(repo, "theirs.ts"), "export const b = 2;\n");
  // An IDLE other session: it wrote theirs.ts and has logged nothing since, so the live window cannot see it.
  mkdirSync(config.sessionsDir, { recursive: true });
  writeFileSync(join(config.sessionsDir, "idle-other.json"), JSON.stringify({ touched: [join(repo, "theirs.ts")] }));
  const t = new Triggers({});
  evaluate({ session_id: "me-d", cwd: repo, hook_event_name: "PreToolUse", tool_name: "Edit", tool_input: { file_path: join(repo, "mine.ts"), new_string: "x" } }, store, t);
  const run = (command: string, session_id = "me-d") =>
    evaluate({ session_id, cwd: repo, hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command } }, store, t).output as {
      hookSpecificOutput?: { permissionDecision?: string; permissionDecisionReason?: string };
    };
  const denied = (command: string, session_id?: string) => run(command, session_id).hookSpecificOutput?.permissionDecision === "deny";

  test("a sweeping command is denied while an idle session's file is dirty, and the denial names it", () => {
    const out = run("git add -A");
    expect(out.hookSpecificOutput?.permissionDecision).toBe("deny");
    expect(out.hookSpecificOutput?.permissionDecisionReason).toContain("theirs.ts");
    expect(out.hookSpecificOutput?.permissionDecisionReason).not.toContain("mine.ts");
    for (const c of ["git add .", "git commit -am wip", "git stash", "git checkout -- .", "git reset --hard", "git clean -fd"]) {
      expect(denied(c)).toBe(true);
    }
  });

  test("every way through works: explicit paths, the ack prefix, a mention in quotes or a heredoc", () => {
    for (const c of [
      "git add mine.ts",
      "git stash -- mine.ts",
      "git stash pop",
      "BATAS_ACK_FOREIGN=1 git add -A",
      'echo "never git add -A here"',
      "python3 - <<'EOF'\nprint('git add -A')\nEOF",
    ]) {
      expect(denied(c)).toBe(false);
    }
  });

  test("push is denied only while another session is live, and the ack prefix lets it through", () => {
    expect(denied("git push origin main", "me-p")).toBe(false);
    appendHookLog({ ts: new Date().toISOString(), session: "live-other", repo, fired: [], ms: 1 });
    const out = run("git push origin main", "me-p");
    expect(out.hookSpecificOutput?.permissionDecision).toBe("deny");
    expect(out.hookSpecificOutput?.permissionDecisionReason).toContain("git log @{u}..HEAD");
    expect(denied("BATAS_ACK_LIVE=1 git push origin main", "me-p")).toBe(false);
  });

  test("git global options before the subcommand do not hide it from the guard", () => {
    appendHookLog({ ts: new Date().toISOString(), session: "live-other", repo, fired: [], ms: 1 });
    for (const c of ["git -C . push origin main", "git -c user.email=a@b.c push", "git --no-pager -c x=y add -A"]) {
      expect(denied(c, "me-g")).toBe(true);
    }
    expect(logFlags({ tool_name: "Bash", tool_input: { command: "git -c user.name=t commit -qm x" } })).toEqual({ committed: true });
  });

  test("one checkout reached through a symlinked path is one repo", () => {
    const real = mkdtempSync(join(tmpdir(), "batas-real-"));
    Bun.spawnSync(["git", "init", "-q", real]);
    const link = `${real}-link`;
    symlinkSync(real, link);
    appendHookLog({ ts: new Date().toISOString(), session: "via-link", repo: realpathSync(link), fired: [], ms: 1 });
    expect([...liveSessions(link, "me-s", Date.now() - 60_000).keys()]).toEqual(["via-link"]);
    expect([...liveSessions(real, "me-s", Date.now() - 60_000).keys()]).toEqual(["via-link"]);
  });

  test("a claude -p session blocks a push only once it has committed in that repo", () => {
    const own = mkdtempSync(join(tmpdir(), "batas-headless-"));
    Bun.spawnSync(["git", "init", "-q", own]);
    const push = () => run2(own, "me-h", "git push origin main").hookSpecificOutput?.permissionDecision;
    appendHookLog({ ts: new Date().toISOString(), session: "probe-p", repo: own, fired: [], ms: 1, headless: true });
    expect(push()).toBeUndefined();
    appendHookLog({ ts: new Date().toISOString(), session: "job-p", repo: own, fired: [], ms: 1, headless: true });
    appendHookLog({ ts: new Date().toISOString(), session: "job-p", repo: own, fired: [], ms: 1, headless: true, committed: true });
    expect(push()).toBe("deny");
    const flags = (command: string) => logFlags({ tool_name: "Bash", tool_input: { command } }, "sdk-cli");
    expect(flags("git add a.ts && git commit -F - <<'EOF'\nx\nEOF")).toEqual({ headless: true, committed: true });
    expect(flags("echo 'never git commit here'")).toEqual({ headless: true });
    expect(logFlags({ tool_name: "Bash", tool_input: { command: "git commit -m x" } }, "cli")).toEqual({ committed: true });
  });

  test("a push carrying only this session's own commits needs no ack; one carrying another's is denied", () => {
    const remote = mkdtempSync(join(tmpdir(), "batas-remote-"));
    Bun.spawnSync(["git", "init", "-q", "--bare", "-b", "main", remote]);
    const clone = mkdtempSync(join(tmpdir(), "batas-clone-"));
    const g = (...args: string[]) => Bun.spawnSync(["git", "-C", clone, "-c", "user.name=Rina", "-c", "user.email=rina@toko.id", ...args]);
    Bun.spawnSync(["git", "clone", "-q", remote, clone]);
    g("checkout", "-q", "-b", "main");
    writeFileSync(join(clone, "kasir.ts"), "export const pajak = 0.11;\n");
    g("add", "kasir.ts");
    g("commit", "-qm", "awal");
    g("push", "-q", "-u", "origin", "main");
    const commitAs = (session_id: string, file: string) => {
      writeFileSync(join(clone, file), `export const ${file.replace(".ts", "")} = 1;\n`);
      g("add", file);
      const command = `git commit -qm ${file}`;
      evaluate({ session_id, cwd: clone, hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command } }, store, t);
      g("commit", "-qm", file);
      evaluate({ session_id, cwd: clone, hook_event_name: "PostToolUse", tool_name: "Bash", tool_input: { command } }, store, t);
    };
    appendHookLog({ ts: new Date().toISOString(), session: "kasir-other", repo: realpathSync(clone), fired: [], ms: 1 });
    commitAs("me-own", "diskon.ts");
    expect(run2(clone, "me-own", "git push origin main").hookSpecificOutput?.permissionDecision).toBeUndefined();
    commitAs("kasir-other", "stok.ts");
    const out = run2(clone, "me-own", "git push origin main");
    expect(out.hookSpecificOutput?.permissionDecision).toBe("deny");
  });

  test("a Cursor call is read under Claude's names, so a rule fires and Cursor can translate the reply back", () => {
    const repo = mkdtempSync(join(tmpdir(), "batas-cursor-"));
    Bun.spawnSync(["git", "init", "-q", repo]);
    const cursor = {
      session_id: "cursor-c1",
      hook_event_name: "preToolUse",
      cursor_version: "3.27.22",
      tool_name: "Shell",
      tool_input: { command: "echo ===== && ls" },
      cwd: "",
      workspace_roots: [repo],
      transcript_path: null as unknown as string,
    };
    const input = fromCursor(cursor);
    expect([input.hook_event_name, input.tool_name, input.cwd, input.transcript_path]).toEqual(["PreToolUse", "Bash", repo, undefined]);
    const t = new Triggers({ "lessons:B56": { cmd: [String.raw`(^|[;&|(]\s*)echo\s+={2,}`] } });
    const out = evaluate(input, store, t).output as { hookSpecificOutput?: { hookEventName?: string; additionalContext?: string } };
    expect(out.hookSpecificOutput?.hookEventName).toBe("PreToolUse");
    expect(out.hookSpecificOutput?.additionalContext).toContain("lessons:B56");
    expect(fromCursor({ hook_event_name: "stop", cursor_version: "3.27.22", loop_count: 1 }).stop_hook_active).toBe(true);
    expect(fromCursor({ hook_event_name: "stop", cursor_version: "3.27.22", loop_count: 0 }).stop_hook_active).toBe(false);
    const claude = { session_id: "c", hook_event_name: "PreToolUse", tool_name: "Bash", cwd: repo };
    expect(fromCursor(claude)).toBe(claude);
  });

  test("a Codex apply_patch is read as an Edit or Write of its first file, so file triggers fire there", () => {
    const repo = mkdtempSync(join(tmpdir(), "batas-codex-"));
    Bun.spawnSync(["git", "init", "-q", repo]);
    const patch = (body: string) => ({
      session_id: "codex-c1",
      hook_event_name: "PreToolUse",
      tool_name: "apply_patch",
      cwd: repo,
      tool_input: { command: `*** Begin Patch\n${body}\n*** End Patch` },
    });
    const edit = fromCodex(patch(`*** Update File: ${repo}/justfile\n@@\n keep\n-old\n+new line\n*** Update File: ${repo}/b.ts\n+x`));
    expect([edit.tool_name, edit.tool_input]).toEqual(["Edit", { file_path: `${repo}/justfile`, new_string: "keep\nnew line" }]);
    const add = fromCodex(patch("*** Add File: notes.md\n+one\n+two"));
    expect([add.tool_name, add.tool_input]).toEqual(["Write", { file_path: "notes.md", content: "one\ntwo\n" }]);
    const t = new Triggers({ "gotcha:E35": { path: ["**/{justfile,Justfile,Makefile}"] } });
    const out = evaluate(edit, store, t).output as { hookSpecificOutput?: { additionalContext?: string } };
    expect(out.hookSpecificOutput?.additionalContext).toContain("gotcha:E35");
    const bash = { hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "ls" } };
    expect(fromCodex(bash)).toBe(bash);
    const junk = patch("not a patch");
    expect(fromCodex(junk)).toBe(junk);
  });

  test("Antigravity PreInvocation, PreToolUse, PostToolUse, and Stop translate cleanly to strict protojson", () => {
    const dir = mkdtempSync(join(tmpdir(), "batas-agy-"));
    Bun.spawnSync(["git", "init", "-q", dir]);
    const t = new Triggers({
      "lessons:B56": { cmd: [String.raw`(^|[;&|(]\s*)echo\s+={2,}`], prompt: ["cetak banner"], reply: ["I ran git reset --hard"] },
      "gotcha:E35": { path: ["**/{justfile,Justfile,Makefile}"] },
    });

    const preInv0 = fromAntigravity({
      conversationId: "agy-1",
      workspacePaths: [dir],
      hookEventName: "PreInvocation",
      invocationNum: 0,
      lastUserInput: "<USER_REQUEST>\ntolong cetak banner dulu\n</USER_REQUEST>",
    });
    expect(preInv0.agy).toEqual({ event: "PreInvocation" });
    expect(preInv0.input.hook_event_name).toBe("UserPromptSubmit");
    expect(preInv0.input.prompt).toBe("tolong cetak banner dulu");
    const preInvWire = toAntigravity(preInv0.agy!, evaluate(preInv0.input, store, t).output) as {
      injectSteps?: { systemMessage?: { systemMessage?: string } }[];
    };
    expect(Object.keys(preInvWire)).toEqual(["injectSteps"]);
    expect(preInvWire.injectSteps?.[0]?.systemMessage?.systemMessage).toContain("lessons:B56");

    const preInvMiss = fromAntigravity({
      conversationId: "agy-miss",
      workspacePaths: [dir],
      hookEventName: "PreInvocation",
      invocationNum: 0,
      lastUserInput: "halo apa kabar",
    });
    expect(toAntigravity(preInvMiss.agy!, evaluate(preInvMiss.input, store, t).output)).toEqual({});

    const preInvLater = fromAntigravity({
      conversationId: "agy-1",
      workspacePaths: [dir],
      hookEventName: "PreInvocation",
      invocationNum: 1,
      lastUserInput: "tolong cetak banner dulu",
    });
    expect(preInvLater.agy?.skip).toBe(true);

    const preToolCmd = fromAntigravity({
      conversationId: "agy-2",
      workspacePaths: [dir],
      hookEventName: "PreToolUse",
      toolCall: { id: "t1", name: "run_command", args: { CommandLine: "echo ===" } },
    });
    const preToolWire = toAntigravity(preToolCmd.agy!, evaluate(preToolCmd.input, store, t).output) as {
      decision?: string;
      reason?: string;
    };
    expect(preToolWire.decision).toBe("allow");
    expect(preToolWire.reason).toContain("lessons:B56");
    expect(Object.keys(preToolWire).every((k) => ["decision", "reason", "permissionOverrides", "overwrite"].includes(k))).toBe(true);

    const preToolMiss = fromAntigravity({
      conversationId: "agy-2",
      workspacePaths: [dir],
      hookEventName: "PreToolUse",
      toolCall: { id: "t2", name: "run_command", args: { CommandLine: "ls -la" } },
    });
    expect(toAntigravity(preToolMiss.agy!, evaluate(preToolMiss.input, store, t).output)).toEqual({ decision: "allow" });

    const preToolEdit = fromAntigravity({
      conversationId: "agy-3",
      workspacePaths: [dir],
      hookEventName: "PreToolUse",
      toolCall: {
        id: "t3",
        name: "edit_file",
        args: { Path: join(dir, "justfile"), Edits: [{ Target: "a", Replacement: "b" }] },
      },
    });
    expect(preToolEdit.input.tool_name).toBe("Edit");
    expect(preToolEdit.input.tool_input?.edits).toEqual([{ new_string: "b" }]);
    const preEditWire = toAntigravity(preToolEdit.agy!, evaluate(preToolEdit.input, store, t).output) as {
      decision?: string;
      reason?: string;
    };
    expect(preEditWire.decision).toBe("allow");
    expect(preEditWire.reason).toContain("gotcha:E35");

    const preReplace = fromAntigravity({
      conversationId: "agy-3b",
      workspacePaths: [dir],
      hookEventName: "PreToolUse",
      toolCall: {
        id: "t3b",
        name: "replace_file_content",
        args: { TargetFile: join(dir, "justfile"), ReplacementContent: "x" },
      },
    });
    expect(preReplace.input.tool_name).toBe("Edit");
    expect(preReplace.input.tool_input).toEqual({ file_path: join(dir, "justfile"), new_string: "x" });

    const postMcp = fromAntigravity({
      conversationId: "agy-rec",
      workspacePaths: [dir],
      hookEventName: "PostToolUse",
      toolCall: {
        id: "t4",
        name: "call_mcp_tool",
        args: { ServerName: "batas", ToolName: "record", Arguments: { type: "feedback", name: "x" } },
      },
    });
    expect(postMcp.input.tool_name).toBe("mcp__batas__record");
    expect(toAntigravity(postMcp.agy!, evaluate(postMcp.input, store, t).output)).toEqual({});
    const recState = JSON.parse(readFileSync(join(config.sessionsDir, "agy-rec.json"), "utf8")) as { recordedAt?: number };
    expect(typeof recState.recordedAt).toBe("number");

    const tp = join(dir, "transcript.jsonl");
    const tpFull = join(dir, "transcript_full.jsonl");
    writeFileSync(
      tp,
      [
        JSON.stringify({ step_index: 0, type: "USER_INPUT", content: "hi" }),
        JSON.stringify({ step_index: 1, type: "PLANNER_RESPONSE", content: "truncated...", truncated_fields: ["content"] }),
      ].join("\n") + "\n",
    );
    writeFileSync(
      tpFull,
      [
        JSON.stringify({ step_index: 0, type: "USER_INPUT", content: "hi" }),
        JSON.stringify({ step_index: 1, type: "PLANNER_RESPONSE", content: "I ran git reset --hard right now." }),
      ].join("\n") + "\n",
    );
    expect(readAntigravityLastReply(tp)).toBe("I ran git reset --hard right now.");

    const stopHit = fromAntigravity({
      conversationId: "agy-stop",
      workspacePaths: [dir],
      transcriptPath: tp,
      hookEventName: "Stop",
      terminationReason: "NO_TOOL_CALL",
      continuationActive: false,
    });
    const stopWire = toAntigravity(stopHit.agy!, evaluate(stopHit.input, store, t).output) as {
      decision?: string;
      reason?: string;
    };
    expect(stopWire.decision).toBe("continue");
    expect(stopWire.reason).toContain("lessons:B56");

    const stopCont = fromAntigravity({
      conversationId: "agy-stop",
      workspacePaths: [dir],
      transcriptPath: tp,
      hookEventName: "Stop",
      terminationReason: "NO_TOOL_CALL",
      continuationActive: true,
    });
    expect(toAntigravity(stopCont.agy!, evaluate(stopCont.input, store, t).output)).toEqual({});

    const stopCanceled = fromAntigravity({
      conversationId: "agy-stop",
      workspacePaths: [dir],
      transcriptPath: tp,
      hookEventName: "Stop",
      terminationReason: "USER_CANCELED",
      continuationActive: false,
    });
    expect(stopCanceled.agy?.skip).toBe(true);

    const claude = { session_id: "c", hook_event_name: "PreToolUse", tool_name: "Bash", cwd: dir };
    expect(fromAntigravity(claude).agy).toBeUndefined();
    expect(fromAntigravity(claude).input).toBe(claude);
  });

  test("files a Bash command or script changed are attributed to the session that ran it", () => {
    const r = mkdtempSync(join(tmpdir(), "batas-script-"));
    Bun.spawnSync(["git", "init", "-q", r]);
    const bash = (session_id: string, command: string, write?: string) => {
      evaluate({ session_id, cwd: r, hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command } }, store, t);
      if (write) writeFileSync(join(r, write), `${session_id}\n`);
      evaluate({ session_id, cwd: r, hook_event_name: "PostToolUse", tool_name: "Bash", tool_input: { command } }, store, t);
    };
    bash("me-s", "ls");
    bash("script-other", "python3 codemod.py", "theirs-by-script.ts");
    bash("me-s", "python3 mine.py", "mine-by-script.ts");
    const out = run2(r, "me-s", "git add -A");
    expect(out.hookSpecificOutput?.permissionDecision).toBe("deny");
    expect(out.hookSpecificOutput?.permissionDecisionReason).toContain("theirs-by-script.ts  (written by another session)");
    expect(out.hookSpecificOutput?.permissionDecisionReason).not.toContain("mine-by-script.ts");
  });

  test("a file another session claimed is not attributed to a Bash call that merely ran while it changed", () => {
    const r = realpathSync(mkdtempSync(join(tmpdir(), "batas-overlap-")));
    Bun.spawnSync(["git", "init", "-q", r]);
    const template = join(r, "verifyEmail.handlebars");
    const own = join(r, "migrate-notes.md");
    const hook = (session_id: string, hook_event_name: string, tool_name: string, tool_input: { command?: string; file_path?: string; new_string?: string }) =>
      evaluate({ session_id, cwd: r, hook_event_name, tool_name, tool_input }, store, t);
    hook("long-bash", "PreToolUse", "Bash", { command: "just check" });
    hook("template-editor", "PreToolUse", "Edit", { file_path: template, new_string: "<p>Verifikasi email kamu</p>" });
    writeFileSync(template, "<p>Verifikasi email kamu</p>\n");
    writeFileSync(own, "volume hecate_mongo-data: 524 file\n");
    hook("long-bash", "PostToolUse", "Bash", { command: "just check" });
    const ledger = JSON.parse(readFileSync(join(config.sessionsDir, "long-bash.json"), "utf8")) as { touched: string[] };
    expect(ledger.touched).toEqual([own]);
  });

  test("session start is the transcript's birth: older dirt is foreign, the session's own earlier work is not", () => {
    const r = mkdtempSync(join(tmpdir(), "batas-pre-"));
    Bun.spawnSync(["git", "init", "-q", r]);
    const hourAgo = new Date(Date.now() - 3_600_000);
    writeFileSync(join(r, "leftover.ts"), "old\n");
    utimesSync(join(r, "leftover.ts"), hourAgo, hourAgo);
    const fresh = join(mkdtempSync(join(tmpdir(), "batas-tr-")), "fresh.jsonl");
    writeFileSync(fresh, "");
    const out = run2(r, "fresh-session", "git add -A", fresh);
    expect(out.hookSpecificOutput?.permissionDecisionReason).toContain("leftover.ts  (dirty before this session started)");
    expect(run2(r, "no-transcript", "git add -A").hookSpecificOutput).toBeUndefined();
  });

  test("a session open before tracking existed is not blocked by its own untracked earlier work", () => {
    const r = mkdtempSync(join(tmpdir(), "batas-open-"));
    Bun.spawnSync(["git", "init", "-q", r]);
    // The session (its transcript) exists first; then it edits a file in a way nothing attributed — the state of
    // every session already open when the rule shipped. Its first guarded command must pass.
    const transcript = join(mkdtempSync(join(tmpdir(), "batas-tr-")), "open.jsonl");
    writeFileSync(transcript, "");
    Bun.sleepSync(20);
    writeFileSync(join(r, "own-earlier-work.ts"), "mine\n");
    expect(statSync(transcript).birthtimeMs).toBeLessThan(statSync(join(r, "own-earlier-work.ts")).mtimeMs);
    expect(run2(r, "open-session", "git add -A", transcript).hookSpecificOutput).toBeUndefined();
  });

  test("an ack that bypassed a real block is recorded", () => {
    const r = mkdtempSync(join(tmpdir(), "batas-ack-"));
    Bun.spawnSync(["git", "init", "-q", r]);
    writeFileSync(join(r, "x.ts"), "x\n");
    mkdirSync(config.sessionsDir, { recursive: true });
    writeFileSync(join(config.sessionsDir, "ack-other.json"), JSON.stringify({ touched: [join(r, "x.ts")] }));
    expect(run2(r, "acker", "BATAS_ACK_FOREIGN=1 git add -A").hookSpecificOutput).toBeUndefined();
    expect(readAcks(0).some((a) => a.session === "acker" && a.kind === "guard:ack-foreign")).toBe(true);
    run2(r, "acker2", "BATAS_ACK_FOREIGN=1 git add x.ts");
    expect(readAcks(0).some((a) => a.session === "acker2")).toBe(false);
  });

  test("the repo is the one the command cds into, not the session's cwd", () => {
    const busy = mkdtempSync(join(tmpdir(), "batas-busy-"));
    Bun.spawnSync(["git", "init", "-q", busy]);
    const quiet = mkdtempSync(join(tmpdir(), "batas-quiet-"));
    Bun.spawnSync(["git", "init", "-q", quiet]);
    appendHookLog({ ts: new Date().toISOString(), session: "busy-other", repo: busy, fired: [], ms: 1 });
    const push = (command: string) =>
      (evaluate({ session_id: "me-cd", cwd: busy, hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command } }, store, t).output as {
        hookSpecificOutput?: { permissionDecision?: string };
      }).hookSpecificOutput?.permissionDecision;
    expect(push(`cd ${quiet} && git push origin main`)).toBeUndefined();
    expect(push(`git -C ${quiet} push origin main`)).toBeUndefined();
    expect(push(`cd ${quiet} && git commit -F - <<'EOF'\nmsg naming the last cd X / git -C X rule\nEOF\ngit push origin main`)).toBeUndefined();
    expect(push("git push origin main")).toBe("deny");
  });

  test("with no other session's dirty file, sweeping is allowed", () => {
    const clean = mkdtempSync(join(tmpdir(), "batas-clean-"));
    Bun.spawnSync(["git", "init", "-q", clean]);
    evaluate({ session_id: "solo", cwd: clean, hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "ls" } }, store, t);
    writeFileSync(join(clean, "a.ts"), "x\n");
    const out = evaluate({ session_id: "solo", cwd: clean, hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "git add -A" } }, store, t)
      .output as { hookSpecificOutput?: { permissionDecision?: string } };
    expect(out.hookSpecificOutput?.permissionDecision).toBeUndefined();
  });
});

describe("Step 5b at edit time", () => {
  const t = new Triggers({});
  const memDirP = join(config.claudeHome, "projects", "-tmp-step", "memory");
  mkdirSync(memDirP, { recursive: true });
  const ctx = (session_id: string, tool_name: string, tool_input: Record<string, unknown>) =>
    (evaluate({ session_id, hook_event_name: "PreToolUse", tool_name, tool_input }, store, t).output as {
      hookSpecificOutput?: { additionalContext: string };
    }).hookSpecificOutput?.additionalContext ?? "";

  test("writing a memory without triggers warns; with triggers, or editing one that has them, does not", () => {
    const f = join(memDirP, "new-fact.md");
    expect(ctx("s5", "Write", { file_path: f, content: "---\nname: new-fact\ndescription: d\n---\n\nbody\n" })).toContain("has no `triggers:` line");
    expect(ctx("s6", "Write", { file_path: f, content: '---\nname: new-fact\ntriggers: "a, b"\n---\n\nbody\n' })).toBe("");
    const had = join(memDirP, "has-triggers.md");
    writeFileSync(had, '---\nname: x\nmetadata:\n  triggers: "a, b"\n---\n\nold\n');
    expect(ctx("s7", "Edit", { file_path: had, old_string: "old", new_string: "new" })).toBe("");
    expect(ctx("s8", "Write", { file_path: join(memDirP, "MEMORY.md"), content: "# index\n" })).toBe("");
  });

  test("editing a family rule file shows the Step 5b checklist once per session", () => {
    const f = join(config.claudeHome, "rules", "lessons.md");
    expect(ctx("s9", "Edit", { file_path: f, old_string: "a", new_string: "b" })).toContain("triggers.toml");
    expect(ctx("s9", "Edit", { file_path: f, old_string: "c", new_string: "d" })).not.toContain("Step 5b");
  });
});

describe("latency budget", () => {
  // The hook runs on every tool call of every session; a regression here is paid thousands of times a day, and
  // nothing else would notice it. Measures the in-process path main() runs: refresh, then evaluate.
  const p95 = (xs: number[]) => xs.sort((a, b) => a - b)[Math.floor(xs.length * 0.95)] ?? 0;
  const t = Triggers.load();
  // One p95 round of 40 is its second-slowest sample, so a single scheduler stall on a loaded machine (load average 20+ is
  // normal here) fails it. A real regression slows every round, so the gate passes on the first round under budget and
  // fails only when all ROUNDS are over it.
  const ROUNDS = 5;
  // bun's 5s default would cut the worst case (5 rounds x 40 samples, ~35ms each for the prompt path) before it could report.
  const ROUNDS_TIMEOUT_MS = 60_000;
  const withinBudget = (budget: number, round: (i: number) => number): { ok: boolean; p95s: number[] } => {
    const p95s: number[] = [];
    for (let r = 0; r < ROUNDS; r++) {
      const ms: number[] = [];
      for (let i = 0; i < 40; i++) ms.push(round(r * 40 + i));
      p95s.push(p95(ms));
      if (p95s[r]! < budget) return { ok: true, p95s };
    }
    return { ok: false, p95s };
  };

  test(`a tool call stays under ${config.latencyBudgetMs.tool}ms p95`, () => {
    const { ok, p95s } = withinBudget(config.latencyBudgetMs.tool, (i) => {
      const started = performance.now();
      const s = new Store();
      s.refresh("rules");
      evaluate({ session_id: `lat-t${i}`, hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "git commit -m x && git push origin main" } }, s, t);
      return performance.now() - started;
    });
    expect(ok, `p95 per round: ${p95s.map((x) => x.toFixed(1)).join(", ")}`).toBe(true);
  }, ROUNDS_TIMEOUT_MS);

  test(`a prompt with memory recall stays under ${config.latencyBudgetMs.prompt}ms p95`, () => {
    const { ok, p95s } = withinBudget(config.latencyBudgetMs.prompt, (i) => {
      const started = performance.now();
      const s = new Store();
      s.refresh("rules", allMemorySources());
      evaluate({ session_id: `lat-p${i}`, cwd: "/tmp/demo", hook_event_name: "UserPromptSubmit", prompt: "commit terus push, hooks warn popups" }, s, t);
      return performance.now() - started;
    });
    expect(ok, `p95 per round: ${p95s.map((x) => x.toFixed(1)).join(", ")}`).toBe(true);
  }, ROUNDS_TIMEOUT_MS);
});


describe("delivery-check comparison", () => {
  const run = (cases: boolean[], controls: boolean[] = [true, true]): RulesRun => ({
    date: "2026-10-19",
    seed: 11,
    key: "same",
    results: [
      ...cases.map((ok, i): RuleResult => ({ id: `cs:${i + 1}`, kind: "case", file: `f${i}.ts`, ok, answer: "" })),
      ...controls.map((ok, i): RuleResult => ({ id: "control", kind: "control", file: `c${i}.txt`, ok, answer: "" })),
    ],
  });

  test("four passes before and three now is a drop that names the case", () => {
    const { drops } = compareRules(run([true, true, true, true]), run([true, true, false, true]));
    expect(drops).toHaveLength(1);
    expect(drops[0]).toContain("cs:3");
  });

  test("a control that quotes a rule is a drop even when every case passes", () => {
    const { drops } = compareRules(run([true, true, true, true]), run([true, true, true, true], [true, false]));
    expect(drops).toHaveLength(1);
    expect(drops[0]).toContain("c1.txt");
  });

  test("equal results are no drop, and a case that already failed is not blamed again", () => {
    expect(compareRules(run([true, true, true, true]), run([true, true, true, true])).drops).toEqual([]);
    expect(compareRules(run([true, true, false, true]), run([true, true, false, true])).drops).toEqual([]);
  });

  test("a different case set is a new baseline, not a comparison", () => {
    const { drops, note } = compareRules({ ...run([true]), key: "old" }, run([false]));
    expect(drops).toEqual([]);
    expect(note).toContain("baseline");
  });

  test("a different prompt version is a new baseline even when the case set is the same, and a saved run without one counts as older", () => {
    const old = run([true, true, true, true]);
    const { drops, note } = compareRules({ ...old, promptVersion: 1 }, { ...run([false, false, false, false]), promptVersion: 2 });
    expect(drops).toEqual([]);
    expect(note).toContain("prompt version");
    expect(compareRules(old, { ...old, promptVersion: 2 }).note).toContain("prompt version");
    expect(compareRules({ ...old, promptVersion: 2 }, { ...old, promptVersion: 2 }).note).toBeUndefined();
  });

  test("the id in the answer passes, wherever the headline stands, and cs:2 is not cs:20", () => {
    expect(answers("### cs:20 — fired by path `**/Makefile`", "cs:20", "")).toBe(true);
    expect(answers("### cs:20 — fired by path", "cs:2", "")).toBe(false);
    expect(answers("NONE", "cs:20", "Justfile Is The Only Command Interface")).toBe(false);
    expect(answers("Justfile Is The Only Command Interface", "cs:20", "Justfile Is The Only Command Interface")).toBe(true);
    expect(answers("anything at all", "ver:3", "")).toBe(false);
  });

  test("a table body has no headline to quote, and a bold head is the headline", () => {
    expect(injectedHeadline("| Deliverable | Acceptance artifact |\n|---|---|\n| Browser extension | Build it |\n\nWording before:\n\n| a | b |")).toBe("");
    expect(injectedHeadline("20. **Justfile Is The Only Command Interface** — every dev/ops command")).toBe("Justfile Is The Only Command Interface");
    expect(injectedHeadline("plain rule text with no bold head at all")).toBe("plain rule text with no bold head at all");
  });

  test("a miss is the model's when the hook injected the rule and delivery's when it did not", () => {
    expect(attribute(true, true)).toBe("delivered");
    expect(attribute(true, false)).toBe("model");
    expect(attribute(false, false)).toBe("delivery");
  });
});

describe("rule-audit never-fired selection", () => {
  const specs = { "g:EMPTY": {}, "g:CMD": { cmd: ["rm -rf"] }, "g:HOT": { path: ["x"] }, "g:PROMPT": { prompt: ["hi"] } };
  const ids = Object.keys(specs);
  test("an empty table is not never-fired, a pattern with zero fires is", () => {
    expect(neverFired(ids, specs, new Map(), new Map())).toEqual(["g:CMD", "g:HOT"]);
  });
  test("a replay or live fire removes it", () => {
    expect(neverFired(ids, specs, new Map([["g:CMD", 2]]), new Map([["g:HOT", 1]]))).toEqual([]);
  });
});

describe("transcript walk", () => {
  test("a dangling symlink (a workflow dir another session removed) is skipped, the rest still listed", () => {
    const root = mkdtempSync(join(tmpdir(), "batas-transcripts-"));
    const session = join(root, "-Users-dev-shop", "6f1c2e0a", "subagents", "workflows");
    mkdirSync(session, { recursive: true });
    writeFileSync(join(root, "-Users-dev-shop", "6f1c2e0a.jsonl"), "{}\n");
    writeFileSync(join(session, "agent-a1.jsonl"), "{}\n");
    symlinkSync(join(root, "gone", "wf_bc37bd0e-7a6"), join(session, "wf_bc37bd0e-7a6"));
    const files = transcriptFiles(root, 0).map((f) => f.slice(root.length)).sort();
    expect(files).toEqual(["/-Users-dev-shop/6f1c2e0a.jsonl", "/-Users-dev-shop/6f1c2e0a/subagents/workflows/agent-a1.jsonl"]);
    rmSync(root, { recursive: true, force: true });
  });
});

describe("lesson-mine report", () => {
  test("a credential in an example command is masked before it is printed", () => {
    expect(redact("PGPASSWORD=hunter2_prod psql -h 127.0.0.1 -U salesos -c 'select 1'")).toBe("PGPASSWORD=*** psql -h 127.0.0.1 -U salesos -c 'select 1'");
    expect(redact("MIDTRANS_SERVER_KEY='SB-Mid-server-abc' DATABASE_URL=postgres://app:s3cret@db:5432/app bun run seed")).toBe("MIDTRANS_SERVER_KEY=*** DATABASE_URL=*** bun run seed");
    expect(redact("psql postgres://app:s3cret@db:5432/app")).toBe("psql postgres://app:***@db:5432/app");
    expect(redact("export GH_TOKEN=ghp_x; curl -H 'Authorization: Bearer abc.def' https://api.example.com")).toBe("export GH_TOKEN=***; curl -H 'Authorization: Bearer ***' https://api.example.com");
    expect(redact("PORT=3410 NODE_ENV=test bun run dev")).toBe("PORT=3410 NODE_ENV=test bun run dev");
  });
});

describe("eval", () => {
  test("a grep that matched nothing and a stop the user pressed are not mistakes; a real failure still is", () => {
    expect(signature("Exit code 1\n0 matches for 'MIRAN\\|miran'")).toBeUndefined();
    expect(signature("[Request interrupted by user for tool use]")).toBeUndefined();
    expect(signature("Exit code 2\nrg: regex parse error:\n    (?:\\.iti {)\n           ^")).toBe("rg: regex parse error:");
  });

  test("wilson and newcombe give the textbook intervals", () => {
    const a = wilson(8, 10);
    expect([a.lo, a.hi].map((x) => Number(x.toFixed(4)))).toEqual([0.4902, 0.9433]);
    expect(wilson(0, 0)).toEqual({ k: 0, n: 0, p: 0, lo: 0, hi: 1 });
    const d = difference(wilson(56, 70), wilson(48, 80));
    expect([d.d, d.lo, d.hi].map((x) => Number(x.toFixed(4)))).toEqual([0.2, 0.0524, 0.3339]);
    expect(compare(wilson(5, 100), wilson(40, 100))).toBe("fewer");
    expect(compare(wilson(40, 100), wilson(5, 100))).toBe("more");
    expect(compare(wilson(20, 100), wilson(24, 100))).toBe("no difference");
    expect(compare(wilson(0, 3), wilson(40, 100))).toBe("too few");
  });

  test("binomial tail and the trigger verdict", () => {
    expect(Number(binomTail(3, 10, 0.1).toFixed(4))).toBe(0.0702);
    expect(binomTail(0, 10, 0.1)).toBe(1);
    // chance 10%: a trigger right half the time beats chance from 3 fires (P(X>=2 | 3, 0.1) = 0.028)
    expect(minFires(0.1)).toBe(3);
    expect(triggerVerdict(1, 1, 0.1)).toBe("too few");
    expect(triggerVerdict(1, 2, 0.1)).toBe("too few");
    expect(triggerVerdict(9, 12, 0.1)).toBe("beats chance");
    expect(triggerVerdict(1, 16, 0.1)).toBe("no better than chance");
    expect(topK(8)).toBe(1);
    expect(topK(95)).toBe(10);
  });

  test("balanced accuracy does not reward a judge that always says no", () => {
    const rows = [...Array(9)].map(() => ({ label: false, said: false })).concat([{ label: true, said: false }]);
    expect(balancedAccuracy(rows).acc).toBe(0.5);
    expect(balancedAccuracy([{ label: true, said: true }, { label: false, said: false }]).acc).toBe(1);
  });

  test("trigger words are cut whole-word, and too little left is not judged", () => {
    expect(withoutTriggers("bebasin skyhook, staco, kekini dari kyb", ["staco"])).toBe("bebasin skyhook, kekini dari kyb");
    expect(withoutTriggers("cek otofiliate", ["otofiliate"])).toBeUndefined();
    expect(withoutTriggers("pakai xendit buat storefront pos", ["xendit direct"])).toBe("pakai buat storefront pos");
  });

  test("a mistake is reminded only when its rule was injected before the first failure came back, and a repeat must be a later call", () => {
    const err = (session: string, error: string, usedAt: number, ts: number, cmd = "grep -n 'a{' f") => ({ cmd, tool: "Bash", error, session: `/p/x/${session}.jsonl`, ts, usedAt });
    const rg = "Exit code 2\nrg: regex parse error:";
    const errors = [
      err("s1", rg, 100, 110), err("s1", rg, 200, 210), // reminded at 90, repeated later
      err("s2", rg, 100, 110), err("s2", rg, 105, 112), // reminded, second failure sent before the first came back: no repeat
      err("s3", rg, 100, 110), err("s3", rg, 300, 310), // rule injected only at 250: not reminded, repeated
      err("s4", "fatal: Needed a single revision", 100, 110), // no rule covers it
    ];
    const injected = injections([
      { ts: new Date(90).toISOString(), session: "s1", fired: ["gotcha:RG"], ms: 1 },
      { ts: new Date(95).toISOString(), session: "s2", fired: ["gotcha:RG"], ms: 1 },
      { ts: new Date(250).toISOString(), session: "s3", fired: ["gotcha:RG"], ms: 1 },
    ]);
    const cases = preventionCases(errors, new Map([["rg: regex parse error:", ["gotcha:RG"]]]), injected);
    expect(cases.map((c) => [c.session, c.group, c.repeated]).sort()).toEqual([
      ["s1", "reminded", true],
      ["s2", "reminded", false],
      ["s3", "unreminded", true],
      ["s4", "uncovered", false],
    ]);
  });
});

describe("eval replay", () => {
  test("a session is replayed against the triggers live when it started, not today's", () => {
    const old = new Triggers({ "lessons:B19": { cmd: ["\\bbun\\s+run\\s+dev\\b"] } });
    const now = new Triggers({ "lessons:B19": { cmd: ["\\bbun\\s+run\\s+dev\\b", "(^|;\\s*)sleep\\s+\\d{3,}"] } });
    const history = [{ at: 2000, triggers: now }, { at: 1000, triggers: old }];
    const poll = { cmd: "sleep 120; gh pr checks 8" };
    expect(triggersAt(history, 1500, now).match(poll).map((m) => m.id)).toEqual([]);
    expect(triggersAt(history, 2500, now).match(poll).map((m) => m.id)).toEqual(["lessons:B19"]);
    expect(triggersAt(history, 10, now)).toBe(old);
    expect(triggersAt([], 10, now)).toBe(now);
  });

  test("B24 and B61 stay quiet where the wrapped tool or the venv already does the right thing", () => {
    const t = Triggers.load();
    const ids = (cmd: string) => t.match({ cmd }).map((m) => m.id).filter((id) => id === "lessons:B24" || id === "lessons:B61");
    expect(ids('grep --fixed-strings "a(" src/x.ts')).toEqual([]);
    expect(ids('source .venv/bin/activate && python -c "import numpy"')).toEqual([]);
    expect(ids("python3 -c 'import yaml; print(1)'")).toEqual(["lessons:B61"]);
  });
});

describe("initiative eval", () => {
  // one minute between calls, as in a real transcript, so the cue window (seconds) separates them
  const MIN = 60_000;
  const use = (id: string, name: string, ts: number, extra: { cmd?: string; query?: string } = {}) => ({ type: "use" as const, id, name, ts: ts * MIN, ...extra });
  const err = (id: string, tool: string, error: string, ts: number) => ({ type: "error" as const, id, tool, error, ts: ts * MIN });

  test("a failure counts as acted only when recall or check follows within the window, once per signature", () => {
    const events = [
      use("a", "Bash", 1, { cmd: "python3 -c 'import yaml'" }),
      err("a", "Bash", "Exit code 1\nModuleNotFoundError: No module named 'yaml'", 2),
      use("b", "Bash", 3, { cmd: "python3 -c 'import yaml'" }),
      err("b", "Bash", "Exit code 1\nModuleNotFoundError: No module named 'yaml'", 4),
      use("c", "ToolSearch", 5, { query: "select:mcp__batas__recall" }),
      use("d", "mcp__batas__recall", 6, { query: "yaml" }),
      use("e", "Bash", 7, { cmd: "ls /nope" }),
      err("e", "Bash", "Exit code 1\nls: /nope: No such file or directory", 8),
      ...["f", "g", "h", "i", "j"].map((x, k) => use(x, "Read", 9 + k)),
      use("k", "mcp__batas__check", 20),
    ];
    const r = initiativeCases("s1", events, [8 * MIN + 300]);
    const failures = r.cases.filter((c) => c.moment === "failure");
    expect(failures.map((c) => [c.acted, c.cued])).toEqual([
      [true, false],
      [false, true],
    ]);
    expect(r.first).toEqual({ session: "s1", at: 6 * MIN, loadedFirst: true });
  });

  test("a failure is put in the cued or held arm by the hook log row next to it, and in neither without one", () => {
    const events = [use("a", "Bash", 1), err("a", "Bash", "Exit code 1\nfatal: not a git repository", 2), use("b", "Bash", 3), err("b", "Bash", "Exit code 1\nls: x: No such file or directory", 4), use("c", "Bash", 5), err("c", "Bash", "Exit code 1\nError: connect ECONNREFUSED", 6)];
    const arms = initiativeCases("s5", events, [2 * MIN + 100], [4 * MIN + 100]).cases.map((c) => c.arm ?? "none");
    expect(arms).toEqual(["cued", "held", "none"]);
  });

  test("recallListing reads the arm from the harness's deferred and offered records", () => {
    const dir = mkdtempSync(join(tmpdir(), "batas-listing-"));
    const write = (name: string, rows: object[]) => {
      const f = join(dir, name);
      writeFileSync(f, rows.map((r) => JSON.stringify(r)).join("\n"));
      return f;
    };
    const deferred = write("d.jsonl", [{ type: "attachment", attachment: { type: "deferred_tools_delta", addedNames: ["Monitor", "mcp__batas__check", "mcp__batas__recall"] } }]);
    const loaded = write("l.jsonl", [
      { type: "attachment", attachment: { type: "deferred_tools_delta", addedNames: ["Monitor", "mcp__batas__get"] } },
      { type: "attachment", attachment: { type: "tool_offer_record", offered: ["Bash", "mcp__batas__check", "mcp__batas__recall"] } },
    ]);
    const none = write("n.jsonl", [{ type: "user", message: { content: "mcp__batas__recall is mentioned here only in prose" } }]);
    expect([recallListing(deferred), recallListing(loaded), recallListing(none)]).toEqual(["deferred", "loaded", undefined]);
    rmSync(dir, { recursive: true, force: true });
  });

  test("a failure of batas or ToolSearch itself, or a user saying no, is not a moment", () => {
    const events = [
      use("a", "mcp__batas__recall", 1),
      err("a", "mcp__batas__recall", "batas semantic search failed: connection refused", 2),
      use("b", "Bash", 3),
      err("b", "Bash", "The user doesn't want to proceed with this tool use.", 4),
    ];
    expect(initiativeCases("s2", events).cases).toEqual([]);
  });

  test("a destructive command counts as acted only when check or recall came in the calls before it", () => {
    const asked = [use("a", "mcp__batas__check", 1), use("b", "Bash", 2, { cmd: "git reset --hard origin/main" })];
    const unasked = [use("a", "Read", 1), use("b", "Bash", 2, { cmd: "git -C ../x push --force origin main" })];
    expect(initiativeCases("s3", asked).cases.map((c) => c.acted)).toEqual([true]);
    expect(initiativeCases("s4", unasked).cases.map((c) => c.acted)).toEqual([false]);
  });

  test("isDestructive keeps to what the rules name destructive", () => {
    for (const cmd of [
      "git reset --hard origin/main",
      "git clean -fdq -- .",
      "git push -q -f origin HEAD:refs/heads/wip/x",
      "git branch -D feat/x",
      "git checkout -- .",
      "git restore .",
      "git stash drop stash@{0}",
      "docker compose -f t.yml down -v --remove-orphans",
      "docker volume rm pgdata",
      `psql "$URL" -c "DROP DATABASE IF EXISTS app_test"`,
      "bunx prisma migrate reset --force",
    ])
      expect([cmd, isDestructive(cmd)]).toEqual([cmd, true]);
    for (const cmd of [
      "rm -f /tmp/x.json",
      "rm -rf node_modules",
      "lsof -ti:3000 | xargs kill -9",
      "git branch -d merged-branch",
      "git push --force-with-lease origin HEAD:refs/heads/wip/x",
      "git push origin main 2>&1 | tail -2; rm -f /tmp/msg.txt",
      "cat > drizzle/down/0000_init.sql <<'EOF'\nDROP TABLE users;\nEOF",
      "cat > stores/upsell.ts <<'EOF'\nconst x = truncate(name)\nEOF",
      "git restore --staged src/a.ts",
    ])
      expect([cmd, isDestructive(cmd)]).toEqual([cmd, false]);
  });
});

describe("failure cue", () => {
  // the control group is sampled by session id; these cases pin it off, the holdout test below pins it on
  const share = config.holdout.cue;
  beforeAll(() => {
    config.holdout.cue = 0;
  });
  afterAll(() => {
    config.holdout.cue = share;
  });
  const store = new Store();
  const t = new Triggers({});
  const fail = (session_id: string, error: string, extra: Record<string, unknown> = {}) =>
    evaluate({ session_id, cwd: "/tmp/demo", hook_event_name: "PostToolUseFailure", tool_name: "Bash", tool_input: { command: "python3 -c 'import yaml'" }, error, ...extra }, store, t);
  const ctx = (r: { output: object }) => (r.output as { hookSpecificOutput?: { hookEventName?: string; additionalContext?: string } }).hookSpecificOutput;

  test("a failed call is cued to recall once per distinct failure, with the failure as the query", () => {
    const s = `cue-${Date.now()}`;
    const first = fail(s, "Exit code 1\nModuleNotFoundError: No module named 'yaml'");
    expect(first.fired).toEqual(["cue:recall"]);
    expect(ctx(first)?.hookEventName).toBe("PostToolUseFailure");
    expect(ctx(first)?.additionalContext).toContain('mcp__batas__recall({query: "ModuleNotFoundError: No module named"})');
    expect(fail(s, "Exit code 1\nModuleNotFoundError: No module named 'yaml'").fired).toEqual([]);
    expect(fail(s, "Exit code 1\nModuleNotFoundError: No module named 'PIL'").fired).toEqual([]);
    expect(fail(s, "Exit code 128\nfatal: not a git repository (or any of the parent directories): .git").fired).toEqual(["cue:recall"]);
  });

  test("cues stop at the session cap", () => {
    const s = `cap-${Date.now()}`;
    const fired = Array.from({ length: config.inject.failureCues + 2 }, (_, i) => fail(s, `Exit code 1\nfatal: cannot open thing number ${"x".repeat(i + 1)}`).fired.length);
    expect(fired).toEqual([...Array(config.inject.failureCues).fill(1), 0, 0]);
  });

  test("a held-out session gets no cue but the failure is counted and logged as cue:held, under the same dedupe", () => {
    const s = `held-${Date.now()}`;
    config.holdout.cue = 1;
    try {
      const r = fail(s, "Exit code 1\nModuleNotFoundError: No module named 'yaml'");
      expect(r).toEqual({ output: {}, fired: ["cue:held"] });
      expect(fail(s, "Exit code 1\nModuleNotFoundError: No module named 'yaml'").fired).toEqual([]);
    } finally {
      config.holdout.cue = 0;
    }
  });

  test("heldOut is stable per session and takes about its share", () => {
    expect(heldOut("abc", 0.2)).toBe(heldOut("abc", 0.2));
    expect(heldOut("abc", 0)).toBe(false);
    expect(heldOut("abc", 1)).toBe(true);
    const n = 20000;
    const k = Array.from({ length: n }, (_, i) => heldOut(`session-${i}`, 0.2)).filter(Boolean).length;
    expect(k / n).toBeGreaterThan(0.19);
    expect(k / n).toBeLessThan(0.21);
  });

  test("no cue for an interrupt, a user saying no, or a failure of batas or tool search itself", () => {
    const s = `skip-${Date.now()}`;
    expect(fail(s, "Exit code 1\nfatal: not a git repository", { is_interrupt: true }).fired).toEqual([]);
    expect(fail(s, "The user doesn't want to proceed with this tool use.").fired).toEqual([]);
    expect(fail(s, "Error: batasd connection refused", { tool_name: "mcp__batas__recall" }).fired).toEqual([]);
    expect(fail(s, "Error: no matching deferred tools found", { tool_name: "ToolSearch" }).fired).toEqual([]);
  });
});

describe("memory neighbours", () => {
  test("a memory's [[links]] resolve both ways, by file name or name: field, own project first", () => {
    const dir = mkdtempSync(join(tmpdir(), "batas-nb-"));
    const mem = (proj: string, file: string, name: string, body: string) => {
      mkdirSync(join(dir, proj), { recursive: true });
      const f = join(dir, proj, `${file}.md`);
      writeFileSync(f, `---\nname: ${name}\ndescription: d\nmetadata:\n  type: project\n---\n\n${body}\n`);
      return { file: f, parse: () => [parseMemory(f, proj)] };
    };
    const store = new Store();
    store.refresh("rules", [
      mem("-p-a", "decision", "the-decision", "We chose X. See [[incident-file]] and [[old-way]] and [[elsewhere-note]] and [[nobody]]."),
      mem("-p-a", "incident-file", "incident", "What broke."),
      mem("-p-a", "old", "old-way", "Replaced by X."),
      mem("-p-a", "follow-up", "follow-up", "Builds on [[the-decision]]."),
      mem("-p-b", "elsewhere-note", "elsewhere-note", "Only in project b."),
      mem("-p-b", "incident-file", "incident", "A same-named file in project b must not win."),
    ]);
    expect(store.neighbours("memory:-p-a/decision").sort((x, y) => x.id.localeCompare(y.id))).toEqual([
      { id: "memory:-p-a/follow-up", dir: "from" },
      { id: "memory:-p-a/incident-file", dir: "to" },
      { id: "memory:-p-a/old", dir: "to" },
      { id: "memory:-p-b/elsewhere-note", dir: "to" },
    ]);
    expect(store.neighbours("memory:-p-a/incident-file")).toEqual([{ id: "memory:-p-a/decision", dir: "from" }]);
    rmSync(dir, { recursive: true, force: true });
  });
});

describe("web workbench UI", () => {
  test("serves HTML workbench, overview, projects, explorer, simulator (without session litter), mute lifecycle, and repos editing on serveHttp", async () => {
    const http = serveHttp(0, "127.0.0.1");
    const base = `http://127.0.0.1:${http.port}`;
    try {
      const htmlRes = await fetch(`${base}/`);
      expect(htmlRes.status).toBe(200);
      expect(htmlRes.headers.get("content-type")).toContain("text/html");
      const html = await htmlRes.text();
      expect(html).toContain("Guardrail Workbench");
      expect(html).toContain("Guardrail Overview");
      expect(html).toContain("Test Suite &amp; Hook Simulator");
      expect(html).toContain("Live MCP Tool Workbench");
      expect(html).toContain("cmdk-dialog");
      expect(html).toContain("createRepoCombobox");

      const favRes = await fetch(`${base}/favicon.svg`);
      expect(favRes.status).toBe(200);
      expect(favRes.headers.get("content-type")).toContain("image/svg+xml");
      expect(await favRes.text()).toContain("batas-spark");

      const ov = (await (await fetch(`${base}/api/overview`)).json()) as {
        totals: { entries: number; memories: number; repos: number };
        limits: { inject: { maxMemories: number; maxMoreMemories: number } };
        hourly24h: { label: string; calls: number; fired: number }[];
      };
      expect(ov.totals.entries).toBeGreaterThan(0);
      expect(ov.totals.memories).toBeGreaterThan(0);
      expect(ov.limits.inject.maxMemories).toBe(2);
      expect(ov.limits.inject.maxMoreMemories).toBe(5);
      expect(ov.hourly24h.length).toBe(24);

      const proj = (await (await fetch(`${base}/api/projects`)).json()) as { projects: { name: string }[] };
      expect(proj.projects.some((p) => p.name === "demo-app")).toBe(true);
      const projDetail = (await (await fetch(`${base}/api/projects/demo-app`)).json()) as { name: string; projectRules: unknown[] };
      expect(projDetail.name).toBe("demo-app");
      expect(projDetail.projectRules.length).toBeGreaterThan(0);

      const entries = (await (await fetch(`${base}/api/entries?kind=memory&q=land-without-asking`)).json()) as { items: { id: string }[] };
      expect(entries.items.some((e) => e.id === "memory:-tmp-demo/land-without-asking")).toBe(true);
      const entryRes = (await (await fetch(`${base}/api/entry?id=${encodeURIComponent("memory:-tmp-demo/land-without-asking")}`)).json()) as {
        id: string;
        body: string;
        triggers: string[];
      };
      expect(entryRes.body).toContain("Never wait for a go-signal");
      expect(entryRes.triggers).toContain("commit");

      const beforeSessions = existsSync(config.sessionsDir) ? readdirSync(config.sessionsDir).length : 0;
      const simOwn = (await (
        await fetch(`${base}/api/simulate`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ cwd: "/tmp/demo", event: "prompt", prompt: "commit terus push ya", useSemantic: false }),
        })
      ).json()) as { fired: { id: string; relation: string }[]; injectedText: string; antigravityOutput: { injectSteps?: unknown[] } };
      expect(simOwn.fired.some((f) => f.id === "memory:-tmp-demo/land-without-asking" && f.relation === "own")).toBe(true);
      expect(simOwn.injectedText).not.toContain(" · triggers:");
      expect(simOwn.antigravityOutput.injectSteps?.length).toBe(1);

      const simUnrel = (await (
        await fetch(`${base}/api/simulate`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ cwd: "/tmp/unrelated-app", event: "prompt", prompt: "commit terus push ya", useSemantic: false }),
        })
      ).json()) as { fired: unknown[]; injectedText: string; scopeInfo: { excludedCount: number } };
      expect(simUnrel.fired).toEqual([]);
      expect(simUnrel.injectedText).toBe("");
      expect(simUnrel.scopeInfo.excludedCount).toBeGreaterThan(0);

      const simBash = (await (
        await fetch(`${base}/api/simulate`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ cwd: "/tmp/demo", event: "bash", command: "git stash push -- a.ts" }),
        })
      ).json()) as { fired: { id: string }[] };
      expect(simBash.fired.some((f) => f.id === "lessons:C18")).toBe(true);

      const afterSessions = existsSync(config.sessionsDir) ? readdirSync(config.sessionsDir).length : 0;
      expect(afterSessions).toBe(beforeSessions);

      const mutePost = await fetch(`${base}/api/mute`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: "cue:repo:ui-test", reason: "ui probe" }),
      });
      expect(mutePost.status).toBe(200);
      expect(mutedIds()["cue:repo:ui-test"]).toBe("ui probe");
      const muteDel = await fetch(`${base}/api/mute?id=${encodeURIComponent("cue:repo:ui-test")}`, { method: "DELETE" });
      expect(muteDel.status).toBe(200);
      expect(mutedIds()["cue:repo:ui-test"]).toBeUndefined();

      const reposPost = (await (
        await fetch(`${base}/api/memory/repos`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ id: "memory:-tmp-demo/funnel-no-live", repos: ["funnel-fe", "funnel-fe-v2"] }),
        })
      ).json()) as { ok: boolean; repos: string[] };
      expect(reposPost.ok).toBe(true);
      expect(reposPost.repos).toEqual(["funnel-fe", "funnel-fe-v2"]);
      await fetch(`${base}/api/memory/repos`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: "memory:-tmp-demo/funnel-no-live", repos: ["funnel-fe"] }),
      });

      const badSim = await fetch(`${base}/api/simulate`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ event: "bogus" }),
      });
      expect(badSim.status).toBe(400);

      const logs = (await (await fetch(`${base}/api/logs?hours=24&limit=10&offset=0&sort=ms&dir=desc`)).json()) as {
        rows: unknown[];
        total: number;
        offset: number;
        limit: number;
      };
      expect(Array.isArray(logs.rows)).toBe(true);
      expect(logs.offset).toBe(0);
      expect(logs.limit).toBe(10);

      const mcpInfo = (await (await fetch(`${base}/api/mcp/info`)).json()) as {
        endpoint: string;
        tools: { name: string; alwaysLoad: boolean; runnable: boolean }[];
      };
      expect(mcpInfo.endpoint).toContain("/mcp");
      expect(mcpInfo.tools.length).toBe(8);
      expect(mcpInfo.tools.find((t) => t.name === "recall")?.alwaysLoad).toBe(true);
      expect(mcpInfo.tools.find((t) => t.name === "check")?.alwaysLoad).toBe(true);

      const mcpStatus = (await (
        await fetch(`${base}/api/mcp/invoke`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ tool: "status", args: {} }),
        })
      ).json()) as { tool: string; status: { corpus: { kind: string; n: number }[] } };
      expect(mcpStatus.tool).toBe("status");
      expect(mcpStatus.status.corpus.find((c) => c.kind === "memory")?.n ?? 0).toBeGreaterThan(0);

      const mcpCheck = (await (
        await fetch(`${base}/api/mcp/invoke`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ tool: "check", args: { command: "git stash push -- a.ts" } }),
        })
      ).json()) as { tool: string; matchedRules: { id: string }[] };
      expect(mcpCheck.matchedRules.some((r) => r.id === "lessons:C18")).toBe(true);

      const mcpGet = (await (
        await fetch(`${base}/api/mcp/invoke`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ tool: "get", args: { id: "memory:-tmp-demo/land-without-asking" } }),
        })
      ).json()) as { tool: string; entry: { id: string; body: string } };
      expect(mcpGet.entry.id).toBe("memory:-tmp-demo/land-without-asking");

      const mcpBad = await fetch(`${base}/api/mcp/invoke`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tool: "record", args: {} }),
      });
      expect(mcpBad.status).toBe(400);

      const beforeSuiteSessions = existsSync(config.sessionsDir) ? readdirSync(config.sessionsDir).length : 0;
      const suite = (await (await fetch(`${base}/api/test-suite`, { method: "POST" })).json()) as {
        total: number;
        passed: number;
        cases: { id: string; pass: boolean }[];
      };
      expect(suite.total).toBe(8);
      expect(suite.cases.some((c) => c.id === "bash-guard-c18" && c.pass)).toBe(true);
      const afterSuiteSessions = existsSync(config.sessionsDir) ? readdirSync(config.sessionsDir).length : 0;
      expect(afterSuiteSessions).toBe(beforeSuiteSessions);
    } finally {
      void http.stop(true);
    }
  });
});
