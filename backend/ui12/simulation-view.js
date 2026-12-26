function simView(result=''){
 const p=plan(),track=page==='simtrack'
 const title=heading(track?'트랙변경 시뮬레이션':'휴학 시뮬레이션','변경 결과를 확인하고 현재 로드맵에 바로 적용할 수 있어요.',go('로드맵으로 돌아가기','road'))
 if(!state.setupDone)return title+currentLine()
 const available=track?Object.keys(trackNames).length>=2:futureTerms(p).length>0
 if(!available)return title+currentLine()+panel('조건 선택','<p class="empty">'+(track?'변경 가능한 다른 트랙이 없어요.':'휴학을 계획할 수 있는 미래 학기가 없어요.')+'</p>')
 const empty=panel('변경 전후 비교','<div class="empty">'+(track?'변경할 트랙과 새 트랙':'휴학 시작 학기와 기간')+'을 선택하고 변경 결과를 확인하세요.</div>')
 return title+currentLine()+'<div class="sim-layout">'+simulation()+'<div id="simpreview" tabindex="-1">'+(result||empty)+'</div></div>'+sourceNote()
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
  const when=d.year?d.year+'년 '+(termNames[d.term]||d.term):'수강 연도 미확인'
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

function trackImpactCards16(p,q,report=null,termNames={}){
 const rows=trackChangeRows(report,p,q,termNames)
 const kinds=[
  ['loss','전공 미인정 예상'],['gain','전공 인정 추가'],['change','트랙·이수구분 변경'],
  ['review','확인 필요'],['plan','계획 과목 변경']
 ]
 function course(row,index){
  const moved=row.fromIndex>=0&&row.toIndex>=0&&row.fromIndex!==row.toIndex
  const direction=moved?(index===row.fromIndex?'제'+(row.toIndex+1)+'트랙으로 이동':'제'+(row.fromIndex+1)+'트랙에서 이동'):''
  return `<article class="track-change-item">
   <div><b>${esc(row.name)} · ${esc(row.credits)}학점</b><small>${esc(row.code)} · ${esc(row.when)}</small></div>
   <div>${direction?'<b>'+direction+'</b><br>':''}${esc(row.before)} → <strong>${esc(row.after)}</strong><small>${esc(row.reason||'')}</small></div>
  </article>`
 }
 function groups(items,index){
  return kinds.map(([kind,title])=>{
   const group=items.filter(row=>row.kind===kind)
   if(!group.length)return ''
   return `<section class="track-change-group tc-${kind}"><h3>${title}<span>${group.length}과목</span></h3>
    ${group.map(row=>course(row,index)).join('')}</section>`
  }).join('')
 }
 function stat(label,value){
  return `<div><small>${label}</small><strong>${value==null?'—':esc(value)+'<em>학점</em>'}</strong></div>`
 }
 const panels=p.tracks.map((from,i)=>{
  const to=q.tracks[i],a=report?.before[i],b=report?.after[i]
  const delta=report?b.earned-a.earned:null
  const title=from===to?from+' · 유지':from+' → '+to
  const items=rows.filter(r=>r.fromIndex===i||r.toIndex===i)
  const breakdown=report?[['전공기초','foundation'],['전공필수','req'],['남은 전공','gap']].map(([name,key])=>
   `<span>${name} <b>${esc(a[key])} → ${esc(b[key])}학점</b></span>`).join(''):''
  const empty=report?'변경된 과목이 없어요.':'취득 학점은 학사 기준 조회 후 표시돼요.'
  return `<section class="card track23-panel">
   <div class="track23-heading"><span class="track-number track${i+1}">제${i+1}트랙</span><h2>${esc(title)}</h2></div>
   <div class="track23-stats">${stat('변경 전',a?.earned)}${stat('변경 후',b?.earned)}${stat('증감',delta>0?'+'+delta:delta)}</div>
   ${breakdown?'<div class="sim-credit-detail">'+breakdown+'</div>':''}
   <div class="track-change-list">${items.length?groups(items,i):'<p class="track-change-note">'+empty+'</p>'}</div>
  </section>`
 }).join('')
 const other=rows.filter(r=>r.fromIndex<0&&r.toIndex<0)
 const notes=['이수 당시 기준으로 인정되는 전공학점을 비교해요.']
 if(report?.converted)notes.push('일반선택으로 바뀌어도 총 취득학점은 그대로예요.')
 if(report?.pending||report?.unknown)notes.push('확인 중인 학점은 변경 후 인정 학점에서 제외했어요.')
 if(rows.some(r=>r.fromIndex>=0&&r.toIndex>=0&&r.fromIndex!==r.toIndex))notes.push('트랙을 옮긴 과목은 양쪽에 표시하고 한 번만 인정해요.')
 return `<p class="track-change-note">${notes.join(' ')}</p><div class="track23-grid">${panels}</div>`+
  (other.length?`<section class="sim-unassigned"><h3>트랙 배정 미확정</h3><div class="track-change-list">${groups(other,-1)}</div></section>`:'')
}
