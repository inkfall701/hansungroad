// Render runs this on main. Only read static release assets, never run frontend install scripts.
import { lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import {apply12} from './ui12/build.mjs';
import {enhance} from './ui11/build.mjs';
import {cohort,policies} from './academics.mjs';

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
const unpacked=new Map();
const read = path => {
  if(unpacked.has(path))return unpacked.get(path);
  let file = dir;
  for (const part of path.split('/')) {
    file = join(file, part);
    if (lstatSync(file).isSymbolicLink()) throw new Error('Unexpected link in ' + path);
  }
  if (!lstatSync(file).isFile()) throw new Error('Missing static file ' + path);
  return readFileSync(file, 'utf8');
};
// A standalone release embeds the same ordered modules into index.html.
// Split them into external assets so the server adapters and CSP still apply.
let sourceHtml = read('index.html').replace('<meta http-equiv="refresh" content="0;url=login.html" data-local-login>', '');
if(!sourceHtml.includes('src="src/core.js"')&&sourceHtml.includes('<script>')){
  const css=['base','workspace','analytics','course-ui','program-ui','road-ui','decision','home'];
  const js=['datasets','program-data','core','analytics','course-ui','program-ui','road-ui','workspace','decision','career','home'];
  const markers=['const dataset','const PROGRAMS','const seed=','function requirementModel','course','programActivityView','road31Action','const workspaceViews','decision','function schedule35','workspaceViews.home'];
  let ci=0,ji=0;
  sourceHtml=sourceHtml.replace(/<style>([\s\S]*?)<\/style>/g,(_,s)=>{
    const path='src/'+css[ci++]+'.css';unpacked.set(path,s.trim());return '<link rel="stylesheet" href="'+path+'">';
  }).replace(/<script>([\s\S]*?)<\/script>/g,(_,s)=>{
    if(!s.toLowerCase().includes(markers[ji]?.toLowerCase()))throw Error('Review inline module '+ji);
    const path='src/'+js[ji++]+'.js';unpacked.set(path,s.trim());return '<script src="'+path+'"></script>';
  });
  if(ci!==css.length||ji!==js.length||/<script(?! src="src\/)|<style\b/.test(sourceHtml))throw Error('Review single-file UI layout');
  const json=unpacked.get('src/datasets.js').replace(/^const\s+dataset\s*=\s*/,'').replace(/;$/,'');
  unpacked.set('data/catalog.json',json);
}
const titleVersion = sourceHtml.match(/<title>(?:한성로드|HSU HEXA) v(\d+(?:\.\d+){1,2})(?=\s|<)/)?.[1];
if (!/<title>(?:한성로드|HSU HEXA)[^<]*<\/title>/.test(sourceHtml) || !sourceHtml.includes('class="profile"')) throw new Error('Unexpected UI format');
// The numeric release folder selects the assets. A stale display label is not a build error.
const version = automatic ? latest.version : (titleVersion||dir.match(pattern)?.[1]||'local');
if (version !== titleVersion) console.warn('Normalizing UI label from '+titleVersion+' to '+version);
const html = sourceHtml.replace(/<title>[^<]*<\/title>/,'<title>HSU HEXA</title><meta name="application-version" content="'+version+'">')
  .replace('<strong>한성로드</strong><span>HSU HEXA</span>','<strong>HSU HEXA</strong><span>진로 로드맵</span>')
  .replaceAll('한성로드','HSU HEXA');
const files = { 'index.html': html };
// Keep the team's standalone downloads unchanged. On the hosted site the login
// page is the entry point. Only an authenticated account can open Home.
function hosted(path, text) {
  if (path==='src/program-data.js') return '// Served from the official program feed at runtime.';
  if (path==='src/datasets.js'){
    const data=JSON.parse(text.trim().replace(/^const\s+dataset\s*=\s*/,'').replace(/;$/,''));
    const removed=new Set(data.courses.filter(c=>!c.cr).map(c=>c.id));
    data.courses=data.courses.filter(c=>!removed.has(c.id));
    for(const t of data.templates)t.codes=t.codes.filter(([code])=>!removed.has(code));
    const r=cohort(data.ruleYear);
    Object.assign(data.demoRules,{general:r.minGeneralCredits,total:r.minTotalCredits,points:r.minPoints});
    data.cohortTargets=Object.fromEntries(policies.cohorts.filter(c=>c.majorSplit).map(c=>[c.entry,
      {areas:c.minAreas,basic:c.minBasic,distribution:c.distribution,general:c.minGeneralCredits,total:c.minTotalCredits,points:c.minPoints}]));
    return 'const dataset='+JSON.stringify(data)+';';
  }
  if(path==='src/program-ui.js')return text
    .replace(/^const programStatus=.*$/m,'const programStatus=x=>!x.listed||x.status==="CLOSED"||Date.now()>Date.parse(x.end)?"closed":Date.now()<Date.parse(x.start)?"upcoming":["OPEN","APPROACH_CLOSING"].includes(x.status)?"snapshot-open":"check";')
    .replace(/^function statusProgramLabel.*$/m,'function statusProgramLabel(x){return ({"snapshot-open":"신청 기간 중 · "+x.end.slice(5,10)+" "+x.end.slice(11,16)+" 마감",closed:"마감",upcoming:"접수 예정",check:"접수 상태 확인"})[programStatus(x)]}')
    .replace("programStatus(x)!=='closed'","['snapshot-open','upcoming'].includes(programStatus(x))")
    .replace('let list=PROGRAMS.map','let list=PROGRAMS.filter(x=>programStatus(x)!=="closed").map')
    .replace('공고 확인 2026.12.17 · 모집/자격은 원문 확인 · 가상 프로그램은 실제 신청 불가','학교 공개 공고 · 신청 자격과 포인트 지급 조건은 각 공고 원문에서 확인하세요.')
    .replace('공식 공고 확인일 2026.12.17.','학교 공개 공고입니다.')
    .replaceAll('시연용 가상','확인 필요').replaceAll('가상 프로그램으로 실제 신청 불가.','공고 원문을 확인하세요.')
    .replaceAll('+${x.points}pt','${x.points==null?"포인트 확인":"+"+x.points+"pt"}')
    .replaceAll('${x.points}pt','${x.points==null?"포인트 확인":x.points+"pt"}');
  if(path==='src/career.js')return text
    .replace('x.applyStart<=now&&now<=x.applyEnd',"programStatus(x)==='snapshot-open'")
    .replace('저장한 공식 공고의 날짜를 기준으로 표시해요. 새 공고와 실제 신청 가능 여부는 공식 포털에서 확인해 주세요.','학교 공개 공고의 한국 시간 기준입니다. 실제 신청 가능 여부는 원문을 확인하세요.');
  if (path === 'src/workspace.js') return text
    .replace('migrateStability();if(state.setupDone)render();','migrateStability();render();')
    .replace(/if\s*\(\s*!state\.setupDone\s*\)\s*openSetup\(\);\s*else\s*render\(\);/, 'render();')
    .replace("btn('초기 설정 가이드','setupstart','sm')", "go('진로 목표 설정','goal','sm')")
    .replace('const currentLine=()=>', 'const currentLine=()=>!state.setupDone?\x60<div class="context-strip"><div><b>나의 첫 로드맵</b><small>입학 연도와 두 트랙을 설정하면 학업 현황을 확인할 수 있어요.</small></div>\x24{go("학생 정보 설정","settings","sm")}</div>\x60:');
  if (path === 'src/core.js') return text
    .replace('function render(){','function render(){if(typeof campusStore==="undefined"&&dataset.cohortTargets[state.profile.entry]){dataset.ruleYear=+state.profile.entry;Object.assign(demoRules,dataset.cohortTargets[state.profile.entry]);}')
    .replace('...PROGRAMS.map(x=>','...NOTICE_ROWS.map(x=>')
    .replace("x.source==='official'?'공식 공고 참고 · 신청 별도':'가상 비교과 시연'","'공식 공고 참고 · 신청 별도'")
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
  files[path] = apply12(path,enhance(path,hosted(path,read(path)))).replaceAll('한성로드 / ','HSU HEXA / ').replaceAll('HANSUNG ROAD','HSU HEXA');
  if (path.endsWith('.js')) new Script(files[path], {filename:path});
  if (path==='src/core.js' && !/localStorage\.getItem\(storageKey\)|campusStore\.load\(\)/.test(files[path]))
    throw new Error('Review server state loader for '+version);
}
for (const path of ['src/core.js','src/workspace.js','src/datasets.js']) {
  if (!files[path]) throw new Error('Missing required UI script: ' + path);
}
// Only take public demo catalog fields for the anonymous API.
const shared = unpacked.has('data/catalog.json')||readdirSync(join(dir,'data')).includes('catalog.json');
for (const key of shared ? ['catalog'] : ['computing','mechanical','returning']) {
  const path = 'data/' + key + '.json';
  const courses = JSON.parse(read(path)).courses.filter(x=>x.cr>0).map(({id,cr,pt}) => ({id,cr,pt}));
  files[path] = JSON.stringify({courses});
}
if (shared && readdirSync(dir).includes('login.html')) files['login.html'] = read('login.html');
files['data/programs.json'] = '[]';
mkdirSync(new URL('./dist/', import.meta.url), {recursive:true});
writeFileSync(new URL('./dist/portal-web.json', import.meta.url), JSON.stringify({ version, files },null,2) + '\n');
console.log('Bundled HansungRoad v' + version + ' (' + Object.keys(files).length + ' files)');
