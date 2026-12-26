// Simulations change the active roadmap only. Student records live outside the plan.
function planMenuParent(id){
 return ({history:'track',confirm:'track',all:'road',versions:'road',recover:'road',changes:'road',leave:'settings',simcompare:'saved'})[id]||id
}

function planSnapshot(p,reason){
 return {
  reason,date:new Date().toLocaleString('ko-KR'),
  tracks:[...p.tracks],entries:clone(p.entries),leave:[...p.leave],
  appliedEvents:clone(p.appliedEvents||[]),leaveScenario:clone(p.leaveScenario||null)
 }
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
  commitRoadChange(p,{entries:q.entries,leave:q.leave},'휴학 계획 적용 전 · '+calendarLabel(start)+'부터 '+duration+'학기')
 }
}

function restorePlan(index){
 const p=plan(),v=p.versions?.[index]
 if(!v)return
 const fields={entries:v.entries,leave:v.leave,appliedEvents:v.appliedEvents||[]}
 // Older recovery snapshots captured the schedule only.
 if(Array.isArray(v.tracks))fields.tracks=v.tracks
 if(Object.hasOwn(v,'leaveScenario'))fields.leaveScenario=v.leaveScenario
 commitRoadChange(p,fields,'복원 전 계획')
}

function commitRoadChange(p,fields,reason){
 if(!state.setupDone||storageDamage)return toast('학생 정보와 저장 상태를 먼저 확인하세요.')
 const before={...p},draft=state.uiDraft,sample=state.isSample,preview=simResult,repair=recovery
 const backup=planSnapshot(p,reason)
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
 const message=reason==='복원 전 계획'?'이전 계획으로 복원했어요.':'현재 로드맵에 적용했어요. 계획 복원에서 되돌릴 수 있어요.'
 if(typeof campusStore==='undefined')toast(message)
 else campusStore.flush().then(()=>toast(message),()=>toast('서버 저장 실패 · 현재 탭의 변경사항을 확인하세요.'))
}
