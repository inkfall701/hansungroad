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
  .sort((a,b) => byVersion.compare(b.version, a.version) ||
    Number(b.name.endsWith('-source'))-Number(a.name.endsWith('-source')) || a.name.localeCompare(b.name));
const latest = candidates[0];
if (automatic && !latest) throw new Error('Missing hansungroad-vX.Y-source/ or hansungroad-vX.Y-frontend/ in repository root');
if (automatic && candidates[1]?.version === latest.version) console.log('Same UI version in two folders. Using ' + latest.name);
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
const sourceHtml = read('index.html');
const titleVersion = sourceHtml.match(/<title>한성로드 v(\d+(?:\.\d+){1,2})(?=\s|<)/)?.[1];
if (!titleVersion || !sourceHtml.includes('class="profile"')) throw new Error('Unexpected UI format');
// The numeric release folder selects the assets. A stale display label is not a build error.
const version = automatic ? latest.version : titleVersion;
if (version !== titleVersion) console.warn('Normalizing UI label from '+titleVersion+' to '+version);
const html = sourceHtml.replace('<title>한성로드 v'+titleVersion,'<title>한성로드 v'+version)
  .replace('<strong>v'+titleVersion+' ·','<strong>v'+version+' ·');
const files = { 'index.html': html };
// Keep the team's standalone downloads unchanged. On the hosted site the login
// page is the entry point. Both a guest and an empty account can open Home.
function hosted(path, text) {
  if (path === 'src/workspace.js') return text
    .replace('migrateStability();if(state.setupDone)render();','migrateStability();render();')
    .replace(/if\s*\(\s*!state\.setupDone\s*\)\s*openSetup\(\);\s*else\s*render\(\);/, 'render();')
    .replace("btn('초기 설정 가이드','setupstart','sm')", "go('진로 목표 설정','goal','sm')")
    .replace('const currentLine=()=>', 'const currentLine=()=>!state.setupDone?\x60<div class="context-strip"><div><b>나의 첫 로드맵</b><small>입학 연도와 두 트랙을 설정하면 학업 현황을 확인할 수 있어요.</small></div>\x24{go("학생 정보 설정","settings","sm")}</div>\x60:');
  if (path === 'src/core.js') return text
    // v2.39 ships with an empty bootstrap. Only the signed-in adapter reads saved server state.
    .replace(/const saved\s*=\s*null;\s*isFresh=!saved;/, "const saved=typeof campusStore==='undefined'?null:campusStore.load();isFresh=!saved;")
    .replace('if(!state.setupDone){renderEmpty();return}', "if(!state.setupDone&&page==='home'){renderEmpty();return}")
    .replace("if(!state.setupDone&&$('setupform'))return;",'')
    .replaceAll('한성로드 시작하기','학생 정보 설정')
    .replace("case 'setupstart':openSetup();break;", "case 'setupstart':navigate('settings');break;")
    .replace("applyProfile(next);save(", `if(!state.setupDone){
       for(const candidate of state.plans)if(candidate.tracks.every(t=>!t))candidate.tracks=[next.track1,next.track2];
       state.profile.track1=next.track1;state.profile.track2=next.track2;
       state.setupDone=true;delete state.drafts.setup;
     }applyProfile(next);save(`)
    .replace("$('profilelabel').textContent=calendarLabel(", "$('profilelabel').textContent=!state.setupDone?'학생 정보 미설정':calendarLabel(")
    .replace("if(!basisAvailable(p)&&!['home'", "if(state.setupDone&&!basisAvailable(p)&&!['home'");
  if (path === 'src/analytics.js') return text.replace('function basisNotice(model){', 'function basisNotice(model){if(!state.setupDone)return "";');
  return text;
}
for (const [, path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (!/^src\/[\w.-]+\.(?:css|js)$/.test(path)) throw new Error('Review new asset: ' + path);
  files[path] = hosted(path,read(path));
  if (path.endsWith('.js')) new Script(files[path], {filename:path});
  if (path==='src/core.js' && !/localStorage\.getItem\(storageKey\)|campusStore\.load\(\)/.test(files[path]))
    throw new Error('Review server state loader for '+version);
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
