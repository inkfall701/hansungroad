import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const source=readFileSync(new URL('../ui12/simulation-view.js',import.meta.url),'utf8')
const code=source.slice(source.indexOf('function trackChangeRows('))
const entry=(code,id=code)=>({id,code,term:1})
const course=(code,status,extra={})=>({code,name:code,credits:3,year:2026,term:'SPRING',from:'웹공학',previous:'전필',status,...extra})
const compare=(details,entries=[],ctx={})=>{
 const rows=runInNewContext(code+'\ntrackChangeRows',{catalog:{},...ctx})
 return JSON.parse(JSON.stringify(rows({details},{entries,tracks:['웹공학','기업경영']},{entries,tracks:['빅데이터','기업경영']},{SPRING:'1학기'})))
}

test('트랙별 비교는 전공 미인정 예상, 추가 인정, 이수구분 변경, 확인 필요를 분리한다',()=>{
 const rows=compare([
  course('L','converted',{reason:'대상 전공에 동일 코드 없음'}),
  course('R','review',{reason:'수강 연도 확인'}),
  course('P','promoted',{from:null,previous:'일선',to:'빅데이터',category:'전선'}),
  course('C','major',{to:'빅데이터',category:'전선'}),
  course('K','major',{to:'웹공학',category:'전필'}),
  course('G','general'),course('E','elective')
 ])
 assert.deepEqual(rows.map(x=>x.kind),['loss','review','gain','change'])
 assert.deepEqual(rows.map(x=>x.after),['일반선택','확인 필요','빅데이터 전선','빅데이터 전선'])
 assert.equal(rows[0].when,'2026년 1학기')
 assert.equal(rows[0].reason,'대상 전공에 동일 코드 없음')
 assert.equal(rows[2].before,'일반선택')
 assert.deepEqual(compare([]),[])
})

test('계획에 없는 취득 과목도 표시하고, 학점 변동이 없는 계획 과목과 재수강을 중복 집계하지 않는다',()=>{
 const entries=[entry('L'),entry('L','again'),entry('A'),entry('N')]
 const rows=compare([course('L','converted'),course('B','converted')],entries,{
  catalog:{A:{name:'예정 과목',cr:3},N:{name:'유지 과목',cr:3}},
  classify:(c,p)=>c.name==='유지 과목'?'전필':p.tracks[0]==='웹공학'?'전선':'일반선택',
  status:()=>'planned',statusLabel:()=>'계획',calendarLabel:()=>'2026년 1학기'
 })
 assert.deepEqual(rows.map(x=>[x.kind,x.code]),[['loss','L'],['loss','B'],['plan','A']])
 assert.equal(rows.filter(x=>x.kind==='loss').reduce((s,x)=>s+x.credits,0),6)
 assert.match(rows.at(-1).reason,/현재 취득 학점에는 포함되지/)
})

const render=runInNewContext(code+'\ntrackImpactCards16',{esc:v=>String(v).replaceAll('<','&lt;'),catalog:{}})
const plan=tracks=>({tracks,entries:[]})
const stats=earned=>({earned,goal:39,req:0,foundation:0,gap:39-earned})
test('트랙별 취득 인정은 원장 기준으로 보여주고 미확정 과목은 임의 배정하지 않는다',()=>{
 const report={before:[stats(9),stats(6)],after:[stats(6),stats(9)],converted:3,pending:3,details:[
  course('제외과목','converted'),course('신규과목','promoted',{from:null,previous:'일선',to:'기업경영',category:'전필'}),
  course('<확인과목>','review',{from:null})]}
 const html=render(plan(['웹공학','경영']),plan(['빅데이터','기업경영']),report)
 const [cards,ledgers]=html.split('class="sim-ledgers"')
 const [,first,second]=cards.split('class="card track23-panel"')
 const [,one,two,other]=ledgers.split('class="sim-ledger"')
 assert.match(first,/제1트랙.*웹공학 → 빅데이터[\s\S]*?증감.*-3<em>학점[\s\S]*?23.1% → 15.4%/)
 assert.match(one,/제1트랙 변경 과목[\s\S]*?제외과목[\s\S]*?일반선택/)
 assert.doesNotMatch(one,/신규과목|확인과목/)
 assert.match(second,/제2트랙.*경영 → 기업경영[\s\S]*?증감.*\+3<em>학점[\s\S]*?15.4% → 23.1%/)
 assert.match(two,/제2트랙 변경 과목[\s\S]*?신규과목/)
 assert.doesNotMatch(two,/제외과목|확인과목/)
 assert.match(other,/트랙 배정 미확정[\s\S]*?&lt;확인과목/)
 assert.doesNotMatch(html,/<확인과목>|<details/)
})
test('트랙 순서 교체 시 같은 과목의 이동을 양쪽에 표시하고 취득 학점은 한 번만 인정한다',()=>{
 const details=[course('알고리즘','major',{to:'웹공학',category:'전필'})]
 const html=render(plan(['웹공학','경영']),plan(['경영','웹공학']),{before:[stats(3),stats(0)],after:[stats(0),stats(3)],details})
 assert.match(html,/제2트랙으로 이동[\s\S]*?제1트랙에서 이동/)
 assert.equal(html.match(/<b>알고리즘<\/b>/g).length,2)
 assert.doesNotMatch(html,/전공 미인정 예상|전공 인정 추가/)
 const same=render(plan(['웹공학','경영']),plan(['웹공학','기업경영']),{before:[stats(3),stats(0)],after:[stats(3),stats(0)],details})
 assert.equal(same.match(/과목 변경 없음/g).length,2)
})
test('계획 과목과 이수 과목의 변경은 중복되지 않고 공통 과목은 보류한다',()=>{
 const entries=['계획','공통','유지'].map(c=>entry(c))
 const ctx={catalog:Object.fromEntries(entries.map(({code})=>[code,{name:code,cr:3,tracks:code==='공통'?['웹공학','기업경영']:['웹공학']}])),
  status:()=>'planned',statusLabel:()=>'계획',calendarLabel:()=>'',classify:(c,p)=>p.tracks[0]==='웹공학'?'전선':'일반선택'}
 const rows=compare([course('유지','major',{from:'기업경영',to:'기업경영',category:'전필'})],entries,ctx)
 assert.deepEqual(rows.map(r=>[r.code,r.fromIndex,r.toIndex]),[['계획',0,-1],['공통',-1,1]])
})

test('한 트랙만 변경 시 요약은 두 개, 과목 표는 하나이며 이수구분과 근거는 바로 보인다',()=>{
 const details=[course('자료구조','converted',{reason:'동일 코드 없음'})]
 const html=render(plan(['웹공학','경영']),plan(['데이터','경영']),{before:[stats(42),stats(0)],after:[stats(39),stats(0)],details})
 assert.equal(html.match(/class="track23-meter"/g).length,2)
 assert.match(html,/100% → 100%/)
 assert.equal(html.match(/<table /g).length,1)
 assert.match(html,/교과목.*학점.*변경 전.*변경 후.*변경 근거/)
 assert.match(html,/전공 미인정 예상[\s\S]*?자료구조[\s\S]*?ct-major-required[\s\S]*?일반선택[\s\S]*?동일 코드 없음/)
 assert.doesNotMatch(html,/제2트랙 변경 과목|<details/)
 const unconfirmed=render(plan(['웹공학','경영']),plan(['데이터','경영']))
 assert.doesNotMatch(unconfirmed,/NaN|undefined|변경 없음|track23-meter|<table /)
})
