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
 const start=Math.floor(state.profile.current)
 const last=Math.max(Math.floor(a.end),Math.floor(b.end),...ALL_TERMS.filter(t=>Number.isInteger(t)&&(planBlocked(a.p,t)||planBlocked(b.p,t))).map(t=>t+1))
 if(last===start&&!a.valid&&!b.valid)return '<h3>졸업 타임라인</h3><p>현재 학기 이후에 배치된 과목이 없어요. 로드맵에 수강 계획을 추가하면 학기별로 비교할 수 있어요.</p>'
 const dates=Array.from({length:last-start+1},(_,i)=>start+i)
 function band(x,name){
  return '<tr><th scope="row">'+name+'</th>'+dates.map(t=>{
   const leave=planBlocked(x.p,t),end=t===Math.floor(x.end)
   const text=leave?'휴학':planBlocked(x.p,t-1)?'복학 예정':end&&x.end>t?'계절 포함':end&&x.valid?'요건 충족 예상':t===start?'현재':x.p.entries.some(e=>Math.floor(e.term)===t)?'계획':'—'
   return '<td class="'+(leave?'pause16':end&&x.end>start?'end16':'')+'">'+text+'</td>'
  }).join('')+'</tr>'
 }
 return `<h3>졸업 타임라인</h3><div class="line16" tabindex="0" role="region" aria-label="학기별 계획 비교"><table><thead><tr><th>계획</th>${dates.map(t=>'<th>'+year12(t)+'-'+(t%2?1:2)+'</th>').join('')}</tr></thead><tbody>${band(a,'현재')+band(b,'변경 후')}</tbody></table></div>
 <p>${!a.valid&&!b.valid?'졸업 예상 시기는 아직 계산할 수 없어요.':'졸업 예상　'+esc(a.estimate)+' → '+esc(b.estimate)}</p>`
}
function comparison16(p,q){
 const a=snapshot16(p),b=snapshot16(q)
 const diff=(n,u)=>n?(n>0?'+':'')+n+u:page==='simtrack'&&u==='학점'?'0학점':'변화 없음'
 const metric=(label,key,unit,read=x=>x.m[key])=>{
  const from=read(a),to=read(b)
  return '<div><small>'+label+'</small><strong>'+from+' → '+to+unit+'</strong><span>'+diff(to-from,unit)+'</span></div>'
 }
 const leave=page==='simleave'&&q.leaveScenario
 const message=leave?calendarLabel(leave.start)+'부터 '+leave.duration+'학기 휴학하면 '+calendarLabel(leave.start+leave.duration)+'에 복학할 예정이에요.':
  '트랙 변경　'+p.tracks.join(' · ')+' → '+q.tracks.join(' · ')+'.'
 const shift=Math.floor(b.end)-Math.floor(a.end)
 const delta=b.m.earnedMajor-a.m.earnedMajor
 const timing=delta?'전공으로 인정되는 학점이 '+Math.abs(delta)+'학점 '+(delta>0?'늘어요.':'줄어요.')+(a.m.earned===b.m.earned?' 총 취득학점은 그대로예요.':''):shift?'마지막 계획이 '+Math.abs(shift)+'학기 '+(shift>0?'뒤로 밀려요.':'앞당겨져요.'):a.end>state.profile.current?'마지막 계획 학기는 같아요.':''
 const help=b.m.audit.issues.length?'아래 검증 확인 사항에서 보류 사유를 먼저 확인하세요.':!leave?'트랙별 인정 학점과 과목 변경은 아래에서 확인하세요.':!b.valid?'졸업 시기를 보려면 남은 요건과 이수 기록을 확인하세요.':'졸업 예상은 계획에 따른 참고용이에요.'
 return `<section class="compare16 sim-summary" id="sim-summary" tabindex="-1" aria-labelledby="sim-summary-title"><h2 id="sim-summary-title">변경 전후 한눈에 보기</h2>
 <div class="stats16">${metric(leave?'전공 인정':'계획상 전공 인정','earnedMajor','학점')+metric('전체 예상','expected','학점')+metric('검증 보류','held','학점')+metric('확인 사항',null,'건',x=>x.m.audit.issues.length)}</div>
 <div class="explain16"><p>${esc(message)} ${leave?esc(timing):'<span class="sim-credit-change">이수 당시 편성 기준에 따라 전공 인정 학점이 달라질 수 있어요.</span>'} ${esc(help)}</p>${leave?'':'<div id="hx-transfer-preview" data-plan-major="'+b.m.earnedMajor+'" aria-live="polite"></div>'}</div>
 </section>
 <div class="sim-full">
 <section class="compare16" aria-label="졸업요건 비교">
 ${overlap16(a,b)}${leave?timeline16(a,b):''}
 <div class="sim-decision"><small>‘${esc(p.name)}’에만 적용해요. 이전 계획은 자동 백업되며 실제 학적과 이수 기록은 그대로예요.</small>
 <div class="row">${btn('취소','cancelsim')}${btn('현재 계획에 적용','savesim','primary')}</div></div>
 </section>
 ${simulationDetails16(p,q,a,b,leave)}
 </div>`
}

function simulationDetails16(p,q,a,b,leave){
 const issues=b.m.audit.issues
 const checks=issues.length?'<details><summary>검증 확인 사항 '+issues.length+'건</summary>'+table(['확인 사항'],issues.map(x=>[esc(x.text)]))+'</details>':''
 if(!leave){
  const term=a.end===b.end?calendarLabel(a.end)+' · 변동 없음':calendarLabel(a.end)+' → '+calendarLabel(b.end)
  const cards='<div id="track-course-changes">'+trackImpactCards16(p,q,null,{},[a.m.confirmed121,b.m.confirmed121])+'</div>'
  return `<section class="sim-track-results" aria-labelledby="sim-tracks-title">
   <h2 id="sim-tracks-title">트랙별 학점 및 과목 변경</h2>
   ${cards}
   <div class="card sim-track-checks"><p class="sim-last-term">마지막 계획 학기　${esc(term)}</p>${checks}</div>
  </section>`
 }
 const rows=[
  ['트랙',esc(p.tracks.join(' · ')),esc(q.tracks.join(' · '))],
  ['취득 인정 전공학점',a.m.earnedMajor,b.m.earnedMajor],
  ['검증 후 예상학점',a.m.expected,b.m.expected],
  ['보류 학점',a.m.held,b.m.held],
  ['확인 사항',a.m.audit.issues.length+'건',b.m.audit.issues.length+'건'],
  ['마지막 계획 학기',calendarLabel(a.end),calendarLabel(b.end)],
  ['복학 예정','해당 없음',calendarLabel(leave.start+leave.duration)+' · '+termName(studyAt(p,leave.start))]
 ]
 const comparison=table(['항목','현재 계획','변경 후'],rows)
  .replace('<table','<table class="track-credit-table" aria-label="학점과 학기 상세 비교"')
 const count=changes(p,q).length
 const movement='<div id="track-course-changes"><p class="track-change-note">이동 및 변경 항목 '+count+'개</p>'+diffHtml(p,q)+'</div>'
 return panel('학점과 학기 상세 비교',comparison)+panel('휴학으로 이동하는 과목',movement+checks)
}
workspaceViews.simtrack=workspaceViews.simleave=()=>simView(simResult?comparison16(plan(),simResult):'')
