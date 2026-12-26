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
 const kind29=r=>r.kind==='수업'?'class':r.kind==='개인 일정'?'personal':r.kind==='교외활동'?'outside':'activity'
 const timeSpan29=(a,b)=>hm29(a)+'~'+hm29(b)
 const pos29=(a,b,min,max)=>'top:'+((a-min)*100/(max-min))+'%;height:'+((b-a)*100/(max-min))+'%;'
 function rowLink29(r){
  if(r.id)return 'data-w29="edit-event" data-event29="'+h(r.id)+'"'
  if(r.kind==='수업')return 'data-w29="edit-class" data-key29="'+h(classKey29({...r,planId:plan().id}))+'"'
  return 'data-w29="notice" data-code29="'+h(r.code)+'" data-date29="'+h(r.date)+'"'
 }
 function block29({row:r,lane,count,overlaps},min,max){
  const section=r.section?r.section.replace(/^[주야합] /,'')+'반':'',info=[r.place,section].filter(Boolean).join(' · ')||(r.id?r.detail:'')
  const label=[r.kind,r.title,r.time,r.section?r.section+'분반':'',r.place||(r.id?r.detail:''),...overlaps.map(o=>'시간 겹침 '+timeSpan29(o.start,o.end))].filter(Boolean).join(' · ')
  const style=pos29(r.start,r.end,min,max)+'left:'+(lane*100/count)+'%;width:'+(100/count)+'%'
  const marks=overlaps.map(o=>'<i aria-hidden="true" class="w29-overlap" style="'+pos29(o.start,o.end,r.start,r.end)+'"></i>').join('')
  return '<button type="button" class="w29-block '+kind29(r)+(r.conflict?' collision':'')+(r.end-r.start<40?' compact':'')+'" '+rowLink29(r)+' title="'+h(label)+'" aria-label="'+h(label)+'" style="'+style+'"><span><b>'+h(r.title)+'</b>'+
   (info?'<small>'+h(info)+'</small>':'')+'<small>'+timeSpan29(r.start,r.end)+'</small></span>'+marks+'</button>'
 }
 function slotsForDay29(day,date,rows,min,max){
  const periods=periods29(day)
  const units=[]
  for(let n=min;n<max;){
   const p=periods.find(x=>x.start===n)
   const next=periods.find(x=>x.start>n)?.start
   const limit=next||Math.min(max,Math.ceil((p?.end||n+60)/60)*60)
   const label=p?(p.first+(p.last===p.first+'M'?'':'~'+p.last)+'교시'):''
   units.push({start:n,end:p?.end??limit,limit,label})
   n=limit
  }
  let buttons=''
  for(const unit of units){
   const emit=(start,limit)=>{
    if(start>=limit)return
    const end=Math.min(limit,unit.end>start?unit.end:limit,1439)
    if(start>=end)return
    const tag=start===unit.start?unit.label:''
    const label=dayNames[day]+'요일 '+date+' '+timeSpan29(start,end)+' 일정 추가'
    buttons+='<button type="button" class="w29-slot" data-w29="slot" data-date29="'+date+'" data-start29="'+hm29(start)+'" data-end29="'+hm29(end)+'" aria-label="'+label+'" title="'+label+'" style="'+pos29(start,limit,min,max)+'">'+(limit-start>=24?'<span>'+tag+'</span>':'')+'</button>'
   }
   let cursor=unit.start
   for(const r of rows){
    if(r.start>=unit.limit)break
    if(r.end<=cursor)continue
    emit(cursor,r.start)
    cursor=r.end
   }
   emit(cursor,unit.limit)
  }
  return buttons
 }
 function grid29(v){
  const timed=v.rows.filter(r=>r.start!=null),today=today29()
  const min=Math.floor(Math.min(540,...timed.map(r=>r.start))/60)*60
  const max=Math.ceil(Math.max(1380,...timed.map(r=>r.end))/60)*60
  const hours=Array.from({length:(max-min)/60},(_,i)=>'<span>'+hm29(min+i*60)+'</span>').join('')
  const head=v.dates.map((date,i)=>'<div class="w29-day-head'+(date===today?' today':'')+(i===5?' sat':i===6?' sun':'')+'"'+(date===today?' aria-current="date"':'')+'><b>'+dayNames[i]+'</b> '+date.slice(5).replace('-','.')+(date===today?'<em>오늘</em>':'')+'</div>').join('')
  const cols=v.dates.map((date,i)=>{
   const rows=timed.filter(r=>r.date===date)
   return '<div class="w29-day'+(date===today?' today':'')+(i>=5?' weekend':'')+'" role="group" aria-label="'+dayNames[i]+'요일 '+date+'">'+slotsForDay29(i,date,rows,min,max)+lanes29(rows).map(item=>block29(item,min,max)).join('')+'</div>'
  }).join('')
  const unknown=v.rows.filter(r=>r.start==null)
  const unscheduled=unknown.map(r=>'<button type="button" class="w29-pending '+kind29(r)+'" '+rowLink29(r)+'>'+dayNames[v.dates.indexOf(r.date)]+' · '+h(r.title)+' · '+h(r.time)+'</button>').join('')
  return (unknown.length?'<div class="w29-unscheduled"><b>시간 확인 필요</b>'+unscheduled+'</div>':'')+
   '<div class="w29-scroll w29-board" tabindex="0" role="region" aria-label="요일별 일정"><div class="w29-grid" style="--hours:'+((max-min)/60)+'"><div class="w29-day-head w29-corner">시간</div>'+head+
   '<div class="w29-rail">'+hours+'</div>'+cols+'</div></div>'
 }
 function weekCard29(){
  const current=monday29(today29()),week=week29(),v=view29()
  shownWeek=week
  const collision=v.rows.some(r=>r.conflict)
  const legend='<div class="w29-key"><span class="class">수업</span><span class="activity">비교과</span><span class="personal">개인 일정</span><span class="outside">교외활동</span>'+(collision?'<span class="w29-alert">시간 겹침</span>':'')+'</div>'
  const rows=[...v.rows,...v.notes].map(r=>'<tr><td>'+h(r.date||r.from+' ~ '+r.to)+'</td><td>'+h(r.kind)+'</td><td><b>'+h(r.title)+'</b>'+(r.section?'<small>'+h(r.section)+'</small>':'')+'</td><td>'+h(r.time)+(r.conflict?'<small class="w29-alert">시간 겹침</small>':'')+'</td><td>'+h(r.source)+(r.detail?'<small>'+h(r.detail)+'</small>':'')+'</td><td>'+(r.id||r.kind==='수업'?'<button type="button" class="btn sm" '+rowLink29(r)+'>수정</button>':'—')+'</td></tr>').join('')
  const empty=rows?'':'<p class="w29-empty">등록된 일정이 없어요. 수업 시간을 설정하거나 빈칸을 눌러 일정을 추가해 주세요.</p>'
  return '<section class="card week29" id="week29" aria-label="주간 시간표"><div class="w29-head"><div><h2>'+(current===week?'이번 주 시간표':'선택한 주의 시간표')+'</h2><p>'+week.replaceAll('-','.')+' ~ '+v.dates[6].replaceAll('-','.')+' · '+h(plan().name)+' 기준</p></div><div class="w29-actions">'+btn29('엑셀 다운로드','export')+btn29('수업 시간 설정','class')+btn29('＋ 일정 추가','event','btn primary sm')+'</div></div>'+
   '<div class="w29-nav">'+btn29('‹ 이전 주','prev')+btn29('이번 주','today')+btn29('다음 주 ›','next')+'<label>날짜 선택 <input type="date" id="w29-date" min="1901-01-01" max="2199-12-31" value="'+week+'"></label></div>'+
   '<div class="w29-tools">'+legend+'<span>빈칸을 누르면 해당 시간에 일정을 추가할 수 있어요.</span></div>'+
   (v.missing?'<div class="w29-setup">현재 학기 과목 '+v.missing+'개의 수업 시간이 비어 있어요. '+btn29('분반 선택','class','w29-link')+'</div>':'')+
   grid29(v)+
   '<p class="w29-help">월·수·목은 75분, 화·금은 50분 기준이에요. 정규학기 교시와 일치하지 않는 수업은 원문으로 표시해요. 비교과 공고의 운영일은 참여 확정과 별개예요.</p>'+
   (!saved29()?'<p class="w29-alert">저장된 시간표 형식을 확인해 주세요. 기존 기록을 덮어쓰지 않습니다.</p>':'')+
   '<h3>시간표 내역</h3>'+empty+(rows?'<div class="w29-scroll" tabindex="0" role="region" aria-label="상세 일정"><table class="w29-table"><thead><tr><th>날짜</th><th>구분</th><th>과목·활동</th><th>시간</th><th>출처·상세</th><th>관리</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'')+'</section>'
 }
 function paint29(){
  const el=document.getElementById('week29')
  if(el&&page==='timetable'&&state.setupDone){
   const board=el.querySelector?.('.w29-board'),left=board?.scrollLeft,top=board?.scrollTop
   el.outerHTML=weekCard29()
   const next=document.getElementById('week29')?.querySelector?.('.w29-board')
   if(board&&next){next.scrollLeft=left;next.scrollTop=top}
  }
 }
 workspaceViews.timetable=()=>{
  const title=heading('개인시간표','수업, 비교과, 개인 일정과 교외활동을 한 주 단위로 관리해요.',go('종합현황으로 돌아가기','home'))
  if(!state.setupDone)return title+currentLine()
  void refreshFeed29()
  return title+currentLine()+weekCard29()
 }
 async function refreshFeed29(){
  if(!sameOrigin()||document.hidden||page!=='timetable'||feedLoad||Date.now()-lastFeed<3600000)return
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
  if(!list.some(e=>e.code===code))code=(list.find(e=>!saved29().classes.some(c=>classKey29(c)===classKey29(keyFor29(p,e))))||list[0]).code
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
 function eventDialog29(id='',slot={}){
  if(!saved29())return toast('기존 시간표를 먼저 확인해 주세요.')
  const p=plan(),old=saved29().events.find(x=>x.id===id&&x.planId===p.id),v=view29()
  if(id&&!old)return
  const programs=selectedPrograms29(p)
  const date=old?.date||slot.date29||(today29()>=v.dates[0]&&today29()<=v.dates[6]?today29():v.dates[0])
  showModal(old?'일정 수정':'일정 추가','<form id="week-event29" data-plan="'+h(p.id)+'" data-id="'+h(old?.id||'')+'">'+
   field29('계획에 등록된 비교과 연결 (선택)','w29-event-program','<select id="w29-event-program" name="programId">'+opt29('','직접 입력',!old?.programId)+programs.map(x=>opt29(x.id,x.name,x.id===old?.programId)).join('')+(old?.programId&&!programs.some(x=>x.id===old.programId)?opt29(old.programId,'기존 연결 활동',true):'')+'</select>')+
   field29('구분','w29-event-kind','<select id="w29-event-kind" name="kind">'+['개인 일정','비교과','교외활동'].map(x=>opt29(x,x,x===(old?.kind||'개인 일정'))).join('')+'</select>')+
   field29('일정명','w29-event-title','<input id="w29-event-title" name="title" required maxlength="180" value="'+h(old?.title||'')+'">')+
   field29('날짜','w29-event-date','<input id="w29-event-date" name="date" type="date" required min="1901-01-01" max="2199-12-31" value="'+h(date)+'">')+
   '<div class="grid g2">'+field29('시작 시간','w29-event-start','<input id="w29-event-start" name="start" type="time" value="'+h(old?.start||slot.start29||'')+'">')+field29('종료 시간','w29-event-end','<input id="w29-event-end" name="end" type="time" value="'+h(old?.end||slot.end29||'')+'">')+'</div>'+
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
  else if(a==='slot')eventDialog29('',b.dataset)
  else if(a==='edit-class'){
   const p=plan(),c=courseChoices29(p).find(e=>classKey29(keyFor29(p,e))===b.dataset.key29)
   if(c)classDialog29(c.term,c.code)
  }
  else if(a==='notice'){
   const r=view29().rows.find(r=>r.kind==='비교과'&&!r.id&&r.code===b.dataset.code29&&r.date===b.dataset.date29)
   if(r)showModal('비교과 운영 일정','<h3>'+h(r.title)+'</h3><p>'+h(r.date)+' · '+h(r.time)+'</p><p>'+h(r.source)+'</p>')
  }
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
  else if(el.id==='w29-event-kind'&&el.value==='개인 일정')el.form.elements.programId.value=''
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
   const row={id,planId:plan().id,kind:f.kind.value,title:f.title.value.trim(),date:f.date.value,start:f.start.value,end:f.end.value,note:f.note.value.trim(),programId:f.kind.value==='개인 일정'?'':f.programId.value}
   void store29({...v,events:[...v.events.filter(x=>x.id!==id||x.planId!==row.planId),row]},'일정을 저장했어요.')
  }
 })
 // Only the open timetable is refreshed; previous-week navigation is never overwritten.
 function tick29(){if(!state.setupDone||page!=='timetable'||document.hidden)return;if(!chosenWeek&&shownWeek!==monday29(today29()))paint29();void refreshFeed29()}
 document.addEventListener('visibilitychange',tick29)
 if(sameOrigin())setInterval(tick29,60000)
 if(page==='timetable')render()
})()
