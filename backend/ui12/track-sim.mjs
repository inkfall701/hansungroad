// Independent track choices; keep a selection only for the current visit to the simulator.
function normalizeTargets22(current,choices,names){
 return current.map((t,i)=>typeof choices?.[i]==='string'&&Object.hasOwn(names,choices[i])?choices[i]:t)
}

function trackTargetError22(current,chosen,names){
 if(!Array.isArray(chosen)||chosen.length!==2||chosen.some(t=>typeof t!=='string'||!Object.hasOwn(names,t)))return '두 트랙을 모두 선택하세요.'
 if(chosen[0]===chosen[1])return '서로 다른 트랙을 선택하세요.'
 if(chosen.every((t,i)=>t===current[i]))return '하나 이상의 트랙을 변경하세요.'
 if(typeof gates91==='function')return gates91()?.pair(chosen)||''
 return ''
}

function syncSimTargets22(p){
 const own=[state.profile.track1,state.profile.track2]
 const key=JSON.stringify([p.id,p.tracks,own])
 if(simState22!==state||simOwner22!==key){
  simChoices22=own[0]!==own[1]&&own.every(t=>t&&Object.hasOwn(trackNames,t))?own:[...p.tracks]
  simState22=state
  simOwner22=key
 }else simChoices22=normalizeTargets22(p.tracks,simChoices22,trackNames)
 if(simType==='track'&&simResult&&(!Array.isArray(simResult.tracks)||simResult.tracks.some((t,i)=>t!==simChoices22[i])))simResult=null
}

function trackPicker143(i,options,candidates,chosen,current,title,missing){
 const id='simtrack'+(i+1)
 const text=({t,reason})=>title(t)+(t===current?' (유지)':'')+(reason?' · '+reason:'')
 const selected=candidates.find(c=>c.t===chosen)
 const display=missing||!selected?'트랙 선택':text(selected)
 const buttons=candidates.map(c=>'<button type="button" class="sim-picker-option139" data-simtrack-value="'+esc(c.t)+'" aria-pressed="'+(c.t===chosen)+'"'+(c.reason?' disabled title="'+esc(c.reason)+'"':'')+'>'+esc(text(c))+'</button>').join('')
 return '<select id="'+id+'" data-sim-value hidden aria-hidden="true" tabindex="-1">'+options+'</select>'+
  '<details class="sim-picker139" data-track-slot="'+id+'" name="sim-track-picker143"><summary id="'+id+'-trigger" aria-labelledby="'+id+'-label '+id+'-value" aria-controls="'+id+'-list"><span id="'+id+'-value">'+esc(display)+'</span></summary><div id="'+id+'-list" class="sim-picker-list139" role="group" aria-labelledby="'+id+'-label">'+buttons+'</div></details>'
}

function installTrackPickers143(){
 if(typeof document==='undefined'||typeof document.addEventListener!=='function'||typeof document.querySelectorAll!=='function')return
 const pickers=()=>[...document.querySelectorAll('.sim-picker139[data-track-slot]')]
 const closeOthers=picker=>{for(const p of pickers())if(p!==picker)p.open=false}
 document.addEventListener('click',e=>{
  const target=e.target
  if(!target?.closest)return
  const picker=target.closest('.sim-picker139[data-track-slot]')
  if(!picker){closeOthers(null);return}
  closeOthers(picker)
  const button=target.closest('button[data-simtrack-value]')
  if(!button||button.disabled)return
  const id=picker.dataset.trackSlot,select=document.getElementById(id)
  const option=select&&[...select.options].find(o=>o.value===button.dataset.simtrackValue)
  if(!option||option.disabled)return
  const changed=select.value!==option.value
  select.value=option.value;picker.open=false
  const display=document.getElementById(id+'-value');if(display)display.textContent=button.textContent
  for(const b of picker.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button))
  if(changed)select.dispatchEvent(new Event('change',{bubbles:true}))
  document.getElementById(id+'-trigger')?.focus({preventScroll:true})
 })
 document.addEventListener('keydown',e=>{
  const picker=e.target?.closest?.('.sim-picker139[data-track-slot]')
  if(!picker)return
  const summary=picker.querySelector('summary')
  if(e.key==='Escape'&&picker.open){e.preventDefault();e.stopPropagation();picker.open=false;summary.focus({preventScroll:true});return}
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return
  e.preventDefault();closeOthers(picker);picker.open=true
  const buttons=[...picker.querySelectorAll('button:not(:disabled)')],at=buttons.indexOf(document.activeElement)
  if(!buttons.length)return
  const step=e.key==='ArrowDown'?1:-1
  buttons[at<0?(step>0?0:buttons.length-1):Math.max(0,Math.min(buttons.length-1,at+step))].focus()
 },true)
}

