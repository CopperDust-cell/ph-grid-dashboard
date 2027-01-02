/* How much power will we need? This page's own estimate of electricity demand to 2040, from population, home use, industry and offices.
   Needs app.js, explore.js and friendly.js. chat.js reads future.at(year, case), .passes(case, withPlans), .build() and .show(year). It is a projection, not a DOE forecast. */
const future = (() => {
const $ = (id) => document.getElementById(id), rows = (id) => { const g = dash.data(id); return g.status === 'ok' && g.data ? g.data : []; };
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const link = (url, text) => { const a = make('a', '', text); a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; };
const button = (text, fn) => { const b = make('button', '', text); b.type = 'button'; b.addEventListener('click', fn); return b; };
const BASE = 2025, LAST = 2040, thisYear = () => +new Intl.DateTimeFormat('en', {timeZone: 'Asia/Manila', year: 'numeric'}).format(new Date());
const ready = () => ['energy_use', 'population_outlook', 'peaks', 'outlook', 'generation', 'sites', 'build_times', 'peak_outlook'].every((k) => rows(k).length);

// ---- how fast each part grew: the whole record since 2003, and its slowest and fastest ten years
const PARTS = {person: (r) => r.homes_gwh * 1e6 / r.people, industry: (r) => r.industry_gwh, offices: (r) => r.commercial_gwh};
const pace = (v, a, b) => (v[b] / v[a]) ** (1 / (b - a)) - 1;
let cache = null;
function paces() {
  const use = rows('energy_use'); if (cache && cache.use === use) return cache.out; const out = {low: {people: 'low'}, mid: {people: 'middle'}, high: {people: 'high'}};
  Object.entries(PARTS).forEach(([k, f]) => { const v = use.map(f), ten = d3.range(v.length - 10).map((i) => pace(v, i, i + 10)); out.low[k] = d3.min(ten); out.mid[k] = pace(v, 0, v.length - 1); out.high[k] = d3.max(ten); });
  cache = {use, out}; return out;
}
const own = {people: 'middle', person: null, industry: null, offices: null}; let pick = 'mid', at = 2035, share = 0, ready_by = null;
const rates = (c) => c === 'own' ? own : paces()[c];

// ---- the estimate for a year: GWh by part, then the yearly peak in step with it
const people = (c, y) => { const p = rows('population_outlook'), k = c + '_thousand', b = p.find((r) => r.year >= y), a = p.findLast((r) => r.year <= y); return 1000 * (a === b ? a[k] : a[k] * (b[k] / a[k]) ** ((y - a.year) / (b.year - a.year))); };
function at_(y, c = pick) {
  const r = typeof c === 'string' ? rates(c) : c, u = rows('energy_use').at(-1), n = y - BASE, who = people(r.people, y), grown = who / people(r.people, BASE), all = d3.sum(rows('generation'), (d) => d.total_mwh) / 1000, rest = 1 - (u.homes_gwh + u.industry_gwh + u.commercial_gwh) / all; // own use, losses and other users keep their 2025 share
  const more = u.homes_gwh * grown, homes = more * (1 + r.person) ** n, industry = u.industry_gwh * (1 + r.industry) ** n, offices = u.commercial_gwh * (1 + r.offices) ** n, total = (homes + industry + offices) / (1 - rest);
  return {year: y, people: who, total, homes, industry, offices, each: homes * 1e6 / (u.people * grown), why: {people: more - u.homes_gwh, person: homes - more, industry: industry - u.industry_gwh, offices: offices - u.commercial_gwh, rest: (total - all) * rest}, all};
}
const peak0 = () => d3.sum(rows('peaks'), (r) => r.peak_mw), peakAt = (y, c) => peak0() * at_(y, c).total / at_(2026, c).total;
const STEADY = new Set(['Coal', 'Natural gas', 'Hydro', 'Geothermal', 'Biomass', 'Oil']), due = (r) => { const y = String(r.year).match(/20\d\d/g); return y && !/no date/i.test(r.year) ? +y.at(-1) : null; };
const firm = () => rows('sites').filter((r) => r.status === 'committed' && due(r) > 2027), have = () => d3.sum(rows('outlook'), (r) => r.available_mw);
const planned = (y, steady) => d3.sum(firm().filter((r) => due(r) <= y && STEADY.has(r.fuel) === steady && r.fuel !== 'Storage'), (r) => r.mw), supply = (y, plans = true) => have() + (plans ? planned(y, true) + share * planned(y, false) : 0);
const passes = (c = pick, plans = false) => d3.range(2027, LAST + 1).find((y) => peakAt(y, c) > supply(y, plans)) || null, yearText = (y) => y ? String(y) : 'after ' + LAST;
// DOE's own forecast for a year, on a steady path between the years it gave
const doe = () => [[2027, d3.sum(rows('outlook'), (r) => r.peak_mw)], ...rows('peak_outlook').filter((r) => r.kind === 'plan').map((r) => [r.year, r.mw])];
const doeAt = (y) => { const d = doe(), i = d.findIndex((r) => r[0] >= y), b = d[i], a = d[Math.max(0, i - 1)]; return a === b ? b[1] : a[1] * (b[1] / a[1]) ** ((y - a[0]) / (b[0] - a[0])); }, doePasses = () => d3.range(2027, 2051).find((y) => doeAt(y) > have()) || null;
// The same method, given only the years up to b, against what DOE later recorded ten years on
const tested = () => { const u = rows('energy_use'), i0 = (y) => y - u[0].year; return d3.range(2010, BASE - 9).map((b) => { const k = i0(b), v = (f) => { const a = u.slice(0, k + 1).map(f); return a[k] * (1 + pace(a, 0, k)) ** 10; }, got = v((r) => r.people) * v(PARTS.person) / 1e6 + v(PARTS.industry) + v(PARTS.offices), r = u[i0(b + 10)], real = r.homes_gwh + r.industry_gwh + r.commercial_gwh; return {from: b, to: b + 10, off: (got / real - 1) * 100}; }); };

// ---- the section
const box = $('future'), warn = make('div', 'tantiya'), head = make('h2', '', 'Estimate only'), fil = make('span', 'fil', 'Tantiya lamang'); fil.lang = 'fil'; head.append(fil);
const tried = make('p'); tried.dataset.draw = 'fu-test'; warn.append(head, make('p', '', 'This is this page’s own projection for the whole country, not a DOE forecast. It carries past growth forward, so the real numbers will differ.'), tried);
const answer = make('p', 'fu-say'); answer.dataset.draw = 'fu-say'; answer.setAttribute('aria-live', 'polite');
const CASES = {low: 'Slower growth', mid: 'Past growth', high: 'Faster growth', own: 'Your own'}, cases = make('div', 'hz-layers'); cases.setAttribute('role', 'group'); cases.setAttribute('aria-label', 'How fast demand grows');
Object.entries(CASES).forEach(([k, t]) => { const b = button(t, () => { choose(k); if (k === 'own') tune.open = true; }); b.dataset.k = k; cases.append(b); });
const official = make('p', 'pg-sub fu-doeline'); official.dataset.draw = 'fu-doe';
const two = make('div', 'fu-two'), left = make('div'), right = make('div'), chart = make('div', 'fu-chart'), key = make('ul', 'hz-key fu-key'), bar = make('div', 'hz-bar'), slide = make('input'), year = make('output', 'fu-year');
chart.dataset.draw = 'fu-chart'; chart.dataset.source = 'peak_outlook'; [['est', 'This page’s estimate, with its range'], ['past', 'Recorded peaks'], ['doe', 'DOE’s forecast'], ['have', 'Power DOE expects to have in 2027'], ['plan', 'With firm plans that run day or night']].forEach(([k, t]) => key.append(make('li', 'k-' + k, t)));
slide.type = 'range'; slide.min = 2027; slide.max = LAST; slide.value = at; slide.id = 'fu-slide'; const lab = make('label', '', 'Year'); lab.htmlFor = 'fu-slide'; bar.append(lab, slide, year); slide.addEventListener('input', () => show(+slide.value));
const nums = make('div', 'hz-nums'); nums.dataset.draw = 'fu-nums'; const gap = make('p', 'fu-gap'); gap.dataset.draw = 'fu-gap';
const why = make('h3', 'pg-h2'); why.dataset.draw = 'fu-whyt'; const causes = make('div', 'pg-chart'); causes.dataset.draw = 'fu-why'; causes.style.minHeight = '230px';
left.append(make('h3', 'pg-h2', 'Highest demand each year, in MW'), chart, key, official, bar); right.append(nums, gap, why, causes); two.append(left, right);
const tune = make('details', 'wl-how fu-tune'), knobs = make('div', 'fu-knobs'); tune.append(make('summary', '', 'Change the assumptions'), knobs);
const scen = make('div', 'hz-layers'); scen.setAttribute('role', 'group'); scen.setAttribute('aria-label', 'Population projection'); [['low', 'Lower'], ['middle', 'Middle'], ['high', 'Higher']].forEach(([k, t]) => { const b = button(t, () => change(() => { own.people = k; })); b.dataset.k = k; scen.append(b); });
const who = make('div', 'fu-knob'); who.append(make('b', '', 'Population, from PSA’s projections'), scen); knobs.append(who); const KNOBS = {};
[['person', 'Home electricity used by each person', -1, 9], ['industry', 'Electricity used by industry', -2, 12], ['offices', 'Electricity used by offices, shops and services', -2, 12]].forEach(([k, t, lo, hi]) => knob(k, t, lo, hi, .1, (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + f1(Math.abs(v)) + '% a year', (v) => change(() => { own[k] = v / 100; })));
knob('share', 'Planned solar and wind counted at the peak', 0, 50, 5, (v) => f0(v) + '%', (v) => { share = v / 100; redraw(); });
function knob(k, text, lo, hi, step, say, fn) { const d = make('div', 'fu-knob'), l = make('label', '', text), o = make('output'), i = make('input'); i.type = 'range'; i.min = lo; i.max = hi; i.step = step; i.id = 'fu-' + k; l.htmlFor = i.id; i.addEventListener('input', () => fn(+i.value)); d.append(l, o, i); knobs.append(d); KNOBS[k] = {i, o, say}; }
function mine() { if (pick !== 'own') Object.assign(own, paces()[pick]); } // start from the case shown
function change(set) { mine(); pick = 'own'; set(); redraw(); }
const back = button('Back to past growth', () => { share = 0; choose('mid'); }); knobs.append(make('p', 'pg-sub', 'Solar stops after sunset, when demand is still close to its highest, and wind changes by the hour. So they start at 0% here. Batteries could raise that.'), back);
const build = make('div', 'fu-build'), byBar = make('div', 'hz-bar'), by = make('input'), byOut = make('output', 'fu-year'), times = make('div', 'fu-times'); times.dataset.draw = 'fu-times'; times.dataset.source = 'build_times';
by.type = 'range'; by.min = 2028; by.max = LAST; by.id = 'fu-by'; const byLab = make('label', '', 'Ready by'); byLab.htmlFor = 'fu-by'; byBar.append(byLab, by, byOut); by.addEventListener('input', () => { ready_by = +by.value; dash.draw('fu-times'); });
build.append(make('h3', 'pg-h2', 'When would building have to start?'), make('p', 'pg-sub', 'Build times are US government planning figures. Permits, land, financing and grid connection here can add years.'), byBar, times);
const grids = make('p', 'pg-sub fu-grids'); grids.dataset.draw = 'fu-grids';
const spare = make('span'); spare.dataset.draw = 'fu-spare'; const how = make('details', 'wl-how'); how.id = 'fu-how'; how.append(make('summary', '', 'How this is estimated, and where it comes from'));
const para = (...x) => { const p = make('p', 'pg-sub'); p.append(...x.map((t) => typeof t === 'string' ? t : t)); how.append(p); return p; }, bold = (t) => make('b', '', t + ' ');
para(bold('Homes:'), 'PSA’s projected population, times electricity used at home by each person. ', bold('Industry, offices and shops:'), 'DOE’s recorded use, carried forward. Other users, power plants’ own use and losses keep their 2025 share, about a fifth.');
const growth = para(); growth.dataset.draw = 'fu-rates';
para(bold('Peak demand:'), 'grows in step with yearly use, from the 2026 peaks of the three grids added together. It leaves out heat waves, new data centers, electric vehicles, rooftop solar and savings from efficient appliances unless past growth already shows them.');
para(bold('Power we’ll have:'), 'the capacity DOE expects to be available in 2027, taken to include plans due by then. It assumes no plant closes or breaks down for long, and that power moves freely between islands. Firm coal, gas and hydro plans from 2028 are added in full in their target year, so real supply could be lower. Plans without a date, or under 40 MW, aren’t counted.', spare);
para(bold('Reserves:'), 'NGCP also keeps spare plants ready, so alerts can start before the lines cross.');
const src = para(bold('Sources:')); [['DOE Power Statistics', rowsLink('energy_use')], ['DOE’s 2027 outlook', rowsLink('outlook')], ['DOE’s Power Development Plan', 'https://legacy.doe.gov.ph/node/27881'], ['PSA population projections', rowsLink('population_outlook')]].forEach(([t, u], i) => src.append(i ? ', ' : '', link(u, t)));
src.append(' (Philippine government), '); src.append(link('https://data.worldbank.org/indicator/SP.POP.TOTL?locations=PH', 'World Bank population'), ' (CC BY 4.0) and ', link('https://www.eia.gov/Outlooks/Aeo/assumptions/pdf/EMM_Assumptions.pdf', 'US Energy Information Administration'), ' build times (public domain). DOE’s 2030 and 2040 forecasts are as quoted by the ', link('https://www.cif.org/sites/cif_enc/files/2024-06/act_ip_philippines_rev.0_05302024.pdf', 'Climate Investment Funds'), '. The 2026 peaks were reported by news sites.');
function rowsLink(id) { return {energy_use: 'https://d24qbtp4vooyzi.cloudfront.net/api/media/file/1%20%20Summary%20Electricity%20Consumption%20System%20Demand%20Generation%20Installed%20and%20Dependable%20Capacity%202003%202025.pdf?prefix=dev%2Fmedia', outlook: 'https://doe.gov.ph/doe-steps-up-preparations-to-ensure-reliable-power-supply-in-2027', population_outlook: 'https://psa.gov.ph/sites/default/files/dhsd/Statistical%20Tables%20CBPP_0.pdf'}[id]; }
const thanks = make('p', 'pg-sub', 'A reader asked for this section. '), po = make('span', '', 'Salamat po!'); po.lang = 'fil'; thanks.append(po);
box.append(warn, answer, cases, two, tune, build, grids, how, thanks);

// ---- drawing
const NAMES_ = ['g10', 'fu-test', 'fu-say', 'fu-chart', 'fu-nums', 'fu-gap', 'fu-whyt', 'fu-why', 'fu-times', 'fu-grids', 'fu-rates', 'fu-doe', 'fu-spare'], redraw = () => { NAMES_.forEach((n) => dash.draw(n)); };
function choose(k) { if (k === 'own') mine(); pick = k; redraw(); }
function show(y) { at = Math.max(2027, Math.min(LAST, y)); slide.value = at; ['fu-chart', 'fu-nums', 'fu-gap', 'fu-whyt', 'fu-why'].forEach((n) => dash.draw(n)); }
const range = (plans) => { const a = passes('high', plans), b = passes('low', plans); return yearText(a) + (a === b ? '' : ' to ' + yearText(b)); }, tw = (v) => f0(Math.round(v / 1000)), round = (v) => f0(Math.round(v / 100) * 100), pct = (v) => f1(v * 100) + '%';
dash.draw('g10', (el) => { el.textContent = ready() ? 'If past growth continues, peak demand could pass the power DOE expects to have in 2027 by about ' + yearText(passes('mid')) + '. Estimate only.' : ''; });
dash.draw('fu-test', (el) => { if (!ready()) return; const t = tested().map((d) => -d.off); el.textContent = 'Tested on past years, its 10-year estimates all came out too low, by ' + f0(d3.min(t)) + ' to ' + f0(d3.max(t)) + '%. This one could be too low too.'; });
dash.draw('fu-say', (el) => {
  if (!ready()) { frame(el, 'energy_use'); return; } const a = passes(pick), b = passes(pick, true), c = {low: 'If demand grows slowly', mid: 'If past growth continues', high: 'If demand grows fast', own: 'With your assumptions'}[pick];
  el.replaceChildren(c + ', the yearly peak could pass the power DOE expects to have in 2027 ' + (a ? 'by about ' : ''), make('b', '', yearText(a)), '. Firm plans could move that to ' + (b ? 'about ' : ''), make('b', '', yearText(b)), '.');
  if (pick === 'mid') el.append(make('small', '', 'Range: ' + range(false) + ' without them, ' + range(true) + ' with them.'));
  cases.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.k === pick)));
  const r = rates(pick); scen.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.k === r.people))); Object.entries(KNOBS).forEach(([k, {i, o, say}]) => { const v = k === 'share' ? share * 100 : Math.round(r[k] * 1000) / 10; i.value = v; o.textContent = say(v); i.setAttribute('aria-valuetext', say(v)); });
});
dash.draw('fu-doe', (el) => { if (ready()) el.textContent = 'DOE’s own long-term forecast is higher: ' + doe().filter((r) => r[0] === 2030 || r[0] === 2040).map((r) => f0(r[1]) + ' MW by ' + r[0]).join(' and ') + '. On that path, peak demand would pass its 2027 supply figure by about ' + doePasses() + '.'; });
dash.draw('fu-spare', (el) => { const b = d3.sum(rows('planned').filter((r) => r.status === 'committed' && r.fuel === 'Storage'), (r) => r.mw); el.textContent = b ? ' The ' + f1(b / 1000) + ' GW of planned batteries isn’t counted either, because the lists used don’t date it.' : ''; });
dash.draw('fu-chart', (el) => {
  if (!ready()) { frame(el, 'energy_use'); return; } el.replaceChildren(); const W = Math.max(260, el.clientWidth), H = W < 500 ? 300 : 360, m = {t: 14, r: 10, b: 26, l: 46}, Y = d3.range(2026, LAST + 1), old = rows('peak_outlook').filter((r) => r.kind === 'record').map((r) => [r.year, r.mw]).concat([[2026, peak0()]]);
  const marks = doe().filter((r) => r[0] <= LAST), hi = Y.map((y) => [y, peakAt(y, 'low'), peakAt(y, 'high'), peakAt(y, pick)]), top = Math.ceil(Math.max(d3.max(hi, (d) => Math.max(d[2], d[3])), supply(LAST), 43000) / 10000) * 10000;
  const x = d3.scaleLinear([2021, LAST], [m.l, W - m.r]), y = d3.scaleLinear([0, top], [H - m.b, m.t]), svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', 'Estimated yearly peak demand, in MW. ' + [2030, 2035, 2040].map((v) => v + ': about ' + round(peakAt(v, pick)) + ', from ' + round(peakAt(v, 'low')) + ' to ' + round(peakAt(v, 'high'))).join('. ') + '. Power DOE expects to have in 2027: ' + f0(have()) + '.');
  y.ticks(5).forEach((v) => { svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(v)).attr('y2', y(v)).attr('class', 'fu-grid'); svg.append('text').attr('x', m.l - 6).attr('y', y(v) + 4).attr('class', 'fu-tick end').text(f0(v)); }); [2021, 2025, 2030, 2035, 2040].forEach((v) => svg.append('text').attr('x', x(v)).attr('y', H - 7).attr('class', 'fu-tick' + (v === LAST ? ' end' : v === 2021 ? '' : ' mid')).text(v));
  svg.append('path').attr('class', 'fu-band').attr('d', d3.area().x((d) => x(d[0])).y0((d) => y(d[1])).y1((d) => y(d[2]))(hi)); const S = d3.range(2027, LAST + 1);
  svg.append('path').attr('class', 'fu-plan').attr('d', d3.line().x((v) => x(v)).y((v) => y(supply(v))).curve(d3.curveStepAfter)(S)); svg.append('path').attr('class', 'fu-have').attr('d', `M${x(2027)},${y(have())}H${x(LAST)}`);
  svg.append('path').attr('class', 'fu-old').attr('d', d3.line().x((d) => x(d[0])).y((d) => y(d[1]))(old)); svg.append('g').selectAll('circle').data(old).join('circle').attr('cx', (d) => x(d[0])).attr('cy', (d) => y(d[1])).attr('r', 3.5).attr('class', 'fu-dot');
  svg.append('path').attr('class', 'fu-line').attr('d', d3.line().x((d) => x(d[0])).y((d) => y(d[3]))(hi)); svg.append('g').selectAll('path').data(marks).join('path').attr('d', d3.symbol(d3.symbolDiamond, 70)()).attr('transform', (d) => `translate(${x(d[0])},${y(d[1])})`).attr('class', 'fu-doe');
  svg.append('line').attr('x1', x(at)).attr('x2', x(at)).attr('y1', m.t).attr('y2', H - m.b).attr('class', 'fu-at'); svg.append('circle').attr('cx', x(at)).attr('cy', y(peakAt(at, pick))).attr('r', 6).attr('class', 'fu-now');
  const go = (e) => { const v = Math.round(x.invert(d3.pointer(e, svg.node())[0])); if (v >= 2027 && v !== at) show(v); }; svg.on('click', go).on('pointermove', (e) => { if (e.pointerType === 'mouse' && e.buttons) go(e); });
});
dash.draw('fu-nums', (el) => { if (!ready()) return; const a = at_(at), lo = peakAt(at, 'low'), hi = peakAt(at, 'high'); year.textContent = at; slide.setAttribute('aria-valuetext', String(at));
  el.replaceChildren(...[[round(peakAt(at, pick)), 'MW at the peak'], [tw(a.total), 'TWh in the year'], [f1(a.people / 1e6), 'million people']].map(([v, t]) => { const d = make('div'); d.append(make('b', '', '≈' + v), t); return d; }), make('p', 'pg-sub', 'Range: ' + round(lo) + ' to ' + round(hi) + ' MW in ' + at + '. The 2026 peaks added up to ' + f0(peak0()) + ' MW.')); });
