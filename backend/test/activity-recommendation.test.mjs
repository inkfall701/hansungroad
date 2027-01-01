import assert from 'node:assert/strict'
import {test} from 'node:test'
import {runInNewContext} from 'node:vm'
import {readFileSync} from 'node:fs'
import {rankActivities,analyzeSchedule,activityDeadline,activityDay,activityTags,recommendationBrowser170,RECOMMENDATION_WEIGHTS} from '../ui12/recommendation-engine.mjs'
import {weeklyRows29,weeklyBrowser29} from '../ui12/weekly-model.mjs'

const now=Date.parse('2027-01-01T12:00:00+09:00')
const lesson=(overrides={})=>({id:'C1',title:'웹프로그래밍',day:0,start:540,end:720,from:'2027-01-01',to:'2027-06-30',kind:'class',...overrides})
const activity=(id,overrides={})=>({id,name:'웹 개발 스터디',category:'교내 비교과',scheduleType:'fixed',schedule:[{date:'2027-01-07',start:'10:00',end:'11:00'}],deadline:'2027-01-10',tags:['웹','자료구조'],tracks:['모바일소프트웨어'],points:50,...overrides})
const context=(overrides={})=>({now,classes:[lesson()],events:[],courses:[{id:'C1',name:'웹프로그래밍',status:'doing'},{id:'C2',name:'자료구조',status:'done'}],careerKeywords:['웹','자료구조'],tracks:['모바일소프트웨어'],missingPoints:50,missingAreas:[],currentCredits:15,completedIds:[],dismissedIds:[],tagPreferences:{},grade:3,...overrides})
const freeze=v=>{if(v&&typeof v==='object'){Object.freeze(v);for(const child of Object.values(v))freeze(child)}return v}

