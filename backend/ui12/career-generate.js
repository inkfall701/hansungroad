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
  const link=ref&&!context.refs.slice(0,i).includes(ref)?'‘'+ref[1]+'’에서 익힌 '+ref[2]+' 방법 중 다시 쓸 수 있는 부분을 고르세요. ':''
  const practice=pick?skill+assignment71(skill,{...c,refs:context.refs}):direction
  const milestones={
   work:['첫 검토에서 보여 줄 핵심 기능을 정하고','예외 상황에 대처할 수 있도록','방법을 바꾼 전후를 비교할 수 있게','동료가 같은 업무를 맡을 수 있게','지원 직무에서 맡고 싶은 역할을 정하고'],
   research:['선행 연구에 남은 질문을 찾고','가설을 시험할 작은 표본을 정하고','다른 표본에서도 결과가 유지되는지 살피고','동료 연구자와 판단이 갈린 대목을 찾고','연구의 한계와 다음에 검증할 가설을 정하고'],
   startup:['잠재 고객의 어려움을 직접 듣고','고객이 제품을 처음 쓰는 과정을 관찰하고','다시 이용한 고객과 떠난 고객의 차이를 찾고','고객이 늘 때의 운영 비용을 추정하고','수익과 고객 반응을 근거로 지속 여부를 정하고']
  }
  const summary=milestones[context.route][i]+' ‘'+topic+'’ 과제에서 '+skill+' 역량을 '+(pick?.known?'더 깊게 활용해 보세요.':'연습하세요.')
  return {stage,topic,skill,method:method[0],route:context.route,output,
   job:pick?{url:pick.job.url,company:pick.job.company,title:pick.job.title,checked:pick.job.checked,senior:!!pick.job.senior,label:pick.label}:null,
   entry:goal,prep:link+stages77[stage][1]+' '+method[1],experiment:topic,task:exercise+(pick?' '+practice:''),
   move:method[0]+' 결과 검토',decision:method[2],summary,
   title:topic+' · '+method[0],projects:[topic+' 응용',direction+' '+method[2],other,extra,check],
   focus:ref?.[2]||'',known:!!pick?.known}
 })
 return {years,certs:m.certs.filter(x=>!x.stale).map(({name,url,checked})=>({name,url,checked})),partial:!!(m.busy||m.partial)}
}
function linkYears77(years){
 const start=years[0].topic
 years.forEach((y,i)=>{
  y.prior=years[i-1]?.output||''
  y.finish=years[i+1]?.output||y.output
  const prior=years[i-1]
  if(prior){
   const transition=[
    '',
    '‘'+start+'’ 결과에서 빠진 예외 한 가지를 이번 과제의 비교 대상으로 삼으세요. ',
    '‘'+prior.topic+'’에서 시도한 '+prior.method+' 결과를 기준으로 개선 폭을 측정하세요. ',
    '‘'+prior.topic+'’ 기록에서 동료가 재현하기 어려운 부분을 표시하세요. ',
    '첫해 ‘'+start+'’부터 지난해 ‘'+prior.topic+'’까지의 결과를 모아 가장 큰 변화 두 가지를 고르세요. '
   ]
   y.prep=transition[i]+y.prep
  }
  if(y.idea)y.experiment='기기 AI 제안 · '+y.experiment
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
  (ai.written===undefined||Number.isInteger(ai.written)&&ai.written>=1&&ai.written===ai.years.filter(y=>y?.generated).length)&&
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
// Only labels from HEXA taxonomies enter the local model. Generate the five
// connected projects in one context, then check each line against its own brief.
function prompt77(c,ctx,years){
 const theme=years[0].topic
 const roles=[...new Set(years.filter(y=>y.job).map(y=>y.skill))]
 const experience=ctx.strengths.slice(0,3).join(', ')||'직무 탐색'
 const focus=areas68.find(row=>row[0]===c.key)?.[2]
 const keywords=(c.goal.match(/[a-z가-힣]{2,20}/gi)||[]).filter(w=>focus?.test(w)).slice(0,3)
 const target=[c.area,...keywords].join(' ')
 const phase=years.map((y,i)=>(i+1)+'. '+y.topic+' '+(y.job?y.skill:y.method)).join('\n')
 return [target+' '+c.route+' 5년 계획. 배경은 '+experience+'.',roles.length?'직무 역량은 '+roles.join(', ')+'.':'',
  '‘'+theme+'’ 프로젝트를 5년간 발전시키세요. 각 단계의 주제 단어를 넣고 구체적인 실습 한 문장씩 쓰세요. 한국어로 1~5번만, 각 35자 이내로 작성하세요.',phase].filter(Boolean).join('\n')
}
function parse77(raw,y,used,theme=''){
 if(typeof raw!=='string'||raw.length>650)return null
 const s=raw.replace(/[*#\x60]/g,'').replace(/^[>\s•\-]*(?:(?:제?\d+년차|\d+)[\s.):：\-]+)?/,'').replace(/^(실습|실천|과제|목표|프로젝트)\s*[:：]\s*/,'').trim()
 if(s.length<12||s.length>155||!/[가-힣]{2}/.test(s)||/[<>{}\[\]@]|https?:|www\.|(?:\d[\s-]?){7}|채용|학점|합격|졸업|입사|취업|보장|공고|자격증|필수|연봉|학번|이메일|비밀번호|시험일|장학금|API\s*키|(.)\1{6}|[\u4e00-\u9fff]/i.test(s))return null
 const normalize=v=>v.replace(/\s/g,'').toLowerCase()
 const value=normalize(s)
 const terms=[y.skill,y.topic,y.focus,...(y.topic+' '+theme).split(' ').filter(t=>t.length>=2)]
 if(used.has(value)||!terms.some(t=>t&&value.includes(normalize(t))))return null
 const rest=normalize(s.replaceAll(y.topic,'').replaceAll(y.skill,'').replaceAll(y.method,''))
 if(rest.length<4||/^(및|와|과|을|를)?(기록관리|실천|프로젝트|실습|계획|수행|예정|작성)+[.]?$/.test(rest))return null
 used.add(value)
 return s
}
function apply77(raw,years,used){
 const lines=String(raw||'').replace(/<think>[\s\S]*?<\/think>/gi,'').split(/\n+|(?<=\.)\s+(?=[1-5][.)]\s)/).map(x=>x.trim()).filter(Boolean)
 let section=-1
 const revised=new Map()
 for(const [idx,line] of lines.entries()){
  const number=line.match(/^[*#\s\-]*(?:제)?([1-5])(?:년차|[.):：\s])/)
  if(number)section=Number(number[1])-1
  const i=section<0?idx:section,y=years[i]
  if(!y)continue
  const task=parse77(line,y,used,years[0].topic)
  if(!task)continue
  const concrete=/(하세요|해요|한다|합니다|한다면|만들기|해 보기|비교하기|기록하기|정리하기|분석하기|수집하기|측정하기|구현하기|개선하기|검증하기)[.!。]?$/.test(task)
  const score=(concrete?100:0)+Math.min(70,task.length)
  if(!revised.has(i)||score>revised.get(i).score)revised.set(i,{task,score,concrete})
 }
 for(const [i,{task,concrete}] of revised){
  const y=years[i]
  // An idea is never a replacement for instructions or evidence.
  y.idea=task
  if(concrete)y.task=task+(task.endsWith('.')?' ':'. ')+y.task
  else if(task.length<=32&&!/[:：]/.test(task))y.experiment=task
  else y.projects[1]='응용 주제는 ‘'+task+'’입니다. '+y.projects[1]
  y.generated=true
 }
 return revised.size
}
async function onDevice77(c,ctx,path,old,signal,progress,create=()=>new Worker('/career-local.js',{type:'module'})){
 const worker=create()
 const used=new Set((old?.years||[]).map(y=>(typeof y.idea==='string'?y.idea:y.task).replace(/\s/g,'').toLowerCase()))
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
   if(data.chars!=null){progress('5개 연차를 함께 작성 중 · '+data.chars+'자 생성');return}
   done(data.answer,data.error)
  }
  worker.onerror=()=>done(null,'runtime')
  worker.onmessageerror=()=>done(null,'runtime')
  worker.postMessage(body)
 })
 try{
  progress('기기 AI를 준비하고 있어요. 처음에는 모델을 내려받아요.')
  await ask({load:true})
  progress('5개 연차의 이력과 과제를 함께 읽고 있어요.')
  const answer=await ask({prompt:prompt77(c,ctx,path.years)})
  path.written=apply77(answer,path.years,used)
  if(!path.written)throw Error('validation')
 }finally{worker.terminate()}
}
async function startFresh77(p,c,action){
 cancelCareer69()
 const controller=new AbortController(),{signal}=controller
 const request=run69={p,stamp:c.stamp,controller,message:'완료한 이력과 최근 채용 공고를 대조하고 있어요.'}
 const current=()=>run69===request&&plan()===p&&careerPlan68(p,careerSettings68(p,true)).stamp===c.stamp
 const progress=msg=>{
  if(run69!==request||plan()!==p){controller.abort();return}
  request.message=msg
  if(page!=='goal')return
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
