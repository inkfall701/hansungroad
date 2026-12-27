import {readFileSync} from 'node:fs';
import {DbService} from './dist/db.service.js';
import {current,issue,signIn,readSpace,writeSpace} from './spaces.mjs';
import {sources,tracks,years,describe,categories,makeRules,material} from './school.mjs';
import {mountEvidence,evidenceBrowser} from './academic-evidence.mjs';
import {mountAcademic} from './academics.mjs';
import {mountExternal} from './external-activities.mjs';
import {mountMarket} from './career-market.mjs';
import {careerContext} from './career-grounding.mjs';
import {mountHome} from './home/site.mjs';
import {mountPrograms,asActivity} from './programs.mjs';
import {progress,recommend} from './guide.mjs';
import {selectAdvice13} from './ui12/eligibility.mjs';
import {careerMatcher69} from './ui12/career-fit.mjs';
import {courseMatcher69,pathInput69} from './ui12/career-model.mjs';
import trained from './ui12/career-trained.json' with {type:'json'};
const careerModel=careerMatcher69(pathInput69,trained.weights,courseMatcher69(trained.examples));

const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const safe=v=>JSON.stringify(v).replaceAll('&','\\u0026').replaceAll('<','\\u003c').replaceAll('>','\\u003e');
const okHost=url=>{try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password&&/(^|\.)hansung\.ac\.kr$/i.test(u.hostname);}catch{return false}};
const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const termNames=['SPRING','SUMMER','FALL','WINTER'];
function editData(body){
 if(!body||typeof body.code!=='string'||!/^[A-Z][A-Z0-9_-]{2,39}$/.test(body.code)
 ||typeof body.name!=='string'||!/^[^<>\\\u0000-\u001f]{1,90}$/.test(body.name.trim())||!okHost(body.sourceUrl)
 ||!categories.includes(body.category)||!int(body.value,1,body.category==='비교과'?400:12)
 ||!Array.isArray(body.tracks)||!body.tracks.every(t=>tracks.includes(t))||body.tracks.length>tracks.length
 ||!Array.isArray(body.terms)||!body.terms.every(t=>termNames.includes(t)))return;
 const program=body.category==='비교과',isMajor=['전기','전필','전선'].includes(body.category);
 if(isMajor!==Boolean(body.tracks.length))return;
 return {code:body.code,name:body.name.trim(),kind:program?'PROGRAM':'COURSE',baseCategory:body.category,
   credits:program?0:body.value,points:program?body.value:0,tracks:[...new Set(body.tracks)],prerequisites:[],
   offeredTerms:[...new Set(body.terms)],sourceUrl:body.sourceUrl,verified:false,demo:false};
}
export async function adminChange(db,b){
 if(b?.type==='retire'&&typeof b.code==='string'&&/^[A-Za-z0-9._-]{1,60}$/.test(b.code)&&typeof b.retired==='boolean'){
   const item=await db.catalogItem.findUnique({where:{code:b.code}});
   if(!item||item.demo)return {error:'공통 목록에서 항목을 다시 확인하세요.'};
   if(b.retired)await db.$executeRaw`INSERT INTO "RetiredListing" (code) VALUES (${b.code}) ON CONFLICT DO NOTHING`;
   else await db.$executeRaw`DELETE FROM "RetiredListing" WHERE code=${b.code}`;
   return {ok:true};
 }
 if(b?.type==='item'){
   const data=editData(b);
   if(!data)return {error:'과목 코드, 구분, 소속 트랙, 학교 출처와 학점·포인트를 확인하세요.'};
   const old=await db.catalogItem.findUnique({where:{code:data.code}});
   if(old&&(old.kind!==data.kind||!b.edit||old.demo))return {error:'등록된 코드입니다. 수정할 항목을 먼저 선택하세요.'};
   const {code,prerequisites,...fields}=data;
   await db.catalogItem.upsert({where:{code},create:data,update:fields});
   return {ok:true};
 }
 if(b?.type==='rule'&&years.includes(b.year)&&okHost(b.sourceUrl)&&int(b.total,1,250)&&int(b.general,1,b.total)&&int(b.major,1,100)&&int(b.required,0,b.major)&&int(b.points,0,5000)&&b.general+b.major*2<=b.total){
   const old=await db.ruleSet.findFirst({where:{entryYear:b.year},orderBy:{version:'desc'}});
   if(!old||old.version!==b.version)return {error:'기준이 변경되었어요. 새로고침하세요.'};
   const rules={...old.rules,minTotalCredits:b.total,minGeneralCredits:b.general,trackMin:b.major,majorRequired:b.required,minPoints:b.points};
   rules.tracks=Object.fromEntries(tracks.map(t=>[t,{minCredits:b.major,required:[]}]));
   await db.ruleSet.create({data:{id:'HSU-EDIT-'+b.year+'-'+(old.version+1),entryYear:b.year,version:old.version+1,verified:false,rules,sources:{...old.sources,update:b.sourceUrl}}});
   return {ok:true};
 }
 return {error:'기준 연도, 학점, 출처 주소를 확인하세요.'};
}

