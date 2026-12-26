import {readFileSync} from 'node:fs'
const asset=n=>readFileSync(new URL(n,import.meta.url),'utf8')
export function enhance(path,s){
 if(path==='src/home.css')return s+'\n'+asset('style.css')+'\n'+asset('comparison.css')+'\n'+asset('outside.css')
 if(path==='src/home.js')return s+'\n;'+asset('views.js').replace('workspaceViews.outside=()=>{',()=>asset('outside.js')+'\nworkspaceViews.outside=()=>{').replace('function radar(model){',()=>asset('comparison.js')+'\nfunction radar(model){')
 if(path==='src/core.js')return s.replace("['activity','비교과·교외활동']","['activity','비교과 활동'],['outside','교외활동']")
 if(path==='src/workspace.js')return s
  .replace("function allView(){const p=plan(),ts=", "function allView(){const p=plan(),totals=new Map(semesterModel(p).map(r=>[r.term,r])),ts=")
  .replace("...p.leave,...(state.unverifiedGap","...totals.keys(),...p.leave,...(state.unverifiedGap")
  .replace("'배치 학점','상태'","'취득','수강 중','계획','보류','상태'")
  .replace("const a=p.entries.filter(e=>e.term===t),leave=", "const a=roadEntries(p,t),row=totals.get(t)||{},leave=")
  .replace("a.reduce((n,x)=>n+catalog[x.code].cr,0),leave?", "...['earned','ongoing','future','held'].map(k=>leave&&!row[k]?'—':String(row[k]||0)),leave?")
 if(path==='src/program-ui.js'){
  if(!s.includes('function programList()'))throw Error('Review v1.1 activity adapter')
  return s.replace("let programTab='recommend'", "let programTab='catalog'").replace(/function programList\(\).*$/m,()=>asset('activity.js'))
   .replace(/const tabs=\[\['recommend','내 진로.*?;const matchList/,"const tabs=[['catalog','전체 프로그램'],['recommend','맞춤 추천'],['favorite','관심 활동'],['planned','참여 예정'],['completed','참여 완료']];const matchList")
   .replace("['running','applying','catalog'].includes(programTab)?schedule35():programTab==='recommend'?", "['recommend','catalog','favorite'].includes(programTab)?")
   .replace(/<div class="seg" aria-label="추천 필터">.*?<\/div>/,'${statusControls11()}')
   .replace('완료 및 현재 계획에 등록된 프로그램은 추천에서 제외',"${programTab==='recommend'?'참여 완료·예정 활동 제외':'등록된 프로그램 기준'}")
   .replace("heading('비교과·교외활동'","heading('비교과 활동'")
   .replace('유효 참여 예정 포인트','참여 예정').replace('현재 작업 계획 포함 예상','계획 반영 후')
   .replace('${programThumb(x)}<div class="program-body">','<div class="program-body">')
   .replace(/<div class="small muted">\$\{esc\(x.department\)\}<\/div><div class="program-date">.*?<\/div>/,'<div class="program-date"><b>${statusProgramLabel(x)}</b> ${deadline11(x)}</div>')
   .replace("programTab=d.value;render()","if(d.value==='external'){navigate('outside');return true}programTab=d.value;render()")
 }
 return s
}
