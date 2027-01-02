/* Power used each year, 1980 to 2026: what customers used, after line losses and the power plants' own use.
   1980s: US EIA. 1991 to 2025: DOE. 1980 and 2026 are this page's estimates. DATA_SOURCES.md explains each step.
   Needs app.js. It must run before explore.js and friendly.js. Others use usage.year(y), .pick(y, scroll) and .answer(words, grid). */
const usage = (() => {
const before = document.getElementById('g-future'); if (!before) return null;
const rows = (id) => { const g = dash.data(id); return g.status === 'ok' && g.data ? g.data : []; };
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const link = (text, href) => { const a = make('a', '', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };
const drawn = (name, tag, cls) => { const e = make(tag, cls); e.dataset.draw = name; return e; }, fil = (text) => { const e = make('span', 'fil', text); e.lang = 'fil'; return e; };
const DOE = 'https://d24qbtp4vooyzi.cloudfront.net/api/media/file/1%20%20Summary%20Electricity%20Consumption%20System%20Demand%20Generation%20Installed%20and%20Dependable%20Capacity%202003%202025.pdf?prefix=dev%2Fmedia', EIA = 'https://www.eia.gov/international/analysis/country/PHL', COPY = 'https://www.worldometers.info/electricity/philippines-electricity/', PAPER = 'https://pre.econ.upd.edu.ph/upsedp/index.php/dp/article/download/72/64', PEOPLE = 'https://github.com/owid/energy-data';
const PARTS = [['homes_gwh', 'Homes', '#ffcf4a'], ['commercial_gwh', 'Offices and shops', '#8fe3f0'], ['industry_gwh', 'Industry', '#e9967a'], ['others_gwh', 'Others', '#b9a8f5']];
const BASIS = {doe: ['DOE’s figures', 'DOE'], eia: ['US government figures', 'US EIA'], estimate: ['This page’s estimates', 'Estimate']};
const NOTES = {1980: 'The US figure for this year is 16.8 TWh, but it leaves out most line losses. This estimate takes off the same share as in 1981.', 1981: 'DOE’s own figure for this year is almost the same, 15.3 TWh.', 1992: 'Use fell during the power crisis, when Luzon had long daily brownouts.', 2003: 'DOE’s record by kind of user starts here.', 2020: 'Use fell in the first year of the pandemic.', 2025: 'The newest full year from DOE.', 2026: 'DOE hasn’t published 2026 yet. This assumes use grew as much as the year’s highest demand, about 5%.'};
dash.calc('use_years', {inputs: ['use_history', 'energy_use'], title: 'Electricity used by customers each year since 1980', description: 'DOE’s electricity sales for 2003 to 2025, with earlier years and this page’s estimates from use_history.json.',
  fn: (old, doe) => [...old, ...doe.map((r) => ({...r, basis: 'doe', source: 'DOE'}))].sort((a, b) => a.year - b.year).map((r) => ({...r, twh: r.sales_gwh / 1000, each: r.sales_gwh * 1e6 / r.people}))});
const all = () => rows('use_years'), year = (y) => all().find((r) => r.year === y), rough = (r) => r.basis === 'estimate', twh = (r) => (rough(r) ? f0 : f1)(r.twh), each = (r) => f0(rough(r) ? Math.round(r.each / 10) * 10 : r.each), full = () => all().findLast((r) => r.basis === 'doe'); let at = 2025;

// ---- the section, before future demand
const grp = make('details', 'grp'), sum = make('summary'), head = make('h2', '', 'Power used each year, 1980 to 2026'), say = make('span', 'grp-say'), inner = make('div', 'grp-in one'), box = make('section', 'pg-card us');
grp.id = 'g-use'; box.id = 'use'; head.append(fil('Konsumo ng kuryente bawat taon mula 1980')); say.append(drawn('g13', 'span')); sum.append(head, say); inner.append(box); grp.append(sum, inner); before.before(grp);
const key = make('ul', 'us-key'), slideL = make('label', 'co2-pick', 'Year: '), slide = make('input', 'wl-range'), read = make('div', 'us-read'); slide.type = 'range'; slide.id = 'us-slide'; slideL.htmlFor = 'us-slide'; slideL.append(drawn('us-year', 'b')); Object.assign(slide, {min: 1980, max: 2026, step: 1, value: at}); slide.addEventListener('input', () => pick(+slide.value)); read.setAttribute('aria-live', 'polite');
Object.entries(BASIS).forEach(([k, [t]]) => { const li = make('li', '', t); li.prepend(make('i', k)); key.append(li); }); read.append(drawn('us-read', 'div'), drawn('us-split', 'div'));
const chart = drawn('us-chart', 'div', 'pg-chart'); chart.style.minHeight = '270px'; chart.dataset.source = 'use_years';
const table = make('details', 'wl-how'), tw = make('div', 'pg-tw'), csv = make('button', '', 'Download as CSV'), ctl = make('div', 'wl-ctl'), how = make('details', 'wl-how'), para = (b, ...x) => { const p = make('p', 'pg-sub'); p.append(make('b', '', b + ' '), ...x); how.append(p); };
tw.append(drawn('us-rows', 'div')); csv.type = 'button'; csv.addEventListener('click', save); ctl.append(csv); table.append(make('summary', '', 'See every year in a table'), tw, ctl); how.append(make('summary', '', 'Where do these figures come from?'));
para('1991 to 2025:', 'the Department of Energy (DOE). ', link('Its Power Statistics', DOE), ' cover 2003 to 2025. Its earlier figures were read in ', link('a University of the Philippines paper', PAPER), ' that reprints them.');
para('1981 to 1990:', 'the ', link('US Energy Information Administration', EIA), ' (EIA), which is in the public domain, read in ', link('a public copy', COPY), '. In 1981 and 1994 its figures are within 1% of DOE’s. In 1992 and 1993 they’re 6 to 8% lower, so the 1980s could be off by as much.');
para('1980:', 'this page’s estimate. EIA’s figure for power made, less the same share of line losses as in 1981.');
para('2026:', 'this page’s estimate: DOE’s 2025 figure, raised by how much the three grids’ highest demand grew. On 2014 to 2025, this method was off by 1.4% on average and 3.3% at most, which gives the range. Ember’s open monthly data doesn’t settle it: one version shows use falling in 2026 and a newer one shows it rising about 8%.');
how.append(drawn('us-lost', 'p', 'pg-sub')); para('Per person:', 'United Nations population, through ', link('Our World in Data', PEOPLE), ' (CC BY 4.0), and the World Bank’s from 2003 (CC BY 4.0).');
box.append(make('h3', 'pg-h2', 'Electricity used by customers, in terawatt-hours (TWh)'), drawn('us-lead', 'p', 'pg-sub'), chart, key, slideL, slide, read, table, how);

function pick(y, scroll) { if (!year(y)) return; at = y; slide.value = y; slide.setAttribute('aria-valuetext', y + (rough(year(y)) ? ', estimate' : '')); ['us-chart', 'us-year', 'us-read', 'us-split'].forEach((n) => dash.draw(n)); if (scroll) friendly.reveal(grp); }
function save() {
  const head = ['year', 'used_gwh', 'kwh_per_person', 'basis', 'homes_gwh', 'commercial_gwh', 'industry_gwh', 'others_gwh'], text = [head.join(','), ...all().map((r) => [r.year, r.sales_gwh, Math.round(r.each), r.basis, ...PARTS.map(([k]) => r[k] ?? '')].join(','))].join('\r\n'), a = make('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + text], {type: 'text/csv;charset=utf-8'})); a.download = 'philippines-electricity-use-1980-2026.csv'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
LIVE.push('g13');
dash.draw('g13', (el) => { const a = year(1980), b = full(); el.textContent = a && b ? f1(b.twh) + ' TWh in ' + b.year + ', from about ' + twh(a) + ' TWh in 1980.' : ''; });
dash.draw('us-lead', (el) => { const a = year(1980), b = full(); el.textContent = a && b ? 'In ' + b.year + ', homes and businesses used ' + f1(b.twh) + ' TWh, about ' + f0(b.twh / a.twh) + ' times as much as in 1980. Use for each person went from about ' + each(a) + ' to ' + each(b) + ' kWh a year. Power lost on the lines, or used by the plants themselves, isn’t counted.' : ''; });
dash.draw('us-year', (el) => { const r = year(at); el.textContent = at + (r && rough(r) ? ' (estimate)' : ''); });
dash.draw('us-read', (el) => {
  const r = year(at); if (!r) { frame(el, 'use_years'); return; } const last = year(at - 1), d = last && (r.twh / last.twh - 1) * 100, big = make('p', 'us-big'), few = make('p', 'us-few');
  big.append(make('b', '', (rough(r) ? '≈' : '') + twh(r)), ' TWh'); few.append(make('span', '', (rough(r) ? 'About ' : '') + each(r) + ' kWh for each person'));
  if (last && r.basis === last.basis) few.append(make('span', '', Math.abs(d) < .05 ? 'The same as the year before' : f1(Math.abs(d)) + '% ' + (d > 0 ? 'more' : 'less') + ' than the year before')); if (r.low_gwh) few.append(make('span', '', 'Likely ' + f0(r.low_gwh / 1000) + ' to ' + f0(r.high_gwh / 1000) + ' TWh'));
  const from = make('p', 'pg-sub'); from.append(make('b', '', BASIS[r.basis][1] + '. '), NOTES[at] || (r.basis === 'eia' ? 'A US government figure, because DOE’s own couldn’t be opened.' : 'From DOE’s record.')); el.replaceChildren(big, few, from);
});
dash.draw('us-split', (el) => {
  const r = year(at); el.replaceChildren(); if (!r || !r.homes_gwh) { if (r) el.append(make('p', 'pg-sub', 'The split by kind of user is here for 2003 to 2025.')); return; }
  const bar = make('div', 'us-bar'), ul = make('ul', 'us-parts'); bar.setAttribute('aria-hidden', 'true');
  PARTS.forEach(([k, t, c]) => { const p = r[k] / r.sales_gwh * 100, i = make('i'), li = make('li'), dot = make('i'); i.style.cssText = 'flex:' + p + ';background:' + c; dot.style.background = c; bar.append(i); li.append(dot, make('span', '', t), make('b', '', f0(p) + '%'), make('small', '', f1(r[k] / 1000) + ' TWh')); ul.append(li); }); el.append(make('h4', '', 'Who used it in ' + at), bar, ul);
});
dash.draw('us-lost', (el) => { const r = full(); const made = d3.sum(rows('generation'), (x) => x.total_mwh) / 1e6; el.replaceChildren(make('b', '', 'Why this is less than the power made: '), r ? 'DOE’s total for ' + r.year + ' is ' + f1(r.total_gwh / 1000) + ' TWh. That adds ' + f1((r.total_gwh - r.sales_gwh) / 1000) + ' TWh used by the plants themselves or lost on the lines.' + (made ? ' DOE’s monthly table of power made adds up to a little more, ' + f1(made) + ' TWh. This page uses that one where it shows the energy mix.' : '') : ''); });
dash.draw('us-rows', (el) => {
  const t = make('table', 'pg-tbl'), h = make('tr'), b = make('tbody'), top = make('thead'); if (!all().length) { frame(el, 'use_years'); return; } ['Year', 'TWh', 'kWh per person', 'From'].forEach((c) => h.append(make('th', '', c))); top.append(h);
  b.append(...all().slice().reverse().map((r) => { const tr = make('tr'); tr.append(make('td', '', String(r.year)), make('td', '', (rough(r) ? '≈' : '') + twh(r)), make('td', '', (rough(r) ? '≈' : '') + each(r)), make('td', '', BASIS[r.basis][1])); return tr; })); t.append(top, b); el.replaceChildren(t);
});
dash.draw('us-chart', {
  mount: () => ({k: null}),
  update(el, made) {
    const data = all(); if (!data.length) { frame(el, 'use_years'); made.k = null; return; } const W = el.clientWidth, H = 270, m = {t: 16, r: 6, b: 24, l: 34};
    if (made.k !== W || made.data !== data) {
      el.replaceChildren(); const x = d3.scaleBand(data.map((r) => r.year), [m.l, W - m.r]).paddingInner(W < 460 ? .22 : .2), y = d3.scaleLinear([0, d3.max(data, (r) => (r.high_gwh || r.sales_gwh) / 1000) * 1.03], [H - m.b, m.t]), svg = svgIn(el, W, H, 'Electricity used by customers each year from 1980 to 2026, in TWh. It rises from about ' + twh(data[0]) + ' in 1980 to ' + twh(full()) + ' in ' + full().year + ', and an estimated ' + twh(data.at(-1)) + ' in 2026.');
      const p = svg.append('defs').append('pattern').attr('id', 'us-hatch').attr('width', 5).attr('height', 5).attr('patternUnits', 'userSpaceOnUse').attr('patternTransform', 'rotate(45)'); p.append('rect').attr('width', 5).attr('height', 5).style('fill', 'var(--n16282d)'); p.append('rect').attr('width', 2.4).attr('height', 5).style('fill', 'var(--flow)');
      const ticks = svg.append('g').selectAll('g').data([0, 20, 40, 60, 80, 100]).join('g').attr('transform', (v) => `translate(0,${y(v)})`); ticks.append('line').attr('x1', m.l).attr('x2', W - m.r).style('stroke', (v) => v ? 'var(--ui-chart-grid)' : 'var(--ui-chart-reference)'); ticks.append('text').attr('x', m.l - 6).attr('dy', 4).attr('text-anchor', 'end').text((v) => v);
      svg.append('g').selectAll('rect').data(data).join('rect').attr('class', (r) => 'us-' + r.basis).attr('x', (r) => x(r.year)).attr('width', x.bandwidth()).attr('y', (r) => y(r.twh)).attr('height', (r) => y(0) - y(r.twh));
      const last = data.at(-1), mid = x(last.year) + x.bandwidth() / 2; svg.append('line').attr('x1', mid).attr('x2', mid).attr('y1', y(last.low_gwh / 1000)).attr('y2', y(last.high_gwh / 1000)).style('stroke', 'var(--color-fg)').style('stroke-width', 1.4);
      [1980, 1990, 2000, 2010, 2020].forEach((v) => svg.append('text').attr('x', x(v) + x.bandwidth() / 2).attr('y', H - 5).attr('text-anchor', v === 1980 ? 'start' : 'middle').text(v));
      const line = svg.append('line').attr('y1', m.t - 8).style('stroke', 'var(--color-fg)').style('stroke-width', 1.2), dot = svg.append('circle').attr('r', 4.5).style('fill', 'var(--color-fg)').style('stroke', 'var(--color-panel)').style('stroke-width', 2);
      const near = (e) => { const q = d3.pointer(e, svg.node())[0], to = d3.least(data, (r) => Math.abs(x(r.year) + x.bandwidth() / 2 - q)).year; if (to !== at) pick(to); };
      svg.append('rect').attr('width', W).attr('height', H).attr('fill', 'transparent').style('cursor', 'pointer').on('pointerdown', near).on('pointermove', (e) => { if (e.buttons || e.pointerType === 'mouse') near(e); }); svg.style('touch-action', 'pan-y'); Object.assign(made, {k: W, data, x, y, line, dot});
    }
    const r = year(at), px = made.x(at) + made.x.bandwidth() / 2; made.line.attr('x1', px).attr('x2', px).attr('y2', made.y(r.twh)); made.dot.attr('cx', px).attr('cy', made.y(r.twh));
  }
});

const official = document.querySelector('#official .wl-src'); if (official) { const d = make('div'), ul = make('ul'); [['DOE, yearly electricity use since 2003', DOE], ['US Energy Information Administration, the 1980s (public domain)', EIA], ['DOE’s 1991 to 2002 figures, in a UP paper', PAPER]].forEach(([t, h]) => { const li = make('li'); li.append(link(t, h)); ul.append(li); }); d.append(make('h3', '', 'Yearly power use'), ul); official.append(d); }

// ---- for the question box: "How much electricity did the Philippines use in 1995?"
function answer(q, g) {
  if (g || !all().length || !/\b(consum\w*|used?|using|usage|demand|nagamit|ginamit|konsumo|nakonsumo)\b/.test(q) || !/\b(electricity|power|energy|kuryente|philippines|country|pilipinas|bansa|consum\w*|konsumo)\b/.test(q) || /\b(co2|carbon|emissions?|coal|gas|solar|wind|hydro|diesel|peak|highest|record|max\w*|price|prices|bill|now|today|ngayon|hour|hourly|mw|page|site|website|dashboard|data|generator|can i|future|projected|forecast\w*|who|homes?|factory|province)\b/.test(q)) return null;
  const ys = (q.match(/\b(1[89]\d\d|20\d\d)\b/g) || []).map(Number), long = /\b(since|from|history|histor\w+|yearly|annual\w*|per year|each year|every year|by year|over the years|trend|taon taon|bawat taon|between)\b/.test(q); if (!ys.length && !long || ys.some((y) => y > 2026)) return null;
  const line = (r) => r.year + ': ' + (rough(r) ? 'about ' : '') + twh(r) + ' TWh' + (rough(r) ? ' (estimate)' : ''), next = ['Electricity used since 1980', 'How much power will we need in 2035?'];
  if (ys.length === 1 && !long) { const r = year(ys[0]); if (!r) return {say: ['This page’s record of yearly use starts in 1980.'], act: ['See the chart', () => pick(1980, true)], next, go: 'g-use'};
    return {say: ['In ' + r.year + ', customers in the Philippines used ' + (rough(r) ? 'about ' : '') + twh(r) + ' TWh of electricity, or about ' + each(r) + ' kWh for each person.' + (rough(r) ? ' That’s this page’s own estimate' + (r.low_gwh ? ', likely ' + f0(r.low_gwh / 1000) + ' to ' + f0(r.high_gwh / 1000) + ' TWh.' : '.') : ''), (r.basis === 'doe' ? 'From DOE. ' : r.basis === 'eia' ? 'From the US Energy Information Administration. ' : '') + 'Line losses and the plants’ own use aren’t counted.'], act: ['Show ' + r.year + ' on the chart', () => pick(r.year, true)], next, go: 'g-use'}; }
  const show = ys.length > 1 && !/\b(since|from|between)\b/.test(q) ? [...new Set(ys)].sort() : [1980, 1990, 2000, 2010, 2020, 2025, 2026];
  return {say: ['Electricity used by customers in the Philippines:'], items: show.map(year).filter(Boolean).map(line), more: 'From DOE, and the US Energy Information Administration for the 1980s. Line losses and the plants’ own use aren’t counted.', act: ['See every year', () => pick(at, true)], next: ['How much electricity did the Philippines use in 1995?', 'How much power will we need in 2035?'], go: 'g-use'};
}
return {year, pick, answer};
})();
