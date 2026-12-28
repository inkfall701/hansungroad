import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {viewProgram,statusOf} from '../programs.mjs'
const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url)))
const core=files['src/core.js'],ui=files['src/program-ui.js']
const now=Date.parse('2026-12-27T10:00:00+09:00')
function notice(change={}){
 const row={id:'XP1000',name:'진로 특강',department:'학생진로취업처',points:20,status:'APPROACHING',
  start:'2026-09-01T10:00:00+09:00',end:'2026-12-27T23:45:00+09:00',
  first:'2026-09-01T10:00:00+09:00',last:'2027-01-10T17:00:00+09:00',...change}
 return {...viewProgram(row,now,now),listed:true}
}
function fixture(rows){
 const state={timelineBase:2025,profile:{current:4.5},history:[]}
 const p={tracks:['웹공학','기업경영'],entries:[],leave:[]}
 let modal='',message='',saves=0
 const current={state,plan:()=>p,ALL_TERMS:Array.from({length:39},(_,i)=>1+i/2),
  PROGRAMS:rows,PROGRAM_BY_ID:Object.fromEntries(rows.map(x=>[x.id,x])),PROGRAM_SNAPSHOT:'2026-12-27',
  document:{addEventListener(){}},job35:()=>null,metrics:()=>({points:0}),demoRules:{points:800},
  planBlocked:(plan,t)=>plan.leave.includes(t),status:e=>state.history.find(r=>r.code===e.code&&r.term===e.term)?.status||'planned',
  esc:String,btn:(name,action,cls,attrs)=>'<button data-action="'+action+'" '+attrs+'>'+name+'</button>',
  showModal:(_,html)=>modal=html,closeModal:()=>modal='',item:(code,term)=>({code,term}),
  save:()=>saves++,toast:s=>message=s,render:()=>{}}
 const part=(from,to)=>core.slice(core.indexOf(from),core.indexOf(to,core.indexOf(from)))
 const code=part('function calendarSlot(','function termName(')+part('function calendarLabel(','function studyAt(')+
  part('function addCode(','function detail(')
 runInNewContext("Date.now=()=>"+now+";let year;\n"+code+'\n'+ui,current)
 return {current,state,p,act:(x,a='programadd')=>current.programAction(a,{dataset:{id:x.id}}),
  card:x=>current.programCard(x),modal:()=>modal,message:()=>message,saves:()=>saves,
  expire:x=>runInNewContext('Date.now=()=>'+(Date.parse(x.end)+1),current)}
}
test('선택한 로드맵의 트랙과 희망 직무를 기준으로 참여 조건, 정렬과 계획을 분리한다',()=>{
 const x={...notice(),tracks:['웹공학'],eligibleTracks:['웹공학'],tags:['백엔드']}
 const m=fixture([x]),other={...m.p,entries:[],tracks:['기업경영',''],aim:'회계'}
 m.state.profile.track1='기업경영'
 m.state.profile.goal='회계'
 m.p.aim='백엔드 개발자'
 assert.equal(m.current.programCanPlan(x,other),false)
 assert.equal(m.current.programCanPlan(x,m.p),true)
 assert.equal(m.current.programList()[0].hits[0],'백엔드')
 m.act(x)
 assert.equal(m.p.entries.length,1)
 m.current.plan=()=>other
 assert.equal(m.current.programList()[0].matches.length,0)
 assert.equal(m.current.programList()[0].hits.length,0)
 assert.match(m.card(x),/대상 아님/)
 assert.equal(other.entries.length,0)
 assert.equal(m.state.profile.goal,'회계')
})
test('마감 임박 공고는 신청과 운영이 유효할 때만 추천하고 종료 시 차단한다',()=>{
 const x=notice()
 assert.equal(statusOf(x,now),'snapshot-open')
 for(const change of [{status:'CLOSED'},{listed:false},{status:'UNKNOWN'},{last:'2026-12-26'},{end:'2026-12-24'},
  {start:'2026-12-27T22:00:00+09:00'},{last:null},{end:'bad date'}]){
  const row={...x,...change},m=fixture([row])
  assert.notEqual(statusOf(row,now),'snapshot-open')
  assert.equal(m.current.programCanPlan(row),false)
  assert.match(m.card(row),/disabled aria-describedby/)
  m.act(row)
  assert.equal(m.saves(),0)
 }
 const m=fixture([x])
 assert.match(m.card(x),/오늘 마감.*23:45/)
 m.expire(x)
 m.act(x)
 assert.equal(m.saves(),0)
 assert.match(m.message(),/끝났/)
 assert.equal(m.current.programList().length,0)
})
test('이전 학기부터 운영하는 공고를 현재 계획에 한 번만 추가하며 실제 참여 이력은 보존한다',()=>{
 for(const status of ['OPEN','APPROACHING','APPROACH_CLOSING']){
  const x=notice({status}),m=fixture([x])
  assert.equal(m.current.programTerm(x),4.5)
  assert.equal(m.current.programRecordTerm61(x,4),true)
  assert.equal(m.current.programRecordTerm61(x,4.5),true)
  assert.equal(m.current.programRecordTerm61(x,5),false)
  assert.match(m.card(x),/계획 학기 · 2026년 겨울 계절학기/)
  m.act(x,'programdetail')
  assert.match(m.modal(),/이전 학기에 시작/)
  assert.doesNotMatch(m.modal(),/disabled/)
  m.act(x);m.act(x)
  assert.equal(m.saves(),1)
  assert.deepEqual(m.p.entries,[{code:x.id,term:4.5}])
  assert.deepEqual(m.state.history,[])
  assert.match(m.card(x),/추가 완료/)
  m.state.profile.current=5
  assert.match(m.card(x),/2026년 겨울 계절학기 계획에 있어요/)
  assert.equal(m.current.programRecordTerm61(x,4.5),true)
 }
})
test('여름부터 운영한 공고도 현재 학기에 배치하고 다음 학기 활동은 앞당기지 않는다',()=>{
 const a=notice({first:'2026-05-18T00:00:00+09:00'}),b=notice({id:'XP1001',first:'2027-03-05T09:00:00+09:00',last:'2027-03-10T19:00:00+09:00'})
 const m=fixture([a,b]);m.act(a);m.act(b)
 assert.deepEqual(m.p.entries.map(e=>e.term),[4.5,5])
 assert.equal(m.current.programDateTerm61('2026-08-31T10:00:00+09:00'),4)
 assert.equal(m.current.programDateTerm61('2026-12-19T10:00:00+09:00'),4)
 assert.equal(m.current.programDateTerm61('2026-12-21T10:00:00+09:00'),4.5)
})
test('휴학·대상 트랙·중복·참여 이력별로 카드와 상세 안내가 같고 추가는 차단한다',()=>{
 for(const [reason,setup] of [
  ['휴학 기간',m=>m.p.leave.push(4.5)],
  ['대상 트랙',(_,x)=>x.eligibleTracks=['다른 트랙']],
  ['참여를 완료',(m,x)=>m.state.history.push({code:x.id,status:'done',term:4})],
  ['참여 중',(m,x)=>m.state.history.push({code:x.id,status:'doing',term:4})],
  ['이미', (m,x)=>m.p.entries.push({code:x.id,term:4})],
  ['취소 또는 미참여',(m,x)=>m.state.history.push({code:x.id,term:4.5,status:'cancelled'})]
 ]){
  const x=notice(),m=fixture([x])
  setup(m,x)
  const match=reason==='이미'?/계획에 있어요/:new RegExp(reason)
  assert.match(m.card(x),match);m.act(x,'programdetail');assert.match(m.modal(),match)
  assert.match(m.modal(),/disabled aria-describedby/)
  m.act(x)
  assert.equal(m.saves(),0)
 }
})
