import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
const {files}=JSON.parse(read('dist/portal-web.json'))
const core=files['src/core.js']
test('종합현황 학점 탭 우선 표시와 로드맵 도구 구성',()=>{
 const home=files['src/home.js'],road=files['src/road-ui.js']
 assert.match(home,/section='chart'/)
 assert.ok(home.includes("switcher('area',[['chart','학기별 학점'],['now','이번 학기'],['grad','졸업요건']]"))
 const controls=section(road,'<div class="road-controls">','<details class="road-legend31">')
 assert.doesNotMatch(controls,/roadcurrent|roadbatch|실행 취소|활동 유형|<select/)
 assert.match(controls,/기본.*간편.*되돌리기.*roadundo/)
 assert.doesNotMatch(road+core,/id="filter"|filter==='전체'|id==='filter'/)
 assert.match(road,/const items=arr.filter\(e=>roadGroup/)
 assert.match(road,/id="addtarget"/)
})
test('여러 번 펼쳐도 닫기를 누르면 처음 세 과목이 남는다',()=>{
 const home=files['src/home.js']
 const handler=section(home,"const b=e.target.closest('[data-axis20]",'document.querySelector(selector)?.focus')
 const items=Array.from({length:8},(_,i)=>({c:{id:'C'+i,name:'과목'+i,cr:3},reasons:['추천']}))
 const ctx={page:'road',pickLimit27:3,pickStep27:3,render:()=>{},m:{basis:true},title:'제1트랙',axis20:2,term20:4,
  chart:'',esc:String,hexaArea:()=> 'track1',calendarLabel:()=>'',slots13:()=>[4],picks20:(_,t,n)=>items.slice(0,n),
  document:{querySelector:()=>({focus:()=>{}})}}
 ctx.pendingTrack=false
 runInNewContext(section(home,'const canRecommend119=', 'function trackPrompt119('),ctx)
 const view=section(home,"const heading='<strong>'+esc(title)","// Preserve explicit semester links")
 const draw=runInNewContext('()=>{'+view,ctx)
 const click=runInNewContext('e=>{'+handler+'}',ctx)
 const press=key=>click({target:{closest:()=>({dataset:{[key]:''}})}})
 function check(n){
  const html=draw().suggestions
  assert.equal((html.match(/data-hx-area="track1"/g)||[]).length,n)
  assert.equal(html.includes('data-collapse-picks'),n>3)
  assert.equal(html.includes('data-more-picks27'),n<items.length)
  assert.deepEqual([...html.matchAll(/data-pick20="([^"]+)"/g)].map(m=>m[1]),items.slice(0,n).map(x=>x.c.id))
 }
 check(3)
 press('morePicks27');check(6)
 press('morePicks27');check(8)
 press('collapsePicks');check(3)
 press('morePicks27');check(6)
 press('collapsePicks');check(3)
 items.length=2;check(2)
})
function section(src,start,end){
 const at=src.indexOf(start),until=src.indexOf(end,at+1)
 assert.ok(at>=0&&until>at,start)
 return src.slice(at,until)
}
test('이수내역 검색은 30건만 표시하고 동명 과목의 코드와 검색어를 구분한다',()=>{
 const page=runInNewContext(read('ui12/history-picker.js')+'\nhistoryPage42')
 const rows=Array.from({length:3593},(_,i)=>({name:i%500?'과목 '+i:'자료구조',id:'X'+i}))
 assert.equal(page(rows,'',0).rows.length,30)
 assert.equal(page(rows,'',200).rows.length,23)
 assert.equal(page(rows,'',200).page,119)
 assert.equal(page(rows,'자료 구조',0).total,8)
 assert.equal(page(rows,' x3500 ',0).rows[0].id,'X3500')
 assert.equal(page(rows,'없는 과목',0).total,0)
})
test('이수내역 선택과 저장은 해당 학기의 정확한 과목 코드만 전달한다',()=>{
 const modal=section(core,'function historyModal(i)','function eventAction(')
 const nodes={},el=id=>nodes[id]??={value:'',addEventListener(key,fn){this[key]=fn}}
 const catalog={A:{id:'A',name:'자료구조',tracks:[],cr:3},B:{id:'B',name:'자료구조',tracks:['웹공학'],cr:2},C:{id:'C',name:'자료구조',tracks:['다른전공'],cr:3}}
 const ctx={catalog,C:Object.values(catalog),state:{profile:{current:4},history:[{code:'B',term:2,status:'done'}]},plan:()=>({tracks:['웹공학']}),PROGRAM_BY_ID:{},$:el,
  esc:String,termOptions:()=>'',statusLabel:String,btn:()=>'',showModal:()=>{},historyPage42:runInNewContext(read('ui12/history-picker.js')+'\nhistoryPage42')}
 el('modalroot').querySelector=()=>el('save')
 el('hterm').value='4'
 const open=runInNewContext(modal+'\nhistoryModal',ctx)
 open()
 assert.equal(el('save').disabled,true)
 assert.equal(el('history-choices').innerHTML.match(/type="radio"/g).length,2)
 el('history-choices').change({target:{value:'B'}})
 assert.equal(el('hcode').value,'B')
 assert.match(el('history-picked').textContent,/자료구조 · B · 2학점/)
 assert.equal(el('save').disabled,false)
 el('history-query').value='없음'
 el('history-query').input()
 assert.equal(el('save').disabled,true)
 open(0)
 assert.equal(el('hcode').value,'B')
 assert.equal(el('save').disabled,false)
})
test('메뉴만 이동할 때는 서버에 쓰지 않고 최근 메뉴만 탭별로 유지한다',()=>{
 const state={stars32:[],recent32:['track']},saved=new Map()
 const context={state,campusStore:{data:{account:'test'}},NAV:['track','simtrack','simleave','home'].map(id=>[id]),
  sessionStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},
  captureDraft(){},persistUi(){assert.fail('unexpected save')},render(){},window:{scrollTo(){}},
  $:()=>({classList:{remove(){}},querySelector:()=>null}),simType:'track',simResult:null}
 const nav=section(core,'function navigate(p)','function showModal(')
 const shortcut=section(files['src/decision.js'],'navigate=function(id)','function tasks32(')
 runInNewContext(nav+'\n'+read('ui12/recent.js')+'\nconst visit32=navigate;'+shortcut+
   ';navigate("simleave");navigate("home");navigate("simtrack");navigate("home")',context)
 assert.deepEqual(state.recent32,['track'])
 assert.deepEqual(JSON.parse(saved.get('hsu:recent:test')),['home','simtrack','simleave'])
 const parent=runInNewContext(section(core,'function planMenuParent','function planSnapshot')+'\nplanMenuParent')
 for(const id of ['history','confirm'])assert.equal(parent(id),'track')
})
test('휴학 학기 선택은 허용된 학기만 유지하고 선택지가 없으면 제출을 막는다',()=>{
 const src=section(core,'function enhanceTermSelects()','const originalRender=')
 const option=n=>({value:String(n),remove(){select.options=select.options.filter(i=>i!==this)}})
 const select={dataset:{},value:'5',closest:()=>null,options:[option(4),option(5)]},button={}
 const ctx={document:{getElementById:id=>id==='simterm'?select:null,querySelectorAll:()=>[button]},simTerm:null,futureTerms:()=>[5],calendarLabel:t=>'학기'+t}
 const run=runInNewContext(src.slice(0,src.lastIndexOf('}')+1)+'\nenhanceTermSelects',ctx)
 run()
 assert.equal(ctx.simTerm,5)
 assert.equal(select.options.length,1)
 assert.equal(select.options[0].textContent,'학기5')
 select.dataset={};select.options=[];select.value=''
 run()
 assert.equal(ctx.simTerm,null)
 assert.equal(button.disabled,true)
 assert.match(core,/<select id="pcalsem" required>/)
})
test('분석 요청 중에는 중복 입력을 막고 닫은 창의 응답을 폐기한다',async()=>{
 const src=section(read('campus-ui.js'),'async function analysis(','async function auditPage')
 const trigger={},dialog={open:true},box={append(p){p.parentNode=this;this.p=p}}
 const store={flush:async()=>{},request:async()=>({stats:{}})}
 const analyze=runInNewContext(src+'\nanalysis',{box,store,dialog,el:()=>({setAttribute(){},remove(){this.parentNode=null}})})
 const pending=analyze('추천',{},trigger)
 assert.equal(trigger.disabled,true)
 box.p.parentNode=null
 assert.equal(await pending,undefined)
 assert.equal(trigger.disabled,false)
 assert.ok((await analyze('확인')).stats)
 store.request=async()=>{throw Error('offline')}
 await assert.rejects(analyze('추천',{},trigger),/offline/)
 assert.equal(trigger.disabled,false)
 assert.equal(box.p.parentNode,null)
})
