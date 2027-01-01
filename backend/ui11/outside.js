// Private activity notes use the existing account workspace, never the credit ledger.
// The saved plan is the single source for automatic entries. Reading an older
// plan back populates both views without saving synthetic participation records.
const outsideRows17=(p=plan())=>{
 const rows=(Array.isArray(state.outside17)?state.outside17:[]).filter(x=>typeof x?.name==='string').map(x=>({...x}))
 for(const item of planned17(p)){
  if(!url17(item))continue
  const existing=rows.find(x=>x.externalId?x.externalId===item.id:key17(x.name)===key17(item.name))
  if(existing)existing.link17=item
  else rows.push({name:item.name,externalId:item.id,done:false,link17:item,derived17:true})
 }
 return rows
}
const key17=s=>s.toLowerCase().replace(/\s/g,'')
const feed17=()=>typeof campusStore==='undefined'?null:campusStore.data.externalFeed
const planned17=p=>Array.isArray(p.external17)?p.external17:[]
const terms17=p=>ALL_TERMS.filter(t=>visibleTerm13(t,state.profile.current,planBlocked(p,t),state.unverifiedGap))
const limit17=x=>Date.parse(x.end+(x.end.length===10?'T23:59:59.999':':00')+'+09:00')
const url17=x=>/^HS[1-9]\d{1,9}$/.test(x.id)&&/^https:\/\/career\.hansung\.ac\.kr\/ko\/recruitment\/(activity\/(activity|contest|program|bootcamp)|alba\/intern)\/view\/[1-9]\d{1,9}$/.test(x.url)&&x.url.endsWith('/'+x.id.slice(2))||x.id==='BDAI2027'&&x.url==='https://gcontest.co.kr/front/m/comp/view/38408'
const subjects17=[
 /AI(?![a-z])|인공지능|머신러닝|빅데이터|데이터|딥러닝|통계|분석/i,
 /웹|개발|소프트웨어|컴퓨터|모바일|클라우드|서버|백엔드|프론트|프로그래밍|플랫폼|네트워크|보안|정보보호|알고리즘|코딩/i,
 /로봇|기계|공정|산업공학|산업경영|제조|전자|반도체|설비|자율주행|회로|공학설계/i,
 /경영|금융|경제|회계|보험|재무|투자|비즈니스|기획|창업/i,
 /문화|예술|미디어|콘텐츠|디자인|영상|시각|광고|마케팅|브랜드|UX/i,
 /행정|공공|법학|정책|부동산|주택|도시|환경|복지|봉사/i,
 /글로벌|국제|영어|무역|물류|유통|수출|해외|통상|영업/i
]
// Distinguish a desired role or its skills from a broader field match.
// Compare each slot independently so one busy field cannot crowd out the other.
function jobTargets17(p,includeSingle=false){
 const c=p.career68||{},split=c.kind98==='split'&&typeof c.goal2==='string'&&c.goal2.trim()
 if(!split&&!includeSingle&&!c.area)return []
 const goal=p.aim||goal32(p),slots=[[c.area,goal]]
 if(split)slots.push([c.area2,c.goal2])
 else if(!goal&&!c.area)return []
 return slots.map(([area,goal],i)=>{
  const title=goal.trim()
  const field=typeof areas68!=='undefined'&&areas68.find(a=>a[0]===area)
  const role=typeof careerFeed69!=='undefined'?careerFeed69?.rolePattern?.(area,title):null
  const words=title.toLowerCase().split(/[^가-힣a-z0-9]+/).filter(w=>w.length>1&&
   !/^(개발자|엔지니어|디자이너|담당자|전문가|기획자|연구원|분석가|관리자|설계|서비스|개발|기획|관리|분석)$/.test(w))
  const match=text=>words.some(w=>/^[a-z]+$/.test(w)?text.split(/[^a-z]+/i).includes(w):text.includes(w))||role?.test(text.replace(/\s/g,''))
  const prefix=split?(i+1)+'트랙 ':''
  return {match,field,label:prefix+title,area:prefix+(field?.[1]||'관심')+' 분야'}
 })
}
function prioritize17(rows){
 // Prefer a direct hit for each job. Use the field only if that job has no hits.
 const picks=new Set()
 for(const i of [0,1]){
  const best=rows.find(x=>x.affinity[i]>=2)||rows.find(x=>x.affinity[i])
  if(best)picks.add(best)
 }
 for(const x of picks)x.featured=true
 return [...rows.filter(x=>picks.has(x)),...rows.filter(x=>!picks.has(x))]
}
function ranked17(p,records,feed=feed17(),now=Date.now()){
 if(!feed?.rows?.length)return []
 const targets=jobTargets17(p)
 const goal=goal32(p),job=p.job35||'',done=metrics(p).doneCodes.map(k=>catalog[k]).filter(c=>c?.cr)
 const study=Number(state.profile.studyTerm),recorded=new Set(records.map(x=>key17(x.name)))
 const seen=new Set(records.map(x=>x.externalId))
 const rows=[]
 for(const x of feed.rows){
  if(!url17(x)||seen.has(x.id)||!(limit17(x)>now)||recorded.has(key17(x.name))||(x.minStudy&&!(study>=x.minStudy)))continue
  seen.add(x.id)
  const text=[x.name,x.tags].join(' '),topics=subjects17.filter(re=>re.test(text))
  const matches=s=>s&&(topics.some(re=>re.test(s))||s.split(/[^가-힣a-z0-9]+/i).some(w=>w.length>1&&text.toLowerCase().includes(w.toLowerCase())))
  const tracks=p.tracks.filter(matches),related=done.filter(c=>matches(c.name))
  const background=4*tracks.length+Math.min(3,related.length)
  if(targets.length){
   const affinity=targets.map(t=>t.match(x.name.toLowerCase())?3:t.match(text.toLowerCase())?2:t.field?.[2]?.test(text)?1:0)
   const why=targets.map((t,i)=>affinity[i]>=2?t.label:affinity[i]?t.area:'').filter(Boolean)
   const score=background+affinity.reduce((sum,a)=>sum+[0,12,28,32][a],0)
   if(!why.length)why.push(...tracks.map(t=>t+' 트랙'),...related.slice(0,1).map(c=>c.name+' 이수'))
   rows.push({...x,score,affinity,why:why.slice(0,2).join(' · ')})
   continue
  }
  const reasons=[matches(job)&&job+' 직무',matches(goal)&&'진로 목표',...tracks.map(t=>t+' 트랙'),related[0]&&related[0].name+' 이수'].filter(Boolean)
  const score=(matches(job)?12:0)+(matches(goal)?8:0)+background
  rows.push({...x,score,why:reasons.slice(0,2).join(' · ')})
 }
 const related=rows.filter(x=>x.score)
 const ranked=(related.length?related:rows).sort((a,b)=>b.score-a.score||limit17(a)-limit17(b))
 return targets.length===2?prioritize17(ranked):ranked
}
let more17=false,owner17=null,lastCheck17=0,lastDisplay17=''
function recommendations17(p,records){
 if(typeof ActivityCenter170!=='undefined')return ActivityCenter170.section()
 if(owner17!==p){owner17=p;more17=false}
 const feed=feed17(),list=ranked17(p,records,feed),now=Date.now()
 lastDisplay17=list.map(x=>x.id).join(',')+'|'+Math.floor((now+32400000)/86400000)
 const shown=more17?list:list.slice(0,3)
 const cards=shown.map(x=>{
  const saved=planned17(p).find(a=>a.id===x.id)
  const left=Math.ceil((Date.parse(x.end.slice(0,10)+'T00:00:00+09:00')-now)/86400000)
  const deadline=x.end.replace('T',' ').replaceAll('-','.')
  return `<article><div class="ext-meta17"><span class="ext-chip17" data-type="${esc(x.type)}">${esc(x.type)}</span><b class="ext-deadline17${left<=3?' is-soon':''}">${left?'D−'+left:'오늘 마감'}</b></div>
   <h3>${esc(x.name)}</h3><p>${esc(x.org)}<br>${esc(deadline)} 마감</p>
   <div class="ext-cond17">${esc(x.eligibility)}</div>
   <small>${x.why?esc(x.why)+' 관련':'관심 분야를 설정하면 맞춤 추천을 볼 수 있어요.'}</small>
   <div class="ext-links17"><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">공고 원문 ↗</a>
   <button class="btn sm" type="button" data-out17="use" data-ref="${esc(x.id)}">참여 기록</button></div>
   ${saved?`<button class="btn sm ext-add17" type="button" data-out17="view" data-ref="${esc(x.id)}">${esc(calendarLabel(saved.term))}에 담김 ›</button>`:
    `<button class="btn sm ext-add17" type="button" data-out17="plan" data-ref="${esc(x.id)}">＋ 로드맵에 추가</button>`}</article>`
 }).join('')
 const asOf=feed?.lastSync?new Date(Date.parse(feed.lastSync)+32400000).toISOString().slice(0,10):feed?.checked
 const hint=list[0]?.score?'진로와 트랙, 이수 과목에 맞는 공고예요.':'현재 확인된 교외활동이에요.'
 return `<div class="out17-head"><h2>진로 맞춤 교외활동</h2>${go('진로 목표 설정','goal','sm')}</div>
  <p>${hint} 지원 자격과 조기 마감 여부는 원문에서 확인하세요.</p>
  <div class="out17-list">${cards||'<p>지금 추천할 공고가 없어요.</p>'}</div>
  ${list.length>3?`<button class="btn sm ext-more17" data-out17="more" aria-expanded="${more17}">${more17?'닫기':'더보기 · '+(list.length-3)+'개'}</button>`:''}
  <p class="ext-asof17">${asOf?esc(asOf)+' 기준 · ':''}${feed?.stale?'최근 확인 자료 표시 중 · ':''}<a target="_blank" rel="noopener noreferrer" href="https://career.hansung.ac.kr/">한성대 대학일자리플러스센터 ↗</a></p>`
}
function roadActivities17(p,t){
 const rows=planned17(p).filter(x=>(t==null||x.term===t)&&url17(x))
 if(!rows.length)return ''
 return `<section class="ext-road17"><h3>교외활동 <small>학점·포인트 미포함</small></h3>${rows.map(x=>`<div><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.name)} ↗</a>
  <small>${t==null?esc(calendarLabel(x.term))+' · ':''}${esc(x.org)}</small>
  <button class="btn sm" data-out17="unplan" data-ref="${esc(x.id)}" aria-label="${esc(x.name)} 계획에서 빼기">빼기</button></div>`).join('')}</section>`
}
function outside17(){
 if(!state.setupDone)return go('학생 정보 설정','settings')
 const records=outsideRows17()
 const button=(label,k,i)=>'<button type="button" class="btn sm" data-out17="'+k+'" data-index="'+i+'">'+label+'</button>'
 const rows=done=>records.map((r,i)=>!!r.done!==done?'':`<div class="out17-row"><b>${r.link17?'<a href="'+esc(r.link17.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.name)+' ↗</a><br><small>'+esc(calendarLabel(r.link17.term))+' · 로드맵 연동</small>':esc(r.name)}</b>
 <div class="row">${button(done?'참여 중으로':'완료', 'toggle',i)}${r.derived17?'<button class="btn sm" data-out17="unplan" data-ref="'+esc(r.externalId)+'">계획에서 빼기</button>':button('삭제','remove',i)}</div></div>
 ${done?`<details><summary>자기소개서 소재 정리</summary><form data-note17="${i}">
 ${['어떤 문제를 맡았나요?','내가 직접 한 일은 무엇인가요?','어떤 결과가 있었고 무엇을 배웠나요?'].map((q,k)=>'<label>'+q+'<textarea maxlength="600" rows="2" required>'+esc(String(r.notes?.[k]||''))+'</textarea></label>').join('')}
 <button class="btn sm">기록 저장</button></form>
 ${Array.isArray(r.notes)&&r.notes.length===3?'<label>자기소개서에 옮겨 쓸 메모<textarea readonly rows="4">'+esc([r.name,...r.notes].join('\n'))+'</textarea></label>':''}</details>`:''}`).join('')
 const completed=records.filter(x=>x.done).length
 const active=records.length-completed
 const links=EXTERNAL_CATEGORIES.map(category=>`<li><span>${esc(category)}</span>${recognition13(category)}</li>`).join('')
 return `<div id="outside-page17" class="out17-layout">
 <section class="card out17 out17-records">
  <div class="out17-head"><h2>내 교외활동</h2>${existingActivityButton39()}</div>
  <form id="add17"><div class="out17-search"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input aria-label="교외활동 이름" placeholder="공모전, 프로젝트 등 활동명 입력" maxlength="80" required></div><button class="btn primary" type="submit">활동 기록</button></form>
  <div class="out17-group"><h3>참여 중 <span>${active}</span></h3>
  ${rows(false)||'<div class="out17-empty"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v3h4v-3"/></svg><b>참여 중인 활동이 없어요.</b><p>위에 활동명을 입력하거나 아래 공고에서 참여 기록을 눌러 보세요.</p></div>'}</div>
  <details class="out17-done"><summary>완료한 활동 <span>${completed}</span><small>자기소개서 소재 정리</small></summary>
  ${rows(true)||'<p>활동을 완료하면 맡은 역할과 성과를 기록할 수 있어요.</p>'}</details>
  <p class="out17-note">로드맵에 담은 활동은 참여 중 목록과 개인시간표에 표시돼요. 실제 신청은 공고 원문에서 진행하세요. 비교과 포인트는 자동 적립되지 않아요.</p>
 </section>
 <section class="card out17 out17-guide">
  <h2>교외비교과 인정 기준</h2>
  <p>학교 포털에서 항목별 인정 조건과 증빙 서류를 확인하세요.</p>
  <ul>${links}</ul>
  <a class="out17-official" href="https://hsportal.hansung.ac.kr/ko/certificate/national" target="_blank" rel="noopener noreferrer">공식 인정 안내 ↗</a>
 </section>
 <section class="card out17 out17-ideas">
  ${recommendations17(plan(),records)}
 </section></div>`
}
function update17(records,open=-1){
 const prior=state.outside17
 state.outside17=records.filter(x=>!x.derived17||x.done).map(({derived17,link17,...record})=>record)
 if(!save()){if(prior)state.outside17=prior;else delete state.outside17;return}
 if(open>=0)open=state.outside17.findIndex(x=>x.name===records[open].name&&x.externalId===records[open].externalId)
 render()
 const form=document.querySelector('[data-note17="'+open+'"]')
 if(form){
  for(let el=form.parentElement;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true
  form.parentElement.querySelector('textarea[readonly]')?.focus()
  if(!form.parentElement.querySelector('textarea[readonly]'))form.querySelector('textarea').focus()
 }else $('add17')?.querySelector('input')?.focus({preventScroll:true})
}
function refreshSection17(){
 if(page!=='outside')return
 const panel=document.querySelector('.out17-ideas')
 if(panel)panel.innerHTML=recommendations17(plan(),outsideRows17())
}
async function refreshExternal17(){
 if(!feed17()||page!=='outside'||document.hidden)return
 if(Date.now()-lastCheck17<3600000){
  const active=ranked17(plan(),outsideRows17()).map(x=>x.id).join(',')+'|'+Math.floor((Date.now()+32400000)/86400000)
  if(lastDisplay17!==active)refreshSection17()
  return
 }
 lastCheck17=Date.now()
 try{
  const res=await fetch('/api/v1/public/external-activities',{credentials:'omit',cache:'no-store'})
  if(!res.ok)throw Error()
  const feed=await res.json()
  if(!Array.isArray(feed.rows))throw Error()
  campusStore.data.externalFeed=feed
 }catch{feed17().stale=true;lastCheck17=0}
 refreshSection17()
}
if(typeof window!=='undefined'&&feed17()){
 document.addEventListener('visibilitychange',refreshExternal17)
 setInterval(refreshExternal17,60000)
}
function editExternal17(p,next,message){
 const prior=p.external17
 p.external17=next
 if(!save()){if(prior)p.external17=prior;else delete p.external17;return}
 closeModal();render()
 if(typeof campusStore==='undefined')return toast(message)
 void campusStore.flush().then(()=>toast(message),()=>toast('서버 저장 실패 · 이 탭의 변경 사항을 다시 저장해 주세요.'))
}
document.addEventListener('submit',e=>{
 const form=e.target
 if(form.id!=='external-plan17')return
 e.preventDefault()
 const p=plan(),term=Number(form.elements.term.value)
 const x=ranked17(p,outsideRows17()).find(a=>a.id===form.dataset.ref)
 if(!x||p.id!==form.dataset.plan||!terms17(p).includes(term))return toast('공고 마감일과 배치 학기를 다시 확인해 주세요.')
 const rows=planned17(p)
 if(rows.some(r=>r.id===x.id))return toast('이미 이 계획에 추가된 활동이에요.')
 if(rows.length>=100)return toast('계획별 교외활동은 100개까지 담을 수 있어요.')
 const {id,name,org,url}=x
 editExternal17(p,[...rows,{id,name,org,url,term}],calendarLabel(term)+' 로드맵과 참여 중 목록, 개인시간표에 추가했어요.')
})
document.addEventListener('submit',e=>{
 const f=e.target
 if(!f.matches('#add17,[data-note17]'))return
 e.preventDefault()
 const records=outsideRows17()
 if(f.id==='add17'){
  const name=f.querySelector('input').value.trim()
  if(!name||records.some(x=>key17(x.name)===key17(name)))return toast('활동명을 확인해 주세요. 같은 활동은 한 번만 기록할 수 있어요.')
  if(records.filter(x=>!x.derived17).length>=50)return toast('개인 기록은 50개까지 저장할 수 있어요.')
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
 const p=plan(),id=b.dataset.ref,action=b.dataset.out17
 if(action==='more'){
  more17=!more17;refreshSection17()
  document.querySelector('.ext-more17')?.focus()
  return
 }
 if(action==='unplan'||action==='view'){
  const x=planned17(p).find(a=>a.id===id)
  if(!x)return
  if(action==='view'){
   year=yearOf(x.term);navigate('road')
   document.querySelector('[data-term20="'+x.term+'"]')?.click()
   return
  }
  if(confirm('로드맵에서 빼면 자동 표시된 참여 기록과 미정 일정도 사라져요. 직접 저장한 일정과 완료 기록은 유지돼요. 뺄까요?'))editExternal17(p,planned17(p).filter(a=>a.id!==id),'로드맵에서 뺐어요.')
  return
 }
 if(action==='use'||action==='plan'){
  const x=ranked17(p,records).find(a=>a.id===id)
  if(!x){refreshSection17();return toast('마감일이나 지원 조건을 다시 확인해 주세요.')}
  if(action==='use'){
   const input=$('add17').querySelector('input')
   input.value=x.name.slice(0,input.maxLength);input.focus();input.select();return
  }
  const terms=terms17(p)
  if(!terms.length)return toast('계획에 추가할 수 있는 학기가 없어요.')
  showModal('교외활동을 로드맵에 추가',`<form id="external-plan17" data-plan="${esc(p.id)}" data-ref="${esc(id)}">
   <h3>${esc(x.name)}</h3><p>${esc(p.name)}</p><label>배치 학기<select name="term">${terms.map(t=>'<option value="'+t+'">'+esc(calendarLabel(t))+'</option>').join('')}</select></label>
   <p>참여 중 목록과 개인시간표에도 추가돼요. 시간표에서 활동 날짜와 시간을 지정할 수 있어요. 실제 신청은 공고 원문에서 진행하세요.</p><button class="btn primary" type="submit">로드맵에 추가</button></form>`)
  return
 }
 if(!records[i])return
 if(b.dataset.out17==='remove'){
  if(!confirm(records[i].link17?'개인 기록과 메모를 삭제할까요? 로드맵에 남아 있어 참여 중 목록에 다시 표시돼요.':'이 활동과 작성한 메모를 삭제할까요?'))return
  records.splice(i,1)
  return update17(records)
 }
 records[i]={...records[i],done:!records[i].done}
 update17(records,records[i].done?i:-1)
})

