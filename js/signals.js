/* Carbon output, grid frequency and power imports. Needs app.js. chat.js reads signals.carbon(), .share() and .transfers().
   DATA_SOURCES.md explains each sum. Nothing here is a live reading. */
const signals = (() => {
const $ = (id) => document.getElementById(id), rows = (id) => { const g = dash.data(id); return g.status === 'ok' && g.data ? g.data : []; };
const ISLES = ['luz', 'vis', 'min'], make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const near = (v) => v >= 1000 ? Math.round(v / 100) * 100 : Math.round(v / 10) * 10, twh = (mwh) => mwh / 1e6;

// ---- carbon: tonnes of CO2 for each MWh used, low and high
dash.calc('carbon', {inputs: ['isle_gen', 'grid_factors', 'demand_year', 'carbon_total', 'mix_now'], title: 'Carbon output per MWh used, 2026', description: 'Low: DOE’s operating margin factor times the share of power from coal, oil and gas, moved from 2025 to DOE’s 2026 renewable share. High: raised by the gap between the same sum for 2025 and DOE’s projected total for 2025.',
  fn: (gen, factors, demand, total, mix) => {
    const used = (g) => demand.find((d) => d.grid === g).demand_mwh;
    const low = Object.fromEntries(factors.flatMap((f) => {
      const area = gen.filter((r) => f.grids.split(' ').includes(r.grid)), burnt = d3.sum(area, (r) => r.coal_oil_mwh + r.gas_mwh), all = burnt + d3.sum(area, (r) => r.renewables_mwh);
      return f.grids.split(' ').map((g) => [g, f.operating_margin_t_mwh * burnt / all]);
    }));
    // 2025 has a full set of figures, so it sets the gap between the low and high ends.
    const year = d3.sum(ISLES, (g) => low[g] * used(g)), up = total[0].mt_co2e * 1e6 / year;
    const re = d3.sum(gen, (r) => r.renewables_mwh) / d3.sum(gen, (r) => r.coal_oil_mwh + r.gas_mwh + r.renewables_mwh), now = (1 - mix[0].renewable_pct / 100) / (1 - re);
    return [...ISLES.map((g) => ({isle: g, low: low[g] * now, high: low[g] * now * up})), {isle: 'all', low: now * year / d3.sum(ISLES, used), high: now * up * year / d3.sum(ISLES, used)}];
  }});
// Tonnes an hour for one row of the day's demand. The whole country is the three grids added up.
function carbon(r, isle) {
  const c = rows('carbon'), one = (g, k) => r[g] * c.find((x) => x.isle === g)[k], sum = (k) => isle === 'all' ? d3.sum(ISLES, (g) => one(g, k)) : one(isle, k);
  return c.length && r ? {low: sum('low'), high: sum('high')} : null;
}
const factor = (isle) => rows('carbon').find((x) => x.isle === isle);
const span2 = (o, f) => o ? f(o.low) + ' to ' + f(o.high) : '—';
const card = (name, get) => { LIVE.push(name); dash.draw(name, (el) => { const r = cur(); el.textContent = (r && rows('carbon').length && get(r)) || '—'; }); };
card('co-time', (r) => hhmm(r.slot)); card('co-now', (r) => span2(carbon(r, state.isle), (v) => f0(near(v))));
card('co-kwh', () => { const c = factor(state.isle); return f0(Math.round(c.low * 100) * 10) + ' to ' + f0(Math.round(c.high * 100) * 10); });
card('co-day', () => { const d = dayRows(), s = (k) => d3.sum(d, (r) => carbon(r, state.isle)[k]) / 12000; return f0(s('low')) + ' to ' + f0(s('high')); });
['co-re', 'mix-re'].forEach((n) => dash.draw(n, (el) => { const m = rows('mix_now')[0]; el.textContent = m ? '≈' + m.renewable_pct + '%' : '—'; }));
dash.draw('mix-was', (el) => { const m = rows('mix_now')[0]; el.textContent = m ? m.last_year_pct + '%' : '—'; });
card('co-home', () => { const k = Number($('home-kwh').value), c = factor(state.isle); return f0(k * c.low) + ' to ' + f0(k * c.high); });
dash.draw('co-kwhs', (el) => { el.textContent = f0(Number($('home-kwh').value)); });
$('home-kwh').addEventListener('input', () => { dash.draw('co-home'); dash.draw('co-kwhs'); });

// ---- frequency: a scale you can try, with the limits and real drops
const LO = 58.6, HI = 61.4; let hz = 60, picked = null;
const day = (d) => new Intl.DateTimeFormat('en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}).format(new Date(d + 'T00:00:00Z'));
const f3 = d3.format('.3~f');
function meaning(v) {
  const [a, b] = rows('frequency_limits'); if (!a) return '';
  if (picked) return day(picked.date) + ', ' + picked.grid + ': ' + picked.cause + '. ' + f0(picked.lost_mw) + ' MW was lost. The frequency fell' + (picked.before_hz ? ' from ' + f3(picked.before_hz) : '') + ' to ' + f3(picked.low_hz) + ' Hz' + (picked.seconds ? ' in ' + picked.seconds + ' seconds' : '') + '.' + (picked.after ? ' ' + picked.after : '');
  if (v >= a.low_hz && v <= a.high_hz) return (v === 60 ? 'The target. ' : 'Normal. ') + 'Supply and demand are in balance, or close to it.';
  if (v >= b.low_hz && v <= b.high_hz) return 'Outside the normal limits. The Grid Code allows this much only after the loss of one major plant or line.';
  return v < 60 ? 'Too low: demand is well above supply. Drops to about 59 Hz in 2022 set off automatic load dropping, which cuts off some customers to protect the rest.' : 'Too high: plants are making more power than is being used, so some must cut back.';
}
const turn = (v) => (Math.max(LO, Math.min(HI, v)) - 60) / (HI - 60) * 90; // degrees from straight up
dash.draw('freq', {
  mount: () => ({}),
  update(el, made) {
    const lim = rows('frequency_limits'), W = el.clientWidth; if (!lim.length || !W) return;
    if (made.w !== W) {
      el.replaceChildren(); const R = Math.min(170, W / 2 - 34), H = Math.round(R + 44), cx = W / 2, cy = R + 24, rad = Math.PI / 180;
      const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', 'Dial from 58.6 to 61.4 Hz. Normal is 59.7 to 60.3 Hz.').style('touch-action', 'pan-y').style('cursor', 'pointer');
      const c = svg.append('g').attr('transform', `translate(${cx},${cy})`), arc = d3.arc().innerRadius(R - 15).outerRadius(R), at = (v, r) => [Math.sin(turn(v) * rad) * r, -Math.cos(turn(v) * rad) * r];
      [[LO, lim[1].low_hz, '#7a3340'], [lim[1].low_hz, lim[0].low_hz, '#b98a2a'], [lim[0].low_hz, lim[0].high_hz, '#2e8b74'], [lim[0].high_hz, lim[1].high_hz, '#b98a2a'], [lim[1].high_hz, HI, '#7a3340']].forEach(([a, b, f]) => c.append('path').attr('d', arc({startAngle: turn(a) * rad, endAngle: turn(b) * rad})).style('fill', f));
      [59, 59.4, 59.7, 60, 60.3, 60.6, 61].forEach((v) => { const [x1, y1] = at(v, R - 18), [x2, y2] = at(v, R + 4), [x, y] = at(v, v === 59.7 || v === 60.3 ? R + 15 : R - 31); c.append('line').attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2).style('stroke', '#dfe6f5').style('stroke-width', v === 60 ? 2.5 : 1); c.append('text').attr('x', x).attr('y', y + 4).attr('text-anchor', v === 59.7 ? 'end' : v === 60.3 ? 'start' : 'middle').attr('class', 'fq-t').text(v === 60 ? '60.0' : v); });
      made.marks = c.append('g').selectAll('path').data(rows('frequency_events')).join('path').attr('d', d3.symbol(d3.symbolDiamond, 60)()).attr('transform', (e) => `translate(${at(e.low_hz, R + 9)})`).style('cursor', 'pointer');
      made.needle = c.append('g').attr('class', 'fq-needle'); made.needle.append('path').attr('d', `M-3.2,0L0,${-(R - 22)}L3.2,0Z`).style('fill', '#fff'); c.append('circle').attr('r', 10).style('fill', '#2e8b74'); c.append('circle').attr('r', 4).style('fill', '#fff');
      const to = (e) => { const [x, y] = d3.pointer(e, c.node()), v = 60 + Math.max(-90, Math.min(90, Math.atan2(x, -Math.min(y, 0)) / rad)) / 90 * (HI - 60), hit = rows('frequency_events').find((q) => Math.hypot(at(q.low_hz, R + 9)[0] - x, at(q.low_hz, R + 9)[1] - y) < 11); if (hit && e.type === 'pointerdown') setHz(hit.low_hz, hit); else setHz(Math.abs(v - 60) < .03 ? 60 : Math.round(v * 100) / 100); };
      svg.on('pointerdown', to).on('pointermove', (e) => { if (e.buttons) to(e); }); made.w = W;
    }
    made.needle.style('transform', `rotate(${turn(hz)}deg)`); made.marks.style('fill', (e) => e === picked ? '#fff' : '#f2a6a7');
  }
});
dash.draw('freq-num', (el) => { el.textContent = f3(hz); });
dash.draw('freq-say', (el) => { el.textContent = meaning(hz); });
dash.draw('freq-picks', (el) => {
  const btn = (text, on, fn) => { const b = make('button', '', text); b.type = 'button'; b.setAttribute('aria-pressed', String(on)); b.addEventListener('click', fn); return b; };
  const had = el.contains(document.activeElement) ? [...el.children].indexOf(document.activeElement) : -1;
  el.replaceChildren(btn('Target', hz === 60 && !picked, () => setHz(60)), ...[...rows('frequency_events')].sort((a, b) => d3.descending(a.date, b.date)).map((e) => btn(new Intl.DateTimeFormat('en-GB', {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'}).format(new Date(e.date + 'T00:00:00Z')), picked === e, () => setHz(e.low_hz, e)))); if (had >= 0) el.children[had].focus();
});
function setHz(v, e) { hz = v; picked = e || null; $('hz').value = v; $('hz').setAttribute('aria-valuetext', f3(v) + ' hertz'); ['freq', 'freq-num', 'freq-say', 'freq-picks'].forEach((n) => dash.draw(n)); }
$('hz').addEventListener('input', () => setHz(Number($('hz').value)));

// ---- imports: what the island cables could bring in, and how 2025 balanced out
dash.calc('transfers', {inputs: ['isle_gen', 'demand_year'], title: 'Power moved between grids, 2025', description: 'Demand minus the grid’s own generation, after taking off the same share for plants’ own use on every grid. The bound leaves that share out.',
  fn: (gen, demand) => {
    const made = (g) => { const r = gen.find((x) => x.grid === g); return r.coal_oil_mwh + r.gas_mwh + r.renewables_mwh; }, kept = d3.sum(demand, (d) => d.demand_mwh) / d3.sum(demand, (d) => made(d.grid));
    return demand.map((d) => ({grid: d.grid, net_twh: twh(d.demand_mwh - made(d.grid) * kept), bound_twh: twh(d.demand_mwh - made(d.grid)), pct: 100 * (d.demand_mwh - made(d.grid) * kept) / d.demand_mwh, avg_mw: (d.demand_mwh - made(d.grid) * kept) / d.hours}));
  }});
const transfers = () => rows('transfers'), most = () => d3.sum(rows('links'), (l) => l.max_mw);
const share = (r) => r ? 100 * most() / r.vis : null; // both cables full, against Visayas demand
card('im-time', (r) => hhmm(r.slot)); card('im-share', (r) => f0(share(r)) + '%'); card('im-most', () => f0(most()));
dash.draw('im-luz', (el) => { const l = rows('links').find((x) => x.link === 'luz_to_vis'); el.textContent = l ? f0(l.max_mw) : '—'; });
dash.draw('im-min', (el) => { const l = rows('links').find((x) => x.link === 'min_to_vis'); el.textContent = l ? f0(l.max_mw) : '—'; });
const say = (t) => Math.abs(t.pct) < 1 ? ['About even', ''] : t.net_twh > 0 ? ['≈' + f1(t.net_twh) + ' TWh in', '≈' + f0(t.pct) + '% of its demand; at least ' + f1(t.bound_twh) + ' TWh'] : ['≈' + f1(-t.net_twh) + ' TWh out', 'at most ' + f1(-t.bound_twh) + ' TWh'];
dash.draw('im-july', (el) => { const r = rows('island_imports')[0]; el.textContent = r ? 'In ' + r.month + ', DOE said Visayas was bringing in about ' + f0(r.from_mindanao_mw) + ' MW from Mindanao and as much as ' + f0(r.from_luzon_max_mw) + ' MW from Luzon.' : ''; });
LIVE.push('im-rows'); dash.draw('im-rows', (el) => {
  const t = transfers(), max = d3.max(t, (r) => Math.abs(r.net_twh)) || 1;
  el.replaceChildren(...t.map((r) => {
    const [a, b] = say(r), li = make('li', state.isle !== 'all' && state.isle !== r.grid ? 'dim' : ''), bar = make('span', 'im-bar'), fill = make('i', r.net_twh > 0 ? 'in' : 'out');
    fill.style.width = (Math.abs(r.pct) < 1 ? 1 : 50 * Math.abs(r.net_twh) / max) + '%'; bar.append(fill); bar.setAttribute('aria-hidden', 'true');
    const text = make('span', 'im-text', a); if (b) text.append(make('small', '', b)); li.append(make('b', '', NAMES[r.grid]), bar, text); return li;
  }));
});

// ---- imported energy, straight from PSA's OpenSTAT API (CC BY 4.0). If the request fails, the card says so and links to the table.
const API = 'https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB/3G/ELE/ES/0012F2BPES1.px';
const json = async (r) => { if (!r.ok) throw new Error('PSA answered ' + r.status); return JSON.parse((await r.text()).replace(/^\uFEFF/, '')); };
async function imported() {
  const wait = () => AbortSignal.timeout ? {signal: AbortSignal.timeout(15000)} : {};
  const v = (await json(await fetch(API, wait()))).variables, src = v.find((x) => x.valueTexts.some((t) => /imported/i.test(t))), yr = v.find((x) => x !== src);
  const code = (re) => src.values[src.valueTexts.findIndex((t) => re.test(t.replace(/^[^a-z]+/i, '')))], all = code(/^total energy/i), inn = code(/^imported energy/i); if (all == null || inn == null) throw new Error('PSA’s table has changed');
  // No content type is set, so the browser sends this as a simple request.
  const got = await json(await fetch(API, {method: 'POST', body: JSON.stringify({query: [{code: src.code, selection: {filter: 'item', values: [all, inn]}}], response: {format: 'json'}}), ...wait()}));
  const keys = got.columns.filter((c) => c.type !== 'c').map((c) => c.code), s = keys.indexOf(src.code), y = keys.indexOf(yr.code), year = (k) => yr.valueTexts[yr.values.indexOf(k)] || k, by = d3.rollup(got.data, (r) => Number(r[0].values[0]), (r) => year(r.key[y]), (r) => r.key[s]);
  const last = [...by].filter(([, m]) => m.get(all) > 0 && m.get(inn) > 0 && m.get(inn) < m.get(all)).sort((a, b) => d3.ascending(a[0], b[0])).at(-1); if (!last) throw new Error('No usable year in PSA’s table');
  return {year: last[0], pct: 100 * last[1].get(inn) / last[1].get(all)};
}
let psa = null;
function loadPsa() {
  if (psa) return psa; const el = $('psa'); el.textContent = 'Loading from PSA…';
  psa = imported().then((r) => { el.replaceChildren(make('b', '', f0(r.pct) + '%'), ' of the country’s energy supply was imported in ' + r.year + ', counting fuel for every use, not only power.'); return r; },
    (e) => { console.info('PSA OpenSTAT: ' + e.message); el.textContent = 'PSA’s figure didn’t load here. The link below opens the table.'; return null; });
  return psa;
}
if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); loadPsa(); } }, {rootMargin: '200px'}); io.observe($('psa')); } else loadPsa();
return {carbon, factor, share, transfers, most, meaning, loadPsa};
})();
