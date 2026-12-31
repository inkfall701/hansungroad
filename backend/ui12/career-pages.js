function goalView(){
 if(!state.setupDone)return heading('나의 진로 계획','')+go('내 정보 등록','settings','primary')
 const p=plan(),current=careerSettings68(p,true)
 prepareCareer69()
 refreshMarket71()
 const fields=areas68.slice(0,-1).map(([key,title])=>'<option value="'+key+'"'+(current.area===key?' selected':'')+'>'+title+'</option>').join('')
 const paths=routes68.map(([key,title])=>'<label><input type="radio" name="route68" value="'+key+'"'+(key===current.route?' checked':'')+'><span>'+title+'</span></label>').join('')
 const earlier=String(p.post||'').trim(),draft=String(state.drafts['post:'+p.id]?.post||'').trim()
 const old=(label,body)=>body?'<details class="prior68"><summary>'+label+'</summary><p>'+esc(body)+'</p></details>':''
 return pageHead68('나의 진로 계획','희망 직무와 관심 분야에 맞춰 졸업 후 5년을 추천해요.')+currentLine()+`
 <div class="desk68 career68">
 <div class="left68">
 <form class="box68" id="career68" data-plan="${esc(p.id)}">
  ${boxHead68('route','추천 조건')}
  <div class="body68">
   <label for="goaledit">희망 직무 <small>선택</small></label>
   <input id="goaledit" type="text" maxlength="120" value="${esc(current.goal)}" placeholder="예) 백엔드 개발자">
   <label for="area68">관심 분야</label>
   <select id="area68"><option value="">직무와 트랙에 맞춰 추천</option>${fields}</select>
   <fieldset><legend>진로 방향</legend><div class="choices68">${paths}</div></fieldset>
   <button type="submit" class="btn primary">진로 계획 저장</button>
   <div class="hint68" role="status" id="career-state68">${hasDraft68(p)||draftCareer69.has(p)?'저장 전 미리보기':'현재 로드맵에 적용돼요.'}</div>
  </div>
 </form>
 ${old('이전에 작성한 졸업 후 계획',earlier)}${old('이전 계획 초안',draft!==earlier?draft:'')}
 </div>
 <div id="preview68">${careerPreview68(p,current)}</div>
 </div>`
}
function boxHead68(iconName,label,extra=''){
 return '<div class="boxhead68"><h2>'+icon(iconName)+label+'</h2>'+extra+'</div>'
}
function pageHead68(title,subtitle){
 const tabs=[['goal','나의 진로 계획'],['portfolio','나의 포트폴리오'],['export','로드맵 출력']]
 const links=tabs.map(([key,name])=>'<button type="button" data-action="nav:'+key+'"'+(page===key?' aria-current="page"':'')+'>'+name+'</button>').join('')
 return '<div class="head68">'+heading(title,subtitle,'<nav class="nav68" aria-label="졸업 관리 바로가기">'+links+'</nav>')+'</div>'
}
function representative68(){
 return state.plans.find(p=>p.id===state.representative)||plan()
}
function hasDraft68(p){
 return JSON.stringify(careerSettings68(p,true))!==JSON.stringify(careerSettings68(p))
}
function careerSettings68(p,preview=false){
 const d=preview?state.drafts['career68:'+p.id]:null
 const legacy=preview&&p===representative68()?state.drafts.goal:null
 const saved=p.career68||{}
 const route=d?.route??saved.route
 return {goal:String(d?.goal??legacy??planGoal120(p)),area:d?.area??saved.area??'',
  route:routes68.some(x=>x[0]===route)?route:'work'}
}
function careerPlan68(p,choice){
 const done=state.history.filter(h=>matcher69.passed(h)&&catalog[h.code]?.cr>0).map(h=>catalog[h.code].name)
 const area=area68(choice.goal,p.tracks,done,choice.area)
 const subject=done.find(name=>area[2]?.test(name))
 const route=routes68.find(x=>x[0]===choice.route)||routes68[0]
 const aim=choice.goal.trim()||area[1]
 // Keep the typed goal intact. In an explicit field preview, a different known
 // profession must not pull its jobs, skills or research topics into this plan.
 const inferred=area68(aim,[],[],'')
 const conflict=!!choice.area&&area[0]!=='explore'&&inferred[0]!=='explore'&&inferred[0]!==area[0]&&!area[2]?.test(aim)
 const goal=conflict?area[1]:aim
 const steps=careerSteps68(area,route[0],goal)
 return personalize69(p,{key:area[0],area:area[1],route:route[1],steps,subject,goal,aim,conflict})
}
// Show one interval at a time on screen. Reports keep the complete five years.
function calendar73(i){
 const spans=[['준비',1,3],['실행',4,9],['정리',10,12]]
 const slices=spans.map(([label,from,to],n)=>
  `<circle cx="60" cy="60" r="49" pathLength="12" stroke-dasharray="${to-from+.92} 12" stroke-dashoffset="${1-from}" data-slice73="${n}"/>`).join('')
 const tabs=spans.map(([label,from,to],n)=>`<button type="button" aria-pressed="${n===0}" data-phase73="${n}"><b>${label}</b> ${from}~${to}개월</button>`).join('')
 return `<div class="schedule73"><svg viewBox="0 0 120 120" aria-hidden="true" class="clock73"><g transform="rotate(-90 60 60)" fill="none" stroke-width="12">${slices}</g><text x="60" y="55">${i+1}년차</text><text x="60" y="75">12개월</text></svg>
 <div class="period73" role="group" aria-label="${i+1}년차 기간 선택">${tabs}</div></div>`
}
function steps68(steps,career,screen=false){
 const years=career.generated?.years||journey74(career)
 const advice=career.generated?years.map(evidence77):marketAdvice71(career)
 return '<ol class="steps68" aria-label="연차별 상세 계획">'+steps.map(([title,action],i)=>{
  const next=years[i+1],year=years[i]
  const jump=next?`<button type="button" data-year73="${i+1}">${i+2}년차로 이동 <span aria-hidden="true">→</span></button>`:'<button type="button" data-year73="-1">5년 요약으로 ↑</button>'
  const transition=next?`<span><b>다음 연차</b> ${esc(year.output)} → ${esc(next.output)}</span>`:`<span><b>5년차 마무리</b> ${esc(year.output)} · ${esc(year.move)}</span>`
  return `<li${screen?` data-stage73="${i}" data-period73="0"${i?" hidden":""}`:""}><div class="yearHead74"><span class="year68">${i+1}년차</span><h3>${esc(title)}</h3><span class="result74">${esc(year.output)}</span></div>
   <p class="goal74">${esc(action)}</p>${advice[i]?'<p class="advice71">'+esc(advice[i])+'</p>':''}
   ${screen?calendar73(i):''}
   ${practiceGuide73(career,i,year,screen)}
   <div class="next74">${transition}${screen?jump:''}</div></li>`
 }).join('')+'</ol>'
}
function careerPreview68(p,choice){
 const c=careerPlan68(p,choice),ai=selectedCareer69(p,c,true),steps=ai?.steps||c.steps
 if(ai?.version===77)c.generated=ai
 const proof=c.generated||c.market?.refs.length||c.market?.certs.length?'<button type="button" class="proof74" data-year73="5">추천 근거</button>':''
 const sub=[c.area!==c.goal?c.area:'',c.route,c.conflict?'직접 선택한 관심 분야를 우선했어요.':''].filter(Boolean).join(' · ')
 return `<section class="box68 future68">${boxHead68('road','졸업 후 5년 계획','<span class="pill68">'+source69(c,ai)+'</span>'+proof)}
 <div class="focus68"><div><strong>${esc(c.goal)}</strong><span>${esc(sub)}</span></div>${actions69(p,c,ai)}</div>
 ${basis69(c,ai)}${c.generated?.partial?'<p class="note71">일부 출처가 갱신 중이에요. 확인을 마친 자료만 반영했어요.</p>':''}${jumps73(c,steps)}</section>
 <section class="journey74" aria-label="졸업 후 5년 실행 계획">
 <div class="intro74"><h2>연차별 실행 계획</h2><span>위에서 연차를 고르고 아래에서 기간별 할 일을 확인하세요.</span></div>
 ${steps68(steps,c,true)}${c.generated?sources77(ai):marketPanel71(c)}${opportunities69(p,c)}</section>`
}
function saveCareer68(p,choice){
 if(!state.setupDone||p!==plan()||storageDamage)return false
 cancelCareer69()
 const chosen=careerPlan68(p,choice)
 const selected=areas68.some(a=>a[0]===choice.area)?choice.area:''
 const isMain=p===representative68()
 p.aim=chosen.aim
 const ai=selectedCareer69(p,chosen,true)
 const {kind98,area2,goal2}=p.career68||{}
 p.career68={area:selected,route:choice.route,...(kind98?{kind98,area2,goal2}:{}),...(ai?{ai}:{})}
 draftCareer69.delete(p)
 if(isMain){state.profile.goal=chosen.aim;delete state.drafts.goal}
 delete state.drafts['career68:'+p.id]
 return save('진로 계획을 저장했어요.')
}
function readCareer68(form){
 return {goal:form.querySelector('#goaledit').value,area:form.querySelector('#area68').value,route:form.querySelector('input:checked').value}
}
function previewCareer68(e){
 const form=e.target.closest('#career68')
 if(!form||page!=='goal'||form.dataset.plan!==plan().id)return
 const choice=readCareer68(form)
 cancelCareer69()
 draftCareer69.delete(plan())
 state.drafts['career68:'+plan().id]=choice
 $('preview68').innerHTML=careerPreview68(plan(),choice)
 $('career-state68').textContent='저장 전 미리보기'
 updateSaveIndicator(persist())
}
document.addEventListener('input',previewCareer68)
document.addEventListener('submit',e=>{
 if(e.target.id!=='career68')return
 e.preventDefault()
 if(page==='goal'&&e.target.dataset.plan===plan().id&&saveCareer68(plan(),readCareer68(e.target)))render()
})

