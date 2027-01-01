/* Typhoons, faults and volcanoes over the power map: exposure only, never predicted damage.
   Needs app.js, map.js and explore.js. scripts/build_hazards.py makes the data.
   Others use hazard.note(record), .short(record), .of(record), .places(), .storm(words), .pick(storm), .sum(grid) and .reach(storm). */
const hazard = (() => {
const $ = (id) => document.getElementById(id), rows = (id) => { const g = dash.data(id); return g.status === 'ok' && g.data ? g.data : []; };
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const link = (url, text) => { const a = make('a', '', text); a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; };
const button = (text, fn, cls) => { const b = make('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
const SPAN = '2004 to 2024', FAULT_KM = 5, VOLCANO_KM = 30, INK = {fault: '#ff8a80', volcano: '#ffb27d', wind: '#a9dcff', hit: '#ffcf4a', dim: '#6f9f98'};
const faultName = (n) => /fault|lineament/i.test(n) ? n.replace(/(North|South)(\d)/, '$1 $2') : n + ' fault', kmText = (v) => v < 1 ? 'under 1 km' : v < 10 ? f1(v) + ' km' : f0(v) + ' km';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- every mapped site, with its province and what is near it
const key = (r) => r.sub ? r.id : r.name + '|' + r.lat, kept = {};
const once = (name, needs, fn) => { const src = needs.map((n) => dash.data(n).data); if (!kept[name] || kept[name].src.some((s, i) => s !== src[i])) kept[name] = {src, value: fn()}; return kept[name].value; };
const table = () => once('table', ['exposure'], () => new Map(rows('exposure').map((e) => [e.k, e])));
const of = (r) => r && r.lat != null ? table().get(key(r)) : null;
const places = () => once('places', ['exposure', 'stations', 'sites', 'offgrid_plants', 'microgrids', 'substations'], () =>
  [['plant', 'stations'], ['project', 'sites'], ['island', 'offgrid_plants'], ['micro', 'microgrids'], ['sub', 'subs']].flatMap(([kind, id]) => rows(id).filter((r) => r.lat != null && of(r)).map((r) => ({kind, r, x: of(r)}))));

// ---- a typhoon's wind, every half hour between its 3-hourly fixes
const steps = (s) => s.half || (s.half = s.pts.flatMap((a, i) => { const b = s.pts[i + 1]; return b ? d3.range(6).map((j) => { const f = j / 6, mid = (p, q) => p + (q - p) * f; return [mid(a[0], b[0]), mid(a[1], b[1]), mid(a[2], b[2]), mid(a[3], b[3]), a[4].map((v, k) => mid(v, b[4][k])), a[5].map((v, k) => mid(v, b[5][k]))]; }) : [a]; }));
const within = (lat, lon, at, radii) => { const n = (lat - at[1]) * 110.574, e = (lon - at[2]) * Math.cos((lat + at[1]) / 2 * Math.PI / 180) * 111.32; return Math.hypot(e, n) <= radii[e >= 0 ? (n >= 0 ? 0 : 1) : (n >= 0 ? 3 : 2)] * 1.852; };
const reach = (s) => { // for every site, the first step at which typhoon-force winds were over it, or -1
  const all = places(); if (s.reach && s.reach.all === all) return s.reach.first;
  const first = new Int16Array(all.length).fill(-1);
  const h = steps(s), look = (at, i) => { const top = Math.max(...at[5]); if (!top) return; const band = top * 1.852 / 110 + .05; all.forEach((p, k) => { if (first[k] < 0 && Math.abs(p.r.lat - at[1]) < band && within(p.r.lat, p.r.lon, at, at[5])) first[k] = i; }); };
  h.forEach((a, i) => { look(a, i); const b = h[i + 1]; if (b) [1 / 3, 2 / 3].forEach((f) => look([0, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, 0, a[4], a[5].map((v, k) => v + (b[5][k] - v) * f)], i + 1)); }); // every 10 minutes, as in the build script
  s.reach = {all, first}; return first;
};
const storms = () => rows('typhoons'), month = (s) => d3.utcFormat('%B %Y')(new Date(Date.parse(s.start) + 288e5)), full = (s) => s.local + ' (' + s.name + '), ' + month(s);
const tally = (s, upto = 1e9, grid = state.isle) => { const first = reach(s), t = {plants: 0, mw: 0, subs: 0, list: []}; places().forEach((p, k) => { if (first[k] < 0 || first[k] > upto || (grid !== 'all' && p.r.grid !== grid)) return; if (p.kind === 'plant') { t.plants++; t.mw += p.r.mw; t.list.push(p.r); } else if (p.kind === 'sub') t.subs++; }); t.list.sort((a, b) => b.mw - a.mw); return t; };
const storm = (q) => { const y = (q.match(/\b(20\d\d)\b/) || [])[1], a = storms().filter((s) => new RegExp('\\b(' + s.local + '|' + s.name.replace(/-/g, '[ -]') + ')\\b', 'i').test(q) && (!y || s.year === +y)); return a.length ? d3.greatest(a, (s) => s.mw) : null; };
const sum = (grid) => { const a = places().filter((p) => p.kind === 'plant' && (grid === 'all' || p.r.grid === grid)), mw = (f) => d3.sum(a.filter(f), (p) => p.r.mw); return {n: a.length, mw: mw(() => true), fault: mw((p) => p.x.f <= FAULT_KM), faultN: a.filter((p) => p.x.f <= FAULT_KM).length, volcano: mw((p) => p.x.v <= VOLCANO_KM), often: mw((p) => p.x.t >= 5)}; };
const note = (r) => {
  const x = of(r); if (!x || r.kind || r.cable) return '';
  const s = x.l >= 0 && storms()[x.l];
  return 'About ' + kmText(x.f) + ' from the nearest mapped active fault (' + faultName(rows('faults')[x.n].name) + ') and ' + f0(x.v) + ' km from ' + rows('volcanoes')[x.w].name + ' volcano. ' +
    (x.t ? 'Inside typhoon-force winds in ' + (x.t === 1 ? 'one typhoon' : x.t + ' typhoons') + ' from ' + SPAN + (s ? ', most recently ' + s.local + ' in ' + s.year : '') + '.' : 'No typhoon-force winds on record from ' + SPAN + '.') + ' Close doesn’t mean damaged.';
};

const short = (r) => { const x = of(r); return !x || r.kind || r.cable ? '' : kmText(x.f).replace(/^u/, 'U') + ' from a mapped fault, ' + f0(x.v) + ' km from ' + rows('volcanoes')[x.w].name + '. ' + (x.t ? 'Typhoon-force winds in ' + (x.t === 1 ? '1 typhoon' : x.t + ' typhoons') : 'No typhoon-force winds') + ', ' + SPAN.replace(' to ', '–') + '.'; }; // for the details card

// ---- the section
const box = $('hazards'), on = {wind: true, fault: true, volcano: true}; let now = null, at = 0, timer = null, rank = 'wind';
const warn = make('div', 'tantiya'), head = make('h2', '', 'Exposure, not a forecast'), fil = make('span', 'fil', 'Hindi ito babala'); fil.lang = 'fil'; head.append(fil);
const advice = make('p', '', 'This shows which sites are near a hazard. It doesn’t say what would break. For warnings, follow '); advice.append(link('https://www.pagasa.dost.gov.ph/', 'PAGASA'), ' and ', link('https://www.phivolcs.dost.gov.ph/', 'PHIVOLCS'), '.'); warn.append(head, advice);
const wrap = make('div', 'hz hz-main'), left = make('div', 'hz-map'), right = make('div', 'hz-head'), result = make('div', 'hz-say');
const title = make('h3', 'pg-h2', 'Replay a typhoon over today’s grid'), quick = make('div', 'hz-quick'), label = make('label', 'hz-pick', 'Typhoon '), select = make('select'); select.id = 'hz-storm'; label.append(select);
const layers = make('div', 'hz-layers'); layers.setAttribute('role', 'group'); layers.setAttribute('aria-label', 'Show on this map');
Object.entries({wind: 'Typhoon winds', fault: 'Faults', volcano: 'Volcanoes'}).forEach(([k, t]) => { const b = button(t, () => { on[k] = !on[k]; b.setAttribute('aria-pressed', String(on[k])); dash.draw('hz-map'); }); b.dataset.k = k; b.setAttribute('aria-pressed', 'true'); layers.append(b); });
const map = make('div', 'hz-draw'); map.dataset.draw = 'hz-map'; map.dataset.source = 'typhoons faults volcanoes';
const play = button('Play', () => timer ? stop() : run(), 'main'), slide = make('input'), clock = make('output', 'hz-clock'), bar = make('div', 'hz-bar');
slide.type = 'range'; slide.min = 0; slide.id = 'hz-slide'; slide.setAttribute('aria-label', 'Time in the typhoon'); slide.addEventListener('input', () => { stop(); at = +slide.value; move(); }); bar.append(play, slide, clock);
const key_ = make('ul', 'hz-key'); [['wind', 'Typhoon-force winds passed here'], ['hit', 'Plant or substation inside them'], ['dim', 'Not reached'], ['fault', 'Mapped active fault'], ['volcano', 'Active volcano']].forEach(([k, t]) => { const li = make('li', 'k-' + k, t); key_.append(li); });
left.append(layers, map, bar, key_);
const say = make('div', 'hz-sum'); say.setAttribute('aria-live', 'polite'); const inside = make('details', 'wl-how'), list = make('ul', 'hz-list'); inside.append(make('summary', '', 'See the plants inside'), list);
right.append(title, label, quick); result.append(say, inside, make('p', 'wl-cap', 'Wind sizes are forecasters’ best estimates. Mountains and buildings change the real wind at a site. Being inside doesn’t mean a plant was, or would be, damaged.'));
wrap.append(right, left, result);
const order = make('div', 'hz-rank'), tabs = make('div', 'hz-layers'), chart = make('div', 'pg-chart'); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Rank provinces by'); chart.dataset.draw = 'hz-rank';
const RANK = {wind: ['Typhoons', 'Typhoons from ' + SPAN + ' whose typhoon-force winds reached at least one mapped site in the province.'], fault: ['Near a fault', 'Existing plant capacity within ' + FAULT_KM + ' km of a mapped active fault, in MW. Strong shaking can reach much further than that.'], volcano: ['Near a volcano', 'Existing plant capacity within ' + VOLCANO_KM + ' km of an active volcano, in MW. Ash can travel much further than that.']};
const means = make('p', 'pg-sub'); Object.entries(RANK).forEach(([k, [t]]) => { const b = button(t, () => { rank = k; dash.draw('hz-rank'); }); b.dataset.k = k; tabs.append(b); });
order.append(make('h3', 'pg-h2', 'Where the exposure is, by province'), tabs, means, chart, make('p', 'wl-cap', 'Tap a province to open its profile.'));
const limits = make('details', 'wl-how'); limits.id = 'hz-how'; limits.append(make('summary', '', 'What this leaves out, and where it comes from'));
const para = (...x) => { const p = make('p', 'pg-sub'); p.append(...x); limits.append(p); };
para(make('b', '', 'Not here: '), 'floods, landslides, storm surge and liquefaction. ', link('https://noah.up.edu.ph/', 'Project NOAH'), ' maps the first three street by street, and its maps are openly licensed (ODbL). Use PHIVOLCS’ ', link('https://hazardhunter.georisk.gov.ph/', 'HazardHunterPH'), ' to assess one exact spot.');
para(make('b', '', 'Typhoons: '), link('https://www.ncei.noaa.gov/products/international-best-track-archive', 'NOAA’s IBTrACS archive'), ', positions and wind sizes from the US Joint Typhoon Warning Center. It is US government data with full and open access. Typhoon-force means 64 knots (119 km/h) or more, averaged over one minute. It covers ' + SPAN + ', because wind sizes for 2025 and 2026 aren’t in the copy used.');
para(make('b', '', 'Faults: '), link('https://github.com/GEMScienceTools/gem-global-active-faults', 'GEM Global Active Faults Database'), ', Philippine faults by Peñarubia and others (2019). CC BY-SA 4.0, and so are the distances worked out from it. Lines are simplified, and not every fault is known or mapped.');
para(make('b', '', 'Volcanoes: '), link('https://www.phivolcs.dost.gov.ph/volcanoes-of-the-philippines/', 'PHIVOLCS’ list of 24 active volcanoes'), ', a Philippine government source. ', make('b', '', 'Provinces: '), link('https://www.naturalearthdata.com/', 'Natural Earth'), ', public domain. Outlines are simplified and not official boundaries.');
wrap.append(order); box.append(warn, wrap, limits);

// ---- picking and playing
function fill() {
  const all = storms(); if (!all.length) return; const big = [...all].sort((a, b) => b.mw - a.mw);
  if (select.options.length !== all.length) {
    select.replaceChildren(...[...all].reverse().map((s) => { const o = make('option', '', full(s)); o.value = s.id; return o; }));
    quick.replaceChildren(...[...new Set([all.find((s) => s.local === 'Yolanda'), all.find((s) => s.local === 'Odette' && s.year === 2021), ...big.slice(0, 3)])].map((s) => { const b = button(s.local + ' ' + s.year, () => { choose(s); run(); }); b.dataset.id = s.id; return b; }));
  }
  if (!now) { now = all.find((s) => s.local === 'Yolanda'); at = steps(now).length - 1; }
}
select.addEventListener('change', () => { choose(storms().find((s) => s.id === select.value)); });
function choose(s) { stop(); now = s; at = steps(s).length - 1; dash.draw('hz-map'); }
function stop() { cancelAnimationFrame(timer); timer = null; play.textContent = 'Play'; }
function run() {
  stop(); const n = steps(now).length - 1; if (calm()) { at = n; move(); return; }
  let t0 = null; const from = at >= n ? 0 : at; play.textContent = 'Stop';
  const tick = (t) => { t0 = t0 || t; const v = Math.min(n, from + (t - t0) / 1000 * Math.max(6, n / 8)); if (Math.floor(v) !== at || v >= n) { at = Math.floor(v); move(); } if (v < n && box.offsetParent) timer = requestAnimationFrame(tick); else stop(); };
  timer = requestAnimationFrame(tick);
}
let made = null;
function move() {
  if (!now || !made) return; const h = steps(now), p = h[at], first = reach(now), t = tally(now, at), end = at === h.length - 1, all = sum(state.isle).mw;
  slide.max = h.length - 1; slide.value = at; const d = new Date(Date.parse(now.start) + p[0] * 36e5 + 288e5); clock.textContent = d3.utcFormat('%-d %b, %-I:%M %p')(d); slide.setAttribute('aria-valuetext', clock.textContent);
  made.swath.attr('display', (q, i) => on.wind && i <= at ? null : 'none'); made.now.attr('d', on.wind ? made.shape(p, 5) : null); made.gale.attr('d', on.wind ? made.shape(p, 4) : null); made.track.attr('d', on.wind ? made.path(h.slice(0, at + 1)) : null);
  const hit = (q) => on.wind && first[q.i] >= 0 && first[q.i] <= at; made.marks.style('fill', (q) => hit(q) ? INK.hit : INK.dim).style('fill-opacity', (q) => hit(q) ? 1 : .75).filter(hit).raise();
  const big = (v, u) => { const s = make('div'); s.append(make('b', '', v), make('span', '', u)); return s; }, nums = make('div', 'hz-nums'); nums.append(big(f0(t.plants), t.plants === 1 ? 'plant' : 'plants'), big(f0(t.mw), 'MW of plants'), big(f0(t.subs), t.subs === 1 ? 'substation' : 'substations'));
  const where = state.isle === 'all' ? '' : ' in ' + NAMES[state.isle];
  say.replaceChildren(make('p', 'hz-if', 'If ' + now.local + ' crossed today’s grid' + where), nums, make('p', '', 'inside typhoon-force winds ' + (end ? 'at some point' : 'by ' + clock.textContent) + '. That’s ' + (all ? f0(t.mw / all * 100) : 0) + '% of the mapped plant capacity' + (where || ' nationwide') + '. Its strongest winds were about ' + f0(now.peak_kt * 1.852 / 5) * 5 + ' km/h, at sea or on land.'));
  inside.hidden = !t.plants; if (end || !timer) { list.replaceChildren(...t.list.slice(0, 12).map((r) => { const li = make('li'); li.append(button(r.name, () => explore.show(r), 'av-name'), ' ' + f0(r.mw) + ' MW ' + r.fuel.toLowerCase()); return li; }), ...(t.list.length > 12 ? [make('li', '', 'and ' + f0(t.list.length - 12) + ' more')] : [])); }
  select.value = now.id; quick.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === now.id)));
}

// ---- the map
const BOX = {all: [[116.4, 4.5], [127.6, 21.1]], luz: [[118.2, 11.9], [125.0, 21.1]], vis: [[121.0, 8.7], [126.3, 13.0]], min: [[118.9, 4.5], [127.2, 10.4]]};
function base(el, [lo, hi], o = {}) { // the land, provinces and lines, fitted to a box. area.js draws with it too
  const W = Math.max(260, el.clientWidth), p = d3.geoMercator().scale(1).translate([0, 0]), a = p(lo), b = p(hi), tall = (a[1] - b[1]) / (b[0] - a[0]), H = Math.min(W * tall, o.most || 900), k = Math.min(W / (b[0] - a[0]), H / (a[1] - b[1]));
  p.scale(k).translate([W / 2 - (a[0] + b[0]) / 2 * k, H / 2 - (a[1] + b[1]) / 2 * k]); el.replaceChildren();
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${Math.round(H)}`).attr('role', 'img').attr('aria-label', o.aria || ''), ring = (c) => { let s = ''; for (let i = 0; i < c.length; i += 2) { const q = p([c[i], c[i + 1]]); s += (i ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1); } return s + 'Z'; }, line = d3.line().x((q) => p(q)[0]).y((q) => p(q)[1]);
  svg.append('path').attr('d', (window.PHGEO || []).map(([, c]) => ring(c)).join('')).attr('class', 'hz-land');
  svg.append('path').attr('d', rows('provinces').flatMap((r) => r.rings.map(ring)).join('')).attr('class', 'hz-prov');
  return {W, H, p, svg, ring, line};
}
const faultLines = (m, wide) => m.svg.append('g').selectAll('path').data(rows('faults')).join('path').attr('d', (r) => m.line(r.pts)).attr('class', 'hz-fault').style('stroke-width', wide);
const volcanoMarks = (m, size) => m.svg.append('g').selectAll('path').data(rows('volcanoes')).join('path').attr('d', d3.symbol(d3.symbolTriangle, size)()).attr('transform', (r) => 'translate(' + m.p([r.lon, r.lat]).map((v) => v.toFixed(1)) + ')').attr('class', 'hz-vol');
dash.draw('hz-map', (el) => {
  fill(); if (!now) { frame(el, 'typhoons'); return; }
  const m = base(el, BOX[state.isle], {aria: 'Map of the Philippines with mapped plants and substations, and the area ' + full(now) + ' covered with typhoon-force winds'}), R = 6371;
  const shape = (q, k) => { if (!Math.max(...q[k])) return null; return d3.line()([0, 1, 2, 3].flatMap((c) => d3.range(0, 91, 15).map((t) => { const g = (c * 90 + t) * Math.PI / 180, r = q[k][c] * 1.852; return m.p([q[2] + r * Math.sin(g) / 111.32 / Math.cos(q[1] * Math.PI / 180), q[1] + r * Math.cos(g) / 110.574]); }))) + 'Z'; };
  const swath = m.svg.append('g').attr('class', 'hz-swath').selectAll('path').data(steps(now)).join('path').attr('d', (q) => shape(q, 5));
  m.svg.append('g').attr('class', 'hz-lines').selectAll('path').data(rows('routes').filter((r) => !r.sea && ['500', '350', '230', '138'].includes(bandOf(r)))).join('path').attr('d', (r) => m.line(r.pts));
  if (on.fault) faultLines(m, 1.3);
  const gale = m.svg.append('path').attr('class', 'hz-gale'), eye = m.svg.append('path').attr('class', 'hz-now'), track = m.svg.append('path').attr('class', 'hz-track');
  const data = places().map((p, i) => ({...p, i})).filter((p) => (p.kind === 'plant' || p.kind === 'sub') && (state.isle === 'all' || p.r.grid === state.isle)).sort((a, b) => (b.r.mw || 0) - (a.r.mw || 0));
  const marks = m.svg.append('g').selectAll('path').data(data).join('path').attr('d', (q) => d3.symbol(q.kind === 'sub' ? d3.symbolSquare : d3.symbolCircle, q.kind === 'sub' ? 9 : 16 + q.r.mw * .12)()).attr('transform', (q) => 'translate(' + m.p([q.r.lon, q.r.lat]).map((v) => v.toFixed(1)) + ')').style('stroke', 'var(--n052229)').style('stroke-width', .7);
  if (on.volcano) volcanoMarks(m, 46);
  made = {shape, swath, now: eye, gale, track, marks, path: (h) => m.line(h.map((q) => [q[2], q[1]]))}; move();
});
dash.draw('hz-rank', (el) => {
  tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === rank))); means.textContent = RANK[rank][1];
  const all = places(), prov = rows('provinces'), v = new Map();
  if (!all.length || !prov.length) { frame(el, 'provinces'); return; }
  if (rank === 'wind') prov.forEach((p, i) => { if (p.typhoons) v.set(i, p.typhoons); });
  else all.forEach((p) => { if (p.kind === 'plant' && (rank === 'fault' ? p.x.f <= FAULT_KM : p.x.v <= VOLCANO_KM)) v.set(p.x.p, (v.get(p.x.p) || 0) + p.r.mw); });
  const a = [...v].map(([i, n]) => ({name: prov[i].name, grid: prov[i].grid, n})).filter((r) => state.isle === 'all' || r.grid === state.isle).sort((x, y) => y.n - x.n || d3.ascending(x.name, y.name)).slice(0, 10), unit = rank === 'wind' ? '' : ' MW';
  el.replaceChildren(); if (!a.length) { el.append(make('p', 'pg-sub', 'None in ' + NAMES[state.isle] + '.')); return; }
  const top = a[0].n, ul = make('ol', 'hz-bars'); a.forEach((r) => { const li = make('li'), b = button('', () => area.pick(r.name, true)), i = make('i'); i.style.width = Math.max(1, r.n / top * 100) + '%'; b.append(make('span', '', r.name), make('b', '', f0(r.n) + unit), i); li.append(b); ul.append(li); }); el.append(ul);
});
LIVE.push('hz-map', 'hz-rank', 'g9');
dash.draw('g9', (el) => { const s = places().length ? sum(state.isle) : null; el.textContent = s && s.mw ? f0(s.fault / s.mw * 100) + '% of mapped plant capacity ' + (state.isle === 'all' ? 'nationwide' : 'in ' + NAMES[state.isle]) + ' is within ' + FAULT_KM + ' km of a mapped active fault. Replay a typhoon over the rest.' : ''; });
return {note, short, of, places, storm, storms, reach, tally, sum, full, base, faultLines, volcanoMarks, faultName, kmText, FAULT_KM, VOLCANO_KM, SPAN, pick: (s, go_) => { fill(); choose(s); if (go_) run(); }};
})();
