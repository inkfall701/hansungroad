import { readFileSync } from 'node:fs';

// Public course facts only. No student, instructor, session or attendance fields.
const source=JSON.parse(readFileSync(new URL('./curriculum-2026.json',import.meta.url),'utf8'));
export const year=source.year;
export const links=source.sources;
export const department=source.departments;
export const terms=['SPRING','SUMMER','FALL','WINTER'];
export const majorLabels=['전기','전필','전선'];
export const specialLabels=['MD전선','복전선','연전선','부전선','전지'];
const commonUnits=['학점인정','단과대학구분없음','IPP','일학습병행','일반선택','교양필수','선택필수교양','일반교양','K-MOOC'];
const trackName=id=>department[id].replace(/트랙$/,'');
const distinct=values=>[...new Set(values)];
export const detail=new Map();
const records=[];

export function mergeCourses(legacy) {
  detail.clear();records.length=0;
  const byCode=new Map(legacy.map(c=>[c.c,c]));
  for(const [code,rows] of Object.entries(source.courses)){
    const variants=[];
    for(const [term,unit,name,category,credits,level,active] of rows){
      if(!/^[A-Z0-9]{7}$/.test(code)||!terms.includes(term)||!department[unit]||
        !Number.isInteger(credits)||credits<1||credits>12||!name||name.length>100||
        !Number.isInteger(level)||level<0||level>5||typeof active!=='boolean')throw Error('Bad academic record '+code);
      const season=term==='SUMMER'||term==='WINTER';
      const r={code,term,unit,name,category,credits,level,active,department:department[unit],
        track:trackName(unit),source:season?links.season:links.regular};
      variants.push(r);records.push(r);
    }
    const active=variants.filter(r=>r.active), usable=active.length?active:variants;
    const t={};
    for(const r of usable){
      if(!majorLabels.includes(r.category)||commonUnits.includes(r.department))continue;
      t[r.track]=t[r.track]&&t[r.track]!==r.category?'확인 필요':r.category;
    }
    const old=byCode.get(code);
    const kinds=distinct(usable.map(r=>r.category));
    const b=majorLabels.slice().reverse().find(k=>kinds.includes(k))||kinds[0];
    const variantsCr=distinct(usable.map(r=>r.credits)).sort((a,b)=>a-b);
    const exemplar=usable[0];
    const c={c:code,n:exemplar.name,cr:exemplar.credits,y:exemplar.level,b,t,
      s:terms.filter(term=>active.some(r=>r.term===term)),a:old?.a||'',url:exemplar.source};
    detail.set(code,{variants,active:!!active.length,variantsCr});
    byCode.set(code,c);
  }
  if(new Set(records.map(r=>[r.term,r.unit,r.code].join(':'))).size!==records.length)throw Error('Duplicate course assignment');
  return [...byCode.values()];
}

export function extraInfo(code) {
  const row=detail.get(code);
  if(!row)return {legacy:true};
  return {catalogYear:year,inactive:!row.active,creditOptions:row.variantsCr,
    assignments:row.variants.map(({term,unit,department,category,credits,level,active,track})=>({term,unit,department,category,credits,level,active,track}))};
}

export function termOf(slot){
  return terms[(Math.floor(slot)%2?0:2)+(Number.isInteger(slot)?0:1)];
}
export function resolveCourse(c,slot,selected,assigned){
  if(!c?.assignments)return c;
  const candidates=c.assignments.filter(x=>x.term===termOf(slot)&&x.active);
  const eligible=candidates.filter(x=>selected.includes(x.track)&&majorLabels.includes(x.category));
  const chosen=eligible.filter(x=>x.track===assigned);
  const pool=chosen.length?chosen:eligible.length?eligible:candidates;
  const amounts=distinct(pool.map(x=>x.credits));
  if(c.creditOptions.length>1&&amounts.length!==1)return null;
  return {...c,credits:amounts[0]??c.credits,
    tracks:distinct(eligible.map(x=>x.track)),
    perTrack:Object.fromEntries(eligible.map(x=>[x.track,x.category]))};
}

// The catalog stores one entry per code. Retain the full per-term and per-unit
// facts separately. Only supersede unmodified records from the old handbook.
export async function syncCurriculum(tx,rows,legacy,sources){
  await tx.$executeRaw`CREATE TABLE IF NOT EXISTS "CourseCurriculum" (
    year integer NOT NULL, term text NOT NULL, unit text NOT NULL,
    code text NOT NULL REFERENCES "CatalogItem"(code), department text NOT NULL,
    name text NOT NULL, category text NOT NULL, credits integer NOT NULL,
    level integer NOT NULL, active boolean NOT NULL, source text NOT NULL,
    PRIMARY KEY(year,term,unit,code))`;
  const old=new Map(legacy.map(c=>[c.c,c]));
  const updates=rows.filter(x=>detail.has(x.code)&&old.has(x.code)).map(x=>{
    const o=old.get(x.code);
    return {...x,oldName:o.n,oldCredits:o.cr,oldSource:sources[o.s[0]],oldCategory:o.b,oldTracks:Object.keys(o.t)};
  });
  const updated=await tx.$executeRaw`UPDATE "CatalogItem" AS c SET
    name=x.name,credits=x.credits,"baseCategory"=x."baseCategory",tracks=x.tracks,
    "offeredTerms"=x."offeredTerms", "sourceUrl"=x."sourceUrl"
    FROM jsonb_to_recordset(${JSON.stringify(updates)}::jsonb) AS x(
      code text,name text,credits float8,"baseCategory" text,tracks text[],
      "offeredTerms" "TermType"[],"sourceUrl" text,"oldName" text,"oldCredits" float8,
      "oldSource" text,"oldCategory" text,"oldTracks" text[])
    WHERE c.code=x.code AND c.kind='COURSE' AND NOT c.verified AND NOT c.demo
      AND c.name=x."oldName" AND c.credits=x."oldCredits" AND c.tracks=x."oldTracks"
      AND c."baseCategory"=x."oldCategory" AND c."sourceUrl"=x."oldSource"`;
  for(let i=0;i<records.length;i+=400){
    const chunk=records.slice(i,i+400);
    await tx.$executeRaw`INSERT INTO "CourseCurriculum" (year,term,unit,code,department,name,category,credits,level,active,source)
      SELECT ${year}::int,term,unit,code,department,name,category,credits,level,active,source
      FROM jsonb_to_recordset(${JSON.stringify(chunk)}::jsonb) AS x(term text,unit text,code text,department text,
        name text,category text,credits int,level int,active boolean,source text)
      ON CONFLICT (year,term,unit,code) DO NOTHING`;
  }
  const [result]=await tx.$queryRaw`SELECT count(*)::int AS assignments,count(DISTINCT c.code)::int AS courses,
    count(*) FILTER (WHERE c.term='SPRING')::int AS spring,count(*) FILTER (WHERE c.term='FALL')::int AS fall,
    count(*) FILTER (WHERE c.term='SUMMER')::int AS summer,count(*) FILTER (WHERE c.term='WINTER')::int AS winter
    FROM "CourseCurriculum" c JOIN "CatalogItem" i ON i.code=c.code
    WHERE c.year=${year}::int AND i.kind='COURSE' AND NOT i.demo`;
  if(result.assignments!==records.length||result.courses!==detail.size)throw Error('Curriculum totals differ');
  return {updated,...result};
}
