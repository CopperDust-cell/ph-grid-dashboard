/* Brownouts near you: outage notices by town, read live from Beacon's Open Data API when a visitor picks an area.
   Nothing from the notices is saved in this repository. Needs app.js; it must run before explore.js and friendly.js.

   The layout, colours, labels and map rules are adapted from Beacon, https://github.com/jmrec/beacon
   Copyright (c) 2026 Juan Miguel Recondo. Used under the MIT License: see licenses/beacon.txt */
const brownout = (() => {
const board = document.querySelector('#g-plants'); if (!board) return null;
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const button = (text, fn, cls = '') => { const b = make('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
const HOME = 'https://beacon.jmrecondo.com', SHAPES = 'https://raw.githubusercontent.com/faeldon/philippines-json-maps/c723de5be61a2445cb1494d4f8c00ec211a30601/latest/topojson/municities/lowres/bgysubmuns-municity-';
const FRESH = 5 * 6e4, RANGES = [['today', 'Today'], ['this_week', 'This week'], ['last_week', 'Last week']];
const STATE = {ongoing: ['Ongoing', 'red'], scheduled: ['Scheduled', 'blue'], restored: ['Restored', 'green'], completed: ['Completed', 'green'], cancelled: ['Cancelled', 'grey']};
const RED = ['#f87171', '#ef4444', '#dc2626', '#b91c1c'], BLUE = ['#60a5fa', '#3b82f6', '#2563eb', '#0b4fd9'], GREEN = '#22c55e';
const WAIT = '#334155', NONE = '#64748b', AWAY = '#1e293b', COUNT = (n) => n >= 6 ? '#f87171' : n >= 3 ? '#fb923c' : n ? '#fbbf24' : NONE;
const B = {sel: null, range: 'this_week', tab: 'map', town: null, show: 'all', busy: 0, left: 0, failed: []};
let towns = [], utils = [], regions = {}, byCode = new Map(), ready = null;
const got = new Map(), asked = new Map(); // utility and range: what Beacon answered, and requests still on their way

// ---- the section, first on the board
const grp = make('details', 'grp'), sum = make('summary'), head = make('h2', '', 'Brownouts near you'), fil = make('span', 'fil', 'Mga brownout sa inyong lugar'), say = make('span', 'grp-say', 'Outage notices by town and utility, from Beacon. Pick your area to check it.');
const inner = make('div', 'grp-in one'), box = make('section', 'pg-card bo'); grp.id = 'g-brownout'; box.id = 'brownout'; fil.lang = 'fil'; head.append(fil); sum.append(head, say); inner.append(box); grp.append(sum, inner); board.before(grp);
const bar = make('div', 'bo-bar'), pickL = make('label', '', 'Area'), pick = make('select'), rangeBox = make('div', 'bo-seg'), tabs = make('div', 'bo-tabs'), body = make('div', 'bo-body'), live = make('p', 'bo-live'), foot = make('p', 'bo-foot');
pick.id = 'bo-pick'; pickL.htmlFor = 'bo-pick'; rangeBox.setAttribute('role', 'group'); rangeBox.setAttribute('aria-label', 'Dates'); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Brownout views'); live.setAttribute('role', 'status');
const again = button('Check again', () => { wanted().forEach((u) => got.delete(key(u))); load(); }, 'bo-again'), field = make('div', 'bo-field'); field.append(pickL, pick); bar.append(field, rangeBox, again);
RANGES.forEach(([id, text]) => { const b = button(text, () => { B.range = id; B.town = null; load(); }); b.dataset.range = id; rangeBox.append(b); });
const TABS = [['map', 'Map'], ['list', 'Outages'], ['summary', 'Summary'], ['beacon', 'National']];
TABS.forEach(([id, text]) => { const b = button(text, () => { B.tab = id; draw(); }); b.dataset.tab = id; tabs.append(b); });
const link = (text, href) => { const a = make('a', '', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };
foot.append('Notices come from ', link('Beacon', HOME + '/map?scope=national&range=all'), ' by Juan Miguel Recondo, which reads ', link('brownoutba.com', 'https://brownoutba.com/'), ' and BENECO. Unofficial. They may be late, incomplete or wrong, so check your utility’s own page before you rely on them. An area with no notice can still have a brownout.');
box.append(bar, tabs, live, body, foot);

const src = document.querySelector('#official .wl-src'); if (src) { const d = make('div'), ul = make('ul'); [['Beacon, outage notices and design (MIT)', 'https://github.com/jmrec/beacon'], ['brownoutba.com', 'https://brownoutba.com/'], ['Town and barangay shapes, from NAMRIA, PSA and OCHA (CC BY-IGO)', 'https://github.com/faeldon/philippines-json-maps']].forEach(([t, h]) => { const li = make('li'); li.append(link(t, h)); ul.append(li); }); d.append(make('h3', '', 'Brownouts'), ul); src.append(d); }

// ---- reading Beacon: only the utilities of the picked area, a few at a time, kept for five minutes
const key = (u) => u.id + ' ' + B.range, now = () => Date.now(), code10 = (c) => { c = String(c || ''); return c.startsWith('19066') ? '09066' + c.slice(5) : /^13806\d{2}/.test(c) && c.endsWith('000') ? '1380600000' : c; }, townOf = (c) => { c = String(c || ''); return c.startsWith('13806') ? '1380600000' : code10(c.slice(0, 7) + '000'); };
const text = (v, n = 400) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '', time = (v) => { const t = Date.parse(v); return isFinite(t) ? t : null; };
function read(u, data) {
  const list = (data.advisories || []).filter((a) => a && a.status && STATE[a.status.state]).map((a) => ({key: a.kind + a.id, u, kind: a.kind, state: a.status.state, area: text(a.area) || text(a.feeder) || 'Area not stated', feeder: text(a.feeder, 60), why: text(a.purpose, 200), from: time(a.startsAt), to: time(a.endsAt), homes: Number.isFinite(a.consumers) ? a.consumers : null, towns: new Map(), how: ''}));
  const by = new Map(list.map((o) => [o.key, o]));
  (data.resolvedAreas || []).forEach((r) => {
    const o = by.get(r.kind + r.outageId); if (!o) return; o.how = r.placedBy; o.lost = (r.unresolved || []).length;
    (r.municipalities || []).forEach((m) => {
      const scope = (m.scope || {}).kind, parts = (m.barangays || []).filter((b) => b && b.pcode), codes = scope === 'included' ? [...new Set(parts.map((b) => townOf(b.pcode)))] : [townOf(m.pcode)];
      codes.filter((c) => byCode.has(c)).forEach((c) => { const t = o.towns.get(c) || {whole: false, all: false, some: new Map(), not: new Set()}; if (scope === 'whole') t.whole = t.all = true; else if (scope === 'excluded') { t.all = true; parts.forEach((b) => t.not.add(String(b.pcode))); } else parts.filter((b) => townOf(b.pcode) === c).forEach((b) => t.some.set(String(b.pcode), {name: text(b.name, 80), whole: (b.scope || {}).kind === 'whole'})); o.towns.set(c, t); });
    });
  });
  return list;
}
async function fetchOne(u, k, range) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
  try {
    const r = await fetch(HOME + '/api/v1/outages?utility=' + encodeURIComponent(u.id) + '&period=' + range, {signal: stop.signal, credentials: 'omit'}); if (!r.ok) throw new Error(String(r.status));
    const j = await r.json(); got.set(k, {at: now(), list: read(u, j.data || {})});
  } finally { clearTimeout(timer); }
}
const ask = (u) => { const k = key(u), had = got.get(k); if (had && now() - had.at < FRESH) return Promise.resolve(); if (!asked.has(k)) asked.set(k, fetchOne(u, k, B.range).finally(() => asked.delete(k))); return asked.get(k); };
const wanted = (s = B.sel) => !s ? [] : s.type === 'region' ? utils.filter((u) => u.regions.includes(s.id)) : s.type === 'province' ? [...new Set(towns.filter((t) => t[2] === s.id).flatMap((t) => t[3]))].map((i) => utils[i]) : s.type === 'town' ? byCode.get(s.id)[3].map((i) => utils[i]) : utils.filter((u) => u.id === s.id);
let turn = 0;
async function load() {
  const mine = ++turn, list = wanted(), queue = [...list]; B.failed = []; B.left = list.length; B.busy = list.length; draw();
  const worker = async () => { while (queue.length && mine === turn) { const u = queue.shift(); try { await ask(u); } catch (e) { if (mine === turn) B.failed.push(u); } if (mine === turn) { B.left -= 1; if (B.left) draw(true); } } };
  await Promise.all(d3.range(4).map(worker)); if (mine !== turn) return; B.busy = 0; draw();
}
const answer = (u) => got.get(key(u)), notices = (list) => list.flatMap((u) => (answer(u) || {list: []}).list).filter((o) => o.state !== 'cancelled');
const order = {ongoing: 0, scheduled: 1, restored: 2, completed: 2, cancelled: 3}, sorted = (a) => [...a].sort((x, y) => order[x.state] - order[y.state] || (x.state === 'scheduled' ? x.from - y.from : (y.from || 0) - (x.from || 0)));
function choose(s, tab) {
  const c = s && s.type === 'town' ? s.id : null, us = c ? byCode.get(c)[3] : []; if (us.length === 1) s = {type: 'utility', id: utils[us[0]].id}; // a town's notices come from the utility that serves it
  B.sel = s; B.town = c; B.show = 'all'; if (tab) B.tab = tab; else if (B.tab === 'beacon') B.tab = 'map'; syncPick(); if (map) { if (c) map.toTown(c); else map.toArea(); } if (s) load(); else { turn += 1; B.busy = 0; B.failed = []; draw(); } }

// ---- words
const nameOf = (s = B.sel) => !s ? 'the Philippines' : s.type === 'region' ? regions[s.id] : s.type === 'province' ? s.id : s.type === 'town' ? byCode.get(s.id)[1] + (byCode.get(s.id)[2] ? ', ' + byCode.get(s.id)[2] : '') : (utils.find((u) => u.id === s.id) || {}).short;
const inPlace = () => 'in ' + nameOf() + (B.sel && B.sel.type === 'utility' ? '’s area' : '');
const clock = new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Manila', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}), hour = new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}), dayOf = (t) => new Date(t + 288e5).toISOString().slice(0, 10);
const when = (o) => !o.from ? (o.to ? 'Until ' + clock.format(o.to) : 'Time not stated') : !o.to ? 'Since ' + clock.format(o.from) : clock.format(o.from) + ' to ' + (dayOf(o.from) === dayOf(o.to) ? hour : clock).format(o.to);
const plural = (n, one, many) => f0(n) + ' ' + (n === 1 ? one : many || one + 's'), badge = (state) => make('span', 'bo-badge ' + STATE[state][1], STATE[state][0]);
const upper = (s) => s.replace(/^./, (c) => c.toUpperCase());
function item(o, here) {
  const li = make('li', 'bo-item'), top = make('div', 'bo-item-top'); top.append(badge(o.state), make('span', '', o.u.short)); li.append(top, make('b', '', o.area), make('span', 'bo-when', when(o) + (o.homes ? ', ' + plural(o.homes, 'customer') : '')));
  if (o.why) li.append(make('span', 'bo-why', upper(o.why)));
  if (o.how === 'ai') li.append(make('small', '', 'Beacon used AI to match this notice to places, so they may be wrong.')); else if (o.how === 'feeder') li.append(make('small', '', 'Approximate. The notice’s places couldn’t be read, so every barangay on its feeder is shown.'));
  if (!o.towns.size) li.append(make('small', '', 'Beacon couldn’t place this one on the map.')); else if (!here) { const c = [...o.towns.keys()][0]; li.append(button('Show on the map', () => { B.tab = 'map'; B.town = c; draw(); map.toTown(c); }, 'bo-link')); }
  return li;
}
function status() {
  const all = wanted(), done = all.filter(answer), list = notices(all).filter((o) => o.state !== 'cancelled'), on = list.filter((o) => o.state === 'ongoing').length;
  if (!B.sel) return 'Pick an area above, or tap the map. Nothing is loaded until you do.';
  if (B.busy) return 'Checking ' + nameOf() + '…' + ' ' + (all.length > 1 ? f0(all.length - B.left) + ' of ' + f0(all.length) + ' utilities done.' : '');
  if (!all.length) return 'Beacon doesn’t track a utility in ' + nameOf() + ' yet.';
  if (!done.length) return 'Beacon couldn’t be reached. Try again in a minute, or open Beacon itself.';
  const range = {today: 'today', this_week: 'this week', last_week: 'last week'}[B.range], at = hour.format(Math.min(...done.map((u) => answer(u).at)));
  return (on ? plural(on, 'ongoing outage') + ' ' + inPlace() + '. ' : 'No ongoing outage reported ' + inPlace() + '. ') + plural(list.length, 'notice') + ' ' + range + '. Checked at ' + at + '.' + (B.failed.length ? ' ' + B.failed.map((u) => u.short).join(', ') + ' couldn’t be read.' : '');
}

// ---- the picker: regions first, then every utility
function syncPick() { const s = B.sel; let v = s ? s.type + ':' + s.id : ''; if (s && s.type === 'town' && !pick.querySelector('option[value="' + v + '"]')) { const o = make('option', '', nameOf(s)); o.value = v; pick.querySelector('.bo-here').hidden = false; pick.querySelector('.bo-here').replaceChildren(o); } pick.value = v; }
function fillPick() {
  const first = make('option', '', 'Choose a region, province or utility'); first.value = ''; const here = make('optgroup', 'bo-here'); here.label = 'Town'; here.hidden = true;
  const group = (label, rows_) => { const g = make('optgroup'); g.label = label; g.append(...rows_.map(([v, t]) => { const o = make('option', '', t); o.value = v; return o; })); return g; }, north = ['13', '14', '01', '02', '03', '04', '17', '05', '06', '18', '07', '08', '09', '10', '11', '12', '16', '19'];
  pick.replaceChildren(first, here, group('Regions', north.map((r) => ['region:' + r, regions[r]])), group('Provinces', [...new Set(towns.map((t) => t[2]))].filter((p) => p && p !== 'Metro Manila').sort().map((p) => ['province:' + p, p])), group('Utilities', [...utils].sort((a, b) => a.short.localeCompare(b.short)).map((u) => ['utility:' + u.id, u.short + ', ' + u.name])));
}
pick.addEventListener('change', () => { const [type, id] = pick.value.split(/:(.*)/s); choose(id ? {type, id} : null); });

// ---- the map
let map = null;
const tally = (list, ofTown) => { const t = new Map(); list.forEach((o) => { if (o.state === 'cancelled') return; const k = o.state === 'ongoing' ? 0 : o.state === 'scheduled' ? 1 : 2; ofTown(o).forEach(([c, whole]) => { const v = t.get(c) || {n: [0, 0, 0], all: [false, false, false]}; v.n[k] += 1; v.all[k] = v.all[k] || whole; t.set(c, v); }); }); return t; };
const isWhole = (v) => v.all[v.n.findIndex(Boolean)]; // of the status being shown
const paint = (v) => v.n[0] ? RED[Math.min(v.n[0], 4) - 1] : v.n[1] ? BLUE[Math.min(v.n[1], 4) - 1] : GREEN;
function startMap(el) {
  const W = Math.max(280, el.clientWidth), H = Math.round(W < 560 ? W * 1.32 : Math.min(W * .78, 660)), proj = d3.geoMercator().center([0, 0]).scale(1).translate([0, 0]), a = proj([116.9, 4.5]), b = proj([126.7, 21.15]), k0 = Math.min(W / (b[0] - a[0]), H / (a[1] - b[1]));
  proj.scale(k0).translate([(W - (b[0] - a[0]) * k0) / 2 - a[0] * k0, (H - (a[1] - b[1]) * k0) / 2 - b[1] * k0]);
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img'), defs = svg.append('defs');
  const stripe = (c) => { const id = 'bo-' + c.slice(1); if (defs.select('#' + id).empty()) { const p = defs.append('pattern').attr('id', id).attr('patternUnits', 'userSpaceOnUse').attr('width', 6).attr('height', 6).attr('patternTransform', 'rotate(45)'); p.append('rect').attr('width', 6).attr('height', 6).style('fill', c).style('fill-opacity', .38); p.append('rect').attr('width', 2.6).attr('height', 6).style('fill', c); } return 'url(#' + id + ')'; };
  const shapes = towns.map((t) => { let d = '', x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; t[4].forEach((r) => { let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; const p = proj([x / 1000, y / 1000]); d += (i ? 'L' : 'M') + p[0].toFixed(2) + ',' + p[1].toFixed(2); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } d += 'Z'; }); return {t, code: t[0], d, box: [x0, y0, x1, y1]}; }), at = new Map(shapes.map((s) => [s.code, s]));
  const g = svg.append('g'), land = g.append('g').attr('class', 'bo-land').selectAll('path').data(shapes).join('path').attr('d', (s) => s.d), small = g.append('g').attr('class', 'bo-brgy'), mark = g.append('path').attr('class', 'bo-mark'), bubbles = svg.append('g').attr('class', 'bo-count'), names = svg.append('g').attr('class', 'bo-names');
  let t = d3.zoomIdentity, parts = null; const most = 60;
  const place = () => { g.attr('transform', t); bubbles.selectAll('g').attr('transform', (d) => `translate(${t.apply(proj(d.u.at))})`); defs.selectAll('pattern').attr('patternTransform', `scale(${1 / t.k}) rotate(45)`); svg.style('touch-action', t.k > 1.01 ? 'none' : 'pan-y'); out.disabled = t.k <= 1.01; };
  const label = () => { // the towns named are those with a notice, or the picked one
    const list = B.sel && t.k > 2.2 ? shapes.filter((s) => s.hot || s.code === B.town) : [], used = [], keep = list.sort((x, y) => (y.code === B.town) - (x.code === B.town)).filter((s) => { const [x, y] = t.apply([(s.box[0] + s.box[2]) / 2, (s.box[1] + s.box[3]) / 2]), w = s.t[1].length * 3.6 + 4, r = [x - w, y - 9, x + w, y + 9]; if (r[0] < 2 || r[2] > W - 48 || r[1] < 4 || r[3] > H - 4 || used.some((o) => r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1])) return false; used.push(r); s.at = [x, y]; return true; });
    names.selectAll('text').data(keep, (s) => s.code).join('text').attr('x', (s) => s.at[0]).attr('y', (s) => s.at[1] + 4).text((s) => s.t[1]);
  };
  const zoom = d3.zoom().scaleExtent([1, most]).extent([[0, 0], [W, H]]).translateExtent([[0, 0], [W, H]]).filter((e) => e.type === 'wheel' ? e.ctrlKey || e.metaKey : e.type.startsWith('touch') ? e.touches.length > 1 || t.k > 1.01 : !e.button).on('zoom', (e) => { t = e.transform; names.style('display', 'none'); place(); }).on('end', () => { names.style('display', null); label(); });
  const glide = (to) => (calmly() ? svg : svg.transition().duration(600)).call(zoom.transform, to), fit = (list, most_ = 30) => { if (!list.length) return glide(d3.zoomIdentity); const x0 = d3.min(list, (s) => s.box[0]), y0 = d3.min(list, (s) => s.box[1]), x1 = d3.max(list, (s) => s.box[2]), y1 = d3.max(list, (s) => s.box[3]), k = Math.max(1, Math.min(most_, .86 * W / Math.max(1, x1 - x0), .86 * H / Math.max(1, y1 - y0))); glide(d3.zoomIdentity.translate(W / 2 - (x0 + x1) / 2 * k, H / 2 - (y0 + y1) / 2 * k).scale(k)); };
  const keys = make('div', 'bo-keys'), into = button('+', () => (calmly() ? svg : svg.transition().duration(250)).call(zoom.scaleBy, 2)), out = button('−', () => (calmly() ? svg : svg.transition().duration(250)).call(zoom.scaleBy, .5)), whole = button('', () => glide(d3.zoomIdentity), 'bo-globe'); into.setAttribute('aria-label', 'Zoom in'); out.setAttribute('aria-label', 'Zoom out'); whole.setAttribute('aria-label', 'Show the whole country'); whole.innerHTML = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M10 2a8 8 0 1 0 0 16a8 8 0 1 0 0-16M2 10h16M10 2c-5 5-5 11 0 16M10 2c5 5 5 11 0 16"/></svg>'; keys.append(into, out, whole); el.append(keys);
  const inArea = (s) => !B.sel || (B.sel.type === 'region' ? s.code.slice(0, 2) === B.sel.id : B.sel.type === 'province' ? s.t[2] === B.sel.id : B.sel.type === 'town' ? s.code === B.sel.id || s.t[3].some((i) => byCode.get(B.sel.id)[3].includes(i)) : s.t[3].some((i) => utils[i].id === B.sel.id));
  const tip = tipFor(el);
  land.on('pointermove', (e, s) => { if (e.pointerType !== 'mouse' || e.buttons) return tip.hide(); const [x, y] = d3.pointer(e, el); tip.show(x, y + 10, s.t[1] + (s.t[2] ? ', ' + s.t[2] : ''), [[null, s.t[3].map((i) => utils[i].short).join(', ') || 'No utility tracked', ''], [null, s.say || 'Not checked yet', '']]); }).on('pointerleave', () => tip.hide())
    .on('click', (e, s) => { tip.hide(); const known = s.t[3].every((i) => answer(utils[i])); if (B.sel && inArea(s) && known) { B.town = s.code; draw(); toTown(s.code); } else choose({type: 'town', id: s.code}); });
  async function barangays(code) {
    small.selectAll('path').remove(); parts = null; if (!code) return;
    try {
      const topo = await (await fetch(SHAPES + Number(code) + '.topo.0.001.json')).json(); if (B.town !== code) return;
      const {scale: [sx, sy], translate: [tx, ty]} = topo.transform, arcs = topo.arcs.map((r) => { let x = 0, y = 0; return r.map((p) => { x += p[0]; y += p[1]; return proj([x * sx + tx, y * sy + ty]); }); });
      parts = Object.values(topo.objects)[0].geometries.filter((q) => q.arcs && q.properties.geo_level !== 'SubMun').map((q) => ({code: String(q.id).padStart(10, '0'), name: q.properties.adm4_en || '', d: (q.type === 'Polygon' ? [q.arcs] : q.arcs).map((poly) => 'M' + poly[0].flatMap((i) => i < 0 ? [...arcs[~i]].reverse() : arcs[i]).map((p) => p[0].toFixed(3) + ',' + p[1].toFixed(3)).join('L') + 'Z').join('')}));
      update();
    } catch (e) { parts = null; } // the town's own shape stays
  }
  function shade() {
    if (!parts) return; const list = notices(byCode.get(B.town)[3].map((i) => utils[i])).filter((o) => o.towns.has(B.town)), v = tally(list, (o) => { const a_ = o.towns.get(B.town); return a_.all ? parts.filter((p) => !a_.not.has(p.code)).map((p) => [p.code, true]) : [...a_.some].map(([c, s]) => [c, s.whole]); });
    small.selectAll('path').data(parts).join('path').attr('d', (p) => p.d).style('fill', (p) => { const x = v.get(p.code); return x ? isWhole(x) ? paint(x) : stripe(paint(x)) : NONE; }).on('click', (e) => e.stopPropagation()).selectAll('title').data((p) => [p]).join('title').text((p) => p.name);
  }
  const toTown = (c) => { const s = at.get(c); if (s) fit([s]); };
  let townDrawn = null;
  function update() {
    if (townDrawn !== B.town) parts = null;
    const list = B.sel ? notices(wanted()) : [], v = tally(list, (o) => [...o.towns].map(([c, x]) => [c, x.whole])), perUtil = new Map(utils.map((u) => { const a_ = answer(u); return [u, a_ ? a_.list.filter((o) => o.state !== 'cancelled').length : null]; }));
    land.each((s) => { const x = v.get(s.code), us = s.t[3].map((i) => utils[i]), ns = us.map((u) => perUtil.get(u)).filter((n) => n != null); s.hot = !!x; s.say = !us.length ? '' : x ? [[x.n[0], 'ongoing'], [x.n[1], 'scheduled'], [x.n[2], 'restored or completed']].filter((q) => q[0]).map((q) => f0(q[0]) + ' ' + q[1]).join(', ') : ns.length ? (B.sel ? 'No notice for this town' : plural(d3.max(ns), 'notice') + ' from its utility') : 'Not checked yet'; s.fill = !us.length ? AWAY : s.code === B.town && parts ? NONE : B.sel ? (x ? isWhole(x) ? paint(x) : stripe(paint(x)) : ns.length ? NONE : WAIT) : ns.length ? COUNT(d3.max(ns)) : WAIT; })
      .style('fill', (s) => s.fill).style('opacity', (s) => inArea(s) ? 1 : .45);
    const counted = B.sel ? wanted() : utils, cs = counted.filter((u) => perUtil.get(u) > 0).map((u) => ({u, n: perUtil.get(u)}));
    bubbles.style('display', B.town ? 'none' : null).selectAll('g').data(cs, (d) => d.u.id).join((e) => { const q = e.append('g'); q.append('circle').attr('r', 12); q.append('text').attr('dy', 4.5); q.append('title'); return q; }).on('click', (e, d) => choose({type: 'utility', id: d.u.id})).call((q) => { q.select('text').text((d) => d.n > 99 ? '99+' : d.n); q.select('title').text((d) => d.u.name + ': ' + plural(d.n, 'notice')); });
    const s = B.town && at.get(B.town); mark.attr('d', s ? s.d : null); if (townDrawn !== B.town) { townDrawn = B.town; barangays(B.town); } else shade();
    svg.attr('aria-label', 'Map of outage notices ' + inPlace() + '. ' + status()); place(); label();
  }
  svg.call(zoom).on('dblclick.zoom', null); place();
  return {W, el, update, toTown, toArea: () => { fit(B.sel ? shapes.filter(inArea) : []); }};
}
function legend() {
  const d = make('details', 'bo-legend'), s = make('summary', '', 'Legend'), ul = make('ul'), row = (c, t, n) => { const li = make('li'), i = make('i'); i.style.background = c; li.append(i, make('span', '', t)); if (n != null) li.append(make('b', '', f0(n))); ul.append(li); }; d.open = innerWidth >= 900; d.append(s, ul);
  if (B.sel) { const n = (st) => notices(wanted()).filter((o) => st.includes(o.state)).length; row(RED[1], 'Ongoing', n(['ongoing'])); row(BLUE[1], 'Scheduled', n(['scheduled'])); row(GREEN, 'Restored', n(['restored', 'completed'])); row(NONE, 'No notice'); ul.append(make('li', 'bo-note', 'Solid: whole area. Striped: part of it.')); }
  else { row(WAIT, 'Not checked yet'); row(NONE, 'No notices'); row('#fbbf24', '1 to 2 notices'); row('#fb923c', '3 to 5 notices'); row('#f87171', '6 or more'); ul.append(make('li', 'bo-note', 'Counts show what was reported, not which utility has more outages.')); }
  return d;
}
function sheet() {
  const c = B.town, t = byCode.get(c), us = t[3].map((i) => utils[i]), list = sorted(notices(us).filter((o) => o.towns.has(c))), e = make('div', 'bo-sheet'), top = make('div', 'bo-sheet-top'), h = make('h3', '', t[1]), on = list.some((o) => o.state === 'ongoing'), soon = list.some((o) => o.state === 'scheduled'), checked = us.length && us.every(answer);
  top.append(h, button('Close', () => { B.town = null; if (B.sel && B.sel.type === 'town' && !us.length) choose(null); else { draw(); map.toArea(); } })); e.append(top, make('p', 'bo-sub', [t[2], us.length ? 'served by ' + us.map((u) => u.name).join(' and ') : 'no utility tracked'].filter(Boolean).join(', ')));
  e.append(make('p', 'bo-big ' + (on ? 'red' : soon ? 'blue' : ''), B.busy ? 'Checking…' : !us.length ? 'Beacon doesn’t track this town yet' : !checked ? 'Status unavailable' : on ? 'Outage now' : soon ? 'Outage scheduled' : list.length ? 'Restored' : 'No outage reported'));
  if (list.length) { const ul = make('ul', 'bo-list'); ul.append(...list.slice(0, 20).map((o) => { const li = item(o, true), some = [...o.towns.get(c).some.values()].map((b) => b.name); if (some.length) li.append(make('span', 'bo-why', 'Barangays: ' + some.slice(0, 14).join(', ') + (some.length > 14 ? ' and ' + f0(some.length - 14) + ' more' : '') + '.')); return li; })); e.append(ul); }
  else if (checked && !B.busy) e.append(make('p', 'bo-sub', 'That only means no notice was found. If your power is out, report it to your utility.'));
  us.forEach((u) => e.append(link('See ' + u.short + ' on Beacon', HOME + '/map?u=' + encodeURIComponent(u.id)))); return e;
}

// ---- drawing the four views
function drawList() {
  const all = wanted().flatMap((u) => (answer(u) || {list: []}).list), n = (k) => all.filter((o) => k === 'all' ? o.state !== 'cancelled' : k === 'restored' ? order[o.state] === 2 : o.state === k).length, chips = make('div', 'bo-chips'), wrap = make('div');
  [['all', 'All'], ['ongoing', 'Ongoing'], ['scheduled', 'Scheduled'], ['restored', 'Restored'], ['cancelled', 'Cancelled']].forEach(([k, text_]) => { const b = button(text_ + ' ' + f0(n(k)), () => { B.show = k; draw(); }); b.setAttribute('aria-pressed', String(B.show === k)); chips.append(b); });
  const list = sorted(all.filter((o) => B.show === 'all' ? o.state !== 'cancelled' : B.show === 'restored' ? order[o.state] === 2 : o.state === B.show)), ul = make('ul', 'bo-list wide'); ul.append(...list.slice(0, 60).map((o) => item(o)));
  wrap.append(chips, list.length ? ul : make('p', 'bo-sub', B.busy ? 'Checking…' : !B.sel ? 'Pick an area first.' : 'No notice here for these dates.')); if (list.length > 60) wrap.append(make('p', 'bo-sub', 'Showing the first 60 of ' + f0(list.length) + '.')); return wrap;
}
function drawSummary() {
  const list = notices(wanted()).filter((o) => o.state !== 'cancelled'), e = make('div'), on = list.filter((o) => o.state === 'ongoing'); if (!B.sel) { e.append(make('p', 'bo-sub', 'Pick an area first.')); return e; }
  e.append(make('p', 'bo-big ' + (on.length ? 'red' : ''), B.busy ? 'Checking…' : on.length ? 'Outage now ' + inPlace() : 'No ongoing outage reported ' + inPlace()));
  const nums = make('dl', 'bo-nums'), put_ = (v, t) => { const d = make('div'); d.append(make('dd', '', v), make('dt', '', t)); nums.append(d); }, hit = new Set(list.flatMap((o) => [...o.towns.keys()])); put_(f0(on.length), 'ongoing'); put_(f0(list.filter((o) => o.state === 'scheduled').length), 'scheduled'); put_(f0(list.filter((o) => order[o.state] === 2).length), 'restored or completed'); put_(f0(hit.size), hit.size === 1 ? 'town named' : 'towns named'); e.append(nums);
  const bars = (title, pairs, fn) => { if (!pairs.length) return; const ul = make('ul', 'bo-bars'), top = pairs[0][1]; ul.append(...pairs.slice(0, 8).map(([k, n]) => { const li = make('li'), b = button('', () => fn(k)); b.append(make('span', '', k.short || byCode.get(k)[1] + (byCode.get(k)[2] ? ', ' + byCode.get(k)[2] : '')), make('b', '', f0(n))); b.style.setProperty('--v', n / top); li.append(b); return li; })); e.append(make('h3', '', title), ul); };
  const count = (ks) => [...d3.rollup(ks, (v) => v.length, (k) => k)].sort((a, b) => b[1] - a[1]); bars('Towns named most often', count(list.flatMap((o) => [...o.towns.keys()])), (c) => { B.tab = 'map'; B.town = c; draw(); map.toTown(c); }); if (wanted().length > 1) bars('Notices by utility', count(list.map((o) => o.u)), (u) => choose({type: 'utility', id: u.id}, 'map'));
  e.append(make('p', 'bo-sub', 'Counts show what was reported, not which place has more outages. Some utilities post more notices than others.')); return e;
}
function drawBeacon() {
  const e = make('div', 'bo-frame'), p = make('p', 'bo-sub', 'This is Beacon’s own national map, shown inside this page. It loads from beacon.jmrecondo.com. If it stays blank, '), f = make('iframe'); p.append(link('open it in a new tab', HOME + '/map?scope=national&range=all'), '.');
  f.src = HOME + '/map?scope=national&range=all'; f.title = 'Beacon: national map of power outage notices'; f.loading = 'lazy'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms'); f.allow = 'geolocation \'none\''; e.append(p, f); return e;
}
const stage = make('div', 'bo-stage'), panel = make('div', 'bo-map'), other = make('div', 'bo-other'), side = make('div', 'bo-side'); stage.append(panel, side); body.append(stage, other); let framed = null;
function draw(quiet) {
  if (!ready || !towns.length) return; tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tab === B.tab))); rangeBox.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.range === B.range)));
  bar.hidden = live.hidden = B.tab === 'beacon'; again.hidden = !B.sel; again.disabled = !!B.busy; live.textContent = status(); live.classList.toggle('busy', !!B.busy);
  stage.hidden = B.tab !== 'map'; other.hidden = B.tab === 'map';
  if (B.tab === 'map') {
    if (!map || map.W !== Math.max(280, panel.clientWidth)) { panel.replaceChildren(); map = startMap(panel); map.update(); map.toArea(); if (B.town) map.toTown(B.town); } else map.update();
    const old = panel.querySelector('.bo-legend'), l = legend(); if (old) { l.open = old.open; old.replaceWith(l); } else panel.append(l);
    const hint = panel.querySelector('.bo-hint'); if (B.sel) { if (hint) hint.remove(); } else if (!hint) panel.append(button('See every notice nationwide', () => { B.tab = 'beacon'; draw(); }, 'bo-hint'));
    side.replaceChildren(...(B.town ? [sheet()] : [])); stage.classList.toggle('with', !!B.town);
  } else if (!(quiet && B.tab === 'beacon')) { if (B.tab === 'beacon') { framed = framed || drawBeacon(); if (!framed.parentNode) other.replaceChildren(framed); } else other.replaceChildren(B.tab === 'list' ? drawList() : drawSummary()); }
}
function start() {
  if (ready) return ready; live.textContent = 'Loading the towns…';
  ready = Promise.all([1, 2, 3, 4, 5, 6].map((n) => 'towns-' + n).concat('utilities', 'regions').map((f) => fetch('data/outages/' + f + '.json').then((r) => { if (!r.ok) throw new Error(f); return r.json(); }))).then((all) => { regions = all.pop(); utils = all.pop(); towns = all.flat(); byCode = new Map(towns.map((t) => [t[0], t])); fillPick(); draw(); })
    .catch(() => { ready = null; live.textContent = 'The map of towns didn’t load. Close this section and open it again.'; });
  return ready;
}
grp.addEventListener('toggle', () => { if (grp.open) start().then(() => draw()); }); let wait; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { if (grp.open && B.tab === 'map') draw(); }, 200); });

