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
 const blank={id:makeId(),tracks,entries:fixed,leave:[...source.leave],post:'',public:false,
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
   origin87:rows.some(r=>r.auto)?'ai':'manual',career68:{area:settings.area,route:settings.route}}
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
  const focus=matchGoal(settings)
  const prior=base.tracks.map(x=>({...x}))
  const counts={교필:base.basic,선필교:base.dist}
  // Reservations steer variety without making unconfirmed credits official.
  for(const x of rows){
   const i=x.track?tracks.indexOf(x.track):-1
   if(i>=0){
    prior[i].total+=x.cr
    if(x.category==='전필')prior[i].required+=x.cr
    if(x.category==='전기')prior[i].foundation+=x.cr
   }else if(Object.hasOwn(counts,x.category))counts[x.category]+=x.cr
  }
  const list=[]
  for(const c of coursePool(t,blank)){
   const key=identity(c.id)
   if(skip.has(key)||seen.has(c.id))continue
   seen.add(c.id)
   const info=offering(c,t,blank)
   if(!info)continue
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
   else if(category==='선필교'&&counts.선필교<target.distribution)need(27,'선필교 보완')
   if(focus.pattern?.test(c.name))need(22,focus.title+' 관련')
   if(ai){
    const weight=areaScore(c.name,focus.key)
    if(weight>0.22)need(Math.min(35,12+weight*16),focus.title+' 연관')
    const hit=skill(c.name,focus.key)
    if(hit&&(i>=0||weight>0.22||focus.pattern?.test(c.name)))need(28,hit)
    const g=Math.ceil(Math.floor(grade(blank,t))/2)
    if(level&&level>g)continue
    if(level===g)score+=6
    // Do not assume an internship, placement or a separately selected cohort.
    if(/\bIPP\b|인턴십|현장실습|일학습병행|계약학과/i.test(c.name))continue
    if(/캡스톤|졸업작품|졸업논문|졸업프로젝트/.test(c.name)&&g<4)continue
    if(/기초|입문|개론/.test(c.name)&&g<=2)score+=5
    if(category==='전기'&&g<3)score+=4
   }
   list.push({kind:'course',code:c.id,name:c.name,term:t,track,category,year,confirmed,cr:c.cr,
    score,why:why.slice(0,2).join(' · ')||track||category})
  }
  return list.sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name,'ko')||a.code.localeCompare(b.code))
 }
 async function recommend(rows,settings,onTerm){
  const kept=rows.filter(x=>!x.auto),next=kept.slice()
  const regular=available.filter(t=>t>=settings.start&&Number.isInteger(t)&&
   (grade(blank,t)<9||t===settings.start))
  const goals=regular.length?regular:[settings.start]
  for(const t of goals){
   if(!available.includes(t))continue
   await onTerm(t)
   const target=Math.min(settings.cap,limit(t))
   let remaining=target-load(t,next).credits
   if(remaining<=0)continue
   const pool=choices(t,next,settings,true)
   const taken=new Set(),mix=new Map()
   // Re-rank after each pick so one specialty cannot crowd out other requirements.
   while(remaining>0&&pool.length){
    const rank=x=>x.score-13*(mix.get(x.track||x.category)||0)
    let i=0
    for(let j=1;j<pool.length;j++)if(rank(pool[j])>rank(pool[i]))i=j
    const x=pool.splice(i,1)[0],key=identity(x.code)
    if(x.cr>remaining||taken.has(key)||x.score<=0)continue
    if(mix.has(x.track||x.category)&&x.category==='교필'&&mix.get('교필')>=2)continue
    if(reason(catalog[x.code],t,next,settings))continue
    next.push({...x,id:makeId(),auto:true})
    taken.add(key)
    remaining-=x.cr
    mix.set(x.track||x.category,(mix.get(x.track||x.category)||0)+1)
   }
  }
  return next
 }
 return {available,start,blank,planOf,load,reason,choices,recommend}
}