function simFields22(p){
 syncSimTargets22(p)
 const gates=typeof gates91==='function'?gates91():null
 const names=[...new Set([...(gates?.list||Object.keys(trackNames)),...p.tracks.filter(Boolean)])]
 const title=t=>t==='글로컬역사'?'글로컬역사 (모집 중지)':t==='역사문화큐레이션'?'역사문화큐레이션 (구 글로컬역사)':trackNames[t]||t
 const fields=p.tracks.map((current,i)=>{
  const missing=!simChoices22[i]||!Object.hasOwn(trackNames,simChoices22[i])
  // Show eligible replacement tracks before the current track and blocked choices.
  // Do not change eligibility, selected values, or the order of the second track.
  const candidates=names.map(t=>({t,reason:gates?.reason(t,i+1,'change')}))
  if(i===0){
   const rank=({t,reason})=>reason?2:t===current?1:0
   candidates.sort((a,b)=>rank(a)-rank(b))
  }
  const options=(missing?'<option value="" selected disabled>트랙 선택</option>':'')+candidates.map(({t,reason})=>{
   return '<option value="'+esc(t)+'"'+(t===simChoices22[i]?' selected':'')+
    (reason?' disabled title="'+esc(reason)+'"':'')+'>'+esc(title(t))+(t===current?' (유지)':'')+
    (reason?' · '+esc(reason):'')+'</option>'
  }).join('')
  return `<div class="field"><label id="simtrack${i+1}-label">제${i+1}트랙</label>${trackPicker143(i,options,candidates,simChoices22[i],current,title,missing)}<span class="tiny muted">현재 로드맵: ${esc(trackNames[current]||current||'미설정')}</span></div>`
 }).join('')
 const duplicate=gates?.pair(simChoices22)
 return fields+`<p class="small ${duplicate?'notice info':'muted'}" role="status">${duplicate?esc(duplicate):'한 트랙만 바꾸거나 두 트랙을 함께 변경할 수 있어요. 현재 트랙을 선택하면 유지돼요.'}</p>`
}

function applyTrackSimulation22(s){
 function once(from,to,count=1){
  if(s.split(from).length-1!==count)throw Error('Review track simulation adapter: '+from.slice(0,120))
  s=s.replaceAll(from,()=>to)
 }
 once("simType='track',simTrack=Object.keys(trackNames).find(t=>![state.profile.track1,state.profile.track2].includes(t))||state.profile.track2,simTerm=","simType='track',simChoices22=null,simOwner22=null,simState22=null,simTerm=")
 once('active:state.active,simType,simTrack,simTerm','active:state.active,simType,simTerm',2)
 once("const type=p==='simtrack'?'track':'leave';","const type=p==='simtrack'?'track':'leave';if(type==='track'){simOwner22=null;simResult=null;}")
 once('({simType,simTrack,simTerm','({simType,simTerm')
 const a=s.indexOf('`<div class="field"><label>제2트랙 변경</label><select id="simtrack">')
 const b=s.indexOf('`:`<div class="field"><label>휴학 시작 실제 학기',a)
 if(a<0||b<=a||!s.slice(a,b).includes('t===simTrack'))throw Error('Review track simulation form')
 s=s.slice(0,a)+'simFields22(p)'+s.slice(b+1)
 once("let tr=$('simtrack').value;if(!Object.hasOwn(trackNames,tr)||p.tracks.includes(tr))return toast('현재와 다른 트랙을 선택하세요.');b.tracks=[p.tracks[0],tr];b.name=p.name+' · '+tr+' 비교안';","const chosen=[$('simtrack1')?.value,$('simtrack2')?.value];const problem=trackTargetError22(p.tracks,chosen,trackNames);if(problem)return toast(problem);syncSimTargets22(p);simChoices22=[...chosen];b.tracks=[...chosen];b.name=p.name+' · '+chosen.join(' · ')+' 비교안';")
 once("if(!Object.hasOwn(trackNames,simTrack)||p.tracks.includes(simTrack))simTrack=Object.keys(trackNames).find(t=>!p.tracks.includes(t))||p.tracks[1];","syncSimTargets22(p);")
 once("else if(id==='simtrack'){simTrack=e.target.value;invalidateSim()}","else if(id==='simtrack1'||id==='simtrack2'){syncSimTargets22(plan());simChoices22=simChoices22.map((t,i)=>i===(id==='simtrack1'?0:1)?e.target.value:t);invalidateSim();render();$(id)?.focus({preventScroll:true})}")
 return [normalizeTargets22,trackTargetError22,syncSimTargets22,trackPicker143,installTrackPickers143,simFields22].map(fn=>fn.toString()).join('\n')+'\n'+s+'\n;installTrackPickers143();'
}

export {normalizeTargets22,trackTargetError22,applyTrackSimulation22}
