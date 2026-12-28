import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {admissions83,checkAdmission83} from '../admission.mjs'
import {writeSpace} from '../spaces.mjs'

function student(year,r,term=1,track1='',track2=''){
 const profile={conditions:{language:r.unit==='글로벌정책학과'?'영어트랙':'한국어트랙',shift:admissions83(year).shifts(admissions83(year).get(r.unit))[0],student:r.type==='international'?'외국인 유학생':'',CTE0001:'B0 이상',CTE0002:'B0 이상'},name:'예시',entry:year,admissionPolicy:1,admissionUnit:r.unit,admissionCollege:r.college,current:term,studyTerm:term,track1,track2,tracksPending:term<3||r.type==='department'}
 return {setupDone:true,timelineBase:year,active:'a',profile,history:[],plans:[{id:'a',entries:[],leave:[],tracks:[track1,track2],versions:[]}]}
}
const rules=admissions83(2026),next=admissions83(2027)
test('2026 단일전공은 종정시와 동일하게 선택하고 로드맵에는 한 번만 기록한다',()=>{
 const fields={},notices=[]
 const ctx={admissions83,esc:String,trackNames:{},storageDamage:false,sourceAttempts:()=>[],actualBlocked:()=>false,
  calendarSlot:(y,s)=>(y-2026)*2+s,ALL_TERMS:[1,1.5,2,2.5,3],$:k=>fields[k],applyProfile:p=>ctx.state.profile=p,
  save:()=>true,navigate:()=>{},pendingHistory:()=>[],toast:msg=>notices.push(msg)}
 for(const file of ['admission-form.js','profile.js'])runInNewContext(readFileSync(new URL('../ui12/'+file,import.meta.url),'utf8'),ctx)
 const cases=rules.rows.filter(r=>['arts','fixed','international'].includes(r.type))
 assert.equal(cases.length,16)
 for(const row of cases){
  const r=rules.get(row.unit),name=r.first[0]
  const form={pc91shift:'주간',pc91student:r.type==='international'?'외국인 유학생':'',pc91CTE0001:'B0 이상',pentry:2026,pcalyear:2027,pcalsem:1,pcurrent:3,pname:'예시',pcollege:r.college,punit:r.unit,ptrack1:name,ptrack2:''}
  ctx.state={...student(2026,r,2),drafts:{}}
  const prior=structuredClone(ctx.state.profile)
  const html=ctx.admissionFields83(form)
  assert.ok(html.includes('제2트랙에도 제1전공과 같은 전공'))
  assert.ok(html.includes('단일전공 · '+name+' (제1전공과 동일)'))
  assert.match(html,/id="ptrack2" required/)
  assert.doesNotMatch(html,/제2트랙 없음/)
  for(const [key,value] of Object.entries(form))fields[key]={value:String(value)}
  ctx.saveProfile66()
  assert.match(notices.pop(),/단일전공/)
  assert.equal(ctx.state.profile.tracksPending,true)
  fields.ptrack2.value=name
  ctx.saveProfile66()
  assert.equal(checkAdmission83(prior,ctx.state),'')
  assert.deepEqual([...ctx.state.plans[0].tracks],[name,''])
  assert.equal(ctx.state.profile.track2,'')
  assert.ok(ctx.admissionFields83(form).includes('value="'+name+'" selected>단일전공'))
  fields.ptrack2.value='빅데이터'
  ctx.saveProfile66()
  assert.equal(ctx.state.profile.track2,'빅데이터')
  assert.equal(checkAdmission83(prior,ctx.state),'')
 }
 assert.equal(notices.length,0)
 for(const r of rules.rows.filter(r=>!cases.includes(r)))assert.equal(rules.get(r.unit).sameMajor,false)
 for(const r of next.rows)assert.equal(next.get(r.unit).sameMajor,['arts','fixed','international'].includes(r.type))
 const it=rules.get('IT공과대학')
 assert.ok(checkAdmission83(null,student(2026,it,3,'빅데이터','빅데이터')))
})
test('체험과 최초 등록에 저장 실패나 학번 기준 누락 경고를 표시하지 않는다',()=>{
 const core=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url),'utf8')).files['src/core.js']
 const check=core.slice(core.indexOf('function updateSaveIndicator(ok)'),core.indexOf('function solutionPanel('))
 const el={dataset:{}},ctx={state:{setupDone:false},$:()=>el,storageDamage:false,campusStore:{data:{trial:true}}}
 runInNewContext(check,ctx)
 ctx.updateSaveIndicator(false)
 assert.match(el.textContent,/체험 모드/)
 ctx.campusStore.data.trial=false
 ctx.updateSaveIndicator()
 assert.equal(el.textContent,'등록 전')
 assert.ok(core.includes('!basisAvailable(p)&&!(state.profile.tracksPending||'))
})
test('학번별 7개 단과대학 전체 모집단위의 소속과 트랙 적용 학기',()=>{
 for(const [year,policy] of [[2026,rules],[2027,next]]){
  assert.equal(new Set(policy.rows.map(r=>r.college)).size,7)
  assert.equal(new Set(policy.rows.map(r=>r.unit)).size,policy.rows.length)
  for(const row of policy.rows){
   const r=policy.get(row.unit)
   for(const term of [1,1.5,2,2.5]){
    const body=student(year,r,term)
    assert.equal(checkAdmission83(null,body),'',r.unit)
    body.plans[0].versions.push({tracks:['웹공학','빅데이터']})
    assert.ok(checkAdmission83(null,body))
    assert.ok(checkAdmission83(null,student(year,r,term,'웹공학','빅데이터')))
    assert.equal(policy.stage(row.unit,term,year,term).active,false)
   }
   const active=policy.stage(row.unit,3,year+1,1)
   if(row.type==='department'){
    assert.ok(active.exempt&&!active.active)
    assert.equal(checkAdmission83(null,student(year,r,3)),'')
   }else{
    assert.ok(active.active)
    const a=r.first[0],b=r.optional?'':r.second.find(t=>t!==a)
    assert.equal(checkAdmission83(student(year,r).profile,student(year,r,3,a,b)),'',r.unit)
   }
  }
 }
})
test('정규 2학기 신청 기간은 한국 시간으로 확인하고 미공지 일정·휴학을 구분',()=>{
 const at=(t,s=2,y=2026)=>rules.stage('IT공과대학',s,y,2,Date.parse(t+'+09:00')).phase
 assert.equal(at('2026-11-02T09:59'),'신청 전')
 assert.equal(at('2026-11-02T10:00'),'신청 기간')
 assert.equal(at('2026-11-20T17:01'),'신청 마감')
 assert.equal(at('2026-11-08T10:00',1),'신청 전')
 assert.equal(at('2026-11-08T10:00',2,2027),'신청 공지 확인')
 assert.doesNotMatch(next.stage('AI패션학부',2,2027,2).when,/11월/)
})
test('전공 지정, 자율전공, 모트랙 제외, 미래플러스대학 개편을 구분',()=>{
 const ctx={admissions83,trackNames:{},trackRules:{}}
 runInNewContext(readFileSync(new URL('../ui12/admission-form.js',import.meta.url),'utf8'),ctx)
 ctx.prepareAdmission83({entry:2027,admissionPolicy:1})
 assert.equal(ctx.trackRules['AI기계로봇공학과'].credits,null)
 assert.ok(!Object.keys(ctx.trackNames).includes('AI기계로봇공학과'))
 assert.deepEqual(rules.get('예술학부 · 서양화전공').first,['서양화전공'])
 assert.deepEqual(rules.get('AI응용학과').first,['AI응용학과'])
 const unrestricted=rules.get('상상력인재학부')
 assert.ok(unrestricted.first.includes('자기설계전공')&&!unrestricted.first.includes('동양화전공'))
 assert.ok(!rules.get('SW융합학과').second.includes('AI응용학과'))
 assert.equal(rules.get('ICT디자인학부').optional,false)
 assert.equal(rules.get('AI패션학부'),null)
 assert.equal(next.get('AI디지털융합인재학부').second.length,4)
 assert.equal(next.get('AI디지털융합인재학부').optional,true)
 assert.equal(next.get('AI기계로봇공학과').type,'fixed')
})
test('실제 저장 경로가 신입생 소속 위조, 트랙 선반영과 잠금 해제를 거부',async()=>{
 const db={$queryRaw:()=>[{rev:1}]}
 const save=(body,incoming)=>writeSpace(db,{name:'example',incoming},{account:'example',body,rev:0})
 const r=rules.get('글로벌패션산업학부')
 const initial=student(2026,r)
 assert.equal((await save(initial)).rev,1)
 for(const mutate of [s=>delete s.profile.admissionPolicy,s=>s.profile.admissionCollege='IT공과대학',s=>s.profile.tracksPending=false,s=>s.profile.track1='패션디자인',s=>s.plans[0].tracks=['패션디자인','웹공학']]){
  const copy=structuredClone(initial)
  mutate(copy)
  assert.equal((await save(copy,initial.profile)).status,400)
 }
 assert.equal((await save(student(2026,r,3,'웹공학','기업경영'),initial.profile)).status,400)
 assert.equal((await save(student(2026,r,3,'패션디자인','기업경영'),initial.profile)).rev,1)
})
test('모집단위 선택부터 학적 반영까지 실제 입력 폼을 통해 진행',()=>{
 const fields={},ctx={admissions83,esc:String,trackNames:{},storageDamage:false,heading:String,sourceAttempts:()=>[],actualBlocked:()=>false,
  calendarSlot:(y,s)=>(y-2026)*2+s,ALL_TERMS:[1,1.5,2,2.5,3],$:k=>fields[k],applyProfile:p=>ctx.state.profile=p,
  save:()=>true,navigate:()=>{},pendingHistory:()=>[],toast:msg=>assert.fail(msg)}
 for(const file of ['admission-form.js','profile.js'])runInNewContext(readFileSync(new URL('../ui12/'+file,import.meta.url),'utf8'),ctx)
 for(const year of [2026,2027])for(const r of admissions83(year).rows){
  ctx.state={setupDone:false,profile:{current:1},drafts:{},history:[],plans:[{tracks:['','']}]}
  const form={pc91language:r.unit==='글로벌정책학과'?'영어트랙':'한국어트랙',pc91shift:admissions83(year).shifts(admissions83(year).get(r.unit))[0],pc91student:r.type==='international'?'외국인 유학생':'',pentry:year,pcalyear:year,pcalsem:1,pcurrent:1,pname:'학생',pcollege:r.college,punit:r.unit}
  const html=ctx.admissionFields83(form)
  assert.ok(html.includes(r.unit))
  assert.doesNotMatch(html,/id="ptrack[12]"/)
  for(const [key,value] of Object.entries(form))fields[key]={value:String(value)}
  ctx.saveProfile66()
  assert.equal(ctx.state.profile.admissionUnit,r.unit)
  assert.equal(ctx.state.profile.tracksPending,true)
  assert.equal(checkAdmission83(null,ctx.state),'')
  const advanced=ctx.admissionFields83({...form,pcurrent:3,pcalyear:year+1})
  assert.equal(advanced.includes('id="ptrack1"'),r.type!=='department')
 }
})

