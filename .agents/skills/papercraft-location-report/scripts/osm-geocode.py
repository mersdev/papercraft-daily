import json, sys,time,urllib.request,urllib.parse
from pathlib import Path
d=Path(sys.argv[1]); queries=json.loads((d/'osm-queries.json').read_text()); out=d/'osm-geocodes.json'
data=json.loads(out.read_text()) if out.exists() else {}
for key,query in queries.items():
 if key in data and data[key]:continue
 params={'format':'jsonv2','q':query,'limit':3,'polygon_geojson':1,'countrycodes':'my'}
 url='https://nominatim.openstreetmap.org/search?'+urllib.parse.urlencode(params)
 req=urllib.request.Request(url,headers={'User-Agent':'PapercraftByYing/1.0 street report research (public analysis: mersdev.github.io/papercraft-daily/)'})
 try:
  with urllib.request.urlopen(req,timeout=30) as r: results=json.load(r)
  data[key]=results;out.write_text(json.dumps(data,ensure_ascii=False));print(key,[(r['name'],r['display_name'],r['lat'],r['lon'],r['osm_id'],r['geojson']['type']) for r in results],flush=True)
 except Exception as e: print(key,e,flush=True)
 time.sleep(1.3)
