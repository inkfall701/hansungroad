import {showcase} from '../showcase.mjs'
import {evidence89,degreeGaps89} from '../ui12/degree-planner.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {createPortal} from '../portal.mjs'
import {checkAdmission83} from '../admission.mjs'
import {validState} from '../spaces.mjs'
import {builderEngine87} from '../ui12/builder-engine.mjs'

test('학업 관리에서 새 계획을 직접 만들고 AI 추천을 편집해도 원본과 이력은 보존된다',async t=>{
 process.env.DATABASE_URL='postgresql://localhost:5432/hsu_draft_test'
 const app=await createPortal()
 await app.listen(0,'127.0.0.1')
 t.after(()=>app.close())
 const url=await app.getUrl()
 const html=await (await fetch(url+'/demo?view=builder')).text()
 const textContent=html.match(/id="campusData">([^<]+)<\/script>/)[1]
 const quiet=()=>{},fields={menubtn:{addEventListener:quiet},campusData:{textContent,remove:quiet}}
 const element=()=>({setAttribute:quiet,append:quiet,addEventListener:quiet})
 const ctx={document:{readyState:'loading',createElement:element,addEventListener:quiet,getElementById:id=>fields[id]||null,
  querySelector:()=>null,querySelectorAll:()=>[],documentElement:{dataset:{},style:{},classList:{toggle:quiet}},body:{append:quiet,classList:{toggle:quiet}}},
  window:{matchMedia:()=>({addEventListener:quiet}),addEventListener:quiet},matchMedia:()=>({matches:true,addEventListener:quiet}),location:{protocol:'file:',search:'?view=builder'},
  MutationObserver:class{observe(){}},
  localStorage:{getItem:()=>null},sessionStorage:{getItem:()=>null},URLSearchParams,Intl,structuredClone,console,
  setInterval:quiet,AbortController,setTimeout:f=>{f()},clearTimeout:quiet,queueMicrotask:quiet,requestAnimationFrame:f=>f()}
 const run=source=>runInNewContext(source,ctx)
 for(const [,src] of html.matchAll(/<script src="([^"]+\.js)"/g)){
  if(src.includes('demo.js')||src.includes('academic-ui.js'))break
  let js=await (await fetch(new URL(src,url))).text()
  if(src.endsWith('workspace.js'))js=js.replace('migrateStability();','migrateStability();render=()=>{};')
  if(src.endsWith('home.js')){
   const outside=js.slice(js.indexOf('const outsideRows17='),js.indexOf('let more17='))
   run('(()=>{'+outside+'})()')
   const start=js.indexOf(';(()=>{\nconst family69=')
   assert.ok(start>0)
   js=js.slice(start,js.indexOf('// Weekly schedule stays',start))
    .replace('workspaceViews.builder=render87','globalThis.editor=()=>view;globalThis.actions={filterLiberal118,liberalDetail118,showPreview116,board87,select87,activateTerm113,filterTracks111,shortChange105,draftPreview105,savedImpact104,remainingNeeds104,select91,results87,availableCourses99,opportunities87,html87,selectStrategy93,undoPreview93,editDraft91,edited91,routes91,guidance89,pathAction89,trackList89,careers89,generate87,store87,add87,remove87};workspaceViews.builder=render87')
  }
  runInNewContext(js,ctx,{filename:src})
  if(src.endsWith('home.js'))break
 }
 const state=run('state')
 state.profile.conditions={shift:'주간',CTE0001:'B0 이상'}
 const snapshot=JSON.stringify(state)
 run("campusStore.data.externalFeed={rows:[]}")
 const picker=run("page='builder'; workspaceViews.builder()")
 assert.match(picker,/기존 로드맵 수정/)
 assert.match(picker,/새 로드맵 만들기/)
 const target=ctx.actions.select91('edit',state.active)
 assert.equal(target.s.name,state.plans[0].name)
 assert.equal(target.s.goal,state.plans[0].aim)
 const legacyMarkup=ctx.actions.html87(target)
 assert.equal(target.step,3)
 assert.match(legacyMarkup,/학기별 설계/)
 const careerCard=(markup,labels,roles=labels.length)=>{
  const block=markup.match(/<div class="focus89 [^]*?(?=<\/section>)/)?.[0]
  assert.ok(block)
  assert.match(block,/<b>나의 진로 설정<\/b>\s*<button [^>]*data-make="changePath">수정<\/button>/)
  assert.doesNotMatch(block,/트랙별 희망 직무|과목·졸업 기준/)
  assert.equal(block.match(/class="career-row101"/g).length,labels.length)
  assert.equal(block.match(/class="career-row101"><h3>[^]*?<\/h3><dl class="role104">/g).length,labels.length)
  assert.doesNotMatch(block,/tracks117/)
  assert.equal(block.match(/<dt>관심 분야<\/dt>/g)?.length,roles)
  assert.equal(block.match(/<dt>희망 직무<\/dt>/g)?.length,roles)
  assert.deepEqual([...block.matchAll(/<span>([^<]+)<\/span><b class="track102">([^<]+)<\/b>/g)].map(m=>m.slice(1)),labels)
  return block
 }
 careerCard(legacyMarkup,Array.from(target.s.tracks,(name,i)=>[(i+1)+'트랙',name]))
 assert.match(legacyMarkup,/수정사항 저장/)
 assert.doesNotMatch(legacyMarkup,/어떤 분야에 관심이 있나요/)
 assert.ok(legacyMarkup.includes(state.plans[0].name))
 assert.ok(legacyMarkup.includes(state.plans[0].aim))
 assert.ok(target.rows.some(row=>state.plans[0].entries.some(e=>e.id===row.id&&e.term===row.term)))
 assert.equal(JSON.stringify(state),snapshot)
 const markup=ctx.actions.html87(ctx.actions.select91('new'))
 assert.match(markup,/같은 분야/)
 assert.match(markup,/다른 분야/)
 assert.doesNotMatch(markup,/직접 만들기|AI 추천으로 만들기|id="goal87"/)
 assert.ok(run("NAV.some(([id])=>id==='builder')"))
 const v=ctx.editor(),actions=ctx.actions
 fields.maker87={isConnected:true,querySelector:()=>({}),setAttribute:quiet,removeAttribute:quiet}
 fields.note87={scrollIntoView:quiet}
 const go=(action,val)=>actions.pathAction89(v,action,val)
 go('begin')
 assert.equal(v.step,-1)
 go('pathMode','same')
 assert.equal(v.step,0)
 assert.equal(Object.keys(actions.careers89).length,15)
 const guide=(name,unit,conditions={},entry=2026)=>actions.guidance89(name,{
  entry,admissionUnit:unit,tracksPending:true,current:1,studyTerm:1,
  conditions:{shift:'주간',CTE0002:'B0 이상',...conditions}
 })
 assert.doesNotMatch(guide('웹공학','IT공과대학',{},2022).note,/B0/)
 const web=guide('웹공학','IT공과대학')
 assert.equal(web.label,'1·2트랙 모두 선택 가능')
 assert.match(web.note,/웹프로그래밍기초 B0 이상/)
 assert.equal(guide('웹공학','크리에이티브인문학부').label,'2트랙 선택 가능')
 const shift=guide('게임그래픽디자인','ICT디자인학부')
 assert.equal(shift.label,'2트랙 선택 가능')
 assert.match(shift.note,/야간/)
 assert.match(guide('융합보안학과','IT공과대학',{selected:'융합보안학과'}).note,/별도 선발/)
 const aiTrack=guide('AI응용학과','상상력인재학부')
 assert.equal(aiTrack.label,'1트랙 선택 가능')
 assert.match(aiTrack.note,/제2트랙은 별도 선발/)
 assert.equal(guide('AI응용학과','상상력인재학부',{selected:'AI응용학과'}).label,'1·2트랙 모두 선택 가능')
 const fixed=guide('AI응용학과','AI응용학과')
 assert.equal(fixed.label,'소속 전공')
 assert.match(fixed.note,/같은 전공 선택/)
 assert.doesNotMatch(fixed.note,/별도 선발/)
 assert.doesNotMatch(guide('빅데이터','IT공과대학').note,/단일전공/)
 assert.match(guide('글로벌비즈니스','글로벌K비즈니스학과').label,/탐색용/)
 assert.equal(guide('기업경영','IT공과대학').note,'')
 const titles=Object.values(actions.careers89).flat().map(row=>row[0])
 assert.equal(new Set(titles).size,120)
 for(const [area,jobs] of Object.entries(actions.careers89)){
  assert.equal(jobs.length,8)
  for(const [goal] of jobs){
   const tracks=actions.trackList89({goal,area})
   assert.equal(tracks.length,3,goal)
   assert.equal(new Set(tracks.map(r=>r.name)).size,3)
   assert.ok(tracks.every(r=>actions.routes91().list.includes(r.name)))
  }
 }
 go('field','data')
 assert.match(fields.maker87.outerHTML,/데이터 분석가/)
 assert.match(fields.maker87.outerHTML,/자연어 처리 엔지니어/)
 assert.match(fields.maker87.outerHTML,/추천 시스템 개발자/)
 assert.notDeepEqual(actions.trackList89({area:'data',goal:'컴퓨터 비전 엔지니어'}).map(t=>t.name),
  actions.trackList89({area:'data',goal:'비즈니스 인텔리전스 분석가'}).map(t=>t.name))
 assert.doesNotMatch(fields.maker87.outerHTML,/공공기관 행정직|AI 추천으로 만들기/)
 go('role','백엔드 개발자')
 assert.equal(v.step,1)
 go('role','데이터 분석가')
 assert.match(fields.maker87.outerHTML,/빅데이터/)
 const tracksMarkup=fields.maker87.outerHTML
 assert.doesNotMatch(tracksMarkup,/트랙 검토/)
 assert.equal((tracksMarkup.match(/class="lookup111"/g)||[]).length,2)
 assert.match(tracksMarkup,/aria-label="1트랙 전공·트랙 검색"/)
 assert.match(tracksMarkup,/aria-label="2트랙 전공·트랙 검색"/)
 const slots=tracksMarkup.split('<div class="more91"').slice(1)
 assert.equal(slots.length,2)
 for(const section of slots){
  const expanded=section.split('</section>')[0]
  const count=Number(expanded.match(/data-count111[^>]*>(\d+)개 남음/)?.[1])
  const names=[...expanded.matchAll(/<div data-track111="([^"]+)">/g)].map(m=>m[1])
  assert.ok(count>6)
  assert.equal(names.length,count)
  assert.match(expanded,/data-options111 [^>]*hidden>/)
  assert.ok(expanded.indexOf('data-more111')>expanded.lastIndexOf('data-track111'))
  assert.doesNotMatch(expanded,/data-turn111|pager111|data-range111/)
  const rows=names.map(track111=>({dataset:{track111}}))
  const input={value:''},empty={},counter={},options={},more={},fold={}
  const parts={input,'[data-empty111]':empty,'[data-count111]':counter,'[data-options111]':options,'[data-more111]':more,'[data-fold111]':fold}
  const box={dataset:{},querySelectorAll:()=>rows,querySelector:s=>parts[s]}
  const visible=()=>rows.filter(x=>!x.hidden).map(x=>x.dataset.track111)
  for(let limit=3;limit<count+3;limit+=3){
   actions.filterTracks111(box,limit)
   assert.deepEqual(visible(),names.slice(0,limit))
   assert.equal(more.hidden,limit>=count)
   assert.equal(box.dataset.limit111,String(limit))
   assert.equal(counter.textContent,Math.max(0,count-limit)+'개 남음')
   assert.ok(!fold.hidden&&!options.hidden)
  }
  input.value='없는트랙검색'
  actions.filterTracks111(box)
  assert.ok(rows.every(x=>x.hidden)&&!empty.hidden&&more.hidden)
  input.value=names.at(-1)
  actions.filterTracks111(box)
  assert.ok(visible().includes(names.at(-1))&&empty.hidden)
  input.value=''
  actions.filterTracks111(box)
  assert.equal(counter.textContent,(count-3)+'개 남음')
  assert.deepEqual(visible(),names.slice(0,3))
  actions.filterTracks111(box,0)
  assert.ok(options.hidden&&fold.hidden&&!more.hidden)
  assert.deepEqual(visible(),[])
  assert.match(expanded,/class="tracks89"[^]*class="choice89"[^]*class="words89"[^]*관련 과목 · [^]*class="arrow89"/)
 }
 assert.match(tracksMarkup,/aria-label="사이버보안 선택 제한"[^]*?disabled[^]*?모집 중지/)
 go('pick1','사이버보안')
 assert.equal(v.path.tracks[0],'웹공학')
 const big=tracksMarkup.match(/<button[^>]*data-value="빅데이터"[^>]*>[\s\S]*?<\/button>/)?.[0]
 assert.ok(big)
 assert.match(big,/1·2트랙 모두 선택 가능/)
 assert.doesNotMatch(big,/B0|신규 선택/)
 const tip=big.match(/aria-describedby="([^"]+)"/)?.[1]
 assert.ok(tip&&tracksMarkup.includes('id="'+tip+'" role="tooltip">신규 선택 시 컴퓨터프로그래밍 B0 이상'))
 assert.match(tracksMarkup,/data-value="기업경영"[^>]*>[^]*?2트랙 선택 가능/)
 assert.equal(v.step,2)
 assert.deepEqual([...v.path.tracks],['웹공학','기업경영'])
 go('pick1','기업경영')
 assert.equal(v.path.tracks[0],'웹공학')
 assert.doesNotMatch(tracksMarkup,/class="impact103"/)
 go('pick1','빅데이터')
 assert.match(fields.maker87.outerHTML,/이수 과목 학점 인정 변화/)
 assert.match(fields.maker87.outerHTML,/data-make="impactCourse"/)
 go('begin')
 assert.equal(v.step,3)
 assert.deepEqual([...v.impact.prior],['웹공학','기업경영'])
 assert.equal(v.impact.rows.CTE0002.after,'일선')
 assert.match(fields.maker87.outerHTML,/class="was103">전기 → 일선</)
 assert.doesNotMatch(fields.maker87.outerHTML,/일반선택 전환 · 기존|<h2>이수 과목 학점 인정 변화/)
 assert.equal(actions.shortChange105({before:'전필',after:'전선'}),'전필 → 전선')
 assert.equal(actions.shortChange105({before:'전기',after:'전기',start:0,end:1}),'1트랙 → 2트랙')
 assert.equal(actions.shortChange105({before:'전기',after:'전기',start:0,end:0,from:'웹공학',to:'빅데이터'}),'웹공학 → 빅데이터')
 assert.equal(actions.shortChange105({before:'전선',review:true}),'전선 → 확인 필요')
 assert.equal(actions.shortChange105({before:'확인 필요',review:true}),'인정 확인 필요')
 const verifyPreview=(html,changed)=>{
  assert.equal(html.split('<h2>졸업요건 미리보기</h2>').length,2)
  assert.match(html,/예상 졸업 시기[^]*예상 총학점[^]*비교과 포인트[^]*세부 졸업심사 확인/)
  assert.match(html,/class="totals113"[^]*?data-estimate110=/)
  const [summary,drawer]=html.split('<dialog class="drawer116"')
  assert.ok(drawer)
  assert.doesNotMatch(summary,/class="(remaining104|detail89|review105|needs113|notice113)"/)
  assert.match(summary,/aria-haspopup="dialog" aria-controls="auditDrawer116"/)
  assert.match(drawer,/data-body116="review" hidden[^]*실제 졸업/)
  assert.doesNotMatch(drawer,/현재 평점|예상 총학점|비교과 [0-9]+P 부족|class="deltas104"/)
  if(drawer.includes('class="remaining104"'))assert.match(summary,/data-panel116="needs"[^]*남은 교과 요건/)
  if(drawer.includes('class="warning108"'))assert.match(summary,/data-panel116="notice"[^]*트랙 신청 조건 확인/)
  assert.equal(html.includes('트랙 변경에 따른 학점 인정 변화'),changed)
  if(changed)assert.match(html,/비교과 포인트[^]*트랙 변경에 따른 학점 인정 변화[^]*남은 교과 요건[^]*세부 졸업심사 확인/)
 }
 verifyPreview(fields.maker87.outerHTML,true)
 const preview116=actions.draftPreview105(v)
 assert.match(preview116,/data-body116="impact" hidden[^]*data-make="impactCourse"[^]*전기 → 일선/)
 assert.doesNotMatch(preview116,/일반선택 전환|<details class="impact103|<details class="needs113"/)
 assert.equal(preview116.match(/현재 평점/g)?.length,1)
 const panels116=['impact','needs','review'].map(key=>({dataset:{body116:key},getAttribute:()=>key}))
 const switches116=panels116.map(el=>({dataset:{switch116:el.dataset.body116},setAttribute(k,x){this[k]=x}}))
 const title116={},scroll116={scrollTop:36}
 const drawer116={dataset:{},querySelectorAll:s=>s.includes('body116')?panels116:switches116,
  querySelector:s=>s==='h3'?title116:scroll116,showModal(){assert.ok(!this.open);this.open=true}}
 for(const key of ['impact','needs','review']){
  scroll116.scrollTop=91
  actions.showPreview116(drawer116,key)
  assert.ok(drawer116.open)
  assert.deepEqual(panels116.filter(p=>!p.hidden).map(p=>p.dataset.body116),[key])
  assert.deepEqual(switches116.filter(b=>b['aria-pressed']==='true').map(b=>b.dataset.switch116),[key])
  assert.equal(title116.textContent,key)
  assert.equal(scroll116.scrollTop,0)
 }
 const compared=actions.editDraft91({...state.plans[0],tracks:['빅데이터','기업경영'],roadmap98:true})
 assert.deepEqual([...compared.impact.before],[...v.impact.before])
 // The saved view must use the selected plan even if a different builder draft exists.
 const normal={...state.plans[0],tracks:['웹공학','기업경영']}
 const design={...normal,id:'design',tracks:['웹공학','UX/UI디자인'],roadmap98:true}
 const legacyPlan={...normal,id:'legacyPlan',tracks:['빅데이터','기업경영'],roadmap98:undefined}
 assert.equal(actions.savedImpact104(normal),'')
 const savedPanel=actions.savedImpact104(design)
 assert.doesNotMatch(savedPanel,/졸업요건 미리보기|예상 총학점|세부 졸업심사 확인|남은 교과 요건/)
 assert.match(savedPanel,/인정 변경 7과목/)
 assert.match(savedPanel,/2트랙 <b class="drop103">-21학점/)
 assert.match(savedPanel,/일반선택 <b class="gain103">\+21학점/)
 assert.match(savedPanel,/과목별 변경 내역 7개/)
 assert.match(savedPanel,/data-make="impactCourse"/)
 assert.doesNotMatch(savedPanel,/<details[^>]* open/)
 ctx.document.querySelector=selector=>selector==='.saved-wrap104'?{querySelector:()=>({open:true}),dataset:{plan104:'design'}}:null
 assert.equal(actions.savedImpact104(design).match(/<details[^>]* open/g).length,1)
 const oldPlan=actions.savedImpact104(legacyPlan)
 assert.doesNotMatch(oldPlan,/<details[^>]* open|UX\/UI디자인/)
 assert.match(oldPlan,/빅데이터/)
 assert.match(oldPlan,/CTE0002/)
 assert.equal(actions.savedImpact104(normal),'')
 ctx.document.querySelector=()=>null
 assert.equal(legacyPlan.roadmap98,undefined)
 const model=run('requirementModel')(v.engine.blank).m
 const historical=run('transcriptCourse13')(run('catalog').CTE0002,model)
 const detail=run('courseDetails55')({...historical,progress:{key:'done',term:1}},v.engine.blank,model,'웹공학')
 assert.match(detail,/내 정보 기준[^]*1트랙 웹공학 · 전기/)
 assert.match(detail,/내 계획 인정 구분[^]*일반선택/)
 assert.equal(JSON.stringify(state),snapshot)
 assert.match(fields.maker87.outerHTML,/직접 만들기/)
 assert.match(fields.maker87.outerHTML,/AI 추천으로 만들기/)
 assert.deepEqual([...v.engine.blank.tracks],['빅데이터','기업경영'])
 const sameCard=careerCard(fields.maker87.outerHTML,[['1트랙','빅데이터'],['2트랙','기업경영']])
 assert.equal(sameCard.match(/<dd>데이터 분석가<\/dd>/g).length,2)
 const sameEdit=actions.editDraft91(v.engine.planOf([],v.s))
 assert.equal(careerCard(actions.html87(sameEdit),[['1트랙','빅데이터'],['2트랙','기업경영']]).match(/<dd>데이터 분석가<\/dd>/g).length,2)
 assert.doesNotMatch(fields.maker87.outerHTML,/관심 전공·트랙/)
 const allChoices=v.engine.available.flatMap(t=>v.engine.choices(t,[],v.s,false))
 assert.ok(allChoices.some(x=>x.track==='빅데이터'))
 assert.ok(!allChoices.some(x=>x.track==='웹공학'))
 const data=await v.engine.recommend([],v.s,async()=>{})
 assert.ok(data.some(x=>x.track==='빅데이터'))
 assert.ok(data.every(x=>!x.track||v.path.tracks.includes(x.track)))
 const forecast=v.engine.inspect(data,v.s).stats
 assert.equal(forecast.graduation[0].track,'빅데이터')
 assert.equal(forecast.roadmapChange.earned,v.impact.earned)
 assert.deepEqual(forecast.roadmapChange.rows,v.impact.rows)
 assert.ok(forecast.total>v.impact.earned)
 go('changePath')
 go('pathMode','same')
 go('field','data')
 go('role','AI 엔지니어')
 assert.equal(v.path.tracks[0],'빅데이터')
 go('pick1','빅데이터')
 go('begin')
 const ai=await v.engine.recommend([],v.s,async()=>{})
 assert.deepEqual([...v.engine.planOf(ai,v.s).tracks],['빅데이터','기업경영'])
 assert.notDeepEqual(data.map(x=>x.code).sort(),ai.map(x=>x.code).sort())
 go('changePath')
 go('pathMode','same')
 go('field','backend')
 go('back')
 assert.equal(v.step,0)
 go('field','backend')
 go('role','백엔드 개발자')
 go('pick1','웹공학')
 go('begin')
 assert.ok(v.list.length)
 const termKeys110=(html,key)=>[...html.matchAll(new RegExp('data-'+key+'110="([.0-9]+)"','g'))].map(m=>Number(m[1]))
 const grid110=fields.maker87.outerHTML
 assert.match(grid110,/class="top87"[^]*?로드맵 이름[^]*?졸업요건 미리보기[^]*?과목과 활동 찾기[^]*?학기별 설계/)
 assert.match(grid110,/학기별 보기[^]*한 학기 보기[^]*계절학기 펼치기/)
 const columns=termKeys110(grid110,'options')
 assert.deepEqual(columns,termKeys110(grid110,'design'))
 assert.ok(columns.length>1&&columns.length<=4&&columns.every(Number.isInteger))
 // Saved summer/winter entries must survive a collapsed first visit and manual expansion.
 const seasonalTerm=v.engine.available.find(t=>t%1)
 assert.ok(seasonalTerm)
 const seasonalPlan={...state.plans[0],external17:[{id:'summer117',name:'계절학기 활동',term:seasonalTerm}]}
 const editingSeason=actions.editDraft91(seasonalPlan)
 const seasonalRows=JSON.stringify(editingSeason.rows)
 const closed=actions.html87(editingSeason)
 assert.match(closed,/계절학기 \d+건 펼치기/)
 assert.ok(termKeys110(closed,'options').every(Number.isInteger))
 assert.deepEqual(termKeys110(closed,'design'),termKeys110(closed,'options'))
 assert.match(closed,/다른 학기에 담은 과목·활동[^]*계절학기 활동/)
 editingSeason.showSeasons110=true
 const expandedSeason=actions.html87(editingSeason)
 assert.ok(termKeys110(expandedSeason,'design').some(t=>t%1))
 assert.match(expandedSeason,/계절학기 \d+건 접기/)
 assert.equal(JSON.stringify(editingSeason.rows),seasonalRows)
 const other=v.gridItems110.find(x=>x.term!==v.term&&!x.registration?.condition&&!v.engine.reason(run('catalog')[x.code],x.term,v.rows,v.s))
 assert.ok(other)
 const startColumn=v.term
 // Clicking a semester must not rerun degree checks or rebuild the whole grid.
 const originalQuery=ctx.document.querySelectorAll
 const elements=columns.flatMap(t=>['options110','design110'].map(attr=>{
  const el={dataset:{[attr]:String(t)},classList:{toggle:(name,on)=>{el.active=on}},
   querySelector:()=>({setAttribute:(name,value)=>{el.pressed=value}})}
  return el
 }))
 ctx.document.querySelectorAll=selector=>selector.includes('data-design110')?elements:[]
 const picker113={value:'',focus:()=>{picker113.focused=true},closest:()=>({scrollIntoView:quiet})}
 Object.assign(fields,{find87:picker113,term87:{},group87:{},results87:{}})
 const cached=v.pools110,items=v.gridItems110
 const expensive=v.engine.choices
 v.engine.choices=()=>assert.fail('학기를 선택할 때 과목을 다시 조회함')
 actions.select87(v,other.term)
 assert.equal(fields.term87.value,String(other.term))
 assert.ok(picker113.focused)
 assert.equal(v.pool,cached.get(other.term))
 assert.equal(v.gridItems110,items)
 assert.deepEqual(elements.filter(el=>el.active).map(el=>el.pressed),[undefined,'true'])
 assert.ok(v.list.every(item=>item.term===other.term))
 v.query='테스트';v.category='교필'
 actions.select87(v,startColumn)
 assert.equal(v.query+v.category,'')
 assert.equal(v.pools110,cached)
 assert.ok(fields.results87.innerHTML.includes('data-options110'))
 assert.equal(v.rows.length,0)
 v.engine.choices=expensive
 ctx.document.querySelectorAll=originalQuery
 actions.add87(v,other)
 assert.equal(v.rows[0].term,other.term)
 assert.equal(v.term,other.term)
 assert.ok(v.gridItems110.every(x=>x.code!==other.code))
 v.rows=[];v.term=startColumn
 ctx.window.innerWidth=390
 const compact=actions.html87(v)
 assert.deepEqual(termKeys110(compact,'options'),[startColumn])
 assert.deepEqual(termKeys110(compact,'design'),[startColumn])
 delete ctx.window.innerWidth
 v.showSeasons110=true
 assert.ok(termKeys110(actions.html87(v),'options').some(t=>t%1))
 v.showSeasons110=false
 v.listMode110=true
 assert.doesNotMatch(actions.html87(v),/data-options110/)
 v.listMode110=false
 actions.html87(v)
 const first=v.list.find(x=>!v.engine.reason(run('catalog')[x.code],x.term,v.rows,v.s))
 assert.ok(first)
 actions.add87(v,first)
 assert.equal(v.rows.length,1)
 assert.ok(!v.pool.some(x=>x.code===first.code))
 assert.ok(v.engine.reason(run('catalog')[first.code],first.term,v.rows,v.s))
 const manual=v.engine.planOf(v.rows,v.s)
 assert.ok(validState({...state,plans:[...state.plans,manual],active:manual.id}))
 const previewFacts=html=>[html.match(/<div class="metrics89">[^]*?(?=<div class="preview-links116")/)?.[0],
  html.match(/<div class="remaining104">[^]*?(?=<section id="audit116-review")/)?.[0]].map(s=>s?.trim())
 assert.equal(actions.savedImpact104(manual),'')
 const savedManual=actions.draftPreview105(actions.editDraft91(manual))
 verifyPreview(savedManual,false)
 const planned=run('requirementModel')(manual).m
 const baseline=run('requirementModel')(v.engine.blank).m
 assert.equal(planned.earned,baseline.earned)
 assert.equal(planned.expected,baseline.expected+first.cr)
 assert.equal(planned.held,0)
 assert.deepEqual({...planned.unconfirmed},{count:1,credits:first.cr})
 assert.ok(savedManual.includes('개설 미확정 1과목 · '+first.cr+'학점 포함'))
 assert.ok(!savedManual.includes('개설 미확정 과목 제외'))
 assert.deepEqual(previewFacts(savedManual),previewFacts(actions.draftPreview105(v)))
 const noRows={...manual,entries:manual.entries.filter(x=>x.code!==first.code)}
 const previewTotal105=html=>Number(html.match(/예상 총학점<\/span><b>(\d+)/)[1])
 assert.equal(previewTotal105(savedManual),planned.expected)
 assert.equal(previewTotal105(savedManual)-previewTotal105(actions.draftPreview105(actions.editDraft91(noRows))),first.cr)
 const withLeave={...manual,leave:[first.term]}
 const duringLeave=run('requirementModel')(withLeave).m
 assert.equal(duringLeave.expected,baseline.expected)
 assert.equal(duringLeave.unconfirmed.count,0)
 assert.equal(duringLeave.held,first.cr)
 const duplicate=run('requirementModel')({...manual,entries:[...manual.entries,{id:'extra',code:first.code,term:first.term}]}).m
 assert.equal(duplicate.expected,planned.expected)
 assert.equal(duplicate.unconfirmed.count,1)
 assert.equal(previewTotal105(actions.draftPreview105(actions.editDraft91(withLeave))),previewTotal105(actions.draftPreview105(actions.editDraft91(noRows))))
 assert.equal(manual.public,false)
 assert.equal(manual.origin87,'manual')
 for(const x of state.plans[0].entries){
  if(state.history.some(h=>h.code===x.code&&h.term===x.term&&['done','doing'].includes(h.status)))
   assert.ok(manual.entries.some(y=>y.id===x.id&&y!==x))
 }
 assert.notEqual(manual.id,state.active)
 assert.ok(manual.entries.some(x=>x.code===first.code&&x.term===first.term))
 v.mode='ai'
 v.s.goal='백엔드 개발자';v.s.area='backend'
 assert.doesNotMatch(actions.html87(v),/AI 추천 범위/)
 await actions.generate87(v)
 assert.ok(v.rows.some(x=>x.auto),v.notice)
 assert.equal(v.rows[0].code,first.code)
 const auto=v.rows.filter(x=>x.auto)
 const result=v.engine.inspect(v.rows,v.s)
 assert.equal(result.open,false,JSON.stringify(result.lines))
 assert.equal(actions.remainingNeeds104(result,v.engine.blank.tracks,{}),'')
 const groupedRules={minTotalCredits:130,trackMin:39,minGeneralCredits:31,minBasic:13,majorBasic:3,majorRequired:15,distribution:15,minAreas:4}
 const pair=['빅데이터','웹공학']
 const pendingGaps={total:70,credit:[11,24],req:[6,12],foundation:[0,0],sharedBasic:true,
  general:20,basic:9,distribution:10,areas:['a','b'],missingCourses:[{code:'REQ031',label:'영어 독해·작문'}],
  graduation:['V022','V024'].map(unit=>({unit,capstoneCode:unit+'008',courseOptions:[{codes:[unit+'008']},{label:unit+' 전공과목',codes:[unit+'002']}]}))}
 const needs=actions.remainingNeeds104(degreeGaps89(pendingGaps,groupedRules,pair),pair,groupedRules)
 const groups=[...needs.matchAll(/data-group104="([^"]+)">([^]*?)<\/section>/g)]
 assert.deepEqual(groups.map(m=>m[1]),['track1','track2','general','shared'])
 assert.equal((needs.match(/60학점/g)||[]).length,1)
 assert.match(groups[0][2],/1트랙[^]*빅데이터[^]*28학점 부족[^]*전필[^]*9학점 부족[^]*V022 전공과목/)
 assert.match(groups[1][2],/2트랙[^]*웹공학[^]*15학점 부족[^]*전필[^]*3학점 부족[^]*V024 전공과목/)
 assert.doesNotMatch(groups[2][2],/교양 전체/)
 assert.match(groups[2][2],/교필[^]*4학점 부족[^]*선필교[^]*5학점 부족[^]*교양 자율선택[^]*2학점 부족[^]*선필교 영역[^]*2개 부족[^]*영어 독해·작문/)
 assert.match(groups[3][2],/공통 전기[^]*컴퓨터공학부 캡스톤 1과목/)
 assert.equal(needs.match(/캡스톤/g).length,1)
 assert.match(needs,/최소 60학점/)
 assert.match(needs,/공통 전기는 한 트랙에서 한 번만/)
 assert.match(needs,/28 \+ 15 \+ 11 = 54학점/)
 const sample={...pendingGaps,total:73,credit:[0,15],req:[0,0],sharedBasic:false,general:28,basic:13,distribution:15,areas:['a','b','c','d']}
 const gapView=stats=>actions.remainingNeeds104(degreeGaps89(stats,groupedRules,pair),pair,groupedRules)
 const gap110=gapView(sample)
 const savedProfile=state.profile
 const byYear=run('rules12')
 const pickYear=entry=>{state.profile={...savedProfile,entry,conditions:{converted:'트랙제 전환 완료'}}}
 for(let entry=2000;entry<=2027;entry++){
  pickYear(entry)
  const r=byYear({tracks:pair})
  if(entry===2027){
   assert.equal(r.minTotalCredits,undefined)
   continue
  }
  const general=entry<=2005?19:entry<=2009?24:entry<=2015?22:entry===2016?24:entry<=2018?22:entry<=2023?28:31
  assert.equal(r.entry,entry)
  assert.equal(r.minTotalCredits,entry<2016?140:130)
  assert.equal(r.minGeneralCredits,general)
  assert.equal(r.minPoints,entry<2016?0:800)
  const gaps=degreeGaps89({...sample,graduation:[],missingCourses:[]},r,pair)
  const markup=actions.remainingNeeds104(gaps,pair,r)
  assert.equal(gaps.general,Math.max(0,general-28))
  assert.doesNotMatch(markup,/교양 전체/)
  const emptyGeneral=degreeGaps89({...sample,graduation:[],missingCourses:[],basic:0,distribution:0,areas:[],general:0},r,pair)
  const panel=actions.liberalDetail118(emptyGeneral,r)
  assert.match(panel,/교필 이수 현황/)
  if(entry>=2019){
   assert.ok(panel.includes('0 / '+r.minAreas+'개 영역 · 0 / '+r.distribution+'학점'))
   assert.ok(panel.includes('남은 5개 영역 중 '+r.minAreas+'개 영역'))
   assert.equal(panel.includes('data-value="GEN0924"'),entry>=2024)
   assert.ok(panel.includes('data-value="REQ031"'))
   assert.ok(panel.includes('data-value="REQ042"'))
  }else{
   assert.match(panel,/영역 수 기준 없음/)
   assert.doesNotMatch(panel,/남은 5개 영역|data-value="GEN0924"/)
   if(r.required.length)assert.match(panel,/대체 이수 확인/)
  }
  const missingGeneral=actions.remainingNeeds104(emptyGeneral,pair,r).split('data-group104="general">')[1].split('</section>')[0]
  assert.ok(missingGeneral.includes('교필</span><b>'+r.minBasic+'학점 부족'))
  if(r.distribution)assert.ok(missingGeneral.includes('선필교</span><b>'+r.distribution+'학점 부족'))
  if(r.minAreas)assert.ok(missingGeneral.includes('선필교 영역</span><b>'+r.minAreas+'개 부족'))
  assert.equal([...missingGeneral.matchAll(/(\d+)학점 부족/g)].reduce((n,m)=>n+Number(m[1]),0),general)
  if(entry<2017){
   assert.doesNotMatch(markup,/전선|전기|전필/)
   assert.equal(byYear({tracks:[pair[0],'']}).majorRequired,0)
   delete state.profile.conditions.converted
   assert.equal(byYear({tracks:pair}).minTotalCredits,undefined)
  }else{
   assert.match(markup,/전선<[^]*?21학점 부족[^]*?전선<[^]*?6학점 부족/)
   assert.match(markup,entry>=2019&&entry<=2023?/최소 63학점/:/최소 66학점/,String(entry))
   if(entry<=2018)assert.match(markup,/data-group104="general"[^]*교필[^]*3학점 부족/)
   if(entry===2022)assert.doesNotMatch(markup,/data-group104="general"/)
   if(entry>=2024)assert.match(markup,/교양 자율선택[^]*3학점 부족/)
   assert.equal(r.minBasic,entry>=2024?13:entry>=2019?8:16)
   assert.equal(r.majorBasic,3)
   assert.equal(r.majorRequired,15)
   assert.equal(r.minAreas,entry>=2024?4:entry>=2019?3:null)
   for(const [name,elective] of [['빅데이터',60],['AI응용학과',54],['융합행정학과',57]]){
    const tracks=[name,''],rule=byYear({tracks})
    const g=degreeGaps89({...sample,graduation:[],missingCourses:[],credit:[0,0]},rule,tracks)
    assert.equal(g.majors[0].total,78)
    assert.equal(g.majors[0].total-g.majors[0].required-g.majors[0].foundation,elective)
    const preview=actions.remainingNeeds104(g,tracks,rule)
    assert.equal(preview.includes('전선</span><b>'+elective+'학점 부족'),true)
    assert.doesNotMatch(preview,/2트랙/)
   }
  }
 }
 state.profile=savedProfile
 assert.match(gap110,/총학점 57학점 부족[^]*최소 66학점[^]*39 \+ 24 \+ 3 = 66학점/)
 assert.match(gap110,/전공·교양 외 30학점[^]*21학점[^]*초과한 9학점/)
 assert.match(gap110,/전선<[^]*?21학점 부족[^]*?전선<[^]*?6학점 부족/)
 assert.match(gap110,/교양 자율선택[^]*?3학점 부족/)
 assert.doesNotMatch(gap110,/교양 전체|그 외 교양/)
 const areasOnly=gapView({...sample,general:31,areas:['a','b','c'],missingCourses:[]})
 assert.match(areasOnly,/선필교 영역[^]*1개 부족/)
 assert.doesNotMatch(areasOnly,/교양 전체|교양 자율선택/)
 const coreRules={...groupedRules,core98:['GEN0868'],minAreas:0}
 const core=actions.remainingNeeds104(degreeGaps89(pendingGaps,coreRules,pair),pair,coreRules)
 assert.match(core,/핵심역량[^]*5학점 부족/)
 assert.doesNotMatch(core,/선필교|교양 전체/)
 const full={...sample,total:130,credit:[39,39],req:[15,15],general:31}
 assert.match(gapView(full),/최소 6학점/)
 assert.match(gapView({...full,sharedBasic:true}),/최소 3학점/)
 assert.match(gapView({...full,foundation:[3,3],req:[12,15]}),/최소 3학점[^]*전공 전체[^]*학점 충족[^]*전필[^]*3학점 부족/)
 for(const program of ['심화전공','학과제']){
  const rules={...groupedRules,program},single=['빅데이터','']
  const gaps=degreeGaps89({...pendingGaps,sharedBasic:false},rules,single)
  const output=actions.remainingNeeds104(gaps,single,rules)
  assert.match(output,program==='심화전공'?/단일전공/:/소속 학과/)
  assert.doesNotMatch(output,/2트랙|공통 전공 요건/)
  assert.match(output,/전기[^]*3학점 부족/)
 }
 assert.equal(result.stats.total,130)
 assert.ok(result.stats.credit.every(n=>n>=39))
 assert.ok(result.stats.req.every(n=>n>=15))
 assert.ok(result.stats.foundation.every(n=>n>=3))
 assert.ok(result.stats.general>=31)
 assert.ok(v.rows.some(x=>x.code==='V024008'))
 assert.ok(!v.rows.some(x=>/^군사학/.test(x.name)))
 assert.equal(result.stats.month,'2029-02')
 verifyPreview(fields.maker87.outerHTML,false)
 assert.match(fields.maker87.outerHTML,/비교과 포인트/)
 assert.equal((fields.maker87.outerHTML.match(/class="meter102"/g)||[]).length,2)
 const board=fields.maker87.outerHTML.split('<section class="box87 board87">')[1]
 const headerEnd=board.indexOf('</div></div>')+'</div></div>'.length
 assert.match(board.slice(0,headerEnd),/^<div class="line87"><h2>학기별 설계/)
 const legend=board.slice(0,headerEnd)
 for(const area of ['track1','track2','shared','general','other','activity'])assert.ok(legend.includes('data-hx-area="'+area+'"'))
 assert.match(legend,/class="planned87">수강 계획/)
 assert.doesNotMatch(legend,/>직접<|>AI 추천</)
 assert.match(board.slice(headerEnd).trimStart().slice(0,90),/^<details class="records87"\s*>\s*<summary>이수·수강 내역/)
 assert.ok(board.indexOf('이수·수강 내역')<board.indexOf('data-design110='))
 const records=board.slice(headerEnd,board.indexOf('<section data-design110='))
 assert.match(records,/class="years87".*class="slot87".*class="tile87".*data-make="courseHistory"/s)
 assert.doesNotMatch(records,/data-make="remove"|data-make="term"/)
 // Calendar seasons belong to their adjacent semester, not to a new grid column.
 const originalHistory=state.history
 try{
  const examples=originalHistory.filter(h=>run('catalog')[h.code]?.cr===3).slice(0,6)
  assert.equal(examples.length,6)
  state.history=[1,1.5,2,2.5,2.5,4.5].map((term,i)=>({...examples[i],term,status:i===4?'doing':'done'}))
  const historyView=(extra={})=>actions.board87({...v,rows:[],impact:null,recordsOpen:true,...extra},{}).split('<section data-design110=')[0]
  const history=historyView()
  const groups=[...history.matchAll(/<section class="slot87">([\s\S]*?)<\/section>/g)].map(m=>m[1])
  assert.equal(groups.length,3)
  assert.match(groups[0],/1학기[^]*data-season114="1\.5">\s*<summary>\d+년 여름 계절학기 <span>1과목 · 3학점/)
  assert.match(groups[1],/2학기[^]*data-season114="2\.5">\s*<summary>\d+년 겨울 계절학기 <span>2과목 · 6학점[^]*수강 중/)
  assert.match(groups[2],/겨울 계절학기[^]*data-make="courseHistory"/)
  assert.equal((history.match(/data-make="courseHistory"/g)||[]).length,6)
  assert.match(historyView({openSeasons114:new Set(['2.5'])}),/data-season114="2\.5" open>/)
  const activityCode=run('Object.keys(catalog).find(key=>!catalog[key].cr)')
  assert.ok(activityCode)
  state.history.push({code:activityCode,term:2.5,status:'done'})
  assert.match(historyView(),/겨울 계절학기 <span>2과목 · 6학점 · 비교과 1건<\/span>/)
  state.history=state.history.filter(h=>h.term!==2.5||h.code===activityCode)
  assert.match(historyView(),/겨울 계절학기 <span>비교과 1건<\/span>/)
  state.history=[]
  assert.match(historyView(),/이수·수강 내역 <span>0건<\/span>[^]*아직 등록한 이수·수강 내역이 없어요/)
 }finally{state.history=originalHistory}
 assert.ok(auto.every(x=>!x.registration?.condition&&!x.registration?.blocked))
 assert.ok(result.points>0)
 assert.equal(run('requirementModel().m.earned'),67)
 const samplePlan=run('requirementModel()').m
 assert.equal(samplePlan.ongoing,6)
 assert.equal(samplePlan.future,15)
 assert.equal(samplePlan.unconfirmed.credits,15)
 assert.equal(samplePlan.expected,67+6+15)
 assert.equal(previewTotal105(fields.maker87.outerHTML),130)
 const low={...v.s,autoCap:false,cap:9}
 const scant=await v.engine.recommend([first],low,async()=>{})
 const gap=v.engine.inspect(scant,low)
 assert.ok(gap.total>=21)
 assert.ok([5,6,7,8].every(t=>v.engine.load(t,scant).credits<=9))
 const summer=await v.engine.recommend([first],{...low,seasons:true},async()=>{})
 assert.ok(v.engine.inspect(summer,low).total<gap.total)
 for(const t of [5.5,6.5,7.5])assert.ok(v.engine.load(t,summer).credits<=6&&v.engine.load(t,summer).count<=2)
 const keys=v.rows.map(x=>run('record12')(x.code).equivalenceGroup||x.code)
 assert.equal(new Set(keys).size,keys.length)
 for(const x of auto){
   assert.doesNotMatch(x.name,/IPP|인턴십|현장실습/)
  assert.ok(x.term>=v.s.start&&Number.isInteger(x.term))
  const year=run('yearOf')(run('studyAt')(v.engine.blank,x.term))
  assert.ok(!x.level||x.level<=year)
  if(/캡스톤|졸업작품|졸업논문/.test(x.name))assert.ok(year>=4)
  assert.ok(v.engine.load(x.term,v.rows).credits<=v.s.cap)
  assert.ok(!state.history.some(h=>h.code===x.code&&['done','doing'].includes(h.status)))
  assert.ok(run('record12')(x.code).offeredTerms.includes(run('term12')(x.term)))
 }
 go('changePath')
 go('pathMode','same')
 go('field','marketing')
 go('resume')
 assert.equal(v.s.goal,'백엔드 개발자')
 assert.ok(v.rows.length>1)
 go('changePath')
 go('pathMode','same')
 go('field','marketing')
 go('role','브랜드 마케터')
 go('pick2','패션마케팅')
 go('begin')
 assert.equal(v.rows.length,1)
 await actions.generate87(v)
 assert.notDeepEqual(auto.map(x=>x.code),v.rows.filter(x=>x.auto).map(x=>x.code))
 assert.equal(v.rows[0].code,first.code)
 const before=v.rows.length
 actions.remove87(v,1)
 assert.equal(v.rows.length,before-1)
 assert.ok(v.engine.inspect(v.rows,v.s).open)
 assert.equal(JSON.stringify(state),snapshot)
 run('navigate=id=>page=id;toast=()=>{}')
 await actions.store87(v)
 assert.equal(state.plans.length,2)
 assert.equal(state.plans[1].career68.interestTrack,undefined)
 assert.deepEqual([...state.plans[1].tracks],['웹공학','패션마케팅'])
 assert.equal(JSON.stringify(state.profile),JSON.stringify(JSON.parse(snapshot).profile))
 assert.equal(state.active,state.plans[1].id)
 assert.equal(state.plans[1].origin87,'ai')
 const savedStats=run('requirementModel()').m
 assert.equal(savedStats.expected,previewTotal105(actions.draftPreview105(v)))
 assert.equal(savedStats.earned,67)
 assert.equal(savedStats.future,v.rows.reduce((n,x)=>n+(x.cr||0),0))
 assert.equal(savedStats.unconfirmed.credits,savedStats.future)
 assert.equal(savedStats.unconfirmed.count,v.rows.filter(x=>x.cr).length)
 assert.equal(savedStats.held,0)
 assert.equal(state.representative,JSON.parse(snapshot).representative)
 assert.equal(JSON.stringify(state.plans[0]),JSON.stringify(JSON.parse(snapshot).plans[0]))
 assert.equal(JSON.stringify(state.history),JSON.stringify(JSON.parse(snapshot).history))
 assert.ok(validState(state))
 assert.equal(JSON.parse(run('campusStore.load()')).plans[1].name,v.s.name)
 // Edit an inactive plan. The old course IDs, other plans and history stay intact.
 const targetId=state.plans[1].id
 const editBefore=structuredClone(state.plans[1])
 state.active=state.plans[0].id
 run("page='builder'; workspaceViews.builder.reset91()")
 const update=actions.select91('edit',targetId)
 assert.ok(update.ready)
 assert.match(actions.html87(update),/수정사항 저장/)
 assert.equal(update.s.goal,editBefore.aim)
 assert.equal(update.s.area,editBefore.career68.area)
 assert.deepEqual([...update.s.tracks],[...editBefore.tracks])
 // Compare both strategies without saving or changing the active plan.
 const previewSource=structuredClone(state.plans[1])
 previewSource.external17=[{id:'outside-93',term:update.s.start,name:'교외 행사',org:'기관',url:'https://www.hansung.ac.kr/'}]
 const activity=target.rows.find(x=>x.kind==='program')
 if(activity&&!previewSource.entries.some(x=>x.code===activity.code))previewSource.entries.push({...activity.original})
 const probe=actions.editDraft91(previewSource)
 const original=JSON.stringify(probe.rows),unchanged=JSON.stringify(state)
 probe.mode='ai'
 const choices=actions.html87(probe)
 assert.match(choices,/부족한 부분만 채우기/)
 assert.match(choices,/전체 다시 짜기/)
 assert.match(choices,/data-make="generate" disabled/)
 assert.match(choices,/data-make="courseRow"/)
 await actions.generate87(probe)
 assert.equal(JSON.stringify(probe.rows),original)
 actions.selectStrategy93(probe,'fill')
 const saved=probe.rows.slice()
 await actions.generate87(probe)
 assert.ok(saved.every((x,i)=>x===probe.rows[i]),probe.notice)
 assert.ok(probe.rows.some(x=>x.auto),probe.notice)
 assert.ok(probe.rows.some(x=>x.kind==='outside'))
 actions.undoPreview93(probe)
 assert.equal(JSON.stringify(probe.rows),original)
 actions.selectStrategy93(probe,'rebuild')
 const recommend=probe.engine.recommend
 probe.engine.recommend=async()=>[]
 await actions.generate87(probe)
 assert.equal(JSON.stringify(probe.rows),original)
 probe.engine.recommend=async()=>{throw Error('interrupted')}
 await actions.generate87(probe)
 assert.equal(JSON.stringify(probe.rows),original)
 probe.engine.recommend=recommend
 await actions.generate87(probe)
 assert.ok(probe.rows.length&&probe.rows.every(x=>x.auto&&!x.original),probe.notice)
 assert.match(actions.html87(probe),/추천 전으로 되돌리기/)
 const rebuilt=actions.edited91(probe,probe.engine.planOf(probe.rows,probe.s))
 assert.equal(rebuilt.id,previewSource.id)
 assert.ok(probe.locked.every(old=>rebuilt.entries.some(x=>x.id===old.id)))
 assert.equal(rebuilt.external17.length,0)
 assert.equal(rebuilt.versions[0].edit91.external17[0].id,'outside-93')
 assert.deepEqual([...rebuilt.leave],[...previewSource.leave])
 actions.selectStrategy93(probe,'fill')
 await actions.generate87(probe)
 assert.ok(saved.every((x,i)=>x===probe.rows[i]))
 actions.undoPreview93(probe)
 assert.equal(JSON.stringify(probe.rows),original)
 assert.equal(JSON.stringify(state),unchanged)
 // Editing a previously saved roadmap changes only that plan. The old
 // selection and entry allocations must survive in its recovery snapshot.
 const beforeEdit=JSON.stringify(state.profile)
 const revise=(key,value)=>actions.pathAction89(update,key,value)
 revise('changePath')
 revise('pathMode','same')
 revise('field','data')
 revise('role','데이터 분석가')
 revise('pick1','빅데이터')
 revise('pick2','기업경영')
 revise('begin')
 assert.equal(update.step,3)
 assert.deepEqual([...update.engine.blank.tracks],['빅데이터','기업경영'])
 assert.ok(update.rows.every(x=>!x.track||update.engine.blank.tracks.includes(x.track)))
 assert.equal(JSON.stringify(state.plans[1]),JSON.stringify(editBefore))
 const oldName=update.s.name
 update.s.name='수정한 로드맵'
 assert.equal(state.plans[1].name,oldName)
 assert.ok(update.rows.length)
 const removed=update.rows.at(-1)
 update.rows.pop()
 await actions.store87(update)
 assert.equal(state.plans.length,2)
 assert.equal(state.plans[1].name,'수정한 로드맵')
 assert.equal(state.plans[1].id,targetId)
 assert.equal(state.plans[1].versions[0].edit91.name,oldName)
 assert.deepEqual([...state.plans[1].tracks],['빅데이터','기업경영'])
 assert.deepEqual([...state.plans[1].versions[0].tracks],[...editBefore.tracks])
 assert.equal(JSON.stringify(state.profile),beforeEdit)
 assert.ok(!state.plans[1].entries.some(x=>x.assignedTrack==='패션마케팅'))
 assert.equal(JSON.stringify(state.plans[1].versions[0].entries),JSON.stringify(editBefore.entries))
 assert.equal(state.plans[1].entries.some(x=>x.id===removed.id),false)
 assert.equal(JSON.stringify(state.plans[0]),JSON.stringify(JSON.parse(snapshot).plans[0]))
 assert.equal(JSON.stringify(state.history),JSON.stringify(JSON.parse(snapshot).history))
 assert.equal(state.representative,JSON.parse(snapshot).representative)
 run("page='builder';workspaceViews.builder.reset91()")
 // A pre-wizard plan can be edited without copying a different plan's career.
 const legacy=structuredClone(state.plans[0])
 legacy.id='pre-wizard';legacy.name='저장한 학기별 계획'
 delete legacy.aim
 delete legacy.career68
 legacy.external17=[{id:'out-92',name:'기존 교외활동',term:update.engine.available.at(-1),url:'https://www.hansung.ac.kr/',org:'한성대'}]
 state.plans.push(legacy)
 const current=JSON.stringify(state.plans[1])
 const older=actions.select91('edit',legacy.id)
 assert.equal(older.s.goal,'')
 assert.deepEqual([...older.s.tracks],[...legacy.tracks])
 assert.match(actions.html87(older),/기존 교외활동/)
 assert.match(actions.html87(older),/희망 직무<\/dt><dd>미입력/)
 older.mode='ai'
 assert.match(actions.html87(older),/추천을 위한 진로 설정/)
 assert.match(actions.html87(older),/AI 추천 범위/)
 actions.pathAction89(older,'changePath')
 assert.equal(older.step,-1)
 actions.pathAction89(older,'resume')
 assert.equal(older.step,3)
 older.mode='manual'
 older.s.name='기존 일정 수정'
 await actions.store87(older)
 assert.equal(state.plans.length,3)
 assert.equal(state.plans[2].name,'기존 일정 수정')
 assert.equal(state.plans[2].career68,undefined)
 assert.equal(state.plans[2].aim,undefined)
 assert.equal(JSON.stringify(state.plans[2].external17),JSON.stringify(legacy.external17))
 assert.equal(JSON.stringify(state.plans[1]),current)
 assert.equal(JSON.stringify(state.history),JSON.stringify(JSON.parse(snapshot).history))
 state.plans.pop()
 state.active=targetId
 run("page='builder';workspaceViews.builder.reset91()")
 const profile=state.profile
 state.profile={...profile,entry:2027,admissionUnit:'AI디지털융합인재학부',track1:'AX디자인',track2:'AI경영컨설팅'}
 const blocked=actions.select91('new')
 actions.pathAction89(blocked,'pathMode','same')
 const grid=actions.html87(blocked)
 assert.doesNotMatch(grid,/aria-disabled="true"|class="choice89" disabled/)
 assert.match(grid,/role="tooltip"/)
 assert.match(grid,/AI디지털융합인재학부 안에서만/)
 assert.match(grid,/연계 트랙 주의/)
 actions.pathAction89(blocked,'field','archive')
 assert.equal(blocked.step,1)
 assert.doesNotMatch(actions.html87(blocked),/class="choice89" disabled/)
 actions.pathAction89(blocked,'role','학예사')
 assert.equal(blocked.step,2)
 actions.pathAction89(blocked,'pick1','빅데이터')
 assert.equal(blocked.path.tracks[0],'빅데이터')
 assert.match(actions.html87(blocked),/현재 신청 제한/)
 actions.pathAction89(blocked,'swap98')
 assert.equal(blocked.path.tracks[1],'빅데이터')
 actions.pathAction89(blocked,'swap98')
 actions.pathAction89(blocked,'pick2','빅데이터')
 assert.equal(blocked.path.tracks[1],'AI경영컨설팅')
 actions.pathAction89(blocked,'begin')
 assert.equal(blocked.step,3)
 assert.match(actions.html87(blocked),/졸업요건 미리보기[^]*가상 진로 계획[^]*1트랙 · 빅데이터[^]*AI디지털융합인재학부 안에서만/)
 assert.match(actions.html87(blocked),/27학번 졸업 기준이 확인되기 전까지/)
 assert.equal(state.profile.track1,'AX디자인')
 state.profile=profile
 const allItems=JSON.parse(textContent).items
const sid=new Set('XP14067 XP14130 XP14097 XP14100 XP14239 XP14073 XP14215 XP14238 XP14289'.split(' '))
for(let i of [1,2]){
 const f=showcase(i,allItems,sid)
 const p=f.plans[0]
 f.history=f.history.filter(h=>!h.code.startsWith('XP')&&h.term<=f.profile.current)
 p.entries=p.entries.filter(h=>!h.code.startsWith('XP')&&h.term<=f.profile.current)
 ctx.example=f
 run("state.profile=example.profile;state.timelineBase=example.timelineBase;state.history=example.history;state.plans=example.plans;state.active=example.active;campusStore.rules(state.profile.entry);page='builder';workspaceViews.builder()")
 const w=actions.select91('new')
 const proposals=await w.engine.recommend([],w.s,async()=>{})
 const check=w.engine.inspect(proposals,w.s)
 assert.equal(check.open,false,JSON.stringify(check.lines))
 if(i===1){
  assert.ok(proposals.some(x=>x.code==='V036002')&&proposals.some(x=>x.code==='V037002'))
  assert.ok(proposals.some(x=>w.engine.load(x.term,proposals).credits===18))
 }else assert.equal(proposals.filter(x=>/^V02[1-4]008$/.test(x.code)).length,1)
}
 // Exercise real registrar rows across all four terms and future reference years.
 run("state.history=[]; state.timelineBase=2026; state.profile.current=1; state.profile.studyTerm=5; state.unverifiedGap=[]")
 const calendarProbe=actions.editDraft91({...state.plans[0],tracks:['빅데이터','웹공학'],entries:[],external17:[],leave:[]})
 const offered=(t,ai=false)=>new Set(calendarProbe.engine.choices(t,[],calendarProbe.s,ai).map(x=>x.code))
 for(const ai of [false,true]){
  const spring=offered(1,ai),summer=offered(1.5,ai),fall=offered(2,ai),winter=offered(2.5,ai)
  assert.ok(spring.has('V022003')&&!fall.has('V022003'))
  assert.ok(fall.has('V022004')&&!spring.has('V022004'))
  assert.ok(!summer.has('V020010')&&winter.has('V020010'))
  assert.ok(!spring.has('V020010')&&fall.has('V020010'))
 }
 assert.ok(!offered(1,true).has('V022008')&&offered(3,true).has('V022008'))
 assert.equal(calendarProbe.calendar(3).catalogYear,2026)
 assert.equal(calendarProbe.calendar(3).year,2027)
 // Mix one published course and one future elective. Reject an off-term course
 // and a grade-restricted course even if they were present in an older saved plan.
 const mixed={...calendarProbe.p,entries:[
  {id:'published',code:'V022003',term:1,assignedTrack:'빅데이터'},
  {id:'annual',code:'GEN0787',term:3},
  {id:'grade',code:'V022008',term:1,assignedTrack:'빅데이터'},
  {id:'wrong-term',code:'V022004',term:3,assignedTrack:'빅데이터'}
 ]}
 const checkMixed=run('requirementModel')(mixed).m
 assert.equal(checkMixed.earned,0)
 assert.equal(checkMixed.future,6)
 assert.equal(checkMixed.general,3)
 assert.equal(checkMixed.held,6)
 assert.deepEqual({...checkMixed.unconfirmed},{count:1,credits:3})
 assert.ok(checkMixed.audit.issues.some(x=>x.id==='grade'&&x.type==='registration'))
 assert.ok(checkMixed.audit.issues.some(x=>x.id==='wrong-term'&&x.type==='offering'))
 const mixedPreview=actions.draftPreview105(actions.editDraft91(mixed))
 assert.equal(previewTotal105(mixedPreview),checkMixed.expected)
 assert.match(mixedPreview,/교양 <b>3학점<\/b>/)
 assert.match(mixedPreview,/선필교 영역별 현황|핵심역량 이수 현황/)
 assert.match(mixedPreview,/개설 미확정 1과목 · 3학점 포함/)
 const bucket110=run('requirementModel')(mixed).detail12.unconfirmed
 assert.equal(bucket110.track1.count+bucket110.track2.count,0)
 assert.deepEqual({...bucket110.general},{count:1,credits:3})
 assert.match(mixedPreview,/data-estimate110="개설 미확정 1과목 · 3학점 포함"[^>]*>교양/)
 assert.match(mixedPreview,/data-estimate110="개설 미확정 0과목 · 0학점 포함"[^>]*>1트랙/)
 const firstTerm=actions.availableCourses99(calendarProbe)
 assert.ok(firstTerm.some(x=>x.code==='V022003'))
 assert.ok(firstTerm.every(x=>x.level<=3&&x.assignments.every(a=>!a.level||a.level<=3)))
 assert.ok(!offered(1).has('V022008')&&offered(3).has('V022008'))
 const filtered={...calendarProbe,term:1,pool:firstTerm,query:'',category:'',offset:0}
 actions.results87(filtered)
 const groups118=run('courseGroups99')(calendarProbe)
 assert.equal(groups118[0].join(''),'전체')
 assert.equal(groups118.filter(([key])=>key===''||key==='all').length,1)
 assert.equal(groups118.some(([,name])=>name.includes('전공·교필')),false)
 const list118=run('courseResults100')
 assert.deepEqual(Array.from(list118(filtered),x=>x.code),Array.from(firstTerm,x=>x.code))
 assert.ok(list118(filtered).some(x=>x.category==='일교'))
 assert.ok(list118(filtered).some(x=>x.category==='일선'))
 const liberalPreview=actions.draftPreview105(calendarProbe)
 assert.match(liberalPreview,/<details class="liberal118" open><summary><strong>교필 이수 현황/)
 assert.match(liberalPreview,/<details class="liberal118" open><summary><strong>선필교 영역별 현황/)
 assert.match(liberalPreview,/data-type118="교필" data-value="REQ031"/)
 const areaNames=new Set(firstTerm.filter(x=>x.category==='선필교'&&x.area).map(x=>x.area))
 assert.ok(areaNames.size>=3)
 for(const area of areaNames){
  assert.ok(liberalPreview.includes('data-type118="선필교" data-value="'+area+'"'))
  actions.filterLiberal118(filtered,'선필교',area,area)
  filtered.pool=firstTerm
  const results=list118(filtered)
  assert.ok(results.length>0&&results.every(x=>x.area===area&&x.category==='선필교'))
 }
 actions.filterLiberal118(filtered,'교필','GEN0926','AI와 SW 기초')
 filtered.pool=firstTerm
 assert.deepEqual(Array.from(list118(filtered),x=>x.code),['GEN0926'])
 actions.filterLiberal118(filtered,'교필','REQ031','영어 독해·작문')
 filtered.pool=['REQ0311','REQ0312','REQ0313','REQ0421','GEN0926'].map(code=>({code,category:'교필',name:code}))
 assert.deepEqual(Array.from(list118(filtered),x=>x.code),['REQ0311','REQ0312','REQ0313'])
 actions.filterLiberal118(filtered,'','','')
 filtered.pool=firstTerm
 assert.equal(list118(filtered).length,firstTerm.length)
 const validArea=firstTerm.find(x=>x.category==='선필교'&&x.area&&!x.registration?.condition)
 assert.ok(validArea)
 const termPlan={...calendarProbe.p,entries:[{code:validArea.code,id:'area118',term:1},{code:'GEN0926',id:'basic118',term:1}]}
 const termView=actions.editDraft91(termPlan)
 const after118=actions.draftPreview105(termView)
 assert.ok(after118.includes('<span>'+validArea.area+'</span><b class="planned">이수 예정'))
 assert.ok(after118.includes(validArea.name+' · '+validArea.cr+'학점'))
 assert.doesNotMatch(after118,/data-value="GEN0926"/)
 assert.ok(!actions.availableCourses99(termView).some(x=>x.code===validArea.code))
 termView.rows=[]
 assert.match(actions.draftPreview105(termView),/data-value="GEN0926"/)
 assert.equal(termPlan.entries.length,2)
 const oldCourse=run('basicGroup118')
 assert.equal(oldCourse({code:'REQ0018',name:'문제해결을 위한 코딩 첫 걸음'},2022),'GEN0926')
 assert.equal(oldCourse({code:'REQ0023',name:'사고와 표현(발표와 토론)'},2020),'GEN0925')
 assert.equal(oldCourse({code:'GEN0924',name:'한성 이마기난스'},2023),'')
 assert.equal(oldCourse({code:'GEN0924',name:'한성 이마기난스'},2024),'GEN0924')
 const oldHistory118=state.history
 const rows118=[
  {code:'completed',term:1,name:'완료 과목',credits:3,area:'인문학'},
  {code:'ongoing',term:2,name:'수강 과목',credits:3,area:'사회과학'},
  {code:'planned',term:3,name:'설계 과목',credits:3,area:'인문학'},
  {code:'unknown',term:3,name:'분류 없는 과목',credits:2,unmapped:true}
 ]
 state.history=[{code:'completed',term:1,status:'done',grade:'A0'},{code:'ongoing',term:2,status:'doing'}]
 const panelStats={...sample,areas:['인문학','사회과학'],liberalRows:rows118,distribution:9}
 const panel118=actions.liberalDetail118(degreeGaps89(panelStats,groupedRules,pair),groupedRules)
 assert.match(panel118,/이수 완료 1개 영역 · 수강과 계획 포함 2개 영역/)
 assert.match(panel118,/이수 완료 1과목 · 이수 예정 1과목/)
 assert.match(panel118,/수강 중/)
 assert.match(panel118,/영역 미확인/)
 assert.doesNotMatch(panel118,/data-value="인문학"|data-value="사회과학"/)
 assert.match(panel118,/남은 3개 영역 중 2개 영역/)
 state.history=oldHistory118
 const resolved={...panelStats,areas:['인문학','과학기술','사회과학','융합'],distribution:15,missingCourses:[]}
 const met118=actions.liberalDetail118(degreeGaps89(resolved,groupedRules,pair),groupedRules)
 assert.doesNotMatch(met118,/class="liberal118" open/)
 for(const group of ['교필','선필교','일교','일선','웹공학','빅데이터']){
  filtered.category=group
  actions.results87(filtered)
  assert.ok(filtered.list.length&&filtered.list.every(x=>(x.track||x.category)===group),group)
 }
 // Compare both actual pickers over the same saved plan and registrar data.
 const modal={v:run('courseDraft100')(calendarProbe.p),term:null,page:0,selected:new Map()}
 const page39=run('page39')
 for(const group of ['','교필','선필교','일교','일선','웹공학','빅데이터','all']){
  for(const query of ['', ' v022003 ']){
   const a={...calendarProbe,term:1,pool:firstTerm,category:group,query,offset:0}
   actions.results87(a)
   const b=page39(modal,1,query,group)
   assert.deepEqual(Array.from(b.rows.slice(0,4),x=>[x.code,x.track,x.category]),Array.from(a.list,x=>[x.code,x.track,x.category]))
   assert.ok(b.rows.every(r=>!r.level||r.level<=3))
  }
 }
 // Check the builder, existing-plan picker and automatic generation on the same study term.
 assert.equal(page39(modal,1,'GEN0792','all').total,0)
 assert.equal(page39(modal,1,'GEN0787','all').total,1)
 assert.ok(!offered(1,true).has('GEN0792'))
 assert.ok(offered(1,true).has('GEN0787'))
 assert.equal(firstTerm.find(x=>x.code==='GEN0926')?.registration?.sections.join(''),'9')
 const economics=actions.editDraft91({...calendarProbe.p,tracks:['법&정책','공공행정']})
 const econManual=economics.engine.choices(1,[],economics.s,false)
 assert.match(econManual.find(x=>x.code==='R010019')?.registration.condition,/주임교수 승인/)
 assert.ok(!economics.engine.choices(1,[],economics.s,true).some(x=>x.code==='R010019'))
 assert.equal(page39(modal,1,'V022008','all').total,0)
 assert.equal(page39(modal,3,'V022008','all').total,1)
 const shared=firstTerm.find(r=>new Set(r.assignments.map(a=>a.track)).size>1)
 assert.ok(shared)
 const alternate=shared.assignments.find(a=>a.track!==shared.track).track
 assert.equal(page39(modal,1,shared.code,alternate).rows[0].track,alternate)
 for(const [i,name] of calendarProbe.p.tracks.entries()){
  const plan110={...calendarProbe.p,entries:[{code:shared.code,id:'shared',assignedTrack:name,term:3}]}
  const counts=run('requirementModel')(plan110).detail12.unconfirmed
  assert.equal(counts['track'+(i+1)].credits,shared.cr)
  assert.equal(counts.track1.count+counts.track2.count+counts.general.count,1)
 }
 for(const [term,title] of [[1,'1학기'],[1.5,'여름 계절학기'],[2,'2학기'],[2.5,'겨울 계절학기'],[3,'1학기']]){
  const list=calendarProbe.engine.choices(term,[],calendarProbe.s,false)
  assert.ok(list.length)
  assert.ok(list.every(r=>r.offeringLabel==='2026년 '+title+(term===3?' 개설 이력':' 개설')))
 }
 const repeat=firstTerm.find(x=>x.code==='V022003')
 const booked={...calendarProbe,term:3,rows:[repeat],category:'all',query:repeat.code,pool:null}
 actions.results87(booked)
 assert.equal(booked.list.length,0)
 booked.rows=[];booked.pool=null
 actions.results87(booked)
 assert.equal(booked.list[0].code,repeat.code)
 const winter={...calendarProbe,term:2.5,rows:[]}
 winter.rows=actions.availableCourses99(winter).slice(0,2)
 assert.equal(winter.rows.length,2)
 assert.equal(actions.availableCourses99(winter).length,0)
 const fresh=run(`state.history=[];state.profile.current=state.profile.studyTerm=1;state.profile.tracksPending=true;
   state.profile.track1=state.profile.track2='';trackRules['']={credits:null,required:[]};
   plan().entries=[];plan().tracks=['',''];state.timelineBase=state.profile.entry=2026;campusStore.rules(2026);state.profile.admissionUnit='IT공과대학';
   page='builder';workspaceViews.builder()`)
 assert.match(fresh,/새 로드맵 만들기/)
 const common=run('requirementModel()')
 assert.equal(common.basis,false)
 assert.equal(common.commonOnly,true)
 assert.deepEqual(Array.from(common.rows,r=>r.target),[130,null,null,31,800])
 assert.equal(common.rows.find(r=>r.id==='track2').status,'선택 전')
 assert.match(run('currentLine()'),/IT공과대학 · 트랙 미선택[^]*계획 선택/)
 assert.doesNotMatch(run('currentLine()'),/ · <\/small>/)
 assert.match(run('programActivityView()'),/IT공과대학 · 트랙 미선택[^]*계획 선택[^]*0 <em>\/ 800 pt/)
 assert.equal(run("requirementModel({...plan(),tracks:['웹공학','기업경영']}).commonOnly"),false)
 assert.equal(run("tracksLabel119(['웹공학',''])"),'웹공학')
 const d=actions.select91('new')
 const choose=(k,value)=>actions.pathAction89(d,k,value)
 choose('pathMode','split')
 choose('field','circuit')
 choose('role',actions.careers89.circuit[0][0])
 assert.equal(d.side,1)
 choose('field','circuit')
 assert.equal(d.step,0)
 choose('field','design')
 choose('role','UX 디자이너')
 choose('pick2','시각디자인')
 choose('begin')
 assert.equal(d.step,2)
 choose('pick1','전자')
 choose('begin')
 assert.equal(d.step,3)
 assert.equal(d.s.goal2,'UX 디자이너')
 const checkPair=html=>{
  const roles=[...html.matchAll(/<div class="career-row101"><h3><span>([^<]+)<\/span><b class="track102">([^<]+)<\/b><\/h3><dl class="role104">\s*<div><dt>관심 분야<\/dt><dd>([^<]+)<\/dd><\/div>\s*<div><dt>희망 직무<\/dt><dd>([^<]+)<\/dd>/g)]
  assert.match(html,/<input id="name87"[^>]*>\s*<div class="focus89 split104">/)
  assert.equal(html.match(/class="focus89 split104"/g).length,1)
  careerCard(html,[['1트랙','전자'],['2트랙','시각디자인']],2)
  assert.deepEqual(roles.map(m=>m.slice(1)),[
   ['1트랙','전자','전자·반도체','반도체 엔지니어'],['2트랙','시각디자인','디자인·UX','UX 디자이너']
  ])
 }
 checkPair(actions.html87(d))
 checkPair(actions.html87({...d,mode:'ai'}))
 assert.deepEqual([...d.engine.blank.tracks],['전자','시각디자인'])
 const picks=await d.engine.recommend([],d.s,async()=>{})
 assert.ok(picks.length>0)
 assert.ok(picks.some(x=>x.track==='전자'))
 assert.ok(picks.some(x=>x.track==='시각디자인'))
 // Drive the built home feed so a skills-only contest can reach the second slot.
 ctx.announcements=['반도체 공정 교육','반도체 공모전','인터랙션 공모전'].map((name,i)=>({
  name,id:'HS'+(900+i),end:'2099-01-01',type:'공모전',org:'기관',
  url:'https://career.hansung.ac.kr/ko/recruitment/activity/contest/view/'+(900+i)
 }))
 run('campusStore.data.externalFeed={rows:announcements}')
 const external={...d,mode:'ai',rows:picks,kind:'outside',pool:null}
 const suggested=actions.opportunities87(external)
 assert.match(suggested,/1트랙 반도체 엔지니어/)
 assert.match(suggested,/2트랙 UX 디자이너/)
 assert.match(suggested,/인터랙션 공모전/)
 assert.equal(external.suggestions.filter(x=>x.kind==='outside').length,2)
 assert.equal(picks.some(x=>x.kind==='outside'),false)
 const live=actions.results87(external)
 assert.match(live,/1트랙 반도체 엔지니어/)
 assert.match(live,/2트랙 UX 디자이너/)
 assert.equal(external.list[1].name,'인터랙션 공모전')
 const projected=d.engine.planOf(picks,d.s)
 assert.deepEqual([...projected.tracks],['전자','시각디자인'])
 assert.equal(projected.career68.area2,'design')
 checkPair(actions.html87(actions.editDraft91(projected)))
 assert.equal(projected.roadmap98,true)
 assert.equal(state.profile.track1+state.profile.track2,'')
 assert.deepEqual([...actions.editDraft91(projected).s.tracks],[...projected.tracks])
 assert.ok(picks.every(x=>x.term<=8))
 const dReview=d.engine.inspect(picks,d.s)
 assert.equal(dReview.specific.length,0)
 assert.ok(dReview.stats.areas.length>=4)
 assert.ok(dReview.stats.basic>=13)
 assert.equal(dReview.stats.graduation[1].track,'시각디자인')
 assert.equal(run('basisAvailable')(projected),true)
 assert.equal(run('requirementModel')(projected).graduation[0].track,'전자')
 // Neither a fixed major nor a department should require a dummy partner.
 for(const [unit,area,fixed,required,basic] of [['AI응용학과','data',true,21,3],['융합행정학과','public',false,12,9]]){
  state.profile.admissionUnit=unit
  state.profile.admissionCollege=fixed?'창의융합대학':'미래플러스대학'
  state.profile.conditions={shift:fixed?'주간':'야간'}
  const w=actions.select91('new')
  const action=(k,val)=>actions.pathAction89(w,k,val)
  if(fixed){
   assert.match(actions.html87(w),/단일전공/)
   action('pathMode','single')
  }else{
   assert.equal(w.step,0)
   assert.doesNotMatch(actions.html87(w),/같은 분야|다른 분야|트랙 추천/)
  }
  action('field',area)
  action('role',fixed?'AI 엔지니어':actions.careers89[area][0][0])
  if(fixed)action('begin')
  assert.equal(w.step,3,unit)
  assert.deepEqual([...w.engine.blank.tracks],[unit,''])
  const labels=[[fixed?'단일전공':'소속 학과',unit]]
  careerCard(actions.html87(w),labels)
  const preview=actions.draftPreview105(w)
  if(fixed)assert.match(preview,/선필교 영역별 현황/)
  else{
   assert.match(preview,/핵심역량 이수 현황[^]*data-type118="core" data-value="GEN0868"/)
   assert.doesNotMatch(preview,/선필교 영역별 현황/)
  }
  careerCard(actions.html87(actions.editDraft91(w.engine.planOf([],w.s))),labels)
  assert.ok(run('basisAvailable')(w.engine.blank))
  const stats=w.engine.inspect([],w.s)
  assert.deepEqual([stats.majors[0].total,stats.majors[0].required,stats.majors[0].foundation],[78,required,basic])
  const ledger=run('requirementModel')(w.engine.blank)
  assert.equal(ledger.rows.find(x=>x.id==='track1').target,78)
  assert.equal(ledger.rows.some(x=>x.id==='track2'),false)
  const rec=await w.engine.recommend([],w.s,async()=>{})
  assert.ok(rec.some(x=>x.track===unit),unit)
  assert.ok(rec.every(x=>!x.track||x.track===unit))
  assert.equal(state.profile.track1+state.profile.track2,'')
  assert.equal(run('rules12()').trackMin,39)
 }

 // Department students start with their own degree, but may explicitly explore two tracks.
 const alt=actions.select91('new')
 const explore=(k,value)=>actions.pathAction89(alt,k,value)
 explore('changePath')
 explore('explore108')
 assert.equal(alt.step,-1)
 explore('pathMode','same');explore('field','data');explore('role','데이터 분석가')
 explore('pick1','빅데이터');explore('pick2','시각디자인');explore('begin')
 assert.equal(alt.step,3)
 assert.match(actions.html87(alt),/소속 학과의 단일전공으로만/)
 assert.deepEqual([...actions.editDraft91(alt.engine.planOf([],alt.s)).s.tracks],['빅데이터','시각디자인'])

 // A restricted first track and an unmet prerequisite on the second one
 // must allow recommendations, saving, re-opening and returning to an eligible pair.
 Object.assign(state.profile,{admissionUnit:'IT공과대학',admissionCollege:'IT공과대학',admissionPolicy:1,conditions:{shift:'주간'}})
 const unchangedProfile=JSON.stringify(state.profile)
 const virtual=actions.select91('new')
 const select=(k,value)=>actions.pathAction89(virtual,k,value)
 select('pathMode','same');select('field','design');select('role','UX 디자이너')
 select('pick1','시각디자인');select('pick2','빅데이터')
 const warnings=actions.html87(virtual)
 assert.match(warnings,/현재 신청 제한/)
 assert.match(warnings,/추가 조건 필요/)
 assert.match(warnings,/컴퓨터프로그래밍 B0 이상/)
 assert.match(warnings,/전과 선발/)
 assert.doesNotMatch(warnings,/data-make="begin" disabled/)
 select('begin')
 assert.equal(virtual.step,3)
 virtual.mode='ai'
 const ui=actions.html87(virtual)
 assert.match(ui,/졸업요건 미리보기[^]*예상 총학점[^]*트랙 신청 조건 확인[^]*가상 진로 계획[^]*전과 선발[^]*컴퓨터프로그래밍 B0 이상/)
 assert.doesNotMatch(ui,/data-make="generate" disabled/)
 await actions.generate87(virtual)
 assert.ok(virtual.rows.some(x=>x.auto&&x.track==='시각디자인'),virtual.notice)
 assert.ok(virtual.rows.some(x=>x.auto&&x.track==='빅데이터'),virtual.notice)
 const total=state.plans.length
 await actions.store87(virtual)
 assert.equal(state.plans.length,total+1)
 const savedVirtual=state.plans.at(-1)
 assert.deepEqual([...savedVirtual.career68.exploreTracks],['시각디자인','빅데이터'])
 const validateStored=()=>checkAdmission83(null,{...state,plans:[state.plans.at(-1)]})
 assert.equal(validateStored(),'')
 run("page='builder';workspaceViews.builder.reset91()")
 const reopen=actions.select91('edit',savedVirtual.id)
 assert.match(actions.html87(reopen),/가상 진로 계획/)
 const fix=(k,value)=>actions.pathAction89(reopen,k,value)
 fix('changePath');fix('pathMode','same');fix('field','design');fix('role','UX 디자이너')
 fix('pick1','전자');fix('pick2','시각디자인');fix('begin')
 assert.doesNotMatch(actions.html87(reopen),/가상 진로 계획/)
 await actions.store87(reopen)
 const revised=state.plans.at(-1)
 assert.equal(revised.career68.exploreTracks,undefined)
 assert.deepEqual([...revised.versions[0].edit91.career68.exploreTracks],['시각디자인','빅데이터'])
 assert.equal(validateStored(),'')
 assert.equal(JSON.stringify(state.profile),unchangedProfile)
})

