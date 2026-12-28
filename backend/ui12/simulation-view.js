function simView(result=''){
 const p=plan(),track=page==='simtrack'
 if(track&&state.profile.tracksPending){
  const stage=state.profile.admissionPolicy?stage83():null
  const status=stage?.exempt?'일반 트랙 신청 대상이 아니에요':stage?.active?'단일전공으로 등록되어 있어요':'아직 트랙을 선택하기 전이에요'
  const choice=panel('트랙 선택','<p>'+status+'</p>'+go('진로로드맵 만들기','builder','sm'))
  const comparison=panel('변경 전후 비교',stage?admissionNote83(stage):'<div class="empty">소속 트랙이 확정되면 변경 전후를 비교할 수 있어요.</div>')
  return heading('트랙변경 시뮬레이션','소속 트랙이 확정되기 전에는 로드맵에서 관심 트랙을 미리 설계할 수 있어요.',go('로드맵으로 돌아가기','road'))+
   currentLine()+'<div class="sim-layout">'+choice+'<div id="simpreview" tabindex="-1">'+comparison+'</div></div>'
 }
 const title=heading(track?'트랙변경 시뮬레이션':'휴학 시뮬레이션','변경 결과를 확인하고 현재 로드맵에 바로 적용할 수 있어요.',go('로드맵으로 돌아가기','road'))
 if(!state.setupDone)return title+currentLine()
 if(track&&typeof gates91==='function'&&!gates91())return title+panel('학적 정보 확인','입학 연도와 소속을 확인하세요.'+go('내 정보','settings','sm'))
 const available=track?Object.keys(trackNames).length>=2:futureTerms(p).length>0
 if(!available)return title+currentLine()+panel('조건 선택','<p class="empty">'+(track?'변경 가능한 다른 트랙이 없어요.':'휴학을 계획할 수 있는 미래 학기가 없어요.')+'</p>')
 const empty=track?panel('변경 전후 비교','<div class="empty">변경할 트랙과 새 트랙을 선택하고 변경 결과를 확인하세요.</div>'):
  panel('휴학 전후 비교',leaveIntro55(p))
 return title+currentLine()+'<div class="sim-layout'+(track?'':' leave-layout55')+'">'+simulation()+'<div id="simpreview" tabindex="-1">'+(result||empty)+'</div></div>'+sourceNote()
}
function leaveIntro55(p){
 const current=state.profile.current,last=Math.max(current,...p.entries.map(x=>x.term))
 return `<div class="leave-intro55">
  <div class="leave-dates55"><div><small>현재 학기</small><b>${esc(calendarLabel(current))}</b></div>
  <div><small>마지막 계획 학기</small><b>${esc(calendarLabel(last))}</b></div></div>
  <h3>휴학하면 어떤 점이 달라질까요?</h3>
  <p>휴학 시작 학기와 기간을 선택한 뒤 <b>변경 결과 보기</b>를 누르세요.</p>
  <ul><li>복학 예정 학기와 졸업 타임라인</li><li>학기별로 이동하는 과목과 예상 학점</li></ul>
  <small>결과를 확인하는 동안 현재 로드맵은 유지돼요.</small>
 </div>`
}

// Earned rows come from the same de-duplicated ledger as the summary.
// Slot changes are visible on both cards, but never used to sum credits.
function trackChangeRows(report,p,q,termNames){
 const rows=[],seen=new Set()
 const label=(track,kind)=>[track,kind==='일선'?'일반선택':kind].filter(Boolean).join(' ')
 for(const d of report?.details||[]){
  seen.add(d.code)
  const fromIndex=p.tracks.indexOf(d.from),toIndex=q.tracks.indexOf(d.to)
  let kind
  if(d.status==='converted')kind='loss'
  else if(d.status==='promoted')kind='gain'
  else if(d.status==='review')kind='review'
  else if(d.status==='major'&&(d.from!==d.to||d.previous!==d.category||fromIndex>=0&&toIndex>=0&&fromIndex!==toIndex))kind='change'
  else continue
  const before=label(d.from,d.previous)||'기존 구분 확인 필요'
  const after=kind==='loss'?'일반선택':kind==='review'?'확인 필요':label(d.to,d.category)
  const when=trackTerm16(d,termNames)
  rows.push({kind,name:d.name,code:d.code,credits:d.credits,when,before,after,reason:d.reason,fromIndex,toIndex})
 }
 const next=new Map(q.entries.map(x=>[x.id,x]))
 for(const x of p.entries){
  const y=next.get(x.id),c=catalog[x.code]
  if(!c?.cr||!y||seen.has(x.code))continue
  // A shared planned course has no definite slot until assigned.
  const slot=plan=>{
   const matches=plan.tracks.filter(t=>c.tracks?.includes(t))
   return matches.length===1?plan.tracks.indexOf(matches[0]):-1
  }
  const fromIndex=slot(p),toIndex=slot(q)
  const before=classify(c,p),after=classify(c,q)
  if(before===after&&(fromIndex<0||toIndex<0||p.tracks[fromIndex]===q.tracks[toIndex]&&fromIndex===toIndex))continue
  seen.add(x.code)
  const s=status(x)
  const reason=s==='done'?'계획표의 구분 변화예요. 취득 당시의 전공 인정 결과와 다를 수 있어요.':
   statusLabel(s)+' 과목으로, 현재 취득 학점에는 포함되지 않아요.'
  rows.push({kind:'plan',name:c.name,code:x.code,credits:c.cr,when:calendarLabel(x.term),fromIndex,toIndex,
   before:label(p.tracks[fromIndex],before),after:label(q.tracks[toIndex],after),reason})
 }
 return rows
}

