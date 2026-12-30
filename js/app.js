/* Philippine Grid Dashboard: derived tables, charts, map and controls. Needs d3, geo.js and dash.js. */
dash.calc('isle_cap', {inputs: ['isle_capacity'], title: 'Installed capacity by island and type', description: 'DOE installed MW with each type’s share, storage left out of the shares.',
  fn: (isle_capacity) => {
    const fuels = [...new Set(isle_capacity.map((r) => r.fuel))], pick = (g, f) => isle_capacity.filter((r) => (g === 'all' || r.grid === g) && r.fuel === f).reduce((a, r) => a + r.mw, 0);
    return ['all', 'luz', 'vis', 'min'].flatMap((isle) => {
      const t = fuels.filter((f) => f !== 'Storage').reduce((a, f) => a + pick(isle, f), 0);
      return fuels.map((fuel) => ({key: isle + ' ' + fuel, isle, fuel, mw: pick(isle, fuel), share_pct: fuel === 'Storage' ? null : Math.round(1000 * pick(isle, fuel) / t) / 10}));
    });
  }});
dash.calc('owners', {inputs: ['stations', 'sites', 'offgrid_plants'], title: 'Mapped capacity by company group', description: 'MW at the mapped sites for each company group and island. Shared plants count in full for each owner.',
  fn: (stations, sites, offgrid_plants) => {
    const rows = [...[...stations, ...offgrid_plants].map((r) => ({...r, status: 'running'})), ...sites], names = [...new Set(rows.flatMap((r) => r.groups ? r.groups.split('; ') : []))];
    return ['all', 'luz', 'vis', 'min'].flatMap((isle) => names.map((group) => {
      const mw = (st) => Math.round(rows.filter((r) => r.status === st && (isle === 'all' || r.grid === isle) && r.groups.split('; ').includes(group)).reduce((a, r) => a + r.mw, 0));
      return {key: isle + ' ' + group, isle, group, running: mw('running'), committed: mw('committed'), indicative: mw('indicative')};
    }));
  }});
const RENEW = ['Hydro', 'Geothermal', 'Solar', 'Wind', 'Biomass'];
dash.calc('planned_types', {inputs: ['planned'], title: 'Planned projects by type and island', description: 'DOE committed and indicative MW for each energy type in each grid.',
  fn: (planned) => ['committed', 'indicative'].flatMap((status) => [...new Set(planned.map((r) => r.fuel))].map((fuel) => {
    const v = (g) => planned.filter((r) => r.status === status && r.fuel === fuel && (g === 'all' || r.grid === g)).reduce((a, r) => a + r.mw, 0);
    return {status, fuel, luz: v('luz'), vis: v('vis'), min: v('min'), all: v('all')};
  }))});
dash.calc('planned_totals', {inputs: ['planned', 'isle_capacity'], title: 'Planned and running capacity by island', description: 'GW without storage, and the renewable share of each planned list.',
  fn: (planned, isle_capacity) => ['all', 'luz', 'vis', 'min'].map((isle) => {
    const at = (rows) => rows.filter((r) => (isle === 'all' || r.grid === isle) && r.fuel !== 'Storage'), sum = (rows) => rows.reduce((a, r) => a + r.mw, 0);
    const c = at(planned.filter((r) => r.status === 'committed')), i = at(planned.filter((r) => r.status === 'indicative')), re = (rows) => 100 * sum(rows.filter((r) => RENEW.includes(r.fuel))) / sum(rows);
    return {isle, running_gw: sum(at(isle_capacity)) / 1000, committed_gw: sum(c) / 1000, indicative_gw: sum(i) / 1000, committed_re_pct: re(c), indicative_re_pct: re(i)};
  })});
dash.calc('isle_mix', {inputs: ['isle_gen'], title: '2025 generation by island', description: 'TWh generated and each source’s share.',
  fn: (isle_gen) => ['all', 'luz', 'vis', 'min'].map((isle) => {
    const r = isle_gen.filter((x) => isle === 'all' || x.grid === isle), s = (k) => r.reduce((a, x) => a + x[k], 0), c = s('coal_oil_mwh'), g = s('gas_mwh'), n = s('renewables_mwh'), t = c + g + n, p = (v) => Math.round(1000 * v / t) / 10;
    return {isle, total_twh: Math.round(t / 1e5) / 10, coal_oil_pct: p(c), gas_pct: p(g), renewables_pct: p(n)};
  })});
dash.calc('offgrid_isle', {inputs: ['offgrid_totals', 'microgrids'], title: 'Off-grid capacity and microgrids by island group',
  description: 'DOE’s off-grid MW at 31 March 2026, and the number of community microgrids in DOE’s file with the homes they serve.',
  fn: (offgrid_totals, microgrids) => ['all', 'luz', 'vis', 'min'].map((isle) => {
    const mine = (r) => isle === 'all' || r.grid === isle, t = offgrid_totals.filter(mine), m = microgrids.filter(mine), run = m.filter((r) => r.status === 'running');
    return {isle, installed_mw: Math.round(d3.sum(t, (r) => r.installed_mw)), dependable_mw: Math.round(d3.sum(t, (r) => r.dependable_mw)), running: run.length, coming: m.length - run.length, homes: d3.sum(run, (r) => r.homes)};
  })});
dash.calc('offgrid_list', {inputs: ['offgrid_areas', 'offgrid_plants'], title: 'Main off-grid islands', description: 'The plants found for each island, largest first. This is not every plant.',
  fn: (offgrid_areas, offgrid_plants) => offgrid_areas.map((a) => {
    const plants = offgrid_plants.filter((r) => r.island === a.island).sort((x, y) => y.mw - x.mw);
    return {island: a.island, grid: a.grid, note: a.note, fuel: plants[0].fuel, mw: d3.sum(plants, (r) => r.mw), plants: plants.map((r) => ({name: r.name, mw: r.mw})), companies: [...new Set(plants.map((r) => r.company))].join(', ')};
  }).sort((a, b) => b.mw - a.mw)});
dash.calc('isle_grid', {inputs: ['gridsize'], title: 'Transmission grid by island', description: 'NGCP line length, substations and transformer capacity.',
  fn: (gridsize) => ['all', 'luz', 'vis', 'min'].map((isle) => {
    const r = gridsize.filter((x) => isle === 'all' || x.grid === isle), s = (k) => r.reduce((a, x) => a + x[k], 0);
    return {isle, line_ckm: Math.round(s('line_ckm')), substations: s('substations'), gva: Math.round(s('mva') / 100) / 10};
  })});

const FUEL = ['var(--fossil)', 'var(--gas)', 'var(--renew)'];
const num = (v) => typeof v === 'number' && isFinite(v);

dash.calc('nov', {inputs: ['iemop'], title: 'Supply in use by grid, November 2026',
  description: 'Demand divided by available supply, and supply minus demand.',
  fn: (iemop) => iemop.map((r) => ({grid: r.grid, demand_mw: r.demand_mw, supply_mw: r.supply_mw,
    margin_mw: r.supply_mw - r.demand_mw, used_pct: Math.round(1000 * r.demand_mw / r.supply_mw) / 10, price_php_kwh: r.price_php_kwh}))});

dash.calc('allreadings', {inputs: ['readings', 'saved'], title: 'All daily readings',
  description: 'Published readings plus those added on this page. Margin is available capacity minus peak demand.',
  fn: (readings, saved) => {
    const ok = (r) => ['Luzon', 'Visayas', 'Mindanao'].includes(r.grid) && /^\d{4}-\d\d-\d\d$/.test(r.date) && Number(r.available_mw) > 0 && Number(r.peak_mw) > 0;
    const row = (r, added) => ({key: added ? 'added-' + r.id : r.date + '-' + r.grid, date: r.date, grid: r.grid,
      available_mw: Number(r.available_mw), peak_mw: Number(r.peak_mw), margin_mw: Number(r.available_mw) - Number(r.peak_mw),
      source: added ? String(r.source || 'Added on this page') : r.source, url: String(r.url || ''), added_id: added ? r.id : '', added_at: added ? String(r.added_at || '') : ''});
    return [...readings.filter(ok).map((r) => row(r, false)), ...saved.filter(ok).map((r) => row(r, true))]
      .sort((a, b) => b.date.localeCompare(a.date) || b.added_at.localeCompare(a.added_at) || a.grid.localeCompare(b.grid));
  }});

