// Simulations change the active roadmap only. Student records live outside the plan.
function planMenuParent(id){
 return ({history:'track',confirm:'track',all:'road',versions:'road',recover:'road',changes:'road',leave:'settings',simcompare:'road',saved:'road',builder:'road',recommend:'road'})[id]||id
}

function planSnapshot(p,reason){
 return {
  edit91:clone({name:p.name,aim:p.aim||'',external17:p.external17||[],career68:p.career68||null,origin87:p.origin87||''}),
  reason,date:new Date().toLocaleString('ko-KR'),
  tracks:[...p.tracks],entries:clone(p.entries),leave:[...p.leave],
  appliedEvents:clone(p.appliedEvents||[]),leaveScenario:clone(p.leaveScenario||null)
 }
}

// Semester numbers include the adjoining seasonal slot for a regular leave.
// Keep standalone seasonal slots visible without counting a regular leave twice.
function leaveDescription63(plan){
 const terms=[...new Set((plan.leave||[]).filter(Number.isFinite))].sort((a,b)=>a-b)
 const labels=[]
 for(let i=0;i<terms.length;i++){
  const t=terms[i]
  if(!Number.isInteger(t)){
   if(!terms.includes(Math.floor(t)))labels.push(calendarLabel(t))
   continue
  }
  if(terms.includes(t-1))continue
  let count=1
  while(terms.includes(t+count))count++
  labels.push(calendarLabel(t)+(count>1?'부터 '+count+'학기':''))
 }
 return labels.join(', ')||'휴학 없음'
}
function versionTitle63(v,older){
 const reason=String(v.reason||'')
 if(reason==='진로로드맵 수정 전')return reason
 if(/^휴학 (계획 적용 전|반영 전)/.test(reason))return '휴학 반영 전'
 if(/^트랙 변경 전/.test(reason))return '트랙 변경 전'
 if(/^통합 수정안/.test(reason))return '경로 재설계 전'
 if(v.restoreTitle)return v.restoreTitle
 const changed=[]
 if(older?.tracks&&v.tracks?.some((t,i)=>older.tracks[i]!==t))
  changed.push(/^트랙 변경 전/.test(older.reason)?'트랙 변경 후':'트랙 조합 변경')
 if(older?.leave&&leaveDescription63(v)!==leaveDescription63(older)){
  const added=v.leave?.some(t=>!older.leave.includes(t))
  const removed=older.leave.some(t=>!v.leave?.includes(t))
  changed.push(added&&removed?'휴학 기간 변경':added?'휴학 반영 후':'휴학 반영 전')
 }
 if(changed.length)return changed.join(' · ')
 if(v.leave?.length)return '휴학 반영 후'
 return '학기별 수강 계획 · '+(v.entries?.length||0)+'건'
}
function backupTitle63(p,target){
 // Recover the name of a previously restored state, including a second undo.
 const same=p.versions.findIndex(v=>v.tracks&&v.tracks.every((t,i)=>p.tracks[i]===t)&&
  leaveDescription63(p)===leaveDescription63(v)&&JSON.stringify(p.entries)===JSON.stringify(v.entries))
 if(same>=0)return versionTitle63(p.versions[same],p.versions[same+1])
 return versionTitle63({...p,reason:''},p.versions[0]||target)
}
function versionHistory65(p){
 const hint=p.versions?.length?'<p>현재 계획 → 복원할 계획</p>':''
 return `<section class="restore-history65" aria-labelledby="restore-title65">
  <div class="restore-heading65"><h2 id="restore-title65">계획 변경 이력</h2>${hint}</div>
  ${versionList63(p)}
 </section>`
}
function versionList63(p){
 if(!p.versions?.length)return '<div class="empty">트랙 변경, 휴학 또는 경로 재설계를 적용하면 이전 계획이 여기에 저장돼요.</div>'
 const current=leaveDescription63(p)
 return p.versions.map((v,i)=>{
  const title=versionTitle63(v,p.versions[i+1])
  const target=leaveDescription63(v),lines=[]
  const line=(label,from,to)=>'<div><span>'+label+'</span><b>'+(from!==to?'<s>'+esc(from)+'</s> → ':'')+esc(to)+'</b></div>'
  if(Array.isArray(v.tracks))v.tracks.forEach((name,k)=>lines.push(line('제'+(k+1)+'트랙',p.tracks[k],name)))
  else lines.push('<div><span>트랙</span><b>현재 트랙 유지</b></div>')
  lines.push(line('휴학',current,target))
  const key=x=>x.id||x.code
  const now=new Map(p.entries.map(x=>[key(x),x])),dest=new Map((v.entries||[]).map(x=>[key(x),x]))
  const moves=[...dest].filter(([id,x])=>now.has(id)&&now.get(id).term!==x.term)
  const add=dest.size-[...dest.keys()].filter(id=>now.has(id)).length,drop=now.size-dest.size+add
  const changes=[moves.length&&moves.length+'건 학기 이동',add&&add+'건 추가',drop&&drop+'건 제외'].filter(Boolean)
  const scope=changes.length?changes.join(' · '):'학기 배치 유지'
  return '<article class="restore63"><header><h3>'+esc(title)+'</h3><small>'+esc(v.date||'')+'</small></header>'+
   '<div class="restore63-fields">'+lines.join('')+'</div><footer><span>'+scope+'</span>'+
   btn('이 계획으로 복원','restore','sm','data-index="'+i+'"')+'</footer></article>'
 }).join('')
}

