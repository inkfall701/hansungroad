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
  await page.evaluate(()=>navigate('outside'));
  await page.waitForSelector('.activity170-card');
  await page.waitForFunction(()=>ActivityCenter170.snapshot().context.classes.length===1);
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
  check(prefix+' mobile bell uses header',await page.locator('#notification170-bell').evaluate(el=>!!el.closest('.topbar>.row')));
  check(prefix+' unread badge caps at 9+',await page.locator('.notification170-count').textContent()==='9+');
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
  await context.close();
 }
 const desktop=await browser.newContext({viewport:{width:1366,height:900},reducedMotion:'reduce',timezoneId:'Asia/Seoul'});
 await desktop.addInitScript(now=>{Date.now=()=>now},now);
 await desktop.route('**/*',route=>routeFixture(route,origin));
 const page=await desktop.newPage();page.on('pageerror',error=>pageErrors.push({prefix:'desktop',error:String(error)}));
 await page.goto(origin+'/demo',{waitUntil:'networkidle'});
 await page.waitForSelector('body.hx-app[data-hxpage]');
 await page.locator('#notification170-bell').click();
 const desktopPanel=await page.evaluate(panelMeasure);
 check('desktop bell in sidebar and dropdown fits',await page.locator('#notification170-bell').evaluate(el=>!!el.closest('#sidebar'))&&desktopPanel.right<=1366&&desktopPanel.left>=0&&desktopPanel.role==='false',desktopPanel);
 await page.keyboard.press('Escape');
 await page.locator('#sidebar .hx-close').click();
 await page.waitForFunction(()=>document.body.classList.contains('hx-fold')&&document.querySelector('#notification170-bell').closest('.hx-compact'));
 check('folded navigation retains visible bell',await page.locator('#notification170-bell').isVisible());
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
