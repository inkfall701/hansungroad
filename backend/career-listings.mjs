// Public listings only. Keep evidence as dictionary terms with section and
// posting identifiers. Never persist raw HTML, contacts or applicant fields.
export const boards=[
 ['greenhouse','krafton','크래프톤'],['greenhouse','moloco','몰로코'],
 ['greenhouse','seoulrobotics','서울로보틱스'],['greenhouse','ludorobotics','루도 로보틱스'],
 ['greenhouse','commvault','Commvault'],['greenhouse','riotgamesinc','라이엇 게임즈'],
 ['lever','zoyi','채널코퍼레이션'],['lever','neowiz','네오위즈'],
 ['lever','gausslabs','가우스랩스'],['lever','xsolla','Xsolla']
].map(([api,id,name])=>({id,api,name,url:api==='greenhouse'?
 `https://boards-api.greenhouse.io/v1/boards/${id}/jobs?content=true`:
 `https://api.lever.co/v0/postings/${id}?mode=json`}))

const roles=[
 ['security',/cyber.?security|information security|security (?:analyst|engineer|architect|operations|manager)|정보.?보호|보안|개인정보/i],
 ['circuit',/전장|전자.?회로|회로.?설계|임베디드|반도체|hardware engineer|electrical|firmware|embedded|semiconductor/i],
 ['robot',/기구.?설계|로보틱스|기계.?설계|로봇|자율주행|자동제어|robotics|mechanical|autonomy|autonomous driving/i],
 ['data',/데이터|머신러닝|인공지능|데이타|분석가|딥러닝|data (?:analyst|engineer|scien|platform|infrastructure)|machine learning|applied scientist|analytics|\b(?:AI|ML|NLP|MLOps|LLM)\b|research scientist/i],
 ['full',/프론트|웹.?개발|앱.?개발|모바일.?개발|풀스택|클라이언트.?개발|front.?end|full.?stack|mobile (?:developer|engineer)|\b(?:iOS|Android|web developer)\b/i],
 ['backend',/백엔드|서버|클라우드|인프라|플랫폼.?개발|back.?end|server|devops|cloud|infrastructure|platform engineer|site reliability|\bSRE\b/i],
 ['design',/시각.?디자인|아티스트|그래픽|아트|캐릭터|일러스트|디자이너|디자인|\b(?:UI|UX)\b|designer|artist|art director/i],
 ['marketing',/마케팅|브랜드|마케터|홍보|광고|marketing|brand|public relations|growth manager|\b(?:PR|CRM)\b/i],
 ['finance',/회계|재무|세무|자금|금융|accounting|accountant|finance|financial|internal audit|treasury|\btax\b/i],
 ['media',/영상|콘텐츠|미디어|작가|애니메이|편집|퍼블리싱|게임.?기획|game design|animation|video|content|editor|producer|publishing/i],
 ['global',/해외영업|통번역|영업|무역|사업.?개발|물류|유통|수출|sales|business development|localization|logistics|supply chain/i],
 ['education',/교육|학습.?설계|튜터|교육과정|교육기획|교육운영|education|learning and development|instructor|curriculum/i],
 ['archive',/기록관리|큐레이터|사서|아카이브|학예|박물관|archivist|librarian|curator/i],
 ['public',/공공|행정|사회복지|정책|사회공헌|public (?:policy|affairs|sector)|government affairs/i],
 ['product',/기획|경영|전략|사업|서비스.?운영|프로덕트|인사|프로젝트|product manager|product owner|project manager|operations|strategy|recruiter|\b(?:HR|PM)\b/i]
]
export const terms=[
 'JavaScript','TypeScript','Python','Kotlin','Swift','Rust','Scala','Ruby','PHP','Dart','React','Redux','Vue','Angular','Svelte','Flutter','HTML','CSS','GraphQL','gRPC','Kafka','Redis','MySQL','PostgreSQL','MongoDB','Elasticsearch','SQL','NoSQL','Linux','Docker','Terraform','Jenkins','GitHub Actions','Git','AWS','Azure','GCP','Spark','Hadoop','Airflow','Tableau','Power BI','Pandas','NumPy','PyTorch','TensorFlow','LLM','CUDA','OpenCV','Unity','Unreal Engine','Figma','Photoshop','Illustrator','After Effects','Blender','Maya','AutoCAD','SolidWorks','CATIA','CAD','MATLAB','Simulink','Verilog','FPGA','PCB','Jira','Slack','Excel','PowerPoint','Salesforce','SAP','ERP','GA4','SEO','CRM','SIEM','EDR','ISMS-P','BOM',
 '데이터 분석','문제 해결','의사소통','네트워크','자료구조','알고리즘','통계 분석','데이터 시각화','영상 편집','시장 조사','프로젝트 관리','재무 분석','성과 분석','사용자 조사','사용성 테스트','콘텐츠 기획','원가 관리','내부 통제','회로 설계','3D 모델링','기구 설계','기계 설계','자동 제어','보안 관제','접근 제어','개인정보 보호','공급망 관리','정책 분석','교육 설계','문서 작성','영어 회화'
].map(s=>[s,new RegExp((/^[a-z]/i.test(s)?'\\b':'')+s.replaceAll(' ','\\s*')+(/[a-z0-9]$/i.test(s)?'\\b':''),'i')])
terms.push(
 ['Java',/\bJava\b(?!\s*script)/i],['Go',/\bgolang\b|(?:\bGo\b(?=\s*(?:[,/)|]|언어|개발|기반|programming)))|(?:^|\s)Go\s*$/],
 ['C++',/\bC\+\+/i],['C#',/\bC#/i],['Spring',/\bSpring(?:\s*Boot)?\b|스프링\s*부트/i],
 ['Node.js',/\bnode\.?js\b/i],['Next.js',/\bnext\.?js\b/i],['NestJS',/\bnest\.?js\b/i],['Django',/\bdjango\b/i],
 ['Kubernetes',/\bk(?:ubernetes|8s)\b/i],['CI/CD',/\bCI\s*\/\s*CD\b/i],['REST API',/\bREST(?:ful)?\s*API/i],
 ['ROS',/\bROS\s*2?\b/],['머신러닝',/machine learning|머신\s*러닝/i],['딥러닝',/deep learning|딥\s*러닝/i],
 ['데이터베이스',/databases?|데이터베이스/i],['분산 시스템',/distributed systems?|분산\s*시스템/i],
 ['자료구조',/data structures?/i],['알고리즘',/algorithms?/i],['데이터 분석',/data analysis/i],
 ['네트워크',/networking|network protocols/i],['GCP',/Google Cloud(?: Platform)?/i],['AWS',/Amazon Web Services/i],
 ['컴퓨터 비전',/computer vision|컴퓨터\s*비전/i],['프로젝트 관리',/project management/i],['A/B 테스트',/A\/B\s*(?:test|테스트)/i])
