import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {startRegistrar} from './registrar-source.mjs'
import {jobs} from './guide.mjs'
import {indexHandbooks,departmentalNotes,enrollmentNotes} from './handbooks.mjs'

const file=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'))
const raw=file('academic-evidence.json')
const curriculum=file('curriculum-2026.json')
const {year,asOf,scope,identical,unknown,held,spring2026}=raw
const officialDescriptions={},officialCards={},officialDirectory={}
const courseSources=file('course-sources.json')
const normalized=s=>s.normalize('NFKC').replace(/[^가-힣a-z0-9]/gi,'').toLowerCase()
const sourceLinks=new Set()
for(const [group,out] of [['descriptions',officialDescriptions],['cards',officialCards],['directory',officialDirectory]]){
 for(const [code,[title,credits,url]] of Object.entries(courseSources[group])){
  const allowed=group==='directory'
   ?/^https:\/\/(?:www\.)?hansung\.ac\.kr\/(?:Engineering|Design|SclScn|HmnArt|CreCon|futureplus)\/\d+\/subview\.do$/
   :/^https:\/\/(?:www\.)?hansung\.ac\.kr\/curriculum\/(?:Engineering|Design|SclScn|HmnArt|CreCon|futureplus)\/\d+\/\d+\/artclView\.do$/
  if(!allowed.test(url)||officialDescriptions[code]||officialCards[code]||sourceLinks.has(url)||!normalized(title)||!(credits>0)||
    !curriculum.courses[code]?.some(([,,name,,points])=>normalized(name)===normalized(title)&&credits===points))
   throw Error('Recheck course source '+code)
  out[code]=url
  if(group!=='directory')sourceLinks.add(url)
 }
}
// Descriptive prerequisites provide context and never control registration or graduation.
const prerequisites={Y040011:'Y040006'}
for(const [code,before] of Object.entries(prerequisites)){
 if(!officialDescriptions[code]||!curriculum.courses[before]?.some(r=>r[2]==='암호학의 기초'))
  throw Error('Recheck prerequisite '+code)
}
// A dated registrar table is not a blanket transfer entitlement for another year.
const regularSections=new Map()
const {crossIndex,handbooks,counts:handbookCounts}=indexHandbooks(file('handbooks.json'),spring2026,curriculum,raw.sections)
const sources={
 time:'https://info.hansung.ac.kr/jsp_21/student/kyomu/siganpyo_aui.jsp',
 groups:'https://info.hansung.ac.kr/jsp_21/student/kyomu/kyokwamok_aui.jsp',
 rules:'https://www.hansung.ac.kr/bbs/hansung/143/80716/download.do#page=29',
 selection:'https://www.hansung.ac.kr/bbs/hansung/2127/222872/artclView.do',
 warning:'https://www.hansung.ac.kr/hansung/6232/subview.do',
 limit:'https://www.hansung.ac.kr/hansung/6226/subview.do',
 seasonal:'https://www.hansung.ac.kr/hansung/6240/subview.do',
 credit:'https://www.hansung.ac.kr/bbs/hansung/2127/224652/artclView.do'
}
// Editorial learning objectives. They never act as enrollment restrictions or official syllabi.
const lessons={
 CTE0001:'조건문·반복문과 함수를 조합해 입력을 처리하고 프로그램의 동작을 점검합니다.',
 CTE0002:'HTML과 CSS로 문서 구조와 화면을 만들고 사용자 입력을 처리합니다.',
 V020001:'클래스와 객체의 책임을 분리해 작은 프로그램을 설계합니다.',
 V020007:'상속과 다형성을 활용하고 기존 코드를 확장하는 방법을 연습합니다.',
 V020002:'스택·큐·트리·그래프를 구현하고 탐색과 삽입 비용을 비교합니다.',
 V020006:'확률분포와 표본의 특성으로 데이터의 불확실성을 해석합니다.',
 V020009:'벡터와 행렬의 연산, 선형변환과 연립방정식을 다룹니다.',
 V020010:'정렬·탐색과 그래프 문제를 풀고 시간·공간 복잡도를 비교합니다.',
 V020012:'데이터 간 관계를 테이블로 설계하고 SQL로 조회와 갱신을 연습합니다.',
 V020014:'프로세스의 실행 순서와 메모리·파일 관리 원리를 익힙니다.',
 V020016:'프로세스와 파일을 다루는 운영체제 인터페이스를 익힙니다.',
 V020017:'클라이언트와 서버 간 메시지 처리, 연결 관리와 오류 대응을 연습합니다.',
 V020020:'접근 권한, 개인정보 보호와 안전한 서비스 설계를 학습합니다.',
 V021004:'모바일 화면의 생명주기와 사용자 입력, 데이터 표시를 실습합니다.',
 V021005:'iOS 환경에서 화면 구성과 앱 상태 관리를 연습합니다.',
 V021006:'모바일 앱의 통신과 데이터 저장을 하나의 흐름으로 연결합니다.',
 V022003:'표본을 정리하고 분류·군집화 결과의 타당성을 평가합니다.',
 V022004:'업무 규칙을 데이터 모델과 제약조건으로 옮기고 정규화를 적용합니다.',
 V022005:'많은 양의 데이터를 정리하고 변환·집계하는 코드를 작성합니다.',
 V022009:'문제를 모델로 표현하고 학습 결과와 오차를 비교합니다.',
 V024003:'화면의 동작과 요청·응답을 연결해 웹 서비스를 구현합니다.',
 V024004:'서버 라우팅과 입력 검증, 데이터 저장을 연습합니다.',
 V024005:'프레임워크의 구성 요소로 웹 서비스를 나누어 구현합니다.',
 V024006:'웹 애플리케이션의 구성 요소를 통합하고 테스트합니다.',
 V040007:'리눅스에서 C 프로그램을 작성하고 빌드·실행 과정을 확인합니다.',
 V040018:'계층별 네트워크 구성과 장치 간 패킷 전달 원리를 익힙니다.',
 R010014:'거래를 기록하고 재무제표에 반영되는 과정을 익힙니다.',
 R010057:'고객군을 나누고 제품과 시장의 특성을 분석합니다.',
 R010059:'정보 탐색부터 구매에 이르는 소비자의 선택 과정을 분석합니다.',
 T020078:'서체와 자간, 여백을 조절해 정보의 위계를 표현합니다.',
 T02C016:'디자인 문제를 정의하고 시안을 제작해 피드백을 반영합니다.',
 T02C017:'시안을 발전시켜 결과물을 완성하고 설계 의도를 발표합니다.',
 W050022:'사용자 경험 사례를 분석해 화면의 불편과 개선 기회를 찾습니다.',
 W050039:'인터뷰와 사용성 평가로 사용자 요구를 확인합니다.',
 V030051:'공학 문제를 수식으로 모델링하고 해를 해석합니다.',
 V031014:'전압과 전류 관계를 이용해 기본 회로를 해석합니다.',
 V030055:'교류와 주파수에 따른 회로의 동작을 분석합니다.',
 V036004:'요구 하중과 강도를 고려해 기계 요소를 설계합니다.'
}
const paths=[
 ['API 설계·SQL·성능 측정','CTE0001 V020002 V020010 V020012 V022004 V024004'],
 ['통계·데이터 전처리·모델 평가','V020006 V020009 V022005 V022003 V022009'],
 ['운영체제·네트워크·접근 통제','V040007 V020014 V040018 V020020'],
 ['UI 구현·상태 관리·서버 통신','CTE0002 V024003 V024005 V021004 V021005 V021006'],
 ['사용자 조사·시각화·사용성 평가','W050039 W050022 T020078 T02C016 T02C017'],
 ['시장 조사·고객 분석·재무 해석','R010057 R010059 R010014'],
 ['수학적 모델링·회로 해석·기계 설계','V030051 V031014 V030055 V036004']
]
const careers=jobs.map(([job,,,,certificate,project],i)=>({job,skills:paths[i][0],codes:paths[i][1].split(' '),certificate,project}))
const chains=[
 'CTE0001 V020002 V020010','CTE0001 V020001 V020007','V020012 V022004',
 'CTE0002 V024003 V024004','V024003 V024005 V024006','V020006 V022003','V020009 V022009',
 'V040007 V020016','V040018 V020017','V020014 V020020','V021004 V021006','V021005 V021006',
 'R010057 R010059','T02C016 T02C017','V031014 V030055','V020001 V021004','V020012 V024004'
]
const edges=chains.flatMap(line=>line.split(' ').slice(1).map((code,i)=>[line.split(' ')[i],code]))
const gates={V021:'CTE0001',V022:'CTE0001',V023:'CTE0002',V024:'CTE0002'}
const membership=new Map(),safe=new Map()
for(const [key,members] of Object.entries(identical))for(const code of Object.keys(members)){
 if(!membership.has(code))membership.set(code,[])
 membership.get(code).push(key)
}
// Do not take transitive closure across overlapped lists, or change the English groups.
export function deriveGroups(items){
 const catalog=new Map(items.filter(c=>c.kind==='COURSE').map(c=>[c.code,c]))
 const result=new Map()
 for(const [id,rows] of Object.entries(identical)){
  const codes=Object.keys(rows).filter(k=>catalog.has(k))
  if(codes.length<2||codes.some(k=>membership.get(k).length!==1||catalog.get(k).equivalenceGroup||
    catalog.get(k).name.replaceAll(' ','')!==rows[k].replaceAll(' ','')))continue
  for(const code of codes)result.set(code,'HSU-EQ-'+id)
 }
 return result
}
const names=Object.fromEntries(Object.entries(curriculum.courses).filter(([,rows])=>rows[0][2]!=='null').map(([code,rows])=>[code,rows[0][2]]))
// The registrar lists a section under every eligible department. Match only the
// exact semester, course, day/night mode and section, never a course name alone.
const faculty=file('section-instructors-2026.json')
if(faculty.year!==year||faculty.source!==sources.time||!/^\d{4}-\d{2}-\d{2}$/.test(faculty.verifiedOn))throw Error('Invalid registrar snapshot')
const facultyKeys=new Set()
for(const [t,courses] of Object.entries(faculty.terms)){
 for(const [code,sections] of Object.entries(courses)){
  for(const [id,value] of Object.entries(sections)){
   if(!/^[가-힣]{2,5}(,[가-힣]{2,5})*$/.test(value))throw Error('Invalid registrar instructor '+code)
   facultyKeys.add([t,code,id].join(':'))
  }
 }
}
const instructorCounts={named:0,unspecified:0,shared:0}
const byCode=new Map(),unique=new Set()
for(const [term,code,mode,section,time,units] of raw.sections){
 const k=JSON.stringify([term,code,mode,section,time])
 if(!scope[term]||unique.has(k)||!names[code]||!units.length||new Set(units).size!==units.length||
   !units.every(id=>curriculum.courses[code].some(([t,u])=>term===t&&id===u))||
   /[@<>]|https?:|010-\d{4}/i.test(time)||time.length>400||!/^([A-Za-z0-9가-힣]{1,4}|@)$/.test(section))throw Error('Invalid section '+code)
 unique.add(k)
 if(!byCode.has(code))byCode.set(code,[])
 if(!facultyKeys.delete([term,code,mode+section].join(':')))throw Error('Review unmatched or duplicate registrar section '+code)
 const value=faculty.terms[term][code][mode+section]
 const instructor=value==='강사'?null:value
 instructorCounts[instructor?'named':'unspecified']++
 if(instructor?.includes(','))instructorCounts.shared++
 byCode.get(code).push({term,mode,section,time,units,instructor,...(!instructor?{instructorLabel:value}:{})})
 if(!time.startsWith('상상더학기')){
  if(!regularSections.has(code))regularSections.set(code,new Set())
  for(const unit of units)regularSections.get(code).add(term+':'+unit)
 }
}
if(facultyKeys.size)throw Error('Unmatched registrar instructor rows')
export function sectionFilter(code,extras){
 if(extras.catalogYear!==year||!extras.assignments)return extras
 // Retain academic eligibility for the transcript even when a timetable is missing.
 const eligible=regularSections.get(code)
 const blocked=crossIndex.get(code)?.filter(x=>x.status!=='listed')
 return {...extras,assignments:extras.assignments.map(a=>({...a,
  scheduled:!!eligible?.has(a.term+':'+a.unit)&&!blocked?.some(x=>x.unit===a.unit&&x.term===a.term&&x.year===year)}))}
}
export function enrichItem(item){
 if(item.kind!=='COURSE'||item.verified)return item
 const code=item.code
 const equivalent=safe.get(code)
 const sections=byCode.get(code)
 const learned=lessons[code]
 const cross=crossIndex.get(code)
 if(!equivalent&&!sections&&!learned&&!cross)return item
 return {...item,...(cross?{recognitionEvidence:cross}:{}),...(equivalent&&!item.equivalenceGroup?{equivalenceGroup:equivalent}:{}),
  ...(sections?{sectionUnits:sections.map(s=>[year,s.term,s.units,s.mode,s.section])}:{}),
  ...(learned?{objective:learned,preparation:edges.filter(([,b])=>b===code).map(([a])=>a)}:{})}
}
export function setGroups(items){
 safe.clear()
 for(const [code,group] of deriveGroups(items))safe.set(code,group)
}
export function limitFor({entry,seasonal,warning=false,released=false,extra=0,exception=false}){
 if(!Number.isInteger(entry)||entry<2017||entry>2026||exception)return null
 if(seasonal)return 6
 if(warning&&!released)return 15
 return 18+(warning?0:[0,1,2,3].includes(extra)?extra:0)
}
export function termLimitHEXA(t){
 const rules=rules12()
 const seasonal=!Number.isInteger(t)
 if(seasonal&&rules.seasonalLimit!=null)return rules.seasonalLimit
 const base=rules.regularLimit??18
 if(!seasonal&&base!==18)return base
 const value=state.profile.creditCaps?.[year12(t)+'-'+term12(t)]
 return limitFor({entry:+state.profile.entry,seasonal,warning:value===15,extra:[19,20,21].includes(value)?value-18:0})??(seasonal?6:base)
}
export const evidenceBrowser=()=>limitFor.toString()+'\n'+termLimitHEXA.toString()

