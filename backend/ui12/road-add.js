// Keep the picker responsive even with the entire multi-year catalog.
let picker39=null
const pageSize39=30
function batchModal(t,scope='all'){
 batchScope=scope
 batchSelected=new Set()
 const p=plan()
 const title=scope==='all'?'과목·활동 검색':esc(p.tracks[scope==='track1'?0:1])+' 과목 검색'
 showModal('과목·활동 일괄 추가',`<div class="batch39">
  <div class="batch-fields39"><div class="field"><label for="addtarget">배치 학기</label><select id="addtarget">${termOptions(t,p)}</select></div>
  <div class="field"><label for="addsearch">${title}</label><input id="addsearch" type="search" autocomplete="off" placeholder="과목명, 학수번호, 활동명"></div></div>
  <div class="batch-hint39"><span id="batch-total39" role="status">목록을 불러오는 중…</span><span id="batch-term39"></span></div>
  <div id="addresults" class="batch-results" aria-label="검색 결과"></div>
  <div class="batch-footer"><div class="pager39"><button type="button" class="btn sm" data-page39="-1" aria-label="이전 목록" disabled>‹</button><span id="page39"></span><button type="button" class="btn sm" data-page39="1" aria-label="다음 목록" disabled>›</button></div><span id="batchcount" aria-live="polite"></span>${btn('선택 과목 추가','batchcommit','primary')}</div>
 </div>`)
 picker39={p,root:$('addresults'),page:0,query:'',term:null,version:0,cache:new Map()}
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
function levelText93(level,year,code,t){
 const band=sectionBand93(code,year12(t),term12(t))
 if(band)return band
 if(!level)return '편성 학년 확인 필요'
 const text=level+'학년 편성'
 return level===year?text:text+' · 배치 '+year+'학년 (수강 조건 확인)'
}
function pickerLevel93(c,x){
 const {catalogYear,term}=x.calendar,r=record12(c.id)
 if(!r||!c.cr)return ''
 const parts=offering13(r,catalogYear,term)?.parts||[]
 const year=yearOf(studyAt(x.p,x.term))
 const tracks=batchScope==='all'?x.p.tracks:[x.p.tracks[batchScope==='track1'?0:1]]
 const {hit,free}=placement93(parts,tracks,year)
 return ' · '+levelText93((hit||free)?.level??r.level,year,c.id,x.term)
}
function ordered39(p,calendar){
 const required=new Set(basisAvailable(p)?p.tracks.flatMap(k=>trackRules[k]?.required||[]):[])
 const compare=new Intl.Collator('ko').compare
 return batchPool(p).filter(c=>offered39(c,p,batchScope,calendar)).map(c=>({c,required:required.has(c.id),text:[c.name,c.id,c.base].join(' ').toLowerCase()}))
  .sort((a,b)=>Number(b.required)-Number(a.required)||compare(a.c.name,b.c.name))
}
function page39(x,term,query){
 if(x.term!==term){
  x.calendar=termCatalog39(term)
  x.items=ordered39(x.p,x.calendar)
  x.available=new Set(x.items.map(r=>r.c.id))
  x.cache.clear()
  x.before=audit(x.p)
  x.term=term
  x.page=0
  for(const id of batchSelected)if(!x.available.has(id)||reason39(x,catalog[id]))batchSelected.delete(id)
 }
 if(x.query!==query){x.query=query;x.page=0}
 const match=x.items.filter(row=>row.text.includes(query))
 const start=x.page*pageSize39
 const rows=match.slice(start,start+pageSize39).map(row=>({...row,reason:reason39(x,row.c)}))
 rows.sort((a,b)=>Number(!!a.reason)-Number(!!b.reason))
 return {rows,total:match.length,start}
}
function reason39(x,c){
 if(!x.cache.has(c.id))x.cache.set(c.id,batchReason(c,x.p,x.term,x.before))
 return x.cache.get(c.id)
}
const legacyAddResults31=addResults
addResults=function(){
 if(!$('batchcount'))return legacyAddResults31()
 const x=picker39
 if(!x||x.root!==$('addresults'))return
 const version=++x.version,t=Number($('addtarget').value),q=$('addsearch').value.trim().toLowerCase()
 const current=()=>picker39===x&&x.version===version&&$('addresults')===x.root&&plan()===x.p
 x.root.setAttribute('aria-busy','true')
 x.root.inert=true
 $('batch-total39').textContent='목록을 불러오는 중…'
 $('batch-term39').textContent=''
 batchCount()
 // Let the dialog paint first. A newer search, term switch or close cancels the work.
 requestAnimationFrame(()=>setTimeout(()=>{
  if(!current())return
  const {rows,total,start}=page39(x,t,q)
  const {year,catalogYear,term}=x.calendar
  const name={SPRING:'1학기',SUMMER:'여름 계절학기',FALL:'2학기',WINTER:'겨울 계절학기'}[term]
  $('batch-term39').textContent=!catalogYear?name+' 개설 자료 없음':
   catalogYear<year?catalogYear+'년 '+name+' 참고 · 개설 미확정':year+'년 '+name+' 개설 과목'
  x.root.innerHTML=rows.map(({c,required,reason})=>`<label class="batch-row ${reason?'unavailable':''}"><input type="checkbox" data-batch-code="${esc(c.id)}" ${batchSelected.has(c.id)?'checked':''} ${reason?'disabled':''}><span><b>${esc(c.name)}</b><small>${esc(c.id)} · ${esc(classify(c,x.p))} · ${roadUnit(c)}${esc(pickerLevel93(c,x))}${required?' · 필수요건':''}</small>${reason?`<small>${esc(reason)}</small>`:''}</span></label>`).join('')||(q?'<p class="empty">이 학기에는 검색 결과가 없어요.</p>':'<p class="empty">해당 학기에 표시할 과목이 없어요.</p>')
  x.root.inert=false
  x.root.removeAttribute('aria-busy')
  x.root.scrollTop=0
  $('batch-total39').textContent=total?(start+1)+'–'+(start+rows.length)+' / '+total.toLocaleString('ko-KR')+'개':'0개'
  $('page39').textContent=(x.page+1)+' / '+Math.max(1,Math.ceil(total/pageSize39))
  document.querySelector('[data-page39="-1"]').disabled=!start
  document.querySelector('[data-page39="1"]').disabled=start+rows.length>=total
  batchCount()
 },0))
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-page39]')
 if(!b||!picker39||picker39.root!==$('addresults')||picker39.root.inert||b.disabled)return
 picker39.page+=Number(b.dataset.page39)
 addResults()
})
