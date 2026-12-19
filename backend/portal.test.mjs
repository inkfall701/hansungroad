import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkPlan, createPortal } from './portal.mjs';

test('검사 API는 성적, 개인정보, 잘못된 학기를 거절하고 중복 과목을 제외한다', () => {
  const e = { year: 2027, term: 'SPRING', code: 'GEN0926' };
  const input = { dataset: 'computing', items:[e,e] };
  assert.equal(checkPlan(input).semesters[0].credits, 3);
  assert.equal(checkPlan(input).semesters[0].duplicates, 1);
  assert.equal(checkPlan({ ...input, history:[] }), null);
  assert.equal(checkPlan({ ...input, items:[{...e, grade:'N/A'}] }), null);
  assert.equal(checkPlan({ ...input, items:[{...e, term:'INVALID'}] }), null);
});

test('웹 화면, 정적 파일과 API는 같은 주소로 동작한다', async t => {
  // No real database is required for these routes.
  process.env.DATABASE_URL = 'postgresql://localhost:5432/hsu_draft_test';
  const app = await createPortal();
  await app.listen(0, '127.0.0.1');
  t.after(() => app.close());
  const get = async (path, options) => fetch((await app.getUrl()) + path, options);
  const home = await get('/preview');
  const entry = await get('/');
  assert.match(entry.headers.get('cache-control'),/no-store/);
  const start = await entry.text();
  assert.match(start,/id="signin"/);
  assert.match(start,/href="\/preview">로그인 없이 화면 둘러보기/);
  assert.doesNotMatch(start,/portal-ui\.js|한성로드 시작하기/);
  const login = await (await get('/login')).text();
  assert.equal(start,login);
  assert.match(login,/가상 계정/);
  assert.doesNotMatch(login,/readonly|디자인 시안/);
  assert.equal(home.status, 200);
  const html = await home.text();
  assert.match(start,/<title>HSU HEXA<\/title>/);
  assert.match(html,/<title>HSU HEXA<\/title>/);
  assert.doesNotMatch(html,/한성로드/);
  assert.match(html,/portal-ui\.js/);
  const workspace = await (await get('/src/workspace.js')).text();
  assert.doesNotMatch(workspace,/openSetup\(\)/);
  assert.match(workspace,/migrateStability\(\);render\(\);/);
  const core = await (await get('/src/core.js')).text();
  assert.doesNotMatch(core,/한성로드 시작하기/);
  assert.match(core,/state.setupDone=true;delete state.drafts.setup/);
  const list = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]);
  list.push('/frontend/api-client.js','/frontend/ui-adapter.js');
  for (const path of list) {
    const res = await get('/' + path.replace(/^\//,''));
    assert.equal(res.status, 200, path);
    assert.match(res.headers.get('content-type'), path.endsWith('.js') ? /javascript/ : /css/);
    await res.arrayBuffer();
  }
  assert.equal((await (await get('/api/v1/health')).json()).status,'ok');
  assert.equal((await get('/api/v1/me')).status,401);
  assert.equal((await get('/package.json')).status,404);
  const headers = {'Content-Type':'application/json'};
  const post = body=>get('/api/v1/public/plan-check',{method:'POST',headers,body:JSON.stringify(body)});
  assert.equal((await post({dataset:'computing',items:[],history:[]})).status,400);
  for (const dataset of ['computing','mechanical','returning']) {
    const resp=await post({dataset,items:[{code:'GEN0926',term:'SPRING',year:2027}]});
    assert.equal(resp.status,200);
    assert.equal((await resp.json()).semesters[0].year,2027);
  }
});
