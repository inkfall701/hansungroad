import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {test} from 'node:test'

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const source=read('../ui12/campus-layout.js'),css=read('../ui12/campus-layout.css')
const start=source.indexOf('function simBaseline133('),end=source.indexOf('function prep(){',start)
const render=runInNewContext(source.slice(start,end)+'\nsimBaseline133',{
 esc:s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),
 getIcon:id=>'<svg aria-hidden="true" data-icon="'+id+'"/>'
})
test('트랙변경 전 기준은 현재 두 트랙과 실제 전달된 학점을 표시한다',()=>{
 const list=[['제1트랙','웹공학',18],['제2트랙','기업경영',21]],before=JSON.stringify(list)
 const html=render(list,true)
 assert.match(html,/camp-base-track133/)
 assert.match(html,/웹공학.*<strong>18<\/strong>/)
 assert.match(html,/기업경영.*<strong>21<\/strong>/)
 assert.equal((html.match(/취득 학점<\/small>/g)||[]).length,2)
 assert.doesNotMatch(html,/camp-base-arrow133|변경 후/)
 assert.equal(JSON.stringify(list),before)
 assert.match(render([['제1트랙','<전공>',null]],true),/&lt;전공&gt;.*확인 필요/)
})
test('휴학 전 기준은 현재 학기와 마지막 계획 학기만 연결하고 결과를 꾸며내지 않는다',()=>{
 const html=render([['현재 학기','2026년 겨울 계절학기'],['마지막 계획 학기','2027년 1학기']],false)
 assert.match(html,/camp-base-leave133/)
 assert.match(html,/2026년 겨울 계절학기.*camp-base-arrow133.*2027년 1학기/)
 assert.doesNotMatch(html,/취득 학점|복학 예정|예상 졸업/)
})
test('변경 범위는 계산 전 기준 카드로 한정한다',()=>{
 assert.match(source,/waiting&&!\$one\('#sim-summary',root\)/)
 assert.match(source,/heading\.parentElement\.classList\.add\('camp-base-head133'\)/)
 assert.match(css,/#simpreview.*\.camp-base133/)
 assert.match(css,/\.camp-base-leave133\{grid-template-columns:minmax\(0,1fr\) 26px minmax\(0,1fr\)/)
})
