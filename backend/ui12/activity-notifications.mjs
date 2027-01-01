// Pure, account-scoped in-app notification state. All dates use Asia/Seoul.
// No timers, permissions or delivery happen here. Optional browser delivery is
// owned by the UI; future email/Kakao/server-push adapters may consume `created`
// only after a real provider is configured. There is no simulated send success.
export const ACTIVITY_NOTIFICATION_LIMITS170=Object.freeze({
 notifications:60,ledger:600,seen:2000,bookmarks:300,dismissed:500,tags:160,
 bytes:112*1024,recommendationsPerUpdate:3,recommendationScore:70
})
export const ACTIVITY_NOTIFICATION_SETTINGS170=Object.freeze({
 deadline:true,recommendation:true,conflict:true,reminder:true,
 deadlineDays:Object.freeze([7,3,1]),excludeConflicts:true,browser:false
})
const DAY170=86400000
const TYPES170=['deadline','recommendation','conflict','reminder']
function object170(v){return !!v&&typeof v==='object'&&!Array.isArray(v)}
function text170(v,n){return typeof v==='string'?v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').trim().slice(0,n):''}
function string170(v,n,required=false){return typeof v==='string'&&v===text170(v,n)&&(!required||!!v)}
function id170(v){return typeof v==='string'&&/^[A-Za-z0-9._:-]{1,100}$/.test(v)&&!['__proto__','prototype','constructor'].includes(v)}
function time170(v){return Number.isSafeInteger(v)&&v>=0&&v<=8640000000000000}
function bytes170(value){
 const s=JSON.stringify(value)
 let n=0
 for(const c of s){const p=c.codePointAt(0);n+=p<128?1:p<2048?2:p<65536?3:4}
 return n
}
export {bytes170 as activityStateBytes170}
function ids170(value,max){return Array.isArray(value)?[...new Set(value.filter(id170))].slice(0,max):[]}
function settings170(value){
 const s=object170(value)?value:{},out={...ACTIVITY_NOTIFICATION_SETTINGS170}
 for(const k of ['deadline','recommendation','conflict','reminder','excludeConflicts','browser'])
  if(typeof s[k]==='boolean')out[k]=s[k]
 out.deadlineDays=Array.isArray(s.deadlineDays)?[...new Set(s.deadlineDays.filter(n=>[7,3,1].includes(n)))].sort((a,b)=>b-a):[7,3,1]
 return out
}
function notification170(n){
 return object170(n)&&string170(n.dedupeKey,360,true)&&n.id===n.dedupeKey&&TYPES170.includes(n.type)&&
  id170(n.targetId)&&string170(n.title,180,true)&&string170(n.body,300)&&string170(n.triggerKey,130,true)&&
  time170(n.createdAt)&&(n.readAt===null||time170(n.readAt))
}
function dropCard170(hub){
 if(!hub.notifications.length)return false
 const read=hub.notifications.findLastIndex(n=>n.readAt!==null)
 hub.notifications.splice(read<0?hub.notifications.length-1:read,1)
 return true
}
export function normalizeActivityState170(value){
 const v=object170(value)?value:{},L=ACTIVITY_NOTIFICATION_LIMITS170
 const tags=object170(v.tagPreferences)?Object.entries(v.tagPreferences).filter(([k,n])=>
  string170(k,70,true)&&!['__proto__','constructor','prototype'].includes(k)&&Number.isFinite(n)&&n>=-1&&n<=1).slice(0,L.tags):[]
 const ledger=object170(v.ledger)?Object.entries(v.ledger).filter(([k,t])=>string170(k,360,true)&&
  !['__proto__','constructor','prototype'].includes(k)&&time170(t)).slice(0,L.ledger):[]
 const seen=object170(v.seen)?v.seen:{}
 const found=new Set(),notifications=Array.isArray(v.notifications)?v.notifications.filter(n=>{
  if(!notification170(n)||found.has(n.id))return false
  found.add(n.id);return true
 }).map(n=>({id:n.id,dedupeKey:n.dedupeKey,type:n.type,targetId:n.targetId,title:n.title,body:n.body,
  triggerKey:n.triggerKey,createdAt:n.createdAt,readAt:n.readAt})).sort((a,b)=>b.createdAt-a.createdAt||a.id.localeCompare(b.id)).slice(0,L.notifications):[]
 const hub={bookmarks:ids170(v.bookmarks,L.bookmarks),dismissed:ids170(v.dismissed,L.dismissed),
  tagPreferences:Object.fromEntries(tags),settings:settings170(v.settings),notifications,
  ledger:Object.fromEntries(ledger),seen:{initialized:seen.initialized===true,ids:ids170(seen.ids,L.seen)}}
 // This recovery only applies to oversized/corrupt imported state. Normal
 // updates below reserve room before adding a key; they never evict live keys.
 while(bytes170(hub)>L.bytes&&dropCard170(hub)){}
 while(bytes170(hub)>L.bytes&&Object.keys(hub.ledger).length)delete hub.ledger[Object.keys(hub.ledger).at(-1)]
 while(bytes170(hub)>L.bytes&&hub.seen.ids.length)hub.seen.ids.pop()
 while(bytes170(hub)>L.bytes&&Object.keys(hub.tagPreferences).length)delete hub.tagPreferences[Object.keys(hub.tagPreferences).at(-1)]
 while(bytes170(hub)>L.bytes&&hub.dismissed.length)hub.dismissed.pop()
 while(bytes170(hub)>L.bytes&&hub.bookmarks.length)hub.bookmarks.pop()
 return hub
}
// Fit within the room left in the entire account request, not just this
// module's cap. A card may age out, but its live dedupe key and user choices
// must survive. The caller retains the previous state when that is impossible.
export function fitActivityState170(value,budgetBytes){
 if(!Number.isFinite(budgetBytes)||budgetBytes<0)return null
 const hub=normalizeActivityState170(value)
 while(bytes170(hub)>budgetBytes&&dropCard170(hub)){}
 return bytes170(hub)<=budgetBytes?hub:null
}
export function validActivityState170(v){
 if(v===undefined)return true
 if(!object170(v))return false
 const L=ACTIVITY_NOTIFICATION_LIMITS170,list=(x,max)=>Array.isArray(x)&&x.length<=max&&x.every(id170)&&new Set(x).size===x.length
 if(!list(v.bookmarks,L.bookmarks)||!list(v.dismissed,L.dismissed)||!object170(v.tagPreferences)||
  !object170(v.settings)||!object170(v.ledger)||!object170(v.seen)||typeof v.seen.initialized!=='boolean'||!list(v.seen.ids,L.seen))return false
 if(Object.entries(v.tagPreferences).length>L.tags||Object.entries(v.tagPreferences).some(([k,n])=>
  !string170(k,70,true)||['__proto__','constructor','prototype'].includes(k)||!Number.isFinite(n)||n< -1||n>1))return false
 if(['deadline','recommendation','conflict','reminder','excludeConflicts','browser'].some(k=>typeof v.settings[k]!=='boolean')||
  !Array.isArray(v.settings.deadlineDays)||v.settings.deadlineDays.some(n=>![7,3,1].includes(n))||new Set(v.settings.deadlineDays).size!==v.settings.deadlineDays.length)return false
 if(!Array.isArray(v.notifications)||v.notifications.length>L.notifications||!v.notifications.every(notification170)||
  new Set(v.notifications.map(n=>n.id)).size!==v.notifications.length)return false
 if(Object.keys(v.ledger).length>L.ledger||Object.entries(v.ledger).some(([k,t])=>!string170(k,360,true)||
  ['__proto__','constructor','prototype'].includes(k)||!time170(t)))return false
 try{return bytes170(v)<=L.bytes}catch{return false}
}
function day170(now){return new Date(now+9*3600000).toISOString().slice(0,10)}
function deadline170(value){
 if(typeof value==='number')return time170(value)?value:NaN
 if(typeof value!=='string'||!value.trim())return NaN
 let s=value.trim()
 if(/^\d{4}-\d{2}-\d{2}$/.test(s)){
  if(!Number.isFinite(Date.parse(s+'T00:00:00Z'))||new Date(s+'T00:00:00Z').toISOString().slice(0,10)!==s)return NaN
  s+='T23:59:59.999+09:00'
 }else if(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?$/.test(s))s+='+09:00'
 const date=Date.parse(s)
 return time170(date)?date:NaN
}
function conflict170(c){return !!c&&(c===true||c.minutes>0||c.hasClassConflict===true||c.hasActivityConflict===true||Array.isArray(c.items)&&c.items.length>0)}
function key170(user,type,id,trigger){return JSON.stringify([user,type,id,trigger])}
export function updateNotifications170({userId,hub:value,items=[],recommendations=[],bookmarkedIds=[],participatingIds=[],conflicts=[],missingPoints,pointsTarget,now=Date.now()}={}){
 const hub=normalizeActivityState170(value),created=[],L=ACTIVITY_NOTIFICATION_LIMITS170
 if(!id170(userId)||!time170(now))return {hub,created}
 const today=day170(now),todayMs=Date.parse(today+'T00:00:00Z'),wanted=new Set([...hub.bookmarks,...ids170(bookmarkedIds,L.bookmarks),...ids170(participatingIds,1000)])
 const dismissed=new Set(hub.dismissed),all=new Map(),candidates=[]
 const sourceItems=[...(Array.isArray(items)?items:[]),...(Array.isArray(recommendations)?recommendations:[]).map(r=>r?.item)]
 for(const item of sourceItems)if(item&&id170(item.id)&&!all.has(item.id))all.set(item.id,item)
 const eligible=item=>!item.closed&&!item.completed&&!dismissed.has(item.id)&&(!Number.isFinite(deadline170(item.deadline??item.end))||deadline170(item.deadline??item.end)>=now)
 const candidate=(type,targetId,title,body,triggerKey,expiresAt)=>{
  if(!id170(targetId))return
  const trigger=text170(triggerKey,130),key=key170(userId,type,targetId,trigger)
  if(!trigger||key.length>360)return
  candidates.push({id:key,dedupeKey:key,type,targetId,title:text170(title,180)||'활동 알림',body:text170(body,300),
   triggerKey:trigger,createdAt:now,readAt:null,expiresAt,enabled:hub.settings[type]})
 }
 for(const item of all.values()){
  if(!wanted.has(item.id)||!eligible(item))continue
  const end=deadline170(item.deadline??item.end)
  if(!Number.isFinite(end))continue
  const days=(Date.parse(day170(end)+'T00:00:00Z')-todayMs)/DAY170
  if(!hub.settings.deadlineDays.includes(days))continue
  const time=new Date(end+9*3600000).toISOString().slice(11,16)
  candidate('deadline',item.id,(item.name||item.title||'관심 활동')+' · D-'+days+' 마감',
   day170(end).replaceAll('-','.')+' '+time+' (한국 시간)까지 신청 기간이에요. 실제 신청은 공고 원문에서 진행하세요.',
   'D-'+days+':'+new Date(end).toISOString(),end+2*DAY170)
 }
 const seen=new Set(hub.seen.ids),firstFeed=!hub.seen.initialized&&all.size>0,newIds=new Set()
 for(const id of all.keys()){
  if(seen.has(id)||hub.seen.ids.length>=L.seen)continue
  hub.seen.ids.push(id)
  if(bytes170(hub)>L.bytes){hub.seen.ids.pop();continue}
  seen.add(id);if(!firstFeed)newIds.add(id)
 }
 if(all.size)hub.seen.initialized=true
 // Observe IDs even while recommendation notifications are disabled or below
 // threshold. Enabling a category or changing a timetable is not a new listing.
 const ranked=(Array.isArray(recommendations)?recommendations:[]).filter(r=>r?.item&&newIds.has(r.item.id)&&eligible(r.item)&&
  Number.isFinite(r.score)&&r.score>=L.recommendationScore&&(!hub.settings.excludeConflicts||!conflict170(r.conflict)))
  .sort((a,b)=>b.score-a.score||a.item.id.localeCompare(b.item.id))
 for(const r of ranked.slice(0,L.recommendationsPerUpdate)){
  const item=r.item,reason=Array.isArray(r.reasons)?r.reasons.filter(x=>typeof x==='string').slice(0,2).join(' · '):''
  candidate('recommendation',item.id,'새 맞춤 활동 · '+(item.name||item.title||'활동'),
   (reason||'현재 진로·과목과 맞는 새 활동이에요.')+(conflict170(r.conflict)?' 일정이 겹치므로 시간을 먼저 확인하세요.':''),
   'new',Math.max(now+180*DAY170,deadline170(item.deadline??item.end)||0))
 }
 for(const c of Array.isArray(conflicts)?conflicts:[]){
  if(!c||!id170(c.targetId)||dismissed.has(c.targetId))continue
  candidate('conflict',c.targetId,c.title||'담은 활동의 일정이 겹쳐요',c.body||'개인시간표에서 수업과 활동 시간을 확인하세요.',
   c.triggerKey,Math.max(now+14*DAY170,time170(c.expiresAt)?c.expiresAt:0))
 }
 if(Number.isFinite(pointsTarget)&&pointsTarget>0&&Number.isFinite(missingPoints)&&missingPoints>0){
  const week=new Date(todayMs-((new Date(todayMs).getUTCDay()+6)%7)*DAY170).toISOString().slice(0,10)
  candidate('reminder','points','비교과 포인트 '+Number(missingPoints.toFixed(1))+'pt 보완하기',
   '현재 확인된 졸업 기준 '+Number(pointsTarget.toFixed(1))+'pt를 참고해 활동과 인정 조건을 확인하세요. 비교과 포인트는 자동 적립되지 않아요.',
   'week:'+week+':target:'+pointsTarget,now+14*DAY170)
 }
 const active=new Set(candidates.map(c=>c.dedupeKey))
 for(const [key,expiresAt] of Object.entries(hub.ledger))if(expiresAt<now&&!active.has(key))delete hub.ledger[key]
 // A displayed/read card is also evidence of delivery, even if a legacy import
 // omitted its ledger key. Retain ledger entries independently of card pruning.
 const delivered=new Set(hub.notifications.map(n=>n.dedupeKey))
 for(const c of candidates){
  if(!c.enabled||Object.hasOwn(hub.ledger,c.dedupeKey)||delivered.has(c.dedupeKey)||Object.keys(hub.ledger).length>=L.ledger)continue
  const {expiresAt,enabled,...n}=c,prior=hub.notifications.slice()
  hub.ledger[n.dedupeKey]=expiresAt
  hub.notifications.unshift(n)
  while(hub.notifications.length>L.notifications)dropCard170(hub)
  while(bytes170(hub)>L.bytes&&hub.notifications.length>1)dropCard170(hub)
  if(bytes170(hub)>L.bytes){delete hub.ledger[n.dedupeKey];hub.notifications=prior;continue}
  delivered.add(n.dedupeKey);created.push({...n})
 }
 return {hub,created}
}
export function markNotificationRead170(value,id,now=Date.now()){
 const hub=normalizeActivityState170(value)
 if(!time170(now))return hub
 const notification=hub.notifications.find(n=>n.id===id)
 if(notification&&notification.readAt===null)notification.readAt=now
 return hub
}
export function markAllNotificationsRead170(value,now=Date.now()){
 const hub=normalizeActivityState170(value)
 if(time170(now))for(const n of hub.notifications)if(n.readAt===null)n.readAt=now
 return hub
}
export function activityNotificationsBrowser170(){
 const functions=[object170,text170,string170,id170,time170,bytes170,ids170,settings170,notification170,dropCard170,
  normalizeActivityState170,fitActivityState170,validActivityState170,day170,deadline170,conflict170,key170,updateNotifications170,markNotificationRead170,markAllNotificationsRead170]
 return 'const ActivityNotifications170=(()=>{const ACTIVITY_NOTIFICATION_LIMITS170='+JSON.stringify(ACTIVITY_NOTIFICATION_LIMITS170)+
  ',ACTIVITY_NOTIFICATION_SETTINGS170='+JSON.stringify(ACTIVITY_NOTIFICATION_SETTINGS170)+',DAY170=86400000,TYPES170='+JSON.stringify(TYPES170)+';\n'+
  functions.map(f=>f.toString()).join('\n')+'\nreturn {normalize:normalizeActivityState170,fit:fitActivityState170,bytes:bytes170,valid:validActivityState170,update:updateNotifications170,'+
  'markRead:markNotificationRead170,markAllRead:markAllNotificationsRead170,DEFAULT_SETTINGS:ACTIVITY_NOTIFICATION_SETTINGS170,LIMITS:ACTIVITY_NOTIFICATION_LIMITS170};})();'
}
