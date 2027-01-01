"""Rebuild data/sites/, stations.json, infra.json and the off-grid files.

Edit the lists in project_sites.py and offgrid_lists.py, then run:

    pip install -r scripts/requirements.txt
    python scripts/build_sites.py

Each project is placed at its town, using GeoNames, unless project_sites.py
gives a latitude and longitude. Offshore sites are placed by hand.
"""
import json, math, pathlib, re, unicodedata
from collections import Counter

import geonamescache

from offgrid_lists import AREAS, MICRO, OWNERS, PLANTS, TOTALS
from project_sites import *

HERE = pathlib.Path(__file__).parent
DATA = HERE.parent / 'data'


def write(name, rows):
    lines = ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rows)
    (DATA / name).write_text('[\n' + lines + '\n]\n', encoding='utf-8')


BASE = json.loads((HERE / 'stations_base.json').read_text(encoding='utf-8'))
norm=lambda s:re.sub(r'[^a-z]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode().replace('santa ','sta ').replace('santo ','sto '))
C=[x for x in geonamescache.GeonamesCache(min_city_population=500).get_cities().values() if x['countrycode']=='PH']
idx={}
for c in C:
    for n in {c['name'],*c['alternatenames']}:
        k=norm(re.sub(r'\b(city|municipality)( of)?\b','',n,flags=re.I)); 
        if k: idx.setdefault(k,[]).append(c)
PROV={'Quezon':(14.0,121.9),'Bataan':(14.65,120.45),'Zambales':(15.2,120.1),'Batangas':(13.9,121.0),'Laguna':(14.22,121.35),'Pangasinan':(15.98,120.3),'Isabela':(16.95,121.8),'Ilocos Norte':(18.2,120.7),'Camarines Sur':(13.65,123.3),'Pampanga':(15.07,120.66),'Camarines Norte':(14.15,122.75),'Nueva Ecija':(15.6,121.0),'Bulacan':(14.95,120.95),'Rizal':(14.6,121.2),'Benguet':(16.55,120.7),'Sorsogon':(12.85,123.95),'Iloilo':(11.0,122.6),'Cebu':(10.3,123.75),'Negros Occidental':(10.4,123.0),'Negros Oriental':(9.6,123.0),'Leyte':(11.0,124.75),'Northern Samar':(12.4,124.6),'Misamis Oriental':(8.7,124.8),'Zamboanga':(6.95,122.1),'Davao Occidental':(6.3,125.6),'South Cotabato':(6.3,124.9),'La Union':(16.6,120.4),'Kalinga':(17.45,121.35),'Ifugao':(16.85,121.15),'Aurora':(15.75,121.5),'Apayao':(18.1,121.2),'Cagayan':(18.0,121.8),'Tarlac':(15.5,120.55),'Cavite':(14.25,120.85),'Ilocos Sur':(17.3,120.5),'Oriental Mindoro':(12.9,121.3),'Occidental Mindoro':(13.0,120.9),'Albay':(13.2,123.6),'Aklan':(11.7,122.3),'Antique':(11.3,122.1),'Bohol':(9.9,124.2),'Guimaras':(10.6,122.6),'Lanao del Norte':(8.0,124.0),'Bukidnon':(8.0,125.0),'Sarangani':(6.0,125.2),'Davao Oriental':(7.2,126.3),'Surigao del Sur':(8.7,126.1),'Surigao del Norte':(9.6,125.55),'Agusan del Norte':(9.1,125.5),'Zamboanga del Norte':(8.2,123.1),'Camiguin':(9.17,124.72),'Biliran':(11.55,124.5),'Eastern Samar':(11.8,125.4)}
bad=[]
FIX={('San Pablo','Isabela'):(17.45,121.79),('Daanbantayan','Cebu'):(11.25,124.0),('Pudtol','Apayao'):(18.23,121.37),('Lal-lo','Cagayan'):(18.2,121.66),('Tagkawayan','Quezon'):(13.97,122.54),('San Carlos','Negros Occidental'):(10.48,123.42),('Silay','Negros Occidental'):(10.8,122.97)}
def geo(town,prov):
    if (town,prov) in FIX: return FIX[town,prov]
    for t in re.split(r', | and ',town):
        k=norm(re.sub(r'\bCity\b','',t)); p=PROV.get(prov)
        cand=idx.get(k,[])
        if cand and p:
            c=min(cand,key=lambda c:math.hypot(c['latitude']-p[0],c['longitude']-p[1])); d=math.hypot(c['latitude']-p[0],c['longitude']-p[1])
            if d<0.95:
                return round(c['latitude'],3),round(c['longitude'],3)
    bad.append((town,prov)); return None
def groups(co): return [g for g,ks in GROUPS.items() if any(co==k[1:] if k[0]=='=' else k in co for k in ks)]
SRC={('committed','luz'):'DOE list, July 2026',('committed','vis'):'DOE and NGCP lists, 2025-2026',('committed','min'):'DOE, 2025-2026',('indicative','luz'):'NGCP plan, December 2025',('indicative','vis'):'NGCP plan, December 2025',('indicative','min'):'NGCP plan, December 2025'}
sites=[]
for st,g,txt in (('committed','luz',LC),('committed','vis',VC),('committed','min',MC),('indicative','luz',LI),('indicative','vis',VI),('indicative','min',MI)):
    for l in txt.split('\n'):
        f=l.split('|'); assert len(f) in (7,8),l
        n,ty,co,town,prov,mw,yr=f[:7]; p=tuple(map(float,f[7].split(','))) if len(f)==8 else geo(town,prov)
        if not p: continue
        sites.append(dict(id=f'{st[0]}{len(sites)+1}',status=st,grid=g,name=n,fuel=ty,company=co or 'Not named in the list',place=(town.replace('Dona','Doña').replace('Penaranda','Peñaranda')+(', '+prov if prov not in town else '')),mw=round(float(mw),1),year='No date set' if yr=='TBD' else yr.replace('-','–').replace('and TBD','and no date'),lat=p[0],lon=p[1],groups='; '.join(groups(co)),source='DOE list, June 2026' if n=='Dapitan Wind' else SRC[st,g]))
old={s['name']:s for s in BASE}
run=[]
for l in RUN_LUZ.split('\n'):
    f=l.split('|'); assert len(f) in (6,7),l
    n,ty,co,town,prov,mw=f[:6]
    if len(f)==7: p=(old[n]['lat'],old[n]['lon']) if f[6]=='=' else tuple(map(float,f[6].split(',')))
    else: p=geo(town,prov)
    if not p: continue
    run.append(dict(name=n,fuel=ty,mw=round(float(mw),1),lat=p[0],lon=p[1],grid='luz',company=co,place=town+(', '+prov if prov not in town else ''),groups='; '.join(groups(co)),source='DOE list, May 2026' if n=='Bay battery' else 'DOE list, 2026' if n in('Tanawon','Masinloc battery') else 'DOE list, September 2026'))
for l in RUN_MORE.split('\n'):
    g,n,ty,co,town,prov,mw,at,src=l.split('|')
    p=(old[n]['lat'],old[n]['lon']) if at=='=' else tuple(map(float,at.split(',')))
    run.append(dict(name=n,fuel=ty,mw=round(float(mw),1),lat=p[0],lon=p[1],grid=g,company=co,place=town+(', '+prov if prov not in town else ''),groups='; '.join(groups(co)),source=src))
print('unplaced',bad)
for st in('committed','indicative'):
    for g in('luz','vis','min'):
        r=[s for s in sites if s['status']==st and s['grid']==g]; print(st,g,len(r),round(sum(s['mw'] for s in r)))
print('running',{g:(len([r for r in run if r['grid']==g]),round(sum(r['mw'] for r in run if r['grid']==g))) for g in('luz','vis','min')})
dup=[k for k,v in Counter((s['name'],s['status']) for s in sites).items() if v>1]; print('dup',dup)
# Corrections and plants newer than DOE's list
UP=json.loads((pathlib.Path(__file__).parent/'site_updates.json').read_text(encoding='utf-8')); named={r['name']:r for r in [*sites,*run]}
for name,fields in UP['change'].items(): named[name].update(fields)
for x in UP['add']: run.insert(1+[r['name'] for r in run].index(x['after']),x['site'])
write('sites/committed.json', [s for s in sites if s['status'] == 'committed'])
write('sites/indicative-luzon.json', [s for s in sites if s['status'] == 'indicative' and s['grid'] == 'luz'])
write('sites/indicative-visayas-mindanao.json', [s for s in sites if s['status'] == 'indicative' and s['grid'] != 'luz'])
write('stations.json', run)
infra=[
 dict(name='Malampaya gas field',kind='Gas field',company='Prime Energy (Prime Infra)',place='Offshore, northwest of Palawan',note='The country’s main gas field. It feeds the Batangas gas plants.',lat=11.6,lon=119.11),
 dict(name='Batangas LNG terminal',kind='LNG terminal',company='Linseed Field Corporation',place='Batangas City',note='Running since 2023. Supplies the Ilijan plant.',lat=13.63,lon=121.07),
 dict(name='FGEN LNG terminal',kind='LNG terminal',company='FGEN LNG Corporation (Prime Infra 60%, Tokyo Gas 20%)',place='Batangas City',note='A floating terminal in Batangas Bay.',lat=13.76,lon=121.03),
 dict(name='Energy World LNG terminal',kind='LNG terminal',company='Energy World Gas Operations Philippines',place='Pagbilao, Quezon',note='Approved but not listed as running.',lat=13.9,lon=121.745),
 dict(name='Petron Bataan Refinery',kind='Oil refinery',company='Petron Corporation (San Miguel)',place='Limay, Bataan',note='The only oil refinery left in the country.',lat=14.53,lon=120.6),
 dict(name='Tabangao fuel terminal',kind='Fuel import terminal',company='Shell',place='Batangas City',note='A former refinery, now an import terminal.',lat=13.72,lon=121.08),
 dict(name='National Grid Corporation of the Philippines',kind='Transmission',company='NGCP',place='Luzon, Visayas and Mindanao',note='A private company that runs the high-voltage lines and undersea links. The government still owns them, through TransCo.',lat=None,lon=None),
 dict(name='Meralco',kind='Distribution',company='Manila Electric Company',place='Metro Manila and nearby provinces',note='The largest distribution utility.',lat=None,lon=None),
 dict(name='Visayan Electric',kind='Distribution',company='Aboitiz Power',place='Metro Cebu',note='',lat=None,lon=None),
 dict(name='Davao Light',kind='Distribution',company='Aboitiz Power',place='Davao City and Davao del Norte',note='',lat=None,lon=None)]
for r in infra: r['grids']={'Visayan Electric':'vis','Davao Light':'min','National Grid Corporation of the Philippines':'luz vis min'}.get(r['name'],'luz')
write('infra.json', infra)

# ---- off-grid islands and microgrids
num=lambda v:float(v) if v else None
off=[]
for l in PLANTS.split('\n'):
    isl,g,n,ty,co,town,prov,mw,dep,at,src=l.split('|'); lat,lon=map(float,at.split(','))
    off.append(dict(name=n,fuel=ty,mw=float(mw),dependable_mw=num(dep),lat=lat,lon=lon,grid=g,island=isl,company=co,place=town+(', '+prov if prov not in town else ''),groups='; '.join(groups(co)),source=src))
areas=[dict(zip(('island','grid','note'),l.split('|'))) for l in AREAS.split('\n')]
assert {(a['island'],a['grid']) for a in areas}=={(r['island'],r['grid']) for r in off}
micro=[]
for n,l in enumerate(MICRO.split('\n'),1):
    g,site,town,prov,kind,st,own,sol,die,oth,bat,homes,at=l.split('|'); lat,lon=map(float,at.split(',')); kw=[float(v) for v in (sol,die,oth) if v]; co=OWNERS.get(own,own)
    micro.append(dict(id=f'm{n}',name=site,fuel={'Diesel':'Oil','Wind':'Wind','Biomass':'Biomass'}.get(kind,'Hydro' if 'hydro' in kind else 'Solar'),tech=kind,status=st,kw=round(sum(kw),1) if kw else None,battery_kwh=num(bat),homes=int(homes) if homes else None,
        lat=lat,lon=lon,grid=g,company=co,place=town+(', '+prov if prov not in town else ''),groups='; '.join(groups(co))))
print('off-grid plants',len(off),{g:round(sum(r['mw'] for r in off if r['grid']==g),1) for g in TOTALS},'microgrids',Counter(r['status'] for r in micro))
write('offgrid_plants.json', off)
write('offgrid_areas.json', areas)
write('offgrid_totals.json', [dict(grid=g,installed_mw=a,dependable_mw=b) for g,(a,b) in TOTALS.items()])
write('microgrids.json', micro)
