// Shared by the profile form and the authenticated write path. Admission
// units are not inferred from the historical course catalogue.
// School notice 225681 (2026 entrants), 2027 admissions guide pp. 4, 34,
// https://www.hansung.ac.kr/hansung/7573/subview.do and /global/7586/subview.do.
export function admissions83(year){
 // The current application catalogue is separate from the student's intake.
 // Older department-system entrants must explicitly confirm track conversion.
 if(!Number.isInteger(year)||year<2000||year>2027)return null
 const next=year===2027,rows=[]
 const retired={
  '이민·다문화':2021,'시스템경영공학':2021,'생산물류시스템':2021,'컨설팅':2021,
  '문학문화콘텐츠':2022,'글로컬역사':2022,'역사문화콘텐츠':2022,'제품·서비스디자인':2022,
  '지능시스템':2022,'사물인터넷':2022,'ICT융합엔터테인먼트':2022,
  '영미문학문화':2023,'금융·데이터분석':2023,'정보시스템':2023,'사이버보안':2023
 }
 const previousNames={'글로컬역사':'역사문화큐레이션','역사문화콘텐츠':'역사콘텐츠','제품·서비스디자인':'UX/UI디자인','영미문학문화':'영미문화콘텐츠','금융·데이터분석':'경제금융투자'}
 const historicUnit=t=>['영미문학문화','글로컬역사','역사문화콘텐츠','문학문화콘텐츠','이민·다문화'].includes(t)?'크리에이티브인문학부':
  t==='제품·서비스디자인'?'ICT디자인학부':t==='금융·데이터분석'?'미래융합사회과학대학':'IT공과대학'
 const design=next?'AI디자인대학':'디자인대학',ai=next?'AI융합대학':'창의융합대학'
 const arts='크리에이티브인문예술대학',future='미래플러스대학',global='글로벌인재대학'
 const add=(college,unit,type,choices=[],blocked=[])=>rows.push({college,unit,type,choices,blocked})
 const fixed=(college,unit)=>add(college,unit,'fixed',[unit])
 add(arts,'크리에이티브인문학부','division',['영미문화콘텐츠','영미언어정보','역사문화큐레이션','역사콘텐츠','지식정보문화','디지털인문정보학','한국어교육'])
 for(const major of ['동양화전공','서양화전공','한국무용전공','현대무용전공','발레전공'])add(arts,'예술학부 · '+major,'arts',[major])
 add('미래융합사회과학대학','미래융합사회과학대학','division',['국제무역','글로벌비즈니스','기업·경제분석','경제금융투자','공공행정','법&정책','부동산','스마트도시·교통계획','기업경영','비즈니스애널리틱스','회계·재무경영'])
 add(design,next?'AI패션학부':'글로벌패션산업학부','division',['패션마케팅','패션디자인','패션크리에이티브디렉션'])
 add(design,next?'AI융합디자인학부':'ICT디자인학부','division',['미디어디자인','영상·애니메이션디자인','UX/UI디자인','시각디자인','인테리어디자인','VMD·전시디자인','게임그래픽디자인'])
 fixed(design,next?'AI뷰티디자인학과':'뷰티디자인매니지먼트학과')
 add('IT공과대학','IT공과대학','division',['모바일소프트웨어','빅데이터',next?'지능형실감미디어공학':'디지털콘텐츠·가상현실','웹공학','전자','시스템반도체',...next?[]:['기계시스템디자인','AI로봇융합'],'산업공학','응용산업데이터공학'])
 add(ai,'상상력인재학부','open')
 const separate=['문학문화콘텐츠학과','AI응용학과','융합보안학과','미래모빌리티학과',...next?['AI기계로봇공학과']:[]]
 for(const major of separate)if(year>=(major==='미래모빌리티학과'?2024:major==='융합보안학과'?2023:2022))fixed(ai,major)
 const international=[
  ['한국언어문화교육학과','한국어교육'],['글로벌K비즈니스학과','글로벌비즈니스'],
  [next?'K-영상콘텐츠학과':'영상엔터테인먼트학과','영상·애니메이션디자인'],
  ['패션뷰티크리에이션학과','패션디자인','패션마케팅','패션크리에이티브디렉션',next?'AI뷰티디자인학과':'뷰티디자인매니지먼트학과','VMD·전시디자인'],
  ['SW융합학과','AI응용학과','융합보안학과'],['글로벌벤처창업학과','글로벌비즈니스']
 ]
 if(next)international.push(['글로벌정책학과'])
 if(year>=2025)for(const [unit,...blocked] of international.filter(([u])=>year>=2026||u!=='글로벌벤처창업학과'))add(global,unit,'international',[unit],blocked)
 if(next)add(future,'AI디지털융합인재학부','plus',['AI디지털융합','AX디자인','AI경영컨설팅','AI법행정융합'])
 else if(year>=2018)for(const unit of ['융합행정학과','호텔외식경영학과','뷰티디자인학과','비즈니스컨설팅학과','ICT융합디자인학과','AI·소프트웨어학과'])add(future,unit,'department')
 const pool=[...new Set([...rows.filter(r=>['division','arts','fixed'].includes(r.type)).flatMap(r=>r.choices),...separate])]
 const self='자기설계전공',open='상상력인재학부'
 const all=[...pool,'창업',self,...rows.filter(r=>['international','plus','department'].includes(r.type)).flatMap(r=>r.type==='department'?[r.unit]:r.choices)]
 const activeNames=[...new Set([...all,...Object.keys(retired)])]
 function get(unit){
  const r=rows.find(x=>x.unit===unit)
  if(!r)return null
  const {type,choices}=r,optional=['arts','fixed','international','plus'].includes(type)
  const first=type==='open'?[...rows.filter(x=>['division','fixed'].includes(x.type)).flatMap(x=>x.choices),...year>=2025?[self]:[]]:choices
  const second=type==='department'?[]:type==='plus'?choices:[...pool,'창업',...(type==='international'?rows.filter(x=>x.type==='international'&&x.unit!==unit).map(x=>x.unit):[])].filter(t=>!r.blocked.includes(t))
  const info={
   division:'입학한 모집단위 안에서 제1트랙을 선택해요. 제2트랙은 다른 모집단위에서도 선택할 수 있어요.',
   open:'자율전공으로 입학해요. 제1트랙 소속으로 옮기거나 요건을 갖춰 자기설계전공을 선택할 수 있어요. 예술학부와 글로벌인재대학은 제1트랙에서 제외돼요.',
   arts:'입학한 예술학부 전공이 제1전공이에요. 단일전공으로 이수하거나 제2트랙을 선택할 수 있어요.',
   fixed:'입학 학과가 제1전공이에요. 단일전공으로 이수하거나 제2트랙을 선택할 수 있어요.',
   international:'입학 학과가 기본 소속이에요. 제2트랙은 선택 사항이며 소속 학과의 모트랙은 제외돼요.',
   department:'입학 학과에서 이수해요. 일반 트랙 신청 대상에 포함되지 않아요.',
   plus:'학부 안에서 AI디지털융합, AX디자인, AI경영컨설팅, AI법행정융합 중 한 개 또는 두 개를 선택해요.'
  }[type]
  // In notice 225681 (III.2.e), a single major is entered twice in the SIS.
  // HEXA keeps one credit-bearing slot so courses cannot be counted twice.
  const sameMajor=['arts','fixed','international'].includes(type)
  const baseInfo=type==='open'&&year<2025?'제1트랙으로 선택한 모집단위가 소속이 돼요. 자기설계전공은 2025학번부터 선택할 수 있어요.':info
  const guidance=sameMajor?baseInfo+' 단일전공을 신청할 때는 종합정보시스템에서 제2트랙에도 제1전공과 같은 전공을 선택하세요.':baseInfo
  return {...r,first,second,optional,info:guidance,sameMajor}
 }
 function stage(unit,studyTerm,calendarYear,semester,now=Date.now()){
  const r=get(unit)
  if(!r)return null
  const exempt=r.type==='department',active=studyTerm>=3&&!exempt
  const standard=year===2026&&calendarYear===2026&&semester>=2&&studyTerm>=2&&studyTerm<3
  const announced=standard||(year===2026&&studyTerm<2&&calendarYear===2026)
  const window=now<Date.parse('2026-11-02T10:00:00+09:00')?'신청 전':now<=Date.parse('2026-11-20T17:00:00+09:00')?'신청 기간':'신청 마감'
  const phase=exempt?'학과제':active?'배정 결과 확인':studyTerm<2?'신청 전':standard?window:'신청 공지 확인'
  const when=exempt?'일반 트랙 신청 대상 아님':active?'종합정보시스템에 반영된 전공과 트랙을 확인해 주세요.':
   (r.type==='plus'?'2학년 진학 시 학부 내 선택':'두 번째 정규학기에 신청 · 2학년부터 적용')+
   (announced?' · 2026년 2학기 신청 기간 11월 2일 10시~20일 17시':' · 세부 일정은 해당 학기 학사공지 확인')
  const source=r.type==='international'?'https://hansung.ac.kr/global/7586/subview.do':
   next?'https://www.hansung.ac.kr/hansung/7573/subview.do':
   'https://www.hansung.ac.kr/bbs/hansung/2127/225681/artclView.do'
  return {...r,active,exempt,phase,when,source}
 }
  // See 2026-2 track change notice (sections 2, 3 and 5), 225681,
 // /hansung/6213/subview.do and /hansung/7573/subview.do. Do not
 // carry a past semester's seat count forward as a standing permission.
 const shiftFor=t=>{
  if(t==='게임그래픽디자인')return next?'주간':'야간'
  if(['한국어교육','융합보안학과','미래모빌리티학과',self,open].includes(t)||
     rows.some(r=>(r.type==='arts'||r.type==='international'||r.unit===(next?'AI융합디자인학부':'ICT디자인학부')||
      next&&(r.college===ai||r.college==='IT공과대학'))&&r.choices.includes(t)))return '주간'
  return ''
 }
 function shifts(r){
  if(!r)return []
  if(r.type==='department')return ['야간']
  if(r.type==='plus')return ['주간','야간']
  if(['arts','international','open'].includes(r.type)||next&&[ai,'IT공과대학'].includes(r.college))return ['주간']
  return ['주간','야간'].filter(s=>r.first.some(t=>!shiftFor(t)||shiftFor(t)===s))
 }
 function home(t){
  if(Object.hasOwn(retired,t))return historicUnit(t)
  if(t===self)return open
  return rows.find(r=>r.choices.includes(t))?.unit
 }
 function basis(p){
  const u=p.admissionUnit||home(p.track1)
  return get(u)
 }
 function gradeReason(p,history,code,mode){
  const title=code==='CTE0001'?'컴퓨터프로그래밍':'웹프로그래밍기초'
  const entries=history.filter(x=>x.code===code&&x.term<=p.current)
  const done=entries.filter(x=>x.status==='done'&&x.grade!=null&&x.grade!=='').sort((a,b)=>b.term-a.term)[0]
  const grade=String(done?.grade||'').trim().toUpperCase()
  if(/^[AB](?:0|\+)?$/.test(grade))return ''
  const manual=p.conditions?.[code]
  if(!done&&manual==='B0 이상')return ''
  if(mode!=='register'&&(!done&&manual==='수강 중'||entries.some(x=>x.status==='doing'&&x.term===p.current)))
   return title+' 수강 중이에요. B0 이상 확정 전에는 예비 트랙이 필요해요.'
  return title+' B0 이상이 필요해요. '+(grade?'확인 성적 '+grade:'내 정보에서 이수 결과를 확인하세요.')
 }
 function eligibility(p,history=[],previous=null){
  const r=basis(p),c=p.conditions||{},term=Math.floor(p.studyTerm??p.current),own=[p.track1,p.track2]
  const approved=c.transfer,options=shifts(r),shift=c.shift||(options.length===1?options[0]:'')
  const assigned=previous?[previous.track1,previous.track2]:[]
  const oldGroup=home(own[0]),registered=r?.type==='open'&&own[0]&&own[0]!==self?get(oldGroup):r
  const effective=approved&&get(approved)||registered
  const currentYear=year+Math.floor((p.current-1)/2)
  const historic=Object.keys(retired).filter(t=>year<retired[t])
  const list=[...new Set([...activeNames,...own.filter(Boolean)])]
  function registration(){
   if(!r||r.college!==p.admissionCollege)return '입학 단과대학과 모집단위를 확인하세요.'
   if(!shifts(r).includes(shift))return '소속의 주간·야간 구분을 선택하세요.'
   if(year<2017&&c.converted!=='트랙제 전환 완료')return '2016학번 이전은 종정시에서 트랙제 전환 여부를 확인하세요.'
   if(r.type==='international'&&c.student!=='외국인 유학생')return '글로벌인재대학은 소속 외국인 유학생만 선택할 수 있어요.'
   if(approved&&(!transferUnits.includes(approved)||term<3))return '전과 승인 소속을 확인하세요.'
   if(next&&r.type==='international'&&(!['영어트랙','한국어트랙'].includes(c.language)||
     (r.unit!=='글로벌K비즈니스학과'&&c.language!==(r.unit==='글로벌정책학과'?'영어트랙':'한국어트랙'))))return '소속 학과의 입학 언어 트랙을 확인하세요.'
   if(c.selected&&!separate.includes(c.selected))return '제2트랙 선발 학과를 확인하세요.'
   return ''
  }
  const transferUnits=rows.filter(x=>['division','fixed'].includes(x.type)&&x.unit!==r?.unit&&
   !['ICT디자인학부','AI융합디자인학부'].includes(x.unit)&&(!shift||shifts(get(x.unit)).includes(shift))).map(x=>x.unit)
  function reason(name,slot,mode='change',partner=''){
   const first=slot===1,record=mode==='register',before=record?assigned:own
   if(!name)return '전공·트랙을 선택하세요.'
   if(name===partner)return '같은 트랙을 중복으로 선택할 수 없어요.'
   if(!record&&name===own[slot-1])return ''
   if(!record&&!shift&&first&&shiftFor(name))return '내 정보에서 주간·야간을 확인하세요.'
   if(!r)return '내 정보에서 입학 소속을 먼저 확인하세요.'
   if(r.type==='international'&&c.student!=='외국인 유학생')return '내 정보에서 글로벌인재대학 소속 유학생 여부를 확인하세요.'
   if(r.type==='department')return '학과제 소속으로 다른 트랙을 선택할 수 없어요.'
   if(record&&name===before[slot-1]&&previous?.admissionUnit===r.unit&&previous?.conditions?.shift===shift&&
      previous?.conditions?.transfer===approved)return ''
   if(!record&&mode!=='initial'&&(term<3||term>7))return '트랙 변경은 정규 3~7학기에 가능해요.'
   if(r.type==='plus'&&!r.choices.includes(name))return 'AI디지털융합인재학부 안에서만 선택할 수 있어요.'
   if(first&&name==='창업')return '창업은 제2트랙으로만 선택할 수 있어요.'
   const origin=record||mode==='initial'?get(approved)||r:effective
   const legacy=Object.hasOwn(retired,name)
   if(legacy&&!(record&&historic.includes(name)&&(c.existing==='종정시 배정 확인'||before.includes(name))))
    return retired[name]+'년 모집 중지 · 기존 배정은 유지되며 예외 변경은 학사운영팀 확인이 필요해요.'
   if(!record&&before.some(t=>previousNames[t]===name))return '기존 트랙의 일대일 개편 대상이라 변경할 수 없어요.'
   if(name===self&&(year<2025||r.unit!==open||!first))return '2025학번부터 상상력인재학부 제1트랙으로만 선택할 수 있어요.'
   if(name===self&&!['이수','수강 중'].includes(c.design))return '창의융합전공설계를 이수했거나 수강 중이어야 해요.'
   if(rows.some(x=>x.type==='international'&&x.unit===name)&&
      (r.type!=='international'||c.student!=='외국인 유학생'))return '글로벌인재대학 소속 외국인 유학생 전용이에요.'
   if(first){
    if(!origin)return '내 정보에서 현재 소속을 확인하세요.'
    if(!origin.first.includes(name)&&!(legacy&&(origin.unit===historicUnit(name)||origin.type==='open'))){
     if(origin.type==='open')return '상상력인재학부의 제1트랙 선택 범위에 포함되지 않아요.'
     if(['fixed','arts','international'].includes(origin.type))return '제1전공은 배정받은 소속 전공으로 고정돼요.'
     return '소속 밖 제1트랙은 전과 선발 후 내 정보에 승인 소속을 등록하세요.'
    }
    const required=shiftFor(name)
    if(required&&required!==shift&&!(record&&name==='한국어교육'&&year<=2024&&c.existing==='종정시 배정 확인'))
     return required+' 제1트랙이에요. 주야간 교차 선택은 제2트랙에서만 가능해요.'
   }else{
    const unit=get(approved)||r
    if(unit.blocked.includes(name))return '소속 학과의 모트랙이라 제2트랙으로 선택할 수 없어요.'
    if(!unit.second.includes(name)&&!legacy)return '소속에서 선택할 수 없는 제2트랙이에요.'
    if(separate.includes(name)&&c.selected!==name&&!(record&&before[1]===name))
     return '제2트랙은 별도 선발 대상이에요. 내 정보에 해당 학과의 합격 결과를 입력하세요.'
   }
   if(name==='창업'&&currentYear===2026&&term>4)return '2026년 신설 창업트랙은 해당 연도 2학년만 신청할 수 있어요.'
   if(name==='미래모빌리티학과'&&currentYear===2026&&term>6)return '2026년에는 2·3학년만 신청할 수 있어요.'
   if(record&&before[slot-1]===name)return ''
   if(year>=2023){
    if(['모바일소프트웨어','빅데이터'].includes(name))return gradeReason(p,history,'CTE0001',mode)
    if(['디지털콘텐츠·가상현실','지능형실감미디어공학','웹공학'].includes(name))return gradeReason(p,history,'CTE0002',mode)
   }
   return ''
  }
  function pair(ts,mode='change'){
   const a=ts?.[0],b=ts?.[1]
   const one=reason(a,1,mode)
   if(one)return one
   if(!b&&((get(approved)||r)?.optional||['학사편입','외국인 유학생'].includes(c.student)))return ''
   return reason(b,2,mode,a)
  }
  // Plans may project an initial choice before registration. This never
  // writes to either of the registered slots on the student profile.
  const planningMode=p.tracksPending?'initial':'change'
  const department=r?.type==='department'?r.unit:''
  // Notice 223374 §5. A past intake alone is not an approved exception.
  // Only the evening Korean Education intake closed. The day track remains
  // an option for a cross-shift second major.
  function intake110(name,slot){
   const night=name==='한국어교육'&&slot===1&&shift==='야간'
   const stop=night?2025:Object.hasOwn(retired,name)?retired[name]:0
   if(!stop)return null
   const label=String(year).slice(-2)+'학번 · '+stop+'학년도부터 '+(night?'야간 ':'')+'모집 중지'
   if(own[slot-1]===name)return {retained:true,note:label+' · 내 정보에 등록된 기존 배정을 유지할 수 있어요.'}
   const prior=year<stop&&history.some(h=>h.assignedTrack===name&&h.status==='done'&&h.grade!=='F'&&
    h.term>=1&&h.term<=p.current&&year+Math.floor((h.term-1)/2)<stop)
   if(prior&&currentYear<stop+3)return {exception:true,note:label+' · 중지 전 이수 기록이 있어요. 중지 후 3년 이내 전공 이수 가능 여부를 학사운영팀과 상담하고 방문 신청하세요.'}
   return {blocked:true,note:label+' · '+(year>=stop?'입학 당시 신규 모집이 중단된 트랙이에요.':
    currentYear>=stop+3?'예외 변경을 위한 전공 이수 기간이 지났어요.':'중지 전 이수 기록이 확인되지 않아 신규 선택할 수 없어요.')}
  }
  function planSlot(name,slot,partner=''){
   const intake=intake110(name,slot)
   if(intake?.retained)return ''
   if(intake)return intake.note
   if(department)return slot===1&&name===department?'':'소속 학과의 단일전공으로만 설계할 수 있어요.'
   return reason(name,slot,planningMode,partner)
  }
  // A hypothetical roadmap still needs a real, non-duplicated set of majors.
  // Registration and simulation continue to use reason() and pair().
  function projectionError(ts,savedTracks){
   if(!Array.isArray(ts)||ts.length!==2||ts.some(t=>typeof t!=='string'||t&&!list.includes(t)))
    return '목록에 있는 전공·트랙을 선택하세요.'
   const [a,b]=ts
   if(!a)return '1트랙을 선택하세요.'
   if(a===b)return '같은 트랙을 중복으로 선택할 수 없어요.'
   // Existing drafts can still be opened without making a discontinued
   // track available to a different plan or slot.
   if(!savedTracks||!ts.every((t,i)=>t===savedTracks[i])){
    for(const [i,t] of ts.entries()){
     const intake=intake110(t,i+1)
     if(intake?.blocked)return t+' · '+intake.note
    }
   }
   const single=department===a||(get(approved)||r)?.optional||['학사편입','외국인 유학생'].includes(c.student)
   return !b&&!single?'2트랙을 선택하세요.':''
  }
  function planPair(ts){
   if(!Array.isArray(ts)||ts.length!==2||ts.some(t=>typeof t!=='string'))return '로드맵의 전공·트랙을 확인하세요.'
   if(department)return ts[1]?'학과제에는 제2트랙이 없어요.':planSlot(ts[0],1)
   return pair(ts,planningMode)
  }
  function interest(t){
   if(!t)return '관심 트랙을 선택하세요.'
   if(own.includes(t)||r?.type==='department'&&t===r.unit)return ''
   const mode=p.tracksPending?'initial':'change'
   const a=reason(t,1,mode),b=reason(t,2,mode)
   if(!a||!b)return ''
   return a===b||t===self||r?.type==='plus'?a:'1트랙 · '+a+' 2트랙 · '+b
  }
  return {r,list,transferUnits,historic,reason,pair,intake110,planSlot,planPair,projectionError,department,interest,registration}
 }
 return {rows,get,stage,eligibility,shifts,shiftFor,basis,separate,activeNames,retired}
}