test('계절학기 과목 수와 학점, 중복 인정, 휴학, 선수 과목을 직접·추천에서 함께 검증한다',async()=>{
 const catalog=Object.fromEntries(['A','B','C','D','E','F'].map(id=>[id,{id,name:id,cr:2}]))
 const history=[{term:1,code:'A',status:'done'}]
 const env={catalog,history,source:{tracks:['',''],leave:[3]},entry:(code,term)=>({code,term}),current:2,
  makeId:()=>String(Math.random()),slots:()=>[2,2.5,4],grade:(_,t)=>t,check:c=>c.id==='C'?'선수 과목':'',
  limit:t=>t===4?4:6,identity:k=>k==='B'?'A':k,offering:()=>({category:'교필',track:''}),
  areaScore:()=>1,skill:()=>'',base:{tracks:[],basic:0,dist:0},rules:{minBasic:12},credit:x=>catalog[x.code].cr,
  coursePool:()=>Object.values(catalog),matchGoal:()=>({key:'design',title:'디자인'})}
 env.project=(_q,rows)=>({total:2+2*rows.length,basic:2*rows.length,areas:[]})
 env.rules.minTotalCredits=10
 const e=builderEngine87(env),settings={name:'학기 설계',goal:'',cap:15,start:2}
 assert.match(e.reason(catalog.B,2,[],settings),/이미/)
 assert.ok(e.choices(2,[{code:'D',term:4}],settings,false).every(x=>!['A','B','D'].includes(x.code)))
 assert.match(e.reason(catalog.C,2,[],settings),/선수/)
 assert.match(e.reason(catalog.D,3,[],settings),/개설/)
 const rows=[{code:'D',term:2.5},{code:'E',term:2.5}]
 assert.match(e.reason(catalog.F,2.5,rows,settings),/두 과목/)
 const result=await e.recommend([],settings,async()=>{})
 assert.ok(result.every(x=>!['A','B','C'].includes(x.code)&&[2,4].includes(x.term)))
 assert.ok(result.length>0&&e.load(4,result).credits<=4)
})

