// Public reference panel. Only curriculum unit codes are sent to the server.
(()=>{
 'use strict';
 const endpoint='/api/v1/public/academics';
 const element=(tag,label='',cls='')=>{const e=document.createElement(tag);e.textContent=label;if(cls)e.className=cls;return e;};
 const button=(label,action,cls='hx-action')=>{const b=element('button',label,cls);b.type='button';b.addEventListener('click',action);return b;};
 const link=(label,url)=>{const a=element('a',label+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;};
 const read=async path=>{const r=await fetch(path,{credentials:'omit'});if(!r.ok)throw Error('조회 실패');return r.json();};
 const stamp=t=>t?new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'medium',timeStyle:'short'}).format(new Date(t)):'대기 중';
 const panel=element('dialog','','hx-panel');
 const head=element('div','','hx-head'),title=element('h2','학사 기준'),tabs=element('div','','hx-tabs'),body=element('div','','hx-body');
 title.id='hxTitle';panel.setAttribute('aria-labelledby',title.id);
 head.append(title,button('닫기',()=>panel.close()));panel.append(head,tabs,body);document.body.append(panel);
 let data,request,seq=0,chosen,unit,origin,destination;
 const labels={graduation:'졸업 및 학위',liberal:'교양 이수',major:'전공 이수',handbook:'수강 편람',department:'종정시 졸업요건',track:'전공트랙제도',transfer:'전부(과) 공지',assign:'트랙 재배정 공지',answer:'학교 답변',recognition:'학점 인정 공지',cse:'컴퓨터공학부 공지',curriculum:'종정시 교육과정'};
 Object.assign(labels,{capstone:'컴퓨터공학부 경과 규정',season:'계절학기 시간표',detail:'교과목 조회'});
 function sources(keys){
  const links=element('div','','hx-links');for(const key of keys)links.append(link(labels[key],data.evidence[key]));return links;
 }
 function select(label,options,value,change){
  const line=element('label',label),s=element('select');
  for(const [k,v] of options)s.add(new Option(v,k));
  s.value=value;s.addEventListener('change',()=>change(s.value));line.append(s);return line;
 }
 const unitOptions=()=>data.departments.map(d=>[d.unit,d.name+' · '+d.unit]);
 function summary(h,p){const el=element('article');el.append(element('h3',h),element('p',p));return el;}
 function graduation(){
  const selectYear=select('입학 연도',data.cohorts.slice().reverse().map(r=>[r.entry,r.label]),chosen,v=>{chosen=+v;paint()});
  const output=element('div');body.append(selectYear,output);
  function paint(){
   const r=data.cohorts.find(c=>c.entry===chosen),f=r.transfers;
   const tiles=element('div','','hx-tiles');
   for(const [label,value] of [['총 취득',r.minTotalCredits+'학점'],['교양 영역',r.minGeneralCredits+'학점'],['전체 평점',r.minGpa.toFixed(1)+' 이상'],['비교과',r.minPoints?r.minPoints+'P':'의무 없음']]){
    const t=element('div');t.append(element('span',label),element('b',value));tiles.append(t);
   }
   const major=element('article');major.append(element('h3','전공 78학점 · 트랙제'),element('p',r.majorSplit?'전공기초 · 전공필수 · 전공선택 순서입니다.':'각 전공 총량입니다. 기존 학부제 유지 시 별도 기준을 확인하세요.'));
   for(const [k,groups] of Object.entries(r.majorPrograms)){
    const row=element('div','','hx-pair');
    row.append(element('span',k),element('b',groups.map(g=>g.length===1?g[0]+'학점':g.join(' · ')+' ('+g.reduce((s,n)=>s+n,0)+'학점)').join('  /  ')));major.append(row);
   }
   output.replaceChildren(tiles,summary('교양필수 '+r.minBasic+'학점'+(r.entry>=2019&&r.entry<2024?' 이상':''),(r.required.length?r.required.join(', ')+'. ':'')+r.note),
   major,summary('추가 심사','일반 신입학 기준입니다. 융합전공은 두 트랙의 심사요건을 각각 확인하세요. 편입·외국인·특별과정 등은 별도 기준을 적용합니다.'),
   summary('편입학','본교 등록 '+f.semesters+'학기 이상, 일반편입은 인정·취득 합계 '+f.regularTotal+'학점, 학사편입은 취득 '+f.bachelorEarned+'학점. '+(f.points?'비교과 '+f.points+'P, ':'')+'평점 2.0 이상 및 학부 심사요건을 확인하세요.'),sources(r.sourceKeys));
  }
  paint();
 }
 const names={SPRING:'1학기',SUMMER:'여름',FALL:'2학기',WINTER:'겨울'};
 const years=()=>data.cohorts.filter(c=>c.entry>=2017&&c.entry<=data.courseYear).reverse().map(c=>[c.entry,c.entry+'년']);
 function byUnit(){
  const out=element('div'),controls=element('div','','hx-selects');
  let order=plan().tracks[1]===data.departments.find(d=>d.unit===unit)?.name.replace(/트랙$/,'')?'2':'1';
  let month=plan().graduationMonth||'';
  const months=[['','미정']];
  for(let y=data.courseYear;y<=data.courseYear+10;y++)for(const m of ['02','08'])months.push([y+'-'+m,y+'년 '+Number(m)+'월']);
  if(month&&!months.some(([k])=>k===month))month='';
  async function paint(){
   const n=++seq,d=data.departments.find(d=>d.unit===unit);
   out.replaceChildren(element('p','심사 조건을 확인하고 있어요.'));
   try{
    const query=new URLSearchParams({entry:chosen,unit,order});if(month)query.set('month',month);
    const r=await read(endpoint+'/review?'+query);if(n!==seq)return;
    out.replaceChildren(summary(d.name+' · '+chosen+'학번',r.summary));
    if(r.basis==='proposal')out.append(element('p','창업트랙 교과구성(안) 기준이에요. 최종 졸업심사 기준은 학부 확인이 필요해요.','hx-note'));
    if(r.track)out.append(element('p',r.listed.length?'입학 연도 편성 확인 · '+r.listed.map(t=>names[t.split('-')[1]]).join(', '):'입학 연도 편성표에 이 코드가 없어요. 트랙 변경·개편 및 경과 규정은 학부 확인이 필요해요.','hx-note'));
    for(const q of r.criteria)if(q.detail!==r.summary)out.append(summary(q.label,q.detail||'이수·증빙 여부를 별도로 확인하세요.'));
    const refs=element('div','','hx-links');for(const [label,url] of r.links)refs.append(link(label,url));
    out.append(refs,element('p','선택한 전공 하나의 심사 안내예요. 개인별 이수 판정과 두 트랙 조합은 졸업요건 종합분석에서 확인하세요.','hx-note'));
   }catch{if(n===seq)out.replaceChildren(element('p','심사 조건을 불러오지 못했어요.'));}
  }
  controls.append(select('입학 연도',data.cohorts.slice().reverse().map(r=>[r.entry,r.label]),chosen,v=>{chosen=+v;paint()}),
   select('트랙·학과 선택',unitOptions(),unit,v=>{unit=v;paint()}),
   select('이수 위치',[['1','제1트랙'],['2','제2트랙']],order,v=>{order=v;paint()}),
   select('졸업 예정월',months,month,v=>{month=v;paint()}));
  body.append(controls,out);paint();
 }
 function curriculum(){
  let y=data.courseYear,t='SPRING',id=unit;
  const controls=element('div','','hx-selects'),picker=element('div'),out=element('div');
  async function load(){
   const n=++seq;out.replaceChildren(element('p','과목 편성을 확인하고 있어요.'));
   try{
    const r=await read(endpoint+'/curriculum?'+new URLSearchParams({year:y,term:t,unit:id}));if(n!==seq)return;
    out.replaceChildren(element('h3',y+'년 '+names[t]+' · '+data.coverage.units[id]),link('종정시 원문',r.source));
    if(!r.available){out.append(element('p','이 학기의 과목표는 아직 확보하지 못했어요. 미개설을 의미하지 않아요.'));return;}
    out.append(element('p',r.rows.length+'개 편성 · 당시 이수구분이에요. 현재 개설 또는 대체 인정을 보장하지 않아요.','hx-note'));
    for(const row of r.rows){
     const line=element('div','','hx-pair'),block=element('div');
     block.append(element('b',row.name),element('small',row.code+(row.active?'':' · 운영 표시 없음')));
     line.append(block,element('span',row.category+' · '+row.credits+'학점'));out.append(line);
    }
   }catch{if(n===seq)out.replaceChildren(element('p','편성표 조회에 실패했어요.'));}
  }
  function pick(){
   const slot=data.coverage.terms[y+'-'+t],ids=[...new Set([...slot.loaded,...slot.listed])];
   if(!ids.includes(id))id=ids[0];
   picker.replaceChildren(select('편성 단위',ids.map(u=>[u,data.coverage.units[u]+' · '+u+(slot.loaded.includes(u)?'':' (목록만)')]),id,v=>{id=v;load()}));
   load();
  }
  controls.append(select('수강 연도',years(),y,v=>{y=+v;pick()}),select('수강 학기',Object.entries(names),t,v=>{t=v;pick()}));
  body.append(controls,picker,out);pick();
 }
 function compare(){
  let compareYear=data.courseYear;
  const selectors=element('div','','hx-selects'),output=element('div');output.setAttribute('aria-live','polite');
  async function paint(){
   const n=++seq;
   if(origin===destination){output.replaceChildren(element('p','서로 다른 두 전공을 선택하세요.'));return;}
   output.replaceChildren(element('p','공통 편성을 확인하고 있어요.'));
   try{
    const result=await read(endpoint+'/common?'+new URLSearchParams({from:origin,to:destination,year:compareYear}));
    if(n!==seq)return;
    const terms={SPRING:'1학기',SUMMER:'여름',FALL:'2학기',WINTER:'겨울'};
    const rows=new Map();
    for(const r of result.rows){
     const key=[r.code,r.before,r.after,r.credits,r.name].join('/');
     if(!rows.has(key))rows.set(key,{...r,terms:[]});
     rows.get(key).terms.push(terms[r.term]);
    }
    const nCodes=new Set(result.rows.map(r=>r.code)).size;
    output.replaceChildren(element('h3',result.year+'년 공통 편성 후보 '+nCodes+'과목'),element('p','같은 학기·학수번호·학점의 전공 편성만 대조합니다. 학교의 공식 상호인정 여부나 다른 연도 이수분은 이 목록만으로 판정할 수 없습니다.','hx-note'));
    output.append(element('p',result.compared.length?'두 과목표를 대조한 학기 · '+result.compared.map(t=>terms[t]).join(', '):'두 전공의 과목표가 함께 확보된 학기가 없어요.','hx-note'));
    if(!rows.size&&result.compared.length)output.append(element('p','대조 가능한 공통 편성이 없습니다. 미인정으로 확정된 것은 아닙니다.'));
    for(const r of rows.values()){
     const line=element('div','','hx-pair');const block=element('div');block.append(element('b',r.name),element('small',r.code+' · '+r.credits+'학점 · '+r.terms.join(', ')));
     line.append(block,element('span',r.before+' → '+r.after));output.append(line);
    }
   }catch{if(n===seq)output.replaceChildren(element('p','조회하지 못했습니다. 잠시 후 다시 시도해 주세요.'));}
  }
  selectors.append(select('기존 전공',unitOptions(),origin,v=>{origin=v;paint()}),select('변경할 전공',unitOptions(),destination,v=>{destination=v;paint()}));
  body.append(select('수강 연도',years(),compareYear,v=>{compareYear=+v;paint()}),selectors,sources(['curriculum','assign']),output);paint();
 }
 const views=[['학번별 졸업',graduation],['전공별 심사',byUnit],['변경·상호인정',()=>{for(const c of data.changes){const card=summary(c.title,c.summary);card.append(sources(c.sourceKeys));body.append(card)}}],['공통 과목',compare]];
 views.push(['학기별 편성',curriculum]);
 function show(i){
  seq++;body.replaceChildren();tabs.replaceChildren();
  views.forEach(([name],j)=>{const b=button(name,()=>show(j));b.setAttribute('aria-pressed',String(i===j));tabs.append(b)});
  views[i][1]();body.append(element('small','학교 자료 확인일 '+data.asOf+' · 최종 인정은 학교 심사 기준을 따릅니다.','hx-note'));body.scrollTop=0;
 }
 async function open(i=0){
  if(!panel.open)panel.showModal();
  body.replaceChildren(element('p','학사 기준을 불러오고 있어요.'));
  try{
   data=await(request??=read(endpoint));
   const fromProfile=idx=>data.departments.find(d=>d.name===plan().tracks[idx]+'트랙'&&data.coverage.terms[data.courseYear+'-FALL'].loaded.includes(d.unit))?.unit;
   chosen=state.setupDone&&data.cohorts.some(r=>r.entry===+state.profile.entry)?+state.profile.entry:data.courseYear;
   unit=fromProfile(0)||unit||'V043';origin=fromProfile(1)||origin||'V021';destination=destination||'V022';
   show(i);
  }catch{request=null;body.replaceChildren(element('p','학사 기준을 불러오지 못했어요.'),button('다시 시도',()=>open(i)));}
 }
 document.querySelector('.topbar .row')?.append(button('학사 기준',()=>open()));
 document.addEventListener('click',ev=>{const b=ev.target.closest('[data-hxref]');if(b)open(Number(b.dataset.hxref));});
 for(const [id,i,label] of [['grad',0,'학번별 졸업요건'],['track',1,'전공별 심사 기준'],['simtrack',2,'트랙 변경·학점 인정 기준']]){
  const view=workspaceViews[id];if(!view)continue;
  workspaceViews[id]=()=>'<div class="hx-ribbon"><b>한성대학교 학사 기준</b><button class="hx-action" data-hxref="'+i+'">'+label+' 보기</button></div>'+view();
 }
 const activity=workspaceViews.activity;
 workspaceViews.activity=()=>{
  const status=NOTICE_META.stale?'최근 갱신 지연 · 마지막 확인 ':'학교 공개 공고 · ';
  return '<div class="hx-ribbon"><span>'+status+esc(stamp(NOTICE_META.syncedAt))+' · 매시간 갱신</span><a href="https://hsportal.hansung.ac.kr/ko/program/all" target="_blank" rel="noopener noreferrer">학교 전체 공고 ↗</a></div>'+activity();
 };
 // Refresh open tabs without resetting unsaved forms. Old plans keep the original activity IDs.
 let busy=false,last=Date.now();
 async function refresh(){
  if(document.hidden||busy||Date.now()-last<300000)return;
  busy=true;last=Date.now();
  try{
   const {programs,...meta}=await read('/api/v1/public/programs');
   if(!meta.syncedAt||!Array.isArray(programs))return;
   for(const p of PROGRAMS)p.listed=false;
   for(const p of programs){
    const old=PROGRAM_BY_ID[p.id];
    if(old)Object.assign(old,p);
    else{NOTICE_ROWS.push(p);PROGRAM_BY_ID[p.id]=p;}
    if(!Object.hasOwn(catalog,p.id)){
     const row={id:p.id,cr:0,base:'비교과',tracks:[],season:0,pre:[],why:'공식 공고 참고 · 신청 별도'};
     catalog[p.id]=row;C.push(row);
    }
    Object.assign(catalog[p.id],{name:p.name,pt:p.points??0});
   }
   PROGRAMS.splice(0,PROGRAMS.length,...programs.map(p=>PROGRAM_BY_ID[p.id]));
   Object.assign(NOTICE_META,meta);
  }catch{NOTICE_META.stale=true;}
  finally{busy=false;}
  const listing=page==='missing'||(page==='activity'&&['recommend','favorite','catalog'].includes(programTab));
  if(listing&&!document.querySelector('#modalroot > *')&&!document.querySelector('#main :focus')&&!document.querySelector('#programsearch')?.value)render();
 }
 setInterval(refresh,300000);document.addEventListener('visibilitychange',refresh);
})();
