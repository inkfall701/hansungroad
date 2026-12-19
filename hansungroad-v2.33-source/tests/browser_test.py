from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,time,os
from shutil import which
root=Path(__file__).resolve().parents[1]
shots=Path(os.environ.get('HSU_SCREENSHOTS',root/'test-output'));shots.mkdir(exist_ok=True,parents=True)
server=None
html=(root/'dist/index.html').read_text()
store={}
def load_demo(p,key):
 import json
 global store
 try: store.update(p.evaluate('window.__store||{}'))
 except Exception: pass
 p.goto('about:blank')
 payload=html.replace("new URLSearchParams(location.search).get('demo')",json.dumps(key))
 bootstrap='<script>window.__store='+json.dumps(store,ensure_ascii=False)+';Object.defineProperty(window,"localStorage",{value:{getItem:k=>window.__store[k]??null,setItem:(k,v)=>{window.__store[k]=String(v)}}});</script>'
 p.set_content(payload.replace('<body>','<body>'+bootstrap,1));p.wait_for_selector('#main .heading',timeout=5000)
try:
 time.sleep(.5)
 with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or which('chromium') or which('chromium-browser'),args=['--no-sandbox']);p=b.new_page(viewport={'width':1440,'height':960});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  url='http://127.0.0.1:5173/'
  for key in ['computing','mechanical','returning']:
   load_demo(p,key)
   assert p.evaluate('datasetId')==key
   print('DATA',key,p.evaluate('({earned:metrics(plan()).earned,pending:metrics(plan()).pending,tracks:state.profile.track1+"/"+state.profile.track2})'),flush=True)
   assert p.locator('#nav [data-action^="nav:"]').count()==23
   for route in p.evaluate('NAV.map(x=>x[0])'):
    p.evaluate('(r)=>navigate(r)',route); assert p.locator('#main h1').count()==1,route
    assert not errors,(key,route,errors)
   print('PASS 23 routes',key,flush=True)
   p.evaluate("navigate('road')")
   assert p.locator('.past-panel').count()==0 and p.locator('.roadlayout .sticky').count()==0
   if key=='computing':
    p.screenshot(path=str(shots/'hanseongroad-v2.2-road.png'),animations='disabled');p.evaluate("navigate('home')");p.screenshot(path=str(shots/'hanseongroad-v2.2-home.png'),animations='disabled');p.evaluate("navigate('simleave')");print('sim fields',p.locator('#simterm').input_value(),p.locator('#simterm + .numeric-term').get_attribute('data-valid')); p.locator('[data-action="runsim"]').click();assert p.evaluate('Boolean(simResult)');p.screenshot(path=str(shots/'hanseongroad-v2.2-simulation.png'),animations='disabled');
    p.locator('[data-action="savesim"]').click();assert p.evaluate('state.plans.length')==2;assert p.evaluate('state.history.length')==20;print('PASS sim copy',flush=True)
    p.evaluate("navigate('recommend')");assert p.locator('[data-action="applyimport"]').count()==1;p.screenshot(path=str(shots/'hanseongroad-v2.2-recommend.png'),animations='disabled');p.locator('[data-action="applyimport"]').click();assert p.evaluate('state.plans.length')==3;print('PASS preview/import',flush=True)
   if key=='mechanical':
    p.evaluate("navigate('recommend')");assert p.locator('[data-action="selecttemplate"]').count()>=1;assert p.evaluate('rankedRoadmaps().every(x=>x.tracks.every(t=>["기계공학","전자공학"].includes(t)))');p.evaluate("navigate('simtrack')");assert p.locator('[data-action="runsim"]').count()==0;print('PASS mechanical no unsupported track data',flush=True)
   if key=='returning':
    p.evaluate("navigate('confirm')");assert p.locator('[data-past-code]').count()==20;p.screenshot(path=str(shots/'hanseongroad-v2.2-history.png'),animations='disabled');p.locator('[data-past-code="V020002"]').select_option('done');p.locator('[data-action="savepast"]').click();assert p.evaluate('metrics(plan()).earned')==3;assert p.evaluate('metrics(plan()).pending')==19;print('PASS unknown result confirmation',flush=True)
    load_demo(p,key);assert p.evaluate('metrics(plan()).earned')==3;print('PASS simulated localStorage reload',flush=True)
    p.evaluate("navigate('simleave')");p.locator('[data-action="runsim"]').click();assert p.evaluate('Boolean(simResult)');assert p.evaluate('simResult.leaveScenario.start>state.profile.current');print('PASS returning leave simulation beyond original calendar horizon',flush=True)
    p.evaluate("navigate('leave')");assert p.evaluate('!actualLeaveSlots().includes(1)&&!actualLeaveSlots().includes(9)&&actualLeaveSlots().includes(4)');p.screenshot(path=str(shots/'hanseongroad-v2.2-leave.png'),animations='disabled')
    p.locator('#actualleave + .numeric-term [data-n=year]').fill('2023');p.locator('#actualleave + .numeric-term [data-n=semester]').fill('2');p.locator('[data-action="actualleave"]').click();assert p.evaluate('actualBlocked(4)');assert p.evaluate('metrics(plan()).earned')==3;p.locator('[data-action="cancelleave"]').first.click();p.locator('[data-action="confirmcancelleave"]').click();assert p.evaluate('!actualBlocked(4)');print('PASS leave registration/cancellation and actual records preserved',flush=True)
  load_demo(p,'computing');assert p.evaluate('state.plans.length')==3 and p.evaluate('metrics(plan()).earned')==56;print('PASS profile storage isolation',flush=True)
  p.evaluate("state.active='main';setResult('CS202',4,'failed',true);setResult('CS203',4,'failed',true);save();navigate('recover')");assert p.evaluate('pendingEvents().length')==2;p.locator('[data-action="runrecover"]').click();assert p.evaluate('Boolean(recovery)');assert p.evaluate('metrics(plan()).earned')==56;assert p.evaluate('recovery.recoveryIds.length')==2;print('PASS integrated recovery preview, actual history preserved',flush=True)
  p.set_viewport_size({'width':360,'height':800});p.evaluate("navigate('home')");p.screenshot(path=str(shots/'hanseongroad-v2.2-mobile.png'),animations='disabled');assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1');p.locator('#menubtn').click();p.locator('[data-action="nav:simleave"]').click();assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1');assert not errors,errors;print('PASS mobile navigation / no page overflow / no JS errors',flush=True)
  b.close()
finally:
 pass
