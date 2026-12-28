import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createPortal} from '../portal.mjs';
import {validState,writeSpace} from '../spaces.mjs';
import {mountHome} from '../home/site.mjs';
import {provisionFreshman} from '../showcase.mjs';
import {admissions83} from '../admission.mjs';

test('신입생 계정은 첫 학기의 비어 있는 공간을 한 번만 생성한다',async()=>{
 let seen=false,created=0,body;
 const db={$transaction:async fn=>fn({
  user:{create:async()=>{created++;return {id:'sample'}}},
  $executeRaw:async(parts,...values)=>{
   if(parts[0].includes('CREATE TABLE'))return 0;
   if(parts[0].includes('VirtualClassImport')){
    if(seen)return 0;
    seen=true;return 1;
   }
   assert.match(parts.join(' '),/false/);
   body=JSON.parse(values[1]);return 1;
  }
 })};
 await provisionFreshman(db,undefined);
 assert.equal(created,0);
 await assert.rejects(provisionFreshman(db,'invalid'));
 const sample='2699999:'+'a'.repeat(32)+':'+'b'.repeat(128);
 await provisionFreshman(db,sample);
 await provisionFreshman(db,sample);
 assert.equal(created,1);
 assert.equal(validState(body),true);
 assert.deepEqual([body.profile.entry,body.profile.current,body.profile.studyTerm],[2026,1,1]);
 assert.deepEqual([body.setupDone,body.isSample],[true,false]);
 assert.deepEqual([body.profile.name,body.profile.admissionUnit,body.profile.tracksPending,body.profile.track1,body.profile.track2],['가상학생 D','IT공과대학',true,'','']);
 assert.deepEqual(body.history,[]);
 assert.deepEqual(body.plans[0].entries,[]);
 assert.deepEqual(body.plans[0].tracks,['','']);
 const user={name:'sample',incoming:structuredClone(body.profile)};
 const write=body=>writeSpace({$queryRaw:async()=>[{rev:1}]},user,{account:user.name,body,rev:0});
 assert.equal((await write(body)).rev,1);
 assert.equal((await write(null)).status,400);
 for(const change of [
  s=>s.profile.tracksPending=false,
  s=>s.profile.track1='웹공학',
  s=>s.plans[0].tracks[1]='빅데이터',
  s=>s.plans[0].versions.push({tracks:['웹공학','빅데이터']})
 ]){
  const other=structuredClone(body);change(other);
  assert.equal((await write(other)).status,400);
 }
 const ctx={state:body,plan:()=>body.plans[0],page:'simtrack',esc:String,icon:()=>'',go:()=>'',calendarLabel:String,termName:String,heading:String,panel:(a,b)=>a+b};
 Object.assign(ctx,{admissions83,year12:()=>2026});
 for(const f of ['profile','admission-form','mypage','simulation-view'])runInNewContext(readFileSync(new URL('../ui12/'+f+'.js',import.meta.url),'utf8'),ctx);
 const view=ctx.settings();
 assert.ok(view.includes('가상학생 D')&&view.includes('IT공과대학')&&view.includes('미선택'));
 assert.doesNotMatch(view,/ptrack|profileEdit|누락 정보/);
 assert.match(ctx.simView(),/아직 트랙을 선택하기 전/);
});

async function checkFirstRender(html,url){
 const scripts=await Promise.all(Array.from(html.matchAll(/<script src="([^"]+\.js)"/g),async([,src])=>
  [src,await (await fetch(new URL(src,url))).text()]));
 const [demo,entry]=scripts.pop();
 assert.equal(demo,'/home/demo.js');
 const account=readFileSync(new URL('../campus-ui.js',import.meta.url),'utf8');
 const raw=html.match(/id="campusData">([^<]+)<\/script>/)[1];
 const quiet=()=>{};
 for(const [view,destination] of [['road','road'],['builder','builder'],['freshman','settings'],['','home'],['account','home']]){
  const events=[];
  const element=()=>({querySelector:()=>null,addEventListener:quiet,append:quiet,setAttribute:quiet,replaceChildren:quiet,
   classList:{toggle:quiet,remove:quiet,add:quiet},after(){events.push('toolbar')}});
  const data=JSON.parse(raw);
  data.freshmanTrial=view==='freshman';
  data.trial=view!=='account';
  const fields={main:element(),menubtn:element(),sidebar:element(),modalroot:element(),campusData:{textContent:JSON.stringify(data),remove:quiet}};
  const ctx={document:{addEventListener:quiet,createElement:element,getElementById:id=>fields[id]||null,
   querySelector:q=>q==='.topbar'?element():null,querySelectorAll:()=>[],documentElement:element(),body:element()},
   window:{matchMedia:()=>({}),addEventListener:quiet,scrollTo:quiet},matchMedia:()=>({matches:true}),
   location:{protocol:'file:',search:'?view='+view},localStorage:{getItem:()=>null},sessionStorage:{getItem:()=>null},
   Element:class{},MutationObserver:class{observe(){}},URLSearchParams,Intl,structuredClone,console,AbortController,
   setInterval:quiet,setTimeout:quiet,clearTimeout:quiet,requestAnimationFrame:quiet,events};
  // Fail if any view tries to render while the remaining scripts are loading.
  for(const [src,js] of scripts){
   runInNewContext(js,ctx,{filename:src});
   if(src.endsWith('core.js'))runInNewContext('render=()=>{throw Error("premature render: "+page)}',ctx);
  }
  runInNewContext('render=()=>events.push(page)',ctx);
  runInNewContext(view==='account'?account:entry,ctx);
  assert.deepEqual(events,['toolbar',destination],view);
 }
}

