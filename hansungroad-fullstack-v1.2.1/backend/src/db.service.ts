import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client.js';

@Injectable()
export class DbService extends PrismaClient implements OnModuleDestroy {
  constructor() {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL을 .env에 설정하세요.');
    const max = Number(process.env.DB_POOL_MAX ?? 5);
    if (!Number.isInteger(max) || max < 1 || max > 50) throw new Error('DB_POOL_MAX는 1~50이어야 합니다.');
    super({ adapter: new PrismaPg({ connectionString: url, max, connectionTimeoutMillis: 5000, idleTimeoutMillis: 30000 }) });
  }
  async onModuleDestroy() { await this.$disconnect(); }
}
