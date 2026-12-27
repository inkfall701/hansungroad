// Synthetic histories, never copied from a student account. No credentials in these fixtures.
import {emailFor,validState} from './spaces.mjs';
import {termOf} from './curriculum.mjs';
import {readNotices} from './programs.mjs';
const examples=[
 {name:'가상 학생 A',entry:2025,tracks:['웹공학','기업경영'],goal:'웹 서비스 기획과 백엔드 개발',title:'고객 분석과 웹 서비스 개발',
  terms:[
   'GEN0925 REQ0312 GEN0924 1:CTE0002 GEN0927 GEN0404',
   'REQ0422 GEN0926 2:CTS0009 1:V020004 GEN0966 GEN0778',
   '1:V020001 1:V020002 2:R010013 2:R010061 2:R010056 GEN0386',
   '1:V024003 1:V020010 2:R019003 2:R010057 2:R010014',
   '1:V024004 1:V020012 2:R019005 2:R019004 1:V020013'],
  completed:['XP14067','XP14130','XP14097'],winter:'XP14238'},
 {name:'가상 학생 B',entry:2025,tracks:['기계시스템디자인','AI로봇융합'],goal:'로봇 기구 설계와 자동제어',title:'기계 설계부터 로봇 제어까지',
  terms:[
   'GEN0925 REQ0311 GEN0924 1:CTE0005 GEN0941 GEN0649',
   'REQ0421 GEN0926 2:CTE0027 GEN0951 GEN0736 GEN0761',
   '1:V036011 1:V030002 2:V037009 2:V037010 1:V030067',
   '1:V036003 1:V036009 1:V036010 2:V037011 2:V030066 GEN0727',
   '1:V036004 1:V036008 2:V037003 2:V037004 2:V030006'],
  completed:['XP14100','XP14239'],winter:'XP14289'},
 {name:'가상 학생 C',entry:2024,tracks:['웹공학','모바일소프트웨어'],goal:'웹·모바일 풀스택 개발',title:'웹 API와 모바일 앱 통합',
  terms:[
   'GEN0925 REQ0313 GEN0924 1:CTE0002 2:CTE0001 GEN0927',
   'REQ0423 GEN0926 2:V020004 GEN0761 GEN0778 GEN0966',
   '1:V020001 2:V020002 2:V020003 1:V020005 2:V020006 GEN0386',
   '1:V024003 2:V021003 1:V020010 2:V020007 1:V020011 2:V020008',
   '1:V024004 2:V021004 1:V020012 2:V020014 1:V020013',
   '1:V024005 2:V021006 1:V020016 2:V020017 1:V020018 GEN0973',
   '1:V024008 1:V024006 2:V021005 2:V020020'],
  completed:['XP14073','XP14067','XP14215'],winter:'XP14289'}
];
export function showcase(index,items,programIds){
 const {name,entry,tracks,goal,title,terms,completed,winter}=examples[index];
 const current=(2026-entry)*2+2;
 const assigned=new Set(),entries=[],history=[],byCode=new Map(items.map(c=>[c.code,c]));
 const marks=['A0','B+','A+','B0','A0','B+','A0','A+','B+','B0','C+','A0','B+'];
 function insert(code,term,assignedTrack='',program=false){
  if(assigned.has(code))throw Error('Duplicate example item');
  assigned.add(code);
  if(program){
   if(!programIds.has(code))throw Error('Missing program '+code);
  }else{
   const c=byCode.get(code);
   const valid=c?.assignments?.some(a=>a.active&&a.term===termOf(term)&&
    (assignedTrack?a.track===assignedTrack&&['전기','전필','전선'].includes(a.category):['교필','선필교','일교'].includes(a.category)));
   if(!valid||c.inactive||c.legacy||(c.baseCategory==='선필교'&&!c.area))throw Error('Check course '+code+' in '+term);
  }
  entries.push({id:'item-'+code,code,term,assignedTrack});
  if(term>current)return;
  const done=program||term<current;
  history.push({code,term,studyTerm:term,assignedTrack,status:done?'done':'doing',
   grade:done&&!program?marks[(history.length+index*4)%marks.length]:null,recognitionVerified:program});
 }
 for(let i=0;i<terms.length;i++)for(const token of terms[i].split(' ')){
  const [a,b]=token.split(':');
  insert(b||a,i+1,b?tracks[Number(a)-1]:'');
 }
 for(const code of completed)insert(code,current,'',true);
 insert(winter,current+0.5,'',true);
 const body={profile:{name,entry,current,studyTerm:current,track1:tracks[0],track2:tracks[1],goal},
  timelineBase:entry,setupDone:true,isSample:false,history,
  plans:[{id:'main',name:title,aim:goal,tracks:[...tracks],entries,leave:[],post:'',public:false,versions:[],appliedEvents:[]}],
  active:'main',representative:'main',event:null,eventLog:[],portfolio:{role:'',url:'',note:''},imports:[],drafts:{}};
 if(!validState(body))throw Error('Invalid virtual student');
 return body;
}
// This is an independent empty space, never a copy of a showcase profile.
export async function provisionFreshman(db,encoded){
 if(!encoded)return;
 const match=/^(26\d{5}):([0-9a-f]{32}:[0-9a-f]{128})$/.exec(encoded);
 if(!match)throw Error('Check freshman input');
 const [,id,passwordHash]=match;
 const body={profile:{name:'가상학생 D',admissionUnit:'IT공과대학',tracksPending:true,entry:2026,current:1,studyTerm:1,track1:'',track2:'',goal:''},
  timelineBase:2026,setupDone:true,isSample:false,history:[],
  plans:[{id:'main',name:'나의 첫 로드맵',tracks:['',''],entries:[],leave:[],post:'',public:false,versions:[],appliedEvents:[]}],
  active:'main',representative:'main',event:null,eventLog:[],portfolio:{role:'',url:'',note:''},imports:[],drafts:{}};
 if(!validState(body))throw Error('Invalid freshman space');
 await db.$transaction(async tx=>{
  await tx.$executeRaw`CREATE TABLE IF NOT EXISTS "VirtualClassImport" (batch text PRIMARY KEY,created timestamptz DEFAULT now())`;
  const added=await tx.$executeRaw`INSERT INTO "VirtualClassImport" (batch) VALUES ('2026-FRESHMAN-HEXA') ON CONFLICT DO NOTHING`;
  if(!added)return;
  const user=await tx.user.create({data:{email:emailFor(id),passwordHash},select:{id:true}});
  const count=await tx.$executeRaw`INSERT INTO "DemoSpace" (owner,manager,body) VALUES (${user.id}::uuid,false,${JSON.stringify(body)}::jsonb)`;
  if(count!==1)throw Error('Could not create freshman space');
 });
}

