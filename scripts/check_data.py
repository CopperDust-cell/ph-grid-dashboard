"""Check the data files: totals against DOE's printed figures, and basic sanity.

    python scripts/check_data.py
"""
import json, pathlib, sys

DATA = pathlib.Path(__file__).parent.parent / 'data'
load = lambda name: json.loads((DATA / name).read_text(encoding='utf-8'))
problems = []


def check(what, got, want, slack):
    ok = abs(got - want) <= slack
    print(('ok   ' if ok else 'FAIL ') + f'{what}: {got:,.1f} against {want:,.1f}')
    if not ok:
        problems.append(what)


def total(rows, **where):
    return sum(r['mw'] for r in rows if r['fuel'] != 'Storage' and all(r[k] == v for k, v in where.items()))


for s in load('datasets.json'):
    for file in s['file'] if isinstance(s['file'], list) else [s['file']]:
        if not s.get('optional') and not (DATA / file).exists():
            problems.append(file + ' is listed in datasets.json but missing')

running, planned = load('isle_capacity.json'), load('planned.json')
for grid, mw in {'luz': 23410, 'vis': 4138, 'min': 4580}.items():
    check(f'running {grid}, DOE at 30 September 2026', total(running, grid=grid), mw, 2)
for grid, mw in {'luz': 21325, 'vis': 4193, 'min': 1323.915}.items():
    check(f'committed {grid}, DOE reported June 2026', total(planned, grid=grid, status='committed'), mw, 1)
for grid, mw in {'min': 3256.98}.items():
    check(f'indicative {grid}, DOE reported September 2026', total(planned, grid=grid, status='indicative'), mw, 1)
# Mindanao's newest list has 424 MW more wind than the November 2025 national total
check('indicative nationwide, DOE at 30 November 2025', total(planned, status='indicative') - 424, 118718, 2)

stations = load('stations.json')
for r in running:
    got = sum(s['mw'] for s in stations if (s['grid'], s['fuel']) == (r['grid'], r['fuel']) and 'since' not in s)  # since: started after DOE's list
    if got > r['mw'] + 1:
        problems.append(f"{r['grid']} {r['fuel']}: mapped plants add up to {got:,.0f} MW, more than DOE's {r['mw']:,.0f}")
for grid in ('luz', 'vis', 'min'):
    print(f'     running {grid}: the map covers {100 * total(stations, grid=grid) / total(running, grid=grid):.0f}% of DOE\'s total')
offgrid, areas, totals, micro = load('offgrid_plants.json'), load('offgrid_areas.json'), load('offgrid_totals.json'), load('microgrids.json')
for t in totals:
    got = sum(r['mw'] for r in offgrid if r['grid'] == t['grid'])
    print(f"     off-grid {t['grid']}: the plants listed cover {100 * got / t['installed_mw']:.0f}% of DOE's total")
    if got > t['installed_mw']:
        problems.append(f"off-grid {t['grid']}: plants add up to more than DOE's total")
if {r['island'] for r in offgrid} != {a['island'] for a in areas}:
    problems.append('offgrid_plants.json and offgrid_areas.json name different islands')
for r in offgrid + micro:
    if not (4.5 < r['lat'] < 21.5 and 116 < r['lon'] < 127.5):
        problems.append(r['name'] + ' is outside the Philippines')
sites = [r for file in sorted((DATA / 'sites').glob('*.json')) for r in json.loads(file.read_text(encoding='utf-8'))]
for r in sites + stations:
    if not (4.5 < r['lat'] < 21.5 and 116 < r['lon'] < 127.5):
        problems.append(r['name'] + ' is outside the Philippines')
    if not r['mw'] > 0:
        problems.append(r['name'] + ' has no capacity')
for status in ('committed', 'indicative'):
    for grid in ('luz', 'vis', 'min'):
        got, cap = total(sites, status=status, grid=grid), total(planned, status=status, grid=grid)
        print(f'     {status} {grid}: sites cover {got:,.0f} of {cap:,.0f} MW ({100 * got / cap:.0f}%)')
        if got > cap:
            problems.append(f'{status} {grid} sites add up to more than the list')

pattern, fit = load('day_pattern.json'), load('day_fit.json')
if len({(r['month'], r['daytype']) for r in pattern}) != 36 or {r['month'] for r in fit} != set(range(1, 13)):
    problems.append('day_pattern.json needs 12 months of 3 kinds of day, and day_fit.json 12 months')
