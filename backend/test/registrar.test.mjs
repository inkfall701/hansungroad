import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {material} from '../school.mjs'
import {buildEvidence} from '../academic-evidence.mjs'
import {parseExport,project,reconcile,nextCheck,cadence,enqueue,applyDeliveries} from '../registrar-source.mjs'

const base=buildEvidence(material())
const winterFile=JSON.parse(readFileSync(new URL('../registrar-feed.json',import.meta.url),'utf8'))
const data={capturedAt:'2026-12-27T10:13:15+09:00',closed:[],groups:[{term:'2026년 겨울학기',unit:'[Y070]',rows:[
 ['1','Y070010','주','A','신재호,김종찬','미래관B107 월4~6M,화4~6M,수4~6M,목4~6M,금4~6M']
]}]}
const at=Date.parse('2026-12-29T04:12:00+09:00')
const version=(batch,prior)=>reconcile(base,prior,parseExport(batch,base,at))
const initial=version(data)
function changed(){
 return {capturedAt:'2026-12-28T10:00:00+09:00',closed:[],groups:[
  {term:'2026년 겨울학기',unit:'[Y070] 창업트랙',rows:[['1','Y070010','주','A','가교수,나교수','상상관310 월2~4M']]}]}
}
const winter=(view,section='A')=>view.sections.Y070010.find(x=>x.term==='WINTER'&&x.section===section)
test('검증한 겨울학기 원본은 중복 저장과 학사 기준 변경을 일으키지 않는다',()=>{
 assert.ok(parseExport(winterFile,base,Date.parse(winterFile.capturedAt)).items.size)
 assert.equal(initial.received,1)
 assert.deepEqual(initial.changes,[])
 assert.equal(version(data,initial),initial)
 assert.deepEqual(project(base,initial).counts,base.counts)
 assert.equal(winter(base).verifiedOn,undefined)
 assert.equal(winter(project(base,initial)).verifiedOn,'2026-12-27')
})
test('동일 분반의 교수·강의실·교시만 갱신하며 이력과 이전 상태를 보존한다',()=>{
 const batch=changed(),next=version(batch,initial),view=project(base,next)
 assert.equal(next.changes.length,1)
 assert.equal(next.changes[0].before.instructor,'신재호,김종찬')
 assert.equal(winter(view).instructor,'가교수,나교수')
 assert.equal(winter(view).time,'상상관310 월2~4M')
 assert.equal(winter(view).verifiedOn,'2026-12-28')
 assert.equal(view.sections.Y070010.find(r=>r.term==='FALL'),base.sections.Y070010.find(r=>r.term==='FALL'))
 assert.equal(version(data,next),next)
 assert.equal(winter(project(base,initial)).instructor,'신재호,김종찬')
 assert.equal(view.counts.sections,3021)
 assert.notEqual(view.revision,base.revision)
})
test('추가 분반, 명시적 폐강, 강사 표기 및 미수록 행을 구분한다',()=>{
 const batch=changed()
 batch.groups[0].rows[0][3]='B'
 batch.groups[0].rows[0][4]='강사'
 const next=version(batch,initial)
 assert.equal(project(base,next).counts.sections,3022)
 assert.equal(winter(project(base,next),'B').instructor,null)
 assert.equal(winter(project(base,next),'B').instructorLabel,'강사')
 assert.ok(winter(project(base,next)))
 const closed=version({capturedAt:'2026-12-28T13:00:00+09:00',groups:[],closed:[[2026,'WINTER','Y070010','주','A']]},next)
 assert.equal(winter(project(base,closed)),undefined)
 assert.equal(project(base,closed).counts.sections,3021)
 assert.equal(closed.changes[0].after,null)
})
test('충돌·누락·다른 학년도·비정상 교시·불명 과목·미래 자료는 일괄 보류한다',()=>{
 for(const modify of [
  b=>b.groups.splice(0),b=>b.groups[0].term='2027년 겨울학기',b=>b.groups[0].rows[0][1]='ZZZ9999',
  b=>b.groups[0].rows[0][5]='강의실 월9~2',b=>b.groups[0].rows[0][5]='상상관310 월3~4,화99',
  b=>b.groups[0].rows[0][5]='',b=>b.groups[0].rows[0][4]='',
  b=>b.groups[0].rows.push(['2','Y070010','주','A','다교수','미래관101 월2~4']),
  b=>b.groups[0].unit='[XXXX] 가상', b=>b.capturedAt=data.capturedAt,
  b=>b.capturedAt='2030-12-31T04:00:00+09:00',b=>b.closed.push([2026,'WINTER','Y070010','주','A'])
 ]){
  const b=changed()
  modify(b)
  assert.throws(()=>version(b,initial),/registrar/)
 }
 assert.equal(winter(base).instructor,'신재호,김종찬')
})
test('한국 시간 기준 신청·정정 1시간, 개강 2주 6시간, 그 외 매일 04시',()=>{
 const at=s=>Date.parse('2026-'+s+':00+09:00')
 assert.equal(cadence('2026-12-27'),24)
 assert.equal(nextCheck(at('12-27T09:00')),at('12-28T04:00'))
 assert.equal(nextCheck(at('08-19T15:40')),at('08-19T16:00'))
 assert.equal(nextCheck(at('09-09T10:45')),at('09-09T16:00'))
 assert.equal(nextCheck(at('11-30T22:01')),at('11-30T23:00'))
})
test('관리자 미리보기는 쓰지 않고, 순서대로 대기 자료를 반영하고 재시작 시 중복하지 않는다',async()=>{
 const batches=[],history=[]
 const db={
  $transaction:f=>f(db),
  async $queryRaw(sql,base,after){
   if(sql[0].includes('RegistrarInbox'))return batches.filter(b=>b.capturedAt>after).map(batch=>({batch}))
   if(sql[0].includes('RegistrarVersion'))return history.length?[{version:history.at(-1)}]:[]
   return []
  },
  async $executeRaw(sql,base,date,text){
   const list=sql[0].includes('RegistrarInbox')?batches:history
   list.push(JSON.parse(text))
  }
 }
 const stamp=Date.now
 Date.now=()=>at
 try{
  await applyDeliveries(db,base,data)
  assert.equal((await enqueue(db,base,changed())).changes,1)
  assert.equal(batches.length,0)
  await enqueue(db,base,changed(),true)
  const closed={capturedAt:'2026-12-28T14:00:00+09:00',groups:[],closed:[[2026,'WINTER','Y070010','주','A']]}
  await enqueue(db,base,closed,true)
  const latest=await applyDeliveries(db,base,data)
  assert.equal(history.length,3)
  assert.equal(winter(project(base,latest)),undefined)
  assert.equal(winter(project(base,history[1])).instructor,'가교수,나교수')
  await applyDeliveries(db,base,data)
  assert.equal(history.length,3)
  await assert.rejects(enqueue(db,base,changed(),true),/older/)
 }finally{Date.now=stamp}
})
