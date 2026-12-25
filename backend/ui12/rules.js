// The timeline uses 1, 1.5, 2, 2.5 for spring, summer, fall, winter.
function year12(t){return Number(state.timelineBase)+Math.floor((t-1)/2)}
function term12(t){return ['SPRING','SUMMER','FALL','WINTER'][Math.round((t-1)*2)%4]}
function record12(code){return typeof campusStore==='undefined'?null:campusStore.real.get(code)}
function rules12(){
 const y=state.profile.entry
 if(typeof campusStore!=='undefined')return campusStore.data.rules[y]||{}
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
function details12(p,m){
 const r=rules12(), tracks=p.tracks
 function calculate(keys){
  const areas=new Set(),seen=new Set(),a={basic:0,dist:0,free:0,areas,tracks:tracks.map(()=>({total:0,foundation:0,required:0}))}
  for(const k of keys){
   const c=catalog[k],real=record12(k),id=real?.equivalenceGroup||k
   if(!c?.cr||seen.has(id))continue
   seen.add(id)
   const e=m.audit.done.get(k)||m.audit.accepted.get(k),slot=e?.term
   const history=state.history.find(h=>h.code===k&&h.term===slot)
   const parts=real?.assignments?.filter(x=>x.active&&x.term===term12(slot))||[]
   const targets=tracks.filter(t=>parts.length?parts.some(x=>x.track===t&&['전필','전선','전기'].includes(x.category)):c.tracks.includes(t))
   const assigned=targets.length===1?targets[0]:history?.assignedTrack||p.entries.find(x=>x.code===k&&x.term===slot)?.assignedTrack
   if(targets.includes(assigned)){
    const bucket=a.tracks[tracks.indexOf(assigned)],kind=parts.find(x=>x.track===assigned)?.category||c.byTrack?.[assigned]||c.base
    bucket.total+=c.cr
    if(kind==='전기')bucket.foundation+=c.cr
    if(kind==='전필')bucket.required+=c.cr
   }else if(c.base==='교필'&&!(state.profile.entry<2024&&k==='GEN0924'))a.basic+=c.cr
   else if(c.base==='선필교'){a.dist+=c.cr;if(real?.area)areas.add(real.area)}
   else if(['일선','일교','일반선택','일반교양'].includes(c.base))a.free+=c.cr
  }
  return a
 }
 const now=calculate(m.doneCodes),after=calculate(m.codes)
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
 const checks=[['교양필수',now.basic,after.basic,r.minBasic],['선택필수교양',now.dist,after.dist,r.distribution],['선필교 영역',now.areas.size,after.areas.size,r.minAreas]]
 const shared=m.confirmed121?.sharedBasic
 if(shared)checks.push(['공통 전공기초',Math.max(...now.tracks.map(x=>x.foundation)),Math.max(...after.tracks.map(x=>x.foundation)),r.majorBasic])
 tracks.forEach((t,i)=>{
  const x=now.tracks[i],y=after.tracks[i],prefix='제'+(i+1)+'트랙 '
  if(!shared)checks.push([prefix+'전공기초',x.foundation,y.foundation,r.majorBasic])
  checks.push([prefix+'전공필수',x.required,y.required,r.majorRequired])
 })
 return {now,after,checks:checks.filter(x=>x[3]>0)}
}
function adjust12(model){
 const d=details12(model.p,model.m)
 model.detail12=d
 model.graduation=model.m.confirmed121?.graduation||[]
 if(!model.basis)return model
 for(const r of model.rows){
  const i=['track1','track2'].indexOf(r.id)
  if(i<0&&r.id!=='general')continue
  const checks=d.checks.filter(x=>i<0?!/^(제|공통)/.test(x):x[0].startsWith('제'+(i+1))||x[0]==='공통 전공기초')
  if(i>=0&&typeof campusStore!=='undefined'){
   const target=rules12().majorRequired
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
  if(r.review){
   r.detailPending=true
   if(projectedMet)r.status=actualMet?'학점 충족 · 심사 확인':'학점 충족 예상 · 심사 확인'
  }
 }
 return model
}
function majorText(r,projected=false){
 if(!r.major)return r.required?.length?'필수 '+(projected?r.expectedRequired:r.doneRequired)+'/'+r.required.length+'개':'전필 기준 확인'
 const {actual,expected,target}=r.major
 return '전필 '+(projected?expected:actual)+'/'+target+'학점'
}
function remainingMajor(rows){
 return rows.filter(r=>r.track).map(r=>r.track+' '+(r.major?Math.max(0,r.major.target-r.major.expected)+'학점':'기준 확인')).join(' · ')
}
