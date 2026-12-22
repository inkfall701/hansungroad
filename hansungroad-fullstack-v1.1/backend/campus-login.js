'use strict';
document.querySelector('#signin').addEventListener('submit',async event=>{
 event.preventDefault();
 const form=event.currentTarget,status=document.querySelector('aside'),button=form.querySelector('button');
 button.disabled=true;status.textContent='가상 계정을 확인하고 있어요.';
 try{
  const res=await fetch('/session/login',{method:'POST',headers:{'Content-Type':'application/json','X-HR':'1'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
  const json=await res.json();
  if(!res.ok)throw Error(json.error||'잠시 후 다시 시도하세요.');
  location.replace('/');
 }catch(e){status.textContent=e.message;button.disabled=false;form.elements.password.value='';}
});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
