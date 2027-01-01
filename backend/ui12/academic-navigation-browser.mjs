// Run after the portal build. This starts an isolated local server and Chromium.
// CHROME=/path/to/chromium ACADEMIC_BROWSER_OUTPUT=/tmp/academic-check node ui12/academic-navigation-browser.mjs
// The real /demo shell and campus-ui.js run with a synthetic account. Every
// /session request is intercepted here; no authenticated endpoint is contacted.
import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';

const backend=resolve(dirname(fileURLToPath(import.meta.url)),'..');
process.chdir(backend);
process.env.NODE_ENV='test';
process.env.DATABASE_URL='postgresql://fixture:fixture@127.0.0.1:9/academic_fixture';
const output=process.env.ACADEMIC_BROWSER_OUTPUT?resolve(process.env.ACADEMIC_BROWSER_OUTPUT):mkdtempSync(join(tmpdir(),'hsu-academic-browser-'));
mkdirSync(output,{recursive:true});
let playwright;
try{playwright=await import('playwright')}catch(error){
 if(!process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES)throw error;
 playwright=createRequire(join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'academic-test.cjs'))('playwright');
}
const {createPortal}=await import('../portal.mjs');
const {policies,reviewFor}=await import('../academics.mjs');
const {buildEvidence}=await import('../academic-evidence.mjs');
const {material}=await import('../school.mjs');
const {normalizeActivityState170}=await import('./activity-notifications.mjs');
const academicEvidence=buildEvidence(material());
const now=Date.parse('2027-01-01T12:00:00+09:00'),accountId='academic-layout-fixture';
const failure='격리 저장 실패: 다시 시도하면 같은 초안을 저장해요.';
const results=[],pageErrors=[],unexpected=[],sessionLog=[];
function check(name,condition,detail){
 results.push({name,pass:!!condition,...(detail===undefined?{}:{detail})});
 console.log(JSON.stringify({name,pass:!!condition,...(!condition&&detail!==undefined?{detail}:{})}));
 assert.ok(condition,name);
}
const fingerprint=()=>JSON.stringify({profile:state.profile,plans:state.plans,active:state.active,history:state.history,
 weekly:state.weekly29,outside:state.outside17,portfolio:state.portfolio,imports:state.imports,eventLog:state.eventLog});
const academicFingerprint=()=>JSON.stringify({profile:state.profile,plans:state.plans,active:state.active,history:state.history,
 weekly:state.weekly29,outside:state.outside17,imports:state.imports,eventLog:state.eventLog});
