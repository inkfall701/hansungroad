import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {material,describe,makeRules,tracks} from '../school.mjs'
import {policies} from '../academics.mjs'
import {progress,browserProgress} from '../guide.mjs'
import {transferCredits,transferDirectory as directory} from '../transfer.mjs'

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
 const [cards,other]=html.split('<section class="sim-ledger" data-slot="0">')
 const [,first,second]=cards.split('class="card track23-panel"')
 assert.match(first,/제1트랙.*웹공학 → 빅데이터[\s\S]*?증감.*-3<em>학점[\s\S]*?23.1% → 15.4%/)
 assert.match(first,/제1트랙 변경 과목[\s\S]*?제외과목[\s\S]*?일반선택/)
 assert.doesNotMatch(first,/신규과목|확인과목/)
 assert.match(second,/제2트랙.*경영 → 기업경영[\s\S]*?증감.*\+3<em>학점[\s\S]*?15.4% → 23.1%/)
 assert.match(second,/제2트랙 변경 과목[\s\S]*?신규과목/)
 assert.doesNotMatch(second,/제외과목|확인과목/)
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
 assert.equal(same.match(/과목 변경 없음/g).length,1)
 assert.match(same,/제1트랙 인정 유지 과목[\s\S]*?알고리즘/)
 assert.doesNotMatch(html,/인정 유지 과목/)
})
test('계획 과목과 이수 과목의 변경은 중복되지 않고 공통 과목은 보류한다',()=>{
 const entries=['계획','공통','유지'].map(c=>entry(c))
 const ctx={catalog:Object.fromEntries(entries.map(({code})=>[code,{name:code,cr:3,tracks:code==='공통'?['웹공학','기업경영']:['웹공학']}])),
  status:()=>'planned',statusLabel:()=>'계획',calendarLabel:()=>'',classify:(c,p)=>p.tracks[0]==='웹공학'?'전선':'일반선택'}
 const rows=compare([course('유지','major',{from:'기업경영',to:'기업경영',category:'전필'})],entries,ctx)
 assert.deepEqual(rows.map(r=>[r.code,r.fromIndex,r.toIndex]),[['계획',0,-1],['공통',-1,1]])
})

test('제1트랙만 변경 시 과목 표는 첫 번째 카드 안에 있고 제2트랙은 별도로 유지된다',()=>{
 const details=[course('자료구조','converted',{reason:'동일 코드 없음'})]
 const html=render(plan(['웹공학','경영']),plan(['데이터','경영']),{before:[stats(42),stats(0)],after:[stats(39),stats(0)],details})
 assert.equal(html.match(/class="track23-meter"/g).length,2)
 assert.match(html,/100% → 100%/)
 assert.equal(html.match(/<table /g).length,1)
 assert.match(html,/<div class="track23-grid">[\s\S]*?data-slot="1">[\s\S]*?<table aria-label="제1트랙 변경 과목"[\s\S]*?<\/table>\s*<\/section>\s*<\/section><section class="card track23-panel" data-slot="2">/)
 assert.match(html,/제2트랙[\s\S]*?인정이 유지되는 이수 과목이 없어요/)
 assert.doesNotMatch(html,/sim-ledgers/)
 assert.match(html,/교과목.*학점.*변경 전.*변경 후.*변경 근거/)
 assert.match(html,/전공 미인정 예상[\s\S]*?자료구조[\s\S]*?ct-major-required[\s\S]*?일반선택[\s\S]*?동일 코드 없음/)
 assert.doesNotMatch(html,/제2트랙 변경 과목|<details/)
 const unconfirmed=render(plan(['웹공학','경영']),plan(['데이터','경영']))
 assert.doesNotMatch(unconfirmed,/NaN|undefined|변경 없음|track23-meter|<table /)
})

test('제2트랙 변경 표는 제1트랙 아래로 넘어가지 않는다',()=>{
 const details=[course('과목A','converted',{from:'경영'})]
 const html=render(plan(['웹공학','경영']),plan(['웹공학','기업경영']),{before:[stats(6),stats(3)],after:[stats(6),stats(0)],details})
 const [,first,second]=html.split('class="card track23-panel"')
 assert.match(first,/인정이 유지되는 이수 과목이 없어요/)
 assert.doesNotMatch(first,/과목A|<table /)
 assert.match(second,/제2트랙[\s\S]*?증감.*-3<em>학점[\s\S]*?<table aria-label="제2트랙 변경 과목"[\s\S]*?과목A[\s\S]*?<\/table>\s*<\/section>\s*<\/section>\s*<\/div>/)
})

