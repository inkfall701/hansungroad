// Use the original catalog eligibility rules, but only render one page at a time.
function historyPage42(items,query,index){
 const normalize=s=>s.toLowerCase().replace(/\s+/g,'')
 const key=normalize(query)
 const matches=key?items.filter(c=>normalize(c.name).includes(key)||normalize(c.id).includes(key)):items
 const pages=Math.max(1,Math.ceil(matches.length/30))
 const page=Math.min(pages-1,Math.max(0,index))
 return {page,pages,total:matches.length,rows:matches.slice(page*30,page*30+30)}
}
function historyModal(i){
 const h=i===undefined?null:state.history[i],p=plan()
 const course=h&&catalog[h.code]
 const info=c=>[c.id,c.base,c.cr?c.cr+'학점':(c.pt||0)+'pt'].filter(Boolean).join(' · ')
 const pick=h?'':'<label for="history-query">과목·활동 검색</label><input type="search" autocomplete="off" placeholder="과목명, 학수번호, 활동명" id="history-query">'+
  '<div id="history-choices" role="radiogroup" aria-label="과목·활동 목록"></div>'+
  '<div class="history-pages"><span id="history-total" role="status"></span><button class="btn sm" type="button" id="history-prev" aria-label="이전 목록">‹</button><span id="history-page"></span><button class="btn sm" type="button" id="history-next" aria-label="다음 목록">›</button></div>'
 showModal(h?'이수내역 수정':'이수내역 입력','<div class="history42">'+pick+
  '<div id="history-picked" role="status"></div>'+
  '<div class="history-fields"><div class="field"><label for="hterm">학기</label><select id="hterm" '+(h?'disabled':'')+'>'+termOptions(h?.term||state.profile.current,p,true)+'</select></div>'+
  '<div class="field"><label for="hstatus">실제 상태</label><select id="hstatus">'+['done','doing','failed','cancelled'].map(s=>'<option value="'+s+'" '+(h?.status===s?'selected':'')+'>'+statusLabel(s)+'</option>').join('')+'</select></div></div>'+
  '<input type="hidden" id="hcode">'+btn('이력 저장','savehistory','primary')+'</div>')
 const code=$('hcode'),save=$('modalroot').querySelector('[data-action="savehistory"]')
 function select(c){
  code.value=c?.id||''
  $('history-picked').textContent=c?c.name+' · '+info(c):'목록에서 한 항목을 선택하세요.'
  save.disabled=!code.value||!$('hterm').value
 }
 select(course)
 if(h)return
 const items=C.filter(c=>!PROGRAM_BY_ID[c.id]&&(!c.tracks.length||c.tracks.some(t=>p.tracks.includes(t))))
 const input=$('history-query'),list=$('history-choices'),prev=$('history-prev'),next=$('history-next')
 let page=0
 function draw(index){
  const result=historyPage42(items,input.value,index)
  page=result.page
  list.innerHTML=result.rows.map(c=>'<label><input type="radio" name="history-course" value="'+esc(c.id)+'" '+(c.id===code.value?'checked':'')+'><span><b>'+esc(c.name)+'</b><small>'+esc(info(c))+'</small></span></label>').join('')||'<p class="empty">검색 결과가 없어요.</p>'
  list.scrollTop=0
  $('history-total').textContent='검색 결과 '+result.total.toLocaleString('ko-KR')+'개'
  $('history-page').textContent=(page+1)+' / '+result.pages
  prev.disabled=!page
  next.disabled=page+1>=result.pages
 }
 list.addEventListener('change',e=>select(catalog[e.target.value]))
 input.addEventListener('input',()=>{select(null);draw(0)})
 prev.addEventListener('click',()=>draw(page-1))
 next.addEventListener('click',()=>draw(page+1))
 draw(0)
}