function loginPage(ui){
 const shell=ui.files['login.html']||'<!doctype html><html lang="ko"><head><title>한성로드</title></head><body><main><section></section><footer></footer></main></body></html>';
 const form='<section><h1>로그인</h1><p>한성로드에서 발급한 가상 계정으로 시작하세요.</p>'+
 '<form id="signin" method="post" action="/session/login"><label for="student">학번</label><input id="student" name="id" autocomplete="username" placeholder="학번을 입력하세요" maxlength="23" required>'+
 '<label for="pass">비밀번호</label><input id="pass" name="password" type="password" autocomplete="current-password" placeholder="비밀번호를 입력하세요" maxlength="128" required>'+
 '<button class="primary" type="submit">로그인</button></form>'+
 '<aside role="status">학교 계정과 연결되지 않습니다. 실제 학번이나 학교 비밀번호를 입력하지 마세요.</aside></section>';
 return shell.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<title>.*?<\/title>/,'<title>HSU HEXA</title><meta name="application-version" content="'+ui.version+'">')
 .replace(/<section>[\s\S]*?<\/section>/,form).replace(/<footer>[\s\S]*?<\/footer>/,'<footer>HSU HEXA · 진로 로드맵</footer>')
 .replaceAll('한성로드','HSU HEXA').replaceAll('HANSUNG ROAD','HSU e-Advisor')
 .replace(/(?:<footer>[^]*?<\/footer>)?\s*<\/main>/,'<footer><a href="/home" style="color:inherit">HSU HEXA 홈으로</a></footer></main>')
 .replace('</body>','<script src="/campus-login.js"></script></body>');
}

