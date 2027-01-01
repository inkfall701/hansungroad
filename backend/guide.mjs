// Local k-nearest-neighbours over character and word TF-IDF. Prototype labels, not outcome predictions.
export const jobs=[
 ['백엔드 개발','백엔드 backend API 서버 NestJS 스프링 자바|데이터베이스 PostgreSQL 클라우드 서버 개발자|소프트웨어 엔지니어 백엔드 웹서버 웹개발','웹공학 빅데이터 모바일소프트웨어','자료구조 데이터베이스 네트워크 운영체제 웹서버 알고리즘 소프트웨어 시스템프로그래밍','SQL 개발자(SQLD)','수강신청 대기열 API를 만들고 동시 요청을 테스트하기'],
 ['AI·데이터','AI 인공지능 머신러닝 딥러닝 모델|빅데이터 데이터분석 분석가 통계 파이썬|데이터 사이언티스트 데이터엔지니어 추천시스템','빅데이터 비즈니스애널리틱스 응용산업데이터공학','통계 분석 데이터 인공지능 선형대수 머신러닝 비전','데이터분석 준전문가(ADsP)','공공데이터를 분석하고 근거를 표시하는 추천기 만들기'],
 ['정보보안','사이버보안 정보보호 보안관제|정보보안 보안 엔지니어 침해대응|시스템보안 보안분석가 네트워크보안','사이버보안 사물인터넷','보안 네트워크 리눅스 운영체제 데이터통신','정보보안기사','가상 서비스의 로그인 이상 징후를 시각화하기'],
 ['프론트엔드·앱','프론트엔드 frontend 웹 개발 React 자바스크립트|앱 개발 안드로이드 iOS 모바일 개발자|웹사이트 인터페이스 모바일소프트웨어','웹공학 모바일소프트웨어 UX/UI디자인','모바일 웹 안드로이드 ios 인터페이스 프로그래밍','정보처리기사','모바일 시간표와 접근성 좋은 강의 검색 화면 만들기'],
 ['UX·디자인','디자인 UX UI 디자이너 시각디자인|디지털콘텐츠 영상 애니메이션 디자인|게임 그래픽 콘텐츠 브랜딩','UX/UI디자인 시각디자인 게임그래픽디자인','디자인 그래픽 영상 사용자 콘텐츠 타이포','시각디자인기사','교내 시스템 사용성 조사와 개선 전후 비교'],
 ['서비스 기획·경영','서비스 기획 PM 기획자 창업|경영 재무 사업기획 회계|마케팅 브랜드 광고 전략','기업경영 비즈니스애널리틱스 회계·재무경영','서비스 경영 소비자 창업 마케팅 회계','사회조사분석사 2급','학생 인터뷰를 기반으로 캠퍼스 서비스 실험 설계하기'],
 ['로봇·기계','로봇 자동화 제어 공학|기계 설계 제조 기계공학|임베디드 전자 반도체 사물인터넷','AI로봇융합 기계시스템디자인 전자','설계 기계 회로 로봇 공학수학 제어 임베디드','일반기계기사','센서값을 수집해 동작을 제어하는 모형 만들기']
];
const features=s=>{
 const m=new Map();
 for(const word of s.toLowerCase().split(/[^a-z0-9가-힣]+/).filter(Boolean)){
  for(const n of [2,3,4])for(let i=0;i+n<=word.length;i++){
   const k=word.slice(i,i+n);m.set(k,(m.get(k)||0)+1);
  }
 }
 return m;
};
const corpus=jobs.flatMap((j,i)=>j[1].split('|').map(s=>({i,m:features(s)})));
const df=new Map();
for(const {m} of corpus)for(const k of m.keys())df.set(k,(df.get(k)||0)+1);
function vector(m){
 const out=new Map();let sq=0;
 for(const [k,n] of m)if(df.has(k)){
  const v=(1+Math.log(n))*(1+Math.log((corpus.length+1)/(1+df.get(k))));out.set(k,v);sq+=v*v;
 }
 for(const [k,v] of out)out.set(k,v/Math.sqrt(sq));
 return out;
}
for(const item of corpus)item.v=vector(item.m);
export function recommend(goal,selected,skip,items,study=1) {
 const q=vector(features(goal.replace(/개발자|개발직|취업|희망|목표/g,' ').replace(/\bai\b/ig,' 인공지능 ai ').replace(/앱/g,' 모바일 앱 ')));const votes=jobs.map(()=>0);
 for(const {i,score} of corpus.map(({i,v})=>({i,score:[...v].reduce((n,[k,w])=>n+w*(q.get(k)||0),0)})).sort((a,b)=>b.score-a.score).slice(0,4))votes[i]+=score**2;
 if(Math.max(...votes)<0.015)return {message:'목표를 구체적으로 입력해 주세요. 예를 들어 백엔드 개발, 데이터 분석, 보안, 디자인, 기획, 로봇 제어를 지원해요.'};
 const [job,,names,keywords,certificate,project]=jobs[votes.indexOf(Math.max(...votes))];
 const tracks=names.split(' '), terms=keywords.split(' ');
 const ranked=items.filter(c=>c.kind==='COURSE'&&!skip.has(c.code)&&!c.demo&&!c.inactive&&!c.titleMissing&&!c.legacy).map(c=>{
  const word=terms.find(k=>c.name.toLowerCase().replaceAll(' ','').includes(k));
  const related=c.tracks.find(t=>selected.includes(t));
  const relevant=c.tracks.some(t=>tracks.includes(t));
  const score=(word?6:0)+(related?3:0)+(relevant?2:0)-(c.level>Math.ceil(study/2)+1?3:0);
  return {code:c.code,score,level:c.level,why:[word&&word+' 관련',related&&related+' 트랙',!related&&'전공 인정 별도 확인'].filter(Boolean).join(' · ')};
 }).filter(x=>x.score>=5).sort((a,b)=>b.score-a.score||a.level-b.level||a.code.localeCompare(b.code));
 const activities=items.filter(x=>x.kind==='PROGRAM'&&x.notice&&x.open&&Date.parse(x.ends)>=Date.now()&&!x.demo&&!skip.has(x.code))
 .map(x=>({code:x.code,score:terms.filter(k=>x.name.includes(k)).length,ends:x.ends}))
 .sort((a,b)=>b.score-a.score||a.ends.localeCompare(b.ends));
 return {job,tracks,certificate,project,courses:ranked.slice(0,8),activity:activities.slice(0,2)};
}

