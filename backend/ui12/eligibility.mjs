// The same predicates run in the browser and the account analysis endpoint.
// History is deliberately not filtered through current offerings.
export function offering13(course,year,term){
 if(!course||course.kind!=='COURSE'||course.catalogYear!==year||!Number.isInteger(year)||
    course.legacy||course.titleMissing||course.demo||course.retired||course.inactive||course.active===false||
    !course.offeredTerms?.includes(term)||!(course.credits>0))return null
 if(course.assignments==null)return {parts:[],credits:course.credits}
 const parts=course.assignments.filter(a=>a.active===true&&a.scheduled!==false&&a.term===term&&
   (a.catalogYear??a.year??year)===year)
 // Do not present a catalog default as the credit for an ambiguous section.
 if(!parts.length||parts.some(a=>a.credits!==course.credits))return null
 return {parts,credits:course.credits}
}

export function enrollmentKey13(row){
 return row.equivalenceGroup||row.code
}

export function visibleTerm13(t,current,blocked,gaps){
 return t>=current&&!blocked&&!gaps?.includes(Math.floor(t))
}

export function selectAdvice13(items,profile,base,tracks,skip){
 const slot=profile.current,year=base+Math.floor((slot-1)/2)
 const term=['SPRING','SUMMER','FALL','WINTER'][Math.round((slot-1)*2)%4]
 const used=new Set(items.filter(c=>skip.has(c.code)).map(enrollmentKey13))
 return items.filter(c=>{
  if(c.retired||c.demo||used.has(enrollmentKey13(c)))return false
  if(c.kind==='PROGRAM')return c.open&&Date.parse(c.operationEnds)>=Date.now()
  const offered=offering13(c,year,term)
  if(!offered||c.prerequisites?.some(code=>!skip.has(code)))return false
  if(c.tracks.length&&!tracks.some(t=>offered.parts.length?
    offered.parts.some(a=>a.track===t):c.tracks.includes(t)))return false
  used.add(enrollmentKey13(c))
  return true
 })
}
