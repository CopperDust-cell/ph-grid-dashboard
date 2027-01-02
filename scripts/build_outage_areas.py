"""Build the town shapes and utility areas for the brownout map.

    git clone --depth 1 https://github.com/jmrec/beacon
    git clone --depth 1 https://github.com/faeldon/philippines-json-maps
    python scripts/build_outage_areas.py beacon philippines-json-maps

Beacon (MIT, Juan Miguel Recondo) lists which towns each utility serves. The shapes are James Faeldon's low-resolution
maps (MIT) of the NAMRIA and PSA boundaries shared by OCHA (CC BY-IGO). No outage data is read or saved here.
"""
import json, pathlib, sys
from collections import defaultdict

BEACON, MAPS = map(pathlib.Path, sys.argv[1:3])
OUT = pathlib.Path(__file__).parent.parent / 'data' / 'outages'
REGION = {'01': 'Ilocos Region', '02': 'Cagayan Valley', '03': 'Central Luzon', '04': 'Calabarzon', '05': 'Bicol Region', '06': 'Western Visayas', '07': 'Central Visayas', '08': 'Eastern Visayas', '09': 'Zamboanga Peninsula and Sulu',
          '10': 'Northern Mindanao', '11': 'Davao Region', '12': 'Soccsksargen', '13': 'Metro Manila', '14': 'Cordillera', '16': 'Caraga', '17': 'Mimaropa', '18': 'Negros Island and Siquijor', '19': 'Bangsamoro'}


def today(code):
    """Beacon uses the codes of mid-2024. Sulu has moved region since, and Manila's districts share one shape here."""
    return '09066' + code[5:] if code.startswith('19066') else '1380600000' if code.startswith('13806') else code


def province(name):
    return 'Metro Manila' if name.startswith('NCR') else 'Basilan' if name.startswith('City of Isabela') else name


def rings(topo, geometry):
    (sx, sy), (tx, ty) = topo['transform']['scale'], topo['transform']['translate']

    def arc(i):
        x = y = 0
        pts = []
        for dx, dy in topo['arcs'][i if i >= 0 else ~i]:
            x, y = x + dx, y + dy
            pts.append((round((x * sx + tx) * 1000), round((y * sy + ty) * 1000)))
        return pts if i >= 0 else pts[::-1]
    polygons = {'Polygon': lambda: [geometry['arcs']], 'MultiPolygon': lambda: geometry['arcs']}.get(geometry['type'], list)()
    for polygon in polygons:
        ring = []
        for i in polygon[0]:
            for p in arc(i):
                if not ring or ring[-1] != p:
                    ring.append(p)
        if len(ring) > 3:
            yield ring


def area(r):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1]))) / 2


def packed(ring):
    ring = ring[:-1] if ring[0] == ring[-1] else ring
    return [v for k, p in enumerate(ring) for v in ((p[0], p[1]) if not k else (p[0] - ring[k - 1][0], p[1] - ring[k - 1][1]))]


utilities = [u for u in json.loads((BEACON / 'src/data/utilities.json').read_text(encoding='utf-8')) if u.get('active')]
serves = defaultdict(list)
for k, u in enumerate(utilities):
    for code in {today(c) for c in u['municipalities']}:
        serves[code].append(k)
provinces = {}
for f in (MAPS / 'latest/topojson/regions/lowres').glob('*.json'):
    for o in json.loads(f.read_text(encoding='utf-8'))['objects'].values():
        provinces.update({g['properties']['adm2_psgc']: g['properties']['adm2_en'] for g in o['geometries']})
towns, middle = defaultdict(list), {}
for f in sorted((MAPS / 'latest/topojson/provdists/lowres').glob('*.json')):
    topo = json.loads(f.read_text(encoding='utf-8'))
    for g in next(iter(topo['objects'].values()))['geometries']:
        code, p = f"{g['properties']['adm3_psgc']:010d}", g['properties']
        shapes = sorted(rings(topo, g), key=area, reverse=True)
        if not shapes:
            continue
        shapes = [s for s in shapes if s is shapes[0] or area(s) > 400]  # leave out islets under about 5 square km
        xs, ys = [q[0] for q in shapes[0]], [q[1] for q in shapes[0]]
        middle[code] = ((min(xs) + max(xs)) / 2000, (min(ys) + max(ys)) / 2000)
        row = [code, p['adm3_en'].replace('City of ', '') + (' City' if p['adm3_en'].startswith('City of ') else ''), province(provinces.get(p['adm2_psgc'], '')), serves.get(code, []), [packed(s) for s in shapes]]
        towns[code[:2]].append(row)
missing = sorted(set(serves) - set(middle))
OUT.mkdir(exist_ok=True)
FILES = [['01', '02', '03', '14'], ['04', '13', '17'], ['05', '08'], ['06', '07', '18'], ['09', '11', '12', '19'], ['10', '16']]  # each stays under 64 KB
assert sorted(sum(FILES, [])) == sorted(towns)
for k, group in enumerate(FILES, 1):
    text = '[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for region in group for r in towns[region]) + '\n]\n'
    (OUT / f'towns-{k}.json').write_text(text, encoding='utf-8')
    print(f'towns-{k}.json', sum(len(towns[r]) for r in group), 'towns', len(text.encode()), 'bytes')
rows = []
for k, u in enumerate(utilities):
    codes = [c for c in {today(c) for c in u['municipalities']} if c in middle]
    regions = defaultdict(int)
    for c in codes:
        regions[c[:2]] += 1
    at = [round(sum(middle[c][i] for c in codes) / len(codes), 2) for i in (0, 1)]
    at = min((middle[c] for c in codes), key=lambda m: (m[0] - at[0]) ** 2 + (m[1] - at[1]) ** 2)
    rows.append({'id': u['id'], 'short': u['shortName'], 'name': u['name'], 'regions': sorted(regions, key=lambda r: -regions[r]), 'towns': len(codes), 'at': [round(v, 2) for v in at], 'planned_only': not u['capabilities']['unscheduled']})
(OUT / 'utilities.json').write_text('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rows) + '\n]\n', encoding='utf-8')
(OUT / 'regions.json').write_text(json.dumps(REGION, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print(len(rows), 'utilities;', sum(len(t) for t in towns.values()), 'towns;', 'codes without a shape:', missing)
