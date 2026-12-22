import 'reflect-metadata';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {material,describe,makeRules,tracks} from './school.mjs';
import {progress,recommend} from './guide.mjs';
import {writeSpace,validState,signIn} from './spaces.mjs';
import {adminChange} from './campus.mjs';
import {createPortal} from './portal.mjs';
import {resolveCourse,termOf} from './curriculum.mjs';
const items=material().map(describe);
const s={profile:{entry:2022,current:6},active:'m',history:[],plans:[{id:'m',entries:[],leave:[],tracks:['빅데이터','모바일소프트웨어']}]};
test('2026 교과목 원본의 학기별 행 수와 과목코드 중복 제거',()=>{
 const current=items.filter(c=>c.catalogYear===2026);
 assert.equal(current.length,1846);
 const rows=current.flatMap(c=>c.assignments);
 assert.deepEqual([1,1.5,2,2.5].map(t=>rows.filter(x=>x.term===termOf(t)).length),[2081,41,2120,28]);
 assert.equal(items.filter(c=>c.legacy).length,71);
 assert.equal(current.filter(c=>c.inactive).length,50);
 assert.equal(items.find(c=>c.code==='T020038').credits,2);
});
test('전공별 학점과 계절학기별 배정을 분리하고 모호한 학점은 보류',()=>{
 const design=items.find(c=>c.code==='V070075');
 assert.equal(resolveCourse(design,2,['생산물류시스템']).credits,2);
 assert.equal(resolveCourse(design,2,['산업공학']).credits,3);
 assert.equal(resolveCourse(design,2,['생산물류시스템','산업공학']),null);
 const course=items.find(c=>c.code==='V020010');
 assert.equal(resolveCourse(course,2.5,['빅데이터']).perTrack.빅데이터,'전선');
 assert.deepEqual(resolveCourse(course,1.5,['빅데이터']).tracks,[]);
 assert.ok(items.find(c=>c.code==='GEN0951').offeredTerms.includes('WINTER'));
});
test('학교 목록과 학번별 교양 조건',()=>{
 assert.equal(new Set(items.map(c=>c.code)).size,items.length);
 assert.ok(items.length>800&&tracks.length>45);
 assert.equal(items.find(c=>c.code==='V020010').perTrack.빅데이터,'전선');
 assert.equal(items.find(c=>c.code==='GEN0941').area,'과학기술');
 assert.equal(makeRules(2022).minGeneralCredits,28);assert.equal(makeRules(2025).minGeneralCredits,31);
});
test('전공 중복, 재수강, 성적과 비교과 인정 구분',()=>{
 const input=structuredClone(s);
 const row=(code,term,status='done')=>({code,term,status});
 input.history=[row('V020010',1,'failed'),{...row('V020010',2),assignedTrack:'빅데이터',grade:'A0'},row('V020010',3),row('REQ0311',1),row('REQ0312',2),row('GEN0941',4),row('HSU-HSP3',1)];
 input.plans[0].entries=[row('V020010',7),row('GEN0926',7)];
 let a=progress(input,items,makeRules(2022));
 assert.equal(a.total,8);assert.equal(a.points,0);assert.deepEqual(a.credit,[3,0]);assert.equal(a.projected,11);
 input.history.at(-1).recognitionVerified=true;
 assert.equal(progress(input,items,makeRules(2022)).points,100);
});
test('추천 모델은 유사 직무와 기존 계획을 반영하고 분류 근거가 없으면 판단을 보류',()=>{
 for(const [q,job] of [['백엔드 개발자','백엔드 개발'],['앱 개발자','프론트엔드·앱'],['AI 개발자','AI·데이터'],['정보보안','정보보안']]){
  const r=recommend(q,s.plans[0].tracks,new Set(['V020010']),items,4);
  assert.equal(r.job,job);assert.ok(r.courses.length);assert.ok(!r.courses.some(c=>c.code==='V020010'));
 }
 assert.ok(recommend('',[],new Set(),items).message);
});
test('잘못된 계정과 임의 출처, 타 계정의 저장 차단',async()=>{
 assert.ok(validState(s));assert.ok(!validState({...s,plans:[]}));
 assert.equal(await signIn({}, {id:'student@example.com',password:'virtual-user-only'}),null);
 assert.equal((await writeSpace({}, {name:'demo-user1'},{account:'demo-user2',rev:0,body:s})).status,400);
 assert.ok((await adminChange({},{type:'item',sourceUrl:'https://university.invalid'})).error);
});
test('공통 목록에서 숨기기와 복원은 이수 자료를 수정하지 않는다',async()=>{
 const sql=[];
 const db={catalogItem:{findUnique:async()=>({demo:false})},$executeRaw:async(parts,code)=>sql.push([parts.join('?'),code])};
 for(const retired of [true,false])assert.deepEqual(await adminChange(db,{type:'retire',code:'TEST1',retired}),{ok:true});
 assert.equal(sql.length,2);
 assert.match(sql[0][0],/^INSERT INTO "RetiredListing"/);
 assert.match(sql[1][0],/^DELETE FROM "RetiredListing"/);
 assert.equal(sql[0][1],'TEST1');
});
test('공개 가입 및 일반 계정 로그인 금지, 관리자·개인 API는 세션 필수',async t=>{
 process.env.DATABASE_URL='postgresql://localhost:5432/hsu_draft_test';
 const app=await createPortal();await app.listen(0,'127.0.0.1');t.after(()=>app.close());
 const api=async(path,body={})=>fetch((await app.getUrl())+path,{method:'POST',headers:{'Content-Type':'application/json','X-HR':'1'},body:JSON.stringify(body)});
 for(const path of ['/api/v1/auth/login','/api/v1/auth/register'])assert.equal((await api(path)).status,403);
 for(const path of ['issue','save','manage','analysis','check','logout'])assert.equal((await api('/session/'+path)).status,401);
 assert.equal((await api('/session/login',{id:'student@invalid.test',password:'ignored'})).status,401);
});
