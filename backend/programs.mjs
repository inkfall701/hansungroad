import {readFileSync,existsSync} from 'node:fs';
export const portal='https://hsportal.hansung.ac.kr/';
export const interval=60*60*1000;
const fallback=new URL('./programs-live.json',import.meta.url);
const kst=value=>new Date(+new Date(value)+32400000).toISOString().slice(0,10);
const clean=(v='')=>v.replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|amp|lt|gt|quot|apos|#39|#039);/g,
 k=>({'&nbsp;':' ','&amp;':'&','&lt;':'＜','&gt;':'＞','&quot;':'"','&apos;':"'",'&#39;':"'",'&#039;':"'"}[k])).replace(/\s+/g,' ').trim();
function period(card,tag){
 const block=card.split(/<small\b/i).find(x=>x.includes(tag+':'))?.split('</small>')[0]||'';
 const values=[...block.matchAll(/<time\b[^>]*datetime="(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\+09:00)"/g)].map(m=>m[1]);
 return values.length===2&&values.every(v=>Number.isFinite(Date.parse(v)))&&values[0]<=values[1]?values:[];
}
// Use only the public home page. No authentication, links followed, or personal profiles.
export function parseHome(html){
 const items=new Map();
 const cards=html.replace(/<!--[\s\S]*?-->/g,'').split(/<div\s+data-module="eco"\s+data-role="item"/).slice(1);
 for(const part of cards){
  const block=part.split('</a>')[0];
  const num=block.match(/href="\/ko\/program\/all\/view\/([1-9]\d{0,9})"\s+data-idx="\1"/)?.[1];
  const name=clean(block.match(/<b class="title">([\s\S]*?)<\/b>/)?.[1]);
  const department=clean(block.match(/<span class="institution">([\s\S]*?)<\/span>/)?.[1]);
  const points=block.match(/class="point">\s*p\s*<\/i>\s*(\d{1,5})\s*</)?.[1];
  const [start,end]=period(block,'신청'),[first,last]=period(block,'운영');
  const status=block.match(/^\s*class="([A-Z_]+)"/)?.[1]||'UNKNOWN';
  if(!num||!name||name.length>180||!end||!last||!department||department.length>100)continue;
  const id='XP'+num;
  items.set(id,{id,name,department,points:points===undefined?null:Number(points),start,end,first,last,status,url:portal+'ko/program/all/view/'+num});
 }
 if(!items.size||items.size>300||items.size<new Set([...html.matchAll(/href="\/ko\/program\/all\/view\/(\d+)"/g)].map(m=>m[1])).size*.8)throw Error('Unexpected portal layout');
 return [...items.values()].sort((a,b)=>b.start.localeCompare(a.start)||b.id.localeCompare(a.id));
}
export async function fetchHome(){
 const r=await fetch(portal,{redirect:'error',signal:AbortSignal.timeout(15000),headers:{Accept:'text/html','User-Agent':'HansungRoad/1.0 (public program directory, hourly)'}});
 if(!r.ok||!r.headers.get('content-type')?.includes('text/html'))throw Error('Portal unavailable');
 let size=0;const chunks=[];
 for await(const chunk of r.body){
  if((size+=chunk.byteLength)>2000000)throw Error('Oversize response');
  chunks.push(chunk);
 }
 const rows=parseHome(Buffer.concat(chunks).toString('utf8'));
 return {syncedAt:new Date().toISOString(),rows};
}
export function statusOf(p,now=Date.now()){
 const [start,end,first,last]=[p.start,p.end,p.first,p.last].map(v=>Date.parse(v));
 if(p.listed===false||p.status==='CLOSED'||now>end||now>last)return 'closed';
 if(![start,end,first,last].every(Number.isFinite)||start>end||first>last)return 'check';
 if(now<start)return 'upcoming';
 // APPROACHING is the portal's same-day "임박" label. It cannot override
 // a closed listing, a missing date or the end of the activity.
 return ['OPEN','APPROACH_CLOSING','APPROACHING'].includes(p.status)?'snapshot-open':'check';
}
export function viewProgram(p,at,now=Date.now()){
 const [y,m]=p.first.split('-').map(Number);
 const category=/상담|심리/.test(p.department)?'상담·심리지원':/취업|진로|일자리/.test(p.department)?'진로·취업지원':/창업/.test(p.department)?'창업지원':/교양|학습|교육/.test(p.department)?'학습역량강화':/학부|학과|공과대학/.test(p.department)?'전공역량강화':'기타';
 return {...p,source:'official',verifiedAt:kst(at),applyStart:p.start.slice(0,10),applyEnd:p.end.slice(0,10),
   operationStart:p.first.slice(0,10),operationEnd:p.last.slice(0,10),state:statusOf(p,now),
   year:m<3?y-1:y,semester:m>=3&&m<=8?1:2,season:[1,2,7,8,12].includes(m),category,
   tags:Array.isArray(p.tags)?p.tags:p.name.match(/[a-zA-Z가-힣]{2,}/g)||[],tracks:Array.isArray(p.tracks)?p.tracks:[],eligibleTracks:Array.isArray(p.eligibleTracks)?p.eligibleTracks:[],target:p.target||'공고 원문에서 확인',
   description:'신청 '+p.start.slice(0,16).replace('T',' ')+' ~ '+p.end.slice(0,16).replace('T',' ')+' (한국 시간). 운영이 이어지는 활동은 현재 학기에 계획할 수 있어요. 신청과 포인트 인정은 학교에서 확인하세요.',
   theme:/AI|데이터|디지털/.test(p.name)?'ai':/창업|기업/.test(p.name)?'business':'learn'};
}
export async function initNotices(db){
 await db.$executeRaw`CREATE TABLE IF NOT EXISTS "ProgramNotice" (
   id text PRIMARY KEY, detail jsonb NOT NULL, seen timestamptz NOT NULL)`;
 if(existsSync(fallback)){
  const [r]=await db.$queryRaw`SELECT count(*)::int AS n FROM "ProgramNotice"`;
  if(!r.n)await saveNotices(db,JSON.parse(readFileSync(fallback,'utf8')));
 }
}
export async function saveNotices(db,{syncedAt,rows}){
 if(!rows.length||rows.some(p=>!/^XP[1-9]\d{0,9}$/.test(p.id)||p.url!==portal+'ko/program/all/view/'+p.id.slice(2)))throw Error('Invalid feed');
 // Commit the complete validated batch in one statement. Never overwrite last good data on errors.
 return db.$executeRaw`INSERT INTO "ProgramNotice" (id,detail,seen)
   SELECT entry->>'id',entry,${syncedAt}::timestamptz FROM jsonb_array_elements(${JSON.stringify(rows)}::jsonb) entry
   ON CONFLICT (id) DO UPDATE SET detail=excluded.detail,seen=excluded.seen WHERE excluded.seen>"ProgramNotice".seen`;
}
export async function readNotices(db){
 const rows=await db.$queryRaw`SELECT detail,seen FROM "ProgramNotice" ORDER BY seen DESC,id DESC`;
 const syncedAt=rows.length?new Date(rows[0].seen).toISOString():null;
 const all=rows.map(r=>({...viewProgram(r.detail,r.seen),listed:new Date(r.seen).toISOString()===syncedAt}));
 return {syncedAt,all};
}
export const asActivity=p=>({code:p.id,name:p.name,kind:'PROGRAM',points:p.points??0,credits:0,baseCategory:'비교과',
 sourceUrl:p.url,tracks:[],offeredTerms:[],perTrack:{},prerequisites:[],verified:false,demo:false,
 retired:!p.listed||p.state==='closed',notice:true,open:p.listed&&statusOf(p)==='snapshot-open',ends:p.end,operationEnds:p.last});
