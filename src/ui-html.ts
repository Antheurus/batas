export function uiHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>batas — Guardrail Workbench</title>
<style>
  :root {
    --bg: #f6f7f9;
    --surface: #ffffff;
    --surface-2: #f9fafb;
    --border: #e4e7ec;
    --border-strong: #d0d5dd;
    --text: #101828;
    --text-2: #475467;
    --text-3: #667085;
    --side-bg: #111318;
    --side-hover: #1d212b;
    --side-active: #252b38;
    --side-text: #d0d5dd;
    --side-muted: #7f8a9d;
    --accent: #4f46e5;
    --accent-hover: #4338ca;
    --accent-soft: #eef2ff;
    --ok: #059669;
    --ok-soft: #ecfdf5;
    --warn: #d97706;
    --warn-soft: #fffbeb;
    --danger: #dc2626;
    --danger-soft: #fef2f2;
    --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    --sans: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
    --radius: 8px;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; height: 100%; background: var(--bg); color: var(--text); font-family: var(--sans); font-size: 13.5px; line-height: 1.5; -webkit-font-smoothing: antialiased; }
  button, input, select, textarea { font: inherit; color: inherit; }
  button { cursor: pointer; }

  .app { display: grid; grid-template-columns: 232px 1fr; min-height: 100vh; }
  .sidebar { background: var(--side-bg); color: var(--side-text); display: flex; flex-direction: column; padding: 16px 12px; position: sticky; top: 0; height: 100vh; border-right: 1px solid #1e222c; }
  .brand { display: flex; align-items: center; gap: 10px; padding: 4px 8px 16px; border-bottom: 1px solid #1f2430; margin-bottom: 12px; }
  .brand-mark { width: 26px; height: 26px; border-radius: 6px; background: var(--accent); color: #fff; font-weight: 700; display: grid; place-items: center; font-family: var(--mono); font-size: 13px; }
  .brand-title { font-weight: 600; font-size: 14px; color: #fff; letter-spacing: -0.01em; }
  .brand-sub { font-size: 11px; color: var(--side-muted); }

  .nav { display: flex; flex-direction: column; gap: 2px; flex: 1; }
  .nav-btn { display: flex; align-items: center; justify-content: space-between; width: 100%; border: 0; background: transparent; color: var(--side-text); padding: 8px 10px; border-radius: 6px; text-align: left; font-size: 13px; font-weight: 500; transition: background 0.12s; }
  .nav-btn:hover { background: var(--side-hover); color: #fff; }
  .nav-btn.active { background: var(--side-active); color: #fff; }
  .nav-count { font-family: var(--mono); font-size: 11px; color: var(--side-muted); background: #191d26; padding: 1px 6px; border-radius: 99px; }
  .nav-btn.active .nav-count { color: #c7d2fe; background: rgba(79,70,229,0.28); }

  .side-health { border-top: 1px solid #1f2430; padding-top: 12px; display: flex; flex-direction: column; gap: 6px; font-size: 11.5px; color: var(--side-muted); }
  .health-row { display: flex; align-items: center; justify-content: space-between; padding: 2px 6px; }
  .dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; margin-right: 6px; }
  .dot.ok { background: #10b981; }
  .dot.warn { background: #f59e0b; }
  .dot.bad { background: #ef4444; }

  .main { padding: 20px 24px 40px; max-width: 1440px; width: 100%; }
  .page-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 18px; }
  .page-title { margin: 0; font-size: 18px; font-weight: 650; letter-spacing: -0.02em; }
  .page-desc { margin: 2px 0 0; font-size: 12.5px; color: var(--text-2); }

  .card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 14px 16px; }
  .card-title { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-3); margin: 0 0 10px; display: flex; align-items: center; justify-content: space-between; }

  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .grid-sim { display: grid; grid-template-columns: 440px 1fr; gap: 16px; align-items: start; }
  .grid-proj { display: grid; grid-template-columns: 420px 1fr; gap: 16px; align-items: start; }
  .kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 14px; }
  .kpi { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 10px 12px; }
  .kpi-label { font-size: 11px; color: var(--text-3); font-weight: 500; text-transform: uppercase; letter-spacing: 0.03em; }
  .kpi-val { font-size: 18px; font-weight: 650; font-family: var(--mono); margin-top: 2px; letter-spacing: -0.02em; }
  .kpi-sub { font-size: 11.5px; color: var(--text-2); margin-top: 2px; }

  .field { margin-bottom: 11px; }
  .field label { display: block; font-size: 11.5px; font-weight: 600; color: var(--text-2); margin-bottom: 4px; }
  .input, .select, .textarea { width: 100%; border: 1px solid var(--border-strong); border-radius: 6px; padding: 7px 10px; background: #fff; font-size: 13px; transition: border-color 0.12s; }
  .input:focus, .select:focus, .textarea:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 2px rgba(79,70,229,0.12); }
  .textarea { min-height: 92px; resize: vertical; font-family: var(--sans); }
  .mono { font-family: var(--mono); }

  .btn { border: 1px solid var(--border-strong); background: #fff; color: var(--text); padding: 6px 11px; border-radius: 6px; font-size: 12.5px; font-weight: 500; display: inline-flex; align-items: center; gap: 6px; }
  .btn:hover { background: var(--surface-2); }
  .btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .btn-primary { background: var(--accent); border-color: var(--accent); color: #fff; }
  .btn-primary:hover { background: var(--accent-hover); }
  .btn-danger { border-color: #fecaca; color: var(--danger); background: #fff; }
  .btn-danger:hover { background: var(--danger-soft); }
  .btn-xs { padding: 3px 8px; font-size: 11.5px; }

  .seg { display: inline-flex; background: var(--surface-2); border: 1px solid var(--border); border-radius: 6px; padding: 2px; gap: 2px; }
  .seg button { border: 0; background: transparent; padding: 5px 10px; border-radius: 4px; font-size: 12px; font-weight: 500; color: var(--text-2); }
  .seg button.active { background: #fff; color: var(--text); box-shadow: 0 1px 2px rgba(16,24,40,0.08); }

  .presets { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
  .preset { border: 1px solid var(--border); background: var(--surface-2); color: var(--text-2); padding: 4px 8px; border-radius: 5px; font-size: 11.5px; }
  .preset:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); }

  .badge { display: inline-flex; align-items: center; padding: 1px 7px; border-radius: 99px; font-size: 11px; font-weight: 600; font-family: var(--mono); border: 1px solid transparent; white-space: nowrap; }
  .b-own { background: var(--ok-soft); color: var(--ok); border-color: #a7f3d0; }
  .b-bound { background: var(--warn-soft); color: var(--warn); border-color: #fde68a; }
  .b-cue { background: var(--accent-soft); color: var(--accent); border-color: #c7d2fe; }
  .b-rule { background: #f2f4f7; color: #344054; border-color: #d0d5dd; }
  .b-foreign { background: var(--danger-soft); color: var(--danger); border-color: #fecaca; }
  .b-muted { background: var(--danger-soft); color: var(--danger); border-color: #fecaca; }

  .meter { height: 6px; background: #eaecf0; border-radius: 99px; overflow: hidden; margin-top: 6px; }
  .meter-fill { height: 100%; background: var(--accent); transition: width 0.2s; }
  .meter-fill.ok { background: var(--ok); }
  .meter-fill.warn { background: var(--warn); }
  .meter-fill.danger { background: var(--danger); }

  pre.code { margin: 0; background: #0f1115; color: #e4e7ec; padding: 12px 14px; border-radius: 6px; font-family: var(--mono); font-size: 12px; line-height: 1.55; overflow-x: auto; white-space: pre-wrap; word-break: break-word; max-height: 460px; overflow-y: auto; }
  .empty { padding: 28px 16px; text-align: center; color: var(--text-3); font-size: 13px; border: 1px dashed var(--border-strong); border-radius: 6px; background: var(--surface-2); }
  .err-banner { background: var(--danger-soft); border: 1px solid #fecaca; color: var(--danger); padding: 10px 12px; border-radius: 6px; font-size: 12.5px; margin-bottom: 12px; }

  .table-wrap { overflow-x: auto; border: 1px solid var(--border); border-radius: 6px; background: #fff; }
  table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  th { text-align: left; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.03em; color: var(--text-3); background: var(--surface-2); padding: 8px 10px; border-bottom: 1px solid var(--border); }
  td { padding: 8px 10px; border-bottom: 1px solid #f2f4f7; vertical-align: top; }
  tr:last-child td { border-bottom: 0; }
  tr.clickable:hover td { background: #f9fafb; cursor: pointer; }
  tr.selected td { background: var(--accent-soft); }

  .toolbar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
  .row { display: flex; align-items: center; gap: 8px; }
  .between { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .wrap { flex-wrap: wrap; }
  .muted-txt { color: var(--text-3); font-size: 12px; }
  .id-link { border: 0; background: transparent; padding: 0; font-family: var(--mono); font-size: 12px; color: var(--accent); text-align: left; word-break: break-all; }
  .id-link:hover { text-decoration: underline; }

  .list-item { padding: 9px 10px; border: 1px solid var(--border); border-radius: 6px; margin-bottom: 8px; background: #fff; }
  .list-item:last-child { margin-bottom: 0; }
  .chip { display: inline-flex; align-items: center; gap: 4px; background: #f2f4f7; color: #344054; border-radius: 4px; padding: 2px 6px; font-size: 11px; font-family: var(--mono); }

  .modal-backdrop { position: fixed; inset: 0; background: rgba(16,24,40,0.45); display: none; align-items: center; justify-content: center; padding: 20px; z-index: 50; }
  .modal-backdrop.open { display: flex; }
  .modal { background: #fff; border: 1px solid var(--border); border-radius: 10px; max-width: 820px; width: 100%; max-height: 88vh; display: flex; flex-direction: column; box-shadow: 0 20px 50px rgba(16,24,40,0.2); }
  .modal-head { padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .modal-body { padding: 16px 18px; overflow-y: auto; flex: 1; }
  .toast { position: fixed; bottom: 18px; right: 18px; background: #111318; color: #fff; padding: 9px 14px; border-radius: 7px; font-size: 12.5px; display: none; z-index: 60; box-shadow: 0 8px 24px rgba(0,0,0,0.22); }
  .toast.show { display: block; }

  .view { display: none; }
  .view.active { display: block; }

  @media (max-width: 1060px) {
    .app { grid-template-columns: 1fr; }
    .sidebar { position: static; height: auto; }
    .grid-sim, .grid-proj, .grid-2, .kpi-row { grid-template-columns: 1fr; }
  }
</style>
</head>
<body>
<div class="app">
  <aside class="sidebar">
    <div class="brand">
      <div class="brand-mark">b</div>
      <div>
        <div class="brand-title">batas workbench</div>
        <div class="brand-sub">127.0.0.1 · live guardrail inspector</div>
      </div>
    </div>
    <nav class="nav" aria-label="Primary">
      <button class="nav-btn active" data-view="sim"><span>Simulator</span><span class="nav-count">test</span></button>
      <button class="nav-btn" data-view="projects"><span>Projects &amp; Scope</span><span class="nav-count" id="nav-projects">–</span></button>
      <button class="nav-btn" data-view="explorer"><span>Memories &amp; Rules</span><span class="nav-count" id="nav-entries">–</span></button>
      <button class="nav-btn" data-view="logs"><span>Live Activity Log</span><span class="nav-count" id="nav-logs">–</span></button>
      <button class="nav-btn" data-view="health"><span>Mutes &amp; Health</span><span class="nav-count" id="nav-mutes">–</span></button>
    </nav>
    <div class="side-health" id="side-health">
      <div class="health-row"><span><span class="dot warn" id="dot-mcp"></span>MCP HTTP</span><span class="mono" id="lbl-mcp">…</span></div>
      <div class="health-row"><span><span class="dot warn" id="dot-batasd"></span>batasd</span><span class="mono" id="lbl-batasd">…</span></div>
    </div>
  </aside>

  <main class="main">
    <!-- 1. SIMULATOR -->
    <section class="view active" id="view-sim">
      <div class="page-head">
        <div>
          <h1 class="page-title">Hook Simulator &amp; Isolation Tester</h1>
          <p class="page-desc">Dry-run any prompt, shell command, file edit, subagent brief, or Stop reply against the live corpus &amp; batasd — zero side effects on session files or logs.</p>
        </div>
        <button class="btn" id="btn-sim-reset">Reset</button>
      </div>

      <div class="presets" id="sim-presets"></div>

      <div class="grid-sim">
        <div class="card">
          <div class="card-title">Request Setup</div>
          <div class="field">
            <label for="sim-repo">Target Project (from disk)</label>
            <select class="select" id="sim-repo"></select>
          </div>
          <div class="field">
            <label for="sim-cwd">Working Directory (cwd — supports worktrees &amp; subfolders)</label>
            <input class="input mono" id="sim-cwd" placeholder="/Users/macbook/Documents/..." />
          </div>
          <div class="field">
            <label>Hook Event</label>
            <div class="seg" id="sim-event-seg">
              <button type="button" data-ev="prompt" class="active">Prompt</button>
              <button type="button" data-ev="subagent">Subagent</button>
              <button type="button" data-ev="bash">Bash</button>
              <button type="button" data-ev="file">File</button>
              <button type="button" data-ev="stop">Stop</button>
            </div>
          </div>

          <div id="sim-box-prompt" class="field">
            <label for="sim-prompt">User Prompt / Subagent Brief</label>
            <textarea class="textarea" id="sim-prompt" placeholder="Ketik prompt yang mau diuji..."></textarea>
          </div>
          <div id="sim-box-bash" class="field" style="display:none">
            <label for="sim-cmd">Bash Command</label>
            <input class="input mono" id="sim-cmd" placeholder="git reset --hard HEAD~1" />
          </div>
          <div id="sim-box-file" style="display:none">
            <div class="field">
              <label for="sim-tool">File Tool</label>
              <select class="select" id="sim-tool">
                <option value="Edit">Edit</option>
                <option value="Write">Write</option>
                <option value="Read">Read</option>
              </select>
            </div>
            <div class="field">
              <label for="sim-filepath">File Path</label>
              <input class="input mono" id="sim-filepath" placeholder="/path/to/file.ts" />
            </div>
            <div class="field">
              <label for="sim-code">Added / Written Code (optional)</label>
              <textarea class="textarea mono" id="sim-code" placeholder="const x = ..."></textarea>
            </div>
          </div>
          <div id="sim-box-stop" class="field" style="display:none">
            <label for="sim-reply">Assistant Draft Reply</label>
            <textarea class="textarea" id="sim-reply" placeholder="Paste final reply to test Stop rules..."></textarea>
          </div>

          <div id="sim-prompt-opts" class="row wrap" style="margin-bottom:12px">
            <label class="row" style="font-size:12px;color:var(--text-2);cursor:pointer"><input type="checkbox" id="sim-semantic" checked /> Live batasd semantic</label>
            <label class="row" style="font-size:12px;color:var(--text-2);cursor:pointer"><input type="checkbox" id="sim-followup" /> Follow-up turn (skip 1st-prompt cue)</label>
          </div>

          <button class="btn btn-primary" id="btn-run-sim" style="width:100%;justify-content:center">Run Simulation</button>
        </div>

        <div>
          <div id="sim-err" class="err-banner" style="display:none"></div>
          <div class="kpi-row">
            <div class="kpi">
              <div class="kpi-label">Detected Repo</div>
              <div class="kpi-val" id="kpi-repo" style="font-size:14px;word-break:break-word">—</div>
              <div class="kpi-sub mono" id="kpi-scopes">—</div>
            </div>
            <div class="kpi">
              <div class="kpi-label">Memory Isolation</div>
              <div class="kpi-val" id="kpi-scope-mem">—</div>
              <div class="kpi-sub" id="kpi-scope-wall">Run a simulation</div>
            </div>
            <div class="kpi">
              <div class="kpi-label">Context Injected</div>
              <div class="kpi-val" id="kpi-bytes">—</div>
              <div class="meter"><div class="meter-fill ok" id="kpi-meter" style="width:0%"></div></div>
            </div>
            <div class="kpi">
              <div class="kpi-label">Fired / Latency</div>
              <div class="kpi-val" id="kpi-fired">—</div>
              <div class="kpi-sub mono" id="kpi-ms">—</div>
            </div>
          </div>

          <div class="card" style="margin-bottom:14px">
            <div class="card-title">
              <span>Fired Items</span>
              <span class="muted-txt" id="sim-fired-hint">Nothing run yet</span>
            </div>
            <div id="sim-fired-list"><div class="empty">Pick a preset or enter a prompt on the left, then click <b>Run Simulation</b>.</div></div>
          </div>

          <div class="card">
            <div class="between" style="margin-bottom:10px;flex-wrap:wrap">
              <div class="seg" id="sim-out-tabs">
                <button type="button" data-tab="injected" class="active">Injected Context</button>
                <button type="button" data-tab="agy">Antigravity JSON</button>
                <button type="button" data-tab="claude">Claude JSON</button>
                <button type="button" data-tab="vectors">batasd Strict vs Recall</button>
              </div>
              <button class="btn btn-xs" id="btn-copy-out">Copy</button>
            </div>
            <div id="sim-out-body"><div class="empty">Simulation output will appear here.</div></div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. PROJECTS & SCOPE -->
    <section class="view" id="view-projects">
      <div class="page-head">
        <div>
          <h1 class="page-title">Projects &amp; Memory Scope Matrix</h1>
          <p class="page-desc">See exactly which memories belong to each repo, which cross-project memories are bound via <code>repos:</code>, and how many foreign memories are walled off.</p>
        </div>
        <button class="btn" id="btn-refresh-projects">Refresh</button>
      </div>
      <div class="toolbar">
        <input class="input" id="proj-search" placeholder="Filter repo name..." style="max-width:260px" />
        <div class="seg" id="proj-seg">
          <button type="button" data-seg="" class="active">All</button>
          <button type="button" data-seg="Brighty">Brighty</button>
          <button type="button" data-seg="Personal">Personal</button>
        </div>
        <span class="muted-txt" id="proj-summary"></span>
      </div>
      <div class="grid-proj">
        <div class="table-wrap" style="max-height:74vh;overflow-y:auto">
          <table>
            <thead><tr><th>Repo</th><th>Own</th><th>Bound</th><th>Rules</th><th>Walled</th></tr></thead>
            <tbody id="proj-tbody"><tr><td colspan="5" class="muted-txt">Loading…</td></tr></tbody>
          </table>
        </div>
        <div class="card" id="proj-detail">
          <div class="empty">Select any repo on the left to inspect its allowed memories, bound cross-project decisions, and rules.</div>
        </div>
      </div>
    </section>

    <!-- 3. MEMORIES & RULES EXPLORER -->
    <section class="view" id="view-explorer">
      <div class="page-head">
        <div>
          <h1 class="page-title">Memories &amp; Rules Explorer</h1>
          <p class="page-desc">Browse or run live semantic search across the full corpus, inspect triggers/neighbours, edit <code>repos:</code> bindings, or mute noisy entries.</p>
        </div>
      </div>
      <div class="toolbar">
        <input class="input" id="exp-q" placeholder="Search id, title, trigger, body, or semantic meaning..." style="flex:1;min-width:240px" />
        <div class="seg" id="exp-mode">
          <button type="button" data-mode="local" class="active">Local Filter</button>
          <button type="button" data-mode="semantic">Semantic (batasd)</button>
        </div>
        <select class="select" id="exp-kind" style="width:150px">
          <option value="">All kinds</option>
          <option value="memory" selected>memory</option>
          <option value="rule">rule</option>
          <option value="project-rule">project-rule</option>
          <option value="context">context</option>
          <option value="reference">reference</option>
          <option value="progress">progress</option>
          <option value="changelog">changelog</option>
        </select>
        <input class="input" id="exp-scope" placeholder="Scope / repo filter" style="width:180px" />
        <button class="btn btn-primary" id="btn-exp-search">Search</button>
      </div>
      <div id="exp-err" class="err-banner" style="display:none"></div>
      <div class="muted-txt" id="exp-meta" style="margin-bottom:8px"></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>ID &amp; Title</th><th>Kind / Scope</th><th>Bindings &amp; Triggers</th><th>Status</th></tr></thead>
          <tbody id="exp-tbody"><tr><td colspan="4" class="muted-txt">Loading…</td></tr></tbody>
        </table>
      </div>
    </section>

    <!-- 4. LIVE ACTIVITY LOG -->
    <section class="view" id="view-logs">
      <div class="page-head">
        <div>
          <h1 class="page-title">Live Hook Activity Log</h1>
          <p class="page-desc">Real invocations from <code>~/.batas/hook.log.jsonl</code> across Antigravity, Claude Code, and Cursor.</p>
        </div>
        <div class="row">
          <button class="btn" id="btn-logs-auto">Auto-refresh: Off</button>
          <button class="btn btn-primary" id="btn-logs-refresh">Refresh</button>
        </div>
      </div>
      <div class="kpi-row" id="log-kpis">
        <div class="kpi"><div class="kpi-label">Calls</div><div class="kpi-val" id="lk-total">–</div></div>
        <div class="kpi"><div class="kpi-label">With Injection</div><div class="kpi-val" id="lk-fired">–</div></div>
        <div class="kpi"><div class="kpi-label">Latency p50 / p95</div><div class="kpi-val" id="lk-ms">–</div></div>
        <div class="kpi"><div class="kpi-label">Avg Injected / Errors</div><div class="kpi-val" id="lk-bytes">–</div></div>
      </div>
      <div class="toolbar">
        <select class="select" id="log-hours" style="width:110px">
          <option value="1">Last 1h</option>
          <option value="24" selected>Last 24h</option>
          <option value="72">Last 72h</option>
          <option value="168">Last 7d</option>
        </select>
        <select class="select" id="log-client" style="width:130px">
          <option value="">All clients</option>
          <option value="antigravity">antigravity</option>
          <option value="claude">claude</option>
          <option value="cursor">cursor</option>
        </select>
        <select class="select" id="log-event" style="width:165px">
          <option value="">All events</option>
          <option value="UserPromptSubmit">UserPromptSubmit</option>
          <option value="PreToolUse">PreToolUse</option>
          <option value="PostToolUse">PostToolUse</option>
          <option value="PostToolUseFailure">PostToolUseFailure</option>
          <option value="Stop">Stop</option>
        </select>
        <input class="input" id="log-repo" placeholder="Repo filter" style="width:180px" />
        <input class="input" id="log-q" placeholder="Search fired id / session / tool" style="flex:1;min-width:180px" />
        <label class="row" style="font-size:12px;color:var(--text-2);cursor:pointer"><input type="checkbox" id="log-fired-only" checked /> Fired only</label>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Time</th><th>Client / Event</th><th>Repo</th><th>Fired IDs</th><th>Bytes / ms</th></tr></thead>
          <tbody id="log-tbody"><tr><td colspan="5" class="muted-txt">Loading…</td></tr></tbody>
        </table>
      </div>
    </section>

    <!-- 5. MUTES & HEALTH -->
    <section class="view" id="view-health">
      <div class="page-head">
        <div>
          <h1 class="page-title">Mutes, Feedback &amp; System Health</h1>
          <p class="page-desc">Manage permanent mutes (<code>muted.json</code>), inspect <code>batas nyasar</code> reports, check live limits, and trigger <code>batasd</code> vector sync.</p>
        </div>
        <div class="row">
          <button class="btn" id="btn-sync-batasd">Sync batasd now</button>
          <button class="btn btn-primary" id="btn-refresh-health">Refresh</button>
        </div>
      </div>
      <div class="grid-2" style="margin-bottom:14px">
        <div class="card">
          <div class="card-title">Daemons &amp; Corpus</div>
          <div id="health-daemons" class="muted-txt">Loading…</div>
        </div>
        <div class="card">
          <div class="card-title">Active Injection &amp; Semantic Limits</div>
          <div id="health-limits" class="muted-txt">Loading…</div>
        </div>
      </div>
      <div class="grid-2">
        <div class="card">
          <div class="card-title">Permanent Mutes</div>
          <div class="toolbar">
            <input class="input mono" id="mute-add-id" placeholder="e.g. cue:repo:cc-toriq or memory:..." style="flex:1" />
            <input class="input" id="mute-add-reason" placeholder="Reason" style="width:160px" />
            <button class="btn btn-primary" id="btn-mute-add">Mute</button>
          </div>
          <div id="mutes-list"><div class="empty">No permanently muted IDs.</div></div>
        </div>
        <div class="card">
          <div class="card-title">Recent "batas nyasar" Feedback</div>
          <div id="feedback-list"><div class="empty">No feedback reports recorded.</div></div>
        </div>
      </div>
    </section>
  </main>
</div>

<!-- ENTRY INSPECTOR MODAL -->
<div class="modal-backdrop" id="entry-modal" role="dialog" aria-modal="true">
  <div class="modal">
    <div class="modal-head">
      <div style="min-width:0">
        <div class="mono" id="modal-id" style="font-size:12px;color:var(--accent);word-break:break-all"></div>
        <div id="modal-title" style="font-weight:650;font-size:14.5px;margin-top:2px"></div>
      </div>
      <button class="btn btn-xs" id="btn-close-modal">Close (Esc)</button>
    </div>
    <div class="modal-body" id="modal-body"></div>
  </div>
</div>

<div class="toast" id="toast"></div>

<script>
const state = {
  view: "sim",
  projects: [],
  selectedProject: null,
  simEvent: "prompt",
  simOutTab: "injected",
  simResult: null,
  expMode: "local",
  projSeg: "",
  logsTimer: null,
};

const PRESETS = [
  {
    label: "TurboEA: terlalu AI (real leak)",
    repo: "module-enterprise-architecture-service",
    event: "prompt",
    prompt: "ini perlu diperbaiki, jujur aja masih terlalu AI, gua pengen beneran bagus, nih ambil aja dari sini https://design4users.com/dashboard-design-concepts/",
  },
  {
    label: "TurboEA: mega-bomb 5 repo asing",
    repo: "module-enterprise-architecture-service",
    event: "prompt",
    prompt: "gas aja jangan dibatasi, absen error, dashboard otofiliate karya seni, klipsia canva, kirim wa pakai gowa, balas dm instagram",
  },
  {
    label: "cc-toriq: gas aja / dibatasi",
    repo: "cc-toriq",
    event: "prompt",
    prompt: "iya lah lu gas aja, jadi tolong lu TEST SE ANCUR ANCURNYA, apa yang harus dibatasi",
  },
  {
    label: "Funnel FE: prompt biasa (1-line cue)",
    repo: "module-cco-command-center-service-fe-v2",
    event: "prompt",
    prompt: "rapikan padding tombol di header",
  },
  {
    label: "Funnel FE: SSE & chart (bound)",
    repo: "module-cco-command-center-service-fe-v2",
    event: "prompt",
    prompt: "pasang sse live streaming dan chart buat ceo di funnel",
  },
  {
    label: "Mendadak POS: email terlalu AI (own)",
    repo: "mendadak-pos",
    event: "prompt",
    prompt: "kirim email pemberitahuan ke merchant tapi ini terlalu ai",
  },
  {
    label: "Bash: git reset --hard",
    repo: "batas",
    event: "bash",
    command: "git reset --hard HEAD~1",
  },
];

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 2600);
}

async function api(path, opts) {
  const res = await fetch(path, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || \`HTTP \${res.status}\`);
  return data;
}

function relBadge(rel) {
  if (rel === "own") return '<span class="badge b-own">OWN</span>';
  if (rel === "bound") return '<span class="badge b-bound">BOUND</span>';
  if (rel === "cue") return '<span class="badge b-cue">CUE</span>';
  if (rel === false) return '<span class="badge b-foreign">FOREIGN</span>';
  return '<span class="badge b-rule">RULE</span>';
}

function setView(name) {
  state.view = name;
  $$(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === name));
  $$(".view").forEach((v) => v.classList.toggle("active", v.id === \`view-\${name}\`));
  if (name === "projects") loadProjects();
  if (name === "explorer") loadExplorer();
  if (name === "logs") loadLogs();
  if (name === "health") loadHealth();
}

async function loadOverview() {
  try {
    const o = await api("/api/overview");
    $("#nav-projects").textContent = o.totals.repos;
    $("#nav-entries").textContent = o.totals.memories;
    $("#nav-logs").textContent = o.activity24h.fired;
    $("#nav-mutes").textContent = o.totals.muted;
    $("#dot-mcp").className = "dot ok";
    $("#lbl-mcp").textContent = \`pid \${o.mcp.pid}\`;
    $("#dot-batasd").className = o.batasd.ok ? (o.batasd.syncing ? "dot warn" : "dot ok") : "dot bad";
    $("#lbl-batasd").textContent = o.batasd.ok ? \`\${o.batasd.entries} vec\` : "offline";
    return o;
  } catch {
    $("#dot-mcp").className = "dot bad";
    $("#lbl-mcp").textContent = "err";
    return null;
  }
}

function renderPresets() {
  $("#sim-presets").innerHTML = PRESETS.map((p, i) => \`<button type="button" class="preset" data-preset="\${i}">\${esc(p.label)}</button>\`).join("");
  $$("#sim-presets .preset").forEach((btn) => {
    btn.onclick = () => {
      const p = PRESETS[Number(btn.dataset.preset)];
      const found = state.projects.find((x) => x.name === p.repo);
      if (found) {
        $("#sim-repo").value = found.path;
        $("#sim-cwd").value = found.path;
      }
      setSimEvent(p.event);
      if (p.prompt) $("#sim-prompt").value = p.prompt;
      if (p.command) $("#sim-cmd").value = p.command;
      runSimulation();
    };
  });
}

function setSimEvent(ev) {
  state.simEvent = ev;
  $$("#sim-event-seg button").forEach((b) => b.classList.toggle("active", b.dataset.ev === ev));
  $("#sim-box-prompt").style.display = ev === "prompt" || ev === "subagent" ? "" : "none";
  $("#sim-box-bash").style.display = ev === "bash" ? "" : "none";
  $("#sim-box-file").style.display = ev === "file" ? "" : "none";
  $("#sim-box-stop").style.display = ev === "stop" ? "" : "none";
  $("#sim-prompt-opts").style.display = ev === "prompt" || ev === "subagent" ? "" : "none";
}

async function runSimulation() {
  const errBox = $("#sim-err");
  errBox.style.display = "none";
  const btn = $("#btn-run-sim");
  btn.disabled = true;
  btn.textContent = "Running…";
  try {
    const payload = {
      cwd: $("#sim-cwd").value.trim(),
      event: state.simEvent,
      prompt: $("#sim-prompt").value,
      command: $("#sim-cmd").value,
      toolName: $("#sim-tool").value,
      filePath: $("#sim-filepath").value,
      code: $("#sim-code").value,
      reply: $("#sim-reply").value,
      useSemantic: $("#sim-semantic").checked,
      isFollowUp: $("#sim-followup").checked,
    };
    const r = await api("/api/simulate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    state.simResult = r;
    renderSimResult(r);
  } catch (e) {
    errBox.textContent = e.message;
    errBox.style.display = "block";
  } finally {
    btn.disabled = false;
    btn.textContent = "Run Simulation";
  }
}

function renderSimResult(r) {
  const s = r.scopeInfo;
  $("#kpi-repo").textContent = s.repo || "(non-git dir)";
  $("#kpi-scopes").textContent = \`\${s.scopes.length} scope slug(s)\`;
  $("#kpi-scope-mem").textContent = \`\${s.ownCount} own · \${s.boundCount} bound\`;
  $("#kpi-scope-wall").innerHTML = \`<span style="color:var(--ok);font-weight:600">\${s.excludedCount} foreign walled off</span>\`;
  const pct = Math.min(100, Math.round((r.bytes / r.budgetBytes) * 100));
  $("#kpi-bytes").textContent = \`\${r.bytes.toLocaleString()} B\`;
  const fill = $("#kpi-meter");
  fill.style.width = \`\${pct}%\`;
  fill.className = "meter-fill " + (pct > 60 ? "danger" : pct > 25 ? "warn" : "ok");
  $("#kpi-fired").textContent = \`\${r.fired.length} fired\`;
  $("#kpi-ms").textContent = \`\${r.ms} ms · budget \${Math.round(r.budgetBytes / 1024)} KB\`;

  $("#sim-fired-hint").textContent = r.fired.length ? \`\${r.fired.length} item(s) reached the model\` : "Clean — nothing injected";
  if (!r.fired.length) {
    $("#sim-fired-list").innerHTML = '<div class="empty">Zero memories or rules fired for this input. Output is <code>{}</code>.</div>';
  } else {
    $("#sim-fired-list").innerHTML = r.fired
      .map(
        (f) => \`<div class="list-item between">
          <div style="min-width:0">
            <div class="row wrap">\${relBadge(f.relation)} <button class="id-link" data-open="\${esc(f.id)}">\${esc(f.id)}</button></div>
            <div class="muted-txt" style="margin-top:3px">\${esc(f.title)}</div>
          </div>
          <button class="btn btn-xs btn-danger" data-mute="\${esc(f.id)}">Mute</button>
        </div>\`,
      )
      .join("");
    bindEntryActions($("#sim-fired-list"));
  }
  renderSimOutTab();
}

function renderSimOutTab() {
  const r = state.simResult;
  if (!r) return;
  const tab = state.simOutTab;
  const box = $("#sim-out-body");
  if (tab === "injected") {
    box.innerHTML = r.injectedText
      ? \`<pre class="code">\${esc(r.injectedText)}</pre>\`
      : '<div class="empty">No context injected (<code>{}</code>).</div>';
  } else if (tab === "agy") {
    box.innerHTML = \`<pre class="code">\${esc(JSON.stringify(r.antigravityOutput, null, 2))}</pre>\`;
  } else if (tab === "claude") {
    box.innerHTML = \`<pre class="code">\${esc(JSON.stringify(r.claudeOutput, null, 2))}</pre>\`;
  } else if (tab === "vectors") {
    if (!r.strictHits && !r.recallHits) {
      box.innerHTML = '<div class="empty">Semantic search was skipped or batasd did not answer in time.</div>';
      return;
    }
    const tbl = (title, desc, rows) => \`
      <div style="margin-bottom:14px">
        <div class="between" style="margin-bottom:6px"><strong>\${title}</strong><span class="muted-txt">\${desc}</span></div>
        <div class="table-wrap"><table>
          <thead><tr><th>Relation</th><th>Entry</th><th>Gemma</th><th>Ref</th><th>Gap</th></tr></thead>
          <tbody>\${
            rows && rows.length
              ? rows
                  .map(
                    (h) => \`<tr>
                      <td>\${relBadge(h.relation)}</td>
                      <td><button class="id-link" data-open="\${esc(h.id)}">\${esc(h.id)}</button><div class="muted-txt">\${esc(h.title.slice(0, 110))}</div></td>
                      <td class="mono">\${h.cosG}</td>
                      <td class="mono">\${h.ref ?? "—"}</td>
                      <td class="mono" style="color:\${(h.gap ?? 0) >= 0.045 ? "var(--ok)" : "var(--text-3)"}">\${h.gap ?? "—"}</td>
                    </tr>\`,
                  )
                  .join("")
              : '<tr><td colspan="5" class="muted-txt">No hits</td></tr>'
          }</tbody>
        </table></div>
      </div>\`;
    box.innerHTML =
      tbl("Hook Strict Search (in-scope only)", "What the hook actually sees — foreign memories excluded", r.strictHits) +
      tbl("Unscoped Cross-Project Recall (mcp__batas__recall)", "What on-demand recall sees across all projects", r.recallHits);
    bindEntryActions(box);
  }
}

async function loadProjects() {
  const data = await api("/api/projects");
  state.projects = data.projects;
  const sel = $("#sim-repo");
  if (!sel.options.length) {
    sel.innerHTML = ['<option value="">— Select project —</option>']
      .concat(
        ["Brighty", "Personal"].map((seg) => {
          const items = data.projects.filter((p) => p.segment === seg);
          return \`<optgroup label="\${seg}">\${items.map((p) => \`<option value="\${esc(p.path)}">\${esc(p.name)} (\${p.ownMemories} own, \${p.boundMemories} bound)</option>\`).join("")}</optgroup>\`;
        }),
      )
      .join("");
    const def = data.projects.find((p) => p.name === "module-enterprise-architecture-service") || data.projects[0];
    if (def && !$("#sim-cwd").value) {
      sel.value = def.path;
      $("#sim-cwd").value = def.path;
    }
  }
  renderProjectsTable();
}

function renderProjectsTable() {
  const q = ($("#proj-search").value || "").toLowerCase();
  const rows = state.projects.filter((p) => (!state.projSeg || p.segment === state.projSeg) && (!q || p.name.toLowerCase().includes(q)));
  $("#proj-summary").textContent = \`\${rows.length} repos\`;
  $("#proj-tbody").innerHTML = rows.length
    ? rows
        .map(
          (p) => \`<tr class="clickable \${state.selectedProject === p.name ? "selected" : ""}" data-proj="\${esc(p.name)}">
            <td><div style="font-weight:600">\${esc(p.name)}</div><div class="muted-txt">\${esc(p.segment)}\${p.recentFires24h ? \` · \${p.recentFires24h} fires/24h\` : ""}</div></td>
            <td class="mono">\${p.ownMemories}</td>
            <td class="mono">\${p.boundMemories}</td>
            <td class="mono">\${p.projectRules}</td>
            <td class="mono" style="color:var(--ok)">\${p.excludedMemories}</td>
          </tr>\`,
        )
        .join("")
    : '<tr><td colspan="5" class="muted-txt">No matching repos.</td></tr>';
  $$("#proj-tbody tr[data-proj]").forEach((tr) => {
    tr.onclick = () => selectProject(tr.dataset.proj);
  });
}

async function selectProject(name) {
  state.selectedProject = name;
  renderProjectsTable();
  const box = $("#proj-detail");
  box.innerHTML = '<div class="muted-txt">Loading project scope…</div>';
  try {
    const p = await api(\`/api/projects/\${encodeURIComponent(name)}\`);
    const renderMemList = (items, isBound) =>
      items.length
        ? items
            .map(
              (m) => \`<div class="list-item between">
                <div style="min-width:0">
                  <button class="id-link" data-open="\${esc(m.id)}">\${esc(m.id)}</button>
                  <div style="font-size:12.5px;margin-top:2px">\${esc(m.title)}</div>
                  <div class="row wrap" style="margin-top:4px">
                    \${isBound ? \`<span class="chip">from: \${esc(m.shortScope)}</span>\` : ""}
                    \${m.triggers.slice(0, 5).map((t) => \`<span class="chip">\${esc(t)}</span>\`).join("")}
                  </div>
                </div>
                \${isBound ? \`<button class="btn btn-xs btn-danger" data-unbind="\${esc(m.id)}" data-repo="\${esc(p.name)}">Unbind</button>\` : ""}
              </div>\`,
            )
            .join("")
        : '<div class="empty">None</div>';

    box.innerHTML = \`
      <div class="between" style="margin-bottom:12px;flex-wrap:wrap">
        <div>
          <h2 style="margin:0;font-size:16px">\${esc(p.name)}</h2>
          <div class="mono muted-txt" style="font-size:11.5px;margin-top:2px">\${esc(p.path)}</div>
        </div>
        <button class="btn btn-primary btn-xs" id="btn-test-this-proj">Test in Simulator →</button>
      </div>
      <div class="kpi-row" style="grid-template-columns:repeat(3,1fr)">
        <div class="kpi"><div class="kpi-label">Own Memories</div><div class="kpi-val">\${p.ownMemories.length}</div></div>
        <div class="kpi"><div class="kpi-label">Bound via repos:</div><div class="kpi-val">\${p.boundMemories.length}</div></div>
        <div class="kpi"><div class="kpi-label">Foreign Walled Off</div><div class="kpi-val" style="color:var(--ok)">\${p.excludedMemories}</div></div>
      </div>
      <div class="card-title" style="margin-top:12px">Own Memories (\${p.ownMemories.length})</div>
      \${renderMemList(p.ownMemories, false)}
      <div class="card-title" style="margin-top:14px">Bound Cross-Project Memories (\${p.boundMemories.length})</div>
      \${renderMemList(p.boundMemories, true)}
      <div class="card-title" style="margin-top:14px">Project Rules &amp; Lessons (\${p.projectRules.length})</div>
      \${
        p.projectRules.length
          ? p.projectRules.map((r) => \`<div class="list-item"><button class="id-link" data-open="\${esc(r.id)}">\${esc(r.id)}</button><div class="muted-txt">\${esc(r.title)}</div></div>\`).join("")
          : '<div class="empty">No project rules or docs/lessons indexed.</div>'
      }
    \`;
    $("#btn-test-this-proj").onclick = () => {
      $("#sim-repo").value = p.path;
      $("#sim-cwd").value = p.path;
      setView("sim");
    };
    bindEntryActions(box);
    box.querySelectorAll("button[data-unbind]").forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.dataset.unbind;
        const targetRepo = btn.dataset.repo;
        const entry = await api(\`/api/entry?id=\${encodeURIComponent(id)}\`);
        const nextRepos = (entry.repos || []).filter((r) => r !== targetRepo);
        await api("/api/memory/repos", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ id, repos: nextRepos }),
        });
        toast(\`Unbound \${targetRepo} from \${id.split("/").pop()}\`);
        await loadProjects();
        await selectProject(name);
      };
    });
  } catch (e) {
    box.innerHTML = \`<div class="err-banner">\${esc(e.message)}</div>\`;
  }
}

async function loadExplorer() {
  const errBox = $("#exp-err");
  errBox.style.display = "none";
  const q = $("#exp-q").value.trim();
  const kind = $("#exp-kind").value;
  const scope = $("#exp-scope").value.trim();
  const params = new URLSearchParams({ mode: state.expMode, limit: "40" });
  if (q) params.set("q", q);
  if (kind) params.set("kind", kind);
  if (scope) params.set("scope", scope);
  $("#exp-tbody").innerHTML = '<tr><td colspan="4" class="muted-txt">Searching…</td></tr>';
  try {
    const data = await api(\`/api/entries?\${params}\`);
    $("#exp-meta").textContent = \`Showing \${data.items.length} of \${data.total} (\${data.mode} mode)\`;
    $("#exp-tbody").innerHTML = data.items.length
      ? data.items
          .map(
            (e) => \`<tr class="clickable" data-open="\${esc(e.id)}">
              <td>
                <div class="mono" style="color:var(--accent);font-size:12px;word-break:break-all">\${esc(e.id)}</div>
                <div style="margin-top:2px">\${esc(e.title)}</div>
              </td>
              <td><span class="badge b-rule">\${esc(e.kind)}</span><div class="muted-txt mono" style="margin-top:3px">\${esc(e.shortScope)}</div></td>
              <td>
                \${e.repos.length ? \`<div class="row wrap" style="margin-bottom:3px">\${e.repos.map((r) => \`<span class="badge b-bound">repos:\${esc(r)}</span>\`).join("")}</div>\` : ""}
                <div class="row wrap">\${e.triggers.slice(0, 4).map((t) => \`<span class="chip">\${esc(t)}</span>\`).join("")}</div>
              </td>
              <td>
                \${e.muted ? '<span class="badge b-muted">MUTED</span>' : '<span class="badge b-own">ACTIVE</span>'}
                \${e.cosG !== undefined ? \`<div class="mono muted-txt" style="margin-top:3px">g=\${e.cosG}</div>\` : ""}
              </td>
            </tr>\`,
          )
          .join("")
      : '<tr><td colspan="4" class="muted-txt">No entries matched.</td></tr>';
    $$("#exp-tbody tr[data-open]").forEach((tr) => {
      tr.onclick = () => openEntryModal(tr.dataset.open);
    });
  } catch (e) {
    errBox.textContent = e.message;
    errBox.style.display = "block";
    $("#exp-tbody").innerHTML = "";
  }
}

async function loadLogs() {
  const params = new URLSearchParams({
    hours: $("#log-hours").value,
    limit: "200",
  });
  if ($("#log-client").value) params.set("client", $("#log-client").value);
  if ($("#log-event").value) params.set("event", $("#log-event").value);
  if ($("#log-repo").value.trim()) params.set("repo", $("#log-repo").value.trim());
  if ($("#log-q").value.trim()) params.set("q", $("#log-q").value.trim());
  if ($("#log-fired-only").checked) params.set("firedOnly", "1");

  const data = await api(\`/api/logs?\${params}\`);
  $("#lk-total").textContent = data.total;
  $("#lk-fired").textContent = data.summary.fired;
  $("#lk-ms").textContent = \`\${data.summary.p50Ms} / \${data.summary.p95Ms} ms\`;
  $("#lk-bytes").textContent = \`\${data.summary.avgFiredBytes.toLocaleString()} B · \${data.summary.errors} err\`;

  $("#log-tbody").innerHTML = data.rows.length
    ? data.rows
        .map((r) => {
          const t = new Date(r.ts).toLocaleTimeString("en-GB", { hour12: false });
          const badges = r.fired.length
            ? r.fired
                .map((id) => {
                  const short = id.startsWith("memory:") ? id.split("/").pop() : id;
                  const cls = id.startsWith("cue:") ? "b-cue" : id.startsWith("memory:") ? "b-own" : "b-rule";
                  return \`<button class="badge \${cls}" style="cursor:pointer;margin:0 4px 4px 0" data-open="\${esc(id)}" title="\${esc(id)}">\${esc(short)}</button>\`;
                })
                .join("")
            : '<span class="muted-txt">—</span>';
          return \`<tr>
            <td class="mono muted-txt" style="white-space:nowrap">\${esc(t)}</td>
            <td><span class="badge b-rule">\${esc(r.client)}</span> <span class="mono" style="font-size:11.5px">\${esc(r.event || "")}\${r.tool ? \`/\${esc(r.tool)}\` : ""}</span></td>
            <td class="mono" style="font-size:11.5px">\${esc(r.repoName || "—")}</td>
            <td>\${badges}\${r.error ? \`<div style="color:var(--danger);font-size:11.5px">\${esc(r.error)}</div>\` : ""}</td>
            <td class="mono" style="white-space:nowrap">\${r.bytes ? \`\${r.bytes} B\` : "0 B"} · \${r.ms} ms</td>
          </tr>\`;
        })
        .join("")
    : '<tr><td colspan="5" class="muted-txt">No matching hook log rows in this window.</td></tr>';
  bindEntryActions($("#log-tbody"));
}

async function loadHealth() {
  const [ov, mu] = await Promise.all([loadOverview(), api("/api/mutes")]);
  if (ov) {
    $("#health-daemons").innerHTML = \`
      <div class="list-item between"><span>MCP HTTP Server (<code>127.0.0.1</code>)</span><span class="mono">pid \${ov.mcp.pid} · \${ov.mcp.activeSessions} MCP sessions</span></div>
      <div class="list-item between"><span>batasd Vector Daemon</span><span class="mono">\${ov.batasd.ok ? \`pid \${ov.batasd.pid} · \${ov.batasd.entries} vectors · \${ov.batasd.syncing ? "syncing" : "ready"}\` : "offline"}</span></div>
      <div class="list-item">
        <div class="muted-txt" style="margin-bottom:6px">Indexed Corpus (\${ov.totals.entries} total)</div>
        <div class="row wrap">\${ov.stats.map((s) => \`<span class="chip">\${esc(s.kind)}: \${s.n}</span>\`).join("")}</div>
      </div>
    \`;
    const L = ov.limits;
    $("#health-limits").innerHTML = \`
      <div class="table-wrap"><table>
        <tbody>
          <tr><td>maxMemories (full body / prompt)</td><td class="mono">\${L.inject.maxMemories} (cap \${L.inject.memoryChars} chars each)</td></tr>
          <tr><td>maxMoreMemories (listed titles / prompt)</td><td class="mono">\${L.inject.maxMoreMemories}</td></tr>
          <tr><td>maxPromptHints (rule hints / prompt)</td><td class="mono">\${L.inject.maxPromptHints}</td></tr>
          <tr><td>sessionBytes (per-session context cap)</td><td class="mono">\${L.inject.sessionBytes.toLocaleString()} B</td></tr>
          <tr><td>semantic minGap / memoryGap</td><td class="mono">\${L.semantic.minGap} / \${L.semantic.memoryGap}</td></tr>
          <tr><td>latency budget (tool / prompt)</td><td class="mono">\${L.latencyBudgetMs.tool} ms / \${L.latencyBudgetMs.prompt} ms</td></tr>
        </tbody>
      </table></div>
    \`;
  }
  const mEntries = Object.entries(mu.muted || {});
  $("#mutes-list").innerHTML = mEntries.length
    ? mEntries
        .map(
          ([id, reason]) => \`<div class="list-item between">
            <div style="min-width:0"><button class="id-link" data-open="\${esc(id)}">\${esc(id)}</button><div class="muted-txt">\${esc(reason)}</div></div>
            <button class="btn btn-xs" data-unmute="\${esc(id)}">Unmute</button>
          </div>\`,
        )
        .join("")
    : '<div class="empty">No permanently muted IDs.</div>';
  bindEntryActions($("#mutes-list"));
  $$("#mutes-list button[data-unmute]").forEach((b) => {
    b.onclick = async () => {
      await api(\`/api/mute?id=\${encodeURIComponent(b.dataset.unmute)}\`, { method: "DELETE" });
      toast(\`Unmuted \${b.dataset.unmute}\`);
      loadHealth();
    };
  });

  $("#feedback-list").innerHTML = mu.feedback.length
    ? mu.feedback
        .slice(0, 30)
        .map(
          (f) => \`<div class="list-item">
            <div class="between"><span class="mono muted-txt">\${new Date(f.ts).toLocaleString("en-GB", { hour12: false })}</span><span class="badge \${f.permanent ? "b-muted" : "b-warn"}">\${f.permanent ? "PERMANENT" : "SESSION"}</span></div>
            <div class="row wrap" style="margin:6px 0">\${f.ids.map((id) => \`<button class="id-link" data-open="\${esc(id)}">\${esc(id)}</button>\`).join(" · ")}</div>
            <div class="muted-txt">\${esc(f.prompt)}</div>
          </div>\`,
        )
        .join("")
    : '<div class="empty">No "batas nyasar" reports yet.</div>';
  bindEntryActions($("#feedback-list"));
}

async function openEntryModal(id) {
  if (!id || id.startsWith("cue:") || id.startsWith("guard:")) {
    toast(\`\${id} is a runtime hook cue/guard (no stored file).\`);
    return;
  }
  const modal = $("#entry-modal");
  $("#modal-id").textContent = id;
  $("#modal-title").textContent = "Loading…";
  $("#modal-body").innerHTML = '<div class="muted-txt">Loading entry…</div>';
  modal.classList.add("open");
  try {
    const e = await api(\`/api/entry?id=\${encodeURIComponent(id)}\`);
    $("#modal-id").textContent = e.id;
    $("#modal-title").textContent = e.title;
    $("#modal-body").innerHTML = \`
      <div class="between wrap" style="margin-bottom:12px">
        <div class="row wrap">
          <span class="badge b-rule">\${esc(e.kind)}</span>
          <span class="chip">scope: \${esc(e.shortScope)}</span>
          \${e.muted ? \`<span class="badge b-muted">MUTED: \${esc(e.muted)}</span>\` : '<span class="badge b-own">ACTIVE</span>'}
        </div>
        <button class="btn btn-xs \${e.muted ? "" : "btn-danger"}" id="modal-mute-btn">\${e.muted ? "Unmute" : "Mute permanently"}</button>
      </div>
      <div class="mono muted-txt" style="font-size:11.5px;margin-bottom:12px;word-break:break-all">\${esc(e.source)}:\${e.line}</div>
      \${
        e.kind === "memory"
          ? \`<div class="card" style="margin-bottom:12px;background:var(--surface-2)">
              <div class="card-title">Cross-Project Repo Bindings (<code>repos:</code>)</div>
              <div class="row wrap" style="margin-bottom:8px">
                <input class="input mono" id="modal-repos-input" value="\${esc(e.repos.join(", "))}" placeholder="Comma-separated repo names, or empty to isolate to own project only" style="flex:1" />
                <button class="btn btn-primary btn-xs" id="modal-repos-save">Save repos</button>
              </div>
              <div class="muted-txt">Only repos listed here (plus this memory's own project) can receive it automatically in hooks.</div>
            </div>\`
          : ""
      }
      \${e.triggers.length ? \`<div style="margin-bottom:12px"><div class="card-title">Triggers</div><div class="row wrap">\${e.triggers.map((t) => \`<span class="chip">\${esc(t)}</span>\`).join("")}</div></div>\` : ""}
      \${
        e.neighbours && e.neighbours.length
          ? \`<div style="margin-bottom:12px"><div class="card-title">Linked Memories</div><div class="row wrap">\${e.neighbours.map((n) => \`<button class="id-link" data-open="\${esc(n.id)}">\${n.dir === "to" ? "→" : "←"} \${esc(n.id.split("/").pop())}</button>\`).join(" · ")}</div></div>\`
          : ""
      }
      <div class="card-title">Content (\${e.bodyLength} chars)</div>
      <pre class="code">\${esc(e.body)}</pre>
    \`;
    bindEntryActions($("#modal-body"));
    $("#modal-mute-btn").onclick = async () => {
      if (e.muted) {
        await api(\`/api/mute?id=\${encodeURIComponent(e.id)}\`, { method: "DELETE" });
        toast("Unmuted");
      } else {
        await api("/api/mute", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ id: e.id, reason: "muted via batas UI" }),
        });
        toast("Muted permanently");
      }
      openEntryModal(e.id);
      loadOverview();
    };
    const saveBtn = $("#modal-repos-save");
    if (saveBtn) {
      saveBtn.onclick = async () => {
        const repos = $("#modal-repos-input").value.split(",").map((s) => s.trim()).filter(Boolean);
        await api("/api/memory/repos", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ id: e.id, repos }),
        });
        toast("Saved repos & queued batasd sync");
        openEntryModal(e.id);
        loadProjects();
      };
    }
  } catch (err) {
    $("#modal-title").textContent = "Error";
    $("#modal-body").innerHTML = \`<div class="err-banner">\${esc(err.message)}</div>\`;
  }
}

function bindEntryActions(root) {
  root.querySelectorAll("[data-open]").forEach((el) => {
    el.onclick = (ev) => {
      ev.stopPropagation();
      openEntryModal(el.dataset.open);
    };
  });
  root.querySelectorAll("button[data-mute]").forEach((el) => {
    el.onclick = async (ev) => {
      ev.stopPropagation();
      const id = el.dataset.mute;
      await api("/api/mute", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, reason: "muted from simulator" }),
      });
      toast(\`Muted \${id}\`);
      loadOverview();
      if (state.view === "sim") runSimulation();
    };
  });
}

// Event wiring
$$(".nav-btn").forEach((b) => (b.onclick = () => setView(b.dataset.view)));
$$("#sim-event-seg button").forEach((b) => (b.onclick = () => setSimEvent(b.dataset.ev)));
$$("#sim-out-tabs button").forEach((b) => {
  b.onclick = () => {
    state.simOutTab = b.dataset.tab;
    $$("#sim-out-tabs button").forEach((x) => x.classList.toggle("active", x.dataset.tab === b.dataset.tab));
    renderSimOutTab();
  };
});
$("#sim-repo").onchange = () => {
  if ($("#sim-repo").value) $("#sim-cwd").value = $("#sim-repo").value;
};
$("#btn-run-sim").onclick = runSimulation;
$("#btn-sim-reset").onclick = () => {
  $("#sim-prompt").value = "";
  $("#sim-cmd").value = "";
  $("#sim-filepath").value = "";
  $("#sim-code").value = "";
  $("#sim-reply").value = "";
  $("#sim-err").style.display = "none";
};
$("#btn-copy-out").onclick = () => {
  const pre = $("#sim-out-body pre");
  if (!pre) return;
  navigator.clipboard?.writeText(pre.textContent || "");
  toast("Copied to clipboard");
};
$("#proj-search").oninput = renderProjectsTable;
$$("#proj-seg button").forEach((b) => {
  b.onclick = () => {
    state.projSeg = b.dataset.seg;
    $$("#proj-seg button").forEach((x) => x.classList.toggle("active", x.dataset.seg === b.dataset.seg));
    renderProjectsTable();
  };
});
$("#btn-refresh-projects").onclick = loadProjects;
$$("#exp-mode button").forEach((b) => {
  b.onclick = () => {
    state.expMode = b.dataset.mode;
    $$("#exp-mode button").forEach((x) => x.classList.toggle("active", x.dataset.mode === b.dataset.mode));
    loadExplorer();
  };
});
$("#btn-exp-search").onclick = loadExplorer;
$("#exp-q").onkeydown = (e) => e.key === "Enter" && loadExplorer();
$("#exp-kind").onchange = loadExplorer;
$("#exp-scope").onkeydown = (e) => e.key === "Enter" && loadExplorer();

$("#btn-logs-refresh").onclick = loadLogs;
["#log-hours", "#log-client", "#log-event", "#log-fired-only"].forEach((s) => ($(s).onchange = loadLogs));
["#log-repo", "#log-q"].forEach((s) => ($(s).onkeydown = (e) => e.key === "Enter" && loadLogs()));
$("#btn-logs-auto").onclick = () => {
  if (state.logsTimer) {
    clearInterval(state.logsTimer);
    state.logsTimer = null;
    $("#btn-logs-auto").textContent = "Auto-refresh: Off";
  } else {
    loadLogs();
    state.logsTimer = setInterval(() => state.view === "logs" && loadLogs(), 5000);
    $("#btn-logs-auto").textContent = "Auto-refresh: On (5s)";
  }
};

$("#btn-refresh-health").onclick = loadHealth;
$("#btn-sync-batasd").onclick = async () => {
  const b = $("#btn-sync-batasd");
  b.disabled = true;
  b.textContent = "Syncing…";
  try {
    const r = await api("/api/batasd/sync", { method: "POST" });
    toast(\`Synced: \${r.changed ?? 0} changed, \${r.removed ?? 0} removed (\${r.total ?? "?"} total)\`);
    loadHealth();
  } catch (e) {
    toast(\`Sync failed: \${e.message}\`);
  } finally {
    b.disabled = false;
    b.textContent = "Sync batasd now";
  }
};
$("#btn-mute-add").onclick = async () => {
  const id = $("#mute-add-id").value.trim();
  const reason = $("#mute-add-reason").value.trim() || "muted via batas UI";
  if (!id) return toast("Enter an id to mute");
  await api("/api/mute", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id, reason }),
  });
  $("#mute-add-id").value = "";
  $("#mute-add-reason").value = "";
  toast(\`Muted \${id}\`);
  loadHealth();
};

$("#btn-close-modal").onclick = () => $("#entry-modal").classList.remove("open");
$("#entry-modal").onclick = (e) => e.target === $("#entry-modal") && $("#entry-modal").classList.remove("open");
document.addEventListener("keydown", (e) => e.key === "Escape" && $("#entry-modal").classList.remove("open"));

// Boot
renderPresets();
Promise.all([loadOverview(), loadProjects()]);
</script>
</body>
</html>`;
}