// ---- for the rest of the page: brownout.check('Batangas') opens this section on a town, province or utility
const plain = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
async function find(words) {
  await start(); const q = ' ' + plain(words) + ' ', has = (n, where = q) => n.length > 2 && where.includes(' ' + n + ' '), u = utils.filter((x) => has(plain(x.short)) || has(plain(x.name))), r = Object.entries(regions).find(([, n]) => has(plain(n))), p = towns.filter((x) => x[2] && has(plain(x[2]))), isProvince = new Set(towns.map((x) => plain(x[2]))), left = p.map((x) => plain(x[2])).filter((n) => n.includes(' ')).reduce((a, n) => a.replace(n, ''), q), t = towns.filter((x) => { const n = plain(x[1]), short = n.replace(/ city$/, ''); return has(n, left) && !isProvince.has(n) || has(short, left) && !isProvince.has(short); }), sure = t.length > 1 ? t.filter((x) => x[2] && has(plain(x[2]))) : t;
  if (u.length) return {type: 'utility', id: u.sort((a, b) => b.short.length - a.short.length)[0].id}; if (r) return {type: 'region', id: r[0]}; if (sure.length === 1 || t.length === 1) return {type: 'town', id: (sure[0] || t[0])[0]};
  return p.length ? {type: 'province', id: d3.greatest(p, (x) => x[2].length)[2]} : null;
}
async function check(words) { friendly.reveal(box); const s = await find(words); choose(s, 'map'); return s; }
return {check, find, choose, state: B, go: () => friendly.reveal(box)};
})();
