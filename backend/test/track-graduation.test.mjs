import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {makeRules,material,describe,tracks} from '../school.mjs'
import {department} from '../curriculum.mjs'
import {directory} from '../track-graduation.mjs'
import {progress,browserProgress} from '../guide.mjs'

const items=material().filter(c=>c.kind==='COURSE').map(describe)
const catalog=new Map(items.map(x=>[x.code,x]))
const done=(code,term=7)=>({code,term,status:'done',grade:'B0'})
const web=['웹공학','모바일소프트웨어']
function sample(pair=web,history=[],month=null,entry=2022){
 const p={id:'A',tracks:pair,entries:[],leave:[],graduationMonth:month}
 const state={profile:{entry,current:8},timelineBase:2023,history,plans:[p],active:p.id}
 const records=history.map(h=>catalog.get(h.code)).filter(Boolean)
 const rules=makeRules(entry)
 return {state,p,records,rules,s:progress(state,records,rules)}
}
test('every track in the current catalog is selectable and has an unambiguous unit',()=>{
 const current=Object.entries(department).filter(([,name])=>name.endsWith('트랙'))
 assert.equal(current.length,53)
 for(const [unit,name] of current){
  const track=name.slice(0,-2)
  assert.ok(tracks.includes(track),name)
  assert.equal(directory[track]?.unit,unit,name)
  const g=sample([track,'미등록']).s.graduation
  assert.equal(g[0].unit,unit)
  assert.ok(g[0].checks.length)
  assert.equal(g[1].unit,null)
 }
 assert.equal(directory['산업공학'].unit,'V074')
 assert.equal(directory['컴퓨터공학부'],null)
})
test('only the selected CS capstone earns required credit, shared review does not double it',()=>{
 const {s}=sample(web,[done('V024008'),done('V024008'),done('V022008')])
 assert.deepEqual(s.req,[3,0])
 for(const g of s.graduation){
  assert.equal(g.checks[0].status,'이수 확인')
  assert.match(g.checks[0].detail,/웹공학/)
  assert.equal(g.checks[1].status,'학부 확인')
  assert.equal(g.capstoneCode,undefined)
 }
 assert.equal(sample(web,[done('V022008')]).s.graduation[0].capstoneCode,'V024008')
 assert.equal(sample(['기업경영','웹공학'],[done('V024008')]).s.graduation[1].checks[0].status,'이수 확인')
})
test('failed, future, planned, current, pending and out-of-term attempts never certify a capstone',()=>{
 for(const change of [{grade:'F'},{term:9},{term:8},{status:'doing'},{status:'pending'},{status:'failed'}]){
  const {s}=sample(web,[{...done('V024008'),...change}])
  assert.equal(s.graduation[0].checks[0].status,'이수 기록 없음')
 }
 const {state,p,rules}=sample()
 p.entries.push({code:'V024008',term:9})
 assert.equal(progress(state,[catalog.get('V024008')],rules).graduation[0].checks[0].status,'이수 기록 없음')
})
test('industry requirement uses graduation date and does not replace an exhibition or named capstone',()=>{
 for(const entry of [2022,2025]){
  const result=month=>sample(web,[done('V020038',8)],month,entry).s.graduation[0].checks
  assert.equal(result(null).at(-1).status,'졸업 시기 확인')
  assert.ok(!result('2027-08').some(x=>x.label==='산학협력 프로젝트'))
  assert.equal(result('2028-02').at(-1).status,'교과 이수 확인')
  assert.equal(result('2028-02')[0].status,'이수 기록 없음')
 }
})
test('switching tracks keeps IT alternatives, mechanical capstones and business evidence distinct',()=>{
 const {s}=sample(['사이버보안','모바일소프트웨어'],[done('V021008'),done('Y040029')])
 assert.equal(s.graduation[0].checks[0].status,'인정 확인')
 assert.match(s.graduation[0].summary,/전국 규모/)
 assert.equal(s.graduation[1].checks[0].status,'이수 확인')
 const mechanical=sample(['기계시스템디자인','AI로봇융합'],[done('V036002'),done('CTE0027')]).s
 assert.deepEqual(mechanical.graduation.map(g=>g.checks.slice(0,2).map(x=>x.status)),[['이수 기록 없음','이수 확인'],['이수 확인','이수 기록 없음']])
 assert.match(sample(['웹공학','기업경영']).s.graduation[1].summary,/TOEIC/)
 assert.equal(sample(['창업','전자'],[done('Y070004',3)]).s.graduation[0].checks.length,7)
})
test('contest entry and awards are distinct and evidence depends on primary vs secondary track',()=>{
 const tracks=['미디어디자인','시각디자인']
 for(const pair of [tracks,[...tracks].reverse()]){
  const {s}=sample(pair)
  assert.match(s.graduation[0].checks[0].label,/출품/)
  assert.match(s.graduation[1].checks[0].label,/포트폴리오/)
  assert.doesNotMatch(s.graduation[1].checks[0].label,/출품/)
 }
 const {s}=sample(['영상·애니메이션디자인','전자'])
 assert.match(s.graduation[0].checks[0].label,/참가/)
 assert.match(s.graduation[1].checks[1].label,/입상/)
})
test('serialized UI calculation matches the server and never reuses a previous record',()=>{
 const client=runInNewContext(browserProgress()+'\nacademic121')
 for(const {state,records,rules,s} of [sample(web,[done('V024008')]),sample(web),sample(['웹공학','기업경영']),sample(['사이버보안','모바일소프트웨어'])]){
  assert.equal(JSON.stringify(client(state,records,rules)),JSON.stringify(s))
 }
})
test('graduation navigation keeps the shortage hint but omits the conflict suffix',()=>{
 const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url)))
 const decision=files['src/decision.js']
 const sidebar=decision.slice(decision.indexOf('sidebarHTML=function(){'),decision.indexOf('navigate=function(id)'))
 const model={m:{audit:{issues:[{}]}},rows:[{missing:true}]}
 const render=runInNewContext(sidebar+'\nsidebarHTML',{
  state:{setupDone:true,stars32:[],recent32:[]},page:'grad',quick32:()=>'',
  nav32:()=>'<button>졸업요건 종합분석</button>',requirementModel:()=>model,missing32:r=>r.missing
 })
 assert.match(render(),/<button>졸업요건 종합분석<\/button>/)
 assert.equal(model.m.audit.issues.length,1)
 model.m.audit.issues=[]
 assert.match(render(),/<button>졸업요건 종합분석 · 부족<\/button>/)
})
test('portal build renders credit denominators, per-track rules and common foundation once',()=>{
 const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url)))
 const {state,s,p,rules}=sample(['빅데이터','모바일소프트웨어'],[done('V022008')])
 const rows=p.tracks.map((track,i)=>({track,id:'track'+(i+1),required:[],target:39,unit:'학점',label:track}))
 const m={doneCodes:[],codes:[],audit:{done:new Map(),accepted:new Map()},confirmed121:s}
 const ctx={state,campusStore:{data:{rules:{2022:rules}}},hexaPct:(x,n)=>Math.floor(100*x/n),
  esc:String,fmtNum:String,percentText:String,
  panel:runInNewContext(files['src/workspace.js'].split('\n').find(l=>l.startsWith('const panel='))+'\npanel')}
 const analytics=files['src/analytics.js'],home=files['src/home.js']
 const rulesScript=readFileSync(new URL('../ui12/rules.js',import.meta.url),'utf8')
 runInNewContext(rulesScript+'\n'+analytics.split('\n').find(l=>l.startsWith('function requirementTable('))+'\n'+home.slice(home.indexOf('function graduationPanel('),home.indexOf("document.addEventListener('change'",home.indexOf('function graduationPanel('))),ctx)
 const model=ctx.adjust12({basis:true,p,rows,m})
 assert.equal(model.detail12.checks.filter(([k])=>k.includes('전공기초')).length,1)
 assert.equal(ctx.majorText(rows[0]),'전필 3/15학점')
 assert.equal(ctx.majorText(rows[1]),'전필 0/15학점')
 const html=ctx.requirementTable(model)+ctx.graduationPanel(model)
 assert.match(html,/전필 3\/15학점/)
 assert.match(html,/빅데이터 캡스톤디자인/)
 assert.match(html,/트랙별 졸업심사/)
 assert.match(html,/트랙별 졸업심사<\/h2>.*졸업 예정 시기 <select id="graduationMonth".*<div class="grad-review">/)
 assert.match(html,/<h3><span>제1트랙<\/span> 빅데이터<\/h3>/)
 assert.match(html,/<h3><span>제2트랙<\/span> 모바일소프트웨어<\/h3>/)
 assert.equal(ctx.graduationPanel({graduation:[]}),"")
 assert.doesNotMatch(html,/0\/0개/)
 assert.doesNotMatch(analytics,/필수 \$\{r.doneRequired\}\/\$\{r.required.length\}개/)
})
