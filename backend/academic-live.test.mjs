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
