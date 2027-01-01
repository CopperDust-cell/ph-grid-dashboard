/* The frame around the map: its title, the type list, the islands with their own power and the undersea links.
   It moves the map's own controls into place. Needs app.js, map.js, explore.js and friendly.js. */
(() => {
const map = document.getElementById('map'); if (!map) return;
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const rows = (id) => { const g = dash.data(id); return g.status === 'ok' && g.data ? g.data : []; };
const q = (s) => map.querySelector(s), part = (cls, ...kids) => { const e = make('div', cls); e.append(...kids.filter(Boolean)); return e; };
const title = (tag, text, fil) => { const h = make(tag, tag === 'h2' ? 'ps-title' : 'ps-h', text), f = make('span', 'fil', fil); f.lang = 'fil'; h.append(f); return h; };
const drawn = (name, tag = 'p', cls = '') => { const e = make(tag, cls); e.dataset.draw = name; return e; };
const where = () => state.isle === 'all' ? 'nationwide' : 'in ' + NAMES[state.isle], mine = (g) => state.isle === 'all' || (g || '').split(' ').includes(state.isle);
const redraw = (name, fn) => { SHOW.push(name); LIVE.push(name); dash.draw(name, fn); };

// ---- the frame
const more = make('button', 'ps-more'), links = make('details', 'ps-links'), sum = make('summary'); more.type = 'button'; let every = false;
sum.append(title('h3', 'Undersea links', 'Mga kable sa ilalim ng dagat')); links.append(sum, drawn('ps-links', 'ul', 'ps-list')); links.open = matchMedia('(min-width:900px)').matches;
map.append(
  part('ps-head', part('ps-plate', title('h2', 'Power, island by island', 'Kuryente, isla por isla'), drawn('ps-say')), q('.wl-find')),
  part('ps-ctl', q('.wl-layers'), q('#only')),
  part('ps-mid', q('.wl-stage'), q('#years'), q('#pick'), q('.wl-tip')),
  part('ps-key ps-plate', drawn('ps-types', 'h3', 'ps-h'), q('.wl-key2'), drawn('ps-mix', 'p', 'ps-note'), q('.wl-lines')),
  part('ps-own ps-plate', title('h3', 'Islands with their own power', 'Mga islang may sariling kuryente'), drawn('ps-own-say', 'p', 'ps-note'), drawn('ps-tiles', 'div', 'ps-tiles'), more, links),
  part('ps-foot', q('#wind-note'), q('details.wl-how')));
map.classList.add('ps'); q('details.wl-how').open = matchMedia('(min-width:1100px)').matches;
const dots = make('span', 'ps-new', 'Planned link'), dot = make('i'); dot.style.cssText = '--w:2px;--c:var(--cable);--s:dotted'; dots.prepend(dot); q('.wl-lines').append(dots);

// ---- words that follow the layer and the island
const LAYER = {running: 'Built so far', committed: 'Firm plans', indicative: 'Early plans', offgrid: 'Off-grid plants', wires: 'Voltage'};
const total = () => d3.sum(Object.entries(friendly.typeMW()), ([f, v]) => f === 'Storage' ? 0 : v);
redraw('ps-say', (el) => {
  map.dataset.layer = state.layer;
  const gw = f1(total() / 1000) + ' GW';
  el.textContent = !rows('isle_cap').length ? '' : {
    running: gw + ' of plants built ' + where() + ', on DOE’s list for 30 September 2026.', committed: gw + ' of firm plans ' + where() + '. Some are already being built.',
    indicative: gw + ' of early plans ' + where() + '. These aren’t certain to be built.', offgrid: 'Islands that make their own power, with no line to the main grids.', wires: 'Power lines, substations and undersea links, built and planned.'}[state.layer];
});
redraw('ps-types', (el) => { el.textContent = LAYER[state.layer]; const v = total(); if (state.layer !== 'wires' && v) el.append(make('b', '', bigMW(v))); });
redraw('ps-mix', (el) => {
  const c = rows('isle_cap').filter((r) => r.isle === state.isle && r.fuel !== 'Storage'), m = rows('isle_mix').find((r) => r.isle === state.isle), fossil = 100 * d3.sum(c.filter((r) => r.fuel === 'Coal' || r.fuel === 'Oil'), (r) => r.mw) / d3.sum(c, (r) => r.mw);
  el.hidden = state.layer === 'wires';
  el.textContent = state.layer === 'running' && m && c.length ? 'Coal and oil are ' + f0(fossil) + '% of what’s built ' + where() + '. They made ' + f0(m.coal_oil_pct) + '% of the power in 2025. Storage isn’t in the total.' : state.layer === 'offgrid' ? 'Counting only the plants mapped here.' : 'DOE’s totals. Storage isn’t counted in the sum.';
});

// ---- island shapes, cut from the map's own outline
const SHAPE = {'Masbate': [123.1, 11.6, 124.2, 12.75], 'Palawan': [117.1, 8.15, 119.75, 11.45], 'Busuanga and Coron': [119.8, 11.6, 120.4, 12.4], 'Mindoro': [120.25, 12.18, 121.6, 13.6], 'Catanduanes': [124, 13.5, 124.5, 14.2], 'Marinduque': [121.78, 13.15, 122.2, 13.6], 'Romblon, Tablas and Sibuyan': [121.88, 12.05, 122.75, 12.7],
  'Batanes': [121.75, 20.2, 122.1, 20.9], 'Polillo': [121.8, 14.6, 122.1, 15.1], 'Siquijor': [123.4, 9.05, 123.75, 9.35], 'Semirara and Caluya': [121.3, 11.95, 121.45, 12.15], 'Basilan': [121.75, 6.35, 122.4, 6.8], 'Sulu': [120.45, 5.45, 121.45, 6.4], 'Tawi-Tawi': [119.4, 4.6, 120.3, 5.4]};
const NICK = {'Busuanga and Coron': 'Coron', 'Romblon, Tablas and Sibuyan': 'Romblon', 'Semirara and Caluya': 'Semirara', 'Zamboanga islands': 'Zamboanga isles'};
const shape = (name) => {
  const b = SHAPE[name], svg = d3.create('svg').attr('aria-hidden', 'true').attr('viewBox', '0 0 48 48').attr('width', 48).attr('height', 48), list = !b ? [] : (window.PHGEO || []).filter(([g, c]) => g === 'O' && c[0] > b[0] && c[0] < b[2] && c[1] > b[1] && c[1] < b[3]).map((d) => d[1]);
  if (!list.length) { svg.selectAll('circle').data([[17, 20, 4], [28, 27, 5.5], [33, 16, 2.6]]).join('circle').attr('cx', (d) => d[0]).attr('cy', (d) => d[1]).attr('r', (d) => d[2]); return svg.node(); }
  const all = list.flat(), [x0, x1] = d3.extent(all.filter((v, i) => i % 2 === 0)), [y0, y1] = d3.extent(all.filter((v, i) => i % 2)), c = Math.cos((y0 + y1) / 2 * Math.PI / 180), k = 42 / Math.max((x1 - x0) * c, y1 - y0), at = (i, a) => ((a[i] - (x0 + x1) / 2) * c * k + 24).toFixed(1) + ',' + (24 - (a[i + 1] - (y0 + y1) / 2) * k).toFixed(1);
  svg.append('path').attr('d', list.map((a) => 'M' + d3.range(0, a.length, 2).map((i) => at(i, a)).join('L') + 'Z').join('')); return svg.node();
};
redraw('ps-own-say', (el) => { const r = rows('offgrid_isle').find((x) => x.isle === state.isle); el.textContent = r ? 'DOE lists ' + f0(r.installed_mw) + ' MW of off-grid plants ' + where() + '. Each island shows only the plants mapped here. ' + f0(r.running) + ' community microgrids also run.' : ''; });
const fresh = (el, now) => { const was = el.dataset.now; el.dataset.now = now; return was !== now; }; // the clock redraws these often
redraw('ps-tiles', (el) => {
  const list = rows('offgrid_list').filter((r) => mine(r.grid)); if (!fresh(el, [state.isle, every, list.length].join())) return;
  const had = el.contains(document.activeElement) ? [...el.children].indexOf(document.activeElement) : -1;
  el.replaceChildren(...list.slice(0, every ? 99 : 6).map((r) => { const b = make('button'); b.type = 'button'; b.append(shape(r.island), make('span', '', NICK[r.island] || r.island), ' ', make('b', '', mwText(r.mw) + ' MW')); b.title = r.island; b.addEventListener('click', () => explore.island(r)); return b; }));
  if (had >= 0 && el.children[had]) el.children[had].focus({preventScroll: true});
  more.hidden = list.length <= 6; more.textContent = every ? 'Show fewer' : 'Show all ' + list.length; more.setAttribute('aria-expanded', String(every));
});
more.addEventListener('click', () => { every = !every; dash.draw('ps-tiles'); });
redraw('ps-links', (el) => {
  if (!fresh(el, [state.isle, rows('cables').length, rows('planned_cables').length].join())) return;
  const item = (r) => { const li = make('li'), b = make('button', r.year ? 'soon' : ''), i = make('i'); i.setAttribute('aria-hidden', 'true'); b.type = 'button'; b.append(i, make('span', '', r.cable), ' ', make('b', '', r.year || linkSize(r))); b.addEventListener('click', () => explore.show(r)); li.append(b); return li; };
  const now = rows('cables').filter((r) => mine(r.grids)).sort((a, b) => b.mw - a.mw), soon = rows('planned_cables').filter((r) => mine(r.grids)).sort((a, b) => parseInt(a.year, 10) - parseInt(b.year, 10));
  el.replaceChildren(...now.map(item), ...(soon.length ? [make('li', 'ps-soon', 'Planned, not built yet')] : []), ...soon.map(item));
});
})();
