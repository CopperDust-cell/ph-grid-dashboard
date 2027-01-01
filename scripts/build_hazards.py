"""Build the hazard layers and the province outlines, and measure every mapped site against them.

    pip install shapely
    python scripts/build_hazards.py FOLDER

FOLDER holds three downloads:

    faults.geojson   GEM Global Active Faults, CC BY-SA 4.0
                     https://github.com/GEMScienceTools/gem-global-active-faults  (geojson/gem_active_faults_harmonized.geojson)
    ibtracs_wp.csv   NOAA IBTrACS v04r01, Western Pacific, US government data with full and open access
                     https://www.ncei.noaa.gov/products/international-best-track-archive  (ibtracs.WP.list.v04r01.csv)
    admin1.geojson   Natural Earth 1:10m provinces, public domain
                     https://github.com/nvkelso/natural-earth-vector  (geojson/ne_10m_admin_1_states_provinces.geojson)

data/volcanoes.json is typed from PHIVOLCS' own table and is only read here. It writes:

    data/faults.json, data/provinces.json
    data/typhoons/2004-2013.json, 2014-2024.json
    data/exposure/plants.json   plants and projects   }  province, nearest fault, nearest active volcano,
    data/exposure/others.json   everything else       }  and typhoons whose typhoon-force winds reached it

Run it again after changing plants, projects, off-grid sites or substations.
"""
import csv, json, math, pathlib, re, sys
from collections import defaultdict
from shapely.geometry import LineString, Point, shape
from shapely.ops import nearest_points, unary_union

SRC, DATA = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'data'
load = lambda name: json.loads((DATA / name).read_text(encoding='utf-8'))
FIRST, LAST = 2004, 2024  # the years with wind sizes in every typhoon season
# International name and year: PAGASA's name
LOCAL = {2004: 'MINDULLE Igme MUIFA Unding NANMADOL Yoyong', 2006: 'CHANCHU Caloy XANGSANE Milenyo CIMARON Paeng CHEBI Queenie DURIAN Reming UTOR Seniang', 2007: 'MITAG Mina',
         2008: 'HALONG Cosme FENGSHEN Frank NURI Karen HAGUPIT Nina', 2009: 'CHAN-HOM Emong PARMA Pepeng MIRINAE Santi', 2010: 'MEGI Juan', 2011: 'NANMADOL Mina NESAT Pedring NALGAE Quiel',
         2012: 'BOPHA Pablo', 2013: 'USAGI Odette UTOR Labuyo NARI Santi KROSA Vinta HAIYAN Yolanda', 2014: 'RAMMASUN Glenda KALMAEGI Luis HAGUPIT Ruby', 2015: 'NOUL Dodong KOPPU Lando MELOR Nona',
         2016: 'MERANTI Ferdie SARIKA Karen HAIMA Lawin NOCK-TEN Nina', 2018: 'MANGKHUT Ompong YUTU Rosita', 2019: 'KALMAEGI Ramon KAMMURI Tisoy PHANFONE Ursula', 2020: 'VONGFONG Ambo MOLAVE Quinta GONI Rolly VAMCO Ulysses',
         2021: 'CONSON Jolina CHANTHU Kiko RAI Odette', 2022: 'MA-ON Florita NORU Karding', 2023: 'DOKSURI Egay SAOLA Goring', 2024: 'KRATHON Julian KONG-REY Leon YINXING Marce TORAJI Nika MAN-YI Pepito'}
LOCAL = {(y, a[i]): a[i + 1] for y, s in LOCAL.items() for a in [s.split()] for i in range(0, len(a), 2)}
NAMES = {'Compostela Valley': 'Davao de Oro', 'Maguindanao': 'Maguindanao del Norte and del Sur', 'Davao del Sur': 'Davao del Sur and Davao Occidental', 'Surigao del Norte': 'Surigao del Norte and Dinagat Islands',
         'Zamboanga del Sur': 'Zamboanga del Sur and Zamboanga City', 'Mindoro Occidental': 'Occidental Mindoro', 'Mindoro Oriental': 'Oriental Mindoro'}
