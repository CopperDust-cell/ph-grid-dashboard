/* The electrical side of the page's look: the street of power poles, the kontador and the breaker panel.
   Needs app.js. Everything shown here comes from the page's own estimate, so it carries the same warning: not real time. */
(() => {
const $ = (id) => document.getElementById(id), rows = (id) => { const g = dash.data(id); return g.status === 'ok' && g.data ? g.data : []; };
const live = (name, fn) => { LIVE.push(name); dash.draw(name, fn); }, calm = matchMedia('(prefers-reduced-motion: reduce)');
const power = () => { const r = estRows(); return r && r[state.slot] ? demand(r[state.slot]) : null; }; // MW at the time shown
const peak = () => d3.sum(rows('peaks').filter((p) => state.isle === 'all' || p.grid === NAMES[state.isle]), (p) => p.peak_mw);

const caption = document.createElement('p'); caption.className = 'ky-say fig-note'; caption.dataset.view = 'now'; document.querySelector('.fig-a .fig-note').after(caption);

// ---- the street: lit windows are estimated demand as a share of the record peak
let street = null;
function build(el) {
  const W = Math.max(280, el.clientWidth), H = W < 860 ? 46 : 74, low = H < 60, span = W < 500 ? 118 : 168, n = Math.ceil(W / span) + 1, rand = d3.randomLcg(.41); let wire = '', thin = '', pole = '', home = '', win = []; const runs = [];
  const sag = (x0, y0, x1, y1, d) => `M${x0.toFixed(1)},${y0}Q${((x0 + x1) / 2).toFixed(1)},${(y0 + y1) / 2 + d * 2} ${x1.toFixed(1)},${y1}`;
  for (let x = -14; x < W + 10;) { // houses, shops and small blocks along the street
    const w = 24 + rand() * 24, tall = rand() > .68, h = (tall ? 26 + rand() * 8 : 14 + rand() * 7) * (low ? .66 : 1), y = H - h, flat = tall || rand() > .72;
    home += flat ? `M${x.toFixed(1)},${H}V${y.toFixed(1)}h${w.toFixed(1)}V${H}Z` : `M${x.toFixed(1)},${H}V${y.toFixed(1)}L${(x - 2.5).toFixed(1)},${y.toFixed(1)}L${(x + w / 2).toFixed(1)},${(y - 8).toFixed(1)}L${(x + w + 2.5).toFixed(1)},${y.toFixed(1)}H${(x + w).toFixed(1)}V${H}Z`;
    for (let r = 0; r < (tall && !low ? 3 : 1); r++) for (let c = 0; c < Math.floor((w - 5) / 8); c++) win.push([x + 5 + c * 8, y + 4 + r * 8.6]);
    x += w + 2 + rand() * 7;
  }
  const at = d3.range(n).map((i) => i * span + span * .28);
  at.forEach((x, i) => {
    pole += `M${x - 1.5},${H}L${x - .9},6h1.8L${x + 1.5},${H}Z M${x - 13},11h26v2.2h-26Z M${x - 10},20h20v1.8h-20Z`; if (i % 2 === 0) pole += `M${x + 3},24h7.5v12h-7.5Z`;
    const b = i + 1 < n ? at[i + 1] : x + span;
    [-11, 0, 11].forEach((o, k) => { const d = sag(x + o, 10, b + o, 10, 6 + k * 1.3); wire += d; runs.push(d); });
    d3.range(5).forEach((k) => { thin += sag(x - 8 + k * 4, 21 + k * 1.3, b - 8 + rand() * 16, 21 + rand() * 7, 5 + rand() * 7); });
    thin += `M${x - 5},31c-7,-3 -8,7 -1,7s7,-9 0,-8s-5,10 2,9`; // the coil of spare cable on every post
  });
  for (let x = -span * .72, k = 0; k < 3; k++) wire += sag(x + k * 11, 10, at[0] - 11 + k * 11, 10, 6);
  const order = d3.shuffler(d3.randomLcg(.77))(d3.range(win.length)), svg = d3.select(el).html('').append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img');
  svg.append('path').attr('d', home).attr('class', 'ky-home'); const w = svg.append('g').selectAll('rect').data(win).join('rect').attr('x', (d) => d[0].toFixed(1)).attr('y', (d) => d[1].toFixed(1)).attr('width', 4).attr('height', 4.6);
  svg.append('path').attr('d', thin).attr('class', 'ky-thin'); svg.append('path').attr('d', wire).attr('class', 'ky-wire'); svg.append('path').attr('d', pole).attr('class', 'ky-pole');
  if (!calm.matches) runs.filter((d, i) => i % 3 !== 1 && i < runs.length - 3).forEach((d, i) => { const c = svg.append('circle').attr('r', 1.7).attr('class', 'ky-pulse'); c.append('animateMotion').attr('path', d).attr('dur', '2.6s').attr('begin', (-i * .47).toFixed(2) + 's').attr('repeatCount', 'indefinite'); });
  street = {W: el.clientWidth, svg, w, rank: d3.range(win.length).map((i) => order.indexOf(i))};
}
live('poste', (el) => {
  const mw = power(), top = peak(); if (!street || street.W !== el.clientWidth || !el.firstChild) build(el);
  const share = mw && top ? Math.min(1, mw / top) : 0, lit = Math.round(share * street.rank.length); street.w.attr('class', (d, i) => street.rank[i] < lit ? 'on' : 'off');
  const say = share ? 'Lit windows above: about ' + f0(share * 100) + '% of ' + (state.isle === 'all' ? 'the' : NAMES[state.isle] + '’s') + ' record peak' : ''; street.svg.attr('aria-label', 'A Filipino street with power poles. ' + say); caption.textContent = say;
});

// ---- the kontador: MWh since midnight, and a disk that turns faster when more power is used
const TURN = 10; // MWh for one turn of the disk
live('kontador', (el) => {
  const mw = power(), r = estRows(); el.hidden = !mw || state.view !== 'now'; if (el.hidden) return;
  const used = d3.sum(r.slice(0, state.slot), (q) => demand(q)) / 12, digits = String(Math.round(used)).padStart(6, '0');
  if (!el.firstChild) el.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle class="kt-case" cx="60" cy="60" r="57"/><circle class="kt-face" cx="60" cy="60" r="49"/><g class="kt-reg"></g><text class="kt-t" x="60" y="61">MWh since 12 MN</text><ellipse class="kt-slot" cx="60" cy="77" rx="36" ry="7"/><ellipse class="kt-disk" cx="60" cy="76" rx="32" ry="3.4"/><rect class="kt-mark" x="57" y="74.4" width="6" height="4.6"/><text class="kt-t" x="60" y="96">estimate</text></svg><span></span>';
  d3.select(el).select('.kt-reg').selectAll('g').data(digits.split('')).join((e) => { const g = e.append('g').attr('transform', (d, i) => `translate(${17.5 + i * 14.4},29)`); g.append('rect').attr('width', 13).attr('height', 19).attr('rx', 1.5); g.append('text').attr('x', 6.5).attr('y', 15); return g; }).select('text').text((d) => d);
  const big = el.parentNode.querySelector('.fig-big'), room = el.parentNode.getBoundingClientRect().right - big.lastElementChild.getBoundingClientRect().right - 10, size = Math.min(innerWidth < 900 ? Math.min(86, Math.floor(big.getBoundingClientRect().height) - 4) : 76, Math.floor(room)); el.style.width = size + 'px'; el.parentNode.style.setProperty('--kontador', size + 8 + 'px'); if (size < 64) { el.hidden = true; return; } // no room beside the number
  const sec = TURN / (mw / 3600); el.style.setProperty('--turn', sec.toFixed(2) + 's');
  el.querySelector('span').textContent = 'Kontador: about ' + f0(used) + ' MWh used since midnight, by this page’s estimate. One turn of the disk is ' + TURN + ' MWh, every ' + f1(sec) + ' seconds at this rate.'; el.title = el.querySelector('span').textContent;
});

// ---- the breaker panel: the main switch shows whether every section is on
const main = $('grp-all'), groups = [...document.querySelectorAll('details.grp')], sync = () => { const n = groups.filter((g) => g.open).length; main.classList.toggle('on', n === groups.length); $('board-say').textContent = n ? f0(n) + ' of ' + f0(groups.length) + ' on' : 'Flip a switch to open a section'; };
groups.forEach((g) => g.addEventListener('toggle', sync)); sync();

// ---- what these mean, beside the weave patterns
const p = document.createElement('p'); p.textContent = 'The street at the top has the tangled wires of many Filipino neighborhoods. Its windows light up as estimated demand gets closer to the record peak. The round kontador is an old electric meter: it counts the estimated MWh since midnight, and its disk turns once for every ' + TURN + ' MWh. The sections below are breakers on a panel board: flip one to open or close it.';
$('patterns').append(p);
})();
