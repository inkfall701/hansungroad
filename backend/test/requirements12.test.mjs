import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {makeRules,material,describe} from '../school.mjs'
import {progress,browserProgress,electiveSource63} from '../guide.mjs'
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
 const result=progress(input,[real.get(id)],rules)
 assert.equal(result.projected,3)
 assert.equal(result.total,0)
 assert.deepEqual(result.unconfirmed,{count:1,credits:3})
 const calc=runInNewContext(browserProgress()+'\nacademic121')
 assert.equal(calc(input,[real.get(id)],rules).projected,result.projected)
 for(const term of [5,5.5,6.5]){
  input.plans[0].entries[0].term=term
  assert.equal(progress(input,[real.get(id)],rules).projected,0)
 }
 input.plans[0].entries[0].term=6
 for(const attempt of [{status:'failed'},{status:'done',grade:'F'},{status:'cancelled'}]){
  const history=[{code:id,term:6,...attempt}]
  assert.equal(progress({...input,history},[real.get(id)],rules).projected,0)
 }
 for(const flag of ['legacy','inactive','retired','titleMissing','demo']){
  assert.equal(progress(input,[{...real.get(id),[flag]:true}],rules).projected,0)
 }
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
 const profile={},env={state:{profile},rules12:()=>rules,hasUnknownResults:()=>false,hexHint110:ctx.hexHint110}
 const chart=runInNewContext('let roadmapChart20,creditRows20;'+source+'\nroadmapChart20',env)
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
 runInNewContext(readFileSync(new URL('../ui12/rules.js',import.meta.url),'utf8'),ctx)
 runInNewContext(slice('function graduationPanel(', "document.addEventListener('change'")+
  slice('function electiveNote53(', 'function warnings18('),ctx)
 return ctx
}
test('졸업요건 종합분석은 레이더 없이 취득, 계획 포함, 기준을 비교하고 일선 목표를 분리한다',()=>{
 const ctx=gradParts51()
 const free={target:21,earned:0,expected:6,formula:'130 − 31 − 39 − 39 = 21학점'}
 const note=ctx.electiveNote53(free)
 assert.match(note,/참고 목표.*0 → 6 \/ 21학점/)
 assert.match(note,/졸업 판정에 사용하지 않아요/)
 assert.match(ctx.electiveNote53({...free,unknown:true}),/이력 확인 필요/)
 assert.match(ctx.electiveNote53({...free,personal:true}),/개인 목표/)
 const model={m:{},graduation:[{},{}],detail12:{checks:[['교양필수',1,1,8],['선택필수교양',0,3,7],['제1트랙 전공필수',3,6,15],['제2트랙 전공필수',3,6,15]]},
  rows:['total','general','track1','track2','points'].map(id=>({id,label:id,unit:'학점',actualRatio:10,projectedRatio:50,short:12,earned:3,expected:15,target:27}))}
 const original=structuredClone(model)
 const panel=ctx.summary18(model,free)
 assert.deepEqual(model,original)
 assert.doesNotMatch(panel,/data-grad-axis|<svg|radar11/)
 assert.match(panel,/취득<\/span><span>계획 포함<\/span><span>졸업 기준/)
 assert.equal((panel.match(/class="amount53"/g)||[]).length,15)
 assert.equal((panel.match(/class="dual-progress"/g)||[]).length,5)
 assert.match(panel,/취득 10%, 계획 포함 50%/)
 assert.match(panel,/교양필수[\s\S]+선택필수교양/)
 assert.equal((panel.match(/<section id="requirement-/g)||[]).length,5)
 assert.equal((panel.match(/data-grad-review/g)||[]).length,2)
 assert.equal((panel.match(/name="graduation-requirements"/g)||[]).length,4)
 assert.match(panel,/전필 9학점<\/span> <span>전선 3학점/)
 assert.ok(panel.indexOf('일선·일교')>panel.lastIndexOf('</section>'))
})
test('세부 요건 부족과 확인 불가능한 충족률을 구분한다',()=>{
 const ctx=gradParts51()
 const model={m:{confirmed121:{missing:['과목 <A>']}},graduation:[],detail12:{checks:[['교양필수',10,10,13]]},
  rows:[{id:'general',label:'교양학점',unit:'학점',target:31,earned:31,expected:31,short:0,actualRatio:100,projectedRatio:100,status:'부족'},
   {id:'points',label:'비교과 포인트',unit:'pt',target:800,earned:5,expected:10,short:null,actualRatio:null,projectedRatio:null,status:'확인 필요'}]}
 const panel=ctx.summary18(model,{unknown:true})
 assert.match(panel,/교양필수<\/span><strong class="lack">3학점 부족/)
 assert.match(panel,/세부 요건 확인/)
 assert.match(panel,/과목 &lt;A>/)
 assert.match(panel,/확인 필요/)
 assert.equal((panel.match(/class="dual-progress"/g)||[]).length,1)
 assert.doesNotMatch(panel,/NaN|undefined|null%/)
})
function gradGaps62(checks,rows,tracks=[]){
 const model={m:{confirmed121:{targets:rules}},graduation:[],detail12:{checks,after:{tracks}},
  rows:rows.map(([id,earned,expected,target,unknown])=>({id,label:id,unit:'학점',target,earned,expected,
   short:unknown?null:Math.max(0,target-expected),actualRatio:Math.min(100,earned*100/target),
   projectedRatio:unknown?null:Math.min(100,expected*100/target),status:unknown?'확인 필요':'취득 충족'}))}
 const original=structuredClone(model)
 const html=gradParts51().summary18(model,{unknown:true})
 assert.deepEqual(model,original)
 const blocks=[...html.matchAll(/<section id="requirement-(\w+)"[^>]*>(.*?)<\/section>/gs)]
 return Object.fromEntries(blocks.map(([,id,body])=>[id,{summary:body.split('</summary>')[0],body}]))
}
test('두 트랙의 전기·전필·전선 부족분을 모두 노출하고 계획으로 채운 학점은 차감한다',()=>{
 const checks=[['제1트랙 전공기초',0,0,3],['제1트랙 전공필수',3,6,15],
  ['제2트랙 전공기초',3,3,3],['제2트랙 전공필수',3,3,15]]
 const {track1,track2}=gradGaps62(checks,[['track1',12,18,39],['track2',21,21,39]])
 assert.match(track1.summary,/전기 3학점.*전필 9학점.*전선 9학점/)
 assert.match(track1.body,/전공선택<\/span>.*9학점 부족.*취득 9 → 계획 포함 12 \/ 21학점/)
 assert.match(track2.summary,/전필 12학점.*전선 6학점/)
 assert.doesNotMatch(track2.summary,/전기 |외 \d+건/)
})
test('선필교 학점과 영역 부족은 중복 합산하지 않고 나머지 교양학점만 자율선택으로 표시한다',()=>{
 const checks=[['교양필수',10,10,13],['선택필수교양',9,12,15],['선필교 영역',2,3,4]]
 const {general}=gradGaps62(checks,[['general',19,22,31]])
 assert.match(general.summary,/교필 3학점.*선필교 3학점.*선필교 1영역.*교양 자율선택 3학점/)
 assert.match(general.body,/1영역 부족/)
 const met=gradGaps62([['교양필수',13,13,13],['선택필수교양',15,15,15],['선필교 영역',5,5,4]],[['general',28,28,31]])
 assert.match(met.general.summary,/교양 자율선택 3학점/)
 assert.doesNotMatch(met.general.summary,/교필|선필교/)
})
test('공통 전기는 두 트랙 중 한 곳에만 배정하고 이수 후에도 트랙 총학점은 유지한다',()=>{
 const checks=[['공통 전공기초',0,0,3],['제1트랙 전공필수',15,15,15],['제2트랙 전공필수',15,15,15]]
 const rows=[['track1',30,30,39],['track2',24,24,39]]
 const pending=gradGaps62(checks,rows)
 assert.match(pending.track1.summary,/전선 9학점/)
 assert.doesNotMatch(pending.track1.summary,/공통 전기/)
 assert.match(pending.track2.summary,/공통 전기 3학점.*전선 12학점/)
 assert.match(pending.track2.body,/남은 학점 · 취득 기준 12 → 계획 후 12학점/)
 const done=gradGaps62([['공통 전공기초',3,3,3],...checks.slice(1)],rows,[{foundation:3},{foundation:0}])
 assert.match(done.track2.summary,/전선 15학점/)
 assert.doesNotMatch(done.track2.summary,/공통 전기/)
})
test('세부 부족분이 합계보다 크거나 판정이 보류된 경우 전선 부족을 추정하지 않는다',()=>{
 const checks=[['제1트랙 전공기초',3,3,3],['제1트랙 전공필수',9,9,15]]
 const met=gradGaps62(checks,[['track1',39,42,39]])
 assert.match(met.track1.summary,/전필 6학점/)
 assert.doesNotMatch(met.track1.summary,/전선|0학점 부족/)
 const unknown=gradGaps62(checks,[['track1',21,24,39,true]])
 assert.match(unknown.track1.body,/<strong class="field-review62">확인 필요<\/strong>/)
 assert.doesNotMatch(unknown.track1.body,/\d+학점 부족|NaN|전필 6학점/)
})
test('종정시 교양 편성 일선만 교양에 반영하고 타 트랙·실습·다른 학기는 구분한다',()=>{
 const items=material().filter(x=>['Y070008','Y070010','GEN0787'].includes(x.code)).map(describe)
 const plan={...p,tracks:['웹공학','기업경영']}
 const sample={...state,profile:{entry:2025,current:4.5},plans:[plan],history:items.map(c=>({
  code:c.code,term:c.code==='GEN0787'?4:4.5,status:'done',grade:'A0'}))}
 const stats=progress(sample,items,rules)
 assert.deepEqual([items.length,stats.total,stats.general,stats.liberalElectives,stats.basic,stats.distribution],[3,9,3,3,0,0])
 assert.equal(stats.outsideElectives.reduce((n,x)=>n+x.credits,0),6)
 const client=runInNewContext(browserProgress()+'\nacademic121')
 assert.deepEqual(structuredClone(client(sample,items,rules)),stats)
 const liberal=items.find(x=>x.code==='GEN0787')
 const exercise={...liberal,assignments:liberal.assignments.map(a=>({...a,unit:'X111'}))}
 assert.equal(electiveSource63(exercise,4,sample,plan.tracks,3),'')
 assert.equal(electiveSource63(liberal,4,{...sample,profile:{entry:2016}},plan.tracks,3),'')
 assert.equal(electiveSource63(liberal,4,{...sample,timelineBase:2026},plan.tracks,3),'')
 assert.equal(electiveSource63(liberal,4,sample,plan.tracks,2),'')
 const changed=progress({...sample,plans:[{...plan,tracks:['웹공학','창업']}]},items,rules)
 assert.deepEqual([changed.credit[1],changed.outsideElectives.length,changed.general],[6,0,3])
 sample.history.find(h=>h.code==='GEN0787').grade='F'
 assert.equal(progress(sample,items,rules).general,0)
})
test('겨울 수강 6학점은 총량에 한 번 반영하고 타 트랙 일선의 교양 인정 시나리오만 표시한다',()=>{
 const items=material().filter(x=>['Y070008','Y070010','GEN0787'].includes(x.code)).map(describe)
 const real=new Map(items.map(c=>[c.code,c]))
 const catalog=Object.fromEntries(items.map(c=>[c.code,{name:c.name,cr:c.credits,base:c.baseCategory,tracks:c.tracks}]))
 const plan={...p,tracks:['웹공학','기업경영']}
 const sample={...state,setupDone:true,profile:{entry:2025,current:4.5},plans:[plan],history:[]}
 const accepted=new Map([['Y070008',{term:4.5}],['Y070010',{term:4.5}]])
 const env={state:sample,catalog,campusStore:{real,data:{rules:{2025:rules}}},hexaPct:ctx.hexaPct,
  originalMetrics121:()=>({ongoing:6,future:0,held:0,doneCodes:[],codes:[...accepted.keys()],audit:{accepted,done:new Map()}})}
 const src=n=>readFileSync(new URL('../ui12/'+n+'.js',import.meta.url),'utf8')
 runInNewContext(browserProgress()+'\n'+src('rules')+'\n'+src('sync'),env)
 const m=env.metrics(plan)
 assert.equal(m.expected,6);assert.equal(m.general,0)
 const after=(basic=13,dist=15)=>{
  const row={id:'general',label:'교양학점',unit:'학점',target:31,earned:basic+dist,expected:basic+dist,short:31-basic-dist,actualRatio:90,projectedRatio:90}
  const confirmed121={...m.confirmed121,basic,distribution:dist,areas:['A','B','C','D'],missing:[]}
  return env.adjust12({p:plan,m:{...m,confirmed121},basis:true,rows:[row]})
 }
 const a=after(),row=a.rows[0]
 assert.deepEqual([row.electiveReview.available,row.electiveReview.possible,row.status,row.expected,row.short],[6,3,'일선 인정 확인',28,3])
 const panel=gradParts51().summary18(a,{unknown:true})
 assert.match(panel,/인정 시 31 \/ 31학점/)
 // The global .pending class paints a gray chart segment behind the text.
 assert.match(panel,/교양 자율선택<\/span><strong class="field-review62">3학점 인정 확인<\/strong>/)
 assert.match(panel,/실전형 AI 활용 3학점.*AI응용 창업 프로젝트 3학점/)
 assert.match(panel,/미인정 시 3학점 부족/)
 assert.equal(after(10,12).rows[0].electiveReview.possible,3)
 accepted.clear();accepted.set('GEN0787',{term:4})
 const liberal=env.metrics(plan)
 assert.deepEqual([liberal.general,liberal.liberalElectives,liberal.outsideElectives.length],[3,3,0])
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
