// Keep raw attempts editable. Only the transcript projection collapses statuses.
function progressMark(s){
 const [tone,label]=s.key==='done'?['done','이수완료']:s.key==='doing'?['doing','수강 중']:
  s.key==='planned'?['planned','계획 중']:s.key==='failed'?['failed','미취득']:
  s.key==='new'?['untaken','미수강']:['pending','확인 필요']
 return `<span class="state13 ${tone}">${label}</span>`+(s.note?'<small class="history-note54">'+esc(s.note)+'</small>':'')
}
function transcriptCourse13(c,m){
 const past=m.confirmed121?.historicalCourses?.[c.id]
 return past?{...c,...past}:c
}
function trackKind13(c,track,m){
 const past=m.confirmed121?.historicalCourses?.[c.id]
 if(past)return past.byTrack?.[track]||past.base
 const attempt=c.progress?.term!=null?c.progress:m.audit.done.get(c.id)||m.audit.current.get(c.id)||m.audit.accepted.get(c.id)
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
 const pass=a.done.get(c.id)
 if(pass&&pass.grade!=='F')return {...raw,calendar:pass.calendar}
 const current=a.current.get(c.id)
 if(current)return {key:'doing',term:current.term,calendar:current.calendar,raw:raw.key,note:a.held.has(c.id)?'예상 학점 제외':''}
 // A future retake is not a passing grade. Show the original attempt until a retake starts.
 const failed=state.history.filter(h=>h.code===c.id&&failedAttempt55(h)).sort((x,y)=>y.term-x.term)[0]
 if(failed)return {key:'failed',term:failed.term,raw:raw.key,note:a.proposed.has(c.id)?'재수강 계획 중':''}
 if(raw.key==='held'&&a.proposed.has(c.id))return {...raw,key:'planned',raw:'held',note:'예상 학점 제외'}
 if(raw.key==='held')return {...raw,note:'학점 인정 보류'}
 if(raw.key==='pending'){
  const attempt=state.history.find(h=>h.code===c.id&&h.term===raw.term)
  if(attempt?.status==='cancelled'&&!a.pending.some(x=>x.code===c.id))return {key:'new',term:null,note:'수강 취소'}
  return {...raw,note:'결과 미확정'}
 }
 return raw
}
function failedAttempt55(h){
 return h.status==='failed'||(h.status==='done'&&h.grade==='F')
}
function transcriptRows54(p,m,expanded){
 const a=m.audit,major=[],general=[]
 const visible=new Set([...a.done.keys(),...a.current.keys()])
 for(const item of [...state.history,...p.entries,...a.pending])visible.add(item.code)
 const candidates=expanded?C:Array.from(visible,code=>catalog[code])
 for(const entry of candidates){
  if(!entry?.cr)continue
  const c=transcriptCourse13(entry,m)
  const inTrack=c.tracks.some(t=>p.tracks.includes(t))
  if(!visible.has(c.id)&&(!inTrack||(typeof campusStore!=='undefined'&&!record12(c.id))))continue
  const progress=transcriptStatus54(c,p,m)
  if(!expanded&&progress.key==='new')continue
  const row={...c,progress}
  if(inTrack)major.push(row)
  else if(c.base!=='확인 필요')general.push(row)
 }
 return {major,general}
}
function byProgress54(a,b){
 const rank={doing:0,done:1,failed:2,planned:3,pending:4,held:4,new:5}
 return (rank[a.progress.key]??5)-(rank[b.progress.key]??5)
}
function semester55(record){
 if(!Number.isFinite(record?.term))return '—'
 return /\d{4}년/.test(record.calendar||'')?record.calendar:calendarLabel(record.term)
}
function transcriptTerm55(c){
 const s=c.progress
 if(s.key==='new')return '—'
 const attempt=state.history.find(h=>h.code===c.id&&h.term===s.term)
 return semester55(s.calendar?s:attempt||s)
}
function courseButton55(c,track){
 return `<button type="button" class="course-link55" data-course55="${esc(c.id)}" data-track55="${esc(track||'')}" aria-haspopup="dialog">${esc(c.name)}</button>`
}
function transcriptOffering57(c){
 const record=record12(c.id)
 const terms={SPRING:'1학기',SUMMER:'여름 계절학기',FALL:'2학기',WINTER:'겨울 계절학기'}
 const offered=Object.keys(terms).filter(k=>record?.offeredTerms?.includes(k)).map(k=>terms[k])
 if(offered.length)return (record.catalogYear?record.catalogYear+'년 ':'')+offered.join(' · ')
 return c.season?c.season+'학기':'정보 없음'
}
function courseField58(label,value){
 return `<div class="listrow"><span>${esc(label)}</span><b>${esc(String(value))}</b></div>`
}
// Section-specific notices apply only to the published semester and course codes.
function sectionBand93(code,year,term){
 if(year!==2026)return ''
 if(term==='SPRING'&&/^(GEN092[456]|REQ0(31|42)[1-3])$/.test(code))return '1학년반 · 2~4학년 재학생반'
 if(term==='FALL'&&/^(GEN092[456]|REQ0(31|42)[1-3])$/.test(code))return '1학년반 · 재학생반'
 return ''
}
function registrationNote93(code,year,term){
 if(year===2026&&term==='SPRING'&&sectionBand93(code,year,term)){
  const section=code==='GEN0926'?'9':'7'
  return '<p>2026년 1학기 · 2~4학년 재학생은 '+section+'분반을 확인하세요. <a href="https://www.hansung.ac.kr/bbs/hansung/143/80918/download.do" target="_blank" rel="noopener noreferrer">학교 시간표 ↗</a></p>'
 }
 if(year!==2026||term!=='FALL')return ''
 let text,url
 if(code==='GEN0925'||/^REQ0(31|42)[1-3]$/.test(code)){
  text='1학년 외에는 재학생반이 원칙이에요. 졸업에 꼭 필요한 4학년·초과학기생은 1학년 분반 서면신청 조건을 확인하세요.'
  url='https://www.hansung.ac.kr/bbs/hansung/2150/223898/artclView.do'
 }else{
  const lower=['Y040001','Y040004','Y040005'].includes(code)
  if(!lower&&!['Y040010','Y040011','Y040012','Y040013','Y040014','Y040015'].includes(code))return ''
  text='융합보안학과 '+(code==='Y040014'?'A·B':'A')+'분반은 '+(lower?'2~4':'3~4')+'학년의 경우 정정 기간 또는 서면으로만 신청할 수 있어요.'
  url='https://www.hansung.ac.kr/bbs/CreCon/1951/224319/artclView.do'
 }
 return '<p>2026년 2학기 · '+text+' <a href="'+url+'" target="_blank" rel="noopener noreferrer">학교 안내 ↗</a></p>'
}
function courseLevels93(c,focus){
 const r=record12(c.id),t=c.progress.term
 const termName={SPRING:'1학기',SUMMER:'여름 계절학기',FALL:'2학기',WINTER:'겨울 계절학기'}
 const dated=Number.isFinite(t)&&Number.isInteger(state.timelineBase)
 const term=dated?term12(t):null,year=dated?year12(t):null
 const rows=(r?.assignments||[]).map(a=>({...a,year:a.catalogYear??a.year??r.catalogYear}))
  .concat(r?.past||[]).filter(a=>a.active&&a.scheduled!==false&&(!term||term===a.term))
 // Look up a completed attempt in its own year. Only a future plan can use a reference year.
 const ref=dated&&year>r?.catalogYear?r.catalogYear:year
 const source=ref??rows.reduce((max,a)=>Math.max(max,a.year),0)
 const byYear=rows.filter(a=>a.year===source)
 const own=focus?byYear.filter(a=>a.track===focus):[]
 const selected=own.length?own:byYear
 const levels=list=>[...new Set(list.map(a=>a.level).filter(n=>Number.isInteger(n)&&n>=1&&n<=5))].sort()
 const grades=levels(selected)
 if(!grades.length&&!rows.length&&!r?.assignments&&!r?.past&&!r?.legacy&&!r?.demo&&r?.level>0&&(!dated||source===r.catalogYear))grades.push(r.level)
 const band=sectionBand93(c.id,source,term)||publishedGrade102(c.id,source,term)
 const label=band||(grades.length?grades.join('·')+'학년':'확인 필요')
 const scope=[source?source+'년':'',termName[term],own.length?focus:''].filter(Boolean).join(' ')
 const basis=scope+(year&&source!==year?' 편성 참고 · 해당 연도 미확정':' 편성 기준')
 let variants=''
 if(new Set(byYear.map(a=>a.level||0)).size>1){
  const groups=new Map()
  for(const a of byYear){
   const group=[termName[a.term],a.track||a.department||'공통'].filter(Boolean).join(' · ')
   if(!groups.has(group))groups.set(group,[])
   groups.get(group).push(a)
  }
  variants='<div>학기·소속별 편성 학년</div>'+[...groups].map(([key,items])=>{
   const years=levels(items)
   return '<div>'+esc(key)+' · '+(years.length?years.join('·')+'학년':'확인 필요')+'</div>'
  }).join('')
 }
 const note=(term?[term]:[...new Set(byYear.map(a=>a.term))])
  .map(k=>registrationNote93(c.id,source,k)+notice102(c.id,source,k)).join('')
 return {label,info:`<details class="level93"><summary>학년·분반별 수강 안내</summary>
  <small>${esc(band||grades.length?basis:note?'아래 학기별 안내를 확인하세요.':'학년 정보가 명시되지 않았어요.')} 분반별 수강 조건은 종합정보시스템에서 확인하세요.</small>
  ${variants}${note}</details>`}
}
function impactLabel103(row,before=false){
 const slot=before?row.start:row.end,name=before?row.from:row.to,kind=before?row.before:row.after
 return name?(slot+1)+'트랙 '+name+' · '+kind:kind==='일선'?'일반선택':kind
}
function courseDetails55(c,p,m,track,schedule='',actions){
 const s=c.progress,pass=m.audit.done.get(c.id),done=pass?.term===s.term?pass:null
 const attempts=state.history.filter(h=>h.code===c.id).sort((a,b)=>b.term-a.term)
 const field=courseField58
 const own=done?.assignedTrack||attempts.find(h=>h.term===s.term)?.assignedTrack||p.entries.find(x=>x.code===c.id&&x.term===s.term)?.assignedTrack
 const matches=p.tracks.filter(t=>c.tracks.includes(t))
 const focus=matches.includes(track)?track:matches.includes(own)?own:matches[0]
 const row=m.confirmed121?.roadmapChange?.rows?.[c.id]
 const change=row&&row.term===s.term?row:null
 const category=change?impactLabel103(change):focus?trackKind13(c,focus,m):classify(c,p)
 const fields=[field('과목 코드',c.id),field('학점 / 포인트',(done?.credit??c.cr)+'학점 · '+(c.pt??0)+'pt'),
  field('기본 이수구분',c.base),field('내 계획 인정 구분',category),
  field('인정 트랙',c.tracks.map(t=>trackNames[t]||t).join(', ')||'공통 / 해당 없음')]
 if(change&&(change.changed||change.review)){
  fields.splice(2,1,field('내 정보 기준',impactLabel103(change,true)))
  fields.push(field('인정 근거',change.reason))
 }else if(matches.length>1)fields.push(field('배정 트랙',own||'배정 확인 필요'))
 const levels=courseLevels93(c,focus)
 fields.push(field('개설 학기',transcriptOffering57(c)),field('수강 대상 학년',levels.label),field('선수과목',c.pre?.map(id=>catalog[id]?.name||id).join(', ')||'없음'))
 if(Number.isFinite(s.term))fields.push(field(s.key==='new'?'배치 검토 학기':s.key==='planned'?'계획 학기':'수강 학기',s.key==='new'?calendarLabel(s.term):transcriptTerm55(c)))
 const lines=attempts.map(h=>{
  const result=failedAttempt55(h)?'미취득':h.status==='cancelled'?'수강 취소':
   h.status==='doing'?(m.audit.current.get(c.id)?.term===h.term?'수강 중':'결과 확인 필요'):h.status==='done'?'이수완료':'확인 필요'
  const grade=failedAttempt55(h)?'F':h.status==='done'?h.grade:''
  return `<li><span>${esc(semester55(h))}</span><span>${result}</span><b>${esc(grade||'—')}</b></li>`
 })
 const next=m.audit.proposed.get(c.id)
 if(next)lines.unshift(`<li><span>${esc(semester55(next))}</span><span>계획 중${m.audit.held.has(c.id)?' · 예상 학점 제외':''}</span><b>—</b></li>`)
 const history=lines.length?'<h3>학기별 기록</h3><ul>'+lines.join('')+'</ul>':'<p>수강 기록이 없어요.</p>'
 const link=actions??(Number.isFinite(s.term)?`<button type="button" class="btn sm" data-road55 data-term="${s.term}">로드맵에서 학기 보기</button>`:'')
 return `<div class="course-detail55"><div class="row">${progressMark(s)}<span class="tag blue">교과</span></div>
  ${schedule}${fields.join('')}${levels.info}${history}${link}</div>`
}
function compactTrackRows(items,p,m,track,actions=true){
 return items.map(c=>{
  const s=c.progress,actual=m.audit.done.get(c.id),actionKey=s.raw||s.key
  const owner=actual?.assignedTrack||p.entries.find(x=>x.code===c.id)?.assignedTrack
  const shared=c.tracks.filter(t=>p.tracks.includes(t)).length>1
  const required=track&&basisAvailable(p)&&trackRules[track]?.required.includes(c.id)
  const title=`<div class="compact-course-name">${courseButton55(c,track)}<small>${esc(c.id)}${shared?' · '+(owner?esc(owner)+' 배정':'공통 인정 후보'):''}</small>${required?'<span class="req-flag">필수요건</span>':''}</div>`
  const canAdd=['new','failed'].includes(s.key)&&!p.entries.some(e=>e.code===c.id&&!['failed','cancelled'].includes(status(e)))&&!state.history.some(h=>h.code===c.id&&['done','doing'].includes(h.status))
  const action=canAdd?btn('추가','trackadd','sm',`data-code="${esc(c.id)}"`):actionKey==='pending'?go('확인','confirm','sm'):''
  return [title,actual?.credit??c.cr,esc(transcriptTerm55(c)),progressMark(s)+(actions?action:'')]
 })
}
function historySummary130(r,label,{meterLabel='학점 충족률',meterText='',note='',noTarget=false}={}){
 const known=n=>Number.isFinite(n)?fmtNum(n):'—'
 const value=n=>known(n)+'<em>학점</em>'
 const available=!noTarget&&!r?.unknown&&Number.isFinite(r?.actualRatio)&&Number.isFinite(r?.projectedRatio)
 const meter=available?percentText(r.actualRatio)+' / '+percentText(r.projectedRatio):meterText||'확인 필요'
 return '<div class="track23-stats"><div><small>취득 확정</small><strong>'+value(r?.earned)+'</strong></div><div><small>계획 포함</small><strong>'+value(r?.expected)+'</strong></div><div><small>목표</small><strong>'+(noTarget?'<span class="history-target130">별도 기준 없음</span>':value(r?.target))+'</strong></div></div>'+
 (noTarget?'':'<div class="track23-meter"><span>'+esc(meterLabel)+'</span><b>'+esc(meter)+'</b>'+
 (available?'<div class="dual-progress" role="img" aria-label="'+esc(label+' · 취득 '+percentText(r.actualRatio)+' / 계획 포함 '+percentText(r.projectedRatio))+'"><i class="projection" style="width:'+Math.max(0,Math.min(100,r.projectedRatio))+'%"></i><i class="confirmed" style="width:'+Math.max(0,Math.min(100,r.actualRatio))+'%"></i></div>':'')+'</div>')+
 (note?'<div class="note12 history-note130">'+note+'</div>':'')
}
function commonCandidates130(p,pool){
 const tracks=[...new Set(p.tracks.filter(Boolean))]
 if(tracks.length!==2)return []
 return pool.filter(c=>tracks.every(t=>c.tracks.includes(t))).sort(byProgress54)
}
function historyScope130(scope,shared){
 return scope==='common'&&!shared.length?'all':scope
}
function trackSection23(p,m,k,track,pool,model,expanded){
 const r=model.rows.find(v=>v.id===k)
 const pending=!track&&state.profile.tracksPending
 const items=pool.filter(c=>c.tracks.includes(track))
 const req=r?.required||[],remaining=items.filter(c=>c.progress.key==='new'&&req.includes(c.id))
 const kinds=['전필','전선','전기']
 if(items.some(c=>['전지','토대'].includes(trackKind13(c,track,m))))kinds.push('이전 이수구분')
 const groups=kinds.map(key=>{
  if(key==='이전 이수구분'){
   const prior=items.filter(c=>['전지','토대'].includes(trackKind13(c,track,m)))
    .map(c=>({...c,name:c.name+' ('+trackKind13(c,track,m)+')'}))
   return '<details class="track-type-section" open><summary class="track-type-title">이전 이수구분 · 인정 확인 필요</summary>'+
    table(['교과목','학점','학기','이수 상태'],compactTrackRows(prior,p,m,track),'')+'</details>'
  }
  const rows=items.filter(c=>trackKind13(c,track,m)===key)
   .sort((a,b)=>byProgress54(a,b)||Number(req.includes(b.id))-Number(req.includes(a.id))||a.name.localeCompare(b.name,'ko'))
  if(!rows.length)return ''
  return `<details class="track-type-section ct-${courseTypes[key][0]}" ${!expanded||key==='전필'||rows.length<=5||rows.some(c=>c.progress.key!=='new')?'open':''}>
   <summary class="track-type-title">${courseTypes[key][1]} (${key}) <span>${rows.length}과목</span></summary>
   ${table(['교과목','학점','학기','이수 상태'],compactTrackRows(rows,p,m,track),'해당 과목 없음')}</details>`
 }).join('')
 const note=r?.major?esc(majorText(r))+' · 계획 포함 '+esc(fmtNum(r.major.expected))+'학점 '+go('졸업요건 확인','grad','sm'):''
 return `<section class="card track-course-section track23-panel" data-course-group="${k}" id="requirement-${k}" tabindex="-1">
  <div class="track23-heading"><span class="track-number ${k}">${k==='track1'?'트랙 1':'트랙 2'}</span><h2>${esc(trackNames[track]||track)}</h2></div>
  ${historySummary130(r,trackNames[track]||track,{meterLabel:'전공학점 충족률',meterText:pending?pendingLabel83():'',note})}
  ${expanded&&remaining.length?`<details class="track23-required"><summary>미수강 필수과목</summary>${remaining.map(c=>courseButton55(c,track)).join(' · ')}</details>`:''}
  ${groups||'<p class="history-empty54">'+(pending?(pendingLabel83()==='학과제'?'학과제는 일반 트랙을 선택하지 않아요.':'트랙을 선택하면 전공 이수 내역을 확인할 수 있어요. '+go('진로로드맵 만들기','builder','sm')):expanded?'표시할 과목이 없어요.':'수강 이력이나 계획이 없어요.')+'</p>'}</section>`
}
function generalHistory23(p,m,scope,items,model){
 if(!['all','general','other'].includes(scope))return ''
 const groups=[['교필','교양필수'],['선필교','선택필수교양'],['일교','일반교양'],['일선','일반선택']]
 const lists=groups.map(([kind,label])=>({kind,label,rows:items.filter(c=>{
  if(kind==='일선')return ['일선','일반선택'].includes(classify(c,p))
  if(kind==='일교')return ['일교','일반교양','교양'].includes(c.base)
  return c.base===kind
 }).sort((a,b)=>byProgress54(a,b)||(a.progress.term??0)-(b.progress.term??0))}))
 const renderGroups=groups=>groups.filter(g=>g.rows.length).map(({kind,label,rows})=>
  '<details class="track-type-section general-history-group ct-'+courseTypes[kind][0]+'" open>'+
  '<summary class="track-type-title">'+label+' ('+kind+') <span>'+rows.length+'과목</span></summary>'+
  table(['교과목','학점','학기','이수 상태'],compactTrackRows(rows,p,m,null,false),'해당 과목 없음')+'</details>'
 ).join('')
 const general=lists.filter(g=>g.kind!=='일선'),other=lists.filter(g=>g.kind==='일선')
 const section=(key,label,tag,summary,groups)=>'<section class="card track-course-section track23-panel history-area130 '+key+'" data-course-group="'+key+'" id="requirement-'+key+'" tabindex="-1">'+
  '<div class="track23-heading"><span class="track-number '+key+'">'+tag+'</span><h2>'+label+'</h2></div>'+summary+
  (renderGroups(groups)||'<p class="history-empty54">해당 영역에 표시할 과목이 없어요.</p>')+'</section>'
 let html=''
 if(scope==='all'||scope==='general'){
  const r=model.rows.find(x=>x.id==='general')
  const checks=!r?.unknown&&(model.basis||model.commonOnly)?(model.detail12?.checks||[]).filter(([name])=>!/^(제|공통)/.test(name)):[]
  const note=checks.map(([name,a,b,target])=>{
   const unit=name.includes('영역')?'개':'학점'
   const number=x=>Number.isFinite(x)?fmtNum(x):'—'
   return '<span>'+esc(name)+' '+number(a)+'/'+number(target)+unit+' · 계획 포함 '+number(b)+unit+'</span>'
  }).join('')+go('졸업요건 확인','grad','sm')
  html+=section('general','교양 이수현황','교양',historySummary130(r,'교양',{meterLabel:'교양학점 충족률',note}),general)
 }
 if(scope==='all'||scope==='other'){
  // General-selection credits have no independent mandatory graduation target.
  const allowed=new Set(other.flatMap(g=>g.rows.map(c=>c.id)))
  const totals={earned:0,expected:0},seen=new Set()
  for(const code of m.codes||[]){
   if(!allowed.has(code))continue
   const group=record12(code)?.equivalenceGroup||code
   if(seen.has(group))continue
   seen.add(group)
   const place=creditPlacement12(p,m,code)
   if(place.owner||!Number.isFinite(place.credits))continue
   totals.expected+=place.credits
   if(m.audit.done.has(code))totals.earned+=place.credits
  }
  html+=section('other','일반선택 이수현황','일반선택',historySummary130(totals,'일반선택',{noTarget:true,note:'일반선택은 별도 필수 목표 학점 없이 졸업학점에 반영돼요. '+go('졸업요건 확인','grad','sm')}),other)
 }
 return html
}
function trackCourseView(){
 const model=requirementModel(),{p,m}=model
 const scopes=[['all','전체 영역'],['track1','제1트랙'],['track2','제2트랙'],['general','교양'],['other','일반선택'],['common','공통']]
 const expanded=trackCourseFilter==='all'
 const title='이수내역 · 트랙별 현황'
 const {major:pool,general}=transcriptRows54(p,m,expanded)
 const shared=commonCandidates130(p,pool)
 const scope=historyScope130(trackGroupFilter,shared)
 if(trackGroupFilter!==scope)trackGroupFilter=scope
 const sections=['track1','track2'].map((k,i)=>scope==='all'||scope===k?trackSection23(p,m,k,p.tracks[i],pool,model,expanded):'').join('')
 const filters=`<div class="filterbar track23-filter scope13">
  <div class="seg" role="group" aria-label="과목 영역">${scopes.filter(([k])=>k!=='common'||shared.length).map(([k,l])=>`<button data-action="trackscope" data-value="${k}" aria-pressed="${scope===k}" class="${scope===k?'active':''}">${l}</button>`).join('')}</div>
  <button type="button" class="history-switch54" role="switch" aria-checked="${expanded}" aria-describedby="history-hint54" data-action="trackfilter" data-value="toggle">미수강 과목 보기<span aria-hidden="true"></span></button>
 </div>`
 const common=shared.length&&['all','common'].includes(scope)?'<section class="card track-course-section track23-panel history-common54" data-course-group="common"><div class="track23-heading"><span class="track-number common">공통</span><h2>공통 인정 후보 · '+shared.length+'과목</h2></div><p class="note12">두 트랙에 포함된 과목이에요. 실제 인정 학점은 배정된 트랙 기준으로 계산해요.</p><details class="track-type-section" open><summary class="track-type-title common-title130">공통 인정 과목 <span>'+shared.length+'과목</span></summary>'+table(['교과목','학점','학기','이수 상태'],compactTrackRows(shared,p,m,null))+'</details></section>':''
 const hint='미취득은 F를 받은 과목이에요. 미수강 과목 보기를 켜면 아직 듣지 않은 전공 과목도 보여요.'
 return heading(title,'<span id="history-hint54">'+hint+'</span>',go('내게 맞는 과목 찾기','missing','primary'))+
  currentLine()+basisNotice(model)+'<div class="course-legend-wrap">'+courseLegend()+'</div>'+filters+
  '<div class="transcript55">'+(sections?`<div class="track23-grid ${scope==='all'?'':'single13'}">${sections}</div>`:'')+
  common+generalHistory23(p,m,scope,general,model)+'</div>'+sourceNote()
}
