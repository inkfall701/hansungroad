// All tuning lives here. Scores use actual supplied evidence; missing schedules
// never become an assertion that a student is free. Callers supply context.now.
export const RECOMMENDATION_WEIGHTS=Object.freeze({schedule:30,courses:25,career:20,gaps:15,urgency:10})
export const RECOMMENDATION_THRESHOLDS=Object.freeze({
 deadlineMinDays:3,deadlineMaxDays:21,heavyCredits:18,veryHeavyCredits:21,
 longActivityDays:30,preferenceStep:0.12,preferenceFloor:0.55,maxReasons:3,
 scheduleClassConflict:0,scheduleActivityConflict:0.1,scheduleFlexible:0.9,
 scheduleOnline:0.7,scheduleWeekend:0.65,scheduleUnknown:0.35,scheduleNoCalendar:0.4,
 careerKeywordShare:0.6,careerTrackShare:0.4,pointContributionBase:0.5,
 deadlineSoonFactor:0.65,deadlineMediumDays:45,deadlineMediumFactor:0.55,
 deadlineFarFactor:0.25,deadlineUnknownFactor:0.35,heavyLoadPenalty:0.2,veryHeavyLoadPenalty:0.3
})

function createRecommendation170(weights,thresholds){
 const DAY=86400000,KST=32400000,names=['월','화','수','목','금','토','일']
 const list=v=>Array.isArray(v)?v:[],strings=v=>typeof v==='string'?[v]:list(v).filter(x=>typeof x==='string')
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),number=(n,fallback=0)=>typeof n==='number'&&Number.isFinite(n)?n:fallback
 const text=v=>typeof v==='string'?v.normalize('NFKC').toLowerCase().trim():''
 const unique=a=>[...new Set(a)],short=(s,n=18)=>s.length>n?s.slice(0,n-1)+'…':s
 const stop=new Set(['활동','프로그램','비교과','교외활동','대외활동','공모전','특강','참여','신청','모집','지원','대학생','학생','대상','관련','과정','교육','기초','이해','실습','the','and','for','of'])
 const atomic=new Set(['웹','앱','법','c','r'])
 const aliases={ai:'인공지능',artificialintelligence:'인공지능',web:'웹',data:'데이터',software:'소프트웨어',security:'보안',english:'영어',machinelearning:'머신러닝',ux:'사용자경험'}
 function tokens(values){
  return unique(strings(values).flatMap(v=>text(v).split(/[^\p{L}\p{N}+#.]+/u)).map(v=>aliases[v]||v).filter(v=>(v.length>1||atomic.has(v))&&!/^\d+$/.test(v)&&!stop.has(v)))
 }
 function matches(a,b){
  return a===b||(/[가-힣]/u.test(a)&&/[가-힣]/u.test(b)&&(Math.min(a.length,b.length)>=2||atomic.has(a)||atomic.has(b))&&(a.includes(b)||b.includes(a)))
 }
 function matchRatio(need,have){return need.length?need.filter(a=>have.some(b=>matches(a,b))).length/need.length:0}
 function activityTags(item={}){
  const explicit=tokens([...strings(item.tags),...strings(item.keywords)])
  return explicit.length?explicit:tokens(item.name)
 }
 function validDay(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false
  const n=Date.parse(value+'T00:00:00Z')
  return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===value
 }
 function activityDay(value){
  const n=number(value,0),d=new Date(n+KST)
  return Number.isFinite(+d)?d.toISOString().slice(0,10):'1970-01-01'
 }
 function activityDeadline(value){
  if(typeof value==='number')return Number.isFinite(+new Date(value))?value:null
  if(typeof value!=='string'||!validDay(value.slice(0,10)))return null
  if(value.length===10)return Date.parse(value+'T23:59:59.999+09:00')
  if(!/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)?$/.test(value))return null
  const n=Date.parse(value+(/(?:Z|[+-]\d\d:\d\d)$/.test(value)?'':'+09:00'))
  return Number.isFinite(n)?n:null
 }
 function minutes(value,end=false){
  if(typeof value==='number')return Number.isInteger(value)&&value>=0&&value<=(end?1440:1439)?value:null
  if(typeof value!=='string')return null
  if(end&&value==='24:00')return 1440
  if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value))return null
  const [h,m]=value.split(':').map(Number);return h*60+m
 }
 const weekday=date=>(new Date(date+'T00:00:00Z').getUTCDay()+6)%7
 function slot(raw){
  if(!raw||typeof raw!=='object')return null
  const start=minutes(raw.start??raw.startTime),end=minutes(raw.end??raw.endTime,true)
  const date=validDay(raw.date)?raw.date:null
  let day=Number.isInteger(raw.day)&&raw.day>=0&&raw.day<7?raw.day:null
  if(day===null&&typeof raw.day==='string')day=names.indexOf(raw.day.replace('요일',''))
  if(date)day=weekday(date)
  if(start===null||end===null||start>=end||day===null||day<0)return null
  if(raw.date&&!date||raw.from&&!validDay(raw.from)||raw.to&&!validDay(raw.to))return null
  const from=date||raw.from||'',to=date||raw.to||''
  if(from&&to&&from>to)return null
  return {...raw,date,day,start,end,from,to,excludedDates:unique(strings(raw.excludedDates).filter(validDay))}
 }
 function firstOccurrence(a,b,now){
  if(a.day!==b.day)return null
  const today=activityDay(now),from=[today,a.from,b.from].filter(Boolean).sort().at(-1)
  const to=[a.to,b.to].filter(Boolean).sort()[0]||'9999-12-31'
  if(from>to)return null
  let date=a.date||b.date
  if(a.date&&b.date&&a.date!==b.date)return null
  if(date){if(date<from||date>to)return null}
  else{
   const delta=(a.day-weekday(from)+7)%7
   const d=new Date(Date.parse(from+'T00:00:00Z')+delta*DAY)
   if(!Number.isFinite(+d))return null
   date=d.toISOString().slice(0,10)
  }
  const excluded=new Set([...a.excludedDates,...b.excludedDates])
  // Follow the timetable's explicit cancelled/holiday dates. A recurring slot
  // can resume the next week, whereas a single-date appointment cannot move.
  for(let skipped=0;skipped<=excluded.size+1;skipped++){
   if(date>to||weekday(date)!==a.day)return null
   const endOfOverlap=Date.parse(date+'T00:00:00+09:00')+Math.min(a.end,b.end)*60000
   if(!excluded.has(date)&&endOfOverlap>now)return date
   if(a.date||b.date)return null
   date=new Date(Date.parse(date+'T00:00:00Z')+7*DAY).toISOString().slice(0,10)
  }
  return null
 }
 function scheduleRows(item){
  if(Array.isArray(item.schedule))return item.schedule
  if(item.schedule&&typeof item.schedule==='object')return [item.schedule]
  // Explicit optional meeting fields only. Application start/end and operating
  // first/last are deliberately not interpreted as appointments here.
  if(item.day!==undefined||item.date)return [{day:item.day,date:item.date,start:item.startTime,end:item.endTime,from:item.scheduleFrom,to:item.scheduleTo}]
  return []
 }
 function calendar(context,now){
  const rows=[]
  for(const [field,kind] of [['classes','class'],['events','activity']]){
   for(const value of list(context[field])){
    const s=slot(value)
    if(s&&firstOccurrence(s,s,now))rows.push({...s,kind})
   }
  }
  return rows
 }
 function unionMinutes(items){
  let total=0
  for(const date of unique(items.map(x=>x.date))){
   let end=-1
   for(const x of items.filter(x=>x.date===date).sort((a,b)=>a.start-b.start||a.end-b.end)){
    total+=Math.max(0,x.end-Math.max(end,x.start));end=Math.max(end,x.end)
   }
  }
  return total
 }
 function analyzeSchedule(item={},context={}){
  const now=number(context.now),raw=scheduleRows(item),valid=raw.map(slot).filter(Boolean)
  const sessions=valid.filter(s=>firstOccurrence(s,s,now)),obligations=calendar(context,now)
  const complete=raw.length>0&&valid.length===raw.length&&sessions.length>0,seen=new Set(),overlaps=[]
  const baseId=v=>String(v||'').replace(/^ext\./,'')
  for(const a of sessions)for(const b of obligations){
   if(b.kind==='activity'&&[b.activityId,b.programId].some(id=>id&&baseId(id)===baseId(item.id)))continue
   const start=Math.max(a.start,b.start),end=Math.min(a.end,b.end)
   if(start>=end)continue
   const date=firstOccurrence(a,b,now)
   if(!date)continue
   const key=[b.kind,b.id||b.code||b.title,date,start,end].join('|')
   if(seen.has(key))continue;seen.add(key)
   overlaps.push({id:String(b.id||b.code||''),title:String(b.title||b.name||'등록된 일정'),kind:b.kind,date,day:a.day,start,end,minutes:end-start})
  }
  overlaps.sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start||a.title.localeCompare(b.title,'ko'))
  if(overlaps.length){
   const total=unionMinutes(overlaps),hasClassConflict=overlaps.some(x=>x.kind==='class'),hasActivityConflict=overlaps.some(x=>x.kind==='activity')
   const conflict={minutes:total,hasClassConflict,hasActivityConflict,items:overlaps}
   const duration=total%60===0?(total/60)+'시간':total+'분'
   const kind=hasClassConflict?'수업': '담은 활동'
   const title=overlaps.find(x=>x.kind===(hasClassConflict?'class':'activity')).title
   return {factor:hasClassConflict?thresholds.scheduleClassConflict:thresholds.scheduleActivityConflict,conflict,scheduleFit:{known:complete,available:false,kind:'conflict'},reasons:[kind+'과 '+duration+' 겹침 · '+short(title,14)]}
  }
  const type=item.scheduleType
  if(complete&&obligations.length){
   const a=sessions[0],active=obligations.filter(b=>firstOccurrence(a,b,now))
   const classes=active.filter(b=>b.kind==='class'),weekend=sessions.every(s=>s.day>=5)
   const allFree=sessions.every(s=>!obligations.some(b=>b.kind==='class'&&firstOccurrence(s,b,now)))
   const hasApplicableClasses=obligations.some(b=>b.kind==='class'&&sessions.some(s=>{
    const first=s.date||firstOccurrence(s,s,now),last=s.date||s.to||first
    return (!b.from||b.from<=last)&&(!b.to||b.to>=first)
   }))
   const reason=weekend?'주말 시간대와 맞음':allFree&&hasApplicableClasses?names[a.day]+'요일 공강과 맞음':classes.length?names[a.day]+'요일 빈 시간대와 맞음':'등록된 일정과 겹치지 않음'
   return {factor:1,conflict:null,scheduleFit:{known:true,available:true,kind:weekend?'weekend':allFree&&hasApplicableClasses?'free-day':'gap'},reasons:[reason]}
  }
  if(!raw.length&&type==='flexible')return {factor:thresholds.scheduleFlexible,conflict:null,scheduleFit:{known:true,available:true,kind:'flexible'},reasons:['기간 내 자율 참여 가능']}
  if(!raw.length&&type==='online')return {factor:thresholds.scheduleOnline,conflict:null,scheduleFit:{known:false,available:false,kind:'online'},reasons:['비대면 활동 · 시간 확인']}
  if(!raw.length&&type==='weekend')return {factor:thresholds.scheduleWeekend,conflict:null,scheduleFit:{known:false,available:false,kind:'weekend'},reasons:['주말·저녁 활동 · 시간 확인']}
  if(complete)return {factor:thresholds.scheduleNoCalendar,conflict:null,scheduleFit:{known:true,available:false,kind:'no-timetable'},reasons:['시간표 등록 후 공강 확인']}
  return {factor:thresholds.scheduleUnknown,conflict:null,scheduleFit:{known:false,available:false,kind:'unknown'},reasons:['세부 일정 확인 필요']}
 }
 function courseMatch(tags,context){
  const courses=list(context.courses).filter(c=>c&&(!c.status||['doing','done','current','completed'].includes(c.status)))
  const related=courses.map(c=>({name:String(c.name||''),current:['doing','current'].includes(c.status),
   words:tokens([c.name,c.field,...strings(c.tags),...strings(c.keywords)])})).map(c=>({...c,ratio:matchRatio(tags,c.words)})).filter(c=>c.ratio>0)
  related.sort((a,b)=>Number(b.current)-Number(a.current)||b.ratio-a.ratio||a.name.localeCompare(b.name,'ko'))
  const ratio=matchRatio(tags,related.flatMap(c=>c.words))
  return {factor:ratio,reason:related.length?unique(related.map(c=>short(c.name))).slice(0,2).join('·')+' 연관':''}
 }
 function careerMatch(item,tags,context){
  const goals=tokens(context.careerKeywords),tracks=strings(context.tracks).filter(Boolean),target=strings(item.tracks)
  const matched=tracks.filter(t=>target.some(x=>matches(text(t),text(x))))
  const trackFactor=matched.length?1:matchRatio(tags,tokens(tracks))
  const goalFactor=matchRatio(tags,goals),parts=[]
  if(goals.length)parts.push([goalFactor,thresholds.careerKeywordShare])
  if(tracks.length)parts.push([trackFactor,thresholds.careerTrackShare])
  const factor=parts.length?parts.reduce((n,[v,w])=>n+v*w,0)/parts.reduce((n,[,w])=>n+w,0):0
  return {factor,reason:matched.length?short(matched[0],20)+' 트랙과 연관':goalFactor?'선택한 진로 목표와 연관':trackFactor?'선택한 트랙 분야와 연관':''}
 }
 function gapMatch(item,tags,context){
  const missing=number(context.missingPoints),points=number(item.points),canCredit=['교내 비교과','자격증·어학','특강'].includes(item.category)
  const pointFactor=canCredit&&missing>0&&points>0?thresholds.pointContributionBase+(1-thresholds.pointContributionBase)*clamp(points/missing):0
  const areas=tokens(context.missingAreas),covered=tokens([...strings(item.areas),...tags])
  const areaFactor=canCredit?matchRatio(areas,covered):0
  return {factor:Math.max(pointFactor,areaFactor),reason:pointFactor?'비교과 포인트 보완':areaFactor?'부족한 '+short(strings(context.missingAreas).find(a=>matchRatio(tokens(a),covered)>0)||'인정',15)+' 영역 준비':''}
 }
 function urgency(item,context,now){
  const end=activityDeadline(item.deadline),days=end===null?null:Math.round((Date.parse(activityDay(end))-Date.parse(activityDay(now)))/DAY)
  let factor=days===null?thresholds.deadlineUnknownFactor:days>=thresholds.deadlineMinDays&&days<=thresholds.deadlineMaxDays?1:days>=0&&days<thresholds.deadlineMinDays?thresholds.deadlineSoonFactor:days<=thresholds.deadlineMediumDays?thresholds.deadlineMediumFactor:thresholds.deadlineFarFactor
  const heavy=number(context.currentCredits)>=thresholds.heavyCredits&&(item.workload==='high'||number(item.durationDays)>=thresholds.longActivityDays)
  if(heavy)factor-=number(context.currentCredits)>=thresholds.veryHeavyCredits?thresholds.veryHeavyLoadPenalty:thresholds.heavyLoadPenalty
  return {factor:clamp(factor),reason:days!==null&&days>=0&&days<=thresholds.deadlineMaxDays?(days===0?'오늘 마감': '마감 D-'+days)+(days>=3?' · 준비 기간 있음':' · 신청 일정 확인'):heavy?'이번 학기 학점 부담 확인':''}
 }
 function preference(tags,context){
  const entries=context.tagPreferences&&typeof context.tagPreferences==='object'?Object.entries(context.tagPreferences):[]
  const penalties=entries.filter(([key,value])=>Number.isFinite(value)&&value<0&&tokens(key).some(a=>tags.some(b=>matches(a,b)))).map(([,v])=>v)
  // Feedback reduces each weighted component proportionally, so the breakdown
  // still sums to the total. The multiplier is returned for explainability.
  return penalties.length?clamp(1+penalties.reduce((a,b)=>a+b,0)/penalties.length*thresholds.preferenceStep,thresholds.preferenceFloor,1):1
 }
 function roundedBreakdown(raw){
  const entries=Object.entries(raw),target=Math.round(entries.reduce((n,[,v])=>n+v,0)),out=Object.fromEntries(entries.map(([k,v])=>[k,Math.floor(v)]))
  let remaining=target-Object.values(out).reduce((a,b)=>a+b,0)
  for(const [key] of [...entries].sort((a,b)=>(b[1]%1)-(a[1]%1)))if(remaining-->0)out[key]++
  return out
 }
 function rankActivities(items=[],context={}){
  context=context&&typeof context==='object'?context:{}
  // A deterministic epoch fallback keeps this module pure and safe even when a
  // caller omits now. Browser adapters always inject their current timestamp.
  const now=number(context.now),hasTimetable=calendar(context,now).length>0
  const totalWeight=Object.entries(weights).reduce((n,[k,v])=>n+(k==='schedule'&&!hasTimetable?0:v),0)
  const effectiveWeights=Object.fromEntries(Object.entries(weights).map(([k,v])=>[k,k==='schedule'&&!hasTimetable?0:v/totalWeight*100]))
  const excluded=new Set([...strings(context.completedIds),...strings(context.dismissedIds)]),seen=new Set(),rows=[]
  for(const item of list(items)){
   if(!item||typeof item!=='object'||typeof item.id!=='string'||!item.id||seen.has(item.id))continue
   seen.add(item.id)
   const deadline=activityDeadline(item.deadline)
   if(item.closed===true||excluded.has(item.id)||deadline!==null&&deadline<=now)continue
   const tags=activityTags(item),schedule=analyzeSchedule(item,context),courses=courseMatch(tags,context),career=careerMatch(item,tags,context),gaps=gapMatch(item,tags,context),time=urgency(item,context,now)
   const preferenceMultiplier=preference(tags,context)
   const factors={schedule:schedule.factor,courses:courses.factor,career:career.factor,gaps:gaps.factor,urgency:time.factor}
   const raw=Object.fromEntries(Object.entries(factors).map(([k,v])=>[k,clamp(v)*effectiveWeights[k]*preferenceMultiplier]))
   const breakdown=roundedBreakdown(raw),score=Object.values(breakdown).reduce((a,b)=>a+b,0)
   const grades=list(item.targetGrades),grade=number(context.grade),gradeMismatch=grade>0&&grades.length>0&&!grades.map(Number).includes(grade)
   const reasons=unique([
    ...(schedule.conflict?schedule.reasons:[]),
    ...(gradeMismatch?['대상 학년 조건 확인']:[]),
    ...(!schedule.conflict&&schedule.scheduleFit.available?schedule.reasons:[]),
    courses.reason,gaps.reason,career.reason,time.reason,
    ...(!schedule.scheduleFit.available&&!schedule.conflict?schedule.reasons:[])
   ].filter(Boolean)).slice(0,thresholds.maxReasons)
   if(reasons.length<2)reasons.push('공고 원문에서 참여 조건 확인')
   rows.push({item,score,breakdown,reasons,conflict:schedule.conflict,scheduleFit:schedule.scheduleFit,effectiveWeights:{...effectiveWeights},preferenceMultiplier})
  }
  return rows.sort((a,b)=>b.score-a.score||Number(!!a.conflict)-Number(!!b.conflict)||(activityDeadline(a.item.deadline)??Infinity)-(activityDeadline(b.item.deadline)??Infinity)||a.item.id.localeCompare(b.item.id,'ko'))
 }
 return Object.freeze({WEIGHTS:Object.freeze({...weights}),THRESHOLDS:Object.freeze({...thresholds}),rankActivities,analyzeSchedule,activityDeadline,activityDay,activityTags})
}

export const ActivityRecommendation170=createRecommendation170(RECOMMENDATION_WEIGHTS,RECOMMENDATION_THRESHOLDS)
export const {rankActivities,analyzeSchedule,activityDeadline,activityDay,activityTags}=ActivityRecommendation170
export function recommendationBrowser170(){
 return 'const ActivityRecommendation170=('+createRecommendation170.toString()+')('+JSON.stringify(RECOMMENDATION_WEIGHTS)+','+JSON.stringify(RECOMMENDATION_THRESHOLDS)+');'
}
