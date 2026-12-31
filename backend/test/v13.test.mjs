import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {offering13,visibleTerm13,selectAdvice13} from '../ui12/eligibility.mjs'
import {statusOf} from '../programs.mjs'

const course={kind:'COURSE',code:'A',tracks:['T'],catalogYear:2026,credits:3,offeredTerms:['FALL'],equivalenceGroup:'A1',
 assignments:[{active:true,term:'FALL',credits:3,track:'T'}]}
test('V1.3 only current or later accessible slots',()=>{
 assert.deepEqual([3,3.5,4,4.5,5,6].filter(t=>visibleTerm13(t,4,t===6,[5])),[4,4.5])
})
test('V1.3 exact offerings and active sections only',()=>{
 assert.ok(offering13(course,2026,'FALL'))
 assert.equal(offering13(course,2027,'FALL'),null)
 assert.equal(offering13(course,2026,'WINTER'),null)
 for(const change of [{catalogYear:2025},{retired:true},{active:false},{offeredTerms:[]},{legacy:true},{assignments:[]},
 ...[{active:false},{credits:2},{year:2025},{term:'SPRING'}].map(a=>({assignments:[{...course.assignments[0],...a}]}))])
  assert.equal(offering13({...course,...change},2026,'FALL'),null)
})
test('V1.3 advice deduplicates equivalents, respects track and prerequisites',()=>{
 const rows=[course,{...course,code:'B'},{...course,code:'C',equivalenceGroup:'C',prerequisites:['D']}]
 const find=(current,track,skip=[])=>selectAdvice13(rows,{current},2025,[track],new Set(skip)).map(c=>c.code)
 assert.deepEqual(find(4,'T'),['A'])
 assert.deepEqual(find(4,'T',['B']),[])
 assert.deepEqual(find(4,'T',['D']),['A','C'])
 assert.deepEqual(find(4,'X'),[])
 assert.deepEqual(find(6,'T'),[])
})
test('V1.3 stale open notices and unknown dates cannot be recommended',()=>{
 const now=Date.parse('2026-12-22T12:00:00+09:00')
 const p={start:'2026-12-01',end:'2026-12-31',first:'2026-12-15',last:'2027-01-01',status:'OPEN'}
 assert.equal(statusOf(p,now),'snapshot-open')
 for(const change of [{listed:false},{last:'2026-12-21'},{end:'2026-12-22T11:59:59+09:00'},{start:'2026-12-24'},{last:''},{first:undefined},{status:'CLOSED'}])
  assert.notEqual(statusOf({...p,...change},now),'snapshot-open')
})
test('V1.3 history labels do not alter raw states',()=>{
 const {progressMark}=runInNewContext(readFileSync(new URL('../ui12/history.js',import.meta.url),'utf8')+'\n;({progressMark})')
 for(const key of ['done','doing','planned','failed','held','pending','new']){
  const item=Object.freeze({key})
  const labels={done:'이수완료',doing:'수강 중',planned:'계획 중',failed:'미취득',held:'확인 필요',pending:'확인 필요',new:'미수강'}
  assert.ok(progressMark(item).includes(labels[key]))
 }
})
function transcriptFixture(){
 const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url)))
 const course=(id,base,tracks=[])=>({id,name:id,base,cr:3,tracks})
 const C=[course('pass','전필',['A']),course('retake','전선',['A','B']),course('next','전선',['B']),
  course('unused','전필',['A']),course('failed','전기',['B']),course('summer','일선'),course('outside','전선',['C']),
  course('elective','일교'),course('freePlan','일선'),course('pending','교필'),course('blocked','전선',['B']),
  course('unrelated','전필',['C']),course('notTaken','교필'),course('unrecognized','선필교')]
 const catalog=Object.fromEntries(C.map(c=>[c.id,c]))
 const done=new Map([['pass',{term:2,credit:2}],['outside',{term:2,credit:3}]])
 const current=new Map([['retake',{term:4.5}],['summer',{term:4.5,calendar:'2026년 겨울 계절학기'}]])
 const proposed=new Map([['next',{term:5}],['freePlan',{term:5}],['blocked',{term:6}]])
 const accepted=new Map([['next',{term:5}],['freePlan',{term:5}],['summer',{term:4.5,ongoing:true}]])
 const held=new Map([['retake',{term:4.5,ongoing:true}],['blocked',{term:6}]])
 const pending=[{code:'pending',term:3}]
 const p={tracks:['A','B'],entries:[...proposed].map(([code,v])=>({code,...v}))}
 const m={doneCodes:[...done.keys()],audit:{done,current,accepted,held,proposed,pending}}
 const state={history:[{code:'failed',term:1,status:'failed'},{code:'retake',term:1,status:'failed'},
  {code:'elective',term:1,status:'done',grade:'F'},{code:'unrecognized',term:2,status:'cancelled'}]}
 const ctx={state,catalog,C,trackNames:{},go:label=>label,btn:label=>label,fmtNum:String,esc:String,calendarLabel:t=>'학기'+t,record12:()=>null,
  table:(_,rows)=>rows.flat().join(' '),classify:c=>c.tracks.length?'일반선택':c.base}
 runInNewContext(files['src/course-ui.js'],ctx)
 return {ctx,p,m}
}
test('기본 이수내역에 미취득과 계획을 유지하고 취소 및 미수강만 숨긴다',()=>{
 const {ctx,p,m}=transcriptFixture()
 const original=structuredClone([ctx.state,p,m])
 const {major,general}=ctx.transcriptRows54(p,m,false)
 const keys=Object.fromEntries([...major,...general].map(c=>[c.id,c.progress.key]))
 assert.deepEqual(keys,{pass:'done',outside:'done',retake:'doing',summer:'doing',failed:'failed',elective:'failed',next:'planned',freePlan:'planned',blocked:'planned',pending:'pending'})
 assert.equal(major.find(c=>c.id==='retake').progress.note,'예상 학점 제외')
 const html=ctx.generalHistory23(p,m,'other',general,{rows:[{id:'general',earned:0,target:30,expected:3}]})
 assert.match(html,/summer<\/button><small>summer<\/small><\/div> 3 2026년 겨울 계절학기 .*수강 중/)
 assert.match(html,/outside<\/button><small>outside<\/small><\/div> 3 학기2 .*이수완료/)
 assert.match(html,/freePlan<\/button><small>freePlan<\/small><\/div> 3 학기5 .*계획 중/)
 const all=ctx.generalHistory23(p,m,'all',general,{rows:[{id:'general',earned:0,target:30,expected:3}]})
 assert.match(all,/elective<\/button><small>elective<\/small><\/div> 3 학기1 .*미취득/)
 assert.doesNotMatch(all,/general-history-group ct-free" open/)
 assert.match(html,/general-history-group ct-free">/)
 assert.doesNotMatch(html,/general-history-group ct-free" open/)
 assert.deepEqual([ctx.state,p,m],original)
})
test('미수강 표시를 켜면 미수강 전공만 추가하고 다른 전공 전체를 불러오지 않는다',()=>{
 const {ctx,p,m}=transcriptFixture()
 const {major,general}=ctx.transcriptRows54(p,m,true)
 const rows=new Map([...major,...general].map(c=>[c.id,c.progress]))
 assert.equal(rows.get('next').key,'planned')
 assert.equal(rows.get('freePlan').key,'planned')
 assert.equal(rows.get('blocked').key,'planned')
 assert.equal(rows.get('blocked').note,'예상 학점 제외')
 assert.equal(rows.get('unused').key,'new')
 assert.equal(rows.get('failed').key,'failed')
 assert.equal(rows.get('elective').key,'failed')
 assert.equal(rows.get('pending').note,'결과 미확정')
 assert.equal(rows.get('unrecognized').note,'수강 취소')
 assert.equal(rows.has('unrelated'),false)
 assert.equal(rows.has('notTaken'),false)
 assert.equal(major.filter(c=>c.id==='retake').length,1)
 const html=ctx.generalHistory23(p,m,'general',general,{rows:[{id:'general',earned:0,target:30,expected:3}]})
 assert.match(html,/미취득/)
 assert.doesNotMatch(html,/freePlan|summer/)
 assert.match(ctx.generalHistory23(p,m,'other',general,{rows:[{id:'general',earned:0,target:30,expected:3}]}),/freePlan<\/button><small>freePlan<\/small><\/div> 3 학기5 .*계획 중/)
})
test('과목 조회는 영역과 미수강 스위치를 독립적으로 적용하고 학점·학기 기록을 유지한다',()=>{
 const {ctx,p,m}=transcriptFixture()
 const model={p,m,rows:p.tracks.map(track=>({track,earned:2,expected:5,target:39,required:['unused']}))}
 const before=structuredClone([model,ctx.state])
 const noop=()=>''
 Object.assign(ctx,{requirementModel:()=>model,record12:()=>null,term12:()=>'',trackNames:{},trackRules:{},
  heading:(title,hint)=>title+hint,go:label=>label,btn:noop,basisAvailable:()=>false,sourceNote:noop,currentLine:noop,
  panel:(title,body)=>title+body,basisNotice:noop,status:()=> 'planned'})
 const print=(scope,filter)=>runInNewContext('trackGroupFilter='+JSON.stringify(scope)+';trackCourseFilter='+JSON.stringify(filter)+';trackCourseView()',ctx)
 const first=ctx.trackCourseView()
 assert.match(first,/role="switch" aria-checked="false"/)
 assert.match(first,/이수완료/)
 assert.match(first,/수강 중/)
 assert.match(first,/class="state13 failed">미취득/)
 assert.match(first,/class="state13 planned">계획 중/)
 assert.match(first,/미수강 과목 보기/)
 assert.doesNotMatch(first,/class="state13 untaken"|>unused</)
 const active=print('track2','all')
 assert.match(active,/aria-checked="true"/)
 assert.match(active,/data-value="track2" aria-pressed="true"/)
 assert.doesNotMatch(active,/id="requirement-track1"/)
 assert.match(active,/계획 중/)
 assert.match(active,/class="state13 failed">미취득/)
 assert.match(print('track1','all'),/class="state13 untaken">미수강/)
 assert.match(active,/예상 학점 제외/)
 assert.doesNotMatch(active,/점검/)
 assert.match(print('common','taken'),/retake/)
 assert.equal(print('all','taken'),first)
 assert.deepEqual([model,ctx.state],before)
})
test('이수내역 상세는 로드맵과 같은 행에 개설 학기와 실제 수강 학기를 분리해 표시한다',()=>{
 const {ctx,p,m}=transcriptFixture()
 const {general,major}=ctx.transcriptRows54(p,m,true)
 ctx.record12=()=>({offeredTerms:['SPRING','WINTER'],catalogYear:2026})
 ctx.term12=String
 ctx.trackNames.C='타 트랙'
 const before=structuredClone([p,m,ctx.state])
 const html=ctx.courseDetails55(general.find(c=>c.id==='summer'),p,m)
 const labels=[...html.matchAll(/class="listrow"><span>([^<]+)<\/span>/g)].map(x=>x[1])
 assert.deepEqual(labels,['과목 코드','학점 / 포인트','기본 이수구분','내 계획 인정 구분','인정 트랙','개설 학기','수강 대상 학년','선수과목','수강 학기'])
 assert.match(html,/2026년 1학기 · 겨울 계절학기/)
 assert.match(html,/수강 학기<\/span><b>2026년 겨울 계절학기/)
 assert.doesNotMatch(html,/data-action=|<select|<input|<dl>/)
 const other=ctx.courseDetails55(general.find(c=>c.id==='outside'),p,m)
 assert.match(other,/기본 이수구분<\/span><b>전선[\s\S]*내 계획 인정 구분<\/span><b>일반선택[\s\S]*인정 트랙<\/span><b>타 트랙/)
 const unused=ctx.courseDetails55(major.find(c=>c.id==='unused'),p,m,'A')
 assert.doesNotMatch(unused,/수강 학기|data-road55/)
 assert.deepEqual([p,m,ctx.state],before)
})
test('과목 상세에서 학기·배정 트랙과 과거 편성을 분리하고 미지정 학년은 추정하지 않는다',()=>{
 const {ctx,p,m}=transcriptFixture()
 const row=ctx.transcriptRows54(p,m,true).major.find(c=>c.id==='unused')
 ctx.state.timelineBase=2025
 ctx.year12=t=>2025+Math.floor((t-1)/2)
 ctx.term12=t=>t%2?'SPRING':'FALL'
 const variant=(track,level,term='SPRING')=>({track,term,level,active:true,category:'전선'})
 ctx.record12=()=>({catalogYear:2026,assignments:[variant('A',4),variant('B',2),variant('B',3,'FALL'),
   {...variant('B',1),scheduled:false}],past:[{...variant('B',1),year:2025}]})
 const details=(term,track)=>ctx.courseDetails55({...row,tracks:['A','B'],progress:{key:'planned',term}},p,m,track)
 assert.match(details(3,'A'),/수강 대상 학년<\/span><b>4학년/)
 assert.match(details(3,'B'),/수강 대상 학년<\/span><b>2학년/)
 assert.match(details(4,'B'),/수강 대상 학년<\/span><b>3학년/)
 assert.match(details(1,'B'),/수강 대상 학년<\/span><b>1학년/)
 assert.match(details(5,'B'),/2026년 1학기 B 편성 참고/)
 assert.match(details(3,'A'),/학기·소속별 편성 학년/)
 ctx.record12=()=>({catalogYear:2026,level:4,assignments:[variant('B',0)]})
 assert.match(details(3,'B'),/수강 대상 학년<\/span><b>확인 필요/)
 assert.match(ctx.registrationNote93('Y040014',2026,'FALL'),/A·B분반.*3~4학년/)
 assert.match(ctx.registrationNote93('GEN0925',2026,'FALL'),/재학생반/)
 assert.match(ctx.registrationNote93('GEN0926',2026,'SPRING'),/9분반/)
 assert.equal(ctx.sectionBand93('GEN0924',2026,'SPRING'),'1학년반 · 2~4학년 재학생반')
 assert.equal(ctx.sectionBand93('GEN0924',2026,'SUMMER'),'')
 assert.equal(ctx.registrationNote93('Y040014',2027,'FALL'),'')
 assert.equal(ctx.registrationNote93('GEN0925',2026,'WINTER'),'')
})
test('재수강 계획만 세운 F 과목은 미취득으로 남고 수강 후에는 최신 이수 결과를 보여준다',()=>{
 const {ctx,p,m}=transcriptFixture()
 const prior={code:'next',term:1,grade:'F',status:'failed',calendar:'2025년 1학기'}
 ctx.state.history.push(prior)
 ctx.term12=String
 const row=()=>ctx.transcriptRows54(p,m,false).major.find(c=>c.id==='next')
 assert.equal(row().progress.key,'failed')
 assert.equal(ctx.transcriptTerm55(row()),prior.calendar)
 const html=ctx.courseDetails55(row(),p,m,'B')
 assert.match(html,/2025년 1학기<\/span><span>미취득<\/span><b>F/)
 assert.match(html,/재수강 계획 중/)
 assert.match(html,/학기5<\/span><span>계획 중/)
 m.audit.proposed.delete('next')
 m.audit.accepted.delete('next')
 const completed={code:'next',term:5,status:'done',grade:'A0'}
 ctx.state.history.push(completed)
 m.audit.done.set('next',completed)
 assert.equal(row().progress.key,'done')
 assert.equal(ctx.transcriptTerm55(row()),'학기5')
 assert.match(ctx.courseDetails55(row(),p,m,'B'),/이수완료<\/span><b>A0[\s\S]+미취득<\/span><b>F/)
 assert.equal(ctx.transcriptTerm55(ctx.transcriptRows54(p,m,true).major.find(c=>c.id==='unused')),'—')
})
test('V1.3 portal build contains one recommendation page, simplified history and portal links',()=>{
 const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url)))
 const text=Object.values(files).join('\n')
 for(const fragment of ['아직 선택한 학기의 교육과정이 공개되지','scope13','state13','/ko/certificate/national','function offering13('])assert.ok(text.includes(fragment),fragment)
 assert.equal(text.split('function page12(').length,2)
 assert.doesNotMatch(files['src/decision.js'],/function rank32\(/)
})
