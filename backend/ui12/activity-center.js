// Adapt the existing account workspace to the two pure activity models.
// Optional notice metadata: category, scheduleType, schedule[{date/day,start,end,
// from,to}], deadline, targetGrades, tracks, tags, points, areas, workload,
// durationDays. Unknown meeting times and point values stay unknown.
var ActivityCenter170=(()=>{
 const engine=ActivityRecommendation170,notifications=ActivityNotifications170
 const h=value=>esc(String(value??'')),dayMs=86400000
 let filter='all',hideConflicts=false,expanded=false,refreshing=false,queued=false,lastMinute=''
 let owner=null,accountState=null,feedLoading=null,lastFeedSync=0
 const array=value=>Array.isArray(value)?value:typeof value==='string'?value.split(/[\s,·/]+/u).filter(Boolean):[]
 const signatureKey=value=>{let key=2166136261;for(const c of value)key=Math.imul(key^c.codePointAt(0),16777619)>>>0;return key.toString(36)}
 const userId=()=>typeof campusStore!=='undefined'?(campusStore.data.trial?'trial':String(campusStore.data.account||'')):'local'
 const getHub=()=>notifications.normalize(state.activityCenter170)
 const announce=()=>document.dispatchEvent(new Event('activity-center170:updated'))
 function changedOwner(){
  if(owner===state.active&&accountState===state)return
  owner=state.active;accountState=state;filter='all';hideConflicts=false;expanded=false
 }
 function normalizeItem(raw,source){
  const schedule=Array.isArray(raw.schedule)?raw.schedule.map(s=>({...s})):raw.schedule&&typeof raw.schedule==='object'?[{...raw.schedule}]:[]
  if(!schedule.length&&Number.isInteger(raw.day)&&raw.startTime&&raw.endTime){
   schedule.push({day:raw.day,start:raw.startTime,end:raw.endTime,from:raw.eventFrom||raw.first?.slice(0,10),to:raw.eventTo||raw.last?.slice(0,10)})
  }
  // A same-day, explicitly timed school session is already used by weeklyRows29.
  // Multi-day operation periods and application periods are never appointments.
  if(!schedule.length&&source==='school'&&raw.first?.slice(0,10)===raw.last?.slice(0,10)){
   const start=raw.first?.slice(11,16),end=raw.last?.slice(11,16)
   if(start&&end&&start>'00:00'&&end>start)schedule.push({date:raw.first.slice(0,10),start,end})
  }
  const category=/자격증|어학/.test(raw.activityCategory||raw.category||raw.type||'')?'자격증·어학':
   raw.activityCategory|| (source==='school'?'교내 비교과':raw.type==='특강'?'특강':'교외활동')
  const scheduleType=['fixed','flexible','online','weekend'].includes(raw.scheduleType)?raw.scheduleType:schedule.length?'fixed':undefined
  let deadline=raw.deadline||raw.end
  if(source==='school'&&raw.last&&Date.parse(raw.last)<Date.parse(deadline))deadline=raw.last
  return {id:raw.id,name:raw.name,source,category,scheduleType,schedule,deadline,
   tags:array(raw.tags),keywords:array(raw.keywords),tracks:array(raw.targetTracks||raw.eligibleTracks?.length&&raw.eligibleTracks||raw.tracks),
   targetGrades:array(raw.targetGrades),points:Number.isFinite(raw.expectedPoints)?raw.expectedPoints:Number.isFinite(raw.points)?raw.points:null,
   areas:array(raw.areas||raw.recognitionAreas),workload:raw.workload,durationDays:raw.durationDays,
   closed:raw.closed===true||raw.listed===false||['CLOSED','closed'].includes(raw.status)||raw.state==='closed',
   org:raw.org||raw.department||'',url:raw.url||'',eligibility:raw.eligibility||raw.target||'지원 자격은 공고 원문에서 확인하세요.',raw}
 }
 function sourceItems(){
  const school=typeof NOTICE_ROWS==='undefined'?PROGRAMS:NOTICE_ROWS
  const external=typeof careerFeed69!=='undefined'?careerFeed69?.feed17?.()?.rows||[]:[]
  const found=new Map()
  for(const raw of school||[])if(raw?.id&&raw?.name)found.set(raw.id,normalizeItem(raw,'school'))
  for(const raw of external){
   if(!raw?.id||!raw?.name||careerFeed69?.url17&&!careerFeed69.url17(raw))continue
   if(raw.minStudy&&Number(state.profile.studyTerm)<raw.minStudy)continue
   found.set(raw.id,normalizeItem(raw,'external'))
  }
  return [...found.values()]
 }
 // Keep open sessions aware of server-synced notices. Reuse the public feeds;
 // this never scrapes a source in the browser or writes to a student's ledger.
 async function refreshFeeds(){
  if(feedLoading||document.hidden||typeof fetch!=='function'||typeof campusStore==='undefined'||campusStore.data.trial||Date.now()-lastFeedSync<15*60000)return
  lastFeedSync=Date.now()
  feedLoading=(async()=>{
   const results=await Promise.allSettled(['/api/v1/public/programs','/api/v1/public/external-activities'].map(async url=>{
    const response=await fetch(url,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000)})
    if(!response.ok)throw Error('Activity feed unavailable')
    return response.json()
   }))
   const school=results[0].status==='fulfilled'?results[0].value:null
   if(Array.isArray(school?.programs)&&(!school.stale||school.programs.length)&&school.programs.every(p=>/^XP[1-9]\d{0,9}$/.test(p.id)&&p.url==='https://hsportal.hansung.ac.kr/ko/program/all/view/'+p.id.slice(2))){
    const rows=school.programs.map(p=>({...p,listed:true})),ids=new Set(rows.map(p=>p.id))
    for(const row of NOTICE_ROWS)if(!ids.has(row.id)){row.listed=false;row.state='closed'}
    for(const row of rows){
     const existing=NOTICE_ROWS.find(p=>p.id===row.id)
     if(existing)Object.assign(existing,row);else NOTICE_ROWS.push(row)
     PROGRAM_BY_ID[row.id]=existing||row
     if(!catalog[row.id]){
      const course={id:row.id,name:row.name,cr:0,base:'비교과',tracks:[],season:0,pre:[],why:'공식 공고 참고 · 신청 별도',pt:row.points}
      C.push(course);catalog[row.id]=course
     }else Object.assign(catalog[row.id],{name:row.name,pt:row.points})
     const record={code:row.id,name:row.name,kind:'PROGRAM',points:row.points??0,credits:0,baseCategory:'비교과',sourceUrl:row.url,
      tracks:[],offeredTerms:[],perTrack:{},prerequisites:[],verified:false,demo:false,retired:row.state==='closed',notice:true,
      open:row.state==='snapshot-open',ends:row.end,operationEnds:row.last}
     const stored=campusStore.real.get(row.id)
     if(stored)Object.assign(stored,record);else{campusStore.real.set(row.id,record);campusStore.data.items.push(record)}
    }
    PROGRAMS.splice(0,PROGRAMS.length,...NOTICE_ROWS.filter(p=>p.listed))
    if(typeof NOTICE_META!=='undefined')Object.assign(NOTICE_META,{syncedAt:school.syncedAt,stale:school.stale})
   }
   const external=results[1].status==='fulfilled'?results[1].value:null
   if(Array.isArray(external?.rows)&&external.rows.every(row=>careerFeed69.url17(row))&&(!external.stale||external.rows.length))campusStore.data.externalFeed=external
   queueRefresh()
  })().catch(()=>{}).finally(()=>{feedLoading=null})
  return feedLoading
 }
 function snapshot(now=Date.now()){
  changedOwner()
  const p=plan(),hub=getHub(),items=sourceItems(),byId=new Map(items.map(x=>[x.id,x]))
  const records=typeof careerFeed69!=='undefined'?careerFeed69?.outsideRows17?.(p)||state.outside17||[]:state.outside17||[]
  const completedIds=new Set(state.history.filter(r=>r.status==='done').map(r=>r.code))
  const normalizeName=s=>String(s||'').normalize('NFKC').replace(/\s/g,'').toLowerCase()
  for(const r of records)if(r.done){
   if(r.externalId)completedIds.add(r.externalId)
   for(const x of items)if(x.source==='external'&&normalizeName(x.name)===normalizeName(r.name))completedIds.add(x.id)
  }
  for(const item of items)item.completed=completedIds.has(item.id)
  const courseMap=new Map()
  for(const r of [...state.history,...p.entries]){
   const c=catalog[r.code],record=state.history.find(x=>x.code===r.code&&x.term===r.term),s=record?.status||status(r)
   if(!c?.cr||r.grade==='F'||record?.grade==='F'||!['done','doing'].includes(s))continue
   if(s==='doing'&&r.term!==state.profile.current)continue
   if(s==='done'&&r.term>state.profile.current)continue
   const existing=courseMap.get(r.code)
   if(existing?.status==='doing')continue
   courseMap.set(r.code,{id:r.code,name:c.name,tags:array(c.tags),keywords:array(c.keywords),field:array(c.tracks).join(' '),credits:c.cr,status:s})
  }
  const courses=[...courseMap.values()]
  const weekly=typeof openCourse58==='function'?openCourse58.activityContext170?.()||{}:{}
  const classes=weekly.classes||[],events=(weekly.events||[]).filter(e=>e.start!==null&&e.end!==null)
  const participatingIds=new Set([
   ...p.entries.filter(e=>!catalog[e.code]?.cr&&!['failed','cancelled','done'].includes(status(e))).map(e=>e.code),
   ...state.history.filter(e=>!catalog[e.code]?.cr&&e.status==='doing').map(e=>e.code),
   ...records.filter(e=>!e.done).map(e=>e.externalId).filter(Boolean),
   ...(p.external17||[]).filter(e=>!completedIds.has(e.id)).map(e=>e.id),
   ...events.map(e=>e.activityId).filter(Boolean)
  ])
  // Older manual participation records have a name but no external ID.
  // Resolve only an unambiguous exact normalized name; never guess by keyword.
  for(const record of records)if(!record.done&&!record.externalId){
   const matches=items.filter(item=>item.source==='external'&&normalizeName(item.name)===normalizeName(record.name))
   if(matches.length===1)participatingIds.add(matches[0].id)
  }
  for(const id of completedIds)participatingIds.delete(id)
  // Planned sessions participate in conflict checks even without a manual event.
  for(const id of participatingIds){
   const item=byId.get(id)
   if(!item||events.some(e=>e.activityId===id))continue
   for(const slot of item.schedule)events.push({...slot,id:'planned:'+id,activityId:id,title:item.name,kind:'activity'})
  }
  let pointRow=null,missingAreas=[]
  if(state.setupDone){
   const model=requirementModel(p)
   pointRow=model.rows.find(r=>r.id==='points')
   missingAreas=model.rows.filter(r=>r.id!=='points'&&!r.unknown&&r.short>0&&/어학|자격|인증|봉사/.test(r.label||'')).map(r=>r.label)
  }
  const verified=!!(pointRow&&Number.isFinite(pointRow.target)&&pointRow.target>0&&!pointRow.unknown)
  const career=p.career68||{}
  const context={now,classes,events,courses,careerKeywords:[p.aim||state.profile.goal,p.job35,career.goal,career.area,
   career.kind98==='split'?career.goal2:'',career.kind98==='split'?career.area2:''].filter(x=>typeof x==='string'&&x.trim()),
   tracks:p.tracks.filter(Boolean),grade:Math.min(4,Math.max(1,Math.ceil(Math.floor(Number(state.profile.studyTerm||1))/2))),
   currentCredits:courses.filter(c=>c.status==='doing').reduce((n,c)=>n+c.credits,0),
   missingPoints:verified?Math.max(0,pointRow.target-pointRow.earned):null,missingAreas,
   completedIds:[...completedIds],dismissedIds:hub.dismissed,tagPreferences:hub.tagPreferences}
  const recommendations=engine.rankActivities(items,context)
  const conflicts=[]
  for(const id of participatingIds){
   const known=byId.get(id),own=events.filter(e=>e.activityId===id)
   if(!known&&!own.length)continue
   const item={...(known||{id,name:own[0].title}),schedule:own.length?own:known.schedule,scheduleType:'fixed'}
   const analysis=engine.analyzeSchedule(item,context),conflict=analysis?.conflict
   if(!conflict)continue
   const signature=conflict.items.map(c=>[c.id,c.date,c.day,c.start,c.end].join(',')).sort().join(';')
   conflicts.push({targetId:id,title:item.name,triggerKey:'plan:'+signatureKey(p.id)+'|'+signatureKey(signature),
    body:conflict.items.map(c=>c.title).filter((x,i,a)=>a.indexOf(x)===i).slice(0,2).join('·')+' 일정과 '+conflict.minutes+'분 겹쳐요. 개인시간표에서 확인하세요.'})
  }
  return {items,recommendations,context,conflicts,hub,participatingIds:[...participatingIds],
   bookmarkedIds:[...new Set([...hub.bookmarks,...(state.programFavorites||[])])],pointsTarget:verified?pointRow.target:null,
   timetableReady:weekly.ready,timetableFailed:weekly.failed}
 }
 function queueRefresh(){
  if(queued)return
  queued=true
  queueMicrotask(()=>{queued=false;refresh()})
 }
 function fitWorkspaceHub(body,hub){
  const budget=256*1024-4096-notifications.bytes({...body,activityCenter170:undefined})
  return notifications.fit(hub,Math.min(notifications.LIMITS.bytes,budget))
 }
 function prepareSave(body){
  if(!body?.activityCenter170)return body
  const fitted=fitWorkspaceHub(body,body.activityCenter170)
  if(!fitted)throw Error('계정 저장 공간이 부족해 기존 기록을 보호합니다.')
  body.activityCenter170=fitted
  return body
 }
 function commitHub(next,{message='',created=[],quiet=false}={}){
  if(!state.setupDone){toast('내 정보를 등록하면 관심 활동과 알림을 저장할 수 있어요.');return false}
  if(!notifications.valid(next)){toast('알림 저장 형식을 확인해 주세요.');return false}
  // The API limit covers the entire account workspace, including existing
  // activity notes. Keep the dedupe ledger and academic data intact under it.
  const fitted=fitWorkspaceHub(state,next)
  if(!fitted){
   if(!quiet){
    const error='저장 공간이 부족해 알림 변경을 보류했어요. 기존 기록은 유지됩니다.'
    if(typeof ActivityNotificationUI170!=='undefined'&&ActivityNotificationUI170.reportError)ActivityNotificationUI170.reportError(error);else toast(error)
   }
   return false
  }
  next=fitted
  created=created.filter(n=>next.notifications.some(saved=>saved.id===n.id))
  const previous=state.activityCenter170
  state.activityCenter170=next
  if(!persist()){
   if(previous===undefined)delete state.activityCenter170;else state.activityCenter170=previous
   return false
  }
  announce();queueRefresh()
  const flush=typeof campusStore==='undefined'?Promise.resolve():campusStore.flush()
  void flush.then(()=>{
   if(message)toast(message)
   if(created.length&&typeof ActivityNotificationUI170!=='undefined'&&!(typeof campusStore!=='undefined'&&campusStore.data.trial))ActivityNotificationUI170.deliver(created)
  }).catch(()=>{
   const message='알림 변경을 서버에 저장하지 못했어요. 현재 탭의 변경은 유지됩니다.'
   if(typeof ActivityNotificationUI170!=='undefined'&&ActivityNotificationUI170.reportError)ActivityNotificationUI170.reportError(message)
   else toast(message)
  })
  return true
 }
 function refresh(){
  if(refreshing||!state.setupDone)return
  refreshing=true
  try{
   if(typeof openCourse58!=='undefined')void openCourse58.loadActivityContext170?.()
   const current=snapshot(),next=notifications.update({userId:userId(),hub:current.hub,items:current.items,
    recommendations:current.recommendations,bookmarkedIds:current.bookmarkedIds,participatingIds:current.participatingIds,
    conflicts:current.conflicts,missingPoints:current.context.missingPoints,pointsTarget:current.pointsTarget,now:current.context.now})
   if(JSON.stringify(next.hub)!==JSON.stringify(state.activityCenter170))commitHub(next.hub,{created:next.created,quiet:true})
   else announce()
   refreshSection()
  }finally{refreshing=false}
 }
 function refreshSection(){
  for(const target of document.querySelectorAll('[data-activity170-root]')){
   const content=section()
   const revision=content.match(/data-activity170-revision="([^"]+)"/)?.[1]
   if(target.getAttribute('data-activity170-revision')!==revision)target.outerHTML=content
  }
 }
 function badges(result){
  if(!result)return ''
  const reasons=result.reasons.slice(0,3)
  const title=result.conflict?result.conflict.items.map(c=>c.title+' · '+c.minutes+'분').join(' / '):''
  return '<div class="activity170-reasons">'+reasons.map(reason=>'<span'+(result.conflict&&/겹|충돌/.test(reason)?' class="is-conflict" title="'+h(title)+'"':'')+'>'+h(reason)+'</span>').join('')+'</div>'
 }
 function card(result,current){
  const item=result.item,bookmarked=current.bookmarkedIds.includes(item.id),participating=current.participatingIds.includes(item.id)
  const end=engine.activityDeadline(item.deadline),days=Number.isFinite(end)?Math.round((Date.parse(engine.activityDay(end))-Date.parse(engine.activityDay(current.context.now)))/dayMs):null
  const due=days===null?'마감일 확인':days===0?'오늘 마감':'D-'+days
  const button=(action,label,extra='')=>'<button type="button" class="btn sm" data-activity170="'+action+'" data-id="'+h(item.id)+'" '+extra+'>'+label+'</button>'
  return '<article class="activity170-card" data-activity170-id="'+h(item.id)+'">'+
   '<div class="activity170-meta"><span>'+h(item.category)+'</span><span>'+h(due)+'</span></div>'+
   '<h3>'+h(item.name)+'</h3><p>'+h(item.org)+'</p>'+badges(result)+
   (!item.scheduleType?'<p class="activity170-note">활동 시간은 공고 원문에서 확인하세요.</p>':'')+
   '<p class="activity170-note">'+h(item.eligibility)+'</p>'+
   '<div class="activity170-actions">'+button('record',participating?'참여 기록 보기':'참여 기록')+button('schedule','시간표 담기')+
   button('bookmark',bookmarked?'알림 받는 중':'알림 받기','aria-pressed="'+bookmarked+'"')+button('dismiss','관심 없음')+
   (item.url?'<a class="btn sm" href="'+h(item.url)+'" target="_blank" rel="noopener noreferrer">공고 원문 ↗</a>':'')+'</div></article>'
 }
 function section(){
  const current=snapshot(),rows=current.recommendations.filter(r=>{
   if(hideConflicts&&r.conflict)return false
   if(filter==='free')return r.scheduleFit?.known&&r.scheduleFit.available&&!r.conflict
   if(filter==='school')return r.item.source==='school'
   if(filter==='external')return r.item.source==='external'
   return true
  })
  const filters=[['all','전체'],['free','공강 가능'],['school','교내 비교과'],['external','교외활동']]
  const shown=expanded?rows:rows.slice(0,6)
  const fallback=!current.context.classes.length?'<div class="activity170-fallback" role="status"><span>시간표를 등록하면 공강 맞춤 추천이 정확해져요'+
   (current.timetableFailed?' · 수업 정보를 불러오지 못했어요.':'')+'</span><button class="btn sm" type="button" data-action="nav:timetable">시간표 등록</button></div>':''
  const markup='<section class="activity170" data-activity170-root aria-label="시간표·이수 기반 맞춤 활동">'+
   '<div class="activity170-head"><div><h2 class="activity170-title">시간표·이수 기반 맞춤 활동</h2><p>선택한 진로로드맵과 수업, 이수 과목을 함께 살폈어요.</p></div><button class="btn sm activity170-settings-link" type="button" data-activity170="settings">알림 설정</button></div>'+fallback+
   '<div class="activity170-filters" role="group" aria-label="추천 활동 필터">'+filters.map(([value,label])=>'<button type="button" class="btn sm" data-activity170-filter="'+value+'" aria-pressed="'+(filter===value)+'">'+label+'</button>').join('')+
   '<button type="button" class="btn sm" data-activity170="hide-conflicts" aria-pressed="'+hideConflicts+'">충돌 숨기기</button></div>'+
   '<div class="activity170-grid">'+(shown.map(r=>card(r,current)).join('')||'<div class="activity170-empty"><strong>조건에 맞는 추천 활동이 없어요.</strong><p>필터를 바꾸거나 새로운 공고를 기다려 주세요. 시간이 미정인 활동은 공강 가능 목록에 포함하지 않아요.</p></div>')+'</div>'+
   (rows.length>6?'<button type="button" class="btn sm" data-activity170="more" aria-expanded="'+expanded+'">'+(expanded?'접기':'더보기 · '+(rows.length-6)+'개')+'</button>':'')+
   '<p class="activity170-note">실제 신청은 공고 원문에서 진행하세요. 비교과 포인트는 자동 적립되지 않아요.</p></section>'
  return markup.replace('data-activity170-root','data-activity170-root data-activity170-revision="'+signatureKey(markup)+'"')
 }
 function externalRecord(item){
  const current=snapshot(),existing=(state.outside17||[]).find(r=>r.externalId===item.id||r.name===item.name)
  if(existing||current.participatingIds.includes(item.id)){navigate('outside');document.querySelector('.out17-records')?.scrollIntoView({block:'start'});return}
  if((state.outside17||[]).length>=50)return toast('개인 기록은 50개까지 저장할 수 있어요.')
  const before=state.outside17
  state.outside17=[...(before||[]),{name:item.name,externalId:item.id,done:false}]
  if(!save()){if(before===undefined)delete state.outside17;else state.outside17=before;return}
  render();queueRefresh()
  const task=typeof campusStore==='undefined'?Promise.resolve():campusStore.flush()
  void task.then(()=>toast('참여 기록에 추가했어요. 실제 신청은 공고 원문에서 진행하세요.')).catch(()=>toast('참여 기록 서버 저장에 실패했어요. 현재 탭의 기록은 유지됩니다.'))
 }
 function addSchedule(item){
  if(typeof openCourse58==='undefined'||typeof openCourse58.addActivity170!=='function')return
  if(item.source==='school'){
   if(!programPlanned(item.raw)&&!programDone(item.raw)){
    const decision=programPlan61(item.raw)
    if(!decision.can)return toast(decision.reason)
    if(!addCode(item.id,decision.term))return
   }
   openCourse58.addActivity170(item);queueRefresh();return
  }
  if((plan().external17||[]).some(x=>x.id===item.id))return openCourse58.addActivity170(item)
  const terms=ALL_TERMS.filter(t=>visibleTerm13(t,state.profile.current,planBlocked(plan(),t),state.unverifiedGap))
  if(!terms.length)return toast('계획에 추가할 수 있는 학기가 없어요.')
  showModal('교외활동을 로드맵·시간표에 담기','<form id="activity-plan170" data-id="'+h(item.id)+'" data-plan="'+h(plan().id)+'"><h3>'+h(item.name)+'</h3><label for="activity-term170">배치 학기</label><select id="activity-term170" name="term">'+terms.map(t=>'<option value="'+t+'">'+h(calendarLabel(t))+'</option>').join('')+'</select><p>로드맵에 담은 뒤 실제 활동 날짜와 시간을 입력할 수 있어요. 실제 신청은 공고 원문에서 진행하세요.</p><button class="btn primary" type="submit">담고 일정 입력</button></form>')
 }
 function openTarget(notification){
  if(notification.type==='conflict'){
   const key=notification.triggerKey?.match(/^plan:([^|]+)\|/)?.[1],target=state.plans.find(p=>signatureKey(p.id)===key)
   if(key&&!target){toast('이 알림의 계획이 삭제됐어요. 현재 개인시간표를 보여드릴게요.')}
   if(target&&target.id!==state.active){state.active=target.id;save()}
   navigate('timetable');return
  }
  if(notification.type==='reminder'){programTab='recommend';navigate('activity');return}
  const item=sourceItems().find(x=>x.id===notification.targetId)
  if(item?.source==='school'){navigate('activity');programDetail61(item.raw);return}
  navigate('outside')
  if(!item)return
  showModal(item.name,'<p>'+h(item.org)+'</p><p>'+h(item.eligibility)+'</p><p>실제 신청은 공고 원문에서 진행하세요. 비교과 포인트는 자동 적립되지 않아요.</p>'+
   (item.url?'<a class="btn primary" href="'+h(item.url)+'" target="_blank" rel="noopener noreferrer">공고 원문 ↗</a>':''))
 }
 document.addEventListener('click',event=>{
  const chip=event.target.closest('[data-activity170-filter]'),button=event.target.closest('[data-activity170]')
  if(chip){filter=chip.dataset.activity170Filter;expanded=false;refreshSection();document.querySelector('[data-activity170-filter="'+filter+'"]')?.focus({preventScroll:true});return}
  if(!button)return
  const action=button.dataset.activity170
  if(action==='settings')return typeof ActivityNotificationUI170!=='undefined'&&ActivityNotificationUI170.openSettings()
  if(action==='more'){expanded=!expanded;refreshSection();document.querySelector('[data-activity170="more"]')?.focus({preventScroll:true});return}
  if(action==='hide-conflicts'){hideConflicts=!hideConflicts;refreshSection();document.querySelector('[data-activity170="hide-conflicts"]')?.focus({preventScroll:true});return}
  const item=sourceItems().find(x=>x.id===button.dataset.id)
  if(!item)return
  if(action==='bookmark'){
   const hub=getHub(),school=state.programFavorites||[],checked=hub.bookmarks.includes(item.id)||school.includes(item.id),oldFavorites=state.programFavorites
   hub.bookmarks=checked||item.source==='school'?hub.bookmarks.filter(id=>id!==item.id):[...hub.bookmarks,item.id]
   if(item.source==='school')state.programFavorites=checked?school.filter(id=>id!==item.id):[...new Set([...school,item.id])]
   if(!commitHub(hub,{message:checked?'활동 알림을 해제했어요.':'마감 알림을 받을 관심 활동에 담았어요.'})){
    if(oldFavorites===undefined)delete state.programFavorites;else state.programFavorites=oldFavorites
   }
   refreshSection();return
  }
  if(action==='dismiss'){
   const hub=getHub()
   if(!hub.dismissed.includes(item.id))hub.dismissed.push(item.id)
   for(const tag of engine.activityTags(item))hub.tagPreferences[tag]=Math.max(-1,(hub.tagPreferences[tag]||0)-.25)
   if(commitHub(notifications.normalize(hub),{message:'추천에서 제외했어요. 비슷한 주제의 추천도 줄일게요.'}))refreshSection()
   return
  }
  if(action==='schedule')return addSchedule(item)
  if(action==='record'){
   if(item.source==='external')externalRecord(item)
   else if(programPlanned(item.raw)||programDone(item.raw))programDetail61(item.raw)
   else programAdd61(item.raw)
   queueRefresh()
  }
 })
 document.addEventListener('submit',event=>{
  const form=event.target
  if(form.id!=='activity-plan170')return
  event.preventDefault()
  const item=sourceItems().find(x=>x.id===form.dataset.id),p=plan(),term=Number(form.elements.term.value)
  if(!item||p.id!==form.dataset.plan||!visibleTerm13(term,state.profile.current,planBlocked(p,term),state.unverifiedGap)||!ALL_TERMS.includes(term))return toast('배치 학기를 다시 확인해 주세요.')
  const deadline=engine.activityDeadline(item.deadline)
  if(deadline!==null&&deadline<=Date.now())return toast('모집이 마감됐어요. 공고 원문을 확인하세요.')
  const old=p.external17||[]
  if(old.length>=100)return toast('계획별 교외활동은 100개까지 담을 수 있어요.')
  if(!old.some(x=>x.id===item.id))p.external17=[...old,{id:item.id,name:item.name,org:item.org,url:item.url,term}]
  if(!save()){p.external17=old;return}
  closeModal();render();openCourse58.addActivity170(item);queueRefresh()
 })
 document.addEventListener('activity-schedule170:changed',queueRefresh)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){queueRefresh();void refreshFeeds()}})
 // All existing save/plan/history/navigation flows finish through render().
 const previousRender=render
 render=function(...args){const result=previousRender(...args);queueRefresh();return result}
 setInterval(()=>{if(document.hidden)return;const minute=Math.floor(Date.now()/60000);if(minute===lastMinute)return;lastMinute=minute;queueRefresh();void refreshFeeds()},60000)
 const boot=()=>{lastFeedSync=Date.now();if(state.setupDone){if(typeof openCourse58!=='undefined')void openCourse58.loadActivityContext170?.();queueRefresh()}}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else setTimeout(boot,0)
 return {getHub,commitHub,snapshot,section,badges,openTarget,refresh:queueRefresh,normalizeItem,userId,prepareSave}
})()