dash.calc('latest', {inputs: ['allreadings'], title: 'Newest daily reading per grid',
  description: 'The most recent reading for each grid.',
  fn: (allreadings) => ['Luzon', 'Visayas', 'Mindanao'].map((g) => (allreadings || []).find((r) => r.grid === g)).filter(Boolean)
    .map((r) => ({grid: r.grid, date: r.date, available_mw: r.available_mw, peak_mw: r.peak_mw, margin_mw: r.margin_mw, source: r.source}))});

dash.calc('gen_twh', {inputs: ['generation'], title: 'Monthly generation by source, TWh',
  description: 'Coal and oil is total generation minus renewables and natural gas.',
  fn: (generation) => generation.map((r) => ({month: r.month, coal_oil: (r.total_mwh - r.renewables_mwh - r.natural_gas_mwh) / 1e6,
    gas: r.natural_gas_mwh / 1e6, renewables: r.renewables_mwh / 1e6, total: r.total_mwh / 1e6}))});

dash.calc('genyear', {inputs: ['generation', 'sales'], title: '2025 generation totals and shares',
  description: 'Yearly sums of the monthly tables, and each source as a share of total generation.',
  fn: (generation, sales) => {
    const s = (k) => generation.reduce((a, r) => a + r[k], 0), t = s('total_mwh'), re = s('renewables_mwh'), g = s('natural_gas_mwh');
    const p = (v) => Math.round(1000 * v / t) / 10;
    return [{total_twh: Math.round(t / 1e5) / 10, renewables_pct: p(re), gas_pct: p(g), coal_oil_pct: p(t - re - g),
      loss_pct: p(sales.reduce((a, r) => a + r.system_loss_mwh, 0))}];
  }});

dash.calc('bal_twh', {inputs: ['generation', 'sales'], title: 'Generated and sold by month, TWh',
  description: 'DOE monthly gross generation and electricity sales.',
  fn: (generation, sales) => generation.map((r) => {
    const m = sales.find((x) => x.month === r.month);
    return {month: r.month, generated: r.total_mwh / 1e6, sold: m && m.sales_mwh ? m.sales_mwh / 1e6 : null};
  })});

dash.calc('lzuse', {inputs: ['luzon_use'], title: 'Luzon electricity use by type, 2025',
  description: 'Other uses is Luzon total consumption minus the listed uses.',
  fn: (luzon_use) => {
    const t = luzon_use[0].luzon_total_mwh, known = luzon_use.reduce((a, r) => a + r.mwh, 0);
    return [...luzon_use.map((r) => ({use: r.use, mwh: r.mwh})), {use: 'Other uses', mwh: t - known}]
      .map((r) => ({use: r.use, twh: Math.round(r.mwh / 1e5) / 10, share_pct: Math.round(1000 * r.mwh / t) / 10}));
  }});
dash.calc('lzuse_total', {inputs: ['luzon_use'], title: 'Luzon total electricity use, TWh', description: 'DOE yearly total for Luzon.',
  fn: (luzon_use) => Math.round(luzon_use[0].luzon_total_mwh / 1e5) / 10});

dash.calc('cap_gw', {inputs: ['capacity'], title: 'Installed capacity, GW', description: 'DOE nameplate capacity in GW.',
  fn: (capacity) => capacity.map((r) => ({technology: r.technology, gw: Math.round(r.installed_mw / 100) / 10, kind: r.kind}))});

dash.calc('week', {inputs: ['doe_weeks'], title: 'Newest DOE weekly outlook', description: 'The latest week saved, one row per grid.',
  fn: (doe_weeks) => {
    const n = (v) => v === undefined || v === null || v === '' ? null : Number(v);
    const w = [...doe_weeks].filter((r) => /^\d{4}-\d\d-\d\d$/.test(r.week_start) && Number(r.luz_low) > 0 && Number(r.vis_low) > 0 && Number(r.min_low) > 0)
      .sort((a, b) => b.week_start.localeCompare(a.week_start))[0];
    if (!w) return [];
    return [['Luzon', 'luz'], ['Visayas', 'vis'], ['Mindanao', 'min']].map(([grid, k]) => {
      const lo = n(w[k + '_dem_low']), hi = n(w[k + '_dem_high']), mid = (lo + hi) / 2;
      return {grid, key: k, week_start: w.week_start, week_end: w.week_end, supply_low: n(w[k + '_low']), supply_high: n(w[k + '_high']),
        demand_low: lo, demand_high: hi, afternoon: n(w[k + '_pm']) || mid, evening: n(w[k + '_eve']) || mid, alerts: String(w.alerts || 'not stated')};
    });
  }});

dash.calc('estimate', {inputs: ['day_pattern', 'day_fit', 'week'], title: 'Estimated demand through the day, MW',
  description: 'NGCP’s usual hourly pattern for the month and kind of day, scaled so its afternoon and evening highs match DOE’s weekly outlook, then read off every 5 minutes.',
  fn: (day_pattern, day_fit, week) => {
    if (!week || week.length < 3) return [];
    const lerp = (h, xs, ys) => { let i = 1; while (i < xs.length - 1 && h > xs[i]) i += 1; return ys[i - 1] + (ys[i] - ys[i - 1]) * (h - xs[i - 1]) / (xs[i] - xs[i - 1]); };
    return day_pattern.flatMap((p) => {
      const fit = day_fit.find((r) => r.month === p.month);
      const at = Object.fromEntries(week.map((w) => {
        const sa = w.afternoon, se = w.evening / fit[w.key + '_ratio'], n = (sa + se) / 2;
        return [w.key, (h) => lerp(h, [0, 5, 10, 15.5, 18, 22, 24], [(n + se) / 2, n, sa, sa, se, se, (n + se) / 2])];
      }));
      const use = (k, h) => { const i = Math.floor(h); return (p[k][i] + (p[k][i + 1] - p[k][i]) * (h - i)) * at[k](h); };
      return d3.range(288).map((slot) => {
        const h = slot / 12, luz = use('luz', h), vis = use('vis', h), min = use('min', h);
        return {pattern: p.month + ' ' + p.daytype, slot, luz, vis, min, total: luz + vis + min};
      });
    });
  }});
dash.calc('fit_year', {inputs: ['day_fit'], title: 'Test of the estimate', description: 'Average error over every day tested.',
  fn: (day_fit) => [{years: day_fit[0].years, test_year: day_fit[0].test_year,
    avg_error_pct: d3.sum(day_fit, (r) => r.avg_error_pct * r.days_tested) / d3.sum(day_fit, (r) => r.days_tested)}]});

dash.calc('gridfacts', {inputs: ['doe_capacity', 'peaks'], title: 'Capacity and highest demand by grid', description: 'DOE capacity joined with each grid’s highest 2026 demand.',
  fn: (doe_capacity, peaks) => doe_capacity.map((c) => ({...c, ...(peaks.find((p) => p.grid === c.grid) || {})}))});

dash.calc('out27', {inputs: ['outlook'], title: '2027 margins by grid', description: 'Available capacity minus peak demand.',
  fn: (outlook) => outlook.map((r) => ({grid: r.grid, available_mw: r.available_mw, peak_mw: r.peak_mw, margin_mw: r.available_mw - r.peak_mw}))});

const f0 = d3.format(',.0f'), f1 = d3.format(',.1f'), f2 = d3.format('.2f');
const minus = (s) => s.replace('-', '−');
const chg = (v) => (v > 0 ? '+' : '') + minus(f1(v)) + '%';
const day = (s) => d3.utcFormat('%-d %b %Y')(d3.utcParse('%Y-%m-%d')(s));
const mon = (s) => d3.utcFormat('%b')(d3.utcParse('%Y-%m')(s));

