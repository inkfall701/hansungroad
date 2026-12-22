import { test } from 'node:test';
import assert from 'node:assert/strict';
import { audit } from '../dist/domain/audit.js';
import { recover, simulate } from '../dist/domain/planning.js';
import { slotFromLegacy } from '../frontend/ui-adapter.js';
import { passwordHash, passwordMatches } from '../dist/auth.js';

const course = (code, extra = {}) => ({ code, name: code, kind: 'COURSE', credits: 3, points: 0, baseCategory: '전선', tracks: ['개발'], prerequisites: [], offeredTerms: [], equivalenceGroup: null, verified: false, demo: true, ...extra });
const fixture = () => ({ profile: { entryYear: 2025, currentYear: 2026, currentTerm: 'FALL', studyTerm: 4 },
  catalog: [course('A'), course('B', { prerequisites: ['A'] }), course('C'), course('P', { kind: 'PROGRAM', credits: 0, points: 100, baseCategory: '비교과', tracks: [] })], history: [],
  basis: { id: 'DEMO', version: 1, verified: false, sources: [], rules: { minTotalCredits: 9, minGeneralCredits: 0, minPoints: 100, regularLimit: 6, seasonalLimit: null, tracks: { 개발: { minCredits: 6, required: ['A'] }, 경영: { minCredits: 0, required: [] } } } } });
const plan = () => ({ name: '초안', track1: '개발', track2: '경영', goal: '백엔드', leaveTerms: [], futureGoals: [], items: [] });
const record = (code, year, term, status, extra = {}) => ({ code, year, term, status, recognitionVerified: false, ...extra });

test('F는 취득학점에서 제외하고 다음 학기 재수강을 예상학점으로 분리한다', () => {
  const ctx = fixture(); ctx.history = [record('A', 2026, 'SPRING', 'FAILED', { grade: 'F' })];
  const p = plan(); p.items = [{ code: 'A', year: 2026, term: 'FALL' }];
  const r = audit(p, ctx); assert.equal(r.earnedCredits, 0); assert.equal(r.expectedCredits, 3); assert.equal(r.status, 'NEEDS_VERIFICATION');
});
test('반복 완료 기록과 공식 동일과목 그룹을 중복 계산하지 않는다', () => {
  const ctx = fixture(); ctx.catalog[0].equivalenceGroup = 'EQ'; ctx.catalog[2].equivalenceGroup = 'EQ';
  ctx.history = [record('A', 2025, 'SPRING', 'DONE'), record('A', 2025, 'FALL', 'DONE'), record('C', 2026, 'SPRING', 'DONE')];
  assert.equal(audit(plan(), ctx).earnedCredits, 3);
});
test('입학년도 규정이나 지원 트랙이 없으면 목표값을 만들지 않는다', () => {
  const ctx = fixture(); ctx.basis = null;
  assert.equal(audit(plan(), ctx).targets, null);
  ctx.basis = fixture().basis; const p = plan(); p.track2 = '미지원';
  assert.equal(audit(p, ctx).targets, null);
});
test('선수과목을 같은 학기에 배치하면 후수과목을 보류한다', () => {
  const p = plan(); p.items = ['A', 'B'].map(code => ({ code, year: 2026, term: 'FALL' }));
  const r = audit(p, fixture()); assert.equal(r.expectedCredits, 3); assert.ok(r.issues.some(x => x.type === 'PREREQUISITE'));
});
test('미인정 비교과 완료를 확정 포인트에 넣지 않는다', () => {
  const ctx = fixture(); ctx.history = [record('P', 2026, 'SPRING', 'DONE')];
  assert.equal(audit(plan(), ctx).earnedPoints, 0); ctx.history[0].recognitionVerified = true;
  assert.equal(audit(plan(), ctx).earnedPoints, 100);
});
test('시뮬레이션은 실제 이력과 원래 계획을 변경하지 않는다', () => {
  const p = plan(), ctx = fixture(), before = JSON.stringify([p, ctx]);
  const r = simulate(p, ctx, { track2: '데이터', leaveTerms: [{ year: 2027, term: 'SPRING' }] });
  assert.equal(JSON.stringify([p, ctx]), before); assert.equal(r.candidate.track2, '데이터');
});
test('실제 미이수 후 수정안은 완료 이력을 유지하고 재수강을 다음 유효 학기로 옮긴다', () => {
  const ctx = fixture(); ctx.history = [record('A', 2026, 'FALL', 'FAILED'), record('C', 2025, 'SPRING', 'DONE')];
  const history = JSON.stringify(ctx.history), p = plan(); p.items = [{ code: 'C', year: 2025, term: 'SPRING' }, { code: 'B', year: 2027, term: 'SPRING' }];
  const r = recover(p, ctx, ['A']);
  assert.equal(r.canApply, true); assert.equal(JSON.stringify(ctx.history), history);
  assert.ok(r.candidate.items.some(x => x.code === 'C' && x.year === 2025));
  const a = r.candidate.items.find(x => x.code === 'A'), b = r.candidate.items.find(x => x.code === 'B');
  assert.ok(a.year < b.year || a.year === b.year && a.term === 'SPRING' && b.term === 'FALL');
});
test('휴학 가정 기간에 과목을 배치하지 않는다', () => {
  const p = plan(); p.leaveTerms = [{ year: 2026, term: 'FALL' }]; p.items = [{ code: 'A', year: 2026, term: 'FALL' }];
  const r = recover(p, fixture(), []); assert.equal(r.candidate.items[0].year, 2027);
});
test('실제 연도와 이수학기를 구분하여 계절학기 슬롯을 변환한다', () => {
  assert.deepEqual(slotFromLegacy(9.5, 2022), { year: 2026, term: 'SUMMER' });
  assert.deepEqual(slotFromLegacy(10.5, 2022), { year: 2026, term: 'WINTER' });
});
test('비밀번호는 다른 salt로 저장하고 잘못된 비밀번호는 거절한다', async () => {
  const a = await passwordHash('a-long-test-password'), b = await passwordHash('a-long-test-password');
  assert.notEqual(a, b); assert.ok(await passwordMatches('a-long-test-password', a)); assert.equal(await passwordMatches('wrong', a), false);
});
test('실제 휴학과 실제 트랙변경을 재설계에 반영한다', () => {
  const ctx = fixture(); ctx.profile.track2 = '데이터'; ctx.actualLeaves = [{ year: 2026, term: 'FALL' }];
  const p = plan(); p.items = [{ code: 'A', year: 2026, term: 'FALL' }];
  const r = recover(p, ctx, []);
  assert.equal(r.candidate.track2, '데이터'); assert.equal(r.candidate.items[0].year, 2027);
});
test('현재 학기에 완료한 선수과목의 후수과목은 다음 학기로 배치한다', () => {
  const ctx = fixture(); ctx.history = [record('A', 2026, 'FALL', 'DONE')];
  const p = plan(); p.items = [{ code: 'B', year: 2026, term: 'FALL' }];
  const r = recover(p, ctx, []); assert.equal(r.candidate.items[0].year, 2027);
});
test('현재 학기의 취득학점도 학기부담 검사에 포함한다', () => {
  const ctx = fixture(); ctx.catalog[1].prerequisites = []; ctx.history = [record('C', 2026, 'FALL', 'DONE')];
  const p = plan(); p.items = ['A', 'B'].map(code => ({ code, year: 2026, term: 'FALL' }));
  const r = audit(p, ctx); assert.equal(r.expectedCredits, 6); assert.ok(r.issues.some(x => x.type === 'CREDIT_LIMIT'));
});
