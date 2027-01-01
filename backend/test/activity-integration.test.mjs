import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {recommendationBrowser170} from '../ui12/recommendation-engine.mjs'
import {activityNotificationsBrowser170} from '../ui12/activity-notifications.mjs'
import {weeklyBrowser29} from '../ui12/weekly-model.mjs'

const now=Date.parse('2027-01-01T12:00:00+09:00')
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const clean=value=>JSON.parse(JSON.stringify(value))
function program(id='XP100',extra={}){
 return {id,name:'자료구조 프로젝트',category:'전공역량강화',department:'컴퓨터공학부',points:20,tags:['자료구조'],tracks:[],
  start:'2026-12-01T00:00:00+09:00',end:'2027-01-04T18:00:00+09:00',first:'2027-01-07T13:00:00+09:00',last:'2027-01-07T14:00:00+09:00',
  status:'OPEN',listed:true,url:'https://hsportal.hansung.ac.kr/ko/program/all/view/'+id.slice(2),...extra}
}
function fixture({programs=[program()],outside=[],history=[],entries=[],pointRow={id:'points',target:800,earned:800},flush}={}){
 const state={active:'plan-a',setupDone:true,profile:{entry:2025,current:4.5,studyTerm:4,goal:''},history,
  plans:[{id:'plan-a',name:'첫 계획',tracks:['웹공학','기업경영'],aim:'웹 개발',entries,leave:[],external17:[]},
   {id:'plan-b',name:'다른 계획',tracks:['디자인',''],aim:'디자인',entries:[],leave:[],external17:[]}]}
 const listeners={},queued=[],timers=[],writes=[],delivered=[],toasts=[],schedules={}
 let permissionRequests=0
 const plan=()=>state.plans.find(p=>p.id===state.active)
 const status=e=>state.history.find(r=>r.code===e.code&&r.term===e.term)?.status||'planned'
 const doc={readyState:'loading',hidden:false,
  addEventListener:(k,fn)=>(listeners[k]??=[]).push(fn),
  dispatchEvent:e=>{for(const fn of listeners[e.type]||[])fn(e);return true},
  querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>null}
 const openCourse58=()=>{}
 openCourse58.activityContext170=()=>schedules[state.active]||{classes:[],events:[],ready:true,failed:false}
 openCourse58.loadActivityContext170=()=>Promise.resolve()
 const context={state,plan,status,document:doc,catalog:{DSA:{id:'DSA',name:'자료구조',cr:3,tracks:['웹공학']},
  [programs[0]?.id]:{cr:0,name:programs[0]?.name}},PROGRAMS:programs,NOTICE_ROWS:programs,
  openCourse58,requirementModel:()=>({rows:[pointRow]}),
  campusStore:{data:{account:'student-test',trial:false},flush:flush||(()=>Promise.resolve())},
  careerFeed69:{feed17:()=>({rows:outside}),url17:()=>true,outsideRows17:p=>[...(state.outside17||[]),...(p.external17||[]).filter(x=>
   !(state.outside17||[]).some(r=>r.externalId===x.id)).map(x=>({externalId:x.id,name:x.name,done:false}))]},
  esc:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),
  Event:class {constructor(type){this.type=type}},queueMicrotask:fn=>queued.push(fn),setInterval:fn=>timers.push(fn),setTimeout:fn=>queued.push(fn),
  persist:()=>{writes.push(clean(state));return true},save:()=>true,render(){},toast:s=>toasts.push(s),navigate(){},
  ActivityNotificationUI170:{deliver:n=>delivered.push(...n),openSettings(){}},
  Notification:{permission:'default',requestPermission:()=>{permissionRequests++;throw Error('Background permission request')}}}
 vm.createContext(context)
 vm.runInContext('Date.now=()=>'+now+';\n'+recommendationBrowser170()+'\n'+activityNotificationsBrowser170()+'\n'+read('../ui12/activity-center.js'),context)
 const drain=()=>{let n=0;while(queued.length){if(++n>20)throw Error('Activity refresh did not settle');queued.shift()()}}
 const click=(action,id)=>{
  const button={dataset:{activity170:action,id}},target={closest:selector=>selector==='[data-activity170]'?button:null}
  for(const fn of listeners.click||[])fn({target})
 }
 return {context,state,center:context.ActivityCenter170,schedules,writes,delivered,toasts,drain,click,
  permissionRequests:()=>permissionRequests,boot:()=>{doc.dispatchEvent({type:'DOMContentLoaded'});drain()}}
}

test('background bootstrap bridges account storage and settles without permission prompts or duplicate writes',async()=>{
 const f=fixture();f.state.programFavorites=['XP100']
 f.boot()
 assert.equal(f.permissionRequests(),0)
 const notices=f.state.activityCenter170.notifications
 assert.equal(notices.filter(n=>n.type==='deadline').length,1)
 assert.equal(JSON.parse(notices[0].dedupeKey)[0],'student-test')
 const count=f.writes.length
 f.center.refresh();f.drain();f.center.refresh();f.drain()
 assert.equal(f.writes.length,count,'stable background refresh must not keep saving unchanged state')
 assert.equal(f.state.activityCenter170.notifications.filter(n=>n.type==='deadline').length,1)
 await Promise.resolve()
 assert.equal(f.permissionRequests(),0)
})