import {resolveCourse,termOf,majorLabels,terms,year as courseYear} from './curriculum.mjs';
import {offering13} from './ui12/eligibility.mjs';
import {resolveHistory,coverage} from './academic-history.mjs';
import {transferCredits,transferDirectory} from './transfer.mjs';
import {trackGraduation,directory,browserGraduation} from './track-graduation.mjs';
import {departmentSource} from './department-requirements.mjs';
const grades={'A+':4.5,A0:4,'B+':3.5,B0:3,'C+':2.5,C0:2,'D+':1.5,D0:1,F:0};
// The registrar's L11H unit is the general elective list in the liberal arts
// curriculum. The same transcript label can instead mean an outside major,
// placement or internship. Never infer liberal arts credit from the label alone.
// https://www.hansung.ac.kr/hansung/6219/subview.do
// https://www.hansung.ac.kr/bbs/hansung/2127/63618/download.do#page=20
export function electiveSource63(item,slot,state,selected,credits,planned=false){
 if(!item||item.kind!=='COURSE'||item.demo||!(credits>0)||!(state.profile.entry>=2019)||
    !Number.isInteger(state.timelineBase)||!Number.isFinite(slot))return ''
 const year=state.timelineBase+Math.floor((slot-1)/2)
 // Historical grades keep their own year. Only a planned elective may use an earlier schedule.
 const rows=(planned&&year>item.catalogYear?plannedOffering109(item,year,termOf(slot))?.parts:
  item.catalogYear===year?item.assignments:item.past?.filter(a=>a.year===year))
  ?.filter(a=>a.active&&a.term===termOf(slot))
 if(!rows?.length||rows.some(a=>a.credits!==credits))return ''
 if(rows.every(a=>a.unit==='L11H'&&a.category==='일선'))return 'liberal'
 if(rows.every(a=>a.track&&!selected.includes(a.track)&&['전기','전필','전선'].includes(a.category)))return 'outside'
 return ''
}
// Derive one roadmap's targets without mutating shared cohort data.
export function planRules98(rules,tracks){
 if(!rules?.majorPrograms||!tracks?.[0]||tracks[1])return rules
 const name=tracks[0],creative=['문학문화콘텐츠학과','AI응용학과','융합보안학과','미래모빌리티학과','AI기계로봇공학과'].includes(name)
 // Future Plus orientation guide, pp. 23–24 (2026)
 // https://www.hansung.ac.kr/bbs/futureplus/1790/60979/download.do
 const department=['융합행정학과','호텔외식경영학과','뷰티디자인학과','비즈니스컨설팅학과','ICT융합디자인학과','AI·소프트웨어학과'].includes(name)
 const program=department?'학과제':creative&&rules.majorPrograms['창의융합대학 심화']?'창의융합대학 심화':'심화전공'
 const block=department?[9,12,57]:rules.majorPrograms[program]?.[0]
 if(!block?.length||!block.every(Number.isFinite))return rules
 const trackMin=block.reduce((a,b)=>a+b,0)
 const byName=rules.tracks?{...rules.tracks,[name]:{...rules.tracks[name],minCredits:trackMin}}:undefined
 return {...rules,program,trackMin,majorBasic:block.length===3?block[0]:0,majorRequired:block.length===3?block[1]:0,
  ...(department?{majorPrograms:{...rules.majorPrograms,[program]:[block]}}:{}),
  ...(department&&rules.entry===2026?{minAreas:0,distribution:15,core98:['GEN0868','GEN0765','GEN0878','GEN0892','GEN0962']}:{}),
  ...(byName?{tracks:byName}:{})}
}
// The student's own tracks are the only baseline, even when another roadmap
// is active. Resolve attempts once, before adding any hypothetical courses.
function roadmapChange103(state,items,rules,selected){
 const profile=state.profile,prior=[profile.track1||'',profile.track2||'']
 if(!prior[0]||!selected[0]||prior.every((t,i)=>t===(selected[i]||'')))return null
 const history=state.history.filter(h=>h.term<=profile.current&&(h.status==='done'||h.status==='failed'))
 if(!history.some(h=>h.status==='done'&&h.grade!=='F'))return null
 const codes=new Set(history.map(h=>h.code))
 const records=items.filter(c=>codes.has(c.code))
 const actual={...state,history,plans:[{id:state.active,tracks:prior,entries:[],leave:[]}]}
 const ledger=new Map()
 const stats=progress(actual,records,rules,{ledger})
 if(!stats.total&&!stats.unknown)return null
 const next=planRules98(rules,selected),program=next?.program||'융합전공 I'
 const targets=transferDirectory({coverage,courseYear},profile.entry,selected.filter(Boolean),true)
 if(targets.some(id=>!id)||new Set(targets).size!==targets.length||targets[0]==='Y070'||
   next?.majorPrograms?.[program]?.length!==targets.length)return {unavailable:true}
 const report=transferCredits({state:actual,items:records,stats,coverage,rules:next,targets,program})
 const rows={},electives=[0,0]
 let pending=0
 for(const d of report.details){
  const old=ledger.get(d.code)
  if(!old||old.general)continue
  if(old.elective)electives[0]+=d.credits
  // A general elective from the liberal arts catalogue stays in that bucket.
  if(old.liberal){electives[1]+=d.credits;continue}
  if(d.status==='general')continue
  const from=old.owner||'',to=d.to||''
  const before=from?old.category:old.elective?'일선':'확인 필요'
  const review=d.status==='review'
  const after=review?'확인 필요':to?d.category:'일선'
  if(after==='일선')electives[1]+=d.credits
  if(review)pending+=d.credits
  const start=from?prior.indexOf(from):-1,end=to?selected.indexOf(to):-1
  const changed=!review&&(before!==after||from!==to||start!==end)
  rows[d.code]={code:d.code,name:old.name,term:old.term,credits:d.credits,from,to,start,end,before,after,
   review,changed,unit:d.unit,reason:d.reason}
 }
 return {prior,selected:[...selected],rows,earned:stats.total,before:stats.credit,
  after:selected.map((_,i)=>report.after[i]?.earned||0),electives,pending,unknown:stats.unknown}
}
// Reuse a published offering only for the same semester in a later year.
// The estimated credits do not imply that registration is open.
export function plannedOffering109(course,year,term){
 if(!course||course.catalogYear>year)return null
 const offer=offering13(course,course.catalogYear,term)
 if(!offer||course.sectionUnits&&!course.sectionUnits.some(([y,t])=>y===course.catalogYear&&t===term))return null
 return {...offer,unconfirmed:course.catalogYear<year}
}
// The degree ledger and the course picker must agree on substitutes and level variants.
function basicGroup118(c,entry){
 if(entry<2024&&c.code==='GEN0924')return ''
 if(entry>=2019&&entry<=2023){
  const name=c.name.replaceAll(' ','')
  if(/^사고와표현/.test(name))return 'GEN0925'
  if(/코딩첫걸음/.test(name))return 'GEN0926'
 }
 const key=c.equivalenceGroup||c.code
 return key.startsWith('HSU-EQ-')?c.code:key
}
function basicTargets118(entry,rules){
 if(entry<2019)return (rules?.required||[]).map(label=>['legacy',label])
 const old=entry<2024
 return [['GEN0925',old?'사고와 표현(구과목 포함)':'사고와 표현'],
  ['REQ031','영어 독해·작문'],['REQ042','영어 청취·회화'],
  ['GEN0926',old?'코딩 첫걸음 또는 AI와 SW 기초':'AI와 SW 기초'],
  ...(!old?[['GEN0924','한성 이마기난스']]:[])]
}
export function progress(state,items,rules,options={}){
 const plan=state.plans.find(x=>x.id===state.active), selected=plan.tracks;
 const impact=options.impact!==undefined?options.impact:
  plan.roadmap98?roadmapChange103(state,items,rules,selected):null
 rules=planRules98(rules,selected)
 const catalog=new Map(items.map(x=>[x.code,x])), groups=new Map(), unknown=new Set();
 let gradeSum=0,gradeCr=0;
 const credit=[0,0],req=[0,0],foundation=[0,0],areas=new Set(), required=new Set(),pointsByTerm=new Map();
 let total=0,general=0,distribution=0,basic=0,unassigned=0,liberalElectives=0;
 const outsideElectives=[];
 const used=new Set(),recognized=[],completed=[],checkHistory=[],historicalCourses={};
 // Only the last finalized graded attempt counts, including a failed retake.
 const ordered=[...state.history].sort((a,b)=>a.term-b.term)
 const finalAttempt=new Map()
 for(const row of ordered){
  const c=catalog.get(row.code)
  if(c?.kind!=='COURSE'||c.demo||row.term>state.profile.current)continue
  if(row.status==='failed'||(row.status==='done'&&Object.hasOwn(grades,row.grade)))
   finalAttempt.set(c.equivalenceGroup||row.code,row)
 }
 for(const row of ordered){
  const item=catalog.get(row.code)
  const final=finalAttempt.get(item?.equivalenceGroup||row.code)
  if(item?.kind==='COURSE'&&final&&row!==final&&row.term<=final.term)continue
  const placement=impact?.rows?.[row.code]
  const earned=placement?.term===row.term&&row.status==='done'&&row.grade!=='F'?placement:null
  // Keep the original number of credits and the original grade. Only the
  // degree allocation can change. Never give a reviewed course major credit.
  const c=earned?{...item,credits:earned.credits,name:earned.name,baseCategory:earned.after,
   historicalYear:Number.isInteger(state.timelineBase)?state.timelineBase+Math.floor((row.term-1)/2):undefined,
   unitReview:earned.review,tracks:earned.to?[earned.to]:[],perTrack:earned.to?{[earned.to]:earned.after}:{},
   assignmentUnits:earned.unit?[earned.unit]:[]}:
   resolveHistory(item,row.term,selected,row.assignedTrack,state.timelineBase);
  if(!c||c.demo){if(row.status==='done')unknown.add(row.code);continue;}
  if(row.term>state.profile.current)continue;
  if(row.status==='failed'||row.status==='done'){
   const grade=row.status==='failed'?'F':row.grade;
   if(c.credits&&Object.hasOwn(grades,grade)){gradeSum+=grades[grade]*c.credits;gradeCr+=c.credits;}
  }
  if(row.status!=='done'||row.grade==='F')continue;
  if(c.kind==='COURSE'&&Number.isInteger(state.timelineBase)&&state.timelineBase+Math.floor((row.term-1)/2)<2026&&
   (!c.historicalYear||['토대','전지'].includes(c.baseCategory)))
    checkHistory.push(row.code);
  const k=c.equivalenceGroup||c.code;
  if(groups.has(k))continue;
  groups.set(k,row);used.add(c.code);
  if(c.kind==='COURSE'||row.recognitionVerified===true)recognized.push([c.code,row.term,c.credits]);
  if(c.kind!=='COURSE'){
   if(row.recognitionVerified===true){
    const t=Math.floor(row.term);const r=pointsByTerm.get(t)||{n:0,study:row.studyTerm};
    r.n+=c.points;pointsByTerm.set(t,r);
   }continue;
  }
  total+=c.credits;
  if(earned||c.historicalYear||c.unitReview)historicalCourses[c.code]={name:c.name,cr:c.credits,base:c.baseCategory,
    byTrack:c.perTrack,tracks:c.tracks,year:c.historicalYear};
  const source=electiveSource63(item,row.term,state,selected,c.credits,row.term>options.forecastAfter)
  if(options.ledger){
   const eligible=selected.filter(t=>t&&c.tracks.includes(t))
   const owner=eligible.length===1?eligible[0]:eligible.find(t=>t===row.assignedTrack)
   const general=['선필교','일교','교필','교양','소양','핵심','기초','자율'].includes(c.baseCategory)
   options.ledger.set(c.code,{term:row.term,name:c.name,owner,category:c.perTrack?.[owner]||c.baseCategory,
    general,liberal:source==='liberal',elective:!owner&&!c.unitReview&&!general&&
     (c.baseCategory==='일선'||source==='liberal'||source==='outside'&&!row.assignedTrack)})
  }
  if(earned?.review){unassigned+=c.credits;checkHistory.push(c.code);continue}
  if(earned?.after==='일선'){
   outsideElectives.push({code:c.code,name:c.name,credits:c.credits});continue
  }
  if(source==='liberal'){
   general+=c.credits;liberalElectives+=c.credits;continue
  }
  if(!earned&&source==='outside'&&!c.unitReview&&!row.assignedTrack){
   outsideElectives.push({code:c.code,name:c.name,credits:c.credits});continue
  }
  if(['선필교','일교','교필','교양','소양','핵심','기초','자율'].includes(c.baseCategory)){
    general+=c.credits;
    const core=rules?.core98?.includes(c.code)
    const area=rules?.core98?'':c.area
    if(core||area){if(c.area)areas.add(c.area);distribution+=c.credits}
    const group=c.baseCategory==='교필'?basicGroup118(c,state.profile.entry):''
    const counted=group&&!required.has(group)
    if(counted){basic+=c.credits;required.add(group)}
    // Only emit details for rows that survived grade, equivalence and transfer checks.
    if(options.liberalRows&&(counted||core||area||c.baseCategory==='선필교')){
     options.liberalRows.push({code:c.code,term:row.term,name:c.name,credits:c.credits,
      basic:counted?group:'',area:area||'',core:!!core,unmapped:!rules?.core98&&!area&&c.baseCategory==='선필교'})
    }
    continue;
  }
  const eligible=selected.filter(t=>c.tracks.includes(t));
  const t=eligible.length===1?eligible[0]:eligible.find(n=>n===row.assignedTrack);
  if(c.credits>0)completed.push({code:c.code,name:c.name,owner:t?selected.indexOf(t):-1,year:c.historicalYear,units:c.assignmentUnits});
  if(!t){if(eligible.length||c.unitReview)unassigned+=c.credits;continue;}
  const j=selected.indexOf(t);
  credit[j]+=c.credits;
  if(c.perTrack[t]==='전필')req[j]+=c.credits;
  if(c.perTrack[t]==='전기')foundation[j]+=c.credits;
 }
 let points=0,carry=0,last=-1;
 for(const [slot,r] of [...pointsByTerm].sort(([a],[b])=>a-b)){
   const max=r.study===8?400:200;
   const value=r.n+(last===slot-1?carry:0);
   points+=Math.min(value,max);carry=Math.min(200,Math.max(0,r.n-Math.max(0,max-(last===slot-1?carry:0))));last=slot;
 }
 const missing=basicTargets118(state.profile.entry,rules)
 const sharedBasic=rules?.sharedFoundation?.some(pair=>pair.every(t=>selected.includes(t)))||false;
 let projected=total;const past=new Set(groups.keys());
 const offered=new Set(),unconfirmed={count:0,credits:0};
 for(const row of [...state.history.filter(r=>r.status==='doing'),...plan.entries].sort((a,b)=>a.term-b.term)){
  const c=resolveCourse(catalog.get(row.code),row.term,selected,row.assignedTrack);if(!c||!c.credits||c.demo||row.term<state.profile.current||plan.leave.includes(row.term))continue;
  if(state.history.some(h=>h.code===row.code&&h.term===row.term&&(['failed','cancelled'].includes(h.status)||h.grade==='F')))continue;
  const g=c.equivalenceGroup||row.code;if(past.has(g))continue;
  const slot=termOf(row.term)
  if(Number.isInteger(state.timelineBase)&&row.status!=='doing'){
   const offer=plannedOffering109(c,state.timelineBase+Math.floor((row.term-1)/2),slot)
   if(!offer){offered.add(c.code);continue}
   if(offer.unconfirmed){unconfirmed.count++;unconfirmed.credits+=c.credits}
  }else if(c.inactive||c.legacy||(c.offeredTerms.length&&!c.offeredTerms.includes(slot))){offered.add(c.code);continue;}
  projected+=c.credits;past.add(g);
 }
 const graduation=trackGraduation(selected,state.profile.entry,plan.graduationMonth,completed,directory,departmentSource)
 if(checkHistory.length&&graduation.length)graduation[0].summary+=' 구분 변경·명칭 중복·과목표 미확보 항목은 종정시 이수구분과 대조하세요. '+[...new Set(checkHistory)].join(', ')
 return {...(impact?{roadmapChange:impact}:{}),recognized,total,projected,general,liberalElectives,outsideElectives,areas:[...areas],distribution,basic,points,unassigned,credit,req,foundation,sharedBasic,checkHistory,historicalCourses,graduation,
  gpa:gradeCr?(gradeSum/gradeCr).toFixed(2):null,unknown:unknown.size,checkOffering:offered.size,unconfirmed,
  missing:missing.filter(([k])=>!required.has(k)).map(x=>x[1]),
  missingCourses:missing.filter(([k])=>!required.has(k)).map(([code,label])=>({code,label})),targets:rules||null};
}

