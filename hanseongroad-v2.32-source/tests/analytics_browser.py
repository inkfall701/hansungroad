"""Chromium visual/functional checks against dist/index.html; mock localStorage."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
import json, os
root=Path(__file__).resolve().parents[1]
shots=Path(os.environ.get('HSU_SCREENSHOTS',root/'test-output')); shots.mkdir(parents=True,exist_ok=True)
html=(root/'dist/index.html').read_text()
def boot(p,key,store=None):
    p.goto('about:blank')
    payload=html.replace("new URLSearchParams(location.search).get('demo')",json.dumps(key))
    bootstrap='<script>window.__store='+json.dumps(store or {},ensure_ascii=False)+';Object.defineProperty(window,"localStorage",{value:{getItem:k=>window.__store[k]??null,setItem:(k,v)=>{window.__store[k]=String(v)}}});</script>'
    p.set_content(payload.replace('<body>','<body>'+bootstrap,1));p.wait_for_selector('.hex-tile',timeout=5000)
    if p.locator('[data-action="setupskip"]').count():p.locator('[data-action="setupskip"]').click()
def nav(p,route):p.locator(f'#nav [data-action="nav:{route}"]').click();p.wait_for_selector('#main h1')
def shot(p,name,full=False):p.screenshot(path=str(shots/f'hanseongroad-v2.3-{name}.png'),animations='disabled',full_page=full)
def report(name):print('PASS',name,flush=True)
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or which('chromium') or which('chromium-browser'),args=['--no-sandbox'])
    p=b.new_page(viewport={'width':1440,'height':960});p.set_default_timeout(5000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    for key,expected in [('computing',56),('mechanical',52),('returning',0)]:
        boot(p,key)
        assert p.locator('.hex-tile').count()==6
        assert p.evaluate('metrics(plan()).earned')==expected
        assert p.evaluate('(()=>{const m=metrics(plan()),rows=semesterModel(plan(),m);return ["earned","ongoing","future"].every(k=>rows.reduce((n,r)=>n+r[k],0)===m[k])&&rows.every(r=>r.held===r.pending+r.conflict)})()')
        assert p.evaluate('requirementModel().rows.filter(r=>r.track).every(r=>r.actualRatio===null||r.actualRatio===Math.min(hexaPct(r.earned,r.target),hexaPct(r.doneRequired,r.required.length)))')
        if key=='returning':
            assert p.locator('.hex-tile.unknown').count()==6
            assert p.locator('.hex-tile.unknown .hex-fill').first.evaluate('(el)=>getComputedStyle(el).visibility')=='hidden'
            assert p.evaluate('semesterModel().reduce((n,r)=>n+r.pending,0)')==54
            assert p.locator('.chart-gap').filter(has_text='자료 없음').count()==1
            shot(p,'returning',True)
        if key=='mechanical':
            assert p.evaluate('metrics(plan()).ongoing')==18
            shot(p,'mechanical',True)
        report(f'{key}: six gauges, audit totals, track composite rule, held split')
        if key=='computing':
            shot(p,'home');shot(p,'dashboard-full',True)
            for mid,route in [('total','grad'),('track1','track'),('track2','track'),('general','grad'),('points','grad'),('execution','road')]:
                p.locator(f'.hex-tile[data-metric="{mid}"]').click();assert p.evaluate('page')==route
                if mid!='execution':assert p.evaluate('document.activeElement.id')=='requirement-'+mid
                if mid=='total':shot(p,'graduation',True)
                if mid=='track1':shot(p,'tracks',True)
                nav(p,'home')
            report('six metric links and targeted keyboard focus')
            before=p.locator('.chart-row').count();p.evaluate('window.__hex=document.querySelector(".hex-tile")');p.locator('#chartScope').select_option('past');assert p.locator('.chart-row').count()<before
            assert p.evaluate('window.__hex===document.querySelector(".hex-tile")');p.locator('.chart-row').first.hover();assert p.locator('.chart-row').first.locator('.chart-tooltip').evaluate('(x)=>getComputedStyle(x).visibility')=='visible';p.locator('details.chart-data summary').click();assert p.locator('details.chart-data[open] table').count()==1
            p.locator('#chartScope').select_option('next');assert p.evaluate('Array.from(document.querySelectorAll(".chart-row")).every(x=>Number(x.dataset.term)>=state.profile.current)');p.locator('#chartScope').select_option('all');report('term filters, tooltip, numeric table; gauges preserved')
            p.locator('.action-row').filter(has_text='부족한 졸업요건').click();assert p.evaluate('page')=='grad';nav(p,'home');p.locator('details').filter(has_text='미반영 학업 변경사항 · 없음').locator('summary').first.click() if p.locator('details').filter(has_text='미반영 학업 변경사항 · 없음').count() else None;p.locator('.action-row').filter(has_text='미반영 학업 변경사항').click();assert p.evaluate('page')=='recover';report('action links')
            nav(p,'simleave');before=p.evaluate('JSON.stringify(state.history)');p.locator('[data-action="runsim"]').click();assert p.evaluate('Boolean(simResult)');assert p.evaluate('JSON.stringify(state.history)')==before;assert p.evaluate('plan().leave.length')==0;p.locator('[data-action="savesim"]').click();nav(p,'home');assert '가정 비교안' in p.locator('.analysis-notice').inner_text();assert p.evaluate('metrics(plan()).earned')==56;assert p.locator('.chart-gap').filter(has_text='수강 중단').count()>=1;report('simulation isolation and leave visualization');shot(p,'simulation-home',True)
            p.evaluate("state.active='main';save();navigate('settings')");before=p.evaluate('state.plans.length');p.locator('#ptrack2').select_option('데이터');p.locator('#profileform').evaluate('(f)=>f.requestSubmit()');assert p.evaluate('state.profile.track2')=='데이터';assert p.evaluate('state.plans.length')==before+1;nav(p,'home');assert '데이터' in p.locator('[data-metric="track2"]').inner_text();report('profile track change recalculates and preserves previous plan')
            nav(p,'settings');p.locator('#pentry').fill('2024');p.locator('#profileform').evaluate('(f)=>f.requestSubmit()');assert p.evaluate('state.profile.entry')==2024;nav(p,'home');assert p.locator('.hex-tile.unknown').count()>=5;assert p.evaluate('requirementModel().rows.every(r=>r.target===null&&r.actualRatio===null&&r.projectedRatio===null)');assert '자료가 없습니다' in p.locator('.analysis-notice').inner_text();nav(p,'grad');assert p.locator('.req-meter').filter(has_text='판정 보류').count()==5;report('unsupported admission year: no invented target or percentage')
        if key=='returning':
            nav(p,'confirm');p.locator('[data-past-code="V020002"]').select_option('done');p.locator('[data-action="savepast"]').click();nav(p,'home');assert p.evaluate('metrics(plan()).earned')==3;assert p.locator('[data-metric="total"] .hex-count').inner_text().startswith('확인 3');assert p.locator('[data-metric="total"].unknown').count()==1;report('result updates credits without fabricating ratio')
            nav(p,'confirm');p.locator('[data-past-code="REQ0021"]').select_option('done');p.locator('[data-past-code="GEN0925"]').select_option('done');p.locator('[data-action="savepast"]').click();assert p.evaluate('metrics(plan()).earned')==6;assert p.evaluate('audit(plan()).held.get("REQ0021").recognition') is True;assert p.evaluate('state.history.filter(h=>["REQ0021","GEN0925"].includes(h.code)&&h.status==="done").length')==2;report('potential retake equivalence withheld, original records preserved')
            p.evaluate("plan().entries=plan().entries.filter(e=>e.code!=='REQ0018');save();navigate('confirm')");assert p.locator('[data-past-code="REQ0018"]').count()==1;report('source transcript not erased by plan editing')
            before=p.evaluate('JSON.stringify(state.history)');nav(p,'leave');p.locator('#actualleave + .numeric-term [data-n=year]').fill('2023');p.locator('#actualleave + .numeric-term [data-n=semester]').fill('2');p.locator('[data-action="actualleave"]').click();nav(p,'home');assert p.evaluate('actualBlocked(4)');assert p.evaluate('unresolvedGap().length')==4;assert p.evaluate('JSON.stringify(state.history)')==before;report('actual leave updates calendar gap, preserves history')
            nav(p,'leave');p.locator('[data-action="cancelleave"]').first.click();p.locator('[data-action="confirmcancelleave"]').click();assert p.evaluate('unresolvedGap().length')==5;report('leave cancellation restores unresolved gap')
    fixture=json.loads((root/'tests/fixtures/v20-saved-computing.json').read_text());boot(p,'computing',fixture);assert p.evaluate('state.plans.length')==2;assert p.evaluate('metrics(plan()).earned')==56;assert p.evaluate('state.drafts.goal')=='v2.0 시연용 작성 중 목표';assert p.evaluate('simResult===null');report('v2.0 saved-plan and draft migration, stale preview invalidation')
    boot(p,'computing');p.set_viewport_size({'width':1280,'height':900});assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1');report('1280px desktop layout')
    p.set_viewport_size({'width':360,'height':800});assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1');shot(p,'mobile');p.locator('[data-metric="track1"]').click();assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1');assert p.locator('.track23-panel').count()==2;assert p.locator('.track23-grid').evaluate('(el)=>getComputedStyle(el).gridTemplateColumns.split(" ").length===1');p.locator('#menubtn').click();p.locator('[data-action="nav:home"]').click();p.emulate_media(reduced_motion='reduce');assert p.locator('.hex-fill').first.evaluate('(x)=>getComputedStyle(x).animationName')=='none';report('360px layout, local table scroll, mobile nav, reduced motion')
    assert not errors,errors;report('no uncaught JavaScript page errors');b.close()
