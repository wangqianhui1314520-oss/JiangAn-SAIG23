"""25 manual acceptance prompts via the real page. Live requests use the site's paid quota."""
import time, json, argparse
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser()
ap.add_argument('--live',action='store_true',required=True,help='Makes 25 model calls')
ap.add_argument('--url',default='https://jiangan-walk-3d.wangqianhui1314520.chatgpt.site/')
opt=ap.parse_args()
base=Path(__file__).resolve().parent.parent
items=json.loads((base/'blind.json').read_text(encoding='utf8'))
buildings={b['id']:b for b in json.loads((base/'data.json').read_text(encoding='utf8'))['buildings']}
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1400,'height':900})
 p.set_default_timeout(48000)
 assert p.goto(opt.url,wait_until='domcontentloaded').status==200
 p.wait_for_selector('.poi[aria-pressed=true]')
 print(opt.url,flush=True)
 last=0;tot=[0,0];live=0
 for index,item in enumerate(items,1):
  time.sleep(max(0,7.1-(time.monotonic()-last)))
  k=item['id'];q=item['q'];expect=item['expect'];record=buildings[k]
  p.click('#all');p.click('[data-id="'+k+'"]')
  p.fill('#q',q);last=time.monotonic()
  with p.expect_response('**/api/ask') as r:p.click('#send')
  p.wait_for_function("()=>/已匹配|已核对|DeepSeek ·|AI 服务|AI unavailable/.test(document.getElementById('notice').innerText)")
  a=p.locator('#text').inner_text()
  refs=p.locator('#text .cite').all_inner_texts()
  islive=r.value.status==200 and r.value.json().get('engine')=='live'
  if islive:live+=1
  en=int(p.locator('html').get_attribute('lang')=='en')
  ok=all(record['f'][field][en] in a and record['f'][field][2] in refs for field in expect) if expect else not refs and ('暂无确切资料' in a or 'No verified information' in a)
  if ok:tot[int(not expect)]+=1
  print(index,'PASS' if ok else 'MISS',r.value.status,'LIVE' if islive else 'LOCAL',q,'=>',a.replace(chr(10),' '),flush=True)
  if index==23:p.screenshot(path=str(base/'verify/09-边界.png'),full_page=True)
 b.close()
 print('ANSWER_TEXT_AND_CITATION=%d/20 UNKNOWN=%d/5 LIVE=%d/25'%(*tot,live))