test('notification delivery waits for successful server persistence',async()=>{
 let finish
 const saved=new Promise(resolve=>finish=resolve),f=fixture({flush:()=>saved})
 f.state.programFavorites=['XP100'];f.boot()
 assert.equal(f.delivered.length,0)
 finish();await Promise.resolve();await Promise.resolve()
 assert.equal(f.delivered.filter(n=>n.type==='deadline').length,1)
 assert.equal(f.permissionRequests(),0)
})

test('completed school and external bookmarks remain excluded from recommendation and deadline generation',()=>{
 const x={id:'HS100',name:'완료한 교외 프로젝트',org:'학교',end:'2027-01-04',tags:['자료구조'],url:'https://career.hansung.ac.kr/ko/recruitment/activity/program/view/100'}
 const f=fixture({outside:[x],history:[{code:'XP100',term:4,status:'done'}]})
 f.state.programFavorites=['XP100'];f.state.outside17=[{name:x.name,externalId:x.id,done:true}]
 f.state.activityCenter170=f.center.getHub();f.state.activityCenter170.bookmarks=['HS100']
 f.boot()
 assert.equal(f.center.snapshot(now).recommendations.length,0)
 assert.equal(f.state.activityCenter170.notifications.filter(n=>n.type==='deadline').length,0)
})

test('legacy school favorite removal also disables the new bookmark state',()=>{
 const f=fixture()
 f.click('bookmark','XP100');f.drain()
 assert.ok(f.state.programFavorites.includes('XP100'))
 assert.ok(f.center.snapshot(now).bookmarkedIds.includes('XP100'))
 // The existing programfav action writes this existing field directly.
 f.state.programFavorites=[]
 f.center.refresh();f.drain()
 assert.equal(f.center.snapshot(now).bookmarkedIds.includes('XP100'),false)
})

test('legacy named external participation receives a deadline only when the notice match is unique',()=>{
 const row={id:'HS100',name:'자료구조 교외 스터디',end:'2027-01-04',tags:['자료구조'],url:'https://career.hansung.ac.kr/ko/recruitment/activity/program/view/100'}
 const f=fixture({outside:[row]})
 f.state.outside17=[{name:'자료구조 교외 스터디',done:false}];f.boot()
 assert.ok(f.center.snapshot(now).participatingIds.includes('HS100'))
 assert.equal(f.state.activityCenter170.notifications.filter(n=>n.type==='deadline'&&n.targetId==='HS100').length,1)
 const ambiguous=fixture({outside:[row,{...row,id:'HS101'}]})
 ambiguous.state.outside17=[{name:row.name,done:false}];ambiguous.boot()
 assert.equal(ambiguous.state.activityCenter170.notifications.filter(n=>n.type==='deadline').length,0)
})

test('interest dismissal immediately excludes item and updates similar tag preferences without touching academic records',()=>{
 const f=fixture(),academic=clean({history:f.state.history,plans:f.state.plans})
 assert.equal(f.center.snapshot(now).recommendations.length,1)
 f.click('dismiss','XP100');f.drain()
 assert.equal(f.center.snapshot(now).recommendations.length,0)
 assert.ok(f.state.activityCenter170.dismissed.includes('XP100'))
 assert.ok(f.state.activityCenter170.tagPreferences['자료구조']<0)
 assert.deepEqual(clean({history:f.state.history,plans:f.state.plans}),academic)
 assert.equal(f.permissionRequests(),0)
})

test('F attempts are not reintroduced through copied roadmap entries and unknown points do not invent reminders',()=>{
 const f=fixture({history:[{code:'DSA',term:4,status:'done',grade:'F'}],entries:[{id:'e1',code:'DSA',term:4}],
  pointRow:{id:'points',target:800,earned:0,unknown:true}})
 const s=f.center.snapshot(now)
 assert.equal(s.context.courses.length,0)
 assert.equal(s.context.missingPoints,null)
 f.boot()
 assert.equal(f.state.activityCenter170.notifications.some(n=>n.type==='reminder'),false)
})

test('seasonal study term retains its school year and future completion remains pending',()=>{
 const f=fixture({history:[{code:'DSA',term:5,status:'done',grade:'A'}],entries:[{id:'future-course',code:'DSA',term:5}]})
 f.state.profile.studyTerm=4.5
 let s=f.center.snapshot(now)
 assert.equal(s.context.grade,2,'second-year winter must remain second year')
 assert.equal(s.context.courses.length,0,'future completion is not acquired evidence yet')
 f.state.profile.current=5;f.state.profile.studyTerm=5
 s=f.center.snapshot(now)
 assert.equal(s.context.grade,3)
 assert.equal(s.context.courses[0].id,'DSA')
})

