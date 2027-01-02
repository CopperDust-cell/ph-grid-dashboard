/* Plant availability: units that NGCP or DOE named in public notices, with the date of the last report.
   Needs app.js, explore.js and, for its map, hazard.js. explore.js reads avail.note(plant); chat.js reads avail.list(), .find(words) and .line(row). Nothing here is live status. */
const avail = (() => {
const $ = (id) => document.getElementById(id), rows = (id) => { const g = dash.data(id); return g.status === 'ok' && g.data ? g.data : []; };
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const link = (url, text) => { const a = make('a', '', text); a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; };
const day = (d) => d3.utcFormat('%-d %b %Y')(new Date(d)), manila = () => new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date());
const ago = (d) => { const n = Math.round((Date.parse(manila()) - Date.parse(d)) / 864e5); return n < 1 ? 'today' : n === 1 ? '1 day ago' : f0(n) + ' days ago'; };

// ---- the four states, in the order shown: name, what engineers call it, color, shape
const STATE = {
  reduced: ['Reduced output', 'derated', '#ffcf4a', 'M0-6A6 6 0 0 0 0 6Z M0-6A6 6 0 0 1 0 6'],
  planned: ['Planned maintenance', 'planned outage', '#7fb4ff', 'M-5-5H5V5H-5Z'],
  forced: ['Unplanned outage', 'forced outage', '#ff8a80', 'M0-6.5 6.5 5.5H-6.5Z'],
  back: ['Back in service', '', '#5fd6a2', 'M0-6A6 6 0 1 1 0 6 6 6 0 1 1 0-6Z']
};
const list = () => rows('availability').filter((r) => state.isle === 'all' || r.grid === state.isle).sort((a, b) => d3.descending(a.reported, b.reported));
const late = (r) => r.due ? ' ' + r.said_by + ' expected it back on ' + day(r.due) + '.' + (r.due < manila() ? ' No newer report was found.' : '') : '';
const line = (r) => r.name + ': ' + STATE[r.state][0].toLowerCase() + ', reported ' + day(r.reported);
const note = (plant) => { const a = rows('availability').filter((r) => r.plant === plant); return a.length ? 'Not live. ' + a.map((r) => (r.unit ? r.unit + ': ' : '') + STATE[r.state][0].toLowerCase() + ', reported ' + day(r.reported)).map((t) => t[0].toUpperCase() + t.slice(1)).join('. ') + '.' : ''; };
const find = (q) => rows('availability').filter((r) => r.words.split('|').some((w) => (' ' + q + ' ').includes(' ' + w + ' ')));
const shape = (v, s) => { v.append('path').attr('d', STATE[s][3]).style('fill', s === 'reduced' ? 'var(--n06242c)' : STATE[s][2]).attr('stroke', STATE[s][2]).attr('stroke-width', 1.5); if (s === 'reduced') v.append('path').attr('d', 'M0-6A6 6 0 0 0 0 6Z').attr('fill', STATE[s][2]); return v; };
const icon = (s) => shape(d3.create('svg').attr('viewBox', '-8 -8 16 16').attr('width', 16).attr('height', 16).attr('aria-hidden', 'true'), s).node();

// ---- the section
const box = $('availability'), warn = make('div', 'tantiya'), head = make('h2', '', 'Not live'), fil = make('span', 'fil', 'Hindi ito live');
fil.lang = 'fil'; head.append(fil);
warn.append(head, make('p', '', 'NGCP or DOE named these units in public notices. The date shows when. A unit may be back, or out again, since then.'), make('p', '', 'No public list was found of every plant’s daily status, or of the plants held in reserve.'));
const checked = make('p', 'av-checked', 'Checked every morning for new reports. Last check: '), when_ = make('b', '', '—'); when_.dataset.draw = 'last-check'; when_.dataset.source = 'lastcheck'; checked.append(when_, '. If nothing new is published, the dates below stay the same.'); warn.append(checked);
const title = make('h3', 'pg-h2'); title.dataset.draw = 'av-title';
const where = make('div', 'av-where'), mapBox = make('div', 'av-map'), key = make('ul', 'av-key'), read = make('div', 'av-read'); let seen = null;
mapBox.dataset.draw = 'av-map'; mapBox.dataset.source = 'availability'; key.dataset.draw = 'av-key'; read.dataset.draw = 'av-read'; read.setAttribute('role', 'status'); where.append(mapBox, key, read);
const both = make('div', 'av-both'), units = make('div', 'av'); units.dataset.draw = 'av-rows'; units.dataset.source = 'availability';
const plan = make('p', 'pg-sub', 'For maintenance dates ahead, see the '); plan.append(link('https://www.wesm.ph/library/downloads/view-download/documents/grid-operating-and-maintenance-program/doe-approved-grid-operating-and-maintenance-program', 'DOE-approved maintenance program'), ', a PDF last revised on 25 November 2026.');
const total = make('div', 'av-total'); total.dataset.draw = 'av-total';
const chart = make('div', 'pg-chart'); chart.dataset.draw = 'av-chart'; chart.dataset.source = 'outage_totals'; chart.style.minHeight = '330px';
const more = make('details', 'wl-how'), table = make('table', 'pg-tbl'), body = make('tbody'); body.dataset.draw = 'av-days'; table.dataset.source = 'outage_totals'; table.dataset.rowKey = 'date';
const heads = make('tr'); [['date', 'Date and report'], ['forced', 'Plants out'], ['derated', 'Reduced'], ['mw', 'MW']].forEach(([f, t]) => { const th = make('th', '', t); th.dataset.field = f; heads.append(th); });
const thead = make('thead'); thead.append(heads); table.append(thead, body); more.append(make('summary', '', 'See the counts for each day'), table, make('p', 'wl-cap', 'A dash means the report didn’t give that count.'));
total.append(make('h3', 'pg-h2', 'Visayas: power NGCP called unavailable on alert days'), make('p', 'pg-sub', 'In MW, from plants out or on reduced output. Only alert days with a total in a news report are here, so many are missing. The chart shows up to 20, the newest last.'), chart, more);
both.append(where, units); box.append(warn, title, both, plan, total, make('p', 'wl-cap', 'From NGCP advisories and DOE briefings, as reported on the linked pages. Only facts are used. The news reports aren’t openly licensed.'));

const draw = (name, fn) => { LIVE.push(name); dash.draw(name, fn); };
draw('g7', (el) => { const a = list(); el.textContent = a.length ? f0(a.length) + (a.length === 1 ? ' unit' : ' units') + ' named by NGCP or DOE since October 2026. Newest report: ' + day(a[0].reported) + '.' : ''; });
draw('av-title', (el) => { el.textContent = 'Last public report for each unit, ' + (state.isle === 'all' ? 'nationwide' : NAMES[state.isle]); });
draw('av-rows', (el) => {
  const a = list(); el.replaceChildren(...Object.keys(STATE).flatMap((s) => {
    const of = a.filter((r) => r.state === s); if (!of.length) return [];
    const h = make('h4', 'av-state'), ul = make('ul'); h.append(icon(s), STATE[s][0]); if (STATE[s][1]) h.append(make('small', '', STATE[s][1]));
    of.forEach((r) => {
      const li = make('li'), at = rows('stations').find((x) => x.name === r.plant), name = make(at ? 'button' : 'b', 'av-name', r.name); li.dataset.key = r.id;
      if (at) { name.type = 'button'; name.title = 'See it on the map'; name.addEventListener('click', () => explore.show(at)); }
      const when = make('p', 'av-when', 'Reported ' + day(r.reported) + ', ' + ago(r.reported)), what = make('p', '', r.detail + late(r)), from = make('p', 'av-from'); from.append(link(r.url, r.said_by + ', reported by ' + r.source.replace(/^(?=Philippine)/, 'the ')));
      if (r.said_by === r.source) from.replaceChildren(link(r.url, r.source));
      li.append(name, when, what, from); ul.append(li);
    });
    return [h, ul];
  }));
});

// ---- the map: one mark for each unit in its last reported state, moved apart where they would overlap
const plantOf = (r) => rows('stations').find((x) => x.name === r.plant), site = (r) => r.name.replace(/,? Unit .*$/, '');
function choose(id) { seen = id; mapBox.querySelectorAll('.av-mark').forEach((g) => { const on = g.__data__.r.id === id; g.classList.toggle('on', on); g.setAttribute('aria-pressed', String(on)); }); dash.draw('av-read'); }
draw('av-map', (el) => {
  const a = list().map((r) => ({r, at: plantOf(r)})).filter((d) => d.at); where.hidden = !a.length || typeof hazard === 'undefined' || !el.clientWidth; if (where.hidden) { el.replaceChildren(); return; }
  const span = (k, lo, hi, least) => { const v = a.map((d) => d.at[k]), mid = (d3.min(v) + d3.max(v)) / 2, half = Math.max(least, (d3.max(v) - d3.min(v)) / 2 + .9); return [Math.max(lo, mid - half), Math.min(hi, mid + half)]; }, x = span('lon', 116.4, 127.6, 1.9).map((v, i) => v + i * .6), y = span('lat', 4.5, 21.1, 1.9);
  const m = hazard.base(el, [[x[0], y[0]], [x[1], y[1]]], {most: 560, aria: 'Map of the units below, each marked with its last reported state'}); m.svg.attr('role', 'group');
  const named = new Set(a.map((d) => d.r.plant)), inside = ([u, v]) => u > 0 && v > 0 && u < m.W && v < m.H;
  m.svg.append('g').selectAll('circle').data(rows('stations').filter((s) => !named.has(s.name)).map((s) => m.p([s.lon, s.lat])).filter(inside)).join('circle').attr('cx', (q) => q[0].toFixed(1)).attr('cy', (q) => q[1].toFixed(1)).attr('r', 2.2).attr('class', 'av-dot');
  a.forEach((d, i) => { [d.hx, d.hy] = m.p([d.at.lon, d.at.lat]); d.x = d.hx + (i % 2 ? 4 : -4); d.y = d.hy; });
  d3.forceSimulation(a).force('x', d3.forceX((d) => d.hx).strength(.25)).force('y', d3.forceY((d) => d.hy).strength(.25)).force('apart', d3.forceCollide(12.5).iterations(4)).stop().tick(200);
  a.forEach((d) => { d.x = Math.max(12, Math.min(m.W - 12, d.x)); d.y = Math.max(12, Math.min(m.H - 12, d.y)); });
  m.svg.append('path').attr('d', a.filter((d) => Math.hypot(d.x - d.hx, d.y - d.hy) > 9).map((d) => `M${d.hx.toFixed(1)},${d.hy.toFixed(1)}L${d.x.toFixed(1)},${d.y.toFixed(1)}`).join('')).attr('class', 'av-lead');
  const g = m.svg.append('g').selectAll('g').data(a).join('g').attr('class', 'av-mark').attr('transform', (d) => `translate(${d.x.toFixed(1)},${d.y.toFixed(1)})`).attr('role', 'button').attr('tabindex', 0).attr('aria-label', (d) => line(d.r)).on('click', (e, d) => choose(d.r.id)).on('keydown', (e, d) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(d.r.id); } });
  g.append('circle').attr('r', 12).attr('class', 'av-hit'); g.each(function (d) { shape(d3.select(this).append('g').attr('transform', 'scale(1.25)'), d.r.state); });
  const taken = a.map((d) => [d.x - 10, d.y - 10, d.x + 10, d.y + 10]), free = (b) => b[0] > 2 && b[1] > 2 && b[2] < m.W - 2 && b[3] < m.H - 2 && !taken.some((t) => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]);
  d3.groups(a, (d) => site(d.r)).forEach(([name, of]) => { // each plant's name goes wherever there is room, or is left to the tap
    const t = m.svg.append('text').attr('class', 'av-label').text(name), w = t.node().getComputedTextLength() + 2, l = d3.min(of, (d) => d.x), r = d3.max(of, (d) => d.x), top = d3.min(of, (d) => d.y), low = d3.max(of, (d) => d.y), mid = (top + low) / 2, cx = (l + r) / 2, fit = (u) => Math.max(4, Math.min(m.W - 4 - w, u));
    const spot = [[r + 12, mid], [l - 12 - w, mid], ...of.flatMap((d) => [[d.x - 12 - w, d.y], [d.x + 12, d.y]]), [fit(cx - w / 2), top - 19], [fit(cx - w / 2), low + 19], [r + 8, top - 15], [r + 8, low + 15], [l - 8 - w, top - 15], [l - 8 - w, low + 15], [fit(l - 8), low + 19], [fit(r + 8 - w), low + 19], [fit(l - 8), top - 19], [fit(r + 8 - w), top - 19]].find(([u, v]) => free([u, v - 7, u + w, v + 7]));
    if (!spot) { t.remove(); return; } t.attr('x', spot[0].toFixed(1)).attr('y', (spot[1] + 4).toFixed(1)); taken.push([spot[0], spot[1] - 7, spot[0] + w, spot[1] + 7]);
  });
  choose(a.some((d) => d.r.id === seen) ? seen : null);
});
draw('av-key', (el) => { const a = list(); el.replaceChildren(...Object.keys(STATE).map((s) => [s, a.filter((r) => r.state === s).length]).filter(([, n]) => n).map(([s, n]) => { const li = make('li'); li.append(icon(s), STATE[s][0] + ', ' + f0(n)); return li; }), make('li', 'dot', 'No report found. It may or may not be running.')); });
dash.draw('av-read', (el) => {
  const r = list().find((x) => x.id === seen); if (!r) { el.replaceChildren(make('p', 'pg-sub', 'Tap a mark to see its last report.')); return; }
  const h = make('p', 'av-pick'), b = make('button', '', 'See it on the main map'), from = make('p', 'av-from'), acts = make('div', 'wl-ctl'); h.append(icon(r.state), make('b', '', r.name)); b.type = 'button'; b.addEventListener('click', () => explore.show(plantOf(r))); acts.append(b);
  from.append(link(r.url, 'Read the report')); el.replaceChildren(h, make('p', '', STATE[r.state][0] + ', reported ' + day(r.reported) + ', ' + ago(r.reported) + '. ' + r.detail + late(r)), from, acts);
});
draw('av-total', (el) => { el.hidden = !['all', 'vis'].includes(state.isle); });
dash.draw('av-chart', (el) => {
  const every = frame(el, 'outage_totals'); if (!every) return; const a = every.slice(-20); // the newest 20 days; the table has them all
  hbars(el, a, {max: d3.max(a, (d) => d.mw), valueWidth: 44, name: (d) => day(d.date), value: (d) => d.mw, color: () => '#ffcf4a', text: (d) => f0(d.mw), aria: 'MW unavailable in Visayas. ' + a.map((d) => day(d.date) + ' ' + f0(d.mw)).join(', '), tip: (d) => [[null, 'MW unavailable', f1(d.mw)], ...(d.forced ? [[null, 'Plants out', f0(d.forced)]] : []), ...(d.derated ? [[null, 'On reduced output', f0(d.derated)]] : [])]});
});
dash.draw('av-days', (tb) => {
  tb.replaceChildren(...rows('outage_totals').map((r) => { const tr = make('tr'), td = make('td'); tr.dataset.key = r.date; td.append(link(r.url, day(r.date)), make('small', '', r.source)); tr.append(td, ...[r.forced, r.derated].map((v) => make('td', '', v == null ? '–' : f0(v))), make('td', '', f1(r.mw))); return tr; }));
});
return {list, line, note, find, day, late, STATE};
})();