export const qualifications=[
 '정보처리기사','정보처리산업기사','정보보안기사','빅데이터분석기사','일반기계기사','전자기사','전기기사','시각디자인기사','물류관리사','사회조사분석사','직업상담사','전산회계운용사','컴퓨터활용능력','SQLD','SQLP','ADsP','ADP','CISSP','CISA','CISM','CCNA','CCNP','CKA','CKAD','PMP','CFA','AICPA','KICPA','CPA','FRM','CIPP','CIPM','CPPG','CEH','TOEIC','OPIc','JLPT'
].map(s=>[s,new RegExp(/^[a-z]/i.test(s)?'\\b'+s+'\\b':s.split('').join('\\s*'),'i')])
qualifications.push(['SQLD',/SQL\s*개발자\s*자격/i],['CPA',/공인회계사/],['AWS Certified Solutions Architect – Associate',/AWS Certified Solutions Architect\s*[-–]?\s*Associate|\bSAA-C\d+/i],['Associate Cloud Engineer',/\bAssociate Cloud Engineer\b/i],['Professional Data Engineer',/(?:Google Cloud|GCP)\s+Professional Data Engineer/i],['Professional Cloud Security Engineer',/Professional Cloud Security Engineer/i])

export function plainText(html){
 const map={lt:'<',gt:'>',amp:'&',nbsp:' ',quot:'"',apos:"'",ndash:'–',mdash:'—',bull:' '}
 let s=String(html||'')
 for(let i=0;i<2;i++)s=s.replace(/&(#x[a-f0-9]+|#\d+|lt|gt|amp|nbsp|quot|apos|ndash|mdash|bull);/gi,(_,key)=>{
  key=key.toLowerCase()
  if(key in map)return map[key]
  const n=key[1]==='x'?parseInt(key.slice(2),16):Number(key.slice(1))
  return n>0&&n<=0x10ffff?String.fromCodePoint(n):' '
 })
 return s.replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ')
  .replace(/<\/?(?:br|div|p|li|ul|ol|h[1-6]|tr|section|dt|dd)\b[^>]*>/gi,'\n')
  .replace(/<[^>]{0,1500}>/g,' ').replace(/[ \t\r\u00a0]+/g,' ').replace(/ *\n[ \n]*/g,'\n').trim()
}
const tierOf=line=>{
 const t=line.trim().replace(/[\s:：·!?■•✔⭐✅]+/g,'').toLowerCase()
 if(t.length>74)return
 if(/우대(?:사항|조건|요건|자격|역량)|있으면(?:더)?좋|이런분이면더좋|플러스요인|이런경험들이있다면|preferredqualifications?|preferredskills?|nicetohave|bonuspoints|wouldbeaplus|goodtohave|whatmakesyoustandout/.test(t)||/^(우대|preferred|bonus|pluses)$/.test(t))return 'preferred'
 if(/필수(?:사항|조건|요건|자격|역량)|자격요건|지원자격|지원요건|이런분을찾|이런분과함께|이런분을기다|이런역량|이런분이필요|이런경험을가진|이런분을모|minimumqualifications?|basicqualifications?|requiredskills?|requiredqualifications?|musthave|whatyoubring|whatyouneed|whatwe.relookingfor|whatwelookfor|^qualifications?|^requirements?/.test(t)||t==='필수')return 'required'
 if(/주요업무|담당업무|주요역할|업무소개|주요미션|할일|함께할|responsibilities|whatyou.lldo|roleoverview|yourimpact|기술스택|techstack/.test(t))return 'work'
 if(/전형|근무지|근무조건|지원방법|제출서류|복리후생|채용절차|안내사항|회사소개|우리팀|howtoapply|interview|aboutus|benefits|whyyou|equalopportunity|applyfor/.test(t))return 'none'
}
export function extract(body){
 const skills={required:new Set(),preferred:new Set(),work:new Set()},certificates={required:new Set(),preferred:new Set(),work:new Set()}
 let section='none'
 for(const line of plainText(body).split('\n').slice(0,900)){
  const heading=tierOf(line)
  if(heading)section=heading
  if(section==='none'||line.length>1600||/무관한|필요\s*없|불필요|not required|no .{0,36} required|without (?:any )?experience/i.test(line))continue
  const level=/(?:우대|가산점|있으면 좋|preferred|is a plus|nice to have)/i.test(line)?'preferred':section
  for(const [v,re] of terms)if(re.test(line))skills[level].add(v)
  for(const [v,re] of qualifications)if(re.test(line))certificates[level].add(v)
 }
 const clean=groups=>{
  const seen=new Set()
  return Object.fromEntries(Object.entries(groups).map(([k,s])=>[k,[...s].filter(v=>!seen.has(v)&&seen.add(v)).slice(0,22)]))
 }
 return {skills:clean(skills),certificates:clean(certificates)}
}
export function classifyTitle(title){
 const text=title.replace(/^\[[^\]]{1,65}\]\s*/,'')
 // Match the job function before broad terms like "AI" in a product name.
 if(/security|보안|정보.?보호/i.test(text)&&!/\bdata scientist\b/i.test(text))return 'security'
 if(/investment|financial|finance|회계|세무|투자.?분석/i.test(text))return 'finance'
 if(/business development|사업.?개발|통번역/i.test(text))return 'global'
 if(/product (?:manager|owner)|project manager|product dev|business operation|프로덕트 매니저/i.test(text))return 'product'
 if(/brand design|그래픽 디자인|시각 디자인/i.test(text))return 'design'
 if(/인재개발|교육.?기획|교육.?운영|instructional design/i.test(text))return 'education'
 if(/full.?stack|front.?end|프론트엔드|풀스택/i.test(text))return 'full'
 if(/back.?end|devops|infra(?:structure)? engineer|site reliability|백엔드|서버.?개발/i.test(text))return 'backend'
 const match=roles.find(([,pattern])=>pattern.test(text))
 if(match)return match[0]
 if(/software engineer|소프트웨어 엔지니어/i.test(text)&&/platform|backend|infrastructure|서버/i.test(title))return 'backend'
}
export function deadline71(title,body,now){
 const text=(title+'\n'+plainText(body)).normalize('NFKC')
 if(/채용\s*(?:종료|취소)|모집\s*종료|접수\s*종료|공고\s*마감되었습니다|no longer accepting|position has been filled/i.test(text))return 0
 const m=text.match(/(?:~|∼|～|마감\s*(?:일시|일)?\s*[:：]?|deadline\s*[:：]?)\s*(?:(20\d\d)\s*[년./-]\s*)?(\d{1,2})\s*[월./-]\s*(\d{1,2})(?:일)?(?:\s+([01]?\d|2[0-3]):([0-5]\d))?(?:\s*까지|\s*마감|(?=\D|$))/i)
 if(!m)return null
 const year=Number(m[1])||new Date(now+32400000).getUTCFullYear()
 const iso=year+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0')
 const end=Date.parse(iso+'T'+(m[4]?m[4].padStart(2,'0')+':'+m[5]+':00':'23:59:59')+'+09:00')
 if(!Number.isFinite(end)||new Date(end+32400000).toISOString().slice(0,10)!==iso)return 0
 return end
}
const inKorea=/(?:한국|서울|대한민국|판교|부산|성남|경기도|강남|수원|인천|대전|분당|경기 |대구|\b(?:KR|KOR|Korea|Seoul|Pangyo|Seongnam|Busan|Suwon|Gyeonggi|Daejeon|Incheon|Bundang|Daegu)\b)/i
export function parseBoard(source,data,now=Date.now()){
 const gh=source.api==='greenhouse',list=gh?data?.jobs:data
 if(!Array.isArray(list)||list.length>4000||gh&&data.meta?.total>list.length)throw Error('invalid list')
 const rows=[],seen=new Set()
 let valid=0
 for(const item of list){
  const id=String(item?.id||''),name=gh?item?.title:item?.text
  if(typeof name!=='string'||!(gh?/^\d{1,15}$/:/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i).test(id))continue
  const title=plainText(name).replace(/\s+/g,' ').slice(0,165)
  const where=gh?item.location?.name:[item.categories?.location,...(item.categories?.allLocations||[])].filter(Boolean).join(', ')
  const body=gh?item.content:[item.descriptionPlain||item.description,...(item.lists||[]).map(x=>[x.text,x.content].join('\n')),item.additionalPlain].join('\n')
  if(typeof body!=='string'||!body.trim()||!where)continue
  valid++
  if(!inKorea.test(where)||/talent pool|expression of interest|인재풀|채용관심|인재 등록|인재등록|test job|do not use/i.test(title))continue
  const area=classifyTitle(title)
  if(!area)continue
  const expires=deadline71(title,body,now)
  if(expires!==null&&expires<=now)continue
  const identity=source.id+'-'+(gh?item.internal_job_id||id:id)
  if(seen.has(identity))continue
  seen.add(identity)
  const url=gh?`https://job-boards.greenhouse.io/${source.id}/jobs/${id}`:`https://jobs.lever.co/${source.id}/${id}`
  rows.push({id,title,area,url,location:String(where).slice(0,85),expires,
   senior:/\b(?:senior|sr\.?|staff|principal|lead|director|head of|manager)\b|시니어|리드|경력\s*[3-9]|\d+\s*년\s*이상/i.test(title),
   ...extract(body.slice(0,140000))})
 }
 if(list.length&&!valid)throw Error('invalid jobs')
 return rows
}
