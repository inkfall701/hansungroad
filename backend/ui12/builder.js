// Standalone draft editor. Never bind form fields to the current plan.
const drafts=new WeakMap(),topicCache=new Map(),skills=new Map()
let model,view
// Reuse the same job-specific skills for live external announcements.
if(careerFeed69)careerFeed69.rolePattern=(area,goal)=>careers89[area]?.find(r=>r[0]===goal)?.[2]
function focus87(s,tracks){
 const [key,title,pattern]=area68(s.goal,tracks,[],s.area)
 return {key,title,pattern,role:role89(s)[2]}
}
function areaScore(name,key){
 if(!model)model=courseMatcher69(training87)
 if(!topicCache.has(name))topicCache.set(name,model(name))
 return topicCache.get(name).find(([field])=>field===key)?.[1]||0
}
function skill(name,key){
 const hit=matcher69.select(key,[{name}],skills)
 return hit?.direct?hit.skill:''
}
// Run the same cohort calculator on a temporary copy only. No student record,
// grade, application or verified award is written by this projection.
function forecast89(q,rows,impact,m){
 // The preview follows the saved-plan audit. The AI evaluates its prefiltered
 // candidates without repeating a full audit on every trial.
 if(m)rows=rows.filter(x=>!x.code||m.audit.accepted.get(x.code)?.id===x.id)
 const finish=ALL_TERMS.find(t=>t>=Math.floor(state.profile.current)&&Number.isInteger(t)&&
  !planBlocked(q,t)&&!state.unverifiedGap?.includes(t)&&studyAt(q,t)>=8)
 const last=Math.max(state.profile.current,...rows.map(r=>r.term),finish||0)
 const month=year12(last)+(Math.floor(last)%2?0:1)+'-'+(Math.floor(last)%2?'08':'02')
 const nominal={...q,entries:[],graduationMonth:finish?month:undefined}
 const history=state.history.filter(h=>h.term<=state.profile.current).map(h=>
  h.status==='doing'&&h.term===state.profile.current&&(!m||m.audit.accepted.get(h.code)?.ongoing)?{...h,status:'done',grade:null}:h)
 const records=new Map(history.map(h=>[h.code,record12(h.code)]).filter(([,r])=>r))
 for(const x of rows){
  if(!x.code)continue
  const row=record12(x.code)
  if(!row)continue
  // Resolve the chosen semester's section. An outside major cannot supply liberal credits.
  if(!records.has(x.code))records.set(x.code,x.cr?{...row,baseCategory:x.category}:row)
  history.push({code:x.code,term:x.term,studyTerm:Math.floor(studyAt(q,x.term)),assignedTrack:x.track,
   status:'done',grade:null,recognitionVerified:x.kind==='program'&&row.points>0})
 }
 const copy={profile:{...state.profile,current:last},timelineBase:state.timelineBase,history,plans:[nominal],active:q.id}
 // Forecast rows are temporarily marked done. Only carry over the real earned ledger.
 const liberalRows=m?[]:undefined
 const stats=academic121(copy,[...records.values()],rules12(),{impact,liberalRows,forecastAfter:state.profile.current})
 return {...stats,liberalRows,total:m?.expected??stats.total,finish,month:finish?month:null}
}
function validate89(q){
 const ids=new Set(q.entries.filter(e=>status(e)==='planned').map(e=>e.id))
 return !audit(q).issues.some(i=>ids.has(i.id))
}
function planPoints89(v,next){
 if(!rules12().minPoints)return
 const snapshot=list=>v.engine.inspect(list,v.s)
 let gap=snapshot(next).points
 if(!gap)return
 const pool=activities({...v,rows:next},'program',true)
   .filter(x=>x.term>=v.s.start&&studyAt(v.engine.blank,x.term)<=8.5&&x.points>0)
   .sort((a,b)=>b.score-a.score||b.points-a.points)
 for(const x of pool){
  if(!gap)break
  const projected=snapshot([...next,x])
  if(projected.points>=gap)continue
  next.push({...x,auto:true,why:'비교과 '+x.points+'P · 별도 신청 필요'})
  gap=projected.points
 }
}
function availableTerms105(p){
 return ALL_TERMS.filter(t=>visibleTerm13(t,state.profile.current,planBlocked(p,t),state.unverifiedGap))
}
function termCalendar105(){
 const terms=new Map()
 return t=>{
  if(!terms.has(t))terms.set(t,termCatalog39(t))
  return terms.get(t)
 }
}
function engine98(original,tracks){
 const p={...original,tracks:[...tracks],roadmap98:true}
 const basis=requirementModel(p),impact=basis.m.confirmed121?.roadmapChange||null
 const pools=new Map(),calendar=termCalendar105()
 let latest=-Infinity
 for(const c of C){
  const r=record12(c.id)
  if(!r?.catalogYear||r.inactive||r.retired||r.legacy||r.demo||r.titleMissing)continue
  for(const term of ['SPRING','FALL']){
   if(!offering13(r,r.catalogYear,term))continue
   const slot=2*r.catalogYear+Number(term==='FALL')
   if(slot<=2*year12(state.profile.current)+Number(['FALL','WINTER'].includes(term12(state.profile.current))))latest=Math.max(latest,slot)
  }
 }
 function offering(c,t,q,ai=false){
  const cal=calendar(t),r=record12(c.id)
  if(!r||!offered39(c,q,'all',cal))return null
  const {parts}=offering13(r,cal.catalogYear,cal.term)
  const study=studyAt(q,t),year=yearOf(study)
  const assess=part=>registration102(c.id,r,cal,study,state.profile,q.tracks,state.history,part)
  const allowed=rule=>!rule.blocked&&!(ai&&rule.condition)
  // Resolve permissions per assignment so that shared subjects never inherit
  // another track's eligible section, including during AI reassignment.
  const eligible=parts.map(a=>({...a,registration:assess(a)})).filter(a=>allowed(a.registration))
  const {hit,free,majors}=placement93(eligible,q.tracks,year)
  const registration=(hit||free)?.registration||(!parts.length&&assess(null))
  if(!registration||!allowed(registration))return null
  if(parts.length&&!hit&&!free)return null
  const track=hit?.track||(!parts.length&&c.tracks.find(t=>q.tracks.includes(t)))||''
  const assignments=majors
   .map(a=>({track:a.track,category:a.category,level:a.level,registration:a.registration,...evidence89(r,cal,a.track,latest)}))
  const liberal=!track&&(free?.category||c.base)!=='일선'||parts.length>0&&parts.every(a=>a.unit==='L11H'&&a.category==='일선')
  const history=evidence89(r,cal,track,latest)
  return {...history,registration,track,area:r.area,assignments,liberal,category:(hit||free)?.category||c.byTrack?.[track]||c.base,
   level:Number((hit||free)?.level??r.level??0),year:cal.catalogYear,confirmed:!availability12(c.id,t)}
 }
 const engine=builderEngine87({
  catalog,history:state.history,source:p,entry:item,makeId:uid,current:state.profile.current,
  slots:availableTerms105,
  limit:t=>termLimitHEXA(t),grade:studyAt,check:batchReason,offering,project:(q,rows)=>forecast89(q,rows,impact),valid:validate89,
  identity:k=>record12(k)?.equivalenceGroup||k,
  areaScore,skill,base:basis.detail12.now,rules:rules12(p),
  credit:x=>catalog[x.code]?.cr||0,matchGoal:(s,i)=>focus87(direction98(s,i),p.tracks),
  coursePool(t,q){
   if(!pools.has(t))pools.set(t,C.filter(c=>c.cr>0&&(!c.tracks.length||c.tracks.some(k=>q.tracks.includes(k)))&&offered39(c,q,'all',calendar(t))))
   return pools.get(t)
  }
 })
 return {engine,calendar,impact}
}
function setup87(p,edit=false){
 const {track1,track2}=state.profile
 const path=path98(edit?p.tracks:[track1||'',track2||''])
 const settings=careerSettings68(p)
 const {engine,calendar,impact}=engine98(p,path.tracks)
 const first=engine.start
 let n=1
 while(state.plans.some(x=>x.name==='나의 로드맵 '+n))n++
 return {p,engine,calendar,impact,stamp:stamp91(p),step:options98().dept?0:-1,side:0,path,ready:false,rows:[],mode:'manual',kind:'course',term:first,
  s:{...settings,tracks:[...path.tracks],kind98:path.kind98,name:'나의 로드맵 '+n,start:first,cap:21,autoCap:true,seasons:false},query:'',category:'',offset:0,notice:'',busy:false}
}
// Reclassify planned courses against the new term sections. Preserve student
// history and the original entry objects for cancellation and version restore.
function placement98(x,tracks,calendar,p){
 const c=catalog[x.code],cal=calendar(x.term),r=record12(x.code)
 const parts=r&&offering13(r,cal.catalogYear,cal.term)?.parts||[]
 const {hit,free,majors}=placement93(parts,tracks,yearOf(studyAt(p,x.term)))
 const old=x.original?.assignedTrack||x.assignedTrack||x.track
 const part=majors.find(a=>a.track===old)||hit||free
 const track=part&&majors.includes(part)?part.track:parts.length?'':c.tracks?.find(t=>tracks.includes(t))||''
 const outside=!track&&!free&&c.tracks?.length>0
 const offeringLabel=r&&offered39(c,p,'all',cal)&&!outside?evidence89(r,cal,track,0).offeringLabel:''
 const registration=r&&part?registration102(x.code,r,cal,studyAt(p,x.term),state.profile,tracks,state.history,part):null
 return {track,registration,offeringLabel,level:part?.level??r?.level,category:outside?'타 전공 · 전공 인정 제외':part?.category||c.byTrack?.[track]||c.base}
}
function rebase98(v,tracks){
 const {engine,calendar,impact}=engine98(v.p,tracks)
 Object.assign(v,{engine,calendar,impact,changesOpen:false,category:'',liberalFilter118:null,query:'',pool:null,offset:0,list:[],suggestions:[]})
 for(const x of v.rows)if(x.kind==='course')Object.assign(x,placement98(x,tracks,calendar,engine.blank))
 const n=v.rows.filter(x=>x.category==='타 전공 · 전공 인정 제외').length
 if(n)v.notice='기존 과목 '+n+'개는 새 전공으로 인정되지 않아 따로 표시했어요. 과목과 활동은 그대로 두었어요.'
}
function activities(v,kind,all=false){
 const {s,engine,term,rows}=v,q=engine.planOf(rows,s)
 const interests=(s.kind98==='split'?[s,direction98(s,1)]:[s]).map(x=>focus87(x,q.tracks))
 if(kind==='program'){
  const result=[]
  for(const x of Object.values(PROGRAM_BY_ID)){
   if(!catalog[x.id])continue
   const d=programPlan61(x,q)
   if(!d.can||(!all&&term!==d.term)||!engine.available.includes(d.term))continue
   const focus=interests.find(f=>f.role.test(x.name.replace(/\s/g,'')))||interests.find(f=>f.pattern?.test(x.name)||skill(x.name,f.key))||interests[0]
   const job=focus.role.test(x.name.replace(/\s/g,''))
   const related=focus.pattern?.test(x.name)||skill(x.name,focus.key)
   result.push({kind,code:x.id,id:uid(),name:x.name,term:d.term,points:x.points,cr:0,score:(job?2:0)+(related?1:0),
    why:(job?'희망 직무 · ':related?focus.title+' · ':'')+programClock61(x),category:x.points==null?'포인트 미정':x.points+'pt'})
  }
  return result.sort((a,b)=>b.score-a.score)
 }
 if(!careerFeed69)return []
 return careerFeed69.ranked17(q,careerFeed69.outsideRows17(q)).map(({id,name,url,org,end,why,score,featured})=>
  ({kind,id,name,url,org,term,featured,matchReason:featured?why:'',why:(why?why+' · ':'')+end.slice(0,10)+' 마감',category:org,score,cr:0}))
}
const kinds=[['course','과목'],['program','비교과'],['outside','교외활동']]
const label87=k=>kinds.find(x=>x[0]===k)?.[1]||''
const short87=t=>calendarLabel(t).replace('년 ',' · ').replace(' 계절학기','')
const options87=(rows,value)=>rows.map(([k,title])=>`<option value="${esc(String(k))}" ${k===value?'selected':''}>${esc(title)}</option>`).join('')
const choose87=(key,title,on,value)=>`<button type="button" data-make="${key}" data-value="${esc(String(value))}" aria-pressed="${on}">${esc(title)}</button>`
const selected87=v=>v.engine.available.map(t=>[t,calendarLabel(t)])
function strategy93(v){
 if(!v.editing||v.mode!=='ai')return ''
 const option=(value,title,description)=>`<button type="button" data-make="strategy" data-value="${value}" aria-pressed="${v.strategy===value}">
  <b>${title}</b><small>${description}</small></button>`
 return `<div class="strategy93" role="group" aria-label="AI 추천 범위">
  <strong>어떻게 추천할까요?</strong>
  ${option('fill','부족한 부분만 채우기','담아 둔 과목과 교내외 활동은 그 학기에 두고, 부족한 학점과 포인트를 보완해요.')}
  ${option('rebuild','전체 다시 짜기','편집 가능한 과목과 활동을 모두 비우고, 선택한 시작 학기부터 새로 추천해요.')}
  <small>이수·수강 중인 기록과 휴학 일정은 유지돼요. 수정사항을 저장해야 원본에 반영돼요.</small>
 </div>`
}
function undoPreview93(v){
 if(!v.preview)return
 const {rows,term,reviewed}=v.preview
 Object.assign(v,{rows,term,reviewed,preview:null,pool:null,offset:0,notice:'AI 추천 전 배치로 되돌렸어요.'})
}
function selectStrategy93(v,value){
 if(!v.editing||v.mode!=='ai'||!['fill','rebuild'].includes(value))return
 v.strategy=value
 paint87(v)
}
function careerFocus104(s,tracks){
 const single=s.kind98==='single'||s.kind98==='department'||(tracks[0]&&!tracks[1])
 const detail=({area,goal})=>`<dl class="role104">
  <div><dt>관심 분야</dt><dd>${esc(title89(area)||'미선택')}</dd></div>
  <div><dt>희망 직무</dt><dd>${esc(goal||'미입력')}</dd></div></dl>`
 const rows=(single?[0]:[0,1]).map(i=>{
  const label=single?(s.kind98==='department'?'소속 학과':'단일전공'):(i+1)+'트랙'
  return `<div class="career-row101"><h3><span>${label}</span><b class="track102">${esc(tracks[i]||'미선택')}</b></h3>${detail(direction98(s,i))}</div>`
 }).join('')
 return `<div class="focus89 ${single?'single104':'split104'}">
  <div class="line89"><b>나의 진로 설정</b>
   <button type="button" data-make="changePath">수정</button></div>
  <div class="directions104">${rows}</div>
 </div>`
}
function controls(v){
 const {s,engine,mode}=v
 const ai=mode==='ai',trial=campusStore.data.trial
 const missing=careerIssue92(s)
 const choices=engine.available.filter(t=>Number.isInteger(t)&&studyAt(engine.blank,t)<9)
 if(!choices.length&&engine.start)choices.push(engine.start)
 return `<section class="box87 inputs87">
  <div class="switch87" aria-label="만들기 방식">
   ${choose87('mode','직접 만들기',!ai,'manual')}${choose87('mode','AI 추천으로 만들기',ai,'ai')}
  </div>
  ${strategy93(v)}
  <label for="name87">로드맵 이름</label>
  <input id="name87" maxlength="48" value="${esc(s.name)}" placeholder="로드맵 이름">
  ${careerFocus104(s,engine.blank.tracks)}
  ${v.preview?`<div class="preview93"><b>${v.preview.strategy==='rebuild'?'전체 다시 짜기':'부족한 부분만 채우기'} 미리보기</b>
   <button type="button" data-make="undoPreview">추천 전으로 되돌리기</button></div>`:''}
  ${ai&&missing?`<small role="status">${esc(missing)} 기존 일정은 유지돼요.</small>
  <button type="button" class="btn primary generate87" data-make="changePath">추천을 위한 진로 설정</button>`:ai?`<div class="pair87"><label>시작 학기<select id="start87">${options87(choices.map(t=>[t,short87(t)]),s.start)}</select></label>
  <label>학기당 목표<select id="cap87">${options87([['auto','자동 조정'],...[9,12,15,18].map(n=>[n,n+'학점'])],s.autoCap?'auto':s.cap)}</select></label></div>
  <label class="summer89"><input type="checkbox" id="seasons89" ${s.seasons?'checked':''}>부족하면 계절학기 활용</label>
  <button type="button" class="btn primary generate87" data-make="generate" ${!s.start||v.editing&&!v.strategy?'disabled':''}>${v.editing&&!v.strategy?'추천 방식을 선택하세요':v.strategy==='rebuild'?'전체 다시 짜기 미리보기':v.strategy==='fill'?'부족한 부분 채우기 미리보기':v.rows.some(x=>x.auto)?'다시 추천받기':'추천안 만들기'}</button>
  <small>졸업요건을 먼저 채우고, 직전 학기 개설 이력과 진로 적합도를 반영해요. 자동 조정은 15학점을 기본으로, 졸업에 필요하면 내 수강 한도까지 늘려요.${v.editing?' 교외활동은 직접 선택해 담아 주세요.':' 직접 담은 항목은 유지돼요.'}</small>`:
  '<small>과목 목록에서 ＋를 누르면 바로 아래 학기별 설계에 담겨요.</small>'}
  ${trial?'<small class="trial87">체험 모드 · 새로고침하면 초기화돼요.</small>':''}
 </section>`
}
const gridMode110=v=>v.kind==='course'&&!v.listMode110&&!!v.term
const gridSize110=()=>window.innerWidth<=620?1:window.innerWidth<=1050?2:4
function termPage110(v){
 const size=gridSize110(),seasonCount=v.rows.filter(x=>x.term%1).length
 const seasons=!!(v.term%1)||(v.showSeasons110??seasonCount>0)
 const end=Math.max(v.term,...v.rows.map(x=>x.term))
 const slots=v.engine.available.filter(t=>(Number.isInteger(t)||seasons)&&(t<=end||yearOf(studyAt(v.engine.blank,t))<=4))
 const start=Math.floor(Math.max(0,slots.indexOf(v.term))/size)*size
 return {size,terms:slots.slice(start,start+size),prev:slots[start-size],next:slots[start+size],seasons,seasonCount}
}
function gridControls110(v){
 const {prev,next,seasons,seasonCount}=v.page110
 const jump=(t,name)=>'<button type="button" data-make="jump110" '+(t?'data-value="'+t+'"':'disabled')+'>'+name+'</button>'
 return `<div class="line87 tools110"><small>과목명은 상세 보기 · ＋는 해당 학기에 담기</small>
  <div class="types87">${choose87('seasons110','계절학기'+(seasonCount?' '+seasonCount+'건':'')+(seasons?' 접기':' 펼치기'),seasons,'')}
  ${jump(prev,'‹ 이전')}${jump(next,'다음 ›')}</div></div>`
}
function gridCourses110(v){
 const {terms}=v.page110
 v.gridItems110=[]
 const columns=terms.map(term=>{
  const slot={...v,term}
  if(!v.pools110.has(term))v.pools110.set(term,availableCourses99(slot))
  slot.pool=v.pools110.get(term)
  const matches=courseResults100(slot)
  if(term===v.term){v.pool=slot.pool;v.list=matches.slice(0,4)}
  const heading=termName(studyAt(v.engine.blank,term)),calendar=calendarLabel(term)
  const source=courseSource100(slot).slice(heading.length+3)
  const items=matches.map(x=>{
   const index=v.gridItems110.push(x)-1
   const info=[x.track,x.category,x.area,x.cr+'학점'].filter(Boolean).join(' · ')
   const condition=x.registration?.condition?'<em>'+esc(x.registration.label||'수강 조건 확인')+'</em>':''
   return `<div class="pick110" data-hx-area="${hexaArea(x.code,v.engine.blank)}"><div>${title93(x,'gridDetail110',index)}<small>${esc(info)}</small>${condition}</div>
    <button type="button" class="plus110" data-make="gridAdd110" data-value="${index}" aria-label="${esc(x.name+' · '+calendar+'에 담기')}">＋</button></div>`
  }).join('')
  return `<section class="slot87 ${term===v.term?'active87':''}" data-options110="${term}" aria-label="${esc(calendar)} 과목">
   <div class="term87"><span>${esc(heading)}</span><b>${matches.length}과목</b></div>
   <small>${esc(calendar)}</small><small class="origin110">${esc(source)}</small>
   <div class="picks110" tabindex="0" role="group" aria-label="${esc(heading)} 과목 목록">${items||'<small>'+esc(emptyCourses100(slot))+'</small>'}</div></section>`
 }).join('')
 return `<div class="terms110" style="--columns110:${terms.length}">${columns}</div>`
}
window.addEventListener('resize',()=>{
 if(page==='builder'&&view?.page110&&!view.busy&&view.page110.size!==gridSize110())paint87(view)
})
function find87(v){
 const courses=v.kind==='course',grid=gridMode110(v)
 v.page110=grid?termPage110(v):null
 v.pools110=new Map()
 v.gridItems110=[]
 const cal=v.term&&courses&&!grid?courseSource100(v):''
 return `<section class="box87 find87" aria-label="과목과 활동 찾기">
  <div class="line87"><div class="types87">${kinds.map(([k,title])=>choose87('type',title,k===v.kind,k)).join('')}</div>
   ${courses?'<div class="types87 modes110">'+choose87('layout110','학기별 보기',grid,'grid')+choose87('layout110','한 학기 보기',!grid,'list')+'</div>':''}
   <select id="term87" aria-label="배치 학기">${options87(selected87(v),v.term)}</select></div>
  <div class="search87">
   <input id="find87" type="search" placeholder="${courses?'과목명 또는 학수번호 검색':'활동명 또는 기관 검색'}" aria-label="${label87(v.kind)} 검색" value="${esc(v.query)}">
   ${courses?`<select id="group87" aria-label="과목 구분">${options87(courseGroups99(v),v.category)}</select>`:''}
  </div>
  ${courses&&v.liberalFilter118?`<div class="filter118"><b>${esc(v.liberalFilter118.label)}</b>
   <button type="button" data-make="clear118">전체 보기</button>
   <button type="button" data-make="needs118" aria-haspopup="dialog">교과 요건</button></div>`:''}
  ${grid?gridControls110(v):'<div class="source87">'+(courses?esc(cal||'개설 자료 없음'):v.kind==='program'?'이 학기에 참여할 수 있는 교내 모집 공고':'모집 중인 교외활동 · 참여 학기는 직접 선택하세요.')+'</div>'}
  <div id="results87">${grid?gridCourses110(v):results87(v)}</div>
 </section>`
}
function title93(x,source,index){
 return x.kind==='course'?`<button type="button" class="course93" aria-haspopup="dialog" data-make="${source}" data-value="${index}">${esc(x.name)}</button>`:esc(x.name)
}
function results87(v){
 if(!v.term)return '<p class="empty87">계획 가능한 학기가 없어요.</p>'
 const key=v.query.trim().toLowerCase()
 const course=v.kind==='course'
 if(!v.pool||!course)v.pool=course?availableCourses99(v):activities(v,v.kind)
 const matches=course?courseResults100(v):v.pool.filter(r=>
  [r.name,r.code,r.org,r.category].some(x=>x?.toLowerCase().includes(key)))
 const size=4
 if(v.offset>=matches.length)v.offset=0
 v.list=matches.slice(v.offset,v.offset+size)
 if(!matches.length)return `<div class="empty87">${course?emptyCourses100(v):key?'일치하는 결과가 없어요. 검색어를 바꿔 보세요.':v.kind==='program'?'선택한 학기에 모집 중인 비교과 활동이 없어요.':'현재 담을 수 있는 교외활동 공고가 없어요.'}</div>`
 return v.list.map((x,i)=>{
  const info=course?[x.code,x.track,x.category,x.area,x.cr+'학점',levelText93(x.level,yearOf(studyAt(v.engine.blank,v.term)),x.code,v.term,x.registration),x.offeringLabel,v.mode==='ai'&&x.why!==x.track&&x.why!==x.category?x.why:'']:[x.category,x.why]
  const title=x.kind==='outside'?`<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.name)} ↗</a>`:title93(x,'courseResult',i)
  return `<div class="result87" data-hx-area="${hexaArea(x.code,v.engine.blank,!course)}"><div><strong>${title}</strong><small>${esc(info.filter(Boolean).join(' · '))}</small></div>
   <button type="button" data-make="add" data-value="${i}" aria-label="${esc(x.name)} 담기">＋ 담기</button></div>`
 }).join('')+`<div class="page87"><span>${v.offset+1}–${v.offset+v.list.length} / ${matches.length}개</span><button type="button" aria-label="이전 목록" data-make="prev" ${!v.offset?'disabled':''}>‹</button><button type="button" aria-label="다음 목록" data-make="next" ${v.offset+size>=matches.length?'disabled':''}>›</button></div>`
}
function opportunities87(v){
 if(v.mode!=='ai'||!v.rows.some(x=>x.auto)||!v.term)return ''
 const campus=activities(v,'program',true).find(x=>x.score>0)
 const outside=activities(v,'outside').filter(x=>x.score>0)
 const featured=outside.filter(x=>x.featured)
 v.suggestions=[campus,...(featured.length?featured:outside.slice(0,1))].filter(Boolean)
 if(!v.suggestions.length)return ''
 return '<div class="opportunities87"><strong>함께 보면 좋은 활동</strong>'+v.suggestions.map((x,i)=>
  `<button type="button" data-make="suggestion" data-value="${i}"><span>${label87(x.kind)}</span><span>${esc(x.name)} →${x.matchReason?'<small>'+esc(x.matchReason)+'</small>':''}</span></button>`).join('')+'</div>'
}
// Only compare accepted attempts. The editor's fixed entries also contain
// ongoing courses, so they cannot be used as the source of earned changes.
function previewImpact103(v){
 if(choiceError98(v.path))return ''
 const tracks=v.path.tracks
 if(tracks[0]===state.profile.track1&&tracks[1]===(state.profile.track2||''))return ''
 const stats=confirmed121({...v.p,tracks,roadmap98:true})
 return impactPanel103(v,stats?.roadmapChange)
}
function changeType103(d){
 if(d.review)return '인정 확인 필요'
 if(d.before==='전필'&&d.after!=='전필')return '전필 인정 해제'
 if(d.after==='일선')return '일반선택 전환'
 if(d.before==='일선')return '전공 인정'
 if(d.after==='전필'&&d.before!=='전필')return '전필 인정'
 return d.before!==d.after?'이수구분 변경':'인정 트랙 변경'
}
function shortChange105(d){
 if(d.review)return d.before==='확인 필요'?'인정 확인 필요':d.before+' → 확인 필요'
 if(d.before!==d.after)return d.before+' → '+d.after
 if(d.start!==d.end&&d.start>=0&&d.end>=0)return (d.start+1)+'트랙 → '+(d.end+1)+'트랙'
 return d.from+' → '+d.to
}
function impactPanel103(v,impact,mode='picker'){
 const preview=mode==='preview'
 if(!impact)return ''
 if(impact.unavailable){
  const body='<p class="impact-note103">이 조합의 이수 당시 편성표를 확인할 수 없어 학점 비교를 보류했어요.</p>'
  return preview?{badge:'<b>자료 확인 필요</b>',body}:body
 }
 const {prior,selected,earned,before,after,electives,pending,unknown}=impact
 const list=Object.values(impact.rows).filter(d=>d.changed||d.review)
 const reviews=list.filter(d=>d.review).length,changes=list.length-reviews
 const badge=[changes?'인정 변경 '+changes+'과목':'',reviews?'확인 필요 '+reviews+'과목':''].filter(Boolean).join(' · ')
 const row=(label,a,b,h='',k='')=>{
  const diff=b-a
  const value=(name,n)=>'<span>'+esc(name)+'</span><b>'+n+'학점</b>'
  return `<tr><th scope="row">${label}</th><td>${value(h,a)}</td><td>${value(k,b)}</td><td class="${diff>0?'gain103':diff<0?'drop103':''}">${diff>0?'+':''}${diff}학점</td></tr>`
 }
 const courses=list.map(d=>{
  const h=state.history.find(x=>x.code===d.code&&x.term===d.term&&x.status==='done'&&x.grade!=='F')
  const button=h&&catalog[d.code]?.cr?title93({kind:'course',name:d.name},'impactCourse',state.history.indexOf(h)):esc(d.name)
  if(preview)return `<li><div class="change116">${button}<span>${d.credits}학점</span></div>
   <details><summary>${esc(shortChange105(d))}</summary>
    <small>${esc(d.code)} · ${esc(calendarLabel(d.term))}<br>${esc(impactLabel103(d,true))} → ${esc(impactLabel103(d))}<br>${esc(d.reason)}</small></details></li>`
  return `<li><div>${button}<small>${esc(d.code)} · ${esc(calendarLabel(d.term))} · ${d.credits}학점</small></div>
   <div><span>${esc(impactLabel103(d,true))}</span> → <b>${esc(impactLabel103(d))}</b><small>${esc(d.reason)}</small></div>
   <span class="flag103 ${d.review||d.after==='일선'||d.before==='전필'&&d.after!=='전필'?'warn103':''}">${changeType103(d)}</span></li>`
 }).join('')
 const table=`<table><thead><tr><th scope="col">구분</th><th scope="col">내 정보</th><th scope="col">이 로드맵</th><th scope="col">증감</th></tr></thead>
   <tbody>${prior.map((name,i)=>name||selected[i]?row((i+1)+'트랙',before[i]||0,after[i]||0,name||'미선택',selected[i]||'미선택'):'').join('')}
    ${row('일반선택',electives[0],electives[1])}${preview?'':row('총 취득',earned,earned)}</tbody></table>`
 const note=`<small>${pending?'확인 필요 '+pending+'학점은 총 취득학점에만 포함했어요. ':''}${unknown?'자료 미확인 '+unknown+'건은 집계에서 제외했어요. ':''}수강 당시 편성 기준의 예상 결과예요. 내 정보와 실제 이수 기록은 그대로 유지돼요.</small>`
 if(preview)return {
  badge:'<b>'+esc(badge||'인정 변경 없음')+'</b>',
  body:`<div class="impact103 impact116">${table}
   <p>총 취득학점은 <b>${earned}학점</b>으로 유지돼요.</p>
   ${courses?'<h4>과목별 변경 내역</h4><small>과목명으로 상세 정보를, 화살표가 있는 항목으로 변경 사유를 확인하세요.</small><ul>'+courses+'</ul>':''}
   ${note}</div>`
 }
 if(mode==='saved'){
  const delta=(title,a,b)=>{
   const n=b-a
   return `<span>${title} <b class="${n>0?'gain103':n<0?'drop103':''}">${n>0?'+':''}${n}학점</b></span>`
  }
  const deltas=prior.map((name,i)=>name||selected[i]?delta((i+1)+'트랙',before[i]||0,after[i]||0):'').join('')
  return `<details class="impact103 saved-impact104" ${v.changesOpen?'open':''}>
   <summary><span class="impact-title104">트랙 변경에 따른 학점 인정 변화</span><span class="flag103" role="status">${badge||'인정 변경 없음'}</span>
    <span class="deltas104">${deltas}${delta('일반선택',...electives)}${pending?'<span class="pending104">확인 필요 '+pending+'학점</span>':''}${unknown?'<span class="pending104">자료 미확인 '+unknown+'건</span>':''}</span>
    <span class="expand104">상세 내역</span></summary>
   ${table}
   ${courses?'<h3>과목별 변경 내역 '+list.length+'개</h3><ul>'+courses+'</ul>':''}
   ${note}
  </details>`
 }
 return `<section class="impact103" aria-label="이수 과목 학점 인정 변화">
  <div class="line87"><h2>이수 과목 학점 인정 변화</h2><span role="status">${badge||'인정 변경 없음'}</span></div>
  ${table}
  ${courses?`<details ${v.changesOpen?'open':''}><summary>과목별 변경 내역 ${list.length}개</summary><ul>${courses}</ul></details>`:''}
  ${note}
 </section>`
}
// Saved roadmaps show earned-credit changes only. Forecasts belong to the editor.
function savedImpact104(p){
 const {track1,track2}=state.profile
 if(!track1||!p.tracks[0]||track1===p.tracks[0]&&(track2||'')===(p.tracks[1]||''))return ''
 const impact=confirmed121({...p,roadmap98:true})?.roadmapChange
 if(!impact)return ''
 const last=document.querySelector('.saved-wrap104')
 const changesOpen=last?.dataset.plan104===p.id&&last.querySelector('.saved-impact104')?.open
 return `<div class="maker87 saved-wrap104" data-plan104="${esc(p.id)}">${impactPanel103({changesOpen},impact,'saved')}</div>`
}
function draftPreview105(v,model=requirementModel(v.engine.planOf(v.rows,v.s))){
 const stats=forecast89(model.p,v.rows,v.impact,model.m)
 const {engine,rows,s,impact}=v
 return report89({p:engine.blank,rows,impact,available:engine.available,start:s.start,m:model.m,model},
  degreeGaps89(stats,rules12(model.p),model.p.tracks),v)
}
function impactCourse103(v,index){
 const h=state.history[index]
 if(!h||!catalog[h.code]?.cr)return
 const draft=v.step===2?{...v.engine.blank,tracks:[...v.path.tracks],roadmap98:true}:v.engine.planOf(v.rows,v.s)
 openCourse58(h,{track:h.assignedTrack,actions:'',draft})
}
function designLevel87(r,year){
 return levelText93(r.level,year,r.code,r.term,r.registration)
}
function designMeta87(r,year){
 if(!r.cr){
  const why=r.auto&&r.why&&r.why!==r.category?'<small>'+esc(r.why)+'</small>':''
  return '<small>'+(r.auto?'AI 추천':'직접')+' · '+esc(label87(r.kind))+'</small>'+why
 }
 const level=designLevel87(r,year)
 const caution=r.registration?.blocked?'수강 제한':r.registration?.condition||level.includes('확인')?'조건 확인':''
 const summary=[r.category,r.cr+'학점'].filter(Boolean).join(' · ')
 return `<small class="designMeta87"><span>${esc(summary)}</span>${r.auto?'<span class="rec87">AI 추천</span>':''}${caution?'<span class="caution87" title="'+esc(level)+'">'+caution+'</span>':''}</small>`
}
function designFacts87(v,r){
 const year=yearOf(studyAt(v.engine.blank,r.term))
 const facts=[['배치 방식',r.auto?'AI 추천':'직접'],['배치 전공',r.track],['수강 조건',designLevel87(r,year)],['개설 근거',r.offeringLabel]]
 if(r.auto&&r.why&&r.why!==r.category)facts.push(['추천 이유',r.why])
 return '<h3>학기별 설계</h3>'+facts.filter(([,value])=>value).map(([label,value])=>courseField58(label,value)).join('')
}
function board87(v,m){
 const {engine,rows,term}=v
 const past=new Map(),years=new Set(),slots=[]
 let recordCount=0
 for(const t of ALL_TERMS){
  const g=studyAt(engine.blank,t),y=yearOf(g),editable=engine.available.includes(t)
  const hs=state.history.filter(h=>h.term===t&&catalog[h.code]&&['done','doing'].includes(h.status))
  const added=rows.filter(r=>r.term===t)
  if(!editable&&!hs.length)continue
  const load=engine.load(t,rows)
  if(hs.length){
   years.add(y<=4?y+'학년':'추가 학기')
   recordCount+=hs.length
   const earned=h=>{
    const d=v.impact?.rows?.[h.code]
    return h.status==='done'&&d?.term===h.term&&h.grade!=='F'?d:null
   }
   const credits=hs.reduce((sum,h)=>sum+(earned(h)?.credits??catalog[h.code].cr??0),0)
   const cards=hs.map(h=>{
    const c=catalog[h.code],d=earned(h)
    const attempt=(h.status==='doing'?m.audit?.accepted:m.audit?.done)?.get(h.code)
    const place=c.cr&&!d&&h.grade!=='F'&&attempt?.term===h.term?roadmapCredit129(engine.blank,m,h.code):null
    const track=place?place.owner:h.assignedTrack
    const change=d&&(d.changed||d.review)?shortChange105(d):''
    const info=d?['이수 완료',change?'':impactLabel103(d),d.credits+'학점'].filter(Boolean):
     [h.grade==='F'?'미취득':h.status==='doing'?'수강 중':'이수 완료',track,place?.kind||h.category||c.byTrack?.[track]||c.base,c.cr?(place?.credits??c.cr)+'학점':''].filter(Boolean)
    const name=c.cr?title93({kind:'course',name:d?.name||c.name},'courseHistory',state.history.indexOf(h)):esc(c.name)
    const label=change?'<span class="was103">'+esc(change)+'</span>':''
    const area=hexaArea(h.code,engine.blank,!c.cr)
    const historyState=h.grade==='F'?'failed':h.status
    return `<div class="tile87" data-hx="${h.status==='doing'?'doing':'done'}" data-hx-area="${area}" data-hx-state="${historyState}"><div><strong>${name}</strong><small data-hx-area="${area}">${esc(info.join(' · '))}${label?' · '+label:''}</small></div></div>`
   }).join('')
   // Pair by calendar slot, even if the student's study term differs after leave.
   const key=Math.floor(t)
   if(t%1&&past.has(key)){
    const open=v.openSeasons114?.has(String(t))?' open':''
    const count=hs.filter(h=>catalog[h.code].cr>0).length
    const label=[count&&count+'과목',credits&&credits+'학점',hs.length>count&&'비교과 '+(hs.length-count)+'건'].filter(Boolean).join(' · ')
    past.set(key,past.get(key)+`<details class="season114" data-season114="${t}"${open}>
     <summary>${esc(calendarLabel(t))} <span>${label}</span></summary>${cards}</details>`)
   }else{
    past.set(key,`<div class="term87"><span>${esc(termName(g))}</span><b>${credits}학점</b></div><small>${esc(calendarLabel(t))}</small>${cards}`)
   }
  }
  if(!editable||(v.page110?!v.page110.terms.includes(t):t!==term&&!added.length&&(t%1||y>4)))continue
  const heading=`<span>${esc(termName(g))}</span><b>${load.credits}학점</b>`
  const title=`<button type="button" class="term87" data-make="term" data-value="${t}" aria-pressed="${t===term}" aria-label="${esc(calendarLabel(t))}에 담기">${heading}</button>`
  const prior=hs.length?`<small>이수·수강 중 ${hs.length}건 포함</small>`:''
  const pending=added.some(x=>unconfirmedEntry109(m,x))
  const items=added.map(r=>{
   return `<div class="tile87 ${r.auto?'auto87':''}" data-hx-area="${hexaArea(r.code,engine.blank,!r.cr)}" data-hx-state="planned">
    <div><strong>${title93(r,'courseRow',rows.indexOf(r))}</strong>${designMeta87(r,y)}</div>
    <button type="button" data-make="remove" data-value="${rows.indexOf(r)}" aria-label="${esc(r.name)} 빼기">×</button>
   </div>`
  }).join('')
  slots.push(`<section data-design110="${t}" class="slot87 ${t===term?'active87':''}">${title}<small>${calendarLabel(t)}${pending?' · 개설 미확정':''}</small>${prior}${items}
   <button class="emptyterm87" type="button" data-make="term" data-value="${t}">＋ ${items?'더 담기':'여기 담기'}</button></section>`)
 }
 const offscreen=v.page110?rows.filter(x=>!v.page110.terms.includes(x.term)):[]
 const others=offscreen.length?`<details class="records87 other110"><summary>다른 학기에 담은 과목·활동 <span>${offscreen.length}건</span></summary>
  ${[...new Set(offscreen.map(x=>x.term))].sort((a,b)=>a-b).map(t=>`<button type="button" data-make="jump110" data-value="${t}"><b>${esc(calendarLabel(t))}</b> ${esc(offscreen.filter(x=>x.term===t).map(x=>x.name).join(', '))} ›</button>`).join('')}</details>`:''
 const records=`<details class="records87" ${v.recordsOpen?'open':''}>
  <summary>이수·수강 내역 <span>${years.size?[...years].join(' · ')+'　':''}${recordCount}건</span></summary>
  ${past.size?'<div class="years87">'+[...past.values()].map(content=>'<section class="slot87">'+content+'</section>').join('')+'</div>':
   '<p>아직 등록한 이수·수강 내역이 없어요. 과목을 등록하면 학기별로 여기에 표시돼요.</p>'}</details>`
 return `<section class="box87 board87"><div class="line87"><h2>학기별 설계 <span>${rows.length}건 추가</span></h2>
 <div class="legend87" role="group" aria-label="과목 분류와 수강 계획">
  <span data-hx-area="track1">${engine.blank.tracks[1]?'1트랙':'전공'}</span>
  ${engine.blank.tracks[1]?'<span data-hx-area="track2">2트랙</span><span data-hx-area="shared">공통 인정</span>':''}
  <span data-hx-area="general">교양</span><span data-hx-area="other">일반선택</span><span data-hx-area="activity">활동</span>
  <span class="planned87">수강 계획</span>
 </div></div>
  ${records}
  <div class="years87${v.page110?' terms110':''}"${v.page110?' style="--columns110:'+v.page110.terms.length+'"':''}>${slots.join('')}</div>${others}</section>`
}
function summary87(v,{m,rows}){
 const total=rows.find(x=>x.id==='total')
 const pending=m.held
 const planned=v.rows.reduce((sum,x)=>sum+x.cr,0)
 return `<section class="box87 audit87">
 <div class="line87"><div class="numbers87">
  <div>취득 <b>${m.earned}학점</b></div><div>새로 담은 학점 <b>${planned}학점</b></div>
  <div>예상 누적 <b>${m.expected}${total?.target?' / '+total.target:''}학점</b></div>
 </div>
 <button type="button" class="btn primary" data-make="save" ${!v.editing&&!v.rows.length?'disabled':''}>${v.editing?'수정사항 저장':'새 로드맵 저장'}</button></div>
 ${projectionNote109(m)}
 <div class="review87">${rows.filter(x=>['track1','track2','general','total'].includes(x.id)).map(r=>`<span>${esc(r.label.split(' · ')[0])} <b>${esc(r.unknown?'확인 필요':r.short>0?r.short+'학점 부족':r.status)}</b></span>`).join('')}</div>
 <small>${pending?'보류된 '+pending+'학점은 예상 학점에서 제외했어요. ':''}세부 졸업심사는 졸업요건 종합분석에서 확인하세요.</small>
 </section>`
}
// A credit counts once toward the overall floor and may also satisfy a
// subminimum within its own track. Named courses and area counts are checks.
function needBreakdown110(d,tracks,r){
 const shared=d.lines.find(x=>x.group==='shared'&&x.unit==='학점')?.count||0
 const parts=d.majors.map((m,i)=>({
  key:'track'+(i+1),total:m.total,minimum:m.required+(d.stats.sharedBasic?0:m.foundation),title:shared?'전선·공통 전기':r.majorRequired||r.majorBasic?'전선':'전공'
 }))
 const space=Math.max(0,...parts.map(x=>x.total-x.minimum))
 // The shared foundation can be credited to either major, never both.
 const uncovered=Math.max(0,shared-space)
 parts.push({key:'general',total:d.general,minimum:d.basic+d.dist,title:r.entry<=2016?'선필교·일교':'교양 자율선택'})
 const subtotal=parts.reduce((n,x)=>n+Math.max(x.total,x.minimum),uncovered)
 const goal=tracks.reduce((n,t)=>n+(t?(r.tracks?.[t]?.minCredits||r.trackMin):0),r.minGeneralCredits)
 const outside=d.stats.total-d.stats.general-tracks.reduce((n,t,i)=>n+(t?d.stats.credit[i]:0),0)
 const room=r.minTotalCredits-goal
 const delta=subtotal-d.total
 const math=parts.filter((x,i)=>x.key==='general'||tracks[i]).map(x=>Math.max(x.total,x.minimum))
 if(uncovered)math.push(uncovered)
 const sum=math.join(' + ')+' = '+subtotal+'학점'
 const reason=delta>0&&room>=0&&outside-room===delta?
  '전공·교양 외 '+outside+'학점이 총학점에 포함돼요. 자유선택 '+room+'학점을 초과한 '+delta+'학점은 전공·교양 요건을 대신할 수 없어요.':
  delta>0?'총학점 기준을 채워도 전공·교양 요건에 '+delta+'학점이 더 필요해요.':
  delta<0?'전공·교양 요건 외에 총학점을 채울 '+(-delta)+'학점이 더 필요해요.':'같은 학점이 총학점에도 포함돼요.'
 return {parts,minimum:Math.max(subtotal,d.total),summary:!d.total&&!subtotal?'':'<div class="gap110">'+(delta>0&&d.total?'<span>총학점 '+d.total+'학점 부족</span>':'')+'<strong>학점 기준 최소 '+Math.max(subtotal,d.total)+'학점 더 필요</strong>'+
  (delta?'<span>전공·교양 '+sum+'</span>':'')+'<small>'+(delta?reason+' ':'')+'지정 과목과 영역에 따라 더 필요할 수 있어요.</small></div>'}
}
function remainingNeeds104(d,tracks,r,breakdown){
 if(!d.lines.length&&!d.specific.length)return ''
 const groups={track1:[],track2:[],general:[],shared:[]}
 const line=(title,gap,style='')=>`<li class="${style}"><span>${esc(title)}</span><b>${esc(gap)}</b></li>`
 const {parts,summary}=breakdown||needBreakdown110(d,tracks,r)
 const hint=d.stats.sharedBasic&&d.lines.some(x=>x.short==='공통 전기')?
  '공통 전기는 한 트랙에서 한 번만 채워요. 이수한 트랙의 전선·공통 전기 잔여 학점에서 차감돼요.':
  parts.slice(0,2).some(x=>x.total>x.minimum)&&r.majorRequired?'전선은 전공 전체 부족분에서 남은 전필·전기를 뺀 학점이에요.':''
 for(const {key,total,minimum,title} of parts){
  if(!total&&!minimum)continue
  if(key==='general'){
   if(d.basic)groups.general.push(line('교필',d.basic+'학점 부족'))
   if(d.dist)groups.general.push(line(r.core98?'핵심역량':'선필교',d.dist+'학점 부족'))
   if(total>minimum)groups.general.push(line(title,(total-minimum)+'학점 부족'))
   continue
  }
  const all='전공 전체'
  groups[key].push(line(all,total?total+'학점 부족':'학점 충족','subtotal110'))
  for(const x of d.lines.filter(x=>x.group===key&&x.unit==='학점'&&x.short!==all)){
   groups[key].push(line(x.short||x.name,x.count+'학점 부족','part110'))
  }
  if(total>minimum&&title!=='전공')groups[key].push(line(title,(total-minimum)+'학점 부족','part110'))
  if(minimum>total)groups[key].push('<li class="over110">총량을 채워도 필수 요건이 남아요.</li>')
 }
 for(const x of d.lines)if(x.group==='shared'||x.unit!=='학점'){
  groups[x.group].push(line(x.short||x.name,x.count+x.unit+' 부족'))
 }
 for(const x of d.specific){
  const slot=x.track?tracks.indexOf(x.track):-1
  const group=slot>=0?'track'+(slot+1):x.sharedCapstone?'shared':'general'
  if(group==='general'&&d.stats.liberalRows)continue
  groups[group].push(line(slot>=0?x.short||x.name:x.name,x.codes?.includes('legacy')?'이수 확인':'미배치'))
 }
 const card=(key,title,subtitle='')=>groups[key].length?
  `<section class="need104" data-group104="${key}"><h4>${esc(title)}${subtitle?'<span>'+esc(subtitle)+'</span>':''}</h4>
   <ul class="needs102">${groups[key].join('')}</ul></section>`:''
 const first=r.program==='학과제'?'소속 학과':r.program?'단일전공':'1트랙'
 return `<div class="remaining104">
  ${summary}${hint?'<details class="help116"><summary>학점 계산 기준</summary><small>'+hint+'</small></details>':''}
  <div class="groups104">${card('track1',first,tracks[0])}${card('track2','2트랙',tracks[1])}${card('general','교양')}</div>
  ${card('shared','공통 전공 요건','두 트랙에서 한 번만 충족')}</div>`
}
// Keep the summary and its detail views in the same projection. Switching
// sections only changes visibility and never rebuilds the course grid.
function previewSections116(sections){
 const items=sections.filter(Boolean)
 if(!items.length)return ''
 const rows=items.map(({key,label,badge})=>
  `<button type="button" class="preview-row116" data-panel116="${key}" aria-haspopup="dialog" aria-controls="auditDrawer116">
   <span>${label}</span>${badge||''}</button>`).join('')
 const nav=items.map(({key,tab})=>`<button type="button" data-switch116="${key}" aria-pressed="false" aria-controls="audit116-${key}">${tab}</button>`).join('')
 const bodies=items.map(({key,label,body})=>
  `<section id="audit116-${key}" data-body116="${key}" hidden aria-label="${label}">${body}</section>`).join('')
 return `<div class="preview-links116">${rows}</div>
  <dialog class="drawer116" id="auditDrawer116" aria-labelledby="drawerTitle116">
   <div class="drawer-head116"><div><small>졸업요건 상세</small><h3 id="drawerTitle116"></h3></div>
    <button type="button" class="close116" aria-label="졸업요건 상세 닫기" autofocus>×</button></div>
   ${items.length>1?'<div class="switch116" role="group" aria-label="상세 항목 선택">'+nav+'</div>':''}
   <div class="drawer-scroll116" tabindex="0">${bodies}</div>
  </dialog>`
}
function showPreview116(dialog,key){
 const panels=Array.from(dialog.querySelectorAll('[data-body116]'))
 const active=panels.find(el=>el.dataset.body116===key)
 if(!active)return
 for(const panel of panels)panel.hidden=panel!==active
 for(const button of dialog.querySelectorAll('[data-switch116]')){
  button.setAttribute('aria-pressed',String(button.dataset.switch116===key))
 }
 dialog.dataset.active=key
 dialog.querySelector('h3').textContent=active.getAttribute('aria-label')
 if(!dialog.open)dialog.showModal()
 dialog.querySelector('.drawer-scroll116').scrollTop=0
}
document.addEventListener('click',e=>{
 const dialog=$('auditDrawer116')
 if(!dialog||page!=='builder')return
 const button=e.target.closest('[data-panel116],[data-switch116],.close116')
 if(e.target===dialog){
  const rect=dialog.getBoundingClientRect()
  if(e.clientX<rect.left||e.clientX>=rect.right||e.clientY<rect.top||e.clientY>=rect.bottom)dialog.close()
 }else if(button&&button.closest('.check89')===dialog.closest('.check89')){
  if(button.classList.contains('close116'))dialog.close()
  else showPreview116(dialog,button.dataset.panel116||button.dataset.switch116)
 }
})
// The existing course modal lives outside the native dialog. Restore the same
// row after the course view closes, unless navigation replaced this draft.
function previewCourse116(v,button){
 const dialog=button.closest('.drawer116')
 if(!dialog)return impactCourse103(v,Number(button.dataset.value))
 const scroll=dialog.querySelector('.drawer-scroll116'),top=scroll.scrollTop
 dialog.close()
 impactCourse103(v,Number(button.dataset.value))
 const root=$('modalroot')
 const restore=()=>{
  if(!dialog.isConnected||page!=='builder'||view!==v)return
  dialog.showModal()
  scroll.scrollTop=top
  button.focus({preventScroll:true})
 }
 if(!root?.firstElementChild)return restore()
 root.querySelector('.close')?.focus({preventScroll:true})
 const watch=new MutationObserver(()=>{
  if(root.firstElementChild)return
  watch.disconnect()
  restore()
 })
 watch.observe(root,{childList:true})
}
// Use the audited forecast, never the raw draft, for eligibility and status.
const areaCache118=new WeakMap()
function liberalAreas118(){
 const records=campusStore.real
 if(!areaCache118.has(records)){
  const names=new Set()
  for(const row of records.values())if(row.area)names.add(row.area)
  areaCache118.set(records,[...names].sort((a,b)=>a.localeCompare(b,'ko')))
 }
 return areaCache118.get(records)
}
function liberalDetail118(d,r){
 const {basic,distribution,liberalRows=[],areas}=d.stats
 const entry=state.profile.entry
 const details=liberalRows.map(row=>{
  const history=state.history.find(h=>h.code===row.code&&h.term===row.term&&
   (h.status==='doing'||h.status==='done'&&h.grade!=='F'))
  const status=history?.status||'planned'
  return {...row,status}
 })
 const labels={done:'이수 완료',doing:'수강 중',planned:'이수 예정'}
 const courses=(rows,label)=>{
  const states=['done','doing','planned'].filter(s=>rows.some(x=>x.status===s))
  const stage=states[0]
  const summary=states.map(s=>labels[s]+(rows.length>1?' '+rows.filter(x=>x.status===s).length+'과목':'')).join(' · ')
  const items=rows.map(x=>{
   const pending=x.status==='planned'&&availability12(x.code,x.term)==='개설 미확정'
   return `<li><span>${esc(x.name)} · ${x.credits}학점</span><small>${esc(calendarLabel(x.term))} · ${labels[x.status]}${pending?' · 개설 미확정':''}</small></li>`
  }).join('')
  return `<details class="taken118"><summary><span>${esc(label)}</span><b class="${stage}">${summary}</b></summary><ul>${items}</ul></details>`
 }
 const browse=(type,key,label,caption='과목 보기')=>`<button type="button" data-make="liberal118" data-type118="${type}" data-value="${esc(key)}" data-label118="${esc(label)}" aria-label="${esc(label)} 과목 보기">${caption}</button>`
 const item=(label,rows,action)=>`<div class="item118">${rows.length?courses(rows,label):`<div><span>${esc(label)}</span>${action}</div>`}</div>`
 const panel=(title,caption,open,body)=>`<details class="liberal118"${open?' open':''}><summary><strong>${title}</strong><span>${esc(caption)}</span></summary><div>${body}</div></details>`
 const targets=basicTargets118(entry,r)
 const missing=d.stats.missingCourses||[]
 const required=details.filter(x=>x.basic)
 let basicRows=targets.map(([key,label])=>{
  if(key==='legacy')return item(label,[],'<small>대체 이수 확인</small>')
  return item(label,required.filter(x=>x.basic===key),browse('교필',key,label))
 }).join('')
 const extra=required.filter(x=>!targets.some(([key])=>x.basic===key))
 if(extra.length)basicRows+=item(entry<2019?'교필 이수 내역':'그 외 교필',extra)
 if(entry<2019)basicRows+='<small>구교육과정 필수 과목의 대체 인정은 종합정보시스템 졸업사정에서 확인하세요.</small>'
 if(entry>=2019&&missing.length)basicRows='<p>필수 과목 '+missing.length+'개를 더 담아야 해요.</p>'+basicRows
 if(d.basic||entry<2019)basicRows+=browse('교필','','교필','교필 과목 보기')
 const requiredPanel=r.minBasic||targets.length?panel('교필 이수 현황',basic+' / '+r.minBasic+'학점',d.basic||missing.length,basicRows):''
 const credits=distribution+' / '+r.distribution+'학점'
 if(r.core98){
  const rows=r.core98.map(code=>{
   const label=record12(code)?.name||code
   return item(label,details.filter(x=>x.core&&x.code===code),browse('core',code,label))
  }).join('')
  return requiredPanel+panel('핵심역량 이수 현황',credits,d.dist,rows)
 }
 const names=[...new Set([...liberalAreas118(),...areas])]
 const done=new Set(details.filter(x=>x.area&&x.status==='done').map(x=>x.area))
 const left=names.filter(name=>!areas.includes(name))
 const total=r.minAreas?areas.length+' / '+r.minAreas+'개 영역 · '+credits:'영역 수 기준 없음'
 const hint=d.breadth?'남은 '+left.length+'개 영역 중 '+d.breadth+'개 영역을 더 이수하세요.':
  d.dist?'영역 수는 충족했어요. 선필교 '+d.dist+'학점을 더 채우세요.':''
 const note=r.minAreas?'이수 완료 '+done.size+'개 영역 · 수강과 계획 포함 '+areas.length+'개 영역. 같은 영역은 한 번만 세요.':'이 학번은 영역 수를 별도로 계산하지 않아요.'
 const rows=[...names.filter(name=>areas.includes(name)),...left].map(name=>
  item(name,details.filter(x=>x.area===name),browse('선필교',name,name))).join('')
 const unknown=details.filter(x=>x.unmapped)
 const review=unknown.length?item('영역 미확인',unknown)+'<small>영역 정보가 없는 과목은 영역 수에 포함하지 않았어요.</small>':''
 const all=d.dist||!r.minAreas?browse('선필교','','선필교','선필교 과목 보기'):''
 return requiredPanel+panel('선필교 영역별 현황',total,d.breadth||d.dist,
  (hint?'<p>'+hint+'</p>':'')+'<small>'+note+'</small>'+rows+review+all)
}
function filterLiberal118(v,category,key,label){
 Object.assign(v,{kind:'course',category,query:'',offset:0,notice:'',pool:null,
  liberalFilter118:category?{key,label}:null})
}
function showLiberal118(v,category,key,label){
 $('auditDrawer116')?.close()
 filterLiberal118(v,category,key,label)
 paint87(v)
 const field=$('find87')
 field.focus({preventScroll:true})
 field.closest('.find87').scrollIntoView({block:'start'})
}
function report89(v,d,draft){
 const {p,rows,available,start}=v,s=d.stats,r=rules12(p)
 const heading='<h2>졸업요건 미리보기</h2>',warning=trackWarning108(p.tracks)
 const cohortName=String(state.profile.entry).slice(-2)+'학번'
 const impact=impactPanel103(v,v.impact,'preview')
 const sections=[
  warning&&{key:'notice',label:'트랙 신청 조건 확인',tab:'신청 조건',body:warning},
  impact&&{key:'impact',label:'트랙 변경에 따른 학점 인정 변화',tab:'학점 변화',...impact}
 ]
 if(!d.known)return '<section class="box87 check89" aria-label="졸업요건 미리보기">'+heading+'<p>'+esc(cohortName)+' 졸업 기준이 확인되기 전까지 학점 충족 여부는 판정하지 않아요.</p>'+previewSections116(sections)+'</section>'
 const gpa=s.gpa===null?'평점 확인 필요':Number(s.gpa)<r.minGpa?'현재 평점 '+s.gpa+' · '+r.minGpa+' 이상 필요':'현재 평점 '+s.gpa+' / 기준 '+r.minGpa
 const term=s.month?s.month.slice(0,4)+'년 '+Number(s.month.slice(-2))+'월':'졸업 시기 확인 필요'
 const pending=rows.filter(x=>x.cr&&x.registration?.condition&&v.m.audit.accepted.get(x.code)?.id===x.id)
 const progress=(label,value,min,unit)=>{
  const left=Math.max(0,min-value),pct=Math.max(0,Math.min(100,Math.round(100*value/min)))
  return `<div><span>${label}</span><b>${value} <em>/ ${min}${unit}</em></b>
   ${min?'<div class="meter102" aria-hidden="true"><i style="width:'+pct+'%"></i></div><small>'+(left?left+unit+' 부족':'계획상 충족')+'</small>':''}</div>`
 }
 const qualify=basisAvailable(p)
 const issues=[]
 for(const issue of v.m.audit.issues)if(issue.id&&v.m.audit.held.has(issue.code))issues.push(issue.text)
 if(pending.length)issues.push('수강 조건을 확인할 과목 '+pending.length+'개 · '+pending.map(x=>x.name).join(', '))
 if(v.impact?.pending)issues.push('인정 확인이 필요한 '+v.impact.pending+'학점은 전공 요건에서 제외했어요.')
 if(!qualify)issues.push('트랙 선택과 이수 유형 확정 후 전공 요건을 다시 계산하세요.')
 if(s.unknown||s.unassigned||s.checkHistory?.length)issues.push('이수구분이나 트랙 배정이 불확실한 이력이 있어요. 종합정보시스템과 대조하세요.')
 if(state.unverifiedGap?.length||!s.finish)issues.push('이수 학기나 휴학 기록을 확인해야 졸업 시기를 계산할 수 있어요.')
 if(draft&&d.total&&qualify){
  const terms=draft.engine.windowTerms(draft.s).filter(Number.isInteger)
  const extra=terms.reduce((n,t)=>n+Math.max(0,termLimitHEXA(t)-Math.max(draft.s.cap,draft.engine.load(t,rows).credits)),0)
  issues.push(extra?'학기당 목표를 조정하면 정규학기에 최대 '+extra+'학점을 더 배치할 여지가 있어요.':!draft.s.seasons?'계절학기 활용을 선택해 다시 추천받거나 추가 학기를 검토하세요.':'개설 학기와 수강 한도를 확인하고 추가 학기를 검토하세요.')
 }
 if(d.specific.some(x=>x.codes?.includes('legacy')))issues.push('구교육과정 교필은 종정시에서 대체 이수 여부를 확인하세요.')
 if(d.specific.some(x=>!x.codes?.includes('legacy')))issues.push('미배치 지정 과목은 개설 학기와 대상 학년, 대체 인정 여부를 확인하세요.')
 const reviews=s.graduation.filter(g=>g.track).map(g=>{
  const details=g.checks.filter(c=>!['이수 확인','교과 이수 확인','각 15학점'].includes(c.status))
  return !details.length?'':'<div><strong>'+esc(g.track)+'</strong><ul>'+details.map(c=>'<li>'+esc(c.label+' · '+c.status)+(c.detail?'<small>'+esc(c.detail)+'</small>':'')+'</li>').join('')+'</ul></div>'
 }).filter(Boolean)
 const periods=new Set(available.filter(t=>t>=start&&studyAt(p,t)<9).map(Math.floor))
 const points=d.points?(periods.size?'남은 '+periods.size+'개 정규학기 구간에 평균 '+Math.ceil(d.points/periods.size)+'P가 필요해요. 학기별 인정 한도와 실제 지급 여부를 확인하세요.':'추가 활동과 인정 시기를 확인하세요.'):'계획에 담은 활동은 참여 후 포인트가 지급돼야 인정돼요.'
 const needsCheck=pending.length||v.impact?.pending||v.impact?.unavailable||s.unknown||s.unassigned
 const text=!qualify?'전공 요건 확인 필요':d.open?'교과 요건 보완 필요':'교과 학점·지정 과목 계획 충족'
 const breakdown=needBreakdown110(d,p.tracks,r)
 const remaining=remainingNeeds104(d,p.tracks,r,breakdown)
 const estimates=breakdown.parts.map(({key,minimum,total},i)=>{
  const general=key==='general'
  if(!general&&!p.tracks[i])return ''
  const title=general?'교양':r.program==='학과제'?'소속 학과':r.program?'단일전공':(i+1)+'트랙'
  const expected=general?s.general:s.credit[i]
  const target=general?r.minGeneralCredits:r.tracks?.[p.tracks[i]]?.minCredits||r.trackMin
  const short=Math.max(minimum,total)
  return `<div><span${creditHint110(v.model,key,true)}>${title} <b>${expected}학점</b></span>
   <small class="${short?'missing113':''}">기준 ${target} · ${short?short+'학점 부족':'학점 충족'}</small></div>`
 }).join('')
 const courseDetails=p.tracks.map((name,i)=>{
  if(!name)return ''
  const sub=[r.majorRequired?'전필 '+s.req[i]+' / '+r.majorRequired:'',r.majorBasic?'전기 '+s.foundation[i]+(s.sharedBasic?' (공통)':' / '+r.majorBasic):''].filter(Boolean)
  return sub.length?'<li><strong>'+esc(name)+'</strong> '+sub.join(' · ')+'</li>':''
 }).join('')
 const liberal=liberalDetail118(d,r)
 if(remaining||courseDetails||liberal)sections.push({
  key:'needs',label:remaining?'남은 교과 요건':'교과 이수 현황',tab:'교과 요건',
  badge:breakdown.minimum>d.total?'<b>최소 '+breakdown.minimum+'학점 더 필요</b>':remaining&&!breakdown.minimum?'<b>지정 과목·영역 확인</b>':'',
  body:remaining+liberal+(courseDetails?'<details class="counts116"><summary>전공 세부 이수 현황</summary><ul>'+courseDetails+'</ul></details>':'')
 })
 sections.push({key:'review',label:'세부 졸업심사 확인',tab:'졸업심사',badge:projectionNote109(v.m),
  body:`${reviews.length?'<div class="detail89">'+reviews.join('')+'</div>':'<p>현재 자료에서 별도로 확인할 트랙 심사 항목이 없어요.</p>'}
   ${issues.length?'<h4>확인할 사항</h4><ul class="issues102">'+[...new Set(issues)].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':''}
   ${r.minPoints?'<p class="points102"><b>비교과 계획</b> '+points+'</p>':''}
   <small>향후 성적은 반영하지 않았어요. 실제 졸업은 성적과 학부 심사에 따라 결정돼요.</small>`
 })
 return `<section class="box87 check89" aria-label="졸업요건 미리보기">
  <div class="line87 head113">${heading}
   <small>${esc(cohortName)} · ${esc(r.program||(r.convertedOnly?'트랙제 전환':'융합전공 Ⅰ'))}</small>
   <strong class="${!qualify||d.open||needsCheck?'warn102':'ok102'}">${!d.open&&qualify&&needsCheck?(pending.length?'수강 조건 확인 필요':'인정 기준 확인 필요'):text}</strong>
  </div>
  <div class="metrics89">
   <div><span>예상 졸업 시기</span><b>${term}</b><small>${esc(gpa)}</small></div>
   ${progress('예상 총학점',s.total,r.minTotalCredits,'학점')}
   ${r.minPoints?progress('비교과 포인트',s.points,r.minPoints,'P'):'<div><span>비교과 포인트</span><b>해당 없음</b></div>'}
  </div>
  <div class="totals113" aria-label="영역별 예상 학점">${estimates}</div>
  ${previewSections116(sections)}
 </section>`
}
function html87(v){
 const bar=existing91().length?'<div class="bar91"><b>'+esc(v.editing?'수정 중 · '+v.p.name:'새 로드맵')+'</b><button type="button" class="btn sm" data-start91="back">다시 선택</button></div>':''
 if(v.step<3||!v.ready)return pathScreen89(v).replace('id="maker87">','id="maker87">'+bar)
 const model=requirementModel(v.engine.planOf(v.rows,v.s))
 return `<div class="maker87" id="maker87">
  ${bar}
  <div class="top87">${controls(v)}${draftPreview105(v,model)}</div>
  <div id="note87" role="status">${esc(v.notice)}</div>
  ${opportunities87(v)}${find87(v)}${board87(v,model.m)}${summary87(v,model)}
 </div>`
}
function planError91(p,saved=p){
 const g=gates91()
 if(!g)return '입학 연도와 소속을 확인하세요.'
 if(state.profile.tracksPending&&!p.tracks.some(Boolean))return ''
 return g.projectionError(p.tracks,state.plans.includes(saved)?saved.tracks:null)
}
// The empty starter is a storage container, not a saved design.
function existing91(){
 return state.plans.filter(p=>state.plans.length>1||p.id!=='main'||p.name!=='나의 첫 로드맵'||p.origin87||p.career68||
  p.aim||p.external17?.length||p.versions?.length||p.leave?.length||
  p.entries.some(x=>!state.history.some(h=>h.code===x.code&&h.term===x.term)))
}
function chooser91(){
 const plans=existing91()
 const items=plans.map(p=>{
  const reason=planError91(p)
  return '<option value="'+esc(p.id)+'" '+(reason?'disabled':p.id===state.active?'selected':'')+'>'+esc(p.name)+
   (p.id===state.active?' · 현재 계획':'')+(reason?' · '+esc(reason):'')+'</option>'
 }).join('')
 return `<div class="maker87" id="maker87"><section class="box87 start91">
  <h2 tabindex="-1" id="prompt89">어떻게 시작할까요?</h2>
  <div class="fork91"><div><h3>기존 로드맵 수정</h3><p>일정을 불러와 수정해요. 저장하면 수정 전 계획을 복원할 수 있어요.</p>
  <label for="edit91">수정할 로드맵</label><select id="edit91">${items}</select>
  <button type="button" class="btn primary" data-start91="edit" ${plans.every(p=>planError91(p))?'disabled':''}>선택한 로드맵 수정</button></div>
  <div><h3>새로 만들기</h3><p>기존 계획을 유지하고 관심 있는 진로와 전공을 자유롭게 선택해요.</p>
  <button type="button" class="btn" data-start91="new">새 로드맵 만들기</button></div></div>
  </section></div>`
}
function stamp91(p){
 return JSON.stringify([recoveryStamp(p),p.name,p.aim,p.job35,p.career68,p.external17,state.profile.track1,state.profile.track2,state.profile.conditions,state.profile.admissionUnit])
}
function careerIssue92(s){
 const problem=choiceError98(s)
 if(problem)return problem
 for(const i of s.kind98==='split'?[0,1]:[0]){
  const choice=direction98(s,i)
  if(!choice.goal?.trim()||!title89(choice.area))return 'AI 추천을 받으려면 관심 분야와 희망 직무를 확인하세요.'
 }
 return ''
}
function editDraft91(p){
 const v=setup87(p,true)
 // Opening an existing schedule never depends on completing the new-plan wizard.
 // Older plans can lack career metadata. Do not substitute another plan's goal.
 const linked=p.career68||{}
 v.editing=true
 // A saved seasonal plan stays in the totals without expanding the semester grid.
 v.showSeasons110=false
 if(v.term%1)v.term=v.engine.available.find(Number.isInteger)??v.term
 v.ready=true
 v.step=3
 v.path=path98(p.tracks,{...linked,goal:String(p.aim||p.job35||'')})
 Object.assign(v.s,v.path,{tracks:[...v.path.tracks],name:p.name})
 Object.assign(v,scheduledRows105(p,v.engine.blank.tracks,v.engine.available,v.calendar))
 return v
}
// Only project editable entries in the builder, excluding
// past attempts, recorded results, leave and semesters outside the study plan.
function scheduledRows105(p,tracks,available,calendar){
 const fixed=x=>state.history.some(h=>h.term===x.term&&h.code===x.code)
 // Keep immutable records and previously scheduled items outside the editable range verbatim.
 const rows=[],locked=p.entries.filter(x=>fixed(x)||!available.includes(x.term))
 const pastOutside=(p.external17||[]).filter(x=>!available.includes(x.term))
 for(const x of p.entries){
  if(locked.includes(x))continue
  const c=catalog[x.code]
  if(!c){locked.push(x);continue}
  const info=c.cr?placement98(x,tracks,calendar,p):{track:'',category:c.base}
  rows.push({id:x.id,...info,kind:c.cr?'course':'program',name:c.name,code:x.code,term:x.term,cr:c.cr||0,
   confirmed:!c.cr||!availability12(x.code,x.term),original:x})
 }
 for(const x of p.external17||[])if(!pastOutside.includes(x))rows.push({...x,cr:0,kind:'outside',original:x})
 return {rows,locked,pastOutside}
}
courseDraft100=editDraft91
function select91(mode,id){
 const p=mode==='edit'?existing91().find(q=>q.id===id):plan()
 if(!p)return toast('수정할 계획을 선택하세요.')
 const msg=mode==='edit'&&planError91(p)
 if(msg)return toast(msg)
 const saved=drafts.get(p)?.[mode]
 view=saved&&saved.stamp===stamp91(p)?saved:mode==='edit'?editDraft91(p):setup87(p)
 if(view.editing)view.step=3
 drafts.set(p,{...drafts.get(p),[mode]:view})
 return view
}
function edited91(v,q){
 const p=v.p,entries=[...v.locked],external17=[...v.pastOutside]
 for(const row of v.rows){
  const out=row.kind==='outside'
  const item=row.original||(out?q.external17:q.entries).find(x=>x.id===row.id)
  if(!item)throw Error('Missing roadmap item')
  const copy={...item}
  if(row.kind==='course'&&p.tracks.some((t,i)=>t!==q.tracks[i])){
   if(row.track)copy.assignedTrack=row.track
   else delete copy.assignedTrack
  }
  ;(out?external17:entries).push(copy)
 }
 // Copy history IDs only when they already belonged to the selected plan.
 const backup=planSnapshot(p,'진로로드맵 수정 전')
 const edited={...p,name:q.name,tracks:[...q.tracks],roadmap98:true,entries,external17,versions:[backup,...(p.versions||[])]}
 if(v.careerChanged){
  edited.aim=q.aim
  edited.career68={...p.career68,...q.career68}
  delete edited.career68.interestTrack
 }
 if(q.origin87==='ai')edited.origin87='ai'
 return edited
}
function render87(){
 const head=heading('진로로드맵 만들기','이수내역을 기준으로 학기별 계획을 설계하세요.',go('나의 진로로드맵','road','sm'))
 if(!state.setupDone)return head+go('내 정보 등록','settings','primary')
 if(view&&(!state.plans.includes(view.p)||view.stamp!==stamp91(view.p)))view=null
 if(!view){
  if(existing91().length)return head+chooser91()
  const msg=planError91({tracks:[state.profile.track1||'',state.profile.track2||'']})
  if(msg)return head+panel('현재 로드맵의 트랙을 확인하세요','<p>'+esc(msg)+'</p>'+go('내 정보','settings','sm'))
  select91('new')
 }
 view.pool=null
 return head+html87(view)
}
document.addEventListener('click',e=>{
 const action=e.target.closest('#maker87 [data-start91]')?.dataset.start91
 if(page!=='builder'||!action||view?.busy)return
 if(action==='back'){
  view=null
  $('maker87').outerHTML=chooser91()
 }else{
  const next=select91(action,$('edit91')?.value)
  if(!next)return
  $('maker87').outerHTML=html87(next)
 }
 ;($('prompt89')||$('name87'))?.focus({preventScroll:true})
 $('maker87')?.scrollIntoView?.({block:'start'})
})
function paint87(v,reset=true){
 if(view!==v||page!=='builder'||!$('maker87'))return
 if(reset){v.pool=null;v.offset=0}
 v.recordsOpen=$('maker87').querySelector('.records87:not(.other110)')?.open
 v.openSeasons114=new Set(Array.from(document.querySelectorAll('#maker87 [data-season114][open]'),el=>el.dataset.season114))
 v.changesOpen=$('maker87').querySelector('.impact103 details')?.open
 const previousDrawer=$('auditDrawer116')
 const selectedPanel=previousDrawer?.open?previousDrawer.dataset.active:null
 const positions=new Map()
 for(const col of document.querySelectorAll('#maker87 [data-options110]')){
  positions.set(col.dataset.options110,col.querySelector('.picks110').scrollTop)
 }
 $('maker87').outerHTML=html87(v)
 if(selectedPanel&&$('auditDrawer116'))showPreview116($('auditDrawer116'),selectedPanel)
 for(const col of document.querySelectorAll('#maker87 [data-options110]')){
  col.querySelector('.picks110').scrollTop=positions.get(col.dataset.options110)||0
 }
}
function notice87(v,msg){
 v.notice=msg
 if(view===v&&$('note87'))$('note87').textContent=msg
}
function resultOnly87(v){
 v.offset=0
 $('results87').innerHTML=gridMode110(v)?gridCourses110(v):results87(v)
}
// A visible semester already has an eligibility-checked pool for this draft.
// Selection alone does not change the plan, its audit, or the other columns.
function activateTerm113(v,t,clear=false){
 const previous=v.term,grid=gridMode110(v)
 const visible=grid&&v.page110?.terms.includes(t)&&v.pools110?.has(t)
 const single=v.kind==='course'&&v.listMode110&&v.pool&&
  (previous===t||Number.isInteger(previous)&&Number.isInteger(t)&&
   yearOf(studyAt(v.engine.blank,previous))<=4&&yearOf(studyAt(v.engine.blank,t))<=4)
 const refilter=clear&&!!(v.query||v.category)
 v.term=t
 if(t%1||visible&&v.page110.seasons)v.showSeasons110=true
 if(clear){v.kind='course';v.query='';if(!v.liberalFilter118)v.category=''}
 if(!visible&&!single)return paint87(v)
 $('term87').value=String(t)
 if(clear){$('find87').value='';$('group87').value=v.category}
 if(visible){
  v.pool=v.pools110.get(t)
  if(refilter)resultOnly87(v)
  else v.list=courseResults100(v).slice(0,4)
 }else if(previous!==t||refilter||v.offset){
  v.pools110.set(previous,v.pool)
  v.pool=v.pools110.get(t)||null
  $('maker87').querySelector('.source87').textContent=courseSource100(v)||'개설 자료 없음'
  resultOnly87(v)
 }
 for(const el of document.querySelectorAll('#maker87 [data-options110],#maker87 [data-design110]')){
  const active=Number(el.dataset.options110??el.dataset.design110)===t
  el.classList.toggle('active87',active)
  if(el.dataset.design110)el.querySelector('button.term87').setAttribute('aria-pressed',String(active))
 }
 for(const item of v.suggestions||[])if(item.kind==='outside')item.term=t
}
function select87(v,t){
 activateTerm113(v,t,true)
 const field=$('find87')
 field.focus({preventScroll:true})
 field.closest('.find87').scrollIntoView({block:'nearest',behavior:'instant'})
}
function add87(v,x){
 if(!x)return
 if(x.kind==='course'){
  const issue=v.engine.reason(catalog[x.code],x.term,v.rows,v.s)
  if(issue)return toast(issue)
  const registration=v.engine.registrationFor(catalog[x.code],x.term,x.track)
  if(registration?.blocked)return toast(registration.reason)
  x={...x,registration}
  if(!confirmRegistration102([x]))return
 }else if(!activities(v,x.kind).some(r=>r.term===x.term&&(r.code||r.id)===(x.code||x.id)))return toast('공고 기간과 참여 조건을 다시 확인해 주세요.')
 v.term=x.term
 v.rows.push({...x,id:x.id||uid()})
 if(v.query===x.name)v.query=''
 notice87(v,calendarLabel(x.term)+'에 ‘'+x.name+'’ 항목을 담았어요.')
 v.pool=null
 paint87(v,false)
}
function remove87(v,index){
 if(!v.rows[index])return
 const after=v.rows.filter((_,i)=>i!==index)
 const {issues}=audit(v.engine.planOf(after,v.s))
 const issue=issues.find(x=>x.type==='pre'&&after.some(r=>r.id===x.id))
 if(issue)return toast(issue.text)
 v.rows=after
 notice87(v,'선택한 항목을 뺐어요.')
 paint87(v)
}

