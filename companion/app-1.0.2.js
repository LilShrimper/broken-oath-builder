//BOC 1.0.2
'use strict';
const __BOC_ENV = Object.assign({}, __BOC_LOADER, { version: "1.0.2", assets: {"overlay.html":"<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<title>Lilshrimper Companion App - overlay</title>\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<style>\n  /* Transparent page for an OBS Browser Source. Options in the address: ?only=prev,cur,session,reclaim,level\n     ?compact=1 (one line per number) ?scale=1.25 ?solid=1 (navy page, for testing in a browser) */\n  :root { --navy: rgba(13, 22, 41, .86); --navy2: rgba(22, 34, 60, .9); --gold: #d9b45a; --gold2: #f1d68a; --text: #e9edf5; --dim: #9aa6bd; --red: #e2574c; --line: rgba(217, 180, 90, .35); }\n  html, body { margin: 0; background: transparent; color: var(--text); font: 14px/1.35 \"Segoe UI\", system-ui, sans-serif; }\n  body.solid { background: #0b1222; }\n  #root { display: inline-flex; flex-direction: column; gap: 6px; padding: 6px; transform-origin: top left; }\n  .box { background: var(--navy); border: 1px solid var(--line); border-radius: 8px; padding: 6px 10px; }\n  .cols { display: flex; gap: 6px; align-items: stretch; }\n  .col { min-width: 170px; }\n  h3 { margin: 0 0 4px; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--gold); font-weight: 600; display: flex; gap: 6px; align-items: center; }\n  .map { font-weight: 600; color: var(--gold2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 220px; }\n  .sub { color: var(--dim); font-size: 12px; }\n  .tag { font-size: 10px; padding: 0 5px; border-radius: 3px; border: 1px solid var(--line); color: var(--gold2); text-transform: uppercase; letter-spacing: .05em; }\n  .tag.torment { background: rgba(150, 30, 30, .55); border-color: var(--red); color: #ffd6d0; }\n  .row { display: flex; justify-content: space-between; gap: 12px; white-space: nowrap; }\n  .row .k { color: var(--dim); }\n  .row .v { font-variant-numeric: tabular-nums; }\n  .row .r { color: var(--dim); font-size: 12px; margin-left: 4px; }\n  .reds { color: #ff9b6a; font-size: 12px; max-width: 220px; }\n  /* materials: two narrow columns once there are more than two (owner, 17 Dec 2026: a long list made the box tall) */\n  .mats { display: grid; grid-template-columns: 1fr 1fr; column-gap: 10px; font-size: 12px; margin-top: 2px; border-top: 1px solid rgba(255, 255, 255, .08); padding-top: 2px; }\n  .mats .row { gap: 6px; min-width: 0; }\n  .mats .k { overflow: hidden; text-overflow: ellipsis; max-width: 108px; }\n  .claimed { color: #ff9b6a; font-weight: 700; }\n  .bar { height: 7px; border-radius: 4px; background: rgba(255, 255, 255, .1); overflow: hidden; margin: 3px 0; }\n  .bar i { display: block; height: 100%; background: linear-gradient(90deg, #b8862e, var(--gold2)); }\n  .top { display: flex; gap: 6px; }\n  .top .box { flex: 1; min-width: 200px; }\n  .wait { color: var(--dim); font-style: italic; }\n  body.compact .row .r { display: none; }\n</style>\n</head>\n<body>\n<div id=\"root\"></div>\n<script>\n'use strict';\n// Draws only what /api/view gives (tools/companion/view.js: numbers and plain names), with textContent: no HTML from data.\nconst Q = new URLSearchParams(location.search);\nconst ONLY = Q.get('only') ? new Set(Q.get('only').split(',')) : null;\nif (Q.get('compact')) document.body.classList.add('compact');\nif (Q.get('solid')) document.body.classList.add('solid');\nconst root = document.getElementById('root');\nif (Q.get('scale')) root.style.transform = 'scale(' + Math.max(.5, Math.min(3, +Q.get('scale') || 1)) + ')';\n\nfunction el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }\nfunction big(n) {\n  if (n == null) return '-';\n  const a = Math.abs(n);\n  if (a >= 1e9) return (n / 1e9).toFixed(a >= 1e10 ? 1 : 2) + 'B';\n  if (a >= 1e6) return (n / 1e6).toFixed(a >= 1e7 ? 1 : 2) + 'M';\n  if (a >= 1e4) return (n / 1e3).toFixed(a >= 1e5 ? 0 : 1) + 'k';\n  return Math.round(n).toLocaleString('en-US');\n}\nfunction rate(n, dp) { if (n == null) return '-'; return n < 10 && dp ? n.toFixed(dp) : big(n); }\nfunction dur(ms) {\n  if (ms == null) return '-';\n  const s = Math.round(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;\n  return h ? h + ':' + String(m).padStart(2, '0') + ':' + String(ss).padStart(2, '0') : m + ':' + String(ss).padStart(2, '0');\n}\nfunction eta(ms) {\n  if (ms == null) return '-';\n  const m = Math.round(ms / 60000); if (m < 60) return m + ' min';\n  const h = m / 60; return h < 48 ? h.toFixed(1) + ' h' : (h / 24).toFixed(1) + ' days';\n}\nfunction row(k, v, r) { const d = el('div', 'row'); d.append(el('span', 'k', k)); const s = el('span', 'v', v); if (r) s.append(el('span', 'r', r)); d.append(s); return d; }\n\nfunction column(title, m, isSession, rows) {\n  const box = el('div', 'box col');\n  const h = el('h3', null, title); box.append(h);\n  if (!m) { box.append(el('div', 'wait', isSession ? 'Starting' : title === 'This map' ? 'Not in a map' : 'No map yet')); return box; }\n  if (!isSession) {\n    const name = el('div', 'map', m.name); box.append(name);\n    const sub = el('div', 'sub');\n    sub.textContent = (m.rl != null ? 'Rupture ' + m.rl : '') + (m.live ? '' : m.cleared ? '  ·  cleared' : '  ·  not cleared');\n    if (m.tormented) { const t = el('span', 'tag torment', 'Tormented'); h.append(t); }\n    box.append(sub);\n  } else {\n    const sub = el('div', 'sub', m.maps + (m.maps === 1 ? ' map' : ' maps') + (m.cleared != null ? ', ' + m.cleared + ' cleared' : '')); box.append(sub);\n  }\n  if (rows.time !== false) box.append(row('Time', dur(m.timeMs), isSession && m.avgMapMs ? dur(m.avgMapMs) + ' a map' : ''));\n  if (rows.xp !== false) box.append(row('XP', m.xp == null ? (m.live ? 'at clear' : '-') : (m.xpEstimate ? '~' : '') + big(m.xp), m.xpPerHour != null ? big(m.xpPerHour) + '/h' : ''));\n  if (rows.gold !== false) box.append(row('Gold', big(m.gold), m.goldPerHour != null ? big(m.goldPerHour) + '/h' : ''));\n  if (rows.kills !== false) box.append(row('Kills', m.kills == null ? (m.live ? 'at clear' : '-') : big(m.kills), m.killsPerHour != null ? big(m.killsPerHour) + '/h' : ''));\n  if (m.deaths) box.append(row('Deaths', String(m.deaths)));\n  if (m.torment) box.append(row('Torment', big(m.torment.kills) + ' kills', 'band ' + m.torment.band + ' · ' + dur(m.torment.timeMs)));\n  if (isSession && m.torments) box.append(row('Torments', String(m.torments)));\n  if (m.cores) box.append(row('Torment Cores', String(m.cores)));\n  if (rows.reds !== false) {\n    box.append(row('Reds', String((m.reds || []).length), isSession && m.redsPerHour != null ? rate(m.redsPerHour, 2) + '/h' : ''));\n    if (m.reds && m.reds.length) box.append(el('div', 'reds', (isSession ? m.reds.slice(-4) : m.reds).join(', ')));\n    if (m.shards) box.append(row('Red Shards', String(m.shards)));\n  }\n  if (rows.reclaim !== false && m.reclaim) box.append(row('Reclaim', '+' + big(m.reclaim)));\n  if (rows.reclaim !== false && m.claims) box.append(row('Reclaimed', String(m.claims)));\n  if (rows.mats !== false) {\n    const list = (m.mats || []).filter(x => x.n || isSession);\n    if (list.length > 2) { const g = el('div', 'mats'); for (const x of list) g.append(row(x.name, big(x.n))); box.append(g); }\n    else for (const x of list) box.append(row(x.name, big(x.n)));\n  }\n  return box;\n}\n\nfunction draw(V) {\n  const P = (V.show && V.show.panels) || {}, rows = (V.show && V.show.rows) || {};\n  const on = k => P[k] !== false && (!ONLY || ONLY.has(k));\n  root.replaceChildren();\n  const top = el('div', 'top');\n  if (on('level') && V.level) {\n    const b = el('div', 'box');\n    const h = el('h3', null, (V.hero ? V.hero + '  ·  ' : '') + 'Level ' + V.level.level); b.append(h);\n    if (V.level.pct != null) { const bar = el('div', 'bar'); const i = el('i'); i.style.width = V.level.pct.toFixed(1) + '%'; bar.append(i); b.append(bar); }\n    b.append(row('Next level', V.level.pct != null ? V.level.pct.toFixed(1) + '%' : 'after a clear', V.level.etaMs != null ? 'in ' + eta(V.level.etaMs) : ''));\n    top.append(b);\n  }\n  if (on('reclaim') && V.reclaim && rows.reclaim !== false) {\n    const R = V.reclaim, b = el('div', 'box');\n    b.append(el('h3', null, 'Reclaiming'));\n    b.append(el('div', 'map', R.red));\n    if (R.justClaimed) b.append(el('div', 'claimed', 'Reclaimed!'));\n    if (R.pct != null) { const bar = el('div', 'bar'); const i = el('i'); i.style.width = Math.min(100, R.pct).toFixed(1) + '%'; bar.append(i); b.append(bar); }\n    b.append(row(R.ready ? 'Ready to reclaim' : (R.pct != null ? R.pct.toFixed(1) + '%' : '-'), R.pts != null && R.bar ? big(R.pts) + ' / ' + big(R.bar) : ''));\n    if (R.last) b.append(row('Last', '+' + big(R.last.pts), R.last.src));\n    if (!R.ready) b.append(row('Drop in', R.etaMs != null ? eta(R.etaMs) : 'after a clear', R.runsLeft != null ? R.runsLeft + ' maps' : ''));\n    top.append(b);\n  }\n  if (top.childNodes.length) root.append(top);\n  const cols = el('div', 'cols');\n  if (on('prev')) cols.append(column('Previous map', V.prev, false, rows));\n  if (on('cur')) cols.append(column('This map', V.cur, false, rows));\n  if (on('session')) cols.append(column('Session', V.session, true, rows));\n  if (cols.childNodes.length) root.append(cols);\n}\n\nlet failed = 0;\nasync function poll() {\n  try {\n    const r = await fetch('/api/view', { cache: 'no-store' });\n    if (!r.ok) throw 0;\n    draw(await r.json()); failed = 0;\n  } catch (e) {\n    if (++failed === 3) { root.replaceChildren(); const b = el('div', 'box wait', 'Lilshrimper Companion App not running'); root.append(b); }\n  }\n  setTimeout(poll, 1000);\n}\npoll();\n</script>\n</body>\n</html>\n","setup.html":"<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<title>Lilshrimper Companion App - setup</title>\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<style>\n  :root { --bg: #0b1222; --panel: #131d33; --gold: #d9b45a; --gold2: #f1d68a; --text: #e9edf5; --dim: #9aa6bd; --line: #2a3a5c; --warn: #e2a64c; }\n  body { margin: 0; background: var(--bg); color: var(--text); font: 14px/1.45 \"Segoe UI\", system-ui, sans-serif; }\n  main { max-width: 980px; margin: 0 auto; padding: 16px; }\n  h1 { color: var(--gold2); font-size: 20px; margin: 0 0 4px; }\n  h2 { color: var(--gold); font-size: 14px; text-transform: uppercase; letter-spacing: .06em; margin: 18px 0 6px; }\n  .warn { border: 1px solid var(--warn); color: #ffe2b0; background: rgba(226, 166, 76, .12); padding: 8px 12px; border-radius: 6px; }\n  .panel { background: var(--panel); border: 1px solid var(--line); border-radius: 8px; padding: 10px 14px; }\n  table { border-collapse: collapse; } td { padding: 2px 12px 2px 0; vertical-align: top; } td:first-child { color: var(--dim); }\n  label { display: inline-flex; gap: 6px; align-items: center; margin: 2px 14px 2px 0; }\n  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 2px 8px; }\n  button { background: #1d2b4a; color: var(--text); border: 1px solid var(--gold); border-radius: 5px; padding: 5px 12px; cursor: pointer; font: inherit; }\n  button:hover { background: #26375e; }\n  code { background: #0e1730; padding: 2px 6px; border-radius: 4px; color: var(--gold2); }\n  .dim { color: var(--dim); }\n  .ok { color: #8fd18a; } .bad { color: #ff8a7a; }\n  iframe { width: 100%; height: 420px; border: 1px solid var(--line); border-radius: 8px; background: #0b1222; }\n</style>\n</head>\n<body>\n<main>\n  <h1>Lilshrimper Companion App</h1>\n  <p class=\"warn\">Keep this page off stream: it shows file paths and your character's name. Put only the overlay address below in OBS.</p>\n\n  <h2>Overlay for OBS</h2>\n  <div class=\"panel\">\n    <p>In OBS: add a <b>Browser</b> source, set its URL to <code id=\"ourl\"></code> <button id=\"copy\" type=\"button\">Copy</button>, width 760, height 420. The page is see-through.</p>\n    <p class=\"dim\">Options you can add to the address: <code>?only=cur,session</code> (panels: prev, cur, session, reclaim, level), <code>&amp;compact=1</code> (no per-hour numbers), <code>&amp;scale=1.25</code>.</p>\n  </div>\n\n  <div id=\"upd\" class=\"panel\" hidden style=\"margin-top:12px;border-color:var(--gold)\"></div>\n\n  <h2>Status</h2>\n  <div class=\"panel\"><table id=\"status\"></table>\n    <p><button id=\"reset\" type=\"button\">Reset session</button> <span class=\"dim\">Starts the session totals from now. The reclaim bar and level stay.</span></p>\n    <p><button id=\"quit\" type=\"button\">Close the app</button> <span class=\"dim\" id=\"quitNote\">Stops Lilshrimper Companion App. Closing its window does the same.</span></p>\n  </div>\n\n  <h2>What the overlay shows</h2>\n  <div class=\"panel\">\n    <div><label><input type=\"checkbox\" id=\"showHero\"> Show hero name</label></div>\n    <div id=\"panels\"></div>\n    <div id=\"rows\"></div>\n  </div>\n\n  <h2>Materials to track</h2>\n  <div class=\"panel\">\n    <p class=\"dim\">Counted from the game log's pouch lines. Embers, Echoes and rare materials show up there; land materials picked up in maps mostly do not (not in the log), so their counts read low.</p>\n    <div class=\"grid\" id=\"mats\"></div>\n  </div>\n\n  <h2>Preview</h2>\n  <iframe id=\"preview\" title=\"Overlay preview\"></iframe>\n  <p class=\"dim\">XP and kills come in when a map is cleared (the game writes them only then). Gold updates about every 11 seconds, when the game saves. A map left without a clear counts its time, gold and loot but no XP or kills. A map shows as Tormented from the moment its Oath-stone is placed.</p>\n</main>\n<script>\n'use strict';\nconst $ = id => document.getElementById(id);\nconst OURL = location.origin + '/overlay';\n$('ourl').textContent = OURL;\n$('preview').src = '/overlay?solid=1';\n$('copy').onclick = () => navigator.clipboard.writeText(OURL).then(() => { $('copy').textContent = 'Copied'; setTimeout(() => $('copy').textContent = 'Copy', 1500); });\nconst PANELS = { level: 'Level', reclaim: 'Reclaim', prev: 'Previous map', cur: 'This map', session: 'Session' };\nconst ROWS = { time: 'Time', xp: 'XP', gold: 'Gold', kills: 'Kills', reds: 'Reds', reclaim: 'Reclaim points', mats: 'Materials' };\nlet S = null;\nfunction el(tag, text) { const e = document.createElement(tag); if (text != null) e.textContent = text; return e; }\nfunction check(label, on, change) { const l = el('label'), i = el('input'); i.type = 'checkbox'; i.checked = on; i.onchange = () => change(i.checked); l.append(i, document.createTextNode(label)); return l; }\nasync function post(p, b) { const r = await fetch(p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b || {}) }); return r.json(); }\nasync function send() { const r = await post('/api/settings', S); S = r.settings; }\nfunction ago(ms) { if (ms == null) return 'never'; const s = Math.round(ms / 1000); return s < 60 ? s + ' s ago' : Math.round(s / 60) + ' min ago'; }\n\nasync function load(first) {\n  const j = await (await fetch('/api/setup', { cache: 'no-store' })).json();\n  const st = j.status, tb = $('status'); tb.replaceChildren();\n  const tr = (k, v, cls) => { const r = el('tr'); r.append(el('td', k)); const d = el('td', v); if (cls) d.className = cls; r.append(d); tb.append(r); };\n  tr('Game log', st.logFound ? st.log : 'Not found: ' + st.log + ' (start the game once)', st.logFound ? '' : 'bad');\n  tr('Last game line', st.lastLineAgo == null ? 'none yet' : ago(st.lastLineAgo), st.lastLineAgo != null && st.lastLineAgo < 120e3 ? 'ok' : 'dim');\n  tr('Character', st.hero || 'not seen yet (the game saves about every 11 s)');\n  tr('Game data', st.gamedata, /missing/.test(st.gamedata) ? 'bad' : '');\n  tr('Saves (live links)', st.saves);\n  if (st.settingsError) tr('Settings', st.settingsError, 'bad');\n  const U = j.update || {};\n  tr('Version', st.version + (!U.packed ? ' (run from the project)' : U.available ? '' : U.error ? ' (' + U.error + ')' : U.checked ? ' (up to date)' : ''));\n  showUpdate(U);\n  if (!first) return;\n  S = j.settings;\n  $('showHero').checked = !!S.showHero; $('showHero').onchange = e => { S.showHero = e.target.checked; send(); };\n  const P = $('panels'); P.replaceChildren(el('span', 'Panels: '));\n  for (const [k, n] of Object.entries(PANELS)) P.append(check(n, S.panels[k] !== false, v => { S.panels[k] = v; send(); }));\n  const R = $('rows'); R.replaceChildren(el('span', 'Rows: '));\n  for (const [k, n] of Object.entries(ROWS)) R.append(check(n, S.rows[k] !== false, v => { S.rows[k] = v; send(); }));\n  const M = $('mats'); M.replaceChildren();\n  for (const m of j.materials) M.append(check(m.name + (m.seen ? '' : ''), S.materials.includes(m.id), v => { S.materials = v ? [...S.materials.filter(x => x !== m.id), m.id] : S.materials.filter(x => x !== m.id); send(); }));\n}\n// An update is offered here only (never on the overlay). Notes are plain text from the release's version file.\nlet updShown = '';\nfunction showUpdate(U) {\n  const box = $('upd'), key = [U.available, U.latest, U.needsExe, U.installing, U.error, U.installed].join('|');\n  if (key === updShown) return; updShown = key;\n  box.replaceChildren(); box.hidden = !U.available;\n  if (!U.available) return;\n  const h = el('p'); const b = el('b', 'Version ' + U.latest + ' is out'); h.append(b, document.createTextNode(' (you have ' + U.current + ').')); box.append(h);\n  if (U.notes && U.notes.length) { const ul = el('ul'); for (const n of U.notes) ul.append(el('li', n)); box.append(ul); }\n  if (U.needsExe) {\n    // the exe itself is a GitHub release of the site's repo (owner, 17 Dec 2026: too big for the site's own files); a fixed address, never one from the version file\n    const p = el('p', 'This one needs a new LilshrimperCompanion.exe. Close the app, download the new file and put it in place of the old one: '), a = el('a', 'download LilshrimperCompanion.exe');\n    a.href = 'https://github.com/LilShrimper/broken-oath-builder/releases/latest/download/LilshrimperCompanion.exe'; a.rel = 'noopener'; a.style.color = 'var(--gold2)';\n    p.append(a); box.append(p); return;\n  }\n  const btn = el('button', U.installing ? 'Installing' : 'Install and restart'); btn.type = 'button'; btn.disabled = !!U.installing;\n  btn.onclick = async () => {\n    btn.disabled = true; btn.textContent = 'Installing';\n    const r = await post('/api/update/install').catch(() => null);\n    if (r && r.ok) { box.replaceChildren(el('p', 'Installed. The app is starting again: this page reloads in a few seconds.')); setTimeout(() => location.reload(), 5000); }\n    else { updShown = ''; load(false); }\n  };\n  const p = el('p'); p.append(btn, document.createTextNode(' Takes a few seconds. The session totals start again; settings stay.')); box.append(p);\n  if (U.error) { const e = el('p', U.error); e.className = 'bad'; box.append(e); }\n}\n$('quit').onclick = async () => {\n  if (!confirm('Close Lilshrimper Companion App? The overlay stops until you start it again.')) return;\n  const r = await post('/api/quit').catch(() => null);\n  $('quitNote').textContent = r && r.ok === false ? 'Run from the project: stop it in its terminal.' : 'Closed. Start LilshrimperCompanion.exe to use it again.';\n};\n$('reset').onclick = async () => { if (confirm('Start the session totals from now?')) await post('/api/reset'); };\nload(true); setInterval(() => load(false), 3000);\n</script>\n</body>\n</html>\n"} });
const __mods = {
"companion": function (module, exports, require, __dirname) {
// Lilshrimper Companion App (owner, 17 Dec 2026): a session tracker that follows BrokenOath.log while you play.
//   node tools/companion/companion.js [--port 8770] [--log <file>] [--saves <folder>] [--whole-log] [--gamedata <file>]
// Then open http://127.0.0.1:8770/ (setup, keep it off stream) and add http://127.0.0.1:8770/overlay to OBS as a
// Browser Source (transparent). Read only: it never writes to the game's files, and it answers only this PC.
//
// Stream safety (owner, 17 Dec 2026): the overlay gets only what view.js builds (numbers, fixed words, names looked up
// in the game data); paths, errors and the hero name stay on the setup page. Every page and API answer checks the
// Host header (no other site can reach it by a DNS trick) and the setup API answers only this server's own pages.
// The saves routes (/saves) are for the builder's live links: they list and send BO_Char_*.sav files (never _bak or
// account / stash files) only to the builder's own pages, so the page can update a live link without the folder picker
// (Chrome refuses AppData folders to web pages, src/livelink.js).
// Packed as LilshrimperCompanion.exe (tools/companion-release.js) it opens the setup page itself and offers its own updates
// there (update.js): --no-open skips the browser, --update-base is for tests.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const { parseLine } = require('./parse');
const { Tracker } = require('./tracker');
const { loadGameData, namesFrom } = require('./names');
const view = require('./view');
const env = require('./env');
const { Updater } = require('./update');

const args = process.argv.slice(2);
const arg = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
const BASE = path.join(process.env.LOCALAPPDATA || '', 'BrokenOath', 'Saved');
const PORT = +arg('port', 8770);
const LOG = arg('log', path.join(BASE, 'Logs', 'BrokenOath.log'));
const SAVES = arg('saves', path.join(BASE, 'SaveGames'));
const SETTINGS = env.settingsFile;
const SITE_ORIGINS = ['https://builder.lilshrimper.dev', 'https://lilshrimper.github.io', 'http://localhost:8765', 'http://127.0.0.1:8765', 'http://localhost:8766', 'http://127.0.0.1:8766'];

const DEFAULTS = {
  showHero: false,
  materials: ['ember', 'echoes', 'oathsteel', 'gloomsilver', 'forgeheart'],
  panels: { prev: true, cur: true, session: true, reclaim: true, level: true },
  rows: { time: true, xp: true, gold: true, kills: true, reds: true, mats: true, reclaim: true },
};
let S = Object.assign({}, DEFAULTS);
try { S = Object.assign({}, DEFAULTS, JSON.parse(fs.readFileSync(SETTINGS, 'utf8'))); } catch (e) { /* first run */ }
const saveSettings = () => { try { fs.writeFileSync(SETTINGS, JSON.stringify(S, null, 1)); } catch (e) { status.settingsError = 'Could not save settings: ' + e.message; } };

let N = namesFrom(null), gdFrom = 'none';
const T = new Tracker({ barOf: id => N.barOf(id) });
const updater = new Updater({ base: arg('update-base', null) });
const status = { version: env.version, log: LOG, saves: SAVES, logFound: false, lastLine: null, launches: 0, settingsError: null, gamedata: 'loading' };

// ---------- following the log ----------
let pos = 0, head = '', rest = '', timer = null;
function feedText(text) {
  const lines = (rest + text).split(/\r?\n/); rest = lines.pop();
  for (const l of lines) { const e = parseLine(l); if (e) { T.feed(e); status.lastLine = e.t; } }
}
function readFrom(fd, from, to) {
  const len = to - from; if (len <= 0) return '';
  const buf = Buffer.alloc(len); fs.readSync(fd, buf, 0, len, from); return buf.toString('utf8');
}
function tick() {
  let st; try { st = fs.statSync(LOG); } catch (e) { status.logFound = false; return; }
  status.logFound = true;
  let fd; try { fd = fs.openSync(LOG, 'r'); } catch (e) { return; }
  try {
    const h = readFrom(fd, 0, Math.min(200, st.size));
    // a new launch: the game moved the old log to a backup and began a new file
    if (st.size < pos || (head && h.slice(0, head.length) !== head.slice(0, h.length))) { pos = 0; rest = ''; status.launches++; }
    head = h;
    if (st.size > pos) { const CH = 8 << 20; while (pos < st.size) { const to = Math.min(st.size, pos + CH); feedText(readFrom(fd, pos, to)); pos = to; } }
  } finally { fs.closeSync(fd); }
}

// ---------- the pages ----------
const PAGES = { '/overlay': 'overlay.html', '/setup': 'setup.html' };
const json = (res, code, obj, extra) => { res.writeHead(code, Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, extra || {})); res.end(JSON.stringify(obj)); };
const okHost = req => new RegExp('^(127\\.0\\.0\\.1|localhost):' + PORT + '$').test(req.headers.host || '');
const ownOrigin = o => !o || o === 'http://127.0.0.1:' + PORT || o === 'http://localhost:' + PORT;
const liveClock = () => status.lastLine && Date.now() - status.lastLine < 120e3 ? Date.now() : (T.now || Date.now());

function body(req) {
  return new Promise((resolve, reject) => {
    let n = 0; const parts = [];
    req.on('data', c => { n += c.length; if (n > 64e3) { reject(new Error('too big')); req.destroy(); } else parts.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(parts).toString('utf8') || '{}')); } catch (e) { reject(e); } });
  });
}
function cleanSettings(x) {
  const o = {};
  if (typeof x.showHero === 'boolean') o.showHero = x.showHero;
  if (Array.isArray(x.materials)) o.materials = x.materials.filter(id => typeof id === 'string' && /^[a-z0-9_]{1,40}$/.test(id)).slice(0, 20);
  for (const k of ['panels', 'rows']) if (x[k] && typeof x[k] === 'object') { o[k] = {}; for (const j of Object.keys(DEFAULTS[k])) o[k][j] = x[k][j] !== false; }
  return o;
}
const isCharSave = n => /^BO_Char_[A-Za-z0-9_\-]{1,80}\.sav$/.test(n) && !/_bak\.sav$/i.test(n);
// The character saves sit in one folder per Steam account (the folder's name is the Steam ID, "<id>_pt" for the
// Playtest). The page gets each file's own name and an opaque key, never the folder, so the Steam ID stays here.
const crypto = require('crypto');
function charSaves() {
  const out = [];
  const dirs = [SAVES]; try { for (const d of fs.readdirSync(SAVES, { withFileTypes: true })) if (d.isDirectory()) dirs.push(path.join(SAVES, d.name)); } catch (e) { return out; }
  for (const dir of dirs) {
    let names = []; try { names = fs.readdirSync(dir).filter(isCharSave); } catch (e) { continue; }
    for (const name of names) {
      const file = path.join(dir, name), st = fs.statSync(file);
      out.push({ key: crypto.createHash('sha256').update(KEY_SALT + file).digest('hex').slice(0, 24), name, mtime: st.mtimeMs, size: st.size, file });
    }
  }
  return out;
}
const KEY_SALT = crypto.randomBytes(16).toString('hex'); // new keys each run

