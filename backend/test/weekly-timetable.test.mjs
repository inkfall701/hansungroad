import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Script,runInNewContext} from 'node:vm'
import {readFileSync} from 'node:fs'
import {validDate29,shiftDay29,today29,monday29,slots29,validWeekly29,weeklyRows29,xlsx29,weeklyBrowser29} from '../ui12/weekly-model.mjs'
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

test('개인시간표는 학업 관리에서 열고 종합현황 상단 요약 다음에 HSU HEXA를 표시한다',()=>{
 const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url),'utf8'))
 const core=files['src/core.js'],home=files['src/home.js']
 const menus=runInNewContext(core.slice(core.indexOf('const GROUPS ='),core.indexOf('const C=[...dataset.courses'))+'\n;({GROUPS,NAV})')
 assert.equal(menus.GROUPS.find(([name])=>name==='학업 관리')[2].filter(([id,name])=>id==='timetable'&&name==='개인시간표').length,1)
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
 const click=w29=>listeners.click({target:{closest:()=>({dataset:{w29}})}})
 click('next')
 assert.match(panel.outerHTML,/2026\.12\.28/)
 click('today')
 assert.match(panel.outerHTML,/2026\.12\.21/)
 assert.deepEqual(state,original)
 state.setupDone=false
 assert.doesNotMatch(open.timetable(),/id="week29"/)
})
