// Keep raw attempts editable. Only the transcript projection collapses statuses.
function progressMark(s){
 const [tone,label]=s.key==='done'?['done','이수완료']:s.key==='doing'?['doing','수강 중']:
  s.key==='planned'?['planned','계획 중']:['unearned','미이수']
 return `<span class="state13 ${tone}">${label}</span>`+(s.note?'<small class="history-note54">'+esc(s.note)+'</small>':'')
}
function transcriptCourse13(c,m){
 const past=m.confirmed121?.historicalCourses?.[c.id]
 return past?{...c,...past}:c
}
function trackKind13(c,track,m){
 const past=m.confirmed121?.historicalCourses?.[c.id]
 if(past)return past.byTrack[track]||past.base
 const attempt=m.audit.done.get(c.id)||m.audit.current.get(c.id)||m.audit.accepted.get(c.id)
 const variants=record12(c.id)?.assignments?.filter(a=>a.track===track&&['전기','전선','전필'].includes(a.category))||[]
 const exact=attempt&&variants.find(a=>a.term===term12(attempt.term)&&a.active)
 const kind=c.byTrack?.[track]
 if(exact)return exact.category
 if(['전기','전선','전필'].includes(kind))return kind
 return (variants.find(a=>a.active)||variants[0])?.category||c.base
}
// Derive a single visible row per course without changing the audit or the plan.
function transcriptStatus54(c,p,m){
 const raw=courseProgress(c,p,m),a=m.audit
 if(raw.key==='done')return raw
 const current=a.current.get(c.id)
 if(current)return {key:'doing',term:current.term,raw:raw.key,note:a.held.has(c.id)?'예상 학점 제외':''}
 if(raw.key==='held'&&a.proposed.has(c.id))return {...raw,key:'planned',raw:'held',note:'예상 학점 제외'}
 if(raw.key==='held')return {...raw,note:'인정 확인 필요'}
 if(raw.key==='pending'){
  const attempt=state.history.find(h=>h.code===c.id&&h.term===raw.term)
  if(attempt?.grade==='F')return {...raw,key:'failed',note:'F'}
  return {...raw,note:attempt?.status==='cancelled'?'수강 취소':'결과 확인 필요'}
 }
 return raw
}
function transcriptRows54(p,m,expanded){
 const a=m.audit,major=[],general=[]
 // Do not scan the school catalog for the default transcript.
 const visible=new Set([...a.done.keys(),...a.current.keys()])
 if(expanded){
  for(const item of [...state.history,...p.entries,...a.pending])visible.add(item.code)
 }
 const candidates=expanded?C:Array.from(visible,code=>catalog[code])
 for(const entry of candidates){
  if(!entry?.cr)continue
  const c=transcriptCourse13(entry,m)
  const inTrack=c.tracks.some(t=>p.tracks.includes(t))
  if(!visible.has(c.id)&&(!inTrack||(typeof campusStore!=='undefined'&&!record12(c.id))))continue
  const progress=transcriptStatus54(c,p,m)
  if(!expanded&&!['done','doing'].includes(progress.key))continue
  const row={...c,progress}
  if(inTrack)major.push(row)
  else if(c.base!=='확인 필요')general.push(row)
 }
 return {major,general}
}
function byProgress54(a,b){
 const rank={doing:0,done:1,planned:2,failed:3,pending:4,held:4,new:5}
 return (rank[a.progress.key]??5)-(rank[b.progress.key]??5)
}
function compactTrackRows(items,p,m,track){
 return items.map(c=>{
  const s=c.progress,actual=m.audit.done.get(c.id),actionKey=s.raw||s.key
  const owner=actual?.assignedTrack||p.entries.find(x=>x.code===c.id)?.assignedTrack
  const shared=c.tracks.filter(t=>p.tracks.includes(t)).length>1
  const required=track&&basisAvailable(p)&&trackRules[track]?.required.includes(c.id)
  const title=`<div class="compact-course-name"><b>${esc(c.name)}</b><small>${esc(c.id)}${shared?' · '+(owner?esc(owner)+' 배정':'공통 인정 후보'):''}</small>${required?'<span class="req-flag">필수요건</span>':''}</div>`
  const canAdd=['new','failed'].includes(s.key)&&!p.entries.some(e=>e.code===c.id&&!['failed','cancelled'].includes(status(e)))&&!state.history.some(h=>h.code===c.id&&['done','doing'].includes(h.status))
  const action=canAdd?btn('추가','trackadd','sm',`data-code="${esc(c.id)}"`):actionKey==='pending'?go('확인','confirm','sm'):actionKey==='held'?go('점검','recover','sm'):s.term!=null?btn('학기','openyear','sm',`data-term="${s.term}"`):'—'
  return [title,actual?.credit??c.cr,progressMark(s),action]
 })
}
function trackSection23(p,m,k,track,pool,model,expanded){
 const r=model.rows.find(v=>v.track===track)
 const items=pool.filter(c=>c.tracks.includes(track))
 const req=r?.required||[],remaining=req.filter(code=>!m.doneCodes.includes(code))
 const kinds=['전필','전선','전기']
 if(items.some(c=>['전지','토대'].includes(trackKind13(c,track,m))))kinds.push('이전 이수구분')
 const groups=kinds.map(key=>{
  if(key==='이전 이수구분'){
   const prior=items.filter(c=>['전지','토대'].includes(trackKind13(c,track,m)))
    .map(c=>({...c,name:c.name+' ('+trackKind13(c,track,m)+')'}))
   return '<details class="track-type-section" open><summary class="track-type-title">이전 이수구분 · 인정 확인 필요</summary>'+
    table(['교과목','학점','이수 상태',''],compactTrackRows(prior,p,m,track),'')+'</details>'
  }
  const rows=items.filter(c=>trackKind13(c,track,m)===key)
   .sort((a,b)=>byProgress54(a,b)||Number(req.includes(b.id))-Number(req.includes(a.id))||a.name.localeCompare(b.name,'ko'))
  if(!rows.length)return ''
  return `<details class="track-type-section ct-${courseTypes[key][0]}" ${!expanded||key==='전필'||rows.length<=5||rows.some(c=>c.progress.key==='doing')?'open':''}>
   <summary class="track-type-title">${courseTypes[key][1]} (${key}) <span>${rows.length}과목</span></summary>
   ${table(['교과목','학점','이수 상태',''],compactTrackRows(rows,p,m,track),'해당 과목 없음')}</details>`
 }).join('')
 const meter=r?.actualRatio==null?'확인 필요':percentText(r.actualRatio)+' / '+percentText(r.projectedRatio)
 return `<section class="card track-course-section track23-panel" data-course-group="${k}" id="requirement-${k}" tabindex="-1">
  <div class="track23-heading"><span class="track-number ${k}">${k==='track1'?'트랙 1':'트랙 2'}</span><h2>${esc(trackNames[track]||track)}</h2></div>
  <div class="track23-stats"><div><small>취득 확정</small><strong>${r?.earned??'—'}<em>학점</em></strong></div><div><small>계획 포함</small><strong>${r?.expected??'—'}<em>학점</em></strong></div><div><small>목표</small><strong>${r?.target??'—'}<em>학점</em></strong></div></div>
  <div class="track23-meter"><span>전공학점 충족률</span><b>${meter}</b>${r?.actualRatio==null?'':`<div class="dual-progress"><i class="projection" style="width:${r.projectedRatio}%"></i><i class="confirmed" style="width:${r.actualRatio}%"></i></div>`}</div>
  ${r?.major?`<p class="note12">${majorText(r)} · 계획 포함 ${r.major.expected}학점 ${go('졸업요건 확인','grad','sm')}</p>`:''}
  ${expanded&&req.length?`<details class="track23-required"><summary>지정 필수과목 중 미이수</summary>${remaining.map(k=>esc(catalog[k]?.name||k)).join(' · ')||'지정 과목 취득 완료'}</details>`:''}
  ${groups||'<p class="history-empty54">'+(expanded?'표시할 과목이 없어요.':'이수완료 또는 수강 중인 과목이 없어요.')+'</p>'}</section>`
}
function generalHistory23(p,m,scope,items){
 const groups=[['교필','교양필수'],['선필교','선택필수교양'],['일교','일반교양'],['일선','일반선택']]
 const html=groups.filter(([k])=>scope==='all'||(scope==='general'&&k!=='일선')||(scope==='other'&&k==='일선')).map(([kind,label])=>{
  const rows=items.filter(c=>{
   if(kind==='일선')return ['일선','일반선택'].includes(classify(c,p))
   if(kind==='일교')return ['일교','일반교양','교양'].includes(c.base)
   return c.base===kind
  }).sort((a,b)=>byProgress54(a,b)||(a.progress.term??0)-(b.progress.term??0))
  if(!rows.length)return ''
  const lines=rows.map(c=>{
   const s=c.progress,h=m.audit.done.get(c.id)||m.audit.current.get(c.id)
   const semester=h?.calendar||(s.term!=null?calendarLabel(s.term):'—')
   return [esc(c.name),h?.credit??c.cr,esc(semester),progressMark(s)]
  })
  return `<details class="card general-history-group ct-${courseTypes[kind][0]}" ${scope!=='all'||rows.some(c=>c.progress.key==='doing')?'open':''}>
   <summary><b>${label} (${kind})</b><span>${rows.length}과목</span></summary>
   ${table(['교과목','학점','학기','이수 상태'],lines)}</details>`
 }).join('')
 return html||(['general','other'].includes(scope)?'<p class="history-empty54">해당 영역에 표시할 과목이 없어요.</p>':'')
}
function trackCourseView(){
 const model=requirementModel(),{p,m}=model
 const scopes=[['all','전체 영역'],['track1','제1트랙'],['track2','제2트랙'],['general','교양'],['other','일반선택'],['common','공통']]
 const scope=trackGroupFilter,expanded=trackCourseFilter==='all'
 const title='이수내역 · 트랙별 현황'
 const {major:pool,general}=transcriptRows54(p,m,expanded)
 const shared=pool.filter(c=>p.tracks.every(t=>c.tracks.includes(t))).sort(byProgress54)
 const sections=['track1','track2'].map((k,i)=>scope==='all'||scope===k?trackSection23(p,m,k,p.tracks[i],pool,model,expanded):'').join('')
 const filters=`<div class="filterbar track23-filter scope13">
  <div class="seg" role="group" aria-label="과목 영역">${scopes.map(([k,l])=>`<button data-action="trackscope" data-value="${k}" aria-pressed="${scope===k}" class="${scope===k?'active':''}">${l}</button>`).join('')}</div>
  <button type="button" class="history-switch54" role="switch" aria-checked="${expanded}" aria-describedby="history-hint54" data-action="trackfilter" data-value="toggle">미이수 과목 보기<span aria-hidden="true"></span></button>
 </div>`
 const common=scope==='common'||(scope==='all'&&shared.length)?panel('공통 인정 후보',table(['교과목','학점','이수 상태',''],compactTrackRows(shared,p,m,null),'공통 과목이 없어요.')):''
 const hint=expanded?'계획 중인 과목과 미이수 과목을 함께 표시해요. 교양·일반선택은 이력이나 계획에 있는 과목만 보여요.':'이수완료·수강 중인 과목만 표시해요. 미이수 과목 보기를 켜면 계획 중인 과목도 볼 수 있어요.'
 return heading(title,'<span id="history-hint54">'+hint+'</span>',go('내게 맞는 과목 찾기','missing','primary'))+
  currentLine()+basisNotice(model)+'<div class="course-legend-wrap">'+courseLegend()+'</div>'+filters+
  (sections?`<div class="track23-grid ${scope==='all'?'':'single13'}">${sections}</div>`:'')+
  (common?'<div class="history-common54">'+common+'</div>':'')+generalHistory23(p,m,scope,general)+sourceNote()
}
