// Independent track choices; keep legacy draft migration and original plan isolation.
function normalizeTargets22(current,choices,names){
 return current.map((t,i)=>typeof choices?.[i]==='string'&&Object.hasOwn(names,choices[i])?choices[i]:t)
}

function trackTargetError22(current,chosen,names){
 if(!Array.isArray(chosen)||chosen.length!==2||chosen.some(t=>typeof t!=='string'||!Object.hasOwn(names,t)))return '두 트랙을 모두 선택하세요.'
 if(chosen[0]===chosen[1])return '서로 다른 트랙을 선택하세요.'
 if(chosen.every((t,i)=>t===current[i]))return '하나 이상의 트랙을 변경하세요.'
 return ''
}

function simOwnerKey22(p){return JSON.stringify([p.id,p.tracks])}

function restoredTargets22(p,draft,names,stamp){
 if(draft?.active!==p.id)return [...p.tracks]
 if(draft.simOwner22===simOwnerKey22(p)&&Array.isArray(draft.simChoices22))return normalizeTargets22(p.tracks,draft.simChoices22,names)
 if(draft.simType==='track'&&draft.simResult?.simStamp===stamp&&Array.isArray(draft.simResult.tracks))return normalizeTargets22(p.tracks,draft.simResult.tracks,names)
 if(draft.simType==='track'&&typeof draft.simTrack==='string'&&Object.hasOwn(names,draft.simTrack)&&!p.tracks.includes(draft.simTrack)){
  const choices=[...p.tracks]
  choices[draft.simSlot===0?0:1]=draft.simTrack
  return choices
 }
 return [...p.tracks]
}

function syncSimTargets22(p){
 const key=simOwnerKey22(p)
 if(simState22!==state||simOwner22!==key){
  simChoices22=restoredTargets22(p,state.uiDraft,trackNames,recoveryStamp(p))
  simState22=state
  simOwner22=key
 }else simChoices22=normalizeTargets22(p.tracks,simChoices22,trackNames)
 if(simType==='track'&&simResult&&(!Array.isArray(simResult.tracks)||simResult.tracks.some((t,i)=>t!==simChoices22[i])))simResult=null
}

function simFields22(p){
 syncSimTargets22(p)
 const names=Object.keys(trackNames)
 const fields=p.tracks.map((current,i)=>{
  const missing=!Object.hasOwn(trackNames,simChoices22[i])
  const options=(missing?'<option value="" selected disabled>트랙 선택</option>':'')+names.map(t=>`<option value="${esc(t)}"${t===simChoices22[i]?' selected':''}>${esc(trackNames[t]||t)}${t===current?' (유지)':''}</option>`).join('')
  return `<div class="field"><label for="simtrack${i+1}">제${i+1}트랙</label><select id="simtrack${i+1}">${options}</select><span class="tiny muted">현재: ${esc(trackNames[current]||current||'미설정')}</span></div>`
 }).join('')
 const duplicate=simChoices22[0]&&simChoices22[0]===simChoices22[1]
 return fields+`<p class="small ${duplicate?'notice info':'muted'}" role="status">${duplicate?'서로 다른 트랙을 선택하세요.':'한 트랙만 바꾸거나 두 트랙을 함께 변경할 수 있어요. 현재 트랙을 선택하면 유지돼요.'}</p>`
}

function applyTrackSimulation22(s){
 function once(from,to,count=1){
  if(s.split(from).length-1!==count)throw Error('Review track simulation adapter: '+from.slice(0,120))
  s=s.replaceAll(from,()=>to)
 }
 once("simType='track',simTrack=Object.keys(trackNames).find(t=>![state.profile.track1,state.profile.track2].includes(t))||state.profile.track2,simTerm=","simType='track',simChoices22=null,simOwner22=null,simState22=null,simTerm=")
 once('active:state.active,simType,simTrack,simTerm','active:state.active,simType,simChoices22,simOwner22,simTerm',2)
 once('({simType,simTrack,simTerm','({simType,simTerm')
 const a=s.indexOf('`<div class="field"><label>제2트랙 변경</label><select id="simtrack">')
 const b=s.indexOf('`:`<div class="field"><label>휴학 시작 실제 학기',a)
 if(a<0||b<=a||!s.slice(a,b).includes('t===simTrack'))throw Error('Review track simulation form')
 s=s.slice(0,a)+'simFields22(p)'+s.slice(b+1)
 once("let tr=$('simtrack').value;if(!Object.hasOwn(trackNames,tr)||p.tracks.includes(tr))return toast('현재와 다른 트랙을 선택하세요.');b.tracks=[p.tracks[0],tr];b.name=p.name+' · '+tr+' 비교안';","const chosen=[$('simtrack1')?.value,$('simtrack2')?.value];const problem=trackTargetError22(p.tracks,chosen,trackNames);if(problem)return toast(problem);syncSimTargets22(p);simChoices22=[...chosen];b.tracks=[...chosen];b.name=p.name+' · '+chosen.join(' · ')+' 비교안';")
 once("if(!Object.hasOwn(trackNames,simTrack)||p.tracks.includes(simTrack))simTrack=Object.keys(trackNames).find(t=>!p.tracks.includes(t))||p.tracks[1];","syncSimTargets22(p);")
 once("else if(id==='simtrack'){simTrack=e.target.value;invalidateSim()}","else if(id==='simtrack1'||id==='simtrack2'){syncSimTargets22(plan());simChoices22=simChoices22.map((t,i)=>i===(id==='simtrack1'?0:1)?e.target.value:t);invalidateSim();render();$(id)?.focus({preventScroll:true})}")
 return [normalizeTargets22,trackTargetError22,simOwnerKey22,restoredTargets22,syncSimTargets22,simFields22].map(fn=>fn.toString()).join('\n')+'\n'+s
}

export {normalizeTargets22,trackTargetError22,simOwnerKey22,restoredTargets22,applyTrackSimulation22}
