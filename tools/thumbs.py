import pathlib, json, sys
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parent.parent
targets=json.loads((root/'data.json').read_text(encoding='utf8'))['buildings']
out=root/'public'/'thumb';out.mkdir(exist_ok=True)
checks=root/'verify';checks.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist'])
 p=b.new_page(viewport={'width':640,'height':440})
 p.on('pageerror',lambda e:print('error',str(e)[:200]))
 p.on('console',lambda s:print('console',s.type,s.text[:200]) if s.type=='error' else None)
 p.goto('http://127.0.0.1:8323/api/status')
 p.set_content('<body style="margin:0"><div id="v" style="height:100vh"></div><button id="joy" hidden></button><button id="walk" hidden></button><button id="auto" hidden></button><style>.pin{display:none}</style></body>')
 p.add_script_tag(path=str(root/'public/scene.js'))
 p.evaluate("window.V=JiangAn.viewer(document.getElementById('v'),()=>{})")
 for o in targets:
  k=o['id']
  if len(sys.argv)>1 and k not in sys.argv:continue
  p.evaluate("id=>V.load(id,['A','B','C'])",k)
  p.wait_for_timeout(300)
  p.screenshot(path=str(out/(k+'.jpg')),type='jpeg',quality=88)
  print(k,(out/(k+'.jpg')).stat().st_size,flush=True)
 b.close()
