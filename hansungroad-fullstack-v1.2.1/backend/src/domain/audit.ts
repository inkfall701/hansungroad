import { current, key, ordinal, sameSlot, type Context, type Draft, type Entry } from './types.js';

export function audit(draft: Draft, ctx: Context) {
  const catalog = new Map(ctx.catalog.map(c => [c.code, c]));
  const issues: { code?: string; type: string; message: string }[] = [];
  const warning = (type: string, message: string, code?: string) => issues.push({ code, type, message });
  const done = new Map<string, Entry>();
  const groups = new Set<string>();
  const leaves = [...draft.leaveTerms, ...(ctx.actualLeaves ?? [])];
  for (const h of [...ctx.history].sort((a, b) => ordinal(a) - ordinal(b))) {
    const c = catalog.get(h.code);
    if (!c) { warning('UNKNOWN_ITEM', '항목 자료가 없습니다.', h.code); continue; }
    if (h.status === 'UNKNOWN') warning('UNKNOWN_RESULT', '이수 결과를 확인해야 합니다.', h.code);
    if (h.status !== 'DONE') continue;
    if (h.grade === 'F' || ordinal(h) > ordinal(current(ctx))) {
      warning('INVALID_RESULT', 'F 또는 미래 완료 기록을 확인해야 합니다.', h.code); continue;
    }
    // 비교과는 학생의 완료 체크와 학교 포인트 인정 여부를 분리한다.
    if (c.kind !== 'COURSE' && !h.recognitionVerified) {
      warning('POINTS_UNVERIFIED', '학교 포인트 인정 여부가 확인되지 않았습니다.', h.code); continue;
    }
    const group = c.equivalenceGroup ?? c.code;
    if (leaves.some(s => sameSlot(s, h))) warning('HISTORY_LEAVE_CONFLICT', '완료 기록과 휴학 기록이 충돌합니다. 실제 학적 확인 필요.', h.code);
    if (groups.has(group)) continue;
    groups.add(group); done.set(c.code, h);
  }
  const future = new Map<string, Entry>();
  const seen = new Set<string>();
  const loads = new Map<number, number>();
  for (const h of done.values()) loads.set(ordinal(h), (loads.get(ordinal(h)) ?? 0) + (catalog.get(h.code)?.credits ?? 0));
  const ongoing = ctx.history.filter(h => h.status === 'DOING');
  const candidates = [...ongoing, ...draft.items].sort((a, b) => ordinal(a) - ordinal(b));
  for (const e of candidates) {
    if (seen.has(key(e))) continue;
    seen.add(key(e));
    const c = catalog.get(e.code);
    if (!c) { warning('UNKNOWN_ITEM', '항목 자료가 없습니다.', e.code); continue; }
    const recorded = ctx.history.find(h => key(h) === key(e));
    if (done.has(e.code) || (c.equivalenceGroup && groups.has(c.equivalenceGroup))) continue;
    if (recorded && ['FAILED', 'CANCELLED', 'UNKNOWN'].includes(recorded.status)) continue;
    if (ordinal(e) < ordinal(current(ctx))) {
      warning('MISSING_HISTORY', '과거 계획의 실제 결과가 없습니다.', e.code); continue;
    }
    if (leaves.some(s => sameSlot(s, e))) {
      warning('LEAVE_CONFLICT', '휴학 가정 학기에 항목이 배치되어 있습니다.', e.code); continue;
    }
    const isKnown = ctx.basis?.verified && c.verified;
    if (c.offeredTerms.length && !c.offeredTerms.includes(e.term)) {
      warning('OFFERING', isKnown ? '개설학기가 맞지 않습니다.' : '시연 개설학기와 다릅니다. 학교 확인 필요.', e.code);
      continue;
    }
    const unavailable = c.prerequisites.filter(code => {
      const prior = done.get(code) ?? future.get(code);
      return !prior || ordinal(prior) >= ordinal(e);
    });
    if (unavailable.length) { warning('PREREQUISITE', `선수 이수 확인 필요: ${unavailable.join(', ')}`, e.code); continue; }
    const slot = ordinal(e), load = (loads.get(slot) ?? 0) + c.credits;
    loads.set(slot, load);
    const seasonal = e.term === 'SUMMER' || e.term === 'WINTER';
    const limit = seasonal ? ctx.basis?.rules.seasonalLimit : ctx.basis?.rules.regularLimit;
    if (limit != null && load > limit) {
      warning('CREDIT_LIMIT', `${ctx.basis?.verified ? '' : '시연 기준: '}학기 한도 ${limit}학점 초과`, e.code);
      continue;
    }
    const group = c.equivalenceGroup ?? c.code;
    if (groups.has(group) || [...future.keys()].some(code => (catalog.get(code)?.equivalenceGroup ?? code) === group)) continue;
    future.set(e.code, e);
  }
  const earned = [...done.keys()];
  const projected = [...new Set([...earned, ...future.keys()])];
  const sum = (codes: string[], field: 'credits' | 'points') => codes.reduce((n, code) => n + (catalog.get(code)?.[field] ?? 0), 0);
  const general = (codes: string[]) => sum(codes.filter(code => ['교필', '교양', '선필교', '일교', '교양필수', '선택필수교양', '일반교양'].includes(catalog.get(code)!.baseCategory)), 'credits');
  // 공통 과목을 두 트랙 학점에 중복 합산하지 않는 시연 배정. 실제 규칙 확정 후 대체한다.
  const allocate = (codes: string[]) => {
    const out: Record<string, number> = { [draft.track1]: 0, [draft.track2]: 0 };
    for (const code of codes.sort((a, b) => catalog.get(a)!.tracks.length - catalog.get(b)!.tracks.length || a.localeCompare(b))) {
      const c = catalog.get(code)!;
      const target = [draft.track1, draft.track2].filter(t => c.tracks.includes(t)).sort((a, b) => out[a] - out[b])[0];
      if (target) out[target] += c.credits;
    }
    return out;
  };
  const earnedTracks = allocate([...earned]), expectedTracks = allocate([...projected]);
  const supported = !!ctx.basis && [draft.track1, draft.track2].every(t => !!ctx.basis!.rules.tracks[t]);
  const applicable = supported ? ctx.basis!.rules : null;
  const tracks = [draft.track1, draft.track2].map(track => ({
    track, earned: earnedTracks[track], expected: expectedTracks[track],
    requiredCredits: applicable?.tracks[track]?.minCredits ?? null,
    missingRequired: applicable?.tracks[track]?.required.filter(code => !done.has(code)) ?? [],
    plannedMissingRequired: applicable?.tracks[track]?.required.filter(code => !projected.includes(code)) ?? [],
  }));
  const basisVerified = !!ctx.basis?.verified && supported && ctx.catalog.filter(c => projected.includes(c.code)).every(c => c.verified);
  if (!basisVerified) warning('BASIS_UNVERIFIED', '공식 교육과정·인정 규칙이 미검증입니다. 시연 참고값만 제공합니다.');
  const satisfied = !!applicable && sum(earned, 'credits') >= applicable.minTotalCredits && general(earned) >= applicable.minGeneralCredits && sum(earned, 'points') >= applicable.minPoints && tracks.every(t => t.earned >= (t.requiredCredits ?? Infinity) && !t.missingRequired.length);
  return {
    status: !basisVerified || issues.length ? 'NEEDS_VERIFICATION' : satisfied ? 'REQUIREMENTS_MET' : 'INCOMPLETE',
    basis: ctx.basis ? { id: ctx.basis.id, version: ctx.basis.version, verified: basisVerified, sources: ctx.basis.sources } : null,
    notice: '학교의 공식 졸업사정을 대체하지 않습니다. 취득/예상은 입력 자료 기준입니다.',
    earnedCredits: sum(earned, 'credits'), expectedCredits: sum(projected, 'credits'),
    earnedGeneral: general(earned), earnedPoints: sum(earned, 'points'), expectedPoints: sum(projected, 'points'),
    targets: applicable ? { total: applicable.minTotalCredits, general: applicable.minGeneralCredits, points: applicable.minPoints } : null,
    tracks, issues,
    classification: [...new Set([...draft.items.map(e => e.code), ...earned])].filter(code => catalog.has(code)).map(code => {
      const c = catalog.get(code)!;
      return { code, category: c.kind === 'COURSE' && c.tracks.length && !c.tracks.some(t => [draft.track1, draft.track2].includes(t)) ? '일반선택' : c.baseCategory, verified: basisVerified && c.verified };
    }),
  };
}