# Chartered cities, drawn separately by Natural Earth, go with the province around them
CITY = {'Angeles': 'Pampanga', 'Bacolod': 'Negros Occidental', 'Baguio': 'Benguet', 'Butuan': 'Agusan del Norte', 'Cagayan de Oro': 'Misamis Oriental', 'Dagupan': 'Pangasinan', 'Davao': 'Davao del Sur',
        'General Santos': 'South Cotabato', 'Iligan': 'Lanao del Norte', 'Lapu-Lapu': 'Cebu', 'Lucena': 'Quezon', 'Mandaue': 'Cebu', 'Naga': 'Camarines Sur', 'Olongapo': 'Zambales', 'Ormoc': 'Leyte',
        'Puerto Princesa': 'Palawan', 'Santiago': 'Isabela', 'Tacloban': 'Leyte', 'Zamboanga': 'Zamboanga del Sur'}
MINDANAO = ('IX', 'X', 'XI', 'XII', 'XIII', 'ARMM')
TEXT = {'Laguna de Bay': 'Laguna', 'Cotabato': 'Cotabato', 'Zamboanga': 'Zamboanga del Sur and Zamboanga City', 'Davao Occidental': 'Davao del Sur and Davao Occidental', 'Maguindanao': 'Maguindanao del Norte and del Sur'}


def save(name, rows):
    path = DATA / name
    path.parent.mkdir(exist_ok=True)
    path.write_text('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows) + '\n]\n', encoding='utf-8')
    print(name, len(rows), 'rows', path.stat().st_size, 'bytes')


def flat(lat, lon, lat0):
    """Kilometres east and north on a local plane, good to well under 1% over these distances."""
    return lon * math.cos(math.radians(lat0)) * 111.32, lat * 110.574


def km_to(lat, lon, line):
    here = Point(flat(lat, lon, lat))
    return here.distance(LineString([flat(b, a, lat) for a, b in line]))


# ---- faults
faults = []
for f in json.loads((SRC / 'faults.geojson').read_text(encoding='utf-8'))['features']:
    if f['properties'].get('catalog_name') != 'philippines':
        continue
    line = shape(f['geometry']).simplify(.002)
    faults.append({'name': f['properties']['name'].replace('Sytem', 'System').replace('Southermost', 'Southernmost'), 'slip': f['properties'].get('slip_type') or '', 'pts': [[round(x, 3), round(y, 3)] for x, y in line.coords]})
faults.sort(key=lambda r: (r['name'], r['pts'][0]))

# ---- provinces
parts, region = defaultdict(list), {}
for f in json.loads((SRC / 'admin1.geojson').read_text(encoding='utf-8'))['features']:
    p = f['properties']
    if p.get('admin') != 'Philippines':
        continue
    name = p['name']
    if 'National Capital' in p['region']:
        name = 'Metro Manila'
    elif p['type_en'] != 'Province':
        name = {'Cebu': 'Cebu', 'Iloilo': 'Iloilo', 'Cotabato': 'Maguindanao'}.get(name) or CITY[name]
    name = NAMES.get(name, name)
    parts[name].append(shape(f['geometry']).buffer(0))
    region.setdefault(name, re.search(r'\((?:Region )?([^)]+)\)', p['region'] + ' (NCR)').group(1))
