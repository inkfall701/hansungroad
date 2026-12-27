// Render starts this file from backend/. The original offline build remains independent.
import 'reflect-metadata';
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { createApp } from './dist/app.js';
import { mountCampus } from './campus.mjs';

const ui = JSON.parse(readFileSync(new URL('./dist/portal-web.json', import.meta.url), 'utf8'));
function read(name, root) {
  if (root) return readFileSync(new URL(name, root), 'utf8');
  if (!Object.hasOwn(ui.files, name)) throw new Error('Missing frontend asset: ' + name);
  return ui.files[name];
}
const terms = ['SPRING', 'SUMMER', 'FALL', 'WINTER'];
const programs = JSON.parse(read('data/programs.json'));
const shared = Object.hasOwn(ui.files,'data/catalog.json');
const catalogs = new Map((shared?['catalog','computing','mechanical','returning']:['computing','mechanical','returning']).map(id => {
  const { courses } = JSON.parse(read(shared?'data/catalog.json':'data/' + id + '.json'));
  const items = new Map(courses.map(c => [c.id, { credits: c.cr, points: c.pt || 0 }]));
  for (const p of programs) items.set(p.id, { credits: 0, points: p.points || 0 });
  return [id, items];
}));

// Stateless credit totals only. No student identity, transcript, grades, or DB writes.
const plain = x => x && typeof x === 'object' && !Array.isArray(x);
export function checkPlan(body,notices=[]) {
  if (!plain(body) || Object.keys(body).some(k => !['dataset', 'items'].includes(k)) ||
      !catalogs.has(body.dataset) || !Array.isArray(body.items) || body.items.length > 500) return null;
  const courses = catalogs.get(body.dataset);
  const activities=new Map(notices.map(p=>[p.id,{credits:0,points:p.points??0}]));
  const byTerm = new Map();
  for (const entry of body.items) {
    if (!plain(entry) || Object.keys(entry).some(k => !['code','year','term'].includes(k))) return null;
    const { code, year, term } = entry;
    if (typeof code !== 'string' || code.length > 80 || !code || !Number.isInteger(year) ||
        year < 2000 || year > 2150 || !terms.includes(term)) return null;
    const slot = year * 4 + terms.indexOf(term);
    if (!byTerm.has(slot)) byTerm.set(slot, {year, term, credits: 0, points: 0, missing: 0, duplicates: 0, codes: new Set()});
    const row = byTerm.get(slot);
    if (row.codes.has(code)) { row.duplicates++; continue; }
    row.codes.add(code);
    const course = courses.get(code)??activities.get(code);
    if (!course) { row.missing++; continue; }
    row.credits += course.credits;
    row.points += course.points;
  }
  return { source: 'demo-v' + ui.version, semesters: [...byTerm].sort(([a], [b]) => a - b)
    .map(([, {codes, ...row}]) => ({...row, count: codes.size})) };
}

export async function createPortal() {
  process.env.ALLOW_REGISTRATION='false';
  const app = await createApp();
  const web = app.getHttpAdapter();
  const html = read('index.html');
  // Publish only scripts and styles explicitly referenced by the reviewed app shell.
  const assets = new Map();
  for (const [, path] of html.matchAll(/(?:src|href)="(src\/[\w.-]+\.(?:css|js))"/g)) {
    assets.set('/' + path, read(path));
  }
  if (!assets.has('/src/workspace.js')) throw new Error('Missing roadmap UI');
  for (const path of ['portal-ui.js', 'portal.css', 'academic-ui.js','academic.css','frontend/api-client.js', 'frontend/ui-adapter.js']) {
    assets.set('/' + path, read(path, import.meta.url));
  }
  const index = html.replace('</head>', '<link rel="stylesheet" href="/portal.css"><link rel="stylesheet" href="/academic.css"></head>')
    .replace('</body>','<script src="/academic-ui.js"></script></body>')
    .replace('</body>', '<script type="module" src="/portal-ui.js"></script></body>');
  function serve(path, type, body) {
    web.get(path, (_req, res) => res.set('Cache-Control', 'no-cache').type(type).send(body));
  }
  // Route old preview bookmarks through the same session check as the home page.
  web.get('/preview', (_req, res) => res.set('Cache-Control', 'no-store').redirect(302, '/'));
  const notices=mountCampus(app,ui,index,assets);
  for (const [path, contents] of assets) serve(path, path.endsWith('.css') ? 'css' : 'js', contents);
  web.post('/api/v1/public/plan-check', (req, res) => {
    const result = checkPlan(req.body,notices());
    res.set('Cache-Control', 'no-store');
    if (!result) return res.status(400).json({error: '계획 항목을 확인해 주세요.'});
    res.json(result);
  });
  return app;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT 값을 확인하세요.');
  const app = await createPortal();
  await app.listen(port, process.env.HOST ?? '127.0.0.1');
  if(process.env.RENDER==='true') void import('./registrar-source.mjs').then(m=>m.inspectRegistrar())
    .catch(e=>console.warn('Registrar check',e.cause?.code||e.message.slice(0,75)));
}
