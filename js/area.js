/* A power profile for one province, with a view for LGU planners, developers, businesses and investors.
   Needs app.js, explore.js and hazard.js. Others use area.pick(name, scroll) and area.find(words). Everything comes from the lists this page already uses. */
const area = (() => {
const $ = (id) => document.getElementById(id), rows = (id) => { const g = dash.data(id); return g.status === 'ok' && g.data ? g.data : []; };
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const link = (url, text) => { const a = make('a', '', text); a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; };
const button = (text, fn, cls) => { const b = make('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
const plain = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), count = (n, one, many) => f0(n) + ' ' + (n === 1 ? one : many || one + 's');
const list = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
let name = 'Batangas', lens = 'lgu';
const LENS = {lgu: 'LGU planner', dev: 'Developer', biz: 'Business', inv: 'Investor'};

// ---- what is in a province
function about() {
  const i = rows('provinces').findIndex((p) => p.name === name), prov = rows('provinces')[i], all = hazard.places().filter((p) => p.x.p === i), of = (...k) => all.filter((p) => k.includes(p.kind));
  const plants = of('plant', 'island').filter((p) => p.r.fuel !== 'Storage').sort((a, b) => b.r.mw - a.r.mw), store = of('plant').filter((p) => p.r.fuel === 'Storage'), firm = of('project').filter((p) => p.r.status === 'committed').sort((a, b) => b.r.mw - a.r.mw), early = of('project').filter((p) => p.r.status === 'indicative').sort((a, b) => b.r.mw - a.r.mw);
  const subs = of('sub').sort((a, b) => (b.r.kv[0] || 0) - (a.r.kv[0] || 0)), micro = of('micro'), mw = (a) => d3.sum(a, (p) => p.r.mw), storms = {n: prov.typhoons, last: hazard.storms()[d3.max(all, (p) => p.x.l)]};
  return {prov, all, plants, store, firm, early, subs, micro, mw, storms, grid: prov.grid};
}
const byFuel = (a, unit = ' MW') => d3.rollups(a, (v) => d3.sum(v, (p) => p.r.mw), (p) => p.r.fuel).sort((x, y) => y[1] - x[1]).map(([f, m]) => f.toLowerCase() + ' ' + mwText(m) + unit);
const site = (r) => button(r.name, () => explore.show(r), 'av-name'), items = (a, text) => { const ul = make('ul', 'hz-list'); a.forEach((p) => { const li = make('li'); li.append(site(p.r), ' ' + text(p)); ul.append(li); }); return ul; };
const typhoonText = (a) => a.storms.n ? 'Typhoon-force winds reached mapped sites here in ' + count(a.storms.n, 'typhoon') + ' from ' + hazard.SPAN + '. The latest was ' + a.storms.last.local + ' in ' + a.storms.last.year + '.' : 'No typhoon-force winds reached mapped sites here from ' + hazard.SPAN + '. Weaker storms, floods and landslides can still cut power.';
const call = (r) => r.name.replace(/^(Unnamed s|S)ubstation/, (t) => t[0] === 'U' ? 'an unnamed substation' : 'a substation');
function faultText(a) {
  const s = a.all.filter((p) => p.kind === 'plant' || p.kind === 'sub' || p.kind === 'island'); if (!s.length) return 'No mapped plant or substation here to measure from.';
  const n = s.filter((p) => p.x.f <= hazard.FAULT_KM).length, near = d3.least(s, (p) => p.x.f), v = d3.least(s, (p) => p.x.v);
  return (n ? count(n, 'of its ' + f0(s.length) + ' mapped plants and substations is', 'of its ' + f0(s.length) + ' mapped plants and substations are') : 'None of its ' + count(s.length, 'mapped plant or substation', 'mapped plants and substations') + ' is') + ' within ' + hazard.FAULT_KM + ' km of a mapped active fault. The closest is ' + call(near.r) + ', ' + hazard.kmText(near.x.f) + ' from the ' + hazard.faultName(rows('faults')[near.x.n].name) + '. ' +
    'The nearest active volcano to any of them is ' + rows('volcanoes')[v.x.w].name + ', ' + f0(v.x.v) + ' km from ' + call(v.r) + '.';
}
const checks = () => { const p = make('p'); p.append('Floods and landslides: ', link('https://noah.up.edu.ph/', 'Project NOAH'), '. One exact spot: ', link('https://hazardhunter.georisk.gov.ph/', 'HazardHunterPH'), '. Ask your electric utility about local lines, which this page mostly can’t see.'); return p; };

const VIEW_ = {
  lgu: (a) => [
    ['Power made here', a.plants.length ? count(a.plants.length, 'mapped plant') + ', ' + mwText(a.mw(a.plants)) + ' MW: ' + list(byFuel(a.plants)) + '.' : 'No mapped plant of about 10 MW or more. Power comes in through the lines.'],
    ['Typhoons', typhoonText(a)], ['Faults and volcanoes', faultText(a)],
    ['Lines and substations', lineText(a)],
    a.micro.length ? ['Small islands and villages', count(a.micro.length, 'community microgrid') + ' mapped here' + (d3.sum(a.micro, (p) => p.r.homes || 0) ? ', for at least ' + f0(d3.sum(a.micro, (p) => p.r.homes || 0)) + ' homes.' : '.')] : null,
    ['Check next', checks()]],
  dev: (a) => [
    ['Already planned here', a.firm.length || a.early.length ? 'Firm plans: ' + (a.firm.length ? count(a.firm.length, 'project') + ', ' + mwText(a.mw(a.firm)) + ' MW' : 'none mapped') + '. Early plans: ' + (a.early.length ? count(a.early.length, 'project') + ', ' + mwText(a.mw(a.early)) + ' MW' : 'none mapped') + '.' : 'No mapped project. Small ones may be missing: this page maps firm plans of 40 MW or more, and early plans of at least 100 MW in Luzon or 40 MW elsewhere.'],
    a.firm.length + a.early.length ? ['Largest projects', items([...a.firm, ...a.early].sort((x, y) => y.r.mw - x.r.mw).slice(0, 4), (p) => mwText(p.r.mw) + ' MW ' + p.r.fuel.toLowerCase() + ', ' + (p.r.status === 'committed' ? 'firm' : 'early') + ', ' + p.r.year)] : null,
    ['Substations to ask about', a.subs.length ? items(a.subs.slice(0, 5), (p) => kvText(p.r) + ', ' + hazard.kmText(p.x.f) + ' from a mapped fault') : 'No mapped substation. The map data is from 2019, so newer ones are missing.'],
    ['Lines', lineText(a) + ' This page can’t see how much room they have. Ask NGCP.'],
    ['The grid in 2027', outlookText(a)], ['Typhoons', typhoonText(a)]],
  biz: (a) => [
    ['Your grid', gridText(a)],
    ['Alerts', a.grid === 'vis' ? 'NGCP counted ' + list(rows('alerts').map((r) => f0(r.count) + ' ' + r.alert.toLowerCase())) + ' alerts in Visayas from January to November 2026. A red alert can bring rotating brownouts.' : 'This page has alert counts for Visayas only. NGCP announces alerts for ' + NAMES[a.grid] + ' on the day.'],
    ['Typhoons', typhoonText(a) + (a.storms.n > 1 ? ' That averages ' + (a.storms.n >= 21 ? 'one or more a year.' : 'one every ' + f1(21 / a.storms.n).replace('.0', '') + ' years.') : '')],
    a.plants.length ? ['Largest plants here', items(a.plants.slice(0, 4), (p) => mwText(p.r.mw) + ' MW ' + p.r.fuel.toLowerCase())] : ['Plants here', 'No mapped plant of about 10 MW or more.'],
    ['Carbon in each kWh', carbonText(a)]],
  inv: (a) => [
    ['Who owns plants here', ownerText(a)],
    ['Firm plans by target year', yearText(a)],
    ['Energy mix', a.plants.length || a.firm.length ? 'Today: ' + (a.plants.length ? list(byFuel(a.plants)) : 'none mapped') + '. Firm plans would add: ' + (a.firm.length ? list(byFuel(a.firm)) : 'none mapped') + '.' : 'Nothing mapped.'],
    ['Capacity near hazards', hazardText(a)], ['The grid in 2027', outlookText(a)],
    ['Please note', 'These are facts from public lists, not investment advice. Plans can change or stop.']]
};
const lineText = (a) => { const km = Object.entries(a.prov.km).sort((x, y) => y[0] - x[0]).map(([k, v]) => f0(v) + ' km at ' + (k === '138' ? '138 or 115' : k) + ' kV'); return (a.subs.length ? count(a.subs.length, 'mapped substation') : 'No mapped substation') + ', and ' + (km.length ? 'about ' + list(km) + ' of mapped lines.' : 'no mapped high-voltage line.'); };
const outlookText = (a) => { const r = rows('out27').find((x) => x.grid === NAMES[a.grid]); return r ? 'DOE’s 2027 outlook for ' + r.grid + ': ' + f0(r.available_mw) + ' MW available against a highest demand of ' + f0(r.peak_mw) + ' MW. ' + (r.margin_mw < 0 ? 'That’s ' + f0(-r.margin_mw) + ' MW short.' : 'That leaves ' + f0(r.margin_mw) + ' MW.') : 'DOE’s 2027 outlook didn’t load.'; };
const gridText = (a) => { const w = rows('doe_weeks').slice().sort((x, y) => d3.descending(x.week_start, y.week_start))[0], g = a.grid; if (!w) return '—'; const d = d3.utcFormat('%-d %b %Y'); return NAMES[g] + '. DOE expected at least ' + f0(w[g + '_low']) + ' MW of supply against up to ' + f0(w[g + '_dem_high']) + ' MW of demand for ' + d(new Date(w.week_start)) + ' to ' + d(new Date(w.week_end)) + '.'; };
const carbonText = (a) => { const r = rows('grid_factors').find((x) => x.grids.split(' ').includes(a.grid)); return r ? 'About ' + d3.format('.2f')(r.operating_margin_t_mwh) + ' kg of CO₂ for each kWh on the ' + r.area + ' grid, by DOE’s factor for ' + r.years + ' (operating margin).' : '—'; };
function ownerText(a) {
  const m = new Map(); a.plants.forEach((p) => ((p.r.groups || '').split('; ').filter(Boolean).length ? p.r.groups.split('; ') : [p.r.company || 'Not stated']).forEach((g) => m.set(g, (m.get(g) || 0) + p.r.mw)));
  const o = [...m].sort((x, y) => y[1] - x[1]); if (!o.length) return 'No mapped plant here.'; const ul = make('ul', 'hz-list'); o.slice(0, 5).forEach(([g, v]) => ul.append(make('li', '', g + ': ' + mwText(v) + ' MW'))); if (o.length > 5) ul.append(make('li', '', 'and ' + f0(o.length - 5) + ' more')); ul.append(make('li', 'hz-small', 'Shared plants count in full for each owner.')); return ul;
}
const yearText = (a) => { if (!a.firm.length) return 'No firm plan mapped here.'; const y = d3.rollups(a.firm, (v) => d3.sum(v, (p) => p.r.mw), (p) => isFinite(dueBy(p.r)) ? dueBy(p.r) : 9999).sort((x, z) => x[0] - z[0]); return list(y.map(([k, v]) => (k === 9999 ? 'no date' : k) + ': ' + mwText(v) + ' MW')) + '.'; };
const hazardText = (a) => { const t = a.mw(a.plants); if (!t) return 'No mapped plant here.'; const s = (f) => f0(a.mw(a.plants.filter(f)) / t * 100) + '%'; return s((p) => p.x.f <= hazard.FAULT_KM) + ' of it is within ' + hazard.FAULT_KM + ' km of a mapped active fault, ' + s((p) => p.x.v <= hazard.VOLCANO_KM) + ' within ' + hazard.VOLCANO_KM + ' km of an active volcano, and ' + s((p) => p.x.t >= 5) + ' was inside typhoon-force winds in five or more typhoons from ' + hazard.SPAN + '.'; };

// ---- the section
const box = $('area'), top = make('div', 'ar-top'), label = make('label', 'hz-pick', 'Province '), select = make('select'), tabs = make('div', 'hz-layers'), body = make('div', 'hz'), map = make('div', 'ar-map'), facts = make('dl', 'ar-facts'), foot = make('div', 'wl-ctl'), note = make('p', 'wl-cap'); note.setAttribute('role', 'status');
select.id = 'ar-name'; label.append(select); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Show what matters to');
Object.entries(LENS).forEach(([k, t]) => { const b = button(t, () => { lens = k; dash.draw('ar-facts'); }); b.dataset.k = k; tabs.append(b); });
map.dataset.draw = 'ar-map'; facts.dataset.draw = 'ar-facts'; facts.setAttribute('aria-live', 'polite'); top.append(label, tabs); body.append(facts, map);
foot.append(button('Download as CSV', download), button('Copy a link to this', () => { const u = location.href.split('#')[0] + '#province=' + encodeURIComponent(name); const done = () => { note.textContent = 'Link copied.'; }; try { navigator.clipboard.writeText(u).then(done, () => { note.textContent = u; }); } catch (e) { note.textContent = u; } }), button('Brownout notices here', () => brownout.check(name)), button('Its hazards on the map', () => friendly.reveal($('hazards'))), button('Disaster response', () => respond.pick('storm', 'grid', true)));
const thanks = make('p', 'pg-sub', 'A fellow chemical engineer’s comment led to this section. '), po = make('span', '', 'Salamat po!'); po.lang = 'fil'; thanks.append(po);
box.append(thanks, top, body, foot, note, make('p', 'wl-cap', 'From the same lists as the rest of this page: plants of about 10 MW or more, bigger projects, and lines and substations mapped by OpenStreetMap volunteers up to April 2019. Hazard distances: CC BY-SA 4.0.'));
select.addEventListener('change', () => pick(select.value));
function options() { if (select.options.length || !rows('provinces').length) return; ['luz', 'vis', 'min'].forEach((g) => { const o = make('optgroup'); o.label = NAMES[g]; rows('provinces').filter((p) => p.grid === g).forEach((p) => { const x = make('option', '', p.name); x.value = p.name; o.append(x); }); select.append(o); }); select.value = name; }
function pick(n, scroll) { if (!rows('provinces').some((p) => p.name === n)) return; name = n; note.textContent = ''; if (scroll) friendly.reveal(box); dash.draw('ar-map'); dash.draw('ar-facts'); }
dash.draw('ar-facts', (el) => {
  options(); if (!hazard.places().length || !rows('provinces').length) { frame(el, 'provinces'); return; }
  select.value = name; tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === lens)));
  const facts_ = VIEW_[lens](about()), cost = make('p'); cost.append(prices.line(name) + ' ', button('See its utilities', () => prices.pick(name, true), 'av-name')); facts_.splice(lens === 'biz' ? 0 : 1, 0, ['Electricity price (estimate)', cost]);
  el.replaceChildren(...facts_.filter(Boolean).flatMap(([t, v]) => { const dd = make('dd'); dd.append(v); return [make('dt', '', t), dd]; }));
});
dash.draw('ar-map', (el) => {
  const prov = rows('provinces').find((p) => p.name === name); if (!prov || !hazard.places().length) { el.replaceChildren(); return; }
  const a = about(), xs = prov.rings.flatMap((r) => r.filter((v, i) => i % 2 === 0)).concat(a.all.map((p) => p.r.lon)), ys = prov.rings.flatMap((r) => r.filter((v, i) => i % 2)).concat(a.all.map((p) => p.r.lat)), e = Math.max(.06, (d3.max(xs) - d3.min(xs)) * .07, (d3.max(ys) - d3.min(ys)) * .05);
  const m = hazard.base(el, [[d3.min(xs) - e, d3.min(ys) - e], [d3.max(xs) + e, d3.max(ys) + e]], {most: 420, aria: 'Map of ' + name + ' with its mapped plants, projects, substations, lines and faults'});
  m.svg.append('path').attr('d', prov.rings.map(m.ring).join('')).attr('class', 'ar-land');
  m.svg.append('g').selectAll('path').data(rows('routes').filter((r) => !r.sea && r.pts.length > 1)).join('path').attr('d', (r) => m.line(r.pts)).style('fill', 'none').style('stroke', (r) => WIRES[bandOf(r)][1]).style('stroke-width', (r) => Math.max(1, WIRES[bandOf(r)][2] * .7)).style('opacity', .8);
  hazard.faultLines(m, 1.8); const at = (q) => 'translate(' + m.p([q.r.lon, q.r.lat]).map((v) => v.toFixed(1)) + ')', order = {sub: 0, micro: 1, project: 2, island: 3, plant: 4};
  m.svg.append('g').selectAll('path').data(a.all.slice().sort((p, q) => order[p.kind] - order[q.kind])).join('path').attr('d', (q) => q.kind === 'sub' ? d3.symbol(d3.symbolSquare, 34)() : typeShape(q.r.fuel, q.kind === 'micro' ? 30 : 70 + q.r.mw * .12)).attr('transform', at)
    .style('fill', (q) => q.kind === 'sub' ? '#fbf5e6' : q.kind === 'project' ? 'var(--n0a323c)' : typeColor(q.r.fuel)).style('stroke', (q) => q.kind === 'project' ? typeColor(q.r.fuel) : 'var(--n052229)').style('stroke-width', (q) => q.kind === 'project' ? 1.7 : 1).style('cursor', 'pointer').on('click', (ev, q) => explore.show(q.r)).append('title').text((q) => q.r.name);
  hazard.volcanoMarks(m, 90); el.append(make('p', 'wl-cap', 'Filled marks are existing plants, hollow ones are plans, squares are substations. Red dashes are mapped faults. Tap a mark for details.'));
});
LIVE.push('g8'); dash.draw('g8', (el) => { const n = rows('provinces').filter((p) => state.isle === 'all' || p.grid === state.isle).length; el.textContent = n ? 'Plants, plans, lines and hazards for ' + f0(n) + ' provinces, with a view for LGU planners, developers, businesses and investors.' : ''; });

