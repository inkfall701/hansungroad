import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'

// No scheduled scraping of the interactive registrar. The default source is a
// reviewed export in this repository. Only set this constant to a university
// feed specifically approved for scheduled delivery of registrar data.
const approvedFeed = null
const localFile=new URL('./registrar-feed.json',import.meta.url)
const hour=3600000
const dateKst=ms=>new Date(ms+9*hour).toISOString().slice(0,10)
const terms={'1학기':'SPRING','2학기':'FALL','여름학기':'SUMMER','겨울학기':'WINTER'}
const key=(term,code,mode,section)=>[term,code,mode,section].join(':')
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex')
const norm=s=>s.normalize('NFC').replace(/\s+/g,'')
const modeOK=(mode,id)=>typeof mode==='string'&&typeof id==='string'&&/^[주야합]$/.test(mode)&&/^(?:[A-Za-z0-9가-힣]{1,4}|@)$/.test(id)
function requireValid(valid,reason){if(!valid)throw Error('registrar: '+reason)}

// KST. Registration/correction overrides the first two weeks of regular
// classes. The bands for later years are polling policy, not academic dates.
export function cadence(date){
 const md=date.slice(5)
 if([['02-01','03-07'],['05-01','06-12'],['08-01','09-07'],['11-01','12-11']].some(([a,b])=>md>=a&&md<=b))return 1
 const starts=date.startsWith('2026-')?['2026-03-03','2026-08-31']:[date.slice(0,4)+'-03-02',date.slice(0,4)+'-09-01']
 if(starts.some(d=>date>=d&&Date.parse(date)-Date.parse(d)<14*24*hour))return 6
 return 24
}
export function nextCheck(now){
 for(let t=(Math.floor(now/hour)+1)*hour;t<=now+48*hour;t+=hour){
  const n=cadence(dateKst(t)),localHour=new Date(t+9*hour).getUTCHours()
  if((localHour-4+24)%n===0)return t
 }
 throw Error('registrar: calendar')
}

async function download(url){
 const u=new URL(url)
 requireValid(u.protocol==='https:'&&/^(?:[a-z0-9-]+\.)*hansung\.ac\.kr$/.test(u.hostname)&&
  !u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&!u.pathname.includes('/jsp_21/'),'unapproved address')
 const response=await fetch(u,{redirect:'error',credentials:'omit',signal:AbortSignal.timeout(20000),
  headers:{'User-Agent':'HSUHEXA/1.0 (+https://hansungroad-api.onrender.com/)','Accept':'application/json'}})
 requireValid(response.status===200&&/^application\/json\b/i.test(response.headers.get('content-type')||''),'feed response')
 const chunks=[]
 let total=0
 for await(const chunk of response.body){
  requireValid((total+=chunk.length)<5_000_000,'feed too large')
  chunks.push(chunk)
 }
 return new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks))
}

export function parseExport(batch,base,now=Date.now()){
 requireValid(batch&&Array.isArray(batch.groups)&&Array.isArray(batch.closed)&&
  batch.groups.length<=1000&&batch.closed.length<=500,'batch')
 const captured=Date.parse(batch.capturedAt)
 requireValid(typeof batch.capturedAt==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?(?:Z|\+09:00)$/.test(batch.capturedAt)&&
  captured<=now&&dateKst(captured)>=base.instructorsAsOf,'capture time')
 const result=new Map()
 function identity(term,code,mode,section){
  requireValid(Object.values(terms).includes(term)&&typeof code==='string'&&/^[A-Z0-9]{7}$/.test(code)&&
   Object.hasOwn(base.names,code)&&modeOK(mode,section),'unknown course or section')
  return key(term,code,mode,section)
 }
 for(const group of batch.groups){
  const term=terms[group.term?.replace(base.year+'년 ','')]
  const unit=group.unit?.match(/^\[([A-Z0-9]{4})\](?: |$)/)?.[1]
  requireValid(group.term?.startsWith(base.year+'년 ')&&term&&unit&&Array.isArray(group.rows)&&group.rows.length,'group')
  for(const [i,row] of group.rows.entries()){
   requireValid(Array.isArray(row)&&row.length===6&&String(i+1)===String(row[0]),'sequence')
   const [,code,mode,section,faculty,raw]=row,id=identity(term,code,mode,section)
   requireValid(typeof faculty==='string'&&faculty.length<=180&&/^[가-힣]{2,5}(?:,[가-힣]{2,5})*$/.test(faculty)&&
    (faculty==='강사'||!faculty.split(',').includes('강사')),'faculty')
   requireValid(typeof raw==='string'&&raw.length<=240&&/^[가-힣a-zA-Z0-9 ~,./·()&\t\r\n-]*$/.test(raw),'time')
   const time=raw.trim().replace(/\s+/g,' ')
   if(time)for(const part of time.split('/')){
    const slots=[...part.matchAll(/[월화수목금토일]\s*(\d+M?)(?:\s*[~-]\s*(\d+M?))?(?=[,\s)]|$)/g)]
    requireValid((slots.length||/온라인강좌|사이버|상상더학기/.test(part))&&
     slots.length===(part.match(/[월화수목금토일]\s*\d/g)||[]).length,'time format')
    const value=v=>parseInt(v,10)+(v.endsWith('M')?.5:0)
    for(const [,a,b=a] of slots)requireValid(value(a)<=value(b)&&value(b)<=15.5,'invalid period')
   }
   const instructor=faculty==='강사'?null:faculty
   const existing=result.get(id)
   if(existing){
    requireValid(existing.instructor===instructor&&norm(existing.time)===norm(time)&&!existing.units.includes(unit),'conflicting rows')
    existing.units.push(unit)
   }else result.set(id,{term,mode,section,time,instructor,...(instructor?{}:{instructorLabel:'강사'}),units:[unit]})
  }
 }
 // Absence is not proof of cancellation. Only a reported closure can remove a row.
 for(const tuple of batch.closed){
  requireValid(Array.isArray(tuple)&&tuple.length===5&&tuple[0]===base.year,'closure year')
  const id=identity(...tuple.slice(1))
  requireValid(!result.has(id),'closure conflict')
  result.set(id,null)
 }
 requireValid(result.size>0&&result.size<15000,'empty or excessive feed')
 return {capturedAt:new Date(captured).toISOString(),items:result}
}

