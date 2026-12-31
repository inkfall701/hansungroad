// Only whitelisted fields survive review. Never put clipboard/file contents into drafts.
const transferFields134={
 pentry:['입학연도','입학년도','입학년','입학일자','입학일'],pcollege:['단과대학','입학단과대학','대학'],
 punit:['입학소속','학부','학과','학부(과)','모집단위','학부/학과','소속학과'],
 pc91shift:['주야','주야간','주/야','수업구분'],ptrack1:['1트랙','제1트랙','1전공','제1전공','주전공'],
 ptrack2:['2트랙','제2트랙','2전공','제2전공','복수전공'],pcalyear:['현재연도','현재년도','현재학년도'],
 pcalsem:['현재학기','현재학기구분'],pcurrent:['현재학년·학기','학년학기','학년/학기','현재학년학기']
}
const courseFields134={
 year:['연도','년도','학년도','수강년도','수강연도','이수년도','이수연도','개설년도'],
 term:['학기','수강학기','이수학기','개설학기','년도학기','학년도학기','연도학기','년도/학기'],
 code:['학수번호','과목번호','교과목코드','과목코드','교과목번호','교과목학수번호','교과코드','학수코드','교과목학수번호(분반)'],
 name:['과목','강좌명','교과목명','교과목','과목명','교과목명(국문)','국문과목명'],
 credit:['학점','취득학점','신청학점','이수학점'],grade:['등급','성적','평가','평점등급','성적등급','취득성적','이수결과','상태','수강상태']
}
const compact134=x=>String(x??'').normalize('NFKC').trim().replace(/\s+/g,'').toUpperCase()
function table134(raw){
 if(!raw.trim())throw Error('복사한 표를 붙여넣거나 CSV·TSV 파일을 선택하세요.')
 if(raw.length>300000||raw.includes('\0'))throw Error('텍스트 표를 30만 자 이내로 나눠서 가져오세요.')
 const delim=raw.includes('\t')?'\t':','
 const lines=[]
 for(const line of raw.replace(/^\uFEFF/,'').split(/\r\n?|\n/)){
  if(!line.trim())continue
  const row=[]
  let value='',quoted=false
  for(let i=0;i<line.length;i++){
   const c=line[i]
   if(c==='"'&&(quoted||!value)){
    if(quoted&&line[i+1]==='"'){value+='"';i++}
    else quoted=!quoted
   }else if(!quoted&&c===delim){row.push(value.trim());value=''}
   else value+=c
  }
  if(quoted)throw Error('따옴표나 줄바꿈이 잘못된 행이 있어요. 표를 다시 복사하세요.')
  row.push(value.trim())
  lines.push(row)
  if(lines.length>500||row.length>90)throw Error('한 번에 500행, 90열까지 확인할 수 있어요.')
 }
 return lines
}
function columns134(row,fields){
 const keys=row.map(x=>compact134(x).replace(/[：:]$/,''))
 const out={}
 for(const [field,names] of Object.entries(fields)){
  const n=keys.findIndex(s=>names.includes(s))
  if(n>=0)out[field]=n
 }
 return out
}
function semester134(value){
 const term=compact134(value).replace(/학년도|학기|계절|정규/g,'')
 if(['1','01','봄','1.0'].includes(term))return 1
 if(['2','02','가을','2.0'].includes(term))return 2
 if(['하계','여름','1.5'].includes(term))return 1.5
 if(['동계','겨울','2.5'].includes(term))return 2.5
 return null
}
function profile134(raw){
 const lines=table134(raw),values=new Map()
 const add=(id,value)=>{
  if(!value||value.length>70)return
  let v=value.trim()
  if(id==='pentry'||id==='pcalyear')v=/^(20\d\d)(?:[년.\/-].*)?$/.exec(v)?.[1]
  if(id==='pcalsem')v=semester134(v)
  if(id==='pc91shift')v=({주:'주간',야:'야간'})[v]||v
  if(id==='pcurrent'){
   const hit=compact134(v).match(/^([1-7])(?:학년|[-/.])(.+)$/)
   v=hit&&semester134(hit[2])?(Number(hit[1])-1)*2+semester134(hit[2]):null
  }
  if(v)values.set(id,values.has(id)&&values.get(id)!==String(v)?null:String(v))
 }
 for(let i=0;i<lines.length;i++){
  const row=lines[i].flatMap(v=>v.split(/\s*[:：]\s*/))
  const map=columns134(row,transferFields134)
  const stacked=Object.values(map).some(n=>Object.values(map).includes(n+1))||row.length===1
  for(const [id,n] of Object.entries(map))add(id,stacked?lines[i+1]?.[n]:row[n+1])
  if(stacked&&Object.keys(map).length)i++
 }
 return [...values].filter(([,v])=>v).map(([id,value])=>({id,label:transferFields134[id][0],value}))
}
function courseRows134(raw,fallback=''){
 const lines=table134(raw),names=new Map(),codes=new Map(),seen=new Map(),rows=[]
 const records=typeof campusStore!=='undefined'?campusStore.real.values():Object.values(catalog)
 for(const row of records){
  const code=row.code||row.id,c=catalog[code]
  if(!c||!c.cr||row.kind==='PROGRAM')continue
  codes.set(compact134(code),code)
  const name=compact134(c.name)
  names.set(name,names.has(name)?null:code)
 }
 let header=null
 for(const line of lines){
  const cols=columns134(line,courseFields134)
  if('code' in cols||'name' in cols){header=cols;continue}
  if(!header)continue
  const field=k=>line[header[k]]||''
  let y=field('year').replace(/년(?:도)?$/,'').trim(),t=field('term')
  const date=compact134(t).match(/^(20\d\d)(?:학년도|년|[-./])?(.+)$/)
  if(date){if(y&&y!==date[1])y='?';else y=date[1];t=date[2]}
  const chosen=Number(fallback)
  const term=y&&t?(/^20\d\d$/.test(y)&&semester134(t)?calendarSlot(+y,semester134(t)):null):
   chosen&&(!y||String(year12(chosen))===y)&&(!t||semester134(t)===(chosen-1)%2+1)?chosen:null
  const id=compact134(field('code')),name=compact134(field('name'))
  const code=id?(codes.get(id)||codes.get(id.replace(/[-(]\d{1,3}\)?$/,''))):names.get(name)
  const c=code&&catalog[code],grade=compact134(field('grade'))
  const status=/^(?:[ABCD][+0]?|P|PASS|S|취득|이수|완료|통과)$/.test(grade)?'done':
   /^(?:F|NP|N\/P|FAIL|U|미취득|미이수|불합격)$/.test(grade)?'failed':
   /^(?:수강중|수강|신청|진행중|수강신청|수강확정)$/.test(grade)?'doing':''
  const credit=field('credit').replace(/학점$/,'').trim()
  const reason=!c?(!id&&names.get(name)===null?'동명 과목 · 학수번호 필요':'과목 미확인'):
   name&&compact134(c.name)!==name?'과목명 불일치':
   credit&&+credit!==+c.cr&&!(status==='failed'&&+credit===0)?'학점 불일치':
   !ALL_TERMS.includes(term)||term>state.profile.current||actualBlocked(term)?'학기 확인 필요':
   !status?'성적·상태 확인 필요':status==='doing'&&term!==state.profile.current?'현재 학기 확인 필요':
   actual(code,term)?'기존 기록 유지':''
  const row={index:rows.length+1,code,term,status,reason,name:c?.name||'과목 확인 필요',credit:c?.cr}
  if(code&&term){
   const key=code+':'+term,prior=seen.get(key)
   if(prior){
    if(prior.status!==status||!!prior.reason!==!!reason)prior.reason=row.reason='중복 기록 확인 필요'
    else row.reason='중복 행'
   }else seen.set(key,row)
  }
  rows.push(row)
 }
 if(!rows.length)throw Error('맨 위에 과목명 또는 학수번호가 있는 제목 행과 수강 내역을 함께 복사하세요.')
 return rows
}
function transferPanel134(form=false){
 const records=!form&&state.setupDone
 const profile=form||!state.profile.tracksPending||state.profile.admissionPolicy
 const trial=typeof campusStore!=='undefined'&&campusStore.data.trial
 return `<details class="import134"><summary>종정시 가져오기 <span>${records?'학적 정보 · 이수·수강 내역':'학적 정보'}</span></summary>
 <div class="transfer134">
 <div class="source134"><a class="btn sm" href="https://info.hansung.ac.kr/" rel="noopener noreferrer" target="_blank">종합정보시스템 ↗</a>
 <span>종정시에서 필요한 표만 복사하세요. 학교 계정이나 비밀번호는 입력하지 마세요.</span></div>
 <div class="modes134" role="group" aria-label="가져올 정보">
 ${profile?'<button type="button" class="btn sm" data-mode134="profile" aria-pressed="true">학적 정보</button>':''}
 ${records?'<button type="button" class="btn sm" data-mode134="courses" aria-pressed="'+(!profile)+'">이수·수강 내역</button>':''}
 </div>
 <p data-help134="profile" ${profile?'':'hidden'}>입학연도, 단과대학, 학부, 주야간, 1트랙, 2트랙 등 항목과 값을 함께 복사하세요. 입력 화면에서 확인 후 저장하세요.</p>
 ${records?`<div data-help134="courses" ${profile?'hidden':''}>
 <p>제목 행과 함께 복사하세요. 학수번호 또는 과목명과 성적·상태가 필요해요. 한 학기 표에 연도와 학기가 없으면 아래에서 지정하세요.</p>
 <label>표에 학기가 없을 때 <select data-term134><option value="">학기 선택</option>${ALL_TERMS.filter(t=>t<=state.profile.current&&!actualBlocked(t)).reverse().map(t=>'<option value="'+t+'">'+esc(calendarLabel(t))+'</option>').join('')}</select></label>
 <p>선택한 과목은 이수내역과 ‘${esc(plan().name)}’에 추가돼요. 기존 기록은 유지하고 성적은 이수·미취득·수강 중으로만 구분해요.</p></div>`:''}
 <textarea aria-label="종정시 표 붙여넣기" maxlength="300000" autocomplete="off" spellcheck="false" rows="4" placeholder="${example134(profile)}"></textarea>
 <div class="source134"><label>CSV · TSV <input type="file" accept=".csv,.tsv,.txt,text/plain,text/csv"></label>
 <button type="button" data-read134 class="btn sm">미리보기</button></div>
 <p class="privacy134">이름·학번은 제외하세요. 원본은 전송하지 않아요. ${trial?'체험 화면에서는 새로고침하면 변경이 사라져요.':'선택해 저장한 정보는 이 가상 계정의 다른 사용자에게도 보여요.'}</p>
 <div role="status" data-status134></div><div data-preview134></div>
 </div></details>`
}
function example134(profile){
 return profile?'입학연도,단과대학,학부,1트랙,2트랙\n2025,IT공과대학,IT공과대학,웹공학,기업경영':'학년도,학기,학수번호,학점,성적\n2025,1학기,CTE0001,3,이수'
}
function populate134(rows){
 // Resolve dependent selectors in the same order as manual input.
 const form=$('profileform')
 if(!form)return
 const skipped=[]
 for(const id of ['pentry','pcalyear','pcalsem','pcurrent','pcollege','punit','pc91shift','ptrack1','ptrack2']){
  const row=rows.find(r=>r.id===id)
  if(!row)continue
  const el=$(id),key=x=>compact134(x).replace(/트랙$/,'')
  const value=el?.options?[...el.options].find(o=>!o.disabled&&o.value&&key(o.value)===key(row.value))?.value:row.value
  if(!el||!value||((el.disabled||el.readOnly)&&el.value!==value)){skipped.push(row.label);continue}
  if(el.value===value)continue
  el.value=value
  el.dispatchEvent(new Event('change',{bubbles:true}))
 }
 const msg=document.createElement('p')
 msg.className='review134';msg.setAttribute('role','status')
 msg.textContent=skipped.length?'직접 확인할 항목 · '+skipped.join(', ')+' (기존 소속 및 선택 조건 확인)':'불러온 항목을 확인한 뒤 저장하세요.'
 form.querySelector('.review134')?.remove()
 form.prepend(msg)
 form.scrollIntoView({block:'start'})
}
function addRecords134(rows){
 if(storageDamage||!rows.length||rows.some(r=>r.reason||actual(r.code,r.term)))return false
 const snapshot=structuredClone(state)
 try{
  for(const r of rows)if(!setResult(r.code,r.term,r.status,true))throw Error()
  if(save())return true
 }catch{}
 Object.assign(state,snapshot)
 return false
}
function preview134(rows,courses){
 const count=rows.filter(r=>!r.reason).length
 return '<div class="reviewList134">'+rows.map((r,n)=>{
  const label=courses?[r.index+'번째',r.name,r.code,r.term&&ALL_TERMS.includes(r.term)?calendarLabel(r.term):'',r.credit?r.credit+'학점':''].filter(Boolean).join(' · '):r.label
  const value=courses?(r.reason||({done:'이수',failed:'미취득',doing:'수강 중'})[r.status]):r.value
  return '<label><input type="checkbox" value="'+n+'" '+(r.reason?'disabled':'checked')+'><span>'+esc(label)+'</span><b>'+esc(value)+'</b></label>'
 }).join('')+'</div>'+(count?'<button class="btn primary" type="button" data-apply134>'+(courses?'선택한 과목 추가':'학적 정보 입력란에 채우기')+'</button>':'')
}
if(typeof document!=='undefined'){
 const drafts134=new WeakMap()
 function clear134(box){
  drafts134.delete(box)
  box.querySelector('[data-preview134]').replaceChildren()
  box.querySelector('[data-status134]').textContent=''
 }
 document.addEventListener('input',e=>{
  const box=e.target.closest('.import134')
  if(box&&e.target.matches('textarea,[data-term134],input[type=file]'))clear134(box)
 })
 document.addEventListener('change',async e=>{
  const box=e.target.closest('.import134')
  if(!box||e.target.type!=='file')return
  const file=e.target.files[0],area=box.querySelector('textarea')
  if(!file)return
  clear134(box);area.value=''
  try{
   if(file.size>900000)throw Error()
   const bytes=await file.arrayBuffer()
   if(e.target.files[0]!==file||area.value)return
   let raw
   try{raw=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}
   catch{raw=new TextDecoder('euc-kr',{fatal:true}).decode(bytes)}
   if(raw.length>300000||raw.includes('\0'))throw Error()
   area.value=raw
   box.querySelector('[data-status134]').textContent='표를 읽었어요. 미리보기로 확인하세요.'
  }catch{box.querySelector('[data-status134]').textContent='파일을 읽지 못했어요. 표를 복사해서 붙여넣으세요.'}
  finally{e.target.value=''}
 })
 document.addEventListener('click',e=>{
  const box=e.target.closest('.import134'),btn=e.target.closest('button')
  if(!box||!btn)return
  const area=box.querySelector('textarea'),out=box.querySelector('[data-preview134]'),info=box.querySelector('[data-status134]')
  if(btn.dataset.mode134){
   if(btn.getAttribute('aria-pressed')==='true')return
   for(const b of box.querySelectorAll('[data-mode134]'))b.setAttribute('aria-pressed',String(b===btn))
   for(const help of box.querySelectorAll('[data-help134]'))help.hidden=help.dataset.help134!==btn.dataset.mode134
   clear134(box);area.value='';box.querySelector('input[type=file]').value=''
   area.placeholder=example134(btn.dataset.mode134==='profile')
   return
  }
  const courses=box.querySelector('[data-mode134][aria-pressed=true]')?.dataset.mode134==='courses'
  if(btn.hasAttribute('data-read134')){
   clear134(box)
   try{
    const rows=courses?courseRows134(area.value,box.querySelector('[data-term134]').value):profile134(area.value)
    if(!rows.length)throw Error('가져올 학적 정보가 없어요. 항목명과 값을 함께 복사하세요.')
    const count=rows.filter(r=>!r.reason).length
    info.textContent='가져올 수 있는 항목 '+count+'건 · 제외 '+(rows.length-count)+'건'
    drafts134.set(box,rows)
    out.innerHTML=preview134(rows,courses)
   }catch(err){info.textContent=err.message}
  }else if(btn.hasAttribute('data-apply134')){
   const list=drafts134.get(box)||[]
   const rows=[...out.querySelectorAll('input:checked:not(:disabled)')].map(el=>list[+el.value]).filter(Boolean)
   if(!rows.length){info.textContent='가져올 항목을 선택하세요.';return}
   if(courses){
    if(!addRecords134(rows)){info.textContent='추가하지 못했어요. 기존 기록과 저장 상태를 확인하세요.';return}
    clear134(box);area.value='';box.open=false
    toast(rows.length+'과목을 추가했어요. 이수내역에서 확인하세요.')
    render()
   }else{
    clear134(box);area.value='';box.open=false
    if(!$('profileform'))navigate('profileEdit')
    populate134(rows)
   }
  }
 })
}
