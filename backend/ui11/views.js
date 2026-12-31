let roadmapChart20,creditRows20,linkedExternal63;
(()=>{
const side=sidebarHTML,road=workspaceViews.road,all=workspaceViews.all,home=workspaceViews.home,empty=renderEmpty
const svg=path=>'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+path+'"/></svg>'
let last,expanded=false
sidebarHTML=function(){
 if(last!==page){
  last=page
  GROUPS.forEach((g,i)=>closedGroups[g[2].some(([k])=>k===(page==='all'?'road':page))?'delete':'add'](i))
 }
 const d=part(side())
 d.querySelector('.nav-head')?.remove()
 // Shorten only the sidebar labels. Keep page titles, badges and navigation IDs.
 const menuLabels={track:'트랙별 이수내역',simtrack:'트랙 변경',simleave:'휴학',grad:'졸업요건 분석'}
 for(const [id,label] of Object.entries(menuLabels)){
  const button=d.querySelector('.nav-child[data-action="nav:'+id+'"]')
  const title=button?.firstChild
  if(title?.nodeType===3)title.textContent=label+(id==='grad'&&title.textContent.includes('· 부족')?' · 부족':'')
 }
 d.querySelectorAll('.group-title').forEach(b=>{
  if(GROUPS[b.dataset.index][1]==='sim')b.querySelector('span:not(.chev)').textContent='시뮬레이션'
  if(GROUPS[b.dataset.index][0]==='졸업 관리')b.querySelector('svg')?.replaceWith(part(svg('M2 9l10-5 10 5-10 5z M6 12v5q6 5 12 0v-5 M22 9v7')).firstElementChild)
  b.querySelector('.chev').innerHTML=svg('M6 9l6 6 6-6')
 })
 return d.innerHTML
}
const navigate11=navigate
navigate=function(id){
 if(id==='activity'&&programTab==='external')programTab='catalog'
 navigate11(id)
}
function roadmap(full){
 const d=part(full?all():road()),h=d.querySelector('.heading')
 h.querySelector('h1').textContent='나의 진로로드맵'
 d.querySelector('[data-action="nav:all"]')?.remove()
 if(state.setupDone&&planned17(plan()).length){
  if(full)d.insertAdjacentHTML('beforeend',roadActivities17(plan()))
  else for(const el of d.querySelectorAll('.road-semester'))el.insertAdjacentHTML('beforeend',roadActivities17(plan(),Number(el.dataset.term)))
 }
 if(full){
  h.querySelector('[data-action="nav:road"]')?.remove()
  d.querySelectorAll('[data-action="openyear"]').forEach(b=>{
   const row=b.closest('tr')
   if(row)row.cells[0].innerHTML=btn(row.cells[0].textContent,'openyear','sm','data-term="'+Number(b.dataset.term)+'"')
  })
 }
 const ex=executionModel(plan(),metrics(plan()))
 h.insertAdjacentHTML('afterend','<div class="tabs11"><button data-action="nav:road" aria-pressed="'+!full+'">학기별 보기</button><button data-action="nav:all" aria-pressed="'+full+'">전체 보기</button><span>로드맵 실행률 '+(ex.actualRatio==null?'—':ex.actualRatio+'%')+'</span></div>')
 return d.innerHTML
}
workspaceViews.road=()=>roadmap(false)
workspaceViews.all=()=>roadmap(true)
const activity=workspaceViews.activity
workspaceViews.activity=()=>{
 const d=part(activity()),summary=d.querySelector('.program-summary')
 if(summary){
  const row=requirementModel().rows.find(r=>r.id==='points')
  if(row?.short!=null&&!metrics(plan()).heldPoints)summary.lastElementChild.querySelector('span').textContent='취득 + 참여 예정'
  summary.insertAdjacentHTML('beforeend','<div><small>계획 반영 후 부족</small><strong>'+(row?.short==null?'—':row.short+' <em>pt</em>')+'</strong></div>')
 }
 return d.innerHTML
}
workspaceViews.outside=()=>{
 if(typeof queueMicrotask==='function'&&feed17()&&Date.now()-lastCheck17>=3600000)queueMicrotask(refreshExternal17)
 return heading('교외활동','진로에 맞는 공고를 찾고 참여한 활동을 기록하세요.')+currentLine()+outside17()+sourceNote()
}
linkedExternal63=p=>outsideRows17(p).filter(x=>x.link17&&!x.done).map(x=>x.link17)
const labels=['교양필수','선필교','제1트랙','제2트랙','일선·일교','비교과 포인트']
function values(model){
 if(!model)return labels.map(()=>({}))
 const {m,rows,basis,detail12:d}=model,r=rules12()
 const get=id=>rows.find(x=>x.id===id)||{}
 const group=(key,target,types)=>({earned:d.now[key],expected:d.after[key],target:basis||state.profile.tracksPending&&key!=='free'?target:null,
  unknown:model.gap||model.retake||hasUnknownResults(m,c=>!c||types.includes(c.base))})
 const single=model.p?.tracks?.[0]&&!model.p.tracks[1]
 const targets=[get('track1').target??r.trackMin,...(single?[]:[get('track2').target??r.trackMin])]
 const auto=[r.minTotalCredits,r.minGeneralCredits,...targets].every(x=>Number.isFinite(x)&&x>0)?
  r.minTotalCredits-r.minGeneralCredits-targets[0]-(targets[1]||0):0
 const goal=Number(state.profile.freeGoal11)
 const personal=goal>0&&goal<=300
 const free={...group('free',personal?goal:auto>0?auto:null,['일선','일교','일반선택','일반교양','교양']),personal,
  formula:auto>0?[r.minTotalCredits,r.minGeneralCredits,...targets].join(' − ')+' = '+auto+'학점':''}
 return [group('basic',r.minBasic,['교필']),group('dist',r.distribution,['선필교']),get('track1'),get('track2'),free,get('points')]
}
creditRows20=values
roadmapChart20=model=>({rows:values(model),markup:radar(model)})
function radar(model){
 const rows=values(model)
 const xy=(i,v)=>[210+128*v*Math.sin(i*Math.PI/3),190-128*v*Math.cos(i*Math.PI/3)]
 const point=(i,v)=>xy(i,v).join(',')
 const shape=v=>labels.map((_,i)=>point(i,v)).join(' ')
 const pct=(r,key)=>!r.unknown&&r.target>0&&Number.isFinite(r[key])?(r[key]>=r.target?100:Math.min(99.9,Math.round(1000*r[key]/r.target)/10)):null
 const fmt=v=>v==null?'—':v+'%'
 // Keep the 100% boundary distinct from the four intermediate rings.
 const grid=[.2,.4,.6,.8,1].map(v=>'<polygon class="'+(v===1?'radar-boundary132':'radar-ring132')+'" points="'+shape(v)+'"/>').join('')+labels.map((_,i)=>'<path class="radar-axis132" d="M210 190L'+point(i,1)+'"/>').join('')
 function series(key){
  const a=rows.map(r=>pct(r,key))
  const pts=a.map((v,i)=>v==null?null:point(i,v/100))
  const lines=pts.every(Boolean)?'<polygon points="'+pts.join(' ')+'"/>':pts.map((p,i)=>p&&pts[(i+1)%6]?'<line x1="'+p.split(',')[0]+'" y1="'+p.split(',')[1]+'" x2="'+pts[(i+1)%6].split(',')[0]+'" y2="'+pts[(i+1)%6].split(',')[1]+'"/>':'').join('')
  return '<g class="'+key+'">'+lines+pts.map((p,i)=>p?'<circle cx="'+p.split(',')[0]+'" cy="'+p.split(',')[1]+'" r="4"><title>'+labels[i]+' '+fmt(a[i])+' · '+rows[i][key]+' / '+rows[i].target+' · 남은 양 '+Math.max(0,rows[i].target-rows[i][key])+'</title></circle>':'').join('')+'</g>'
 }
 const freeCount=(r,i)=>i===4&&!r.target&&!r.unknown&&Number.isFinite(r.expected)
 const names=labels.map((l,i)=>{const [x,y]=xy(i,1.36);return '<text x="'+x+'" y="'+(y-1)+'">'+l+'<tspan x="'+x+'" dy="18">'+ (freeCount(rows[i],i)?rows[i].expected+'학점':fmt(pct(rows[i],'earned'))) +'</tspan></text>'}).join('')
 const detail=rows.map((r,i)=>{
  if(model?.p?.tracks?.[0]&&!model.p.tracks[1]&&i===3)return '<button disabled><b>제2트랙</b><span>'+(gates91()?.department?'학과제':'단일전공')+'</span><strong>해당 없음</strong></button>'
  if(model&&state.profile.tracksPending&&!model.p?.tracks?.some(Boolean)&&(i===2||i===3)){
   const exempt=r.status==='해당 없음'
   return `<button data-action="nav:settings"><b>제${i-1}트랙</b><span>${exempt?'학과제':'트랙 확정 후 학점을 표시해요.'}</span><strong>${exempt?'해당 없음':'미선택'}</strong></button>`
  }
  const v=pct(r,'earned'),w=pct(r,'expected'),unit=i===5?'pt':'학점'
  const info=r.unknown?'이력 확인 필요':r.earned==null?'—':freeCount(r,i)?'취득 '+r.earned+'학점 · 계획 포함 '+r.expected+'학점':r.earned+' / '+(r.target||'—')+unit+' · 예상 '+r.expected+unit
  return `<button data-action="nav:${['grad','grad','track','track','grad','activity'][i]}" ${model?'':'disabled'}${!r.unknown&&Number.isFinite(r.expected)?hexHint110(model,i):''}><b>${['교양필수','선택필수교양','제1트랙','제2트랙','일반선택·일반교양','비교과 포인트'][i]}</b><span>${info}${model&&i===1&&rules12().minAreas?' · '+model.detail12.now.areas.size+'/'+rules12().minAreas+'영역':''}${i===4&&r.target?(r.personal?' · 개인 목표':' · 참고 목표'):''}${model&&i>=2&&i<=3&&(r.detailPending||r.actualRatio!==100)?' · 세부 요건 확인':''}</span><strong>${freeCount(r,i)?'목표 미설정':fmt(v)}</strong><i><u style="width:${w??0}%"></u><u style="width:${v??0}%"></u></i></button>`
 }).join('')
 return `<div class="panel-head"><h2>${typeof hexaBrand130==='string'?hexaBrand130:''}HSU HEXA</h2></div>
 <div class="radar11"><figure class="hexa-plot"><svg viewBox="0 0 420 396" role="img" aria-label="항목별 학점과 포인트 달성률. 상세 수치는 목록에서 확인하세요."><g class="radar-grid132" fill="none" aria-hidden="true">${grid}</g>${series('expected')}${series('earned')}${names}</svg>
 <figcaption class="hexa-key"><span>취득</span><span>계획 포함</span></figcaption></figure><div>${detail}</div></div>
 ${model?`<details><summary>계산 기준과 개인 목표 설정</summary><p>눈금 한 칸은 20%예요. 계획에는 유효한 수강·예정 내역이 포함돼요. 일선·일교는 개인 목표를 우선 사용해요. ${rows[4].formula?'비워 두면 졸업 총학점에서 교양과 두 트랙의 최소학점을 뺀 참고 목표를 사용해요. ('+rows[4].formula+')':'기준이 없으면 학점만 표시해요.'} 일교는 교양에도 포함될 수 있어요. 참고 목표는 졸업 필수 요건이 아니에요. 선필교는 배분이수 학점 기준이며 영역 수와 전공 필수과목은 졸업요건에서 따로 확인하세요.</p><form id="goal11"><label>일반선택·일반교양 개인 목표 <input type="number" min="1" max="300" value="${Number(state.profile.freeGoal11)||''}" placeholder="${rows[4].formula?'자동 계산':'미설정'}"> 학점</label> <button class="btn sm">저장</button> <small>졸업 판정에는 영향을 주지 않아요.</small></form></details>`:''}`
}
document.addEventListener('submit',e=>{
 if(e.target.id!=='goal11')return
 e.preventDefault()
 state.profile.freeGoal11=Number(e.target.querySelector('input').value)||null
 persist();render()
})
workspaceViews.home=()=>{
 const d=part(home())
 d.querySelector('.hexa-panel').innerHTML=radar(requirementModel())
 const more=d.querySelector('.hub-tasks details')
 if(more){
  const count=more.querySelectorAll('button').length
  more.querySelector('summary').remove()
  more.outerHTML='<div id="extra11" '+(expanded?'':'hidden')+'>'+more.innerHTML+'</div><button id="more11" aria-controls="extra11" aria-expanded="'+expanded+'" data-count="'+count+'">'+(expanded?'▴ 접기':'▾ 더 보기 · '+count+'개')+'</button>'
 }
 return d.innerHTML
}
document.addEventListener('click',e=>{
 const b=e.target.closest('#more11')
 if(!b)return
 expanded=!expanded
 $('extra11').hidden=!expanded
 b.setAttribute('aria-expanded',expanded)
 b.textContent=expanded?'▴ 접기':'▾ 더 보기 · '+b.dataset.count+'개'
})
renderEmpty=function(){empty();const el=document.querySelector('.hexa-panel');if(el)el.innerHTML=radar(null)}
})()