// Versions are bound to the exact base dataset. Never mutate it or a student's
// plan. Snapshot deltas contain normalized class information only.
function initial(base,id){
 const [term,code,mode,section]=id.split(':')
 return base.sections[code]?.find(s=>s.term===term&&s.mode===mode&&s.section===section)||null
}
export function reconcile(base,previous,batch){
 const {items,capturedAt}=batch,stamp=dateKst(Date.parse(capturedAt))
 const digest=hash([capturedAt,[...items]])
 if(previous){
  if(previous.capturedAt>capturedAt)return previous
  if(previous.capturedAt===capturedAt){
   requireValid(digest===previous.digest,'different results at same timestamp')
   return previous
  }
 }
 const overrides={...previous?.overrides},changes=[]
 for(const [id,value] of items){
  const saved=initial(base,id),before=Object.hasOwn(overrides,id)?overrides[id]:saved
  if(!value){
   requireValid(!!before||Object.hasOwn(overrides,id),'unknown closure')
   if(before)changes.push({id,before,after:null})
   overrides[id]=null
   continue
  }
  const known=before||saved
  if(known)requireValid(value.units.some(u=>known.units.includes(u)),'unit mismatch')
  const units=[...new Set([...(known?.units||[]),...value.units])].sort()
  const special=known?.time?.startsWith('상상더학기')
  let time=value.time
  if(special&&time!=='상상더학기'&&!time.startsWith('상상더학기 · '))time='상상더학기'+(time?' · '+time:'')
  if(before&&norm(before.time)===norm(time))time=before.time
  requireValid(!before?.time||time,'unexpected blank time')
  const after={...value,units,time,verifiedOn:stamp}
  if(!before||before.time!==time||before.instructor!==after.instructor||units.length!==before.units.length)
   changes.push({id,before,after})
  overrides[id]=after
 }
 const total=base.counts.sections
 requireValid(changes.filter(c=>c.after===null).length<=Math.max(5,Math.ceil(total*.03)),'bulk closure')
 requireValid(changes.length<=Math.max(10,Math.ceil(total*.2)),'bulk change')
 return {capturedAt,digest,overrides,changes,received:items.size}
}
export function project(base,current){
 if(!current)return base
 const sections={...base.sections},affected=new Set()
 for(const [id,row] of Object.entries(current.overrides)){
  const [term,code,mode,section]=id.split(':')
  if(!affected.has(code))sections[code]=[...(sections[code]||[])]
  affected.add(code)
  const list=sections[code],i=list.findIndex(r=>r.term===term&&r.section===section&&r.mode===mode)
  if(row){
   if(i===-1)list.push(row)
   else list[i]=row
  }else if(i>=0)list.splice(i,1)
 }
 const all=Object.values(sections).flat(),named=all.filter(x=>x.instructor)
 const counts={...base.counts,sections:all.length,byUnit:all.reduce((n,s)=>n+s.units.length,0),
  multi:all.filter(s=>s.units.length>1).length,
  terms:Object.fromEntries(Object.keys(base.scope).map(t=>[t,all.filter(s=>s.term===t).length])),
  instructors:{named:named.length,unspecified:all.length-named.length,shared:named.filter(x=>x.instructor.includes(',')).length}}
 return {...base,sections,counts,revision:base.revision+'-'+current.digest.slice(0,14),
  registrar:{capturedAt:current.capturedAt,received:current.received,changes:current.changes.length}}
}