area = {n: unary_union(g) for n, g in sorted(parts.items())}
VIS = {'Western Visayas', 'Central Visayas', 'Eastern Visayas'}
isle = lambda n: 'min' if region[n] in MINDANAO else 'vis' if region[n] in ('VI', 'VII', 'VIII') else 'luz'
order = list(area)
KMS = {500: '500', 350: '350', 230: '230', 138: '138', 115: '138', 69: '69'}
runs = [(KMS.get(r['kv']), LineString([tuple(q) for q in r['pts']])) for g in ('luz', 'vis', 'min') for r in load(f'routes/{g}.json') if not r.get('sea') and len(r['pts']) > 1]
provinces = []
for n in order:
    shapes = [g for g in getattr(area[n].simplify(.012), 'geoms', [area[n].simplify(.012)])]
    shapes = [g for g in sorted(shapes, key=lambda g: -g.area) if g.area > .0012][:14] or shapes[:1]
    km = defaultdict(float)
    for kv, line in runs:
        if kv and line.intersects(area[n]):
            cut = line.intersection(area[n])
            for piece in getattr(cut, 'geoms', [cut]):
                if piece.geom_type == 'LineString':
                    c = list(piece.coords)
                    km[kv] += sum(math.dist(flat(a[1], a[0], a[1]), flat(b[1], b[0], a[1])) for a, b in zip(c, c[1:]))
    provinces.append({'name': n, 'grid': isle(n), 'km': {k: round(v) for k, v in sorted(km.items(), key=lambda t: -int(t[0])) if v >= .5}, 'rings': [[round(v, 2) for q in g.exterior.coords[:-1] for v in q] for g in shapes]})

# ---- typhoons: JTWC positions, winds and wind sizes, kept only if typhoon-force winds reached a mapped site
num = lambda v: float(v) if v.strip() else 0
track = defaultdict(list)
with open(SRC / 'ibtracs_wp.csv', encoding='utf-8') as fh:
    for r in csv.DictReader(fh):
        if not r['SEASON'].strip().isdigit() or not FIRST <= int(r['SEASON']) <= LAST or not r['USA_LAT'].strip():
            continue
        lat, lon = float(r['USA_LAT']), float(r['USA_LON'])
        if 2.5 <= lat <= 23 and 114 <= lon <= 131:
            track[(int(r['SEASON']), r['NAME'], r['SID'])].append((r['ISO_TIME'][:13], lat, lon, num(r['USA_WIND']), [num(r['USA_R34_' + q]) for q in ('NE', 'SE', 'SW', 'NW')], [num(r['USA_R64_' + q]) for q in ('NE', 'SE', 'SW', 'NW')]))
NM = 1.852


def inside(lat, lon, at, radii):
    """Is a place within a storm's wind radii, given in nautical miles for the NE, SE, SW and NW quarters?"""
    e, n = (lon - at[1]) * math.cos(math.radians((lat + at[0]) / 2)) * 111.32, (lat - at[0]) * 110.574
    return math.hypot(e, n) <= radii[(0 if n >= 0 else 1) if e >= 0 else (3 if n >= 0 else 2)] * NM


def steps(pts, which):
    """The storm every 10 minutes between its 3-hourly fixes."""
    for a, b in zip(pts, pts[1:]):
        for i in range(18):
            f = i / 18
            yield (a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f), [p + (q - p) * f for p, q in zip(a[which], b[which])]
    yield (pts[-1][1], pts[-1][2]), pts[-1][which]


KINDS = [('plants', load('stations.json')), ('plants', [r for f in ('committed', 'indicative-luzon', 'indicative-visayas-mindanao') for r in load(f'sites/{f}.json')]),
         ('others', load('offgrid_plants.json')), ('others', load('microgrids.json')), ('others', load('substations.json'))]
