import {test} from 'node:test';
import assert from 'node:assert/strict';
import {material,describe} from '../school.mjs';
import {advanceWinterShowcase,showcase} from '../showcase.mjs';
import {termOf} from '../curriculum.mjs';

const items=material().map(describe);
const ids=new Set('XP14067 XP14130 XP14097 XP14100 XP14239 XP14073 XP14215 XP14238 XP14289'.split(' '));
const pairs=[['Y070008','Y070010'],['GEN0966','GEN0778'],['R010119','GEN0951']];
function fixture(){
 const rows=pairs.map((_,i)=>({owner:i,rev:5,body:showcase(i,items,ids)}));
 rows[0].body.weekly29={classes:[],events:[]};
 rows[0].body.drafts.note='keep';
 rows[0].body.history[0].grade='B0';
 let applied=false;
 return {rows,async $transaction(work){
  const writes=[];
  const result=await work({
   async $queryRaw([sql]){
    if(sql.includes('to_regclass'))return [{name:'VirtualClassImport'}];
    assert.match(sql,/FOR UPDATE OF d/);
    return [...rows].reverse();
   },
   async $executeRaw([sql],data,owner,rev){
    if(sql.includes('INSERT INTO'))return applied?0:1;
    assert.match(sql,/UPDATE "DemoSpace"/);
    assert.equal(rows[owner].rev,rev);
    writes.push({owner,rev:rev+1,body:JSON.parse(data)});
    return 1;
   }
  });
  for(const row of writes)rows[row.owner]=row;
  applied=true;
  return result;
 }};
}
test('2026 winter keeps saved work, completes only fall courses and enrolls each demo once',async()=>{
 const db=fixture(),before=structuredClone(db.rows);
 assert.equal(await advanceWinterShowcase(db,items),3);
 for(const {owner:i,rev,body} of db.rows){
  const prev=before[i].body;
  const fall=prev.profile.current,winter=fall+0.5;
  assert.equal(rev,6);
  assert.equal(termOf(winter),'WINTER');
  assert.equal(body.profile.current,winter);
  assert.equal(body.profile.studyTerm,winter);
  const taking=body.history.filter(h=>h.status==='doing');
  assert.deepEqual(taking.map(h=>h.code),pairs[i]);
  assert.ok(taking.every(h=>h.term===winter&&h.studyTerm===winter&&h.grade===null));
  assert.equal(taking.reduce((n,h)=>n+items.find(c=>c.code===h.code).credits,0),6);
  assert.deepEqual(body.plans[0].entries.slice(-2).map(e=>[e.code,e.term]),pairs[i].map(c=>[c,winter]));
  const restored=structuredClone(body);
  restored.history.splice(-2);
  restored.plans[0].entries.splice(-2);
  restored.profile.current=restored.profile.studyTerm=fall;
  const courses=restored.history.filter(h=>h.term===fall&&!h.code.startsWith('XP'));
  assert.equal(courses.length,[5,6,6][i]);
  for(const h of courses){
   assert.equal(h.status,'done');
   assert.equal(h.grade,null);
   h.status='doing';
  }
  assert.deepEqual(restored,prev);
 }
 db.rows[2].body.profile.goal='edited after import';
 const saved=structuredClone(db.rows);
 assert.equal(await advanceWinterShowcase(db,items),0);
 assert.deepEqual(db.rows,saved);
});
test('winter import skips unprovisioned databases and protects changed students or unavailable courses',async()=>{
 assert.equal(await advanceWinterShowcase({$transaction:fn=>fn({$queryRaw:async()=>[{name:null}]})},items),0);
 for(const change of [
  rows=>rows.pop(),
  rows=>{rows[1].body.profile.name=rows[0].body.profile.name},
  rows=>{rows[0].body.history.find(h=>h.status==='doing').grade='F'},
  rows=>{rows[2].body.plans[0].entries.push({code:'GEN0951',term:6.5})},
  rows=>{rows[2].body.history.push({code:'GEN0951',term:1,status:'done'})},
 ]){
  const db=fixture();
  change(db.rows);
  const before=structuredClone(db.rows);
  await assert.rejects(advanceWinterShowcase(db,items));
  assert.deepEqual(db.rows,before);
 }
 await assert.rejects(advanceWinterShowcase(fixture(),items.filter(c=>c.code!=='R010119')),/winter offering/);
});
