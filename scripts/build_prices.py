"""Build the electricity price data from PSA's table and DOE's monthly rates.

    pip install openpyxl
    git clone --depth 1 https://github.com/iyanski/placecheck
    git clone --depth 1 https://github.com/kimileeee/ph-energy-data
    python scripts/build_prices.py "Table 5.7 Rates of Electricity by Region, 2016 to 2024.xlsx" placecheck/public/data/pop2020 ph-energy-data/data/rates.csv

PSA's Table 5.7 (CC BY 4.0, from DOE's Electric Power Industry Management Bureau) gives one average price a year for each
electric utility, up to 2024. DOE's sheet has each utility's home rate every month from 2018, here through Kim Williame Lee's
ph-energy-data (ODC-BY 1.0). PSA's 2024 figure is the average of those months, so 2025 and 2026 are averaged the same way.
Neither has a price for a province. To estimate one, this script counts the people in the towns each utility
serves: PSA's 2020 Census (CC BY, through HDX and PlaceCheck's copy) and the town list in data/outages (from Beacon, MIT).
The page then averages the utilities' prices, weighted by those people. Nothing here is a rate for today.
"""
import csv, json, pathlib, sys
from collections import defaultdict
import openpyxl

TABLE, CENSUS, MONTHLY = sys.argv[1], pathlib.Path(sys.argv[2]), sys.argv[3]
DATA = pathlib.Path(__file__).parent.parent / 'data'
YEARS = list(range(2016, 2025))

