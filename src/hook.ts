import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, renameSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve as resolvePath } from "node:path";
import { config } from "./config.ts";
import { allMemorySources, convertedFamily, listMd, memoryTriggers, parseMemory, parseSections, projectSlug, type Entry, type Kind } from "./corpus.ts";
import { mutedIds, recordAck, reportWrong } from "./feedback.ts";
import { filesInCommand, lessonsDir, regenAll, regenIfLessonsChanged, routedLessons } from "./lessons.ts";
import { appendHookLog, liveSessions } from "./log.ts";
import { semanticSearch, takeStashed, type SemanticHit } from "./semantic.ts";
import { signature } from "./signature.ts";
import { Store } from "./store.ts";

const SEMANTIC_KINDS: Kind[] = ["memory", "rule", "rule-section", "project-rule", "context"];
import { dataSpans, type Match, matchOutside, Triggers } from "./triggers.ts";

type HookInput = {
  session_id?: string;
  cwd?: string;
  transcript_path?: string;
  hook_event_name?: string;
  tool_name?: string;
  tool_input?: {
    command?: string;
    file_path?: string;
    notebook_path?: string;
    new_string?: string;
    content?: string;
    edits?: { new_string?: string }[];
    // the Agent/Task tool: the subagent's whole brief
    prompt?: string;
    // mcp__batas__record: memory kinds write a file, "lesson" only drafts
    type?: string;
  };
  prompt?: string;
  last_assistant_message?: string;
  stop_hook_active?: boolean;
  // set by Cursor, which runs these same settings.json hooks under its own event and tool names
  cursor_version?: string;
  workspace_roots?: string[];
  loop_count?: number;
  // PostToolUseFailure: the failed call's error text, and whether the user interrupted it
  error?: string;
  is_interrupt?: boolean;
};

// Cursor's names for the events and tools batas handles. Cursor translates a Claude-shaped reply back on its own (its
// hook runner enables Claude hookSpecificOutput compatibility), but only when hookEventName carries the CLAUDE name, so
// the input is renamed here and everything downstream stays Claude-only.
const CURSOR_EVENTS: Record<string, string> = {
  preToolUse: "PreToolUse",
  postToolUse: "PostToolUse",
  beforeSubmitPrompt: "UserPromptSubmit",
  stop: "Stop",
};
const CURSOR_TOOLS: Record<string, string> = { Shell: "Bash", "MCP:record": "mcp__batas__record" };

export function fromCursor(input: HookInput): HookInput {
  const event = input.hook_event_name ?? "";
  if (!input.cursor_version && !(event in CURSOR_EVENTS)) return input;
  const command = input.tool_input as (HookInput["tool_input"] & { cwd?: string }) | undefined;
  return {
    ...input,
    hook_event_name: CURSOR_EVENTS[event] ?? event,
    tool_name: input.tool_name ? (CURSOR_TOOLS[input.tool_name] ?? input.tool_name) : undefined,
    cwd: input.cwd || command?.cwd || input.workspace_roots?.[0],
    transcript_path: input.transcript_path ?? undefined,
    // Cursor re-prompts on a Stop block and counts the rounds instead of sending stop_hook_active.
    stop_hook_active: input.stop_hook_active ?? (input.loop_count ?? 0) > 0,
  };
}

// Codex sends Claude's own event names and `Bash` for the shell; only its file edits differ, arriving as one
// `apply_patch` whose command is the patch text. Mirrors from_codex in ~/.claude/hooks/hook_input.py: a patch touching
// several files is read as an edit of its first, since every file trigger takes one path.
export function fromCodex(input: HookInput): HookInput {
  if (input.tool_name !== "apply_patch") return input;
  const files: { op: string; path: string; added: string[] }[] = [];
  for (const line of (input.tool_input?.command ?? "").split("\n")) {
    const header = /^\*\*\* (Update|Add|Delete) File: (.+)$/.exec(line);
    if (header) files.push({ op: header[1]!, path: header[2]!.trim(), added: [] });
    else if (files.length && /^[+ ]/.test(line) && !line.startsWith("***")) files.at(-1)!.added.push(line.slice(1));
  }
  const first = files[0];
  if (!first) return input;
  const text = first.added.join("\n");
  return first.op === "Update"
    ? { ...input, tool_name: "Edit", tool_input: { file_path: first.path, new_string: text } }
    : { ...input, tool_name: "Write", tool_input: { file_path: first.path, content: first.op === "Add" ? text + "\n" : "" } };
}

export type AntigravityRaw = HookInput & {
  conversationId?: string;
  workspacePaths?: string[];
  transcriptPath?: string;
  artifactDirectoryPath?: string;
  modelName?: string;
  lastUserInput?: string;
  hookEventName?: string;
  invocationNum?: number;
  initialNumSteps?: number;
  executionNum?: number;
  terminationReason?: string;
  fullyIdle?: boolean;
  continuationActive?: boolean;
  toolCall?: {
    id?: string;
    name?: string;
    args?: Record<string, unknown>;
  };
};

export type AntigravityContext = {
  event: string;
  toolName?: string;
  skip?: boolean;
};

export function isAntigravity(raw: AntigravityRaw): boolean {
  return (
    typeof raw.hookEventName === "string" ||
    typeof raw.conversationId === "string" ||
    raw.toolCall !== undefined ||
    raw.invocationNum !== undefined ||
    raw.continuationActive !== undefined
  );
}

function stripUserRequestTag(text: string): string {
  const trimmed = text.trim();
  const match = /^<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>$/.exec(trimmed);
  return match ? match[1]!.trim() : trimmed;
}