test('open-session feed refresh adds actionable notices and preserves a failed source',async()=>{
 const f=fixture(),ctx=f.context,newSchool=program('XP101',{name:'새 자료구조 활동'}),oldExternal={rows:[{id:'HS100',name:'기존 활동'}]}
 ctx.PROGRAM_BY_ID=Object.fromEntries(ctx.PROGRAMS.map(p=>[p.id,p]));ctx.NOTICE_META={};ctx.C=[]
 ctx.campusStore.data.items=[];ctx.campusStore.data.externalFeed=oldExternal
 ctx.campusStore.real=new Map();ctx.AbortSignal=AbortSignal
 let fetches=0
 ctx.fetch=async url=>{
  fetches++
  if(url.includes('external-activities'))throw Error('Temporary source failure')
  return {ok:true,json:async()=>({stale:false,syncedAt:'2027-01-01T03:16:00Z',programs:[newSchool]})}
 }
 f.boot()
 vm.runInContext('Date.now=()=>'+(now+16*60000),ctx)
 ctx.document.dispatchEvent({type:'visibilitychange'})
 await new Promise(resolve=>setImmediate(resolve));f.drain()
 assert.equal(fetches,2)
 assert.ok(ctx.PROGRAM_BY_ID.XP101)
 assert.ok(ctx.catalog.XP101)
 assert.ok(ctx.campusStore.real.has('XP101'),'new notice can be added through the existing program action')
 assert.equal(ctx.PROGRAM_BY_ID.XP100.listed,false,'withdrawn notices stop being recommended')
 assert.equal(ctx.campusStore.data.externalFeed,oldExternal,'failed source keeps its last good feed')
 assert.equal(f.center.snapshot(now).recommendations[0].item.id,'XP101')
 ctx.document.dispatchEvent({type:'visibilitychange'})
 await new Promise(resolve=>setImmediate(resolve));f.drain()
 assert.equal(fetches,2,'foreground events respect the refresh interval')
})

test('selected plan schedule context controls conflict results without mutating stored rows',()=>{
 const f=fixture(),row={id:'DSA',title:'자료구조',kind:'class',day:3,start:780,end:840,from:'2027-01-01',to:'2027-01-31'}
 f.schedules['plan-a']={classes:[row],events:[],ready:true,failed:false}
 f.schedules['plan-b']={classes:[],events:[],ready:true,failed:false}
 const before=clean(f.state)
 assert.equal(f.center.snapshot(now).recommendations[0].conflict.minutes,60)
 assert.deepEqual(clean(f.state),before)
 f.state.active='plan-b'
 assert.equal(f.center.snapshot(now).recommendations[0].conflict,null)
 assert.match(f.center.section(),/시간표를 등록하면 공강 맞춤 추천이 정확해져요/)
})

test('weekly provider exposes only the selected plan and strips external prefix while preserving personal conflicts',()=>{
 const a={id:'plan-a',tracks:['웹공학',''],entries:[{code:'DSA',term:4.5}],leave:[]},b={...a,id:'plan-b'}
 const event=(planId,id,programId)=>({id,planId,programId,kind:programId?'교외활동':'개인 일정',title:id,date:'2027-01-07',start:'13:00',end:'14:00',note:''})
 const state={active:a.id,setupDone:true,profile:{current:4.5},history:[],plans:[a,b],weekly29:{classes:[{
  planId:a.id,year:2026,term:'WINTER',code:'DSA',section:'',mode:'',raw:'목 13:00~14:00',source:'manual',from:'2027-01-01',to:'2027-01-31'}],
  events:[event(a.id,'outside-a','ext.HS100'),event(a.id,'personal-a',''),event(b.id,'outside-b','ext.HS101')]}}
 const listeners={},context={state,plan:()=>state.plans.find(p=>p.id===state.active),catalog:{DSA:{cr:3,name:'자료구조'}},
  ALL_TERMS:[4.5],status:()=> 'planned',sourceAttempts:()=>[],year12:()=>2026,term12:()=> 'WINTER',workspaceViews:{},
  NOTICE_ROWS:[],location:{protocol:'file:'},page:'home',document:{hidden:false,addEventListener:(k,fn)=>(listeners[k]??=[]).push(fn)},render(){}}
 vm.createContext(context)
 vm.runInContext('Date.now=()=>'+now+';\n'+weeklyBrowser29()+'\n'+read('../ui12/weekly.js')+'\nglobalThis.provider=openCourse58;',context)
 const first=clean(context.provider.activityContext170())
 assert.equal(first.classes.length,1)
 assert.equal(first.classes[0].day,3)
 assert.equal(first.classes[0].start,780)
 assert.deepEqual(first.events.map(e=>e.activityId),['HS100',''])
 state.active=b.id
 const second=clean(context.provider.activityContext170())
 assert.equal(second.classes.length,0)
 assert.deepEqual(second.events.map(e=>e.activityId),['HS101'])
})