export function mountCampus(app,ui,index,assets){
 const api=app.getHttpAdapter().getInstance(), db=app.get(DbService);
 const secure=process.env.NODE_ENV==='production';
 const cookie=secure?'__Host-hrdemo':'hrdemo';
 const options={path:'/',httpOnly:true,sameSite:'strict',secure};
 const login=loginPage(ui);
 for(const asset of ['campus-login.js','campus-sync.js','campus-ui.js','campus.css'])assets.set('/'+asset,read(asset));
 const raw=assets.get('/src/core.js');
 let core=raw.replaceAll('localStorage.getItem(storageKey)','campusStore.load()')
  .replace('const r=rows.filter(r=>c.tracks.includes(r.t)).sort(', 'const chosen=state.history.find(h=>h.code===code&&["doing","done"].includes(h.status))?.assignedTrack;const r=rows.find(r=>r.t===chosen&&c.tracks.includes(r.t))||rows.filter(r=>c.tracks.includes(r.t)).sort(')
  .replaceAll('localStorage.setItem(storageKey,JSON.stringify(state))','campusStore.save(state)')
  .replaceAll('localStorage.removeItem(storageKey);location.reload()','campusStore.reset()')
  .replaceAll('브라우저 저장됨','가상 계정').replaceAll('이 브라우저에 저장한','이 가상 계정에 저장한')
  .replaceAll('브라우저 저장에 실패했습니다','계정 저장에 실패했습니다')
  .replace('function classify(c,p){','function classify(c,p){if(c.byTrack){const list=p.tracks.map(t=>c.byTrack[t]).filter(Boolean);if(list.length)return [...new Set(list)].join("/");}')
  .replace('function render(){','function render(){campusStore.rules(state.profile.entry);')
  .replace('>demoRules.limit).map(([t])=>t)', '>termLimitHEXA(t)).map(([t])=>t)')
  .replace("': 시연 수강 한도 '+demoRules.limit","': 수강 한도 '+termLimitHEXA(t)")
  .replaceAll('가상 학사 규칙','학사 기준 참고용');
 const road=assets.get('/src/road-ui.js');
 if(road)assets.set('/src/road-ui.js',road.replace('const limit=demoRules.limit;', 'const limit=termLimitHEXA(t);'));
 if(/localStorage/.test(core)||!core.includes('campusStore.load()')||!core.includes('campusStore.save(state)'))throw Error('Review updated storage adapter');
 assets.set('/campus-core.js',core+'\n'+evidenceBrowser());
 const html=index.replace('src="src/core.js"','src="/campus-sync.js"></script><script src="/campus-core.js"')
 .replace('<script type="module" src="/portal-ui.js"></script>','<script src="/campus-ui.js"></script>')
 .replace('</head>','<link rel="stylesheet" href="/campus.css"></head>')
 .replace('가상 학사 규칙 · 공식 판정 아님','편람 기반 추정 · 공식 판정 아님');
 const token=req=>(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1);
 const run=fn=>async(req,res)=>{
  res.set('Cache-Control','private, no-store');
  try{await fn(req,res)}catch(e){console.error('CAMPUS',e.code||e.name);res.status(500).json({error:'저장소를 확인하지 못했어요. 잠시 후 다시 시도하세요.'})}
 };
 let cache=null;
 mountAcademic(api,db);
 mountEvidence(api,db,material());
 const external=mountExternal(api,db);
 const market=mountMarket(api,db);
 // Only this isolated worker can load the pinned inference runtime and weights.
 const worker=read('career-local.js');
 api.get('/career-local.js',(_req,res)=>res.set({
  'Content-Security-Policy':"default-src 'none'; script-src 'self' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net; connect-src https://cdn.jsdelivr.net https://huggingface.co https://*.huggingface.co https://*.hf.co; worker-src 'self' blob:",
  'Cache-Control':'no-cache','Referrer-Policy':'no-referrer'
 }).type('application/javascript').send(worker));
 const notices=mountPrograms(api,db,assets,()=>{cache=null;});
 async function common(){
  if(cache&&cache.until>Date.now())return cache;
  const [rows,versions]=await Promise.all([db.catalogItem.findMany({where:{demo:false},orderBy:{code:'asc'}}),db.ruleSet.findMany({where:{entryYear:{in:years}},orderBy:{version:'asc'}})]);
  const rules={};
  for(const v of versions){const {tracks:unused,...rest}=v.rules;rules[v.entryYear]={...rest,regularLimit:rest.regularLimit??18,seasonalLimit:rest.seasonalLimit??6,version:v.version,updatedSource:v.sources?.update};}
  const retired=new Set((await db.$queryRaw`SELECT code FROM "RetiredListing"`).map(v=>v.code));
  const official=notices().map(asActivity),ids=new Set(official.map(x=>x.code));
  const saved=rows.filter(c=>!ids.has(c.code)).map(c=>({...describe(c),retired:c.kind==='PROGRAM'||retired.has(c.code)}));
  cache={until:Date.now()+30000,items:[...saved,...official],rules,tracks,sources,categories};
  return cache;
 }
 const landing=mountHome(api,{html,careerModel,notices:()=>notices().map(asActivity),external,safe});
 const home=run(async(req,res)=>{
  const u=await current(db,token(req));
  if(req.path==='/home'||req.path==='/home/'||(!u&&!req.path.startsWith('/login')))return res.type('html').send(landing(!!u));
  if(!u)return res.type('html').send(login);
  const [space,reference]=await Promise.all([readSpace(db,u),common()]);
  const kept=new Set([...(space.body?.history||[]),...(space.body?.plans||[]).flatMap(p=>p.entries)].map(x=>x.code));
  const data={account:u.name,manager:u.manager,rev:space.rev,body:space.body,...reference,externalFeed:external(),
    careerIndex:careerModel.index(space.body?.history||[],reference.items),
    items:reference.items.filter(c=>!c.retired||(u.manager&&c.kind==='COURSE')||kept.has(c.code))};
  res.type('html').send(html.replace('<body>',()=>'<body><script type="application/json" id="campusData">'+safe(data)+'</script>'));
 });
 api.get(['/', '/index.html','/home','/login','/login.html'],home);
 // The browser never submits an email. Only server-provisioned virtual identities may start a session.
 api.post(['/api/v1/auth/register','/api/v1/auth/login'],(_req,res)=>res.status(403).json({error:'가상 계정 로그인만 지원해요.'}));
 const attempts=new Map();
 api.post('/session/login',run(async(req,res)=>{
   if(!req.is('application/json')||req.get('X-HR')!=='1'||(req.get('Sec-Fetch-Site')&&req.get('Sec-Fetch-Site')!=='same-origin'))return res.sendStatus(403);
   const now=Date.now(),key=req.ip;
   if(attempts.size>256)for(const [k,v]of attempts)if(v.until<=now)attempts.delete(k);
   let slot=attempts.get(key);
   if(!slot||slot.until<=now){slot={n:0,until:now+60000};attempts.set(key,slot);}
   if(++slot.n>25)return res.status(429).json({error:'잠시 후 다시 시도하세요.'});
   const signed=await signIn(db,req.body);
   if(!signed)return res.status(401).json({error:'학번과 비밀번호를 다시 확인하세요.'});
   res.cookie(cookie,signed,{...options,maxAge:28800000}).json({ok:true});
 }));
 function action(route,fn,manager=false){
  api.post('/session/'+route,run(async(req,res)=>{
   if(!req.is('application/json')||req.get('X-HR')!=='1'||(req.get('Sec-Fetch-Site')&&req.get('Sec-Fetch-Site')!=='same-origin'))return res.sendStatus(403);
   const u=await current(db,token(req));
   if(!u||u.name!==req.get('X-HR-Account'))return res.status(401).json({error:'계정이 바뀌었거나 세션이 만료됐어요. 다시 로그인하세요.'});
   if(manager&&!u.manager)return res.status(403).json({error:'관리자만 사용할 수 있어요.'});
   const result=await fn(u,req.body,res);
   res.status(result.status||(result.error?400:200)).json(result);
  }));
 }
 action('logout',async(u,b,res)=>{await db.session.deleteMany({where:{tokenHash:u.hash}});res.clearCookie(cookie,options);return {ok:true}});
 action('save',(u,b)=>writeSpace(db,u,b));
 action('check',async u=>({ok:true,rev:u.rev}));
 action('issue',async(u,b)=>b?.confirm==='new-virtual-student'?issue(db):{error:'가상 학생 발급을 확인하세요.'},true);
 action('manage',async(u,b)=>{const result=await adminChange(db,b);cache=null;return result},true);
 action('career-context',async(u,b,res)=>{
   res.set('Cache-Control','private, no-store');
   const [{body:s},ref]=await Promise.all([readSpace(db,u),common()]);
   return careerContext(careerModel,s,ref.items,market,b);
 });
 action('analysis',async(u,b)=>{
   const [{body:s},ref]=await Promise.all([readSpace(db,u),common()]);
   if(!s?.setupDone)return {error:'기본 정보 설정을 완료하세요.'};
   const p=s.plans.find(p=>p.id===s.active);
   const goal=typeof b?.goal==='string'?b.goal.slice(0,140):s.profile.goal;
   const skip=new Set([...s.history.filter(h=>['done','doing'].includes(h.status)),...p.entries.filter(e=>!s.history.some(h=>h.code===e.code&&h.term===e.term&&['cancelled','failed'].includes(h.status)))].map(e=>e.code));
   const stats=progress(s,ref.items,ref.rules[s.profile.entry])
   const passed=new Set(stats.recognized.map(([code])=>code))
   const eligible=ref.items.filter(c=>!c.prerequisites?.some(code=>!passed.has(code)))
   return {stats,advice:recommend(String(goal||''),p.tracks,skip,selectAdvice13(eligible,s.profile,s.timelineBase,p.tracks,skip),s.profile.studyTerm)};
 });
 return notices;
}
