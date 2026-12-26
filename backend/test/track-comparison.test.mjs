import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const source=readFileSync(new URL('../academic-ui.js',import.meta.url),'utf8')
const code=source.slice(source.indexOf('function trackChangeRows('),source.indexOf('function transfer(preview='))
const entry=(code,id=code)=>({id,code,term:1})
const course=(code,status,extra={})=>({code,name:code,credits:3,year:2026,term:'SPRING',from:'웹공학',previous:'전필',status,...extra})
const compare=(details,entries=[],ctx={})=>{
 const rows=runInNewContext(code+'\ntrackChangeRows',{names:{SPRING:'1학기'},catalog:{},...ctx})
 return JSON.parse(JSON.stringify(rows({details},{entries,tracks:['웹공학','기업경영']},{entries,tracks:['빅데이터','기업경영']})))
}

test('세부 변경은 전공 미인정 예상, 추가 인정, 이수구분 변경, 확인 필요를 분리한다',()=>{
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
