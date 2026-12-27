function settingsView(){
 if(!state.setupDone)return settings()
 const s=state.profile,drafts=state.drafts
 const pending=s.tracksPending
 const rule=s.admissionUnit?stage83(s):null
 const label=t=>rule?.exempt?'해당 없음':pending?'미선택':t&&Object.hasOwn(trackNames,t)?trackNames[t]:rule?.optional?'단일전공':'미등록'
 const fields=[
  ...(rule?[['입학 소속',rule.college===rule.unit?rule.unit:rule.college+' · '+rule.unit]]:[]),
  ...(s.conditions?.shift?[['수업 구분',s.conditions.shift]]:[]),
  ...(s.conditions?.transfer?[['전과 승인 소속',s.conditions.transfer]]:[]),
  ['입학 연도',s.entry?s.entry+'년':'미등록'],
  ['현재 연도·학기',calendarLabel(s.current)],['현재 학년·학기',studyName94(s.studyTerm,(s.current-1)%2+1)],
  ['제1트랙',label(s.track1)],['제2트랙',label(s.track2)]
 ]
 const needsInfo=!s.name?.trim()||!s.entry||!s.track1||!s.track2||s.track1===s.track2
 const edit=drafts.profile?'정정 이어쓰기':pending?'학기 정보 수정':needsInfo&&!rule?'누락 정보 입력':'정보 정정'
 const campus=typeof campusStore!=='undefined'
 return heading('내 정보','')+`<div class="my66">
 <section class="my66-id" aria-label="학적 정보">
  <div class="my66-person">
   <span class="my66-avatar">${icon('settings')}</span>
   <div><h2>${esc(s.name||'이름 미등록')}</h2><span>${campus&&campusStore.data.trial?'체험용 학적 정보':campus?'가상 계정 · 저장된 학적 정보':'저장된 학적 정보'}</span></div>
   ${pending&&!s.admissionPolicy?'<span class="tag blue">신입생</span>':go(edit,'profileEdit','sm')}
  </div>
  <dl${rule?' class="intake83"':''}>${fields.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('')}</dl>
 </section>
 ${rule?admissionNote83(rule):`<details class="my66-data"><summary>내 데이터 관리</summary>
  <div><p>초기화하면 ${campus?'이 가상 계정':'이 브라우저'}의 계획, 이수 기록과 설정이 삭제돼요.</p>${btn('내 기록 초기화','reset','danger sm')}</div>
 </details>`}
 </div>`
}
