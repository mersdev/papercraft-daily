import sys,json,base64,subprocess
from pathlib import Path
d=Path(sys.argv[1]);root=Path('report-v2');D=json.loads((d/'report-data.json').read_text());C=json.loads((d/'report-config.json').read_text());G=json.loads((d/'osm-geocodes.json').read_text()) if (d/'osm-geocodes.json').exists() else {}
for i,s in enumerate(D['streets'],1):
 s['num']=i
 if G.get(s['id']):
  r=G[s['id']][0]; features=[{'type':'Feature','geometry':a['geojson'],'properties':{'name':a['name']}} for a in G[s['id']] if a['name']==r['name'] and a.get('category')=='highway' and a.get('geojson',{}).get('type') in ['LineString','MultiLineString']]
  s['map']={'lat':float(r['lat']),'lon':float(r['lon']),'url':'https://www.openstreetmap.org/'+r['osm_type']+'/'+str(r['osm_id']),'geojson':{'type':'FeatureCollection','features':features}}
 else:s['map']=None
s=(root/'template.html').read_text(); strings=s+json.dumps(D,ensure_ascii=False)+json.dumps(C,ensure_ascii=False)
fonttext=''.join(sorted(set(strings+'0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ RM,.%/()—·↗©')))
(d/'report-font.txt').write_text(fonttext)
def font(weight):
 target=d/f'report-{weight}.woff2'
 subprocess.run(['pyftsubset',f'/usr/share/fonts/opentype/noto/NotoSansCJK-{weight}.ttc','--font-number=2',f'--text-file={d/"report-font.txt"}','--flavor=woff2',f'--output-file={target}'],check=True)
 return 'data:font/woff2;base64,'+base64.b64encode(target.read_bytes()).decode()
js=(root/'leaflet.js').read_text().replace('//# sourceMappingURL=leaflet.js.map','')
css=(root/'leaflet.css').read_text()
base=(d/'osm-basemap.json').read_text() if (d/'osm-basemap.json').exists() else '{"type":"FeatureCollection","features":[]}'
s=s.replace('BASE_DATA',base).replace('REPORT_TITLE',D['city']+' 开店选址地图').replace('FONT_REG',font('Regular')).replace('FONT_BOLD',font('Bold')).replace('LEAFLET_CSS',css).replace('LEAFLET_JS',js).replace('REPORT_DATA',json.dumps(D,ensure_ascii=False).replace('</','<\\/')).replace('C=CONFIG','C='+json.dumps(C,ensure_ascii=False))
s+='\n<!-- Leaflet 1.9.4 license:\n'+(root/'leaflet-license.txt').read_text()+' -->'
s+='\n<!-- Noto Sans CJK font license:\n'+Path('/usr/share/doc/fonts-noto-cjk/copyright').read_text().replace('--','—')+' -->'
(d/'report.html').write_text(s)
print(d,len(s.encode()),[(x['name'],bool(x['map'])) for x in D['streets']])
