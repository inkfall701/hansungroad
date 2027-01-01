import assert from 'node:assert/strict'
import {test} from 'node:test'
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
