import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'
import raw from '../academic-evidence.json' with {type:'json'}
import registrationData102 from '../ui12/registration-2026.json' with {type:'json'}

const src=file=>readFileSync(new URL('../ui12/'+file,import.meta.url),'utf8')
const ctx={registrationData102,esc:String,window:{}}
const history=src('history.js')
runInNewContext(src('registration.js')+'\n'+history.slice(history.indexOf('function sectionBand93'),history.indexOf('function courseLevels93')),ctx)

const it={admissionCollege:'IT공과대학',admissionUnit:'IT공과대학',entry:2026,conditions:{shift:'주간'}}
function check(id,study,{term='SPRING',unit,profile=it,level=0,tracks=[],history=[],only,year=2026}={}){
 const sectionUnits=raw.sections.filter(([t,c,m,b])=>t===term&&c===id&&(!only||only.includes(b)))
  .map(([t,c,m,b,time,u])=>[2026,t,u,m,b])
 assert.ok(sectionUnits.length,id)
 return ctx.registration102(id,{sectionUnits},{year,catalogYear:2026,term},study,profile,tracks,history,{unit,level})
}

test('published section keys are a subset of registrar rows, never invented sections',()=>{
 const keys=new Set(raw.sections.filter(([term])=>term==='SPRING').map(([,c,,b])=>c+':'+b))
 for(const map of ['grades','cohorts','audience','cross','allowCross']){
  for(const [id,data] of Object.entries(registrationData102[map])){
   for(const key of Object.values(data).join(''))assert.ok(keys.has(id+':'+key),id+key)
  }
 }
})
test('missing numeric levels use explicit upper and lower bounds per section',()=>{
 assert.ok(check('GEN0787',4).blocked)
 assert.match(check('GEN0787',5).label,/3~4학년/)
 assert.match(check('GEN0792',4).label,/1~2학년/)
 assert.ok(check('GEN0792',5).blocked)
 assert.ok(check('GEN0792',5,{profile:{}}).blocked)
 assert.ok(check('GEN0789',3).blocked)
 assert.ok(check('GEN0727',2).blocked)
 assert.match(check('GEN0727',3).label,/2~4학년/)
 assert.match(check('GEN0726',1).label,/전 학년/)
 assert.match(check('GEN0960',6,{term:'FALL'}).condition,/확인|미확정/)
 assert.match(check('GEN0726',5,{year:2027}).label,/2026년 참고/)
 assert.ok(check('GEN0792',5,{profile:{admissionUnit:'글로벌인재학부'}}).sections.includes('I'))
})
test('first-year college groups, shift and continuing sections stay distinct',()=>{
 assert.ok(check('GEN0925',1).blocked)
 const newbie=check('GEN0926',1)
 assert.ok(newbie.sections.includes('A')&&!newbie.sections.includes('9')&&!newbie.sections.includes('N'))
 assert.equal(check('GEN0926',5).sections.join(''),'9')
 assert.ok(check('GEN0926',5,{only:'A'}).blocked)
 assert.ok(check('GEN0926',1,{only:'N'}).blocked)
 assert.match(check('GEN0926',5,{term:'FALL'}).label,/재학생반/)
 assert.doesNotMatch(check('GEN0926',5,{term:'WINTER'}).label,/재학생반|9분반/)
 assert.match(ctx.notice102('GEN0926',2026,'FALL'),/교수 허가/)
 assert.equal(ctx.notice102('GEN0926',2027,'FALL'),'')
})
test('approval and adjustment requirements only affect the applicable section or program',()=>{
 const a=check('R010019',4,{unit:'R016',level:2})
 assert.match(a.condition,/주임교수 승인/)
 assert.equal(a.sections.join(''),'N')
 assert.ok(check('R010019',4,{unit:'R016',level:2,only:'A'}).blocked)
 assert.equal(check('R010019',4,{unit:'D142',level:2}).condition,'')
 assert.ok(check('M050131',1,{term:'FALL'}).blocked)
 assert.match(check('M050131',2,{term:'FALL'}).condition,/전공 인정.*승인/)
 assert.ok(check('M111005',1).blocked)
 assert.match(check('M111005',3).condition,/지도교수/)
 assert.match(check('CTE0001',3,{only:'B',level:1}).condition,/서면신청/)
 assert.equal(check('CTE0001',3,{level:1}).sections.includes('B'),false)
 assert.equal(check('Y040005',3,{term:'FALL',level:1}).sections.join(''),'B')
 assert.match(check('Y040005',3,{term:'FALL',only:'A',level:1}).condition,/정정/)
 assert.equal(check('Y040011',3,{term:'FALL',level:2}).condition,'')
 assert.match(check('Y040011',5,{term:'FALL',level:2}).condition,/정정/)
 assert.match(check('R010119',5,{term:'WINTER',level:4}).condition,/정정원/)
 assert.ok(check('R010119',5,{term:'FALL',level:4}).blocked)
})
test('no silent approval or programme assumption when adding one course or a batch',()=>{
 const registration=check('R010019',4,{unit:'R016',level:2})
 let prompt
 ctx.window.confirm=msg=>{prompt=msg;return false}
 assert.equal(ctx.confirmRegistration102([{name:'기본 과목'},{name:'경제학원론',registration}]),false)
 assert.match(prompt,/경제학원론.*N분반.*주임교수 승인/)
 assert.match(prompt,/신청은 처리되지 않아요/)
 assert.equal(ctx.confirmRegistration102([{name:'일반 과목'}]),true)
})
