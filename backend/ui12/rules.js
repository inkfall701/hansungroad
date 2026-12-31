// The timeline uses 1, 1.5, 2, 2.5 for spring, summer, fall, winter.
function year12(t){return Number(state.timelineBase)+Math.floor((t-1)/2)}
function term12(t){return ['SPRING','SUMMER','FALL','WINTER'][Math.round((t-1)*2)%4]}
function record12(code){return typeof campusStore==='undefined'?null:campusStore.real.get(code)}
function rules12(p){
 const y=state.profile.entry
 if(typeof campusStore!=='undefined'){
  const {rules,convertedRules110}=campusStore.data
  const r=rules[y]||(state.profile.conditions?.converted==='트랙제 전환 완료'&&convertedRules110?.[y])||{}
  return p?.tracks[0]&&!p.tracks[1]?planRules98(r,p.tracks):r
 }
 const c=dataset.cohortTargets[y]
 return c?{minBasic:c.basic,minAreas:c.areas,distribution:c.distribution,majorBasic:3,majorRequired:15}:{}
}
function availability12(code,t){
 const r=record12(code)
 if(!r||!r.catalogYear||r.legacy)return '개설 미확정'
 if(r.titleMissing)return '과목명 확인 필요'
 if(r.inactive||r.retired)return '운영 종료'
 const matching=r.assignments?.filter(a=>a.active&&a.term===term12(t))
 if(matching?.length&&new Set(matching.map(a=>a.credits)).size>1)return '학점 확인 필요'
 if(year12(t)!==r.catalogYear)return '개설 미확정'
 if(matching&&!matching.length)return '해당 학기 자료 없음'
 if(!matching&&!r.offeredTerms?.includes(term12(t)))return '개설 미확정'
 return ''
}
// Both the HEXA totals and the course list use the actual offering and recorded
// assignment. A course eligible for two tracks needs an explicit allocation.
function creditPlacement12(p,m,k){
 const done=m.audit.done.get(k),slot=(done||m.audit.accepted.get(k))?.term
 const placement=done&&m.confirmed121?.roadmapChange?.rows?.[k]
 if(placement&&placement.term===slot)return {owner:placement.to||null,kind:placement.after,
  credits:placement.credits,outside:placement.after==='일선',base:placement.after}
 const historical=done&&m.confirmed121?.historicalCourses?.[k]
 const c=historical?{...catalog[k],...historical}:catalog[k],real=record12(k)
 const parts=historical?[]:real?.assignments?.filter(x=>x.active&&x.term===term12(slot))||[]
 const major=x=>['전기','전필','전선'].includes(x.category)
 const targets=p.tracks.filter(t=>parts.length?parts.some(x=>x.track===t&&major(x)):c.tracks.includes(t))
 const choice=done?.assignedTrack||state.history.find(h=>h.code===k&&h.term===slot)?.assignedTrack||
  p.entries.find(x=>x.code===k&&x.term===slot)?.assignedTrack
 const owner=targets.length===1?targets[0]:targets.includes(choice)?choice:null
 const kind=parts.find(x=>x.track===owner&&major(x))?.category||c.byTrack?.[owner]||c.base
 const outside=!targets.length&&(parts.length?parts.every(major):
  c.tracks.length>0&&['전기','전필','전선'].includes(c.base))
 return {owner,kind,credits:done?.credit??c.cr,outside,base:c.base}
}
function recordedAllocation12(p,m){
 const rules=rules12(p)
 const rows=p.tracks.map(t=>({t,goal:t&&rules.program?rules.trackMin:trackRules[t].credits,required:trackRules[t].required,n:0,earned:0,codes:[],earnedCodes:[]}))
 const seen=new Set()
 for(const code of m.codes){
  const id=record12(code)?.equivalenceGroup||code
  if(!catalog[code]?.cr||seen.has(id))continue
  seen.add(id)
  const {owner,credits}=creditPlacement12(p,m,code)
  const row=rows.find(r=>r.t===owner)
  if(!row)continue
  row.n+=credits;row.codes.push(code)
  if(m.audit.done.has(code)){row.earned+=credits;row.earnedCodes.push(code)}
 }
 return rows
}
function details12(p,m){
 const r=rules12(p), tracks=p.tracks
 // Use the same deduplicated credit placements as each displayed requirement.
 // General education and the free-choice goal can both recognize an elective.
 const empty=()=>({count:0,credits:0})
 const unconfirmed={track1:empty(),track2:empty(),general:m.unconfirmedGeneral||empty(),
  basic:empty(),dist:empty(),free:empty(),total:m.unconfirmed||empty()}
 function calculate(keys,projected=false){
  const areas=new Set(),seen=new Set(),a={basic:0,dist:0,free:0,areas,tracks:tracks.map(()=>({total:0,foundation:0,required:0}))}
  for(const k of keys){
   const c=catalog[k],real=record12(k),id=real?.equivalenceGroup||k
   if(!c?.cr||seen.has(id))continue
   seen.add(id)
   const {owner,kind,credits,outside,base}=creditPlacement12(p,m,k)
   let group
   if(owner){
    const index=tracks.indexOf(owner),bucket=a.tracks[index]
    group='track'+(index+1)
    bucket.total+=credits
    if(kind==='전기')bucket.foundation+=credits
    if(kind==='전필')bucket.required+=credits
   }else if(r.core98?.includes(k))group='dist'
   else if(outside||['일선','일교','일반선택','일반교양','교양'].includes(base))group='free'
   else if(base==='교필'&&!(state.profile.entry<2024&&k==='GEN0924'))group='basic'
   else if(base==='선필교'&&!r.core98){group='dist';if(real?.area)areas.add(real.area)}
   if(!group)continue
   if(!owner)a[group]+=credits
   const entry=projected&&m.audit.accepted.get(k)
   if(entry&&m.unconfirmed?.count&&unconfirmedEntry109(m,{code:k,id:entry.id})){
    unconfirmed[group].count++
    unconfirmed[group].credits+=credits
   }
  }
  return a
 }
 const now=calculate(m.doneCodes),after=calculate(m.codes,true)
 if(m.confirmed121){
  const s=m.confirmed121
  for(const key of ['basic','dist']){
   const n=key==='dist'?s.distribution:s.basic
   after[key]+=n-now[key];now[key]=n
  }
  now.areas=new Set(s.areas)
  after.areas=new Set([...now.areas,...[...m.audit.accepted.keys()].map(k=>record12(k)?.area).filter(Boolean)])
  now.tracks.forEach((x,i)=>{
   for(const [key,value] of [['total',s.credit[i]],['required',s.req[i]],['foundation',s.foundation[i]]]){
    after.tracks[i][key]+=value-x[key];x[key]=value
   }
  })
 }
 const checks=[['교양필수',now.basic,after.basic,r.minBasic],[r.core98?'미래플러스대학 핵심역량':'선택필수교양',now.dist,after.dist,r.distribution],['선필교 영역',now.areas.size,after.areas.size,r.minAreas]]
 const shared=m.confirmed121?.sharedBasic
 if(shared)checks.push(['공통 전공기초',Math.max(...now.tracks.map(x=>x.foundation)),Math.max(...after.tracks.map(x=>x.foundation)),r.majorBasic])
 tracks.forEach((t,i)=>{
  if(!t)return
  const x=now.tracks[i],y=after.tracks[i],prefix='제'+(i+1)+'트랙 '
  if(!shared)checks.push([prefix+'전공기초',x.foundation,y.foundation,r.majorBasic])
  checks.push([prefix+'전공필수',x.required,y.required,r.majorRequired])
 })
 return {now,after,unconfirmed,checks:checks.filter(x=>x[3]>0)}
}
function adjust12(model){
 const d=details12(model.p,model.m)
 model.detail12=d
 model.graduation=model.m.confirmed121?.graduation||[]
 const names=model.p.tracks
 if(names[0]&&!names[1]){
  model.rows=model.rows.filter(row=>row.id!=='track2')
  const major=model.rows.find(row=>row.id==='track1')
  if(major)major.label=(gates91()?.department?'소속 학과':'단일전공')+' · '+names[0]
 }
 const pending=state.profile.tracksPending&&!names.some(Boolean)
 // The cohort can establish common requirements without certifying a major.
 model.commonOnly=!!pending&&model.rows.some(r=>r.id==='total'&&r.target>0)
 if(pending){
  model.graduation=[]
  const exempt=state.profile.admissionCollege==='미래플러스대학'&&state.profile.entry===2026
  for(const r of model.rows)if(r.id==='track1'||r.id==='track2'){
   r.status=exempt?'해당 없음':'선택 전'
   r.label='제'+r.id.slice(-1)+'트랙 · '+(exempt?'해당 없음':'미선택')
  }
 }
 if(!model.basis&&!model.commonOnly)return model
 for(const r of model.rows){
  const i=['track1','track2'].indexOf(r.id)
  if(i<0?r.id!=='general':model.commonOnly)continue
  const checks=d.checks.filter(x=>i<0?!/^(제|공통)/.test(x):x[0].startsWith('제'+(i+1))||x[0]==='공통 전공기초')
  if(i>=0&&typeof campusStore!=='undefined'){
   const target=rules12(model.p).majorRequired
   if(!target&&rules12(model.p).convertedOnly)r.totalOnly110=true
   r.major=target>0?{actual:d.now.tracks[i].required,expected:d.after.tracks[i].required,target}:null
   r.review=model.graduation[i]
   r.earned=d.now.tracks[i].total;r.expected=d.after.tracks[i].total
   if(!r.unknown&&r.target){r.short=Math.max(0,r.target-r.expected);r.actualRatio=hexaPct(r.earned,r.target);r.projectedRatio=hexaPct(r.expected,r.target)}
  }
  if(r.actualRatio==null)continue
  const actualMet=r.actualRatio===100&&checks.every(x=>x[1]>=x[3])&&(!r.required?.length||r.doneRequired>=r.required.length)
  const projectedMet=r.projectedRatio===100&&checks.every(x=>x[2]>=x[3])&&(!r.required?.length||r.expectedRequired>=r.required.length)
  r.status=actualMet?'취득 충족':projectedMet?'계획상 충족':'부족';r.detailPending=!actualMet
  r.subMissing=checks.some(x=>x[2]<x[3])
  if(r.id==='general'&&r.short>0&&model.m.outsideElectives?.length){
   // Show a separate scenario. Outside credits never change the certified
   // ledger and cannot cover a missing course, area, or mandatory credits.
   const compulsory=checks.reduce((n,[label,,b,min])=>n+(label.includes('영역')?0:Math.max(0,min-b)),0)
   const available=model.m.outsideElectives.reduce((n,x)=>n+x.credits,0)
   const possible=Math.min(available,r.short-compulsory)
   if(possible>0){
    r.electiveReview={available,possible,courses:model.m.outsideElectives}
    if(r.short===possible&&!r.subMissing)r.status='일선 인정 확인'
   }
  }
  if(r.review){
   r.detailPending=true
   if(projectedMet)r.status=actualMet?'학점 충족 · 심사 확인':'학점 충족 예상 · 심사 확인'
  }
 }
 return model
}
function majorText(r,projected=false){
 if(!r.major&&r.totalOnly110)return '전공 총량 기준'
 if(!r.major)return r.required?.length?'필수 '+(projected?r.expectedRequired:r.doneRequired)+'/'+r.required.length+'개':'전필 기준 확인'
 const {actual,expected,target}=r.major
 return '전필 '+(projected?expected:actual)+'/'+target+'학점'
}
function remainingMajor(rows){
 return rows.filter(r=>r.track).map(r=>r.track+' '+(r.major?Math.max(0,r.major.target-r.major.expected)+'학점':'기준 확인')).join(' · ')
}
function creditHint110(model,key,focusable=false){
 const data=model?.detail12?.unconfirmed?.[key]
 if(!data)return ''
 const text='개설 미확정 '+data.count+'과목 · '+data.credits+'학점 포함'
 return ' data-estimate110="'+text+'" aria-description="'+text+'"'+(focusable?' tabindex="0"':'')
}
function hexHint110(model,index,focusable=false){
 const key=['basic','dist','track1','track2','free'][index]
 return key?creditHint110(model,key,focusable):''
}
function estimateLine110(model){
 const {p,rows}=model
 const single=p.tracks[0]&&!p.tracks[1]
 const first=single?(rules12(p).program==='학과제'?'소속 학과':'단일전공'):'1트랙'
 const items=[['track1',first],['track2','2트랙'],['general','교양']].map(([key,label],i)=>{
  const row=rows.find(r=>r.id===key)
  if(!row||row.unknown||!Number.isFinite(row.expected)||i<2&&!p.tracks[i])return ''
  return '<span data-hx-area="'+key+'"'+creditHint110(model,key,true)+'>'+label+' <b>'+row.expected+'학점</b></span>'
 }).join('')
 return items?'<div class="estimates110"><span>예상 학점</span>'+items+'</div>':''
}
