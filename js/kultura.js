/* The Filipino side of the page: the greeting, the plain answer in Filipino, everyday comparisons and the weave patterns.
   Needs app.js and friendly.js. The answer uses the same levels as the English one, from friendly.levels(). */
const kultura = (() => {
const $ = (id) => document.getElementById(id), rows = (id) => { const g = dash.data(id); return g.status === 'ok' && g.data ? g.data : []; };
const live = (name, fn) => { LIVE.push(name); dash.draw(name, fn); };
const at = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' at ' + a.at(-1);

// ---- greeting: Filipino for the whole country and Luzon, Cebuano for Visayas and Mindanao
const HELLO = {fil: ['Magandang umaga', 'Magandang tanghali', 'Magandang hapon', 'Magandang gabi'], ceb: ['Maayong buntag', 'Maayong udto', 'Maayong hapon', 'Maayong gabii']};
const today = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Manila', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23'}).formatToParts(new Date()).map((x) => [x.type, x.value])); return {md: Number(p.month + p.day), hour: Number(p.hour)}; };
const WISH = [[(d) => d >= 1231 || d <= 105, 'Manigong Bagong Taon!', 'Malipayong Bag-ong Tuig!'], [(d) => d >= 1216, 'Maligayang Pasko!', 'Malipayong Pasko!'], [(d) => d === 612, 'Maligayang Araw ng Kalayaan!', 'Maligayang Araw ng Kalayaan!']];
live('bati', (el) => {
  const {md, hour} = today(), lang = state.isle === 'vis' || state.isle === 'min' ? 'ceb' : 'fil', part = hour < 4 || hour >= 18 ? 3 : hour < 11 ? 0 : hour < 13 ? 1 : 2, wish = WISH.find(([on]) => on(md));
  el.lang = lang; el.textContent = HELLO[lang][part] + '! ' + (wish ? wish[lang === 'ceb' ? 2 : 1] : lang === 'ceb' ? 'Kumusta ang atong kuryente?' : 'Kumusta ang kuryente natin?');
});
// The parol is a Christmas star lantern. Christmas in the Philippines starts in September.
$('parol').toggleAttribute('hidden', !((d) => d >= 901 || d <= 106)(today().md));

// ---- the plain answer in Filipino
const clock = (slot) => { const h = Math.floor(slot / 12), m = slot % 12 * 5, n = h % 12 || 12; return (n === 1 ? 'Ala-1' : 'Alas-' + n) + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 1 ? ' ng hatinggabi' : h < 6 ? ' ng madaling-araw' : h < 12 ? ' ng umaga' : h < 13 ? ' ng tanghali' : h < 18 ? ' ng hapon' : ' ng gabi'); };
const RESERVE = {plenty: ['malaki', 'Malaki'], little: ['manipis', 'Manipis'], tight: ['napakanipis', 'Napakanipis']}, reserve = (l) => RESERVE[l][1] + (l === 'tight' ? ' ng' : ' ang') + ' reserba'; // napaka- takes “ng”
live('sagot', (el) => {
  const all = friendly.levels(), now = state.slot === clockSlot(), one = state.isle !== 'all' && all && all.find((s) => s.k === state.isle); if (!all) { el.textContent = ''; return; }
  const short = (one ? [one] : all).filter((s) => s.level === 'short').map((s) => NAMES[s.k]), lead = (now ? 'Sa' : clock(state.slot) + ': sa') + ' tantiya namin, '; // the page's own reading, so DOE isn't named here
  el.textContent = lead + (short.length ? 'baka kapusin ng kuryente ang ' + at(short) : 'mukhang sapat ang kuryente' + (one ? ' sa ' + NAMES[one.k] : '')) + (friendly.oldDays() ? ', pero luma na ang datos' : '') + '.';
});
live('sagot-2', (el) => {
  const all = friendly.levels(), one = state.isle !== 'all' && all && all.find((s) => s.k === state.isle); el.textContent = ''; if (!all) return;
  if (one) { if (one.level !== 'short') el.textContent = reserve(one.level) + '.'; return; }
  const by = ['tight', 'little', 'plenty'].map((l) => [l, all.filter((s) => s.level === l).map((s) => NAMES[s.k])]).filter(([, a]) => a.length);
  el.textContent = by.map(([l, a], i) => i ? RESERVE[l][0] + ' sa ' + at(a) : reserve(l) + ' sa ' + at(a)).join('; ') + '.';
});

// ---- what the big number means for one person
const FAN = 60, half = (v) => { const n = Math.round(v * 2) / 2; return (Math.floor(n) || '') + (n % 1 ? '½' : ''); };
const fan = (part) => { const s = d3.create('svg').attr('viewBox', '0 0 24 24').attr('width', 24).attr('height', 24).attr('aria-hidden', 'true').style('opacity', part ? .38 : 1); s.append('circle').attr('cx', 12).attr('cy', 10).attr('r', 8.6); d3.range(3).forEach((i) => s.append('path').attr('class', 'talim').attr('d', 'M12 10C9 7.6 9.4 3.6 12 2.8 14.4 3.6 14.4 7 12 10Z').attr('transform', `rotate(${i * 120} 12 10)`)); s.append('path').attr('d', 'M12 18.6V22M8 22h8'); return s.node(); };
live('bawat-isa', (el) => {
  const r = isNow() ? cur() : null, p = rows('population'), n = d3.sum(p.filter((x) => state.isle === 'all' || x.grid === state.isle), (x) => x.people); el.hidden = !r || !n; if (el.hidden) return;
  const watts = demand(r) * 1e6 / n, fans = watts / FAN, box = document.createElement('span'), text = document.createElement('span'); box.className = 'fans'; box.append(...d3.range(Math.floor(Math.round(fans * 2) / 2)).map(() => fan()), ...(Math.round(fans * 2) % 2 ? [fan(true)] : []));
  text.textContent = 'That’s about ' + f0(Math.round(watts / 5) * 5) + ' watts for every ' + (state.isle === 'all' ? 'Filipino' : 'person in ' + NAMES[state.isle]) + ', like ' + half(fans) + (half(fans) === '1' ? ' electric fan' : ' electric fans') + ' (60 watts each) left on. It counts homes, offices, malls and factories.';
  el.replaceChildren(box, text);
});

// ---- the part of the day under the chart
const BUHAY = [[6, 'Madaling-araw', 'Fans, aircon and refrigerators often stay on while people sleep.'], [11, 'Umaga', 'Rice cookers, kettles and water pumps often start the day.'], [13, 'Tanghali', 'Aircon is often on in offices, schools and malls.'], [18, 'Hapon', 'Aircon, fans and office computers are often still on.'], [24, 'Gabi', 'Lights, TVs and rice cookers often come on at home.']];
live('buhay', (el) => { el.hidden = !isNow(); const [, name, text] = BUHAY.find(([h]) => state.slot / 12 < h) || BUHAY[4], b = document.createElement('b'); b.lang = 'fil'; b.textContent = name + '. '; el.replaceChildren(b, text); });

// ---- the weave band shows the island group picked
live('habi', (el) => { el.dataset.isle = state.isle; });
return {clock};
})();
