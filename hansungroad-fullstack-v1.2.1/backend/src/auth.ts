import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException, createParamDecorator } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { randomBytes, scrypt as scryptCallback, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import type { Request } from 'express';
import { DbService } from './db.service.js';
const scrypt = promisify(scryptCallback);
export const Public = () => SetMetadata('public', true);
export type AuthRequest = Request & { userId: string; tokenHash: string };
export const Owner = createParamDecorator((_data, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<AuthRequest>().userId);
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export async function passwordHash(password: string) {
  const salt = randomBytes(16).toString('hex');
  const value = await scrypt(password, salt, 64) as Buffer;
  return `${salt}:${value.toString('hex')}`;
}
export async function passwordMatches(password: string, encoded: string) {
  const [salt, hash] = encoded.split(':');
  const value = await scrypt(password, salt, 64) as Buffer;
  const expected = Buffer.from(hash, 'hex');
  return value.length === expected.length && timingSafeEqual(value, expected);
}

@Injectable()
export class AuthService {
  constructor(private readonly db: DbService) {}
  async register(email: string, password: string) {
    if (process.env.ALLOW_REGISTRATION !== 'true') throw new ForbiddenException('회원가입이 닫혀 있습니다.');
    const user = await this.db.user.create({ data: { email: email.trim().toLowerCase(), passwordHash: await passwordHash(password) }, select: { id: true, email: true, revision: true } });
    return user;
  }
  async login(email: string, password: string) {
    const user = await this.db.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    // 가입되지 않은 이메일도 같은 해시 계산 경로를 거친다.
    const encoded = user?.passwordHash ?? `${'0'.repeat(32)}:${'0'.repeat(128)}`;
    const valid = await passwordMatches(password, encoded);
    if (!user || !valid) throw new UnauthorizedException('이메일 또는 비밀번호를 확인하세요.');
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + 7 * 86400000);
    await this.db.session.create({ data: { userId: user.id, tokenHash: hashToken(token), expiresAt } });
    return { accessToken: token, tokenType: 'Bearer', expiresAt };
  }
  async logout(tokenHash: string) { await this.db.session.deleteMany({ where: { tokenHash } }); return { ok: true }; }
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly db: DbService) {}
  async canActivate(ctx: ExecutionContext) {
    if (this.reflector.getAllAndOverride('public', [ctx.getHandler(), ctx.getClass()])) return true;
    const req = ctx.switchToHttp().getRequest<AuthRequest>();
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ') || header.length > 100) throw new UnauthorizedException('로그인이 필요합니다.');
    const tokenHash = hashToken(header.slice(7));
    const session = await this.db.session.findUnique({ where: { tokenHash } });
    if (!session || session.expiresAt.getTime() <= Date.now()) throw new UnauthorizedException('세션이 만료되었습니다.');
    req.userId = session.userId; req.tokenHash = tokenHash;
    return true;
  }
}
