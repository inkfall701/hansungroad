import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {runInNewContext} from 'node:vm'
import {academicTasks128,deadlineTasks128,weekTasks128,overlaps128,tasksBrowser128} from '../ui12/tasks-model.mjs'

const base={basis:true,hasCurrent:true,termLabel:'2026년 겨울학기',rows:[],checks:[]}
const row=(id,earned,expected,target,extra={})=>({id,label:id==='points'?'비교과 포인트':'교양학점',earned,expected,target,unit:id==='points'?'pt':'학점',...extra})
test('할 일은 이수 결과와 검증 충돌을 먼저 표시하고 계획 반영 후 실제 부족 요건을 구분한다',()=>{
 const data={...base,pending:2,pendingName:'전공 과목',issues:['2026년 2학기 · 선수과목 확인'],rows:[row('track1',20,33,39),row('general',20,30,30),row('total',67,130,130)],checks:[['제1트랙 전공필수',3,6,12],['교양필수',2,6,6]]}
 const before=JSON.stringify(data),tasks=academicTasks128(data)
 assert.deepEqual(tasks.map(x=>x.key),['pending','audit','req-track1'])
 assert.match(tasks[2].title,/전공필수 6학점 부족/)
 assert.match(tasks[2].reason,/계획 포함 6학점 \/ 기준 12학점/)
 assert.equal(tasks[2].value,'track1')
 assert.equal(JSON.stringify(data),before)
 data.pending=0;data.issues=[];data.rows[0].expected=39;data.checks[0][2]=12
 assert.equal(academicTasks128(data).length,0)
})
test('학적과 기준이 불확실하면 학점 부족을 단정하지 않고 공통 요건과 단일전공을 처리한다',()=>{
 assert.deepEqual(academicTasks128({...base,basis:false,rows:[row('total',60,60,130)]}).map(t=>t.key),['basis'])
 assert.deepEqual(academicTasks128({...base,rows:[row('total',60,60,130,{unknown:true})]}),[])
 const t=academicTasks128({...base,basis:false,commonOnly:true,chooseTrack:true,rows:[row('track1',0,0,39),row('general',5,9,30)]})
 assert.ok(t.some(x=>x.key==='track-choice'))
 assert.ok(t.some(x=>x.key==='req-general'))
 assert.ok(!t.some(x=>x.key==='req-track1'))
})
test('마감은 관심·계획에 포함된 공식 모집 공고만 사용하고 KST 날짜, 기참여 및 종료를 처리한다',()=>{
 const now=Date.parse('2026-12-30T16:00:00Z'),p={id:'P',name:'진로 특강',source:'official',open:true,end:'2026-12-31T18:00:00+09:00',last:'2027-01-04T18:00:00+09:00'}
 const opt={interested:['P','Q','R'],finished:['Q'],now,from:'2026-12-31',to:'2027-01-06'}
 const tasks=deadlineTasks128([p,{...p,id:'Q'},{...p,id:'R',source:'demo'},{...p,id:'S'},{...p,id:'P'}],opt)
 assert.equal(tasks.length,1)
 assert.match(tasks[0].title,/오늘 마감/)
 assert.match(tasks[0].reason,/12\.31 18:00/)
 assert.equal(tasks[0].value,'P')
 assert.equal(deadlineTasks128([p],{...opt,now:Date.parse('2026-12-31T18:01:00+09:00')}).length,0)
 assert.equal(deadlineTasks128([p],{...opt,from:'2027-01-01'}).length,0)
})
test('선택 주 일정은 실제 시간 겹침과 시간 미정, 분반 선택을 분리하고 맞닿은 시간은 겹침이 아니다',()=>{
 const date='2026-12-31',r=(title,start,end,extra={})=>({title,date,start,end,kind:'수업',...extra})
 const v={dates:[date],rows:[r('수업 A',540,600),r('수업 B',570,630),r('개인 일정',630,660,{kind:'개인 일정'}),r('시각 미정',null,null)],notes:[{kind:'교외활동',code:'ext.a',title:'등록 예정',termLabel:'2026년 겨울학기'}]}
 const pairs=overlaps128(v.rows,date);assert.equal(pairs.length,1);assert.equal(pairs[0].start,570);assert.equal(pairs[0].end,600)
 const t=weekTasks128(v,{currentWeek:true,inTerm:true,ready:true,missing:[{name:'수업 C',selectable:true}]})
 assert.deepEqual(t.map(x=>x.key),['overlap-'+date,'sections','unscheduled'])
 assert.match(t[0].reason,/09:30~10:00/)
 assert.equal(t[0].date,date)
 assert.ok(!weekTasks128(v,{currentWeek:false,inTerm:false,ready:true,missing:[{name:'수업 C',selectable:true}]}).some(x=>x.key==='sections'))
 assert.equal(weekTasks128({dates:[date],rows:[],notes:[]}).length,0)
})
test('시간이 확정된 참여 일정은 같은 비교과 공고의 미정 할 일을 중복 생성하지 않는다',()=>{
 const date='2026-12-31'
 assert.equal(weekTasks128({dates:[date],rows:[{id:'e',date,code:'P',title:'참여 일정',kind:'비교과',start:540,end:600}],notes:[{code:'P',kind:'비교과',title:'공고',from:'2026-12-30',to:'2027-01-02'}]}).length,0)
})
test('공통 렌더러는 이름을 안전하게 표시하고 기본 세 항목만 펼친다',()=>{
 const js=readFileSync(new URL('../ui12/tasks.js',import.meta.url),'utf8')
 const ctx={workspaceViews:{home:()=>''},document:{addEventListener(){}},esc:s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 const items=Array.from({length:4},(_,i)=>({key:String(i),rank:i,label:'확인',title:'<과목> '+i,reason:'상세',cta:'보기',action:'metric',value:'track1'}))
 runInNewContext(tasksBrowser128()+'\n'+js,ctx)
 ctx.items=items
 const html=runInNewContext('renderTasks128(items)',ctx)
 assert.match(html,/id="home-actions128"/)
 assert.match(html,/&lt;과목&gt;/)
 assert.doesNotMatch(html,/<과목>/)
 assert.equal((html.split('<details')[0].match(/class="action128"/g)||[]).length,3)
 assert.match(html,/<details class="actions-more128"><summary>더 보기 · 1개/)
 assert.match(html,/data-task128="metric" data-value128="track1"/)
})
test('운영 번들에 동일한 추천 모델과 종합현황·시간표 연결을 포함한다',()=>{
 const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url),'utf8'))
 const js=files['src/home.js']
 assert.match(js,/function academicTasks128/)
 assert.match(js,/function weekTasks128/)
 assert.doesNotMatch(js,/renderWeekActions128\(v,weekOptions128\(v\),plan\(\)\.name\)/)
 assert.match(js,/const options=weekOptions128\(v\),items=weekTasks128\(v,options\)/)
 assert.match(js,/panel\.outerHTML=homePanel128\(requirementModel\(\)\)/)
 assert.match(js,/showTaskConflicts128\(b\.dataset\.date29\)/)
 assert.match(files['src/home.css'],/\.actions-head128/)
})
