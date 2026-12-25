(()=>{
let selected=null,category='전체',limit=8,lastPlan
const groups=['전체','전공필수','전공기초','제1트랙','제2트랙','교양필수','선필교','일반선택·교양','진로','비교과']
const sem=t=>calendarLabel(t).split('년 ')[1]
function slots13(p){
 return ALL_TERMS.filter(t=>visibleTerm13(t,state.profile.current,planBlocked(p,t),state.unverifiedGap))
}
function list12(p,model,t){
 const d=model.detail12.after,rule=rules12(),job=job35(p),used=new Set()
 const key=k=>enrollmentKey13(record12(k)||{code:k})
 for(const k of [...model.m.codes,...model.m.audit.current.keys(),...model.m.audit.held.keys(),...p.entries.map(x=>x.code),...model.m.audit.pending.map(x=>x.code)])used.add(key(k))
 const result=[]
 if(category!=='비교과')for(const c of C){
  const data=record12(c.id)
  if(!c.cr||used.has(key(c.id))||c.pre.some(k=>!model.m.codes.includes(k)))continue
  const offering=offering13(data,year12(t),term12(t))
  if(!offering||availability12(c.id,t))continue
  const {parts}=offering
  const tracks=p.tracks.filter(n=>parts.length?parts.some(a=>a.track===n&&['전선','전필','전기'].includes(a.category)):c.tracks.includes(n))
  const base=parts.find(a=>['교필','선필교','일교','일선','교양','일반교양','일반선택'].includes(a.category))?.category??(!parts.length?c.base:null)
  const general={'교필':'교양필수','선필교':'선필교','일교':'일반선택·교양','일선':'일반선택·교양','교양':'일반선택·교양','일반교양':'일반선택·교양','일반선택':'일반선택·교양'}[base]
  if(!tracks.length&&!general)continue
  const kinds=new Set()
  const tags=new Set(),reasons=[]
  let score=0
  if(general){
   tags.add(general);kinds.add(base)
   if(base==='교필'&&d.basic<rule.minBasic){score+=70;reasons.push('교양필수 '+(rule.minBasic-d.basic)+'학점 남음')}
   if(base==='선필교'&&data?.area&&!d.areas.has(data.area)&&d.areas.size<rule.minAreas){score+=65;reasons.push(data.area+' 영역 보완')}
   if(base==='선필교'&&d.dist<rule.distribution){score+=40;reasons.push('선필교 학점 보완')}
  }
  for(const n of tracks){
   const i=p.tracks.indexOf(n),x=d.tracks[i],label='제'+(i+1)+'트랙'
   const kind=parts.find(a=>a.track===n)?.category||c.byTrack?.[n]||c.base
   tags.add(label);kinds.add(label+' '+kind)
   if(kind==='전필'||kind==='전기'){
    tags.add(kind==='전필'?'전공필수':'전공기초')
    const foundation=model.m.confirmed121?.sharedBasic?Math.max(...d.tracks.map(a=>a.foundation)):x.foundation
    const gap=kind==='전필'?rule.majorRequired-x.required:rule.majorBasic-foundation
    if(gap>0){score+=80;reasons.push(label+' '+kind+' '+gap+'학점 남음')}
   }
   if(model.rows.find(r=>r.track===n)?.short){score+=22;reasons.push(n+' 전공학점 보완')}
  }
  if(model.graduation?.some(g=>g.capstoneCode===c.id)){
   score+=85;reasons.push('트랙 졸업요건 · 캡스톤 수강')
  }
  if(tracks.length>1)reasons.push('한 트랙에만 인정')
  if(model.rows.some(r=>r.id==='total'&&r.short))reasons.push('졸업학점 보완')
  if(job?.job[2].test(c.name)){tags.add('진로');score+=30;reasons.push(job.job[0]+' 관련')}
  if(category!=='전체'&&!tags.has(category))continue
  if(c.pre.length){score+=15;reasons.push('선수과목 연계')}
  result.push({c,score,reasons,tags,kinds})
 }
 if(category==='비교과'||category==='전체')for(const x of PROGRAMS){
  if(!catalog[x.id]||used.has(key(x.id))||programTerm(x)!==t||!programCanPlan(x,p))continue
  result.push({c:catalog[x.id],activity:x,score:programRank(x,state.profile,Math.max(0,demoRules.points-model.m.points)).score,reasons:[programReason(x)],tags:['비교과'],kinds:['비교과']})
 }
 const unique=new Set()
 return result.sort((a,b)=>b.score-a.score||a.c.name.localeCompare(b.c.name,'ko')).filter(({c})=>{
  if(unique.has(key(c.id)))return false
  unique.add(key(c.id));return true
 })
}
function page12(){
 const p=plan(),title=heading('내게 맞는 과목 찾기','원하는 학기를 선택하면 남은 졸업요건과 진로에 맞춰 추천해요.',go('로드맵 편집','road'))
 if(!state.setupDone)return title+go('학생 정보 설정','settings')
 if(lastPlan!==p){lastPlan=p;selected=null;category='전체';limit=8}
 const ts=slots13(p)
 if(!ts.length)return title+panel('학기 선택','계획할 수 있는 학기가 없어요. 복학 일정과 이전 기록을 확인해 주세요.')
 if(!ts.includes(selected))selected=ts[0]
 if(filter32==='진로'&&focus32==='all'){category='진로';filter32='전체';focus32=''}
 const t=selected,y=year12(t),model=requirementModel()
 const years=[...new Set(ts.map(year12))],options=(a,id,label)=>a.map(v=>'<option value="'+v+'" '+(v===id?'selected':'')+'>'+label(v)+'</option>').join('')
 const choose='<div class="select12"><label>연도 <select id="year12">'+options(years,y,n=>n+'년')+'</select></label><label>학기 <select id="term12">'+options(ts.filter(v=>year12(v)===y),t,sem)+'</select></label></div>'
 const published=C.some(c=>offering13(record12(c.id),y,term12(t)))
 const note=published?'선택 학기에 개설이 확인된 과목만 보여드려요. 수강 전 분반과 시간표를 확인하세요.':'아직 선택한 학기의 교육과정이 공개되지 않았어요. 개설 과목이 확인되면 추천받을 수 있어요.'
 const filter=groups.map(k=>'<button class="btn sm" data-filter12="'+k+'" aria-pressed="'+(category===k)+'">'+k+'</button>').join('')
 const cards=[]
 if(model.basis)for(const r of list12(p,model,t)){
  if(cards.length>limit)break
  const {c,kinds,activity}=r
  if(!activity&&batchReason(c,p,t))continue
  const label=activity?'참여 계획 추가':'로드맵 추가'
  cards.push(`<article><div><small>${esc([...kinds].join(' · '))} · ${activity?(activity.points??'—')+'pt':c.cr+'학점'}</small><h3>${esc(c.name)}</h3><div>${esc([...new Set(r.reasons)].join(' · ')||'전체 졸업학점 보완')}</div>
  ${activity?'<small>신청 기간 중 · '+esc(activity.applyEnd)+' 마감</small>':(typeof campusStore==='undefined'?'':'<button type="button" class="btn sm" data-hxcourse="'+esc(c.id)+'" data-hxsemester="'+term12(t)+'">분반·학습 정보</button>')}</div>
  <button class="btn sm" data-add12="${esc(c.id)}" data-at12="${t}">${label}</button></article>`)
 }
 const empty=!published&&model.basis&&category!=='비교과'?'':model.basis?'이 조건에서 추가할 수 있는 과목이나 활동이 없어요. 학기나 분류를 바꿔 보세요.':'입학 연도와 트랙에 맞는 기준이 없어 추천을 보류했어요.'
 const body=`<div class="find12">${choose}<p role="status">${category==='비교과'?'해당 학기에 운영되고 현재 신청할 수 있는 활동만 표시해요.':note}</p><div class="tags12">${filter}</div>
 <details><summary>어떻게 추천하나요?</summary>이미 들었거나 계획한 과목을 제외하고, 미충족 전공기초·전공지정, 교양필수와 남은 영역, 진로 연관성을 우선해요. 선수과목과 학기 한도를 확인하며, 비교과는 해당 학기에 등록된 공고만 보여줘요.</details>
 ${cards.slice(0,limit).join('')||(empty?'<p>'+empty+'</p>':'')}${cards.length>limit?'<button class="btn" id="more12">더 보기</button>':''}</div>`
 return title+panel('졸업요건별 추천',body)
}
workspaceViews.missing=page12
document.addEventListener('change',e=>{
 const el=e.target
 if(!['year12','term12'].includes(el.id))return
 if(el.id==='year12'){
  const slots=slots13(plan()).filter(t=>year12(t)===+el.value)
  selected=slots.find(t=>term12(t)===term12(selected))??slots.find(Number.isInteger)??slots[0]
 }else selected=+el.value
 limit=8;render();$(el.id)?.focus({preventScroll:true})
})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-add12],[data-filter12],#more12')
 if(!b||page!=='missing')return
 if(b.dataset.add12){
  const code=b.dataset.add12,t=Number(b.dataset.at12)
  const p=plan()
  if(t!==selected||!slots13(p).includes(t)||!catalog[code])return
  const m=requirementModel()
  if(!m.basis||(!PROGRAM_BY_ID[code]&&batchReason(catalog[code],p,t))||!list12(p,m,t).some(r=>r.c.id===code)){
   render();return toast('개설 정보나 신청 조건이 바뀌었어요. 목록을 다시 확인하세요.')
  }
  addCode(code,t)
  return
 }
 if(b.id==='more12')limit+=8
 else{category=b.dataset.filter12;limit=8}
 render()
})
function graduationPanel(model){
 if(!model.graduation.length)return ''
 const first=Math.max(new Date().getFullYear(),Number(state.profile.entry)),last=first+10
 const months=[]
 for(let y=first;y<=last;y++)months.push(y+'-02',y+'-08')
 if(/^20\d\d-(02|08)$/.test(model.p.graduationMonth)&&!months.includes(model.p.graduationMonth))months.unshift(model.p.graduationMonth)
 const select='<label>졸업 예정 시기 <select id="graduationMonth"><option value="">미정</option>'+months.map(t=>'<option value="'+t+'" '+(model.p.graduationMonth===t?'selected':'')+'>'+t.slice(0,4)+'년 '+Number(t.slice(5))+'월</option>').join('')+'</select></label>'
 const cards=model.graduation.map((g,i)=>{
  const checks=g.checks.map(q=>'<li><div><b>'+esc(q.label)+'</b><span class="tag '+(q.status==='이수 확인'||q.status==='교과 이수 확인'?'green':'orange')+'">'+esc(q.status)+'</span></div>'+(q.detail?'<small>'+esc(q.detail)+'</small>':'')+'</li>').join('')
  const refs=g.links.map(([label,url])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>').join('')
  return '<article><h3>제'+(i+1)+'트랙 · '+esc(g.track)+'</h3><ul>'+checks+'</ul><p>'+esc(g.summary)+'</p><footer>'+refs+'</footer></article>'
 }).join('')
 return panel('트랙별 졸업심사',select+'<p class="note12">실제 이수 기록만 반영해요. 수강 계획이나 비교과 포인트로 수상·서류 제출·학부 승인을 판정하지 않아요.</p><div class="grad-tracks">'+cards+'</div>')
}
document.addEventListener('change',e=>{
 if(e.target.id!=='graduationMonth'||page!=='grad')return
 const value=e.target.value
 if(value&&!/^20\d\d-(02|08)$/.test(value))return
 plan().graduationMonth=value
 save();render();$('graduationMonth')?.focus({preventScroll:true})
})
for(const id of ['grad']){
 const old=workspaceViews[id]
 workspaceViews[id]=()=>{
  const d=part(old()),m=requirementModel()
  const review=graduationPanel(m)
  if(!m.basis){d.querySelector('.heading')?.insertAdjacentHTML('afterend',review);return d.innerHTML}
  const rows=m.detail12.checks.map(([name,a,b,n])=>[name,String(a),String(b),String(n),m.gap||m.m.pending?'확인 필요':a>=n?'충족':b>=n?'충족 예상':(n-b)+(name.includes('영역')?'영역':'학점')+' 부족'])
  const missing=m.m.confirmed121?.missing
  const courses=missing?'<p class="note12">교양필수 과목 · '+(missing.length?'미이수 또는 확인 필요 '+esc(missing.join(', ')):'모두 이수')+'</p>':''
  const section=panel('세부 이수 기준',courses+table(['구분','취득','계획 포함','기준','상태'],rows)+'<p class="note12">전공기초와 전공지정은 각 트랙 학점에 포함돼요. 공통 과목은 인정 트랙을 확인하세요. 예외는 학사 점검에서 확인하세요.</p>')
  d.querySelector('.heading')?.insertAdjacentHTML('afterend',section+review)
  return d.innerHTML
 }
}
})()
