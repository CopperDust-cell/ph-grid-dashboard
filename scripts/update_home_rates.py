"""Update the yearly average home electricity rates from DOE's monthly sheet.

    python scripts/update_home_rates.py sheet.json [YYYY-MM-DD]

sheet.json is the tab "Residential Rates per DU, Per Region" of DOE's sheet, as the Google Sheets API returns it:
{"range": "...", "values": [[...], ...]}. The sheet is linked from https://doe.gov.ph/data-and-prices/electricity
The date is the day it was read. Without one, today's date in Manila is used.

It writes data/home_rates.json (one row for each utility: its average for each year since 2018, how many months are in
each, and its latest month) and data/rates_info.json (the last month counted, and when the sheet was read).

- A month counts once at least half as many utilities have a figure as in the fullest month of the year before it.
- "doe" in home_rates.json is the name in DOE's sheet. Names that aren't there are named in the output, not added.
- Figures outside 1 to 40 pesos are left out.
- It stops without writing if the sheet looks incomplete, goes back in time, or changes many finished years at once.

It ends with SAME, or with CHANGED and the files to publish.
"""
import datetime as dt, json, pathlib, re, sys
from collections import Counter

DATA = pathlib.Path(__file__).parent.parent / 'data'
FIRST, LOW, HIGH = 2018, 1, 40
UNUSED = {'PAMES'}  # Pantabangan's own small system isn't in PSA's table


def stop(why):
    sys.exit(f'ERROR: {why}. Nothing was written.')


def number(text):
    text = str(text).strip()
    return float(text) if re.fullmatch(r'\d+(\.\d+)?', text) else None


def read(path):
    sheet = json.loads(pathlib.Path(path).read_text(encoding='utf-8'))
    values = sheet.get('values') or sheet.get('content', {}).get('values') or stop('the file has no values')
    if 'Residential' not in str(sheet.get('range', 'Residential')):
        stop('this is not the residential tab')
    head = next((r for r in values if r and str(r[0]).strip() == 'DU Name'), None) or stop('the row with the months is missing')
    months = []
    for cell in head[5:]:
        try:
            months.append(dt.datetime.strptime(str(cell).strip(), '%b-%y').strftime('%Y-%m'))
        except ValueError:
            break
    if months != [f'{FIRST + k // 12}-{k % 12 + 1:02d}' for k in range(len(months))] or len(months) < 108:
        stop('the months are not in the usual order')
    rates, odd = {}, []
    for r in values:
        if len(r) > 4 and str(r[4]).strip() in ('PIOU', 'EC'):
            name = ' '.join(str(r[0]).split())
            if name in rates:
                stop(f'{name} is in the sheet twice')
            rates[name] = {}
            for month, cell in zip(months, r[5:]):
                v = number(cell)
                if v is None and str(cell).strip().upper() not in ('', 'NDA') or v is not None and not LOW <= v <= HIGH:
                    odd.append(f'{name} {month}: {cell}')
                elif v is not None:
                    rates[name][month] = v
    return months, rates, odd


def main():
    months, rates, odd = read(sys.argv[1])
    today = dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).date()
    day = dt.date.fromisoformat(sys.argv[2]) if len(sys.argv) > 2 else today
    old = json.loads((DATA / 'home_rates.json').read_text(encoding='utf-8'))
    info = json.loads((DATA / 'rates_info.json').read_text(encoding='utf-8'))[0]
    lost = [r['doe'] for r in old if r['doe'] not in rates]
    if len(lost) > 5:
        stop(f'{len(lost)} utilities are missing from the sheet, such as {lost[0]}')
    count = Counter(m for r in old for m in rates.get(r['doe'], {}))
    full = [m for k, m in enumerate(months) if count[m] and count[m] >= max([count[x] for x in months[max(0, k - 12):k]] or [1]) / 2]
    through = full[-1]
    if through < info['through']:
        stop(f'the sheet only counts up to {through}, but the page already has {info["through"]}')
    if not info['read'] <= day.isoformat() <= today.isoformat():
        stop(f'{day} is not a day between the last reading ({info["read"]}) and today')
    if through > today.strftime('%Y-%m'):
        stop(f'{through} is in the future')
    years, rows, moved = range(FIRST, int(through[:4]) + 1), [], []
    for r in old:
        have = {m: v for m, v in rates.get(r['doe'], {}).items()}
        if not have:
            rows.append(r | {'php_kwh': r['php_kwh'] + [None] * (len(years) - len(r['php_kwh'])), 'months': r['months'] + [0] * (len(years) - len(r['months']))})
            continue
        by = [[v for m, v in have.items() if m[:4] == str(y) and m <= through] for y in years]
        new = {'id': r['id'], 'doe': r['doe'], 'php_kwh': [round(sum(v) / len(v) + 1e-9, 2) if v else None for v in by], 'months': [len(v) for v in by], 'last': [max(have), have[max(have)]]}
        for y, a, b in zip(years, r['php_kwh'], new['php_kwh']):
            if y < int(info['through'][:4]) and a is not None and a != b:
                moved.append((r['doe'], y, a, b))
        rows.append(new)
    big = [m for m in moved if m[3] is None or abs(m[3] - m[2]) > 1]
    if len(big) > 10:
        stop(f'{len(big)} finished years changed by more than 1 peso, such as {big[0]}')
    for name in lost:
        print('NOT IN THE SHEET NOW, kept as it was:', name)
    for name in sorted(set(rates) - {r['doe'] for r in old} - UNUSED):
        print('NEW NAME in DOE\'s sheet, not on the page:', name)
    for name, year, a, b in moved:
        print(f'REVISED BY DOE: {name}, {year} average, from {a} to {b}')
    print('LEFT OUT, not a usable rate:', '; '.join(odd) if odd else 'none')
    psa = {p['id']: p['php_kwh'][-1] for p in json.loads((DATA / 'prices.json').read_text(encoding='utf-8'))}
    k = 2024 - FIRST
    both = [abs(psa[r['id']] - r['php_kwh'][k]) < .011 for r in rows if psa.get(r['id']) and r['months'][k] > 5]
    best = max(count[m] for m in months[max(0, months.index(through) - 12):months.index(through)])
    fresh = {'through': through, 'read': day.isoformat(), 'counted': count[through], 'of': best}
    print(f'{count[through]} utilities have a rate for {through}, against {best} in the fullest recent month. For 2024, {sum(both)} of {len(both)} match PSA.')
    if rows == old and fresh | {'read': info['read']} == info:
        print('SAME')
        return
    (DATA / 'home_rates.json').write_text('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows) + '\n]\n', encoding='utf-8')
    (DATA / 'rates_info.json').write_text('[\n' + json.dumps(fresh) + '\n]\n', encoding='utf-8')
    changed = sum(a != b for a, b in zip(rows, old))
    print(f'{changed} utilities changed. Counted through {through} (before: {info["through"]}).')
    print('CHANGED data/home_rates.json data/rates_info.json')


if __name__ == '__main__':
    main()
