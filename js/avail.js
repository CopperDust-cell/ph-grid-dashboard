/* Plant availability: units that NGCP or DOE named in public notices, with the date of the last report.
   Needs app.js and explore.js. explore.js reads avail.note(plant); chat.js reads avail.list(), .find(words) and .line(row). Nothing here is live status. */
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
const icon = (s) => { const v = d3.create('svg').attr('viewBox', '-8 -8 16 16').attr('width', 16).attr('height', 16).attr('aria-hidden', 'true'); v.append('path').attr('d', STATE[s][3]).attr('fill', s === 'reduced' ? 'none' : STATE[s][2]).attr('stroke', STATE[s][2]).attr('stroke-width', 1.5); if (s === 'reduced') v.append('path').attr('d', 'M0-6A6 6 0 0 0 0 6Z').attr('fill', STATE[s][2]); return v.node(); };

// ---- the section
const box = $('availability'), warn = make('div', 'tantiya'), head = make('h2', '', 'Not live'), fil = make('span', 'fil', 'Hindi ito live');
fil.lang = 'fil'; head.append(fil);
warn.append(head, make('p', '', 'NGCP or DOE named these units in public notices. The date shows when. A unit may be back, or out again, since then.'), make('p', '', 'No public list was found of every plant’s daily status, or of the plants held in reserve.'));
const title = make('h3', 'pg-h2'); title.dataset.draw = 'av-title';
const units = make('div', 'av'); units.dataset.draw = 'av-rows'; units.dataset.source = 'availability';
const plan = make('p', 'pg-sub', 'For maintenance dates ahead, see the '); plan.append(link('https://www.wesm.ph/library/downloads/view-download/documents/grid-operating-and-maintenance-program/doe-approved-grid-operating-and-maintenance-program', 'DOE-approved maintenance program'), ', a PDF last revised on 25 November 2026.');
const total = make('div', 'av-total'); total.dataset.draw = 'av-total';
const chart = make('div', 'pg-chart'); chart.dataset.draw = 'av-chart'; chart.dataset.source = 'outage_totals'; chart.style.minHeight = '330px';
const more = make('details', 'wl-how'), table = make('table', 'pg-tbl'), body = make('tbody'); body.dataset.draw = 'av-days'; table.dataset.source = 'outage_totals'; table.dataset.rowKey = 'date';
const heads = make('tr'); [['date', 'Date and report'], ['forced', 'Plants out'], ['derated', 'Reduced'], ['mw', 'MW']].forEach(([f, t]) => { const th = make('th', '', t); th.dataset.field = f; heads.append(th); });
const thead = make('thead'); thead.append(heads); table.append(thead, body); more.append(make('summary', '', 'See the counts for each day'), table, make('p', 'wl-cap', 'A dash means the report didn’t give that count.'));
total.append(make('h3', 'pg-h2', 'Visayas: power NGCP called unavailable on alert days'), make('p', 'pg-sub', 'In MW, from plants out or on reduced output. Only alert days with a total in a news report are here, so many are missing. The chart shows up to 20, the newest last.'), chart, more);
box.append(warn, title, units, plan, total, make('p', 'wl-cap', 'From NGCP advisories and DOE briefings, as reported on the linked pages. Only facts are used. The news reports aren’t openly licensed. New reports are looked for each morning.'));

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
