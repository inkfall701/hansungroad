// Eligibility is decided first by the registrar's target-term section list.
// Here the immediately preceding regular term is capped at the latest published
// regular term. Summer and winter use only their own previous editions.
export function evidence89(course,calendar,track,latest){
 const {year,term,catalogYear:y}=calendar
 const season=term==='SUMMER'||term==='WINTER'
 const slot=year*2+Number(term==='FALL')
 const prior=season?Math.min(year-1,y):Math.min(slot-1,latest)
 const py=season?prior:Math.floor(prior/2)
 const pt=season?term:prior%2?'FALL':'SPRING'
 const matches=a=>a.active===true&&a.scheduled!==false&&a.credits===course.credits&&(!track||a.track===track)
 const past=(course.past||[]).filter(a=>matches(a)&&a.name===course.name&&a.year<y)
 const years=new Set(past.filter(a=>a.term===term).map(a=>a.year))
 const published=t=>course.offeredTerms.includes(t)&&
   (!course.assignments||course.assignments.some(a=>a.term===t&&matches(a)))&&
   (!course.sectionUnits||course.sectionUnits.some(([yr,s])=>yr===y&&s===t))
 const prev=py===y?published(pt):past.some(a=>a.year===py&&a.term===pt)
 // Previous offerings affect rank only. Label the selected semester's evidence.
 const name={SPRING:'1학기',FALL:'2학기',SUMMER:'여름 계절학기',WINTER:'겨울 계절학기'}[term]
 const offeringLabel=y&&name&&published(term)?y+'년 '+name+(year>y?' 개설 이력':' 개설'):''
 return {offeringLabel,recency:(prev?40:0)+Math.min(5,years.size)*2}
}
// Inputs are a detached what-if ledger and the student's cohort rules.
// All values are deficits. A career score cannot compensate for a missing requirement.
export function degreeGaps89(stats,rules,tracks){
 const gap=(min,have)=>min>0?Math.max(0,min-(have||0)):0
 const lines=[],specific=[],areas=new Set(stats.areas||[])
 function add(name,count,unit='학점',group='general',short=name){
  if(count>0)lines.push({name,count,unit,group,short})
  return count
 }
 const total=add('총학점',gap(rules.minTotalCredits,stats.total),'학점','total')
 const general=add('교양',gap(rules.minGeneralCredits,stats.general),'학점','general','교양 전체')
 const basic=add('교필',gap(rules.minBasic,stats.basic))
 const dist=add(rules.core98?'미래플러스대학 핵심역량':'선필교',gap(rules.distribution,stats.distribution))
 const breadth=add('선필교 영역',gap(rules.minAreas,areas.size),'개')
 const shared=stats.sharedBasic?add('공통 전기',gap(rules.majorBasic,Math.max(...stats.foundation)),'학점','shared'):0
 for(const {code,label} of stats.missingCourses||[]){
  specific.push({name:label,codes:[code]})
 }
 const majors=tracks.map((track,i)=>{
  if(!track)return {total:0,foundation:0,required:0}
  const label=rules.program==='학과제'?'소속 학과':rules.program?'단일전공':(i+1)+'트랙'
  const review=stats.graduation?.[i]
  for(const opt of review?.courseOptions||[]){
   if(opt.candidate)continue
   // A computer science capstone from either eligible track satisfies the joint course check.
   if(/^V02[1-4]$/.test(review.unit)&&review.capstoneCode&&opt.codes.includes(review.capstoneCode)){
    const pair=specific.find(x=>x.sharedCapstone)
    if(pair){pair.codes.push(...opt.codes);pair.track=null;pair.name='컴퓨터공학부 캡스톤 1과목';continue}
    specific.push({name:label+' 캡스톤',short:'캡스톤',codes:[...opt.codes],sharedCapstone:true,track})
   }else specific.push({name:label+' '+opt.label,short:opt.label,codes:opt.codes,track})
  }
  for(const code of rules.tracks?.[track]?.required||[]){
   if(!stats.recognized?.some(x=>x[0]===code)&&!specific.some(x=>x.codes.includes(code)))specific.push({name:label+' '+code,short:code,codes:[code],track})
  }
  const major=(short,count)=>add(short==='전공 전체'?label:label+' '+short,count,'학점','track'+(i+1),short)
  return {total:major('전공 전체',gap(rules.tracks?.[track]?.minCredits||rules.trackMin,stats.credit?.[i])),
   required:major('전필',gap(rules.majorRequired,stats.req?.[i])),
   foundation:stats.sharedBasic?shared:major('전기',gap(rules.majorBasic,stats.foundation?.[i]))}
 })
 const points=gap(rules.minPoints,stats.points)
 const core=basic+dist+breadth+shared+majors.reduce((a,x)=>a+x.required+(stats.sharedBasic?0:x.foundation),0)
 const section=general+majors.reduce((a,x)=>a+x.total,0)
 const cost=[specific.length,core,section,total]
 return {stats,lines,specific,areas,majors,total,general,basic,dist,breadth,points,cost,
  open:cost.some(Boolean),known:!!rules.minTotalCredits}
}

