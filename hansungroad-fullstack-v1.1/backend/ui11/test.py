from playwright.sync_api import sync_playwright
from pathlib import Path
import json,subprocess,tempfile,os
bundle=json.load(open('dist/portal-web.json'))['files']
feed=subprocess.check_output(['node','--input-type=module','-e',"""import {viewProgram} from './programs.mjs';import data from './programs-live.json' with {type:'json'};console.log(JSON.stringify(data.rows.map(x=>viewProgram({...x,listed:true},data.syncedAt))))"""]).decode()
with tempfile.TemporaryDirectory() as folder,sync_playwright() as w:
 for k,v in bundle.items():
  path=Path(folder)/k;path.parent.mkdir(exist_ok=True,parents=True);path.write_text(v)
 (Path(folder)/'src/program-data.js').write_text('const NOTICE_META={},NOTICE_ROWS='+feed+',PROGRAMS=NOTICE_ROWS,PROGRAM_BY_ID=Object.fromEntries(PROGRAMS.map(p=>[p.id,p])),PROGRAM_SNAPSHOT="2026-12-22";')
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=1440,height=940));p.set_default_timeout(1800)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)[:160]))
 p.add_init_script("Date.now=()=>Date.parse('2026-12-22T12:00:00+09:00')")
 p.goto((Path(folder)/'index.html').as_uri())
 print('initial',errors)
 assert p.locator('.radar11').count()
 p.evaluate("""()=>{const s=seed();Object.assign(s.profile,{entry:2025,track1:'개발',track2:'경영',name:'테스트',freeGoal11:20});s.timelineBase=2025;s.setupDone=true;s.plans[0].tracks=['개발','경영'];window.loadAcademicState(s)}""")
 assert p.locator('.radar11 .earned polygon').count()
 p.evaluate("""()=>{state.profile.freeGoal11=null;render()}""")
 assert not p.locator('.radar11 .earned polygon').count()
 p.click('.hexa-panel summary');p.fill('#goal11 input','20');p.click('#goal11 button')
 p.evaluate("""()=>{const keys=['G101','G102','GEN0691','GEN0923','CS101','CS202','MG201','CTA0012','M033013'];state.history=keys.map(code=>({term:1,code,status:'done',credit:catalog[code].cr,pt:0}));state.profile.current=2;state.profile.studyTerm=2;plan().entries=keys.map((code,i)=>({id:String(i),code,term:1}));render()}""")
 assert p.evaluate("metrics(plan()).earned>0")
 assert p.locator('.radar11 .earned polygon').count()
 print('non-empty',p.inner_text('.radar11')[:220])
 assert not p.locator('.group-title[aria-expanded=true]').count()
 p.click('#more11');assert p.is_visible('#extra11') and p.locator('#extra11 + #more11').count()
 p.click('#more11');assert not p.is_visible('#extra11')
 p.click('.group-title[data-index="0"]');assert not p.locator('.nav-child[data-action="nav:all"]').count()
 def nav(k):p.click('.nav-child[data-action="nav:'+k+'"]')
 nav('road');p.click('.tabs11 [data-action="nav:all"]');p.click('[data-action=openyear]')
 assert p.locator('.road31').count()
 nav('outside');assert '교외' in p.inner_text('h1')
 nav('activity');assert p.locator('.program-tabs button').count()==5
 p.click('[data-value=catalog]');p.select_option('#status11','soon')
 assert p.evaluate("programList().length>0 && programList().every(x=>programStatus(x)==='snapshot-open'&&Date.parse(x.end)-Date.now()<=604800000)")
 p.select_option('#status11','any');print('programs',p.locator('.program-card').count());assert p.locator('.program-card').count()
 p.click('.fav-btn');p.click('[data-value=favorite]');assert p.locator('.program-card').count()==1
 for width in (1440,768,375):
  p.set_viewport_size(dict(width=width,height=920))
  for page in ['home','all','road','activity','outside']:
   p.evaluate('id=>navigate(id)',page);p.wait_for_timeout(250)
   size=p.evaluate('document.documentElement.scrollWidth')
   assert size<=width,(width,page,size)
   if width==1440 and page=='home':p.screenshot(path='/tmp/v11.png')
 print('errors',errors);assert not errors
 print('PASS')
