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
 const form={pcollege:'IT공과대학',punit:'IT공과대학',pc91shift:'주간',pc91CTE0001:'B0 이상',pc91CTE0002:'B0 이상',pname:'학생 <A>',pentry:'2025',pcalyear:'2026',pcalsem:'2.5',pcurrent:'4.5',ptrack1:'웹공학',ptrack2:'기업경영'}
 const fields=Object.fromEntries(Object.entries(form).map(([k,value])=>[k,{value}]))
 const ctx={state,page:'settings',catalog:{},plan:()=>state.plans.find(p=>p.id===state.active),trackNames:{웹공학:'웹공학',기업경영:'기업경영',빅데이터:'빅데이터',test:'예시'},
  campusStore:{data:{tracks:['웹공학','기업경영','빅데이터']}},ALL_TERMS:Array.from({length:39},(_,i)=>1+i/2),
  $:id=>fields[id],esc:x=>String(x??'').replaceAll('<','&lt;'),icon:()=>'',btn:t=>t,go:(t,id)=>'<button data-action="nav:'+id+'">'+t+'</button>',
  heading:s=>'<h1>'+s+'</h1>',sourceAttempts:()=>[],pendingHistory:()=>[],clone:structuredClone,uid:()=>'copy',
  navigate:p=>ctx.page=p,persist:()=>true,storageDamage:false,writes:0,save:()=>{ctx.writes++;return true},toast:t=>ctx.error=t}
 runInNewContext([line('calendarLabel'),line('year12'),line('termName'),line('yearOf'),line('calendarSlot'),line('applyProfile'),line('actualBlocked'),
  block(core,'function profileTracks66','const views='),block(core,'const profileFields=','function updateSaveIndicator'),
  block(work,'function settingsView','function goalView()')].join('\n'),ctx)
 return {ctx,state,fields}
}
test('졸업 관리에서 진로, 포트폴리오, 출력을 열고 내 정보와 휴학 기록은 계정에서 연다',()=>{
 const groups=runInNewContext(block(core,'const GROUPS =','const NAV=')+'\nGROUPS')
 const i=groups.findIndex(([name])=>name==='졸업 관리')
 assert.ok(!groups.some(([name])=>name==='마이페이지'))
 const ids=groups.flatMap(g=>g[2].map(([id])=>id))
 assert.equal(ids.length,new Set(ids).size)
 assert.equal(groups.length,3)
 assert.equal(groups[0][0],'학업·로드맵')
 assert.equal(groups[0][2].map(([id])=>id).join(','),'builder,road,timetable,history,confirm,activity,outside')
 assert.equal(i,1)
 assert.equal(groups[2][1],'sim')
 const ctx={GROUPS:groups,pendingHistory:()=>[],page:'goal',closedGroups:new Set(groups.map((_,k)=>k)),icon:()=>'',planMenuParent:id=>id}
 const sidebar=runInNewContext(block(work,'function sidebarHTML()','const panel=')+'\nsidebarHTML',ctx)
 assert.doesNotMatch(sidebar(),/nav:goal|nav:settings/)
 ctx.closedGroups.delete(i)
 const html=sidebar()
 assert.match(html,/나의 진로 계획.*나의 포트폴리오.*로드맵 출력/s)
 assert.doesNotMatch(html,/nav:settings|nav:profileEdit|학생 정보 설정|졸업 후 계획|nav:future|진로 목표 설정/)
 assert.doesNotMatch(core+work,/id="post"|postsave|future:futureView/)
 assert.match(work,/function portfolioView\(\)[\s\S]*'완료한 활동'/)
 assert.match(files['src/home.js'],/tab\('settings','내 정보'\)\+tab\('leave','휴학·복학 기록'\)/)
 assert.match(readFileSync(new URL('../campus-ui.js',import.meta.url),'utf8'),/button\('내 정보',\(\)=>navigate\('settings'\)\)/)
})
test('내 정보는 실제 소속을 보여 주고 학적 정정 화면으로 연결한다',()=>{
 const {ctx,state}=setup(),prior=structuredClone(state)
 const html=ctx.settingsView()
 assert.match(html,/학생 &lt;A>/)
 assert.match(html,/2026년 겨울 계절학기.*2학년 겨울 계절학기.*제1트랙.*웹공학.*제2트랙.*기업경영/s)
 assert.match(html,/nav:profileEdit/)
 assert.match(html,/종정시 가져오기.*이수·수강 내역/s)
 assert.doesNotMatch(html,/nav:(goal|future|portfolio|export)/)
 assert.doesNotMatch(html,/빅데이터|profileform|학생 정보 설정|종정시 연동/)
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
 assert.match(ctx.error,/소속 밖|중복/)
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

test('학년·학기는 등록과 정정 모두 직접 선택하고 입학 연도나 달력을 바꿔도 유지한다',()=>{
 const {ctx,state,fields}=setup()
 state.setupDone=false
 state.plans=[{id:'a',tracks:['',''],entries:[],versions:[]}]
 Object.assign(state.profile,{track1:'',track2:''})
 const html=ctx.settings()
 assert.match(html,/현재 연도·학기/)
 assert.match(html,/현재 학년·학기<\/label><select id="pcurrent" required>/)
 assert.doesNotMatch(html,/자동 계산|pmanual94|이수\s*학기/)
 fields.admission83={querySelector:()=>null}
 fields.pcurrent.value='1'
 fields.pentry.value='2022'
 ctx.refreshAdmission83({target:{id:'pentry'}})
 assert.equal(fields.pcalyear.value,'2026')
 assert.equal(fields.pcurrent.value,'1')
 fields.pcurrent.value='6'
 fields.pcalyear.value='2027'
 fields.pcalsem.value='1'
 for(const id of ['pcalyear','pcalsem','pcurrent'])ctx.refreshAdmission83({target:{id}})
 assert.equal(fields.pcurrent.value,'6')
 assert.match(fields.admission83.innerHTML,/id="ptrack1"/)
 ctx.saveProfile66()
 assert.equal(ctx.error,undefined)
 assert.equal(state.profile.current,11)
 assert.equal(state.profile.studyTerm,6)
 assert.match(ctx.settingsView(),/현재 학년·학기.*3학년 2학기/)
 assert.match(ctx.settings(),/value="6" selected>3학년 2학기/)
})
