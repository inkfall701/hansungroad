// Weekly schedule stays in the signed-in account's existing saved space.
(()=>{
 const h=xml29,dayNames=['월','화','수','목','금','토','일']
 let chosenWeek=null,owner=null,stateOwner=null,shownWeek=null,evidence=null,evidenceLoad=null,evidenceFailed=false,lastFeed=0,feedLoad=null
 const feed=new Map((typeof NOTICE_ROWS==='undefined'?[]:NOTICE_ROWS).map(p=>[p.id,p]))
 const sameOrigin=()=>location.protocol==='http:'||location.protocol==='https:'
 const blank=()=>({classes:[],events:[]})
 function saved29(){return validWeekly29(state.weekly29)?state.weekly29||blank():null}
 function week29(){
  if(owner!==plan().id||stateOwner!==state){owner=plan().id;stateOwner=state;chosenWeek=null}
  return chosenWeek||monday29(today29())
 }
 function records29(p){
  const found=new Map()
  for(const e of [...p.entries,...state.history,...sourceAttempts()]){
   if(!catalog[e.code]||!ALL_TERMS.includes(e.term)||status(e)==='cancelled')continue
   const key=JSON.stringify([e.code,e.term])
   if(!found.has(key))found.set(key,e)
  }
  return [...found.values()]
 }
 function courseChoices29(p){
  return records29(p).filter(e=>catalog[e.code]?.cr>0).sort((a,b)=>a.term-b.term||catalog[a.code].name.localeCompare(catalog[b.code].name,'ko'))
 }
 function keyFor29(p,e){return {planId:p.id,year:year12(e.term),term:term12(e.term),code:e.code}}
 function selectedPrograms29(p){
  return [...new Set(records29(p).filter(e=>!catalog[e.code]?.cr).map(e=>e.code))].map(id=>feed.get(id)).filter(Boolean)
 }
 function view29(){
  const p=plan(),saved=saved29()||blank(),courses=courseChoices29(p),index=new Map(courses.map(e=>[classKey29(keyFor29(p,e)),e]))
  const classes=saved.classes.filter(c=>index.has(classKey29(c))).map(c=>({...c,title:catalog[c.code].name}))
  const events=saved.events.filter(e=>e.planId===p.id),programs=selectedPrograms29(p)
  const result=weeklyRows29(week29(),classes,events,programs)
  result.missing=courses.filter(e=>e.term===state.profile.current&&!classes.some(c=>classKey29(c)===classKey29(keyFor29(p,e)))).length
  return result
 }
 const btn29=(label,action,cls='btn sm',extra='')=>'<button type="button" class="'+cls+'" data-w29="'+action+'" '+extra+'>'+h(label)+'</button>'
 function weekCard29(){
  const current=monday29(today29()),week=week29(),v=view29()
  shownWeek=week
  const cells=v.dates.map((date,i)=>{
   const rows=v.rows.filter(r=>r.date===date)
   return '<div class="w29-day"><div class="w29-day-head'+(date===today29()?' today':'')+'"><b>'+dayNames[i]+'</b> '+date.slice(5).replace('-','.')+'</div>'+
    (rows.length?rows.map(r=>'<article class="w29-block '+(r.kind==='수업'?'class':'activity')+(r.conflict?' collision':'')+'"><small>'+h(r.time)+'</small><b>'+h(r.title)+'</b>'+(r.section?'<small>'+h(r.section)+'</small>':'')+(r.conflict?'<small>시간 겹침</small>':'')+'</article>').join(''):'<p class="w29-empty">—</p>')+'</div>'
  }).join('')
  const rows=[...v.rows,...v.notes].map(r=>'<tr><td>'+h(r.date||r.from+' ~ '+r.to)+'</td><td>'+h(r.kind)+'</td><td><b>'+h(r.title)+'</b>'+(r.section?'<small>'+h(r.section)+'</small>':'')+'</td><td>'+h(r.time)+(r.conflict?'<small class="w29-alert">시간 겹침</small>':'')+'</td><td>'+h(r.source)+(r.detail?'<small>'+h(r.detail)+'</small>':'')+'</td><td>'+(r.id?btn29('수정','edit-event','btn sm','data-event29="'+h(r.id)+'"'):'—')+'</td></tr>').join('')
  const empty=rows?'':'<p class="w29-empty">등록된 일정이 없어요. 진로로드맵의 과목 시간을 설정하거나 비교과 일정을 추가해 주세요.</p>'
  return '<section class="card week29" id="week29" aria-label="주간 시간표"><div class="w29-head"><div><h2>'+(current===week?'이번 주 시간표는 다음과 같습니다.':'선택한 주의 시간표')+'</h2><p>'+week.replaceAll('-','.')+' ~ '+v.dates[6].replaceAll('-','.')+' · '+h(plan().name)+' 기준</p></div><div class="w29-actions">'+btn29('엑셀 다운로드','export','btn primary')+btn29('수업 시간 설정','class')+btn29('＋ 일정 추가','event')+'</div></div>'+
   '<div class="w29-nav">'+btn29('‹ 이전 주','prev')+btn29('이번 주','today')+btn29('다음 주 ›','next')+'<label>날짜 선택 <input type="date" id="w29-date" min="1901-01-01" max="2199-12-31" value="'+week+'"></label></div>'+
   '<div class="w29-scroll" tabindex="0" role="region" aria-label="요일별 일정"><div class="w29-grid">'+cells+'</div></div>'+
   '<p class="w29-help">수업은 선택한 분반과 등록한 수업 기간을 기준으로 표시해요. 비교과는 계획에 담은 공고의 운영일을 기준으로 하며 실제 참여 확정과는 달라요. 학교 교시는 원문 표기 그대로 표시합니다.</p>'+
   (v.missing?'<p class="w29-help">현재 학기 수업 '+v.missing+'개는 시간 미설정 상태예요. 수업 시간 설정에서 추가할 수 있어요.</p>':'')+
   (!saved29()?'<p class="w29-alert">저장된 시간표 형식을 확인해 주세요. 기존 기록을 덮어쓰지 않습니다.</p>':'')+
   '<h3>시간표 내역</h3>'+empty+(rows?'<div class="w29-scroll" tabindex="0" role="region" aria-label="상세 일정"><table class="w29-table"><thead><tr><th>날짜</th><th>구분</th><th>과목·활동</th><th>시간</th><th>출처·상세</th><th>관리</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'')+'</section>'
 }
 function paint29(){
  const el=document.getElementById('week29')
  if(el&&page==='home'&&state.setupDone)el.outerHTML=weekCard29()
 }
 const baseHome29=workspaceViews.home
 workspaceViews.home=()=>{
  const html=baseHome29()
  if(!state.setupDone)return html
  const d=part(html),anchor=d.querySelector('.hub-top')||d.querySelector('.heading')
  anchor?.insertAdjacentHTML('afterend',weekCard29())
  return d.innerHTML
 }
 async function refreshFeed29(){
  if(!sameOrigin()||document.hidden||page!=='home'||feedLoad||Date.now()-lastFeed<3600000)return
  lastFeed=Date.now()
  feedLoad=fetch('/api/v1/public/programs',{credentials:'omit',cache:'no-store'}).then(r=>{if(!r.ok)throw Error('feed');return r.json()}).then(data=>{
   if(!Array.isArray(data.programs))return
   for(const p of data.programs)if(typeof p?.id==='string'&&typeof p.name==='string')feed.set(p.id,p)
   paint29()
  }).catch(()=>{}).finally(()=>{feedLoad=null})
 }
 function scheduleOptions29(code,t){
  if(!evidence||evidence.year!==year12(t))return []
  return (evidence.sections?.[code]||[]).filter(s=>s.term===term12(t)&&typeof s.time==='string'&&s.time.trim()&&!s.time.startsWith('상상더학기'))
 }
 function field29(label,name,markup){return '<div class="field"><label for="'+name+'">'+label+'</label>'+markup+'</div>'}
 const opt29=(value,label,sel=false)=>'<option value="'+h(value)+'" '+(sel?'selected':'')+'>'+h(label)+'</option>'
 function classContext29(form){
  if(!form||form.dataset.plan!==plan().id)return null
  const t=Number(form.elements.term.value),code=form.elements.code.value,p=plan()
  const course=courseChoices29(p).find(x=>x.term===t&&x.code===code)
  if(!course)return null
  const key=keyFor29(p,course),old=saved29()?.classes.find(c=>classKey29(c)===classKey29(key))
  return {key,old,t,code,options:scheduleOptions29(code,t)}
 }
 function sectionSelect29(form){
  const ctx=classContext29(form);if(!ctx)return
  const select=form.elements.section,oldValue=select.value
  const options=[opt29('manual','직접 입력')]+(ctx.old?.source==='school'?opt29('stored','저장된 분반 · '+ctx.old.mode+' '+ctx.old.section+' · '+ctx.old.raw):'')+
   ctx.options.map((s,i)=>opt29('school:'+i,[s.mode,s.section+'분반',s.time].join(' · '))).join('')
  select.innerHTML=options
  select.value=[...select.options].some(o=>o.value===oldValue)?oldValue:(ctx.old?.source==='school'?'stored':'manual')
  const note=form.querySelector('[data-section-note29]')
  note.textContent=ctx.options.length?'해당 연도·학기의 학교 분반을 선택하거나 직접 입력하세요.':evidenceFailed?'학교 분반을 불러오지 못했어요. 직접 입력할 수 있어요.':evidence?'이 학기·과목의 분반 자료가 없어요. 직접 입력하세요.':'분반 자료 확인 중 · 직접 입력할 수도 있어요.'
  sectionPreview29(form)
 }
 function sectionPreview29(form){
  const ctx=classContext29(form);if(!ctx)return
  const val=form.elements.section.value,manual=val==='manual',row=val==='stored'?ctx.old:ctx.options[Number(val.split(':')[1])]
  const input=form.elements.raw
  input.required=manual;input.disabled=!manual
  form.querySelector('[data-manual29]').hidden=!manual
  const preview=form.querySelector('[data-section-preview29]');preview.hidden=manual;preview.textContent=manual?'':row?.raw||row?.time||'분반을 다시 선택하세요.'
 }
 function loadEvidence29(){
  if(evidence||evidenceLoad||!sameOrigin())return
  evidenceFailed=false
  evidenceLoad=fetch('/api/v1/public/academics/evidence',{credentials:'omit'}).then(r=>{if(!r.ok)throw Error('evidence');return r.json()}).then(d=>{
   if(!Number.isInteger(d.year)||!d.sections||typeof d.sections!=='object')throw Error('format')
   evidence=d
  }).catch(()=>{evidenceFailed=true}).finally(()=>{evidenceLoad=null;const form=document.getElementById('week-class29');if(form)sectionSelect29(form)})
 }
 function classDialog29(t=state.profile.current,code=''){
  if(!saved29())return toast('기존 시간표를 먼저 확인해 주세요.')
  const p=plan(),choices=courseChoices29(p),terms=[...new Set(choices.map(e=>e.term))]
  if(!choices.length)return toast('진로로드맵에 과목을 먼저 등록해 주세요.')
  if(!terms.includes(t))t=terms[0]
  const list=choices.filter(e=>e.term===t)
  if(!list.some(e=>e.code===code))code=list[0].code
  const old=saved29().classes.find(c=>classKey29(c)===classKey29(keyFor29(p,{code,term:t})))
  showModal('수업 시간 설정','<form id="week-class29" data-plan="'+h(p.id)+'">'+
   field29('학기','w29-class-term','<select id="w29-class-term" name="term">'+terms.map(x=>opt29(x,calendarLabel(x),x===t)).join('')+'</select>')+
   field29('과목','w29-class-code','<select id="w29-class-code" name="code">'+list.map(e=>opt29(e.code,catalog[e.code].name+' · '+e.code,e.code===code)).join('')+'</select>')+
   '<p class="small muted">학교 시간표는 해당 학기 자료만 사용해요. 실제 수강 분반과 수업 시작·종료일을 확인해 주세요.</p>'+
   field29('분반·입력 방식','w29-class-section','<select id="w29-class-section" name="section">'+opt29(old?.source==='school'?'stored':'manual',old?.source==='school'?'저장된 분반':'직접 입력',true)+'</select>')+
   '<p class="small muted" data-section-note29></p><p class="w29-preview" data-section-preview29 hidden></p>'+
   '<div data-manual29>'+field29('요일과 시간 (한 줄에 한 수업)','w29-class-raw','<textarea id="w29-class-raw" name="raw" rows="4" maxlength="900" placeholder="월 09:00~10:15 / 상상관 204&#10;수 09:00~10:15">'+h(old?.source==='manual'?old.raw:'')+'</textarea>')+'</div>'+
   '<div class="grid g2">'+field29('수업 시작일','w29-class-from','<input id="w29-class-from" name="from" type="date" required min="1901-01-01" max="2199-12-31" value="'+h(old?.from||'')+'">')+
   field29('수업 종료일','w29-class-to','<input id="w29-class-to" name="to" type="date" required min="1901-01-01" max="2199-12-31" value="'+h(old?.to||'')+'">')+'</div>'+
   '<p class="small muted">방학·종강 이후에는 표시하지 않도록 실제 수업 기간을 입력해 주세요. 학기나 과목을 바꾸면 미저장 입력은 초기화돼요.</p>'+
   '<div class="w29-actions"><button type="submit" class="btn primary">시간표 저장</button>'+(old?btn29('수업 시간 삭제','delete-class'):'')+'</div></form>')
  sectionSelect29(document.getElementById('week-class29'));loadEvidence29()
 }
 function eventDialog29(id=''){
  if(!saved29())return toast('기존 시간표를 먼저 확인해 주세요.')
  const p=plan(),old=saved29().events.find(x=>x.id===id&&x.planId===p.id),v=view29()
  if(id&&!old)return
  const programs=selectedPrograms29(p)
  const date=old?.date||(today29()>=v.dates[0]&&today29()<=v.dates[6]?today29():v.dates[0])
  showModal(old?'비교과·교외활동 일정 수정':'비교과·교외활동 일정 추가','<form id="week-event29" data-plan="'+h(p.id)+'" data-id="'+h(old?.id||'')+'">'+
   field29('계획에 등록된 비교과 연결 (선택)','w29-event-program','<select id="w29-event-program" name="programId">'+opt29('','직접 입력',!old?.programId)+programs.map(x=>opt29(x.id,x.name,x.id===old?.programId)).join('')+(old?.programId&&!programs.some(x=>x.id===old.programId)?opt29(old.programId,'기존 연결 활동',true):'')+'</select>')+
   field29('구분','w29-event-kind','<select id="w29-event-kind" name="kind">'+['비교과','교외활동'].map(x=>opt29(x,x,x===(old?.kind||'비교과'))).join('')+'</select>')+
   field29('활동명','w29-event-title','<input id="w29-event-title" name="title" required maxlength="180" value="'+h(old?.title||'')+'">')+
   field29('활동일','w29-event-date','<input id="w29-event-date" name="date" type="date" required min="1901-01-01" max="2199-12-31" value="'+h(date)+'">')+
   '<div class="grid g2">'+field29('시작 시간','w29-event-start','<input id="w29-event-start" name="start" type="time" value="'+h(old?.start||'')+'">')+field29('종료 시간','w29-event-end','<input id="w29-event-end" name="end" type="time" value="'+h(old?.end||'')+'">')+'</div>'+
   field29('장소·메모','w29-event-note','<textarea id="w29-event-note" name="note" maxlength="300" rows="2">'+h(old?.note||'')+'</textarea>')+
   '<p class="small muted">시간이 정해지지 않았다면 두 시간란을 모두 비워 두세요. 일정 등록만으로 비교과 포인트가 인정되지는 않아요.</p><div class="w29-actions"><button type="submit" class="btn primary">일정 저장</button>'+(old?btn29('일정 삭제','delete-event'):'')+'</div></form>')
 }
 async function store29(next,message){
  if(!validWeekly29(next))return toast('날짜와 시간, 등록 개수 또는 입력 형식을 확인해 주세요.')
  const before=state.weekly29;state.weekly29=next
  if(!persist()){if(before===undefined)delete state.weekly29;else state.weekly29=before;return toast('저장할 수 없어요. 기존 기록은 유지됩니다.')}
  closeModal();paint29()
  try{if(typeof campusStore!=='undefined')await campusStore.flush();toast(message)}catch{toast('저장 실패 · 현재 탭의 일정은 유지돼요. 다시 저장해 주세요.')}
 }
 function export29(){
  const v=view29(),max=Math.max(1,...v.dates.map(d=>v.rows.filter(r=>r.date===d).length))
  const days=v.dates.map((date,i)=>dayNames[i]+' '+date),byDay=v.dates.map(d=>v.rows.filter(r=>r.date===d))
  const grid=[days,...Array.from({length:max},(_,i)=>byDay.map(a=>{const r=a[i];return r?[r.time,r.title,r.section,r.source,r.conflict?'시간 겹침':''].filter(Boolean).join('\n'):''}))]
  const detail=[['날짜','구분','과목·활동','학수번호·활동번호','분반','시간','출처','상세','확인 사항'],...[...v.rows,...v.notes].map(r=>[r.date||r.from+' ~ '+r.to,r.kind,r.title,r.code,r.section,r.time,r.source,r.detail,r.conflict?'시간 겹침':''])]
  const bytes=xlsx29([{name:'주간 시간표',rows:grid},{name:'시간표 내역',rows:detail}])
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),a=document.createElement('a')
  a.href=url;a.download='HSU_HEXA_주간시간표_'+week29()+'.xlsx';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-w29]');if(!b||!state.setupDone)return
  const a=b.dataset.w29
  if(a==='prev'||a==='next'){const n=shiftDay29(week29(),a==='prev'?-7:7);if(validDate29(n)&&n>='1901-01-01'&&n<='2199-12-31'){chosenWeek=n;paint29()}}
  else if(a==='today'){chosenWeek=null;paint29()}
  else if(a==='class')classDialog29()
  else if(a==='event')eventDialog29()
  else if(a==='edit-event')eventDialog29(b.dataset.event29)
  else if(a==='export'){try{export29()}catch{toast('엑셀 파일을 생성하지 못했어요.')}}
  else if(a==='delete-class'){
   const form=document.getElementById('week-class29'),ctx=classContext29(form),v=saved29()
   if(ctx?.old&&v&&confirm('이 수업의 시간표 설정만 삭제할까요?'))void store29({...v,classes:v.classes.filter(c=>classKey29(c)!==classKey29(ctx.key))},'수업 시간 설정을 삭제했어요.')
  }else if(a==='delete-event'){
   const form=document.getElementById('week-event29'),v=saved29()
   if(form?.dataset.plan===plan().id&&v&&confirm('이 일정만 삭제할까요?'))void store29({...v,events:v.events.filter(x=>x.id!==form.dataset.id||x.planId!==plan().id)},'일정을 삭제했어요.')
  }
 })
 document.addEventListener('change',e=>{
  const el=e.target
  if(el.id==='w29-date'&&validDate29(el.value)){chosenWeek=monday29(el.value);paint29();return}
  if(el.id==='w29-class-term')classDialog29(Number(el.value))
  else if(el.id==='w29-class-code')classDialog29(Number(el.form.elements.term.value),el.value)
  else if(el.id==='w29-class-section')sectionPreview29(el.form)
  else if(el.id==='w29-event-program'){
   const p=selectedPrograms29(plan()).find(x=>x.id===el.value)
   if(p){el.form.elements.title.value=p.name;el.form.elements.kind.value='비교과'}
  }
 })
 document.addEventListener('submit',e=>{
  const form=e.target
  if(!['week-class29','week-event29'].includes(form.id))return
  e.preventDefault()
  if(form.dataset.plan!==plan().id)return toast('계획이 변경됐어요. 다시 열어 주세요.')
  const v=saved29();if(!v)return toast('저장된 시간표를 먼저 확인해 주세요.')
  if(form.id==='week-class29'){
   const ctx=classContext29(form);if(!ctx)return toast('과목을 다시 확인해 주세요.')
   const val=form.elements.section.value
   let selection
   if(val==='manual')selection={source:'manual',mode:'',section:'',raw:form.elements.raw.value.trim()}
   else if(val==='stored'&&ctx.old?.source==='school')selection={source:'school',mode:ctx.old.mode,section:ctx.old.section,raw:ctx.old.raw}
   else if(val.startsWith('school:')){
    const row=ctx.options[Number(val.slice(7))]
    if(row)selection={source:'school',mode:row.mode,section:row.section,raw:row.time}
   }
   if(!selection)return toast('분반을 다시 선택해 주세요.')
   const row={...ctx.key,...selection,from:form.elements.from.value,to:form.elements.to.value}
   void store29({...v,classes:[...v.classes.filter(c=>classKey29(c)!==classKey29(row)),row]},'수업 시간표를 저장했어요.')
  }else{
   const f=form.elements,id=form.dataset.id||('w29-'+Date.now()+'-'+Math.random().toString(36).slice(2,10))
   const row={id,planId:plan().id,kind:f.kind.value,title:f.title.value.trim(),date:f.date.value,start:f.start.value,end:f.end.value,note:f.note.value.trim(),programId:f.programId.value}
   void store29({...v,events:[...v.events.filter(x=>x.id!==id||x.planId!==row.planId),row]},'일정을 저장했어요.')
  }
 })
 // Only the open dashboard is refreshed; previous-week navigation is never overwritten.
 function tick29(){if(!state.setupDone||page!=='home'||document.hidden)return;if(!chosenWeek&&shownWeek!==monday29(today29()))paint29();void refreshFeed29()}
 document.addEventListener('visibilitychange',tick29)
 if(sameOrigin())setInterval(tick29,60000)
 if(page==='home'&&state.setupDone){render();void refreshFeed29()}
})()
