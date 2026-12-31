import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {validState} from '../spaces.mjs'
import {statusOf} from '../programs.mjs'

const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url)))
const core=files['src/core.js']
const line=name=>core.split('\n').find(l=>l.startsWith('function '+name+'('))
const actions=readFileSync(new URL('../ui12/simulation.js',import.meta.url),'utf8')
function fixture(type='track',slot=0){
 const values={simtrack1:slot===1?'웹공학':'빅데이터',simtrack2:slot===0?'기업경영':'모바일소프트웨어',simterm:'5',leaveduration:'1'}
 const p={id:'main',name:'원본',tracks:['웹공학','기업경영'],entries:[{code:'AAAA',term:1},{code:'BBBB',term:5}],leave:[],versions:[],appliedEvents:['old']}
 const state={setupDone:true,active:p.id,representative:p.id,plans:[p,{...structuredClone(p),id:'prior',scenarioKind:'track'}],eventLog:[],profile:{entry:2025,current:4,track1:p.tracks[0],track2:p.tracks[1]},history:[{code:'AAAA',term:1,status:'done'}]}
 const ctx={state,plan:()=>p,clone:structuredClone,storageDamage:false,save:()=>true,simResult:null,recovery:null,roadUndo:{},
  simType:type,simChoices22:null,simOwner22:null,simState22:null,leaveType:'일반휴학',page:'sim'+type,
  trackNames:{빅데이터:'빅데이터',웹공학:'웹공학',기업경영:'기업경영',모바일소프트웨어:'모바일소프트웨어'},
  $:id=>({value:values[id],focus(){}}),document:{querySelector:()=>null},toast(){},render(){},navigate:id=>ctx.page=id,
  CALENDAR_MAX:20,futureTerms:()=>[5,6,7],planBlocked:()=>false,status:x=>x.term===1?'done':'planned',PROGRAM_BY_ID:{},reorder(){},calendarLabel:String}
 runInNewContext([core.slice(core.indexOf('function normalizeTargets22('),core.indexOf("'use strict';",core.indexOf('function simFields22('))),line('recoveryStamp'),line('createSim'),actions].join('\n'),ctx)
 return {ctx,state,p,values}
}
for(const [type,slot] of [['track',0],['track',1],['track',2],['leave',0]]){
 test(type+' '+slot+': preview and cancel are isolated, apply and restore use the same roadmap',()=>{
  const {ctx,state,p}=fixture(type,slot),initial=structuredClone(state)
  ctx.createSim()
  assert.deepEqual(state,initial)
  ctx.cancelSimulation()
  assert.equal(ctx.simResult,null)
  assert.deepEqual(state,initial)
  ctx.createSim()
  ctx.applySimulation()
  assert.equal(ctx.page,'road')
  assert.ok(validState(state))
  assert.equal(state.plans.length,2)
  assert.equal(state.active,'main')
  assert.deepEqual(state.plans[1],initial.plans[1])
  assert.deepEqual(state.history,initial.history)
  assert.deepEqual(state.profile,initial.profile)
  assert.deepEqual(state.eventLog,[])
  assert.equal(ctx.simResult,null)
  assert.equal(p.versions.length,1)
  assert.equal(p.versions[0].versions,undefined)
  if(type==='track'){
   assert.deepEqual(p.tracks,[slot===1?'웹공학':'빅데이터',slot===0?'기업경영':'모바일소프트웨어'])
  }else{
   assert.deepEqual(p.leave,[5,5.5])
   assert.equal(p.entries[1].term,6)
   assert.equal(p.entries[0].term,1)
   assert.equal(p.leaveScenario,undefined)
  }
  const changed=structuredClone(p)
  ctx.restorePlan(0)
  assert.equal(p.versions[0].restoreTitle,type==='track'?'트랙 변경 후':'휴학 반영 후')
  assert.doesNotMatch(p.versions[0].reason,/복원 전 계획/)
  for(const k of ['tracks','leave','entries','appliedEvents'])assert.deepEqual(p[k],initial.plans[0][k])
  ctx.restorePlan(0)
  assert.equal(p.versions[0].restoreTitle,type==='track'?'트랙 변경 전':'휴학 반영 전')
  for(const k of ['tracks','leave','entries','appliedEvents'])assert.deepEqual(p[k],changed[k])
 })
}
test('이전 복원 이력도 휴학 기간과 복원할 트랙을 현재 계획 기준으로 보여 준다',()=>{
 const {ctx,p,state}=fixture()
 state.timelineBase=2025
 runInNewContext(line('calendarLabel'),ctx)
 ctx.esc=s=>String(s).replaceAll('<','&lt;')
 ctx.btn=(text,action,style,attrs)=>'<button '+attrs+'>'+text+'</button>'
 const before=ctx.planSnapshot(p,'휴학 계획 적용 전 · 2027년 1학기부터 3학기')
 const after=ctx.planSnapshot(p,'복원 전 계획')
 after.leave=[5,5.5,6,6.5,7,7.5]
 after.entries[1].term=8
 p.versions=[after,before]
 const prior=structuredClone(p)
 const html=ctx.versionHistory65(p)
 assert.deepEqual(structuredClone(p),prior)
 assert.match(html,/계획 변경 이력<\/h2>.*<\/div>\s*<article class="restore63">/)
 assert.match(html,/<\/article>\s*<article class="restore63">/)
 assert.equal((html.match(/이 계획으로 복원/g)||[]).length,2)
 assert.match(html,/휴학 반영 후.*휴학 없음<\/s> → 2027년 1학기부터 3학기.*1건 학기 이동.*data-index="0"/)
 assert.match(html,/휴학 반영 전.*학기 배치 유지.*data-index="1"/)
 assert.doesNotMatch(html,/복원 전 계획|6학기|계절학기/)
 const second=ctx.planSnapshot(p,'복원 전 계획')
 second.tracks=['빅데이터','<트랙>']
 p.versions=[second,{...before,reason:'트랙 변경 전 · 제1트랙 웹공학 → 빅데이터'}]
 assert.match(ctx.versionList63(p),/트랙 변경 후.*웹공학<\/s> → 빅데이터.*기업경영<\/s> → &lt;트랙>/)
 p.versions=[{reason:'복원 전 계획',leave:[],entries:[]}]
 assert.match(ctx.versionList63(p),/현재 트랙 유지.*2건 제외/)
})
test('계획 복원 탭은 경로 재설계 패널과 독립적으로 빈 이력을 그린다',()=>{
 const {ctx}=fixture()
 Object.assign(ctx,{heading:()=>'',go:()=>'',sourceNote:()=>''})
 const view=files['src/workspace.js'].split('\n').find(s=>s.startsWith('function versionsView('))
 const html=runInNewContext(view+'\nversionsView()',ctx)
 assert.match(html,/계획 변경 이력/)
 assert.match(html,/이전 계획이 여기에 저장돼요/)
 assert.doesNotMatch(html,/<article|이 계획으로 복원|현재 계획 →/)
})
test('leave timeline keeps current winter, planned summer and regular return dates distinct on both layouts',()=>{
 const home=files['src/home.js']
 const ctx={state:{timelineBase:2025,profile:{current:4.5}},ALL_TERMS:[4,4.5,5,5.5,6,6.5,7],esc:String,planBlocked:(p,t)=>p.leave.includes(t)}
 runInNewContext(line('calendarLabel')+'\n'+home.slice(home.indexOf('function timeline16('),home.indexOf('function leaveGroups55(')),ctx)
 const a={end:5.5,p:{entries:[{term:4},{term:4.5},{term:5.5}],leave:[]}}
 const b={end:6.5,p:{entries:[{term:4},{term:4.5},{term:6.5}],leave:[5,5.5],leaveScenario:{start:5,duration:1}}}
 const html=ctx.timeline16(a,b)
 assert.doesNotMatch(html,/2026년<br>2학기/)
 assert.equal(html.match(/2026년<br>겨울 계절학기/g).length,2)
 assert.match(html,/2027년<br>여름 계절학기<\/th><td class="end16">계획<\/td><td class="pause16">휴학/)
 assert.match(html,/2027년<br>2학기<\/th><td class="">—<\/td><td class="return55">복학 예정/)
 assert.match(html,/2027년<br>겨울 계절학기<\/th><td class="">—<\/td><td class="end16">계획/)
 assert.equal(html.match(/>복학 예정</g).length,2)
})
test('both built views show results, course changes and in-place controls with no separate save step',()=>{
 const workspace=files['src/workspace.js'],home=files['src/home.js']
 const viewCode=[
  core.split('\n').find(l=>l.includes('const heading=')),
  line('simulation'),
  ...workspace.split('\n').filter(l=>l.startsWith('const panel=')||l.startsWith('const table=')),
  workspace.slice(workspace.indexOf('function simView('),workspace.indexOf('function leaveView(')),
  home.slice(home.indexOf('function snapshot16('),home.indexOf('function radar(model)'))
 ].join('\n')
 for(const type of ['track','leave']){
  const {ctx}=fixture(type)
  Object.assign(ctx,{
   NAV:[],esc:String,catalog:{BBBB:{name:'과목명',cr:3,tracks:[]}},classify:()=> '전선',statusLabel:String,workspaceViews:{},currentLine:()=>'',sourceNote:()=>'',simTerm:5,leaveDuration:1,
   termOptions:()=>'',leaveTypes:['일반휴학'],leaveInfo:()=>'',studyAt:()=>5,termName:String,year12:String,
   requirementModel:()=>({m:{held:0,expected:3,earned:3,earnedMajor:3,audit:{issues:[]}}}),
   labels:['a','b','c','d','e','f'],values:()=>Array(6).fill({target:1,expected:0}),report32:()=>({'졸업 예상':'산정 보류'}),
   ALL_TERMS:[4,5,6],changes:()=>[],diffHtml:()=>'<p>과목명</p>'
  })
  runInNewContext(viewCode,ctx)
  const render=ctx.workspaceViews[ctx.page]
  if(type==='leave'){
   assert.doesNotMatch(ctx.simulation(),/복학 예정|returnslot/)
   assert.doesNotMatch(core,/returnslot/)
  }
  assert.match(render(),/변경 결과 보기/)
  assert.doesNotMatch(render(),/현재 계획에 적용/)
  ctx.createSim()
  const result=render()
  assert.match(result,/id="sim-summary"[\s\S]*?class="explain16"[\s\S]*?<\/section>\s*<div class="sim-full">/)
  const full=result.slice(result.indexOf('<div class="sim-full">'))
  assert.doesNotMatch(full,/id="hx-transfer-preview"/)
  assert.match(full,/^<div class="sim-full">\s*<section class="compare16" aria-label="졸업요건 비교">\s*<div class="plot16"><svg/)
  // The two track selectors use details. The comparison itself must stay expanded.
  const beforePlot=result.slice(0,result.indexOf('class="plot16"'))
  const picker=/<details class="sim-picker139" data-track-slot="[^"]+"[^>]*>[\s\S]*?<\/details>/g
  assert.equal((beforePlot.match(picker)||[]).length,type==='track'?2:0)
  assert.doesNotMatch(beforePlot.replace(picker,''),/<details\b/)
  if(type==='track'){
   assert.match(full,/<div class="plot16"><svg[\s\S]*?현재 계획에 적용[\s\S]*?id="track-course-changes"/)
   assert.doesNotMatch(full,/졸업 타임라인|학점과 학기 상세 비교|세부 변경|class="line16"/)
   assert.match(full,/트랙별 학점 및 과목 변경[\s\S]*?제1트랙[\s\S]*?웹공학 → 빅데이터[\s\S]*?제2트랙[\s\S]*?기업경영 · 유지/)
   assert.equal(full.match(/class="card track23-panel"/g).length,2)
   assert.match(full,/class="sim-track-results"[\s\S]*?class="track23-grid"[\s\S]*?class="card sim-track-checks"/)
   assert.doesNotMatch(full,/sim-ledgers/)
  }else{
   assert.match(full,/<div class="plot16"><svg[\s\S]*?현재 계획에 적용[\s\S]*?졸업 타임라인[\s\S]*?휴학으로 이동하는 과목[\s\S]*?과목명/)
   assert.match(full,/<span>5<\/span> → <b>6<\/b>/)
   assert.match(result,/복학 예정<\/small><b>6<\/b>/)
   assert.doesNotMatch(full,/학점과 학기 상세 비교/)
   assert.doesNotMatch(full,/track23-panel/)
  }
  assert.equal(result.match(/id="hx-transfer-preview"/g)?.length||0,type==='track'?1:0)
  if(type==='track')assert.match(result,/class="explain16"><p>.*<\/p><div id="hx-transfer-preview" data-plan-major="3"/)
  assert.equal(result.match(/class="plot16"/g)?.length,1)
  assert.match(result,/현재 계획에 적용/)
  assert.match(result,/data-action="cancelsim"/)
  assert.doesNotMatch(result,/비교안 보관|비교안 생성|비교안 저장/)
  ctx.cancelSimulation()
  assert.doesNotMatch(render(),/현재 계획에 적용/)
  if(type==='track')assert.deepEqual(Array.from(ctx.simChoices22),ctx.plan().tracks)
 }
})
test('earned-course details suppress duplicate totals but keep different estimates and pending evidence',()=>{
 const src=readFileSync(new URL('../academic-ui.js',import.meta.url),'utf8')
 const impact=runInNewContext(src.slice(src.indexOf('function earnedImpact('),src.indexOf('function transfer(preview='))+'\nearnedImpact')
 const report={recognized:21,converted:3,majorGap:57,additional:3,pending:0,unknown:0}
 assert.doesNotMatch(impact(report,21),/전공 인정|확인 필요|미확인 이력/)
 assert.match(impact(report,21),/일반선택 전환 3학점.*남은 전공 57학점.*추가 이수 필요 3학점/)
 assert.match(impact({...report,pending:3,unknown:1},24),/이수 당시 편성 기준 전공 인정 21학점.*인정 확인 필요 3학점.*미확인 이력 1건/)
 assert.doesNotMatch(src,/취득 과목 기준 · 변경 후 예상/)
})
test('stale previews, protected courses and failed saves cannot overwrite the plan',()=>{
 const {ctx,state,p}=fixture()
 ctx.createSim()
 state.history.push({code:'BBBB',term:3,status:'done'})
 ctx.applySimulation()
 assert.equal(ctx.simResult,null)
 ctx.createSim()
 ctx.simResult.entries[0].term=7
 ctx.applySimulation()
 assert.equal(p.versions.length,0)
 ctx.createSim()
 ctx.save=()=>false
 ctx.applySimulation()
 assert.equal(p.versions.length,0)
 assert.equal(p.tracks[0],'웹공학')
 ctx.save=()=>true
 p.versions.push({entries:[],leave:[]})
 ctx.restorePlan(0)
 assert.equal(p.tracks[0],'웹공학')
 assert.deepEqual(p.entries,[])
})
test('secondary screens remain reachable outside the two simulation menu entries',()=>{
 const menus=runInNewContext(core.slice(core.indexOf('const GROUPS ='),core.indexOf('const C=[...dataset.courses'))+'\n;({GROUPS,NAV})')
 assert.equal(menus.GROUPS.find(g=>g[1]==='sim')[2].map(([id])=>id).join(','),'simtrack,simleave')
 assert.ok(!menus.GROUPS.some(g=>g[1]==='recover'))
 for(const id of ['recover','changes','leave','versions','simcompare'])assert.ok(menus.NAV.some(([k])=>k===id))
 assert.doesNotMatch(core,/actualLeaveDuration,simResult,recovery|비교안을 새 계획으로 저장/)
 assert.match(core,/case 'savesim':applySimulation\(\)/)
 assert.match(files['src/home.js'],/현재 계획에 적용/)
 assert.match(files['src/home.js'],/취소','cancelsim/)
})
test('closed calls are opt-in for catalog, excluded from recommendations, retained for favorites',()=>{
 const day=n=>new Date(Date.now()+86400000*n).toISOString()
 const ctx={programTab:'catalog',programStatus:statusOf,programCanPlan:()=>true,programRank:()=>({score:0,hits:[],matches:[]}),
  programEligible:()=>true,job35:()=>null,plan:()=>({tracks:[]}),metrics:()=>({points:0}),demoRules:{points:800},state:{profile:{}},favorites:()=>['1'],
  document:{addEventListener(){}},programCategory:'all',programPoints:'all',programSearch:'',programSort:'rank',
  PROGRAMS:[0,1,2,3].map(i=>({id:String(i),tags:[],tracks:[],start:day(i===2?1:-2),end:day(i===1?-1:3),first:day(-1),last:day(5),status:i===3?'CLOSED':'OPEN'}))}
 const ui=files['src/program-ui.js']
 runInNewContext(ui.slice(ui.indexOf('function planFit120('),ui.indexOf('function programCard(')),ctx)
 runInNewContext(readFileSync(new URL('../ui11/activity.js',import.meta.url),'utf8')+'\nthis.list=(s)=>{status11=s;return programList().map(x=>x.id).join()} ',ctx)
 assert.equal(ctx.list('any'),'0,2')
 assert.equal(ctx.list('closed'),'1,3')
 assert.equal(ctx.list('running'),'0,2')
 ctx.programTab='recommend'
 assert.equal(ctx.list('any'),'0')
 ctx.programTab='favorite'
 assert.equal(ctx.list('any'),'1')
})
