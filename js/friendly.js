/* Making the page easier to use: a plain answer at the top, word explanations, help, larger text, and the folding groups.
   Needs app.js, map.js and explore.js. Other files call friendly.reveal(element) to open the group an element is in and scroll to it. */
const friendly = (() => {
const $ = (id) => document.getElementById(id), rows = (id) => { const g = dash.data(id); return g.status === 'ok' && g.data ? g.data : []; };
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const live = (name, fn) => { LIVE.push(name); dash.draw(name, fn); }, keep = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
const and = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);

// ---- is there enough power? The cut-offs are this page's own. The Spare entry in WORDS tells readers that.
const LEVELS = [[.2, 'plenty', 'Plenty spare'], [.1, 'little', 'Little spare'], [0, 'tight', 'Very little'], [-9, 'short', 'May be short']];
const spare = (k) => { const w = rows('week').find((x) => x.key === k), r = isNow() ? cur() : null; if (!w || !r) return null; const s = (w.supply_low - r[k]) / w.supply_low, l = LEVELS.find(([m]) => s >= m); return {k, share: s, level: l[1], text: l[2]}; };
const GRIDS = ['luz', 'vis', 'min'];
// Days since the week in DOE's newest outlook ended. 0 while that week is still running.
const oldDays = () => { const w = rows('week')[0], end = w ? Date.parse(w.week_end) : NaN, [d, m, y] = manila({day: '2-digit', month: '2-digit', year: 'numeric'}).split('/').map(Number), n = Math.round((Date.UTC(y, m - 1, d) - end) / 864e5); return n > 0 ? n : 0; };
document.querySelectorAll('[data-isle-pick]').forEach((b) => { const s = make('small'); s.dataset.level = b.dataset.islePick; s.dataset.draw = 'level'; b.append(s); });
live('level', (el) => { const k = el.dataset.level, s = k === 'all' ? null : spare(k); el.textContent = k === 'all' ? 'nationwide' : s ? s.text : ''; el.className = s ? 'lv ' + s.level : 'lv'; });
dash.draw('plain-week', (el) => { const w = rows('week'); el.textContent = w.length ? span(w) : '—'; });
live('plain', (el) => {
  const box = $('say');
  const all = GRIDS.map(spare), when = state.slot === clockSlot() ? '' : ' at ' + hhmm(state.slot), from = 'We estimate ', n = oldDays(), old = n ? ' But the data is old: DOE’s outlook ended ' + (n === 1 ? 'yesterday' : n + ' days ago') + '.' : ''; box.className = 'say'; box.hidden = all.some((s) => !s); if (box.hidden) return;
  const phrase = {plenty: 'plenty to spare', little: 'little to spare', tight: 'very little to spare'}, name = (s) => NAMES[s.k];
  if (state.isle !== 'all') {
    const s = spare(state.isle); box.classList.add(s.level);
    el.textContent = from + name(s) + (s.level === 'short' ? ' may be short of power' + when + '.' : ' should have enough power' + when + ', with ' + phrase[s.level] + '.') + old; return;
  }
  const worst = LEVELS.map((l) => l[1]).filter((l) => all.some((s) => s.level === l)).at(-1), low_ = all.filter((s) => s.level === 'short'); box.classList.add(worst);
  if (low_.length) { el.textContent = from + and(low_.map(name)) + ' may be short of power' + when + '.' + old; return; }
  const by = ['tight', 'little', 'plenty'].map((l) => [l, all.filter((s) => s.level === l)]).filter(([, a]) => a.length);
  el.textContent = from + 'there should be enough power' + when + '. ' + (by.length === 1 ? 'Every grid should have ' + phrase[by[0][0]] + '.' : by.map(([l, a], i) => and(a.map(name)) + ' should have ' + (i && l === 'plenty' ? 'plenty' : phrase[l])).join('; ') + '.') + old;
});

// ---- words
const WORDS = {
  gw: ['Gigawatt (GW)', 'How much power is used or made at one moment. 1 GW is 1,000 megawatts. The Sual coal plant, one of the biggest, can make about 1.3 GW.'],
  mw: ['Megawatt (MW)', '1,000 kilowatts. A strong electric kettle uses about 2 kilowatts, so 1 MW could run about 500 of them.'],
  kwh: ['Kilowatt-hour (kWh)', 'The unit on your electric bill. 1 kWh runs a 1,000-watt appliance for one hour.'],
  twh: ['Terawatt-hour (TWh)', 'One billion kWh. It’s used for a whole country’s power over a year.'],
  spare: ['Spare power', 'Supply minus demand. Grids need some spare so the lights stay on when a plant breaks down. Here, “plenty” means 20% or more of supply is spare, “little” is 10 to 20%, and “very little” is under 10%. These cut-offs are this page’s own, not official alerts.'],
  renewable: ['Renewable power', 'Power from sun, wind, water, underground heat and plant waste. These don’t run out the way coal, oil and gas do.'],
  spot: ['Spot price', 'What power companies pay each other for electricity on the wholesale market. Your bill also has delivery, taxes and other charges.'],
  hz: ['Grid frequency (Hz)', 'How fast the current in the wires switches back and forth: 60 times a second. A steady 60 Hz means supply and demand match.'],
  estimate: ['Not real time. This is an estimate.', 'No agency shares a live reading that this page can use. The demand shown is worked out from past hourly records and DOE’s weekly outlook.'],
  committed: ['Firm plans', 'DOE calls these “committed” projects. They are the firmer ones on its lists of new plants.'],
  indicative: ['Early plans', 'DOE calls these “indicative” projects. They are still being developed, and some may never be built.'],
  offgrid: ['Off-grid', 'Islands and remote towns that aren’t connected to the main Luzon, Visayas or Mindanao grids. They run their own small plants.'],
  microgrid: ['Microgrid', 'A small local system that makes and shares its own power, often for one island or village.'],
  dependable: ['Dependable capacity', 'How much a plant can be counted on to supply. It’s lower than installed capacity, which is the most it was built for.'],
  subtrans: ['69 kV and local lines', 'The smaller lines between a big substation and your street. Electric cooperatives and companies like Meralco run most of them. Engineers call the 69 kV ones subtransmission and the smaller ones distribution lines.'],
  yellow: ['Yellow and red alerts', 'Yellow means spare power is thin. Red means supply isn’t enough, so rotating brownouts are possible. NGCP declares them.'],
  kv: ['Kilovolt (kV)', '1,000 volts. The higher the number, the more power a line can carry over a long distance.'],
  gva: ['Gigavolt-ampere (GVA)', 'The size of the transformers in substations. More GVA means they can handle more power.'],
  ckm: ['Circuit kilometres', 'The length of the power lines, counting each set of wires on a tower separately.'],
  doe: ['DOE', 'The Department of Energy, the government agency that plans and reports on the country’s energy.'],
  ngcp: ['NGCP', 'The National Grid Corporation of the Philippines, the private company that runs the main power lines.'],
  iemop: ['IEMOP', 'The Independent Electricity Market Operator of the Philippines. It runs the wholesale market where power is traded.']
};
const pop = $('word'); let asked = null;
function explain(b) {
  if (asked === b) { hide(); return; } asked = b; const [t, d] = WORDS[b.dataset.term]; $('word-name').textContent = t; $('word-text').textContent = d; pop.hidden = false; document.querySelectorAll('.term[aria-expanded=true]').forEach((x) => x.setAttribute('aria-expanded', 'false')); b.setAttribute('aria-expanded', 'true');
  if (innerWidth >= 700) { const r = b.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight; pop.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left - 12)) + 'px'; pop.style.top = (r.bottom + 10 + h > innerHeight ? Math.max(10, r.top - h - 10) : r.bottom + 10) + 'px'; } else { pop.style.left = pop.style.top = ''; }
}
function hide(back) { if (!asked) return; const b = asked; asked = null; pop.hidden = true; b.setAttribute('aria-expanded', 'false'); if (back) b.focus({preventScroll: true}); }
document.querySelectorAll('.term').forEach((b) => { b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'word'); b.title = 'What does this mean?'; b.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); explain(b); }); });
$('word-close').addEventListener('click', () => hide(true)); document.addEventListener('click', (e) => { if (asked && !pop.contains(e.target)) hide(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && asked) hide(true); }); addEventListener('scroll', () => { if (asked && innerWidth >= 700) hide(); }, {passive: true});
$('words').append(...Object.values(WORDS).sort((a, b) => a[0].localeCompare(b[0])).flatMap(([t, d]) => [make('dt', '', t), make('dd', '', d)]));