// The builder records the exact virtual pair in its career settings. Changing
// either slot elsewhere cannot inherit a previous pair's advisory-only status.
function isExploration108(q,row=q){
 const selected=(row===q?q.career68:row.edit91?.career68)?.exploreTracks
 return q.roadmap98===true&&Array.isArray(selected)&&selected.length===2&&
  Array.isArray(row.tracks)&&selected.every((t,i)=>t===row.tracks[i])
}

// Preserve blank starter plans and old snapshots. Only explicit roadmap
// projections can carry majors while the student's registration is pending.
export function pendingPlans98(body,priorPlans=[]){
 const p=body.profile,g=admissions83(p.entry)?.eligibility(p,body.history)
 const old=new Map(priorPlans.map(q=>[q.id,q]))
 for(const q of body.plans){
  const saved=old.get(q.id)
  if(q.versions&&!Array.isArray(q.versions))return '계획 복원 내역을 확인하세요.'
  for(const row of [q,...(q.versions||[])]){
   if(!row)return '계획 복원 내역을 확인하세요.'
   const ts=row.tracks
   if(row!==q&&ts===undefined)continue
   if(Array.isArray(ts)&&ts.length===2&&ts.every(t=>t===''))continue
   if(q.roadmap98!==true||!g)return '트랙 신청 전에는 로드맵에서만 희망 전공을 선택할 수 있어요.'
   const prior=saved?.roadmap98&&[saved,...(saved.versions||[])].some(x=>
    Array.isArray(ts)&&ts.length===2&&ts.every((t,i)=>x?.tracks?.[i]===t))
   if(prior&&row!==q)continue
   if(prior&&saved.tracks.every((t,i)=>ts[i]===t))continue
   const issue=isExploration108(q,row)?g.projectionError(ts):g.planPair(ts)
   if(issue)return issue
  }
 }
 return ''
}