function activityRows68(){
 const creditFree=state.history.filter(h=>h.status==='done'&&h.grade!=='F'&&catalog[h.code]?.cr===0)
  .sort((a,b)=>b.term-a.term).map(h=>({name:catalog[h.code].name,kind:'비교과',date:calendarLabel(h.term)}))
 const external=(state.outside17||[]).filter(x=>x.done&&x.name).map(x=>({name:x.name,kind:'교외',date:'참여 완료'}))
 return [...creditFree,...external]
}
function portfolioView(){
 const project=state.portfolio||{},activities=activityRows68()
 const list=activities.map(a=>`<li><span class="pill68${a.kind==='교외'?' teal68':''}">${a.kind}</span><div>
 <strong>${esc(a.name)}</strong><small>${esc(a.date)}</small></div></li>`).join('')
 return pageHead68('나의 포트폴리오','프로젝트에서 맡은 역할과 완료한 활동을 모아 보세요.')+`
 <div class="desk68 folio68">
  <section class="box68">${boxHead68('portfolio','프로젝트 기록')}
  <div class="body68">
   <label for="role">담당 역할</label><input id="role" value="${esc(project.role)}" placeholder="예) 백엔드 개발 및 API 설계">
   <label for="url">GitHub 또는 결과물 주소</label><input type="text" inputmode="url" id="url" value="${esc(project.url)}" placeholder="https://">
   <label for="note">성과 및 회고</label><textarea id="note" rows="5" placeholder="어떤 문제를 해결했나요? 내가 한 일과 결과, 배운 점을 적어 보세요.">${esc(project.note)}</textarea>
   <div class="actions68">${go('출력 미리보기','export')}${btn('프로젝트 기록 저장','portfoliosave','primary')}</div>
  </div></section>
  <section class="box68">${boxHead68('library','완료한 활동','<span class="count68">'+activities.length+'건</span>')}
  ${list?'<ul class="activity68">'+list+'</ul>':'<p class="empty68">완료한 비교과·교외 활동이 여기에 표시돼요.</p>'}
  <div class="links68">${go('비교과 활동','activity','sm')}${go('교외활동','outside','sm')}</div></section>
 </div>`
}

