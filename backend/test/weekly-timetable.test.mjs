import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Script,runInNewContext} from 'node:vm'
import {readFileSync} from 'node:fs'
import {validDate29,shiftDay29,today29,monday29,slots29,lanes29,validWeekly29,weeklyRows29,xlsx29,weeklyBrowser29} from '../ui12/weekly-model.mjs'
const course={planId:'p',year:2026,term:'FALL',code:'COURSE1',section:'A',mode:'주',source:'manual',raw:'월 09:00~10:15 / 강의실\n수 09:00~10:15',from:'2026-12-21',to:'2026-12-22',title:'수업'}
const event={id:'e',planId:'p',kind:'비교과',title:'활동',date:'2026-12-21',start:'09:30',end:'10:30',note:'',programId:'XP1'}
test('한국 시간 월요일과 실제 날짜의 유효성을 검증한다',()=>{
 assert.equal(today29(Date.parse('2026-12-27T14:59:59Z')),'2026-12-27')
 assert.equal(today29(Date.parse('2026-12-27T15:00:00Z')),'2026-12-28')
 assert.equal(monday29('2026-12-26'),'2026-12-21')
 assert.equal(shiftDay29('2026-12-31',1),'2027-01-01')
 assert.equal(validDate29('2026-02-30'),false)
})
test('학교 교시와 직접 입력 시간을 구분하고 불명확한 시간을 추정하지 않는다',()=>{
 const official=slots29('상상관204 월11M~12M,목10~11','school')
 assert.equal(official.length,2)
 assert.equal(official[0].time,'11M~12M교시')
 assert.equal(official[0].start,null)
 assert.equal(slots29('온라인강좌 3시간','school').length,0)
 assert.equal(slots29('월 11:00~09:00','manual'),null)
 assert.equal(slots29(course.raw,'manual')[0].place,'강의실')
})
test('계정의 기존 상태를 허용하고 신규 일정의 기간, 중복, 시간 형식을 검증한다',()=>{
 assert.ok(validWeekly29(undefined))
 assert.ok(validWeekly29({classes:[course],events:[event]}))
 assert.ok(!validWeekly29({classes:[course,course],events:[]}))
 assert.ok(!validWeekly29({classes:[{...course,to:'2026-12-20'}],events:[]}))
 assert.ok(!validWeekly29({classes:[],events:[{...event,end:''}]}))
 assert.ok(!validWeekly29({classes:[],events:[{...event,kind:'other'}]}))
})
test('주간 수업, 단일 운영일, 운영 기간, 직접 등록을 구분하고 겹침을 표시한다',()=>{
 const programs=[
  {id:'XP1',name:'같은 활동',first:'2026-12-21T09:30:00+09:00',last:'2026-12-21T10:30:00+09:00'},
  {id:'XP2',name:'여러 날 활동',first:'2026-12-22T09:00:00+09:00',last:'2026-12-28T10:00:00+09:00'},
  {id:'XP3',name:'시간 확인 활동',first:'2026-12-23T00:00:00+09:00',last:'2026-12-23T18:00:00+09:00'},
  {id:'XP4',name:'신청만 이번 주',start:'2026-12-22T09:00:00+09:00',first:'2027-01-04T09:00:00+09:00',last:'2027-01-04T10:00:00+09:00'}]
 const v=weeklyRows29('2026-12-21',[course],[event],programs)
 assert.equal(v.rows.length,3)
 assert.equal(v.rows.filter(r=>r.conflict).length,2)
 assert.equal(v.rows.find(r=>r.code==='XP3').time,'시간 미정')
 assert.equal(v.notes.length,1)
 assert.equal(v.notes[0].code,'XP2')
 assert.ok(![...v.rows,...v.notes].some(r=>r.code==='XP4'))
 assert.equal(weeklyRows29('2026-12-28',[course],[],[]).rows.length,0)
})
test('엑셀 파일에 실제 ZIP 헤더와 문자열 셀이 있고 수식 주입이 되지 않는다',()=>{
 const zip=xlsx29([{name:'주간 시간표',rows:[['날짜','과목'],['2026-12-21','=1+1 & <수업>']]},{name:'시간표 내역',rows:[['구분'],['비교과']]}])
 const view=new DataView(zip.buffer,zip.byteOffset,zip.byteLength),decode=new TextDecoder(),entries=new Map()
 let pos=0
 while(view.getUint32(pos,true)===0x04034b50){
  const len=view.getUint32(pos+18,true),nl=view.getUint16(pos+26,true),ex=view.getUint16(pos+28,true)
  const name=decode.decode(zip.slice(pos+30,pos+30+nl)),start=pos+30+nl+ex
  entries.set(name,decode.decode(zip.slice(start,start+len)));pos=start+len
 }
 assert.ok(entries.has('[Content_Types].xml'))
 assert.match(entries.get('xl/workbook.xml'),/주간 시간표/)
 assert.match(entries.get('xl/worksheets/sheet1.xml'),/t="inlineStr"/)
 assert.match(entries.get('xl/worksheets/sheet1.xml'),/=1\+1 &amp; &lt;수업&gt;/)
 assert.doesNotMatch(entries.get('xl/worksheets/sheet1.xml'),/<f>/)
 assert.equal(view.getUint32(zip.length-22,true),0x06054b50)
 new Script(weeklyBrowser29())
 const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url),'utf8'))
 assert.match(files['src/home.js'],/이번 주 시간표/)
 assert.match(files['src/home.js'],/function xlsx29/)
 assert.match(files['src/home.css'],/\.w29-grid/)
})