test('공개 홈페이지와 로그인, 가상 학생 체험은 서로 분리된다',async t=>{
 process.env.DATABASE_URL='postgresql://localhost:5432/hsu_draft_test';
 const app=await createPortal();
 await app.listen(0,'127.0.0.1');
 t.after(()=>app.close());
 const url=await app.getUrl();
 const get=(path,headers)=>fetch(url+path,{headers});
 const page=await (await get('/home')).text();
 assert.equal(page,await (await get('/')).text());
 assert.equal(page,await (await get('/index.html')).text());
 assert.equal((page.match(/<nav[^>]*>([\s\S]*?)<\/nav>/)[1].match(/<a /g)||[]).length,3);
 assert.doesNotMatch(page,/data-view=|자주 묻는 질문|주요 기능|<ol>/);
 const guide=await (await get('/home/guide')).text();
 assert.ok(guide.includes('HSU HEXA 사용법')&&guide.includes('aria-current="page">사용법'));
 assert.doesNotMatch(guide,/class="intro"|<form/);
 assert.ok(page.includes('HEXA 시작하기'));
 assert.ok(!page.includes('campusData'));
 for(const path of ['/login','/login.html']){
  const markup=await (await get(path)).text();
  assert.ok(markup.includes('/demo?view=freshman')&&markup.includes('가상 학생 A의 초기 예시'));
  assert.ok(markup.includes('/campus-login.js')&&markup.includes('href="/home"'));
 }
 for(const [name,type] of [['main.css','text/css'],['main.js','javascript'],['demo.js','javascript'],['grounding.js','javascript'],['logo.svg','image/svg'],['campus-2539663.png','image/png']]){
  const res=await get('/home/'+name);
  assert.equal(res.status,200,name);
  assert.ok(res.headers.get('content-type').includes(type),name);
  assert.ok((await res.arrayBuffer()).byteLength>150,name);
 }
 assert.equal((await get('/home/site.mjs')).status,404);
 const trial=await get('/demo?view=road',{cookie:'hrdemo='+'a'.repeat(43)});
 assert.equal(trial.status,200);
 assert.equal(trial.headers.get('content-encoding'),'gzip');
 assert.equal(trial.headers.get('set-cookie'),null);
 const html=await trial.text();
 assert.ok(html.includes('/home/demo.js')&&!html.includes('/campus-ui.js'));
 const raw=html.match(/id="campusData">([^<]+)<\/script>/)?.[1];
 assert.ok(raw);
 const data=JSON.parse(raw);
 assert.equal(data.trial,true);
 assert.equal(data.manager,false);
 assert.ok(validState(data.body));
 assert.equal(data.body.profile.name,'가상 학생 A');
 assert.equal(data.body.history.filter(row=>row.status==='doing').length,2);
 assert.ok(data.body.history.every(h=>data.items.some(item=>item.code===h.code)));
 assert.equal(data.body.plans[0].public,false);
 assert.equal(data.body.plans[0].tracks.length,2);
 assert.ok(!Object.hasOwn(data,'rev'));
 assert.ok(!raw.includes('passwordHash'));
 await t.test('초기 화면은 계정 도구를 설치한 뒤 목적지만 한 번 그린다',()=>checkFirstRender(html,url));
 const normal=await get('/demo',{ 'accept-encoding':'identity' });
 assert.equal(normal.headers.get('content-encoding'),null);
 assert.equal((await normal.text()).length,html.length);
});
test('로그인 사용자의 소개 화면은 기존 종합현황으로 안내한다',()=>{
 const page=mountHome({get(){}},{html:''});
 assert.ok(page(false).includes('href="/login">HSU HEXA'));
 assert.ok(page(true).includes('종합현황으로'));
 assert.ok(page(true,'guide').includes('href="/">HSU HEXA'));
 assert.ok(!page(true).includes('href="/login"'));
 for(const signedIn of [true,false]){
  assert.doesNotMatch(page(signedIn),/href="\/demo|체험하기/)
  assert.match(page(signedIn,'login'),/계정 없이 체험하기/)
 }
});
test('체험 중 저장, 새로고침과 계정 작업은 실제 세션을 사용하지 않는다',async()=>{
 const sample={trial:true,body:{active:'main'},tracks:[],items:[]};
 const document={getElementById:()=>({textContent:JSON.stringify(sample),remove(){}})};
 const dataset={trackNames:{},courses:[]};
 let calls=0,reloads=0;
 const source=readFileSync(new URL('../campus-sync.js',import.meta.url),'utf8');
 const store=runInNewContext(source+'\ncampusStore',{document,dataset,location:{reload(){reloads++}},fetch:()=>{calls++}});
 store.save({active:'temporary'});
 await store.flush();
 assert.equal(JSON.parse(store.load()).active,'temporary');
 assert.equal(store.data.body.active,'main');
 for(const name of ['save','manage','check','logout','issue'])await assert.rejects(store.request(name),/체험 화면/);
 store.reset();
 assert.equal(reloads,1);
 assert.equal(calls,0);
});