// Printing is a local preview and never switches the working or representative plan.
let printId68=null
function summaryRows68(rows){
 return '<ul class="summary68">'+rows.map(([name,value])=>'<li><span>'+esc(name)+'</span><b>'+esc(value)+'</b></li>').join('')+'</ul>'
}
function printBody68(p,flags=output){
 const stats=metrics(p)
 const career=careerPlan68(p,careerSettings68(p)),ai=selectedCareer69(p,career,false),parts=[]
 if(ai?.version===77){career.generated=ai;career.market={stamp:ai.created}}
 const section=(label,body)=>parts.push('<section><h3>'+label+'</h3>'+body+'</section>')
 if(flags.career!==false)section('졸업 후 5년 계획 · '+esc(career.area)+' / '+esc(career.route),'<p>'+source69(career,ai)+(career.market?.stamp?' · 직무 자료 '+day71(career.market.stamp)+' 확인':'')+'</p>'+steps68(ai?.steps||career.steps,career))
 if(flags.legacy!==false&&p.post?.trim())section('이전에 작성한 계획','<p>'+esc(p.post)+'</p>')
 if(flags.plan){
  const group=new Map()
  const append=(term,name,result)=>{
   if(!group.has(term))group.set(term,[])
   group.get(term).push([name,result])
  }
  for(const x of p.entries){
   const h=state.history.find(v=>v.code===x.code&&v.term===x.term)
   append(x.term,catalog[x.code]?.name||x.code,h?.grade==='F'?'미취득':statusLabel(status(x)))
  }
  for(const a of p.external17||[])append(a.term,a.name,'교외활동')
  const terms=[...group].sort(([a],[b])=>a-b).map(([term,rows])=>'<h4>'+esc(dualTerm(p,term))+'</h4>'+summaryRows68(rows))
  section('학기별 로드맵',terms.join('')||'<p>배치한 과목이나 활동이 없어요.</p>')
 }
 if(flags.history){
  const done=state.history.filter(h=>h.status==='done'&&h.grade!=='F').sort((a,b)=>a.term-b.term)
  const records=done.map(h=>{
   const c=catalog[h.code],n=h.credit??c?.cr
   return [c?.name||h.code,(h.calendar||calendarLabel(h.term))+(n?' · '+n+'학점':h.pt?' · '+h.pt+'pt':' · 비교과')]
  })
  for(const a of activityRows68())if(a.kind==='교외')records.push([a.name,'교외활동 완료'])
  section('완료 이력',records.length?summaryRows68(records):'<p>완료한 이력이 없어요.</p>')
 }
 if(flags.project){
  const {role,url,note}=state.portfolio||{}
  const fields=[['담당 역할',role],['결과물',url],['성과 및 회고',note]].filter(([,value])=>value?.trim())
  if(fields.length)section('프로젝트 기록',fields.map(([k,v])=>'<h4>'+k+'</h4><p>'+esc(v)+'</p>').join(''))
 }
 return `<article class="paper68">
 <div class="sheet68"><span>HSU HEXA</span><strong>${esc(state.profile.name)}</strong></div>
 <h2>${esc(p.name)}</h2><p>${esc(tracksLabel119(p.tracks))}</p>
 <dl><div><dt>진로 목표</dt><dd>${esc(career.goal)}</dd></div>
 <div><dt>취득 학점</dt><dd>${stats.earned}학점</dd></div><div><dt>비교과</dt><dd>${stats.points}pt</dd></div></dl>
 ${parts.join('')}<small>HSU HEXA · 개인 진로 계획 참고용</small></article>`
}
function exportView(){
 refreshMarket71()
 if(!state.setupDone)return heading('로드맵 출력','')+go('내 정보 등록','settings','primary')
 const primary=representative68(),current=plan(),p=state.plans.find(row=>row.id===printId68)||primary
 const hasProject=['role','note','url'].some(k=>state.portfolio?.[k]?.trim())
 const choices=[['career','졸업 후 5년 계획'],['plan','학기별 로드맵'],['history','완료 이력']]
 if(hasProject)choices.push(['project','프로젝트 기록'])
 if(p.post?.trim())choices.push(['legacy','이전에 작성한 계획'])
 const check=choices.map(([k,title])=>`<label><input type="checkbox" data-output="${k}" ${output[k]!==false?'checked':''}>${title}</label>`).join('')
 const picker=`<label for="choose68">출력할 로드맵</label><select id="choose68">${state.plans.map(row=>
  `<option value="${esc(row.id)}"${row===p?' selected':''}>${esc(row.name)}${row===primary?' · 대표':row===current?' · 현재':''}</option>`
 ).join('')}</select>`
 const draft=hasDraft68(p)||draftCareer69.has(p)||state.drafts.portfolio
 return pageHead68('로드맵 출력','포함할 항목을 선택하고 PDF로 저장하거나 인쇄하세요.')+`
 <div class="desk68 export68">
 <section class="box68 noprint">${boxHead68('portfolio','출력 설정')}
 <div class="body68">${picker}<fieldset class="options68"><legend>출력 항목</legend>${check}</fieldset>
 ${!hasProject?go('프로젝트 기록 추가','portfolio','sm'):''}
 ${draft?'<p class="hint68">저장 전인 내용은 출력에서 제외돼요.</p>':''}
 ${btn('PDF 저장 / 인쇄','print','primary')}</div></section>
 ${printBody68(p)}
 </div>`
}
document.addEventListener('change',e=>{
 if(e.target.id==='choose68'){
  if(!state.plans.some(row=>row.id===e.target.value))return
  printId68=e.target.value
  render()
  $('choose68')?.focus({preventScroll:true})
 }
})
