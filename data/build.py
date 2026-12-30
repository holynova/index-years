"""Run with uv run --with beautifulsoup4 data/build.py [year] from project root."""
from bs4 import BeautifulSoup
import csv, json, subprocess, sys, datetime
from pathlib import Path
from decimal import Decimal as D, ROUND_HALF_UP
end=int(sys.argv[1]) if len(sys.argv)>1 else 2025
assert 2025<=end<datetime.date.today().year
def get(url):
    return subprocess.check_output(['curl','-fsSL','--max-time','25',url]).decode()
def annual(d):
    return {y:float(((D(d[y])/D(d[y-1])-1)*100).quantize(D('.01'),rounding=ROUND_HALF_UP)) for y in range(min(d)+1,end+1)}
def fred(code):
    rows=csv.reader(get('https://fred.stlouisfed.org/graph/fredgraph.csv?id='+code).splitlines())
    next(rows)
    return annual({int(date[:4]):value for date,value in rows if date[5:7]=='12' and value not in ('','.')})
def tencent(code,base):
    rows=json.loads(get(f'https://web.ifzq.gtimg.cn/appstock/app/fqkline/get?param={code},month,,{end}-12-31,1500,qfq'))['data'][code]['month']
    return annual({**{int(r[0][:4]):r[2] for r in rows if r[0][5:7]=='12'},**base})
# Hang Seng Index, annual closes 1965–88, https://en.wikipedia.org/wiki/Hang_Seng_Index
hsi=dict(enumerate('82.14 79.69 66.92 107.55 155.47 211.64 341.36 843.40 433.68 171.11 350.00 447.67 404.02 495.51 879.38 1473.59 1405.82 783.82 874.94 1200.38 1752.45 2568.30 2302.75 2687.44'.split(),1965))
rows=BeautifulSoup(get('https://www.slickcharts.com/sp500/returns/details'),'html.parser').select('tr')
sp={int(y):float(p) for y,p,*_ in (list(r.stripped_strings) for r in rows if len(r.select('td'))==4) if y.isdigit() and 1928<=int(y)<=end}
data=dict(sp=sp,ix=fred('NASDAQCOM'),cs=tencent('sh000300',{2004:'1000'}),hs=tencent('hkHSI',hsi),jp=fred('NIKKEI225'),sh=tencent('sh000001',{1990:'127.61',1991:'292.75',1992:'780.39'}))
for (key,d),start in zip(data.items(),[1928,1972,2005,1966,1950,1991]):
    assert sorted(d)==list(range(start,end+1))
    print(key,start,len(d),d[2025],d[2008])
Path('data/returns.json').write_text(json.dumps(data,indent=2,sort_keys=True)+'\n')