const visibleFocus=()=>{
 const el=document.activeElement;
 return !!el&&el!==document.body&&el!==document.documentElement&&el.getClientRects().length>0&&!el.closest('[inert],[hidden]');
};
const boxMeasure=el=>{
 const r=el.getBoundingClientRect();
 return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:innerWidth,height:innerHeight,scroll:el.scrollWidth,client:el.clientWidth};
};
async function observeRecordClose(page){
 // Removing [open] precedes the native close event. The application restores
 // focus in that event, so observe its completion rather than adding a sleep.
 await page.evaluate(()=>{
  window.__academicRecordClosed=new Promise(resolve=>document.querySelector('dialog.hr-dialog')
   .addEventListener('close',()=>queueMicrotask(resolve),{once:true}));
 });
}
async function recordCloseFinished(page){
 await page.waitForSelector('dialog.hr-dialog[open]',{state:'detached'});
 await page.evaluate(()=>window.__academicRecordClosed);
}
async function closeAcademicReference(page,method){
 await page.evaluate(()=>{window.__academicReferenceClosed=new Promise(resolve=>document.querySelector('dialog.hx-panel')
  .addEventListener('close',()=>queueMicrotask(resolve),{once:true}))});
 if(method==='escape')await page.keyboard.press('Escape');
 else await page.mouse.click(1,1);
 await page.waitForSelector('dialog.hx-panel[open]',{state:'detached'});
 await page.evaluate(()=>window.__academicReferenceClosed);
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
async function fits(page,prefix,selector){
 const rect=await page.locator(selector).evaluate(boxMeasure);
 check(prefix,rect.left>=-1&&rect.right<=rect.width+1&&rect.top>=-1&&rect.bottom<=rect.height+1&&rect.scroll<=rect.client+1,rect);
}
async function showSidebar(page,mobile){
 if(mobile&&!await page.locator('#sidebar').evaluate(el=>el.classList.contains('open'))){
  await page.locator('#menubtn').click();
  await page.waitForFunction(()=>document.querySelector('#sidebar').classList.contains('open'));
 }
}
async function showGroup(page,mobile,number){
 await showSidebar(page,mobile);
 const group=page.locator('#sidebar [data-group4="'+number+'"]');
 if(await group.getAttribute('aria-expanded')!=='true')await group.click();
}
async function closeSidebar(page,mobile){
 if(mobile&&await page.locator('#sidebar').evaluate(el=>el.classList.contains('open'))){
  await page.locator('#sidebar .hx-close').click();
  await page.waitForFunction(()=>!document.querySelector('.workspace').inert);
 }
}
async function visitAcademicPage(page,mobile,id){
 await showGroup(page,mobile,1);
 await page.locator('#hx-group-1 [data-action="nav:'+id+'"]').click();
 await page.waitForFunction(id=>document.body.dataset.hxpage===id,id);
}
const app=await createPortal();let browser;
try{
 await app.listen(0,'127.0.0.1');
 const origin='http://127.0.0.1:'+app.getHttpServer().address().port;
 browser=await playwright.chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
 const scenarios=['light','dark'].flatMap(theme=>[360,390,430,1366].map(width=>({theme,width})))
  .filter(({theme,width})=>!process.env.ACADEMIC_BROWSER_CASE||process.env.ACADEMIC_BROWSER_CASE===theme+' '+width);
 for(const {theme,width} of scenarios){
  const mobile=width<768,prefix=theme+' '+width,file=theme+'-'+width;
  let savedBody=null,rev=1,failSaves=false,saveAttempts=0,saveSuccesses=0;
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce',timezoneId:'Asia/Seoul',isMobile:mobile,hasTouch:mobile});
  await context.addInitScript(({theme,now})=>{localStorage.setItem('hsu:theme:choice',theme);Date.now=()=>now},{theme,now});
  await context.route('**/*',async route=>{
   const url=new URL(route.request().url()),request=route.request();
   if(url.origin!==origin){unexpected.push({prefix,url:url.origin});return route.abort()}
   if(url.pathname.startsWith('/session/')){
    // This branch always fulfills or aborts; it never continues or fetches.
    const action=url.pathname.slice('/session/'.length),payload=request.postDataJSON()||{};
    sessionLog.push({prefix,action,method:request.method()});
    if(request.method()!=='POST'||request.headers()['x-hr-account']!==accountId){unexpected.push({prefix,action,reason:'non-fixture account'});return route.abort()}
    if(action==='check')return route.fulfill({json:{ok:true,rev}});
    if(action==='save'){
     saveAttempts++;
     if(payload.account!==accountId){unexpected.push({prefix,action,reason:'wrong body account'});return route.abort()}
     if(failSaves)return route.fulfill({status:503,json:{error:failure}});
     savedBody=structuredClone(payload.body);saveSuccesses++;rev++;
     return route.fulfill({json:{rev}});
    }
    // No AI submission, logout, login, administration or real account action is used.
    unexpected.push({prefix,action,reason:'unrequested session action'});
    return route.fulfill({status:400,json:{error:'격리 테스트에서 사용하지 않는 계정 요청'}});
   }
   if(url.pathname==='/__academic_fixture'){
    const response=await route.fetch({url:origin+'/demo'}),html=await response.text();
    const updated=html.replace(/(<script type="application\/json" id="campusData">)([\s\S]*?)(<\/script>)/,(_,a,json,b)=>{
     const data=JSON.parse(json);data.trial=false;data.account=accountId;data.manager=false;data.rev=rev;
     if(savedBody)data.body=structuredClone(savedBody);
     else{
      data.body.profile.name='격리 학업 검증 학생';
      data.body.activityCenter170=normalizeActivityState170({settings:{deadline:false,recommendation:false,conflict:false,reminder:false}});
     }
     return a+JSON.stringify(data).replaceAll('<','\\u003c')+b;
    }).replace('/home/demo.js','/campus-ui.js');
    return route.fulfill({response,body:updated,headers:{...response.headers(),'content-encoding':'identity'}});
   }
   if(url.pathname==='/api/v1/public/academics')return route.fulfill({json:policies});
   if(url.pathname==='/api/v1/public/academics/review'){
    const q=url.searchParams,review=reviewFor(Number(q.get('entry')),q.get('unit'),q.get('month'),Number(q.get('order')||1));
    return route.fulfill({status:review?200:400,json:review||{error:'격리 검증 전공 기준 없음'}});
   }
   if(url.pathname==='/api/v1/public/academics/evidence')return route.fulfill({json:academicEvidence});
   return route.continue();
  });
  const page=await context.newPage();page.setDefaultTimeout(10000);
  page.on('pageerror',error=>pageErrors.push({prefix,error:String(error)}));
  page.on('dialog',dialog=>dialog.type()==='confirm'?dialog.accept():dialog.dismiss());
  await page.goto(origin+'/__academic_fixture',{waitUntil:'networkidle'});
  await page.waitForSelector('body.hx-app[data-hxpage]');
  await page.evaluate(()=>campusStore.flush());
  check(prefix+' real account UI uses isolated fixture',await page.evaluate(id=>campusStore.data.trial===false&&campusStore.data.account===id,accountId));
  check(prefix+' theme retained',await page.getAttribute('html','data-hx-theme')===theme);
  check(prefix+' obsolete tools dropdown removed',await page.locator('#hx-tools,#sidebar .profile').count()===0);
  await page.evaluate(()=>{window.__academicNodes={status:document.getElementById('campus-status'),error:document.getElementById('campus-error')}});
  const initial=await page.evaluate(fingerprint);

  await showGroup(page,mobile,1);
  const sequence=await page.locator('#hx-group-1 .hx-nav-items>.nav-child').allTextContents();
  check(prefix+' academic menu retains three existing pages',sequence.length===3&&sequence[0]==='개인시간표'&&sequence[1]==='이수내역'&&sequence[2].includes('졸업요건 분석'),sequence);
  check(prefix+' academic reference removed only from sidebar',await page.locator('#sidebar [data-hxref]').count()===0);
  check(prefix+' save status and error retain original footer nodes',await page.evaluate(()=>
   document.querySelectorAll('#campus-status').length===1&&document.querySelectorAll('#campus-error').length===1&&
   document.querySelector('#sidebar .sidefoot #campus-status')===window.__academicNodes.status&&
   document.querySelector('#sidebar .sidefoot #campus-error')===window.__academicNodes.error));
  await fits(page,prefix+' academic sidebar fits','#sidebar');
  await page.screenshot({path:join(output,file+'-academic-sidebar.png')});
  await visitAcademicPage(page,mobile,'grad');
  await page.waitForSelector('#main .heading.hx-grad-heading [data-hxref="0"]');
  check(prefix+' graduation page uses its existing active navigation item',await page.locator('#sidebar [data-action="nav:grad"]').getAttribute('aria-current')==='page');
  if(mobile)check(prefix+' graduation navigation releases mobile drawer',await page.evaluate(()=>!document.querySelector('#sidebar').classList.contains('open')&&!document.querySelector('.workspace').inert));
  for(let i=0;i<3;i++)await page.evaluate(()=>render());
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await checkGraduationReferenceHeading(page,prefix,mobile);
  await page.screenshot({path:join(output,file+'-grad-heading.png')});
  const reference=page.locator('#main .heading [data-hxref="0"]');
  await reference.focus();await page.keyboard.press('Shift+Tab');await page.keyboard.press('Tab');
  const keyboardFocus=await reference.evaluate(el=>{
   const style=getComputedStyle(el);
   return {focused:document.activeElement===el,focusVisible:el.matches(':focus-visible'),outlineStyle:style.outlineStyle,outlineWidth:style.outlineWidth,outlineColor:style.outlineColor};
  });
  check(prefix+' keyboard Tab reaches reference with a visible focus ring',keyboardFocus.focused&&keyboardFocus.focusVisible&&
   keyboardFocus.outlineStyle!=='none'&&parseFloat(keyboardFocus.outlineWidth)>0&&keyboardFocus.outlineColor!=='rgba(0, 0, 0, 0)',keyboardFocus);
  await page.keyboard.press('Enter');
  await page.waitForSelector('dialog.hx-panel[open] .hx-tiles');
  check(prefix+' academic reference retains existing cohort dialog',await page.getAttribute('body','data-hxpage')==='grad'&&await page.locator('#hxTitle').textContent()==='학사 기준'&&
   await page.locator('dialog.hx-panel .hx-tabs button[aria-pressed="true"]').textContent()==='학번별 졸업');
  await fits(page,prefix+' academic reference modal fits','dialog.hx-panel');
  await page.screenshot({path:join(output,file+'-academic-reference.png')});
  await closeAcademicReference(page,'escape');
  check(prefix+' reference Escape restores heading action focus',await reference.evaluate(el=>document.activeElement===el)&&await page.evaluate(visibleFocus));
  await reference.click();await page.waitForSelector('dialog.hx-panel[open] .hx-tiles');
  await closeAcademicReference(page,'backdrop');
  check(prefix+' reference backdrop restores heading action focus',await reference.evaluate(el=>document.activeElement===el)&&await page.evaluate(visibleFocus));
  check(prefix+' reference browsing preserves page and personal data',await page.getAttribute('body','data-hxpage')==='grad'&&await page.evaluate(fingerprint)===initial);

  await visitAcademicPage(page,mobile,'track');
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
  await visitAcademicPage(page,mobile,'grad');
  await checkGraduationReferenceHeading(page,prefix+' after page roundtrip',mobile);
  await reference.click();await page.waitForSelector('dialog.hx-panel[open] .hx-tiles');await closeAcademicReference(page,'escape');
  check(prefix+' reference survives page roundtrip without data changes',await reference.evaluate(el=>document.activeElement===el)&&await page.evaluate(fingerprint)===initial);

  await showGroup(page,mobile,0);
  await page.locator('#hx-group-0 [data-action="nav:recommend"]').click();
  await page.waitForFunction(()=>document.body.dataset.hxpage==='recommend');
  check(prefix+' recommendation has distinct active menu',await page.locator('#sidebar [data-action="nav:recommend"]').getAttribute('aria-current')==='page'&&
   await page.locator('#sidebar [data-action="nav:road"]').getAttribute('aria-current')===null);
  await visitAcademicPage(page,mobile,'track');
  const add=()=>page.locator('#main .heading').getByRole('button',{name:'과목·활동 추가',exact:true});
  const records=()=>page.locator('#main .heading').getByRole('button',{name:'성적·활동 기록',exact:true});
  for(let i=0;i<3;i++)await page.evaluate(()=>render());
  check(prefix+' re-render keeps exactly two record actions',await add().count()===1&&await records().count()===1);
  const actionBounds=await page.locator('#main .heading').evaluate(el=>({width:innerWidth,document:document.documentElement.scrollWidth,
   buttons:[...el.querySelectorAll('button')].map(b=>{const r=b.getBoundingClientRect();return {left:r.left,right:r.right,scroll:b.scrollWidth,client:b.clientWidth}})}));
  check(prefix+' record actions fit mobile width',actionBounds.document<=width&&actionBounds.buttons.every(b=>b.left>=0&&b.right<=width&&b.scroll<=b.client+1),actionBounds);
  await page.screenshot({path:join(output,file+'-record-actions.png')});

  for(const [label,trigger] of [['add',add],['records',records]]){
   await trigger().click();await page.waitForSelector('dialog.hr-dialog[open]');
   await fits(page,prefix+' '+label+' dialog fits','dialog.hr-dialog');
   await observeRecordClose(page);await page.keyboard.press('Escape');await recordCloseFinished(page);
   check(prefix+' '+label+' Escape restores entry button',await page.locator('dialog.hr-dialog').isHidden()&&await trigger().evaluate(el=>document.activeElement===el));
   await trigger().click();await page.waitForSelector('dialog.hr-dialog[open]');
   await observeRecordClose(page);await page.mouse.click(1,1);await recordCloseFinished(page);
   check(prefix+' '+label+' backdrop restores entry button',await page.locator('dialog.hr-dialog').isHidden()&&await trigger().evaluate(el=>document.activeElement===el));
  }
  check(prefix+' navigation and modal browsing preserve personal data',await page.evaluate(fingerprint)===initial);

  // Exercise a real failure and retry through campus-sync.js, using only the
  // fake endpoint above. Academic records remain untouched by this status check.
  const beforeRetry=await page.evaluate(academicFingerprint);
  failSaves=true;
  const retryError=await page.evaluate(async()=>{
   state.portfolio.note='격리 저장 재시도 검증';save();
   try{await campusStore.flush();return ''}catch(error){return error.message}
  });
  check(prefix+' failed save reports the real fixture error',retryError===failure);
  await showSidebar(page,mobile);
  check(prefix+' failure remains visible in sidebar footer',/저장 실패/.test(await page.locator('#campus-status').textContent())&&
   await page.locator('#campus-error').textContent()===failure);
  await fits(page,prefix+' save error fits sidebar','#sidebar .sidefoot');
  const attemptsBeforeRetry=saveAttempts;
  await page.locator('#sidebar .sidefoot .hx-sync').click();
  await page.waitForFunction(()=>!document.querySelector('#sidebar .sidefoot .hx-sync').disabled);
  check(prefix+' failed retry does not report success',saveAttempts>attemptsBeforeRetry&&/저장 실패/.test(await page.locator('#campus-status').textContent()));
  failSaves=false;
  await page.locator('#sidebar .sidefoot .hx-sync').click();
  await page.waitForFunction(()=>document.querySelector('#campus-status').textContent==='저장됨'&&!document.querySelector('#campus-error').textContent);
  check(prefix+' retry saves the pending synthetic draft',savedBody?.portfolio?.note==='격리 저장 재시도 검증');
  check(prefix+' status retry does not change academic records',await page.evaluate(academicFingerprint)===beforeRetry);
  await closeSidebar(page,mobile);

  const target=await page.evaluate(()=>{
   const h=state.history.find(h=>h.status==='doing'&&h.term===state.profile.current&&campusStore.real.get(h.code)?.credits>0&&
    (campusStore.real.get(h.code).creditOptions?.length||0)<=1);
   return h?{...h,name:campusStore.real.get(h.code).name}:null;
  });
  check(prefix+' fixture contains an enrolled course to record',!!target,target);
  const originalRecords=await page.evaluate(()=>({profile:JSON.stringify(state.profile),plans:JSON.stringify(state.plans),active:state.active,history:structuredClone(state.history),points:requirementModel().m.points}));
  await add().click();await page.waitForSelector('dialog.hr-dialog[open] input[type="search"]');
  await page.locator('dialog.hr-dialog input[type="search"]').fill(target.code);
  const match=page.locator('dialog.hr-dialog .hr-row').filter({hasText:target.code});
  check(prefix+' course search finds the requested real catalog code',await match.count()===1&&await match.getByRole('button',{name:'기록',exact:true}).count()===1);
  await match.getByRole('button',{name:'기록',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('.hr-head strong')?.textContent==='과목 성적 기록');
  const saveRecord=()=>page.locator('dialog.hr-dialog').getByRole('button',{name:'내 계정에 저장',exact:true});
  await saveRecord().click();
  await page.waitForFunction(()=>document.querySelector('dialog.hr-dialog>.hr-error')?.textContent.includes('학기와 결과'));
  check(prefix+' missing grade shows validation without changing records',await page.evaluate(()=>JSON.stringify(state.history))===JSON.stringify(originalRecords.history));
  await page.locator('dialog.hr-dialog .hr-grid select').nth(0).selectOption(String(target.term));
  await page.locator('dialog.hr-dialog .hr-grid select').nth(1).selectOption('A+');
  await observeRecordClose(page);await saveRecord().click();await recordCloseFinished(page);
  check(prefix+' catalog entry records grade through the real save adapter',savedBody?.history?.some(h=>h.code===target.code&&h.term===target.term&&h.status==='done'&&h.grade==='A+'));
  check(prefix+' grade save returns focus to a visible page control',await page.evaluate(visibleFocus));
  await records().click();await page.waitForSelector('dialog.hr-dialog[open]');
  const recordedRow=page.locator('dialog.hr-dialog .hr-row').filter({hasText:target.name});
  check(prefix+' history entry displays the saved grade',await recordedRow.count()===1&&(await recordedRow.textContent()).includes('A+'));
  await recordedRow.getByRole('button',{name:'수정',exact:true}).click();
  check(prefix+' editing retains the recorded semester',await page.locator('dialog.hr-dialog .hr-grid select').nth(0).isDisabled()&&
   await page.locator('dialog.hr-dialog .hr-grid select').nth(0).inputValue()===String(target.term));
  await page.locator('dialog.hr-dialog .hr-grid select').nth(1).selectOption('B0');
  await observeRecordClose(page);await saveRecord().click();await recordCloseFinished(page);
  check(prefix+' record edit save restores visible focus',await page.evaluate(visibleFocus));
  const afterRecords=await page.evaluate(()=>({profile:JSON.stringify(state.profile),plans:JSON.stringify(state.plans),active:state.active,history:structuredClone(state.history),points:requirementModel().m.points}));
  const otherRows=rows=>rows.filter(h=>h.code!==target.code||h.term!==target.term);
  check(prefix+' history edit updates only the intended attempt',afterRecords.history.length===originalRecords.history.length&&
   afterRecords.history.some(h=>h.code===target.code&&h.term===target.term&&h.grade==='B0')&&
   JSON.stringify(otherRows(afterRecords.history))===JSON.stringify(otherRows(originalRecords.history)));
  check(prefix+' course recording preserves profile selected plan and activity points',afterRecords.profile===originalRecords.profile&&afterRecords.plans===originalRecords.plans&&afterRecords.active===originalRecords.active&&afterRecords.points===originalRecords.points);
  check(prefix+' footer nodes survive record re-renders',await page.evaluate(()=>document.querySelector('#sidebar .sidefoot #campus-status')===window.__academicNodes.status&&
   document.querySelector('#sidebar .sidefoot #campus-error')===window.__academicNodes.error));
  await page.reload({waitUntil:'networkidle'});await page.waitForSelector('body.hx-app[data-hxpage]');
  check(prefix+' isolated account reload retains the saved record',await page.evaluate(target=>state.history.some(h=>h.code===target.code&&h.term===target.term&&h.grade==='B0'),target));
  check(prefix+' save fixture was exercised',saveSuccesses>=3&&saveAttempts>=saveSuccesses+2,{saveAttempts,saveSuccesses});
  const registered=await page.evaluate(()=>state.setupDone),beforeUnregistered=await page.evaluate(fingerprint);
  try{
   await page.evaluate(()=>{state.setupDone=false;render()});
   await visitAcademicPage(page,mobile,'grad');
   check(prefix+' unregistered fixture retains the public reference action',await reference.count()===1&&await reference.isVisible());
   await reference.click();await page.waitForSelector('dialog.hx-panel[open] .hx-tiles');
   await closeAcademicReference(page,'escape');
   check(prefix+' unregistered reference is read only and restores focus',await reference.evaluate(el=>document.activeElement===el)&&
    await page.evaluate(()=>state.setupDone===false)&&await page.evaluate(fingerprint)===beforeUnregistered);
  }finally{await page.evaluate(value=>{state.setupDone=value;render()},registered)}
  await page.evaluate(()=>campusStore.flush());
  await context.close();
 }
 check('no browser JavaScript exceptions',pageErrors.length===0,pageErrors);
 check('no unhandled network or account actions',unexpected.length===0,unexpected);
 check('only intercepted save and check account actions were requested',sessionLog.every(r=>['save','check'].includes(r.action)),{count:sessionLog.length});
}finally{
 if(browser)await browser.close();await app.close();
 writeFileSync(join(output,'results.json'),JSON.stringify({results,pageErrors,unexpected,sessionLog},null,2));
 console.log('Academic browser artifacts: '+output);
}
