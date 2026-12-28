// School timestamps arrive in KST. The roadmap's semester is a planning
// destination only, never a change to the school's recognition semester.
function programDateTerm61(date){
 if(!date||!Number.isFinite(Date.parse(date)))return NaN
 const day=day11(Date.parse(date)),year=Number(day.slice(0,4)),md=day.slice(5)
 if(md<'03-01')return calendarSlot(year-1,2,true)
 if(year===2026){
  if(md<'06-23')return calendarSlot(year,1)
  if(md<'08-31')return calendarSlot(year,1,true)
  return calendarSlot(year,2,md>='12-21')
 }
 if(md<'09-01')return calendarSlot(year,1,md>='07-01')
 return calendarSlot(year,2,md>='12-01')
}
function programTerm(x){
 const first=programDateTerm61(x.first),last=programDateTerm61(x.last),current=state.profile.current
 return current>first&&current<=last?current:first
}
function programRecordTerm61(x,t){
 // Older versions used the month of the start date. Do not rewrite those records.
 return t===calendarSlot(x.year,x.semester,x.season)||
  (t>=programDateTerm61(x.first)&&t<=programDateTerm61(x.last))
}
function programPlan61(x,p=plan()){
 const term=programTerm(x),s=programStatus(x)
 const blocked=(label,reason,placed=term)=>({term:placed,label,reason,can:false})
 const done=state.history.find(h=>h.code===x.id&&h.status==='done')
 if(done)return blocked('참여 완료','이미 참여를 완료한 활동이에요.',done.term)
 const doing=state.history.find(h=>h.code===x.id&&h.status==='doing')
 if(doing)return blocked('참여 중','이미 참여 중인 활동이에요.',doing.term)
 const saved=p.entries.find(e=>e.code===x.id&&!['cancelled','failed'].includes(status(e)))
 if(saved)return blocked('추가 완료',calendarLabel(saved.term)+' 계획에 있어요.',saved.term)
 if(s==='closed')return blocked('모집 종료','신청 또는 운영 기간이 끝났어요.')
 if(s==='upcoming')return blocked('모집 전',x.start.slice(5,10).replace('-','.')+' '+x.start.slice(11,16)+'부터 신청할 수 있어요.')
 if(s!=='snapshot-open')return blocked('확인 필요','학교 공고에서 접수 상태를 확인해 주세요.')
 if(!programEligible(x,{track1:p.tracks[0],track2:p.tracks[1]}))return blocked('대상 아님','신청 대상 트랙이 달라요.')
 if(!ALL_TERMS.includes(term)||term<state.profile.current)return blocked('학기 확인','운영 기간이 계획 가능한 학기와 겹치지 않아요.')
 if(planBlocked(p,term))return blocked('휴학 학기','계획할 학기가 휴학 기간이에요.')
 if(state.history.some(h=>h.code===x.id&&h.term===term)||p.entries.some(e=>e.code===x.id&&e.term===term))
  return blocked('기록 있음','이 학기에 취소 또는 미참여 기록이 있어요.')
 return {term,label:'계획 추가',reason:'',can:true}
}
function programCanPlan(x,p=plan()){return programPlan61(x,p).can}
function programAdd61(x){
 const decision=programPlan61(x)
 if(!decision.can){toast(decision.reason);return}
 if(addCode(x.id,decision.term)){
  closeModal()
  programTab='planned'
  render()
  toast(calendarLabel(decision.term)+' 계획에 추가했어요. 학교 신청은 별도로 진행해 주세요.')
 }
}
function programButton61(x,d,modal=false){
 const disabled=d.can?'':'disabled aria-describedby="program-note-'+(modal?'detail-':'')+x.id+'"'
 return btn(modal&&d.can?'내 계획에 추가':d.label,'programadd',(modal?'':'sm ')+(d.can?'primary':'program-off61'),
  'data-id="'+x.id+'" '+disabled)
}
function programBadge61(x){
 const state=programStatus(x),deadline=deadline11(x)
 const label=state==='snapshot-open'?deadline==='오늘 마감'?deadline:'모집 중 · '+deadline:
  ({closed:'모집 종료',upcoming:'모집 예정',check:'접수 확인 필요'})[state]
 return '<span class="program-badge61 '+(deadline==='오늘 마감'?'today':state==='snapshot-open'?'open':'')+'">'+esc(label)+'</span>'
}
function programClock61(x){
 const s=programStatus(x)
 if(s==='upcoming')return '시작 '+x.start.slice(5,10).replace('-','.')+' '+x.start.slice(11,16)
 if(s!=='snapshot-open')return ''
 const end=Date.parse(x.end)<=Date.parse(x.last)?x.end:x.last
 return end.slice(5,10).replace('-','.')+' '+end.slice(11,16)+' 마감'
}
// Use the same selected plan for track eligibility, scoring and the reason on a card.
function planFit120(p){
 const targets=typeof careerFeed69!=='undefined'&&careerFeed69?.jobTargets17?.(p,true)||[]
 const fallback=targets.length?null:job35(p)
 const roles=name=>{
  if(fallback?.job[2].test(name))return [fallback.job[0]]
  const text=name.toLowerCase()
  return targets.map(t=>t.match(text)?t.label:t.field?.[2]?.test(name)?t.area:'').filter(Boolean)
 }
 const goal=typeof goal32==='function'?goal32(p):p.aim||''
 const second=p.career68?.kind98==='split'?p.career68.goal2:''
 return {roles,profile:{track1:p.tracks[0],track2:p.tracks[1],goal:[goal,second].filter(Boolean).join(' ')}}
}
function programFit120(x,fit,missing){
 const rank=programRank(x,fit.profile,missing)
 const roles=fit.roles([x.name,...x.tags].join(' ')),hit=roles.length>0
 const reason120=!programEligible(x,fit.profile)?'참여 대상 트랙이 다릅니다.':
  hit?roles.join(' · ')+' 관련 활동이에요.':
  rank.matches.length?rank.matches.join('·')+' 트랙 역량과 연계'+(rank.hits.length?' · 진로 목표 키워드 일치':''):
  rank.hits.length?'희망 진로('+rank.hits.join('·')+')와 연계':'공통 역량 및 비교과 포인트 보완'
 return {...rank,hit,reason120,score:rank.score+roles.length*80}
}
function programCard(x){
 const fav=favorites().includes(x.id),d=programPlan61(x)
 const pt=x.points==null?'포인트 미정':'+'+x.points+'pt'
 const note=d.can?'계획 학기 · '+calendarLabel(d.term):d.reason
 return `<article class="program-card" data-program="${x.id}"><div class="program-body program61">
  <div class="program-top61">${programBadge61(x)}<span>${esc(programClock61(x))}</span>
   <button class="fav-btn" data-action="programfav" data-id="${x.id}" aria-label="${esc(x.name)} 관심 ${fav?'해제':'등록'}" aria-pressed="${fav}">${fav?'★':'☆'}</button></div>
  <h3>${esc(x.name)}</h3>
  <div class="program-meta61"><span>${esc(x.category)}</span><b>${pt}</b></div>
  <p class="program-reason">${esc(x.reason120??programFit120(x,planFit120(plan()),0).reason120)}</p>
  <div id="program-note-${x.id}" class="program-note61${d.can?'':' blocked'}">${esc(note)}</div>
  <div class="program-buttons">${btn('상세 보기','programdetail','sm','data-id="'+x.id+'"')}${programButton61(x,d)}</div>
 </div></article>`
}
function programDetail61(x){
 const d=programPlan61(x)
 const field=(name,value)=>'<div class="listrow"><span>'+name+'</span><b>'+esc(value)+'</b></div>'
 const clock=v=>v.slice(0,16).replace('T',' ').replaceAll('-','.')
 const range=(from,to)=>clock(from)+' ~ '+clock(to)
 const assigned=d.can||programPlanned(x)||programDone(x)||d.label==='참여 중'
 const rollover=d.can&&d.term>programDateTerm61(x.first)
 showModal(x.name,`<div class="program-detail61">
  <div class="row">${programBadge61(x)}<span class="small muted">${esc(x.category)}</span></div>
  ${field('주관 부서',x.department)}${field('신청 기간',range(x.start,x.end))}${field('운영 기간',range(x.first,x.last))}
  ${field('참여 대상',x.target)}${field('비교과 포인트',x.points==null?'학교 공고에서 확인':x.points+'pt')}
  ${assigned?field('로드맵 학기',calendarLabel(d.term)):''}
  ${rollover?'<p class="program-reason">이전 학기에 시작해 현재 학기까지 이어지는 활동이에요. 현재 학기 계획에 추가돼요.</p>':''}
  ${d.can?'':'<p class="program-note61 blocked" id="program-note-detail-'+x.id+'">'+esc(d.reason)+'</p>'}
  <p class="small muted">계획에 추가해도 학교에 신청되거나 포인트가 적립되지는 않아요. 잔여 정원과 인정 조건은 학교 공고에서 확인하세요.</p>
  <div class="row">${x.url?'<a class="btn" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">학교 공고·신청 ↗</a>':''}${programButton61(x,d,true)}</div>
 </div>`)
}