// ---- help, shown on a first visit
const help = $('help'), helpBtn = $('help-btn'), showHelp = (on) => { help.hidden = !on; helpBtn.setAttribute('aria-expanded', String(on)); };
const hello = $('hello'), known = () => { keep('ph-grid-helped', '1'); hello.hidden = true; }; hello.hidden = keep('ph-grid-helped') === '1';
$('hello-show').addEventListener('click', () => helpBtn.click()); $('hello-no').addEventListener('click', known);
helpBtn.addEventListener('click', () => { known(); showHelp(help.hidden); if (!help.hidden) { help.scrollIntoView({behavior: calmly() ? 'auto' : 'smooth', block: 'nearest'}); $('help-title').focus({preventScroll: true}); } });
$('help-ok').addEventListener('click', () => { showHelp(false); helpBtn.focus({preventScroll: true}); });

// ---- darker or lighter. Darker is the default, and the choice is remembered
const tone = make('button'), bulb = (on) => { document.documentElement.classList.toggle('lighter', on); tone.setAttribute('aria-pressed', String(on)); tone.title = on ? 'Darker colors' : 'Lighter colors'; tone.setAttribute('aria-label', 'Lighter colors'); document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--n082c35').trim(); };
tone.type = 'button'; tone.id = 'tone'; tone.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><g class="sun"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/></g><path class="moon" d="M19.5 14.2A8 8 0 1 1 9.8 4.5a6.3 6.3 0 0 0 9.7 9.7Z"/></svg>';
$('big').after(tone); bulb(keep('ph-grid-tone') === 'lighter'); tone.addEventListener('click', () => { const on = !document.documentElement.classList.contains('lighter'); bulb(on); keep('ph-grid-tone', on ? 'lighter' : 'darker'); });

// ---- what do you want to know: a short way to each section, under the main number on a phone and above the map on a computer
const want = $('want'), wanted = make('div', 'want-go'), ask_ = make('h2', '', 'What do you want to know?'), fil_ = make('span', 'fil', 'Ano po ang gusto ninyong malaman?'); ask_.id = 'want-h'; fil_.lang = 'fil'; ask_.append(fil_);
[['g-brownout', 'Brownouts'], ['g-price', 'Electricity prices'], ['g-area', 'My province'], ['map', 'Find a plant'], ['g-avail', 'Plant outages'], ['g-hazard', 'Disaster response'], ['g-use', 'Power use by year'], ['g-future', 'Future demand'], ['g-plans', 'New plants'], ['g-owners', 'Who owns them'], ['g-co2', 'CO₂ estimates']].filter(([id]) => $(id)).forEach(([id, t]) => { const b = make('button', '', t); b.type = 'button'; b.dataset.to = id; b.addEventListener('click', () => { const g = $(id); if (g.matches('details')) open(g); reveal(g); }); wanted.append(b); });
want.append(ask_, wanted, hello); const roomy = matchMedia('(min-width:900px)'), place = () => { if (roomy.matches) document.querySelector('.wl').prepend(want); else document.querySelector('.fig-a').after(want); }; place(); roomy.addEventListener('change', place);

// ---- back to the menu: a button in the corner, once the menu has scrolled away
const up = make('button', 'up'); up.type = 'button'; up.id = 'up'; up.hidden = true; up.setAttribute('aria-label', 'Back to the menu'); up.title = 'Balik sa menu'; ask_.tabIndex = -1;
up.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V5M5 12l7-7 7 7"/></svg><span class="full">Back to menu</span><span class="mini">Menu</span>'; document.querySelector('.pg').append(up);
up.addEventListener('click', () => { const r = want.getBoundingClientRect(), behavior = calmly() ? 'auto' : 'smooth'; if (r.bottom + scrollY <= innerHeight) scrollTo({top: 0, behavior}); else want.scrollIntoView({block: 'start', behavior}); ask_.focus({preventScroll: true}); });
let upSoon = false; const upShow = () => { upSoon = false; up.hidden = want.getBoundingClientRect().bottom > 0; }, upLater = () => { if (!upSoon) { upSoon = true; requestAnimationFrame(upShow); } }; addEventListener('scroll', upLater, {passive: true}); addEventListener('resize', upLater);

// ---- larger text
const size = (on) => { document.documentElement.classList.toggle('big', on); $('big').setAttribute('aria-pressed', String(on)); $('big').textContent = on ? 'A−' : 'A+'; $('big').setAttribute('aria-label', on ? 'Normal text size' : 'Larger text'); $('big').title = on ? 'Normal text size' : 'Larger text'; };
size(keep('ph-grid-big') === '1'); $('big').addEventListener('click', () => { const on = !document.documentElement.classList.contains('big'); size(on); keep('ph-grid-big', on ? '1' : '0'); dispatchEvent(new Event('resize')); });

// ---- folding groups. Closed ones aren't drawn, so draw a group when it opens.
const groups = [...document.querySelectorAll('details.grp')], paint = (g) => new Set([...g.querySelectorAll('.grp-in [data-draw]')].map((e) => e.dataset.draw)).forEach((n) => dash.draw(n));
const label = () => { const all = groups.every((g) => g.open); $('grp-all').textContent = all ? 'Close all' : 'Open all'; };
groups.forEach((g) => g.addEventListener('toggle', () => { if (g.open && !g.dataset.done) paint(g); delete g.dataset.done; label(); }));
const open = (g) => { if (g && !g.open) { g.dataset.done = '1'; g.open = true; paint(g); } };
$('grp-all').addEventListener('click', () => { const all = groups.every((g) => g.open); groups.forEach((g) => { if (all) g.open = false; else open(g); }); label(); }); addEventListener('beforeprint', () => groups.forEach(open));
function reveal(el) { open(el.closest('details.grp')); if (el.matches('details:not(.grp)')) el.open = true; el.scrollIntoView({behavior: calmly() ? 'auto' : 'smooth', block: 'start'}); }
const fromLink = () => { const el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (el && el.closest('.pg')) reveal(el); };
addEventListener('hashchange', fromLink); let first = true; dash.onData(() => { if (first && rows('stations').length) { first = false; setTimeout(fromLink, 60); } });

// one line about what is inside each group
const at = (id) => rows(id).find((r) => r.isle === state.isle), where = () => state.isle === 'all' ? 'nationwide' : 'in ' + NAMES[state.isle];
live('g1', (el) => { const c = rows('isle_cap').filter((r) => r.isle === state.isle && r.fuel !== 'Storage'), top = d3.greatest(c, (r) => r.mw); el.textContent = top ? f1(d3.sum(c, (r) => r.mw) / 1000) + ' GW of plants ' + where() + '. ' + top.fuel + ' is the largest, at ' + f1(top.share_pct) + '%.' : ''; });
live('g2', (el) => { const n = (k) => (rows('alerts').find((r) => r.alert === k) || {}).count; el.textContent = n('Red') ? 'Visayas had ' + f0(n('Yellow')) + ' yellow and ' + f0(n('Red')) + ' red alerts from January to November 2026.' : ''; });
live('g3', (el) => { const r = at('planned_totals'); el.textContent = r ? f1(r.committed_gw) + ' GW of firm plans and ' + f1(r.indicative_gw) + ' GW of early plans ' + where() + '.' : ''; });
live('g4', (el) => { const r = at('offgrid_isle'); el.textContent = r ? f0(r.installed_mw) + ' MW of small plants and ' + f0(r.running) + ' community microgrids ' + where() + '.' : ''; });
live('g5', (el) => { const o = rows('owners').filter((r) => r.isle === state.isle && r.running > 0), t = d3.greatest(o, (r) => r.running); el.textContent = t ? f0(o.length) + ' company groups own existing plants ' + where() + '. ' + t.group + ' has the most.' : ''; });

// ---- the map's key also filters it
// MW of each type on the layer being shown: DOE's totals, or the mapped plants for the small islands
const typeMW = () => {
  const o = {}, add = (f, v) => { o[f] = (o[f] || 0) + v; };
  if (planLayer()) rows('planned_types').filter((r) => r.status === state.layer).forEach((r) => add(r.fuel, r[state.isle]));
  else if (state.layer === 'offgrid') rows('offgrid_plants').filter((r) => state.isle === 'all' || r.grid === state.isle).forEach((r) => add(r.fuel, r.mw));
  else rows('isle_cap').filter((r) => r.isle === state.isle).forEach((r) => add(r.fuel, r.mw));
  return o;
};
SHOW.push('mapkey'); LIVE.push('mapkey'); dash.draw('mapkey', (el) => {
  const now = [state.layer, state.isle, state.fuel, state.kv, d3.sum(Object.values(typeMW()))].join(); if (el.dataset.now === now) return; el.dataset.now = now; // it is called at every tick of the clock
  const had = el.contains(document.activeElement) ? [...el.children].indexOf(document.activeElement) : -1;
  el.setAttribute('aria-label', state.layer === 'wires' ? 'Show only one voltage' : 'Show only one energy type');
  if (state.layer === 'wires') el.replaceChildren(...['500', '350', '230', '138', '69', 'local', 'none'].map((k) => { const b = make('button'), i = make('i', 'wire'); b.type = 'button'; b.dataset.kv = k; b.setAttribute('aria-pressed', String(state.kv === k)); i.style.cssText = '--c:' + WIRES[k][1] + ';--w:' + Math.max(2, WIRES[k][2]) + 'px'; b.append(i, WIRES[k][0]); b.addEventListener('click', () => { state.kv = state.kv === k ? null : k; refilter(); }); return b; }));
  else {
    const mw = typeMW(), top = d3.max(Object.values(mw)) || 1;
    el.replaceChildren(...Object.keys(TYPES).map((f) => {
      const b = make('button'), m = mark(f), i = make('i', 'bar'); b.type = 'button'; b.setAttribute('aria-pressed', String(state.fuel === f)); m.removeAttribute('role'); m.removeAttribute('aria-label'); m.setAttribute('aria-hidden', 'true');
      i.style.cssText = '--v:' + (mw[f] || 0) / top + ';--k:' + typeColor(f); b.append(m, make('span', '', f), ' ', make('b', '', mw[f] ? bigMW(mw[f]) : 'none'), i); b.addEventListener('click', () => { state.fuel = state.fuel === f ? null : f; refilter(); }); return b;
    }));
  } if (had >= 0 && el.children[had]) el.children[had].focus();
});
// ---- a wide table gets a shadow at its edge while there is more to swipe to
const wide = new ResizeObserver((all) => all.forEach(({target}) => { const t = target.closest('.pg-tw'); t.classList.toggle('swipe', t.scrollWidth > t.clientWidth + 8); }));
document.querySelectorAll('.pg-tw').forEach((t) => { wide.observe(t); wide.observe(t.firstElementChild); });
const levels = () => { const a = GRIDS.map(spare); return a.every(Boolean) ? a : null; };
return {reveal, open, levels, oldDays, WORDS, typeMW};
})();
