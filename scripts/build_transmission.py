"""Build the power line routes and substations from OpenStreetMap data.

    git clone --depth 1 https://github.com/OpenGridMap/transnet-models
    python scripts/build_transmission.py transnet-models/asia/philippines

The input is OpenGridMap's extract of OpenStreetMap for the Philippines, last
updated in April 2019. It writes:

    data/routes/luz.json, vis.json, min.json   mapped routes of lines and cables
    data/substations.json                      mapped substations
    data/lines.json                            adds "routed": true to a listed line whose route is mapped

OpenStreetMap data is under the ODbL 1.0, so these files are too.
"""
import heapq, json, math, pathlib, re, sys
from collections import defaultdict

SRC, DATA = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'data'
load = lambda name: json.loads((DATA / name).read_text(encoding='utf-8'))
KV = {'500000': 500, '230000': 230, '138000': 138, '115000': 115, '69000': 69, '60000': 69}
OPERATORS = {'MERALCO': 'Meralco', 'National Grid Corporation of the Philippines': 'NGCP', 'National Grid Corpoeation of the Philippines': 'NGCP',
             'National Grid Corporation - North Davao Branch': 'NGCP', 'National Power Corporation': 'NPC', 'NAPOCOR': 'NPC', 'Davao Light': 'Davao Light',
             'Penelco': 'Peninsula Electric Cooperative', 'Peninsula Electric Cooperative, Inc.': 'Peninsula Electric Cooperative', 'Surseco': 'SURSECO',
             'Daneco - Nea': 'DANECO', 'Ambulao Hydroelectric Power Plant': 'Ambuklao hydro plant',
             'Sagkahan national High School': '', 'LEYECO V Simangan Substation': 'LEYECO V', 'Clark Electric Distribution Corporation': 'Clark Electric Distribution Company',
             'Bohol Electric Cooperative, Inc.': 'Bohol Electric Cooperative', 'South Cotabato II Electric Cooperative Inc.': 'South Cotabato II Electric Cooperative'}
SKIP = {'Camp Aguinaldo Substation', 'PNP Substation'}  # inside military and police camps


def km(a, b):
    p, q = math.radians(a[1]), math.radians(b[1])
    return 12742 * math.asin(math.sqrt(math.sin((q - p) / 2) ** 2 + math.cos(p) * math.cos(q) * math.sin(math.radians(b[0] - a[0]) / 2) ** 2))


def points(wkt):
    return [tuple(map(float, x.split())) for x in re.search(r'\(+([^()]*)', wkt).group(1).split(',')]


def tags(text):
    found = re.findall(r'"([^"]+)"=>"([^"]*)"', text)
    if found:
        return dict(found)
    flat = [a or b for a, b in re.findall(r"'([^']*)'|\"([^\"]*)\"", text)]
    return dict(zip(flat[::2], flat[1::2]))


def simplify(p, tol):
    """Douglas-Peucker, in degrees."""
    if len(p) < 3:
        return p
    (x0, y0), (x1, y1) = p[0], p[-1]
    dx, dy = x1 - x0, y1 - y0
    n = dx * dx + dy * dy
    far, at = 0, 0
    for i, (x, y) in enumerate(p[1:-1], 1):
        t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / n)) if n else 0
        d = math.hypot(x - x0 - t * dx, y - y0 - t * dy)
        if d > far:
            far, at = d, i
    return simplify(p[:at + 1], tol)[:-1] + simplify(p[at:], tol) if far > tol else [p[0], p[-1]]


def operator(t):
    names = [OPERATORS.get(x.strip(), x.strip()) for x in t.get('operator', '').split(';') if x.strip()]
    return ' and '.join(dict.fromkeys(names))


# ---- read every line and substation once
lines, stations = {}, {}
for relation in json.loads((SRC / 'relations.json').read_text()):
    for m in relation['members']:
        (lines if m['type'] in ('line', 'cable', 'minor_line') else stations)[m['id']] = m
for name, into in (('lines_missing_data.json', lines), ('stations_missing_data.json', stations)):
    for m in json.loads((SRC / name).read_text()):
        into.setdefault(m['id'], m)

known = [(r['lon'], r['lat'], r['grid']) for f in ('stations.json', 'offgrid_plants.json', 'microgrids.json') for r in load(f)]
grid_at = lambda x, y: min(known, key=lambda r: (r[0] - x) ** 2 + (r[1] - y) ** 2)[2]

ways = []
for m in lines.values():
    p = points(m['geom'])
    ways.append({'kv': KV.get(m['voltage'], 0), 'local': m['type'] == 'minor_line' or (m['voltage'] not in KV and m['voltage'] != 'None'),
                 'sea': tags(m['tags']).get('location') == 'underwater', 'p': p, 'km': sum(map(km, p, p[1:]))})

