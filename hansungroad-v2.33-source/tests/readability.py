exec(open('tests/check32.py').read().split(' for s in ')[0]+"""
 p.goto(f'http://127.0.0.1:{server.server_port}/dist/')
 if p.locator('[data-action=setupskip]').count():p.locator('[data-action=setupskip]').click()
 for w in (1440,768,375):
  p.set_viewport_size(dict(width=w,height=900))
  for k in ['grad','recommend','missing','simcompare','home','road','track']:
   E('k=>navigate(k)',k)
   assert E('document.documentElement.scrollWidth<=innerWidth'),(w,k)
   if k in ['grad','recommend','missing']:
    assert E('parseFloat(getComputedStyle(document.querySelector(".hint32")).paddingLeft)>=13')
    if k=='grad' and w==1440:p.locator('.work-panel').first.screenshot(path='../hansungroad-preview.png',animations='disabled')
    p.locator('[data-dx=pick][data-val=all]').first.click()
    assert E('document.documentElement.scrollWidth<=innerWidth')
  print(w,'PASS')
 assert not errors,errors
""")
