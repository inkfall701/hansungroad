import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {previousAssignments} from './academic-history.mjs'

const {departments,audit}=JSON.parse(readFileSync(new URL('recheck.json',import.meta.url),'utf8'))
const {followUp,springRows,guidance,enrollmentNotes}=JSON.parse(readFileSync(new URL('handbook-supplement.json',import.meta.url),'utf8'))
export {enrollmentNotes}
export const departmentalNotes={
 ...departments,
 V035:{url:'https://hansung.ac.kr/bbs/Engineering/1557/222699/artclView.do',
  text:'전공 39학점(기초 3, 필수 15, 선택 21). 2026년부터 전자종합설계와 별도로 1학기 시스템반도체캡스톤디자인을 이수하고, 놓친 경우 2학기 SoC캡스톤디자인을 이수합니다. 전국 경진대회 수상 대체는 교수회의 결정이 필요합니다. 변경 전에 충족한 요건에는 소급하지 않습니다.'},
 P01C:{url:'https://hansung.ac.kr/HmnArt/5618/subview.do',
  text:'2025년 3월 개정 내규 기준으로 졸업시험 3과목을 선택하고 70점 이상을 받아야 합니다. 디지털인문정보학과 두 트랙을 함께 이수하면 두 트랙에서 총 4과목을 봅니다. 자격증·공인점수 및 비교과 대체 범위는 학과 기준표에서 확인하세요.'},
 T022:{order:2,url:'https://www.hansung.ac.kr/bbs/hansung/2150/220890/artclView.do',
  text:'제2트랙 안내입니다. 2~4학년 중 공모전에 한 번 이상 지원하고 트랙 주임교수의 승인을 받아야 합니다. 별도로 이 트랙 졸업전시 참여, 제1트랙 전시 도록, 제2트랙 포트폴리오, 공모전 수상 중 하나를 택해 기간 안에 증빙하세요.'},
 V036:{url:'https://hansung.ac.kr/Engineering/4934/subview.do',
  text:'트랙 안내에는 13과목(39학점) 이상, 1학년 창의적기계설계, 2~3학년 필수 5과목 중 4과목 이상, 4학년 기계시스템디자인캡스톤디자인·졸업논문이 명시돼 있습니다. AI로봇융합트랙의 지정 과목은 학부에 확인하세요.'}
}

for(const [unit,note] of Object.entries(guidance)){
 if(departmentalNotes[unit])departmentalNotes[unit]={...departmentalNotes[unit],additional:note}
 else departmentalNotes[unit]=note
}

function assignment(year,term,unit,code,curriculum){
 if(year===2026){
  const ref=curriculum.courses[code]?.find(([t,u])=>t===term&&u===unit)
  return ref?[ref[2],ref[3],ref[4],ref[6]]:null
 }
 const old=previousAssignments(code)?.find(r=>r.year===year&&r.term===term&&r.unit===unit)
 return old?[old.name,old.category,old.credits,old.active]:null
}
const canonical=s=>s.normalize('NFKC').replace(/[^가-힣a-z0-9]/gi,'').toLowerCase()
function matchesSection(row,sections){
 return sections.some(([t,k,,label,time,units])=>{
  if(t!=='SPRING'||k!==row.code||label!==row.section||!units.includes(row.unit))return false
  if(!row.time)return row.unit==='D142'&&k==='R011008'&&label==='A'
  const periods=time.match(/[월화수목금토일]\d+M?~\d+M?/g)??[]
  return row.time.split(',').every(p=>periods.includes(p))
 })
}

