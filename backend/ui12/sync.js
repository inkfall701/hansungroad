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
function metrics(p){
 const m=originalMetrics121(p),s=confirmed121(p)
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
  const source=electiveSource63(record12(k),entry.term,state,p.tracks,c.cr)
  if(source==='liberal'){m.general+=c.cr;m.liberalElectives+=c.cr}
  else if(source==='outside')m.outsideElectives.push({code:k,name:c.name,credits:c.cr})
  else if(['교필','교양','선필교','일교'].includes(c.base))m.general+=c.cr
 }
 return m
}
