// Recommendations are derived from existing validated plan and schedule records.
export function taskSort128(items){
 return [...items].sort((a,b)=>a.rank-b.rank||(a.date||'').localeCompare(b.date||'')||a.key.localeCompare(b.key,'ko'))
}
export function academicTasks128(data){
 const items=[],rows=data.rows||[],checks=data.checks||[]
 const add=(key,rank,label,title,reason,cta,action,value)=>items.push({key,rank,label,title,reason,cta,action,value})
 const number=n=>Number.isFinite(n)?Number(n.toFixed(1)):null
 const amount=(n,u)=>number(n)+u
 if(data.pending>0)add('pending',0,'우선 확인','지난 학기 이수 결과 '+data.pending+'건 확인',
  (data.pendingName?data.pendingName+' · ':'')+'미확인 결과는 취득·예상 학점에 포함되지 않아요.','이수 결과 입력','nav','confirm')
 if(data.gap>0)add('gap',1,'우선 확인','학적 공백 '+data.gap+'학기 확인','휴학·복학 또는 이수 기록을 확인해야 정확한 학점 계산이 가능해요.','학적 기록 확인','nav','leave')
 if(data.issues?.length)add('audit',2,'우선 확인','수강계획 확인 '+data.issues.length+'건',data.issues[0],'검증 상세 확인','audit','grad')
 if(data.changes>0)add('changes',3,'우선 확인','미반영 학업 변경사항 '+data.changes+'건','현재 로드맵에 실제 변경사항을 반영할지 검토하세요.','경로 재설계','nav','recover')
 if(data.retake)add('retake',4,'우선 확인','재수강 인정 관계 확인','동일·대체 과목 인정 여부를 확인해 주세요.','졸업요건 확인','nav','grad')
 if(data.chooseTrack)add('track-choice',12,'로드맵','관심 트랙과 진로 설정하기','트랙 선택 전에는 공통 요건을 먼저 확인할 수 있어요.','첫 로드맵 만들기','nav','builder')
 else if(!data.basis&&!data.commonOnly)add('basis',5,'우선 확인','졸업 기준 확인','입학 연도·소속에 맞는 졸업 기준이 확정되지 않았어요.','내 정보 확인','nav','settings')
 if(data.blocked)add('return',15,'학적','복학 일정 확인하기',data.termLabel+' · 휴학 기간으로 설정되어 있어요.','휴학·복학 기록','nav','leave')
 else if(!data.hasCurrent&&!data.chooseTrack)add('current',45,'학기 준비',data.termLabel+' 과목 확인하기','현재 학기에 등록된 교과목이 없어요.','로드맵 확인','nav','road')
 if(data.basis||data.commonOnly){
  for(const row of rows){
   if(!['total','track1','track2','general','points'].includes(row.id)||row.unknown||!(row.target>0)||!Number.isFinite(row.expected))continue
   if(data.commonOnly&&row.id.startsWith('track'))continue
   const unit=row.unit||'학점',isTrack=row.id.startsWith('track'),i=isTrack?Number(row.id.slice(-1)):0
   const sub=checks.filter(([label,a,b,target])=>Number.isFinite(b)&&Number.isFinite(target)&&target>b&&
    (isTrack?(label.startsWith('제'+i+'트랙 ')||i===1&&label==='공통 전공기초'):row.id==='general'&&!/^(제|공통)/.test(label)))
   const gap=Math.max(0,row.target-row.expected)
   if(sub.length){
    const [label,actual,expected,target]=sub[0],u=label.includes('영역')?'개':'학점'
    const reason='계획 포함 '+amount(expected,u)+' / 기준 '+amount(target,u)+(sub.length>1?' · 다른 부족 요건 '+(sub.length-1)+'개':'')+(gap>0?' · 총량 '+amount(gap,unit)+' 부족':'')
    add('req-'+row.id,10,'졸업 준비',label+' '+amount(target-expected,u)+' 부족',reason,'부족 요건 확인','metric',row.id)
   }else if(isTrack&&Array.isArray(row.required)&&Number.isFinite(row.expectedRequired)&&row.expectedRequired<row.required.length){
    add('req-'+row.id,10,'졸업 준비','제'+i+'트랙 필수과목 '+(row.required.length-row.expectedRequired)+'개 부족',
     '현재 계획에 포함되지 않은 필수과목을 확인하세요.','부족 요건 확인','metric',row.id)
   }else if(gap>0){
    const label=isTrack?'제'+i+'트랙 전공학점':row.id==='total'?'전체 졸업학점':row.label
    const reason=(Number.isFinite(row.earned)?'취득 '+amount(row.earned,unit)+' · ':'')+'계획 포함 '+amount(row.expected,unit)+' / 기준 '+amount(row.target,unit)
    add('req-'+row.id,row.id==='total'?25:row.id==='points'?22:14,'졸업 준비',label+' '+amount(gap,unit)+' 부족',reason,row.id==='points'?'비교과 활동 찾기':'부족 요건 확인',row.id==='points'?'nav':'metric',row.id==='points'?'activity':row.id)
   }
  }
 }
 return taskSort128(items)
}
export function deadlineTasks128(programs,{interested=[],finished=[],now=Date.now(),from,to}={}){
 const wanted=new Set(interested),done=new Set(finished),seen=new Set(),items=[]
 const day=n=>new Date(n+32400000).toISOString().slice(0,10)
 const today=day(now)
 for(const p of programs){
  if(!p?.id||seen.has(p.id)||!wanted.has(p.id)||done.has(p.id)||p.source!=='official'||p.open!==true)continue
  const end=Date.parse(p.end),last=Date.parse(p.last),effective=Math.min(end,last)
  if(!Number.isFinite(effective)||effective<now)continue
  const date=day(effective)
  if(date<today||from&&date<from||to&&date>to)continue
  const days=(Date.parse(date)-Date.parse(today))/86400000
  const time=new Date(effective+32400000).toISOString().slice(11,16)
  const early=last<end,when=days===0?'오늘':('D-'+days)
  seen.add(p.id)
  items.push({key:'deadline-'+p.id,rank:days===0?6:18,label:'신청 일정',title:p.name+' · '+when+' '+(early?'운영 종료':'마감'),
   reason:date.slice(5).replace('-','.')+' '+time+' (한국 시간) · 학교 포털에서 신청 여부를 확인하세요.',cta:'공고 확인',action:'program',value:p.id,date})
 }
 return taskSort128(items)
}
export function overlaps128(rows,date){
 const timed=rows.filter(r=>r.date===date&&Number.isFinite(r.start)&&Number.isFinite(r.end)&&r.end>r.start)
 const pairs=[]
 for(let i=0;i<timed.length;i++)for(let j=i+1;j<timed.length;j++){
  const a=timed[i],b=timed[j],start=Math.max(a.start,b.start),end=Math.min(a.end,b.end)
  if(start<end)pairs.push({a,b,start,end})
 }
 return pairs.sort((a,b)=>a.start-b.start||a.end-b.end)
}
export function weekTasks128(v,{currentWeek=false,inTerm=false,missing=[],evidenceFailed=false,ready=false}={}){
 const tasks=[],add=(key,rank,label,title,reason,cta,value,date)=>tasks.push({key,rank,label,title,reason,cta,action:'weekly',value,date})
 const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
 const names=(items)=>items[0]+(items.length>1?' 외 '+(items.length-1)+'개':'')
 for(const date of v.dates){
  const pairs=overlaps128(v.rows,date)
  if(!pairs.length)continue
  const {a,b,start,end}=pairs[0]
  add('overlap-'+date,5,'일정 확인',date.slice(5).replace('-','.')+' · '+a.title+' / '+b.title+' 시간 겹침',
   clock(start)+'~'+clock(end)+(pairs.length>1?' · 겹치는 조합 총 '+pairs.length+'건':'')+' · 등록된 일정 기준','겹치는 일정 보기','task-conflicts',date)
 }
 if(inTerm&&missing.length){
  if(evidenceFailed)add('section-retry',7,'시간표 확인','학교 분반 정보 연결 실패','수강 중인 과목의 시간표를 확인하지 못했어요.','다시 불러오기','retry')
  else if(ready){
   const choices=missing.filter(x=>x.selectable).map(x=>x.name),unavailable=missing.filter(x=>!x.selectable).map(x=>x.name)
   if(choices.length)add('sections',8,'시간표 확인',names(choices)+' 분반 선택 필요','수강 분반을 선택하면 실제 시간표에 반영돼요.','분반 선택','task-sections')
   if(unavailable.length)add('no-section',12,'시간표 확인',names(unavailable)+' 시간표 정보 확인','확인 가능한 학교 분반 시간이 없어요. 수업 정보를 확인해 주세요.','수업 정보 보기','task-sections')
  }
 }
 const unresolved=[...v.rows.filter(r=>r.start==null),...v.notes.filter(r=>
  (!r.termLabel||currentWeek)&&!(r.kind==='비교과'&&v.rows.some(e=>e.id&&e.code===r.code&&e.date>=r.from&&e.date<=r.to)))]
 const unique=new Map()
 for(const r of unresolved){
  const k=r.kind+'|'+(r.code||r.id||r.title)
  if(!unique.has(k))unique.set(k,r)
 }
 const unknown=[...unique.values()]
 if(unknown.length)add('unscheduled',16,'일정 확인',names(unknown.map(r=>r.title))+' 시간·세부 일정 확인',
  '시간이 확정되지 않았거나 실제 시각 대신 교시만 표시된 일정이에요.','미정 일정 보기','task-pending')
 return taskSort128(tasks)
}
export function tasksBrowser128(){
 return [taskSort128,academicTasks128,deadlineTasks128,overlaps128,weekTasks128].map(f=>f.toString()).join('\n')
}
