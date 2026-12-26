(()=>{
let selected=null,category='전체',limit=8,lastPlan
const groups=['전체','전공필수','전공기초','제1트랙','제2트랙','교양필수','선필교','일반선택·교양','진로','비교과']
const sem=t=>calendarLabel(t).split('년 ')[1]
function slots13(p){
 return ALL_TERMS.filter(t=>visibleTerm13(t,state.profile.current,planBlocked(p,t),state.unverifiedGap))
}
function list12(p,model,t,group=category){
 const d=model.detail12.after,rule=rules12(),job=job35(p),used=new Set()
 const key=k=>enrollmentKey13(record12(k)||{code:k})
 for(const k of [...model.m.codes,...model.m.audit.current.keys(),...model.m.audit.held.keys(),...p.entries.map(x=>x.code),...model.m.audit.pending.map(x=>x.code)])used.add(key(k))
 const result=[]
 if(group!=='비교과')for(const c of C){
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
  if(group!=='전체'&&!tags.has(group))continue
  if(c.pre.length){score+=15;reasons.push('선수과목 연계')}
  result.push({c,score,reasons,tags,kinds})
 }
 if(group==='비교과'||group==='전체')for(const x of PROGRAMS){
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
 const select='<label class="grad-month">졸업 예정 시기 <select id="graduationMonth"><option value="">미정</option>'+months.map(t=>'<option value="'+t+'" '+(model.p.graduationMonth===t?'selected':'')+'>'+t.slice(0,4)+'년 '+Number(t.slice(5))+'월</option>').join('')+'</select></label>'
 const cards=model.graduation.map((g,i)=>{
  const checks=g.checks.map(q=>{
   const tone=['이수 확인','교과 이수 확인'].includes(q.status)?'met':
    q.status==='이수 기록 없음'?'missing':/확인|문의|제출/.test(q.status)?'verify':'info'
   return '<li><div><b>'+esc(q.label)+'</b><span class="review-state51 '+tone+'">'+esc(q.status)+'</span></div>'+
    (q.detail?'<small>'+esc(q.detail)+'</small>':'')+'</li>'
  }).join('')
  const links=g.links.map(([label,url])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>')
  const summary=g.summary&&!g.checks.some(q=>q.detail===g.summary)?'<p>'+esc(g.summary)+'</p>':''
  const portal=g.links.findIndex(([label])=>label==='종합정보시스템')
  const system=portal<0?'':links.splice(portal,1)[0]
  const sources=links.length?'<div class="review-refs51">'+links.join('')+'</div>':''
  const full=(checks&&summary)||sources?'<details><summary>심사 기준'+(sources?' 및 관련 자료':'')+'</summary>'+(checks?summary:'')+sources+'</details>':''
  return '<article id="review-track'+(i+1)+'" tabindex="-1"><h3><span>제'+(i+1)+'트랙</span> '+esc(g.track)+'</h3>'+
   (checks?'<ul>'+checks+'</ul>':summary)+'<footer>'+full+system+'</footer></article>'
 }).join('')
 return panel('트랙별 졸업심사','<div class="grad-review"><p>교과목은 실제 이수 기록으로 확인해요. 수상 실적과 서류 제출, 최종 승인은 소속 학부에서 확인하세요.</p><div class="grad-tracks">'+cards+'</div></div>',select)
}
document.addEventListener('change',e=>{
 if(e.target.id!=='graduationMonth'||page!=='grad')return
 const value=e.target.value
 if(value&&!/^20\d\d-(02|08)$/.test(value))return
 plan().graduationMonth=value
 save();render();$('graduationMonth')?.focus({preventScroll:true})
})
// Render one summary per requirement using the same totals and thresholds as adjust12.
function summary18(model){
 const missing=model.m.confirmed121?.missing||[]
 const groups=model.rows.map(r=>{
  const index=['track1','track2'].indexOf(r.id)
  const checks=model.detail12.checks.filter(([name])=>index>=0?
   name.startsWith('제'+(index+1)+'트랙')||name==='공통 전공기초':
   r.id==='general'&&!/^(제|공통)/.test(name))
  const known=r.actualRatio!=null&&r.projectedRatio!=null&&r.short!=null
  const reasons=[],details=[]
  for(const [name,a,b,n] of checks){
   const label=name.replace(/^제[12]트랙 /,'')
   const unit=name.includes('영역')?'영역':'학점'
   if(known&&b<n){
    const gap=n-b
    reasons.push(label==='전공필수'&&gap<=r.short?'전필 '+gap+'학점 포함':label+' '+gap+unit+' 부족')
   }
   const axis=label==='교양필수'?0:label==='선택필수교양'?1:null
   details.push('<li'+(axis===null?'':' data-grad-check="'+axis+'" tabindex="-1"')+'><span>'+esc(label)+'</span><b>'+a+' → '+b+' / '+n+unit+'</b></li>')
  }
  if(r.id==='general'&&missing.length){
   if(!reasons.some(x=>x.startsWith('교양필수')))reasons.push('교양필수 '+missing.length+'과목 이수 확인')
   details.push('<li>확인할 과목 · '+esc(missing.join(', '))+'</li>')
  }
  if(known&&r.required?.length>r.expectedRequired)reasons.push('지정 과목 '+(r.required.length-r.expectedRequired)+'개 부족')
  const tag=!known?r.status:r.short>0?fmtNum(r.short)+r.unit+' 부족':
   reasons.length?'세부 요건 확인':r.status
  const tone=!known?'':r.short>0||reasons.length?'orange':r.status==='취득 충족'?'green':'blue'
  const meter=known?`<div class="dual-progress" title="취득 ${percentText(r.actualRatio)} · 계획 포함 ${percentText(r.projectedRatio)}" role="img" aria-label="취득 ${percentText(r.actualRatio)}, 계획 포함 ${percentText(r.projectedRatio)}"><i class="projection" style="width:${r.projectedRatio}%"></i><i class="confirmed" style="width:${r.actualRatio}%"></i></div>`:''
  const summary=reasons.length>2?reasons[0]+' 외 '+(reasons.length-1)+'건':reasons.join(' · ')
  const jump=index>=0&&model.graduation[index]?'<button type="button" class="review-jump51" data-grad-review aria-controls="review-track'+(index+1)+'">제'+(index+1)+'트랙 졸업심사 보기 ↓</button>':''
  const sub=details.length?`<details><summary>${esc(summary||'세부 이수 기준')}</summary>
   <ul>${details.join('')}</ul><small>취득 → 계획 포함 / 기준${index>=0?' · 전공기초와 전공필수는 트랙 합계에 포함돼요.':''}</small>${jump}</details>`:jump
  return `<section id="requirement-${r.id}" tabindex="-1"><div class="line18"><b>${esc(r.label)}</b>
   <span class="amount51">${fmtNum(r.earned)} → <strong>${fmtNum(r.expected)}</strong> / ${r.target==null?'—':fmtNum(r.target)}${r.unit}</span>
   <div>${meter}</div><span class="tag ${tone}">${esc(tag)}</span></div>${sub}</section>`
 }).join('')
 return '<div class="grad18"><small>취득 → 계획 포함 / 졸업 기준</small>'+groups+'</div>'
}
function warnings18(issues){
 const groups=new Map()
 for(const q of issues){
  const key=q.type==='unverified12'&&q.text.includes('개설 미확정')?q.term:null
  if(key===null){groups.set(q,[q]);continue}
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(q)
 }
 const action=q=>q.type==='past'?go('결과 입력','confirm','sm'):q.id?btn('상세','detail','sm','data-id="'+esc(String(q.id))+'"'):go('경로 재설계','recover','sm')
 return [...groups].map(([key,rows])=>{
  const grouped=typeof key==='number'&&rows.length>1
  const items=rows.map(q=>'<div class="issue18"><span>'+esc(grouped?q.text.split(': 개설 미확정')[0]:calendarLabel(q.term)+' · '+q.text)+'</span>'+action(q)+'</div>').join('')
  return grouped?'<details><summary>'+calendarLabel(key)+' · '+rows.length+'건 개설 미확정 · 예상 학점 제외</summary>'+items+'</details>':items
 }).join('')
}
// Use the same six axes, SVG and percentage rounding on both planning screens.
function plot20(el){
 const svg=el.querySelector('svg')
 svg.setAttribute('aria-hidden','true')
 svg.querySelectorAll('text').forEach(n=>n.remove())
 return svg.outerHTML
}
function ratio20(row,key){
 if(row.unknown||!(row.target>0)||!Number.isFinite(row[key]))return '—'
 return (row[key]>=row.target?100:Math.min(99.9,Math.round(1000*row[key]/row.target)/10))+'%'
}
function chart51(rows,svg){
 const axes=[['교양필수','general'],['선필교','general'],['제1트랙','track1'],['제2트랙','track2'],['일선·일교','elective'],['비교과','points']]
 const controls=axes.map(([label,id],i)=>{
  const row=rows[i],actual=ratio20(row,'earned'),expected=ratio20(row,'expected')
  return `<button type="button" data-grad-axis="${i}" aria-pressed="false" aria-controls="requirement-${id}" aria-label="${label} 취득 ${actual}, 계획 포함 ${expected} 상세 보기">${label}<b>${expected}</b></button>`
 }).join('')
 const free=rows[4]
 const amount=free.unknown?'이력 확인 필요':fmtNum(free.earned)+' → '+fmtNum(free.expected)+(free.target?' / '+fmtNum(free.target):'')+'학점'
 const goal=free.personal?'개인 목표':free.target?'참고 목표':'목표 미설정'
 const rule=free.personal?'직접 설정한 목표예요.':free.formula?'졸업 총학점에서 교양과 두 트랙의 최소학점을 뺀 값이에요. ('+esc(free.formula)+')':'개인 목표를 설정하면 달성률을 볼 수 있어요.'
 return `<section class="card work-panel grad-chart51"><div class="panel-head"><h2>HSU HEXA</h2>
  <div class="grad-legend51"><span>취득</span><span>계획 포함</span></div></div>
  <div class="grad-plot51"><div class="radar11 grad-radar51">${svg}${controls}</div>
  <div class="grad-help51">계획 포함 달성률이에요. 항목을 눌러 세부 기준을 확인하세요.</div></div>
  <details id="requirement-elective" class="elective51"><summary><b>일선·일교</b><span>${goal}</span><strong>${amount}</strong></summary>
  <p>${rule} 일교는 교양학점에도 포함될 수 있어요. 이 목표는 졸업 판정에 사용하지 않아요.</p></details></section>`
}
function selectGrad51(button){
 const layout=button.closest('.grad-layout51')
 const target=document.getElementById(button.getAttribute('aria-controls'))
 if(!target||!layout)return
 const index=button.dataset.gradAxis
 for(const control of layout.querySelectorAll('[data-grad-axis]'))control.setAttribute('aria-pressed',String(control===button))
 layout.querySelectorAll('.is-active51').forEach(node=>node.classList.remove('is-active51'))
 target.classList.add('is-active51')
 const more=target.matches('details')?target:target.querySelector('details')
 if(more)more.open=true
 const line=target.querySelector('[data-grad-check="'+index+'"]')
 line?.classList.add('is-active51')
 const spot=line||more?.querySelector('summary')||target
 spot.focus({preventScroll:true})
 // Keep the expanded details and the review link visible, including in the stacked layout.
 const fits=target.getBoundingClientRect().height+105<=window.innerHeight
 const region=fits?target:spot
 region.scrollIntoView({block:fits?'nearest':'start',inline:'nearest'})
}
document.addEventListener('click',event=>{
 if(page!=='grad')return
 const axis=event.target.closest('[data-grad-axis]')
 if(axis)return selectGrad51(axis)
 const jump=event.target.closest('[data-grad-review]')
 if(!jump)return
 const review=document.getElementById(jump.getAttribute('aria-controls'))
 if(review){review.focus({preventScroll:true});review.scrollIntoView({block:'start'})}
})
const originalGrad18=workspaceViews.grad
workspaceViews.grad=()=>{
 const d=part(originalGrad18()),m=requirementModel(),review=graduationPanel(m)
 const wrap=d.querySelector('.requirements-table')
 if(!wrap||!m.basis){
  d.querySelector('.heading')?.insertAdjacentHTML('afterend',review)
  return d.innerHTML
 }
 const parent=wrap.closest('.card')
 const {rows,markup}=roadmapChart20(m)
 const layout=document.createElement('div')
 layout.className='grad-layout51'
 layout.innerHTML=chart51(rows,plot20(part(markup)))
 wrap.outerHTML=summary18(m)
 parent.before(layout)
 layout.append(parent)
 const caption=d.querySelector('.analysis-caption')
 if(caption)caption.textContent='학점 달성률과 졸업심사 결과는 다를 수 있어요. 최종 졸업 여부는 학교에서 판정해요.'
 const warning=[...d.querySelectorAll('h2')].find(h=>h.textContent.trim()==='검증 확인 사항')?.closest('.card')
 if(warning){
  if(m.m.audit.issues.length)warning.innerHTML='<h2>확인할 계획</h2>'+warnings18(m.m.audit.issues)
  else warning.remove()
 }
 layout.insertAdjacentHTML('afterend',review)
 return d.innerHTML
}
// Keep selection out of the saved plan and the independent course finder.
const axes20=['교양필수','선필교','제1트랙','제2트랙','일반선택·교양','비교과']
let axis20=null,term20=null,owner20=null,both20=false
const pickStep27=3
let pickLimit27=pickStep27,pickContext27=''
function picks20(m,t,limit=pickLimit27){
 if(!m.basis||!slots13(m.p).includes(t))return []
 const out=[]
 for(const x of list12(m.p,m,t,axes20[axis20])){
  if(x.activity||!batchReason(x.c,m.p,t))out.push(x)
  if(out.length>=limit)break
 }
 return out
}
function editor20(m){
 const {rows,markup}=roadmapChart20(m)
 const gap=r=>r.unknown||!r.target||!Number.isFinite(r.expected)?null:Math.max(0,r.target-r.expected)
 if(axis20==null)axis20=[2,3,0,1,5,4].find(i=>gap(rows[i])>0)??2
 const r=rows[axis20],unit=axis20===5?'pt':'학점',left=gap(r)
 const el=part(markup)
 const controls=rows.map((x,i)=>{
  const pct=i===4&&!x.unknown&&!x.target&&Number.isFinite(x.expected)?x.expected+'학점':ratio20(x,'expected')
  const label=['교양필수','선필교','제1트랙','제2트랙','일선·일교','비교과'][i]
  return `<button type="button" data-axis20="${i}" aria-pressed="${i===axis20}" aria-label="${label} 계획 포함 ${pct} 추천 보기">${label}<b>${pct}</b></button>`
 }).join('')
 const title=axis20===2||axis20===3?axes20[axis20]+' · '+m.p.tracks[axis20-2]:axes20[axis20]
 const freeWithoutGoal=axis20===4&&!r.unknown&&!r.target&&Number.isFinite(r.expected)
 const status=freeWithoutGoal?'개인 목표 미설정':left===null?'기준 확인 필요':left?axis20===4?'목표까지 '+left+unit:left+unit+' 부족':'목표량 도달'
 const summary=r.unknown||!Number.isFinite(r.earned)||!Number.isFinite(r.expected)?'이수 기록을 먼저 확인해 주세요.':'취득 '+r.earned+unit+' → 계획 포함 '+r.expected+unit+(r.target?' / '+r.target+unit:'')
 const chart=`<div class="panel-head"><h2>HSU HEXA</h2><span class="key11">━ 취득　┄ 계획 포함</span></div>
 <div class="radar11 map20">${plot20(el)}${controls}</div><p class="caption20">계획 포함 기준이에요. ${rows[4].target&&!rows[4].personal?'일선·일교는 참고 목표 기준이에요. ':''}영역을 눌러 추천을 확인하세요.</p>
 <div class="focus20"><b>${esc(title)}</b><strong>${status}</strong><small>${summary}${axis20===4&&r.target?(r.personal?' · 개인 목표':' · 참고 목표'):''}</small></div>
 ${el.querySelector('details')?.outerHTML||''}`
 const context=JSON.stringify([m.p.id,m.p.tracks,term20,axis20])
 if(context!==pickContext27){pickContext27=context;pickLimit27=pickStep27}
 const heading='<strong>'+esc(title)+' 추천</strong> · '+calendarLabel(term20)
 const candidates=picks20(m,term20,pickLimit27+1)
 const options=candidates.slice(0,pickLimit27),hasMore=candidates.length>pickLimit27
 const expanded=options.length>pickStep27
 let empty='조건에 맞는 추가 과목이 없어요. 다른 영역을 선택해 보세요.'
 if(!m.basis)empty='입학 연도와 트랙 기준을 확인해 주세요.'
 else if(!slots13(m.p).includes(term20))empty='현재 계획을 추가할 수 없는 학기예요.'
 else if(axis20===5)empty='이 학기에 신청할 수 있는 비교과 활동이 없어요.'
 else if(!options.length&&!C.some(c=>offering13(record12(c.id),year12(term20),term12(term20))))empty='이 학기의 개설 정보가 아직 없어요. 이전 과목은 추천에서 제외했어요.'
 const suggestions=options.map(({c,activity,reasons})=>`<div class="pick20"><div><b>${esc(c.name)}</b><small>${activity?(activity.points??'—')+'pt':c.cr+'학점'} · ${esc(reasons[0]||title+' 관련')}</small></div>
 <button type="button" class="btn sm" data-pick20="${esc(c.id)}" aria-label="${esc(c.name)} ${calendarLabel(term20)}에 담기">＋ 담기</button></div>`).join('')
 return {chart,suggestions:`<div class="ideas20">${heading}${suggestions||'<p>'+empty+'</p>'}
  ${hasMore||expanded?`<div class="pick-actions">${hasMore?'<button type="button" class="btn sm more-picks27" data-more-picks27 aria-label="추천 과목 또는 활동 더 보기">＋ 더보기</button>':''}
  ${expanded?'<button type="button" class="btn sm" data-collapse-picks>닫기</button>':''}</div>`:''}
  ${axis20===5?'<small>계획에 담아도 실제 신청은 별도로 해야 해요.</small>':''}</div>`}
}
// Preserve explicit semester links from the overview and current-term shortcut.
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-action]')?.dataset
 if(action?.action!=='openyear'&&action?.action!=='roadcurrent')return
 if(owner20!==plan()){axis20=null;pickContext27=''}
 owner20=plan()
 term20=Number(action.action==='roadcurrent'?state.profile.current:action.term)
 both20=false
},true)
const baseRoad20=workspaceViews.road
workspaceViews.road=()=>{
 const d=part(baseRoad20()),board=d.querySelector('.road31-board')
 if(!state.setupDone||!board)return d.innerHTML
 // Keep the existing add action with its own semester, before the course groups.
 for(const semester of board.querySelectorAll('.road-semester[data-editable="true"]')){
  const summary=semester.querySelector(':scope > .road-sem-summary'),add=semester.querySelector(':scope > .road-add-bottom')
  if(summary&&add)summary.after(add)
 }
 const p=plan(),terms=[...board.querySelectorAll('.road-semester')].map(el=>Number(el.dataset.term))
 if(!terms.length)return d.innerHTML
 if(owner20!==p){owner20=p;term20=axis20=null;both20=false;pickContext27=''}
 if(!terms.includes(term20))term20=terms.find(t=>slots13(p).includes(t))??terms[0]
 const tabs=terms.map(t=>`<button data-term20="${t}" aria-pressed="${t===term20}">${calendarLabel(t).replace(/^.*년 /,'')}${planBlocked(p,t)?' · 휴학':''}</button>`).join('')
 const {chart,suggestions}=editor20(requirementModel())
 const wrapper=document.createElement('div')
 wrapper.className='layout20'+(both20?' both20':'')
 wrapper.innerHTML=`<div class="left28"><aside class="card chart20">${chart}</aside>${suggestions}</div><div class="right20"><div class="terms20">${tabs}<button data-both20 aria-pressed="${both20}">학기 비교</button></div></div>`
 board.before(wrapper)
 if(!both20)board.querySelectorAll('.road-semester').forEach(el=>{if(Number(el.dataset.term)!==term20)el.remove()})
 wrapper.querySelector('.right20').append(board)
 return d.innerHTML
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-axis20],[data-term20],[data-both20],[data-pick20],[data-more-picks27],[data-collapse-picks]')
 if(!b||page!=='road')return
 const k=b.dataset
 if(k.pick20){
  const p=plan(),before=clone(p.entries)
  if(!picks20(requirementModel(),term20).some(x=>x.c.id===k.pick20))return toast('학기와 개설 정보를 다시 확인해 주세요.')
  if(!addCode(k.pick20,term20))return
  rememberRoadEdit(p,before)
 }else if(k.collapsePicks!=null){
  pickLimit27=pickStep27
  render()
  document.querySelector('[data-more-picks27]')?.focus()
  return
 }else if(k.morePicks27!=null){
  const before=pickLimit27
  pickLimit27+=pickStep27
  render()
  const next=document.querySelector('[data-more-picks27]')||document.querySelectorAll('[data-pick20]')[before]
  next?.focus({preventScroll:true})
  return
 }else if(k.axis20!=null)axis20=Number(k.axis20)
 else if(k.term20!=null){term20=Number(k.term20);both20=false}
 else both20=!both20
 render()
 const selector=k.both20!=null?'[data-both20]':k.term20!=null?'[data-term20][aria-pressed=true]':'[data-axis20][aria-pressed=true]'
 document.querySelector(selector)?.focus({preventScroll:true})
})
})()