// A row is scoped to the exact semester and destination unit. Keep the printed
// category separate from the registrar category, including when they conflict.
export function indexHandbooks(archive,spring,curriculum,sections){
 const crossIndex=new Map(),handbooks=[],seen=new Set(),published=new Set()
 const recheck={reviewed:0,resolved:0,remaining:0,byIssue:{category:0,missing:0,inactive:0}}
 const second={reviewed:0,resolved:0,remaining:0,byIssue:{category:0,missing:0,inactive:0}}
 const counts={batchListed:0,batchReview:0,additionalListed:0,additionalReview:0,
  followUp:second,supplementListed:0,referenceOnly:0,guidanceUpdates:Object.keys(guidance).length,
  enrollmentNotes:Object.keys(enrollmentNotes).length,
  totalListed:0,totalReview:0,byTerm:{},recheck,departmentalNotes:Object.keys(departmentalNotes).length}
 const current={year:2026,term:'SPRING',pageBase:spring.pageBase,offset:0,rows:spring.recognition,
  review:spring.disputed.map(r=>[...r,'disputed']),added:[],addedReview:[]}
 for(const book of [...archive,current].sort((a,b)=>b.year-a.year||a.term.localeCompare(b.term))){
  const {year,term,pageBase,offset,rows,review,added,addedReview}=book
  const id=year+'-'+term
  if(!Number.isInteger(year)||year<2017||year>2026||!['SPRING','FALL'].includes(term)||
    counts.byTerm[id]||offset!==(year===2021?3:0)||
    !/^https:\/\/(?:www\.hansung\.ac\.kr\/bbs\/hansung\/\d+\/\d+\/download\.do|learn\.hansung\.ac\.kr\/pluginfile\.php\?file=[\w%.+-]+\.pdf)$/.test(pageBase))
   throw Error('Invalid handbook '+id)
  const listed=[],pending=[],references=[],rechecked=[],referenceOnly=[],supplement=[]
  for(const [originalStatus,entries] of [['listed',rows],['review',review],['listed',added],['review',addedReview]]){
   for(const [unit,code,category,page,issue,sourceName] of entries){
    const key=[id,unit,code].join(':')
    if(seen.has(key)||!/^[A-Z0-9]{4}$/.test(unit)||!/^[A-Z0-9]{7}$/.test(code)||
      !['전선','전필','전기'].includes(category)||!Number.isInteger(page)||page<=0)throw Error('Invalid handbook row '+key)
    seen.add(key)
    const value=assignment(year,term,unit,code,curriculum)
    references.push(value)
    const [name,cat,credits,active]=value??[]
    const problem=!value?'missing':!active?'inactive':cat!==category?'category':sourceName&&sourceName!==name?'title':null
    let publishedCode=code,status=originalStatus
    if(status==='listed'){
     if(problem||issue||!name||name==='null'||name==='과목명 확인 필요'||!(credits>0))throw Error('Stale listing '+key)
     listed.push([unit,code,category,page,name,credits])
    }else{
     if(!problem||(issue!==problem&&issue!=='disputed'))throw Error('Review changed '+key)
     const check=audit[key]
     if(!check||check.page!==page||check.issue!==problem||check.category!==category||!check.note)
      throw Error('Recheck handbook review '+key)
     recheck.reviewed++
     // Preserve the original catalog hash and only publish the specific identity corroborated in both sources.
     if(check.corrected){
      const next=check.corrected
      const rows=curriculum.courses[next]?.filter(([t,u])=>t===term&&u===unit)??[]
      const slots=sections.filter(([t,c,,,,units])=>t===term&&c===next&&units.includes(unit))
      if(key!=='2026-SPRING:T026:TO28014'||next!=='T028014'||rows.length!==1||
        rows[0][2]!==check.expected||rows[0][3]!==category||rows[0][4]!==3||!rows[0][6]||
        slots.length!==2||!['A','B'].every((s,i)=>slots.some(([,,mode,label,time])=>
         mode==='주'&&label===s&&time===['창의관604 화2~4M','창의관604 화6~8M'][i])))
       throw Error('Recheck handbook correction '+key)
      publishedCode=next
      listed.push([unit,next,category,page,check.expected,3])
      status='listed'
     }else if(check.checkPage){
      if(id!=='2021-FALL'||problem!=='title'||check.expected!==name||check.sourceName!==sourceName||
        !active||category!==cat||credits!==3)throw Error('Recheck handbook title '+key)
      listed.push([unit,code,category,page,name,credits])
      status='listed'
     }else{
      const reason={missing:'해당 소속 편성표에 같은 코드 없음',inactive:'편성표 비운영',category:'편성표 '+cat}[problem]
      if(!reason)throw Error('Unclassified review '+key)
      pending.push([unit,code,category,page,sourceName||name||'',reason])
      recheck.byIssue[problem]++
     }
     if(status==='listed')recheck.resolved++
     else recheck.remaining++
     const record={...check,unit,originalCode:code,code:publishedCode,status}
     if(status==='review'){
      const decision=followUp[key]
      const observed=!value?null:!active?'비운영':cat
      if(!decision?.note||decision.expected!==observed)throw Error('Follow-up changed '+key)
      const classes=year===2026?sections.filter(([t,k])=>t===term&&k===code)
       .map(([,,mode,label,time,units])=>({mode,label,time,units})):null
      record.followUp={...decision,issue:problem,classes}
      second.reviewed++
      second.remaining++
      second.byIssue[problem]++
     }
     rechecked.push(record)
    }
    const resultKey=[id,unit,publishedCode].join(':')
    if(published.has(resultKey))throw Error('Duplicate corrected row '+resultKey)
    published.add(resultKey)
    if(!crossIndex.has(publishedCode))crossIndex.set(publishedCode,[])
    crossIndex.get(publishedCode).push({unit,category,page,year,term,status})
   }
  }
  if(book!==current){
   if(createHash('sha256').update(JSON.stringify(references)).digest('hex')!==book.catalogHash)
    throw Error('Recheck handbook against curriculum '+id)
   counts.batchListed+=rows.length
   counts.batchReview+=review.length
   counts.additionalListed+=added.length
   counts.additionalReview+=addedReview.length
  }
  // Keep the frozen catalog and audit above reproducible. Extra rows have their own evidence.
  if(term==='SPRING')for(const row of springRows.filter(x=>x.year===year)){
   const {unit,code,category,page,title,credits,reason}=row
   const key=[id,unit,code].join(':')
   if(seen.has(key)||published.has(key)||!Number.isInteger(page)||page<1||!title||
      !/^[A-Z0-9]{4}$/.test(unit)||!/^[A-Z0-9]{7}$/.test(code)||!['전선','전필'].includes(category))
    throw Error('Duplicate or invalid supplement '+key)
   published.add(key)
   const [name,cat,q,active]=assignment(year,term,unit,code,curriculum)??[]
   const status=reason?'referenceOnly':'listed'
   if(reason){
    referenceOnly.push([unit,code,category,page,title,reason])
    counts.referenceOnly++
   }else{
    if(!active||!name||canonical(name)!==canonical(title)||category!==cat||q!==credits||credits!==3||
       (year===2026&&!matchesSection(row,sections))||(unit==='D142'&&!row.limit))
     throw Error('Recheck supplement '+key)
    listed.push([unit,code,category,page,name,credits])
    counts.supplementListed++
   }
   supplement.push({...row,status,catalogCategory:cat??null,catalogName:name??null})
   if(!crossIndex.has(code))crossIndex.set(code,[])
   crossIndex.get(code).push({unit,category,page,year,term,status})
  }
  counts.byTerm[id]={listed:listed.length,review:pending.length}
  counts.totalListed+=listed.length
  counts.totalReview+=pending.length
  handbooks.push({year,term,pageBase,offset,listed,review:pending,rechecked,referenceOnly,supplement})
 }
 if(second.reviewed!==Object.keys(followUp).length||counts.referenceOnly+counts.supplementListed!==springRows.length||
    recheck.reviewed!==Object.keys(audit).length||recheck.remaining!==counts.totalReview)
  throw Error('Incomplete handbook recheck')
 return {handbooks,crossIndex,counts}
}
