from playwright.sync_api import sync_playwright
import json,sys
from pathlib import Path
base=Path(__file__).resolve().parent.parent
target=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8323/'
out=base/'verify';out.mkdir(exist_ok=True)
sites=json.loads((base/'data.json').read_text(encoding='utf8'))['buildings']
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 for phone in [False,True]:
  p=b.new_page(viewport={'width':393 if phone else 1440,'height':852 if phone else 900},is_mobile=phone,has_touch=phone,device_scale_factor=1.5 if phone else 1)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_default_timeout(11000)
  result=p.goto(target,wait_until='domcontentloaded',timeout=55000)
  if target.startswith('http'):assert result.status==200,result.status
  p.wait_for_selector('.poi[aria-pressed=true]')
  def tap(s):
   if phone:p.tap(s)
   else:p.click(s)
  def menu(s):
   if phone:tap('#menu')
   tap(s)
  def shot(n):
   p.mouse.move(0,0);p.wait_for_timeout(670);p.screenshot(path=str(out/(n+'.png')))
  shot('手机地图' if phone else '地图首页')
  assert p.evaluate('document.documentElement.scrollWidth===innerWidth')
  assert p.locator('#landmarks .poi').count()==10
  assert p.evaluate('Array.from(document.querySelectorAll(".poi img")).every(i=>i.naturalWidth>200)')
  tap('[data-pin=yuantai]');assert p.locator('h1').inner_text()==sites[2]['name'][0]
  p.wait_for_timeout(560)
  tap('#fav');menu('#saved')
  assert p.locator('#list .stop').count()==1
  tap('#endList');p.reload();p.wait_for_selector('#fav[aria-pressed=true]')
  tap('#fav');tap('#prev');tap('#next')
  tap('#find');p.fill('#find','银行')
  assert p.locator('#list .stop').count()==3
  if not phone:shot('搜索银行')
  tap('[data-id=citi]');assert '花旗' in p.locator('h1').inner_text()
  shot('花旗地图-手机' if phone else '花旗地图')
  tap('#spotMenu');assert p.locator('.stopOption').count()==6
  shot('六处讲解-手机' if phone else '六处讲解')
  tap('.stopTabs button:nth-child(2)')
  assert p.locator('.sourceCard').count()==len(sites[6]['f'])
  p.fill('.recordSearch','女儿墙')
  assert '1921' in p.locator('.sourceCard').first.inner_text()
  shot('知识库-手机' if phone else '知识库')
  tap('.sourceCard .cite');assert 'i2' in p.locator('dialog').inner_text()
  tap('#close')
  tap('#spotMenu');tap('.stopOption:nth-of-type(4)');p.wait_for_selector('#world')
  p.wait_for_timeout(1200)
  assert '1921' in p.locator('#text').inner_text()
  shot('屋顶年份-手机' if phone else '屋顶年份')
  if target.startswith('http'):
   assert 'stop=4#citi' in p.url
   p.reload();p.wait_for_selector('#spotIndex')
   assert '1921' in p.locator('#text').inner_text()
  for i in [4,5,0,1,2,3]:
   tap('#spotNext');p.wait_for_timeout(770)
   assert p.locator('#subject').inner_text()==sites[6]['stops'][i][0]
   p.wait_for_selector('.pin[data-n="'+str(i)+'"].selected:visible',timeout=4300)
   assert p.locator('.pin.selected:visible').count()==1
   assert p.locator('#text .cite').count()>0
  tap('#spotPrev');assert '钞票' in p.locator('#subject').inner_text()
  tap('#spotExit');tap('#mapBack');p.wait_for_selector('#base')
  print('STOPS=6 RECORD_SEARCH=OK SOURCES=OK PREV_NEXT=OK',flush=True)
  for s in sites:
   menu('#all');tap('[data-id='+s['id']+']')
   assert p.locator('h1').inner_text()==s['name'][0]
   assert p.locator('#spotMenu').is_visible()
   assert p.locator('a[href*="amap.com"]').count()==0
   assert p.locator('.poi[aria-pressed=true]').get_attribute('data-pin')==s['id']
   assert p.evaluate('document.documentElement.scrollWidth===innerWidth')
  tap('#extent');p.wait_for_timeout(590)
  count=p.locator('.poi:visible').count()
  print('phone' if phone else 'desktop','visible after fit',count,flush=True)
  assert count==10
  tap('#zoomIn');tap('#zoomOut');tap('#focus');p.wait_for_timeout(550)
  tap('#layers');tap('[data-mode=dark]');tap('#showIso')
  assert p.locator('#atlas').get_attribute('data-style')=='dark'
  tap('#showIso');tap('#layers')
  if not phone:shot('夜间地图')
  tap('#layers');tap('[data-mode=normal]');tap('#layers')
  menu('#lang');assert p.locator('h1').inner_text()==sites[9]['name'][1]
  menu('#lang')
  if phone:
   tap('#handle');p.wait_for_timeout(320);assert p.locator('#text').is_visible()
   tap('#handle');p.wait_for_timeout(320);assert not p.locator('#text').is_visible()
  else:
   tap('#closePlace');tap('#peek')
   before=p.locator('.poi[aria-pressed=true]').get_attribute('style')
   p.mouse.move(1050,550);p.mouse.down();p.mouse.move(1180,560,steps=6);p.mouse.up()
   p.wait_for_timeout(575);assert before!=p.locator('.poi[aria-pressed=true]').get_attribute('style')
  tap('#showPhoto');p.wait_for_function("document.querySelector('#contents img').naturalWidth>300")
  tap('#close');tap('#share');assert '#dazhi' in p.locator('#contents input').input_value();tap('#close')
  tap('#play');p.wait_for_function("document.querySelector('audio').currentTime>.1");tap('#play')
  tap('#enter3d');p.wait_for_selector('#world')
  p.wait_for_timeout(800);tap('.pin[data-n="1"]');assert '15.7' in p.locator('#text').inner_text()
  if phone:p.wait_for_timeout(370)
  tap('#mapBack');p.wait_for_selector('#base')
  assert not errors,errors
  print('SEARCH=3 BANKS / PICKS=10 / FAVORITE=OK / MAP-LAYERS=OK / PHOTO=OK / AUDIO=OK / 3D=OK / ERRORS=0',flush=True)
  p.close()
 b.close()
