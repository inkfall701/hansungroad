import {departments,departmentSource} from './department-requirements.mjs';
import {links,year} from './curriculum.mjs';
const site='https://www.hansung.ac.kr/';
const page=n=>site+'hansung/'+n+'/subview.do';
const notice=id=>site+'bbs/hansung/2127/'+id+'/artclView.do';
export const evidence={
 graduation:page(6107), liberal:page(6219), major:page(6218), handbook:site+'bbs/hansung/143/80716/download.do',
 track:page(6213), transfer:notice(225682), recognition:notice(224652), assign:notice(225378),
 answer:'https://hansung.ac.kr/bbs/hansung/2150/223658/artclView.do',
 cse:'https://hansung.ac.kr/bbs/CSE/1974/223781/artclView.do', department:departmentSource, curriculum:links.regular
};
export const policyDate='2026-12-25';
export const admissionYears=Array.from({length:22},(_,i)=>2005+i);
const english=['영어커뮤니케이션 독해·작문','영어커뮤니케이션 청취·회화'];
export function cohort(entry){
 if(!admissionYears.includes(entry))throw Error('Missing cohort');
 const modern=entry>=2016, track=entry>=2017, current=entry>=2024;
 let [general,basic,areas,distribution,required,note]=
 current?[31,13,4,15,['사고와 표현',...english,'AI와 SW 기초','한성 이마기난스'],'배분이수는 4영역 이상에서 각 1과목 이상, 총 15학점 이상. 자율선택 3학점 이상. 영어 면제도 총량은 유지. 25학번 이후 상상력인재학부 대체과목과 글로벌인재학부 별도 기준 확인.']:
 entry>=2019?[28,8,3,7,['사고와 표현 또는 종전 읽기와 쓰기·발표와 토론 중 하나',...english,'코딩 첫걸음 또는 AI와 SW 기초'],'교필 8~10학점. 배분이수 3영역에서 각 1과목 이상(표상 7~9학점). 일반교양·일반선택 포함 총량을 확인하세요.']:
 track?[22,16,null,null,['상상력 이노베이터','사고와 표현 1·2',...english,'코딩 첫걸음','디자인 Thinking','삶과 꿈'],'자율교양을 포함한 최소치. 폐지·대체 과목은 해당 연도 편람을 확인하세요.']:
 modern?[24,12,null,null,['사고와 표현 I·II',...english,'소프트웨어의 이해','디자인'],'교필 12학점과 선택필수교양·일반교양 합산 12학점 이상. 기존 토대·인재교양 인정분 확인.']:
 entry>=2010?[22,10,null,null,[],'선택필수교양·일반교양 12학점 이상. 종전 교필 대체표 확인.']:
 entry>=2006?[24,12,null,null,[],'선택필수교양·일반교양 12학점 이상. 종전 교필 대체표 확인.']:
 [19,8,null,null,[],'05학번 이전 표 기준. 선택필수교양·일반교양 11학점 이상. 종전 교필 대체표 확인.'];
 return {entry,label:entry===2005?'05학번 및 이전':String(entry).slice(-2)+'학번',minTotalCredits:modern?130:140,
 minGpa:2,minPoints:modern?800:0,minGeneralCredits:general,minBasic:basic,minAreas:areas,distribution,required,note,
 transfers:{semesters:4,regularTotal:modern?130:140,bachelorEarned:modern?65:70,points:modern?400:0},
 majorSplit:track,majorPrograms:track?{'융합전공 I':[[3,15,21],[3,15,21]],'융합전공 II':[[3,15,39],[3,12,6]],'심화전공':[[3,15,60]],'창의융합대학 심화':[[3,21,54]]}:{'융합전공 I':[[39],[39]],'융합전공 II':[[57],[21]],'심화전공':[[78]]},
 sourceKeys:['graduation','liberal','handbook','major']};
}
export const changes=[
 ['트랙 변경','트랙제 3~7학기 재학생이 대상입니다. 두 트랙 모두 소속 모집단위에 있으면 1트랙 변경 예외가 있습니다. 서로 다른 모집단위를 선택한 상태에서 1트랙을 소속 밖으로 변경하면 별도 전부(과) 선발이 필요합니다. 학번별 진입 제한과 해당 학기 공지를 확인하세요.','track','transfer'],
 ['일반 전과·트랙 변경 후','변경 전 전공은 원칙적으로 일반선택으로 바뀝니다. 변경한 전공에 해당하는 기존 일반선택과 공식 상호인정 과목은 전공으로 반영됩니다. 실제 이수구분은 변경 후 종정시 누적성적에서 확인하세요. 같은 과목은 두 트랙에 중복 합산할 수 없습니다.','answer','recognition'],
 ['현재 1·2트랙 간 재배정','재학생이 두 트랙에서 모두 인정되고 성적이 확정된 전공과목을 신청기간에 선택합니다. 종정시 성적조회(누적)에서 활성화된 항목만 해당합니다. 당학기 수강 중인 과목, 교양, 일선으로 바뀌는 경우, 휴학 중에는 신청할 수 없습니다. MD는 별도 서식입니다.','assign'],
 ['교환·현장실습·IPP 등','학점인정프로그램으로 취득한 기존 전공이 변경 후 일반선택이 되면 별도 기간에 증빙과 함께 새 트랙에 심사를 신청할 수 있습니다. 주임교수 승인이 필요하며 일반 교과목에는 이 예외가 적용되지 않습니다.','recognition'],
 ['컴퓨터공학부 공통 기초','모바일소프트웨어와 빅데이터, 웹공학과 디지털콘텐츠·가상현실 조합은 동일 전공기초를 한쪽에서 이수할 수 있습니다. 다른 쪽 기초가 0이어도 각 트랙 전공 39·전필 15와 전공 합계 78은 유지됩니다.','cse']
].map(([title,summary,...sourceKeys])=>({title,summary,sourceKeys}));
export const sharedFoundation=[['모바일소프트웨어','빅데이터'],['웹공학','디지털콘텐츠·가상현실']];
export const policies={asOf:policyDate,courseYear:year,cohorts:admissionYears.map(cohort),departments,changes,evidence,sharedFoundation};
export async function syncPolicy(tx){
 await tx.$executeRaw`CREATE TABLE IF NOT EXISTS "AcademicReference" (
   revision text PRIMARY KEY, data jsonb NOT NULL, imported_at timestamptz DEFAULT now())`;
 await tx.$executeRaw`INSERT INTO "AcademicReference" (revision,data)
   VALUES (${policyDate},${JSON.stringify(policies)}::jsonb)
   ON CONFLICT (revision) DO UPDATE SET data=excluded.data,imported_at=now()
   WHERE "AcademicReference".data IS DISTINCT FROM excluded.data`;
 // A common code is evidence for review only. Never persist it as an equivalence or a grade.
 await tx.$executeRaw`CREATE OR REPLACE VIEW "CommonCourseCandidate" AS
   SELECT a.year,a.term,a.code,a.unit AS origin,b.unit AS destination,a.name,a.credits,
     a.category AS before,b.category AS after,a.source
   FROM "CourseCurriculum" a JOIN "CourseCurriculum" b
   ON (a.year,a.term,a.code,a.credits)=(b.year,b.term,b.code,b.credits)
   WHERE a.unit<>b.unit AND a.active AND b.active
    AND a.category IN ('전기','전필','전선') AND b.category IN ('전기','전필','전선')`;
 const [stats]=await tx.$queryRaw`SELECT jsonb_array_length(data->'cohorts') AS cohorts,
   jsonb_array_length(data->'departments') AS units,jsonb_array_length(data->'changes') AS policies,
   (SELECT count(DISTINCT code)::int FROM "CommonCourseCandidate" WHERE year=${year}::int) AS common
   FROM "AcademicReference" WHERE revision=${policyDate}`;
 if(stats.units!==departments.length||stats.cohorts!==admissionYears.length||!stats.common)throw Error('Academic reference validation failed');
 return stats;
}
export function mountAcademic(api,db){
 const route='/api/v1/public/academics';
 api.get(route,async(req,res)=>{
  try{
   const [result]=await db.$queryRaw`SELECT data FROM "AcademicReference" WHERE revision=${policyDate}`;
   if(!result)throw Error('No reference');
   res.set('Cache-Control','public, max-age=300').json(result.data);
  }catch{res.status(503).json({error:'학사 기준을 불러오지 못했어요.'});}
 });
 const allowed=new Set(departments.map(x=>x.unit));
 api.get(route+'/common',async(req,res)=>{
  const {from,to}=req.query;
  if(!allowed.has(from)||!allowed.has(to)||from===to)return res.status(400).json({error:'서로 다른 두 전공을 선택하세요.'});
  try{
   const rows=await db.$queryRaw`SELECT term,code,name,credits,before,after FROM "CommonCourseCandidate"
    WHERE year=${year}::int AND origin=${from} AND destination=${to} ORDER BY name,code,term`;
   res.set('Cache-Control','public, max-age=300').json({year,from,to,confirmed:false,rows});
  }catch{res.status(503).json({error:'공통 과목을 불러오지 못했어요.'});}
 });
}
