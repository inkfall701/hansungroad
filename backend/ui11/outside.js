// Private activity notes use the existing account workspace, never the credit ledger.
const outsideRows17=()=>Array.isArray(state.outside17)?state.outside17.filter(x=>typeof x?.name==='string'):[]
const key17=s=>s.toLowerCase().replace(/\s/g,'')
function ideas17(p,records){
 const used=new Set(records.map(x=>key17(x.name)))
 const goal=goal32(p),done=metrics(p).doneCodes.map(k=>catalog[k]).filter(c=>c?.cr)
 const topics=[
  ['서비스 기획 공모전','기획|서비스|제품|UX','경영|웹|디자인','사용자 인터뷰로 불편한 점을 찾아 개선안을 제안해 보세요.'],
  ['웹 서비스 해커톤','웹|백엔드|프론트|개발|서버','웹|개발|컴퓨터|소프트웨어','팀에서 기능 하나를 맡고 구현 전후를 비교해 보세요.'],
  ['공공데이터 활용 경진대회','데이터|분석|통계|AI','데이터|인공지능|통계|경영','공공데이터로 지역 문제를 분석하고 그래프로 설명해 보세요.'],
  ['브랜드 마케팅 공모전','광고|마케팅|브랜드|소비자','경영|마케팅|광고','고객을 나누고 각 집단에 맞는 캠페인을 설계해 보세요.'],
  ['창업 아이디어 경진대회','사업|창업|스타트업','경영|창업','잠재 고객에게 아이디어를 보여주고 피드백을 기록해 보세요.'],
  ['로봇 소프트웨어 경진대회','로봇|제어|센서','전자|기계|로봇','센서 오차를 측정하고 제어 방식을 바꿔 보세요.'],
  ['창의 설계 공모전','기계|설계|CAD|역학','기계|설계','설계 대안을 비교하고 선택한 이유를 도면에 남겨 보세요.'],
  ['전자설계 경진대회','회로|반도체|임베디드','전자|반도체','회로의 예상 성능과 측정값을 비교해 보세요.'],
  ['디자인 전시 프로젝트','디자인|시각|UX|영상','디자인|미디어|예술','작품의 의도와 관람객 의견을 작업 과정에 담아 보세요.'],
  ['지역사회 교육 봉사','교육|멘토|봉사|상담','교육|복지|인문','배운 내용을 다른 사람에게 설명하고 이해도를 확인해 보세요.']
 ]
 return topics.filter(([name])=>!used.has(key17(name))).map(([name,pattern,track,tip])=>{
  const re=new RegExp(pattern,'i'),tracks=p.tracks.filter(t=>new RegExp(track,'i').test(t))
  const related=done.filter(c=>re.test(c.name)),chosen=paths35.some(j=>j[0]===p.job35&&j[4]===name)
  const goalHit=re.test(goal),practice=records.find(x=>!x.done&&re.test(x.name))
  const reasons=[chosen&&p.job35+' 직무',goalHit&&'진로 목표와 일치',...tracks.map(t=>t+' 트랙'),related[0]&&related[0].name+' 이수',practice&&practice.name+' 연계']
  return {name,tip,score:12*Number(chosen)+8*Number(goalHit)+4*tracks.length+Math.min(related.length,3)+2*Number(!!practice),why:reasons.filter(Boolean).slice(0,2).join(' · ')}
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,3)
}
function outside17(){
 if(!state.setupDone)return go('학생 정보 설정','settings')
 const records=outsideRows17(),ideas=ideas17(plan(),records)
 const button=(label,k,i)=>'<button type="button" class="btn sm" data-out17="'+k+'" data-index="'+i+'">'+label+'</button>'
 const rows=done=>records.map((r,i)=>!!r.done!==done?'':`<div class="out17-row"><b>${esc(r.name)}</b>
 <div class="row">${button(done?'참여 중으로':'완료', 'toggle',i)}${button('삭제','remove',i)}</div></div>
 ${done?`<details><summary>자기소개서 소재 정리</summary><form data-note17="${i}">
 ${['어떤 문제를 맡았나요?','내가 직접 한 일은 무엇인가요?','어떤 결과가 있었고 무엇을 배웠나요?'].map((q,k)=>'<label>'+q+'<textarea maxlength="600" rows="2" required>'+esc(String(r.notes?.[k]||''))+'</textarea></label>').join('')}
 <button class="btn sm">기록 저장</button></form>
 ${Array.isArray(r.notes)&&r.notes.length===3?'<label>자기소개서에 옮겨 쓸 메모<textarea readonly rows="4">'+esc([r.name,...r.notes].join('\n'))+'</textarea></label>':''}</details>`:''}`).join('')
 const completed=records.filter(x=>x.done).length
 const active=records.length-completed
 const links=EXTERNAL_CATEGORIES.map(category=>`<li><span>${esc(category)}</span>${recognition13(category)}</li>`).join('')
 return `<div class="out17-layout">
 <section class="card out17 out17-records">
  <div class="out17-head"><h2>내 교외활동</h2>${btn('기존 활동을 계획에 추가','add','sm',`data-term="${state.profile.current}"`)}</div>
  <form id="add17"><input aria-label="교외활동 이름" placeholder="공모전, 프로젝트 등 활동명 입력" maxlength="80" required><button class="btn primary">활동 기록</button></form>
  <div class="out17-group"><h3>참여 중 <span>${active}</span></h3>
  ${rows(false)||'<div class="out17-empty"><b>참여 중인 활동이 없어요.</b><p>위에 활동명을 입력하거나 아래 아이디어를 선택해 보세요.</p></div>'}</div>
  <details class="out17-done"><summary>완료한 활동 <span>${completed}</span><small>자기소개서 소재 정리</small></summary>
  ${rows(true)||'<p>활동을 완료하면 맡은 역할과 성과를 기록할 수 있어요.</p>'}</details>
  <p class="out17-note">개인 기록은 비교과 포인트에 자동 반영되지 않아요.</p>
 </section>
 <section class="card out17 out17-guide">
  <h2>교외비교과 인정 기준</h2>
  <p>학교 포털에서 항목별 인정 조건과 증빙 서류를 확인하세요.</p>
  <ul>${links}</ul>
  <a class="out17-official" href="https://hsportal.hansung.ac.kr/ko/certificate/national" target="_blank" rel="noopener noreferrer">공식 인정 안내 ↗</a>
 </section>
 <section class="card out17 out17-ideas">
  <div class="out17-head"><h2>진로 맞춤 활동 아이디어</h2>${go('진로 목표 설정','goal','sm')}</div>
  <p>목표와 트랙에 맞는 활동 예시예요. 실제 모집 여부는 주최 기관에서 확인하세요.</p>
  <div class="out17-list">${ideas.map((x,i)=>`<article><h3>${esc(x.name)}</h3><small>${esc(x.why)}</small><p>${esc(x.tip)}</p>${button('참여 기록하기','use',i)}</article>`).join('')||'<p>진로 목표에 관심 직무를 적으면 관련 활동을 추천해 드려요.</p>'}</div>
 </section></div>`
}
function update17(records,open=-1){
 state.outside17=records
 save()
 render()
 const form=document.querySelector('[data-note17="'+open+'"]')
 if(form){
  for(let el=form.parentElement;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true
  form.parentElement.querySelector('textarea[readonly]')?.focus()
  if(!form.parentElement.querySelector('textarea[readonly]'))form.querySelector('textarea').focus()
 }else $('add17')?.querySelector('input')?.focus({preventScroll:true})
}
document.addEventListener('submit',e=>{
 const f=e.target
 if(!f.matches('#add17,[data-note17]'))return
 e.preventDefault()
 const records=outsideRows17()
 if(f.id==='add17'){
  const name=f.querySelector('input').value.trim()
  if(!name||records.some(x=>key17(x.name)===key17(name)))return toast('활동명을 확인해 주세요. 같은 활동은 한 번만 기록할 수 있어요.')
  if(records.length>=50)return toast('개인 기록은 50개까지 저장할 수 있어요.')
  return update17([...records,{name,done:false}])
 }
 const i=Number(f.dataset.note17),notes=[...f.querySelectorAll('textarea')].map(el=>el.value.trim())
 if(!records[i]?.done||notes.some(t=>!t))return toast('세 항목을 모두 작성해 주세요.')
 records[i]={...records[i],notes}
 update17(records,i)
})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-out17]')
 if(!b)return
 const records=outsideRows17(),i=Number(b.dataset.index)
 if(b.dataset.out17==='use'){
  const input=$('add17').querySelector('input')
  input.value=ideas17(plan(),records)[i]?.name||''
  input.focus();input.select();return
 }
 if(!records[i])return
 if(b.dataset.out17==='remove'){
  if(!confirm('이 활동과 작성한 메모를 삭제할까요?'))return
  records.splice(i,1)
  return update17(records)
 }
 records[i]={...records[i],done:!records[i].done}
 update17(records,records[i].done?i:-1)
})
