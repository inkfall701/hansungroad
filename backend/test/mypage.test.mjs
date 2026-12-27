import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url)))
const core=files['src/core.js'],work=files['src/workspace.js']
function block(src,start,end){
 const a=src.indexOf(start),b=src.indexOf(end,a+1)
 assert.ok(a>=0&&b>a,start)
 return src.slice(a,b)
}
const line=name=>core.split('\n').find(s=>s.startsWith('function '+name+'('))
function setup(){
 const state={setupDone:true,timelineBase:2025,active:'a',representative:'b',history:[],eventLog:[],drafts:{},
  profile:{name:'학생 <A>',current:4.5,studyTerm:4.5,entry:2025,track1:'웹공학',track2:'기업경영',goal:'제품 개발',freeGoal11:8,creditCaps:{winter:6}},
  plans:[{id:'a',name:'계획 A',tracks:['빅데이터','기업경영'],post:'창업',entries:[],versions:[]},
         {id:'b',name:'계획 B',tracks:['웹공학','기업경영']}]}
 const form={pname:'학생 <A>',pentry:'2025',pcalyear:'2026',pcalsem:'2.5',pcurrent:'4.5',ptrack1:'웹공학',ptrack2:'기업경영'}
 const fields=Object.fromEntries(Object.entries(form).map(([k,value])=>[k,{value}]))
 const ctx={state,page:'settings',catalog:{},plan:()=>state.plans.find(p=>p.id===state.active),trackNames:{웹공학:'웹공학',기업경영:'기업경영',빅데이터:'빅데이터',test:'예시'},
  campusStore:{data:{tracks:['웹공학','기업경영','빅데이터']}},ALL_TERMS:Array.from({length:39},(_,i)=>1+i/2),
  $:id=>fields[id],esc:x=>String(x??'').replaceAll('<','&lt;'),icon:()=>'',btn:t=>t,go:(t,id)=>'<button data-action="nav:'+id+'">'+t+'</button>',
  heading:s=>'<h1>'+s+'</h1>',sourceAttempts:()=>[],pendingHistory:()=>[],clone:structuredClone,uid:()=>'copy',
  navigate:p=>ctx.page=p,persist:()=>true,storageDamage:false,writes:0,save:()=>{ctx.writes++;return true},toast:t=>ctx.error=t}
 runInNewContext([line('calendarLabel'),line('year12'),line('termName'),line('yearOf'),line('calendarSlot'),line('applyProfile'),line('actualBlocked'),
  block(core,'function profileTracks66','const views='),block(core,'const profileFields=','function updateSaveIndicator'),
  block(work,'function myMenu66','function exportView()')].join('\n'),ctx)
 return {ctx,state,fields}
}
test('마이페이지 첫 화면은 학적과 계획을 구분하고 기존 기능을 한 번에 연결한다',()=>{
 const {ctx,state}=setup(),prior=structuredClone(state)
 const html=ctx.settingsView()
 assert.match(ctx.myMenu66(),/nav:settings.*마이페이지/)
 assert.match(html,/학생 &lt;A>/)
 assert.match(html,/2026년 겨울 계절학기.*2학년 겨울 계절학기.*제1트랙.*웹공학.*제2트랙.*기업경영/)
 assert.match(html,/대표 계획 · 계획 B/)
 assert.match(html,/창업/)
 assert.doesNotMatch(html,/빅데이터|profileform|학생 정보 설정|종정시 연동/)
 for(const id of ['profileEdit','leave','goal','future','portfolio','export'])assert.ok(html.includes('nav:'+id))
 assert.match(html,/<details class="my66-data">/)
 assert.doesNotMatch(html,/<details[^>]*open/)
 assert.deepEqual(state,prior)
 assert.equal(ctx.writes,0)
})
test('정정 화면은 종정시 편성 트랙과 정규·계절학기를 제공하고 저장한 목표와 개인별 한도를 보존한다',()=>{
 const {ctx,state,fields}=setup()
 const html=ctx.settings()
 assert.match(html,/value="2.5" selected>겨울 계절학기/)
 assert.match(html,/value="4.5" selected>2학년 겨울 계절학기/)
 assert.doesNotMatch(html,/예시|id="pgoal"/)
 fields.pname.value='정정'
 ctx.saveProfile66()
 assert.equal(state.profile.name,'정정')
 assert.equal(state.profile.goal,'제품 개발')
 assert.equal(state.profile.creditCaps.winter,6)
 assert.equal(state.profile.freeGoal11,8)
 assert.equal(state.plans.length,2)
 assert.equal(state.timelineBase,2025)
 assert.equal(ctx.writes,1)
})
test('정정 초안은 요약을 바꾸지 않고 구형 계절학기 체크박스도 그대로 변환한다',()=>{
 const {ctx,state,fields}=setup()
 state.drafts.profile={pname:'초안',pcalseason:true,pcalsem:'2',pyear:'3',psemester:'1',pseason:true}
 assert.equal(ctx.draftGroup(),null)
 assert.doesNotMatch(ctx.settingsView(),/초안/)
 ctx.page='profileEdit'
 ctx.restoreDraft()
 assert.equal(fields.pname.value,'초안')
 assert.equal(fields.pcalyear.value,'2026')
 assert.equal(fields.pcurrent.value,'5.5')
 assert.equal(fields.pcalsem.value,'2.5')
 assert.equal(ctx.writes,0)
})
test('첫 등록은 입학년도를 기준으로 하고, 이후 트랙 정정은 기존 계획을 보존한다',()=>{
 const {ctx,state,fields}=setup()
 state.setupDone=false
 state.plans=[{id:'a',tracks:['',''],entries:[],versions:[]}]
 Object.assign(state.profile,{track1:'',track2:''})
 assert.match(ctx.settingsView(),/내 정보 등록/)
 fields.pentry.value='2024'
 ctx.saveProfile66()
 assert.equal(state.setupDone,true)
 assert.equal(state.timelineBase,2024)
 assert.equal(state.profile.current,6.5)
 assert.equal(state.plans.length,1)
 assert.equal(state.plans[0].tracks.join(','),'웹공학,기업경영')
 fields.ptrack1.value='빅데이터'
 ctx.saveProfile66()
 assert.equal(state.plans[0].tracks[0],'웹공학')
 assert.equal(state.plans[1].tracks[0],'빅데이터')
 assert.equal(state.active,'copy')
})
test('중복 트랙, 휴학 중인 학기, 이수내역보다 과거인 학기를 차단한다',()=>{
 const {ctx,state,fields}=setup()
 fields.ptrack1.value='기업경영'
 ctx.saveProfile66()
 assert.match(ctx.error,/서로 다른/)
 fields.ptrack1.value='웹공학'
 state.eventLog=[{type:'leave',term:4,duration:1}]
 ctx.saveProfile66()
 assert.match(ctx.error,/휴학 중/)
 state.eventLog=[]
 state.history.push({term:5})
 ctx.saveProfile66()
 assert.match(ctx.error,/이수 기록/)
 assert.equal(ctx.writes,0)
})
