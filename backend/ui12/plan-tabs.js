// Keep secondary tools inside the page where the student needs them.
(()=>{
 const tab=(id,title)=>'<button data-action="nav:'+id+'" aria-pressed="'+(page===id)+'">'+title+'</button>'
 const roadmapTools=()=>tab('recommend','맞춤 추천')+tab('saved','보관함')+tab('recover','경로 재설계')+tab('versions','계획 복원')
 for(const id of ['road','all','recover','versions','changes','settings','leave','saved','recommend']){
  const view=workspaceViews[id]
  workspaceViews[id]=()=>{
   const html=view()
   if(!state.setupDone)return html
   const d=part(html),heading=d.querySelector('.heading')
   if(!heading)return html
   if(id==='saved'){
    if(state.plans.length>1||state.back32)heading.querySelector('.row')?.insertAdjacentHTML('afterbegin',go('저장한 계획 비교','simcompare','sm'))
   }
   if(id==='road'||id==='all'){
    d.querySelector('.tabs11 [data-action="nav:all"]')?.remove()
    d.querySelector('.tabs11 span')?.insertAdjacentHTML('beforebegin',roadmapTools())
   }else{
    const profile=id==='settings'||id==='leave'
    const tools=profile?tab('settings','내 정보')+tab('leave','휴학·복학 기록'):
     tab('road','학기별 보기')+roadmapTools()
    heading.insertAdjacentHTML('afterend','<div class="tabs11">'+tools+'</div>'+(profile||id==='recommend'||id==='saved'?'':currentLine()))
    if(id==='versions'){
     heading.querySelector('h1').textContent='계획 복원'
     heading.querySelector('[data-action="nav:road"]')?.remove()
    }
   }
   if(id!=='settings'&&id!=='leave')d.querySelector('.tabs11')?.classList.add('road-sections')
   return d.innerHTML
  }
 }
})()