# PSA's row name: this page's utility id (data/outages/utilities.json), or a short name if the page has no such utility
COOPS = {
    'Abra': 'abreco', 'Benguet': 'beneco', 'Ifugao': 'ifelco', 'Kalinga Apayao': 'kaelco', 'Mt. Province': 'mopreco', 'Ilocos Norte': 'inec', 'Ilocos Sur': 'iseco', 'La Union': 'luelco',
    'Pangasinan I': 'panelco-i', 'Pangasinan II (CENPELCO)': 'cenpelco', 'Pangasinan III': 'panelco-iii', 'Batanes': 'batanelco', 'Cagayan I': 'cagelco-i', 'Cagayan II': 'cagelco-ii', 'Isabela I': 'iselco-i',
    'Isabela II': 'iselco-ii', 'Nueva Vizcaya': 'nuvelco', 'Quirino': 'quirelco', 'Aurora': 'aurelco', 'Tarlac I': 'tarelco-i', 'Tarlac II': 'tarelco-ii', 'Nueva Ecija I': 'neeco-i',
    'Nueva Ecija II-Area 1': 'neeco-ii-area-1', 'Nueva Ecija II-Area 2': 'neeco-ii-area-2', 'San Jose City': 'sajelco', 'Pampanga (PRESCO)': '=PRESCO', 'Pampanga I': 'pelco-i', 'Pampanga II': 'pelco-ii',
    'Pampanga III': 'pelco-iii', 'Peninsula': 'penelco', 'Zambales I': 'zameco-i', 'Zambales II': 'zameco-ii', 'First Laguna': 'fleco', 'Batangas I': 'batelec-i', 'Batangas II': 'batelec-ii',
    'Quezon I': 'quezelco-i', 'Quezon II': 'quezelco-ii', 'Lubang': 'lubelco', 'Mindoro Occidental': 'omeco', 'Mindoro Oriental': 'ormeco', 'Marinduque': 'marelco', 'Tablas Island': 'tielco', 'Romblon': 'romelco',
    'Busuanga': 'biselco', 'Palawan': 'paleco', 'Camarines Norte': 'canoreco', 'Camarines Sur I': 'casureco-i', 'Camarines Sur II': 'casureco-ii', 'Camarines Sur III': 'casureco-iii', 'Camarines Sur IV': 'casureco-iv',
    'Albay': 'aleco', 'Sorsogon I': 'soreco-i', 'Sorsogon II': 'soreco-ii', 'Catanduanes': 'ficelco', 'Masbate': 'maselco', 'Ticao Island': 'tiselco', 'Aklan': 'akelco', 'Antique': 'anteco', 'Capiz': 'capelco',
    'Iloilo I': 'ileco-i', 'Iloilo II': 'ileco-ii', 'Iloilo III': 'ileco-iii', 'Guimaras': 'guimelco', 'Northern Negros': 'noneco', 'Central Negros': 'nepc', 'Negros Occidental': 'noceco', 'Negros Oriental I': 'noreco-i',
    'Negros Oriental II': 'noreco-ii', 'Bantayan': 'banelco', 'Cebu I': 'cebeco-i', 'Cebu II': 'cebeco-ii', 'Cebu III': 'cebeco-iii', 'Siquijor': 'prosielco', 'Camotes': 'celco', 'Bohol I': 'boheco-i', 'Bohol II': 'boheco-ii',
    'Leyte I (DORELCO)': 'dorelco', 'Leyte II': 'leyeco-ii', 'Leyte III': 'leyeco-iii', 'Leyte IV': 'leyeco-iv', 'Leyte V': 'leyeco-v', 'Southern Leyte': 'soleco', 'Biliran': 'bileco', 'Northern Samar': 'norsamelco',
    'Samar I': 'samelco-i', 'Samar II': 'samelco-ii', 'Eastern Samar': 'esamelco', 'Zamboanga del Norte': 'zaneco', 'Zamboanga del Sur I': 'zamsureco-i', 'Zamboanga del Sur II': 'zamsureco-ii', 'Zamboanga City': 'zamcelco',
    'Misamis Occidental I': 'moelci-i', 'Misamis Occidental II': 'moelci-ii', 'Misamis Oriental I': 'moresco-i', 'Misamis Oriental II': 'moresco-ii', 'Bukidnon I': 'fibeco', 'Bukidnon II': 'buseco', 'Camiguin': 'camelco',
    'Lanao Norte': 'laneco', 'Davao Oriental': 'doreco', 'Davao del Norte': 'nordeco', 'Davao del Sur': 'dasureco', 'North Cotabato': 'cotelco', 'COTELCO-PPALMA': 'cotelco-ppalma', 'South Cotabato I': 'socoteco-i',
    'South Cotabato II': 'socoteco-ii', 'Sultan Kudarat': 'sukelco', 'Agusan del Norte': 'aneco', 'Agusan del Sur': 'aselco', 'Surigao del Norte': 'surneco', 'Siargao': 'siarelco', 'Dinagat': 'dielco',
    'Surigao del Sur I': 'surseco-i', 'Surigao del Sur II': 'surseco-ii', 'Tawi-Tawi': 'tawelco', 'Siasi Island': 'siaselco', 'Sulu': 'suleco', 'Basilan': 'baselco', 'Cagayan de Sulu': 'caselco', 'Lanao del Sur': 'lasureco', 'Maguindanao': 'magelco'}
PRIVATE = {
    'Angeles Electric Coproration': 'aec', 'Cabanatuan Electric Corporation': '=CELCOR', 'Dagupan Electric Corporation': 'dagupan-electric', 'Ibaan Electric and Engineering Coporation': 'iec', 'La Union Electric Company Inc.': '=LUECO',
    'Manila Electric Company': 'meralco', 'PUD-Olongapo': '=OEDC', 'San Fernando Electric Light and Power': 'sfelapco', 'Tarlac Electric Inc.': '=TEI', 'Clark Electricity Distribution Utility': '=Clark Electric',
    'Subic Enerzone': '=Subic Enerzone', 'Lima Enerzone': '=Lima Enerzone', 'First Bay Power': '=First Bay Power', 'Malvar Ecozone': '=Malvar Enerzone', 'Mactan Electric Company Inc.': 'meco',
    'Panay Electric Company (PECO/MEPC/MORE Power)': '=MORE Power', 'Visayas Electric Company': 'veco', 'Bohol Light & Power Co.': '=Bohol Light', 'Balamban Enerzone': '=Balamban Enerzone', 'Mactan Enerzone': '=Mactan Enerzone',
    'Cagayan Electric Power and Light Company': 'cepalco', 'Cotabato Light and Power': '=Cotabato Light', 'Davao Light and Power Company Inc.': 'dlpc', 'Iligan Light and Power Company': 'ilpi'}
