// The second regular term is the application stage. Only confirmed results
// from the university belong in the two credit-bearing slots.
function prepareAdmission83(profile){
 if(!profile||typeof trackRules==='undefined')return
 const policy=admissions83(profile.entry)
 if(!policy)return
 // New admission names may precede both the course catalogue and the
 // graduation handbook. They are displayable, never synthetic credit rules.
 const names=new Set(['',...policy.activeNames])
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
const conditionKeys91=['shift','student','language','CTE0001','CTE0002','design','selected','transfer','existing','converted']
function conditions91(read){
 return Object.fromEntries(conditionKeys91.map(k=>[k,read('pc91'+k)||'']))
}
function gates91(p=state.profile){
 const policy=admissions83(p.entry)
 return policy?.eligibility(p,state.history||[])
}
function admissionFields83(v){
 const s=state.profile,prior=s.admissionPolicy===1,first=!state.setupDone
 const year=Number(v.pentry),policy=admissions83(year)
 if(!policy)return '<p class="admission83-hint">학사 기준이 확인된 입학 연도(2000~2027)를 선택하세요.</p>'
 const field=(id,label,list,value,empty,locked=false,optional=false,same='',block=()=>'',labels={})=>{
  const option=t=>{
   const why=block(t)
   return '<option value="'+esc(t)+'"'+(why?' disabled title="'+esc(why)+'"':t===value?' selected':'')+'>'+esc(labels[t]||trackNames[t]||t)+(why?' · '+esc(why):'')+'</option>'
  }
  return '<div class="field"><label for="'+id+'">'+label+'</label><select id="'+id+'" '+(locked?'disabled':optional?'':'required')+'>'+
   (empty?'<option value="">'+empty+'</option>':'')+
   (same?'<option value="'+esc(same)+'"'+(value===same?' selected':'')+'>단일전공 · '+esc(same)+' (제1전공과 동일)</option>':'')+
   list.map(option).join('')+'</select></div>'
 }
 const colleges=[...new Set(policy.rows.map(r=>r.college))]
 const college=prior?s.admissionCollege:v.pcollege
 const units=policy.rows.filter(r=>r.college===college).map(r=>r.unit)
 const unit=prior?s.admissionUnit:units.length===1?units[0]:units.includes(v.punit)?v.punit:''
 const term=Number(v.pcurrent),y=Number(v.pcalyear),sem=Number(v.pcalsem)
 const r=policy.stage(unit,term,y,sem)
 let html=field('pcollege','입학 단과대학',colleges,college,'단과대학 선택',prior)+
  field('punit','입학 모집단위 · 전공',units,unit,'모집단위 선택',!units.length||prior)
 if(!r)return html+'<p class="admission83-hint">입학한 모집단위를 선택하면 소속과 트랙 신청 시기를 안내해요.</p>'
 const c=conditions91(id=>v[id]),shifts=policy.shifts(r)
 if(shifts.length===1)c.shift=shifts[0]
 const p={entry:year,studyTerm:term,current:(y-year)*2+sem,conditions:c,admissionUnit:unit,admissionCollege:college,track1:v.ptrack1,track2:v.ptrack2}
 const g=policy.eligibility(p,state.history||[],first?null:s)
 const extra=(k,title,items,empty,required=false)=>field('pc91'+k,title,items,c[k],empty,false,!required)
 html+=field('pc91shift','수업 구분',shifts,c.shift,'주간·야간 선택',shifts.length===1)
 if(!r.exempt)html+=extra('student','학적 구분',['외국인 유학생','학사편입'],r.type==='international'?'소속 자격 확인':'일반',r.type==='international')
 if(year===2027&&r.type==='international'){
  const both=unit==='글로벌K비즈니스학과'
  const choices=both?['한국어트랙','영어트랙']:[unit==='글로벌정책학과'?'영어트랙':'한국어트랙']
  if(!both)c.language=choices[0]
  html+=field('pc91language','입학 언어 트랙',choices,c.language,'언어 트랙 선택',!both)
 }
 if(year<2017)html+=extra('converted','학과제 입학생',['트랙제 전환 완료'],'종정시 전환 여부 확인',true)
 html+=admissionNote83(r)
 if(!r.exempt&&r.type!=='plus'){
  let details=''
  if(year>=2023){
   for(const [k,title] of [['CTE0001','컴퓨터프로그래밍'],['CTE0002','웹프로그래밍기초']]){
    const result=(state.history||[]).filter(x=>x.code===k&&x.status==='done'&&x.term<=p.current&&x.grade).sort((a,b)=>b.term-a.term)[0]
    details+=result?'<div class="field"><label>'+title+' · 이수내역</label><strong>'+esc(result.grade)+'</strong></div>':
     extra(k,title+' · 종정시 성적',['B0 이상','B0 미만','수강 중'],'미확인 · 미이수')
   }
  }
  if(unit==='상상력인재학부'&&year>=2025)details+=extra('design','창의융합전공설계',['이수','수강 중'],'미확인 · 미이수')
  details+=extra('selected','제2트랙 별도 선발 · 합격 학과',policy.separate,'해당 없음')
  if(r.active&&g.transferUnits.length)details+=extra('transfer','전과 승인 또는 전부(과) 예외 확인 소속',g.transferUnits,'해당 없음')
  if(r.active&&year<=2024)details+=extra('existing','모집 중지 전 배정 내역',['종정시 배정 확인'],'해당 없음')
  html+='<details class="checks91" '+(v.expand91?'open':'')+'><summary>성적 · 이수 · 선발 결과 확인</summary><p>이수내역을 먼저 사용해요. 누락된 성적과 승인 결과는 종정시에서 확인한 내용만 입력하세요. 두 트랙 모두 같은 소속이면 전과 예외 적용 여부를 학사운영팀에 확인하세요. 직접 입력한 정보는 학교 인증이 아니에요.</p><div class="my66-grid">'+details+'</div></details>'
 }
 if(r.active){
  const origin=policy.get(c.transfer)||r
  const names=[...new Set([...origin.first,...g.historic,...(!first&&s.track1?[s.track1]:[])])]
  const firstList=names.filter(t=>origin.first.includes(t)||!g.reason(t,1,'register'))
  const locked=origin.first.length===1&&firstList.length===1
  let t1=locked?origin.first[0]:v.ptrack1
  if(g.reason(t1,1,'register'))t1=''
  const single=origin.sameMajor&&prior&&!s.tracksPending&&s.track1===t1&&s.track2===''
  const t2=single&&v.ptrack2===''?t1:v.ptrack2
  const optional=!origin.sameMajor&&(origin.optional||['외국인 유학생','학사편입'].includes(c.student))
  const second=[...new Set([...origin.second,...g.historic,...(!first&&s.track2?[s.track2]:[])])].filter(t=>t!==t1&&(origin.second.includes(t)||!g.reason(t,2,'register')))
  html+=field('ptrack1','종정시 제1트랙',firstList,t1,'트랙 선택',locked,false,'',t=>g.reason(t,1,'register'))+
   field('ptrack2','종정시 제2트랙',second,t2,optional?'제2트랙 없음':'트랙 선택',false,optional,origin.sameMajor?t1:'',t=>g.reason(t,2,'register',t1))
  const msg=g.registration()||[v.ptrack1&&g.reason(v.ptrack1,1,'register'),t2&&t1!==t2&&g.reason(t2,2,'register',t1)].find(Boolean)
  if(msg)html+='<p class="admission83-hint" role="status">'+esc(msg)+'</p>'
 }
 return html
}
function refreshAdmission83(e){
 const id=e.target.id
 const timing=['pentry','pcalyear','pcalsem','pmanual94'].includes(id)
 if(!timing&&!['pcurrent','pcollege','punit','ptrack1'].includes(id)&&!id?.startsWith('pc91'))return
 const holder=$('admission83')
 if(!holder)return
 if(id==='pentry'&&!state.setupDone){
  const entry=Number($('pentry').value),calendar=$('pcalyear')
  if(admissions83(entry)&&entry>Number(calendar.value)){
   calendar.value=String(entry)
   $('pcalsem').value='1'
  }
 }
 if(timing)syncStudy94()
 const values=Object.fromEntries(profileFields.map(k=>[k,$(k)?.value??'']))
 values.expand91=holder.querySelector('.checks91')?.open
 if(id==='pcollege'||id==='pentry')values.punit=''
 if(id==='pentry')values.pcollege=''
 if(['pentry','punit','pcollege'].includes(id)){
  values.ptrack1=values.ptrack2=''
  for(const k of conditionKeys91)values['pc91'+k]=''
 }
 holder.innerHTML=admissionFields83(values)
 if(['pcollege','punit','ptrack1'].includes(id)||id.startsWith('pc91'))$(id)?.focus({preventScroll:true})
}
if(typeof document!=='undefined'){
 document.addEventListener('input',e=>{
  if(['pentry','pcalyear'].includes(e.target.id))syncStudy94()
 },true)
 document.addEventListener('change',refreshAdmission83,true)
}