export function buildEvidence(items){
 const groups=Object.fromEntries(deriveGroups(items))
 const sections=Object.fromEntries(byCode)
 for(const code of [...Object.keys(lessons),...careers.flatMap(c=>c.codes),...edges.flat(),...Object.values(gates)])
  if(!names[code])throw Error('Course missing from new curriculum '+code)
 for(const [code,keys] of Object.entries(unknown)){
  if(!/^[A-Z0-9]{7}$/.test(code)||!keys.length||keys.some(k=>!/^20\d{2}-[A-Z]+:[A-Z0-9]{4}$/.test(k)))throw Error('Invalid title review')
 }
 const counts={handbooks:handbookCounts,recognition:spring2026.recognition.length,disputed:spring2026.disputed.length,replacements:spring2026.replacements.length,
  units:new Set(spring2026.recognition.map(row=>row[0])).size,officialDescriptions:Object.keys(officialDescriptions).length,
  officialCards:Object.keys(officialCards).length,officialDirectory:Object.keys(officialDirectory).length,prerequisites:Object.keys(prerequisites).length,
  sections:unique.size,instructors:instructorCounts,byUnit:raw.sections.reduce((n,r)=>n+r[5].length,0),multi:raw.sections.filter(r=>r[5].length>1).length,
  terms:Object.fromEntries(Object.keys(scope).map(t=>[t,raw.sections.filter(r=>r[0]===t).length])),
  identical:Object.keys(identical).length,applied:new Set(Object.values(groups)).size,unresolved:Object.keys(unknown).length,
  held:held.length,lessons:Object.keys(lessons).length,edges:edges.length,careers:careers.length}
 const data={asOf,year,counts,scope,sources,sections,instructorsAsOf:faculty.verifiedOn,spring2026,handbooks,departmentalNotes,enrollmentNotes,officialDescriptions,officialCards,officialDirectory,prerequisites,names,lessons,edges,careers,gates,identical,groups,unknown,held,
  limits:{regular:18,carryMax:3,warning:15,seasonal:6}}
 const revision=asOf+'-'+createHash('sha256').update(JSON.stringify(data)).digest('hex').slice(0,14)
 return {revision,...data}
}
export async function syncEvidence(tx,items){
 const data=buildEvidence(items),text=JSON.stringify(data)
 await tx.$executeRaw`CREATE TABLE IF NOT EXISTS "AcademicEvidence" (
  revision text PRIMARY KEY,data jsonb NOT NULL,created timestamptz NOT NULL DEFAULT now())`
 await tx.$executeRaw`INSERT INTO "AcademicEvidence"(revision,data) VALUES (${data.revision},${text}::jsonb)
  ON CONFLICT(revision) DO NOTHING`
 const [r]=await tx.$queryRaw`SELECT data=${text}::jsonb AS ok FROM "AcademicEvidence" WHERE revision=${data.revision}`
 if(!r?.ok)throw Error('Academic evidence verification failed')
 return {revision:data.revision,...data.counts}
}
export function mountEvidence(api,db,items){
 const base=buildEvidence(items),revision=base.revision
 const registrar=startRegistrar(db,base)
 api.get('/api/v1/public/academics/registrar-status',(_,res)=>res.set('Cache-Control','no-store').json(registrar.status()))
 let shared
 api.get('/api/v1/public/academics/evidence',async(req,res)=>{
  try{
   shared??=db.$queryRaw`SELECT data FROM "AcademicEvidence" WHERE revision=${revision}`.then(([r])=>{
    if(r?.data?.revision!==revision)throw Error('Unknown revision')
    return r.data
   })
   const data=await registrar.read(await shared)
   const payload=req.query?.summary==='1'?{revision:data.revision,asOf,counts:data.counts,scope}:
    req.query?.sections==='1'?{revision:data.revision,year:data.year,sections:data.sections,instructorsAsOf:data.instructorsAsOf}:data
   res.set('Cache-Control','public, max-age=60').json(payload)
  }catch{shared=null;res.status(503).json({error:'이 버전의 학사 자료를 검증하는 중입니다.'})}
 })
}
