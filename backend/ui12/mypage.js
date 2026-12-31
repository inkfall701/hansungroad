function settingsView(){
 if(!state.setupDone)return settings()+`<div class="my66">${appearanceSettings145()}</div>`
 const s=state.profile,drafts=state.drafts
 const pending=s.tracksPending
 const rule=s.admissionUnit?stage83(s):null
 const label=t=>rule?.exempt?'해당 없음':pending?'미선택':t&&Object.hasOwn(trackNames,t)?trackNames[t]:rule?.optional?'단일전공':'미등록'
 const fields=[
  ...(rule?[['입학 소속',rule.college===rule.unit?rule.unit:rule.college+' · '+rule.unit]]:[]),
  ...(s.conditions?.shift?[['수업 구분',s.conditions.shift]]:[]),
  ...(s.conditions?.transfer?[['전과 승인 소속',s.conditions.transfer]]:[]),
  ['입학 연도',s.entry?s.entry+'년':'미등록'],
  ['현재 연도·학기',calendarLabel(s.current)],['현재 학년·학기',termName(s.studyTerm)]
 ]
 const tracks=[['제1트랙',label(s.track1)],['제2트랙',label(s.track2)]]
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
  <section class="my66-section" aria-labelledby="my66-academic-title">
   <h3 id="my66-academic-title">기본 학적 정보</h3>
   <dl class="my66-academic">${fields.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')}</dl>
  </section>
  <section class="my66-section my66-major" aria-labelledby="my66-major-title">
   <h3 id="my66-major-title">트랙 정보</h3>
   <dl class="my66-tracks">${tracks.map(([k,v],i)=>'<div class="my66-track my66-track-'+(i+1)+'"><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')}</dl>
  </section>
 </section>
 ${appearanceSettings145()}
 ${transferPanel134()}
 ${rule?admissionNote83(rule):`<details class="my66-data"><summary>내 데이터 관리</summary>
  <div><p>초기화하면 ${campus?'이 가상 계정':'이 브라우저'}의 계획, 이수 기록과 설정이 삭제돼요.</p>${btn('내 기록 초기화','reset','danger sm')}</div>
 </details>`}
 </div>`
}

function appearanceSettings145(){
 const dark=typeof document!=='undefined'&&document.documentElement?.dataset?.hxTheme==='dark'
 const svg=path=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>'
 const choices=[['light','라이트 모드','M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4'],['dark','다크 모드','M20.8 15A9 9 0 0 1 9 3.2 9 9 0 1 0 20.8 15Z']]
 return `<section class="my66-appearance" aria-labelledby="my66-appearance-title">
  <div class="my66-appearance-head"><h2 id="my66-appearance-title">화면 모드</h2><span class="hx-theme-current" role="status">현재 ${dark?'다크':'라이트'} 모드</span></div>
  <p class="muted">상단 해·달 버튼과 함께 바뀌며, 선택한 모드는 이 브라우저에 저장돼요.</p>
  <div class="my66-theme-choices" role="group" aria-label="화면 모드 선택">
   ${choices.map(([mode,label,path])=>`<button type="button" class="my66-theme-choice" data-hx-theme-choice="${mode}" aria-pressed="${(mode==='dark')===dark}"><span class="my66-theme-icon">${svg(path)}</span><span>${label}</span><span class="my66-theme-check" aria-hidden="true">${svg('m5 12 4 4 10-10')}</span></button>`).join('')}
  </div>
 </section>`
}

