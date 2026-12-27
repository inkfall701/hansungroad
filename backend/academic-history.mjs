import {readFileSync} from 'node:fs'
import {links,terms,year,resolveCourse,termOf,specialLabels} from './curriculum.mjs'

const data=JSON.parse(readFileSync(new URL('./curriculum-history.json',import.meta.url),'utf8'))
const supplement=JSON.parse(readFileSync(new URL('./curriculum-supplement.json',import.meta.url),'utf8'))
const official=JSON.parse(readFileSync(new URL('./curriculum-2026.json',import.meta.url),'utf8'))
const historical=new Map()
const assignments=[]
export const legacyLabels=['토대','소양','핵심','기초','자율','교직필','교직선']
const categories=new Set(['전기','전선','전필','교필','선필교','일교','일선',...specialLabels,...legacyLabels])
const roster={}
export const coverage={units:data.units,terms:roster,asOf:supplement.asOf}
export const trackTimeline={}
for(const [key,value] of Object.entries(data.terms)){
 const [y,t]=key.split('-')
 const listed=value.split(' ')
 if(!terms.includes(t)||+y<2017||+y>year||listed.some(u=>!data.units[u])||new Set(listed).size!==listed.length)throw Error('Invalid directory '+key)
 roster[key]={listed,loaded:[],empty:[]}
 if(t==='SPRING'||t==='FALL')for(const u of listed){
  if(data.units[u].endsWith('트랙'))(trackTimeline[u]??=[]).push(key)
 }
}
for(const key of Object.keys(supplement.empty))if(!roster[key])throw Error('Unknown term '+key)
for(const [key,rows] of [...Object.entries(data.courses),...Object.entries(supplement.courses)]){
 const [semester,unit]=key.split(':'),[y,term]=semester.split('-')
 const department=data.units[unit],track=department?.replace(/트랙$/,'')
 if(!roster[semester]?.listed.includes(unit)||roster[semester].loaded.includes(unit)||+y>=year||!rows.length)throw Error('Invalid course table '+key)
 roster[semester].loaded.push(unit)
 const seen=new Set()
 for(const [code,name,category,credits,level,active,capstone] of rows){
  // Preserve the registrar's explicit zero for this unit only. The same
  // course has three credits under P011, which must never leak into P010.
  const zero=key==='2022-SPRING:P010'&&code==='P010126'
  if(!/^[A-Z0-9]{7}$/.test(code)||seen.has(code)||!name||name.length>100||/[@<>]|https?:|010-\d{4}/i.test(name)||
    !categories.has(category)||
    !Number.isInteger(credits)||credits<(zero?0:1)||credits>12||!Number.isInteger(level)||level<0||level>5||
    typeof active!=='boolean'||(typeof capstone!=='boolean'&&capstone!==null))throw Error('Invalid historical course '+key+' '+code)
  seen.add(code)
  const source=['SUMMER','WINTER'].includes(term)?links.season:links.regular
  const row={year:+y,term,unit,code,name,category,credits,level,active,capstone,department,track,source}
  assignments.push(row)
  if(!historical.has(code))historical.set(code,[])
  historical.get(code).push(row)
 }
}
// Timetable filters describe hosts. A seasonal offering can be cross-listed under additional units.
for(const rows of Object.values(official.courses))for(const [term,unit] of rows){
 const slot=roster[year+'-'+term]
 if(!slot.loaded.includes(unit))slot.loaded.push(unit)
}
// Timetable explicitly returned "출력할 데이터가 없습니다". This does not
// establish non-recognition. Never promote these entries to loaded tables.
const checkedEmpty={
 '2019-WINTER':['R014','R017','R01B'],'2020-SUMMER':['R019','R01B'],
 '2020-WINTER':['R012'],'2022-WINTER':['T013'],'2024-WINTER':['V033'],
 '2025-SUMMER':['V036'],'2025-WINTER':['P01B'],'2026-SUMMER':['V024','V074']
}
for(const [key,slot] of Object.entries(roster)){
 slot.loaded.sort()
 slot.empty=[...(checkedEmpty[key]||[]),...(supplement.empty[key]||[])].sort()
 if(new Set(slot.empty).size!==slot.empty.length||slot.empty.some(u=>!slot.listed.includes(u)||slot.loaded.includes(u)))throw Error('Conflicting empty table '+key)
 slot.missing=slot.listed.filter(u=>!slot.loaded.includes(u)&&!slot.empty.includes(u))
 if(/-(SPRING|FALL)$/.test(key)&&slot.listed.some(u=>data.units[u].endsWith('트랙')&&!slot.loaded.includes(u))){
  throw Error('Incomplete track coverage '+key)
 }
}