places = [(out, r) for out, rows in KINDS for r in rows if r.get('lat') is not None]
PLANTS = len(KINDS[0][1])  # the first places are existing plants
reached, storms = defaultdict(list), []
for (year, name, sid), pts in sorted(track.items(), key=lambda t: t[1][0][0]):
    hit = set()
    for at, radii in steps(pts, 5):
        if max(radii):
            hit.update(i for i, (_, r) in enumerate(places) if i not in hit and abs(r['lat'] - at[0]) < 4 and inside(r['lat'], r['lon'], at, radii))
    if not hit:
        continue
    for i in hit:
        reached[i].append(len(storms))
    # only the hours when gale-force winds or the storm itself were near the country
    close = [i for i, p in enumerate(pts) if p[3] >= 34 and any(abs(r['lat'] - p[1]) < 5 and math.hypot(*(u - v for u, v in zip(flat(r['lat'], r['lon'], p[1]), flat(p[1], p[2], p[1])))) < max(max(p[4]) * NM, 250) for _, r in places[::7])]
    keep = pts[max(0, close[0] - 1):close[-1] + 2]
    storms.append({'id': sid, 'year': year, 'name': name.title(), 'local': LOCAL[(year, name)], 'start': keep[0][0].replace(' ', 'T') + ':00Z', 'peak_kt': max(int(p[3]) for p in pts), 'mw': round(sum(places[i][1]['mw'] for i in hit if i < PLANTS)),
                   'pts': [[(int(p[0][8:10]) - int(keep[0][0][8:10])) * 24 + int(p[0][11:13]) - int(keep[0][0][11:13]), p[1], p[2], int(p[3]), [int(v) for v in p[4]], [int(v) for v in p[5]]] for p in keep]})
for s in storms:  # a storm that runs into the next month
    for a, b in zip(s['pts'], s['pts'][1:]):
        while b[0] < a[0]:
            b[0] += 24 * {1: 31, 3: 31, 5: 31, 7: 31, 8: 31, 10: 31, 12: 31}.get(int(s['start'][5:7]), 30)

# ---- every site against every hazard
volcanoes = load('volcanoes.json')


def province(r):
    parts = [re.sub(r'^and ', '', t.strip()) for t in (r.get('place') or '').split(',')]
    both = {TEXT.get(t, t) for t in parts} & set(area)
    if len(both) > 1:  # a project in two provinces goes with the one its mark is in, or nearest to
        here = Point(r['lon'], r['lat'])
        return order.index(min(sorted(both), key=lambda n: area[n].distance(here)))
    text = (r.get('place') or '').split(',')[-1]
    text = next((v for k, v in TEXT.items() if text.strip() == k), text)
    named = [n for n in order if re.search(r'(?<!North )(?<!South )\b' + re.escape(n if n not in NAMES.values() or ' and ' not in n else n.split(' and ')[0]) + r'\b(?! (?:Oriental|Occidental|del|de|Norte|Sur))', text)]
    here = Point(r['lon'], r['lat'])
    if text in area:
        return order.index(text)
    return order.index(min(named or order, key=lambda n: area[n].distance(here)))


rows = defaultdict(list)
for i, (out, r) in enumerate(places):
    near = min(range(len(faults)), key=lambda k: km_to(r['lat'], r['lon'], faults[k]['pts']))
    vol = min(range(len(volcanoes)), key=lambda k: math.dist(flat(volcanoes[k]['lat'], volcanoes[k]['lon'], r['lat']), flat(r['lat'], r['lon'], r['lat'])))
    rows[out].append({'k': r['id'] if 'operator' in r else f"{r['name']}|{r['lat']:.10g}", 'p': province(r), 'f': round(km_to(r['lat'], r['lon'], faults[near]['pts']), 1), 'n': near,
                      'v': round(math.dist(flat(volcanoes[vol]['lat'], volcanoes[vol]['lon'], r['lat']), flat(r['lat'], r['lon'], r['lat']))), 'w': vol, 't': len(reached[i]), 'l': reached[i][-1] if reached[i] else -1})
by_province = defaultdict(set)  # how many different typhoons reached a mapped site in each province
for i, r in enumerate(rows['plants'] + rows['others']):
    by_province[r['p']].update(reached[i])
for i, p in enumerate(provinces):
    provinces[i] = {**{k: p[k] for k in ('name', 'grid', 'km')}, 'typhoons': len(by_province[i]), 'rings': p['rings']}
save('faults.json', faults)
save('typhoons/2004-2013.json', [s for s in storms if s['year'] <= 2013])
save('typhoons/2014-2024.json', [s for s in storms if s['year'] > 2013])
save('provinces.json', provinces)
save('exposure/plants.json', rows['plants'])
save('exposure/others.json', rows['others'])