function download() {
  const head = ['name', 'kind', 'status', 'energy', 'mw', 'kv', 'company_or_operator', 'place', 'target_year', 'lat', 'lon', 'km_to_mapped_fault', 'nearest_fault', 'km_to_active_volcano', 'nearest_volcano', 'typhoons_2004_2024'], KIND = {plant: 'plant', island: 'off-grid plant', micro: 'microgrid', project: 'project', sub: 'substation'}, cell = (v) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) || /^[=+\-@]/.test(s) && isNaN(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const text = [head, ...about().all.map((p) => [p.r.name || p.r.id, KIND[p.kind], p.r.status || 'existing', p.r.fuel || '', p.r.mw != null ? p.r.mw : p.r.kw != null ? p.r.kw / 1000 : '', (p.r.kv || []).join('/'), p.r.company || p.r.operator || '', p.r.place || '', p.r.year || '', p.r.lat, p.r.lon, p.x.f, hazard.faultName(rows('faults')[p.x.n].name), p.x.v, rows('volcanoes')[p.x.w].name, p.x.t])].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
  const a = make('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + text], {type: 'text/csv;charset=utf-8'})); a.download = 'power-' + plain(name).replace(/ /g, '-') + '.csv'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); note.textContent = count(about().all.length, 'row') + ' saved for ' + name + '.';
}
const find = (q) => { const s = ' ' + plain(q) + ' ', hit = rows('provinces').filter((p) => p.name.split(' and ').some((n, i, all) => { const w = plain(/^del Sur$/.test(n) ? all[0].replace('del Norte', 'del Sur') : n); return s.includes(' ' + w + ' ') || (w === 'metro manila' && / (manila|ncr) /.test(s)); })); return d3.greatest(hit, (p) => p.name.length) || null; };
const fromLink = () => { const m = location.hash.match(/^#province=(.+)$/); if (m) pick(decodeURIComponent(m[1]), true); }; addEventListener('hashchange', fromLink); let first = true; dash.onData(() => { if (first && rows('provinces').length) { first = false; setTimeout(fromLink, 90); } });
const brief = (n) => { const was = name; name = n; const a = about(); name = was; return {typhoons: typhoonText(a), faults: faultText(a), lines: lineText(a), plants: a.plants.length, mw: a.mw(a.plants), firm: a.firm.length}; }; // for the chatbot
return {pick, find, brief, view: (k) => { lens = k; dash.draw('ar-facts'); }, get name() { return name; }};
})();
