import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const source=readFileSync(new URL('../ui12/registrar-import.js',import.meta.url),'utf8')
function setup(){
 const state={profile:{current:4.5},history:[{code:'ONE',term:1,status:'done'}],plans:[{entries:[]}]}
 const catalog={ONE:{name:'개론',cr:3},TWO:{name:'실습',cr:2},ABC:{name:'공통',cr:3},DEF:{name:'공통',cr:3}}
 const ctx={state,catalog,storageDamage:false,structuredClone,esc:String,save:()=>true,
  ALL_TERMS:[1,1.5,2,2.5,3,3.5,4,4.5,5],campusStore:{real:new Map(Object.keys(catalog).map(code=>[code,{code}]))},
  calendarSlot:(year,t)=>(year-2025)*2+t,year12:t=>2025+Math.floor((t-1)/2),actualBlocked:t=>t===2,
  actual:(code,term)=>state.history.find(x=>x.code===code&&x.term===term),
  setResult(code,term,status){state.history.push({code,term,status});state.plans[0].entries.push({code,term});return true}}
 runInNewContext(source,ctx)
 return ctx
}
test('학적 표와 항목별 입력에서 허용한 필드만 읽고 학번, 이름은 제외한다',()=>{
 const c=setup()
 const rows=c.profile134('이름\t학번\t입학년도\t제1트랙\t주야간\n예시\t123\t2022\t웹공학\t야')
 assert.deepEqual(Object.fromEntries(rows.map(x=>[x.id,x.value])),{pentry:'2022',ptrack1:'웹공학',pc91shift:'야간'})
 assert.equal(c.profile134('단과대학: IT공과대학\n학년/학기: 3학년 2학기')[1].value,'6')
 assert.equal(c.profile134('입학연도,2022\n입학년도,2021').length,0)
 assert.throws(()=>c.courseRows134('교과목명,"잘못된 형식'))
})
test('학수번호와 과목명, 기존 이수, 휴학, 계절학기, 중복, 미확인 과목을 검토한다',()=>{
 const c=setup(),rows=c.courseRows134('학년도,학기,학수번호,과목명,학점,성적\n'+[
  '2025,1,ONE,개론,3,A+','2025,2,TWO,실습,2,P','2026,동계,TWO-01,실습,2,수강 중',
  '2026,겨울 계절학기,TWO,실습,2,수강 중','2026,1,,공통,3,B0','2027,1,ONE,개론,3,P','2026,1,ABC,실습,3,P',
  '2026,1,TWO,실습,3,P','2026,하계,ONE,개론,0,F','2025,하계,DEF,공통,3,','2025,하계,UNKNOWN,개론,3,P'
 ].join('\n'))
 assert.deepEqual(Array.from(rows.filter(r=>!r.reason),r=>[r.code,r.status,r.term]),[['TWO','doing',4.5],['ONE','failed',3.5]])
 assert.equal(c.state.history.length,1)
 assert.equal(c.addRecords134(rows.filter(r=>!r.reason)),true)
 assert.equal(c.state.history.length,3)
 assert.equal(c.addRecords134(rows.filter(r=>!r.reason)),false)
 assert.doesNotMatch(JSON.stringify(c.state),/A\+|B0|수강 중|학수번호/)
})
test('서로 다른 결과가 중복되거나 선택한 학기가 맞지 않으면 제외하고 저장 실패 시 되돌린다',()=>{
 const c=setup()
 assert.ok(c.courseRows134('교과목명,성적\n실습,P\n실습,F',3).every(r=>r.reason))
 assert.ok(c.courseRows134('년도,과목명,등급\n2026,개론,A+',1.5)[0].reason)
 const rows=c.courseRows134('교과목명,등급\n"실습",B+',3)
 assert.equal(rows[0].reason,'')
 c.save=()=>false
 assert.equal(c.addRecords134(rows),false)
 assert.equal(c.state.history.length,1)
 assert.equal(c.state.plans[0].entries.length,0)
})