// The inbox is writable only by a trusted database operator/import job. Keep
// raw user fields, account data and connection details out of the payload.
async function latestVersion(client,base){
 const [record]=await client.$queryRaw`SELECT version FROM "RegistrarVersion"
  WHERE base=${base.revision} ORDER BY captured DESC LIMIT 1`
 return record?.version||null
}
async function lock(tx){
 await tx.$queryRaw`SELECT 1 AS held FROM pg_advisory_xact_lock(41926,59)`
}
async function pending(client,base,last){
 const queued=await client.$queryRaw`SELECT batch FROM "RegistrarInbox"
  WHERE base=${base.revision} AND captured > ${last?.capturedAt||'1970-01-01T00:00:00Z'}::timestamptz ORDER BY captured`
 return queued.map(row=>row.batch)
}
export async function enqueue(db,base,batch,commit=false){
 const parsed=parseExport(batch,base)
 const safe={capturedAt:parsed.capturedAt,closed:batch.closed,groups:batch.groups.map(({term,unit,rows})=>({term,unit:unit.slice(0,6),rows}))}
 return db.$transaction(async tx=>{
  await lock(tx)
  let last=await latestVersion(tx,base)
  for(const prior of await pending(tx,base,last))last=reconcile(base,last,parseExport(prior,base))
  requireValid(!last||last.capturedAt<parsed.capturedAt,'older or repeated delivery')
  const next=reconcile(base,last,parseExport(safe,base))
  if(commit)await tx.$executeRaw`INSERT INTO "RegistrarInbox"(base,captured,batch)
   VALUES(${base.revision},${parsed.capturedAt}::timestamptz,${JSON.stringify(safe)}::jsonb)`
  return {queued:commit,capturedAt:next.capturedAt,sections:next.received,changes:next.changes.length}
 })
}
export async function applyDeliveries(db,base,delivery){
 return db.$transaction(async tx=>{
  await lock(tx)
  let last=await latestVersion(tx,base)
  const batches=await pending(tx,base,last)
  if(delivery)batches.push(delivery)
  const parsed=batches.map(b=>parseExport(b,base)).sort((a,b)=>a.capturedAt.localeCompare(b.capturedAt))
  for(const entry of parsed){
   const next=reconcile(base,last,entry)
   if(next===last)continue
   await tx.$executeRaw`INSERT INTO "RegistrarVersion"(base,captured,version)
    VALUES(${base.revision},${next.capturedAt}::timestamptz,${JSON.stringify(next)}::jsonb)`
   last=next
  }
  return last
 },{timeout:15000})
}
export function startRegistrar(db,base){
 const active=process.env.NODE_ENV!=='test'&&!process.env.NODE_TEST_CONTEXT
 let latest=null,view=base,ready=false,checkedAt=null,failed=false,due=null
 const mode=approvedFeed?'school-feed':'reviewed-imports'
 function use(value){
  if(value&&(!latest||latest.capturedAt<value.capturedAt)){
   view=project(base,value)
   latest=value
  }
 }
 async function check(){
  try{
   if(!ready){
    await db.$executeRaw`CREATE TABLE IF NOT EXISTS "RegistrarVersion"(
     base text NOT NULL, captured timestamptz NOT NULL, version jsonb NOT NULL,
     created timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(base,captured))`
    await db.$executeRaw`CREATE TABLE IF NOT EXISTS "RegistrarInbox"(
     base text NOT NULL, captured timestamptz NOT NULL, batch jsonb NOT NULL,
     created timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(base,captured))`
    ready=true
   }
   use(await latestVersion(db,base))
   const raw=approvedFeed?await download(approvedFeed):await readFile(localFile,'utf8')
   const file=JSON.parse(raw)
   const version=await applyDeliveries(db,base,file)
   use(version)
   failed=false
   console.info('Registrar sync',mode,version.received,'sections,',version.changes.length,'changes',version.capturedAt)
  }catch(error){
   failed=true
   console.warn('Registrar sync held',error.message?.startsWith('registrar:')?error.message:error.code||error.name)
  }finally{
   const now=Date.now()
   checkedAt=new Date(now).toISOString()
   due=failed?Math.min(now+hour,nextCheck(now)):nextCheck(now)
   setTimeout(check,due-now+50).unref()
  }
 }
 const loaded=active?check():null
 // On cold start serve the immutable baseline even if an external delivery is slow.
 return {read:async original=>{
  if(loaded&&!checkedAt&&!latest)await Promise.race([loaded,new Promise(resolve=>setTimeout(resolve,1000).unref())])
  return latest?view:original
 },status:()=>({source:mode,remoteConnected:!!approvedFeed,checkedAt,failed,
  nextCheckAt:due?new Date(due).toISOString():null,base:base.revision,revision:view.revision,
  lastBatch:view.registrar||null,sections:view.counts.sections})}
}
