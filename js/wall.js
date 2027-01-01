/* The top of the page: headline figures, the flick-through panel and the strip of short notes. Needs app.js, map.js and signals.js. */
const wall = (() => {
const $ = (id) => document.getElementById(id), rows = (id) => { const g = dash.data(id); return g.status === 'ok' && g.data ? g.data : []; };
const live = (name, fn) => { LIVE.push(name); dash.draw(name, fn); };

// ---- headline figures
live('fig-who', (el) => { el.textContent = state.isle === 'all' ? 'The Philippines' : NAMES[state.isle]; });
live('fig-tag', (el) => {
  const d = dayRows(), r = cur(); if (!d || !r) { el.hidden = true; return; }
  const [lo, hi] = d3.extent(d, demand), at = (demand(r) - lo) / (hi - lo || 1); el.hidden = at > .2 && at < .8; el.className = 'fig-tag ' + (at >= .8 ? 'high' : 'low'); el.textContent = at >= .8 ? 'high for today' : 'low for today';
});
live('fig-peak', (el) => { const d = isNow() && dayRows(), hi = d && d3.greatest(d, demand); el.textContent = hi ? 'Today’s high: ≈' + gw(demand(hi)) + ' GW at ' + hhmm(hi.slot) + '.' : ''; });
live('fig-spark', (el) => {
  const d = isNow() && dayRows(), w = rows('week'), W = el.clientWidth, H = 34; el.replaceChildren(); if (!d || !w.length || !W) return;
  const top = low(w), y = d3.scaleLinear(d3.extent(d, (r) => top - demand(r)), [H - 4, 5]), x = d3.scaleLinear([0, SLOTS - 1], [2, W - 3]), r = cur();
  const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', 'Rough spare power through today');
  svg.append('path').attr('d', d3.line().x((v) => x(v.slot)).y((v) => y(top - demand(v)))(d)).style('fill', 'none').style('stroke', 'var(--flow)').style('stroke-width', 1.5).style('opacity', .8);
  if (r) svg.append('circle').attr('cx', x(r.slot)).attr('cy', y(top - demand(r))).attr('r', 3.5).style('fill', '#fff');
});

// ---- sunrise and sunset in Manila, worked out from the date
function sunAt(rise) {
  const now = new Date(), [d, m, y] = manila({day: '2-digit', month: '2-digit', year: 'numeric'}).split('/').map(Number), rad = Math.PI / 180, lat = 14.6, lon = 120.98;
  const n = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 864e5), g = 2 * Math.PI / 365 * (n - 1 + .25);
  const eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g)), dec = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(dec)) - Math.tan(lat * rad) * Math.tan(dec)) / rad, min = 720 - 4 * (lon + (rise ? ha : -ha)) - eq + 480;
  return {min, text: String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(Math.floor(min % 60)).padStart(2, '0')};
}
live('sun', (el) => { const m = clockSlot() * 5, up = sunAt(true), down = sunAt(false), day = m >= up.min && m < down.min; el.textContent = ' · ' + (day ? 'sunset ' + down.text : 'sunrise ' + up.text); });

// ---- power into Visayas
live('ln-use', (el) => { const r = cur(); el.textContent = r ? about(r.vis) : '—'; });
live('ln-fill', (el) => { const s = signals.share(cur()); el.style.width = (s ? Math.min(100, s) : 0) + '%'; });
dash.draw('ln-map', (el) => {
  const W = el.clientWidth; el.replaceChildren(); if (!W) return;
  const p = d3.geoMercator().center([124, 10.6]).scale(1).translate([0, 0]), a = p([121.6, 13.6]), b = p([126.5, 7.7]), k = W / (b[0] - a[0]), H = Math.round((b[1] - a[1]) * k); p.scale(k).translate([-a[0] * k, -a[1] * k]);
  const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', 'Map: cables from Luzon in the north and Mindanao in the south meet in Visayas');
  svg.append('g').selectAll('path').data(window.PHGEO || []).join('path').attr('d', ([, c]) => { let s = ''; for (let i = 0; i < c.length; i += 2) { const q = p([c[i], c[i + 1]]); s += (i ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1); } return s + 'Z'; }).style('fill', ([g]) => ({V: '#2f6f6d', L: '#256470', M: '#2f6f7c'})[g] || '#406973');
  rows('cables').filter((c) => c.flow).forEach((c) => {
    const vis = c.flow === 'luz_to_vis' ? c.b : c.a, out = c.flow === 'luz_to_vis' ? c.a : c.b, A = p(out), B = p(vis), n = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / n, (B[1] - A[1]) / n], far = [A[0] - u[0] * 16, A[1] - u[1] * 16], tip = [B[0] + u[0] * 16, B[1] + u[1] * 16];
    svg.append('path').attr('d', `M${far}L${tip}`).style('stroke', 'var(--flow)').style('stroke-width', 9).style('stroke-linecap', 'round').style('opacity', .22);
    svg.append('path').attr('d', `M${far}L${tip}`).style('stroke', 'var(--flow)').style('stroke-width', 2.5).style('stroke-linecap', 'round');
    svg.append('path').attr('d', `M${tip[0] - u[0] * 8 - u[1] * 6},${tip[1] - u[1] * 8 + u[0] * 6}L${tip}L${tip[0] - u[0] * 8 + u[1] * 6},${tip[1] - u[1] * 8 - u[0] * 6}`).style('fill', 'none').style('stroke', 'var(--flow)').style('stroke-width', 2.5).style('stroke-linecap', 'round').style('stroke-linejoin', 'round');
  });
  [['LUZON', 123.1, 13.2], ['VISAYAS', 123.0, 10.95], ['MINDANAO', 124.6, 8.0]].forEach(([t, x, y]) => svg.append('text').attr('x', p([x, y])[0]).attr('y', p([x, y])[1]).attr('text-anchor', 'middle').attr('class', 'ln-name').text(t));
});