// one printed value
function put(name, src, get) {
  dash.draw(name, (el) => {
    const g = dash.data(src);
    let v = null;
    if (g.status === 'ok') { try { v = get(g.data); } catch { v = null; } }
    el.textContent = v == null ? '—' : v;
  });
}
const sys = (rows) => rows.find((r) => r.grid === 'System');
put('k-demand', 'iemop', (d) => f0(sys(d).demand_mw));
put('k-demand-c', 'iemop', (d) => chg(sys(d).demand_chg_pct));
put('k-supply', 'iemop', (d) => f0(sys(d).supply_mw));
put('k-supply-c', 'iemop', (d) => chg(sys(d).supply_chg_pct));
put('k-margin', 'nov', (d) => f0(sys(d).margin_mw));
put('k-price', 'iemop', (d) => f2(sys(d).price_php_kwh));
put('k-price-c', 'iemop', (d) => chg(sys(d).price_chg_pct));
put('g-total', 'genyear', (d) => f1(d[0].total_twh));
put('g-re', 'genyear', (d) => f1(d[0].renewables_pct) + '%');
put('g-gas', 'genyear', (d) => f1(d[0].gas_pct) + '%');
put('g-coal', 'genyear', (d) => f1(d[0].coal_oil_pct) + '%');
put('b-loss', 'genyear', (d) => f1(d[0].loss_pct) + '%');
put('u-total', 'lzuse_total', (d) => f1(d));
for (const g of ['Luzon', 'Visayas', 'Mindanao']) {
  const of = (d) => d.find((r) => r.grid === g);
  put('av-' + g, 'latest', (d) => f0(of(d).available_mw));
  put('pk-' + g, 'latest', (d) => f0(of(d).peak_mw));
  put('mg-' + g, 'latest', (d) => minus(f0(of(d).margin_mw)));
  put('age-' + g, 'latest', (d) => {
    const r = of(d);
    const today = new Date().toLocaleDateString('en-CA', {timeZone: 'Asia/Manila'});
    const n = Math.round((Date.parse(today) - Date.parse(r.date)) / 864e5);
    return day(r.date) + (n <= 0 ? ', today' : n === 1 ? ', yesterday' : ', ' + n + ' days ago');
  });
}


// tables
function cell(tr, text, cls) { const td = document.createElement('td'); td.textContent = text; if (cls) td.className = cls; tr.append(td); return td; }
dash.draw('nov-rows', (tb) => {
  const g = dash.data('nov');
  tb.replaceChildren(...(g.status === 'ok' ? g.data : []).map((r) => {
    const tr = document.createElement('tr'); tr.dataset.key = r.grid;
    cell(tr, r.grid); cell(tr, f0(r.demand_mw)); cell(tr, f0(r.supply_mw)); cell(tr, f0(r.margin_mw)); cell(tr, f2(r.price_php_kwh));
    return tr;
  }));
});
dash.draw('out-rows', (tb) => {
  const g = dash.data('out27');
  tb.replaceChildren(...(g.status === 'ok' ? g.data : []).map((r) => {
    const tr = document.createElement('tr'); tr.dataset.key = r.grid;
    cell(tr, r.grid); cell(tr, f0(r.available_mw)); cell(tr, f0(r.peak_mw)); cell(tr, minus(f0(r.margin_mw)), r.margin_mw < 0 ? 'neg' : '');
    return tr;
  }));
});
dash.draw('reading-rows', (tb) => {
  const g = dash.data('allreadings');
  tb.replaceChildren(...(g.status === 'ok' ? g.data : []).map((r) => {
    const tr = document.createElement('tr'); tr.dataset.key = r.key;
    cell(tr, day(r.date)); cell(tr, r.grid, 'l'); cell(tr, f0(r.available_mw)); cell(tr, f0(r.peak_mw)); cell(tr, minus(f0(r.margin_mw)));
    const td = cell(tr, '', 'l');
    if (/^https?:\/\//.test(r.url)) {
      const a = document.createElement('a'); a.href = r.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = r.source; td.append(a);
    } else td.append(r.source);
    if (r.added_id) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Remove'; b.setAttribute('aria-label', 'Remove the ' + r.grid + ' reading for ' + day(r.date));
      b.addEventListener('click', () => {
        try { readingStore.remove(r.added_id); show('none'); } catch { show('msg-fail'); }
      });
      td.append(' ', b);
    }
    return tr;
  }));
});

// charts
function frame(el, src) {
  const g = dash.data(src);
  el.replaceChildren();
  if (g.status === 'ok' && g.data && g.data.length) return g.data;
  const p = document.createElement('p'); p.className = 'pg-lab';
  p.textContent = g.status === 'error' || g.status === 'missing' ? 'This chart’s data didn’t load.' : '—';
  el.append(p);
  return null;
}
function tipFor(el) {
  const t = document.createElement('div'); t.className = 'pg-tip'; el.append(t);
  return {
    show(x, y, head, rows) {
      const h = document.createElement('div'); h.textContent = head; h.style.color = 'var(--color-fg)';
      t.replaceChildren(h, ...rows.map(([c, label, v]) => {
        const d = document.createElement('div');
        if (c) { const i = document.createElement('i'); i.style.background = c; d.append(i); }
        d.append(label + ' ' + v); return d;
      }));
      const w = t.offsetWidth, W = el.clientWidth;
      t.style.left = Math.max(0, Math.min(W - w, x + 12 + w > W ? x - w - 12 : x + 12)) + 'px';
      t.style.top = Math.max(0, y) + 'px'; t.style.visibility = 'visible';
    },
    hide() { t.style.visibility = 'hidden'; }
  };
}
const svgIn = (el, W, H, label) => d3.select(el).append('svg').attr('width', W).attr('height', H).attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', label);
const barPath = (x, y, w, h, r) => { r = Math.min(r, w, h / 2); return `M${x},${y}h${w - r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 ${-r},${r}h${-(w - r)}z`; };

// horizontal bars with the label above each bar, so long names fit a phone
function hbars(el, rows, o) {
  const W = el.clientWidth, step = 46, H = rows.length * step, vw = o.valueWidth, x = d3.scaleLinear([0, o.max], [0, Math.max(40, W - vw)]);
  const svg = svgIn(el, W, H, o.aria), tip = tipFor(el);
  const g = svg.selectAll('g').data(rows).join('g').attr('transform', (d, i) => `translate(0,${i * step})`);
  g.append('text').attr('y', 13).text(o.name);
  if (o.track) g.append('path').attr('d', barPath(0, 20, x(o.max), 14, 4)).style('fill', 'var(--ui-chart-grid)');
  g.append('path').attr('d', (d) => barPath(0, 20, Math.max(2, x(o.value(d))), 14, 4)).style('fill', o.color);
  g.append('text').attr('class', 'val').attr('y', 31.5).attr('x', (d) => (o.track ? x(o.max) : x(o.value(d))) + 8).text(o.text);
  g.append('rect').attr('width', W).attr('height', step).attr('fill', 'transparent')
    .on('pointerenter pointermove pointerdown', (e, d) => { const [px, py] = d3.pointer(e, el); tip.show(px, py - 8, o.name(d), o.tip(d)); })
    .on('pointerleave', () => tip.hide());
}
dash.draw('used', (el) => {
  const rows = frame(el, 'nov'); if (!rows) return;
  hbars(el, rows, {max: 100, valueWidth: 62, track: true, name: (d) => d.grid === 'System' ? 'Whole system' : d.grid, value: (d) => d.used_pct,
    color: 'var(--flow)', text: (d) => f1(d.used_pct) + '%', aria: 'Demand as a share of available supply: ' + rows.map((d) => d.grid + ' ' + d.used_pct + '%').join(', '),
    tip: (d) => [[null, 'Demand', f0(d.demand_mw) + ' MW'], [null, 'Supply', f0(d.supply_mw) + ' MW'], [null, 'Left over', f0(d.margin_mw) + ' MW']]});
});
dash.draw('usechart', (el) => {
  const rows = frame(el, 'lzuse'); if (!rows) return;
  hbars(el, rows, {max: d3.max(rows, (d) => d.twh), valueWidth: 108, name: (d) => d.use, value: (d) => d.twh, color: 'var(--flow)',
    text: (d) => f1(d.twh) + ' (' + f1(d.share_pct) + '%)', aria: 'Luzon electricity use in TWh: ' + rows.map((d) => d.use + ' ' + d.twh).join(', '),
    tip: (d) => [[null, 'Used', f1(d.twh) + ' TWh'], [null, 'Share', f1(d.share_pct) + '%']]});
});
dash.draw('capchart', (el) => {
  const rows = frame(el, 'cap_gw'); if (!rows) return;
  hbars(el, rows, {max: d3.max(rows, (d) => d.gw), valueWidth: 54, name: (d) => d.technology, value: (d) => d.gw,
    color: (d) => FUEL[d.kind === 'Fossil' ? 0 : 2], text: (d) => f1(d.gw), aria: 'Installed capacity in GW: ' + rows.map((d) => d.technology + ' ' + d.gw).join(', '),
    tip: (d) => [[null, 'Installed', f1(d.gw) + ' GW'], [null, 'Type', d.kind.toLowerCase()]]});
});

