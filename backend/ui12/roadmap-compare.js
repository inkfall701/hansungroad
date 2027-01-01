// Runs inside the builder closure so validation and persistence have one owner.
;(()=>{
 const library=workspaceViews.recommend
 const modes=[
  {id:'degree',title:'졸업 집중형',short:'필수 이수 우선',description:'남은 필수과목과 개설 기회가 적은 과목을 앞 학기에 배치해요.',maxOutside:0},
  {id:'work',title:'취업 집중형',short:'직무 경험 우선',description:'같은 요건을 채우는 과목 중 희망 직무와 관련된 실습과 프로젝트를 먼저 골라요.',maxOutside:2},
  {id:'even',title:'균형형',short:'학기 부담 분산',description:'전공과 교양을 채우면서 학점이 적은 학기에 직무 관련 과목을 나눠 담아요.',maxOutside:1}
 ]
 let session=null,showLibrary=false
 const stamp=p=>JSON.stringify([stamp91(p),state.profile.goal,state.representative,state.unverifiedGap,state.outside17])
 const valid=s=>session===s&&plan()===s.p&&stamp(s.p)===s.stamp
 const keyOf=x=>x.code||x.id
 function uniqueName(base){
  let name=base,n=2
  while(state.plans.some(p=>p.name===name))name=base+' ('+(n++)+')'
  return name
 }
 function career(p){
  const saved=careerSettings68(p),s=path98(p.tracks,{...p.career68,goal:saved.goal})
  s.route=saved.route
  const suggestions=[]
  for(const i of s.kind98==='split'?[0,1]:[0]){
   const a=i?'area2':'area',g=i?'goal2':'goal'
   s[g]=String(s[g]||'').trim()
   if(!title89(s[a])){
    const inferred=area68(s[g],[p.tracks[i]||''],[],'')[0]
    s[a]=title89(inferred)?inferred:''
   }
   if(!s[g]&&careers89[s[a]]?.length){
    s[g]=careers89[s[a]][0][0]
    suggestions.push(s[g])
   }
  }
  return {settings:s,suggestions}
 }
 function init(p){
  session?.worker?.terminate()
  const s={p,stamp:stamp(p),...career(p),results:[],message:'',phase:'idle',detail:0,inDetail:false,visit:null}
  session=s
  return s
 }
 function assess(s){
  const err=planError91(s.p,null)||careerIssue92(s.settings)
  if(err)return err
  if(!rules12(s.p)?.minTotalCredits)return '입학 연도에 맞는 졸업 기준을 먼저 확인해 주세요.'
  return ''
 }
 const pause=()=>new Promise(r=>setTimeout(r,0))
 function progress(s,msg){
  s.message=msg
  const out=$('compare-progress')
  if(session===s&&out)out.textContent=msg
 }
 function syncActivities(v,rows,mode,conflicts){
  const {engine,s}=v
  const current=state.profile.current
  const period=engine.available.filter(t=>t>=current&&studyAt(engine.blank,t)<9)
  if(!period.length)return
  let gap=engine.inspect(rows,s).points
  const pool=activities({...v,rows},'program',true)
   .filter(x=>period.includes(x.term)&&!conflicts.has(x.code))
   .sort((a,b)=>mode.id==='degree'?(b.points||0)-(a.points||0)||b.score-a.score:b.score-a.score||(b.points||0)-(a.points||0))
  const extras=new Map()
  for(const x of pool){
   if(!gap&&(!mode.maxOutside||extras.size>=mode.maxOutside))break
   if((extras.get(x.term)||0)>=2)continue
   const left=gap&&x.points>0?engine.inspect([...rows,x],s).points:gap
   if(left>=gap&&(!mode.maxOutside||!x.score||extras.size>=mode.maxOutside))continue
   if(!validate89(engine.planOf([...rows,x],s)))continue
   rows.push({...x,auto:true,why:[x.why,x.points?x.points+'P 예상':'포인트 미정'].filter(Boolean).join(' · ')})
   gap=left;extras.set(x.term,(extras.get(x.term)||0)+1)
  }
  // External notices have a recruitment deadline, not a guaranteed activity date.
  // Plan the application in the current open term only.
  if(!mode.maxOutside||!period.includes(current))return
  const outside=activities({...v,rows,term:current},'outside')
   .filter(x=>!conflicts.has(x.id)&&x.score>0)
  for(const x of outside.slice(0,mode.maxOutside))rows.push({...x,auto:true,why:'지원 검토 · '+x.why})
 }
 async function compute(s){
  s.phase='busy'
  const check=()=>{
   if(!valid(s)||page!=='recommend'||showLibrary)throw Error('cancelled')
  }
  try{
   await pause();check()
   const v=setup87(s.p,true)
   const engine=v.engine
   if(!engine.start){
    s.phase='empty';s.message='배치할 수 있는 남은 학기가 없어요. 학년과 휴학 기록을 확인하세요.';return
   }
   const conflicts=new Set()
   if(typeof ActivityCenter170!=='undefined'){
    const activity=ActivityCenter170.snapshot()
    for(const r of activity.recommendations)if(r.conflict)conflicts.add(r.item.id)
   }
   const prepared=[]
   for(const [i,mode] of modes.entries()){
    check()
    const config={...v.s,...s.settings,comparisonMode:mode.id,
     name:uniqueName(mode.title+' · '+s.settings.goal.slice(0,28)),
     start:engine.start,cap:21,autoCap:mode.id!=='degree',seasons:false}
    const stage=mode.title+' · '+(i+1)+' / 3'
    progress(s,stage+' 설계 중')
    await pause();check()
    const rows=await engine.recommend([],config,async t=>{
     check();progress(s,stage+' · '+calendarLabel(t)+' 수강 조건 확인 중')
     await pause();check()
    })
    check()
    const draft={...v,s:config,rows,mode:'ai',ready:true,step:3}
    syncActivities(draft,rows,mode,conflicts)
    rows.sort((a,b)=>a.term-b.term)
    const q=engine.planOf(rows,config)
    if(!validate89(q))throw Error('invalid')
    const model=requirementModel(q),m=model.m
    const stats=forecast89(q,rows,v.impact,m)
    const gaps=degreeGaps89(stats,rules12(q),q.tracks)
    const courses=rows.filter(x=>x.kind==='course')
    const jobs=courses.filter(x=>x.careerWhy)
    const terms=[...new Set([...engine.windowTerms(config),...rows.map(x=>x.term)])].sort((a,b)=>a-b)
     .map(t=>({t,credits:engine.load(t,rows).credits,items:rows.filter(x=>x.term===t)}))
    const unconfirmed=courses.filter(x=>!x.confirmed)
    prepared.push({mode,draft,previewPlan:q,previewModel:model,gaps,jobs,courses,terms,stats,unconfirmed,axes:creditRows20(model),total:m.expected,
     pending:!!(model.gap||model.retake||stats.unknown||stats.unassigned||stats.checkHistory?.length||v.impact?.pending)})
   }
   check()
   s.results=prepared
   // Align all three boards, including terms only one strategy uses.
   const terms=[...new Set(prepared.flatMap(r=>r.terms.map(a=>a.t)))].sort((a,b)=>a-b)
   s.grid={terms,start:terms.find(t=>prepared.some(r=>r.courses.some(x=>x.term===t)))??state.profile.current}
   s.phase='ready'
   s.message=''
  }catch(e){
   if(session!==s)return
   if(e.message==='cancelled'){s.phase='idle';return}
   s.phase='error'
   s.message=e.message==='invalid'?'수강 조건이 맞지 않는 항목이 있어 추천을 보류했어요. 이수 내역을 확인해 주세요.':'추천을 끝내지 못했어요. 현재 계획을 유지했어요.'
   console.warn('Roadmap comparison failed',e.name)
  }finally{
   if(session===s&&page==='recommend'&&!showLibrary)render()
  }
 }
 const axisNames=['교필','선필교','1트랙','2트랙','일선·일교','비교과']
 function radar(r){
  const ratios=field=>r.axes.map(a=>!a?.target||a.unknown||!Number.isFinite(a[field])?null:Math.min(100,Math.round(100*a[field]/a.target)))
  const planned=ratios('expected'),earned=ratios('earned')
  const xy=(i,radius)=>[120+radius*Math.sin(i*Math.PI/3),91-radius*Math.cos(i*Math.PI/3)].map(x=>x.toFixed(1))
  const polygon=v=>'<polygon points="'+v.map((n,i)=>xy(i,.59*n).join(',')).join(' ')+'"/>'
  const desc=axisNames.map((name,i)=>name+' '+(planned[i]==null?'기준 없음':planned[i]+'%')).join(', ')
  return `<svg viewBox="0 0 240 182" class="cmpRadar" role="img" aria-label="계획 포함 달성률 ${desc}">
   <g fill="none" stroke="var(--cmp-edge)">${[25,50,75,100].map(n=>polygon(Array(6).fill(n))).join('')}
   ${axisNames.map((_,i)=>'<path d="M120 91 L'+xy(i,59).join(' ')+'"/>').join('')}</g>
   <g fill="currentColor" stroke="currentColor" fill-opacity=".11" stroke-width="2" stroke-dasharray="4 2">${polygon(planned)}</g>
   <g fill="none" stroke="var(--cmp-text)" stroke-opacity=".75" stroke-width="1.6">${polygon(earned)}</g>
   ${axisNames.map((name,i)=>{
    const [x,y]=xy(i,i%3?94:75),value=planned[i]
    return '<text x="'+x+'" y="'+(Number(y)-3)+'">'+name+'</text><text class="cmpPct" x="'+x+'" y="'+(Number(y)+11)+'">'+(value===null?'—':value+'%')+'</text>'
   }).join('')}</svg>`
 }
 const action=(key,label,i='',primary=false,disabled=false)=>`<button type="button" class="btn${primary?' primary':''}" data-compare-road="${key}" data-index="${i}" ${disabled?'disabled':''}>${label}</button>`
 function month(r){
  const date=r.stats.month
  if(!date||r.pending)return '기록 확인 필요'
  return date.slice(0,4)+'년 '+Number(date.slice(-2))+(r.gaps.open||r.gaps.points?'월 목표':'월 예상')
 }
 function summary(r,i){
  const {mode,courses,terms,unconfirmed,stats,draft,gaps,jobs}=r
  const activities=draft.rows.length-courses.length
  const peak=Math.max(0,...terms.map(t=>t.credits))
  const course=mode.id==='degree'?courses.find(x=>x.category==='전필'||x.category==='교필')||courses[0]:jobs[0]||courses[0]
  const primary=course?calendarLabel(course.term)+' · '+course.name:'추가로 배치할 과목이 없어요.'
  const diff=mode.id==='degree'?courses.filter(x=>['전필','전기','교필'].includes(x.category)).length+'개 필수·기초 과목':
   mode.id==='work'?jobs.length+'개 직무 연관 과목':terms.filter(t=>t.credits).length+'학기에 분산'
  const status=gaps.total?gaps.total+'학점 부족':gaps.open?'세부 요건 확인':'교과 학점 충족'
  const rows=[['졸업 시기',month(r)],['직무 연관 과목',jobs.length+' / '+courses.length+'개'],['비교과·교외활동',activities+'건'],['남은 비교과',gaps.points+'P'],['학기 최대',peak+'학점'],['개설 미확정',unconfirmed.length+'과목 · '+unconfirmed.reduce((n,x)=>n+x.cr,0)+'학점']]
  return `<article id="cmp-card-${i}" tabindex="-1" class="cmpCard" data-kind="${mode.id}">
   <div class="cmpTitle"><span>0${i+1}</span><h3>${mode.title}</h3></div>
   <p class="cmpDesc">${mode.description}</p>
   <div class="cmpTotal"><strong>${r.total}</strong><span>/ ${rules12(draft.engine.blank).minTotalCredits}학점</span><b>${status}</b></div>
   ${radar(r)}
   <dl>${rows.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('')}</dl>
   <div class="cmpWhy"><b>${esc(diff)}</b><div>${esc(primary)}</div>${course?.why?'<small>'+esc(course.why)+'</small>':''}</div>
   ${r.strategy?'<p class="cmpStrategy"><b>기기 AI 실행 전략</b>'+esc(r.strategy)+'</p>':''}
   <div class="cmpActions">${action('detail','학기별 상세',i,true)}${action('take','내 로드맵으로 가져오기',i,false,!draft.rows.length)}</div></article>`
 }
 function comparison(s){
  const terms=[...new Set(s.results.flatMap(x=>x.terms.map(z=>z.t)))].sort((a,b)=>a-b)
  const counts=new Map()
  for(const r of s.results)for(const x of r.courses)counts.set(x.code,(counts.get(x.code)||0)+1)
  const allSame=s.results.every(x=>JSON.stringify(x.draft.rows.map(y=>[y.term,keyOf(y)]))===JSON.stringify(s.results[0].draft.rows.map(y=>[y.term,keyOf(y)])))
  const differences=s.results.map(r=>{
   const unique=r.courses.filter(x=>counts.get(x.code)===1)
   return '<div data-kind="'+r.mode.id+'"><b>'+r.mode.title+'</b><span>'+esc(unique.length?unique.slice(0,3).map(x=>x.name).join(' · ')+(unique.length>3?' 외 '+(unique.length-3)+'개':''):'다른 안에도 포함된 과목이에요.')+'</span></div>'
  }).join('')
  return `<section id="cmpComparison" tabindex="-1" class="cmpBox"><h2>학기별 학점 비교</h2>
   <p>수강 중인 과목을 포함한 학점이에요. 모든 유형에 같은 신청 한도를 적용했어요.</p>
   <div class="cmpMatrix" role="table" aria-label="세 가지 로드맵의 학기별 학점 비교">
   <div role="row"><b role="columnheader">학기</b>${modes.map(m=>'<b role="columnheader">'+m.title+'</b>').join('')}</div>
   ${terms.map(t=>`<div role="row"><span role="rowheader">${esc(short87(t))}</span>${s.results.map(r=>{
    const sum=r.terms.find(a=>a.t===t)?.credits||0
    return `<div role="cell" data-kind="${r.mode.id}"><strong>${sum}학점</strong><span><i style="width:${Math.min(100,100*sum/Math.max(1,termLimitHEXA(t)))}%"></i></span></div>`
   }).join('')}</div>`).join('')}</div>
   ${allSame?'<p>수강 가능한 과목과 남은 요건을 대조한 결과 세 안의 배치가 같아요.</p>':'<h3>이 유형에서만 추천한 과목</h3><div class="cmpDiff">'+differences+'</div>'}
   </section>`
 }
 function detail(s){
  const r=s.results[s.detail],d=r.gaps,stats=r.stats
  const list=[...d.specific.map(x=>x.name),...d.lines.map(x=>x.name+' '+x.count+x.unit),...(d.points?['비교과 '+d.points+'P']:[])]
  const grid=recommendationGrid(r.previewPlan,r.previewModel,s.grid)
  return `<section id="cmpDetail" tabindex="-1" class="cmpBox" data-kind="${r.mode.id}" aria-labelledby="cmpDetailTitle">
   <div class="cmpDetailHeader"><h1 id="cmpDetailTitle" tabindex="-1">학기별 상세</h1><span>미리보기</span></div>
   <p class="cmpDetailSource">${esc([s.p.name||'내 로드맵',...r.previewPlan.tracks].filter(Boolean).join(' · '))}</p>
   <div class="cmpTabs" role="group" aria-label="상세 계획 선택">${modes.map((m,i)=>`<button type="button" data-kind="${m.id}" data-compare-road="detail" data-index="${i}" aria-pressed="${s.detail===i}">${m.title}</button>`).join('')}</div>
   <p class="cmpReadOnly">과목과 활동을 눌러 상세 정보를 확인하세요. 가져온 뒤 새 로드맵에서 편집할 수 있어요.</p>
   ${grid}
   ${r.draft.rows.length?'':'<p>추가로 배치할 수 있는 과목이나 활동이 없어요. 이수내역과 학기 설정을 확인해 주세요.</p>'}
   <div class="cmpNotice"><b>${r.mode.title} · 계획대로 이수하면</b>
   <p>${list.length?'남은 요건은 '+esc(list.join(' · '))+'입니다.':'확인 가능한 교과 학점과 비교과 포인트를 채울 수 있어요.'}</p>
   <small>${stats.month?'정규 이수 기간 기준 '+esc(stats.month.replace('-','년 '))+'월 · ':''}평점, 졸업 인증, 트랙별 심사와 실제 개설 여부는 별도 확인이 필요해요.</small></div>
   <div class="cmpFoot">${action('compare','추천안 비교로 돌아가기')}${action('take','이 안을 내 로드맵으로 가져오기',s.detail,true,!r.draft.rows.length)}</div>
   </section>`
 }
 function viewItem(s,button){
  const r=s.results[s.detail],p=r.previewPlan
  const {code,term,previewOutside}=button.dataset,t=Number(term)
  if(previewOutside){
   const x=r.draft.rows.find(a=>a.kind==='outside'&&a.id===previewOutside&&a.term===t)
   if(!x)return
   const source=/^https?:\/\//i.test(x.url||'')?'<a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">공고 원문 보기 ↗</a>':''
   showModal(x.name,courseField58('지원 검토 학기',calendarLabel(t))+courseField58('주최 기관',x.org||'미확인')+
    courseField58('추천 이유',x.why||'희망 직무 관련 교외활동')+source)
   return
  }
  const entry=roadEntries(p,t).find(x=>x.code===code&&x.id===button.dataset.id)
  if(!entry||!catalog[code])return
  const row=r.draft.rows.find(x=>x.code===code&&x.term===t)
  if(catalog[code].cr){
   // The job match can already be part of the placement rationale.
   const reasons=[row?.why,row?.careerWhy].flatMap(text=>(text||'').split(' · ')).filter(Boolean)
   const actions=row?designFacts87(r.draft,{...row,why:[...new Set(reasons)].join(' · ')}):''
   openCourse58(row||entry,{track:row?.track||entry.assignedTrack,actions,draft:p})
   return
  }
  const info=PROGRAM_BY_ID[code],points=row?.points??info?.points??catalog[code].pt
  const facts=[['학기',calendarLabel(t)],['비교과 포인트',points==null?'미정':points+'P'],['추천 이유',row?.why],['일정',!row&&info?programClock61(info):'']]
  const source=/^https?:\/\//i.test(info?.url||'')?'<a href="'+esc(info.url)+'" target="_blank" rel="noopener noreferrer">공고 원문 보기 ↗</a>':''
  showModal(catalog[code].name,facts.filter(([,v])=>v).map(([k,v])=>courseField58(k,v)).join('')+source)
 }
 // The device model chooses an actual course, an action and a check. It
 // cannot add courses, change credits, or write to the student's record.
 function strategyOptions(r){
  const rows=r.mode.id==='work'?[...r.jobs,...r.courses]:r.courses
  const anchors=[...new Set(rows)].slice(0,5).map(x=>calendarLabel(x.term)+' 「'+x.name+'」')
  if(!anchors.length)anchors.push(r.draft.rows[0]?.name||'다음 학기 계획')
  const area=area68(r.draft.s.goal,r.draft.s.tracks,[],r.draft.s.area)
  const project=area[3]||'직무 관련 미니 프로젝트'
  const tasks=r.mode.id==='degree'?
   ['시간표가 겹치지 않는 분반을 먼저 찾아두세요.','수강 신청 전에 선수과목과 수강 학년을 확인하세요.','같은 졸업요건을 채울 예비 과목도 골라두세요.']:
   r.mode.id==='work'?['과제 주제를 ‘'+project+'’와 연결해 보세요.','과제에서 직접 해결한 문제를 포트폴리오에 남기세요.','수업 결과물로 3분짜리 직무 시연을 준비하세요.']:
   ['중간고사 전까지 작은 결과물을 하나 완성해 보세요.','팀 과제와 개인 과제의 마감일을 달력에 표시하세요.','과제량이 적은 주에 직무 실습 시간을 확보하세요.']
  const checks=r.mode.id==='degree'?['수강 정정 후 전공 인정 구분을 확인하세요.','성적 확정 뒤 남은 요건과 대조하세요.']:
   r.mode.id==='work'?['변경 전후 결과를 같은 기준으로 측정하세요.','동료 피드백을 반영한 사례를 하나 기록하세요.']:
    ['중간고사 뒤에는 주당 학습 시간을 다시 비교하세요.','과제가 몰리는 주에는 활동 일정을 조정하세요.']
  return [anchors,tasks,checks]
 }
 async function explain(s){
  if(s.worker||s.phase!=='ready')return
  const choices=s.results.map(strategyOptions),limits=choices.flat().map(x=>x.length)
  const prompt=['목표 '+[s.settings.goal,s.settings.goal2].filter(Boolean).join(' / '),
   '세 계획에서 우선할 과목, 실행 방법, 점검 방법을 순서대로 하나씩 골라 9자리 숫자로 답하세요.',
   ...choices.map((groups,i)=>modes[i].title+' '+groups.map(group=>group.map((x,k)=>(k+1)+' '+x).join(' ')).join(' / '))].join('\n')
  let worker
  try{
   worker=new Worker('/career-local.js',{type:'module'})
   s.worker=worker
   s.message='기기 AI 준비 중…'
   render()
   const ask=body=>new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(Error('timeout')),240000)
    worker.onmessage=({data})=>{
     if(data.loaded!=null){progress(s,'기기 AI 준비 중 · '+data.loaded+' MB');return}
     clearTimeout(timeout)
     if(data.error)reject(Error('model'));else resolve(data)
    }
    worker.onerror=worker.onmessageerror=()=>{clearTimeout(timeout);reject(Error('worker'))}
    worker.postMessage(body)
   })
   await ask({load:true})
   if(!valid(s)||s.worker!==worker)return
   progress(s,'세 안에 맞는 실행 전략을 만들고 있어요.')
   const {answer}=await ask({prompt,roadmapLimits:limits})
   if(!valid(s)||s.worker!==worker)return
   if(!Array.isArray(answer)||answer.length!==9||!limits.every((n,i)=>Number.isInteger(answer[i])&&answer[i]>=1&&answer[i]<=n))throw Error('answer')
   choices.forEach((group,i)=>{
    const [course,task,check]=group.map((a,k)=>a[answer[3*i+k]-1])
    s.results[i].strategy=course+'에 집중해 보세요. '+task+' '+check
   })
   s.message=''
  }catch{
   if(!s.worker||s.worker===worker)s.message='기기 AI를 실행하지 못했어요. 세 추천안과 기본 추천 이유는 그대로 볼 수 있어요.'
  }finally{
   worker?.terminate()
   if(s.worker===worker)s.worker=null
   if(valid(s)&&page==='recommend'&&!showLibrary&&!s.inDetail)render()
  }
 }
 function results(s){
  return `<div class="cmpHeading"><h2>세 가지 AI 추천안</h2><div><span class="cmpLine"></span>취득 <span class="cmpLine dashed"></span>계획 포함</div></div>
   <p class="cmpHint">같은 이수·수강 기록에서 새로 설계했어요. 기존 계획의 예정 과목과 활동은 원본에 남아요. 개설 미확정 과목도 예상 학점에 포함돼요. 요건이 남아 있으면 목표 시기만 표시해요.</p>
   <div class="cmpQuick" aria-label="추천 유형별 요약">
    ${s.results.map((r,i)=>`<button type="button" data-kind="${r.mode.id}" data-compare-road="jump" data-index="${i}"><b>${r.mode.title}</b><strong>${r.total}학점</strong><span>직무 연관 ${r.jobs.length}개</span><span>최대 ${Math.max(0,...r.terms.map(t=>t.credits))}학점</span></button>`).join('')}
   </div>
   <div class="cmpCards">${s.results.map(summary).join('')}</div>
   <div class="cmpLocal"><div><b>기기 생성형 AI로 실행 전략 구체화</b><p>첫 실행 시 모델 약 618MB를 내려받아요. 계획 분석은 이 기기에서 진행돼요.</p></div>
    ${action(s.worker?'stop':'explain',s.worker?'중단':s.results[0].strategy?'전략 다시 만들기':'실행 전략 만들기')}</div>
   <div role="status" id="compare-progress">${esc(s.message)}</div>
   ${comparison(s)}
   <details class="cmpHelp"><summary>추천 기준과 학점 계산</summary><p>과목명과 진로 분야의 관계를 학습한 모델을 사용해요. 졸업요건과 수강 조건을 먼저 확인한 뒤 과목의 직무 연관성, 개설 이력, 학기별 부담을 유형마다 다르게 반영해요. 직무 연관 과목 수는 추천 근거가 있는 과목 수예요.</p><p>정규학기를 기본으로 하며 수강 중인 과목은 유지해요. 비교과는 신청 가능한 활동, 교외활동은 모집 중인 공고에서 추천해요. 실제 신청과 포인트 인정은 별도로 확인하세요. 육각맵의 ‘—’는 적용할 기준이나 확인된 기록이 없다는 뜻이에요.</p></details>`
 }
 // Keep the originating card, rather than the last tab, as the return target.
 // Only the opaque visit key is stored in browser history.
 function enterDetail(s,index,button){
  const visit={index,top:button.getBoundingClientRect().top,key:null}
  s.visit=visit
  s.detail=index
  try{
   const key=uid()
   window.history.pushState({...window.history.state,hexaPreview:key},'')
   visit.key=key
  }catch{/* Embedded previews may not have history access. */}
  showDetail(s)
 }
 function showDetail(s){
  s.inDetail=true
  render()
  window.scrollTo({top:0,behavior:'instant'})
  $('cmpDetailTitle')?.focus({preventScroll:true})
 }
 function restoreOverview(s){
  const visit=s.visit
  s.inDetail=false
  render()
  const button=$('cmp-card-'+visit.index)?.querySelector('[data-compare-road="detail"]')
  button?.focus({preventScroll:true})
  const restore=()=>{
   if(!valid(s)||s.inDetail||page!=='recommend'||s.visit!==visit||!button?.isConnected)return
   // Anchor to the original button after reflow or a change in screen width.
   const top=window.scrollY+button.getBoundingClientRect().top-visit.top
   window.scrollTo({top:Math.max(0,Math.round(top)),behavior:'instant'})
  }
  restore()
  requestAnimationFrame(restore)
 }
 window.addEventListener('popstate',event=>{
  const s=session
  if(!s?.visit?.key||page!=='recommend'||!valid(s)||showLibrary||s.saving)return
  if(event.state?.hexaPreview===s.visit.key){
   if(!s.inDetail)showDetail(s)
  }else if(s.inDetail)restoreOverview(s)
 })
 // Navigating through the sidebar always enters the comparison screen.
 document.addEventListener('click',event=>{
  if(!event.target.closest('[data-action^="nav:"],[data-new-map]'))return
  if(session){session.inDetail=false;session.visit=null}
  showLibrary=false
 },true)
 workspaceViews.recommend=()=>{
  if(!state.setupDone)return heading('맞춤 로드맵 추천','학번과 소속을 등록한 뒤 추천을 받을 수 있어요.',go('내 정보 등록','settings'))
  if(showLibrary){
   const box=part(library())
   box.querySelector('.road-sections, .tabs11')?.remove()
   box.querySelector('.heading .row')?.insertAdjacentHTML('afterbegin',action('back','AI 추천안 보기'))
   return box.innerHTML
  }
  const s=session&&valid(session)?session:init(plan())
  if(s.phase==='ready'&&s.inDetail){
   return `<div class="cmpRoad cmpDetailPage">
    <button type="button" class="cmpReturn" data-compare-road="compare"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>추천안 비교로 돌아가기</button>
    ${detail(s)}</div>`
  }
  const problem=assess(s)
  if(!problem&&s.phase==='idle')void compute(s)
  const nav=heading('맞춤 로드맵 추천','선택한 로드맵의 트랙과 희망 직무를 기준으로 남은 학기를 설계해요.',go('나의 진로로드맵','road','sm'))
  const choices=s.suggestions.length?'<p class="cmpHint">희망 직무가 비어 있어 '+esc(s.suggestions.join(' · '))+' 기준으로 제안해요. 진로 설정에서 변경할 수 있어요.</p>':''
  const body=problem?'<div class="cmpBox"><h2>진로 설정을 확인해 주세요</h2><p>'+esc(problem)+'</p>'+go('진로 설정 열기','builder','primary')+'</div>':
   s.phase==='ready'?results(s):`<div class="cmpBox cmpWait"><h2>${s.phase==='busy'?'학기별 계획을 만들고 있어요':'추천 기준 확인'}</h2>
    ${s.phase==='busy'?'<progress aria-label="추천안 생성 중"></progress>':''}<p role="status" id="compare-progress">${esc(s.message||'학번별 졸업요건과 이수내역 확인 중…')}</p>
    ${s.phase==='error'?action('retry','다시 시도'):''}</div>`
  return nav+currentLine()+`<div class="cmpRoad">${choices}${body}<div class="cmpFoot">${action('library','기존 로드맵 사례 보기')}</div></div>`
 }
 document.addEventListener('click',async event=>{
  const item=event.target.closest('.cmpPreview [data-preview-item],.cmpPreview [data-preview-outside]')
  if(item&&page==='recommend'){
   if(session?.phase==='ready'&&valid(session))viewItem(session,item)
   return
  }
  const b=event.target.closest('[data-compare-road]')
  if(!b||page!=='recommend')return
  const a=b.dataset.compareRoad,i=Number(b.dataset.index),s=session
  if(a==='library'||a==='back'){
   showLibrary=a==='library'
   render();return
  }
  if(!s||!valid(s)||a==='retry'){init(plan());render();return}
  if(a==='explain'){void explain(s);return}
  if(a==='stop'){s.worker?.terminate();s.worker=null;s.message='';render();return}
  if(a==='compare'&&s.inDetail){
   if(s.visit.key&&window.history.state?.hexaPreview===s.visit.key)window.history.back()
   else restoreOverview(s)
   return
  }
  const r=s.results[i]
  if(!r)return
  if(a==='jump'){
   const card=$('cmp-card-'+i)
   card.focus({preventScroll:true});card.scrollIntoView({block:'start'});return
  }
  if(a==='detail'){
   if(!s.inDetail){enterDetail(s,i,b);return}
   if(s.detail!==i){
    s.detail=i
    $('cmpDetail').outerHTML=detail(s)
    $('cmpDetail').querySelector('.cmpTabs [aria-pressed=true]').focus({preventScroll:true})
   }
   return
  }
  if(a==='take'&&r.draft.rows.length&&!s.saving){
   // Issue a new ID even if the user opens the source plan again.
   if(!validate89(r.draft.engine.planOf(r.draft.rows,r.draft.s))){
    toast('수강 조건이 변경되어 추천안을 다시 확인합니다.');init(plan());render();return
   }
   s.saving=true
   const id=uid(),engine={...r.draft.engine,planOf:(rows,cfg)=>({...r.draft.engine.planOf(rows,cfg),id})}
   const copy={...r.draft,engine,s:{...r.draft.s,name:uniqueName(r.draft.s.name)}}
   try{
    await store87(copy)
    if(state.active===id){s.worker?.terminate();if(session===s)session=null}
   }finally{s.saving=false}
  }
 })
})()