// Serialize only pure calculation functions. Never include account data in a static asset.
export function browserProgress(){
 return `${offering13.toString()}\n${plannedOffering109.toString()}\n${planRules98.toString()}\n${transferDirectory.toString()}
 ${basicGroup118.toString()}
 ${basicTargets118.toString()}
 const transferHEXA=(()=>{const termOf=${termOf.toString()},terms=${JSON.stringify(terms)};
 return ${transferCredits.toString()}})();
 const {academic121,electiveSource63}=(()=>{
   const coverage=${JSON.stringify({units:coverage.units,terms:coverage.terms})},courseYear=${courseYear};
   const transferCredits=transferHEXA;
   ${roadmapChange103.toString()}
   const grades=${JSON.stringify(grades)},terms=${JSON.stringify(terms)},majorLabels=${JSON.stringify(majorLabels)};
   const distinct=values=>[...new Set(values)];
   ${termOf.toString()}
   ${resolveCourse.toString()}
   ${resolveHistory.toString()}
   ${electiveSource63.toString()}
   ${browserGraduation()}
   ${progress.toString()}
   return {academic121:progress,electiveSource63}
 })();`
}

// The anonymous demo uses the same scorer without opening an account session.
export function browserAdvice(){
 return `const jobs=${JSON.stringify(jobs)},features=${features.toString()},vector=${vector.toString()},recommend=${recommend.toString()};
 const corpus=jobs.flatMap((j,i)=>j[1].split('|').map(s=>({i,m:features(s)}))),df=new Map();
 for(const {m} of corpus)for(const k of m.keys())df.set(k,(df.get(k)||0)+1);
 for(const item of corpus)item.v=vector(item.m);`;
}
