/* CO₂ from coal and gas plants, 1980 to 2026: the yearly chart, the year slider and the table.
   Needs app.js. chat.js reads co2.year(y) and co2.text(v). DATA_SOURCES.md explains the sums. Everything here is an estimate. */
const co2 = (() => {
const $ = (id) => document.getElementById(id), rows = (id) => { const g = dash.data(id); return g.status === 'ok' && g.data ? g.data : []; };
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

dash.calc('co2_years', {inputs: ['co2_history', 'co2_factors'], title: 'Estimated CO2 from coal and gas plants by year, million tonnes', description: 'Power made, times the CO2 factor in DENR’s manual, divided by plant efficiency. Before 1990: coal burned, times the same factor, with 20% either way.',
  fn: (history, factors) => {
    const per = (f, k, e) => factors.find((x) => x.fuel === f)[k] * .0036 / (factors.find((x) => x.fuel === f)[e] / 100); // million tonnes for each TWh is the same number as tonnes for each MWh
    const F = Object.fromEntries(['coal', 'gas'].map((f) => [f, [per(f, 'factor_t_tj', 'efficiency_pct'), per(f, 'factor_low', 'efficiency_best'), per(f, 'factor_high', 'efficiency_worst')]]));
    const burn = factors.find((x) => x.fuel === 'coal').factor_t_tj / 1000;
    return history.map((r) => {
      const [c, cl, ch] = r.coal_pj != null ? [1, .8, 1.2].map((k) => r.coal_pj * burn * k) : F.coal.map((k) => r.coal_gwh * k / 1000), [g, gl, gh] = F.gas.map((k) => r.gas_gwh * k / 1000);
      return {year: r.year, basis: r.basis, coal: c, gas: g, both: c + g, low: cl + gl, high: ch + gh, coal_gwh: r.coal_gwh, burned: r.coal_burned_kt};
    });
  }});
const all = () => rows('co2_years'), year = (y) => all().find((r) => r.year === y);
const text = (v) => v === 0 ? '0' : v < .05 ? 'under 0.1' : v < .995 ? f2(v) : v < 9.95 ? f1(v) : f0(v);
const label = (y) => y === 2026 ? '2026, 12 months to September' : String(y);
let at = 2025;

const NOTES = {
  1980: 'A few small plants in Cebu burned about 104,000 tonnes of coal.', 1984: 'The first unit of the Calaca coal plant in Batangas opened.', 1994: 'Gas power started small, with a field in Echague, Isabela.',
  1996: 'The Pagbilao coal plant in Quezon opened.', 1999: 'The Sual coal plant in Pangasinan opened.', 2002: 'The Malampaya gas field went commercial, and gas power jumped.', 2020: 'The government announced a ban on new coal plants.',
  2026: 'This covers October 2025 to September 2026, the newest figures found, so it overlaps 2025.'
};
const BASIS = {burned: 'Worked out from the coal that power plants burned.', share: 'Worked out from coal’s and gas’s share of the power made.', doe: 'Worked out from DOE’s power generation figures.', latest: ''};
const note = (r) => { const top = d3.greatest(all(), (x) => x.both); return [NOTES[r.year] || (r === top ? 'The highest year in this record.' : ''), NOTES[r.year] && r !== top ? '' : BASIS[r.basis]].filter(Boolean).join(' '); };

// ---- the chart
dash.draw('co2-chart', {
  mount: () => ({k: null}),
  update(el, made) {
    const data = all(); if (!data.length) { el.textContent = '—'; made.k = null; return; }
    const W = el.clientWidth, H = 250, m = {t: 16, r: 6, b: 24, l: 34};
    if (made.k !== W || made.data !== data) {
      el.replaceChildren();
      const x = d3.scaleBand(data.map((r) => r.year), [m.l, W - m.r]).paddingInner(W < 460 ? .24 : .2), y = d3.scaleLinear([0, d3.max(data, (r) => r.both) * 1.06], [H - m.b, m.t]);
      const svg = svgIn(el, W, H, 'Estimated CO₂ from coal and gas plants each year from 1980 to 2026, in million tonnes. It rises from ' + text(data[0].both) + ' in 1980 to ' + text(year(2025).both) + ' in 2025.');
      const ticks = svg.append('g').selectAll('g').data([0, 20, 40, 60, 80]).join('g').attr('transform', (v) => `translate(0,${y(v)})`);
      ticks.append('line').attr('x1', m.l).attr('x2', W - m.r).style('stroke', (v) => v ? 'var(--ui-chart-grid)' : 'var(--ui-chart-reference)'); ticks.append('text').attr('x', m.l - 6).attr('dy', 4).attr('text-anchor', 'end').text((v) => v);
      const bar = svg.append('g').selectAll('g').data(data).join('g').style('opacity', (r) => r.basis === 'latest' ? .62 : 1);
      bar.append('rect').attr('x', (r) => x(r.year)).attr('width', x.bandwidth()).attr('y', (r) => y(r.coal)).attr('height', (r) => y(0) - y(r.coal)).style('fill', 'var(--fossil)');
      bar.append('rect').attr('x', (r) => x(r.year)).attr('width', x.bandwidth()).attr('y', (r) => y(r.both)).attr('height', (r) => Math.max(0, y(r.coal) - y(r.both) - 1.5)).style('fill', 'var(--gas)');
      [1980, 1990, 2000, 2010, 2020].filter((v) => v !== 1990 || W > 300).forEach((v) => svg.append('text').attr('x', x(v) + x.bandwidth() / 2).attr('y', H - 5).attr('text-anchor', v === 1980 ? 'start' : 'middle').text(v));
      const line = svg.append('line').attr('y1', m.t - 8).style('stroke', 'var(--color-fg)').style('stroke-width', 1.2), dot = svg.append('circle').attr('r', 4.5).style('fill', 'var(--color-fg)').style('stroke', 'var(--color-panel)').style('stroke-width', 2);
      const near = (e) => { const p = d3.pointer(e, svg.node())[0]; pick(d3.least(data, (r) => Math.abs(x(r.year) + x.bandwidth() / 2 - p)).year); };
      svg.append('rect').attr('width', W).attr('height', H).attr('fill', 'transparent').style('cursor', 'pointer').on('pointerdown', near).on('pointermove', (e) => { if (e.buttons || e.pointerType === 'mouse') near(e); });
      svg.style('touch-action', 'pan-y'); Object.assign(made, {k: W, data, x, y, line, dot});
    }
    const r = year(at), px = made.x(at) + made.x.bandwidth() / 2; made.line.attr('x1', px).attr('x2', px).attr('y2', made.y(r.both)); made.dot.attr('cx', px).attr('cy', made.y(r.both));
  }
});
const say = (name, fn) => dash.draw(name, (el) => { const r = year(at); el.textContent = r ? fn(r) : '—'; });
say('co2-year', (r) => label(r.year)); say('co2-coal', (r) => text(r.coal)); say('co2-gas', (r) => text(r.gas)); say('co2-both', (r) => text(r.both));
say('co2-range', (r) => 'Likely ' + text(r.low) + ' to ' + text(r.high) + ' million tonnes for both.'); say('co2-note', note);
const PICKED = ['co2-chart', 'co2-year', 'co2-coal', 'co2-gas', 'co2-both', 'co2-range', 'co2-note'];
function pick(y) { if (y === at) return; at = y; $('co2-slide').value = y; $('co2-slide').setAttribute('aria-valuetext', label(y)); PICKED.forEach((n) => dash.draw(n)); }
$('co2-slide').addEventListener('input', () => pick(Number($('co2-slide').value))); $('co2-slide').setAttribute('aria-valuetext', label(at));

dash.draw('co2-lead', (el) => { const a = year(1990), b = year(2000), c = year(2025); el.textContent = c ? 'In 2025, coal plants gave off an estimated ' + text(c.coal) + ' million tonnes of CO₂ and gas plants about ' + text(c.gas) + '. Coal’s figure was about ' + text(a.coal) + ' million in 1990 and ' + text(b.coal) + ' million in 2000.' : ''; });
dash.draw('g6', (el) => { const c = year(2025); el.textContent = c ? 'An estimated ' + text(c.both) + ' million tonnes in 2025, ' + f0(100 * c.coal / c.both) + '% of it from coal.' : ''; });
dash.draw('co2-rows', (tb) => tb.replaceChildren(...all().slice().reverse().map((r) => { const tr = make('tr'); tr.dataset.key = r.year; const a = make('td', '', String(r.year)); if (r.year === 2026) a.append(make('small', '', '12 months to Sept')); tr.append(a, make('td', '', text(r.coal)), make('td', '', text(r.gas)), make('td', '', text(r.both))); return tr; })));
// ---- the credits at the bottom of the page
const a = (url, name) => `<a href="${url}" target="_blank" rel="noopener">${name}</a>`;
$('co2-refs').innerHTML = `
  <p>The CO₂ figures are this page’s own estimates. Anyone can check them: ${a('https://github.com/CopperDust-cell/ph-grid-dashboard/blob/main/js/co2.js', 'the sums')} are open source under the MIT License, and ${a('https://github.com/CopperDust-cell/ph-grid-dashboard/blob/main/data/co2_history.json', 'the numbers behind them')} are on GitHub.</p>
  <h3>Open licence: free to use with credit</h3>
  <ul>
  <li>World Bank, ${a('https://data.worldbank.org/indicator/EG.ELC.COAL.ZS?locations=PH', 'coal’s')} and ${a('https://data.worldbank.org/indicator/EG.ELC.NGAS.ZS?locations=PH', 'gas’s')} share of power, 1990 to 2002, from International Energy Agency data. CC BY 4.0.</li>
  <li>${a('https://ember-energy.org/data/electricity-data/', 'Ember')}, power from coal and gas, October 2025 to September 2026, read on ${a('https://energystats.org/countries/PHL/', 'Energy Stats')}. CC BY 4.0.</li>
  <li>${a('https://zenodo.org/records/7215364/latest', 'Global Carbon Project')}, fossil CO₂ dataset by Robbie Andrew and Glen Peters, through ${a('https://github.com/owid/co2-data', 'Our World in Data')}. Used only to compare. CC BY 4.0.</li>
  </ul>
  <h3>Philippine government</h3>
  <p>The law gives ${a('https://ndvlaw.com/does-copyright-subsist-in-works-of-the-government/', 'no copyright to government works')}, but using them for profit needs the agency’s approval.</p>
  <ul>
  <li>DOE, ${a('https://prod-cms.doe.gov.ph/documents/d/guest/annex-1_summary-electric-consumption-system-demand-gross-generation-installed-and-dependable-capacity-2003-2025-pdf', 'Power Statistics, 2003 to 2025')}. Power from coal and gas.</li>
  <li>DENR’s Environmental Management Bureau, ${a('https://climate.emb.gov.ph/wp-content/uploads/2016/06/GHG-Manual.pdf', 'Tracking Greenhouse Gases: An Inventory Manual')}. How much CO₂ coal and gas give off.</li>
  <li>DOE, Philippine Energy Plan 2023–2050, ${a('https://prod-cms.doe.gov.ph/documents/d/eppb/pep_2023-2050_-28volume_i-29-pdf', 'Volume I')} and ${a('https://legacy.doe.gov.ph/sites/default/files/pdf/pep/PEP%202023-2050%20Vol.%20III_0.pdf', 'Volume III')}. Used to compare, and for the high end on the Carbon tab.</li>
  <li>DOE, ${a('https://doe.gov.ph/national-grid-emission-factor', 'National Grid Emission Factor')}. Used on the Carbon tab.</li>
  </ul>
  <h3>Free to read, but not openly licensed</h3>
  <p>No open source with these figures was found. Only a few numbers are used, with credit.</p>
  <ul>
  <li>World Bank reports 7269-PH (${a('https://documents1.worldbank.org/curated/en/952681468108286388/pdf/multi-page.pdf', '1988')}) and 10996-PH (${a('https://documents1.worldbank.org/curated/en/372731468143989663/pdf/multi-page.pdf', '1992')}). Coal burned by power plants, 1980 to 1989.</li>
  <li>IPCC, ${a('https://www.ipcc-nggip.iges.or.jp/public/2006gl/vol2.html', '2006 Guidelines, Volume 2')}. The likely range, and the heat in a tonne of coal for 1980 to 1987.</li>
  <li>PIDS, ${a('https://pidswebs.pids.gov.ph/CDN/PUBLICATIONS/pidsdps0226.pdf', 'Discussion Paper 2002-26')}. Used only to check 1992, 1998 and 2000.</li>
  <li>${a('https://www.bworldonline.com/economy/2026/12/23/803223/doe-sets-intermediate-goal-of-30-re-by-2028/', 'BusinessWorld')}, for DOE’s 2026 renewable share on the Carbon tab.</li>
  </ul>`;
$('co2-more').addEventListener('click', () => friendly.reveal($('co2-history')));
return {year, all, text, label, pick: (y) => { pick(y); friendly.reveal($('co2-history')); }};
})();