// ---- the panel: tabs, or swipe
const track = $('pn-track'), slides = [...track.children], calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const tabs = slides.map((s) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s.dataset.tab; b.addEventListener('click', () => show(s)); return b; }); $('pn-tabs').append(...tabs);
const show = (s, quick) => track.scrollTo({left: s.offsetLeft - track.offsetLeft, behavior: quick || calm() ? 'auto' : 'smooth'});
const mark_ = () => { const i = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / (track.clientWidth + 12)))); tabs.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); fit(); };
const fit = () => { const i = tabs.findIndex((b) => b.getAttribute('aria-pressed') === 'true'); if (i >= 0) track.style.height = slides[i].offsetHeight + 'px'; }; // as tall as the view on show
track.addEventListener('scroll', () => requestAnimationFrame(mark_), {passive: true}); mark_();
let wide = 0; new ResizeObserver(() => { if (track.clientWidth === wide) return; const i = tabs.findIndex((b) => b.getAttribute('aria-pressed') === 'true'); wide = track.clientWidth; show(slides[Math.max(0, i)], true); }).observe(track);
const grown = new ResizeObserver(() => fit()); slides.forEach((s) => grown.observe(s));

// ---- short notes
const extra = []; let at = 0, timer = null;
function notes() {
  const d = estRows(), hi = d && d3.greatest(d, (r) => r.total), lo = d && d3.least(d, (r) => r.total), now = clockSlot(), ev = rows('frequency_events').find((e) => e.date.startsWith('2026')), al = rows('alerts'), n = (k) => (al.find((r) => r.alert === k) || {}).count, l = rows('lastcheck')[0], out = [];
  if (hi) out.push(hi.slot > now ? ['Next', 'Demand should peak near ' + hhmm(hi.slot) + ', at about ' + gw(hi.total) + ' GW nationwide.'] : ['Today', 'Demand should have peaked near ' + hhmm(hi.slot) + ', at about ' + gw(hi.total) + ' GW nationwide.']);
  if (lo) out.push(['Today', 'The quietest time is near ' + hhmm(lo.slot) + ', at about ' + gw(lo.total) + ' GW.']);
  if (al.length) out.push(['Visayas', f0(n('Yellow')) + ' yellow and ' + f0(n('Red')) + ' red alerts from January to November 2026.']);
  if (ev) out.push(['13 May', 'Two main lines tripped and Luzon’s frequency fell to ' + ev.low_hz + ' Hz.']);
  if (l) out.push(['Data', 'Last checked for new DOE and NGCP figures ' + new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Manila', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).format(new Date(l.checked_at)) + '.']);
  return [...extra, ...out];
}
const say = () => { const n = notes(); $('tick').hidden = !n.length; if (!n.length) return; at = (at + n.length) % n.length; $('tick-tag').textContent = n[at][0]; $('tick-text').textContent = n[at][1]; };
const run = (on) => { clearInterval(timer); timer = on ? setInterval(() => { if (!document.hidden && !$('tick').matches(':hover, :focus-within')) { at += 1; say(); } }, 8000) : null; $('tick-stop').textContent = on ? '❚❚' : '▶'; $('tick-stop').setAttribute('aria-label', on ? 'Pause the notes' : 'Play the notes'); };
$('tick-next').addEventListener('click', () => { at += 1; say(); }); $('tick-stop').addEventListener('click', () => run(!timer));
dash.onData(say); run(!calm());
return {show: (id) => show($(id)), note: (tag, text) => { extra.unshift([tag, text]); say(); }, sunAt};
})();