dash.draw('genchart', (el) => {
  const rows = frame(el, 'gen_twh'); if (!rows) return;
  const W = el.clientWidth, H = 270, m = {t: 22, r: 2, b: 24, l: 26}, keys = ['coal_oil', 'gas', 'renewables'], names = ['Coal and oil', 'Natural gas', 'Renewables'];
  const x = d3.scaleBand(rows.map((d) => d.month), [m.l, W - m.r]).padding(.28), y = d3.scaleLinear([0, d3.max(rows, (d) => d.total)], [H - m.b, m.t]).nice(4);
  const svg = svgIn(el, W, H, 'Monthly generation in TWh by source, 2025'), tip = tipFor(el);
  svg.selectAll('.gl').data(y.ticks(4)).join('g').attr('transform', (d) => `translate(0,${y(d)})`).call((g) => {
    g.append('line').attr('x1', m.l).attr('x2', W - m.r).style('stroke', 'var(--ui-chart-grid)');
    g.append('text').attr('x', m.l - 6).attr('dy', '.32em').attr('text-anchor', 'end').text((d) => d);
  });
  svg.append('text').attr('x', 0).attr('y', 10).text('TWh');
  svg.append('g').selectAll('text').data(rows).join('text').attr('x', (d) => x(d.month) + x.bandwidth() / 2).attr('y', H - 6).attr('text-anchor', 'middle')
    .text((d) => W < 460 ? mon(d.month)[0] : mon(d.month));
  d3.stack().keys(keys)(rows).forEach((s, i) => {
    svg.append('g').selectAll('rect').data(s).join('rect').attr('x', (d) => x(d.data.month)).attr('width', x.bandwidth())
      .attr('y', (d) => y(d[1]) + (i < 2 ? 2 : 0)).attr('height', (d) => Math.max(0, y(d[0]) - y(d[1]) - (i < 2 ? 2 : 0))).attr('rx', i === 2 ? 2 : 0).style('fill', FUEL[i]);
  });
  svg.append('g').selectAll('rect').data(rows).join('rect').attr('x', (d) => x(d.month) - x.step() * x.paddingInner() / 2).attr('width', x.step()).attr('y', 0).attr('height', H).attr('fill', 'transparent')
    .on('pointerenter pointermove pointerdown', (e, d) => {
      const [px] = d3.pointer(e, el);
      tip.show(px, m.t, mon(d.month) + ' 2025: ' + f2(d.total) + ' TWh', keys.map((k, i) => [FUEL[i], names[i], f2(d[k])]).reverse());
    }).on('pointerleave', () => tip.hide());
});

dash.draw('balchart', (el) => {
  const rows = frame(el, 'bal_twh'); if (!rows) return;
  const W = el.clientWidth, H = 230, m = {t: 24, r: 14, b: 24, l: 26}, S = [['generated', 'Generated', 'var(--flow)'], ['sold', 'Sold', 'var(--gas)']];
  const x = d3.scalePoint(rows.map((d) => d.month), [m.l + 6, W - m.r]), y = d3.scaleLinear([0, d3.max(rows, (d) => d.generated)], [H - m.b, m.t]).nice(4);
  const svg = svgIn(el, W, H, 'Monthly power generated and sold in TWh, 2025'), tip = tipFor(el);
  svg.selectAll('.gl').data(y.ticks(4)).join('g').attr('transform', (d) => `translate(0,${y(d)})`).call((g) => {
    g.append('line').attr('x1', m.l).attr('x2', W - m.r).style('stroke', 'var(--ui-chart-grid)');
    g.append('text').attr('x', m.l - 6).attr('dy', '.32em').attr('text-anchor', 'end').text((d) => d);
  });
  svg.append('text').attr('x', 0).attr('y', 10).text('TWh');
  svg.append('g').selectAll('text').data(rows).join('text').attr('x', (d) => x(d.month)).attr('y', H - 6).attr('text-anchor', 'middle').text((d) => mon(d.month)[0]);
  const cross = svg.append('line').attr('y1', m.t).attr('y2', H - m.b).style('stroke', 'var(--ui-chart-reference)').style('visibility', 'hidden');
  S.forEach(([k, name, c], i) => {
    svg.append('path').attr('d', d3.line().defined((d) => num(d[k])).x((d) => x(d.month)).y((d) => y(d[k]))(rows)).style('fill', 'none').style('stroke', c).style('stroke-width', 2);
    svg.append('text').attr('class', 'val').attr('x', x(rows[10].month)).attr('text-anchor', 'end').attr('y', i ? d3.max(rows.slice(7, 11), (d) => y(d[k])) + 20 : d3.min(rows.slice(7, 12), (d) => y(d[k])) - 10).text(name);
  });
  svg.append('rect').attr('width', W).attr('height', H).attr('fill', 'transparent')
    .on('pointerenter pointermove pointerdown', (e) => {
      const [px] = d3.pointer(e, el), d = d3.least(rows, (r) => Math.abs(x(r.month) - px));
      cross.attr('x1', x(d.month)).attr('x2', x(d.month)).style('visibility', 'visible');
      tip.show(x(d.month), H * .42, mon(d.month) + ' 2025', S.map(([k, n, c]) => [c, n, num(d[k]) ? f2(d[k]) + ' TWh' : 'not available']));
    }).on('pointerleave', () => { cross.style('visibility', 'hidden'); tip.hide(); });
});

// adding a reading
function show(id) { ['msg-saved', 'msg-bad', 'msg-fail'].forEach((k) => document.querySelectorAll('#' + k).forEach((p) => { p.hidden = k !== id; })); }
document.querySelectorAll('#reading-form').forEach((form) => {
  form.querySelectorAll('[name=readdate]').forEach((i) => { i.value = new Date().toLocaleDateString('en-CA', {timeZone: 'Asia/Manila'}); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (n) => { const i = form.querySelector('[name=' + n + ']'); return i ? i.value : ''; };
    const row = {grid: v('gridname'), date: v('readdate'), available_mw: Number(v('avail')), peak_mw: Number(v('peak')), added_at: new Date().toISOString()};
    if (!/^20\d\d-\d\d-\d\d$/.test(row.date) || !(row.available_mw > 0) || !(row.peak_mw > 0)) { show('msg-bad'); return; }
    try {
      readingStore.add(row);
      form.querySelectorAll('[name=avail],[name=peak]').forEach((i) => { i.value = ''; });
      show('msg-saved');
    } catch { show('msg-fail'); }
  });
});

