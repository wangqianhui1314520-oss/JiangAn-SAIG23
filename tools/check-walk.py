"""Browser smoke for the opt-in walk. Simulated positions; no real GPS or paid calls by default."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys
target=sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8323/"
real='--live' in sys.argv
root=Path(__file__).resolve().parents[1]; folder=root/'verify'; folder.mkdir(exist_ok=True)
assert real or target.startswith(('http://127.0.0.1','http://localhost'))
geo=lambda x,y,a=5:dict(longitude=x,latitude=y,accuracy=a)
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 errors=[]
 for phone in [True,False]:
  ctx=b.new_context(viewport=dict(width=390 if phone else 1366,height=844 if phone else 860),is_mobile=phone,has_touch=phone,device_scale_factor=1.5 if phone else 1,permissions=['geolocation'],geolocation=geo(114.29452,30.58872))
  p=ctx.new_page()
  p.set_default_timeout(8000)
  p.on("pageerror",lambda e:errors.append(str(e)))
  p.add_init_script("""(() => {
   window.tracked=0;window.dropped=0;window.played=[];
   const g=navigator.geolocation;
   if(g){
   const watch=g.watchPosition.bind(g),clear=g.clearWatch.bind(g);
   g.watchPosition=(...a)=>{++window.tracked;return watch(...a)};
   g.clearWatch=(...a)=>{++window.dropped;return clear(...a)};
   }
   document.addEventListener('playing',e=>window.played.push(e.target.getAttribute('src')),true)
  })()""")
  req=[]
  p.on('request',lambda r: req.append(r.post_data_json) if r.url.endswith('/api/guide') else None)
  def snap(name):
   p.wait_for_timeout(560);p.screenshot(path=str(folder/(('phone-' if phone else 'desktop-')+name+'.png')))
  def status():return p.locator('#guideBar').inner_text().replace('\n',' / ')
  if not real:p.route('**/api/guide',lambda r:r.fulfill(status=503,json={'error':'offline'}))
  res=p.goto(target,wait_until='domcontentloaded',timeout=55000)
  print('page',res.status,'geo_policy',p.evaluate("document.featurePolicy?.allowsFeature('geolocation')"),flush=True)
  p.wait_for_selector('#guideStart')
  assert p.evaluate('window.tracked===0')
  snap('home')
  p.click('#guideStart');snap('setup')
  if real and not phone:p.click('#theme-audio')
  p.click('#liveStart')
  p.wait_for_timeout(1100)
  print('start',status(),errors,flush=True)
  ctx.set_geolocation(geo(114.294585,30.58871))
  p.wait_for_function("played.includes('audio/bagong-zh.mp3')",timeout=18000)
  if phone and real:
   p.wait_for_function("document.querySelector('#guideExtra').textContent.includes('AI 选讲')",timeout=35500)
   print('PUBLIC DEEPSEEK',p.locator('#guideExtra').text_content(),flush=True)
  snap('live')
  print('arrived',status(),p.evaluate('played'),req,flush=True)
  assert p.evaluate("played.filter(x=>x.endsWith('bagong-zh.mp3')).length===1")
  p.click('#guideStatus');snap('detail');p.click('#close')
  p.click('#guidePlay');assert p.evaluate("document.querySelector('audio').paused&&tracked===dropped")
  p.click('#guidePlay');p.wait_for_timeout(490)
  assert p.evaluate('tracked===dropped+1')
  p.click('#guideEnd')
  assert p.evaluate("tracked===dropped&&document.querySelector('audio').paused")
  p.click('#guideStart');p.click('#theme-audio');p.click('#demoStart')
  p.wait_for_function("document.querySelector('audio').src.endsWith('bagong-zh.mp3')&&!document.querySelector('audio').paused",timeout=9000)
  snap('demo')
  assert p.evaluate('tracked===dropped')
  p.click('#guideNext')
  p.wait_for_function("played.includes('audio/shunfeng-zh.mp3')")
  assert 'shunfeng' in p.url and '模拟' in status()
  p.click('#guideEnd')
  assert p.evaluate('tracked===dropped')
  assert all(set(x)=={'id','theme'} for x in req)
  print('MOBILE' if phone else 'DESKTOP','GPS_MOCK=OK PAUSE=OK DEMO=2/2 END=OK PAYLOAD=OK',flush=True)
  ctx.close()
 assert not errors,errors
 b.close()