NO_FIGURES = {'Bauan Electric Light System*', 'Manaoag Utiliy Inc.*', 'Mansons Corporation', 'PPUD-Bohol'}

# Towns where the town list names no utility, or not all of them. Franchise areas: DOE's list of distribution utilities
ADD = {'Cabanatuan City': ['CELCOR'], 'Olongapo City': ['OEDC'], 'Bauan': ['First Bay Power'], 'Iloilo City': ['MORE Power'], 'Tagbilaran City': ['Bohol Light'], 'Cotabato City': ['Cotabato Light'], 'Davao City': ['dlpc'],
       'San Fernando City|La Union': ['LUECO'], 'Bauang': ['LUECO'], 'San Juan|La Union': ['LUECO'], 'Tarlac City': ['TEI']}
# Davao Light took these over from NORDECO in 2026 (Republic Act 12144). In 2024, the year of the prices, they were NORDECO's
IN_2024 = {t + '|Davao del Norte': ['nordeco'] for t in ('Tagum City', 'Island Garden Samal', 'Asuncion', 'Kapalong', 'New Corella', 'Sawata', 'Talaingod')}
# This page's id: DOE's row in ph-energy-data, where the two differ
DOE_ID = {'dagupan-electric': 'decorp', 'neeco-ii-area-1': 'neeco-ii-area-i', 'neeco-ii-area-2': 'neeco-ii-area-ii', 'casureco-i': 'casureco1', 'casureco-ii': 'casureco2', 'casureco-iii': 'casureco3', 'casureco-iv': 'casureco4',
          'soreco-i': 'soreco1', 'soreco-ii': 'soreco2', 'nepc': 'ceneco-nepc', 'dorelco': 'leyeco-1-dorelco', 'nordeco': 'daneco-nordeco', 'cotelco-ppalma': 'ppalma', 'iec': 'ieec', 'First Bay Power': 'fbpc', 'Bohol Light': 'blci',
          'Cotabato Light': 'clpc', 'Clark Electric': 'cedc', 'MORE Power': 'more-power'}
JOIN = {'Davao del Sur': 'Davao del Sur and Davao Occidental', 'Davao Occidental': 'Davao del Sur and Davao Occidental', 'Maguindanao del Norte': 'Maguindanao del Norte and del Sur', 'Maguindanao del Sur': 'Maguindanao del Norte and del Sur',
        'Surigao del Norte': 'Surigao del Norte and Dinagat Islands', 'Dinagat Islands': 'Surigao del Norte and Dinagat Islands', 'Zamboanga del Sur': 'Zamboanga del Sur and Zamboanga City'}

load = lambda p: json.loads(pathlib.Path(p).read_text(encoding='utf-8'))
utilities = load(DATA / 'outages/utilities.json')
short = {u['id']: u['short'] for u in utilities}


def price(v):
    return round(float(v), 2) if isinstance(v, (int, float)) and v > 0 else None  # PSA prints * for no data, and one 0


def read(sheet, names, first):
    rows, seen, region = [], set(), None
    for r in sheet.iter_rows(min_row=5, values_only=True):
        label = str(r[first] or '').strip()
        if first and r[0]:
            region = str(r[0]).split(' - ')[0].strip()
        if label in names:
            assert label not in seen, label
            seen.add(label)
            key = names[label]
            code = key[1:] if key[0] == '=' else key
            rows.append({'id': code, 'short': short.get(code, code), 'psa': label, 'kind': 'cooperative' if first else 'private', 'php_kwh': [price(v) for v in r[first + 1:first + 1 + len(YEARS)]]})
        elif label and not first and label not in NO_FIGURES:
            assert label.startswith(('PHILIPPINES', 'Average', 'Note', '*', 'Source', 'Private')), label
        elif first and label:
            assert label == 'Electric Cooperatives' or label.startswith('Bangsamoro'), label
    assert seen == set(names), set(names) - seen
    return rows


