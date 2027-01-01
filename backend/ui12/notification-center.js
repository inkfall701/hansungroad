// The notification UI consumes saved account state; it never requests permission on load.
var ActivityNotificationUI170=(()=>{
 'use strict'
 const h=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 const labels={deadline:'마감',recommendation:'추천',conflict:'충돌',reminder:'비교과'}
 const bell='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>'
 const closeIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>'
 const media=matchMedia('(max-width:767px)')
 const host=document.createElement('div'),button=document.createElement('button'),panel=document.createElement('section'),backdrop=document.createElement('button')
 host.className='notification170-anchor'
 button.type='button';button.className='notification170-bell';button.id='notification170-bell'
 button.setAttribute('aria-label','활동 알림');button.setAttribute('aria-controls','notification170-panel');button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false')
 host.append(button)
 panel.id='notification170-panel';panel.className='notification170-panel';panel.hidden=true
 panel.setAttribute('role','dialog');panel.setAttribute('aria-labelledby','notification170-title');panel.setAttribute('tabindex','-1')
 backdrop.type='button';backdrop.className='notification170-backdrop';backdrop.hidden=true;backdrop.tabIndex=-1;backdrop.setAttribute('aria-label','알림 닫기')
 document.body.append(backdrop,panel)
 let opened=false,settingsOpen=false,filter='all',permissionPending=false,message='',lastCount=-1,queued=false,shellLock=null
 const delivered=new Set()
 const available=()=>typeof ActivityCenter170!=='undefined'&&!!ActivityCenter170&&typeof ActivityNotifications170!=='undefined'
 const hub=()=>available()?ActivityCenter170.getHub():null
 const permission=()=>typeof Notification==='undefined'?'unsupported':Notification.permission
 const unread=rows=>rows.filter(n=>n.readAt==null).length
 function mount(){
  let target=document.querySelector('#hx-header-actions'),placement='header'
  if(!target&&document.body.classList.contains('hx-app')){
   if(media.matches)target=document.querySelector('.topbar>.row')
   else if(innerWidth<=1080||document.body.classList.contains('hx-fold')){target=document.querySelector('.hx-compact');placement='compact'}
   else{target=document.querySelector('#sidebar');placement='sidebar'}
  }
  target||=document.querySelector('.topbar .profile')||document.querySelector('.topbar>.row')
  if(!target)return
  host.dataset.placement=placement
  if(host.parentElement!==target){
   if(placement==='sidebar')target.insertBefore(host,target.querySelector('#nav'))
   else if(placement==='compact'){
    const menu=target.querySelector('#menubtn');menu?menu.after(host):target.prepend(host)
   }else target.insertBefore(host,target.querySelector('.hx-mode'))
  }
 }
 function lockPage(){
  if(opened&&media.matches){
   if(!shellLock){const shell=document.querySelector('.shell');if(shell){shellLock={shell,inert:shell.inert};shell.inert=true}}
  }else if(shellLock){shellLock.shell.inert=shellLock.inert;shellLock=null}
  document.body.classList.toggle('notification170-mobile-open',opened&&media.matches)
  backdrop.hidden=!(opened&&media.matches)
  panel.setAttribute('aria-modal',String(media.matches))
 }
 function position(){
  if(!opened)return
  lockPage()
  if(media.matches){panel.style.removeProperty('left');panel.style.removeProperty('top');panel.style.removeProperty('width');panel.style.removeProperty('max-height');return}
  const rect=button.getBoundingClientRect(),vw=document.documentElement.clientWidth,vh=innerHeight,width=Math.min(420,vw-24)
  const proposed=host.dataset.placement==='header'?rect.right-width:rect.right+10
  const left=Math.max(12,Math.min(proposed,vw-width-12)),top=Math.max(12,Math.min(rect.bottom+8,vh-180))
  panel.style.left=left+'px';panel.style.top=top+'px';panel.style.width=width+'px';panel.style.maxHeight=Math.max(160,vh-top-12)+'px'
 }
 function timeLabel(value){
  if(!Number.isFinite(value))return ''
  const date=new Date(value),today=new Date(Date.now()+32400000).toISOString().slice(0,10),day=new Date(value+32400000).toISOString().slice(0,10)
  return day===today?'오늘 '+date.toLocaleTimeString('ko-KR',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hour12:false}):date.toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric'})
 }
 function empty(){
  return '<div class="notification170-empty">'+bell+'<strong>'+(filter==='all'?'새로운 활동 소식이 아직 없어요.':'이 분류의 알림이 아직 없어요.')+'</strong><p>관심 활동의 알림 받기를 켜 두면<br>마감과 일정 소식을 여기서 확인할 수 있어요.</p></div>'
 }
 function settingsMarkup(s){
  const choices=[['deadline','마감 임박','북마크·참여 중인 활동의 마감일'],['recommendation','신규 맞춤 추천','내 과목과 진로에 맞는 새로운 활동'],['conflict','일정 충돌','수업·로드맵 활동과 겹치는 일정'],['reminder','비교과 리마인더','부족한 포인트와 인정 기준 확인']]
  const toggle=(key,title,detail,checked,disabled=false)=>'<label class="notification170-setting"><span><strong>'+title+'</strong><small>'+detail+'</small></span><input type="checkbox" role="switch" data-setting170="'+key+'" aria-label="'+title+'"'+(checked?' checked':'')+(disabled?' disabled':'')+'></label>'
  const browserAllowed=permission()==='granted'
  const browserDescription=permission()==='unsupported'?'이 브라우저에서는 지원되지 않아요.':permission()==='denied'?'브라우저 사이트 설정에서 권한을 허용할 수 있어요.':permissionPending?'브라우저 권한을 확인하고 있어요.':'스위치를 켜면 이 사이트의 알림 권한을 요청해요.'
  return '<div class="notification170-settings">'+choices.map(([key,title,detail])=>toggle(key,title,detail,s[key])).join('')+
   '<fieldset class="notification170-days"><legend>마감 알림 기준</legend><div>'+[7,3,1].map(day=>'<label><input type="checkbox" data-day170="'+day+'"'+(s.deadlineDays.includes(day)?' checked':'')+'><span>D-'+day+'</span></label>').join('')+'</div><small>선택한 날짜에 앱을 열면 알려드려요.</small></fieldset>'+
   toggle('excludeConflicts','수업 충돌 활동 추천 알림 제외','일정이 겹치는 신규 추천 알림을 제외해요.',s.excludeConflicts)+
   toggle('browser','브라우저 알림',browserDescription,s.browser&&browserAllowed,permissionPending)+
   '<p class="notification170-scope">앱이 열려 있을 때 알림을 확인해요. 브라우저 알림은 허용한 기기에서만 표시돼요. 이메일·카카오톡 발송 기능은 아직 연결되지 않았어요.</p></div>'
 }
 function focusedKey(){
  const el=document.activeElement
  if(!panel.contains(el))return null
  if(el.id==='notification170-title')return {name:'id',value:el.id}
  for(const name of ['data-setting170','data-day170','data-note170','data-notification170'])if(el.hasAttribute(name))return {name,value:el.getAttribute(name),filter:el.getAttribute('data-filter170')}
  return null
 }
 function restoreFocus(key){
  if(!key)return
  const el=[...panel.querySelectorAll('['+key.name+']')].find(el=>el.getAttribute(key.name)===key.value&&(!key.filter||el.getAttribute('data-filter170')===key.filter))
  if(el&&!el.disabled)el.focus({preventScroll:true})
  else panel.querySelector('#notification170-title')?.focus({preventScroll:true})
 }
 function renderPanel(){
  const saved=hub();if(!saved)return
  const key=focusedKey(),scroll=panel.querySelector('.notification170-scroll')?.scrollTop||0,rows=saved.notifications||[],count=unread(rows)
  const filtered=rows.filter(n=>filter==='all'||n.type===filter).sort((a,b)=>b.createdAt-a.createdAt||a.id.localeCompare(b.id))
  panel.innerHTML='<div class="notification170-head"><div><h2 id="notification170-title" tabindex="-1">'+(settingsOpen?'알림 설정':'활동 알림')+'</h2><p>'+(settingsOpen?'필요한 소식만 받아 보세요.':count?'읽지 않은 알림 '+count+'개':'모든 알림을 확인했어요.')+'</p></div><button type="button" class="notification170-icon" data-notification170="close" aria-label="알림 닫기">'+closeIcon+'</button></div>'+
   '<div class="notification170-tools"><button type="button" data-notification170="settings" aria-pressed="'+settingsOpen+'">'+(settingsOpen?'← 알림 목록':'알림 설정')+'</button>'+(settingsOpen?'':'<button type="button" data-notification170="read-all"'+(count?'':' disabled')+'>모두 읽음</button>')+'</div>'+
   (settingsOpen?'':'<div class="notification170-tabs" role="group" aria-label="알림 분류">'+[['all','전체'],['deadline','마감'],['recommendation','추천'],['conflict','충돌']].map(([key,label])=>'<button type="button" data-notification170="filter" data-filter170="'+key+'" aria-pressed="'+(filter===key)+'">'+label+'</button>').join('')+'</div>')+
   '<div class="notification170-scroll">'+(settingsOpen?settingsMarkup(saved.settings):filtered.length?'<ul class="notification170-list">'+filtered.map(n=>'<li><button type="button" class="notification170-item'+(n.readAt==null?' is-unread':'')+'" data-note170="'+h(n.id)+'"><span class="notification170-meta"><span>'+h(labels[n.type]||'알림')+'</span><time datetime="'+h(new Date(n.createdAt).toISOString())+'">'+h(timeLabel(n.createdAt))+'</time>'+(n.readAt==null?'<i aria-label="읽지 않음"></i>':'')+'</span><strong>'+h(n.title)+'</strong><span class="notification170-copy">'+h(n.body)+'</span><span class="notification170-link">관련 활동 확인 ›</span></button></li>').join('')+'</ul>':empty())+'</div><p class="notification170-status" role="status"'+(message?'':' hidden')+'>'+h(message)+'</p>'
  panel.querySelector('.notification170-scroll').scrollTop=scroll
  restoreFocus(key);position()
 }
 function refresh(){
  mount()
  const saved=hub(),count=saved?unread(saved.notifications||[]):0
  if(count!==lastCount||!button.firstElementChild){
   lastCount=count
   button.innerHTML=bell+'<span class="notification170-bell-label">알림</span>'+(count?'<b class="notification170-count" aria-hidden="true">'+(count>99?'99+':count)+'</b>':'')
   button.setAttribute('aria-label','활동 알림'+(count?', 읽지 않은 알림 '+count+'개':''))
   button.title='활동 알림'+(count?' · '+count+'개':'')
  }
  if(opened)renderPanel()
 }
 function open(settings=false){
  if(!available())return
  opened=true;settingsOpen=settings;message='';panel.hidden=false;button.setAttribute('aria-expanded','true')
  refresh();panel.querySelector('#notification170-title')?.focus({preventScroll:true});lockPage()
 }
 function close(returnFocus=true){
  opened=false;panel.hidden=true;button.setAttribute('aria-expanded','false');lockPage()
  if(returnFocus&&button.isConnected)button.focus({preventScroll:true})
 }
 function showMessage(text){message=text;if(opened)renderPanel();else if(typeof toast==='function')toast(text)}
 function commit(next){
  const ok=ActivityCenter170.commitHub(next,{})
  if(!ok){message='알림 변경을 저장하지 못했어요. 이전 상태로 다시 표시합니다.';refresh()}
  return ok
 }
 function readAndVisit(note){
  if(!note)return
  commit(ActivityNotifications170.markRead(hub(),note.id,Date.now()))
  close(false);ActivityCenter170.openTarget(note)
 }
 async function changeBrowser(enabled,event){
  if(!enabled){const next=hub();next.settings={...next.settings,browser:false};commit(next);return}
  // Permission is requested exclusively inside a trusted user interaction.
  if(!event.isTrusted){refresh();return}
  if(!isSecureContext||typeof Notification==='undefined'){
   const next=hub();next.settings={...next.settings,browser:false};commit(next)
   showMessage('이 환경에서는 브라우저 알림을 사용할 수 없어요. 인앱 알림은 계속 확인할 수 있어요.');return
  }
  permissionPending=true;message='';renderPanel()
  try{
   const result=Notification.permission==='granted'?'granted':await Notification.requestPermission()
   const next=hub();next.settings={...next.settings,browser:result==='granted'};commit(next)
   if(result!=='granted')message=result==='denied'?'알림 권한이 차단되어 있어요. 브라우저 사이트 설정에서 변경할 수 있어요.':'브라우저 알림을 켜지 않았어요. 인앱 알림은 계속 확인할 수 있어요.'
  }catch{
   const next=hub();next.settings={...next.settings,browser:false};commit(next)
   message='브라우저 알림 권한을 확인하지 못했어요. 인앱 알림은 계속 확인할 수 있어요.'
  }finally{permissionPending=false;refresh();panel.querySelector('[data-setting170="browser"]')?.focus({preventScroll:true})}
 }
 button.addEventListener('click',()=>opened?close():open())
 backdrop.addEventListener('click',()=>close())
 panel.addEventListener('click',event=>{
  const control=event.target.closest('[data-notification170],[data-note170]');if(!control)return
  if(control.dataset.note170!==undefined)return readAndVisit(hub()?.notifications.find(n=>n.id===control.dataset.note170))
  const action=control.dataset.notification170
  if(action==='close')return close()
  if(action==='settings'){settingsOpen=!settingsOpen;message='';renderPanel();panel.querySelector('#notification170-title')?.focus({preventScroll:true});return}
  if(action==='read-all'){commit(ActivityNotifications170.markAllRead(hub(),Date.now()));return}
  if(action==='filter'){filter=control.dataset.filter170;renderPanel()}
 })
 panel.addEventListener('change',event=>{
  const el=event.target
  if(el.matches('[data-setting170]')){
   const key=el.dataset.setting170
   if(key==='browser'){void changeBrowser(el.checked,event);return}
   if(!['deadline','recommendation','conflict','reminder','excludeConflicts'].includes(key))return
   const next=hub();next.settings={...next.settings,[key]:el.checked};message='';commit(next)
  }else if(el.matches('[data-day170]')){
   const day=Number(el.dataset.day170);if(![7,3,1].includes(day))return
   const next=hub(),days=new Set(next.settings.deadlineDays)
   el.checked?days.add(day):days.delete(day)
   next.settings={...next.settings,deadlineDays:[7,3,1].filter(d=>days.has(d))};message='';commit(next)
  }
 })
 document.addEventListener('pointerdown',event=>{if(opened&&!media.matches&&!panel.contains(event.target)&&!host.contains(event.target))close(false)})
 document.addEventListener('keydown',event=>{
  if(!opened)return
  if(event.key==='Escape'){event.preventDefault();close();return}
  if(event.key!=='Tab'||!media.matches)return
  const controls=[...panel.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href],[tabindex="0"]')].filter(el=>!el.closest('[hidden]')&&el.getClientRects().length)
  const first=controls[0],last=controls.at(-1);if(!first)return
  if(event.shiftKey&&(document.activeElement===first||!controls.includes(document.activeElement))){event.preventDefault();last.focus()}
  else if(!event.shiftKey&&(document.activeElement===last||!panel.contains(document.activeElement))){event.preventDefault();first.focus()}
 })
 document.addEventListener('focusin',event=>{if(opened&&!media.matches&&!panel.contains(event.target)&&!host.contains(event.target))close(false)})
 function queueMount(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;mount();if(opened)position()})}
 new MutationObserver(queueMount).observe(document.body,{attributes:true,attributeFilter:['class']})
 const shell=document.querySelector('.shell');if(shell)new MutationObserver(queueMount).observe(shell,{childList:true,subtree:true})
 media.addEventListener('change',()=>{refresh();if(opened)position()})
 window.addEventListener('resize',queueMount)
 window.addEventListener('scroll',()=>{if(opened&&!media.matches)position()},{passive:true})
 document.addEventListener('activity-center170:updated',refresh)
 document.addEventListener('DOMContentLoaded',refresh,{once:true})
 function deliver(created){
  if(!available()||!hub().settings.browser||typeof Notification==='undefined'||Notification.permission!=='granted')return
  const fresh=(Array.isArray(created)?created:[]).filter(n=>n?.dedupeKey&&!delivered.has(n.dedupeKey))
  if(!fresh.length)return
  for(const n of fresh)delivered.add(n.dedupeKey)
  while(delivered.size>512)delivered.delete(delivered.values().next().value)
  // External email, Kakao, and server Web Push adapters can be connected separately.
  // This adapter reports only real Web Notification API delivery attempts.
  try{
   if(fresh.length>3){
    const notice=new Notification('HSU HEXA · 새 활동 알림 '+fresh.length+'개',{body:fresh.slice(0,2).map(n=>n.title).join(' · '),tag:'hsu-activity170:'+fresh[0].dedupeKey})
    notice.onclick=()=>{window.focus();open();notice.close()}
   }else for(const n of fresh){
    const notice=new Notification(n.title,{body:n.body,tag:n.dedupeKey})
    notice.onclick=()=>{window.focus();readAndVisit(n);notice.close()}
   }
  }catch{showMessage('이 브라우저에서는 화면 알림을 표시하지 못했어요. 알림 센터에서 확인해 주세요.')}
 }
 queueMicrotask(refresh)
 return {refresh,deliver,open,openSettings:()=>open(true),close,reportError:showMessage}
})()
