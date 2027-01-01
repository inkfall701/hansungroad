import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url),'utf8'))
const road=files['src/road-ui.js'],core=files['src/core.js'],home=files['src/home.js']
test('일괄 추가는 학기별 후보를 재사용하고 검색과 페이지 이동 시 선택을 유지한다',()=>{
 const C=Array.from({length:3593},(_,i)=>({id:'X'+i,name:'과목'+i,base:'전필',tracks:['웹공학'],cr:3}))
 const p={tracks:['웹공학'],entries:[]},catalog=Object.fromEntries(C.map(c=>[c.id,c]))
 const queue=[],listeners={},controls={},commit={},prev={},next={},messages=[]
 let calls=0,html=''
 const ctx={C,catalog,roadGroup:(c,p)=>c.tracks.includes(p.tracks[0])?'track1':'other',PROGRAM_BY_ID:{},plan:()=>p,ALL_TERMS:[4,5],state:{history:[],profile:{current:4}},
  trackRules:{웹공학:{required:['X3333']}},basisAvailable:()=>true,planBlocked:()=>false,addResults:()=>{},esc:x=>x,
  btn:()=>'',calendarLabel:String,termName:String,status:()=>'',clone:structuredClone,rules12:()=>({}),termLimitHEXA:()=>6,
  item:(code,term)=>({code,term,id:code}),rememberRoadEdit(){},render(){},save:t=>messages.push(t),toast:t=>messages.push(t),closeModal(){},
  audit:q=>{const e=q.entries.at(-1);return {pending:[],issues:e?.term===5&&e.code==='X3333'?[{id:e.id,type:'limit',text:'한도 초과'}]:[]}},
  showModal:(_,content)=>{html=content;for(const id of ['addresults','addsearch','addtarget','addgroup100','selected100','batch-total39','batch-term39','batchcount','page39'])
   controls[id]={focus(){},setAttribute(){},removeAttribute(){},value:id==='addtarget'?'4':''}},
  $:id=>controls[id],document:{addEventListener:(type,fn)=>listeners[type]=fn,querySelector:s=>s.includes('batchcommit')?commit:s.includes('-1')?prev:next},
  requestAnimationFrame:fn=>queue.push(fn),setTimeout:fn=>fn()}
 Object.assign(ctx,{record12:id=>({kind:'COURSE',code:id,catalogYear:2026,offeredTerms:['SPRING','FALL']}),
  studyAt:(_p,t)=>t,yearOf:t=>Math.ceil(t/2),term12:t=>t===4?'FALL':'SPRING',year12:t=>t===4?2026:2027})
 const issue=road.split('\n').find(line=>line.startsWith('function editIssue('))
 runInNewContext(files['src/course-ui.js'],ctx)
 const selected=()=>runInNewContext('picker39.selected.size',ctx)
 ctx.draft=()=>({rows:[],s:{},calendar:t=>ctx.termCatalog39(t),engine:{
  available:[4,5],blank:p,load:(t,rows)=>({credits:rows.length*3,count:rows.length}),planOf:()=>p,
  reason:()=>'',choices:t=>{calls++;return C.map(c=>({code:c.id,track:'웹공학',category:'전필',cr:3,level:2,name:c.name,term:t}))}
 }})
 runInNewContext(issue+'\n'+road.slice(road.indexOf('function batchDuplicate('),road.indexOf('function road31Action('))+'\ncourseDraft100=draft',ctx)
 ctx.batchModal(4,'track1')
 assert.match(html,/웹공학" selected/)
 assert.match(html,/교필 · 교양필수/)
 assert.match(html,/일선 · 일반선택/)
 assert.equal(calls,0)
 const flush=()=>{while(queue.length)queue.shift()()}
 flush()
 assert.equal(calls,1)
 assert.equal(controls.addresults.innerHTML.match(/data-batch-code=/g).length,30)
 assert.match(controls.addresults.innerHTML,/2학년 편성/)
 assert.match(controls.addresults.innerHTML,/data-hx-area="track1"/)
 const parts=[{track:'웹공학',level:4,category:'전필'},{track:'빅데이터',level:2,category:'전선'}]
 assert.equal(ctx.placement93(parts,['웹공학','빅데이터'],2).hit.track,'빅데이터')
 assert.equal(ctx.placement93(parts,['웹공학'],2).hit.level,4)
 const change=code=>{listeners.change({target:{checked:true,dataset:{batchCode:code}}});flush()}
 const search=key=>{controls.addsearch.value=key;ctx.addResults()}
 change('X0')
 assert.equal(commit.disabled,false)
 assert.match(controls.selected100.innerHTML,/과목0 선택 취소/)
 assert.doesNotMatch(controls.addresults.innerHTML,/data-batch-code="X0"/)
 listeners.click({target:{closest:()=>({dataset:{page39:'1'}})}})
 flush()
 assert.match(controls.addresults.innerHTML,/data-batch-code="X31"/)
 search('X3421');search(' x3333 ');flush()
 assert.equal(calls,1)
 assert.match(controls.addresults.innerHTML,/X3333.*필수요건/)
 change('X3333')
 assert.match(controls.addresults.innerHTML,/수강 한도/)
 assert.equal(selected(),2)
 controls.addtarget.value='5';ctx.addResults()
 assert.equal(commit.disabled,true)
 flush()
 assert.equal(selected(),1)
 assert.match(controls['batch-term39'].textContent,/2026년 1학기 참고 · 개설 미확정/)
 assert.doesNotMatch(controls.addresults.innerHTML,/X3333|한도 초과/)
 assert.equal(p.entries.length,0)
 assert.equal(calls,2)
 listeners.click({target:{closest:()=>({dataset:{unpick100:'X0'}})}})
 flush()
 assert.equal(commit.disabled,true)
 search('X3578');flush()
 change('X3578')
 ctx.batchCommit()
 assert.deepEqual(p.entries.map(x=>[x.code,x.term,x.assignedTrack]),[['X3578',5,'웹공학']])
 assert.match(messages.at(-1),/되돌리기/)
 search('X3570');delete controls.addresults;flush()
 assert.equal(calls,2)
})

test('로드맵은 교과목 검색과 페이지 계산 전에 네 학기를 구분하고 다른 학기의 선택을 해제한다',()=>{
 const p={tracks:['웹공학','기업경영'],entries:[]}
 const terms=['SPRING','SUMMER','FALL','WINTER']
 const records=new Map()
 function add(id,offered,flags={}){
  records.set(id,{kind:'COURSE',code:id,catalogYear:2026,offeredTerms:offered,credits:3,
   assignments:offered.map(term=>({active:true,scheduled:true,credits:3,term})),...flags})
 }
 for(const term of terms)add(term,[term])
 add('BOTH',['SPRING','FALL'])
 add('ARCHIVED',['SPRING'],{legacy:true})
 add('INACTIVE',['SPRING'],{inactive:true})
 add('NOSECTION',['SPRING'],{assignments:[{term:'SPRING',credits:3,scheduled:false,active:true}]})
 add('OTHER',['SPRING'],{sectionUnits:[[2026,'FALL',['Y070']]]})
 add('DIFFERENT',['SPRING','FALL'],{assignments:[{term:'SPRING',credits:3,scheduled:true,active:true,track:'웹공학'},{term:'FALL',credits:3,scheduled:true,active:true,track:'창업'}]})
 const C=Array.from(records,([id])=>({id,name:'검색 '+id,base:'교필',cr:3,tracks:id==='DIFFERENT'?['웹공학','창업']:[]}))
 const catalog=Object.fromEntries(C.map(c=>[c.id,c])),selected=new Map()
 const env={p,C,catalog,record12:k=>records.get(k),audit:()=>({}),rules12:()=>({}),termLimitHEXA:()=>18,
  year12:t=>t>=5?2027:2026,term12:t=>terms[Math.round((t-3)*2)%4],basisAvailable:()=>false,batchReason:()=>''}
 const section=core.slice(core.indexOf('function offering13('),core.indexOf('function enrollmentKey13('))
 const helper=road.slice(road.indexOf('function termCatalog39('),road.indexOf('const legacyAddResults31'))
 const page=runInNewContext(section+'\nconst pageSize39=30;\n'+helper+'\npage39',env)
 const engine={available:[3,3.5,4,4.5,5],blank:p,planOf:()=>p,reason:()=>'',load:()=>({credits:0,count:0}),
  choices:t=>C.filter(c=>env.offered39(c,p,'all',env.termCatalog39(t))).map(c=>({code:c.id,name:c.name,term:t,category:'교필',cr:3}))}
 const x={v:{engine,rows:[],s:{}},selected,term:null,page:0}
 const codes=(t,q='')=>Array.from(page(x,t,q,'').rows,r=>r.code).sort()
 assert.deepEqual(codes(3),['BOTH','DIFFERENT','SPRING'])
 for(const row of x.visible)if(['SPRING','BOTH'].includes(row.code))selected.set(row.code,row)
 x.page=4
 assert.deepEqual(codes(4),['FALL'])
 assert.deepEqual([...selected.keys()],['BOTH'])
 assert.equal(selected.get('BOTH').term,4)
 assert.deepEqual(codes(4,'spring'),[])
 assert.deepEqual(codes(3.5),['SUMMER'])
 assert.equal(selected.size,0)
 assert.deepEqual(codes(4.5),['WINTER'])
 assert.deepEqual(codes(4.5,'summer'),[])
 assert.deepEqual(codes(5),['BOTH','DIFFERENT','SPRING'])
 add('NEXT',['SPRING'],{catalogYear:2027})
 C.push(catalog.NEXT={id:'NEXT',name:'2027 신설 과목',base:'교필',cr:3,tracks:[]})
 assert.deepEqual(codes(4.5),['WINTER'])
 assert.deepEqual(codes(5),['NEXT'])
})

test('계획 선택은 현재 계획 이름을 표시하고 탭과 대표 계획을 유지한다',()=>{
 const w=files['src/workspace.js']
 const state={active:'one',representative:'one',plans:[{id:'one',name:'첫 로드맵'},{id:'two',name:'비교 <설계>'}]}
 const ctx={state,page:'activity',plan:()=>state.plans.find(p=>p.id===state.active),esc:s=>s.replaceAll('<','&lt;'),save(){},render(){},navigate:id=>ctx.target=id}
 runInNewContext(w.slice(w.indexOf('function planChoice100()'),w.indexOf('const currentLine=')),ctx)
 assert.match(ctx.planChoice100(),/value="one" selected>첫 로드맵 · 대표/)
 assert.match(road,/class="road-context-plan">\$\{planChoice100\(\)\}/)
 assert.match(home,/planChoice100\(\)/)
 assert.match(home,/class="tabs11".*currentLine\(\)/)
 assert.match(files['src/career.js'],/editing\|\|id==='confirm'\)\?currentLine\(\)/)
 const handle=core.slice(core.indexOf("if(id==='planselect')"),core.indexOf("else if(id==='recterm')",core.indexOf("if(id==='planselect')")))
 const choose=runInNewContext("(e=>{const id='planselect';"+handle+"})",ctx)
 choose({target:{value:'two'}})
 assert.equal(state.active,'two')
 assert.equal(state.representative,'one')
 assert.equal(ctx.target,undefined)
 assert.match(ctx.planChoice100(),/value="two" selected>비교 &lt;설계>/)
 choose({target:{value:''}})
 assert.equal(ctx.target,'saved')
 assert.equal(state.active,'two')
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
