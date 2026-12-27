import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {material,describe} from '../school.mjs'
import {showcase} from '../showcase.mjs'
import {validState} from '../spaces.mjs'
const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url)))
const work=files['src/workspace.js']
const source=work.slice(work.indexOf('function goalView()'),work.indexOf('const workspaceViews='))
const items=material().map(describe)
const ids=new Set('XP14067 XP14130 XP14097 XP14100 XP14239 XP14073 XP14215 XP14238 XP14289'.split(' '))
const catalog=Object.fromEntries([...items.map(x=>[x.code,{name:x.name,cr:x.credits}]),...[...ids].map(id=>[id,{name:id,cr:0}])])
function fixture(n=0){
 const listeners={},fields={},state=showcase(n,items,ids)
 const ctx={state,page:'goal',catalog,plan:()=>state.plans.find(p=>p.id===state.active),storageDamage:false,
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
test('비교안 저장은 대표 계획의 목표와 출력을 바꾸지 않는다',()=>{
 const {ctx,state,p,listeners}=fixture()
 const other={...structuredClone(p),name:'두 번째 계획',id:'second'}
 state.plans.push(other)
 state.active=other.id
 assert.equal(ctx.saveCareer68(p,{goal:'잘못된 수정'}),false)
 assert.ok(ctx.saveCareer68(other,{goal:'공공 서비스',area:'public',route:'startup'}))
 assert.equal(state.profile.goal,p.aim)
 assert.match(ctx.exportView(),/첫 API 배포/)
 listeners.change({target:{id:'choose68',value:'active'}})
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
