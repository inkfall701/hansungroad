"""Roadmap UI: actual Chromium, deterministic in-memory localStorage (file URL blocked)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os
from shutil import which
root=Path(__file__).resolve().parents[1];html=(root/'dist/index.html').read_text();shots=root/'screenshots'
def boot(p,key='computing',store=None):
 p.goto('about:blank');script='<script>window.__store='+json.dumps(store or {},ensure_ascii=False)+';Object.defineProperty(window,"localStorage",{value:{getItem:k=>window.__store[k]??null,setItem:(k,v)=>{window.__store[k]=String(v)}}});</script>';p.set_content(html.replace("new URLSearchParams(location.search).get('demo')",json.dumps(key)).replace('<body>','<body>'+script,1));p.wait_for_selector('#main h1');
 if p.locator('[data-action="setupskip"]').count():p.locator('[data-action="setupskip"]').click()
 p.evaluate("navigate('road')")
def report(x):print('PASS',x,flush=True)
def snap(p,n):
 p.evaluate('document.activeElement?.blur()');p.screenshot(path=str(shots/('v2.31-'+n+'.png')),animations='disabled',full_page=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or which('chromium'),args=['--no-sandbox']);p=b.new_page(viewport={'width':1440,'height':1000});p.set_default_timeout(5000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 for key in ['computing','mechanical','returning']:
  boot(p,key);assert p.locator('.road-semester').count()>=2;assert p.evaluate('(()=>{const m=metrics(plan());return [...document.querySelectorAll(".road-course")].every(el=>{const e=roadEntries(plan(),Number(el.closest(".semester").dataset.term)).find(x=>x.id===el.dataset.entry);return !!e&&el.querySelector(".state-"+roadAttemptState(e,m).key)})})()');report(key+' semester audit and status parity')
  if key=='computing':snap(p,'road')
  if key=='returning':snap(p,'returning')
 boot(p);before=p.evaluate('JSON.stringify(plan().entries)');p.locator('[data-action="roadmode"][data-value="compact"]').click();assert p.locator('.road-compact').count()==1;snap(p,'compact');p.locator('[data-action="roadfold"]').first.click();assert p.locator('[data-action="roadfold"][aria-expanded="false"]').count()==1;assert p.evaluate('JSON.stringify(plan().entries)')==before;report('compact and fold are non-mutating')
 p.locator('[data-action="roadmode"][data-value="cards"]').click();p.locator('[data-action="roadfold"][aria-expanded="false"]').click();p.locator('button[aria-label="다음 연도"]').click();assert p.evaluate('year')==3;p.locator('button[aria-label="이전 연도"]').click();assert p.evaluate('year')==2;report('year navigation and current label')
 # Pick a semester with at least two valid additions, based on actual audit.
 choice=p.evaluate('(()=>{for(const t of ALL_TERMS.filter(x=>x>=state.profile.current&&Number.isInteger(x))){const q=clone(plan()),ids=[];for(const c of batchPool(q)){if(!batchReason(c,q,t)){q.entries.push(item(c.id,t));ids.push(c.id);if(ids.length===2)return {t,ids};}}}return null})()');assert choice, 'No valid batch pair in fixture'
 p.evaluate('(t)=>batchModal(t)',choice['t']);assert p.locator('[data-action="batchcommit"]').is_disabled();
 for k in choice['ids']:p.locator('[data-batch-code="'+k+'"]').check()
 snap(p,'batch');hist=p.evaluate('JSON.stringify(state.history)');old=p.evaluate('JSON.stringify(plan().entries)');p.locator('[data-action="batchcommit"]').click();assert p.evaluate('(a)=>a.every(k=>plan().entries.some(e=>e.code===k))',choice['ids']);assert p.evaluate('JSON.stringify(state.history)')==hist;p.locator('[data-action="roadundo"]').click();assert p.evaluate('JSON.stringify(plan().entries)')==old;report('batch add, history preservation, undo')
 # Combined invalid additions cannot commit (even if individually legal).
 t=p.evaluate('state.profile.current');p.evaluate('(t)=>batchModal(t)',t);p.locator('#addtarget + .numeric-term [data-n="year"]').fill('1900');assert p.locator('[data-action="batchcommit"]').is_disabled();p.evaluate('closeModal()');report('invalid numeric term cannot commit')
 # Find a movable existing entry with a legal alternative term, use actual detail button.
 move=p.evaluate('(()=>{const p=plan();for(const e of p.entries.filter(x=>roadEditable(x,p))){for(const t of ALL_TERMS.filter(t=>Number.isInteger(t)&&t>=state.profile.current&&t!==e.term&&!planBlocked(p,t))){const q=clone(p);q.entries.find(z=>z.id===e.id).term=t;if(!editIssue(p,q,e.id))return {id:e.id,old:e.term,t};}}return null})()');assert move
 p.evaluate('(x)=>{year=yearOf(x.old);render()}',move);p.locator('[data-entry="'+move['id']+'"] .road-move').click();p.evaluate('(t)=>{const e=$("moveterm");e.value=t;}',move['t']);p.locator('[data-action="move"]').click();assert p.evaluate('(x)=>plan().entries.find(e=>e.id===x.id).term===x.t',move);p.locator('[data-action="roadundo"]').click();assert p.evaluate('(x)=>plan().entries.find(e=>e.id===x.id).term===x.old',move);report('move and undo')
 p.evaluate('(x)=>{year=yearOf(x.old);render()}',move);p.locator('[data-entry="'+move['id']+'"] .road-course-detail').click();p.locator('[data-action="delete"]').click();assert not p.evaluate('(x)=>plan().entries.some(e=>e.id===x.id)',move);p.locator('[data-action="roadundo"]').click();assert p.evaluate('(x)=>plan().entries.some(e=>e.id===x.id)',move);report('delete and undo')
 p.evaluate('(x)=>{year=yearOf(x.old);render()}',move);p.locator('[data-entry="'+move['id']+'"] .road-course-detail').click();p.keyboard.press('Escape');assert p.locator('.modal').count()==0;assert p.evaluate('document.activeElement.classList.contains("road-course-detail")');report('keyboard modal focus return')
 p.evaluate('(x)=>moveItem(x.id,1)',move);assert p.evaluate('(x)=>plan().entries.find(e=>e.id===x.id).term===x.old',move);report('past move blocked')
 # Drag the real card between two visible semesters with a valid destination.
 drag=p.evaluate('(()=>{const p=plan();for(const e of p.entries.filter(x=>roadEditable(x,p)&&Number.isInteger(x.term))){const t=e.term%2?e.term+1:e.term-1;if(t<state.profile.current||planBlocked(p,t))continue;const q=clone(p);q.entries.find(z=>z.id===e.id).term=t;if(!editIssue(p,q,e.id))return {id:e.id,old:e.term,t};}return null})()');assert drag
 p.evaluate('(x)=>{year=yearOf(x.old);render()}',drag);p.locator('.road-course[data-entry="'+drag['id']+'"]').drag_to(p.locator('.road-semester[data-term="'+str(drag['t'])+'"] .road-sem-header'));assert p.evaluate('(x)=>plan().entries.find(e=>e.id===x.id).term===x.t',drag);p.locator('[data-action="roadundo"]').click();assert p.evaluate('(x)=>plan().entries.find(e=>e.id===x.id).term===x.old',drag);report('actual drag and drop, undo')
 # Individually valid additions can jointly exceed the cap. The batch is atomic.
 conflict=p.evaluate('(()=>{const p=plan();for(const t of ALL_TERMS.filter(x=>Number.isInteger(x)&&x>=state.profile.current)){const cs=batchPool(p).filter(c=>c.cr&&!batchReason(c,p,t));for(let i=0;i<cs.length;i++)for(let j=i+1;j<cs.length;j++){const old=demoRules.limit,base=semesterModel(p).find(r=>r.term===t)?.total||0;demoRules.limit=base+Math.max(cs[i].cr,cs[j].cr);const q=clone(p);q.entries.push(item(cs[i].id,t));if(!batchReason(cs[i],p,t)&&!batchReason(cs[j],p,t)&&batchReason(cs[j],q,t))return {t,ids:[cs[i].id,cs[j].id],old};demoRules.limit=old;}}return null})()');assert conflict
 p.evaluate('(t)=>batchModal(t)',conflict['t']);before=p.evaluate('JSON.stringify(plan().entries)');
 for k in conflict['ids']:p.locator('[data-batch-code="'+k+'"]').check()
 p.locator('[data-action="batchcommit"]').click();assert p.evaluate('JSON.stringify(plan().entries)')==before;assert p.locator('.modal').count()==1;p.keyboard.press('Escape');p.evaluate('(x)=>{demoRules.limit=x.old;render()}',conflict);report('atomic batch rejects combined conflict (temporary credit-cap fixture)')
 p.locator('[data-action="roadcurrent"]').click();assert p.evaluate('year===yearOf(state.profile.current)');report('current semester shortcut')
 # Use explicit test fixture for a leave gap without changing real history.
 p.evaluate('(()=>{const q=plan();q.leave.push(5);year=3;render()})()');assert p.locator('.road-semester[data-term="5"][data-editable="false"]').count()==1;assert p.locator('.road-semester[data-term="5"] [data-action="roadbatch"]').count()==0;report('leave block and no add control')
 for width in [1440,768,375]:
  boot(p);p.set_viewport_size({'width':width,'height':900});assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),width
  if width==375:snap(p,'mobile')
  if width==1440:assert p.locator('.road31-board').evaluate('x=>getComputedStyle(x).gridTemplateColumns.split(" ").length')==2
  p.evaluate("navigate('track')");assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),width
  if width==1440:snap(p,'tracks')
 report('1440 / 768 / 375 responsive widths')
 p.emulate_media(reduced_motion='reduce');p.evaluate("navigate('road')");p.locator('button[aria-label="다음 연도"]').click();assert p.evaluate('document.getAnimations().length===0');report('reduced motion')
 assert not errors,errors;report('no JavaScript page errors');b.close()
