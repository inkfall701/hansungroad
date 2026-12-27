function settingsView(){
 if(!state.setupDone)return settings()
 const s=state.profile,drafts=state.drafts
 const label=t=>t&&Object.hasOwn(trackNames,t)?trackNames[t]:'미등록'
 const fields=[
  ['입학 연도',s.entry?s.entry+'년':'미등록'],
  ['현재 학기',calendarLabel(s.current)],['이수 학기',termName(s.studyTerm)],
  ['제1트랙',label(s.track1)],['제2트랙',label(s.track2)]
 ]
 const needsInfo=!s.name?.trim()||!s.entry||!s.track1||!s.track2||s.track1===s.track2
 const edit=drafts.profile?'정정 이어쓰기':needsInfo?'누락 정보 입력':'정보 정정'
 const campus=typeof campusStore!=='undefined'
 return heading('내 정보','')+`<div class="my66">
 <section class="my66-id" aria-label="학적 정보">
  <div class="my66-person">
   <span class="my66-avatar">${icon('settings')}</span>
   <div><h2>${esc(s.name||'이름 미등록')}</h2><span>${campus?'가상 계정 · 저장된 학적 정보':'저장된 학적 정보'}</span></div>
   ${go(edit,'profileEdit','sm')}
  </div>
  <dl>${fields.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('')}</dl>
 </section>
 <details class="my66-data"><summary>내 데이터 관리</summary>
  <div><p>초기화하면 ${campus?'이 가상 계정':'이 브라우저'}의 계획, 이수 기록과 설정이 삭제돼요.</p>${btn('내 기록 초기화','reset','danger sm')}</div>
 </details>
 </div>`
}