dash.draw('fu-gap', (el) => { if (!ready()) return; const d = peakAt(at, pick) - supply(at), sual = rows('stations').find((r) => r.name === 'Sual'), n = sual ? d / sual.mw : 0;
  el.textContent = d > 0 ? 'That’s about ' + round(d) + ' MW more than we’d have with today’s firm plans' + (n >= .5 ? ', or ' + (n < 1.5 ? 'about one plant' : 'about ' + f0(n) + ' plants') + ' the size of Sual (' + f0(sual.mw) + ' MW).' : '.') : 'That’s about ' + round(-d) + ' MW less than we’d have with today’s firm plans, before reserves.'; });
dash.draw('fu-whyt', (el) => { el.textContent = 'What adds to yearly use, 2025 to ' + at; });
dash.draw('fu-why', (el) => { if (!ready()) { frame(el, 'energy_use'); return; } el.replaceChildren(); const a = at_(at), sum = a.total - a.all, r = [['More people', a.why.people], ['Each person using more at home', a.why.person], ['Industry', a.why.industry], ['Offices, shops and services', a.why.offices], ['Other use and losses', a.why.rest]].map(([t, v]) => ({t, v: v / 1000}));
  hbars(el, r, {max: Math.max(1, d3.max(r, (d) => d.v)), valueWidth: 108, name: (d) => d.t, value: (d) => Math.max(0, d.v), color: () => '#ffcf4a', text: (d) => (d.v < 0 ? '−' : '+') + f1(Math.abs(d.v)) + ' TWh', aria: 'Added yearly use by ' + at + ', in TWh. ' + r.map((d) => d.t + ' ' + f1(d.v)).join(', '), tip: (d) => [[null, 'Added by ' + at, f1(d.v) + ' TWh'], [null, 'Share of the increase', sum ? f0(d.v * 1e5 / sum) + '%' : '–']]}); });
