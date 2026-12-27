// Classify evidence, not students. The examples are skill descriptions, not hiring outcomes.
// Shared between the account bootstrap and live edits in the browser.
export function careerMatcher69(features,weights,school=()=>[]){
 const skills=[
  ['backend full data security','자료구조 알고리즘 객체지향언어|프로그래밍랩 프로그래밍 언어|오픈소스 소프트웨어공학 개발','문제 해결','같은 입력을 두 가지 방식으로 처리하고 실행 시간과 메모리 사용량을 비교하세요.'],
  ['backend full security','웹서버프로그래밍 네트워크 운영체제|서버 백엔드 클라우드 배포|데이터베이스 데이터통신 SQL API','서비스 운영','요청이 몰리는 상황을 재현해 처리량과 실패율을 기록하세요.'],
  ['full design product','웹프로그래밍 웹공학|안드로이드프로그래밍 모바일 앱 개발|프론트엔드 인터페이스 React','화면 구현','사용자가 가장 많이 멈추는 화면을 고치고 작업 시간을 다시 재 보세요.'],
  ['robot circuit','로봇공학기초 기계설계|자동제어 기구설계 동역학 재료역학|기계재료학 물리학 메카트로닉스','기구 설계','하중과 속도를 달리해 오차가 커지는 조건을 표로 만드세요.'],
  ['circuit robot','전기전자공학 회로설계|임베디드 마이크로프로세서|센서 반도체 전자회로','계측','측정 장치별 편차와 소비 전력을 기록해 설계 대안을 비교하세요.'],
  ['data finance marketing product','인공지능 머신러닝 딥러닝|빅데이터 데이터분석 데이터과학 파이썬|통계학 확률및통계 선형대수','데이터 분석','표본을 나눠 결과를 비교하고 결측치 처리에 따라 결론이 달라지는지 확인하세요.'],
  ['security backend','정보보호 개인정보보호|네트워크보안 사이버보안|보안관제 접근통제','정보보호','테스트 계정별 접근 범위를 표로 정리하고 권한 변경 전후를 비교하세요.'],
  ['design media full','시각디자인 UX UI 디자인|인터랙션 사용자경험 시제품|그래픽 일러스트 패션 뷰티','시각 설계','같은 기능을 두 가지 시안으로 보여 주고 처음 본 사람이 이해하는 시간을 비교하세요.'],
  ['media archive marketing','영상편집 콘텐츠기획|문화예술 미디어 영화제작|방송 공연 출판 애니메이션','콘텐츠 제작','하나의 소재를 두 형식으로 제작하고 관객 반응을 비교하세요.'],
  ['marketing product global','마케팅 브랜드 홍보 광고|커머스 고객분석 소비자행동|영업 시장조사 경영학','고객 이해','고객군을 나눠 같은 제안에 대한 반응과 선택 이유를 비교하세요.'],
  ['finance product','재무관리 회계원리|경제학 투자론 기업가치|세무 금융 회계학','재무 분석','비용이 늘어나거나 수요가 줄었을 때의 손익 변화를 계산해 보세요.'],
  ['global marketing','국제무역 해외시장 통상|물류 유통 수출|통번역 비즈니스영어','국제 실무','두 지역에서 같은 제안을 전달할 때 달라지는 표현과 조건을 비교하세요.'],
  ['education public','교육학 상담심리|교수법 학습지도|멘토링 학습봉사 튜터링','학습 지원','참여 전후에 같은 과제를 풀게 하고 어디서 막히는지 정리하세요.'],
  ['archive media','역사학 한국사 세계사|문헌정보 기록관리|도서관 박물관 전시기획','기록 관리','자료의 출처와 분류 기준을 정리하고 다른 사람이 직접 찾을 수 있는지 확인하세요.'],
  ['public education','사회복지 행정학|공공정책 정책학|도시계획 지역사회 자원봉사','공공 서비스','이용자와 담당자 양쪽에서 불편한 단계를 찾아 개선 전후 소요 시간을 비교하세요.'],
  ['product','서비스기획 경영전략|경영정보 시스템분석|창업 아이디어 사업계획','서비스 기획','고객의 문제를 하나로 좁히고 해결 전후를 확인할 지표를 정하세요.'],
  ['*','해커톤 공모전 팀프로젝트|캡스톤디자인 산학협력|인턴십 현장실습 프로젝트','협업','팀이 내린 결정 하나를 골라 본인의 기여와 결과를 짧은 사례로 정리하세요.'],
  ['*','발표 스피치 프레젠테이션|토론 독서클럽 글쓰기|커뮤니케이션 소통 글쓰기','의사소통','처음 듣는 사람에게 결과를 3분 안에 설명하고 받은 질문을 다음 발표에 반영하세요.']
 ]
 const tokens=value=>{
  const words=String(value).toLowerCase().slice(0,400).match(/[a-z0-9가-힣]+/g)||[]
  const set=new Set()
  for(const w of words)for(let n=2;n<=4;n++)for(let j=0;j<=w.length-n;j++)set.add(w.slice(j,j+n))
  return set
 }
 const rows=skills.flatMap(([,examples],i)=>examples.split('|').map(x=>({i,t:tokens(x)})))
 const freq=new Map()
 for(const r of rows)for(const k of r.t)freq.set(k,(freq.get(k)||0)+1)
 const weight=new Map([...freq].map(([k,n])=>[k,(1+Math.log((rows.length+1)/(n+1)))**2]))
 const norm=t=>Math.sqrt([...t].reduce((s,k)=>s+(weight.get(k)||0),0))
 for(const r of rows)r.norm=norm(r.t)
 function classify(value){
  const t=tokens(value),len=norm(t)
  if(!len)return []
  // Weighted votes of the four nearest examples. Ignore weak text overlaps.
  const candidates=rows.map(r=>{
   let dot=0
   for(const k of r.t)if(t.has(k))dot+=weight.get(k)
   return [r.i,dot/(r.norm*len)]
  }).filter(([,score])=>score>=0.16).sort((a,b)=>b[1]-a[1]).slice(0,4)
  const votes=new Map()
  for(const [i,s] of candidates)votes.set(i,(votes.get(i)||0)+s*s)
  const sorted=[...votes].sort((a,b)=>b[1]-a[1])
  return sorted.filter(x=>x[1]>=sorted[0][1]*0.55).slice(0,2)
 }
 function index(history,catalog){
  const codes=new Set(history.filter(passed).map(h=>h.code))
  return catalog.filter(x=>codes.has(x.code)).map(x=>[x.name,{skills:classify(x.name),fields:x.credits>0?school(x.name):[]}])
 }
 function passed(h){
  return h?.status==='done'&&!['F','NP','U','N','FAIL'].includes(String(h.grade||'').trim().toUpperCase())
 }
 function select(area,candidates,cache){
  const ranked=[]
  for(const {name,detail='',term=0} of candidates){
   if(!name)continue
   const text=detail?name+' '+detail:name
   if(!cache.has(text))cache.set(text,{skills:classify(text),fields:[]})
   const entry=cache.get(text)
   const affinity=entry.fields.find(x=>x[0]===area)?.[1]||0
   // A course offered by multiple tracks is not evidence of every track's
   // skills. Prefer the classified subject. Only use a clear curriculum
   // match as a fallback when the title does not identify a specialty.
   const specific=entry.skills.some(([i])=>skills[i][0]!=='*')
   const peak=Math.max(0,...entry.fields.map(([,value])=>value))
   const unique=entry.fields.filter(([,value])=>value>=peak*0.85).length===1
   if(!specific&&affinity>=0.32&&affinity===peak&&unique)ranked.push({name,term,skill:'전공 응용',action:'관련 수업의 과제를 다시 풀고 새로 배운 방법과 비교하세요.',direct:true,score:affinity,rank:1.05+affinity/3})
   for(const [i,score] of entry.skills){
    const [fields,,skill,action]=skills[i]
    const direct=fields.split(' ').includes(area)
    if(!direct&&fields!=='*'&&area!=='explore')continue
    ranked.push({name,skill,action,term,direct,score,rank:score+(direct?1:0)+Math.min(affinity,1)*0.35})
   }
  }
  return ranked.sort((a,b)=>b.rank-a.rank||b.term-a.term)[0]
 }
 // A five-step planning problem, not a forecast. Each milestone must earn its
 // prerequisites. Search all feasible paths, preferring relevant prior work
 // and coverage of different skills. Scores come from the trained logistic heads.
 function sequence(course,activity,project,route){
  const x=features(course?.direct?(course.score>=0.45?2:1):0,activity?(activity.direct?2:1):0,
    project?(project.direct?(project.documented?3:2):1):0,route)
  const [extend,apply,compare,share]=weights.map(w=>w.reduce((s,v,i)=>s+v*x[i],0))
  const options=[
   // name, earliest year, latest year, required capability, new capability, utility
   ['begin',1,1,0,1,3],
   ['practice',2,3,1,2,3],
   ['measure',2,4,2,4,3],
   ['team',3,4,4,8,3],
   ['lead',5,5,4|8,16,3]
  ]
  if(project){
   if(project.direct)options.push(['extend',1,1,0,1|2,3+extend+Math.max(0,apply)])
   if(project.direct)options.push(['compare',2,3,2,4,3+compare])
   options.push(['transfer',4,4,4|8,32,3])
  }
  if(activity)options.push(['share',3,4,4,8,3+share])
  if(course?.direct)options.push(['apply',2,3,1,2,3+apply])
  let best=[],top=-Infinity
  function visit(path,have,value){
   const year=path.length+1
   if(year>5){
    if((have&31)===31&&value>top){best=path;top=value}
    return
   }
   for(const [key,from,to,need,gain,points] of options){
    if(year<from||year>to||(have&need)!==need||path.includes(key))continue
    if((key==='practice'||key==='apply')&&(have&2))continue
    if(key==='share'&&path.includes('team'))continue
    if(key==='team'&&path.includes('share'))continue
    if(key==='measure'&&path.includes('compare')||key==='compare'&&path.includes('measure'))continue
    visit([...path,key],have|gain,value+points)
   }
  }
  visit([],0,0)
  return best
 }
 return {classify,index,passed,select,sequence}
}
