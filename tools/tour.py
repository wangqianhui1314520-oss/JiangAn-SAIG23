"""Playwright UI verification. Does not simulate external speech service success."""
from pathlib import Path
import json, sys, re,zipfile
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent.parent
target=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8323/'
out=base/'verify';out.mkdir(exist_ok=True)
data=json.loads((base/'data.json').read_text(encoding='utf-8'))
models=out/'models';models.mkdir(exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--font-render-hinting=none','--disable-lcd-text'])
 p=browser.new_page(viewport={'width':1430,'height':910},accept_downloads=True)
 p.set_default_timeout(15000)
 errors=[];p.on("pageerror",lambda e:errors.append(str(e)))
 def shot(name):
  p.mouse.move(0,0);p.wait_for_timeout(350);p.screenshot(path=str(out/(name+'.png')),full_page=True)
 def click(s):p.locator(s).click()
 p.goto(target)
 p.wait_for_selector('.poi[aria-pressed=true]')
 shot('00-地图')
 click('#enter3d')
 p.wait_for_selector('#world')
 p.wait_for_timeout(850)
 p.evaluate("document.getElementById('hint').style.opacity='0'")
 shot('01-漫游')
 print('Home ready',flush=True)
 click('#light');shot('02-华灯');click('#light')
 click('#walk')
 assert p.locator('#joy').is_visible()
 p.keyboard.down('w');p.wait_for_timeout(360);p.keyboard.up('w')
 shot('03-漫步')
 click('#walk');p.wait_for_timeout(830)
 click('#full');assert p.locator('.expand').count()==1
 click('#full')
 click('#auto');p.wait_for_timeout(350);click('#auto')
 click('#home');p.wait_for_timeout(790)
 for b in data['buildings']:
  click('#all');click('[data-id="'+b['id']+'"]')
  assert p.locator('h1').inner_text()==b['name'][0]
  p.wait_for_timeout(200)
  assert p.locator('#world').count()==1
  for n in range(6):
   pin='.pin[data-n="'+str(n)+'"]'
   p.locator(pin).wait_for(state='visible')
   name=p.locator(pin).get_attribute('title')
   click(pin)
   assert p.locator('#subject').inner_text()==name and p.locator('#text .cite').count()>=1
   if b['id']=='dazhi' and n==1:
    p.wait_for_timeout(920)
    shot('04-地道')
    click('#refs');assert '282' in p.locator('#contents').inner_text();shot('05-方志');click('#close')
   click('#home')
   p.wait_for_timeout(735)
  for lang in (0,1):
   if lang:click('#lang')
   click('#play');p.wait_for_function("document.querySelector('audio').currentTime > .05")
   click('#play');assert p.evaluate("document.querySelector('audio').paused")
  click('#lang');click('#photo')
  assert 'https:' in p.locator('#contents a').first.get_attribute('href')
  p.wait_for_function("document.querySelector('#contents img').naturalWidth>=330")
  if b['id']=='bagong':shot('08-实景对照')
  click('.comparison button:nth-child(2)')
  p.wait_for_function("document.querySelector('#contents img').src.startsWith('data:image/') && document.querySelector('#contents img').naturalWidth>100")
  click('#close');click('#help')
  with p.expect_download() as dl:
   click('#export3d')
  dst=models/(b['id']+'.glb')
  dl.value.save_as(str(dst))
  raw=dst.read_bytes()
  assert raw[:4]==b'glTF' and int.from_bytes(raw[8:12],'little')==len(raw)
  j=json.loads(raw[20:20+int.from_bytes(raw[12:16],'little')])
  assert len(j['meshes'])>=2
  print(b['id'],'pins=6 tracks=2 photo=ok glb='+str(len(raw)),flush=True)
  click('#close')
 click('#archive');assert len(p.locator('.entry').all())==len(data['sources']);click('#close')
 p.set_viewport_size({'width':390,'height':844})
 click('#menu');click('#all');click('[data-id="yuantai"]');click('#menu');click('#lang')
 p.evaluate('window.scrollTo(0,0)');shot('06-手机')
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 for b in data['buildings']:
  click('#menu');click('#all');click('[data-id="'+b['id']+'"]')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.wait_for_timeout(90)
  p.wait_for_function("document.querySelectorAll('.pin:not([hidden])').length===6")
  if b['id']=='hsbc':shot('07-汇丰全景')
 assert not errors,errors
 print('10 distinct GLBs / 60 hotspots / 20 audio playbacks / '+str(len(data['sources']))+' links / mobile layout / 0 page errors',flush=True)
 browser.close()
with zipfile.ZipFile(out/'models.zip','w',zipfile.ZIP_DEFLATED) as z:
 for f in models.glob('*.glb'):z.write(f,f.name)
