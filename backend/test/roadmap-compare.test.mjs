import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {builderEngine87} from '../ui12/builder-engine.mjs'

function fixture(mandatory=false){
 let id=0
 const catalog=Object.fromEntries(['이수','최근개설','직무실습','공통','조건부'].map((name,i)=>[String(i),{name,id:String(i),cr:3}]))
 const source={tracks:['전공',''],leave:[],entries:[{id:'old',code:'0',term:1}]}
 const env={source,catalog,current:7,slots:()=>[7,8],grade:(_,t)=>t,limit:()=>6,
  history:[{code:'0',status:'done',term:1}],entry:(code,term)=>({code,term}),makeId:()=>String(++id),
  check:()=>'',identity:k=>k,coursePool:()=>Object.values(catalog),credit:()=>3,
  offering:c=>({category:'일교',track:'',liberal:true,confirmed:c.id==='1',recency:c.id==='1'?42:0,
   registration:{condition:c.id==='4'}}),
  matchGoal:()=>({role:/직무/,key:'full',title:'개발'}),areaScore:()=>0,skill:()=>'',
  base:{tracks:[],basic:0,dist:0},rules:{minTotalCredits:130},
  project:(_,rows)=>({areas:[],total:124+rows.length*3,
   missingCourses:mandatory&&!rows.some(r=>r.code==='3')?[{code:'3',label:'지정과목'}]:[]})}
 return {engine:builderEngine87(env),source}
}
const strategy=comparisonMode=>({name:'비교',goal:'개발',start:7,cap:6,comparisonMode})
test('졸업 집중형은 개설 증거, 취업 집중형은 직무, 균형형은 학점 분산을 우선한다',async()=>{
 const {engine,source}=fixture()
 const before=JSON.stringify(source)
 const run=mode=>engine.recommend([],strategy(mode),async()=>{})
 const a=await run('degree'),b=await run('work'),c=await run('even')
 assert.equal(a[0].code,'1')
 assert.equal(b[0].code,'2')
 assert.deepEqual(c.map(x=>x.term),[7,8])
 for(const rows of [a,b,c]){
  assert.equal(rows.length,2)
  assert.equal(new Set(rows.map(r=>r.code)).size,2)
  assert.ok(rows.every(r=>!['0','4'].includes(r.code)))
  assert.equal(engine.planOf(rows,strategy('work')).entries[0].id,'old')
 }
 assert.equal(JSON.stringify(source),before)
})
test('모든 유형에서 지정과목과 학기당 한도를 지킨다',async()=>{
 const {engine}=fixture(true)
 for(const mode of ['degree','work','even']){
  const s={...strategy(mode),cap:3}
  const rows=await engine.recommend([],s,async()=>{})
  assert.ok(rows.some(r=>r.code==='3'))
  assert.ok([7,8].every(t=>engine.load(t,rows).credits<=3))
  assert.equal(engine.inspect(rows,s).open,false)
 }
})

test('추천 화면은 원본을 수정하지 않고 세 안에 같은 학기 축과 조회 전용 카드를 사용한다',()=>{
 const script=readFileSync(new URL('../ui12/semester-grid.js',import.meta.url),'utf8')
 const catalog={a:{name:'이수 과목',cr:3},b:{name:'추천 과목',cr:3},c:{name:'교내 활동',cr:0}}
 const noop=()=>{}, listeners=[]
 const ctx={catalog,document:{addEventListener:(k,f)=>{if(k==='click')listeners.push(f)}},workspaceViews:{road:noop},
  requestAnimationFrame:noop,esc:String,state:{profile:{current:2},history:[]},ALL_TERMS:[1,2,3,4,9],
  trackOwners:()=>new Map(),semesterModel:()=>[{term:1,earned:3},{term:3,future:3}],
  year12:t=>2025+Math.floor((t-1)/2),actualBlocked:()=>false,planBlocked:()=>false,
  calendarLabel:t=>'학기'+t,studyAt:(_,t)=>t,termName:t=>'학기'+t,
  roadEntries:(p,t)=>p.entries.filter(e=>e.term===t),roadGroup:c=>c.cr?'track1':'activity',
  roadAttemptState:e=>({key:e.key}),status:e=>e.key,roadUnit:c=>c.cr?'3학점':'50P',
  creditPlacement12:()=>({kind:'전필',credits:3}),unconfirmedEntry109:()=>false}
 const grid=runInNewContext(script+'\n;recommendationGrid',ctx)
 const plan={id:'base',tracks:['웹공학',''],entries:[
  {id:'a',code:'a',term:1,key:'done'},{id:'b',code:'b',term:3,key:'planned'},
  {id:'c',code:'c',term:3,key:'planned'}],external17:[{id:'d',name:'공모전',term:3}]}
 const snapshot=JSON.stringify(plan)
 const context={start:3,terms:[2,3,4,9]}
 const html=grid(plan,{m:{}},context)
 for(const value of ['hxMobileTerms','hxScroll','hxTable','data-preview-item','data-hx-state="planned"','전필 · 3학점','교내 활동','data-preview-outside','공모전','data-hx-term="9"'])assert.ok(html.includes(value),value)
 assert.doesNotMatch(html,/data-action=|data-hx-drop|data-out17|draggable|학기 상세·편집|과목 추가|계획 편집/)
 assert.match(html,/data-mobile-term165="3" aria-selected="true"/)
 const panel={setAttribute:noop}
 ctx.document.getElementById=()=>panel
 ctx.document.querySelectorAll=()=>[]
 const target={closest:selector=>selector==='.cmpPreview'||selector.includes('mobile-term')?target:null,
  hasAttribute:()=>false,dataset:{mobileTerm165:'4'}}
 for(const listener of listeners)listener({target})
 const next=grid({...plan,entries:plan.entries.slice(0,1),external17:[]},{m:{}},context)
 assert.match(next,/data-mobile-term165="4" aria-selected="true"/)
 assert.ok(!next.includes('추천 과목'))
 assert.equal(JSON.stringify(plan),snapshot)
})