test('신입생 희망 조합은 계획과 복원본에만 저장하고 변경 시 신청 조건을 재검사한다',async()=>{
 const db={$queryRaw:()=>[{rev:1}]}
 for(const [unit,pair] of [['IT공과대학',['빅데이터','시각디자인']],['융합행정학과',['융합행정학과','']],['AI응용학과',['AI응용학과','']]]){
  const s=student(2026,rules.get(unit))
  const profile=structuredClone(s.profile)
  const write=()=>writeSpace(db,{name:'student',incoming:profile},{account:'student',body:s,rev:0})
  const q=s.plans[0]
  q.roadmap98=true
  q.tracks=pair
  q.versions=[{tracks:[...pair]},{tracks:['','']}]
  assert.equal((await write()).rev,1)
  assert.deepEqual(s.profile,profile)
  q.versions.push({tracks:['기업경영','기업경영']})
  assert.equal((await write()).status,400)
  q.versions.pop()
  if(unit==='IT공과대학'){
   s.history.push({code:'CTE0001',term:1,status:'done',grade:'C+'})
   assert.match((await write()).error,/B0/)
   s.history=[]
  }
  q.tracks=['패션디자인','시각디자인']
  assert.equal((await write()).status,400)
 }
})

test('가상 설계는 선택한 조합만 저장하고 실제 등록과 변경은 계속 심사한다',async()=>{
 for(const term of [1,5]){
  const s=student(2026,rules.get('IT공과대학'),term,...(term===1?['','']:['전자','기업경영']))
  const original=structuredClone(s),p=s.profile,q=s.plans[0]
  const db={$queryRaw:async()=>[{rev:1}]}
  const write=()=>writeSpace(db,{name:'student',incoming:original.profile},{account:'student',body:s,rev:0})
  p.conditions.CTE0001=''
  const virtual=['시각디자인','빅데이터']
  q.roadmap98=true
  q.tracks=[...virtual]
  assert.equal((await write()).status,400)
  q.career68={exploreTracks:[...virtual]}
  assert.equal((await write()).rev,1)
  assert.match(rules.eligibility(p).pair(q.tracks,term===1?'initial':'change'),/전과/)
  const snapshot={tracks:[...virtual],edit91:{career68:structuredClone(q.career68)}}
  q.versions.push(snapshot)
  q.tracks=['전자','빅데이터']
  assert.match((await write()).error,/B0/)
  q.career68.exploreTracks=[...q.tracks]
  assert.equal((await write()).rev,1)
  const prior=structuredClone(q)
  for(const invalid of [['전자','전자'],['미등록 트랙','전자'],['전자',''],['','전자']]){
   q.tracks=invalid;q.career68.exploreTracks=invalid
   assert.equal((await write()).status,400)
  }
  Object.assign(q,prior)
  q.roadmap98=false
  assert.equal((await write()).status,400)
  q.roadmap98=true
  p.track1='시각디자인'
  assert.equal((await write()).status,400)
 }
})