# ---- routes
out = defaultdict(list)
for w in ways:
    if w['km'] < .15:
        continue
    mid, p = w['p'][len(w['p']) // 2], simplify(w['p'], .0006)
    row = {'kv': w['kv'], 'km': round(w['km'], 1), 'pts': [[round(x, 4), round(y, 4)] for x, y in p]}
    if w['local']:
        row['local'] = True
    if w['sea']:
        row['sea'] = True
    out[grid_at(*mid)].append(row)
(DATA / 'routes').mkdir(exist_ok=True)
for grid, rows in out.items():
    rows = [{'grid': grid, **r} for r in sorted(rows, key=lambda r: (-r['kv'], -r['km']))]
    (DATA / 'routes' / f'{grid}.json').write_text('[\n' + ',\n'.join(json.dumps(r, separators=(',', ':')) for r in rows) + '\n]\n', encoding='utf-8')

# ---- substations
subs = []
for m in stations.values():
    if m['type'] not in ('substation', 'sub_station', 'station') or m['name'] in SKIP:
        continue
    kv = sorted({34.5 if v == '345000' else round(int(v) / 1000, 1) for v in re.findall(r'\d+', m['voltage'] or '')}, reverse=True)
    kv = [int(v) if v == int(v) else v for v in kv if v >= 1]
    who, lon, lat = operator(tags(m['tags'])), round(float(m['lon']), 4), round(float(m['lat']), 4)
    name = '' if m['name'] in ('None', 'Power House') else re.sub(r'\s*(Power )?(Substation|Sub-?\s?station)\s*$', '', m['name'], flags=re.I).strip()
    name = name.replace('National Grid Corporation of the Philippines - ', '').replace('National Grid Corporation of the Philippines', 'NGCP')
    if name.endswith('Power Plant') or 'Pulangi' in name:
        name = name.replace('National Power Corporation ', '').replace(' Power Plant', '') + ' switchyard'
    subs.append({'name': name, 'kv': kv, 'operator': who, 'lat': lat, 'lon': lon, 'grid': grid_at(lon, lat)})
subs.sort(key=lambda s: (-max(s['kv'], default=0), s['name'] == '', s['name'], s['lat']))
seen, kept = [], []
for s in subs:  # the same yard is sometimes mapped twice
    if any(km((s['lon'], s['lat']), (o['lon'], o['lat'])) < .25 and (not s['name'] or s['name'] == o['name']) for o in kept):
        continue
    kept.append(s)
(DATA / 'substations.json').write_text('[\n' + ',\n'.join(json.dumps({'id': f's{i}', **s}, ensure_ascii=False) for i, s in enumerate(kept)) + '\n]\n', encoding='utf-8')

# ---- which listed NGCP lines have a mapped route: look for a path of the same voltage, allowing small gaps
q4 = lambda a: (round(a[0], 4), round(a[1], 4))
# Several 230 kV lines, mostly in Mindanao, were built to 230 kV but mapped at the 138 kV they ran on
same = lambda way, line: way != 69 and (not way or way == line or {way, line} == {138, 230})
samples = defaultdict(list)
for w in ways:
    if not w['local'] and w['kv'] != 69:
        for a, b in zip(w['p'], w['p'][1:]):
            n = max(1, int(km(a, b)))
            for i in range(n + 1):
                x = a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n
                samples[int(x[0] * 10), int(x[1] * 10)].append((x, w['kv']))


def alongside(line, reach=6):
    """The share of a straight line that has a mapped line of the same voltage near it."""
    a, b = line['pts'][0], line['pts'][-1]
    n = max(2, int(km(a, b) / 3))
    spots = [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n + 1)]
    near = lambda p: any(same(v, line['kv']) and km(p, x) < reach for i in (-1, 0, 1) for j in (-1, 0, 1) for x, v in samples.get((int(p[0] * 10) + i, int(p[1] * 10) + j), []))
    return sum(map(near, spots)) / len(spots)


def routed(line):
    a, b = line['pts'][0], line['pts'][-1]
    straight, graph, ends = km(a, b), defaultdict(list), defaultdict(list)
    for w in ways:
        if w['local'] or not same(w['kv'], line['kv']):
            continue
        p = [q4(x) for x in w['p']]
        for e in {p[0], p[-1]}:
            ends[int(e[0] * 20), int(e[1] * 20)].append(e)
        for x, y in zip(p, p[1:]):
            graph[x].append((y, km(x, y))); graph[y].append((x, km(x, y)))
    close = lambda c: {n: km(n, c) for n in graph if abs(n[0] - c[0]) < .07 and abs(n[1] - c[1]) < .07 and km(n, c) < 7}
    goal, heap, done, tips = close(b), [(d * 1.5, n) for n, d in close(a).items()], set(), {e for v in ends.values() for e in v}
    heapq.heapify(heap)
    while heap:
        d, n = heapq.heappop(heap)
        if n in done:
            continue
        done.add(n)
        if d > 1.5 * straight + 10:
            return False
        if n in goal:
            return True
        for m, c in graph[n]:
            if m not in done:
                heapq.heappush(heap, (d + c, m))
        if n in tips:
            cx, cy = int(n[0] * 20), int(n[1] * 20)
            for m in (e for i in (-1, 0, 1) for j in (-1, 0, 1) for e in ends.get((cx + i, cy + j), [])):
                gap = km(n, m)
                if m not in done and gap < 5:
                    heapq.heappush(heap, (d + gap * (1.2 if gap < 1 else 2), m))
    return False


listed = load('lines.json')
for line in listed:
    line.pop('routed', None)
    if routed(line) or alongside(line) >= .95:
        line['routed'] = True
(DATA / 'lines.json').write_text('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in listed) + '\n]\n', encoding='utf-8')
by = defaultdict(float)
for rows in out.values():
    for r in rows:
        by['local' if r.get('local') else r['kv']] += r['km']
print({k: round(v) for k, v in by.items()}, 'km;', len(kept), 'substations;', sum(1 for r in listed if r.get('routed')), 'of', len(listed), 'listed lines have a mapped route')
