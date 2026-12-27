import {setTimeout as pause} from 'node:timers/promises'
import {boards,plainText,parseBoard,classifyTitle} from './career-listings.mjs'

const hour=3600000,day=24*hour
export const exams=[
 ...[
  ['1320','정보처리기사','backend full data security'],
  ['1021','일반기계기사','robot'],
  ['1170','전자기사','circuit robot'],
  ['1790','시각디자인기사','design'],
  ['9521','사회조사분석사2급','marketing product public data'],
  ['9746','물류관리사','global'],
  ['0483','전산회계운용사2급','finance'],
  ['9511','직업상담사2급','education public'],
  ['9659','박물관 및 미술관 준학예사','archive'],
  ['9545','멀티미디어콘텐츠제작전문가','media']
 ].map(([code,name,areas])=>({id:'q'+code,name,areas:areas.split(' '),org:'Q-Net',
  url:'https://www.q-net.or.kr/crf005.do?gId=&gSite=Q&id=crf00503&jmCd='+code})),
 ...[
  ['cloud-engineer','Associate Cloud Engineer','backend full'],
  ['data-engineer','Professional Data Engineer','data'],
  ['cloud-security-engineer','Professional Cloud Security Engineer','security']
 ].map(([id,name,areas])=>({id,name,areas:areas.split(' '),org:'Google Cloud',
  url:'https://cloud.google.com/learn/certification/'+id+'?hl=ko'})),
 {id:'aws-saa',name:'AWS Certified Solutions Architect – Associate',areas:['backend'],org:'AWS',
  url:'https://aws.amazon.com/ko/certification/certified-solutions-architect-associate/'}
]
export function parseExam(source,html){
 const t=plainText(html).replace(/\s+/g,' ')
 const key=v=>v.replace(/[\s\-–—]/g,'').toLowerCase()
 if(!key(t).includes(key(source.name))||/폐지된 종목|폐지된 자격|시험이 종료되었습니다|this (?:certification|exam) has been retired/i.test(t))throw Error('exam mismatch')
 let detail=''
 if(source.org==='Q-Net'){
  const body=t.slice(t.lastIndexOf('국가자격 종목별 상세정보'))
  const org=body.match(/시행기관\s*[:：]?\s*(한국산업인력공단|대한상공회의소|한국방송통신전파진흥원|한국데이터산업진흥원)/)?.[1]
  if(!org||!key(body).includes(key(source.name)))throw Error('exam organization')
  detail='시행기관 '+org
 }else{
  const duration=t.match(/(?:소요 시간|시험 시간|duration)\s*[:：]?\s*(\d{1,3}\s*(?:분|시간|hours?|minutes?))/i)?.[1]
  const valid=t.match(/유효\s*기간\s*[:：]?\s*(\d{1,2}\s*년)/)?.[1]
  const code=t.match(/\bSAA-C\d\d\b/)?.[0]
  detail=[duration&&'시험 '+duration,valid&&'유효기간 '+valid,code].filter(Boolean).join(' · ')
  if(!detail&&!/시험|exam/i.test(t))throw Error('exam details')
 }
 return [{...source,detail}]
}
export function nextMarket(now){
 const six=Date.parse(new Date(now+9*hour).toISOString().slice(0,10)+'T06:15:00+09:00')
 return now<six?six:six+day
}
async function readSource(source){
 const json=!!source.api
 const max=json?18000000:4000000
 const signal=AbortSignal.timeout(18000)
 let url=new URL(source.url),res
 for(let step=0;step<3;step++){
  res=await fetch(url,{redirect:'manual',signal,headers:{'User-Agent':'HSU-HEXA/1.0 (public career guide)','Accept':json?'application/json':'text/html'}})
  if(res.status<300||res.status>=400)break
  await res.body?.cancel()
  const next=new URL(res.headers.get('location')||'',url)
  if(next.origin!==url.origin||next.username||next.password)throw Error('redirect')
  url=next
 }
 if(!res.ok||!res.headers.get('content-type')?.includes(json?'json':'html'))throw Error('http '+res.status)
 const chunks=[]
 let size=0
 for await(const block of res.body){
  size+=block.length
  if(size>max)throw Error('size')
  chunks.push(block)
 }
 const buffer=Buffer.concat(chunks)
 if(json)return parseBoard(source,JSON.parse(buffer.toString('utf8')))
 const enc=/euc-kr|ks_c_5601|cp949/i.test(res.headers.get('content-type')+' '+buffer.subarray(0,2500).toString('ascii'))?'euc-kr':'utf-8'
 return parseExam(source,new TextDecoder(enc).decode(buffer))
}
export const sources=[...boards,...exams]
export function snapshot(cache,failed,now=Date.now()){
 const jobs=[],certs=[],status=[]
 for(const s of sources){
  const data=cache.get(s.id)
  const expired=!data||now-data.at>(s.api?2:21)*day
  const rows=expired?[]:data.rows.filter(r=>r.expires==null||r.expires>now)
  const checked=data?new Date(data.at).toISOString():null
  const stale=expired||failed.has(s.id)||now>=nextMarket(data.at)+(s.api?0:6*day)
  status.push({id:s.id,name:s.name,kind:s.api?'board':'exam',checked,stale,count:rows.length,failed:failed.has(s.id)})
  for(const row of rows){
   if(s.api)jobs.push({...row,area:classifyTitle(row.title),company:s.name,source:s.id,checked,stale})
   else certs.push({...row,checked,stale})
  }
 }
 return {jobs,certs,status}
}
export function mountMarket(api,db){
 const cache=new Map(),failed=new Set()
 let busy=false,storage=false,timer
 const current=()=>({...snapshot(cache,failed),busy:busy||!cache.size&&!failed.size})
 api.get('/api/v1/public/career-market',(_req,res)=>res.set('Cache-Control','no-store').json(current()))
 async function openCache(){
  await db.$executeRaw`CREATE TABLE IF NOT EXISTS "CareerMarketFeed" (
    source text PRIMARY KEY, items jsonb NOT NULL, checked timestamptz NOT NULL)`
  const saved=await db.$queryRaw`SELECT source,items,checked FROM "CareerMarketFeed"`
  for(const x of saved)if(Array.isArray(x.items)&&x.checked.getTime()>(cache.get(x.source)?.at||0)){
   cache.set(x.source,{rows:x.items,at:x.checked.getTime()})
  }
  storage=true
 }
 async function refresh(source){
  const last=cache.get(source.id)
  if(last&&nextMarket(last.at)+(source.api?0:6*day)>Date.now())return
  try{
   const rows=await readSource(source)
   const stamp=new Date()
   cache.set(source.id,{rows,at:stamp.getTime()})
   failed.delete(source.id)
   if(storage)try{
    await db.$executeRaw`INSERT INTO "CareerMarketFeed" (source,items,checked)
     VALUES (${source.id},${JSON.stringify(rows)}::jsonb,${stamp})
     ON CONFLICT (source) DO UPDATE SET items=EXCLUDED.items,checked=EXCLUDED.checked
     WHERE "CareerMarketFeed".checked<EXCLUDED.checked`
   }catch(err){storage=false;console.warn('Career market cache write',err.code||err.name)}
  }catch(err){
   failed.add(source.id)
   console.warn('Career market unavailable',source.id,err.cause?.code||(/^http \d+$|^invalid |^exam |^size$/.test(err.message)?err.message:err.name))
  }
 }
 async function sync(){
  if(busy)return
  busy=true
  try{
   if(!storage)try{await openCache()}catch(err){console.warn('Career market cache read',err.code||err.name)}
   const queue=sources.filter(s=>{const prev=cache.get(s.id);return !prev||nextMarket(prev.at)+(s.api?0:6*day)<=Date.now()})
   if(queue.length){
    // Bounded concurrency. Avoid issuing bursts to a single host or holding
    // several large HTML boards in memory while the portal starts.
    for(const source of queue){
     await refresh(source)
     await pause(650)
    }
    const {jobs,certs}=current()
    console.log('Career market synced',jobs.length,'KR jobs',certs.length,'credentials',failed.size,'unavailable')
   }
  }finally{
   busy=false
   const now=Date.now()
   timer=setTimeout(sync,Math.min(nextMarket(now)-now+1000,failed.size||!storage?3*hour:day)).unref()
  }
 }
 if(process.env.NODE_ENV!=='test'&&!process.env.NODE_TEST_CONTEXT)timer=setTimeout(sync,3000).unref()
 return current
}
