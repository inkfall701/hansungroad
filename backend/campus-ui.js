'use strict';
(()=>{
 const store=campusStore,{account,manager,items,tracks,rules,sources,categories}=store.data;
 const $h=id=>document.getElementById(id);
 const el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;return e};
 const bar=el('div','','hr-bar'),dialog=el('dialog','','hr-dialog'),head=el('div','','hr-head'),title=el('strong'),box=el('div','','hr-content'),message=el('div','','hr-error');
 function button(name,action,primary=false){
   const b=el('button',name,primary?'hr-primary':'');b.type='button';
   b.addEventListener('click',async()=>{b.disabled=true;message.textContent='';try{await action()}catch(e){if(dialog.open)message.textContent=e.message;else $h('campus-error').textContent=e.message}finally{b.disabled=false}});
   return b;
 }
 function select(options,value){
   const f=el('select');
   for(const option of options){const [v,t]=Array.isArray(option)?option:[option,option];f.add(new Option(t,v,false,String(v)===String(value)))}
   return f;
 }
 function field(name,control){const l=el('label',name);l.append(control);return l}
 function input(value='',type='text',limit=100){const f=el('input');f.type=type;f.value=value;f.maxLength=limit;return f}
 function row(label,...nodes){const r=el('div','','hr-row');if(label)r.append(el('strong',label));r.append(...nodes);return r}
 function source(url,label='학교 출처'){const a=el('a',label);a.target='_blank';a.rel='noopener noreferrer';a.href=url;return a}
 const record=el('small','계정 연결됨');record.id='campus-status';const err=el('div','','hr-error');err.id='campus-error';err.role='alert';
 head.append(title,button('닫기',()=>dialog.close()));dialog.setAttribute('aria-label','계정 도구');dialog.append(head,message,box);document.body.append(dialog);
 dialog.addEventListener('close',()=>{box.replaceChildren();message.textContent=''});
 function start(name){title.textContent=name;message.textContent='';box.replaceChildren();if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
 function needSetup(){if(!state.setupDone){toast('상단 내 정보에서 먼저 등록해 주세요.');return true}return false}
 const grades=['A+','A0','B+','B0','C+','C0','D+','D0','P','F'];
 const termLabels={SPRING:'1학기',SUMMER:'여름',FALL:'2학기',WINTER:'겨울'};
 const termKey=n=>Number.isInteger(n)?n%2?'SPRING':'FALL':Math.floor(n)%2?'SUMMER':'WINTER';
 function details(c){
   const d=el('details'),list=c.assignments||[];
   d.append(el('summary','2026년 학기·소속별 이수구분'));
   for(const t of Object.keys(termLabels)){
     for(const a of list.filter(a=>a.term===t)){
       d.append(el('small',[termLabels[t],a.department,a.category,a.credits+'학점',a.level?a.level+'학년':'',a.active?'':'운영 표시 없음'].filter(Boolean).join(' · ')));
     }
   }
   return d;
 }
 function gradeInput(c,prev){
   if(needSetup())return;
   const program=c.kind==='PROGRAM';start(program?'활동 인정 기록':'과목 성적 기록');
   box.append(el('h3',c.name),el('p','시연용 가상 기록만 입력하세요. 같은 학기의 같은 항목을 저장하면 해당 기록이 갱신돼요.'));
   const time=select(ALL_TERMS.filter(t=>t<=state.profile.current&&!actualBlocked(t)).reverse().map(t=>[t,calendarLabel(t)]),prev?.term??state.profile.current);
   const result=select(program?[['done','학교 인정 확인 (시연)'],['unverified','참여만 기록'],['cancelled','취소']]:[...grades,['doing','수강 중'],['cancelled','취소']],prev?.status==='done'?(program?(prev.recognitionVerified?'done':'unverified'):prev.grade):prev?.status==='failed'?'F':prev?.status);
   const options=plan().tracks.filter(t=>c.tracks.includes(t));
   const assignment=select([['','배정 확인 필요'],...options.map(t=>[t,t+' · '+c.perTrack[t]])],prev?.assignedTrack??(options.length===1?options[0]:''));
   const form=el('div','','hr-grid');form.append(field('학기',time),field(program?'활동 상태':'성적 또는 상태',result));
   if(options.length)form.append(field('전공 배정',assignment));
   if(c.assignments)box.append(details(c));
   box.append(form,button('내 계정에 저장',async()=>{
     const term=Number(time.value),v=result.value;
     if(!term||!v)throw Error('학기와 결과를 선택하세요.');
     if(c.creditOptions?.length>1&&v!=='cancelled'&&!c.assignments.some(a=>a.active&&a.term===termKey(term)&&a.track===assignment.value))throw Error('소속에 따라 학점이 달라요. 해당 학기의 전공 배정을 확인하세요.');
     const st=v==='F'?'failed':v==='doing'||v==='cancelled'?v:'done';
     const old=actual(c.code,term);
     if(old&&old!==prev&&!confirm('기존 학기 기록을 수정할까요?'))return;
     if(old?.status!==st&&!setResult(c.code,term,st,true,true))throw Error('해당 학기에 기록할 수 없어요.');
     const h=actual(c.code,term);if(!h)throw Error('기록을 다시 확인하세요.');
     h.grade=grades.includes(v)?v:null;h.recognitionVerified=program&&v==='done';h.assignedTrack=assignment.value;
     h.studyTerm=studyAt(plan(),term);save('시연 기록 반영');await store.flush();render();history();
   },true),button('내 기록',history));
 }
 function history(){
   if(needSetup())return;
   start('내 성적·활동');
   box.append(el('p','가상 기록은 현재 계정에서만 불러와요. 실제 성적표나 개인정보를 등록하지 마세요.'),button('과목·활동 검색 및 입력',()=>list(false),true));
   const rows=state.history.filter(h=>store.real.has(h.code)).sort((a,b)=>b.term-a.term);
   if(!rows.length)box.append(el('p','학교 공통 목록에서 입력한 기록이 아직 없어요.'));
   for(const h of rows){
    const c=store.real.get(h.code);
    const s=h.status==='done'?(c.credits?h.grade||'이수':h.recognitionVerified?c.points+'P 확인':'참여 · 미인정'):({doing:'수강 중',failed:'F',cancelled:'취소'})[h.status];
    box.append(row(c.name,el('span',calendarLabel(h.term)+' · '+(h.assignedTrack||'')+' '+s),button('수정',()=>gradeInput(c,h))));
   }
 }
 function schedule(c){
   if(needSetup())return;
   const t=earliest(catalog[c.code],state.profile.current,plan());
   if(!t)throw Error('추가 가능한 학기가 없어요. 중복 이수와 학기별 계획을 확인하세요.');
   const pick=select(ALL_TERMS.filter(n=>n>=state.profile.current&&!planBlocked(plan(),n)).map(n=>[n,calendarLabel(n)]),t);
   start('로드맵에 추가');box.append(el('h3',c.name),field('예정 학기',pick),el('p','과거 개설 이력을 참고한 제안이에요. 실제 수강신청 전 학교 시간표를 확인하세요.'),button('계획에 추가',async()=>{
     if(!addCode(c.code,Number(pick.value)))throw Error('이미 등록한 항목이거나 학기 조건이 맞지 않아요.');
     await store.flush();dialog.close();navigate('road');
   },true));
 }
 function item(c,admin=false,reason=''){
   const block=el('div');block.append(el('strong',c.name));
   const t=plan().tracks.filter(t=>c.perTrack[t]).map(t=>t+' '+c.perTrack[t]);
   const category=t.length?t.join(' / '):c.tracks.length?'타 트랙 · 인정 확인':(c.baseCategory==='교필'&&c.code==='GEN0924'&&state.profile.entry<2024?'교양 · 인정 확인':c.baseCategory);
   const unit=c.creditOptions?.length>1?c.creditOptions.join(' 또는 ')+'학점 (소속별)':c.credits?c.credits+'학점':c.points+'P';
   const status=c.legacy?'이전 편람만 확인':c.inactive?'운영 표시 없음':c.offeredTerms.map(t=>termLabels[t]).join('·');
   block.append(el('small',[c.code,category,c.area,unit,status,reason].filter(Boolean).join(' · ')));
   if(c.assignments)block.append(details(c));
   if(c.sourceUrl)block.append(source(c.sourceUrl));
   const r=row('',block);
   if(admin)r.append(button('편집',()=>edit(c)),button(c.retired?'복원':'목록에서 숨기기',async()=>{
     if(!confirm(c.name+(c.retired?' 항목을 다시 표시할까요?':' 항목을 검색과 추천에서 숨길까요? 기존 이수·계획 기록은 유지돼요.')))return;
     await store.flush();
     await store.request('manage',{type:'retire',code:c.code,retired:!c.retired});
     location.reload();
   }));
   else r.append(button('기록',()=>gradeInput(c)),button('계획에 추가',()=>schedule(c),true));
   return r;
 }
 function list(admin){
   start(admin?'학교 자료 관리':'공통 과목·비교과');
   if(admin)box.append(button('새 항목',()=>edit()),button('졸업 기준',ruleEditor),button('가상 ID 발급',issueAccount));
   const search=input('','search'),kind=select([['','전체'],['mine','내 트랙'],['COURSE','과목'],['PROGRAM','비교과'],...categories.filter(c=>c!=='비교과')]);
   search.placeholder='과목명, 코드 또는 트랙';const grid=el('div','','hr-grid'),out=el('div');
   const term=select([['','전체 학기'],...Object.entries(termLabels),['INACTIVE','운영 표시 없음'],['PAST','이전 편람']]);
   grid.append(field('검색',search),field('이수 구분',kind),field('2026년 학기',term));box.append(el('p','종정시 2026학년도 교육과정과 계절학기 시간표 기준이에요. 실제 개설과 개인별 인정 여부는 학교에서 확인하세요.'),grid,out);
   let pageSize=20;
   function fill(){
    const query=search.value.trim().toLowerCase().replaceAll(' ','');
    const rows=items.filter(c=>{
     if(c.retired&&!admin)return false;
     const key=term.value;
     if(key==='PAST'&&!c.legacy||key==='INACTIVE'&&!c.inactive)return false;
     if(termLabels[key]&&(!c.catalogYear||!c.offeredTerms.includes(key)))return false;
     const assignments=(c.assignments||[]).filter(a=>!termLabels[key]||a.term===key&&a.active);
     if(kind.value==='mine'&&!(assignments.length?assignments.some(a=>plan().tracks.includes(a.track)):c.tracks.some(t=>plan().tracks.includes(t))))return false;
     if(kind.value&&kind.value!=='mine'&&c.kind!==kind.value&&!(assignments.length?assignments.some(a=>a.category===kind.value):c.baseCategory===kind.value))return false;
     return (c.name+c.code+(assignments.length?assignments.map(a=>a.department):c.tracks).join(' ')).toLowerCase().replaceAll(' ','').includes(query);
    });
    out.replaceChildren(el('p',rows.length+'개 항목'),...rows.slice(0,pageSize).map(c=>item(c,admin)));
    if(rows.length>pageSize)out.append(button('더 보기',()=>{pageSize+=20;fill()}));
   }
   search.oninput=kind.onchange=term.onchange=()=>{pageSize=20;fill()};fill();
 }
 // A new view replaces the status node. Never append a late response to another tool.
 async function analysis(text,params,trigger){
   const progress=el('p',text,'hr-note');
   progress.setAttribute('role','status');
   box.append(progress);
   const current=()=>dialog.open&&progress.parentNode===box;
   if(trigger)trigger.disabled=true;
   try{
     await store.flush();
     if(!current())return;
     const result=await store.request('analysis',params);
     if(current())return result;
   }catch(error){
     if(current())throw error;
   }finally{
     progress.remove();
     if(trigger)trigger.disabled=false;
   }
 }
 async function auditPage(){
   if(needSetup())return;start('학사 점검');
   const result=await analysis('이수내역과 졸업요건을 확인하고 있어요.');
   if(!result)return;
   const {stats:s}=result,r=s.targets;
   if(!r){box.append(el('p','개인별 추정은 2017~2026학번 융합전공 I 기준입니다. 학사 기준 메뉴에서 다른 입학 연도도 확인하세요.'));return}
   const grid=el('div','','hr-grid');
   function tile(label,n,goal,unit='학점'){
    const a=el('article');a.append(el('span',label),el('b',n+' / '+goal+unit),el('small','남은 기준 '+Math.max(0,goal-n)+unit));grid.append(a);
   }
   tile('총 취득',s.total,r.minTotalCredits);tile('교양',s.general,r.minGeneralCredits);if(r.minAreas)tile('배분이수 영역',s.areas.length,r.minAreas,'개');tile('비교과 인정 추정',s.points,r.minPoints,'P');
   tile('기초교양',s.basic,r.minBasic);if(r.distribution)tile('배분이수 학점',s.distribution,r.distribution);
   if(s.sharedBasic&&r.majorBasic)tile('공통 전공기초',Math.max(...s.foundation),r.majorBasic);
   plan().tracks.forEach((t,i)=>{tile(t+' 전공',s.credit[i],r.trackMin);if(r.majorBasic&&!s.sharedBasic)tile(t+' 전공기초',s.foundation[i],r.majorBasic);if(r.majorRequired)tile(t+' 전필',s.req[i],r.majorRequired)});
   box.append(el('p',state.profile.entry+'학번 · 융합전공 I 기준 · 학교 공통 목록에서 입력한 기록에 대한 추정치','hr-note'),grid,
    el('p','검증된 수강·계획을 포함하면 '+metrics(plan()).expected+'학점입니다. 평점 입력분 단순 평균 '+(s.gpa??'미입력')+' · 졸업 기준 '+r.minGpa.toFixed(1)+' 이상'),
    el('p','교필 확인 대상  '+(s.missing.join(', ')||'없음')+' · 인정 영역  '+(s.areas.join(', ')||'없음')),
    el('p','트랙 배정 대기 '+s.unassigned+'학점 · 시연·미분류 '+s.unknown+'건 · 개설학기 확인 '+s.checkOffering+'건'),
    el('p',(s.sharedBasic?'두 트랙의 공통 기초는 한쪽에서 3학점을 이수할 수 있어요. 각 전공 39학점과 전필 15학점은 유지됩니다.':'전공기초는 트랙별 '+r.majorBasic+'학점 기준입니다.')+' 현재 '+s.foundation.join(' / ')+'학점입니다. 전공별 심사 조건은 학사 기준에서 확인하세요.'),
    el('p','교양 구과목 인정과 비교과 인정일은 자동 판정하지 않아요. 시연용 종합현황과 계산 기준이 달라질 수 있어요.'));
   for(const g of s.graduation||[]){
    const card=el('article');
    card.append(el('h3',g.track+' · 졸업심사'),el('p',g.summary));
    for(const q of g.checks)card.append(el('p',[q.label,q.status,q.detail].filter(Boolean).join(' · ')));
    for(const [name,url] of g.links)card.append(source(url,name),'　');
    box.append(card);
   }
   for(const [key,name] of Object.entries({graduation:'졸업',liberal:'교양',major:'전공',cse:'컴퓨터공학부',points:'비교과'}))box.append(source(sources[key],name),'　');
   if(r.updatedSource)box.append(source(r.updatedSource,'추가 근거'));
 }
 async function suggest(goal=state.profile.goal){
  if(needSetup())return;start('AI 진로 추천');
  const q=input(goal,'text',140),retry=button('다시 추천',()=>suggest(q.value),true);
  box.append(field('희망 직무',q),row('',retry),el('p','목표와 직무 예시의 단어 유사도를 계산하고, 내 트랙과 이수·계획 내역에 맞게 골라요. 학교 외부 AI로 전송하지 않아요.'));
  const result=await analysis('목표와 이수내역에 맞는 과목과 활동을 찾고 있어요.',{goal:q.value},retry);
  if(!result)return;
  const {advice:a}=result;
  if(a.message){box.append(el('p',a.message));return}
  box.append(el('h3',a.job+' · 추천 트랙'),el('p',a.tracks.join(' / '),'hr-note'),el('h3','1. 전공 역량 쌓기'));
  if(!a.courses.length)box.append(el('p','현재 목록에 추가할 과목이 없어요.'));
  for(const c of a.courses)box.append(item(store.real.get(c.code),false,c.why));
  box.append(el('h3','2. 신청 기간 중인 학교 공고'),el('p','대상과 인정 조건은 공고 원문을 확인하세요.'));
  for(const c of a.activity)box.append(item(store.real.get(c.code)));
  box.append(el('h3','3. 자격증과 포트폴리오'),el('p',a.certificate+' · 응시 자격은 주관기관 확인'),el('p',a.project,'hr-note'));
 }
 function edit(c){
  start('공통 자료 등록·수정');
  const code=input(c?.code||''),name=input(c?.name||''),cat=select(categories,c?.baseCategory),value=input(c?.credits||c?.points||3,'number'),url=input(c?.sourceUrl||'','url',450),ts=select(tracks),terms=select([['SPRING','1학기'],['SUMMER','여름'],['FALL','2학기'],['WINTER','겨울']]);
  code.readOnly=!!c;ts.multiple=terms.multiple=true;
  for(const o of ts.options)o.selected=!!c?.tracks.includes(o.value);
  for(const o of terms.options)o.selected=!!c?.offeredTerms.includes(o.value);
  const grid=el('div','','hr-grid');grid.append(field('항목 코드',code),field('이름',name),field('구분',cat),field('학점 또는 포인트',value),field('전공 트랙 · Ctrl로 복수 선택',ts),field('과거 개설 학기',terms));
  box.append(grid,field('학교 공지 주소',url),button('저장',async()=>{
   await store.request('manage',{type:'item',edit:!!c,code:code.value.toUpperCase(),name:name.value,category:cat.value,value:+value.value,tracks:[...ts.selectedOptions].map(o=>o.value),terms:[...terms.selectedOptions].map(o=>o.value),sourceUrl:url.value});
   await store.flush();location.reload();
  },true));
 }
 function ruleEditor(){
   start('졸업 기준 관리');const years=select(Object.keys(rules),2022),out=el('div');box.append(field('입학 연도',years),out);
   years.onchange=()=>{const year=+years.value,r=rules[year],f=el('div','','hr-grid'),data={};
    for(const [k,label,n] of [['total','총 학점',r.minTotalCredits],['general','교양',r.minGeneralCredits],['major','트랙별 전공',r.trackMin],['required','트랙별 전필',r.majorRequired],['points','비교과',r.minPoints]]){data[k]=input(n,'number');f.append(field(label,data[k]))}
    const url=input('','url',450);out.replaceChildren(f,field('변경 근거 · 한성대 공지 URL',url),button('새 버전 저장',async()=>{
     await store.request('manage',{type:'rule',year,version:r.version,sourceUrl:url.value,...Object.fromEntries(Object.entries(data).map(([k,v])=>[k,+v.value]))});await store.flush();location.reload();
    },true))};years.onchange();
 }
 async function issueAccount(){
  start('가상 학생 계정 발급');
  box.append(el('p','실제 학번이나 이메일을 받지 않아요. 새 계정은 빈 상태로 시작해요.'),button('가상 학생 1명 발급',async()=>{
    const u=await store.request('issue',{confirm:'new-virtual-student'});box.replaceChildren(el('p','비밀번호는 지금만 표시되므로 안전하게 보관하세요.'),el('h3',u.id),el('code',u.password,'hr-note'));
  },true));
 }
 const logout=button('로그아웃',async()=>{
   try{await store.flush()}catch{if(!confirm('저장하지 못한 내용이 있어요. 로그아웃할까요?'))return}
   await store.request('logout');clearView42();document.body.replaceChildren();location.replace('/');
 });
 const retry=button('저장 확인',async()=>{await store.flush();store.label('저장됨')});retry.replaceChildren(record);
 const identity=el('b',account)
 identity.append(' ',button('내 정보',()=>navigate('settings')))
 bar.append(identity,retry,button('공통 목록',()=>list(false)),button('성적·활동',history),button('학사 점검',auditPage),button('AI 추천',()=>suggest(),true));
 if(manager)bar.append(button('관리',()=>list(true)));
 bar.append(logout,err);document.querySelector('.topbar').after(bar);
 const quick=el('div','','hr-bar');quick.append(el('b',account),button('로그아웃',()=>logout.click()));
 if(manager)quick.append(button('관리',()=>list(true)));
 const observer=new MutationObserver(()=>{const setup=document.getElementById('setupform');if(setup&&!setup.contains(quick))setup.prepend(quick)});
 observer.observe(document.getElementById('modalroot'),{childList:true,subtree:true});
 startCampusView();
 document.getElementById('setupform')?.prepend(quick);
})();
