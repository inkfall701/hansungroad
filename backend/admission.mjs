// Shared by the profile form and the authenticated write path. Admission
// units are not inferred from the historical course catalogue.
// School notice 225681 (2026 entrants), 2027 admissions guide pp. 4, 34,
// https://www.hansung.ac.kr/hansung/7573/subview.do and /global/7586/subview.do.
export function admissions83(year){
 if(![2026,2027].includes(year))return null
 const next=year===2027,rows=[]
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
 for(const major of ['문학문화콘텐츠학과','AI응용학과','융합보안학과','미래모빌리티학과',...next?['AI기계로봇공학과']:[]])fixed(ai,major)
 const international=[
  ['한국언어문화교육학과','한국어교육'],['글로벌K비즈니스학과','글로벌비즈니스'],
  [next?'K-영상콘텐츠학과':'영상엔터테인먼트학과','영상·애니메이션디자인'],
  ['패션뷰티크리에이션학과','패션디자인','패션마케팅','패션크리에이티브디렉션',next?'AI뷰티디자인학과':'뷰티디자인매니지먼트학과','VMD·전시디자인'],
  ['SW융합학과','AI응용학과','융합보안학과'],['글로벌벤처창업학과','글로벌비즈니스']
 ]
 if(next)international.push(['글로벌정책학과'])
 for(const [unit,...blocked] of international)add(global,unit,'international',[unit],blocked)
 if(next)add(future,'AI디지털융합인재학부','plus',['AI디지털융합','AX디자인','AI경영컨설팅','AI법행정융합'])
 else for(const unit of ['융합행정학과','호텔외식경영학과','뷰티디자인학과','비즈니스컨설팅학과','ICT융합디자인학과','AI·소프트웨어학과'])add(future,unit,'department')
 const pool=rows.filter(r=>['division','arts','fixed'].includes(r.type)).flatMap(r=>r.choices)
 function get(unit){
  const r=rows.find(x=>x.unit===unit)
  if(!r)return null
  const {type,choices}=r,optional=['arts','fixed','international','plus'].includes(type)
  const first=type==='open'?[...rows.filter(x=>['division','fixed'].includes(x.type)).flatMap(x=>x.choices),'자기설계전공']:choices
  const second=type==='department'?[]:type==='plus'?choices:[...pool,'창업'].filter(t=>!r.blocked.includes(t))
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
  const sameMajor=!next&&(type==='arts'||type==='fixed')
  const guidance=sameMajor?info+' 단일전공을 신청할 때는 종합정보시스템에서 제2트랙에도 제1전공과 같은 전공을 선택하세요.':info
  return {...r,first,second,optional,info:guidance,sameMajor}
 }
 function stage(unit,studyTerm,calendarYear,semester,now=Date.now()){
  const r=get(unit)
  if(!r)return null
  const exempt=r.type==='department',active=studyTerm>=3&&!exempt
  const standard=!next&&calendarYear===2026&&semester>=2&&studyTerm>=2&&studyTerm<3
  const announced=standard||(!next&&studyTerm<2&&calendarYear===2026)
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
 return {rows,get,stage}
}

export function checkAdmission83(previous,body){
 const p=body?.profile,prior=previous?.admissionPolicy===1
 if(!p||!body.setupDone)return prior?'등록된 입학 정보를 유지해 주세요.':''
 const policy=admissions83(p.entry)
 const required=prior||p.admissionPolicy!==undefined||(!previous&&policy)
 if(!required)return p.tracksPending?'입학 정보를 확인하세요.':''
 if(!policy||p.admissionPolicy!==1||!Number.isInteger(p.studyTerm*2)||typeof p.studyTerm!=='number'||p.studyTerm<1||
    !Number.isInteger(p.current*2)||p.studyTerm>p.current||body.timelineBase!==p.entry||
    (prior&&(previous.entry!==p.entry||previous.admissionUnit!==p.admissionUnit||p.studyTerm<previous.studyTerm)))
  return '입학 연도와 소속, 이수 학기를 확인하세요.'
 const r=policy.get(p.admissionUnit)
 if(!r||r.college!==p.admissionCollege)return '입학 모집단위를 확인하세요.'
 const pending=p.studyTerm<3||r.type==='department'
 if(p.tracksPending!==pending)return '트랙 적용 학기를 확인하세요.'
 if(pending){
  const blank=ts=>Array.isArray(ts)&&ts.length===2&&ts.every(t=>t==='')
  if(p.track1!==''||p.track2!==''||!body.plans.every(q=>blank(q.tracks)&&(!q.versions||
     Array.isArray(q.versions)&&q.versions.every(v=>v&&(!v.tracks||blank(v.tracks))))))
   return '트랙 적용 전에는 트랙이 지정된 계획을 저장할 수 없어요.'
 }else if(!r.first.includes(p.track1)||p.track1===p.track2||!(r.second.includes(p.track2)||r.optional&&p.track2===''))
  return '학교에 등록된 제1·2트랙을 확인하세요.'
 return ''
}
