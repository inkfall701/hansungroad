import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const src=readFileSync(new URL('../src/program-data.js',import.meta.url),'utf8');
const ui=readFileSync(new URL('../src/program-ui.js',import.meta.url),'utf8');
const ctx={document:{addEventListener(){}}};
const get=s=>runInNewContext(src+'\n'+ui+'\n'+s,{...ctx});
const data=get('PROGRAMS');const json=JSON.parse(readFileSync(new URL('../data/programs.json',import.meta.url),'utf8'));
assert.equal(JSON.stringify(data),JSON.stringify(json));assert.equal(new Set(data.map(x=>x.id)).size,data.length);assert.equal(data.filter(x=>x.source==='official').length,4);assert.equal(data.filter(x=>x.source==='demo').length,6);
for(const x of data){assert.ok(x.applyStart<=x.applyEnd&&x.operationStart<=x.operationEnd);assert.ok(x.points>0);if(x.source==='official'){assert.ok(x.url.startsWith('https://hsportal.hansung.ac.kr/'));assert.equal(x.verifiedAt,'2026-12-17');}else{assert.equal(x.url,null);assert.equal(x.verifiedAt,null);}}
console.log('PASS official snapshot / demo separation, unique program IDs, date bounds and JSON parity');
assert.equal(get('programEligible(PROGRAM_BY_ID.XPDEMO02,{track1:"개발",track2:"경영"})'),false);assert.equal(get('programEligible(PROGRAM_BY_ID.XPDEMO02,{track1:"기계공학",track2:"전자공학"})'),true);
assert.equal(get('programStatus(PROGRAM_BY_ID.XP14289,"2026-12-21")'),'closed');assert.equal(get('programStatus(PROGRAM_BY_ID.XPDEMO01,"2027-03-01")'),'demo');assert.ok(get('programRank(PROGRAM_BY_ID.XPDEMO02,{track1:"기계공학",track2:"전자공학",goal:"로봇 엔지니어"},800).score')>get('programRank(PROGRAM_BY_ID.XPDEMO02,{track1:"개발",track2:"경영",goal:"웹 개발"},800).score'));
console.log('PASS program eligibility, track/goal score, snapshot deadline boundaries');
