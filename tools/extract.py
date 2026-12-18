from pathlib import Path
import sys,json,time
sys.path.insert(0,'.deps')
import osmium,shapely
from collections import Counter
from shapely.geometry import mapping,shape,box
west,south,east,north=114.267,30.565,114.327,30.625
bbox=box(west,south,east,north)
f='hubei.osm.pbf'
factory=osmium.geom.GeoJSONFactory()
features=[];raw=[];count=Counter();errs=Counter()
tags=set('highway railway waterway water natural landuse building amenity leisure tourism place historic public_transport shop office sport bridge aeroway recreation_ground barrier boundary route traffic_calming area'.split())
def append(t,p,g):
 if g.is_empty:return
 if not bbox.contains(g):
  if not g.is_valid:g=g.buffer(0)
  g=g.intersection(bbox)
  if g.is_empty:return
 geom=json.loads(shapely.to_geojson(g))
 features.append({'type':'Feature','id':t,'properties':p,'geometry':geom})
 count[geom['type']]+=1
 if geom['type'] in ['MultiPolygon','Polygon'] and ('water' in p or p.get('natural') in ['water','coastline']):
  print(t,p.get('name'),g.area,flush=True)
start=time.time()
for o in osmium.FileProcessor(f).with_locations().with_areas():
 if o.is_node():
  if not (west<=o.location.lon<=east and south<=o.location.lat<=north) or not len(o.tags):continue
  p=dict(o.tags)
  if not tags.intersection(p) and 'name' not in p:continue
  raw.append(dict(type='node',id=o.id,lat=o.location.lat,lon=o.location.lon,tags=p))
  append('n'+str(o.id),p,shapely.Point(o.location.lon,o.location.lat))
 elif o.is_way():
  if not len(o.tags) or not len(o.nodes):continue
  if not any(west<=n.lon<=east and south<=n.lat<=north for n in o.nodes):continue
  p=dict(o.tags)
  if not tags.intersection(p) and 'name' not in p:continue
  raw.append(dict(type='way',id=o.id,geometry=[dict(lat=n.lat,lon=n.lon) for n in o.nodes],tags=p))
  if not o.is_closed() or p.get('area')=='no' or 'highway' in p or 'railway' in p or 'barrier' in p or 'waterway' in p: 
   try:append('w'+str(o.id),p,shapely.from_geojson(factory.create_linestring(o)))
   except Exception as e:errs[str(e)[:80]]+=1
 elif o.is_area():
  if not len(o.tags):continue
  p=dict(o.tags)
  if not tags.intersection(p) and 'name' not in p:continue
  if 'area' not in p and ('highway' in p or 'railway' in p or 'barrier' in p or ('waterway' in p and 'water' not in p)):continue
  try:
   rings=list(o.outer_rings())
   if not any(west<=n.lon<=east and south<=n.lat<=north for ring in rings for n in ring):continue
   area=shapely.from_geojson(factory.create_multipolygon(o))
   if len(area.geoms)==1:area=area.geoms[0]
   append(('w' if o.from_way() else 'r')+str(o.orig_id()),p,area)
  except Exception as e:errs[str(e)[:80]]+=1
print('Counts',count,len(raw),'Errors',errs,'Time',time.time()-start,flush=True)
credit='© OpenStreetMap contributors — ODbL 1.0. https://www.openstreetmap.org/copyright · https://opendatacommons.org/licenses/odbl/1-0/ · via Geofabrik Hubei 2026-12-17T21:20:51Z'
for fn,out in [('hankou.geojson',dict(type='FeatureCollection',features=features,attribution=credit,bbox=[west,south,east,north])),('ways.json',dict(elements=raw,attribution=credit))]:
 Path(fn).write_text(json.dumps(out,separators=(',',':'),ensure_ascii=False),encoding='utf-8')
 print(fn,Path(fn).stat().st_size,flush=True)
