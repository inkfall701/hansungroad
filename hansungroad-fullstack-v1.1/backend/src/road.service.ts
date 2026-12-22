import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DbService } from './db.service.js';
import type { Prisma } from './generated/prisma/client.js';
import { audit } from './domain/audit.js';
import { recover, simulate } from './domain/planning.js';
import { key, ordinal, type Basis, type Context, type Draft, type Rules, type Slot } from './domain/types.js';
import { AcademicTermDto, HistoryDto, PlanDto, ProfileDto, RecoveryDto, SimulationDto, UpdatePlanDto } from './dto.js';

type Tx = Prisma.TransactionClient;
const json = (v: unknown) => JSON.parse(JSON.stringify(v)) as Prisma.InputJsonValue;
const includeItems = { items: { orderBy: [{ year: 'asc' as const }, { term: 'asc' as const }, { code: 'asc' as const }] } };
type Stored = Prisma.PlanGetPayload<{ include: typeof includeItems }>;
function draft(p: Stored): Draft {
  return { name: p.name, track1: p.track1, track2: p.track2, goal: p.goal,
    items: p.items.map(({ code, year, term }) => ({ code, year, term })),
    leaveTerms: p.leaveTerms as Slot[], futureGoals: p.futureGoals as string[] };
}

@Injectable()
export class RoadService {
  constructor(private readonly db: DbService) {}
  private transaction<T>(fn: (tx: Tx) => Promise<T>) {
    return this.db.$transaction(fn, { isolationLevel: 'Serializable', timeout: 10000 });
  }
  private async owned(tx: Tx, userId: string, id: string) {
    const p = await tx.plan.findFirst({ where: { id, userId }, include: includeItems });
    if (!p) throw new NotFoundException('계획을 찾을 수 없습니다.');
    return p;
  }
  private async context(tx: Tx, userId: string): Promise<Context & { revision: number }> {
    const user = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { revision: true, profile: true } });
    if (!user.profile) throw new BadRequestException('학생 정보를 먼저 등록하세요.');
    const [history, catalog, row, actualLeaves] = await Promise.all([
      tx.attempt.findMany({ where: { userId } }), tx.catalogItem.findMany(),
      tx.ruleSet.findFirst({ where: { entryYear: user.profile.entryYear }, orderBy: { version: 'desc' } }),
      tx.academicTermRecord.findMany({ where: { userId, status: 'LEAVE' }, select: { year: true, term: true } }),
    ]);
    const basis: Basis = row ? { id: row.id, version: row.version, verified: row.verified, rules: row.rules as unknown as Rules, sources: row.sources } : null;
    return { profile: user.profile, history, catalog, basis, revision: user.revision, actualLeaves };
  }
  private async validateItems(tx: Tx, p: Draft) {
    if (p.track1 === p.track2) throw new BadRequestException('제1·2트랙은 달라야 합니다.');
    if (new Set(p.items.map(key)).size !== p.items.length) throw new BadRequestException('동일 학기의 같은 항목이 중복되었습니다.');
    const codes = [...new Set(p.items.map(e => e.code))];
    const count = await tx.catalogItem.count({ where: { code: { in: codes } } });
    if (count !== codes.length) throw new BadRequestException('등록되지 않은 과목·활동 코드가 있습니다.');
  }
  private async commit(tx: Tx, old: Stored, value: Draft, expected: number, reason: string, isPublic = old.isPublic) {
    await this.validateItems(tx, value);
    const changed = await tx.plan.updateMany({ where: { id: old.id, userId: old.userId, version: expected }, data: { version: { increment: 1 } } });
    if (changed.count !== 1) throw new ConflictException('계획이 변경되었습니다. 최신 계획을 불러오세요.');
    await tx.planVersion.create({ data: { planId: old.id, version: old.version, reason, snapshot: json(draft(old)) } });
    await tx.planItem.deleteMany({ where: { planId: old.id } });
    const { items, leaveTerms, futureGoals, ...fields } = value;
    await tx.plan.update({ where: { id: old.id }, data: { ...fields, isPublic, leaveTerms: json(leaveTerms), futureGoals: json(futureGoals), items: { create: items } } });
    return tx.plan.findUniqueOrThrow({ where: { id: old.id }, include: includeItems });
  }
  async me(userId: string) {
    return this.db.user.findUniqueOrThrow({ where: { id: userId }, select: { id: true, email: true, revision: true, profile: true } });
  }
  async profile(userId: string, data: ProfileDto) {
    const { expectedRevision, ...fields } = data;
    if (fields.track1 === fields.track2 || fields.currentYear < fields.entryYear) throw new BadRequestException('트랙 또는 입학년도를 확인하세요.');
    return this.transaction(async tx => {
      const result = await tx.user.updateMany({ where: { id: userId, revision: expectedRevision }, data: { revision: { increment: 1 } } });
      if (!result.count) throw new ConflictException('학생 정보가 변경되었습니다. 다시 조회하세요.');
      const profile = await tx.profile.upsert({ where: { userId }, create: { userId, ...fields }, update: fields });
      return { profile, revision: expectedRevision + 1 };
    });
  }
  history(userId: string) { return this.db.attempt.findMany({ where: { userId }, orderBy: [{ year: 'asc' }, { term: 'asc' }, { code: 'asc' }] }); }
  academicTerms(userId: string) { return this.db.academicTermRecord.findMany({ where: { userId }, orderBy: { year: 'asc' } }); }
  academicTerm(userId: string, input: AcademicTermDto) {
    return this.transaction(async tx => {
      const changed = await tx.user.updateMany({ where: { id: userId, revision: input.expectedRevision }, data: { revision: { increment: 1 } } });
      if (!changed.count) throw new ConflictException('학적 기록이 변경되었습니다. 다시 조회하세요.');
      const { expectedRevision, ...fields } = input;
      const academicTerm = await tx.academicTermRecord.upsert({ where: { userId_year_term: { userId, year: input.year, term: input.term } }, create: { userId, ...fields }, update: fields });
      return { academicTerm, revision: expectedRevision + 1, source: 'SELF_REPORTED' };
    });
  }
  async record(userId: string, data: HistoryDto) {
    return this.transaction(async tx => {
      const ctx = await this.context(tx, userId);
      if (!ctx.catalog.some(c => c.code === data.code)) throw new BadRequestException('등록되지 않은 항목입니다.');
      if ((data.status === 'DONE' && data.grade === 'F') || (['DONE', 'DOING'].includes(data.status) && ordinal(data) > ordinal({ year: ctx.profile.currentYear, term: ctx.profile.currentTerm }))) throw new BadRequestException('성적·이수 상태·학기를 확인하세요.');
      const changed = await tx.user.updateMany({ where: { id: userId, revision: data.expectedRevision }, data: { revision: { increment: 1 } } });
      if (!changed.count) throw new ConflictException('이수내역이 변경되었습니다. 다시 조회하세요.');
      const { expectedRevision, ...fields } = data;
      const attempt = await tx.attempt.upsert({ where: { userId_code_year_term: { userId, code: data.code, year: data.year, term: data.term } }, create: { userId, ...fields }, update: { ...fields, grade: fields.grade ?? null } });
      return { attempt, revision: expectedRevision + 1, source: 'SELF_REPORTED' };
    });
  }
  catalog(kind?: string) {
    if (kind && !['COURSE', 'PROGRAM', 'EXTERNAL'].includes(kind)) throw new BadRequestException('kind 값을 확인하세요.');
    return this.db.catalogItem.findMany({ where: kind ? { kind: kind as 'COURSE' | 'PROGRAM' | 'EXTERNAL' } : {}, orderBy: { code: 'asc' }, take: 5000 });
  }
  async requirements(userId: string) { return this.transaction(async tx => (await this.context(tx, userId)).basis); }
  plans(userId: string) { return this.db.plan.findMany({ where: { userId }, orderBy: { updatedAt: 'desc' }, take: 50 }); }
  plan(userId: string, id: string) { return this.transaction(tx => this.owned(tx, userId, id)); }
  async create(userId: string, input: PlanDto) {
    return this.transaction(async tx => {
      if (await tx.plan.count({ where: { userId } }) >= 50) throw new BadRequestException('초안은 계정당 계획 50개까지 지원합니다.');
      await this.validateItems(tx, input);
      const { items, leaveTerms, futureGoals, ...fields } = input;
      return tx.plan.create({ data: { userId, ...fields, leaveTerms: json(leaveTerms), futureGoals: json(futureGoals), items: { create: items } }, include: includeItems });
    });
  }
  update(userId: string, id: string, input: UpdatePlanDto) {
    return this.transaction(async tx => {
      const old = await this.owned(tx, userId, id);
      const { expectedVersion, isPublic, ...value } = input;
      return this.commit(tx, old, value, expectedVersion, '수동 편집', isPublic);
    });
  }
  evaluate(userId: string, id: string) {
    return this.transaction(async tx => {
      const p = await this.owned(tx, userId, id), ctx = await this.context(tx, userId);
      return { planVersion: p.version, studentRevision: ctx.revision, ...audit(draft(p), ctx) };
    });
  }
  scenario(userId: string, id: string, kind: 'SIMULATION' | 'RECOVERY', input: SimulationDto | RecoveryDto) {
    return this.transaction(async tx => {
      const p = await this.owned(tx, userId, id), ctx = await this.context(tx, userId);
      let result;
      try { result = kind === 'SIMULATION' ? simulate(draft(p), ctx, input as SimulationDto) : recover(draft(p), ctx, (input as RecoveryDto).retakeCodes); }
      catch (e) { throw new BadRequestException(e instanceof Error ? e.message : '비교안 생성 실패'); }
      return tx.scenario.create({ data: { planId: id, kind, planVersion: p.version, studentRevision: ctx.revision, ruleSetId: ctx.basis?.id, input: json(input), result: json(result) } });
    });
  }
  applyRecovery(userId: string, id: string, scenarioId: string, expectedVersion: number) {
    return this.transaction(async tx => {
      const p = await this.owned(tx, userId, id), ctx = await this.context(tx, userId);
      const scenario = await tx.scenario.findFirst({ where: { id: scenarioId, planId: id, kind: 'RECOVERY' } });
      if (!scenario) throw new NotFoundException('수정안을 찾을 수 없습니다.');
      if (scenario.appliedAt || p.version !== scenario.planVersion || expectedVersion !== p.version || ctx.revision !== scenario.studentRevision || (ctx.basis?.id ?? null) !== scenario.ruleSetId) throw new ConflictException('이미 적용되었거나 입력 정보가 변경된 수정안입니다. 새로 생성하세요.');
      const checked = recover(draft(p), ctx, (scenario.input as unknown as RecoveryDto).retakeCodes);
      if (!checked.canApply) throw new BadRequestException('해결되지 않은 항목이 있습니다.');
      const result = await this.commit(tx, p, checked.candidate, expectedVersion, '경로 재설계 적용');
      await tx.scenario.update({ where: { id: scenario.id }, data: { appliedAt: new Date() } });
      return result;
    });
  }
  versions(userId: string, id: string) {
    return this.transaction(async tx => { await this.owned(tx, userId, id); return tx.planVersion.findMany({ where: { planId: id }, orderBy: { version: 'desc' }, take: 100 }); });
  }
  restore(userId: string, id: string, version: number, expectedVersion: number) {
    return this.transaction(async tx => {
      const p = await this.owned(tx, userId, id);
      const v = await tx.planVersion.findUnique({ where: { planId_version: { planId: id, version } } });
      if (!v) throw new NotFoundException('복원할 버전이 없습니다.');
      // 복원은 새 버전으로 저장하고 공유 설정은 비공개로 돌린다.
      return this.commit(tx, p, v.snapshot as unknown as Draft, expectedVersion, `버전 ${version} 복원`, false);
    });
  }
  publicPlans() { return this.db.plan.findMany({ where: { isPublic: true }, select: { id: true, name: true, track1: true, track2: true, goal: true, updatedAt: true }, orderBy: { updatedAt: 'desc' }, take: 50 }); }
  async publicPlan(id: string) {
    const p = await this.db.plan.findFirst({ where: { id, isPublic: true }, include: includeItems });
    if (!p) throw new NotFoundException('공개 계획을 찾을 수 없습니다.');
    // 작성자의 이메일, 실제 성적, 활동 이력은 공개 응답에 포함하지 않는다.
    return { id: p.id, ...draft(p) };
  }
  copy(userId: string, id: string) {
    return this.transaction(async tx => {
      const p = await tx.plan.findFirst({ where: { id, OR: [{ userId }, { isPublic: true }] }, include: includeItems });
      if (!p) throw new NotFoundException('가져올 계획을 찾을 수 없습니다.');
      const ctx = await this.context(tx, userId);
      if (await tx.plan.count({ where: { userId } }) >= 50) throw new BadRequestException('계획 개수 한도입니다.');
      const profile = await tx.profile.findUniqueOrThrow({ where: { userId } });
      const value = { ...draft(p), name: `${p.name.slice(0, 85)} · 복사본`, track1: profile.track1, track2: profile.track2 };
      const { items, leaveTerms, futureGoals, ...fields } = value;
      const result = await tx.plan.create({ data: { userId, ...fields, isPublic: false, leaveTerms: json(leaveTerms), futureGoals: json(futureGoals), items: { create: items } }, include: includeItems });
      return { plan: result, audit: audit(value, ctx), notice: '계획만 복사했습니다. 본인 교육과정 기준 재검토가 필요합니다.' };
    });
  }
}
