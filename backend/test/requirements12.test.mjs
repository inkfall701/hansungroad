import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {makeRules} from '../school.mjs'
import {progress} from '../guide.mjs'
const rules=makeRules(2025)
const catalog={},real=new Map(),tracks=['A','B']
const p={id:'main',tracks,entries:[],leave:[]}
const state={timelineBase:2025,profile:{entry:2025,current:4},history:[],plans:[p],active:'main'}
const ctx={catalog,state,campusStore:{real,data:{rules:{2025:rules}}},hexaPct:(x,n)=>Math.min(100,100*x/n)}
runInNewContext(readFileSync(new URL('../ui12/rules.js',import.meta.url),'utf8'),ctx)
function course(base,cr,ts=[],area=''){
 const id='c'+real.size
 catalog[id]={id,base,cr,tracks:ts}
 real.set(id,{code:id,area,credits:cr,tracks:ts,catalogYear:2026,offeredTerms:['FALL'],kind:'COURSE'})
 return id
}
test('2025 cohort and distinct areas, track thresholds and shared course',()=>{
 assert.deepEqual([rules.minTotalCredits,rules.minBasic,rules.distribution,rules.minAreas,rules.trackMin,rules.majorBasic,rules.majorRequired,rules.minPoints],[130,13,15,4,39,3,15,800])
 const keys=[course('교필',13),course('선필교',6,[],'인문'),course('선필교',3,[],'사회'),course('선필교',3,[],'융합'),course('선필교',1,[],'예술'),course('전기',3,['A']),course('전선',12,['A']),course('전기',3,['B']),course('전선',6,['B']),course('전필',3,tracks)]
 const m={doneCodes:keys,codes:keys,audit:{done:new Map(keys.map(k=>[k,{term:4}])),accepted:new Map()}}
 const a=ctx.details12(p,m).now
 assert.deepEqual([a.basic,a.dist,a.areas.size,...a.tracks.map(t=>t.total)],[13,13,4,15,9])
 const rows=['general','track1','track2'].map(id=>({id,actualRatio:100,projectedRatio:100,target:39}))
 keys.push(course('전선',24,['A']),course('선필교',2,[],'예술'))
 ctx.adjust12({m,p,rows,basis:true})
 assert.equal(rows[1].earned,39);assert.equal(rows[1].subMissing,true);assert.equal(rows[1].actualRatio,100);assert.equal(rows[1].status,"부족")
 real.get(keys[4]).area='인문';real.get(keys.at(-1)).area='인문'
 ctx.adjust12({m,p,rows,basis:true})
 assert.equal(rows[0].status,"부족")
})
test('future year never inherits previous autumn confirmation',()=>{
 const id=course('전선',3,['A'])
 assert.equal(ctx.availability12(id,4),'')
 assert.equal(ctx.availability12(id,6),'개설 미확정')
 const input=structuredClone(state);input.plans[0].entries=[{code:id,term:6}]
 assert.equal(progress(input,[real.get(id)],rules).projected,0)
})
test('선택 트랙 외 전공은 일선으로 집계하고 배정 전 공통 과목은 중복 산입하지 않는다',()=>{
 const a=course('전필',3,['창업']),b=course('전선',3,['공공행정'])
 const shared=course('전선',3,tracks),both=course('전필',3,tracks),alias=course('전필',3,['창업'])
 for(const k of [a,b,shared,both,alias]){
  const c=real.get(k)
  c.assignments=c.tracks.map(track=>({track,category:catalog[k].base,active:true,term:'WINTER'}))
 }
 real.get(a).equivalenceGroup=real.get(alias).equivalenceGroup='test-alias'
 const plan={...p,entries:[{code:both,term:4.5,assignedTrack:'B'}]}
 const m={doneCodes:[b],codes:[b,a,shared,both,alias],audit:{done:new Map([[b,{term:4.5,credit:3}]]),accepted:new Map([a,shared,both,alias].map(k=>[k,{term:4.5}]))}}
 const d=ctx.details12(plan,m)
 assert.deepEqual([d.now.free,d.after.free,d.after.tracks[0].total,d.after.tracks[1].total],[3,6,0,3])
 ctx.trackRules={A:{credits:39,required:[]},B:{credits:39,required:[]}}
 const rows=ctx.recordedAllocation12(plan,m)
 assert.deepEqual([...rows[1].codes],[both])
 assert.equal(rows[0].n,0)
 const change=ctx.details12({...plan,tracks:['창업','공공행정']},{...m,codes:[a,b]})
 assert.deepEqual([change.now.free,change.after.free,change.after.tracks[0].required,change.after.tracks[1].total],[0,0,3,3])
})
test('일선·일교는 학번별 참고 목표를 쓰고 개인 목표가 우선하며 판정 자료는 바꾸지 않는다',()=>{
 const home=readFileSync(new URL('../ui11/views.js',import.meta.url),'utf8')
 const source=home.slice(home.indexOf('const labels='),home.indexOf("document.addEventListener('submit',e=>{",home.indexOf('function radar(')))
 const profile={},env={state:{profile},rules12:()=>rules,hasUnknownResults:()=>false}
 const chart=runInNewContext('let roadmapChart20;'+source+'\nroadmapChart20',env)
 const empty={basic:0,dist:0,areas:new Set(),free:0}
 const model={m:{},basis:true,rows:[],detail12:{now:empty,after:{...empty,free:6}}}
 const a=chart(model)
 assert.equal(a.rows[4].target,21)
 assert.equal(a.rows[4].personal,false)
 assert.match(a.markup,/일선·일교 28.6%/)
 assert.match(a.markup,/130 − 31 − 39 − 39 = 21학점/)
 const original=structuredClone(model)
 env.rules12=()=>makeRules(2022)
 assert.match(chart(model).markup,/일선·일교 25%/)
 assert.equal(chart(model).rows[4].target,24)
 const track={id:'track1',target:42,earned:12,expected:15}
 assert.equal(chart({...model,rows:[track]}).rows[4].target,21)
 env.rules12=()=>({})
 assert.equal(chart(model).rows[4].target,null)
 assert.match(chart(model).markup,/취득 0학점 · 계획 포함 6학점/)
 env.rules12=()=>rules
 profile.freeGoal11=12
 const b=chart(model)
 assert.equal(b.rows[4].expected,6)
 assert.match(b.markup,/일선·일교 50%/)
 assert.ok(b.rows[4].personal)
 assert.deepEqual(model,original)
})

