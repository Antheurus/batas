export function uiHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>batas — Guardrail Workbench</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
<style>
  :root {
    --bg: #f7f8fa;
    --surface: #ffffff;
    --surface-subtle: #f3f5f8;
    --surface-hover: #f9fafb;
    --border: #eaecf0;
    --border-strong: #d0d5dd;
    --ink: #101828;
    --ink-2: #344054;
    --ink-3: #667085;
    --ink-4: #98a2b3;
    --obsidian: #101828;
    --obsidian-hover: #1d2939;
    --accent: #2563eb;
    --accent-soft: #eff6ff;
    --ok: #067647;
    --ok-dot: #17b26a;
    --ok-soft: #ecfdf3;
    --ok-border: #abefc6;
    --warn: #b54708;
    --warn-dot: #f79009;
    --warn-soft: #fffaeb;
    --warn-border: #fedf89;
    --danger: #b42318;
    --danger-dot: #f04438;
    --danger-soft: #fef3f2;
    --danger-border: #fecdca;
    --sans: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    --mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
    --r-card: 16px;
    --r-ctrl: 8px;
    --r-sm: 6px;
    --shadow-card: 0 1px 2px rgba(16, 24, 40, 0.04);
    --shadow-float: 0 12px 32px rgba(16, 24, 40, 0.14);
  }

  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0; min-height: 100%;
    background: var(--bg); color: var(--ink);
    font-family: var(--sans); font-size: 13.5px; line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }
  button, input, select, textarea { font: inherit; color: inherit; }
  button { cursor: pointer; }
  .num { font-variant-numeric: tabular-nums; }
  .mono { font-family: var(--mono); }

  /* TOP BAR */
  .topbar {
    position: sticky; top: 0; z-index: 30;
    background: rgba(255, 255, 255, 0.92);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--border);
  }
  .topbar-inner {
    max-width: 1380px; margin: 0 auto; padding: 0 28px;
    height: 64px; display: flex; align-items: center; justify-content: space-between; gap: 20px;
  }
  .topbar-left { display: flex; align-items: center; gap: 24px; min-width: 0; }
  .brand {
    display: inline-flex; align-items: center; gap: 10px;
    text-decoration: none; color: var(--ink); font-weight: 700; font-size: 15.5px; letter-spacing: -0.02em;
    border: 0; background: transparent; padding: 0;
  }
  .brand-mark {
    width: 32px; height: 32px; border-radius: 9px;
    display: inline-flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .brand-mark svg { width: 32px; height: 32px; display: block; }
  .topnav { display: flex; align-items: center; gap: 4px; }
  .nav-btn {
    border: 0; background: transparent; color: var(--ink-2);
    padding: 7px 10px; border-radius: var(--r-ctrl);
    font-size: 13px; font-weight: 500;
    display: inline-flex; align-items: center; gap: 6px;
    white-space: nowrap;
    transition: background 0.12s, color 0.12s;
  }
  .nav-btn:hover { background: var(--surface-subtle); color: var(--ink); }
  .nav-btn.active { background: var(--obsidian); color: #fff; }
  .nav-count {
    font-family: var(--mono); font-size: 11px; font-weight: 500;
    color: var(--ink-3); background: var(--surface-subtle);
    padding: 1px 6px; border-radius: 99px;
  }
  .nav-btn.active .nav-count { background: rgba(255,255,255,0.16); color: #e4e7ec; }

  .topbar-right { display: flex; align-items: center; gap: 10px; }
  .status-pill {
    display: inline-flex; align-items: center; gap: 6px;
    border: 1px solid var(--border); background: #fff;
    padding: 5px 10px; border-radius: var(--r-ctrl);
    font-size: 12px; font-weight: 500; color: var(--ink-2);
  }
  .status-pill:hover { border-color: var(--border-strong); background: var(--surface-hover); }
  .dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; flex-shrink: 0; }
  .dot.ok { background: var(--ok-dot); }
  .dot.warn { background: var(--warn-dot); }
  .dot.bad { background: var(--danger-dot); }

  /* SHELL */
  .container { max-width: 1380px; margin: 0 auto; padding: 26px 28px 56px; }
  .view { display: none; }
  .view.active { display: block; }

  .page-head {
    display: flex; align-items: flex-end; justify-content: space-between; gap: 16px;
    margin-bottom: 22px; flex-wrap: wrap;
  }
  .page-title-row { display: flex; align-items: baseline; gap: 10px; }
  .page-title { margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.025em; color: var(--ink); }
  .page-count { font-size: 13px; font-weight: 500; color: var(--ink-3); font-variant-numeric: tabular-nums; }
  .page-desc { margin: 4px 0 0; font-size: 13px; color: var(--ink-3); }

  /* BUTTONS & CONTROLS */
  .btn {
    border: 1px solid var(--border-strong); background: #fff; color: var(--ink-2);
    padding: 8px 13px; border-radius: var(--r-ctrl);
    font-size: 13px; font-weight: 600;
    display: inline-flex; align-items: center; gap: 7px;
    transition: background 0.12s, border-color 0.12s, transform 0.08s;
    white-space: nowrap;
  }
  .btn:hover { background: var(--surface-hover); border-color: #98a2b3; color: var(--ink); }
  .btn:active { transform: translateY(0.5px); }
  .btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .btn-primary { background: var(--obsidian); border-color: var(--obsidian); color: #fff; }
  .btn-primary:hover { background: var(--obsidian-hover); border-color: var(--obsidian-hover); color: #fff; }
  .btn-danger { border-color: var(--danger-border); color: var(--danger); background: #fff; }
  .btn-danger:hover { background: var(--danger-soft); border-color: #fda29b; }
  .btn-sm { padding: 5px 10px; font-size: 12px; border-radius: 7px; }
  .btn-xs { padding: 3px 8px; font-size: 11.5px; border-radius: 6px; }

  .seg {
    display: inline-flex; background: var(--surface-subtle);
    border: 1px solid var(--border); border-radius: var(--r-ctrl);
    padding: 3px; gap: 2px;
  }
  .seg button {
    border: 0; background: transparent; color: var(--ink-3);
    padding: 5px 11px; border-radius: 6px;
    font-size: 12.5px; font-weight: 600;
    transition: background 0.12s, color 0.12s;
  }
  .seg button:hover { color: var(--ink); }
  .seg button.active {
    background: var(--obsidian); color: #fff;
    box-shadow: 0 1px 2px rgba(16,24,40,0.12);
  }
  .seg.light button.active {
    background: #fff; color: var(--ink);
    box-shadow: 0 1px 3px rgba(16,24,40,0.08);
  }

  .input, .select, .textarea {
    width: 100%; border: 1px solid var(--border-strong); border-radius: var(--r-ctrl);
    padding: 8px 11px; background: #fff; font-size: 13px; color: var(--ink);
    transition: border-color 0.12s, box-shadow 0.12s;
  }
  .input::placeholder, .textarea::placeholder { color: var(--ink-4); }
  .input:focus, .select:focus, .textarea:focus {
    outline: none; border-color: var(--obsidian);
    box-shadow: 0 0 0 3px rgba(16,24,40,0.08);
  }
  .textarea { min-height: 98px; resize: vertical; line-height: 1.5; }
  .field { margin-bottom: 14px; }
  .field label { display: block; font-size: 12px; font-weight: 600; color: var(--ink-2); margin-bottom: 5px; }

  /* CARDS & GRIDS */
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--r-card);
    padding: 20px 22px;
    box-shadow: var(--shadow-card);
  }
  .card-head {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    margin-bottom: 14px; flex-wrap: wrap;
  }
  .card-title { margin: 0; font-size: 14.5px; font-weight: 600; letter-spacing: -0.01em; color: var(--ink); }
  .card-sub { margin: 2px 0 0; font-size: 12px; color: var(--ink-3); }

  /* 3 ASYMMETRIC STAT CARDS (Jordan Hughes style) */
  .stat-grid { display: grid; grid-template-columns: 1.25fr 1fr 1fr; gap: 16px; margin-bottom: 18px; }
  .stat-card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--r-card); padding: 18px 20px;
    box-shadow: var(--shadow-card);
    display: flex; flex-direction: column; justify-content: space-between; gap: 10px;
  }
  .stat-card.lead {
    background: linear-gradient(180deg, #ffffff 0%, #fbfcfe 100%);
    border-color: var(--border-strong);
  }
  .stat-label { font-size: 12.5px; font-weight: 500; color: var(--ink-3); display: flex; align-items: center; justify-content: space-between; }
  .stat-main { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
  .stat-value { font-size: 32px; font-weight: 700; letter-spacing: -0.03em; line-height: 1.1; font-variant-numeric: tabular-nums; color: var(--ink); }
  .stat-foot { font-size: 12px; color: var(--ink-3); display: flex; align-items: center; gap: 8px; }

  .bento-main { display: grid; grid-template-columns: 1.75fr 1fr; gap: 16px; margin-bottom: 18px; align-items: stretch; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .grid-sim { display: grid; grid-template-columns: 420px 1fr; gap: 18px; align-items: start; }

  /* PILLS & BADGES */
  .pill {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 2px 9px; border-radius: 99px;
    font-size: 11.5px; font-weight: 600;
    border: 1px solid var(--border); background: #fff; color: var(--ink-2);
    white-space: nowrap;
  }
  .pill-ok { background: var(--ok-soft); border-color: var(--ok-border); color: var(--ok); }
  .pill-warn { background: var(--warn-soft); border-color: var(--warn-border); color: var(--warn); }
  .pill-danger { background: var(--danger-soft); border-color: var(--danger-border); color: var(--danger); }
  .pill-cue { background: var(--accent-soft); border-color: #bfdbfe; color: #1d4ed8; }
  .pill-neutral { background: var(--surface-subtle); border-color: var(--border); color: var(--ink-2); }
  .pill-dark { background: var(--obsidian); border-color: var(--obsidian); color: #fff; }

  /* CHARTS */
  .chart-wrap { position: relative; width: 100%; height: 220px; }
  .chart-svg { width: 100%; height: 100%; display: block; overflow: visible; }
  .chart-tooltip {
    position: absolute; pointer-events: none;
    background: var(--obsidian); color: #fff;
    padding: 7px 11px; border-radius: 8px;
    font-size: 11.5px; line-height: 1.45;
    box-shadow: var(--shadow-float);
    opacity: 0; transform: translate(-50%, -100%);
    transition: opacity 0.1s;
    white-space: nowrap; z-index: 10;
  }
  .chart-tooltip.show { opacity: 1; }

  .gauge-wrap { display: flex; flex-direction: column; align-items: center; padding: 6px 0 12px; border-bottom: 1px solid var(--border); margin-bottom: 14px; }
  .gauge-val { font-size: 24px; font-weight: 700; letter-spacing: -0.025em; margin-top: -18px; font-variant-numeric: tabular-nums; }
  .gauge-sub { font-size: 12px; color: var(--ink-3); margin-top: 2px; }

  .barcode { display: flex; gap: 3px; height: 28px; align-items: stretch; margin: 10px 0 12px; }
  .barcode-tick { flex: 1; border-radius: 2px; min-width: 2px; transition: opacity 0.12s; }
  .legend-row { display: flex; align-items: center; justify-content: space-between; font-size: 12.5px; padding: 5px 6px; border-radius: 6px; }
  .legend-row.clickable:hover { background: var(--surface-subtle); cursor: pointer; }
  .legend-dot { width: 8px; height: 8px; border-radius: 3px; display: inline-block; margin-right: 8px; }

  /* TABLES (Jordan Hughes precision) */
  .toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; flex-wrap: wrap; }
  .toolbar-group { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .search-box { position: relative; min-width: 220px; }
  .search-box svg { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: var(--ink-4); pointer-events: none; }
  .search-box input { padding-left: 32px; }

  .table-wrap { overflow-x: auto; border: 1px solid var(--border); border-radius: 12px; background: #fff; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th {
    text-align: left; font-size: 11.5px; font-weight: 600; color: var(--ink-3);
    background: var(--surface-subtle); padding: 10px 14px;
    border-bottom: 1px solid var(--border); white-space: nowrap;
  }
  th.r, td.r { text-align: right; }
  td { padding: 11px 14px; border-bottom: 1px solid #f2f4f7; vertical-align: middle; }
  tr:last-child td { border-bottom: 0; }
  tr.clickable:hover td { background: var(--surface-hover); cursor: pointer; }
  .mini-bar { display: inline-flex; align-items: center; gap: 8px; min-width: 128px; }
  .mini-track { flex: 1; height: 6px; background: #eaecf0; border-radius: 99px; overflow: hidden; }
  .mini-fill { height: 100%; background: var(--obsidian); border-radius: 99px; }
  .mini-fill.ok { background: var(--ok-dot); }
  .mini-fill.warn { background: var(--warn-dot); }

  /* PRESETS & CODE */
  .presets { display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 16px; }
  .preset {
    border: 1px solid var(--border); background: #fff; color: var(--ink-2);
    padding: 6px 11px; border-radius: var(--r-ctrl);
    font-size: 12px; font-weight: 500;
    transition: all 0.12s;
  }
  .preset:hover { border-color: var(--obsidian); color: var(--ink); }
  .preset.active { background: var(--obsidian); border-color: var(--obsidian); color: #fff; }

  pre.code {
    margin: 0; background: #0d1117; color: #e6edf3;
    padding: 16px 18px; border-radius: 10px;
    font-family: var(--mono); font-size: 12px; line-height: 1.6;
    overflow-x: auto; white-space: pre-wrap; word-break: break-word;
    max-height: 460px; overflow-y: auto;
    border: 1px solid #1f2937;
  }
  .empty {
    padding: 28px 18px; text-align: center; color: var(--ink-3); font-size: 13px;
    border: 1px dashed var(--border-strong); border-radius: 10px; background: var(--surface-subtle);
  }
  .err-banner {
    background: var(--danger-soft); border: 1px solid var(--danger-border); color: var(--danger);
    padding: 10px 14px; border-radius: 10px; font-size: 12.5px; margin-bottom: 14px;
  }

  .list-row {
    padding: 11px 13px; border: 1px solid var(--border); border-radius: 10px;
    margin-bottom: 8px; background: #fff;
    display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
  }
  .list-row:last-child { margin-bottom: 0; }
  .id-link {
    border: 0; background: transparent; padding: 0;
    font-family: var(--mono); font-size: 12px; font-weight: 500;
    color: var(--ink); text-align: left; word-break: break-all;
  }
  .id-link:hover { color: var(--accent); text-decoration: underline; }
  .chip {
    display: inline-flex; align-items: center; gap: 5px;
    background: var(--surface-subtle); border: 1px solid var(--border);
    color: var(--ink-2); border-radius: 6px;
    padding: 2px 7px; font-size: 11px; font-family: var(--mono);
  }
  .chip-x { border: 0; background: transparent; padding: 0 2px; color: var(--ink-3); font-weight: 700; }
  .chip-x:hover { color: var(--danger); }

  /* SLIDE-OVER DRAWER (house-defaults: detail views over list) */
  .drawer-backdrop {
    position: fixed; inset: 0; background: rgba(16, 24, 40, 0.36);
    backdrop-filter: blur(2px);
    display: none; justify-content: flex-end; z-index: 50;
  }
  .drawer-backdrop.open { display: flex; }
  .drawer {
    width: min(680px, 94vw); height: 100vh; background: #fff;
    border-left: 1px solid var(--border);
    box-shadow: -12px 0 40px rgba(16, 24, 40, 0.14);
    display: flex; flex-direction: column;
  }
  .drawer-head {
    padding: 18px 22px; border-bottom: 1px solid var(--border);
    display: flex; align-items: flex-start; justify-content: space-between; gap: 14px;
  }
  .drawer-body { padding: 20px 22px; overflow-y: auto; flex: 1; }

  .toast {
    position: fixed; bottom: 20px; right: 20px;
    background: #fff; color: var(--ink);
    border: 1px solid var(--border-strong);
    padding: 10px 15px; border-radius: 10px;
    font-size: 12.5px; font-weight: 500;
    box-shadow: var(--shadow-float);
    display: none; align-items: center; gap: 8px; z-index: 60;
  }
  .toast.show { display: inline-flex; }

  .row { display: flex; align-items: center; gap: 8px; }
  .between { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  .wrap { flex-wrap: wrap; }
  .muted { color: var(--ink-3); font-size: 12px; }

  @media (max-width: 1060px) {
    .topbar-inner { padding: 0 16px; height: auto; padding-top: 10px; padding-bottom: 10px; flex-wrap: wrap; }
    .container { padding: 18px 16px 40px; }
    .stat-grid, .bento-main, .grid-2, .grid-sim { grid-template-columns: 1fr; }
  }
</style>
</head>
<body>

<header class="topbar">
  <div class="topbar-inner">
    <div class="topbar-left">
      <button class="brand" id="brand-home" type="button">
        <span class="brand-mark">
          <svg viewBox="0 0 128 128" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="bm-tile" x1="0" y1="0" x2="128" y2="128" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#171A1F" />
                <stop offset="100%" stop-color="#0B0D10" />
              </linearGradient>
              <linearGradient id="bm-spark" x1="42" y1="42" x2="86" y2="86" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#34F59E" />
                <stop offset="100%" stop-color="#16C775" />
              </linearGradient>
            </defs>
            <rect x="2" y="2" width="124" height="124" rx="30" fill="url(#bm-tile)" />
            <path d="M52 25 H38 C28.6 25 22 31.6 22 41 V87 C22 96.4 28.6 103 38 103 H52 C55.9 103 59 99.9 59 96 C59 92.1 55.9 89 52 89 H41 C37.7 89 36 87.3 36 84 V44 C36 40.7 37.7 39 41 39 H52 C55.9 39 59 35.9 59 32 C59 28.1 55.9 25 52 25 Z" fill="#FFFFFF" />
            <path d="M76 25 H90 C99.4 25 106 31.6 106 41 V87 C106 96.4 99.4 103 90 103 H76 C72.1 103 69 99.9 69 96 C69 92.1 72.1 89 76 89 H87 C90.3 89 92 87.3 92 84 V44 C92 40.7 90.3 39 87 39 H76 C72.1 39 69 35.9 69 32 C69 28.1 72.1 25 76 25 Z" fill="#FFFFFF" />
            <rect x="48" y="48" width="32" height="32" rx="9" transform="rotate(45 64 64)" fill="url(#bm-spark)" />
          </svg>
        </span>
        <span style="font-weight:800;font-size:17px;letter-spacing:-0.035em">batas</span>
      </button>
      <nav class="topnav" aria-label="Primary">
        <button class="nav-btn active" data-view="overview">Overview</button>
        <button class="nav-btn" data-view="sim">Simulator</button>
        <button class="nav-btn" data-view="projects">Projects <span class="nav-count" id="nav-projects">–</span></button>
        <button class="nav-btn" data-view="explorer">Explorer <span class="nav-count" id="nav-entries">–</span></button>
        <button class="nav-btn" data-view="logs">Activity <span class="nav-count" id="nav-logs">–</span></button>
        <button class="nav-btn" data-view="health">Health <span class="nav-count" id="nav-mutes">–</span></button>
      </nav>
    </div>
    <div class="topbar-right">
      <button class="status-pill" id="pill-health" type="button" title="View daemon health">
        <span class="dot warn" id="dot-mcp"></span><span class="mono" id="lbl-mcp">MCP</span>
        <span style="color:var(--border-strong)">|</span>
        <span class="dot warn" id="dot-batasd"></span><span class="mono" id="lbl-batasd">batasd</span>
      </button>
      <button class="btn btn-primary btn-sm" id="btn-top-sim" type="button">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        Test Hook
      </button>
    </div>
  </div>
</header>

<main class="container">
  <!-- 1. OVERVIEW -->
  <section class="view active" id="view-overview">
    <div class="page-head">
      <div>
        <div class="page-title-row">
          <h1 class="page-title">Guardrail Overview</h1>
          <span class="page-count" id="ov-total-entries">—</span>
        </div>
        <p class="page-desc">Live isolation status, 24-hour hook telemetry, and context budget footprint across every indexed repository.</p>
      </div>
      <div class="row">
        <button class="btn" id="btn-ov-sync" type="button">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>
          Sync batasd
        </button>
        <button class="btn btn-primary" id="btn-ov-sim" type="button">Open Simulator</button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card lead">
        <div class="stat-label"><span>Hook invocations (24h)</span><span class="muted mono" id="ov-latency-badge">p50 —</span></div>
        <div class="stat-main">
          <div class="stat-value num" id="ov-calls">–</div>
          <span class="pill pill-neutral num" id="ov-fire-rate">–</span>
        </div>
        <div class="stat-foot" id="ov-calls-foot">Loading live telemetry…</div>
      </div>
      <div class="stat-card">
        <div class="stat-label"><span>Project isolation</span><span class="pill pill-ok"><span class="dot ok"></span>Strict</span></div>
        <div class="stat-main">
          <div class="stat-value num" id="ov-repos">–</div>
          <span class="pill pill-neutral num" id="ov-bound-pill">– bound</span>
        </div>
        <div class="stat-foot" id="ov-iso-foot">Memories scoped per repo &amp; worktree</div>
      </div>
      <div class="stat-card">
        <div class="stat-label"><span>Avg injected context</span><span class="muted mono">cap 64 KB</span></div>
        <div class="stat-main">
          <div class="stat-value num" id="ov-avg-bytes">–</div>
          <span class="pill pill-ok num" id="ov-budget-pct">–</span>
        </div>
        <div class="stat-foot" id="ov-err-foot">0 errors · 0 muted</div>
      </div>
    </div>

    <div class="bento-main">
      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">24-hour hook activity</h2>
            <p class="card-sub">Live from <code>hook.log.jsonl</code> — hover any hour for latency &amp; bytes</p>
          </div>
          <div class="seg light" id="ov-chart-metric">
            <button type="button" data-metric="calls" class="active">All calls</button>
            <button type="button" data-metric="fired">Injected</button>
            <button type="button" data-metric="avgBytes">Avg bytes</button>
          </div>
        </div>
        <div class="chart-wrap" id="ov-chart-wrap">
          <svg class="chart-svg" id="ov-chart-svg" viewBox="0 0 760 220" preserveAspectRatio="none"></svg>
          <div class="chart-tooltip" id="ov-chart-tip"></div>
        </div>
      </div>

      <div class="card">
        <div class="card-head" style="margin-bottom:6px">
          <div>
            <h2 class="card-title">Budget &amp; corpus mix</h2>
            <p class="card-sub">Max 24h injection vs session cap</p>
          </div>
        </div>
        <div class="gauge-wrap">
          <svg width="196" height="104" viewBox="0 0 196 104" id="ov-gauge-svg"></svg>
          <div class="gauge-val num" id="ov-gauge-val">–</div>
          <div class="gauge-sub" id="ov-gauge-sub">of 64 KB session ceiling</div>
        </div>
        <div class="between" style="font-size:12px;font-weight:600;color:var(--ink-2)">
          <span>Corpus distribution</span>
          <span class="mono muted" id="ov-corpus-total">–</span>
        </div>
        <div class="barcode" id="ov-barcode"></div>
        <div id="ov-corpus-legend"></div>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <div>
          <h2 class="card-title">Repository scope ledger</h2>
          <p class="card-sub">Click any repository to inspect its own memories, explicit <code>repos:</code> bindings, and walled-off foreign count.</p>
        </div>
      </div>
      <div class="toolbar">
        <div class="seg" id="ov-repo-seg">
          <button type="button" data-filter="all" class="active">All repos</button>
          <button type="button" data-filter="Brighty">Brighty</button>
          <button type="button" data-filter="Personal">Personal</button>
          <button type="button" data-filter="bound">With bindings</button>
          <button type="button" data-filter="active">Active 24h</button>
        </div>
        <div class="search-box">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input class="input" id="ov-repo-search" placeholder="Search repository…" />
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Repository</th>
              <th>Isolation</th>
              <th class="r">Own</th>
              <th class="r">Bound</th>
              <th>Foreign walled off</th>
              <th class="r">24h fires</th>
              <th class="r">Action</th>
            </tr>
          </thead>
          <tbody id="ov-repo-tbody"><tr><td colspan="7" class="muted">Loading repositories…</td></tr></tbody>
        </table>
      </div>
    </div>
  </section>

  <!-- 2. SIMULATOR -->
  <section class="view" id="view-sim">
    <div class="page-head">
      <div>
        <h1 class="page-title">Hook Simulator</h1>
        <p class="page-desc">Dry-run any prompt, subagent brief, Bash command, file edit, or Stop reply against live rules &amp; <code>batasd</code> — zero side effects on sessions or logs.</p>
      </div>
      <button class="btn" id="btn-sim-reset" type="button">Reset inputs</button>
    </div>

    <div class="presets" id="sim-presets"></div>

    <div class="grid-sim">
      <div class="card">
        <div class="card-head">
          <h2 class="card-title">Simulation input</h2>
          <span class="pill pill-neutral mono" id="sim-event-pill">prompt</span>
        </div>
        <div class="field">
          <label for="sim-repo">Target repository</label>
          <select class="select" id="sim-repo"></select>
        </div>
        <div class="field">
          <label for="sim-cwd">Working directory (supports worktrees &amp; subfolders)</label>
          <input class="input mono" id="sim-cwd" placeholder="/Users/macbook/Documents/…" />
        </div>
        <div class="field">
          <label>Hook lifecycle event</label>
          <div class="seg light" id="sim-event-seg" style="width:100%;justify-content:space-between">
            <button type="button" data-ev="prompt" class="active">Prompt</button>
            <button type="button" data-ev="subagent">Subagent</button>
            <button type="button" data-ev="bash">Bash</button>
            <button type="button" data-ev="file">File</button>
            <button type="button" data-ev="stop">Stop</button>
          </div>
        </div>

        <div id="sim-box-prompt" class="field">
          <label for="sim-prompt">User prompt / subagent brief</label>
          <textarea class="textarea" id="sim-prompt" placeholder="Ketik prompt yang mau diuji…"></textarea>
        </div>
        <div id="sim-box-bash" class="field" style="display:none">
          <label for="sim-cmd">Shell command</label>
          <input class="input mono" id="sim-cmd" placeholder="git reset --hard HEAD~1" />
        </div>
        <div id="sim-box-file" style="display:none">
          <div class="field">
            <label for="sim-tool">Tool</label>
            <select class="select" id="sim-tool">
              <option value="Edit">Edit</option>
              <option value="Write">Write</option>
              <option value="Read">Read</option>
            </select>
          </div>
          <div class="field">
            <label for="sim-filepath">File path</label>
            <input class="input mono" id="sim-filepath" placeholder="/path/to/file.ts" />
          </div>
          <div class="field">
            <label for="sim-code">Added / written code</label>
            <textarea class="textarea mono" id="sim-code" placeholder="const x = …"></textarea>
          </div>
        </div>
        <div id="sim-box-stop" class="field" style="display:none">
          <label for="sim-reply">Draft assistant reply</label>
          <textarea class="textarea" id="sim-reply" placeholder="Paste final reply to test Stop rules…"></textarea>
        </div>

        <div id="sim-prompt-opts" class="row wrap" style="margin-bottom:14px">
          <label class="row" style="font-size:12.5px;color:var(--ink-2);cursor:pointer"><input type="checkbox" id="sim-semantic" checked /> Live batasd semantic</label>
          <label class="row" style="font-size:12.5px;color:var(--ink-2);cursor:pointer"><input type="checkbox" id="sim-followup" /> Follow-up turn</label>
        </div>

        <button class="btn btn-primary" id="btn-run-sim" style="width:100%;justify-content:center" type="button">Run simulation</button>
      </div>

      <div>
        <div id="sim-err" class="err-banner" style="display:none"></div>

        <div class="grid-2" style="margin-bottom:16px">
          <div class="card">
            <div class="between" style="margin-bottom:6px">
              <span class="muted" style="font-weight:600">Resolved scope &amp; isolation</span>
              <span class="pill pill-neutral mono" id="sim-repo-badge">—</span>
            </div>
            <div class="row wrap" style="gap:14px;margin-top:4px">
              <div><div class="muted">Own</div><div class="num" style="font-size:22px;font-weight:700" id="sim-own-n">—</div></div>
              <div><div class="muted">Bound</div><div class="num" style="font-size:22px;font-weight:700" id="sim-bound-n">—</div></div>
              <div><div class="muted">Walled off</div><div class="num" style="font-size:22px;font-weight:700;color:var(--ok)" id="sim-excl-n">—</div></div>
            </div>
            <div class="barcode" id="sim-iso-barcode" style="height:18px;margin:10px 0 4px"></div>
            <div class="muted mono" id="sim-slug-line" style="font-size:11px;word-break:break-all">Run a preset or custom input</div>
          </div>

          <div class="card">
            <div class="between" style="margin-bottom:4px">
              <span class="muted" style="font-weight:600">Context budget impact</span>
              <span class="muted mono" id="sim-ms-badge">—</span>
            </div>
            <div class="row" style="justify-content:space-between;align-items:center">
              <div>
                <div class="num" style="font-size:28px;font-weight:700;letter-spacing:-0.03em" id="sim-bytes-val">—</div>
                <div class="muted" id="sim-fired-summary">No run yet</div>
              </div>
              <svg width="128" height="72" viewBox="0 0 128 72" id="sim-gauge-svg"></svg>
            </div>
          </div>
        </div>

        <div class="card" style="margin-bottom:16px">
          <div class="card-head" style="margin-bottom:10px">
            <h2 class="card-title">Fired items</h2>
            <span class="muted" id="sim-fired-hint">Nothing run yet</span>
          </div>
          <div id="sim-fired-list"><div class="empty">Pick one of the presets above or write a prompt, then click <b>Run simulation</b>.</div></div>
        </div>

        <div class="card">
          <div class="between wrap" style="margin-bottom:12px">
            <div class="seg light" id="sim-out-tabs">
              <button type="button" data-tab="injected" class="active">Injected Context</button>
              <button type="button" data-tab="agy">Antigravity JSON</button>
              <button type="button" data-tab="claude">Claude JSON</button>
              <button type="button" data-tab="vectors">batasd Strict vs Recall</button>
            </div>
            <button class="btn btn-xs" id="btn-copy-out" type="button">Copy output</button>
          </div>
          <div id="sim-out-body"><div class="empty">Simulation payload will appear here.</div></div>
        </div>
      </div>
    </div>
  </section>

  <!-- 3. PROJECTS & SCOPE -->
  <section class="view" id="view-projects">
    <div class="page-head">
      <div>
        <h1 class="page-title">Projects &amp; Scope Matrix</h1>
        <p class="page-desc">Every repository under Brighty &amp; Personal roots — inspect own memories, cross-repo bindings, and project rules in a slide-over drawer.</p>
      </div>
      <button class="btn" id="btn-refresh-projects" type="button">Refresh</button>
    </div>
    <div class="card">
      <div class="toolbar">
        <div class="seg" id="proj-seg">
          <button type="button" data-seg="" class="active">All</button>
          <button type="button" data-seg="Brighty">Brighty</button>
          <button type="button" data-seg="Personal">Personal</button>
          <button type="button" data-seg="bound">Has bindings</button>
        </div>
        <div class="toolbar-group">
          <select class="select" id="proj-sort" style="width:170px">
            <option value="fires">Sort: Active 24h</option>
            <option value="own">Sort: Own memories</option>
            <option value="bound">Sort: Bound memories</option>
            <option value="name">Sort: A → Z</option>
          </select>
          <div class="search-box">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input class="input" id="proj-search" placeholder="Filter repo…" />
          </div>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Repository</th>
              <th>Status</th>
              <th class="r">Own</th>
              <th class="r">Bound</th>
              <th class="r">Rules</th>
              <th>Walled off</th>
              <th class="r">24h fires</th>
              <th class="r">Action</th>
            </tr>
          </thead>
          <tbody id="proj-tbody"><tr><td colspan="8" class="muted">Loading…</td></tr></tbody>
        </table>
      </div>
    </div>
  </section>

  <!-- 4. MEMORIES & RULES EXPLORER -->
  <section class="view" id="view-explorer">
    <div class="page-head">
      <div>
        <h1 class="page-title">Memories &amp; Rules Explorer</h1>
        <p class="page-desc">Search locally or via live <code>batasd</code> vectors across the entire corpus. Click any row to edit <code>repos:</code> bindings or mute permanently.</p>
      </div>
    </div>
    <div class="card">
      <div class="toolbar">
        <div class="search-box" style="flex:1;min-width:260px">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input class="input" id="exp-q" placeholder="Search id, title, trigger, body, or semantic meaning…" />
        </div>
        <div class="seg light" id="exp-mode">
          <button type="button" data-mode="local" class="active">Local</button>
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
        <button class="btn btn-primary" id="btn-exp-search" type="button">Search</button>
      </div>
      <div id="exp-err" class="err-banner" style="display:none"></div>
      <div class="muted" id="exp-meta" style="margin-bottom:10px"></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Entry</th><th>Scope</th><th>Bindings &amp; triggers</th><th class="r">Status</th></tr></thead>
          <tbody id="exp-tbody"><tr><td colspan="4" class="muted">Loading…</td></tr></tbody>
        </table>
      </div>
    </div>
  </section>

  <!-- 5. LIVE ACTIVITY LOG -->
  <section class="view" id="view-logs">
    <div class="page-head">
      <div>
        <h1 class="page-title">Live Activity Log</h1>
        <p class="page-desc">Real-time hook executions from <code>~/.batas/hook.log.jsonl</code> across Antigravity, Claude Code, and Cursor.</p>
      </div>
      <div class="row">
        <button class="btn" id="btn-logs-auto" type="button">Auto-refresh: Off</button>
        <button class="btn btn-primary" id="btn-logs-refresh" type="button">Refresh</button>
      </div>
    </div>
    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-label"><span>Filtered calls</span></div>
        <div class="stat-main"><div class="stat-value num" id="lk-total">–</div><span class="pill pill-neutral num" id="lk-fired">– injected</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-label"><span>Hook latency</span><span class="muted">target &lt;60 / 150 ms</span></div>
        <div class="stat-main"><div class="stat-value num" id="lk-ms">–</div><span class="pill pill-ok">p50 / p95</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-label"><span>Avg injected bytes</span></div>
        <div class="stat-main"><div class="stat-value num" id="lk-bytes">–</div><span class="pill pill-neutral num" id="lk-err">0 err</span></div>
      </div>
    </div>
    <div class="card">
      <div class="toolbar">
        <div class="toolbar-group">
          <select class="select" id="log-hours" style="width:115px">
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
          <select class="select" id="log-event" style="width:168px">
            <option value="">All events</option>
            <option value="UserPromptSubmit">UserPromptSubmit</option>
            <option value="PreToolUse">PreToolUse</option>
            <option value="PostToolUse">PostToolUse</option>
            <option value="PostToolUseFailure">PostToolUseFailure</option>
            <option value="Stop">Stop</option>
          </select>
          <input class="input" id="log-repo" placeholder="Repo filter" style="width:170px" />
          <label class="row" style="font-size:12.5px;color:var(--ink-2);cursor:pointer"><input type="checkbox" id="log-fired-only" checked /> Fired only</label>
        </div>
        <div class="search-box">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input class="input" id="log-q" placeholder="Search id, tool, session…" />
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Time</th><th>Client &amp; event</th><th>Repo</th><th>Fired items</th><th class="r">Bytes</th><th class="r">Latency</th></tr></thead>
          <tbody id="log-tbody"><tr><td colspan="6" class="muted">Loading…</td></tr></tbody>
        </table>
      </div>
    </div>
  </section>

  <!-- 6. HEALTH & MUTES -->
  <section class="view" id="view-health">
    <div class="page-head">
      <div>
        <h1 class="page-title">System Health &amp; Mutes</h1>
        <p class="page-desc">Manage permanent mutes (<code>muted.json</code>), review <code>batas nyasar</code> feedback, inspect limits, and sync <code>batasd</code>.</p>
      </div>
      <div class="row">
        <button class="btn" id="btn-sync-batasd" type="button">Sync batasd now</button>
        <button class="btn btn-primary" id="btn-refresh-health" type="button">Refresh</button>
      </div>
    </div>
    <div class="grid-2" style="margin-bottom:16px">
      <div class="card">
        <div class="card-head"><h2 class="card-title">Live daemons &amp; corpus</h2></div>
        <div id="health-daemons" class="muted">Loading…</div>
      </div>
      <div class="card">
        <div class="card-head"><h2 class="card-title">Active injection &amp; semantic limits</h2></div>
        <div id="health-limits" class="muted">Loading…</div>
      </div>
    </div>
    <div class="grid-2">
      <div class="card">
        <div class="card-head"><h2 class="card-title">Permanent mutes</h2></div>
        <div class="row wrap" style="margin-bottom:12px">
          <input class="input mono" id="mute-add-id" placeholder="cue:repo:cc-toriq or memory:…" style="flex:1;min-width:180px" />
          <input class="input" id="mute-add-reason" placeholder="Reason" style="width:150px" />
          <button class="btn btn-primary" id="btn-mute-add" type="button">Mute</button>
        </div>
        <div id="mutes-list"><div class="empty">No permanently muted IDs.</div></div>
      </div>
      <div class="card">
        <div class="card-head"><h2 class="card-title">Recent "batas nyasar" feedback</h2></div>
        <div id="feedback-list"><div class="empty">No wrong-injection reports recorded yet.</div></div>
      </div>
    </div>
  </section>
</main>

<!-- SLIDE-OVER DRAWER (used for both Project Scope & Entry Inspector) -->
<div class="drawer-backdrop" id="drawer" role="dialog" aria-modal="true">
  <div class="drawer">
    <div class="drawer-head">
      <div style="min-width:0">
        <div class="mono muted" id="drawer-kicker" style="font-size:11.5px;word-break:break-all"></div>
        <h2 id="drawer-title" style="margin:3px 0 0;font-size:17px;font-weight:700;letter-spacing:-0.015em"></h2>
      </div>
      <button class="btn btn-xs" id="btn-close-drawer" type="button">Close (Esc)</button>
    </div>
    <div class="drawer-body" id="drawer-body"></div>
  </div>
</div>

<div class="toast" id="toast"><span class="dot ok"></span><span id="toast-txt"></span></div>

<script>
const state = {
  view: "overview",
  overview: null,
  projects: [],
  ovMetric: "calls",
  ovRepoFilter: "all",
  projSeg: "",
  projSort: "fires",
  simEvent: "prompt",
  simOutTab: "injected",
  simPreset: -1,
  simResult: null,
  expMode: "local",
  logsTimer: null,
  editRepos: [],
};

const PRESETS = [
  { label: "TurboEA: terlalu AI (real leak)", repo: "module-enterprise-architecture-service", event: "prompt", prompt: "ini perlu diperbaiki, jujur aja masih terlalu AI, gua pengen beneran bagus, nih ambil aja dari sini https://design4users.com/dashboard-design-concepts/" },
  { label: "TurboEA: mega-bomb 5 repo", repo: "module-enterprise-architecture-service", event: "prompt", prompt: "gas aja jangan dibatasi, absen error, dashboard otofiliate karya seni, klipsia canva, kirim wa pakai gowa, balas dm instagram" },
  { label: "cc-toriq: gas aja / dibatasi", repo: "cc-toriq", event: "prompt", prompt: "iya lah lu gas aja, jadi tolong lu TEST SE ANCUR ANCURNYA, apa yang harus dibatasi" },
  { label: "Funnel FE: prompt biasa (1-line cue)", repo: "module-cco-command-center-service-fe-v2", event: "prompt", prompt: "rapikan padding tombol di header" },
  { label: "Funnel FE: SSE & chart (bound)", repo: "module-cco-command-center-service-fe-v2", event: "prompt", prompt: "pasang sse live streaming dan chart buat ceo di funnel" },
  { label: "Mendadak POS: email terlalu AI", repo: "mendadak-pos", event: "prompt", prompt: "kirim email pemberitahuan ke merchant tapi ini terlalu ai" },
  { label: "Bash: git reset --hard", repo: "batas", event: "bash", command: "git reset --hard HEAD~1" },
];

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtBytes = (b) => (b >= 1024 ? \`\${(b / 1024).toFixed(1)} KB\` : \`\${b} B\`);

function toast(msg) {
  $("#toast-txt").textContent = msg;
  const el = $("#toast");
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

function relPill(rel) {
  if (rel === "own") return '<span class="pill pill-ok"><span class="dot ok"></span>OWN</span>';
  if (rel === "bound") return '<span class="pill pill-warn"><span class="dot warn"></span>BOUND</span>';
  if (rel === "cue") return '<span class="pill pill-cue">CUE</span>';
  if (rel === false) return '<span class="pill pill-danger"><span class="dot bad"></span>FOREIGN</span>';
  return '<span class="pill pill-neutral">RULE</span>';
}

function drawHalfGauge(svgEl, ratio, tone = "#101828", size = "lg") {
  const clamped = Math.max(0, Math.min(1, ratio || 0));
  const w = size === "lg" ? 196 : 128;
  const h = size === "lg" ? 104 : 72;
  const cx = w / 2;
  const cy = h - 10;
  const r = size === "lg" ? 78 : 48;
  const sw = size === "lg" ? 13 : 9;
  const len = Math.PI * r;
  const offset = len * (1 - clamped);
  svgEl.innerHTML = \`
    <path d="M \${cx - r} \${cy} A \${r} \${r} 0 0 1 \${cx + r} \${cy}" fill="none" stroke="#eaecf0" stroke-width="\${sw}" stroke-linecap="round" />
    <path d="M \${cx - r} \${cy} A \${r} \${r} 0 0 1 \${cx + r} \${cy}" fill="none" stroke="\${tone}" stroke-width="\${sw}" stroke-linecap="round" stroke-dasharray="\${len.toFixed(1)}" stroke-dashoffset="\${offset.toFixed(1)}" />
  \`;
}

function drawBarcode(el, segments, totalTicks = 44) {
  const sum = segments.reduce((a, s) => a + s.value, 0) || 1;
  const ticks = [];
  let assigned = 0;
  segments.forEach((s, idx) => {
    const count = idx === segments.length - 1 ? Math.max(0, totalTicks - assigned) : Math.round((s.value / sum) * totalTicks);
    assigned += count;
    for (let i = 0; i < count; i++) ticks.push(\`<span class="barcode-tick" style="background:\${s.color}" title="\${esc(s.label)}: \${s.value}"></span>\`);
  });
  el.innerHTML = ticks.join("");
}

function setView(name) {
  state.view = name;
  $$(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === name));
  $$(".view").forEach((v) => v.classList.toggle("active", v.id === \`view-\${name}\`));
  if (name === "overview") loadOverviewAndProjects();
  if (name === "projects") loadProjects();
  if (name === "explorer") loadExplorer();
  if (name === "logs") loadLogs();
  if (name === "health") loadHealth();
}

/* ========== OVERVIEW ========== */
async function loadOverview() {
  const o = await api("/api/overview");
  state.overview = o;
  $("#nav-projects").textContent = o.totals.repos;
  $("#nav-entries").textContent = o.totals.memories;
  $("#nav-logs").textContent = o.activity24h.fired;
  $("#nav-mutes").textContent = o.totals.muted;
  $("#dot-mcp").className = "dot ok";
  $("#lbl-mcp").textContent = \`MCP · \${o.mcp.pid}\`;
  $("#dot-batasd").className = o.batasd.ok ? (o.batasd.syncing ? "dot warn" : "dot ok") : "dot bad";
  $("#lbl-batasd").textContent = o.batasd.ok ? \`\${(o.batasd.entries / 1000).toFixed(1)}k vec\` : "offline";

  $("#ov-total-entries").textContent = \`\${o.totals.entries.toLocaleString()} indexed entries\`;
  $("#ov-calls").textContent = o.activity24h.calls.toLocaleString();
  const rate = o.activity24h.calls ? Math.round((o.activity24h.fired / o.activity24h.calls) * 100) : 0;
  $("#ov-fire-rate").textContent = \`\${o.activity24h.fired} injected (\${rate}%)\`;
  $("#ov-latency-badge").textContent = \`p50 \${o.activity24h.p50Ms} ms · p95 \${o.activity24h.p95Ms} ms\`;
  $("#ov-calls-foot").textContent = \`\${(o.activity24h.calls - o.activity24h.fired).toLocaleString()} silent pass-through calls in last 24h\`;

  $("#ov-repos").textContent = o.totals.repos;
  $("#ov-bound-pill").textContent = \`\${o.totals.boundMemories} bound\`;
  $("#ov-iso-foot").textContent = \`\${o.totals.memories.toLocaleString()} memories isolated per repo & worktree\`;

  $("#ov-avg-bytes").textContent = fmtBytes(o.activity24h.avgFiredBytes);
  const pct = ((o.activity24h.avgFiredBytes / o.limits.inject.sessionBytes) * 100).toFixed(1);
  $("#ov-budget-pct").textContent = \`\${pct}% of cap\`;
  $("#ov-err-foot").textContent = \`\${o.activity24h.errors} errors · \${o.totals.muted} muted · \${o.totals.feedback} reports\`;

  const maxRatio = o.activity24h.maxFiredBytes / o.limits.inject.sessionBytes;
  const gaugeTone = maxRatio > 0.6 ? "#f04438" : maxRatio > 0.25 ? "#f79009" : "#101828";
  drawHalfGauge($("#ov-gauge-svg"), Math.max(maxRatio, 0.04), gaugeTone, "lg");
  $("#ov-gauge-val").textContent = fmtBytes(o.activity24h.maxFiredBytes);
  $("#ov-gauge-sub").textContent = \`peak injection (\${(maxRatio * 100).toFixed(1)}% of \${Math.round(o.limits.inject.sessionBytes / 1000)} KB cap)\`;

  const byKind = Object.fromEntries(o.stats.map((s) => [s.kind, s.n]));
  const segs = [
    { label: "Memories", kind: "memory", value: byKind.memory || 0, color: "#101828" },
    { label: "Global rules", kind: "rule", value: (byKind.rule || 0) + (byKind["rule-section"] || 0), color: "#2563eb" },
    { label: "Project rules & lessons", kind: "project-rule", value: (byKind["project-rule"] || 0) + (byKind.context || 0), color: "#17b26a" },
    { label: "Refs, progress & logs", kind: "reference", value: (byKind.reference || 0) + (byKind.progress || 0) + (byKind.changelog || 0), color: "#d0d5dd" },
  ];
  $("#ov-corpus-total").textContent = o.totals.entries.toLocaleString();
  drawBarcode($("#ov-barcode"), segs, 42);
  $("#ov-corpus-legend").innerHTML = segs
    .map(
      (s) => \`<div class="legend-row clickable" data-jump-kind="\${esc(s.kind)}">
        <span><span class="legend-dot" style="background:\${s.color}"></span>\${esc(s.label)}</span>
        <span class="mono num" style="font-weight:600">\${s.value.toLocaleString()}</span>
      </div>\`,
    )
    .join("");
  $$("#ov-corpus-legend [data-jump-kind]").forEach((row) => {
    row.onclick = () => {
      $("#exp-kind").value = row.dataset.jumpKind;
      setView("explorer");
    };
  });

  renderHourlyChart();
  return o;
}

function renderHourlyChart() {
  const o = state.overview;
  if (!o || !o.hourly24h) return;
  const rows = o.hourly24h;
  const metric = state.ovMetric;
  const vals = rows.map((r) => r[metric] || 0);
  const maxV = Math.max(...vals, 1);
  const W = 760, H = 220, padL = 8, padR = 8, padT = 22, padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const pts = rows.map((r, i) => ({
    x: padL + (i / Math.max(1, rows.length - 1)) * plotW,
    y: padT + plotH - (vals[i] / maxV) * plotH,
    r,
    v: vals[i],
  }));

  const linePath = pts.map((p, i) => \`\${i === 0 ? "M" : "L"}\${p.x.toFixed(1)},\${p.y.toFixed(1)}\`).join(" ");
  const areaPath = \`\${linePath} L\${pts[pts.length - 1].x.toFixed(1)},\${padT + plotH} L\${pts[0].x.toFixed(1)},\${padT + plotH} Z\`;
  const gridYs = [0, 0.33, 0.66, 1].map((t) => padT + plotH * t);
  const peakIdx = vals.reduce((best, v, i) => (v > vals[best] ? i : best), 0);
  const peak = pts[peakIdx];

  const svg = $("#ov-chart-svg");
  svg.innerHTML = \`
    <defs>
      <linearGradient id="areaGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#f97316" stop-opacity="0.13" />
        <stop offset="50%" stop-color="#6366f1" stop-opacity="0.14" />
        <stop offset="100%" stop-color="#2563eb" stop-opacity="0.18" />
      </linearGradient>
      <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#ea580c" />
        <stop offset="55%" stop-color="#4f46e5" />
        <stop offset="100%" stop-color="#1d4ed8" />
      </linearGradient>
    </defs>
    \${gridYs.map((y) => \`<line x1="\${padL}" y1="\${y.toFixed(1)}" x2="\${W - padR}" y2="\${y.toFixed(1)}" stroke="#f2f4f7" stroke-width="1" />\`).join("")}
    <path d="\${areaPath}" fill="url(#areaGrad)" />
    <path d="\${linePath}" fill="none" stroke="url(#lineGrad)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" />
    \${peak.v > 0 ? (() => {
      const lbl = metric === "avgBytes" ? fmtBytes(peak.v) : peak.v.toLocaleString();
      const bw = Math.max(46, lbl.length * 7.5 + 16);
      const bx = Math.min(W - bw - 4, Math.max(4, peak.x - bw / 2));
      const by = Math.max(2, peak.y - 30);
      return \`
        <line x1="\${peak.x.toFixed(1)}" y1="\${peak.y.toFixed(1)}" x2="\${peak.x.toFixed(1)}" y2="\${padT + plotH}" stroke="#98a2b3" stroke-dasharray="3 3" stroke-width="1" />
        <rect x="\${bx.toFixed(1)}" y="\${by.toFixed(1)}" width="\${bw.toFixed(1)}" height="21" rx="6" fill="#101828" />
        <text x="\${(bx + bw / 2).toFixed(1)}" y="\${(by + 14).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="600" font-family="JetBrains Mono, monospace">\${lbl}</text>
        <circle cx="\${peak.x.toFixed(1)}" cy="\${peak.y.toFixed(1)}" r="4.5" fill="#101828" stroke="#fff" stroke-width="2" />
      \`;
    })() : ""}
    \${pts.filter((_, i) => i % 4 === 0 || i === rows.length - 1).map((p) => \`<text x="\${p.x.toFixed(1)}" y="\${H - 6}" text-anchor="middle" fill="#667085" font-size="10.5" font-family="JetBrains Mono, monospace">\${p.r.label}</text>\`).join("")}
    \${pts.map((p, i) => \`<rect x="\${(p.x - plotW / 48).toFixed(1)}" y="\${padT}" width="\${(plotW / 24).toFixed(1)}" height="\${plotH}" fill="transparent" data-idx="\${i}" style="cursor:pointer" />\`).join("")}
  \`;

  const tip = $("#ov-chart-tip");
  const wrap = $("#ov-chart-wrap");
  svg.querySelectorAll("rect[data-idx]").forEach((rect) => {
    rect.onmouseenter = () => {
      const p = pts[Number(rect.dataset.idx)];
      tip.innerHTML = \`<div style="font-weight:700;margin-bottom:2px">\${p.r.label}</div><div>\${p.r.calls} calls · \${p.r.fired} injected</div><div style="color:#98a2b3">avg \${fmtBytes(p.r.avgBytes)} · p95 \${p.r.p95Ms} ms</div>\`;
      tip.style.left = \`\${(p.x / W) * 100}%\`;
      tip.style.top = \`\${Math.max(18, (p.y / H) * 100 - 4)}%\`;
      tip.classList.add("show");
    };
    rect.onmouseleave = () => tip.classList.remove("show");
    rect.onclick = () => setView("logs");
  });
  wrap.onmouseleave = () => tip.classList.remove("show");
}

async function loadOverviewAndProjects() {
  await Promise.all([loadOverview(), loadProjects()]);
  renderOverviewRepoTable();
}

function renderOverviewRepoTable() {
  const q = ($("#ov-repo-search").value || "").toLowerCase();
  const f = state.ovRepoFilter;
  const rows = state.projects
    .filter((p) => {
      if (f === "Brighty" || f === "Personal") if (p.segment !== f) return false;
      if (f === "bound" && p.boundMemories === 0) return false;
      if (f === "active" && p.recentFires24h === 0) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) => b.recentFires24h - a.recentFires24h || (b.ownMemories + b.boundMemories) - (a.ownMemories + a.boundMemories) || a.name.localeCompare(b.name))
    .slice(0, 14);

  $("#ov-repo-tbody").innerHTML = rows.length
    ? rows.map((p) => repoTableRow(p, false)).join("")
    : '<tr><td colspan="7" class="muted">No matching repositories.</td></tr>';
  bindRepoTableActions($("#ov-repo-tbody"));
}

function repoTableRow(p, includeRulesCol) {
  const total = p.ownMemories + p.boundMemories + p.excludedMemories || 1;
  const isoPct = Math.round((p.excludedMemories / total) * 100);
  const badge = p.boundMemories
    ? \`<span class="pill pill-warn"><span class="dot warn"></span>\${p.boundMemories} bound</span>\`
    : '<span class="pill pill-ok"><span class="dot ok"></span>Strict</span>';
  return \`<tr class="clickable" data-proj="\${esc(p.name)}">
    <td>
      <div style="font-weight:600;color:var(--ink)">\${esc(p.name)}</div>
      <div class="muted">\${esc(p.segment)}</div>
    </td>
    <td>\${badge}</td>
    <td class="r mono num">\${p.ownMemories}</td>
    <td class="r mono num">\${p.boundMemories}</td>
    \${includeRulesCol ? \`<td class="r mono num">\${p.projectRules}</td>\` : ""}
    <td>
      <div class="mini-bar">
        <div class="mini-track"><div class="mini-fill ok" style="width:\${isoPct}%"></div></div>
        <span class="mono num muted" style="min-width:44px;text-align:right">\${p.excludedMemories}</span>
      </div>
    </td>
    <td class="r mono num">\${p.recentFires24h || "—"}</td>
    <td class="r"><button class="btn btn-xs" data-sim-path="\${esc(p.path)}" type="button">Test →</button></td>
  </tr>\`;
}

function bindRepoTableActions(root) {
  root.querySelectorAll("tr[data-proj]").forEach((tr) => {
    tr.onclick = () => openProjectDrawer(tr.dataset.proj);
  });
  root.querySelectorAll("button[data-sim-path]").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      $("#sim-repo").value = btn.dataset.simPath;
      $("#sim-cwd").value = btn.dataset.simPath;
      setView("sim");
    };
  });
}

/* ========== PROJECTS ========== */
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
  renderOverviewRepoTable();
}

function renderProjectsTable() {
  const q = ($("#proj-search").value || "").toLowerCase();
  const s = state.projSort;
  const rows = state.projects
    .filter((p) => {
      if (state.projSeg === "Brighty" || state.projSeg === "Personal") if (p.segment !== state.projSeg) return false;
      if (state.projSeg === "bound" && p.boundMemories === 0) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) => {
      if (s === "own") return b.ownMemories - a.ownMemories || a.name.localeCompare(b.name);
      if (s === "bound") return b.boundMemories - a.boundMemories || a.name.localeCompare(b.name);
      if (s === "name") return a.name.localeCompare(b.name);
      return b.recentFires24h - a.recentFires24h || b.ownMemories - a.ownMemories || a.name.localeCompare(b.name);
    });
  $("#proj-tbody").innerHTML = rows.length
    ? rows.map((p) => repoTableRow(p, true)).join("")
    : '<tr><td colspan="8" class="muted">No matching repositories.</td></tr>';
  bindRepoTableActions($("#proj-tbody"));
}

/* ========== SIMULATOR ========== */
function renderPresets() {
  $("#sim-presets").innerHTML = PRESETS.map((p, i) => \`<button type="button" class="preset \${state.simPreset === i ? "active" : ""}" data-preset="\${i}">\${esc(p.label)}</button>\`).join("");
  $$("#sim-presets .preset").forEach((btn) => {
    btn.onclick = () => {
      const idx = Number(btn.dataset.preset);
      state.simPreset = idx;
      renderPresets();
      const p = PRESETS[idx];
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
  $("#sim-event-pill").textContent = ev;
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
  btn.textContent = "Simulating…";
  try {
    const r = await api("/api/simulate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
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
      }),
    });
    state.simResult = r;
    renderSimResult(r);
  } catch (e) {
    errBox.textContent = e.message;
    errBox.style.display = "block";
  } finally {
    btn.disabled = false;
    btn.textContent = "Run simulation";
  }
}

function renderSimResult(r) {
  const s = r.scopeInfo;
  $("#sim-repo-badge").textContent = s.repo || "(non-git dir)";
  $("#sim-own-n").textContent = s.ownCount;
  $("#sim-bound-n").textContent = s.boundCount;
  $("#sim-excl-n").textContent = s.excludedCount;
  $("#sim-slug-line").textContent = s.scopes.length ? \`scope: \${s.scopes[0]}\` : "no project scope";
  drawBarcode(
    $("#sim-iso-barcode"),
    [
      { label: "Own", value: s.ownCount, color: "#17b26a" },
      { label: "Bound", value: s.boundCount, color: "#f79009" },
      { label: "Walled off", value: s.excludedCount, color: "#e4e7ec" },
    ],
    40,
  );

  const ratio = r.bytes / r.budgetBytes;
  const tone = ratio > 0.6 ? "#f04438" : ratio > 0.25 ? "#f79009" : r.bytes === 0 ? "#17b26a" : "#101828";
  drawHalfGauge($("#sim-gauge-svg"), Math.max(ratio, r.bytes > 0 ? 0.05 : 0), tone, "sm");
  $("#sim-bytes-val").textContent = fmtBytes(r.bytes);
  $("#sim-ms-badge").textContent = \`\${r.ms} ms\`;
  $("#sim-fired-summary").textContent = \`\${r.fired.length} fired · \${(ratio * 100).toFixed(1)}% of \${Math.round(r.budgetBytes / 1000)} KB\`;

  $("#sim-fired-hint").textContent = r.fired.length ? \`\${r.fired.length} item(s) entered model context\` : "Zero injection — output is {}";
  if (!r.fired.length) {
    $("#sim-fired-list").innerHTML = '<div class="empty">Clean — nothing injected into context (<code>{}</code>).</div>';
  } else {
    $("#sim-fired-list").innerHTML = r.fired
      .map(
        (f) => \`<div class="list-row">
          <div style="min-width:0">
            <div class="row wrap">\${relPill(f.relation)} <button class="id-link" data-open="\${esc(f.id)}">\${esc(f.id)}</button></div>
            <div class="muted" style="margin-top:4px">\${esc(f.title)}</div>
          </div>
          <button class="btn btn-xs btn-danger" data-mute="\${esc(f.id)}" type="button">Mute</button>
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
  const box = $("#sim-out-body");
  if (state.simOutTab === "injected") {
    box.innerHTML = r.injectedText ? \`<pre class="code">\${esc(r.injectedText)}</pre>\` : '<div class="empty">No context injected (<code>{}</code>).</div>';
  } else if (state.simOutTab === "agy") {
    box.innerHTML = \`<pre class="code">\${esc(JSON.stringify(r.antigravityOutput, null, 2))}</pre>\`;
  } else if (state.simOutTab === "claude") {
    box.innerHTML = \`<pre class="code">\${esc(JSON.stringify(r.claudeOutput, null, 2))}</pre>\`;
  } else {
    if (!r.strictHits && !r.recallHits) {
      box.innerHTML = '<div class="empty">Semantic search was skipped or batasd did not answer in time.</div>';
      return;
    }
    const tbl = (title, desc, rows) => \`
      <div style="margin-bottom:16px">
        <div class="between" style="margin-bottom:8px"><strong>\${title}</strong><span class="muted">\${desc}</span></div>
        <div class="table-wrap"><table>
          <thead><tr><th>Relation</th><th>Entry</th><th class="r">Gemma</th><th class="r">Gap</th></tr></thead>
          <tbody>\${
            rows && rows.length
              ? rows
                  .map(
                    (h) => \`<tr>
                      <td>\${relPill(h.relation)}</td>
                      <td><button class="id-link" data-open="\${esc(h.id)}">\${esc(h.id)}</button><div class="muted">\${esc(h.title.slice(0, 110))}</div></td>
                      <td class="r mono num">\${h.cosG}</td>
                      <td class="r mono num" style="font-weight:600;color:\${(h.gap ?? 0) >= 0.045 ? "var(--ok)" : "var(--ink-3)"}">\${h.gap ?? "—"}</td>
                    </tr>\`,
                  )
                  .join("")
              : '<tr><td colspan="4" class="muted">No hits</td></tr>'
          }</tbody>
        </table></div>
      </div>\`;
    box.innerHTML =
      tbl("Hook Strict Search (in-scope only)", "What the hook actually sees — foreign memories walled off", r.strictHits) +
      tbl("Unscoped Cross-Project Recall (mcp__batas__recall)", "What on-demand recall sees across all projects", r.recallHits);
    bindEntryActions(box);
  }
}

/* ========== EXPLORER ========== */
async function loadExplorer() {
  const errBox = $("#exp-err");
  errBox.style.display = "none";
  const params = new URLSearchParams({ mode: state.expMode, limit: "40" });
  if ($("#exp-q").value.trim()) params.set("q", $("#exp-q").value.trim());
  if ($("#exp-kind").value) params.set("kind", $("#exp-kind").value);
  if ($("#exp-scope").value.trim()) params.set("scope", $("#exp-scope").value.trim());
  $("#exp-tbody").innerHTML = '<tr><td colspan="4" class="muted">Searching…</td></tr>';
  try {
    const data = await api(\`/api/entries?\${params}\`);
    $("#exp-meta").textContent = \`Showing \${data.items.length} of \${data.total} entries (\${data.mode} mode)\`;
    $("#exp-tbody").innerHTML = data.items.length
      ? data.items
          .map(
            (e) => \`<tr class="clickable" data-open="\${esc(e.id)}">
              <td>
                <div class="mono" style="font-size:12px;font-weight:600;color:var(--ink);word-break:break-all">\${esc(e.id)}</div>
                <div class="muted" style="margin-top:2px;color:var(--ink-2)">\${esc(e.title)}</div>
              </td>
              <td><span class="pill pill-neutral">\${esc(e.kind)}</span><div class="muted mono" style="margin-top:4px">\${esc(e.shortScope)}</div></td>
              <td>
                \${e.repos.length ? \`<div class="row wrap" style="margin-bottom:4px">\${e.repos.map((r) => \`<span class="pill pill-warn">repos:\${esc(r)}</span>\`).join("")}</div>\` : ""}
                <div class="row wrap">\${e.triggers.slice(0, 4).map((t) => \`<span class="chip">\${esc(t)}</span>\`).join("")}</div>
              </td>
              <td class="r">
                \${e.muted ? '<span class="pill pill-danger"><span class="dot bad"></span>Muted</span>' : '<span class="pill pill-ok"><span class="dot ok"></span>Active</span>'}
                \${e.cosG !== undefined ? \`<div class="mono muted" style="margin-top:4px">g=\${e.cosG}</div>\` : ""}
              </td>
            </tr>\`,
          )
          .join("")
      : '<tr><td colspan="4" class="muted">No matching entries.</td></tr>';
    $$("#exp-tbody tr[data-open]").forEach((tr) => (tr.onclick = () => openEntryDrawer(tr.dataset.open)));
  } catch (e) {
    errBox.textContent = e.message;
    errBox.style.display = "block";
    $("#exp-tbody").innerHTML = "";
  }
}

/* ========== LOGS ========== */
async function loadLogs() {
  const params = new URLSearchParams({ hours: $("#log-hours").value, limit: "200" });
  if ($("#log-client").value) params.set("client", $("#log-client").value);
  if ($("#log-event").value) params.set("event", $("#log-event").value);
  if ($("#log-repo").value.trim()) params.set("repo", $("#log-repo").value.trim());
  if ($("#log-q").value.trim()) params.set("q", $("#log-q").value.trim());
  if ($("#log-fired-only").checked) params.set("firedOnly", "1");

  const data = await api(\`/api/logs?\${params}\`);
  $("#lk-total").textContent = data.total.toLocaleString();
  $("#lk-fired").textContent = \`\${data.summary.fired} injected\`;
  $("#lk-ms").textContent = \`\${data.summary.p50Ms} / \${data.summary.p95Ms} ms\`;
  $("#lk-bytes").textContent = fmtBytes(data.summary.avgFiredBytes);
  $("#lk-err").textContent = \`\${data.summary.errors} err\`;
  $("#lk-err").className = data.summary.errors ? "pill pill-danger num" : "pill pill-ok num";

  $("#log-tbody").innerHTML = data.rows.length
    ? data.rows
        .map((r) => {
          const t = new Date(r.ts).toLocaleTimeString("en-GB", { hour12: false });
          const badges = r.fired.length
            ? r.fired
                .map((id) => {
                  const short = id.startsWith("memory:") ? id.split("/").pop() : id;
                  const cls = id.startsWith("cue:") ? "pill-cue" : id.startsWith("memory:") ? "pill-ok" : "pill-neutral";
                  return \`<button class="pill \${cls}" style="cursor:pointer;margin:0 4px 4px 0" data-open="\${esc(id)}" title="\${esc(id)}">\${esc(short)}</button>\`;
                })
                .join("")
            : '<span class="muted">—</span>';
          const msTone = r.ms > 150 ? "color:var(--warn);font-weight:600" : r.ms <= 60 ? "color:var(--ok)" : "";
          return \`<tr>
            <td class="mono muted" style="white-space:nowrap">\${esc(t)}</td>
            <td><span class="pill pill-neutral">\${esc(r.client)}</span> <span class="mono" style="font-size:12px">\${esc(r.event || "")}\${r.tool ? \`/\${esc(r.tool)}\` : ""}</span></td>
            <td class="mono" style="font-size:12px">\${esc(r.repoName || "—")}</td>
            <td>\${badges}\${r.error ? \`<div style="color:var(--danger);font-size:11.5px">\${esc(r.error)}</div>\` : ""}</td>
            <td class="r mono num" style="white-space:nowrap">\${fmtBytes(r.bytes || 0)}</td>
            <td class="r mono num" style="white-space:nowrap;\${msTone}">\${r.ms} ms</td>
          </tr>\`;
        })
        .join("")
    : '<tr><td colspan="6" class="muted">No hook log rows match these filters.</td></tr>';
  bindEntryActions($("#log-tbody"));
}

/* ========== HEALTH & MUTES ========== */
async function loadHealth() {
  const [ov, mu] = await Promise.all([loadOverview(), api("/api/mutes")]);
  if (ov) {
    $("#health-daemons").innerHTML = \`
      <div class="list-row">
        <div><div style="font-weight:600">MCP HTTP Server</div><div class="muted mono">http://127.0.0.1:3481/mcp</div></div>
        <span class="pill pill-ok mono"><span class="dot ok"></span>pid \${ov.mcp.pid} · \${ov.mcp.activeSessions} sessions</span>
      </div>
      <div class="list-row">
        <div><div style="font-weight:600">batasd Vector Daemon</div><div class="muted">EmbeddingGemma 2 + multilingual-e5-small</div></div>
        <span class="pill \${ov.batasd.ok ? "pill-ok" : "pill-danger"} mono"><span class="dot \${ov.batasd.ok ? "ok" : "bad"}"></span>\${ov.batasd.ok ? \`pid \${ov.batasd.pid} · \${ov.batasd.entries} vec\` : "offline"}</span>
      </div>
      <div class="list-row" style="display:block">
        <div class="between" style="margin-bottom:8px"><span style="font-weight:600">Indexed corpus</span><span class="mono muted">\${ov.totals.entries.toLocaleString()} total</span></div>
        <div class="row wrap">\${ov.stats.map((s) => \`<span class="chip">\${esc(s.kind)}: \${s.n.toLocaleString()}</span>\`).join("")}</div>
      </div>
    \`;
    const L = ov.limits;
    $("#health-limits").innerHTML = \`
      <div class="table-wrap"><table><tbody>
        <tr><td>Full memories per prompt</td><td class="r mono num">\${L.inject.maxMemories} (cap \${L.inject.memoryChars} chars)</td></tr>
        <tr><td>Listed memories per prompt</td><td class="r mono num">\${L.inject.maxMoreMemories}</td></tr>
        <tr><td>Rule hints per prompt</td><td class="r mono num">\${L.inject.maxPromptHints}</td></tr>
        <tr><td>Session context ceiling</td><td class="r mono num">\${L.inject.sessionBytes.toLocaleString()} B</td></tr>
        <tr><td>Semantic standout gap (rule / memory)</td><td class="r mono num">\${L.semantic.minGap} / \${L.semantic.memoryGap}</td></tr>
        <tr><td>Latency budget (tool / prompt)</td><td class="r mono num">\${L.latencyBudgetMs.tool} ms / \${L.latencyBudgetMs.prompt} ms</td></tr>
      </tbody></table></div>
    \`;
  }
  const mEntries = Object.entries(mu.muted || {});
  $("#mutes-list").innerHTML = mEntries.length
    ? mEntries
        .map(
          ([id, reason]) => \`<div class="list-row">
            <div style="min-width:0"><button class="id-link" data-open="\${esc(id)}">\${esc(id)}</button><div class="muted">\${esc(reason)}</div></div>
            <button class="btn btn-xs" data-unmute="\${esc(id)}" type="button">Unmute</button>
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
          (f) => \`<div class="list-row" style="display:block">
            <div class="between"><span class="mono muted">\${new Date(f.ts).toLocaleString("en-GB", { hour12: false })}</span><span class="pill \${f.permanent ? "pill-danger" : "pill-warn"}">\${f.permanent ? "PERMANENT" : "SESSION"}</span></div>
            <div class="row wrap" style="margin:6px 0">\${f.ids.map((id) => \`<button class="id-link" data-open="\${esc(id)}">\${esc(id)}</button>\`).join(" · ")}</div>
            <div class="muted">\${esc(f.prompt)}</div>
          </div>\`,
        )
        .join("")
    : '<div class="empty">No "batas nyasar" feedback reports yet.</div>';
  bindEntryActions($("#feedback-list"));
}

/* ========== SLIDE-OVER DRAWERS ========== */
function openDrawer(kicker, title, html) {
  $("#drawer-kicker").textContent = kicker;
  $("#drawer-title").textContent = title;
  $("#drawer-body").innerHTML = html;
  $("#drawer").classList.add("open");
}

async function openProjectDrawer(name) {
  openDrawer("Repository scope", name, '<div class="muted">Loading repository scope…</div>');
  try {
    const p = await api(\`/api/projects/\${encodeURIComponent(name)}\`);
    const renderMems = (items, isBound) =>
      items.length
        ? items
            .map(
              (m) => \`<div class="list-row">
                <div style="min-width:0">
                  <button class="id-link" data-open="\${esc(m.id)}">\${esc(m.id.split("/").pop())}</button>
                  <div style="font-size:12.5px;color:var(--ink-2);margin-top:2px">\${esc(m.title)}</div>
                  <div class="row wrap" style="margin-top:6px">
                    \${isBound ? \`<span class="pill pill-neutral">from \${esc(m.shortScope)}</span>\` : ""}
                    \${m.triggers.slice(0, 5).map((t) => \`<span class="chip">\${esc(t)}</span>\`).join("")}
                  </div>
                </div>
                \${isBound ? \`<button class="btn btn-xs btn-danger" data-unbind="\${esc(m.id)}" data-repo="\${esc(p.name)}" type="button">Unbind</button>\` : ""}
              </div>\`,
            )
            .join("")
        : '<div class="empty">None</div>';

    openDrawer(
      p.path,
      p.name,
      \`<div class="between wrap" style="margin-bottom:14px">
        <div class="row wrap">
          <span class="pill pill-ok"><span class="dot ok"></span>\${p.ownMemories.length} own</span>
          <span class="pill pill-warn">\${p.boundMemories.length} bound</span>
          <span class="pill pill-neutral">\${p.excludedMemories} foreign walled off</span>
        </div>
        <button class="btn btn-primary btn-sm" id="btn-drawer-sim" type="button">Test in Simulator →</button>
      </div>
      <div class="card-title" style="margin:14px 0 8px">Own memories (\${p.ownMemories.length})</div>
      \${renderMems(p.ownMemories, false)}
      <div class="card-title" style="margin:18px 0 8px">Bound cross-project memories (\${p.boundMemories.length})</div>
      \${renderMems(p.boundMemories, true)}
      <div class="card-title" style="margin:18px 0 8px">Project rules &amp; lessons (\${p.projectRules.length})</div>
      \${
        p.projectRules.length
          ? p.projectRules.map((r) => \`<div class="list-row"><div style="min-width:0"><button class="id-link" data-open="\${esc(r.id)}">\${esc(r.id)}</button><div class="muted">\${esc(r.title)}</div></div></div>\`).join("")
          : '<div class="empty">No project rules or docs/lessons indexed.</div>'
      }\`,
    );
    $("#btn-drawer-sim").onclick = () => {
      $("#drawer").classList.remove("open");
      $("#sim-repo").value = p.path;
      $("#sim-cwd").value = p.path;
      setView("sim");
    };
    bindEntryActions($("#drawer-body"));
    $("#drawer-body").querySelectorAll("button[data-unbind]").forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.dataset.unbind;
        const targetRepo = btn.dataset.repo;
        const entry = await api(\`/api/entry?id=\${encodeURIComponent(id)}\`);
        await api("/api/memory/repos", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ id, repos: (entry.repos || []).filter((r) => r !== targetRepo) }),
        });
        toast(\`Unbound \${targetRepo} from \${id.split("/").pop()}\`);
        await loadProjects();
        openProjectDrawer(name);
      };
    });
  } catch (e) {
    $("#drawer-body").innerHTML = \`<div class="err-banner">\${esc(e.message)}</div>\`;
  }
}

async function openEntryDrawer(id) {
  if (!id || id.startsWith("cue:") || id.startsWith("guard:")) {
    toast(\`\${id} is a runtime hook cue/guard (no stored markdown file).\`);
    return;
  }
  openDrawer(id, "Loading…", '<div class="muted">Loading entry…</div>');
  try {
    const e = await api(\`/api/entry?id=\${encodeURIComponent(id)}\`);
    state.editRepos = [...(e.repos || [])];
    openDrawer(
      e.id,
      e.title,
      \`<div class="between wrap" style="margin-bottom:12px">
        <div class="row wrap">
          <span class="pill pill-neutral">\${esc(e.kind)}</span>
          <span class="chip">scope: \${esc(e.shortScope)}</span>
          \${e.muted ? \`<span class="pill pill-danger"><span class="dot bad"></span>Muted: \${esc(e.muted)}</span>\` : '<span class="pill pill-ok"><span class="dot ok"></span>Active</span>'}
        </div>
        <button class="btn btn-xs \${e.muted ? "" : "btn-danger"}" id="drawer-mute-btn" type="button">\${e.muted ? "Unmute" : "Mute permanently"}</button>
      </div>
      <div class="mono muted" style="font-size:11.5px;margin-bottom:14px;word-break:break-all">\${esc(e.source)}:\${e.line}</div>
      \${
        e.kind === "memory"
          ? \`<div class="card" style="margin-bottom:14px;padding:14px 16px;background:var(--surface-subtle)">
              <div style="font-size:12.5px;font-weight:600;margin-bottom:8px">Cross-project repo bindings (<code>repos:</code>)</div>
              <div class="row wrap" id="drawer-repo-chips" style="margin-bottom:10px"></div>
              <div class="row wrap">
                <input class="input mono" id="drawer-repo-add" list="repo-names-datalist" placeholder="Add repo name…" style="flex:1;min-width:160px" />
                <datalist id="repo-names-datalist">\${state.projects.map((p) => \`<option value="\${esc(p.name)}"></option>\`).join("")}</datalist>
                <button class="btn btn-sm" id="btn-repo-add-chip" type="button">Add</button>
                <button class="btn btn-primary btn-sm" id="btn-repo-save" type="button">Save repos</button>
              </div>
              <div class="muted" style="margin-top:6px">Empty list = isolated strictly to this memory's own project.</div>
            </div>\`
          : ""
      }
      \${e.triggers.length ? \`<div style="margin-bottom:14px"><div style="font-size:12px;font-weight:600;color:var(--ink-2);margin-bottom:6px">Triggers</div><div class="row wrap">\${e.triggers.map((t) => \`<span class="chip">\${esc(t)}</span>\`).join("")}</div></div>\` : ""}
      \${
        e.neighbours && e.neighbours.length
          ? \`<div style="margin-bottom:14px"><div style="font-size:12px;font-weight:600;color:var(--ink-2);margin-bottom:6px">Linked memories</div><div class="row wrap">\${e.neighbours.map((n) => \`<button class="id-link" data-open="\${esc(n.id)}">\${n.dir === "to" ? "→" : "←"} \${esc(n.id.split("/").pop())}</button>\`).join(" · ")}</div></div>\`
          : ""
      }
      <div style="font-size:12px;font-weight:600;color:var(--ink-2);margin-bottom:6px">Content (\${e.bodyLength.toLocaleString()} chars)</div>
      <pre class="code">\${esc(e.body)}</pre>\`,
    );
    bindEntryActions($("#drawer-body"));

    const renderChips = () => {
      const box = $("#drawer-repo-chips");
      if (!box) return;
      box.innerHTML = state.editRepos.length
        ? state.editRepos
            .map((r) => \`<span class="chip">\${esc(r)} <button type="button" class="chip-x" data-rm-repo="\${esc(r)}">×</button></span>\`)
            .join("")
        : '<span class="muted">Own project only (no cross-project bindings)</span>';
      box.querySelectorAll("[data-rm-repo]").forEach((b) => {
        b.onclick = () => {
          state.editRepos = state.editRepos.filter((x) => x !== b.dataset.rmRepo);
          renderChips();
        };
      });
    };
    renderChips();

    const addBtn = $("#btn-repo-add-chip");
    if (addBtn) {
      const addRepo = () => {
        const val = $("#drawer-repo-add").value.trim();
        if (!val) return;
        if (!state.editRepos.includes(val)) state.editRepos.push(val);
        $("#drawer-repo-add").value = "";
        renderChips();
      };
      addBtn.onclick = addRepo;
      $("#drawer-repo-add").onkeydown = (ev) => ev.key === "Enter" && (ev.preventDefault(), addRepo());
      $("#btn-repo-save").onclick = async () => {
        await api("/api/memory/repos", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ id: e.id, repos: state.editRepos }),
        });
        toast("Saved repos & queued batasd sync");
        await loadProjects();
        openEntryDrawer(e.id);
      };
    }

    $("#drawer-mute-btn").onclick = async () => {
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
      await loadOverview();
      openEntryDrawer(e.id);
    };
  } catch (err) {
    $("#drawer-title").textContent = "Error";
    $("#drawer-body").innerHTML = \`<div class="err-banner">\${esc(err.message)}</div>\`;
  }
}

function bindEntryActions(root) {
  root.querySelectorAll("[data-open]").forEach((el) => {
    el.onclick = (ev) => {
      ev.stopPropagation();
      openEntryDrawer(el.dataset.open);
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

async function triggerSync(btn) {
  const prev = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Syncing…";
  try {
    const r = await api("/api/batasd/sync", { method: "POST" });
    toast(\`batasd synced: \${r.changed ?? 0} changed, \${r.total ?? "?"} total\`);
    loadOverview();
  } catch (e) {
    toast(\`Sync failed: \${e.message}\`);
  } finally {
    btn.disabled = false;
    btn.textContent = prev;
  }
}

// Wire events
$$(".nav-btn").forEach((b) => (b.onclick = () => setView(b.dataset.view)));
$("#brand-home").onclick = () => setView("overview");
$("#pill-health").onclick = () => setView("health");
$("#btn-top-sim").onclick = () => setView("sim");
$("#btn-ov-sim").onclick = () => setView("sim");
$("#btn-ov-sync").onclick = () => triggerSync($("#btn-ov-sync"));

$$("#ov-chart-metric button").forEach((b) => {
  b.onclick = () => {
    state.ovMetric = b.dataset.metric;
    $$("#ov-chart-metric button").forEach((x) => x.classList.toggle("active", x.dataset.metric === b.dataset.metric));
    renderHourlyChart();
  };
});
$$("#ov-repo-seg button").forEach((b) => {
  b.onclick = () => {
    state.ovRepoFilter = b.dataset.filter;
    $$("#ov-repo-seg button").forEach((x) => x.classList.toggle("active", x.dataset.filter === b.dataset.filter));
    renderOverviewRepoTable();
  };
});
$("#ov-repo-search").oninput = renderOverviewRepoTable;

$$("#sim-event-seg button").forEach((b) => (b.onclick = () => setSimEvent(b.dataset.ev)));
$$("#sim-out-tabs button").forEach((b) => {
  b.onclick = () => {
    state.simOutTab = b.dataset.tab;
    $$("#sim-out-tabs button").forEach((x) => x.classList.toggle("active", x.dataset.tab === b.dataset.tab));
    renderSimOutTab();
  };
});
$("#sim-repo").onchange = () => { if ($("#sim-repo").value) $("#sim-cwd").value = $("#sim-repo").value; };
$("#btn-run-sim").onclick = runSimulation;
$("#btn-sim-reset").onclick = () => {
  state.simPreset = -1;
  renderPresets();
  ["#sim-prompt", "#sim-cmd", "#sim-filepath", "#sim-code", "#sim-reply"].forEach((s) => ($(s).value = ""));
  $("#sim-err").style.display = "none";
};
$("#btn-copy-out").onclick = () => {
  const pre = $("#sim-out-body pre");
  if (!pre) return;
  navigator.clipboard?.writeText(pre.textContent || "");
  toast("Copied to clipboard");
};

$$("#proj-seg button").forEach((b) => {
  b.onclick = () => {
    state.projSeg = b.dataset.seg;
    $$("#proj-seg button").forEach((x) => x.classList.toggle("active", x.dataset.seg === b.dataset.seg));
    renderProjectsTable();
  };
});
$("#proj-sort").onchange = () => { state.projSort = $("#proj-sort").value; renderProjectsTable(); };
$("#proj-search").oninput = renderProjectsTable;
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
$("#btn-sync-batasd").onclick = () => triggerSync($("#btn-sync-batasd"));
$("#btn-mute-add").onclick = async () => {
  const id = $("#mute-add-id").value.trim();
  const reason = $("#mute-add-reason").value.trim() || "muted via batas UI";
  if (!id) return toast("Enter an ID to mute");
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

$("#btn-close-drawer").onclick = () => $("#drawer").classList.remove("open");
$("#drawer").onclick = (e) => e.target === $("#drawer") && $("#drawer").classList.remove("open");
document.addEventListener("keydown", (e) => e.key === "Escape" && $("#drawer").classList.remove("open"));

// Boot
renderPresets();
loadOverviewAndProjects();
</script>
</body>
</html>`;
}
