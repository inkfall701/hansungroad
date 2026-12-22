import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../dist/generated/prisma/client.js';

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL이 필요합니다.');
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, max: 2 }) });
const data = JSON.parse(await readFile(new URL('../data/demo-catalog.json', import.meta.url), 'utf8'));
try {
  // 기존 학생·성적·계획을 삭제하거나 덮어쓰지 않는 시연 자료 등록이다.
  await prisma.$transaction(async tx => {
    for (const item of data.items) await tx.catalogItem.upsert({ where: { code: item.code }, create: item, update: {} });
    for (const entryYear of [2022, 2025]) {
      const id = `DEMO-${entryYear}-v1`;
      await tx.ruleSet.upsert({ where: { id }, create: { id, entryYear, version: 1, verified: false, rules: data.rules, sources: data.sources }, update: {} });
    }
  }, { timeout: 30000 });
  console.log(`시연 항목 ${data.items.length}개 등록. 공식 졸업요건은 미검증 상태입니다.`);
} finally { await prisma.$disconnect(); }
