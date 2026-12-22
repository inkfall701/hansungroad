import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {offering13,visibleTerm13,selectAdvice13} from '../ui12/eligibility.mjs'
import {statusOf} from '../programs.mjs'

const course={kind:'COURSE',code:'A',tracks:['T'],catalogYear:2026,credits:3,offeredTerms:['FALL'],equivalenceGroup:'A1',
 assignments:[{active:true,term:'FALL',credits:3,track:'T'}]}
test('V1.3 only current or later accessible slots',()=>{
 assert.deepEqual([3,3.5,4,4.5,5,6].filter(t=>visibleTerm13(t,4,t===6,[5])),[4,4.5])
})
test('V1.3 exact offerings and active sections only',()=>{
 assert.ok(offering13(course,2026,'FALL'))
 assert.equal(offering13(course,2027,'FALL'),null)
 assert.equal(offering13(course,2026,'WINTER'),null)
 for(const change of [{catalogYear:2025},{retired:true},{active:false},{offeredTerms:[]},{legacy:true},{assignments:[]},
 ...[{active:false},{credits:2},{year:2025},{term:'SPRING'}].map(a=>({assignments:[{...course.assignments[0],...a}]}))])
  assert.equal(offering13({...course,...change},2026,'FALL'),null)
})
test('V1.3 advice deduplicates equivalents, respects track and prerequisites',()=>{
 const rows=[course,{...course,code:'B'},{...course,code:'C',equivalenceGroup:'C',prerequisites:['D']}]
 const find=(current,track,skip=[])=>selectAdvice13(rows,{current},2025,[track],new Set(skip)).map(c=>c.code)
 assert.deepEqual(find(4,'T'),['A'])
 assert.deepEqual(find(4,'T',['B']),[])
 assert.deepEqual(find(4,'T',['D']),['A','C'])
 assert.deepEqual(find(4,'X'),[])
 assert.deepEqual(find(6,'T'),[])
})
test('V1.3 stale open notices and unknown dates cannot be recommended',()=>{
 const now=Date.parse('2026-12-22T12:00:00+09:00')
 const p={start:'2026-12-01',end:'2026-12-31',first:'2026-12-15',last:'2027-01-01',status:'OPEN'}
 assert.equal(statusOf(p,now),'snapshot-open')
 for(const change of [{listed:false},{last:'2026-12-21'},{end:'2026-12-22T11:59:59+09:00'},{start:'2026-12-24'},{last:''},{first:undefined},{status:'CLOSED'}])
  assert.notEqual(statusOf({...p,...change},now),'snapshot-open')
})
test('V1.3 history labels do not alter raw states',()=>{
 const {progressMark}=runInNewContext(readFileSync(new URL('../ui12/history.js',import.meta.url),'utf8')+'\n;({progressMark})')
 for(const key of ['done','doing','planned','failed','held','pending','new']){
  const item=Object.freeze({key})
  assert.ok(progressMark(item).includes(key==='done'?'이수완료':key==='doing'?'수강 중':'미이수'))
 }
})
test('V1.3 portal build contains one recommendation page, simplified history and portal links',()=>{
 const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url)))
 const text=Object.values(files).join('\n')
 for(const fragment of ['아직 선택한 학기의 교육과정이 공개되지','scope13','state13','/ko/certificate/national','function offering13('])assert.ok(text.includes(fragment),fragment)
 assert.equal(text.split('function page12(').length,2)
 assert.doesNotMatch(files['src/decision.js'],/function rank32\(/)
})
