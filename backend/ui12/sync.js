// Compute the same accepted history as the server using only the referenced records.
function confirmed121(p){
 if(typeof campusStore==='undefined'||!state.setupDone)return null
 const history=state.history,ids=new Set(history.map(h=>h.code))
 const items=Array.from(ids,record12).filter(Boolean)
 const active={...p,entries:[]}
 return academic121({...state,active:p.id,plans:[active]},items,rules12())
}
function normalizeDone121(p,done){
 const stats=confirmed121(p)
 if(!stats)return
 done.clear()
 for(const [code,term,credits] of stats.recognized){
  const h=state.history.find(x=>x.code===code&&x.term===term&&x.status==='done'&&x.grade!=='F')
  if(h&&catalog[code])done.set(code,{...h,credit:credits})
 }
}
function normalizePlans121(done,accepted,held,issues){
 const group=code=>record12(code)?.equivalenceGroup||code
 const seen=new Set([...done.keys()].map(group))
 for(const [code,x] of accepted){
  const key=group(code)
  if(!seen.has(key)){seen.add(key);continue}
  accepted.delete(code);held.set(code,x)
  issues.push({type:'duplicate',code,id:x.id,term:x.term,text:catalog[code].name+' · 동일 인정 과목이 있어 예상 학점에서 제외했어요.'})
 }
}
// An unpublished year alone must not hold a plan or block its prerequisites.
// Check the chosen assignment first, allowing any eligible section within it.
function checkOffering109(p,x,why){
 const r=record12(x.code),year=year12(x.term),term=term12(x.term)
 const offer=plannedOffering109(r,year,term)
 if(!offer){
  const label=availability12(x.code,x.term)
  const reason=label&&label!=='개설 미확정'?label:'해당 학기 개설 이력 없음'
  why.push(['offering',reason+' · 예상 학점 제외'])
  return
 }
 const cal={year,term,catalogYear:r.catalogYear},study=studyAt(p,x.term)
 const matches=offer.parts.filter(a=>p.tracks.includes(a.track))
 const assigned=matches.filter(a=>x.assignedTrack&&a.track===x.assignedTrack)
 const parts=assigned.length?assigned:matches.length?matches:offer.parts.length?offer.parts:[null]
 let reason
 for(const part of parts){
  const rule=registration102(x.code,r,cal,study,state.profile,p.tracks,state.history,part)
  if(!rule.blocked)return
  reason=rule.reason
 }
 why.push(['registration',reason+' · 예상 학점 제외'])
}
function unconfirmedEntry109(m,{code,id}){
 const x=m.audit.accepted.get(code)
 return x&&x.id===id&&!x.ongoing&&catalog[code].cr&&year12(x.term)>record12(code)?.catalogYear
}
function projectionNote109(m){
 const {count,credits}=m.unconfirmed
 return count?'<small class="estimate109" title="이전 개설 이력을 기준으로 계산했어요. 수강신청 전에 실제 개설 여부를 확인하세요.">개설 미확정 '+count+'과목 · '+credits+'학점 포함</small>':''
}
function metrics(p){
 const m=originalMetrics121(p),s=confirmed121(p)
 // Count after prerequisites, load, leave, and equivalent attempts are resolved.
 m.unconfirmed={count:0,credits:0}
 m.unconfirmedGeneral={count:0,credits:0}
 for(const [k,x] of m.audit.accepted){
  if(unconfirmedEntry109(m,{code:k,id:x.id})){
   m.unconfirmed.count++
   m.unconfirmed.credits+=catalog[k].cr
  }
 }
 if(!s)return m
 m.confirmed121=s
 m.earned=s.total
 m.expected=s.total+m.ongoing+m.future
 m.rawExpected=m.expected+m.held
 m.points=s.points
 m.expectedPoints=s.points
 m.general=s.general
 m.liberalElectives=s.liberalElectives||0
 m.outsideElectives=[...(s.outsideElectives||[])]
 for(const [k,entry] of m.audit.accepted){
  const c=catalog[k]
  if(!c.cr){m.expectedPoints+=c.pt||0;continue}
  const source=electiveSource63(record12(k),entry.term,state,p.tracks,c.cr,!entry.ongoing)
  if(source==='outside'){
   m.outsideElectives.push({code:k,name:c.name,credits:c.cr})
   continue
  }
  if(source==='liberal')m.liberalElectives+=c.cr
  else if(!['교필','교양','선필교','일교'].includes(c.base))continue
  m.general+=c.cr
  if(unconfirmedEntry109(m,{code:k,id:entry.id})){
   m.unconfirmedGeneral.count++
   m.unconfirmedGeneral.credits+=c.cr
  }
 }
 return m
}
