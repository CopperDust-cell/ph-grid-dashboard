"""Work out the usual hour-by-hour demand pattern from NGCP's hourly file.

    python scripts/build_day_pattern.py "Hourly Demand per Grid.xlsx"

Download the workbook from https://www.ngcp.ph/operations first. It is not kept
in this repository. The script writes three small files:

  data/day_pattern.json   for each month and kind of day, demand at 00:00, 01:00
                          ... 24:00 as a share of that week's usual weekday
                          afternoon high
  data/day_fit.json       for each month, the usual evening high divided by the
                          afternoon high, and how far off the method was when
                          tested on the newest year
  data/demand_year.json   each grid's demand over the newest year, in MWh

The pattern uses the newest three years in the file. The test builds it from the
two years before the newest one, then compares it with the newest year, given
each week's true average weekday highs.

NGCP numbers its hours 1 to 24. They are read here as 01:00 to 24:00.
"""
import datetime as dt, json, pathlib, sys
import numpy as np, openpyxl, pandas as pd

DATA = pathlib.Path(__file__).parent.parent / 'data'
GRIDS = {'luz': 'LUZON HOURLY LOAD', 'vis': 'VISAYAS HOURLY LOAD', 'min': 'MINDANAO HOURLY LOAD'}
TYPES = ('weekday', 'saturday', 'sunday')
FIXED = {'01-01', '04-09', '05-01', '06-12', '08-21', '11-01', '11-30', '12-08', '12-24', '12-25', '12-30', '12-31'}


def easter(y):
    a, b, c = y % 19, y // 100, y % 100
    d, e, g = b // 4, b % 4, (8 * b + 13) // 25
    h, i, k = (19 * a + b - d - g + 15) % 30, c // 4, c % 4
    l = (32 + 2 * e + 2 * i - h - k) % 7
    n = h + l - 7 * ((a + 11 * h + 22 * l) // 451) + 114
    return dt.date(y, n // 31, n % 31 + 1)


def kind(d):
    """Weekday, Saturday, or Sunday and fixed holidays. js/app.js uses the same list."""
    heroes = dt.date(d.year, 8, 31)
    heroes -= dt.timedelta(days=heroes.weekday())
    if d.strftime('%m-%d') in FIXED or (easter(d.year) - d).days in (1, 2, 3) or d == heroes:
        return 'sunday'
    return {5: 'saturday', 6: 'sunday'}.get(d.weekday(), 'weekday')


def read(path):
    book, out = openpyxl.load_workbook(path, read_only=True, data_only=True), {}
    for key, title in GRIDS.items():
        sheet = next(s for s in book if s.title.upper().startswith(title))
        rows = {r[0].date(): [v if isinstance(v, (int, float)) and v > 0 else np.nan for v in r[1:25]]
                for r in sheet.iter_rows(values_only=True) if isinstance(r[0], dt.datetime)}
        t = pd.DataFrame.from_dict(rows, orient='index', columns=range(1, 25)).sort_index()
        t.insert(0, 0, t[24].shift(1))  # midnight at the start of the day is hour 24 of the day before
        t.index = pd.to_datetime(t.index)
        out[key] = t
    return out


def add_labels(t):
    t = t.copy()
    t['kind'] = [kind(d.date()) for d in t.index]
    t['week'] = t.index - pd.to_timedelta((t.index.dayofweek + 1) % 7, unit='D')  # Sunday to Saturday, like DOE's outlook
    t['pm'], t['eve'] = t[list(range(12, 18))].max(axis=1), t[list(range(18, 23))].max(axis=1)
    return t


def pattern(tables, first, last):
    """Medians, so a blackout day doesn't bend the pattern."""
    shape, ratio = {}, {}
    for key, t in tables.items():
        t = t.loc[str(first):str(last)]
        highs = t[t.kind == 'weekday'].groupby('week')[['pm', 'eve']].mean()
        share = t[list(range(25))].div(t.week.map(highs.pm), axis=0)
        r = highs.eve / highs.pm
        for m in range(1, 13):
            ratio[key, m] = r[r.index.month == m].median()
            for k in TYPES:
                shape[key, m, k] = share[(t.index.month == m) & (t.kind == k)].median().to_numpy()
    return shape, ratio


def scale(hours, pm, eve):
    """Slide from the afternoon to the evening level. js/app.js has the same table."""
    n = (pm + eve) / 2
    return np.interp(hours, [0, 5, 10, 15.5, 18, 22, 24], [(n + eve) / 2, n, pm, pm, eve, eve, (n + eve) / 2])


def test(tables, shape, ratio, year):
    hours, out = np.arange(25), {}
    year_of = {k: t.loc[str(year)] for k, t in tables.items()}
    for week, days in year_of['luz'].groupby('week'):
        normal = days.index[days.kind == 'weekday']
        if len(normal) < 2:
            continue
        for d in days.index:
            guess = truth = 0
            for key, t in year_of.items():
                pm, eve = t.loc[normal, 'pm'].mean(), t.loc[normal, 'eve'].mean()
                guess = guess + shape[key, d.month, days.kind[d]] * scale(hours, pm, eve / ratio[key, d.month])
                truth = truth + t.loc[d, list(range(25))].to_numpy(float)
            out[d] = 100 * np.mean(np.abs(guess - truth) / truth)
    return pd.Series(out)


if __name__ == '__main__':
    tables = {k: add_labels(t) for k, t in read(sys.argv[1]).items()}
    newest = tables['luz'].index[-1].year
    error = test(tables, *pattern(tables, newest - 2, newest - 1), newest)
    shape, ratio = pattern(tables, newest - 2, newest)
    numbers = lambda v: [round(float(x), 3) for x in v]
    days = [{'month': m, 'daytype': k, **{g: numbers(shape[g, m, k]) for g in GRIDS}} for m in range(1, 13) for k in TYPES]
    fit = [{'month': m, **{g + '_ratio': round(float(ratio[g, m]), 4) for g in GRIDS}, 'years': f'{newest - 2} to {newest}', 'test_year': newest,
            'days_tested': int((error.index.month == m).sum()), 'avg_error_pct': round(float(error[error.index.month == m].mean()), 2)} for m in range(1, 13)]
    whole = {g: t.loc[str(newest), list(range(1, 25))] for g, t in tables.items()}
    year = [{'grid': g, 'year': newest, 'hours': int(t.count().sum()), 'demand_mwh': round(float(t.sum().sum()))} for g, t in whole.items()]
    for name, rows in (('day_pattern.json', days), ('day_fit.json', fit), ('demand_year.json', year)):
        (DATA / name).write_text('[\n' + ',\n'.join(json.dumps(r, separators=(',', ':')) for r in rows) + '\n]\n', encoding='utf-8')
    print(f'Pattern from {newest - 2} to {newest}. Tested on {len(error)} days of {newest}: off by {error.mean():.1f}% on average, {error.quantile(.9):.1f}% or less on 9 days in 10.')