// Show the earned-credit goal from the same ledger as the two totals.
// The marker preserves the original position even when credits decrease.
function trackMeter16(a,b){
 const ratio=t=>t?.goal>0&&Number.isFinite(t.earned)?Math.min(100,Math.max(0,Math.round(1000*t.earned/t.goal)/10)):null
 const before=ratio(a),after=ratio(b)
 if(before==null||after==null)return ''
 return `<div class="track23-meter"><span>전공학점 충족률 · 목표 ${esc(b.goal)}학점</span>
  <b>${before}% → ${after}%</b>
  <div class="dual-progress" aria-hidden="true">
   <i class="confirmed" style="width:${after}%"></i>${before!==after?`<i class="sim-origin" style="left:${before}%"></i>`:''}
  </div></div>`
}

function trackTerm16(d,termNames){
 return d.year?d.year+'년 '+(termNames[d.term]||d.term):'수강 연도 미확인'
}

// Only the earned ledger knows which track actually received a shared course.
function retainedLedger16(rows,index,termNames){
 if(!rows.length)return ''
 const groups=[['전필','전공필수','required'],['전선','전공선택','elective'],['전기','전공기초','foundation']]
 const body=groups.map(([kind,label,tone])=>{
  const group=rows.filter(d=>d.category===kind).sort((a,b)=>a.name.localeCompare(b.name,'ko'))
  if(!group.length)return ''
  const credits=group.reduce((sum,d)=>sum+d.credits,0)
  const courses=group.map(d=>`<tr>
   <th scope="row"><b>${esc(d.name)}</b><small>${esc(d.code)} · ${esc(trackTerm16(d,termNames))}</small></th>
   <td>${esc(d.credits)}</td><td><span class="state13 done">인정 유지</span></td>
  </tr>`).join('')
  return `<tbody class="ct-major-${tone}">
   <tr><th scope="rowgroup" colspan="3"><div class="track-type-title">${label} (${kind})<span>${group.length}과목 · ${esc(credits)}학점</span></div></th></tr>
   ${courses}</tbody>`
 }).join('')
 return `<table class="sim-retained" aria-label="제${index+1}트랙 인정 유지 과목">
  <thead><tr><th scope="col">교과목</th><th scope="col">학점</th><th scope="col">인정 상태</th></tr></thead>
  ${body}</table>`
}

function trackPanel16(from,to,i,a,b,items,kept,termNames,provisional){
 const before=a?.earned??provisional?.[0]?.credit?.[i]
 const after=b?.earned??provisional?.[1]?.credit?.[i]
 const delta=Number.isFinite(before)&&Number.isFinite(after)?after-before:null
 const title=from===to?from+' · 유지':from+' → '+to
 const countLabel=[items.length?'변경 '+items.length+'과목':'',kept.length?'유지 '+kept.length+'과목':''].filter(Boolean).join(' · ')
 const empty=from===to?'인정이 유지되는 이수 과목이 없어요.':'과목 변경 없음'
 function stat(label,value,tone=''){
  return `<div class="${tone}"><small>${label}</small><strong>${value==null?'—':esc(value)+'<em>학점</em>'}</strong></div>`
 }
 const breakdown=b?[['전공기초','foundation'],['전공필수','req'],['남은 전공','gap']].map(([name,key])=>
  `<span>${name} <b>${esc(a[key])} → ${esc(b[key])}학점</b></span>`).join(''):''
 return `<section class="card track23-panel" data-slot="${i+1}">
  <div class="track23-heading"><span class="track-number track${i+1}">제${i+1}트랙</span><h2>${esc(title)}</h2>${countLabel?'<small>'+countLabel+'</small>':''}</div>
  <div class="track23-stats">${stat('변경 전',before)}${stat('변경 후',after)}${stat('증감',delta>0?'+'+delta:delta,delta>0?'sim-up':delta<0?'sim-down':delta===0?'sim-even':'')}</div>
  ${trackMeter16(a,b)}
  ${breakdown?'<div class="sim-credit-detail">'+breakdown+'</div>':''}
  ${trackLedger16(items,i)}${retainedLedger16(kept,i,termNames)}
  ${b&&!items.length&&!kept.length?'<p class="sim-no-changes">'+empty+'</p>':''}
 </section>`
}

