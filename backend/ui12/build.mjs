import {browserProgress} from '../guide.mjs'
import {readFileSync} from 'node:fs'
const asset=name=>readFileSync(new URL(name,import.meta.url),'utf8')
function edit(s,from,to){
 if(!s.includes(from))throw Error('V1.2 UI integration needs review: '+from)
 return s.replace(from,()=>to)
}
export function apply12(path,s){
 switch(path){
 case 'src/core.js':
  s=edit(s,'if(!x.ongoing&&c.season',`if(!x.ongoing&&c.cr&&availability12(c.id,x.term))why.push(['unverified12',availability12(c.id,x.term)+' · 예상 학점 제외']);if(!x.ongoing&&!record12(c.id)?.assignments&&c.season`)
  s=edit(s,'function metrics(p){','function originalMetrics121(p){')
  s=edit(s,'const entries=[...p.entries].sort','normalizeDone121(p,done);const entries=[...p.entries].sort')
  s=edit(s,'return {done,current,proposed,accepted,held,pending,issues};','normalizePlans121(done,accepted,held,issues);return {done,current,proposed,accepted,held,pending,issues};')
  return browserProgress()+'\n'+s+'\n'+asset('rules.js')+'\n'+asset('sync.js')
 case 'src/analytics.js':
  s=edit(s,"row[key]+=c.cr;","row[key]+=key==='earned'?(m.audit.done.get(code)?.credit??c.cr):c.cr;")
  s=edit(s,'Math.floor(n)','(n>=100?100:Math.min(99.9,Math.round(n*10)/10))')
  s=edit(s,"add('general','교양학점',earnedGen","add('general','교양학점',m.confirmed121?.general??earnedGen")

  s=s.replaceAll('rows.every(r=>r.actualRatio===100)',"rows.every(r=>r.status==='취득 충족')").replaceAll('rows.every(r=>r.projectedRatio===100)',"rows.every(r=>['취득 충족','계획상 충족'].includes(r.status))")
  return edit(s,'return {rows,basis,gap,retake,m,p};','return adjust12({rows,basis,gap,retake,m,p});').replace('학점·필수과목 중 낮은 값','학점 비율 표시 · 세부 기준은 판정에 별도 반영')
 case 'src/road-ui.js':
  return edit(s,'after.issues.find(x=>x.id===id||!old.has(key(x)))',"after.issues.find(x=>x.type!=='unverified12'&&(x.id===id||!old.has(key(x))))")
 case 'src/course-ui.js':
  s=edit(s,"남은 필수요건 ","지정 필수과목 중 미이수 ")
  return edit(s,":'모두 취득 완료'"," :(req.length?'지정 과목 취득 완료':'세부 이수 기준에서 전공기초·전공지정 학점을 확인하세요.')")
 case 'src/decision.js':
  s=s.replaceAll('rows.every(r=>r.projectedRatio===100)',"rows.every(r=>['취득 충족','계획상 충족'].includes(r.status))").replaceAll("r.actualRatio===100?'충족 완료':r.projectedRatio===100?", "r.status==='취득 충족'?'충족 완료':r.status==='계획상 충족'?")
  s=edit(s,"['grad','missing','recommend']","['recommend']")
  s=edit(s,"const missing32=r=>","const missing32=r=>r.subMissing||")
  return edit(s,"${B(fav?'★ 현재 메뉴 해제':'☆ 현재 메뉴 저장','star')}",'')
 case 'src/home.js':return s+'\n;'+asset('page.js')
 case 'src/home.css':return s+'\n'+asset('style.css')
 default:return s
 }
}
