# Run in backend after npm test. No database or outbound browser connections.
from pathlib import Path
import json,os,subprocess,tempfile
from playwright.sync_api import sync_playwright
files=json.load(open('dist/portal-web.json'))['files']
def run(js):
 return subprocess.check_output(['node','--input-type=module','-e',js],text=True)
info=run("""import {material,describe,makeRules,tracks,categories} from './school.mjs'
import externalFeed from './external-activities.json' with {type:'json'}
console.log(JSON.stringify({externalFeed,items:material().map(describe),tracks,categories,rules:{2025:makeRules(2025)},account:'fixture',rev:1,body:null}))""")
feed=run("""import {viewProgram} from './programs.mjs';import data from './programs-live.json' with {type:'json'};console.log(JSON.stringify(data.rows.map(x=>viewProgram({...x,listed:true},data.syncedAt))))""")
files['src/program-data.js']='const NOTICE_META={},NOTICE_ROWS='+feed+',PROGRAMS=NOTICE_ROWS,PROGRAM_BY_ID=Object.fromEntries(PROGRAMS.map(p=>[p.id,p])),PROGRAM_SNAPSHOT="2026-12-22";'
files['src/core.js']=files['src/core.js'].replace('function render(){','function render(){campusStore.rules(state.profile.entry);')
files['index.html']=files['index.html'].replace('<body>','<body><script type="application/json" id="campusData">'+info.replace('<','\\u003c')+'</script>').replace('<script src="src/core.js">','<script src="campus-sync.js"></script><script src="src/core.js">')
files['campus-sync.js']=Path('campus-sync.js').read_text()
with tempfile.TemporaryDirectory() as folder,sync_playwright() as w:
 for k,v in files.items():
  f=Path(folder)/k;f.parent.mkdir(exist_ok=True);f.write_text(v,encoding='utf8')
 b=w.chromium.launch(executable_path=os.getenv('CHROME') or None,args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=1440,height=970),offline=True)
 p.set_default_timeout(3000)
 errors=[]
 p.on('pageerror',lambda e:(errors.append(str(e)[:110]),print(errors[-1])))
 p.add_init_script("Date.now=()=>Date.parse('2026-12-22T12:00:00+09:00')")
 p.goto((Path(folder)/'index.html').as_uri())
 p.evaluate("""()=>{const s=seed();Object.assign(s.profile,{entry:2025,current:4,studyTerm:4,track1:'웹공학',track2:'기업경영',name:'테스트'});s.timelineBase=2025;s.setupDone=true;s.plans[0].tracks=['웹공학','기업경영'];window.loadAcademicState(s)}""")
 assert not p.locator('[data-dx=star]').count()
 if os.getenv('GRID_ONLY'):
  p.evaluate("navigate('road')")
  assert not p.locator('#sidebar .quick32').count()
  assert p.locator('.hxKey [data-hx-legend]').all_text_contents()[:4]==['✓이수 완료','◐수강 중','◇수강 계획','!미이수']
  assert '계획·미이수' not in p.locator('.hxKey').inner_text()
  for width in (375,768,1440):
   p.set_viewport_size(dict(width=width,height=970))
   p.click('[data-grid=now]')
   assert p.locator('.hxTable thead .hxNow').count()==1
   assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
   assert p.evaluate("""()=>{const rect=s=>document.querySelector(s).getBoundingClientRect()
   return rect('thead .hxNow').left>=rect('.hxTable th').right-1&&rect('thead .hxNow').right<=rect('.hxScroll').right+1}""")
  p.click('[data-grid=past]')
  assert p.locator('.hxTable thead th:nth-child(2).hxNow').count()
  p.click('[data-grid=past]')
  p.click('.hxTable .hxNow [data-action=openyear]')
  assert p.locator('.road31-board').count()
  p.click('[data-grid=switch]')
  p.click('.tabs11 [data-action="nav:all"]');p.click('[data-action=openyear]')
  assert p.locator('.road31').count()
  assert p.locator('[data-term20="1"][aria-pressed=true]').count()
  p.click('[data-action=roadcurrent]')
  assert p.locator('[data-term20="4"][aria-pressed=true]').count()
  assert not errors,errors
  print('PASS semester grid, sidebar, editor, current semester and credit summary')
  b.close()
  raise SystemExit(0)
 values=p.evaluate("""()=>{
 const row=(code,term,extra={})=>({code,term,status:'done',...extra})
 state.history=[row('REQ0311',1),row('REQ0312',2),row('GEN0941',4),row('GEN0925',3,{grade:'F'}),row('HSU-HSP3',1)]
 const first=metrics(plan())
 state.history.at(-1).recognitionVerified=true
 const second=metrics(plan()),model=requirementModel()
 const result=[first.earned,first.points,second.points,model.rows[0].earned,model.rows.at(-1).earned,semesterModel().reduce((n,s)=>n+s.earned,0)]
 state.history=[];render();return result
 }""")
 print('equivalence/grade/points/summary/terms',values)
 assert values==[5,0,100,5,100,5]
 p.evaluate("navigate('track')")
 p.evaluate("state.history=[{code:'REQ0311',term:1,status:'done'}];navigate('home')")
 assert p.locator('.hub-credit strong [aria-hidden=true]').count()
 assert p.evaluate("document.getAnimations().some(a=>a.effect.target.matches('.hub-bar')&&a.effect.getKeyframes()[0].clipPath)")
 p.wait_for_timeout(560)
 assert p.locator('.hub-credit strong').inner_text()==str(p.evaluate('metrics(plan()).earned'))
 p.evaluate("navigate('track')")
 switch=p.get_by_role('switch',name='미수강 과목 보기')
 assert switch.get_attribute('aria-checked')=='false'
 assert not p.locator('.state13.untaken,.track23-required').count()
 assert p.locator('.general-history-group .state13.done').count()
 assert p.locator('#requirement-general .track23-heading').count()==1
 assert p.locator('#requirement-general .track23-stats').count()==1
 assert p.locator('#requirement-general .track23-meter').count()==1
 assert p.locator('#sidebar #brandicon .hexa-logo130').count()==1
 assert p.locator('#main .heading h1 .hexa-logo130').count()==1
 fingerprint=p.evaluate('JSON.stringify([plan(),state.history])')
 p.click('[data-action=trackscope][data-value=track1]')
 assert p.locator('.hx-overlay').count()
 switch.click()
 assert switch.get_attribute('aria-checked')=='true'
 assert p.locator('.state13.untaken').count()
 assert p.locator('[data-action=trackscope][data-value=track1]').get_attribute('aria-pressed')=='true'
 switch.press('Space')
 assert switch.get_attribute('aria-checked')=='false'
 assert not p.locator('.state13.untaken').count()
 assert p.evaluate('JSON.stringify([plan(),state.history])')==fingerprint
 for scope in ['track2','general','other','all']:
  p.click('[data-action=trackscope][data-value="'+scope+'"]')
  assert p.evaluate("document.getAnimations().some(a=>a.effect.target.matches('.transcript55'))")
  p.wait_for_timeout(180)
  if scope=='general':
   assert p.locator('#requirement-general .track23-stats').count()==1
  if scope=='other':
   assert p.locator('#requirement-other .track23-stats').count()==1
 assert p.evaluate('JSON.stringify([plan(),state.history])')==fingerprint
 p.emulate_media(reduced_motion='reduce')
 p.evaluate("navigate('home')")
 assert not p.locator('.hx-overlay,.hub-credit strong [aria-hidden=true]').count()
 assert not p.evaluate('document.getAnimations().some(a=>a.effect.getTiming().duration>2)')
 p.emulate_media(reduced_motion='no-preference')
 p.evaluate('state.history=[];render()')
 print('PASS count, wipe, shared tab, reduced motion')
 original=p.evaluate('JSON.stringify([plan(),state.history])')
 def choose_track(slot,value):
  field='#simtrack'+str(slot)
  p.locator(field+'-trigger').click()
  p.locator(field+'-list button[data-simtrack-value='+json.dumps(value,ensure_ascii=False)+']').click()
  assert p.locator(field).input_value()==value
  assert not p.locator(field+'-list').is_visible()
 def choose_track2(value):
  choose_track(2,value)
 for tab in ['simleave','simtrack']:
  p.evaluate('t=>navigate(t)',tab)
  if tab=='simtrack':
   own=p.evaluate('[state.profile.track1,state.profile.track2]')
   assert [p.locator('#simtrack1').input_value(),p.locator('#simtrack2').input_value()]==own
   for width,height in [(375,667),(768,640),(1440,900)]:
    p.set_viewport_size(dict(width=width,height=height))
    for slot in (1,2):
     field='#simtrack'+str(slot)
     assert p.locator(field).is_hidden()
     p.locator(field+'-trigger').click()
     a=p.locator(field+'-trigger').bounding_box()
     z=p.locator(field+'-list').bounding_box()
     assert z['y']>=a['y']+a['height']-1
     assert p.locator(field+'-list').evaluate('e=>e.scrollHeight>=e.clientHeight')
     assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
     p.locator(field+'-trigger').press('Escape')
     assert not p.locator(field+'-list').is_visible()
    p.locator('#simtrack1-trigger').click()
    p.locator('#simtrack2-trigger').click()
    assert not p.locator('#simtrack1-list').is_visible()
    p.locator('#simtrack2-trigger').press('Escape')
   choose_track2(p.evaluate('Object.keys(trackNames).find(t=>!plan().tracks.includes(t))'))
  p.click('[data-action=runsim]')
  assert p.locator('.stats16 strong').count()==4
  assert p.locator('#simpreview > .sim-full > section:first-child > .plot16 > svg').is_visible()
  assert p.locator('.plot16 tbody tr').count()==6
  assert p.locator('.before16,.after16').count()==2
  if tab=='simleave':
   assert p.locator('.pause16').count()
   assert p.locator('.leave-groups55').count() or '이동하는 과목이 없어요' in p.locator('.leave-moves55').inner_text()
   assert '복학 예정' in p.locator('.line16').inner_text()
   assert '아직 계산' in p.locator('#simpreview > .sim-full').inner_text()
  else:
   assert '졸업 타임라인' not in p.locator('#simpreview').inner_text()
   assert p.locator('#track-course-changes .track23-panel').count()==2
  assert p.locator('#simpreview [data-action=savesim]').is_visible()
  assert p.locator('#simpreview [data-action=cancelsim]').is_visible()
  assert p.evaluate('JSON.stringify([plan(),state.history])')==original
  for width in [375,768,1440]:
   p.set_viewport_size(dict(width=width,height=970))
   assert p.evaluate('document.documentElement.scrollWidth')<=width
   if tab=='simtrack':
    panels=p.locator('#track-course-changes > .track23-grid > .track23-panel')
    assert panels.count()==2
    assert all(panels.nth(i).locator('.track23-stats').count()==1 for i in range(2))
    first,second=[panels.nth(i).bounding_box() for i in range(2)]
    if width>1120:
     assert first['x']+first['width']<second['x'] and abs(first['y']-second['y'])<1
    else:
     assert first['y']+first['height']<second['y']
    for slot in ['1','2']:
     ledgers=p.locator(f'#track-course-changes .sim-ledger[data-slot="{slot}"]')
     assert ledgers.evaluate_all('els=>els.every(e=>e.closest(".track23-panel")?.dataset.slot===e.dataset.slot)')
    assert p.locator('#track-course-changes').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    assert p.locator('#track-course-changes .sim-ledger').evaluate_all('els=>els.every(e=>e.scrollWidth<=e.clientWidth+1)')
   layout=p.locator('.sim-layout').bounding_box()
   form=p.locator('.sim-layout > .card').bounding_box()
   summary=p.locator('#sim-summary').bounding_box()
   full=p.locator('#simpreview > .sim-full').bounding_box()
   if width>900:
    assert abs(form['y']-summary['y'])<1 and abs(form['height']-summary['height'])<1
   assert full['y']>=summary['y']+summary['height']
   assert abs(full['x']-layout['x'])<1 and abs(full['width']-layout['width'])<1
 current=p.evaluate('plan().tracks')
 alternatives=p.evaluate('Object.keys(trackNames).filter(t=>!plan().tracks.includes(t))')
 assert len(alternatives)>=2
 if p.locator('#simtrack1 option[value="컴퓨터공학부"]').count() and p.locator('#simtrack2 option[value="글로컬역사"]').count():
  choose_track(1,'컴퓨터공학부')
  choose_track2('글로컬역사')
  p.click('[data-action=runsim]')
  # Offline fixture has no public academics endpoint. Check the provisional values.
  assert '역사문화큐레이션' in p.locator('#track-course-changes .sim-basis').inner_text()
  totals=p.locator('#track-course-changes .track23-stats strong').all_text_contents()
  assert len(totals)==6 and all('학점' in t for t in totals)
  for i in [0,3]:
   before,after,delta=[int(t.replace('학점','')) for t in totals[i:i+3]]
   assert delta==after-before
  assert p.evaluate('JSON.stringify([plan(),state.history])')==original
  p.click('[data-action=cancelsim]')
 for choices in ([alternatives[0],current[1]],[current[0],alternatives[1]],alternatives[:2],current[::-1]):
  choose_track(1,choices[0])
  choose_track2(choices[1])
  assert not p.locator('#simpreview > .compare16').count()
  p.click('[data-action=runsim]')
  assert p.evaluate('simResult.tracks')==choices
  assert p.evaluate('JSON.stringify([plan(),state.history])')==original
  assert p.locator('#simpreview > .compare16').count()==1
 for choices in ([alternatives[0],alternatives[0]],current):
  choose_track(1,choices[0])
  choose_track2(choices[1])
  p.click('[data-action=runsim]')
  assert not p.locator('#simpreview > .compare16').count()
  assert p.evaluate('simResult===null')
  assert p.evaluate('JSON.stringify([plan(),state.history])')==original
 choose_track(1,alternatives[0])
 choose_track2(alternatives[1])
 p.click('[data-action=runsim]')
 assert p.evaluate('simResult.tracks')==alternatives[:2]
 assert [p.locator('#simtrack1').input_value(),p.locator('#simtrack2').input_value()]==alternatives[:2]
 p.click('[data-action=cancelsim]')
 assert [p.locator('#simtrack1').input_value(),p.locator('#simtrack2').input_value()]==own
 choose_track(1,alternatives[0])
 p.evaluate("navigate('home');navigate('simtrack')")
 assert [p.locator('#simtrack1').input_value(),p.locator('#simtrack2').input_value()]==own
 assert not p.locator('#simpreview > .compare16').count()
 for width in [375,768,1440]:
  p.set_viewport_size(dict(width=width,height=970))
  assert p.evaluate('document.documentElement.scrollWidth')<=width
 print('PASS single or dual track changes, swapped tracks, invalid pairs, original protected, profile defaults restored')
 print('PASS simulation overlay, timeline, protected plan, responsive widths')
 p.evaluate("navigate('activity')")
 assert p.locator('.program-tabs button').all_text_contents()[:2]==['전체 프로그램','맞춤 추천']
 assert p.evaluate("programTab")== 'catalog'
 p.click('[data-value=recommend]')
 assert p.evaluate("programTab")=='recommend'
 p.evaluate("navigate('outside')")
 points=p.evaluate('metrics(plan()).points')
 p.evaluate("plan().aim='마케팅';render()")
 assert '진로 맞춤 교외활동' in p.locator('.out17-ideas').inner_text()
 p.locator('[data-out17=use]').first.click()
 name=p.input_value('#add17 input')
 p.click('#add17 button')
 assert p.locator('[data-out17=toggle]').count()==1
 p.fill('#add17 input',name)
 p.click('#add17 button')
 assert p.locator('[data-out17=toggle]').count()==1
 p.click('[data-out17=toggle]')
 for i in range(3):p.locator('[data-note17] textarea').nth(i).fill('테스트 '+str(i))
 p.click('[data-note17] button')
 p.evaluate("window.loadAcademicState(JSON.parse(JSON.stringify(state)));navigate('outside')")
 assert p.locator('.out17 textarea[readonly]').input_value().splitlines()[1:]==['테스트 0','테스트 1','테스트 2']
 assert points==p.evaluate('metrics(plan()).points')
 p.evaluate("plan().aim='웹 개발';render()")
 assert p.locator('.out17-ideas .ext-links17 a').count()>0
 for width in [375,768,1440]:
  p.set_viewport_size(dict(width=width,height=970))
  assert p.evaluate('document.documentElement.scrollWidth')<=width
 p.evaluate("delete plan().aim;delete state.outside17;render()")
 print('PASS program tabs, activity ranking, completion, notes, points, responsive widths')
 p.evaluate("navigate('missing')")
 assert p.locator('h2').all_text_contents()==['졸업요건별 추천']
 print('PASS single section and sidebar')
 p.select_option('#year12','2027')
 p.select_option('#term12','5')
 p.click('[data-filter12="교양필수"]')
 assert not p.locator('[data-add12]').count()
 assert '공개되지 않았어요' in p.inner_text('main')
 before=p.evaluate('metrics(plan()).expected')
 print('PASS 2027 unpublished, no fallback')
 p.select_option('#year12','2026')
 assert p.locator('#term12 option').evaluate_all('opts=>opts.every(o=>Number(o.value)>=4)')
 p.click('[data-filter12="선필교"]')
 assert p.locator('[data-add12]').count()
 key=p.locator('[data-add12]').first.get_attribute('data-add12')
 p.locator('[data-add12]').first.click()
 assert not p.locator('[data-add12="'+key+'"]').count()
 assert p.evaluate('metrics(plan()).expected')>before
 print('PASS 2026 catalog plan and credit update')
 p.evaluate("navigate('grad')")
 assert not p.locator('[data-add12]').count()
 assert p.locator('.grad18 section').count()==5
 assert p.locator('.grad18 details').count()==3
 assert not p.locator('main [data-grad-axis],main .grad-chart51,main .radar11').count()
 assert p.locator('.grad18 .amount53').count()==15
 p.locator('#requirement-general summary').click()
 assert '선택필수교양' in p.locator('#requirement-general').inner_text()
 p.locator('#requirement-elective summary').click()
 assert '졸업 판정에 사용하지 않아요' in p.locator('#requirement-elective').inner_text()
 assert not p.locator('#requirement-general details[open]').count()
 desktop=p.viewport_size
 p.set_viewport_size(dict(width=375,height=812))
 p.locator('#requirement-track1 summary').click()
 assert not p.locator('#requirement-elective[open]').count()
 p.locator('#requirement-track2 summary').click()
 assert not p.locator('#requirement-track1 details[open]').count()
 p.locator('#requirement-track1 summary').click()
 assert p.locator('.grad18 details[open]').count()==1
 assert '전공필수' in p.locator('#requirement-track1').inner_text()
 assert p.locator('.grad18').evaluate('el=>el.scrollWidth<=el.clientWidth')
 jump=p.locator('#requirement-track1 [data-grad-review]')
 if jump.count():
  jump.click()
  assert p.locator('#review-track1:focus').count()==1
 p.set_viewport_size(desktop)
 p.evaluate('''()=>{window.before18=structuredClone(plan().entries)
 plan().entries.push(...['REQ0311','GEN0941'].map((code,i)=>({code,term:5,id:'check18'+i})))
 render()}''')
 assert p.locator('.issue18').count()>=2
 assert '2건 개설 미확정' in p.inner_text('main')
 p.evaluate('plan().entries=window.before18;render()')
 p.evaluate("navigate('road')");p.click('.tabs11 [data-action="nav:all"]');p.click('[data-action=openyear]')
 assert p.locator('.road31').count()
 assert p.locator('[data-term20="1"][aria-pressed=true]').count()
 p.click('[data-action=roadcurrent]')
 assert p.locator('[data-term20="4"][aria-pressed=true]').count()
 assert p.locator('[data-axis20]').count()==6
 assert p.locator('.left28 > .chart20 + .ideas20').count()==1
 assert p.locator('.right20 > .terms20 + .road31-board').count()==1
 p.click('[data-term20="4"]')
 add=p.locator('.road-semester[data-term="4"] > .road-sem-summary + .road-add-bottom')
 assert add.count()==1
 assert add.get_attribute('data-action')=='roadbatch'
 assert add.get_attribute('data-term')=='4'
 assert add.get_attribute('data-scope')=='all'
 assert p.locator('.road-semester[data-term="4"] .road-add-bottom').count()==1
 before_entries=p.evaluate('JSON.stringify(plan().entries)')
 add.click()
 assert p.locator('#addsearch').is_visible()
 assert p.evaluate("Number($('addtarget').value)")==4
 p.evaluate('closeModal()')
 assert p.evaluate('JSON.stringify(plan().entries)')==before_entries
 # Inspect the selected track and reveal the next eligible ranked courses, when available.
 p.click('[data-axis20="2"]')
 assert p.locator('[data-pick20]').count()<=3
 first=p.locator('[data-pick20]').evaluate_all('nodes=>nodes.map(n=>n.dataset.pick20)')
 if p.locator('[data-more-picks27]').count():
  p.click('[data-more-picks27]')
  expanded=p.locator('[data-pick20]').evaluate_all('nodes=>nodes.map(n=>n.dataset.pick20)')
  assert len(expanded)>len(first) and expanded[:len(first)]==first
  assert len(expanded)==len(set(expanded))
  assert len(expanded)<=6
  p.click('[data-axis20="3"]')
  assert p.locator('[data-pick20]').count()<=3
  p.click('[data-axis20="2"]')
  assert p.locator('[data-pick20]').count()<=3
 p.click('[data-axis20="1"]')
 before=p.evaluate('metrics(plan()).expected')
 pts=p.locator('.map20 .expected').inner_html()
 pick=p.locator('[data-pick20]').first
 code=pick.get_attribute('data-pick20')
 pick.click()
 assert p.evaluate('metrics(plan()).expected')>before
 assert p.locator('.map20 .expected').inner_html()!=pts
 assert not p.locator('[data-pick20="'+code+'"]').count()
 p.click('[data-action=roadundo]')
 assert p.evaluate('metrics(plan()).expected')==before
 p.click('[data-both20]')
 assert p.locator('.road-semester').count()>=2
 assert p.locator('.left28 > .chart20 + .ideas20').count()==1
 assert p.locator('.right20 > .terms20 + .road31-board').count()==1
 assert p.evaluate("""[...document.querySelectorAll('.road-semester')].every(s=>{
  const buttons=s.querySelectorAll(':scope > .road-add-bottom')
  return s.dataset.editable==='true'?buttons.length===1&&s.querySelector(':scope > .road-sem-summary + .road-add-bottom')===buttons[0]:buttons.length===0
 })""")
 print('PASS add action above course groups in single and comparison views')
 p.click('[data-term20="4"]')
 assert p.locator('.road-semester').count()==1
 p.click('.road-years [data-year="3"]')
 assert not p.locator('[data-pick20]').count()
 print('PASS planner axes, add, projected credits, undo, both terms, unpublished')
 p.evaluate("navigate('activity')");p.click('[data-value=catalog]');p.select_option('#status11','soon')
 assert p.locator('.program-card').count()
 print('PASS graduation, roadmap tabs, activity filter')
 for width in (1440,768,375):
  p.set_viewport_size(dict(width=width,height=940))
  for page in ['missing','home','track','grad','road']:
   p.evaluate('id=>navigate(id)',page);p.wait_for_timeout(270)
   size=p.evaluate('document.documentElement.scrollWidth')
   assert size<=width,(page,size,width)
   if os.getenv('SHOT') and width==1440 and page=='missing':p.screenshot(path=os.getenv('SHOT'))
 assert not errors
 print('PASS widths 1440/768/375, no JS errors')
