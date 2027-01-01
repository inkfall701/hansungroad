// Isolated browser regression against the real /demo shell and built assets.
// Run after `npm run build`, never against production or a signed-in browser:
// CHROME=/path/to/chromium ACTIVITY_BROWSER_OUTPUT=/tmp/activity-check node ui12/activity-browser.mjs
// Requires Playwright (or CODEX_PRIMARY_RUNTIME_NODE_MODULES in the managed runtime).
import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';

const backend=resolve(dirname(fileURLToPath(import.meta.url)),'..');
process.chdir(backend);
// No credentials or real accounts are used. Test-mode mounts do not sync feeds.
process.env.NODE_ENV='test';
process.env.DATABASE_URL='postgresql://fixture:fixture@127.0.0.1:9/activity_fixture';
const output=process.env.ACTIVITY_BROWSER_OUTPUT?resolve(process.env.ACTIVITY_BROWSER_OUTPUT):mkdtempSync(join(tmpdir(),'hsu-activity-browser-'));
mkdirSync(output,{recursive:true});
let playwright;
try{playwright=await import('playwright')}catch(error){
 if(!process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES)throw error;
 playwright=createRequire(join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'activity-test.cjs'))('playwright');
}
const {createPortal}=await import('../portal.mjs');
const {viewProgram}=await import('../programs.mjs');
const {policies,reviewFor}=await import('../academics.mjs');
const now=Date.parse('2027-01-01T12:00:00+09:00'),deadline='2027-01-04';
const external=(id,name,changes={})=>({id:'HS'+id,name,org:'격리 회귀 테스트 기관',type:'공모전',end:deadline,
 url:'https://career.hansung.ac.kr/ko/recruitment/activity/contest/view/'+id,
 eligibility:'자동 검증용 가상 공고 · 실제 신청 대상 아님',tags:['웹프로그래밍','자료구조','웹','백엔드'],tracks:['웹공학'],
 scheduleType:'fixed',schedule:[{date:'2027-01-04',start:'11:30',end:'12:30'}],...changes});
const outside=[
 external(290001,'웹프로그래밍·자료구조 연계 실습 프로젝트'),
 external(290002,'수업 시간과 겹치는 웹프로그래밍 실습',{schedule:[{date:'2027-01-04',start:'09:30',end:'10:30'}]}),
 external(290003,'온라인 웹 개발 스터디',{scheduleType:'online',schedule:[]}),
 ...Array.from({length:9},(_,i)=>external(290010+i,'관심 활동 마감 확인 '+(i+1),{scheduleType:'flexible',schedule:[]})),
 external(290098,'이미 완료한 활동'),
 external(290099,'이미 마감된 활동',{end:'2026-12-31'})
];
const school=[viewProgram({id:'XP170001',name:'웹프로그래밍과 자료구조 비교과 특강',department:'학습역량센터',points:40,
 start:'2026-12-20T09:00:00+09:00',end:'2027-01-04T23:59:59+09:00',first:'2027-01-06T14:00:00+09:00',last:'2027-01-06T16:00:00+09:00',
 status:'OPEN',listed:true,url:'https://hsportal.hansung.ac.kr/ko/program/all/view/170001'},new Date(now).toISOString(),now)];
