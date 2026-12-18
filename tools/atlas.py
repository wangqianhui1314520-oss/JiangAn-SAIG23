"""Produce public/atlas.js from the Jiang'an extract of OSM / Geofabrik.
Usage: python -X utf8 tools/atlas.py input.geojson
projection in metres about 114.295 E 30.589 N (equirectangular).
License of input and extracted map database: ODbL 1.0.
"""
import sys,json,math,re
from pathlib import Path
data=json.loads(Path(sys.argv[1]).read_text('utf-8'))['features']
def xy(p):return [round((p[0]-114.295)*95910),round((30.589-p[1])*110860)]
def flat(a):
 out=[]
 for p in a:
  u=xy(p)
  if out[-2:]!=u:out.extend(u)
 return out
def category(t):
 l=t.get('landuse');n=t.get('natural');h=t.get('highway');a=t.get('leisure')
 if n=='water' or t.get('water') or a=='swimming_pool':return 'water'
 if t.get('building'):return 'building'
 if l in ['grass','flowerbed','forest','recreation_ground','meadow'] or n in ['wood','scrub','wetland','grassland'] or a in ['park','garden','pitch','track','playground']:return 'green'
 if n=='shoal':return 'sand'
 if t.get('amenity') in ['hospital','clinic','school','university','college','kindergarten']:return 'public'
 if l in ['retail','commercial']:return 'shop'
 if l:return 'block'
 if h=='pedestrian':return 'plaza'
def road(k):
 if k in ['primary','trunk','motorway']:return 6
 if k in ['secondary','primary_link','trunk_link']:return 5
 if k in ['tertiary','tertiary_link','secondary_link']:return 4
 if k in ['residential','unclassified','pedestrian']:return 3
 if k in ['living_street','service','road']:return 2
 if k in ['cycleway','path','footway','steps']:return 1
def poi(t):
 a=t.get('amenity');l=t.get('leisure');c=t.get('tourism')
 if t.get('railway')=='station':return 'rail'
 if l in ['park','garden']:return 'park'
 if c in ['museum','gallery','attraction'] or t.get('historic'):return 'museum'
 if a in ['school','university','college','library','theatre']:return 'school'
 if a in ['hospital','clinic']:return 'health'
 if a=='ferry_terminal':return 'ferry'
 if t.get('shop') in ['mall','department_store','supermarket'] or t.get('building')=='retail':return 'shop'
 if t.get('place') in ['neighbourhood','suburb','quarter'] or t.get('landuse')=='residential':return 'area'
 if c=='hotel':return 'hotel'
 if a in ['cafe','restaurant']:return 'food'
A={'blocks':[],'roads':[],'names':[]}
for f in data:
 g=f['geometry'];t=f['properties'];name=(t.get('name:zh') or t.get('name') or '').strip()
 poly=g['type'].endswith('Polygon')
 for pp in (g['coordinates'] if g['type'].startswith('Multi') else [g['coordinates']]):
  if poly:
   group=category(t);pts=flat(pp[0])
   if len(pts)<6:continue
   if group:A['blocks'].append([group,pts]+[flat(hole) for hole in pp[1:]])
  elif 'Line' in g['type']:
   typ=road(t.get('highway'));pts=flat(pp)
   if t.get('tunnel')=='yes':continue
   if typ and len(pts)>2:A['roads'].append([typ,name,pts])
   continue
  else:pts=xy(pp)
  group=poi(t)
  if not name or not group or len(name)>16 or not re.search('[一-龥]',name):continue
  if any(s in name for s in ['巴公','八七','源泰','巡捕房','詹天佑','汇丰银行','花旗银行','美国领事','大智门火车站','江滩一期','顺丰茶栈','东方汇理']):continue
  A['names'].append([group,name,round((max(pts[::2])+min(pts[::2]))/2),round((max(pts[1::2])+min(pts[1::2]))/2)])
A['roads'].sort(key=lambda x:x[0])
A['names'].sort(key=lambda p:['rail','park','ferry','school','health','museum','shop','area','hotel','food'].index(p[0]))
print({k:len(v) for k,v in A.items()})
head='// © OpenStreetMap contributors | ODbL 1.0 | https://www.openstreetmap.org/copyright\n'
Path('public/atlas.js').write_text(head+'const ATLAS='+json.dumps(A,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
