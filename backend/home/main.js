'use strict';
const steps=document.querySelectorAll('.steps button[aria-controls]');
for(const step of steps)step.addEventListener('click',()=>{
 for(const other of steps){
  other.setAttribute('aria-pressed',String(step===other));
  document.getElementById(other.getAttribute('aria-controls')).hidden=step!==other;
 }
});
