import {test} from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {createPortal} from '../portal.mjs'
import {validState} from '../spaces.mjs'
import {builderEngine87} from '../ui12/builder-engine.mjs'

test('학업 관리에서 새 계획을 직접 만들고 AI 추천을 편집해도 원본과 이력은 보존된다',async t=>{
 process.env.DATABASE_URL='postgresql://localhost:5432/hsu_draft_test'
 const app=await createPortal()
 await app.listen(0,'127.0.0.1')
 t.after(()=>app.close())
 const url=await app.getUrl()
 const html=await (await fetch(url+'/demo?view=builder')).text()
 const textContent=html.match(/id="campusData">([^<]+)<\/script>/)[1]
 const quiet=()=>{},fields={menubtn:{addEventListener:quiet},campusData:{textContent,remove:quiet}}
 const ctx={document:{addEventListener:quiet,getElementById:id=>fields[id]||null,
  querySelector:()=>null,querySelectorAll:()=>[],documentElement:{classList:{toggle:quiet}},body:{classList:{toggle:quiet}}},
  window:{matchMedia:()=>({}),addEventListener:quiet},matchMedia:()=>({matches:true}),location:{protocol:'file:',search:'?view=builder'},
  localStorage:{getItem:()=>null},sessionStorage:{getItem:()=>null},URLSearchParams,Intl,structuredClone,console,
  setInterval:quiet,AbortController,setTimeout:f=>{f()},clearTimeout:quiet,requestAnimationFrame:f=>f()}
 const run=source=>runInNewContext(source,ctx)
 for(const [,src] of html.matchAll(/<script src="([^"]+\.js)"/g)){
  if(src.includes('demo.js')||src.includes('academic-ui.js'))break
  let js=await (await fetch(new URL(src,url))).text()
  if(src.endsWith('workspace.js'))js=js.replace('migrateStability();render();','migrateStability();render=()=>{};')
  if(src.endsWith('home.js')){
   const start=js.indexOf(';(()=>{\nconst family69=')
   assert.ok(start>0)
   js=js.slice(start,js.indexOf('// Weekly schedule stays',start))
    .replace('workspaceViews.builder=render87','globalThis.editor=()=>view;globalThis.actions={generate87,store87,add87,remove87};workspaceViews.builder=render87')
  }
  runInNewContext(js,ctx,{filename:src})
  if(src.endsWith('home.js'))break
 }
 const state=run('state'),snapshot=JSON.stringify(state)
 run("careerFeed69={ranked17:()=>[],outsideRows17:()=>[]}")
 const markup=run("page='builder'; workspaceViews.builder()")
 assert.match(markup,/직접 만들기/)
 assert.match(markup,/AI 추천으로 만들기/)
 assert.ok(run("NAV.some(([id])=>id==='builder')"))
 const v=ctx.editor(),actions=ctx.actions
 assert.ok(v.list.length)
 const first=v.list.find(x=>!v.engine.reason(run('catalog')[x.code],x.term,v.rows,v.s))
 assert.ok(first)
 fields.maker87={isConnected:true,querySelector:()=>({}),setAttribute:quiet,removeAttribute:quiet}
 fields.note87={scrollIntoView:quiet}
 actions.add87(v,first)
 assert.equal(v.rows.length,1)
 assert.ok(v.engine.reason(run('catalog')[first.code],first.term,v.rows,v.s))
 const manual=v.engine.planOf(v.rows,v.s)
 assert.ok(validState({...state,plans:[...state.plans,manual],active:manual.id}))
 assert.equal(manual.public,false)
 assert.equal(manual.origin87,'manual')
 for(const x of state.plans[0].entries){
  if(state.history.some(h=>h.code===x.code&&h.term===x.term&&['done','doing'].includes(h.status)))
   assert.ok(manual.entries.some(y=>y.id===x.id&&y!==x))
 }
 assert.notEqual(manual.id,state.active)
 assert.ok(manual.entries.some(x=>x.code===first.code&&x.term===first.term))
 v.mode='ai'
 v.s.goal='백엔드 개발자';v.s.area='backend'
 await actions.generate87(v)
 assert.ok(v.rows.some(x=>x.auto),v.notice)
 assert.equal(v.rows[0].code,first.code)
 const auto=v.rows.filter(x=>x.auto)
 const keys=v.rows.map(x=>run('record12')(x.code).equivalenceGroup||x.code)
 assert.equal(new Set(keys).size,keys.length)
 for(const x of auto){
   assert.doesNotMatch(x.name,/IPP|인턴십|현장실습/)
  assert.ok(x.term>=v.s.start&&Number.isInteger(x.term))
  assert.ok(v.engine.load(x.term,v.rows).credits<=v.s.cap)
  assert.ok(!state.history.some(h=>h.code===x.code&&['done','doing'].includes(h.status)))
  assert.ok(run('record12')(x.code).offeredTerms.includes(run('term12')(x.term)))
 }
 v.s.area='marketing';v.s.goal='브랜드 마케터'
 await actions.generate87(v)
 assert.notDeepEqual(auto.map(x=>x.code),v.rows.filter(x=>x.auto).map(x=>x.code))
 assert.equal(v.rows[0].code,first.code)
 const before=v.rows.length
 actions.remove87(v,1)
 assert.equal(v.rows.length,before-1)
 assert.equal(JSON.stringify(state),snapshot)
 run('navigate=id=>page=id;toast=()=>{}')
 await actions.store87(v)
 assert.equal(state.plans.length,2)
 assert.equal(state.active,state.plans[1].id)
 assert.equal(state.plans[1].origin87,'ai')
 assert.equal(state.representative,JSON.parse(snapshot).representative)
 assert.equal(JSON.stringify(state.plans[0]),JSON.stringify(JSON.parse(snapshot).plans[0]))
 assert.equal(JSON.stringify(state.history),JSON.stringify(JSON.parse(snapshot).history))
 assert.ok(validState(state))
 assert.equal(JSON.parse(run('campusStore.load()')).plans[1].name,v.s.name)
 const fresh=run(`state.history=[];state.profile.current=state.profile.studyTerm=1;state.profile.tracksPending=true;
   state.profile.track1=state.profile.track2='';trackRules['']={credits:null,required:[]};
   plan().entries=[];plan().tracks=['',''];state.timelineBase=state.profile.entry=2026;
   page='builder';workspaceViews.builder()`)
 assert.match(fresh,/트랙 선택 전/)
 const d=ctx.editor()
 d.s.area='design';d.s.goal='디자이너'
 const picks=await d.engine.recommend([],d.s,async()=>{})
 assert.ok(picks.length>0)
 assert.ok(picks.every(x=>!x.track))
 assert.equal(d.engine.planOf(picks,d.s).tracks.join(''),'')
 assert.ok(picks.every(x=>x.term<=8))
})