function trackLedger16(items,index){
 if(!items.length)return ''
 const kinds=[
  ['loss','전공 미인정 예상'],['gain','전공 인정 추가'],['change','트랙·이수구분 변경'],
  ['review','확인 필요'],['plan','계획 과목 변경']
 ]
 const name=index<0?'트랙 배정 미확정':'제'+(index+1)+'트랙 변경 과목'
 const categories={전필:'major-required',전선:'major-elective',전기:'major-foundation',일반선택:'free'}
 function category(text){
  const kind=text.split(' ').at(-1)
  if(!Object.hasOwn(categories,kind))return esc(text)
  return esc(text.slice(0,-kind.length))+`<span class="sim-kind ct-${categories[kind]}">${kind}</span>`
 }
 function course(row){
  const moved=row.fromIndex>=0&&row.toIndex>=0&&row.fromIndex!==row.toIndex
  const direction=moved?(index===row.fromIndex?'제'+(row.toIndex+1)+'트랙으로 이동':'제'+(row.fromIndex+1)+'트랙에서 이동'):''
  return `<tr class="track-change-item">
   <th scope="row"><b>${esc(row.name)}</b><small>${esc(row.code)} · ${esc(row.when)}</small></th>
   <td class="sim-cr">${esc(row.credits)}<span>학점</span></td>
   <td class="sim-from">${category(row.before)}</td>
   <td class="sim-to">${category(row.after)}</td>
   <td class="sim-evidence">${direction?'<b>'+direction+'</b>':''}${esc(row.reason||'')}</td>
  </tr>`
 }
 const groups=kinds.map(([kind,title])=>{
  const group=items.filter(row=>row.kind===kind)
  if(!group.length)return ''
  return `<tbody class="tc-${kind}">
   <tr><th colspan="5" scope="rowgroup"><div class="track-type-title">${title}<span>${group.length}과목</span></div></th></tr>
   ${group.map(course).join('')}</tbody>`
 }).join('')
 return `<section class="sim-ledger" data-slot="${index+1}">
  ${index<0?'<h3>'+name+'</h3>':''}
  <table aria-label="${name}"><thead><tr><th scope="col">교과목</th><th scope="col">학점</th><th scope="col">변경 전</th><th scope="col">변경 후</th><th scope="col">변경 근거</th></tr></thead>${groups}</table>
 </section>`
}

function trackImpactCards16(p,q,report=null,termNames={},provisional=null){
 const rows=trackChangeRows(report,p,q,termNames)
 const panels=p.tracks.map((from,i)=>{
  const items=rows.filter(r=>r.fromIndex===i||r.toIndex===i)
  const to=q.tracks[i]
  const kept=from===to?(report?.details||[]).filter(d=>
   d.status==='major'&&d.from===from&&d.to===to&&d.previous===d.category
  ):[]
  return trackPanel16(from,to,i,report?.before[i],report?.after[i],items,kept,termNames,provisional)
 }).join('')
 const other=rows.filter(r=>r.fromIndex<0&&r.toIndex<0)
 const notes=[report?'이수 당시 기준으로 인정되는 전공학점을 비교해요.':provisional?.every(t=>t?.credit)?'로드맵 기준 임시 집계예요. 이수 당시 학사 기준 확인 후 갱신돼요.':'취득 학점은 학사 기준 조회 후 표시돼요.']
 const basis=[]
 if(q.tracks.includes('컴퓨터공학부'))basis.push('컴퓨터공학부는 학부 단위 비교예요. 실제 트랙 변경은 웹공학·빅데이터 등 세부 트랙으로 확인하세요.')
 if(q.tracks.includes('글로컬역사'))basis.push('글로컬역사는 모집이 중지된 기존 트랙이에요. 현행 트랙은 역사문화큐레이션이에요.')
 if(report?.converted)notes.push('일반선택으로 바뀌어도 총 취득학점은 그대로예요.')
 if(report?.pending||report?.unknown)notes.push('확인 중인 학점은 변경 후 인정 학점에서 제외했어요.')
 if(rows.some(r=>r.fromIndex>=0&&r.toIndex>=0&&r.fromIndex!==r.toIndex))notes.push('트랙을 옮긴 과목은 양쪽에 표시하고 한 번만 인정해요.')
 return `<p class="track-change-note">${notes.join(' ')}</p>
  ${basis.length?'<p class="sim-basis">'+basis.join(' ')+'</p>':''}
  <div class="track23-grid">${panels}</div>
  ${trackLedger16(other,-1)}`
}
