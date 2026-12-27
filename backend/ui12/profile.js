// Student records belong to the signed-in space. Public course lists can
// provide track choices, but cannot establish a student's own enrollment.
function profileTracks66(){
 const options=typeof campusStore==='undefined'?Object.keys(trackNames):campusStore.data.tracks
 const s=state.profile,d=state.drafts.profile||{}
 return [...new Set([...options,s.track1,s.track2,d.ptrack1,d.ptrack2])].filter(t=>t&&Object.hasOwn(trackNames,t))
}
function profileDraft66(d){
 const next={...d}
 // Convert unsaved selections from the old year/semester/season checkboxes.
 if(d.pcurrent==null&&d.pyear!=null){
  const base=d.pextra?8+Number(d.pexnum):(Number(d.pyear)-1)*2+Number(d.psemester)
  next.pcurrent=String(base+(d.pseason?0.5:0))
 }
 if(d.pcalseason&&Number.isInteger(Number(d.pcalsem)))next.pcalsem=String(Number(d.pcalsem)+0.5)
 return next
}
function settings(){
 if(state.profile.tracksPending)return settingsView()
 const s=state.profile,first=!state.setupDone,tracks=profileTracks66()
 const options=(pairs,current)=>pairs.map(([v,label])=>'<option value="'+esc(String(v))+'"'+(v===current?' selected':'')+'>'+esc(label)+'</option>').join('')
 const track=(n,value)=>`<div class="field"><label for="ptrack${n}">제${n}트랙</label><select id="ptrack${n}" required>
  <option value="">트랙 선택</option>${options(tracks.map(t=>[t,trackNames[t]]),value)}</select></div>`
 const sem=(s.current-1)%2+1
 const years=year12(s.current)
 return heading(first?'내 정보 등록':'학적 정보 정정',first?'입학 연도와 학기, 소속 트랙을 입력하면 로드맵을 시작할 수 있어요.':'종합정보시스템의 학적 정보와 다른 항목만 수정하세요.')+
 `<form class="my66-form" id="profileform">
 <div class="my66-grid">
 <div class="field"><label for="pname">이름</label><input id="pname" required maxlength="60" value="${esc(s.name||'')}"></div>
 <div class="field"><label for="pentry">입학 연도</label><input type="number" id="pentry" required min="2000" max="2035" value="${s.entry}"></div>
 <div class="field"><label for="pcalyear">현재 학기</label><div class="my66-term"><input type="number" aria-label="현재 연도" id="pcalyear" min="2000" max="2100" value="${years}" required>
 <label><span class="my66-sr">현재 학기 구분</span><select id="pcalsem" required>${options([[1,'1학기'],[1.5,'여름 계절학기'],[2,'2학기'],[2.5,'겨울 계절학기']],sem)}</select></label></div></div>
 <div class="field"><label for="pcurrent">이수 학기</label><select id="pcurrent" required>${options(ALL_TERMS.filter(t=>t<=14).map(t=>[t,termName(t)]),s.studyTerm)}</select></div>
 ${track(1,s.track1)}${track(2,s.track2)}
 </div>
 <p>${first?'이수 학기는 휴학 기간을 제외한 학년과 학기로 선택하세요.':'소속 트랙을 정정하면 기존 로드맵을 보존하고 새 트랙으로 계획 사본을 만들어요.'}</p>
 <div class="my66-actions">${first?'':'<button type="button" class="btn" data-action="cancelProfile66">정정 취소</button>'}
 <button type="submit" class="btn primary">${first?'등록하기':'변경사항 저장'}</button></div></form>`
}
function saveProfile66(){
 if(state.profile.tracksPending)return toast('아직 트랙 신청 전이에요.')
 const field=id=>$(id).value.trim()
 const first=!state.setupDone,name=field('pname'),entry=Number(field('pentry'))
 const t1=field('ptrack1'),t2=field('ptrack2')
 if(!name)return toast('이름을 입력하세요.')
 const tracks=profileTracks66()
 if(!tracks.includes(t1)||!tracks.includes(t2)||t1===t2)return toast('서로 다른 두 트랙을 선택하세요.')
 const y=Number(field('pcalyear')),sem=Number(field('pcalsem')),studyTerm=Number(field('pcurrent'))
 // Only a brand-new account can anchor its timeline on the entry year.
 // Re-anchoring an existing plan would shift every saved calendar date.
 const current=first?(y-entry)*2+sem:calendarSlot(y,sem)
 if(!Number.isInteger(entry)||entry<2000||entry>2035||!Number.isInteger(y)||y<entry||
    ![1,1.5,2,2.5].includes(sem)||!ALL_TERMS.includes(studyTerm)||studyTerm>14||!ALL_TERMS.includes(current)||actualBlocked(current))
  return toast('입학 연도와 재학 학기를 확인하세요. 휴학 중인 학기는 선택할 수 없어요.')
 if(Math.floor(studyTerm)>Math.floor(current))return toast('이수 학기가 실제 경과 학기보다 클 수 없어요.')
 if(state.history.some(h=>h.term>current)||sourceAttempts().some(h=>h.term>=current))
  return toast('선택한 학기 이후의 이수 기록을 먼저 확인하세요.')
 if(storageDamage)return toast('저장 자료를 먼저 확인하세요.')
 const next={name,entry,current,studyTerm,track1:t1,track2:t2}
 const changed=first||Object.keys(next).some(k=>next[k]!==state.profile[k])
 delete state.drafts.profile
 if(first){
  for(const candidate of state.plans)if(candidate.tracks.every(t=>!t))candidate.tracks=[t1,t2]
  state.timelineBase=entry
  state.profile.track1=t1
  state.profile.track2=t2
  state.setupDone=true
  delete state.drafts.setup
 }
 const advanced=current>state.profile.current
 if(changed)applyProfile({...state.profile,...next})
 const saved=changed?save(first?'내 정보를 등록했어요.':'학적 정보를 수정했어요.'):persist()
 if(!saved)return
 navigate('settings')
 if(advanced&&pendingHistory().length)openPastReview()
}
