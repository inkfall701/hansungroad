import {degreeGaps89,planDegree89} from './degree-planner.mjs'
// The workspace holds only proposed additions. History remains owned by the student.
export function builderEngine87(env){
 const {catalog,history,source,entry,makeId,current,slots,limit,grade,check,
  offering,identity,areaScore,skill,base,coursePool,credit,matchGoal}=env
 const fixed=history.filter(h=>catalog[h.code]&&['done','doing'].includes(h.status))
  .map(h=>{
   // Comparisons identify the same attempt by its stable ID across plans.
   const old=source.entries?.find(x=>x.code===h.code&&x.term===h.term)
   const fixedEntry=entry(h.code,h.term)
   if(old?.id)fixedEntry.id=old.id
   return {...fixedEntry,assignedTrack:h.assignedTrack||old?.assignedTrack||''}
  })
 const protectedKeys=new Set(fixed.map(e=>identity(e.code)))
 const tracks=source.tracks.slice()
 const blank={id:makeId(),roadmap98:true,tracks,entries:fixed,leave:[...source.leave],post:'',public:false,
  versions:[],appliedEvents:[...(source.appliedEvents||[])]}
 const available=slots(blank).filter(t=>t>=current)
 const terms=available.filter(t=>grade(blank,t)<9)
 const start=terms.find(Number.isInteger)??terms[0]??available[0]
 function planOf(rows,settings){
  const entries=fixed.slice(),external17=[]
  for(const r of rows){
   if(r.kind==='outside'){
    const {id,name,org,url}=r
    external17.push({id,name,org,url,term:r.term})
   }else{
    const x={id:r.id,term:r.term,code:r.code}
    if(r.track)x.assignedTrack=r.track
    entries.push(x)
   }
  }
  return {...blank,entries,external17,name:settings.name.trim(),aim:settings.goal.trim(),
   roadmap98:true,origin87:rows.some(r=>r.auto)?'ai':'manual',career68:{area:settings.area,route:settings.route,kind98:settings.kind98,area2:settings.area2||'',goal2:settings.goal2||''}}
 }
 function load(t,rows){
  const codes=[...fixed,...rows].filter(x=>x.term===t&&catalog[x.code]?.cr)
  return {count:codes.length,credits:codes.reduce((a,x)=>a+credit(x),0)}
 }
 function reason(c,t,rows,settings){
  if(!available.includes(t)||!offering(c,t,blank))return '이 학기의 개설 자료가 없어요.'
  const key=identity(c.id)
  if(protectedKeys.has(key)||rows.some(x=>x.code&&identity(x.code)===key))return '이미 이수·수강하거나 담은 과목이에요.'
  const used=load(t,rows)
  if(t%1&&used.count>=2)return '계절학기는 두 과목까지 담을 수 있어요.'
  if(used.credits+c.cr>limit(t))return '학기당 '+limit(t)+'학점을 초과해요.'
  return check(c,planOf(rows,settings),t)
 }
 function choices(t,rows,settings,ai){
  const skip=new Set(protectedKeys)
  for(const row of rows)if(row.code)skip.add(identity(row.code))
  const seen=new Set()
  const primary=matchGoal(settings,0),secondary=settings.kind98==='split'?matchGoal(settings,1):null
  const prior=base.tracks.map(x=>({...x}))
  const counts={교필:base.basic,선필교:base.dist}
  // Reservations steer variety without making unconfirmed credits official.
  for(const x of rows){
   const i=x.track?tracks.indexOf(x.track):-1
   if(i>=0){
    prior[i].total+=x.cr
    if(x.category==='전필')prior[i].required+=x.cr
    if(x.category==='전기')prior[i].foundation+=x.cr
   }else if(env.rules.core98?.includes(x.code))counts.선필교+=x.cr
   else if(Object.hasOwn(counts,x.category)&&!(env.rules.core98&&x.category==='선필교'))counts[x.category]+=x.cr
  }
  const list=[]
  for(const c of coursePool(t,blank)){
   const key=identity(c.id)
   if(skip.has(key)||seen.has(c.id))continue
   seen.add(c.id)
   const info=offering(c,t,blank,ai)
   if(!info||ai&&info.registration?.condition)continue
   const {category,track,year,confirmed,level}=info
   const i=track?tracks.indexOf(track):-1
   const target=env.rules
   let score=0,why=[]
   const need=(n,s)=>{score+=n;why.push(s)}
   if(i>=0){
    if(category==='전필'&&prior[i].required<target.majorRequired)need(42,'전공필수 보완')
    if(category==='전기'&&prior[i].foundation<target.majorBasic)need(43,'전공기초 보완')
    if(prior[i].total<target.trackMin)score+=14
    score+=5
   }else if(category==='교필'&&counts.교필<target.minBasic)need(40,'교양필수 보완')
   else if((target.core98?target.core98.includes(c.id):category==='선필교')&&counts.선필교<target.distribution)need(27,target.core98?'핵심역량 보완':'선필교 보완')
   const careerStart=score,academicReasons=why.length
   // A shared course can be allocated to either major. Score each
   // allocation against that slot's job, then let degree priority decide.
   const fit=(focus,index)=>{
    let points=0
    const reasons=[]
    const jobFit=focus.role?.test(c.name.replace(/\s/g,''))
    if(jobFit){points+=42;reasons.push(secondary&&index>=0?(index+1)+'트랙 직무 연관':'직무 연관')}
    const match=focus.pattern?.test(c.name)
    if(match)points+=22
    if(ai){
     const weight=areaScore(c.name,focus.key)
     if(weight>0.22)points+=Math.min(35,12+weight*16)
     if((weight>0.22||match)&&!jobFit)reasons.push(focus.title+' 연관')
     const hit=skill(c.name,focus.key)
     if(hit&&(index>=0||weight>0.22||match)){points+=28;reasons.push(hit)}
    }
    return {points,reasons}
   }
   const bySlot=index=>fit(secondary&&index===1?secondary:primary,index)
   let best=bySlot(i)
   if(secondary&&i<0){
    const other=fit(secondary,i)
    if(other.points>best.points)best=other
   }
   score+=best.points;why.push(...best.reasons)
   if(ai){
    const g=Math.ceil(Math.floor(grade(blank,t))/2)
    if(level&&level>g)continue
    if(level===g)score+=6
    // Do not assume an internship, placement or a separately selected cohort.
    if(/\bIPP\b|인턴십|현장실습|일학습병행|계약학과|유학생|외국인전용/i.test(c.name))continue
    if(/캡스톤|졸업작품|졸업논문|졸업프로젝트/.test(c.name)&&g<4)continue
    if(/기초|입문|개론/.test(c.name)&&g<=2)score+=5
    if(category==='전기'&&g<3)score+=4
   }
   const careerWhy=why.slice(academicReasons,academicReasons+2).join(' · ')
   const assignments=secondary&&ai?info.assignments?.map(a=>{
    if(a.track===track)return a
    const alternate=bySlot(tracks.indexOf(a.track))
    return {...a,careerScore:score-careerStart-best.points+alternate.points,careerWhy:alternate.reasons.slice(0,2).join(' · ')}
   }):info.assignments
   list.push({registration:info.registration,offeringLabel:info.offeringLabel,recency:info.recency||0,area:info.area,liberal:info.liberal??!track,assignments,
    careerScore:score-careerStart,careerWhy,kind:'course',code:c.id,name:c.name,term:t,track,category,year,level,confirmed,cr:c.cr,
    score:score+(info.recency||0),why:why.slice(0,2).join(' · ')||track||category})
  }
  return list.sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name,'ko')||a.code.localeCompare(b.code))
 }
 function windowTerms(settings){
  return available.filter(t=>t>=settings.start&&(grade(blank,t)<9||t===settings.start)&&
    (Number.isInteger(t)||settings.seasons&&grade(blank,t)<8))
 }
 function inspect(rows,settings){
  return degreeGaps89(env.project(planOf(rows,settings),rows),env.rules,tracks)
 }
 async function recommend(rows,settings,onTerm){
  return planDegree89({rows,settings,terms:windowTerms(settings),engine:api,env,onTerm})
 }
 function registrationFor(c,t,track){
  const info=offering(c,t,blank)
  if(!info)return {blocked:true,reason:'현재 학기·학년의 수강 조건이 맞지 않아요.'}
  if(!track||track===info.track)return info.registration
  return info.assignments?.find(a=>a.track===track)?.registration||{blocked:true,reason:'이 트랙으로 신청 가능한 분반이 없어요.'}
 }
 const api={available,start,blank,planOf,load,reason,choices,recommend,inspect,windowTerms,registrationFor}
 return api
}
