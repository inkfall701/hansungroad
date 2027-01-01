'use strict';
const campusStore=(()=>{
 const holder=document.getElementById('campusData');
 const data=JSON.parse(holder.textContent);holder.remove();
 if(data.trial===true&&typeof location.search==='string'&&new URLSearchParams(location.search).get('view')==='freshman'){
  data.body=null;data.careerIndex=[];data.freshmanTrial=true;
 }
 const names=new Set(Object.keys(dataset.trackNames));
 for(const t of data.tracks){
  dataset.trackNames[t]=t;
  dataset.trackRules[t]={credits:39,required:[],note:'학년별 개설 이력 · 학점 기준은 졸업요건 종합분석 참고'};
 }
 const real=new Map(data.items.map(c=>[c.code,c]));
 for(const name of names)dataset.trackNames[name]+=' (예시)';
 if(!data.body||data.body.profile?.tracksPending||data.body.profile?.admissionPolicy){
  // Keep two empty slots usable by the credit ledger, but never offer
  // either as a real track or assign a graduation target to it.
  Object.defineProperty(dataset.trackNames,'',{value:'미선택'});
  Object.defineProperty(dataset.trackRules,'',{value:{credits:null,required:[]}});
 }
 dataset.courses=dataset.courses.filter(c=>!real.has(c.id));
 for(const row of data.items){
   if(row.kind==='PROGRAM'&&Object.hasOwn(PROGRAM_BY_ID,row.code))continue;
   dataset.courses.push({id:row.code,name:row.name,cr:row.credits,base:row.baseCategory,tracks:row.tracks,byTrack:row.perTrack,
   season:row.offeredTerms.length===1?({SPRING:1,FALL:2}[row.offeredTerms[0]]||0):0,pre:row.prerequisites,
   why:(row.kind==='PROGRAM'?'과거 활동 기록 · 신규 모집 제외':'과거 개설 이력 · 향후 개설과 학점 인정은 별도 확인'),pt:row.points});
 }
 let rev=data.rev,last=JSON.stringify(data.body),pending=null,timer=null,running=null,failed=null;
 const label=s=>{const el=document.getElementById('campus-status');if(el)el.textContent=s};
 const request=async(name,body={})=>{
   const r=await fetch('/session/'+name,{method:'POST',headers:{'Content-Type':'application/json','X-HR':'1','X-HR-Account':data.account},body:JSON.stringify(body)});
   if(r.status===401){document.body.replaceChildren();location.replace('/');throw Error('세션이 만료됐어요.');}
   if(r.status===413)throw Error('저장 용량을 초과했어요. 계획 사본 수를 줄여 주세요.');
   const v=await r.json();if(!r.ok)throw Error(v.error||'요청이 실패했어요.');
   return v;
 };
 function save(body){
  // Account notes may grow after notifications were generated. Fit only inbox
  // cards before serialization; academic records and dedupe keys stay intact.
  if(body?.activityCenter170&&typeof ActivityCenter170!=='undefined'&&ActivityCenter170)ActivityCenter170.prepareSave(body);
  const raw=JSON.stringify(body);
  if(raw===last&&!pending&&!running)return;
  pending=raw;clearTimeout(timer);label('저장 중…');timer=setTimeout(()=>flush().catch(()=>{}),300);
 }
 async function flush(){
  clearTimeout(timer);
  if(running)await running;
  if(pending===null){if(failed)throw failed;return}
  running=(async()=>{
   while(pending!==null){
    const raw=pending;pending=null;
    if(last===raw&&!failed)continue;
    try{const r=await request('save',{account:data.account,rev,body:JSON.parse(raw)});rev=r.rev;last=raw;failed=null;}
    catch(err){pending??=raw;failed=err;label('저장 실패 · 다시 시도');const msg=document.getElementById('campus-error');if(msg)msg.textContent=err.message;throw err;}
   }
   label('저장됨');const msg=document.getElementById('campus-error');if(msg)msg.textContent='';
  })().finally(()=>{running=null});
  return running;
 }
 function rules(year,conditions){
   const r=data.rules[year]??(conditions?.converted==='트랙제 전환 완료'?data.convertedRules110?.[year]:null)
   if(!r){dataset.ruleYear=null;return}
   dataset.ruleYear=Number(year);
   Object.assign(dataset.demoRules,{total:r.minTotalCredits,points:r.minPoints,general:r.minGeneralCredits,major:r.trackMin*2});
   for(const t of data.tracks)dataset.trackRules[t].credits=r.trackMin;
 }
 if(data.body?.profile)rules(data.body.profile.entry,data.body.profile.conditions);
 else if(!data.body&&data.rules?.[2026])rules(2026);
 if(data.trial===true){
  // Leave the signed-in tab's cookie, saves and logout handler untouched.
  const request=async(name,body)=>{
   if(name!=='career-context')throw Error('체험 화면에서는 계정 작업을 할 수 없어요.');
   const {careerContext}=await import('/home/grounding.js');
   const response=await fetch('/api/v1/public/career-market',{credentials:'omit',cache:'no-store'});
   if(!response.ok)throw Error('채용 정보 조회 실패');
   const feed=await response.json();
   return careerContext(matcher69,state,data.items,()=>feed,body);
  };
  return {data,real,rules,request,label,load:()=>last,save:body=>{last=JSON.stringify(body)},flush:async()=>{},reset:()=>location.reload()};
 }
 async function reset(){try{save(null);await flush();location.replace('/')}catch(e){alert(e.message)}}
 window.addEventListener('beforeunload',ev=>{if(pending!==null||running){ev.preventDefault();ev.returnValue=true;}});
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush().catch(()=>{});else request('check').catch(()=>{})});
 return {load:()=>last,save,reset,flush,rules,request,data,real,label};
})();