test('공강 활동이 동일한 수업 충돌 활동보다 먼저 오고 과목과 겹친 시각·분을 설명한다',()=>{
 const rows=rankActivities([activity('clash',{schedule:[{date:'2027-01-04',start:'10:00',end:'11:00'}]}),activity('free')],context())
 const [free,clash]=rows
 assert.equal(free.item.id,'free');assert.equal(free.score,100)
 assert.match(free.reasons.join(' '),/목요일 공강과 맞음/)
 assert.match(free.reasons.join(' '),/웹프로그래밍·자료구조 연관/)
 assert.match(free.reasons.join(' '),/비교과 포인트 보완/)
 assert.equal(clash.score,70);assert.equal(clash.breakdown.schedule,0)
 assert.equal(clash.conflict.minutes,60);assert.equal(clash.conflict.hasClassConflict,true)
 assert.deepEqual(clash.conflict.items[0],{id:'C1',title:'웹프로그래밍',kind:'class',date:'2027-01-04',day:0,start:600,end:660,minutes:60})
 assert.match(clash.reasons[0],/수업과 1시간 겹침.*웹프로그래밍/)
 assert.equal(clash.scheduleFit.available,false)
})
test('시간표가 비면 30점을 남은 네 항목에 재정규화하고 시간표 확인 전 공강을 보장하지 않는다',()=>{
 const row=rankActivities([activity('a')],context({classes:[]}))[0]
 assert.equal(row.effectiveWeights.schedule,0)
 assert.equal(row.breakdown.schedule,0);assert.equal(row.score,100)
 assert.ok(Math.abs(row.effectiveWeights.courses-25/70*100)<1e-9)
 assert.equal(row.scheduleFit.available,false);assert.equal(row.conflict,null)
 assert.doesNotMatch(row.reasons.join(' '),/공강과 맞음|겹치지 않음/)
 assert.equal(Object.values(row.breakdown).reduce((a,b)=>a+b,0),row.score)
})
test('한국 시간 날짜 마감을 하루 끝까지 포함하고 지난 마감·완료·관심 없음 활동을 제외한다',()=>{
 const at=Date.parse('2027-01-01T23:59:00+09:00')
 const rows=rankActivities([activity('today',{deadline:'2027-01-01'}),activity('expired',{deadline:'2026-12-31'}),activity('timed',{deadline:'2027-01-01T23:58'}),activity('done'),activity('dismissed'),activity('closed',{closed:true})],context({now:at,completedIds:['done'],dismissedIds:['dismissed']}))
 assert.deepEqual(rows.map(r=>r.item.id),['today'])
 assert.equal(activityDeadline('2027-01-01'),Date.parse('2027-01-01T23:59:59.999+09:00'))
 assert.equal(activityDeadline('2027-01-01T12:00'),Date.parse('2027-01-01T03:00Z'))
 assert.equal(activityDay(Date.parse('2026-12-31T16:00Z')),'2027-01-01')
 assert.equal(activityDeadline('2027-02-30'),null)
 assert.equal(activityDeadline('2027-01-01T25:00'),null)
})
test('등록된 다른 활동과의 충돌을 감점하고 자신의 시간표 연결·중복 행은 제외한다',()=>{
 const a=activity('a'),event={id:'e1',activityId:'b',title:'학과 스터디',date:'2027-01-07',start:630,end:690}
 const self={...event,id:'e2',programId:'ext.a',activityId:undefined,title:'본인 활동'}
 const row=rankActivities([a],context({classes:[],events:[event,{...event},self]}))[0]
 assert.ok(row.effectiveWeights.schedule>0)
 assert.equal(row.conflict.items.length,1);assert.equal(row.conflict.minutes,30)
 assert.equal(row.conflict.hasClassConflict,false);assert.equal(row.conflict.hasActivityConflict,true)
 assert.match(row.reasons[0],/담은 활동과 30분 겹침/)
 assert.equal(row.breakdown.schedule,3)
 const onlySelf=analyzeSchedule(a,context({classes:[],events:[self]}))
 assert.equal(onlySelf.conflict,null)
})
test('시간 미정과 비대면을 공강 확정으로 취급하지 않고 비대면 고정 세션의 충돌을 검사한다',()=>{
 for(const scheduleType of [undefined,'fixed','online','weekend']){
  const row=rankActivities([activity('a',{schedule:undefined,scheduleType})],context())[0]
  assert.equal(row.scheduleFit.available,false)
  assert.doesNotMatch(row.reasons.join(' '),/공강과 맞음|겹치지 않음/)
 }
 assert.equal(analyzeSchedule(activity('a',{scheduleType:'online',schedule:[{date:'2027-01-04',start:'10:00',end:'11:00'}]}),context()).conflict.minutes,60)
 const flexible=analyzeSchedule(activity('a',{scheduleType:'flexible',schedule:undefined}),context())
 assert.equal(flexible.scheduleFit.available,true);assert.match(flexible.reasons[0],/자율 참여/)
 const partial=analyzeSchedule(activity('a',{schedule:[{date:'2027-01-07',start:'10:00',end:'11:00'},{date:'2027-01-08'}]}),context())
 assert.equal(partial.scheduleFit.available,false)
})
test('학기 경계와 실제 날짜·요일을 확인하고 맞닿은 시간 및 과거 일정은 충돌하지 않는다',()=>{
 const expiredClass=context({classes:[lesson({to:'2027-01-03'})]})
 assert.equal(analyzeSchedule(activity('a',{schedule:[{date:'2027-01-04',start:'10:00',end:'11:00'}]}),expiredClass).conflict,null)
 assert.equal(analyzeSchedule(activity('a',{schedule:[{date:'2027-01-04',start:'12:00',end:'13:00'}]}),context()).conflict,null)
 assert.equal(analyzeSchedule(activity('a',{schedule:[{date:'2026-12-28',start:'10:00',end:'11:00'}]}),context()).conflict,null)
 const explicit=analyzeSchedule(activity('a',{schedule:[{date:'2027-01-04',day:3,start:'10:00',end:'11:00'}]}),context())
 assert.equal(explicit.conflict.items[0].day,0)
 const noMonday=activity('a',{schedule:[{day:0,start:600,end:660,from:'2027-01-05',to:'2027-01-06'}]})
 assert.equal(analyzeSchedule(noMonday,context()).conflict,null)
})
test('반복 수업의 겹친 시간을 학기 전체로 부풀리지 않고 동시에 겹치는 분은 한 번만 센다',()=>{
 const a=activity('a',{schedule:[{day:0,start:540,end:660,from:'2027-01-01',to:'2027-05-31'}]})
 const c=context({classes:[lesson({end:630}),lesson({id:'C2',title:'자료구조',start:600,end:660})]})
 const info=analyzeSchedule(a,c)
 assert.equal(info.conflict.items.length,2)
 assert.equal(info.conflict.minutes,120)
 assert.deepEqual([...new Set(info.conflict.items.map(x=>x.date))],['2027-01-04'])
})
test('겨울학기 1월 1일 휴일은 개인시간표와 추천 모두 수업 충돌에서 제외하고 다음 주 수업은 유지한다',()=>{
 const at=Date.parse('2027-01-01T08:00:00+09:00'),p={id:'plan-a',entries:[{code:'DSA',term:4.5}],leave:[]}
 const c={planId:p.id,year:2026,term:'WINTER',code:'DSA',title:'자료구조',source:'school',raw:'금 1-2M',section:'01',mode:'주',from:'2026-12-21',to:'2027-01-12'}
 const state={active:p.id,setupDone:true,profile:{current:4.5},history:[{code:'DSA',term:4.5,status:'doing'}],plans:[p],weekly29:{classes:[c],events:[]}}
 const ctx={state,plan:()=>p,catalog:{DSA:{cr:3,name:'자료구조'}},ALL_TERMS:[4.5],status:()=> 'doing',sourceAttempts:()=>[],
  year12:()=>2026,term12:()=> 'WINTER',workspaceViews:{},NOTICE_ROWS:[],location:{protocol:'file:'},page:'home',
  document:{hidden:false,addEventListener(){}},render(){}}
 const weekly=runInNewContext('Date.now=()=>'+at+';\n'+weeklyBrowser29()+'\n'+readFileSync(new URL('../ui12/weekly.js',import.meta.url),'utf8')+'\nopenCourse58.activityContext170()',ctx)
 assert.deepEqual(JSON.parse(JSON.stringify(weekly.classes[0].excludedDates)),['2026-12-25','2027-01-01'])
 const visual=weeklyRows29('2026-12-28',[c],[],[])
 assert.equal(visual.rows.filter(r=>r.date==='2027-01-01').length,0)
 const on=date=>activity('holiday',{schedule:[{date,start:'10:00',end:'11:00'}]})
 assert.equal(analyzeSchedule(on('2027-01-01'),{now:at,classes:weekly.classes}).conflict,null)
 assert.equal(analyzeSchedule(on('2027-01-08'),{now:at,classes:weekly.classes}).conflict.minutes,60)
 const repeated=activity('repeated',{schedule:[{day:4,start:600,end:660,from:'2027-01-01',to:'2027-01-12'}]})
 assert.equal(analyzeSchedule(repeated,{now:at,classes:weekly.classes}).conflict.items[0].date,'2027-01-08')
})
test('과목 제목·키워드와 진로·트랙 일치도, 실제 포인트 부족을 각각 반영한다',()=>{
 const a=activity('related'),b=activity('unrelated',{name:'외국어 회화',tags:['영어'],tracks:['글로벌비즈니스'],points:null})
 const [related,unrelated]=rankActivities([b,a],context())
 assert.equal(related.item.id,'related')
 assert.equal(related.breakdown.courses,25);assert.equal(related.breakdown.career,20);assert.equal(related.breakdown.gaps,15)
 assert.equal(unrelated.breakdown.courses,0);assert.equal(unrelated.breakdown.career,0);assert.equal(unrelated.breakdown.gaps,0)
 const zero=rankActivities([a],context({missingPoints:0}))[0]
 assert.equal(zero.breakdown.gaps,0);assert.doesNotMatch(zero.reasons.join(' '),/포인트 보완/)
 const unknown=rankActivities([a],context({missingPoints:null}))[0]
 assert.equal(unknown.breakdown.gaps,0)
 const area=rankActivities([activity('lang',{category:'자격증·어학',tags:['영어'],areas:['어학'],points:null})],context({missingPoints:0,missingAreas:['어학']}))[0]
 assert.equal(area.breakdown.gaps,15)
 assert.match(area.reasons.join(' '),/어학 영역 준비/)
})
test('AI·웹 등 짧은 의미 태그는 인식하고 영어 단어의 일부를 AI로 오인하지 않는다',()=>{
 assert.deepEqual(activityTags({tags:['AI','Web']}),['인공지능','웹'])
 const row=rankActivities([activity('ai',{tags:['AI'],tracks:[]})],context({courses:[{name:'인공지능',status:'doing'}],careerKeywords:['AI'],tracks:[]}))[0]
 assert.equal(row.breakdown.courses,25);assert.equal(row.breakdown.career,20)
 const unrelated=rankActivities([activity('ai',{tags:['AI'],tracks:[]})],context({courses:[{name:'training',status:'done'}],careerKeywords:[],tracks:[]}))[0]
 assert.equal(unrelated.breakdown.courses,0)
})
test('관심 없음의 유사 태그 선호도를 즉시 반영하면서 입력을 수정하지 않는다',()=>{
 const a=activity('a'),b=activity('b',{tags:['자료구조'],name:'자료구조 심화'})
 const input=freeze([a,b]),base=freeze(context()),feedback=freeze(context({dismissedIds:['removed'],tagPreferences:{웹:-1}}))
 const original=JSON.stringify({input,base,feedback})
 const before=rankActivities(input,base),after=rankActivities(input,feedback)
 const prior=before.find(x=>x.item.id==='a'),penalized=after.find(x=>x.item.id==='a')
 assert.ok(penalized.score<prior.score);assert.equal(after[0].item.id,'b')
 assert.equal(penalized.preferenceMultiplier,0.88)
 assert.equal(Object.values(penalized.breakdown).reduce((n,v)=>n+v,0),penalized.score)
 assert.equal(JSON.stringify({input,base,feedback}),original)
 assert.equal(rankActivities(input,feedback)[0].item,input[1])
})
test('적정 마감 구간과 높은 현재 학점의 장기 활동 부담을 소폭 조정한다',()=>{
 const a=activity('a',{deadline:'2027-01-08',workload:'high',durationDays:60})
 const low=rankActivities([a],context())[0],high=rankActivities([a],context({currentCredits:21}))[0]
 assert.equal(low.breakdown.urgency,10);assert.equal(high.breakdown.urgency,7)
 const tomorrow=rankActivities([activity('b',{deadline:'2027-01-02'})],context())[0]
 assert.ok(tomorrow.breakdown.urgency<low.breakdown.urgency)
 const far=rankActivities([activity('c',{deadline:'2027-05-01'})],context())[0]
 assert.ok(far.breakdown.urgency<tomorrow.breakdown.urgency)
})
test('빈 자료·깨진 선택 필드에도 결정적인 결과를 반환하며 점수와 분해 합을 유지한다',()=>{
 assert.deepEqual(rankActivities(),[]);assert.deepEqual(rankActivities(null,null),[])
 const rows=rankActivities([null,{},activity('valid',{schedule:[{date:'2027-02-30',start:'10:00',end:'11:00'}],tags:null,deadline:'invalid'}),activity('valid')],{now,classes:[null,{}],courses:[null],tagPreferences:{bad:'value'}})
 assert.equal(rows.length,1);assert.equal(rows[0].item.id,'valid');assert.equal(rows[0].scheduleFit.available,false)
 assert.deepEqual(rankActivities(rows.map(r=>r.item),{}),rankActivities(rows.map(r=>r.item),{}))
 for(let i=0;i<30;i++){
  const row=rankActivities([activity('a',{points:i*7})],context({missingPoints:250,currentCredits:i,tagPreferences:{웹:-i/30}}))[0]
  assert.ok(row.score>=0&&row.score<=100)
  assert.equal(Object.values(row.breakdown).reduce((n,v)=>n+v,0),row.score)
  assert.ok(row.reasons.length>=2&&row.reasons.length<=3)
 }
 assert.equal(Object.values(RECOMMENDATION_WEIGHTS).reduce((n,v)=>n+v,0),100)
})
test('운영 브라우저에 넣는 순수 엔진은 Node 엔진과 동일한 계산 결과를 반환한다',()=>{
 const items=[activity('free'),activity('clash',{schedule:[{date:'2027-01-04',start:'10:00',end:'11:00'}]})],ctx=context()
 const actual=runInNewContext(recommendationBrowser170()+'\nJSON.stringify(ActivityRecommendation170.rankActivities(items,ctx))',{items,ctx})
 assert.deepEqual(JSON.parse(actual),rankActivities(items,ctx))
})