test('교과 학점과 별개로 필수과목과 영역, 두 전공의 공통 기초, 포인트를 검증한다',()=>{
 const rules={minTotalCredits:130,trackMin:39,minGeneralCredits:31,minBasic:13,majorBasic:3,majorRequired:15,distribution:15,minAreas:4,minPoints:800}
 const a={total:130,credit:[39,39],req:[15,15],foundation:[3,0],sharedBasic:true,general:31,basic:13,distribution:15,areas:['a','b','c'],points:220,
  missingCourses:[{code:'REQ031',label:'영어 독해·작문'}]}
 const result=degreeGaps89(a,rules,['a','b'])
 assert.equal(result.open,true)
 assert.equal(result.specific[0].codes[0],'REQ031')
 assert.equal(result.points,580)
 assert.deepEqual(result.lines,[{name:'선필교 영역',count:1,unit:'개',group:'general',short:'선필교 영역'}])
})
test('한 자리에는 높은 직무점수보다 졸업 필수 과목을 먼저 배치한다',async()=>{
 const catalog={A:{id:'A',name:'추천 수업',cr:3},B:{id:'B',name:'지정 수업',cr:3}}
 const env={catalog,history:[],source:{tracks:['전공','다른 전공'],leave:[]},entry:()=>({}),current:8,makeId:()=>1,
  slots:()=>[8],grade:()=>8,check:()=>'',limit:()=>3,identity:k=>k,offering:()=>({category:'일교',track:''}),
  areaScore:name=>name==='추천 수업'?100:0,skill:()=>'',base:{tracks:[],basic:0,dist:0},rules:{minTotalCredits:130},
  credit:()=>3,coursePool:()=>Object.values(catalog),matchGoal:()=>({key:'full',title:'개발'}),
  project:(_,list)=>({areas:[],total:127+list.length*3,missingCourses:list.some(x=>x.code==='B')?[]:[{code:'B',label:'필수'}]})}
 const e=builderEngine87(env),s={name:'검사',goal:'개발',start:8,cap:3}
 const rows=await e.recommend([],s,async()=>{})
 assert.equal(rows.length,1)
 assert.equal(rows[0].code,'B')
 assert.equal(e.inspect(rows,s).open,false)
})

