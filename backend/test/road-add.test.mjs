import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url),'utf8'))
const road=files['src/road-ui.js'],core=files['src/core.js'],home=files['src/home.js']
test('과목 추가는 목록 첫 30건만 검증하고, 검색과 페이지 이동 시 결과와 선택을 재사용한다',()=>{
 const C=Array.from({length:3593},(_,i)=>({id:'X'+i,name:'과목'+i,base:'일선',tracks:[],cr:3}))
 const p={tracks:['웹공학'],entries:[]},catalog=Object.fromEntries(C.map(c=>[c.id,c]))
 const auditCalls=[],queue=[],listeners={},controls={},commit={},prev={},next={}
 const ctx={C,catalog,PROGRAM_BY_ID:{},batchScope:'all',batchSelected:new Set(),plan:()=>p,ALL_TERMS:[4,5],state:{history:[],profile:{current:4}},
  trackRules:{웹공학:{required:['X3333']}},basisAvailable:()=>true,planBlocked:()=>false,addResults:()=>{},esc:x=>x,btn:()=>'',termOptions:()=>'',roadUnit:()=>'',classify:()=>'',status:()=>'',clone:structuredClone,
  audit:q=>{const e=q.entries.at(-1);auditCalls.push(e);return {pending:[],issues:e?.term===5&&e.code==='X3333'?[{id:e.id,type:'limit',text:'한도 초과'}]:[]}},
  showModal:()=>{for(const id of ['addresults','addsearch','addtarget','batch-total39','batchcount','page39'])controls[id]={focus(){},setAttribute(){},removeAttribute(){},value:id==='addtarget'?'4':''}},
  $:id=>controls[id],document:{addEventListener:(type,fn)=>listeners[type]=fn,querySelector:s=>s.includes('batchcommit')?commit:s.includes('-1')?prev:next},
  requestAnimationFrame:fn=>queue.push(fn),setTimeout:fn=>fn()}
 const issue=road.split('\n').find(line=>line.startsWith('function editIssue('))
 runInNewContext(issue+'\n'+road.slice(road.indexOf('function batchPool('),road.indexOf('function road31Action(')),ctx)
 ctx.batchModal(4)
 assert.equal(auditCalls.length,0)
 queue.shift()()
 assert.equal(auditCalls.length,31)
 assert.equal(controls.addresults.innerHTML.match(/data-batch-code=/g).length,30)
 assert.match(controls.addresults.innerHTML,/X3333/)
 const change=code=>listeners.change({target:{matches:()=>true,checked:true,dataset:{batchCode:code}}})
 change('X3333')
 assert.equal(commit.disabled,false)
 listeners.click({target:{closest:()=>({dataset:{page39:'1'}})}})
 queue.shift()()
 assert.equal(auditCalls.length,61)
 controls.addsearch.value='X3421';ctx.addResults()
 controls.addsearch.value='X3333';ctx.addResults()
 queue.shift()();queue.shift()()
 assert.equal(auditCalls.length,61)
 assert.match(controls.addresults.innerHTML,/X3333" checked/)
 controls.addtarget.value='5';ctx.addResults()
 assert.equal(commit.disabled,true)
 queue.shift()()
 assert.equal(ctx.batchSelected.size,0)
 assert.match(controls.addresults.innerHTML,/한도 초과/)
 assert.equal(p.entries.length,0)
 controls.addsearch.value='X3578';ctx.addResults()
 delete controls.addresults
 queue.shift()()
 assert.equal(auditCalls.length,63)
 assert.match(road,/reason=batchReason\(c,q,t\)/)
})

test('기존 활동 추가는 실제로 선택할 수 있는 활동이 있을 때만 표시한다',()=>{
 const ui=files['src/program-ui.js']
 const ctx={C:[{id:'course',cr:3},{id:'official',cr:0}],PROGRAM_BY_ID:{official:{}},btn:s=>s,
  state:{profile:{current:4},history:[]},plan:()=>({entries:[],tracks:['A']})}
 runInNewContext(ui.slice(ui.indexOf('function existingActivityButton39()'),ui.indexOf("let status11=")),ctx)
 assert.equal(ctx.existingActivityButton39(),'')
 ctx.C.push({id:'record',cr:0,tracks:['A']})
 assert.equal(ctx.existingActivityButton39(),'기존 활동을 계획에 추가')
 ctx.state.history.push({code:'record',status:'doing'})
 assert.equal(ctx.existingActivityButton39(),'')
})
test('기존 활동을 계획에 추가할 때 일반 교과목과 공고 목록을 제외한다',()=>{
 const els={addsearch:{value:''},addtarget:{value:'4'},addresults:{}}
 const ctx={$:k=>els[k],plan:()=>({tracks:[],entries:[]}),page:'outside',state:{history:[]},
  PROGRAM_BY_ID:{LIVE:{}},classify:c=>c.base,esc:x=>x,btn:()=>'',
  C:[{id:'COURSE',name:'일반 수업',tracks:[],cr:3},{id:'CLUB',name:'기존 활동',tracks:[],cr:0},{id:'LIVE',name:'모집 공고',tracks:[],cr:0}]}
 runInNewContext(core.slice(core.indexOf('function addResults()'),core.indexOf('function addCode('))+'\naddResults()',ctx)
 assert.match(els.addresults.innerHTML,/기존 활동/)
 assert.doesNotMatch(els.addresults.innerHTML,/일반 수업|모집 공고/)
})
test('배치·이동·이수 기록은 선택 가능한 실제 학기를 한 개의 선택창으로 표시한다',()=>{
 const make=()=>({options:[4,4.5,5].map(value=>({value,remove(){this.removed=true}})),dataset:{},closest:()=>null})
 const controls={addtarget:make(),moveterm:make(),hterm:make()}
 const ctx={document:{getElementById:id=>controls[id]},state:{profile:{current:4}},actualBlocked:()=>false,calendarLabel:t=>'학기 '+t}
 runInNewContext(core.slice(core.indexOf('function enhanceTermSelects()'),core.indexOf('// Motion is a presentation'))+'\nenhanceTermSelects()',ctx)
 for(const v of Object.values(controls)){
  assert.equal(v.options[0].textContent,'학기 4')
  assert.ok(!v.hidden)
 }
 assert.equal(controls.hterm.options[1].removed,true)
 assert.equal(controls.moveterm.options[1].textContent,'학기 4.5')
})
test('교외활동은 기록과 공식 인정 링크를 구분하고 전체 모집 필터는 마감을 제외한다',()=>{
 const ui=files['src/program-ui.js']
 assert.match(ui,/\['any','전체'\]/)
 assert.match(ui,/programTab==='catalog'&&status11!=='closed'&&s==='closed'/)
 const ctx={state:{setupDone:true,profile:{current:4},outside17:[{name:'공모전'}, {name:'봉사',done:true,notes:['기록1','기록2','기록3']}]},
  plan:()=>({tracks:[]}),metrics:()=>({doneCodes:[]}),paths35:[],goal32:()=>'',go:()=>'',existingActivityButton39:()=>'',btn:()=>'',EXTERNAL_CATEGORIES:['공인어학시험','봉사활동'],esc:x=>x}
 runInNewContext(ui.slice(ui.indexOf('function recognition13('))+'\n'+home.slice(home.indexOf('const outsideRows17='),home.indexOf('function update17(')),ctx)
 const html=ctx.outside17()
 for(const word of ['공모전','기록3','out17-records','out17-guide','/ko/certificate/language','/ko/certificate/volunteer','data-note17="1"'])assert.ok(html.includes(word),word)
})
