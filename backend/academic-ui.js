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
 Object.assign(labels,{capstone:'컴퓨터공학부 경과 규정',season:'계절학기 시간표',detail:'교과목 조회',selection:'트랙 선택 안내'});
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
 const bookLabel=b=>b.year+'년 '+names[b.term]
 const bookKey=b=>'BOOK-'+b.year+'-'+b.term
 const pageLink=(book,page)=>link('학교 책자 '+page+'쪽',book.pageBase+'#page='+(page+book.offset))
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
    if(+chosen>=2023&&+chosen<=2026&&['V021','V022','V023','V024'].includes(unit)){
     const gate=summary('신입생 트랙 선택 시 선수 조건',(['V021','V022'].includes(unit)?'컴퓨터프로그래밍 (CTE0001)':'웹프로그래밍기초 (CTE0002)')+' B0 이상 · 2023학년도 신입생부터 적용. 전과·졸업 심사와 구분하세요.')
     gate.append(link('트랙 선택 안내','https://www.hansung.ac.kr/bbs/hansung/2127/222872/artclView.do'));out.append(gate)
    }
    if(r.basis==='proposal')out.append(element('p','창업트랙 교과구성(안) 기준이에요. 최종 졸업심사 기준은 학부 확인이 필요해요.','hx-note'));
    if(r.track)out.append(element('p',r.listed.length?'입학 연도 편성 확인 · '+r.listed.map(t=>names[t.split('-')[1]]).join(', '):'입학 연도 편성표에 이 코드가 없어요. 트랙 변경·개편 및 경과 규정은 학부 확인이 필요해요.','hx-note'));
    for(const q of r.criteria)if(q.detail!==r.summary)out.append(summary(q.label,q.detail||'이수·증빙 여부를 별도로 확인하세요.'));
    const refs=element('div','','hx-links');for(const [label,url] of r.links)refs.append(link(label,url));
    out.append(refs,element('p','선택한 전공 하나의 심사 안내예요. 개인별 이수 판정과 두 트랙 조합은 졸업요건 종합분석에서 확인하세요.','hx-note'));
    getEvidence().then(({departmentalNotes})=>{
     const note=departmentalNotes?.[unit]
     if(n!==seq||!note||(note.order&&note.order!==+order))return
     const section=summary('학과 추가 안내 · 적용 시기 확인',note.text)
     section.append(link('학교 원문',note.url));out.append(section)
     if(note.additional)section.append(element('p',note.additional.text),link('추가 공지',note.additional.url))
    }).catch(()=>{if(n===seq)out.append(element('p','학과 추가 안내를 불러오지 못했어요.'))})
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
    if(!r.available){out.append(element('p',r.checkedEmpty?'종정시에서 이 단위의 조회 결과가 없었어요. 다른 전공에서 개설한 과목의 인정 여부는 별도 확인이 필요해요.':'이 학기의 과목표는 아직 확보하지 못했어요. 미개설을 의미하지 않아요.'));return;}
    out.append(element('p',r.rows.length+'개 편성 · 당시 이수구분이에요. 현재 개설 또는 대체 인정을 보장하지 않아요.','hx-note'));
    for(const row of r.rows){
     const line=element('div','','hx-pair'),block=element('div');
     block.append(element('b',row.name),element('small',row.code+(row.active?'':' · 운영 표시 없음')));
     if(+y===data.courseYear)block.append(button('분반·학습 정보',()=>jumpToCourse(row.code,'')))
     line.append(block,element('span',row.category+' · '+row.credits+'학점'));out.append(line);
    }
   }catch{if(n===seq)out.replaceChildren(element('p','편성표 조회에 실패했어요.'));}
  }
  function pick(){
   const slot=data.coverage.terms[y+'-'+t],ids=[...new Set([...slot.loaded,...slot.listed])];
   if(!ids.includes(id))id=ids[0];
   picker.replaceChildren(select('편성 단위',ids.map(u=>[u,data.coverage.units[u]+' · '+u+(slot.loaded.includes(u)?'':slot.empty?.includes(u)?' (조회 결과 없음)':' (목록만)')]),id,v=>{id=v;load()}));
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
    {
     const ref=element('div')
     output.append(ref)
     getEvidence().then(r=>{
      const evidence=+result.year!==r.year?[]:Object.entries(r.sections).flatMap(([code,sections])=>sections
       .filter(s=>s.units.includes(origin)&&s.units.includes(destination)&&origin!==destination)
       .map(s=>({code,...s})))
      if(n!==seq)return
      for(const book of r.handbooks.filter(b=>b.year===+result.year)){
       const matches=([u,k])=>u===destination&&result.rows.some(row=>row.code===k&&row.term===book.term)
       const explicit=book.listed.filter(row=>matches(row)&&result.rows.some(x=>x.term===book.term&&x.code===row[1]&&x.after===row[2]&&+x.credits===row[5]))
       const pending=book.review.filter(matches)
       const extra=(book.referenceOnly||[]).filter(matches)
       if(!explicit.length&&!pending.length&&!extra.length)continue
       const list=element('details')
       list.append(element('summary',bookLabel(book)+' 변경 전공 인정표 · 일치 '+explicit.length+'건 · 보류 '+pending.length+'건'))
       if(extra.length)list.append(element('p','참고 전용 '+extra.length+'건은 자동 인정에서 제외합니다.'))
       for(const [,code,cat,page,name,status] of [...explicit,...pending,...extra]){
        const source=book.supplement?.find(s=>s.unit===destination&&s.code===code)
        const flag=typeof status==='string'?(source?.reason?' · 참고 전용 (':' · 보류 (')+status+')':source?.limit?' · '+source.limit:''
        const row=element('p',name+' · '+code+' · 책자 '+cat+flag+' ')
        row.append(pageLink(book,page));list.append(row)
       }
       ref.append(list)
      }
      if(!evidence.length)return
      const more=element('details')
      more.append(element('summary','실제 공동 분반 대조 · '+evidence.length+'개'),element('p','시간표에서 함께 조회되는 분반이에요. 전공 인정은 수강 학기와 신청 이수구분을 확인하세요.'))
      for(const s of evidence)more.append(element('p',r.names[s.code]+' · '+s.code+' · '+terms[s.term]+' '+s.mode+' '+s.section+'반 · '+s.time))
      ref.append(more)
     }).catch(()=>ref.append(element('p','인정표·공동 분반 정보 확인 필요')))
    }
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
 // Earned credit comes from the same semester-specific ledger as the preview.
 // Planned entries can change category without affecting already earned credits.
 function trackChangeRows(report,p,q){
  const rows=[]
  const label=(track,kind)=>[track,kind==='일선'?'일반선택':kind].filter(Boolean).join(' ')
  const seen=new Set()
  for(const d of report.details){
   let kind
   if(d.status==='converted')kind='loss'
   else if(d.status==='promoted')kind='gain'
   else if(d.status==='review')kind='review'
   else if(d.status==='major'&&(d.from!==d.to||d.previous!==d.category))kind='change'
   else continue
   const before=label(d.from,d.previous)||'기존 구분 확인 필요'
   const after=kind==='loss'?'일반선택':kind==='review'?'확인 필요':label(d.to,d.category)
   const when=d.year?d.year+'년 '+names[d.term]:'수강 연도 미확인'
   rows.push({kind,name:d.name,code:d.code,credits:d.credits,when,before,after,reason:d.reason})
   seen.add(d.code)
  }
  const next=new Map(q.entries.map(x=>[x.id,x]))
  for(const x of p.entries){
   const y=next.get(x.id),c=catalog[x.code]
   if(!c?.cr||!y||seen.has(x.code))continue
   const before=classify(c,p),after=classify(c,q)
   if(before===after)continue
   seen.add(x.code)
   const s=status(x)
   const reason=s==='done'?'계획표의 구분 변화예요. 취득 당시의 전공 인정 결과와 다를 수 있어요.':
    statusLabel(s)+' 과목으로, 현재 취득 학점에는 포함되지 않아요.'
   rows.push({kind:'plan',name:c.name,code:x.code,credits:c.cr,when:calendarLabel(x.term),before,after,
    reason})
  }
  return rows
 }
 function showTrackChanges(target,report,p,q){
  const rows=trackChangeRows(report,p,q)
  const kinds=[
   ['loss','전공 미인정 예상','일반선택 전환'],
   ['gain','전공 인정 추가','일반선택 → 전공'],
   ['change','전공 인정 유지','트랙·이수구분 변경'],
   ['review','확인 필요','인정 여부 미확정'],
   ['plan','계획상 구분 변경','취득 전공학점 증감에서 제외']
  ]
  const view=element('div','','track-change-list')
  for(const [kind,title,description] of kinds){
   const group=rows.filter(row=>row.kind===kind)
   if(!group.length)continue
   const section=element('section','','track-change-group tc-'+kind)
   const total=group.reduce((sum,row)=>sum+row.credits,0)
   const head=element('h3',title)
   head.append(element('span',group.length+'과목'+(kind==='plan'?'':' · '+total+'학점')))
   section.append(head,element('p',description,'track-change-note'))
   for(const row of group){
    const item=element('article','','track-change-item')
    const course=element('div')
    course.append(element('b',row.name+' · '+row.credits+'학점'),element('small',row.code+' · '+row.when))
    const result=element('div')
    result.append(element('span',row.before+' → '),element('strong',row.after),element('small',row.reason))
    item.append(course,result)
    section.append(item)
   }
   view.append(section)
  }
  const note=report.converted?'일반선택으로 바뀌는 과목도 총 취득학점에는 남아요.':
   report.pending||report.unknown?'확인이 필요한 기록은 전공 미인정으로 확정하지 않았어요.':
   report.details.length?'전공에서 일반선택으로 바뀌는 취득 과목은 없어요.':'비교할 취득 과목이 없어요.'
  target.replaceChildren(element('p',note,'track-change-note'),view)
 }
 function earnedImpact(r,planMajor){
  const parts=[]
  // The plan classifies courses from the catalog, the ledger checks the term they were earned.
  if(r.recognized!==planMajor)parts.push('이수 당시 편성 기준 전공 인정 '+r.recognized+'학점')
  parts.push('일반선택 전환 '+r.converted+'학점','남은 전공 '+r.majorGap+'학점')
  if(r.additional)parts.push('추가 이수 필요 '+r.additional+'학점')
  if(r.pending)parts.push('인정 확인 필요 '+r.pending+'학점')
  if(r.unknown)parts.push('미확인 이력 '+r.unknown+'건')
  return parts.join(' · ')
 }
 function transfer(preview=null){
  const p=plan(),entry=Number(state.profile.entry),stats=confirmed121(p);
  const cohort=data.cohorts.find(c=>c.entry===entry);
  if(!stats||!cohort?.majorSplit){(preview||body).replaceChildren(element('p','학번과 현재 트랙을 등록한 2017~2026학번의 이수내역으로 비교할 수 있어요.'));return;}
  const rules={...cohort,sharedFoundation:data.sharedFoundation,...rules12()};
  const items=Array.from(new Set(state.history.map(row=>row.code)),record12).filter(Boolean);
  const units=data.coverage.units,listed=new Set(['SPRING','FALL'].flatMap(t=>data.coverage.terms[data.courseYear+'-'+t].listed));
  const options=Object.entries(units).filter(([id,name])=>listed.has(id)&&/(트랙|학과|전공|학부|학부제|과)$/.test(name))
   .sort((a,b)=>a[1].localeCompare(b[1],'ko')).map(([id,n])=>[id,n+' · '+id]);
  const idFor=name=>{const a=options.filter(([id])=>units[id].replace(/트랙$/,'')===name);return a.length===1?a[0][0]:''};
  const base=page==='simtrack'&&typeof simResult!=='undefined'&&simResult?.tracks?simResult.tracks:p.tracks;
  const ids=base.map(idFor),out=element('div'),controls=element('div','','hx-selects');
  if(preview){
   if(ids.includes('')||new Set(ids).size!==2){preview.textContent='전공 변경 학점 계산에서 정확한 전공 코드를 선택해 주세요.';return;}
   const r=transferHEXA({state,items,stats,coverage:data.coverage,rules,targets:ids});
   preview.replaceChildren(element('span',earnedImpact(r,Number(preview.dataset.planMajor))),
     button('과목별 근거와 배정 보기',()=>open(5)));
   const target=document.getElementById('track-course-changes')
   if(target)showTrackChanges(target,r,p,simResult)
   return;
  }
  let program='융합전공 I',choices={};
  out.setAttribute('aria-live','polite');
  body.append(element('h3',entry+'학번 · '+p.tracks.join(' + ')),element('p','취득이 확정된 과목만 비교해요. 아래 선택은 원본 성적과 계획을 바꾸지 않아요.','hx-note'),
    select('변경 후 과정',Object.keys(rules.majorPrograms).map(n=>[n,n]),program,v=>{program=v;choices={};pick()}),controls,out);
  function pick(){
   controls.replaceChildren(...rules.majorPrograms[program].map((_,i)=>select('변경 후 제'+(i+1)+'전공',[['','전공 선택'],...options.filter(([id])=>i===1||id!=='Y070')],ids[i]||'',v=>{ids[i]=v;choices={};paint()})));
   paint();
  }
  function paint(){
   const targets=ids.slice(0,rules.majorPrograms[program].length);
   let r;
   try{r=transferHEXA({state,items,stats,coverage:data.coverage,rules,targets,program,choices})}
   catch(e){out.replaceChildren(element('p',e.message));return}
   const tiles=element('div','','hx-tiles');
   for(const [label,val] of [['전공 인정 예상',r.recognized],['일선 전환 예상',r.converted],['추가 이수 증가',r.additional],['확인 필요',r.pending]]){
    const box=element('div');box.append(element('span',label),element('b',val+'학점'));tiles.append(box);
   }
   out.replaceChildren(tiles,element('p','일선 → 전공 '+r.promoted+'학점은 전공 인정 예상에 포함돼요. 총 취득 '+r.earned+'학점은 유지돼요.','hx-note'));
   if(r.pending||r.unknown||stats.unassigned)out.append(element('p','확인 필요 학점은 변경 후 전공에서 제외한 임시 계산이에요. 기존 미배정 '+stats.unassigned+'학점, 학점을 확인할 수 없는 이력 '+r.unknown+'건이 있어요. 재배정 결과에 따라 차이가 바뀔 수 있어요.','hx-warning'));
   if(targets.some(id=>!units[id].endsWith('트랙')||id==='Y070'))out.append(element('p','학과·전공별 별도 이수량과 창업트랙 확정 기준은 학부 확인이 필요해요. 선택한 과정 기준으로만 비교해요.','hx-warning'));
   out.append(summary('남은 전공 '+r.priorGap+' → '+r.majorGap+'학점', '현재 융합전공 I 기준 대비 '+(r.delta===0?'변동 없음':Math.abs(r.delta)+'학점 '+(r.delta>0?'증가':'감소'))+'. 총 졸업학점까지 '+r.totalGap+'학점, 전공 부족분까지 고려하면 최소 '+r.minimum+'학점이 남아요. 교양·세부 지정과목 및 졸업심사는 별도예요.'));
   for(const t of r.after)out.append(summary(t.name+' · '+t.earned+' / '+t.goal+'학점','남은 전공 '+t.gap+'학점 중 전기 '+t.basicGap+'학점, 전필 '+t.reqGap+'학점 부족'));
   if(r.shared)out.append(element('p','공통 전공기초는 한쪽에서만 충족해도 돼요. 트랙별 총량은 유지해요.','hx-note'));
   out.append(element('h3','과목별 예상 이수구분'),element('p','수강 당시의 학기·학수번호·학점으로 대조한 예상치예요. 공통 과목은 기존 배정 우선, 없으면 첫 번째 일치 전공에 배정해요. 실제 재배정과 대체 인정은 종정시에서 확인하세요.','hx-note'));
   if(!r.details.length)out.append(element('p','비교할 취득 과목이 없어요.'));
   const labels={general:'교양 유지',converted:'일선',elective:'일선 유지',review:'확인 필요'};
   for(const d of r.details){
    const line=element('article','','hx-transfer'),name=element('b',d.name+' · '+d.credits+'학점');
    const from=d.previous?[d.from,d.previous].filter(Boolean).join(' ')+' → ':'';
    line.append(name,element('div',from+(labels[d.status]||d.to+' '+d.category)),element('small',[d.code,(d.year||'연도 미상')+' '+names[d.term],d.reason].join(' · '),'hx-note'));
    if(d.options.length>1)line.append(select('배정 가정',d.options.map(x=>[x.unit,x.name+' '+x.category]),d.unit,v=>{choices[d.code]=v;paint()}));
    out.append(line);
   }
   out.append(sources(['answer','recognition','assign','major','curriculum','selection'].filter(k=>data.evidence[k])));
  }
  pick();
 }
 function inventory(){
  const report=element('div');body.append(report)
  getEvidence().then(({counts:c,asOf,handbooks})=>{
   const h=c.handbooks,books=element('details')
   books.append(element('summary','학기별 인정표 · '+handbooks.length+'개 학기 · 일치 '+h.totalListed+'건 · 보류 '+h.totalReview+'건'))
   books.append(element('p','확보한 범위만 표시합니다. 한 학기·소속·학수번호를 한 건으로 세며, 미수록 과목의 인정 여부는 학교 확인이 필요해요.'))
   books.append(button('보류 재검증 '+h.recheck.reviewed+'건 · 확인 '+h.recheck.resolved+'건 · 보류 유지 '+h.recheck.remaining+'건',()=>jumpToCourse('','RECHECK')))
    if(h.followUp){
     books.append(button('2차 재검증 '+h.followUp.reviewed+'건 · 보류 유지 '+h.followUp.remaining+'건',()=>jumpToCourse('','FOLLOWUP')),
      button('추가 일치 '+h.supplementListed+'건',()=>jumpToCourse('','ADDED')),
      button('참고 전용 '+h.referenceOnly+'건 · 자동 인정 제외',()=>jumpToCourse('','REF')),
      button('2026년 2학기 수강 유의사항 '+h.enrollmentNotes+'개 코드',()=>jumpToCourse('','ENROLL')))
    }
   books.append(element('p','2017~2020년, 2021년 1학기, 2022년의 학기별 상호인정표는 아직 확보하지 못했습니다.'))
   for(const b of handbooks)books.append(button(bookLabel(b)+' · 일치 '+b.listed.length+'건 · 보류 '+b.review.length+'건',()=>jumpToCourse('',bookKey(b))))
   report.append(books)
   report.append(summary('분반 자료 · '+asOf,c.sections+'개 분반 중 공동 분반 '+c.multi+'개 · 편성 대조 보류 '+c.held+'행. 네 학기 시간표의 조회 결과이며 특별과정은 따로 확인하세요.'),
    summary('학교 원문 대조','2026년 1학기 구·신 코드 '+c.replacements+'건 · 학교 교과목 소개 '+c.officialDescriptions+'건 · 기본 정보 '+c.officialCards+'건 · 교육과정표 '+c.officialDirectory+'건 · 학과 추가 안내 '+h.departmentalNotes+'건'),
    summary('동일 교과목과 학습 자료','조회 그룹 '+c.identical+'개 · 새로 연결한 그룹 '+c.applied+'개 · 과목명 확인 필요 '+c.unresolved+'개 · 학습 예시 '+c.lessons+'개 · 권장 순서 '+c.edges+'건 · 진로 '+c.careers+'개'),
    button('과목별 근거 보기',()=>show(7)))
  }).catch(()=>report.append(element('p','분반 자료를 확인할 수 없어요.')))
  const c=data.coverage,s=c.summary;
  if(!s){body.append(element('p','집계 자료를 불러오지 못했어요.'));return}
  const stats=g=>'목록 '+g.listed+'개 중 과목표 '+g.loaded+'개 · 조회 결과 없음 '+g.empty+'개 · 미확보 '+g.missing+'개'+(g.additional?' · 목록 밖 교차 편성 '+g.additional+'개':'');
  body.append(element('h3','2017~2026년 교과목 자료'),
   element('p','학수번호 '+s.codes.toLocaleString('ko-KR')+'개 · 학기와 소속별 편성 '+s.rows.toLocaleString('ko-KR')+'건'),
   summary('정규학기',stats(s.regular)),summary('계절학기',stats(s.seasonal)),
   summary('과목명 확인 필요',(s.untitledCodes??0)+'개 학수번호 · '+(s.untitledRows??0)+'건의 편성은 학교 원본에 과목명이 없어요.'),
   summary('학번별 졸업요건',s.trackCodes+'개 트랙 코드 · 정규학기 편성표 '+s.trackTables+'개 · 연도와 트랙 조합별 심사 안내 '+s.reviewPairs+'개'),
   element('p','학과별 별도 심사와 개인별 학점 인정은 학교 확인이 필요해요. 결과가 비어 있거나 미확보인 경우 미인정으로 판정하지 않아요.','hx-note'));
  for(const [y,g] of Object.entries(s.byYear).reverse()){
   const d=element('details');
   d.append(element('summary',y+'년 · 편성 '+g.rows.toLocaleString('ko-KR')+'건 · 미확보 '+g.missing+'개'));
   for(const [t,label] of Object.entries(names)){
    const slot=c.terms[y+'-'+t];if(!slot)continue;
    const list=arr=>arr.map(id=>c.units[id]+' ('+id+')').join(', ');
    d.append(element('h4',label+' · '+slot.rows+'건'));
    if(slot.empty.length)d.append(element('p','조회 결과 없음 · '+list(slot.empty)));
    if(slot.missing.length)d.append(element('p','미확보 · '+list(slot.missing)));
   }
   body.append(d);
  }
  body.append(sources(['curriculum','season','department','recognition']));
 }
 // Resolve the shared snapshot once. History, plan and search terms stay in the browser.
 let reference,focusCode='',focusTerm=''
 const getEvidence=()=>reference??=read(endpoint+'/evidence').catch(e=>{reference=null;throw e})
 const localNames=(r,k)=>r.names[k]||record12(k)?.name||k
 function jumpToCourse(code,t){
  focusCode=code;focusTerm=t;show(7)
 }
 async function explore(){
  const token=seq,box=element('div'),controls=element('div','','hx-selects')
  body.append(controls,box);box.append(element('p','교과목 자료를 조회하고 있어요.'))
  let r
  try{r=await getEvidence()}catch{box.replaceChildren(button('다시 조회',()=>show(7)));return}
  if(token!==seq)return
  const q=element('input'),label=element('label','과목명 또는 코드')
  q.type='search';q.placeholder='예) 알고리즘';q.value=focusCode;label.append(q)
  let term=focusTerm||'ALL',more=15
  focusTerm='';focusCode=''
  const units=id=>(data.coverage.units[id]||id)
  const groups=new Map(),dictionary=new Map(Object.entries(r.names))
  const school=r.spring2026
  const index=new Map()
  for(const book of r.handbooks)for(const part of ['listed','review','referenceOnly']){
   for(const [unit,code,cat,page,title,value] of book[part]||[]){
    if(!index.has(code))index.set(code,[])
    const check=book.rechecked.find(a=>a.unit===unit&&a.code===code)
    const source=book.supplement?.find(a=>a.unit===unit&&a.code===code)
    index.get(code).push({book,unit,cat,page,title,check,source,part,reason:part==='listed'?'':value})
    if(title&&!dictionary.has(code))dictionary.set(code,source?.catalogName||title)
   }
  }
  const mapped=new Set(school.replacements.flatMap(x=>x.slice(1,3)))
  for(const code of [...index.keys(),...mapped]){
   if(!dictionary.has(code))dictionary.set(code,record12(code)?.name||'원문 코드 확인')
  }
  for(const [id,map] of Object.entries(r.identical)){
   for(const [code,name] of Object.entries(map)){
    if(!groups.has(code))groups.set(code,[])
    groups.get(code).push(id)
    if(!dictionary.has(code))dictionary.set(code,name)
   }
  }
  for(const code of Object.keys(r.unknown))dictionary.set(code,'과목명 확인 필요')
  const filters=[['ALL','모든 자료'],...Object.entries(names),['CROSS','전체 학기 인정표'],['REVIEW','인정 보류'],['RECHECK','보류 재검증 내역'],...r.handbooks.map(b=>[bookKey(b),bookLabel(b)+' 인정표']),['CHANGE','2026년 1학기 구·신 과목'],['EQ','동일 교과목'],['SOURCE','학교 과목 소개'],['CARD','학교 과목 기본 정보'],['MISSING','과목명 미확인'],['STUDY','학습 내용']]
  filters.push(['DIRECTORY','학교 교육과정표'],['FOLLOWUP','2차 재검증'],['ADDED','추가 일치'],['REF','참고 전용'],['ENROLL','수강 유의사항'])
  for(const code of Object.keys(r.enrollmentNotes||{}))if(!dictionary.has(code))dictionary.set(code,r.names[code]||(code==='V041007'?'머신러닝 (폐지)':'과목명 확인 필요'))
  controls.append(label,select('자료 · '+r.year+'년 분반',filters,term,v=>{term=v;more=15;paint()}))
  const normalize=s=>s.toLowerCase().replaceAll(' ','')
  const onlyBooks=()=>term.startsWith('BOOK-')||['CROSS','REVIEW','RECHECK','FOLLOWUP','ADDED','REF'].includes(term)
  const relevant=({book,part,check,source})=>term==='RECHECK'?!!check:term.startsWith('BOOK-')?term===bookKey(book):
   term==='FOLLOWUP'?!!check?.followUp:term==='REF'?part==='referenceOnly':term==='ADDED'?source?.status==='listed':
   term==='REVIEW'?part==='review':names[term]?book.year===r.year&&term===book.term:term!=='CHANGE'
  function detail(code,name,sections){
   const box=element('details'),head=element('summary',name+' · '+code+(sections.length?' · '+sections.length+'개 분반':''))
   box.append(head)
   if(r.unknown[code])box.append(element('p','학교 원문에 과목명이 없어 추천에서 제외했어요. '+r.unknown[code].join(', ')))
   if(r.officialDescriptions[code])box.append(link('한성대 교과목 소개',r.officialDescriptions[code]))
   if(r.officialCards[code])box.append(link('한성대 과목 기본 정보',r.officialCards[code]))
   if(r.officialDirectory[code])box.append(link('학과 교육과정표에서 '+code+' 확인',r.officialDirectory[code]))
   const before=r.prerequisites[code]
   if(before)box.append(element('p','학교 소개에 명시된 선수과목 · '+localNames(r,before)+' ('+before+'). 수강 제한은 별도로 확인하세요.'))
   const official=(label,page)=>{
    const row=element('p',label+' ')
    row.append(link('학교 시간표 '+page+'쪽',school.pageBase+'#page='+page));box.append(row)
   }
   const guidance=r.enrollmentNotes?.[code]
   if(guidance&&!onlyBooks()&&(!names[term]||term===guidance.term)){
    const b=r.handbooks.find(x=>x.year===guidance.year&&x.term===guidance.term)
    if(b)box.append(element('p',bookLabel(b)+' 수강 안내 · '+guidance.text),pageLink(b,guidance.page))
   }
   for(const {book,unit,cat,page,title,reason,check,source,part} of (index.get(code)||[]).filter(relevant)){
    const row=element('p',bookLabel(book)+' · '+units(unit)+' · '+(title&&title!==name?title+' · ':'')+'책자 '+cat+
     (part==='referenceOnly'?' · 참고 전용 (자동 인정 제외) · '+reason:reason?' · 보류 ('+reason+')':' · 편성 일치')+' ',reason?'hx-warning':'')
    row.append(pageLink(book,page))
    if(source?.limit)row.append(element('span',' · '+source.limit))
    if(source?.section)row.append(element('span',' · 책자 '+source.section+'분반 '+(source.time||'시간 미표기')))
    if(check){
     row.append(element('span',' · 재검증 '+(reason?'보류':'확인')+' · '+
      (check.corrected?'원문 '+check.originalCode+' → '+code+' · ':'')+check.note+' '))
     if(check.checkPage)row.append(pageLink(book,check.checkPage))
     if(check.url)row.append(link(check.corrected?'다른 판본 76쪽':'학과 교육과정',check.url))
     if(check.directory)row.append(link('학과 교육과정',check.directory))
     if(check.followUp){
      row.append(element('span',' · 2차 재검증 · '+check.followUp.note+' '))
      if(check.followUp.url)row.append(link('추가 대조 원문',check.followUp.url))
     }
    }
    box.append(row)
   }
   if(!onlyBooks()&&(!names[term]||term==='SPRING')){
    for(const [u,old,next,p] of school.replacements)if(code===old||code===next)
     official('2026년 1학기 '+units(u)+' 동일과목 안내 · '+old+' → '+next+' (전공 변경은 별도 심사)',p)
   }
   if(r.lessons[code])box.append(element('p','학습 예시 · '+r.lessons[code]))
   for(const [idx,label] of [[1,'먼저 공부하기'],[0,'이어서 공부하기']]){
    const list=r.edges.filter(e=>e[idx]===code).map(e=>e[1-idx])
    if(list.length){
     const line=element('div',label+' (권장) ','hx-links')
     for(const n of list)line.append(button(localNames(r,n),()=>jumpToCourse(n,'')))
     box.append(line)
    }
   }
   for(const s of sections){
    box.append(summary(r.year+'년 '+names[s.term]+' · '+s.mode+' '+s.section+'분반', (s.time||'시간 미표기')+' · '+s.units.map(units).join(', ')))
   }
   if(!onlyBooks()&&!sections.length)box.append(element('p','분반 정보가 없어요. 종정시에서 실제 개설 여부를 확인하세요.'))
   for(const id of groups.get(code)||[]){
    const list=Object.entries(r.identical[id]).filter(([k])=>k!==code).map(([k,n])=>n+' ('+k+')')
    box.append(summary('동일과목 그룹 '+id+' · '+(r.groups[code]==='HSU-EQ-'+id?'중복 산정 방지 적용':'원문 확인 필요'),list.join(' · ')))
   }
   if(!groups.has(code))box.append(element('small','조회된 동일과목 그룹 없음 · 대체 가능 여부는 학과 확인'))
   return box
  }
  function paint(){
   const input=normalize(q.value),matches=[]
   box.replaceChildren(element('p','시간은 종정시 교시 기준이에요. 공동 분반과 동일과목은 전과 후 전공 인정 확정 근거가 아니에요.','hx-note'))
   if(names[term])box.append(element('p',r.scope[term]))
   for(const [code,name] of dictionary){
    const refs=(index.get(code)||[]).filter(relevant)
    if(onlyBooks()&&!refs.length)continue
    if(input&&!normalize(code+' '+name).includes(input)&&!refs.some(x=>normalize(x.title+' '+units(x.unit)+' '+(x.check?.originalCode||'')+' '+(x.check?.sourceName||'')).includes(input)))continue
    if(term==='CARD'&&!r.officialCards[code])continue
    if(term==='ENROLL'&&!r.enrollmentNotes?.[code])continue
    if(term==='DIRECTORY'&&!r.officialDirectory[code])continue
    const s=onlyBooks()?[]:(r.sections[code]||[]).filter(x=>!names[term]||term===x.term)
    if(term==='CROSS'&&!index.has(code)||term==='CHANGE'&&!mapped.has(code)||term==='SOURCE'&&!r.officialDescriptions[code])continue
    if(names[term]&&!s.length||term==='EQ'&&!groups.has(code)||term==='MISSING'&&!r.unknown[code]||term==='STUDY'&&!r.lessons[code])continue
    matches.push([code,term.startsWith('BOOK-')&&refs[0]?.title||name,s])
   }
   box.append(element('h3','조회 결과 '+matches.length+'과목'))
   for(const row of matches.slice(0,more)){
    const item=detail(...row);item.open=matches.length===1;box.append(item)
   }
   if(matches.length>more)box.append(button('더 보기',()=>{more+=25;paint()}))
   const links=element('div','','hx-links')
   links.append(link('시간표',r.sources.time),link('동일과목',r.sources.groups),link('전공 상호인정 안내',r.sources.rules))
   box.append(links)
  }
  q.addEventListener('input',()=>{more=15;paint()});paint()
 }
 async function paths(){
  const token=seq,box=element('div')
  body.append(box)
  let r
  try{r=await getEvidence()}catch{box.append(button('다시 조회',()=>show(8)));return}
  if(token!==seq)return
  const pane=element('div')
  const draw=i=>{
   const x=r.careers[i]
   pane.replaceChildren(summary('준비 역량',x.skills),summary('실습 목표',x.project),summary('관련 자격 예시',x.certificate))
   for(const code of x.codes){
    const item=summary(localNames(r,code),r.lessons[code])
    item.append(button('분반·학습 순서',()=>jumpToCourse(code,'')));pane.append(item)
   }
  }
  box.append(element('p','팀에서 정리한 학습 예시예요. 필수 선수과목이나 자격증 취득 요건은 학교와 시행 기관에서 확인하세요.','hx-note'),
   select('목표 직무',r.careers.map((x,i)=>[i,x.job]),0,draw),pane)
  draw(0)
 }
 function limitsPanel(){
  const out=element('div'),controls=element('div','','hx-selects'),p=plan()
  const slots=ALL_TERMS.filter(t=>t>=state.profile.current&&t>0&&!planBlocked(p,t))
  if(!slots.length||!Number.isInteger(state.timelineBase)){body.append(element('p','학업 계획의 시작 연도와 재학 학기를 먼저 확인하세요.'));return}
  let t=slots[0]
  const key=()=>year12(t)+'-'+term12(t)
  function paint(){
   const season=!Number.isInteger(t),regular=rules12().regularLimit??18
   const byTerm=state.profile.creditCaps||{}
   const current=termLimitHEXA(t)
   const options=season?[[6,'계절학기 6학점']]:[[18,'일반 18학점'],[15,'학사경고 제한 15학점'],[19,'이월 1학점'],[20,'이월 2학점'],[21,'이월 3학점 또는 초과 허가']]
   const load=new Set([...p.entries,...state.history].filter(x=>x.term===t&&!['cancelled','failed'].includes(x.status)).map(e=>e.code))
   const credits=[...load].reduce((s,c)=>s+(record12(c)?.credits||0),0)
   const report=element('div'),detail=element('p')
   const changed=cap=>{
    detail.textContent='등록한 과목 '+credits+'학점 · '+(credits>cap?(credits-cap)+'학점 초과':(cap-credits)+'학점 남음')
    report.replaceChildren(detail)
    if(cap!==current&&options.some(([v])=>v===cap)){
     report.append(button('이 학기 계획에 '+cap+'학점 한도 적용',()=>{
      state.profile.creditCaps={...byTerm,[key()]:cap};save();render();paint()
     }))
    }
   }
   out.replaceChildren(summary('계획에 적용 중인 한도 · '+current+'학점',season?'교류학점 포함. 정규학기와 별도로 계산해요.':'일반 한도 '+regular+'학점. 이월과 성적 우수 초과 신청을 중복해서 더하지 않아요.'))
   if(!season&&regular===18)out.append(select('학교에서 확인한 신청 가능 학점',options,current,v=>changed(+v)))
   out.append(report);changed(current)
  }
  controls.append(select('계획 학기',slots.map(v=>[v,year12(v)+'년 '+names[term12(v)]]),t,v=>{t=+v;paint()}))
  body.append(controls,out,summary('학사경고와 예외','직전 학기 경고자는 원칙적으로 15학점이에요. 지도교수 상담과 학습능력향상프로그램 이수로 제한이 해제된 경우 종정시에서 한도를 확인하세요. 이월은 최대 3학점이며 경고자 등은 제외돼요.'),
   element('p','2017~2026학번 일반 재학생 기준이에요. 학교 수강신청에는 영향을 주지 않아요.','hx-note'))
  const links=element('div','','hx-links')
  for(const [n,l] of [[6226,'이월 기준'],[6232,'학사경고'],[6240,'계절학기']])links.append(link(l,'https://www.hansung.ac.kr/hansung/'+n+'/subview.do'))
  body.append(links);paint()
 }
 views.push(['학기별 편성',curriculum],['변경 학점 계산',transfer],['자료 구축 현황',inventory],['과목·분반',explore],['진로별 학습',paths],['학기별 한도',limitsPanel]);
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
 document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-hxcourse]')
  if(!b)return
  focusCode=b.dataset.hxcourse;focusTerm=b.dataset.hxsemester;open(7)
 })
 document.querySelector('.topbar .row')?.append(button('학사 기준',()=>open()));
 document.addEventListener('click',ev=>{const b=ev.target.closest('[data-hxref]');if(b)open(Number(b.dataset.hxref));});
 for(const [id,i,label] of [['grad',0,'학번별 졸업요건'],['track',1,'전공별 심사 기준'],['simtrack',2,'트랙 변경·학점 인정 기준']]){
  const view=workspaceViews[id];if(!view)continue;
  workspaceViews[id]=()=>'<div class="hx-ribbon"><b>한성대학교 학사 기준</b><button class="hx-action" data-hxref="'+i+'">'+label+' 보기</button><button class="hx-action" data-hxref="5">전공 변경 학점 계산</button></div>'+view();
 }
 const activity=workspaceViews.activity;
 const simulate=workspaceViews.simtrack;
 if(simulate)workspaceViews.simtrack=()=>{
  const html=simulate();
  if(!simResult?.tracks)return html;
  queueMicrotask(async()=>{
   const node=document.getElementById('hx-transfer-preview');
   if(!node)return;
   node.textContent='취득 과목 확인 중…';
   try{data=await(request??=read(endpoint));if(node.isConnected&&page==='simtrack')transfer(node);}
   catch{request=null;node.textContent='학사 기준에서 전공 변경 학점을 다시 조회해 주세요.';}
  });
  return html;
 };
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
