// Current employer evidence is retrieved without identity or roadmap data.
// Only dictionary labels can influence the language-model request.
let feed71=null,request71=null,lastRead71=0,issue71=false
function refreshMarket71(){
 if(typeof window==='undefined'||typeof campusStore==='undefined'||!['goal','export'].includes(page)||request71)return
 const age=Date.now()-lastRead71
 if(age<(issue71?60000:feed71?.busy?20000:900000))return
 lastRead71=Date.now()
 request71=fetch('/api/v1/public/career-market',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(18000)})
 .then(async r=>{
  if(!r.ok)throw Error('feed')
  const v=await r.json()
  if(!Array.isArray(v.jobs)||!Array.isArray(v.certs)||!Array.isArray(v.status))throw Error('schema')
  feed71=v
  issue71=false
 }).catch(()=>{issue71=true}).finally(()=>{
  request71=null
  if(page==='goal')refreshCareer69()
  if(page==='export')render()
 })
}
if(typeof window!=='undefined'&&typeof campusStore!=='undefined'){
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshMarket71()})
 setInterval(()=>{if(!document.hidden&&['goal','export'].includes(page)){
  refreshMarket71()
  if(page==='goal'&&feed71?.jobs.some(x=>x.expires&&x.expires<=Date.now()&&x.expires>Date.now()-30000))refreshCareer69()
 }},30000)
}
const day71=stamp=>new Date(Date.parse(stamp)+32400000).toISOString().slice(0,10).replaceAll('-','.')
const levels71=[['required','지원 요건'],['preferred','우대'],['work','업무 언급']]
const safeJob71=x=>/^https:\/\/(?:job-boards\.greenhouse\.io\/[a-z0-9-]+\/jobs\/\d+|jobs\.lever\.co\/[a-z0-9-]+\/[a-f0-9-]{36})$/.test(x.url)
const safeCert71=x=>/^https:\/\/(?:www\.q-net\.or\.kr\/crf005\.do\?|cloud\.google\.com\/learn\/certification\/|aws\.amazon\.com\/ko\/certification\/)/.test(x.url)
function careerMarket71(c,feed=feed71,now=Date.now()){
 if(!feed)return null
 const fresh=(x,days)=>Date.parse(x.checked)>now-days*86400000&&Date.parse(x.checked)<=now+300000
 const tokens=c.goal.toLowerCase().split(/[^a-z0-9가-힣+.#]+/).filter(t=>t.length>=2)
 const entries=(x,type)=>levels71.flatMap(([k,label],index)=>x[type][k].map(name=>({name,label,level:k,strength:[4,2,1][index],job:x})))
 const jobs=[]
 for(const j of feed.jobs){
  if(j.area!==c.key||!safeJob71(j)||!fresh(j,2)||j.expires!=null&&j.expires<=now)continue
  const skills=entries(j,'skills'),certs=entries(j,'certificates')
  const terms=[...skills,...certs]
  if(!terms.length)continue
  const text=j.title.toLowerCase()
  const affinity=tokens.filter(token=>text.includes(token)||terms.some(t=>t.name.toLowerCase()===token)).length
  const score=(j.stale?-30:0)+(j.senior?0:3)+affinity*5+
    (c.route==='진학·연구'&&/연구|research|scientist/i.test(text)?7:0)+
    (c.route==='취업·실무'&&/신입|intern|인턴|주니어|junior|경력 무관/i.test(text)?5:0)+
    Math.min(4,j.skills.required.length)+Math.min(2,certs.length)
  jobs.push({j,score,skills,certs})
 }
 jobs.sort((a,b)=>b.score-a.score||Date.parse(b.j.checked)-Date.parse(a.j.checked))
 const specialize=[
  [/백엔드|back.?end|서버 개발/i,/back.?end|서버.?개발|백엔드/i],
  [/데브옵스|DevOps|클라우드|인프라|\bSRE\b/i,/DevOps|Cloud|site reliability|인프라|플랫폼/i],
  [/프론트|front.?end/i,/front.?end|프론트/i],
  [/모바일|안드로이드|iOS/i,/mobile|모바일|android|iOS/i],
  [/기구|기계|설계/i,/기구|기계|설계|mechanical/i],
  [/분석가|analyst/i,/analyst|analytics|분석/i]
 ].find(([goal])=>goal.test(c.goal))
 const evidence=jobs.filter(x=>!x.j.stale)
 const active=evidence.length?evidence:jobs
 const subset=specialize?active.filter(x=>specialize[1].test(x.j.title)):[]
 const pool=subset.length?subset:active
 const group=kind=>{
  const ranks=new Map()
  for(const item of pool){
   for(const t of item[kind]){
    const v=ranks.get(t.name)||{...t,count:0,total:0}
    if(t.strength>v.strength||t.strength===v.strength&&v.job.senior&&!t.job.senior)Object.assign(v,t)
    v.count++
    v.total+=t.strength
    ranks.set(t.name,v)
   }
  }
  // Prefer explicit criteria to incidental mentions. Soft skills remain in the source details.
  const priority=t=>t.total+(t.level==='required'?8:0)+(tokens.includes(t.name.toLowerCase())?7:0)-
   (['영어 회화','의사소통','문제 해결','문서 작성','Slack'].includes(t.name)?6:0)
  return [...ranks.values()].sort((a,b)=>priority(b)-priority(a))
 }
 const ranked=group('skills')
 // Listings often accept one of several languages/clouds. Show different
 // competencies in the plan and retain the full set in the evidence panel.
 const groups=[['AWS','Azure','GCP'],['Java','Python','C++','C#','Go','Rust','Kotlin','PHP','Swift','Ruby'],['MySQL','SQL','PostgreSQL'],['React','Vue','Angular']]
 const skills=ranked.filter((t,i)=>!groups.some(group=>group.includes(t.name)&&ranked.slice(0,i).some(s=>group.includes(s.name)))).slice(0,3)
 const credential=group('certs').find(x=>x.level!=='work')
 const certs=feed.certs.filter(x=>safeCert71(x)&&fresh(x,21)&&(x.areas.includes(c.key)||x.name===credential?.name))
 const certScore=x=>(x.name===credential?.name?30:0)+(x.stale?-12:0)+
  (x.org==='Q-Net'?2:0)+(x.org==='AWS'&&skills.some(t=>t.name==='AWS')?6:0)+
  (x.org==='Google Cloud'&&skills.some(t=>t.name==='GCP')?6:0)+(tokens.some(t=>x.name.toLowerCase().includes(t))?5:0)
 certs.sort((a,b)=>certScore(b)-certScore(a))
 const topics=new Set([skills[0]?.job,credential?.job,...skills.map(x=>x.job),...pool.map(x=>x.j)].filter(Boolean))
 const refs=[...topics].slice(0,4)
 const stamp=pool[0]?.j.checked||certs[0]?.checked
 return {skills,credential,certs:certs.slice(0,3),refs,total:pool.length,stamp,
   stale:!!(issue71||refs.some(j=>j.stale)||certs[0]?.stale),partial:feed.status.some(x=>x.failed),busy:feed.busy}
}
function assignment71(skill,c){
 const brief=briefs75[c.key]||briefs75.explore
 if(c.route==='진학·연구')return ' 관련 선행 연구에서 ‘'+brief[3]+'’ 측정 방식과 비교할 만한 지표를 찾아보세요.'
 if(c.route==='창업')return ' 도입 전후에 ‘'+brief[4]+'’ 항목이 실제로 달라지는지 고객과 확인하세요.'
 const samples=[
  [/^(?:Python|Java|Go|Kotlin|C\+\+|Rust|C#|PHP|Ruby)$/,c.key==='backend'?' 기반 API를 구현하고 동시 요청 테스트 결과를 남기세요.':' 예제 프로젝트를 완성하고 예외 처리와 테스트를 기록하세요.'],
  [/^(?:AWS|Azure|GCP)$/,'에 서비스를 올려 월 예상 비용과 복구 절차를 정리하세요.'],
  [/SQL|데이터베이스|MongoDB|Redis/,' 조회 속도를 측정하고 데이터 구조를 바꾼 전후를 비교하세요.'],
  [/분산 시스템|Kafka|gRPC|REST API/,' 설계에서 요청이 중복될 때의 처리 기준을 정하고 테스트하세요.'],
  [/Docker|Kubernetes|CI\/CD|Jenkins|Terraform/,' 기반으로 배포를 자동화하고 이전 버전으로 복원하는 과정을 시연하세요.'],
  [/TypeScript|JavaScript|React|Flutter|Swift|Vue|Next\.js|CSS/,'로 화면을 구현하고 기기별 로딩 시간을 비교하세요.'],
  [/알고리즘|자료구조/,' 선택에 따라 처리 시간과 메모리 사용량이 달라지는 사례를 정리하세요.'],
  [/PyTorch|TensorFlow|LLM|머신러닝|딥러닝|CUDA/,' 실험에서 기준 모델과의 정확도 및 처리 시간 차이를 표로 만드세요.'],
  [/CAD|CATIA|SolidWorks|기구 설계|3D 모델링/,' 작업으로 부품 도면을 만들고 조립 간섭과 허용 오차를 점검하세요.'],
  [/Figma|Illustrator|Photoshop|Blender/,' 시안 두 가지를 제작해 피드백을 받고 수정 내역을 남기세요.'],
  [/네트워크|ISMS-P|SIEM|EDR|개인정보 보호/,' 운영 점검표를 작성하고 예시 기록으로 누락 항목을 확인하세요.'],
  [/ERP|SAP|전표|결산/,' 예제 장부에서 매출 전표와 입금 기록을 대조하고 차액이 생긴 거래의 정정 절차를 시연하세요.'],
  [/Excel|Tableau|Power BI|GA4|CRM|데이터 분석/,' 활용 보고서에 ‘'+brief[3]+'’ 항목을 넣고 기간별 차이를 설명하세요.']
 ]
 const prior=c.refs.some(r=>r.slice(1).some(v=>v.toLowerCase().includes(skill.toLowerCase())))
 return samples.find(([re])=>re.test(skill))?.[1]||(prior?' 관련 기존 작업을 개선하고 동료 검토 결과를 정리하세요.':' 활용 사례를 만들고 결과를 포트폴리오에 남기세요.')
}
function marketAdvice71(c){
 const m=c.market
 if(!m)return {}
 const [primary,second]=m.skills,cert=m.credential,tips={}
 if(primary){
  const skill=primary.name
  const source=primary.job.company+' '+primary.label
  const year=primary.job.senior?2:0
  tips[year]=source+' · '+skill+assignment71(skill,c)
 }
 if(second){
  const year=primary.job.senior?3:2
  const next=assignment71(second.name,c)
  tips[year]=second.job.company+' '+second.label+' · '+second.name+(next===assignment71(primary.name,c)?' 활용 과제를 하나 골라 시행착오와 결과를 기록하세요.':next)
 }
 if(cert){
  const year=cert.job.senior||cert.name.startsWith('Professional ')?3:1
  const msg=cert.job.company+' '+cert.label+' · '+cert.name+' 관련 경력과 대체 가능한 조건을 공고 원문에서 확인하세요.'
  tips[tips[year]?4:year]=msg
 }
 return tips
}
function marketPanel71(c){
 const m=c.market
 if(!m)return '<p class="note71">'+(issue71?'채용 자료를 불러오지 못해 이력 기반 계획만 표시해요.':'기업 공고와 자격 정보를 확인하고 있어요.')+'</p>'
 if(!m.refs.length&&!m.certs.length)return '<p class="note71">'+(m.busy?'새 자료를 수집하고 있어요.':m.partial?'일부 출처를 갱신하지 못했고 현재 일치하는 자료가 없어요.':'현재 이 분야와 일치하는 채용 요건과 자격 정보가 없어요.')+'</p>'
 const compact=m.skills.map(x=>'<span>'+esc(x.name)+' <b>'+x.count+'건</b></span>').join('')
 const jobs=m.refs.map(x=>{
  const lines=levels71.map(([key,label])=>{
   const terms=[...x.skills[key],...x.certificates[key].map(n=>'자격 · '+n)]
   return terms.length?'<p><b>'+label+'</b> '+esc(terms.join(' · '))+'</p>':''
  }).join('')
  return `<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.company)} · ${esc(x.title)} ↗</a>
  <small>${esc(x.location)} · ${day71(x.checked)} 확인${x.stale?' · 이전 자료':''}${x.senior?' · 경력 참고용':''}</small>${lines}</li>`
 }).join('')
 const certs=m.certs.map(x=>`<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.name)} ↗</a><small>${esc([x.org,x.detail,day71(x.checked)+' 확인',x.stale?'이전 자료':''].filter(Boolean).join(' · '))}</small></li>`).join('')
 return `<details class="market71"><summary>추천 근거 · 채용 공고 ${m.total}건${m.certs.length?' · 관련 자격 '+m.certs.length+'개':''}</summary>
 ${compact?'<div class="skills71">'+compact+'</div>':''}
 ${m.total?'<h4>참고한 국내 공고</h4><p>숫자는 해당 기술을 언급한 공고 수예요. 나열한 기술은 선택 조건일 수 있어요. 모집 상태와 경력 조건은 원문을 확인하세요.</p><ul>'+jobs+'</ul>':'<p>직무와 일치하는 채용 요건이 없어 자격 정보만 참고했어요.</p>'}
 ${certs?'<h4>공식 자격 정보</h4><p>관련 분야로 추천하는 자격이에요. 기업이 명시한 조건은 공고별로 표시해요.</p><ul>'+certs+'</ul>':''}
 </details>${m.stale||m.partial?'<p class="note71">일부 출처의 갱신이 지연돼요. 항목별 확인일을 참고하세요.</p>':''}`
}
