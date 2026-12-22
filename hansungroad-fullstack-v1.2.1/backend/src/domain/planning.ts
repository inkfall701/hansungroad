import { audit } from './audit.js';
import { current, key, nextRegular, ordinal, sameSlot, type Context, type Draft, type Entry, type Slot } from './types.js';

export function simulate(plan: Draft, ctx: Context, change: { track1?: string; track2?: string; leaveTerms?: Slot[] }) {
  const candidate: Draft = structuredClone(plan);
  candidate.track1 = change.track1 ?? plan.track1;
  candidate.track2 = change.track2 ?? plan.track2;
  if (candidate.track1 === candidate.track2) throw new Error('제1·2트랙은 서로 달라야 합니다.');
  candidate.leaveTerms = change.leaveTerms ?? plan.leaveTerms;
  return { kind: 'SIMULATION', candidate, before: audit(plan, ctx), after: audit(candidate, ctx),
    notice: '가정 비교입니다. 실제 학적·성적·원래 계획을 변경하지 않습니다.' };
}

// 완료/진행 이력은 건드리지 않고, 선택한 재수강과 미래 계획의 학기만 다시 배치한다.
export function recover(plan: Draft, ctx: Context, retakeCodes: string[]) {
  const candidate: Draft = structuredClone(plan);
  const now = current(ctx), catalog = new Map(ctx.catalog.map(c => [c.code, c]));
  candidate.track1 = ctx.profile.track1 ?? candidate.track1;
  candidate.track2 = ctx.profile.track2 ?? candidate.track2;
  const leaves = [...candidate.leaveTerms, ...(ctx.actualLeaves ?? [])];
  const fixed = candidate.items.filter(e => ordinal(e) < ordinal(now) || ctx.history.some(h => key(h) === key(e) && ['DONE', 'DOING'].includes(h.status)));
  const moving = candidate.items.filter(e => !fixed.some(f => key(f) === key(e)));
  const unresolved: { code: string; reason: string }[] = [];
  for (const code of new Set(retakeCodes)) {
    if (!ctx.history.some(h => h.code === code && h.status === 'FAILED')) {
      unresolved.push({ code, reason: '본인의 미이수 기록이 없습니다.' }); continue;
    }
    if (!moving.some(e => e.code === code) && !ctx.history.some(h => h.code === code && h.status === 'DONE')) moving.push({ code, ...now });
  }
  candidate.items = [...fixed];
  const changes: { code: string; from: Slot | null; to: Slot; reason: string }[] = [];
  const queue = [...moving].sort((a, b) => ordinal(a) - ordinal(b));
  const finished = new Set(ctx.history.filter(h => h.status === 'DONE' && ordinal(h) <= ordinal(now) && h.grade !== 'F').map(h => h.code));
  for (let pass = 0; queue.length && pass <= moving.length; pass++) {
    for (let i = 0; i < queue.length;) {
      const e = queue[i], c = catalog.get(e.code);
      if (!c) { unresolved.push({ code: e.code, reason: '교과목 자료 없음' }); queue.splice(i, 1); continue; }
      if (c.prerequisites.some(code => !finished.has(code) && !candidate.items.some(p => p.code === code))) { i++; continue; }
      let slot: Slot = ordinal(e) >= ordinal(now) ? { year: e.year, term: e.term } : { ...now };
      let placed = false;
      for (let n = 0; n < 16; n++) {
        const isFailed = ctx.history.some(h => key(h) === key({ ...slot, code: e.code }) && ['FAILED', 'CANCELLED', 'UNKNOWN'].includes(h.status));
        const load = candidate.items.filter(x => sameSlot(x, slot)).reduce((v, x) => v + (catalog.get(x.code)?.credits ?? 0), 0);
        const seasonal = slot.term === 'SUMMER' || slot.term === 'WINTER';
        const limit = seasonal ? ctx.basis?.rules.seasonalLimit : ctx.basis?.rules.regularLimit;
        const prereqOk = c.prerequisites.every(code => ctx.history.some(h => h.code === code && h.status === 'DONE' && h.grade !== 'F' && ordinal(h) < ordinal(slot)) || candidate.items.some(p => p.code === code && ordinal(p) < ordinal(slot)));
        if (!isFailed && !leaves.some(l => sameSlot(l, slot)) && (!c.offeredTerms.length || c.offeredTerms.includes(slot.term)) && (limit == null || load + c.credits <= limit) && prereqOk) {
          candidate.items.push({ code: e.code, ...slot });
          if (!plan.items.some(x => key(x) === key({ ...slot, code: e.code }))) changes.push({ code: e.code, from: plan.items.find(x => x.code === e.code && ordinal(x) >= ordinal(now)) ?? null, to: slot, reason: '재수강·휴학·선수과목·학기부담을 고려한 후보 배치' });
          placed = true; break;
        }
        slot = nextRegular(slot);
      }
      if (!placed) unresolved.push({ code: e.code, reason: '탐색 범위 내 배치 불가. 추가 자료 또는 직접 수정 필요.' });
      queue.splice(i, 1);
    }
  }
  unresolved.push(...queue.map(e => ({ code: e.code, reason: '선수과목 자료 부족 또는 순환 관계' })));
  return { kind: 'RECOVERY', candidate, changes, unresolved, after: audit(candidate, ctx),
    canApply: unresolved.length === 0,
    notice: '휴리스틱 수정 초안입니다. 최적 졸업 시점을 보장하지 않으며 미검증 규칙은 학교 확인이 필요합니다.' };
}