for r in pattern:
    if any(len(r[g]) != 25 or not all(0.4 < v < 1.15 for v in r[g]) for g in ('luz', 'vis', 'min')):
        problems.append(f"day_pattern.json: odd values for month {r['month']}, {r['daytype']}")
print(f"     hourly estimate: off by {sum(r['avg_error_pct'] * r['days_tested'] for r in fit) / sum(r['days_tested'] for r in fit):.1f}% on average in the test")

gen, used = {r['grid']: r for r in load('isle_gen.json')}, {r['grid']: r for r in load('demand_year.json')}
if any(r['hours'] < 8760 for r in used.values()):
    problems.append('demand_year.json has missing hours')
made = {g: r['coal_oil_mwh'] + r['gas_mwh'] + r['renewables_mwh'] for g, r in gen.items()}
low = 0
for f in load('grid_factors.json'):
    area = f['grids'].split()
    om, bm = f['operating_margin_t_mwh'], f['build_margin_t_mwh']
    if abs(.75 * om + .25 * bm - f['cm_wind_solar_t_mwh']) > .0001 or abs(.5 * om + .5 * bm - f['cm_other_t_mwh']) > .0001:
        problems.append(f"grid_factors.json: the {f['area']} margins don't add up")
    low += f['operating_margin_t_mwh'] * sum(gen[g]['coal_oil_mwh'] + gen[g]['gas_mwh'] for g in area) / sum(made[g] for g in area) * sum(used[g]['demand_mwh'] for g in area) / 1e6
high = load('carbon_total.json')[0]['mt_co2e']
print(f'     carbon in 2025: {low:.1f} to {high:.1f} million tonnes, a gap of {100 * high / low - 100:.0f}%')
if not 0.6 * high < low < high:
    problems.append('The two carbon figures for 2025 are too far apart')
print(f"     Visayas took in at least {(used['vis']['demand_mwh'] - made['vis']) / 1e6:.2f} TWh in 2025")

routes, subs = [r for g in ('luz', 'vis', 'min') for r in load(f'routes/{g}.json')], load('substations.json')
if len({s['id'] for s in subs}) != len(subs):
    problems.append('substations.json has repeated ids')
for name, x, y in [(s['name'] or s['id'], s['lon'], s['lat']) for s in subs] + [('a route', *p) for r in routes for p in r['pts']]:
    if not (4.5 < y < 21.5 and 116 < x < 127.5):
        problems.append(f'{name} is outside the Philippines')
print(f"     power lines: {sum(r['km'] for r in routes):,.0f} km of mapped routes and {len(subs)} substations; {sum(1 for r in load('lines.json') if r.get('routed'))} of {len(load('lines.json'))} listed lines have a route")
if sum(r['people'] for r in load('population.json')) != 112729484:
    problems.append("population.json doesn't add up to the 2024 census")

past, burn = {r['year']: r for r in load('co2_history.json')}, {r['fuel']: r for r in load('co2_factors.json')}
if sorted(past) != list(range(1990, 2027)):
    problems.append('co2_history.json needs one row for every year from 1990 to 2026')
mt = lambda fuel, gwh: gwh * burn[fuel]['factor_t_tj'] * .0036 / (burn[fuel]['efficiency_pct'] / 100) / 1000
both = mt('coal', past[2025]['coal_gwh']) + mt('gas', past[2025]['gas_gwh'])
check('CO2 from coal and gas plants in 2025, against DOE\'s projection for all power', both, high, 6)
check('CO2 factor for coal, against DENR\'s 26.2 t of carbon per TJ', burn['coal']['factor_t_tj'], 26.2 * 44 / 12, .1)
check('CO2 factor for gas, against DENR\'s 15.3 t of carbon per TJ', burn['gas']['factor_t_tj'], 15.3 * 44 / 12, .1)
check('CO2 from coal and gas plants in 2022, against DOE\'s 76.3 for all power', mt('coal', past[2022]['coal_gwh']) + mt('gas', past[2022]['gas_gwh']), 76.3, 10)
check('coal power in 2025, GWh, against coal and oil in isle_gen.json', past[2025]['coal_gwh'], sum(r['coal_oil_mwh'] for r in gen.values()) / 1000, 3500)
check('gas power in 2025, GWh, against isle_gen.json', past[2025]['gas_gwh'], sum(r['gas_mwh'] for r in gen.values()) / 1000, 2)