dash.draw('fu-times', (el) => {
  if (!ready()) { frame(el, 'build_times'); return; } const Y = thisYear(), need = ready_by || Math.max(Y + 1, passes('mid') || LAST), lo = Math.min(Y - 1, need - 6), hi = Math.max(need, Y + 6), p = (v) => (v - lo) / (hi - lo) * 100; by.min = Y + 1; by.value = need; byOut.textContent = need; by.setAttribute('aria-valuetext', String(need));
  const axis = make('div', 'fu-axis'); [[Y, 'Now'], [need, String(need)]].forEach(([v, t]) => { const s = make('span', '', t); s.style.left = p(v) + '%'; axis.append(s); });
  el.replaceChildren(axis, ...rows('build_times').map((r) => { const s = need - r.years, late = s < Y, d = make('div', 'fu-time' + (late ? ' late' : '')), t = make('div', 'fu-track'), b = make('i'), n = make('i', 'now'); b.style.left = p(s) + '%'; b.style.width = p(need) - p(s) + '%'; n.style.left = p(Y) + '%'; t.append(b, n); d.append(make('b', '', r.type), make('span', '', late ? 'Too late. Earliest: ' + (Y + r.years) : s === Y ? 'Start this year' : 'Start by ' + s), t); return d; }));
});
dash.draw('fu-grids', (el) => { const s = rows('out27').filter((r) => r.margin_mw < 200), t = rows('out27').slice().sort((a, b) => a.margin_mw - b.margin_mw); el.hidden = !t.length; if (!t.length) return; el.textContent = 'Each grid is different. For 2027, DOE’s own outlook has ' + t.map((r) => r.grid + (r.margin_mw < 0 ? ' short by ' + f0(-r.margin_mw) + ' MW' : ' with ' + f0(r.margin_mw) + ' MW to spare')).join(', ').replace(/, ([^,]*)$/, ' and $1') + ', before reserves.'; });
dash.draw('fu-rates', (el) => { if (!ready()) return; const p = paces(), t = (k) => pct(p.mid[k]) + ' (' + pct(p.low[k]) + ' to ' + pct(p.high[k]) + ')'; el.replaceChildren(bold('Growth a year:'), 'home use by each person ' + t('person') + ', industry ' + t('industry') + ', offices and shops ' + t('offices') + '. The first number is DOE’s whole record, 2003 to 2025. The range is its slowest and fastest ten years, and sets the slower and faster cases.'); });
return {at: at_, peakAt, passes, doe, doePasses, supply, have, tested, show: (y, c) => { if (c) choose(c); friendly.reveal(box); show(y); }, build: () => rows('build_times'), reveal: () => friendly.reveal(build), ready, round, yearText};
})();
