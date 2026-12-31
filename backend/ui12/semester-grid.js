(()=>{
 const original=workspaceViews.road
 let editor=false, hidePast=false
 const groups={track1:'제1트랙',track2:'제2트랙',shared:'공통 인정',general:'교양·기타',activity:'비교과',external:'교외활동'}
 // Presentation only: never change the audit keys or credit calculation.
 const states129={
  done:['✓','이수 완료'],doing:['◐','수강 중'],planned:['◇','수강 계획'],
  failed:['!','미이수'],review:['?','확인 필요'],cancelled:['×','수강 취소']
 }
 function display129(key,actual){
  if(actual==='cancelled')return 'cancelled'
  return ['done','doing','planned','failed'].includes(key)?key:'review'
 }
 function legend129(seen){
  const keys=['done','doing','planned','failed',...['review','cancelled'].filter(k=>seen.has(k))]
  return '<div class="hxKey" role="group" aria-label="로드맵 이수 상태 범례">'+keys.map(k=>
   '<span class="hxKey-item" data-hx-legend="'+k+'"><i class="hxKey-mark" data-hx-state="'+k+'" aria-hidden="true">'+states129[k][0]+'</i>'+states129[k][1]+'</span>'
  ).join('')+'</div>'
 }
 function tile(e,m,seen){
  const c=catalog[e.code],key=roadAttemptState(e,m).key,display=display129(key,status(e))
  const action=e.historyOnly?(c.cr?'historycourse58':'nav:history'):'detail'
  const [symbol,label]=states129[display]
  const text=display==='review'?(key==='held'?'검증 보류':key==='pending'?'결과 확인 필요':label):label
  seen.add(display)
  return '<button class="hxTile '+esc(key)+'" data-hx-state="'+display+'" data-action="'+action+'" data-id="'+esc(e.id)+'" data-term="'+esc(e.term)+'" data-code="'+esc(e.code)+'">'+
   '<strong>'+esc(c.name)+'</strong><small class="hxTile-status"><span aria-hidden="true">'+symbol+'</span> '+text+' · '+roadUnit(c)+'</small>'+
   (unconfirmedEntry109(m,e)?'<small>개설 미확정</small>':'')+'</button>'
 }
 function board(p,m){
  const now=state.profile.current, owners=trackOwners(p,m)
  const stats=new Map(semesterModel(p,m).map(x=>[x.term,x]))
  const terms=ALL_TERMS.filter(t=>(!hidePast||t>=now)&&
   (Number.isInteger(t)&&t<=8||stats.has(t)||(p.external17||[]).some(x=>x.term===t)||t===now))
  const seen=new Set()
  const columns=terms.map(t=>{
   const cells={external:workspaceViews.roadActivities17(p,t)}
   for(const e of roadEntries(p,t)){
    const c=catalog[e.code]
    if(!c)continue
    let k=roadGroup(c,p,owners)
    if(!Object.hasOwn(groups,k))k='general'
    cells[k]=(cells[k]||'')+tile(e,m,seen)
   }
   const r=stats.get(t)||{},blocked=planBlocked(p,t),gap=state.unverifiedGap?.includes(Math.floor(t))
   const tag=blocked?'휴학':gap?'확인 필요':t===now?'이번 학기':t<now?'지난 학기':'계획 학기'
   const name=blocked||gap?calendarLabel(t):termName(studyAt(p,t))
   const head=`<button data-action="openyear" data-term="${t}"><strong>${esc(name)}</strong><span>${tag}</span><small>${name===calendarLabel(t)?'학기 상세 보기':esc(calendarLabel(t))}</small></button>`
   const credits=[['earned','취득'],['ongoing','수강'],['future','계획'],['held','보류']].filter(([k])=>r[k]).map(([k,l])=>l+' '+r[k]).join(' · ')
   const add=t>=now&&!blocked&&!gap?`<button data-action="roadbatch" data-scope="all" data-term="${t}" aria-label="${esc(calendarLabel(t))} 과목 추가">＋ 과목 추가</button>`:''
   return {t,cells,head,credits,add}
  })
  const row=(label,get,key='',el='td')=>`<tr class="${key}"><th scope="row">${label}</th>${columns.map(c=>`<${el} class="${c.t===now?'hxNow':''}">${get(c)||''}</${el}>`).join('')}</tr>`
  const body=Object.keys(groups).filter(k=>['track1','track2','general'].includes(k)||columns.some(c=>c.cells[k]))
  return `<div class="hxTools">${legend129(seen)}
   <div>${now>1?`<button data-grid="past" aria-pressed="${hidePast}">이전 학기 ${hidePast?'펼치기':'접기'}</button>`:''}
   <button data-grid="prev" aria-label="이전 열">‹</button><button data-grid="now">이번 학기</button><button data-grid="next" aria-label="다음 열">›</button></div></div>
   <div class="hxScroll" tabindex="0" role="region" aria-label="학기별 진로로드맵"><table class="hxTable" style="--terms:${terms.length}">
   <thead>${row('학기 선택',c=>c.head,'','th').replace('scope="row"','scope="col"')}</thead>
   <tbody>${row('학기 학점',c=>c.credits||'—','hxCredits')}${body.map(k=>row(groups[k],c=>c.cells[k],k)).join('')}
   ${row('계획 편집',c=>c.add)}</tbody></table></div>`
 }
 function center(){
  const box=document.querySelector('.hxScroll'),cell=box?.querySelector('thead .hxNow')
  if(!cell)return
  const label=box.querySelector('th').offsetWidth
  const before=Math.max(0,Math.floor(((box.clientWidth-label)/cell.offsetWidth-1)/2))
  box.scrollLeft=cell.offsetLeft-label-before*cell.offsetWidth
 }
 workspaceViews.road=()=>{
  const html=original(),d=document.createElement('div')
  d.innerHTML=html
  const root=d.querySelector('.road31'),title=d.querySelector('.heading'),context=root?.querySelector('.road-context')
  if(!root||!title||!context)return html
  const actions=title.querySelector('.row')
  actions.insertAdjacentHTML('afterbegin',`<button class="btn" data-grid="switch">${editor?'로드맵 보기':'학기 편집'}</button>`)
  if(editor){
   if(!root.querySelector('[data-action=roadcurrent]'))actions.insertAdjacentHTML('afterbegin','<button class="btn" data-action="roadcurrent">이번 학기</button>')
   return d.innerHTML
  }
  const p=plan(),model=requirementModel(p),m=model.m,target=model.rows.find(x=>x.id==='total')?.target
  const actual=m.earned
  title.classList.add('hxHero')
  title.querySelector('.muted').textContent='학기를 선택해 계획을 편집하거나 과목을 눌러 상세 정보를 확인하세요.'
  title.querySelector('h1').parentElement.append(actions)
  title.insertAdjacentHTML('beforeend',`<svg aria-hidden="true" viewBox="0 0 300 70"><path d="M1 62 Q90 60 150 35 T298 8" fill="none" stroke="#608af2" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/></svg>
   <div class="hxGoal"><small>진로 목표</small><strong>${esc(planGoal120(p)||'목표를 설정해 보세요')}</strong>
   <span>${p.tracks.filter(Boolean).map(esc).join(' · ')}</span>
   ${target>0&&Number.isFinite(actual)?`<div>졸업까지 ${Math.max(0,target-actual)}학점 <b>${actual} / ${target}</b></div><progress aria-label="취득 학점" value="${actual}" max="${target}"></progress>`:'졸업 기준 확인 필요'}</div>`)
  root.innerHTML=`<details class="hxManage"><summary>계획 선택 및 관리 · ${esc(p.name||'내 계획')}</summary>${context.outerHTML}</details>`+board(p,m)
  root.classList.add('hxBoard')
  requestAnimationFrame(center)
  return d.innerHTML
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-grid],[data-action]')
  if(!b)return
  const {action,grid}=b.dataset
  if(action==='openyear'||action==='roadcurrent')editor=true
  if(action==='nav:road'){editor=false;hidePast=false}
  if(!grid)return
  const box=document.querySelector('.hxScroll')
  if(grid==='now')return center()
  if(grid==='prev'||grid==='next'){box.scrollLeft+=(grid==='next'?1:-1)*box.querySelector('thead th:nth-child(2)').offsetWidth;return}
  if(grid==='switch')editor=!editor
  if(grid==='past')hidePast=!hidePast
  render()
  document.querySelector('[data-grid="'+grid+'"]')?.focus({preventScroll:true})
 },true)
})()