test('개인시간표는 학업·로드맵에서 열고 종합현황 상단 요약 다음에 HSU HEXA를 표시한다',()=>{
 const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url),'utf8'))
 const core=files['src/core.js'],home=files['src/home.js']
 const menus=runInNewContext(core.slice(core.indexOf('const GROUPS ='),core.indexOf('const C=[...dataset.courses'))+'\n;({GROUPS,NAV})')
 assert.equal(menus.GROUPS.find(([name])=>name==='학업·로드맵')[2].filter(([id,name])=>id==='timetable'&&name==='개인시간표').length,1)
 assert.equal(menus.NAV.filter(([id])=>id==='timetable').length,1)
 assert.match(home,/class="hub-top".*?<\/div><section class="card hexa-panel"/)
 const open={},listeners={},panel={},p={id:'p',name:'내 계획',entries:[]}
 const state={setupDone:true,profile:{current:4},history:[],weekly29:{classes:[],events:[event]}}
 const original=structuredClone(state)
 const ctx={workspaceViews:open,state,page:'home',plan:()=>p,sourceAttempts:()=>[],location:{protocol:'file:'},
  heading:name=>name,go:()=>'',currentLine:()=>'',document:{getElementById:()=>panel,addEventListener:(key,fn)=>listeners[key]=fn}}
 const start=home.indexOf('// Weekly schedule stays')
 assert.ok(start>0)
 runInNewContext("Date.now=()=>Date.parse('2026-12-22T00:00:00Z');\n"+weeklyBrowser29()+'\n;'+home.slice(start),ctx)
 assert.equal(open.home,undefined)
 ctx.page='timetable'
 assert.match(open.timetable(),/개인시간표[\s\S]*?2026\.12\.21[\s\S]*?활동/)
 assert.doesNotMatch(open.timetable(),/이번 주 할 일|선택한 주 확인 사항|id="week-actions128"/)
 const click=w29=>listeners.click({target:{closest:()=>({dataset:{w29}})}})
 click('next')
 assert.match(panel.outerHTML,/2026\.12\.28/)
 click('today')
 assert.match(panel.outerHTML,/2026\.12\.21/)
 assert.deepEqual(state,original)
 state.setupDone=false
 assert.doesNotMatch(open.timetable(),/id="week29"/)
})

