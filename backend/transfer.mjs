import {termOf} from './curriculum.mjs'

// Resolve both previews against the same historical curriculum units.
export function transferDirectory(data,entry,tracks,idsOnly=false){
 const {units,terms}=data.coverage
 const regular=y=>new Set(['SPRING','FALL'].flatMap(t=>terms[y+'-'+t]?.listed||[]))
 const current=regular(data.courseYear),admitted=regular(entry)
 const nameOf=id=>units[id].replace(/트랙$/,'')
 const selected=new Set(tracks)
 const options=Object.keys(units).filter(id=>idsOnly?selected.has(nameOf(id)):
  current.has(id)&&/(트랙|학과|전공|학부|학부제|과)$/.test(units[id])||selected.has(nameOf(id))
 ).sort((a,b)=>units[a].localeCompare(units[b],'ko')||a.localeCompare(b))
 const candidates=tracks.map(name=>options.filter(id=>nameOf(id)===name))
 const ids=candidates.map((all,i)=>{
  if(all.length===1)return all[0]
  // K170 is the former single-department curriculum, V020 is the faculty
  // listing for the track system. They must not be pooled.
  if(tracks[i]==='컴퓨터공학부'&&entry>=2017&&all.includes('V020'))return 'V020'
  const active=all.filter(id=>current.has(id))
  const original=active.filter(id=>admitted.has(id))
  if(original.length===1)return original[0]
  if(active.length===1)return active[0]
  // Overlapping directories: offer an explicit choice alongside the estimate.
  return original[0]||active[0]||''
 })
 if(idsOnly)return ids
 const label=id=>units[id]+' · '+id+(id==='K170'?' (구 학부제)':id==='V020'?' (학부 공통)':'')
 return {ids,candidates,options:options.map(id=>[id,label(id)])}
}

