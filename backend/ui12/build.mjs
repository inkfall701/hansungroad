import {browserProgress} from '../guide.mjs'
import {statusOf} from '../programs.mjs'
import {offering13,enrollmentKey13,visibleTerm13} from './eligibility.mjs'
import {readFileSync} from 'node:fs'
import {weeklyBrowser29} from './weekly-model.mjs'
const asset=name=>readFileSync(new URL(name,import.meta.url),'utf8')
function edit(s,from,to){
 if(!s.includes(from))throw Error('V1.3 UI integration needs review: '+from)
 return s.replace(from,()=>to)
}
// Delimit changes to the team's bundled frontend. Fail loudly on upstream layout changes.
function replaceBlock(s,start,end,replacement){
 const a=s.indexOf(start), b=end?s.indexOf(end,a+start.length):s.length
 if(a<0||b<=a)throw Error('Review v1.3 adapter: '+start)
 return s.slice(0,a)+replacement+s.slice(b)
}
export function apply12(path,s){
 switch(path){
 case 'src/core.js':
  // Older drafts always changed the second track.
  s=edit(s,"simType='track',simTrack=", "simType='track',simSlot=1,simTrack=")
  s=s.replaceAll('active:state.active,simType,simTrack','active:state.active,simType,simSlot,simTrack')
  s=edit(s,'({simType,simTrack,simTerm','simSlot=uiSaved.simSlot===0?0:1;({simType,simTrack,simTerm')
  s=edit(s,'<label>제2트랙 변경</label><select id="simtrack">',`<label for="simslot">변경할 트랙</label><select id="simslot">\${p.tracks.map((name,i)=>'<option value="'+i+'" '+(i===simSlot?'selected':'')+'>제'+(i+1)+'트랙 · '+esc(trackNames[name]||name)+'</option>').join('')}</select></div><div class="field"><label for="simtrack">새 트랙</label><select id="simtrack">`)
  s=edit(s,'현재: ${esc(trackNames[p.tracks[1]])} · 가상 트랙','제${2-simSlot}트랙 · ${esc(trackNames[p.tracks[1-simSlot]]||p.tracks[1-simSlot])} 유지')
  s=edit(s,"else if(id==='simtrack')","else if(id==='simslot'){simSlot=e.target.value==='0'?0:1;invalidateSim();render();$('simslot')?.focus({preventScroll:true})}else if(id==='simtrack')")
  s=edit(s,"b.tracks=[p.tracks[0],tr];b.name=p.name+' · '+tr","b.tracks[simSlot]=tr;b.name=p.name+' · 제'+(simSlot+1)+'트랙 '+tr")
  s=edit(s,"actual?'시연 취득 기준 충족':met?'계획상 충족 예상'","actual?'학점 기준 도달 · 세부 요건 확인':met?'계획 학점 도달 · 세부 요건 확인'")
  s=edit(s,'if(!x.ongoing&&c.season',`if(!x.ongoing&&c.cr&&availability12(c.id,x.term))why.push(['unverified12',availability12(c.id,x.term)+' · 예상 학점 제외']);if(!x.ongoing&&!record12(c.id)?.assignments&&c.season`)
  s=edit(s,'function metrics(p){','function originalMetrics121(p){')
  s=edit(s,'const entries=[...p.entries].sort','normalizeDone121(p,done);const entries=[...p.entries].sort')
  s=edit(s,'return {done,current,proposed,accepted,held,pending,issues};','normalizePlans121(done,accepted,held,issues);return {done,current,proposed,accepted,held,pending,issues};')
  return [browserProgress(),offering13,enrollmentKey13,visibleTerm13].join('\n')+'\n'+s+'\n'+asset('rules.js')+'\n'+asset('sync.js')
 case 'src/analytics.js':
  s=edit(s,'const desc=r.required?`필수 ${r.doneRequired}/${r.required.length}개`:', 'const desc=r.track?majorText(r):')
  s=edit(s,'r.required?`<small>필수 ${r.doneRequired}/${r.required.length}개 완료 · 예상 ${r.expectedRequired}개</small>`','r.track?`<small>${majorText(r)}${r.major?" · 계획 포함 "+r.major.expected+"학점":""}</small>`')
  s=edit(s,'트랙 달성률은 인정학점·필수과목 완료율 중 낮은 값','트랙 달성률은 전공학점 기준 · 별도 심사는 졸업요건에서 확인')
  s=edit(s,"rows.some(r=>r.unknown)?'확인 필요':'요건 부족'","rows.some(r=>r.unknown)?'확인 필요':rows.some(r=>r.status==='부족')?'요건 부족':'학부 심사 확인'")
  s=edit(s,"row[key]+=c.cr;","row[key]+=key==='earned'?(m.audit.done.get(code)?.credit??c.cr):c.cr;")
  s=edit(s,'Math.floor(n)','(n>=100?100:Math.min(99.9,Math.round(n*10)/10))')
  s=edit(s,"add('general','교양학점',earnedGen","add('general','교양학점',m.confirmed121?.general??earnedGen")

  s=s.replaceAll('rows.every(r=>r.actualRatio===100)',"rows.every(r=>r.status==='취득 충족')").replaceAll('rows.every(r=>r.projectedRatio===100)',"rows.every(r=>['취득 충족','계획상 충족'].includes(r.status))")
  return edit(s,'return {rows,basis,gap,retake,m,p};','return adjust12({rows,basis,gap,retake,m,p});').replace('학점·필수과목 중 낮은 값','학점 비율 표시 · 세부 기준은 판정에 별도 반영')
 case 'src/road-ui.js':
  return edit(s,'after.issues.find(x=>x.id===id||!old.has(key(x)))',"after.issues.find(x=>x.type!=='unverified12'&&(x.id===id||!old.has(key(x))))")
 case 'src/course-ui.js':
  return replaceBlock(s,'function progressMark(s){',null,asset('history.js'))
 case 'src/workspace.js':
  s='let records13=false;\n'+s
  s=replaceBlock(s,'function missingView(){','function simView(){',"function missingView(){return heading('내게 맞는 과목 찾기','')}\n")
  s=edit(s,"history:()=>historyView()","history:()=>records13?historyView():trackCourseView()")
  return edit(s,"case 'trackfilter':trackCourseFilter=d.value;","case 'trackfilter':trackGroupFilter='all';")
 case 'src/career.js':
  return replaceBlock(s," for(const id of ['track','history','confirm'])"," for(const id of ['recommend','activity']",asset('tabs.js'))
 case 'src/program-ui.js':
  s=replaceBlock(s,'const programStatus=', 'function programCanPlan(', 'const programStatus='+statusOf.toString()+';\n')
  s=edit(s,"['snapshot-open','upcoming'].includes(programStatus(x))","programStatus(x)==='snapshot-open'")
  s=edit(s,"EXTERNAL_CATEGORIES.map(x=>[esc(x),'공식 포털에서 인정 조건 및 증빙 확인'])","EXTERNAL_CATEGORIES.map(x=>[esc(x),recognition13(x)])")
  s=edit(s,'href="https://hsportal.hansung.ac.kr/" target="_blank" rel="noopener noreferrer">공식 인정 안내','href="https://hsportal.hansung.ac.kr/ko/certificate/national" target="_blank" rel="noopener noreferrer">공식 인정 안내')
  return s+'\n'+asset('links.js')
 case 'src/decision.js':
  s=edit(s,"m.m.audit.issues.length?' · 충돌 확인':m.rows.some(missing32)","!m.m.audit.issues.length&&m.rows.some(missing32)")
  s=edit(s,"'계획 후 남은 전필':basis?names32(left32(requirementModel(p)))","'계획 후 남은 전필':basis?remainingMajor(rows)")
  s=s.replaceAll('rows.every(r=>r.projectedRatio===100)',"rows.every(r=>['취득 충족','계획상 충족'].includes(r.status))").replaceAll("r.actualRatio===100?'충족 완료':r.projectedRatio===100?", "r.status==='취득 충족'?'충족 완료':r.status==='계획상 충족'?")
  s=replaceBlock(s,'function rank32(', 'const kinds32=', '')
  s=replaceBlock(s," if(k==='pick'||k==='category')"," if(k==='put')",'')
  s=edit(s,"const missing32=r=>","const missing32=r=>r.subMissing||")
  return edit(s,"${B(fav?'★ 현재 메뉴 해제':'☆ 현재 메뉴 저장','star')}",'')
 case 'src/home.js':
  s=edit(s,"else if(!r.required?.length)note.textContent=","else if(r.track)note.textContent=majorText(r,projected);else if(!r.required?.length)note.textContent=")
  s=edit(s,'트랙은 학점과 필수과목 중 낮은 달성률을 표시해요.','전공학점 달성률과 전필 학점을 표시해요. 별도 심사는 졸업요건에서 확인하세요.')
  return s+'\n;'+asset('page.js')+'\n;'+asset('motion.js')+'\n;'+weeklyBrowser29()+'\n;'+asset('weekly.js')
 case 'src/home.css':return s+'\n'+asset('style.css')+'\n'+asset('motion.css')+'\n'+asset('weekly.css')
 default:return s
 }
}
