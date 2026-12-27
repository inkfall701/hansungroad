'use strict';
(()=>{
 const byId=id=>document.getElementById(id);
 const menu=byId('menu'),toggle=byId('toggle');
 function openMenu(open){
  menu.classList.toggle('open',open);
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기');
 }
 toggle.addEventListener('click',()=>openMenu(!menu.classList.contains('open')));
 document.addEventListener('click',event=>{
  if(!toggle.contains(event.target))openMenu(false);
 });
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&menu.classList.contains('open')){openMenu(false);toggle.focus()}
 });
 const links=[...menu.querySelectorAll('a')];
 const sections=links.map(a=>byId(a.hash.slice(1)));
 const select=(group,i,value)=>group.forEach((el,j)=>{
  if(i===j)el.setAttribute('aria-current',value);
  else el.removeAttribute('aria-current');
 });
 let frame=0,current=-1;
 function updateMenu(){
  frame=0;
  let index=0;
  const y=document.querySelector('header').offsetHeight+Math.min(120,innerHeight*.18);
  sections.forEach((node,i)=>{if(node.getBoundingClientRect().top<=y)index=i});
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)index=sections.length-1;
  if(current!==index){current=index;select(links,index,'location')}
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(updateMenu)}
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule);
 updateMenu();
 const cards=[...document.querySelectorAll('[data-view]')];
 const road=byId('sample-body').firstElementChild;
 const pages={
  road:['나의 진로로드맵',byId('feature-text').textContent,'로드맵','학기별 계획',null],
  timetable:['개인시간표','현재 수강 중인 과목의 수업 시간을 확인하고, 계획한 활동을 같은 시간표에서 살펴보세요.','시간표','겨울 계절학기',[['수강 중','실전형 AI 활용','3학점'],['수강 중','AI응용 창업 프로젝트','3학점'],['합계','2과목','6학점']]],
  grad:['졸업요건 종합분석','이수한 학점과 앞으로 필요한 학점을 영역별로 확인하세요. 트랙과 교양을 선택하면 어떤 이수 구분에서 몇 학점이 부족한지도 알 수 있어요.','졸업요건 분석','취득 학점 현황',[['총학점','취득 67 / 130학점','63학점 남음'],['제1트랙','웹공학','18 / 39학점'],['제2트랙','기업경영','21 / 39학점']]],
  activity:['비교과 활동','관심 분야에 맞는 교내 프로그램을 확인하고, 참여하고 싶은 활동을 학기별 로드맵에 추가하세요.','비교과 활동','비교과 계획 세우기',[['탐색','관심 분야와 모집 상태 선택'],['확인','참여 일정과 포인트 확인'],['계획','원하는 학기에 활동 추가']]],
  simtrack:['트랙 변경과 휴학','트랙을 바꿨을 때 과목별 인정 학점이 어떻게 달라지는지 비교하세요. 휴학을 고민 중이라면 복학 이후 학기 계획도 미리 볼 수 있어요.','변경 시뮬레이션','트랙 변경 예시',[['제1트랙','웹공학','유지'],['제2트랙','기업경영 → 모바일소프트웨어'],['결과','인정 과목과 학점 비교']]],
  goal:['AI 진로 설계','이수한 수업과 프로젝트, 직무에 맞는 채용공고를 바탕으로 졸업 후 5년을 설계하세요. 연차별 실습과 완료 기준을 함께 추천해요.','진로 설계','웹 서비스 기획과 백엔드 개발',[['1년차','예약 API 구현 및 시연'],['2년차','동시 신청과 중복 처리 검증'],['3년차','조회 성능 측정 및 개선']]]
 };
 let selected=0;
 function show(index,scroll){
  selected=(index+cards.length)%cards.length;
  const key=cards[selected].dataset.view;
  const [title,description,label,caption,rows]=pages[key];
  select(cards,selected,'true');
  byId('number').textContent=String(selected+1).padStart(2,'0')+' / 06';
  byId('feature-name').textContent=title;
  byId('feature-text').textContent=description;
  byId('sample-label').textContent=caption;
  byId('try').href='/demo?view='+key;
  byId('try').firstChild.nodeValue=label+' 체험하기 ';
  const body=byId('sample-body');
  if(!rows)body.replaceChildren(road);
  else{
   const stack=document.createElement('div');
   stack.className='rows';
   rows.forEach(([kind,value,detail],i)=>{
    const row=document.createElement('div'),name=document.createElement('b');
    row.className=['blue','teal','violet'][i];
    name.textContent=kind;
    row.append(name,value);
    if(detail){const amount=document.createElement('i');amount.textContent=detail;row.append(amount)}
    stack.append(row);
   });
   body.replaceChildren(stack);
  }
  if(scroll)byId('features').scrollIntoView({block:'start'});
 }
 const go=(index,scroll=false)=>{
  show(index,scroll);
  history.replaceState(null,'',cards[selected].hash);
 };
 cards.forEach((el,i)=>el.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();go(i,true);
 }));
 byId('previous').addEventListener('click',()=>go(selected-1));
 byId('next').addEventListener('click',()=>go(selected+1));
 function fromHash(){
  const i=cards.findIndex(el=>el.hash===location.hash);
  if(i!==-1)show(i,true);
 }
 window.addEventListener('hashchange',fromHash);
 fromHash();
})();