book = openpyxl.load_workbook(TABLE, data_only=True)
for sheet in ('5.7.1', '5.7.2'):
    head = [[int(c) for c in r if str(c).isdigit()] for r in book[sheet].iter_rows(max_row=9, values_only=True)]
    assert YEARS in head, head
prices = read(book['5.7.1'], COOPS, 1) + read(book['5.7.2'], PRIVATE, 0)
ids = [p['id'] for p in prices]
assert len(ids) == len(set(ids))

towns = [t for k in range(1, 7) for t in load(DATA / f'outages/towns-{k}.json')]
census = {}
for f in CENSUS.glob('*.json'):
    d = load(f)
    if 'municity' in d:
        census[d['municity']['psgc']] = (d['municity']['name'], d['totals']['total'])
plain = lambda s: ''.join(c for c in s.lower().split('(')[0].replace('city of', '').replace(' city', '').replace('-', ' ') if c.isalnum())
old = {plain(n): v for k, (n, v) in census.items() if k.startswith('19038')}  # Maguindanao's towns still have their codes from before it was divided
areas, used, unknown = defaultdict(lambda: [0, defaultdict(float)]), set(), []
for code, name, province, serve, _ in towns:
    people = census[code][1] if code in census else old[plain(name)]
    area = areas[JOIN.get(province, province)]
    area[0] += people
    who = [utilities[k]['id'] for k in serve]
    for key in (name, f'{name}|{province}'):
        if key in ADD:
            who, _n = who + ADD[key], used.add(key)
        if key in IN_2024:
            who, _n = IN_2024[key], used.add(key)
    if not who:
        unknown.append(name)
    for u in who:
        area[1][u] += people / len(who)  # a town with two utilities is split evenly
assert used == set(ADD) | set(IN_2024), (set(ADD) | set(IN_2024)) - used
names = [p['name'] for p in load(DATA / 'provinces.json')]
assert set(areas) - {'Special Geographic Area'} == set(names), set(areas) ^ set(names)
rows = [{'name': n, 'people': areas[n][0], 'served': [[u, round(v)] for u, v in sorted(areas[n][1].items(), key=lambda x: -x[1])]} for n in names]


for r in rows:
    if r['name'] == 'Davao del Norte':  # the towns that changed hands during 2026 are split evenly for that year
        now = dict(r['served'])
        moved = now['nordeco'] / 2
        r['served_2026'] = [['dlpc', round(now['dlpc'] + moved)], ['nordeco', round(moved)]]

months = defaultdict(dict)
with open(MONTHLY, encoding='utf-8') as f:
    for r in csv.DictReader(f):
        if r['customer_class'] == 'residential' and r['rate_php_per_kwh'] and 1 <= float(r['rate_php_per_kwh']) <= 40:
            months[r['utility_id']][r['month']] = float(r['rate_php_per_kwh'])
homes = []
for p in prices:
    key = DOE_ID.get(p['id'], p['id'].lower())
    if key not in months:
        print('not in DOE\'s sheet:', p['id'])
        continue
    by = {y: [v for m, v in months[key].items() if m.startswith(str(y))] for y in range(2018, 2027)}
    last = max(months[key])
    homes.append({'id': p['id'], 'php_kwh': [round(sum(v) / len(v) + 1e-9, 2) if v else None for v in by.values()], 'months': [len(v) for v in by.values()], 'last': [last, months[key][last]]})
both = [(p['php_kwh'][-1], h['php_kwh'][6]) for h in homes for p in prices if p['id'] == h['id'] and p['php_kwh'][-1] and h['months'][6] > 5]
print(sum(abs(a - b) < .011 for a, b in both), 'of', len(both), "utilities: PSA's 2024 figure is the average of DOE's months")


def write(path, items):
    path.write_text('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in items) + '\n]\n', encoding='utf-8')
    print(path.name, len(items), 'rows', path.stat().st_size, 'bytes')


write(DATA / 'prices.json', prices)
write(DATA / 'home_rates.json', homes)
write(DATA / 'price_areas.json', rows)
print(len(unknown), 'towns with no utility listed;', f'{sum(a[0] for a in areas.values()):,} people')
