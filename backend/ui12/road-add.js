// The editor binds its draft factory after loading. Opening a picker never changes
// the active draft, student profile or saved plan.
// Use the plan shown in this view, including unsaved track changes.
function hexaArea(code,p,activity=false){
 if(activity)return 'activity'
 const c=catalog[code]
 if(!c||!p?.tracks)return 'other'
 return roadGroup(c,p,new Map())
}
let courseDraft100,picker39=null
const pageSize39=30
function batchModal(t,scope='all'){
 const p=plan(),v=courseDraft100(p)
 const group=scope==='all'?'':p.tracks[scope==='track1'?0:1]||''
 const options=(items,value)=>items.map(([key,label])=>
  '<option value="'+esc(String(key))+'"'+(key===value?' selected':'')+'>'+esc(label)+'</option>').join('')
 const terms=v.engine.available.map(term=>[term,calendarLabel(term)])
 if(!terms.length)return toast('계획 가능한 학기가 없어요.')
 showModal('과목 일괄 추가',`<div class="batch39">
  <div class="batch-fields39">
   <div class="field"><label for="addtarget">배치 학기</label><select id="addtarget">${options(terms,t)}</select></div>
   <div class="field"><label for="addgroup100">과목 구분</label><select id="addgroup100">${options(courseGroups99(v),group)}</select></div>
   <div class="field"><label for="addsearch">과목 검색</label><input id="addsearch" type="search" autocomplete="off" placeholder="과목명 또는 학수번호 검색"></div>
  </div>
  <div id="selected100" aria-label="선택한 과목"></div>
  <div class="batch-hint39"><span id="batch-total39" role="status">목록을 불러오는 중…</span><span id="batch-term39"></span></div>
  <div id="addresults" class="batch-results" aria-label="검색 결과"></div>
  <div class="batch-footer"><div class="pager39"><button type="button" class="btn sm" data-page39="-1" aria-label="이전 목록" disabled>‹</button><span id="page39"></span><button type="button" class="btn sm" data-page39="1" aria-label="다음 목록" disabled>›</button></div><span id="batchcount" aria-live="polite"></span>${btn('선택 과목 추가','batchcommit','primary')}</div>
 </div>`)
 picker39={p,v,root:$('addresults'),page:0,term:null,version:0,selected:new Map()}
 $('addsearch').focus({preventScroll:true})
 addResults()
}
// Pick one catalog year for the whole list. A future plan can use this
// semester's last published list, but cannot count it as a confirmed offering.
function termCatalog39(t){
 const year=year12(t),term=term12(t)
 const years=new Set()
 for(const c of C){
  const r=record12(c.id)
  if(r?.kind==='COURSE'&&Number.isInteger(r.catalogYear)&&r.catalogYear<=year&&r.offeredTerms?.includes(term))
   years.add(r.catalogYear)
 }
 const catalogYear=years.size?Math.max(...years):null
 return {year,term,catalogYear}
}
function offered39(c,p,scope,calendar){
 const {year,term,catalogYear}=calendar,r=record12(c.id)
 if(!r)return typeof campusStore==='undefined'&&!!c.cr&&
  ((term==='SPRING'&&c.season===1)||(term==='FALL'&&c.season===2))
 if(!catalogYear||r.kind!=='COURSE'||r.catalogYear!==catalogYear||catalogYear>year)return false
 const offer=offering13(r,catalogYear,term)
 if(!offer)return false
 if(r.sectionUnits&&!r.sectionUnits.some(([y,s])=>y===catalogYear&&s===term))return false
 if(!c.tracks.length||!offer.parts.length)return true
 const tracks=scope==='all'?p.tracks:[p.tracks[scope==='track1'?0:1]]
 return offer.parts.some(a=>tracks.includes(a.track))
}
// Curriculum levels describe offerings. They do not encode section permissions.
function placement93(parts,tracks,year){
 const majors=parts.filter(a=>tracks.includes(a.track)&&['전기','전선','전필'].includes(a.category))
 const general=parts.filter(a=>['일교','일선','교양','일반교양','일반선택','교필','선필교'].includes(a.category))
 const pick=options=>options.find(a=>a.level===year)||options.find(a=>!a.level||a.level<year)||options[0]
 return {majors,hit:pick(majors),free:pick(general)}
}
function levelText93(level,year,code,t,registration){
 if(registration?.blocked)return '수강 제한 · '+registration.reason
 if(registration?.label)return (level&&!registration.band?level+'학년 편성 · ':'')+registration.label
 const band=sectionBand93(code,year12(t),term12(t))
 if(band)return band
 if(!level)return '편성 학년 확인 필요'
 const text=level+'학년 편성'
 return level===year?text:text+' · 배치 '+year+'학년 (수강 조건 확인)'
}
function courseGroups99(v){
 const core=rules12(v.engine.blank).core98
 return [['','전체'],
  ...v.engine.blank.tracks.filter(Boolean).map(k=>[k,k]),
  ...(core?[['core','핵심역량']]:[]),['교필','교필 · 교양필수'],['선필교','선필교 · 선택필수교양'],
  ['일교','일교 · 일반교양'],['일선','일선 · 일반선택']]
}
function inGroup99(r,group,core){
 if(!group||group==='all')return true
 if(r.track)return r.track===group
 const category=({일반교양:'일교',교양:'일교',일반선택:'일선'})[r.category]||r.category
 if(group==='core')return core?.includes(r.code)
 return category===group
}
// Filter once per draft/term, before search and pagination. Recheck on add.
function availableCourses99(v){
 const {engine,rows,s,term}=v
 if(!engine.available.includes(term))return []
 const used=engine.load(term,rows),remaining=termLimitHEXA(term)-used.credits
 if(remaining<=0||term%1&&used.count>=2)return []
 const q=engine.planOf(rows,s),before=audit(q)
 // Manual search also runs inside AI mode. Automatic placement keeps its own ranking.
 const locked=new Set((v.locked||[]).filter(x=>!['failed','cancelled'].includes(status(x))).map(x=>courseKey100(x.code)))
 return engine.choices(term,rows,s,false).filter(r=>r.cr<=remaining&&
  !locked.has(courseKey100(r.code))&&!batchReason(catalog[r.code],q,term,before))
}
function courseKey100(code){return record12(code)?.equivalenceGroup||code}
function courseResults100(v){
 const {category,engine}=v,key=v.query.trim().toLowerCase(),core=rules12(engine.blank).core98
 const track=category&&engine.blank.tracks.includes(category)
 const matches=[]
 for(const row of v.pool){
  const assignment=track&&row.assignments?.find(a=>a.track===category)
  const r=assignment?{...row,...assignment}:row
  if(!inGroup99(r,category,core))continue
  const focus=v.liberalFilter118
  if(focus){
   if(category==='선필교'&&focus.key&&r.area!==focus.key)continue
   if(category==='core'&&r.code!==focus.key)continue
   if(category==='교필'){
    const group=basicGroup118(record12(r.code)||r,state.profile.entry)
    if(!group||focus.key&&group!==focus.key)continue
   }
  }
  if([r.name,r.code,r.category,r.area].some(a=>a?.toLowerCase().includes(key)))matches.push(r)
 }
 return matches
}
function emptyCourses100(v){
 if(v.liberalFilter118&&!v.query.trim()&&v.pool.length)return '이 학기에 담을 수 있는 해당 과목이 없어요. 다른 학기를 확인하세요.'
 if(v.pool.length)return '일치하는 결과가 없어요. 검색어나 필터를 바꿔 보세요.'
 const used=v.engine.load(v.term,v.rows)
 return used.credits>=termLimitHEXA(v.term)||v.term%1&&used.count>=2?
  '이 학기의 수강 한도에 도달했어요.':'이 학년과 학기에 더 담을 수 있는 과목이 없어요.'
}
function courseSource100(v){
 const {term,year,catalogYear}=v.calendar(v.term)
 const name={SPRING:'1학기',SUMMER:'여름 계절학기',FALL:'2학기',WINTER:'겨울 계절학기'}[term]
 return termName(studyAt(v.engine.blank,v.term))+' · '+(catalogYear?
  catalogYear+'년 '+name+(catalogYear<year?' 참고 · 개설 미확정':' 개설 자료'):name+' 개설 자료 없음')
}
// Cache the eligible courses for one term. Search, paging and tentative
// selections reuse that pool. A change of term revalidates the selection.
function page39(x,term,query,category){
 const {v,selected}=x
 if(x.term!==term){
  v.term=x.term=term
  v.pool=availableCourses99(v)
  x.page=0
  const kept=[]
  for(const [code,r] of selected){
   const row=v.pool.find(a=>a.code===code)
   const part=row?.assignments?.find(a=>a.track===r.track)
   if(!row||(!part&&row.track!==r.track)){selected.delete(code);continue}
   const updated=part?{...row,...part}:row
   if(v.engine.reason(catalog[code],term,[...v.rows,...kept],v.s)){selected.delete(code);continue}
   kept.push(updated)
   selected.set(code,updated)
  }
 }
 if(v.query!==query||v.category!==category){v.query=query;v.category=category;x.page=0}
 const rows=[...v.rows,...selected.values()]
 const used=v.engine.load(term,rows)
 const remaining=termLimitHEXA(term)-used.credits
 const reserved=new Set([...selected.keys()].map(courseKey100))
 const limit=term%1&&used.count>=2||remaining<=0
 const match=limit?[]:courseResults100(v).filter(r=>r.cr<=remaining&&!reserved.has(courseKey100(r.code)))
 x.page=Math.min(x.page,Math.max(0,Math.ceil(match.length/pageSize39)-1))
 const start=x.page*pageSize39
 x.visible=match.slice(start,start+pageSize39)
 return {rows:x.visible,total:match.length,start,limit}
}
function batchCount(){
 const x=picker39,count=$('batchcount')
 if(!x||!count)return
 const chosen=[...x.selected.values()]
 count.textContent=chosen.length+'개 선택 · '+chosen.reduce((n,r)=>n+r.cr,0)+'학점'
 const button=document.querySelector('[data-action="batchcommit"]')
 if(button)button.disabled=!chosen.length||$('addtarget').disabled||x.root.inert
}
function batchCommit(){
 const x=picker39,p=plan(),t=Number($('addtarget').value)
 if(!x||x.p!==p||x.term!==t||!x.selected.size||x.root.inert||$('addtarget').disabled)return toast('선택 과목과 학기를 확인하세요.')
 // Validate the whole batch on a fresh copy before making a single undoable edit.
 const v=courseDraft100(p),q=clone(p),old=clone(p.entries),review=[]
 for(const row of x.selected.values()){
  const c=catalog[row.code]
  const reason=v.engine.reason(c,t,v.rows,v.s)||batchReason(c,q,t)
  if(reason)return toast(c.name+' · '+reason)
  const registration=v.engine.registrationFor?.(c,t,row.track)
  if(registration?.blocked)return toast(c.name+' · '+registration.reason)
  review.push({...row,registration})
  const entry=item(row.code,t)
  if(row.track)entry.assignedTrack=row.track
  q.entries.push(entry)
  v.rows.push({...row,id:entry.id})
 }
 if(review.some(x=>x.registration?.condition)&&!confirmRegistration102(review))return
 p.entries=q.entries
 year=yearOf(t)
 rememberRoadEdit(p,old)
 save(x.selected.size+'개 항목 추가 · 되돌리기 가능')
 closeModal()
 render()
}
const legacyAddResults31=addResults
addResults=function(){
 if(!$('batchcount'))return legacyAddResults31()
 const x=picker39
 if(!x||x.root!==$('addresults'))return
 const version=++x.version,t=Number($('addtarget').value),q=$('addsearch').value,group=$('addgroup100').value
 const scroll=x.term===t&&x.v.query===q&&x.v.category===group&&x.lastPage===x.page?x.root.scrollTop:0
 const current=()=>picker39===x&&x.version===version&&$('addresults')===x.root&&plan()===x.p
 x.root.setAttribute('aria-busy','true')
 x.root.inert=true
 $('batch-total39').textContent='목록을 불러오는 중…'
 $('batch-term39').textContent=''
 batchCount()
 requestAnimationFrame(()=>setTimeout(()=>{
  if(!current())return
  const {rows,total,start,limit}=page39(x,t,q,group)
  $('batch-term39').textContent=courseSource100(x.v)
  $('selected100').innerHTML=[...x.selected.values()].map(r=>
   `<button type="button" data-unpick100="${esc(r.code)}" aria-label="${esc(r.name)} 선택 취소">${esc(r.name)} ×</button>`).join('')
  const grade=yearOf(studyAt(x.v.engine.blank,t))
  const required=new Set(basisAvailable(x.p)?x.p.tracks.flatMap(k=>trackRules[k]?.required||[]):[])
  x.root.innerHTML=rows.map(r=>{
   const info=[r.code,r.track,r.category,r.area,r.cr+'학점',levelText93(r.level,grade,r.code,t,r.registration),required.has(r.code)?'필수요건':'']
   return `<label class="batch-row" data-hx-area="${hexaArea(r.code,x.p)}"><input type="checkbox" data-batch-code="${esc(r.code)}"><span><b>${esc(r.name)}</b><small>${esc(info.filter(Boolean).join(' · '))}</small></span></label>`
  }).join('')||'<p class="empty">'+(limit?'이 학기의 수강 한도에 도달했어요.':emptyCourses100(x.v))+'</p>'
  x.root.inert=false
  x.root.removeAttribute('aria-busy')
  x.root.scrollTop=scroll
  x.lastPage=x.page
  $('batch-total39').textContent=total?(start+1)+'–'+(start+rows.length)+' / '+total.toLocaleString('ko-KR')+'개':'0개'
  $('page39').textContent=(x.page+1)+' / '+Math.max(1,Math.ceil(total/pageSize39))
  document.querySelector('[data-page39="-1"]').disabled=!start
  document.querySelector('[data-page39="1"]').disabled=start+rows.length>=total
  batchCount()
 },0))
}
document.addEventListener('change',e=>{
 const x=picker39
 if(!x)return
 if(e.target.id==='addgroup100')return addResults()
 if(x.root.inert||!e.target.checked)return
 const row=x.visible?.find(r=>r.code===e.target.dataset?.batchCode)
 if(row){
  x.selected.set(row.code,row)
  addResults()
 }
})
document.addEventListener('click',e=>{
 const x=picker39
 if(!x||x.root.inert)return
 const b=e.target.closest('[data-page39],[data-unpick100]')
 if(!b||b.disabled)return
 if(b.dataset.unpick100)x.selected.delete(b.dataset.unpick100)
 else x.page+=Number(b.dataset.page39)
 addResults()
})