async function generate87(v){
 if(!v.ready||v.step!==3||!v.s.start||v.busy)return
 const reason=planError91(v.engine.blank,v.editing?v.p:null)||careerIssue92(v.s)
 if(reason)return toast(reason)
 if(v.editing&&!['fill','rebuild'].includes(v.strategy))return notice87(v,'추천 방식을 선택하세요.')
 const root=$('maker87'),btn=root.querySelector('[data-make="generate"]'),label=btn.textContent
 v.busy=true
 root.inert=true
 root.setAttribute('aria-busy','true')
 try{
  // Never remove editable items from the draft while generation is pending.
  // For a second comparison, fill the pre-rebuild schedule, not the replacement.
  const rebuild=v.editing&&v.strategy==='rebuild'
  const source=v.preview?.strategy==='rebuild'&&!rebuild?[...v.preview.rows,...v.rows.filter(x=>!x.auto)]:v.rows
  const direct=rebuild?[]:source.filter(x=>!x.auto)
  const next=await v.engine.recommend(direct,v.s,async t=>{
   if(!root.isConnected)throw Error('cancelled')
   btn.textContent=calendarLabel(t)+' 분석 중…'
   await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)))
  })
  if(!root.isConnected)return
  planPoints89(v,next)
  if(!validate89(v.engine.planOf(next,v.s)))return notice87(v,'수강 조건이 맞지 않아 기존 계획을 유지했어요. 직접 담은 과목을 확인하세요.')
  const count=next.length-direct.length
  if(!count){
   v.reviewed=true
   if(!v.editing)v.rows=next
   notice87(v,'추가로 배치할 항목이 없어 현재 배치를 유지했어요. 아래 졸업요건 점검에서 남은 항목을 확인하세요.')
   paint87(v)
   return
  }
  if(v.editing){
   if(!v.preview||rebuild&&v.preview.strategy!=='rebuild')v.preview={rows:v.rows.slice(),term:v.term,reviewed:v.reviewed}
   v.preview.strategy=v.strategy
  }
  v.reviewed=true
  v.rows=next
  v.term=next[direct.length].term
  v.kind='course';v.query='';v.category='';v.liberalFilter118=null
  const n=new Set(next.filter(x=>x.auto).map(r=>r.term)).size
  const points=next.filter(x=>x.auto&&x.kind==='program').length
  const summary=!v.editing?'':rebuild?'전체 다시 짜기 · ':'기존 배치 '+direct.length+'건 유지 · '
  notice87(v,summary+[v.s.goal,v.s.goal2].filter(Boolean).join(' / ')+' · '+n+'개 학기에 과목 '+(count-points)+'개'+(points?'와 비교과 '+points+'개':'')+'를 추천했어요. 저장 전 남은 요건을 확인하세요.')
  paint87(v)
  $('note87').scrollIntoView({block:'start'})
 }catch(err){
  if(root.isConnected)notice87(v,'추천안을 만들지 못했어요. 현재 계획은 유지했어요.')
 }finally{
  v.busy=false
  root.inert=false
  root.removeAttribute('aria-busy')
  btn.textContent=label
 }
}
async function store87(v){
 if(!v.ready||v.step!==3)return
 if(v.busy||!v.rows.length&&!v.editing)return
 const reason=planError91(v.engine.blank,v.editing?v.p:null)||((!v.editing||v.careerChanged||v.rows.some(r=>r.auto))&&careerIssue92(v.s))
 if(reason)return toast(reason)
 if(!v.s.name.trim()){toast('로드맵 이름을 입력하세요.');$('name87').focus();return}
 if(state.plans.some(p=>(!v.editing||p!==v.p)&&p.name===v.s.name.trim()))return toast('같은 이름의 계획이 있어요. 다른 이름을 입력하세요.')
 if(!v.editing&&state.plans.length>=50)return toast('저장한 계획이 50개예요. 보관함을 확인하세요.')
 if(!state.plans.includes(v.p)||v.stamp!==stamp91(v.p))return toast('학적이나 이수내역이 바뀌었어요. 만들기 화면을 다시 열어 주세요.')
 const draft=v.engine.planOf(v.rows,v.s)
 const q=v.editing?edited91(v,draft):draft
 // Scope the exception to the pair chosen here. Snapshots keep it in career68.
 if(q.tracks[0]&&gates91().planPair(q.tracks)){
  q.career68={...q.career68,exploreTracks:[...q.tracks]}
 }else if(q.career68?.exploreTracks){
  q.career68={...q.career68}
  delete q.career68.exploreTracks
 }
 if(q.entries.length>550||q.external17.length>100)return toast('저장할 수 있는 항목 수를 초과했어요.')
 const problem=audit(q).issues.find(x=>v.rows.some(r=>!r.original&&r.id===x.id))
 if(problem)return toast(problem.text)
 for(const r of v.rows){
  if(r.original)continue
  if(r.kind==='program'&&!programPlan61(PROGRAM_BY_ID[r.code],v.engine.blank).can)return toast(r.name+' 참여 조건을 확인하고 해당 항목을 빼 주세요.')
  if(r.kind==='outside'&&!activities({...v,rows:[],term:r.term},'outside').some(x=>x.id===r.id))return toast(r.name+' 모집 상태를 확인하고 해당 항목을 빼 주세요.')
 }
 v.busy=true
 const previous=state.active,index=state.plans.indexOf(v.p)
 if(v.editing)state.plans[index]=q
 else state.plans.push(q)
 state.active=q.id
 if(!save()){
  if(v.editing)state.plans[index]=v.p
  else state.plans.pop()
  state.active=previous;v.busy=false
  return
 }
 // Saving an independent comparison must not discard an unfinished builder draft.
 if(!v.s.comparisonMode){
  drafts.delete(v.p)
  view=null
 }
 year=yearOf(v.rows.length?Math.min(...v.rows.map(r=>r.term)):state.profile.current)
 navigate('road')
 try{
  await campusStore.flush()
  toast(campusStore.data.trial?'체험용 로드맵에 반영했어요. 계정에는 저장되지 않아요.':v.editing?'수정사항을 저장했어요. 계획 복원에서 되돌릴 수 있어요.':'새 로드맵을 보관함에 저장했어요.')
 }catch(e){toast('서버 저장 실패 · 이 탭에서 다시 저장해 주세요.')}
}
document.addEventListener('keydown',e=>{
 if(page==='builder'&&view?.step===1&&e.target.id==='custom89'&&e.key==='Enter'&&!e.isComposing){
  e.preventDefault();pathAction89(view,'custom')
 }
})
workspaceViews.builder=render87
render87.reset91=()=>{view=null}
for(const id of ['road','all']){
 const build=workspaceViews[id]
 workspaceViews[id]=()=>{
  const html=build()
  if(!state.setupDone)return html
  const d=part(html)
  if(id==='road')d.querySelector('.heading .row')?.insertAdjacentHTML('afterbegin',go('로드맵 만들기·수정','builder','sm'))
  const context=d.querySelector('.road-context, .context-strip')||d.querySelector('.tabs11')
  const p=plan(),model=requirementModel(p),m=model.m
  const totals=d.querySelector('.road-totals')
  if(totals)totals.insertAdjacentHTML('beforeend',projectionNote109(m)+estimateLine110(model))
  const extra=totals?'':'<div class="projection109">예상 누적 <b>'+m.expected+'학점</b> '+projectionNote109(m)+estimateLine110(model)+'</div>'
  const changes=(p.roadmap98?trackWarning108(p.tracks):'')+savedImpact104(p)
  context?.insertAdjacentHTML('afterend',extra+(changes?'<div class="road-changes">'+changes+'</div>':''))
  return d.innerHTML
 }
}
document.addEventListener('click',e=>{
 if(page!=='road'&&page!=='all')return
 const b=e.target.closest('.saved-wrap104 [data-make="impactCourse"]')
 if(!b)return
 const p=plan()
 if(b.closest('.saved-wrap104').dataset.plan104!==p.id)return
 const h=state.history[Number(b.dataset.value)]
 if(h?.status==='done'&&h.grade!=='F'&&catalog[h.code]?.cr)
  openCourse58(h,{track:h.assignedTrack,actions:'',draft:{...p,roadmap98:true}})
})
document.addEventListener('input',e=>{
 const v=view
 if(page!=='builder'||!v||v.busy)return
 switch(e.target.id){
  case 'name87':v.s.name=e.target.value;break
  case 'find87':v.query=e.target.value;resultOnly87(v);break
 }
})
document.addEventListener('change',e=>{
 const v=view
 if(page!=='builder'||!v||v.busy)return
 const val=e.target.value
 switch(e.target.id){
  case 'term87':notice87(v,'');activateTerm113(v,Number(val));return
  case 'seasons89':v.s.seasons=e.target.checked;break
  case 'start87':v.s.start=Number(val);break
  case 'cap87':v.s.autoCap=val==='auto';v.s.cap=v.s.autoCap?21:Number(val);break
  case 'group87':
   v.category=val
   if(v.liberalFilter118){v.liberalFilter118=null;paint87(v)}else resultOnly87(v)
   return
  default:return
 }
 paint87(v)
})
document.addEventListener('click',e=>{
 const b=e.target.closest('#maker87 [data-make]'),v=view
 if(!b||!v||page!=='builder'||v.busy||b.disabled)return
 const {make,value}=b.dataset
 if(make==='impactCourse'||make==='courseHistory')return previewCourse116(v,b)
 if(v.step<3||make==='changePath')return pathAction89(v,make,value)
 switch(make){
  case 'mode':v.mode=value;v.notice='';paint87(v);break
  case 'liberal118':showLiberal118(v,b.dataset.type118,value,b.dataset.label118);break
  case 'clear118':showLiberal118(v,'','','');break
  case 'needs118':showPreview116($('auditDrawer116'),'needs');break
  case 'type':v.kind=value;v.liberalFilter118=null;v.query='';v.category='';v.notice='';paint87(v);break
  case 'layout110':v.listMode110=value==='list';paint87(v);break
  case 'jump110':v.term=Number(value);if(v.term%1)v.showSeasons110=true;v.notice='';paint87(v);$('results87')?.scrollIntoView({block:'nearest'});break
  case 'seasons110':{
   v.showSeasons110=!v.page110.seasons
   if(!v.showSeasons110&&v.term%1){
    const regular=v.engine.available.filter(Number.isInteger)
    v.term=regular.find(t=>t>v.term)??regular.at(-1)??v.term
   }
   paint87(v);break
  }
  case 'gridAdd110':add87(v,v.gridItems110[Number(value)]);break
  case 'prev':case 'next':v.offset+=make==='prev'?-4:4;$('results87').innerHTML=results87(v);break
  case 'add':add87(v,v.list[Number(value)]);break
  case 'remove':remove87(v,Number(value));break
  case 'suggestion':{
   const x=v.suggestions?.[Number(value)]
   if(!x)return
   v.term=x.term;v.kind=x.kind;v.liberalFilter118=null;v.query=x.name;v.category='';v.notice=''
   paint87(v)
   $('find87').closest('.find87').scrollIntoView({block:'center'})
   break
  }
  case 'term':select87(v,Number(value));break
  case 'gridDetail110':case 'courseRow':case 'courseResult':{
   const x=(make==='courseRow'?v.rows:make==='gridDetail110'?v.gridItems110:v.list)[Number(value)]
   if(x?.kind==='course'){
    const actions=make==='courseRow'?designFacts87(v,x):''
    openCourse58(x,{track:x.track,actions,draft:v.engine.planOf(v.rows,v.s),candidate:make!=='courseRow'})
   }
   break
  }
  case 'strategy':selectStrategy93(v,value);break
  case 'undoPreview':undoPreview93(v);paint87(v);break
  case 'generate':void generate87(v);break
  case 'save':void store87(v);break
 }
})
