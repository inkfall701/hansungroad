import http.server,threading
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
from playwright.sync_api import sync_playwright
from shutil import which
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM_PATH') or which('chromium'),args=['--no-sandbox','--disable-gpu','--no-zygote','--disable-features=UseDBus,FontationsFontBackend','--js-flags=--jitless','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':1440,'height':960});p.set_default_timeout(2500)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 E=p.evaluate
 def click(k):p.locator('[data-dx="'+k+'"]').first.click()
 def shot(k):p.screenshot(path='screenshots/32-'+k+'.png',animations='disabled')
 for s in ['mechanical','returning','computing']:
  p.goto(f'http://127.0.0.1:{server.server_port}/dist/?demo='+s)
  if p.locator('[data-action=setupskip]').count():p.locator('[data-action=setupskip]').click()
  print(s,errors,E('state.stars32'),E('NAV.length'))
  for k in E('NAV.map(n=>n[0])'):E('k=>navigate(k)',k);assert p.locator('#main h1').count()
  assert not E('state.stars32.length')
  click('star');p.reload();assert E('state.stars32.length')==1
  print('PASS menus & persistence')
 E("navigate('home')");shot('home')
 p.fill('#lookup32','졸업');assert p.locator('#found32 button').count()
 E("navigate('grad')");p.locator('[data-dx=pick][data-val=all]').click();shot('grad')
 print(errors,E('metrics(plan()).expected'))
 h=E('JSON.stringify(state.history)');n=E('plan().entries.length')
 click('put');assert E('plan().entries.length')==n+1
 print('added',E('metrics(plan()).expected'))
 E("navigate('simcompare')");orig=E('JSON.stringify(plan())')
 for i in [1,4,6,7,8,9]:
  click('new');p.select_option('#kind32',index=i)
  if i==6:p.fill('#aim32','창업')
  click('make');print(i,errors,E('state.plans.length'))
 assert E('JSON.stringify(plan())')==orig
 p.locator('[data-select32]').first.check();shot('compare')
 click('preview');click('apply');print(errors,E('plan().leave'))
 assert E('plan().leave.length')
 p.reload();E("navigate('simcompare')");p.locator('[data-val=backup]').click();click('apply')
 assert E('JSON.stringify(state.history)')==h and E('plan().entries.length')==n+1 and not E('plan().leave.length')
 print('PASS history apply restore')
 for width in [375,768,1440]:
  p.set_viewport_size({'width':width,'height':900})
  for k in ['home','grad','simcompare','road','recommend']:
   E('k=>navigate(k)',k);assert E('document.documentElement.scrollWidth<=innerWidth'),(width,k)
   if width==375 and k=='simcompare':shot('mobile')
 print('PASS widths',errors);assert not errors