// The timetable sometimes includes extra cross-listed units that are not in
// the directory. Only the intersection belongs in the coverage numerator.
const summary=()=>({listed:0,loaded:0,empty:0,missing:0,additional:0,rows:0})
const regular=summary(),seasonal=summary(),byYear={}
const keys=new Set(Object.keys(official.courses))
for(const [key,slot] of Object.entries(roster)){
 const [y,t]=key.split('-')
 const group=['SPRING','FALL'].includes(t)?regular:seasonal
 slot.rows=0
 for(const stats of [group,byYear[y]??=summary()]){
  const n=slot.listed.length-slot.empty.length-slot.missing.length
  stats.listed+=slot.listed.length
  stats.loaded+=n
  stats.additional+=slot.loaded.length-n
  stats.empty+=slot.empty.length
  stats.missing+=slot.missing.length
 }
}
const untitled=new Set()
let untitledRows=0
function countRow(y,term,code,name){
 if(name==='null'){untitled.add(code);untitledRows++}
 roster[y+'-'+term].rows++
 byYear[y].rows++
 const group=['SPRING','FALL'].includes(term)?regular:seasonal
 group.rows++
}
for(const row of assignments){keys.add(row.code);countRow(row.year,row.term,row.code,row.name)}
for(const [code,rows] of Object.entries(official.courses))for(const [t,,name] of rows)countRow(year,t,code,name)
coverage.summary={regular,seasonal,byYear,untitledCodes:untitled.size,untitledRows,rows:regular.rows+seasonal.rows,codes:keys.size,
 trackCodes:Object.keys(trackTimeline).length,trackTables:Object.values(trackTimeline).flat().length,
 reviewPairs:Object.values(trackTimeline).reduce((n,slots)=>n+new Set(slots.map(k=>k.slice(0,4))).size,0)}

export function archivedCatalog(known){
 const result=[]
 for(const [code,rows] of historical){
  if(known.has(code))continue
  // Retain the original display record for entries already referenced by saved plans.
  const firstImport=rows.filter(r=>['SPRING','FALL'].includes(r.term)&&
    (r.department.endsWith('트랙')||([2022,2024,2025].includes(r.year)&&['L11E','L11F','L11G'].includes(r.unit))))
  // The supplementary tables are appended after earlier imports. Adding a
  // department must not change the identity of a previously saved catalog row.
  const baseline=rows.filter(r=>Object.hasOwn(data.courses,r.year+'-'+r.term+':'+r.unit))
  const group=firstImport.length?firstImport:baseline.length?baseline:rows
  const origin=supplement.catalogOrigins[code]
  const row=origin?group.find(r=>r.year+'-'+r.term+':'+r.unit===origin):(group.findLast(r=>r.active)??group.at(-1))
  if(!row)throw Error('Missing archived catalog reference '+code)
  result.push({code,name:row.name,credits:row.credits,points:0,kind:'COURSE',baseCategory:row.category,
    tracks:[],prerequisites:[],offeredTerms:[],equivalenceGroup:/^REQ0(31|42)[123]$/.test(code)?code.slice(0,-1):null,
    verified:false,demo:false,sourceUrl:row.source})
 }
 return result
}