export async function planDegree89({rows,settings,terms,engine,env,onTerm}){
 const {catalog,identity,limit,makeId,source,project,rules}=env
 const {load,choices,reason,planOf}=engine
 const locked=rows.filter(r=>!r.auto)
 const chosen=locked.slice(),all=[]
 const tracks=source.tracks,known=!!rules.minTotalCredits
 const evalPlan=list=>degreeGaps89(project(planOf(list,settings),list),rules,tracks)
 let expanded=!settings.autoCap
 const capacity=t=>Math.min(t%1?6:expanded?settings.cap:15,limit(t))
 // Only the three-way comparison requests a strategy. The normal builder
 // keeps its existing ranking, and all strategies share eligibility and repair.
 const strategy=settings.comparisonMode
 const titles=new Set(Object.values(catalog).map(c=>c.name))
 // Order numbered sequences conservatively. This is a recommendation preference,
 // not an additional prerequisite in manual editing or the graduation ledger.
 function inOrder(x,list){
  const n=x.name.match(/^(.+?)([2-9])$/)
  if(!n)return true
  const prior=n[1]+(Number(n[2])-1)
  return !titles.has(prior)||[...engine.blank.entries,...list].some(r=>r.term<x.term&&catalog[r.code]?.name===prior)
 }
 function capAlreadyCovered(x,d){
  if(!/^V02[1-4]008$/.test(x.code))return false
  return d.stats.graduation?.some(g=>/^V02[1-4]$/.test(g.unit)&&!g.capstoneCode)
 }
 const priority=(r,d)=>{
  const i=r.track?tracks.indexOf(r.track):-1
  const major=d.majors[i],cr=r.cr
  const named=d.specific.find(n=>(!n.track||n.track===r.track)&&(n.codes.includes(r.code)||n.codes.includes(identity(r.code))))
  const newArea=r.category==='선필교'&&r.area&&!d.areas.has(r.area)&&d.breadth>0
  const core=rules.core98?rules.core98.includes(r.code):r.category==='선필교'
  const needed=r.category==='전필'?major?.required:r.category==='전기'?major?.foundation:
   r.category==='교필'?d.basic:core?d.dist:0
  const bucket=major?major.total:r.liberal?d.general:0
  const level=named?5:newArea?4:needed?3:bucket?2:d.total||!known?1:0
  const benefit=Math.min(needed||0,cr)+Math.min(bucket,cr)
  const majorLabel=rules.program==='학과제'?'소속 학과':rules.program?'단일전공':(i+1)+'트랙'
  const reason=named?.name||(core&&rules.core98&&needed?'미래플러스대학 핵심역량':newArea?'선필교 '+r.area:needed?(i>=0?majorLabel+' ':'')+r.category+' 보완':
    bucket?(i>=0?majorLabel+' 전공':'교양')+' 보완':'')
  return {level,benefit,reason}
 }
 let current=evalPlan(chosen)
 if(known&&!current.open)return chosen
 const seen=new Set()
 for(const t of terms){
  if(load(t,chosen).credits>=(settings.autoCap?limit(t):capacity(t)))continue
  await onTerm(t)
  for(const r of choices(t,locked,settings,true)){
   const key=identity(r.code)
   if(r.category==='교필'&&!current.specific.some(s=>s.codes.includes(key)||s.codes.includes(r.code))&&rules.entry>=2019)continue
   if(!r.track&&!r.liberal&&r.category!=='일선')continue
   if(/^군사학|학군단|ROTC|교환학생|유학생전용/i.test(r.name))continue
   const assignments=r.assignments?.length?r.assignments:[r]
   for(const a of assignments){
    if(a.registration?.condition||a.registration?.blocked)continue
    if(a.level&&a.level>Math.ceil(Math.floor(env.grade(engine.blank,t))/2))continue
    const tag=[t,r.code,a.track,a.category].join('|')
    if(seen.has(tag))continue
    seen.add(tag)
    all.push({...r,...a,key,track:a.track,category:a.category})
   }
  }
 }
 const failed=new Set()
 const fits=(x,list)=>load(x.term,list).credits+x.cr<=capacity(x.term)
 const place=(candidate,why)=>{
  const {key,assignments,...x}=candidate
  return {...x,id:makeId(),auto:true,why:[why,x.careerWhy].filter(Boolean).join(' · ')||
   (x.track?x.track+' 전공':'졸업학점 보완')}
 }
 function pick(seasons){
  const used=new Set(chosen.filter(x=>x.code).map(x=>identity(x.code)))
  const room=new Map(terms.map(t=>[t,capacity(t)-load(t,chosen).credits]))
  const options=[],frequency=new Map()
  for(const x of all){
   if(!seasons&&x.term%1||used.has(x.key)||x.cr>room.get(x.term)||failed.has(x))continue
   const pr=priority(x,current)
   if(!inOrder(x,chosen)||capAlreadyCovered(x,current))continue
   if(!pr.level||!known&&pr.level===1&&!x.careerWhy)continue
   if(!tracks.some(Boolean)&&!pr.reason&&current.general===0&&known)continue
   options.push({x,...pr})
   frequency.set(x.key,(frequency.get(x.key)||0)+1)
  }
  const ranking=({x,level,benefit})=>{
   const remaining=room.get(x.term)-x.cr
   // Fill scarce offerings first and avoid unusable one-credit holes.
   const scarce=level>=3?20/frequency.get(x.key):0
   const excess=level===1?Math.max(0,x.cr-current.total):0
   if(strategy){
    // Stay inside the same requirement tier. Choose between feasible
    // allocations by term load, offering evidence and learned job relevance.
    const career=Math.max(0,x.careerScore||0)
    const evidence=(x.recency||0)+(x.confirmed?45:0)
    const loadNow=capacity(x.term)-room.get(x.term)
    const early=Math.max(0,x.term-terms[0])
    const score=strategy==='degree'
     ?evidence*3+scarce*4-early*32+career*.15
     :strategy==='work'
      ?career*4+evidence+(x.careerWhy?60:0)+(/실습|프로젝트|설계|캡스톤|실무/.test(x.name)?40:0)-early*2
      :career*1.4+evidence*1.5-loadNow*(settings.relaxBalance?5:28)-early*3
    return level*10000+benefit*220+scarce+score-excess*30-(remaining===1?12:0)-(x.term%1?20:0)
   }
   return level*10000+benefit*220+scarce+(x.recency||0)+(x.careerScore||0)
    -excess*30-(remaining===1?12:0)-(x.term%1?20:0)-x.term*.06
  }
  let best=null,value=-Infinity
  for(const option of options){
   const n=ranking(option)
   if(n>value){best=option;value=n}
  }
  return best
 }
 async function fill(seasons){
  for(let k=0;k<all.length;k++){
   if(known?!current.open:chosen.length>=locked.length+4)break
   const option=pick(seasons)
   if(!option)break
   const {x,reason:why}=option
   if(k%12===11)await onTerm(x.term)
   if(reason(catalog[x.code],x.term,chosen,settings)){failed.add(x);continue}
   const row=place(x,why)
   const after=evalPlan([...chosen,row])
   if(known&&after.stats.total<=current.stats.total){failed.add(x);continue}
   chosen.push(row)
   current=after
  }
 }
 await fill(false)
 const improves=(a,b)=>{
  for(let i=0;i<a.cost.length;i++)if(a.cost[i]!==b.cost[i])return a.cost[i]<b.cost[i]
  return false
 }
 // Repair bottlenecks within a term. Only replace an AI choice and re-audit
 // the entire proposal after each substitution, including later prerequisites.
 async function repair(){
  if(!known||!current.open||!tracks.some(Boolean))return
  for(let pass=0;pass<3;pass++){
   const used=new Set(chosen.filter(x=>x.code).map(x=>identity(x.code)))
   const candidates=all.filter(x=>!used.has(x.key)&&Number.isInteger(x.term)&&priority(x,current).level>0)
    .map(x=>({x,...priority(x,current)})).sort((a,b)=>b.level-a.level||b.benefit-a.benefit||((b.x.recency||0)+b.x.careerScore)-((a.x.recency||0)+a.x.careerScore))
   let count=0,changed=false
   search:for(const {x,level,reason:why} of candidates){
    for(let i=locked.length;i<chosen.length;i++){
     const y=chosen[i]
     if(y.term!==x.term||level===1&&y.cr>=x.cr)continue
     const rest=chosen.filter((_,j)=>j!==i)
     if(!fits(x,rest)||!inOrder(x,rest)||capAlreadyCovered(x,current))continue
     if(rest.some(z=>z.auto&&!inOrder(z,rest)))continue
     if(++count>60)break search
     if(count%15===1)await onTerm(x.term)
     if(reason(catalog[x.code],x.term,rest,settings))continue
     const row=place(x,why),after=evalPlan([...rest,row])
     if(!improves(after,current)||after.stats.total<=current.stats.total&&level===1)continue
     if(after.specific.some(n=>!current.specific.some(o=>o.name===n.name)))continue
     if(env.valid&&!env.valid(planOf([...rest,row],settings)))continue
     chosen[i]=row
     current=after
     changed=true
     break search
    }
   }
   if(!changed)return
   failed.clear()
   await fill(false)
  }
 }
 await repair()
 if(settings.autoCap&&known&&current.open&&tracks.some(Boolean)){
  expanded=true
  failed.clear()
  await fill(false)
  await repair()
 }
 if(settings.seasons&&current.open)await fill(true)
 // If distributing the workload costs credits, try a second, less rigid
 // distribution. Never trade a specific requirement for additional credits.
 if(strategy==='even'&&known&&current.open&&!settings.relaxBalance){
  const retry=await planDegree89({rows,settings:{...settings,relaxBalance:true},terms,engine,env,onTerm})
  if(improves(evalPlan(retry),current)&&(!env.valid||env.valid(planOf(retry,settings))))return retry
 }
 // When the cohort is not covered, leave a small exploratory proposal only.
 const generated=chosen.slice(locked.length).sort((a,b)=>a.term-b.term)
 return locked.concat(known?generated:generated.slice(0,4))
}
