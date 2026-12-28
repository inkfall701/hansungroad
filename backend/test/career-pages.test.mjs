import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {material,describe} from '../school.mjs'
import {showcase} from '../showcase.mjs'
import {validState} from '../spaces.mjs'
import {exams} from '../career-market.mjs'
import {careerContext} from '../career-grounding.mjs'
import {careerMatcher69} from '../ui12/career-fit.mjs'
import {courseMatcher69,pathInput69} from '../ui12/career-model.mjs'
import trained from '../ui12/career-trained.json' with {type:'json'}
const model=careerMatcher69(pathInput69,trained.weights,courseMatcher69(trained.examples))
const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url)))
const work=files['src/workspace.js']
const shared=files['src/core.js']
const source=shared.slice(shared.indexOf('function tracksLabel119('),shared.indexOf('function admissionNote83('))+work.slice(work.indexOf('function goalView()'),work.indexOf('const workspaceViews='))
const items=material().map(describe)
const ids=new Set('XP14067 XP14130 XP14097 XP14100 XP14239 XP14073 XP14215 XP14238 XP14289'.split(' '))
const catalog=Object.fromEntries([...items.map(x=>[x.code,{name:x.name,cr:x.credits}]),...[...ids].map(id=>[id,{name:id,cr:0}])])
function fixture(n=0){
 const listeners={},fields={},state=showcase(n,items,ids)
 const ctx={state,currentLine:()=>'<div>계획 선택</div>',page:'goal',catalog,plan:()=>state.plans.find(p=>p.id===state.active),storageDamage:false,
  AbortController,setTimeout,clearTimeout,campusStore:{data:{careerIndex:model.index(state.history,items)}},
  btn:t=>t,go:t=>t,heading:(title,sub,nav)=>title+sub+nav,icon:()=>'',esc:t=>String(t??'').replaceAll('<','&lt;'),
  calendarLabel:t=>'학기 '+t,dualTerm:(_,t)=>String(t),status:()=> 'planned',statusLabel:x=>x,
  output:{plan:true,history:true,project:true},metrics:()=>({earned:60,points:100}),
  render(){},updateSaveIndicator(){},persist(){return true},save(){ctx.saved=JSON.stringify(state);return true},
  document:{addEventListener:(k,f)=>listeners[k]=f},$:id=>fields[id]??={focus(){}}}
 runInNewContext(source,ctx)
 return {ctx,state,p:ctx.plan(),listeners,fields}
}
test('세 시연 계정의 실제 목표가 다른 5년 계획으로 이어지고 보기만 해서는 저장되지 않는다',()=>{
 for(const [i,term] of ['첫 API 배포','첫 구동 모형 제작','웹과 앱을 연결한 첫 서비스'].entries()){
  const {ctx,state}=fixture(i),prev=structuredClone(state),html=ctx.goalView()
  assert.ok(html.includes(term))
  assert.equal((html.match(/class="year68"/g)||[]).length,5)
  assert.doesNotMatch(html,/<textarea|undefined|null/)
  assert.deepEqual(state,prev)
  assert.equal(ctx.saved,undefined)
 }
})
test('분야와 진로 방향을 바꾸면 미리보기만 변경되고 저장 후에도 예전 계획과 초안은 보존된다',()=>{
 const {ctx,p,state,listeners,fields}=fixture()
 p.post='직접 쓴 <이전 계획>'
 state.drafts['post:'+p.id]={post:'이전 초안'}
 const form={id:'career68',dataset:{plan:p.id},querySelector:q=>({value:({'#goaledit':'데이터 연구원','#area68':'data','input:checked':'research'})[q]})}
 listeners.input({target:{closest:()=>form}})
 assert.match(fields.preview68.innerHTML,/연구 주제 좁히기/)
 assert.match(ctx.goalView(),/데이터 연구원/)
 assert.match(ctx.exportView(),/첫 API 배포/)
 assert.equal(ctx.saved,undefined)
 listeners.submit({target:form,preventDefault(){}})
 const next=JSON.parse(ctx.saved)
 assert.ok(validState(next))
 assert.equal(next.profile.goal,'데이터 연구원')
 assert.equal(next.plans[0].aim,'데이터 연구원')
 assert.equal(next.plans[0].post,'직접 쓴 <이전 계획>')
 assert.equal(next.drafts['post:'+p.id].post,'이전 초안')
 assert.match(ctx.goalView(),/이전 초안/)
 const report=ctx.exportView()
 assert.match(report,/연구 주제 좁히기/)
 assert.match(report,/&lt;이전 계획>/)
 assert.doesNotMatch(report,/이전 초안|<이전 계획>/)
 assert.doesNotMatch(ctx.printBody68(p,{legacy:false,career:false}),/연구 주제 좁히기|직접 쓴/)
})
test('계획별 희망 직무와 작성 중인 초안은 전환 후에도 다른 계획에 섞이지 않는다',()=>{
 const {ctx,state,p}=fixture()
 const alt={...structuredClone(p),id:'alt',name:'두 번째',aim:'',job35:''}
 state.plans.push(alt)
 const profileGoal=state.profile.goal
 state.drafts['career68:alt']={goal:'UX 디자이너',area:'design',route:'work'}
 assert.equal(ctx.careerSettings68(alt).goal,'')
 assert.equal(ctx.careerSettings68(alt,true).goal,'UX 디자이너')
 assert.notEqual(ctx.careerSettings68(p,true).goal,'UX 디자이너')
 state.active='alt'
 assert.equal(ctx.saveCareer68(alt,ctx.careerSettings68(alt,true)),true)
 assert.equal(alt.aim,'UX 디자이너')
 assert.equal(state.profile.goal,profileGoal)
 assert.equal(state.representative,p.id)
})
test('비교안 저장은 대표 계획의 목표와 출력을 바꾸지 않는다',()=>{
 const {ctx,state,p,listeners}=fixture()
 assert.match(ctx.exportView(),/출력할 로드맵<\/label><select id="choose68">/)
 const other={...structuredClone(p),name:'두 번째 계획',id:'second'}
 state.plans.push(other)
 state.active=other.id
 assert.equal(ctx.saveCareer68(p,{goal:'잘못된 수정'}),false)
 assert.ok(ctx.saveCareer68(other,{goal:'공공 서비스',area:'public',route:'startup'}))
 assert.equal(state.profile.goal,p.aim)
 assert.match(ctx.exportView(),/첫 API 배포/)
 const third={...structuredClone(p),id:'third',name:'세 번째 계획'}
 state.plans.push(third)
 listeners.change({target:{id:'choose68',value:third.id}})
 assert.match(ctx.exportView(),/<h2>세 번째 계획<\/h2>/)
 assert.equal(state.active,other.id)
 assert.equal(state.representative,p.id)
 listeners.change({target:{id:'choose68',value:other.id}})
 assert.match(ctx.exportView(),/고객 문제 발견/)
 assert.doesNotMatch(ctx.exportView(),/첫 API 배포/)
})
test('포트폴리오는 완료한 활동만, 출력은 저장한 프로젝트와 선택한 내용만 포함한다',()=>{
 const {ctx,state,p}=fixture()
 state.outside17=[{name:'참여중',done:false},{name:'교외 <완료>',done:true}]
 state.portfolio={role:'<서버>',url:'https://example.org',note:'결과'}
 state.drafts.portfolio={note:'작성 중 메모'}
 assert.match(ctx.portfolioView(),/교외 &lt;완료>/)
 assert.doesNotMatch(ctx.portfolioView(),/참여중|XP14238|<서버>/)
 assert.match(ctx.exportView(),/교외 &lt;완료>/)
 assert.doesNotMatch(ctx.exportView(),/작성 중 메모/)
 assert.doesNotMatch(ctx.printBody68(p,{project:false,career:false}),/서버|교외 &lt;완료>/)
 assert.match(ctx.printBody68(p,{project:true}),/&lt;서버>/)
})
test('트랙·과목 활용과 분야 우선순위, 3개 진로 방향, 미정인 목표의 기본값',()=>{
 const {ctx}=fixture()
 assert.equal(ctx.area68('',[],['데이터 분석'])[0],'data')
 assert.equal(ctx.area68('AI 개발자',['웹공학'],[])[0],'data')
 assert.equal(ctx.area68('보안 소프트웨어 개발자',[],[])[0],'security')
 assert.equal(ctx.area68('개발자',[],[])[0],'full')
 assert.equal(ctx.area68('로봇 설계',['웹공학'],[],'marketing')[0],'marketing')
 assert.equal(ctx.area68('',[],[])[0],'explore')
 const paths=runInNewContext('areas68.flatMap(a=>routes68.map(r=>careerSteps68(a,r[0],"")))',ctx)
 assert.ok(paths.length>=45)
 for(const steps of paths){
  assert.equal(steps.length,5)
  assert.equal(new Set(steps.map(s=>s[0])).size,5)
  assert.doesNotMatch(JSON.stringify(steps),/undefined|null/)
 }
})
test('학습한 경로 추천기와 선행 조건을 108개 이력·방향 조합에 적용',()=>{
 assert.equal(trained.examples.length,trained.stats.courseTrain)
 assert.equal(new Set(trained.examples.map(x=>x[0])).size,trained.examples.length)
 for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let d=0;d<4;d++)for(const route of ['work','research','startup']){
  const path=model.sequence(a?{direct:true,score:a===1?0.2:0.8}:null,b?{direct:b===2}:null,d?{direct:d>=2,documented:d===3}:null,route)
  assert.equal(new Set(path).size,5)
  assert.equal(path[4],'lead')
  if(d<2)assert.equal(path[0],'begin')
  if(!b)assert.ok(!path.includes('share'))
  if(!a)assert.ok(!path.includes('apply'))
  assert.ok(path.findIndex(x=>['compare','measure'].includes(x))<path.findIndex(x=>['team','share'].includes(x)))
 }
})
test('같은 직무도 프로젝트가 있으면 실제 개선부터 시작하고 실패·진행 과목은 근거에서 제외',()=>{
 const {ctx,state}=fixture()
 assert.match(ctx.goalView(),/첫 API 배포/)
 state.portfolio={role:'백엔드 API 구현',note:'성능 병목을 기록하고 예약 시스템을 테스트함'}
 state.outside17=[{name:'발표 스피치 대회',done:true},{name:'공모전 준비중',done:false}]
 const html=ctx.goalView()
 assert.match(html,/기존 프로젝트 확장/)
 assert.match(html,/발표 스피치 대회/)
 assert.doesNotMatch(html,/공모전 준비중/)
 const rows=['F','NP','N','U','FAIL'].map((grade,i)=>({status:'done',grade,code:String(i)}))
 rows.push({status:'doing',code:'5'},{status:'failed',code:'6'})
 assert.deepEqual(model.index(rows,rows.map(r=>({code:r.code,name:'자료구조'}))),[])
 assert.equal(model.select('backend',[{name:'데이터 분석'}],new Map()),undefined)
})
function onDevice(){
 const calls={destroyed:0,text:[],created:0}
 const data=Object.fromEntries([1,2,3,4,5].map(i=>['year'+i,{title:'개인화 목표 '+i,action:'실험 결과를 비교하고 문서로 정리하세요. 과제 '+i}]))
 const destroy=()=>{calls.destroyed++}
 const host={LanguageModel:{
  availability:async()=>'available',
  create:async()=>{calls.created++;return {destroy,prompt:async(text,options)=>{calls.prompt=text;calls.schema=options.responseConstraint;return JSON.stringify(data)}}}},
  Translator:{availability:async()=>'available',create:async()=>({destroy,translate:async s=>{calls.text.push(s);return s}})}}
 return {calls,data,host}
}
test('기기 지원 확인은 설치하지 않는다. 생성 결과만 명시적 저장 후 계정과 출력에 반영한다',async()=>{
 const {ctx,p,state}=fixture(),{calls,host}=onDevice()
 assert.equal(await ctx.detectCareer69({}),'unavailable')
 assert.equal(await ctx.detectCareer69(host),'ready')
 host.Translator.availability=async()=>'downloadable'
 assert.equal(await ctx.detectCareer69(host),'download')
 assert.equal(calls.created,0)
 state.profile.name='제외할이름'
 state.portfolio={role:'백엔드 개발',url:'https://example.test',note:'제외할회고'}
 const choice=ctx.careerSettings68(p),c=ctx.careerPlan68(p,choice)
 await ctx.startCareer69(p,c,host)
 assert.equal(calls.destroyed,3)
 assert.equal(calls.schema.required.length,5)
 assert.doesNotMatch(calls.prompt,/제외할이름|제외할회고|example.test/)
 assert.match(calls.prompt,/백엔드 개발/)
 assert.match(ctx.goalView(),/개인화 목표 5/)
 assert.doesNotMatch(ctx.exportView(),/개인화 목표 5/)
 assert.ok(ctx.saveCareer68(p,choice))
 assert.ok(validState(JSON.parse(ctx.saved)))
 assert.match(ctx.exportView(),/개인화 목표 5/)
 assert.doesNotMatch(ctx.printBody68(p,{career:false}),/개인화 목표/)
 assert.doesNotMatch(ctx.careerPreview68(p,{...choice,route:'research'}),/개인화 목표/)
})
test('미완성·중복·링크 포함 응답은 폐기하고 이미 저장된 내용은 보존한다',async()=>{
 const {ctx,p}=fixture(),choice=ctx.careerSettings68(p)
 const c=ctx.careerPlan68(p,choice),prior=structuredClone(p)
 for(const mutate of [d=>delete d.year3,d=>d.year2=d.year1,d=>d.year4.action='https://example.test']){
  const {data,host,calls}=onDevice()
  mutate(data)
  await ctx.startCareer69(p,c,host)
  assert.equal(calls.destroyed,3)
  assert.doesNotMatch(ctx.goalView(),/개인화 목표/)
  assert.deepEqual(p,prior)
 }
})
test('교외 공고는 분야가 일치하고 마감 전인 원문만 보여주며 인쇄와 생성 프롬프트에서는 제외한다',()=>{
 const {ctx}=fixture()
 const x={name:'백엔드 실습',type:'교육',url:'https://career.hansung.ac.kr/',org:'기관',eligibility:'대학생',end:'2099-01-01'}
 const home=files['src/home.js']
 const glue=home.slice(home.indexOf('const outsideRows17='),home.indexOf('function ranked17('))
 assert.ok(glue.includes('careerFeed69='))
 ctx.campusStore.data.externalFeed={rows:[x,{...x,name:'백엔드 마감',end:'2001-01-01'},{...x,name:'백엔드 제한',minStudy:80},{...x,name:'금융 강의'}].map((row,i)=>({...row,id:'HS'+(500+i),url:row.url+'ko/recruitment/activity/program/view/'+(500+i)}))}
 runInNewContext('(()=>{'+glue+'})()',ctx)
 const html=ctx.goalView()
 assert.match(html,/백엔드 실습/)
 assert.doesNotMatch(html,/백엔드 마감|백엔드 제한|금융 강의/)
 assert.doesNotMatch(ctx.exportView(),/백엔드 실습/)
})
test('다른 분야 로드맵의 두 번째 희망 직무는 진로 계획 저장 및 교외 공고 미리보기에서 유지된다',()=>{
 const {ctx,p}=fixture()
 p.career68={kind98:'split',area:'backend',area2:'design',goal2:'UX 디자이너',route:'work'}
 ctx.goal32=q=>q.aim
 ctx.metrics=()=>({earned:60,points:100,doneCodes:[]})
 const home=files['src/home.js']
 runInNewContext('(()=>{'+home.slice(home.indexOf('const outsideRows17='),home.indexOf('let more17='))+'})()',ctx)
 ctx.campusStore.data.externalFeed={rows:['백엔드 실습','백엔드 공모전','UX 공모전'].map((name,i)=>({
  name,type:'공모전',org:'기관',eligibility:'대학생',end:'2099-01-01',id:'HS'+(700+i),
  url:'https://career.hansung.ac.kr/ko/recruitment/activity/contest/view/'+(700+i)
 }))}
 assert.ok(ctx.saveCareer68(p,{goal:'백엔드 개발자',area:'backend',route:'work'}))
 const saved=JSON.parse(ctx.saved).plans.find(x=>x.id===p.id)
 assert.equal(saved.career68.kind98,'split')
 assert.equal(saved.career68.goal2,'UX 디자이너')
 assert.equal(saved.career68.area2,'design')
 assert.match(ctx.goalView(),/1트랙 백엔드 개발자/)
 assert.match(ctx.goalView(),/2트랙 UX 디자이너/)
 assert.doesNotMatch(ctx.exportView(),/UX 공모전/)
})
test('이력 기반 연차별 과제와 출력에 직무 요건을 연결하고 오래된 공고와 잘못된 링크를 제외한다',()=>{
 const {ctx}=fixture()
 const checked=new Date().toISOString()
 const blank={required:[],preferred:[],work:[]}
 const job={company:'사례기업',area:'backend',title:'Backend Engineer',checked,
  url:'https://job-boards.greenhouse.io/test/jobs/20',skills:{...blank,required:['Java'],preferred:['Docker']},
  certificates:{...blank,preferred:['SQLD']},location:'Seoul'}
 const cert={name:'정보처리기사',areas:['backend'],checked,org:'Q-Net',url:'https://www.q-net.or.kr/crf005.do?id=crf00503&jmCd=1320'}
 ctx.sample71={jobs:[job,{...job,company:'마감기업',expires:Date.now()-5000},{...job,company:'미검증',url:'javascript:alert(1)'},
  {...job,company:'다른직무',area:'finance'},{...job,company:'갱신실패',checked:'2020-01-01T00:00:00Z'}],certs:[cert],status:[]}
 runInNewContext('feed71=sample71',ctx)
 const html=ctx.goalView()
 assert.match(html,/사례기업 지원 요건 · Java/)
 assert.match(html,/사례기업 우대 · SQLD/)
 assert.match(html,/공식 자격 정보/)
 assert.doesNotMatch(html,/미검증|마감기업|다른직무|갱신실패/)
 assert.match(ctx.exportView(),/사례기업 지원 요건 · Java/)
 ctx.sample71.jobs=[]
 assert.match(ctx.goalView(),/선택 자격 · 정보처리기사/)
 assert.doesNotMatch(ctx.goalView(),/사례기업/)
})
test('기기 AI에는 기술 및 자격증 명칭만 추가하며 공고 원문과 기관명은 제외한다',async()=>{
 const {ctx,p}=fixture(),{host,calls}=onDevice(),c=ctx.careerPlan68(p,ctx.careerSettings68(p))
 c.market={skills:[{name:'PostgreSQL',level:'required',job:{title:'외부문장',company:'외부기업'}}],
  credential:{name:'CKA'},certs:[]}
 await ctx.startCareer69(p,c,host)
 assert.match(calls.prompt,/PostgreSQL/)
 assert.match(calls.prompt,/CKA/)
 assert.doesNotMatch(calls.prompt,/외부기업|외부문장/)
})
test('16개 분야의 각 진로 방향에 5년 진행 순서와 실습 예시 10개, 완료 기준이 표시된다',()=>{
 const {ctx,p}=fixture()
 const areas=runInNewContext('areas68.map(a=>a[0])',ctx)
 assert.equal(areas.length,16)
 const examples=new Set()
 for(const area of areas){
  const variants=new Set()
  for(const route of ['work','research','startup']){
   const c=ctx.careerPlan68(p,{area,route,goal:''})
   const html=ctx.steps68(c.steps,c)
   const years=ctx.journey74(c)
   assert.equal(new Set(years.map(y=>y.output)).size,5)
   assert.equal(years[0].prior,'')
   for(const [i,y] of years.entries()){
    assert.equal(y.route,route)
    assert.ok(html.includes(y.task)&&html.includes(y.decision))
    if(!i)continue
    assert.equal(y.prior,years[i-1].output)
    assert.ok(html.includes(i+'년차 결과물 · '+y.prior))
    assert.ok(html.includes(y.prior+' → '+y.output))
   }
   for(const period of ['1~3개월','4~9개월','10~12개월'])assert.equal(html.split(period).length,6)
   assert.equal((html.match(/class="phases73"/g)||[]).length,5)
   assert.equal((html.match(/<h4><span>/g)||[]).length,15)
   assert.equal((html.match(/class="check73"/g)||[]).length,5)
   const projects=[...html.matchAll(/<div><b>([^<]+)<\/b><p>([^<]+)<\/p>/g)]
   assert.equal(projects.length,10)
   for(const [,title,action] of projects){
    examples.add(title)
    assert.ok(action.length>20&&action.split('.').filter(s=>s.trim()).length>=2,title)
   }
   variants.add(html.match(/<h4><span>1<\/span>([^<]+)/)[1])
   assert.doesNotMatch(html,/undefined|null|class="exam73"/)
  }
  assert.equal(variants.size,3)
 }
 assert.equal(examples.size,160)
 assert.match(ctx.exportView(),/마지막 한 자리 예약/)
 assert.doesNotMatch(ctx.printBody68(p,{career:false}),/class="phases73"/)
})
test('시험은 검증한 출처와 직무에 맞게 한 번만 배치하고 갱신이 늦은 시험은 준비 목록에서 제외한다',()=>{
 const {ctx,p}=fixture(),checked=new Date().toISOString()
 ctx.sample73={jobs:[],certs:exams.map(row=>({...row,checked})),status:[]}
 runInNewContext('feed71=sample73',ctx)
 for(const exam of exams){
  const c=ctx.careerPlan68(p,{goal:'',area:exam.areas[0],route:'work'})
  const html=ctx.steps68(c.steps,c)
  assert.equal(html.split('선택 자격 · '+exam.name+' ↗').length,2,exam.name)
  assert.ok(html.includes(exam.url))
  assert.doesNotMatch(html,/공식 예시 문항을 풀고/)
 }
 ctx.sample73.certs.find(x=>x.id==='q1320').stale=true
 const report=ctx.exportView()
 assert.doesNotMatch(report,/정보처리기사|전산회계운용사2급|data-year73/)
 assert.match(report,/Associate Cloud Engineer/)
 assert.match(report,/AWS Certified Solutions Architect/)
})
test('선택한 분야가 희망 직무와 다를 때 기존 입력은 보관하고 선택한 분야로 계획과 출력을 통일한다',()=>{
 const {ctx,p,state}=fixture()
 const choice={area:'finance',route:'research',goal:'웹 서비스 기획과 백엔드 개발'}
 const original=structuredClone(p),html=ctx.careerPreview68(p,choice)
 assert.match(html,/직접 선택한 관심 분야/)
 assert.match(html,/금융·회계 관련 논문/)
 assert.match(html,/기업 공시 비교표 → 비용 증감 분석표/)
 assert.match(html,/논문과 후속 연구/)
 assert.doesNotMatch(html,/백엔드 개발 관련 논문|예약 API 시연본/)
 assert.deepEqual(p,original)
 assert.ok(ctx.saveCareer68(p,choice))
 assert.equal(state.profile.goal,choice.goal)
 assert.equal(p.aim,choice.goal)
 assert.match(ctx.exportView(),/기업 공시 비교표 → 비용 증감 분석표/)
 assert.doesNotMatch(ctx.exportView(),/data-year73|백엔드 개발 관련 논문/)
 const auto=ctx.careerPreview68(p,{...choice,area:''})
 assert.match(auto,/예약 API 시연본/)
 assert.doesNotMatch(auto,/기업 공시 비교표/)
})
test('상단의 5년 요약과 연차 이동은 상세 계획과 순서가 같고 인쇄에는 이동 버튼이 없다',()=>{
 const {ctx,p}=fixture(),preview=ctx.goalView(),report=ctx.printBody68(p,{career:true})
 assert.ok(preview.indexOf('class="jump73"')<preview.indexOf('class="journey74"'))
 const c=ctx.careerPlan68(p,ctx.careerSettings68(p))
 for(const [i,y] of ctx.journey74(c).entries()){
  assert.ok(preview.includes('data-year73="'+i+'"'))
  assert.ok(preview.includes(y.output)&&report.includes(y.output))
 }
 assert.match(preview,/5년 요약으로/)
 assert.doesNotMatch(report,/class="jump73"|data-year73/)
})
test('같은 이력과 진로 방향에서 분야명과 결과물 이름을 가려도 15개 단계의 본문이 서로 다르다',()=>{
 const {ctx,p}=fixture()
 const areas=runInNewContext('areas68.slice(0,-1).map(a=>a.slice(0,2))',ctx)
 assert.equal(areas.length,15)
 for(const route of ['work','research','startup']){
  const seen=Array.from({length:15},()=>new Set())
  for(const [area,label] of areas){
   const c=ctx.careerPlan68(p,{area,route,goal:''})
   const path=ctx.journey74(c)
   const hide=[label,...path.flatMap(y=>[y.output,y.name])]
   const html=ctx.steps68(c.steps,c)
   const blocks=[...html.matchAll(/<ol class="phases73"[^>]*>([\s\S]*?)<\/ol>/g)]
   assert.equal(blocks.length,5)
   const paragraphs=blocks.flatMap(m=>[...m[1].matchAll(/<p>([^<]+)<\/p>/g)].map(s=>s[1]))
   assert.equal(paragraphs.length,15)
   paragraphs.forEach((body,i)=>{
    const masked=hide.reduce((t,k)=>t.replaceAll(k,''),body)
    assert.ok(masked.length>20&&!seen[i].has(masked),[route,area,i,masked].join(' '))
    seen[i].add(masked)
   })
  }
 }
})
test('분야별 판단 기준과 연구 질문, 고객 문제가 서로 섞이지 않는다',()=>{
 const {ctx,p}=fixture()
 const show=(area,route='work')=>ctx.careerPreview68(p,{goal:'',area,route})
 assert.match(show('backend'),/좌석 수와 확정 건수/)
 assert.match(show('finance'),/연결·별도 재무제표/)
 assert.match(show('data'),/미래 값이 빈칸/)
 assert.match(show('design'),/시안 노출 순서/)
 assert.doesNotMatch(show('marketing'),/결산월|중복 예약|제어값/)
 assert.match(show('data','research'),/휴일 정보를 추가하면/)
 assert.match(show('data','startup'),/통근 차량 담당자/)
 assert.match(show('finance','research'),/일회성 비용을 분리/)
 assert.match(show('finance','startup'),/소형 매장 운영자/)
})
test('공동 개설 과목은 개설 트랙보다 실제 과목의 역량을 우선하고 관련 없는 포트폴리오는 제외한다',()=>{
 const name='웹프로그래밍',candidates=[{name}]
 const scores=new Map(model.index([{status:'done',grade:'A',code:'a'}],[{code:'a',name,credits:3}]))
 assert.equal(model.select('media',candidates,scores),undefined)
 assert.equal(model.select('circuit',candidates,scores),undefined)
 assert.equal(model.select('full',candidates,scores).skill,'화면 구현')
 assert.equal(model.select('media',[...candidates,{name:'영상편집'}],scores).name,'영상편집')
 const {ctx,p,state}=fixture()
 state.portfolio={role:'전기전자공학 회로설계',note:'임베디드 마이크로프로세서'}
 const c=ctx.careerPlan68(p,{goal:'영상편집',area:'media',route:'research'})
 assert.ok(!c.refs.some(row=>row[1]==='전기전자공학 회로설계'))
 const course={name:'세미나'},cache=new Map([[course.name,{skills:[],fields:[['media',0.73],['full',0.21]]}]])
 assert.equal(model.select('media',[course],cache).skill,'전공 응용')
 assert.equal(model.select('full',[course],cache),undefined)
})
function ground77(f,route='work',area='backend',jobs=[]){
 const {state,p}=f
 return careerContext(model,state,items,()=>({jobs,certs:[],status:[],busy:false}),{planId:p.id,area,route})
}
function jobs77(){
 const blank={required:[],preferred:[],work:[]}
 const job={company:'직무예시',title:'Backend Engineer',area:'backend',checked:new Date().toISOString(),
  url:'https://jobs.lever.co/example/00ee1111-1111-2222-3333-444444444444',certificates:blank,
  skills:{...blank,required:['Docker','SQL'],preferred:['Java'],work:['Redis']}}
 return [job,{...job,company:'과거',expires:Date.now()-10},{...job,company:'타직무',area:'archive'},
  {...job,company:'미확인',stale:true},{...job,url:'javascript:bad',company:'오류'}]
}
test('로그인한 활성 계획에 대해 완료한 이력과 최근 공고만 다시 조회',()=>{
 const f=fixture(),{state,p}=f
 const attempt=(req)=>careerContext(model,state,[],()=>({jobs:[],certs:[]}),req)
 assert.equal(attempt({planId:p.id+'x'}).status,409)
 assert.ok(attempt({planId:p.id,area:'__proto__',route:'work'}).error)
 const catalog=[{code:'a',name:'네트워크',credits:3},{code:'b',name:'데이터베이스',credits:3}]
 state.history=[{status:'done',code:'a',grade:'F'},{status:'doing',code:'b'}]
 state.outside17=[{name:'프로젝트 발표',done:false}]
 state.portfolio={role:'웹서버프로그래밍',note:'포트폴리오 메모 테스트용 비공개 텍스트'}
 const context=()=>careerContext(model,state,catalog,()=>({jobs:jobs77(),certs:[],status:[]}),{planId:p.id,route:'work',area:'backend'})
 const before=context()
 assert.deepEqual(before.refs.map(r=>r[0]),['프로젝트'])
 assert.equal(before.sequence[0],'extend')
 assert.doesNotMatch(JSON.stringify(before),/비공개|과거|미확인|타직무/)
 state.history[1].status='done'
 assert.equal(context().refs[0][1],'데이터베이스')
})
test('모든 분야와 진로 방향에서 연차·실습·인계가 연결되고 재요청하면 내용이 바뀐다',()=>{
 const f=fixture(),{ctx,p}=f
 for(const area of runInNewContext('areas68.map(a=>a[0])',ctx)){
  for(const route of ['work','research','startup']){
   const c=ctx.careerPlan68(p,{area,route,goal:''}),data=ground77(f,route,area)
   const fresh=old=>ctx.snapshot77(c,data,ctx.anchors77(c,data,old,()=>0.4),false)
   const first=fresh(),second=fresh(first)
   assert.equal(ctx.validPlan77(first),true)
   assert.match(ctx.source69(c,first),/일치 공고 없음/)
   for(const [i,y] of second.years.entries()){
    assert.notEqual(y.task,first.years[i].task)
    assert.notEqual(y.method,first.years[i].method)
    if(i)assert.equal(y.prior,second.years[i-1].output)
   }
   const damaged=structuredClone(first)
   damaged.years[1].prior='없음'
   assert.equal(ctx.validPlan77(damaged),false)
  }
 }
})
test('빠른 추천은 매번 서버를 조회하고 생성 시점의 공고와 전체 계획을 명시적으로 저장하고 인쇄한다',async()=>{
 const f=fixture(),{ctx,p,state}=f,choice=ctx.careerSettings68(p,true),c=ctx.careerPlan68(p,choice)
 let count=0
 ctx.campusStore.flush=async()=>{}
 ctx.campusStore.request=async(name,body)=>{
  assert.equal(name,'career-context')
  assert.equal(body.planId,p.id)
  count++
  return ground77(f,'work','backend',jobs77())
 }
 const saved=JSON.stringify(state)
 await ctx.startFresh77(p,c,'fresh')
 const first=ctx.selectedCareer69(p,c,true)
 assert.equal(first?.engine,'rank')
 assert.equal(JSON.stringify(state),saved)
 assert.match(ctx.goalView(),/생성 당시 공고 · 직무예시/)
 assert.doesNotMatch(ctx.goalView(),/생성 당시 공고 · 오류/)
 assert.doesNotMatch(ctx.exportView(),/직무예시/)
 await ctx.startFresh77(p,c,'fresh')
 const second=ctx.selectedCareer69(p,c,true)
 assert.equal(count,2)
 assert.notEqual(first.years[2].task,second.years[2].task)
 assert.ok(ctx.saveCareer68(p,choice))
 assert.ok(validState(JSON.parse(ctx.saved)))
 const report=ctx.printBody68(p,{career:true})
 assert.match(report,/직무예시/)
 assert.ok(report.includes(second.years[2].task))
 assert.ok(!report.includes(first.years[2].task))
})
test('기기 생성은 최소한의 역량만 사용하고 매년 받는 실습을 검증하며 중단 시 워커를 해제한다',async()=>{
 const f=fixture(),{ctx,p}=f,c=ctx.careerPlan68(p,ctx.careerSettings68(p)),data=ground77(f,'work','backend',jobs77())
 data.refs.push(['이수','비공개과목명','문제 해결'])
 const path=ctx.anchors77(c,data)
 let count=0,closed=0
 const worker={postMessage({prompt}){
  if(!prompt)return this.onmessage({data:{ready:true}})
  assert.doesNotMatch(prompt,/비공개|직무예시|greenhouse|lever\.co/)
  count++
  const answer=[1,1,1,2,2,3,1,3,2,2,4,6,2,5,7]
  this.onmessage({data:{answer}})
 },terminate(){closed++}}
 const run=s=>ctx.onDevice77(c,data,path,null,s,()=>{},()=>worker)
 await run(new AbortController().signal)
 const result=ctx.snapshot77(c,data,path,true)
 assert.equal(result.engine,'qwen')
 assert.equal(count,1)
 assert.equal(result.written,5)
 assert.equal(closed,1)
 assert.ok(result.years.every(y=>y.generated&&y.choice.length===3))
 assert.ok(result.years.slice(1).every((y,i)=>y.prep.includes(result.years[i].topic)))
 const restored=structuredClone(result)
 restored.written='<b>5</b>'
 assert.equal(ctx.validPlan77(restored),false)
 assert.equal(new Set(result.years.map(y=>y.method)).size,5)
 assert.equal(new Set(result.years.map(y=>y.decision)).size,5)
 assert.ok(result.years.every(y=>y.job?.company==='직무예시'))
 const answer=result.years.flatMap(y=>y.choice)
 for(const raw of ['문자열',[],[...answer,0],answer.slice(0,12),Array(15).fill(1),[4,...answer.slice(1)]]){
  assert.throws(()=>ctx.decisions80(raw,[]))
 }
 assert.throws(()=>ctx.decisions80(answer,result.years.map(y=>y.choice)))
 assert.throws(()=>ctx.decisions80(answer,result.years.map(y=>[y.choice[0],0,0])))
 assert.throws(()=>ctx.decisions80([...answer.slice(0,14),answer[2]],[]))
 assert.doesNotMatch(JSON.stringify(result),/https?:\/\/example\.test|<script>/)
 const ac=new AbortController()
 worker.postMessage=()=>ac.abort()
 await assert.rejects(run(ac.signal))
 assert.equal(closed,2)
})
test('기기 워커는 5개 연차마다 과제·접근법·검증 순서만 생성하고 이전 방법의 반복을 막는다',async()=>{
 const script=readFileSync(new URL('../career-local.js',import.meta.url),'utf8')
 const messages=[],scope={self:{},postMessage:value=>messages.push(value)}
 const tokenizer=()=>({input_ids:{dims:[1,2]}})
 tokenizer.encode=s=>[Number(s)+10]
 const fake={tokenizer,model:{generate:async({logits_processor:list,max_new_tokens:n})=>{
  const ids=[0n,0n]
  for(let i=0;i<n;i++){
   const scores={data:new Float32Array(100)}
   scores.data[99]=99
   list[0]([ids],scores)
   const key=scores.data.indexOf(Math.max(...scores.data))
   assert.ok(key>=11&&key<=17)
   ids.push(BigInt(key))
  }
  return {tolist:()=>[ids]}
 }}}
 Object.assign(scope,{fake,proc:Array})
 runInNewContext(script+'\ngenerator=fake;LogitsProcessorList=proc',scope)
 const previous=Array(5).fill([1,1,1])
 await scope.self.onmessage({data:{prompt:'진로 계획',previous}})
 assert.deepEqual(messages.map(x=>x.year).filter(Boolean),[1,2,3,4,5])
 assert.deepEqual(Array.from(messages.at(-1).answer),[2,2,2,2,3,3,2,4,4,2,5,5,2,6,6])
})
