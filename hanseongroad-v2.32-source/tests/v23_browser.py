"""v2.3 browser tests: actual Chromium, deterministic in-memory localStorage."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
import json, os
root=Path(__file__).resolve().parents[1]; shots=root/'screenshots';shots.mkdir(exist_ok=True)
html=(root/'dist/index.html').read_text()
def boot(p,key,store=None):
 p.goto('about:blank'); payload=html.replace("new URLSearchParams(location.search).get('demo')",json.dumps(key)); script='<script>window.__store='+json.dumps(store or {},ensure_ascii=False)+';Object.defineProperty(window,"localStorage",{value:{getItem:k=>window.__store[k]??null,setItem:(k,v)=>{window.__store[k]=String(v)}}});</script>'; p.set_content(payload.replace('<body>','<body>'+script,1));p.wait_for_selector('#main h1');
 if p.locator('[data-action="setupskip"]').count():p.locator('[data-action="setupskip"]').click()
def nav(p,r):p.evaluate('(r)=>navigate(r)',r)
def snap(p,n,full=False):p.screenshot(path=str(shots/(n+'.png')),animations='disabled',full_page=full)
def report(s):print('PASS',s,flush=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or which('chromium'),args=['--no-sandbox']);p=b.new_page(viewport={'width':1440,'height':960});p.set_default_timeout(6000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 for k in ['computing','mechanical','returning']:
  boot(p,k);nav(p,'track'); assert p.locator('.track23-panel').count()==2
  assert p.locator('.track23-panel .track-type-title').count()==6
  assert p.evaluate('(()=>{const a=trackAllocation(plan(),metrics(plan())),codes=a.flatMap(r=>r.codes);return codes.length===new Set(codes).size})()')
  assert p.evaluate('(()=>{const m=metrics(plan());return Array.from(document.querySelectorAll(".general23-panel tbody tr b")).every(b=>m.doneCodes.some(k=>catalog[k].name===b.textContent))})()')
  before=p.evaluate('JSON.stringify(state.history)');
  for f,keys in [('done',['done']),('doing',['doing']),('planned',['planned']),('remaining',['new','failed']),('review',['held','pending'])]:
   p.locator(f'[data-action="trackfilter"][data-value="{f}"]').click();assert p.locator('.track23-panel .course-state').evaluate_all('(a,keys)=>a.every(e=>keys.some(k=>e.classList.contains("state-"+k)))',keys)
  p.locator('[data-action="trackfilter"][data-value="all"]').click();assert p.evaluate('JSON.stringify(state.history)')==before
  if k=='computing':snap(p,'v2.3-tracks');snap(p,'v2.3-tracks-full',True)
  if k=='returning':assert p.locator('.general23-panel tbody b').count()==0
  report(k+' track groups / status filters / actual-only general history / unique credit allocation')
  nav(p,'activity'); assert p.locator('.program-card').count()>0; assert p.evaluate('programList().every(x=>programEligible(x))')
  if k=='computing':assert p.locator('[data-program="XPDEMO02"]').count()==0;snap(p,'v2.3-programs')
  if k=='mechanical':assert p.locator('[data-program="XPDEMO02"]').count()==1;snap(p,'v2.3-mechanical-programs')
  p.locator('[data-action="programfilter"][data-value="all"]').click()
  if k=='computing':assert p.locator('[data-program="XPDEMO02"] [data-action="programadd"]').is_disabled()
  p.locator('#programcategory').select_option('전공역량강화');assert p.evaluate('programList().every(x=>x.category==="전공역량강화")');p.locator('#programcategory').select_option('all');p.locator('#programsort').select_option('points');assert p.evaluate('programList().every((x,i,a)=>!i||a[i-1].points>=x.points)');p.locator('#programsort').select_option('rank');p.locator('[data-action="programfilter"][data-value="open"]').click();assert p.evaluate('programList().every(x=>x.source==="official")');p.locator('[data-action="programfilter"][data-value="matched"]').click()
  report(k+' targeted recommendations / program category / sort / eligibility / official snapshot')
  p.evaluate('programFilter="matched";programCategory="all";programPoints="all";programSort="rank";programTab="recommend";render()')
 boot(p,'computing');nav(p,'activity'); before=p.evaluate('metrics(plan()).points');projected=p.evaluate('metrics(plan()).expectedPoints');key='XP14300'; card=p.locator(f'[data-program="{key}"]');card.locator('[data-action="programfav"]').click();assert p.evaluate(f'favorites().includes("{key}")');p.locator('[data-action="programfilter"][data-value="favorite"]').click();assert p.locator('.program-card').count()==1;card.locator('[data-action="programdetail"]').click();assert p.locator('.modal a[href="https://hsportal.hansung.ac.kr/ko/program/all/view/14300"]').count()==1;p.locator('.modal [data-action="programadd"]').click();assert p.evaluate('metrics(plan()).points')==before;assert p.evaluate('metrics(plan()).expectedPoints')==projected+20;assert p.evaluate(f'plan().entries.filter(e=>e.code==="{key}").length')==1
 assert p.evaluate(f'programCanPlan(PROGRAM_BY_ID["{key}"])') is False
 snap(p,'v2.3-program-planned');report('favorite / official detail / add once / planned points only')
 p.evaluate(f'window.entry=plan().entries.find(e=>e.code==="{key}")');assert p.evaluate(f'setResult("{key}",entry.term,"done",true)') is False
 p.locator(f'[data-action="programrecognize"][data-id="{key}"]').click();p.locator('[data-action="programrecognizeconfirm"]').click();assert p.evaluate('metrics(plan()).points')==before;p.locator('#programrecognition').check();p.locator('[data-action="programrecognizeconfirm"]').click();assert p.evaluate('metrics(plan()).points')==before+20;assert p.evaluate('metrics(plan()).expectedPoints')==projected+20
 nav(p,'home');assert p.locator('[data-metric="points"] .hex-count').inner_text().find(str(before+20))!=-1
 nav(p,'activity');p.evaluate('programTab="recommend";programFilter="all";render()');assert p.locator(f'[data-program="{key}"]').count()==0
 report('explicit recognition gate / one-time credit / HEXA / completed exclusion')
 card=p.locator('[data-program="XP14289"]');card.locator('[data-action="programadd"]').click();assert p.evaluate('metrics(plan()).expectedPoints')==projected+80;eid=p.evaluate('plan().entries.find(e=>e.code==="XP14289").id');p.locator(f'[data-action="programcancel"][data-id="{eid}"]').click();assert p.evaluate('metrics(plan()).expectedPoints')==projected+20;assert p.evaluate('metrics(plan()).points')==before+20;report('cancel future program / preserve earned points')
 store=p.evaluate('window.__store');boot(p,'mechanical',store);nav(p,'activity');assert not p.evaluate('favorites().includes("XP14300")');assert not p.evaluate('state.history.some(h=>h.code==="XP14300")');boot(p,'computing',store);assert p.evaluate('state.history.some(h=>h.code==="XP14300"&&h.status==="done")');assert p.evaluate('favorites().includes("XP14300")');report('profile storage isolation / mock reload')
 nav(p,'activity');before=p.evaluate('programRank(PROGRAM_BY_ID.XPDEMO01,state.profile,800).score');nav(p,'settings');p.locator('#ptrack2').select_option('데이터');p.locator('#profileform').evaluate('(f)=>f.requestSubmit()');nav(p,'activity');assert p.evaluate('programRank(PROGRAM_BY_ID.XPDEMO01,state.profile,800).score')<before;report('actual track change refreshes recommendation rank')
 boot(p,'computing');nav(p,'activity');p.locator('[data-program="XPDEMO01"] [data-action="programadd"]').click();assert p.evaluate('plan().entries.some(e=>e.code==="XPDEMO01"&&e.term===5)');p.evaluate('window.fixed=plan().entries.find(e=>e.code==="XPDEMO01");moveItem(fixed.id,6)');assert p.evaluate('fixed.term===5');nav(p,'simleave');p.locator('[data-action="runsim"]').click();assert p.evaluate('simResult.entries.find(e=>e.code==="XPDEMO01").term===5');assert p.evaluate('audit(simResult).held.has("XPDEMO01")');assert p.evaluate('metrics(plan()).expectedPoints>metrics(plan()).points');report('fixed-date program is held, not rescheduled, in hypothetical leave')
 p.set_viewport_size({'width':768,'height':1024});nav(p,'track');assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1');nav(p,'activity');assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1');report('768px tablet layout')
 p.set_viewport_size({'width':360,'height':800});nav(p,'track');assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1');snap(p,'v2.3-mobile-tracks');nav(p,'activity');assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1');snap(p,'v2.3-mobile-programs');report('360px layout, both screens no page overflow')
 assert not errors,errors;report('no uncaught JS errors');b.close()