test('직전 정규학기 증거와 동일 유형의 계절학기만 우선하고 휴강·다른 트랙·중복 분반은 제외한다',async()=>{
 const a={name:'데이터 설계',track:'전공',year:2025,term:'SPRING',active:true,credits:3}
 const c={name:a.name,credits:3,offeredTerms:['SPRING','FALL'],past:[a,a],assignments:[a,{...a,term:'FALL'}]}
 const cal={year:2027,term:'SPRING',catalogYear:2026}
 const recent=evidence89(c,cal,'전공',4053)
 assert.equal(recent.offeringLabel,'2026년 1학기 개설 이력')
 assert.equal(evidence89(c,{...cal,term:'FALL'},'전공',4053).offeringLabel,'2026년 2학기 개설 이력')
 assert.equal(evidence89(c,{...cal,year:2026},'전공',4053).offeringLabel,'2026년 1학기 개설')
 assert.equal(evidence89(c,{...cal,term:'SUMMER'},'전공',4053).offeringLabel,'')
 assert.equal(evidence89(c,cal,'타전공',4053).offeringLabel,'')
 assert.equal(recent.recency,42)
 assert.equal(evidence89(c,cal,'타전공',4053).recency,0)
 assert.equal(evidence89(c,{...cal,term:'WINTER'},'전공',4053).recency,0)
 c.assignments[1].scheduled=false
 const older=evidence89(c,cal,'전공',4053)
 assert.equal(older.recency,2)
 assert.equal(older.offeringLabel,'2026년 1학기 개설 이력')
 assert.equal(evidence89(c,{...cal,term:'FALL'},'전공',4053).offeringLabel,'')
 const catalog={A:{id:'A',name:'가 과목',cr:3},B:{id:'B',name:'나 과목',cr:3}}
 const env={catalog,history:[],source:{tracks:['전공','다른 전공'],leave:[]},entry:()=>({}),current:8,makeId:()=>1,
  slots:()=>[8],grade:()=>8,check:()=>'',limit:()=>3,identity:k=>k,
  offering:c=>({category:'일교',track:'',...(c.id==='B'?recent:older)}),
  areaScore:()=>0,skill:()=>'',base:{tracks:[],basic:0,dist:0},rules:{minTotalCredits:130},
  credit:()=>3,coursePool:()=>Object.values(catalog),matchGoal:()=>({key:'full',title:'개발'}),
  project:(_,list)=>({areas:[],total:127+list.length*3})}
 const e=builderEngine87(env),s={name:'검사',goal:'개발',start:8,cap:3}
 assert.equal(e.choices(8,[],s,false)[0].code,'B')
 assert.equal((await e.recommend([],s,async()=>{}))[0].code,'B')
})
