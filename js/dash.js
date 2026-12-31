/* A small runtime for the dashboard.
 *
 * It loads every file listed in data/datasets.json, works out the derived
 * tables, and redraws the page whenever the data or the window size changes.
 *
 *   dash.calc(id, {inputs, fn})   a table worked out from other tables
 *   dash.data(id)                 {status: 'ok' | 'missing' | 'error', data}
 *   dash.draw(name, how)          how to fill every [data-draw="name"] element:
 *                                 a function(el), or {mount(el), update(el, made)}
 *   dash.draw(name)               redraw one of them
 *   dash.onData(fn)               run fn after every load
 *   readingStore                  NGCP readings added in this browser
 */
(() => {
  const raw = new Map(), calcs = new Map(), drawings = new Map(), listeners = [];
  let made = new WeakMap(), worked = new Map(), loaded = false;

  function data(id) {
    if (raw.has(id)) return raw.get(id);
    if (!calcs.has(id)) return {status: 'missing', data: []};
    if (!worked.has(id)) {
      const c = calcs.get(id), inputs = c.inputs.map(data);
      let out;
      if (inputs.some((g) => g.status === 'error')) out = {status: 'error', data: []};
      else {
        try { out = {status: 'ok', data: c.fn(...inputs.map((g) => g.data))}; }
        catch (e) { console.error('Could not work out "' + id + '"', e); out = {status: 'error', data: []}; }
      }
      worked.set(id, out);
    }
    return worked.get(id);
  }

  function drawOne(name) {
    const how = drawings.get(name);
    if (!how) return;
    document.querySelectorAll('[data-draw="' + name + '"]').forEach((el) => {
      if (el.closest('details.grp:not([open]) > .grp-in')) return; // closed groups are drawn when they open
      try {
        if (typeof how === 'function') { how(el); return; }
        if (!made.has(el)) { el.replaceChildren(); made.set(el, how.mount ? how.mount(el) : undefined); }
        if (how.update) how.update(el, made.get(el));
      } catch (e) { console.error('Could not draw "' + name + '"', e); }
    });
  }

  function drawAll() {
    if (!loaded) return;
    listeners.forEach((fn) => fn());
    drawings.forEach((how, name) => drawOne(name));
  }

  const list = (json) => Array.isArray(json) ? json : json.rows || [];
  async function load() {
    const sets = await (await fetch('data/datasets.json')).json();
    await Promise.all(sets.map(async (s) => {
      try {
        const parts = await Promise.all([s.file].flat().map(async (file) => {
          const r = await fetch('data/' + file);
          if (!r.ok) throw new Error(file + ' answered ' + r.status);
          return list(await r.json());
        }));
        raw.set(s.id, {status: 'ok', data: parts.flat()});
      } catch (e) {
        if (!s.optional) console.error('Could not load ' + s.file, e);
        raw.set(s.id, {status: s.optional ? 'missing' : 'error', data: []});
      }
    }));
    raw.set('saved', {status: 'ok', data: readingStore.all()});
    // The "Past day" view needs the optional market file, so it stays hidden without one.
    document.documentElement.classList.toggle('no-market', !data('rtd').data.length);
    loaded = true;
    drawAll();
  }

  const KEY = 'ph-grid-readings';
  window.readingStore = {
    all() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } },
    write(rows) {
      localStorage.setItem(KEY, JSON.stringify(rows));
      raw.set('saved', {status: 'ok', data: rows}); worked = new Map(); drawAll();
    },
    add(row) { this.write([...this.all(), {...row, id: Date.now().toString(36)}]); },
    remove(id) { this.write(this.all().filter((r) => r.id !== id)); }
  };

  window.dash = {
    calc(id, c) { calcs.set(id, c); },
    data,
    draw(name, how) { if (how) drawings.set(name, how); else if (loaded) drawOne(name); },
    onData(fn) { listeners.push(fn); }
  };

  let wait;
  addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(drawAll, 150); });
  document.addEventListener('DOMContentLoaded', () => load().catch((e) => {
    console.error(e);
    document.getElementById('load-error').hidden = false;
  }));
})();
