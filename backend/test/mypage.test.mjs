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
 Object.assign(fields,{pmanual94:{type:'checkbox',checked:false},auto94:{},studyLabel94:{},admission83:{querySelector:()=>null}})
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
test('마이페이지는 진로, 포트폴리오, 출력만 펼치고 내 정보와 휴학 기록은 계정에서 연다',()=>{
 const groups=runInNewContext(block(core,'const GROUPS =','const NAV=')+'\nGROUPS')
 const i=groups.findIndex(([name])=>name==='마이페이지')
 assert.ok(i>=0)
 const ctx={GROUPS:groups,page:'goal',closedGroups:new Set(groups.map((_,k)=>k)),icon:()=>'',planMenuParent:id=>id}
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
 assert.match(html,/2026년 겨울 계절학기.*2학년 겨울 계절학기.*제1트랙.*웹공학.*제2트랙.*기업경영/)
 assert.match(html,/nav:profileEdit/)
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

test('신입생은 1학년 1학기로 시작하고 과거 입학 연도를 입력해도 현재 연도는 바뀌지 않는다',()=>{
 const {ctx,state,fields:f}=setup()
 state.setupDone=false
 state.timelineBase=2026
 Object.assign(state.profile,{current:1,entry:2026,studyTerm:1,track1:'',track2:''})
 const markup=ctx.settings()
 assert.match(markup,/현재 연도·학기/)
 assert.match(markup,/현재 학년·학기/)
 assert.match(markup,/1학년 1학기<\/strong><span>자동 계산/)
 assert.match(markup,/<select id="pcurrent"[^>]*hidden disabled/)
 assert.match(markup,/실제 학년·학기가 다르면 직접 수정/)
 assert.doesNotMatch(markup,/이수\s*학기/)
 const change=id=>ctx.refreshAdmission83({target:{id}})
 f.pcalyear.value='2026'
 f.pcalsem.value='1'
 f.pentry.value='2026'
 change('pentry')
 assert.equal(f.pcurrent.value,'1')
 assert.equal(f.pcurrent.hidden,true)
 f.pentry.value='2024'
 change('pentry')
 assert.equal(f.pcalyear.value,'2026')
 assert.equal(f.pcurrent.value,'5')
 assert.match(f.auto94.innerHTML,/3학년 1학기/)
 f.pcalsem.value='2'
 change('pcalsem')
 assert.equal(f.pcurrent.value,'6')
 for(const [sem,term,label] of [['1.5','5.5','3학년 여름 계절학기'],['2.5','6.5','3학년 겨울 계절학기']]){
  f.pcalsem.value=sem
  change('pcalsem')
  assert.equal(f.pcurrent.value,term)
  assert.ok(f.auto94.innerHTML.includes(label))
 }
 f.pentry.value='2027'
 change('pentry')
 assert.equal(f.pcalyear.value,'2027')
 assert.equal(f.pcalsem.value,'1')
 assert.equal(f.pcurrent.value,'1')
 assert.equal(ctx.writes,0)
})
test('직접 수정과 자동 계산 간 전환에 맞춰 트랙 배정 단계도 즉시 갱신한다',()=>{
 const {ctx,state,fields:f}=setup()
 state.setupDone=false
 f.pentry.value='2026'
 f.pcalyear.value='2027'
 f.pcalsem.value='1'
 const change=id=>ctx.refreshAdmission83({target:{id}})
 change('pcalyear')
 assert.equal(f.pcurrent.value,'3')
 assert.match(f.admission83.innerHTML,/id="ptrack1"/)
 f.pmanual94.checked=true
 change('pmanual94')
 assert.equal(f.pcurrent.disabled,false)
 assert.equal(f.auto94.hidden,true)
 f.pcurrent.value='2'
 change('pcurrent')
 assert.doesNotMatch(f.admission83.innerHTML,/id="ptrack1"/)
 f.pmanual94.checked=false
 change('pmanual94')
 assert.equal(f.pcurrent.value,'3')
 assert.equal(f.pcurrent.disabled,true)
 assert.match(f.admission83.innerHTML,/id="ptrack1"/)
})
test('22학번 엇학기의 실제 학년과 학적 정정 초안을 보존한다',()=>{
 const {ctx,state,fields:f}=setup()
 state.setupDone=false
 state.plans=[{id:'a',tracks:['',''],entries:[],versions:[]}]
 Object.assign(state.profile,{track1:'',track2:''})
 f.pentry.value='2022'
 f.pcalyear.value='2027'
 f.pcalsem.value='1'
 f.pmanual94.checked=true
 f.pcurrent.value='6'
 ctx.saveProfile66()
 assert.equal(ctx.error,undefined)
 assert.equal(state.profile.current,11)
 assert.equal(state.profile.studyTerm,6)
 assert.match(ctx.settingsView(),/현재 학년·학기.*3학년 2학기/)
 assert.match(ctx.settings(),/id="pmanual94"[^>]+checked/)
 assert.match(ctx.settings(),/value="6" selected>3학년 2학기/)
 ctx.page='profileEdit'
 state.drafts.profile={pmanual94:false,pcurrent:'1',pcalyear:'2027',pcalsem:'2'}
 ctx.restoreDraft()
 assert.equal(f.pcurrent.value,'12')
 assert.equal(f.pmanual94.checked,false)
 state.drafts.profile={pmanual94:true,pcurrent:'7',pcalyear:'2027',pcalsem:'2'}
 ctx.restoreDraft()
 assert.equal(f.pmanual94.checked,true)
 assert.equal(f.pcurrent.value,'7')
 assert.equal(state.profile.studyTerm,6)
})
test('실제로 등록한 휴학만 빼고 자동 계산하며 저장 시에도 숨겨진 값에 의존하지 않는다',()=>{
 const {ctx,state,fields:f}=setup()
 state.plans[0].leave=[2]
 state.eventLog=[{type:'leave',term:1,duration:1,cancelled:true},{type:'leave',term:3,duration:2}]
 assert.equal(ctx.autoStudy94(2025,2027,1),3)
 assert.equal(ctx.autoStudy94(2025,2027,1.5),3.5)
 assert.equal(ctx.autoStudy94(2025,2024,1),0)
 f.pcalyear.value='2027'
 f.pcalsem.value='1'
 f.pcurrent.value='12'
 ctx.saveProfile66()
 assert.equal(ctx.error,undefined)
 assert.equal(state.profile.studyTerm,3)
 assert.equal(state.profile.current,5)
 assert.equal(ctx.writes,1)
})
test('자동 계산 범위 밖의 학번은 임의의 학기로 저장하지 않는다',()=>{
 const {ctx,state,fields:f}=setup()
 state.setupDone=false
 f.pentry.value='2018'
 ctx.refreshAdmission83({target:{id:'pentry'}})
 assert.equal(f.pcurrent.value,'')
 assert.match(f.auto94.innerHTML,/직접 선택/)
 ctx.saveProfile66()
 assert.match(ctx.error,/직접 선택/)
 assert.equal(ctx.writes,0)
})
