// v2.31의 숫자 학기 슬롯을 API의 실제 연도·학기로 바꾸는 선택적 어댑터다.
// UI가 바뀌면 이 파일만 교체하고 API의 year/term 계약은 유지한다.
export function slotFromLegacy(value, timelineBase) {
  if (!Number.isFinite(value) || value < 1 || ![0, 0.5].includes(value % 1)) throw new Error('올바른 학기 슬롯이 아닙니다.');
  const regular = Math.floor(value);
  return { year: timelineBase + Math.floor((regular - 1) / 2),
    term: regular % 2 ? (value % 1 ? 'SUMMER' : 'SPRING') : (value % 1 ? 'WINTER' : 'FALL') };
}
export function planFromLegacy(state, plan) {
  return { name: plan.name, track1: plan.tracks[0], track2: plan.tracks[1],
    goal: plan.goal ?? state.profile.goal ?? '', isPublic: !!plan.public,
    items: plan.entries.map(e => ({ code: e.code, ...slotFromLegacy(e.term, state.timelineBase) })),
    leaveTerms: plan.leave.map(term => slotFromLegacy(term, state.timelineBase)), futureGoals: [] };
}
