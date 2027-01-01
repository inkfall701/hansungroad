;(function(){
'use strict';
const steps=document.querySelectorAll('.steps button[aria-controls]');
for(const step of steps)step.addEventListener('click',()=>{
 for(const other of steps){
  other.setAttribute('aria-pressed',String(step===other));
  document.getElementById(other.getAttribute('aria-controls')).hidden=step!==other;
 }
});

})()
;(function(){
 'use strict'
 if(window.hexaTheme143)return
 window.hexaTheme143=true
 const root=document.documentElement,key='hsu:theme:choice'
 const svg=path=>'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>'
 const moon='M20.8 15A9 9 0 0 1 9 3.2 9 9 0 1 0 20.8 15Z'
 const sun='M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4'
 const button=()=>{const b=document.createElement('button');b.type='button';b.className='hx-theme-toggle';b.addEventListener('click',()=>apply(root.dataset.hxTheme==='dark'?'light':'dark',true));return b}
 const apply=(mode,persist=false)=>{
  mode=mode==='dark'?'dark':'light';root.dataset.hxTheme=mode
  root.style.colorScheme=mode
  const meta=document.querySelector('meta[name="theme-color"]')
  if(meta)meta.content=mode==='dark'?'#111214':'#ffffff'
  if(persist)try{localStorage.setItem(key,mode)}catch{}
  const dark=mode==='dark',label=dark?'다크 모드 · 라이트 모드로 전환':'라이트 모드 · 다크 모드로 전환'
  for(const b of document.querySelectorAll('.hx-theme-toggle')){b.innerHTML=svg(dark?moon:sun);b.title=label;b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',String(dark))}
  for(const b of document.querySelectorAll('[data-hx-theme-choice]'))b.setAttribute('aria-pressed',String(b.dataset.hxThemeChoice===mode))
  for(const status of document.querySelectorAll('.hx-theme-current'))status.textContent=dark?'현재 다크 모드':'현재 라이트 모드'
 }
 const brand=document.querySelector('#sidebar .brand'),compact=document.querySelector('.hx-compact'),header=document.querySelector('header .wrap')
 if(brand){const b=button(),close=brand.querySelector('.hx-close');if(close)close.before(b);else brand.append(b);if(compact)compact.lastElementChild?.before(button())}
 else if(header)header.append(button())
 let mode='light';try{mode=localStorage.getItem(key)||mode}catch{}apply(mode)
 document.addEventListener('click',e=>{
  const choice=e.target.closest?.('[data-hx-theme-choice]'),mode=choice?.dataset.hxThemeChoice
  if(mode==='light'||mode==='dark')apply(mode,true)
 })
 window.addEventListener('storage',e=>{if(e.key===key)apply(e.newValue)})
})()


