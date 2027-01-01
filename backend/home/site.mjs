import {readFileSync} from 'node:fs';
import {gzip} from 'node:zlib';
import {promisify} from 'node:util';
import {material,describe,makeRules,sources,tracks,years,categories,convertedRules110} from '../school.mjs';
import {browserAdvice} from '../guide.mjs';
import {selectAdvice13,offering13,enrollmentKey13} from '../ui12/eligibility.mjs';
import {trialStudent} from '../showcase.mjs';

const read=file=>readFileSync(new URL(file,import.meta.url));
export function mountHome(api,{html,careerModel,notices,external,safe,version=''}){
 const page=read('index.html').toString();
 const fragment=(title,name)=>page
  .replace('<title>','<title>'+title+' · ')
  .replace(/<main id="content" class="wrap">[\s\S]*?<\/main>/,()=>'<main id="content" class="wrap">'+read(name).toString()+'</main>');
 const pages={
  intro:page.replace('href="/home">소개','href="/home" aria-current="page">소개'),
  guide:fragment('사용법','guide.html').replace('href="/home/guide">','href="/home/guide" aria-current="page">'),
  login:fragment('로그인','entry.html').replace('href="/login">','href="/login" aria-current="page">')
   .replace('</head>','<meta name="application-version" content="'+version+'"></head>')
 };
 for(const [path,type,file] of [
  ['main.css','css'],['theme-init.js','js'],['main.js','js'],['demo.js','js'],['logo.svg','svg'],
  ['grounding.js','js','../career-grounding.mjs'],['campus-2539663.png','png']
 ]){
  const body=path==='demo.js'?`(()=>{
   ${browserAdvice()}
   ${offering13} ${enrollmentKey13} ${selectAdvice13}
   window.trialAdvice=goal=>{
    const p=plan(),passed=new Set(requirementModel().m.doneCodes);
    const skip=new Set([...state.history.filter(h=>['done','doing'].includes(h.status)),...p.entries.filter(e=>!['cancelled','failed'].includes(status(e)))].map(e=>e.code));
    const pool=campusStore.data.items.filter(c=>!c.prerequisites?.some(id=>!passed.has(id)));
    return recommend(goal,p.tracks,skip,selectAdvice13(pool,state.profile,state.timelineBase,p.tracks,skip),state.profile.studyTerm);
   };
  })();
  ${read('../campus-ui.js')}
  ${read(path)}`:read(file||path);
  api.get('/home/'+path,(_req,res)=>res.set('Cache-Control',type==='png'?'public, max-age=31536000, immutable':'no-cache').type(type).send(body));
 }
 // This route is independent of sign-in, even if opened alongside a real workspace.
 // No request data, account state or user-generated records enter the page.
 const shell=html.replace('/campus-ui.js','/home/demo.js')
  .replace('<title>HSU HEXA</title>','<title>HSU HEXA 체험하기</title><meta name="robots" content="noindex">');
 const compress=promisify(gzip);
 let sample,until=0;
 async function samplePage(zip){
   const catalog=material().map(describe).filter(c=>!c.retired);
   const policy=Object.fromEntries(years.map(y=>[y,makeRules(y)]));
   const items=catalog.concat(notices());
   const body=trialStudent(items);
   const data={trial:true,account:'체험용 가상 학생',manager:false,items,body,tracks,
    sources,categories,rules:policy,convertedRules110,externalFeed:external(),careerIndex:careerModel.index(body.history,items)};
   const text=shell.replace('<body>',()=>'<body><script type="application/json" id="campusData">'+safe(data)+'</script>');
   return zip?compress(text,{level:4}):text;
 }
 api.get('/demo',async(req,res)=>{
  res.set('Cache-Control','no-store').vary('Accept-Encoding');
  try{
   // The same anonymous fixture is sent to every visitor. Share only its
   // compressed bytes for five minutes, including concurrent first loads.
   if(req.acceptsEncodings('gzip')==='gzip'){
    if(!sample||Date.now()>=until){until=Date.now()+300000;sample=samplePage(true)}
    const bytes=await sample;
    return res.type('html').set('Content-Encoding','gzip').send(bytes);
   }
   res.type('html').send(await samplePage(false));
  }catch(error){
   sample=null;
   console.error('HEXA trial failed',error.name);
   res.status(503).type('html').send('<!doctype html><html lang="ko"><meta charset="utf-8"><title>HSU HEXA</title><p>체험 화면을 준비 중입니다. 잠시 후 다시 시도해 주세요.</p><a href="/home">홈으로 돌아가기</a></html>');
  }
 });
 return (authenticated,view='intro')=>authenticated?
  pages[view].replaceAll('href="/login"','href="/"').replace('HEXA 시작하기','종합현황으로'):pages[view];
}

