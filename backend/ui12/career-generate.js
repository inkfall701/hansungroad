// Versioned snapshots preserve the evidence and every step a student chose to save.
// A new request ranks newly read records, never a previously worded five-year plan.
const stages77={
 begin:['첫 사례 만들기','작은 예시에서 목표와 출발 수준을 기록하세요.'],
 extend:['기존 작업 확장','이전에 맡았던 부분에서 해결하지 못한 문제를 하나 고르세요.'],
 apply:['전공 지식 적용','수업에서 사용한 방법과 현장에 적용할 때 달라지는 조건을 정리하세요.'],
 practice:['다른 조건에 적용','가장 자주 마주칠 예외 상황을 골라 같은 작업을 다시 수행하세요.'],
 compare:['이전 방식과 대조','이미 사용해 본 방식과 대안을 같은 조건으로 비교하세요.'],
 measure:['효과 측정','처음 정한 지표를 다시 재고 개선되지 않은 조건도 공개하세요.'],
 team:['협업 과정 설계','작업을 둘로 나눠 맡고 결과를 합칠 때 생기는 차이를 기록하세요.'],
 share:['활동 경험 공유','활동에서 배운 방법을 동료와 함께 시도하고 서로의 결과를 검토하세요.'],
 transfer:['다른 사람에게 인계','처음 참여한 동료에게 문서만 전달하고 혼자 해내기 어려운 지점을 찾으세요.'],
 lead:['다음 방향 결정','결과가 엇갈린 사례를 모아 계속할 일과 중단할 일을 근거와 함께 결정하세요.']
}
const routes77={
 work:['실무 시연본','예외 처리 기록','개선 효과 보고서','작업 인계서','대표 사례집'],
 research:['연구 질문과 근거','예비 실험 기록','재현성 보고서','공동 검토 기록','논문 초안과 후속 질문'],
 startup:['고객 문제 기록','시제품 사용 기록','재사용 지표 분석','운영 절차와 비용표','사업 지속 여부 제안서']
}
const methods77=[
 ['관찰','처음 시도하는 사람의 실제 순서를 관찰하고 막힌 지점 두 곳을 적으세요.','같은 과정을 다시 해 보고 도움을 요청한 횟수가 줄었는지 확인하세요.'],
 ['대안 비교','서로 다른 두 접근법의 작업 시간과 필요한 자료를 예상하세요.','같은 조건에서 두 방식을 실행하고 더 나은 방식이 바뀌는 조건을 표시하세요.'],
 ['실패 사례','성공한 경우와 달리 결과가 어긋날 조건을 세 가지로 나누세요.','수정 전 실패한 조건이 해결됐는지, 원래 성공하던 사례는 유지됐는지 확인하세요.'],
 ['반복 검증','누가 해도 같은 기준으로 판단할 수 있게 입력과 판정 방법을 적으세요.','세 차례 반복한 값의 범위와 차이가 가장 큰 원인을 기록하세요.'],
 ['제약 조건','시간이나 비용을 절반으로 줄일 때 꼭 유지할 기능을 고르세요.','절약한 자원과 포기한 성과를 나란히 적고 적용해도 좋은 조건을 정하세요.'],
 ['동료 평가','다른 사람의 판단이 필요한 항목을 골라 평가표를 만드세요.','두 사람이 독립적으로 평가한 뒤 의견이 갈린 항목의 기준을 다시 쓰세요.'],
 ['현장 적용','작은 예시와 실제 환경 사이에 달라질 조건을 먼저 세 가지 적으세요.','조건을 하나씩 바꿔 보고 결과에 영향을 준 항목과 대응 방법을 정리하세요.']
]
function anchors77(c,context,previous,random=Math.random){
 const m=careerMarket71(c,context.feed)
 const skills=context.strengths.map(s=>s.toLowerCase())
 const known=name=>skills.some(s=>s===name.toLowerCase())||context.refs.some(([,nameOf])=>name.length>2&&nameOf.toLowerCase().includes(name.toLowerCase()))
 const candidates=[]
 for(const job of m.refs){
  if(job.stale)continue
  for(const [level,label] of levels71)for(const name of job.skills[level]){
   candidates.push({name,label,level,known:known(name),job,rank:m.skills.findIndex(t=>t.name===name)})
  }
 }
 const used=new Set(),companies=new Set(),methods=new Set()
 const years=context.sequence.map((stage,i)=>{
  const before=previous?.years?.[i]
  const score=t=>(t.level==='required'?5:t.level==='preferred'?3:1)+(t.rank>=0?3-t.rank:0)+
    (t.known===(i===0)?3:0)-(t.job.senior&&i<3?6:0)-(used.has(t.name)?14:0)-
    (companies.has(t.job.company)?2:0)-(t.name===before?.skill?5:0)+random()*3
  const pick=candidates.map(t=>[score(t),t]).sort((a,b)=>b[0]-a[0])[0]?.[1]
  if(pick){used.add(pick.name);companies.add(pick.job.company)}
  const options=methods77.filter(([name])=>!methods.has(name)&&name!==before?.method)
  const method=options[Math.floor(random()*options.length)]
  methods.add(method[0])
  const kind=({apply:'이수',extend:'프로젝트',compare:'프로젝트',share:'활동'})[stage]
  const ref=context.refs.find(([k])=>k===kind)||context.refs[i%context.refs.length]
  const [a,first,b,second,check]=practice73[c.key][i]
  const alt=before?before.topic===a:random()<.5
  const [topic,exercise,other,extra]=alt?[b,second,a,first]:[a,first,b,second]
  const skill=pick?.name||ref?.[2]||c.area
  const output=topic+' · '+routes77[context.route][i]
  const goal=stages77[stage][0],metric=areas68.find(x=>x[0]===c.key)[4]
  const direction=context.route==='research'?'관련 문헌 두 편에서 ‘'+metric+'’의 측정 방법을 비교하고 이번 실험의 가설을 정하세요.':
   context.route==='startup'?'잠재 고객에게 기존 해결 방식의 불편을 묻고 ‘'+metric+'’ 중 바꾸고 싶은 항목을 정하세요.':
   '검토자에게 보여 줄 작업 범위와 ‘'+metric+'’ 중 확인할 항목을 정하세요.'
  const link=ref?'‘'+ref[0]+' · '+ref[1]+'’ 경험에서 '+ref[2]+' 역량을 어떻게 활용할지 적어 보세요. ':''
  const practice=pick?skill+assignment71(skill,{...c,refs:context.refs}):direction
  return {stage,topic,skill,method:method[0],route:context.route,output,
   job:pick?{url:pick.job.url,company:pick.job.company,title:pick.job.title,checked:pick.job.checked,senior:!!pick.job.senior,label:pick.label}:null,
   entry:goal,prep:link+stages77[stage][1]+' '+method[1],experiment:topic,task:exercise+' '+practice,
   move:method[0]+' 결과 검토',decision:method[2],summary:direction,
   title:topic+' · '+method[0],projects:[topic+' 응용',practice+' '+method[1],other,extra,check],
   focus:ref?.[2]||'',known:!!pick?.known}
 })
 return {years,certs:m.certs.filter(x=>!x.stale).map(({name,url,checked})=>({name,url,checked})),partial:!!(m.busy||m.partial)}
}
function linkYears77(years){
 years.forEach((y,i)=>{
  y.prior=years[i-1]?.output||''
  y.finish=years[i+1]?.output||y.output
  if(y.prior)y.prep='지난해 ‘'+y.prior+'’에서 미해결 항목 하나를 이어 가세요. '+y.prep
  y.summary='‘'+y.skill+'’ '+(y.known?'경험을 확장해':'활용을 연습해')+' ‘'+y.output+'’에 과정을 남기세요. '+y.summary
 })
}
function snapshot77(c,ctx,path,local){
 linkYears77(path.years)
 const ai={version:77,engine:local?'qwen':'rank',stamp:c.stamp,refs:ctx.refs,created:new Date().toISOString(),...path,
  steps:path.years.map(y=>[y.title,y.summary])}
 if(!validPlan77(ai))throw Error('validation')
 return ai
}
function validPlan77(ai){
 const str=v=>typeof v==='string'&&v.trim()&&v.length<=560
 return ai.version===77&&['qwen','rank'].includes(ai.engine)&&validYears69(ai.steps)&&Number.isFinite(Date.parse(ai.created))&&
  Array.isArray(ai.refs)&&ai.refs.length<=3&&ai.refs.every(r=>Array.isArray(r)&&r.length===3&&r.every(str))&&
  Array.isArray(ai.certs)&&ai.certs.length<=3&&ai.certs.every(x=>x&&str(x.name)&&safeCert71(x)&&Number.isFinite(Date.parse(x.checked)))&&
  Array.isArray(ai.years)&&ai.years.length===5&&new Set(ai.years.map(y=>y?.task)).size===5&&
  new Set(ai.years.map(y=>y?.output)).size===5&&ai.years.every((y,i)=>y&&
   ['entry','prep','experiment','task','move','decision','output','finish','skill'].every(k=>str(y[k]))&&
   y.prior===(ai.years[i-1]?.output||'')&&y.finish===(ai.years[i+1]?.output||y.output)&&
   y.title===ai.steps[i][0]&&y.summary===ai.steps[i][1]&&
   Array.isArray(y.projects)&&y.projects.length===5&&y.projects.every(str)&&
   (!y.job||safeJob71(y.job)&&[y.job.title,y.job.company,y.job.label].every(str)&&Number.isFinite(Date.parse(y.job.checked))))
}
function evidence77(y){
 const j=y.job
 if(!j)return ''
 return '생성 당시 공고 · '+j.company+' · '+j.title+' / '+j.label+' · '+y.skill+' / '+day71(j.checked)+' 확인'+(j.senior?' · 경력직 참고용':'')
}
function sources77(ai){
 const links=new Map(ai.years.filter(y=>y.job).map(y=>[y.job.url,y.job]))
 const jobs=[...links.values()].map(x=>`<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.company)} · ${esc(x.title)} ↗</a><small>${day71(x.checked)} 확인</small></li>`).join('')
 const certs=ai.certs.map(x=>`<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.name)} ↗</a><small>${day71(x.checked)} 확인</small></li>`).join('')
 return `<details class="market71"><summary>생성 당시 참고 자료 · 공고 ${links.size}건 · 관련 자격 ${ai.certs.length}개</summary>
 <p>${day71(ai.created)} 기준이에요. 지원 조건과 현재 모집 여부는 원문을 확인하세요. 자격증은 선택 사항이에요.</p><ul>${jobs}${certs}</ul></details>`
}
// Only labels from HEXA taxonomies go to the worker. No names, job text,
// application URLs, project notes, or free-form instructions enter the prompt.
function prompt77(c,ctx,y,i,previous,retry){
 const terms=areas68.find(x=>x[0]===c.key)
 const directions={work:'실무에서 보여 줄 사례',research:'가설을 검증하는 연구',startup:'고객 문제를 해결하는 사업 실험'}
 return [
  '졸업 후 '+(i+1)+'년차의 '+c.area+' 분야 '+directions[ctx.route]+'를 설계하세요.',
  '기존 경험에서 파악한 역량은 '+(ctx.strengths.join(', ')||'미확인')+'입니다.',
  y.job?'실제 직무에서 언급된 역량은 '+y.skill+'입니다.':'직무 탐색 과제입니다. '+terms[4]+'에 주목하세요.',
  '이번 목표는 '+stages77[y.stage][0]+'이고 접근 방법은 '+y.method+'입니다.',
  previous?'전년도 결과물 '+previous+'에서 발전시키세요.':'작은 규모로 직접 시작하세요.',
  '프로젝트 소재는 '+y.topic+'입니다. '+(y.focus||c.area)+' 경험과 연결해 독창적인 과제를 고안하세요.',
  '각 줄을 한국어 한 문장으로 작성하세요. 프로젝트와 실행 단계에 '+y.skill+' 또는 '+y.topic+' 표현을 그대로 넣으세요.',
  '제목, 준비, 실행, 검증, 결과물 순으로 다섯 줄만 쓰세요. 실행에는 구체적인 행동, 검증에는 수치나 판정 기준을 쓰세요.',
  '제목과 결과물은 각각 15자 이내 명사구로 쓰세요.',retry?'특히 실행 단계를 한국어로 자세히 쓰세요.':''
 ].join('\n')
}
function parse77(raw,y,used){
 if(typeof raw!=='string'||raw.length>4000)return null
 const lines=raw.replace(/<think>[\s\S]*?<\/think>/gi,'').trim().split(/\n+/)
 const clean=s=>s.replace(/[*#\x60]/g,'').replace(/^[>\s\d.()\-•:：]+/,'').trim()
 const list=[],fields={}
 for(const line of lines){
  const s=clean(line),field=s.match(/^(제목|준비|실행|검증|결과물|프로젝트|과제|목표|결과)(?:\s*단계)?\s*[:：\-]\s*(.+)$/)
  const value=clean(field?field[2]:s)
  if(!value)continue
  if(field)fields[field[1]]=value
  list.push(value)
 }
 const safe=s=>s&&s.length<=175&&/[가-힣]{2}/.test(s)&&!/[<>{}\[\]@]|https?:|www\.|(?:\d[\s-]?){7}|채용|학점|합격|졸업|입사|취업|보장|공고|자격증|필수|연봉|학번|이메일|비밀번호|시험일|장학금|API\s*키|(.)\1{6}|[\u4e00-\u9fff]/i.test(s)
 const normalize=s=>s.replace(/\s/g,'').toLowerCase()
 const related=s=>[y.skill,y.topic,y.focus,...y.topic.split(' ').filter(t=>t.length>=2)].some(t=>t&&normalize(s).includes(normalize(t)))
 const detail=s=>safe(s)&&s.length>=14&&!used.has(normalize(s))
 const task=[fields.실행,fields.과제,list[2],...list].find(s=>detail(s)&&related(s))
 if(!task)return null
 const take=s=>detail(s)&&s!==task?s:''
 const short=s=>safe(s)&&s.length<=26&&!/[.!?。]$/.test(s)?s:''
 const title=short(fields.제목||fields.프로젝트||list[0])
 const output=short(fields.결과물||fields.결과||list[4])
 const prep=take(fields.준비||list[1]),decision=take(fields.검증||list[3])
 used.add(normalize(task))
 return {task,title,output,prep,decision:decision!==prep?decision:''}
}
function apply77(y,draft){
 const {task,title,output,prep,decision}=draft
 if(title)y.title=title+' · '+y.method
 if(output)y.output=output+' · '+y.method
 y.experiment=title||y.topic
 const alternative=y.projects.slice(2,4)
 y.projects=[y.topic,y.task,...alternative,decision||y.projects[4]]
 y.task=task
 if(prep)y.prep+=' '+prep
 if(decision)y.decision=decision
}
async function onDevice77(c,ctx,path,old,signal,progress,create=()=>new Worker('/career-local.js',{type:'module'})){
 const worker=create()
 const used=new Set((old?.years||[]).map(y=>y.task.replace(/\s/g,'').toLowerCase()))
 const ask=body=>new Promise((resolve,reject)=>{
  signal.throwIfAborted()
  const abort=()=>reject(Error('cancelled'))
  signal.addEventListener('abort',abort,{once:true})
  const done=(value,err)=>{
   signal.removeEventListener('abort',abort)
   if(err)reject(Error(err))
   else resolve(value)
  }
  worker.onmessage=({data})=>{
   if(data.loaded!=null){progress('기기 AI 준비 중 · 모델 '+data.loaded+' / 약 618 MB');return}
   done(data.answer,data.error)
  }
  worker.onerror=()=>done(null,'runtime')
  worker.onmessageerror=()=>done(null,'runtime')
  worker.postMessage(body)
 })
 try{
  progress('기기 AI를 준비하고 있어요. 처음에는 모델을 내려받아요.')
  await ask({load:true})
  for(const [i,y] of path.years.entries()){
   let result
   for(let t=0;t<2&&!result;t++){
    progress((i+1)+' / 5년차 · '+(t?'실습 내용을 검토하고 다시 쓰고 있어요.':'기기에서 새 과제를 작성하고 있어요.'))
    const prompt=prompt77(c,ctx,y,i,path.years[i-1]?.output,t)
    result=parse77(await ask({prompt}),y,used)
   }
   if(!result)throw Error('validation')
   apply77(y,result)
  }
 }finally{worker.terminate()}
}
async function startFresh77(p,c,action){
 cancelCareer69()
 const controller=new AbortController(),{signal}=controller
 const request=run69={p,stamp:c.stamp,controller,message:'완료한 이력과 최근 채용 공고를 대조하고 있어요.'}
 const current=()=>run69===request&&page==='goal'&&plan()===p&&careerPlan68(p,careerSettings68(p,true)).stamp===c.stamp
 const progress=msg=>{
  if(run69!==request||page!=='goal'||plan()!==p){controller.abort();return}
  request.message=msg
  const label=$('preview68')?.querySelector?.('.ai-msg69')
  if(label)label.textContent=msg
 }
 const local=action==='local',timer=setTimeout(()=>controller.abort(),local?900000:30000)
 try{
  refreshCareer69()
  await campusStore.flush()
  signal.throwIfAborted()
  const route=routes68.find(r=>r[1]===c.route)[0]
  const ctx=await campusStore.request('career-context',{planId:p.id,area:c.key,route})
  if(!current()||ctx.area!==c.key||ctx.route!==route)return
  signal.throwIfAborted()
  const old=selectedCareer69(p,c,true)
  const path=anchors77(c,ctx,old)
  if(local)await onDevice77(c,ctx,path,old,signal,progress)
  signal.throwIfAborted()
  if(!current())return
  const result=snapshot77(c,ctx,path,local)
  draftCareer69.set(p,result)
  message69='새 계획을 미리 보고 있어요. 마음에 들면 진로 계획 저장을 눌러 주세요.'
 }catch(e){
  if(current()){
   const errors={runtime:'기기 AI 실행 파일을 불러오지 못했어요.',weights:'모델을 불러오지 못했어요. 네트워크와 기기 메모리를 확인해 주세요.',
    generate:'기기에서 생성을 마치지 못했어요.',validation:'5개 연차의 내용과 근거를 모두 확인하지 못했어요.'}
   message69=(signal.aborted?'생성 시간이 초과됐어요.':errors[e.message]||'추천 자료를 다시 확인하지 못했어요.')+
     ' 기존 계획을 유지했어요.'+(local?' 빠른 추천도 이용할 수 있어요.':'')
  }
 }finally{
  controller.abort()
  clearTimeout(timer)
  if(run69===request){run69=null;refreshCareer69()}
 }
}