function gradParts51(){
 const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url),'utf8'))
 const home=files['src/home.js']
 const ctx={state,fmtNum:String,esc:s=>String(s).replaceAll('<','&lt;'),percentText:v=>v+'%',
  panel:runInNewContext(files['src/workspace.js'].split('\n').find(l=>l.startsWith('const panel='))+'\npanel')}
 const slice=(from,to)=>home.slice(home.indexOf(from),home.indexOf(to,home.indexOf(from)))
 runInNewContext(slice('function graduationPanel(', "document.addEventListener('change'")+
  slice('function summary18(', 'function warnings18(')+slice('function ratio20(', 'function selectGrad51('),ctx)
 return ctx
}
test('종합분석의 여섯 축은 취득과 계획을 구분하고 일선은 판정에서 분리한다',()=>{
 const ctx=gradParts51()
 const rows=Array.from({length:6},()=>({target:39,earned:18,expected:21}))
 rows[0].unknown=true
 rows[1].expected=41
 rows[4]={target:21,earned:0,expected:6,formula:'130 − 31 − 39 − 39 = 21학점'}
 const original=structuredClone(rows)
 const html=ctx.chart51(rows,'<svg></svg>')
 assert.equal((html.match(/data-grad-axis=/g)||[]).length,6)
 assert.match(html,/교양필수 취득 —, 계획 포함 — 상세 보기/)
 assert.match(html,/선필교 취득 46.2%, 계획 포함 100%/)
 assert.match(html,/일선·일교 취득 0%, 계획 포함 28.6%/)
 assert.match(html,/참고 목표.*0 → 6 \/ 21학점/)
 assert.match(html,/졸업 판정에 사용하지 않아요/)
 assert.deepEqual(rows,original)
 const model={m:{},graduation:[{},{}],detail12:{checks:[['교양필수',1,1,8],['선택필수교양',0,3,7],['제1트랙 전공필수',3,6,15]]},
  rows:['total','general','track1','track2','points'].map(id=>({id,label:id,unit:'학점',actualRatio:10,projectedRatio:50,short:12,earned:3,expected:15,target:27}))}
 const panel=ctx.summary18(model)
 assert.equal((panel.match(/<section id="requirement-/g)||[]).length,5)
 assert.equal((panel.match(/data-grad-check=/g)||[]).length,2)
 assert.equal((panel.match(/data-grad-review/g)||[]).length,2)
 assert.match(panel,/전필 9학점 포함/)
 assert.doesNotMatch(panel,/참고 목표|일선·일교/)
})
test('트랙 심사는 확인 상태와 증빙을 구별하고 중복 기준을 한 번만 보여준다',()=>{
 const ctx=gradParts51()
 const block={track:'웹공학',summary:'같은 설명',checks:[{label:'캡스톤',status:'이수 기록 없음',detail:'같은 설명'},
  {label:'산학협력',status:'교과 이수 확인'},{label:'서류',status:'학부 확인'}],links:[['종합정보시스템','https://example.org/portal'],['학부 공지','https://example.org/notice']]}
 const html=ctx.graduationPanel({graduation:[block,{track:'<트랙>',summary:'기준 확인',checks:[],links:[]}],p:{graduationMonth:'2028-08'}})
 assert.equal((html.match(/같은 설명/g)||[]).length,1)
 assert.match(html,/review-state51 missing">이수 기록 없음/)
 assert.match(html,/review-state51 met">교과 이수 확인/)
 assert.match(html,/review-state51 verify">학부 확인/)
 assert.match(html,/value="2028-08" selected/)
 assert.match(html,/id="review-track2"[\s\S]+&lt;트랙>[\s\S]+기준 확인/)
 assert.match(html,/학부 공지 ↗/)
 assert.match(html,/종합정보시스템 ↗/)
})
