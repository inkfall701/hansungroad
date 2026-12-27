import {test} from 'node:test'
import assert from 'node:assert/strict'
import {boards,parseBoard,extract,deadline71,classifyTitle} from '../career-listings.mjs'
import {exams,nextMarket,parseExam,snapshot} from '../career-market.mjs'
const kr=boards[0],lever=boards.find(s=>s.api==='lever')
const now=Date.parse('2026-12-27T12:00:00+09:00')
const day=86400000
test('기술 분야명보다 실제 직무를 우선한다',()=>{
 assert.equal(classifyTitle('AI Investment & Strategy Analyst'),'finance')
 assert.equal(classifyTitle('AI Native Full Stack Engineer'),'full')
 assert.equal(classifyTitle('AI Business Development'),'global')
 assert.equal(classifyTitle('Senior Product Manager - TFM & AI Agent'),'product')
 assert.equal(classifyTitle('전장 설계 엔지니어 - 자율주행특수차량'),'circuit')
 assert.equal(classifyTitle('기구 설계 엔지니어 - 자율주행특수차량'),'robot')
 assert.equal(classifyTitle('보안정책 담당자'),'security')
})
const gh={id:42,internal_job_id:30,location:{name:'Seoul, South Korea'},title:'[Platform] Backend Engineer',
 content:'&lt;h3&gt;자격 요건&lt;/h3&gt;&lt;li&gt;Java 또는 Python 및 SQL 개발 경험&lt;/li&gt;'+
 '&lt;h3&gt;우대사항&lt;/h3&gt;&lt;p&gt;AWS, SQLD 자격증 우대&lt;/p&gt;<h3>채용 절차</h3>Git Linux',
 absolute_url:'https://unknown.invalid/42'}
test('국내 게시물의 원문만 연결하고 기업 내부 공고 번호로 중복을 제거한다',()=>{
 const jobs=[gh,{...gh,id:43},{...gh,id:44,location:{name:'Tokyo, Japan'},internal_job_id:44},
  {...gh,id:45,title:'인재풀 등록 - Backend',internal_job_id:45},{...gh,id:46,title:'Backend Engineer (~12/26 마감)',internal_job_id:46}]
 const rows=parseBoard(kr,{jobs},now)
 assert.equal(rows.length,1)
 assert.equal(rows[0].url,'https://job-boards.greenhouse.io/krafton/jobs/42')
 assert.equal(rows[0].area,'backend')
 assert.deepEqual(rows[0].certificates.preferred,['SQLD'])
 assert.deepEqual(rows[0].skills.preferred,['AWS'])
 assert.deepEqual(rows[0].skills.required.sort(),['Java','Python','SQL'])
 assert.ok(!JSON.stringify(rows).includes('unknown.invalid'))
 assert.throws(()=>parseBoard(kr,{jobs,meta:{total:55}},now))
 assert.deepEqual(parseBoard(kr,{jobs:[]},now),[])
})
test('Lever 자격요건과 우대 항목, 설명 부분을 섞지 않는다',()=>{
 const [job]=parseBoard(lever,[{id:'6ad25e58-9136-400c-86e4-ccb408162b59',text:'Security Engineer',
 categories:{location:'Korea (Seoul)'},descriptionPlain:'우리 회사 소개 SQLD',
 lists:[{text:'What You Bring',content:'<li>Linux and Python</li>'},{text:'Nice to have',content:'CISSP or CISA'}]}])
 assert.equal(job.area,'security')
 assert.deepEqual(job.skills.required.sort(),['Linux','Python'])
 assert.deepEqual(job.certificates.preferred.sort(),['CISA','CISSP'])
 assert.equal(job.certificates.required.length,0)
 const data=extract('<h3>주요 업무</h3>JavaScript / React <h3>이런 경험을 가진 분과 함께 성장하고 싶습니다! (필수요건)</h3> C++ 및 SQLD <h3>우대 요건</h3>AWS 자격증 불필요')
 assert.deepEqual(data.skills.work,['JavaScript','React'])
 assert.deepEqual(data.skills.required,['C++'])
 assert.deepEqual(data.certificates.required,['SQLD'])
 assert.deepEqual(data.skills.preferred,[])
})
test('명시한 한국 시간 마감과 06시 15분 갱신 기준을 지킨다',()=>{
 assert.equal(nextMarket(now),Date.parse('2026-12-28T06:15:00+09:00'))
 assert.equal(deadline71('백엔드 모집 (~12/27 13:10)','',now),Date.parse('2026-12-27T13:10:00+09:00'))
 assert.equal(deadline71('백엔드','접수 마감일 2027.01.04',now),Date.parse('2027-01-04T23:59:59+09:00'))
 assert.equal(deadline71('일반 채용','',now),null)
})
test('자격 기관이 확인되는 해당 종목만 채택하고 시험 시간과 유효 기간은 분리한다',()=>{
 const subject=exams[0]
 assert.throws(()=>parseExam(subject,'국가자격 종목별 상세정보 전기기사 시행기관 한국산업인력공단'))
 assert.equal(parseExam(subject,'국가자격 종목별 상세정보 <h3>정보처리기사</h3> 시행기관 <span>한국산업인력공단</span>')[0].detail,'시행기관 한국산업인력공단')
 const data=exams.find(s=>s.id==='data-engineer')
 assert.equal(parseExam(data,'Professional Data Engineer 시험 소요 시간: 2시간 유효 기간: 2년')[0].detail,'시험 2시간 · 유효기간 2년')
})
test('수집 실패는 출처별로 처리하며 철회·마감·유효기간 초과 자료를 배제한다',()=>{
 const cache=new Map([[kr.id,{at:now-day,rows:[{title:'old',expires:now},{title:'live',expires:null}]}],
 [exams[0].id,{at:now-3*day,rows:[{name:'정보처리기사'}]}]])
 const view=t=>snapshot(cache,new Set([kr.id]),t)
 assert.deepEqual(view(now).jobs.map(r=>r.title),['live'])
 assert.equal(view(now).jobs[0].stale,true)
 assert.equal(view(now+2*day).jobs.length,0)
 assert.equal(view(now+2*day).certs.length,1)
 assert.equal(view(now+22*day).certs.length,0)
 cache.set(kr.id,{at:now,rows:[]})
 assert.equal(view(now).jobs.length,0)
})
