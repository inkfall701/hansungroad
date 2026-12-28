import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {activeExternal,parseExternal,deadline,nextCheck,validLink} from '../external-activities.mjs'
import {validState} from '../spaces.mjs'
import {weeklyBrowser29} from '../ui12/weekly-model.mjs'
import seed from '../external-activities.json' with {type:'json'}
const now=Date.parse('2026-12-27T00:00:00+09:00')
const link=(id,title,posted='12-24')=>'<a class="tab-text" href="/ko/recruitment/activity/program/view/'+id+'"><span class="tit">'+title+'</span><span class="date">'+posted+'</span></a>'
test('외부 공고는 학교 첫 화면의 원문 링크와 제목 내 마감일만 사용한다',()=>{
 const html=link(24630,'[현대] AI 인사이트 캠퍼스 2기 교육생 모집 안내 (~12/27)')+
  link(34567,'[주최] 웹 개발 해커톤 (~1/4, 14:00)')+link(34567,'[주최] 웹 개발 해커톤 (~1/4, 14:00)')+
  link(24620,'[기관] 상충하는 마감일 (~1/2)')+link(24627,'[기관] 상충하는 연도 (~1/31)')+
  link(34568,'[기관] 교육 (1/18~1/20,총10시간)')+link(34569,'[기관] 종료 (~12/26)')+
  link(34570,'[기관] 날짜 오류 (~2/30)')+link(34571,'[기관] 외부 링크 (~1/3)').replace('/ko/','https://example.com/ko/')
 const rows=activeExternal(parseExternal(html,now),now)
 assert.deepEqual(rows.map(x=>x.id),['HS24630','HS34567'])
 assert.equal(rows[1].end,'2027-01-04T14:00')
 assert.equal(rows[1].type,'해커톤')
 assert.equal(rows[1].org,'주최')
 assert.equal(activeExternal(rows,Date.parse('2027-01-04T14:00:00+09:00')).length,0)
 assert.throws(()=>parseExternal('<html>일시 점검</html>',now))
 assert.equal(activeExternal(seed.rows,now).length,14)
 assert.equal(activeExternal(seed.rows,Date.parse('2027-03-01T00:00:00+09:00')).length,0)
 assert.ok(seed.rows.every(x=>validLink(x.id,x.url)))
})
test('한국 시간 오전 6시에 갱신하며 마감 시각과 날짜를 구별한다',()=>{
 assert.equal(nextCheck(now),now+6*3600000)
 assert.equal(nextCheck(now+6*3600000),now+30*3600000)
 assert.equal(deadline('2026-12-27'),now+86400000-1)
 assert.equal(deadline('2026-12-27T14:00'),now+14*3600000)
 assert.ok(Number.isNaN(deadline('2026-12-27T25:00')))
})
function view(){
 const p={id:'p',name:'진로 계획',tracks:['웹공학','기업경영'],entries:[],leave:[6]}
 const state={profile:{studyTerm:4.5,entry:2025,current:4.5},setupDone:true,history:[],plans:[p],active:'p'}
 const listeners={},toasts=[],panel={}
 let modal='',writes=0
 const ctx={state,plan:()=>p,goal32:()=> 'AI 서비스 개발',catalog:{a:{cr:3,name:'자료 분석'}},metrics:()=>({doneCodes:['a']}),
  go:()=>'',esc:String,campusStore:{data:{externalFeed:seed},flush:async()=>{}},page:'outside',existingActivityButton39:()=>'',EXTERNAL_CATEGORIES:[],
  calendarLabel:t=>'학기 '+t,ALL_TERMS:[3,4,4.5,5,5.5,6],planBlocked:(p,t)=>p.leave.includes(t),visibleTerm13:(t,c,b)=>t>=c&&!b,
  save:()=>{writes++;return true},render(){},closeModal(){},showModal:(_,s)=>modal=s,toast:s=>toasts.push(s),confirm:()=>true,
  document:{addEventListener:(k,f)=>(listeners[k]??=[]).push(f),querySelector:s=>s==='.out17-ideas'?panel:null}}
 const file=readFileSync(new URL('../ui11/outside.js',import.meta.url),'utf8')
 runInNewContext('Date.now=()=>'+now+';\n'+file,ctx)
 const click=(out17,ref,index)=>listeners.click.forEach(fn=>fn({target:{closest:()=>({dataset:{out17,ref,index}})}}))
 const submit=(ref,term,plan='p')=>listeners.submit.forEach(fn=>fn({target:{id:'external-plan17',matches:()=>false,dataset:{ref,plan},elements:{term:{value:term}}},preventDefault(){}}))
 return {p,state,ctx,click,submit,panel,modal:()=>modal,writes:()=>writes}
}
test('진로와 학기에 맞는 실공고를 3개씩 보여 주고 닫으면 첫 세 건이 남는다',()=>{
 const {p,state,ctx,click,panel}=view(),initial=ctx.outside17()
 assert.match(initial,/진로 맞춤 교외활동/)
 assert.doesNotMatch(initial,/활동 아이디어|HS24588|HS24633/)
 assert.equal((initial.match(/<article>/g)||[]).length,3)
 assert.match(initial,/공고 원문/)
 click('more')
 assert.ok((panel.innerHTML.match(/<article>/g)||[]).length>3)
 assert.match(panel.innerHTML,/닫기/)
 click('more')
 assert.equal((panel.innerHTML.match(/<article>/g)||[]).length,3)
 state.profile.studyTerm=4
 const all={rows:[seed.rows.find(x=>x.id==='HS24589')]}
 assert.equal(ctx.ranked17(p,[],all).length,0)
 state.profile.studyTerm=4.5
 assert.equal(ctx.ranked17(p,[],all).length,1)
 state.profile.studyTerm=7
 assert.ok(ctx.ranked17(p,[]).some(x=>x.id==='HS24588'))
 const first=ctx.ranked17(p,[])[0]
 assert.ok(!ctx.ranked17(p,[{name:first.name}]).some(x=>x.id===first.id))
 assert.equal(ctx.ranked17(p,[],seed,deadline('2027-03-01')).length,0)
})
test('서로 다른 희망 직무에 맞는 공고를 하나씩 우선 노출하고 공동 공고와 중복·제한을 처리한다',()=>{
 const {p,ctx}=view()
 p.aim='반도체 엔지니어'
 p.tracks=['전자','시각디자인']
 p.career68={area:'circuit',kind98:'split',area2:'design',goal2:'UX 디자이너'}
 p.job35='회계'
 const make=(name,i)=>({name,id:'HS'+(100+i),type:'공모전',end:'2027-01-02',
  url:'https://career.hansung.ac.kr/ko/recruitment/activity/contest/view/'+(100+i)})
 const rows=['반도체 과정','반도체 프로젝트','UX 공모전','반도체 UX 공모전','회계 공모전'].map(make)
 const ranked=(list,records=[])=>Array.from(ctx.ranked17(p,records,{rows:list}))
 const rankedList=ranked([...rows.slice(0,3),rows[4]])
 assert.deepEqual(rankedList.map(x=>x.name),['반도체 과정','UX 공모전','반도체 프로젝트'])
 assert.equal(rankedList[0].why,'1트랙 반도체 엔지니어')
 assert.equal(rankedList[1].why,'2트랙 UX 디자이너')
 const joint=ranked([...rows,rows[3]])
 assert.deepEqual(joint.filter(x=>x.featured).map(x=>x.why),['1트랙 반도체 엔지니어 · 2트랙 UX 디자이너'])
 assert.equal(joint.filter(x=>x.id===rows[3].id).length,1)
 assert.deepEqual(ranked([rows[0],rows[2],{...rows[3],minStudy:7},{...rows[1],end:'2025-01-01'},
  {...rows[4],url:'https://example.com/'}],[{name:'옛 제목',externalId:rows[2].id}]).map(x=>x.id),[rows[0].id])
 p.career68.kind98='same'
 assert.ok(ranked(rows).every(x=>!x.why.includes('2트랙')))
 const q={...p,aim:'UX 디자이너',career68:{kind98:'same',area:'design'},tracks:['시각디자인','']}
 assert.equal(ctx.ranked17(q,[],{rows})[0].why,'UX 디자이너')
 assert.equal(ctx.ranked17(p,[],{rows})[0].why,'반도체 엔지니어')
})
test('교외활동을 선택한 계획과 학기에만 저장하고 이수내역, 포인트 및 교과목은 변경하지 않는다',()=>{
 const {p,state,ctx,click,submit,modal,writes}=view(),ref='BDAI2027'
 const before=structuredClone(state)
 click('plan',ref)
 assert.match(modal(),/배치 학기/)
 assert.doesNotMatch(modal(),/value="6"|value="3"/)
 submit(ref,6);submit(ref,5,'other');submit('HS24588',5)
 assert.equal(writes(),0)
 submit(ref,5.5);submit(ref,4.5)
 assert.equal(writes(),1)
 assert.equal(p.external17[0].term,5.5)
 assert.match(ctx.roadActivities17(p,5.5),/Vision AI 해커톤/)
 assert.equal(ctx.roadActivities17(p,5),'')
 assert.equal(validState(state),true)
 assert.equal(validState({...state,plans:[{...p,external17:[{...p.external17[0],url:'javascript:alert(1)'}]}]}),false)
 assert.equal(validState({...state,plans:[{...p,external17:[...p.external17,...p.external17]}]}),false)
 click('unplan',ref)
 assert.equal(p.external17.length,0)
 delete p.external17
 assert.deepEqual(state,before)
})
test('로드맵의 교외활동은 계정의 현재 계획에서만 한 번 표시되고 날짜를 넣으면 해당 주 시간표에 나타난다',()=>{
 const {p,state,ctx,submit,click,modal}=view(),ref='BDAI2027'
 submit(ref,4.5);submit(ref,4.5)
 assert.match(ctx.outside17(),/참여 중 <span>1<\/span>[\s\S]+Vision AI 해커톤[\s\S]+로드맵 연동/)
 const restored=JSON.parse(JSON.stringify(state)),p2=restored.plans[0]
 const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url),'utf8'))
 const home=files['src/home.js'],part=home.slice(home.indexOf('const outsideRows17='),home.indexOf('function ranked17('))
 const link=home.split('\n').find(l=>l.startsWith('linkedExternal63='))
 const listeners={},panel={},views={}
 let form='',active=p2
 const env={state:restored,plan:()=>active,workspaceViews:views,sourceAttempts:()=>[],location:{protocol:'file:'},page:'home',
  calendarLabel:ctx.calendarLabel,heading:name=>name,go:()=>'',currentLine:()=>'',showModal:(_,body)=>form=body,closeModal(){},
  toast(){},persist:()=>true,confirm:()=>true,document:{getElementById:()=>panel,addEventListener:(k,f)=>listeners[k]=f}}
 runInNewContext('Date.now=()=>'+now+';let linkedExternal63;\n'+part+'\n'+link+'\n'+weeklyBrowser29()+'\n;'+home.slice(home.indexOf('// Weekly schedule stays')),env)
 env.page='timetable'
 const html=views.timetable()
 assert.match(html,/일정 미정 교외활동.*Vision AI 해커톤.*학기 4.5/)
 assert.equal((html.match(/Vision AI 해커톤/g)||[]).length,1)
 active={...p2,id:'second',external17:[]}
 assert.doesNotMatch(views.timetable(),/Vision AI 해커톤/)
 active=p2
 const tap=dataset=>listeners.click({target:{closest:()=>({dataset})}})
 tap({w29:'external',code29:'ext.'+ref})
 assert.match(form,/value="교외활동" selected/)
 assert.match(form,/name="date"[^>]+value=""/)
 assert.match(form,/name="title"[^>]+Vision AI 해커톤/)
 const row={kind:'교외활동',programId:'ext.'+ref,title:p2.external17[0].name,start:'13:00',end:'14:00',date:'2027-01-08',note:''}
 const elements=Object.fromEntries(Object.entries(row).map(([k,value])=>[k,{value}]))
 const save=()=>listeners.submit({preventDefault(){},target:{id:'week-event29',dataset:{plan:p2.id,id:''},elements}})
 save();save()
 assert.equal(restored.weekly29.events.length,1)
 assert.ok(validState(restored))
 assert.match(panel.outerHTML,/2027.01.04.*w29-block outside.*Vision AI 해커톤/)
 assert.doesNotMatch(panel.outerHTML,/일정 미정 교외활동/)
 tap({w29:'prev'})
 assert.doesNotMatch(panel.outerHTML,/Vision AI 해커톤/)
 restored.weekly29.events=[]
 assert.match(views.timetable(),/일정 미정 교외활동/)
 click('unplan',ref)
 assert.match(ctx.outside17(),/참여 중 <span>0/)
 assert.equal(state.outside17,undefined)
 assert.equal(state.history.length,0)
})
test('교외활동 완료 기록과 직접 쓴 메모는 계획을 빼도 유지된다',()=>{
 const {p,state,ctx,submit,click}=view()
 ctx.$=()=>null
 submit('BDAI2027',4.5)
 click('toggle','',0)
 assert.equal(state.outside17.length,1)
 assert.equal(state.outside17[0].done,true)
 assert.equal(state.outside17[0].link17,undefined)
 state.outside17[0].notes=['문제','역할','성과']
 assert.match(ctx.outside17(),/참여 중 <span>0/)
 const snapshot=structuredClone(state.outside17)
 click('unplan','BDAI2027')
 assert.equal(p.external17.length,0)
 assert.deepEqual(structuredClone(state.outside17),snapshot)
 assert.match(ctx.outside17(),/완료한 활동 <span>1/)
})
