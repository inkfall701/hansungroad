function existingActivityButton39(){
 const p=plan()
 const canAdd=C.some(c=>!c.cr&&!PROGRAM_BY_ID[c.id]&&(!c.tracks.length||c.tracks.some(k=>p.tracks.includes(k)))&&
  !p.entries.some(e=>e.code===c.id&&!['failed','cancelled'].includes(status(e)))&&
  !state.history.some(e=>e.code===c.id&&['doing','done'].includes(e.status)))
 return canAdd?btn('기존 활동을 계획에 추가','add','sm','data-term="'+state.profile.current+'"'):''
}
let status11='any'
const statusControls11=()=>{
 const choices=[['any','전체'],['open','모집 중'],['soon','마감 임박 · 7일 이내'],['running','운영 중']]
 if(programTab!=='recommend')choices.push(['closed','모집 종료'])
 return '<label class="filter11">모집 상태 <select id="status11">'+programOptions(choices,status11)+'</select></label>'
}
document.addEventListener('change',e=>{
 if(e.target.id!=='status11')return
 programSearch=$('programsearch').value.trim()
 status11=e.target.value
 render()
 $('status11').focus()
})
function day11(time){return new Date(time+32400000).toISOString().slice(0,10)}
function deadline11(x){
 if(programStatus(x)!=='snapshot-open'||!Number.isFinite(Date.parse(x.end)))return ''
 const d=(Date.parse(day11(Math.min(Date.parse(x.end),Date.parse(x.last))))-Date.parse(day11(Date.now())))/86400000
 return d===0?'오늘 마감':'D-'+d
}
function programList(){
 const job=job35(plan()),missing=Math.max(0,demoRules.points-metrics(plan()).points)
 return PROGRAMS.filter(x=>{
  const s=programStatus(x),open=s==='snapshot-open'
  if(programTab==='catalog'&&status11!=='closed'&&s==='closed')return false
  if(programTab==='recommend'&&(!open||!programCanPlan(x)))return false
  if(programTab==='favorite'&&!favorites().includes(x.id))return false
  if(status11==='open'&&!open||status11==='soon'&&!(open&&Math.min(Date.parse(x.end),Date.parse(x.last))-Date.now()<=604800000)||
    status11==='running'&&!(Date.parse(x.first)<=Date.now()&&Date.now()<=Date.parse(x.last))||status11==='closed'&&s!=='closed')return false
  return (programCategory==='all'||x.category===programCategory)&&(programPoints==='all'||x.points>=Number(programPoints))&&
    [x.name,x.department,x.category,...x.tags].join(' ').toLowerCase().includes(programSearch.toLowerCase())
 }).map(x=>{
  const rank=programRank(x,state.profile,missing)
  const hit=job?.job[2].test([x.name,...x.tags].join(' '))
  return {...x,...rank,hit,score:rank.score+(hit?80:0)}
 }).filter(x=>programTab!=='recommend'||x.hit||x.matches.length||x.hits.length||!x.tracks.length)
 .sort((a,b)=>(programSort==='deadline'?String(a.end).localeCompare(String(b.end)):programSort==='points'?b.points-a.points:programSort==='latest'?String(b.start).localeCompare(String(a.start)):0)||b.score-a.score||a.id.localeCompare(b.id))
}
