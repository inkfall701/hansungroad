// Shares values(), labels and the graduation report with the dashboard and saved plans.
function snapshot16(p){
 const model=requirementModel(p),m=model.m
 const ratios=values(model).map(row=>row.unknown||!(row.target>0)||!Number.isFinite(row.expected)
  ?null:Math.min(100,100*row.expected/row.target))
 const terms=p.entries.map(x=>x.term).filter(t=>t>=state.profile.current)
 const end=Math.max(state.profile.current,...terms)
 const estimate=page==='simleave'?report32(p)['졸업 예상']:'산정 보류'
 const valid=estimate!=='산정 보류'&&!m.pending&&!m.held&&!model.gap&&!planBlocked(p,end)
 return {p,m,ratios,end,estimate:valid?estimate:'산정 보류',valid}
}
function overlap16(a,b){
 const pos=(i,v,r=102)=>[165+r*v*Math.sin(i*Math.PI/3),136-r*v*Math.cos(i*Math.PI/3)]
 const points=v=>labels.map((_,i)=>pos(i,v).join(',')).join(' ')
 const grid=[.2,.4,.6,.8,1].map(v=>'<polygon points="'+points(v)+'"/>').join('')
 const axes=labels.map((label,i)=>{
  const [x,y]=pos(i,1),[tx,ty]=pos(i,1,132)
  return '<path d="M165 136L'+x+' '+y+'"/><text x="'+tx+'" y="'+(ty+6)+'">'+label+'</text>'
 }).join('')
 function series(rows,kind){
  const pts=rows.map((v,i)=>v===null?null:pos(i,v/100))
  const shape=pts.every(Boolean)?'<polygon points="'+pts.join(' ')+'"/>':pts.map((p,i)=>{
   const q=pts[(i+1)%6]
   return p&&q?'<path d="M'+p+'L'+q+'"/>':''
  }).join('')
  return '<g class="'+kind+'">'+shape+pts.map(p=>p?'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(kind==='before16'?5:3)+'"/>':'').join('')+'</g>'
 }
 const pct=n=>n===null?'—':(n>=100?100:Math.min(99.9,Math.round(n*10)/10))+'%'
 const list=labels.map((l,i)=>'<tr><th scope="row">'+l+'</th><td>'+pct(a.ratios[i])+'</td><td>'+pct(b.ratios[i])+'</td></tr>').join('')
 return `<div class="plot16"><svg viewBox="0 -6 330 290" aria-hidden="true"><g class="grid16">${grid+axes}</g>${series(a.ratios,'before16')+series(b.ratios,'after16')}</svg>
 <div><table aria-label="계획을 포함한 예상 충족률"><thead><tr><th>HSU HEXA</th><th>━ 현재</th><th>┄ 변경 후</th></tr></thead><tbody>${list}</tbody></table>
 <small>각 계획의 예상 학점·포인트 기준이에요. —는 기준이나 이력이 없어 비교할 수 없는 항목이에요. 일선·일교는 개인 목표 또는 자동 계산한 참고 목표로 비교해요. 졸업 판정에는 사용하지 않아요.</small></div></div>`
}
function timeline16(a,b){
 const start=state.profile.current
 const last=Math.max(a.end,b.end,b.p.leaveScenario.start+b.p.leaveScenario.duration,...ALL_TERMS.filter(t=>Number.isInteger(t)&&(planBlocked(a.p,t)||planBlocked(b.p,t))).map(t=>t+1))
 if(last===start&&!a.valid&&!b.valid)return '<h3>졸업 타임라인</h3><p>현재 학기 이후에 배치된 과목이 없어요. 로드맵에 수강 계획을 추가하면 학기별로 비교할 수 있어요.</p>'
 // Keep the current term and scheduled summer/winter courses separate from regular semesters.
 const dates=new Set([start,a.end,b.end])
 for(let t=Math.ceil(start);t<=last;t++)dates.add(t)
 for(const e of [...a.p.entries,...b.p.entries])if(e.term>=start&&e.term<=last)dates.add(e.term)
 function cell(x,t){
  const leave=planBlocked(x.p,t),end=t===x.end
  const returning=Number.isInteger(t)&&t>start&&planBlocked(x.p,t-1)&&!leave
  const text=leave?'휴학':returning?'복학 예정':end&&x.valid?'요건 충족 예상':t===start?'현재':x.p.entries.some(e=>e.term===t)?'계획':'—'
  const style=leave?'pause16':returning?'return55':end&&t>start?'end16':''
  return '<td class="'+style+'">'+text+'</td>'
 }
 const rows=[...dates].sort((x,y)=>x-y).map(t=>({
  term:esc(calendarLabel(t)).replace('년 ','년<br>'),before:cell(a,t),after:cell(b,t)
 }))
 const band=(label,key)=>'<tr><th scope="row">'+label+'</th>'+rows.map(r=>r[key]).join('')+'</tr>'
 return `<h2>졸업 타임라인</h2><div class="line16" tabindex="0" role="region" aria-label="학기별 계획 비교">
  <table class="terms-across55"><thead><tr><th>학기</th>${rows.map(r=>'<th scope="col">'+r.term+'</th>').join('')}</tr></thead>
   <tbody>${band('변경 전','before')+band('변경 후','after')}</tbody></table>
  <table class="terms-down55"><thead><tr><th scope="col">학기</th><th scope="col">변경 전</th><th scope="col">변경 후</th></tr></thead>
   <tbody>${rows.map(r=>'<tr><th scope="row">'+r.term+'</th>'+r.before+r.after+'</tr>').join('')}</tbody></table>
 </div>
 <p>${!a.valid&&!b.valid?'아직 계산할 수 있는 졸업 예정 시기가 없어요. 이수 기록과 남은 졸업요건을 확인하세요.':'졸업 예상 시기는 현재 계획에 따른 참고값이에요.'}</p>`
}
// Group actual entry moves, including seasonal terms. Do not infer moves from the leave duration.
function leaveGroups55(p,q){
 const after=new Map(q.entries.map(e=>[e.id,e])),groups=new Map()
 for(const entry of p.entries){
  const dest=after.get(entry.id)
  if(!dest||entry.term===dest.term)continue
  const key=entry.term+'-'+dest.term
  if(!groups.has(key))groups.set(key,{from:entry.term,to:dest.term,items:[]})
  groups.get(key).items.push(entry)
 }
 return [...groups.values()].sort((x,y)=>x.from-y.from||x.to-y.to)
}
function leaveMoves55(groups,issues){
 const cards=groups.map(g=>{
  const list=g.items.map(e=>{
   const c=catalog[e.code]
   const check=issues.some(x=>x.id&&x.id===e.id)
   return `<li><div><b>${esc(c?.name||e.code)}</b><small>${esc(e.code)}</small></div>
    ${check?'<span class="tag orange">확인 필요</span>':''}<strong>${c?.cr?esc(c.cr)+'학점':c?.pt?esc(c.pt)+'pt':'—'}</strong></li>`
  }).join('')
  return `<article><h3><span>${esc(calendarLabel(g.from))}</span> → <b>${esc(calendarLabel(g.to))}</b></h3><ul>${list}</ul></article>`
 }).join('')
 const count=groups.reduce((n,g)=>n+g.items.length,0)
 const checks=issues.length?'<details class="leave-checks55"><summary>검증 확인 사항 '+issues.length+'건</summary><ul>'+issues.map(x=>'<li>'+esc(x.text)+'</li>').join('')+'</ul></details>':''
 return `<section class="compare16 leave-moves55"><h2>휴학으로 이동하는 과목 <span>${count}건</span></h2>
  ${cards?'<div class="leave-groups55">'+cards+'</div>':'<p>이번 휴학으로 이동하는 과목이 없어요.</p>'}
  ${checks}</section>`
}
function leaveComparison55(a,b,leave,metrics,decision){
 const shift=Math.floor(b.end)-Math.floor(a.end)
 const timing=shift?'마지막 계획이 '+Math.abs(shift)+'학기 '+(shift>0?'뒤로 밀려요.':'앞당겨져요.'):
  a.end===b.end?'마지막 계획 학기는 같아요.':'마지막 계획이 같은 학기 안에서 이동해요.'
 const date=t=>esc(calendarLabel(t))
 const changed=b.m.audit.issues.length
 const message=changed?'검증 확인 사항 '+changed+'건을 적용 전에 확인하세요.':'실제 휴학 신청과 복학 처리는 학교에서 진행하세요.'
 const groups=leaveGroups55(a.p,b.p)
 return `<section class="compare16 sim-summary leave-summary55" id="sim-summary" tabindex="-1" aria-labelledby="sim-summary-title">
  <div class="leave-head55"><h2 id="sim-summary-title">휴학 전후 한눈에 보기</h2><span>${esc(leave.type)} · ${leave.duration}학기</span></div>
  <div class="leave-dates55"><div><small>휴학 시작</small><b>${date(leave.start)}</b></div><div><small>복학 예정</small><b>${date(leave.start+leave.duration)}</b></div></div>
  <div class="leave-pairs55"><div><span>마지막 계획 학기</span><b>${date(a.end)} → ${date(b.end)}</b></div>
   <div><span>졸업 예상</span><b>${!a.valid&&!b.valid?'산정 보류':esc(a.estimate)+' → '+esc(b.estimate)}</b></div></div>
  <div class="stats16">${metrics}</div>
  <div class="explain16"><p>${timing} ${message}</p></div>
 </section>
 <div class="sim-full">
  <section class="compare16 leave-timeline55">${timeline16(a,b)}</section>
  ${leaveMoves55(groups,b.m.audit.issues)}
  <section class="compare16 leave-actions55">
   <details><summary>HSU HEXA 달성률 비교</summary>${overlap16(a,b)}</details>
   ${decision}
  </section>
 </div>`
}
function comparison16(p,q){
 const a=snapshot16(p),b=snapshot16(q)
 const diff=(n,u)=>n?(n>0?'+':'')+n+u:page==='simtrack'&&u==='학점'?'0학점':'변화 없음'
 const metric=(label,key,unit,read=x=>x.m[key])=>{
  const from=read(a),to=read(b)
  return '<div><small>'+label+'</small><strong>'+from+' → '+to+unit+'</strong><span>'+diff(to-from,unit)+'</span></div>'
 }
 const leave=page==='simleave'&&q.leaveScenario
 const metrics=metric(leave?'전공 인정':'계획상 전공 인정','earnedMajor','학점')+metric('전체 예상','expected','학점')+metric('검증 보류','held','학점')+metric('확인 사항',null,'건',x=>x.m.audit.issues.length)
 const decision=` <div class="sim-decision"><small>‘${esc(p.name)}’에만 적용해요. 이전 계획은 자동 백업되며 실제 학적과 이수 기록은 그대로예요.</small>
 <div class="row">${btn('취소','cancelsim')}${btn('현재 계획에 적용','savesim','primary')}</div></div>`
 if(leave)return leaveComparison55(a,b,leave,metrics,decision)
 const message='트랙 변경　'+p.tracks.join(' · ')+' → '+q.tracks.join(' · ')+'.'
 const help=b.m.audit.issues.length?'아래 검증 확인 사항에서 보류 사유를 먼저 확인하세요.':'트랙별 인정 학점과 과목 변경은 아래에서 확인하세요.'
 return `<section class="compare16 sim-summary" id="sim-summary" tabindex="-1" aria-labelledby="sim-summary-title"><h2 id="sim-summary-title">변경 전후 한눈에 보기</h2>
 <div class="stats16">${metrics}</div>
 <div class="explain16"><p>${esc(message)} <span class="sim-credit-change">이수 당시 편성 기준에 따라 전공 인정 학점이 달라질 수 있어요.</span> ${esc(help)}</p><div id="hx-transfer-preview" data-plan-major="${b.m.earnedMajor}" aria-live="polite"></div></div>
 </section>
 <div class="sim-full">
 <section class="compare16" aria-label="졸업요건 비교">
 ${overlap16(a,b)}
 ${decision}
 </section>
 ${simulationDetails16(p,q,a,b)}
 </div>`
}
function simulationDetails16(p,q,a,b){
 const issues=b.m.audit.issues
 const checks=issues.length?'<details><summary>검증 확인 사항 '+issues.length+'건</summary>'+table(['확인 사항'],issues.map(x=>[esc(x.text)]))+'</details>':''
 const term=a.end===b.end?calendarLabel(a.end)+' · 변동 없음':calendarLabel(a.end)+' → '+calendarLabel(b.end)
 const cards='<div id="track-course-changes">'+trackImpactCards16(p,q,null,{},[a.m.confirmed121,b.m.confirmed121])+'</div>'
 return `<section class="sim-track-results" aria-labelledby="sim-tracks-title">
  <h2 id="sim-tracks-title">트랙별 학점 및 과목 변경</h2>
  ${cards}
  <div class="card sim-track-checks"><p class="sim-last-term">마지막 계획 학기　${esc(term)}</p>${checks}</div>
 </section>`
}
workspaceViews.simtrack=workspaceViews.simleave=()=>simView(simResult?comparison16(plan(),simResult):'')
