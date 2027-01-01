/* The map: islands, lines, undersea cables, plants and project sites, with zoom. Needs app.js.
   explore.js sets mapView.onPick and uses mapView.fly, fit, by and reset. */
const TINT = {L: '#2a6f63', V: '#2f8068', M: '#3d7a5c', O: '#406973', X: '#7a5f9e'}, LAND = {luz: 'L', vis: 'V', min: 'M'};
const VIEW = {all: [[116.9, 4.9], [127.0, 19.2]], luz: [[119.4, 12.2], [124.6, 19.2]], vis: [[121.6, 8.75], [126.0, 12.8]], min: [[121.6, 5.3], [126.8, 10.05]]};
const OFFVIEW = {all: [[116.9, 4.45], [127.0, 20.95]], luz: [[116.9, 7.7], [126.0, 20.95]], vis: [[121.1, 8.75], [126.0, 12.8]], min: [[118.1, 4.45], [126.9, 10.05]]};
const OFFPLACES = [['Batanes', 122.2, 20.35, 0], ['Polillo', 122.2, 14.75, 0], ['Catanduanes', 123.9, 14.4, 0], ['Marinduque', 122.02, 13.6, 0], ['Mindoro', 120.2, 13.0, 1], ['Romblon', 122.75, 12.62, 0], ['Masbate', 124.1, 12.35, 0], ['Coron', 119.75, 12.2, 1], ['Palawan', 119.15, 9.2, 0], ['Siquijor', 123.75, 9.0, 0], ['Basilan', 122.4, 6.45, 0], ['Sulu', 121.5, 5.85, 0], ['Tawi-Tawi', 120.2, 4.95, 0]];
const PLACES = {
  luz: [['Laoag', 120.50, 18.2, 1], ['Manila', 121.02, 14.69, 0], ['Naga', 123.3, 13.72, 0], ['Tuguegarao', 121.83, 17.61, 0]],
  vis: [['Panay', 122.42, 11.28, 2], ['Negros', 122.72, 9.72, 2], ['Cebu', 124.1, 10.6, 0], ['Bohol', 124.2, 9.86, 2], ['Leyte', 124.93, 10.75, 0], ['Samar', 125.25, 11.98, 2]],
  min: [['Zamboanga', 122.18, 6.86, 0], ['Cagayan de Oro', 124.6, 8.36, 2], ['Butuan', 125.62, 9.05, 0], ['Davao', 125.72, 7.05, 0], ['General Santos', 125.02, 6.32, 1]]
};
const KV = {500: ['#f3eedd', 2.4], 350: ['var(--cable)', 1.8], 230: ['#a9c4be', 1.5], 138: ['#8fb0ab', .9], 115: ['#8fb0ab', .9]};
const LABEL = {'Luzon to Visayas': [-1, 0], 'Mindanao to Visayas': [-1, 0], 'Leyte to Cebu': [0, -1], 'Cebu to Negros, north': [-1, -.35], 'Cebu to Negros, south': [1, .5], 'Negros to Panay': [1, -.6], 'Cebu to Bohol': [1, 1], 'Leyte to Bohol': [1, .8]};
const SRC = ['stations', 'sites', 'infra', 'lines', 'routes', 'subs', 'cables', 'offgrid_plants', 'microgrids'];
const shown = (d) => d.sub ? !state.kv || bandOf(d) === state.kv : (!state.fuel || d.fuel === state.fuel) && (!state.co || (d.groups || '').split('; ').includes(state.co));
// The last year a project's phases are due. Projects with no date count only under "All years".
const dueBy = (d) => { const y = /no date/i.test(d.year || '') ? null : String(d.year || '').match(/\d{4}/g); return y ? Math.max(...y.map(Number)) : Infinity; };
const planLayer = () => state.layer === 'committed' || state.layer === 'indicative';
const onMap = (d) => shown(d) && (state.year == null || !planLayer() || dueBy(d) <= state.year);
const mapView = {t: d3.zoomIdentity, onPick() {}, onMove() {}};
// Plants named on the whole-country view: short name, and which side has room for it
const HEADLINE = {'GNPower Dinginin': ['Dinginin', -1], 'Sual': ['Sual', -1], 'Ilijan': ['Ilijan', -1], 'Unified Leyte': ['Unified Leyte', 1], 'GNPower Kauswagan': ['Kauswagan', -1], 'Therma South, Davao': ['Therma South', -1]};
const calmly = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function buildMap(el, old) {
  el.replaceChildren();
  const isle = state.isle, all = isle === 'all', off = state.layer === 'offgrid', wires = state.layer === 'wires', W = Math.max(280, el.clientWidth), proj = d3.geoMercator().center([122.05, 12.25]).scale(1).translate([0, 0]);
  const [lo, hi] = (off ? OFFVIEW : VIEW)[isle], a = proj(lo), b = proj(hi), k = W / (b[0] - a[0]), H = Math.round((a[1] - b[1]) * k);
  proj.scale(k).translate([-a[0] * k, -b[1] * k]);
  const u = (W < 460 ? 1 : Math.min(1.3, W / 460)) * (document.documentElement.classList.contains('big') ? 1.14 : 1), z = all ? 1 : 1.5, mine = (g) => all || g === isle;
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img')
    .attr('aria-label', 'Map of ' + (all ? 'the Luzon, Visayas and Mindanao grids' : NAMES[isle]) + (off ? ' with off-grid plants and microgrids' : wires ? ' with transmission lines and substations' : ' with power stations, transmission lines and undersea cables'));
  const geo = svg.append('g').attr('class', 'wl-geo');
  geo.append('g').selectAll('path').data(window.PHGEO || []).join('path').attr('d', ([, c]) => {
    let s = ''; for (let i = 0; i < c.length; i += 2) { const p = proj([c[i], c[i + 1]]); s += (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); } return s + 'Z';
  }).style('fill', ([g]) => off ? (g === 'O' ? TINT.X : TINT.O) : all || g === LAND[isle] ? TINT[g] : TINT.O).style('stroke', 'var(--n052229)').style('stroke-width', .6);
  const get = (id) => { const g = dash.data(id); return g.status === 'ok' ? g.data : []; };
  const path = d3.line().x((p) => proj(p)[0]).y((p) => proj(p)[1]);
  // Mapped routes are drawn solid. A listed line without one is dashed, straight between its substations.
  const rank = ['none', 'local', '69', '138', '230', '350', '500'], runs = [];
  for (const [src, dash_] of [['lines', true], ['routes', false]]) d3.rollup(get(src).filter((r) => !r.routed && !r.sea && (wires || !['local', 'none', '69'].includes(bandOf(r)))), (v) => runs.push({band: bandOf(v[0]), grid: v[0].grid, dash: dash_, d: v.map((r) => path(r.pts)).join('')}), (r) => bandOf(r), (r) => r.grid);
  runs.sort((x, y) => rank.indexOf(x.band) - rank.indexOf(y.band) || y.dash - x.dash);
  const wire = geo.append('g').selectAll('path').data(runs).join('path').attr('d', (r) => r.d).style('fill', 'none').style('stroke-linejoin', 'round').style('stroke-linecap', (r) => r.dash ? 'butt' : 'round').style('stroke-dasharray', (r) => r.dash ? (wires ? '5 4' : '4 3') : null)
    .style('stroke', (r) => wires ? WIRES[r.band][1] : KV[r.band][0]).style('stroke-width', (r) => (wires ? WIRES[r.band][2] * (all ? .8 : 1.1) : KV[r.band][1] * (all ? .8 : 1.15)) * u);
  const wireSeen = (r) => (off ? .2 : mine(r.grid) ? (r.dash ? .75 : .95) : .25) * (wires && state.kv && r.band !== state.kv ? .12 : 1);
  const cables = get('cables'), on = (c) => all || c.grids.split(' ').includes(isle), wide = (c) => (all ? 2.2 : 3) + c.mw / (all ? 700 : 400);
  const cb = geo.append('g').selectAll('g').data(cables).join('g').style('opacity', (c) => off ? .25 : on(c) ? 1 : .3);
  cb.append('path').attr('d', (c) => path([c.a, c.b])).style('stroke', 'var(--n052229)').style('stroke-width', (c) => wide(c) + 4).style('stroke-linecap', 'round');
  cb.append('path').attr('d', (c) => path([c.a, c.b])).style('stroke', 'var(--cable)').style('stroke-opacity', .2).style('stroke-width', (c) => wide(c) + 7).style('stroke-linecap', 'round');
  cb.append('path').attr('class', 'sea').attr('d', (c) => path([c.a, c.b])).style('stroke', 'var(--cable)').style('stroke-width', wide).style('stroke-dasharray', all ? '3 2' : '6 4');
  const running = state.layer === 'running', open = state.layer === 'indicative';
  const st = (wires ? [...get('subs')].sort((x, y) => (y.kv[0] || 0) - (x.kv[0] || 0)) : running ? [...get('stations'), ...get('offgrid_plants')] : off ? [...get('offgrid_plants'), ...get('microgrids')] : get('sites').filter((d) => d.status === state.layer)).sort((x, y) => (y.mw || 0) - (x.mw || 0));
  const hollow = (d) => open || (off && d.status && d.status !== 'running');
  const ink = (d) => d.sub ? WIRES[bandOf(d)][1] : typeColor(d.fuel), shape = (d) => d.sub ? d3.symbol(d3.symbolSquare, area(d))() : typeShape(d.fuel, area(d));
  const area = (d) => (wires ? {500: 110, 230: 64, 138: 42, 69: 34}[bandOf(d)] * (all ? .62 : 1.3) || (all ? 11 : 26) : off ? (d.tech ? (all ? 16 : 34) : (all ? 42 : 80) + d.mw * (all ? 3 : 6)) : running ? (all ? 26 : 60) + d.mw * (all ? .1 : .2) : open ? (all ? 16 : 46) + d.mw * (all ? .05 : .11) : (all ? 24 : 60) + d.mw * (all ? .09 : .18)) * u * u;
  const marks = svg.append('g').selectAll('path').data(st).join('path').attr('d', shape)
    .style('fill', (d) => hollow(d) ? 'var(--n0a323c)' : ink(d)).style('fill-opacity', (d) => hollow(d) ? .55 : 1).style('stroke', (d) => hollow(d) ? ink(d) : 'var(--n052229)').style('stroke-width', (d) => hollow(d) ? (all ? 1.1 : 1.6) : all ? .9 : 1.2);
  const fuelAt = running ? get('infra').filter((d) => d.lat) : [], hexR = (all ? 4.6 : 7) * u;
  const hex = svg.append('g').selectAll('path').data(fuelAt).join('path').attr('d', 'M' + d3.range(6).map((i) => [Math.sin(i * Math.PI / 3) * hexR, -Math.cos(i * Math.PI / 3) * hexR].map((v) => v.toFixed(1)).join(',')).join('L') + 'Z')
    .style('fill', 'var(--n0a323c)').style('stroke', '#ffffff').style('stroke-width', all ? 1.3 : 1.8);
  const halo = (t, w) => t.style('paint-order', 'stroke').style('stroke', 'var(--n052229)').style('stroke-width', w).style('stroke-linejoin', 'round').style('font-variant-numeric', 'tabular-nums');
  const named = off ? [] : cables.filter((c) => all ? c.flow : on(c));
  const lab = halo(svg.append('g').selectAll('text').data(named).join('text'), 4).style('fill', 'var(--cable)').style('font-size', (all ? 12 : 12.5) * u + 'px').each(function (c) {
    const [dx, dy] = LABEL[c.cable] || [1, 0], gap = 12 * u;
    d3.select(this).attr('dx', dx * gap).attr('dy', dy * gap + 4).attr('text-anchor', dx < 0 ? 'end' : dx > 0 ? 'start' : 'middle');
  });
  let val = null, names = null, towns = null;
  if (off) {
    towns = halo(svg.append('g').selectAll('text').data(OFFPLACES.filter((d) => d[1] > lo[0] && d[1] < hi[0] && d[2] > lo[1] && d[2] < hi[1])).join('text'), 3)
      .attr('text-anchor', (d) => d[3] ? 'end' : 'start').style('font-size', 12 * u + 'px').style('fill', 'var(--color-fg)').text((d) => d[0]);
  } else if (all) {
    names = halo(svg.append('g').selectAll('text').data([{k: 'luz', n: 'Luzon', at: [122.75, 17.6]}, {k: 'vis', n: 'Visayas', at: [126.85, 13.45], end: 1}, {k: 'min', n: 'Mindanao', at: [122.35, 5.75]}])
      .join('text').attr('class', 'wl-pickgrid').attr('text-anchor', (d) => d.end ? 'end' : 'start'), 3);
    names.append('tspan').attr('x', 0).style('font-size', 12.5 * u + 'px').style('fill', 'var(--color-fg-muted)').text((d) => d.n + ' ›');
    names.on('click', (e, d) => { e.stopPropagation(); state.isle = d.k; go(); });
    val = names.append('tspan').attr('x', 0).attr('dy', 19 * u).style('font-size', 18 * u + 'px').style('font-weight', 600);
  } else {
    towns = halo(svg.append('g').selectAll('text').data(PLACES[isle]).join('text'), 3)
      .attr('text-anchor', (d) => ['start', 'end', 'middle'][d[3]]).style('font-size', 12 * u + 'px').text((d) => d[0]);
  }
  // ---- zoom: the land scales, while marks and names keep a readable size
  const at = new Map([...st, ...fuelAt].map((d) => [d, proj([d.lon, d.lat])])), mid = (c) => { const p = proj(c.a), q = proj(c.b); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; };
  const tags = halo(svg.append('g').attr('class', 'wl-tags'), 3), tops = halo(svg.append('g').attr('class', 'wl-tops'), 3), ring = svg.append('circle').attr('class', 'wl-ring').style('display', 'none');
  const move = (t, p) => `translate(${t.applyX(p[0]).toFixed(1)},${t.applyY(p[1]).toFixed(1)})`, grow = (k) => Math.min(2.2, 1 + (k - 1) * .17);
  let t = d3.zoomIdentity;
  const place = () => {
    const s = grow(t.k).toFixed(2);
    geo.attr('transform', t); marks.attr('transform', (d) => move(t, at.get(d)) + ` scale(${s})`); hex.attr('transform', (d) => move(t, at.get(d)) + ` scale(${s})`);
    lab.attr('transform', (c) => move(t, mid(c))); if (names) names.attr('transform', (d) => move(t, proj(d.at))); if (towns) towns.attr('transform', (d) => move(t, proj([d[1], d[2]])));
    tags.selectAll('text').attr('transform', (d) => move(t, at.get(d))); tops.selectAll('text').attr('transform', (d) => move(t, at.get(d)));
    const p = at.get(state.pick) || (state.pick && state.pick.cable ? mid(state.pick) : null);
    ring.style('display', p ? null : 'none'); if (p) ring.attr('transform', move(t, p)).attr('r', state.pick.cable ? 16 : 7 + Math.sqrt(area(state.pick) || 40) * .55 * s);
    svg.style('cursor', t.k > 1.01 ? 'grab' : null).style('touch-action', t.k > 1.01 ? 'none' : 'pan-y');
    mapView.t = t; mapView.onMove(); document.getElementById('zoom-out').disabled = document.getElementById('zoom-all').disabled = t.k <= 1.01;
  };
  // Name the largest plants in view once there is room, skipping any name that would touch another.
  const nameThem = () => {
    const svgAt = svg.node().getBoundingClientRect(), pick = [], used = [[0, 0, 50, 156], ...lab.nodes().map((n) => { const r = n.getBoundingClientRect(); return [r.left - svgAt.left - 3, r.top - svgAt.top, r.right - svgAt.left + 3, r.bottom - svgAt.top]; })];
    if (t.k >= (all ? 2.6 : 1.7)) for (const d of at.has(state.pick) ? [state.pick, ...st.filter((x) => x !== state.pick)] : st) {
      if (pick.length >= 16) break; if (d.sub && !d.named && d !== state.pick) continue; if (!onMap(d) || !(all || off || d.grid === isle)) continue;
      const [x, y] = t.apply(at.get(d)), w = Math.min(26, d.name.length - (/ substation$/.test(d.name) ? 11 : 0)) * 6.3 + 14, b = [x, y - 8, x + w, y + 8];
      if (x < 4 || y < 10 || b[2] > W - 4 || y > H - 8 || used.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue;
      used.push(b); pick.push(d);
    }
    const off9 = 7 + 3 * grow(t.k), rest = all && running && t.k < 2.6 ? st.filter((d) => HEADLINE[d.name] && onMap(d) && (HEADLINE[d.name][1] < 0 || at.get(d)[0] + (8 + 5.6 * HEADLINE[d.name][0].length) * u < W + 6)) : [];
    const big = tops.selectAll('text').data(rest, (d) => d.name).join((e) => { const x = e.append('text'); x.append('tspan').attr('class', 'n'); x.append('tspan').attr('class', 'g').attr('dy', '1.15em'); return x; }).attr('text-anchor', (d) => HEADLINE[d.name][1] < 0 ? 'end' : 'start').attr('transform', (d) => move(t, at.get(d))).style('font-size', 10.5 * u + 'px');
    big.select('.n').attr('x', (d) => HEADLINE[d.name][1] * 8 * u).attr('dy', '-.1em').text((d) => HEADLINE[d.name][0]); big.select('.g').attr('x', (d) => HEADLINE[d.name][1] * 8 * u).text((d) => f1(Math.round(d.mw / 100) / 10) + ' GW');
    tags.selectAll('text').data(pick, (d) => d.name + d.lat).join('text').style('font-weight', (d) => d === state.pick ? 600 : null).attr('dx', (d) => d === state.pick ? off9 + 5 : off9).attr('dy', 4).style('font-size', '11.5px').text((d) => { const n = d.sub ? d.name.replace(/ substation$/, '') : d.name; return n.length > 26 ? n.slice(0, 25).trim() + '…' : n; }).attr('transform', (d) => move(t, at.get(d)));
  };
  const area2 = [[0, 0], [W, H]], most = all ? 18 : 10;
  const zoom = d3.zoom().scaleExtent([1, most]).extent(area2).translateExtent(area2)
    // One finger scrolls the page until the map is zoomed in. Wheel zoom needs Ctrl or Cmd.
    .filter((e) => e.type === 'wheel' ? e.ctrlKey || e.metaKey : e.type.startsWith('touch') ? e.touches.length > 1 || t.k > 1.01 : !e.button)
    .on('zoom', (e) => { t = e.transform; tip.hide(); place(); }).on('end', nameThem);
  const glide = (to) => (calmly() ? svg : svg.transition().duration(650)).call(zoom.transform, zoom.constrain()(to, area2, area2));
  const center = (p, k) => glide(d3.zoomIdentity.translate(W / 2 - p[0] * k, H / 2 - p[1] * k).scale(k));
  Object.assign(mapView, {
    W, H, lonlat: (p) => proj.invert(t.invert(p)),
    by: (f) => (calmly() ? svg : svg.transition().duration(250)).call(zoom.scaleBy, f), reset: () => glide(d3.zoomIdentity), refresh: () => { place(); nameThem(); },
    fly: (d) => { const p = at.get(d); if (p) center(p, Math.max(t.k, all ? 7 : 4)); return !!p; },
    fit: (list) => { const ps = list.map((d) => d.cable ? [proj(d.a), proj(d.b)] : [at.get(d) || proj([d.lon, d.lat])]).flat(); if (!ps.length) return; const [x0, x1] = d3.extent(ps, (p) => p[0]), [y0, y1] = d3.extent(ps, (p) => p[1]); center([(x0 + x1) / 2, (y0 + y1) / 2], Math.max(1, Math.min(all ? 9 : 5, .72 * W / Math.max(8, x1 - x0), .72 * H / Math.max(8, y1 - y0)))); }
  });
  const tip = tipFor(el), pts = [...at.keys()], segs = cables.map((c) => ({c, p: proj(c.a), q: proj(c.b)}));
  const seg = (s, x, y) => { const p = t.apply(s.p), q = t.apply(s.q), dx = q[0] - p[0], dy = q[1] - p[1], n = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] + n * dx - x, p[1] + n * dy - y); };
  const hitAt = (x, y, reach) => {
    const gap = (d) => { const p = t.apply(at.get(d)); return Math.hypot(p[0] - x, p[1] - y); }, d = d3.least(pts.filter(onMap), gap), near = d ? gap(d) : 99, wire = d3.least(segs, (s) => seg(s, x, y)), far = wire ? seg(wire, x, y) : 99;
    return near <= reach && near <= far + 4 ? d : far <= reach - 2 ? wire.c : null;
  };
  svg.on('pointermove', (e) => { // a mouse gets a preview; a tap or click opens the full card
    if (e.pointerType !== 'mouse' || e.buttons) return tip.hide();
    const [x, y] = d3.pointer(e, svg.node()), f = el.clientWidth / W, d = hitAt(x, y, 14); svg.style('cursor', d ? 'pointer' : t.k > 1.01 ? 'grab' : null); if (!d) return tip.hide();
    const p = d.cable ? [x, y] : t.apply(at.get(d));
    tip.show(p[0] * f, p[1] * f + 8, d.cable ? d.cable + ' cable' : d.name, [d.cable ? [null, 'Up to', f0(d.mw) + ' MW'] : d.sub ? [ink(d), kvText(d), ''] : d.kind ? ['#ffffff', d.kind, ''] : [typeColor(d.fuel), d.tech || d.fuel, d.tech ? (d.kw == null ? '' : kwText(d.kw) + ' kW') : mwText(d.mw) + ' MW'], [null, 'Click for details', '']]);
  }).on('pointerleave', () => tip.hide());
  let last = 0, spot = [0, 0];
  svg.on('click', (e) => {
    const p = d3.pointer(e, svg.node()), twice = e.timeStamp - last < 350 && Math.hypot(p[0] - spot[0], p[1] - spot[1]) < 24; last = twice ? 0 : e.timeStamp; spot = p; tip.hide();
    if (twice) { (calmly() ? svg : svg.transition().duration(300)).call(zoom.scaleBy, 2, p); return; }
    mapView.onPick(hitAt(p[0], p[1], matchMedia('(pointer: coarse)').matches ? 22 : 14));
  });
  svg.call(zoom).on('dblclick.zoom', null);
  const same = old && old.isle === isle && old.w === el.clientWidth && (old.layer === 'offgrid') === off;
  svg.call(zoom.transform, same ? mapView.t : d3.zoomIdentity);
  return {w: el.clientWidth, big: document.documentElement.classList.contains('big'), isle, layer: state.layer, src: SRC.map((i) => dash.data(i).data), cb, wire, wireSeen, marks, hex, lab, val, all};
}
LIVE.push('map');
dash.draw('map', {
  mount: () => ({m: null}),
  update(el, made) {
    const same = made.m && made.m.w === el.clientWidth && made.m.big === document.documentElement.classList.contains('big') && made.m.isle === state.isle && made.m.layer === state.layer && SRC.every((i, n) => dash.data(i).data === made.m.src[n]);
    if (!same) made.m = buildMap(el, made.m);
    const row = cur(), m = made.m, now = isNow();
    m.marks.style('opacity', (d) => !onMap(d) ? .07 : m.all || d.grid === state.isle ? 1 : .25);
    m.hex.style('opacity', (d) => shown(d) ? 1 : .07); m.wire.style('opacity', m.wireSeen);
    const key = [state.fuel, state.co, state.year, state.kv].join(); if (m.key !== key) { m.key = key; mapView.refresh(); }
    if (m.val) m.val.text((d) => row ? about(row[d.k]) + ' GW' : '—');
    const flow = (c) => !now && row && c.flow ? row[c.flow] : null;
    m.cb.select('.sea').attr('class', (c) => 'sea' + (flow(c) ? ' wl-flow' + (flow(c) < 0 ? ' rev' : '') : ''));
    m.lab.text((c) => { const v = flow(c); return v == null ? f0(c.mw) + ' MW' : v === 0 ? 'no flow' : f0(Math.abs(v)) + ' MW to ' + c.cable.split(' to ')[v > 0 ? 1 : 0]; });
  }
});
