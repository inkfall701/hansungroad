function myMenu66(){
 const active=['settings','profileEdit','leave','portfolio','goal','future','export'].includes(page)
 return '<div class="nav-group"><button type="button" class="nav-home'+(active?' active':'')+'" data-action="nav:settings"'+(active?' aria-current="page"':'')+'>'+icon('settings')+' 마이페이지</button></div>'
}
function settingsView(){
 if(!state.setupDone)return settings()
 const s=state.profile,p=plan(),drafts=state.drafts
 const representative=state.plans.find(x=>x.id===state.representative)||p
 const leave=(state.eventLog||[]).filter(x=>x.type==='leave'&&!x.cancelled)
 const complete=state.history.filter(x=>x.status==='done'&&catalog[x.code]?.cr===0).length
 const label=t=>t&&Object.hasOwn(trackNames,t)?trackNames[t]:'미등록'
 const fields=[
  ['입학 연도',s.entry?s.entry+'년':'미등록'],
  ['현재 학기',calendarLabel(s.current)],['이수 학기',termName(s.studyTerm)],
  ['제1트랙',label(s.track1)],['제2트랙',label(s.track2)]
 ]
 const link=(id,title,summary,draft=false)=>`<button type="button" class="my66-link" data-action="nav:${id}">
  <span><strong>${title}</strong>${draft?'<small>작성 중</small>':''}<span>${esc(summary)}</span></span>
  <i aria-hidden="true"></i></button>`
 const needsInfo=!s.name?.trim()||!s.entry||!s.track1||!s.track2||s.track1===s.track2
 const edit=drafts.profile?'정정 이어쓰기':needsInfo?'누락 정보 입력':'정보 정정'
 const campus=typeof campusStore!=='undefined'
 return heading('마이페이지','')+`<div class="my66">
 <section class="my66-id" aria-label="학적 정보">
  <div class="my66-person">
   <span class="my66-avatar">${icon('settings')}</span>
   <div><h2>${esc(s.name||'이름 미등록')}</h2><span>${campus?'가상 계정 · 저장된 학적 정보':'저장된 학적 정보'}</span></div>
   ${go(edit,'profileEdit','sm')}
  </div>
  <dl>${fields.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('')}</dl>
  ${link('leave','휴학·복학 기록',leave.length?'휴학 '+leave.length+'건':'등록된 기록 없음')}
 </section>
 <div class="my66-columns">
  <section><h2>${icon('route')}진로 계획</h2>
   ${link('goal','진로 목표',s.goal||'희망하는 직무를 입력하세요.',drafts.goal!=null)}
   ${link('future','졸업 후 계획',p.post||'졸업 후 5년간의 목표를 작성하세요.',drafts['post:'+p.id]!=null)}
  </section>
  <section><h2>${icon('portfolio')}활동 기록과 출력</h2>
   ${link('portfolio','나의 포트폴리오',state.portfolio?.role||'완료한 비교과 활동 '+complete+'건',!!drafts.portfolio)}
   ${link('export','로드맵 출력','대표 계획 · '+representative.name)}
  </section>
 </div>
 <details class="my66-data"><summary>내 데이터 관리</summary>
  <div><p>초기화하면 ${campus?'이 가상 계정':'이 브라우저'}의 계획, 이수 기록과 설정이 삭제돼요.</p>${btn('내 기록 초기화','reset','danger sm')}</div>
 </details>
 </div>`
}
function goalView(){
 return heading('진로 목표','희망 직무나 준비하고 싶은 분야를 기록하세요.')+
 `<section class="my66-form"><div class="field"><label for="goaledit">희망 직무 또는 목표</label>
 <input id="goaledit" maxlength="120" placeholder="희망 직무를 입력하세요" value="${esc(state.drafts.goal??state.profile.goal)}"></div>
 <div class="my66-actions">${btn('목표 저장','goalsave','primary')}</div></section>`
}
function futureView(){
 const p=plan()
 return heading('졸업 후 계획','현재 로드맵에 졸업 후 5년간의 목표를 기록해요.')+
 `<section class="my66-form"><div class="field"><label for="post">${esc(p.name)}</label>
 <textarea rows="6" id="post" placeholder="경험하고 싶은 일과 준비할 내용을 적어 보세요.">${esc(p.post)}</textarea></div>
 <div class="my66-actions">${btn('계획 저장','postsave','primary')}</div></section>`
}
function portfolioView(){
 const project=state.portfolio||{}
 const rows=state.history.filter(x=>x.status==='done'&&catalog[x.code]?.cr===0)
  .map(x=>[calendarLabel(x.term),esc(catalog[x.code].name),'완료'])
 return heading('나의 포트폴리오','프로젝트 기록과 완료한 비교과 활동을 모아 볼 수 있어요.',go('출력 미리보기','export'))+
 `<div class="my66-work"><section class="my66-form"><h2>프로젝트 기록</h2>
 <div class="field"><label for="role">담당 역할</label><input id="role" value="${esc(project.role)}" placeholder="프론트엔드 개발"></div>
 <div class="field"><label for="url">GitHub 또는 결과물 주소</label><input id="url" inputmode="url" value="${esc(project.url)}" placeholder="https://"></div>
 <div class="field"><label for="note">성과 및 회고</label><textarea id="note" rows="4">${esc(project.note)}</textarea></div>
 <div class="my66-actions">${btn('프로젝트 기록 저장','portfoliosave','primary')}</div></section>
 ${panel('완료한 비교과 활동',table(['학기','활동명','결과'],rows,'완료한 비교과 활동이 없어요.'))}</div>`
}
