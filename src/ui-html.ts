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
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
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
    --mint: #16c775;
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
    --shadow-float: 0 14px 36px rgba(16, 24, 40, 0.16);
    --ring: 0 0 0 3px rgba(16, 24, 40, 0.09);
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
  code {
    font-family: var(--mono); font-size: 12px;
    background: var(--surface-subtle); padding: 1px 5px; border-radius: 4px;
    color: var(--ink-2);
  }
  .num { font-variant-numeric: tabular-nums; }
  .mono { font-family: var(--mono); }
  .sr-only {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0;
  }

  /* TOP BAR */
  .topbar {
    position: sticky; top: 0; z-index: 35;
    background: rgba(255, 255, 255, 0.94);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border);
  }
  .topbar-inner {
    max-width: 1380px; margin: 0 auto; padding: 0 24px;
    height: 62px; display: flex; align-items: center; justify-content: space-between; gap: 14px;
  }
  .topbar-left { display: flex; align-items: center; gap: 18px; min-width: 0; }
  .brand {
    display: inline-flex; align-items: center; gap: 9px;
    text-decoration: none; color: var(--ink); font-weight: 800; font-size: 16.5px; letter-spacing: -0.035em;
    border: 0; background: transparent; padding: 2px 4px 2px 0; border-radius: 8px;
    flex-shrink: 0;
  }
  .brand:focus-visible { outline: none; box-shadow: var(--ring); }
  .brand-mark { width: 30px; height: 30px; border-radius: 8px; display: inline-flex; flex-shrink: 0; }
  .brand-mark svg { width: 30px; height: 30px; display: block; }

  .topnav { display: flex; align-items: center; gap: 2px; overflow-x: auto; scrollbar-width: none; }
  .topnav::-webkit-scrollbar { display: none; }
  .nav-btn {
    border: 0; background: transparent; color: var(--ink-2);
    padding: 7px 10px; border-radius: var(--r-ctrl);
    font-size: 13px; font-weight: 500;
    display: inline-flex; align-items: center; gap: 6px;
    white-space: nowrap; flex-shrink: 0;
    transition: background 0.12s, color 0.12s;
  }
  .nav-btn:hover { background: var(--surface-subtle); color: var(--ink); }
  .nav-btn:focus-visible { outline: none; box-shadow: var(--ring); }
  .nav-btn.active { background: var(--obsidian); color: #fff; font-weight: 600; }
  .nav-count {
    font-family: var(--mono); font-size: 10.5px; font-weight: 600;
    color: var(--ink-3); background: var(--surface-subtle);
    padding: 1px 6px; border-radius: 99px;
  }
  .nav-btn.active .nav-count { background: rgba(255,255,255,0.16); color: #e4e7ec; }

  .topbar-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
  .cmd-trigger {
    display: inline-flex; align-items: center; gap: 8px;
    border: 1px solid var(--border-strong); background: var(--surface-subtle);
    color: var(--ink-3); padding: 6px 10px; border-radius: var(--r-ctrl);
    font-size: 12.5px; font-weight: 500; height: 34px;
    transition: background 0.12s, border-color 0.12s, color 0.12s;
  }
  .cmd-trigger:hover { background: #fff; border-color: #98a2b3; color: var(--ink); }
  .cmd-trigger:focus-visible { outline: none; box-shadow: var(--ring); }
  .kbd {
    font-family: var(--mono); font-size: 10.5px; font-weight: 600;
    color: var(--ink-3); background: #fff; border: 1px solid var(--border-strong);
    padding: 1px 5px; border-radius: 5px; line-height: 1.3;
  }
  .status-pill {
    display: inline-flex; align-items: center; gap: 7px;
    border: 1px solid var(--border); background: #fff;
    padding: 5px 10px; border-radius: var(--r-ctrl); height: 34px;
    font-size: 12px; font-weight: 600; color: var(--ink-2);
    white-space: nowrap;
    transition: border-color 0.12s, background 0.12s;
  }
  .status-pill:hover { border-color: var(--border-strong); background: var(--surface-hover); }
  .status-pill:focus-visible { outline: none; box-shadow: var(--ring); }
  .dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; flex-shrink: 0; }
  .dot.ok { background: var(--ok-dot); box-shadow: 0 0 0 2px rgba(23,178,106,0.16); }
  .dot.warn { background: var(--warn-dot); }
  .dot.bad { background: var(--danger-dot); }

  /* SHELL */
  .container { max-width: 1380px; margin: 0 auto; padding: 24px 24px 60px; }
  .view { display: none; }
  .view.active { display: block; }

  .page-head {
    display: flex; align-items: flex-end; justify-content: space-between; gap: 16px;
    margin-bottom: 20px; flex-wrap: wrap;
  }
  .page-title-row { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }
  .page-title { margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.025em; color: var(--ink); }
  .page-count { font-size: 13px; font-weight: 500; color: var(--ink-3); font-variant-numeric: tabular-nums; }
  .page-desc { margin: 4px 0 0; font-size: 13px; color: var(--ink-3); max-width: 780px; }

  /* BUTTONS & CONTROLS */
  .btn {
    border: 1px solid var(--border-strong); background: #fff; color: var(--ink-2);
    padding: 7px 13px; border-radius: var(--r-ctrl); min-height: 36px;
    font-size: 13px; font-weight: 600;
    display: inline-flex; align-items: center; justify-content: center; gap: 7px;
    transition: background 0.12s, border-color 0.12s, color 0.12s, transform 0.06s;
    white-space: nowrap;
  }
  .btn:hover:not(:disabled) { background: var(--surface-hover); border-color: #98a2b3; color: var(--ink); }
  .btn:active:not(:disabled) { transform: translateY(0.5px); }
  .btn:focus-visible { outline: none; box-shadow: var(--ring); }
  .btn:disabled { opacity: 0.48; cursor: not-allowed; }
  .btn-primary { background: var(--obsidian); border-color: var(--obsidian); color: #fff; }
  .btn-primary:hover:not(:disabled) { background: var(--obsidian-hover); border-color: var(--obsidian-hover); color: #fff; }
  .btn-danger { border-color: var(--danger-border); color: var(--danger); background: var(--danger-soft); }
  .btn-danger:hover:not(:disabled) { background: #fee4e2; border-color: #fda29b; color: #912018; }
  .btn-ghost { border-color: transparent; background: transparent; color: var(--ink-3); }
  .btn-ghost:hover:not(:disabled) { background: var(--surface-subtle); color: var(--ink); border-color: transparent; }
  .btn-sm { padding: 5px 10px; font-size: 12px; border-radius: 7px; min-height: 32px; }
  .btn-xs { padding: 3px 8px; font-size: 11.5px; border-radius: 6px; min-height: 26px; }

  .seg {
    display: inline-flex; background: var(--surface-subtle);
    border: 1px solid var(--border); border-radius: var(--r-ctrl);
    padding: 3px; gap: 2px;
  }
  .seg button {
    border: 0; background: transparent; color: var(--ink-3);
    padding: 5px 11px; border-radius: 6px;
    font-size: 12.5px; font-weight: 600; white-space: nowrap;
    transition: background 0.12s, color 0.12s;
  }
  .seg button:hover { color: var(--ink); }
  .seg button:focus-visible { outline: none; box-shadow: var(--ring); }
  .seg button.active {
    background: var(--obsidian); color: #fff;
    box-shadow: 0 1px 2px rgba(16,24,40,0.12);
  }
  .seg.light button.active {
    background: #fff; color: var(--ink);
    box-shadow: 0 1px 3px rgba(16,24,40,0.09);
  }

  /* FORM INPUTS & STYLED SELECTS */
  .input, .select, .textarea {
    width: 100%; border: 1px solid var(--border-strong); border-radius: var(--r-ctrl);
    padding: 7px 11px; background: #fff; font-size: 13px; color: var(--ink);
    min-height: 36px;
    transition: border-color 0.12s, box-shadow 0.12s, background 0.12s;
  }
  .input::placeholder, .textarea::placeholder { color: var(--ink-4); }
  .input:hover:not(:disabled), .select:hover:not(:disabled), .textarea:hover:not(:disabled) { border-color: #98a2b3; }
  .input:focus, .select:focus, .textarea:focus {
    outline: none; border-color: var(--obsidian); box-shadow: var(--ring);
  }
  /* CUSTOM ACCESSIBLE SELECT (replaces native browser dropdown chrome) */
  .cselect-native { display: none; }
  .cselect { position: relative; display: inline-block; width: 100%; }
  .cselect-panel {
    position: absolute; left: 0; top: calc(100% + 5px); z-index: 46;
    min-width: 100%; width: max-content; max-width: 280px;
    background: #fff; border: 1px solid var(--border-strong); border-radius: 12px;
    box-shadow: var(--shadow-float);
    display: none; flex-direction: column; padding: 4px; max-height: 260px; overflow-y: auto;
  }
  .cselect.open .cselect-panel { display: flex; }
  .cselect-check { width: 14px; height: 14px; flex-shrink: 0; color: var(--obsidian); opacity: 0; }
  .combo-opt[aria-selected="true"] .cselect-check { opacity: 1; }
  .cselect.sm .combo-trigger { min-height: 30px; padding: 4px 28px 4px 9px; font-size: 12px; }
  .textarea { min-height: 92px; resize: vertical; line-height: 1.5; padding-top: 9px; padding-bottom: 9px; }
  .field { margin-bottom: 14px; }
  .field label { display: flex; align-items: center; justify-content: space-between; font-size: 12px; font-weight: 600; color: var(--ink-2); margin-bottom: 5px; }

  /* CUSTOM TOGGLE SWITCH */
  .toggle {
    display: inline-flex; align-items: center; gap: 8px;
    font-size: 12.5px; font-weight: 500; color: var(--ink-2);
    cursor: pointer; user-select: none; white-space: nowrap;
  }
  .toggle input {
    appearance: none; -webkit-appearance: none;
    width: 34px; height: 20px; border-radius: 99px;
    background: #d0d5dd; border: 0; position: relative;
    cursor: pointer; flex-shrink: 0; margin: 0;
    transition: background 0.14s;
  }
  .toggle input::after {
    content: ""; position: absolute; top: 2px; left: 2px;
    width: 16px; height: 16px; border-radius: 50%; background: #fff;
    box-shadow: 0 1px 2px rgba(16,24,40,0.2);
    transition: transform 0.14s;
  }
  .toggle input:checked { background: var(--obsidian); }
  .toggle input:checked::after { transform: translateX(14px); }
  .toggle input:focus-visible { outline: none; box-shadow: var(--ring); }

  /* SEARCH BOX WITH INLINE CLEAR */
  .search-box { position: relative; min-width: 210px; display: flex; align-items: center; }
  .search-box .search-ico {
    position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
    color: var(--ink-4); pointer-events: none;
  }
  .search-box input { padding-left: 32px; padding-right: 30px; }
  .search-clear {
    position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
    width: 22px; height: 22px; border-radius: 6px; border: 0;
    background: transparent; color: var(--ink-4);
    display: none; align-items: center; justify-content: center; padding: 0;
    font-size: 14px; line-height: 1;
  }
  .search-clear.show { display: inline-flex; }
  .search-clear:hover { background: var(--surface-subtle); color: var(--ink); }

  /* SEARCHABLE REPO COMBOBOX */
  .combo { position: relative; width: 100%; }
  .combo-trigger {
    width: 100%; min-height: 36px; padding: 6px 32px 6px 11px;
    border: 1px solid var(--border-strong); border-radius: var(--r-ctrl);
    background: #fff; color: var(--ink); font-size: 13px;
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
    text-align: left; position: relative;
    transition: border-color 0.12s, box-shadow 0.12s;
  }
  .combo-trigger:hover { border-color: #98a2b3; }
  .combo-trigger:focus-visible, .combo.open .combo-trigger {
    outline: none; border-color: var(--obsidian); box-shadow: var(--ring);
  }
  .combo-val { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; min-width: 0; }
  .combo-val.placeholder { color: var(--ink-4); }
  .combo-caret {
    position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
    color: var(--ink-3); pointer-events: none; transition: transform 0.14s;
  }
  .combo.open .combo-caret { transform: translateY(-50%) rotate(180deg); }
  .combo-clear {
    position: absolute; right: 28px; top: 50%; transform: translateY(-50%);
    width: 20px; height: 20px; border-radius: 5px; border: 0;
    background: transparent; color: var(--ink-4);
    display: none; align-items: center; justify-content: center; padding: 0;
    font-size: 13px;
  }
  .combo-clear.show { display: inline-flex; }
  .combo-clear:hover { background: var(--surface-subtle); color: var(--ink); }

  .combo-panel {
    position: absolute; left: 0; right: 0; top: calc(100% + 5px); z-index: 45;
    background: #fff; border: 1px solid var(--border-strong); border-radius: 12px;
    box-shadow: var(--shadow-float);
    display: none; flex-direction: column; min-width: 280px; overflow: hidden;
  }
  .combo.open .combo-panel { display: flex; }
  .combo-search-wrap { padding: 8px; border-bottom: 1px solid var(--border); background: var(--surface-hover); }
  .combo-search {
    width: 100%; border: 1px solid var(--border-strong); border-radius: 7px;
    padding: 6px 10px; font-size: 12.5px; background: #fff;
  }
  .combo-search:focus { outline: none; border-color: var(--obsidian); box-shadow: var(--ring); }
  .combo-list { max-height: 256px; overflow-y: auto; padding: 4px; }
  .combo-opt {
    width: 100%; border: 0; background: transparent; text-align: left;
    padding: 7px 10px; border-radius: 7px;
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
    font-size: 12.5px; color: var(--ink);
  }
  .combo-opt:hover, .combo-opt.hi { background: var(--surface-subtle); }
  .combo-opt[aria-selected="true"] { background: #eff6ff; color: #1d4ed8; font-weight: 600; }
  .combo-opt-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
  .combo-opt-meta { display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; font-size: 11px; color: var(--ink-3); }
  .combo-empty { padding: 18px 12px; text-align: center; color: var(--ink-3); font-size: 12.5px; }

  /* ACTIVE FILTER CHIPS */
  .filter-chips {
    display: none; align-items: center; gap: 6px; flex-wrap: wrap;
    margin-bottom: 12px; padding: 8px 10px;
    background: var(--surface-subtle); border: 1px solid var(--border); border-radius: 10px;
    font-size: 12px;
  }
  .filter-chips.show { display: flex; }
  .fchip {
    display: inline-flex; align-items: center; gap: 5px;
    background: #fff; border: 1px solid var(--border-strong); color: var(--ink-2);
    padding: 2px 8px; border-radius: 99px; font-size: 11.5px; font-weight: 500;
  }
  .fchip button {
    border: 0; background: transparent; color: var(--ink-3); padding: 0 2px;
    font-size: 13px; line-height: 1; font-weight: 700;
  }
  .fchip button:hover { color: var(--danger); }

  /* INFO HINT TOOLTIP */
  .hint {
    display: inline-flex; align-items: center; justify-content: center;
    width: 15px; height: 15px; border-radius: 50%;
    border: 1px solid var(--border-strong); color: var(--ink-3);
    font-size: 10px; font-weight: 700; font-family: var(--mono);
    cursor: help; flex-shrink: 0; position: relative;
  }
  .hint:hover { border-color: var(--obsidian); color: var(--obsidian); }

  /* CARDS & GRIDS */
  .card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--r-card); padding: 20px 22px;
    box-shadow: var(--shadow-card);
  }
  .card-head {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    margin-bottom: 14px; flex-wrap: wrap;
  }
  .card-title { margin: 0; font-size: 14.5px; font-weight: 600; letter-spacing: -0.01em; color: var(--ink); }
  .card-sub { margin: 2px 0 0; font-size: 12px; color: var(--ink-3); }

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
  .stat-label { font-size: 12.5px; font-weight: 500; color: var(--ink-3); display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .stat-main { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
  .stat-value { font-size: 30px; font-weight: 700; letter-spacing: -0.03em; line-height: 1.1; font-variant-numeric: tabular-nums; color: var(--ink); }
  .stat-foot { font-size: 12px; color: var(--ink-3); display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

  .bento-main { display: grid; grid-template-columns: 1.75fr 1fr; gap: 16px; margin-bottom: 18px; align-items: stretch; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .grid-sim { display: grid; grid-template-columns: 420px 1fr; gap: 18px; align-items: start; }
  .grid-mcp { display: grid; grid-template-columns: 340px 1fr; gap: 18px; align-items: start; }

  /* PILLS & BADGES */
  .pill {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 2px 8px; border-radius: 99px;
    font-size: 11px; font-weight: 600;
    border: 1px solid var(--border); background: #fff; color: var(--ink-2);
    white-space: nowrap; max-width: 100%;
  }
  .pill-ok { background: var(--ok-soft); border-color: var(--ok-border); color: var(--ok); }
  .pill-warn { background: var(--warn-soft); border-color: var(--warn-border); color: var(--warn); }
  .pill-danger { background: var(--danger-soft); border-color: var(--danger-border); color: var(--danger); }
  .pill-cue { background: var(--accent-soft); border-color: #bfdbfe; color: #1d4ed8; }
  .pill-neutral { background: var(--surface-subtle); border-color: var(--border); color: var(--ink-2); }
  .pill-dark { background: var(--obsidian); border-color: var(--obsidian); color: #fff; }
  .pill-trunc { max-width: 180px; overflow: hidden; text-overflow: ellipsis; display: inline-block; vertical-align: middle; }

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

  .barcode { display: flex; gap: 3px; height: 26px; align-items: stretch; margin: 10px 0 12px; }
  .barcode-tick { flex: 1; border-radius: 2px; min-width: 2px; }
  .legend-row { display: flex; align-items: center; justify-content: space-between; font-size: 12.5px; padding: 5px 6px; border-radius: 6px; }
  .legend-row.clickable:hover { background: var(--surface-subtle); cursor: pointer; }
  .legend-dot { width: 8px; height: 8px; border-radius: 3px; display: inline-block; margin-right: 8px; }

  /* TABLES */
  .toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; flex-wrap: wrap; }
  .toolbar-group { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .table-wrap {
    overflow-x: auto; overscroll-behavior-x: contain;
    border: 1px solid var(--border); border-radius: 12px; background: #fff;
    transition: opacity 0.14s;
  }
  .table-wrap[aria-busy="true"] { opacity: 0.62; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th {
    position: sticky; top: 0; z-index: 2;
    text-align: left; font-size: 11.5px; font-weight: 600; color: var(--ink-3);
    background: var(--surface-subtle); padding: 9px 12px;
    border-bottom: 1px solid var(--border); white-space: nowrap;
  }
  th.r, td.r { text-align: right; }
  td { padding: 10px 12px; border-bottom: 1px solid #f2f4f7; vertical-align: middle; }
  tr:last-child td { border-bottom: 0; }
  tr.clickable:hover td { background: var(--surface-hover); cursor: pointer; }
  .sort-btn {
    border: 0; background: transparent; color: inherit; font: inherit; font-weight: 600;
    padding: 0; display: inline-flex; align-items: center; gap: 4px;
  }
  .sort-btn:hover { color: var(--ink); }
  .sort-btn:focus-visible { outline: none; text-decoration: underline; }
  .sort-ico { font-size: 10px; opacity: 0.45; font-family: var(--mono); }
  th[aria-sort="ascending"] .sort-ico, th[aria-sort="descending"] .sort-ico { opacity: 1; color: var(--obsidian); }

  /* Activity table fixed proportions so Bytes & Latency NEVER clip at desktop */
  .log-table { table-layout: fixed; min-width: 820px; }
  .log-table .col-time { width: 82px; }
  .log-table .col-ev { width: 235px; }
  .log-table .col-repo { width: 175px; }
  .log-table .col-fired { width: auto; }
  .log-table .col-bytes { width: 82px; }
  .log-table .col-ms { width: 84px; }
  .cell-trunc { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .fired-chips { display: flex; flex-wrap: nowrap; gap: 5px; overflow: hidden; align-items: center; }

  .table-foot {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding-top: 12px; font-size: 12.5px; color: var(--ink-3); flex-wrap: wrap;
  }

  .mini-bar { display: inline-flex; align-items: center; gap: 8px; min-width: 120px; }
  .mini-track { flex: 1; height: 6px; background: #eaecf0; border-radius: 99px; overflow: hidden; }
  .mini-fill { height: 100%; background: var(--obsidian); border-radius: 99px; }
  .mini-fill.ok { background: var(--ok-dot); }
  .mini-fill.warn { background: var(--warn-dot); }

  /* TEST SUITE & MCP CARDS */
  .suite-banner {
    display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
    padding: 16px 20px; border-radius: 14px; border: 1px solid var(--border);
    background: #fff; margin-bottom: 16px;
  }
  .suite-banner.pass { border-color: var(--ok-border); background: linear-gradient(90deg, var(--ok-soft) 0%, #fff 42%); }
  .suite-banner.fail { border-color: var(--danger-border); background: linear-gradient(90deg, var(--danger-soft) 0%, #fff 42%); }
  .suite-case {
    border: 1px solid var(--border); border-radius: 12px; background: #fff;
    margin-bottom: 10px; overflow: hidden; transition: border-color 0.12s;
  }
  .suite-case:hover { border-color: var(--border-strong); }
  .suite-case-head {
    padding: 13px 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px;
    cursor: pointer;
  }
  .suite-case-body {
    display: none; padding: 12px 16px 14px; border-top: 1px solid var(--border);
    background: var(--surface-hover);
  }
  .suite-case.open .suite-case-body { display: block; }

  .mcp-tool-btn {
    width: 100%; text-align: left; border: 1px solid var(--border); background: #fff;
    border-radius: 10px; padding: 10px 12px; margin-bottom: 8px;
    transition: border-color 0.12s, background 0.12s;
  }
  .mcp-tool-btn:hover { border-color: var(--border-strong); background: var(--surface-hover); }
  .mcp-tool-btn.active { border-color: var(--obsidian); background: #f8fafc; box-shadow: inset 3px 0 0 var(--obsidian); }
  .mcp-tool-btn.readonly { opacity: 0.72; cursor: default; }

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
    padding: 14px 16px; border-radius: 10px;
    font-family: var(--mono); font-size: 12px; line-height: 1.55;
    overflow-x: auto; white-space: pre-wrap; word-break: break-word;
    max-height: 440px; overflow-y: auto;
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

  /* SLIDE-OVER DRAWER */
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

  /* COMMAND PALETTE (Cmd+K) */
  .cmdk-backdrop {
    position: fixed; inset: 0; background: rgba(16, 24, 40, 0.42);
    backdrop-filter: blur(3px);
    display: none; align-items: flex-start; justify-content: center;
    padding-top: 11vh; z-index: 65;
  }
  .cmdk-backdrop.open { display: flex; }
  .cmdk-dialog {
    width: min(620px, 94vw); background: #fff;
    border: 1px solid var(--border-strong); border-radius: 16px;
    box-shadow: var(--shadow-float); overflow: hidden;
    display: flex; flex-direction: column; max-height: 74vh;
  }
  .cmdk-head {
    display: flex; align-items: center; gap: 10px;
    padding: 13px 16px; border-bottom: 1px solid var(--border);
  }
  .cmdk-input {
    border: 0; outline: none; flex: 1; font-size: 14.5px; background: transparent; color: var(--ink);
  }
  .cmdk-list { overflow-y: auto; padding: 8px; flex: 1; }
  .cmdk-group {
    font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;
    color: var(--ink-4); padding: 8px 10px 4px;
  }
  .cmdk-item {
    width: 100%; border: 0; background: transparent; text-align: left;
    padding: 9px 11px; border-radius: 9px;
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
    font-size: 13px; color: var(--ink);
  }
  .cmdk-item:hover, .cmdk-item.hi { background: var(--surface-subtle); }
  .cmdk-item.hi { color: var(--obsidian); font-weight: 600; }
  .cmdk-foot {
    padding: 9px 14px; border-top: 1px solid var(--border); background: var(--surface-hover);
    display: flex; align-items: center; justify-content: space-between; font-size: 11.5px; color: var(--ink-3);
  }

  /* TOAST WITH UNDO */
  .toast {
    position: fixed; bottom: 20px; right: 20px;
    background: var(--obsidian); color: #fff;
    border: 1px solid #344054;
    padding: 10px 14px; border-radius: 10px;
    font-size: 12.5px; font-weight: 500;
    box-shadow: var(--shadow-float);
    display: none; align-items: center; gap: 10px; z-index: 70;
  }
  .toast.show { display: inline-flex; }
  .toast-undo {
    border: 1px solid rgba(255,255,255,0.28); background: rgba(255,255,255,0.12);
    color: #fff; padding: 3px 9px; border-radius: 6px; font-size: 11.5px; font-weight: 600;
  }
  .toast-undo:hover { background: rgba(255,255,255,0.22); }

  .row { display: flex; align-items: center; gap: 8px; }
  .between { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  .wrap { flex-wrap: wrap; }
  .muted { color: var(--ink-3); font-size: 12px; }
  .kv-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 16px; }
  .kv-box { padding: 10px 12px; border: 1px solid var(--border); border-radius: 10px; background: var(--surface-hover); }
  .kv-label { font-size: 11px; color: var(--ink-3); font-weight: 600; text-transform: uppercase; letter-spacing: 0.03em; }
  .kv-val { font-size: 13.5px; font-weight: 600; margin-top: 2px; word-break: break-all; }

  @media (max-width: 1100px) {
    .topbar-inner { padding: 8px 16px; height: auto; flex-wrap: wrap; }
    .container { padding: 18px 16px 44px; }
    .stat-grid, .bento-main, .grid-2, .grid-sim, .grid-mcp { grid-template-columns: 1fr; }
  }
</style>
</head>
<body>

<header class="topbar">
  <div class="topbar-inner">
    <div class="topbar-left">
      <button class="brand" id="brand-home" type="button" title="batas Guardrail Workbench">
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
        <span>batas</span>
      </button>
      <nav class="topnav" aria-label="Primary">
        <button class="nav-btn active" data-view="overview" aria-current="page">Overview</button>
        <button class="nav-btn" data-view="sim">Test Suite</button>
        <button class="nav-btn" data-view="projects">Projects <span class="nav-count" id="nav-projects">–</span></button>
        <button class="nav-btn" data-view="explorer">Explorer <span class="nav-count" id="nav-entries">–</span></button>
        <button class="nav-btn" data-view="logs">Activity <span class="nav-count" id="nav-logs">–</span></button>
        <button class="nav-btn" data-view="health">MCP &amp; Health <span class="nav-count" id="nav-mutes">–</span></button>
      </nav>
    </div>
    <div class="topbar-right">
      <button class="cmd-trigger" id="btn-cmdk" type="button" title="Jump to repos, entries, or actions (Cmd+K)">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <span>Search…</span>
        <span class="kbd">⌘K</span>
      </button>
      <button class="status-pill" id="pill-health" type="button" title="Inspect MCP server and batasd health">
        <span class="dot warn" id="dot-mcp"></span><span id="lbl-mcp">MCP</span>
        <span style="color:var(--border-strong)">·</span>
        <span class="dot warn" id="dot-batasd"></span><span class="mono" id="lbl-batasd">batasd</span>
      </button>
      <button class="btn btn-primary btn-sm" id="btn-top-tests" type="button">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        Run Tests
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
        <p class="page-desc">Live project isolation, 24-hour hook telemetry, and context budget footprint across every indexed repository.</p>
      </div>
      <div class="row wrap">
        <button class="btn" id="btn-ov-sync" type="button">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>
          Sync batasd
        </button>
        <button class="btn btn-primary" id="btn-ov-sim" type="button">Run Isolation Suite</button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card lead">
        <div class="stat-label">
          <span>Hook invocations (24h)</span>
          <span class="row" style="gap:5px">
            <span class="muted mono" id="ov-latency-badge">p50 —</span>
            <span class="hint" title="p50 is median hook latency; p95 is 95th percentile. Target is under 60ms / 150ms.">i</span>
          </span>
        </div>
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
          <span class="pill pill-neutral num" id="ov-bound-pill" title="Memories explicitly shared with another repo via frontmatter repos:">– bound</span>
        </div>
        <div class="stat-foot" id="ov-iso-foot">Memories scoped per repo &amp; worktree</div>
      </div>
      <div class="stat-card">
        <div class="stat-label"><span>Avg injected context</span><span class="muted mono" id="ov-cap-lbl">cap 62.5 KB</span></div>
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
            <p class="card-sub">Live from <code>hook.log.jsonl</code> — hover any hour for latency &amp; injected bytes</p>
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
          <p class="card-sub">Click any row to inspect its own memories, explicit <code>repos:</code> bindings, and walled-off foreign count.</p>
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
          <svg class="search-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input class="input" id="ov-repo-search" placeholder="Search repository…" aria-label="Search repository" />
          <button class="search-clear" id="ov-repo-clear" type="button" aria-label="Clear repository search">&times;</button>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th data-ov-sort="name" aria-sort="none"><button class="sort-btn" type="button">Repository <span class="sort-ico">↕</span></button></th>
              <th>Isolation</th>
              <th class="r" data-ov-sort="ownMemories" aria-sort="none"><button class="sort-btn" type="button">Own <span class="sort-ico">↕</span></button></th>
              <th class="r" data-ov-sort="boundMemories" aria-sort="none"><button class="sort-btn" type="button">Bound <span class="sort-ico">↕</span></button></th>
              <th data-ov-sort="excludedMemories" aria-sort="none"><button class="sort-btn" type="button">Foreign walled off <span class="sort-ico">↕</span></button></th>
              <th class="r" data-ov-sort="recentFires24h" aria-sort="descending"><button class="sort-btn" type="button">24h fires <span class="sort-ico">↓</span></button></th>
              <th class="r">Action</th>
            </tr>
          </thead>
          <tbody id="ov-repo-tbody"><tr><td colspan="7" class="muted">Loading repositories…</td></tr></tbody>
        </table>
      </div>
    </div>
  </section>

  <!-- 2. TEST SUITE & SIMULATOR -->
  <section class="view" id="view-sim">
    <div class="page-head">
      <div>
        <h1 class="page-title">Test Suite &amp; Hook Simulator</h1>
        <p class="page-desc">Run the live 8-case isolation &amp; guardrail suite or interactively dry-run any prompt, Bash command, file edit, or Stop reply — zero side effects on active sessions.</p>
      </div>
      <div class="row wrap">
        <div class="seg light" id="sim-sub-seg">
          <button type="button" data-sub="suite" class="active">Automated Suite (8)</button>
          <button type="button" data-sub="interactive">Interactive Simulator</button>
        </div>
        <button class="btn btn-primary" id="btn-suite-run" type="button">Run all 8 tests</button>
      </div>
    </div>

    <!-- SUB-MODE A: AUTOMATED SUITE -->
    <div id="sim-sub-suite">
      <div class="suite-banner" id="suite-banner">
        <div>
          <div class="row wrap" style="gap:10px">
            <span class="pill pill-neutral" id="suite-status-pill">Ready</span>
            <strong style="font-size:15px" id="suite-headline">Run 8 live verification assertions against production corpus &amp; batasd</strong>
          </div>
          <div class="muted" id="suite-subline" style="margin-top:4px">Tests TurboEA real leak, 5-repo mega-bomb, cc-toriq trigger isolation, Funnel FE cue/binding, Mendadak POS own memories, Bash destructive guard, and cross-project MCP recall.</div>
        </div>
        <div class="row wrap">
          <div class="seg light" id="suite-cat-seg">
            <button type="button" data-cat="all" class="active">All</button>
            <button type="button" data-cat="isolation">Isolation</button>
            <button type="button" data-cat="binding">Binding</button>
            <button type="button" data-cat="guard">Guard</button>
            <button type="button" data-cat="recall">Recall</button>
          </div>
        </div>
      </div>
      <div id="suite-err" class="err-banner" style="display:none"></div>
      <div id="suite-list">
        <div class="empty">
          Click <b>Run all 8 tests</b> to execute the live isolation &amp; guardrail suite against your current rules, memories, and <code>batasd</code> index.
        </div>
      </div>
    </div>

    <!-- SUB-MODE B: INTERACTIVE SIMULATOR -->
    <div id="sim-sub-interactive" style="display:none">
      <div class="presets" id="sim-presets"></div>

      <div class="grid-sim">
        <div class="card">
          <div class="card-head">
            <h2 class="card-title">Simulation input</h2>
            <div class="row">
              <span class="pill pill-neutral mono" id="sim-event-pill">prompt</span>
              <button class="btn btn-xs btn-ghost" id="btn-sim-reset" type="button">Reset</button>
            </div>
          </div>
          <div class="field">
            <label><span>Target repository</span><span class="muted">155+ searchable</span></label>
            <div id="sim-repo-combo"></div>
          </div>
          <div class="field">
            <label for="sim-cwd"><span>Working directory</span><span class="muted">supports worktrees</span></label>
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

          <div id="sim-prompt-opts" class="row wrap" style="margin-bottom:14px;gap:14px">
            <label class="toggle"><input type="checkbox" id="sim-semantic" checked /> Live batasd semantic</label>
            <label class="toggle"><input type="checkbox" id="sim-followup" /> Follow-up turn</label>
          </div>

          <button class="btn btn-primary" id="btn-run-sim" style="width:100%" type="button">Run simulation</button>
        </div>

        <div>
          <div id="sim-err" class="err-banner" style="display:none"></div>

          <div class="grid-2" style="margin-bottom:16px">
            <div class="card">
              <div class="between" style="margin-bottom:6px">
                <span class="muted" style="font-weight:600">Resolved scope &amp; isolation</span>
                <span class="pill pill-neutral mono" id="sim-repo-badge">—</span>
              </div>
              <div class="row wrap" style="gap:16px;margin-top:4px">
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
    </div>
  </section>

  <!-- 3. PROJECTS & SCOPE -->
  <section class="view" id="view-projects">
    <div class="page-head">
      <div>
        <h1 class="page-title">Projects &amp; Scope Matrix</h1>
        <p class="page-desc">Every repository under Brighty &amp; Personal roots — click any column header to sort, or click a row to inspect scope in a slide-over drawer.</p>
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
          <div class="search-box">
            <svg class="search-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input class="input" id="proj-search" placeholder="Filter repo or path…" aria-label="Filter projects" />
            <button class="search-clear" id="proj-search-clear" type="button" aria-label="Clear project filter">&times;</button>
          </div>
        </div>
      </div>
      <div class="filter-chips" id="proj-active-chips"></div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th data-proj-sort="name" aria-sort="none"><button class="sort-btn" type="button">Repository <span class="sort-ico">↕</span></button></th>
              <th>Status</th>
              <th class="r" data-proj-sort="ownMemories" aria-sort="none"><button class="sort-btn" type="button">Own <span class="sort-ico">↕</span></button></th>
              <th class="r" data-proj-sort="boundMemories" aria-sort="none"><button class="sort-btn" type="button">Bound <span class="sort-ico">↕</span></button></th>
              <th class="r" data-proj-sort="projectRules" aria-sort="none"><button class="sort-btn" type="button">Rules <span class="sort-ico">↕</span></button></th>
              <th data-proj-sort="excludedMemories" aria-sort="none"><button class="sort-btn" type="button">Walled off <span class="sort-ico">↕</span></button></th>
              <th class="r" data-proj-sort="recentFires24h" aria-sort="descending"><button class="sort-btn" type="button">24h fires <span class="sort-ico">↓</span></button></th>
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
        <p class="page-desc">Search locally (live debounced) or via live <code>batasd</code> vectors across the entire corpus. Click any row to edit <code>repos:</code> bindings or mute permanently.</p>
      </div>
    </div>
    <div class="card">
      <div class="toolbar">
        <div class="search-box" style="flex:1;min-width:250px">
          <svg class="search-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input class="input" id="exp-q" placeholder="Search id, title, trigger, body, or semantic meaning…" aria-label="Search corpus entries" />
          <button class="search-clear" id="exp-q-clear" type="button" aria-label="Clear search">&times;</button>
        </div>
        <div class="seg light" id="exp-mode">
          <button type="button" data-mode="local" class="active">Local</button>
          <button type="button" data-mode="semantic">Semantic (batasd)</button>
        </div>
        <select class="select" id="exp-kind" style="width:148px" aria-label="Filter by kind">
          <option value="">All kinds</option>
          <option value="memory" selected>memory</option>
          <option value="rule">rule</option>
          <option value="project-rule">project-rule</option>
          <option value="context">context</option>
          <option value="reference">reference</option>
          <option value="progress">progress</option>
          <option value="changelog">changelog</option>
        </select>
        <div class="search-box" style="min-width:175px;width:185px">
          <svg class="search-ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-6l-2-2H5a2 2 0 0 0-2 2z"/></svg>
          <input class="input" id="exp-scope" placeholder="Scope / repo" aria-label="Scope filter" />
          <button class="search-clear" id="exp-scope-clear" type="button" aria-label="Clear scope filter">&times;</button>
        </div>
        <button class="btn btn-primary" id="btn-exp-search" type="button">Search</button>
      </div>
      <div class="filter-chips" id="exp-active-chips"></div>
      <div id="exp-err" class="err-banner" style="display:none"></div>
      <div class="between" style="margin-bottom:10px">
        <div class="muted" id="exp-meta"></div>
      </div>
      <div class="table-wrap" id="exp-table-wrap">
        <table>
          <thead><tr><th>Entry</th><th style="width:185px">Scope</th><th style="width:260px">Bindings &amp; triggers</th><th class="r" style="width:110px">Status</th></tr></thead>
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
        <p class="page-desc">Real-time hook executions from <code>~/.batas/hook.log.jsonl</code> across Antigravity, Claude Code, and Cursor. Click any row to inspect full event details.</p>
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
        <div class="stat-label">
          <span>Hook latency</span>
          <span class="row" style="gap:5px"><span class="muted">target &lt;60 / 150 ms</span><span class="hint" title="p50 median and p95 tail execution time for the filtered hook calls.">i</span></span>
        </div>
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
          <select class="select" id="log-hours" style="width:112px" aria-label="Time window">
            <option value="1">Last 1h</option>
            <option value="24" selected>Last 24h</option>
            <option value="72">Last 72h</option>
            <option value="168">Last 7d</option>
          </select>
          <select class="select" id="log-client" style="width:132px" aria-label="Client filter">
            <option value="">All clients</option>
            <option value="antigravity">antigravity</option>
            <option value="claude">claude</option>
            <option value="cursor">cursor</option>
          </select>
          <select class="select" id="log-event" style="width:170px" aria-label="Event filter">
            <option value="">All events</option>
            <option value="UserPromptSubmit">UserPromptSubmit</option>
            <option value="PreToolUse">PreToolUse</option>
            <option value="PostToolUse">PostToolUse</option>
            <option value="PostToolUseFailure">PostToolUseFailure</option>
            <option value="Stop">Stop</option>
          </select>
          <div id="log-repo-combo" style="width:205px"></div>
          <label class="toggle"><input type="checkbox" id="log-fired-only" checked /> Fired only</label>
        </div>
        <div class="search-box" style="min-width:225px">
          <svg class="search-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input class="input" id="log-q" placeholder="Search id, tool, session…" aria-label="Search activity log" />
          <button class="search-clear" id="log-q-clear" type="button" aria-label="Clear log search">&times;</button>
        </div>
      </div>
      <div class="filter-chips" id="log-active-chips"></div>
      <div class="table-wrap" id="log-table-wrap">
        <table class="log-table">
          <thead>
            <tr>
              <th class="col-time" data-log-sort="ts" aria-sort="descending"><button class="sort-btn" type="button">Time <span class="sort-ico">↓</span></button></th>
              <th class="col-ev">Client &amp; event</th>
              <th class="col-repo">Repo</th>
              <th class="col-fired">Fired items</th>
              <th class="r col-bytes" data-log-sort="bytes" aria-sort="none"><button class="sort-btn" type="button">Bytes <span class="sort-ico">↕</span></button></th>
              <th class="r col-ms" data-log-sort="ms" aria-sort="none"><button class="sort-btn" type="button">Latency <span class="sort-ico">↕</span></button></th>
            </tr>
          </thead>
          <tbody id="log-tbody"><tr><td colspan="6" class="muted">Loading…</td></tr></tbody>
        </table>
      </div>
      <div class="table-foot">
        <div id="log-page-info" class="num">Showing 0–0 of 0</div>
        <div class="row">
          <select class="select" id="log-limit" style="width:96px;min-height:30px;padding:4px 26px 4px 8px;font-size:12px" aria-label="Rows per page">
            <option value="25">25 / pg</option>
            <option value="50" selected>50 / pg</option>
            <option value="100">100 / pg</option>
          </select>
          <button class="btn btn-sm" id="btn-log-prev" type="button" disabled>Prev</button>
          <button class="btn btn-sm" id="btn-log-next" type="button" disabled>Next</button>
        </div>
      </div>
    </div>
  </section>

  <!-- 6. MCP & SYSTEM HEALTH -->
  <section class="view" id="view-health">
    <div class="page-head">
      <div>
        <h1 class="page-title">MCP Playground &amp; System Health</h1>
        <p class="page-desc">Invoke live MCP tools (<code>recall</code>, <code>check</code>, <code>get</code>, <code>status</code>), inspect active limits, manage permanent mutes, and sync <code>batasd</code>.</p>
      </div>
      <div class="row wrap">
        <button class="btn" id="btn-sync-batasd" type="button">Sync batasd now</button>
        <button class="btn btn-primary" id="btn-refresh-health" type="button">Refresh</button>
      </div>
    </div>

    <!-- MCP PLAYGROUND -->
    <div class="card" style="margin-bottom:18px">
      <div class="card-head">
        <div>
          <h2 class="card-title">Live MCP Tool Workbench</h2>
          <p class="card-sub">Shared HTTP MCP server at <code id="mcp-endpoint-code">http://127.0.0.1:3481/mcp</code> — test any read tool directly against live corpus &amp; vectors.</p>
        </div>
        <div class="row wrap">
          <span class="pill pill-ok" id="mcp-live-badge"><span class="dot ok"></span>Live</span>
          <button class="btn btn-xs" id="btn-mcp-copy-url" type="button">Copy endpoint</button>
          <button class="btn btn-xs" id="btn-mcp-copy-curl" type="button">Copy JSON-RPC curl</button>
        </div>
      </div>

      <div class="grid-mcp">
        <div>
          <div class="muted" style="font-weight:600;margin-bottom:8px">Registered MCP Tools (8)</div>
          <div id="mcp-tools-list"><div class="muted">Loading MCP tool catalog…</div></div>
        </div>

        <div>
          <div class="between wrap" style="margin-bottom:10px">
            <div class="row">
              <strong class="mono" style="font-size:14.5px" id="mcp-sel-name">recall</strong>
              <span class="pill pill-ok" id="mcp-sel-badge">Always loaded</span>
            </div>
            <div class="row wrap" id="mcp-quick-chips"></div>
          </div>
          <div class="muted" id="mcp-sel-desc" style="margin-bottom:12px"></div>

          <div id="mcp-form-recall">
            <div class="field">
              <label for="mcp-recall-q">Semantic query</label>
              <input class="input" id="mcp-recall-q" placeholder="e.g. dashboard artsy otofiliate, whatsapp gowa, migration rollback" value="dashboard artsy otofiliate karya seni" />
            </div>
            <div class="row wrap" style="margin-bottom:12px">
              <div style="flex:1;min-width:140px">
                <label class="muted" style="display:block;font-weight:600;margin-bottom:4px" for="mcp-recall-kind">Kind</label>
                <select class="select" id="mcp-recall-kind">
                  <option value="">All kinds</option>
                  <option value="memory" selected>memory</option>
                  <option value="rule">rule</option>
                  <option value="project-rule">project-rule</option>
                  <option value="context">context</option>
                  <option value="progress">progress</option>
                </select>
              </div>
              <div style="flex:1;min-width:150px">
                <label class="muted" style="display:block;font-weight:600;margin-bottom:4px" for="mcp-recall-scope">Scope (optional)</label>
                <input class="input" id="mcp-recall-scope" placeholder="e.g. global or repo name" />
              </div>
              <div style="width:92px">
                <label class="muted" style="display:block;font-weight:600;margin-bottom:4px" for="mcp-recall-limit">Limit</label>
                <input class="input num" id="mcp-recall-limit" type="number" min="1" max="25" value="6" />
              </div>
            </div>
          </div>

          <div id="mcp-form-check" style="display:none">
            <div class="field">
              <label for="mcp-check-cmd">Command (optional)</label>
              <input class="input mono" id="mcp-check-cmd" placeholder="git reset --hard HEAD~1" value="git reset --hard HEAD~1" />
            </div>
            <div class="grid-2" style="gap:10px;margin-bottom:12px">
              <div>
                <label class="muted" style="display:block;font-weight:600;margin-bottom:4px" for="mcp-check-file">File path (optional)</label>
                <input class="input mono" id="mcp-check-file" placeholder="/path/to/file.ts" />
              </div>
              <div>
                <label class="muted" style="display:block;font-weight:600;margin-bottom:4px" for="mcp-check-intent">Intent (optional)</label>
                <input class="input" id="mcp-check-intent" placeholder="force push / drop table / deploy" />
              </div>
            </div>
          </div>

          <div id="mcp-form-get" style="display:none">
            <div class="field">
              <label for="mcp-get-id">Entry ID</label>
              <input class="input mono" id="mcp-get-id" placeholder="gotcha:B1 or memory:..." value="lessons:C18" />
            </div>
          </div>

          <div id="mcp-form-status" style="display:none">
            <div class="muted" style="margin-bottom:12px">Returns live MCP endpoint stats, <code>batasd</code> vector index status, corpus counts, and active injection limits.</div>
          </div>

          <div class="row wrap" style="margin-bottom:14px">
            <button class="btn btn-primary" id="btn-mcp-run" type="button">Run MCP Tool</button>
            <span class="muted mono" id="mcp-run-meta"></span>
            <label class="toggle" style="margin-left:auto"><input type="checkbox" id="mcp-raw-toggle" /> Raw JSON</label>
          </div>

          <div id="mcp-err" class="err-banner" style="display:none"></div>
          <div id="mcp-output"><div class="empty">Select a tool and click <b>Run MCP Tool</b> to execute against the live server.</div></div>
        </div>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:16px">
      <div class="card">
        <div class="card-head"><h2 class="card-title">Live daemons &amp; corpus</h2></div>
        <div id="health-daemons" class="muted">Loading…</div>
      </div>
      <div class="card">
        <div class="card-head">
          <h2 class="card-title">Active injection &amp; semantic limits</h2>
          <span class="hint" title="minGap and memoryGap control how strongly the top semantic hit must beat the corpus floor before auto-injecting.">i</span>
        </div>
        <div id="health-limits" class="muted">Loading…</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-head"><h2 class="card-title">Permanent mutes</h2></div>
        <div class="row wrap" style="margin-bottom:12px">
          <input class="input mono" id="mute-add-id" placeholder="cue:repo:cc-toriq or memory:…" style="flex:1;min-width:180px" />
          <input class="input" id="mute-add-reason" placeholder="Reason" style="width:150px" />
          <button class="btn btn-danger" id="btn-mute-add" type="button">Mute ID</button>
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

<!-- SLIDE-OVER DRAWER (Project Scope, Entry Inspector, Log Event Inspector) -->
<div class="drawer-backdrop" id="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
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

<!-- COMMAND PALETTE (Cmd+K) -->
<div class="cmdk-backdrop" id="cmdk" role="dialog" aria-modal="true" aria-label="Command palette">
  <div class="cmdk-dialog">
    <div class="cmdk-head">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--ink-3)" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
      <input class="cmdk-input" id="cmdk-input" placeholder="Jump to view, repository, entry, or run action…" autocomplete="off" />
      <span class="kbd">Esc</span>
    </div>
    <div class="cmdk-list" id="cmdk-list"></div>
    <div class="cmdk-foot">
      <span><span class="kbd">↑</span> <span class="kbd">↓</span> navigate · <span class="kbd">↵</span> open</span>
      <span id="cmdk-count">Ready</span>
    </div>
  </div>
</div>

<!-- TOAST WITH OPTIONAL UNDO -->
<div class="toast" id="toast" role="status" aria-live="polite">
  <span class="dot ok" id="toast-dot"></span>
  <span id="toast-txt"></span>
  <button class="toast-undo" id="toast-undo" type="button" style="display:none">Undo</button>
</div>

<script>
const state = {
  view: "overview",
  overview: null,
  projects: [],
  ovMetric: "calls",
  ovRepoFilter: "all",
  ovSort: { key: "recentFires24h", dir: "desc" },
  projSeg: "",
  projSort: { key: "recentFires24h", dir: "desc" },
  simSub: "suite",
  simEvent: "prompt",
  simOutTab: "injected",
  simPreset: -1,
  simResult: null,
  suiteResult: null,
  suiteCat: "all",
  expMode: "local",
  logSort: { key: "ts", dir: "desc" },
  logOffset: 0,
  logTotal: 0,
  logRows: [],
  logRepo: "",
  logSession: "",
  logsTimer: null,
  mcpInfo: null,
  mcpTool: "recall",
  mcpLastResult: null,
  editRepos: [],
  lastFocus: null,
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

function debounce(fn, wait = 250) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}

let toastUndoFn = null;
function toast(msg, opts = {}) {
  $("#toast-txt").textContent = msg;
  const dot = $("#toast-dot");
  dot.className = "dot " + (opts.tone === "warn" ? "warn" : opts.tone === "bad" ? "bad" : "ok");
  const undoBtn = $("#toast-undo");
  if (opts.onUndo) {
    toastUndoFn = opts.onUndo;
    undoBtn.textContent = opts.undoLabel || "Undo";
    undoBtn.style.display = "inline-flex";
  } else {
    toastUndoFn = null;
    undoBtn.style.display = "none";
  }
  const el = $("#toast");
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), opts.onUndo ? 5200 : 2800);
}
$("#toast-undo").addEventListener("click", async () => {
  const fn = toastUndoFn;
  $("#toast").classList.remove("show");
  toastUndoFn = null;
  if (fn) await fn();
});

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

/* ---------- SEARCHABLE REPO COMBOBOX ---------- */
const comboInstances = new Set();
function createRepoCombobox(mountEl, opts = {}) {
  const uid = "cb-" + Math.random().toString(36).slice(2, 8);
  const allowClear = !!opts.allowClear;
  const placeholder = opts.placeholder || "Select repository…";
  let value = opts.value || "";
  let query = "";
  let hiIdx = 0;
  let open = false;

  mountEl.innerHTML = \`
    <div class="combo" id="\${uid}">
      <button type="button" class="combo-trigger" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="\${uid}-list">
        <span class="combo-val placeholder">\${esc(placeholder)}</span>
        <svg class="combo-caret" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m6 9 6 6 6-6"/></svg>
      </button>
      \${allowClear ? '<button type="button" class="combo-clear" aria-label="Clear repository">&times;</button>' : ''}
      <div class="combo-panel">
        <div class="combo-search-wrap">
          <input class="combo-search" type="text" placeholder="Type repo name or Brighty/Personal…" aria-label="Search repositories" autocomplete="off" />
        </div>
        <div class="combo-list" id="\${uid}-list" role="listbox"></div>
      </div>
    </div>\`;

  const root = mountEl.querySelector(".combo");
  const trig = root.querySelector(".combo-trigger");
  const valEl = root.querySelector(".combo-val");
  const clearBtn = root.querySelector(".combo-clear");
  const searchEl = root.querySelector(".combo-search");
  const listEl = root.querySelector(".combo-list");

  function filtered() {
    const q = query.trim().toLowerCase();
    return state.projects.filter((p) => !q || p.name.toLowerCase().includes(q) || p.segment.toLowerCase().includes(q) || p.path.toLowerCase().includes(q));
  }

  function renderTrigger() {
    if (value) {
      const p = state.projects.find((x) => x.name === value);
      valEl.textContent = p ? \`\${p.name} (\${p.segment})\` : value;
      valEl.classList.remove("placeholder");
      if (clearBtn) clearBtn.classList.add("show");
    } else {
      valEl.textContent = placeholder;
      valEl.classList.add("placeholder");
      if (clearBtn) clearBtn.classList.remove("show");
    }
  }

  function renderList() {
    const items = filtered();
    if (!items.length) {
      listEl.innerHTML = \`<div class="combo-empty">No repos match <b>\${esc(query)}</b><div style="margin-top:8px"><button type="button" class="btn btn-xs" data-cb-reset>Clear search</button></div></div>\`;
      listEl.querySelector("[data-cb-reset]")?.addEventListener("click", () => {
        query = ""; searchEl.value = ""; hiIdx = 0; renderList(); searchEl.focus();
      });
      return;
    }
    if (hiIdx >= items.length) hiIdx = 0;
    if (hiIdx < 0) hiIdx = items.length - 1;
    listEl.innerHTML = items.slice(0, 80).map((p, i) => \`
      <button type="button" class="combo-opt \${i === hiIdx ? "hi" : ""}" id="\${uid}-opt-\${i}" role="option" aria-selected="\${p.name === value}" data-val="\${esc(p.name)}">
        <span class="combo-opt-name">\${esc(p.name)}</span>
        <span class="combo-opt-meta">
          <span class="pill pill-neutral" style="padding:1px 6px;font-size:10px">\${esc(p.segment)}</span>
          <span class="mono">\${p.ownMemories}o/\${p.boundMemories}b</span>
        </span>
      </button>\`).join("");
    trig.setAttribute("aria-activedescendant", \`\${uid}-opt-\${hiIdx}\`);
    listEl.querySelectorAll(".combo-opt").forEach((btn, i) => {
      btn.addEventListener("click", () => selectVal(btn.dataset.val || ""));
      btn.addEventListener("mouseenter", () => {
        hiIdx = i;
        listEl.querySelectorAll(".combo-opt").forEach((b, j) => b.classList.toggle("hi", j === i));
      });
    });
  }

  function setOpen(next) {
    if (next) {
      comboInstances.forEach((c) => { if (c !== apiObj) c.close(); });
    }
    open = next;
    root.classList.toggle("open", open);
    trig.setAttribute("aria-expanded", String(open));
    if (open) {
      query = "";
      searchEl.value = "";
      hiIdx = 0;
      renderList();
      setTimeout(() => searchEl.focus(), 0);
    }
  }

  function selectVal(v) {
    value = v;
    renderTrigger();
    setOpen(false);
    trig.focus();
    const repoObj = state.projects.find((x) => x.name === v) || null;
    if (opts.onChange) opts.onChange(v, repoObj);
  }

  trig.addEventListener("click", () => setOpen(!open));
  trig.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(true); }
  });
  if (clearBtn) {
    clearBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      selectVal("");
    });
  }
  searchEl.addEventListener("input", () => { query = searchEl.value; hiIdx = 0; renderList(); });
  searchEl.addEventListener("keydown", (e) => {
    const items = filtered().slice(0, 80);
    if (e.key === "ArrowDown") { e.preventDefault(); hiIdx = Math.min(items.length - 1, hiIdx + 1); renderList(); listEl.querySelector(".combo-opt.hi")?.scrollIntoView({ block: "nearest" }); }
    else if (e.key === "ArrowUp") { e.preventDefault(); hiIdx = Math.max(0, hiIdx - 1); renderList(); listEl.querySelector(".combo-opt.hi")?.scrollIntoView({ block: "nearest" }); }
    else if (e.key === "Enter") { e.preventDefault(); if (items[hiIdx]) selectVal(items[hiIdx].name); }
    else if (e.key === "Escape") { e.preventDefault(); setOpen(false); trig.focus(); }
  });

  const apiObj = {
    getValue: () => value,
    setValue: (v, silent = false) => {
      value = v || "";
      renderTrigger();
      if (!silent && opts.onChange) opts.onChange(value, state.projects.find((x) => x.name === value) || null);
    },
    refresh: () => { renderTrigger(); if (open) renderList(); },
    close: () => { if (open) setOpen(false); },
    el: root,
  };
  comboInstances.add(apiObj);
  renderTrigger();
  return apiObj;
}

/* ---------- CUSTOM ACCESSIBLE SELECT (progressive enhancement over <select>) ---------- */
const cselectRegistry = new Map();
function enhanceSelect(sel) {
  if (!sel || cselectRegistry.has(sel)) return;
  const uid = "cs-" + Math.random().toString(36).slice(2, 8);
  const inlineStyle = sel.getAttribute("style") || "";
  const isSm = inlineStyle.includes("min-height:30px") || sel.id === "log-limit";
  const widthMatch = inlineStyle.match(/width:\s*([^;]+)/);
  const wrap = document.createElement("div");
  wrap.className = "cselect" + (isSm ? " sm" : "");
  if (widthMatch) wrap.style.width = widthMatch[1];
  sel.parentNode.insertBefore(wrap, sel);
  wrap.appendChild(sel);
  sel.classList.add("cselect-native");

  const trig = document.createElement("button");
  trig.type = "button";
  trig.className = "combo-trigger";
  trig.setAttribute("role", "combobox");
  trig.setAttribute("aria-haspopup", "listbox");
  trig.setAttribute("aria-expanded", "false");
  trig.setAttribute("aria-controls", uid + "-list");
  if (sel.getAttribute("aria-label")) trig.setAttribute("aria-label", sel.getAttribute("aria-label"));
  trig.innerHTML = '<span class="combo-val"></span><svg class="combo-caret" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m6 9 6 6 6-6"/></svg>';

  const panel = document.createElement("div");
  panel.className = "cselect-panel";
  panel.id = uid + "-list";
  panel.setAttribute("role", "listbox");

  wrap.appendChild(trig);
  wrap.appendChild(panel);
  const valEl = trig.querySelector(".combo-val");
  let open = false;
  let hiIdx = 0;

  function sync() {
    const opt = sel.options[sel.selectedIndex];
    valEl.textContent = opt ? opt.textContent : "";
  }

  function renderPanel() {
    const opts = [...sel.options];
    if (hiIdx < 0 || hiIdx >= opts.length) hiIdx = Math.max(0, sel.selectedIndex);
    panel.innerHTML = opts.map((o, i) => \`
      <button type="button" class="combo-opt \${i === hiIdx ? "hi" : ""}" role="option" aria-selected="\${o.value === sel.value}" data-cs-i="\${i}">
        <span class="combo-opt-name">\${esc(o.textContent)}</span>
        <svg class="cselect-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
      </button>\`).join("");
    panel.querySelectorAll(".combo-opt").forEach((btn, i) => {
      btn.addEventListener("click", () => pick(i));
      btn.addEventListener("mouseenter", () => {
        hiIdx = i;
        panel.querySelectorAll(".combo-opt").forEach((b, j) => b.classList.toggle("hi", j === i));
      });
    });
  }

  function setOpen(next) {
    if (next) comboInstances.forEach((c) => { if (c !== apiObj) c.close(); });
    open = next;
    wrap.classList.toggle("open", open);
    trig.setAttribute("aria-expanded", String(open));
    if (open) {
      hiIdx = Math.max(0, sel.selectedIndex);
      renderPanel();
    }
  }

  function pick(i) {
    const o = sel.options[i];
    if (!o) return;
    const changed = sel.value !== o.value;
    sel.value = o.value;
    sync();
    setOpen(false);
    trig.focus();
    if (changed) sel.dispatchEvent(new Event("change", { bubbles: true }));
  }

  trig.addEventListener("click", () => setOpen(!open));
  trig.addEventListener("keydown", (e) => {
    const len = sel.options.length;
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ")) {
      e.preventDefault(); setOpen(true);
    } else if (open && e.key === "ArrowDown") {
      e.preventDefault(); hiIdx = Math.min(len - 1, hiIdx + 1); renderPanel();
    } else if (open && e.key === "ArrowUp") {
      e.preventDefault(); hiIdx = Math.max(0, hiIdx - 1); renderPanel();
    } else if (open && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault(); pick(hiIdx);
    } else if (open && e.key === "Escape") {
      e.preventDefault(); setOpen(false); trig.focus();
    }
  });

  const apiObj = { el: wrap, close: () => { if (open) setOpen(false); }, sync };
  comboInstances.add(apiObj);
  cselectRegistry.set(sel, apiObj);
  sync();
}

function syncAllSelects() {
  cselectRegistry.forEach((apiObj) => apiObj.sync());
}

document.addEventListener("click", (e) => {
  comboInstances.forEach((c) => { if (!c.el.contains(e.target)) c.close(); });
});

let simRepoCombo = null;
let logRepoCombo = null;

/* ---------- SEARCH INPUT CLEAR HELPER ---------- */
function wireSearchClear(inputSel, clearSel, onInput, onImmediate) {
  const inp = $(inputSel);
  const clr = $(clearSel);
  const syncClr = () => clr.classList.toggle("show", inp.value.length > 0);
  inp.addEventListener("input", () => { syncClr(); onInput(); });
  inp.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && onImmediate) { e.preventDefault(); onImmediate(); }
    else if (e.key === "Escape" && inp.value) { e.preventDefault(); inp.value = ""; syncClr(); (onImmediate || onInput)(); }
  });
  clr.addEventListener("click", () => {
    inp.value = "";
    syncClr();
    (onImmediate || onInput)();
    inp.focus();
  });
  return { syncClr };
}

/* ---------- URL HASH STATE & NAVIGATION ---------- */
function syncHash() {
  const params = new URLSearchParams();
  if (state.view === "sim" && state.simSub !== "suite") params.set("sub", state.simSub);
  if (state.view === "logs") {
    if (state.logRepo) params.set("repo", state.logRepo);
    if (state.logSession) params.set("session", state.logSession);
  }
  const qs = params.toString();
  const nextHash = "#" + state.view + (qs ? "?" + qs : "");
  if (location.hash !== nextHash) history.replaceState(null, "", nextHash);
}

function setView(v, opts = {}) {
  const valid = ["overview", "sim", "projects", "explorer", "logs", "health"];
  if (!valid.includes(v)) v = "overview";
  state.view = v;
  $$(".view").forEach((el) => el.classList.toggle("active", el.id === "view-" + v));
  $$(".nav-btn").forEach((b) => {
    const active = b.dataset.view === v;
    b.classList.toggle("active", active);
    if (active) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  if (!opts.fromHash) syncHash();
  if (v === "overview") loadOverview();
  if (v === "projects") loadProjects();
  if (v === "explorer") loadExplorer();
  if (v === "logs") loadLogs();
  if (v === "health") loadHealth();
}

function applyHash() {
  const raw = (location.hash || "#overview").slice(1);
  const [viewPart, qs] = raw.split("?");
  const params = new URLSearchParams(qs || "");
  if (viewPart === "sim" && params.get("sub") === "interactive") setSimSub("interactive", true);
  if (viewPart === "logs") {
    if (params.has("repo")) {
      state.logRepo = params.get("repo") || "";
      if (logRepoCombo) logRepoCombo.setValue(state.logRepo, true);
    }
    if (params.has("session")) state.logSession = params.get("session") || "";
  }
  setView(viewPart || "overview", { fromHash: true });
}
window.addEventListener("hashchange", applyHash);

$$(".nav-btn").forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
$("#brand-home").addEventListener("click", () => setView("overview"));
$("#pill-health").addEventListener("click", () => setView("health"));
$("#btn-top-tests").addEventListener("click", () => { setSimSub("suite"); setView("sim"); runTestSuite(); });
$("#btn-ov-sim").addEventListener("click", () => { setSimSub("suite"); setView("sim"); runTestSuite(); });

/* ---------- CHARTS & GAUGES ---------- */
function renderHalfGauge(svgEl, pct, color) {
  const clamped = Math.max(0, Math.min(100, pct));
  const w = svgEl.viewBox.baseVal.width || 196;
  const h = svgEl.viewBox.baseVal.height || 104;
  const cx = w / 2, cy = h - 10, r = Math.min(w * 0.41, h - 18);
  const startX = cx - r, startY = cy;
  const endX = cx + r, endY = cy;
  const arcLen = Math.PI * r;
  const dash = (clamped / 100) * arcLen;
  svgEl.innerHTML = \`
    <path d="M \${startX} \${startY} A \${r} \${r} 0 0 1 \${endX} \${endY}" fill="none" stroke="#eaecf0" stroke-width="11" stroke-linecap="round" />
    <path d="M \${startX} \${startY} A \${r} \${r} 0 0 1 \${endX} \${endY}" fill="none" stroke="\${color}" stroke-width="11" stroke-linecap="round" stroke-dasharray="\${dash.toFixed(1)} \${arcLen.toFixed(1)}" />\`;
}

function renderBarcode(el, segments, totalTicks = 44) {
  const sum = segments.reduce((a, s) => a + s.value, 0) || 1;
  let html = "";
  let used = 0;
  segments.forEach((s, idx) => {
    let count = idx === segments.length - 1 ? totalTicks - used : Math.round((s.value / sum) * totalTicks);
    if (s.value > 0 && count === 0 && used < totalTicks) count = 1;
    used += count;
    for (let i = 0; i < count; i++) {
      html += \`<span class="barcode-tick" style="background:\${s.color}" title="\${esc(s.label)}: \${s.value}"></span>\`;
    }
  });
  el.innerHTML = html;
}

function renderAreaChart(hourly, metric) {
  const svg = $("#ov-chart-svg");
  const tip = $("#ov-chart-tip");
  const W = 760, H = 220, padL = 36, padR = 14, padT = 16, padB = 28;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const vals = hourly.map((h) => h[metric] || 0);
  const maxVal = Math.max(1, ...vals);
  const stepX = plotW / Math.max(1, hourly.length - 1);
  const pts = hourly.map((h, i) => ({
    x: padL + i * stepX,
    y: padT + plotH - (vals[i] / maxVal) * plotH,
    h, val: vals[i],
  }));

  let lineD = "";
  pts.forEach((p, i) => {
    if (i === 0) lineD += \`M \${p.x.toFixed(1)} \${p.y.toFixed(1)}\`;
    else {
      const prev = pts[i - 1];
      const cx = ((prev.x + p.x) / 2).toFixed(1);
      lineD += \` C \${cx} \${prev.y.toFixed(1)}, \${cx} \${p.y.toFixed(1)}, \${p.x.toFixed(1)} \${p.y.toFixed(1)}\`;
    }
  });
  const areaD = \`\${lineD} L \${pts[pts.length - 1].x.toFixed(1)} \${(padT + plotH).toFixed(1)} L \${pts[0].x.toFixed(1)} \${(padT + plotH).toFixed(1)} Z\`;

  const gridLines = [0, 0.5, 1].map((t) => {
    const y = padT + plotH * (1 - t);
    const lbl = metric === "avgBytes" ? fmtBytes(Math.round(maxVal * t)) : Math.round(maxVal * t);
    return \`<line x1="\${padL}" y1="\${y.toFixed(1)}" x2="\${W - padR}" y2="\${y.toFixed(1)}" stroke="#f2f4f7" stroke-width="1" />
            <text x="\${padL - 8}" y="\${(y + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#98a2b3" font-family="JetBrains Mono, monospace">\${lbl}</text>\`;
  }).join("");

  const xTicks = [0, 6, 12, 18, 23].map((idx) => {
    const p = pts[idx];
    if (!p) return "";
    return \`<text x="\${p.x.toFixed(1)}" y="\${H - 6}" text-anchor="middle" font-size="10.5" fill="#98a2b3" font-family="JetBrains Mono, monospace">\${p.h.label}</text>\`;
  }).join("");

  const dots = pts.map((p, i) => \`
    <g class="chart-pt" data-i="\${i}" style="cursor:pointer">
      <rect x="\${(p.x - stepX / 2).toFixed(1)}" y="\${padT}" width="\${stepX.toFixed(1)}" height="\${plotH}" fill="transparent" />
      <circle cx="\${p.x.toFixed(1)}" cy="\${p.y.toFixed(1)}" r="\${p.val > 0 ? 3.5 : 2}" fill="\${p.val > 0 ? "#101828" : "#d0d5dd"}" stroke="#fff" stroke-width="1.5" />
    </g>\`).join("");

  svg.innerHTML = \`
    <defs>
      <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#101828" stop-opacity="0.16" />
        <stop offset="100%" stop-color="#101828" stop-opacity="0.01" />
      </linearGradient>
    </defs>
    \${gridLines}\${xTicks}
    <path d="\${areaD}" fill="url(#areaGrad)" />
    <path d="\${lineD}" fill="none" stroke="#101828" stroke-width="2" stroke-linecap="round" />
    \${dots}\`;

  svg.querySelectorAll(".chart-pt").forEach((g) => {
    g.addEventListener("mouseenter", () => {
      const p = pts[Number(g.dataset.i)];
      tip.innerHTML = \`<strong>\${p.h.label}</strong><br/>\${p.h.calls} calls · \${p.h.fired} injected<br/>avg \${fmtBytes(p.h.avgBytes)} · p95 \${p.h.p95Ms} ms\`;
      tip.style.left = \`\${(p.x / W) * 100}%\`;
      tip.style.top = \`\${Math.max(22, (p.y / H) * 100 - 6)}%\`;
      tip.classList.add("show");
    });
    g.addEventListener("mouseleave", () => tip.classList.remove("show"));
  });
}

/* ---------- SORTING HELPERS ---------- */
function applySortHeaders(attrName, sortState) {
  $$(\`th[\${attrName}]\`).forEach((th) => {
    const key = th.getAttribute(attrName);
    const ico = th.querySelector(".sort-ico");
    if (key === sortState.key) {
      th.setAttribute("aria-sort", sortState.dir === "asc" ? "ascending" : "descending");
      if (ico) ico.textContent = sortState.dir === "asc" ? "↑" : "↓";
    } else {
      th.setAttribute("aria-sort", "none");
      if (ico) ico.textContent = "↕";
    }
  });
}

function toggleSort(sortState, key, defaultDesc = true) {
  if (sortState.key === key) {
    sortState.dir = sortState.dir === "asc" ? "desc" : "asc";
  } else {
    sortState.key = key;
    sortState.dir = defaultDesc ? "desc" : "asc";
  }
}

function sortRepos(list, sortState) {
  const dir = sortState.dir === "asc" ? 1 : -1;
  return [...list].sort((a, b) => {
    if (sortState.key === "name") return a.name.localeCompare(b.name) * dir;
    return ((a[sortState.key] || 0) - (b[sortState.key] || 0)) * dir || a.name.localeCompare(b.name);
  });
}

/* ---------- 1. OVERVIEW ---------- */
async function loadOverview() {
  try {
    const [ov, proj] = await Promise.all([api("/api/overview"), api("/api/projects")]);
    state.overview = ov;
    state.projects = proj.projects || [];

    $("#nav-projects").textContent = ov.totals.repos;
    $("#nav-entries").textContent = ov.totals.entries;
    $("#nav-logs").textContent = ov.activity24h.fired;
    $("#nav-mutes").textContent = ov.totals.muted;

    $("#dot-mcp").className = "dot ok";
    $("#lbl-mcp").textContent = "MCP Live";
    const bOk = !!ov.batasd.ok;
    $("#dot-batasd").className = "dot " + (bOk ? (ov.batasd.syncing ? "warn" : "ok") : "bad");
    $("#lbl-batasd").textContent = bOk ? \`\${((ov.batasd.entries || 0) / 1000).toFixed(1)}k vec\` : "batasd off";

    $("#ov-total-entries").textContent = \`\${ov.totals.entries.toLocaleString()} indexed entries\`;
    const fireRate = ov.activity24h.calls ? Math.round((ov.activity24h.fired / ov.activity24h.calls) * 100) : 0;
    $("#ov-calls").textContent = ov.activity24h.calls.toLocaleString();
    $("#ov-fire-rate").textContent = \`\${fireRate}% injected\`;
    $("#ov-latency-badge").textContent = \`p50 \${ov.activity24h.p50Ms}ms · p95 \${ov.activity24h.p95Ms}ms\`;
    $("#ov-calls-foot").textContent = \`\${ov.activity24h.fired} injections in last 24h · \${ov.mcp.activeSessions} active MCP session(s)\`;

    $("#ov-repos").textContent = ov.totals.repos;
    $("#ov-bound-pill").textContent = \`\${ov.totals.boundMemories} bound\`;
    $("#ov-iso-foot").textContent = \`\${ov.totals.memories} project memories strictly scoped per repo\`;

    const cap = ov.limits.inject.sessionBytes || 64000;
    const avgPct = Math.round((ov.activity24h.avgFiredBytes / cap) * 100);
    $("#ov-cap-lbl").textContent = \`cap \${fmtBytes(cap)}\`;
    $("#ov-avg-bytes").textContent = fmtBytes(ov.activity24h.avgFiredBytes);
    $("#ov-budget-pct").textContent = \`\${avgPct}% of cap\`;
    $("#ov-budget-pct").className = "pill num " + (avgPct > 35 ? "pill-warn" : "pill-ok");
    $("#ov-err-foot").textContent = \`\${ov.activity24h.errors} errors · \${ov.totals.muted} muted · \${ov.totals.feedback} nyasar reports\`;

    renderAreaChart(ov.hourly24h || [], state.ovMetric);

    const maxPct = Math.min(100, Math.round((ov.activity24h.maxFiredBytes / cap) * 100));
    renderHalfGauge($("#ov-gauge-svg"), maxPct, maxPct > 60 ? "#f79009" : "#101828");
    $("#ov-gauge-val").textContent = fmtBytes(ov.activity24h.maxFiredBytes);
    $("#ov-gauge-sub").textContent = \`Peak 24h (\${maxPct}% of \${fmtBytes(cap)} cap)\`;

    const statOf = (k) => (ov.stats || []).find((s) => s.kind === k)?.n || 0;
    const mix = [
      { label: "Memories", kind: "memory", value: statOf("memory"), color: "#101828" },
      { label: "Rules", kind: "rule", value: statOf("rule"), color: "#2563eb" },
      { label: "Project rules", kind: "project-rule", value: statOf("project-rule") + statOf("context"), color: "#17b26a" },
      { label: "Progress & refs", kind: "progress", value: statOf("progress") + statOf("changelog") + statOf("reference"), color: "#d0d5dd" },
    ];
    $("#ov-corpus-total").textContent = \`\${ov.totals.entries.toLocaleString()} total\`;
    renderBarcode($("#ov-barcode"), mix, 42);
    $("#ov-corpus-legend").innerHTML = mix.map((m) => \`
      <div class="legend-row clickable" data-jump-kind="\${m.kind}">
        <span><span class="legend-dot" style="background:\${m.color}"></span>\${m.label}</span>
        <span class="mono num" style="font-weight:600">\${m.value.toLocaleString()}</span>
      </div>\`).join("");
    $$("[data-jump-kind]").forEach((el) => el.addEventListener("click", () => {
      $("#exp-kind").value = el.dataset.jumpKind;
      syncAllSelects();
      setView("explorer");
    }));

    if (simRepoCombo) simRepoCombo.refresh();
    if (logRepoCombo) logRepoCombo.refresh();
    renderOverviewRepos();
  } catch (err) {
    toast("Overview failed: " + err.message, { tone: "bad" });
  }
}

function renderOverviewRepos() {
  const q = ($("#ov-repo-search").value || "").trim().toLowerCase();
  const f = state.ovRepoFilter;
  const totalMem = state.overview?.totals?.memories || 1;
  const rows = sortRepos(
    state.projects.filter((p) => {
      if (f === "Brighty" && p.segment !== "Brighty") return false;
      if (f === "Personal" && p.segment !== "Personal") return false;
      if (f === "bound" && p.boundMemories === 0) return false;
      if (f === "active" && p.recentFires24h === 0) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.path.toLowerCase().includes(q)) return false;
      return true;
    }),
    state.ovSort
  );
  applySortHeaders("data-ov-sort", state.ovSort);

  const tb = $("#ov-repo-tbody");
  if (!rows.length) {
    tb.innerHTML = \`<tr><td colspan="7"><div class="empty">No repositories match \${q ? \`<b>"\${esc(q)}"</b>\` : "the active filter"}.<div style="margin-top:10px"><button type="button" class="btn btn-sm" id="btn-ov-reset-filters">Clear filters</button></div></div></td></tr>\`;
    $("#btn-ov-reset-filters")?.addEventListener("click", () => {
      $("#ov-repo-search").value = "";
      $("#ov-repo-clear").classList.remove("show");
      state.ovRepoFilter = "all";
      $$("#ov-repo-seg button").forEach((b) => b.classList.toggle("active", b.dataset.filter === "all"));
      renderOverviewRepos();
    });
    return;
  }
  tb.innerHTML = rows.slice(0, 30).map((p) => {
    const pct = Math.round((p.excludedMemories / Math.max(1, totalMem)) * 100);
    return \`<tr class="clickable" data-open-proj="\${esc(p.name)}">
      <td>
        <div style="font-weight:600;color:var(--ink)">\${esc(p.name)}</div>
        <div class="muted">\${esc(p.segment)} · \${p.projectRules} rules</div>
      </td>
      <td><span class="pill pill-ok"><span class="dot ok"></span>Isolated</span></td>
      <td class="r mono num">\${p.ownMemories}</td>
      <td class="r mono num">\${p.boundMemories ? \`<span class="pill pill-warn">\${p.boundMemories}</span>\` : "0"}</td>
      <td>
        <div class="mini-bar">
          <div class="mini-track"><div class="mini-fill ok" style="width:\${pct}%"></div></div>
          <span class="mono num muted">\${p.excludedMemories}</span>
        </div>
      </td>
      <td class="r mono num">\${p.recentFires24h ? \`<span class="pill pill-dark">\${p.recentFires24h}</span>\` : '<span class="muted">0</span>'}</td>
      <td class="r"><button class="btn btn-xs" type="button" data-sim-proj="\${esc(p.name)}">Simulate</button></td>
    </tr>\`;
  }).join("");
  bindRepoTableClicks(tb);
}

function bindRepoTableClicks(tb) {
  tb.querySelectorAll("[data-open-proj]").forEach((tr) => tr.addEventListener("click", (e) => {
    if (e.target.closest("[data-sim-proj]")) return;
    openProjectDrawer(tr.dataset.openProj);
  }));
  tb.querySelectorAll("[data-sim-proj]").forEach((btn) => btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const p = state.projects.find((x) => x.name === btn.dataset.simProj);
    if (p) {
      simRepoCombo.setValue(p.name);
      $("#sim-cwd").value = p.path;
      setSimSub("interactive");
      setView("sim");
    }
  }));
}

$$("#ov-chart-metric button").forEach((b) => b.addEventListener("click", () => {
  state.ovMetric = b.dataset.metric;
  $$("#ov-chart-metric button").forEach((x) => x.classList.toggle("active", x === b));
  if (state.overview) renderAreaChart(state.overview.hourly24h || [], state.ovMetric);
}));
$$("#ov-repo-seg button").forEach((b) => b.addEventListener("click", () => {
  state.ovRepoFilter = b.dataset.filter;
  $$("#ov-repo-seg button").forEach((x) => x.classList.toggle("active", x === b));
  renderOverviewRepos();
}));
$$("th[data-ov-sort]").forEach((th) => th.addEventListener("click", () => {
  const k = th.getAttribute("data-ov-sort");
  toggleSort(state.ovSort, k, k !== "name");
  renderOverviewRepos();
}));
wireSearchClear("#ov-repo-search", "#ov-repo-clear", renderOverviewRepos, renderOverviewRepos);

$("#btn-ov-sync").addEventListener("click", syncBatasd);

/* ---------- 2. TEST SUITE & INTERACTIVE SIMULATOR ---------- */
function setSimSub(sub, silent = false) {
  state.simSub = sub === "interactive" ? "interactive" : "suite";
  $$("#sim-sub-seg button").forEach((b) => b.classList.toggle("active", b.dataset.sub === state.simSub));
  $("#sim-sub-suite").style.display = state.simSub === "suite" ? "block" : "none";
  $("#sim-sub-interactive").style.display = state.simSub === "interactive" ? "block" : "none";
  if (!silent && state.view === "sim") syncHash();
}
$$("#sim-sub-seg button").forEach((b) => b.addEventListener("click", () => setSimSub(b.dataset.sub)));

async function runTestSuite() {
  const btn = $("#btn-suite-run");
  const errEl = $("#suite-err");
  errEl.style.display = "none";
  btn.disabled = true;
  btn.textContent = "Running 8 tests…";
  $("#suite-status-pill").className = "pill pill-warn";
  $("#suite-status-pill").textContent = "Running…";
  try {
    const res = await api("/api/test-suite", { method: "POST" });
    state.suiteResult = res;
    renderTestSuite();
    toast(res.allPassed ? \`All \${res.total} tests passed (\${res.ms} ms)\` : \`\${res.passed}/\${res.total} tests passed\`, { tone: res.allPassed ? "ok" : "bad" });
  } catch (err) {
    errEl.textContent = err.message;
    errEl.style.display = "block";
    $("#suite-status-pill").className = "pill pill-danger";
    $("#suite-status-pill").textContent = "Error";
  } finally {
    btn.disabled = false;
    btn.textContent = "Run all 8 tests";
  }
}

function renderTestSuite() {
  const r = state.suiteResult;
  if (!r) return;
  const banner = $("#suite-banner");
  banner.className = "suite-banner " + (r.allPassed ? "pass" : "fail");
  $("#suite-status-pill").className = "pill " + (r.allPassed ? "pill-ok" : "pill-danger");
  $("#suite-status-pill").innerHTML = r.allPassed
    ? \`<span class="dot ok"></span>\${r.passed}/\${r.total} PASSED\`
    : \`<span class="dot bad"></span>\${r.passed}/\${r.total} PASSED (\${r.total - r.passed} failed)\`;
  $("#suite-headline").textContent = r.allPassed ? "All isolation, guardrail, and recall assertions passed" : \`\${r.total - r.passed} assertion(s) failed — expand below to inspect\`;
  $("#suite-subline").textContent = \`Executed live against production rules, memories, and batasd in \${r.ms} ms (ephemeral sessions auto-cleaned).\`;

  const items = r.cases.filter((c) => state.suiteCat === "all" || c.category === state.suiteCat);
  $("#suite-list").innerHTML = items.map((c, idx) => \`
    <div class="suite-case \${!c.pass ? "open" : ""}" data-sc-idx="\${idx}">
      <div class="suite-case-head">
        <div style="min-width:0;flex:1">
          <div class="row wrap" style="gap:8px">
            <span class="pill \${c.pass ? "pill-ok" : "pill-danger"}"><span class="dot \${c.pass ? "ok" : "bad"}"></span>\${c.pass ? "PASS" : "FAIL"}</span>
            <span class="pill pill-neutral">\${esc(c.category)}</span>
            <strong style="font-size:13.5px">\${esc(c.name)}</strong>
          </div>
          <div class="muted" style="margin-top:4px">\${esc(c.summary)}</div>
        </div>
        <div class="row" style="flex-shrink:0">
          <span class="mono muted">\${c.bytes ? fmtBytes(c.bytes) + " · " : ""}\${c.ms} ms</span>
          <button class="btn btn-xs" type="button" data-sc-sim="\${esc(c.id)}">Open in Simulator →</button>
        </div>
      </div>
      <div class="suite-case-body">
        <div class="kv-grid" style="margin-bottom:10px">
          <div class="kv-box"><div class="kv-label">Target Repo</div><div class="kv-val mono">\${esc(c.repo)}</div></div>
          <div class="kv-box"><div class="kv-label">Fired / Matched</div><div class="kv-val mono">\${c.fired.length ? c.fired.map(esc).join(", ") : "none"}</div></div>
        </div>
        <div class="muted" style="font-weight:600;margin-bottom:4px">Input tested</div>
        <pre class="code" style="margin-bottom:10px;max-height:110px">\${esc(c.prompt || c.command || "")}</pre>
        <div class="muted" style="font-weight:600;margin-bottom:4px">Evidence</div>
        <pre class="code" style="max-height:180px">\${esc(c.detail)}</pre>
      </div>
    </div>\`).join("");

  $("#suite-list").querySelectorAll(".suite-case-head").forEach((h) => {
    h.addEventListener("click", (e) => {
      if (e.target.closest("[data-sc-sim]")) return;
      h.parentElement.classList.toggle("open");
    });
  });
  $("#suite-list").querySelectorAll("[data-sc-sim]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const c = r.cases.find((x) => x.id === btn.dataset.scSim);
      if (!c) return;
      if (c.category === "recall") {
        setView("health");
        selectMcpTool("recall");
        $("#mcp-recall-q").value = c.prompt;
        runMcpTool();
        return;
      }
      setSimSub("interactive");
      if (c.repo && c.repo !== "global") simRepoCombo.setValue(c.repo, true);
      $("#sim-cwd").value = c.cwd;
      if (c.command) {
        setSimEvent("bash");
        $("#sim-cmd").value = c.command;
      } else {
        setSimEvent("prompt");
        $("#sim-prompt").value = c.prompt || "";
      }
      runSimulation();
    });
  });
}

$("#btn-suite-run").addEventListener("click", () => { setSimSub("suite"); runTestSuite(); });
$$("#suite-cat-seg button").forEach((b) => b.addEventListener("click", () => {
  state.suiteCat = b.dataset.cat;
  $$("#suite-cat-seg button").forEach((x) => x.classList.toggle("active", x === b));
  renderTestSuite();
}));

function renderPresets() {
  $("#sim-presets").innerHTML = PRESETS.map((p, i) => \`<button type="button" class="preset \${state.simPreset === i ? "active" : ""}" data-pi="\${i}">\${esc(p.label)}</button>\`).join("");
  $$("#sim-presets .preset").forEach((b) => b.addEventListener("click", () => applyPreset(Number(b.dataset.pi))));
}

function setSimEvent(ev) {
  state.simEvent = ev;
  $("#sim-event-pill").textContent = ev;
  $$("#sim-event-seg button").forEach((b) => b.classList.toggle("active", b.dataset.ev === ev));
  $("#sim-box-prompt").style.display = (ev === "prompt" || ev === "subagent") ? "block" : "none";
  $("#sim-prompt-opts").style.display = ev === "prompt" ? "flex" : "none";
  $("#sim-box-bash").style.display = ev === "bash" ? "block" : "none";
  $("#sim-box-file").style.display = ev === "file" ? "block" : "none";
  $("#sim-box-stop").style.display = ev === "stop" ? "block" : "none";
}

function applyPreset(idx) {
  const p = PRESETS[idx];
  if (!p) return;
  state.simPreset = idx;
  renderPresets();
  const repoObj = state.projects.find((r) => r.name === p.repo);
  if (repoObj) {
    simRepoCombo.setValue(repoObj.name, true);
    $("#sim-cwd").value = repoObj.path;
  } else {
    simRepoCombo.setValue(p.repo, true);
  }
  setSimEvent(p.event);
  if (p.event === "bash") $("#sim-cmd").value = p.command || "";
  else $("#sim-prompt").value = p.prompt || "";
  $("#sim-followup").checked = false;
  runSimulation();
}

$$("#sim-event-seg button").forEach((b) => b.addEventListener("click", () => setSimEvent(b.dataset.ev)));
$("#btn-sim-reset").addEventListener("click", () => {
  state.simPreset = -1;
  renderPresets();
  $("#sim-prompt").value = "";
  $("#sim-cmd").value = "";
  $("#sim-filepath").value = "";
  $("#sim-code").value = "";
  $("#sim-reply").value = "";
  $("#sim-followup").checked = false;
  toast("Simulator inputs cleared");
});

async function runSimulation() {
  const errEl = $("#sim-err");
  errEl.style.display = "none";
  const btn = $("#btn-run-sim");
  btn.disabled = true;
  btn.textContent = "Running…";
  try {
    const body = {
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
    const res = await api("/api/simulate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    state.simResult = res;
    renderSimResult(res);
  } catch (err) {
    errEl.textContent = err.message;
    errEl.style.display = "block";
  } finally {
    btn.disabled = false;
    btn.textContent = "Run simulation";
  }
}

function renderSimResult(r) {
  const si = r.scopeInfo || {};
  $("#sim-repo-badge").textContent = si.repo || "—";
  $("#sim-own-n").textContent = si.ownCount ?? 0;
  $("#sim-bound-n").textContent = si.boundCount ?? 0;
  $("#sim-excl-n").textContent = si.excludedCount ?? 0;
  $("#sim-slug-line").textContent = \`scopes: \${(si.scopes || []).join(" , ")}\`;
  renderBarcode($("#sim-iso-barcode"), [
    { label: "Own", value: si.ownCount || 0, color: "#101828" },
    { label: "Bound", value: si.boundCount || 0, color: "#f79009" },
    { label: "Walled off", value: si.excludedCount || 0, color: "#abefc6" },
  ], 34);

  const cap = r.budgetBytes || 64000;
  const bytes = r.bytes || 0;
  const fired = r.fired || [];
  const blocked = !!(r.claudeOutput && (r.claudeOutput.decision === "block" || r.claudeOutput.hookSpecificOutput?.permissionDecision === "deny"));
  const pct = Math.min(100, Math.round((bytes / cap) * 100));
  $("#sim-ms-badge").textContent = \`\${r.ms} ms\`;
  $("#sim-bytes-val").textContent = fmtBytes(bytes);
  $("#sim-fired-summary").textContent = fired.length
    ? \`\${fired.length} item(s) · \${blocked ? "BLOCKED" : "injected"}\`
    : "0 bytes injected (clean pass)";
  renderHalfGauge($("#sim-gauge-svg"), pct, blocked ? "#f04438" : pct > 30 ? "#f79009" : "#17b26a");

  const fl = $("#sim-fired-list");
  $("#sim-fired-hint").textContent = \`\${fired.length} fired\`;
  if (!fired.length) {
    fl.innerHTML = '<div class="empty">Nothing injected for this input — 0 bytes added to context.</div>';
  } else {
    fl.innerHTML = fired.map((f) => \`
      <div class="list-row">
        <div style="min-width:0">
          <div class="row wrap" style="gap:6px">
            \${relPill(f.relation)}
            <button type="button" class="id-link" data-open-entry="\${esc(f.id)}">\${esc(f.id)}</button>
          </div>
          <div class="muted" style="margin-top:3px">\${esc(f.title || "")}\${f.scope ? \` · scope: <code>\${esc(f.scope)}</code>\` : ""}</div>
        </div>
        <div class="row" style="flex-shrink:0">
          \${f.kind !== "cue" ? \`<button class="btn btn-xs" type="button" data-open-entry="\${esc(f.id)}">Inspect</button>\` : ""}
          <button class="btn btn-xs btn-danger" type="button" data-mute-id="\${esc(f.id)}">Mute</button>
        </div>
      </div>\`).join("");
    fl.querySelectorAll("[data-open-entry]").forEach((b) => b.addEventListener("click", () => {
      if (!b.dataset.openEntry.startsWith("cue:")) openEntryDrawer(b.dataset.openEntry);
    }));
    fl.querySelectorAll("[data-mute-id]").forEach((b) => b.addEventListener("click", () => muteEntry(b.dataset.muteId, "muted from simulator")));
  }
  renderSimOutput();
}

function renderSimOutput() {
  const r = state.simResult;
  const el = $("#sim-out-body");
  if (!r) return;
  if (state.simOutTab === "injected") {
    el.innerHTML = r.injectedText
      ? \`<pre class="code">\${esc(r.injectedText)}</pre>\`
      : '<div class="empty">No text injected into the AI context.</div>';
  } else if (state.simOutTab === "agy") {
    el.innerHTML = \`<pre class="code">\${esc(JSON.stringify(r.antigravityOutput, null, 2))}</pre>\`;
  } else if (state.simOutTab === "claude") {
    el.innerHTML = \`<pre class="code">\${esc(JSON.stringify(r.claudeOutput, null, 2))}</pre>\`;
  } else {
    if (!r.strictHits && !r.recallHits) {
      el.innerHTML = '<div class="empty">Semantic vector comparison applies to Prompt/Subagent events with Live batasd enabled.</div>';
      return;
    }
    const rowHtml = (h) => \`<div class="list-row">
      <div style="min-width:0">
        <div class="row wrap">\${relPill(h.relation)}<button type="button" class="id-link" data-open-entry="\${esc(h.id)}">\${esc(h.id)}</button></div>
        <div class="muted">\${esc(h.title)} · scope <code>\${esc(h.scope)}</code></div>
      </div>
      <div class="mono muted num" style="flex-shrink:0">g=\${h.cosG} · e=\${h.cosE}</div>
    </div>\`;
    const strict = r.strictHits || [];
    const recall = r.recallHits || [];
    el.innerHTML = \`
      <div class="grid-2">
        <div>
          <div class="between" style="margin-bottom:8px"><strong>Strict hook query (scoped)</strong><span class="pill pill-ok">\${strict.length} hits</span></div>
          \${strict.length ? strict.map(rowHtml).join("") : '<div class="empty">0 hits in scope (walled off).</div>'}
        </div>
        <div>
          <div class="between" style="margin-bottom:8px"><strong>Unscoped recall (cross-project)</strong><span class="pill pill-neutral">\${recall.length} hits</span></div>
          \${recall.length ? recall.map(rowHtml).join("") : '<div class="empty">No semantic hits.</div>'}
        </div>
      </div>\`;
    el.querySelectorAll("[data-open-entry]").forEach((b) => b.addEventListener("click", () => openEntryDrawer(b.dataset.openEntry)));
  }
}

$("#btn-run-sim").addEventListener("click", runSimulation);
$$("#sim-out-tabs button").forEach((b) => b.addEventListener("click", () => {
  state.simOutTab = b.dataset.tab;
  $$("#sim-out-tabs button").forEach((x) => x.classList.toggle("active", x === b));
  renderSimOutput();
}));
$("#btn-copy-out").addEventListener("click", () => {
  const pre = $("#sim-out-body pre");
  if (!pre) return toast("Nothing to copy", { tone: "warn" });
  navigator.clipboard.writeText(pre.textContent || "").then(() => toast("Copied to clipboard"));
});

/* ---------- 3. PROJECTS ---------- */
async function loadProjects() {
  const data = await api("/api/projects");
  state.projects = data.projects || [];
  if (simRepoCombo) simRepoCombo.refresh();
  if (logRepoCombo) logRepoCombo.refresh();
  renderProjectsTable();
}

function renderProjectsChips() {
  const chips = [];
  const q = ($("#proj-search").value || "").trim();
  if (state.projSeg) chips.push({ label: \`Segment: \${state.projSeg}\`, clear: () => { state.projSeg = ""; $$("#proj-seg button").forEach((b) => b.classList.toggle("active", b.dataset.seg === "")); renderProjectsTable(); } });
  if (q) chips.push({ label: \`Search: "\${q}"\`, clear: () => { $("#proj-search").value = ""; $("#proj-search-clear").classList.remove("show"); renderProjectsTable(); } });
  renderChipBar($("#proj-active-chips"), chips, () => {
    state.projSeg = "";
    $("#proj-search").value = "";
    $("#proj-search-clear").classList.remove("show");
    $$("#proj-seg button").forEach((b) => b.classList.toggle("active", b.dataset.seg === ""));
    renderProjectsTable();
  });
}

function renderProjectsTable() {
  renderProjectsChips();
  const q = ($("#proj-search").value || "").trim().toLowerCase();
  const totalMem = state.overview?.totals?.memories || 1;
  const rows = sortRepos(
    state.projects.filter((p) => {
      if (state.projSeg === "Brighty" && p.segment !== "Brighty") return false;
      if (state.projSeg === "Personal" && p.segment !== "Personal") return false;
      if (state.projSeg === "bound" && p.boundMemories === 0) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.path.toLowerCase().includes(q)) return false;
      return true;
    }),
    state.projSort
  );
  applySortHeaders("data-proj-sort", state.projSort);

  const tb = $("#proj-tbody");
  if (!rows.length) {
    tb.innerHTML = \`<tr><td colspan="8"><div class="empty">No projects match the current filters.<div style="margin-top:10px"><button type="button" class="btn btn-sm" id="btn-proj-clear-all">Clear all filters</button></div></div></td></tr>\`;
    $("#btn-proj-clear-all")?.addEventListener("click", () => {
      state.projSeg = "";
      $("#proj-search").value = "";
      $("#proj-search-clear").classList.remove("show");
      $$("#proj-seg button").forEach((b) => b.classList.toggle("active", b.dataset.seg === ""));
      renderProjectsTable();
    });
    return;
  }
  tb.innerHTML = rows.map((p) => {
    const pct = Math.round((p.excludedMemories / Math.max(1, totalMem)) * 100);
    return \`<tr class="clickable" data-open-proj="\${esc(p.name)}">
      <td><div style="font-weight:600">\${esc(p.name)}</div><div class="muted">\${esc(p.segment)}</div></td>
      <td><span class="pill pill-ok"><span class="dot ok"></span>Isolated</span></td>
      <td class="r mono num">\${p.ownMemories}</td>
      <td class="r mono num">\${p.boundMemories ? \`<span class="pill pill-warn">\${p.boundMemories}</span>\` : "0"}</td>
      <td class="r mono num">\${p.projectRules}</td>
      <td><div class="mini-bar"><div class="mini-track"><div class="mini-fill ok" style="width:\${pct}%"></div></div><span class="mono num muted">\${p.excludedMemories}</span></div></td>
      <td class="r mono num">\${p.recentFires24h ? \`<span class="pill pill-dark">\${p.recentFires24h}</span>\` : '<span class="muted">0</span>'}</td>
      <td class="r"><button class="btn btn-xs" type="button" data-sim-proj="\${esc(p.name)}">Simulate</button></td>
    </tr>\`;
  }).join("");
  bindRepoTableClicks(tb);
}

$$("#proj-seg button").forEach((b) => b.addEventListener("click", () => {
  state.projSeg = b.dataset.seg;
  $$("#proj-seg button").forEach((x) => x.classList.toggle("active", x === b));
  renderProjectsTable();
}));
$$("th[data-proj-sort]").forEach((th) => th.addEventListener("click", () => {
  const k = th.getAttribute("data-proj-sort");
  toggleSort(state.projSort, k, k !== "name");
  renderProjectsTable();
}));
wireSearchClear("#proj-search", "#proj-search-clear", renderProjectsTable, renderProjectsTable);
$("#btn-refresh-projects").addEventListener("click", loadProjects);

/* ---------- ACTIVE FILTER CHIP BAR HELPER ---------- */
function renderChipBar(el, chips, onClearAll) {
  if (!chips.length) {
    el.classList.remove("show");
    el.innerHTML = "";
    return;
  }
  el.classList.add("show");
  el.innerHTML = '<span class="muted" style="font-weight:600">Active:</span>' +
    chips.map((c, i) => \`<span class="fchip">\${esc(c.label)}<button type="button" data-fc="\${i}" aria-label="Remove filter">&times;</button></span>\`).join("") +
    '<button type="button" class="btn btn-xs btn-ghost" data-fc-all style="margin-left:auto">Clear all</button>';
  el.querySelectorAll("[data-fc]").forEach((b) => b.addEventListener("click", () => chips[Number(b.dataset.fc)].clear()));
  el.querySelector("[data-fc-all]")?.addEventListener("click", onClearAll);
}

/* ---------- 4. EXPLORER ---------- */
function renderExplorerChips() {
  const chips = [];
  const q = $("#exp-q").value.trim();
  const kind = $("#exp-kind").value;
  const scope = $("#exp-scope").value.trim();
  if (state.expMode !== "local") chips.push({ label: "Mode: Semantic", clear: () => { state.expMode = "local"; $$("#exp-mode button").forEach((b) => b.classList.toggle("active", b.dataset.mode === "local")); loadExplorer(); } });
  if (kind !== "memory") chips.push({ label: \`Kind: \${kind || "all"}\`, clear: () => { $("#exp-kind").value = "memory"; syncAllSelects(); loadExplorer(); } });
  if (scope) chips.push({ label: \`Scope: \${scope}\`, clear: () => { $("#exp-scope").value = ""; $("#exp-scope-clear").classList.remove("show"); loadExplorer(); } });
  if (q) chips.push({ label: \`Query: "\${q}"\`, clear: () => { $("#exp-q").value = ""; $("#exp-q-clear").classList.remove("show"); loadExplorer(); } });
  renderChipBar($("#exp-active-chips"), chips, resetExplorerFilters);
}

function resetExplorerFilters() {
  $("#exp-q").value = "";
  $("#exp-q-clear").classList.remove("show");
  $("#exp-scope").value = "";
  $("#exp-scope-clear").classList.remove("show");
  $("#exp-kind").value = "memory";
  syncAllSelects();
  state.expMode = "local";
  $$("#exp-mode button").forEach((b) => b.classList.toggle("active", b.dataset.mode === "local"));
  loadExplorer();
}

async function loadExplorer() {
  renderExplorerChips();
  const errEl = $("#exp-err");
  const wrap = $("#exp-table-wrap");
  errEl.style.display = "none";
  wrap.setAttribute("aria-busy", "true");
  const qs = new URLSearchParams({
    q: $("#exp-q").value.trim(),
    kind: $("#exp-kind").value,
    scope: $("#exp-scope").value.trim(),
    mode: state.expMode,
    limit: "80",
  });
  try {
    const data = await api("/api/entries?" + qs.toString());
    $("#exp-meta").textContent = \`Showing \${data.items.length} of \${data.total} entries (\${data.mode} search)\`;
    const tb = $("#exp-tbody");
    if (!data.items.length) {
      tb.innerHTML = \`<tr><td colspan="4"><div class="empty">No entries matched your current search and filters.<div style="margin-top:10px"><button type="button" class="btn btn-sm" id="btn-exp-reset">Clear all filters</button></div></div></td></tr>\`;
      $("#btn-exp-reset")?.addEventListener("click", resetExplorerFilters);
      return;
    }
    tb.innerHTML = data.items.map((e) => \`
      <tr class="clickable" data-open-entry="\${esc(e.id)}">
        <td>
          <div style="font-weight:600;color:var(--ink)">\${esc(e.title)}</div>
          <div class="mono muted" style="font-size:11px;word-break:break-all">\${esc(e.id)}</div>
        </td>
        <td><span class="chip">\${esc(e.shortScope || e.scope)}</span></td>
        <td>
          \${(e.repos || []).map((r) => \`<span class="pill pill-warn" style="margin:2px 4px 2px 0">repos:\${esc(r)}</span>\`).join("")}
          \${(e.triggers || []).slice(0, 3).map((t) => \`<span class="chip" style="margin:2px 4px 2px 0">\${esc(t)}</span>\`).join("")}
          \${e.triggers && e.triggers.length > 3 ? \`<span class="muted">+\${e.triggers.length - 3}</span>\` : ""}
        </td>
        <td class="r">
          \${e.muted ? '<span class="pill pill-danger">MUTED</span>' : \`<span class="pill pill-neutral">\${esc(e.kind)}</span>\`}
          \${e.cosG !== undefined ? \`<div class="mono muted" style="font-size:11px;margin-top:3px">g=\${e.cosG}</div>\` : ""}
        </td>
      </tr>\`).join("");
    tb.querySelectorAll("[data-open-entry]").forEach((tr) => tr.addEventListener("click", () => openEntryDrawer(tr.dataset.openEntry)));
  } catch (err) {
    errEl.textContent = err.message;
    errEl.style.display = "block";
  } finally {
    wrap.removeAttribute("aria-busy");
  }
}

const debouncedExplorer = debounce(() => { if (state.expMode === "local") loadExplorer(); }, 250);
wireSearchClear("#exp-q", "#exp-q-clear", debouncedExplorer, loadExplorer);
wireSearchClear("#exp-scope", "#exp-scope-clear", debouncedExplorer, loadExplorer);
$("#btn-exp-search").addEventListener("click", loadExplorer);
$("#exp-kind").addEventListener("change", loadExplorer);
$$("#exp-mode button").forEach((b) => b.addEventListener("click", () => {
  state.expMode = b.dataset.mode;
  $$("#exp-mode button").forEach((x) => x.classList.toggle("active", x === b));
  loadExplorer();
}));

/* ---------- 5. LIVE ACTIVITY LOG ---------- */
function renderLogChips() {
  const chips = [];
  if ($("#log-hours").value !== "24") chips.push({ label: \`Window: \${$("#log-hours").selectedOptions[0].textContent}\`, clear: () => { $("#log-hours").value = "24"; syncAllSelects(); state.logOffset = 0; loadLogs(); } });
  if ($("#log-client").value) chips.push({ label: \`Client: \${$("#log-client").value}\`, clear: () => { $("#log-client").value = ""; syncAllSelects(); state.logOffset = 0; loadLogs(); } });
  if ($("#log-event").value) chips.push({ label: \`Event: \${$("#log-event").value}\`, clear: () => { $("#log-event").value = ""; syncAllSelects(); state.logOffset = 0; loadLogs(); } });
  if (state.logRepo) chips.push({ label: \`Repo: \${state.logRepo}\`, clear: () => { state.logRepo = ""; logRepoCombo.setValue("", true); state.logOffset = 0; syncHash(); loadLogs(); } });
  if (state.logSession) chips.push({ label: \`Session: \${state.logSession.slice(0, 12)}…\`, clear: () => { state.logSession = ""; state.logOffset = 0; syncHash(); loadLogs(); } });
  if (!$("#log-fired-only").checked) chips.push({ label: "Including unfired", clear: () => { $("#log-fired-only").checked = true; state.logOffset = 0; loadLogs(); } });
  if ($("#log-q").value.trim()) chips.push({ label: \`Search: "\${$("#log-q").value.trim()}"\`, clear: () => { $("#log-q").value = ""; $("#log-q-clear").classList.remove("show"); state.logOffset = 0; loadLogs(); } });
  renderChipBar($("#log-active-chips"), chips, resetLogFilters);
}

function resetLogFilters() {
  $("#log-hours").value = "24";
  $("#log-client").value = "";
  $("#log-event").value = "";
  syncAllSelects();
  $("#log-fired-only").checked = true;
  $("#log-q").value = "";
  $("#log-q-clear").classList.remove("show");
  state.logRepo = "";
  state.logSession = "";
  state.logOffset = 0;
  if (logRepoCombo) logRepoCombo.setValue("", true);
  syncHash();
  loadLogs();
}

async function loadLogs() {
  renderLogChips();
  applySortHeaders("data-log-sort", state.logSort);
  const wrap = $("#log-table-wrap");
  wrap.setAttribute("aria-busy", "true");
  const limit = Number($("#log-limit").value) || 50;
  const qs = new URLSearchParams({
    hours: $("#log-hours").value,
    client: $("#log-client").value,
    event: $("#log-event").value,
    repo: state.logRepo,
    session: state.logSession,
    firedOnly: $("#log-fired-only").checked ? "1" : "0",
    q: $("#log-q").value.trim(),
    sort: state.logSort.key,
    dir: state.logSort.dir,
    offset: String(state.logOffset),
    limit: String(limit),
  });
  try {
    const data = await api("/api/logs?" + qs.toString());
    state.logTotal = data.total;
    state.logRows = data.rows || [];
    $("#lk-total").textContent = data.total.toLocaleString();
    $("#lk-fired").textContent = \`\${data.summary.fired} injected\`;
    $("#lk-ms").textContent = \`\${data.summary.p50Ms} / \${data.summary.p95Ms} ms\`;
    $("#lk-bytes").textContent = fmtBytes(data.summary.avgFiredBytes);
    $("#lk-err").textContent = \`\${data.summary.errors} err\`;
    $("#lk-err").className = "pill num " + (data.summary.errors ? "pill-danger" : "pill-ok");

    const start = data.total ? data.offset + 1 : 0;
    const end = Math.min(data.total, data.offset + data.rows.length);
    $("#log-page-info").textContent = \`Showing \${start}–\${end} of \${data.total.toLocaleString()}\`;
    $("#btn-log-prev").disabled = data.offset <= 0;
    $("#btn-log-next").disabled = data.offset + data.rows.length >= data.total;

    const tb = $("#log-tbody");
    if (!data.rows.length) {
      tb.innerHTML = \`<tr><td colspan="6"><div class="empty">No hook executions match the active filters.<div style="margin-top:10px"><button type="button" class="btn btn-sm" id="btn-log-reset">Clear all filters</button></div></div></td></tr>\`;
      $("#btn-log-reset")?.addEventListener("click", resetLogFilters);
      return;
    }
    tb.innerHTML = data.rows.map((r, idx) => {
      const t = new Date(r.ts).toLocaleTimeString("en-GB", { hour12: false });
      const visibleFired = (r.fired || []).slice(0, 3);
      const extraCount = (r.fired || []).length - visibleFired.length;
      const pills = visibleFired.map((id) => {
        const cls = id.startsWith("cue:") ? "pill-cue" : id.startsWith("memory:") ? "pill-ok" : "pill-neutral";
        const shortId = id.startsWith("memory:") ? id.split("/").pop() : id;
        return \`<span class="pill \${cls}" title="\${esc(id)}"><span class="pill-trunc">\${esc(shortId)}</span></span>\`;
      }).join("");
      const extraPill = extraCount > 0 ? \`<span class="pill pill-dark" title="\${esc((r.fired || []).join(", "))}">+\${extraCount}</span>\` : "";
      const msCls = r.ms > 150 ? "color:var(--danger);font-weight:700" : r.ms > 60 ? "color:var(--warn);font-weight:600" : "";
      return \`<tr class="clickable" data-log-idx="\${idx}">
        <td class="mono muted num col-time">\${esc(t)}</td>
        <td class="col-ev cell-trunc" title="\${esc(r.client + " " + r.event + (r.tool ? "/" + r.tool : ""))}">
          <span class="pill pill-neutral">\${esc(r.client)}</span>
          <span class="mono" style="margin-left:5px;font-size:12px">\${esc(r.event)}\${r.tool ? "/" + esc(r.tool) : ""}</span>
        </td>
        <td class="mono col-repo cell-trunc" style="font-size:12px" title="\${esc(r.repo || "")}">\${esc(r.repoName || "—")}</td>
        <td class="col-fired"><div class="fired-chips">\${pills || (r.error ? \`<span class="pill pill-danger">\${esc(r.error)}</span>\` : '<span class="muted">none</span>')}\${extraPill}</div></td>
        <td class="r mono num col-bytes">\${r.bytes ? fmtBytes(r.bytes) : "—"}</td>
        <td class="r mono num col-ms" style="\${msCls}">\${r.ms} ms</td>
      </tr>\`;
    }).join("");
    tb.querySelectorAll("[data-log-idx]").forEach((tr) => tr.addEventListener("click", () => {
      const row = state.logRows[Number(tr.dataset.logIdx)];
      if (row) openLogDrawer(row);
    }));
  } finally {
    wrap.removeAttribute("aria-busy");
  }
}

const debouncedLogs = debounce(() => { state.logOffset = 0; loadLogs(); }, 250);
wireSearchClear("#log-q", "#log-q-clear", debouncedLogs, () => { state.logOffset = 0; loadLogs(); });
["#log-hours", "#log-client", "#log-event", "#log-fired-only", "#log-limit"].forEach((s) => $(s).addEventListener("change", () => { state.logOffset = 0; loadLogs(); }));
$("#btn-logs-refresh").addEventListener("click", loadLogs);
$("#btn-log-prev").addEventListener("click", () => {
  const limit = Number($("#log-limit").value) || 50;
  state.logOffset = Math.max(0, state.logOffset - limit);
  loadLogs();
});
$("#btn-log-next").addEventListener("click", () => {
  const limit = Number($("#log-limit").value) || 50;
  if (state.logOffset + limit < state.logTotal) {
    state.logOffset += limit;
    loadLogs();
  }
});
$$("th[data-log-sort]").forEach((th) => th.addEventListener("click", () => {
  const k = th.getAttribute("data-log-sort");
  toggleSort(state.logSort, k, true);
  state.logOffset = 0;
  loadLogs();
}));
$("#btn-logs-auto").addEventListener("click", () => {
  if (state.logsTimer) {
    clearInterval(state.logsTimer);
    state.logsTimer = null;
    $("#btn-logs-auto").textContent = "Auto-refresh: Off";
  } else {
    state.logsTimer = setInterval(() => { if (state.view === "logs") loadLogs(); }, 3000);
    $("#btn-logs-auto").textContent = "Auto-refresh: 3s";
  }
});

/* ---------- 6. MCP PLAYGROUND & HEALTH ---------- */
const MCP_SAMPLES = {
  recall: [
    { label: "otofiliate dashboard", args: { query: "dashboard artsy otofiliate karya seni", kind: "memory" } },
    { label: "whatsapp gowa", args: { query: "whatsapp gowa device", kind: "memory" } },
    { label: "migration rollback", args: { query: "migration rollback database", kind: "rule" } },
  ],
  check: [
    { label: "git reset --hard", args: { command: "git reset --hard HEAD~1", file: "", intent: "" } },
    { label: "force push main", args: { command: "git push --force origin main", file: "", intent: "push" } },
  ],
  get: [
    { label: "lessons:C18", args: { id: "lessons:C18" } },
    { label: "gotcha:B1", args: { id: "gotcha:B1" } },
  ],
  status: [],
};

function selectMcpTool(name) {
  const catalog = state.mcpInfo?.tools || [];
  const meta = catalog.find((t) => t.name === name);
  if (meta && !meta.runnable) {
    toast(\`\${name} is a write MCP tool — invoke it via your agent client\`, { tone: "warn" });
    return;
  }
  state.mcpTool = name;
  $("#mcp-sel-name").textContent = name;
  $("#mcp-sel-desc").textContent = meta?.description || "";
  $("#mcp-sel-badge").className = "pill " + (meta?.alwaysLoad ? "pill-ok" : "pill-neutral");
  $("#mcp-sel-badge").textContent = meta?.alwaysLoad ? "Always loaded" : "On-demand tool";
  ["recall", "check", "get", "status"].forEach((t) => {
    $("#mcp-form-" + t).style.display = t === name ? "block" : "none";
  });
  $$(".mcp-tool-btn").forEach((b) => b.classList.toggle("active", b.dataset.mcpTool === name));

  const samples = MCP_SAMPLES[name] || [];
  $("#mcp-quick-chips").innerHTML = samples.map((s, i) => \`<button type="button" class="btn btn-xs" data-ms="\${i}">\${esc(s.label)}</button>\`).join("");
  $("#mcp-quick-chips").querySelectorAll("[data-ms]").forEach((b) => b.addEventListener("click", () => {
    const a = samples[Number(b.dataset.ms)].args;
    if (name === "recall") { $("#mcp-recall-q").value = a.query; $("#mcp-recall-kind").value = a.kind || ""; syncAllSelects(); }
    if (name === "check") { $("#mcp-check-cmd").value = a.command || ""; $("#mcp-check-file").value = a.file || ""; $("#mcp-check-intent").value = a.intent || ""; }
    if (name === "get") { $("#mcp-get-id").value = a.id || ""; }
    runMcpTool();
  }));
}

function collectMcpArgs() {
  if (state.mcpTool === "recall") {
    return {
      query: $("#mcp-recall-q").value.trim(),
      kind: $("#mcp-recall-kind").value,
      scope: $("#mcp-recall-scope").value.trim(),
      limit: Number($("#mcp-recall-limit").value) || 6,
    };
  }
  if (state.mcpTool === "check") {
    return {
      command: $("#mcp-check-cmd").value.trim(),
      file: $("#mcp-check-file").value.trim(),
      intent: $("#mcp-check-intent").value.trim(),
    };
  }
  if (state.mcpTool === "get") return { id: $("#mcp-get-id").value.trim() };
  return {};
}

async function runMcpTool() {
  const errEl = $("#mcp-err");
  errEl.style.display = "none";
  const btn = $("#btn-mcp-run");
  btn.disabled = true;
  btn.textContent = "Running…";
  try {
    const res = await api("/api/mcp/invoke", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ tool: state.mcpTool, args: collectMcpArgs() }),
    });
    state.mcpLastResult = res;
    $("#mcp-run-meta").textContent = \`\${res.tool} · \${res.ms} ms\`;
    renderMcpOutput();
  } catch (err) {
    errEl.textContent = err.message;
    errEl.style.display = "block";
  } finally {
    btn.disabled = false;
    btn.textContent = "Run MCP Tool";
  }
}

function renderMcpOutput() {
  const r = state.mcpLastResult;
  const out = $("#mcp-output");
  if (!r) return;
  if ($("#mcp-raw-toggle").checked) {
    out.innerHTML = \`<pre class="code">\${esc(JSON.stringify(r, null, 2))}</pre>\`;
    return;
  }
  if (r.tool === "recall") {
    if (!r.items.length) {
      out.innerHTML = '<div class="empty">0 matches returned by recall.</div>';
      return;
    }
    out.innerHTML = r.items.map((h) => \`
      <div class="list-row">
        <div style="min-width:0">
          <div class="row wrap">
            <span class="pill pill-neutral">\${esc(h.kind)}</span>
            <button type="button" class="id-link" data-open-entry="\${esc(h.id)}">\${esc(h.title)}</button>
          </div>
          <div class="muted mono" style="font-size:11px;margin-top:2px">\${esc(h.id)} · scope: \${esc(h.scope)}</div>
          \${h.snippet ? \`<div class="muted" style="margin-top:4px;color:var(--ink-2)">\${esc(h.snippet.slice(0, 200))}</div>\` : ""}
        </div>
        <span class="pill pill-ok mono" style="flex-shrink:0">\${Number(h.score).toFixed(3)}</span>
      </div>\`).join("");
  } else if (r.tool === "check") {
    const rulesHtml = (r.matchedRules || []).map((m) => \`
      <div class="list-row">
        <div style="min-width:0">
          <div class="row wrap">
            <span class="pill pill-danger">MATCH · \${esc(m.via)}</span>
            <button type="button" class="id-link" data-open-entry="\${esc(m.id)}">\${esc(m.id)}</button>
          </div>
          <div style="margin-top:4px;font-weight:600">\${esc(m.title)}</div>
          \${m.body ? \`<div class="muted" style="margin-top:3px;color:var(--ink-2)">\${esc(m.body.slice(0, 240))}</div>\` : ""}
        </div>
      </div>\`).join("");
    const semHtml = (r.relatedSemantic || []).map((h) => \`
      <div class="list-row">
        <div style="min-width:0">
          <span class="pill pill-neutral">\${esc(h.kind)}</span>
          <button type="button" class="id-link" style="margin-left:6px" data-open-entry="\${esc(h.id)}">\${esc(h.title)}</button>
        </div>
        <span class="mono muted">\${Number(h.score).toFixed(3)}</span>
      </div>\`).join("");
    out.innerHTML = (rulesHtml || '<div class="empty" style="margin-bottom:10px">No deterministic trigger rules matched this input.</div>') +
      (semHtml ? '<div class="muted" style="font-weight:600;margin:12px 0 6px">Related semantic hits</div>' + semHtml : "");
  } else if (r.tool === "get" && r.entry) {
    const e = r.entry;
    out.innerHTML = \`
      <div class="list-row" style="margin-bottom:10px">
        <div>
          <div class="row wrap"><span class="pill pill-neutral">\${esc(e.kind)}</span><strong>\${esc(e.title)}</strong></div>
          <div class="muted mono" style="font-size:11px;margin-top:3px">\${esc(e.id)} · scope: \${esc(e.scope)}</div>
        </div>
        <button class="btn btn-xs" type="button" data-open-entry="\${esc(e.id)}">Open Drawer</button>
      </div>
      <pre class="code">\${esc(e.body)}</pre>\`;
  } else {
    out.innerHTML = \`<pre class="code">\${esc(JSON.stringify(r.status || r, null, 2))}</pre>\`;
  }
  out.querySelectorAll("[data-open-entry]").forEach((b) => b.addEventListener("click", () => openEntryDrawer(b.dataset.openEntry)));
}

$("#btn-mcp-run").addEventListener("click", runMcpTool);
$("#mcp-raw-toggle").addEventListener("change", renderMcpOutput);
$("#btn-mcp-copy-url").addEventListener("click", () => {
  navigator.clipboard.writeText($("#mcp-endpoint-code").textContent || "").then(() => toast("Copied MCP endpoint URL"));
});
$("#btn-mcp-copy-curl").addEventListener("click", () => {
  const endpoint = $("#mcp-endpoint-code").textContent || "http://127.0.0.1:3481/mcp";
  const payload = JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: state.mcpTool, arguments: collectMcpArgs() } });
  const cmd = \`curl -sS -X POST \${endpoint} -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" -d '\${payload}'\`;
  navigator.clipboard.writeText(cmd).then(() => toast("Copied JSON-RPC curl command"));
});

async function loadHealth() {
  const [ov, m, info] = await Promise.all([api("/api/overview"), api("/api/mutes"), api("/api/mcp/info")]);
  state.overview = ov;
  state.mcpInfo = info;

  $("#mcp-endpoint-code").textContent = info.endpoint;
  $("#mcp-live-badge").innerHTML = \`<span class="dot ok"></span>PID \${info.pid} · \${info.activeSessions} session(s)\`;
  $("#mcp-tools-list").innerHTML = (info.tools || []).map((t) => \`
    <button type="button" class="mcp-tool-btn \${t.name === state.mcpTool ? "active" : ""} \${!t.runnable ? "readonly" : ""}" data-mcp-tool="\${esc(t.name)}">
      <div class="between">
        <strong class="mono" style="font-size:12.5px">\${esc(t.name)}</strong>
        <span class="row" style="gap:4px">
          \${t.alwaysLoad ? '<span class="pill pill-ok" style="font-size:10px;padding:1px 6px">alwaysLoad</span>' : ""}
          \${t.runnable ? '<span class="pill pill-cue" style="font-size:10px;padding:1px 6px">try live</span>' : '<span class="pill pill-neutral" style="font-size:10px;padding:1px 6px">write</span>'}
        </span>
      </div>
      <div class="muted" style="margin-top:3px;font-size:11.5px">\${esc(t.description)}</div>
    </button>\`).join("");
  $$(".mcp-tool-btn").forEach((b) => b.addEventListener("click", () => selectMcpTool(b.dataset.mcpTool)));
  selectMcpTool(state.mcpTool);

  const synced = ov.batasd.synced_at ? new Date(ov.batasd.synced_at * 1000).toLocaleString("en-GB") : "—";
  $("#health-daemons").innerHTML = \`
    <div class="list-row"><div><strong>MCP &amp; Workbench Server</strong><div class="muted mono">http://\${esc(ov.mcp.host)}:3481 · PID \${ov.mcp.pid}</div></div><span class="pill pill-ok"><span class="dot ok"></span>\${ov.mcp.activeSessions} session(s)</span></div>
    <div class="list-row"><div><strong>batasd Semantic Daemon</strong><div class="muted mono">PID \${ov.batasd.pid || "—"} · synced \${esc(synced)}</div></div><span class="pill \${ov.batasd.ok ? "pill-ok" : "pill-danger"}">\${ov.batasd.ok ? (ov.batasd.entries || 0).toLocaleString() + " vectors" : "offline"}</span></div>
    <div class="list-row"><div><strong>Indexed Corpus</strong><div class="muted">\${ov.totals.memories} memories (\${ov.totals.boundMemories} bound) · \${(ov.stats || []).find((s) => s.kind === "rule")?.n || 0} rules · \${ov.totals.repos} repos</div></div><span class="pill pill-neutral num">\${ov.totals.entries.toLocaleString()}</span></div>\`;

  const lim = ov.limits;
  $("#health-limits").innerHTML = \`
    <div class="list-row"><div><strong>Per-hook / Session context cap</strong><div class="muted">Prevents context bloat in long sessions</div></div><span class="mono">\${fmtBytes(lim.inject.maxChars)} / \${fmtBytes(lim.inject.sessionBytes)}</span></div>
    <div class="list-row"><div><strong>Max memories / prompt hints</strong><div class="muted">Full bodies / title-only cap per turn</div></div><span class="mono">\${lim.inject.maxMemories} full · \${lim.inject.maxMoreMemories} listed · \${lim.inject.maxPromptHints} hints</span></div>
    <div class="list-row"><div><strong>Semantic gap thresholds</strong><div class="muted">minGap (rules) / memoryGap (memories)</div></div><span class="mono">\${lim.semantic.minGap} / \${lim.semantic.memoryGap}</span></div>\`;

  const mEntries = Object.entries(m.muted || {});
  $("#nav-mutes").textContent = mEntries.length;
  $("#mutes-list").innerHTML = mEntries.length ? mEntries.map(([id, reason]) => \`
    <div class="list-row">
      <div style="min-width:0">
        <div class="mono" style="font-size:12px;word-break:break-all;font-weight:600">\${esc(id)}</div>
        <div class="muted">\${esc(typeof reason === "string" ? reason : (reason && reason.reason) || "muted")}</div>
      </div>
      <button class="btn btn-xs btn-danger" type="button" data-unmute="\${esc(id)}" data-unmute-reason="\${esc(typeof reason === "string" ? reason : "")}">Unmute</button>
    </div>\`).join("") : '<div class="empty">No permanently muted IDs.</div>';
  $("#mutes-list").querySelectorAll("[data-unmute]").forEach((b) => b.addEventListener("click", () => unmuteEntry(b.dataset.unmute, b.dataset.unmuteReason)));

  $("#feedback-list").innerHTML = (m.feedback || []).length ? m.feedback.map((f) => \`
    <div class="list-row">
      <div style="min-width:0">
        <div class="mono" style="font-size:12px;font-weight:600">\${esc((f.ids || []).join(", ") || "general")} \${f.permanent ? '<span class="pill pill-danger">permanent</span>' : ""}</div>
        <div class="muted">\${esc(f.prompt || "")}</div>
      </div>
      <span class="muted mono" style="flex-shrink:0">\${esc((f.ts || "").slice(0, 10))}</span>
    </div>\`).join("") : '<div class="empty">No wrong-injection reports recorded yet.</div>';
}

async function syncBatasd() {
  toast("Syncing batasd vectors…", { tone: "warn" });
  try {
    const res = await api("/api/batasd/sync", { method: "POST" });
    toast(\`Synced: \${res.changed || 0} updated, \${res.total || 0} total vectors\`);
    loadOverview();
    if (state.view === "health") loadHealth();
  } catch (err) {
    toast("Sync failed: " + err.message, { tone: "bad" });
  }
}

$("#btn-sync-batasd").addEventListener("click", syncBatasd);
$("#btn-refresh-health").addEventListener("click", loadHealth);
$("#btn-mute-add").addEventListener("click", () => {
  const id = $("#mute-add-id").value.trim();
  const reason = $("#mute-add-reason").value.trim() || "muted via batas UI";
  if (!id) return toast("Enter an entry or cue ID first", { tone: "warn" });
  muteEntry(id, reason).then(() => { $("#mute-add-id").value = ""; $("#mute-add-reason").value = ""; });
});

/* ---------- MUTE / UNMUTE WITH UNDO ---------- */
async function muteEntry(id, reason) {
  await api("/api/mute", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, reason }) });
  toast(\`Muted \${id}\`, {
    undoLabel: "Undo",
    onUndo: async () => {
      await api("/api/mute?id=" + encodeURIComponent(id), { method: "DELETE" });
      toast(\`Restored \${id}\`);
      if (state.view === "health") loadHealth();
      if (state.view === "explorer") loadExplorer();
    },
  });
  if (state.view === "health") loadHealth();
  if (state.view === "explorer") loadExplorer();
}

async function unmuteEntry(id, prevReason) {
  await api("/api/mute?id=" + encodeURIComponent(id), { method: "DELETE" });
  toast(\`Unmuted \${id}\`, {
    undoLabel: "Undo",
    onUndo: async () => {
      await api("/api/mute", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, reason: prevReason || "restored mute" }) });
      toast(\`Re-muted \${id}\`);
      if (state.view === "health") loadHealth();
      if (state.view === "explorer") loadExplorer();
    },
  });
  if (state.view === "health") loadHealth();
  if (state.view === "explorer") loadExplorer();
}

/* ---------- SLIDE-OVER DRAWERS ---------- */
function openDrawer(kicker, title, html) {
  state.lastFocus = document.activeElement;
  $("#drawer-kicker").textContent = kicker;
  $("#drawer-title").textContent = title;
  $("#drawer-body").innerHTML = html;
  $("#drawer").classList.add("open");
  $("#btn-close-drawer").focus();
}
function closeDrawer() {
  $("#drawer").classList.remove("open");
  if (state.lastFocus && typeof state.lastFocus.focus === "function") state.lastFocus.focus();
}
$("#btn-close-drawer").addEventListener("click", closeDrawer);
$("#drawer").addEventListener("click", (e) => { if (e.target.id === "drawer") closeDrawer(); });

async function openProjectDrawer(name) {
  try {
    const d = await api("/api/projects/" + encodeURIComponent(name));
    const listHtml = (arr, pill) => arr.length ? arr.map((e) => \`
      <div class="list-row">
        <div style="min-width:0">
          <div class="row wrap">\${pill}<button type="button" class="id-link" data-open-entry="\${esc(e.id)}">\${esc(e.title)}</button></div>
          <div class="muted mono" style="font-size:11px;margin-top:2px">\${esc(e.id)}</div>
        </div>
        <button class="btn btn-xs" type="button" data-open-entry="\${esc(e.id)}">Edit</button>
      </div>\`).join("") : '<div class="empty">None</div>';

    openDrawer(
      d.path,
      d.name,
      \`<div class="row wrap" style="margin-bottom:16px">
        <span class="pill pill-ok"><span class="dot ok"></span>\${d.ownMemories.length} own</span>
        <span class="pill pill-warn">\${d.boundMemories.length} bound via repos:</span>
        <span class="pill pill-neutral">\${d.projectRules.length} project rules</span>
        <span class="pill pill-ok">\${d.excludedMemories} foreign walled off</span>
        <button class="btn btn-primary btn-sm" id="btn-drawer-sim" style="margin-left:auto" type="button">Simulate in this repo</button>
      </div>
      <div class="muted" style="font-weight:600;margin-bottom:8px">Own project memories</div>
      <div style="margin-bottom:16px">\${listHtml(d.ownMemories, '<span class="pill pill-ok">OWN</span>')}</div>
      <div class="muted" style="font-weight:600;margin-bottom:8px">Explicitly bound via <code>repos:</code></div>
      <div style="margin-bottom:16px">\${listHtml(d.boundMemories, '<span class="pill pill-warn">BOUND</span>')}</div>
      <div class="muted" style="font-weight:600;margin-bottom:8px">Project rules &amp; context</div>
      <div>\${listHtml(d.projectRules, '<span class="pill pill-neutral">RULE</span>')}</div>\`
    );
    $("#btn-drawer-sim").addEventListener("click", () => {
      closeDrawer();
      simRepoCombo.setValue(d.name, true);
      $("#sim-cwd").value = d.path;
      setSimSub("interactive");
      setView("sim");
    });
    $("#drawer-body").querySelectorAll("[data-open-entry]").forEach((b) => b.addEventListener("click", () => openEntryDrawer(b.dataset.openEntry)));
  } catch (err) {
    toast("Failed to load project: " + err.message, { tone: "bad" });
  }
}

async function openEntryDrawer(id) {
  try {
    const e = await api("/api/entry?id=" + encodeURIComponent(id));
    state.editRepos = [...(e.repos || [])];
    const isMem = e.kind === "memory";
    openDrawer(
      e.id,
      e.title,
      \`<div class="row wrap" style="margin-bottom:14px">
        <span class="pill pill-neutral">\${esc(e.kind)}</span>
        <span class="chip">scope: \${esc(e.shortScope || e.scope)}</span>
        \${e.muted ? \`<span class="pill pill-danger">MUTED: \${esc(e.muted)}</span>\` : ""}
        <div style="margin-left:auto" class="row">
          \${e.muted
            ? \`<button class="btn btn-sm" id="btn-ed-unmute" type="button">Unmute</button>\`
            : \`<button class="btn btn-sm btn-danger" id="btn-ed-mute" type="button">Mute permanently</button>\`}
        </div>
      </div>
      \${isMem ? \`
        <div class="card" style="padding:14px 16px;margin-bottom:16px;background:var(--surface-subtle)">
          <div style="font-weight:600;font-size:13px;margin-bottom:4px">Cross-project bindings (<code>repos:</code>)</div>
          <div class="muted" style="margin-bottom:10px">Only this memory's own project and the repos listed below can auto-inject it. Edits save straight to disk and sync <code>batasd</code>.</div>
          <div id="ed-repos-chips" class="row wrap" style="margin-bottom:10px"></div>
          <div class="row wrap">
            <div id="ed-repo-combo" style="flex:1;min-width:210px"></div>
            <button class="btn btn-primary btn-sm" id="btn-ed-save-repos" type="button">Save bindings</button>
          </div>
        </div>\` : ""}
      \${(e.triggers || []).length ? \`<div style="margin-bottom:14px"><div class="muted" style="font-weight:600;margin-bottom:5px">Triggers</div><div class="row wrap">\${e.triggers.map((t) => \`<span class="chip">\${esc(t)}</span>\`).join("")}</div></div>\` : ""}
      <div class="muted" style="font-weight:600;margin-bottom:6px">Source file</div>
      <div class="mono muted" style="font-size:11.5px;margin-bottom:14px;word-break:break-all">\${esc(e.source)}</div>
      <div class="muted" style="font-weight:600;margin-bottom:6px">Full content</div>
      <pre class="code">\${esc(e.body)}</pre>\`
    );

    if (isMem) {
      renderEditRepoChips();
      const edCombo = createRepoCombobox($("#ed-repo-combo"), {
        placeholder: "Add repo to repos: binding…",
        onChange: (val) => {
          if (val && !state.editRepos.includes(val)) {
            state.editRepos.push(val);
            renderEditRepoChips();
          }
          edCombo.setValue("", true);
        },
      });
      $("#btn-ed-save-repos").addEventListener("click", async () => {
        try {
          await api("/api/memory/repos", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ id: e.id, repos: state.editRepos }),
          });
          toast("Saved repos: bindings & synced batasd");
          if (state.view === "explorer") loadExplorer();
          if (state.view === "projects") loadProjects();
          loadOverview();
        } catch (err) {
          toast("Save failed: " + err.message, { tone: "bad" });
        }
      });
    }
    $("#btn-ed-mute")?.addEventListener("click", () => muteEntry(e.id, "muted via inspector").then(() => openEntryDrawer(e.id)));
    $("#btn-ed-unmute")?.addEventListener("click", () => unmuteEntry(e.id, typeof e.muted === "string" ? e.muted : "").then(() => openEntryDrawer(e.id)));
  } catch (err) {
    toast("Failed to load entry: " + err.message, { tone: "bad" });
  }
}

function renderEditRepoChips() {
  const el = $("#ed-repos-chips");
  if (!el) return;
  if (!state.editRepos.length) {
    el.innerHTML = '<span class="muted">No cross-repo bindings — strictly isolated to its own project.</span>';
    return;
  }
  el.innerHTML = state.editRepos.map((r) => \`<span class="chip">\${esc(r)}<button type="button" class="chip-x" data-rm-repo="\${esc(r)}">&times;</button></span>\`).join("");
  el.querySelectorAll("[data-rm-repo]").forEach((b) => b.addEventListener("click", () => {
    state.editRepos = state.editRepos.filter((x) => x !== b.dataset.rmRepo);
    renderEditRepoChips();
  }));
}

function openLogDrawer(row) {
  const firedHtml = (row.fired || []).length
    ? row.fired.map((id) => {
        const isCue = id.startsWith("cue:");
        return \`<div class="list-row">
          <div style="min-width:0">
            <div class="row wrap">
              <span class="pill \${isCue ? "pill-cue" : id.startsWith("memory:") ? "pill-ok" : "pill-neutral"}">\${isCue ? "CUE" : id.startsWith("memory:") ? "MEMORY" : "RULE"}</span>
              <button type="button" class="id-link" data-open-entry="\${esc(id)}">\${esc(id)}</button>
            </div>
          </div>
          <div class="row" style="flex-shrink:0">
            \${!isCue ? \`<button class="btn btn-xs" type="button" data-open-entry="\${esc(id)}">Inspect</button>\` : ""}
            <button class="btn btn-xs btn-danger" type="button" data-mute-id="\${esc(id)}">Mute</button>
          </div>
        </div>\`;
      }).join("")
    : '<div class="empty">No items fired for this hook invocation.</div>';

  openDrawer(
    new Date(row.ts).toLocaleString("en-GB"),
    \`\${row.client} · \${row.event}\${row.tool ? "/" + row.tool : ""}\`,
    \`\${row.error ? \`<div class="err-banner">Error: \${esc(row.error)}</div>\` : ""}
    <div class="kv-grid">
      <div class="kv-box"><div class="kv-label">Repository</div><div class="kv-val mono">\${esc(row.repoName || "—")}</div></div>
      <div class="kv-box"><div class="kv-label">Latency / Bytes</div><div class="kv-val mono">\${row.ms} ms · \${row.bytes ? fmtBytes(row.bytes) : "0 B"}</div></div>
      <div class="kv-box"><div class="kv-label">Session ID</div><div class="kv-val mono" style="font-size:12px">\${esc(row.session || "—")}</div></div>
      <div class="kv-box"><div class="kv-label">Client &amp; Event</div><div class="kv-val mono">\${esc(row.client)} / \${esc(row.event)}</div></div>
    </div>
    <div class="row wrap" style="margin-bottom:16px">
      \${row.session ? \`<button class="btn btn-sm" id="btn-ld-session" type="button">Filter Activity by session</button>\` : ""}
      \${row.repoName ? \`<button class="btn btn-sm" id="btn-ld-proj" type="button">Inspect Repo Scope</button>\` : ""}
      \${row.repo ? \`<button class="btn btn-primary btn-sm" id="btn-ld-sim" type="button">Simulate in repo</button>\` : ""}
    </div>
    <div class="muted" style="font-weight:600;margin-bottom:8px">Fired items (\${(row.fired || []).length})</div>
    <div>\${firedHtml}</div>\`
  );

  $("#btn-ld-session")?.addEventListener("click", () => {
    state.logSession = row.session;
    state.logOffset = 0;
    closeDrawer();
    syncHash();
    loadLogs();
  });
  $("#btn-ld-proj")?.addEventListener("click", () => openProjectDrawer(row.repoName));
  $("#btn-ld-sim")?.addEventListener("click", () => {
    closeDrawer();
    if (row.repoName) simRepoCombo.setValue(row.repoName, true);
    $("#sim-cwd").value = row.repo;
    setSimSub("interactive");
    setView("sim");
  });
  $("#drawer-body").querySelectorAll("[data-open-entry]").forEach((b) => b.addEventListener("click", () => {
    if (!b.dataset.openEntry.startsWith("cue:")) openEntryDrawer(b.dataset.openEntry);
  }));
  $("#drawer-body").querySelectorAll("[data-mute-id]").forEach((b) => b.addEventListener("click", () => muteEntry(b.dataset.muteId, "muted from activity log")));
}

/* ---------- COMMAND PALETTE (Cmd+K) ---------- */
const cmdk = { open: false, hi: 0, items: [], remoteEntries: [] };

const CMDK_BASE = [
  { group: "Quick Actions", label: "Run all 8 isolation & guardrail tests", hint: "Test Suite", run: () => { setSimSub("suite"); setView("sim"); runTestSuite(); } },
  { group: "Quick Actions", label: "Open Interactive Hook Simulator", hint: "Simulator", run: () => { setSimSub("interactive"); setView("sim"); } },
  { group: "Quick Actions", label: "Sync batasd vector index", hint: "Daemon", run: () => syncBatasd() },
  { group: "Quick Actions", label: "Test TurboEA real leak preset", hint: "Preset", run: () => { setSimSub("interactive"); setView("sim"); applyPreset(0); } },
  { group: "Quick Actions", label: "Open Live MCP Tool Workbench", hint: "MCP", run: () => setView("health") },
  { group: "Navigation", label: "Guardrail Overview", hint: "View", run: () => setView("overview") },
  { group: "Navigation", label: "Test Suite & Simulator", hint: "View", run: () => setView("sim") },
  { group: "Navigation", label: "Projects & Scope Matrix", hint: "View", run: () => setView("projects") },
  { group: "Navigation", label: "Memories & Rules Explorer", hint: "View", run: () => setView("explorer") },
  { group: "Navigation", label: "Live Activity Log", hint: "View", run: () => setView("logs") },
  { group: "Navigation", label: "MCP Playground & System Health", hint: "View", run: () => setView("health") },
];

function openCmdk() {
  state.lastFocus = document.activeElement;
  cmdk.open = true;
  cmdk.hi = 0;
  cmdk.remoteEntries = [];
  $("#cmdk-input").value = "";
  $("#cmdk").classList.add("open");
  renderCmdk();
  setTimeout(() => $("#cmdk-input").focus(), 0);
}
function closeCmdk() {
  cmdk.open = false;
  $("#cmdk").classList.remove("open");
  if (state.lastFocus && typeof state.lastFocus.focus === "function") state.lastFocus.focus();
}

const fetchCmdkEntries = debounce(async (q) => {
  if (q.length < 2) { cmdk.remoteEntries = []; renderCmdk(); return; }
  try {
    const res = await api("/api/entries?limit=6&q=" + encodeURIComponent(q));
    if ($("#cmdk-input").value.trim().toLowerCase() === q) {
      cmdk.remoteEntries = res.items || [];
      renderCmdk();
    }
  } catch {}
}, 200);

function renderCmdk() {
  const q = ($("#cmdk-input").value || "").trim().toLowerCase();
  const list = [];
  CMDK_BASE.forEach((item) => {
    if (!q || item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q)) list.push(item);
  });
  const matchingRepos = state.projects
    .filter((p) => !q ? p.recentFires24h > 0 || p.boundMemories > 0 : p.name.toLowerCase().includes(q) || p.segment.toLowerCase().includes(q))
    .slice(0, q ? 8 : 5);
  matchingRepos.forEach((p) => {
    list.push({
      group: "Repositories",
      label: p.name,
      hint: \`\${p.segment} · \${p.ownMemories}o/\${p.boundMemories}b\`,
      run: () => openProjectDrawer(p.name),
    });
  });
  cmdk.remoteEntries.forEach((e) => {
    list.push({
      group: "Corpus Entries",
      label: e.title,
      hint: \`\${e.kind} · \${e.scope}\`,
      run: () => openEntryDrawer(e.id),
    });
  });

  cmdk.items = list;
  if (cmdk.hi >= list.length) cmdk.hi = 0;
  $("#cmdk-count").textContent = \`\${list.length} result(s)\`;
  if (!list.length) {
    $("#cmdk-list").innerHTML = \`<div class="empty" style="margin:8px">No commands, repos, or entries match <b>"\${esc(q)}"</b>.</div>\`;
    return;
  }
  let html = "";
  let lastGroup = "";
  list.forEach((it, i) => {
    if (it.group !== lastGroup) {
      lastGroup = it.group;
      html += \`<div class="cmdk-group">\${esc(it.group)}</div>\`;
    }
    html += \`<button type="button" class="cmdk-item \${i === cmdk.hi ? "hi" : ""}" data-ci="\${i}">
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">\${esc(it.label)}</span>
      <span class="muted mono" style="flex-shrink:0">\${esc(it.hint)}</span>
    </button>\`;
  });
  $("#cmdk-list").innerHTML = html;
  $("#cmdk-list").querySelectorAll("[data-ci]").forEach((b) => {
    b.addEventListener("click", () => {
      const it = cmdk.items[Number(b.dataset.ci)];
      closeCmdk();
      if (it) it.run();
    });
    b.addEventListener("mouseenter", () => {
      cmdk.hi = Number(b.dataset.ci);
      $("#cmdk-list").querySelectorAll("[data-ci]").forEach((x, j) => x.classList.toggle("hi", j === cmdk.hi));
    });
  });
}

$("#btn-cmdk").addEventListener("click", openCmdk);
$("#cmdk").addEventListener("click", (e) => { if (e.target.id === "cmdk") closeCmdk(); });
$("#cmdk-input").addEventListener("input", () => {
  cmdk.hi = 0;
  renderCmdk();
  fetchCmdkEntries($("#cmdk-input").value.trim().toLowerCase());
});
$("#cmdk-input").addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { e.preventDefault(); cmdk.hi = Math.min(cmdk.items.length - 1, cmdk.hi + 1); renderCmdk(); $("#cmdk-list .hi")?.scrollIntoView({ block: "nearest" }); }
  else if (e.key === "ArrowUp") { e.preventDefault(); cmdk.hi = Math.max(0, cmdk.hi - 1); renderCmdk(); $("#cmdk-list .hi")?.scrollIntoView({ block: "nearest" }); }
  else if (e.key === "Enter") {
    e.preventDefault();
    const it = cmdk.items[cmdk.hi];
    closeCmdk();
    if (it) it.run();
  }
});

document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    cmdk.open ? closeCmdk() : openCmdk();
  } else if (e.key === "Escape") {
    if (cmdk.open) closeCmdk();
    else if ($("#drawer").classList.contains("open")) closeDrawer();
  }
});

/* ---------- INIT ---------- */
$$("select.select").forEach(enhanceSelect);

simRepoCombo = createRepoCombobox($("#sim-repo-combo"), {
  placeholder: "Search 155+ repositories…",
  onChange: (_val, repoObj) => {
    if (repoObj) $("#sim-cwd").value = repoObj.path;
  },
});

logRepoCombo = createRepoCombobox($("#log-repo-combo"), {
  placeholder: "All repositories",
  allowClear: true,
  onChange: (val) => {
    state.logRepo = val;
    state.logOffset = 0;
    syncHash();
    loadLogs();
  },
});

renderPresets();
loadOverview().then(() => {
  const def = state.projects.find((p) => p.name === "module-enterprise-architecture-service") || state.projects[0];
  if (def && !simRepoCombo.getValue()) {
    simRepoCombo.setValue(def.name, true);
    $("#sim-cwd").value = def.path;
  }
  applyHash();
});
</script>
</body>
</html>`;
}