const server = http.createServer(async (req, res) => {
  if (!okHost(req)) { res.writeHead(403); return res.end(); }
  const url = new URL(req.url, 'http://x'), p = url.pathname, origin = req.headers.origin;
  try {
    // live link saves: only the builder's pages may read them
    if (p === '/saves' || p.startsWith('/saves/')) {
      if (!SITE_ORIGINS.includes(origin)) { res.writeHead(403); return res.end(); }
      const cors = { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin', 'Access-Control-Allow-Private-Network': 'true', 'Access-Control-Allow-Methods': 'GET', 'Access-Control-Allow-Headers': '*' };
      if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
      if (req.method !== 'GET') { res.writeHead(405, cors); return res.end(); }
      if (p === '/saves') {
        return json(res, 200, { saves: charSaves().map(({ key, name, mtime, size }) => ({ key, name, mtime, size })) }, cors);
      }
      const hit = charSaves().find(x => x.key === p.slice(7));
      if (!hit) { res.writeHead(404, cors); return res.end(); }
      const buf = fs.readFileSync(hit.file);
      res.writeHead(200, Object.assign({ 'Content-Type': 'application/octet-stream', 'Cache-Control': 'no-store' }, cors)); return res.end(buf);
    }
    if (origin && !ownOrigin(origin)) { res.writeHead(403); return res.end(); }
    if (p === '/' ) { res.writeHead(302, { Location: '/setup' }); return res.end(); }
    if (PAGES[p]) { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Frame-Options': 'SAMEORIGIN' }); return res.end(env.asset(PAGES[p])); }
    if (p === '/api/view') return json(res, 200, view.build(T, N, S, liveClock()));
    // the setup page: paths and the hero name, kept off the overlay
    if (p === '/api/setup' && req.method === 'GET') {
      const pouch = new Set(Object.keys(T.session.mats));
      return json(res, 200, {
        status: Object.assign({}, status, { lastLineAgo: status.lastLine ? Date.now() - status.lastLine : null, hero: T.hero, heroes: [...T.heroes] }),
        settings: S, port: PORT, update: updater.state,
        materials: Object.entries(N.mats).map(([id, name]) => ({ id, name, seen: pouch.has(id) })),
      });
    }
    if (req.method === 'POST' && (req.headers['content-type'] || '').startsWith('application/json')) {
      if (p === '/api/reset') { T.resetSession(liveClock()); return json(res, 200, { ok: true }); }
      // updates: only this server's own setup page gets here (the Origin check above), and only a signed file is ever kept
      // Close the app from its own setup page: the only way out for a copy that runs without a window.
      if (p === '/api/quit') { json(res, 200, { ok: env.packed }); if (env.packed) setTimeout(() => process.exit(0), 300); return; }
      if (p === '/api/update/check') return json(res, 200, { update: await updater.check() });
      if (p === '/api/update/install') {
        const ok = await updater.install();
        json(res, 200, { ok, update: updater.state });
        if (ok) setTimeout(restart, 400);
        return;
      }
      if (p === '/api/settings') { Object.assign(S, cleanSettings(await body(req))); saveSettings(); return json(res, 200, { ok: true, settings: S }); }
    }
    res.writeHead(404); res.end();
  } catch (e) { json(res, 500, { error: 'failed' }); }
});

// After an update: start the exe again (the loader then runs the new app) and leave. The new one waits for the port.
function restart() {
  if (!env.packed) return;
  clearInterval(timer);
  const next = args.filter(a => a !== '--no-open').concat('--no-open');
  server.close();
  if (server.closeAllConnections) server.closeAllConnections();
  const q = s => '"' + String(s).replace(/"/g, '') + '"'; // each word quoted by us (verbatim), no quote inside one
  // Through "start", so the new copy gets a window of its own: started directly (detached, no stdio) Windows gave it no
  // window at all, and the app ran on with nothing to close (owner, 17 Dec 2026, after the first real update).
  require('child_process').spawn('cmd.exe', ['/c', 'start', '"Lilshrimper Companion App"', q(env.exe)].concat(next.map(q)), { detached: true, stdio: 'ignore', cwd: env.dataDir, windowsVerbatimArguments: true }).unref();
  setTimeout(() => process.exit(0), 200);
}
let listenTries = 0;

(async () => {
  const g = await loadGameData({ file: arg('gamedata', null) || undefined });
  N = namesFrom(g.gd); gdFrom = g.from; status.gamedata = g.gd ? 'loaded (' + gdFrom + ')' : 'missing: names and the xp table are unknown';
  tick(); // the log so far: hero, gold, level, the reclaim target
  if (!arg('whole-log', false)) T.resetSession(liveClock()); // the session starts now; --whole-log starts it at the launch
  timer = setInterval(tick, 1000);
  const listen = () => server.listen(PORT, '127.0.0.1');
  server.on('listening', () => {
    console.log('Lilshrimper Companion App ' + env.version);
    console.log('  Setup (keep off stream): http://127.0.0.1:' + PORT + '/setup');
    console.log('  Overlay (OBS Browser Source): http://127.0.0.1:' + PORT + '/overlay');
    console.log('  Game data: ' + status.gamedata);
    console.log('  Game log ' + (status.logFound ? 'found' : 'not found yet'));
    if (env.packed) {
      console.log('  Keep this window open while you play. Close it to stop the app.');
      if (!arg('no-open', false)) require('child_process').exec('start "" "http://127.0.0.1:' + PORT + '/setup"');
      updater.check(); setInterval(() => updater.check(), 6 * 3600e3).unref();
    }
  });
  server.on('error', e => {
    // just restarted after an update: the old one may still hold the port for a moment
    if (e.code === 'EADDRINUSE' && env.packed && arg('no-open', false) && listenTries++ < 20) return setTimeout(listen, 500);
    console.error(e.code === 'EADDRINUSE' ? 'Port ' + PORT + ' is in use: is Lilshrimper Companion App already running? Or start it with --port <another>.' : e.message);
    if (env.packed) setTimeout(() => process.exit(1), 15000); else process.exit(1); // packed: leave the window up long enough to read
  });
  listen();
})();

},
"env": function (module, exports, require, __dirname) {
// Lilshrimper Companion App: where it runs from. Two ways (owner, 17 Dec 2026):
//   from the project (node tools/companion/companion.js): files next to this script, no updates;
//   packed into LilshrimperCompanion.exe (tools/companion-release.js): the loader (loader.js) hands the bundled app an
//   environment, __BOC_ENV: the folder of the exe (settings, the game data copy and a downloaded update live there),
//   the pages as text, and the public key updates must be signed with.
'use strict';
const fs = require('fs'), path = require('path');
/* global __BOC_ENV */
const E = typeof __BOC_ENV !== 'undefined' ? __BOC_ENV : null;
const here = E ? E.dataDir : __dirname;
// Settings and the game data copy: the app's folder in the user's app data (%LOCALAPPDATA%\LilshrimperCompanion), so no
// files appear around the exe. The first exe (loader 1) names the exe's own folder as dataDir and reads its update file
// there, so for it only these two move, and what it had next to the exe is copied over once.
const home = (() => {
  if (!E) return __dirname;
  if (E.loader >= 2) return E.dataDir;
  try {
    const d = path.join(process.env.LOCALAPPDATA || path.join(require('os').homedir(), 'AppData', 'Local'), 'LilshrimperCompanion'); fs.mkdirSync(d, { recursive: true }); fs.accessSync(d, fs.constants.W_OK);
    for (const f of ['LilshrimperCompanion.settings.json', 'LilshrimperCompanion.gamedata.json']) { const a = path.join(E.dataDir, f), b = path.join(d, f); if (fs.existsSync(a) && !fs.existsSync(b)) { fs.copyFileSync(a, b); try { fs.unlinkSync(a); } catch (e) { /* stays */ } } }
    return d;
  } catch (e) { return E.dataDir; }
})();
module.exports = {
  packed: !!E,
  dataDir: here,
  exe: E ? E.exe : null,
  loader: E ? E.loader : 0, // the loader's own number: an update may ask for a newer exe (minLoader)
  pub: E ? E.pub : require('./pubkey'),
  version: E ? E.version : JSON.parse(fs.readFileSync(path.join(__dirname, 'version.json'), 'utf8')).version,
  asset: name => E ? E.assets[name] : fs.readFileSync(path.join(__dirname, name), 'utf8'),
  // per-PC files: the app's own folder when packed, next to the script otherwise (as before)
  settingsFile: path.join(home, E ? 'LilshrimperCompanion.settings.json' : 'settings.json'),
  gamedataFile: path.join(home, E ? 'LilshrimperCompanion.gamedata.json' : '.gamedata-cache.json'),
  updateFile: E ? path.join(here, 'LilshrimperCompanion.update.js') : null, // + ".sig"; the loader runs it when its signature holds
};

},
"update": function (module, exports, require, __dirname) {
// Lilshrimper Companion App: updates (owner, 17 Dec 2026: "check on load if there is an update, and ask to install it").
// Only the packed exe updates itself. On start (and every 6 hours) it reads our site's version file; when that names a
// newer version the SETUP page offers Install (never the overlay). Install downloads the new app file (about 100 KB),
// checks its fingerprint and its signature, keeps it next to the exe and starts the exe again; the loader checks the
// signature once more on every start before running it.
//
// Safety: an updater is a way to run new code on a streamer's PC, so nothing is trusted but the signature. Releases are
// signed (Ed25519) with a key that never leaves the owner's PC (tools/companion-release.js, .companion-key, not in git);
// the exe carries the public key. A changed site, a changed download or a file swapped on disk fails the check and the
// app keeps running what it has. The version sits inside the signed file (first line), and only a higher version is
// taken, so an old signed release cannot be pushed back in. Nothing about the player is sent: one plain GET of our own
// file. Notes shown on the setup page are plain text (letters, digits, simple punctuation), set with textContent.
'use strict';
const fs = require('fs'), https = require('https'), http = require('http'), crypto = require('crypto');
const env = require('./env');

const SITE_BASE = 'https://builder.lilshrimper.dev/companion/';
const MAX_MANIFEST = 64e3, MAX_APP = 4e6;
const VER = /^\d{1,4}\.\d{1,4}\.\d{1,4}$/;
const cmp = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1; return 0; };
const note = s => typeof s === 'string' && /^[\p{L}\p{N} '’:,.()&+\-/%!?]{1,200}$/u.test(s) ? s : null;

// base: the site, or for tests a server on this PC (--update-base http://127.0.0.1:<port>/companion/); the signature
// check is the same either way
function baseOf(x) { return typeof x === 'string' && /^http:\/\/127\.0\.0\.1:\d{2,5}\/[a-z0-9/_-]*$/.test(x) ? x : SITE_BASE; }

function get(url, max) {
  return new Promise((resolve, reject) => {
    const req = (url.startsWith('https:') ? https : http).get(url, { headers: { 'User-Agent': 'bo-companion' }, timeout: 8000 }, res => {
      if (res.statusCode !== 200) { res.resume(); return reject(new Error('HTTP ' + res.statusCode)); }
      let n = 0; const parts = [];
      res.on('data', c => { n += c.length; if (n > max) { req.destroy(new Error('too big')); } else parts.push(c); });
      res.on('end', () => resolve(Buffer.concat(parts)));
    });
    req.on('timeout', () => req.destroy(new Error('timeout'))); req.on('error', reject);
  });
}

// The signed app file: first line "//BOC <version>", then the app. true only when the signature holds for these bytes.
function verify(buf, sigB64, pubPem) {
  try { return crypto.verify(null, buf, crypto.createPublicKey(pubPem), Buffer.from(String(sigB64), 'base64')); } catch (e) { return false; }
}
const versionOf = buf => { const m = /^\/\/BOC (\d{1,4}\.\d{1,4}\.\d{1,4})\r?\n/.exec(buf.subarray(0, 40).toString('latin1')); return m ? m[1] : null; };

function readManifest(buf) {
  const j = JSON.parse(buf.toString('utf8'));
  if (!j || j.schema !== 1 || !VER.test(j.version) || !/^app-\d{1,4}\.\d{1,4}\.\d{1,4}\.js$/.test(j.file) || j.file !== 'app-' + j.version + '.js') throw new Error('bad version file');
  if (!/^[0-9a-f]{64}$/.test(j.sha256) || typeof j.sig !== 'string' || !/^[A-Za-z0-9+/=]{80,100}$/.test(j.sig)) throw new Error('bad version file');
  return { version: j.version, file: j.file, sha256: j.sha256, sig: j.sig, minLoader: Number.isInteger(j.minLoader) ? j.minLoader : 1,
    notes: (Array.isArray(j.notes) ? j.notes : []).map(note).filter(Boolean).slice(0, 8) };
}

class Updater {
  constructor(opt = {}) {
    this.base = baseOf(opt.base);
    this.state = { current: env.version, packed: env.packed, latest: null, available: false, needsExe: false, notes: [], checked: null, error: null, installing: false, installed: null };
    this.manifest = null;
  }
  async check() {
    const s = this.state;
    if (!env.packed) return s; // run from the project: updated with the project itself
    try {
      const m = readManifest(await get(this.base + 'version.json', MAX_MANIFEST));
      this.manifest = m; s.latest = m.version; s.error = null; s.checked = Date.now();
      s.available = cmp(m.version, env.version) > 0; s.needsExe = s.available && m.minLoader > env.loader; s.notes = s.available ? m.notes : [];
    } catch (e) { s.error = 'Could not check for updates'; s.checked = Date.now(); }
    return s;
  }
  // Downloads, checks and keeps the update. Resolves true when the app should start again.
  async install() {
    const s = this.state, m = this.manifest;
    if (!env.packed || !m || !s.available || s.needsExe || s.installing) return false;
    s.installing = true;
    try {
      const buf = await get(this.base + m.file, MAX_APP);
      if (crypto.createHash('sha256').update(buf).digest('hex') !== m.sha256) throw new Error('The download does not match its fingerprint');
      if (!verify(buf, m.sig, env.pub)) throw new Error('The download is not signed by the builder');
      const v = versionOf(buf);
      if (v !== m.version || cmp(v, env.version) <= 0) throw new Error('The download is not the version offered');
      const tmp = env.updateFile + '.new';
      fs.writeFileSync(tmp, buf); fs.writeFileSync(env.updateFile + '.sig', m.sig); fs.renameSync(tmp, env.updateFile);
      s.installed = v; s.error = null; return true;
    } catch (e) { s.error = 'Update not installed: ' + String(e.message || e).slice(0, 120); return false; }
    finally { s.installing = false; }
  }
}

module.exports = { Updater, verify, versionOf, readManifest, cmp, baseOf, SITE_BASE };

},
"parse": function (module, exports, require, __dirname) {
// Lilshrimper Companion App: reads one line of BrokenOath.log and gives back a small event, or null.
// Only the line kinds below are read; every other line is skipped. An event holds numbers, game ids and a few game
// names, never the line itself, so nothing else the line carries (Steam ID, save ids, paths, character names in other
// lines) can reach the tracker. The hero name in "Save:" lines is kept as `hero` for the setup page and shown on the
// overlay only when the player turns that on (safe.js).
// Line shapes read from the owner's logs, 16-17 Dec 2026 (game build 117, 11 launches, 92 maps):
//   Zone: SetZone 'Green Wood' (rift): 55 packs, ...                         map start (name, rift / zone)
//   Zone rift: act 0, area level 84 (offset +0), rift level 180, ...          the map's Rupture Level
//   Travel: to /Game/BrokenOath/Maps/L_Riftmap (card ...)                     left the map (Rupture map screen)
//   XpRun93: map_clear (dry) xp 3630296 start 208909715 level 82              xp of a cleared map, total before it
//   Telemetry: map_clear queued {"rift_level":180,...,"seconds":125,"deaths":0,"kills":592,...}  (cut at 700 chars;
//     the fields read here come before the cut)
//   Save: <hero> level 82, 20 items, 120 passives, 1008272 gold written (autosave)    about every 11 s
//   Pouch79: gold 1040373 -> 1040845 (+472) / Pouch79: ember 5252 -> 5253 (+1)        pouch totals as they move
//   UXQ r60: Dragonling grabs ember:4 gold - pickup_gold                               the Dragonling picks a material up (as oath.tools reads it; 17 Dec 2026).
//                                                                                       Only some pickups get this line, and a later Pouch79 line counts them again
//   MatSrc13: +1 oathsteel from BOWorldItem:ABOWorldItem::Pickup                       rare material picked up
//   LevelSay101: level 83 banner '...'                                                 level up
//   DeathXp98: level 82 fell in a Rupture, lost 2325000 xp (...)                       death in a Rupture (counted as a death
//     only: the xp it names is not what the total loses, 17 Dec 2026 below)
//   Saves73: progress kept for <save id> (stash take: level 84, xp 327561354, ...)     the hero's xp total (stash, quit);
//     the save id is never kept
//   Loot: Sindri's Coal (Unique, ilvl 84) from ...                                     a red dropped
//   RedShards251: the_slow_verdict picked up, 1 held                                   a Red Shard picked up
//   RedSeek15: target veinwrit_grips (0 points of 62500 kept)                         reclaim target chosen
//   RedSeek15: +146 on veinwrit_grips (clear): 0.8% -> 1.0%                            reclaim points (clear, offer_red, offer_shard ...)
//   RedSeek15: offered the red u200_firebrand_codex                                    a red sacrificed
//   RedSeek15: +3000 on crook_of_the_vale (offer_red): 98.0% -> 100.0%, RECLAIMED      the bar filled: the red drops (17 Dec 2026,
//     Magetest offering tier 3 reds); the line before it says "<id> dropped at (x, y) (offer_red), owed until picked up".
//     The target stays the same red and keeps what went past the bar (save after: 2,500 of 25,000 = 24,500 + 3,000 - 25,000).
//   TormentLayer: no Oath-stone this map (not a Riven Tier map, roll 0.189 vs 0.125)  per map: no Torment here
//   The Torment layer (Samtest, Riven Tier 60 map, 17 Dec 2026; only Riven Tier maps, 1 in 8, torment.json layer):
//   TormentLayer: Oath-stone placed at V(X=..) (RT 60, roll 0.023), 15 m from the entrance    the stone stands: the map shows as Tormented from here
//   TormentLayer: the Torment wakes - 5 crack lines, 20 points, Oathfire 30 s, map RL 200 / RT 60 unchanged   touched: Tormented
//   TormentLayer: circle 0 banked (1 so far, band 0, 30 kills)                                  meters filling (not read)
//   TormentLayer: torment_core dropped (a Tormented Oathbreak Core)                             one line per Core
//   TormentLayer: closed (sealed) after 85 s, 731 kills, deepest band 4, banked gold 12 items 9 sigils 7 metals 5 core 2
//   (between them "paid out 42 drops at ..."; picking a Core up: "TormentCore10: +1 (drop) - 2 Tormented Oathbreak Cores held")
'use strict';

const TS = /^\[(\d{4})\.(\d\d)\.(\d\d)-(\d\d)\.(\d\d)\.(\d\d):(\d{3})\]/;
// Log times are the PC's local time (a file's last line matches its modified time).
function timeOf(line) {
  const m = TS.exec(line); if (!m) return null;
  return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6], +m[7]).getTime();
}
const ID = /^[a-z0-9_]{1,64}$/;
const num = s => { const n = Number(s); return Number.isFinite(n) ? n : null; };
const field = (json, k) => { const m = new RegExp('"' + k + '":(?:"([^"]{0,40})"|(-?[0-9.]+)|(true|false))').exec(json); return !m ? null : m[1] != null ? m[1] : m[2] != null ? num(m[2]) : m[3] === 'true'; };

function parseLine(line) {
  const i = line.indexOf('LogBrokenOath: '); if (i < 0) return null;
  const body = line.slice(i + 15);
  const t = timeOf(line); if (t == null) return null;
  let m;
  if (body.startsWith('Telemetry: map_clear queued ')) {
    const j = body.slice(28);
    const e = { t, k: 'clear' };
    for (const f of ['rift_level', 'land', 'mode', 'kind', 'seconds', 'deaths', 'kills', 'loot_reds', 'gold_held', 'completion_pct']) e[f] = field(j, f);
    return e;
  }
  if (!body.startsWith('Display: ')) return null;
  const d = body.slice(9);
  const tag = d.slice(0, d.indexOf(':'));
  if (tag.startsWith('UXQ ')) { // the tag carries a build number ("UXQ r60")
    const g = /^UXQ r\d+: Dragonling grabs (\w+):(\d+) gold - pickup_gold/.exec(d);
    return g && ID.test(g[1]) && g[1] !== 'gold' ? { t, k: 'grab', id: g[1], n: +g[2] } : null;
  }
  switch (tag) {
    case 'Zone':
      if ((m = /^Zone: SetZone '([^']{1,60})' \((\w+)\)/.exec(d))) return { t, k: 'zone', name: m[1], kind: m[2] };
      return null;
    case 'Zone rift':
      if ((m = /rift level (\d+)/.exec(d))) return { t, k: 'rl', rl: +m[1] };
      return null;
    case 'Travel':
      if ((m = /^Travel: to (\S+)/.exec(d))) return { t, k: 'travel', to: /L_Riftmap/.test(m[1]) ? 'riftmap' : /L_Zone_Rift/.test(m[1]) ? 'rift' : 'other' };
      return null;
    case 'XpRun93':
      if ((m = /^XpRun93: map_clear \(\w+\) xp (\d+) start (\d+) level (\d+)/.exec(d))) return { t, k: 'xp', xp: +m[1], start: +m[2], level: +m[3] };
      return null;
    case 'Save':
      if ((m = /^Save: (.{1,40}?) level (\d+), .*?(\d+) gold written/.exec(d))) return { t, k: 'save', hero: m[1], level: +m[2], gold: +m[3] };
      return null;
    case 'Pouch79':
      if ((m = /^Pouch79: (\w+) (\d+) -> (\d+) \(([+-]\d+)\)/.exec(d)) && ID.test(m[1])) return { t, k: 'pouch', id: m[1], from: +m[2], to: +m[3], d: +m[4] };
      return null;
    case 'MatSrc13':
      if ((m = /^MatSrc13: \+(\d+) (\w+) from/.exec(d)) && ID.test(m[2])) return { t, k: 'mat', id: m[2], n: +m[1] };
      return null;
    case 'LevelSay101':
      if ((m = /^LevelSay101: level (\d+) banner/.exec(d))) return { t, k: 'level', level: +m[1] };
      return null;
    case 'Saves73':
      if ((m = /^Saves73: progress kept .*?\(\w[\w ]*: level (\d+), xp (\d+)/.exec(d))) return { t, k: 'xptotal', level: +m[1], xp: +m[2] };
      return null;
    case 'DeathXp98':
      if ((m = /^DeathXp98: level (\d+) fell .*?lost (\d+) xp/.exec(d))) return { t, k: 'death', level: +m[1], lost: +m[2] };
      return null;
    case 'Loot':
      if ((m = /^Loot: (.{1,60}?) \(Unique, ilvl \d+\)/.exec(d))) return { t, k: 'red', name: m[1] };
      return null;
    case 'RedShards251':
      if ((m = /^RedShards251: (\w+) picked up/.exec(d)) && ID.test(m[1])) return { t, k: 'shard', id: m[1] };
      return null;
    case 'RedSeek15':
      if ((m = /^RedSeek15: target (\w+) \((\d+) points of (\d+) kept\)/.exec(d)) && ID.test(m[1])) return { t, k: 'rtarget', id: m[1], pts: +m[2], bar: +m[3] };
      if ((m = /^RedSeek15: \+(\d+) on (\w+) \((\w+)\): ([\d.]+)% -> ([\d.]+)%/.exec(d)) && ID.test(m[2])) return { t, k: 'rgain', id: m[2], pts: +m[1], src: m[3], from: +m[4], to: +m[5], claimed: /, RECLAIMED\b/.test(d) };
      if ((m = /^RedSeek15: offered the red (\w+)/.exec(d)) && ID.test(m[1])) return { t, k: 'roffer', id: m[1] };
      return null;
    case 'TormentLayer':
      if (/^TormentLayer: no Oath-stone/.test(d)) return { t, k: 'torment', state: 'none' };
      if (/^TormentLayer: Oath-stone placed/.test(d)) return { t, k: 'torment', state: 'stone' };
      if (/^TormentLayer: the Torment wakes/.test(d)) return { t, k: 'torment', state: 'woke' };
      if (/^TormentLayer: torment_core dropped/.test(d)) return { t, k: 'tcore' };
      if ((m = /^TormentLayer: closed \((\w+)\) after (\d+) s, (\d+) kills, deepest band (\d+)/.exec(d))) return { t, k: 'tclose', how: m[1], secs: +m[2], kills: +m[3], band: +m[4] };
      return null;
  }
  return null;
}

module.exports = { parseLine, timeOf };

},
"tracker": function (module, exports, require, __dirname) {
// Lilshrimper Companion App: the tracker. Takes the parser's events in log order and keeps the session: the map being
// played, the map before it, the session totals, the reclaim bar and the hero's level and xp.
// What is known when (see parse.js for the lines):
//   map time, gold (every save, about 11 s), reds, Red Shards, materials, reclaim offers: live
//   kills: when the map is cleared (the game prints them only then); deaths: live (DeathXp98) and at the clear
//   xp: from the hero's xp TOTAL, never from adding up run lines (owner's run, 17 Dec 2026, level 84: the first map's
//     XpRun93 said +1,170,043 but the next map started 1,634,108 higher, so xp arrives after the clear line; the second
//     map's DeathXp98 said "lost 3,265,000" and XpRun93 "xp 0", but the total fell only 269,473, start 327,830,827 to
//     Saves73's 327,561,354). A map's xp = the next total the game prints (the next map's XpRun93 start, or a Saves73
//     line while in town) minus its own start; until then the run line's number stands in (shown as an estimate).
// A map left without a clear (died out, portal home) ends at the next map or the Rupture map screen, with no xp or kills.
'use strict';

const AFK_GAP = 300e3; // a gap between events longer than this (game closed, AFK) is not counted as played time
const LATE = 8e3;      // xp / clear lines up to this long after a map ended still belong to it

function newTotals() { return { xp: 0, gold: 0, kills: 0, deaths: 0, reds: [], shards: 0, mats: {}, reclaim: 0, offers: 0, claims: 0, torments: 0, cores: 0, maps: 0, cleared: 0, mapMs: 0 }; }
function newMap(t, name, kind) { return Object.assign(newTotals(), { start: t, end: null, name, kind, rl: null, tormented: null, oathStone: false, torment: null, cleared: false, seconds: null, xpKnown: false, xpFinal: false, xpStart: null, before: null, killsKnown: false, maps: 1 }); }

class Tracker {
  // barOf(id): the red's reclaim bar from the game data (names.js), for a log that never printed its target line
  constructor(opt = {}) {
    this.barOf = opt.barOf || (() => null);
    this.hero = null; this.level = null; this.xpTotal = null; this.goldLast = null; this.pend = {}; this.prov = {};
    this.reclaim = { id: null, pts: null, bar: null, pct: null, lastGain: null, offered: [], lastClaim: null };
    this.cur = null; this.prev = null;
    this.now = null;             // time of the newest event
    this.heroes = new Set();     // for the setup page only
    this.resetSession(null);
  }
  resetSession(t) {
    this.session = Object.assign(newTotals(), { start: t, activeMs: 0, clearPts: 0, clearN: 0, xpStart: this.xpTotal });
    this.prev = null;
    if (this.cur) this.cur = Object.assign(newMap(t, this.cur.name, this.cur.kind), { rl: this.cur.rl, tormented: this.cur.tormented, partial: true });
  }
  // The map an end-of-map line belongs to: the current one, or the one that just ended.
  target(t) { return this.cur || (this.prev && this.prev.end != null && t - this.prev.end <= LATE ? this.prev : null); }
  endMap(t) {
    if (!this.cur) return;
    this.cur.end = t; this.cur.mapMs = Math.max(0, t - this.cur.start);
    this.session.maps++; this.session.mapMs += this.cur.mapMs;
    this.prev = this.cur; this.cur = null;
  }
  // A new xp total. A lower bound (start + a run line) never lowers a total the game printed later.
  total(x, atLeast) {
    if (atLeast && this.xpTotal != null && x < this.xpTotal) return;
    this.xpTotal = x;
    if (this.session.xpStart == null) this.session.xpStart = x;
  }
  settle(m, total) { m.xp = total - m.xpStart; m.xpKnown = true; m.xpFinal = true; }
  // Adds a gain to the map it happened in and to the session.
  add(t, key, n) {
    const m = this.cur || null; // gains between maps (town, salvage) count for the session only
    this.session[key] += n; if (m) m[key] += n;
  }
  // A pickup line: counted at once, and remembered so the next pouch line of that material does not count it again.
  // MatSrc13 and the Dragonling's line can report one pickup twice (within 2 s: the bigger one counts), and either can
  // follow the pouch line that already held it (within 2 s: skipped).
  pickup(t, id, n, src) {
    if (this._pouch && this._pouch.id === id && Math.abs(t - this._pouch.t) < 2000) return;
    const r = this.prov[id]; let add = n;
    if (r && r.src !== src && Math.abs(t - r.t) < 2000) add = Math.max(0, n - r.n);
    this.prov[id] = { t, n, src };
    if (add > 0) { this.addMat(t, id, add); this.pend[id] = (this.pend[id] || 0) + add; }
  }
  addMat(t, id, n) {
    const m = this.cur;
    this.session.mats[id] = (this.session.mats[id] || 0) + n; if (m) m.mats[id] = (m.mats[id] || 0) + n;
  }
  gold(t, v, hero) {
    if (hero && this.hero && hero !== this.hero) { this.goldLast = v; return; } // another character: a new purse
    if (this.goldLast != null && v > this.goldLast) this.add(t, 'gold', v - this.goldLast);
    this.goldLast = v;
  }
  feed(e) {
    if (this.session.start == null) this.session.start = e.t;
    if (this.now != null) { const g = e.t - this.now; if (g > 0 && g <= AFK_GAP) this.session.activeMs += g; }
    if (this.now == null || e.t > this.now) this.now = e.t;
    const t = e.t;
    switch (e.k) {
      case 'zone':
        this.endMap(t);
        this.cur = newMap(t, e.name, e.kind);
        if (this.prev && this.prev.end != null) this.cur.before = this.prev; // its start total settles the map before
        // "Zone rift: ... rift level N" comes just before SetZone (same millisecond in the 16 Dec log)
        if (this._rl && t - this._rl.t < 10e3) this.cur.rl = this._rl.rl;
        this._rl = null;
        break;
      case 'rl': this._rl = { rl: e.rl, t }; if (this.cur && t - this.cur.start < 10e3) this.cur.rl = e.rl; break;
      case 'torment':
        if (!this.cur) break;
        if (e.state === 'none') { this.cur.tormented = false; this.cur.oathStone = false; }
        // Tormented from the moment the Oath-stone is placed (75 ms after SetZone), not only once it is woken (owner, 17 Dec 2026)
        else if (!this.cur.tormented) { this.cur.tormented = true; this.cur.oathStone = true; this.add(t, 'torments', 1); }
        break;
      case 'tcore': this.add(t, 'cores', 1); break;
      case 'tclose': if (this.cur) this.cur.torment = { secs: e.secs, kills: e.kills, band: e.band, sealed: e.how === 'sealed' }; break;
      // leaving for the Rupture map or a zone (the Oathhold is a zone too) ends the map; "checkpoint" is the Guardian's arena
      case 'travel': if (e.to !== 'other') this.endMap(t); break;
      case 'xp': {
        const m = this.target(t);
        this.level = e.level;
        this.total(e.start, false);                          // the total when this map began
        if (m) {
          if (m.before && m.before.xpStart != null) this.settle(m.before, e.start);
          m.xpStart = e.start;
          if (!m.xpFinal) { m.xp = e.xp; m.xpKnown = true; } // an estimate until the next total
        }
        this.total(e.start + e.xp, true);                    // at least this much now
        break;
      }
      case 'xptotal':
        this.level = e.level; this.total(e.xp, false);
        if (!this.cur && this.prev && this.prev.xpStart != null) this.settle(this.prev, e.xp); // in town: the last map is settled
        break;
      case 'clear': {
        const m = this.target(t);
        if (e.gold_held != null) this.gold(t, e.gold_held, null);
        if (m && !m.killsKnown) {
          m.killsKnown = true; m.cleared = true; m.seconds = e.seconds;
          if (e.rift_level != null && m.rl == null) m.rl = e.rift_level;
          if (e.kills != null) { m.kills += e.kills; this.session.kills += e.kills; }
          if (e.deaths != null && e.deaths > m.deaths) { this.session.deaths += e.deaths - m.deaths; m.deaths = e.deaths; }
          m.mode = e.mode; m.land = e.land; m.mapKind = e.kind;
          this.session.cleared++;
        }
        break;
      }
      case 'save':
        this.heroes.add(e.hero);
        if (this.hero !== e.hero) {
          // another character: its own session (tracking two heroes as one would mix their xp and reclaim bars)
          if (this.hero) { this.cur = null; this.xpTotal = null; /* before the reset: the new session must not start from the other hero's XP total */ this.resetSession(t); this.reclaim = { id: null, pts: null, bar: null, pct: null, lastGain: null, offered: [], lastClaim: null }; }
          this.hero = e.hero; this.goldLast = null; this.xpTotal = null; this.pend = {}; this.prov = {};
        }
        this.level = e.level; this.gold(t, e.gold, e.hero);
        break;
      case 'pouch':
        if (e.id === 'gold') this.gold(t, e.to, null);
        else if (e.d > 0) {
          // The pouch total is the truth, but it is written late (one line can hold minutes of pickups): what the pickup
          // lines below already counted since this material's last pouch line is taken off it (owner's logs, 17 Dec 2026:
          // ember 6891 after a pouch line, three "grabs ember:4", then "6891 -> 6927 (+36)").
          const had = this.pend[e.id] || 0; this.pend[e.id] = 0;
          if (e.d > had) this.addMat(t, e.id, e.d - had);
          this._pouch = { id: e.id, t };
        }
        break;
      case 'mat': this.pickup(t, e.id, e.n, 'src'); break;   // MatSrc13: rare materials
      case 'grab': this.pickup(t, e.id, e.n, 'grab'); break; // the Dragonling's pickup line
      case 'level': this.level = e.level; break;
      case 'death': {
        this.session.deaths++; if (this.cur) this.cur.deaths++; // its "lost N xp" is not what the total loses (see the top)
        break;
      }
      case 'red': {
        const r = { name: e.name, t };
        this.session.reds.push(r); if (this.cur) this.cur.reds.push(r);
        break;
      }
      case 'shard': this.add(t, 'shards', 1); break;
      case 'rtarget':
        this.reclaim.id = e.id; this.reclaim.pts = e.pts; this.reclaim.bar = e.bar;
        this.reclaim.pct = e.bar ? 100 * e.pts / e.bar : null; this.reclaim.lastGain = null;
        break;
      case 'rgain': {
        const R = this.reclaim;
        if (R.id !== e.id) { R.id = e.id; R.bar = this.barOf(e.id); R.pts = null; }
        if (R.pts != null) R.pts += e.pts;
        else {
          // no target line yet: the bar from the red's tier, else worked out from this gain (the log rounds the % to 0.1)
          if (!R.bar && e.to > e.from) R.bar = Math.round(e.pts / ((e.to - e.from) / 100));
          if (R.bar) R.pts = Math.round(R.bar * e.to / 100);
        }
        if (e.claimed) {
          // the red dropped; the game keeps the same target and carries over what went past the bar (Magetest's save, 17 Dec 2026)
          R.pts = R.pts != null && R.bar ? Math.max(0, R.pts - R.bar) : null;
          R.lastClaim = { id: e.id, t };
          this.add(t, 'claims', 1);
        }
        R.pct = R.bar && R.pts != null ? 100 * R.pts / R.bar : e.claimed ? null : e.to;
        R.lastGain = { pts: e.pts, src: e.src, t };
        this.add(t, 'reclaim', e.pts);
        if (e.src === 'clear') {
          this.session.clearPts += e.pts; this.session.clearN++;
          const m = this.target(t); if (m && m !== this.cur) m.reclaim += e.pts; // the clear's points land just before the map ends
        }
        break;
      }
      case 'roffer': this.reclaim.offered.push({ id: e.id, t }); this.session.offers++; if (this.cur) this.cur.offers++; break;
    }
  }
}

module.exports = { Tracker };

},
"names": function (module, exports, require, __dirname) {
// Lilshrimper Companion App: the game data it needs, from the builder's own gamedata.json (red names, material names, the
// xp table, the reclaim rules). Looked for in this order: --gamedata <file>, the project's data/gamedata.json (when run
// from the project), a copy kept next to this script, then https://builder.lilshrimper.dev/gamedata.json (our own site,
// kept as that copy, fetched again once a day at most).
'use strict';
const fs = require('fs'), path = require('path'), https = require('https');

const SITE = 'https://builder.lilshrimper.dev/gamedata.json';
const CACHE = require('./env').gamedataFile;
const DAY = 864e5;

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'bo-companion' } }, res => {
      if (res.statusCode !== 200) { res.resume(); return reject(new Error('HTTP ' + res.statusCode)); }
      const parts = []; res.on('data', c => parts.push(c)); res.on('end', () => { try { resolve(JSON.parse(Buffer.concat(parts).toString('utf8'))); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}
const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } };

async function loadGameData(opt = {}) {
  if (opt.file) return { gd: readJson(opt.file), from: 'file' };
  try {
    const { shared } = require('../main-root');
    const gd = readJson(shared('data', 'gamedata.json'));
    if (gd && gd.uniques) return { gd, from: 'project' };
  } catch (e) { /* not run from the project */ }
  let st = null; try { st = fs.statSync(CACHE); } catch (e) { /* none yet */ }
  if (st && Date.now() - st.mtimeMs < DAY) { const gd = readJson(CACHE); if (gd) return { gd, from: 'cache' }; }
  try { const gd = await fetchJson(SITE); fs.writeFileSync(CACHE, JSON.stringify(gd)); return { gd, from: 'site' }; }
  catch (e) { const gd = readJson(CACHE); return { gd, from: gd ? 'cache (old)' : 'none' }; }
}

// What the tracker shows by id. A red the game data calls "Undiscovered unique" keeps that name, and a dropped red
// whose name is not in the game data shows as "Undiscovered red": the overlay never names a hidden red (API rule).
function namesFrom(gd) {
  gd = gd || {};
  const uniq = {}, known = new Set();
  for (const [id, u] of Object.entries(gd.uniques || {})) { if (u && u.Name) { uniq[id] = u.Name; if (u.Name !== 'Undiscovered unique') known.add(u.Name); } }
  const R = (gd.dropSources && gd.dropSources.reclaim) || {};
  // Pouch ids the log names that gamedata.json's material list lacks (Pouch79 / MatSrc13 lines, 16-17 Dec 2026)
  const mats = Object.assign({ echoes: 'Echoes', forgeheart: 'Forgeheart' }, gd.materials || {});
  return {
    red: id => uniq[id] || 'Unknown red',
    redByName: n => known.has(n) ? n : 'Undiscovered red',
    mats,
    mat: id => mats[id] || null,
    xpLevels: Array.isArray(gd.xpLevels) ? gd.xpLevels : null,
    reclaimRules: R.rules || null,
    redTier: id => (R.reds && R.reds[id] && R.reds[id].tier) || null,
    // RedSeek15's "bars 25000 / 62500 / 150000" by tier (Items/red_seek.json via GD.dropSources.reclaim)
    barOf: id => { const t = R.reds && R.reds[id] && R.reds[id].tier; return t && R.rules && R.rules.Bar ? R.rules.Bar[t - 1] || null : null; },
  };
}

module.exports = { loadGameData, namesFrom };

},
"view": function (module, exports, require, __dirname) {
// Lilshrimper Companion App: what the overlay is given. This is the only way tracker data reaches the overlay page
// (owner, 17 Dec 2026: streamers run it on stream, so everything it shows must be safe to show).
// Built from an allow list: numbers it worked out, a few fixed words, and names it looked up in the game data by id
// (reds, materials) or checked as a plain map name. The last step (clean) walks the whole view again and drops any
// string that is not plain words, so a mistake above cannot leak a path, an id or a log line. The hero name goes in
// only when the player ticks "Show hero name" on the setup page.
'use strict';

const HOUR = 3600e3;
const WORDS = /^[\p{L}\p{N} '’:,.()&+\-]{1,48}$/u;
// plain words only: no run of 5+ digits (Steam ID, save ids), no path or address characters, no 32-hex ids
function safeText(s) {
  if (typeof s !== 'string') return null;
  s = s.trim();
  if (!WORDS.test(s) || /\d{5}/.test(s) || /[0-9a-f]{12}/i.test(s)) return null;
  return s;
}
const SRC = { clear: 'map clear', offer_red: 'red offered', offer_shard: 'Red Shard offered', offer_land: 'materials offered', offer_gold: 'gold offered' };
const per = (n, ms) => ms > 60e3 ? n * HOUR / ms : null;
const round = n => n == null || !Number.isFinite(n) ? null : Math.abs(n) >= 100 ? Math.round(n) : Math.round(n * 100) / 100;

function mats(totals, N, pick) {
  const out = [];
  for (const id of pick) { const name = N.mat(id); if (name) out.push({ name, n: totals.mats[id] || 0 }); }
  return out;
}
function reds(list, N) { return list.map(r => N.redByName(r.name)); }

function mapView(m, N, S, clock) {
  if (!m) return null;
  const live = m.end == null;
  const ms = live ? Math.max(0, clock - m.start) : (m.cleared && m.seconds != null ? m.seconds * 1000 : m.mapMs);
  return {
    name: safeText(m.name) || 'Map', rl: m.rl, tormented: m.tormented, torment: m.torment ? { kills: m.torment.kills, timeMs: m.torment.secs * 1000, band: m.torment.band } : null, cores: m.cores, cleared: !!m.cleared, live, partial: !!m.partial,
    timeMs: ms,
    xp: m.xpKnown ? m.xp : null, xpPerHour: m.xpKnown ? per(m.xp, ms) : null, xpEstimate: m.xpKnown && !m.xpFinal,
    gold: m.gold, goldPerHour: per(m.gold, ms),
    kills: m.killsKnown ? m.kills : null, killsPerHour: m.killsKnown ? per(m.kills, ms) : null,
    deaths: m.deaths,
    reds: reds(m.reds, N), shards: m.shards, reclaim: m.reclaim, offers: m.offers, claims: m.claims,
    mats: mats(m, N, S.materials),
  };
}

function build(T, N, S, clock) {
  clock = clock || T.now || Date.now();
  const s = T.session, ms = s.activeMs;
  // level and time to the next one: xpLevels[L - 2] = total xp to reach level L (L82 = 198,200,000, the log's DeathXp98 floor)
  // session xp = the newest total minus the first one of the session: deaths count at what they really cost
  const sessXp = T.xpTotal != null && s.xpStart != null ? T.xpTotal - s.xpStart : null;
  let level = null;
  if (T.level) {
    level = { level: T.level, pct: null, left: null, etaMs: null };
    const X = N.xpLevels, lo = X && T.level >= 2 ? X[T.level - 2] : 0, hi = X && X[T.level - 1];
    if (hi && T.xpTotal != null) {
      level.pct = Math.max(0, Math.min(100, 100 * (T.xpTotal - lo) / (hi - lo)));
      level.left = Math.max(0, hi - T.xpTotal);
      const rate = per(sessXp, ms);
      if (rate > 0) level.etaMs = level.left / rate * HOUR;
    }
  }
  let reclaim = null;
  const R = T.reclaim;
  if (R.id) {
    const left = R.bar && R.pts != null ? Math.max(0, R.bar - R.pts) : null;
    const rate = per(s.clearPts, ms), perRun = s.clearN ? s.clearPts / s.clearN : null;
    reclaim = {
      red: N.red(R.id), pct: R.pct, pts: R.pts, bar: R.bar, left,
      last: R.lastGain ? { pts: R.lastGain.pts, src: SRC[R.lastGain.src] || 'other' } : null,
      perRun, perHour: rate,
      runsLeft: left != null && perRun ? Math.ceil(left / perRun) : null,
      etaMs: left != null && rate ? left / rate * HOUR : null,
      ready: left === 0,
      offered: s.offers,
      claimed: s.claims,
      justClaimed: !!(R.lastClaim && clock - R.lastClaim.t < 120000),
    };
  }
  const session = {
    timeMs: ms, maps: s.maps + (T.cur ? 1 : 0), cleared: s.cleared, avgMapMs: s.maps ? s.mapMs / s.maps : null,
    xp: sessXp, xpPerHour: sessXp == null ? null : per(sessXp, ms), xpPerMap: sessXp != null && s.cleared ? sessXp / s.cleared : null,
    gold: s.gold, goldPerHour: per(s.gold, ms), goldPerMap: s.maps ? s.gold / s.maps : null,
    kills: s.kills, killsPerHour: per(s.kills, ms), deaths: s.deaths,
    reds: reds(s.reds, N), redsPerHour: per(s.reds.length, ms), shards: s.shards, reclaim: s.reclaim, offers: s.offers, claims: s.claims, torments: s.torments, cores: s.cores,
    mats: mats(s, N, S.materials),
  };
  return clean({
    v: 1, clock, hero: S.showHero ? safeText(T.hero) : null, level, reclaim,
    prev: mapView(T.prev, N, S, clock), cur: mapView(T.cur, N, S, clock), session,
    show: { panels: S.panels || {}, rows: S.rows || {} },
  });
}

// The last guard: only numbers, booleans, null and plain-word strings get through.
function clean(v) {
  if (v == null || typeof v === 'boolean') return v;
  if (typeof v === 'number') return round(v);
  if (typeof v === 'string') return safeText(v);
  if (Array.isArray(v)) return v.map(clean).filter(x => x !== null);
  if (typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) if (/^[a-zA-Z]{1,20}$/.test(k)) o[k] = clean(v[k]); return o; }
  return null;
}

module.exports = { build, safeText, clean };

}
};
const __done = {};
function __req(id) {
  if (id[0] !== '.') return require(id);
  const k = id.replace(/^.*\//, '').replace(/\.js$/, '');
  if (!__mods[k] || /^\.\.\//.test(id)) throw new Error('not in the packed app: ' + id);
  if (!__done[k]) { const m = __done[k] = { exports: {} }; __mods[k](m, m.exports, __req, __BOC_ENV.dataDir); }
  return __done[k].exports;
}
__req('./companion');
