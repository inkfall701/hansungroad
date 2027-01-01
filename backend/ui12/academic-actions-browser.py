"""Run against a local portal. Use anonymous data and intercept every account call."""
import json,re,os
from playwright.sync_api import sync_playwright

url='http://127.0.0.1:4051'
with sync_playwright() as w:
 browser=w.chromium.launch(executable_path=os.getenv('CHROME') or None,args=['--no-sandbox','--disable-gpu'])
 p=browser.new_page(viewport={'width':1440,'height':950})
 p.set_default_timeout(4500)
 errors=[]
 p.on('pageerror',lambda e:errors.append(e.stack))
 p.on('pageerror',lambda e:print(e.stack[:450]))
 response=p.request.get(url+'/demo')
 html=response.text()
 raw=re.search(r'id="campusData">([^<]+)<',html)[1]
 seed=json.loads(raw)
 seed.update(trial=False,rev=1,account='fixture')
 saved=[]
 def account(route):
  payload=route.request.post_data_json
  if route.request.url.endswith('/save'):
   saved.append(payload['body'])
   route.fulfill(json={'rev':len(saved)+1})
  elif route.request.url.endswith('/analysis'):
   route.fulfill(json={'advice':{'job':payload['goal'],'tracks':['웹공학'],'courses':[{'code':candidate}]*2+[{'code':taken}],'activity':[],'certificate':'테스트','project':'프로젝트'}})
  else:route.abort()
 def fixture(route):
  if saved:seed.update(body=saved[-1],rev=len(saved)+1)
  route.fulfill(content_type='text/html',body=html.replace(raw,json.dumps(seed).replace('<',r'\u003c')).replace('/home/demo.js','/campus-ui.js'))
 p.route('**/session/**',account)
 p.route(url+'/fixture',fixture)
 p.goto(url+'/fixture',wait_until='domcontentloaded')
 p.wait_for_selector('#sidebar [data-sign-out]')
 assert not p.locator('#hx-tools,.hx-pop').count()
 assert p.locator('#nav .group-title').all_inner_texts()==['학업·로드맵','졸업 관리','시뮬레이션']
 assert p.locator('#nav .nav-child').count()==15
 p.click('#sidebar .hx-theme-toggle')
 assert p.locator('html').get_attribute('data-hx-theme')=='dark'
 p.click('#sidebar .hx-theme-toggle')
 def nav(id):
  p.evaluate('x=>navigate(x)',id)
  assert p.locator('#nav .active').get_attribute('data-action')=='nav:'+id,id
 for id in ['builder','road','recommend','saved','timetable','activity','outside','grad','track','missing','goal','portfolio','export','simtrack','simleave','home']:nav(id)
 before=p.evaluate('requirementModel().m.earned')
 axes=p.evaluate('campusIndicators(requirementModel()).map(r=>r.earned)')
 nav('track')
 p.get_by_role('button',name='과목·활동 추가',exact=True).click()
 p.locator('.hr-dialog input[type=search]').fill('데이터')
 assert p.locator('.hr-dialog .hr-row').count()
 p.locator('.hr-head button').click()
 edit=p.locator('.hx-edit-grade').filter(has_text='A').first
 taken=edit.evaluate("e=>e.parentNode.querySelector('[data-course55]').dataset.course55")
 candidate=p.evaluate("campusStore.data.items.find(c=>c.credits===3&&!state.history.some(h=>h.code===c.code)&&!plan().entries.some(h=>h.code===c.code)).code")
 edit.click()
 p.locator('.hr-dialog select').nth(1).select_option('F')
 p.get_by_role('button',name='내 계정에 저장').click()
 p.wait_for_selector('.hr-dialog',state='hidden')
 assert saved and any(h['code']==taken and h['grade']=='F' for h in saved[-1]['history'])
 after=p.evaluate('requirementModel().m.earned')
 print('credits',before,after)
 assert after<before
 nav('home')
 assert str(after) in p.locator('.camp-total').inner_text()
 new_axes=p.evaluate('campusIndicators(requirementModel()).map(r=>r.earned)')
 assert axes!=new_axes,(axes,new_axes)
 print('HEXA',axes,new_axes)
 nav('grad')
 assert str(after) in p.locator('.camp-meter').first.inner_text()
 assert p.locator('.hx-audit').count()==1
 p.get_by_role('button',name='학사 기준 보기').click()
 p.wait_for_selector('dialog[open]')
 p.keyboard.press('Escape')
 p.reload(wait_until='domcontentloaded')
 p.wait_for_selector('#sidebar [data-sign-out]')
 assert p.evaluate('requirementModel().m.earned')==after
 nav('recommend')
 taken=p.evaluate("state.history.find(h=>h.status==='done').code")
 p.locator('.hx-advice input').fill('데이터 분석')
 p.locator('.hx-advice form button').click()
 p.wait_for_selector('.hx-advice .hr-row')
 assert p.locator('.hx-advice .hr-row').count()==1
 for width in [1440,768,375]:
  p.set_viewport_size({'width':width,'height':850})
  for id in ['grad','track','recommend']:
   nav(id)
   assert p.evaluate('document.documentElement.scrollWidth')<=width,(width,id)
 prior=len(saved)
 p.goto(url+'/demo',wait_until='domcontentloaded')
 p.click('#menubtn')
 p.wait_for_selector('#nav .nav-home')
 p.click('#nav [data-action="nav:recommend"]')
 p.locator('.hx-advice input').fill('백엔드 개발')
 p.locator('.hx-advice form button').click()
 p.wait_for_selector('.hx-advice h3')
 assert prior==len(saved) and not errors,errors
 print('PASS academic actions, sidebar, isolated save/reload, recommendations and viewports')
 browser.close()
