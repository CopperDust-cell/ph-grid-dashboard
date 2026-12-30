"""Add new DOE weekly outlooks and NGCP daily outlooks to the data files.

    python scripts/add_updates.py updates.json

updates.json looks like this. Leave a list empty when there is nothing new.

    {"checked_at": "2027-01-06T00:21:00Z",
     "doe_weeks": [{"week_start": "2027-01-03", "week_end": "2027-01-09", "released": "2027-01-06",
                    "luz_low": 14600, "luz_high": 16000, "luz_pm": 11900, "luz_eve": 11700,
                    "luz_dem_low": 11700, "luz_dem_high": 11900, ... the same for vis_ and min_ ...,
                    "alerts": "None projected", "source": "DOE", "url": "https://..."}],
     "readings": [{"date": "2027-01-06", "grid": "Luzon", "available_mw": 15900, "peak_mw": 11800,
                   "source": "NGCP via PNA", "url": "https://..."}]}

Rows already in the files are skipped, never changed. A row that fails a check is
left out and named. The script then prints CHANGED and the files to publish.
"""
import datetime as dt, json, pathlib, re, sys

DATA = pathlib.Path(__file__).parent.parent / 'data'
GRIDS = {'Luzon': 'luz', 'Visayas': 'vis', 'Mindanao': 'min'}
SUPPLY = {'luz': (9000, 24000), 'vis': (1500, 5000), 'min': (1800, 5500)}
DEMAND = {'luz': (6000, 17000), 'vis': (1200, 3600), 'min': (1200, 3800)}
WEEK = [f'{g}_{k}' for g in SUPPLY for k in ('low', 'high', 'pm', 'eve', 'dem_low', 'dem_high')]
TODAY = dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).date()


def load(name):
    return json.loads((DATA / name).read_text(encoding='utf-8'))


def save(name, rows):
    text = '[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rows) + '\n]\n'
    if text.split() == (DATA / name).read_text(encoding='utf-8').split():
        return []
    (DATA / name).write_text(text, encoding='utf-8')
    return ['data/' + name]


def need(ok, why):
    if not ok:
        raise ValueError(why)


def number(row, key, limits):
    v = row.get(key)
    need(type(v) in (int, float), f'{key} is not a number')
    need(limits[0] <= v <= limits[1], f'{key} {v:,} is outside {limits[0]:,} to {limits[1]:,} MW')
    return v


def words(row, key, most):
    v = row.get(key)
    need(isinstance(v, str) and 0 < len(v.strip()) <= most and not re.search(r'[<>\n]', v), f'{key} is missing or odd')
    return v.strip()


def link(row):
    need(re.fullmatch(r'https://[^\s<>"\']+', str(row.get('url', ''))), 'url is not an https address')
    return row['url']


def week(row, newest):
    start, end, released = (dt.date.fromisoformat(str(row.get(k))) for k in ('week_start', 'week_end', 'released'))
    need(4 <= (end - start).days <= 7, 'the week is not about 7 days long')
    need(released <= TODAY and start <= TODAY + dt.timedelta(days=14), 'a date is too far ahead')
    out = {'week_start': str(start), 'week_end': str(end), 'released': str(released)}
    for key in WEEK:
        g, kind = key.split('_', 1)
        if kind in ('pm', 'eve') and row.get(key) is None:
            continue
        out[key] = number(row, key, SUPPLY[g] if kind in ('low', 'high') else DEMAND[g])
    for g in SUPPLY:
        need(out[g + '_low'] <= out[g + '_high'] and out[g + '_dem_low'] <= out[g + '_dem_high'], g + ': low is above high')
        for kind in ('pm', 'eve'):
            need(out[g + '_dem_low'] <= out.get(f'{g}_{kind}', out[g + '_dem_low']) <= out[g + '_dem_high'], f'{g}_{kind} is outside its own demand range')
        need(abs(out[g + '_dem_high'] / newest[g + '_dem_high'] - 1) <= .25, g + ': demand moved more than 25% since the last outlook')
    return {**out, 'alerts': words(row, 'alerts', 80), 'source': words(row, 'source', 60), 'url': link(row), 'id': str(start)}


def reading(row):
    date = dt.date.fromisoformat(str(row.get('date')))
    need(TODAY - dt.timedelta(days=60) <= date <= TODAY + dt.timedelta(days=1), 'the date is too old or in the future')
    need(row.get('grid') in GRIDS, 'grid must be Luzon, Visayas or Mindanao')
    g = GRIDS[row['grid']]
    return {'date': str(date), 'grid': row['grid'], 'available_mw': number(row, 'available_mw', SUPPLY[g]), 'peak_mw': number(row, 'peak_mw', DEMAND[g]),
            'source': words(row, 'source', 60), 'url': link(row)}


def add(rows, new, key, check, label):
    have = {key(r) for r in rows}
    for r in new:
        try:
            r = check(r)
            if key(r) in have:
                print(f'already saved: {label} {key(r)}')
                continue
            rows.append(r)
            have.add(key(r))
            print(f'added: {label} {key(r)}')
        except (ValueError, TypeError, KeyError) as e:
            print(f'LEFT OUT: {label} {r.get("week_start") or r.get("date")} {r.get("grid", "")}: {e}')
    return rows


if __name__ == '__main__':
    new = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding='utf-8'))
    weeks, readings = load('doe_weeks.json'), load('readings.json')
    last = max(weeks, key=lambda w: w['week_start'])
    weeks = add(weeks, new.get('doe_weeks', []), lambda r: r['week_start'], lambda r: week(r, last), 'DOE week')
    readings = add(readings, new.get('readings', []), lambda r: (r['date'], r['grid']), reading, 'NGCP outlook')
    at = dt.datetime.fromisoformat(new['checked_at'].replace('Z', '+00:00')).astimezone(dt.timezone.utc)
    changed = save('doe_weeks.json', sorted(weeks, key=lambda r: r['week_start'])) \
        + save('readings.json', sorted(readings, key=lambda r: (r['date'], list(GRIDS).index(r['grid'])))) \
        + save('lastcheck.json', [{'checked_at': at.strftime('%Y-%m-%dT%H:%M:%SZ')}])
    print('CHANGED', *changed)
