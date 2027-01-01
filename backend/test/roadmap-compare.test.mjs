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