test('2026 정규학기는 요일과 야간 시간에 맞춰 교시와 강의실을 연결한다',()=>{
 const school={...course,source:'school',raw:'상상관204 월11M~12M,목10~11 / 탐구관301 화10~11M / 미래관305 금2~3M',to:'2026-12-27'}
 const v=weeklyRows29('2026-12-21',[school],[],[])
 assert.deepEqual(v.rows.map(r=>[r.place,r.start,r.end]),[
  ['상상관204',1165,1240],['탐구관301',1080,1185],['상상관204',1080,1155],['미래관305',600,710]])
 assert.equal(v.rows[0].time,'19:25~20:40 · 11M~12M교시')
 const unresolved=weeklyRows29('2026-12-21',[{...school,raw:'토5~6M,월2~3M'}],[],[])
 assert.ok(unresolved.rows.every(r=>r.start===null))
 assert.equal(weeklyRows29('2026-12-21',[{...school,term:'WINTER'}],[],[]).rows[0].start,null)
 const personal={...event,kind:'개인 일정',programId:'',start:'11:45',end:'12:00'}
 assert.ok(validWeekly29({classes:[school],events:[personal]}))
 const check=start=>weeklyRows29('2026-12-21',[{...school,raw:'온라인강좌 1.5시간 / 상상관204 월2M~3M'}],[{...personal,start}],[]).rows
 assert.ok(check('11:45').every(r=>!r.conflict))
 assert.ok(check('11:44').every(r=>r.conflict))
})
test('겹친 구간만 표시하고 연속된 별개 일정은 전체 너비를 사용한다',()=>{
 const items=lanes29([[540,660],[570,600],[585,615],[630,675],[675,720],[null,null]].map(([start,end])=>({start,end})))
 assert.deepEqual(items.map(p=>[p.lane,p.count]),[[0,3],[1,3],[2,3],[1,3],[0,1]])
 assert.deepEqual(items[0].overlaps,[{start:570,end:615},{start:630,end:660}])
 assert.deepEqual(items[4].overlaps,[])
})
test('주간표는 빈칸에 날짜와 시간을 채우고 개인 일정 저장·수정과 시간 미정 표시를 지원한다',()=>{
 const open={},listeners={},panel={},p={id:'p',name:'기본',entries:[]}
 const old={...event,start:'',end:'',title:'시간 미정인 활동'}
 const state={setupDone:true,profile:{current:4},history:[],weekly29:{classes:[],events:[old]}}
 let modal=''
 const ctx={workspaceViews:open,state,page:'home',plan:()=>p,sourceAttempts:()=>[],location:{protocol:'file:'},
  heading:name=>name,go:()=>'',currentLine:()=>'',showModal:(_,body)=>modal=body,closeModal:()=>{},persist:()=>true,toast:()=>{},
  document:{getElementById:()=>panel,addEventListener:(key,fn)=>listeners[key]=fn}}
 runInNewContext("Date.now=()=>Date.parse('2026-12-22T00:00:00Z');\n"+weeklyBrowser29()+'\n;'+readFileSync(new URL('../ui12/weekly.js',import.meta.url),'utf8'),ctx)
 ctx.page='timetable'
 const click=dataset=>listeners.click({target:{closest:()=>({dataset})}})
 const html=open.timetable()
 assert.equal((html.match(/role="group"/g)||[]).length,7)
 assert.match(html,/시간 미정 비교과[\s\S]+시간 미정인 활동/)
 click({w29:'edit-event',event29:old.id})
 assert.match(modal,/시간 미정인 활동/)
 assert.match(html,/data-date29="2026-12-21" data-start29="10:00" data-end29="11:00"/)
 assert.match(html,/data-date29="2026-12-22" data-start29="18:00" data-end29="19:00"/)
 click({w29:'slot',date29:'2026-12-21',start29:'10:00',end29:'11:00'})
 for(const val of ['2026-12-21','10:00','11:00'])assert.ok(modal.includes('value="'+val+'"'))
 assert.match(modal,/value="개인 일정" selected/)
 const save=(id,title,start,end)=>{
  const fields={kind:'개인 일정',title,date:'2026-12-21',start,end,note:'',programId:''}
  const elements=Object.fromEntries(Object.entries(fields).map(([k,value])=>[k,{value}]))
  listeners.submit({preventDefault(){},target:{id:'week-event29',dataset:{plan:p.id,id},elements}})
 }
 save('','면담 <A>','10:30','11:45')
 assert.match(panel.outerHTML,/w29-block personal/)
 assert.match(panel.outerHTML,/면담 &lt;A&gt;/)
 const id=state.weekly29.events[1].id
 click({w29:'edit-event',event29:id})
 assert.match(modal,/면담 &lt;A&gt;/)
 save(id,'면담','07:45','08:15')
 assert.equal(state.weekly29.events.length,2)
 assert.match(panel.outerHTML,/>07:00<\/span>/)
 save('','스터디','08:00','08:45')
 assert.equal((panel.outerHTML.match(/class="w29-overlap"/g)||[]).length,2)
 assert.match(panel.outerHTML,/시간 겹침 08:00~08:15/)
 assert.equal(state.weekly29.events[0],old)
})

