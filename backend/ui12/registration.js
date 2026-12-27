// Only use rules for the matching registrar snapshot. A later plan can use it
// as a forecast, but a new catalogue must not inherit old section numbers.
// registration-2026.json: course -> grade band / cohort -> section letters.
// "전" means all years, "24" means years 2 through 4. No row means unknown.
// Spring: school timetable pp. 2–23 and department tables, intersected with
// registrar sections. fallReference is advisory only (previous fall).
const sources102={
 winter:'https://hansung.ac.kr/bbs/hansung/2127/225623/artclView.do',
 spring:'https://www.hansung.ac.kr/bbs/hansung/143/80918/download.do',
 previous:'https://www.hansung.ac.kr/bbs/hansung/143/78214/download.do',
 guide:'https://www.hansung.ac.kr/bbs/hansung/143/80569/download.do',
 economics:'https://hansung.ac.kr/bbs/SclScn/1764/217869/artclView.do',
 security:'https://www.hansung.ac.kr/bbs/CreCon/1951/224319/artclView.do',
 core:'https://hansung.ac.kr/bbs/hansung/2127/224149/artclView.do',
 team:'https://hansung.ac.kr/bbs/CSE/1974/220193/artclView.do',
 it:'https://hansung.ac.kr/bbs/Engineering/1544/224230/artclView.do'
}
function gradeBand102(k){
 return k==='전'?'전 학년':k.length===1?k+'학년':k[0]+'~'+k[1]+'학년'
}
function program102(code){
 if(/^M050(131|161|162)$/.test(code))return [2,'2학기 이상 등록 · 프로젝트 신청 필요 · 전공 인정은 주임교수 승인 필수']
 if(/^M11100[3-9]$/.test(code))return [2,'2학기 이상 재학 · 지도교수 선정 및 운영위원회 승인 필요']
 if(/^IPP\d{4}$/.test(code))return [5,'4학기 이상 이수 · IPP 대상 전공 및 선발 확인']
 if(/^IPW\d{4}$/.test(code))return [7,'6학기 이상 이수 · SW개발 일학습병행 선발 확인']
 if(/^M1116\d\d$/.test(code))return [5,'4학기 이상 수료 · 산학협력교육 선발 및 학점인정위원회 승인 필요']
 if(code==='M111511')return [5,'4학기 이상 이수 · 창업교과 6학점·창업 시점·업종 확인 필요']
 if(/^M1112\d\d$/.test(code))return [0,'현장실습지원센터 선발 및 참여 자격 확인 필요']
}
function cohort102(group,profile){
 if(!group)return true
 const unit=profile.admissionUnit||'',college=profile.admissionCollege||''
 const name=college+' '+unit
 if(/글로벌인재/.test(group))return /글로벌인재/.test(name)
 if(/미래플러스/.test(group))return /미래플러스/.test(name)
 if(/상상력/.test(group))return /상상력인재/.test(name)
 if(!name.trim())return null
 if(/예술학부/.test(group))return /예술학부/.test(unit)
 if(/인문학부/.test(group))return /인문학부/.test(unit)
 if(/인문예술/.test(group)&&/인문|예술/.test(name))return true
 return group.replace(/\s/g,'').split('⸳').some(k=>name.replace(/\s/g,'').includes(k))
}
function seasonal102(code,year,term){
 if(year!==2026)return false
 // Registrar-listed general subjects with the seasonal guide's common eligibility.
 return term==='WINTER'?/^GEN(0778|0951|0966|092[456])$/.test(code):
  term==='SUMMER'&&/^GEN(0714|0723|0903|092[4567]|0941)$/.test(code)
}
function registration102(code,r,cal,study,profile,tracks,history,part){
 const {catalogYear:year,term}=cal,level=part?.level??r.level??0
 const spring=year===2026&&term==='SPRING',fall=year===2026&&term==='FALL'
 const grade=Math.ceil(Math.floor(study)/2),band=sectionBand93(code,year,term)
 const ref=cal.year>year?year+'년 참고 · ':''
 const block=reason=>({blocked:true,reason:ref+reason})
 const result=(label='',condition='',sections=[])=>({label:label?ref+label:'',condition,sections,band:!!band})
 const check=msg=>result(msg,msg)
 const winter=year===2026&&term==='WINTER'
 const thirdYear=winter&&code==='R010119'&&grade===3
 if(level>grade&&!thirdYear)return block(level+'학년 편성')
 const program=year===2026&&program102(code)
 if(program){
  if(study<program[0])return block(program[1])
  if(/^M050/.test(code)&&!spring&&!fall)return block('정규학기만 신청 가능')
  if(/^M1116/.test(code)&&!Number.isInteger(study)&&study>=8)return check('졸업학기 계절제 신청 불가 · 졸업 시점 확인')
  return check(program[1])
 }
 if(fall&&/^U12[12]\d{3}$/.test(code))return block('외부 사이버는 군 e러닝 전용')
 const list=(r.sectionUnits||[]).filter(([y,t,units])=>y===year&&t===term&&(!part?.unit||units.includes(part.unit)))
 if(r.sectionUnits&&!list.length)return block('이 소속에 개설된 분반 없음')
 const sections=list.filter(a=>a[4])
 if(!sections.length)return check('분반 및 수강 대상 확인 필요')
 if(thirdYear)return check('3학년은 잔여석이 있을 때 정정원 제출 필요')
 if(spring&&code==='GEN0992'){
  const school=profile.admissionCollege||profile.admissionUnit||''
  const required=/디자인/.test(school)?'8':/공과대학/.test(school)?'9':'7'
  if(school&&!sections.some(a=>a[4]===required))return block('해당 단과대학 분반 없음')
  return check('학년 확인 필요 · '+(school?required+'분반 대상':'단과대학별 분반 확인'))
 }
 const oldWriting=code==='GEN0925'&&profile.entry<2024&&history.some(h=>h.code===code||/사고와\s*표현/.test(h.name||'')&&h.cr===2)
 if((winter||fall)&&oldWriting)return check('사고와 표현 재수강 · 서면신청 필요')
 const has=id=>history.some(h=>h.code===id&&['done','doing'].includes(h.status))
 if(spring&&code==='R010109'){
  if(has('R012011'))return block('글로벌비즈니스 프리인턴십 이수자는 신청 불가')
  return check('사회과학 프리인턴십 · 서면신청 전용')
 }
 const approval=spring&&code==='R010019'&&['R016','R01C','R011','R012'].includes(part?.unit)
 const secure=fall&&/^Y0400(01|04|05|1[0-5])$/.test(code)
 if(secure&&code==='Y040001'&&[...tracks,profile.track1,profile.track2].includes('정보시스템')&&history.some(h=>h.code===code))return block('정보시스템 소속 재수강 제한')
 const springData=spring?registrationData102:null
 const bands=springData?.grades[code],groups=springData?.cohorts[code]
 const core=spring&&band,returning=grade>=2
 const repeat=({CTS0009:'7',CTS0018:'7',CTS0011:'8'})[code]
 const shift=({'주간':'주','야간':'야'})[profile.conditions?.shift]
 const forGroup=(obj,b)=>Object.keys(obj||{}).find(k=>obj[k].includes(b))
 const candidates=[]
 let reason=''
 for(const [,,,mode,b] of sections){
  let note='',label=''
  const opposite=shift&&mode!=='합'&&mode!==shift
  const group=forGroup(groups,b),match=cohort102(group,profile)
  if(match===false){reason='소속이 다른 전용 분반';continue}
  if(match===null)note='소속별 분반 확인 필요'
  if(core){
   const reserved=code==='GEN0926'?'9':'7'
   if(returning!==(reserved===b)||!returning&&!group){reason='해당 학년·소속의 분반 없음';continue}
   label=returning?'재학생반':'1학년반'
  }else if(bands){
   const k=forGroup(bands,b)
   if(!k){reason='시간표에 명시된 분반과 불일치';continue}
   if(k!=='전'&&(grade<Number(k[0])||grade>Number(k.at(-1)))){reason=gradeBand102(k)+' 대상';continue}
   label=gradeBand102(k)
   if(springData.audience[code])note='남녀 분반 확인 필요'
  }else if(fall&&band){
   // The new notice specifies a cohort, not a reliable section number.
   label=returning||profile.entry&&profile.entry<cal.year?'재학생반 우선':'신입생반 · 소속 확인'
  }else if(seasonal102(code,year,term)){
   label='계절학기 공통 대상 · 학년 별도 표기 없음'
  }else if(!level){
   const previous=fall&&registrationData102.fallReference[code]
   note=previous?'학년 미확정 · 전년도 2학기 '+gradeBand102(previous)+' 참고':'편성 학년 확인 필요'
  }
  if(spring&&repeat&&returning!==(repeat===b)){reason='재학생 전용 분반 구분';continue}
  if(spring&&code==='CTE0001'&&b==='B'){
   if(!returning&&profile.entry===cal.year){reason='편입생·재학생 전용';continue}
   note='편입생·재학생 서면신청 전용'
  }
  if(approval){
   if(b!=='N'){reason='트랙제는 N분반 서면신청만 가능';continue}
   note='주임교수 승인 후 서면신청'
  }else if(opposite){
   const oneWay=spring&&/^R01100[578]$/.test(code)
   if(oneWay?mode==='주':springData?.cross[code]?.includes(b)||core){
    reason='주야교차 불가';continue
   }
   if(!oneWay&&!springData?.allowCross[code]?.includes(b))note=note||'주야교차 가능 여부 확인 필요'
  }
  if(secure&&(b==='A'||code==='Y040014'&&b==='B')&&grade>=(/^Y04000/.test(code)?2:3))note='정정 기간 또는 서면신청만 가능'
  if(/^GEN015[6-9]$/.test(code))note='학군단 소속 확인 필요'
  candidates.push({b,note,label})
 }
 if(!candidates.length)return block(reason||'신청 대상 분반 없음')
 // A restricted section must not suppress an unrestricted alternative.
 const best=candidates.find(x=>!x.note)||candidates[0]
 const ids=candidates.filter(x=>x.note===best.note&&x.label===best.label).map(x=>x.b)
 const show=!(fall&&band)&&(core||secure||approval||spring&&repeat||ids.length<sections.length||best.note&&ids.length<4)
 const names=show&&ids.length<=6?ids.join('·')+'분반':''
 const team=spring&&/^V02[1-4]008$/.test(code)?'팀원과 동일 분반 신청':''
 return result([best.label,names,best.note,team].filter(Boolean).join(' · '),best.note,ids)
}

