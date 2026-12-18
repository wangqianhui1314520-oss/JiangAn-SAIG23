"""Public smoke test, including a single live Kimi call."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
out=root/'verify';out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':393,'height':852},is_mobile=True,has_touch=True,device_scale_factor=1.5)
 p.set_default_timeout(45000)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 resp=p.goto('https://jiangan-walk-3d.wangqianhui1314520.chatgpt.site/',wait_until='domcontentloaded',timeout=55000)
 print('home',resp.status,p.title(),flush=True)
 assert resp.status==200
 p.wait_for_selector('.poi[aria-pressed=true]')
 p.wait_for_function("Array.from(document.querySelectorAll('.poi img')).filter(i=>i.naturalWidth>200).length===10")
 p.wait_for_timeout(700)
 print('map',p.locator('.poi').count(),p.locator('#state').inner_text(),flush=True)
 p.screenshot(path=str(out/'公网首页.png'))
 p.tap('#play');p.wait_for_function("document.querySelector('audio').currentTime>.2");p.tap('#play')
 p.tap('#find');p.fill('#find','大智门');p.tap('[data-id=dazhi]')
 p.tap('#enter3d');p.wait_for_selector('#world')
 p.wait_for_timeout(1150);print('WebGL',p.locator('h1').inner_text(),flush=True)
 p.tap('.pin[data-n="1"]');p.wait_for_timeout(600)
 assert '15.7' in p.locator('#text').inner_text()
 p.tap('#handle');p.wait_for_timeout(430)
 p.tap('#mapBack')
 p.tap('#q');p.wait_for_timeout(350);p.fill('#q','这座老火车站地下联通各站台的通道有多长？')
 with p.expect_response('**/api/ask',timeout=45000) as response:p.tap('#send')
 p.wait_for_timeout(650)
 print('KIMI',response.value.status,response.value.text()[:220],flush=True)
 print(p.locator('#notice').inner_text(),p.locator('#text').inner_text(),flush=True)
 assert response.value.status==200 and '15.7' in p.locator('#text').inner_text() and 'X2' in p.locator('#text').inner_text()
 p.screenshot(path=str(out/'公网问答.png'))
 p.tap('#refs');assert '282' in p.locator('#contents').inner_text()
 assert not errors,errors
 print('PUBLIC: 10 pins and images, audio, search, model, hotspot, answer, reference OK')
 b.close()
