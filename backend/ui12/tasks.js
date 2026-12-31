// This panel is read-only: recommendations never add or change a plan.
let weekSnapshot128=null,openCurrentWeek128=null
function actionAttrs128(t){
 const a=s=>esc(s)
 if(t.action==='nav')return 'data-action="nav:'+a(t.value)+'"'
 if(t.action==='program')return 'data-action="programdetail" data-id="'+a(t.value)+'"'
 if(t.action==='weekly')return 'data-w29="'+a(t.value)+'"'+(t.date?' data-date29="'+a(t.date)+'"':'')
 if(t.action==='week')return 'data-task128="week"'
 return 'data-task128="'+a(t.action)+'" data-value128="'+a(t.value)+'"'
}
function renderTasks128(items,{weekly=false,current=true,planName='',loading=false}={}){
 const id=weekly?'week-actions128':'home-actions128',title=weekly?(current?'이번 주 할 일':'선택한 주 확인 사항'):'지금 할 일'
 const row=t=>'<li><button type="button" class="action128" '+actionAttrs128(t)+'>'+
  '<span class="action-label128'+(t.rank<=8?' urgent128':'')+'">'+esc(t.label)+'</span>'+
  '<span class="action-copy128"><strong>'+esc(t.title)+'</strong><span class="action-reason128">'+esc(t.reason)+'</span>'+
  '<span class="action-cta128">'+esc(t.cta)+' <span aria-hidden="true">›</span></span></span></button></li>'
 const sorted=taskSort128(items),list=rows=>'<ul class="action-list128">'+rows.map(row).join('')+'</ul>'
 const note=weekly?(loading?'학교 분반 정보를 확인하고 있어요. ':'')+'등록된 일정과 확인 가능한 학교 공고 기준이에요.':
  '현재 선택한 로드맵 기준 · 학교 신청 및 졸업 판정은 별도 확인'
 return '<section id="'+id+'" class="'+(weekly?'week-actions128':'hub-tasks')+' tasks128" aria-labelledby="'+id+'-title">'+
  '<div class="actions-head128"><'+(weekly?'h3':'h2')+' id="'+id+'-title" tabindex="-1">'+title+'</'+(weekly?'h3':'h2')+'>'+
  '<span class="actions-count128">'+(sorted.length?sorted.length+'개 확인':'확인 사항 없음')+'</span></div>'+
  (planName?'<p class="actions-context128">'+esc(planName)+'</p>':'')+
  (sorted.length?list(sorted.slice(0,3)):'<p class="actions-empty128">'+(loading?'시간표를 확인하고 있어요.':weekly?'선택한 주에 별도로 확인할 일정이 없어요.':'현재 데이터에서 추가로 확인할 학업 항목을 찾지 못했어요.')+'</p>')+
  (sorted.length>3?'<details class="actions-more128"><summary>더 보기 · '+(sorted.length-3)+'개</summary>'+list(sorted.slice(3))+'</details>':'')+
  '<p class="actions-note128">'+note+'</p></section>'
}
function programTasks128(from,to,now=Date.now()){
 const p=plan(),interested=[...(state.programFavorites||[]),...p.entries.filter(e=>!['failed','cancelled'].includes(status(e))).map(e=>e.code)]
 const finished=state.history.filter(h=>['doing','done'].includes(h.status)).map(h=>h.code)
 const programs=(typeof PROGRAMS==='undefined'?[]:PROGRAMS).filter(x=>
  interested.includes(x.id)&&typeof PROGRAM_BY_ID!=='undefined'&&PROGRAM_BY_ID[x.id]&&programEligible(x,{track1:p.tracks[0],track2:p.tracks[1]}))
  .map(x=>({...x,open:programStatus(x,now)==='snapshot-open'}))
 return deadlineTasks128(programs,{interested,finished,from,to,now})
}
function homeItems128(model){
 const {p,m}=model,t=state.profile.current,now=Date.now(),today=today29(now)
 const issues=m.audit.issues.filter(x=>x.type!=='past').map(q=>(Number.isFinite(q.term)?calendarLabel(q.term)+' · ':'')+q.text)
 const tasks=academicTasks128({rows:model.rows,checks:model.detail12?.checks,basis:model.basis,commonOnly:model.commonOnly,
  gap:model.gap,pending:m.pending,pendingName:catalog[m.audit.pending[0]?.code]?.name,issues,changes:pendingEvents(p).length,retake:model.retake,
  chooseTrack:state.profile.tracksPending&&!p.tracks.some(Boolean)&&pendingLabel83()!=='학과제'&&!gates91()?.exempt,
  blocked:planBlocked(p,t),hasCurrent:[...p.entries,...state.history].some(e=>e.term===t&&catalog[e.code]?.cr>0&&!['failed','cancelled'].includes(status(e))),
  termLabel:calendarLabel(t)})
 const schedule=weekSnapshot128?.()||[]
 // The home link resets the week to the current KST week, not a stale history selection.
 const first=schedule[0]
 if(first)tasks.push({...first,key:'home-week-'+first.key,action:'week',cta:'이번 주 시간표 확인'})
 tasks.push(...programTasks128(today,shiftDay29(today,7),now))
 return taskSort128(tasks)
}
function homePanel128(model){
 return renderTasks128(homeItems128(model),{planName:model.p.name})
}
function renderWeekActions128(v,options,planName){
 const tasks=weekTasks128(v,options)
 tasks.push(...programTasks128(v.dates[0],v.dates[6]))
 return renderTasks128(tasks,{weekly:true,current:options.currentWeek,planName,loading:options.inTerm&&!options.ready&&!options.evidenceFailed&&options.missing.length>0})
}
;(()=>{
 const base=workspaceViews.home
 workspaceViews.home=()=>{
  const html=base()
  if(!state.setupDone)return html
  const d=part(html),panel=d.querySelector('.hub-tasks')
  if(panel)panel.outerHTML=homePanel128(requirementModel())
  return d.innerHTML
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-task128]')
  if(!b||!state.setupDone)return
  const action=b.dataset.task128
  if(action==='week'){
   if(openCurrentWeek128)openCurrentWeek128()
   else navigate('timetable')
   return
  }
  if(action==='audit'||action==='metric'){
   navigate('grad')
   const target=action==='audit'?document.querySelector('.issue18')?.closest('.card'):document.getElementById('requirement-'+b.dataset.value128)
   if(target){
    const details=target.querySelector('details')
    if(details)details.open=true
    target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start'})
   }
  }
 })
})()
