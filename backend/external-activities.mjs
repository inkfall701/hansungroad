// Public notices only. The career center allows its landing page, not board crawling.
import seed from './external-activities.json' with {type:'json'}
const origin='https://career.hansung.ac.kr'
const path=/^\/ko\/recruitment\/(activity\/(?:contest|activity|program|bootcamp)|alba\/intern)\/view\/([1-9]\d{1,9})$/
const day=86400000,hour=3600000
const kstDay=t=>new Date(t+9*hour).toISOString().slice(0,10)
export function nextCheck(now){
 const six=Date.parse(kstDay(now)+'T06:00:00+09:00')
 return six>now?six:six+day
}
function clean(s){
 return (s||'').replace(/<[^>]*>/g,' ').replace(/&(?:amp|nbsp|quot|#39|#039|apos);/g,
  e=>e==='&amp;'?'&':e==='&nbsp;'?' ':e==='&quot;'?'"':"'").replace(/\s+/g,' ').trim()
}
const key=x=>(x.org+x.name).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
function validDay(v){
 const n=Date.parse(v+'T00:00:00Z')
 return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===v
}
export function deadline(end){
 if(typeof end!=='string'||!/^\d{4}-\d\d-\d\d(?:T(?:[01]\d|2[0-3]):[0-5]\d)?$/.test(end)||!validDay(end.slice(0,10)))return NaN
 return Date.parse(end+(end.length===10?'T23:59:59.999':':00')+'+09:00')
}
export function validLink(id,url){
 if(id==='BDAI2027')return url==='https://gcontest.co.kr/front/m/comp/view/38408'
 const m=typeof url==='string'&&url.startsWith(origin)&&url.slice(origin.length).match(path)
 return !!m&&id==='HS'+m[2]
}
// The homepage omits years. Resolve them from the post date, never a rolling
// deadline based on today. Hold conflicts, undated notices and ambiguous dates.
function endFromTitle(title,post,now){
 const m=title.match(/[~∼～]\s*(?:(20\d\d)[./])?(\d{1,2})[./](\d{1,2})(?:\s*,?\s*(\d{1,2}):(\d\d))?\s*[)）]?\s*$/)
 if(!m||!post||!/^\d\d-\d\d$/.test(post))return
 const today=kstDay(now),y=Number(today.slice(0,4))-(post>today.slice(5)?1:0)
 const published=y+'-'+post
 if(!validDay(published)||now-Date.parse(published+'T00:00+09:00')>180*day)return
 const pad=s=>s.padStart(2,'0'),md=pad(m[2])+'-'+pad(m[3])
 const end=(m[1]||y+Number(md<post))+'-'+md+(m[4]?'T'+pad(m[4])+':'+m[5]:'')
 const span=deadline(end)-Date.parse(published+'T00:00+09:00')
 if(span>=0&&span<=180*day)return end
}
export function parseExternal(html,now=Date.now()){
 const rows=[],known=new Map(seed.rows.map(x=>[x.id,x]))
 let count=0
 for(const a of html.replace(/<!--[\s\S]*?-->/g,'').matchAll(/<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
  const m=a[1].match(path)
  if(!m)continue
  count++
  const id='HS'+m[2]
  // These notices have mismatched dates between the list and the body.
  if(['HS24620','HS24627'].includes(id))continue
  const span=k=>clean(a[2].match(new RegExp('<span[^>]*class=["\\x27]'+k+'["\\x27][^>]*>([\\s\\S]*?)</span>','i'))?.[1])
  const title=span('tit'),end=endFromTitle(title,span('date'),now)
  if(!end||/접수종료|모집종료|조기\s*마감|모집\s*취소/.test(title))continue
  const curated=known.get(id)
  if(curated){
   if(curated.end.startsWith(end))rows.push(curated)
   continue
  }
  const org=title.match(/^\[([^\]]{1,80})\]/)?.[1]
  const name=title.replace(/^\[[^\]]+\]\s*/,'').replace(/\s*[(（]?\s*[~∼～][^~∼～]*$/,'').trim()
  if(!org||!name||name.length>170)continue
  const type=m[1]==='alba/intern'?'인턴':/해커톤/.test(name)?'해커톤':/공모전|경진대회/.test(name)?'공모전':
   /교육|특강|아카데미|캠프/.test(name)?'교육':'대외활동'
  const grade=name.match(/([1-4])학년\s*(?:이상|부터)/)?.[1]
  rows.push({id,url:origin+a[1],org,name,type,end,eligibility:'지원 자격 및 세부 일정은 원문 확인',...(grade?{minStudy:Number(grade)*2-1}:{})})
 }
 if(!count||count>100||!rows.length)throw Error('Career center format unavailable')
 return rows
}
export function activeExternal(rows,now=Date.now()){
 const ids=new Set(),names=new Set(),out=[]
 for(const r of rows){
  if(!r||!validLink(r.id,r.url)||![r.name,r.org,r.type,r.eligibility].every(v=>typeof v==='string'&&v.trim()&&v.length<=180)||
   !(deadline(r.end)>now)||ids.has(r.id)||names.has(key(r)))continue
  ids.add(r.id);names.add(key(r));out.push(r)
 }
 return out.sort((a,b)=>a.end.localeCompare(b.end)||a.id.localeCompare(b.id))
}
async function readHome(){
 const r=await fetch(origin+'/',{redirect:'error',signal:AbortSignal.timeout(15000),headers:{Accept:'text/html','User-Agent':'HSU-HEXA/1.0 (public homepage, daily)'}})
 if(!r.ok||!r.headers.get('content-type')?.includes('text/html'))throw Error('Career center unavailable')
 let size=0;const data=[]
 for await(const chunk of r.body){
  if((size+=chunk.byteLength)>2000000)throw Error('Oversized response')
  data.push(chunk)
 }
 return parseExternal(Buffer.concat(data).toString('utf8'))
}
export function mountExternal(api,db){
 let items=seed.rows,lastSync=null,failed=false
 const current=()=>({checked:seed.checked,lastSync,stale:failed||!lastSync||nextCheck(Date.parse(lastSync))<=Date.now(),rows:activeExternal(items)})
 api.get('/api/v1/public/external-activities',(_req,res)=>res.set('Cache-Control','no-store').json(current()))
 async function refresh(){
  let retry=false
  try{
   await db.$executeRaw`CREATE TABLE IF NOT EXISTS "ExternalActivityFeed" (
    slot smallint PRIMARY KEY, notices jsonb NOT NULL, refreshed timestamptz)`
   const [prior]=await db.$queryRaw`SELECT notices, refreshed FROM "ExternalActivityFeed" WHERE slot=1`
   if(prior){
    items=activeExternal([...seed.rows,...prior.notices])
    lastSync=prior.refreshed?.toISOString()||null
   }else{
    await db.$executeRaw`INSERT INTO "ExternalActivityFeed" (slot,notices) VALUES (1,${JSON.stringify(activeExternal(items))}::jsonb) ON CONFLICT DO NOTHING`
   }
   if(!lastSync||nextCheck(Date.parse(lastSync))<=Date.now()){
    const newRows=await readHome()
    items=activeExternal([...newRows,...items])
    const stamp=new Date()
    await db.$executeRaw`UPDATE "ExternalActivityFeed" SET notices=${JSON.stringify(items)}::jsonb,refreshed=${stamp}
     WHERE slot=1 AND (refreshed IS NULL OR refreshed<${stamp})`
    lastSync=stamp.toISOString()
    console.log('HSU external activities',lastSync,newRows.length,items.length)
   }
   failed=false
  }catch(e){retry=true;failed=true;console.warn('HSU external refresh unavailable',e.cause?.code||e.code||e.name)}
  const now=Date.now(),wait=nextCheck(now)-now
  setTimeout(refresh,Math.min(wait,retry?hour:day)+50).unref()
 }
 if(process.env.NODE_ENV!=='test'&&!process.env.NODE_TEST_CONTEXT)void refresh()
 return current
}
