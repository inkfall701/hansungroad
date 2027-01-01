import {browserProgress} from '../guide.mjs'
import {statusOf} from '../programs.mjs'
import {enrollmentKey13,visibleTerm13} from './eligibility.mjs'
import {readFileSync} from 'node:fs'
import {applyTrackSimulation22} from './track-sim.mjs'
import {admissions83} from '../admission.mjs'
import {weeklyBrowser29} from './weekly-model.mjs'
import {tasksBrowser128} from './tasks-model.mjs'
import {recommendationBrowser170} from './recommendation-engine.mjs'
import {activityNotificationsBrowser170} from './activity-notifications.mjs'
import {careerMatcher69} from './career-fit.mjs'
import {evidence89,degreeGaps89,planDegree89} from './degree-planner.mjs'
import {builderEngine87} from './builder-engine.mjs'
import {family69,courseMatcher69,pathInput69} from './career-model.mjs'
import trained from './career-trained.json' with {type:'json'}
const asset=name=>readFileSync(new URL(name,import.meta.url),'utf8')
function edit(s,from,to){
 if(!s.includes(from))throw Error('V1.3 UI integration needs review: '+from)
 return s.replace(from,()=>to)
}
// Delimit changes to the team's bundled frontend. Fail loudly on upstream layout changes.
function replaceBlock(s,start,end,replacement){
 const a=s.indexOf(start), b=end?s.indexOf(end,a+start.length):s.length
 if(a<0||b<=a)throw Error('Review v1.3 adapter: '+start)
 return s.slice(0,a)+replacement+s.slice(b)
}
// A single selector drives the current plan in the header and semester editor.
function planChoice100(){
 const current=plan().id
 const choices=state.plans.map(p=>{
  const goal=page==='outside'?planGoal120(p):''
  return `<option value="${esc(p.id)}"${p.id===current?' selected':''}>${esc(p.name)}${goal?' • '+esc(goal):''}${p.id===state.representative?' · 대표':''}</option>`
 }).join('')
 return `<label class="plan-choice100"><span>계획 선택</span><select id="planselect" aria-label="계획 선택" title="${esc(plan().name)}">${choices}<option value="">로드맵 보관함 열기</option></select></label>`
}
function planContextMeta163(p){
 if(page!=='outside')return '<small>'+esc(planSubtitle120(p))+'</small>'
 const tracks=(p.tracks||[]).filter(Boolean)
 const goals=[planGoal120(p),p.career68?.kind98==='split'?p.career68.goal2:''].filter(Boolean)
 const tags=[...new Set([
  ...(tracks.length?tracks:[tracksLabel119(p.tracks||[])]),
  ...goals.flatMap(goal=>String(goal).split(/\s*[·/,]\s*|(?:과|와)\s+|\s+(?:및|&)\s+/u))
 ].map(text=>text.trim()).filter(Boolean))]
 return '<div class="plan-tags163" role="list" aria-label="선택한 트랙과 희망 직무">'+tags.map(tag=>'<span role="listitem">'+esc(tag)+'</span>').join('')+'</div>'
}
export function apply12(path,s){
 switch(path){
 case 'src/core.js':
  const logo=asset('../home/logo.svg').trim().replace('<svg ','<svg class="hexa-logo130" aria-hidden="true" focusable="false" ')
  s=s.replaceAll("$('brandicon').innerHTML=icon('route')","$('brandicon').innerHTML=hexaBrand130")
  s=edit(s,'<h1>${a}</h1>','<h1>${hexaBrand130}<span class="hexa-title130">${a}</span></h1>')
  s='const hexaBrand130='+JSON.stringify(logo)+';\n'+s

  s=edit(s,"else if(id==='planselect'){state.active=e.target.value;save();render()}",
   "else if(id==='planselect'){const selected=e.target.value;if(!selected){e.target.value=state.active;navigate('saved');return}if(state.plans.some(a=>a.id===selected)&&state.active!==selected){if(typeof cancelCareer69==='function')cancelCareer69();state.active=selected;save();render();if(typeof $==='function')$('planselect')?.focus({preventScroll:true})}}")
  s=edit(s,'function valid32(x){','function valid32(x){prepareAdmission83(x?.profile);')
  // An empty track is expected during the first year. Only show the
  // missing-cohort warning when the actual year's rules are unavailable.
  s=edit(s,"if(state.setupDone&&!basisAvailable(p)&&!['home'", "if(state.setupDone&&!basisAvailable(p)&&!(state.profile.tracksPending||state.profile.admissionPolicy&&Number(state.profile.entry)===Number(dataset.ruleYear))&&!['home'")
  s=edit(s,"state.drafts[g[0]]=vals;updateSaveIndicator(persist());","state.drafts[g[0]]=vals;updateSaveIndicator(state.setupDone?persist():undefined);")
  s=edit(s,"function updateSaveIndicator(ok){const el=$('savestate');if(!el)return;",
   "function updateSaveIndicator(ok){const el=$('savestate');if(!el)return;if(typeof campusStore!=='undefined'&&campusStore.data.trial){el.textContent='체험 모드 · 저장 안 됨';return}if(!state.setupDone&&!storageDamage){el.textContent='등록 전';return}")
  // Existing records keep the semester in which they were added. Only additions
  // use today's placement rule, including ongoing cross-semester programs.
  s=edit(s,'x.term!==programTerm(PROGRAM_BY_ID[x.code])','!programRecordTerm61(PROGRAM_BY_ID[x.code],x.term)')
  s=edit(s,'programEligible(PROGRAM_BY_ID[x.code])','programEligible(PROGRAM_BY_ID[x.code],{track1:p.tracks[0],track2:p.tracks[1]})')
  s=edit(s,'term!==programTerm(PROGRAM_BY_ID[code])','!programRecordTerm61(PROGRAM_BY_ID[code],term)')
  s=edit(s,'function trackAllocation(p,m){','function trackAllocation(p,m){if(m.confirmed121)return recordedAllocation12(p,m);')
  // Keep every activity visible in the semester groups, including the fallback view.
  s=edit(s,"filter='전체',simResult=null","simResult=null")
  s=edit(s,"else if(id==='filter'){filter=e.target.value;render()}","")
  s=edit(s,"shown=arr.filter(x=>filter==='전체'||kind(catalog[x.code])===filter)","shown=arr")
  s=replaceBlock(s,'<select id="filter" aria-label="활동 유형">','</div></div><div class="roadlayout">','')
  // Field events already persist real drafts. Browsing alone must not enqueue a server write.
  s=edit(s,'function navigate(p){captureDraft();persistUi();',"function navigate(p){if(p==='all')p='road';captureDraft();if(p==='builder')workspaceViews.builder?.reset91?.();if(p==='history'||p==='track'){trackCourseFilter='taken';trackGroupFilter='all';}")
  s=edit(s,'simType=type;simResult=null;persistUi();','simType=type;simResult=null;')
  s=edit(s,'if(!target&&!state.drafts[g[0]])return;', 'if(!target&&(!state.drafts[g[0]]||JSON.stringify(vals)===JSON.stringify(state.drafts[g[0]])))return;')
  s=replaceBlock(s,'function historyModal(i){','function eventAction(a,b){',asset('history-picker.js')+'\n')
  s=edit(s,"case 'savehistory':{let code=$('hcode').value,", "case 'savehistory':{if(!$('hcode').value||$('hterm').disabled&&!$('hterm').value)return toast('과목과 학기를 선택하세요.');let code=$('hcode').value,")
  s=edit(s,"['settings','학생 정보 설정'],","")
  s=edit(s,"['goal','진로 목표 설정']","['goal','나의 진로 계획']")
  s=edit(s,"['future','졸업 후 계획'],","")
  s=edit(s,"p=({sim:'simtrack',","p=({future:'goal',sim:'simtrack',")
  s=replaceBlock(s,'const board=year===0?','`<div class="roadboard">',
   "const board=year===0?go('졸업 후 5년 계획 보기','goal'):")
  s=replaceBlock(s,"case 'postsave':","case 'simtype':",'')
  s=edit(s,"page==='future'&&$('post')?['post:'+plan().id,['post']]:null","null")
  s=replaceBlock(s,'function portfolio(){','function termPicker(t){','function portfolio(){return exportView()}\n')
  s=edit(s,'output[e.target.dataset.output]=e.target.checked;render()',
   "const key=e.target.dataset.output;output[key]=e.target.checked;render();document.querySelector('[data-output=\"'+key+'\"]')?.focus({preventScroll:true})")
  s=edit(s,"<p class=\"empty-sync\">학사 정보가 연결되면 여기에 표시돼요.</p>",
   "<p class=\"empty-sync\">입학 연도와 소속을 등록하면 로드맵을 시작할 수 있어요.</p>'+go('내 정보 등록','settings','primary')+'")
  s=replaceBlock(s,'function termPicker(t){','const views=',[asset('profile.js'),admissions83.toString(),asset('admission-form.js'),''].join('\n'))
  s=replaceBlock(s,"else if(['pyear','psemester','pexnum','pextra','pseason'].includes(id))","else if(id==='leavetype')",'')
  s=replaceBlock(s,"if(e.target.id!=='profileform')return;","});let dragged=null;",
   "if(e.target.id!=='profileform')return;e.preventDefault();saveProfile66()")
  s=replaceBlock(s,'const profileFields=',"page==='portfolio'?['portfolio'",
   "const profileFields=['pname','pentry','pcalyear','pcalsem','pcurrent','pcollege','punit','ptrack1','ptrack2',...conditionKeys91.map(k=>'pc91'+k)];\n"+
   "function draftGroup(){return page==='profileEdit'||page==='settings'&&!state.setupDone?['profile',profileFields]:")
  s=edit(s,"for(const [id,v] of Object.entries(vals)){const el=$(id);",
   "for(const [id,v] of Object.entries(g[0]==='profile'?profileDraft66(vals):vals)){if(!g[1].includes(id))continue;const el=$(id);")
  s=edit(s,"if(g[0]==='profile')refreshTerm();","")
  s=edit(s,"case 'reset':showModal","case 'cancelProfile66':if(state.drafts.profile){delete state.drafts.profile;persist()}navigate('settings');break;case 'reset':showModal")
  s=edit(s,"function addModal(t){showModal('과목·활동 추가',","function addModal(t){if(page==='road')return batchModal(t);const historyOnly=['activity','outside'].includes(page);showModal(historyOnly?'기존 활동을 계획에 추가':'과목·활동 추가',")
  // Share course displays while preserving the roadmap's own move, delete and result controls.
  s=edit(s,"const editable=s==='planned'&&x.term>=state.profile.current;showModal(c.name,",
   "const editable=s==='planned'&&x.term>=state.profile.current;const present=(body,actions)=>c.cr?openCourse58(x,{actions}):showModal(c.name,body+actions);present(c.cr?'':")
  s=edit(s,'</div>${editable?`<div class="field"><label>학기 이동','</div>`,`${editable?`<div class="field"><label>학기 이동')
  s=edit(s,"case 'detail':detail(d.id);","case 'historycourse58':openCourse58({code:d.code,term:Number(d.term)},{actions:''});break;case 'detail':detail(d.id);")
  s=edit(s,'<label>배치 학기</label><select id="addtarget">','<label for="addtarget">배치 학기</label><select id="addtarget">')
  s=edit(s,'<label>검색</label><input id="addsearch" placeholder="과목명 · 과목코드 · 활동명">', `<label for="addsearch">검색</label><input id="addsearch" placeholder="\${historyOnly?'활동명 · 활동 코드':'과목명 · 과목코드 · 활동명'}">`)
  s=edit(s,"$('addresults').innerHTML=C.filter(c=>!PROGRAM_BY_ID[c.id]","$('addresults').innerHTML=C.filter(c=>(!['activity','outside'].includes(page)||!c.cr)&&!PROGRAM_BY_ID[c.id]")
  s=edit(s,'const allowed=[...el.options].map',` // Short selection lists in dialogs share one calendar label, including seasonal terms.
 if(['addtarget','moveterm','hterm','actualleave','simterm'].includes(id)){
  el.dataset.numericPicker='1'
  const label=el.closest('.field')?.querySelector('label')
  if(label)label.htmlFor=id
  for(const option of el.options)option.textContent=calendarLabel(Number(option.value))
  if(id==='simterm')simTerm=el.value?Number(el.value):null
  if(id==='actualleave')actualLeaveTerm=el.value?Number(el.value):null
  if(!el.options.length){
   el.innerHTML='<option value="">선택 가능한 학기가 없습니다</option>'
   el.disabled=true
   const action={addtarget:'addchosen',moveterm:'move',hterm:'savehistory',actualleave:'actualleave',simterm:'runsim'}[id]
   for(const b of document.querySelectorAll('[data-action="'+action+'"]'))b.disabled=true
  }
  continue
 }
 const allowed=[...el.options].map`)
  s=edit(s,"['학업 관리','road',","['학업·로드맵','road',")
  s=edit(s,"['road','나의 진로로드맵'],['all','전체 로드맵']","['builder','진로로드맵 만들기'],['road','나의 진로로드맵'],['timetable','개인시간표']")
  const graduationLinks="['goal','나의 진로 계획'],['portfolio','나의 포트폴리오'],['export','로드맵 출력']"
  s=edit(s,"['missing','내게 맞는 과목 찾기']","['missing','내게 맞는 과목 찾기'],"+graduationLinks)
  s=edit(s,"['마이페이지','settings',["+graduationLinks+"]]","")
  // These screens remain addressable from their parent pages and old shortcuts.
  s=edit(s,",['simcompare','비교안 보관함']","")
  s=replaceBlock(s," ['학적 및 경로 관리','recover',"," ['로드맵 탐색','library',",'')
  const discovery="['recommend','맞춤 로드맵 추천'],['saved','로드맵 보관함']"
  s=edit(s,"['로드맵 탐색','library',["+discovery+"]],","")
  s=edit(s,"...GROUPS.flatMap(g=>g[2])];","...GROUPS.flatMap(g=>g[2]),['all','전체 로드맵'],"+discovery+",['settings','내 정보'],['profileEdit','학적 정보 정정'],['simcompare','저장한 계획 비교'],['leave','휴학·복학 기록'],['changes','학업 변경사항'],['recover','경로 재설계'],['versions','계획 복원']];")
  s=replaceBlock(s,'function simulation(){',"${simType==='track'?`<div class=\"field\">",
   "function simulation(){const p=plan();return `<div class=\"card\"><h2>${simType==='track'?'트랙 선택':'휴학 기간 선택'}</h2>")
  s=replaceBlock(s,"${btn('비교안 생성','runsim'",'function invalidateSim(){',
   "${btn('변경 결과 보기','runsim','primary')}</div>`}\n")
  // The return date belongs to the computed summary and timeline, not the input form.
  s=replaceBlock(s,'<p class="small muted" id="returnslot">',"`}${btn('변경 결과 보기'",'')
  s=replaceBlock(s,"if($('returnslot')){const valid=",'\n','}')
  s=edit(s,"if($('returnslot'))$('returnslot').textContent='복귀 예정 계획 슬롯: 선택 불가'",'')
  s=edit(s,'복무·복학 예정 기간 직접 입력','복무 기간을 학기 단위로 입력하세요')
  s=edit(s,"조건이 변경되었습니다. 비교안을 다시 생성하세요.","조건이 바뀌었어요. 변경 결과를 다시 확인하세요.")
  s=edit(s,"function createSim(){const p=plan(),b=clone(p);","function createSim(){const p=plan(),b=clone({...p,versions:[]});")
  // Previews are transient. Don't serialize a second roadmap or revive an old preview.
  s=edit(s,"actualLeaveDuration,simResult,recovery}=uiSaved","actualLeaveDuration,recovery}=uiSaved")
  s=s.replaceAll("actualLeaveDuration,simResult,recovery};","actualLeaveDuration,recovery};")
  s=edit(s,"simResult=b;persistUi();render()","simResult=b;render();$('sim-summary')?.focus({preventScroll:false})")
  s=replaceBlock(s,"case 'savesim':","case 'runrecover':","case 'savesim':applySimulation();break;case 'cancelsim':cancelSimulation();break;")
  s=replaceBlock(s,"case 'restore':{const v=p.versions","default:return false;}}","case 'restore':restorePlan(Number(d.index));return true;\n ")
  // The restore tab renders its own list. Other panels do not need to build the history.
  s=replaceBlock(s,'<div class="card section"><h2>계획 변경 이력</h2>','<div class="card section"><h2>변경 기록</h2>','')
  s=replaceBlock(s,"p.versions.unshift({reason:'통합 수정안","p.entries=clone(r.entries);","p.versions.unshift(planSnapshot(p,'통합 수정안 · '+events.length+'건 검토'));")
  s=applyTrackSimulation22(s)
  s=edit(s,'휴학 시작 실제 학기 (계획 연차 기준)','휴학 시작 학기')
  s=edit(s,"actual?'시연 취득 기준 충족':met?'계획상 충족 예상'","actual?'학점 기준 도달 · 세부 요건 확인':met?'계획 학점 도달 · 세부 요건 확인'")
  s=edit(s,'if(!x.ongoing&&c.season',`if(!x.ongoing&&c.cr)checkOffering109(p,x,why);if(!x.ongoing&&!record12(c.id)?.assignments&&c.season`)
  s=edit(s,'function metrics(p){','function originalMetrics121(p){')
  s=edit(s,'const entries=[...p.entries].sort','normalizeDone121(p,done);const entries=[...p.entries].sort')
  s=edit(s,'return {done,current,proposed,accepted,held,pending,issues};','normalizePlans121(done,accepted,held,issues);return {done,current,proposed,accepted,held,pending,issues};')
  return [browserProgress(),enrollmentKey13,visibleTerm13].join('\n')+'\n'+s+'\n'+asset('rules.js')+'\n'+asset('sync.js')+'\n'+asset('simulation.js')
 case 'src/analytics.js':
  s=edit(s,'검증 후 예상학점','계획 포함 예상 학점')
  // Both the overview table and the detailed track table share this cell.
  s=s.replaceAll('<td class="num">${fmtNum(r.expected)}','<td class="num"${Number.isFinite(r.expected)?creditHint110(model,r.id,true):\'\'}>${fmtNum(r.expected)}')
  s=edit(s,'p.tracks.every(t=>trackRules[t]&&Number.isFinite(trackRules[t].credits))',
   "!!p.tracks[0]&&p.tracks.filter(Boolean).every(t=>trackRules[t]&&Number.isFinite(trackRules[t].credits))&&(!!p.tracks[1]||!!rules12(p).program)")
  s=edit(s,'function basisNotice(model){','function basisNotice(model){if(state.profile.tracksPending&&!model.p.tracks.some(Boolean))return "";if(state.profile.admissionPolicy&&!model.basis)return "<p>해당 학번 또는 이수 유형의 졸업 심사 기준이 확인되기 전에는 판정을 보류해요.</p>";')
  s=edit(s,'const knownTarget=basis&&','const knownTarget=(basis||(state.profile.tracksPending&&Number(state.profile.entry)===Number(dataset.ruleYear)&&!id.startsWith("track")))&&')
  s=edit(s,"model.basis?demoRules.total:'—'","rows.find(r=>r.id==='total')?.target??'—'")
  s=edit(s,'const desc=r.required?`필수 ${r.doneRequired}/${r.required.length}개`:', 'const desc=r.track?majorText(r):')
  s=edit(s,'r.required?`<small>필수 ${r.doneRequired}/${r.required.length}개 완료 · 예상 ${r.expectedRequired}개</small>`','r.track?`<small>${majorText(r)}${r.major?" · 계획 포함 "+r.major.expected+"학점":""}</small>`')
  s=edit(s,'트랙 달성률은 인정학점·필수과목 완료율 중 낮은 값','트랙 달성률은 전공학점 기준 · 별도 심사는 졸업요건에서 확인')
  s=edit(s,"rows.some(r=>r.unknown)?'확인 필요':'요건 부족'","rows.some(r=>r.unknown||r.electiveReview)?'확인 필요':rows.some(r=>r.status==='부족')?'요건 부족':'학부 심사 확인'")
  s=edit(s,'${r.short>0?` · ${fmtNum(r.short)}${r.unit} 부족`', '${r.electiveReview?` · 일선 인정 시 ${fmtNum(r.expected+r.electiveReview.possible)}학점`:r.short>0?` · ${fmtNum(r.short)}${r.unit} 부족`')
  s=edit(s,"row[key]+=c.cr;","row[key]+=key==='earned'?(m.audit.done.get(code)?.credit??c.cr):c.cr;")
  s=edit(s,'Math.floor(n)','(n>=100?100:Math.min(99.9,Math.round(n*10)/10))')
  s=edit(s,"add('general','교양학점',earnedGen","add('general','교양학점',m.confirmed121?.general??earnedGen")

  s=s.replaceAll('rows.every(r=>r.actualRatio===100)',"rows.every(r=>r.status==='취득 충족')").replaceAll('rows.every(r=>r.projectedRatio===100)',"rows.every(r=>['취득 충족','계획상 충족'].includes(r.status))")
  return edit(s,'return {rows,basis,gap,retake,m,p};','return adjust12({rows,basis,gap,retake,m,p});').replace('학점·필수과목 중 낮은 값','학점 비율 표시 · 세부 기준은 판정에 별도 반영')
 case 'src/road-ui.js':
  s=replaceBlock(s,'<select id="planselect" aria-label="로드맵 선택">','${p.id===state.representative?', '${planChoice100()}')
  s=edit(s,'${roadUnit(c)}</span>${cardRequired(c,p)}','${roadUnit(c)}</span>${cardRequired(c,p)}${unconfirmedEntry109(m,e)?\'<small class="future109">개설 미확정</small>\':\'\'}')
  s=edit(s,"esc(p.tracks.join(' · '))} / ${esc(state.profile.goal)","esc(planSubtitle120(p))")
  s=edit(s,"data-action=\"${e.historyOnly?'nav:history':'detail'}\"",
   "data-action=\"${e.historyOnly?(c.cr?'historycourse58':'nav:history'):'detail'}\" data-code=\"${esc(e.code)}\" data-term=\"${e.term}\"")
  s=edit(s,'year,...p.entries.map(e=>yearOf(e.term))','year,...(p.external17||[]).map(e=>yearOf(e.term)),...p.entries.map(e=>yearOf(e.term))')
  s=edit(s,'year*2-1,year*2,...p.entries.map(e=>e.term)','year*2-1,year*2,...(p.external17||[]).map(e=>e.term),...p.entries.map(e=>e.term)')
  // The add dialog already includes regular, extra and seasonal terms.
  s=replaceBlock(s,'<select id="filter" aria-label="활동 유형">',"${btn('실행 취소','roadundo'",'')
  s=edit(s,",shown=arr.filter(e=>filter==='전체'||kind(catalog[e.code])===filter)","")
  s=edit(s,'const items=shown.filter(e=>roadGroup','const items=arr.filter(e=>roadGroup')
  s=edit(s,"btn('실행 취소','roadundo'","btn('되돌리기','roadundo'")
  s=edit(s,'학기를 이동했습니다. 실행 취소할 수 있습니다.','학기를 이동했습니다. 되돌릴 수 있어요.')
  s=edit(s,'＋ 과목·활동 추가','＋ 과목 추가')
  s=edit(s,'다른 변경이 있어 실행 취소할 수 없습니다.','다른 변경이 있어 되돌릴 수 없습니다.')
  s=edit(s,'직전 계획 편집을 취소했습니다.','직전 계획 변경을 되돌렸어요.')
  s=edit(s,'function editIssue(p,q,id){const before=audit(p),after=audit(q)', 'function editIssue(p,q,id,before=audit(p)){const after=audit(q)')
  s=edit(s,'function batchReason(c,p,t){','function batchReason(c,p,t,before){')
  s=edit(s,"if(audit(p).pending.some(h=>h.code===c.id))return '지난 이수 결과 확인 필요';const q=clone(p),id='__batch_probe__';q.entries.push({id,code:c.id,term:t});return editIssue(p,q,id);",
   "before??=audit(p);if(before.pending.some(h=>h.code===c.id))return '지난 이수 결과 확인 필요';const id='__batch_probe__',q={...p,entries:[...p.entries,{id,code:c.id,term:t}]};return editIssue(p,q,id,before);")
  s=edit(s,", batchScope='all', batchSelected=new Set()",'')
  s=replaceBlock(s,'function batchPool(p){','function batchDuplicate(','')
  s=replaceBlock(s,'function batchModal(t,','function road31Action(',asset('road-add.js')+'\n')
  s=edit(s,'closeModal=function(){const old=modalFocus31;', 'closeModal=function(){picker39=null;const old=modalFocus31;')
  return s
 case 'src/course-ui.js':
  s=edit(s,"let trackCourseFilter='all'","let trackCourseFilter='taken'")
  return replaceBlock(s,'function progressMark(s){',null,
   'const registrationData102='+JSON.stringify(JSON.parse(asset('registration-2026.json')))+'\n'+asset('registration.js')+'\n'+asset('history.js'))
 case 'src/workspace.js':
  // Install the views first. The hosted entry point renders after all overrides
  // and its account or demo controls have been registered.
  s=edit(s,'migrateStability();render();','migrateStability();')
  s=edit(s,'대표 계획과 복사본을 선택하고 관리합니다.','저장한 로드맵을 열거나 대표 계획을 선택하세요.')
  s=edit(s,"p.leaveScenario?'휴학 비교':'일반 계획'","p.leaveScenario?'휴학 비교':p.origin87==='ai'?'AI 추천':p.origin87==='manual'?'직접 설계':'일반 계획'")
  s=edit(s,"go('계획 선택','saved','sm')","planChoice100()")
  s=edit(s,"const currentLine=()=>",planChoice100.toString()+'\n'+planContextMeta163.toString()+'\n'+"const currentLine=()=>")
  s=edit(s,'<div class="context-strip"><div><b>${esc(plan().name)}</b>',"<div class=\"context-strip\"${page==='outside'?' id=\"outside-context17\"':''}><div><b class=\"plan-title163\">${esc(plan().name)}</b>")
  s=edit(s,"<small>${esc(plan().tracks.join(' · '))} · ${esc(plan().aim||state.profile.goal)}</small>","${planContextMeta163(plan())}")
  s=edit(s,'${esc(state.profile.track1)} · ${esc(state.profile.track2)}','${esc(tracksLabel119([state.profile.track1,state.profile.track2]))}')
  s=s.replaceAll("esc(p.tracks.join(' · '))","esc(tracksLabel119(p.tracks))")
  s=s.replace('입학 연도와 두 트랙을 설정하면','입학 연도와 소속을 등록하면')
  s='let records13=false;\n'+s
  s=replaceBlock(s,'function settingsView(){','const workspaceViews=',
   [asset('mypage.js'),asset('registrar-import.js'),asset('career-pages.js'),asset('career-fields.js'),asset('career-paths.js'),careerMatcher69.toString(),pathInput69.toString(),
    'const learned69='+JSON.stringify(trained.weights),asset('career-ai.js'),asset('career-market.js'),asset('career-practice.js'),asset('career-generate.js')].join('\n')+'\n')
  s=edit(s,'settings:settingsView,goal:goalView','settings:settingsView,profileEdit:settings,goal:goalView')
  s=edit(s,'future:futureView,','')
  s=replaceBlock(s,"case 'goalsave':","case 'recfilter':",'')
  s=edit(s,"document.addEventListener('input',e=>{if(e.target.id==='goaledit'){state.drafts.goal=e.target.value;persist();}});",'')
  s=s.replaceAll('학생 정보 설정','내 정보 등록').replace("go('내 정보 등록','settings')","go('내 정보','settings')")
  s=edit(s,"getPanel(recoveryPage(),'계획 변경 이력')","versionHistory65(plan())")
  s=replaceBlock(s,'function missingView(){','function simView(){',"function missingView(){return heading('내게 맞는 과목 찾기','')}\n")
  s=edit(s,"history:()=>historyView()","history:()=>records13?historyView():trackCourseView()")
  s=edit(s,'page===id||id==="track"','planMenuParent(page)===id||id==="track"')
  s=edit(s,'${page===id?\'aria-current="page"\'','${planMenuParent(page)===id?\'aria-current="page"\'')
  s=replaceBlock(s,'function simView(){','function leaveView(){',asset('simulation-view.js')+'\n')
  return edit(s,"case 'trackfilter':trackCourseFilter=d.value;","case 'trackfilter':trackCourseFilter=trackCourseFilter==='taken'?'all':'taken';")
 case 'src/career.js':
  s=edit(s,'if(!modal)render()','')
  return replaceBlock(s," for(const id of ['track','history','confirm'])"," for(const id of ['recommend','activity']",asset('tabs.js'))
 case 'src/program-ui.css':return s+'\n'+asset('program-plan.css')
 case 'src/program-ui.js':
  s=edit(s,"(['recommend','catalog','favorite'].includes(programTab)?","(programTab==='recommend'&&typeof ActivityCenter170!=='undefined'?ActivityCenter170.section():['recommend','catalog','favorite'].includes(programTab)?")
  s=edit(s,"basis=basisAvailable(p),pointRow=requirementModel(p,m).rows.find(r=>r.id==='points')","pointRow=requirementModel(p,m).rows.find(r=>r.id==='points'),basis=pointRow?.target>0")
  s=edit(s,"basis?demoRules.points:'—'","pointRow?.target??'—'")
  s=edit(s,'progress(m.points,demoRules.points)','progress(m.points,pointRow.target)')
  s=edit(s,'Math.max(0,demoRules.points-m.expectedPoints)','Math.max(0,pointRow.target-m.expectedPoints)')
  s=edit(s,')+`<section class="card program-summary">',')+currentLine()+`<section class="card program-summary">')
  s=edit(s,'<b>내 소속 ${esc(state.profile.track1)} · ${esc(state.profile.track2)}</b>','')
  s=edit(s,"btn('기존 활동 직접 추가','add','sm',`data-term=\"\${state.profile.current}\"`)","existingActivityButton39()")
  s=edit(s,"programTab=d.value;render()","if(status11==='closed')status11='any';programTab=d.value;render()")
  s=edit(s,'const programTerm=x=>calendarSlot(x.year,x.semester,x.season);','')
  s=replaceBlock(s,'const programStatus=', 'function programRank(', 'const programStatus='+statusOf.toString()+';\n'+asset('program-plan.js')+'\n')
  s=replaceBlock(s,'function statusProgramLabel(', 'const programOptions=', '')
  s=replaceBlock(s,'function programReason(x){','const programOptions=', '')
  s=replaceBlock(s,'function programThumb(', 'function programActivitiesRows(', '')
  s=replaceBlock(s,"if(a==='programdetail'&&x)","if(a==='programcancel')",
   "if(a==='programdetail'&&x){programDetail61(x);return true}if(a==='programadd'&&x){programAdd61(x);return true}")
  s=edit(s,'if(t!==programTerm(x)||t>state.profile.current','if(!programRecordTerm61(x,t)||t>state.profile.current')
  s=edit(s,'학교 공개 공고 · 신청 자격과 포인트 지급 조건은 각 공고 원문에서 확인하세요.','계획 추가는 로드맵에만 반영돼요. 실제 신청과 잔여 정원은 학교 포털에서 확인하세요.')
  s=edit(s,"real?(a.done.has(e.code)?c.pt:0):c.pt","real?(a.done.has(e.code)?c.pt??'—':0):c.pt??'—'")
  s=edit(s,"EXTERNAL_CATEGORIES.map(x=>[esc(x),'공식 포털에서 인정 조건 및 증빙 확인'])","EXTERNAL_CATEGORIES.map(x=>[esc(x),recognition13(x)])")
  s=edit(s,'href="https://hsportal.hansung.ac.kr/" target="_blank" rel="noopener noreferrer">공식 인정 안내','href="https://hsportal.hansung.ac.kr/ko/certificate/national" target="_blank" rel="noopener noreferrer">공식 인정 안내')
  return s+'\n'+asset('links.js')
 case 'src/decision.js':
  s=edit(s,'const goal32=p=>p.aim||state.profile.goal||""','const goal32=p=>planGoal120(p)')
  s=edit(s,'<div>비교안 편집 · \'+esc(plan().name)',"<div>'+(plan().scenarioKind||plan().leaveScenario?'비교안 편집':'로드맵 편집')+' · '+esc(plan().name)")
  // Keep stable option indexes for leave, career and credit scenarios.
  s=edit(s,"$('kind32').onchange=()=>{","if(state.profile.tracksPending)for(const i of [4,5]){const o=$('kind32').options[i];o.disabled=o.hidden=true} $('kind32').onchange=()=>{")
  s=edit(s,"if(i===4||i===5){if(!$('track32').value)","if(i===4||i===5){if(state.profile.tracksPending)return toast('아직 트랙 신청 전이에요.');if(!$('track32').value)")
  s=s.replaceAll("'진로 목표 설정','goal'","'나의 진로 계획','goal'")
  s=edit(s,'state.stars32??=[];state.recent32??=[]',asset('recent.js'))
  s=replaceBlock(s,'const quick32=ids=>','sidebarHTML=function(){','')
  s=replaceBlock(s,'<div class="quick32"><details>', '<div id="tree32">','')
  s=edit(s,'state.recent32=[id,...(state.recent32||[]).filter(k=>k!==id)].slice(0,3);',"rememberMenu42(id==='profileEdit'?'settings':id);")
  s=edit(s,"push('졸업 시기와 남은 학기 비교','simcompare')","push('휴학 시 졸업 시기 확인','simleave')")
  s=edit(s,"heading('비교안 보관함'","heading('저장한 계획 비교'")
  s=edit(s,"go('비교로 돌아가기','simcompare','sm')","go('로드맵 보관함','saved','sm')")
  s=edit(s,"m.m.audit.issues.length?' · 충돌 확인':m.rows.some(missing32)","!m.m.audit.issues.length&&m.rows.some(missing32)")
  s=edit(s,"'계획 후 남은 전필':basis?names32(left32(requirementModel(p)))","'계획 후 남은 전필':basis?remainingMajor(rows)")
  s=s.replaceAll('rows.every(r=>r.projectedRatio===100)',"rows.every(r=>['취득 충족','계획상 충족'].includes(r.status))").replaceAll("r.actualRatio===100?'충족 완료':r.projectedRatio===100?", "r.status==='취득 충족'?'충족 완료':r.status==='계획상 충족'?")
  s=replaceBlock(s,'function rank32(', 'const kinds32=', '')
  s=replaceBlock(s," if(k==='pick'||k==='category')"," if(k==='put')",'')
  s=edit(s,"const missing32=r=>","const missing32=r=>r.subMissing||")
  return s.replace(',fav=state.stars32.includes(page)','')
 case 'src/home.js':
  s=edit(s,"function roadmap(full){","workspaceViews.roadActivities17=roadActivities17\nfunction roadmap(full){")
  s=edit(s,"학점 제외</span>':''}</div></section>","학점 제외</span>':''}</div>${projectionNote109(m)}${estimateLine110(model)}</section>")
  s=edit(s,"if(page==='home'&&state.setupDone)render()","")
  s=edit(s,";if(!state.setupDone)render()",";")
  s=edit(s,"go('계획 선택','saved','sm')","planChoice100()")
  s=edit(s,"esc(p.tracks.join(' / '))","esc(state.profile.tracksPending&&!p.tracks.some(Boolean)?state.profile.admissionUnit+' · '+pendingLabel83():p.tracks.filter(Boolean).join(' / '))")
  s=edit(s,"if(!model.basis)a.push","if(!model.basis&&!state.profile.tracksPending)a.push")
  // The activity helpers live in the home view closure. Pass those exact
  // validators to the planner rather than duplicating source and expiry rules.
  s=edit(s,'function ranked17(p,records,feed=feed17(),now=Date.now()){',
   'careerFeed69={feed17,outsideRows17,key17,url17,limit17,jobTargets17,ranked17:(...args)=>ranked17(...args)}\nfunction ranked17(p,records,feed=feed17(),now=Date.now()){')
  s=edit(s,"let preview=false,section='now'",`let preview=false,section='chart'
tabViews42.home={
 read:()=>({section,preview}),
 restore:s=>{
  if(['chart','now','grad'].includes(s.section))section=s.section
  preview=s.preview===true
 }
}`)
  // The overview updates its own tabs without a full render.
  s=edit(s,"document.getElementById('hub-detail').innerHTML=lower(requirementModel())}",
   "document.getElementById('hub-detail').innerHTML=lower(requirementModel())}\n rememberView42()")
  s=edit(s,"[['now','이번 학기'],['chart','학기별 학점']","[['chart','학기별 학점'],['now','이번 학기']")
  s=edit(s,"ex.actualRatio+'%'", "Number(ex.actualRatio.toFixed(1))+'%'")
  s=edit(s,"k===(page==='all'?'road':page)","k===planMenuParent(page)")
  s=edit(s,"else if(!r.required?.length)note.textContent=","else if(r.track)note.textContent=majorText(r,projected);else if(!r.required?.length)note.textContent=")
  s=edit(s,'트랙은 학점과 필수과목 중 낮은 달성률을 표시해요.','전공학점 달성률과 전필 학점을 표시해요. 별도 심사는 졸업요건에서 확인하세요.')
  s=s.replaceAll("go('진로 목표 설정','goal'","go('나의 진로 계획','goal'")
  const builder=[';(()=>{','const family69='+family69.toString(),courseMatcher69.toString(),evidence89.toString(),degreeGaps89.toString(),planDegree89.toString(),builderEngine87.toString(),
   'const training87='+JSON.stringify(trained.examples),asset('builder-path.js'),asset('builder.js'),asset('roadmap-compare.js'),'})()'].join('\n')
  return (s+'\n;'+asset('page.js')+'\n;'+asset('plan-tabs.js')+'\n;'+asset('motion.js')+'\n;'+asset('responsive.js')+'\n'+builder+'\n;'+asset('semester-grid.js')+'\n;'+weeklyBrowser29()+'\n;'+tasksBrowser128()+'\n;'+asset('tasks.js')+'\n;'+asset('weekly-image.js')+'\n;'+recommendationBrowser170()+'\n;'+activityNotificationsBrowser170()+'\n;'+asset('activity-center.js')+'\n;'+asset('notification-center.js')+'\n;'+asset('weekly.js')+"\n;if(typeof campusStore==='undefined'&&typeof render==='function')render();").replaceAll("go('학생 정보 설정','settings')","go('내 정보 등록','settings')")
 case 'src/home.css':return s+'\n'+asset('style.css')+'\n'+asset('motion.css')+'\n'+asset('weekly.css')+'\n'+asset('road-add.css')+'\n'+asset('responsive.css')+'\n'+asset('mypage.css')+'\n'+asset('career-pages.css')+'\n'+asset('builder.css')+'\n'+asset('eligibility.css')+'\n'+asset('hexa.css')+'\n'+asset('tasks.css')+'\n'+asset('activity-center.css')+'\n'+asset('roadmap-compare.css')
 default:return s
 }
}

