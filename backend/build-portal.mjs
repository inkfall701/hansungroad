// Bundle a reviewed release. From backend/, run: node build-portal.mjs <path-to-frontend-source>
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
if (!process.argv[2]) throw new Error('Specify a reviewed frontend source directory');
const read = path => readFileSync(resolve(process.argv[2], path), 'utf8');
const html = read('index.html');
const version = html.match(/<title>한성로드 v([\d.]+)/)?.[1];
if (!version || !html.includes('class="profile"')) throw new Error('Unexpected UI format');
const files = { 'index.html': html };
for (const [, path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (!/^src\/[\w.-]+\.(?:css|js)$/.test(path)) throw new Error('Review new asset: ' + path);
  files[path] = read(path);
}
// Only take public demo catalog fields for the anonymous API.
for (const key of ['computing','mechanical','returning']) {
  const path = 'data/' + key + '.json';
  const courses = JSON.parse(read(path)).courses.map(({id,cr,pt}) => ({id,cr,pt}));
  files[path] = JSON.stringify({courses});
}
const programs = JSON.parse(read('data/programs.json')).map(({id,points}) => ({id,points}));
files['data/programs.json'] = JSON.stringify(programs);
writeFileSync(new URL('./portal-web.json', import.meta.url), JSON.stringify({ version, files },null,2) + '\n');
console.log('Bundled HansungRoad v' + version + ' (' + Object.keys(files).length + ' files)');