test('주간표 위에 시간 미정 비교과만 요약하며 직접 연결한 활동과 지난 공고는 반복하지 않는다',()=>{
 const views={},listeners={},panel={}
 const notices=[
  {id:'XP1',name:'2026학년도 HS-TED',first:'2026-12-10',last:'2027-01-05'},
  {id:'XP2',name:'간담회 <안내>',first:'2026-12-22',last:'2026-12-22'},
  {id:'XP3',name:'오후 특강',first:'2026-12-22T13:00',last:'2026-12-22T14:30'},
  {id:'XP4',name:'지난 활동',first:'2026-12-14',last:'2026-12-20'}
 ]
 const catalog=Object.fromEntries(notices.map(n=>[n.id,{name:n.name,cr:0}]))
 const p={id:'p',name:'기본',entries:notices.map(n=>({term:4.5,code:n.id}))}
 const state={setupDone:true,profile:{current:4.5},history:[p.entries[0]],weekly29:{classes:[],events:[]}}
 let modal=''
 const ctx={workspaceViews:views,state,page:'home',plan:()=>p,sourceAttempts:()=>[],location:{protocol:'file:'},
  catalog,NOTICE_ROWS:notices,status:()=>'planned',ALL_TERMS:[4.5],heading:name=>name,go:()=>'',currentLine:()=>'',showModal:(_,body)=>modal=body,
  document:{getElementById:id=>id==='week29'?panel:null,addEventListener:(key,fn)=>listeners[key]=fn}}
 runInNewContext("Date.now=()=>Date.parse('2026-12-22T00:00:00Z');\n"+weeklyBrowser29()+'\n;'+readFileSync(new URL('../ui12/weekly.js',import.meta.url),'utf8'),ctx)
 ctx.page='timetable'
 const click=dataset=>listeners.click({target:{closest:()=>({dataset})}})
 const html=views.timetable(),[top,grid]=html.split('class="w29-scroll w29-board"')
 assert.doesNotMatch(html,/시간표 내역|w29-table|상세 일정|지난 활동|과목·분반 선택|data-w29="class"/)
 assert.match(top,/시간표 저장.*엑셀로 저장.*JPG로 저장.*일정 추가.*시간 미정 비교과/)
 assert.doesNotMatch(top,/export-png/)
 assert.equal((html.match(/HS-TED/g)||[]).length,1)
 assert.match(top,/HS-TED.*12\.10 ~ 01\.05/)
 assert.match(top,/간담회 &lt;안내&gt;.*12\.22\(화\)/)
 assert.doesNotMatch(top,/오후 특강/)
 assert.match(grid,/w29-block activity.*오후 특강/)
 assert.doesNotMatch(grid,/HS-TED|간담회/)
 click({w29:'notice',code29:'XP1',date29:''})
 assert.match(modal,/HS-TED.*2026-12-10 ~ 2027-01-05.*학교 공고/)
 click({w29:'notice',code29:'XP2',date29:'2026-12-22'})
 assert.match(modal,/간담회 &lt;안내&gt;.*2026-12-22 · 시간 미정/)
 state.weekly29.events.push({...event,title:'직접 등록한 참여 일정'})
 click({w29:'today'})
 assert.doesNotMatch(panel.outerHTML,/HS-TED/)
 assert.match(panel.outerHTML,/w29-block activity.*직접 등록한 참여 일정/)
 click({w29:'next'})
 assert.match(panel.outerHTML,/시간 미정 비교과.*HS-TED/)
 assert.doesNotMatch(panel.outerHTML,/간담회|직접 등록한 참여 일정/)
 click({w29:'next'})
 click({w29:'next'})
 assert.doesNotMatch(panel.outerHTML,/시간 미정 비교과|w29-unscheduled|HS-TED/)
})

