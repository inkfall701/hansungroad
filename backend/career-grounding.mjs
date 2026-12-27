// Build a fresh request for the authenticated active plan. Keep student records,
// grades, free-form notes and identifiers out of the inference worker.
const fields=new Set('backend full robot circuit security data design marketing media finance global public education archive product explore'.split(' '))
const short=(v,n=58)=>String(v||'').replace(/\s+/g,' ').trim().slice(0,n)
export function careerContext(model,state,items,market,request){
 const {planId,area,route}=request||{}
 if(!state?.setupDone||!planId||state.active!==planId||!state.plans.some(p=>p.id===planId))
  return {status:409,error:'현재 로드맵을 다시 확인해 주세요.'}
 if(!fields.has(area)||!['work','research','startup'].includes(route))return {error:'관심 분야와 진로 방향을 확인해 주세요.'}
 const passed=state.history.filter(model.passed)
 const cache=new Map(model.index(passed,items)),catalog=new Map(items.map(x=>[x.code,x]))
 const courses=[],activities=[]
 for(const h of passed){
  const item=catalog.get(h.code)
  if(item?.name)(item.credits>0?courses:activities).push({name:item.name,term:h.term})
 }
 for(const x of state.outside17||[])if(x?.done&&x.name)activities.push({name:short(x.name)})
 const select=rows=>model.select(area,rows,cache)
 const best=select(courses),course=best?.direct?best:null,activity=select(activities)
 const role=short(state.portfolio?.role),detail=short(state.portfolio?.note,320)
 const project=role||detail?select([{name:role||'포트폴리오',detail}]):null
 if(project)project.documented=detail.length>=12
 const refs=[],strengths=new Set()
 for(const [kind,item] of [['이수',course],['활동',activity],['프로젝트',project]]){
  if(!item)continue
  refs.push([kind,short(item.name),item.skill])
  strengths.add(item.skill)
 }
 for(const row of courses){
  const hit=select([row])
  if(hit?.direct)strengths.add(hit.skill)
 }
 const {jobs,certs,status,busy}=market()
 return {area,route,refs,strengths:[...strengths],sequence:model.sequence(course,activity,project,route),
  feed:{jobs:jobs.filter(j=>j.area===area&&!j.stale&&(j.expires==null||j.expires>Date.now())),
   certs:certs.filter(x=>!x.stale),status,busy}}
}
