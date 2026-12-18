"""Deterministic local browser tests; no remote model, microphone, or location service."""
from pathlib import Path
import sys,json
from playwright.sync_api import sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8323/'
assert url.startswith(('http://127.0.0.1','http://localhost'))
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport=dict(width=375,height=780),is_mobile=True,has_touch=True)
 errors=[];posts=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('request',lambda r: posts.append(r.post_data_json) if r.method=='POST' else None)
 page.set_default_timeout(6500)
 page.add_init_script("""(()=>{
 window.geo=0;window.watched=0;window.talk=[];window.log=[];
 const g=navigator.geolocation;
 g.watchPosition=(ok,fail,options)=>{window.ok=ok;window.fail=fail;geo++;return watched++};
 g.clearWatch=id=>{--geo};
 const media=HTMLMediaElement.prototype.play;
 HTMLMediaElement.prototype.play=function(){if(window.rejectStory&&this.src.endsWith('zh.mp3'))return Promise.reject(new DOMException('tap','NotAllowedError'));return media.call(this)};
 window.WalkTest=1;
 document.addEventListener('playing',e=>log.push(e.target.getAttribute('src')),true)
 })()""")
 page.route('**/api/guide',lambda r:r.fulfill(status=503,json={'error':'offline'}))
 page.goto(url)
 page.evaluate("""()=>{
 window.go=(id,accuracy=5,age=0)=>{
 let [longitude,latitude]=typeof id==='string'?CENTRES[id]:id;
 ok({coords:{longitude,latitude,accuracy},timestamp:Date.now()-age})
 };
 WalkVoice.supported=()=>({read:true});
 WalkVoice.read=(m,l,evt)=>{talk.push(m);evt.onBusy?.(true);evt.onBusy?.(false)}
 }""")
 def test(s):assert page.evaluate(s),(s,page.locator('#guideBar').inner_text(),errors)
 def go(s):page.evaluate(s);page.wait_for_timeout(90)
 def tap(s):page.click('#'+s)
 tap('guideStart');test('geo===0');tap('liveStart');test('geo===1')
 go('fail({code:1})');test("geo===0 && document.querySelector('dialog').open && document.querySelector('.gError').textContent.includes('定位权限')")
 tap('liveStart');page.wait_for_timeout(1000)
 go("go([116,39])");test("document.querySelector('#guideSub').textContent.includes('直线距离')")
 go("go('bagong',120)");test("document.querySelector('#guideTop').textContent.includes('精度不足')")
 go("go([114.29450,30.58888])");test("document.querySelector('#guideTop').textContent.includes('多栋')")
 go("go('bagong',5,20000)");test("!log.some(s=>s.endsWith('zh.mp3'))")
 go("window.rejectStory=true;go('bagong')");go("go('bagong')")
 test("document.querySelector('#guideBar').dataset.play==='blocked'")
 go('window.rejectStory=false');tap('guidePlay')
 page.wait_for_function("log.includes('audio/bagong-zh.mp3')")
 go("go('bagong')");go("go('bagong')")
 test("log.filter(s=>s.endsWith('bagong-zh.mp3')).length===1")
 go("document.querySelector('audio').currentTime=document.querySelector('audio').duration-0.08")
 page.wait_for_function("talk.length>0");test("talk[0]===DATA.buildings[0].f.corner[0]")
 go("ask('下一站去哪？')")
 test("talk.at(-1).includes('直线距离') && document.getElementById('text').querySelector('.cite') && document.getElementById('text').textContent.includes('八七会议会址')")
 assert posts==[{'id':'bagong','theme':'detail'}],posts
 tap('handle')
 go("document.getElementById('q').value='待发送问题';go('shunfeng')");go("go('shunfeng')")
 test("document.getElementById('q').value==='待发送问题'")
 go("document.getElementById('q').value='';document.getElementById('q').blur()")
 tap('guideEnd')
 test("geo===0 && !document.getElementById('text').textContent.includes('直线距离')")
 before=page.evaluate("log.length")
 go("go('august')");go("go('august')")
 test("log.length==="+str(before)+" && !log.includes('audio/august-zh.mp3')")
 tap('guideStart');tap('theme-audio');tap('liveStart')
 go("go('shunfeng')")
 page.wait_for_function("log.includes('audio/shunfeng-zh.mp3')",timeout=6300)
 test('geo===1')
 tap('enter3d');test('geo===0');tap('mapBack');test('geo===1')
 tap('guideEnd');test('geo===0')
 tap('menu');tap('lang');tap('guideStart');tap('theme-audio');tap('demoStart')
 page.wait_for_function("log.includes('audio/shunfeng-en.mp3')")
 test("geo===0 && document.querySelector('#guideTop').textContent.includes('Demo')")
 tap('guideEnd');assert not errors,errors
 print('PERMISSION=OK FAR=OK WEAK=OK AMBIGUITY=OK STALE=OK TAP_RETRY=OK REPEAT=OK')
 print('LOCAL_EXTRA=OK NEXT_LOCAL=OK DRAFT=OK STOP=OK DWELL=OK 3D=OK EN_DEMO=OK ERRORS=0')
 browser.close()
