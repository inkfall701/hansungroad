// Student-local decisions. Shared history is never copied into a scenario.
const base32={...workspaceViews},nav32=sidebarHTML,draw32=render,visit32=navigate
const B=(s,k,v='',primary=false)=>`<button type="button" class="btn sm ${primary?'primary':''}" data-dx="${k}" data-val="${esc(String(v))}">${esc(s)}</button>`
const root32=()=>state.plans.find(x=>x.id===state.representative)||state.plans[0]
const goal32=p=>p.aim||state.profile.goal||""
const names32=ids=>ids.map(k=>catalog[k]?.name||k).join(', ')||'없음'
const left32=m=>m.rows.flatMap(r=>(r.required||[]).filter(k=>!m.m.codes.includes(k)))
const missing32=r=>r.short>0||r.required&&r.expectedRequired<r.required.length
const opts32=a=>a.map(x=>`<option>${esc(String(x))}</option>`).join('')
let selected32=[],focus32='',filter32='전체'
state.stars32??=[];state.recent32??=[]
const quick32=ids=>ids.map(id=>NAV.find(x=>x[0]===id)).filter(Boolean).map(([id,l])=>`<button data-dx="shortcut" data-val="${id}">${l}</button>`).join('')
sidebarHTML=function(){
 const m=requirementModel(),fav=state.stars32.includes(page)
 return `<div class="quick32"><input type="search" id="lookup32" placeholder="메뉴 검색" aria-label="메뉴 검색"><div id="found32"></div><details><summary>즐겨찾기 ${state.stars32.length} · 최근</summary>${quick32(state.stars32)}<hr>${quick32(state.recent32)}</details>${B(fav?'★ 현재 메뉴 해제':'☆ 현재 메뉴 저장','star')}</div><div id="tree32">${nav32().replace('>졸업요건 종합분석<','>졸업요건 종합분석'+(m.m.audit.issues.length?' · 충돌 확인':m.rows.some(missing32)?' · 부족':'')+'<')}</div>`
}
document.addEventListener('input',e=>{if(e.target.id==='lookup32'){let q=e.target.value.trim();$('tree32').hidden=!!q;$('found32').innerHTML=q?quick32(NAV.filter(([id,l])=>(l+({simcompare:'휴학 트랙 시나리오 비교',missing:'졸업',activity:'비교과',confirm:'미확정'}[id]||'')).includes(q)).map(x=>x[0]))||'검색 결과 없음':''}})
navigate=function(id){if(NAV.some(x=>x[0]===id))state.recent32=[id,...(state.recent32||[]).filter(k=>k!==id)].slice(0,3);visit32(id)}
function tasks32(){
 const p=plan(),m=requirementModel(),s=state.profile,t=s.current,n=Math.ceil(studyAt(p,t)/2),back=state.eventLog.some(e=>e.type==='leave'&&!e.cancelled&&e.term<=t),type=planBlocked(p,t)?'휴학 중':back?'복학 점검':n+'학년'
 let a=[],push=(l,id)=>a.push([l,id])
 if(m.m.pending||m.gap)push('이수 결과와 자료 공백 확인','confirm')
 if(m.m.audit.issues.length)push('검증 보류 '+m.m.audit.issues.length+'건 검토','grad')
 if(pendingEvents(p).length)push('미반영 학업 변경사항 검토','recover')
 if(back||planBlocked(p,t)){push('휴학 기간과 복학 일정 확인','leave');push('복학 후 교육과정 비교','simcompare')}
 else if(n===1)push('트랙 탐색과 기초과목 선택','recommend')
 else if(n===2)push('전공필수와 이수현황 점검','track')
 else if(n===3)push('진로 목표와 프로젝트 점검','goal')
 else push('졸업 시기와 남은 학기 비교','simcompare')
 if(left32(m).length&&m.basis)push('남은 필수 · '+names32(left32(m).slice(0,2)),'missing')
 if(m.rows.some(missing32))push('부족한 졸업요건 해결','grad')
 push('비교과 활동 추천 · 취득 '+m.m.points+'pt','activity');push('학기별 계획 편집','road');push('진로 목표 설정','goal');if(!pendingEvents(p).length)push("미반영 학업 변경사항 · 없음","recover")
 const rows=a.map(([l,id])=>`<button class="action-row blue" data-action="nav:${id}"><span class="action-label"><b>${esc(l)}</b></span>›</button>`)
 return panel(type+' · 지금 할 일',rows.slice(0,5).join('')+(rows.length>5?'<details><summary>더 보기</summary>'+rows.slice(5).join('')+'</details>':''))
}
workspaceViews.home=()=>{let d=part(base32.home());d.querySelector('.next-panel').outerHTML=tasks32();return d.innerHTML}
function rank32(p,m,key){
 const terms=ALL_TERMS.filter(t=>Number.isInteger(t)&&t>=state.profile.current&&!planBlocked(p,t)),need=left32(m),words=goal32(p).split(/[ ·,]+/).filter(w=>w.length>1)
 let a=[]
 for(let c of C){
 let tracks=p.tracks.filter(t=>c.tracks.includes(t)),req=need.includes(c.id),hit=words.find(w=>(c.name+c.why+c.tracks.join('')).includes(w))
 if(!c.cr||c.tracks.length&&!tracks.length||m.m.codes.includes(c.id)||p.entries.some(x=>x.code===c.id)||m.m.audit.pending.some(x=>x.code===c.id))continue
 if(key==='general'&&!generalCourse(c)||key==='교필'&&c.base!=='교필'||key.startsWith('track')&&!tracks.includes(p.tracks[+key.at(-1)-1]))continue
 let fit=fit35(p,c);let tags=[...(req||c.base==='교필'||m.rows.some(r=>r.short&&tracks.includes(r.track))?['졸업요건']:[]),...tracks.map(t=>'제'+(p.tracks.indexOf(t)+1)+'트랙'),...(tracks.length>1?['연계']:[]),...(job35(p)?.job[2].test(c.name)?['진로']:[])]
 if(filter32!=='전체'&&!tags.includes(filter32))continue
 let t=terms.find(t=>!batchReason(c,p,t))
 if(!t)continue
 let q=clone(p);q.entries.push(item(c.id,t))
 let after=requirementModel(q),gain=after.rows.filter((r,i)=>r.short<m.rows[i].short||r.expectedRequired>m.rows[i].expectedRequired)
 if(key.startsWith('track')&&!gain.some(r=>r.id===key))continue
 let score=fit.bonus+100*Number(req)+25*gain.length+20*Number(!!hit)+10*tracks.length+15*Number(!!c.season)+8*Number(!!c.pre.length)-terms.indexOf(t)
 a.push({c,t,score,why:[fit.reason,req?'남은 전공필수':gain.map(r=>r.label).join(' · ')||c.why,hit?'진로 키워드 '+hit:'',tracks.length>1?'두 트랙 연계 · 학점은 한 번만 인정':''].filter(Boolean).join(' / ')})
 }
 return a.sort((a,b)=>b.score-a.score)
}
function solve32(){
 const p=plan(),m=requirementModel()
 if(!m.basis)return panel('요건 확인','입학 연도와 트랙에 맞는 졸업 기준 자료가 아직 없어요.')
 let rows=m.rows.map(r=>{let ids=(r.required||[]).filter(k=>!m.m.codes.includes(k)),urgency=ids.reduce((v,k)=>v+(catalog[k]?.season?3:1)+(catalog[k]?.pre.length||0),0)
 return {...r,priority:r.unknown?100:ids.length?50+urgency+state.profile.studyTerm:missing32(r)?10:0}}).sort((a,b)=>b.priority-a.priority)
 let top=rows.map(r=>B(r.label+' · '+(r.unknown?'확인 필요':r.actualRatio===100?'충족 완료':r.projectedRatio===100?'충족 예상':(r.short?r.short+r.unit+' 부족':'필수 미충족')),'pick',r.id,r.id===focus32)).join('')
 let body=''
 if(focus32==='points'){
 body=PROGRAMS.filter(x=>programCanPlan(x,p)).sort((a,b)=>programRank(b,state.profile,demoRules.points-m.m.points).score-programRank(a,state.profile,demoRules.points-m.m.points).score).map(x=>`<div class="dx"><div>${esc(x.name)} · ${x.points}pt<small>${x.source==='official'?'공식 공고 참고 · 현재 모집 확인 필요':'가상 프로그램'} · ${calendarLabel(programTerm(x))}</small></div>${B('참여 계획 추가','program',x.id)}</div>`).join('')||'추가 가능한 활동이 없습니다.'
 }else if(rows.find(r=>r.id===focus32)?.unknown)body=go('미확정 이력 확인','confirm')
 else if(focus32){
 let list=rank32(p,m,focus32)
 body='<div class="dx">'+['전체','졸업요건','제1트랙','제2트랙','연계','진로'].map(l=>B(l,'category',l,l===filter32)).join('')+'</div>'
 if(filter32==="진로")body+=matchRows35(p,m,list)
 const entries=list.map(({c,t,why})=>`<div class="dx"><div><b>${esc(c.name)}</b> · ${c.base} · ${c.cr}학점<small>${esc(c.tracks.join(' · ')||'공통')} / ${esc(why)}</small><small>${calendarLabel(t)} · 선수 ${c.pre.length?'계획 포함 충족':'없음'}</small></div>${B('로드맵 추가','put',c.id+'@'+t,true)}</div>`)
 body+=entries.slice(0,4).join('')||'지금 추가할 과목이 없어요. 이미 계획한 과목과 개설 학기를 확인해 보세요.'
 if(entries.length>4)body+='<details><summary>나머지 '+(entries.length-4)+'과목</summary>'+entries.slice(4).join('')+'</details>'
 }
 return panel('졸업요건별 추천',`<details><summary>어떻게 추천하나요?</summary>이미 들었거나 계획에 있는 과목은 빼고, 선수과목과 개설 학기, 수강 한도를 확인해요. 남은 필수과목을 우선하고 관심 직무, 선택 과목과의 연결, 비슷한 예시 로드맵을 함께 살펴봐요. 실제 선배 기록은 사용하지 않았어요.</details><div class="hint32">지금 계획대로 이수해도 부족한 항목을 눌러 보세요. 추천 과목이나 활동을 바로 추가할 수 있어요.<small class="rule32">시연용 계산이에요. 필수 교양과 기타 졸업요건은 학교 안내를 확인해 주세요.</small></div><div class="dx">${top}${B('교양필수 과목','pick','교필','교필'===focus32)}${B('전체 추천','pick','all','all'===focus32)}</div>${body}`,go('계획 비교','simcompare','sm'))
}
for(const id of ['grad','missing','recommend'])workspaceViews[id]=()=>{let d=part(base32[id]());d.querySelector('h1').closest('.heading')?.insertAdjacentHTML('afterend',solve32())||(!d.querySelector('[data-dx=pick]')&&d.insertAdjacentHTML('afterbegin',solve32()));return d.innerHTML}
const kinds32=['사용자 지정','군휴학','일반휴학','복학','제1트랙 변경','제2트랙 변경','진로 목표 변경','조기졸업','초과학기','계절학기 활용']
function report32(p){
 const {m,rows,basis}=requirementModel(p),terms=ALL_TERMS.filter(t=>t>=state.profile.current&&p.entries.some(e=>e.term===t)),end=terms.at(-1)||state.profile.current
 const valid=basis&&rows.every(r=>r.projectedRatio===100)&&!m.audit.issues.length
 const loads=terms.map(t=>calendarLabel(t)+' '+p.entries.filter(e=>e.term===t).reduce((s,e)=>s+catalog[e.code].cr,0)+'학점')
 return {'계획 트랙':p.tracks.join(' · '),'진로':goal32(p),'졸업 예상':valid?calendarLabel(end)+' 이후 (시연)':'산정 보류','마지막 배치':calendarLabel(end),'남은 정규학기¹':ALL_TERMS.filter(t=>Number.isInteger(t)&&t>state.profile.current&&t<=end&&!planBlocked(p,t)).length,'휴학':ALL_TERMS.filter(t=>Number.isInteger(t)&&planBlocked(p,t)).map(calendarLabel).join(', ')||'없음','취득 확정':m.earned,'유효 예상':m.expected,'전체 추가 학점':rows[0].short??'확인 필요',...Object.fromEntries(rows.slice(1).map((r,i)=>[['제1트랙','제2트랙','교양','비교과'][i],percentText(r.actualRatio)+' → '+percentText(r.projectedRatio)+' ('+r.expected+r.unit+')'])),'계획 후 남은 전필':basis?names32(left32(requirementModel(p))):'기준 없음','학기별 배치':loads.join(' / '),'검증 경고':m.audit.issues.length,'미확정 / 보류':m.pending+'건 / '+m.held+'학점'}
}
function compare32(){
 const r=root32(),ps=[r,...state.plans.filter(x=>x!==r)],show=ps.filter(x=>x===r||!selected32.length||selected32.includes(x.id)),reports=show.map(report32)
 return panel('학업계획 비교',`<div class="hint32">비교하고 싶은 계획을 체크해 보세요. 아무것도 고르지 않으면 모든 계획을 보여드려요.</div>`+ps.map((p,i)=>`<div class="dx">${i?'<input type="checkbox" aria-label="비교 선택" data-select32="'+p.id+'" '+(selected32.includes(p.id)?'checked':'')+'>':'대표'}<div><b>${esc(p.name)}</b>${p===plan()?' · 작업 중':''}</div>${B('편집','edit',p.id)}${B('복제','new',p.id)}${B('이름','rename',p.id)}${i?B('적용 검토','preview',p.id,true)+B('삭제','remove',p.id):''}</div>`).join('')+'<div class="compare32">'+table(['항목',...show.map(p=>esc(p.name))],Object.keys(reports[0]).map(k=>[k,...reports.map((s,i)=>`<span class="${s[k]!==reports[0][k]?'changed32':''}">${esc(String(s[k]))}</span>${String(s[k]).includes('→')&&s[k].split('→ ')[1]?.includes('%')?'<progress max="100" value="'+parseInt(s[k].split('→ ')[1])+'"></progress>':''}`)]))+'</div><p class="hint32">¹ 다음 학기부터 마지막 계획 학기까지 세었어요. 화살표는 현재와 예상 충족률을 보여줘요. 학기별 학점에는 보류된 과목도 포함돼요.</p>',B('새 시나리오','new',r.id,true)+(state.back32?B('이전 계획 복원','preview','backup'):''))
}
workspaceViews.simcompare=()=>heading('비교안 보관함','여러 계획을 비교해 보고 마음에 드는 안을 대표 계획에 반영하세요.',go('기존 시뮬레이션','simtrack'))+compare32()+sourceNote()
function create32(p){
 showModal('새 시나리오',`<div class="dx"><label>계획 이름<input id="name32" maxlength="48" placeholder="유형으로 자동 지정"></label><label>유형<select id="kind32">${opts32(kinds32)}</select></label></div><div id="extra32"></div><p class="hint32">새 계획을 저장한 뒤 로드맵에서 과목을 옮겨 보세요. 이수 기록과 학생 정보는 그대로 남아요.</p>${B('비교안 저장','make',p.id,true)}`)
 $('kind32').onchange=()=>{let i=$('kind32').selectedIndex;$('extra32').innerHTML='<div class="dx">'+(i===1||i===2||i===3?`<label>${i===3?'복학':'시작'} 학기<select id="term32">${ALL_TERMS.filter(t=>Number.isInteger(t)&&t>state.profile.current).map(t=>'<option value="'+t+'">'+calendarLabel(t)+'</option>').join('')}</select></label>${i===3?'':'<label>기간 (학기)<select id="dur32">'+opts32(i===1?[3,4,2,1,5,6]:[1,2])+'</select></label>'}`:i===4||i===5?'<label>변경 트랙<select id="track32">'+opts32(Object.keys(trackRules).filter(t=>!p.tracks.includes(t)))+'</select></label>':i===6?'<label>진로 및 관심 분야<input id="aim32" maxlength="70"></label>':i>=7?'<small>개설 및 선수조건에 맞는 미래 과목을 자동 재배치합니다. 가능한 이동이 없으면 원래 배치를 유지합니다.</small>':'')+'</div>'}
}
function make32(p){
 let q=clone(p),i=$('kind32').selectedIndex,t=Number($('term32')?.value),d=Number($('dur32')?.value)
 q.id=uid();q.name=$('name32').value.trim()||kinds32[i]+' '+state.plans.length;q.scenarioKind=kinds32[i];q.public=false
 const future=q.entries.filter(e=>e.term>state.profile.current&&status(e)==='planned'&&!PROGRAM_BY_ID[e.code])
 if(i===1||i===2){
 if(!t||t+d>CALENDAR_MAX||Array.from({length:d},(_,j)=>t+j).some(k=>!futureTerms(q).includes(k)||planBlocked(q,k+.5))||future.some(e=>e.term>=t&&e.term+d>CALENDAR_MAX))return toast('휴학 중복, 이력 또는 달력 범위를 확인하세요.')
 q.leave.push(...ALL_TERMS.filter(k=>k>=t&&k<t+d));for(let e of future)if(e.term>=t)e.term+=d;reorder(q)
 }
 if(i===3){if(!t||actualBlocked(t))return toast('실제 휴학 기록을 먼저 확인하세요.');q.leave=q.leave.filter(k=>k<t);delete q.leaveScenario}
 if(i===4||i===5){if(!$('track32').value)return toast('대체 트랙 자료 없음');q.tracks[i-4]=$('track32').value}
 if(i===6){q.aim=$('aim32').value.trim();if(!q.aim)return toast('진로를 입력하세요.')}
 if(i>=7)for(let e of future.sort((a,b)=>a.term-b.term)){
 let old=e.term
 for(let k of ALL_TERMS.filter(k=>k>state.profile.current&&!planBlocked(q,k)&&(i===8?k>old&&Number.isInteger(k)&&studyAt(q,k)>8:k<old&&(i===9?!Number.isInteger(k):Number.isInteger(k))))){
 let test=clone(q);test.entries.find(x=>x.id===e.id).term=k
 if(!editIssue(q,test,e.id)){e.term=k;break}
 }
 }
 state.plans.push(q);selected32=[];closeModal();save('비교할 계획을 저장했어요.');navigate('simcompare')
}
function preview32(p,v){
 let r=root32(),a=report32(r),b=report32(p),diff=[]
 for(let x of r.entries){let y=p.entries.find(e=>e.id===x.id&&e.code===x.code);if(!y||x.term!==y.term)diff.push([y?'이동':'삭제',esc(catalog[x.code].name),calendarLabel(x.term),y?calendarLabel(y.term):'—'])}
 for(let y of p.entries)if(!r.entries.some(x=>x.id===y.id&&x.code===y.code))diff.push(['추가',esc(catalog[y.code].name),'—',calendarLabel(y.term)])
 showModal('대표 계획 변경 검토',table(['구분','과목·활동','현재','변경'],diff,'과목 변경 없음')+table(['항목','현재','변경'],Object.keys(a).filter(k=>a[k]!==b[k]||['유효 예상','졸업 예상'].includes(k)).map(k=>[k,esc(String(a[k])),esc(String(b[k]))]))+audit(p).issues.map(x=>'<p>'+esc(x.text)+'</p>').join('')+'<p>이전 대표 계획은 한 단계 보관합니다. 실제 학적과 이수 기록은 유지됩니다.</p>'+B('승인하고 적용','apply',v,true))
}
document.addEventListener('change',e=>{if(e.target.dataset.select32){selected32=Array.from(document.querySelectorAll('[data-select32]:checked'),x=>x.dataset.select32);render()}})
document.addEventListener('click',e=>{
 let el=e.target.closest('[data-dx]');if(!el)return
 let {dx:k,val:v}=el.dataset,p=v==='backup'?state.back32:state.plans.find(x=>x.id===v)
 if(k==="shortcut")return navigate(v)
 if(k==='star'){state.stars32=state.stars32.includes(page)?state.stars32.filter(x=>x!==page):[page,...state.stars32];persist();$('nav').innerHTML=sidebarHTML();return}
 if(k==='pick'||k==='category'){if(k==='pick'){filter32='전체';focus32=v}else filter32=v;let section=el.closest('section');section.outerHTML=solve32();document.querySelector('[data-dx="'+k+'"][data-val="'+v+'"]')?.focus();return}
 if(k==='put'){let [code,t]=v.split('@'),reason=batchReason(catalog[code],plan(),+t);if(reason)return toast(reason);return addCode(code,+t)}
 if(k==='program')return addCode(v,programTerm(PROGRAM_BY_ID[v]))
 if(!p)return
 if(k==='new')return create32(p)
 if(k==='make')return make32(p)
 if(k==='preview')return preview32(p,v)
 if(k==='edit'){state.active=v;roadUndo=null;return navigate('road')}
 if(k==='rename'){let s=prompt('계획 이름',p.name)?.trim();if(!s)return;p.name=s.slice(0,48)}
 if(k==='remove'){if(p===root32()||!confirm('이 비교안을 삭제할까요?'))return;state.plans=state.plans.filter(x=>x!==p);if(state.active===v)state.active=root32().id;selected32=[]}
 if(k==='apply'){
 if(storageDamage)return toast('저장할 수 없어 적용을 중단했습니다.')
 let r=root32(),protectedRows=x=>x.entries.filter(y=>y.term<state.profile.current||status(y)!=='planned').map(roadKey).sort()
 if(JSON.stringify(protectedRows(r))!==JSON.stringify(protectedRows(p)))return toast('이수 이력이 달라 적용을 중단했습니다.')
 let backupState=clone(state);state.back32=clone(r);Object.assign(r,clone(p),{id:r.id,name:r.name,public:r.public,scenarioKind:null,aim:p.aim||'',leaveScenario:p.leaveScenario||null});state.active=r.id;if(!persist()){state=backupState;return}roadUndo=null;closeModal()
 }
 save('변경사항 저장');render()
})
render=function(){state.stars32??=[];state.recent32??=[];draw32();if(page==='road'&&plan()!==root32())$('main').insertAdjacentHTML('afterbegin','<div class="dx"><div>비교안 편집 · '+esc(plan().name)+' · '+esc(goal32(plan()))+'</div>'+go('비교로 돌아가기','simcompare','sm')+'</div>')}
if(storageDamage)$('savestate').textContent='저장 자료 확인 필요 · 읽기 전용'

document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action="representid"],[data-action="represent"]')
 if(!el)return
 const id=el.dataset.id||plan().id,q=state.plans.find(p=>p.id===id)
 if(q?.scenarioKind&&q!==root32()){e.stopImmediatePropagation();preview32(q,id)}
},true)
