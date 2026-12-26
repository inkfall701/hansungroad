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
