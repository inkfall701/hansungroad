// Weekly schedule stays in the signed-in account's existing saved space.
const openCourse58=(()=>{
 const h=xml29,dayNames=['월','화','수','목','금','토','일']
 let chosenWeek=null,owner=null,stateOwner=null,shownWeek=null,evidence=null,evidenceLoad=null,evidenceFailed=false,lastFeed=0,feedLoad=null,imageExporting144=false
 const feed=new Map((typeof NOTICE_ROWS==='undefined'?[]:NOTICE_ROWS).map(p=>[p.id,p]))
 const sameOrigin=()=>location.protocol==='http:'||location.protocol==='https:'
 const blank=()=>({classes:[],events:[]})
 function saved29(){return validWeekly29(state.weekly29)?state.weekly29||blank():null}
 function week29(){
  if(owner!==plan().id||stateOwner!==state){owner=plan().id;stateOwner=state;chosenWeek=null}
  return chosenWeek||monday29(today29())
 }
 function records29(p){
  const found=new Map()
  for(const e of [...p.entries,...state.history,...sourceAttempts()]){
   if(!catalog[e.code]||!ALL_TERMS.includes(e.term)||status(e)==='cancelled')continue
   const key=JSON.stringify([e.code,e.term])
   if(!found.has(key))found.set(key,e)
  }
  return [...found.values()]
 }
 function courseChoices29(p){
  return records29(p).filter(e=>catalog[e.code]?.cr>0).sort((a,b)=>a.term-b.term||catalog[a.code].name.localeCompare(catalog[b.code].name,'ko'))
 }
 function keyFor29(p,e){return {planId:p.id,year:year12(e.term),term:term12(e.term),code:e.code}}
 function selectedPrograms29(p){
  return [...new Set(records29(p).filter(e=>!catalog[e.code]?.cr).map(e=>e.code))].map(id=>feed.get(id)).filter(Boolean)
 }
 function externalChoices63(p){
  return typeof linkedExternal63==='function'?linkedExternal63(p).map(x=>({...x,id:'ext.'+x.id})):[]
 }
 // Classroom data comes from the catalog. Persist a choice only when the student
 // picks a section or explicitly adds a planned course, never on page load.
 function schoolRow39(key,option,term){
  const range=termRange39(term)
  if(!range||!option?.time?.trim())return null
  return {...key,source:'school',section:option.section,mode:option.mode,raw:option.time,...range}
 }
 function courseInfo39(p,course,stored){
  const {code,term}=course,key=keyFor29(p,course),options=scheduleOptions29(code,term)
  const enrolled=term===state.profile.current&&status(course)==='doing'
  const rows=options.map(opt=>schoolRow39(key,opt,term))
  const match=stored?.source==='school'?rows.findIndex(row=>row&&row.section===stored.section&&row.mode===stored.mode):-1
  const reselect=!!(stored?.source==='school'&&options.length&&match<0&&
   !options.some(s=>s.mode===stored.mode&&s.section===stored.section))
  const index=!reselect&&(enrolled||stored)&&rows.length===1?0:match
  let row=rows[index]
  // Keep old selections usable offline. Never use a cached time in place of
  // a published section. If the section has changed, let the student reselect.
  if(!row&&stored?.source==='school'&&(evidenceFailed||!sameOrigin()||evidence&&evidence.year!==key.year))
   row={...stored,...termRange39(term)}
  if(!row&&stored?.source==='manual'&&!enrolled&&!options.length)row=stored
  return {course,key,stored,enrolled,options,rows,index,row,reselect}
 }
 function view29(week=week29()){
  const p=plan(),saved=saved29()||blank(),byKey=new Map(saved.classes.map(c=>[classKey29(c),c]))
  const classes=[],enrolled=[]
  for(const course of courseChoices29(p)){
   const stored=byKey.get(classKey29(keyFor29(p,course)))
   if(!stored&&course.term!==state.profile.current)continue
   const info=courseInfo39(p,course,stored)
   if(info.row)classes.push({...info.row,title:catalog[course.code].name})
   if(info.enrolled)enrolled.push(info)
  }
  const events=saved.events.filter(e=>e.planId===p.id),programs=selectedPrograms29(p)
  const result=weeklyRows29(week,classes,events,programs)
  // Feed dates are application deadlines, not meeting times. An undated
  // roadmap item stays in the strip until a linked event is scheduled.
  for(const item of externalChoices63(p)){
   if(events.some(e=>e.kind==='교외활동'&&(e.programId===item.id||
     !e.programId&&e.title.trim()===item.name.trim())))continue
   result.notes.push({kind:'교외활동',code:item.id,title:item.name,section:'',date:'',
    termLabel:calendarLabel(item.term),time:'일정 미정',source:'로드맵',detail:item.org})
  }
  result.enrolled=enrolled
  result.missing=enrolled.filter(x=>!x.row).length
  return result
 }
 function weekOptions128(v){
  const currentWeek=v.dates[0]===monday29(today29()),range=termRange39(state.profile.current)
  return {currentWeek,inTerm:range?v.dates[0]<=range.to&&v.dates[6]>=range.from:currentWeek,
   missing:v.enrolled.filter(x=>!x.row).map(x=>({name:catalog[x.course.code].name,selectable:x.rows.some(Boolean)&&(x.options.length>1||x.reselect)})),
   evidenceFailed,ready:!!evidence}
 }
 if(typeof weekSnapshot128!=='undefined'){
  weekSnapshot128=()=>{
   const v=view29(monday29(today29()))
   const options=weekOptions128(v),items=weekTasks128(v,options)
   if(options.inTerm&&options.missing.length&&!options.ready&&!options.evidenceFailed)items.push({key:'week-check',rank:17,label:'시간표 확인',title:'이번 주 수업 시간표 확인',reason:'학교 분반 정보를 불러온 뒤 수업 시간과 겹침을 확인해 주세요.',cta:'시간표 확인',action:'weekly',value:'task-sections'})
   return taskSort128(items)
  }
  openCurrentWeek128=()=>{
   chosenWeek=null
   navigate('timetable')
   const el=document.getElementById('week29')
   if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'start'})}
  }
 }
 function showTaskConflicts128(date){
  const v=view29()
  if(!v.dates.includes(date))return
  const pairs=overlaps128(v.rows,date)
  if(!pairs.length)return
  const row=r=>'<button type="button" class="btn sm" '+rowLink29(r)+'>'+h(r.title)+' 상세</button>'
  showModal('겹치는 일정 · '+date,pairs.map(({a,b,start,end})=>
   '<div class="conflict128"><strong>'+h(a.title)+' / '+h(b.title)+'</strong><p>'+h(timeSpan29(start,end))+' 겹침 · 등록된 일정 기준</p><div class="w29-actions">'+row(a)+row(b)+'</div></div>').join(''))
 }
 function focusTask128(kind){
  const target=kind==='task-sections'?document.querySelector('#week29 .enroll39'):
   document.querySelector('#week29 .w29-unscheduled, #week29 .w29-period-day:has(button)')
  if(!target)return
  if(kind==='task-sections')target.open=true
  const focus=target.querySelector('select,summary,button')||target
  focus.focus?.({preventScroll:true});target.scrollIntoView?.({block:'start'})
 }
 const btn29=(label,action,cls='btn sm',extra='')=>'<button type="button" class="'+cls+'" data-w29="'+action+'" '+extra+'>'+h(label)+'</button>'
 const kind29=r=>r.kind==='수업'?'class':r.kind==='개인 일정'?'personal':r.kind==='교외활동'?'outside':'activity'
 const timeSpan29=(a,b)=>hm29(a)+'~'+hm29(b)
 const pos29=(a,b,min,max)=>'top:'+((a-min)*100/(max-min))+'%;height:'+((b-a)*100/(max-min))+'%;'
 function rowLink29(r){
  if(r.id)return 'data-w29="edit-event" data-event29="'+h(r.id)+'"'
  if(r.termLabel)return 'data-w29="external" data-code29="'+h(r.code)+'"'
  if(r.kind==='수업')return (typeof hexaArea==='function'?'data-hx-area="'+hexaArea(r.code,plan())+'" ':'')+'data-w29="class-info" data-key29="'+h(classKey29({...r,planId:plan().id}))+'"'
  return 'data-w29="notice" data-code29="'+h(r.code)+'" data-date29="'+h(r.date)+'"'
 }
 function block29({row:r,lane,count,overlaps},min,max){
  const section=r.section?r.section.replace(/^[주야합] /,'')+'반':'',info=[r.place,section].filter(Boolean).join(' · ')||(r.id?r.detail:'')
  const label=[r.kind,r.title,r.time,r.section?r.section+'분반':'',r.place||(r.id?r.detail:''),...overlaps.map(o=>'시간 겹침 '+timeSpan29(o.start,o.end))].filter(Boolean).join(' · ')
  const style=pos29(r.start,r.end,min,max)+'left:'+(lane*100/count)+'%;width:'+(100/count)+'%'
  const marks=overlaps.map(o=>'<i aria-hidden="true" class="w29-overlap" style="'+pos29(o.start,o.end,r.start,r.end)+'"></i>').join('')
  return '<button type="button" class="w29-block '+kind29(r)+(r.conflict?' collision':'')+(r.end-r.start<40?' compact':'')+'" '+rowLink29(r)+' title="'+h(label)+'" aria-label="'+h(label)+'" style="'+style+'"><span><b>'+h(r.title)+'</b>'+
   (info?'<small>'+h(info)+'</small>':'')+'<small>'+timeSpan29(r.start,r.end)+'</small></span>'+marks+'</button>'
 }
 // 학기 범위는 학사일정, 각 수업의 요일과 교시는 종합정보시스템 분반 기준.
 // https://hansung.ac.kr/hansung/6096/subview.do
 function termRange39(t){
  if(year12(t)!==2026)return null
  const dates={SPRING:['2026-03-03','2026-06-22'],SUMMER:['2026-06-23','2026-07-13'],
   FALL:['2026-08-31','2026-12-19'],WINTER:['2026-12-21','2027-01-12']}[term12(t)]
  return dates?{from:dates[0],to:dates[1]}:null
 }
 function enrollment39(p){
  return courseChoices29(p).filter(e=>e.term===state.profile.current&&status(e)==='doing')
 }
 function showWeek39({from,to}){
  const week=week29(),last=shiftDay29(week,6)
  if(week<=to&&last>=from)return
  chosenWeek=monday29(last<from?from:to)
 }
 const period39=r=>[r.from,r.to].map(d=>d.slice(5).replace('-','.')).join(' ~ ')
 function meetings58(row){
  const groups=new Map()
  for(const s of classSlots29(row)){
   const k=JSON.stringify([s.time,s.place])
   if(!groups.has(k))groups.set(k,{time:s.time,place:s.place,days:new Set()})
   groups.get(k).days.add(s.day)
  }
  return [...groups.values()].map(({time,place,days})=>{
   const names=dayNames.filter((_,i)=>days.has(i))
   return {when:(names.join('')==='월화수목금'?'월~금':names.join('·'))+' '+time,place}
  })
 }
 function sectionSummary39(row){
  return meetings58(row).map(s=>[s.when,s.place].filter(Boolean).join(' · ')).join(' / ')||row.raw
 }
 function sectionControl39(info){
  const {course,key,options,rows,index,row}=info,name=catalog[course.code].name
  const label=(s,i)=>[s.mode,s.section+'분반',rows[i]?sectionSummary39(rows[i]):'시간 미정'].filter(Boolean).join(' · ')
  if((options.length>1||info.reselect)&&rows.some(Boolean)){
   return '<select data-enroll39="'+h(classKey29(key))+'" aria-label="'+h(name)+' 분반">'+
    (index<0?'<option value="" disabled selected>분반 선택</option>':'')+
    options.map((s,i)=>rows[i]?opt29(i,label(s,i),index===i):'<option disabled>'+h(label(s,i))+'</option>').join('')+'</select>'
  }
  const note=row?.source==='school'?row.section+'분반 · '+sectionSummary39(row):
   !sameOrigin()?'학교 시간표 연결 필요':evidenceFailed?'학교 시간표 연결 실패':!evidence?'불러오는 중…':
   options.length?'수업 시간 미정':'해당 학기 분반 정보 없음'
  return '<span class="enroll-note39">'+h(note)+'</span>'
 }
 function enrollmentPanel39(v,expanded){
  if(!v.enrolled.length)return ''
  const t=state.profile.current,range=termRange39(t),selected=v.enrolled.length-v.missing
  const outside=range&&(v.dates[0]>range.to||v.dates[6]<range.from)
  const courses=v.enrolled.map(info=>{
   const {course,key,row}=info,name=catalog[course.code].name
   return '<div class="enroll-item39"><b>'+h(name)+'</b>'+sectionControl39(info)+
    (row?btn29('상세','class-info','w29-link','data-key29="'+h(classKey29(key))+'" aria-label="'+h(name)+' 수업 정보"'):'')+'</div>'
  }).join('')
  const loading=!evidence&&sameOrigin()&&!evidenceFailed
  const hint=v.enrolled.some(x=>x.reselect)?'기존 분반이 없어졌어요. 변경된 분반을 확인해 주세요.':
   v.enrolled.some(x=>x.options.length>1)?'분반을 고르면 종정시 시간표가 자동으로 반영돼요.':'종정시 분반 시간표를 자동으로 반영해요.'
  const missingSections=v.enrolled.filter(x=>!x.row&&(x.rows.length>1||x.reselect)&&x.rows.some(Boolean)).length
  const summary=loading?'학교 시간표 확인 중':evidenceFailed?'학교 시간표 연결 실패':selected+'개 반영'+(missingSections?' · '+missingSections+'개 분반 선택 필요':'')
  return '<details class="enroll39"'+(expanded?' open':'')+'><summary><strong>수강 중인 과목 '+v.enrolled.length+'개</strong> <span>'+summary+'</span></summary>'+
   '<div class="enroll-caption39">'+h(calendarLabel(t))+' '+(range?period39(range):'')+' · '+hint+
   (evidenceFailed?' '+btn29('다시 시도','retry','w29-link'):'')+'</div>'+
   '<div class="enroll-grid39">'+courses+'</div></details>'+
   (outside&&selected?'<div class="w29-setup">선택한 주는 수업 기간 밖이에요. '+btn29('수업 주 보기','termweek','w29-link')+'</div>':'')
 }
 function saveSection39(id,value,form){
  const p=plan(),v=saved29()
  const course=courseChoices29(p).find(e=>classKey29(keyFor29(p,e))===id)
  if(!course||!v||value===''){paint29();return}
  const key=keyFor29(p,course),old=v.classes.find(c=>classKey29(c)===classKey29(key))
  const info=courseInfo39(p,course,old)
  if(form?form.dataset.plan!==p.id||form.elements.code.value!==course.code||Number(form.elements.term.value)!==course.term:!info.enrolled)return
  const row=info.rows[Number(value)]
  if(!row){paint29();return}
  const classes=[...v.classes.filter(c=>classKey29(c)!==classKey29(row)),row]
  void store29({...v,classes},catalog[row.code].name+' · '+row.section+'분반을 반영했어요.',row,!!form)
 }
 function slotsForDay29(day,date,rows,min,max){
  let buttons=''
  function emit(start,limit){
   const end=Math.min(limit,1439)
   if(start>=end)return
   const label=dayNames[day]+'요일 '+date+' '+timeSpan29(start,end)+' 일정 추가'
   buttons+='<button type="button" class="w29-slot" data-w29="slot" data-date29="'+date+'" data-start29="'+hm29(start)+'" data-end29="'+hm29(end)+'" aria-label="'+label+'" title="'+label+'" style="'+pos29(start,limit,min,max)+'"></button>'
  }
  for(let n=min;n<max;n+=60){
   const limit=n+60
   let cursor=n
   for(const r of rows){
    if(r.start>=limit)break
    if(r.end<=cursor)continue
    emit(cursor,r.start)
    cursor=r.end
   }
   emit(cursor,limit)
  }
  return buttons
 }
 function pendingRows144(v){
  const pending=v.rows.filter(r=>r.start==null&&r.kind!=='수업')
  for(const r of v.notes){
   // A linked personal entry already represents this notice for the selected week.
   if(r.kind==='비교과'&&v.rows.some(e=>e.id&&e.code===r.code&&e.date>=r.from&&e.date<=r.to))continue
   pending.push(r)
  }
  return pending
 }
 function pending29(v){
  const pending=pendingRows144(v)
  function strip(label,items){
   if(!items.length)return ''
   return '<div class="w29-unscheduled"><b>'+label+'</b>'+items.map(r=>{
    const day=r.termLabel||(r.date?r.date.slice(5).replace('-','.')+'('+dayNames[v.dates.indexOf(r.date)]+')':period39(r))
    const when=r.kind==='수업'?(r.date?day+' · ':'')+r.time:day
    return '<button type="button" class="w29-pending '+kind29(r)+'" '+rowLink29(r)+'><span>'+h(r.title)+'</span><small>'+h(when)+'</small></button>'
   }).join('')+'</div>'
  }
  return strip('시간 미정 비교과',pending.filter(r=>r.kind==='비교과'))+
   strip('일정 미정 교외활동',pending.filter(r=>r.kind==='교외활동'))+
   strip('시간 확인 필요',pending.filter(r=>r.kind!=='비교과'&&r.kind!=='교외활동'))
 }
 function grid29(v){
  const timed=v.rows.filter(r=>r.start!=null),today=today29()
  const min=Math.floor(Math.min(540,...timed.map(r=>r.start))/60)*60
  const max=Math.ceil(Math.max(1380,...timed.map(r=>r.end))/60)*60
  const hours=Array.from({length:(max-min)/60},(_,i)=>'<span>'+hm29(min+i*60)+'</span>').join('')
  const head=v.dates.map((date,i)=>'<div class="w29-day-head'+(date===today?' today':'')+(i===5?' sat':i===6?' sun':'')+'"'+(date===today?' aria-current="date"':'')+'><b>'+dayNames[i]+'</b> '+date.slice(5).replace('-','.')+(date===today?'<em>오늘</em>':'')+'</div>').join('')
  const cols=v.dates.map((date,i)=>{
   const rows=timed.filter(r=>r.date===date)
   return '<div class="w29-day'+(date===today?' today':'')+(i>=5?' weekend':'')+'" role="group" aria-label="'+dayNames[i]+'요일 '+date+'">'+slotsForDay29(i,date,rows,min,max)+lanes29(rows).map(item=>block29(item,min,max)).join('')+'</div>'
  }).join('')
  const byPeriod=v.rows.filter(r=>r.start==null&&r.kind==='수업')
  const band=byPeriod.length?'<div class="w29-period-label">교시</div>'+v.dates.map((d,i)=>
   '<div class="w29-period-day" aria-label="'+dayNames[i]+'요일 교시">'+byPeriod.filter(r=>r.date===d).map(r=>
    '<button type="button" class="w29-pending class" '+rowLink29(r)+'><b>'+h(r.title)+'</b><span>'+h(r.time)+'</span><span>'+h(r.place)+'</span></button>').join('')+'</div>').join(''):''
  return '<div class="w29-scroll w29-board" tabindex="0" role="region" aria-label="요일별 일정"><div class="w29-grid'+(band?' with-periods':'')+'" style="--hours:'+((max-min)/60)+'"><div class="w29-day-head w29-corner">시간</div>'+head+band+
   '<div class="w29-rail">'+hours+'</div>'+cols+'</div></div>'
 }
 function saveOptions29(){
  const icon=(kind,paths)=>'<svg class="w29-icon-'+kind+'" aria-hidden="true" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="white" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths+'</svg>'
  const excel=icon('xlsx','<path d="M10 7V3h11v18H10v-4M15 3v18M15 9h6m-6 6h6"/><rect x="2" y="6" width="12" height="12" rx="1.5"/><path d="m6 9 4 6m0-6-4 6"/>')
  const image=icon('jpg','<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.6"/><path d="m3 17 5-4 3 3 5-6 5 6"/>')
  return '<details id="w29-save"><summary class="btn sm">시간표 저장</summary>'+
   '<div class="w29-options"><button type="button" data-w29="export">'+excel+'엑셀로 저장</button>'+
   '<button type="button" data-w29="export-jpg" '+(imageExporting144?'disabled aria-busy="true"':'')+'>'+image+'JPG로 저장</button></div></details>'
 }
 function weekCard29(expanded=false){
  const current=monday29(today29()),week=week29(),v=view29()
  shownWeek=week
  const collision=v.rows.some(r=>r.conflict)
  const classAreas=typeof hexaArea==='function'?new Set(v.rows.filter(r=>r.kind==='수업').map(r=>hexaArea(r.code,plan()))):new Set()
  const courseKeys=[['track1','1트랙'],['track2','2트랙'],['shared','공통 전공'],['general','교양'],['other','일반선택']].filter(([k])=>classAreas.has(k))
   .map(([k,label])=>'<span class="class" data-hx-area="'+k+'">'+label+'</span>').join('')
  const legend='<div class="w29-key">'+(courseKeys||'<span class="class">수업</span>')+'<span class="activity">비교과</span><span class="personal">개인 일정</span><span class="outside">교외활동</span>'+(collision?'<span class="w29-alert">시간 겹침</span>':'')+'</div>'
  return '<section class="card week29" id="week29" tabindex="-1" aria-label="주간 시간표"><div class="w29-head"><div><h2>'+(current===week?'이번 주 시간표':'선택한 주의 시간표')+'</h2><p>'+week.replaceAll('-','.')+' ~ '+v.dates[6].replaceAll('-','.')+' · '+h(plan().name)+' 기준</p></div><div class="w29-actions">'+saveOptions29()+btn29('＋ 일정 추가','event','btn primary sm')+'</div></div>'+
   '<div class="w29-nav">'+btn29('‹ 이전 주','prev')+btn29('이번 주','today')+btn29('다음 주 ›','next')+'<label>날짜 선택 <input type="date" id="w29-date" min="1901-01-01" max="2199-12-31" value="'+week+'"></label></div>'+
   '<div class="w29-tools">'+legend+'<span>빈칸을 누르면 해당 시간에 일정을 추가할 수 있어요.</span></div>'+
   enrollmentPanel39(v,expanded)+pending29(v)+grid29(v)+
   '<p class="w29-help">한 칸은 1시간이에요. 수업은 실제 시각에 맞춰 표시하고, 시각이 불확실한 수업은 해당 요일 맨 위에 학교 교시로 표시해요. 비교과 공고의 운영일은 참여 확정과 별개예요.</p>'+
   (!saved29()?'<p class="w29-alert">저장된 시간표 형식을 확인해 주세요. 기존 기록을 덮어쓰지 않습니다.</p>':'')+
   '</section>'
 }
 function paint29(){
  const el=document.getElementById('week29')
  if(el&&page==='timetable'&&state.setupDone){
   const board=el.querySelector?.('.w29-board'),left=board?.scrollLeft,top=board?.scrollTop
   const panel=el.querySelector?.('.enroll39')
   el.outerHTML=weekCard29(panel?.open&&owner===plan().id&&stateOwner===state)
   const next=document.getElementById('week29')?.querySelector?.('.w29-board')
   if(board&&next){next.scrollLeft=left;next.scrollTop=top}
  }
 }
 workspaceViews.timetable=()=>{
  const title=heading('개인시간표','수업, 비교과, 개인 일정과 교외활동을 한 주 단위로 관리해요.',go('종합현황으로 돌아가기','home'))
  if(!state.setupDone)return title+currentLine()
  void refreshFeed29()
  if(!evidenceFailed&&(enrollment39(plan()).length||saved29()?.classes.length))loadEvidence29()
  return title+currentLine()+weekCard29()
 }
 async function refreshFeed29(){
  if(!sameOrigin()||document.hidden||page!=='timetable'||feedLoad||Date.now()-lastFeed<3600000)return
  lastFeed=Date.now()
  feedLoad=fetch('/api/v1/public/programs',{credentials:'omit',cache:'no-store'}).then(r=>{if(!r.ok)throw Error('feed');return r.json()}).then(data=>{
   if(!Array.isArray(data.programs))return
   for(const p of data.programs)if(typeof p?.id==='string'&&typeof p.name==='string')feed.set(p.id,p)
   paint29()
  }).catch(()=>{}).finally(()=>{feedLoad=null})
 }
 function scheduleOptions29(code,t){
  if(!evidence||evidence.year!==year12(t))return []
  return (evidence.sections?.[code]||[]).filter(s=>s.term===term12(t)&&typeof s.time==='string'&&!s.time.startsWith('상상더학기'))
 }
 function field29(label,name,markup){return '<div class="field"><label for="'+name+'">'+label+'</label>'+markup+'</div>'}
 const opt29=(value,label,sel=false)=>'<option value="'+h(value)+'" '+(sel?'selected':'')+'>'+h(label)+'</option>'
 function classContext29(form){
  if(!form||form.dataset.plan!==plan().id)return null
  const t=Number(form.elements.term.value),code=form.elements.code.value,p=plan()
  const course=courseChoices29(p).find(x=>x.term===t&&x.code===code)
  if(!course)return null
  const key=keyFor29(p,course),old=saved29()?.classes.find(c=>classKey29(c)===classKey29(key))
  return courseInfo39(p,course,old)
 }
 function sectionSelect29(form){
  const ctx=classContext29(form);if(!ctx)return
  const {stored,enrolled,key,rows}=ctx
  const row=ctx.row||(!ctx.reselect&&!enrolled&&rows.length===1?rows[0]:null)
  const canAdd=!ctx.reselect&&!enrolled&&rows.length===1&&rows[0]&&ctx.index<0
  const summary=row?'<p class="w29-preview">'+h(period39(row))+(row.source==='school'?' · 종정시 기준':'')+
   '<br>'+h(sectionSummary39(row))+'</p>':''
  const choices=rows.length>1||!row?sectionControl39(ctx):'<b>'+h(row.source==='school'?row.mode+' '+row.section+'분반':'이전 저장 내역')+'</b>'
  const attr='data-key29="'+h(classKey29(key))+'"'
  form.querySelector('[data-sections29]').innerHTML=choices+summary+
   (rows.length>1&&rows.some(Boolean)?'<p class="small muted">분반을 고르면 시간표에 바로 반영돼요.</p>':'')+
   '<div class="w29-actions">'+(evidenceFailed?btn29('다시 시도','retry'):'')+
   (canAdd?btn29('시간표에 추가','add-class','btn primary sm',attr):
    row?btn29('수업 주 보기','course-week','btn primary sm'):'')+
   (stored&&!enrolled?btn29('시간표에서 제외','delete-class'):'')+'</div>'
 }
 let lastAttempt59=0
 function loadEvidence29(force=false){
  if(evidenceLoad||!sameOrigin()||(!force&&lastAttempt59&&Date.now()-lastAttempt59<300000))return evidenceLoad
  lastAttempt59=Date.now()
  const previous=evidence?.revision
  evidenceFailed=false
  evidenceLoad=fetch('/api/v1/public/academics/evidence?sections=1',{credentials:'omit'}).then(r=>{if(!r.ok)throw Error('evidence');return r.json()}).then(d=>{
   if(!Number.isInteger(d.year)||!d.sections||typeof d.sections!=='object')throw Error('format')
   evidence=d
  }).catch(()=>{evidenceFailed=true}).finally(()=>{
   evidenceLoad=null
   if(typeof ActivityCenter170!=='undefined'&&ActivityCenter170)ActivityCenter170.refresh()
   if(!force&&previous&&previous===evidence?.revision&&!evidenceFailed)return
   const form=document.getElementById('week-class29')
   if(form?.elements?.code)sectionSelect29(form)
   paint29()
  })
  return evidenceLoad
 }
 function classByKey58(id){
  const p=plan(),course=courseChoices29(p).find(e=>classKey29(keyFor29(p,e))===id)
  if(!course)return null
  return courseInfo39(p,course,saved29()?.classes.find(c=>classKey29(c)===id))
 }
 function meetingRows58(row,option){
  const label=option?.instructor?.split(',').join(' · ')||
   (option?.instructorLabel==='강사'?'강사 (성명 미표기)':'정보 없음')
  const section=[row.mode,row.section&&row.section+'분반'].filter(Boolean).join(' ')||'정보 없음'
  let html=courseField58('담당 교수',label)+courseField58('분반',section)
  const sessions=meetings58(row)
  if(!sessions.length)return html+courseField58('수업 시간',row.raw||'시간 미정')+courseField58('강의실','정보 없음')
  for(const {when,place} of sessions){
   html+=courseField58('수업 시간',when)+courseField58('강의실',place||'정보 없음')
  }
  // Hybrid sections can include a separate online component without a period.
  for(const part of row.raw.split('/'))if(/온라인/.test(part)&&!classSlots29({...row,raw:part}).length)
   html+=courseField58('온라인 수업',part.trim())
  return html
 }
 function schedule58(p,entry){
  const key=keyFor29(p,entry),saved=saved29()?.classes.find(c=>classKey29(c)===classKey29(key))
  const {options,rows,index,row,reselect}=courseInfo39(p,entry,saved)
  const note=str=>'<div class="w58-source">'+h(str)+'</div>'
  const fold=(mode,section,body)=>'<details class="w58-choices"><summary>분반별 수업 정보'+
   (section?' · '+h([mode,section+'분반'].filter(Boolean).join(' ')):'')+'</summary><div>'+body+'</div></details>'
  if(!options.length){
   if(row)return fold(row.mode,row.section,meetingRows58(row,null)+note(row.source==='manual'?'이전에 입력한 시간표':'이전에 저장한 종정시 시간표'))
   if(!evidence&&!evidenceFailed&&sameOrigin())return note('종정시 분반 자료 불러오는 중…')
   return note(evidence?'해당 학기의 분반 자료가 없어요.':'종정시 분반 자료를 불러오지 못했어요.')
  }
  const i=options.length===1&&!reselect?0:index
  const sectionAt=j=>meetingRows58(rows[j]||{...key,source:'school',mode:options[j].mode,section:options[j].section,raw:options[j].time},options[j])
  const verified=options[i]?.verifiedOn||evidence.instructorsAsOf
  const stamp=verified?' · '+verified.replaceAll('-','.')+' 확인':''
  if(i>=0)return fold(options[i].mode,options[i].section,sectionAt(i)+note((rows[i]?period39(rows[i])+' · ':'')+'종정시 기준'+stamp))
  return '<details class="w58-choices"><summary>분반별 수업 정보 '+options.length+'개</summary>'+
   options.map((s,j)=>'<div>'+sectionAt(j)+(s.verifiedOn?note(s.verifiedOn.replaceAll('-','.')+' 확인'):'')+'</div>').join('')+'</details>'+
   note((reselect?'기존 분반 변경 · 재선택 필요':'수강 분반 미확인')+' · 종정시 기준'+(options.some(s=>s.verifiedOn)?'':stamp))
 }
 function showCourse58(entry,{track,actions,fromWeek=false,draft,candidate=false}={}){
  const original=catalog[entry.code]
  if(!original?.cr)return
  const {p,m}=requirementModel(draft),c=transcriptCourse13(original,m)
  let progress=transcriptStatus54(c,p,m)
  const term=entry.term??progress.term,course={...entry,term}
  if(Number.isFinite(term)&&term!==progress.term){
   const attempt=state.history.find(r=>r.code===entry.code&&r.term===term)
   const key=attempt&&failedAttempt55(attempt)?'failed':status(course)
   progress={key,term,calendar:attempt?.calendar,note:key==='planned'&&m.audit.held.get(entry.code)?.term===term?'예상 학점 제외':''}
  }
  if(candidate)progress={key:'new',term,note:'배치 검토 중'}
  const hasTerm=Number.isFinite(term)
  const pending=hasTerm?loadEvidence29():null
  const schedule=hasTerm?'<div id="course-schedule58" aria-live="polite">'+schedule58(p,course)+'</div>':''
  if(fromWeek){
   const id=classKey29(keyFor29(p,course)),info=classByKey58(id)
   if(!info?.row)return
   const attr='data-key29="'+h(id)+'"'
   actions='<div class="w29-actions">'+btn29('수업 주 보기','course-week','btn sm primary',attr)+
    (info.options.length>1||info.stored&&!info.enrolled?btn29('시간표 관리','manage-class','btn sm',attr):'')+'</div>'
  }
  showModal(c.name,courseDetails55({...c,progress},p,m,track,schedule,actions))
  const box=document.getElementById('course-schedule58')
  if(box&&pending)pending.then(()=>{
   if(box!==document.getElementById('course-schedule58')||plan().id!==p.id)return
   const wasOpen=box.querySelector('details')?.open
   box.innerHTML=schedule58(p,course)
   if(wasOpen&&box.querySelector('details'))box.querySelector('details').open=true
  })
 }
 function classDialog29(t=state.profile.current,code=''){
  if(!saved29())return toast('기존 시간표를 먼저 확인해 주세요.')
  const p=plan(),choices=courseChoices29(p),terms=[...new Set(choices.map(e=>e.term))]
  if(!choices.length)return toast('진로로드맵에 과목을 먼저 등록해 주세요.')
  if(!terms.includes(t))t=terms[0]
  const list=choices.filter(e=>e.term===t)
  if(!list.some(e=>e.code===code)){
   const active=list.filter(e=>e.term===state.profile.current&&status(e)==='doing')
   const missing=active.find(e=>scheduleOptions29(e.code,t).length>1&&!saved29().classes.some(c=>classKey29(c)===classKey29(keyFor29(p,e))))
   code=(missing||active[0]||list[0]).code
  }
  showModal('수업 정보','<form id="week-class29" data-plan="'+h(p.id)+'">'+
   field29('학기','w29-class-term','<select id="w29-class-term" name="term">'+terms.map(x=>opt29(x,calendarLabel(x),x===t)).join('')+'</select>')+
   field29('과목','w29-class-code','<select id="w29-class-code" name="code">'+list.map(e=>opt29(e.code,catalog[e.code].name+' · '+e.code,e.code===code)).join('')+'</select>')+
   '<div data-sections29 aria-live="polite"></div></form>')
  sectionSelect29(document.getElementById('week-class29'));loadEvidence29()
 }
 function eventDialog29(id='',slot={},externalId=''){
  if(!saved29())return toast('기존 시간표를 먼저 확인해 주세요.')
  const p=plan(),old=saved29().events.find(x=>x.id===id&&x.planId===p.id),v=view29()
  if(id&&!old)return
  const external=externalChoices63(p),linked=external.find(x=>x.id===externalId)
  if(externalId&&!linked)return toast('현재 계획에 있는 교외활동을 선택해 주세요.')
  const programs=[...selectedPrograms29(p),...external],selected=old?.programId||externalId
  const candidates=old||slot.date29||linked?[]:courseChoices29(p)
  const otherTerm=candidates.findLast(e=>e.term!==state.profile.current)?.term??candidates.find(e=>status(e)!=='doing')?.term
  const date=linked?'':old?.date||slot.date29||(today29()>=v.dates[0]&&today29()<=v.dates[6]?today29():v.dates[0])
  showModal(old?'일정 수정':'일정 추가','<form id="week-event29" data-plan="'+h(p.id)+'" data-id="'+h(old?.id||'')+'">'+
   (otherTerm?'<p class="small">'+btn29(otherTerm===state.profile.current?'계획 과목 불러오기':'다른 학기 과목 불러오기','class','w29-link','data-term29="'+h(otherTerm)+'"')+'</p>':'')+
   (linked?'<p class="small">'+h(calendarLabel(linked.term))+' · 실제 활동 날짜를 선택해 주세요.</p>':'')+
   field29('로드맵 활동 연결 (선택)','w29-event-program','<select id="w29-event-program" name="programId">'+opt29('','직접 입력',!selected)+programs.map(x=>opt29(x.id,x.name,x.id===selected)).join('')+(selected&&!programs.some(x=>x.id===selected)?opt29(selected,'기존 연결 활동',true):'')+'</select>')+
   field29('구분','w29-event-kind','<select id="w29-event-kind" name="kind">'+['개인 일정','비교과','교외활동'].map(x=>opt29(x,x,x===(old?.kind||(linked?'교외활동':'개인 일정')))).join('')+'</select>')+
   field29('일정명','w29-event-title','<input id="w29-event-title" name="title" required maxlength="180" value="'+h(old?.title||linked?.name||'')+'">')+
   field29('날짜','w29-event-date','<input id="w29-event-date" name="date" type="date" required min="1901-01-01" max="2199-12-31" value="'+h(date)+'">')+
   '<div class="grid g2">'+field29('시작 시간','w29-event-start','<input id="w29-event-start" name="start" type="time" value="'+h(old?.start||slot.start29||'')+'">')+field29('종료 시간','w29-event-end','<input id="w29-event-end" name="end" type="time" value="'+h(old?.end||slot.end29||'')+'">')+'</div>'+
   field29('장소·메모','w29-event-note','<textarea id="w29-event-note" name="note" maxlength="300" rows="2">'+h(old?.note||'')+'</textarea>')+
   '<p class="small muted">시간이 정해지지 않았다면 두 시간란을 모두 비워 두세요. 일정 등록만으로 비교과 포인트가 인정되지는 않아요.</p><div class="w29-actions"><button type="submit" class="btn primary">일정 저장</button>'+(old?btn29('일정 삭제','delete-event'):'')+'</div></form>')
 }
 async function store29(next,message,course=null,fromDialog=false){
  if(!validWeekly29(next)){if(course)paint29();return toast('날짜와 시간, 등록 개수 또는 입력 형식을 확인해 주세요.')}
  const before=state.weekly29;state.weekly29=next
  if(!persist()){if(before===undefined)delete state.weekly29;else state.weekly29=before;if(course)paint29();return toast('저장할 수 없어요. 기존 기록은 유지됩니다.')}
  if(course)showWeek39(course)
  if(!course||fromDialog)closeModal()
  paint29()
  if(typeof ActivityCenter170!=='undefined'&&ActivityCenter170)ActivityCenter170.refresh()
  try{if(typeof campusStore!=='undefined')await campusStore.flush();toast(message)}catch{toast('저장 실패 · 현재 탭의 일정은 유지돼요. 다시 저장해 주세요.')}
 }
 function export29(){
  const v=view29(),max=Math.max(1,...v.dates.map(d=>v.rows.filter(r=>r.date===d).length))
  const days=v.dates.map((date,i)=>dayNames[i]+' '+date),byDay=v.dates.map(d=>v.rows.filter(r=>r.date===d))
  const grid=[days,...Array.from({length:max},(_,i)=>byDay.map(a=>{const r=a[i];return r?[r.time,r.title,r.section,r.source,r.conflict?'시간 겹침':''].filter(Boolean).join('\n'):''}))]
  const detail=[['날짜','구분','과목·활동','학수번호·활동번호','분반','시간','출처','상세','확인 사항'],...[...v.rows,...v.notes].map(r=>[r.date||r.termLabel||r.from+' ~ '+r.to,r.kind,r.title,r.code,r.section,r.time,r.source,r.detail,r.conflict?'시간 겹침':''])]
  const bytes=xlsx29([{name:'주간 시간표',rows:grid},{name:'시간표 내역',rows:detail}])
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),a=document.createElement('a')
  a.href=url;a.download='HSU_HEXA_주간시간표_'+week29()+'.xlsx';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 async function exportImage144(format){
  if(imageExporting144)return
  imageExporting144=true
  const buttons=()=>document.querySelectorAll('#week29 [data-w29="export-jpg"]')
  try{
   // Capture data and colors before awaiting fonts; changing weeks or plans
   // while the image is generated must not change its content or filename.
   const v=view29(),p=plan(),dark=document.documentElement.dataset.hxTheme==='dark'
   const body=getComputedStyle(document.body),root=getComputedStyle(document.documentElement)
   const token=(key,fallback)=>root.getPropertyValue(key).trim()||body.getPropertyValue(key).trim()||fallback
   const gridStyle=getComputedStyle(document.querySelector('#week29')||document.body)
   const palette=dark?{background:token('--hx-dark-bg','#111214'),paper:token('--hx-dark-panel','#1a1b1e'),raised:token('--hx-dark-raised','#222327'),inset:token('--hx-dark-inset','#111214'),line:gridStyle.getPropertyValue('--w29-gridline').trim()||'#858d9b',text:token('--hx-dark-text','#f2f3f5'),muted:token('--hx-dark-muted','#a6a9b2'),accent:'#8ab4ff',conflict:'#f08b9b'}:
    {background:'#f2f5fa',paper:'#ffffff',raised:'#eaf0f8',inset:'#f7f9fc',line:'#d5deea',text:'#24354e',muted:'#53657b',accent:'#365e9d',conflict:'#ce3548'}
   const color=r=>{
    const area=r.kind==='수업'&&typeof hexaArea==='function'?hexaArea(r.code,p):null
    const selector=area?'[data-hx-area="'+area+'"]':'.'+kind29(r)
    const el=document.querySelector('#week29 .w29-block'+selector+',#week29 .w29-pending'+selector)||document.querySelector('#week29 .w29-key '+selector)
    const surface=el?.classList.contains('w29-block')?el.querySelector('span'):el
    const css=surface?getComputedStyle(surface):null,value=(key,fallback)=>css?.getPropertyValue(key).trim()||fallback
    const fallback=value('--route-fill',value('--surface',dark?'#3c465c':'#e5edfa'))
    const fill=css?.backgroundColor&&!['transparent','rgba(0, 0, 0, 0)'].includes(css.backgroundColor)?css.backgroundColor:fallback
    return {fill,text:css?.color||value('--route-ink',value('--ink',dark?'#d2deed':'#244b80')),accent:value('--route-hue',value('--accent',dark?'#80aaf5':'#4775b1'))}
   }
   const snapshot={dates:[...v.dates],rows:v.rows.map(r=>({...r,color:color(r)})),pending:[...v.rows.filter(r=>r.start==null&&r.kind==='수업'),...pendingRows144(v)].map(r=>({...r})),name:p.name,missing:v.missing,dark,palette,font:body.fontFamily,today:today29()}
   for(const b of buttons()){b.disabled=true;b.setAttribute('aria-busy','true')}
   await downloadWeeklyImage144(snapshot,format)
   toast(format.toUpperCase()+' 시간표 다운로드를 시작했어요.')
  }catch(error){toast(error?.message||'시간표 이미지를 생성하지 못했어요. 다시 시도해 주세요.')}
  finally{imageExporting144=false;for(const b of buttons()){b.disabled=false;b.removeAttribute('aria-busy')}}
 }
 function closeSave29(menu){
  menu.open=false
  menu.querySelector('summary').focus({preventScroll:true})
 }
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return
  const menu=document.getElementById('w29-save')
  if(menu?.open){e.preventDefault();closeSave29(menu)}
 })
 document.addEventListener('focusin',e=>{
  const menu=document.getElementById('w29-save')
  if(menu?.open&&!menu.contains(e.target))menu.open=false
 })
 document.addEventListener('click',e=>{
  const menu=document.getElementById('w29-save')
  if(menu?.open){
   if(!menu.contains(e.target))menu.open=false
   else if(e.target.closest('button'))closeSave29(menu)
  }
  const b=e.target.closest('[data-w29]');if(!b||!state.setupDone)return
  const a=b.dataset.w29
  if(a==='prev'||a==='next'){const n=shiftDay29(week29(),a==='prev'?-7:7);if(validDate29(n)&&n>='1901-01-01'&&n<='2199-12-31'){chosenWeek=n;paint29()}}
  else if(a==='today'){chosenWeek=null;paint29()}
  else if(a==='retry'){loadEvidence29(true);paint29()}
  else if(a==='task-conflicts'&&typeof overlaps128==='function')showTaskConflicts128(b.dataset.date29)
  else if(a==='task-sections'||a==='task-pending')focusTask128(a)
  else if(a==='termweek'){const r=termRange39(state.profile.current);if(r){showWeek39(r);paint29()}}
  else if(a==='class')classDialog29(Number(b.dataset.term29))
  else if(a==='event')eventDialog29()
  else if(a==='external')eventDialog29('',{},b.dataset.code29)
  else if(a==='slot')eventDialog29('',b.dataset)
  else if(a==='course-week'){
   const info=b.dataset.key29?classByKey58(b.dataset.key29):classContext29(document.getElementById('week-class29'))
   if(info?.row){showWeek39(info.row);closeModal();paint29()}
  }
  else if(a==='add-class'){
   const form=document.getElementById('week-class29'),info=classContext29(form)
   if(info&&!info.enrolled&&info.rows.length===1&&classKey29(info.key)===b.dataset.key29)
    saveSection39(b.dataset.key29,0,form)
  }
  else if(a==='class-info'||a==='manage-class'){
   const info=classByKey58(b.dataset.key29)
   if(!info)return
   if(a==='class-info')showCourse58(info.course,{fromWeek:true})
   else classDialog29(info.course.term,info.course.code)
  }
  else if(a==='notice'){
   const v=view29(),r=[...v.rows,...v.notes].find(r=>r.kind==='비교과'&&!r.id&&r.code===b.dataset.code29&&r.date===b.dataset.date29)
   if(r)showModal('비교과 운영 일정','<h3>'+h(r.title)+'</h3><p>'+h(r.date||r.from+' ~ '+r.to)+' · '+h(r.time)+'</p><p>'+h(r.source)+'</p>')
  }
  else if(a==='edit-event')eventDialog29(b.dataset.event29)
  else if(a==='export'){try{export29()}catch{toast('엑셀 파일을 생성하지 못했어요.')}}
  else if(a==='export-jpg')void exportImage144('jpg')
  else if(a==='delete-class'){
   const form=document.getElementById('week-class29'),ctx=classContext29(form),v=saved29()
   if(ctx?.stored&&!ctx.enrolled&&v&&confirm('이 과목을 시간표에서만 제외할까요?'))void store29({...v,classes:v.classes.filter(c=>classKey29(c)!==classKey29(ctx.key))},'시간표에서 제외했어요.')
  }else if(a==='delete-event'){
   const form=document.getElementById('week-event29'),v=saved29()
   if(form?.dataset.plan===plan().id&&v&&confirm('이 일정만 삭제할까요?'))void store29({...v,events:v.events.filter(x=>x.id!==form.dataset.id||x.planId!==plan().id)},'일정을 삭제했어요.')
  }
 })
 document.addEventListener('change',e=>{
  const el=e.target
  if(el.dataset?.enroll39){saveSection39(el.dataset.enroll39,el.value,el.closest?.('#week-class29'));return}
  if(el.id==='w29-date'&&validDate29(el.value)){chosenWeek=monday29(el.value);paint29();return}
  if(el.id==='w29-class-term')classDialog29(Number(el.value))
  else if(el.id==='w29-class-code')classDialog29(Number(el.form.elements.term.value),el.value)
  else if(el.id==='w29-event-kind'){
   const field=el.form.elements.programId
   if(el.value!==(field.value.startsWith('ext.')?'교외활동':'비교과'))field.value=''
  }
  else if(el.id==='w29-event-program'){
   const p=[...selectedPrograms29(plan()),...externalChoices63(plan())].find(x=>x.id===el.value)
   if(p){el.form.elements.title.value=p.name;el.form.elements.kind.value=el.value.startsWith('ext.')?'교외활동':'비교과'}
  }
 })
 document.addEventListener('submit',e=>{
  const form=e.target
  if(!['week-class29','week-event29'].includes(form.id))return
  e.preventDefault()
  if(form.dataset.plan!==plan().id)return toast('계획이 변경됐어요. 다시 열어 주세요.')
  const v=saved29();if(!v)return toast('저장된 시간표를 먼저 확인해 주세요.')
  if(form.id==='week-class29')return
  if(form.id==='week-event29'){
   const f=form.elements,id=form.dataset.id||('w29-'+Date.now()+'-'+Math.random().toString(36).slice(2,10))
   const row={id,planId:plan().id,kind:f.kind.value,title:f.title.value.trim(),date:f.date.value,start:f.start.value,end:f.end.value,note:f.note.value.trim(),programId:f.kind.value==='개인 일정'?'':f.programId.value}
   if(row.programId.startsWith('ext.')){
    if(v.events.some(x=>x.planId===row.planId&&x.id!==id&&x.programId===row.programId&&x.date===row.date&&x.start===row.start&&x.end===row.end))return toast('같은 시간에 이미 등록된 교외활동이에요.')
    if(validDate29(row.date))showWeek39({from:row.date,to:row.date})
   }
   void store29({...v,events:[...v.events.filter(x=>x.id!==id||x.planId!==row.planId),row]},'일정을 저장했어요.')
  }
 })
 // Only the open timetable is refreshed; previous-week navigation is never overwritten.
 function tick29(){
  if(!state.setupDone||page!=='timetable'||document.hidden)return
  if(!chosenWeek&&shownWeek!==monday29(today29()))paint29()
  if(evidence||evidenceFailed)void loadEvidence29()
  void refreshFeed29()
 }
 document.addEventListener('visibilitychange',tick29)
 if(sameOrigin())setInterval(tick29,60000)
 if(page==='timetable')render()
 // Share the exact resolved registrar sections with activity recommendations.
 // This includes automatically displayed enrolments, not only saved choices.
 showCourse58.activityContext170=()=>{
  const p=plan(),saved=saved29()||blank(),byKey=new Map(saved.classes.map(c=>[classKey29(c),c]))
  const classes=[]
  for(const course of courseChoices29(p)){
   const stored=byKey.get(classKey29(keyFor29(p,course)))
   if(!stored&&course.term!==state.profile.current)continue
   const info=courseInfo39(p,course,stored)
   if(!info.row)continue
   for(const slot of classSlots29(info.row)){
    if(!Number.isFinite(slot.start)||!Number.isFinite(slot.end))continue
    classes.push({id:course.code,title:catalog[course.code].name,kind:'class',day:slot.day,
     start:slot.start,end:slot.end,from:info.row.from,to:info.row.to,
     // Keep the same explicit 2026 winter exclusions as weeklyRows29.
     excludedDates:info.row.source==='school'&&info.row.year===2026&&info.row.term==='WINTER'?['2026-12-25','2027-01-01']:[]})
   }
  }
  const events=saved.events.filter(e=>e.planId===p.id).map(e=>({id:e.id,title:e.title,kind:'activity',
   activityId:e.programId.replace(/^ext\./,''),date:e.date,start:clock29(e.start),end:clock29(e.end)}))
  return {classes,events,ready:!!evidence,failed:evidenceFailed}
 }
 showCourse58.loadActivityContext170=()=>{
  if(!evidence&&!evidenceFailed&&(enrollment39(plan()).length||saved29()?.classes.length))return loadEvidence29()
  return evidenceLoad
 }
 showCourse58.addActivity170=item=>{
  const external=item.source==='external',key=(external?'ext.':'')+item.id
  eventDialog29('',{},external?key:'')
  const form=document.getElementById('week-event29')
  if(!form)return
  form.elements.kind.value=external?'교외활동':'비교과'
  if(![...form.elements.programId.options].some(o=>o.value===key)){
   form.elements.programId.add(new Option(item.name,key))
  }
  form.elements.programId.value=key
  form.elements.title.value=item.name
  const slot=item.schedule?.find(s=>validDate29(s.date))
  form.elements.date.value=slot?.date||''
  if(slot){
   form.elements.start.value=typeof slot.start==='number'?hm29(slot.start):slot.start||''
   form.elements.end.value=typeof slot.end==='number'?hm29(slot.end):slot.end||''
  }
  form.elements.date.focus()
 }
 return showCourse58
})()


