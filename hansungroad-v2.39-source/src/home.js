// Only the home view changes. All numbers come from existing models.
(()=>{
let preview=false,section='now'
const switcher=(id,items,current)=>'<div class="hub-switch">'+items.map(([k,l])=>'<button data-hub="'+id+'" data-choice="'+k+'" aria-pressed="'+(k===current)+'">'+l+'</button>').join('')+'</div>'
function gauges(model){
 const rows=[...model.rows,executionModel(model.p,model.m)]
 return rows.map(r=>{
 const projected=preview&&r.id!=='execution'
 const x=projected?{...r,actualRatio:r.projectedRatio,earned:r.expected,doneRequired:r.expectedRequired}:r
 const el=part(hexTile({...x,projectedRatio:null})).firstElementChild
 const note=el.querySelector('.hex-note')
 if(r.id==='execution')note.textContent='현재까지 완료'
 else if(r.unknown||!r.target)note.textContent=r.unknown?'이력 확인 필요':'기준 확인 필요'
 else if(!r.required?.length)note.textContent=x.earned>=r.target?'목표 달성'+(projected?' 예상':''):(r.target-x.earned)+r.unit+' 남음'
 return el.outerHTML
 }).join('')
}
function nextSteps(model){
 const {p,m,rows}=model,a=[],t=state.profile.current,issues=m.audit.issues.filter(x=>x.type!=='past')
 if(m.pending||model.gap)a.push(['확인',m.pending?'이수 결과 '+m.pending+'건 확인하기':'비어 있는 학기 확인하기','confirm'])
 if(issues.length)a.push(['확인','수강계획 경고 '+issues.length+'건 살펴보기','grad'])
 if(pendingEvents(p).length)a.push(['변경','학업 변경사항 반영하기','recover'])
 if(!model.basis)a.push(['확인','입학 연도와 졸업 기준 확인하기','grad'])
 if(planBlocked(p,t))a.push(['학적','복학 일정 확인하기','leave'])
 else if(!p.entries.some(e=>e.term===t))a.push(['이번 학기','이번 학기 과목 등록하기','road'])
 const ids=left32(model)
 if(model.basis&&ids.length)a.push(['필수',names32(ids.slice(0,1))+(ids.length>1?' 외 '+(ids.length-1)+'과목':'')+' 계획하기','missing'])
 if(rows[4]?.short)a.push(['비교과','계획 반영 후 부족한 '+rows[4].short+'pt 채울 활동 찾기','activity'])
 if(rows.slice(0,4).some(r=>r.short))a.push(['수강','남은 학점에 맞는 과목 찾기','missing'])
 a.push(['진로','내 과목과 연결되는 직무 보기','recommend'],['계획','다음 학기 계획 살펴보기','road'],['졸업','트랙별 이수 과목 확인하기','track'])
 const list=a.map(([l,title,id])=>'<button data-action="nav:'+id+'"><small class="'+(l==='확인'?'warn':'')+'">'+l+'</small>'+esc(title)+'<em aria-hidden="true">›</em></button>')
 return '<section class="hub-tasks"><h2>지금 할 일</h2>'+list.slice(0,3).join('')+(list.length>3?'<details><summary>더 보기 · '+(list.length-3)+'개</summary>'+list.slice(3).join('')+'</details>':'')+'</section>'
}
function credit(model){
 const {m,rows}=model,r=rows[0],known=r.target&&!r.unknown,values=[m.earned,m.ongoing,m.future]
 return `<section class="hub-credit"><div class="hub-line"><h2>졸업 학점</h2><button data-action="nav:grad">졸업요건 분석 ›</button></div>
 <div><div class="hub-line"><div><strong>${m.earned}</strong><span> / ${r.target??'—'}학점 취득</span></div><span>${known?'계획대로 이수하면 '+m.expected+'학점':'이력과 기준 확인 필요'}</span></div>
 ${known?'<div class="hub-bar" aria-hidden="true">'+values.map(v=>'<i style="flex:none;width:'+100*v/r.target+'%"></i>').join('')+'</div>':''}</div>
 <div class="hub-key">${values.map((v,i)=>'<span><i></i>'+['취득','수강 중','계획'][i]+' '+v+'학점</span>').join('')}${m.held?'<span>보류 '+m.held+'학점 제외</span>':''}</div></section>`
}
const lower=model=>section==='now'?currentCoursesPanel(model.p):section==='chart'?semesterChart(model):panel('졸업요건 예상 현황',summaryRequirement(model),go('상세 분석','grad','sm'))
workspaceViews.home=()=>{
 const model=requirementModel(),p=model.p
 return '<div class="hub">'+heading('종합현황',esc(dualTerm(p,state.profile.current))+' · '+esc(p.tracks.join(' / '))+' · '+esc(p.name),go('로드맵 편집','road','primary')+go('계획 선택','saved','sm'))+basisNotice(model)+
 '<div class="hub-top">'+credit(model)+nextSteps(model)+'</div><section class="card hexa-panel"><div class="panel-head"><h2><span class="hexa-mark">⬡</span> HSU HEXA <span class="hexa-sub">시연 기준</span></h2>'+switcher('mode',[['actual','현재 이수'],['plan','계획 반영 후']],preview?'plan':'actual')+'</div><div class="hex-grid">'+gauges(model)+'</div><details><summary>달성률은 어떻게 계산하나요?</summary><p>트랙은 학점과 필수과목 중 낮은 달성률을 표시해요. 계획 반영 후에는 검증을 통과한 수강·계획과 예정 포인트를 더해요. 실행률은 두 화면 모두 현재까지의 완료 기록만 봐요. 확인이 필요한 값은 — 로 표시해요.</p></details></section>'+
 switcher('area',[['now','이번 학기'],['chart','학기별 학점'],['grad','졸업요건']],section)+'<div id="hub-detail">'+lower(model)+'</div>'+sourceNote()+'</div>'
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-hub]');if(!b)return
 for(const other of b.parentElement.children)other.setAttribute('aria-pressed',String(b===other))
 if(b.dataset.hub==='mode'){preview=b.dataset.choice==='plan';document.querySelector('.hub .hex-grid').innerHTML=gauges(requirementModel())}
 else{section=b.dataset.choice;document.getElementById('hub-detail').innerHTML=lower(requirementModel())}
})
if(page==='home'&&state.setupDone)render()
})()
;if(!state.setupDone)render()
window.loadAcademicState=function(payload){
 const next=structuredClone(payload)
 if(!valid32(next)||next.setupDone!==true||next.isSample||!next.plans.some(p=>p.id===next.active))throw Error('학생 데이터 형식을 확인해 주세요.')
 const old=state
 try{
 state=next
 state.drafts??={}
 migrateStability()
 year=yearOf(state.profile.current)
 page='home'
 render()
 }catch(error){state=old;render();throw error}
}
