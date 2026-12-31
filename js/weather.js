/* Live weather on the map: wind streaks and a light haze for cloud, plus conditions at the biggest wind and solar farms.
   Open-Meteo (https://open-meteo.com), CC BY 4.0, free for non-commercial pages. Needs map.js and wall.js.
   If the request fails, the map simply shows no weather. */
(() => {
const $ = (id) => document.getElementById(id), LON = d3.range(116, 128.1, 2), LAT = d3.range(4, 22.1, 2), KEEP = 'ph-grid-weather', AGE = 20 * 6e4;
const SITES = [['Burgos', 'Wind', 'Ilocos Norte'], ['Pililla', 'Wind', 'Rizal'], ['San Lorenzo, Guimaras', 'Wind', 'Guimaras'], ['San Marcelino', 'Solar', 'Zambales'], ['Laoag Solar, Aguilar', 'Solar', 'Pangasinan'], ['Helios, Cadiz', 'Solar', 'Negros Occidental']];
let grid = null, on = !matchMedia('(prefers-reduced-motion: reduce)').matches, frame = 0, seen = true;

async function get() {
  try { const c = JSON.parse(sessionStorage.getItem(KEEP)); if (c && Date.now() - c.at < AGE) return c; } catch (e) { /* no storage */ }
  const st = dash.data('stations').data || [], sites = SITES.map(([n, f, p]) => { const r = st.find((x) => x.name === n && x.fuel === f); return r && {name: n.replace(', Aguilar', '').replace('Helios, ', '').replace(', Guimaras', ''), fuel: f, place: p, mw: r.mw, lat: r.lat, lon: r.lon}; }).filter(Boolean);
  const pts = [...LAT.flatMap((a) => LON.map((o) => [a, o])), ...sites.map((s) => [s.lat, s.lon])];
  const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + pts.map((p) => p[0]).join() + '&longitude=' + pts.map((p) => p[1]).join() + '&current=wind_speed_10m,wind_direction_10m,cloud_cover,is_day&wind_speed_unit=ms&timezone=Asia%2FManila', AbortSignal.timeout ? {signal: AbortSignal.timeout(15000)} : {});
  if (!r.ok) throw new Error('Open-Meteo answered ' + r.status);
  const all = await r.json(); if (!Array.isArray(all) || all.length !== pts.length || all.some((x) => !x.current || !isFinite(x.current.wind_speed_10m))) throw new Error('Unexpected answer from Open-Meteo');
  const cells = all.map(({current: c}) => { const a = c.wind_direction_10m * Math.PI / 180; return [-c.wind_speed_10m * Math.sin(a), -c.wind_speed_10m * Math.cos(a), c.cloud_cover]; }), n = LAT.length * LON.length;
  const out = {at: Date.now(), time: all[0].current.time.slice(11, 16), cells: cells.slice(0, n), sites: sites.map((s, i) => { const c = all[n + i].current; return {...s, wind: c.wind_speed_10m, from: c.wind_direction_10m, cloud: c.cloud_cover, day: !!c.is_day}; })};
  try { sessionStorage.setItem(KEEP, JSON.stringify(out)); } catch (e) { /* no storage */ }
  return out;
}
// wind and cloud at any point, blended from the four nearest grid points
function at(lon, lat) {
  const x = Math.max(0, Math.min(LON.length - 1.001, (lon - LON[0]) / 2)), y = Math.max(0, Math.min(LAT.length - 1.001, (lat - LAT[0]) / 2)), i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, c = grid.cells, w = LON.length, q = (k) => (c[j * w + i][k] * (1 - a) + c[j * w + i + 1][k] * a) * (1 - b) + (c[(j + 1) * w + i][k] * (1 - a) + c[(j + 1) * w + i + 1][k] * a) * b;
  return [q(0), q(1), q(2)];
}
const wind = $('wx-wind'), cloud = $('wx-cloud'); let W = 0, H = 0, bits = [];
function size() {
  W = mapView.W || 0; H = mapView.H || 0; const d = Math.min(2, devicePixelRatio || 1);
  [wind, cloud].forEach((c) => { c.width = W * d; c.height = H * d; c.style.width = W + 'px'; c.style.height = H + 'px'; c.getContext('2d').setTransform(d, 0, 0, d, 0, 0); });
  bits = d3.range(Math.round(Math.min(420, W * H / 700))).map(() => fresh(true));
}
const fresh = (any) => ({x: Math.random() * W, y: Math.random() * H, n: any ? Math.random() * 70 : 0, end: 50 + Math.random() * 60});
function haze() {
  const g = cloud.getContext('2d'); g.clearRect(0, 0, W, H); if (!grid || !W) return;
  const w = 26, h = Math.round(26 * H / W), small = document.createElement('canvas'); small.width = w; small.height = h; const s = small.getContext('2d'), im = s.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const [lon, lat] = mapView.lonlat([(i + .5) * W / w, (j + .5) * H / h]), v = at(lon, lat)[2] / 100, k = (j * w + i) * 4; im.data[k] = 150; im.data[k + 1] = 170; im.data[k + 2] = 215; im.data[k + 3] = 62 * v * v; }
  s.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(small, 0, 0, W, H);
}
function step(g, long) {
  g.strokeStyle = 'rgba(205,222,255,.55)'; g.lineWidth = 1; g.beginPath();
  bits.forEach((b, i) => {
    const [u, v] = at(...mapView.lonlat([b.x, b.y])), x = b.x + u * .17 * long, y = b.y - v * .17 * long; g.moveTo(b.x, b.y); g.lineTo(x, y); b.x = x; b.y = y; b.n += 1;
    if (b.n > b.end || x < 0 || y < 0 || x > W || y > H) bits[i] = fresh();
  });
  g.stroke();
}
let last = 0;
function tick(t) {
  frame = 0; if (!on || !seen || !grid || document.hidden) return; frame = requestAnimationFrame(tick);
  if (t - last < 32) return; last = t; const g = wind.getContext('2d'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = 'rgba(0,0,0,.92)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; step(g, 1);
}
const go_ = () => { if (!frame && on && seen && grid && !document.hidden) frame = requestAnimationFrame(tick); };
const still = () => { const g = wind.getContext('2d'); g.clearRect(0, 0, W, H); if (grid && W) step(g, 9); }; // short fixed streaks when motion is off
mapView.onMove = () => { if (!grid) return; if (mapView.W !== W || mapView.H !== H) size(); wind.getContext('2d').clearRect(0, 0, W, H); haze(); if (on) go_(); else { bits = bits.map(() => fresh()); still(); } };
$('wind').addEventListener('click', () => { on = !on; label(); if (on) go_(); else still(); });
const label = () => { $('wind').textContent = on ? 'Stop the wind' : 'Move the wind'; $('wind').setAttribute('aria-pressed', String(on)); };
document.addEventListener('visibilitychange', go_); new IntersectionObserver((e) => { seen = e[0].isIntersecting; go_(); }).observe($('map'));

const compass = (d) => ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round(d / 45) % 8], strength = (v) => v < 3 ? 'light' : v < 7 ? 'moderate' : v < 11 ? 'fresh' : 'strong';
function list(w) {
  const row = (s) => {
    const li = document.createElement('li'), n = document.createElement('span'), v = document.createElement('b'), sm = document.createElement('small'), bar = document.createElement('i'), fill = document.createElement('i'), isWind = s.fuel === 'Wind', side = document.createElement('span');
    n.append(s.name, sm); sm.textContent = s.place + ', ' + f0(s.mw) + ' MW'; fill.style.width = (isWind ? Math.min(100, s.wind / 15 * 100) : s.day ? 100 - s.cloud : 0) + '%'; fill.className = isWind ? 'w' : 's'; bar.className = 'wx-bar'; bar.append(fill); v.textContent = isWind ? f1(s.wind) + ' m/s' : s.day ? f0(s.cloud) + '% cloud' : 'Dark';
    const how = document.createElement('small'); how.textContent = isWind ? strength(s.wind) + ', from the ' + compass(s.from) : s.day ? (s.cloud < 30 ? 'mostly clear' : s.cloud < 70 ? 'partly cloudy' : 'mostly cloudy') : 'sun is down'; side.append(v, how); li.append(mark(s.fuel), n, bar, side); return li;
  };
  const ul = document.createElement('ul'); ul.className = 'wx-list'; ul.append(...w.sites.map(row)); const p = document.createElement('p'); p.className = 'wl-lab'; p.textContent = 'At ' + w.time + ' today'; $('wx').replaceChildren(p, ul);
}
async function load() {
  try {
    grid = await get(); size(); haze(); list(grid); label(); $('wind-note').hidden = false; $('wind-say').textContent = 'Streaks show the wind and haze shows cloud at ' + grid.time + ' (Open-Meteo).';
    const top = d3.greatest(grid.sites.filter((s) => s.fuel === 'Wind'), (s) => s.wind); if (top && !load.said) { load.said = true; wall.note('Now', 'Wind at ' + top.name + ', ' + top.place + ': ' + f1(top.wind) + ' m/s, ' + strength(top.wind) + '.'); }
    if (on) go_(); else still();
  } catch (e) { console.info('Weather: ' + e.message); if (!grid) { const p = document.createElement('p'); p.className = 'pg-sub'; p.textContent = 'The weather didn’t load. Please try again later.'; $('wx').replaceChildren(p); } }
}
let begun = false; dash.onData(() => { if (begun || !(dash.data('stations').data || []).length) return; begun = true; setTimeout(load, 300); setInterval(() => { if (!document.hidden) { try { sessionStorage.removeItem(KEEP); } catch (e) { /* no storage */ } load(); } }, 30 * 6e4); });
})();