test('유지한 트랙의 취득 과목은 이수구분별로 표시하고 추가 인정과 확인 필요는 구분한다',()=>{
 const same=(code,category)=>course(code,'major',{from:'경영',to:'경영',previous:category,category})
 const details=[same('기초','전기'),same('필수','전필'),same('<선택>','전선'),
  course('공통이동','major',{to:'경영',category:'전선'}),course('보류','review',{from:'경영'}),
  course('구분변경','major',{from:'경영',to:'경영',previous:'전필',category:'전선'})]
 const html=render(plan(['웹공학','경영']),plan(['데이터','경영']),{before:[stats(3),stats(15)],after:[stats(0),stats(15)],details},{SPRING:'1학기'})
 const [,first,second]=html.split('class="card track23-panel"')
 assert.doesNotMatch(first,/인정 유지 과목/)
 const [changes,kept]=second.split('aria-label="제2트랙 인정 유지 과목"')
 assert.match(changes,/공통이동/)
 assert.match(changes,/구분변경/)
 assert.match(changes,/보류/)
 assert.match(changes,/증감<\/small><strong>0<em>학점/)
 assert.doesNotMatch(kept,/공통이동|구분변경|보류|과목 변경 없음|<선택>/)
 assert.match(kept,/전공필수 \(전필\)[\s\S]*?필수 · 2026년 1학기[\s\S]*?전공선택 \(전선\)[\s\S]*?&lt;선택>[\s\S]*?전공기초 \(전기\)/)
 assert.equal(kept.match(/>인정 유지<\/span>/g).length,3)
})
test('모든 등록 트랙과 비표준 학과명, 과거 편성, 동명 학부의 편성 코드를 찾는다',()=>{
 for(const year of [2017,2022,2025,2026]){
  const {ids}=directory(policies,year,tracks)
  assert.equal(ids.length,tracks.length)
  for(const [i,id] of ids.entries()){
   assert.ok(id,tracks[i]+' '+year)
   assert.equal(policies.coverage.units[id].replace(/트랙$/,''),tracks[i])
  }
 }
 const {ids,candidates}=directory(policies,2025,['컴퓨터공학부','글로컬역사','역사문화큐레이션','C&C School','이민·다문화'])
 assert.deepEqual(Array.from(ids),['V020','P015','P019','M020','P026'])
 assert.deepEqual(Array.from(candidates[0]),['K170','V020'])
 assert.equal(directory(policies,2025,['없는 전공']).ids[0],'')
})
test('컴퓨터공학부와 글로컬역사 조합은 학부제 편성표를 합산하지 않으며 합계가 두 카드와 일치한다',()=>{
 const p={id:'p',tracks:['웹공학','기업경영'],entries:[],leave:[]}
 const q=plan(['컴퓨터공학부','글로컬역사'])
 const history=['CTE0002','V020001','V020002','V020004','CTS0009'].map(code=>({code,term:code==='V020004'?2:1,grade:'B0',status:'done'}))
 const state={active:p.id,plans:[p],profile:{entry:2025,current:4},timelineBase:2025,history}
 const items=material().map(describe).filter(c=>history.some(h=>c.code===h.code))
 const rules=makeRules(2025),stats=progress(state,items,rules)
 const args={state,items,rules,stats,coverage:policies.coverage}
 const r=transferCredits({...args,targets:directory(policies,2025,q.tracks).ids})
 assert.deepEqual(r.before.map(t=>t.earned),[12,3])
 assert.deepEqual(r.after.map(t=>t.earned),[9,0])
 assert.equal(r.recognized,r.after.reduce((sum,t)=>sum+t.earned,0))
 assert.equal(r.details.find(x=>x.code==='CTE0002').status,'converted')
 assert.equal(r.details.find(x=>x.code==='V020004').status,'major')
 for(const [newTracks,index,expected] of [[['컴퓨터공학부','기업경영'],1,1],[['웹공학','글로컬역사'],0,4]]){
  const report=transferCredits({...args,targets:directory(policies,2025,newTracks).ids})
  const html=render(p,plan(newTracks),report,{SPRING:'1학기',FALL:'2학기'})
  const card=html.split('class="card track23-panel"')[index+1]
  assert.ok(card.includes('제'+(index+1)+'트랙 인정 유지 과목'))
  assert.equal(card.match(/>인정 유지<\/span>/g).length,expected)
  assert.equal(report.before[index].earned,report.after[index].earned)
  assert.doesNotMatch(card,/과목 변경 없음|<details/)
 }
 const legacy=transferCredits({...args,targets:['K170','P015']})
 assert.equal(legacy.details.find(x=>x.code==='CTE0002').status,'major')
 assert.equal(legacy.details.find(x=>x.code==='V020004').status,'converted')
 const html=render(p,q,r,{SPRING:'1학기',FALL:'2학기'})
 assert.match(html,/컴퓨터공학부[\s\S]*?12<em>학점.*9<em>학점.*-3<em>학점/)
 assert.match(html,/기업경영 → 글로컬역사[\s\S]*?3<em>학점.*0<em>학점.*-3<em>학점/)
 assert.doesNotMatch(html,/<strong>—/)
})
test('이름만 바뀌거나 양쪽 모두 0학점일 때도 변경 전후와 증감을 숫자로 표시한다',()=>{
 const p=plan(['웹공학','기업경영']),q=plan(['컴퓨터공학부','글로컬역사'])
 for(const n of [0,12]){
  const pair=[stats(n),stats(0)]
  const html=render(p,q,{before:pair,after:pair,details:[]})
  assert.equal(html.match(/증감<\/small><strong>0<em>학점/g).length,2)
  assert.equal(html.match(/<strong>\d+<em>학점/g).length,6)
  assert.equal(html.match(/과목 변경 없음/g).length,2)
 }
 const initial=render(p,q,null,{},[{credit:[3,0]},{credit:[3,0]}])
 assert.match(initial,/임시 집계/)
 assert.equal(initial.match(/증감<\/small><strong>0<em>학점/g).length,2)
})