function notice102(code,year,term){
 if(year!==2026)return ''
 const notes=[],spring=term==='SPRING',fall=term==='FALL'
 const link=(s,key)=>notes.push('<p>'+year+'년 '+({SPRING:'1학기',FALL:'2학기',SUMMER:'여름',WINTER:'겨울'}[term]||'')+' · '+esc(s)+' <a href="'+sources102[key]+'" target="_blank" rel="noopener noreferrer">학교 안내 ↗</a></p>')
 const program=program102(code)
 if(program)link(program[1],'guide')
 if(seasonal102(code,year,term))link('계절학기 공통 신청 대상은 재학생과 휴학생입니다. 초과학기 중 휴학생은 제외되며 개별 분반의 학년 표기는 없어요.','guide')
 if(term==='WINTER'&&code==='GEN0925')link('구 교과 재수강 시 서면신청 대상인지 확인하세요.','winter')
 if(term==='WINTER'&&code==='R010119')link('3·4학년 대상 · 3학년은 잔여석이 있는 경우에만 정정원 제출','winter')
 if(spring){
  const {grades,cohorts,cross,audience}=registrationData102
  const group=obj=>Object.entries(obj||{}).map(([k,v])=>k+' '+[...v].join('·')+'분반').join(' / ')
  const bands=Object.entries(grades[code]||{}).map(([k,v])=>gradeBand102(k)+' '+[...v].join('·')+'분반')
  if(bands.length)link(bands.join(' / '),'spring')
  if(cohorts[code])link(group(cohorts[code]),'spring')
  if(audience[code])link(group(audience[code]),'spring')
  if(cross[code])link([...cross[code]].join('·')+'분반 주야교차 불가','spring')
  if(code==='R010019')link('트랙제는 A분반 신청 불가 · N분반만 소속 주임교수 승인 후 서면신청. 학부제는 제외.','economics')
  if(code==='R010109')link('전면 서면신청 · 글로벌비즈니스 프리인턴십 이수자 신청 불가','spring')
  if(code==='CTE0001')link('B분반은 편입생·재학생 서면신청 전용','spring')
  if(/^CTS(0009|0018|0011)$/.test(code))link((code==='CTS0011'?'8':'7')+'분반은 재학생반','spring')
  if(code==='GEN0992')link('인문사회·기타 7분반 / 디자인 8분반 / 공과대학 9분반','spring')
  if(/^V02[1-4]008$/.test(code))link('팀 구성 후 팀원 모두 동일 과목·동일 분반으로 신청','team')
  if(/^GEN015[68]$/.test(code))link('학군단 학생 전용','spring')
 }
 if(fall){
  if(sectionBand93(code,year,term))link('신입생 외에는 재학생반 우선. 졸업에 필요한 4학년·초과학기생의 서면신청은 담당 교수 허가 증빙과 정정원이 필요해요.','core')
  if(/^U12[12]\d{3}$/.test(code))link('외부 사이버는 군 e러닝만 개설 · 일반 신청 불가','core')
  if(/^V04/.test(code))link('IT융합공학부 서면신청은 학부 접수 후 담당 교수 승인 필요','it')
  const previous=registrationData102.fallReference[code]
  if(previous)link('편성 학년 미확정 · 2025년 2학기 '+gradeBand102(previous)+' 참고','previous')
 }
 return notes.join('')
}
function publishedGrade102(code,year,term){
 if(year!==2026)return ''
 if(term==='WINTER'&&code==='R010119')return '3~4학년 · 3학년 조건부'
 if(seasonal102(code,year,term))return '계절학기 공통 대상 · 학년 별도 표기 없음'
 const program=program102(code)
 if(program?.[0])return program[1].split(' · ')[0]
 const bands=term==='SPRING'&&registrationData102.grades[code]
 return bands?Object.keys(bands).map(gradeBand102).join(' / '):''
}
function confirmRegistration102(rows){
 const pending=rows.filter(x=>x.registration?.condition)
 if(!pending.length)return true
 const lines=pending.map(x=>x.name+' · '+x.registration.label)
 return window.confirm(lines.join('\n')+'\n\n종합정보시스템에서 수강 조건을 확인해 주세요. 로드맵에 담아도 승인이나 수강신청은 처리되지 않아요.\n계획에만 담을까요?')
}