// ---- replay state: which 5 minutes of which day the wall is showing
const SLOTS = 288, LIVE = [];
const state = {isle: 'all', plan: 'committed', layer: 'running', co: null, more: false, micro: 'running', moreMicro: false, moreOff: false, fuel: null, view: 'now', day: null, slot: 0, mode: 'clock', timer: null};
let cacheOf = null, cache = new Map();
function days() {
  const g = dash.data('rtd');
  if (g.status !== 'ok' || !g.data.length) return null;
  if (g.data !== cacheOf) {
    cacheOf = g.data; cache = d3.group(g.data, (r) => r.day);
    for (const v of cache.values()) v.sort((a, b) => a.slot - b.slot);
  }
  if (!cache.has(state.day)) state.day = [...cache.keys()].sort().at(-1);
  return cache;
}
// Philippine holidays run on a Sunday-like pattern. scripts/build_day_pattern.py uses the same list.
function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return Date.UTC(y, Math.floor(n / 31) - 1, n % 31 + 1); }
function dayType() {
  const iso = new Date().toLocaleDateString('en-CA', {timeZone: 'Asia/Manila'}), t = Date.parse(iso), d = new Date(t), y = d.getUTCFullYear(), e = easter(y);
  const heroes = new Date(Date.UTC(y, 7, 31)); heroes.setUTCDate(31 - (heroes.getUTCDay() + 6) % 7);
  const fixed = ['01-01', '04-09', '05-01', '06-12', '08-21', '11-01', '11-30', '12-08', '12-24', '12-25', '12-30', '12-31'];
  if (fixed.includes(iso.slice(5)) || [3, 2, 1].some((n) => t === e - n * 864e5) || t === heroes.getTime()) return ['sunday', 'holiday'];
  return d.getUTCDay() === 0 ? ['sunday', 'Sunday'] : d.getUTCDay() === 6 ? ['saturday', 'Saturday'] : ['weekday', 'weekday'];
}
const monthNow = () => Number(manila({month: 'numeric'}));
const patternKey = () => monthNow() + ' ' + dayType()[0];
let estOf = null, est = new Map();
function estRows() {
  const g = dash.data('estimate');
  if (g.status !== 'ok' || !g.data || !g.data.length) return null;
  if (g.data !== estOf) { estOf = g.data; est = d3.group(g.data, (r) => r.pattern); }
  return est.get(patternKey()) || null;
}
const isNow = () => state.view === 'now';
const dayRows = () => { if (isNow()) return estRows(); const d = days(); return d ? d.get(state.day) : null; };
const cur = () => { const r = dayRows(); return r ? r[state.slot] : null; };
const manila = (o) => new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Manila', ...o}).format(new Date());
const clockSlot = () => { const [h, m] = manila({hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).split(':').map(Number); return Math.floor((h * 60 + m) / 5); };
const hhmm = (s) => String(Math.floor(s / 12)).padStart(2, '0') + ':' + String((s % 12) * 5).padStart(2, '0');
const gw = (mw) => f1(mw / 1000), gw2 = (mw) => d3.format('.2f')(mw / 1000);
state.slot = clockSlot();

function live(name, get) {
  LIVE.push(name);
  dash.draw(name, (el) => { const r = cur(); el.textContent = r ? get(r) : '—'; });
}
const visNet = (r) => r.luz_to_vis + r.min_to_vis;
live('r-time', (r) => hhmm(r.slot));
const NAMES = {all: 'The whole grid', luz: 'Luzon', vis: 'Visayas', min: 'Mindanao'}, GRID = {all: 'System', luz: 'Luzon', vis: 'Visayas', min: 'Mindanao'};
const demand = (r) => state.isle === 'all' ? r.total : r[state.isle], byIsle = (r, k) => state.isle === 'all' ? r[k] : r[k + '_' + state.isle];
const short = (mw) => mw >= 9950 ? gw(mw) : gw2(mw);
[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach((n) => { LIVE.push('isle-' + n); dash.draw('isle-' + n, (el) => { el.textContent = n === 1 || n === 3 ? NAMES[state.isle] : state.isle === 'all' ? 'nationwide' : NAMES[state.isle]; }); });
function putIsle(name, src, get) {
  LIVE.push(name);
  dash.draw(name, (el) => { const g = dash.data(src), r = g.status === 'ok' && g.data ? g.data.find((x) => x.isle === state.isle) : null; el.textContent = r ? get(r) : '—'; });
}
live('r-total', (r) => short(demand(r)));
live('r-time2', (r) => hhmm(r.slot));
live('r-gen', (r) => isNow() ? '—' : short(byIsle(r, 'gen')));
live('r-cut', (r) => isNow() ? '—' : f0(byIsle(r, 'cut')));
live('r-visin', (r) => isNow() ? '—' : f0(Math.max(0, visNet(r))));
live('r-visout', (r) => isNow() ? '—' : f0(Math.max(0, -visNet(r))));
live('r-vispct', (r) => isNow() ? '—' : f1(100 * Math.max(0, visNet(r)) / r.vis) + '%');
live('chip-day', (r) => isNow() ? '—' : d3.utcFormat('%a %-d %b %Y')(d3.utcParse('%Y-%m-%d')(r.day)));
const span = (w) => { const p = d3.utcParse('%Y-%m-%d'), a = p(w[0].week_start), b = p(w[0].week_end); return d3.utcFormat('%-d')(a) + (a.getUTCMonth() === b.getUTCMonth() ? '' : d3.utcFormat(' %b')(a)) + ' to ' + d3.utcFormat('%-d %b %Y')(b); };
const range = (a, b, f) => a === b ? f(a) : f(a) + '–' + f(b);
const low = (w) => d3.sum(w.filter((d) => state.isle === 'all' || d.key === state.isle), (d) => d.supply_low);
put('n-supply', 'week', (w) => short(low(w)));
LIVE.push('n-supply');
LIVE.push('n-spare');
dash.draw('n-spare', (el) => { const w = dash.data('week'), r = isNow() ? cur() : null; el.textContent = w.status === 'ok' && w.data.length && r ? minus(short(low(w.data) - demand(r))) : '—'; });
put('n-week', 'week', span);
put('w-title', 'week', span);
put('w-alerts', 'week', (w) => w[0].alerts.toLowerCase());
dash.draw('n-type', (el) => { el.textContent = manila({month: 'long'}) + ' ' + dayType()[1] + 's'; });
put('n-years', 'fit_year', (d) => d[0].years);
put('p-n', 'projects', (d) => f0(d[0].projects));
put('p-mw', 'projects', (d) => f0(Math.round(d[0].mw)));
put('t-err', 'fit_year', (d) => f1(d[0].avg_error_pct) + '%');
put('t-year', 'fit_year', (d) => String(d[0].test_year));
put('last-check', 'lastcheck', (d) => { const t = Date.parse(d[0].checked_at); return isFinite(t) ? new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Manila', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).format(new Date(t)) : null; });
dash.draw('week-rows', (tb) => {
  const g = dash.data('week');
  tb.replaceChildren(...(g.status === 'ok' ? g.data : []).map((r) => {
    const tr = document.createElement('tr'); tr.dataset.key = r.grid;
    cell(tr, r.grid); cell(tr, range(r.supply_low, r.supply_high, f0)); cell(tr, range(r.demand_low, r.demand_high, f0));
    return tr;
  }));
});
dash.draw('fact-rows', (tb) => {
  const g = dash.data('gridfacts');
  tb.replaceChildren(...(g.status === 'ok' ? g.data : []).map((r) => {
    const tr = document.createElement('tr'); tr.dataset.key = r.grid;
    cell(tr, r.grid); cell(tr, f0(r.installed_mw)); cell(tr, f0(r.dependable_mw)); cell(tr, f0(r.peak_mw));
    return tr;
  }));
});
put('r-price', 'iemop', (d) => f2(d.find((x) => x.grid === GRID[state.isle]).price_php_kwh));
LIVE.push('r-price');
put('lk-luz', 'links', (d) => f0(d.find((x) => x.link === 'luz_to_vis').max_mw));
putIsle('gs-km', 'isle_grid', (r) => f0(r.line_ckm));
putIsle('gs-n', 'isle_grid', (r) => f0(r.substations));
putIsle('gs-mva', 'isle_grid', (r) => f1(r.gva));
putIsle('pl-now', 'planned_totals', (r) => f1(r.running_gw));
putIsle('pl-com', 'planned_totals', (r) => f1(r.committed_gw));
putIsle('pl-ind', 'planned_totals', (r) => f1(r.indicative_gw));
putIsle('pl-re', 'planned_totals', (r) => f0(r[state.plan + '_re_pct']) + '%');
putIsle('off-mw', 'offgrid_isle', (r) => f0(r.installed_mw));
putIsle('off-dep', 'offgrid_isle', (r) => f0(r.dependable_mw));
putIsle('off-n', 'offgrid_isle', (r) => f0(r.running));
putIsle('m-twh', 'isle_mix', (r) => f1(r.total_twh));
putIsle('m-coal', 'isle_mix', (r) => f1(r.coal_oil_pct) + '%');
putIsle('m-gas', 'isle_mix', (r) => f1(r.gas_pct) + '%');
putIsle('m-re', 'isle_mix', (r) => f1(r.renewables_pct) + '%');

function each(sel, fn) { document.querySelectorAll(sel).forEach(fn); }
function controls() {
  const r = isNow() ? null : cur(), out = r && visNet(r) < 0;
  each('[data-view]', (p) => { p.hidden = p.getAttribute('data-view') !== state.view; });
  const visOn = state.isle === 'all' || state.isle === 'vis';
  each('[data-say=in]', (p) => { p.hidden = isNow() || !visOn || !!out; });
  each('[data-say=out]', (p) => { p.hidden = isNow() || !visOn || !out; });
  each('[data-isle]', (p) => { p.hidden = !p.getAttribute('data-isle').split(' ').includes(state.isle); });
  each('[data-isle-pick]', (b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-isle-pick') === state.isle)));
  each('[data-plan]', (b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-plan') === state.plan)));
  each('[data-micro]', (b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-micro') === state.micro)));
  each('#more-off .more', (x) => { x.hidden = state.moreOff; });
  each('#more-off .less', (x) => { x.hidden = !state.moreOff; });
  each('#more-off', (x) => { x.hidden = ['vis', 'min'].includes(state.isle); });
  each('#more-micro .more', (x) => { x.hidden = state.moreMicro; });
  each('#more-micro .less', (x) => { x.hidden = !state.moreMicro; });
  each('[data-layer]', (b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-layer') === state.layer)));
  each('[data-layer-note]', (p) => { p.hidden = p.getAttribute('data-layer-note') !== state.layer; });
  each('#only', (p) => { p.hidden = !state.co && !state.fuel; });
  each('#more-sites .more', (x) => { x.hidden = state.more; });
  each('#more-sites .less', (x) => { x.hidden = !state.more; });
  each('[data-plan-note]', (p) => { p.hidden = p.getAttribute('data-plan-note') !== state.plan; });
  each('#view-now', (b) => b.setAttribute('aria-pressed', String(isNow())));
  each('#view-replay', (b) => b.setAttribute('aria-pressed', String(!isNow())));
  each('#slot', (i) => { i.value = state.slot; i.setAttribute('aria-valuetext', hhmm(state.slot)); });
  each('#sync', (b) => b.setAttribute('aria-pressed', String(state.mode === 'clock')));
  each('#play', (b) => b.setAttribute('aria-pressed', String(state.mode === 'play')));
  each('#play .on', (s) => { s.hidden = state.mode === 'play'; });
  each('#play .off', (s) => { s.hidden = state.mode !== 'play'; });
}
function go() { controls(); LIVE.forEach((n) => dash.draw(n)); }
function stop() { clearInterval(state.timer); state.timer = null; }
each('#slot', (i) => i.addEventListener('input', () => { stop(); state.mode = 'hold'; state.slot = Number(i.value); go(); }));
each('#sync', (b) => b.addEventListener('click', () => { stop(); state.mode = 'clock'; state.slot = clockSlot(); go(); }));
each('#play', (b) => b.addEventListener('click', () => {
  if (state.mode === 'play') { stop(); state.mode = 'hold'; go(); return; }
  state.mode = 'play'; if (state.slot >= SLOTS - 1) state.slot = 0;
  stop();
  state.timer = setInterval(() => {
    if (state.slot >= SLOTS - 1) { stop(); state.mode = 'hold'; } else state.slot += 1;
    go();
  }, 90);
  go();
}));
function view(v) { stop(); state.view = v; state.mode = 'clock'; state.slot = clockSlot(); go(); }
each('#view-now', (b) => b.addEventListener('click', () => view('now')));
each('#view-replay', (b) => b.addEventListener('click', () => view('replay')));
each('[data-isle-pick]', (b) => b.addEventListener('click', () => { state.isle = b.getAttribute('data-isle-pick'); go(); }));
each('[data-plan]', (b) => b.addEventListener('click', () => { state.plan = b.getAttribute('data-plan'); state.more = false; controls(); ['plan-rows', 'pl-re', 'site-rows', 'site-count'].forEach((n) => dash.draw(n)); }));
const SHOW = ['map', 'only-name', 'energy', 'site-rows', 'site-count', 'own-rows', 'off-rows', 'micro-rows', 'micro-count'], refilter = () => { controls(); SHOW.forEach((n) => dash.draw(n)); };
const toMap = () => document.getElementById('map').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
each('[data-micro]', (b) => b.addEventListener('click', () => { state.micro = b.getAttribute('data-micro'); state.moreMicro = false; refilter(); }));
each('#more-micro', (b) => b.addEventListener('click', () => { state.moreMicro = !state.moreMicro; refilter(); }));
each('#more-off', (b) => b.addEventListener('click', () => { state.moreOff = !state.moreOff; refilter(); }));
each('#map-off', (b) => b.addEventListener('click', () => { state.layer = 'offgrid'; refilter(); toMap(); }));
each('[data-layer]', (b) => b.addEventListener('click', () => { state.layer = b.getAttribute('data-layer'); refilter(); }));
each('#only-clear', (b) => b.addEventListener('click', () => { state.co = null; state.fuel = null; refilter(); }));
each('#more-sites', (b) => b.addEventListener('click', () => { state.more = !state.more; refilter(); }));
each('#map-sites', (b) => b.addEventListener('click', () => { state.layer = state.plan; refilter(); toMap(); }));
dash.onData(controls);

dash.draw('clock', {
  mount(el) {
    const tick = () => {
      el.textContent = manila({hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'});
      if (state.mode === 'clock' && clockSlot() !== state.slot) { state.slot = clockSlot(); go(); }
    };
    tick();
    return {tick, id: setInterval(tick, 1000)};
  },
  update(el, made) { made.tick(); },
  unmount(el, made) { clearInterval(made.id); }
});
dash.draw('clock-date', (el) => { el.textContent = manila({weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'}).replace(',', ''); });

dash.draw('dayselect', (sel) => {
  const d = days();
  sel.replaceChildren(...(d ? [...d.keys()].sort().reverse() : []).map((k) => new Option(d3.utcFormat('%a %-d %b %Y')(d3.utcParse('%Y-%m-%d')(k)), k)));
  if (d) sel.value = state.day;
  sel.onchange = () => { state.day = sel.value; dash.draw('daychart'); go(); };
});

// ---- the map
// ---- energy types: each has its own shape as well as its own color
const box = (c, z) => { const h = Math.sqrt(z / 1.8), w = h * 1.8; c.rect(-w / 2, -h / 2, w, h); };
const down = (c, z) => { const y = -Math.sqrt(z / (Math.sqrt(3) * 3)); c.moveTo(0, -y * 2); c.lineTo(-Math.sqrt(3) * y, y); c.lineTo(Math.sqrt(3) * y, y); c.closePath(); };
const TYPES = {
  'Coal': ['#e07b39', d3.symbolSquare], 'Natural gas': ['#8f7ff0', d3.symbolTriangle], 'Oil': ['#d6455d', {draw: down}],
  'Hydro': ['#4a93e6', d3.symbolCircle], 'Geothermal': ['#e0679f', d3.symbolDiamond], 'Solar': ['#eab308', d3.symbolStar],
  'Wind': ['#34c0b0', d3.symbolWye], 'Biomass': ['#8aa83a', d3.symbolCross], 'Storage': ['#e6ecee', {draw: box}]
};
const typeColor = (f) => (TYPES[f] || ['#e6ecee'])[0], typeShape = (f, size) => d3.symbol((TYPES[f] || [0, d3.symbolCircle])[1], size)();

LIVE.push('energy');
dash.draw('energy', {
  mount: () => ({}),
  update(el) {
    const g = dash.data('isle_cap'), rows = g.status === 'ok' ? g.data.filter((r) => r.isle === state.isle) : [], max = d3.max(rows, (r) => r.mw) || 1;
    if (g.status === 'error') { el.textContent = 'This list’s data didn’t load.'; return; }
    d3.select(el).selectAll('button').data(rows, (r) => r.fuel).join((enter) => {
      const b = enter.append('button').attr('type', 'button').on('click', (e, r) => { state.fuel = state.fuel === r.fuel ? null : r.fuel; refilter(); });
      b.append('svg').attr('width', 20).attr('height', 20).attr('viewBox', '-10 -10 20 20').attr('aria-hidden', 'true').append('path').attr('d', (r) => typeShape(r.fuel, 130)).style('fill', (r) => typeColor(r.fuel));
      b.append('span').text((r) => r.fuel);
      b.append('span').append('span').attr('class', 'bar').style('display', 'block').style('background', (r) => typeColor(r.fuel));
      const n = b.append('span').attr('class', 'num'); n.append('b'); n.append('small');
      return b;
    }).attr('aria-pressed', (r) => String(state.fuel === r.fuel)).each(function (r) {
      const b = d3.select(this);
      b.select('.bar').style('width', r.mw ? Math.max(1.5, 100 * r.mw / max) + '%' : '0');
      b.select('.num b').text(f0(r.mw));
      b.select('.num small').text(r.share_pct == null ? '' : f1(r.share_pct) + '%');
    });
  }
});

LIVE.push('plan-rows');
dash.draw('plan-rows', (tb) => {
  const g = dash.data('planned_types'), rows = g.status === 'ok' ? g.data.filter((r) => r.status === state.plan) : [], COLS = ['luz', 'vis', 'min', 'all'];
  const types = rows.filter((r) => r.fuel !== 'Storage'), max = d3.max(rows, (r) => Math.max(r.luz, r.vis, r.min)) || 1;
  const line = (r, kind) => {
    const tr = document.createElement('tr'); tr.dataset.key = r.fuel; if (kind === 'total') tr.className = 'tot';
    const th = cell(tr, '');
    if (kind !== 'total') d3.select(th).append('svg').attr('width', 18).attr('height', 18).attr('viewBox', '-10 -10 20 20').attr('aria-hidden', 'true').append('path').attr('d', typeShape(r.fuel, 120)).style('fill', typeColor(r.fuel));
    th.append(r.fuel);
    COLS.forEach((k) => {
      const td = cell(tr, f0(r[k]), [k === 'all' ? 'wide' : '', k !== 'all' && state.isle !== 'all' ? (k === state.isle ? 'on' : 'dim') : ''].join(' ').trim());
      if (kind !== 'total' && k !== 'all') { const b = document.createElement('span'); b.className = 'pb'; b.style.background = typeColor(r.fuel); b.style.width = r[k] ? Math.max(2, 100 * r[k] / max) + '%' : '0'; td.append(b); }
    });
    return tr;
  };
  if (!rows.length) { tb.replaceChildren(); return; }
  const total = {fuel: 'Total'}; COLS.forEach((k) => { total[k] = d3.sum(types, (r) => r[k]); });
  tb.replaceChildren(...types.map((r) => line(r)), line(total, 'total'), ...rows.filter((r) => r.fuel === 'Storage').map((r) => line(r)));
});

dash.draw('only-name', (el) => { el.textContent = [state.co, state.fuel && state.fuel.toLowerCase()].filter(Boolean).join(', ') || '—'; });
LIVE.push('site-count', 'site-rows', 'own-rows', 'infra-rows');
const siteRows = () => { const g = dash.data('sites'); return g.status === 'ok' ? g.data.filter((r) => r.status === state.plan && (state.isle === 'all' || r.grid === state.isle) && shown(r)).sort((a, b) => b.mw - a.mw) : []; };
dash.draw('site-count', (el) => { const r = siteRows(); el.textContent = f0(r.length) + ' ' + state.plan + ' sites, ' + f1(d3.sum(r, (d) => d.mw) / 1000) + ' GW'; });
const mark = (f) => d3.create('svg').attr('width', 18).attr('height', 18).attr('viewBox', '-10 -10 20 20').attr('role', 'img').attr('aria-label', f).call((v) => v.append('path').attr('d', typeShape(f, 120)).style('fill', typeColor(f))).node();
dash.draw('site-rows', (tb) => {
  tb.replaceChildren(...siteRows().slice(0, state.more ? 400 : 8).map((r) => {
    const tr = document.createElement('tr'); tr.dataset.key = r.id;
    const box = document.createElement('div'), d = document.createElement('span'), s = document.createElement('small'), p = document.createElement('small');
    s.textContent = r.company; p.textContent = r.place + ' · ' + r.year; d.append(r.name, s, p); box.append(mark(r.fuel), d); cell(tr, '').append(box);
    cell(tr, f0(r.mw));
    return tr;
  }));
});
LIVE.push('off-rows', 'micro-rows', 'micro-count');
const mwText = (v) => v < 20 ? d3.format('.1~f')(v) : f0(v), kwText = (v) => v == null ? 'not stated' : v < 100 ? d3.format('.1~f')(v) : f0(v);
const lines3 = (tr, fuel, name, small) => {
  const box = document.createElement('div'), d = document.createElement('span'); d.append(name);
  small.filter(Boolean).forEach((t) => { const s = document.createElement('small'); s.textContent = t; d.append(s); });
  box.append(mark(fuel), d); cell(tr, '').append(box);
};
dash.draw('off-rows', (tb) => {
  const g = dash.data('offgrid_list'), rows = g.status === 'ok' ? g.data.filter((r) => state.isle === 'all' || r.grid === state.isle) : [];
  tb.replaceChildren(...rows.slice(0, state.moreOff ? 400 : 6).map((r) => {
    const tr = document.createElement('tr'); tr.dataset.key = r.island;
    lines3(tr, r.fuel, r.island, [r.plants.map((p) => p.name + ' (' + mwText(p.mw) + ')').join(', '), r.companies, r.note]); cell(tr, mwText(r.mw));
    return tr;
  }));
});
const microRows = () => { const g = dash.data('microgrids'); return g.status === 'ok' ? g.data.filter((r) => (r.status === 'running') === (state.micro === 'running') && (state.isle === 'all' || r.grid === state.isle)).sort((a, b) => (b.kw || 0) - (a.kw || 0)) : []; };
dash.draw('micro-count', (el) => { const r = microRows(), h = d3.sum(r, (d) => d.homes); el.textContent = f0(r.length) + (state.micro === 'running' ? ' running' : ' being built or awarded') + (h ? ', for at least ' + f0(h) + ' homes' : ''); });
dash.draw('micro-rows', (tb) => {
  tb.replaceChildren(...microRows().slice(0, state.moreMicro ? 400 : 6).map((r) => {
    const tr = document.createElement('tr'); tr.dataset.key = r.id;
    lines3(tr, r.fuel, r.name, [r.place + ' · ' + r.company, [r.tech, r.battery_kwh ? 'battery ' + f0(r.battery_kwh) + ' kWh' : '', r.homes ? f0(r.homes) + ' homes' : '', {building: 'being built', awarded: 'awarded'}[r.status]].filter(Boolean).join(' · ')]);
    cell(tr, kwText(r.kw));
    return tr;
  }));
});
dash.draw('own-rows', (tb) => {
  const g = dash.data('owners'), rows = g.status === 'ok' ? g.data.filter((r) => r.isle === state.isle && r.running + r.committed + r.indicative > 0).sort((a, b) => b.running - a.running || b.committed - a.committed || b.indicative - a.indicative) : [];
  tb.replaceChildren(...rows.map((r) => {
    const tr = document.createElement('tr'); tr.dataset.key = r.group;
    const b = document.createElement('button'); b.type = 'button'; b.textContent = r.group; b.setAttribute('aria-pressed', String(state.co === r.group));
    b.addEventListener('click', () => { state.co = state.co === r.group ? null : r.group; if (state.co && !r[state.layer]) state.layer = ['running', 'committed', 'indicative'].find((k) => r[k]); refilter(); if (state.co) toMap(); });
    cell(tr, '').append(b); ['running', 'committed', 'indicative'].forEach((k) => cell(tr, r[k] ? f0(r[k]) : '0'));
    return tr;
  }));
});
dash.draw('infra-rows', (ul) => {
  const g = dash.data('infra');
  ul.replaceChildren(...(g.status === 'ok' ? g.data : []).filter((r) => state.isle === 'all' || r.grids.split(' ').includes(state.isle)).map((r) => {
    const li = document.createElement('li'), b = document.createElement('b'), k = document.createElement('span'), s = document.createElement('small');
    b.textContent = r.name; k.textContent = r.kind; s.textContent = [r.company, r.place].join(' · ') + (r.note ? '. ' + r.note : ''); li.append(b, k, s); return li;
  }));
});

LIVE.push('cable-rows');
dash.draw('cable-rows', (tb) => {
  const g = dash.data('cables');
  tb.replaceChildren(...(g.status === 'ok' ? g.data : []).filter((r) => state.isle === 'all' || r.grids.split(' ').includes(state.isle)).map((r) => {
    const tr = document.createElement('tr'); tr.dataset.key = r.cable;
    const td = cell(tr, r.cable), s = document.createElement('small'); s.textContent = r.landing + (r.sea_km ? ', ' + r.sea_km + ' km under the sea' : ''); td.append(s);
    cell(tr, f0(r.mw)); cell(tr, r.kv);
    return tr;
  }));
});

// ---- the map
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
    if (m.val) m.val.text((d) => row ? gw2(row[d.k]) + ' GW' : '—');
    const flow = (c) => !now && row && c.flow ? row[c.flow] : null;
    m.cb.select('.sea').attr('class', (c) => 'sea' + (flow(c) ? ' wl-flow' + (flow(c) < 0 ? ' rev' : '') : ''));
    m.lab.text((c) => { const v = flow(c); return v == null ? f0(c.mw) + ' MW' : v === 0 ? 'no flow' : f0(Math.abs(v)) + ' MW to ' + c.cable.split(' to ')[v > 0 ? 1 : 0]; });
  }
});

// ---- demand through the day, with a playhead
LIVE.push('daychart');
dash.draw('daychart', {
  mount: () => ({k: null}),
  update(el, made) {
    const rows = dayRows();
    if (!rows) { el.replaceChildren(); el.textContent = dash.data(isNow() ? 'estimate' : 'rtd').status === 'error' ? 'This chart’s data didn’t load.' : '—'; made.k = null; return; }
    const W = el.clientWidth, H = 170, m = {t: 24, r: 8, b: 20, l: 8}, src = isNow() ? estOf : cacheOf, key = state.isle + state.view + (isNow() ? patternKey() : state.day) + W;
    if (made.k !== key || made.src !== src) {
      el.replaceChildren();
      const x = d3.scaleLinear([0, SLOTS - 1], [m.l, W - m.r]), y = d3.scaleLinear([0, d3.max(rows, demand) * 1.18], [H - m.b, m.t]);
      const svg = svgIn(el, W, H, (isNow() ? 'Estimated demand in GW through today' : 'Demand in GW through ' + state.day)), hi = d3.greatest(rows, demand), lo = d3.least(rows, demand);
      svg.append('path').attr('d', d3.area().x((d) => x(d.slot)).y0(y(0)).y1((d) => y(demand(d)))(rows)).style('fill', 'var(--flow)').style('fill-opacity', .14);
      svg.append('path').attr('d', d3.line().x((d) => x(d.slot)).y((d) => y(demand(d)))(rows)).style('fill', 'none').style('stroke', 'var(--flow)').style('stroke-width', 2).style('stroke-dasharray', isNow() ? '5 4' : null);
      svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(0)).attr('y2', y(0)).style('stroke', 'var(--ui-chart-reference)');
      [0, 6, 12, 18, 24].forEach((h) => svg.append('text').attr('x', x(Math.min(SLOTS - 1, h * 12))).attr('y', H - 4).attr('text-anchor', h === 0 ? 'start' : h === 24 ? 'end' : 'middle').text(String(h).padStart(2, '0') + ':00'));
      const clamp = (v) => Math.max(70, Math.min(W - 70, v));
      svg.append('text').attr('class', 'val').attr('x', clamp(x(hi.slot))).attr('y', y(demand(hi)) - 8).attr('text-anchor', 'middle').text('High ' + short(demand(hi)) + ' GW, ' + hhmm(hi.slot));
      svg.append('text').attr('class', 'val').attr('x', clamp(x(lo.slot))).attr('y', y(demand(lo)) + 20).attr('text-anchor', 'middle').text('Low ' + short(demand(lo)) + ' GW, ' + hhmm(lo.slot));
      const line = svg.append('line').attr('y1', m.t - 6).attr('y2', y(0)).style('stroke', 'var(--color-fg)').style('stroke-width', 1.2);
      const dot = svg.append('circle').attr('r', 5).style('fill', 'var(--color-fg)').style('stroke', 'var(--color-panel)').style('stroke-width', 2);
      svg.selectAll('text.val').raise();
      const pick = (e) => { stop(); state.mode = 'hold'; state.slot = Math.max(0, Math.min(SLOTS - 1, Math.round(x.invert(d3.pointer(e, svg.node())[0])))); go(); };
      svg.append('rect').attr('width', W).attr('height', H).attr('fill', 'transparent').style('cursor', 'pointer').on('pointerdown', pick).on('pointermove', (e) => { if (e.buttons) pick(e); });
      svg.style('touch-action', 'pan-y');
      Object.assign(made, {k: key, src, x, y, line, dot, rows});
    }
    const r = made.rows[state.slot], px = made.x(state.slot);
    made.line.attr('x1', px).attr('x2', px).attr('y1', made.y(demand(r))); made.dot.attr('cx', px).attr('cy', made.y(demand(r)));
  }
});

LIVE.push('gridbars');
dash.draw('gridbars', (el) => {
  const r = cur(); el.replaceChildren(); if (!r) { el.textContent = '—'; return; }
  const max = d3.max(dayRows(), (d) => d.luz);
  hbars(el, [['Luzon', 'luz'], ['Visayas', 'vis'], ['Mindanao', 'min']].map(([n, k]) => ({n, mw: r[k], gen: r['gen_' + k], cut: r['cut_' + k]})),
    {max, valueWidth: 78, name: (d) => d.n, value: (d) => d.mw, color: 'var(--flow)', text: (d) => gw2(d.mw) + ' GW', aria: 'Demand by grid in MW: Luzon ' + f0(r.luz) + ', Visayas ' + f0(r.vis) + ', Mindanao ' + f0(r.min),
      tip: (d) => isNow() ? [[null, 'Estimated demand', f0(d.mw) + ' MW']] : [[null, 'Demand', f0(d.mw) + ' MW'], [null, 'Own generation', f0(d.gen) + ' MW'], [null, 'Left unserved', f0(d.cut) + ' MW']]});
});

dash.draw('alertbars', (el) => {
  const rows = frame(el, 'alerts'); if (!rows) return;
  hbars(el, rows, {max: d3.max(rows, (d) => d.count), valueWidth: 44, name: (d) => d.alert + ' alerts', value: (d) => d.count,
    color: (d) => d.alert === 'Red' ? '#dc3c3d' : '#fbb315', text: (d) => f0(d.count), aria: rows.map((d) => d.alert + ' alerts ' + d.count).join(', '), tip: (d) => [[null, 'Alerts', f0(d.count)]]});
});

LIVE.push('mixbar');
dash.draw('mixbar', (el) => {
  const g = dash.data('isle_mix'), r = g.status === 'ok' ? g.data.find((x) => x.isle === state.isle) : null;
  el.replaceChildren(...(r ? ['coal_oil_pct', 'gas_pct', 'renewables_pct'] : []).filter((k) => r[k] > 0).map((k) => {
    const d = document.createElement('div'); d.style.width = r[k] + '%'; d.style.background = FUEL[['coal_oil_pct', 'gas_pct', 'renewables_pct'].indexOf(k)]; return d;
  }));
});