const feed={checked:'2027-01-01',lastSync:new Date(now).toISOString(),stale:false,rows:outside};
const evidence={year:2026,revision:'activity-browser-fixture',sections:{V024003:[{term:'WINTER',section:'A',mode:'주',time:'검증 강의실 월1~2M',instructor:'테스트 강사'}]}};
const results=[],pageErrors=[],unexpected=[],sessions=[];
function check(name,condition,detail){
 const result={name,pass:!!condition,...(detail===undefined?{}:{detail})};results.push(result);
 console.log(JSON.stringify({name,pass:!!condition,...(!condition&&detail!==undefined?{detail}:{})}));assert.ok(condition,name);
}
function fixtureData(data){
 const p=data.body.plans[0];
 data.externalFeed=feed;
 data.body.profile={...data.body.profile,name:'격리 검증 학생',entry:2025,current:4.5,studyTerm:4.5,track1:'웹공학',track2:'모바일소프트웨어',goal:'웹프로그래밍·자료구조 기반 백엔드 개발'};
 p.id='activity-fixture';p.name='활동 추천 검증 계획';p.tracks=['웹공학','모바일소프트웨어'];p.aim=data.body.profile.goal;
 p.entries=[{id:'fixture-web',code:'V024003',term:4.5},{id:'fixture-ds',code:'V020002',term:3}];p.leave=[];p.external17=[];p.versions=[];
 data.body.plans=[p];data.body.active=p.id;data.body.representative=p.id;
 data.body.history=[{code:'V024003',term:4.5,status:'doing'},{code:'V020002',term:3,status:'done',grade:'A0'}];
 data.body.outside17=[{externalId:'HS290098',name:'이미 완료한 활동',done:true}];
 data.body.weekly29={classes:[{planId:p.id,year:2026,term:'WINTER',code:'V024003',section:'A',mode:'주',raw:'검증 강의실 월1~2M',source:'school',from:'2026-12-21',to:'2027-01-12'}],events:[]};
 data.body.activityCenter170={bookmarks:outside.filter(x=>!['HS290098','HS290099'].includes(x.id)).map(x=>x.id)};
 // The runtime normalizes this optional partial state; no saved student state is read.
 return data;
}
async function routeFixture(route,origin){
 const url=new URL(route.request().url());
 if(url.origin!==origin){unexpected.push(url.origin);return route.abort()}
 if(url.pathname.startsWith('/session/')){sessions.push(url.pathname);return route.abort()}
 if(url.pathname==='/demo'){
  const response=await route.fetch(),html=await response.text();
  const updated=html.replace(/(<script type="application\/json" id="campusData">)([\s\S]*?)(<\/script>)/,(_,a,json,b)=>
   a+JSON.stringify(fixtureData(JSON.parse(json))).replaceAll('<','\\u003c')+b);
  return route.fulfill({response,body:updated,headers:{...response.headers(),'content-encoding':'identity'}});
 }
 if(url.pathname==='/src/program-data.js')return route.fulfill({contentType:'application/javascript',body:
  'const NOTICE_META={};const NOTICE_ROWS='+JSON.stringify(school)+';const PROGRAMS=NOTICE_ROWS;const PROGRAM_BY_ID=Object.fromEntries(NOTICE_ROWS.map(p=>[p.id,p]));const PROGRAM_SNAPSHOT="2027-01-01";'});
 if(url.pathname==='/api/v1/public/programs')return route.fulfill({json:{programs:school,syncedAt:new Date(now).toISOString(),stale:false}});
 if(url.pathname==='/api/v1/public/external-activities')return route.fulfill({json:feed});
 if(url.pathname==='/api/v1/public/academics')return route.fulfill({json:policies});
 if(url.pathname==='/api/v1/public/academics/review'){
  const q=url.searchParams,review=reviewFor(Number(q.get('entry')),q.get('unit'),q.get('month'),Number(q.get('order')||1));
  return route.fulfill({status:review?200:400,json:review||{error:'격리 검증 전공 기준 없음'}});
 }
 if(url.pathname==='/api/v1/public/academics/evidence')return route.fulfill({json:evidence});
 return route.continue();
}
const measure=()=>{
 const selectors=['.activity170','.activity170-filters','.activity170-filters>button','.activity170-card','.activity170-reasons','.activity170-reasons>span'];
 return {viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,
  elements:selectors.flatMap(selector=>[...document.querySelectorAll(selector)].filter(el=>el.getClientRects().length).map(el=>{
   const r=el.getBoundingClientRect();return {selector,text:(el.textContent||'').slice(0,50),scroll:el.scrollWidth,client:el.clientWidth,left:r.left,right:r.right};
  }))};
};
const panelMeasure=()=>{
 const panel=document.querySelector('#notification170-panel'),r=panel.getBoundingClientRect();
 return {width:innerWidth,left:r.left,right:r.right,bottom:r.bottom,height:innerHeight,scroll:panel.scrollWidth,client:panel.clientWidth,
  descendants:[...panel.querySelectorAll('button,label,strong,small,p')].filter(el=>el.getClientRects().length).map(el=>({scroll:el.scrollWidth,client:el.clientWidth,text:(el.textContent||'').slice(0,45)})),
  color:getComputedStyle(panel).backgroundColor,role:panel.getAttribute('aria-modal')};
};
const headerMeasure=()=>{
 const bar=document.querySelector('.topbar'),r=bar.getBoundingClientRect();
 const selectors=['.topbar #menubtn','.topbar #crumb','#hx-header-actions [data-create-roadmap]','#notification170-bell','#hx-header-actions .hx-mode>summary'];
 const controls=selectors.flatMap(selector=>[...document.querySelectorAll(selector)].filter(el=>el.getClientRects().length).map(el=>{
  const b=el.getBoundingClientRect();return {selector,left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,scroll:el.scrollWidth,client:el.clientWidth};
 }));
 return {viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,scrollY,
  position:getComputedStyle(bar).position,left:r.left,right:r.right,top:r.top,bottom:r.bottom,scroll:bar.scrollWidth,client:bar.clientWidth,controls,
  createCount:document.querySelectorAll('#hx-header-actions [data-create-roadmap]').length,
  createLabel:document.querySelector('#hx-header-actions [data-create-roadmap]')?.getAttribute('aria-label'),
  createTitle:document.querySelector('#hx-header-actions [data-create-roadmap]')?.title,
  sharesSidebarAction:!!document.querySelector('#hx-header-actions [data-new-map]'),
  bellCount:document.querySelectorAll('#hx-header-actions #notification170-bell').length,
  profileCount:document.querySelectorAll('#hx-header-actions .hx-mode').length};
};
function checkHeaderBounds(prefix,header){
 const controls=header.controls;
 const separate=controls.every((a,i)=>controls.slice(i+1).every(b=>
  Math.min(a.right,b.right)-Math.max(a.left,b.left)<=1||Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)<=1));
 check(prefix+' header controls fit without overlap',header.document<=header.viewport&&header.body<=header.viewport&&
  header.left>=-1&&header.right<=header.viewport+1&&header.scroll<=header.client+1&&
  controls.every(c=>c.width>0&&c.left>=header.left-1&&c.right<=header.right+1&&c.top>=header.top-1&&c.bottom<=header.bottom+1&&
   (c.selector==='.topbar #crumb'||c.scroll<=c.client+1))&&separate,header);
}
async function checkHeaderPlacement(page,prefix){
 await page.waitForSelector('#hx-header-actions #notification170-bell');
 const header=await page.evaluate(headerMeasure);
 const create=header.controls.find(c=>c.selector==='#hx-header-actions [data-create-roadmap]');
 const bell=header.controls.find(c=>c.selector==='#notification170-bell');
 const profile=header.controls.find(c=>c.selector==='#hx-header-actions .hx-mode>summary');
 check(prefix+' top right create bell profile order',header.createCount===1&&header.bellCount===1&&header.profileCount===1&&
  !!create&&!!bell&&!!profile&&create.right<=bell.left+1&&bell.right<=profile.left+1,header);
 check(prefix+' top create has its own accessible action',header.createLabel==='진로맵 만들기'&&header.createTitle==='진로맵 만들기'&&!header.sharesSidebarAction);
 checkHeaderBounds(prefix,header);
}
async function checkStickyHeader(page,prefix){
 await page.evaluate(()=>window.scrollTo({top:Math.min(420,document.documentElement.scrollHeight-innerHeight),behavior:'instant'}));
 await page.waitForFunction(()=>scrollY>100);
 const header=await page.evaluate(headerMeasure);
 check(prefix+' header stays at top after scrolling',header.scrollY>100&&header.position==='sticky'&&Math.abs(header.top)<=1&&
  header.controls.every(c=>c.top>=-1&&c.bottom<=header.bottom+1),header);
 checkHeaderBounds(prefix+' scrolled',header);
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 await page.waitForFunction(()=>scrollY===0);
}
async function checkHeadersAcrossPages(page,prefix){
 for(const route of ['home','road','timetable','settings','outside']){
  await page.evaluate(route=>navigate(route),route);
  await page.waitForFunction(route=>document.body.dataset.hxpage===route,route);
  await checkHeaderPlacement(page,prefix+' '+route);
  const ancestors=await page.evaluate(()=>{
   const rows=[];
   for(let el=document.querySelector('.topbar').parentElement;el;el=el.parentElement){
    const style=getComputedStyle(el);rows.push({tag:el.tagName,id:el.id,className:el.className,overflowX:style.overflowX,overflowY:style.overflowY});
   }
   return rows;
  });
  // The document viewport may scroll; an intermediate overflow box must not trap sticky.
  check(prefix+' '+route+' sticky ancestors do not trap scrolling',ancestors.filter(a=>!['BODY','HTML'].includes(a.tag)).every(a=>['visible','clip'].includes(a.overflowY)),ancestors);
 }
}
async function checkNotificationDismissal(page,prefix,mobile){
 await page.locator('#notification170-bell').click();
 await page.waitForSelector('#notification170-panel:not([hidden])');
 await page.keyboard.press('Escape');
 check(prefix+' notification Escape closes and restores focus',await page.locator('#notification170-panel').isHidden()&&
  await page.evaluate(()=>document.activeElement.id==='notification170-bell'));
 await page.locator('#notification170-bell').click();
 await page.waitForSelector('#notification170-panel:not([hidden])');
 if(mobile)await page.locator('.notification170-backdrop').click({position:{x:2,y:2}});
 else await page.locator('.topbar #crumb').click();
 check(prefix+' notification outside click closes dropdown',await page.locator('#notification170-panel').isHidden()&&
  await page.getAttribute('#notification170-bell','aria-expanded')==='false');
}
async function checkLargeUnreadBadge(page,prefix){
 // Persistent notifications are intentionally bounded at 60. Exercise the UI's
 // defensive 100+ boundary with a temporary adapter only; never save those rows.
 const result=await page.evaluate(()=>{
  const original=ActivityCenter170.getHub,saved=original();
  const sample=saved.notifications[0]||{type:'deadline',targetId:'HS290001',title:'경계 확인',body:'격리 검증',triggerKey:'D-3',createdAt:Date.now()};
  try{
   ActivityCenter170.getHub=()=>({...saved,notifications:Array.from({length:100},(_,i)=>({...sample,id:'boundary-'+i,dedupeKey:'boundary-'+i,readAt:null}))});
   ActivityNotificationUI170.refresh();
   return {text:document.querySelector('.notification170-count')?.textContent,label:document.querySelector('#notification170-bell').getAttribute('aria-label')};
  }finally{ActivityCenter170.getHub=original;ActivityNotificationUI170.refresh()}
 });
 check(prefix+' 100 unread notifications display 99+',result.text==='99+'&&result.label.includes('100'),result);
}
async function closeAcademicReference(page,method){
 // Native close is queued after [open] disappears. Wait for its handlers before
 // checking return focus; do not replace this event boundary with a timeout.
 await page.evaluate(()=>{window.__activityReferenceClosed=new Promise(resolve=>document.querySelector('dialog.hx-panel')
  .addEventListener('close',()=>queueMicrotask(resolve),{once:true}))});
 if(method==='escape')await page.keyboard.press('Escape');
 else await page.mouse.click(1,1);
 await page.waitForSelector('dialog.hx-panel[open]',{state:'detached'});
 await page.evaluate(()=>window.__activityReferenceClosed);
}
async function checkGraduationReferenceHeading(page,prefix,mobile){
 const reference=page.locator('#main .heading [data-hxref="0"]');
 check(prefix+' graduation heading has one accessible reference action',await reference.count()===1&&
  await page.locator('#main [data-hxref="0"]').count()===1&&await reference.evaluate(el=>
   el.classList.contains('hx-academic-reference')&&el.closest('.heading').classList.contains('hx-grad-heading')&&
   el.getAttribute('aria-haspopup')==='dialog'&&el.getAttribute('aria-label')==='학사 기준 보기'&&el.title==='학사 기준 보기'&&
   el.textContent.trim()==='학사 기준 보기'&&el.querySelectorAll('svg[aria-hidden="true"]').length===1));
 const layout=await page.locator('#main .heading').evaluate(el=>{
  const box=node=>{const r=node.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,scroll:node.scrollWidth,client:node.clientWidth}};
  const reference=el.querySelector('[data-hxref="0"]'),description=el.querySelector('.muted');
  return {width:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,heading:box(el),title:box(el.querySelector('h1')),
   reference:box(reference),description:description?box(description):null,
   otherControls:[...el.querySelectorAll('button,a')].filter(node=>node!==reference&&node.getClientRects().length).map(box)};
 });
 const {title,reference:button,description,otherControls}=layout;
 check(prefix+' graduation reference heading fits viewport',layout.document<=layout.width&&layout.body<=layout.width&&
  [layout.heading,title,button,...(description?[description]:[]),...otherControls].every(r=>r.left>=-1&&r.right<=layout.width+1&&r.scroll<=r.client+1),layout);
 check(prefix+(mobile?' reference follows title before description and actions':' reference sits to the right of title'),mobile?
  button.top>=title.bottom-1&&!!description&&description.top>=button.bottom-1&&otherControls.every(r=>r.top>=button.bottom-1):
  button.left>=title.right-1&&Math.min(button.bottom,title.bottom)>Math.max(button.top,title.top),layout);
}
async function checkAcademicNavigation(page,prefix,mobile){
 const showGroup=async number=>{
  if(mobile&&!await page.locator('#sidebar').evaluate(el=>el.classList.contains('open'))){
   await page.locator('#menubtn').click();
   await page.waitForFunction(()=>document.querySelector('#sidebar').classList.contains('open'));
  }
  const group=page.locator('#sidebar [data-group4="'+number+'"]');
  if(await group.getAttribute('aria-expanded')!=='true')await group.click();
 };
 const visitAcademicPage=async id=>{
  await showGroup(1);
  await page.locator('#hx-group-1 [data-action="nav:'+id+'"]').click();
  await page.waitForFunction(id=>document.body.dataset.hxpage===id,id);
 };
 const file=prefix.replaceAll(' ','-');
 check(prefix+' former academic tools dropdown is removed',await page.locator('#hx-tools,#sidebar .profile').count()===0);
 await showGroup(0);
 const recommend=page.locator('#hx-group-0 [data-action="nav:recommend"]');
 check(prefix+' personalized recommendation menu is last in roadmap group',await recommend.textContent()==='맞춤 로드맵 추천'&&
  await recommend.evaluate(el=>el===el.closest('.hx-nav-items').lastElementChild));
 await recommend.click();
 await page.waitForFunction(()=>document.body.dataset.hxpage==='recommend');
 check(prefix+' recommendation has its own active navigation item',await page.locator('#sidebar [data-action="nav:recommend"]').getAttribute('aria-current')==='page'&&
  await page.locator('#sidebar [data-action="nav:road"]').getAttribute('aria-current')===null);
 const fingerprint=()=>JSON.stringify([state.profile,state.plans,state.active,state.history,state.weekly29,state.outside17,state.portfolio]);
 const before=await page.evaluate(fingerprint);
 await showGroup(1);
 const sequence=await page.locator('#hx-group-1 .hx-nav-items>.nav-child').allTextContents();
 check(prefix+' academic sidebar retains three existing pages',sequence.length===3&&sequence[0]==='개인시간표'&&sequence[1]==='이수내역'&&sequence[2].includes('졸업요건 분석'),sequence);
 check(prefix+' academic reference removed only from sidebar',await page.locator('#sidebar [data-hxref]').count()===0);
 await page.screenshot({path:join(output,file+'-academic-sidebar.png')});
 await visitAcademicPage('grad');
 await page.waitForSelector('#main .heading.hx-grad-heading [data-hxref="0"]');
 check(prefix+' graduation page uses its existing active navigation item',await page.locator('#sidebar [data-action="nav:grad"]').getAttribute('aria-current')==='page');
 if(mobile)check(prefix+' graduation navigation releases mobile drawer',await page.evaluate(()=>!document.querySelector('#sidebar').classList.contains('open')&&!document.querySelector('.workspace').inert));
 for(let i=0;i<3;i++)await page.evaluate(()=>render());
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 await checkGraduationReferenceHeading(page,prefix,mobile);
 await page.screenshot({path:join(output,file+'-grad-heading.png')});
 const reference=page.locator('#main .heading [data-hxref="0"]');
 const openReference=async()=>{
  await reference.click();
  await page.waitForSelector('dialog.hx-panel[open] .hx-tiles');
  check(prefix+' academic reference loads the existing cohort panel',await page.locator('#hxTitle').textContent()==='학사 기준'&&
   await page.locator('dialog.hx-panel .hx-tabs button[aria-pressed="true"]').textContent()==='학번별 졸업');
  const bounds=await page.locator('dialog.hx-panel').evaluate(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:innerWidth,height:innerHeight,scroll:el.scrollWidth,client:el.clientWidth}});
  check(prefix+' academic reference fits viewport',bounds.left>=0&&bounds.right<=bounds.width&&bounds.top>=0&&bounds.bottom<=bounds.height&&bounds.scroll<=bounds.client+1,bounds);
 };
 await openReference();
 await page.screenshot({path:join(output,file+'-academic-reference.png')});
 await closeAcademicReference(page,'escape');
 check(prefix+' academic reference Escape restores heading action focus',await reference.evaluate(el=>document.activeElement===el&&el.getClientRects().length>0&&!el.closest('[inert],[hidden]')));
 await openReference();
 await closeAcademicReference(page,'backdrop');
 check(prefix+' academic reference backdrop restores heading action focus',await reference.evaluate(el=>document.activeElement===el));
 check(prefix+' academic reference does not navigate or modify personal data',await page.getAttribute('body','data-hxpage')==='grad'&&await page.evaluate(fingerprint)===before);
 await visitAcademicPage('track');
 for(const [tab,label] of [[1,'전공별 심사'],[5,'변경 학점 계산']]){
  const link=page.locator('#main .hx-ribbon [data-hxref="'+tab+'"]');
  check(prefix+' existing track reference '+tab+' is retained',await link.count()===1&&await link.isVisible());
  await link.click();
  await page.waitForFunction(label=>document.querySelector('dialog.hx-panel[open] .hx-tabs button[aria-pressed="true"]')?.textContent===label,label);
  await page.waitForFunction(tab=>{
   const body=document.querySelector('dialog.hx-panel[open] .hx-body');
   return tab===1?body?.querySelector('article h3')?.textContent.includes('학번'):
    !!body?.querySelector('.hx-tiles')||body?.textContent.includes('학번과 현재 트랙을 등록한');
  },tab);
  check(prefix+' existing track reference '+tab+' loads without navigating',await page.getAttribute('body','data-hxpage')==='track');
  await closeAcademicReference(page,'escape');
  check(prefix+' existing track reference '+tab+' restores its own focus',await link.evaluate(el=>document.activeElement===el));
 }
 await visitAcademicPage('grad');
 await checkGraduationReferenceHeading(page,prefix+' after page roundtrip',mobile);
 await openReference();await closeAcademicReference(page,'escape');
 check(prefix+' reference survives page roundtrip without data changes',await reference.evaluate(el=>document.activeElement===el)&&await page.evaluate(fingerprint)===before);
}
async function checkProfileAndCreateFlows(page,prefix,mobile){
 const summary=page.locator('#hx-header-actions .hx-mode>summary');
 await summary.click();
 await page.waitForSelector('#hx-header-actions .hx-mode[open] #hx-account-tools');
 const account=await page.locator('#hx-account-tools').evaluate(el=>{
  const r=el.getBoundingClientRect();
  return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:innerWidth,height:innerHeight,scroll:el.scrollWidth,client:el.clientWidth,
   controls:[...el.querySelectorAll('button,a')].filter(b=>b.getClientRects().length).map(b=>({scroll:b.scrollWidth,client:b.clientWidth})),
   profileCards:document.querySelectorAll('.hx-account').length,firstProfile:el.firstElementChild?.classList.contains('hx-account'),
   accountPanels:document.querySelectorAll('#hx-account-tools').length};
 });
 check(prefix+' profile contains one original information card',account.profileCards===1&&account.accountPanels===1&&account.firstProfile,account);
 check(prefix+' profile popover fits viewport',account.left>=0&&account.right<=account.width&&account.top>=0&&account.bottom<=account.height&&
  account.scroll<=account.client+1&&account.controls.every(c=>c.scroll<=c.client+1),account);
 await page.mouse.click(1,1);
 check(prefix+' profile outside click closes dropdown',!await page.locator('#hx-header-actions .hx-mode').evaluate(el=>el.open));
 await summary.click();
 await page.locator('#hx-account-tools .hx-account').focus();
 await page.keyboard.press('Escape');
 check(prefix+' profile Escape returns summary focus',await page.evaluate(()=>!document.querySelector('#hx-header-actions .hx-mode').open&&
  document.activeElement===document.querySelector('#hx-header-actions .hx-mode>summary')));
 await summary.click();
 await page.locator('#hx-account-tools .hx-account').click();
 await page.waitForFunction(()=>document.body.dataset.hxpage==='settings');
 check(prefix+' profile information opens settings',await page.getAttribute('body','data-hxpage')==='settings'&&
  !await page.locator('#hx-header-actions .hx-mode').evaluate(el=>el.open));
 const before=await page.evaluate(()=>JSON.stringify(state.plans));
 await page.locator('#hx-header-actions [data-create-roadmap]').click();
 await page.waitForSelector('#maker87 .wizard89');
 const topFlow=await page.evaluate(()=>({page:document.body.dataset.hxpage,prompt:document.querySelector('#maker87 #prompt89')?.textContent,
  chooser:!!document.querySelector('#maker87 .start91'),label:document.querySelector('#maker87 .bar91>b')?.textContent}));
 check(prefix+' top create enters existing new roadmap wizard',topFlow.page==='builder'&&!!topFlow.prompt&&!topFlow.chooser&&topFlow.label==='새 로드맵',topFlow);
 await page.evaluate(()=>navigate('outside'));
 if(mobile){
  await page.locator('#menubtn').click();
  await page.waitForFunction(()=>document.querySelector('#sidebar').classList.contains('open'));
 }
 const roadGroup=page.locator('#sidebar [data-group4="0"]');
 if(await roadGroup.getAttribute('aria-expanded')!=='true')await roadGroup.click();
 await page.locator('#sidebar [data-new-map]').click();
 await page.waitForSelector('#maker87 .wizard89');
 const sideFlow=await page.evaluate(()=>({page:document.body.dataset.hxpage,prompt:document.querySelector('#maker87 #prompt89')?.textContent,
  chooser:!!document.querySelector('#maker87 .start91'),label:document.querySelector('#maker87 .bar91>b')?.textContent}));
 check(prefix+' sidebar create retains the same new roadmap flow',JSON.stringify(sideFlow)===JSON.stringify(topFlow),{top:topFlow,sidebar:sideFlow});
 if(mobile)check(prefix+' sidebar create closes mobile drawer',await page.evaluate(()=>!document.querySelector('#sidebar').classList.contains('open')&&!document.querySelector('.workspace').inert));
 const advance=page.locator('#maker87 .wizard89 [data-make="pathMode"]:not([disabled]),#maker87 .wizard89 [data-make="field"]:not([disabled])').first();
 await advance.click();
 await page.waitForFunction(prompt=>document.querySelector('#maker87 #prompt89')?.textContent!==prompt,sideFlow.prompt);
 const progressSnapshot=()=>({prompt:document.querySelector('#maker87 #prompt89')?.textContent,
  fields:[...document.querySelectorAll('#maker87 input,#maker87 select,#maker87 textarea')].map(el=>[el.id,el.value,el.checked]),
  steps:[...document.querySelectorAll('#maker87 [aria-current="step"]')].map(el=>el.textContent),
  historyLength:history.length,url:location.href,recent:state.recent32,plans:JSON.stringify(state.plans),drafts:JSON.stringify(state.drafts)});
 const progress=await page.evaluate(progressSnapshot);
 await page.locator('#hx-header-actions [data-create-roadmap]').click();
 await page.locator('#hx-header-actions [data-create-roadmap]').click();
 check(prefix+' repeated top create preserves progress history and state',JSON.stringify(await page.evaluate(progressSnapshot))===JSON.stringify(progress),progress);
 check(prefix+' opening create leaves saved roadmaps intact',await page.evaluate(()=>JSON.stringify(state.plans))===before);
 await checkAcademicNavigation(page,prefix,mobile);
}
const app=await createPortal();let browser;
try{
 await app.listen(0,'127.0.0.1');
 const address=app.getHttpServer().address(),origin='http://127.0.0.1:'+address.port;
 browser=await playwright.chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const theme of ['light','dark'])for(const width of [360,390,430]){
  const prefix=theme+' '+width,context=await browser.newContext({viewport:{width,height:820},reducedMotion:'reduce',timezoneId:'Asia/Seoul',isMobile:true,hasTouch:true});
  await context.addInitScript(({theme,now})=>{
   localStorage.setItem('hsu:theme:choice',theme);Date.now=()=>now;
   window.__activityPermissionRequests=0;
   class DeniedNotification{
    static permission='default';
    static async requestPermission(){window.__activityPermissionRequests++;this.permission='denied';return 'denied'}
    constructor(){throw new Error('Fixture must not display operating-system notifications')}
   }
   Object.defineProperty(window,'Notification',{value:DeniedNotification,configurable:true});
  },{theme,now});
  await context.route('**/*',route=>routeFixture(route,origin));
  const page=await context.newPage();page.setDefaultTimeout(10000);
  page.on('pageerror',error=>pageErrors.push({prefix,error:String(error)}));
  await page.goto(origin+'/demo',{waitUntil:'networkidle'});
  await page.waitForSelector('body.hx-app[data-hxpage]');
  await checkHeadersAcrossPages(page,prefix);
  await page.waitForSelector('.activity170-card');
  await page.waitForFunction(()=>ActivityCenter170.snapshot().context.classes.length===1);
  await checkStickyHeader(page,prefix);
  await checkNotificationDismissal(page,prefix,true);
  await checkLargeUnreadBadge(page,prefix);
  check(prefix+' theme retained',await page.getAttribute('html','data-hx-theme')===theme);
  check(prefix+' permission not requested on load',await page.evaluate(()=>window.__activityPermissionRequests)===0);
  const ranked=await page.evaluate(()=>ActivityCenter170.snapshot().recommendations.map(r=>({id:r.item.id,score:r.score,minutes:r.conflict?.minutes||0})));
  check(prefix+' free period outranks class conflict',ranked.find(x=>x.id==='HS290001').score>ranked.find(x=>x.id==='HS290002').score,ranked.filter(x=>['HS290001','HS290002'].includes(x.id)));
  check(prefix+' expired and completed excluded',!ranked.some(x=>['HS290098','HS290099'].includes(x.id)));
  await page.locator('[data-activity170="more"]').click();
  check(prefix+' real conflict badge',await page.locator('[data-activity170-id="HS290002"] .activity170-reasons .is-conflict').count()===1);
  const layout=await page.evaluate(measure);
  check(prefix+' cards chips reasons fit viewport',layout.document<=width&&layout.body<=width&&layout.elements.every(e=>e.scroll<=e.client+1&&e.left>=-1&&e.right<=width+1),layout);
  await page.screenshot({path:join(output,prefix.replace(' ','-')+'-recommendations.png'),fullPage:true});
  await page.locator('[data-activity170-filter="free"]').click();
  check(prefix+' free filter excludes conflict',await page.locator('[data-activity170-id="HS290001"]').count()===1&&await page.locator('[data-activity170-id="HS290002"]').count()===0);
  await page.locator('[data-activity170-filter="all"]').click();
  await page.locator('[data-activity170-id="HS290001"] [data-activity170="dismiss"]').click();
  check(prefix+' dismiss immediately removes item',await page.locator('[data-activity170-id="HS290001"]').count()===0&&await page.evaluate(()=>state.activityCenter170.dismissed.includes('HS290001')));
  check(prefix+' dismissal changes related tags',await page.evaluate(()=>Object.values(state.activityCenter170.tagPreferences).some(v=>v<0)));
  await page.locator('#notification170-bell').click();
  await page.waitForSelector('#notification170-panel:not([hidden])');
  check(prefix+' mobile bell uses header actions',await page.locator('#notification170-bell').evaluate(el=>!!el.closest('#hx-header-actions')));
  const unread=await page.evaluate(()=>ActivityCenter170.getHub().notifications.filter(n=>n.readAt==null).length);
  check(prefix+' unread badge matches saved unread count',await page.locator('.notification170-count').textContent()===(unread>=100?'99+':String(unread)),{unread});
  const pn=await page.evaluate(panelMeasure);
  check(prefix+' notification sheet fits',pn.left>=0&&pn.right<=width&&pn.bottom<=pn.height&&pn.scroll<=pn.client+1&&pn.descendants.every(x=>x.scroll<=x.client+1),pn);
  check(prefix+' modal sheet traps background',await page.evaluate(()=>document.querySelector('.shell').inert&&document.querySelector('#notification170-panel').getAttribute('aria-modal')==='true'));
  const deadlineCount=await page.evaluate(()=>state.activityCenter170.notifications.filter(n=>n.type==='deadline').length);
  await page.evaluate(()=>{state.activityCenter170=JSON.parse(JSON.stringify(state.activityCenter170));ActivityCenter170.refresh();ActivityCenter170.refresh()});
  check(prefix+' D-3 dedupe survives state reload',await page.evaluate(()=>state.activityCenter170.notifications.filter(n=>n.type==='deadline').length)===deadlineCount,{deadlineCount});
  await page.locator('[data-notification170="read-all"]').click();
  const allRead=await page.evaluate(()=>({badges:document.querySelectorAll('.notification170-count').length,focus:document.activeElement.id,unread:state.activityCenter170.notifications.filter(n=>n.readAt==null).length}));
  check(prefix+' all read updates badge and focus',allRead.badges===0&&allRead.focus==='notification170-title'&&allRead.unread===0,allRead);
  await page.locator('[data-notification170="settings"]').click();
  await page.evaluate(()=>{window.__activityOriginalCommit=ActivityCenter170.commitHub;ActivityCenter170.commitHub=()=>false});
  try{
   await page.locator('[data-setting170="deadline"]').click();
   check(prefix+' failed setting save restores control',await page.locator('[data-setting170="deadline"]').isChecked()&&/저장하지 못/.test(await page.locator('.notification170-status').textContent()));
  }finally{await page.evaluate(()=>{ActivityCenter170.commitHub=window.__activityOriginalCommit;delete window.__activityOriginalCommit})}
  await page.locator('[data-setting170="deadline"]').uncheck();
  check(prefix+' category setting saved in demo state',await page.evaluate(()=>!state.activityCenter170.settings.deadline));
  await page.locator('[data-day170="7"]').uncheck();
  check(prefix+' deadline selection updates',await page.evaluate(()=>!state.activityCenter170.settings.deadlineDays.includes(7)));
  // A denial immediately clears the switch; .check() would retry that expected rollback.
  await page.locator('[data-setting170="browser"]').click();
  await page.waitForFunction(()=>window.__activityPermissionRequests===1&&!state.activityCenter170.settings.browser);
  check(prefix+' denied permission stays disabled',!await page.locator('[data-setting170="browser"]').isChecked()&&/차단/.test(await page.locator('.notification170-status').textContent()));
  const settings=await page.evaluate(panelMeasure);
  check(prefix+' settings labels fit',settings.scroll<=settings.client+1&&settings.descendants.every(x=>x.scroll<=x.client+1),settings);
  check(prefix+' notification theme surface',theme==='light'?settings.color==='rgb(255, 255, 255)':settings.color!=='rgb(255, 255, 255)',{background:settings.color});
  await page.screenshot({path:join(output,prefix.replace(' ','-')+'-notifications.png')});
  await page.keyboard.press('Shift+Tab');
  check(prefix+' mobile keyboard focus remains in panel',await page.evaluate(()=>document.querySelector('#notification170-panel').contains(document.activeElement)));
  await page.keyboard.press('Escape');
  check(prefix+' closing restores bell focus',await page.evaluate(()=>!document.querySelector('.shell').inert&&document.activeElement.id==='notification170-bell'));
  await page.evaluate(()=>{state.history=[];plan().entries=[];state.weekly29={classes:[],events:[]};navigate('outside')});
  await page.waitForSelector('.activity170-fallback');
  check(prefix+' empty timetable fallback works',await page.locator('.activity170-fallback').isVisible()&&await page.locator('.activity170-card').count()>0&&await page.evaluate(()=>ActivityCenter170.snapshot().recommendations.every(r=>Number.isFinite(r.score))));
  await checkProfileAndCreateFlows(page,prefix,true);
  await context.close();
 }
 const desktop=await browser.newContext({viewport:{width:1366,height:900},reducedMotion:'reduce',timezoneId:'Asia/Seoul'});
 await desktop.addInitScript(now=>{Date.now=()=>now},now);
 await desktop.route('**/*',route=>routeFixture(route,origin));
 const page=await desktop.newPage();page.on('pageerror',error=>pageErrors.push({prefix:'desktop',error:String(error)}));
 await page.goto(origin+'/demo',{waitUntil:'networkidle'});
 await page.waitForSelector('body.hx-app[data-hxpage]');
 await checkHeadersAcrossPages(page,'desktop');
 await page.waitForSelector('.activity170-card');
 await checkStickyHeader(page,'desktop');
 await checkNotificationDismissal(page,'desktop',false);
 await checkLargeUnreadBadge(page,'desktop');
 await page.locator('#notification170-bell').click();
 const desktopPanel=await page.evaluate(panelMeasure);
 check('desktop bell in top right header and dropdown fits',await page.locator('#notification170-bell').evaluate(el=>!!el.closest('#hx-header-actions'))&&desktopPanel.right<=1366&&desktopPanel.left>=0&&desktopPanel.role==='false',desktopPanel);
 await page.keyboard.press('Escape');
 await checkProfileAndCreateFlows(page,'desktop',false);
 await page.locator('#sidebar .hx-close').click();
 await page.waitForFunction(()=>document.body.classList.contains('hx-fold'));
 await checkHeaderPlacement(page,'desktop folded');
 check('folded navigation retains visible header bell',await page.locator('#notification170-bell').isVisible()&&
  await page.locator('#notification170-bell').evaluate(el=>!!el.closest('#hx-header-actions')));
 await page.locator('#notification170-bell').click();
 check('folded navigation opens dropdown',await page.locator('#notification170-panel').isVisible());
 await desktop.close();
 check('no browser JavaScript exceptions',pageErrors.length===0,pageErrors);
 check('no account session writes',sessions.length===0,sessions);
 check('no external browser requests',unexpected.length===0,unexpected);
}finally{
 if(browser)await browser.close();
 await app.close();
 writeFileSync(join(output,'results.json'),JSON.stringify({results,pageErrors,sessions,unexpected},null,2));
 console.log('Activity browser artifacts: '+output);
}
