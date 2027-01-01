// The semester grid and builder history use the same selected-plan credit labels.
function roadmapCredit129(p,m,code){
 const place=creditPlacement12(p,m,code)
 const outside=place.outside||m.outsideElectives?.some(x=>x.code===code)
 const kind=outside?'일선':place.kind||place.base
 return {owner:outside?null:place.owner,kind:({일반선택:'일선',일반교양:'일교',교양필수:'교필',선택필수교양:'선필교',전공필수:'전필',전공기초:'전기',전공선택:'전선'})[kind]||kind,credits:place.credits}
}
// Keep the read-only recommendation viewer independent of the student's editor.
function semesterGridView(readOnly){
 const original=workspaceViews.road
 let preview=null,previewModel
 let editor=false, hidePast=false, panelOpen=null
 const smallScreen=typeof window!=='undefined'&&window.matchMedia?.('(max-width: 960px)')
 const narrow=()=>!!smallScreen?.matches
 if(!readOnly&&smallScreen)smallScreen.addEventListener?.('change',()=>{
  panelOpen=null
  if(editor&&page==='road')render()
 })
 const panelVisible=()=>panelOpen??!narrow()
 const groups={track1:'제1트랙',track2:'제2트랙',shared:'공통 인정',general:'교양',other:'일반선택',activity:'비교과',external:'교외활동'}
 // Presentation only: never change the audit keys or credit calculation.
 const expanded=new Set()
 let visiblePlan
 let mobilePlanId, mobileTerm, mobileBoard
 const phone=()=>typeof window!=='undefined'&&window.matchMedia?.('(max-width: 767px)').matches
 const states129={
  done:['✓','이수 완료'],doing:['◐','수강 중'],planned:['◇','수강 계획'],
  failed:['!','미이수'],review:['?','확인 필요'],cancelled:['×','수강 취소']
 }
 function display129(key,actual){
  if(actual==='cancelled')return 'cancelled'
  return ['done','doing','planned','failed'].includes(key)?key:'review'
 }
 function legend129(seen){
  const keys=['done','doing','planned','failed',...['review','cancelled'].filter(k=>seen.has(k))]
  return '<div class="hxKey" role="group" aria-label="로드맵 이수 상태 범례">'+keys.map(k=>
   '<span class="hxKey-item" data-hx-legend="'+k+'"><i class="hxKey-mark" data-hx-state="'+k+'" aria-hidden="true">'+states129[k][0]+'</i>'+states129[k][1]+'</span>'
  ).join('')+'</div>'
 }
 function tile(e,m,seen,p){
  const c=catalog[e.code],key=roadAttemptState(e,m).key,display=display129(key,status(e))
  const action=e.historyOnly?(c.cr?'historycourse58':'nav:history'):'detail'
  const [symbol,label]=states129[display]
  let text=display==='review'?(key==='held'?'검증 보류':key==='pending'?'결과 확인 필요':label):label
  let unit=roadUnit(c),description='',mark=''
  // Use the selected plan's audit, including historical credits and track changes.
  // Held, failed and cancelled attempts must not borrow a successful retake's category.
  if(c.cr&&['done','doing','planned'].includes(display)){
   const place=roadmapCredit129(p,m,e.code)
   if(place.kind){
    text=place.kind
    description=' title="'+label+'" aria-description="'+label+'"'
   }
   if(Number.isFinite(place.credits)){
    unit=place.credits+'학점'
    if(place.credits>0)mark='<i class="hxCreditMark" aria-hidden="true">'+place.credits+'</i>'
   }
  }
  seen.add(display)
  const target=readOnly?'data-preview-item aria-haspopup="dialog"':'data-action="'+action+'"'
  const card='<button type="button" class="hxTile '+esc(key)+'" data-hx-state="'+display+'" '+target+' data-id="'+esc(e.id)+'" data-term="'+esc(e.term)+'" data-code="'+esc(e.code)+'"'+description+'>'+
   mark+'<strong>'+esc(c.name)+'</strong><small class="hxTile-status"><span aria-hidden="true">'+symbol+'</span> '+esc(text)+' · '+unit+'</small>'+
   (unconfirmedEntry109(m,e)?'<small>개설 미확정</small>':'')+'</button>'
  if(readOnly||!editor||!roadEditable(e,p)||state.unverifiedGap?.includes(Math.floor(e.term)))return card
  const id=esc(e.id),name=esc(c.name)
  return `<div class="hxEditable" draggable="true" data-drag="${id}">${card}
   <div class="hxTileActions">
    <button type="button" data-action="detail" data-id="${id}" aria-label="${name} 학기 이동">이동</button>
    <button type="button" data-action="delete" data-id="${id}" aria-label="${name} 계획에서 삭제">삭제</button>
   </div></div>`
 }
 function pile(c,k){
  const entries=c.cells[k]
  if(k==='external')return entries||'<span class="hxBlank">—</span>'
  if(!entries?.length){
   const scope=k==='track1'||k==='track2'?k:'all'
   if(!c.add||k==='activity'||k==='shared'||k==='other'||(scope!=='all'&&!visiblePlan.tracks[k==='track1'?0:1]))return '<span class="hxBlank">—</span>'
   return '<button class="hxAddSlot" data-action="roadbatch" data-scope="'+scope+'" data-term="'+c.t+'" aria-label="'+esc(calendarLabel(c.t)+' '+groups[k]+' 행에서 과목 추가')+'">＋ 과목 추가</button>'
  }
  const add=editor&&c.add&&['track1','track2','general'].includes(k)
   ?'<button class="hxInlineAdd" data-action="roadbatch" data-scope="'+(k==='general'?'all':k)+'" data-term="'+c.t+'" aria-label="'+esc(calendarLabel(c.t)+' '+groups[k]+' 과목 더 담기')+'">＋ 더 담기</button>':''
  if(entries.length<=2)return entries.join('')+add
  const id=k+'-'+c.t,more=entries.length-2,open=expanded.has(id)
  return entries.slice(0,2).join('')+'<div class="hxExtra" id="extra-'+id+'"'+(open?'':' hidden')+'>'+entries.slice(2).join('')+'</div>'+
   '<button type="button" class="hxMore" data-grid="more" aria-controls="extra-'+id+'" data-count="'+more+'" aria-expanded="'+open+'">'+(open?'접기':more+'개 더 보기')+'</button>'+add
 }
 function compactTerm165(p,t){
  if(planBlocked(p,t)||state.unverifiedGap?.includes(Math.floor(t)))return year12(t)+'-'+(Math.floor(t)%2?1:2)+(t%1?' 계절':'')
  return termName(studyAt(p,t))
   .replace(/^(\d+)학년 (\d)학기$/,'$1-$2')
   .replace(/^(\d+)학년 (여름|겨울) 계절학기$/,'$1 $2')
   .replace('학기 후 계절학기','학기 계절')
 }
 function mobilePanel165(c,p,subtitle){
  const keys=Object.keys(groups).filter(k=>k==='general'||k==='track1'&&p.tracks[0]||k==='track2'&&p.tracks[1]||c.cells[k]?.length)
  const earned=Number.isFinite(c.stats.earned)?c.stats.earned:0
  const projected=readOnly&&c.stats.future>0
  const pending=[['ongoing','수강 중'],['future','계획'],['held','보류']].filter(([key])=>c.stats[key]&&(!projected||key!=='future'))
   .map(([key,label])=>'<span>'+label+' <b>'+c.stats[key]+'학점</b></span>').join('')
  return '<div class="hxMobileSummary"><div><span class="hxMobileTermState">'+esc(c.tag)+'</span><h3>'+esc(c.name)+'</h3><p>'+esc(calendarLabel(c.t))+'</p></div>'+
   '<div class="hxMobileEarned"><span>'+(projected?'계획 학점':'총 취득 학점')+'</span><strong>'+(projected?c.stats.future:earned)+'<small>학점</small></strong></div>'+
   (pending?'<div class="hxMobilePending">'+pending+'</div>':'')+'</div>'+
   '<div class="hxMobileGroups">'+keys.map(k=>{
    const entries=c.cells[k],items=k==='external'?entries:(entries||[]).join('')
    const area=k==='external'?'activity':k
    return '<section class="hxMobileGroup" data-hx-area="'+area+'"><header><div><h3>'+groups[k]+'</h3>'+
     (subtitle[k]?'<small>'+esc(subtitle[k])+'</small>':'')+'</div>'+
     (Array.isArray(entries)&&entries.length?'<span>'+entries.length+'과목</span>':'')+'</header>'+
     '<div class="hxMobileCourses">'+(items||'<p class="hxMobileEmpty">등록된 과목이 없어요.</p>')+'</div></section>'
   }).join('')+'</div>'+(editor||readOnly?'':'<div class="hxMobileActions"><button type="button" data-action="openyear" data-term="'+c.t+'">학기 상세·편집</button>'+c.add+'</div>')+
   '<details class="hxMobileLegend"><summary>이수 상태 안내</summary>'+legend129(new Set(['review','cancelled']))+'</details>'
 }
 function mobileView165(p,allTerms,subtitle,makeColumn){
  if(!allTerms.length){mobileBoard=null;return ''}
  if(mobilePlanId!==p.id){mobilePlanId=p.id;mobileTerm=readOnly?preview.start:state.profile.current}
  if(editor)mobileTerm=semesterPanel20.term
  if(!allTerms.includes(mobileTerm))mobileTerm=allTerms.includes(state.profile.current)?state.profile.current:allTerms[0]
  mobileBoard={p,allTerms,subtitle,makeColumn}
  const id=t=>'hx-mobile-term-'+String(t).replace('.','-')
  const tabs=allTerms.map(t=>'<button type="button" role="tab" id="'+id(t)+'" data-mobile-term165="'+t+'" aria-selected="'+(t===mobileTerm)+'" aria-controls="hx-mobile-panel165" tabindex="'+(t===mobileTerm?'0':'-1')+'" aria-label="'+esc(termName(studyAt(p,t))+' · '+calendarLabel(t))+'">'+esc(compactTerm165(p,t))+'</button>').join('')
  const label=readOnly?'학기별 추천 계획':'학기별 이수 내역'
  return '<section class="hxMobileTerms" aria-label="'+label+'"><div class="hxMobileHeading"><h2>'+label+'</h2><button type="button" data-mobile-now165>이번 학기</button></div>'+
   '<div class="hxMobileTabs" role="tablist" aria-label="조회할 학기 선택">'+tabs+'</div>'+
   '<div id="hx-mobile-panel165" class="hxMobilePanel" role="tabpanel" aria-labelledby="'+id(mobileTerm)+'" tabindex="0">'+mobilePanel165(makeColumn(mobileTerm,new Set()),p,subtitle)+'</div></section>'
 }
 function selectMobile165(term,focus=true){
  if(!mobileBoard?.allTerms.includes(term))return
  if(editor){
   semesterPanel20.select(term)
   render()
   if(focus)document.querySelector('[data-mobile-term165][aria-selected=true]')?.focus({preventScroll:true})
   return
  }
  const panel=document.getElementById('hx-mobile-panel165')
  if(!panel)return
  mobileTerm=term
  const {p,subtitle,makeColumn}=mobileBoard
  panel.innerHTML=mobilePanel165(makeColumn(term,new Set()),p,subtitle)
  for(const tab of document.querySelectorAll('[data-mobile-term165]')){
   const selected=Number(tab.dataset.mobileTerm165)===term
   tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1
   if(selected){panel.setAttribute('aria-labelledby',tab.id);if(focus)tab.focus({preventScroll:true})}
  }
 }
 function editBar(terms,selected,controls){
  const options=terms.map(t=>`<option value="${t}"${t===selected.t?' selected':''}>${esc(calendarLabel(t))}${planBlocked(plan(),t)?' · 휴학':''}</option>`).join('')
  const compare=semesterPanel20.comparing
  return `<div class="hxEditBar">
   <label>편집 학기<select data-edit-term>${options}</select></label>
   ${selected.add||'<small>조회 전용</small>'}
   <div class="hxEditOptions">
    ${controls}
    <button type="button" data-both20 aria-pressed="${compare}" title="선택한 연도의 학기만 나란히 보기">${compare?'비교 종료':'학기 비교'}</button>
    <button type="button" data-grid="panel" aria-controls="hx-advice" aria-expanded="${panelVisible()}">육각맵·추천 ${panelVisible()?'접기':'열기'}</button>
   </div>
  </div>`
 }
 function advice(model){
  if(!panelVisible())return '<aside id="hx-advice" hidden></aside>'
  const {chart,suggestions}=semesterPanel20.render(model)
  return `<aside class="layout20 hxAdvice" id="hx-advice" aria-label="선택 학기 육각맵과 추천">
   <section class="card chart20">${chart}</section>${suggestions}</aside>`
 }
 function board(p,model,controls){
  const m=model.m
  if(visiblePlan!==p){expanded.clear();visiblePlan=p}
  const subtitle={track1:p.tracks[0],track2:p.tracks[1],general:'교필 · 선필교 · 일교',other:'일선 · 기타',shared:'두 트랙 공통',activity:'교내 활동',external:'교외 활동'}
  const now=state.profile.current, owners=trackOwners(p,m)
  const stats=new Map(semesterModel(p,m).map(x=>[x.term,x]))
  const occupied=new Set([now,...(preview?.terms||[]),...stats.keys(),...(state.unverifiedGap||[]),...(p.leave||[]),
   ...p.entries.map(x=>x.term),...state.history.map(x=>x.term),...(p.external17||[]).map(x=>x.term)])
  const allTerms=ALL_TERMS.filter(t=>(Number.isInteger(t)&&(t<=8||actualBlocked(t)))||occupied.has(t))
  const available=allTerms.filter(t=>!hidePast||t>=now)
  const years=[...new Set(available.map(year12))]
  if(editor)semesterPanel20.sync(p,available)
  const chosen=editor?semesterPanel20.term:null,compare=editor&&semesterPanel20.comparing
  const terms=compare?available.filter(t=>year12(t)===year12(chosen)):available
  const seen=new Set()
  const makeColumn=(t,states=seen)=>{
   const cells={external:readOnly?(p.external17||[]).filter(x=>x.term===t).map(x=>
    '<button type="button" class="hxTile planned" data-preview-outside="'+esc(x.id)+'" data-term="'+t+'" data-hx-state="planned" aria-haspopup="dialog"><strong>'+esc(x.name)+'</strong><small class="hxTile-status">◇ '+esc(x.org||'교외활동')+'</small></button>'
   ).join(''):workspaceViews.roadActivities17(p,t)}
   const allEntries=roadEntries(p,t)
   for(const e of allEntries){
    const c=catalog[e.code]
    if(!c)continue
    let k=roadGroup(c,p,owners)
    if(!Object.hasOwn(groups,k))k='other'
    ;(cells[k]??=[]).push(tile(e,m,states,p))
   }
   const r=stats.get(t)||{},blocked=planBlocked(p,t),gap=state.unverifiedGap?.includes(Math.floor(t))
   const tag=blocked?'휴학':gap?'확인 필요':t===now?'이번 학기':t<now?'지난 학기':'계획'
   const name=blocked||gap?calendarLabel(t):termName(studyAt(p,t))
   const select=editor?`data-term20="${t}" aria-pressed="${t===chosen}"`:'data-action="openyear"'
   const head=readOnly?
    '<div class="cmpTermHead"><strong>'+esc(name)+'</strong><span>'+tag+'</span>'+(name===calendarLabel(t)?'':'<small>'+esc(calendarLabel(t))+'</small>')+'</div>':
    `<button ${select} data-term="${t}"><strong>${esc(name)}</strong><span>${tag}</span><small>${name===calendarLabel(t)?'학기 상세 보기':esc(calendarLabel(t))}</small></button>`
   const credits=[['earned','취득'],['ongoing','수강'],['future','계획'],['held','보류']].filter(([k])=>r[k]).map(([k,l])=>l+' '+r[k]+'학점').join(' · ')
   const add=!readOnly&&t>=now&&!blocked&&!gap?`<button data-action="roadbatch" data-scope="all" data-term="${t}" aria-label="${esc(calendarLabel(t))} 과목 추가">＋ 과목 추가</button>`:''
   const column={t,cells,head,credits,add,stats:r,name,tag}
   if(!editor)return column
   const entries=allEntries.filter(e=>status(e)!=='cancelled')
   const done=entries.filter(e=>roadAttemptState(e,m).key==='done').length
   const count=entries.length?` · 완료 ${done}/${entries.length}`:''
   const load=(r.earned||0)+(r.ongoing||0)+(r.future||0)+(r.held||0)
   const summary=`<small class="hxLoad">${blocked?'휴학':gap?'이력 확인 필요':`${load} / ${termLimitHEXA(t)}학점${count}`}</small>`
   return {...column,credits:(credits||'—')+summary}
  }
  const columns=terms.map(t=>makeColumn(t))
  const row=(label,get,key='',el='td')=>`<tr class="${key}"><th scope="row">${label}</th>${columns.map(c=>`<${el} class="${c.t===now?'hxNow':''}${c.t===chosen?' hxChosen':''}" data-hx-term="${c.t}"${editor&&c.add?' data-hx-drop':''}${el==='th'?' data-term-year="'+year12(c.t)+'"':''}>${get(c)||''}</${el}>`).join('')}</tr>`
  const body=Object.keys(groups).filter(k=>k==='general'||k==='track1'&&p.tracks[0]||k==='track2'&&p.tracks[1]||columns.some(c=>c.cells[k]))
  const nav=years.map(y=>'<button type="button" data-jump-year="'+y+'" aria-pressed="'+(y===year12(now))+'">'+y+'년</button>').join('')
  const tools=`<div class="hxTools">${legend129(seen)}
   <div class="hxYearBar" role="group" aria-label="연도별 이동">${nav}</div>
   <div class="hxShift">${now>1?`<button data-grid="past" aria-pressed="${hidePast}">이전 학기 ${hidePast?'펼치기':'접기'}</button>`:''}
   <button data-grid="prev" aria-label="이전 열">‹</button><button data-grid="now">이번 학기</button><button data-grid="next" aria-label="다음 열">›</button></div></div>
   `
  const table=`<div class="hxScroll" tabindex="0" role="region" aria-label="학기별 진로로드맵"><table class="hxTable" style="--terms:${terms.length}">
   <thead>${row(readOnly?'학기':'학기 선택',c=>c.head,'','th').replace('scope="row"','scope="col"')}</thead>
   <tbody>${row('학기 학점',c=>c.credits||'—','hxCredits')}${body.map(k=>row(groups[k]+(subtitle[k]?'<small>'+esc(subtitle[k])+'</small>':''),c=>pile(c,k),k)).join('')}
   ${readOnly?'':row('계획 편집',c=>c.add)}</tbody></table></div>`
  if(!editor)return tools+table+mobileView165(p,allTerms,subtitle,makeColumn)
  const mobile=compare?'':mobileView165(p,available,subtitle,makeColumn)
  if(compare){mobileTerm=chosen;mobileBoard=null}
  const selected=columns.find(c=>c.t===chosen)
  return tools+editBar(available,selected,controls)+
   `<div class="hxEditBody${panelVisible()?' hasAdvice':''}${roadViewMode==='compact'?' hxBrief':''}">
    <div class="hxTermSheet${compare?' hxComparing':''}">${table}${mobile}</div>${advice(model)}
   </div>`
 }
 function center(){
  const box=document.querySelector(readOnly?'.cmpPreview .hxScroll':'.hxBoard:not(.cmpPreview) .hxScroll'),cell=box?.querySelector(editor?'thead .hxChosen':'thead .hxNow')
  if(!cell||!box.clientWidth)return
  const label=box.querySelector('th').offsetWidth
  const width=cell.getBoundingClientRect().width
  const count=Math.round((box.clientWidth-label)/width)
  const before=Math.max(0,Math.floor((count-1)/2))
  box.scrollLeft=cell.offsetLeft-label-before*width
 }
 function mountBoard(){
  const box=document.querySelector(readOnly?'.cmpPreview .hxScroll':'.hxBoard:not(.cmpPreview) .hxScroll')
  resize?.disconnect()
  if(!box)return
  const board=box.closest('.hxBoard'),buttons=[...board.querySelectorAll('[data-jump-year]')]
  const headers=[...box.querySelectorAll('thead th[data-term-year]')]
  const prev=board.querySelector('[data-grid="prev"]'),next=board.querySelector('[data-grid="next"]')
  let selected=null,lastWidth=-1,drag=null,suppress=false
  if(!headers.length)return
  const left=el=>el.offsetLeft-headers[0].offsetLeft
  function update(){
   if(!box.clientWidth||!box.isConnected)return
   const x=box.scrollLeft,max=box.scrollWidth-box.clientWidth
   prev.disabled=x<2
   next.disabled=x>=max-2
   const first=headers.find(h=>left(h)>=x-2)||headers.at(-1)
   const visible=h=>left(h)>=x-2&&left(h)+h.offsetWidth<=x+box.clientWidth-headers[0].offsetLeft+2
   if(selected&&!headers.some(h=>h.dataset.termYear===selected&&visible(h)))selected=null
   const year=selected||first.dataset.termYear
   if(readOnly){
    const anchor=headers.findLast(h=>left(h)<=x+1)||headers[0]
    preview.position={term:anchor.dataset.hxTerm,offset:(x-left(anchor))/Math.max(1,anchor.offsetWidth),selected}
   }
   for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.jumpYear===year))
   for(const h of headers)h.classList.toggle('hxSelectedYear',h.dataset.termYear===year)
  }
  function jump(year){
   if(editor){
    const t=[...board.querySelector('[data-edit-term]').options].find(o=>String(year12(Number(o.value)))===year)
    if(t){semesterPanel20.select(Number(t.value),semesterPanel20.comparing);render();document.querySelector('[data-jump-year="'+year+'"]')?.focus({preventScroll:true})}
    return
   }
   const target=headers.find(h=>h.dataset.termYear===year)
   if(!target)return
   selected=year
   box.scrollLeft=left(target)
   update()
  }
  const today=()=>{
   selected=box.querySelector(editor?'thead .hxChosen':'thead .hxNow')?.dataset.termYear
   center()
   update()
  }
  const step=dir=>{
   selected=null
   box.scrollLeft+=dir*headers[0].getBoundingClientRect().width
   update()
  }
  for(const b of buttons)b.onclick=()=>jump(b.dataset.jumpYear)
  prev.onclick=()=>step(-1)
  next.onclick=()=>step(1)
  board.querySelector('[data-grid="now"]').onclick=()=>{
   if(!editor)return today()
   semesterPanel20.select(state.profile.current);render()
   document.querySelector('[data-grid="now"]')?.focus({preventScroll:true})
  }
  box.addEventListener('scroll',update,{passive:true})
  box.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
   if(e.key==='Home'||e.key==='End'){e.preventDefault();jump((e.key==='Home'?buttons[0]:buttons.at(-1)).dataset.jumpYear)}
  })
  box.addEventListener('pointerdown',e=>{
   if(e.target.closest('[data-drag]'))return
   if(e.pointerType!=='mouse'||e.button!==0||e.clientY>=box.getBoundingClientRect().top+box.clientHeight)return
   suppress=false
   drag={px:e.clientX,x:box.scrollLeft}
  })
  box.addEventListener('pointermove',e=>{
   if(!drag||e.buttons!==1)return
   const dx=e.clientX-drag.px
   if(!suppress&&Math.abs(dx)<7)return
   if(!suppress){suppress=true;box.setPointerCapture(e.pointerId);box.classList.add('hxDragging')}
   e.preventDefault()
   box.scrollLeft=drag.x-dx
  })
  const finish=()=>{drag=null;box.classList.remove('hxDragging');setTimeout(()=>suppress=false,0)}
  for(const name of ['pointerup','pointercancel','lostpointercapture'])box.addEventListener(name,finish)
  box.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopImmediatePropagation()}},true)
  if(editor){
   // Reuse moveItem's actual-history, eligibility, load and undo checks.
   let moving=null
   box.addEventListener('dragstart',e=>{moving=e.target.closest('[data-drag]')?.dataset.drag})
   box.addEventListener('dragover',e=>{
    if(!moving)return
    const cell=e.target.closest('[data-hx-drop]')
    if(cell){e.preventDefault();cell.classList.add('hxDrop')}
   })
   box.addEventListener('dragleave',e=>e.target.closest('.hxDrop')?.classList.remove('hxDrop'))
   const endDrag=()=>{moving=null;box.querySelectorAll('.hxDrop').forEach(cell=>cell.classList.remove('hxDrop'))}
   box.addEventListener('dragend',endDrag)
   box.addEventListener('drop',e=>{
    const cell=e.target.closest('[data-hx-drop]')
    if(moving&&cell){e.preventDefault();moveItem(moving,Number(cell.dataset.hxTerm))}
    endDrag()
   })
  }
  function position(){
   if(!readOnly)return today()
   const saved=preview.position
   const anchor=headers.find(h=>h.dataset.hxTerm===(saved?.term??String(state.profile.current)))||headers[0]
   selected=saved?.selected||null
   box.scrollLeft=left(anchor)+(saved?.offset||0)*anchor.offsetWidth
   update()
  }
  position()
  if(typeof ResizeObserver==='function'){
   lastWidth=box.clientWidth
   resize=new ResizeObserver(()=>{
    if(!box.isConnected||!box.clientWidth||box.clientWidth===lastWidth)return
    lastWidth=box.clientWidth
    position()
   })
   resize.observe(box)
  }
 }
 let resize
 function decorate(title,p,model){
  const target=model.rows.find(x=>x.id==='total')?.target,actual=model.m.earned
  const actions=title.querySelector('.row')
  // Recommendations have their own sidebar entry.
  actions.querySelector('[data-action="nav:recommend"]')?.remove()
  title.classList.add('hxHero')
  title.querySelector('.muted').textContent='학기를 선택해 계획을 편집하거나 과목을 눌러 상세 정보를 확인하세요.'
  title.querySelector('h1').parentElement.append(actions)
  title.insertAdjacentHTML('beforeend',`<svg aria-hidden="true" viewBox="0 0 300 70"><path d="M1 62 Q90 60 150 35 T298 8" fill="none" stroke="#608af2" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/></svg>
   <div class="hxGoal"><small>진로 목표</small><strong>${esc(planGoal120(p)||'목표를 설정해 보세요')}</strong>
   <span>${p.tracks.filter(Boolean).map(esc).join(' · ')}</span>
   ${target>0&&Number.isFinite(actual)?`<div>졸업까지 ${Math.max(0,target-actual)}학점 <b>${actual} / ${target}</b></div><progress aria-label="취득 학점" value="${actual}" max="${target}"></progress>`:'졸업 기준 확인 필요'}</div>`)
 }
 function toolsHeader(fragment,p,model){
  const title=fragment.querySelector('.heading'),tabs=fragment.querySelector('.road-sections')
  if(!title||!tabs)return
  const content=document.createElement('section')
  content.className='hxSubHead'
  const caption=document.createElement('h2')
  caption.textContent=title.querySelector('.hexa-title130, h1')?.textContent||''
  const row=title.querySelector('.row')
  row.querySelector('[data-action="clone"]')?.remove()
  const copy=document.createElement('div')
  copy.append(caption,title.querySelector('.muted'))
  content.append(copy)
  if(row.children.length)content.append(row)
  const actions='<button class="btn" data-grid="edit-road">학기 편집</button>'+go('로드맵 만들기·수정','builder','sm')+btn('계획 복제','clone')+btn('저장','save','primary')+go('로드맵 출력','export','sm')
  const holder=document.createElement('div')
  holder.innerHTML=heading('나의 진로로드맵','',actions)
  const hero=holder.querySelector('.heading')
  decorate(hero,p,model)
  title.replaceWith(hero)
  const rate=executionModel(p,model.m).actualRatio
  tabs.insertAdjacentHTML('beforeend','<span>로드맵 실행률 '+(rate==null?'—':Number(rate.toFixed(1))+'%')+'</span>')
  tabs.after(content)
 }
 if(!readOnly){
 workspaceViews.road=()=>{
  const html=original(),d=document.createElement('div')
  d.innerHTML=html
  const root=d.querySelector('.road31'),title=d.querySelector('.heading'),context=root?.querySelector('.road-context')
  if(!root||!title||!context)return html
  const actions=title.querySelector('.row')
  actions.insertAdjacentHTML('afterbegin',`<button class="btn" data-grid="switch">${editor?'편집 완료':'학기 편집'}</button>`)
  const controls=root.querySelector('.road-controls')?.outerHTML||''
  const legend=root.querySelector('.road-legend31')?.outerHTML||''
  const p=plan(),model=requirementModel(p),m=model.m
  decorate(title,p,model)
  // Show the existing credit projection once, outside the folded plan controls.
  const totals=context.querySelector('.road-totals')
  const estimates=totals?.querySelector('.estimates110')?.outerHTML||''
  const note=totals?.querySelector('.estimate109')?.outerHTML||''
  totals?.querySelectorAll('.estimates110,.estimate109,:scope > span:nth-child(2)')?.forEach(el=>el.remove())
  const summary=`<div class="hxForecast"><div>예상 누적 <b>${m.expected}학점</b></div>${estimates}${note}</div>`
  const changes=root.querySelector('.road-changes')?.outerHTML||''
  root.innerHTML=`<details class="hxManage"><summary>계획 선택 및 관리 · ${esc(p.name||'내 계획')}</summary>${context.outerHTML}</details>`+summary+changes+board(p,model,controls)+(editor?legend:'')
  root.classList.add('hxBoard')
  root.classList.toggle('hxEditing',editor)
  if(editor)actions.querySelector('[data-grid="switch"]').setAttribute('aria-pressed','true')
  requestAnimationFrame(mountBoard)
  return d.innerHTML
 }
 workspaceViews.all=()=>workspaceViews.road()
 for(const id of ['saved','recover','versions','changes']){
  const old=workspaceViews[id]
  if(!old)continue
  workspaceViews[id]=()=>{
   const html=old()
   if(!state.setupDone)return html
   const fragment=document.createElement('div')
   fragment.innerHTML=html
   toolsHeader(fragment,plan(),requirementModel(plan()))
   return fragment.innerHTML
  }
 }
 document.addEventListener('change',e=>{
  if(!e.target.matches('[data-edit-term]'))return
  semesterPanel20.select(Number(e.target.value),semesterPanel20.comparing)
  render()
  document.querySelector('[data-edit-term]')?.focus({preventScroll:true})
 })
 }
 document.addEventListener('click',e=>{
  if(Boolean(e.target.closest('.cmpPreview'))!==readOnly)return
  const mobile=e.target.closest('[data-mobile-term165],[data-mobile-now165]')
  if(mobile){selectMobile165(mobile.hasAttribute('data-mobile-now165')?state.profile.current:Number(mobile.dataset.mobileTerm165));return}
  const b=e.target.closest('[data-grid],[data-action]')
  if(!b)return
  const {action,grid}=b.dataset
  if(action==='openyear'||action==='roadcurrent'){
   editor=true
   const t=action==='openyear'?Number(b.dataset.term):state.profile.current
   if(t<state.profile.current)hidePast=false
   semesterPanel20.select(t)
  }
  if(action==='nav:road'){editor=false;hidePast=false}
  if(editor&&action==='roadbatch'&&b.dataset.term)semesterPanel20.select(Number(b.dataset.term),semesterPanel20.comparing)
  if(!grid||['prev','next','now'].includes(grid))return
  if(grid==='edit-road'){editor=true;navigate('road');return}
  if(grid==='more'){
   const key=b.getAttribute('aria-controls'),extra=document.getElementById(key),open=extra.hidden
   if(open)expanded.add(key.slice(6));else expanded.delete(key.slice(6))
   extra.hidden=!open
   b.setAttribute('aria-expanded',String(open))
   b.textContent=open?'접기':b.dataset.count+'개 더 보기'
   return
  }
  if(grid==='switch'){
   editor=!editor
   if(editor){
    const selected=phone()&&mobilePlanId===plan().id?mobileTerm:visiblePlan===plan()?semesterPanel20.term:null
    if(phone())hidePast=false
    semesterPanel20.select(selected??state.profile.current)
   }
  }
  if(grid==='panel')panelOpen=b.getAttribute('aria-expanded')!=='true'
  if(readOnly){
   if(grid!=='past')return
   hidePast=!hidePast
   preview.position=null
   const root=b.closest('.cmpPreview')
   root.innerHTML=board(visiblePlan,previewModel,'')
   mountBoard()
   root.querySelector('[data-grid="past"]')?.focus({preventScroll:true})
   return
  }
  if(grid==='past')hidePast=!hidePast
  render()
  document.querySelector('[data-grid="'+grid+'"]')?.focus({preventScroll:true})
 },true)
 document.addEventListener('keydown',e=>{
  const tab=e.target.closest('[data-mobile-term165]')
  if(!tab||Boolean(tab.closest('.cmpPreview'))!==readOnly||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
  const keys=['ArrowLeft','ArrowRight','Home','End']
  if(!keys.includes(e.key))return
  const tabs=[...tab.parentElement.querySelectorAll('[data-mobile-term165]')],index=tabs.indexOf(tab)
  const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(index+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length
  e.preventDefault();selectMobile165(Number(tabs[next].dataset.mobileTerm165))
 })
 if(readOnly)return (p,model,context)=>{
  if(preview!==context){
   preview=context;mobilePlanId=null;hidePast=false;expanded.clear()
  }
  previewModel=model
  const html=board(p,model,'')
  requestAnimationFrame(mountBoard)
  return '<div class="hxBoard cmpPreview">'+html+'</div>'
 }
}
semesterGridView(false)
const recommendationGrid=semesterGridView(true)
