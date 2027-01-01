import { randomBytes, createHash } from 'node:crypto';
import { passwordHash,passwordMatches } from './dist/auth.js';
import {validLink} from './external-activities.mjs';
import { validWeekly29 } from './ui12/weekly-model.mjs';
import { validActivityState170 } from './ui12/activity-notifications.mjs';
import {checkAdmission83,pendingPlans98} from './admission.mjs';
const domain='@demo.invalid';
// Numeric IDs are still isolated in the virtual-only domain. They cannot be registered publicly.
const allowed=/^(?:demo-[a-z0-9]{4,18}|[0-9]{7})$/;
export const emailFor=id=>id+domain;
export const digest=x=>createHash('sha256').update(x).digest('hex');
export async function initSpaces(db){
  await db.$executeRaw`CREATE TABLE IF NOT EXISTS "DemoSpace" (
    "owner" uuid PRIMARY KEY REFERENCES "User"(id) ON DELETE CASCADE,
    "manager" boolean NOT NULL DEFAULT false,
    "rev" integer NOT NULL DEFAULT 0, "body" jsonb, "updated" timestamptz NOT NULL DEFAULT now())`;
}
async function insert(tx,id,hash,manager=false){
  const user=await tx.user.create({data:{email:emailFor(id),passwordHash:hash},select:{id:true}});
  await tx.$executeRaw`INSERT INTO "DemoSpace" ("owner","manager") VALUES (${user.id}::uuid,${manager})`;
}
export async function issue(db,manager=false){
  const id='demo-'+randomBytes(5).toString('hex');
  const password=randomBytes(18).toString('base64url');
  const hash=await passwordHash(password);
  await db.$transaction(tx=>insert(tx,id,hash,manager===true));
  return {id,password};
}
export async function signIn(db,b) {
  const id=typeof b?.id==='string'?b.id.trim().toLowerCase():'';
  if(!allowed.test(id)||typeof b?.password!=='string'||b.password.length<12||b.password.length>128)return null;
  const u=await db.user.findUnique({where:{email:emailFor(id)},select:{id:true,passwordHash:true}});
  const match=await passwordMatches(b.password,u?.passwordHash||('0'.repeat(32)+':'+'0'.repeat(128)));
  if(!u||!match)return null;
  const [space]=await db.$queryRaw`SELECT "rev" FROM "DemoSpace" WHERE "owner"=${u.id}::uuid`;
  if(!space)return null;
  const token=randomBytes(32).toString('base64url');
  await db.session.deleteMany({where:{userId:u.id,expiresAt:{lt:new Date()}}});
  await db.session.create({data:{tokenHash:digest(token),userId:u.id,expiresAt:new Date(Date.now()+8*3600000)}});
  return token;
}
export async function current(db,token) {
  if(!token||!/^[\w-]{43}$/.test(token))return null;
  const hash=digest(token);
  const [u]=await db.$queryRaw`SELECT s."userId" AS id, u.email, d.manager, d.rev,
    CASE WHEN d.body->>'setupDone'='true' THEN d.body->'profile' END AS incoming
    FROM "Session" s
    JOIN "User" u ON u.id=s."userId" JOIN "DemoSpace" d ON d.owner=u.id
    WHERE s."tokenHash"=${hash} AND s."expiresAt">now()`;
  if(!u?.email.endsWith(domain)||!allowed.test(u.email.split('@')[0]))return null;
  return {...u,name:u.email.split('@')[0],hash};
}
export async function readSpace(db,u) {
  const [r]=await db.$queryRaw`SELECT body,rev FROM "DemoSpace" WHERE owner=${u.id}::uuid`;
  return r;
}
function validExternal(rows){
 if(rows===undefined)return true;
 return Array.isArray(rows)&&rows.length<=100&&rows.every(x=>x&&typeof x.id==='string'&&validLink(x.id,x.url)&&
  [x.name,x.org].every(v=>typeof v==='string'&&v.trim()&&v.length<=180)&&typeof x.term==='number'&&Number.isInteger(x.term*2)&&x.term>=1&&x.term<100)&&
  new Set(rows.map(x=>x.id)).size===rows.length;
}
export function validState(s){
  const okEntry=e=>typeof e?.code==='string'&&/^[A-Za-z0-9._-]{1,60}$/.test(e.code)&&Number.isFinite(e.term)&&e.term>0&&e.term<100;
  return s===null||!!(s&&typeof s==='object'&&s.profile&&Number.isInteger(s.profile.entry)&&
    Number.isFinite(s.profile.current)&&Array.isArray(s.history)&&s.history.length<=1000&&s.history.every(okEntry)&&
    Array.isArray(s.plans)&&s.plans.length>0&&s.plans.length<=50&&s.plans.every(p=>typeof p?.id==='string'&&Array.isArray(p.leave)&&Array.isArray(p.tracks)&&p.tracks.length===2&&p.tracks.every(t=>typeof t==='string')&&Array.isArray(p.entries)&&p.entries.length<=550&&p.entries.every(okEntry)&&validExternal(p.external17))&&s.plans.some(p=>p.id===s.active)&&validWeekly29(s.weekly29)&&validActivityState170(s.activityCenter170));
}
export async function writeSpace(db,u,b){
  if(!b||b.account!==u.name||!Number.isSafeInteger(b.rev)||!validState(b.body))return {error:'계정이나 입력 형식을 확인하세요.',status:400};
  // Use the stored enrollment. A client cannot unlock a track through
  // profile changes, copied plans, a reset, or a restored version.
  if(u.incoming?.tracksPending&&!u.incoming.admissionPolicy){
    const s=b.body,p=s?.profile;
    if(!s?.setupDone||p.admissionPolicy!==undefined||p.tracksPending!==true||p.track1!==''||p.track2!==''||
      ['admissionUnit','entry','name','studyTerm','current'].some(k=>p[k]!==u.incoming[k])||JSON.stringify(p.conditions)!==JSON.stringify(u.incoming.conditions))
      return {status:400,error:'신입생 트랙 신청 전에는 소속과 트랙을 변경할 수 없어요.'};
    const issue=pendingPlans98(s);
    if(issue)return {status:400,error:issue};
  }else{
    // Compare to persisted plans so a legacy assignment can be kept without
    // authorizing a different pair. The revision guard below still controls writes.
    const stored=u.incoming?(await readSpace(db,u))?.body:null;
    const error=checkAdmission83(u.incoming,b.body,stored?.plans);
    if(error)return {status:400,error};
  }
  const serialized=JSON.stringify(b.body);
  const [updated]=await db.$queryRaw`UPDATE "DemoSpace" SET body=${serialized}::jsonb,rev=rev+1,updated=now()
    WHERE owner=${u.id}::uuid AND rev=${b.rev} RETURNING rev`;
  return updated||{status:409,error:'다른 창의 변경을 보호하기 위해 저장을 멈췄어요. 새로고침 후 다시 확인하세요.'};
}
