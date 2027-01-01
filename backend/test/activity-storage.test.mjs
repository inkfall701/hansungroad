import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {recommendationBrowser170} from '../ui12/recommendation-engine.mjs'
import {
 activityNotificationsBrowser170,normalizeActivityState170,
 updateNotifications170,activityStateBytes170 as bytes
} from '../ui12/activity-notifications.mjs'

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const clone=value=>JSON.parse(JSON.stringify(value))
const now=Date.parse('2027-01-01T12:00:00+09:00')
const requestLimit=256*1024

function account(recordCount=30){
 return {setupDone:true,active:'plan-a',profile:{entry:2027,current:1,name:'가상 학생'},history:[],
  plans:[{id:'plan-a',tracks:['',''],leave:[],entries:[]}],
  outside17:Array.from({length:recordCount},(_,i)=>({name:'진로 프로젝트 '+i,externalId:'HS'+(100+i),done:true,
   notes:Array.from({length:3},()=>'가'.repeat(10))}))}
}

function fullInbox(){
 const conflicts=Array.from({length:60},(_,i)=>({targetId:'HS'+(100+i),title:'활'.repeat(160),body:'일'.repeat(280),triggerKey:'plan:current:'+i}))
 const hub=normalizeActivityState170(updateNotifications170({userId:'student-test',now,conflicts}).hub)
 hub.bookmarks=['HS100'];hub.dismissed=['HS999'];hub.tagPreferences={'웹개발':-.25}
 return hub
}

// Execute the real account save queue and the real activity adapter. Hold page
// startup and timers so a normal notes save is the only producer of requests.
function storageFixture(state,{withActivityCenter=true}={}){
 const requests=[],timers=new Map(),listeners={},nodes={
  'campus-status':{textContent:''},'campus-error':{textContent:''},
  campusData:{textContent:JSON.stringify({account:'student-test',rev:7,body:clone(state),items:[],tracks:[],rules:{}}),remove(){}}
 }
 let timerId=0,revision=7
 const document={readyState:'loading',hidden:false,getElementById:id=>nodes[id]||null,
  addEventListener:(name,fn)=>(listeners[name]??=[]).push(fn),querySelectorAll:()=>[],querySelector:()=>null,
  dispatchEvent:()=>true,body:{replaceChildren(){}}}
 const context={state,document,window:{addEventListener(){}},location:{search:'',replace(){},reload(){}},
  dataset:{trackNames:{},trackRules:{},courses:[],demoRules:{}},PROGRAM_BY_ID:{},
  esc:String,render(){},queueMicrotask(){},setInterval(){},
  setTimeout:fn=>{timers.set(++timerId,fn);return timerId},clearTimeout:id=>timers.delete(id),
  fetch:async(url,options)=>{
   const body=JSON.parse(options.body),length=Buffer.byteLength(options.body,'utf8')
   requests.push({url,options,body,bytes:length})
   if(length>requestLimit)return {ok:false,status:413,json:async()=>({error:'Request too large'})}
   return {ok:true,status:200,json:async()=>({rev:++revision})}
  }}
 vm.createContext(context)
 vm.runInContext(read('../campus-sync.js')+';globalThis.store=campusStore;',context)
 if(withActivityCenter)vm.runInContext(recommendationBrowser170()+'\n'+activityNotificationsBrowser170()+'\n'+read('../ui12/activity-center.js'),context)
 return {store:context.store,context,requests,nodes,state}
}

test('normal notes save fits a large existing inbox before the actual 256 KiB account POST',async()=>{
 const state=account(),hub=fullInbox()
 assert.ok(bytes(hub)>=90*1024&&bytes(hub)<=110*1024,'exercise a realistic near-cap inbox')
 state.activityCenter170=hub
 const f=storageFixture(state),academic=clone({profile:state.profile,history:state.history,plans:state.plans})
 for(const record of state.outside17)record.notes=Array.from({length:3},()=>'가'.repeat(600))
 const notes=clone(state.outside17),ledger=clone(hub.ledger)
 assert.ok(bytes({account:'student-test',rev:7,body:state})>requestLimit,'without the central save hook this notes edit would be rejected')

 f.store.save(state)
 await f.store.flush()
 assert.equal(f.requests.length,1)
 const sent=f.requests[0]
 assert.equal(sent.url,'/session/save')
 assert.equal(sent.options.headers['X-HR-Account'],'student-test')
 assert.equal(sent.body.account,'student-test')
 assert.equal(sent.body.rev,7)
 assert.ok(sent.bytes<requestLimit)
 assert.deepEqual(sent.body.body.outside17,notes,'all 30 records, external IDs and complete notes survive')
 assert.deepEqual(sent.body.body.activityCenter170.ledger,ledger,'discarded inbox cards retain their dedupe history')
 for(const field of ['bookmarks','dismissed','tagPreferences','settings','seen'])assert.deepEqual(sent.body.body.activityCenter170[field],clone(hub[field]))
 assert.deepEqual({profile:sent.body.body.profile,history:sent.body.body.history,plans:sent.body.body.plans},academic)
 assert.ok(sent.body.body.activityCenter170.notifications.length<hub.notifications.length)
 assert.deepEqual(JSON.parse(f.store.load()),sent.body.body)
 assert.equal(f.nodes['campus-status'].textContent,'저장됨')
 assert.equal(f.nodes['campus-error'].textContent,'')
 f.store.save(state)
 await f.store.flush()
 assert.equal(f.requests.length,1,'the fitted state does not introduce repeated writes')
})

test('legacy accounts without an activity hub keep the same save, revision and reset behavior',async()=>{
 for(const withActivityCenter of [true,false]){
  const state=account(1),f=storageFixture(state,{withActivityCenter})
  state.outside17[0].notes=['직접 한 일','결과','다음 목표']
  const expected=clone(state)
  f.store.save(state)
  await f.store.flush()
  assert.equal(f.requests.length,1)
  assert.deepEqual(f.requests[0].body,{account:'student-test',rev:7,body:expected})
  assert.equal(Object.hasOwn(f.requests[0].body.body,'activityCenter170'),false)
  f.store.save(state)
  await f.store.flush()
  assert.equal(f.requests.length,1)
  f.store.save(null)
  await f.store.flush()
  assert.deepEqual(f.requests[1].body,{account:'student-test',rev:8,body:null})
  assert.equal(f.store.load(),'null')
 }
})

test('an exhausted account budget fails before queueing a request and never erases the existing ledger',async()=>{
 const state=account(47);state.activityCenter170=fullInbox()
 const f=storageFixture(state),hub=clone(state.activityCenter170),previous=f.store.load()
 for(const record of state.outside17)record.notes=Array.from({length:3},()=>'가'.repeat(600))
 assert.throws(()=>f.store.save(state),/저장 공간/)
 assert.deepEqual(state.activityCenter170,hub)
 await f.store.flush()
 assert.equal(f.requests.length,0,'failed fitting must not enqueue an oversized account')
 assert.equal(f.store.load(),previous,'the last confirmed server state is unchanged')
})
