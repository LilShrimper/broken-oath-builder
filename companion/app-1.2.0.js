//BOC 1.2.0
'use strict';
const __BOC_ENV = Object.assign({}, __BOC_LOADER, { version: "1.2.0", assets: {"overlay.html":"<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<title>Lilshrimper Companion App - overlay</title>\n<link rel=\"icon\" type=\"image/png\" href=\"/icon.png\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<style>\n  /* The tracker: shown inside the app's own window (app.html, ?app=1) and, see-through, as an OBS Browser Source.\n     Options in the address: ?only=timer,prev,cur,session,reclaim,level,bag,history,sessions ?compact=1 (one line per number)\n     ?scale=1.25 ?solid=1 (navy page) ?maps=6 (map history rows). The map history and past sessions show in the app's\n     window; a Browser source shows them only when ?only names them. */\n  :root { --navy: rgba(13, 22, 41, .86); --navy2: rgba(22, 34, 60, .9); --gold: #d9b45a; --gold2: #f1d68a; --text: #e9edf5; --dim: #9aa6bd; --red: #e2574c; --line: rgba(217, 180, 90, .35); }\n  html, body { margin: 0; background: transparent; color: var(--text); font: 14px/1.35 \"Segoe UI\", system-ui, sans-serif; }\n  body.solid { background: #0b1222; }\n  /* inside the app's window the boxes fill its width */\n  body.app #root { display: flex; }\n  body.app .cols .col { flex: 1; }\n  body.app .map, body.app .reds { max-width: none; }\n  #root { display: inline-flex; flex-direction: column; gap: 6px; padding: 6px; transform-origin: top left; }\n  .box { background: var(--navy); border: 1px solid var(--line); border-radius: 8px; padding: 6px 10px; }\n  .cols { display: flex; gap: 6px; align-items: stretch; }\n  .col { min-width: 170px; }\n  h3 { margin: 0 0 4px; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--gold); font-weight: 600; display: flex; gap: 6px; align-items: center; }\n  .map { font-weight: 600; color: var(--gold2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 220px; }\n  .sub { color: var(--dim); font-size: 12px; }\n  .tag { font-size: 10px; padding: 0 5px; border-radius: 3px; border: 1px solid var(--line); color: var(--gold2); text-transform: uppercase; letter-spacing: .05em; }\n  .tag.torment { background: rgba(150, 30, 30, .55); border-color: var(--red); color: #ffd6d0; }\n  .row { display: flex; justify-content: space-between; gap: 12px; white-space: nowrap; }\n  .row .k { color: var(--dim); }\n  .row .v { font-variant-numeric: tabular-nums; }\n  .row .r { color: var(--dim); font-size: 12px; margin-left: 4px; }\n  .reds { color: #ff9b6a; font-size: 12px; max-width: 220px; }\n  /* materials: two narrow columns once there are more than two (owner, 17 Dec 2026: a long list made the box tall) */\n  .mats { display: grid; grid-template-columns: 1fr 1fr; column-gap: 10px; font-size: 12px; margin-top: 2px; border-top: 1px solid rgba(255, 255, 255, .08); padding-top: 2px; }\n  .mats .row { gap: 6px; min-width: 0; }\n  .mats .k { overflow: hidden; text-overflow: ellipsis; max-width: 108px; }\n  .bag .mats { grid-template-columns: repeat(4, 1fr); border-top: 0; font-size: 13px; }\n  .bag .mats .k { max-width: 130px; }\n  .gain { color: #8fd18a; font-size: 12px; margin-left: 4px; }\n  @media (max-width: 700px) { .bag .mats { grid-template-columns: repeat(2, 1fr); } }\n  .claimed { color: #ff9b6a; font-weight: 700; }\n  .bar { height: 7px; border-radius: 4px; background: rgba(255, 255, 255, .1); overflow: hidden; margin: 3px 0; }\n  .bar i { display: block; height: 100%; background: linear-gradient(90deg, #b8862e, var(--gold2)); }\n  .top { display: flex; gap: 6px; }\n  .top .box { flex: 1; min-width: 200px; }\n  .left { font-size: 24px; line-height: 1.15; font-weight: 600; color: var(--gold2); font-variant-numeric: tabular-nums; }\n  .wait { color: var(--dim); font-style: italic; }\n  body.compact .row .r { display: none; }\n  /* map history and past sessions (owner, 17 Dec 2026) */\n  .hist table { border-collapse: collapse; width: 100%; font-size: 12px; }\n  .hist th { text-align: left; color: var(--dim); font-weight: 600; padding: 1px 10px 1px 0; white-space: nowrap; }\n  .hist td { padding: 3px 10px 3px 0; vertical-align: top; white-space: nowrap; font-variant-numeric: tabular-nums; }\n  .hist td.n { text-align: right; }\n  .hist td.loot { white-space: normal; color: var(--dim); min-width: 160px; }\n  .hist td.loot .reds { max-width: none; }\n  .hist tr + tr td { border-top: 1px solid rgba(255, 255, 255, .07); }\n  .hist .mname { color: var(--gold2); font-weight: 600; }\n  .hist .tag { margin-left: 4px; }\n  details.sess { border-top: 1px solid rgba(255, 255, 255, .08); padding: 4px 0; }\n  details.sess:first-of-type { border-top: 0; }\n  details.sess summary { cursor: pointer; display: flex; flex-wrap: wrap; gap: 4px 14px; align-items: baseline; list-style: none; }\n  details.sess summary::-webkit-details-marker { display: none; }\n  details.sess summary::before { content: '\\25B8'; color: var(--gold); width: 10px; }\n  details.sess[open] summary::before { content: '\\25BE'; }\n  details.sess summary b { color: var(--gold2); font-weight: 600; }\n  details.sess summary .v { font-variant-numeric: tabular-nums; }\n  details.sess .in { padding: 4px 0 4px 14px; }\n  details.sess .mats { grid-template-columns: repeat(4, 1fr); border-top: 0; font-size: 13px; margin-bottom: 6px; }\n  @media (max-width: 700px) { details.sess .mats { grid-template-columns: repeat(2, 1fr); } }\n  .hist .lbl { color: var(--gold); font-size: 11px; letter-spacing: .06em; text-transform: uppercase; margin: 4px 0 2px; }\n  .hist .clearbtn { margin-left: auto; background: transparent; color: var(--dim); border: 1px solid var(--line); border-radius: 4px; font: inherit; font-size: 11px; padding: 0 6px; cursor: pointer; text-transform: none; letter-spacing: 0; }\n</style>\n</head>\n<body>\n<div id=\"root\"></div>\n<script>\n'use strict';\n// Draws only what /api/view gives (tools/companion/view.js: numbers and plain names), with textContent: no HTML from data.\nconst Q = new URLSearchParams(location.search);\nconst ONLY = Q.get('only') ? new Set(Q.get('only').split(',')) : null;\nif (Q.get('compact')) document.body.classList.add('compact');\nif (Q.get('solid')) document.body.classList.add('solid');\nif (Q.get('app')) document.body.classList.add('app');\nconst root = document.getElementById('root');\nif (Q.get('scale')) root.style.transform = 'scale(' + Math.max(.5, Math.min(3, +Q.get('scale') || 1)) + ')';\n\nfunction el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }\nfunction big(n) {\n  if (n == null) return '-';\n  const a = Math.abs(n);\n  if (a >= 1e9) return (n / 1e9).toFixed(a >= 1e10 ? 1 : 2) + 'B';\n  if (a >= 1e6) return (n / 1e6).toFixed(a >= 1e7 ? 1 : 2) + 'M';\n  if (a >= 1e4) return (n / 1e3).toFixed(a >= 1e5 ? 0 : 1) + 'k';\n  return Math.round(n).toLocaleString('en-US');\n}\nfunction rate(n, dp) { if (n == null) return '-'; return n < 10 && dp ? n.toFixed(dp) : big(n); }\nfunction dur(ms) {\n  if (ms == null) return '-';\n  const s = Math.round(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;\n  return h ? h + ':' + String(m).padStart(2, '0') + ':' + String(ss).padStart(2, '0') : m + ':' + String(ss).padStart(2, '0');\n}\nfunction eta(ms) {\n  if (ms == null) return '-';\n  const m = Math.round(ms / 60000); if (m < 60) return m + ' min';\n  const h = m / 60; return h < 48 ? h.toFixed(1) + ' h' : (h / 24).toFixed(1) + ' days';\n}\nconst APP = !!Q.get('app');\nconst MAPS = Math.max(1, Math.min(100, +Q.get('maps') || 6));\n// Bag pickups and reds as one line of text: \"Ember 36 · Echoes 12\".\nfunction lootCell(m) {\n  const td = el('td', 'loot');\n  if (m.reds && m.reds.length) td.append(el('div', 'reds', m.reds.join(', ')));\n  const bits = (m.mats || []).map(x => x.name + ' ' + big(x.n));\n  if (m.shards) bits.unshift('Red Shards ' + m.shards);\n  if (bits.length) td.append(el('div', null, bits.join(' · ')));\n  if (!td.childNodes.length) td.textContent = '-';\n  return td;\n}\n// The maps of a session, newest first.\nconst depth = m => m.rl == null ? '' : 'Rupture ' + m.rl + (m.rt ? ' · Riven Tier ' + m.rt : '');\nfunction mapsTable(list) {\n  const t = el('table'), head = el('tr');\n  for (const h of ['Map', 'Time', 'XP', 'Gold', 'Kills', 'Reds, bag pickups']) head.append(el('th', null, h));\n  t.append(head);\n  for (const m of list) {\n    const tr = el('tr'), name = el('td');\n    name.append(el('span', 'mname', m.name));\n    if (m.tormented) name.append(el('span', 'tag torment', 'Tormented'));\n    const sub = depth(m) + (m.cleared ? '' : (m.rl != null ? ' · ' : '') + (m.partial ? 'part' : 'not cleared'));\n    if (sub) name.append(el('div', 'sub', sub));\n    tr.append(name, el('td', 'n', dur(m.timeMs)), el('td', 'n', m.xp == null ? '-' : (m.xpEstimate ? '~' : '') + big(m.xp)),\n      el('td', 'n', big(m.gold)), el('td', 'n', m.kills == null ? '-' : big(m.kills)), lootCell(m));\n    t.append(tr);\n  }\n  return t;\n}\nconst openSess = new Set();\nfunction when(ms) { return new Date(ms).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }\nfunction sessionsBox(list) {\n  const b = el('div', 'box hist'), h = el('h3', null, 'Past sessions'); b.append(h);\n  if (APP && list.length) {\n    const c = el('button', 'clearbtn', 'Clear'); c.type = 'button';\n    c.onclick = async () => { if (!confirm('Remove every past session from the history?')) return; await fetch('/api/history/clear', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }); pastKey = null; };\n    h.append(c);\n  }\n  if (!list.length) { b.append(el('div', 'wait', 'None yet. A session is kept here when you press Reset session, change character or close the app.')); return b; }\n  for (const S of list) {\n    const d = el('details', 'sess'), sum = el('summary'), key = String(S.start);\n    d.open = openSess.has(key); d.ontoggle = () => { if (d.open) openSess.add(key); else openSess.delete(key); };\n    sum.append(el('b', null, when(S.start)), el('span', 'v', dur(S.timeMs)), el('span', 'v', S.maps + (S.maps === 1 ? ' map' : ' maps')),\n      el('span', 'v', 'XP ' + big(S.xp) + (S.xpPerHour != null ? ' (' + big(S.xpPerHour) + '/h)' : '')), el('span', 'v', 'Gold ' + big(S.gold)),\n      el('span', 'v', 'Kills ' + big(S.kills)), el('span', 'v', 'Reds ' + (S.reds || []).length));\n    d.append(sum);\n    const inner = el('div', 'in');\n    if (S.level) inner.append(el('div', 'sub', 'Level ' + S.level + (S.deaths ? ' · ' + S.deaths + (S.deaths === 1 ? ' death' : ' deaths') : '') + (S.torments ? ' · ' + S.torments + ' Tormented' : '') + (S.claims ? ' · ' + S.claims + ' reclaimed' : '')));\n    if (S.reds && S.reds.length) { inner.append(el('div', 'lbl', 'Reds')); inner.append(el('div', 'reds', S.reds.join(', '))); }\n    inner.append(el('div', 'lbl', 'Bag pickups'));\n    const g = el('div', 'mats');\n    if (S.gold) g.append(row('Gold', big(S.gold)));\n    if (S.shards) g.append(row('Red Shards', String(S.shards)));\n    for (const x of S.mats || []) g.append(row(x.name, big(x.n)));\n    if (g.childNodes.length) inner.append(g); else inner.append(el('div', 'wait', 'Nothing'));\n    if (S.list && S.list.length) { inner.append(el('div', 'lbl', 'Maps')); inner.append(mapsTable(S.list)); }\n    d.append(inner); b.append(d);\n  }\n  return b;\n}\nlet pastKey = null, past = [];\nasync function loadPast(key) {\n  if (key === pastKey) return; pastKey = key;\n  try { const r = await fetch('/api/history', { cache: 'no-store' }); if (r.ok) past = (await r.json()).sessions || []; } catch (e) { pastKey = null; }\n}\n\nfunction row(k, v, r) { const d = el('div', 'row'); d.append(el('span', 'k', k)); const s = el('span', 'v', v); if (r) s.append(el('span', 'r', r)); d.append(s); return d; }\n\nfunction column(title, m, isSession, rows) {\n  const box = el('div', 'box col');\n  const h = el('h3', null, title); box.append(h);\n  if (!m) { box.append(el('div', 'wait', isSession ? 'Starting' : title === 'This map' ? 'Not in a map' : 'No map yet')); return box; }\n  if (!isSession) {\n    const name = el('div', 'map', m.name); box.append(name);\n    const sub = el('div', 'sub');\n    sub.textContent = depth(m) + (m.live ? '' : m.cleared ? '  ·  cleared' : '  ·  not cleared');\n    if (m.tormented) { const t = el('span', 'tag torment', 'Tormented'); h.append(t); }\n    box.append(sub);\n  } else {\n    const sub = el('div', 'sub', m.maps + (m.maps === 1 ? ' map' : ' maps') + (m.cleared != null ? ', ' + m.cleared + ' cleared' : '')); box.append(sub);\n  }\n  if (rows.time !== false) box.append(row('Time', dur(m.timeMs), isSession && m.avgMapMs ? dur(m.avgMapMs) + ' a map' : ''));\n  if (rows.xp !== false) box.append(row('XP', m.xp == null ? (m.live ? 'at clear' : '-') : (m.xpEstimate ? '~' : '') + big(m.xp), m.xpPerHour != null ? big(m.xpPerHour) + '/h' : ''));\n  if (rows.gold !== false) box.append(row('Gold', big(m.gold), m.goldPerHour != null ? big(m.goldPerHour) + '/h' : ''));\n  if (rows.kills !== false) box.append(row('Kills', m.kills == null ? (m.live ? 'at clear' : '-') : big(m.kills), m.killsPerHour != null ? big(m.killsPerHour) + '/h' : ''));\n  if (m.deaths) box.append(row('Deaths', String(m.deaths)));\n  if (m.torment) box.append(row('Torment', big(m.torment.kills) + ' kills', 'band ' + m.torment.band + ' · ' + dur(m.torment.timeMs)));\n  if (isSession && m.torments) box.append(row('Torments', String(m.torments)));\n  if (m.cores) box.append(row('Torment Cores', String(m.cores)));\n  if (rows.reds !== false) {\n    box.append(row('Reds', String((m.reds || []).length), isSession && m.redsPerHour != null ? rate(m.redsPerHour, 2) + '/h' : ''));\n    if (m.reds && m.reds.length) box.append(el('div', 'reds', (isSession ? m.reds.slice(-4) : m.reds).join(', ')));\n    if (m.shards) box.append(row('Red Shards', String(m.shards)));\n  }\n  if (rows.reclaim !== false && m.reclaim) box.append(row('Reclaim', '+' + big(m.reclaim)));\n  if (rows.reclaim !== false && m.claims) box.append(row('Reclaimed', String(m.claims)));\n  // the session's pickups are on the Bag panel when that one shows\n  if (rows.mats !== false && !(isSession && rows.bagShown)) {\n    const list = m.mats || [];\n    if (list.length > 2) { const g = el('div', 'mats'); for (const x of list) g.append(row(x.name, big(x.n))); box.append(g); }\n    else for (const x of list) box.append(row(x.name, big(x.n)));\n  }\n  return box;\n}\n\nfunction draw(V) {\n  const P = (V.show && V.show.panels) || {}, rows = (V.show && V.show.rows) || {};\n  const on = k => P[k] !== false && (!ONLY || ONLY.has(k));\n  rows.bagShown = on('bag') && !!V.bag;\n  root.replaceChildren();\n  const top = el('div', 'top');\n  if (on('timer') && V.run) { // a timed run (the Timer tab): the time left and how it goes\n    const R = V.run, b = el('div', 'box'), say = { armed: 'starts after this map', away: 'waiting for the game', other: 'waiting for its character', paused: 'paused', closed: 'paused', ending: 'ending', over: 'ends after this map' }[R.state];\n    b.append(el('h3', null, R.name || 'Timed run'), el('div', 'left', R.overMs ? '+' + dur(R.overMs) : dur(R.leftMs)));\n    b.append(say ? el('div', 'sub', say) : row('Maps cleared', String(R.cleared)), row('XP', big(R.rows.xp.n), R.rows.xp.h != null ? big(R.rows.xp.h) + '/h' : ''), row('Gold', big(R.rows.gold.n), R.rows.gold.h != null ? big(R.rows.gold.h) + '/h' : ''));\n    top.append(b);\n  }\n  if (on('level') && V.level) {\n    const b = el('div', 'box');\n    const h = el('h3', null, (V.hero ? V.hero + '  ·  ' : '') + 'Level ' + V.level.level); b.append(h);\n    if (V.level.pct != null) { const bar = el('div', 'bar'); const i = el('i'); i.style.width = V.level.pct.toFixed(1) + '%'; bar.append(i); b.append(bar); }\n    b.append(row('Next level', V.level.pct != null ? V.level.pct.toFixed(1) + '%' : 'after a clear', V.level.etaMs != null ? 'in ' + eta(V.level.etaMs) : ''));\n    top.append(b);\n  }\n  if (on('reclaim') && V.reclaim && rows.reclaim !== false) {\n    const R = V.reclaim, b = el('div', 'box');\n    b.append(el('h3', null, 'Reclaiming'));\n    b.append(el('div', 'map', R.red));\n    if (R.justClaimed) b.append(el('div', 'claimed', 'Reclaimed!'));\n    if (R.pct != null) { const bar = el('div', 'bar'); const i = el('i'); i.style.width = Math.min(100, R.pct).toFixed(1) + '%'; bar.append(i); b.append(bar); }\n    b.append(row(R.ready ? 'Ready to reclaim' : (R.pct != null ? R.pct.toFixed(1) + '%' : '-'), R.pts != null && R.bar ? big(R.pts) + ' / ' + big(R.bar) : ''));\n    if (R.last) b.append(row('Last', '+' + big(R.last.pts), R.last.src));\n    if (!R.ready) b.append(row('Drop in', R.etaMs != null ? eta(R.etaMs) : 'after a clear', R.runsLeft != null ? R.runsLeft + ' maps' : ''));\n    top.append(b);\n  }\n  if (top.childNodes.length) root.append(top);\n  const cols = el('div', 'cols');\n  if (on('prev')) cols.append(column('Previous map', V.prev, false, rows));\n  if (on('cur')) cols.append(column('This map', V.cur, false, rows));\n  if (on('session')) cols.append(column('Session', V.session, true, rows));\n  if (cols.childNodes.length) root.append(cols);\n  // the bag: what the hero holds (from the character save, about every 11 s) and what the session added\n  if (rows.bagShown) {\n    const B = V.bag, b = el('div', 'box bag');\n    b.append(el('h3', null, 'Bag'));\n    const g = el('div', 'mats');\n    const cell = (name, n, gain) => { const r = row(name, big(n)); if (gain) r.lastChild.append(el('span', 'gain', '+' + big(gain))); g.append(r); };\n    if (B.gold != null) cell('Gold', B.gold, B.goldGain);\n    for (const x of B.list || []) cell(x.name, x.n, x.gain);\n    b.append(g); root.append(b);\n  }\n  // this session's finished maps, newest first (the app shows them all, a Browser source the newest ?maps=)\n  const wide = k => on(k) && (APP || (ONLY && ONLY.has(k)));\n  if (wide('history') && V.history && V.history.length) {\n    const b = el('div', 'box hist'); b.append(el('h3', null, 'Maps this session'));\n    b.append(mapsTable(APP ? V.history : V.history.slice(0, MAPS))); root.append(b);\n  }\n  if (wide('sessions')) { if (V.past != null) loadPast(V.past); root.append(sessionsBox(past)); }\n}\n\nlet failed = 0;\nasync function poll() {\n  try {\n    const r = await fetch('/api/view' + (Q.get('app') ? '?app=1' : ''), { cache: 'no-store' });\n    if (!r.ok) throw 0;\n    draw(await r.json()); failed = 0;\n  } catch (e) {\n    if (++failed === 3) { root.replaceChildren(); const b = el('div', 'box wait', 'Lilshrimper Companion App not running'); root.append(b); }\n  }\n  setTimeout(poll, 1000);\n}\npoll();\n</script>\n</body>\n</html>\n","app.html":"<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<title>Lilshrimper Companion App</title>\n<link rel=\"icon\" type=\"image/png\" href=\"/icon.png\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<style>\n  /* The app's one window: the tracker and its Settings (owner, 17 Dec 2026). Everything here is safe to show on stream:\n     no file path, no hero name (unless ticked, on the tracker) and no error text reaches this page. */\n  :root { --bg: #0b1222; --panel: #131d33; --gold: #d9b45a; --gold2: #f1d68a; --text: #e9edf5; --dim: #9aa6bd; --line: #2a3a5c; --warn: #e2a64c; }\n  html, body { height: 100%; }\n  body { margin: 0; background: var(--bg); color: var(--text); font: 14px/1.45 \"Segoe UI\", system-ui, sans-serif; display: flex; flex-direction: column; }\n  header { display: flex; align-items: center; gap: 6px; padding: 6px 10px; border-bottom: 1px solid var(--line); background: #0e1730; flex: none; }\n  header b { color: var(--gold2); margin-right: 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n  header .sp { flex: 1; }\n  .tab { background: transparent; border-color: transparent; color: var(--dim); }\n  .tab[aria-selected=\"true\"] { color: var(--gold2); border-color: var(--gold); background: #1d2b4a; }\n  #tracker, #timer { flex: 1; border: 0; width: 100%; min-height: 0; background: var(--bg); }\n  main { flex: 1; overflow: auto; padding: 4px 16px 16px; min-height: 0; }\n  h2 { color: var(--gold); font-size: 13px; text-transform: uppercase; letter-spacing: .06em; margin: 16px 0 6px; }\n  .panel { background: var(--panel); border: 1px solid var(--line); border-radius: 8px; padding: 10px 14px; }\n  .panel p { margin: 6px 0; }\n  table { border-collapse: collapse; } td { padding: 2px 12px 2px 0; vertical-align: top; } td:first-child { color: var(--dim); }\n  label { display: inline-flex; gap: 6px; align-items: center; margin: 2px 14px 2px 0; }\n  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 2px 8px; }\n  button { background: #1d2b4a; color: var(--text); border: 1px solid var(--gold); border-radius: 5px; padding: 4px 12px; cursor: pointer; font: inherit; }\n  button:hover { background: #26375e; }\n  button:focus-visible, input:focus-visible { outline: 2px solid var(--gold2); outline-offset: 1px; }\n  code { background: #0e1730; padding: 2px 6px; border-radius: 4px; color: var(--gold2); }\n  .dim { color: var(--dim); }\n  .ok { color: #8fd18a; } .bad { color: #ff8a7a; }\n  .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--dim); flex: none; }\n  .dot.ok { background: #8fd18a; } .dot.bad { background: #ff8a7a; }\n  [hidden] { display: none !important; }\n</style>\n</head>\n<body>\n<header>\n  <b>Lilshrimper Companion App</b>\n  <button class=\"tab\" id=\"tabT\" type=\"button\" role=\"tab\" aria-selected=\"true\">Tracker</button>\n  <button class=\"tab\" id=\"tabC\" type=\"button\" role=\"tab\" aria-selected=\"false\">Timer</button>\n  <button class=\"tab\" id=\"tabS\" type=\"button\" role=\"tab\" aria-selected=\"false\">Settings</button>\n  <span class=\"sp\"></span>\n  <span class=\"dot\" id=\"dot\" title=\"\"></span>\n  <button id=\"reset\" type=\"button\">Reset session</button>\n</header>\n<iframe id=\"tracker\" title=\"Tracker\"></iframe>\n<iframe id=\"timer\" title=\"Timer\" allow=\"clipboard-write; autoplay\" hidden></iframe>\n<main id=\"settings\" hidden>\n  <div id=\"upd\" class=\"panel\" hidden style=\"margin-top:12px;border-color:var(--gold)\"></div>\n\n  <h2>Status</h2>\n  <div class=\"panel\"><table id=\"status\"></table></div>\n\n  <h2>What the tracker shows</h2>\n  <div class=\"panel\">\n    <div><label><input type=\"checkbox\" id=\"showHero\"> Show hero name</label> <label><input type=\"checkbox\" id=\"chime\"> Sound when a timed run's time is up</label></div>\n    <div id=\"panels\"></div>\n    <div id=\"rows\"></div>\n  </div>\n\n  <h2>Bag counts</h2>\n  <div class=\"panel\">\n    <p class=\"dim\">Everything the bag screen counts is read from your character's save file each time the game saves (about every 11 seconds). The file is only read, never changed. Untick what you do not want listed.</p>\n    <div class=\"grid\" id=\"mats\"></div>\n  </div>\n\n  <h2>Streaming</h2>\n  <div class=\"panel\">\n    <p>Add this window to OBS with <b>Window Capture</b>. Nothing in it shows a file path, and your hero's name only if you tick it above.</p>\n    <p class=\"dim\">A see-through copy of the tracker for a Browser source is still at <code id=\"ourl\"></code> <button id=\"copy\" type=\"button\">Copy</button></p>\n  </div>\n\n  <h2>About the numbers</h2>\n  <div class=\"panel\">\n    <p class=\"dim\">XP and kills come in when a map is cleared (the game writes them only then). A session is kept under Past sessions, with its bag pickups and every map, when you press Reset session, change character or close the app (the last 100 sessions). Gold and bag counts update when the game saves. A map left without a clear counts its time, gold and loot but no XP or kills. A map shows as Tormented from the moment its Oath-stone is placed.</p>\n    <p id=\"quitRow\"><button id=\"quit\" type=\"button\">Close the app</button> <span class=\"dim\" id=\"quitNote\">Closing this window does the same.</span></p>\n  </div>\n</main>\n<script>\n'use strict';\n// tell the app this window is closing: it closes too unless another of its windows still asks (companion.js /api/bye)\naddEventListener('pagehide', () => { try { navigator.sendBeacon('/api/bye', new Blob(['{}'], { type: 'application/json' })); } catch (e) { /* old browser */ } });\nconst $ = id => document.getElementById(id);\nconst OURL = location.origin + '/overlay';\n$('ourl').textContent = OURL;\n$('tracker').src = '/overlay?solid=1&app=1'; $('timer').src = '/timer';\nconst TABS = { tracker: 'tabT', timer: 'tabC', settings: 'tabS' };\nfunction tab(to) { for (const [k, b] of Object.entries(TABS)) { $(k).hidden = k !== to; $(b).setAttribute('aria-selected', String(k === to)); } }\nfor (const [k, b] of Object.entries(TABS)) $(b).onclick = () => tab(k);\nif (TABS[location.hash.slice(1)]) tab(location.hash.slice(1)); // /app#settings opens on the Settings, /app#timer on the Timer (screenshots)\n$('copy').onclick = () => navigator.clipboard.writeText(OURL).then(() => { $('copy').textContent = 'Copied'; setTimeout(() => $('copy').textContent = 'Copy', 1500); });\nconst PANELS = { timer: 'Timer (during a timed run)', level: 'Level', reclaim: 'Reclaim', prev: 'Previous map', cur: 'This map', session: 'Session', bag: 'Bag', history: 'Maps this session', sessions: 'Past sessions' };\nconst ROWS = { time: 'Time', xp: 'XP', gold: 'Gold', kills: 'Kills', reds: 'Reds', reclaim: 'Reclaim points', mats: 'Bag pickups' };\nlet S = null, checking = false;\n// this window's id for its whole life (a reload keeps it), and the app version it was loaded from (companion.js pages)\nconst WIN = sessionStorage.getItem('bocWin') || Math.random().toString(36).slice(2, 12).padEnd(8, '0');\nsessionStorage.setItem('bocWin', WIN);\nlet pageVersion = null;\nfunction el(tag, text) { const e = document.createElement(tag); if (text != null) e.textContent = text; return e; }\nfunction check(label, on, change) { const l = el('label'), i = el('input'); i.type = 'checkbox'; i.checked = on; i.onchange = () => change(i.checked); l.append(i, document.createTextNode(label)); return l; }\nasync function post(p, b) { const r = await fetch(p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b || {}) }); return r.json(); }\nasync function send() { const r = await post('/api/settings', S); S = r.settings; }\nfunction ago(ms) { if (ms == null) return 'never'; const s = Math.round(ms / 1000); return s < 60 ? s + ' s ago' : Math.round(s / 60) + ' min ago'; }\n\nasync function load(first) {\n  const j = await (await fetch('/api/setup?w=' + WIN, { cache: 'no-store' })).json();\n  // the app was updated and started again: load this window's page from the new version\n  if (pageVersion && j.status.version !== pageVersion) { location.reload(); return; }\n  pageVersion = j.status.version;\n  if (j.close) { window.close(); return; } // a newer window of the app is open\n  const st = j.status, tb = $('status'); tb.replaceChildren();\n  const tr = (k, v, cls) => { const r = el('tr'); r.append(el('td', k)); const d = el('td', v); if (cls) d.className = cls; r.append(d); tb.append(r); };\n  // found / not found only: this window may be on stream, so no path and no name\n  tr('Game log', st.logFound ? 'Found' : 'Not found yet: start the game once', st.logFound ? 'ok' : 'bad');\n  tr('Last game line', st.lastLineAgo == null ? 'none yet' : ago(st.lastLineAgo), st.lastLineAgo != null && st.lastLineAgo < 120e3 ? 'ok' : 'dim');\n  tr('Character', st.heroSeen ? 'Seen' : 'Not seen yet (the game saves about every 11 s)', st.heroSeen ? 'ok' : 'dim');\n  tr('Character save (bag counts)', st.saveFound ? 'Found' : 'Not found yet: bag counts come from the game log until it is', st.saveFound ? 'ok' : 'dim');\n  tr('Game data', st.gamedata, /missing/.test(st.gamedata) ? 'bad' : '');\n  if (st.settingsError) tr('Settings', 'Could not be saved', 'bad');\n  if (st.firstExe) tr('Program file', 'The first version: the exe on the Companion App page starts without the brief command window.', 'dim');\n  if (j.port !== 8770) tr('Port', j.port + ': 8770 is held by another program. The builder\\'s Live links look for this app on 8770 only.', 'dim');\n  const live = st.logFound && st.lastLineAgo != null && st.lastLineAgo < 120e3;\n  $('dot').className = 'dot ' + (live ? 'ok' : st.logFound ? '' : 'bad'); $('dot').title = live ? 'Following the game' : st.logFound ? 'Waiting for the game' : 'Game log not found';\n  $('quitRow').hidden = !(j.update && j.update.packed);\n  const U = j.update || {};\n  tr('Version', st.version + (!U.packed ? ' (run from the project)' : U.available ? '' : U.error ? ' (' + U.error + ')' : U.checked ? ' (up to date)' : ''));\n  if (U.packed) {\n    // Check for updates by hand (the app also looks at start and every hour)\n    const r = el('tr'), d = el('td'), btn = el('button', checking ? 'Checking' : 'Check for updates'); btn.type = 'button'; btn.disabled = checking;\n    btn.onclick = async () => { checking = true; btn.disabled = true; btn.textContent = 'Checking'; await post('/api/update/check').catch(() => null); checking = false; load(false); };\n    d.append(btn); if (U.checked) d.append(document.createTextNode(' last checked ' + ago(Date.now() - U.checked)));\n    d.className = 'dim'; r.append(el('td', ''), d); tb.append(r);\n  }\n  showUpdate(U);\n  if (!first) return;\n  S = j.settings;\n  $('showHero').checked = !!S.showHero; $('showHero').onchange = e => { S.showHero = e.target.checked; send(); };\n  $('chime').checked = S.chime !== false; $('chime').onchange = e => { S.chime = e.target.checked; send(); };\n  const P = $('panels'); P.replaceChildren(el('span', 'Panels: '));\n  for (const [k, n] of Object.entries(PANELS)) P.append(check(n, S.panels[k] !== false, v => { S.panels[k] = v; send(); }));\n  const R = $('rows'); R.replaceChildren(el('span', 'Rows: '));\n  for (const [k, n] of Object.entries(ROWS)) R.append(check(n, S.rows[k] !== false, v => { S.rows[k] = v; send(); }));\n  const M = $('mats'); M.replaceChildren();\n  for (const m of j.materials) M.append(check(m.name, !(S.hideMats || []).includes(m.id), v => { const h = (S.hideMats || []).filter(x => x !== m.id); S.hideMats = v ? h : [...h, m.id]; send(); }));\n}\n// An update is offered under Settings only (never on the tracker); the header's Settings tab gets a mark. Notes are plain text from the release's version file.\nlet updShown = '';\nfunction showUpdate(U) {\n  const box = $('upd'), key = [U.available, U.latest, U.needsExe, U.installing, U.error, U.installed].join('|');\n  if (key === updShown) return; updShown = key;\n  box.replaceChildren(); box.hidden = !U.available;\n  $('tabS').textContent = U.available ? 'Settings (update)' : 'Settings';\n  if (!U.available) return;\n  const h = el('p'); const b = el('b', 'Version ' + U.latest + ' is out'); h.append(b, document.createTextNode(' (you have ' + U.current + ').')); box.append(h);\n  if (U.notes && U.notes.length) { const ul = el('ul'); for (const n of U.notes) ul.append(el('li', n)); box.append(ul); }\n  if (U.needsExe) {\n    // the exe itself is a GitHub release of the site's repo (owner, 17 Dec 2026: too big for the site's own files); a fixed address, never one from the version file\n    const p = el('p', 'This one needs a new LilshrimperCompanion.exe. Close the app, download the new file and put it in place of the old one: '), a = el('a', 'download LilshrimperCompanion.exe');\n    a.href = 'https://github.com/LilShrimper/broken-oath-builder/releases/latest/download/LilshrimperCompanion.exe'; a.rel = 'noopener'; a.style.color = 'var(--gold2)';\n    p.append(a); box.append(p); return;\n  }\n  const btn = el('button', U.installing ? 'Installing' : 'Install and restart'); btn.type = 'button'; btn.disabled = !!U.installing;\n  btn.onclick = async () => {\n    btn.disabled = true; btn.textContent = 'Installing';\n    const r = await post('/api/update/install').catch(() => null);\n    if (r && r.ok) box.replaceChildren(el('p', 'Installed. The app is starting again: this window reloads in a few seconds.'));\n    else { updShown = ''; load(false); }\n  };\n  const p = el('p'); p.append(btn, document.createTextNode(' Takes a few seconds. The session totals start again and a timed run is paused; settings stay.')); box.append(p);\n  if (U.error) { const e = el('p', U.error); e.className = 'bad'; box.append(e); }\n}\n$('quit').onclick = async () => {\n  if (!confirm('Close Lilshrimper Companion App?')) return;\n  const r = await post('/api/quit').catch(() => null);\n  $('quitNote').textContent = r && r.ok === false ? 'Run from the project: stop it in its terminal.' : 'Closed. Start LilshrimperCompanion.exe to use it again.';\n};\n$('reset').onclick = async () => { if (confirm('Start the session totals from now? The session so far is kept under Past sessions.')) await post('/api/reset'); };\nload(true); setInterval(() => load(false), 3000);\n</script>\n</body>\n</html>\n","timer.html":"<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<title>Lilshrimper Companion App - timer</title>\n<link rel=\"icon\" type=\"image/png\" href=\"/icon.png\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<style>\n  /* The Timer tab of the app's window (app.html): a timed run and the finished ones (runs.js). Safe on stream like the\n     tracker: only what view.js gives, drawn with textContent. */\n  :root { color-scheme: dark; --bg: #0b1222; --panel: #131d33; --gold: #d9b45a; --gold2: #f1d68a; --text: #e9edf5; --dim: #9aa6bd; --line: #2a3a5c; --red: #ff9b6a; }\n  body { margin: 0; background: var(--bg); color: var(--text); font: 14px/1.45 \"Segoe UI\", system-ui, sans-serif; padding: 4px 16px 16px; }\n  h2 { color: var(--gold); font-size: 13px; text-transform: uppercase; letter-spacing: .06em; margin: 14px 0 6px; }\n  .panel { background: var(--panel); border: 1px solid var(--line); border-radius: 8px; padding: 12px 14px; }\n  p { margin: 6px 0; } .dim { color: var(--dim); } .bad { color: #ff8a7a; }\n  button { background: #1d2b4a; color: var(--text); border: 1px solid var(--gold); border-radius: 5px; padding: 4px 12px; cursor: pointer; font: inherit; }\n  button:hover { background: #26375e; } button:disabled { opacity: .5; cursor: default; }\n  button.go { background: var(--gold); color: #16203a; font-weight: 600; } button.go:hover { background: var(--gold2); }\n  button.quiet { border-color: var(--line); color: var(--dim); padding: 2px 9px; font-size: 12.5px; }\n  button:focus-visible, input:focus-visible, summary:focus-visible { outline: 2px solid var(--gold2); outline-offset: 1px; }\n  input[type=text], input[type=number] { background: #0e1730; color: var(--text); border: 1px solid var(--line); border-radius: 5px; padding: 4px 8px; font: inherit; }\n  input[type=number] { width: 60px; } input[type=checkbox], input[type=radio] { accent-color: var(--gold); }\n  .bar { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; }\n  .bar label { display: inline-flex; gap: 6px; align-items: center; } #name { width: 250px; }\n  .clock { font-size: 46px; line-height: 1.1; font-weight: 600; color: var(--gold2); font-variant-numeric: tabular-nums; }\n  .track { height: 7px; border-radius: 4px; background: rgba(255, 255, 255, .1); overflow: hidden; margin: 8px 0; }\n  .track i { display: block; height: 100%; background: linear-gradient(90deg, #b8862e, var(--gold2)); }\n  .sp { flex: 1; }\n  .parts { display: grid; grid-template-columns: repeat(auto-fit, minmax(330px, 1fr)); gap: 10px 26px; align-items: start; }\n  table { border-collapse: collapse; width: 100%; } th { text-align: right; color: var(--dim); font-weight: 600; font-size: 12px; } th:first-child { text-align: left; }\n  td, th { padding: 2px 0 2px 12px; vertical-align: top; } td:first-child, th:first-child { padding-left: 0; }\n  td.n { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; } td:first-child { color: var(--dim); }\n  tr + tr td { border-top: 1px solid rgba(255, 255, 255, .06); }\n  .reds { color: var(--red); } .up { color: #8fd18a; } .down { color: #ff8a7a; }\n  .lbl { color: var(--gold); font-size: 11px; letter-spacing: .06em; text-transform: uppercase; margin: 10px 0 2px; }\n  details.run { border-top: 1px solid var(--line); } details.run:first-of-type { border-top: 0; }\n  details.run > summary { cursor: pointer; display: grid; grid-template-columns: 14px 22px minmax(120px, 1.6fr) 122px 62px 1fr 1fr 56px; gap: 8px; align-items: center; padding: 6px 0; list-style: none; }\n  details.run > summary::-webkit-details-marker { display: none; }\n  details.run > summary::before { content: '\\25B8'; color: var(--gold); } details.run[open] > summary::before { content: '\\25BE'; }\n  summary b { color: var(--gold2); font-weight: 600; overflow-wrap: anywhere; } summary small { color: var(--dim); display: block; } summary span { font-variant-numeric: tabular-nums; }\n  summary .date { color: var(--dim); font-size: 12.5px; white-space: nowrap; }\n  .in { padding: 2px 0 12px 22px; } .scroll { overflow-x: auto; } .maps td { font-size: 12.5px; } .maps th { text-align: left; } .maps td.n { text-align: left; }\n  ul { margin: 6px 0; padding-left: 18px; } li { margin: 3px 0; }\n  @media (max-width: 640px) { body { padding: 4px 8px 12px; } .in { padding-left: 0; } .parts { grid-template-columns: 1fr; } details.run > summary { grid-template-columns: 14px 22px 1fr 62px; } summary .wide { display: none; } }\n  [hidden] { display: none !important; }\n</style>\n</head>\n<body>\n<h2>Timed run</h2>\n<div class=\"panel\" id=\"setup\" hidden>\n  <div class=\"bar\">\n    <label><input type=\"radio\" name=\"len\" value=\"30\"> 30 min</label>\n    <label><input type=\"radio\" name=\"len\" value=\"60\" checked> 60 min</label>\n    <label><input type=\"radio\" name=\"len\" value=\"own\"> <input type=\"number\" id=\"own\" min=\"1\" max=\"600\" value=\"45\" aria-label=\"Minutes\"> min</label>\n    <input type=\"text\" id=\"name\" maxlength=\"48\" placeholder=\"Name, e.g. Rupture 200, sigils on\" aria-label=\"Name of the run\">\n    <button class=\"go\" id=\"start\" type=\"button\">Start</button>\n  </div>\n  <p class=\"dim\" id=\"startNote\">Starts now. On a map, it starts once you leave that map.</p>\n</div>\n<div class=\"panel\" id=\"now\" hidden></div>\n<p class=\"bad\" id=\"unsaved\" hidden>The runs could not be saved on this PC. They are lost when the app closes.</p>\n\n<div id=\"cmp\" hidden><h2>Compare</h2><div class=\"panel scroll\" id=\"cmpBox\"></div></div>\n\n<h2>Finished runs</h2>\n<div class=\"panel\" id=\"past\"></div>\n\n<h2>What is counted</h2>\n<div class=\"panel dim\">\n  <ul>\n    <li>The time is all the time between Start and the end, in town too. Pause stops the clock, and nothing counts while it is paused.</li>\n    <li>If the time is up while you are on a map, that map still counts. The run ends when you leave it, and the hourly numbers use the real time.</li>\n    <li>If the game closes, the clock waits until your character is back. With another character it waits too. If you close this app, the run is paused.</li>\n    <li>Kills come in when a map is cleared: a map left without a clear counts its time and loot, not its kills.</li>\n    <li>Rare and Magic items, gems and Quartz are what dropped, also what your loot filter hides. Materials, Sigils and runes are what you picked up on maps. Echoes from salvage in town count too.</li>\n    <li>Gold is everything that came in, sales included. What you spend is not taken off.</li>\n    <li>Not shown: what the loot is worth. Market sellers ask for different materials, so there is no fair total. Normal items are left out too.</li>\n  </ul>\n</div>\n<script>\n'use strict';\nconst $ = id => document.getElementById(id);\nfunction el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }\nfunction button(text, cls, fn) { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }\nfunction big(n) {\n  if (n == null) return '-';\n  const a = Math.abs(n);\n  if (a >= 1e9) return (n / 1e9).toFixed(a >= 1e10 ? 1 : 2) + 'B';\n  if (a >= 1e6) return (n / 1e6).toFixed(a >= 1e7 ? 1 : 2) + 'M';\n  if (a >= 1e4) return (n / 1e3).toFixed(a >= 1e5 ? 0 : 1) + 'k';\n  return Math.round(n).toLocaleString('en-US');\n}\nconst rate = n => n == null ? '-' : Math.abs(n) < 10 && n % 1 ? n.toFixed(1) : big(n);\nfunction dur(ms) {\n  if (ms == null) return '-';\n  const s = Math.round(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = String(s % 60).padStart(2, '0');\n  return h ? h + ':' + String(m).padStart(2, '0') + ':' + ss : m + ':' + ss;\n}\nconst when = ms => new Date(ms).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });\nconst title = r => r.name || Math.round(r.lengthMs / 60000) + ' min run';\nconst span = (a, word) => a ? word + ' ' + (a[0] === a[1] ? a[0] : a[0] + ' to ' + a[1]) : '';\nconst facts = r => [span(r.rl, 'Rupture'), span(r.rt, 'Riven Tier'), r.levelTo ? 'level ' + (r.levelFrom !== r.levelTo ? r.levelFrom + ' to ' : '') + r.levelTo : '', r.early ? 'stopped early' : ''].filter(Boolean).join(' · ');\nasync function post(b) { const r = await fetch('/api/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); const j = await r.json(); poll(true); return j; }\n\n// The lines of a breakdown. always: shown at 0 too.\nconst ROWS = [['xp', 'XP', 1], ['gold', 'Gold', 1], ['goldTown', 'of it in town'], ['kills', 'Kills', 1], ['cleared', 'Maps cleared', 1], ['deaths', 'Deaths'], ['reds', 'Reds', 1], ['shards', 'Red Shards'], ['reclaim', 'Reclaim points'],\n  ['claims', 'Reclaimed'], ['rare', 'Rare items', 1], ['magic', 'Magic items', 1], ['gems', 'Gems', 1], ['runes', 'Runes', 1], ['quartz', 'Inscribed Quartz'], ['torments', 'Tormented maps'], ['cores', 'Tormented Cores']];\nconst lines = r => ROWS.filter(([k, , always]) => r.rows[k] && (always || r.rows[k].n)).map(([k, label]) => [label, r.rows[k].n, r.rows[k].h]);\nfunction table(head, rows, cls) {\n  const t = el('table', cls), h = el('tr'); for (const x of head) h.append(el('th', null, x)); t.append(h);\n  for (const r of rows) { const tr = el('tr'); r.forEach((x, i) => tr.append(x instanceof Node ? x : el('td', i ? 'n' : null, x))); t.append(tr); }\n  return t;\n}\nconst counts = (head, rows) => table([head, 'Total', 'Per hour'], rows.map(([k, n, h]) => [k, big(n), rate(h)]));\nfunction breakdown(r) {\n  const parts = el('div', 'parts'), a = el('div'), b = el('div');\n  a.append(counts('', lines(r)));\n  b.append(r.mats.length ? counts('Picked up', r.mats.map(m => [m.name, m.n, m.h])) : el('p', 'dim', 'No materials picked up yet.'));\n  if (!r.saved) b.append(el('p', 'dim', 'No character save was read: runes are not known, and materials are only the ones the game log names.'));\n  if (r.runes.length) b.append(el('div', 'lbl', 'Runes'), el('div', null, r.runes.map(x => x.name + (x.n > 1 ? ' x' + x.n : '')).join(', ')));\n  if (r.reds.length) b.append(el('div', 'lbl', 'Reds'), el('div', 'reds', r.reds.join(', ')));\n  parts.append(a, b); return parts;\n}\nconst timeLine = r => 'Time ' + dur(r.activeMs) + ' · on maps ' + dur(r.mapMs) + ' · in town ' + dur(r.townMs) + ' · ' + r.maps + (r.maps === 1 ? ' map' : ' maps') + (r.avgMapMs ? ' · ' + dur(r.avgMapMs) + ' a clear' : '');\nfunction mapsTable(r) {\n  const box = el('div', 'scroll');\n  box.append(table(['Map', 'Time', 'Gold', 'Kills', 'Reds, bag pickups'], r.list.map(m => {\n    const name = el('td'); name.append(el('span', null, m.name), el('div', 'dim', [m.rl != null ? 'Rupture ' + m.rl : '', m.rt ? 'Riven Tier ' + m.rt : '', m.tormented ? 'Tormented' : '', m.cleared ? '' : 'not cleared'].filter(Boolean).join(' · ')));\n    const loot = el('td'); if (m.reds.length) loot.append(el('div', 'reds', m.reds.join(', '))); loot.append(m.mats.map(x => x.name + ' ' + big(x.n)).join(' · ') || (m.reds.length ? '' : '-'));\n    return [name, dur(m.timeMs), big(m.gold), m.kills == null ? '-' : big(m.kills), loot];\n  }), 'maps'));\n  return box;\n}\n// The breakdown as plain text, to paste into a chat or a note.\nfunction asText(r) {\n  const n = ([k, t, h]) => k + ': ' + big(t) + ' (' + rate(h) + '/h)';\n  return [title(r) + ' (' + dur(r.activeMs) + (r.early ? ', stopped early' : '') + ')', facts(Object.assign({}, r, { early: false })), timeLine(r), ''].concat(lines(r).map(n),\n    r.mats.length ? ['', 'Picked up'].concat(r.mats.map(m => n([m.name, m.n, m.h]))) : [], r.runes.length ? ['', 'Runes: ' + r.runes.map(x => x.name + ' x' + x.n).join(', ')] : [], r.reds.length ? ['', 'Reds: ' + r.reds.join(', ')] : []).filter((x, i) => x || i > 2).join('\\n');\n}\nfunction copyButton(r) {\n  const b = button('Copy as text', 'quiet', () => navigator.clipboard.writeText(asText(r)).then(() => 'Copied', () => 'Could not copy').then(t => { b.textContent = t; setTimeout(() => b.textContent = 'Copy as text', 1500); }));\n  return b;\n}\n\n// ---------- the run being timed ----------\nconst STATE = {\n  armed: 'Waiting: the clock starts when you leave this map.', running: '', over: '', paused: 'Paused. Nothing counts until you go on.',\n  closed: 'Paused: the app was closed. Go on when you are ready.', away: 'The game is not running: the clock waits until your character is back.',\n  other: 'Another character is playing: the clock waits for the one this run started with.', ending: 'The run is over. Waiting for the game\\'s last save.',\n};\nlet nowKey = '';\nfunction drawNow(r) {\n  $('setup').hidden = !!r; $('now').hidden = !r; if (!r) { nowKey = ''; return; }\n  const box = $('now'), over = r.state === 'over', key = r.state + r.onMap;\n  // the buttons stay the same elements while the state does, so a click or the keyboard focus is never lost to a redraw\n  if (key !== nowKey) {\n    nowKey = key; const bar = el('div', 'bar'), head = el('div'), sp = el('span', 'sp');\n    head.append(el('b', null, title(r)), el('div', 'clock')); bar.append(head, sp);\n    if (r.state === 'running' || r.state === 'away' || r.state === 'other' || over) bar.append(button('Pause', '', () => post({ do: 'pause' })));\n    if (r.state === 'paused' || r.state === 'closed') bar.append(button('Go on', 'go', () => post({ do: 'resume' })));\n    if (r.state === 'running' && r.onMap) bar.append(button('Stop after this map', '', () => post({ do: 'stop' })));\n    if (r.state !== 'ending') bar.append(button(r.state === 'armed' ? 'Cancel' : 'Stop now', '', () => post({ do: 'stop', atOnce: true })));\n    const track = el('div', 'track'); track.append(el('i')); box.replaceChildren(bar, track, el('p', 'dim say'), el('div', 'live'));\n  }\n  box.querySelector('.clock').textContent = r.overMs || (over && !r.leftMs) ? '+' + dur(r.overMs) : dur(r.leftMs);\n  box.querySelector('.track i').style.width = Math.min(100, 100 * r.activeMs / r.lengthMs).toFixed(1) + '%';\n  box.querySelector('.say').textContent = over ? (r.leftMs ? 'The run ends when you leave this map.' : 'Time is up. This map still counts: the run ends when you leave it.') : STATE[r.state] || timeLine(r);\n  box.querySelector('.live').replaceChildren(...(r.state === 'armed' ? [] : [breakdown(r)]));\n}\n$('own').onfocus = () => { document.querySelector('input[value=own]').checked = true; };\n$('start').onclick = async () => {\n  const v = document.querySelector('input[name=len]:checked').value, minutes = v === 'own' ? +$('own').value : +v;\n  if (!(minutes >= 1 && minutes <= 600)) { $('startNote').textContent = 'Pick a length from 1 to 600 minutes.'; $('own').focus(); return; }\n  sound(true); // a click lets this page play a sound later\n  await post({ do: 'start', minutes, name: $('name').value });\n};\n$('name').onkeydown = e => { if (e.key === 'Enter') $('start').click(); };\n\n// ---------- the bell ----------\nlet audio = null, chime = true, ringing = false;\nfunction sound(silent) {\n  try {\n    audio = audio || new AudioContext(); audio.resume();\n    if (silent) return;\n    [660, 880, 1320].forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .28; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.25, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .9); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 1); });\n  } catch (e) { /* no sound on this PC */ }\n}\n// Waits at the app for the time to be up (companion.js /api/run/bell: this page's own timers are slow behind the game).\nasync function bell() {\n  if (ringing) return; ringing = true;\n  try { const j = await (await fetch('/api/run/bell', { cache: 'no-store' })).json(); if (j.up && chime) sound(); } catch (e) { await new Promise(r => setTimeout(r, 3000)); }\n  ringing = false; if (current) bell();\n}\n\n// ---------- finished runs ----------\nlet list = [], current = null, listKey = null; const open = new Set(), picked = [];\nfunction drawPast() {\n  const box = $('past'); box.replaceChildren();\n  if (!list.length) box.append(el('p', 'dim', 'None yet. A run is kept here when it ends (the last 100).'));\n  else if (list.length > 1) box.append(el('p', 'dim', 'Tick two runs to compare them.'));\n  for (const r of list) {\n    const d = el('details', 'run'), s = el('summary'), pick = el('input'); d.open = open.has(r.id); d.ontoggle = () => { if (d.open) open.add(r.id); else open.delete(r.id); };\n    pick.type = 'checkbox'; pick.checked = picked.includes(r.id); pick.setAttribute('aria-label', 'Compare ' + title(r)); pick.hidden = list.length < 2;\n    pick.onchange = () => { const i = picked.indexOf(r.id); if (i >= 0) picked.splice(i, 1); else picked.push(r.id); if (picked.length > 2) picked.shift(); drawPast(); drawCompare(); };\n    const name = el('span'); name.append(el('b', null, title(r)), el('small', null, facts(r)));\n    s.append(pick, name, el('span', 'date wide', when(r.start)), el('span', null, dur(r.activeMs)), el('span', 'wide', 'XP ' + rate(r.rows.xp.h) + '/h'), el('span', 'wide', 'Gold ' + rate(r.rows.gold.h) + '/h'), el('span', 'wide ' + (r.reds.length ? 'reds' : 'dim'), r.reds.length + (r.reds.length === 1 ? ' red' : ' reds')));\n    const inner = el('div', 'in'), bar = el('div', 'bar');\n    bar.append(copyButton(r), button('Rename', 'quiet', () => { const n = prompt('Name of the run', r.name || ''); if (n != null) post({ do: 'rename', id: r.id, name: n }); }),\n      button('Delete', 'quiet', () => { if (confirm('Delete this run?')) post({ do: 'delete', id: r.id }); }));\n    inner.append(el('p', 'dim', timeLine(r)), breakdown(r)); if (r.list.length) inner.append(el('div', 'lbl', 'Maps'), mapsTable(r)); inner.append(el('p'), bar);\n    d.append(s, inner); box.append(d);\n  }\n}\nconst NONE = { n: null, h: null };\nfunction drawCompare() {\n  const [a, b] = picked.map(id => list.find(r => r.id === id)); $('cmp').hidden = !(a && b); if (!(a && b)) return;\n  const rows = ROWS.map(([k, label, always]) => [label, a.rows[k] || NONE, b.rows[k] || NONE, always, k]);\n  for (const name of new Set(a.mats.concat(b.mats).map(m => m.name))) { const f = r => r.mats.find(m => m.name === name) || { n: 0, h: 0 }; rows.push([name, f(a), f(b)]); }\n  const cell = x => { const td = el('td', 'n', rate(x.h)); td.append(el('span', 'dim', '  (' + big(x.n) + ')')); return td; };\n  const diff = (x, y, k) => { if (k === 'goldTown') return ''; if (x.h == null || y.h == null) return '-'; if (!x.h) return y.h ? 'none in the first' : '-'; if (y.h / x.h >= 10) return el('td', 'n ' + (k === 'deaths' ? 'down' : 'up'), rate(y.h / x.h) + ' times'); const p = Math.round(100 * (y.h / x.h - 1)); return el('td', 'n ' + (!p ? '' : (p > 0) === (k !== 'deaths') ? 'up' : 'down'), (p > 0 ? '+' : '') + p + '%'); };\n  const head = r => title(r) + ', ' + dur(r.activeMs);\n  $('cmpBox').replaceChildren(table(['Per hour (total)', head(a), head(b), 'Second against first'], [['On maps', Math.round(100 * a.mapMs / a.activeMs) + '%', Math.round(100 * b.mapMs / b.activeMs) + '%', ''], ['Time a clear', dur(a.avgMapMs), dur(b.avgMapMs), '']]\n    .concat(rows.filter(([, x, y, always]) => (always && (x.n != null || y.n != null)) || x.n || y.n).map(([label, x, y, , k]) => [label, cell(x), cell(y), diff(x, y, k)]))));\n}\n\nlet timer = null;\nasync function poll(once) {\n  try {\n    const j = await (await fetch('/api/run', { cache: 'no-store' })).json(); chime = j.chime; $('unsaved').hidden = !j.unsaved;\n    const ended = current && !j.run; current = j.run; drawNow(j.run); if (j.run) bell();\n    if (j.key !== listKey) {\n      list = (await (await fetch('/api/runs', { cache: 'no-store' })).json()).runs || []; listKey = j.key;\n      if (ended && list.length) open.add(list[0].id); // the run just finished shows its breakdown\n      for (const id of picked.slice()) if (!list.some(r => r.id === id)) picked.splice(picked.indexOf(id), 1);\n      drawPast(); drawCompare();\n    }\n  } catch (e) { /* the app is starting again */ }\n  if (!once) { clearTimeout(timer); timer = setTimeout(poll, 1000); }\n}\npoll();\n</script>\n</body>\n</html>\n","icon.png":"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"} });
const __mods = {
"companion": function (module, exports, require, __dirname) {
// Lilshrimper Companion App (owner, 17 Dec 2026): a session tracker that follows BrokenOath.log while you play.
//   node tools/companion/companion.js [--port 8770] [--log <file>] [--saves <folder>] [--whole-log] [--gamedata <file>]
//   [--window] [--no-open]
// One program window (owner, 17 Dec 2026: "a plain program instead of having a browser source and all that. Settings
// window and keep it all in the program window"): the app's page /app holds the tracker and its Settings, and the exe
// (or --window) shows it in a window of its own with no address bar or tabs: Microsoft Edge's app mode (part of
// Windows 10 and 11), else Chrome's, with its own profile folder in the app's data folder. Closing that window
// closes the app. Without Edge or Chrome the page opens in the default browser. /overlay still answers for an OBS
// Browser Source. Read only: it never writes to the game's files, and it answers only this PC.
//
// Stream safety (owner, 17 Dec 2026): every page gets only what view.js builds (numbers, fixed words, names looked up
// in the game data). Since the Settings share the window a streamer may capture, they are safe to show too: no file
// path, no error text and no hero name is sent to any page (/api/setup says found / not found only). Every page and
// API answer checks the Host header (no other site can reach it by a DNS trick) and the setup API answers only this
// server's own pages.
// The saves routes (/saves) are for the builder's live links: they list and send BO_Char_*.sav files (never _bak or
// account / stash files) only to the builder's own pages, so the page can update a live link without the folder picker
// (Chrome refuses AppData folders to web pages, src/livelink.js).
// Packed as LilshrimperCompanion.exe (tools/companion-release.js) it opens its window itself and offers its own updates
// under Settings (update.js): --no-open skips the window, --update-base is for tests.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const { parseLine, timeOf } = require('./parse');
const { Tracker } = require('./tracker');
const { loadGameData, namesFrom } = require('./names');
const view = require('./view');
const { SaveWatch } = require('./save');
const env = require('./env');
const { Updater } = require('./update');
const { History } = require('./history');
const { Runs } = require('./runs');

const args = process.argv.slice(2);
// A first-generation exe (1.0.x, loader 1) is a console program: every start opens a command prompt, and closing it
// ends the app (owner, 17 Dec 2026, a 1.0.0 exe updated to 1.1.2). An update cannot change the exe, so the app starts
// itself again detached, with no console (a detached start of a console exe gets none: the 1.0.0 update restart ran
// that way with its window and no prompt), and this copy closes, taking the prompt with it.
if (env.packed && env.loader === 1 && process.stdout.isTTY) {
  require('child_process').spawn(env.exe, process.argv.slice(2), { detached: true, stdio: 'ignore', cwd: env.dataDir }).unref();
  process.exit(0);
}
const arg = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
const BASE = path.join(process.env.LOCALAPPDATA || '', 'BrokenOath', 'Saved');
const HOME_PORT = +arg('port', 8770);
let PORT = HOME_PORT; // moves up only when the port is held by a program that is not an older copy of this app
const LOG = arg('log', path.join(BASE, 'Logs', 'BrokenOath.log'));
const SAVES = arg('saves', path.join(BASE, 'SaveGames'));
const SETTINGS = env.settingsFile;
const SITE_ORIGINS = ['https://builder.lilshrimper.dev', 'https://lilshrimper.github.io', 'http://localhost:8765', 'http://127.0.0.1:8765', 'http://localhost:8766', 'http://127.0.0.1:8766'];

const DEFAULTS = {
  showHero: false,
  chime: true, // a sound when a timed run's time is up
  hideMats: [], // bag counts the player does not want listed; everything else that rises is shown (before 1.1.0: a list of materials to show)
  panels: { timer: true, prev: true, cur: true, session: true, reclaim: true, level: true, bag: true, history: true, sessions: true },
  rows: { time: true, xp: true, gold: true, kills: true, reds: true, mats: true, reclaim: true },
};
let S = Object.assign({}, DEFAULTS);
try { S = Object.assign({}, DEFAULTS, JSON.parse(fs.readFileSync(SETTINGS, 'utf8'))); } catch (e) { /* first run */ }
const saveSettings = () => { try { fs.writeFileSync(SETTINGS, JSON.stringify(S, null, 1)); status.settingsError = false; } catch (e) { status.settingsError = true; } };

let N = namesFrom(null), gdFrom = 'none';
const T = new Tracker({ barOf: id => N.barOf(id), isRed: n => N.isRed(n), redName: id => N.redName(id), shardsIn: (id, pts) => N.shardsIn(id, pts) });
const saves = new SaveWatch(SAVES);
let H = null; // past sessions (history.js): opened once the log read at start is done, so that read is never filed as a session
let R = null; // timed runs (runs.js): opened then too
const updater = new Updater({ base: arg('update-base', null) });
// no path and no error text in here: the Settings page shows it, and the window may be on stream
const status = { version: env.version, logFound: false, saveFound: false, lastLine: null, launches: 0, settingsError: false, gamedata: 'loading' };

// ---------- following the log ----------
let pos = 0, head = '', rest = '', timer = null, lastAny = null; // lastAny: time of the newest line of any kind
function feedText(text) {
  const lines = (rest + text).split(/\r?\n/); rest = lines.pop();
  for (let i = lines.length - 1, t; i >= 0; i--) if ((t = timeOf(lines[i])) != null) { lastAny = t; break; }
  if (R && !R.run) R.alive = lastAny; // a run follows every line itself
  for (const l of lines) {
    if (R && R.run) { const t = timeOf(l); if (t != null) R.line(t); }
    const e = parseLine(l); if (e) { T.feed(e); status.lastLine = e.t; if (R) R.after(e); }
  }
}
function readFrom(fd, from, to) {
  const len = to - from; if (len <= 0) return '';
  const buf = Buffer.alloc(len); fs.readSync(fd, buf, 0, len, from); return buf.toString('utf8');
}
// The character save: what the hero holds (save.js). Only while the game is being played (a log line in the last two
// minutes), so a save copied in or another character opened later is not taken for pickups.
function saveTick() {
  let w = null; try { w = saves.poll(); } catch (e) { /* next tick */ }
  status.saveFound = saves.ok; if (!saves.ok) T.saveLive = false;
  if (w) T.wallet(w, !!status.lastLine && Date.now() - status.lastLine < 120e3);
}
function tick() {
  saveTick();
  let st; try { st = fs.statSync(LOG); } catch (e) { status.logFound = false; return; }
  status.logFound = true;
  let fd; try { fd = fs.openSync(LOG, 'r'); } catch (e) { return; }
  try {
    const h = readFrom(fd, 0, Math.min(200, st.size));
    // a new launch: the game moved the old log to a backup and began a new file
    if (st.size < pos || (head && h.slice(0, head.length) !== head.slice(0, h.length))) { pos = 0; rest = ''; status.launches++; if (R) R.launched(); }
    head = h;
    if (st.size > pos) { const CH = 8 << 20; while (pos < st.size) { const to = Math.min(st.size, pos + CH); feedText(readFrom(fd, pos, to)); pos = to; } }
  } finally { fs.closeSync(fd); }
  if (R) R.tick(Date.now());
}

// ---------- the pages ----------
const PAGES = { '/overlay': 'overlay.html', '/timer': 'timer.html', '/app': 'app.html' };
const json = (res, code, obj, extra) => { res.writeHead(code, Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, extra || {})); res.end(JSON.stringify(obj)); };
const okHost = req => new RegExp('^(127\\.0\\.0\\.1|localhost):' + PORT + '$').test(req.headers.host || '');
const ownOrigin = o => !o || o === 'http://127.0.0.1:' + PORT || o === 'http://localhost:' + PORT;
const bells = new Set(); let runsKey = 1; // the finished runs changed: the Timer page asks for them again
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
  if (typeof x.chime === 'boolean') o.chime = x.chime;
  if (typeof x.showHero === 'boolean') o.showHero = x.showHero;
  if (Array.isArray(x.hideMats)) o.hideMats = x.hideMats.filter(id => typeof id === 'string' && /^[a-z0-9_]{1,40}$/.test(id)).slice(0, 60);
  for (const k of ['panels', 'rows']) if (x[k] && typeof x[k] === 'object') { o[k] = {}; for (const j of Object.keys(DEFAULTS[k])) o[k][j] = x[k][j] !== false; }
  return o;
}
const isCharSave = n => /^BO_(N2_)?Char_[A-Za-z0-9_\-]{1,80}\.sav$/.test(n) && !/_bak\.sav$/i.test(n);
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
    if (p === '/' || p === '/setup') { res.writeHead(302, { Location: '/app' }); return res.end(); } // /setup: the page before 1.1.0
    // the window's and the taskbar button's icon: the Lilshrimper sigil (icon.png: assets/favicon-192.png at 96 px; owner, 17 Dec 2026)
    if (p === '/icon.png') { res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'max-age=86400' }); return res.end(env.picture('icon.png')); }
    if (PAGES[p]) { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Frame-Options': 'SAMEORIGIN' }); return res.end(env.asset(PAGES[p])); }
    if (p === '/api/view') {
      if (url.searchParams.get('app')) lastAsk = Date.now();
      const V = view.build(T, N, S, liveClock());
      V.past = H ? H.sessions.length + (H.sessions.length ? H.sessions[H.sessions.length - 1].end || 0 : 0) : null; // the pages fetch /api/history again when this moves
      V.run = R ? view.runNow(R, N, S, Date.now()) : null; // the timer: without its map list, the tracker shows only the clock and a few totals
      if (V.run) for (const k of ['list', 'mats', 'runes', 'reds']) delete V.run[k];
      return json(res, 200, V);
    }
    // the Timer page: the run being timed, and (when `key` moved) the finished ones
    if (p === '/api/run' && req.method === 'GET') return json(res, 200, { run: R ? view.runNow(R, N, S, Date.now()) : null, key: runsKey, chime: S.chime !== false, unsaved: !!(R && R.error) });
    if (p === '/api/runs' && req.method === 'GET') return json(res, 200, { runs: R ? view.runs(R.runs, N, S) : [] });
    // Answers when the time is up (or after 50 s: ask again). The page's own timers run once a minute at worst while the
    // game covers its window; an answer is not held back, so the sound comes on time.
    if (p === '/api/run/bell' && req.method === 'GET') {
      const w = up => { clearTimeout(late); bells.delete(w); json(res, 200, { up }); }, late = setTimeout(() => w(false), 50e3);
      bells.add(w); req.on('close', () => { clearTimeout(late); bells.delete(w); }); return;
    }
    if (p === '/api/history' && req.method === 'GET') return json(res, 200, { sessions: H ? view.sessions(H.sessions, N, S) : [] });
    // the Settings: found / not found, never a path or the hero's name (the window may be captured on stream)
    if (p === '/api/setup' && req.method === 'GET') {
      const w = pageSeen(url.searchParams.get('w'));
      return json(res, 200, {
        close: !!w && pages.size > 1 && newestPage() !== w, // another window of this app opened later: this one closes itself
        status: Object.assign({}, status, { lastLineAgo: status.lastLine ? Date.now() - status.lastLine : null, heroSeen: !!T.hero, windowed: !!win, firstExe: env.loader === 1 }),
        settings: S, port: PORT, update: updater.state,
        materials: N.matOrder.map(id => ({ id, name: N.mat(id) })),
      });
    }
    if (req.method === 'POST' && (req.headers['content-type'] || '').startsWith('application/json')) {
      if (p === '/api/history/clear') { if (H) H.clear(); return json(res, 200, { ok: true }); }
      if (p === '/api/run' && R) {
        const b = await body(req), now = Date.now(), id = typeof b.id === 'number' ? b.id : null; let ok = false;
        if (b.do === 'start') ok = R.start(b.minutes, b.name, now);
        else if (b.do === 'pause') ok = R.pause(now);
        else if (b.do === 'resume') ok = R.resume(now);
        else if (b.do === 'stop') ok = R.stop(now, b.atOnce === true);
        else if (b.do === 'rename') ok = R.rename(id, b.name);
        else if (b.do === 'delete' && id != null) ok = R.remove(id);
        return json(res, 200, { ok });
      }
      if (p === '/api/reset') { T.resetSession(liveClock()); if (R) R.sync(Date.now()); return json(res, 200, { ok: true }); }
      // updates: only this server's own setup page gets here (the Origin check above), and only a signed file is ever kept
      // Close the app from its own Settings: for a copy whose page is open in a browser tab, not in its own window.
      if (p === '/api/quit') { json(res, 200, { ok: env.packed }); if (env.packed) setTimeout(quit, 300); return; }
      // A second start of the same version asks this copy to show its window (it cannot do it for us: see openWindow).
      // The window says it is closing (app.html, pagehide). Owner, 17 Dec 2026: with the window closed, the app stayed in
      // Task Manager as "Node" for up to 3 minutes: Edge had handed its window to another Edge process, so the app was not
      // watching it. Close in 5 s unless a page asks again (a reload, or another window of this app still open).
      if (p === '/api/bye') {
        if (windowMode) { const at = Date.now(); setTimeout(() => { if (lastAsk < at) quit(); }, 5000); }
        return json(res, 200, { ok: true });
      }
      if (p === '/api/show') { const ok = windowMode && openWindow(!win); return json(res, 200, { ok }); }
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
  const next = args.filter(a => a !== '--no-open');
  server.close();
  if (server.closeAllConnections) server.closeAllConnections();
  const q = s => '"' + String(s).replace(/"/g, '') + '"'; // each word quoted by us (verbatim), no quote inside one
  // The new copy opens the app's window again (it waits for the port), and this one takes its own window with it.
  // Through "start": a first-generation exe is a console program, and started directly (detached, no stdio) it had no
  // window at all to close (owner, 17 Dec 2026, after the first real update).
  if (env.loader === 1) require('child_process').spawn(env.exe, next, { detached: true, stdio: 'ignore', cwd: env.dataDir }).unref(); // no console: see the top
  else require('child_process').spawn('cmd.exe', ['/c', 'start', '"Lilshrimper Companion App"', q(env.exe)].concat(next.map(q)), { detached: true, stdio: 'ignore', cwd: env.dataDir, windowsVerbatimArguments: true }).unref();
  setTimeout(quit, 200);
}

// ---------- the program window ----------
// Edge (or Chrome) in app mode: one window, no address bar, its own taskbar button. It gets a profile folder of its own
// in the app's data folder, so the process started here is the window's own browser process: when it ends, the window
// was closed, and the app closes with it. If that process ends at once instead (a window of an earlier run still holds
// the profile and took the page over), the app cannot see the window close: it then stops once its page has not asked
// for anything for 3 minutes (the page asks every second; a hidden window's timers slow to one a minute at worst).
let win = null, winStart = 0, lastAsk = 0;
// The app's windows by the id each page keeps for its life (app.html, sessionStorage, 1.1.7 and later). Owner, 17 Dec
// 2026: after the 1.1.6 update two windows stayed open, the one the update was started from and the new copy's (both in
// one Edge process: the new copy's Edge handed its window to the one still running). Now a page reloads itself when the
// app's version changes, a copy started by an update opens no window while one of these pages is still there, and when
// two are open the older one closes itself.
const pages = new Map(); // id -> { first, last }
function pageSeen(id) {
  if (typeof id !== 'string' || !/^[a-z0-9]{6,20}$/.test(id)) return null;
  const now = Date.now(); lastAsk = now;
  for (const [k, v] of pages) if (now - v.last > 15e3) pages.delete(k); // closed (a page asks every 3 s)
  const p = pages.get(id); if (p) p.last = now; else pages.set(id, { first: now, last: now });
  return id;
}
function newestPage() { let best = null, at = -1; for (const [k, v] of pages) if (v.first > at) { best = k; at = v.first; } return best; }
// just installed an update (the update file is written right before the restart)
const afterUpdate = () => { try { return env.updateFile && Date.now() - fs.statSync(env.updateFile).mtimeMs < 60e3; } catch (e) { return false; } };
// A copy meant to have a window. A first-generation exe (1.0.x, loader 1) restarts after an update with --no-open, so
// there --no-open is ignored: 1.1.1 came back with no window at all and ran on unseen (owner, 17 Dec 2026).
const windowMode = (env.packed || arg('window', false)) && (!arg('no-open', false) || env.loader === 1);
function browserExe() {
  const roots = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean);
  for (const rel of [['Microsoft', 'Edge', 'Application', 'msedge.exe'], ['Google', 'Chrome', 'Application', 'chrome.exe']])
    for (const r of roots) { const f = path.join(r, ...rel); try { if (fs.statSync(f).isFile()) return f; } catch (e) { /* not there */ } }
  return null;
}
// own = this copy's window: the app closes with it, and it dies with the app (Node on Windows starts its children in a
// job that Windows ends with Node). Not own (a window shown for another copy, or a second one): detached, so it lives
// on when this process ends. Owner, 17 Dec 2026: a 1.0.2 exe updated to 1.1.1 "just closes when it opens": each start
// found 1.1.1 running, opened Edge for it and exited 1.5 s later, and Edge went with it.
function openWindow(own = true) {
  const url = 'http://127.0.0.1:' + PORT + '/app', exe = browserExe();
  if (!exe) { require('child_process').exec('start "" "' + url + '"'); return false; } // no Edge or Chrome: a tab in the default browser
  const profile = path.join(env.packed ? env.dataDir : require('os').tmpdir(), 'LilshrimperCompanion.window');
  try {
    const child = require('child_process').spawn(exe, ['--app=' + url, '--user-data-dir=' + profile, '--window-size=860,640', '--no-first-run', '--no-default-browser-check',
      '--disable-background-mode', '--disable-extensions', '--disable-sync', '--disable-features=Translate,msEdgeStartupBoost'], { stdio: 'ignore', detached: !own });
    if (!own) { child.unref(); return true; }
    win = child;
  } catch (e) { if (own) win = null; require('child_process').exec('start "" "' + url + '"'); return false; }
  winStart = Date.now();
  win.on('error', () => { win = null; });
  win.on('exit', () => {
    const quick = Date.now() - winStart < 4000; win = null;
    if (!quick) return quit();
    lastAsk = Date.now(); // handed to a browser already running: the 3 minute rule in 'listening' closes the app
  });
  return true;
}
// The session being played goes into the history as the app closes (an update restart too).
function fileSession() {
  if (R && R.run) { R.tick(Date.now()); R.write(); } // the timed run waits, paused, for the next start
  if (!H) return;
  try { if (T.hasPlay()) H.add(T.record(liveClock())); H.setOpen(null); } catch (e) { /* the open copy stays: filed at the next start */ }
}
process.on('SIGINT', () => quit()); // Ctrl+C in a terminal (run from the project): the session is filed first
function quit() {
  fileSession();
  try { if (win) win.kill(); } catch (e) { /* gone */ }
  process.exit(0);
}

// The port is taken (owner, 17 Dec 2026: the 1.1.0 exe found 1.0.2 still running on 8770, opened that copy's
// /app page, which 1.0.2 has not got, and closed, so nothing came up until every copy was ended by hand). Ask who
// holds it: every copy of this app answers GET /api/setup with its version. An older packed copy is asked to close
// (POST /api/quit, there since 1.0.2) and the port taken over; the same or a newer copy keeps running and only its
// window is shown again; anything else (another program, 1.0.0 / 1.0.1 without /api/quit, a copy run from the project
// folder, which never quits) leaves this copy to the next free port. Plain Node with no answer within 1.5 s = not ours.
function askPort(method, p) {
  return new Promise(done => {
    const req = http.request({ host: '127.0.0.1', port: PORT, path: p, method, timeout: 1500,
      headers: { Host: '127.0.0.1:' + PORT, 'Content-Type': 'application/json' } }, res => {
      const parts = []; res.on('data', d => parts.push(d));
      res.on('end', () => { let body = null; try { body = JSON.parse(Buffer.concat(parts).toString('utf8')); } catch (e) { /* not ours */ } done({ code: res.statusCode, body }); });
    });
    req.on('timeout', () => req.destroy()); req.on('error', () => done(null));
    req.end(method === 'POST' ? '{}' : undefined);
  });
}
const older = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0); return false; };
let listenTries = 0, quitAsked = false, waits = 0;

