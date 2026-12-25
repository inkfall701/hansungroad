import {department} from './curriculum.mjs'
import {departments,departmentSource} from './department-requirements.mjs'

// The plan stores names, while the handbook distinguishes historical units with
// identical names. Prefer the exact current catalog unit; never guess by substring.
export function indexDepartments(rows,units){
 const key=name=>name.replace(/트랙$/,'')
 const index=Object.create(null)
 for(const row of rows){
  const k=key(row.name)
  if(!index[k])index[k]=[]
  index[k].push(row)
 }
 for(const [k,choices] of Object.entries(index)){
  const current=choices.filter(x=>units[x.unit]===x.name)
  const matches=current.length?current:choices
  index[k]=matches.length===1?matches[0]:null
 }
 return index
}
export const directory=indexDepartments(departments,department)

// Pure function shared by the server and the portal bundle. completed contains
// only credit-bearing courses accepted by progress(), after retake resolution.
export function trackGraduation(selected,entry,month,completed,directory,source){
 const units=selected.map(name=>{
  const key=name.replace(/트랙$/,'')
  return Object.hasOwn(directory,key)?directory[key]:null
 })
 const date=typeof month==='string'&&/^20\d\d-(02|08)$/.test(month)?month:null
 const cse={V021:'V021008',V022:'V022008',V023:'V023008',V024:'V024008'}
 const it={V041:'V041008',V042:'V042009',V043:'Y040029',V044:'V044018'}
 const cs=units.map((u,i)=>u&&cse[u.unit]?i:-1).filter(i=>i>=0)
 return selected.map((track,i)=>{
  const row=units[i],unit=row?.unit
  const result={track,unit:unit||null,summary:row?.summary||'일치하는 졸업 기준이 없어요. 소속 학부에서 확인하세요.',checks:[],links:[['종합정보시스템',source]]}
  const check=(label,status,detail='')=>result.checks.push({label,status,detail})
  const link=(label,url)=>result.links.unshift([label,url])
  const find=(code,index=i)=>completed.find(c=>c.code===code&&c.owner===index)
  const course=(label,c,candidate=false)=>check(label,c?(candidate?'인정 확인':'이수 확인'):'이수 기록 없음',c?c.name+' ('+c.code+')':'')
  const capstone=(label,code,credit=find(code),candidate=false)=>{
   course(label,credit,candidate)
   if(!credit&&!candidate)result.capstoneCode=code
  }
  if(!unit){check('학부 기준','확인 필요');return result}
  if(cse[unit]){
   link('컴퓨터공학부 졸업요건','https://www.hansung.ac.kr/CSE/1564/subview.do')
   link('캡스톤·산학협력 안내','https://hansung.ac.kr/bbs/CSE/1974/223781/artclView.do')
   if(entry>=2017){
    const cap=cs.map(j=>find(cse[units[j].unit],j)).find(Boolean)
    capstone(cs.length>1?'컴퓨터공학부 캡스톤 (두 트랙 중 하나)':'해당 트랙 캡스톤',cse[unit],cap)
    if(cap)result.checks.at(-1).detail+=' · 전필은 '+selected[cap.owner]+'에만 반영'
    check('졸업작품·심사서류','학부 확인','출품 및 제출 여부는 성적으로 판단할 수 없어요.')
   }else check('작품·논문·전공 자격증 또는 입상','학부 확인','해당 학번의 심사 기준을 확인하세요.')
   if(!date||date>='2028-02'){
    const project=completed.find(c=>['V020035','V020036','V020037','V020038','V021009'].includes(c.code))
    check('산학협력 프로젝트',!date?'졸업 시기 확인':project?'교과 이수 확인':'증빙 확인',
      (project?project.name+' 이수 · ':'')+'2028년 2월 졸업부터 적용. 지정 교과·산학 프로그램·재학 중 취업 등의 인정 서류를 확인하세요.')
   }
  }else if(it[unit]){
   link('IT융합공학부 졸업요건','https://hansung.ac.kr/bbs/Engineering/1544/2419/artclView.do?layout=unknown')
   link('학부 서류 안내 (2027년 2월)','https://www.hansung.ac.kr/bbs/Engineering/1543/226627/artclView.do')
   if(entry>=2017){
    const cap=find(it[unit])
    capstone('트랙 캡스톤 이수 기록',it[unit],cap,unit==='V043')
    check(cap?'최종보고서 제출':'미수강 대안','학부 확인',cap?'수강 학년·학기와 보고서 제출 여부를 확인하세요.':'전국 규모 전공 경진대회 수상 보고 또는 논문 게재·발표 증빙을 확인하세요.')
    if(['V043','V044'].includes(unit))check('폐지 트랙 예외','개설 여부 확인','해당 연도 캡스톤 미개설 시 전공학점과 성적증명서로 심사 가능한지 졸업 학기 공지를 확인하세요.')
   }else check('학부제·트랙제 전환 여부','학부 확인')
  }else if(unit==='R01E'){
   capstone('스마트도시 캡스톤디자인','R01E001')
   check('어학·자격 및 대체 인정','학부 확인')
  }else if(['T02B','T02C'].includes(unit)){
   check(i===0?'졸업전시 및 공모전 출품 1회 이상':'졸업전시 또는 졸업 포트폴리오','증빙 확인')
   const codes=unit==='T02B'?['T02B017','T02B019']:['T02C016','T02C017']
   const design=codes.map(code=>find(code)).filter(Boolean)
   if(design.length)check('종합설계 이수 기록','인정 확인',design.map(c=>c.name).join(' · '))
  }else if(['T022','T029'].includes(unit)){
   check('공모전 참가 1회 이상','참가 증빙 확인')
   check('졸업작품 제작·전시 평가','학부 확인')
  }else if(['R019','R01A','R01B','R01G'].includes(unit)){
   check('어학·평점 합산 또는 인정 자격증','증빙 확인')
  }else if(['P011','P012','P01B'].includes(unit)){
   check('글로벌캠프·TOEIC','증빙 확인',entry>=2024?'포트폴리오 5점 확인':'공인시험 3회 확인')
  }else if(['V036','V037'].includes(unit)){
   const design=unit==='V036'
   link('트랙 졸업요건','https://hansung.ac.kr/Engineering/'+(design?'4934':'4941')+'/subview.do')
   course(design?'창의적 기계설계':'로봇공학기초',find(design?'CTE0005':'CTE0027'))
   capstone('해당 트랙 캡스톤',unit+'002')
   const count=completed.filter(c=>c.owner===i).length
   check('트랙 이수 과목',count+' / 13과목','2~3학년 지정 5과목 중 4과목 이수 여부는 학부 확인이 필요해요.')
  }else if(['V031','V032','K181'].includes(unit)){
   course('전자종합설계프로젝트',find('V030046'))
   check('작품 출품 또는 인정 공모전 입상','학부 확인','수상 실적은 교수회의 인정이 필요해요.')
  }else if(unit==='V035'){
   course('시스템반도체 또는 SoC 캡스톤',find('V030068')||find('V030065'))
   check('이수 연도·학기 기준','학부 확인')
  }else if(unit==='Y030'){
   link('AI응용학과 졸업요건','https://hansung.ac.kr/CreCon/2781/subview.do')
   if(!date||date>='2027-02')course('인공지능 캡스톤 (예외 확인)',find('Y030028'))
   if(entry>=2025)course('기업연계 프로젝트 관련 교과',find('Y030035')||find('Y030033'),true)
   check('졸업인증','학부 확인','인정 대회 참여·어학·논문 중 하나를 증빙하세요.')
  }else if(unit==='Y070'){
   link('창업트랙 안내 및 교과구성(안)','https://www.hansung.ac.kr/bbs/hansung/143/79644/download.do')
   for(const [code,name] of [['001','AI창업의 이해와 전략'],['004','스타트업 사례분석'],['006','AI활용 스타트업 사업기획'],['008','실전형 AI 활용'],['010','AI응용 창업 프로젝트'],['014','AI심화 창업 프로젝트']])course(name,find('Y070'+code))
   check('확정 교육과정·추가 심사','학부 확인')
  }else check('학부별 심사·증빙','확인 필요')
  return result
 })
}

export function browserGraduation(){
 return 'const directory='+JSON.stringify(directory)+',departmentSource='+JSON.stringify(departmentSource)+';\n'+trackGraduation.toString()
}
