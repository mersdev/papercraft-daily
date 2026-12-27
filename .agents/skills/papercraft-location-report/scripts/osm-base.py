import xml.etree.ElementTree as ET,json,sys
from pathlib import Path
d=Path(sys.argv[1]);root=ET.parse(d/'osm-base.xml').getroot();coords={n.attrib['id']:[round(float(n.attrib['lon']),5),round(float(n.attrib['lat']),5)] for n in root.findall('node')};features=[]
for w in root.findall('way'):
 t={a.get('k'):a.get('v') for a in w.findall('tag')}
 kind=None
 if t.get('highway'):kind=t['highway'] if t['highway'] in ('primary','secondary','tertiary','motorway','trunk','residential','unclassified','service','pedestrian') else 'path'
 elif t.get('building'):kind='building'
 elif t.get('waterway'):kind='water'
 elif t.get('railway'):kind='rail'
 elif t.get('natural')=='water':kind='waterarea'
 elif t.get('leisure') in ('park','garden','playground','pitch') or t.get('landuse') in ('grass','forest','recreation_ground'):kind='green'
 if not kind:continue
 pts=[coords[a.get('ref')] for a in w.findall('nd') if a.get('ref') in coords]
 if len(pts)<2:continue
 polygon=kind in ('building','green','waterarea') and pts[0]==pts[-1] and len(pts)>3
 if kind in ('building','green','waterarea') and not polygon:continue
 props={'k':kind}
 if t.get('name') and kind not in ('building','path','service'):props['n']=t['name']
 features.append({'type':'Feature','properties':props,'geometry':{'type':'Polygon' if polygon else 'LineString','coordinates':[pts] if polygon else pts}})
(d/'osm-basemap.json').write_text(json.dumps({'type':'FeatureCollection','features':features},ensure_ascii=False,separators=(',',':')))
print('OSM features',len(features),(d/'osm-basemap.json').stat().st_size)
