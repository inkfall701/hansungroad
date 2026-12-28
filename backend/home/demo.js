'use strict';
(()=>{
 const bar=document.createElement('div');
 bar.className='hr-bar';
 bar.setAttribute('aria-label','가상 학생 체험');
 const note=document.createElement('b');
 const fresh=campusStore.data.freshmanTrial;
 note.textContent=(fresh?'신입생 체험 중':'가상 학생 A 예시로 체험 중')+' · 새로고침하면 초기화돼요.';
 bar.append(note);
 for(const [label,path] of [[fresh?'내 정보':'진로로드맵',fresh?'settings':'road'],[fresh?'재학생 체험':'신입생 체험','switch'],['처음부터','reset'],['체험 종료','exit']]){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  if(path==='exit')button.className='hr-primary';
  button.addEventListener('click',()=>{
   if(path==='exit')location.replace('/home');
   else if(path==='switch')location.replace(fresh?'/demo':'/demo?view=freshman');
   else if(path==='reset')location.reload();
   else navigate(path);
  });
  bar.append(button);
 }
 document.querySelector('.topbar').after(bar);
 const pageName=new URLSearchParams(location.search).get('view');
 // Choose the demo destination before the first paint, including on reload.
 if(fresh)navigate('settings');
 else if(['builder','road','grad','timetable','activity','simtrack','goal'].includes(pageName))navigate(pageName);
 else render();
})();