test('학기별 상세는 카드 클릭 뒤에만 열리고 비교로 돌아가면 원래 버튼과 위치를 복원한다',async()=>{
 const script=readFileSync(new URL('../ui12/roadmap-compare.js',import.meta.url),'utf8')
 const p={name:'원본',tracks:['웹공학','기업경영']},handlers={},events=[]
 let html='',focus='',calls=0
 const win={scrollY:620,scrollTo:({top})=>{win.scrollY=top},addEventListener:(type,fn)=>{handlers[type]=fn}}
 win.history={state:null,pushState(value){this.state=value},back(){this.state=null;handlers.popstate({state:null})}}
 const target=(key,index)=>({dataset:{compareRoad:key,index},isConnected:true,
  closest:sel=>sel==='[data-compare-road]'?true:null,getBoundingClientRect:()=>({top:900-win.scrollY}),focus:()=>{focus=key+index}})
 const trigger=target('detail',1)
 const section={set outerHTML(value){html=value},querySelector:()=>({focus(){}})}
 const ctx={window:win,page:'recommend',workspaceViews:{},state:{setupDone:true,profile:{}},
  document:{addEventListener:(type,fn)=>{if(type==='click')events.push(fn)}},
  $:id=>id==='cmpDetail'?section:id==='cmp-card-1'?{querySelector:()=>trigger}:null,
  plan:()=>p,stamp91:()=>1,uid:()=>'test-visit',esc:String,planError91:()=>'',careerIssue92:()=>'',
  heading:()=>'',go:()=>'',currentLine:()=>'',rules12:()=>({minTotalCredits:130}),
  requestAnimationFrame:fn=>fn(),recommendationGrid:()=>{calls++;return '학기별 표'},
  render:()=>{html=ctx.workspaceViews.recommend()}}
 const seed=`session={p:plan(),stamp:stamp(plan()),phase:'ready',suggestions:[],detail:0,
  results:modes.map(mode=>({mode,previewPlan:plan(),draft:{engine:{blank:{}},rows:[]},total:130,
   courses:[],unconfirmed:[],jobs:[],axes:[],terms:[],gaps:{specific:[],lines:[]},stats:{}}))}`
 runInNewContext(script.replace(' workspaceViews.recommend=()=>{',seed+'\n workspaceViews.recommend=()=>{'),ctx)
 async function click(b){
  const event={target:{closest:sel=>b.closest(sel)?b:null}}
  for(const fn of events)await fn(event)
 }
 ctx.render()
 assert.match(html,/세 가지 AI 추천안/)
 assert.doesNotMatch(html,/id="cmpDetail"/)
 assert.equal(calls,0)
 await click(trigger)
 assert.equal(win.scrollY,0)
 assert.doesNotMatch(html,/cmpCards|cmpComparison/)
 assert.match(html,/학기별 표/)
 assert.match(html,/aria-pressed="true">취업 집중형/)
 await click(target('detail',2))
 assert.match(html,/aria-pressed="true">균형형/)
 await click(target('compare'))
 assert.match(html,/cmpCards/)
 assert.equal(win.scrollY,620)
 assert.equal(focus,'detail1')
 assert.equal(calls,2)
})
