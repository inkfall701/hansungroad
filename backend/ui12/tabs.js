 for(const id of ['track','history','confirm']){
  const old=workspaceViews[id]
  workspaceViews[id]=()=>{
   const d=part(old()),editing=id==='history'&&records13
   const link=(name,enabled)=>'<button type="button" class="btn sm '+(enabled?'primary':'')+'" data-records13="'+(name==='학기별 기록 관리'?'edit':'view')+'">'+name+'</button>'
   const tabs=link('과목별 이수내역',id!=='confirm'&&!editing)+link('학기별 기록 관리',editing)+go('이수 결과 입력','confirm',id==='confirm'?'primary sm':'sm')
   const context=state.setupDone&&(editing||id==='confirm')?currentLine():''
   d.querySelector('.heading').insertAdjacentHTML('afterend','<div class="dx tabs35">'+tabs+'</div>'+context)
   return d.innerHTML
  }
 }
 document.addEventListener('click',ev=>{
  const button=ev.target.closest('[data-records13]')
  if(!button)return
  records13=button.dataset.records13==='edit'
  navigate('history')
 })
 document.addEventListener('click',ev=>{
  if(ev.target.closest('[data-action="nav:history"],[data-action="nav:track"]')){
   records13=false
  }
 },true)
