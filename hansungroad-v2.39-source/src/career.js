// 직무별 관련 트랙, 과목·활동 키워드, 프로젝트 및 교외활동 예시
const paths35=[
 ['서비스 기획','개발 경영 데이터',/서비스|제품|경영|시장|소비자|기획|웹|창업/,'수강 계획 앱의 사용성을 조사하고 개선안 만들기','서비스 기획 공모전'],
 ['백엔드 개발','개발 데이터',/서버|데이터베이스|알고리즘|자료구조|객체|네트워크|운영체제|프로그래밍|개발/,'수강 신청 대기열 API 만들기','웹 서비스 해커톤'],
 ['데이터 분석','데이터 경영 개발',/분석|통계|데이터|조사|시각화|인공지능|AI/,'공개 교통 데이터로 통학 시간 시각화하기','공공데이터 활용 경진대회'],
 ['마케팅','경영',/마케팅|소비자|시장|경영|비즈니스|창업/,'캠퍼스 서비스의 이용자 설문과 홍보 전략 설계','브랜드 마케팅 공모전'],
 ['로봇 제어','기계공학 전자공학',/로봇|제어|센서|임베디드|회로|동역학|공학수학/,'가상 로봇의 경로 추적 시뮬레이션','로봇 소프트웨어 경진대회'],
 ['기계 설계','기계공학',/기계|역학|설계|CAD|재료|공학/,'CAD로 로봇 관절 모델링하기','창의 설계 공모전'],
 ['전자회로 설계','전자공학',/전자|회로|반도체|신호|센서|논리/,'회로 시뮬레이터로 센서 신호 분석하기','전자설계 경진대회']
]
function affinity35(p,job){
 const [title,tr,re]=job,m=metrics(p),codes=new Set([...m.doneCodes,...p.entries.filter(e=>m.codes.includes(e.code)).map(e=>e.code)]),tracks=p.tracks.filter(t=>tr.split(' ').includes(t)),taken=[...codes].map(k=>catalog[k]).filter(c=>c?.cr&&re.test(c.name))
 return {job,taken,tracks,score:tracks.length*4+taken.length+8*Number(title.split(' ').some(w=>goal32(p).includes(w)))}
}
function choices35(p){return paths35.map(j=>affinity35(p,j)).filter(x=>x.tracks.length).sort((a,b)=>b.score-a.score)}
function job35(p){let a=choices35(p);return a.find(x=>x.job[0]===p.job35)||a[0]}
function fit35(p,c){
 const j=job35(p),m=metrics(p),linked=c.pre.filter(k=>m.codes.includes(k)),ref=templates.filter(r=>r.tracks.some(t=>p.tracks.includes(t))&&r.codes.some(([k])=>k===c.id)&&r.codes.some(([k])=>m.codes.includes(k)))
 const match=j?.job[2].test(c.name)
 return {bonus:30*Number(!!match)+18*linked.length+Math.min(9,ref.length*3),reason:[match?j.job[0]+' 관련':'',linked.length?names32(linked)+' 다음 단계':'',ref.length?'예시 로드맵 '+ref.length+'개와 연결':''].filter(Boolean).join(' · ')}
}
function career35(){
 const p=plan(),j=job35(p);if(!j)return ''
 const [title,tr,re,project,contest]=j.job,m=metrics(p),done=j.taken.filter(c=>m.doneCodes.includes(c.id)),future=j.taken.filter(c=>!m.doneCodes.includes(c.id))
 const candidates=PROGRAMS.filter(x=>programCanPlan(x,p)&&re.test([x.name,...x.tags].join(' ')))
 const field=(label,value)=>'<div><small>'+label+'</small><b>'+esc(value)+'</b></div>'
 return panel('내 과목으로 찾는 직무',`<div class="dx">${choices35(p).map(x=>B(x.job[0],'job35',x.job[0],x.job===j.job)).join('')}</div><div class="guide35"><p><b>${esc(j.tracks.join(' · '))}</b> 트랙과 연결되는 직무예요. 관심 직무를 바꾸면 추천도 달라져요.</p>${field('관련 이수 과목',done.map(c=>c.name).join(', ')||'아직 없어요')}${field('수강 중 · 계획',future.map(c=>c.name).join(', ')||'아직 없어요')}${field('프로젝트 제안',project)}${field('찾아볼 교외 대회 유형 · 예시',contest)}${field('관련 비교과 · 저장된 자료',candidates.map(x=>x.name+(x.source==='official'?' (공고)':' (시연)')).join(', ')||'조건에 맞는 활동이 아직 없어요')}</div><div class="dx">${B('직무 관련 과목 보기','related35','',true)}${go('비교과 둘러보기','activity','sm')}${go('내 진로 수정','goal','sm')}</div>`,go('트랙 설정','settings','sm'))
}
function schedule35(){
 const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date())
 const mode=programTab,items=PROGRAMS.filter(x=>x.source==='official'&&(mode==='catalog'||(mode==='running'?x.operationStart<=now&&now<=x.operationEnd:x.applyStart<=now&&now<=x.applyEnd)))
 return panel('공고 일정 · '+now,`<div class="hint32">저장한 공식 공고의 날짜를 기준으로 표시해요. 새 공고와 실제 신청 가능 여부는 공식 포털에서 확인해 주세요.</div>`+table(['프로그램','신청 기간','운영 기간',''],items.map(x=>[esc(x.name),x.applyStart+' ~ '+x.applyEnd,x.operationStart+' ~ '+x.operationEnd,btn('상세 보기','programdetail','sm','data-id="'+x.id+'"')]),'저장된 공고 중 해당하는 일정이 없어요.'))
}
function install35(){
 for(const id of ['track','history','confirm']){
 const old=workspaceViews[id]
 workspaceViews[id]=()=>{let d=part(old());d.querySelector('.heading').insertAdjacentHTML('afterend','<div class="dx tabs35">'+[['track','트랙별 과목'],['history','학기별 이수내역'],['confirm','이수 결과 입력']].map(([key,l])=>go(l,key,key===id?'primary sm':'sm')).join('')+'</div>');return d.innerHTML}
 }
 for(const id of ['recommend','activity']){
 const old=workspaceViews[id]
 workspaceViews[id]=()=>{let d=part(old());if(id==='recommend')d.querySelector('[data-dx=pick]')?.closest('section')?.remove();if(id==='recommend'||programTab==='recommend')d.querySelector('.heading').insertAdjacentHTML('afterend',id==='recommend'?career35():'<div class="dx tabs35"><b>관심 직무</b>'+choices35(plan()).map(x=>B(x.job[0],'job35',x.job[0],x.job===job35(plan()).job)).join('')+'</div>');return d.innerHTML}
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-dx]');if(!b)return
 if(b.dataset.dx==='job35'){plan().job35=b.dataset.val;save();render()}
 if(b.dataset.dx==='related35'){focus32='all';filter32='진로';navigate('missing')}
})
install35()
if(!modal)render()
function matchRows35(p,m,list){
 const j=job35(p);if(!j)return ''
 const rows=C.filter(c=>c.cr&&c.tracks.some(t=>p.tracks.includes(t))&&j.job[2].test(c.name)&&!list.some(x=>x.c.id===c.id))
 return '<div class="hint32"><b>'+j.job[0]+' 관련 과목</b> · 이수 상태를 확인하고 새로 들을 과목을 골라 보세요.</div>'+table(['과목','구분','현재 상태'],rows.map(c=>[esc(c.name),courseTypeCell(c,p),progressMark(courseProgress(c,p,m.m))]),'관련 이력이나 보류 과목이 없어요.')+'<div class="hint32"><b>새로 추가할 수 있는 과목</b></div>'
}
