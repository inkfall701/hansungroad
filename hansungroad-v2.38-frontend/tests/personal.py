from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/tmp/chromium'),args=['--no-sandbox'])
 p=b.new_page();p.set_default_timeout(2200);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(Path('dist/index.html').resolve().as_uri()+'?demo=mechanical')
 print(errors,p.locator('body').inner_text()[:180])
 E=p.evaluate
 assert not p.locator('#datasetselect').count()
 p.fill('[name=name]','테스트')
 def nxt():p.click('[data-action=setupnext]')
 nxt();p.select_option('[name=track1]','기계공학');p.select_option('[name=track2]','전자공학');p.fill('[name=goal]','로봇');nxt();nxt();nxt()
 print(errors,E('[state.setupDone,state.history.length,plan().entries.length,plan().tracks]'))
 assert E('state.setupDone&&!state.history.length&&!plan().entries.length&&!metrics(plan()).earned')
 p.reload();assert E('state.profile.track1==="기계공학"')
 for k in E('NAV.map(x=>x[0])'):E('k=>navigate(k)',k)
 assert not errors,errors
 print('PASS')
