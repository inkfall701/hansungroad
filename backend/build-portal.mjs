// Render runs this on main. Only read static release assets, never run frontend install scripts.
import { lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
// Teammates publish both -source and -frontend releases. Keep both on the same numeric version path.
const pattern = /^(?:hansungroad|hanseongroad)-v(\d+(?:\.\d+){1,2})-(?:source|frontend)$/;
const byVersion = new Intl.Collator('en', {numeric: true});
const automatic = !process.argv[2] || process.argv[2] === '--latest';
const candidates = readdirSync(root, {withFileTypes: true})
  .filter(d => d.isDirectory() && pattern.test(d.name))
  .map(d => ({name:d.name, version:d.name.match(pattern)[1]}))
  .sort((a,b) => byVersion.compare(b.version, a.version) || a.name.localeCompare(b.name));
const latest = candidates[0];
if (automatic && !latest) throw new Error('Missing hansungroad-vX.Y-source/ or hansungroad-vX.Y-frontend/ in repository root');
if (automatic && candidates[1]?.version === latest.version) throw new Error('Duplicate UI release ' + latest.version);
const dir = automatic ? join(root, latest.name) : resolve(process.argv[2]);
const read = path => {
  let file = dir;
  for (const part of path.split('/')) {
    file = join(file, part);
    if (lstatSync(file).isSymbolicLink()) throw new Error('Unexpected link in ' + path);
  }
  if (!lstatSync(file).isFile()) throw new Error('Missing static file ' + path);
  return readFileSync(file, 'utf8');
};
const html = read('index.html');
const version = html.match(/<title>한성로드 v([\d.]+)/)?.[1];
if (!version || !html.includes('class="profile"')) throw new Error('Unexpected UI format');
if (automatic && version !== latest.version) throw new Error('UI title and release directory version must match');
const files = { 'index.html': html };
for (const [, path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (!/^src\/[\w.-]+\.(?:css|js)$/.test(path)) throw new Error('Review new asset: ' + path);
  files[path] = read(path);
  if (path.endsWith('.js')) new Script(files[path], {filename:path});
}
for (const path of ['src/core.js','src/workspace.js','src/datasets.js']) {
  if (!files[path]) throw new Error('Missing required UI script: ' + path);
}
// Only take public demo catalog fields for the anonymous API.
const shared = readdirSync(join(dir,'data')).includes('catalog.json');
for (const key of shared ? ['catalog'] : ['computing','mechanical','returning']) {
  const path = 'data/' + key + '.json';
  const courses = JSON.parse(read(path)).courses.map(({id,cr,pt}) => ({id,cr,pt}));
  files[path] = JSON.stringify({courses});
}
if (shared && readdirSync(dir).includes('login.html')) files['login.html'] = read('login.html');
const programs = JSON.parse(read('data/programs.json')).map(({id,points}) => ({id,points}));
files['data/programs.json'] = JSON.stringify(programs);
mkdirSync(new URL('./dist/', import.meta.url), {recursive:true});
writeFileSync(new URL('./dist/portal-web.json', import.meta.url), JSON.stringify({ version, files },null,2) + '\n');
console.log('Bundled HansungRoad v' + version + ' (' + Object.keys(files).length + ' files)');
