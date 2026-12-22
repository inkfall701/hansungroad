import 'reflect-metadata';
import 'dotenv/config';
import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT 값을 확인하세요.');
const app = await createApp();
await app.listen(port, process.env.HOST ?? '127.0.0.1');