test('로드맵 인정 비교는 원래 트랙과 최종 이수만 사용하고 AI·졸업 계산과 같은 학점을 쓴다',()=>{
 const items=material().map(describe)
 const h=(code,term=1)=>({code,term,status:'done',grade:'B0'})
 const history=[h('CTE0001'),{...h('V021005'),assignedTrack:'모바일소프트웨어'},h('V022005'),h('V020010',2.5),h('GEN0925'),h('CTE0001',3),h('V020001',11),h('V020002'),{...h('V020002',3),status:'failed',grade:'F'},{...h('V020003',9),status:'doing'}]
 const state={profile:{entry:2022,current:9,track1:'사이버보안',track2:'모바일소프트웨어'},history,timelineBase:2022,active:'p',plans:[{tracks:['사이버보안','빅데이터'],id:'p',entries:[],leave:[],roadmap98:true}]}
 const courses=items.filter(c=>history.some(h=>h.code===c.code)),rules=makeRules(2022)
 const snapshot=JSON.stringify(state)
 const stats=progress(state,courses,rules)
 const delta=stats.roadmapChange
 assert.deepEqual(delta.before,[0,9])
 assert.deepEqual(delta.after,[0,6])
 assert.deepEqual(stats.credit,delta.after)
 assert.deepEqual(stats.req,[0,3])
 assert.deepEqual(delta.electives,[3,3])
 assert.equal(delta.pending,3)
 assert.equal(delta.unknown,0)
 assert.equal(delta.earned,15)
 assert.equal(stats.total,delta.earned)
 assert.equal(delta.rows.CTE0001.term,3)
 assert.equal(delta.rows.CTE0001.from,'모바일소프트웨어')
 assert.equal(delta.rows.CTE0001.to,'빅데이터')
 assert.equal(delta.rows.CTE0001.changed,true)
 assert.equal(delta.rows.V021005.before,'전필')
 assert.equal(delta.rows.V021005.after,'일선')
 assert.equal(delta.rows.V022005.before,'일선')
 assert.equal(delta.rows.V022005.after,'전필')
 assert.equal(delta.rows.V020010.review,true)
 assert.deepEqual(Object.keys(delta.rows).sort(),['CTE0001','V020010','V021005','V022005'])
 const calc=runInNewContext(browserProgress()+'\nacademic121')
 assert.deepEqual(structuredClone(calc(state,courses,rules)),stats)
 assert.equal(JSON.stringify(state),snapshot)
 const plan=state.plans[0]
 plan.tracks=['빅데이터','']
 const single=progress(state,courses,rules)
 assert.equal(single.targets.program,'심화전공')
 assert.deepEqual(single.credit,[6,0])
 assert.deepEqual(single.credit,single.roadmapChange.after)
 plan.tracks=['사이버보안','모바일소프트웨어']
 assert.equal(progress(state,courses,rules).roadmapChange,undefined)
 plan.tracks.reverse()
 const switched=progress(state,courses,rules).roadmapChange.rows.V021005
 assert.deepEqual([switched.start,switched.end,switched.changed],[1,0,true])
 state.profile.track1=''
 assert.equal(progress(state,courses,rules).roadmapChange,undefined)
})