test('계절학기 과목 수와 학점, 중복 인정, 휴학, 선수 과목을 직접·추천에서 함께 검증한다',async()=>{
 const catalog=Object.fromEntries(['A','B','C','D','E','F'].map(id=>[id,{id,name:id,cr:2}]))
 const history=[{term:1,code:'A',status:'done'}]
 const env={catalog,history,source:{tracks:['',''],leave:[3]},entry:(code,term)=>({code,term}),current:2,
  makeId:()=>String(Math.random()),slots:()=>[2,2.5,4],grade:(_,t)=>t,check:c=>c.id==='C'?'선수 과목':'',
  limit:t=>t===4?4:6,identity:k=>k==='B'?'A':k,offering:()=>({category:'교필',track:''}),
  areaScore:()=>1,skill:()=>'',base:{tracks:[],basic:0,dist:0},rules:{minBasic:12},credit:x=>catalog[x.code].cr,
  coursePool:()=>Object.values(catalog),matchGoal:()=>({key:'design',title:'디자인'})}
 const e=builderEngine87(env),settings={name:'학기 설계',goal:'',cap:15,start:2}
 assert.match(e.reason(catalog.B,2,[],settings),/이미/)
 assert.match(e.reason(catalog.C,2,[],settings),/선수/)
 assert.match(e.reason(catalog.D,3,[],settings),/개설/)
 const rows=[{code:'D',term:2.5},{code:'E',term:2.5}]
 assert.match(e.reason(catalog.F,2.5,rows,settings),/두 과목/)
 const result=await e.recommend([],settings,async()=>{})
 assert.ok(result.every(x=>!['A','B','C'].includes(x.code)&&[2,4].includes(x.term)))
 assert.ok(result.length>0&&e.load(4,result).credits<=4)
})