export function previousAssignments(code){
 return historical.get(code)?.map(({year,term,unit,track,category,credits,level,name,active,capstone})=>
   ({year,term,unit,track,category,credits,level,name:name==='null'?'과목명 확인 필요':name,active,capstone}))
}

// History never participates in offering13 or future planning. A missing table does
// not invalidate an existing transcript. Retain the registrar's old category verbatim.
export function resolveHistory(item,slot,tracks,assigned,base){
 const y=Number.isInteger(base)?base+Math.floor((slot-1)/2):null
 const fallback=()=>item?.archived?null:resolveCourse(item,slot,tracks,assigned)
 if(!item?.past||!y||y>=2026)return fallback()
 const rows=item.past.filter(r=>r.year===y&&r.term===termOf(slot)&&r.active)
 if(!rows.length)return fallback()
 const majors=rows.filter(r=>tracks.includes(r.track)&&['전기','전필','전선','토대','전지'].includes(r.category))
 // A renamed department can share its display name with a different unit during the transition.
 const collision=majors.some(r=>(!assigned||assigned===r.track)&&majors.some(x=>x.unit!==r.unit&&x.track===r.track))
 if(collision){
  const choices=majors.filter(r=>!assigned||assigned===r.track)
  if(new Set(choices.map(x=>x.credits)).size!==1)return null
  return {...item,tracks:[],perTrack:{},credits:choices[0].credits,baseCategory:'확인 필요',unitReview:true}
 }
 const explicit=majors.filter(r=>r.track===assigned)
 if(assigned&&!explicit.length)return fallback()
 const selected=explicit.length?explicit:majors
 const pool=selected.length?selected:rows.filter(r=>['교필','선필교','일교','일선','소양','핵심','기초','자율'].includes(r.category))
 if(!pool.length){
  if(!item.archived)return fallback()
  if(new Set(rows.map(x=>x.credits)).size!==1)return null
  return {...item,tracks:[],perTrack:{},baseCategory:'확인 필요',credits:rows[0].credits}
 }
 if(new Set(pool.map(r=>r.credits)).size!==1||!pool[0].credits)return null
 const row=pool[0]
 return {...item,name:row.name,credits:row.credits,baseCategory:row.category,
  tracks:[...new Set(selected.map(r=>r.track))],perTrack:Object.fromEntries(selected.map(r=>[r.track,r.category])),
  historicalYear:y,assignmentUnits:selected.map(r=>r.unit)}
}

export async function syncHistory(tx){
 for(let i=0;i<assignments.length;i+=350){
  const rows=JSON.stringify(assignments.slice(i,i+350))
  await tx.$executeRaw`INSERT INTO "CourseCurriculum" (year,term,unit,code,department,name,category,credits,level,active,source)
   SELECT year,term,unit,code,department,name,category,credits,level,active,source
   FROM jsonb_to_recordset(${rows}::jsonb) AS x(year int,term text,unit text,code text,department text,name text,
    category text,credits int,level int,active boolean,source text)
   ON CONFLICT (year,term,unit,code) DO NOTHING`
  const [match]=await tx.$queryRaw`SELECT count(*)::int AS n FROM jsonb_to_recordset(${rows}::jsonb) AS x(
    year int,term text,unit text,code text,department text,name text,category text,credits int,level int,active boolean,source text)
   JOIN "CourseCurriculum" c USING(year,term,unit,code,department,name,category,credits,level,active,source)
   JOIN "CatalogItem" i ON i.code=c.code WHERE i.kind='COURSE' AND NOT i.demo`
  if(match.n!==Math.min(350,assignments.length-i))throw Error('Historical curriculum conflict. Review source before updating.')
 }
 return {assignments:assignments.length,codes:historical.size,terms:Object.keys(roster).length}
}
