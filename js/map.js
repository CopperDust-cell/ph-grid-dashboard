/* The map: islands, lines, undersea cables, plants and project sites. Needs app.js. */
const TINT = {L: '#24505f', V: '#2f6b6a', M: '#3a5470', O: '#28333a', X: '#5b4d7d'}, LAND = {luz: 'L', vis: 'V', min: 'M'};
const VIEW = {all: [[116.9, 4.9], [127.0, 19.2]], luz: [[119.4, 12.2], [124.6, 19.2]], vis: [[121.6, 8.75], [126.0, 12.8]], min: [[121.6, 5.3], [126.8, 10.05]]};
const OFFVIEW = {all: [[116.9, 4.45], [127.0, 20.95]], luz: [[116.9, 7.7], [126.0, 20.95]], vis: [[121.1, 8.75], [126.0, 12.8]], min: [[118.1, 4.45], [126.9, 10.05]]};
const OFFPLACES = [['Batanes', 122.2, 20.35, 0], ['Polillo', 122.2, 14.75, 0], ['Catanduanes', 123.9, 14.4, 0], ['Marinduque', 122.02, 13.6, 0], ['Mindoro', 120.2, 13.0, 1], ['Romblon', 122.75, 12.62, 0], ['Masbate', 124.1, 12.35, 0], ['Coron', 119.75, 12.2, 1], ['Palawan', 119.15, 9.2, 0], ['Siquijor', 123.75, 9.0, 0], ['Basilan', 122.4, 6.45, 0], ['Sulu', 121.5, 5.85, 0], ['Tawi-Tawi', 120.2, 4.95, 0]];
const PLACES = {
  luz: [['Laoag', 120.50, 18.2, 1], ['Manila', 121.02, 14.69, 0], ['Naga', 123.3, 13.72, 0], ['Tuguegarao', 121.83, 17.61, 0]],
  vis: [['Panay', 122.42, 11.28, 2], ['Negros', 122.72, 9.72, 2], ['Cebu', 124.1, 10.6, 0], ['Bohol', 124.2, 9.86, 2], ['Leyte', 124.93, 10.75, 0], ['Samar', 125.25, 11.98, 2]],
  min: [['Zamboanga', 122.18, 6.86, 0], ['Cagayan de Oro', 124.6, 8.36, 2], ['Butuan', 125.62, 9.05, 0], ['Davao', 125.72, 7.05, 0], ['General Santos', 125.02, 6.32, 1]]
};
const KV = {500: ['#dfe8ea', 2.4], 350: ['var(--flow)', 1.8], 230: ['#93a9b1', 1.5], 138: ['#7c929a', .9], 115: ['#7c929a', .9]};
const LABEL = {'Luzon to Visayas': [-1, 0], 'Mindanao to Visayas': [-1, 0], 'Leyte to Cebu': [0, -1], 'Cebu to Negros, north': [-1, -.35], 'Cebu to Negros, south': [1, .5], 'Negros to Panay': [1, -.6], 'Cebu to Bohol': [1, 1], 'Leyte to Bohol': [1, .8]};
const SRC = ['stations', 'sites', 'infra', 'lines', 'cables', 'offgrid_plants', 'microgrids'];
const shown = (d) => (!state.fuel || d.fuel === state.fuel) && (!state.co || (d.groups || '').split('; ').includes(state.co));
function buildMap(el) {
  el.replaceChildren();
  const isle = state.isle, all = isle === 'all', off = state.layer === 'offgrid', W = Math.max(280, el.clientWidth), proj = d3.geoMercator().center([122.05, 12.25]).scale(1).translate([0, 0]);
  const [lo, hi] = (off ? OFFVIEW : VIEW)[isle], a = proj(lo), b = proj(hi), k = W / (b[0] - a[0]), H = Math.round((a[1] - b[1]) * k);
  proj.scale(k).translate([-a[0] * k, -b[1] * k]);
  const u = W < 460 ? 1 : Math.min(1.3, W / 460), z = all ? 1 : 1.5, mine = (g) => all || g === isle;
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img')
    .attr('aria-label', 'Map of ' + (all ? 'the Luzon, Visayas and Mindanao grids' : NAMES[isle]) + (off ? ' with off-grid plants and microgrids' : ' with power stations, transmission lines and undersea cables'));
  svg.append('g').selectAll('path').data(window.PHGEO || []).join('path').attr('d', ([, c]) => {
    let s = ''; for (let i = 0; i < c.length; i += 2) { const p = proj([c[i], c[i + 1]]); s += (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); } return s + 'Z';
  }).style('fill', ([g]) => off ? (g === 'O' ? TINT.X : TINT.O) : all || g === LAND[isle] ? TINT[g] : TINT.O).style('stroke', '#081014').style('stroke-width', .6);
  const get = (id) => { const g = dash.data(id); return g.status === 'ok' ? g.data : []; };
  const path = d3.line().x((p) => proj(p)[0]).y((p) => proj(p)[1]);
  const lines = [...get('lines')].sort((x, y) => (x.kv === 350 ? 300 : x.kv) - (y.kv === 350 ? 300 : y.kv));
  svg.append('g').selectAll('path').data(lines).join('path').attr('d', (d) => path(d.pts)).style('fill', 'none').style('stroke-linejoin', 'round').style('stroke-linecap', 'round')
    .style('stroke', (d) => (KV[d.kv] || KV[138])[0]).style('stroke-width', (d) => (KV[d.kv] || KV[138])[1] * (all ? .8 : 1.15) * u).style('opacity', (d) => off ? .2 : mine(d.grid) ? .9 : .25);
  const cables = get('cables'), on = (c) => all || c.grids.split(' ').includes(isle), wide = (c) => (all ? 2.2 : 3) + c.mw / (all ? 700 : 400);
  const cb = svg.append('g').selectAll('g').data(cables).join('g').style('opacity', (c) => off ? .25 : on(c) ? 1 : .3);
  cb.append('path').attr('d', (c) => path([c.a, c.b])).style('stroke', '#081014').style('stroke-width', (c) => wide(c) + 4).style('stroke-linecap', 'round');
  cb.append('path').attr('class', 'sea').attr('d', (c) => path([c.a, c.b])).style('stroke', 'var(--flow)').style('stroke-width', wide).style('stroke-dasharray', all ? '3 2' : '6 4');
  const running = state.layer === 'running', open = state.layer === 'indicative';
  const st = (running ? [...get('stations'), ...get('offgrid_plants')] : off ? [...get('offgrid_plants'), ...get('microgrids')] : get('sites').filter((d) => d.status === state.layer)).sort((x, y) => (y.mw || 0) - (x.mw || 0));
  const hollow = (d) => open || (off && d.status && d.status !== 'running');
  const area = (d) => (off ? (d.tech ? (all ? 16 : 34) : (all ? 42 : 80) + d.mw * (all ? 3 : 6)) : running ? (all ? 26 : 60) + d.mw * (all ? .1 : .2) : open ? (all ? 16 : 46) + d.mw * (all ? .05 : .11) : (all ? 24 : 60) + d.mw * (all ? .09 : .18)) * u * u;
  const marks = svg.append('g').selectAll('path').data(st).join('path').attr('d', (d) => typeShape(d.fuel, area(d))).attr('transform', (d) => `translate(${proj([d.lon, d.lat])})`)
    .style('fill', (d) => hollow(d) ? '#0b1519' : typeColor(d.fuel)).style('fill-opacity', (d) => hollow(d) ? .55 : 1).style('stroke', (d) => hollow(d) ? typeColor(d.fuel) : '#081014').style('stroke-width', (d) => hollow(d) ? (all ? 1.1 : 1.6) : all ? .9 : 1.2);
  const fuelAt = running ? get('infra').filter((d) => d.lat) : [], hexR = (all ? 4.6 : 7) * u;
  const hex = svg.append('g').selectAll('path').data(fuelAt).join('path').attr('d', 'M' + d3.range(6).map((i) => [Math.sin(i * Math.PI / 3) * hexR, -Math.cos(i * Math.PI / 3) * hexR].map((v) => v.toFixed(1)).join(',')).join('L') + 'Z')
    .attr('transform', (d) => `translate(${proj([d.lon, d.lat])})`).style('fill', '#0b1519').style('stroke', '#ffffff').style('stroke-width', all ? 1.3 : 1.8);
  const halo = (t, w) => t.style('paint-order', 'stroke').style('stroke', '#081014').style('stroke-width', w).style('stroke-linejoin', 'round').style('font-variant-numeric', 'tabular-nums');
  const named = off ? [] : cables.filter((c) => all ? c.flow : on(c));
  const lab = halo(svg.append('g').selectAll('text').data(named).join('text'), 4).style('fill', 'var(--flow)').style('font-size', (all ? 12 : 12.5) * u + 'px').each(function (c) {
    const p = proj(c.a), q = proj(c.b), [dx, dy] = LABEL[c.cable] || [1, 0], gap = 12 * u;
    d3.select(this).attr('x', (p[0] + q[0]) / 2 + dx * gap).attr('y', (p[1] + q[1]) / 2 + dy * gap + 4).attr('text-anchor', dx < 0 ? 'end' : dx > 0 ? 'start' : 'middle');
  });
  let val = null;
  if (off) {
    halo(svg.append('g').selectAll('text').data(OFFPLACES.filter((d) => d[1] > lo[0] && d[1] < hi[0] && d[2] > lo[1] && d[2] < hi[1])).join('text'), 3).attr('x', (d) => proj([d[1], d[2]])[0]).attr('y', (d) => proj([d[1], d[2]])[1])
      .attr('text-anchor', (d) => d[3] ? 'end' : 'start').style('font-size', 12 * u + 'px').style('fill', 'var(--color-fg)').text((d) => d[0]);
  } else if (all) {
    const names = halo(svg.append('g').selectAll('text').data([{k: 'luz', n: 'Luzon', at: [122.75, 17.6]}, {k: 'vis', n: 'Visayas', at: [126.85, 13.45], end: 1}, {k: 'min', n: 'Mindanao', at: [122.35, 5.75]}])
      .join('text').attr('transform', (d) => `translate(${proj(d.at)})`).attr('text-anchor', (d) => d.end ? 'end' : 'start'), 3);
    names.append('tspan').attr('x', 0).style('font-size', 12.5 * u + 'px').style('fill', 'var(--color-fg-muted)').text((d) => d.n);
    val = names.append('tspan').attr('x', 0).attr('dy', 19 * u).style('font-size', 18 * u + 'px').style('font-weight', 600);
  } else {
    halo(svg.append('g').selectAll('text').data(PLACES[isle]).join('text'), 3).attr('x', (d) => proj([d[1], d[2]])[0]).attr('y', (d) => proj([d[1], d[2]])[1])
      .attr('text-anchor', (d) => ['start', 'end', 'middle'][d[3]]).style('font-size', 12 * u + 'px').text((d) => d[0]);
  }
  const tip = tipFor(el), pts = [...st, ...fuelAt].map((d) => ({d, p: proj([d.lon, d.lat])})), segs = cables.map((c) => ({c, p: proj(c.a), q: proj(c.b)}));
  const seg = (s, x, y) => { const dx = s.q[0] - s.p[0], dy = s.q[1] - s.p[1], t = Math.max(0, Math.min(1, ((x - s.p[0]) * dx + (y - s.p[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(s.p[0] + t * dx - x, s.p[1] + t * dy - y); };
  svg.on('pointermove pointerdown', (e) => {
    const [x, y] = d3.pointer(e, svg.node()), f = el.clientWidth / W, hit = d3.least(pts.filter((q) => shown(q.d)), (q) => Math.hypot(q.p[0] - x, q.p[1] - y));
    const near = hit ? Math.hypot(hit.p[0] - x, hit.p[1] - y) : 99, wire = d3.least(segs, (s) => seg(s, x, y)), far = wire ? seg(wire, x, y) : 99;
    if (near <= 16 && near <= far + 4) tip.show(hit.p[0] * f, hit.p[1] * f + 8, hit.d.name, hit.d.kind ? [['#ffffff', hit.d.kind, ''], [null, hit.d.company, ''], [null, hit.d.place, '']]
      : hit.d.tech ? [[typeColor(hit.d.fuel), hit.d.tech, hit.d.kw == null ? '' : kwText(hit.d.kw) + ' kW'], [null, hit.d.company, ''], [null, hit.d.place, ''], ...(hit.d.homes ? [[null, 'Homes served', f0(hit.d.homes)]] : []), ...(hit.d.status !== 'running' ? [[null, hit.d.status === 'building' ? 'Being built' : 'Awarded, not built', '']] : [])]
      : [[typeColor(hit.d.fuel), hit.d.fuel, mwText(hit.d.mw) + ' MW'], [null, hit.d.company, ''], [null, hit.d.place, ''], ...(hit.d.year ? [[null, 'Target:', hit.d.year]] : []), ...(hit.d.island ? [[null, 'Off-grid:', hit.d.island]] : []), [null, 'Source:', hit.d.source]]);
    else if (far <= 14) tip.show(x * f, y * f + 8, wire.c.cable + ' cable', [[null, 'Carries up to', f0(wire.c.mw) + ' MW'], [null, 'Voltage', wire.c.kv + ' kV']]);
    else tip.hide();
  }).on('pointerleave', () => tip.hide());
  return {w: el.clientWidth, isle, layer: state.layer, src: SRC.map((i) => dash.data(i).data), cb, marks, hex, lab, val, all};
}
LIVE.push('map');
dash.draw('map', {
  mount: () => ({m: null}),
  update(el, made) {
    const same = made.m && made.m.w === el.clientWidth && made.m.isle === state.isle && made.m.layer === state.layer && SRC.every((i, n) => dash.data(i).data === made.m.src[n]);
    if (!same) made.m = buildMap(el);
    const row = cur(), m = made.m, now = isNow();
    m.marks.style('opacity', (d) => !shown(d) ? .07 : m.all || d.grid === state.isle ? 1 : .25);
    m.hex.style('opacity', (d) => shown(d) ? 1 : .07);
    if (m.val) m.val.text((d) => row ? about(row[d.k]) + ' GW' : '—');
    const flow = (c) => !now && row && c.flow ? row[c.flow] : null;
    m.cb.select('.sea').attr('class', (c) => 'sea' + (flow(c) ? ' wl-flow' + (flow(c) < 0 ? ' rev' : '') : ''));
    m.lab.text((c) => { const v = flow(c); return v == null ? f0(c.mw) + ' MW' : v === 0 ? 'no flow' : f0(Math.abs(v)) + ' MW to ' + c.cable.split(' to ')[v > 0 ? 1 : 0]; });
  }
});