(async () => {
  const g = await loadGameData({ file: arg('gamedata', null) || undefined });
  N = namesFrom(g.gd); gdFrom = g.from; status.gamedata = g.gd ? 'loaded (' + gdFrom + ')' : 'missing: names and the xp table are unknown';
  tick(); // the log so far: hero, gold, level, the reclaim target
  if (!arg('whole-log', false)) T.resetSession(liveClock()); // the session starts now; --whole-log starts it at the launch
  H = new History(env.historyFile); T.onEnd = rec => H.add(rec);
  setInterval(() => { try { H.setOpen(T.hasPlay() ? T.record(liveClock()) : null); } catch (e) { /* next time */ } }, 30e3).unref();
  R = new Runs(T, env.runsFile); R.alive = lastAny;
  R.onTimeUp = () => { for (const w of [...bells]) w(true); }; R.onWrite = () => runsKey++;
  setInterval(() => { if (R.run) R.write(true); }, 30e3).unref();
  timer = setInterval(tick, 1000);
  const listen = () => server.listen(PORT, '127.0.0.1');
  server.on('listening', () => {
    console.log('Lilshrimper Companion App ' + env.version);
    console.log('  The app: http://127.0.0.1:' + PORT + '/app');
    console.log('  Game data: ' + status.gamedata);
    console.log('  Game log ' + (status.logFound ? 'found' : 'not found yet'));
    if (windowMode) {
      // after an update the old window, still open, reloads itself into this version (it asks every 3 s): wait for it
      if (afterUpdate()) setTimeout(() => { if (!pages.size) openWindow(); }, 4000); else openWindow();
      // no window of its own and no page asking for 3 minutes (the window asks every second; a hidden one's timers slow
      // to one a minute at worst): nobody sees this copy, so it closes rather than hold the port unseen
      lastAsk = Date.now();
      setInterval(() => { if (!win && Date.now() - lastAsk > 180e3) quit(); }, 10e3);
    }
    // hourly (owner, 17 Dec 2026: 1.1.5 was live for a while before a running app saw it; the file is a small static one on our own site)
    if (env.packed) { updater.check(); setInterval(() => updater.check(), 3600e3).unref(); }
  });
  const elsewhere = () => {
    if (PORT >= HOME_PORT + 10) return false;
    PORT++; quitAsked = false; waits = 0; listen(); return true;
  };
  server.on('error', async e => {
    let v = null;
    if (e.code === 'EADDRINUSE' && env.packed && listenTries++ < 40) {
      const who = await askPort('GET', '/api/setup');
      if (!who) return setTimeout(listen, 500); // let go in the meantime (a restart after an update)
      v = who.body && who.body.status && who.body.status.version;
      if (v && older(v, env.version)) {
        if (!quitAsked) {
          quitAsked = true;
          const r = await askPort('POST', '/api/quit');
          if (r && r.body && r.body.ok) { console.log('An older copy (' + v + ') was running: asked it to close.'); return setTimeout(listen, 700); }
          if (elsewhere()) return;
        } else if (waits++ < 10) return setTimeout(listen, 500);
        else if (elsewhere()) return;
      } else if (!v && elsewhere()) return; // not this app
    }
    console.error(e.code === 'EADDRINUSE' ? 'Port ' + PORT + ' is in use: is Lilshrimper Companion App already running? Or start it with --port <another>.' : e.message);
    // packed and the port stays taken: the app is running already, so show its window again and leave it to that copy
    if (env.packed && e.code === 'EADDRINUSE' && v && windowMode) {
      const r = await askPort('POST', '/api/show'); // 1.1.2 and later open the window themselves
      if (!(r && r.body && r.body.ok)) openWindow(false);
      return setTimeout(() => process.exit(0), 500);
    }
    process.exit(1);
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
  picture: name => E ? Buffer.from(E.assets[name], 'base64') : fs.readFileSync(path.join(__dirname, name)),
  // per-PC files: the app's own folder when packed, next to the script otherwise (as before)
  settingsFile: path.join(home, E ? 'LilshrimperCompanion.settings.json' : 'settings.json'),
  gamedataFile: path.join(home, E ? 'LilshrimperCompanion.gamedata.json' : '.gamedata-cache.json'),
  historyFile: path.join(home, E ? 'LilshrimperCompanion.history.json' : 'history.json'), // past sessions (history.js)
  runsFile: path.join(home, E ? 'LilshrimperCompanion.runs.json' : 'runs.json'), // timed runs (runs.js)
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
//   Loot: The Glass Soul landed (unique), burst 1, beams 1                             a red landed on the ground. Most reds print ONLY this
//     line: in the owner's 11 logs of 16-17 Dec 2026 three reds had the "(Unique, ilvl" line (first red, the Fossil, a node
//     reward) and four had only "landed" (a Guardian's three at once: The Glass Soul, The Red Hunger, Siphoning Lattice;
//     Soulreaper), so those were never counted (a player's Tundra run, 17 Dec 2026: 3 reds dropped, none shown).
//     "landed (jackpot)" is also a red (Stormfrost Band, a reclaimed Crook of the Vale) but an idol or a rune too, so the
//     tracker counts it only when the name is a red's. The roll line "Loot: unique pick level N -> id" is not read: a
//     pedlar's stock and milestone gifts print it too.
//   TundraDesert95: waves 1..9 held, 0 Guardian waves -> 0 sure reds []                 the Tundra's sure reds (the list was empty in
//     the one local run, so its filled shape is a guess: ids or names, comma separated)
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
// Patch 125 (owner's 11 logs of 25 Dec 2026, 50 cleared maps up to Rupture Level 70, and the program's texts of that build):
//   DeathKeep81: fell with 0 toggle(s) on                                              every death prints it (4 of 4, no "Display: " in front);
//     DeathXp98 printed for none of them, so both count and the tracker takes two within 5 s as one death
//   RedSeek15: +N on <red> (shard): ...                                                a Red Shard goes to its own red's bar on pickup, whatever
//     the target is, and then prints no "picked up" line (0x58cb5b0); (seal) = the Seal of every tenth Riven Tier (0x58035bd)
//   Loot: <name> landed (primal), ...                                                  a Primal red (program text 0x5906090, not seen in a log)
//   The map's Riven Tier (no Riven Tier map in the local logs, so only tier 0 was seen):
//   InfRT124: run-start kind riven, riven_tier 60                                      online, just before SetZone (0x668d740)
//   PackHit121: depth 57 (RL 57 RT 0) normal + magic blows x1.000                      from 45 ms after SetZone, but only when the depth
//     (= RL + RT, 0x69c7610) differs from the last one printed: 40 of 52 maps
//   MonLife10: map taken RL 70 RT 0 ML 70 | ...                                        at the Guardian's fall and at a death: 50 of 52 maps
// Drops (owner's 11 logs of 28-30 Dec 2026, build 131, 94 cleared maps; for the timed runs, runs.js):
//   Loot: Kraken Circle (Rare, ilvl 84) from BOMonster_1, needs level 40, ...          a Magic or Rare item dropped (gear and idols), whether the loot
//     filter shows it or not. Per map the lines equal map_clear's own "loot_rares" on 94 of 94 maps and "loot_magic" on 85 (one less
//     on most of the rest), and they come live, so a map left without a clear counts too
//   GemDrop: gravebind for Mage (home; ...)                                            a gem dropped (map_clear "gems": the same on 84 of the 88 maps that name it)
//   Loot: Inscribed Quartz landed (quartz81), ...                                      a Quartz dropped
//   (map_clear's "runes" is not the runes found: 0 on maps where six went into the stash after; save.js counts them in the bag)
//   Loot: Rupture Sigil · Sigil of Dry Flasks landed (unique)                          a unique Sigil: no red (the bag's Sigils count holds it)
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
  if (body.startsWith('DeathKeep81: fell with ')) return { t, k: 'death' };
  if (!body.startsWith('Display: ')) return null;
  const d = body.slice(9);
  const tag = d.slice(0, d.indexOf(':'));
  if (tag.startsWith('UXQ ')) { // the tag carries a build number ("UXQ r60")
    const g = /^UXQ r\d+: Dragonling grabs (\w+):(\d+) gold - pickup_gold/.exec(d);
    return g && ID.test(g[1]) && g[1] !== 'gold' ? { t, k: 'grab', id: g[1], n: +g[2] } : null;
  }
  switch (tag) {
    case 'Zone': // the name can hold an apostrophe ('Jarl's Watch', owner's log of 25 Dec 2026: that map was missed)
      if ((m = /^Zone: SetZone '(.{1,60}?)' \((\w+)\)/.exec(d))) return { t, k: 'zone', name: m[1], kind: m[2] };
      return null;
    case 'Zone rift':
      if ((m = /rift level (\d+)/.exec(d))) return { t, k: 'rl', rl: +m[1] };
      return null;
    case 'InfRT124':
      if ((m = /^InfRT124: run-start kind riven, riven_tier (\d{1,6})\b/.exec(d))) return { t, k: 'rt', from: 'start', rt: +m[1] };
      return null;
    case 'PackHit121':
      if ((m = /^PackHit121: depth \d+ \(RL (\d{1,4}) RT (\d{1,6})\)/.exec(d))) return { t, k: 'rt', from: 'depth', rl: +m[1], rt: +m[2] };
      return null;
    case 'MonLife10':
      if ((m = /^MonLife10: map taken RL (\d{1,4}) RT (\d{1,6}) /.exec(d))) return { t, k: 'rt', from: 'taken', rl: +m[1], rt: +m[2] };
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
    case 'GemDrop':
      return /^GemDrop: \w+ for /.test(d) ? { t, k: 'drop', kind: 'gems' } : null;
    case 'Loot':
      if ((m = /^Loot: .{1,60}? \((Magic|Rare), ilvl \d+\) from /.exec(d))) return { t, k: 'drop', kind: m[1] === 'Rare' ? 'rare' : 'magic' };
      if (/^Loot: Inscribed Quartz landed \(/.test(d)) return { t, k: 'drop', kind: 'quartz' };
      if ((m = /^Loot: (.{1,60}?) \(Unique, ilvl \d+\)/.exec(d))) return { t, k: 'red', name: m[1], src: 'roll' };
      if ((m = /^Loot: (.{1,60}?) landed \((unique|jackpot|primal)\)/.exec(d))) return { t, k: 'red', name: m[1], src: 'land', maybe: m[2] !== 'unique' };
      return null;
    case 'TundraDesert95':
      if ((m = /-> (\d+) sure reds \[([^\]]{1,400})\]/.exec(d))) { const list = m[2].split(/\s*,\s*/).map(s => s.trim()).filter(s => s && s.length <= 60).slice(0, 12); return list.length ? { t, k: 'sure', list } : null; }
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
//   map time, gold (every save, about 11 s), reds, Red Shards, reclaim offers: live
//   everything the bag screen counts (materials, Echoes, Sigils, Core Sigils, Dwarven Dust): from the character save,
//     each time the game writes it (about every 11 s; save.js); from the log's pouch lines only while no save is read
//   kills: when the map is cleared (the game prints them only then); deaths: live (DeathKeep81, DeathXp98) and at the clear
//   xp: from the hero's xp TOTAL, never from adding up run lines (owner's run, 17 Dec 2026, level 84: the first map's
//     XpRun93 said +1,170,043 but the next map started 1,634,108 higher, so xp arrives after the clear line; the second
//     map's DeathXp98 said "lost 3,265,000" and XpRun93 "xp 0", but the total fell only 269,473, start 327,830,827 to
//     Saves73's 327,561,354). A map's xp = the next total the game prints (the next map's XpRun93 start, or a Saves73
//     line while in town) minus its own start; until then the run line's number stands in (shown as an estimate).
// A map left without a clear (died out, portal home) ends at the next map or the Rupture map screen, with no xp or kills.
'use strict';

const AFK_GAP = 300e3; // a gap between events longer than this (game closed, AFK) is not counted as played time
const LATE = 8e3;      // xp / clear lines up to this long after a map ended still belong to it
const SAVE_LATE = 15e3; // a save is written about every 11 s: what it gained just after a map ended was picked up in that map
const RED_SAME = 60e3;  // one red is named by up to three lines (rolled, landed, a Tundra's sure list): the same name from another kind of line within this long is the same red
const DEATH_SAME = 5e3; // one death can print two lines (DeathKeep81, DeathXp98)
// Items the game logs like a red that are none (owner's log, 25 Dec 2026: "Loot: Dwarven Fossil landed (unique)")
const NOT_RED = new Set(['Dwarven Fossil']);
// a unique Sigil lands like a red ("Loot: Rupture Sigil · Sigil of Dry Flasks landed (unique)", 30 Dec 2026); the bag's Sigils count holds it
const isSigil = name => name.startsWith('Rupture Sigil ');
const HISTORY_MAX = 300; // maps kept per session (the overlay shows the newest; a saved session keeps them all)

// For the timed runs (runs.js): goldTown = the part of gold that came in off the maps (sales, salvage); magic, rare, gems, quartz
// = drops by the log; farm = bag counts that rose on a map (Echoes also in town: salvage), so nothing bought or made in town;
// runes = runes picked up on maps (the bag's stacks); xpSave = what the save's own xp total moved, once xpSaved.
function newTotals() { return { goldTown: 0, magic: 0, rare: 0, gems: 0, quartz: 0, farm: {}, runes: {}, xpSave: 0, xpSaved: false, xp: 0, gold: 0, kills: 0, deaths: 0, reds: [], shards: 0, mats: {}, reclaim: 0, offers: 0, claims: 0, torments: 0, cores: 0, maps: 0, cleared: 0, mapMs: 0 }; }
function newMap(t, name, kind) { return Object.assign(newTotals(), { start: t, end: null, name, kind, rl: null, rt: null, rtGuess: false, tormented: null, oathStone: false, torment: null, cleared: false, seconds: null, xpKnown: false, xpFinal: false, xpStart: null, before: null, killsKnown: false, maps: 1 }); }

// One map as plain data (the history file, and the overlay's map history through view.js).
function mapRecord(m) {
  return {
    name: m.name, rl: m.rl, rt: m.rt, tormented: !!m.tormented, cleared: !!m.cleared, partial: !!m.partial,
    ms: m.cleared && m.seconds != null ? m.seconds * 1000 : m.mapMs, end: m.end,
    xp: m.xpKnown ? m.xp : null, xpEstimate: m.xpKnown && !m.xpFinal, gold: m.gold, kills: m.killsKnown ? m.kills : null, deaths: m.deaths,
    reds: m.reds.map(r => r.name), shards: m.shards, reclaim: m.reclaim, claims: m.claims, cores: m.cores,
    torment: m.torment ? { kills: m.torment.kills, secs: m.torment.secs, band: m.torment.band } : null, mats: Object.assign({}, m.mats),
  };
}

class Tracker {
  // barOf(id): the red's reclaim bar from the game data (names.js), for a log that never printed its target line
  // isRed(name) / redName(id): the game data's red names, to tell a red's "landed (jackpot)" line from an idol's or a rune's
  // shardsIn(id, points): how many Red Shards a "(shard)" gain on that red was
  constructor(opt = {}) {
    this.shardsIn = opt.shardsIn || (() => 1);
    this.barOf = opt.barOf || (() => null);
    this.isRed = opt.isRed || (() => false); this.redName = opt.redName || (() => null);
    this.held = null; this.heldHero = null; this.heldGold = null; this.heldXp = null; this.heldRunes = null; this.heldT = null; this.saveLive = false; this.recentReds = [];
    this.hero = null; this.level = null; this.xpTotal = null; this.goldLast = null; this.pend = {}; this.prov = {};
    this.reclaim = { id: null, pts: null, bar: null, pct: null, lastGain: null, offered: [], lastClaim: null };
    this.cur = null; this.prev = null;
    this.now = null;             // time of the newest event
    this.heroes = new Set();     // for the setup page only
    this.history = [];           // this session's finished maps, oldest first (owner, 17 Dec 2026: "history of previous maps")
    this.onEnd = null;           // (record) => void: a session ended (reset, another character); companion.js keeps it (history.js)
    this.resetSession(null);
  }
  resetSession(t) {
    if (this.onEnd && this.hasPlay()) this.onEnd(this.record(t));
    this.history = [];
    this.session = Object.assign(newTotals(), { start: t, activeMs: 0, clearPts: 0, clearN: 0, xpStart: this.xpTotal, xpNow: this.xpTotal });
    this.prev = null;
    if (this.cur) this.cur = Object.assign(newMap(t, this.cur.name, this.cur.kind), { rl: this.cur.rl, rt: this.cur.rt, rtGuess: this.cur.rtGuess, tormented: this.cur.tormented, partial: true });
  }
  // The map an end-of-map line belongs to: the current one, or the one that just ended.
  target(t) { return this.cur || (this.prev && this.prev.end != null && t - this.prev.end <= LATE ? this.prev : null); }
  endMap(t) {
    if (!this.cur) return;
    this.cur.end = t; this.cur.mapMs = Math.max(0, t - this.cur.start);
    this.session.maps++; this.session.mapMs += this.cur.mapMs;
    this.prev = this.cur; this.cur = null;
    this.history.push(this.prev); if (this.history.length > HISTORY_MAX) this.history.shift();
  }
  // Anything worth keeping: a map played (the one under way once past 30 s: a reset mid-map carries it into the new session), or something gained.
  hasPlay() {
    const s = this.session;
    return !!(s.maps || (this.cur && this.now - this.cur.start > 30e3) || s.reds.length || s.gold > 0 || s.shards || s.reclaim || Object.values(s.mats).some(n => n > 0));
  }
  // The session as plain data for the history file (history.js): numbers, game ids, the map names and red names the log
  // gave (view.js checks every one again before a page sees it). The map still being played goes in unfinished.
  record(t) {
    const s = this.session, sessXp = this.xpTotal != null && s.xpStart != null ? this.xpTotal - s.xpStart : null;
    const maps = this.history.concat(this.cur ? [Object.assign({}, this.cur, { end: t, mapMs: Math.max(0, (t || this.cur.start) - this.cur.start) })] : []);
    return {
      start: s.start, end: t != null ? t : this.now, activeMs: s.activeMs, level: this.level,
      maps: s.maps + (this.cur ? 1 : 0), cleared: s.cleared, xp: sessXp, gold: s.gold, kills: s.kills, deaths: s.deaths,
      reds: s.reds.map(r => r.name), shards: s.shards, reclaim: s.reclaim, claims: s.claims, torments: s.torments, cores: s.cores,
      mats: Object.assign({}, s.mats), list: maps.map(mapRecord),
    };
  }
  // A new xp total. A lower bound (start + a run line) never lowers a total the game printed later.
  total(x, atLeast) {
    if (atLeast && this.xpTotal != null && x < this.xpTotal) return;
    this.xpTotal = x; this.session.xpNow = x;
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
    if (m || id === 'echoes') this.session.farm[id] = (this.session.farm[id] || 0) + n;
  }
  // A red dropped. Lines of different kinds naming the same red within a minute are one drop; two lines of the same
  // kind are two copies.
  red(t, name, src) {
    this.recentReds = this.recentReds.filter(r => t - r.t <= RED_SAME);
    const same = this.recentReds.find(r => r.name === name && !r.src.has(src));
    if (same) { same.src.add(src); return; }
    this.recentReds.push({ name, t, src: new Set([src]) });
    const r = { name, t }, m = this.target(t); // a payout as the run ends (a Tundra's bank and leave) still belongs to that map
    this.session.reds.push(r); if (m) m.reds.push(r);
  }
  // What the hero holds, from the character save (save.js). Every count that rose since the last reading is a gain;
  // one that fell was spent (crafting, a sale) and takes nothing off. Another character's save starts again.
  // live false (the game is not being played: no log line for two minutes): the counts are taken, nothing is a gain.
  wallet(snap, live = true) {
    const t = snap.t;
    if (live && this.held && this.heldHero === snap.hero) {
      const m = this.cur || (this.prev && this.prev.end != null && t - this.prev.end <= SAVE_LATE ? this.prev : null);
      for (const id of Object.keys(snap.wallet)) {
        const d = snap.wallet[id] - (this.held[id] || 0);
        if (d > 0) { this.session.mats[id] = (this.session.mats[id] || 0) + d; if (m) m.mats[id] = (m.mats[id] || 0) + d; if (m || id === 'echoes') this.session.farm[id] = (this.session.farm[id] || 0) + d; }
      }
      // runes come and go between bag and stash in town, so only a stack that grew on a map is a find
      if (m && snap.runes && this.heldRunes) for (const id of Object.keys(snap.runes)) { const d = snap.runes[id] - (this.heldRunes[id] || 0); if (d > 0) this.session.runes[id] = (this.session.runes[id] || 0) + d; }
      if (snap.xp != null && this.heldXp != null) { this.session.xpSave += snap.xp - this.heldXp; this.session.xpSaved = true; } // down too: a death's cost
    }
    this.held = snap.wallet; this.heldHero = snap.hero; this.heldGold = snap.gold; this.heldXp = snap.xp != null ? snap.xp : null; this.heldRunes = snap.runes || null; this.heldT = t; this.saveLive = true;
  }
  gold(t, v, hero) {
    if (hero && this.hero && hero !== this.hero) { this.goldLast = v; return; } // another character: a new purse
    if (this.goldLast != null && v > this.goldLast) {
      this.add(t, 'gold', v - this.goldLast);
      if (!this.cur && !(this.prev && this.prev.end != null && t - this.prev.end <= SAVE_LATE)) this.session.goldTown += v - this.goldLast;
    }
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
        // The Riven Tier: the run's start line just before, else the last depth line, which the game prints again only
        // when the depth changes (a guess until this map's own line; the view holds it back for the first 30 s)
        if (this._rt && t - this._rt.t < 60e3) this.cur.rt = this._rt.rt;
        else if (this._depth && this._depth.rl === this.cur.rl) { this.cur.rt = this._depth.rt; this.cur.rtGuess = this.cur.rt > 0; }
        this._rt = null;
        break;
      case 'rt': {
        if (e.from === 'start') { this._rt = { rt: e.rt, t }; break; }
        if (e.from === 'depth') this._depth = { rl: e.rl, rt: e.rt };
        const m = e.from === 'taken' ? this.target(t) : this.cur;
        if (m && (m.rl == null || m.rl === e.rl)) { m.rt = e.rt; m.rtGuess = false; }
        break;
      }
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
          if (this.hero) { if (this.onEnd && this.hasPlay()) this.onEnd(this.record(t)); /* kept with its map and xp, before they are cleared */ const keep = this.onEnd; this.onEnd = null; this.cur = null; this.xpTotal = null; /* before the reset: the new session must not start from the other hero's XP total */ this.resetSession(t); this.reclaim = { id: null, pts: null, bar: null, pct: null, lastGain: null, offered: [], lastClaim: null }; this.onEnd = keep; }
          this.hero = e.hero; this.goldLast = null; this.xpTotal = null; this.pend = {}; this.prov = {};
        }
        this.level = e.level; this.gold(t, e.gold, e.hero);
        break;
      case 'pouch':
        if (e.id === 'gold') this.gold(t, e.to, null);
        else if (e.d > 0 && !this.saveLive) {
          // The pouch total is the truth, but it is written late (one line can hold minutes of pickups): what the pickup
          // lines below already counted since this material's last pouch line is taken off it (owner's logs, 17 Dec 2026:
          // ember 6891 after a pouch line, three "grabs ember:4", then "6891 -> 6927 (+36)").
          const had = this.pend[e.id] || 0; this.pend[e.id] = 0;
          if (e.d > had) this.addMat(t, e.id, e.d - had);
          this._pouch = { id: e.id, t };
        }
        break;
      // while the save is being read (wallet above) it counts every material, and the log's pickup lines would count them twice
      case 'mat': if (!this.saveLive) this.pickup(t, e.id, e.n, 'src'); break;   // MatSrc13: rare materials
      case 'grab': if (!this.saveLive) this.pickup(t, e.id, e.n, 'grab'); break; // the Dragonling's pickup line
      case 'level': this.level = e.level; break;
      case 'death': {
        if (this._death != null && t - this._death < DEATH_SAME) break;
        this._death = t;
        this.session.deaths++; if (this.cur) this.cur.deaths++; // its "lost N xp" is not what the total loses (see the top)
        break;
      }
      case 'drop': if (this.target(t)) this.add(t, e.kind, 1); break;
      case 'red': if (!NOT_RED.has(e.name) && !isSigil(e.name) && (!e.maybe || this.isRed(e.name))) this.red(t, e.name, e.src); break;
      case 'sure': for (const x of e.list) this.red(t, this.redName(x) || x, 'sure'); break;
      case 'shard': this.add(t, 'shards', 1); break;
      case 'rtarget':
        this.reclaim.id = e.id; this.reclaim.pts = e.pts; this.reclaim.bar = e.bar;
        this.reclaim.pct = e.bar ? 100 * e.pts / e.bar : null; this.reclaim.lastGain = null;
        break;
      case 'rgain': {
        const R = this.reclaim;
        if (e.src === 'shard') {
          this.add(t, 'shards', this.shardsIn(e.id, e.pts));
          // since Patch 125 a Shard pays its own red, not the target: another red's bar never replaces the one shown
          if (R.id !== e.id) { this.add(t, 'reclaim', e.pts); if (e.claimed) this.add(t, 'claims', 1); break; }
        }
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

module.exports = { Tracker, mapRecord };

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
  // Bag counts gamedata.json's material list lacks, by the game's own names (Game.locres build 88: BO_Gameplay_forge
  // Materials.<id>.Name, BOForge Suture93 / Scar93, BOCore "Core Sigil", BOCatacombChart "Dwarven Dust"; Oathshard as
  // the Forge recipe names it). echoes, sigils, core_sigils and dwarven_dust are save.js's own keys.
  const mats = Object.assign({ echoes: 'Echoes', forgeheart: 'Forgeheart', rivenstone: 'Rivenstone', oathshard: 'Oathshard', suture: 'Suture', scar: 'Scar',
    sigils: 'Sigils', core_sigils: 'Core Sigils', dwarven_dust: 'Dwarven Dust' }, gd.materials || {});
  // the bag screen's own order (owner's screenshot, 17 Dec 2026), then what it shows elsewhere
  const ORDER = ['echoes', 'ember', 'rune', 'oathsteel', 'whetstone', 'rivet', 'gloomsilver', 'oathcinder', 'forgeheart', 'oathshard', 'rivenstone', 'suture', 'scar',
    'core_ember', 'core_sigils', 'heartwood', 'sunstone', 'frost_iron', 'deepstone', 'bog_amber', 'sigils', 'dwarven_dust'];
  const matOrder = ORDER.filter(id => mats[id]).concat(Object.keys(mats).filter(id => !ORDER.includes(id)));
  const byName = {}; for (const [id, name] of Object.entries(uniq)) if (known.has(name)) byName[id] = name;
  return {
    red: id => uniq[id] || 'Unknown red',
    redByName: n => known.has(n) ? n : 'Undiscovered red',
    mats, matOrder,
    isRed: name => known.has(name),
    redName: id => byName[id] || null,
    mat: id => mats[id] || null,
    runeOrder: Object.values(gd.runes || {}).filter(r => r && r.Id && r.Name).sort((a, b) => a.Index - b.Index).map(r => r.Id.toLowerCase()),
    rune: id => { const r = Object.values(gd.runes || {}).find(x => x && String(x.Id).toLowerCase() === id); return r && r.Name ? r.Name + ' Rune' : null; },
    xpLevels: Array.isArray(gd.xpLevels) ? gd.xpLevels : null,
    reclaimRules: R.rules || null,
    redTier: id => (R.reds && R.reds[id] && R.reds[id].tier) || null,
    // a Red Shard is worth bar / set size, rounded up (0x58cb5b0): how many a "(shard)" gain was
    shardsIn: (id, pts) => { const r = R.reds && R.reds[id]; return r && r.bar && r.shards ? Math.max(1, Math.round(pts / Math.ceil(r.bar / r.shards))) : 1; },
    // RedSeek15's "bars 25000 / 62500 / 150000" by tier (Items/red_seek.json via GD.dropSources.reclaim)
    // since Patch 125 each red has its own bar
    barOf: id => { const own = R.reds && R.reds[id] && R.reds[id].bar; if (own) return own; const t = R.reds && R.reds[id] && R.reds[id].tier; return t && R.rules && R.rules.Bar ? R.rules.Bar[t - 1] || null : null; },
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

const { mapRecord } = require('./tracker');
const HOUR = 3600e3;
const WORDS = /^[\p{L}\p{N} '’:,.()&+\-]{1,48}$/u;
// plain words only: no run of 5+ digits (Steam ID, save ids), no path or address characters, no 32-hex ids
function safeText(s) {
  if (typeof s !== 'string') return null;
  s = s.trim();
  if (!WORDS.test(s) || /\d{5}/.test(s) || /[0-9a-f]{12}/i.test(s)) return null;
  return s;
}
const SRC = { clear: 'map clear', offer_red: 'red offered', offer_shard: 'Red Shard offered', offer_land: 'materials offered', offer_gold: 'gold offered', shard: 'Red Shard', seal: 'Riven Tier Seal' };
const per = (n, ms) => ms > 60e3 ? n * HOUR / ms : null;
const round = n => n == null || !Number.isFinite(n) ? null : Math.abs(n) >= 100 ? Math.round(n) : Math.round(n * 100) / 100;

// Every bag count that rose (materials, Echoes, Sigils ...), in the bag screen's order, minus the ones the player hid.
function mats(totals, N, S) {
  const out = [], hide = new Set(S.hideMats || []);
  for (const id of N.matOrder) { const n = totals.mats[id] || 0; if (n > 0 && !hide.has(id)) out.push({ name: N.mat(id), n }); }
  return out;
}
// The bag panel: what the hero holds now (the character save, save.js) and what the session added.
function bag(T, N, S) {
  if (!T.held) return null;
  const hide = new Set(S.hideMats || []), list = [];
  for (const id of N.matOrder) { const n = T.held[id]; if (n != null && !hide.has(id) && (n > 0 || T.session.mats[id])) list.push({ name: N.mat(id), n, gain: T.session.mats[id] || 0 }); }
  return { gold: T.heldGold, goldGain: T.session.gold, list };
}
function reds(list, N) { return list.map(r => N.redByName(r.name)); }
// Counts by game id -> [{ name, n }] in the bag screen's order, minus hidden ones (a history record's mats).
function matList(o, N, S) { return mats({ mats: o || {} }, N, S); }

// A map of the history (tracker.js mapRecord, or a saved session's map from history.js).
function recMap(r, N, S) {
  return {
    name: safeText(r.name) || 'Map', rl: r.rl, rt: r.rt || null, tormented: !!r.tormented, cleared: !!r.cleared, partial: !!r.partial, end: r.end,
    timeMs: r.ms, xp: r.xp, xpEstimate: !!r.xpEstimate, gold: r.gold, kills: r.kills, deaths: r.deaths,
    reds: (r.reds || []).map(n => N.redByName(n)), shards: r.shards, reclaim: r.reclaim, claims: r.claims, cores: r.cores,
    torment: r.torment ? { kills: r.torment.kills, timeMs: r.torment.secs != null ? r.torment.secs * 1000 : null, band: r.torment.band } : null,
    mats: matList(r.mats, N, S),
  };
}
// The past sessions (history.js), newest first: totals, the bag pickups and every map.
function sessions(list, N, S) {
  return clean(list.slice().reverse().map(r => ({
    start: r.start, end: r.end, timeMs: r.activeMs, level: r.level, maps: r.maps, cleared: r.cleared,
    xp: r.xp, xpPerHour: r.xp == null ? null : per(r.xp, r.activeMs), gold: r.gold, goldPerHour: per(r.gold || 0, r.activeMs),
    kills: r.kills, deaths: r.deaths, reds: (r.reds || []).map(n => N.redByName(n)), shards: r.shards, reclaim: r.reclaim, claims: r.claims,
    torments: r.torments, cores: r.cores, mats: matList(r.mats, N, S), list: (r.list || []).slice().reverse().map(m => recMap(m, N, S)),
  })));
}

// A timed run (runs.js record()): totals, the same per hour of time played, bag pickups, runes, reds and every map.
// `rows` holds [total, per hour] by a fixed key; the page has the labels.
function run(r, N, S) {
  const h = n => per(n, r.activeMs), done = r.list.filter(m => m.cleared), span = k => { const v = r.list.map(m => m[k]).filter(x => x > 0); return v.length ? [Math.min(...v), Math.max(...v)] : null; };
  const rows = {}; for (const k of ['xp', 'gold', 'goldTown', 'kills', 'deaths', 'magic', 'rare', 'gems', 'quartz', 'shards', 'reclaim', 'claims', 'torments', 'cores']) rows[k] = { n: r[k], h: h(r[k]) };
  const runes = N.runeOrder.filter(id => r.runes[id] > 0).map(id => ({ name: N.rune(id), n: r.runes[id] })), nRunes = Object.values(r.runes).reduce((a, n) => a + n, 0);
  rows.reds = { n: r.reds.length, h: h(r.reds.length) }; rows.cleared = { n: done.length, h: h(done.length) };
  if (r.saved) rows.runes = { n: nRunes, h: h(nRunes) }; // only the save knows them
  return {
    id: r.start, name: safeText(r.name), start: r.start, end: r.end, lengthMs: r.lengthMs, activeMs: r.activeMs, mapMs: r.mapMs, townMs: Math.max(0, r.activeMs - r.mapMs), early: !!r.early, saved: !!r.saved,
    maps: r.list.length, cleared: done.length, avgMapMs: done.length ? done.reduce((a, m) => a + (m.ms || 0), 0) / done.length : null,
    levelFrom: r.levelFrom, levelTo: r.levelTo, rl: span('rl'), rt: span('rt'), rows,
    mats: matList(r.mats, N, S).map(m => Object.assign(m, { h: h(m.n) })), runes, reds: r.reds.map(n => N.redByName(n)), list: r.list.slice().reverse().map(m => recMap(m, N, S)),
  };
}
// The run being timed: `state` is one of runs.js state()'s own words.
function runNow(R, N, S, clock) {
  const r = R.record(clock); if (!r) return null;
  return clean(Object.assign(run(r, N, S), { state: R.state(), onMap: R.onMap(), leftMs: Math.max(0, r.lengthMs - r.activeMs), overMs: Math.max(0, r.activeMs - r.lengthMs) }));
}
function runs(list, N, S) { return clean(list.slice().reverse().map(r => run(r, N, S))); }

const RT_WAIT = 30e3; // a Riven Tier taken over from the map before is held back this long: the map's own line comes by then (28.8 s at most, 25 Dec 2026)
function mapView(m, N, S, clock) {
  if (!m) return null;
  const live = m.end == null;
  const ms = live ? Math.max(0, clock - m.start) : (m.cleared && m.seconds != null ? m.seconds * 1000 : m.mapMs);
  return {
    name: safeText(m.name) || 'Map', rl: m.rl, rt: m.rtGuess && live && ms < RT_WAIT ? null : m.rt || null, tormented: m.tormented, torment: m.torment ? { kills: m.torment.kills, timeMs: m.torment.secs * 1000, band: m.torment.band } : null, cores: m.cores, cleared: !!m.cleared, live, partial: !!m.partial,
    timeMs: ms,
    xp: m.xpKnown ? m.xp : null, xpPerHour: m.xpKnown ? per(m.xp, ms) : null, xpEstimate: m.xpKnown && !m.xpFinal,
    gold: m.gold, goldPerHour: per(m.gold, ms),
    kills: m.killsKnown ? m.kills : null, killsPerHour: m.killsKnown ? per(m.kills, ms) : null,
    deaths: m.deaths,
    reds: reds(m.reds, N), shards: m.shards, reclaim: m.reclaim, offers: m.offers, claims: m.claims,
    mats: mats(m, N, S),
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
    mats: mats(s, N, S),
  };
  return clean({
    v: 1, clock, history: T.history.slice(-100).reverse().map(m => recMap(mapRecord(m), N, S)), hero: S.showHero ? safeText(T.hero) : null, level, reclaim,
    prev: mapView(T.prev, N, S, clock), cur: mapView(T.cur, N, S, clock), session, bag: bag(T, N, S),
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

module.exports = { build, sessions, runNow, runs, safeText, clean };

},
"save": function (module, exports, require, __dirname) {
// Lilshrimper Companion App: what the hero holds, read from the character save (owner, 17 Dec 2026: "track as much of
// the items on the bag screen as possible, not just crafting mats"). READ ONLY: the save is opened for reading and
// never written (the project's saves rule).
// The game writes the played character's save about every 11 s (the log's "Save: ... written (autosave)" line), and it
// holds every count the bag screen shows. Checked against the owner's bag screenshot, 17 Dec 2026 (Samurai, level 84):
// gold 1,682,188, Echoes 7.1K (the sum of RiftMap.ForgeEchoes: 7,135), Ember 7.8K (7,792) and the 18 other counts
// (RiftMap.ForgeMats: suture 200, scar 55, whetstone 383, rivet 501, heartwood 633, oathsteel 175, rune 201,
// frost_iron 412, bog_amber 371, sunstone 720, core_ember 12, oathcinder 13, deepstone 280, gloomsilver 64,
// rivenstone 1, forgeheart 1, oathshard 4; RiftMap.CoreSigils 32) all equal the save.
// The log names only some pickups (land materials picked up in maps mostly never), so the save is the better source;
// the tracker falls back to the log's pouch lines while no save can be read.
// 30 Dec 2026 (timed runs): Experience is the same total the log prints (290,727,783 in both), and the bag's rune stacks are
// items with a BaseID rune_<id> and a Count: what is picked up on a map lands there until it is stored in the stash.
// Only numbers and game ids leave this file: no name, no path, no save id (the hero is told apart by a hash of its id).
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const G = require('../gvas-rw');

const isCharSave = n => /^BO_(N2_)?Char_[A-Za-z0-9_\-]{1,80}\.sav$/.test(n) && !/_bak\.sav$/i.test(n);
const ID = /^[a-z0-9_]{1,40}$/;
const int = v => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null; };

// The character save written last: the one being played. Saves sit in one folder per Steam account.
function newest(dir) {
  let best = null;
  const dirs = [dir]; try { for (const d of fs.readdirSync(dir, { withFileTypes: true })) if (d.isDirectory()) dirs.push(path.join(dir, d.name)); } catch (e) { return null; }
  for (const d of dirs) {
    let names = []; try { names = fs.readdirSync(d).filter(isCharSave); } catch (e) { continue; }
    for (const n of names) { try { const f = path.join(d, n), st = fs.statSync(f); if (!best || st.mtimeMs > best.mtime) best = { file: f, mtime: st.mtimeMs, size: st.size }; } catch (e) { /* gone */ } }
  }
  return best;
}

// { hero: <opaque>, gold, xp, wallet: { <id>: count }, runes: { <id>: count } } or null when the file cannot be read (mid-write, a new layout).
function readWallet(buf) {
  try {
    const rec = G.get(G.parse(buf).props, 'Record'); if (!rec) return null;
    const P = rec.v.props, get = (props, k) => { const p = G.get(props, k); return p ? p.v : null; };
    const map = get(P, 'RiftMap'); if (!map) return null;
    const R = map.props, wallet = {};
    const pairs = k => { const m = get(R, k); return m && Array.isArray(m.pairs) ? m.pairs : []; };
    for (const [k, v] of pairs('ForgeMats')) { const n = int(v); if (typeof k === 'string' && ID.test(k) && n != null) wallet[k] = n; }
    const sum = k => pairs(k).reduce((a, [, v]) => a + (int(v) || 0), 0);
    wallet.echoes = sum('ForgeEchoes');       // the bag shows one Echoes number: every kind added up
    wallet.sigils = sum('Pouch');             // Oath Sigils in the sigil pouch
    const one = (id, k) => { const n = int(get(R, k)); if (n != null) wallet[id] = n; };
    one('core_sigils', 'CoreSigils'); one('dwarven_dust', 'DwarvenDust');
    const runes = {}, items = get(P, 'Items');
    for (const it of (items && items.items) || []) {
      const b = it && it.props && /^rune_([a-z]{1,20})$/i.exec(String(get(it.props, 'BaseID'))); if (!b) continue;
      const k = b[1].toLowerCase(); runes[k] = (runes[k] || 0) + (int(get(it.props, 'Count')) || 1);
    }
    const id = get(P, 'ID'), gold = int(get(P, 'gold')), xp = int(get(P, 'Experience'));
    return { hero: crypto.createHash('sha256').update(JSON.stringify(id || '')).digest('hex').slice(0, 12), gold, xp, wallet, runes };
  } catch (e) { return null; }
}

// Follows the newest character save: poll() gives a new reading when that file changed, else null.
class SaveWatch {
  constructor(dir) { this.dir = dir; this.seen = ''; this.ok = false; }
  poll() {
    const f = newest(this.dir); if (!f) { this.ok = false; return null; }
    const key = f.file + '|' + f.mtime + '|' + f.size; if (key === this.seen) return null;
    let buf; try { buf = fs.readFileSync(f.file); } catch (e) { return null; } // being written: next tick
    const w = readWallet(buf);
    if (!w) return null;                                                        // half-written: the key stays unseen, so it is read again
    this.seen = key; this.ok = true;
    return Object.assign(w, { t: f.mtime });
  }
}

module.exports = { SaveWatch, readWallet, newest };

},
"history": function (module, exports, require, __dirname) {
// Lilshrimper Companion App: past sessions (owner, 17 Dec 2026: "history of previous maps, each session's items on the
// bag"). A session ends with Reset session, another character, or the app closing; its record (tracker.js record():
// totals, bag pickups by game id, every map) is kept in a file in the app's own folder, newest last. The session being
// played is written there too every 30 s ("open"), so a crash or a pulled plug loses at most that; the next start files it.
// Only what the tracker counted goes in (numbers, game ids, the log's map and red names); view.js checks every string
// again before a page sees it, so a changed or damaged file cannot put anything else on stream.
'use strict';
const fs = require('fs');

const KEEP = 100; // sessions kept; the oldest go first
const num = v => typeof v === 'number' && Number.isFinite(v) ? v : null;
const str = v => typeof v === 'string' && v.length <= 80 ? v : null;
const ids = o => { const r = {}; if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (/^[a-z0-9_]{1,40}$/.test(k) && num(v) != null && v > 0) r[k] = v; return r; };
const names = a => Array.isArray(a) ? a.map(str).filter(Boolean).slice(0, 200) : [];
function cleanMap(m) {
  if (!m || typeof m !== 'object') return null;
  const t = m.torment && typeof m.torment === 'object' ? { kills: num(m.torment.kills), secs: num(m.torment.secs), band: num(m.torment.band) } : null;
  return { name: str(m.name), rl: num(m.rl), rt: num(m.rt), tormented: m.tormented === true, cleared: m.cleared === true, partial: m.partial === true, ms: num(m.ms), end: num(m.end),
    xp: num(m.xp), xpEstimate: m.xpEstimate === true, gold: num(m.gold), kills: num(m.kills), deaths: num(m.deaths), reds: names(m.reds), shards: num(m.shards),
    reclaim: num(m.reclaim), claims: num(m.claims), cores: num(m.cores), torment: t, mats: ids(m.mats) };
}
function cleanRecord(r) {
  if (!r || typeof r !== 'object' || num(r.start) == null) return null;
  const o = { list: Array.isArray(r.list) ? r.list.slice(-300).map(cleanMap).filter(Boolean) : [], reds: names(r.reds), mats: ids(r.mats) };
  for (const k of ['start', 'end', 'activeMs', 'level', 'maps', 'cleared', 'xp', 'gold', 'kills', 'deaths', 'shards', 'reclaim', 'claims', 'torments', 'cores']) o[k] = num(r[k]);
  return o;
}

class History {
  constructor(file) {
    this.file = file; this.sessions = []; this.open = null; this.error = false;
    try {
      const j = JSON.parse(fs.readFileSync(file, 'utf8'));
      this.sessions = (Array.isArray(j.sessions) ? j.sessions : []).map(cleanRecord).filter(Boolean).slice(-KEEP);
      const left = cleanRecord(j.open); // the app did not close cleanly: that session is filed now
      if (left) this.sessions.push(left);
    } catch (e) { /* first run, or a damaged file: start again */ }
    this.write();
  }
  write() {
    try { fs.writeFileSync(this.file, JSON.stringify({ v: 1, sessions: this.sessions, open: this.open })); this.error = false; } catch (e) { this.error = true; }
  }
  add(rec) { const r = cleanRecord(rec); if (!r) return; this.sessions.push(r); if (this.sessions.length > KEEP) this.sessions.splice(0, this.sessions.length - KEEP); this.write(); }
  setOpen(rec) { this.open = rec ? cleanRecord(rec) : null; this.write(); }
  clear() { this.sessions = []; this.write(); }
}

module.exports = { History, cleanRecord, cleanMap, num, ids, names };

},
"runs": function (module, exports, require, __dirname) {
// Lilshrimper Companion App: timed runs (owner, 30 Dec 2026: "can we make a timer for like 30 minute breakdown, 60 minute
// breakdown? Like people used to do manually for PoE"). The player starts a timer, plays, and gets what that stretch
// brought in; finished runs stay in a file in the app's own folder to compare one way of farming with another.
//
// Counting: nothing here reads the log or a save. The tracker's session totals only ever grow, so a run is the difference
// between the session at its start and at its end; a pause, a session reset or another character closes one stretch and
// opens the next (`seg`), and the closed ones are added up (`acc`).
// The clock follows the log's own times, not the wall clock of this program, so a replayed log gives the same run.
// Rules (shown on the Timer page, timer.html):
//   - a run ends between maps. Kills are printed only at the clear, so a map cut off by the bell would count its time and
//     not its kills: when the time is up on a map, that map still counts, and the rates use the real time played. "Stop
//     now" ends it at once; OVER_MAX ends a map nobody leaves.
//   - for the same reason a run started on a map waits until that map is left (`armed`).
//   - what is picked up is known when the game saves, so the first save after the end (or a pause) still counts (SETTLE) for XP, gold,
//     bag counts and runes; what the log prints at once (LIVE: drops, kills, reds ...) stands as it was at the end.
//   - game closed, crashed or the PC asleep: the game writes at least a line a minute (no gap over 45 s in 11 logs, 28-30 Dec
//     2026), so a silence over IDLE stops the clock at the last line; it goes on once the character is back in the game.
//   - another character: the clock and the counting stand still until the run's own character is back.
//   - the app closed: the run is paused where it stood; what happened meanwhile is not counted.
'use strict';
const fs = require('fs'), crypto = require('crypto');
const { mapRecord } = require('./tracker');
const { num, ids, names, cleanMap } = require('./history');

const KEEP = 100;         // finished runs kept; the oldest go first
const MAPS = 300;         // maps kept per run
const IDLE = 120e3;
const SETTLE = 15e3;      // the game saves about every 11 s while you play
const LAG = 3e3;          // a log line can be read this long after it was written (2.9 s at most, 17 Dec 2026)
const OVER_MAX = 1800e3;
const MIN = 60e3, MINUTES = [1, 600]; // a run's length in minutes
const COUNTS = ['gold', 'goldTown', 'kills', 'deaths', 'magic', 'rare', 'gems', 'quartz', 'shards', 'reclaim', 'claims', 'torments', 'cores'];
const LIVE = COUNTS.filter(k => k !== 'gold' && k !== 'goldTown').concat('reds');

// A run's name as the player typed it, cut to what view.js lets through: letters, digits and plain signs, no long number.
function cleanName(s) {
  if (typeof s !== 'string') return '';
  return s.replace(/[^\p{L}\p{N} '’:,.()&+\-]/gu, ' ').replace(/(\d{4})\d+/g, '$1').replace(/\s+/g, ' ').trim().slice(0, 48).trim();
}
const heroKey = T => T.hero ? crypto.createHash('sha256').update('run ' + T.hero).digest('hex').slice(0, 12) : null; // never the name itself

const none = () => Object.assign(Object.fromEntries(COUNTS.map(k => [k, 0])), { xp: 0, reds: [], mats: {}, runes: {} });
const sessXp = s => s.xpSaved ? s.xpSave : s.xpNow != null && s.xpStart != null ? s.xpNow - s.xpStart : 0;
// The session's totals now, to take a difference from later.
function take(s) {
  return Object.assign(Object.fromEntries(COUNTS.map(k => [k, s[k]])), { saved: s.xpSaved, xpSave: s.xpSave, xpLog: s.xpNow != null && s.xpStart != null ? s.xpNow - s.xpStart : 0, reds: s.reds.length, mats: Object.assign({}, s.farm), runes: Object.assign({}, s.runes) });
}
const minus = (a, b) => { const o = {}; for (const k of Object.keys(a)) if (a[k] - (b[k] || 0) > 0) o[k] = a[k] - (b[k] || 0); return o; };
const plus = (a, b) => { const o = Object.assign({}, a); for (const k of Object.keys(b)) o[k] = (o[k] || 0) + b[k]; return o; };
function gained(seg) {
  const s = seg.s, b = seg.base, o = none();
  for (const k of COUNTS) o[k] = s[k] - b[k];
  // the save's own total where a save was read (it moves about every 11 s, deaths included), else the log's (at a clear)
  o.xp = s.xpSaved ? s.xpSave - b.xpSave : take(s).xpLog - b.xpLog;
  o.reds = s.reds.slice(b.reds).map(r => r.name); o.mats = minus(s.farm, b.mats); o.runes = minus(s.runes, b.runes);
  return o;
}
function sum(a, b) {
  const o = none();
  for (const k of COUNTS.concat('xp')) o[k] = a[k] + b[k];
  o.reds = a.reds.concat(b.reds); o.mats = plus(a.mats, b.mats); o.runes = plus(a.runes, b.runes);
  return o;
}

// A run from the file: only known fields of the right kind come back (view.js checks every string again).
function cleanRun(r) {
  if (!r || typeof r !== 'object' || num(r.start) == null || num(r.activeMs) == null || r.activeMs < 0) return null;
  const o = { name: cleanName(r.name), early: r.early === true, saved: r.saved === true, reds: names(r.reds), mats: ids(r.mats), runes: ids(r.runes), list: Array.isArray(r.list) ? r.list.slice(-MAPS).map(cleanMap).filter(Boolean) : [] };
  for (const k of COUNTS.concat('xp', 'activeMs', 'mapMs', 'lengthMs')) o[k] = num(r[k]) || 0;
  for (const k of ['start', 'end', 'levelFrom', 'levelTo']) o[k] = num(r[k]);
  return o;
}

class Runs {
  constructor(T, file) {
    this.T = T; this.file = file; this.runs = []; this.run = null; this.seg = null; this.error = false;
    this.alive = null;     // time of the newest log line of any kind
    this.onWrite = null;   // () => void: a run was filed, renamed or removed
    this.onTimeUp = null;  // () => void: the time is up (the page plays its sound)
    let j = null; try { j = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { /* first run, or a damaged file: start again */ }
    if (j && Array.isArray(j.runs)) this.runs = j.runs.map(cleanRun).filter(Boolean).slice(-KEEP);
    const o = j && j.open && cleanRun(j.open);
    if (o) {
      const acc = none(); for (const k of COUNTS.concat('xp', 'reds', 'mats', 'runes')) acc[k] = o[k];
      this.run = { status: 'paused', why: 'app', name: o.name, lengthMs: o.lengthMs, start: o.start, end: o.end, activeMs: o.activeMs, mapMs: o.mapMs, last: o.end, over: null, away: false, other: false,
        hero: typeof j.open.hero === 'string' && /^[0-9a-f]{12}$/.test(j.open.hero) ? j.open.hero : null, levelFrom: o.levelFrom, levelTo: o.levelTo, saved: o.saved, acc, maps: o.list, tail: null };
      if (j.open.ending === true) this.file_(j.open.early === true); // it had ended and only waited for the last save
    }
  }

  // ---------- the player's buttons ----------
  start(minutes, name, now) {
    minutes = Math.round(+minutes); if (this.run || !(minutes >= MINUTES[0] && minutes <= MINUTES[1])) return false;
    this.run = { status: 'armed', why: null, name: cleanName(name), lengthMs: minutes * MIN, start: now, end: null, activeMs: 0, mapMs: 0, last: now, over: null, away: false, other: false, hero: null, levelFrom: null, levelTo: null, saved: false, acc: none(), maps: [], tail: null };
    if (!this.T.cur || this.silent(now)) this.begin(now); // a game that is not running is on no map
    this.write(); return true;
  }
  begin(now) { const r = this.run; r.status = 'running'; r.start = r.last = now; r.away = this.silent(now); this.sync(now); }
  silent(now) { return this.alive == null || now - this.alive > IDLE; }
  pause(now) {
    const r = this.run; if (!r || r.status !== 'running') return false;
    this.advance(now); if (r.status !== 'running') return true; // the time was up just now
    r.status = 'paused'; r.why = 'you'; r.end = r.last; r.tail = { t: now, by: now + SETTLE, had: this.seg && gained(this.seg) }; this.write(); return true;
  }
  resume(now) {
    const r = this.run; if (!r || r.status !== 'paused') return false;
    this.close(); r.status = 'running'; r.why = null; r.end = null; r.tail = null; r.last = now; r.away = this.silent(now);
    this.sync(now); this.write(); return true;
  }
  // Ends the run: on a map only after it, unless `atOnce`.
  stop(now, atOnce) {
    const r = this.run; if (!r || r.status === 'ending') return false;
    if (r.status === 'armed') { this.run = null; this.write(); return true; }
    if (r.status === 'paused') { r.why = null; this.finish(r.end != null ? r.end : now, now); this.write(); return true; }
    this.advance(now); if (r.status !== 'running') return true;
    if (this.onMap() && !atOnce) { if (!r.over) { r.over = 'stop'; r.overAt = r.activeMs; } } else this.finish(now, now);
    this.write(); return true;
  }
  rename(id, name) { const r = id == null ? this.run : this.runs.find(x => x.start === id); if (!r) return false; r.name = cleanName(name); this.write(); return true; }
  remove(id) { const n = this.runs.length; this.runs = this.runs.filter(x => x.start !== id); this.write(); return this.runs.length < n; }

  // ---------- following the game ----------
  onMap() { const r = this.run; return !!this.T.cur && !(r && (r.away || r.other)); }
  // Every log line's time, before the line is read: the game is alive, and the clock moves up to here.
  line(t) {
    const r = this.run;
    if (r && r.status === 'running' && !r.away && this.silent(t) && this.alive != null) { this.advance(this.alive); r.away = true; }
    if (this.alive == null || t > this.alive) this.alive = t;
    this.advance(t);
  }
  // A new log file: the game was started again. The clock waits until the character is in the world.
  launched() { const r = this.run; if (r && r.status === 'running') { if (this.alive != null) this.advance(this.alive); r.away = true; } }
  // After the tracker took an event.
  after(e) {
    const r = this.run; if (!r) return;
    if (r.away && (e.k === 'save' || e.k === 'zone' || e.k === 'travel')) { r.away = false; r.last = e.t; }
    if (r.status === 'armed') { if (!this.T.cur) this.begin(e.t); return; }
    this.sync(e.t);
    if (r.status === 'running' && r.over && !r.other && !r.away && !this.T.cur) this.finish(e.t, e.t); // the map that was still to count is over
    this.settle(e.t);
  }
  // Once a second: silence, the bell, and the last save of a run that ended.
  tick(now) {
    const r = this.run; if (!r) return;
    this.sync(now);
    if (r.status === 'running') {
      if (this.silent(now)) { if (!r.away) { if (this.alive != null) this.advance(this.alive); r.away = true; } } else this.advance(now - LAG);
    }
    this.settle(now);
  }
  // The clock up to t. T.cur is what it was since the last event, so the whole step is on a map or off it.
  advance(t) {
    const r = this.run; if (!r || r.status !== 'running') return;
    if (r.away || r.other) { if (t > r.last) r.last = t; return; }
    let dt = t - r.last; if (!(dt > 0)) return;
    const onMap = !!this.T.cur;
    if (!r.over && r.activeMs + dt >= r.lengthMs) {
      if (onMap) { r.over = 'time'; r.overAt = r.lengthMs; } else dt = r.lengthMs - r.activeMs;
      if (!onMap) { r.last += dt; r.activeMs += dt; this.finish(r.last, t); }
      if (this.onTimeUp) this.onTimeUp();
      if (!onMap) return;
    }
    if (r.over && r.activeMs + dt >= r.overAt + OVER_MAX) { dt = Math.max(0, r.overAt + OVER_MAX - r.activeMs); r.last += dt; r.activeMs += dt; r.mapMs += onMap ? dt : 0; this.finish(r.last, t); return; }
    r.last += dt; r.activeMs += dt; if (onMap) r.mapMs += dt;
  }
  // Keeps the counted stretch on the tracker's session of the right character.
  sync(t) {
    const r = this.run, T = this.T; if (!r || r.status === 'armed') return;
    if (this.seg && this.seg.s !== T.session) { // Reset session, or another character: the old totals are final
      this.close();
      r.maps = r.maps.filter(m => !live(m) || m.end != null); // the map under way goes on as a new one
    }
    const key = heroKey(T); if (!r.hero) r.hero = key;
    const other = !!key && key !== r.hero;
    if (r.other && !other) r.last = Math.max(r.last, t);
    r.other = other;
    if (other || (r.status !== 'running' && !(r.tail && this.seg))) return;
    if (!this.seg) this.seg = { s: T.session, base: take(T.session) };
    if (T.saveLive) r.saved = true; // else runes are unknown and materials only what the log names
    if (T.level) { if (r.levelFrom == null) r.levelFrom = T.level; r.levelTo = T.level; }
    if (r.status === 'running' && T.cur && r.maps[r.maps.length - 1] !== T.cur) {
      const last = r.maps[r.maps.length - 1]; // the app was started again on the same map: its earlier part is not a second one
      if (last && !live(last) && T.cur.partial && !last.cleared && last.partial && last.name === T.cur.name && last.rl === T.cur.rl) r.maps.pop();
      r.maps.push(T.cur); if (r.maps.length > MAPS) r.maps.shift();
    }
  }
  // The open stretch's gains; after an end or a pause, what the log prints at once stays as it was then.
  got() {
    const g = gained(this.seg), had = this.run.tail && this.run.tail.had; if (had) for (const k of LIVE) g[k] = had[k];
    return g;
  }
  close() { if (this.seg) { this.run.acc = sum(this.run.acc, this.got()); this.seg = null; } }
  finish(end, now) {
    const r = this.run;
    r.early = r.activeMs < r.lengthMs; r.end = end; r.status = 'ending';
    if (!r.tail) r.tail = { t: end, by: now + SETTLE, had: this.seg && gained(this.seg) };
    if (!this.seg) this.file_(r.early);
  }
  // The stretch of a paused or ended run closes with the first save written after it (or without one, after SETTLE).
  settle(now) {
    const r = this.run; if (!r || !r.tail) return;
    if (this.seg && !(this.T.saveLive && this.T.heldT >= r.tail.t) && now < r.tail.by) return;
    this.close(); r.tail = null;
    if (r.status === 'ending') this.file_(r.early); else this.write();
  }
  file_(early) {
    const rec = cleanRun(Object.assign(this.record(), { early }));
    this.run = null; this.seg = null;
    if (rec) { this.runs.push(rec); if (this.runs.length > KEEP) this.runs.splice(0, this.runs.length - KEEP); }
    this.write();
  }

  // ---------- as plain data ----------
  // The run so far (or as it ended). now: the clock shown runs on between two log lines.
  record(now) {
    const r = this.run; if (!r) return null;
    const ahead = now != null && r.status === 'running' && !r.away && !r.other ? Math.max(0, Math.min(now - r.last, IDLE)) : 0, onMap = !!this.T.cur;
    const list = r.maps.map(m => live(m) ? Object.assign(mapRecord(m.end == null ? Object.assign({}, m, { mapMs: Math.max(0, r.last + ahead - m.start) }) : m), m.end == null ? { partial: true } : {}) : m);
    return Object.assign(this.seg ? sum(r.acc, this.got()) : sum(r.acc, none()), {
      name: r.name, start: r.start, end: r.end != null ? r.end : r.last, lengthMs: r.lengthMs, activeMs: r.activeMs + ahead, mapMs: r.mapMs + (onMap ? ahead : 0),
      levelFrom: r.levelFrom, levelTo: r.levelTo, early: !!r.early, saved: r.saved, list,
    });
  }
  // running, on a map past the bell, waiting ...: what the page says about the run (fixed words, view.js)
  state() {
    const r = this.run; if (!r) return null;
    if (r.status === 'running') return r.away ? 'away' : r.other ? 'other' : r.over ? 'over' : 'running';
    return r.status === 'paused' && r.why === 'app' ? 'closed' : r.status;
  }
  write(quiet) {
    const r = this.run, open = r && r.status !== 'armed' ? Object.assign(this.record(), { hero: r.hero, ending: r.status === 'ending' }) : null;
    try { fs.writeFileSync(this.file, JSON.stringify({ v: 1, runs: this.runs, open })); this.error = false; } catch (e) { this.error = true; }
    if (!quiet && this.onWrite) this.onWrite();
  }
}
const live = m => typeof m.start === 'number'; // a map object of the tracker (mapRecord's plain data has no start)

module.exports = { Runs, cleanRun, cleanName, heroKey };

},
"gvas-rw": function (module, exports, require, __dirname) {
// Lossless reader/writer for Broken Oath's GVAS saves (UE 5.4+ layout, complete type names).
// Unlike src/gvas.js (a lighter, read-only parser for the page), this keeps every byte, so a save can be
// rebuilt exactly. Used only by tools/offline-clone.js, and only on offline characters.
'use strict';

// Fixed-size structs stored as raw bytes (kept as hex).
const NATIVE_SIZE = { Guid: 16, DateTime: 8, Timespan: 8, Vector: 24, Rotator: 24, Vector2D: 16, IntPoint: 8, LinearColor: 16, Color: 4, Quat: 32 };

class Reader {
  constructor(buf) { this.b = buf; this.o = 0; }
  u8() { return this.b[this.o++]; }
  i32() { const x = this.b.readInt32LE(this.o); this.o += 4; return x; }
  bytes(n) { const x = this.b.subarray(this.o, this.o + n); this.o += n; return Buffer.from(x); }
  str() {
    const n = this.i32();
    if (n === 0) return '';
    if (n > 0) { const s = this.b.toString('latin1', this.o, this.o + n - 1); this.o += n; return s; }
    const s = this.b.toString('utf16le', this.o, this.o + (-n - 1) * 2); this.o += -n * 2; return s;
  }
}

class Writer {
  constructor() { this.parts = []; }
  buf(b) { this.parts.push(Buffer.from(b)); }
  u8(x) { this.buf([x & 255]); }
  i32(x) { const b = Buffer.alloc(4); b.writeInt32LE(x); this.buf(b); }
  str(s) {
    if (s === '') return this.i32(0);
    // One byte a character only for plain ASCII, as the game writes: "·" (0xB7) in a Catacombs zone name comes as UTF-16
    // (the game's own BO_Account_bak.sav, 5 Dec 2026; with \xff here both writers lost 71 bytes rebuilding it).
    if (/^[\x00-\x7f]*$/.test(s)) { this.i32(s.length + 1); this.buf(Buffer.concat([Buffer.from(s, 'latin1'), Buffer.from([0])])); }
    else { this.i32(-(s.length + 1)); this.buf(Buffer.concat([Buffer.from(s, 'utf16le'), Buffer.alloc(2)])); }
  }
  done() { return Buffer.concat(this.parts); }
}

function readTypeName(r) {
  const name = r.str(); const n = r.i32(); const params = [];
  for (let i = 0; i < n; i++) params.push(readTypeName(r));
  return { name, params };
}
function writeTypeName(w, t) { w.str(t.name); w.i32(t.params.length); for (const p of t.params) writeTypeName(w, p); }

const isEnumByte = t => t.params.length && t.params[0].name !== 'None';

// A tagged property list is an array of { name, type, flags, idx, guid, ext, v }.
function readTagged(r) {
  const props = [];
  for (;;) {
    const name = r.str();
    if (name === 'None') break;
    if (name === '') throw new Error('empty property name @' + r.o);
    const type = readTypeName(r);
    const size = r.i32();
    const flags = r.u8();
    const p = { name, type, flags };
    if (flags & 0x01) p.idx = r.i32();
    if (flags & 0x02) p.guid = r.bytes(16).toString('hex');
    if (flags & 0x04) { const ext = r.u8(); p.ext = [ext]; if (ext & 0x02) p.ext.push(r.u8(), r.u8()); }
    const start = r.o;
    if (type.name === 'BoolProperty') p.v = !!(flags & 0x10);
    else p.v = readValue(r, type, size);
    if (r.o !== start + size) throw new Error('size mismatch in ' + name + ' (' + type.name + '): read ' + (r.o - start) + ' of ' + size);
    props.push(p);
  }
  return props;
}

function writeTagged(w, props) {
  for (const p of props) {
    w.str(p.name); writeTypeName(w, p.type);
    let body = Buffer.alloc(0), flags = p.flags & ~0x10;
    if (p.type.name === 'BoolProperty') { if (p.v) flags |= 0x10; }
    else { const vw = new Writer(); writeValue(vw, p.type, p.v); body = vw.done(); }
    w.i32(body.length); w.u8(flags);
    if (flags & 0x01) w.i32(p.idx);
    if (flags & 0x02) w.buf(Buffer.from(p.guid, 'hex'));
    if (flags & 0x04) w.buf(p.ext);
    w.buf(body);
  }
  w.str('None');
}

function readValue(r, t, size) {
  switch (t.name) {
    case 'IntProperty': return r.i32();
    case 'UInt32Property': { const x = r.b.readUInt32LE(r.o); r.o += 4; return x; }
    case 'Int64Property': { const x = r.b.readBigInt64LE(r.o); r.o += 8; return x; }
    case 'UInt64Property': { const x = r.b.readBigUInt64LE(r.o); r.o += 8; return x; }
    case 'Int16Property': { const x = r.b.readInt16LE(r.o); r.o += 2; return x; }
    case 'UInt16Property': { const x = r.b.readUInt16LE(r.o); r.o += 2; return x; }
    case 'Int8Property': { const x = r.b.readInt8(r.o); r.o += 1; return x; }
    case 'FloatProperty': { const x = r.b.readFloatLE(r.o); r.o += 4; return x; }
    case 'DoubleProperty': { const x = r.b.readDoubleLE(r.o); r.o += 8; return x; }
    case 'BoolProperty': return r.u8();
    case 'StrProperty': case 'NameProperty': case 'EnumProperty':
    case 'ObjectProperty': case 'ClassProperty': case 'SoftObjectProperty': case 'SoftClassProperty': return r.str();
    case 'ByteProperty': return isEnumByte(t) ? r.str() : r.u8();
    case 'StructProperty': {
      const sn = t.params[0] ? t.params[0].name : '';
      if (NATIVE_SIZE[sn]) return { hex: r.bytes(NATIVE_SIZE[sn]).toString('hex') };
      return { props: readTagged(r) };
    }
    case 'ArrayProperty': {
      const n = r.i32(); const inner = t.params[0];
      if (inner.name === 'ByteProperty' && !isEnumByte(inner)) return { raw: r.bytes(n).toString('hex') };
      const items = []; for (let i = 0; i < n; i++) items.push(readValue(r, inner, -1));
      return { items };
    }
    case 'SetProperty': {
      const rem = []; let n = r.i32(); for (let i = 0; i < n; i++) rem.push(readValue(r, t.params[0], -1));
      const items = []; n = r.i32(); for (let i = 0; i < n; i++) items.push(readValue(r, t.params[0], -1));
      return { rem, items };
    }
    case 'MapProperty': {
      const rem = []; let n = r.i32(); for (let i = 0; i < n; i++) rem.push(readValue(r, t.params[0], -1));
      const pairs = []; n = r.i32();
      for (let i = 0; i < n; i++) { const k = readValue(r, t.params[0], -1); pairs.push([k, readValue(r, t.params[1], -1)]); }
      return { rem, pairs };
    }
    default:
      if (size < 0) throw new Error('cannot read ' + t.name + ' inside a container');
      return { raw: r.bytes(size).toString('hex') };
  }
}

function writeValue(w, t, v) {
  const num = (fn, n) => { const b = Buffer.alloc(n); b[fn](v); w.buf(b); };
  switch (t.name) {
    case 'IntProperty': return w.i32(v);
    case 'UInt32Property': return num('writeUInt32LE', 4);
    case 'Int64Property': return num('writeBigInt64LE', 8);
    case 'UInt64Property': return num('writeBigUInt64LE', 8);
    case 'Int16Property': return num('writeInt16LE', 2);
    case 'UInt16Property': return num('writeUInt16LE', 2);
    case 'Int8Property': return num('writeInt8', 1);
    case 'FloatProperty': return num('writeFloatLE', 4);
    case 'DoubleProperty': return num('writeDoubleLE', 8);
    case 'BoolProperty': return w.u8(v ? 1 : 0);
    case 'StrProperty': case 'NameProperty': case 'EnumProperty':
    case 'ObjectProperty': case 'ClassProperty': case 'SoftObjectProperty': case 'SoftClassProperty': return w.str(v);
    case 'ByteProperty': return isEnumByte(t) ? w.str(v) : w.u8(v);
    case 'StructProperty':
      if (v.hex != null) return w.buf(Buffer.from(v.hex, 'hex'));
      return writeTagged(w, v.props);
    case 'ArrayProperty': {
      if (v.raw != null) { const b = Buffer.from(v.raw, 'hex'); w.i32(b.length); return w.buf(b); }
      w.i32(v.items.length); for (const x of v.items) writeValue(w, t.params[0], x); return;
    }
    case 'SetProperty':
      w.i32(v.rem.length); for (const x of v.rem) writeValue(w, t.params[0], x);
      w.i32(v.items.length); for (const x of v.items) writeValue(w, t.params[0], x); return;
    case 'MapProperty':
      w.i32(v.rem.length); for (const x of v.rem) writeValue(w, t.params[0], x);
      w.i32(v.pairs.length); for (const [k, x] of v.pairs) { writeValue(w, t.params[0], k); writeValue(w, t.params[1], x); } return;
    default: return w.buf(Buffer.from(v.raw, 'hex'));
  }
}

// The header is kept as raw bytes; props start after the class name (and the newer header-flags byte).
function parse(buf) {
  if (buf.toString('latin1', 0, 4) !== 'GVAS') throw new Error('Not a GVAS save file');
  const r = new Reader(buf); r.o = 4;
  const saveVer = r.i32(); r.i32(); const ue5 = saveVer >= 3 ? r.i32() : 0;
  r.o += 2 + 2 + 2 + 4; r.str();
  r.i32(); const cv = r.i32(); r.o += cv * 20;
  r.str();
  const peek = buf.readInt32LE(r.o);
  if (peek <= 0 || peek > 256) r.o += 1;
  if (ue5 < 1012) throw new Error('pre-5.4 property layout, not supported');
  const header = Buffer.from(buf.subarray(0, r.o));
  const props = readTagged(r);
  const tail = Buffer.from(buf.subarray(r.o));
  return { header, props, tail };
}

// Broken Oath ends each save with a footer: "BOCK", u32 length of everything before the footer, u32 CRC32
// (zlib) of those bytes. Found 5 Nov 2026 by matching all 24 saves in SaveGames; the writer recomputes it.
const FOOTER = Buffer.from('BOCK', 'latin1');
function serialize(save) {
  const w = new Writer(); w.buf(save.header); writeTagged(w, save.props);
  const tail = save.tail;
  if (tail.length >= 12 && tail.subarray(tail.length - 12, tail.length - 8).equals(FOOTER)) {
    w.buf(tail.subarray(0, tail.length - 12));
    const body = w.done();
    const foot = Buffer.alloc(12); FOOTER.copy(foot, 0);
    foot.writeUInt32LE(body.length, 4); foot.writeUInt32LE(require('zlib').crc32(body) >>> 0, 8);
    return Buffer.concat([body, foot]);
  }
  w.buf(tail); return w.done();
}

// Helpers for tagged lists.
const get = (props, name) => props.find(p => p.name === name);
function plain(t, v) { // value -> plain JS (for reading)
  if (t.name === 'StructProperty') return v.hex != null ? v.hex : toPlain(v.props);
  if (t.name === 'ArrayProperty') return v.raw != null ? v.raw : v.items.map(x => plain(t.params[0], x));
  if (t.name === 'SetProperty') return v.items.map(x => plain(t.params[0], x));
  if (t.name === 'MapProperty') return Object.fromEntries(v.pairs.map(([k, x]) => [plain(t.params[0], k), plain(t.params[1], x)]));
  return v;
}
function toPlain(props) { const o = {}; for (const p of props) o[p.name + (p.idx ? '[' + p.idx + ']' : '')] = plain(p.type, p.v); return o; }

module.exports = { parse, serialize, get, toPlain };

}
};
const __done = {};
function __req(id) {
  if (id[0] !== '.') return require(id);
  const k = id.replace(/^.*\//, '').replace(/\.js$/, '');
  if (!__mods[k] || (/^\.\.\//.test(id) && id !== '../gvas-rw')) throw new Error('not in the packed app: ' + id);
  if (!__done[k]) { const m = __done[k] = { exports: {} }; __mods[k](m, m.exports, __req, __BOC_ENV.dataDir); }
  return __done[k].exports;
}
__req('./companion');
