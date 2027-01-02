/* "Ask about this page": answers from this page's own data. It isn't AI, and it sends nothing anywhere.
   Questions stay in the browser. Needs app.js.
   Needs explore.js, signals.js, hazard.js, area.js, future.js and friendly.js too. To add an answer, add a rule to RULES: [pattern, function returning {say, go}]. The first rule that matches wins.
   A reply can also carry recs (records to open on the map), act ([button text, function]) and next (questions to offer). */
(() => {
const PAGE = 'https://copperdust-cell.github.io/ph-grid-dashboard/', REPO = 'https://github.com/CopperDust-cell/ph-grid-dashboard';
const GRIDS = {luz: 'Luzon', vis: 'Visayas', min: 'Mindanao'};
const FUELS = [['Natural gas', /\b(natural gas|gas|lng)\b/], ['Coal', /\b(coal|karbon)\b/], ['Oil', /\b(oil|diesel|bunker)\b/], ['Hydro', /\b(hydro\w*|dams?)\b/], ['Geothermal', /\bgeothermal\b/],
  ['Solar', /\bsolar\b/], ['Wind', /\bwind\b/], ['Biomass', /\bbio(mass|gas)\b/], ['Storage', /\b(storage|batter(y|ies)|bess)\b/]];
const rows = (id) => { const g = dash.data(id); return g.status === 'ok' && g.data ? g.data : []; };
const clean = (s) => s.toLowerCase().replace(/₂/g, '2').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`]/g, '').replace(/[^a-z0-9:.%]+/g, ' ').replace(/\.(?!\d)/g, ' ').trim();
const sum = (a, f) => a.reduce((n, r) => n + (f(r) || 0), 0), mws = (v) => mwText(v) + ' MW', list = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const where = (g) => g ? GRIDS[g] : 'the whole country', inGrid = (g) => (r) => !g || r.grid === g;

// ---- the estimate
const estAt = (slot) => { const r = estRows(); return r ? r[slot] : null; };
const estMw = (r, g) => g ? r[g] : r.total;
const estText = (mw) => '≈' + gw(mw) + ' GW, likely ' + gw(mw * (1 - SPREAD)) + ' to ' + gw(mw * (1 + SPREAD)) + ' GW';
function askedTime(q) {
  let m = q.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm|ng umaga|ng hapon|ng gabi)\b/), h;
  if (m) { h = Number(m[1]) % 12 + (m[3] === 'am' || m[3] === 'ng umaga' ? 0 : 12); if (Number(m[1]) > 12) h = Number(m[1]); }
  else if ((m = q.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/))) h = Number(m[1]);
  else if (/\b(noon|tanghali)\b/.test(q)) return 144;
  else if (/\bmidnight\b/.test(q)) return 0;
  else return null;
  return h > 23 ? null : h * 12 + Math.floor(Number(m[2] || 0) / 5);
}
function sayDemand(q, g) {
  const day = estRows(); if (!day) return {say: ['The estimate hasn’t loaded. Please refresh the page.']};
  const w = rows('week'), base = 'It’s an estimate, not a meter reading. It is scaled to DOE’s outlook for ' + (w.length ? span(w) : 'a recent week') + '.';
  if (/\b(record|highest ever|all time|this year)\b/.test(q)) return sayRecord(q, g);
  if (/\b(peak|highest|high|max\w*|pinakamataas|lowest|low|min(imum)?|pinakamababa)\b/.test(q)) {
    const hi = d3.greatest(day, (r) => estMw(r, g)), lo = d3.least(day, (r) => estMw(r, g));
    return {say: ['Today’s estimate for ' + where(g) + ' is highest around ' + hhmm(hi.slot) + ' (≈' + gw(estMw(hi, g)) + ' GW) and lowest around ' + hhmm(lo.slot) + ' (≈' + gw(estMw(lo, g)) + ' GW).', ...sayRecord(q, g).say, base], act: ['Set the page to ' + hhmm(hi.slot), () => explore.time(hi.slot, g)], next: ['How accurate is this?', 'Is there enough supply' + (g ? ' in ' + GRIDS[g] : '') + '?'], go: 'day'};
  }
  if (/\b(tomorrow|bukas|next (week|month)|yesterday|kahapon|last (week|month))\b/.test(q)) return {say: ['This page estimates today only. It has no figure for another day.', ...(w.length ? ['DOE’s newest outlook found covers ' + span(w) + '.'] : [])], go: 'now'};
  const t = askedTime(q), slot = t == null ? clockSlot() : t, r = estAt(slot);
  const say = ['Estimated demand in ' + where(g) + ' at ' + hhmm(slot) + ' today: ' + estText(estMw(r, g)) + '.'];
  if (!g) say.push(Object.entries(GRIDS).map(([k, n]) => n + ' ≈' + gw(r[k]) + ' GW').join(', ') + '.');
  return {say: [...say, base], act: t == null && !g ? null : ['Set the page to ' + [g ? GRIDS[g] : '', t == null ? '' : hhmm(t)].filter(Boolean).join(', '), () => explore.time(slot, g)], next: ['What is the peak demand' + (g ? ' in ' + GRIDS[g] : '') + ' today?', 'Is there enough supply' + (g ? ' in ' + GRIDS[g] : '') + '?', 'How accurate is this?'], go: t == null ? 'now' : 'day'};
}
function sayRecord(q, g) {
  const p = rows('peaks').filter((r) => !g || r.grid === GRIDS[g]);
  return {say: ['Highest demand on record for 2026, as of mid-July: ' + list(p.map((r) => r.grid + ' ' + f0(r.peak_mw) + ' MW on ' + day_(r.date))) + '.'], go: 'gridfacts-card'};
}
const day_ = (s) => d3.utcFormat('%-d %b')(d3.utcParse('%Y-%m-%d')(s));

// ---- plants, projects and companies
let cachePlants = null;
function plants() {
  if (cachePlants && cachePlants.src === rows('stations') && cachePlants.off === rows('offgrid_plants')) return cachePlants.all;
  const put = (id, status) => rows(id).map((r) => ({...r, rec: r, status: status || r.status, key: ' ' + clean([r.name, r.place, r.company, r.groups, r.island || ''].join(' ')) + ' ', nameKey: ' ' + clean(r.name) + ' ', placeKey: ' ' + clean(r.place) + ' '}));
  const all = [...put('stations', 'existing'), ...put('offgrid_plants', 'existing, off-grid'), ...put('sites'),
    ...put('microgrids').map((r) => ({...r, micro: true, status: r.status === 'running' ? 'existing microgrid' : r.status === 'building' ? 'microgrid being built' : 'microgrid awarded, not built'})), ...put('infra', ' ').map((r) => ({...r, infra: true}))];
  if (rows('stations').length) cachePlants = {src: rows('stations'), off: rows('offgrid_plants'), all};
  return all;
}
const size = (r) => r.micro ? (r.kw == null ? 'size not stated' : kwText(r.kw) + ' kW') : mws(r.mw);
const stop = (t) => /[.!?]$/.test(t) ? t : t + '.';
const oneLine = (r) => r.infra ? r.name + ': ' + r.kind.toLowerCase() + ', ' + r.company + ', ' + r.place + (r.note ? '. ' + r.note : '') : r.name + ': ' + size(r) + ' ' + (r.tech || r.fuel).toLowerCase() + ', ' + r.company + ', ' + r.place + ' (' + r.status + (r.year && /\d/.test(r.year) ? ', target ' + r.year : '') + ')';
const COMMON = new Set(('a an the of in on at to for from by with and or is are was were be been do does did can could will would who what whats where when which why how many much any all there this that these those it its i you me my we us your they their them about tell show give list find name know please pls hi hello as not no yes when finished finish done ready complete completed open opening start started source sources behind upcoming future proposed kailan matatapos matapos tapos natapos vs versus between compare compared ' +
  'run runs running own owns owned owner owners operate operates operated operator operators company companies plant plants power station stations planta project projects site sites energy electricity electric grid grids facility capacity size big mw gw kw megawatt megawatts existing planned committed indicative proposed new built building located location map page website dashboard data ' +
  'coal natural gas lng oil diesel bunker hydro hydroelectric hydropower dam dams geothermal solar wind biomass biogas storage battery batteries bess farm farms offshore onshore nuclear renewable renewables luzon visayas mindanao philippines philippine country nationwide largest biggest smallest total number count ' +
  'corporation corp inc group system systems island islands microgrid microgrids off ang ng sa na ay ba po mga si ni kay sino saan ano ilan ilang magkano paano bakit kailan may meron mayroon ito yung yan yun iyan pala nasa galing gumawa nagpapatakbo ari pag kung lang naman din rin at o para city province town operating active ' +
  'more info information details say says have has into between much still now today currently current').split(' '));
const LITTLE = new Set('a an the of in on at to for from by with and is are was were do does what who which where how much many tell me about show list please po ba ang ng sa na mga ay'.split(' '));
function findPlants(q, g, fuel, status) {
  const micro = /\bmicro ?grids?\b/.test(q), want = q.split(' ').filter((t) => t.length > 1 && !COMMON.has(t) && !/^[\d:.%]+$/.test(t)); if (!want.length) return null;
  const has = (key, t) => key.includes(' ' + t + ' ') || (t.length > 4 && t.endsWith('s') && key.includes(' ' + t.slice(0, -1) + ' ')), start = (key, t) => t.length > 3 && key.includes(' ' + t);
  const all = plants(), allOf = (k, fn) => all.filter((r) => want.every((t) => fn(r[k], t)));
  const inPlace = allOf('placeKey', has), place = inPlace.length && (/\b(in|sa|near|around|within|at)\b/.test(q) || inPlace.length > 5);
  let found = place ? all.filter((r) => want.every((t) => has(r.placeKey, t) || has(r.nameKey, t))) : allOf('key', has);
  if (!found.length) found = allOf('key', start);
  if (!found.length) return null;
  const narrow = (f) => { const n = found.filter(f); if (n.length) found = n; };
  if (micro) narrow((r) => r.micro); if (fuel) narrow((r) => r.fuel === fuel); if (g) narrow((r) => r.grid === g || r.infra); if (status) narrow((r) => r.status.startsWith(status));
  if (!place) { // prefer entries whose own name matches more of the question
    const words = q.split(' ').filter((t) => !LITTLE.has(t)), score = (r) => words.filter((t) => has(r.nameKey, t)).length, best = d3.max(found, score);
    if (best) found = found.filter((r) => score(r) === best);
  }
  const rank = (r) => r.nameKey.trim().includes(' ') && (' ' + q + ' ').includes(r.nameKey) ? -1 : /\b(planned|upcoming|future|proposed)\b/.test(q) ? (r.status === 'committed' ? 0 : r.status === 'indicative' ? 1 : 2) : r.status === 'committed' ? 1 : r.status === 'indicative' ? 2 : 0;
  return {want, found: found.sort((a, b) => rank(a) - rank(b) || (b.mw || (b.kw || 0) / 1000) - (a.mw || (a.kw || 0) / 1000))};
}
function tally(found) {
  if (found.length < 7) return '';
  const n = (st) => found.filter((r) => !r.infra && !r.micro && (st === 'existing' ? r.status !== 'committed' && r.status !== 'indicative' : r.status === st)).length, c = [[n('existing'), 'existing'], [n('committed'), 'committed'], [n('indicative'), 'indicative'], [found.filter((r) => r.micro).length, 'microgrid']].filter(([k]) => k);
  return c.length < 2 ? '' : ' (' + c.map(([k, t]) => k + ' ' + t + (t === 'microgrid' && k > 1 ? 's' : '')).join(', ') + ')';
}
function sayFound({found}) {
  if (found.length === 1) { const r = found[0]; return {recs: found, say: [stop(oneLine(r)), ...(r.news ? [r.news] : overdue(r) ? ['Its ' + dueBy(r) + ' target has passed, and this page has no newer date.'] : []), ...(r.source ? ['Source: ' + r.source + '.'] : [])], go: r.micro || r.island ? 'offgrid' : r.infra ? 'infra' : r.status === 'committed' || r.status === 'indicative' ? 'planned' : 'map'}; }
  const big = found.filter((r) => !r.infra), say = [found.length + ' matches on this page' + tally(found) + ':'];
  return {say, recs: found.slice(0, 6), items: found.slice(0, 6).map(oneLine), more: found.length > 6 ? 'And ' + (found.length - 6) + ' more. Add a place, company or energy type to narrow it down.' : '', go: big.length && big.every((r) => r.island || r.micro) ? 'offgrid' : 'map'};
}
const COMPANY = {smc: 'San Miguel', 'san miguel': 'San Miguel', smgp: 'San Miguel', aboitiz: 'Aboitiz Power', meralco: 'Meralco PowerGen', mgen: 'Meralco PowerGen', acen: 'ACEN', ayala: 'ACEN', dmci: 'DMCI and Semirara', semirara: 'DMCI and Semirara', 'first gen': 'First Gen and EDC', edc: 'First Gen and EDC', 'energy development corporation': 'First Gen and EDC', alsons: 'Alsons Power', citicore: 'Citicore',
  filinvest: 'Filinvest', petrogreen: 'PetroGreen', 'prime infra': 'Prime Infra', psalm: 'Government (NPC, PSALM)', napocor: 'Government (NPC, PSALM)', 'national power': 'Government (NPC, PSALM)', 'solar philippines': 'Solar Philippines', copenhagen: 'Copenhagen Infrastructure Partners', envision: 'Envision Energy'};
function sayCompany(group, g, fuel, status) {
  if (fuel) { const f = plants().filter((r) => !r.micro && !r.infra && r.fuel === fuel && (!status || r.status.startsWith(status)) && r.groups.split('; ').includes(group) && inGrid(g)(r)).sort((a, b) => b.mw - a.mw); return f.length ? sayFound({found: f}) : {say: ['No ' + fuel.toLowerCase() + ' sites are matched to ' + group + ' in ' + where(g) + ' on this page’s map.'], go: 'owners'}; }
  const o = rows('owners').find((r) => r.group === group && r.isle === (g || 'all')); if (!o) return null;
  const act = ['Show its sites on the map', () => { state.isle = g || 'all'; explore.company(group); }];
  const top = plants().filter((r) => !r.micro && !r.infra && r.status.startsWith('existing') && r.groups.split('; ').includes(group) && inGrid(g)(r)).sort((a, b) => b.mw - a.mw).slice(0, 5);
  return {say: [group + ', ' + where(g) + ': ' + f0(o.running) + ' MW existing, ' + f0(o.committed) + ' MW in firm plans and ' + f0(o.indicative) + ' MW in early plans, counting only the sites on this page’s map.', ...(top.length ? ['Largest existing plants: ' + top.map((r) => r.name + ' (' + mws(r.mw) + ')').join(', ') + '.'] : []), 'Company groups were matched by hand, and shared plants count for each partner.'], act, next: ['Which company has the most planned projects?', group === 'San Miguel' ? 'Is San Miguel bigger than Aboitiz?' : 'Compare San Miguel with ' + group], go: 'owners'};
}

function sayCompanies(q, g) {
  const k = /\bindicative\b/.test(q) ? 'indicative' : /\b(planned|committed|upcoming|future|new)\b/.test(q) ? 'committed' : 'running', name = {running: 'existing', committed: 'committed', indicative: 'indicative'}[k];
  const top = rows('owners').filter((r) => r.isle === (g || 'all') && r[k] > 0 && !(/\bprivate\b/.test(q) && /^Government/.test(r.group))).sort((a, b) => b[k] - a[k]).slice(0, 6);
  return {say: ['Company groups with the most ' + name + ' MW in ' + where(g) + ', counting only the sites on this page’s map:'], items: top.map((r) => r.group + ': ' + f0(r[k]) + ' MW'), more: 'Groups were matched by hand, and shared plants count for each partner.', go: 'owners'};
}
// ---- totals
function sayCapacity(q, g, fuel) {
  const c = rows('isle_cap').filter((r) => r.isle === (g || 'all')), total = sum(c, (r) => r.fuel === 'Storage' ? 0 : r.mw);
  if (fuel) {
    const r = c.find((x) => x.fuel === fuel), mw = r ? r.mw : 0, top = plants().filter((x) => x.status === 'existing' && x.fuel === fuel && inGrid(g)(x)).sort((a, b) => b.mw - a.mw);
    return {say: [fuel + ' in ' + where(g) + ': ' + f0(mw) + ' MW installed' + (r && r.share_pct != null ? ', or ' + f1(r.share_pct) + '% of capacity on the main grids' : '') + ', at 30 September 2026.', ...(top.length ? ['The map shows ' + top.length + ' of these plants, mostly 10 MW or more. Largest: ' + top.slice(0, 5).map((x) => x.name + ' (' + mws(x.mw) + ')').join(', ') + '.'] : [])], act: ['Show them on the map', () => explore.fuel(fuel, g)], next: ['Largest ' + fuel.toLowerCase() + ' plants', 'Planned ' + fuel.toLowerCase() + ' projects'], go: 'energy'};
  }
  return {say: ['Installed capacity in ' + where(g) + ': ' + f0(total) + ' MW on the main grids at 30 September 2026, without storage.', c.filter((r) => r.mw && r.fuel !== 'Storage').sort((a, b) => b.mw - a.mw).map((r) => r.fuel + ' ' + f1(r.share_pct) + '%').join(', ') + '.', 'This is how much the plants could make at most, not what they are making now.'], go: 'energy'};
}
function sayFuels(fuels, g, planned) {
  const k = g || 'all', c = rows('isle_cap').filter((r) => r.isle === k), t = rows('planned_types'), at = (f, st) => sum(t.filter((r) => r.status === st && r.fuel === f), (r) => r[k]);
  if (planned) return {say: ['Planned projects in ' + where(g) + ', from DOE’s lists:'], items: fuels.map((f) => f + ': ' + f0(at(f, 'committed')) + ' MW in firm plans, ' + f0(at(f, 'indicative')) + ' MW in early plans'), more: 'Firm plans are what DOE calls committed projects. Early plans are its indicative ones, and some may never be built.', go: 'planned'};
  return {say: ['Installed capacity in ' + where(g) + ' on the main grids, at 30 September 2026:'], items: fuels.map((f) => { const r = c.find((x) => x.fuel === f); return f + ': ' + f0(r ? r.mw : 0) + ' MW' + (r && r.share_pct != null ? ' (' + f1(r.share_pct) + '%)' : ''); }), more: 'This is how much the plants could make at most, not what they are making now.', go: 'energy'};
}
function sayFirms(firms, g) {
  const o = firms.map((n) => rows('owners').find((r) => r.group === n && r.isle === (g || 'all'))).filter(Boolean); if (o.length < 2) return null;
  return {say: ['In ' + where(g) + ', counting only the sites on this page’s map:'], items: o.map((r) => r.group + ': ' + f0(r.running) + ' MW existing, ' + f0(r.committed) + ' MW in firm plans, ' + f0(r.indicative) + ' MW in early plans'), more: 'Groups were matched by hand, and shared plants count for each partner.', go: 'owners'};
}
function sayPlanned(q, g, fuel) {
  const t = rows('planned_types'), k = g || 'all', at = (st) => sum(t.filter((r) => r.status === st && (fuel ? r.fuel === fuel : r.fuel !== 'Storage')), (r) => r[k]);
  const top = plants().filter((r) => (r.status === 'committed') && inGrid(g)(r) && (!fuel || r.fuel === fuel)).sort((a, b) => b.mw - a.mw).slice(0, 4);
  return {say: ['Planned ' + (fuel ? fuel.toLowerCase() + ' ' : '') + 'projects in ' + where(g) + ', from DOE’s lists: ' + f0(at('committed')) + ' MW in firm plans and ' + f0(at('indicative')) + ' MW in early plans' + (fuel ? '' : ', without storage') + '.', ...(top.length ? ['Largest firm plans mapped: ' + top.map((r) => r.name + ' (' + mws(r.mw) + ')').join(', ') + '.'] : []), 'Firm plans are what DOE calls committed projects. Early plans are its indicative ones, and some may never be built. The lists have different dates, so don’t add them together.'], act: ['Show them on the map', () => explore.planned(fuel, g)], next: ['Which company has the most planned projects?', '2027 outlook'], go: 'planned'};
}
function sayLargest(g, fuel) {
  const top = plants().filter((r) => r.status === 'existing' && inGrid(g)(r) && (!fuel || r.fuel === fuel)).sort((a, b) => b.mw - a.mw).slice(0, 5);
  return top.length ? {say: ['Largest existing ' + (fuel ? fuel.toLowerCase() + ' ' : '') + 'plants in ' + where(g) + ', by installed MW:'], recs: top, items: top.map(oneLine), go: 'map'} : null;
}
function sayMix(g) {
  const r = rows('isle_mix').find((x) => x.isle === (g || 'all'));
  return r ? {say: ['Electricity generated in ' + where(g) + ' in 2025: ' + f1(r.total_twh) + ' TWh. Coal and oil made ' + f1(r.coal_oil_pct) + '%, natural gas ' + f1(r.gas_pct) + '% and renewables ' + f1(r.renewables_pct) + '%.', ...(g ? [] : ['In December 2026, DOE put the renewable share at nearly 26%.'])], go: 'mix'} : null;
}
function sayOffgrid(q, g) {
  const o = rows('offgrid_isle').find((r) => r.isle === (g || 'all')), l = rows('offgrid_list').filter(inGrid(g));
  return {say: ['Off-grid islands and remote towns run their own small plants. DOE counts ' + f0(o.installed_mw) + ' MW installed' + (g ? ' in off-grid ' + GRIDS[g] : '') + ' at 31 March 2026, of which ' + f0(o.dependable_mw) + ' MW can be relied on.', 'The page also lists ' + o.running + ' existing community microgrids and ' + o.coming + ' being built or awarded.', 'Main islands: ' + l.map((r) => r.island).join(', ') + '. Ask about one by name.'], go: 'offgrid'};
}
function sayIsland(q) {
  const r = rows('offgrid_list').find((x) => clean(x.island).split(' ').some((w) => w.length > 4 && !['islands', 'zamboanga'].includes(w) && q.includes(w)));
  return r ? {say: [(/ and |, /.test(r.island) ? r.island + ' run on small grids of their own' : r.island + ' runs on its own small grid') + '. Plants found: ' + r.plants.map((p) => p.name + ' (' + mws(p.mw) + ')').join(', ') + '.', stop('Run by: ' + r.companies), ...(r.note ? [r.note] : []), ...soonTo(r.island.toLowerCase()).map((c) => 'No undersea link to a main grid yet. NGCP plans one, ' + c.cable + ', with a ' + c.year + ' target.'), 'This isn’t every plant, so the island’s real total is likely higher.'], act: ['Show it on the map', () => explore.island(r)], next: ['Off-grid islands', 'What is a microgrid?'], go: 'offgrid'} : null;
}
function saySub(q) {
  const k = q.replace(/\b(where|is|a|an|the|what|who|runs?|owns?|operates?|show|me|nasaan|saan|ang|sa|find|locate|location|of|map|substations?|sub)\b/g, ' ').replace(/ +/g, ' ').trim(); if (!k) return null;
  const found = rows('subs').filter((r) => r.named && (' ' + clean(r.name) + ' ').includes(' ' + k + ' ')); if (!found.length) return null;
  const line = (r) => r.name + ': ' + kvText(r) + (r.operator ? ', run by ' + r.operator : '') + ', at ' + r.lat.toFixed(4) + '° N, ' + r.lon.toFixed(4) + '° E';
  return {say: [found.length === 1 ? stop(line(found[0])) : 'Substations with that name:', 'The position is from OpenStreetMap volunteers, in a copy from April 2019.'], items: found.length > 1 ? found.slice(0, 6).map(line) : null, act: ['Show it on the map', () => explore.show(found[0])], go: 'wires'};
}
const sayLocalLines = () => ({say: ['This page found no public official source with exact positions of 69 kV and local utility lines. They are run by electric cooperatives and companies like Meralco.', 'The open map it uses has only ' + f0(wire('69', 'km')) + ' km of 69 kV line, so an empty area doesn’t mean there’s no line. OpenStreetMap’s volunteers have mapped more since then.'], act: ['Show the lines on the map', () => explore.wires('69')], go: 'wires'});
function sayGrid(g) {
  const r = rows('gridsize').filter(inGrid(g));
  return {say: ['NGCP’s transmission grid in ' + where(g) + ' at December 2025: ' + f0(sum(r, (x) => x.line_ckm)) + ' circuit km of lines, ' + f0(sum(r, (x) => x.substations)) + ' substations and ' + f0(sum(r, (x) => x.mva)) + ' MVA of capacity.', 'NGCP is a private company that runs the lines. The government still owns them, through TransCo.', 'The map can show the routes of the main lines and ' + f0(rows('subs').length) + ' substations, including ones run by local utilities.'], act: ['Show the lines on the map', () => explore.wires(null, g)], next: ['Where are the 69 kV lines?', 'Undersea cables'], go: 'wires'};
}
const soonTo = (q) => rows('planned_cables').filter((c) => c.cable.split(' to ').some((n) => !/Luzon|Visayas/.test(n) && q.includes(n.toLowerCase())));
function sayCables(q) {
  const soon = soonTo(q);
  if (soon.length || /\b(planned|future|new|upcoming|second)\b/.test(q)) return {say: ['Undersea links in NGCP’s plan that aren’t built yet:'], items: (soon.length ? soon : rows('planned_cables')).map((c) => c.cable + ': target ' + c.year + (c.mw ? ', ' + f0(c.mw) + ' MW' : '') + ' (' + c.landing + '). ' + c.note), go: 'cables'};
  const named = rows('cables').filter((c) => c.cable.replace(/,.*/, '').split(' to ').every((n) => q.includes(n.toLowerCase()))); return {say: ['Undersea power cables, and the most each can carry in NGCP’s 2026 plan:'], items: (named.length ? named : rows('cables')).map((c) => c.cable + ': ' + f0(c.mw) + ' MW' + (c.sea_km ? ', about ' + c.sea_km + ' km under the sea' : '') + ' (' + c.landing + ')'), act: named.length === 1 ? ['Show it on the map', () => explore.show(named[0])] : null, next: ['How much can the Luzon to Visayas cable carry?', 'Who runs the grid?'], go: 'cables'}; }
function saySupply(g) {
  const w = rows('week').filter((r) => !g || r.key === g), r = estAt(clockSlot()); if (!w.length || !r) return null;
  const s = sum(w, (x) => x.supply_low), d = estMw(r, g);
  return {say: ['For ' + span(rows('week')) + ', DOE expected at least ' + f0(s) + ' MW of supply in ' + where(g) + '. Estimated demand now is ≈' + gw(d) + ' GW, which would leave roughly ' + gw(s - d) + ' GW spare.', 'Alerts in that outlook: ' + rows('week')[0].alerts.toLowerCase() + '. This page can’t see today’s plant outages.'], go: 'doe-week'};
}
function sayPrice(g) {
  const r = rows('iemop').find((x) => x.grid === (g ? GRIDS[g] : 'System'));
  return r ? {say: ['Average spot price in ' + where(g) + ' in November 2026: ₱' + f2(r.price_php_kwh) + ' per kWh, ' + (r.price_chg_pct < 0 ? 'down ' : 'up ') + f1(Math.abs(r.price_chg_pct)) + '% from October. Source: IEMOP, as reported by Context.ph.', 'That is the wholesale price between power companies. Your bill also has transmission, distribution, taxes and other charges. For those, ask “Electricity price in Cebu”.'], go: 'november'} : null;
}
const GLOSSARY = [[/\bsub ?stations?\b/, 'A substation changes electricity from one voltage to another, so it can travel far or be used nearby.'], [/\bdependable\b|can be relied on/, 'Dependable capacity is how much a plant can be counted on to supply. It is lower than installed capacity, which is the most it was built for.'], [/\bcommitted\b/, 'Committed projects are the firmer ones on DOE’s list of planned plants. This page calls them firm plans.'], [/\bindicative\b/, 'Indicative projects are on DOE’s list but still being developed. Some may never be built.'],
  [/\bspot market\b|\bwesm\b/, 'The spot market (WESM) is where power companies buy and sell electricity. The spot price is what a kilowatt-hour sells for there.'], [/\bmicro ?grids?\b/, 'A microgrid is a small local system that makes and shares its own power, often for one island or village.'], [/\bhvdc\b|\bdc\b/, 'HVDC is high-voltage direct current. It is used for the long undersea links between Luzon, Visayas and Mindanao.'],
  [/\b(yellow|red) alert\b/, 'A yellow alert means spare supply is thin. A red alert means supply isn’t enough, so rotating brownouts are possible.'], [/\bdoe\b/, 'DOE is the Department of Energy. Its plant lists and weekly outlooks are the main sources for this page.'], [/\biemop\b/, 'IEMOP is the Independent Electricity Market Operator of the Philippines. It runs the wholesale spot market.'], [/\binstalled\b/, 'Installed capacity is the most a plant was built to make.'], [/\b(mw|gw|megawatts?|gigawatts?)\b/, 'A megawatt (MW) is 1,000 kilowatts. A gigawatt (GW) is 1,000 MW.']];
const contact = {say: ['Aldrich Fenix designed this page with Juan Miguel Recondo, assisted by Claude. It’s a personal project, not an official DOE, NGCP or IEMOP page.', 'To report a mistake or suggest something, open an issue on GitHub.'], link: [REPO + '/issues', 'Open GitHub issues']};

const OFF_TOPIC = /\b(weather|panahon|president|election|news|joke|recipe|poem|translate|homework|capital of|exchange rate|stocks?)\b/;
const sayUpdated = () => { const l = rows('lastcheck')[0], w = rows('week'); return {say: ['The page is checked for new DOE and NGCP figures each morning, around 8:19 AM Manila time.' + (l ? ' Last check: ' + new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Manila', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).format(new Date(l.checked_at)) + '.' : ''), ...(w.length ? ['The newest DOE outlook found covers ' + span(w) + '.'] : [])], go: 'now'}; };
function sayCo2Years(q) {
  const ys = /\bsince\b|\bfrom (19|20)\d\d\b/.test(q) ? [] : (q.match(/\b(19\d\d|20\d\d)\b/g) || []).map(Number), much = (v) => v === 0 ? 'none' : v < .05 ? 'under 0.1 million' : 'about ' + co2.text(v) + ' million', t = (r) => 'coal plants ' + much(r.coal) + ' tonnes, gas plants ' + much(r.gas), r = ys.length === 1 ? co2.year(ys[0]) : null;
  if (ys.length && !ys.some(co2.year)) return {say: ['The CO₂ estimates on this page cover 1990 to 2026. No openly licensed source was found for earlier years.'], go: 'co2-history'};
  if (r) return {say: ['Estimated CO₂ in ' + co2.label(r.year) + ': ' + t(r) + '. Both together: likely ' + co2.text(r.low) + ' to ' + co2.text(r.high) + ' million tonnes.', 'It’s worked out from the power made, not measured.'], act: ['Show ' + r.year + ' on the chart', () => co2.pick(r.year)], go: 'co2-history'};
  const pick = ys.length > 1 ? [...new Set(ys)].sort() : [1990, 2000, 2010, 2020, 2025, 2026];
  return {say: ['Estimated CO₂ from coal and gas plants, nationwide:'], items: pick.map((y) => co2.year(y)).filter(Boolean).map((x) => co2.label(x.year) + ': ' + t(x)), more: (/\b1[0-8]\d\d\b|\b19[0-8]\d\b/.test(q) ? 'The estimates start in 1990. ' : '') + 'They’re worked out from the power made, not measured.', next: ['CO₂ from coal plants in 2024', 'How much CO₂ does the grid emit now?'], go: 'co2-history'};
}
function sayCarbon(q, g) {
  const t = askedTime(q), slot = t == null ? clockSlot() : t, r = estAt(slot), k = g || 'all', c = signals.carbon(r, k), f = signals.factor(k); if (!c) return null;
  const n = (v) => f0(v >= 1000 ? Math.round(v / 100) * 100 : Math.round(v / 10) * 10);
  return {say: ['Estimated CO₂ from power in ' + where(g) + ' at ' + hhmm(slot) + ' today: about ' + n(c.low) + ' to ' + n(c.high) + ' tonnes an hour, or ' + f0(Math.round(f.low * 100) * 10) + ' to ' + f0(Math.round(f.high * 100) * 10) + ' grams for each kWh used.', 'It isn’t measured. It uses DOE’s emission factors, its 2026 renewable share and this page’s demand estimate, so it can’t show cleaner hours of the day.'], act: t == null && !g ? null : ['Set the page to ' + [g ? GRIDS[g] : '', t == null ? '' : hhmm(t)].filter(Boolean).join(', '), () => explore.time(slot, g)], next: ['How much coal is in Luzon?', 'How much renewable energy is there?'], go: 'carbon'};
}
const sayFrequency = () => ({say: ['The grid aims for 60 Hz. The Philippine Grid Code’s normal limits are 59.7 to 60.3 Hz.', 'This page has no live reading, because it hasn’t found a public one. It shows four real drops. The lowest was 58.74 Hz in Luzon on 13 May 2026, when two main power lines tripped.'], next: ['Yellow alerts in Visayas', 'Is there enough supply?'], go: 'frequency'});
function sayImports() {
  const v = signals.transfers().find((r) => r.grid === 'vis'), m = signals.transfers().find((r) => r.grid === 'min'), r = estAt(clockSlot()); if (!v) return null;
  return {say: ['The Philippines imports no electricity from other countries. No cable links its grid to another country yet.', 'Power does move between islands. In July 2026, DOE said Visayas was bringing in about 450 MW from Mindanao and up to 250 MW from Luzon. Over 2025, the latest full year, Visayas took in roughly ' + f1(v.net_twh) + ' TWh (at least ' + f1(v.bound_twh) + ') and Mindanao sent out roughly ' + f1(-m.net_twh) + ' TWh.', ...(r ? ['By this page’s estimate, both cables to Visayas could cover up to ' + f0(signals.share(r)) + '% of its demand at this hour. This page can’t see the real flow.'] : [])], next: ['How many undersea cables are there?', 'What is demand in Visayas now?'], go: 'imports'};
}
function sayAvail(q, g) {
  const kind = /\b(derat\w*|de rated|reduced)\b/.test(q) ? 'reduced' : /\b(back in service|back online)\b/.test(q) ? 'back' : /\b(forced|unplanned|tripped)\b/.test(q) ? 'forced' : /\b(maintenance|pms|planned|scheduled)\b/.test(q) ? 'planned' : null;
  const named = avail.find(q), all = rows('availability').filter((r) => (!g || r.grid === g) && (!kind || r.state === kind)), pick = (named.length ? named : all).slice().sort((a, b) => d3.descending(a.reported, b.reported)), top = pick.slice(0, 6);
  if (!pick.length) return {say: ['No public report of that was found' + (g ? ' for ' + where(g) : '') + '. This page can’t see which plants are running now.'], go: 'availability'};
  return {say: ['This page can’t see which plants are running now. These are the last public reports found from NGCP and DOE' + (named.length || !g ? '' : ' for ' + where(g)) + ':'], items: top.map((r) => avail.line(r) + '.' + (named.length ? ' ' + r.detail + avail.late(r) : '')), recs: top.map((r) => { const s = rows('stations').find((x) => x.name === r.plant) || {}; return {name: r.name, rec: s, lat: s.lat}; }), more: 'A unit may have changed since its date.' + (pick.length > top.length ? ' ' + (pick.length - top.length) + ' more are on the page.' : ''), next: ['Yellow alerts in Visayas', 'Is there enough supply?'], go: 'availability'};
}
const AVAIL = /\b(maintenance|pms|derat\w*|de rated|reduced (output|capacity)|offline|tripped|unavailable|availability|out of service|shut ?down|back in service|back online|nasira|sira|not (running|working|operating))\b|\b(forced|planned|unplanned|scheduled) outages?\b|\b(plants?|units?|planta)\b.*\boutages?\b|\boutages?\b.*\b(plants?|units?|planta)\b|\bplants?\b.*\b(running|operating|working)\b.*\b(now|today|ngayon)\b/;
// ---- hazards and provinces (hazard.js and area.js)
const HAZARD = /\b(hazards?|faults?|fault ?lines?|earthquakes?|quakes?|lindol|volcano\w*|bulkan|eruptions?|pumutok|ash ?fall|typhoons?|bagyong?|storms?|cyclones?|floods?|flooding|baha|landslides?|storm surge|tsunami|liquefaction|disasters?|kalamidad|calamit\w+|resilien\w+|vulnerable)\b/;
const CARE = 'This shows what is near a hazard, not what would break. For warnings, follow PAGASA and PHIVOLCS.';
function sayHazard(q, g) {
  if (!hazard.places().length) return null;
  const wet = /\b(floods?|flooding|baha|landslides?|storm surge|tsunami|liquefaction)\b/.test(q), shake = /\b(faults?|fault ?lines?|earthquakes?|quakes?|lindol)\b/.test(q), ash = /\b(volcano\w*|bulkan|eruptions?|pumutok|ash ?fall)\b/.test(q), blow = /\b(typhoons?|bagyong?|storms?|cyclones?)\b/.test(q), s = hazard.storm(q);
  if (wet) return {say: ['This page doesn’t map floods, landslides, storm surge, tsunami or liquefaction. Project NOAH has open maps of the first three, and PHIVOLCS’ HazardHunterPH checks one exact spot.'], link: ['https://noah.up.edu.ph/', 'Open Project NOAH'], next: ['What should I do in a flood?', 'Which plants are near a fault?'], go: 'hazards'};
  if (/\b(now|today|ngayon|coming|next|forecast|signal|tomorrow|bukas)\b/.test(q)) return {say: ['This page has no forecasts or warnings. Please check PAGASA for typhoons, and PHIVOLCS for earthquakes and volcanoes.'], link: ['https://www.pagasa.dost.gov.ph/', 'Open PAGASA'], next: ['What should I do in a typhoon?'], go: 'hazards'};
  if (s && !shake && !ash) { const t = hazard.tally(s, 1e9, g || 'all'); return {say: ['If ' + hazard.full(s) + ' crossed today’s grid, its typhoon-force winds would pass over ' + f0(t.plants) + ' mapped plants (' + mws(t.mw) + ') and ' + f0(t.subs) + ' substations' + (g ? ' in ' + where(g) : '') + '.' + (t.list.length ? ' The largest:' : ''), ...(t.list.length ? [] : [CARE])], items: t.list.slice(0, 4).map((r) => r.name + ': ' + mws(r.mw)), recs: t.list.slice(0, 4).map((r) => ({name: r.name, rec: r, lat: r.lat})), more: CARE, act: ['Replay it', () => { friendly.reveal($('hazards')); hazard.pick(s, true); }], next: ['Which plants are near a fault?', 'Which typhoons reached the most plants?'], go: 'hazards'}; }
  const rest = q.replace(new RegExp(HAZARD.source, 'g'), ' ').replace(/\b(active|nearest|closest|close|near|risks?|risky|safe|exposed|exposure|lines?|hit|reached|winds?|most|far|km|danger\w*|malapit|province|hazard)\b/g, ' ').replace(/ +/g, ' ').trim(), prov = area.find(rest), vol = ash && rows('volcanoes').find((v) => (' ' + rest + ' ').includes(' ' + clean(v.name) + ' '));
  if (vol) { const a = hazard.places().filter((p) => p.kind === 'plant').map((p) => ({r: p.r, km: d3.geoDistance([p.r.lon, p.r.lat], [vol.lon, vol.lat]) * 6371})).sort((x, y) => x.km - y.km), n = a.filter((p) => p.km <= hazard.VOLCANO_KM); return {say: [(n.length ? f0(n.length) + ' mapped plant' + (n.length === 1 ? ' is' : 's are') : 'No mapped plant is') + ' within ' + hazard.VOLCANO_KM + ' km of ' + vol.name + ' volcano. The closest:'], items: a.slice(0, 4).map((p) => p.r.name + ': ' + f0(p.km) + ' km'), recs: a.slice(0, 4).map((p) => ({name: p.r.name, rec: p.r, lat: p.r.lat})), more: CARE, go: 'hazards'}; }
  const whole = plants().find((r) => r.rec && !r.micro && !r.infra && r.nameKey.trim().includes(' ') && (' ' + rest + ' ').includes(r.nameKey)), hit = whole ? {found: [whole]} : rest && !prov && findPlants(rest, g, null, null), one = hit && hit.found.find((r) => r.rec && hazard.note(r.rec)); if (one) return {say: [one.name + ':', hazard.note(one.rec)], recs: [one], go: 'hazards'};
  if (prov) { const b = area.brief(prov.name); return {say: [prov.name + ': ' + (blow && !shake && !ash ? b.typhoons : (shake || ash) && !blow ? b.faults : b.typhoons + ' ' + b.faults), CARE], act: ['Open ' + prov.name, () => area.pick(prov.name, true)], go: 'area'}; }
  const all = hazard.sum(g || 'all'), pc = (v) => mws(v) + ' (' + f0(v / all.mw * 100) + '%)';
  if (!blow && !shake && !ash) return {say: ['Of ' + mws(all.mw) + ' of mapped plants in ' + where(g) + ':'], items: [pc(all.fault) + ' is within ' + hazard.FAULT_KM + ' km of a mapped active fault', pc(all.volcano) + ' is within ' + hazard.VOLCANO_KM + ' km of an active volcano', pc(all.often) + ' was inside typhoon-force winds five times or more from ' + hazard.SPAN], more: CARE + ' For floods and landslides, see Project NOAH.', link: ['https://noah.up.edu.ph/', 'Open Project NOAH'], next: ['Which plants are near a fault?', 'Which typhoons reached the most plants?'], go: 'hazards'};
  const of = (v) => mws(v) + ', or ' + f0(v / all.mw * 100) + '% of mapped plant capacity in ' + where(g) + ',';
  if (blow && !shake && !ash) return {say: ['From ' + hazard.SPAN + ', ' + f0(hazard.storms().length) + ' typhoons brought typhoon-force winds over at least one mapped site. ' + of(all.often) + ' was inside them five times or more.', 'Those that reached the most plant capacity:'], items: d3.sort(hazard.storms(), (x) => -x.mw).slice(0, 4).map((x) => hazard.full(x) + ': ' + mws(x.mw)), more: CARE, next: ['Typhoon Yolanda', 'Hazards in Batangas'], go: 'hazards'};
  if (ash && !shake && !blow) return {say: [of(all.volcano).replace(/^./, (c) => c.toUpperCase()) + ' is within ' + hazard.VOLCANO_KM + ' km of an active volcano. Ash can travel much further than that.', CARE], next: ['Which plants are near Taal volcano?'], go: 'hazards'};
  const near = hazard.places().filter((p) => p.kind === 'plant' && p.x.f <= hazard.FAULT_KM && (!g || p.r.grid === g)).sort((a, b) => b.r.mw - a.r.mw);
  return {say: [f0(near.length) + ' mapped plants, ' + of(all.fault) + ' are within ' + hazard.FAULT_KM + ' km of a mapped active fault. The largest:'], items: near.slice(0, 5).map((p) => p.r.name + ': ' + mws(p.r.mw) + ', ' + hazard.kmText(p.x.f) + ' away'), recs: near.slice(0, 5).map((p) => ({name: p.r.name, rec: p.r, lat: p.r.lat})), more: CARE + ' Strong shaking can reach much further than 5 km.', next: ['Which typhoons reached the most plants?', 'Hazards in Batangas'], go: 'hazards'};
}
// ---- future demand (future.js)
function sayFuture(q) {
  if (!future.ready()) return null; const y = +(q.match(/\b(20\d\d)\b/) || [])[1] || 2035;
  if (y > 2040) return {say: ['This page’s estimate stops at 2040. DOE’s own plan forecasts a peak of ' + f0(future.doe().at(-1)[1]) + ' MW in 2050.'], act: ['See it to 2040', () => future.show(2040)], go: 'future'};
  const a = future.at(y, 'mid'), mw = (c) => future.round(future.peakAt(y, c)), d = future.peakAt(y, 'mid') - future.supply(y);
  return {say: ['By this page’s estimate, peak demand could be about ' + mw('mid') + ' MW in ' + y + ', from ' + mw('low') + ' to ' + mw('high') + '. That’s for the whole country, with about ' + f0(a.total / 1000) + ' TWh used in the year and ' + f1(a.people / 1e6) + ' million people.', (d > 0 ? 'That’s about ' + future.round(d) + ' MW more than' : 'That’s within') + ' the power DOE expects to have in 2027 plus firm plans that run day or night. If past growth continues, demand could pass that by about ' + future.yearText(future.passes('mid', true)) + '.', 'It’s a projection of past growth, not a DOE forecast. Its tests on past years all came out too low.'], act: ['See ' + y + ' on the chart', () => future.show(y)], next: ['How long does it take to build a power plant?', 'How much power will we need in ' + (y === 2040 ? 2030 : 2040) + '?'], go: 'future'};
}
function sayBuild(q) {
  const all = future.build(), some = all.filter((r) => q.split(' ').some((w) => w.length > 2 && clean(r.type).split(' ')[0].startsWith(w.replace(/s$|y$|ies$/, '')))); if (!all.length) return null;
  return {say: ['US government planning figures for how long a plant takes to build:'], items: (some.length ? some : all).map((r) => r.type + ': ' + r.years + (r.years === 1 ? ' year' : ' years')), more: (/\bcoal\b/.test(q) ? 'The table gives coal only with carbon capture, so it isn’t listed. ' : '') + 'Permits, land, financing and grid connection in the Philippines can add years.', act: ['See when to start', () => future.reveal()], next: ['How much power will we need in 2035?'], go: 'future'};
}
const WHO = [['lgu', /\b(lgus?|local government|mayor|governor|planners?|munisipyo|kapitolyo)\b/, 'LGU planners'], ['dev', /\bdevelopers?\b/, 'developers'], ['inv', /\b(investors?|investments?|invest)\b/, 'investors'], ['biz', /\b(business\w*|negosyo|factory|factories)\b/, 'businesses']];
function sayProvince(q) {
  const who = WHO.find(([, p]) => p.test(q)), prov = area.find(q); if (!who && !(prov && /\b(profile|about|province|lalawigan|summary)\b/.test(q)) || !rows('provinces').length) return null;
  const n = prov ? prov.name : area.name, b = prov && area.brief(n);
  return {say: [...(b ? [n + ': ' + f0(b.plants) + ' mapped plant' + (b.plants === 1 ? '' : 's') + (b.plants ? ' (' + mws(b.mw) + ')' : '') + ', ' + f0(b.firm) + ' firm project' + (b.firm === 1 ? '' : 's') + ', ' + b.lines.replace(/^N/, 'n')] : []), '“Your province” has a view for ' + (who ? who[2] : 'LGU planners, developers, businesses and investors') + ': plants, plans, lines and hazards in one place, with a file to download.' + (who && who[0] === 'inv' ? ' It gives facts, not investment advice.' : '')], act: ['Open ' + n, () => { if (who) area.view(who[0]); area.pick(n, true); }], next: ['Hazards in ' + n, 'Power plants in ' + n], go: 'area'};
}
const RULES = [
  [/./, (q, g) => respond.answer(q) || usage.answer(q, g)],
  [/^(hi|hello|hey|kumusta|kamusta|good (morning|afternoon|evening)|magandang \w+)( po| there)?$/, () => ({say: ['Kumusta! Ask me about demand, power plants, companies, planned projects, off-grid islands or how the estimate works.']})],
  [/^(help|tulong|menu)$|\bwhat can (you|i)\b|\bhow (do|can|to) .*\buse (this|the)\b.*\b(page|site|website|dashboard|map)\b/, () => ({say: ['Type a question in English or simple Taglish. You can ask about:'], items: ['Estimated demand now, at a set time or today’s peak, for each main grid', 'A plant, company, town, province or off-grid island', 'Planned projects, power lines, substations, undersea cables, alerts and spot prices', 'Carbon output, grid frequency and power imports', 'How the estimate works and where the data comes from']})],
  [/\b(map|mapa)\b|\b(colou?rs?|kulay|shapes?|symbols?|icons?|marks?|legend|hollow|hexagons?)\b.*\b(mean\w*|stand|for|ibig|what|ano)\b|\b(what|ano)\b.*\b(colou?rs?|kulay|shapes?|symbols?|icons?|legend|hollow|hexagons?)\b/, (q) => /\b(plants?|projects?|solar|wind|coal|hydro)\b/.test(q) ? null : ({say: ['Each color and shape on the map is an energy type, matching the list called “Power stations by energy type”. Bigger marks mean more megawatts, and white hexagons are gas, LNG and oil sites.', 'Hollow marks are less certain projects, or microgrids still being built. Tap any mark to see who runs it. The map doesn’t show which plants are generating right now.'], go: 'map'})],
  [/\b(patterns?|weaves?|weaving|binakol|banig|vinta|parol|habi)\b/, () => ({say: ['The page has a pattern for each island group: binakol weaving from Ilocos and Abra for Luzon, banig mats from Basey, Samar for Visayas, and the striped sails of the vinta for Mindanao. The star is a parol, a Christmas lantern.'], go: 'patterns'})],
  [/^(thanks?|thank you|salamat|ty|ok|okay)\b.{0,12}$/, () => ({say: ['Walang anuman! You’re welcome.']})],
  [/\b(are you|is this|ikaw ba)\b.*\b(ai|bot|robot|human|person|claude|chatgpt|tao)\b/, () => ({say: ['I’m an automatic helper that looks things up in this page’s data. I’m not AI and not a person.']})],
  [/\b(privacy|tracking|cookies?)\b|\b(save|store|record|see|collect|track) (my|our|me)\b/, () => ({say: ['Questions you type here stay in your browser. This page doesn’t send them anywhere.']})],
  [/\b(carbon|co2|emissions?|greenhouse)\b.*\b(sources?|references?|credits?|cite|citation|licen[cs]es?|copyright|open (source|data)|galing|pinagkunan)\b|\b(sources?|references?|credits?|licen[cs]es?|open (source|data))\b.*\b(carbon|co2|emissions?)\b/, () => ({say: ['The CO₂ figures are this page’s own estimates. They use DOE’s power statistics, DENR’s greenhouse gas manual, and World Bank and Ember data under CC BY 4.0.', 'Every year’s estimate uses open data or Philippine government figures. The likely range uses the UN climate panel’s guidelines, which are free to read but not openly licensed. The credits list each one.'], go: 'co2-credits'})],
  [/\b(carbon|co2|emissions?|greenhouse|ghg|pollution)\b/, (q, g, f) => /\b(19\d\d|20\d\d)\b/.test(q) || ((f === 'Coal' || /\bgas plants?\b/.test(q)) && !/\b(now|today|ngayon)\b/.test(q)) || /\b(history|histor\w+|since|yearly|every year|per year|taon taon|over the years|trend)\b/.test(q) ? sayCo2Years(q) : sayCarbon(q, g)],
  [/\b(why|bakit)\b.*\b(important|matters?|mahalaga|built|made|make)\b|\b(purpose|layunin)\b/, () => ({say: ['This page brings public information about the grid together, so people can follow outages, supply and prices where they live. Its developers explain why that matters in their own messages.'], go: 'why'})],
  [/./, (q, g) => prices.answer(q, g)],
  [AVAIL, (q, g) => /\b(brown ?outs?|black ?outs?|power interruption|walang kuryente|alerts?|cables?|lines?|substations?)\b/.test(q) ? null : sayAvail(q, g)],
  [/\boutages?\b/, (q, g) => avail.find(q).length ? sayAvail(q, g) : null],
  [/\b(frequency|hertz|hz)\b/, () => sayFrequency()],
  [/\b(imports?|imported|importing|exports?|exported|exporting|other countr(y|ies)|ibang bansa|sabah|malaysia)\b/, () => sayImports()],
  [/\b(real ?time|live|metered|meter|actual|totoo|totoong)\b/, () => ({say: ['No, it isn’t real time. The time moves, but the demand is an estimate, not a meter reading. This page hasn’t found a public live feed it can use.', 'It takes the usual hours from NGCP’s 2023 to 2025 records and scales them to DOE’s weekly outlook.'], go: 'now'})],
  [/\b(accura\w+|error|reliable|trust|tama|precise|correct|margin of)\b/, () => { const f = rows('fit_year')[0]; return {say: ['When tested on ' + (f ? f.test_year : 2025) + ', the method was off by ' + (f ? f1(f.avg_error_pct) : '2.9') + '% on average, but only when the week’s true highs were known.', 'DOE’s outlook is a forecast and adds its own error, so the page shows a rough 10% either way. That range hasn’t been tested against live readings.'], go: 'now'}; }],
  [/\b(sources?|references?|cite|citation|galing|pinagkunan|where .*(data|numbers|figures|info\w*).*(from|come)|where did you get)\b/, (q) => /\b(energy|power|electricity|renewable|fuel)\b.{0,12}\bsources?\b|\bsources? (of|ng) (energy|power|electricity|kuryente)\b/.test(q) ? null : ({say: ['Mainly DOE and NGCP. Some figures reached the page through news reports, public GitHub copies and open databases, and the November spot prices are IEMOP’s, as reported by Context.ph.', 'The full source list names where each file came from.'], link: [REPO + '/blob/main/DATA_SOURCES.md', 'Open the source list'], go: 'official'})],
  [/\b(who|sino)\b.*\b(made|make|built|build|created?|designed?|gumawa|author|behind)\b.*\b(this|page|site|website|dashboard|ito|nito)\b|\b(who|sino) (made|created|designed|gumawa)\b|\b(contact|feedback|suggest\w*|report (a|an|this|it)|mistakes?|wrong|mali|issue)\b|\baldrich\b|\bofficial\b/, () => contact],
  [/\b(licen[cs]e|reuse|open source|copyright|github|source code|code)\b/, () => ({say: ['The code is open source under the MIT License. The data isn’t: it keeps the terms of DOE, NGCP, IEMOP, OpenStreetMap and others.'], link: [REPO, 'Open the code on GitHub']})],
  [/\b(last|latest|when|how often|kailan|updated?|refresh\w*)\b.*\b(updated?|check\w*|refresh\w*|new)\b/, () => sayUpdated()],
  [/\b(how|paano)\b.*\b(estimat\w*|calculat\w*|comput\w*|work\w*|method|kinuha|ginawa)\b|\b(method\w*|formula)\b/, () => ({say: ['1. NGCP’s hourly records for 2023 to 2025 give the usual shape of the day for each month and kind of day.', '2. DOE’s newest weekly outlook gives the size, so the afternoon and evening highs match it.', '3. The page fills in every 5 minutes between hours.'], go: 'now'})],
  [/^(doe|iemop|ngcp|wesm|transco|gw|mw|kw|twh|microgrids?)$/, (q) => { const e = GLOSSARY.find(([p]) => p.test(q)); return e ? {say: [e[1]]} : null; }],
  [/\b(who|sino)\b.*\b(operates?|runs?|manages?|owns?|controls?|nagpapatakbo|may ari)\b.*\bgrids?\b/, (q, g) => sayGrid(g)],
  [/\bhow (long|many years|fast|soon)\b.*\b(build|built|construct\w*|gawin|gagawin|itayo|maitayo|lead time)\b|\b(lead|build(ing)?|construction) times?\b|\bgaano katagal\b.*\b(gawin|itayo|magtayo|pagtayo|build)\b/, (q) => sayBuild(q)],
  [/\b(20(2[89]|[3-9]\d))\b.*\b(demand|needs?|kailangan\w*|consum\w*|use|usage|electricity|energy|power|kuryente|supply|enough|sapat|kulang|shortage|population|industry|peak)\b|\b(demand|needs?|kailangan\w*|consum\w*|use|usage|electricity|energy|power|kuryente|supply|enough|sapat|kulang|shortage|population|industry|peak)\b.*\b(20(2[89]|[3-9]\d))\b|\b(future|projected|projections?|forecast\w*|long term|hinaharap)\b.*\b(demand|consum\w*|use|usage|needs?|population)\b|\b(demand|consum\w*|usage|population)\b.*\b(future|projected|projections?|forecast\w*|growth|hinaharap)\b|\b(run|running) out of (power|electricity|energy|kuryente)\b|\bmauubusan\b|\bhow (many|much)( more| new)?( power)?( plants?)?( capacity)?\b.*\b(we|philippines|pilipinas|country) need\b|\bwhen (do|will) (we|the philippines) need\b/, (q) => /\b(carbon|co2|emissions?|planned|committed|indicative|firm|early|projects?|target)\b/.test(q) || (/\b(solar|wind|hydro|coal|gas|geothermal|plants?)\b/.test(q) && !/\b(needs?|kailangan\w*|demand)\b/.test(q)) ? null : sayFuture(q)],
  [HAZARD, (q, g) => sayHazard(q, g)],
  [/\b(winds|hit|crossed|path|track|replay)\b/, (q, g) => hazard.storm(q) ? sayHazard(q, g) : null],
  [/\b(near|malapit|around)\b/, (q, g) => rows('volcanoes').some((v) => (' ' + q + ' ').includes(' ' + clean(v.name) + ' ')) ? sayHazard(q + ' volcano', g) : null],
  [/^[a-z -]+( 20\d\d)?$/, (q) => /^(super )?[a-z]+(-[a-z]+)?( 20\d\d)?$/.test(q) && !/^(mina|luis|santi|leon|ruby|karen|nina)$/.test(q) && hazard.storm(q) ? sayHazard(q, null) : null],
  [/\b(lgus?|local government|mayor|governor|planners?|munisipyo|kapitolyo|developers?|investors?|investments?|invest|business\w*|negosyo|factory|factories|profile|province|lalawigan|about|summary)\b/, (q) => sayProvince(q)],
  [/\b(nuclear|bataan nuclear|smr)\b/, () => ({say: ['No nuclear plant is on the lists this page uses, whether existing, committed or indicative.'], go: 'planned'})],
  [/\bfirm plans?\b/, () => ({say: ['Firm plans are what DOE calls committed projects: the firmer ones on its lists of new plants.'], go: 'planned'})],
  [/\bearly plans?\b/, () => ({say: ['Early plans are what DOE calls indicative projects. They are still being developed, and some may never be built.'], go: 'planned'})],
  [/\b(what is|whats|what does|what are|meaning|mean|define|ano ang|ano yung|ibig sabihin)\b/, (q, g, fuel) => { if (/\b(demand|price in|largest|biggest|total|capacity (in|of))\b/.test(q) || (fuel && !/\bmean/.test(q))) return null; const e = GLOSSARY.find(([p]) => p.test(q)); return e ? {say: [e[1]]} : null; }]
];
const LATER = [
  [/\b(brown ?outs?|black ?outs?|outages?|power interruption|walang kuryente)\b/, (q) => ({say: ['“Brownouts near you” lists outage notices by town and utility, read from Beacon. I can open it on the place you named. They’re unofficial and can be late, so check your electric utility’s own page too.', 'For power plants reported out, ask “Which plants are on forced outage?”'], act: ['Check brownout notices', () => brownout.check(q)]})],
  [/\balerts?\b/, () => ({say: ['NGCP counted ' + list(rows('alerts').map((r) => r.count + ' ' + r.alert.toLowerCase())) + ' alerts in Visayas from January to November 2026.', GLOSSARY.find(([p]) => p.test('yellow alert'))[1]], go: 'alerts'})],
  [/\b(price|cost|rate|magkano|mahal|expensive|presyo|bill|spot|wesm|peso|pesos|per kwh)\b/, (q, g) => /\bbuild/.test(q) ? {say: ['This page doesn’t have building costs, only how long each type of plant takes to build.'], next: ['How long does it take to build a power plant?']} : sayPrice(g)],
  [/\b(cables?|undersea|submarine|hvdc|interconnect\w*|under the sea)\b/, (q) => sayCables(q)],
  [/\b69 ?kv\b|\bsub ?transmission\b|\b(distribution|local|utility|du|meralco|cooperative|coop) lines?\b/, () => sayLocalLines()],
  [/\bsub ?stations?\b/, (q) => saySub(q)],
  [/\b(transmission|substations?|power lines?|towers?|pylons?|ngcp|transco|circuit)\b/, (q, g) => sayGrid(g)],
  [/\b(off ?grid|micro ?grids?|small islands?|spug|missionary)\b/, (q, g) => sayOffgrid(q, g)],
  [/\bcompan(y|ies)\b|\bkumpanya\b/, (q, g) => sayCompanies(q, g)],
  [/\b(planned|committed|indicative|upcoming|future|proposed|pipeline|under construction|new (power )?(plants?|projects?)|itatayo|plano)\b/, (q, g, f) => sayPlanned(q, g, f)],
  [/\b(largest|biggest|pinakamalaki\w*|top)\b/, (q, g, f) => sayLargest(g, f)],
  [/\b(2027|next year)\b/, () => ({say: ['DOE’s 2027 outlook, available capacity against highest demand:'], items: rows('out27').map((r) => r.grid + ': ' + f0(r.available_mw) + ' MW against ' + f0(r.peak_mw) + ' MW, ' + (r.margin_mw < 0 ? 'short by ' + f0(-r.margin_mw) + ' MW' : f0(r.margin_mw) + ' MW spare')), go: 'outlook'})],
  [/\b(supply|spare|reserves?|enough|sapat|margin|kulang|shortage)\b/, (q, g) => saySupply(g)],
  [/\b(generat\w*|energy mix|mix|sources?|renewables?|twh|percentage|share)\b/, (q, g, f) => f && !/\bgenerat/.test(q) ? sayCapacity(q, g, f) : sayMix(g)],
  [/\b(demand|using|used|uses|use|usage|consum\w*|load|konsumo|gamit|ginagamit|kailangan|peak|record)\b/, (q, g, f) => f ? null : sayDemand(q, g)],
  [/\b(capacity|installed|mw|gw|plants?|stations?|planta|ilan|how many)\b/, (q, g, f) => sayCapacity(q, g, f)],
  [/\bupdates?\b/, () => sayUpdated()]
];
function answer(text) {
  const q = clean(text); if (!q) return null;
  if (!rows('stations').length) return {say: ['The page’s data is still loading. Please try again in a moment.']};
  const named = Object.keys(GRIDS).filter((k) => q.includes(GRIDS[k].toLowerCase())), g = named.length === 1 ? named[0] : null, f = FUELS.find(([, p]) => p.test(q)), fuel = f ? f[0] : null;
  const status = /\bcommitted\b/.test(q) ? 'committed' : /\bindicative\b/.test(q) ? 'indicative' : /\b(existing|running|operating)\b/.test(q) ? 'existing' : null;
  const run = (rules) => { for (const [p, fn] of rules) if (p.test(q)) { const r = fn(q, g, fuel); if (r) return r; } return null; };
  let r = run(RULES); if (r) return r;
  if (OFF_TOPIC.test(q)) return null;
  r = lookUp(q, g, fuel, status, run);
  return r && /\b(why|bakit)\b/.test(q) ? {...r, say: [...r.say, 'This page shows the figures but not the reasons behind them.']} : r;
}
function lookUp(q, g, fuel, status, run) {
  let r;
  const load = /\b(demand|load|consum\w*|konsumo)\b/.test(q), fuels = FUELS.filter(([, p]) => p.test(q)).map((f) => f[0]);
  if (/\bcompan(y|ies)\b|\bkumpanya\b/.test(q) && !findPlants(q.replace(/\b(compan(y|ies)|kumpanya|private|most|top|biggest|largest|own|owns|owned)\b/g, ' ').replace(/ +/g, ' ').trim(), g, null, null)) return sayCompanies(q, g);
  if (fuels.length > 1 && /\b(vs|versus|or|and|compare\w*|than)\b/.test(q)) return sayFuels(fuels, g, /\b(planned|committed|indicative|upcoming|future|proposed)\b/.test(q));
  const firms = [...new Set(Object.keys(COMPANY).filter((k) => (' ' + q + ' ').includes(' ' + k + ' ')).map((k) => COMPANY[k]))];
  if (firms.length > 1 && /\b(vs|versus|or|and|compare\w*|than)\b/.test(q)) return sayFirms(firms, g);
  const co = Object.keys(COMPANY).find((k) => (' ' + q + ' ').includes(' ' + k + ' '));
  const hits = findPlants(q, g, fuel, status);
  const spot = load && !g ? findPlants(q.replace(/\b(demand|load|consum\w*|konsumo|electricity|power|kuryente|peak|record|highest|lowest|now|today|ngayon)\b/g, ' ').replace(/ +/g, ' ').trim(), null, null, null) : null;
  if (load && !g && (co || spot)) return {say: ['This page estimates demand for Luzon, Visayas and Mindanao only, not for one company, province or city.', ...sayDemand(q, null).say.slice(0, 1)], go: 'now'};
  if (co && (!hits || hits.want.every((w) => co.includes(w)))) { r = sayCompany(COMPANY[co], g, fuel, status); if (r) return r; }
  if (/\b(cables?|undersea|submarine|links?|interconnect\w*)\b/.test(q) && soonTo(q).length) return sayCables(q);
  const island = !fuel && !co && !/\bmicro ?grids?\b/.test(q) && (!hits || hits.want.length === 1) && sayIsland(q); if (island) return island;
  if (hits && !hits.want.every((w) => /^(ngcp|transco|meralco|peak|demand|record)$/.test(w))) { const soft = LATER.some(([p]) => p.test(q)) && hits.want.some((w) => !hits.found.some((x) => x.key.includes(w))); if (!soft) return sayFound(hits); }
  return run(LATER) || (hits ? sayFound(hits) : null) || (g || fuel ? sayCapacity(q, g, fuel) : null);
}

// ---- the panel
const $ = (id) => document.getElementById(id), panel = $('chat'), log = $('chat-log'), box = $('chat-q'), opener = $('chat-open');
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function bubble(who) { const b = make('div', 'ch-msg ' + who); b.append(make('span', 'ch-who', who === 'you' ? 'You asked: ' : 'Page helper: ')); log.append(b); return b; }
function copy(text, note) {
  const done = () => { note.textContent = 'Copied.'; }, fail = () => { note.textContent = 'Your browser blocked copying.'; };
  try { navigator.clipboard.writeText(text).then(done, fail); } catch (e) { fail(); }
}
const btn = (text, fn, cls) => { const b = make('button', cls || '', text); b.type = 'button'; b.addEventListener('click', fn); return b; };
const away = (fn) => () => { if (innerWidth < 900) close(); fn(); }; // on a phone the panel covers the map, so close it first
const canShow = (r) => r && r.rec && r.lat != null;
function offers(question, r) {
  const one = r && r.recs && r.recs.length === 1 ? r.recs[0] : null, group = one && (one.groups || '').split('; ')[0], prov = one && one.place ? one.place.split(',').pop().replace(/\b(City|off|offshore)\b/gi, '').trim() : '';
  const base = one ? [group ? 'What does ' + group + ' own?' : '', prov && prov.length < 22 && !/ and /.test(prov) ? 'Power plants in ' + prov : ''] : r && r.next || [];
  const more = r ? ['What is demand in Luzon now?', 'Largest power plants in Mindanao', 'Planned solar in Mindanao', 'Which undersea cables are there?', 'What is the spot price?'] : ['What can you do?', 'Largest power plants in Mindanao', 'Off-grid islands'];
  const asked = clean(question), said = new Set([...log.querySelectorAll('.you p')].map((p) => clean(p.textContent)));
  return [...new Set([...base, ...more])].filter((t) => t && clean(t) !== asked && !said.has(clean(t)) && answer(t)).slice(0, 3);
}
function ask(text) {
  const question = text.trim().slice(0, 300); if (!question) return;
  log.querySelectorAll('.ch-next').forEach((n) => n.remove()); hint();
  const mine = bubble('you'); mine.append(make('p', '', question));
  const r = answer(question), b = bubble('page'), recs = r && r.recs || [];
  (r ? r.say : ['I couldn’t find that in this page’s data. Try a plant, company, island or energy type.']).forEach((t) => b.append(make('p', '', t)));
  if (r && r.items) {
    const ul = make('ul');
    r.items.forEach((t, i) => { const li = make('li'), x = recs[i]; if (canShow(x)) { li.append(btn(x.name, away(() => explore.show(x.rec))), t.slice(x.name.length)); } else li.textContent = t; ul.append(li); });
    b.append(ul); if (r.more) b.append(make('p', '', r.more)); if (recs.some(canShow)) b.append(make('p', 'ch-note', 'Tap a name to see it on the map.'));
  }
  const acts = make('div', 'ch-acts'), note = make('p', 'ch-note'); note.setAttribute('role', 'status');
  if (recs.length === 1 && canShow(recs[0])) acts.append(btn('Show it on the map', away(() => explore.show(recs[0].rec)), 'main'));
  else if (r && r.act) acts.append(btn(r.act[0], away(r.act[1]), 'main'));
  if (r && r.go && $(r.go) && !(recs.length === 1 && canShow(recs[0]))) acts.append(btn('See it on the page', away(() => friendly.reveal($(r.go)))));
  if (r && r.link) { const a = make('a', '', r.link[1]); a.href = r.link[0]; a.target = '_blank'; a.rel = 'noopener'; acts.append(a); }
  if (r) acts.append(btn('Copy', () => copy([question, '', ...r.say, ...(r.items || []).map((i) => '- ' + i), '', PAGE].join('\n'), note)));
  b.append(acts, note);
  const ideas = offers(question, r); if (ideas.length) { const n = make('div', 'ch-next'), row = make('div', 'ch-acts'); row.append(...ideas.map((t) => btn(t, () => ask(t)))); n.append(make('p', '', 'Ask next'), row); b.append(n); }
  log.scrollTo({top: log.scrollTop + mine.getBoundingClientRect().top - log.getBoundingClientRect().top - 10, behavior: calm() ? 'auto' : 'smooth'}); // scroll the list only, never the panel
}
// Suggestions while typing: ready questions first, then plants, companies and places.
const READY = ['Is this real time?', 'How accurate is this?', 'What is demand in Luzon now?', 'What is demand in Visayas now?', 'What is demand in Mindanao now?', 'What is the peak demand today?', 'What was the highest demand this year?', 'Is there enough supply?', 'How much power will we need in 2035?', 'How long does it take to build a power plant?', 'Which plants are near a fault?', 'Which typhoons reached the most plants?', 'Hazards in Batangas', 'Which plants are near Taal volcano?', 'What is the spot price?', 'Electricity price in Cebu', 'Which province has the highest electricity price?', 'How much CO2 does the grid emit?', 'What is the grid frequency?', 'Does the Philippines import electricity?', 'Largest coal plants', 'Largest solar plants', 'Largest hydro plants', 'Largest power plants in Visayas', 'Planned solar in Mindanao', 'Planned wind projects', 'Which company has the most planned projects?', 'Off-grid islands', 'How many undersea cables are there?', '2027 outlook', 'How much renewable energy is there?', 'Yellow alerts in Visayas', 'Which plants are on maintenance?', 'Is there a nuclear power plant?', 'Where does the data come from?', 'Who made this page?', 'What is a microgrid?', 'What does committed mean?'];
const sug = $('chat-sug');
function hint() {
  const q = clean(box.value), words = q.split(' ').filter(Boolean); let list = [];
  if (q.length > 1) {
    list = READY.filter((t) => { const k = ' ' + clean(t); return words.every((w) => k.includes(' ' + w)); }).slice(0, 2);
    explore.search(box.value.replace(/^\s*(who (runs|owns)|what does|tell me about|show( me)?|where is|power plants in|plants in|sino.*?ng)\s+/i, ''), 4).forEach((x) => { if (list.length < 4) list.push(x.type === 'company' ? 'What does ' + x.name + ' own?' : x.type === 'place' ? 'Power plants in ' + x.name : x.rec.cable ? 'How much can the ' + x.rec.cable + ' cable carry?' : 'Who runs ' + x.name + '?'); });
  }
  sug.replaceChildren(...[...new Set(list)].map((t) => btn(t, () => { box.value = ''; ask(t); }))); sug.hidden = !list.length;
}
box.addEventListener('input', hint);
let from = opener; const barAsk = $('bar-ask');
function open(e) { from = e && e.currentTarget === barAsk ? barAsk : opener; panel.hidden = false; opener.setAttribute('aria-expanded', 'true'); if (innerWidth >= 900) box.focus(); else $('chat-title').focus(); }
function close() { panel.hidden = true; opener.setAttribute('aria-expanded', 'false'); (from.offsetParent ? from : opener).focus({preventScroll: true}); }
[opener, barAsk].forEach((b) => b.addEventListener('click', (e) => panel.hidden ? open(e) : close())); $('chat-close').addEventListener('click', close);
panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
$('chat-form').addEventListener('submit', (e) => { e.preventDefault(); const t = box.value; box.value = ''; ask(t); });
panel.querySelectorAll('[data-ask]').forEach((b) => b.addEventListener('click', () => ask(b.textContent)));
opener.hidden = false;
window.pageHelper = {answer};
})();
