// The second regular term is the application stage. Only confirmed results
// from the university belong in the two credit-bearing slots.
function prepareAdmission83(profile){
 if(!profile?.admissionPolicy||typeof trackRules==='undefined')return
 const policy=admissions83(profile.entry)
 if(!policy)return
 // New admission names may precede both the course catalogue and the
 // graduation handbook. They are displayable, never synthetic credit rules.
 const names=new Set(['',...policy.rows.flatMap(r=>r.choices)])
 for(const name of names)if(!Object.hasOwn(trackRules,name)){
  Object.defineProperty(trackRules,name,{value:{credits:null,required:[]}})
  if(!Object.hasOwn(trackNames,name))Object.defineProperty(trackNames,name,{value:name||'미선택'})
 }
}
function stage83(p=state.profile){
 return admissions83(p.entry)?.stage(p.admissionUnit,p.studyTerm,year12(p.current),(p.current-1)%2+1)
}
function pendingLabel83(){
 return stage83()?.exempt?'학과제':'트랙 미선택'
}
function admissionLine83(){
 const s=state.profile,r=stage83()
 return `<div class="context-strip"><div><b>${esc(s.name)} · ${esc(s.admissionUnit)}</b><small>${esc(r?.when||'트랙 적용 전')}</small></div>${go('내 정보','settings','sm')}</div>`
}
function admissionNote83(r){
 if(!r)return ''
 return `<div class="admission83-note"><strong>${esc(r.phase)}</strong><p>${esc(r.info)}</p>
 ${r.exempt?'':'<p>'+esc(r.when)+'</p>'}<a href="${r.source}" target="_blank" rel="noopener noreferrer">한성대 기준 확인 ↗</a></div>`
}
function admissionFields83(v){
 const s=state.profile,prior=s.admissionPolicy===1,first=!state.setupDone
 const policy=admissions83(Number(v.pentry))
 const use=prior||first&&policy
 const field=(id,label,list,value,empty,locked=false,optional=false,same='')=>
  `<div class="field"><label for="${id}">${label}</label><select id="${id}" ${locked?'disabled':optional?'':'required'}>
   ${empty?'<option value="">'+empty+'</option>':''}
   ${same?'<option value="'+esc(same)+'"'+(value===same?' selected':'')+'>단일전공 · '+esc(same)+' (제1전공과 동일)</option>':''}
   ${list.map(t=>'<option value="'+esc(t)+'"'+(t===value?' selected':'')+'>'+esc(trackNames[t]||t)+'</option>').join('')}</select></div>`
 if(!use){
  const tracks=profileTracks66()
  return field('ptrack1','제1트랙',tracks,v.ptrack1,'트랙 선택')+field('ptrack2','제2트랙',tracks,v.ptrack2,'트랙 선택')
 }
 if(!policy)return ''
 const colleges=[...new Set(policy.rows.map(r=>r.college))]
 const college=prior?s.admissionCollege:v.pcollege
 const units=policy.rows.filter(r=>r.college===college).map(r=>r.unit)
 const unit=prior?s.admissionUnit:units.length===1?units[0]:units.includes(v.punit)?v.punit:''
 const r=policy.stage(unit,Number(v.pcurrent),Number(v.pcalyear),Number(v.pcalsem))
 let html=field('pcollege','입학 단과대학',colleges,college,'단과대학 선택',prior)+
  field('punit','입학 모집단위 · 전공',units,unit,'모집단위 선택',!units.length||prior)
 if(!r)return html+'<p class="admission83-hint">입학한 모집단위를 선택하면 소속과 트랙 신청 시기를 안내해요.</p>'
 html+=admissionNote83(r)
 if(r.active){
  const t1=r.first.length===1?r.first[0]:v.ptrack1
  const single=r.sameMajor&&prior&&!s.tracksPending&&s.track1===t1&&s.track2===''
  const t2=single&&v.ptrack2===''?t1:v.ptrack2
  const optional=r.optional&&!r.sameMajor
  html+=field('ptrack1','종정시 제1트랙',r.first,t1,'트랙 선택',r.first.length===1)+
   field('ptrack2','종정시 제2트랙',r.second.filter(t=>t!==t1),t2,optional?'단일전공 · 제2트랙 없음':'트랙 선택',false,optional,r.sameMajor?t1:'')
 }
 return html
}
function refreshAdmission83(e){
 if(!['pentry','pcalyear','pcalsem','pcurrent','pcollege','punit','ptrack1'].includes(e.target.id))return
 const holder=$('admission83')
 if(!holder)return
 const values=Object.fromEntries(profileFields.map(id=>[id,$(id)?.value??'']))
 if(e.target.id==='pcollege')values.punit=''
 if(['pentry','punit','pcollege'].includes(e.target.id))values.ptrack1=values.ptrack2=''
 if(e.target.id==='pentry'&&!state.setupDone&&values.pcurrent==='1')$('pcalyear').value=values.pcalyear=values.pentry
 if(e.target.id==='ptrack1'&&!$('punit'))return
 holder.innerHTML=admissionFields83(values)
 if(['pcollege','punit','ptrack1'].includes(e.target.id))$(e.target.id)?.focus({preventScroll:true})
}
if(typeof document!=='undefined')document.addEventListener('change',refreshAdmission83,true)
