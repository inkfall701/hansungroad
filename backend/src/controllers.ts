import { Body, Controller, Get, Param, ParseIntPipe, ParseUUIDPipe, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { AuthRequest } from './auth.js';
import { AuthService, Owner, Public } from './auth.js';
import { AcademicTermDto, CredentialsDto, HistoryDto, PlanDto, ProfileDto, RecoveryDto, SimulationDto, UpdatePlanDto, VersionDto } from './dto.js';
import { RoadService } from './road.service.js';
import { DbService } from './db.service.js';

@ApiTags('인증') @Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Public() @Post('register') register(@Body() dto: CredentialsDto) { return this.auth.register(dto.email, dto.password); }
  @Public() @Post('login') login(@Body() dto: CredentialsDto) { return this.auth.login(dto.email, dto.password); }
  @ApiBearerAuth() @Post('logout') logout(@Req() req: AuthRequest) { return this.auth.logout(req.tokenHash); }
}

@ApiTags('학생·교과') @ApiBearerAuth() @Controller()
export class StudentController {
  constructor(private readonly road: RoadService) {}
  @Get('me') me(@Owner() owner: string) { return this.road.me(owner); }
  @Patch('me/profile') profile(@Owner() owner: string, @Body() dto: ProfileDto) { return this.road.profile(owner, dto); }
  @Get('me/history') history(@Owner() owner: string) { return this.road.history(owner); }
  @Post('me/history') record(@Owner() owner: string, @Body() dto: HistoryDto) { return this.road.record(owner, dto); }
  @Get('me/terms') terms(@Owner() owner: string) { return this.road.academicTerms(owner); }
  @Post('me/terms') term(@Owner() owner: string, @Body() dto: AcademicTermDto) { return this.road.academicTerm(owner, dto); }
  @Get('catalog') catalog(@Query('kind') kind?: string) { return this.road.catalog(kind); }
  @Get('requirements') requirements(@Owner() owner: string) { return this.road.requirements(owner); }
}

@ApiTags('로드맵') @ApiBearerAuth() @Controller('plans')
export class PlanController {
  constructor(private readonly road: RoadService) {}
  @Get() list(@Owner() owner: string) { return this.road.plans(owner); }
  @Post() create(@Owner() owner: string, @Body() dto: PlanDto) { return this.road.create(owner, dto); }
  @Get(':id') read(@Owner() owner: string, @Param('id', ParseUUIDPipe) id: string) { return this.road.plan(owner, id); }
  @Patch(':id') update(@Owner() owner: string, @Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePlanDto) { return this.road.update(owner, id, dto); }
  @Post(':id/audit') audit(@Owner() owner: string, @Param('id', ParseUUIDPipe) id: string) { return this.road.evaluate(owner, id); }
  @Post(':id/simulate') simulate(@Owner() owner: string, @Param('id', ParseUUIDPipe) id: string, @Body() dto: SimulationDto) { return this.road.scenario(owner, id, 'SIMULATION', dto); }
  @Post(':id/recovery') recovery(@Owner() owner: string, @Param('id', ParseUUIDPipe) id: string, @Body() dto: RecoveryDto) { return this.road.scenario(owner, id, 'RECOVERY', dto); }
  @Post(':id/recovery/:scenarioId/apply') apply(@Owner() owner: string, @Param('id', ParseUUIDPipe) id: string, @Param('scenarioId', ParseUUIDPipe) scenarioId: string, @Body() dto: VersionDto) { return this.road.applyRecovery(owner, id, scenarioId, dto.expectedVersion); }
  @Get(':id/versions') versions(@Owner() owner: string, @Param('id', ParseUUIDPipe) id: string) { return this.road.versions(owner, id); }
  @Post(':id/versions/:version/restore') restore(@Owner() owner: string, @Param('id', ParseUUIDPipe) id: string, @Param('version', ParseIntPipe) version: number, @Body() dto: VersionDto) { return this.road.restore(owner, id, version, dto.expectedVersion); }
  @Post(':id/copy') copy(@Owner() owner: string, @Param('id', ParseUUIDPipe) id: string) { return this.road.copy(owner, id); }
}

@ApiTags('공개 계획') @Public() @Controller('public/plans')
export class PublicController {
  constructor(private readonly road: RoadService) {}
  @Get() list() { return this.road.publicPlans(); }
  @Get(':id') read(@Param('id', ParseUUIDPipe) id: string) { return this.road.publicPlan(id); }
}

@ApiTags('상태') @Public() @Controller('health')
export class HealthController {
  constructor(private readonly db: DbService) {}
  @Get() health() { return { status: 'ok', version: '0.1.0' }; }
  @Get('ready') async ready() { await this.db.$queryRaw`SELECT 1`; return { status: 'ready' }; }
}
