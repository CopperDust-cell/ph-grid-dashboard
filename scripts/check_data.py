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

print('\n'.join(['', 'Problems:'] + problems) if problems else '\nAll checks passed.')
sys.exit(bool(problems))
