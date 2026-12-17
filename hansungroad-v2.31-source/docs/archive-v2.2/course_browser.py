"""v2.2 category, track allocation and unified recommendation regression."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
import json,os
root=Path(__file__).resolve().parents[1]; shots=root/'screenshots'; shots.mkdir(exist_ok=True)
html=(root/'dist/index.html').read_text()
def boot(p,key):
    p.goto('about:blank'); payload=html.replace("new URLSearchParams(location.search).get('demo')",json.dumps(key)); script='<script>const mock={};Object.defineProperty(window,"localStorage",{value:{getItem:k=>mock[k]??null,setItem:(k,v)=>{mock[k]=String(v)}}});</script>';p.set_content(payload.replace('<body>','<body>'+script,1));p.wait_for_selector('#main h1');
    if p.locator('[data-action="setupskip"]').count():p.locator('[data-action="setupskip"]').click()
def nav(p,r):p.evaluate('(r)=>navigate(r)',r)
def snap(p,name):p.screenshot(path=str(shots/(name+'.png')),animations='disabled')
def report(t):print('PASS',t,flush=True)
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=which('chromium') or which('chromium-browser'),args=['--no-sandbox']);p=b.new_page(viewport={'width':1440,'height':960});p.set_default_timeout(5000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    for key in ['computing','mechanical','returning']:
        boot(p,key);nav(p,'track')
        assert p.locator('.track-course-section[data-course-group="track1"]').count()==1 and p.locator('.track-course-section[data-course-group="track2"]').count()==1
        assert p.evaluate('(()=>{const m=metrics(plan()),a=trackAllocation(plan(),m),codes=a.flatMap(r=>r.codes);return codes.length===new Set(codes).size&&a.every(r=>r.codes.reduce((n,k)=>n+catalog[k].cr,0)===r.n&&r.earnedCodes.reduce((n,k)=>n+catalog[k].cr,0)===r.earned)})()')
        assert p.locator('.course-type').count()>8
        assert p.evaluate('(()=>{const m=metrics(plan()),p=plan();return C.filter(c=>c.cr&&p.tracks.some(t=>c.tracks.includes(t))).every(c=>["track1","track2","shared"].includes(courseGroup(c,p,trackOwners(p,m))))})()')
        if key=='returning':assert p.locator('.track-course-section .tag').filter(has_text='결과 미확정').count()>=1
        p.locator('[data-action="trackfilter"][data-value="done"]').click(); assert p.locator('.track-course-section tbody .tag').evaluate_all('(els)=>els.every(e=>e.textContent==="이수 완료")')
        p.locator('[data-action="trackfilter"][data-value="remaining"]').click();assert p.locator('.track-course-section tbody .tag').filter(has_text='이수 완료').count()==0
        p.locator('[data-action="trackscope"][data-value="track2"]').click();assert p.locator('.track-course-section').count()==1;assert p.locator('.track-course-section').get_attribute('data-course-group')=='track2'
        p.locator('[data-action="trackfilter"][data-value="all"]').click();p.locator('[data-action="trackscope"][data-value="all"]').click()
        report(key+' track tables, unique allocation, status and scope filters')
        if key=='computing':snap(p,'v2.2-track-courses')
        nav(p,'road');assert p.locator('.course.ct-major-elective, .course.ct-major-required, .course.ct-general-required').count()>0
        assert p.evaluate('Array.from(document.querySelectorAll(".semester .course")).every(e=>e.closest(".semester-course-group"))')
        if key=='computing':snap(p,'v2.2-road')
        nav(p,'history');assert p.locator('tbody .course-type').count()>0
        if key=='computing':snap(p,'v2.2-history')
        nav(p,'recommend');assert p.locator('#nav [data-action="nav:related"]').count()==0;assert p.locator('#nav [data-action="nav:recommend"]').count()==1
        assert p.locator('.match-label').count()==p.evaluate('rankedRoadmaps().length')
        assert p.evaluate('rankedRoadmaps().every((r,i,a)=>i===0||a[i-1].matchCount>=r.matchCount)')
        if key=='computing':snap(p,'v2.2-recommend')
        p.locator('[data-action="recfilter"][data-value="1"]').click();assert p.locator('.match-label.exact').count()==0;assert p.locator('.match-label.partial').count()==p.evaluate('rankedRoadmaps().filter(x=>x.matchCount===1).length')
        p.locator('[data-action="recfilter"][data-value="all"]').click();nav(p,'related');assert p.evaluate('page')=='recommend';report(key+' grouped road, category cells and merged recommendations')
    boot(p,'computing');nav(p,'track');before=p.evaluate('JSON.stringify(state.history)');button=p.locator('[data-action="trackadd"]').first;code=button.get_attribute('data-code');p.evaluate('(k)=>{window.canPlace=earliest(catalog[k],state.profile.current,plan())!==null}',code);button.click();assert p.evaluate('JSON.stringify(state.history)')==before
    if p.evaluate('window.canPlace'):assert p.evaluate('(k)=>plan().entries.some(e=>e.code===k)',code)
    report('safe plan addition preserves actual history')
    p.set_viewport_size({'width':360,'height':800});nav(p,'track');assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1');snap(p,'v2.2-mobile');nav(p,'recommend');assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1');report('mobile no page overflow')
    assert not errors,errors;report('no uncaught JavaScript errors');b.close()
