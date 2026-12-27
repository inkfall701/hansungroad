// Student records belong to the signed-in space. Public course lists can
// provide track choices, but cannot establish a student's own enrollment.
function profileTracks66(){
 const options=typeof campusStore==='undefined'?Object.keys(trackNames):campusStore.data.tracks
 const s=state.profile,d=state.drafts.profile||{}
 return [...new Set([...options,s.track1,s.track2,d.ptrack1,d.ptrack2])].filter(t=>t&&Object.hasOwn(trackNames,t))
}
// The calendar stays fixed. Only confirmed leave, never a simulation, pauses study.
function autoStudy94(entry,year,sem){
 if(!Number.isInteger(entry)||entry<2000||entry>2035||!Number.isInteger(year)||year<entry||year>2100||
    ![1,1.5,2,2.5].includes(sem))return 0
 let term=(year-entry)*2+sem
 if(state.setupDone){
  const current=calendarSlot(year,sem)
  for(let t=1;t<Math.floor(current);t++)if(actualBlocked(t))term--
 }
 return term
}
function studyName94(term,sem){
 if(term%1&&sem%1&&Math.floor(term)%2!==Math.floor(sem)%2)
  return termName(Math.floor(term))+' 후 '+(sem===1.5?'여름':'겨울')+' 계절학기'
 return termName(term)
}
function studyOptions94(value,sem){
 return '<option value="">학년·학기 선택</option>'+ALL_TERMS.filter(t=>t<=14&&(t%1===sem%1||t===value))
  .map(t=>'<option value="'+t+'"'+(t===value?' selected':'')+'>'+esc(studyName94(t,sem))+'</option>').join('')
}
function studySummary94(term,sem){
 if(!term)return '입학 연도와 현재 학기를 확인하세요.'
 if(term>14)return '아래에서 학년·학기를 직접 선택하세요.'
 return '<strong>'+esc(studyName94(term,sem))+'</strong><span>자동 계산</span>'
}
function syncStudy94(){
 const check=$('pmanual94'),select=$('pcurrent'),summary=$('auto94')
 if(!check||!select||!summary)return
 const sem=Number($('pcalsem').value)
 const auto=autoStudy94(Number($('pentry').value),Number($('pcalyear').value),sem)
 const manual=check.checked
 const value=manual&&select.value?Math.floor(Number(select.value))+sem%1:auto
 $('studyLabel94').htmlFor=manual?'pcurrent':'auto94'
 summary.hidden=manual
 summary.innerHTML=studySummary94(auto,sem)
 select.hidden=select.disabled=!manual
 select.innerHTML=studyOptions94(value,sem)
 select.value=value>0&&value<=14?String(value):''
}
function profileDraft66(d){
 const next={...d}
 // Convert unsaved selections from the old year/semester/season checkboxes.
 if(d.pcurrent==null&&d.pyear!=null){
  const base=d.pextra?8+Number(d.pexnum):(Number(d.pyear)-1)*2+Number(d.psemester)
  next.pcurrent=String(base+(d.pseason?0.5:0))
 }
 if(d.pcalseason&&Number.isInteger(Number(d.pcalsem)))next.pcalsem=String(Number(d.pcalsem)+0.5)
 const s=state.profile
 const sem=Number(next.pcalsem??((s.current-1)%2+1))
 const auto=autoStudy94(Number(next.pentry??s.entry),Number(next.pcalyear??year12(s.current)),sem)
 // Older saved profiles and drafts may already have an intentional offset.
 const prior=next.pcurrent??(state.setupDone?s.studyTerm:null)
 next.pmanual94=next.pmanual94??(prior!=null&&Number(prior)!==auto)
 next.pcurrent=next.pmanual94?String(prior??''):auto>0&&auto<=14?String(auto):''
 return next
}
function settings(){
 if(state.profile.tracksPending&&!state.profile.admissionPolicy)return settingsView()
 const s=state.profile,first=!state.setupDone,draft=profileDraft66(state.drafts.profile||{})
 const options=(pairs,current)=>pairs.map(([v,label])=>'<option value="'+esc(String(v))+'"'+(v===current?' selected':'')+'>'+esc(label)+'</option>').join('')
 const sem=Number(draft.pcalsem??((s.current-1)%2+1))
 const years=Number(draft.pcalyear??year12(s.current))
 const entry=Number(draft.pentry??s.entry)
 const manual=draft.pmanual94,study=Number(draft.pcurrent)
 const known=!first&&admissions83(s.entry)?.basis(s)
 const conditions=Object.fromEntries(conditionKeys91.map(k=>['pc91'+k,s.conditions?.[k]||'']))
 return heading(first?'내 정보 등록':'학적 정보 정정',first?'입학 연도와 소속을 등록하고 첫 로드맵을 시작하세요.':'종합정보시스템의 학적 정보와 다른 항목만 수정하세요.')+
 `<form class="my66-form" id="profileform">
 <div class="my66-grid">
 <div class="field"><label for="pname">이름</label><input id="pname" required maxlength="60" value="${esc(s.name||'')}"></div>
 <div class="field"><label for="pentry">입학 연도</label><input type="number" id="pentry" required min="2000" max="2035" value="${entry}" ${s.admissionPolicy?'readonly':''}></div>
 <div class="field"><label for="pcalyear">현재 연도·학기</label><div class="my66-term"><input type="number" aria-label="현재 연도" id="pcalyear" min="2000" max="2100" value="${years}" required>
 <label><span class="my66-sr">현재 학기 구분</span><select id="pcalsem" required>${options([[1,'1학기'],[1.5,'여름 계절학기'],[2,'2학기'],[2.5,'겨울 계절학기']],sem)}</select></label></div></div>
 <div class="field study94">
  <label id="studyLabel94" for="${manual?'pcurrent':'auto94'}">현재 학년·학기</label>
  <output id="auto94" for="pentry pcalyear pcalsem" aria-live="polite" ${manual?'hidden':''}>${studySummary94(autoStudy94(entry,years,sem),sem)}</output>
  <select id="pcurrent" aria-labelledby="studyLabel94" required ${manual?'':'hidden disabled'}>${studyOptions94(study,sem)}</select>
  <label class="manual94"><input id="pmanual94" type="checkbox" aria-controls="pcurrent" ${manual?'checked':''}>실제 학년·학기가 다르면 직접 수정</label>
 </div>
 <div id="admission83">${admissionFields83({pentry:s.entry,pcalyear:years,pcalsem:sem,pcurrent:s.studyTerm,pcollege:known?.college,punit:known?.unit,...conditions,ptrack1:s.track1,ptrack2:s.track2,...draft})}</div>
 </div>
 <p>입학 연도와 현재 학기를 기준으로 계산해요. 등록된 휴학 기간은 빼고, 계절학기는 정규학기 수에 더하지 않아요.${first||s.tracksPending?'':' 트랙을 정정하면 기존 로드맵을 보존하고 새 트랙으로 계획 사본을 만들어요.'}</p>
 <div class="my66-actions">${first?'':'<button type="button" class="btn" data-action="cancelProfile66">정정 취소</button>'}
 <button type="submit" class="btn primary">${first?'등록하기':'변경사항 저장'}</button></div></form>`
}
function saveProfile66(){
 if(state.profile.tracksPending&&!state.profile.admissionPolicy)return toast('아직 트랙 신청 전이에요.')
 const field=id=>$(id)?.value.trim()||''
 const first=!state.setupDone,name=field('pname'),entry=Number(field('pentry'))
 const t1=field('ptrack1')
 let t2=field('ptrack2')
 if(!name)return toast('이름을 입력하세요.')
 const y=Number(field('pcalyear')),sem=Number(field('pcalsem'))
 const studyTerm=$('pmanual94')?.checked?Number(field('pcurrent')):autoStudy94(entry,y,sem)
 if(studyTerm>14)return toast('현재 학년·학기를 직접 선택하세요.')
 if(!ALL_TERMS.includes(studyTerm))return toast('입학 연도와 현재 학년·학기를 확인하세요.')
 const previous=state.profile,policy=admissions83(entry)
 if(!policy)return toast('입학 연도를 확인하세요.')
 const r=policy.stage(field('punit'),studyTerm,y,sem)
 if(!r||r.college!==field('pcollege'))return toast('입학 단과대학과 모집단위를 선택하세요.')
 if(previous.admissionPolicy&&(!first&&(previous.admissionUnit!==r.unit||entry!==previous.entry||studyTerm<previous.studyTerm)))return toast('입학 소속과 현재 학년·학기를 확인하세요.')
 const conditions=conditions91(field)
 const shifts=policy.shifts(r)
 if(shifts.length===1)conditions.shift=shifts[0]
 if(entry===2027&&r.type==='international'&&r.unit!=='글로벌K비즈니스학과')conditions.language=r.unit==='글로벌정책학과'?'영어트랙':'한국어트랙'
 const admission={admissionPolicy:1,admissionCollege:r.college,admissionUnit:r.unit,tracksPending:!r.active,conditions}
 const origin=policy.get(conditions.transfer)||r
 if(r.active&&origin.sameMajor){
  if(!t2)return toast('종정시 제2트랙에서 단일전공 또는 배정된 다른 트랙을 선택하세요.')
  if(t2===t1)t2=''
 }
 // Only a brand-new account can anchor its timeline on the entry year.
 // Re-anchoring an existing plan would shift every saved calendar date.
 const current=first?(y-entry)*2+sem:calendarSlot(y,sem)
 if(!Number.isInteger(entry)||entry<2000||entry>2035||!Number.isInteger(y)||y<entry||
    ![1,1.5,2,2.5].includes(sem)||!ALL_TERMS.includes(current)||actualBlocked(current))
  return toast('입학 연도와 재학 학기를 확인하세요. 휴학 중인 학기는 선택할 수 없어요.')
 if(Math.floor(studyTerm)>Math.floor(current)||studyTerm>current)return toast('현재 학년·학기가 입학 후 지난 학기 수를 넘을 수 없어요.')
 if(state.history.some(h=>h.term>current)||sourceAttempts().some(h=>h.term>=current))
  return toast('선택한 학기 이후의 이수 기록을 먼저 확인하세요.')
 if(storageDamage)return toast('저장 자료를 먼저 확인하세요.')
 const next={name,entry,current,studyTerm,track1:t1,track2:t2,...admission}
 const gates=policy.eligibility(next,state.history,first?null:previous)
 const problem=gates.registration()||(r.active?gates.pair([t1,t2],'register'):(t1||t2?'트랙 적용 전이에요.':''))
 if(problem)return toast(problem)
 prepareAdmission83(next)
 const changed=first||Object.keys(next).some(k=>next[k]!==state.profile[k])
 delete state.drafts.profile
 if(first||previous.tracksPending&&!admission.tracksPending){
  for(const candidate of state.plans)if(candidate.tracks.every(t=>!t))candidate.tracks=[t1,t2]
  state.profile.track1=t1
  state.profile.track2=t2
 }
 if(first){
  state.timelineBase=entry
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