// A single atomic batch, activated only by an operator-supplied Render variable.
// Rebuilding cannot overwrite changed histories, reset passwords or re-create removed students.
export async function provisionShowcase(db,items){
 await provisionFreshman(db,process.env.HSU_FRESHMAN_2026);
 const raw=process.env.HSU_DEMO_STUDENTS_2026;
 if(!raw)return;
 const rows=raw.trim().split(',').map(line=>line.split(':'));
 if(rows.length!==3||new Set(rows.map(x=>x[0])).size!==3||rows.some(([id,salt,hash,...other],i)=>
  other.length||!/^\d{7}$/.test(id)||!id.startsWith(i===2?'24':'25')||!/^[0-9a-f]{32}$/.test(salt)||!/^[0-9a-f]{128}$/.test(hash)))throw Error('Check virtual student input');
 await db.$transaction(async tx=>{
  await tx.$executeRaw`CREATE TABLE IF NOT EXISTS "VirtualClassImport" (batch text PRIMARY KEY,created timestamptz DEFAULT now())`;
  const added=await tx.$executeRaw`INSERT INTO "VirtualClassImport" (batch) VALUES ('2026-FALL-HEXA') ON CONFLICT DO NOTHING`;
  if(!added)return;
  const ids=new Set((await readNotices(tx)).all.map(x=>x.id));
  for(const [i,[id,salt,hash]] of rows.entries()){
   const body=showcase(i,items,ids);
   const u=await tx.user.create({data:{email:emailFor(id),passwordHash:salt+':'+hash},select:{id:true}});
   const count=await tx.$executeRaw`INSERT INTO "DemoSpace" (owner,manager,body) VALUES (${u.id}::uuid,false,${JSON.stringify(body)}::jsonb)`;
   if(count!==1)throw Error('Could not provision student');
  }
 },{timeout:15000});
 console.log('HSU virtual student batch ready');
}

// 2026 winter registrar timetable, cross-checked with the revised section notice.
// A's intensive blocks run Dec 21–28 and Dec 29–Jan 5. 'doing' denotes enrollment
// for the current semester. The personal timetable remains independently editable.
const winterCourses=[
 ['Y070008','Y070010'],
 ['GEN0966','GEN0778'],
 ['R010119','GEN0951']
];