export function checkAdmission83(previous,body,priorPlans=[]){
 const p=body?.profile,prior=previous?.admissionPolicy===1
 if(!p||!body.setupDone)return prior?'등록된 입학 정보를 유지해 주세요.':''
 const policy=admissions83(p.entry)
 const unchanged=previous&&['entry','track1','track2','admissionUnit','admissionCollege','admissionPolicy','tracksPending','studyTerm'].every(k=>previous[k]===p[k])&&
   JSON.stringify(previous.conditions)===JSON.stringify(p.conditions)
 if(!policy)return unchanged?'':'지원하는 입학 연도를 확인하세요.'
 const gates=policy.eligibility(p,body.history,previous)
 const reviewPlans=()=>{
  const old=new Map(priorPlans.map(q=>[q.id,q]))
  for(const q of body.plans){
   const saved=old.get(q.id),interest=q.career68?.interestTrack
   if(interest&&interest!==saved?.career68?.interestTrack){
    const blocked=gates.interest(interest)
    if(blocked)return blocked
   }
   if(!p.tracksPending&&(!saved||saved.tracks.some((t,i)=>t!==q.tracks[i]))){
    const issue=isExploration108(q)?gates.projectionError(q.tracks):gates.pair(q.tracks)
    if(issue)return issue
   }
  }
  return ''
 }
 // Existing records were created without shift and selection evidence.
 // Keep their exact assignments, but validate new simulations and interests.
 if(unchanged&&!p.tracksPending&&!prior)return reviewPlans()
 if(unchanged&&prior&&p.tracksPending&&!p.conditions&&p.studyTerm>=3&&gates.r?.type!=='department')return '트랙 적용 학기를 확인하세요.'
 if(p.admissionPolicy!==1||!Number.isInteger(p.studyTerm*2)||typeof p.studyTerm!=='number'||p.studyTerm<1||
    typeof p.current!=='number'||!Number.isInteger(p.current*2)||p.studyTerm>14||p.studyTerm>p.current||body.timelineBase!==p.entry||
    (prior&&(previous.entry!==p.entry||previous.admissionUnit!==p.admissionUnit||p.studyTerm<previous.studyTerm)))
  return '입학 연도와 소속, 현재 학년·학기를 확인하세요.'
 const r=policy.get(p.admissionUnit)
 if(!r||r.college!==p.admissionCollege)return '입학 모집단위를 확인하세요.'
 const missing=gates.registration()
 if(missing&&!(unchanged&&prior&&!previous.conditions))return missing
 const pending=p.studyTerm<3||r.type==='department'
 if(p.tracksPending!==pending)return '트랙 적용 학기를 확인하세요.'
 if(unchanged&&prior&&!pending)return reviewPlans()
 if(pending){
  if(p.track1!==''||p.track2!=='')return '트랙 적용 전에는 내 정보에 트랙을 등록할 수 없어요.'
  const issue=pendingPlans98(body,priorPlans)
  if(issue)return issue
 }else{
  const problem=gates.pair([p.track1,p.track2],'register')
  if(problem)return problem
 }
 return reviewPlans()
}
