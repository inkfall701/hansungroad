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
  return s+'\n'+asset('rules.js')
 case 'src/analytics.js':
  return edit(s,'return {rows,basis,gap,retake,m,p};','return adjust12({rows,basis,gap,retake,m,p});').replace('학점·필수과목 중 낮은 값','학점과 세부 기준 중 낮은 값')
 case 'src/road-ui.js':
  return edit(s,'after.issues.find(x=>x.id===id||!old.has(key(x)))',"after.issues.find(x=>x.type!=='unverified12'&&(x.id===id||!old.has(key(x))))")
 case 'src/course-ui.js':
  s=edit(s,"남은 필수요건 ","지정 필수과목 중 미이수 ")
  return edit(s,":'모두 취득 완료'"," :(req.length?'지정 과목 취득 완료':'세부 이수 기준에서 전공기초·전공지정 학점을 확인하세요.')")
 case 'src/decision.js':
  s=edit(s,"['grad','missing','recommend']","['recommend']")
  s=edit(s,"const missing32=r=>","const missing32=r=>r.subMissing||")
  return edit(s,"${B(fav?'★ 현재 메뉴 해제':'☆ 현재 메뉴 저장','star')}",'')
 case 'src/home.js':return s+'\n;'+asset('page.js')
 case 'src/home.css':return s+'\n'+asset('style.css')
 default:return s
 }
}