function addCourseDetails(ctx){
 const p=ctx.plan()
 p.tracks=['웹공학','기업경영']
 for(const [id,c] of Object.entries(ctx.catalog))Object.assign(c,{id,base:'전필',tracks:['창업'],pre:[]})
 const current=new Map(ctx.state.history.filter(r=>r.status==='doing').map(r=>[r.code,r]))
 const audit={current,done:new Map(),held:new Map(),proposed:new Map(),accepted:new Map(),pending:[]}
 Object.assign(ctx,{requirementModel:()=>({p,m:{audit}}),record12:()=>null,trackNames:{},esc:String,classify:()=> '일반선택'})
 const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url)))
 runInNewContext(files['src/course-ui.js'],ctx)
}
test('수강 중인 학점 과목만 불러오고 분반 선택으로 저장한다. 날짜, 다른 계획과 학적은 보존한다',async()=>{
 const views={},listeners={},panel={},p={id:'p',name:'계획',entries:[{code:'A',term:4},{code:'B',term:4}]}
 const other={...course,code:'A',planId:'other'},history=['A','C','D','E','F'].map((code,i)=>({code,term:i===4?3:4,status:['doing','done','cancelled','doing','doing'][i]}))
 const state={setupDone:true,profile:{current:4},history,weekly29:{classes:[other],events:[event]}}
 const catalog=Object.fromEntries('ABCDEF'.split('').map(code=>[code,{name:'과목'+code,cr:code==='E'?0:3}]))
 const sections={A:[{term:'FALL',mode:'주',section:'A',time:'상상관204 월2M~3M'},{term:'SPRING',mode:'주',section:'봄',time:'강의실 월1~2'},{term:'FALL',mode:'야',section:'N',time:'탐구관301 화10~11M'}]}
 let saves=0
 const ctx={workspaceViews:views,state,page:'home',plan:()=>p,sourceAttempts:()=>[],location:{protocol:'https:'},status:e=>history.find(r=>r.term===e.term&&r.code===e.code)?.status||'planned',
  catalog,ALL_TERMS:[3,4],year12:()=>2026,term12:t=>t===4?'FALL':'SPRING',calendarLabel:()=>'2026년 2학기',
  heading:name=>name,go:()=>'',currentLine:()=>'',persist:()=>++saves,toast:()=>{},setInterval:()=>{},
  fetch:async url=>({ok:true,json:async()=>url.includes('evidence')?{year:2026,sections}:{programs:[]}}),
  document:{getElementById:id=>id==='week29'?panel:null,addEventListener:(key,fn)=>listeners[key]=fn}}
 runInNewContext("Date.now=()=>Date.parse('2026-12-26T00:00:00Z');\n"+weeklyBrowser29()+'\n;'+readFileSync(new URL('../ui12/weekly.js',import.meta.url),'utf8'),ctx)
 ctx.page='timetable'
 const html=views.timetable()
 assert.match(html,/<details class="enroll39"><summary>.*수강 중인 과목 1개/)
 assert.doesNotMatch(html,/과목·분반 선택|data-w29="class"/)
 assert.doesNotMatch(html,/과목[B-F]/)
 assert.equal((html.match(/class="w29-slot"/g)||[]).length,7*14)
 await new Promise(setImmediate)
 assert.match(panel.outerHTML,/<details class="enroll39"><summary>.*1개 분반 선택 필요/)
 const disclosure={open:true}
 panel.querySelector=s=>s==='.enroll39'?disclosure:null
 assert.match(panel.outerHTML,/과목A 분반/)
 assert.doesNotMatch(panel.outerHTML,/봄분반/)
 assert.equal(saves,0)
 const select=value=>listeners.change({target:{dataset:{enroll39:JSON.stringify(['p',2026,'FALL','A'])},value}})
 select('0')
 assert.equal(saves,1)
 assert.match(panel.outerHTML,/<details class="enroll39" open>/)
 assert.doesNotMatch(panel.outerHTML,/분반 선택 필요/)
 assert.match(panel.outerHTML,/10:30~11:45/)
 assert.match(panel.outerHTML,/2026\.12\.14/)
 const saved=state.weekly29.classes[1]
 assert.deepEqual([saved.from,saved.to,saved.code],['2026-08-31','2026-12-19','A'])
 disclosure.open=false
 select('1')
 assert.match(panel.outerHTML,/<details class="enroll39">/)
 assert.match(panel.outerHTML,/18:00~19:45/)
 // All section times are visible in the picker. Only the selected one can appear on the board.
 const board=panel.outerHTML.split('aria-label="요일별 일정"')[1]
 assert.match(board,/18:00~19:45/)
 assert.doesNotMatch(board,/10:30~11:45/)
 assert.equal((board.match(/class="w29-block class/g)||[]).length,1)
 assert.doesNotMatch(panel.outerHTML,/수업 수정|수업 직접 입력|수업 시간 설정/)
 assert.equal(state.weekly29.classes.length,2)
 assert.equal(state.weekly29.classes[0],other)
 assert.equal(state.weekly29.events[0],event)
 assert.equal(history[0].status,'doing')
 let modal=''
 ctx.showModal=(_,body)=>modal=body
 addCourseDetails(ctx)
 sections.A[0].instructor='다른교수'
 sections.A[2].instructor='선택교수'
 const key29=JSON.stringify(['p',2026,'FALL','A'])
 const inspect=()=>listeners.click({target:{closest:()=>({dataset:{w29:'class-info',key29}})}})
 inspect()
 assert.match(modal,/선택교수.*야 N분반.*화 18:00~19:45.*탐구관301/s)
 assert.match(modal,/<details class="w58-choices"><summary>분반별 수업 정보 · 야 N분반<\/summary>/)
 assert.doesNotMatch(modal,/다른교수|<select|<input/)
 assert.equal(saves,2)
 const previous=state.weekly29.classes.pop()
 runInNewContext("openCourse58({code:'A'})",ctx)
 assert.match(modal,/분반별 수업 정보 2개.*다른교수.*선택교수.*수강 분반 미확인/s)
 state.weekly29.classes.push(previous)
 sections.A[2].instructor=null
 sections.A[2].instructorLabel='강사'
 inspect()
 assert.match(modal,/강사 \(성명 미표기\)/)
 assert.doesNotMatch(modal,/다른교수|선택교수/)
 const removed=sections.A.pop()
 runInNewContext("openCourse58({code:'A'})",ctx)
 assert.match(modal,/기존 분반 변경 · 재선택 필요/)
 assert.match(views.timetable(),/기존 분반이 없어졌어요/)
 assert.equal(state.weekly29.classes[1].section,'N')
 sections.A.push(removed)
 listeners.click({target:{closest:()=>({dataset:{w29:'event'}})}})
 assert.match(modal,/data-term29="3".*다른 학기 과목 불러오기/)
 sections.A.push({term:'FALL',mode:'합',section:'7',time:'공학관201 금5~6'})
 select('2')
 assert.match(panel.outerHTML,/aria-label="금요일 교시"><button[^>]+><b>과목A<\/b><span>5~6교시<\/span><span>공학관201/)
 assert.doesNotMatch(panel.outerHTML,/class="w29-block class/)
 p.id='other'
 select('0')
 assert.equal(saves,3)
})

test('종정시 겨울학기 14개 분반은 과목별 공지에 덮어쓰지 않고 같은 학사일정을 따른다',()=>{
 const {sections}=JSON.parse(readFileSync(new URL('../academic-evidence.json',import.meta.url),'utf8'))
 const winter=sections.filter(r=>r[0]==='WINTER').map(([term,code,mode,section,raw])=>({
  ...course,term,code,mode,section,raw,source:'school',from:'2026-12-21',to:'2027-01-12'
 }))
 assert.equal(winter.length,14)
 const all=['2026-12-21','2026-12-28','2027-01-04','2027-01-11'].flatMap(w=>weeklyRows29(w,winter,[],[]).rows)
 const blocks=code=>all.filter(r=>r.code===code)
 assert.ok(all.every(r=>r.start!=null&&r.end>r.start&&!['2026-12-25','2027-01-01'].includes(r.date)))
 for(const row of winter)assert.equal(blocks(row.code).length,15,row.code)
 for(const [code,start,end,clock] of [['Y070008',540,720,'1~3M'],['Y070010',720,900,'4~6M'],['Y070006',900,1080,'7~9M']]){
  const group=blocks(code)
  assert.deepEqual([group[0].date,group.at(-1).date],['2026-12-21','2027-01-12'])
  assert.ok(group.every(r=>r.start===start&&r.end===end&&r.time.includes(clock+'교시')&&r.source==='종정시 분반'))
 }
 for(const [code,start,end] of [['GEN0778',660,750],['GEN0966',540,660],['GEN0951',780,870],['R010119',600,780]]){
  assert.ok(blocks(code).every(r=>r.start===start&&r.end===end&&!r.place.includes('온라인')))
 }
})
test('같은 코드라도 변경된 종정시 교시 및 강의실이 시간표와 충돌 판정의 기준이다',()=>{
 const c={...course,code:'Y070008',term:'WINTER',source:'school',raw:'미래관101 월4~6M'}
 const later={...event,id:'later',start:'13:00',end:'14:00'}
 const rows=weeklyRows29('2026-12-21',[c],[event,later],[]).rows
 assert.deepEqual(rows.map(r=>[r.start,r.end,!!r.conflict]),[[570,630,false],[720,900,true],[780,840,true]])
 assert.equal(rows[1].place,'미래관101')
 const summer={...c,term:'SUMMER',from:'2026-06-23',to:'2026-07-13',raw:'상상관701 화1~3M'}
 assert.equal(weeklyRows29('2026-06-22',[summer],[],[]).rows[0].time,'09:00~12:00 · 1~3M교시')
})
test('단일 분반 자동 표시와 선택 과목 정보는 읽기 전용이며 시간표를 열어도 계정이 바뀌지 않는다',async()=>{
 const views={},listeners={},panel={},p={id:'p',name:'계획',entries:[]}
 const history=['Y070008','Y070010','MISSING'].map(code=>({code,term:4.5,status:'doing'}))
 const state={setupDone:true,profile:{current:4.5},history,weekly29:{classes:[{...course,term:'WINTER',code:'Y070008'}],events:[event]}}
 const before=structuredClone(state)
 const sections={}
 const raw=JSON.parse(readFileSync(new URL('../academic-evidence.json',import.meta.url),'utf8'))
 const faculty=JSON.parse(readFileSync(new URL('../section-instructors-2026.json',import.meta.url),'utf8'))
 for(const [term,code,mode,section,time] of raw.sections)(sections[code]??=[]).push({term,mode,section,time,instructor:faculty.terms[term][code][mode+section]})
 const catalog=Object.fromEntries(history.map(({code})=>[code,{name:code,cr:3}]))
 let modal='',title='',saves=0
 const ctx={workspaceViews:views,state,page:'home',plan:()=>p,sourceAttempts:()=>[],location:{protocol:'https:'},status:e=>e.status,
  catalog,ALL_TERMS:[4.5],year12:()=>2026,term12:()=> 'WINTER',calendarLabel:()=>'겨울',
  heading:name=>name,go:()=>'',currentLine:()=>'',persist:()=>++saves,toast:()=>{},setInterval:()=>{},
  showModal:(name,body)=>{modal=body;title=name},
  closeModal:()=>{modal=''},
  fetch:async url=>({ok:true,json:async()=>url.includes('evidence')?{year:2026,sections}:{programs:[]}}),
  document:{getElementById:id=>id==='week29'?panel:null,addEventListener:(key,fn)=>listeners[key]=fn}}
 addCourseDetails(ctx)
 runInNewContext("Date.now=()=>Date.parse('2026-12-27T00:00:00Z');\n"+weeklyBrowser29()+'\n;'+readFileSync(new URL('../ui12/weekly.js',import.meta.url),'utf8'),ctx)
 ctx.page='timetable'
 const click=dataset=>listeners.click({target:{closest:()=>({dataset})}})
 views.timetable()
 await new Promise(setImmediate)
 const html=panel.outerHTML
 assert.match(html,/2개 반영/)
 assert.match(html,/해당 학기 분반 정보 없음/)
 assert.doesNotMatch(html,/수업 시간 설정|직접 입력|수업 수정|data-enroll39|09:00~10:15/)
 assert.equal((html.match(/class="w29-block class/g)||[]).length,8)
 assert.match(html,/Y070008 · 09:00~12:00 · 1~3M교시/)
 assert.match(html,/Y070010 · 12:00~15:00 · 4~6M교시/)
 assert.doesNotMatch(html,/09:00~19:00|집중수업/)
 const key29=JSON.stringify(['p',2026,'WINTER','Y070010'])
 click({w29:'class-info',key29})
 assert.equal(title,'Y070010')
 assert.match(modal,/<details class="w58-choices"><summary>분반별 수업 정보 · 주 A분반<\/summary>/)
 assert.doesNotMatch(modal,/<details[^>]*\bopen\b/)
 assert.doesNotMatch(modal,/textarea|<input|<select|직접 입력|수정|시간표 저장/)
 assert.match(modal,/12.21 ~ 01.12 · 종정시 기준/)
 assert.match(modal,/수강 중.*담당 교수.*신재호 · 김종찬.*주 A분반.*월~금 12:00~15:00 · 4~6M교시.*미래관B107.*과목 코드.*내 계획 인정 구분.*일반선택.*선수과목/s)
 const shared=modal.slice(0,modal.indexOf('<div class="w29-actions">'))
 for(const code of ["openCourse58({code:'Y070010'})","openCourse58({code:'Y070010',term:4.5},{actions:'이동'})"]){
  runInNewContext(code,ctx)
  assert.ok(modal.startsWith(shared))
 }
 click({w29:'class-info',key29:JSON.stringify(['p',2026,'WINTER','Y070008'])})
 assert.match(modal,/공진우.*09:00~12:00.*상상관306/s)
 assert.doesNotMatch(modal,/신재호|김종찬|미래관B107/)
 click({w29:'course-week',key29})
 assert.match(panel.outerHTML,/Y070010 · 12:00~15:00/)
 const option=sections.Y070010.find(s=>s.term==='WINTER')
 Object.assign(option,{verifiedOn:'2026-12-28',time:'상상관310 월2~4M',instructor:'가교수'})
 runInNewContext("Date.now=()=>Date.parse('2026-12-28T00:00:00Z')",ctx)
 listeners.visibilitychange()
 await new Promise(setImmediate)
 click({w29:'class-info',key29})
 assert.match(modal,/가교수.*상상관310.*2026\.12\.28 확인/s)
 assert.doesNotMatch(modal,/신재호|김종찬|미래관B107/)
 assert.equal(saves,0)
 assert.deepEqual(state,before)
})
