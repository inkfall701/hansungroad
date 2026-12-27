// Keep secondary tools inside the page where the student needs them.
(()=>{
 const tab=(id,title)=>'<button data-action="nav:'+id+'" aria-pressed="'+(page===id)+'">'+title+'</button>'
 const roadmapTools=()=>tab('recover','경로 재설계')+tab('versions','계획 복원')
 for(const id of ['leave','goal','future','portfolio','export']){
  const view=workspaceViews[id]
  workspaceViews[id]=()=>'<button type="button" class="my66-back noprint" data-action="nav:settings">마이페이지</button>'+view()
 }
 for(const id of ['road','all','recover','versions','changes','saved']){
  const view=workspaceViews[id]
  workspaceViews[id]=()=>{
   const html=view()
   if(!state.setupDone)return html
   const d=part(html),heading=d.querySelector('.heading')
   if(!heading)return html
   if(id==='saved'){
    if(state.plans.length>1||state.back32)heading.querySelector('.row')?.insertAdjacentHTML('afterbegin',go('저장한 계획 비교','simcompare','sm'))
   }else if(id==='road'||id==='all'){
    d.querySelector('.tabs11 span')?.insertAdjacentHTML('beforebegin',roadmapTools())
   }else{
    const tools=tab('road','학기별 보기')+tab('all','전체 보기')+roadmapTools()
    heading.insertAdjacentHTML('afterend','<div class="tabs11">'+tools+'</div>')
    if(id==='versions'){
     heading.querySelector('h1').textContent='계획 복원'
     heading.querySelector('[data-action="nav:road"]')?.remove()
    }
   }
   return d.innerHTML
  }
 }
})()
