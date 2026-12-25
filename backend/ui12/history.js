// Keep raw attempts editable. Only the transcript projection collapses statuses.
function progressMark(s){
 const [tone,label]=s.key==='done'?['done','이수완료']:s.key==='doing'?['doing','수강 중']:['unearned','미이수']
 return `<span class="state13 ${tone}">${label}</span>`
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
function compactTrackRows(items,p,m,track){
 return items.map(c=>{
  const s=courseProgress(c,p,m),actual=m.audit.done.get(c.id)
  const owner=actual?.assignedTrack||p.entries.find(x=>x.code===c.id)?.assignedTrack
  const shared=c.tracks.filter(t=>p.tracks.includes(t)).length>1
  const required=track&&basisAvailable(p)&&trackRules[track]?.required.includes(c.id)
  const title=`<div class="compact-course-name"><b>${esc(c.name)}</b><small>${esc(c.id)}${shared?' · '+(owner?esc(owner)+' 배정':'공통 인정 후보'):''}</small>${required?'<span class="req-flag">필수요건</span>':''}</div>`
  const canAdd=['new','failed'].includes(s.key)&&!p.entries.some(e=>e.code===c.id&&!['failed','cancelled'].includes(status(e)))&&!state.history.some(h=>h.code===c.id&&['done','doing'].includes(h.status))
  const action=canAdd?btn('추가','trackadd','sm',`data-code="${esc(c.id)}"`):s.key==='pending'?go('확인','confirm','sm'):s.key==='held'?go('점검','recover','sm'):s.term!=null?btn('학기','openyear','sm',`data-term="${s.term}"`):'—'
  return [title,actual?.credit??c.cr,progressMark(s),action]
 })
}
function trackSection23(p,m,k,track,pool,model){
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
   .sort((a,b)=>Number(req.includes(b.id))-Number(req.includes(a.id))||a.name.localeCompare(b.name,'ko'))
  return `<details class="track-type-section ct-${courseTypes[key][0]}" ${key==='전필'||rows.length<=5?'open':''}>
   <summary class="track-type-title">${courseTypes[key][1]} (${key}) <span>펼치기/접기</span></summary>
   ${table(['교과목','학점','이수 상태',''],compactTrackRows(rows,p,m,track),'해당 과목 없음')}</details>`
 }).join('')
 const meter=r?.actualRatio==null?'확인 필요':percentText(r.actualRatio)+' / '+percentText(r.projectedRatio)
 return `<section class="card track-course-section track23-panel" data-course-group="${k}" id="requirement-${k}" tabindex="-1">
  <div class="track23-heading"><span class="track-number ${k}">${k==='track1'?'트랙 1':'트랙 2'}</span><h2>${esc(trackNames[track]||track)}</h2></div>
  <div class="track23-stats"><div><small>취득 확정</small><strong>${r?.earned??'—'}<em>학점</em></strong></div><div><small>계획 포함</small><strong>${r?.expected??'—'}<em>학점</em></strong></div><div><small>목표</small><strong>${r?.target??'—'}<em>학점</em></strong></div></div>
  <div class="track23-meter"><span>전공학점 충족률</span><b>${meter}</b>${r?.actualRatio==null?'':`<div class="dual-progress"><i class="projection" style="width:${r.projectedRatio}%"></i><i class="confirmed" style="width:${r.actualRatio}%"></i></div>`}</div>
  ${r?.major?`<p class="note12">${majorText(r)} · 계획 포함 ${r.major.expected}학점 ${go('졸업요건 확인','grad','sm')}</p>`:''}
  ${req.length?`<details class="track23-required"><summary>지정 필수과목 중 미이수</summary>${remaining.map(k=>esc(catalog[k]?.name||k)).join(' · ')||'지정 과목 취득 완료'}</details>`:''}
  ${groups}</section>`
}
function generalHistory23(p,m,scope){
 const earned=[...m.audit.done].filter(([code])=>catalog[code]?.cr)
 const groups=[['교필','교양필수'],['선필교','선택필수교양'],['일교','일반교양'],['일선','일반선택']]
 return groups.filter(([k])=>scope==='all'||(scope==='general'&&k!=='일선')||(scope==='other'&&k==='일선')).map(([kind,label])=>{
  const rows=earned.filter(([code])=>{
   const c=transcriptCourse13(catalog[code],m)
   if(c.base==='확인 필요')return false
   if(c.tracks.some(t=>p.tracks.includes(t)))return false
   if(kind==='일선')return ['일선','일반선택'].includes(classify(c,p))
   if(kind==='일교')return ['일교','일반교양','교양'].includes(c.base)
   return c.base===kind
  })
  return `<details class="card general-history-group ct-${courseTypes[kind][0]}" ${scope==='all'?'':'open'}>
   <summary><b>${label} (${kind})</b></summary>
   ${table(['교과목','학점','학기','이수 상태'],rows.map(([code,h])=>[esc(transcriptCourse13(catalog[code],m).name),h.credit??catalog[code].cr,esc(h.calendar||calendarLabel(h.term)),progressMark({key:'done'})]),'이수한 과목이 없어요.')}</details>`
 }).join('')
}
function trackCourseView(){
 const model=requirementModel(),{p,m}=model
 const scopes=[['all','전체 영역'],['track1','제1트랙'],['track2','제2트랙'],['general','교양'],['other','일반선택'],['common','공통']]
 const scope=trackGroupFilter
 const title=page==='history'?'이수내역 조회':'트랙별 이수현황'
 const pool=C.map(c=>transcriptCourse13(c,m)).filter(c=>c.cr&&c.tracks.some(t=>p.tracks.includes(t))&&
   (record12(c.id)||typeof campusStore==='undefined'||m.audit.done.has(c.id)))
 const shared=pool.filter(c=>p.tracks.every(t=>c.tracks.includes(t)))
 const sections=['track1','track2'].map((k,i)=>scope==='all'||scope===k?trackSection23(p,m,k,p.tracks[i],pool,model):'').join('')
 const filters=`<div class="filterbar track23-filter scope13">
  <div class="seg"><button class="active" data-action="trackfilter" data-value="all" aria-pressed="true">전체 과목</button></div>
  <div class="seg" role="group" aria-label="과목 영역">${scopes.map(([k,l])=>`<button data-action="trackscope" data-value="${k}" aria-pressed="${scope===k}" class="${scope===k?'active':''}">${l}</button>`).join('')}</div>
 </div>`
 const common=scope==='common'||(scope==='all'&&shared.length)?panel('공통 인정 후보',table(['교과목','학점','이수 상태',''],compactTrackRows(shared,p,m,null),'공통 과목이 없어요.')):''
 return heading(title,'전공은 전체 과목을, 교양과 일반선택은 이수한 과목만 표시해요.',go('내게 맞는 과목 찾기','missing','primary'))+
  currentLine()+basisNotice(model)+'<div class="course-legend-wrap">'+courseLegend()+'</div>'+filters+
  (sections?`<div class="track23-grid ${scope==='all'?'':'single13'}">${sections}</div>`:'')+
  common+generalHistory23(p,m,scope)+sourceNote()
}
