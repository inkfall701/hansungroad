import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Module, ValidationPipe } from '@nestjs/common';
import { APP_GUARD, NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { json } from 'express';
import type { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import { AuthGuard, AuthService } from './auth.js';
import { DbService } from './db.service.js';
import { RoadService } from './road.service.js';
import { AuthController, HealthController, PlanController, PublicController, StudentController } from './controllers.js';

@Catch()
class Errors implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const e = error as { code?: string; status?: number; type?: string };
    if (error instanceof HttpException) return res.status(error.getStatus()).json({ error: error.getResponse() });
    if (e.code === 'P2002') return res.status(409).json({ error: '이미 등록된 항목입니다.' });
    if (e.code === 'P2034') return res.status(409).json({ error: '동시 변경이 발생했습니다. 최신 자료를 불러와 재시도하세요.' });
    if (e.code === 'P2025') return res.status(404).json({ error: '자료를 찾을 수 없습니다.' });
    if (e.type === 'entity.too.large') return res.status(413).json({ error: '요청 본문이 너무 큽니다.' });
    if (e.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON 형식을 확인하세요.' });
    console.error('API_ERROR', error instanceof Error ? error.name : 'UnknownError');
    return res.status(500).json({ error: '서버 처리 중 오류가 발생했습니다.' });
  }
}

@Module({ controllers: [AuthController, StudentController, PlanController, PublicController, HealthController],
  providers: [DbService, AuthService, RoadService, { provide: APP_GUARD, useClass: AuthGuard }] })
export class AppModule {}

export async function createApp() {
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  const proxyHops = Number(process.env.TRUST_PROXY_HOPS ?? 0);
  if (!Number.isInteger(proxyHops) || proxyHops < 0 || proxyHops > 3) throw new Error('TRUST_PROXY_HOPS 값을 확인하세요.');
  app.getHttpAdapter().getInstance().set('trust proxy', proxyHops);
  app.setGlobalPrefix('api/v1');
  app.use(helmet());
  app.use(json({ limit: '256kb' }));
  // 가입/로그인 폭주를 막는 단일 서버용 임시 제한. 여러 서버로 늘리면 공유 저장소로 교체한다.
  const windows = new Map<string, { count: number; until: number }>();
  let cleanedAt = Date.now();
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (!/^\/api\/v1\/auth\/(login|register)$/.test(req.path) || req.method !== 'POST') return next();
    const now = Date.now(), ip = req.ip ?? req.socket.remoteAddress ?? 'unknown';
    if (now - cleanedAt > 60000) { for (const [k, v] of windows) if (v.until <= now) windows.delete(k); cleanedAt = now; }
    let bucket = windows.get(ip);
    if (!bucket || bucket.until <= now) { bucket = { count: 0, until: now + 60000 }; windows.set(ip, bucket); }
    if (++bucket.count > 20) return res.status(429).json({ error: '잠시 후 다시 시도하세요.' });
    next();
  });
  const origins = (process.env.CORS_ORIGINS ?? '').split(',').map(x => x.trim()).filter(Boolean);
  if (origins.length) app.enableCors({ origin: origins, credentials: false, allowedHeaders: ['Content-Type', 'Authorization'] });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useGlobalFilters(new Errors());
  app.enableShutdownHooks();
  if (process.env.EXPOSE_DOCS === 'true') {
    const config = new DocumentBuilder().setTitle('한성로드 API 초안').setVersion('0.1.0').addBearerAuth().build();
    SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config));
  }
  return app;
}
