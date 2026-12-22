import 'reflect-metadata';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

test('전용 PostgreSQL에서 HTTP API 통합 검증', { skip: !process.env.HSU_TEST_DATABASE_URL }, async t => {
  const url = new URL(process.env.HSU_TEST_DATABASE_URL);
  if (!['localhost', '127.0.0.1'].includes(url.hostname) || url.pathname !== '/hsu_draft_test') throw new Error('localhost의 hsu_draft_test 전용 DB만 사용할 수 있습니다.');
  process.env.DATABASE_URL = url.toString();
  process.env.ALLOW_REGISTRATION = 'true';
  process.env.EXPOSE_DOCS = 'true';
  const { createApp } = await import('../dist/app.js');
  const app = await createApp();
  await app.listen(0, '127.0.0.1');
  t.after(() => app.close());
  const base = `${await app.getUrl()}/api/v1`;
  const api = async (path, token, method = 'GET', body) => {
    const res = await fetch(base + path, { method, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
    return { status: res.status, body: await res.json() };
  };
  const password = 'local-test-only-password';
  const suffix = randomBytes(6).toString('hex');
  const emails = [`a-${suffix}@example.test`, `b-${suffix}@example.test`];
  let a, b, catalog, code, p;
  const profile = { displayName: '가상 시연 학생', entryYear: 2025, currentYear: 2026, currentTerm: 'FALL', studyTerm: 4, track1: '개발', track2: '경영', goal: '백엔드 개발자', expectedRevision: 1 };

  await t.test('DB 준비 상태와 OpenAPI 문서', async () => {
    assert.equal((await api('/health/ready')).status, 200);
    const docs = await fetch(`${await app.getUrl()}/docs-json`); assert.equal(docs.status, 200);
    const doc = await docs.json(); assert.ok(doc.paths['/api/v1/plans/{id}/simulate']);
  });
  await t.test('인증되지 않은 학생 정보 접근 차단', async () => { assert.equal((await api('/me')).status, 401); });
  await t.test('두 계정 가입·로그인과 중복 가입 방지', async () => {
    for (const email of emails) assert.equal((await api('/auth/register', null, 'POST', { email, password })).status, 201);
    assert.equal((await api('/auth/register', null, 'POST', { email: emails[0], password })).status, 409);
    a = (await api('/auth/login', null, 'POST', { email: emails[0], password })).body.accessToken;
    b = (await api('/auth/login', null, 'POST', { email: emails[1], password })).body.accessToken;
    assert.ok(a && b && a !== b);
    assert.equal((await api('/auth/login', null, 'POST', { email: emails[0], password: 'wrong-but-long-password' })).status, 401);
  });
  await t.test('학생 정보와 변경 번호, 유효하지 않은 입력 검사', async () => {
    assert.equal((await api('/me/profile', a, 'PATCH', { ...profile, track2: '개발' })).status, 400);
    assert.equal((await api('/me/profile', a, 'PATCH', profile)).status, 200);
    assert.equal((await api('/me/profile', b, 'PATCH', profile)).status, 200);
    assert.equal((await api('/me/profile', a, 'PATCH', profile)).status, 409);
    assert.equal((await api('/me/profile', a, 'PATCH', { ...profile, expectedRevision: 2, userId: 'inject' })).status, 400);
  });
  await t.test('시연 과목과 규칙을 공식 자료로 표시하지 않는다', async () => {
    catalog = (await api('/catalog', a)).body;
    code = catalog.find(c => c.kind === 'COURSE' && c.credits === 3 && !c.prerequisites.length).code;
    assert.ok(catalog.length > 0 && catalog.every(c => !c.verified));
    assert.equal((await api('/requirements', a)).body.verified, false);
  });
  await t.test('계획 생성·저장·조회 및 중복 항목 거절', async () => {
    const body = { name: '통합검증 계획', track1: '개발', track2: '경영', goal: '백엔드', isPublic: false, items: [{ code, year: 2026, term: 'FALL' }], leaveTerms: [], futureGoals: ['졸업 후 개발자로 일하기'] };
    assert.equal((await api('/plans', a, 'POST', { ...body, items: [...body.items, ...body.items] })).status, 400);
    const res = await api('/plans', a, 'POST', body); assert.equal(res.status, 201); p = res.body;
    assert.equal((await api(`/plans/${p.id}`, a)).body.items[0].code, code);
  });
  await t.test('다른 계정의 계획·수정 이력 접근 차단', async () => {
    assert.equal((await api(`/plans/${p.id}`, b)).status, 404);
    assert.equal((await api(`/plans/${p.id}/versions`, b)).status, 404);
    assert.equal((await api(`/plans/${p.id}/simulate`, b, 'POST', {})).status, 404);
  });
  await t.test('시뮬레이션 조회는 원본 계획과 실제 이력을 보존한다', async () => {
    const before = (await api(`/plans/${p.id}`, a)).body;
    const res = await api(`/plans/${p.id}/simulate`, a, 'POST', { track2: '데이터' });
    assert.equal(res.status, 201); assert.equal(res.body.result.candidate.track2, '데이터');
    assert.deepEqual((await api(`/plans/${p.id}`, a)).body, before);
    assert.deepEqual((await api('/me/history', a)).body, []);
  });
  await t.test('실제 F 기록과 취득/예상 학점 분리', async () => {
    const res = await api('/me/history', a, 'POST', { code, year: 2026, term: 'FALL', status: 'FAILED', grade: 'F', recognitionVerified: false, note: '가상 기록', expectedRevision: 2 });
    assert.equal(res.status, 201);
    const evaluated = (await api(`/plans/${p.id}/audit`, a, 'POST')).body;
    assert.equal(evaluated.earnedCredits, 0); assert.equal(evaluated.status, 'NEEDS_VERIFICATION');
    assert.equal((await api('/me/history', a, 'POST', { code, year: 2027, term: 'SPRING', status: 'DONE', grade: 'A', recognitionVerified: false, note: '', expectedRevision: 3 })).status, 400);
  });
  await t.test('수정안 적용·중복 적용 거절·실제 성적 보존', async () => {
    const proposal = (await api(`/plans/${p.id}/recovery`, a, 'POST', { retakeCodes: [code] })).body;
    assert.equal(proposal.result.canApply, true);
    const res = await api(`/plans/${p.id}/recovery/${proposal.id}/apply`, a, 'POST', { expectedVersion: p.version });
    assert.equal(res.status, 201); p = res.body;
    assert.ok(p.items.some(e => e.code === code && e.year >= 2027));
    assert.equal((await api(`/plans/${p.id}/recovery/${proposal.id}/apply`, a, 'POST', { expectedVersion: p.version })).status, 409);
    assert.equal((await api('/me/history', a)).body[0].status, 'FAILED');
  });
  await t.test('성적이 바뀐 뒤 예전 수정안 적용 거절', async () => {
    const proposal = (await api(`/plans/${p.id}/recovery`, a, 'POST', { retakeCodes: [code] })).body;
    const res = await api('/me/history', a, 'POST', { code, year: 2026, term: 'FALL', status: 'FAILED', grade: 'F', recognitionVerified: false, note: '자료 정정', expectedRevision: 3 });
    assert.equal(res.status, 201);
    assert.equal((await api(`/plans/${p.id}/recovery/${proposal.id}/apply`, a, 'POST', { expectedVersion: p.version })).status, 409);
  });
  const payload = value => ({ name: value.name, track1: value.track1, track2: value.track2, goal: value.goal, isPublic: value.isPublic, items: value.items.map(({ code, year, term }) => ({ code, year, term })), leaveTerms: value.leaveTerms, futureGoals: value.futureGoals, expectedVersion: value.version });
  await t.test('실제 휴학과 트랙변경 후 수정안을 새 조건으로 계산한다', async () => {
    assert.equal((await api('/me/terms', a, 'POST', { year: 2027, term: 'SPRING', status: 'LEAVE', note: '가상 학적', expectedRevision: 4 })).status, 201);
    assert.equal((await api('/me/profile', a, 'PATCH', { ...profile, track2: '데이터', expectedRevision: 5 })).status, 200);
    const proposal = (await api(`/plans/${p.id}/recovery`, a, 'POST', { retakeCodes: [code] })).body;
    assert.equal(proposal.result.candidate.track2, '데이터');
    assert.ok(proposal.result.candidate.items.every(e => e.year !== 2027 || e.term !== 'SPRING'));
  });
  await t.test('동일 버전의 동시 저장은 하나만 성공한다', async () => {
    const results = await Promise.all([api(`/plans/${p.id}`, a, 'PATCH', payload(p)), api(`/plans/${p.id}`, a, 'PATCH', payload(p))]);
    assert.deepEqual(results.map(x => x.status).sort(), [200, 409]); p = (await api(`/plans/${p.id}`, a)).body;
  });
  await t.test('공개 계획 복사 시 성적과 개인 정보를 복사하지 않는다', async () => {
    p = (await api(`/plans/${p.id}`, a, 'PATCH', { ...payload(p), isPublic: true })).body;
    const published = (await api(`/public/plans/${p.id}`)).body;
    assert.equal(published.userId, undefined); assert.equal(published.email, undefined); assert.equal(published.history, undefined);
    const copied = await api(`/plans/${p.id}/copy`, b, 'POST'); assert.equal(copied.status, 201); assert.equal(copied.body.plan.isPublic, false);
    assert.deepEqual((await api('/me/history', b)).body, []);
  });
  await t.test('이전 버전 복원은 새 버전으로 저장하고 공개를 해제한다', async () => {
    const res = await api(`/plans/${p.id}/versions/1/restore`, a, 'POST', { expectedVersion: p.version });
    assert.equal(res.status, 201); assert.ok(res.body.version > p.version); assert.equal(res.body.isPublic, false);
    assert.equal((await api(`/public/plans/${p.id}`)).status, 404);
  });
  await t.test('로그아웃된 세션은 재사용할 수 없다', async () => {
    assert.equal((await api('/auth/logout', a, 'POST')).status, 201); assert.equal((await api('/me', a)).status, 401);
  });
});
