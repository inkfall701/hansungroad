import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {admissions83,checkAdmission83} from '../admission.mjs'

function student(entry,unit,track1='',track2='',facts={},studyTerm=5){
 const policy=admissions83(entry),r=policy.get(unit)
 const profile={entry,studyTerm,current:Math.max(studyTerm,2*(2026-entry)+1),admissionPolicy:1,admissionUnit:unit,admissionCollege:r.college,
  track1,track2,tracksPending:studyTerm<3||r.type==='department',conditions:{shift:policy.shifts(r)[0],...facts}}
 return {setupDone:true,profile,timelineBase:entry,plans:[{id:'p',tracks:[track1,track2]}],history:[]}
}
const gates=s=>admissions83(s.profile.entry).eligibility(s.profile,s.history)
test('2017~2027학번 최초 등록 · 일반 트랙, 성적 적용 경계 및 실제 이수내역 우선',()=>{
 for(let y=2017;y<=2027;y++){
  const s=student(y,'IT공과대학','빅데이터','웹공학')
  assert.equal(!!checkAdmission83(null,s),y>=2023)
  s.profile.conditions.CTE0001='B0 이상'
  if(y>=2023)assert.match(checkAdmission83(null,s),/웹프로그래밍기초/)
  s.profile.conditions.CTE0002='B0 이상'
  assert.equal(checkAdmission83(null,s),'')
  s.history=[{code:'CTE0001',status:'done',grade:'C+',term:1}]
  assert.equal(!!checkAdmission83(null,s),y>=2023)
  s.history.push({code:'CTE0001',status:'done',grade:'B0',term:2})
  assert.equal(checkAdmission83(null,s),'')
 }
 const old=student(2016,'IT공과대학','전자','산업공학')
 assert.match(checkAdmission83(null,old),/전환/)
 old.profile.conditions.converted='트랙제 전환 완료'
 assert.equal(checkAdmission83(null,old),'')
})
test('주야간 제1트랙과 교차 허용 제2트랙, 2027 개편, 글로벌 모트랙',()=>{
 for(const shift of ['주간','야간']){
  const s=student(2026,'ICT디자인학부','미디어디자인','게임그래픽디자인',{shift})
  if(shift==='야간'){
   assert.match(checkAdmission83(null,s),/주간/)
   ;[s.profile.track1,s.profile.track2]=s.plans[0].tracks.reverse()
  }
  assert.equal(checkAdmission83(null,s),'')
  assert.equal(gates(s).interest('글로벌K비즈니스학과').includes('유학생'),true)
 }
 const global=student(2026,'SW융합학과','SW융합학과','AI응용학과')
 assert.match(checkAdmission83(null,global),/유학생/)
 global.profile.conditions.student='외국인 유학생'
 assert.match(checkAdmission83(null,global),/모트랙/)
 assert.equal(checkAdmission83(null,student(2027,'AI융합디자인학부','게임그래픽디자인','패션디자인')),'')
 const intl=student(2027,'글로벌정책학과','글로벌정책학과','',{student:'외국인 유학생',language:'한국어트랙'})
 assert.match(checkAdmission83(null,intl),/언어/)
 intl.profile.conditions.language='영어트랙'
 assert.equal(checkAdmission83(null,intl),'')
 assert.match(checkAdmission83(null,student(2027,'AI디지털융합인재학부','AX디자인','전자')),/학부 안/)
})
test('모집 중지된 기존 배정은 유지하고 새 추천과 변경은 차단한다',()=>{
 const s=student(2022,'IT공과대학','사이버보안','모바일소프트웨어')
 assert.match(checkAdmission83(null,s),/모집 중지/)
 s.profile.conditions.existing='종정시 배정 확인'
 assert.equal(checkAdmission83(null,s),'')
 assert.equal(gates(s).interest('사이버보안'),'')
 assert.equal(gates(s).reason('빅데이터',1),'')
 assert.match(gates(s).reason('창업',1),/제2트랙/)
 assert.match(gates(s).reason('글로컬역사',2),/모집 중지/)
 assert.match(gates(s).reason('국제무역',1),/전과/)
 assert.equal(gates(s).reason('국제무역',2),'')
 const before=structuredClone(s)
 s.plans[0].tracks=['창업','빅데이터']
 assert.match(checkAdmission83(before.profile,s,before.plans),/제2트랙/)
 s.plans[0].tracks=before.plans[0].tracks
 s.plans[0].career68={interestTrack:'글로컬역사'}
 assert.match(checkAdmission83(before.profile,s,before.plans),/모집 중지/)
 s.profile.studyTerm=8
 assert.match(gates(s).interest('기업경영'),/3~7학기/)
})
test('자기설계 이수, 별도 선발, 전과 승인, 학생정보와 시뮬레이션 동시 검증',()=>{
 const design=student(2026,'상상력인재학부','자기설계전공','기업경영')
 assert.match(checkAdmission83(null,design),/창의융합/)
 design.profile.conditions.design='수강 중'
 assert.equal(checkAdmission83(null,design),'')
 assert.ok(!admissions83(2024).get('상상력인재학부').first.includes('자기설계전공'))
 const s=student(2026,'IT공과대학','전자','기업경영')
 assert.match(gates(s).interest('융합보안학과'),/별도 선발/)
 s.profile.conditions.selected='융합보안학과'
 assert.equal(gates(s).interest('융합보안학과'),'')
 assert.match(gates(s).reason('AI응용학과',2),/별도 선발/)
 s.profile.conditions.transfer='미래융합사회과학대학'
 assert.equal(gates(s).reason('국제무역',1),'')
 const ctx={admissions83,state:s,esc:String,trackNames:{전자:'전자',기업경영:'기업경영',빅데이터:'빅데이터'},simState22:null,simOwner22:null,simChoices22:null,simType:'track',simResult:null}
 runInNewContext(readFileSync(new URL('../ui12/admission-form.js',import.meta.url),'utf8'),ctx)
 runInNewContext(readFileSync(new URL('../ui12/track-sim.mjs',import.meta.url),'utf8').split('function applyTrackSimulation22')[0],ctx)
 const sim=ctx.simFields22(s.plans[0])
 assert.match(sim,/value="빅데이터" disabled[^>]*B0/)
 assert.match(ctx.trackTargetError22(s.plans[0].tracks,['전자','빅데이터'],ctx.trackNames),/B0/)
 assert.match(ctx.gates91().interest('빅데이터'),/B0/)
 const form=ctx.admissionFields83({pentry:2026,pcurrent:5,pcalyear:2028,pcalsem:1,pcollege:'IT공과대학',punit:'IT공과대학',pc91shift:'주간'})
 assert.match(form,/value="빅데이터" disabled[^>]*B0/)
})

