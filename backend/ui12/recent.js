// Store only menu identifiers, never student records or form contents.
state.stars32??=[]
const recentKey42='hsu:recent:'+(typeof campusStore==='undefined'?'demo':campusStore.data.account)
let recent42=state.recent32||[]
try{
 const ids=JSON.parse(sessionStorage.getItem(recentKey42))
 if(Array.isArray(ids))recent42=ids.filter(id=>NAV.some(([key])=>key===id)).slice(0,3)
}catch{/* Session storage is optional in private windows. */}
function rememberMenu42(id){
 recent42=[id,...recent42.filter(k=>k!==id)].slice(0,3)
 try{sessionStorage.setItem(recentKey42,JSON.stringify(recent42))}catch{}
}

// Restore a reload in this tab only. Direct links and new visits use their own start page.
// Store navigation choices only, never drafts, plan contents or student data.
const tabViews42={
 history:{
  read:()=>({records:records13}),
  restore:s=>{records13=s.records===true}
 },
 activity:{
  read:()=>({program:programTab}),
  restore:s=>{if(['catalog','recommend','favorite','planned','completed'].includes(s.program))programTab=s.program}
 }
}
function viewKey42(){
 const {account,trial,freshmanTrial}=campusStore.data
 return 'hsu:view:'+(trial?(freshmanTrial?'freshman':'demo'):'account:'+account)
}
function clearView42(){
 try{sessionStorage.removeItem(viewKey42())}catch{}
}
function rememberView42(){
 if(typeof campusStore==='undefined')return
 const view={page,...tabViews42[page]?.read()}
 try{sessionStorage.setItem(viewKey42(),JSON.stringify(view))}catch{}
}
function startCampusView(fallback='home'){
 let saved
 try{
  if(window.performance?.getEntriesByType?.('navigation')?.[0]?.type==='reload')
   saved=JSON.parse(sessionStorage.getItem(viewKey42()))
 }catch{/* Missing, malformed or disabled storage leaves the initial view unchanged. */}
 const valid=saved&&NAV.some(([id])=>id===saved.page)&&(state.setupDone||saved.page==='settings'||saved.page==='home')
 const target=valid?saved.page:fallback
 if(valid)tabViews42[target]?.restore(saved)
 // Capture the resolved page and its subtab after the view has validated its selection.
 const draw=render
 render=function(){draw();rememberView42()}
 if(target==='home')render()
 else navigate(target)
}
