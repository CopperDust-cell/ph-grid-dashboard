/* Ways to explore: search, the details card, the target-year slider, map zoom buttons and the section bar.
   Needs app.js and map.js. Other files call explore.show(record), .island(row), .company(name), .fuel(name, grid), .planned(...), .time(slot, grid) and .search(text). */
const explore = (() => {
const $ = (id) => document.getElementById(id), rows = (id) => { const g = dash.data(id); return g.status === 'ok' && g.data ? g.data : []; };
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const redraw = () => { go(); refilter(); };

// ---- what a record is
const f4 = (v) => v.toFixed(4);
const layerOf = (r) => r.sub || (r.cable && r.year) ? 'wires' : r.kind || r.cable ? 'running' : r.tech || r.island ? 'offgrid' : r.status === 'committed' || r.status === 'indicative' ? r.status : 'running';
const sizeOf = (r) => r.sub ? kvText(r) : r.kind ? r.kind : r.cable ? linkSize(r) : r.tech ? (r.kw == null ? 'Size not stated' : kwText(r.kw) + ' kW') : mwText(r.mw) + ' MW';
const stateOf = (r) => r.sub ? 'Substation' : r.cable ? (r.year ? 'Planned undersea link, not built' : 'Undersea cable') : r.kind ? '' : r.tech ? {running: 'Existing microgrid', building: 'Microgrid being built', awarded: 'Microgrid awarded, not built'}[r.status] : r.island ? 'Existing, off-grid' : r.status === 'committed' ? 'Firm plan (DOE: committed)' : r.status === 'indicative' ? 'Early plan (DOE: indicative)' : 'Existing';

// ---- moving the page to something
function show(r, scroll = true) {
  Object.assign(state, {co: null, fuel: null, year: null, kv: null, pick: r});
  if (!(r.island && state.layer === 'running' && r.lat < 19)) state.layer = layerOf(r); // Batanes only fits on the off-grid map
  const in_ = r.grids ? r.grids.split(' ') : [r.grid];
  if (state.isle !== 'all' && !in_.includes(state.isle)) state.isle = 'all';
  redraw(); mapView.refresh(); if (r.cable) mapView.fit([r]); else mapView.fly(r); if (scroll) toMap();
}
function filter(o, scroll = true) { Object.assign(state, {co: null, fuel: null, year: null, kv: null, pick: null}, o); redraw(); mapView.reset(); if (scroll) toMap(); }
function island(row) { const list = rows('offgrid_plants').filter((p) => p.island === row.island); filter({layer: 'offgrid', isle: state.isle === 'all' || state.isle === row.grid ? state.isle : 'all'}); mapView.fit(list); }
function company(name) { const r = rows('owners').find((o) => o.group === name && o.isle === state.isle) || {}; filter({co: name, layer: ['running', 'committed', 'indicative'].find((k) => r[k]) || 'running', isle: r.group ? state.isle : 'all'}); }
const fuel = (name, isle) => filter({fuel: name, layer: 'running', isle: isle || 'all'});
const wires = (kv, isle) => { filter({layer: 'wires', isle: isle || 'all'}); if (kv) { state.kv = kv; refilter(); } };
const planned = (name, isle, layer) => filter({fuel: name || null, layer: layer || 'committed', isle: isle || 'all'});
function place(p) {
  const on = p.recs.filter((r) => layerOf(r) === state.layer), layer = on.length ? state.layer : layerOf(p.recs[0]), list = p.recs.filter((r) => layerOf(r) === layer);
  filter({layer}); mapView.fit(list);
}
function time(slot, isle) { stop(); state.mode = 'hold'; state.slot = slot; if (isle) state.isle = isle; go(); $('now').scrollIntoView({behavior: calmly() ? 'auto' : 'smooth', block: 'start'}); }

// ---- the details card
function whatIf(r) {
  const w = rows('week').find((x) => x.key === r.grid), now = isNow() ? cur() : null; if (!w || !now) return '';
  const a = w.supply_low - now[r.grid], b = a - r.mw, side = (v) => v < 0 ? '≈' + gw(-v) + ' GW short' : '≈' + gw(v) + ' GW spare';
  return 'If all ' + f0(r.mw) + ' MW stopped at ' + hhmm(state.slot) + ', ' + NAMES[r.grid] + ' would go from ' + side(a) + ' to ' + side(b) + '.';
}
let asked = false;
function card(focus) {
  const box = $('pick'), r = state.pick; box.hidden = !r; box.replaceChildren(); if (!r) return;
  const top = make('div', 'wl-pick-top'), name = make('h3', '', r.cable ? linkName(r) : r.name), shut = make('button', '', 'Close'); name.tabIndex = -1; shut.type = 'button'; shut.addEventListener('click', () => { pick(null); $('find').focus({preventScroll: true}); });
  if (r.fuel) top.append(mark(r.fuel)); top.append(name, shut); box.append(top);
  const what = [sizeOf(r) + (r.fuel ? ' ' + (r.tech || r.fuel).toLowerCase() : ''), stateOf(r)].filter(Boolean).join(' · '); box.append(make('p', 'wl-pick-size', what));
  const dl = make('dl'), row = (k, v) => { if (v) { dl.append(make('dt', '', k), make('dd', '', v)); } };
  row('Company', r.company); row(r.cable ? 'Landing points' : 'Place', r.landing || r.place); row('Target year', r.year); row('Run by', r.operator); row('Position', r.sub && f4(r.lat) + '° N, ' + f4(r.lon) + '° E'); row('Voltage', !r.sub && r.kv && (/ DC$/.test(r.kv) ? r.kv.replace(' DC', ' kV DC') : r.kv + ' kV')); row('Under the sea', r.sea_km && r.sea_km + ' km'); row('Homes served', r.homes && f0(r.homes)); row('Source', (r.status || r.since || r.year) && !r.tech && r.source);row('Battery', r.battery_kwh && f0(r.battery_kwh) + ' kWh'); row('Availability', !r.sub && !r.kind && !r.cable && !r.tech && !r.island && !r.status && avail.note(r.name)); row('Hazards', hazard.short(r)); row('Note', r.note); row('Source', r.sub ? 'OpenStreetMap volunteers, April 2019 copy' : r.source);
  box.append(dl);
  const news = r.news || r.note || (overdue(r) ? 'Its ' + dueBy(r) + ' target has passed. DOE’s newest list that we could open gives no later date.' : '');
  if (news && !r.tech) { const p = make('p', 'wl-latest', news), link = r.news_url || r.url; if (link) { const a = make('a', '', 'Source'); a.href = link; a.target = '_blank'; a.rel = 'noopener'; p.append(' ', a); } box.append(p); }
  const acts = make('div', 'wl-ctl'), add = (text, fn) => { const b = make('button', '', text); b.type = 'button'; b.addEventListener('click', fn); acts.append(b); return b; };
  if (!r.kind && !r.cable) {
    if (mapView.t.k < 3) add('Zoom in', () => mapView.fly(r));
    (r.groups || '').split('; ').filter(Boolean).slice(0, 2).forEach((g) => add('All ' + g + ' sites', () => company(g)));
    if (r.sub) { const a = make('a', 'wl-link', 'See it on OpenStreetMap'); a.href = 'https://www.openstreetmap.org/?mlat=' + r.lat + '&mlon=' + r.lon + '#map=17/' + r.lat + '/' + r.lon; a.target = '_blank'; a.rel = 'noopener'; acts.append(a); }
    if (r.fuel && !r.tech) add('Only ' + r.fuel.toLowerCase(), () => filter({fuel: r.fuel, layer: state.layer}, false));
  }
  if (!r.sub && !r.kind && !r.cable && !r.tech && !r.island && !r.status && r.fuel !== 'Storage' && whatIf(r)) {
    const b = add('What if it stopped?', () => { asked = !asked; card(); $('pick').querySelector('[aria-expanded]').focus(); }); b.setAttribute('aria-expanded', String(asked));
    if (asked) { const p = make('p', 'wl-what'); p.dataset.draw = 'what-if'; p.textContent = whatIf(r); box.append(acts, p, make('p', 'wl-cap', 'A rough idea only. It assumes the plant was running in full and that DOE’s supply figure counted it.')); }
  }
  if (!acts.parentNode && acts.children.length) box.append(acts);
  if (focus) name.focus({preventScroll: true});
}
LIVE.push('what-if'); dash.draw('what-if', (el) => { if (state.pick) el.textContent = whatIf(state.pick); });
let drawn = null, slide = null;
SHOW.push('pick'); dash.draw('pick', () => { if (state.pick !== drawn) { drawn = state.pick; asked = false; card(); } });
function pick(r) {
  if (!r && !state.pick) return; state.pick = r; drawn = r; asked = false; card(); mapView.refresh();
  clearTimeout(slide); if (r) slide = setTimeout(() => $('pick').scrollIntoView({behavior: calmly() ? 'auto' : 'smooth', block: 'nearest'}), 380); // wait, in case this tap starts a double-tap
}
mapView.onPick = pick;
// a picked plant that the new view doesn't show is let go
dash.onData(() => { drawn = null; });
const letGo = () => { const r = state.pick; if (r && ((state.isle !== 'all' && !(r.grids || r.grid || '').split(' ').includes(state.isle)) || (!r.kind && !r.cable && !(r.island && state.layer === 'running') && layerOf(r) !== state.layer) || (r.kind && state.layer !== 'running'))) { state.pick = null; drawn = null; card(); mapView.refresh(); } };
document.querySelectorAll('[data-isle-pick],[data-layer]').forEach((b) => b.addEventListener('click', letGo));

// ---- zoom buttons
$('zoom-in').addEventListener('click', () => mapView.by(2)); $('zoom-out').addEventListener('click', () => mapView.by(.5)); $('zoom-all').addEventListener('click', () => mapView.reset());

// ---- target years for planned projects
const FIRST = 2026; let yearTimer = null;
const lastYear = () => d3.max(rows('sites').filter((r) => r.status === state.layer), (r) => isFinite(dueBy(r)) ? dueBy(r) : 0) || 2035;
const endYears = () => { clearInterval(yearTimer); yearTimer = null; $('year-play').textContent = 'Play the years'; };
SHOW.push('years'); LIVE.push('years');
dash.draw('years', () => {
  const on = planLayer(); $('years').hidden = !on; if (!on) { endYears(); return; }
  const top = lastYear(), i = $('year'), mine = rows('sites').filter((r) => r.status === state.layer && shown(r) && (state.isle === 'all' || r.grid === state.isle)), due = mine.filter(onMap), late = mine.filter(overdue), g = (a) => f1(d3.sum(a, (r) => r.mw) / 1000);
  i.min = FIRST; i.max = top + 1; i.value = state.year == null ? top + 1 : state.year;
  const name = state.year == null ? 'all years' : 'up to ' + state.year; $('year-name').textContent = name; i.setAttribute('aria-valuetext', name);
  $('year-say').textContent = state.year == null ? f0(mine.length) + ' mapped sites, ' + g(mine) + ' GW, with or without a date.' + (late.length ? ' ' + f0(late.length) + ' of them (' + g(late) + ' GW) had a target that has passed.' : '') : f0(due.length) + ' of ' + f0(mine.length) + ' mapped sites, ' + g(due) + ' of ' + g(mine) + ' GW.';
});
const setYear = (y) => { state.year = y > lastYear() ? null : y; dash.draw('map'); dash.draw('years'); };
$('year').addEventListener('input', () => { endYears(); setYear(Number($('year').value)); });
$('year-play').addEventListener('click', () => {
  if (yearTimer) { endYears(); return; }
  setYear(FIRST); $('year-play').textContent = 'Pause';
  yearTimer = setInterval(() => { setYear((state.year || FIRST) + 1); if (state.year == null) endYears(); }, 1000);
});

// ---- search
const PROVINCES = 'Abra|Agusan del Norte|Agusan del Sur|Aklan|Albay|Antique|Apayao|Aurora|Basilan|Bataan|Batanes|Batangas|Benguet|Biliran|Bohol|Bukidnon|Bulacan|Cagayan|Camarines Norte|Camarines Sur|Camiguin|Capiz|Catanduanes|Cavite|Cebu|Cotabato|Davao de Oro|Davao del Norte|Davao del Sur|Davao Occidental|Davao Oriental|Davao City|Dinagat|Guimaras|Ifugao|Ilocos Norte|Ilocos Sur|Iloilo|Isabela|Kalinga|La Union|Laguna|Lanao del Norte|Lanao del Sur|Leyte|Maguindanao|Marinduque|Masbate|Metro Manila|Misamis Occidental|Misamis Oriental|Mountain Province|Negros Occidental|Negros Oriental|Northern Samar|Eastern Samar|Nueva Ecija|Nueva Vizcaya|Occidental Mindoro|Oriental Mindoro|Palawan|Pampanga|Pangasinan|Quezon|Quirino|Rizal|Romblon|Samar|Sarangani|Siquijor|Sorsogon|South Cotabato|Southern Leyte|Sultan Kudarat|Sulu|Surigao del Norte|Surigao del Sur|Tarlac|Tawi-Tawi|Zambales|Zamboanga City|Zamboanga del Norte|Zamboanga Sibugay'.split('|');
let index = null, from = null;
function build() {
  if (index && from === rows('stations')) return index;
  const recs = [...rows('stations'), ...rows('offgrid_plants'), ...rows('sites'), ...rows('microgrids'), ...rows('infra').filter((r) => r.lat)].map((r) => ({type: 'plant', name: r.name, rec: r, mw: r.kw != null ? r.kw / 1000 : r.mw || 0, n: ' ' + norm(r.name), key: ' ' + norm([r.name, r.company, r.groups || '', r.place, r.island || ''].join(' ')),
    sub: [sizeOf(r) + (r.fuel ? ' ' + (r.tech || r.fuel).toLowerCase() : ''), r.place, r.status === 'committed' ? 'firm plan' : r.status === 'indicative' ? 'early plan' : ''].filter(Boolean).join(' · ')}));
  const subs = rows('subs').filter((r) => r.named).map((r) => ({type: 'sub', name: r.name, rec: r, mw: 0, n: ' ' + norm(r.name), key: ' ' + norm(r.name + ' ' + r.operator), sub: [kvText(r), r.operator].filter(Boolean).join(', ')}));
  const near = recs.map((x) => [' ' + norm(x.rec.place) + ' ', x.rec]);
  const places = PROVINCES.map((p) => { const k = ' ' + norm(p) + ' ', list = near.filter(([w]) => w.includes(k) && !(p === 'Quezon' && w.includes(' quezon city '))).map(([, r]) => r); return {type: 'place', name: p, recs: list, n: ' ' + norm(p), key: ' ' + norm(p), sub: list.length + (list.length === 1 ? ' site' : ' plants and projects')}; }).filter((p) => p.recs.length);
  const firms = rows('owners').filter((o) => o.isle === 'all').map((o) => ({type: 'company', name: o.group, n: ' ' + norm(o.group), key: ' ' + norm(o.group), sub: 'Company group · ' + f0(o.running) + ' MW existing'}));
  const cables = [...rows('cables'), ...rows('planned_cables')].map((c) => ({type: 'plant', name: linkName(c), rec: c, mw: c.mw || 0, n: ' ' + norm(linkName(c)), key: ' ' + norm(c.cable + ' undersea cable link ' + (c.landing || '')), sub: (c.year ? 'Planned undersea link · ' + c.year : 'Undersea cable · ' + linkSize(c))}));
  if (rows('stations').length) { index = [...firms, ...places, ...recs, ...cables, ...subs]; from = rows('stations'); }
  return index || [];
}
function search(text, most = 7) {
  const q = norm(text), want = q.split(' ').filter(Boolean); if (!q) return [];
  const score = (x) => (x.n === ' ' + q ? 90 : 0) + (x.n.startsWith(' ' + q) ? 60 : want.every((w) => x.n.includes(' ' + w)) ? 40 : 0) + (x.type === 'plant' ? 0 : x.type === 'sub' ? (/\bsub ?station\b/.test(q) ? 12 : -30) : 25) + (x.type === 'plant' && !x.rec.status ? 8 : 0) + Math.min(14, Math.log2(1 + (x.mw || 0)) * 1.3);
  return build().filter((x) => want.every((w) => x.key.includes(' ' + w))).map((x) => [score(x), x]).sort((a, b) => b[0] - a[0]).slice(0, most).map((x) => x[1]);
}
const open = (x) => x.type === 'company' ? company(x.name) : x.type === 'place' ? place(x) : show(x.rec);
const find = $('find'), menu = $('find-list'); let hits = [], on = -1;
const shutMenu = () => { menu.hidden = true; find.setAttribute('aria-expanded', 'false'); find.removeAttribute('aria-activedescendant'); on = -1; };
const point = (i) => { on = i; [...menu.children].forEach((li, n) => li.setAttribute('aria-selected', String(n === i))); if (i >= 0) { find.setAttribute('aria-activedescendant', 'find-' + i); menu.children[i].scrollIntoView({block: 'nearest'}); } };
function choose(x) { find.value = ''; shutMenu(); find.blur(); open(x); }
find.addEventListener('input', () => {
  hits = search(find.value); on = -1; if (!norm(find.value)) { shutMenu(); return; }
  menu.replaceChildren(...(hits.length ? hits.map((x, i) => {
    const li = make('li'); li.id = 'find-' + i; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', 'false');
    const t = make('span', '', x.name); t.append(make('small', '', x.sub)); li.append(x.rec && x.rec.fuel ? mark(x.rec.fuel) : make('i', 'wl-dot ' + x.type), t);
    li.addEventListener('pointerdown', (e) => e.preventDefault()); li.addEventListener('click', () => choose(x)); return li;
  }) : [make('li', 'none', 'Nothing on this page matches. Try a shorter word.')]));
  menu.hidden = false; find.setAttribute('aria-expanded', 'true');
});
find.addEventListener('keydown', (e) => {
  if (menu.hidden || !hits.length) { if (e.key === 'Escape') { find.value = ''; shutMenu(); } return; }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); point((on + (e.key === 'ArrowDown' ? 1 : on < 0 ? 0 : -1) + hits.length) % hits.length); }
  else if (e.key === 'Enter') { e.preventDefault(); choose(hits[Math.max(0, on)]); }
  else if (e.key === 'Escape') { e.preventDefault(); shutMenu(); }
});
find.addEventListener('blur', () => setTimeout(shutMenu, 120));
document.querySelector('.wl-find').addEventListener('submit', (e) => { e.preventDefault(); if (hits.length && !menu.hidden) choose(hits[0]); });

