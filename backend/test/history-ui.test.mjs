import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
import {test} from 'node:test'
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const source=read('../ui12/history.js')
function fixture(){
 const p={tracks:['A','B'],entries:[]}
 const courses=[
  {id:'G1',name:'교양 과목',cr:3,base:'교필',tracks:[],progress:{key:'done',term:1}},
  {id:'G2',name:'선필 과목',cr:3,base:'선필교',tracks:[],progress:{key:'planned',term:2}},
  {id:'E1',name:'일반선택 과목',cr:3,base:'일선',tracks:[],progress:{key:'done',term:1}}
 ]
 const done=new Map([['G1',{credit:3}],['E1',{credit:3}]])
 const m={audit:{done,current:new Map()},codes:['G1','G2','E1']}
 const model={basis:true,rows:[{id:'general',earned:3,expected:6,target:30,actualRatio:10,projectedRatio:20}],detail12:{checks:[['교양필수',3,3,13],['선택필수교양',0,3,15],['제1트랙 전공기초',0,0,3]]}}
 const ctx={state:{history:[],profile:{}},fmtNum:String,percentText:n=>n+'%',esc:s=>String(s??'').replace(/</g,'&lt;').replace(/"/g,'&quot;'),
  calendarLabel:t=>'학기 '+t,classify:c=>c.base,courseTypes:{'교필':['basic'],'선필교':['dist'],'일교':['lib'],'일선':['free']},
  record12:()=>null,creditPlacement12:()=>({credits:3,owner:null}),table:(headers,rows)=>'<table>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</table>',
  go:(label,route)=>'<button data-action="nav:'+route+'">'+label+'</button>',btn:()=>''}
 const api=runInNewContext(source+'\n;({historySummary130,commonCandidates130,historyScope130,generalHistory23})',ctx)
 return {...api,p,courses,m,model}
}
test('교양은 트랙과 같은 요약 카드 및 과목 표를 사용하며 졸업요건의 수치를 그대로 표시한다',()=>{
 const f=fixture(),before=JSON.stringify(f.model)
 const html=f.generalHistory23(f.p,f.m,'general',f.courses,f.model)
 assert.match(html,/track23-panel history-area130 general/)
 assert.doesNotMatch(html,/<details[^>]*general-history-group[^>]*\bopen\b/)
 assert.match(html,/id="requirement-general"/)
 assert.match(html,/취득 확정.*3<em>학점/)
 assert.match(html,/계획 포함.*6<em>학점/)
 assert.match(html,/목표.*30<em>학점/)
 assert.match(html,/교양학점 충족률.*10% \/ 20%/)
 assert.match(html,/교양필수 3\/13학점/)
 assert.match(html,/선택필수교양 0\/15학점/)
 assert.match(html,/compact-course-name/)
 assert.match(html,/G1/)
 assert.doesNotMatch(html,/제1트랙 전공기초|일반선택 과목/)
 assert.equal(JSON.stringify(f.model),before)
})
test('일반선택은 독립 졸업 목표를 임의 생성하지 않고 인정된 학점만 표시한다',()=>{
 const f=fixture(),html=f.generalHistory23(f.p,f.m,'other',f.courses,f.model)
 assert.match(html,/id="requirement-other"/)
 assert.match(html,/별도 기준 없음/)
 assert.match(html,/일반선택 과목/)
 assert.doesNotMatch(html,/<details[^>]*general-history-group[^>]*\bopen\b/)
 assert.doesNotMatch(html,/교양 과목|class="dual-progress"/)
 const unknown=f.historySummary130({earned:3,expected:6,target:30,unknown:true},'교양')
 assert.match(unknown,/확인 필요/)
 assert.doesNotMatch(unknown,/class="dual-progress"/)
})
test('공통 인정 후보는 실제 두 트랙의 중복 과목만 남기고 비어 있는 탭에서 빠져나온다',()=>{
 const f=fixture(),pool=[
  {id:'A1',tracks:['A'],progress:{key:'done'}},
  {id:'B1',tracks:['B'],progress:{key:'planned'}},
  {id:'AB',tracks:['A','B'],progress:{key:'planned'}}
 ]
 assert.equal(f.commonCandidates130(f.p,pool).map(c=>c.id).join(','),'AB')
 assert.equal(f.commonCandidates130({tracks:['A','']},pool).length,0)
 assert.equal(f.commonCandidates130({tracks:['A','A']},pool).length,0)
 assert.equal(f.commonCandidates130(f.p,pool.slice(0,2)).length,0)
 assert.equal(f.historyScope130('common',[]),'all')
 assert.equal(f.historyScope130('common',[pool[2]]),'common')
 assert.match(source,/scopes\.filter\(\(\[k\]\)=>k!=='common'\|\|shared\.length\)/)
})
test('운영 번들은 공개 로고를 보존하고 마법사의 실제 패널을 숨김 없이 전환·취소한다',async()=>{
 const {files}=JSON.parse(read('../dist/portal-web.json'))
 const core=files['src/core.js'],home=files['src/home.js'],motion=read('../ui12/motion.js')
 const logo=JSON.parse(core.match(/const hexaBrand130=(.+);/)[1])
 assert.equal(logo,read('../home/logo.svg').trim().replace('<svg ','<svg class="hexa-logo130" aria-hidden="true" focusable="false" '))
 assert.match(core,/\$\('brandicon'\)\.innerHTML=hexaBrand130/)
 assert.match(home,/if\(scope\)play\(main\.querySelector\('\.transcript55'\)/)
 assert.ok(home.includes(motion.trim()),'execute the same motion module included in the production bundle')
 const listeners=new Map(),frames=[],animations=[]
 let mediaChange,mutation
 class Element{
  constructor(){this.style={opacity:'1',visibility:'visible',display:'block'};this.hidden=false;this.isConnected=true}
  animate(keyframes,options){
   let reject
   const record={element:this,keyframes,options,cancelled:false}
   const animation={finished:new Promise((resolve,no)=>{record.finish=resolve;reject=no}),cancel(){if(!record.cancelled){record.cancelled=true;reject(Error('cancelled'))}}}
   record.animation=animation;animations.push(record);return animation
  }
  cloneNode(){assert.fail('wizard transitions must not clone a themed panel outside #main')}
 }
 const makeRoot=label=>{
  const root=new Element();root.stage=new Element()
  root.querySelector=selector=>selector==='#prompt89'?{textContent:label}:selector==='.wizard89,.start91'?root.stage:null
  return root
 }
 let root=makeRoot('관심 분야')
 const main=new Element()
 main.querySelector=selector=>selector==='#maker87'?root:null
 main.querySelectorAll=()=>[]
 main.contains=()=>true
 const document={hidden:false,getElementById:id=>id==='main'?main:null,querySelectorAll:()=>[],
  addEventListener(type,fn){if(!listeners.has(type))listeners.set(type,[]);listeners.get(type).push(fn)},
  createElement(){assert.fail('wizard transitions must not create a detached overlay')},
  body:{append(){assert.fail('wizard transitions must not append an overlay to body')}}}
 const reduce={matches:false,addEventListener(type,fn){if(type==='change')mediaChange=fn}}
 const ctx={Element,document,page:'builder',matchMedia:()=>reduce,requestAnimationFrame:fn=>frames.push(fn),
  MutationObserver:class{constructor(fn){mutation=fn}observe(){}},getComputedStyle:el=>el.style}
 runInNewContext(motion,ctx)
 const button=action=>({disabled:false,dataset:{make:action},getBoundingClientRect:()=>({left:0,top:0,width:200,height:60}),
  matches:()=>false,closest(selector){return selector==='button'||selector.includes('#maker87')?this:null}})
 const emit=(type,target,extra={})=>{for(const fn of listeners.get(type)||[])fn({type,target,detail:1,...extra})}
 const render=label=>{root=makeRoot(label);mutation();assert.equal(root.stage.style.opacity,'1');assert.equal(root.stage.hidden,false)}
 const flush=()=>{while(frames.length)frames.shift()()}
 const choose=label=>{emit('click',button('field'));render(label);flush()}
 choose('희망 직무')
 assert.equal(animations.length,1)
 assert.equal(animations[0].element,root.stage,'animate the new live stage')
 const first=animations[0]
 choose('추천 트랙')
 assert.ok(first.cancelled,'a new transition cancels its predecessor')
 const second=animations.at(-1)
 await Promise.resolve()
 choose('추천 결과')
 assert.ok(second.cancelled,'settling an old cancellation must not clear the newer transition')
 emit('click',button('field'));render('빠른 분야 선택')
 emit('click',button('role'));render('빠른 직무 선택')
 const latestStage=root.stage
 flush()
 assert.equal(animations.at(-1).element,latestStage,'queued rapid choices animate only the final live panel')
 assert.ok(animations.slice(0,-1).every(record=>record.cancelled),'only the most recent movement remains active')
 emit('scroll',main)
 assert.ok(animations.at(-1).cancelled,'scroll cancels the current movement')
 choose('학기별 설계')
 reduce.matches=true;mediaChange()
 assert.ok(animations.at(-1).cancelled,'enabling reduced motion cancels an active movement')
 const beforeReduced=animations.length
 choose('다른 직무')
 assert.equal(animations.length,beforeReduced,'reduced motion still renders content without animation')
 reduce.matches=false;mediaChange()
 const input={id:'custom89',closest:()=>null}
 emit('keydown',input,{key:'Enter',isComposing:true})
 assert.equal(frames.length,0,'IME confirmation must not enqueue a transition')
 emit('keydown',input,{key:'Enter',isComposing:false});render('직접 입력한 직무');flush()
 assert.equal(animations.length,beforeReduced+1,'Enter in the custom field animates the new live stage')
 emit('click',button('field'));flush()
 assert.equal(animations.length,beforeReduced+1,'an unchanged wizard step does not animate')
 for(const record of animations){
  const styles=Array.isArray(record.keyframes)?record.keyframes:[record.keyframes]
  for(const style of styles)for(const key of ['opacity','visibility','display'])assert.equal(Object.hasOwn(style,key),false,'animation must not hide or fade the live panel')
  assert.deepEqual(record.element.style,{opacity:'1',visibility:'visible',display:'block'})
  assert.equal(record.element.hidden,false)
 }
 emit('scroll',main)
 await Promise.resolve()
})

test('운영 학생 셸도 공통 로고와 이수내역 제목을 보존한다',()=>{
 const shell=read('../ui12/campus-layout.js')
 assert.match(shell,/const mark=typeof hexaBrand130==='string'\?hexaBrand130:/)
 assert.match(shell,/<h2>\$\{mark\} 영역별 달성률<\/h2>/)
 assert.match(shell,/const mark=typeof hexaBrand130==='string'\?hexaBrand130:side\.querySelector/)
 assert.match(shell,/\$s\('\.hexa-title130',h\)\|\|h/)
 assert.match(read('../ui12/campus-layout.css'),/\.history-area130\.general\{border-top-color:/)
})

test('HEXA 학생 셸은 원래 육각형 6축만 표시하고 차트 전환 UI를 제거한다',()=>{
 const shell=read('../ui12/campus-layout.js'),css=read('../ui12/campus-layout.css')
 assert.doesNotMatch(shell,/camp-five|camp-six|camp-shape|data-shape|오각형|Math\.PI\*2\/5/)
 assert.doesNotMatch(css,/camp-five|camp-six|camp-shape/)
 assert.match(shell,/original\.replaceWith\(hex\)/)
 assert.match(shell,/hex\.classList\.add\('camp-hex'\)/)
 assert.match(shell,/육각형 달성률 · 교양필수, 선필교, 제1트랙, 제2트랙, 일선·일교, 비교과 포인트/)
 assert.match(shell,/if\(key\)caption\.append\(key\)/)
 const radar=read('../ui11/views.js')
 assert.match(radar,/const labels=\['교양필수','선필교','제1트랙','제2트랙','일선·일교','비교과 포인트'\]/)
 assert.match(radar,/Math\.sin\(i\*Math\.PI\/3\)/)
})

