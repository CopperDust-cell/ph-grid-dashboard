/* “Why is this dashboard important to the common people?”: messages from the two developers, above “More details”.
   It must run before explore.js, which puts it in the section bar. Juan Miguel Recondo's message is in his own words. */
(() => {
const board = document.querySelector('.board'); if (!board) return;
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const button = (text, fn) => { const b = make('button', 'why-go', text); b.type = 'button'; b.addEventListener('click', fn); return b; };
const view = (k) => () => { area.view(k); area.pick(area.name, true); };
const box = make('section', 'why'), head = make('h2', '', 'Why is this dashboard important to the common people?'), fil = make('span', 'fil', 'Bakit mahalaga ang dashboard na ito sa karaniwang mamamayan?'), line = make('div', 'why-line');
box.id = 'why'; head.id = 'why-h'; fil.lang = 'fil'; box.setAttribute('aria-labelledby', 'why-h'); head.append(fil); box.append(head, line);

function message(name, role, paragraphs) {
  const a = make('article', 'why-tarp'), h = make('h3', '', 'From ' + name); h.append(make('span', '', role));
  a.append(h, ...paragraphs.map((t) => make('p', '', t))); line.append(a); return a;
}
message('Juan Miguel Recondo', 'Developer of Beacon', [
  'Outages are more than an inconvenience. They’re tied to weather, power supply, and infrastructure, and they affect livelihoods, health, and education. Yet advisories are scattered everywhere, and it takes work to find the ones that will affect you, or already have. Beacon brings them together on one map, so people can see at a glance what’s happening in their area and understand the bigger picture.'
]).append(button('See brownouts near you', () => brownout.go()));
const mine = message('Aldrich Fenix', 'Designer of this dashboard', [
  'Electricity is part of our society and our daily lives. The Philippine grid and its services should serve the people first, above anything else.',
  'This page brings public information about the grid together, so anyone can follow it. It can help people check that maintenance and outages are reported openly, and ask for a clear explanation when prices suddenly change.',
  'It also shows our energy mix as the country moves from coal to renewables. Relying less on imported coal can help soften price swings.'
]);
const list = make('dl'); mine.append(make('h4', '', 'Who it can help'), list);
[['The public', 'Know how the grid is doing, and what electricity costs where you live.', 'See prices by province', () => prices.pick(prices.name, true)],
  ['LGUs', 'Know the plants, lines and hazards in your own province.', 'Open the LGU view', view('lgu')],
  ['Business owners', 'Look for opportunities that can also help the economy.', 'Open the business view', view('biz')],
  ['Investors', 'See the energy projects on DOE’s lists that could speed up our energy security and benefit the common people.', 'Open the investor view', view('inv')]
].forEach(([who, text, go, fn]) => { const dd = make('dd', '', text + ' '); dd.append(button(go, fn)); list.append(make('dt', '', who), dd); });
board.before(box);
})();
