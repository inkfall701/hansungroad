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
  <div class="batch-hint39"><span id="batch-total39" role="status">목록을 불러오는 중…</span><span>필수 과목 우선</span></div>
  <div id="addresults" class="batch-results" aria-label="검색 결과"></div>
  <div class="batch-footer"><div class="pager39"><button type="button" class="btn sm" data-page39="-1" aria-label="이전 목록" disabled>‹</button><span id="page39"></span><button type="button" class="btn sm" data-page39="1" aria-label="다음 목록" disabled>›</button></div><span id="batchcount" aria-live="polite"></span>${btn('선택 과목 추가','batchcommit','primary')}</div>
 </div>`)
 picker39={p,root:$('addresults'),page:0,query:'',term:null,version:0,cache:new Map()}
 $('addsearch').focus({preventScroll:true})
 addResults()
}
function ordered39(p){
 const required=new Set(basisAvailable(p)?p.tracks.flatMap(k=>trackRules[k]?.required||[]):[])
 const compare=new Intl.Collator('ko').compare
 return batchPool(p).map(c=>({c,required:required.has(c.id),text:[c.name,c.id,c.base].join(' ').toLowerCase()}))
  .sort((a,b)=>Number(b.required)-Number(a.required)||compare(a.c.name,b.c.name))
}
function page39(x,term,query){
 if(!x.items)x.items=ordered39(x.p)
 if(x.term!==term){
  x.cache.clear()
  x.before=audit(x.p)
  x.term=term
  x.page=0
  for(const id of batchSelected)if(!catalog[id]||reason39(x,catalog[id]))batchSelected.delete(id)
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
 batchCount()
 // Let the dialog paint first. A newer search, term switch or close cancels the work.
 requestAnimationFrame(()=>setTimeout(()=>{
  if(!current())return
  const {rows,total,start}=page39(x,t,q)
  x.root.innerHTML=rows.map(({c,required,reason})=>`<label class="batch-row ${reason?'unavailable':''}"><input type="checkbox" data-batch-code="${esc(c.id)}" ${batchSelected.has(c.id)?'checked':''} ${reason?'disabled':''}><span><b>${esc(c.name)}</b><small>${esc(c.id)} · ${esc(classify(c,x.p))} · ${roadUnit(c)}${required?' · 필수요건':''}</small>${reason?`<small>${esc(reason)}</small>`:''}</span></label>`).join('')||'<p class="empty">검색 결과가 없어요.</p>'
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