units, names = load('availability.json'), {r['name'] for r in load('stations.json')}
for r in units:
    if r['plant'] not in names or r['state'] not in ('reduced', 'planned', 'forced', 'back') or not r['url'].startswith('https://') or (r['due'] and r['due'] < r['reported']) or r['since'] > r['reported']:
        problems.append('availability.json: check ' + r['id'])
if len({r['id'] for r in units}) != len(units):
    problems.append('availability.json needs one row for each unit')
days = load('outage_totals.json')
if [r['date'] for r in days] != sorted({r['date'] for r in days}):
    problems.append('outage_totals.json needs one row for each date, in order')

use = load('energy_use.json')
if [r['year'] for r in use] != list(range(2003, 2026)):
    problems.append('energy_use.json needs one row for every year from 2003 to 2025')
for r in use:
    if r['sales_gwh'] and abs(r['homes_gwh'] + r['commercial_gwh'] + r['industry_gwh'] + r['others_gwh'] - r['sales_gwh']) > 2:
        problems.append(f"energy_use.json: {r['year']} doesn't add up to DOE's sales")
old = load('use_history.json')
if [r['year'] for r in old] != [*range(1980, 2003), 2026] or any(r['basis'] not in ('eia', 'doe', 'estimate') or not 200 < r['sales_gwh'] * 1e6 / r['people'] < 1100 for r in old):
    problems.append('use_history.json: a year is missing or looks wrong')
if any(not r['total_gwh'] or not .7 < r['sales_gwh'] / r['total_gwh'] < .9 for r in use):
    problems.append("energy_use.json: a year's sales don't fit the power made")
years = {r['year']: r['sales_gwh'] for r in old + use}
if any(not .9 < years[y] / years[y - 1] < 1.2 for y in range(1981, 2027)):
    problems.append('yearly power use: a jump between two years looks wrong')
print(f"     power used: {years[1980] / 1000:.1f} TWh in 1980, {years[2025] / 1000:.1f} in 2025 and about {years[2026] / 1000:.0f} in 2026")
luz = {r['use']: r['mwh'] / 1000 for r in load('luzon_use.json')}
if not luz['Homes'] < use[-1]['homes_gwh'] or not luz['Industry'] < use[-1]['industry_gwh'] or not luz['Commercial'] < use[-1]['commercial_gwh']:
    problems.append('energy_use.json: the whole country uses less than Luzon')
if any(not r['low_thousand'] <= r['middle_thousand'] <= r['high_thousand'] for r in load('population_outlook.json')):
    problems.append('population_outlook.json: the scenarios are out of order')
trend = lambda k: (k(use[-1]) / k(use[0])) ** (1 / 22)
print(f"     yearly growth since 2003: homes per person {100 * trend(lambda r: r['homes_gwh'] / r['people']) - 100:.1f}%, industry {100 * trend(lambda r: r['industry_gwh']) - 100:.1f}%, offices and shops {100 * trend(lambda r: r['commercial_gwh']) - 100:.1f}%")

near = {r['k']: r for f in ('plants', 'others') for r in load(f'exposure/{f}.json')}
storms, areas, cracks, peaks = [s for f in ('2004-2013', '2014-2024') for s in load(f'typhoons/{f}.json')], load('provinces.json'), load('faults.json'), load('volcanoes.json')
sites = [r for f in ('stations', 'sites/committed', 'sites/indicative-luzon', 'sites/indicative-visayas-mindanao', 'offgrid_plants', 'microgrids') for r in load(f + '.json') if r.get('lat') is not None]
wanted = {f"{r['name']}|{r['lat']:.10g}" for r in sites} | {s['id'] for s in subs}
for key in sorted(wanted):
    if key not in near:
        problems.append(f'{key} has no hazard row: run scripts/build_hazards.py')
for key, r in near.items():
    if not (r['p'] < len(areas) and r['n'] < len(cracks) and r['w'] < len(peaks) and r['l'] < len(storms) and (r['l'] >= 0) == (r['t'] > 0) and 0 <= r['f'] < 600 and 0 <= r['v'] < 700):
        problems.append(f'exposure: check {key}')
if set(near) != wanted or len(peaks) != 24 or len({a['name'] for a in areas}) != len(areas):
    problems.append('The hazard rows, volcanoes or provinces are not the expected number')
if [s['start'] for s in storms] != sorted(s['start'] for s in storms) or any(a[0] >= b[0] for s in storms for a, b in zip(s['pts'], s['pts'][1:])):
    problems.append('typhoons: storms or fixes are out of order')