// Input is the same de-duplicated, earned-only ledger used for graduation.
// Keep the what-if allocation local. No writes to plans, courses, or the transcript.
export function transferCredits({state,items,stats,coverage,rules,targets,program='융합전공 I',choices={}}){
 const prior=state.plans.find(p=>p.id===state.active).tracks
 const units=coverage.units, names=targets.map(id=>units[id]?.replace(/트랙$/,''))
 const standard='융합전공 I'
 if(targets[0]==='Y070')throw Error('창업트랙은 제2트랙으로만 선택할 수 있어요.')
 const blocks=rules.majorPrograms?.[program]
 if(!blocks||blocks.length!==targets.length||names.some(n=>!n)||new Set(names).size!==names.length)
   throw Error('과정에 맞는 서로 다른 전공을 선택하세요.')
 const courses=new Map(items.map(c=>[c.code,c])),details=[]
 const sum=a=>a.reduce((n,x)=>n+x,0)
 const major=c=>['전기','전필','전선'].includes(c)
 const liberal=c=>['교필','선필교','일교','교양','소양','핵심','기초','자율'].includes(c)
 const source=state.history.filter(r=>r.status==='done'&&r.grade!=='F'&&r.term<=state.profile.current)
 const bucket=(name,goal,base,required)=>({name,goal,base,required,earned:0,foundation:0,req:0})
 const normal=name=>bucket(name,rules.trackMin??39,rules.majorBasic??3,rules.majorRequired??15)
 const before=prior.map((name,i)=>({...normal(name),earned:stats.credit[i],foundation:stats.foundation[i],req:stats.req[i]}))
 const after=names.map((n,i)=>program===standard?normal(n):bucket(n,sum(blocks[i]),blocks[i][0],blocks[i][1]))
 const shared=a=>a.length===2&&!!rules.sharedFoundation?.some(pair=>pair.every(n=>a.some(t=>t.name===n)))
 function gap(a){
   for(const t of a){
     t.basicGap=Math.max(0,t.base-t.foundation)
     t.reqGap=Math.max(0,t.required-t.req)
   }
   // When foundation is shared, satisfy it once without reducing either total.
   if(shared(a)){
     const left=Math.max(0,Math.max(...a.map(t=>t.base))-sum(a.map(t=>t.foundation)))
     const space=t=>t.goal-t.earned-t.reqGap
     const i=space(a[1])>space(a[0])?1:0
     a.forEach((t,j)=>{t.basicGap=i===j?left:0})
   }
   return sum(a.map(t=>t.gap=Math.max(0,t.goal-t.earned,t.basicGap+t.reqGap)))
 }
 const seen=new Set()
 for(const [code,slot,credits] of stats.recognized){
   const item=courses.get(code),row=source.find(r=>r.code===code&&r.term===slot)
   if(!row||!item||item.kind!=='COURSE'||!credits||seen.has(item.equivalenceGroup||code))continue
   seen.add(item.equivalenceGroup||code)
   const year=Number.isInteger(state.timelineBase)?state.timelineBase+Math.floor((slot-1)/2):null
   const term=termOf(slot),key=year+'-'+term
   const scope=coverage.terms[key]
   function evidenceFor(ids){
     return ids.filter(id=>!scope?.loaded.includes(id)).map(id=>{
       const status=scope?.empty?.includes(id)?'조회 결과 없음':scope?.listed.includes(id)?'과목표 미확보':'당시 목록에 없음'
       return units[id]+' ('+id+') '+status
     }).join(', ')
   }
   const rows=(year===item.catalogYear?item.assignments:item.past?.filter(r=>r.year===year))?.filter(r=>r.term===term)||[]
   const match=rows.filter(r=>r.active&&r.credits===credits)
   const old=match.filter(r=>major(r.category)&&prior.includes(r.track))
   const owners=old.filter(r=>!row.assignedTrack||r.track===row.assignedTrack)
   const owner=owners.length===1?owners[0]:null
   const d={code,name:owner?.name||match[0]?.name||item.name,year,term,credits,from:owner?.track,previous:owner?.category,
     status:'review',reason:'이수구분 확인',options:[]}
   details.push(d)
   const mark=(status,reason)=>Object.assign(d,{status,reason})
   if(d.name==='과목명 확인 필요'||d.name==='null'){
     d.reason='학교 원본 과목명 확인 필요';continue
   }
   if(!match.length){
     d.reason=!year?'실제 수강 연도 확인':!rows.length?
       (evidenceFor(targets)||'수강 학기 동일 학수번호 없음 · 대체 인정 확인'):'학점 또는 운영 표시 불일치'
     continue
   }
   if(match.every(r=>liberal(r.category))&&!row.assignedTrack){mark('general','교양 유지');continue}
   if(match.some(r=>/현장실습|학점인정|교환학생|일학습병행|\bIPP\b/i.test([r.track,r.name||item.name].join(' ')))||row.recognitionVerified){
     d.reason='학점인정 프로그램 · 별도 심사 확인';continue
   }
   if(!owner&&(old.length||row.assignedTrack||match.some(r=>!major(r.category)&&r.category!=='일선'))){
     d.reason='변경 전 소속·이수구분 확인';continue
   }
   if(!owner){
     if(!prior.filter(Boolean).every(n=>coverage.terms[key]?.loaded.some(id=>units[id]?.replace(/트랙$/,'')===n))){
       d.reason='변경 전 전공 편성표 미확보';continue
     }
     d.previous='일선'
   }
   const cross=item.recognitionEvidence?.filter(x=>x.year===year&&x.term===term&&targets.includes(x.unit))||[]
   const blocked=cross.filter(x=>x.status!=='listed'&&owner?.unit!==x.unit)
   const candidates=match.filter(r=>major(r.category)&&targets.includes(r.unit)&&!blocked.some(x=>x.unit===r.unit))
   d.options=candidates.map(r=>({unit:r.unit,name:r.track,category:r.category}))
   if(candidates.length){
     const keep=candidates.find(r=>r.unit===owner?.unit)
     const chosen=candidates.find(r=>r.unit===choices[code])||keep||candidates[0]
     const t=after[targets.indexOf(chosen.unit)]
     t.earned+=credits
     if(chosen.category==='전필')t.req+=credits
     if(chosen.category==='전기')t.foundation+=credits
     d.unit=chosen.unit;d.to=chosen.track;d.category=chosen.category
     mark(owner?'major':'promoted',candidates.length>1?'공통 편성 · 한 곳만 배정':keep?'기존 전공 유지':'학기·학수번호·학점 일치')
     const listed=cross.find(x=>x.status==='listed'&&x.unit===chosen.unit&&x.category===chosen.category)
     if(listed&&owner?.unit!==chosen.unit)d.reason+=' · 학교 시간표 '+listed.page+'쪽 인정표 대조 (개인 심사 별도)'
     else if(owner&&!keep&&item.sectionUnits?.some(([y,t,ids])=>y===year&&t===term&&ids.includes(owner.unit)&&ids.includes(chosen.unit)))
      d.reason+=' · 동일 분반 대조됨 (상호인정 여부 별도 확인)'
   }else if(blocked.length){
     d.reason='학교 시간표와 교육과정의 이수구분 또는 편성이 달라 확인 필요'
   }else if(rows.some(r=>targets.includes(r.unit))){
     d.reason='다른 학점·구분 또는 비운영 · 대체 인정 확인'
   }else if(!targets.every(id=>scope?.loaded.includes(id))||['SUMMER','WINTER'].includes(term)){
     d.reason=evidenceFor(targets)||'계절학기 타 전공 편성 · 상호인정 확인 필요'
   }else if(item.sectionUnits?.some(([y,t,ids])=>y===year&&t===term&&ids.some(id=>targets.includes(id)))){
     d.reason='시간표 공동 분반 확인 · 변경 후 전공 구분 심사 필요'
   }else if(owner)mark('converted','대상 전공에 동일 코드 없음 · 별도 인정 시 달라짐')
   else mark('elective','일반선택 유지')
 }
 const amount=status=>sum(details.filter(d=>d.status===status).map(d=>d.credits))
 const priorGap=gap(before),majorGap=gap(after)
 const totalGap=Math.max(0,rules.minTotalCredits-stats.total)
 return {before,after,details,priorGap,majorGap,shared:shared(after),earned:stats.total,totalGap,
   recognized:amount('major')+amount('promoted'),promoted:amount('promoted'),converted:amount('converted'),
   pending:amount('review'),unknown:stats.unknown,delta:majorGap-priorGap,additional:Math.max(0,majorGap-priorGap),
   minimum:Math.max(totalGap,majorGap)}
}