function strArg(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function readUntruncatedContent(transcriptPath: string, stepIndex: number): string | undefined {
  if (basename(transcriptPath) === "transcript_full.jsonl") return undefined;
  const fullPath = join(dirname(transcriptPath), "transcript_full.jsonl");
  if (!existsSync(fullPath)) return undefined;
  try {
    const lines = readFileSync(fullPath, "utf8").split("\n");
    for (let i = lines.length - 1; i >= 0; i--) {
      const line = lines[i]?.trim();
      if (!line) continue;
      let row: { step_index?: unknown; content?: unknown };
      try {
        row = JSON.parse(line) as { step_index?: unknown; content?: unknown };
      } catch {
        continue;
      }
      if (row.step_index === stepIndex && typeof row.content === "string") return row.content;
    }
  } catch {}
  return undefined;
}

export function readAntigravityLastReply(transcriptPath: string | undefined): string | undefined {
  if (!transcriptPath || !existsSync(transcriptPath)) return undefined;
  try {
    const lines = readFileSync(transcriptPath, "utf8").split("\n");
    for (let i = lines.length - 1; i >= 0; i--) {
      const line = lines[i]?.trim();
      if (!line) continue;
      let row: { type?: unknown; content?: unknown; step_index?: unknown; truncated_fields?: unknown };
      try {
        row = JSON.parse(line) as { type?: unknown; content?: unknown; step_index?: unknown; truncated_fields?: unknown };
      } catch {
        continue;
      }
      if (row.type === "USER_INPUT") return undefined;
      if (row.type === "PLANNER_RESPONSE" && typeof row.content === "string" && row.content.trim()) {
        const truncated = Array.isArray(row.truncated_fields) && row.truncated_fields.includes("content");
        if (truncated && typeof row.step_index === "number") {
          const full = readUntruncatedContent(transcriptPath, row.step_index);
          if (full) return full;
        }
        return row.content;
      }
    }
  } catch {}
  return undefined;
}

function mapAntigravityTool(name: string, args: Record<string, unknown>): { tool_name: string; tool_input?: HookInput["tool_input"] } {
  if (name === "run_command") return { tool_name: "Bash", tool_input: { command: strArg(args.CommandLine) } };
  if (name === "read_file") return { tool_name: "Read", tool_input: { file_path: strArg(args.Path) } };
  if (name === "view_file") return { tool_name: "Read", tool_input: { file_path: strArg(args.AbsolutePath) ?? strArg(args.Path) } };
  if (name === "write_file") return { tool_name: "Write", tool_input: { file_path: strArg(args.Path), content: strArg(args.Content) } };
  if (name === "write_to_file") {
    return {
      tool_name: "Write",
      tool_input: { file_path: strArg(args.TargetFile) ?? strArg(args.Path), content: strArg(args.CodeContent) ?? strArg(args.Content) },
    };
  }
  if (name === "edit_file") {
    const rawEdits = Array.isArray(args.Edits) ? args.Edits : [];
    const edits = rawEdits
      .map((item) => (item && typeof item === "object" ? { new_string: strArg((item as Record<string, unknown>).Replacement) ?? strArg((item as Record<string, unknown>).new_string) } : {}))
      .filter((e) => typeof e.new_string === "string");
    return {
      tool_name: "Edit",
      tool_input: {
        file_path: strArg(args.Path),
        new_string: strArg(args.Replacement),
        ...(edits.length ? { edits } : {}),
      },
    };
  }
  if (name === "replace_file_content") {
    return {
      tool_name: "Edit",
      tool_input: {
        file_path: strArg(args.TargetFile) ?? strArg(args.Path),
        new_string: strArg(args.ReplacementContent) ?? strArg(args.Replacement),
      },
    };
  }
  if (name === "multi_replace_file_content") {
    const rawChunks = Array.isArray(args.ReplacementChunks) ? args.ReplacementChunks : [];
    const edits = rawChunks
      .map((item) => (item && typeof item === "object" ? { new_string: strArg((item as Record<string, unknown>).ReplacementContent) } : {}))
      .filter((e) => typeof e.new_string === "string");
    return {
      tool_name: "MultiEdit",
      tool_input: {
        file_path: strArg(args.TargetFile) ?? strArg(args.Path),
        ...(edits.length ? { edits } : {}),
      },
    };
  }
  if (name === "invoke_subagent") return { tool_name: "Agent", tool_input: { prompt: strArg(args.Prompt) } };
  if (name === "call_mcp_tool") {
    const server = strArg(args.ServerName);
    const tool = strArg(args.ToolName);
    const mcpArgs =
      args.Arguments && typeof args.Arguments === "object" && !Array.isArray(args.Arguments)
        ? (args.Arguments as HookInput["tool_input"])
        : undefined;
    return { tool_name: server && tool ? `mcp__${server}__${tool}` : "call_mcp_tool", tool_input: mcpArgs };
  }
  return { tool_name: name, tool_input: args as HookInput["tool_input"] };
}

export function fromAntigravity(raw: AntigravityRaw): { input: HookInput; agy?: AntigravityContext } {
  if (!isAntigravity(raw)) return { input: raw };
  const event = raw.hookEventName ?? "";
  const base: HookInput = {
    session_id: raw.conversationId ?? "",
    cwd: raw.cwd || raw.workspacePaths?.[0],
    transcript_path: raw.transcriptPath,
  };
  if (event === "PreInvocation") {
    if ((raw.invocationNum ?? 0) > 0) return { input: { ...base, hook_event_name: event }, agy: { event, skip: true } };
    const prompt = raw.lastUserInput ? stripUserRequestTag(raw.lastUserInput) : "";
    if (!prompt) return { input: { ...base, hook_event_name: event }, agy: { event, skip: true } };
    return { input: { ...base, hook_event_name: "UserPromptSubmit", prompt }, agy: { event } };
  }
  if (event === "PreToolUse" || event === "PostToolUse") {
    const call = raw.toolCall ?? {};
    const mapped = mapAntigravityTool(call.name ?? "", call.args ?? {});
    return {
      input: {
        ...base,
        hook_event_name: event,
        ...mapped,
        ...(raw.error ? { error: raw.error } : {}),
      },
      agy: { event, toolName: call.name },
    };
  }
  if (event === "Stop") {
    if (raw.terminationReason && raw.terminationReason !== "NO_TOOL_CALL") {
      return { input: { ...base, hook_event_name: "Stop", stop_hook_active: true }, agy: { event, skip: true } };
    }
    const stop_hook_active = Boolean(raw.continuationActive);
    const last_assistant_message = stop_hook_active ? undefined : readAntigravityLastReply(raw.transcriptPath);
    return {
      input: { ...base, hook_event_name: "Stop", stop_hook_active, last_assistant_message },
      agy: { event },
    };
  }
  return { input: { ...base, hook_event_name: event }, agy: { event, skip: true } };
}

// Antigravity parses hook stdout as strict protojson (unknown top-level keys fail open), so every event emits only
// the exact fields defined in agy-customizations/docs/hooks.md.
export function toAntigravity(agy: AntigravityContext, output: object): object {
  const o = output as {
    decision?: string;
    reason?: string;
    hookSpecificOutput?: {
      permissionDecision?: string;
      permissionDecisionReason?: string;
      additionalContext?: string;
      updatedInput?: { prompt?: string };
    };
  };
  if (agy.event === "PreInvocation") {
    const ctx = o.hookSpecificOutput?.additionalContext;
    return ctx ? { injectSteps: [{ systemMessage: { systemMessage: ctx } }] } : {};
  }
  if (agy.event === "PreToolUse") {
    const spec = o.hookSpecificOutput;
    const rawDecision = spec?.permissionDecision ?? o.decision ?? "allow";
    const decision =
      rawDecision === "deny" || rawDecision === "ask" || rawDecision === "force_ask" ? rawDecision : "allow";
    const reason = spec?.permissionDecisionReason ?? spec?.additionalContext ?? o.reason;
    const prompt = agy.toolName === "invoke_subagent" ? spec?.updatedInput?.prompt : undefined;
    return {
      decision,
      ...(reason ? { reason } : {}),
      ...(prompt ? { overwrite: { Prompt: prompt } } : {}),
    };
  }
  if (agy.event === "PostToolUse") return {};
  if (agy.event === "Stop") {
    if (o.decision === "block" && o.reason) return { decision: "continue", reason: o.reason };
    return {};
  }
  return {};
}

// lastPrompt is what the PROMPT hook injected most recently — the only thing "batas nyasar" can be about, since the
// user never sees the rules fired by the agent's own tool calls.
// touched is every file this session wrote through a file tool — what tells its dirty files from another session's.
// started and bashStart are epoch ms: when this session was first seen, and when its latest Bash call began.
type SessionState = {
  injected: string[];
  hinted: string[];
  lastPrompt: string[];
  muted: string[];
  touched: string[];
  started: number;
  bashStart: number;
  // bytes of context this session has received from batas, held against config.inject.sessionBytes
  spent: number;
  // semantic searches left with batasd for a later hook call to pick up: the prompt's, and each new file's
  pending: Pending[];
  // repos whose cross-project recall cue (listForRepo) this session has already been given
  listed: string[];
  // a correction the user made in this turn's prompt, held until Stop has checked it once (captureCorrection)
  correction?: { at: number; strong: boolean };
  // when this session last called mcp__batas__record (not a lesson draft), seen by the PostToolUse hook
  recordedAt?: number;
  // commits this session made, so a push that carries only these needs no ack while another session is live
  commits?: string[];
  // failure signatures this session was already cued to recall, see failureCue
  cued?: string[];
};

type Pending = { key: string; kind: "prompt" | "write"; at: number; file?: string };

// Harness-generated turns (a background agent finishing, a system reminder) arrive as UserPromptSubmit too; their
// text is an agent's report, not the user's request, so matching phrases in it only produces noise.
const SYSTEM_PROMPT = /<task-notification>|\[SYSTEM NOTIFICATION/;

// The budget sits above every measured session, so it only stops a runaway, never an ordinary day's rules.
const BUDGET_NOTE = `batas: this session's injection budget (${Math.round(config.inject.sessionBytes / 1000)} KB) is spent — further matches are named, not injected; read them with mcp__batas__get.`;
// The user's way of saying the last injection did not belong; it mutes those ids for the session and is recorded.
// Commands that read or write the shared index and working tree — exactly what a second session in the same checkout
// can corrupt or carry along.
// `git`, then any global options (-C dir, -c key=value, --no-pager), then the subcommand: written as `git\s+push`, a
// plain `git -C ../repo push` walked straight past every pattern below.
const GIT = String.raw`\bgit(?:\s+(?:-[cC]\s+\S+|--[\w-]+(?:=\S+)?|-[a-zA-Z]+))*\s+`;
const git = (rest: string) => new RegExp(GIT + rest);
const SHARED_GIT = git(String.raw`(commit|push|add|stash|reset|checkout|switch|merge|rebase|pull|restore|clean|cherry-pick|revert)\b`);

// The directory a Bash command actually runs git in: a `cd X &&` or `git -C X` in the command beats the session's cwd.
// Using the session cwd blocked a `cd batas && git push` over activity in a different repo.
export function commandDir(raw: string | undefined, cwd: string | undefined): string | undefined {
  if (!raw) return cwd;
  // A heredoc body is data (a commit message quoting `cd x && git push` sent the guard to the wrong repo); quotes are
  // kept, since `cd "/path with spaces"` is a real target.
  const cmd = withoutHeredocs(raw);
  const home = process.env.HOME ?? "";
  const pick = (re: RegExp) => {
    let last: string | undefined;
    for (const m of cmd.matchAll(re)) last = m[2] ?? m[3] ?? m[4];
    return last;
  };
  const target = pick(/\bgit\s+-C\s+("([^"]+)"|'([^']+)'|(\S+))/g) ?? pick(/(?:^|[;&|(]\s*)cd\s+("([^"]+)"|'([^']+)'|([^\s;&|)]+))/g);
  if (!target) return cwd;
  const expanded = target.replace(/^~(?=\/|$)/, home).replace(/^\$HOME(?=\/|$)/, home).replace(/^\$\{HOME\}(?=\/|$)/, home);
  return expanded.startsWith("/") ? expanded : join(cwd ?? home, expanded);
}

export function repoRoot(cwd: string | undefined): string | undefined {
  let dir = cwd;
  while (dir && dir !== "/") {
    if (existsSync(join(dir, ".git"))) return dir;
    dir = dirname(dir);
  }
  return undefined;
}

// The main repo checkout path: a linked worktree's `.git` file points back to `<main>/.git/worktrees/<name>`, so a
// session in `mendadak-pos-wt-x` resolves to `mendadak-pos` for both project rules and memory scoping.
export function mainRepoRoot(cwd: string | undefined): string | undefined {
  const root = repoRoot(cwd);
  if (!root) return undefined;
  try {
    const dotgit = join(root, ".git");
    if (statSync(dotgit).isFile()) {
      const gitdir = readFileSync(dotgit, "utf8").match(/^gitdir:\s*(.+)$/m)?.[1]?.trim();
      const main = gitdir?.match(/^(.*)\/\.git\/worktrees\/[^/]+$/)?.[1];
      if (main) return resolvePath(root, main);
    }
  } catch {}
  return root;
}

export function repoName(cwd: string | undefined): string | undefined {
  const root = mainRepoRoot(cwd);
  return root ? basename(root) : undefined;
}

export function sessionScopes(cwd: string | undefined): Set<string> {
  const scopes = new Set<string>();
  const addPath = (p: string | undefined) => {
    if (!p) return;
    const norm = p.replace(/\/+$/, "") || "/";
    scopes.add(projectSlug(norm));
    if (norm.startsWith("/private/var/") || norm.startsWith("/private/tmp/")) {
      scopes.add(projectSlug(norm.slice("/private".length)));
    }
    try {
      const real = realpathSync(norm);
      scopes.add(projectSlug(real));
      if (real.startsWith("/private/var/") || real.startsWith("/private/tmp/")) {
        scopes.add(projectSlug(real.slice("/private".length)));
      }
    } catch {}
  };
  addPath(cwd);
  addPath(repoRoot(cwd));
  addPath(mainRepoRoot(cwd));
  return scopes;
}

export function memoryInScope(
  m: Pick<Entry, "scope" | "repos">,
  scopes: Set<string>,
  repo: string | undefined,
): "own" | "bound" | false {
  if (scopes.has(m.scope)) return "own";
  if (repo && m.repos?.includes(repo)) return "bound";
  return false;
}

export function displayTitle(title: string): string {
  return title.split(" · triggers: ")[0] ?? title;
}

// Commands that take EVERY dirty file in the tree, so they cannot tell this session's work from another's.
const SWEEPING = [
  git(String.raw`add\s+(?:[^|;&]*\s)?(-A|--all|-u|--update|\.)(?=\s|$|[;&|])`),
  git(String.raw`commit\s+(?:[^|;&]*\s)?(-[a-zA-Z]*a[a-zA-Z]*|--all)(?=\s|$|[;&|])`),
  git(String.raw`stash(?!\s+(list|show|pop|apply|drop|branch)\b)(?![^|;&]*\s--\s)`),
  git(String.raw`(checkout|restore)\s+(?:[^|;&]*\s)?(--\s+)?\.(?=\s|$|[;&|])`),
  git(String.raw`reset\s+(?:[^|;&]*\s)?--hard\b`),
  git(String.raw`clean\s+(?:[^|;&]*\s)?-[a-zA-Z]*f`),
];
const PUSH = git(String.raw`push\b`);
const ACK_FOREIGN = /(^|[\s;&|])BATAS_ACK_FOREIGN=1\s/;
const ACK_LIVE = /(^|[\s;&|])BATAS_ACK_LIVE=1\s/;
const OTHERS_TOUCHED_WINDOW_MS = 24 * 3600 * 1000;

// A hook runs beside the session's own git commands, so it must never take index.lock: a plain `git status` refreshes the
// index and can make a concurrent `git commit` fail with "index.lock exists".
const GIT_ENV = { ...process.env, GIT_OPTIONAL_LOCKS: "0" };

function gitOut(repo: string, args: string[]): string | undefined {
  const out = Bun.spawnSync(["git", "-C", repo, ...args], { stdout: "pipe", stderr: "ignore", env: GIT_ENV });
  return out.exitCode === 0 ? out.stdout.toString() : undefined;
}

function dirtyFiles(repo: string): string[] {
  const out = Bun.spawnSync(["git", "-C", repo, "status", "--porcelain", "--untracked-files=all"], { stdout: "pipe", stderr: "ignore", env: GIT_ENV });
  if (out.exitCode !== 0) return [];
  return out.stdout
    .toString()
    .split("\n")
    .filter((l) => l.length > 3)
    .map((l) => join(repo, (l.slice(3).split(" -> ").pop() ?? "").replace(/^"|"$/g, "")));
}

function mtime(path: string): number | undefined {
  try {
    return statSync(path).mtimeMs;
  } catch {
    return undefined;
  }
}

// After a Bash call, every dirty file whose mtime moved during it is this session's work: the only attribution that
// sees edits made by scripts, redirects and sed, which is how most edits on this machine are made.
function attributeBash(input: HookInput, state: SessionState): string[] {
  if (!state.bashStart) return [];
  const repos = new Set(
    [repoRoot(commandDir(input.tool_input?.command, input.cwd)), repoRoot(input.cwd)].filter((r): r is string => !!r),
  );
  const added: string[] = [];
  for (const f of recordFiles([...repos])) {
    const m = mtime(f);
    if (m !== undefined && m >= state.bashStart - 5 && !state.touched.includes(f)) {
      state.touched.push(f);
      added.push(f);
    }
  }
  for (const repo of repos) {
    let theirs: Set<string> | undefined;
    for (const f of dirtyFiles(repo)) {
      const m = mtime(f);
      if (m === undefined || m < state.bashStart - 5 || state.touched.includes(f)) continue;
      theirs ??= othersTouched(repo, input.session_id ?? "");
      if (theirs.has(f)) continue;
      state.touched.push(f);
      added.push(f);
    }
  }
  return added;
}

// Lessons routed to files a Bash command opened or changed, which Claude Code's path rules never load for. Each file's
// lessons go in once per session and count against the session budget.
function bashLessons(files: string[], input: HookInput, state: SessionState): { text: string; ids: string[] } | undefined {
  if (process.env.BATAS_NO_BASH_LESSONS === "1") return undefined;
  const parts: string[] = [];
  const ids: string[] = [];
  let bytes = 0;
  for (const f of files) {
    const repo = repoRoot(dirname(f));
    const hit = repo ? routedLessons(repo, f) : undefined;
    if (!hit || state.injected.includes(hit.id)) continue;
    if (state.spent + bytes + hit.text.length > config.inject.sessionBytes) {
      parts.push(`(more lessons for ${hit.id.slice("lessons-file:".length)} — session budget spent; read .claude/rules/lessons/)`);
      continue;
    }
    parts.push(hit.text);
    bytes += hit.text.length;
    ids.push(hit.id);
    state.injected.push(hit.id);
  }
  if (!parts.length) return undefined;
  const text = [
    "batas: lessons recorded for the file(s) this Bash command opened or changed — Claude Code only loads them for the",
    "Read/Edit/Write tools, so here they are. Read them before changing this code.",
    "",
    ...parts,
  ].join("\n");
  state.spent += text.length;
  return { text, ids };
}

// Code triggers for files a Bash command wrote: a heredoc, a redirect or a script never shows its content to the
// PreToolUse hook, and headless agents create new files that way (a behavior-eval agent wrote an English errors.New
// service through `cat > file`, and the lesson about it never fired). A new file is read whole; a tracked one only for
// the lines this change added, so code that was already there does not fire again.
const BASH_CODE = /\.(go|ts|tsx|js|mjs|cjs|jsx|vue|svelte|py|sql|html|css|rs|php|rb|java|kt|swift)$/;

function bashCodeRules(files: string[], store: Store, triggers: Triggers, state: SessionState): { text: string; ids: string[] } | undefined {
  const silenced = new Set([...state.muted, ...Object.keys(mutedIds())]);
  const blocks: string[] = [];
  const ids: string[] = [];
  for (const f of files.filter((x) => BASH_CODE.test(x))) {
    const repo = repoRoot(dirname(f));
    if (!repo) continue;
    let code = "";
    const diff = Bun.spawnSync(["git", "-C", repo, "diff", "--no-color", "-U0", "HEAD", "--", f], { stdout: "pipe", stderr: "ignore", env: GIT_ENV });
    const added = diff.exitCode === 0 ? diff.stdout.toString() : "";
    if (added.trim()) {
      code = added.split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++")).map((l) => l.slice(1)).join("\n");
    } else {
      try {
        if (statSync(f).size < 200_000) code = readFileSync(f, "utf8");
      } catch {}
    }
    if (!code) continue;
    // Code patterns only: attribution by mtime also catches a file another session wrote during the same call, and a
    // path rule fired on that file's name (lessons:G2 on a .tsx in cc-toriq the command never touched, 2026-10-09).
    for (const m of triggers.match({ code, repo: repoName(dirname(f)) }).filter((x) => x.via === "code")) {
      if (ids.includes(m.id) || state.injected.includes(m.id) || silenced.has(m.id)) continue;
      const e = resolve(store, m.id);
      if (!e) continue;
      const block = render(store, e, m, triggers.specs[m.id]?.origin);
      if (state.spent + block.length > config.inject.sessionBytes || ids.length >= config.inject.maxItems) break;
      blocks.push(`(${f.slice(repo.length + 1)})\n${block}`);
      ids.push(m.id);
      state.injected.push(m.id);
      state.spent += block.length;
    }
  }
  if (!blocks.length) return undefined;
  return { text: ["batas: a recorded rule matches what this Bash command just wrote — check the file against it now:", "", ...blocks].join("\n\n"), ids };
}

// The session's real start is its transcript's creation time. Defaulting to "first seen by this hook" made every
// session already open when the rule shipped treat its OWN earlier work as pre-existing and get blocked; without a
// transcript the pre-session rule is skipped rather than guessed.
function sessionStart(input: HookInput): number | undefined {
  if (!input.transcript_path) return undefined;
  try {
    const st = statSync(input.transcript_path);
    return st.birthtimeMs || st.ctimeMs;
  } catch {
    return undefined;
  }
}

// Dirty files that are not this session's work: written by another session (even an idle one, which the 15-minute
// live window cannot see), or already dirty before this session started and never touched by it since.
function othersTouched(repo: string, session: string): Set<string> {
  const theirs = new Set<string>();
  const since = Date.now() - OTHERS_TOUCHED_WINDOW_MS;
  const own = sessionFile(session);
  for (const f of existsSync(config.sessionsDir) ? readdirSync(config.sessionsDir) : []) {
    const p = join(config.sessionsDir, f);
    try {
      if (p === own || statSync(p).mtimeMs < since) continue;
      for (const t of (JSON.parse(readFileSync(p, "utf8")) as Partial<SessionState>).touched ?? []) {
        if (t.startsWith(`${repo}/`)) theirs.add(t);
      }
    } catch {}
  }
  return theirs;
}

function foreignDirty(repo: string, session: string, state: SessionState, started: number | undefined): { file: string; why: string }[] {
  const dirty = dirtyFiles(repo);
  const mine = state.touched;
  if (!dirty.length) return [];
  const theirs = othersTouched(repo, session);
  const mineSet = new Set(mine);
  const out: { file: string; why: string }[] = [];
  for (const d of dirty) {
    if (mineSet.has(d)) continue;
    if (theirs.has(d)) out.push({ file: d, why: "written by another session" });
    else if (started !== undefined && (mtime(d) ?? Number.POSITIVE_INFINITY) < started) {
      out.push({ file: d, why: "dirty before this session started" });
    }
  }
  return out;
}

// A block must never fire on text that only MENTIONS a command, so deny decisions read the bare shell surface: every
// heredoc body and quoted string removed. (A warning may read deeper; a deny that fired on a script writing the
// words "git add -A" would stop legitimate work.)
export function withoutHeredocs(cmd: string): string {
  return cmd.replace(/<<-?\s*(['"]?)(\w+)\1[^\n]*\n[\s\S]*?\n\s*\2(?=\n|$)/g, " ");
}

export function shellSurface(cmd: string): string {
  return withoutHeredocs(cmd)
    .replace(/'[^']*'/g, " ")
    .replace(/"(?:\\.|[^"\\])*"/g, " ");
}

// Blocks only the two shapes that carry another session's work: a sweeping stage/discard while their
// files are dirty, and a push while they are live. Each has a code-supported way through, so it can never dead-lock.
function collisionDeny(input: HookInput, state: SessionState): { deny?: string; acked?: string } {
  const raw = input.tool_input?.command;
  if (!raw) return {};
  const cmd = shellSurface(raw);
  const repo = repoRoot(commandDir(raw, input.cwd));
  if (!repo) return {};
  if (SWEEPING.some((re) => re.test(cmd))) {
    const foreign = foreignDirty(repo, input.session_id ?? "", state, sessionStart(input));
    // An ack that was actually needed is logged, so a habit of acking past the guard shows up in status.
    if (foreign.length && ACK_FOREIGN.test(cmd)) return { acked: "guard:ack-foreign" };
    if (foreign.length) {
      return { deny: [
        `batas BLOCKED: this command takes every dirty file in ${repo}, and ${foreign.length} of them are not this session's work:`,
        ...foreign.slice(0, 12).map((f) => `  ${f.file.slice(repo.length + 1)}  (${f.why})`),
        ...(foreign.length > 12 ? [`  … and ${foreign.length - 12} more`] : []),
        "Do this instead: stage or discard YOUR files by explicit path (`git add <path> <path>`). That is the fix in",
        "almost every case. Only if you have read each file above and sweeping it is genuinely intended, re-run prefixed",
        "with `BATAS_ACK_FOREIGN=1 ` — every ack is logged and shown in batas status.",
      ].join("\n") };
    }
  }
  if (PUSH.test(cmd)) {
    const others = liveSessions(repo, input.session_id ?? "", Date.now() - config.liveWindowMs);
    // The risk is carrying another session's commit; a push of only this session's own commits carries none.
    const unpushed = others.size ? gitOut(repo, ["rev-list", "@{u}..HEAD"])?.split("\n").filter(Boolean) : undefined;
    const mine = new Set(state.commits ?? []);
    if (unpushed && unpushed.every((sha) => mine.has(sha))) return {};
    if (others.size && ACK_LIVE.test(cmd)) return { acked: "guard:ack-live" };
    if (others.size) {
      return { deny: [
        `batas BLOCKED: ${others.size} other Claude session(s) were active in ${repo} within the last ${config.liveWindowMs / 60000} minutes,`,
        "and a push carries every commit on this branch — including any they made. Read `git log @{u}..HEAD` (or",
        "`git log origin/<branch>..HEAD`) and confirm every commit is yours, then re-run prefixed with `BATAS_ACK_LIVE=1 `.",
      ].join("\n") };
    }
  }
  return {};
}

function liveNote(input: HookInput, state: SessionState): { id: string; text: string } | undefined {
  const cmd = input.tool_input?.command;
  if (!cmd || !matchOutside(SHARED_GIT, cmd, dataSpans(cmd))) return undefined;
  const repo = repoRoot(commandDir(cmd, input.cwd));
  if (!repo) return undefined;
  const others = liveSessions(repo, input.session_id ?? "", Date.now() - config.liveWindowMs);
  if (!others.size) return undefined;
  const id = `live:${repo}:${[...others.keys()].sort().join(",")}`;
  if (state.injected.includes(id)) return undefined;
  const ago = Math.round((Date.now() - Math.max(...others.values())) / 1000);
  return {
    id,
    text: [
      `### ${others.size} other Claude session(s) active in this checkout (${repo}) — last seen ${ago}s ago`,
      "They share this index and working tree. Stage by path, never `git add -A` / `git add .`; re-read `git status` and",
      "`git log -1` immediately before committing; a push from here also carries any commit they made, and theirs carries",
      "yours. If what you are about to do would take or discard their work, stop and isolate in a detached worktree",
      "(lessons D2, D10, C14).",
    ].join("\n"),
  };
}

const isMemoryFile = (p: string) =>
  p.startsWith(`${config.projectsDir}/`) && /\/memory\/(?!MEMORY\.md$)[^/]+\.md$/.test(p);
const familyFileOf = (p: string) => (p.startsWith(`${config.rulesDir}/`) ? convertedFamily(p) : undefined);
const HAS_TRIGGERS = /^\s*triggers:\s*\S/m;

// rules-writer Step 5b at the moment of the write, not after a backfill: a memory without triggers is never injected,
// and a family rule without its triggers.toml entry and full-text section is never delivered when it matters.
function step5bNote(input: HookInput, state: SessionState): { id: string; text: string } | undefined {
  const ti = input.tool_input ?? {};
  const p = ti.file_path ?? ti.notebook_path;
  if (!p || !input.tool_name || !WRITE_TOOLS.has(input.tool_name)) return undefined;
  if (isMemoryFile(p)) {
    const id = `step5b:${p}`;
    if (state.injected.includes(id)) return undefined;
    const written = [ti.content, ti.new_string, ...(ti.edits ?? []).map((e) => e.new_string)].filter(Boolean).join("\n");
    let existing = "";
    try {
      existing = input.tool_name === "Write" ? "" : readFileSync(p, "utf8");
    } catch {}
    if (HAS_TRIGGERS.test(written) || HAS_TRIGGERS.test(existing)) return undefined;
    return {
      id,
      text: [
        `### This memory has no \`triggers:\` line — the hook can never inject it (${basename(p)})`,
        'Add one frontmatter line before the closing `---`: `triggers: "word, short phrase, ..."` — 4-10 words the user',
        "actually TYPES when it applies, Indonesian AND English, no bare generic word (fix, deploy, landing). Or write it",
        "through mcp__batas__record with `triggers`. Then `just trigger-audit` in the batas repo.",
      ].join("\n"),
    };
  }
  const family = familyFileOf(p);
  if (family) {
    const id = "step5b:rules";
    if (state.injected.includes(id)) return undefined;
    return {
      id,
      text: [
        "### Editing a numbered rule file — rules-writer Step 5b applies before this is done",
        "A new or moved item needs (1) an entry in ~/.claude/batas/triggers.toml with cmd/path/code regexes, prompt phrases",
        "in Indonesian AND English, and a t_* fixture each; (2) its verbatim full wording in",
        `~/.claude/references/${config.familyFullText[family] ?? "<family full text>"} under \`## <ID>\` — a rewritten item updates that section too. Then`,
        "`just check` in the batas repo (the recall test) and `just sync` in cc-toriq.",
      ].join("\n"),
    };
  }
  return undefined;
}

const MUTE_PROMPT = /\bbatas\s+(nyasar|salah|ngaco|keliru|wrong|irrelevant)\b/i;
// A correction in the user's own words, tuned on 15,761 real prompts (docs/plan/2026-10-08-learning-loop/plan.md):
// STRONG was a true correction in 41 of 50 hand-labelled hits and arms the Stop check; "kan harusnya" on its own was
// 12 true to 9 false (bug reports, questions), so it only reminds. Only the first 300 characters are read, since the
// deeper hits were all pasted text.
const CORRECTION_STRONG =
  /\b(?:kok|udah|sudah|kan|tadi|padahal)\s+(?:gua|gue|gw|aku|saya)\s+(?:udah\s+|sudah\s+|kan\s+|pernah\s+)?(?:bilang|ngomong|minta|suruh|kasih\s+tau)\b|\b(?:bilang|ngomong)\s+(?:mulu|terus|berkali|dari\s+tadi)\b|\b(?:bukan\s+gitu|bukan\s+itu\s+maksud|bukan\s+itu\s+yang\s+gua|salah\s+paham|lu\s+salah|kamu\s+salah)\b|\bjangan\s+sampe?a?i?\s+(?:ilang|hilang|lupa|kelewat|keulang|kejadian\s+lagi|ngulang)\b|\bjangan\s+[^.?!\n]{1,40}\s+lagi\b|\bI\s+(?:already\s+)?(?:told|asked)\s+you\b|\bwhy\s+(?:do|did)\s+you\s+(?:keep|still)\b|\bstop\s+doing\b|\bthat'?s\s+not\s+what\s+I\s+(?:asked|meant|said)\b/i;
const CORRECTION_SOFT = /\bkan\s+(?:harusnya|seharusnya)\b/i;
const CORRECTION_WINDOW = 300;
const FILE_TOOLS = new Set(["Read", "Edit", "Write", "MultiEdit", "NotebookEdit"]);
const WRITE_TOOLS = new Set(["Edit", "Write", "MultiEdit", "NotebookEdit"]);
const SESSION_TTL_MS = 7 * 24 * 3600 * 1000;

function sessionFile(id: string): string {
  return join(config.sessionsDir, `${id.replace(/[^A-Za-z0-9_-]/g, "_")}.json`);
}

function loadSession(id: string): SessionState {
  try {
    const s = JSON.parse(readFileSync(sessionFile(id), "utf8")) as Partial<SessionState>;
    return {
      injected: s.injected ?? [],
      hinted: s.hinted ?? [],
      lastPrompt: s.lastPrompt ?? [],
      muted: s.muted ?? [],
      touched: s.touched ?? [],
      started: s.started ?? Date.now(),
      bashStart: s.bashStart ?? 0,
      spent: s.spent ?? 0,
      pending: s.pending ?? [],
      listed: s.listed ?? [],
      correction: s.correction,
      recordedAt: s.recordedAt,
      commits: s.commits ?? [],
      cued: s.cued ?? [],
    };
  } catch {
    return { injected: [], hinted: [], lastPrompt: [], muted: [], touched: [], started: Date.now(), bashStart: 0, spent: 0, pending: [], listed: [] };
  }
}

function saveSession(id: string, state: SessionState) {
  mkdirSync(config.sessionsDir, { recursive: true });
  const file = sessionFile(id);
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(state));
  renameSync(tmp, file);
}

function pruneSessions() {
  if (Math.random() > 0.02 || !existsSync(config.sessionsDir)) return;
  const now = Date.now();
  for (const f of readdirSync(config.sessionsDir)) {
    const p = join(config.sessionsDir, f);
    if (now - statSync(p).mtimeMs > SESSION_TTL_MS) unlinkSync(p);
  }
}

function resolve(store: Store, id: string): Entry | undefined {
  const hit = store.get(id);
  if (hit) return hit;
  const mem = id.match(/^memory:([^/]+)\/(.+)$/);
  if (mem?.[1] && mem[2]) {
    const file = join(config.projectsDir, mem[1], "memory", `${mem[2]}.md`);
    if (existsSync(file)) return parseMemory(file, mem[1]);
  }
  // A project rule or lesson named by a trigger: the hook never loads project corpora, so parse just its file.
  const proj = id.match(/^project:([^:]+):((?:lessons|context|qa)\/)?([^#]+)#/);
  if (proj?.[1] && proj[3]) {
    const [, repo, sub, name] = proj;
    for (const root of config.projectRoots) {
      const file = sub ? join(root, repo, "docs", sub, name) : join(root, repo, ".claude", "rules", name);
      if (!existsSync(file)) continue;
      const kind = sub ? "context" : "project-rule";
      return parseSections(file, `project:${repo}:${sub ?? ""}${name}`, kind, repo).find((e) => e.id === id);
    }
  }
  return undefined;
}

// An always-on family item is condensed and already in context; when its trigger fires, what is worth injecting is
// the original wording kept verbatim in the family's full-text reference.
function render(store: Store, e: Entry, m: Match, origin?: string): string {
  const who = origin ? ` · ${origin}` : "";
  const body = store.fullBody(e);
  return `### ${e.id}${who} — fired by ${m.via} \`${m.pattern}\` (${basename(e.source)}:${e.line})\n${body}`;
}

function saysWord(promptLower: string, word: string): boolean {
  // Every memory's triggers are checked on every prompt; compiling a unicode regex for each costs ~1 s in total, so
  // a plain substring test rules out almost all of them first.
  if (!promptLower.includes(word)) return false;
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, "u").test(promptLower);
}

// A multi-word trigger matches when every one of its words is said, in any order: "mac gua panas" says "mac panas".
export function saysTrigger(promptLower: string, trigger: string): boolean {
  return saysWord(promptLower, trigger) || trigger.split(/\s+/).length > 1 && trigger.split(/\s+/).every((w) => saysWord(promptLower, w));
}

// Only the user's own words count: a quoted line or a side agent's note pasted into the prompt is someone else's
// text, and matching it pulled unrelated memories in on the first live day.
// Pasted blocks are the same: a log, a note or a draft the user brought in, so when the user also typed something
// around them, only that counts. A prompt that is nothing but a paste (a prepared resume prompt) keeps the paste.
const PASTED = /<pasted_content id="([^"]+)">([\s\S]*?)<\/pasted_content id="\1">/g;

export function ownWords(prompt: string): string {
  const cut = prompt.search(/Here is a note offered by a side agent/i);
  const said = (cut >= 0 ? prompt.slice(0, cut) : prompt)
    .split("\n")
    .filter((l) => !/^\s*>/.test(l))
    .join("\n");
  const typed = said.replace(PASTED, " ");
  return typed.replace(/\s+/g, "").length >= 12 ? typed : said.replace(PASTED, "$2");
}

// The prompt as memory triggers read it: the user's own words, lowercased, with filesystem paths cut.
export function memoryPromptText(prompt: string): string {
  return ownWords(prompt).replace(/(^|\s)(?:~|\.\.?)?\/[^\s/]+\/\S*/g, "$1 ").toLowerCase();
}

// A memory matches only when it belongs to this project (own cwd, repo root, or main checkout of a worktree) or
// explicitly binds this repo via `repos:`, and the prompt says one of its trigger words or (with a warm batasd) it
// stands out by meaning. Unrelated projects' memories never inject automatically; cross-project lookup stays on-demand
// through mcp__batas__recall.
function relevantMemories(
  store: Store,
  prompt: string,
  scopes: Set<string>,
  repo: string | undefined,
  skip: string[],
  semantic?: SemanticHit[],
): { full: Entry[]; more: Pick<Entry, "id" | "title">[] } {
  // A filesystem path names where the work happens, not what it is about: "brighty v2 fe" matched every brief that
  // carried /Users/.../DATA_BRIGHTY_.../...-fe-v2, word by word, and attached two unrelated brighty-v2 memories to a
  // Funnel SSE brief. URLs and slash commands stay: "docs.ipaymu.com" and "/od-handover" name the topic.
  const lower = memoryPromptText(prompt);
  const triggered = (h: Pick<Entry, "title">) => memoryTriggers(h.title).some((t) => saysTrigger(lower, t));
  const own = store.memoriesInScopes(scopes).filter((h) => !skip.includes(h.id) && triggered(h));
  const meant = semantic ? semanticMemories(store, scopes, repo, [...skip, ...own.map((h) => h.id)], semantic) : { full: [], more: [] };
  const full = [...own, ...meant.full].slice(0, config.inject.maxMemories);
  const bound = repo
    ? store
        .boundMemories(repo, scopes)
        .filter((h) => !skip.includes(h.id) && !full.some((f) => f.id === h.id) && triggered(h))
        .filter((h, i, all) => all.findIndex((o) => o.id.split("/").pop() === h.id.split("/").pop()) === i)
    : [];
  const more = [...own, ...meant.full, ...meant.more, ...bound]
    .filter((h) => !full.some((f) => f.id === h.id))
    .filter((h, i, all) => all.findIndex((o) => o.id === h.id) === i);
  return { full, more: more.slice(0, config.inject.maxMoreMemories) };
}

// Decisions recorded under another project that govern this repo (a memory's `repos:`): emit a single recall cue once
// per session on its first prompt instead of listing memory titles, so unrelated prompts never inherit cross-project
// memory text and subagent briefs never expand them via r.fired.
function listForRepo(store: Store, repo: string | undefined, scopes: Set<string>, state: SessionState, silenced: Set<string>): { text: string; ids: string[] } | undefined {
  const cueId = repo ? `cue:repo:${repo}` : "";
  if (!repo || state.listed.includes(repo) || silenced.has(cueId)) return undefined;
  state.listed.push(repo);
  const seen = new Set<string>();
  const mems = store
    .boundMemories(repo, scopes)
    .filter((m) => !silenced.has(m.id))
    .filter((m) => {
      const name = m.id.split("/").pop() ?? m.id;
      if (seen.has(name)) return false;
      seen.add(name);
      return true;
    });
  if (!mems.length) return undefined;
  const noun = mems.length === 1 ? "decision" : "decisions";
  return {
    text: `batas: ${mems.length} ${noun} recorded for ${repo} in other projects — call mcp__batas__recall({query: "${repo}", kinds: ["memory"]}) if relevant.`,
    ids: [cueId],
  };
}

// A nearest neighbour always exists and absolute cosines overlap (the right lesson for a probe: Gemma 0.77 median; the
// top hit of an unrelated real prompt: 0.72), so only a hit that STANDS OUT counts: the best Gemma cosine at least
// config.semantic.minGap above the 10th-best over this repo's entries (`ref`, from batasd). Calibrated 2026-10-08 with
// `just semantic-calibrate` on 80 probes and 300 real prompts: at 0.07 it passes 16/300 prompts (~18 of 22 read by hand
// at 0.065 were relevant) and keeps 20/43 probe positives. Only that single best hit passes.
// `among` narrows which hits may pass (memories have their own gate) while the reference stays the whole result's.
export function passing(semantic: SemanticHit[], minGap = config.semantic.minGap, among = semantic): SemanticHit[] {
  if (!among.length) return [];
  const g = semantic.map((h) => h.cos.g ?? 0).sort((a, b) => b - a);
  const best = among.reduce((a, b) => ((b.cos.g ?? 0) > (a.cos.g ?? 0) ? b : a));
  const ref = semantic[0]?.ref ?? g[Math.min(9, g.length - 1)] ?? 1;
  return (best.cos.g ?? 0) - ref >= minGap ? [best] : [];
}

function semanticMemories(
  store: Store,
  scopes: Set<string>,
  repo: string | undefined,
  skip: string[],
  semantic: SemanticHit[],
  minGap = config.semantic.memoryGap,
): { full: Entry[]; more: Pick<Entry, "id" | "title">[] } {
  const eligible = semantic.filter((h) => {
    if (h.kind !== "memory" || skip.includes(h.id)) return false;
    const e = resolve(store, h.id);
    return !!e && memoryInScope(e, scopes, repo) !== false;
  });
  const hits = passing(semantic, minGap, eligible);
  const seen = new Set<string>();
  const unique = hits.filter((h) => {
    const name = h.id.split("/").pop() ?? h.id;
    if (seen.has(name)) return false;
    seen.add(name);
    return true;
  });
  const entries = unique.map((h) => resolve(store, h.id)).filter((e): e is Entry => !!e);
  const own = entries.filter((e) => memoryInScope(e, scopes, repo) === "own").slice(0, config.inject.maxMemories);
  return { full: own, more: entries.filter((e) => !own.includes(e)).slice(0, config.inject.maxMoreMemories) };
}

// Rules, project rules and lessons whose meaning is close to the prompt: listed by id like a prompt-phrase match, so the
// agent opens the ones that apply. Another repo's project rules and lessons are not this session's business.
function semanticRules(semantic: SemanticHit[] | undefined, repo: string | undefined, skip: Set<string>, minGap = config.semantic.minGap): SemanticHit[] {
  if (!semantic) return [];
  return passing(semantic, minGap)
    .filter((h) => h.kind !== "memory" && !skip.has(h.id))
    .filter((h) => h.scope === "global" || h.scope === repo)
    .slice(0, config.inject.maxPromptHints);
}

// Routed lesson files are a generated copy of docs/lessons resolved against the code, so they go stale the moment either
// changes. A lesson edit is caught on the next hook call (a stat of docs/lessons), a renamed or moved symbol only by a
// full re-resolution, which runs before a commit: the commit is refused once, with the files already regenerated, so
// the next attempt can stage them. Hand edits to the generated files are flagged, since the next run discards them.
function lessonsUpkeep(input: HookInput, probe: { cmd?: string; path?: string }): { id: string; text: string; deny?: boolean } | undefined {
  const dir = probe.cmd ? commandDir(probe.cmd, input.cwd) : probe.path ? dirname(probe.path) : input.cwd;
  const repo = repoRoot(dir);
  if (!repo || !existsSync(lessonsDir(repo))) return undefined;
  if (probe.path?.includes("/.claude/rules/lessons/") && input.tool_name && WRITE_TOOLS.has(input.tool_name)) {
    return {
      id: "lessons:generated",
      text: "batas: .claude/rules/lessons/ is generated from docs/lessons by `just lessons-route` — the next run discards an edit here. Change the lesson in docs/lessons/ instead.",
    };
  }
  if (probe.cmd && git(String.raw`commit\b`).test(shellSurface(probe.cmd)) && !ACK_FOREIGN.test(probe.cmd)) {
    const stale = regenAll(repo);
    if (stale.length) {
      return {
        id: "lessons:stale",
        deny: true,
        text:
          `batas: ${stale.length} routed lesson file(s) were stale against docs/lessons and the code, and have just been regenerated ` +
          "(a lesson changed, or a symbol it names was renamed or moved). Stage them with this commit — `git add -f .claude/rules/lessons/` — then commit again.",
      };
    }
    return undefined;
  }
  const changed = regenIfLessonsChanged(repo);
  if (!changed?.length) return undefined;
  return {
    id: "lessons:regen",
    text: `batas: docs/lessons changed, so .claude/rules/lessons/ was regenerated (${changed.length} file(s)). Commit them with the lesson change.`,
  };
}

// A semantic match delivered on a later hook call than the one that asked for it. For a prompt: batasd could not
// answer inside the prompt budget (an idle Apple GPU takes 0.5-0.7 s to answer its first query), and the next call is
// normally the turn's first tool use, so the match still lands before the agent acts. For a new file: the write was
// never held up for the search, so the match lands after the file exists, and it says so — full text, because the
// agent has to compare the file against it, not go look it up.
export function lateSemantic(
  input: HookInput,
  store: Store,
  hits: SemanticHit[],
  state: SessionState,
  kind: "prompt" | "write" = "prompt",
  file?: string,
): { text: string; fired: string[] } | undefined {
  const minGap = kind === "write" ? config.semantic.writeGap : config.semantic.minGap;
  const silenced = new Set([...state.muted, ...Object.keys(mutedIds())]);
  const skip = [...state.injected, ...state.hinted, ...silenced];
  const scopes = sessionScopes(input.cwd);
  const repo = repoName(input.cwd);
  const mem = semanticMemories(store, scopes, repo, skip, hits, kind === "write" ? minGap : config.semantic.memoryGap);
  const rules = semanticRules(hits, repo, new Set(skip), minGap);
  const lines: string[] = [];
  const fired: string[] = [];
  const full = (e: Entry) => {
    const body = e.body.length > config.inject.memoryChars ? `${e.body.slice(0, config.inject.memoryChars)}…` : e.body;
    return `### ${e.id} — ${displayTitle(e.title)}\n${body}`;
  };
  for (const m of mem.full) {
    const block = full(m);
    if (state.spent + block.length > config.inject.sessionBytes) continue;
    lines.push(block);
    state.injected.push(m.id);
    fired.push(m.id);
  }
  for (const m of mem.more) {
    lines.push(`- ${m.id} — ${displayTitle(m.title)}`);
    state.hinted.push(m.id);
    fired.push(m.id);
  }
  for (const h of rules) {
    const e = resolve(store, h.id);
    if (kind === "write" && e) {
      lines.push(full(e));
      state.injected.push(h.id);
    } else {
      lines.push(`- ${h.id}: ${e?.title ?? h.title}`);
      state.hinted.push(h.id);
    }
    fired.push(h.id);
  }
  if (!lines.length) return undefined;
  const head =
    kind === "write"
      ? `batas: a recorded lesson matches the file just written (${file ?? "?"}). Check that file against it now and fix it if it applies:`
      : "batas: closest recorded match for the user's last request (arrived after the prompt) — use it only if it applies:";
  const text = [head, ...lines].join("\n");
  state.spent += text.length;
  return { text, fired };
}

// After a failed tool call the agent is told, once per distinct failure, that recall exists and what to ask it, in the
// result it is already reading. The search itself is left to the agent on purpose: the agent words the question from what
// it understands of the failure, which a trigger written in advance cannot. Measured before this cue (just eval,
// initiative): 11 of 6,151 failures were followed by a recall or check within five calls.
// A session's place in a control group, stable for its whole life: the first 8 hex digits of its id's sha1 as a fraction.
export function heldOut(session: string, share: number): boolean {
  const h = new Bun.CryptoHasher("sha1").update(session).digest("hex");
  return Number.parseInt(h.slice(0, 8), 16) / 0x100000000 < share;
}
const CUE_SKIP = /^(mcp__batas__|ToolSearch$|AskUserQuestion$|ExitPlanMode$)/;
function failureCue(input: HookInput, session: string): { output: object; fired: string[] } {
  const none = { output: {}, fired: [] };
  if (input.is_interrupt || !input.error || CUE_SKIP.test(input.tool_name ?? "")) return none;
  const sig = signature(input.error);
  if (!sig) return none;
  const st = loadSession(session);
  const cued = st.cued ?? [];
  if (cued.includes(sig) || cued.length >= config.inject.failureCues) return none;
  st.cued = [...cued, sig];
  saveSession(session, st);
  // The held group passes the same dedupe and cap, so a held failure is the same kind of case as a cued one.
  if (heldOut(session, config.holdout.cue)) return { output: {}, fired: ["cue:held"] };
  const query = sig.replace(/<\w+>/g, " ").replace(/\s+/g, " ").trim();
  const text = `batas: this ${input.tool_name ?? "tool"} call failed. If this failure may have happened before, a fix may already be recorded: call mcp__batas__recall({query: ${JSON.stringify(query)}}) — reword it if you know better — before retrying.`;
  return { output: { hookSpecificOutput: { hookEventName: "PostToolUseFailure", additionalContext: text } }, fired: ["cue:recall"] };
}

export function evaluate(input: HookInput, store: Store, triggers: Triggers, semantic?: SemanticHit[]): { output: object; fired: string[] } {
  const event = input.hook_event_name ?? "";
  const session = input.session_id ?? "nosession";

  if (event === "Stop" || event === "SubagentStop") {
    if (input.stop_hook_active || !input.last_assistant_message) return { output: {}, fired: [] };
    const matches = triggers.match({ reply: input.last_assistant_message }).filter((m) => m.via === "reply");
    if (!matches.length) return { output: {}, fired: [] };
    const parts = matches
      .slice(0, config.inject.maxItems)
      .map((m) => {
        const e = resolve(store, m.id);
        return e ? render(store, e, m, triggers.specs[m.id]?.origin) : `### ${m.id} (not indexed — run \`just reindex\` in the batas repo)`;
      });
    const reason = [
      "batas: your last reply matches a known mistake pattern. Re-check it against the rule below, then correct the",
      "reply (or the work) — or, if it genuinely complies, say in one line why and stop.",
      "",
      ...parts,
    ].join("\n");
    return { output: { decision: "block", reason }, fired: matches.map((m) => m.id) };
  }

  if (event === "PostToolUseFailure") return failureCue(input, session);

  if (event === "PostToolUse") {
    if (input.tool_name === "mcp__batas__record") {
      // A lesson is only drafted, nothing is written; the rule edit that applies it is attributed on its own.
      if (input.tool_input?.type === "lesson") return { output: {}, fired: [] };
      const st = loadSession(session);
      st.recordedAt = Date.now();
      saveSession(session, st);
      return { output: {}, fired: [] };
    }
    if (input.tool_name !== "Bash") return { output: {}, fired: [] };
    const st = loadSession(session);
    const committedIn = logFlags(input).committed ? repoRoot(commandDir(input.tool_input?.command, input.cwd)) : undefined;
    const head = committedIn ? gitOut(committedIn, ["rev-parse", "HEAD"])?.trim() : undefined;
    if (head && !st.commits?.includes(head)) {
      st.commits = [...(st.commits ?? []), head].slice(-200);
      saveSession(session, st);
    }
    const changed = attributeBash(input, st);
    const lessons = changed.length ? bashLessons(changed, input, st) : undefined;
    const coded = changed.length ? bashCodeRules(changed, store, triggers, st) : undefined;
    if (changed.length) saveSession(session, st);
    const upkeep = changed.some((f) => f.includes("/docs/lessons/")) ? lessonsUpkeep(input, {}) : undefined;
    const text = [coded?.text, lessons?.text, upkeep?.text].filter(Boolean).join("\n\n");
    if (!text) return { output: {}, fired: [] };
    return {
      output: { hookSpecificOutput: { hookEventName: event, additionalContext: text } },
      fired: [...(coded?.ids ?? []), ...(lessons?.ids ?? []), ...(upkeep ? [upkeep.id] : [])],
    };
  }

  let probe: { cmd?: string; path?: string; code?: string; prompt?: string } = {};
  if (event === "PreToolUse") {
    if (input.tool_name === "Bash" && input.tool_input?.command) probe = { cmd: input.tool_input.command };
    else if (input.tool_name && FILE_TOOLS.has(input.tool_name)) {
      const ti = input.tool_input ?? {};
      const p = ti.file_path ?? ti.notebook_path;
      const prose = /\.(md|mdx|txt|rst|toml)$/i.test(p ?? "");
      const code = prose
        ? ""
        : [ti.new_string, ti.content, ...(ti.edits ?? []).map((e) => e.new_string)].filter(Boolean).join("\n");
      if (p || code) probe = { path: p, code: code || undefined };
    }
  } else if (event === "UserPromptSubmit" && input.prompt && !SYSTEM_PROMPT.test(input.prompt)) {
    probe = { prompt: input.prompt };
  }
  if (!probe.cmd && !probe.path && !probe.code && !probe.prompt) return { output: {}, fired: [] };

  const state = loadSession(session);
  if (event === "PreToolUse" && input.tool_name === "Bash") {
    state.bashStart = Date.now();
    saveSession(session, state);
  }
  if (event === "PreToolUse" && input.tool_name && WRITE_TOOLS.has(input.tool_name)) {
    const p = input.tool_input?.file_path ?? input.tool_input?.notebook_path;
    if (p?.startsWith("/") && !state.touched.includes(p)) {
      state.touched.push(p);
      saveSession(session, state);
    }
  }
  if (probe.cmd) {
    const guard = collisionDeny(input, state);
    if (guard.deny) {
      return {
        output: { hookSpecificOutput: { hookEventName: event, permissionDecision: "deny", permissionDecisionReason: guard.deny } },
        fired: ["guard:collision"],
      };
    }
    if (guard.acked) recordAck(guard.acked, session, probe.cmd);
  }
  if (probe.prompt && MUTE_PROMPT.test(ownWords(probe.prompt))) {
    if (!state.lastPrompt.length) return { output: {}, fired: [] };
    const ids = state.lastPrompt;
    reportWrong(ids, session, probe.prompt);
    state.muted.push(...ids);
    state.lastPrompt = [];
    saveSession(session, state);
    const text = [
      `batas: muted for the rest of this session: ${ids.join(", ")}. The report is logged for the trigger audits.`,
      "If one of these should never fire again, call mcp__batas__mute({id, reason}) — and tighten its triggers.",
    ].join("\n");
    return { output: { hookSpecificOutput: { hookEventName: event, additionalContext: text } }, fired: [] };
  }
  const silenced = new Set([...state.muted, ...Object.keys(mutedIds())]);
  // Rule phrases read only the user's own words too, the same cut as memory recall: a quoted line is not a request.
  const own = probe.prompt ? { ...probe, prompt: ownWords(probe.prompt) } : probe;
  const where = probe.path?.startsWith("/") ? dirname(probe.path) : probe.cmd ? commandDir(probe.cmd, input.cwd) : input.cwd;
  const matches = triggers.match({ ...own, repo: repoName(where) }).filter((m) => !state.injected.includes(m.id) && !silenced.has(m.id));
  const scopes = sessionScopes(input.cwd);
  const repo = repoName(input.cwd);
  const memories =
    probe.prompt && scopes.size
      ? relevantMemories(store, probe.prompt, scopes, repo, [...state.injected, ...state.hinted, ...silenced], semantic)
      : { full: [], more: [] };
  const meant = probe.prompt
    ? semanticRules(semantic, repo, new Set([...state.injected, ...state.hinted, ...silenced, ...matches.map((m) => m.id)]))
    : [];
  const upkeep = event === "PreToolUse" ? lessonsUpkeep(input, probe) : undefined;
  if (upkeep?.deny) {
    return {
      output: { hookSpecificOutput: { hookEventName: event, permissionDecision: "deny", permissionDecisionReason: upkeep.text } },
      fired: [upkeep.id],
    };
  }
  const live = probe.cmd ? liveNote(input, state) : probe.path ? step5bNote(input, state) : undefined;
  const opened = probe.cmd
    ? bashLessons(filesInCommand(probe.cmd, commandDir(probe.cmd, input.cwd) ?? input.cwd ?? "/"), input, state)
    : undefined;
  const repoList = probe.prompt ? listForRepo(store, repo, scopes, state, silenced) : undefined;
  if (!matches.length && !meant.length && !memories.full.length && !memories.more.length && !live && !opened && !upkeep && !repoList) return { output: {}, fired: [] };

  const sections: string[] = [];
  const fired: string[] = [];
  let chars = 0;
  if (live) {
    sections.push(live.text);
    fired.push(live.id);
    state.injected.push(live.id);
  }
  if (opened) {
    sections.push(opened.text);
    fired.push(...opened.ids);
  }
  if (upkeep) {
    sections.push(upkeep.text);
    fired.push(upkeep.id);
  }

  if (probe.prompt) {
    const unseen = matches.filter((m) => !state.hinted.includes(m.id));
    const tools: string[] = [];
    for (const m of unseen.filter((x) => x.id.startsWith("hint:"))) {
      const text = triggers.specs[m.id]?.text;
      if (!text) continue;
      tools.push(text);
      state.hinted.push(m.id);
      fired.push(m.id);
    }
    const fresh = unseen.filter((m) => !m.id.startsWith("hint:")).slice(0, config.inject.maxPromptHints);
    for (const m of fresh) {
      const e = resolve(store, m.id);
      if (!e) continue;
      sections.push(`- ${e.id}: ${e.title}`);
      state.hinted.push(m.id);
      fired.push(m.id);
    }
    for (const h of meant.slice(0, Math.max(0, config.inject.maxPromptHints - fresh.length))) {
      sections.push(`- ${h.id}: ${resolve(store, h.id)?.title ?? h.title}`);
      state.hinted.push(h.id);
      fired.push(h.id);
    }
    const recalled: string[] = [];
    const overBudget: Pick<Entry, "id" | "title">[] = [];
    let recalledBytes = 0;
    for (const mem of memories.full) {
      const body = mem.body.length > config.inject.memoryChars ? `${mem.body.slice(0, config.inject.memoryChars)}…` : mem.body;
      const block = `### ${mem.id} — ${displayTitle(mem.title)}\n${body}`;
      if (state.spent + recalledBytes + block.length > config.inject.sessionBytes) {
        overBudget.push(mem);
        continue;
      }
      recalled.push(block);
      recalledBytes += block.length;
      state.injected.push(mem.id);
      fired.push(mem.id);
    }
    const listed: string[] = [];
    for (const mem of [...overBudget, ...memories.more]) {
      listed.push(`- ${mem.id} — ${displayTitle(mem.title)}`);
      state.hinted.push(mem.id);
      fired.push(mem.id);
    }
    if (repoList) fired.push(...repoList.ids.filter((id) => !fired.includes(id)));
    if (!sections.length && !tools.length && !recalled.length && !listed.length && !repoList) return { output: {}, fired: [] };
    state.lastPrompt = fired.filter((id) => !id.startsWith("hint:"));
    const text = [
      ...(recalled.length
        ? ["batas: project memories that may bear on this request — use one only if it actually applies to what was asked:", ...recalled, ""]
        : []),
      ...(listed.length
        ? ["batas: more memories that match (full text: mcp__batas__get <id>) — open any that bear on the work:", ...listed, ""]
        : []),
      ...(repoList ? [repoList.text, ""] : []),
      ...tools.map((t) => `batas: ${t}`),
      ...(sections.length
        ? [
            "batas: rules that may apply to this request (full text: mcp__batas__get, or they inject when the matching",
            "command/file comes up):",
            ...sections,
          ]
        : []),
      ...(overBudget.length ? [BUDGET_NOTE] : []),
    ].join("\n");
    state.spent += text.length;
    saveSession(session, state);
    return { output: { hookSpecificOutput: { hookEventName: event, additionalContext: text } }, fired };
  }

  const deferred: string[] = [];
  let budgetHit = false;
  for (const m of matches) {
    const e = resolve(store, m.id);
    if (!e) continue;
    const block = render(store, e, m, triggers.specs[m.id]?.origin);
    // Past the session budget a rule is named once instead of injected; it stays one mcp__batas__get away.
    if (state.spent + chars + block.length > config.inject.sessionBytes) {
      budgetHit = true;
      deferred.push(e.id);
      fired.push(e.id);
      state.injected.push(e.id);
      continue;
    }
    if (fired.length >= config.inject.maxItems || chars + block.length > config.inject.maxChars) {
      deferred.push(e.id);
      continue;
    }
    sections.push(block);
    chars += block.length;
    fired.push(e.id);
    state.injected.push(e.id);
  }
  if (!sections.length && !budgetHit) return { output: {}, fired: [] };
  const head = `batas: ${fired.length} ${live ? "warning(s)" : "rule(s)"} apply to this ${probe.cmd ? "command" : "edit"} — read before proceeding.`;
  const tail = deferred.length ? `\n\nAlso matched (fetch with mcp__batas__get): ${deferred.join(", ")}` : "";
  const text = `${head}\n\n${sections.join("\n\n")}${tail}${budgetHit ? `\n${BUDGET_NOTE}` : ""}`;
  state.spent += text.length;
  saveSession(session, state);
  return { output: { hookSpecificOutput: { hookEventName: event, additionalContext: text } }, fired };
}

const SEMANTIC_WRITE = /\.(go|ts|tsx|js|mjs|vue|svelte|py|sql|html)$/;

// Searches left with batasd are picked up here on every later hook call of the session: a cold prompt's, and the one
// each newly written source file starts (the write itself never waits for it). At Stop, anything still pending is
// waited for briefly and, if it matches, blocks the stop once — otherwise a turn that ends right after the write would
// never see the lesson about it. A deny keeps them pending, so the match is not spent on a call that did not happen.
async function settleSemantic(
  input: HookInput,
  store: Store,
  result: { output: object; fired: string[] },
  semanticState: "warm" | "cold" | undefined,
): Promise<{ output: object; fired: string[] }> {
  const session = input.session_id as string;
  const event = input.hook_event_name;
  const state = loadSession(session);
  let dirty = false;
  if (event === "UserPromptSubmit" && semanticState === "cold") {
    state.pending.push({ key: session, kind: "prompt", at: Date.now() });
    dirty = true;
  }
  const file = input.tool_input?.file_path;
  const content = input.tool_input?.content;
  if (
    event === "PreToolUse" && input.tool_name === "Write" && config.semantic.writeHook &&
    file && typeof content === "string" && SEMANTIC_WRITE.test(file) && process.env.BATAS_NO_WRITE_SEMANTIC !== "1"
  ) {
    const rel = input.cwd && file.startsWith(input.cwd) ? file.slice(input.cwd.length + 1) : file;
    const key = `${session}:w:${Date.now()}`;
    void semanticSearch(`${rel}\n${content.slice(0, 1500)}`, {
      kinds: SEMANTIC_KINDS,
      scope: repoName(input.cwd),
      memoryScopes: [...sessionScopes(input.cwd)],
      limit: 12,
      stash: key,
      timeoutMs: 30,
    });
    state.pending.push({ key, kind: "write", at: Date.now(), file: rel });
    dirty = true;
  }
  const now = Date.now();
  const live = state.pending.filter((p) => now - p.at < 300_000);
  if (live.length !== state.pending.length) dirty = true;
  state.pending = live;
  const o = result.output as { decision?: string; reason?: string; hookSpecificOutput?: { hookEventName?: string; additionalContext?: string; permissionDecision?: string } };
  const stopping = event === "Stop" || event === "SubagentStop";
  const ready = live.filter((p) => !(event === "UserPromptSubmit" && p.kind === "prompt") && !(event === "PreToolUse" && p.kind === "write" && now - p.at < 5));
  if (!ready.length || o.hookSpecificOutput?.permissionDecision === "deny" || (stopping && input.stop_hook_active)) {
    if (dirty) saveSession(session, state);
    return result;
  }
  const texts: string[] = [];
  const fired: string[] = [];
  for (const p of ready) {
    const hits = await takeStashed(p.key, 40, stopping ? 1500 : 0);
    if (hits === undefined) continue;
    if (hits === null) {
      if (stopping) state.pending = state.pending.filter((x) => x !== p);
      continue;
    }
    state.pending = state.pending.filter((x) => x !== p);
    const late = lateSemantic(input, store, hits, state, p.kind, p.file);
    if (late) {
      texts.push(late.text);
      fired.push(...late.fired);
    }
  }
  saveSession(session, state);
  if (!texts.length) return result;
  const text = texts.join("\n\n");
  if (stopping) {
    const reason = o.decision === "block" && o.reason ? `${o.reason}\n\n${text}` : text;
    return { output: { decision: "block", reason }, fired: [...result.fired, ...fired] };
  }
  const prior = o.hookSpecificOutput?.additionalContext;
  return {
    output: { ...o, hookSpecificOutput: { ...o.hookSpecificOutput, hookEventName: event, additionalContext: prior ? `${prior}\n\n${text}` : text } },
    fired: [...result.fired, ...fired],
  };
}

// Where a correction becomes a record: memories, the global rules, and each repo's project rules and lessons.
function recordFiles(repos: string[]): string[] {
  const files = [...allMemorySources().map((s) => s.file), ...listMd(config.sharedMemoryDir), ...listMd(config.rulesDir)];
  for (const r of repos) files.push(...listMd(join(r, ".claude", "rules")), ...listMd(join(r, "docs", "lessons")));
  return files;
}

// Read off config rather than a literal ".claude", so a BATAS_CLAUDE_HOME elsewhere (the tests) is matched the same way.
function isRecordPath(f: string): boolean {
  if (!f.endsWith(".md")) return false;
  const under = (dir: string) => f.startsWith(`${dir}/`);
  return (
    (under(config.projectsDir) && basename(dirname(f)) === "memory") ||
    under(config.sharedMemoryDir) ||
    under(config.rulesDir) ||
    /\/\.claude\/rules\/[^/]+\.md$/.test(f) ||
    /\/docs\/lessons\/[^/]+\.md$/.test(f)
  );
}

// Recorded by THIS session after `at`: an mcp__batas__record call it made, or a memory, rule or lesson file it wrote
// (Edit/Write, or a script during one of its Bash calls) that has not been rewritten before `at` since. Any file on the
// machine changing was the first version of this check, and with several sessions open another session's memory write
// let an unrecorded correction through.
function recordedSince(state: SessionState, at: number): boolean {
  if ((state.recordedAt ?? 0) >= at) return true;
  return state.touched.some((f) => isRecordPath(f) && (mtime(f) ?? 0) >= at);
}

const CORRECTION_NOTE = [
  "batas: the user just corrected you, in their own words above. Restate the correction in one line, fix the work, and",
  "record it before going on: mcp__batas__record({type: \"feedback\", triggers: [...], origin}) with origin from what",
  "actually happened, or extend the memory or rule that already covers it. Stop checks once for a record written after",
  "this prompt.",
].join("\n");
const CORRECTION_HINT =
  "batas: this prompt may be correcting earlier work (\"kan harusnya\"). If it is, record the correction as feedback with mcp__batas__record before going on; if it is a bug report or a question, carry on.";
const CORRECTION_STOP = [
  "batas: the user corrected you this turn and nothing was recorded since (no memory, rule or lesson file changed).",
  "Record it now with mcp__batas__record (type feedback, triggers required), or extend the entry that already covers it.",
  "If the prompt was not a correction of your work (a status question, a quoted message), say so in one line and stop.",
].join("\n");

// Correction capture (roadmap item 14): a correction in the prompt asks for a record at once, and a strong one is
// checked at Stop, once. Applied after evaluate so it rides alongside whatever else the hook injected.
export function captureCorrection(input: HookInput, result: { output: object; fired: string[] }): { output: object; fired: string[] } {
  const event = input.hook_event_name;
  const session = input.session_id;
  if (!session) return result;
  const o = result.output as { decision?: string; reason?: string; hookSpecificOutput?: { hookEventName?: string; additionalContext?: string } };
  if (event === "UserPromptSubmit") {
    if (!input.prompt || SYSTEM_PROMPT.test(input.prompt)) return result;
    const said = ownWords(input.prompt).slice(0, CORRECTION_WINDOW);
    const strong = CORRECTION_STRONG.test(said);
    const soft = !strong && CORRECTION_SOFT.test(said);
    const state = loadSession(session);
    const had = state.correction;
    state.correction = strong || soft ? { at: Date.now(), strong } : undefined;
    if (had || state.correction) saveSession(session, state);
    if (!state.correction) return result;
    const note = strong ? CORRECTION_NOTE : CORRECTION_HINT;
    const prior = o.hookSpecificOutput?.additionalContext;
    return {
      output: { ...o, hookSpecificOutput: { ...o.hookSpecificOutput, hookEventName: event, additionalContext: prior ? `${prior}\n\n${note}` : note } },
      fired: [...result.fired, strong ? "correction:strong" : "correction:soft"],
    };
  }
  if (event === "Stop") {
    if (input.stop_hook_active) return result;
    const state = loadSession(session);
    const c = state.correction;
    if (!c?.strong) return result;
    state.correction = undefined;
    saveSession(session, state);
    if (recordedSince(state, c.at)) return result;
    const reason = o.decision === "block" && o.reason ? `${o.reason}\n\n${CORRECTION_STOP}` : CORRECTION_STOP;
    return { output: { ...o, decision: "block", reason }, fired: [...result.fired, "correction:unrecorded"] };
  }
  return result;
}

// A subagent never sends a UserPromptSubmit: its task arrives as the parent's Agent/Task tool call, so prompt-time
// memories never reached one (measured: a native subagent planning SSE for Funnel did not know the user's recorded
// no-live decision that a full session quoted). The brief goes through the same matching as a user prompt, under a
// session id of its own (the subagent sees none of what the parent was given), and what matches is appended to the
// brief itself — a subagent cannot ask back, so listed memories travel as full text too.
export async function briefSubagent(input: HookInput, store: Store, semantic: SemanticHit[] | undefined): Promise<{ output: object; fired: string[] }> {
  const brief = input.tool_input?.prompt ?? "";
  const as = { session_id: `${input.session_id ?? "nosession"}:agent:${Date.now()}`, cwd: input.cwd, hook_event_name: "UserPromptSubmit", prompt: brief };
  const r = evaluate(as, store, Triggers.load(), semantic);
  const ctx = (r.output as { hookSpecificOutput?: { additionalContext?: string } }).hookSpecificOutput?.additionalContext;
  if (!ctx) return { output: {}, fired: [] };
  const extra: string[] = [];
  for (const id of r.fired.filter((f) => f.startsWith("memory:") && !ctx.includes(`### ${f}`)).slice(0, config.inject.maxMemories)) {
    const e = resolve(store, id);
    if (!e) continue;
    const body = e.body.length > config.inject.memoryChars ? `${e.body.slice(0, config.inject.memoryChars)}…` : e.body;
    extra.push(`### ${e.id} — ${displayTitle(e.title)}\n${body}`);
  }
  // A memory matched on words can contradict the brief ("jangan commit" matched "commit and push without asking"),
  // and blocking negated words drops real matches ("nggak mau auto compact" is that memory's whole topic), so the
  // precedence is stated instead: the brief is the specific instruction, a memory the general background.
  const block = [
    "batas: background from the user's recorded memories, matched to this brief. Where one conflicts with an explicit instruction in the brief above, the brief wins.",
    ctx,
    ...(extra.length ? ["", "batas: full text of the memories listed above:", ...extra] : []),
  ].join("\n");
  return {
    output: {
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "allow",
        updatedInput: { ...input.tool_input, prompt: `${brief}\n\n---\n${block}` },
      },
    },
    fired: r.fired,
  };
}

// A `claude -p` session is the agent's own probe until it commits; from then on its commits ride on the next push.
export function logFlags(input: HookInput, entrypoint?: string): { headless?: true; committed?: true } {
  const command = input.tool_name === "Bash" ? (input.tool_input?.command ?? "") : "";
  return {
    ...(entrypoint === "sdk-cli" ? { headless: true as const } : {}),
    ...(git(String.raw`commit\b`).test(shellSurface(command)) ? { committed: true as const } : {}),
  };
}

function injectedBytes(output: object): number {
  const o = output as { reason?: string; hookSpecificOutput?: { additionalContext?: string; permissionDecisionReason?: string } };
  return (o.hookSpecificOutput?.additionalContext ?? o.hookSpecificOutput?.permissionDecisionReason ?? o.reason ?? "").length;
}

async function main() {
  // The control arm of an A/B eval: a session that must run with no batas at all.
  if (process.env.BATAS_OFF === "1") {
    process.stdout.write("{}");
    return;
  }
  const started = performance.now();
  let input: HookInput = {};
  let agy: AntigravityContext | undefined;
  let result: { output: object; fired: string[] } = { output: {}, fired: [] };
  let error: string | undefined;
  let semantic: SemanticHit[] | undefined;
  let semanticState: "warm" | "cold" | undefined;
  try {
    const raw = JSON.parse(await Bun.stdin.text()) as AntigravityRaw;
    const translated = fromAntigravity(raw);
    agy = translated.agy;
    if (agy?.skip) {
      process.stdout.write("{}");
      return;
    }
    input = fromCodex(fromCursor(translated.input));
    const dispatching = input.hook_event_name === "PreToolUse" && (input.tool_name === "Agent" || input.tool_name === "Task") && !!input.tool_input?.prompt && process.env.BATAS_NO_SUBAGENT_BRIEF !== "1";
    const prompting = (input.hook_event_name === "UserPromptSubmit" && !!input.prompt && !SYSTEM_PROMPT.test(input.prompt)) || dispatching;
    // Sent before the corpus is read, so the daemon encodes while this process parses; whatever is left of the prompt
    // budget is the wait. A cold or busy daemon costs this prompt its semantic match (the trigger words still run),
    // never the user's time.
    const own = prompting && config.semantic.promptHook ? ownWords((dispatching ? input.tool_input?.prompt : input.prompt) ?? "").trim().slice(0, 4000) : "";
    // Scoped to the session's repo: the standout gate compares the best hit with this repo's 10th neighbour, which is
    // what actually competes here (an unscoped reference drowned the right lesson in every other repo's entries).
    const scopes = sessionScopes(input.cwd);
    const pending = own
      ? semanticSearch(own, {
          kinds: SEMANTIC_KINDS,
          scope: repoName(input.cwd),
          memoryScopes: [...scopes],
          limit: 12,
          stash: input.session_id,
          timeoutMs: Math.max(20, config.latencyBudgetMs.prompt - (performance.now() - started) - 30),
        })
      : undefined;
    const store = new Store();
    store.refresh("rules", prompting ? allMemorySources() : [], join(config.stateDir, "parse-cache.json"));
    if (pending) {
      semantic = await pending;
      semanticState = semantic ? "warm" : "cold";
    }
    result = dispatching ? await briefSubagent(input, store, semantic) : evaluate(input, store, Triggers.load(), semantic);
    if (input.session_id) result = await settleSemantic(input, store, result, semanticState);
    result = captureCorrection(input, result);
    pruneSessions();
  } catch (err) {
    error = err instanceof Error ? `${err.message} @ ${err.stack?.split("\n")[1]?.trim() ?? "?"}` : String(err);
    console.error(`batas hook error: ${error}`);
  }
  const wire = agy ? toAntigravity(agy, result.output) : result.output;
  process.stdout.write(JSON.stringify(wire));
  try {
    appendHookLog({
      ts: new Date().toISOString(),
      event: input.hook_event_name,
      tool: input.tool_name,
      session: input.session_id,
      repo: repoRoot(input.tool_name === "Bash" ? commandDir(input.tool_input?.command, input.cwd) : input.cwd),
      fired: result.fired,
      ms: Math.round(performance.now() - started),
      bytes: injectedBytes(result.output),
      ...logFlags(input, process.env.CLAUDE_CODE_ENTRYPOINT),
      ...(agy ? { client: "antigravity" } : input.cursor_version ? { client: "cursor" } : {}),
      ...(semanticState ? { semantic: semanticState } : {}),
      // whether a prompt reaches the hook with its pasted blocks still tagged, which ownWords relies on
      ...(input.prompt?.includes("<pasted_content id=") ? { pasted: true } : {}),
      ...(error ? { error } : {}),
    });
  } catch {}
}

if (import.meta.main) await main();
