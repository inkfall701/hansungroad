# Place v2.31 standalone in old.html at project root before running.
exec(open('tests/check32.py').read().split(' for s in ')[0]+"""
 url=f'http://127.0.0.1:{server.server_port}/'
 p.goto(url+'old.html')
 if p.locator('[data-action=setupskip]').count():p.locator('[data-action=setupskip]').click()
 E("plan().name='이전 계획';save()")
 h=E('JSON.stringify(state.history)')
 p.goto(url+'dist/')
 assert E('plan().name')=='이전 계획' and E('JSON.stringify(state.history)')==h
 print('PASS v2.31 saved plan and history')
 E("localStorage.setItem(storageKey,'{')")
 p.reload();assert E('storageDamage && !persist() && localStorage.getItem(storageKey)')=='{'
 print('PASS malformed JSON protected')
 assert not errors,errors
""")
