// Standalone draft editor. Never bind form fields to the current plan.
const drafts=new WeakMap(),topicCache=new Map(),skills=new Map()
let model,view
function focus87(s){
 const [key,title,pattern]=area68(s.goal,plan().tracks,[],s.area)
 return {key,title,pattern}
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
function setup87(p){
 const pools=new Map(),terms=new Map()
 const calendar=t=>{
  if(!terms.has(t))terms.set(t,termCatalog39(t))
  return terms.get(t)
 }
 function offering(c,t,q){
  const cal=calendar(t),r=record12(c.id)
  if(!r||!offered39(c,q,'all',cal))return null
  const {parts}=offering13(r,cal.catalogYear,cal.term)
  const hit=parts.find(a=>q.tracks.includes(a.track)&&['전기','전선','전필'].includes(a.category))
  const free=parts.find(a=>['일교','일선','교양','일반교양','일반선택','교필','선필교'].includes(a.category))
  if(parts.length&&!hit&&!free)return null
  const track=hit?.track||(!parts.length&&c.tracks.find(t=>q.tracks.includes(t)))||''
  return {track,category:(hit||free)?.category||c.byTrack?.[track]||c.base,
   level:Number((hit||free)?.level||r.level||0),year:cal.catalogYear,confirmed:!availability12(c.id,t)}
 }
 const settings=careerSettings68(p)
 const engine=builderEngine87({
  catalog,history:state.history,source:p,entry:item,makeId:uid,current:state.profile.current,
  slots:q=>ALL_TERMS.filter(t=>visibleTerm13(t,state.profile.current,planBlocked(q,t),state.unverifiedGap)),
  limit:t=>termLimitHEXA(t),grade:studyAt,check:batchReason,offering,
  identity:k=>record12(k)?.equivalenceGroup||k,
  areaScore,skill,base:requirementModel(p).detail12.now,rules:rules12(),
  credit:x=>catalog[x.code]?.cr||0,matchGoal:focus87,
  coursePool(t,q){
   if(!pools.has(t))pools.set(t,C.filter(c=>c.cr>0&&(!c.tracks.length||c.tracks.some(k=>q.tracks.includes(k)))&&offered39(c,q,'all',calendar(t))))
   return pools.get(t)
  }
 })
 const first=engine.start
 let n=1
 while(state.plans.some(x=>x.name==='나의 로드맵 '+n))n++
 return {p,engine,calendar,stamp:recoveryStamp(p),rows:[],mode:'manual',kind:'course',term:first,
  s:{...settings,name:'나의 로드맵 '+n,start:first,cap:15},query:'',category:'',offset:0,notice:'',busy:false}
}
function activities(v,kind,all=false){
 const {s,engine,term,rows}=v,q=engine.planOf(rows,s)
 const focus=focus87(s)
 if(kind==='program'){
  const result=[]
  for(const x of Object.values(PROGRAM_BY_ID)){
   if(!catalog[x.id])continue
   const d=programPlan61(x,q)
   if(!d.can||(!all&&term!==d.term)||!engine.available.includes(d.term))continue
   const related=focus.pattern?.test(x.name)||skill(x.name,focus.key)
   result.push({kind,code:x.id,id:uid(),name:x.name,term:d.term,cr:0,score:related?1:0,
    why:(related?focus.title+' · ':'')+programClock61(x),category:x.points==null?'포인트 미정':x.points+'pt'})
  }
  return result.sort((a,b)=>b.score-a.score)
 }
 if(!careerFeed69)return []
 return careerFeed69.ranked17(q,careerFeed69.outsideRows17(q)).map(({id,name,url,org,end,why,score})=>
  ({kind,id,name,url,org,term,why:(why?why+' · ':'')+end.slice(0,10)+' 마감',category:org,score,cr:0}))
}
const kinds=[['course','과목'],['program','비교과'],['outside','교외활동']]
const label87=k=>kinds.find(x=>x[0]===k)?.[1]||''
const short87=t=>calendarLabel(t).replace('년 ',' · ').replace(' 계절학기','')
const options87=(rows,value)=>rows.map(([k,title])=>`<option value="${esc(String(k))}" ${k===value?'selected':''}>${esc(title)}</option>`).join('')
const choose87=(key,title,on,value)=>`<button type="button" data-make="${key}" data-value="${esc(String(value))}" aria-pressed="${on}">${esc(title)}</button>`
const selected87=v=>v.engine.available.map(t=>[t,calendarLabel(t)])
function controls(v){
 const {s,engine,p,mode}=v
 const ai=mode==='ai',trial=campusStore.data.trial
 const choices=engine.available.filter(t=>Number.isInteger(t)&&studyAt(engine.blank,t)<9)
 if(!choices.length&&engine.start)choices.push(engine.start)
 return `<section class="box87 inputs87">
  <div class="switch87" aria-label="만들기 방식">
   ${choose87('mode','직접 만들기',!ai,'manual')}${choose87('mode','AI 추천으로 만들기',ai,'ai')}
  </div>
  <label for="name87">로드맵 이름</label>
  <input id="name87" maxlength="48" value="${esc(s.name)}" placeholder="새 로드맵 이름">
  <label for="goal87">희망 직무</label>
  <input type="search" id="goal87" maxlength="100" list="jobs87" value="${esc(s.goal)}" placeholder="예) 데이터 분석가">
  <datalist id="jobs87">${['백엔드 개발자','데이터 분석가','로봇 엔지니어','반도체 엔지니어','마케터','UX 디자이너','정보보호 전문가','서비스 기획자','학예사','영상 제작자','회계사','사회복지사','상담사','무역 사무원'].map(x=>'<option value="'+x+'"></option>').join('')}</datalist>
  <label for="area87">관심 분야</label>
  <select id="area87">${options87([['','직무·트랙에 맞춰 선택'],...areas68.slice(0,-1)],s.area)}</select>
  <div class="context87">${esc(p.tracks.filter(Boolean).join(' · ')||state.profile.admissionUnit||'트랙 선택 전')}<small>${esc(focus87(s).title)} 중심으로 과목을 정렬해요.</small></div>
  ${ai?`<div class="pair87"><label>시작 학기<select id="start87">${options87(choices.map(t=>[t,short87(t)]),s.start)}</select></label>
  <label>학기당 목표<select id="cap87">${options87([9,12,15,18].map(n=>[n,n+'학점']),s.cap)}</select></label></div>
  <button type="button" class="btn primary generate87" data-make="generate" ${!s.start?'disabled':''}>${v.rows.some(x=>x.auto)?'다시 추천받기':'추천안 만들기'}</button>
  <small>선택한 학기부터 정규학기 위주로 배치해요. 다시 추천해도 직접 담은 과목과 활동은 유지돼요.</small>`:
  '<small>배치 학기를 고른 뒤 ‘＋ 담기’를 눌러 보세요. 학기별 설계에서 담은 항목을 확인할 수 있어요.</small>'}
  ${trial?'<small class="trial87">체험 모드 · 새로고침하면 초기화돼요.</small>':''}
 </section>`
}
function find87(v){
 const courses=v.kind==='course'
 const cal=v.term&&v.calendar(v.term)
 return `<section class="box87 find87" aria-label="과목과 활동 찾기">
  <div class="line87"><div class="types87">${kinds.map(([k,title])=>choose87('type',title,k===v.kind,k)).join('')}</div>
   <select id="term87" aria-label="배치 학기">${options87(selected87(v),v.term)}</select></div>
  <div class="search87">
   <input id="find87" type="search" placeholder="${courses?'과목명 또는 학수번호 검색':'활동명 또는 기관 검색'}" aria-label="${label87(v.kind)} 검색" value="${esc(v.query)}">
   ${courses?`<select id="group87" aria-label="과목 구분">${options87([['','전체 과목'],...v.p.tracks.filter(Boolean).map(k=>[k,k]),['general','교양·일선']],v.category)}</select>`:''}
  </div>
  <div class="source87">${courses&&cal?.catalogYear?cal.catalogYear+'년 '+short87(v.term).split(' · ')[1]+(cal.year>cal.catalogYear?' 참고 · 개설 미확정':' 개설 자료'):courses?'개설 자료 없음':v.kind==='program'?'이 학기에 참여할 수 있는 교내 모집 공고':'모집 중인 교외활동 · 참여 학기는 직접 선택하세요.'}</div>
  <div id="results87">${results87(v)}</div>
 </section>`
}
function results87(v){
 if(!v.term)return '<p class="empty87">계획 가능한 학기가 없어요.</p>'
 const key=v.query.trim().toLowerCase()
 const course=v.kind==='course'
 if(!v.pool||!course)v.pool=course?v.engine.choices(v.term,v.rows,v.s,v.mode==='ai'):activities(v,v.kind)
 const matches=v.pool.filter(r=>(!course||!v.category||(v.category==='general'?!r.track:r.track===v.category))&&
  [r.name,r.code,r.org,r.category].some(x=>x?.toLowerCase().includes(key)))
 const size=4
 if(v.offset>=matches.length)v.offset=0
 v.list=matches.slice(v.offset,v.offset+size)
 if(!matches.length)return `<div class="empty87">${key||v.category?'일치하는 결과가 없어요. 검색어나 필터를 바꿔 보세요.':course?'이 학기에 더 담을 수 있는 과목이 없어요. 다른 학기를 선택해 보세요.':v.kind==='program'?'선택한 학기에 모집 중인 비교과 활동이 없어요.':'현재 담을 수 있는 교외활동 공고가 없어요.'}</div>`
 const load=v.engine.load(v.term,v.rows)
 const full=course&&(load.credits>=termLimitHEXA(v.term)||v.term%1&&load.count>=2)
 return v.list.map((x,i)=>{
  const why=course?(full?'학기 수강 한도 도달':v.engine.reason(catalog[x.code],v.term,v.rows,v.s)):''
  const info=course?[x.code,x.track,x.category,x.cr+'학점',v.mode==='ai'&&x.why!==x.track&&x.why!==x.category?x.why:'']:[x.category,x.why]
  const title=x.kind==='outside'?`<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.name)} ↗</a>`:esc(x.name)
  return `<div class="result87"><div><strong>${title}</strong><small>${esc(info.filter(Boolean).join(' · '))}</small>${why?'<small>'+esc(why)+'</small>':''}</div>
   <button type="button" data-make="add" data-value="${i}" aria-label="${esc(x.name)} 담기" ${why?'disabled':''}>＋ 담기</button></div>`
 }).join('')+`<div class="page87"><span>${v.offset+1}–${v.offset+v.list.length} / ${matches.length}개</span><button type="button" aria-label="이전 목록" data-make="prev" ${!v.offset?'disabled':''}>‹</button><button type="button" aria-label="다음 목록" data-make="next" ${v.offset+size>=matches.length?'disabled':''}>›</button></div>`
}
function opportunities87(v){
 if(v.mode!=='ai'||!v.rows.some(x=>x.auto)||!v.term)return ''
 const campus=activities(v,'program',true).find(x=>x.score>0)
 const other=activities(v,'outside').find(x=>x.score>0)
 v.suggestions=[campus,other].filter(Boolean)
 if(!v.suggestions.length)return ''
 return '<div class="opportunities87"><strong>함께 보면 좋은 활동</strong>'+v.suggestions.map((x,i)=>
  `<button type="button" data-make="suggestion" data-value="${i}"><span>${label87(x.kind)}</span>${esc(x.name)} →</button>`).join('')+'</div>'
}
function board87(v){
 const {engine,rows,term}=v
 const past=new Map(),slots=[]
 for(const t of ALL_TERMS){
  const g=studyAt(engine.blank,t),y=yearOf(g),editable=engine.available.includes(t)
  const hs=state.history.filter(h=>h.term===t&&catalog[h.code]&&['done','doing'].includes(h.status))
  const added=rows.filter(r=>r.term===t)
  if(!editable&&!hs.length)continue
  const load=engine.load(t,rows)
  if(hs.length){
   if(!past.has(y))past.set(y,[])
   const title=hs.some(h=>h.status==='doing')?'수강 중':'이수 완료'
   past.get(y).push(`<div><strong>${short87(t)} · ${title}</strong><div>${hs.map(h=>esc(catalog[h.code].name)).join(' · ')}</div></div>`)
  }
  if(!editable||t!==term&&!added.length&&(t%1||y>4))continue
  const heading=`<span>${esc(termName(g))}</span><b>${load.credits}학점</b>`
  const title=`<button type="button" class="term87" data-make="term" data-value="${t}" aria-pressed="${t===term}" aria-label="${esc(calendarLabel(t))}에 담기">${heading}</button>`
  const prior=hs.length?`<small>이수·수강 중 ${hs.length}건 포함</small>`:''
  const pending=added.some(x=>x.cr&&!x.confirmed)
  const items=added.map(r=>{
   const info=r.cr?[r.category,r.cr+'학점']:[label87(r.kind)]
   const why=r.auto&&r.why!==r.category?'<small>'+esc(r.why)+'</small>':''
   return `<div class="tile87 ${r.auto?'auto87':''}">
    <div><strong>${esc(r.name)}</strong><small>${r.auto?'AI 추천':'직접'} · ${esc(info.join(' · '))}</small>${why}</div>
    <button type="button" data-make="remove" data-value="${rows.indexOf(r)}" aria-label="${esc(r.name)} 빼기">×</button>
   </div>`
  }).join('')
  slots.push(`<section class="slot87 ${t===term?'active87':''}">${title}<small>${calendarLabel(t)}${pending?' · 개설 미확정':''}</small>${prior}${items}
   <button class="emptyterm87" type="button" data-make="term" data-value="${t}">＋ ${items?'더 담기':'여기 담기'}</button></section>`)
 }
 const records=past.size?`<details class="records87" ${v.recordsOpen?'open':''}>
  <summary>이수·수강 내역 <span>${[...past.keys()].map(y=>y<=4?y+'학년':'추가 학기').join(' · ')}　${engine.blank.entries.length}건</span></summary>
  <div>${[...past.values()].flat().join('')}</div></details>`:''
 return `<section class="box87 board87"><div class="line87"><h2>학기별 설계 <span>${rows.length}건 추가</span></h2>
 <div class="legend87"><span>이수·수강</span><span>직접</span><span>AI 추천</span></div></div>
 ${records}<div class="years87">${slots.join('')}</div></section>`
}
function summary87(v){
 const q=v.engine.planOf(v.rows,v.s),{m,rows}=requirementModel(q)
 const total=rows.find(x=>x.id==='total')
 const pending=v.rows.filter(x=>x.cr&&m.audit.held.has(x.code)).reduce((sum,x)=>sum+x.cr,0)
 const planned=v.rows.reduce((sum,x)=>sum+x.cr,0)
 return `<section class="box87 audit87">
 <div class="line87"><div class="numbers87">
  <div>취득 <b>${m.earned}학점</b></div><div>새로 담은 학점 <b>${planned}학점</b></div>
  <div>수강·확정 계획 포함 <b>${m.expected}${total?.target?' / '+total.target:''}학점</b></div>
 </div>
 <button type="button" class="btn primary" data-make="save" ${!v.rows.length?'disabled':''}>새 로드맵 저장</button></div>
 <div class="review87">${rows.filter(x=>['track1','track2','general','total'].includes(x.id)).map(r=>`<span>${esc(r.label.split(' · ')[0])} <b>${esc(r.unknown?'확인 필요':r.short>0?r.short+'학점 부족':r.status)}</b></span>`).join('')}</div>
 <small>${pending?'개설 미확정 등 보류 '+pending+'학점은 예상 학점에서 제외했어요. ':''}세부 졸업심사는 졸업요건 종합분석에서 확인하세요.</small>
 </section>`
}
function html87(v){
 return `<div class="maker87" id="maker87">
  <div class="top87">${controls(v)}${find87(v)}</div>
  <div id="note87" role="status">${esc(v.notice)}</div>
  ${opportunities87(v)}${board87(v)}${summary87(v)}
 </div>`
}
function render87(){
 const head=heading('진로로드맵 만들기','내 이수내역을 바탕으로 새 계획을 설계해 보세요. 기존 로드맵은 그대로 유지돼요.',go('나의 진로로드맵','road','sm'))
 if(!state.setupDone)return head+go('내 정보 등록','settings','primary')
 const p=plan()
 view=drafts.get(p)
 if(!view||view.stamp!==recoveryStamp(p)){
  view=setup87(p)
  drafts.set(p,view)
 }
 view.pool=null
 return head+html87(view)
}
function paint87(v,reset=true){
 if(view!==v||page!=='builder'||!$('maker87'))return
 if(reset){v.pool=null;v.offset=0}
 v.recordsOpen=$('maker87').querySelector('.records87')?.open
 $('maker87').outerHTML=html87(v)
}
function notice87(v,msg){
 v.notice=msg
 if(view===v&&$('note87'))$('note87').textContent=msg
}
function resultOnly87(v){
 v.offset=0
 $('results87').innerHTML=results87(v)
}
function select87(v,t){
 v.term=t;v.kind='course';v.query='';v.category=''
 paint87(v)
 const field=$('find87')
 field.focus({preventScroll:true})
 field.closest('.find87').scrollIntoView({block:'nearest'})
}
function add87(v,x){
 if(!x)return
 if(x.kind==='course'){
  const issue=v.engine.reason(catalog[x.code],v.term,v.rows,v.s)
  if(issue)return toast(issue)
 }else if(!activities(v,x.kind).some(r=>r.term===x.term&&(r.code||r.id)===(x.code||x.id)))return toast('공고 기간과 참여 조건을 다시 확인해 주세요.')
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
 if(!v.s.start||v.busy)return
 if(!v.s.goal.trim()&&!v.s.area&&!v.p.tracks.some(Boolean))return toast('관심 분야를 선택하거나 희망 직무를 입력하세요.')
 const root=$('maker87'),btn=root.querySelector('[data-make="generate"]')
 v.busy=true
 root.inert=true
 root.setAttribute('aria-busy','true')
 try{
  const direct=v.rows.filter(x=>!x.auto)
  const next=await v.engine.recommend(v.rows,v.s,async t=>{
   if(!root.isConnected)throw Error('cancelled')
   btn.textContent=calendarLabel(t)+' 분석 중…'
   await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)))
  })
  if(!root.isConnected)return
  const count=next.length-direct.length
  if(!count)return notice87(v,'추가로 추천할 수 있는 과목이 없어요. 시작 학기와 관심 분야를 확인하세요.')
  v.rows=next
  v.term=next[direct.length].term
  v.kind='course';v.query='';v.category=''
  const n=new Set(next.filter(x=>x.auto).map(r=>r.term)).size
  notice87(v,focus87(v.s).title+' 분야와 이수내역을 반영해 '+n+'개 학기에 '+count+'과목을 추천했어요. 과목을 빼거나 활동을 더한 뒤 저장하세요.')
  paint87(v)
  $('note87').scrollIntoView({block:'start'})
 }catch(err){
  if(root.isConnected)notice87(v,'추천안을 만들지 못했어요. 현재 계획은 유지했어요.')
 }finally{
  v.busy=false
  root.inert=false
  root.removeAttribute('aria-busy')
  btn.textContent=v.rows.some(x=>x.auto)?'다시 추천받기':'추천안 만들기'
 }
}
async function store87(v){
 if(v.busy||!v.rows.length)return
 if(!v.s.name.trim()){toast('로드맵 이름을 입력하세요.');$('name87').focus();return}
 if(state.plans.some(p=>p.name===v.s.name.trim()))return toast('같은 이름의 계획이 있어요. 다른 이름을 입력하세요.')
 if(state.plans.length>=50)return toast('저장한 계획이 50개예요. 보관함을 확인하세요.')
 if(v.stamp!==recoveryStamp(plan()))return toast('학적이나 이수내역이 바뀌었어요. 만들기 화면을 다시 열어 주세요.')
 const q=v.engine.planOf(v.rows,v.s)
 if(q.entries.length>550||q.external17.length>100)return toast('저장할 수 있는 항목 수를 초과했어요.')
 const problem=audit(q).issues.find(x=>x.type!=='unverified12'&&v.rows.some(r=>r.id===x.id))
 if(problem)return toast(problem.text)
 for(const r of v.rows){
  if(r.kind==='program'&&!programPlan61(PROGRAM_BY_ID[r.code],v.engine.blank).can)return toast(r.name+' 참여 조건을 확인하고 해당 항목을 빼 주세요.')
  if(r.kind==='outside'&&!activities({...v,rows:[],term:r.term},'outside').some(x=>x.id===r.id))return toast(r.name+' 모집 상태를 확인하고 해당 항목을 빼 주세요.')
 }
 v.busy=true
 const previous=state.active
 state.plans.push(q)
 state.active=q.id
 if(!save()){
  state.plans.pop();state.active=previous;v.busy=false
  return
 }
 drafts.delete(v.p)
 year=yearOf(Math.min(...v.rows.map(r=>r.term)))
 navigate('road')
 try{
  await campusStore.flush()
  toast(campusStore.data.trial?'체험용 로드맵을 만들었어요. 계정에는 저장되지 않아요.':'새 로드맵을 보관함에 저장했어요.')
 }catch(e){toast('서버 저장 실패 · 이 탭에서 다시 저장해 주세요.')}
}
workspaceViews.builder=render87
const buildRoad87=workspaceViews.road
workspaceViews.road=()=>{
 const html=buildRoad87()
 if(!state.setupDone)return html
 const d=part(html)
 d.querySelector('.heading .row')?.insertAdjacentHTML('afterbegin',go('새 로드맵 만들기','builder','sm'))
 return d.innerHTML
}
document.addEventListener('input',e=>{
 const v=view
 if(page!=='builder'||!v||v.busy)return
 switch(e.target.id){
  case 'name87':v.s.name=e.target.value;break
  case 'goal87':v.s.goal=e.target.value;break
  case 'find87':v.query=e.target.value;resultOnly87(v);break
 }
})
document.addEventListener('change',e=>{
 const v=view
 if(page!=='builder'||!v||v.busy)return
 const val=e.target.value
 switch(e.target.id){
  case 'term87':v.term=Number(val);v.notice='';break
  case 'area87':v.s.area=val;break
  case 'start87':v.s.start=Number(val);break
  case 'cap87':v.s.cap=Number(val);break
  case 'group87':v.category=val;resultOnly87(v);return
  case 'goal87':
   v.s.goal=val;v.pool=null
   $('maker87').querySelector('.context87 small').textContent=focus87(v.s).title+' 중심으로 과목을 정렬해요.'
   resultOnly87(v);return
  default:return
 }
 paint87(v)
})
document.addEventListener('click',e=>{
 const b=e.target.closest('#maker87 [data-make]'),v=view
 if(!b||!v||page!=='builder'||v.busy||b.disabled)return
 const {make,value}=b.dataset
 switch(make){
  case 'mode':v.mode=value;v.notice='';paint87(v);break
  case 'type':v.kind=value;v.query='';v.category='';v.notice='';paint87(v);break
  case 'prev':case 'next':v.offset+=make==='prev'?-4:4;$('results87').innerHTML=results87(v);break
  case 'add':add87(v,v.list[Number(value)]);break
  case 'remove':remove87(v,Number(value));break
  case 'suggestion':{
   const x=v.suggestions?.[Number(value)]
   if(!x)return
   v.term=x.term;v.kind=x.kind;v.query=x.name;v.category='';v.notice=''
   paint87(v)
   $('find87').closest('.find87').scrollIntoView({block:'center'})
   break
  }
  case 'term':select87(v,Number(value));break
  case 'generate':void generate87(v);break
  case 'save':void store87(v);break
 }
})