test('모집 중지 신규 로드맵과 자리 교환을 제한하고 동일 배정, 야간, 이수 이력을 구분한다',()=>{
 const s=student(2022,'IT공과대학','웹공학','모바일소프트웨어')
 const tracks=['문학문화콘텐츠','빅데이터']
 const q={id:'new',tracks,roadmap98:true,career68:{exploreTracks:tracks}}
 const withPlan={...s,plans:[...s.plans,q]}
 assert.match(gates(s).projectionError(tracks),/2022학년도부터 모집 중지/)
 assert.match(checkAdmission83(s.profile,withPlan,s.plans),/모집 중지/)
 assert.equal(checkAdmission83(s.profile,withPlan,withPlan.plans),'')
 assert.equal(gates(s).projectionError(tracks,tracks),'')
 const current=student(2022,'IT공과대학','사이버보안','모바일소프트웨어')
 assert.ok(gates(current).intake110('사이버보안',1).retained)
 assert.match(gates(current).projectionError(['웹공학','사이버보안']),/모집 중지/)
 const night=student(2024,'크리에이티브인문학부','','',{shift:'야간'})
 assert.equal(gates(night).intake110('한국어교육',2),null)
 assert.ok(gates(night).intake110('한국어교육',1).blocked)
 night.history=[{assignedTrack:'한국어교육',status:'done',term:1,grade:'F'}]
 assert.ok(gates(night).intake110('한국어교육',1).blocked)
 night.history[0].grade='B0'
 assert.ok(gates(night).intake110('한국어교육',1).exception)
 night.profile.current=9
 assert.ok(gates(night).intake110('한국어교육',1).blocked)
 night.profile.conditions.shift='주간'
 assert.equal(gates(night).intake110('한국어교육',1),null)
})
