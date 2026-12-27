import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cohort,policies,mountAcademic} from './academics.mjs';
import {parseHome,statusOf,viewProgram,asActivity,saveNotices} from './programs.mjs';
import {recommend} from './guide.mjs';
const feed=JSON.parse(readFileSync(new URL('./programs-live.json',import.meta.url)));
const item=feed.rows.find(p=>p.id==='XP14238');
test('학번별 교양·전공, 편입학 및 두 트랙별 요건을 구분한다',()=>{
 assert.equal(policies.departments.length,147);
 assert.equal(policies.departments.find(d=>d.unit==='Y070').name,'창업트랙');
 assert.equal(cohort(2015).minTotalCredits,140);
 assert.equal(cohort(2016).minPoints,800);
 assert.equal(cohort(2018).minGeneralCredits,22);
 assert.equal(cohort(2022).minAreas,3);
 assert.equal(cohort(2022).minGeneralCredits,28);
 assert.match(cohort(2022).required.at(-1),/코딩 첫걸음/);
 assert.equal(cohort(2026).minAreas,4);
 assert.equal(cohort(2026).transfers.points,400);
 assert.throws(()=>cohort(2027));
 assert.match(policies.departments.find(d=>d.unit==='V022').summary,/2028년 2월/);
 assert.match(policies.departments.find(d=>d.unit==='V043').summary,/최종보고서/);
});
test('공통 편성 결과는 학교의 인정 확정으로 표시하지 않는다',async()=>{
 const endpoints={};let queries=0;
 mountAcademic({get:(k,v)=>endpoints[k]=v},{$queryRaw:async()=>{queries++;return []}});
 const fn=endpoints['/api/v1/public/academics/common'];
 const res={status(x){this.code=x;return this},set(){return this},json(x){this.body=x}};
 await fn({query:{from:'V022',to:'V022'}},res);assert.equal(res.code,400);assert.equal(queries,0);
 await fn({query:{from:'V021',to:'V022'}},res);assert.equal(res.body.confirmed,false);assert.equal(queries,1);
});
test('스마트자기관리시스템 공개 카드의 중복 제거와 오류 시 저장 차단',async()=>{
 const card='<div data-module="eco" data-role="item" class="OPEN"><a href="/ko/program/all/view/14238" data-idx="14238"><i class="point">p</i>50</label><span class="institution">'+item.department+'</span><b class="title">'+item.name+'</b><small>신청:<time datetime="'+item.start+'"></time><time datetime="'+item.end+'"></time></small><small>운영:<time datetime="'+item.first+'"></time><time datetime="'+item.last+'"></time></small></a></div>';
 assert.deepEqual(parseHome(card+card),[item]);
 assert.throws(()=>parseHome('<html>503</html>'));
 assert.throws(()=>parseHome(card.replace('href="/','href="https://untrusted.invalid/')));
 assert.equal(parseHome(card.replace('>50</label>','></label>'))[0].points,null);
 await assert.rejects(()=>saveNotices({}, {rows:[{...item,url:'https://untrusted.invalid/'}]}),/Invalid feed/);
});
test('신청 마감 시각, 학교 마감 표시, 추천과 계획 구분',()=>{
 const t=Date.parse(item.end);
 assert.equal(statusOf(item,t+1),'closed');assert.equal(statusOf(item,t-1),'snapshot-open');
 assert.equal(statusOf({...item,status:'CLOSED'},t-1),'closed');
 const p=viewProgram(item,feed.syncedAt,t-1);
 assert.equal(p.source,'official');assert.equal(p.semester,2);
 assert.equal(asActivity({...p,listed:false}).retired,true);
 assert.equal(recommend('백엔드 개발',[],new Set(),[{kind:'PROGRAM',code:'XPDEMO00',name:'튜터링'}]).activity.length,0);
});
test('실제 배포 자산에 시연 행사와 고정 공고일이 없다',()=>{
 const {files}=JSON.parse(readFileSync(new URL('./dist/portal-web.json',import.meta.url)));
 assert.doesNotMatch(files['src/datasets.js'],/EX0[1-4]"|OUT0[1-3]"|ME-X0\d|POL01"/);
 assert.doesNotMatch(JSON.stringify(files),/XPDEMO|공고 확인 2026\.12\.17/);
 assert.match(files['src/core.js'],/campusStore\.load\(\)|localStorage\.getItem\(storageKey\)/);
 assert.equal(new Set(feed.rows.map(p=>p.id)).size,feed.rows.length);
 assert.ok(feed.rows.every(p=>p.url.endsWith('/'+p.id.slice(2))));
});

import {reviewFor,listedReviews} from './academics.mjs';
import {trackTimeline,coverage,resolveHistory} from './academic-history.mjs';
import {material,describe,makeRules} from './school.mjs';
import {showcase} from './showcase.mjs';
import {progress,browserProgress} from './guide.mjs';
import {offering13} from './ui12/eligibility.mjs';
import {runInNewContext} from 'node:vm';
const catalog=material().map(describe);
const client=runInNewContext(browserProgress()+'\nacademic121');
test('편성이 확인된 연도·트랙 쌍만 순번별로 저장하고 신설 창업트랙을 구별한다',async()=>{
 const rows=listedReviews();
 assert.equal(rows.length,499);
 assert.equal(new Set(rows.map(r=>r.entry+r.unit)).size,rows.length);
 assert.equal(rows.filter(r=>r.unit==='Y070').length,1);
 assert.equal(rows.find(r=>r.unit==='Y070').data[0].basis,'proposal');
 assert.match(rows.find(r=>r.unit==='Y070').data[0].criteria.at(-1).detail,/제2트랙/);
 const target=rows.find(r=>r.entry===2025&&r.unit==='T02B');
 const endpoints={};
 mountAcademic({get:(k,v)=>endpoints[k]=v},{$queryRaw:async()=>[target]});
 const res={set(){return this},json(x){this.body=x}};
 await endpoints['/api/v1/public/academics/review']({query:{unit:target.unit,entry:'2025',order:'2'}},res);
 assert.equal(res.body,target.data[1]);assert.equal(res.body.confirmed,false);
});
test('입학 학번과 수강 연도를 분리하고 한성대 트랙 코드가 모두 심사 안내에 연결된다',()=>{
 assert.equal(Object.keys(coverage.terms).length,40);
 assert.equal(Object.keys(trackTimeline).length,71);
 for(const [key,r] of Object.entries(coverage.terms)){
  if(!/SPRING|FALL/.test(key))continue;
  assert.deepEqual(r.listed.filter(u=>coverage.units[u].endsWith('트랙')&&!r.loaded.includes(u)),[]);
 }
 for(const unit of Object.keys(trackTimeline)){
  for(let y=2017;y<=2026;y++){
   const r=reviewFor(y,unit,'2028-02',1);
   assert.ok(r.summary&&r.criteria.length&&r.track,unit);
   assert.equal(r.confirmed,false);
   assert.ok(r.listed.every(x=>x.startsWith(String(y))&&coverage.terms[x].listed.includes(unit)));
  }
 }
 assert.ok(reviewFor(2022,'V054',null).listed.length);
 assert.equal(reviewFor(2022,'V074',null).listed.length,0);
 assert.equal(reviewFor(2026,'Y070',null).listed.length,2);
 assert.equal(reviewFor(2027,'Y070',null),null);
 assert.equal(reviewFor(2022,'V024','2028-12'),null);
});
test('입학 연도 경계, 졸업 시점, 1·2트랙 심사 구분',()=>{
 const msg=(y,u,m=null,i=1)=>JSON.stringify(reviewFor(y,u,m,i).criteria);
 assert.match(msg(2019,'P013'),/지도교수/);assert.doesNotMatch(msg(2020,'P013'),/지도교수/);
 assert.doesNotMatch(msg(2022,'P019'),/학술답사/);assert.match(msg(2023,'P019'),/학술답사/);
 assert.match(msg(2023,'P011'),/3회/);assert.match(msg(2024,'P011'),/포트폴리오/);
 assert.doesNotMatch(msg(2022,'V024','2027-08'),/산학협력/);
 assert.match(msg(2022,'V024','2028-02'),/산학협력/);
 assert.match(msg(2025,'T02B',null,2),/포트폴리오/);
 assert.doesNotMatch(msg(2025,'T02B'),/포트폴리오/);
});
test('과거 공통 캡스톤은 배정한 트랙에만 학점을 주며 추천하지 않는다',()=>{
 const old=catalog.find(c=>c.code==='V021001');
 assert.ok(old.archived&&old.inactive);
 assert.equal(offering13(old,2026,'SPRING'),null);
 const plan={id:'p',tracks:['웹공학','모바일소프트웨어'],entries:[],leave:[],graduationMonth:'2028-02'};
 const history=[{code:old.code,status:'done',term:7,grade:'B0',assignedTrack:'웹공학'}];
 const s={profile:{entry:2018,current:8},timelineBase:2019,plans:[plan],active:'p',history};
 const calc=()=>progress(s,[old],makeRules(2018));
 assert.deepEqual(calc().req,[3,0]);assert.equal(calc().total,3);
 const view=readFileSync(new URL('./ui12/history.js',import.meta.url),'utf8');
 const render=runInNewContext(view+'\ntranscriptCourse13');
 const record=render({id:old.code,tracks:[]},{confirmed121:calc()});
 assert.equal(record.byTrack['웹공학'],'전필');assert.equal(record.year,2022);
 assert.ok(JSON.parse(readFileSync(new URL('./dist/portal-web.json',import.meta.url))).files['src/course-ui.js'].includes('transcriptCourse13'));
 assert.ok(calc().graduation.every(g=>g.checks[0].status==='이수 확인'));
 assert.equal(JSON.stringify(client(s,[old],makeRules(2018))),JSON.stringify(calc()));
 history[0].grade='F';assert.equal(calc().total,0);
 history[0].grade='B0';history[0].term=8;assert.equal(calc().total,0);
 history[0].term=7;s.timelineBase=2022;assert.equal(calc().total,0);
});
test('부분 수집 학기는 빈 결과와 미확보를 구분하고 미지원 쿼리를 거부한다',async()=>{
 const endpoints={};let n=0;
 mountAcademic({get:(k,v)=>endpoints[k]=v},{$queryRaw:async()=>{n++;return []}});
 const api=async(path,query)=>{
  const res={code:200,status(c){this.code=c;return this},set(){return this},json(x){this.body=x}};
  await endpoints['/api/v1/public/academics/'+path]({query},res);return res;
 };
 const res=await api('curriculum',{unit:'V024',year:'2022',term:'SPRING'});
 assert.equal(res.body.available,false);assert.equal(n,1);
 assert.equal((await api('curriculum',{unit:'Y070',year:'2022',term:'SPRING'})).body.listed,false);
 assert.equal((await api('common',{from:'V021',to:'V022',year:'2027'})).code,400);
 assert.equal((await api('review',{unit:'V024',entry:'2022',month:'2026-13'})).code,400);
 assert.equal(n,1);
});
test('세 가상 예시의 브라우저·서버 계산 일치와 계정 간 격리',()=>{
 const programIds=new Set(feed.rows.map(x=>x.id));
 const samples=[0,1,2].map(i=>showcase(i,catalog,programIds));
 const before=JSON.stringify(samples);
 for(const s of samples){
  const rules=makeRules(s.profile.entry);
  const items=catalog.filter(c=>s.history.some(h=>h.code===c.code));
  const server=progress(s,items,rules);
  assert.ok(server.total>0);assert.equal(server.graduation.length,2);
  assert.equal(JSON.stringify(server),JSON.stringify(client(s,items,rules)));
 }
 assert.equal(before,JSON.stringify(samples));
});
test('동일 명칭의 구·신 부서가 한 학기에 함께 편성된 경우 전필을 추정하지 않는다',()=>{
 const p={id:'p',tracks:['산업공학','기업경영'],entries:[],leave:[]};
 const s={profile:{entry:2021,current:6},timelineBase:2021,plans:[p],active:'p',
  history:[{code:'CTE0023',term:6,status:'done',grade:'B0',assignedTrack:'산업공학'}]};
 const result=progress(s,catalog,makeRules(2021));
 assert.equal(result.total,3);
 assert.equal(result.unassigned,3);
 assert.deepEqual(result.foundation,[0,0]);
});
import {transferCredits} from './transfer.mjs'
const browserTransfer=runInNewContext(browserProgress()+'\ntransferHEXA')
function fixtureTransfer(history,tracks=['사이버보안','모바일소프트웨어']){
 const p={id:'p',tracks,entries:[],leave:[]}
 const state={profile:{entry:2022,current:9},timelineBase:2022,plans:[p],active:p.id,history}
 const items=catalog.filter(c=>history.some(h=>h.code===c.code)),rules=makeRules(2022)
 return {state,items,coverage,rules,stats:progress(state,items,rules),targets:['V043','V022']}
}
const earned7=(code,term=1,grade='B0')=>({code,term,grade,status:'done'})
test('수강 당시 중복·F·계획을 제외하고 전공 유지와 일선 전환, 일선 복귀를 구분',()=>{
 const args=fixtureTransfer([earned7('CTE0001'),earned7('V021005'),earned7('V022005'),earned7('V020002',1,'F'),
   earned7('CTE0001'),{...earned7('V020003'),status:'doing'},earned7('V020004',11)])
 const result=transferCredits(args)
 assert.equal(result.earned,9);assert.equal(result.recognized,6);assert.equal(result.converted,3)
 assert.equal(result.promoted,3);assert.equal(result.additional,0);assert.equal(result.pending,0)
 assert.equal(result.after[1].foundation,3);assert.equal(result.after[1].gap,33)
 assert.equal(result.majorGap,72);assert.equal(result.minimum,121)
 assert.equal(JSON.stringify(result),JSON.stringify(browserTransfer(args)))
})
test('상호인정 후보 하나만 배정하고 전공기초를 두 번 요구하지 않는다',()=>{
 const args=fixtureTransfer([earned7('CTE0001')])
 args.targets=['V021','V022']
 const a=transferCredits(args),b=transferCredits({...args,choices:{CTE0001:'V022'}})
 assert.deepEqual(a.after.map(x=>x.earned),[3,0]);assert.deepEqual(b.after.map(x=>x.earned),[0,3])
 assert.ok(b.shared);assert.equal(b.majorGap,75);assert.deepEqual(b.after.map(x=>x.basicGap),[0,0])
 assert.throws(()=>transferCredits({...args,targets:['V022','V022']}))
 const single=transferCredits({...args,targets:['V022'],program:'심화전공'})
 assert.equal(single.after.length,1);assert.equal(single.after[0].goal,78)
 const alt=transferCredits({...args,program:'융합전공 II'})
 assert.deepEqual(alt.after.map(t=>t.goal),[57,21]);assert.equal(alt.after[1].required,12)
})
test('자료 미확보, 계절 미편성, 현장실습은 일선으로 단정하지 않는다',()=>{
 const args=fixtureTransfer([earned7('V021005'),earned7('V020010',2.5)])
 const x=transferCredits(args)
 assert.equal(x.converted,3);assert.equal(x.pending,3);assert.equal(x.earned,6)
 const open=transferCredits({...args,targets:['V043','Y070']})
 assert.equal(open.pending,6);assert.equal(open.converted,0)
 const ipp=transferCredits({...args,items:args.items.map(x=>({...x,past:x.past.map(r=>({...r,name:'IPP 현장실습'}))}))})
 assert.equal(ipp.pending,6);assert.equal(ipp.converted,0)
})
test('가상 예시 세 개에서 변경 전과 동일한 트랙을 선택하면 이력과 부족분이 유지된다',()=>{
 const ids=new Set(feed.rows.map(x=>x.id))
 for(let i=0;i<3;i++){
  const state=showcase(i,catalog,ids),before=JSON.stringify(state),rules=makeRules(state.profile.entry)
  const items=catalog.filter(c=>state.history.some(h=>h.code===c.code))
  const targets=state.plans.find(p=>p.id===state.active).tracks.map(t=>coverage.terms['2026-FALL'].loaded.find(id=>coverage.units[id]===t+'트랙'))
  const stats=progress(state,items,rules),args={state,items,stats,rules,targets,coverage}
  const x=transferCredits(args)
  assert.deepEqual(x.after.map(t=>t.earned),stats.credit)
  assert.equal(x.converted+x.additional+x.pending,0);assert.equal(x.delta,0)
  assert.equal(JSON.stringify(browserTransfer(args)),JSON.stringify(x))
  assert.equal(JSON.stringify(state),before)
 }
 const core=JSON.parse(readFileSync(new URL('./dist/portal-web.json',import.meta.url))).files['src/core.js']
 assert.ok(core.includes('const transferHEXA='))
})
test('과정 변경 시 증가한 학점은 변경 후 남은 학점과 별도로 계산한다',()=>{
 const args=fixtureTransfer([earned7('V021005')])
 const r=transferCredits(args);assert.equal(r.additional,3);assert.equal(r.majorGap,78)
 const enforced=transferCredits({...args,rules:{...args.rules,trackMin:4,majorBasic:1,majorRequired:3}})
 assert.equal(enforced.after[0].gap,4)
})
test('모든 정규 트랙 및 공학부 편성과 계절학기 조회 결과를 분리한다',()=>{
 let empty=0
 for(const [key,slot] of Object.entries(coverage.terms)){
  for(const u of slot.empty){
   assert.ok(slot.listed.includes(u)&&!slot.loaded.includes(u))
   if(coverage.units[u].endsWith('트랙'))empty++
  }
  for(const u of slot.listed){
   if(coverage.units[u].endsWith('트랙'))assert.ok(slot.loaded.includes(u)||slot.empty.includes(u))
   if(!key.startsWith('2026')&&/FALL|SPRING/.test(key)&&/^(V0|Y0)/.test(u))assert.ok(slot.loaded.includes(u))
  }
 }
 assert.equal(empty,12)
 assert.throws(()=>transferCredits({...fixtureTransfer([]),targets:['Y070','V022']}),/제2트랙/)
})
test('편성 통계는 목록 밖 교차 편성과 미확보, 결과 없음을 중복 집계하지 않는다',()=>{
 const {regular,seasonal,byYear,rows,codes,reviewPairs}=coverage.summary
 assert.equal(reviewPairs,listedReviews().length)
 assert.equal(rows,regular.rows+seasonal.rows)
 assert.equal(rows,Object.values(byYear).reduce((n,g)=>n+g.rows,0))
 assert.equal(rows,Object.values(coverage.terms).reduce((n,g)=>n+g.rows,0))
 const history=JSON.parse(readFileSync(new URL('./curriculum-history.json',import.meta.url)))
 const extra=JSON.parse(readFileSync(new URL('./curriculum-supplement.json',import.meta.url)))
 const current=JSON.parse(readFileSync(new URL('./curriculum-2026.json',import.meta.url)))
 const earlier=[...Object.values(history.courses),...Object.values(extra.courses)].flat()
 assert.equal(codes,new Set([...Object.keys(current.courses),...earlier.map(r=>r[0])]).size)
 assert.equal(rows,earlier.length+Object.values(current.courses).flat().length)
 assert.equal(seasonal.missing,0)
 assert.equal(regular.listed,2422)
 assert.equal(seasonal.listed,287)
 for(const g of [regular,seasonal,...Object.values(byYear)])assert.equal(g.loaded+g.empty+g.missing,g.listed)
 for(const g of Object.values(coverage.terms)){
  for(const id of g.listed)assert.equal([g.loaded,g.empty,g.missing].filter(a=>a.includes(id)).length,1)
 }
 assert.ok(coverage.terms['2024-SUMMER'].empty.includes('N110'))
 assert.ok(coverage.terms['2025-WINTER'].loaded.includes('L11E'))
 assert.ok(coverage.terms['2020-FALL'].loaded.includes('A040'))
})
test('변경 학점 계산은 학과 자료 부재를 일선 전환과 구분하고 대상 코드별 근거를 보여준다',()=>{
 const args=fixtureTransfer([earned7('V021005')])
 const key='2022-SPRING',slot=coverage.terms[key]
 for(const [kind,label] of [['empty','조회 결과 없음'],['missing','과목표 미확보'],['absent','당시 목록에 없음']]){
  const local={...slot,loaded:slot.loaded.filter(id=>id!=='V022'),
    empty:kind==='empty'?['V022']:[],listed:kind==='absent'?slot.listed.filter(id=>id!=='V022'):slot.listed}
  const input={...args,coverage:{...coverage,terms:{...coverage.terms,[key]:local}}}
  const a=transferCredits(input)
  assert.equal(a.converted,0)
  assert.equal(a.pending,3)
  assert.ok(a.details[0].reason.includes('V022')&&a.details[0].reason.includes(label))
  assert.equal(JSON.stringify(a),JSON.stringify(browserTransfer(input)))
 }
})

test('2017~2026년 전체 소속 목록과 2022년 교직·비즈니스컨설팅 표를 검증한다',()=>{
 const {regular,seasonal,rows,codes}=coverage.summary
 assert.equal(regular.loaded,2422)
 assert.equal(regular.missing+seasonal.missing,0)
 assert.equal(rows,39168)
 assert.equal(codes,4762)
 for(const v of Object.values(coverage.terms))assert.deepEqual(v.missing,[])
 const {courses}=JSON.parse(readFileSync(new URL('./curriculum-supplement.json',import.meta.url)))
 assert.equal(courses['2022-FALL:N110'].length,8)
 assert.ok(courses['2022-FALL:N110'].every(r=>r[0].startsWith('EDU')))
 assert.ok(courses['2022-SPRING:W040'].some(r=>r[0]==='W040002'))
 assert.ok(courses['2022-SPRING:W040'].every(r=>!r[0].startsWith('W030')))
 assert.ok(courses['2025-FALL:M033'].some(r=>r[0]==='M033015'))
})
test('영 학점은 다른 전공의 같은 과목에서 학점을 가져오지 않는다',()=>{
 const course=catalog.find(c=>c.code==='P010126')
 const unit=coverage.units.P010,track=coverage.units.P011.replace(/트랙$/,'')
 assert.equal(resolveHistory(course,1,[unit],unit,2022),null)
 assert.equal(resolveHistory(course,1,[track],track,2022).credits,3)
 const args=fixtureTransfer([{...earned7(course.code),assignedTrack:unit}],[unit,'모바일소프트웨어'])
 assert.equal(args.stats.total,0)
 assert.equal(transferCredits(args).recognized,0)
})
test('학교 원본에 제목 없는 학수번호는 추천 및 변경 전공 자동 배정에서 제외한다',()=>{
 const hidden=catalog.filter(c=>c.name==='과목명 확인 필요')
 assert.equal(hidden.length,coverage.summary.untitledCodes)
 assert.equal(coverage.summary.untitledRows,65)
 assert.ok(hidden.every(c=>c.titleMissing&&!offering13(c,2026,'FALL')))
 assert.equal(hidden.filter(c=>c.catalogYear===2026&&!c.inactive).length,4)
 const args=fixtureTransfer([earned7('V021005')])
 args.items=args.items.map(c=>({...c,name:'과목명 확인 필요',past:c.past.map(r=>({...r,name:'과목명 확인 필요'}))}))
 const r=transferCredits(args)
 assert.equal(r.recognized+r.converted,0)
 assert.equal(r.pending,3)
 assert.equal(JSON.stringify(r),JSON.stringify(browserTransfer(args)))
})

import {buildEvidence,limitFor,evidenceBrowser,mountEvidence,sectionFilter,enrichItem} from './academic-evidence.mjs'
import {selectAdvice13 as checkAdvice11} from './ui12/eligibility.mjs'
const report11=buildEvidence(material())
test('종정시 2026 분반별 교수명과 강사 표기를 구분하고 공동 담당을 보존한다',async()=>{
 const data=JSON.parse(readFileSync(new URL('./section-instructors-2026.json',import.meta.url),'utf8'))
 const api={},res={set(){return this},json(x){this.data=x}}
 mountEvidence({get:(path,fn)=>api[path]=fn},{$queryRaw:async()=>[{data:report11}]},material())
 await api['/api/v1/public/academics/evidence']({query:{sections:'1'}},res)
 assert.equal(res.data.instructorsAsOf,'2026-12-27')
 const counts={named:0,unspecified:0,shared:0}
 for(const [code,rows] of Object.entries(res.data.sections))for(const s of rows){
  const expected=data.terms[s.term][code][s.mode+s.section]
  assert.equal(s.instructor??s.instructorLabel,expected)
  if(expected==='강사'){assert.equal(s.instructor,null);counts.unspecified++}
  else{assert.ok(s.instructor);counts.named++;if(s.instructor.includes(','))counts.shared++}
 }
 assert.deepEqual(counts,{named:2874,unspecified:147,shared:210})
 assert.deepEqual(report11.counts.instructors,counts)
 const winter=code=>res.data.sections[code].find(s=>s.term==='WINTER'&&s.mode==='주'&&s.section==='A')
 assert.equal(winter('Y070008').instructor,'공진우')
 assert.equal(winter('Y070010').instructor,'신재호,김종찬')
})
test('동일과목·분반 자료 검증과 제목 미확인 목록 대조',()=>{
 assert.equal(report11.counts.unresolved,coverage.summary.untitledCodes)
 assert.equal(Object.values(report11.unknown).flat().length,coverage.summary.untitledRows)
 assert.equal(report11.counts.sections,3021)
 assert.equal(report11.counts.terms.SPRING,1482)
 assert.equal(report11.counts.applied,153)
 const winter=report11.sections.V020010.find(x=>x.term==='WINTER')
 assert.match(winter.time,/월2~4M/)
 assert.ok(winter.units.includes('V021')&&!winter.units.includes('V022'))
 for(const code of Object.keys(report11.unknown))assert.ok(!report11.sections[code])
 for(const [code,group] of Object.entries(report11.groups)){
  assert.equal(Object.values(report11.identical).filter(v=>Object.hasOwn(v,code)).length,1)
  assert.equal(catalog.find(c=>c.code===code).equivalenceGroup,group)
 }
 for(const [a,b] of report11.edges)assert.ok(report11.lessons[a]&&report11.lessons[b])
 assert.equal(report11.careers.length,7)
 assert.equal(report11.gates.V022,'CTE0001')
})
test('성적 확정된 재수강 F는 원성적 및 학점 제외 · 진행 중 재수강은 원성적 유지',()=>{
 const p={id:'p',tracks:['웹공학','빅데이터'],entries:[],leave:[]}
 const s={profile:{entry:2022,current:4},plans:[p],active:'p',history:[
  {code:'V020010',term:1,status:'done',grade:'C+'},
  {code:'V020010',term:2,status:'failed',grade:'F'}]}
 for(const fn of [progress,client]){
  s.history[1].status='failed';s.history[1].grade='F'
  let check=()=>fn(s,catalog,makeRules(2022))
  assert.equal(check().total,0);assert.equal(check().gpa,'0.00')
  s.history[1].status='doing'
  assert.equal(check().total,3)
  s.history[1].status='done';s.history[1].grade='A0'
  assert.equal(check().total,3);assert.equal(check().gpa,'4.00')
 }
})
test('학사경고·해제·계절·이월 한도가 선택한 학기에만 적용됨',()=>{
 const rule={entry:2022,warning:true,extra:3}
 assert.equal(limitFor(rule),15)
 assert.equal(limitFor({...rule,released:true}),18)
 assert.equal(limitFor({...rule,seasonal:true}),6)
 assert.equal(limitFor({...rule,warning:false}),21)
 assert.equal(limitFor({...rule,exception:true}),null)
 const f=runInNewContext(evidenceBrowser()+'\ntermLimitHEXA',{state:{profile:{entry:2022,creditCaps:{'2026-FALL':15}}},rules12:()=>({}),year12:()=>2026,term12:t=>t===2?'FALL':'SPRING'})
 assert.equal(f(2),15);assert.equal(f(1),18);assert.equal(f(2.5),6)
})
test('개설 자료가 없는 학기, 제목 미확인, 기이수 및 중복 추천 방지',()=>{
 const tracks=['웹공학','모바일소프트웨어'],used=new Set(['V020010'])
 const result=checkAdvice11(catalog,{current:2.5},2026,tracks,used)
 assert.ok(result.length)
 assert.ok(!result.some(c=>c.code==='V020010'||c.titleMissing||c.legacy))
 assert.equal(new Set(result.map(c=>c.equivalenceGroup||c.code)).size,result.length)
 assert.ok(!checkAdvice11(catalog,{current:3},2026,tracks,used).some(c=>c.kind==='COURSE'))
})
test('이전 자료를 새 버전으로 표시하지 않고 학사 화면에서 조회 가능',async()=>{
 const api={}
 mountEvidence({get:(path,handle)=>api[path]=handle},{$queryRaw:async()=>[{data:{revision:'old'}}]},material())
 const res={set(){return this},status(code){this.code=code;return this},json(x){this.body=x}}
 await api['/api/v1/public/academics/evidence']({query:{}},res)
 assert.equal(res.code,503)
 const ui=readFileSync(new URL('./academic-ui.js',import.meta.url),'utf8')
 for(const title of ['과목·분반','진로별 학습','학기별 한도','실제 공동 분반 대조'])assert.ok(ui.includes(title))
 new Function(ui)
})

test('공식 인정표는 같은 학기와 목적 전공에만 사용하고 구·신 대응과 분리',()=>{
 const r=report11.spring2026
 assert.equal(r.recognition.length,195)
 assert.equal(r.disputed.length,11)
 assert.equal(r.replacements.length,93)
 assert.ok(r.replacements.some(([u,o,n])=>u==='V043'&&o==='V043008'&&n==='Y040029'))
 assert.ok(r.recognition.some(([u,k,c])=>u==='V021'&&k==='V024004'&&c==='전선'))
 assert.equal(Object.keys(report11.officialDescriptions).length,607)
 const q=fixtureTransfer([{...earned7('V024004',9),assignedTrack:'웹공학'}],['웹공학','기업경영'])
 q.targets=['V021','R019']
 const result=transferCredits(q)
 assert.equal(result.recognized,3)
 assert.match(result.details[0].reason,/84쪽/)
 assert.equal(result.details[0].category,'전선')
 assert.deepEqual(JSON.parse(JSON.stringify(browserTransfer(q))),JSON.parse(JSON.stringify(result)))
 const old=fixtureTransfer([earned7('V024004',1)],['웹공학','기업경영'])
 assert.doesNotMatch(transferCredits({...old,targets:q.targets}).details[0].reason,/84쪽/)
})
import {indexHandbooks} from './handbooks.mjs'
test('인정표 원문과 보류 내역은 학기·소속·학수번호 단위로 중복 없이 공개한다',async()=>{
 const {handbooks,counts,departmentalNotes}=report11,h=counts.handbooks
 assert.equal(handbooks.length,9)
 assert.deepEqual([h.batchListed,h.batchReview,h.additionalListed,h.additionalReview],[1888,5,233,17])
 assert.deepEqual([h.totalListed,h.totalReview],[2355,28])
 assert.deepEqual([h.supplementListed,h.referenceOnly,h.enrollmentNotes,h.guidanceUpdates],[34,40,8,14])
 assert.deepEqual(h.followUp,{reviewed:28,resolved:0,remaining:28,byIssue:{category:19,missing:6,inactive:3}})
 assert.deepEqual(h.recheck,{reviewed:33,resolved:5,remaining:28,byIssue:{category:19,missing:6,inactive:3}})
 assert.equal(departmentalNotes.T022.order,2)
 const unique=new Set()
 for(const b of handbooks){
  assert.deepEqual(h.byTerm[b.year+'-'+b.term],{listed:b.listed.length,review:b.review.length})
  for(const [u,k,c,p,title,value] of [...b.listed,...b.review,...b.referenceOnly]){
   const key=[b.year,b.term,u,k].join('/')
   assert.ok(!unique.has(key)&&p>0&&c)
   unique.add(key)
   if(typeof value==='number')assert.ok(title&&value>0)
   else assert.ok(value.length>0)
  }
 }
 assert.equal(unique.size,2423)
 const first=handbooks.find(b=>b.year===2021)
 assert.equal(first.listed.find(([u,k])=>u==='V031'&&k==='V040017')[3]+first.offset,166)
 const endpoints={}
 mountEvidence({get:(k,v)=>endpoints[k]=v},{$queryRaw:async()=>[{data:report11}]},material())
 const res={set(){return this},json(x){this.data=x}}
 await endpoints['/api/v1/public/academics/evidence']({query:{summary:'1'}},res)
 assert.deepEqual(res.data.counts.handbooks,h)
 assert.equal(res.data.handbooks,undefined)
})
test('중복된 인정 근거, 변경된 과목명·학점은 재대조 전 게시하지 않는다',()=>{
 const load=name=>JSON.parse(readFileSync(new URL(name,import.meta.url)))
 const books=load('handbooks.json'),curriculum=load('curriculum-2026.json')
 const sections=load('academic-evidence.json').sections
 const check=()=>indexHandbooks(books,report11.spring2026,curriculum,sections)
 const added=sections.find(([t,k,,s,,u])=>t==='SPRING'&&k==='V030051'&&s==='A'&&u.includes('V031'))
 const original=added[4]
 added[4]='목4~50'
 assert.throws(check,/Recheck supplement/)
 added[4]=original
 const slot=sections.find(([t,k,,,time])=>t==='SPRING'&&k==='T028014'&&time.includes('화2~4M'))
 const time=slot[4]
 slot[4]='다른 시간'
 assert.throws(check,/Recheck handbook correction/)
 slot[4]=time
 const corrected=curriculum.courses.T028014.find(([t,u])=>t==='SPRING'&&u==='T026')
 corrected[4]++
 assert.throws(check,/Recheck handbook correction/)
 corrected[4]--
 books[0].rows.push(books[0].rows[0])
 assert.throws(check,/Invalid handbook row/)
 books[0].rows.pop()
 const ref=curriculum.courses.V024003.find(([t,u])=>t==='FALL'&&u==='V022')
 ref[4]++
 assert.throws(check,/Recheck handbook/)
})
test('재검증한 33건에는 원문 식별자와 사유를 남기고 근거가 일치하는 5건만 연결한다',()=>{
 const history=report11.handbooks.flatMap(b=>b.rechecked.map(a=>({...a,year:b.year,term:b.term})))
 assert.equal(history.length,33)
 for(const {year,term,unit,code,originalCode,status,note,page,category} of history){
  assert.ok(note&&originalCode)
  const data=enrichItem({kind:'COURSE',code}).recognitionEvidence
  assert.deepEqual(data.filter(r=>r.year===year&&r.term===term&&r.unit===unit),[{year,term,unit,status,page,category}])
  if(year===2026&&status==='review'){
   const extras=sectionFilter(code,{catalogYear:year,assignments:[{unit,term}]})
   assert.equal(extras.assignments[0].scheduled,false)
  }
 }
 const resolved=history.filter(r=>r.status==='listed')
 assert.deepEqual(resolved.map(x=>x.unit+'/'+x.code).sort(),
  ['D040/R01B002','K191/M020003','T026/T028014','V041/M020003','V042/M020003'])
 assert.equal(resolved.find(x=>x.corrected).originalCode,'TO28014')
 assert.equal(enrichItem({kind:'COURSE',code:'TO28014'}).recognitionEvidence,undefined)
 assert.equal(resolved.filter(r=>r.year===2021&&r.checkPage&&r.sourceName).length,4)
})
test('학교 설명과 기본 정보 및 학과 공지를 구분한다',()=>{
 const {officialDescriptions,officialCards,officialDirectory,departmentalNotes,prerequisites,names}=report11
 assert.equal(Object.keys(officialCards).length,129)
 assert.equal(Object.keys(officialDirectory).length,141)
 assert.ok(officialCards.V020023)
 const codes=[...Object.keys(officialDescriptions),...Object.keys(officialCards),...Object.keys(officialDirectory)]
 assert.equal(new Set(codes).size,877)
 assert.ok(codes.every(k=>names[k]))
 const prior=JSON.parse(readFileSync(new URL('academic-evidence.json',import.meta.url)))
 assert.ok(Object.keys(prior.officialDescriptions).every(k=>officialDescriptions[k]||officialCards[k]))
 assert.equal(Object.keys(departmentalNotes).length,34)
 for(const code of Object.keys(officialCards))assert.ok(names[code]&&!officialDescriptions[code])
 for(const {url,text} of Object.values(departmentalNotes))assert.ok(text&&['hansung.ac.kr','www.hansung.ac.kr'].includes(new URL(url).hostname))
 assert.ok(departmentalNotes.P018.additional.text.includes('복학'))
 assert.equal(report11.enrollmentNotes.R012011.page,43)
 assert.equal(prerequisites.Y040011,'Y040006')
 assert.ok(officialDescriptions.Y040011)
})
test('두 번째 보류 검토는 원래 보류만 포함하고 참고용 행은 자동 인정과 분리한다',()=>{
 const all=report11.handbooks.flatMap(b=>b.rechecked)
 assert.deepEqual(JSON.parse(JSON.stringify(all)),all)
 const checks=all.filter(a=>a.followUp)
 assert.equal(checks.length,28)
 assert.ok(checks.every(a=>a.status==='review'&&a.followUp.note&&a.followUp.issue===a.issue))
 assert.match(checks.find(a=>a.code==='T02A006').followUp.note,/2학점.*3학점/)
 assert.match(checks.find(a=>a.code==='T020038').followUp.note,/월10.*목10/)
 for(const b of report11.handbooks)for(const row of b.supplement){
  const {year,unit,code,status}=row
  const evidence=enrichItem({kind:'COURSE',code}).recognitionEvidence
  assert.equal(evidence.find(a=>a.year===year&&a.term==='SPRING'&&a.unit===unit).status,status)
  if(status==='referenceOnly'&&year===2026)
   assert.equal(sectionFilter(code,{catalogYear:year,assignments:[{unit,term:'SPRING'}]}).assignments[0].scheduled,false)
  if(unit==='D142')assert.match(row.limit,/학부제/)
 }
})
test('과거와 현행 인정 근거를 구분하고 불일치 소속에 전공 학점을 자동 배정하지 않는다',()=>{
 const run=(code,slot,owner,target)=>{
  const q=fixtureTransfer([{...earned7(code,slot),assignedTrack:owner}],[owner,'기업경영'])
  q.state.profile.current=10
  q.stats=progress(q.state,q.items,q.rules)
  q.targets=[target,'R019']
  const result=transferCredits(q)
  assert.deepEqual(JSON.parse(JSON.stringify(browserTransfer(q))),JSON.parse(JSON.stringify(result)))
  return result.details[0]
 }
 assert.match(run('V024004',3,'웹공학','V021').reason,/82쪽/)
 assert.match(run('V024003',10,'웹공학','V022').reason,/79쪽/)
 assert.equal(run('V023005',10,'웹공학','V044').status,'review')
 assert.match(run('V023005',10,'웹공학','V021').reason,/77쪽/)
 assert.equal(run('V031014',7,'전자','V035').status,'review')
})
test('수업 시간표의 해당 소속 분반을 확인해야 기본 추천 허용',()=>{
 const item=k=>catalog.find(x=>x.code===k)
 const h=offering13(item('V020010'),2026,'WINTER')
 assert.ok(h.parts.some(a=>a.unit==='V021'))
 assert.ok(!h.parts.some(a=>a.unit==='V022'))
 assert.equal(offering13(item('CTE0004'),2026,'SPRING'),null)
 // M111005 also has a regular 7 section. Only GEN0907 is special-only.
 assert.ok(offering13(item('M111005'),2026,'FALL'))
 assert.equal(offering13(item('GEN0907'),2026,'FALL'),null)
 for(const [term,slot] of [['SPRING',1],['SUMMER',1.5],['FALL',2],['WINTER',2.5]]){
  const list=checkAdvice11(catalog,{current:slot},2026,['웹공학','모바일소프트웨어'],new Set())
  for(const x of list.filter(x=>x.kind==='COURSE'))assert.ok(report11.sections[x.code]?.some(s=>s.term===term&&!s.time.startsWith('상상더학기')))
 }
})