function winterState(body,index,byCode){
 const {entry,tracks,name,terms}=examples[index];
 const fall=(2026-entry)*2+2,winter=fall+0.5;
 const next=structuredClone(body);
 if(!next||!validState(next))throw Error('Invalid showcase state');
 const {profile,history,plans}=next,plan=plans[0];
 if(profile.name!==name||profile.entry!==entry||next.timelineBase!==entry||
    profile.current!==fall||profile.studyTerm!==fall||next.drafts?.profile||
    profile.track1!==tracks[0]||profile.track2!==tracks[1]||
    plans.length!==1||plan.id!=='main'||next.active!==plan.id||next.representative!==plan.id||
    plan.leave.length||!tracks.every((t,i)=>plan.tracks[i]===t))
  throw Error('Showcase semester or plan changed');

 const expected=terms[fall-1].split(' ').map(token=>token.split(':').pop());
 const rows=history.filter(h=>h.term===fall&&!h.code.startsWith('XP'));
 if(rows.length!==expected.length||expected.some(code=>!rows.some(h=>h.code===code))||
    rows.some(h=>h.studyTerm!==fall||!['doing','done'].includes(h.status)||
     (h.status==='doing'&&h.grade!=null)||!plan.entries.some(e=>e.term===fall&&e.code===h.code))||
    history.some(h=>h.term>=winter||h.status==='doing'&&h.term!==fall)||
    plan.entries.some(e=>e.term===winter&&!e.code.startsWith('XP')))
  throw Error('Review changed showcase enrollments');
 for(const h of rows)h.status='done';
 for(const code of winterCourses[index]){
  const c=byCode.get(code);
  if(!c||c.inactive||c.legacy||c.credits!==3||
     !c.assignments?.some(a=>a.active&&a.scheduled&&a.term===termOf(winter)&&a.credits===3)||
     history.some(h=>h.code===code)||plan.entries.some(e=>e.code===code||e.id==='item-'+code))
   throw Error('Check winter offering or duplicate '+code);
  plan.entries.push({id:'item-'+code,code,term:winter,assignedTrack:''});
  history.push({code,term:winter,studyTerm:winter,assignedTrack:'',status:'doing',
   grade:null,recognitionVerified:false});
 }
 profile.current=profile.studyTerm=winter;
 if(!validState(next))throw Error('Invalid winter showcase');
 return next;
}

// The public walkthrough always starts from synthetic course fixtures.
// Never use a persisted account, account ID or password for this view.
export function trialStudent(items){
 const body=showcase(0,items,new Set([...examples[0].completed,examples[0].winter]));
 const catalog=new Map(items.map(c=>[c.code,c]));
 const available=row=>catalog.has(row.code);
 body.history=body.history.filter(available);
 body.plans[0].entries=body.plans[0].entries.filter(available);
 return winterState(body,0,catalog);
}

// One transaction for the original virtual class only. Never recreate accounts,
// reset passwords, or reapply this transition after a student edits their plan.
export async function advanceWinterShowcase(db,items){
 return db.$transaction(async tx=>{
  const [table]=await tx.$queryRaw`SELECT to_regclass('"VirtualClassImport"')::text AS name`;
  if(!table?.name)return 0;
  const added=await tx.$executeRaw`INSERT INTO "VirtualClassImport" (batch)
   SELECT '2026-WINTER-HEXA' WHERE EXISTS (SELECT 1 FROM "VirtualClassImport" WHERE batch='2026-FALL-HEXA')
   ON CONFLICT DO NOTHING`;
  if(!added)return 0;
  const students=await tx.$queryRaw`SELECT d.owner,d.body,d.rev
   FROM "DemoSpace" d JOIN "User" u ON u.id=d.owner
   JOIN "VirtualClassImport" b ON b.batch='2026-FALL-HEXA'
   WHERE NOT d.manager AND u."createdAt" BETWEEN (b.created AT TIME ZONE 'UTC')
     AND (b.created AT TIME ZONE 'UTC') + interval '15 seconds'
     AND d.body#>>'{profile,name}' IN ('가상 학생 A','가상 학생 B','가상 학생 C')
   ORDER BY d.owner FOR UPDATE OF d`;
  if(students.length!==examples.length)throw Error('Incomplete virtual class');
  const byCode=new Map(items.map(c=>[c.code,c]));
  const changes=examples.map(({name},i)=>{
   const row=students.find(s=>s.body.profile.name===name);
   if(!row)throw Error('Missing virtual student');
   return {...row,body:winterState(row.body,i,byCode)};
  });
  for(const {owner,rev,body} of changes){
   const count=await tx.$executeRaw`UPDATE "DemoSpace"
    SET body=${JSON.stringify(body)}::jsonb,rev=rev+1,updated=now()
    WHERE owner=${owner}::uuid AND rev=${rev} AND NOT manager`;
   if(count!==1)throw Error('Showcase changed during transition');
  }
  return changes.length;
 },{timeout:15000});
}
