# Isolated weekly timetable fixture; run after npm test, never against production.
from pathlib import Path
import json,subprocess,tempfile,zipfile,os
from playwright.sync_api import sync_playwright
files=json.load(open('dist/portal-web.json'))['files']
def run(js):
 return subprocess.check_output(['node','--input-type=module','-e',js],text=True)
info=run("""import {material,describe,makeRules,tracks,categories} from './school.mjs'
console.log(JSON.stringify({items:material().map(describe),tracks,categories,rules:{2025:makeRules(2025)},account:'fixture',rev:1,body:null}))""")
files['src/program-data.js']='const NOTICE_META={},NOTICE_ROWS=[],PROGRAMS=NOTICE_ROWS,PROGRAM_BY_ID={},PROGRAM_SNAPSHOT="2026-12-22";'
files['src/core.js']=files['src/core.js'].replace('function render(){','function render(){campusStore.rules(state.profile.entry);')
files['index.html']=files['index.html'].replace('<body>','<body><script type="application/json" id="campusData">'+info.replace('<','\\u003c')+'</script>').replace('<script src="src/core.js">','<script src="campus-sync.js"></script><script src="src/core.js">')
files['campus-sync.js']=Path('campus-sync.js').read_text()
with tempfile.TemporaryDirectory() as folder,sync_playwright() as w:
 for k,v in files.items():
  f=Path(folder)/k;f.parent.mkdir(exist_ok=True);f.write_text(v,encoding='utf8')
 browser=w.chromium.launch(executable_path=os.getenv('CHROME') or None,args=['--no-sandbox'])
 p=browser.new_page(viewport=dict(width=1440,height=970),offline=True,accept_downloads=True)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("Date.now=()=>Date.parse('2026-12-22T12:00:00+09:00')")
 p.goto((Path(folder)/'index.html').as_uri())
 p.evaluate("""()=>{const s=seed();Object.assign(s.profile,{entry:2025,current:4.5,studyTerm:4.5,track1:'웹공학',track2:'기업경영',name:'테스트'});s.timelineBase=2025;s.setupDone=true;s.plans[0].tracks=['웹공학','기업경영'];window.loadAcademicState(s);state.history=[{code:'GEN0966',term:4.5,status:'doing'}];state.weekly29={classes:[{planId:state.plans[0].id,code:'GEN0966',year:2026,term:'WINTER',source:'school',mode:'주',section:'A',raw:'테스트 강의실 월1~2M',from:'2026-12-21',to:'2027-01-12'}],events:[]};render()}""")
 assert p.locator('#week29').count()==0
 assert p.locator('.hub-top + .hexa-panel').count()==1
 p.get_by_role('button',name='학업·로드맵',exact=True).click()
 p.get_by_role('button',name='개인시간표',exact=True).click()
 assert p.locator('#week29').count()==1
 assert '2026.12.21' in p.locator('#week29').inner_text()
 assert p.locator('select[data-enroll39]').count()==0
 assert p.locator('.enroll39:not([open])').count()==1
 assert p.locator('#week29 .w29-table,#week29 [data-w29="class"]').count()==0
 p.locator('.enroll39 summary').click()
 assert p.locator('.enroll39[open]').count()==1
 p.locator('.enroll39 summary').click()
 assert p.locator('.w29-slot').count()==96
 assert p.locator('.w29-block.class').count()==1
 assert '09:00~11:00' in p.locator('.w29-block.class').inner_text()
 p.locator('.w29-block.class').click()
 assert p.locator('.course-detail55 textarea,.course-detail55 input,.course-detail55 select').count()==0
 details=p.locator('#course-schedule58 details')
 assert not details.evaluate('(el)=>el.open')
 details.locator('summary').click()
 assert '09:00~11:00' in details.inner_text()
 assert '내 계획 인정 구분' in p.locator('.course-detail55').inner_text()
 p.click('[data-w29="course-week"]')
 p.locator('[data-w29="slot"][data-date29="2026-12-22"][data-start29="18:00"]').click()
 assert p.input_value('#w29-event-date')=='2026-12-22'
 assert p.input_value('#w29-event-start')=='18:00'
 assert p.input_value('#w29-event-end')=='19:00'
 assert p.input_value('#w29-event-kind')=='개인 일정'
 p.select_option('#w29-event-kind','비교과')
 p.fill('#w29-event-title','테스트 비교과')
 p.fill('#w29-event-date','2026-12-21')
 p.fill('#w29-event-start','09:30')
 p.fill('#w29-event-end','10:30')
 p.click('#week-event29 button[type="submit"]')
 assert p.locator('.w29-block.activity').count()==1
 assert p.locator('.w29-overlap').count()==2
 assert p.locator('.w29-day').count()==7
 assert '테스트 강의실' in p.locator('.w29-block.class').inner_text()
 assert p.locator('.w29-block.collision').count()==2
 p.locator('#main [data-action="nav:home"]').click()
 assert p.locator('#week29').count()==0 and p.locator('.hub-top + .hexa-panel').count()==1
 p.evaluate("navigate('timetable')")
 assert p.locator('.w29-block.collision').count()==2
 p.click('[data-w29="next"]')
 assert p.locator('.w29-block.class').count()==1 and p.locator('.w29-block.activity').count()==0
 p.click('[data-w29="today"]')
 assert p.locator('.w29-block').count()==2
 toggle=p.locator('#w29-save summary')
 options=p.locator('#w29-save button')
 assert options.count()==2 and not options.first.is_visible()
 toggle.press('Enter')
 options.first.press('Escape')
 assert not options.first.is_visible() and toggle.evaluate('e=>document.activeElement===e')
 toggle.click()
 with p.expect_download() as dl:p.click('[data-w29="export"]')
 path=Path(folder)/'sample.xlsx';dl.value.save_as(path)
 with zipfile.ZipFile(path) as z:
  assert z.testzip() is None
  assert 'xl/worksheets/sheet1.xml' in z.namelist()
  assert '테스트 비교과' in z.read('xl/worksheets/sheet2.xml').decode('utf8')
 assert not options.first.is_visible()
 toggle.click()
 with p.expect_download() as image:options.last.click()
 jpg=Path(folder)/'sample.jpg';image.value.save_as(jpg)
 assert image.value.suggested_filename.endswith('.jpg') and jpg.read_bytes().startswith(bytes.fromhex('FFD8FF'))
 assert not options.first.is_visible()
 for width in (1440,768,375):
  p.set_viewport_size(dict(width=width,height=940))
  toggle.click()
  box=p.locator('.w29-options').bounding_box()
  assert box['x']>=0 and box['x']+box['width']<=width
  p.locator('.w29-head h2').click()
  assert not options.first.is_visible()
  assert p.evaluate('document.documentElement.scrollWidth')<=width
 assert not errors,errors
 browser.close()
 print('PASS weekly schedule, manual events, conflicts, week switching, save menu, xlsx, jpg and viewport widths')
