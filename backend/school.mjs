import 'reflect-metadata';
import {enrichItem,setGroups,syncEvidence,sectionFilter} from './academic-evidence.mjs'
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { DbService } from './dist/db.service.js';
import { initSpaces } from './spaces.mjs';
import {cohort,syncPolicy,evidence,sharedFoundation} from './academics.mjs';
import {initNotices} from './programs.mjs';
import {provisionShowcase,advanceWinterShowcase} from './showcase.mjs';
import { mergeCourses,extraInfo,specialLabels,syncCurriculum } from './curriculum.mjs';
import {archivedCatalog,previousAssignments,syncHistory,legacyLabels} from './academic-history.mjs';

// Registrar listings are evidence of a past offering, not a guarantee of future availability.
const {sources,courses:legacy,programs}=JSON.parse(readFileSync(new URL('./hsu-data.json',import.meta.url),'utf8'));
export {sources,programs};
Object.assign(sources,evidence);
export const courses=mergeCourses(legacy);
const info = new Map(courses.map(c => [c.c,c]));
const historical = archivedCatalog(new Set(info.keys()));
const oldItems = new Map(historical.map(x=>[x.code,x]));
export const tracks = [...new Set(courses.flatMap(c=>Object.keys(c.t)))].sort((a,b)=>a.localeCompare(b,'ko'));
export const categories = ['전기','전필','전선','교필','선필교','일교','일선',...specialLabels,...legacyLabels,'비교과'];
export const years = Array.from({length:10},(_,i)=>2017+i);
export function makeRules(entryYear) {
  const c=cohort(entryYear)
  return { ...c,sharedFoundation:c.majorSplit?sharedFoundation:[],
    regularLimit:18, seasonalLimit:6, minGpa:2, trackMin:39, majorRequired:c.majorSplit?15:0, majorBasic:c.majorSplit?3:0,
    tracks:Object.fromEntries(tracks.map(name=>[name,{minCredits:39,required:[]}])) };
}
// These handbook rows are read-only and apply only to confirmed conversions.
// The earliest row covers 2005 and earlier. Keep the student's actual entry year.
export const convertedRules110=Object.fromEntries(Array.from({length:17},(_,i)=>{
  const entry=2000+i
  const {tracks:unused,...r}=makeRules(Math.max(2005,entry))
  return [entry,{...r,entry,convertedOnly:true}]
}))
export function material() {
  const items = courses.map(c=>({
    code:c.c, name:c.n, credits:c.cr, points:0, kind:'COURSE', baseCategory:c.b,
    tracks:Object.keys(c.t), prerequisites:[], offeredTerms:c.s,
    equivalenceGroup:/^REQ0(31|42)[123]$/.test(c.c)?c.c.slice(0,-1):null,
    verified:false, demo:false, sourceUrl:c.url||sources[c.s[0]]
  }));
  for(const [code,name,points,src] of programs) items.push({code,name,kind:'PROGRAM',credits:0,points,baseCategory:'비교과',tracks:[],prerequisites:[],offeredTerms:[],equivalenceGroup:code.startsWith('HSU-IS0')&&['HSU-IS05','HSU-IS06'].includes(code)?'IS-GROUP':null,sourceUrl:sources[src],verified:false,demo:false});
  return items.concat(historical);
}
setGroups(material())
export function describe(c) {
  c=enrichItem(c)
  const m=info.get(c.code);
  const original=m && c.baseCategory===m.b && JSON.stringify(c.tracks)===JSON.stringify(Object.keys(m.t));
  const perTrack=Object.fromEntries(c.tracks.map(t=>[t,original?m.t[t]:c.baseCategory]));
  const extras=original&&m.n===c.name&&m.cr===c.credits&&(!m.url||m.url===c.sourceUrl)?extraInfo(c.code):{};
  const old=oldItems.get(c.code);
  const archived=old&&!c.verified&&c.name===old.name&&c.credits===old.credits&&c.sourceUrl===old.sourceUrl&&!c.offeredTerms.length;
  const past=!c.verified&&(archived||extras.catalogYear||extras.legacy)?previousAssignments(c.code):undefined;
  const unnamed=!c.verified&&c.kind==='COURSE'&&c.name==='null'
  return {...c,...sectionFilter(c.code,extras),...(unnamed?{name:'과목명 확인 필요',titleMissing:true}:{}),...(archived?{archived:true,inactive:true}:{}),...(past?{past}:{}),
    perTrack,area:c.baseCategory==='선필교'?m?.a||'':'',level:m?.y||0};
}
export async function seed(db) {
  const rows=material();
  if(rows.length!==new Set(rows.map(c=>c.code)).size || rows.some(c=> !categories.includes(c.baseCategory)||!c.name || c.name.length>100 || !c.sourceUrl)) throw Error('Invalid source listing');
  return db.$transaction(async tx=>{
    // Retire listings without losing references from existing roadmaps or grades.
    await tx.$executeRaw`CREATE TABLE IF NOT EXISTS "RetiredListing" (
      code text PRIMARY KEY REFERENCES "CatalogItem"(code) ON DELETE CASCADE)`;
    let inserted=0;
    for(let i=0;i<rows.length;i+=120) inserted+=(await tx.catalogItem.createMany({data:rows.slice(i,i+120),skipDuplicates:true})).count;
    const verified=await syncCurriculum(tx,rows,legacy,sources);
    const history=await syncHistory(tx);
    const reference=await syncPolicy(tx);
    const evidenceReport=await syncEvidence(tx,rows)
    await initNotices(tx);
    for(const entryYear of years) {
      const latest=await tx.ruleSet.findFirst({where:{entryYear},orderBy:{version:'desc'}});
      const id='HSU-2026-B-'+entryYear;
      if(latest&&!latest.id.startsWith('DEMO-')&&latest.id!=='HSU-2026-A-'+entryYear) continue;
      await tx.ruleSet.create({data:{id,entryYear,version:(latest?.version??0)+1,verified:false,rules:makeRules(entryYear),sources}});
    }
    console.log('HSU evidence',JSON.stringify(evidenceReport))
    console.log('HSU 2026 verified '+JSON.stringify(verified));
    console.log('HSU academic references '+JSON.stringify(reference));
    const [feed]=await tx.$queryRaw`SELECT count(*)::int AS notices FROM "ProgramNotice"`;
    return {inserted,courseCount:courses.length,history,notices:feed.notices};
  },{timeout:120000});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const db=new DbService();
  try {
    console.log('HSU catalog import',await seed(db));
    await initSpaces(db);
    const items=material().map(describe);
    await provisionShowcase(db,items);
    console.log('HSU winter showcase updates',await advanceWinterShowcase(db,items));
  }
  catch(e) {console.error('HSU import failed',e.code||e.name);process.exitCode=1;}
  finally {await db.$disconnect();}
}
