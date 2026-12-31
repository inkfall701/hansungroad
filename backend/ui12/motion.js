// Presentation only. Never postpone a navigation, form event or state update.
(()=>{
 const main=document.getElementById('main')
 if(!main||!Element.prototype.animate)return
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const active=new Set()
 const spring='cubic-bezier(.2,1.38,.43,1)'
 const smooth='cubic-bezier(.2,.75,.25,1)'
 function play(el,frames,duration,easing=smooth,options={}){
  if(!el||reduce.matches||document.hidden)return
  const a=el.animate(frames,{duration,easing,...options})
  active.add(a)
  a.finished.then(()=>active.delete(a),()=>active.delete(a))
  return a
 }
 reduce.addEventListener('change',()=>{
  for(const a of active)a.cancel()
  document.querySelectorAll('.hx-overlay').forEach(el=>el.remove())
  finishWizardFade130()
 })
 function transforms(el,values,ms,curve,opts){
  return play(el,values.map(transform=>({transform})),ms,curve,opts)
 }
 // Count on a decorative copy. The real academic value stays intact for screen readers.
 function count(el){
  if(!el||!/^\d+$/.test(el.textContent)||!Number(el.textContent))return
  const value=Number(el.textContent),copy=document.createElement('span')
  copy.setAttribute('aria-hidden','true')
  copy.style.cssText='position:absolute;inset:0;text-align:right;font:inherit;color:'+getComputedStyle(el).color
  const original=el.style.color
  el.style.color='transparent'
  el.append(copy)
  const start=performance.now()
  function frame(now){
   const t=Math.min(1,Math.max(0,(now-start)/440))
   if(t===1||reduce.matches||!el.isConnected||document.hidden){
    copy.remove();el.style.color=original;return
   }
   copy.textContent=Math.round(value*(1-(1-t)**3))
   requestAnimationFrame(frame)
  }
  frame(start)
 }
 function chart(){
  count(main.querySelector('.hub-credit strong'))
  play(main.querySelector('.hub-bar'),{clipPath:['inset(0 100% 0 0)','inset(0)']},380)
  for(const line of main.querySelectorAll('.radar11 svg :is(.expected,.earned) :is(polygon,line)')){
   const length=line.getTotalLength()
   if(length>0)play(line,[{strokeDasharray:String(length),strokeDashoffset:length,fillOpacity:0},{strokeDasharray:String(length),strokeDashoffset:0,fillOpacity:1}],520,'ease-out')
  }
  main.querySelectorAll('.radar11 svg .earned circle').forEach((dot,i)=>
   play(dot,{opacity:[0,1],r:['0px','4px']},200,spring,{delay:55*i,fill:'backwards'}))
 }
 const tabGroups=['.tabs11','.hub-switch','.program-tabs','.seg','.tags12']
 let previous,tab,hadCredit=false
 function enter(){
  const name=typeof page==='string'?page:main.querySelector('h1')?.textContent
  const changed=name!==previous
  const hasCredit=!!main.querySelector(".hub-credit strong")
  const loaded=hasCredit&&!hadCredit
  hadCredit=hasCredit
  previous=name
  if(reduce.matches)return
  if(changed||loaded){
   play(main.querySelector('.heading'),{opacity:[.3,1],transform:['translateY(6px)','none'],filter:['blur(2px)','blur(0px)']},190)
   main.querySelectorAll('.hub-top,.hexa-panel,.track23-panel,.semester,.program-card,.find12 article').forEach((el,i)=>{
    if(i<6)play(el,{opacity:[0,1],transform:['translateY(8px) scale(.988)','none']},220,smooth,{delay:i*32,fill:'backwards'})
   })
   chart()
  }
  if(tab){
   const {group,index,rect,position,label,scope}=tab
   tab=null
   const parent=main.querySelectorAll(group)[index]
   const next=scope?parent?.querySelector('button[data-action="trackscope"][aria-pressed=true]'):parent?.querySelectorAll('button')[position]
   if(!next)return
   const dest=next.getBoundingClientRect()
   const shift=dest.left>=rect.left?6:-6
   if(scope)play(main.querySelector('.transcript55'),{opacity:[.55,1],transform:['translateX('+shift+'px)','none']},160)
   if(!dest.width||!rect.width||!scope&&Math.abs(dest.top-rect.top)>80)return
   // A shared selection surface moves between the old and new tab rectangles.
   const layer=overlay(dest)
   layer.style.cssText+=';background:#4284d629;border-radius:8px'
   play(layer,[{opacity:.9,transform:'translate('+(rect.left-dest.left)+'px,'+(rect.top-dest.top)+'px) scaleX('+rect.width/dest.width+')'},{opacity:0,transform:'none'}],210,'ease-in-out',{fill:'forwards'})
   // Crossfade the selected label without retaining a duplicate interactive control.
   const ghost=overlay(rect)
   ghost.style.cssText+=';display:grid;place-items:center;background:#eef4ff;color:#174d9a;border-radius:7px;font-size:13px'
   ghost.textContent=label
   play(ghost,{opacity:[.9,0]},145,'linear',{fill:'forwards'})
   play(next,{opacity:[.45,1]},155,'ease-out')
   if(!scope){
    const panel=main.querySelector('.roadboard,.program-grid,.track23-grid,.find12 article,.hub-switch + *')
    play(panel,{opacity:[.55,1],transform:['translateX('+shift+'px)','none']},160)
   }
  }
 }
 function overlay(rect){
  const el=document.createElement('div')
  el.className='hx-overlay'
  el.setAttribute('aria-hidden','true')
  Object.assign(el.style,{top:rect.top+'px',left:rect.left+'px',width:rect.width+'px',height:rect.height+'px'})
  document.body.append(el)
  setTimeout(()=>el.remove(),360)
  return el
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled||reduce.matches)return
  const rect=b.getBoundingClientRect()
  for(const group of tabGroups){
   const parent=b.closest(group)
   if(!parent||!main.contains(parent))continue
   const old=parent.querySelector('button[aria-pressed=true],button.active')
   tab={group,label:old?.textContent||"",scope:b.dataset.action==='trackscope',index:[...main.querySelectorAll(group)].indexOf(parent),position:[...parent.querySelectorAll('button')].indexOf(b),rect:old?.getBoundingClientRect()||rect}
   requestAnimationFrame(()=>{if(tab)enter()})
   break
  }
  if(b.matches('.fav-btn')){
   requestAnimationFrame(()=>{
    const target=b.isConnected?b:document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2)?.closest('.fav-btn')
    transforms(target,['scale(1)','scale(.82,1.08) rotate(-10deg)','translateY(-4px) scale(1.18) rotate(9deg)','scale(.95)','scale(1.04)','none'],420,'ease-out')
   })
  }
  if(!e.detail||!b.matches('.btn,.road-plus,.tags12 button'))return
  const layer=overlay(rect),dot=document.createElement('i'),r=Math.max(rect.width,rect.height)
  layer.style.borderRadius=getComputedStyle(b).borderRadius
  layer.append(dot)
  Object.assign(dot.style,{width:2*r+'px',height:2*r+'px',left:e.clientX-rect.left-r+'px',top:e.clientY-rect.top-r+'px'})
  play(dot,{transform:['scale(.03)','scale(1)'],opacity:[1,0]},310,'ease-out',{fill:'forwards'})
 },true)
 document.addEventListener('invalid',e=>transforms(e.target,['none','translateX(-3px)','translateX(3px)','none'],180,'ease-in-out'),true)
 document.addEventListener('pointerover',e=>{
  if(reduce.matches||e.pointerType!=='mouse')return
  const el=e.target.closest('.brandmark,.road-plus,.program-thumb,.state13')
  if(!el||el.contains(e.relatedTarget))return
  if(el.matches('.brandmark')){
   transforms(el.querySelector('svg'),['none','rotate(-8deg)','rotate(20deg) scale(1.08)','rotate(-3deg)','none'],480,'ease-in-out')
   play(el.parentElement.querySelector('small'),{clipPath:['inset(0 100% 0 0)','inset(0)']},430,'steps(15,end)')
  }else if(el.matches('.road-plus'))transforms(el,['none','perspective(240px) rotateY(35deg) scale(.95)','none'],270,spring)
  else if(el.matches('.program-thumb'))transforms(el.querySelector('svg'),['none','translate(3px,-2px)','translate(6px,-3px)','translate(9px,-2px)','translate(12px,0)'],650,'ease-in-out',{direction:'alternate',iterations:2})
  else play(el,{borderRadius:['5px','15px'],opacity:[1,.8]},300,'ease-in',{iterations:2,direction:'alternate'})
 })
 document.addEventListener('pointermove',e=>{
  if(reduce.matches||e.pointerType!=='mouse')return
  const thumb=e.target.closest('.program-thumb')
  if(thumb)thumb.style.setProperty('--hx-shift',((e.clientX-thumb.getBoundingClientRect().left)/thumb.clientWidth-.5)*8+'px')
 })
 document.addEventListener('pointerout',e=>{
  const thumb=e.target.closest('.program-thumb')
  if(thumb&&!thumb.contains(e.relatedTarget))thumb.style.removeProperty('--hx-shift')
 })
 // Only wizard step changes get a fade. The draft updates synchronously.
 let wizardFade=null
 function finishWizardFade130(){
  if(!wizardFade)return
  const old=wizardFade
  wizardFade=null
  old.animations.forEach(a=>a.cancel())
  old.layer.remove()
 }
 function wizardCapture130(){
  if(reduce.matches||document.hidden)return null
  const root=main.querySelector('#maker87'),stage=root?.querySelector('.wizard89,.start91')
  if(!stage)return null
  const rect=stage.getBoundingClientRect()
  if(!rect.width||!rect.height||rect.bottom<=0||rect.top>=innerHeight)return null
  const clone=stage.cloneNode(true)
  clone.removeAttribute('id')
  clone.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'))
  clone.querySelectorAll('input,select,textarea,button,a,[tabindex]').forEach(el=>{
   el.removeAttribute('name');el.setAttribute('tabindex','-1')
  })
  return {root,rect,clone}
 }
 function wizardTransition130(snapshot){
  if(reduce.matches||document.hidden)return
  const root=main.querySelector('#maker87')
  if(!root||snapshot?.root===root)return
  finishWizardFade130()
  const stage=root.querySelector('.wizard89,.start91')||root
  if(!snapshot){play(stage,{opacity:[0,1]},210,'ease-out');return}
  const {rect,clone}=snapshot
  const layer=overlay(rect)
  layer.classList.add('maker87','wizard-fade130')
  layer.inert=true
  layer.style.cssText+=';display:block;pointer-events:none;overflow:hidden;contain:strict;background:#fff'
  layer.append(clone)
  const out=play(layer,{opacity:[1,0]},120,'ease-in',{fill:'forwards'})
  const incoming=play(stage,{opacity:[0,0,1],offset:[0,.35,1]},270,'ease-out')
  const token={layer,animations:[out,incoming].filter(Boolean)}
  wizardFade=token
  Promise.allSettled(token.animations.map(a=>a.finished)).then(()=>{
   if(wizardFade===token){layer.remove();wizardFade=null}
  })
 }
 document.addEventListener('scroll',()=>{if(wizardFade)wizardFade.layer.remove()},true)
 function wizardKey130(){
  const root=main.querySelector('#maker87')
  return root?(root.querySelector('#prompt89')?.textContent||'editor'):''
 }
 function queueWizard130(e){
  if(reduce.matches||document.hidden||typeof page!=='string'||page!=='builder')return
  const keyboard=e.type==='keydown'&&e.key==='Enter'&&!e.isComposing&&e.target.id==='custom89'
  const button=e.target.closest('#maker87 [data-make],#maker87 [data-start91]')
  if(!keyboard&&(!button||button.disabled))return
  const action=keyboard?'custom':button.dataset.make||button.dataset.start91
  if(!['pathMode','field','role','custom','begin','back','resume','changePath','explore108','department108','new','edit'].includes(action))return
  const key=wizardKey130(),snapshot=wizardCapture130()
  requestAnimationFrame(()=>{
   if(page==='builder'&&key&&wizardKey130()!==key)wizardTransition130(snapshot)
  })
 }
 document.addEventListener('click',queueWizard130,true)
 document.addEventListener('keydown',queueWizard130,true)
 new MutationObserver(enter).observe(main,{childList:true})
 enter()
})()