function cancelSimulation(){
 simResult=null
 if(simType==='track')simOwner22=null
 render()
 document.querySelector('[data-action="runsim"]')?.focus()
 toast('변경을 취소했어요. 기존 계획을 유지합니다.')
}

function applySimulation(){
 const p=plan(),q=simResult
 if(!q||q.simStamp!==recoveryStamp(p)||q.id!==p.id||page!==(simType==='track'?'simtrack':'simleave')){
  simResult=null
  render()
  return toast('계획이 바뀌었어요. 변경 결과를 다시 확인하세요.')
 }
 const locked=x=>x.entries.filter(e=>e.term<=state.profile.current||status(e)!=='planned')
 if(JSON.stringify(locked(p))!==JSON.stringify(locked(q)))return toast('현재 학기 또는 이수 기록이 달라 적용할 수 없어요.')
 if(simType==='track'){
  const tracks=q.tracks
  if(trackTargetError22(p.tracks,tracks,trackNames)||tracks.some((t,i)=>t!==$('simtrack'+(i+1))?.value))
   return toast('변경할 트랙을 다시 확인하세요.')
  const changed=tracks.flatMap((t,i)=>t===p.tracks[i]?[]:['제'+(i+1)+'트랙 '+p.tracks[i]+' → '+t])
  commitRoadChange(p,{tracks},'트랙 변경 전 · '+changed.join(' / '))
 }else{
  const {start,duration,type}=q.leaveScenario
  if(start!==Number($('simterm').value)||duration!==Number($('leaveduration').value)||type!==leaveType)
   return toast('휴학 조건을 다시 확인하세요.')
  // Keep occupied terms on the plan. Never register an actual leave or mark a regular plan as a sandbox copy.
  commitRoadChange(p,{entries:q.entries,leave:q.leave},'휴학 반영 전 · '+type+' · '+calendarLabel(start)+'부터 '+duration+'학기')
 }
}

function restorePlan(index){
 const p=plan(),v=p.versions?.[index]
 if(!v)return
 const fields={entries:v.entries,leave:v.leave,appliedEvents:v.appliedEvents||[]}
 // Older recovery snapshots captured the schedule only.
 if(Array.isArray(v.tracks))fields.tracks=v.tracks
 if(Object.hasOwn(v,'leaveScenario'))fields.leaveScenario=v.leaveScenario
 if(v.edit91){
  for(const k of ['name','aim','external17','career68','origin87'])if(Object.hasOwn(v.edit91,k))fields[k]=v.edit91[k]
 }
 const title=backupTitle63(p,v)
 commitRoadChange(p,fields,[title,...p.tracks,leaveDescription63(p)].join(' · '),title)
}

function commitRoadChange(p,fields,reason,restoreTitle=''){
 if(!state.setupDone||storageDamage)return toast('학생 정보와 저장 상태를 먼저 확인하세요.')
 const before={...p},draft=state.uiDraft,sample=state.isSample,preview=simResult,repair=recovery
 const backup=planSnapshot(p,reason)
 if(restoreTitle)backup.restoreTitle=restoreTitle
 Object.assign(p,clone(fields),{versions:[backup,...(p.versions||[])]})
 simResult=null
 recovery=null
 if(!save()){
  for(const key of Object.keys(fields))if(!Object.hasOwn(before,key))delete p[key]
  Object.assign(p,before)
  state.uiDraft=draft
  state.isSample=sample
  simResult=preview
  recovery=repair
  return toast('저장할 수 없어 기존 계획을 유지했어요.')
 }
 roadUndo=null
 navigate('road')
 const message=restoreTitle?[...p.tracks,leaveDescription63(p)].join(' · ')+' 계획으로 복원했어요.':'현재 로드맵에 적용했어요. 계획 복원에서 되돌릴 수 있어요.'
 if(typeof campusStore==='undefined')toast(message)
 else campusStore.flush().then(()=>toast(message),()=>toast('서버 저장 실패 · 현재 탭의 변경사항을 확인하세요.'))
}