// ---- the section bar, shown once the grid buttons scroll away
const bar = $('bar'), chips = $('bar-chips'), isle = $('bar-isle');
const SECTIONS = [['now', 'Demand'], ['map', 'Map'], ['mix', 'Power mix'], ['panel', 'Today'], ['frequency', 'Frequency'], ['why', 'Why it matters'], ['g-brownout', 'Brownouts'], ['g-price', 'Prices'], ['g-plants', 'Plants and lines'], ['g-area', 'Your province'], ['g-hazard', 'Disaster response'], ['g-avail', 'Plant availability'], ['g-supply', 'Supply and alerts'], ['g-use', 'Power use since 1980'], ['g-future', 'Future demand'], ['g-plans', 'New plants'], ['g-islands', 'Islands'], ['g-owners', 'Owners'], ['g-co2', 'CO₂ estimates'], ['g-2025', '2025'], ['official', 'Sources']];
const jump = SECTIONS.filter(([id]) => $(id)).map(([id, text]) => { const b = make('button', '', text); b.type = 'button'; b.addEventListener('click', () => { const g = $(id); if (g.matches('details')) friendly.open(g); friendly.reveal(g); }); return {id, b}; });
chips.append(...jump.map((j) => j.b));
isle.addEventListener('change', () => { state.isle = isle.value; go(); letGo(); });
LIVE.push('bar-isle'); dash.draw('bar-isle', (el) => { el.value = state.isle; });
let ticking = false, here = null;
function spy() {
  ticking = false; const show = document.querySelector('.wl-isles').getBoundingClientRect().bottom < 0; bar.hidden = !show; document.documentElement.classList.toggle('scrolled', show); if (!show) { here = null; return; }
  const now = jump.map((j) => [j, $(j.id).getBoundingClientRect()]).filter(([, r]) => r.height).sort((a, b) => a[1].top - b[1].top || a[1].left - b[1].left), past = now.filter(([, r]) => r.top <= 90 && r.bottom > 60), at = (past.at(-1) || now[0])[0];
  if (at === here) return; here = at; jump.forEach((j) => j === at ? j.b.setAttribute('aria-current', 'true') : j.b.removeAttribute('aria-current'));
  chips.scrollTo({left: at.b.offsetLeft - (chips.clientWidth - at.b.offsetWidth) / 2, behavior: calmly() ? 'auto' : 'smooth'});
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, {passive: true});
return {show, island, company, fuel, wires, planned, time, search, open, place};
})();
