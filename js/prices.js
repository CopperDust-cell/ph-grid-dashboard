/* Electricity prices by province: this page's own estimate, from PSA's yearly average price of each electric utility.
   Needs app.js, hazard.js for its map, and area.js. It must run before explore.js and friendly.js.
   Others use prices.pick(name, scroll), .line(name) and .answer(words). Nothing here is today's rate. */
const prices = (() => {
const before = document.getElementById('g-plants'); if (!before) return null;
const rows = (id) => { const g = dash.data(id); return g.status === 'ok' && g.data ? g.data : []; };
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const button = (text, fn, cls = '') => { const b = make('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
const link = (text, href) => { const a = make('a', '', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };
const list = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const plain = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const YEARS = d3.range(2016, 2025), LAST = 2024, peso = (v) => '₱' + f2(v), drawn = (name, tag, cls) => { const e = make(tag, cls); e.dataset.draw = name; return e; };
const TABLE = 'https://psa.gov.ph/system/files/enrad/Table%205.7%20Rates%20of%20Electricity%20by%20Region%2C%202016%20to%202024.xlsx', PSA = 'https://psa.gov.ph/content/number-registered-electric-vehicles-reached-27767-2025', CC = 'https://creativecommons.org/licenses/by/4.0/', CENSUS = 'https://data.humdata.org/dataset/popn-single-year-age-sex-and-barangay-census-2020';

// ---- the estimate: the average of the utilities' 2024 prices, weighted by the people in the towns each one serves
dash.calc('province_prices', {inputs: ['prices', 'price_areas', 'provinces'], title: 'Estimated average electricity price by province, 2024', description: 'PSA’s 2024 average price of each utility, weighted by the people in the towns it serves.',
  fn: (all, areas, provinces) => areas.map((a) => {
    const by = new Map(all.map((u) => [u.id, u])), who = a.served.map(([id, people]) => ({u: by.get(id), id, people, share: people / a.people})), known = who.filter((w) => w.u && w.u.php_kwh.at(-1) != null), n = d3.sum(known, (w) => w.people), cover = n / a.people;
    return {name: a.name, grid: provinces.find((p) => p.name === a.name).grid, who, known, cover, php_kwh: cover >= .5 ? d3.sum(known, (w) => w.people * w.u.php_kwh.at(-1)) / n : null, low: d3.min(known, (w) => w.u.php_kwh.at(-1)), high: d3.max(known, (w) => w.u.php_kwh.at(-1))}; // under half the people covered: no estimate
  })});
const all = () => rows('province_prices'), of = (n) => all().find((r) => r.name === n), here = () => all().filter((r) => state.isle === 'all' || r.grid === state.isle), ranked = (a) => a.filter((r) => r.php_kwh != null).sort((x, y) => y.php_kwh - x.php_kwh || d3.ascending(x.name, y.name));
const label = (w) => w.u ? w.u.short : ((w.id[0].toUpperCase() + w.id.slice(1))), latest = (u) => { const i = u.php_kwh.findLastIndex((v) => v != null); return i < 0 ? null : {year: YEARS[i], v: u.php_kwh[i]}; };
let name = 'Metro Manila', kwh = 200;

// ---- colours: one hue, brighter means a higher price
const STEPS = [10, 11, 12, 13, 14], INK = ['#77491b', '#97601b', '#b87819', '#d8931b', '#f2b434', '#ffe28a'], colour = (v) => INK[d3.bisectRight(STEPS, v)], BANDS = ['Under ₱10', ...STEPS.slice(0, -1).map((v, i) => '₱' + v + ' to ' + STEPS[i + 1]), '₱14 or more'];

// ---- the section, after the brownouts
const grp = make('details', 'grp'), sum = make('summary'), head = make('h2', '', 'Electricity prices by province'), fil = make('span', 'fil', 'Magkano ang kuryente sa bawat lalawigan?'), inner = make('div', 'grp-in one'), box = make('section', 'pg-card pr');
grp.id = 'g-price'; box.id = 'prices'; fil.lang = 'fil'; head.append(fil); const say = make('span', 'grp-say'); say.append(drawn('g12', 'span')); sum.append(head, say); inner.append(box); grp.append(sum, inner); before.before(grp);
const warn = make('div', 'tantiya'), wh = make('h2', '', 'Estimate'), wf = make('span', 'fil', 'Tantiya lang ito'), credit = make('p'); wf.lang = 'fil'; wh.append(wf); warn.append(wh, make('p', '', 'PSA gives one average price a year for each electric utility, not for each province. The province prices are this page’s own estimates from PSA’s 2024 figures. They aren’t today’s rates.'), credit);
credit.append(make('b', '', 'Source: '), 'Philippine Statistics Authority (PSA), ', link('Table 5.7, Rates of Electricity by Region, 2016 to 2024', TABLE), ', in its ', link('Compendium of Philippine Environment Statistics', PSA), '. PSA’s data comes from the Department of Energy. Licence: ', link('CC BY 4.0', CC), '.');
const two = make('div', 'pr-two'), top = make('div', 'pr-top'), map = drawn('pr-map', 'div', 'pr-map'), rest = make('div', 'pr-rest'), pickL = make('label', 'hz-pick', 'Province '), select = make('select'), plate = drawn('pr-plate', 'div', 'pr-plate'), key = make('ul', 'pr-key'), mapBox = make('div', 'pr-mapbox');
select.id = 'pr-name'; pickL.append(select); select.addEventListener('change', () => pick(select.value)); plate.setAttribute('aria-live', 'polite'); top.append(pickL, plate);
BANDS.forEach((t, i) => { const li = make('li', '', t), s = make('i'); s.style.background = INK[i]; li.prepend(s); key.append(li); }); { const li = make('li', 'none', 'No estimate'); li.prepend(make('i')); key.append(li); }
mapBox.append(map, make('p', 'pr-keyt', 'Estimated ₱ per kWh, 2024 average. Tap a province.'), key);
const bill = make('div', 'pr-bill'), bar = make('div', 'hz-bar'), slide = make('input'), slideL = make('label', '', 'If you use'), much = make('output', 'pr-much'); slide.type = 'range'; slide.min = 30; slide.max = 600; slide.step = 10; slide.value = kwh; slide.id = 'pr-kwh'; slideL.htmlFor = 'pr-kwh'; bar.append(slideL, slide, much);
slide.addEventListener('input', () => { kwh = +slide.value; dash.draw('pr-bill'); }); bill.append(make('h3', 'pg-h2', 'What would that cost?'), bar, drawn('pr-bill', 'div'));
const tableBox = make('details', 'wl-how'), tw = make('div', 'pg-tw'); tw.append(drawn('pr-years', 'div')); tableBox.append(make('summary', '', 'See every year since 2016'), tw); rest.append(drawn('pr-who', 'div'), tableBox, bill); two.append(top, mapBox, rest);
const board = drawn('pr-board', 'div', 'pr-board'), full = make('details', 'wl-how'), fw = make('div', 'pg-tw'), note = make('p', 'wl-cap'), ctl = make('div', 'wl-ctl'); note.setAttribute('role', 'status'); ctl.append(button('Download as CSV', download)); fw.append(drawn('pr-all', 'div')); full.append(make('summary', '', 'See every province in a table'), fw, ctl, note);
const how = make('details', 'wl-how'), para = (b, ...x) => { const p = make('p', 'pg-sub'); p.append(make('b', '', b + ' '), ...x); how.append(p); }; how.id = 'pr-how'; how.append(make('summary', '', 'How is this worked out?'));
para('The sum:', 'each utility’s 2024 price, weighted by the people in the towns it serves. A town with two utilities is split evenly. If one utility serves a whole province, the estimate is PSA’s own number.');
para('What PSA’s number covers:', 'the table is in pesos, and PSA’s report describes the rates per kilowatt-hour. Neither says here which customers or charges are in the average, so your rate can differ.');
para('Gaps:', 'PSA has no 2024 figure for CASELCO, MAGELCO, SIASELCO, SULECO, TAWELCO and ZAMECO II. A province needs figures for at least half its people to get an estimate. Economic zones such as Clark and Subic are left out. So is PRESCO, which serves parts of four Pampanga towns.');
para('Sudden jumps:', 'some yearly figures move sharply, such as Davao Light’s ₱5.23 in 2023 and ₱9.39 in 2024. They’re shown as PSA printed them. A zero for LASURECO in 2020 is treated as missing.');
para('Who serves which town:', 'from ', link('Beacon’s list', 'https://github.com/jmrec/beacon'), ', with 11 cities and towns added from ', link('Wikipedia’s list of utilities', 'https://en.wikipedia.org/wiki/List_of_electric_distribution_utilities_in_the_Philippines'), '. Davao del Norte uses its 2024 utilities: in 2026, ', link('Davao Light began taking over from NORDECO', 'https://mb.com.ph/2026/05/26/davao-light-takes-over-power-distribution-in-4-davao-del-norte-areas'), ' there.');
para('People in each town:', link('PSA’s 2020 Census', CENSUS), ', shared through the UN’s Humanitarian Data Exchange (CC BY), in ', link('PlaceCheck’s copy', 'https://github.com/iyanski/placecheck'), '.');
para('Newer prices:', 'rates change every month. Check your bill, your utility’s page, or ', link('ICSC’s monthly tracker', 'https://presyo.icsc.ngo/national'), '. This page doesn’t copy the tracker because no open licence was found for it.');
box.append(warn, two, board, full, how);
const src = document.querySelector('#official .wl-src'); if (src) { const d = make('div'), ul = make('ul'); [['PSA, Table 5.7, Rates of Electricity by Region, 2016 to 2024 (CC BY 4.0)', PSA], ['PSA, 2020 Census by town, through HDX (CC BY)', CENSUS], ['PlaceCheck, census files by town', 'https://github.com/iyanski/placecheck']].forEach(([t, h]) => { const li = make('li'); li.append(link(t, h)); ul.append(li); }); d.append(make('h3', '', 'Electricity prices'), ul); src.append(d); }

// ---- drawing
const ready = (el) => { if (all().length) return true; frame(el, 'province_prices'); return false; };
LIVE.push('g12', 'pr-map', 'pr-board', 'pr-all');
dash.draw('g12', (el) => { const a = ranked(here()); if (!a.length) { el.textContent = ''; return; } const lo = a.at(-1), hi = a[0]; el.textContent = 'Estimated 2024 averages, from ' + peso(lo.php_kwh) + ' per kWh in ' + lo.name + ' to ' + peso(hi.php_kwh) + ' in ' + hi.name + '. From PSA’s figures.'; });
function options() { if (select.options.length || !all().length) return; ['luz', 'vis', 'min'].forEach((g) => { const o = make('optgroup'); o.label = NAMES[g]; all().filter((p) => p.grid === g).forEach((p) => { const x = make('option', '', p.name); x.value = p.name; o.append(x); }); select.append(o); }); }
function pick(n, scroll) { if (!of(n)) return; name = n; if (scroll) friendly.reveal(box); ['pr-plate', 'pr-who', 'pr-bill', 'pr-years', 'pr-map', 'pr-board'].forEach((d) => dash.draw(d)); }
const missing = (r) => r.who.filter((w) => !r.known.includes(w)).map((w) => { const l = w.u && latest(w.u); return label(w) + (l ? ' (latest: ' + peso(l.v) + ' in ' + l.year + ')' : ''); });

dash.draw('pr-plate', (el) => {
  options(); if (!ready(el)) return; select.value = name; const r = of(name), manila = of('Metro Manila');
  if (r.php_kwh == null) { el.replaceChildren(make('p', 'pr-none', 'No estimate for ' + name), make('p', '', 'PSA’s table has too few 2024 figures for the utilities here. ' + (r.known.length ? 'Known for 2024: ' + list(r.known.map((w) => label(w) + ' at ' + peso(w.u.php_kwh.at(-1)))) + '. ' : '') + 'Missing: ' + list(missing(r)) + '.')); return; }
  const others = all().filter((x) => x !== r && x.php_kwh != null), under = others.filter((x) => +f2(x.php_kwh) < +f2(r.php_kwh)).length, gap = +f2(r.php_kwh) - +f2(manila.php_kwh), big = make('p', 'pr-big'), sm = make('span', '', ' per kWh'); const num = make('b'); num.append(make('span', '', '₱'), f2(r.php_kwh)); big.append(num, sm);
  el.replaceChildren(make('p', 'pr-in', 'Estimated 2024 average, ' + name), big, make('p', '', 'Higher than in ' + f0(under) + ' of the ' + f0(others.length) + ' other provinces with an estimate.' + (r === manila || Math.abs(gap) < .005 ? '' : ' That’s ' + peso(Math.abs(gap)) + (gap > 0 ? ' more' : ' less') + ' for each kWh than in Metro Manila.')));
  if (r.cover < .895) el.append(make('p', 'pr-part', 'Based on towns with about ' + f0(r.cover * 100) + '% of its people.' + (missing(r).length ? ' No 2024 figure for ' + list(missing(r)) + '.' : ' The rest have no utility in the list used here.')));
});

const spark = (u, lo, hi) => { const W = 92, H = 30, x = d3.scaleLinear([0, YEARS.length - 1], [3, W - 4]), y = d3.scaleLinear([lo, hi], [H - 4, 4]), s = d3.create('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('width', W).attr('height', H).attr('aria-hidden', 'true'), p = u.php_kwh.map((v, i) => [x(i), v == null ? null : y(v)]); s.append('path').attr('d', d3.line().defined((q) => q[1] != null)(p)).attr('class', 'pr-line'); p.forEach((q, i) => { if (q[1] != null && (i === p.length - 1 || (p[i - 1] || [])[1] == null && (p[i + 1] || [])[1] == null)) s.append('circle').attr('cx', q[0]).attr('cy', q[1]).attr('r', 3).attr('class', 'pr-dot'); }); return s.node(); };
dash.draw('pr-who', (el) => {
  if (!ready(el)) return; const r = of(name), w = r.who.filter((x) => x.u), v = w.flatMap((x) => x.u.php_kwh.filter((z) => z != null)), ul = make('ul', 'pr-who'), lo = d3.min(v), hi = d3.max(v);
  w.forEach((x) => { const li = make('li'), t = make('div'), l = latest(x.u), now = x.u.php_kwh.at(-1), first = x.u.php_kwh.findIndex((z) => z != null), share = x.share * 100; t.append(make('b', '', x.u.short), make('span', '', share >= 99.5 ? 'In all its towns' : 'In towns with ' + (share < 1 ? 'under 1' : 'about ' + f0(share)) + '% of its people'));
    const c = make('div', 'pr-v'); c.append(make('b', now == null ? 'old' : '', l ? peso(l.v) : '—'), make('span', '', l ? (now == null ? 'in ' + l.year : first >= 0 && YEARS[first] < LAST ? peso(x.u.php_kwh[first]) + ' in ' + YEARS[first] : '') : 'no figure')); li.append(t, spark(x.u, lo, hi), c); ul.append(li); });
  const h = make('h3', 'pg-h2', w.length === 1 ? 'The electric utility in ' + name : 'The ' + f0(w.length) + ' electric utilities in ' + name); el.replaceChildren(h, make('p', 'pg-sub', 'PSA’s average price for each, per kWh, in 2024. The lines run from 2016 to 2024.'), ul);
});
dash.draw('pr-bill', (el) => {
  much.textContent = f0(kwh) + ' kWh a month'; slide.setAttribute('aria-valuetext', f0(kwh) + ' kilowatt-hours a month'); if (!ready(el)) return; const r = of(name), ten = (v) => '₱' + f0(Math.round(+f2(v) * kwh / 10) * 10); if (r.php_kwh == null) { el.replaceChildren(make('p', 'pg-sub', 'There’s no estimate for ' + name + '. Pick another province.')); return; }
  const p = make('p', 'pr-pay'); p.append('About ', make('b', '', ten(r.php_kwh)), ' a month in ' + name); const lo = d3.least(r.known, (w) => w.u.php_kwh.at(-1)), hi = d3.greatest(r.known, (w) => w.u.php_kwh.at(-1));
  el.replaceChildren(p, make('p', 'pg-sub', (r.known.length > 1 ? 'From about ' + ten(r.low) + ' with ' + label(lo) + ' to ' + ten(r.high) + ' with ' + label(hi) + '. ' : '') + 'An estimate at 2024’s average price. Your real bill depends on this month’s rate.'));
});
const table = (headings, body, cls) => { const t = make('table', 'pg-tbl ' + (cls || '')), h = make('thead'), b = make('tbody'), tr = make('tr'); headings.forEach((x, i) => { const th = make('th', i && /^Ut|^PSA/.test(x) ? 'l' : '', x); th.scope = 'col'; tr.append(th); }); h.append(tr); body.forEach((c) => { const r = make('tr'); c.forEach((x, i) => { const td = make('td', i && /^Ut|^PSA/.test(headings[i]) ? 'l' : ''); td.append(x); r.append(td); }); b.append(r); }); t.append(h, b); return t; };
dash.draw('pr-years', (el) => { if (!ready(el)) return; el.replaceChildren(table(['Utility', ...YEARS.map(String), 'PSA’s name for it'], of(name).who.filter((w) => w.u).map((w) => [w.u.short, ...w.u.php_kwh.map((v) => v == null ? '—' : f2(v)), w.u.psa])), make('p', 'wl-cap', '₱ per kWh, yearly averages. A dash means PSA has no figure.')); });
dash.draw('pr-board', (el) => {
  if (!ready(el)) return; const a = ranked(here()), n = Math.min(5, Math.floor(a.length / 2)), h = make('h3', '', 'Taripa'), cols = make('div'), where = state.isle === 'all' ? '' : ' in ' + NAMES[state.isle]; if (!n) { el.replaceChildren(); return; }
  [['Highest' + where, 'Pinakamataas', a.slice(0, n)], ['Lowest' + where, 'Pinakamababa', a.slice(-n).reverse()]].forEach(([t, f, r]) => { const d = make('div'), h4 = make('h4', '', t), s = make('span', 'fil', f), ol = make('ol'); s.lang = 'fil'; h4.append(s); r.forEach((x) => { const li = make('li'), b = button('', () => pick(x.name, true)); b.append(make('span', '', x.name), make('i'), make('b', '', peso(x.php_kwh))); b.setAttribute('aria-pressed', String(x.name === name)); li.append(b); ol.append(li); }); d.append(h4, ol); cols.append(d); });
  const p = make('p', '', 'Estimated price per kWh, 2024 average. '), fl = make('span', '', 'Tantiya lamang, mula sa datos ng PSA.'); fl.lang = h.lang = 'fil'; p.append(fl); cols.className = 'pr-cols'; el.replaceChildren(h, p, cols);
});
dash.draw('pr-all', (el) => { if (!ready(el)) return; const a = here(); el.replaceChildren(table(['Province', 'Estimate', 'Lowest utility', 'Highest utility', 'Utilities'], [...ranked(a), ...a.filter((r) => r.php_kwh == null)].map((r) => [button(r.name, () => pick(r.name, true), 'wl-go'), r.php_kwh == null ? '—' : f2(r.php_kwh), r.known.length ? f2(r.low) : '—', r.known.length ? f2(r.high) : '—', r.who.map(label).join(', ')]))); });

dash.draw('pr-map', (el) => {
  if (!ready(el) || typeof hazard === 'undefined' || !rows('provinces').length) return; const shown = new Map(all().map((r) => [r.name, r])), P = rows('provinces'), inn = P.filter((p) => state.isle === 'all' || p.grid === state.isle), xs = [], ys = []; inn.forEach((p) => p.rings.forEach((g) => g.forEach((v, i) => (i % 2 ? ys : xs).push(v))));
  const e = .15, m = hazard.base(el, [[d3.min(xs) - e, d3.min(ys) - e], [d3.max(xs) + e, d3.max(ys) + e]], {most: 620, aria: 'Map of provinces coloured by estimated average electricity price in 2024. The same figures are in the table below.'}), tip = tipFor(el), d = (p) => p.rings.map(m.ring).join('');
  const dots = m.svg.append('defs').append('pattern').attr('id', 'pr-hatch').attr('width', 6).attr('height', 6).attr('patternUnits', 'userSpaceOnUse').attr('patternTransform', 'rotate(45)'); dots.append('rect').attr('width', 6).attr('height', 6).style('fill', '#23404a'); dots.append('rect').attr('width', 1.6).attr('height', 6).style('fill', '#86aab0');
  const hint = (ev, p) => { const r = shown.get(p.name), [x, y] = d3.pointer(ev, el); tip.show(x, y - 54, p.name, r.php_kwh == null ? [['', 'No estimate', '']] : [[colour(r.php_kwh), 'About', peso(r.php_kwh) + ' per kWh'], ['', f0(r.known.length), r.known.length === 1 ? 'utility' : 'utilities']]); };
  m.svg.append('g').selectAll('path').data(P).join('path').attr('d', d).attr('class', (p) => 'pr-p' + (inn.includes(p) ? '' : ' away')).style('fill', (p) => { const r = shown.get(p.name); return r.php_kwh == null ? 'url(#pr-hatch)' : colour(r.php_kwh); }).on('pointermove', (ev, p) => { if (ev.pointerType === 'mouse') hint(ev, p); }).on('pointerleave', () => tip.hide()).on('click', (ev, p) => pick(p.name));
  const on = P.find((p) => p.name === name); if (on) { const g = m.svg.append('g').style('pointer-events', 'none'); g.append('path').attr('d', d(on)).attr('class', 'pr-on under'); g.append('path').attr('d', d(on)).attr('class', 'pr-on'); }
});

function download() {
  const cell = (v) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }, a = make('a');
  const text = [['province', 'estimated_php_per_kwh_2024', 'lowest_utility', 'highest_utility', 'share_of_people_covered', 'utilities', 'note'], ...all().map((r) => [r.name, r.php_kwh == null ? '' : f2(r.php_kwh), r.known.length ? f2(r.low) : '', r.known.length ? f2(r.high) : '', f2(r.cover), r.who.map((w) => label(w) + (w.u && w.u.php_kwh.at(-1) != null ? ' ' + f2(w.u.php_kwh.at(-1)) : '')).join('; '), 'Estimate. Utility prices: PSA Table 5.7 (CC BY 4.0), DOE data'])].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
  a.href = URL.createObjectURL(new Blob(['\ufeff' + text], {type: 'text/csv;charset=utf-8'})); a.download = 'electricity-price-estimates-2024.csv'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); note.textContent = f0(all().length) + ' provinces saved.';
}

// ---- for “Your province” and the question box
const line = (n) => { const r = of(n); if (!r) return '—'; if (r.php_kwh == null) return 'PSA has too few 2024 figures to estimate one here.'; return 'About ' + peso(r.php_kwh) + ' per kWh, the estimated average for 2024' + (r.known.length > 1 ? '. Its utilities ran from ' + peso(r.low) + ' to ' + peso(r.high) : ' (' + label(r.known[0]) + ')') + '. From PSA’s figures, not today’s rate.'; };
const WORDS = /\b(prices?|pricing|rates?|cost|costs|magkano|mahal|expensive|cheap\w*|mura|pinakam\w+|presyo|bills?|taripa|tariffs?|per kwh|pesos?|how much is (the )?(electricity|kuryente|power))\b/, NOT = /\b(spot|wesm|wholesale|iemop|build|building|construct\w*|growth|frequency|exchange|outage rate|emission\w*|co2|carbon|solar|wind|plants?|capacity|demand)\b/;
function answer(q, g) {
  if (!WORDS.test(q) || NOT.test(q) || !all().length) return null; const end = 'These are yearly averages for 2024 from PSA, not today’s rates. Check your bill for this month’s.', open = (n) => ['Show electricity prices', () => pick(n || name, true)], next = ['Which province has the highest electricity price?', 'Electricity price in Cebu', 'Meralco rate'];
  const u = d3.greatest(rows('prices').filter((x) => (' ' + q + ' ').includes(' ' + plain(x.short.replace(/ \(.*/, '')) + ' ')), (x) => x.short.length), p = area.find(q);
  if (u) { const l = latest(u), was = u.php_kwh.at(-2), n = all().find((r) => r.who.some((w) => w.u === u)); return {say: [u.short + ': ' + (l ? peso(l.v) + ' per kWh on average in ' + l.year : 'no figure') + (l && l.year === LAST && was != null ? ', from ' + peso(was) + ' in ' + (LAST - 1) : '') + ', by PSA’s table.', end], act: open(n && n.name), next, go: 'prices'}; }
  if (p) return {say: [p.name + ': ' + line(p.name).replace(/^A/, 'a'), (of(p.name).php_kwh == null ? 'Missing for 2024: ' + list(missing(of(p.name))) + '.' : 'The province figure is this page’s own estimate.') + ' Check your bill for this month’s rate.'], act: open(p.name), next, go: 'prices'};
  const a = ranked(all().filter((r) => !g || r.grid === g)), low = /\b(lowest|cheap\w*|mura|pinakamura|pinakamababa|least|low)\b/.test(q), top = low ? a.slice(-5).reverse() : a.slice(0, 5), where = g ? ' in ' + NAMES[g] : '';
  return {say: [(low ? 'Lowest' : 'Highest') + ' estimated electricity prices by province' + where + ', per kWh:'], items: top.map((r) => r.name + ': ' + peso(r.php_kwh)), more: 'Metro Manila: ' + peso(of('Metro Manila').php_kwh) + '. ' + end, act: open(top[0].name), next, go: 'prices'};
}
return {pick, line, answer, of, all, get name() { return name; }};
})();
