(()=>{
let selected=null,category='전체',limit=8,lastPlan
const groups=['전체','전공필수','전공기초','제1트랙','제2트랙','교양필수','선필교','일반선택·교양','진로','비교과']
const sem=t=>calendarLabel(t).split('년 ')[1]
function list12(p,model,t){
 const d=model.detail12.after,rule=rules12(),job=job35(p),used=new Set()
 const key=k=>record12(k)?.equivalenceGroup||k
 for(const k of [...model.m.codes,...p.entries.map(x=>x.code),...model.m.audit.pending.map(x=>x.code)])used.add(key(k))
 const result=[]
 if(category!=='비교과')for(const c of C){
  const data=record12(c.id)
  if(!c.cr||used.has(key(c.id))||c.pre.some(k=>!model.m.codes.includes(k)))continue
  if(typeof campusStore!=='undefined'&&(!data||data.legacy||data.demo))continue
  const warning=availability12(c.id,t)
  if(warning&&warning!=='개설 미확정')continue
  const parts=data?.assignments?.filter(a=>a.active&&a.term===term12(t))||[]
  if(data?.assignments&&!parts.length)continue
  if(!parts.length&&c.season&&t%2!==c.season%2)continue
  const tracks=p.tracks.filter(n=>parts.length?parts.some(a=>a.track===n&&['전선','전필','전기'].includes(a.category)):c.tracks.includes(n))
  const general={'교필':'교양필수','선필교':'선필교','일교':'일반선택·교양','일선':'일반선택·교양','교양':'일반선택·교양'}[c.base]
  if(!tracks.length&&!general)continue
  const tags=new Set(),reasons=[]
  let score=0
  if(general){
   tags.add(general)
   if(c.base==='교필'&&d.basic<rule.minBasic){score+=70;reasons.push('교양필수 '+(rule.minBasic-d.basic)+'학점 남음')}
   if(c.base==='선필교'&&data?.area&&!d.areas.has(data.area)&&d.areas.size<rule.minAreas){score+=65;reasons.push(data.area+' 영역 보완')}
   if(c.base==='선필교'&&d.dist<rule.distribution){score+=40;reasons.push('선필교 학점 보완')}
  }
  for(const n of tracks){
   const i=p.tracks.indexOf(n),x=d.tracks[i],label='제'+(i+1)+'트랙'
   const kind=parts.find(a=>a.track===n)?.category||c.byTrack?.[n]||c.base
   tags.add(label)
   if(kind==='전필'||kind==='전기'){
    tags.add(kind==='전필'?'전공필수':'전공기초')
    const gap=kind==='전필'?rule.majorRequired-x.required:rule.majorBasic-x.foundation
    if(gap>0){score+=80;reasons.push(label+' '+kind+' '+gap+'학점 남음')}
   }
   if(model.rows.find(r=>r.track===n)?.short){score+=22;reasons.push(n+' 전공학점 보완')}
  }
  if(tracks.length>1)reasons.push('한 트랙에만 인정')
  if(job?.job[2].test(c.name)){tags.add('진로');score+=30;reasons.push(job.job[0]+' 관련')}
  if(category!=='전체'&&!tags.has(category))continue
  if(c.pre.length){score+=15;reasons.push('선수과목 연계')}
  result.push({c,score,reasons,tags,warning,reference:data?.catalogYear})
 }
 if(category==='비교과'||category==='전체')for(const x of PROGRAMS){
  if(programTerm(x)!==t||!programCanPlan(x,p))continue
  result.push({c:catalog[x.id],activity:x,score:programRank(x,state.profile,Math.max(0,demoRules.points-model.m.points)).score,reasons:[programReason(x)],tags:['비교과']})
 }
 const unique=new Set()
 return result.sort((a,b)=>b.score-a.score||a.c.name.localeCompare(b.c.name,'ko')).filter(({c})=>{
  if(unique.has(key(c.id)))return false
  unique.add(key(c.id));return true
 })
}
function blocked(c,t){
 const reason=batchReason(c,plan(),t)
 return reason||''
}
function page12(){
 const p=plan(),title=heading('내게 맞는 과목 찾기','원하는 학기를 선택하면 남은 졸업요건과 진로에 맞춰 추천해요.',go('로드맵 편집','road'))
 if(!state.setupDone)return title+go('학생 정보 설정','settings')
 if(lastPlan!==p){lastPlan=p;selected=null;category='전체';limit=8}
 const ts=ALL_TERMS.filter(t=>t>=state.profile.current&&!planBlocked(p,t)&&!state.unverifiedGap?.includes(Math.floor(t)))
 if(!ts.length)return title+panel('학기 선택','계획할 수 있는 학기가 없어요. 복학 일정과 이전 기록을 확인해 주세요.')
 if(!ts.includes(selected))selected=ts.find(Number.isInteger)??ts[0]
 if(filter32==='진로'&&focus32==='all'){category='진로';filter32='전체';focus32=''}
 const t=selected,y=year12(t),model=requirementModel()
 const years=[...new Set(ts.map(year12))],options=(a,id,label)=>a.map(v=>'<option value="'+v+'" '+(v===id?'selected':'')+'>'+label(v)+'</option>').join('')
 const choose='<div class="select12"><label>연도 <select id="year12">'+options(years,y,n=>n+'년')+'</select></label><label>학기 <select id="term12">'+options(ts.filter(v=>year12(v)===y),t,sem)+'</select></label></div>'
 const yearsKnown=new Set(C.map(c=>record12(c.id)?.catalogYear).filter(Boolean))
 const note=yearsKnown.has(y)?'해당 연도 교육과정에 등록된 과목이에요. 수강신청 전 실제 분반과 시간표를 확인하세요.':y+'년 개설 정보가 아직 없어요. 이전 교육과정에 있는 과목은 임시 계획으로만 추가되며 예상 학점에 포함되지 않아요.'
 const filter=groups.map(k=>'<button class="btn sm" data-filter12="'+k+'" aria-pressed="'+(category===k)+'">'+k+'</button>').join('')
 const cards=[]
 if(model.basis)for(const r of list12(p,model,t)){
  if(cards.length>limit)break
  const {c,warning,activity}=r
  if(!activity&&blocked(c,t))continue
  const label=activity?'참여 계획 추가':warning?'임시 계획 추가':'로드맵 추가'
  cards.push(`<article><div><small>${esc([...r.tags].join(' · '))} · ${activity?(activity.points??'—')+'pt':c.cr+'학점'}</small><h3>${esc(c.name)}</h3><div>${esc(r.reasons.join(' · ')||'전체 졸업학점 보완')}</div>
  ${activity?'':warning?'<strong>개설 미확정 · '+(r.reference?r.reference+'년 자료':'이전 자료')+'</strong>':'<small>'+calendarLabel(t)+' 교육과정</small>'}</div>
  <button class="btn sm" data-add12="${esc(c.id)}" data-at12="${t}">${label}</button></article>`)
 }
 const empty=model.basis?'이 조건에서 추가할 수 있는 과목이나 활동이 없어요. 학기나 분류를 바꿔 보세요.':'입학 연도와 트랙에 맞는 기준이 없어 추천을 보류했어요.'
 const body=`<div class="find12">${choose}<p>${note}</p><div class="tags12">${filter}</div>
 <details><summary>어떻게 추천하나요?</summary>이미 들었거나 계획한 과목을 제외하고, 미충족 전공기초·전공지정, 교양필수와 남은 영역, 진로 연관성을 우선해요. 선수과목과 학기 한도를 확인하며, 비교과는 해당 학기에 등록된 공고만 보여줘요.</details>
 ${cards.slice(0,limit).join('')||'<p role="status">'+empty+'</p>'}${cards.length>limit?'<button class="btn" id="more12">더 보기</button>':''}</div>`
 return title+panel('졸업요건별 추천',body)
}
workspaceViews.missing=page12
document.addEventListener('change',e=>{
 const el=e.target
 if(!['year12','term12'].includes(el.id))return
 if(el.id==='year12'){
  const slots=ALL_TERMS.filter(t=>year12(t)===+el.value&&t>=state.profile.current&&!planBlocked(plan(),t)&&!state.unverifiedGap?.includes(Math.floor(t)))
  selected=slots.find(t=>term12(t)===term12(selected))??slots.find(Number.isInteger)??slots[0]
 }else selected=+el.value
 limit=8;render();$(el.id)?.focus({preventScroll:true})
})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-add12],[data-filter12],#more12')
 if(!b||page!=='missing')return
 if(b.dataset.add12){
  const code=b.dataset.add12,t=Number(b.dataset.at12)
  if(t!==selected||!catalog[code]||planBlocked(plan(),t))return
  if(PROGRAM_BY_ID[code])return addCode(code,t)
  const reason=blocked(catalog[code],t)
  if(reason)return toast(reason)
  if(addCode(code,t)&&availability12(code,t))toast('임시 계획에 추가했어요. 개설 확인 전까지 예상 학점에서 제외해요.')
  return
 }
 if(b.id==='more12')limit+=8
 else{category=b.dataset.filter12;limit=8}
 render()
})
for(const id of ['grad','track']){
 const old=workspaceViews[id]
 workspaceViews[id]=()=>{
  const d=part(old()),m=requirementModel()
  if(!m.basis)return d.innerHTML
  const rows=m.detail12.checks.map(([name,a,b,n])=>[name,String(a),String(b),String(n),m.gap||m.m.pending?'확인 필요':a>=n?'충족':b>=n?'충족 예상':(n-b)+(name.includes('영역')?'영역':'학점')+' 부족'])
  const section=panel('세부 이수 기준',table(['구분','취득','계획 포함','기준','상태'],rows)+'<p class="note12">전공기초와 전공지정은 각 트랙 학점에 포함돼요. 공통 과목은 인정 트랙을 확인하세요. 학점 외 필수 과목과 예외는 학사 점검에서 확인하세요.</p>')
  d.querySelector('.heading')?.insertAdjacentHTML('afterend',section)
  return d.innerHTML
 }
}
})()
