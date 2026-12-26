// Keep the same form controls and table contents when the available width changes.
(()=>{
 const root=$('main')
 function adaptTable(table){
  if(table.closest('.track23-panel,.general-history-group,.sim-track-checks')||table.classList.contains('track-credit-table'))return
  const headers=Array.from(table.tHead?.rows[0]?.cells||[],cell=>cell.textContent.trim())
  if(!headers.length||!table.tBodies.length)return
  table.classList.add('cards42')
  table.classList.toggle('semesters42',headers.includes('이수 단계')&&headers.includes('과목·활동'))
  for(const row of table.tBodies[0].rows){
   for(const [i,cell] of Array.from(row.cells).entries()){
    cell.dataset.label=cell.colSpan===1?headers[i]||'':''
    if(['교과목명','활동명','과목·활동','계획명','로드맵명'].includes(cell.dataset.label))cell.classList.add('title42')
   }
  }
 }
 let expanded=false
 function filters(form){
  if(form.querySelector('.toggle42'))return
  const button=document.createElement('button')
  button.type='button'
  button.className='btn toggle42'
  button.setAttribute('aria-controls','programcategory programpoints programsort')
  function update(){
   const active=Array.from(form.querySelectorAll('select')).filter(el=>el.selectedIndex>0).length
   button.textContent=expanded?'접기':active?'필터 '+active:'필터'
   button.setAttribute('aria-expanded',String(expanded))
   form.classList.toggle('expanded42',expanded)
  }
  button.addEventListener('click',()=>{expanded=!expanded;update()})
  form.addEventListener('change',update)
  form.querySelector('label').after(button)
  update()
 }
 function adapt(node){
  if(node.nodeType!==1)return
  const list='.tablewrap > table,.w29-table'
  if(node.matches(list))adaptTable(node)
  node.querySelectorAll(list).forEach(adaptTable)
  const form=node.matches('#programsearchform')?node:node.querySelector('#programsearchform')
  if(form)filters(form)
 }
 adapt(root)
 new MutationObserver(changes=>{
  for(const change of changes)for(const node of change.addedNodes)adapt(node)
 }).observe(root,{childList:true,subtree:true})
})()