export function mountPrograms(api,db,assets,invalidate){
 let snapshot={syncedAt:null,all:[]},updating=false,failed=false;
 const load=async()=>{
   snapshot=await readNotices(db);invalidate();
 };
 async function update(){
  if(updating)return;
  updating=true;
  try{
   const feed=await fetchHome();
   await saveNotices(db,feed);await load();failed=false;
   console.log('HSU notices synced',snapshot.syncedAt,feed.rows.length);
  }catch(e){failed=true;console.warn('HSU notice refresh unavailable',e.cause?.code||e.code||e.name);}
  finally{updating=false;}
 }
 if(process.env.NODE_ENV!=='test'&&!process.env.NODE_TEST_CONTEXT){
  load().catch(()=>{failed=true;}).finally(update);
  setInterval(update,interval).unref();
 }
 const current=()=>snapshot.all.map(p=>({...p,state:p.listed?statusOf(p):'closed'}));
 const meta=()=>({source:portal,syncedAt:snapshot.syncedAt,intervalMinutes:60,
   stale:failed||!snapshot.syncedAt||Date.now()-Date.parse(snapshot.syncedAt)>interval*2});
 assets.delete('/src/program-data.js');
 api.get('/api/v1/public/programs',(_req,res)=>res.set('Cache-Control','no-store').json({...meta(),programs:current().filter(p=>p.listed)}));
 api.get('/src/program-data.js',(_req,res)=>{
  const safe=v=>JSON.stringify(v).replaceAll('<','\\u003c').replaceAll('>','\\u003e');
  const list=current();
  res.type('js').set('Cache-Control','no-store').send('const NOTICE_META='+safe(meta())+';const NOTICE_ROWS='+safe(list)+
  ';const PROGRAMS=NOTICE_ROWS.filter(x=>x.listed);const PROGRAM_BY_ID=Object.fromEntries(NOTICE_ROWS.map(p=>[p.id,p]));const PROGRAM_SNAPSHOT='+safe(kst(Date.now()))+';');
 });
 return current;
}