print(f"     hazards: {len(near):,} mapped sites against {len(cracks)} fault lines, {len(peaks)} volcanoes and {len(storms)} typhoons")

outage_towns, served = [t for k in range(1, 7) for t in load(f'outages/towns-{k}.json')], load('outages/utilities.json')
if len({t[0] for t in outage_towns}) != len(outage_towns) or any(i >= len(served) for t in outage_towns for i in t[3]) or {i for t in outage_towns for i in t[3]} != set(range(len(served))):
    problems.append('outages: a town is repeated, or a utility has no town')
print(f"     brownouts: {len(outage_towns):,} towns and {len(served)} utilities; {sum(not t[3] for t in outage_towns)} towns have no tracked utility")

prices, served_by = {p['id']: p['php_kwh'] for p in load('prices.json')}, load('price_areas.json')
if len(prices) != 145 or any(len(v) != 9 or any(x is not None and not 2 < x < 30 for x in v) for v in prices.values()) or prices['meralco'][-1] != 11.44:
    problems.append('prices.json: a utility is missing or a price looks wrong')
if {a['name'] for a in served_by} != {a['name'] for a in areas} or any(sum(n for _, n in a['served']) > a['people'] + 9 for a in served_by):
    problems.append('price_areas.json: the provinces or their people are wrong')
homes, rates_info = {h['id']: h for h in load('home_rates.json')}, load('rates_info.json')[0]
n_years = int(rates_info['through'][:4]) - 2017
if len(homes) != 140 or any(len(h['php_kwh']) != n_years or len(h['months']) != n_years or any((v is None) != (n == 0) or n > 12 or v is not None and not 2 < v < 35 for v, n in zip(h['php_kwh'], h['months'])) for h in homes.values()):
    problems.append('home_rates.json: a utility is missing or a rate looks wrong')
if any(h['months'][-1] > int(rates_info['through'][5:]) for h in homes.values()) or not rates_info['through'] <= rates_info['read'][:7]:
    problems.append('rates_info.json: the last month counted does not fit the rates')
same = [abs(h['php_kwh'][6] - prices[u][-1]) < .011 for u, h in homes.items() if h['months'][6] > 5 and prices[u][-1]]
if sum(same) < .85 * len(same):
    problems.append("prices: PSA's 2024 figures no longer match the average of DOE's months")
count = {}
for year in range(2024, 2018 + n_years):
    has = lambda u: bool(prices.get(u, [None])[-1]) if year == 2024 else u in homes and homes[u]['months'][year - 2018] > 5
    who = lambda a: next((a[f'served_{y}'] for y in range(year, 2024, -1) if f'served_{y}' in a), a['served'])
    count[year] = sum(sum(n for u, n in who(a) if has(u)) >= a['people'] / 2 for a in served_by)
print(f"     prices: rates through {rates_info['through']}; {sum(same)} of {len(same)} utilities match between PSA and DOE for 2024; provinces with an estimate: {count}")

steps, cited = load('response_steps.json'), {s['id']: s for s in load('response_sources.json')}
if any(not s['text'] or not s['sources'] or any(i not in cited for i in s['sources']) or s['when'] not in ('before', 'during', 'after') for s in steps):
    problems.append('response_steps.json: a step has no source, or names one that is missing')
if any(not s['link'].startswith('https://') or s['from'] not in ('ph', 'intl') or not s['terms'] for s in cited.values()):
    problems.append('response_sources.json: a source has no link or terms')
if {(s['hazard'], s['for'], s['when']) for s in steps} != {(h, f, w) for h in ('storm', 'flood', 'quake', 'ash', 'supply') for f in ('grid', 'home') for w in ('before', 'during', 'after')}:
    problems.append('response_steps.json: a hazard has no steps for before, during or after')
if any((s['for'] == 'grid') != bool(s['who']) for s in steps) or set(cited) - {i for s in steps for i in s['sources']} - {'pagasa-signal', 'dilg-911', 'ra-10121', 'sendai'}:
    problems.append('response_steps.json: a grid step names nobody, or a source is never used')
winds = load('wind_signals.json')
if [w['signal'] for w in winds] != [1, 2, 3, 4, 5] or any(a['to_kmh'] + 1 != b['from_kmh'] for a, b in zip(winds, winds[1:])):
    problems.append('wind_signals.json: the signals leave a gap')
print(f"     disaster response: {len(steps)} steps from {len(cited)} sources")

print('\n'.join(['', 'Problems:'] + problems) if problems else '\nAll checks passed.')
sys.exit(bool(problems))
