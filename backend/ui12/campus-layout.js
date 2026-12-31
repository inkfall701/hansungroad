// Enhance only the complete student shell. Embedded pages keep their own navigation.
if(document.querySelector('#sidebar .brand') && document.querySelector('.topbar .profile') &&
   typeof window.campusIndicators==='function' && typeof window.campusHasPlans==='function'){
// HSU HEXA · student navigation and academic overview

;(function(){
'use strict'
const q=(s,el=document)=>el.querySelector(s)
const glyphs={
 home:'M3 10 12 3l9 7v10H3ZM9 20v-7h6v7',plan:'M4 4h16v16H4zM4 9h16M9 9v11',cap:'M2 9l10-5 10 5-10 5zM6 12v5q6 5 12 0v-5M22 9v7',activity:'M12 3 2 8l10 5 10-5zM2 12l10 5 10-5M2 16l10 5 10-5',change:'M4 7h15m-4-4 4 4-4 4M20 17H5l4-4m-4 4 4 4',search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',user:'M8 8a4 4 0 1 1 8 0 4 4 0 0 1-8 0ZM4 21v-2a8 5 0 0 1 16 0v2',time:'M4 5h16v16H4ZM8 3v5m8-5v5M4 10h16m-11 4v3m6-3v3',target:'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0Zm5 4 3-6 5-2-2 6z',replay:'M4 9a8.5 8.5 0 1 1 .5 7M4 4v5h5m1-.5 5.5 3.5-5.5 3.5z',star:'m12 3 3 6 6.5.8-4.7 4.8 1.1 6.2-5.9-3-5.9 3 1.1-6.2-4.7-4.8L9 9z',arrow:'M5 12h14m-5-5 5 5-5 5',expand:'m6 9 6 6 6-6',book:'M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14',close:'M6 6l12 12M6 18 18 6',tools:'M5 3h5v7H3V3ZM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
}
const ico=k=>`<svg class="hx-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyphs[k]}"/></svg>`
const mark=typeof hexaBrand130==='string'?hexaBrand130:'<svg viewBox="0 0 44 44" width="36" height="36" aria-hidden="true"><path d="M22 1 43 16 35 41H9L1 16Z" fill="#2559e5"/><path d="M22 1 43 16 29 20 22 15 15 20 1 16Z" fill="#53bbff"/><path d="m10 15 7 3v6h10v-6l7-3-3 19h-6v-5h-6v5h-6Z" fill="#fff"/></svg>'
const labels={outside:'교외활동·공모전',simtrack:'트랙변경 시뮬레이션',simleave:'휴학 시뮬레이션',goal:'나의 진로 계획',replay:'대학생활 리플레이',all:'로드맵 전체 보기'}
NAV.push(['replay',labels.replay])
const title=id=>labels[id]||NAV.find(n=>n[0]===id)?.[1]||'종합현황'
document.body.classList.add('hx-app')
const groups=[
 ['road','진로로드맵','target',['road','missing','goal']],
 ['grad','학업·졸업 관리','cap',['timetable','track','grad']],
 ['activity','활동 관리','activity',['activity','outside','portfolio']],
 ['simtrack','시뮬레이션','change',['simtrack','simleave']]
]
const aliases={builder:'road',export:'road',replay:'portfolio',profileEdit:'settings'}
const parent=id=>aliases[id]||planMenuParent(id)
const category=id=>groups.find(g=>g[3].includes(parent(id)))
const menuNames={track:'이수내역',grad:'졸업요건 분석',simtrack:'트랙 변경',simleave:'휴학'}
const active=()=>parent(page)
const selectedGroup=()=>category(page)
let expanded=0,lastPage
const current=id=>active()===id?'active':''
const currentAttr=id=>current(id)?'aria-current="page"':''
const legacyNavigation=sidebarHTML
function menuItem(id){
 const label=menuNames[id]||title(id)
 // Reuse the original graduation warning, including its audit and eligibility checks.
 const shortage=id==='grad'&&state.setupDone&&legacyNavigation().includes('· 부족')
 const name=label+(shortage?' · 부족':'')
 const choice=`<button type="button" class="nav-child ${current(id)}" data-action="nav:${id}" ${currentAttr(id)}>${esc(name)}</button>`
 if(id!=='road')return choice
 return '<div class="hx-create-row">'+choice+'<button type="button" class="hx-create-plan" title="새 로드맵 만들기" aria-label="새 로드맵 만들기" data-new-map>+</button></div>'
}
sidebarHTML=function(){
 if(lastPage!==page){
  const match=groups.indexOf(selectedGroup())
  if(match!==-1)expanded=match
  lastPage=page
 }
 return `<button type="button" class="nav-home ${current('home')}" data-action="nav:home" ${currentAttr('home')}>${ico('home')} 종합현황</button>`+
 groups.map((g,i)=>`<div class="nav-group">
 <button type="button" class="group-title" data-group4="${i}" aria-controls="hx-group-${i}" aria-expanded="${expanded===i}">${ico(g[2])}<span>${g[1]}</span><span class="chev">${ico('expand')}</span></button>
 <div id="hx-group-${i}" ${expanded===i?'':'hidden'}>${g[3].map(menuItem).join('')}</div></div>`).join('')
}
function revealGroup(i,focus=false){
 expanded=i
 for(const b of document.querySelectorAll('#nav [data-group4]')){
  const shown=+b.dataset.group4===expanded
  b.setAttribute('aria-expanded',String(shown))
  b.nextElementSibling.hidden=!shown
  if(focus&&shown)b.focus({preventScroll:true})
 }
}
const visit=navigate
navigate=function(id){
 if(id==='road'&&state.setupDone&&window.campusHasPlans?.()===false)id='builder'
 return visit(id)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-group4]')
 if(b){
  const i=+b.dataset.group4,mini=b.closest('.hx-compact')
  if(mini)q('#menubtn').click()
  revealGroup(!mini&&i===expanded?-1:i,!!mini)
 }
 if(e.target.closest('[data-new-map]')){
  navigate('builder')
  q('#maker87 [data-start91="new"]')?.click()
 }
})
const sidebar=q('#sidebar')
q('.brand',sidebar).innerHTML=`<button class="hx-logo" data-action="nav:home" aria-label="HSU HEXA 종합현황">${mark}<b>HSU <em>HEXA</em></b></button><span id="brandicon" hidden></span><button class="hx-close" aria-label="메뉴 닫기">${ico('close')}</button>`
q('.sidefoot').innerHTML=`<button type="button" class="hx-account" data-action="nav:settings"><span class="hx-avatar">${ico('user')}</span><span><b id="hx-name"></b><small id="hx-year"></small></span>${ico('arrow')}</button>`
sidebar.insertAdjacentHTML('afterend','<button class="hx-backdrop" aria-label="메뉴 닫기"></button>')
const closeNav=()=>sidebar.classList.remove('open')
q('.hx-backdrop').onclick=q('.hx-close').onclick=closeNav
const tb=q('.topbar'),pf=q('.profile',tb)
q('#menubtn').innerHTML='<svg class="hx-i" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18M3 12h18M3 19h18"/></svg>'
q('#crumb').insertAdjacentHTML('afterend',`<button class="hx-fav" title="즐겨찾기" aria-label="즐겨찾기" data-dx="star">${ico('star')}</button>`)
pf.insertAdjacentHTML('beforeend',`<button type="button" id="hx-search" title="메뉴 검색 (Ctrl+K)" aria-label="메뉴 검색">${ico('search')}<span>메뉴 검색</span><kbd>Ctrl K</kbd></button>
<details class="hx-pop"><summary>${ico('tools')}<span>학업 도구</span>${ico('expand')}</summary><section id="hx-tools"></section></details>
<details class="hx-pop hx-mode"><summary><i></i>${campusStore.data.trial?'체험 메뉴':'내 계정'} ${ico('expand')}</summary><section id="hx-account-tools"></section></details>`)
const closePops=target=>document.querySelectorAll('.hx-pop[open]').forEach(e=>{if(!e.contains(target)||target?.closest('button'))e.open=false})
document.addEventListener('click',e=>{closePops(e.target);if(e.target.closest('[data-dx="star"]'))paintStar()},false)
function paintStar(){
 const star=q('.hx-fav')
 const saved=state.stars32?.includes(page)
 star.setAttribute('aria-pressed',String(!!saved))
 star.title=saved?'즐겨찾기 해제':'즐겨찾기 추가'
 star.disabled=!state.setupDone
}
const search=document.createElement('dialog')
search.id='hx-finder'
search.innerHTML=`<form method="dialog">${ico('search')}<input autocomplete="off" placeholder="메뉴 검색" aria-label="메뉴 검색"><button aria-label="닫기">${ico('close')}</button></form><div></div>`
document.body.append(search)
const searchInput=q('input',search)
function find(){
 const key=searchInput.value.trim().toLowerCase().replace(/\s/g,'')
 const pinned=new Set((state.stars32||[]).map(id=>id==='history'?'track':id))
 const options=NAV.filter(([id])=>id!=='history').sort(([a],[b])=>Number(pinned.has(b))-Number(pinned.has(a)))
 q('div',search).innerHTML=options.map(([id])=>{
  const group=category(id)?.[1]||(id==='home'?'홈':'내 정보'),tags=({goal:'5년 직무 준비',replay:'회고',simleave:'복학',grad:'졸업 학점 분석',outside:'공모전',activity:'교내',builder:'AI설계 추천',track:'성적 이수내역 조회 학기별 기록 관리',settings:'학생정보'})[id]||''
  return (title(id)+group+tags).toLowerCase().replace(/\s/g,'').includes(key)?`<button data-action="nav:${id}"><small>${pinned.has(id)?'★ ':''}${esc(group)}</small><b>${esc(menuNames[id]||title(id))}</b>${ico('arrow')}</button>`:''
 }).join('')||'<p>검색어와 일치하는 메뉴가 없어요.</p>'
}
searchInput.oninput=find
q('form',search).onsubmit=e=>{if(e.submitter?.matches('button'))return;e.preventDefault();q('div button',search)?.click()}
searchInput.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();q('div button',search)?.click()}}
q('#hx-search').onclick=()=>{find();search.showModal();searchInput.focus();searchInput.select()}
search.addEventListener('click',e=>{if(e.target.closest('[data-action]')||e.target===search)search.close()})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){closeNav();closePops(null)}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!q('dialog[open],.modalback')){e.preventDefault();q('#hx-search').click()}
})
let replayTerm
const reached=h=>h.status==='done'&&catalog[h.code]
workspaceViews.replay=()=>{
 const hs=state.history.filter(reached),ts=[...new Set(hs.map(h=>h.term))].sort((a,b)=>a-b)
 const intro=heading('대학생활 리플레이','이수한 과목과 활동을 학기별로 돌아보세요.',go('포트폴리오','portfolio','primary'))
 if(!ts.length)return intro+panel('처음 시작하기','아직 이수한 과목이 없어요. '+go('이수 결과 입력','confirm','sm'))
 if(!ts.includes(replayTerm))replayTerm=ts[ts.length-1]
 const idx=ts.indexOf(replayTerm),entries=hs.filter(h=>h.term===replayTerm),credit=t=>hs.filter(h=>h.term===t).reduce((v,h)=>v+(catalog[h.code].cr||0),0)
 const high=Math.max(1,...ts.map(credit))
 return intro+`<section class="card hx-replay"><div class="hx-years">${ts.map(t=>`<button data-hxt="${t}" aria-pressed="${t===replayTerm}"><b>${credit(t)}학점</b><i style="height:${8+96*credit(t)/high}px"></i>${esc(calendarLabel(t))}</button>`).join('')}</div><div class="hx-recap"><button aria-label="이전 학기" data-hxt="${ts[idx-1]}" ${idx?'':'disabled'}>‹</button><div><h2>${esc(calendarLabel(replayTerm))}</h2><p>과목 ${entries.filter(h=>catalog[h.code].cr).length}개 · ${credit(replayTerm)}학점 · 활동 ${entries.filter(h=>!catalog[h.code].cr).length}개</p></div><button aria-label="다음 학기" data-hxt="${ts[idx+1]}" ${idx===ts.length-1?'disabled':''}>›</button></div><div class="hx-recap-grid">${entries.map(h=>{const c=catalog[h.code];return `<button data-hxc="${state.history.indexOf(h)}"><small>${esc(h.assignedTrack||c.base||'활동')}</small><b>${esc(c.name)}</b><span>${c.cr?c.cr+'학점':(c.pt||0)+'pt'} ${esc(h.grade||'')}</span></button>`}).join('')}</div></section>`
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-hxt]'),b=e.target.closest('[data-hxc]')
 if(a&&!a.disabled){replayTerm=+a.dataset.hxt;render()}
 if(b&&catalog[state.history[+b.dataset.hxc]?.code]?.cr){const h=state.history[+b.dataset.hxc];openCourse58(h,{track:h.assignedTrack,actions:''})}
})
const paint=render
render=function(...args){
 document.body.dataset.hxpage=page
 const result=paint(...args)
 q('#crumb').innerHTML=`<span>${selectedGroup()?.[1]||'나의 캠퍼스'}</span>${ico('arrow')}<b>${esc(title(page))}</b>`
 q('#hx-name').textContent=state.profile?.name||'내 정보'
 q('#hx-year').textContent=state.setupDone?state.profile.entry+'학번 · '+termName(state.profile.studyTerm):'학생 정보 등록'
 paintStar()
 document.title=title(page)+' · HSU HEXA'
 return result
}
})();

;(function(){
'use strict'
const $one=(s,el=document)=>el.querySelector(s)
const all=(s,el=document)=>[...el.querySelectorAll(s)]
const head=$one('.topbar'),side=$one('#sidebar'),profile=$one('.profile',head),root=$one('#main')
const action=$one('.hx-action',head)
if(action)$one('#hx-tools').prepend(action)
$one('.hx-pop summary',profile).setAttribute('aria-label','학업 도구')
const favorites=$one('.hx-fav',head)
profile.prepend(favorites)
function skyline(){
 const rects=(x,y,n,m,w,h,g,dy,a,b)=>Array.from({length:n*m},(_,i)=>`<rect x="${x+i%n*g}" y="${y+Math.floor(i/n)*dy}" width="${w}" height="${h}" rx="1" fill="${i%7===0||i%11===3?b:a}"/>`).join('')
 const cloud=(x,y,z)=>`<g transform="translate(${x} ${y}) scale(${z})"><path d="M0 19Q3 8 17 12Q26-8 40 5Q50-2 58 12Q68 9 74 19Z" fill="#effbff"/><path d="M4 23h52M61 23h14" stroke="#e0faff" stroke-width="1.4" stroke-linecap="round"/></g>`
 const trees=(xs,c,d)=>xs.map(([x,y,r],i)=>`<g transform="translate(${x} ${y}) scale(${r})"><path d="M0 33V-4" stroke="${d}" stroke-width="3"/><path d="M0 15C-31 21-14-29-1-29 13-29 29 19 0 15" fill="${c}"/><path d="M1 17 0-15M0 6l9-9M0 2l-7-7" stroke="${d}" stroke-width="1.4" fill="none"/></g>`).join('')
 return `<svg class="camp-sky" viewBox="0 0 630 290" preserveAspectRatio="xMaxYMax meet" role="img" aria-label="파란 하늘 아래 시계탑과 교정, 캠퍼스를 가로지르는 종이비행기">
 <defs>
 <linearGradient id="hsb" x2="0" y2="1"><stop stop-color="#46b9ff"/><stop offset="1" stop-color="#b4ecfc"/></linearGradient>
 <linearGradient id="hf" x2="1" y2="0"><stop stop-color="#fff"/><stop offset="1" stop-color="#bbdbfa"/></linearGradient>
 <linearGradient id="hw" x2="0" y2="1"><stop stop-color="#528bdf"/><stop offset="1" stop-color="#194fa9"/></linearGradient>
 <linearGradient id="veil"><stop stop-color="#184cbe"/><stop offset=".56" stop-color="#1b57d1" stop-opacity=".26"/><stop offset="1" stop-color="#286ee4" stop-opacity="0"/></linearGradient>
 <linearGradient id="skyFade"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".42" stop-color="#fff"/></linearGradient><mask id="campEdge"><rect width="630" height="290" fill="url(#skyFade)"/></mask>
 </defs>
 <g mask="url(#campEdge)">
 <path d="M-20 278Q126 124 295 121T590-32H670V300H-20Z" fill="url(#hsb)" opacity=".43"/>
 <circle cx="471" cy="146" r="112" fill="#bfeaff" opacity=".18"/><circle cx="471" cy="146" r="92" fill="#ddf6ff" opacity=".26"/>
 <circle cx="471" cy="146" r="76" fill="#fff0b5"/>
 <g opacity=".65">${cloud(508,51,.92)}${cloud(178,90,.68)}${cloud(316,119,.86)}${cloud(584,112,.9)}</g>
 <path d="M34 236Q162 174 207 186T306 164Q373 130 445 163T544 155Q591 133 644 152V299H0Z" fill="#478be1"/>
 <path d="M0 273Q141 198 229 223T384 179Q469 172 502 191T590 178Q624 156 660 165V300H0Z" fill="#2e78d4"/>
 <g fill="#1563b8"><path d="M230 215v-20h29v20m5 0v-32h12v29m8 6v-21h25v20m260-8v-42h19v38m6 1v-29h31v35Z"/></g>
 <path d="M50 277Q153 222 270 232T500 215Q605 193 640 197V291H10Z" fill="#1554a7"/>
 <g transform="translate(20,0)">
 <path d="M192 235v-53l81-17 59 14v65H192Z" fill="#87b7ec"/>
 <path d="M192 235v-53l81-17v74Z" fill="#d1e7fa"/>
 <path d="m187 181 85-20 67 13v7l-67-12-85 19z" fill="#f4fbff"/>
 <g transform="translate(197 193) skewY(-11)">${rects(0,0,6,3,7,10,12,15,'#2c72bb','#ffe6a6')}</g>
 <path d="M246 250v-56l144-19 3 76Z" fill="#d3eafa"/><path d="M242 190l151-18v8l-151 18" fill="#fff"/>
 <g transform="translate(256 203) skewY(-7)">${rects(0,0,11,3,8,12,12,17,'#2462bc','#ffdfa5')}</g>
 <path d="M438 157l95-29 51 31v84l-148 4z" fill="#83aced"/>
 <path d="M445 159l88-29v111h-88Z" fill="url(#hf)"/>
 <g transform="translate(454 164) skewY(-17)">${rects(0,0,7,5,7,10,11,15,'#3474c5','#ffdfa5')}</g>
 <g transform="translate(541 148) skewY(29)">${rects(0,0,3,5,8,11,13,16,'#2657a4','#87cced')}</g>
 <path d="M437 158l96-33 53 31v6l-53-30-96 32z" fill="#f5fbff"/>
 <path d="M407 251V172l77 17v66" fill="#bed8f3"/><path d="M413 169l76 17v8l-76-17Z" fill="white"/>
 <g transform="translate(425 192) skewY(12)">${rects(0,0,5,3,7,13,12,17,'#285ab4','#ffe7ae')}</g>
 <path d="M340 251V93L386 83l30 15v153Z" fill="url(#hf)"/>
 <path d="M387 92l29 6v153h-29Z" fill="#75a3dd"/>
 <path d="M336 104v-8l50-8 35 10v8l-35-9Z" fill="#f8ffff"/>
 <path d="M333 96 379 67l43 30-36-9Z" fill="#0f3986"/><path d="m333 96 46-29 7 21Z" fill="#2265ca"/>
 <path d="M379 69V36" stroke="#fff" stroke-width="2.3"/><path d="M380 36c14-7 20 6 34-1l-4 10 3 5c-16 6-19-7-33 0Z" fill="#32edd6"/>
 <path d="M342 144 386 139l30 6v5l-30-6-44 5Z" fill="#88b5de"/>
 <path d="M347 157l31-4v72l-31 4Z" fill="url(#hw)"/><path d="M396 155l12 2v67l-12-2Z" fill="#2153a2"/>
 <path d="M356 155v72m12-73v72" stroke="#fff" stroke-width="4"/>
 <circle cx="363" cy="122" r="16" fill="#173d82"/><circle cx="363" cy="122" r="12.4" fill="#fff4d6"/>
 <path d="M363 113v9l7 4" stroke="#1f4d96" stroke-linecap="round" stroke-width="2.2" fill="none"/>
 <path d="M307 258v-38l69-9 74 10v35Z" fill="#91b6e4"/><path d="M307 258v-38l69-9v47Z" fill="#ddedf9"/>
 <path d="M300 220 376 200l80 20v6l-80-11-76 11z" fill="#fff"/>
 <path d="M326 258v-17a15 15 0 0 1 30 0v17Z" fill="#10408d"/>
 <text x="386" y="239" fill="#173e87" font-family="Arial" font-size="13" letter-spacing="1" font-weight="900">HSU</text>
 ${trees([[206,233,.76],[226,222,1],[260,241,.7],[432,245,.85],[480,236,1],[517,226,.83],[584,210,1.25]],'#2dc6b4','#168aa2')}
 <path d="M0 300v-38q101-43 173-21 54 8 139 10l85-2q118-16 211-10v60Z" fill="#2798c5"/>
 <path d="m326 249 29 0q19 8 62 12t56 34h-77q-2-14-37-20t-33-26" fill="#bbecff"/>
 <path d="M8 299q62-65 174-49t174 53M423 297q108-64 218-54v55" fill="#1554a4"/>
 ${trees([[183,251,.88],[249,253,1.1],[287,246,.9],[488,252,.95],[531,234,1.43],[564,235,1.03],[600,209,1.84]],'#078996','#065484')}
 <path d="M25 299q125-59 252-21l37 24m134 0q62-38 117-27t85-11v42" fill="#123d89"/>
 </g>
 <path d="M60 187C145 130 279 157 253 106 238 74 184 117 222 124 254 133 285 106 300 68" fill="none" stroke="white" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="4 7" opacity=".8"/>
 <g transform="translate(282 28) rotate(-10)"><path d="m0 13 54-6-22 32-10-13-9 4 3-11Z" fill="#fff"/><path d="M16 19 54 7 22 26l-9 4Z" fill="#87c2ff"/><path d="m13 30 9-4 8-7Z" fill="#2361c2"/></g>
 <path d="m508 98 6-3 6 4 6-3m18-9 4-3 4 3 5-2M235 54l4-2 4 3 4-2" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
 </g></svg>`
}
const svg=(d)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
const art={
 builder:'m3 18 1-4L16 2l5 5L9 19l-6 1zM13 5l5 5m-3 9h6',simtrack:'M4 7h16l-4-4m4 14H4l4 4M4 7l4 4m12 6-4-4',simleave:'M3 5h18v16H3zM7 3v5m10-5v5M3 10h18m-11 4v3m4-3v3',missing:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 6 6M7 10l2 2 4-4',grad:'m2 9 10-5 10 5-10 5L2 9m4 3v5q6 5 12 0v-5m4-3v8',road:'M4 5l6-2 5 2 6-2v16l-6 2-5-2-6 2zm6-2v16m5-14v16',replay:'M3 9a9 9 0 1 1 1 8M3 4v5h5m2 0 5 3-5 3z',clock:'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0zm9-5v5l4 2',new:'M12 5v14M5 12h14',arrow:'M5 12h14m-6-6 6 6-6 6',activity:'m12 2 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',goal:'M4 21V4q4-3 9 0t8 0v11q-3 3-8 0t-9 0'
}
const getIcon=key=>svg(art[key]||art.road)
const actions=[['builder','로드맵 만들기','직무별 과목과 활동 설계'],['simtrack','트랙변경 시뮬레이션','전공별 인정 학점 비교'],['simleave','휴학 시뮬레이션','복학 이후 일정 확인'],['missing','내게 맞는 과목 찾기','남은 졸업요건별 추천']]
const quick=(id,title,copy)=>`<button data-action="nav:${id}"><i>${getIcon(id)}</i><span><b>${title}</b><small>${copy}</small></span>${getIcon('arrow')}</button>`
let six=false
const fiveIcon='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2 22 9 18 21H6L2 9Z" stroke="#275fec" stroke-width="2.2" stroke-linejoin="round"/><path d="m12 7 5 4-2 6H9l-2-6Z" fill="#30bbae"/></svg>'
function graph(){
 const values=window.campusIndicators(state.setupDone?requirementModel():null)
 const axes=[2,3,0,1,5].map((id,i)=>({name:['1트랙','2트랙','교양필수','선필교','비교과'][i],...values[id]}))
 const pt=(i,f=1)=>[204+123*f*Math.sin(i*Math.PI*2/5),185-123*f*Math.cos(i*Math.PI*2/5)]
 const score=(i,k)=>{const a=axes[i];return a.unknown||!(a.target>0)||!Number.isFinite(a[k])?null:Math.max(0,Math.min(1,a[k]/a.target))}
 const pct=f=>f==null?'—':Math.min(f<1?99.9:100,Math.round(f*1000)/10)+'%'
 const grid=[1,.8,.6,.4,.2].map((f,i)=>`<polygon points="${axes.map((_,i)=>pt(i,f).join(',')).join(' ')}" fill="${i%2?'#fff':'#f5f8ff'}" stroke="#d6e1f4"/>`).join('')+axes.map((_,i)=>`<path d="M204 185L${pt(i)}" stroke="#cedbf1"/>`).join('')
 function layer(k){
  const p=axes.map((a,i)=>score(i,k)==null?null:pt(i,score(i,k)))
  const body=p.every(Boolean)?`<polygon points="${p.map(x=>x.join(',')).join(' ')}"/>`:p.map((v,i)=>v&&p[(i+1)%5]?`<line x1="${v[0]}" y1="${v[1]}" x2="${p[(i+1)%5][0]}" y2="${p[(i+1)%5][1]}"/>`:'').join('')
  return `<g class="${k}">${body}${p.map((v,i)=>v?`<circle cx="${v[0]}" cy="${v[1]}" r="4"><title>${esc(axes[i].name)} · ${k==='earned'?'취득':'계획 포함'} ${pct(score(i,k))}</title></circle>`:'').join('')}</g>`
 }
 const names=axes.map((a,i)=>{const [x,y]=[[204,22],[365,136],[301,315],[107,315],[43,136]][i];return `<text x="${x}" y="${y}">${esc(a.name)}<tspan x="${x}" dy="19">${pct(score(i,'earned'))}</tspan></text>`}).join('')
 return `<svg class="camp-five" viewBox="0 0 408 347" role="img" aria-label="다섯 영역의 취득 및 계획 포함 달성률">${grid}${layer('expected')}${layer('earned')}${names}</svg>`
}
function makePanel(panel){
 const chart=$one('.radar11',panel),title=$one('.panel-head',panel)
 const original=$one('figure.hexa-plot',chart);if(original)original.replaceWith($one('svg',original))
 title.innerHTML=`<h2>${mark} 영역별 달성률</h2><div class="camp-shape"><button data-shape="5" aria-pressed="${!six}">오각형</button><button data-shape="6" aria-pressed="${six}">6개 영역</button></div>`
 chart.classList.toggle('camp-six',six)
 chart.insertAdjacentHTML('afterbegin',graph())
 chart.insertAdjacentHTML('afterend','<div class="camp-key"><i></i>취득 <i></i>계획 포함</div>')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-shape]')
 if(b){six=b.dataset.shape==='6';const panel=b.closest('.hexa-panel');$one('.radar11',panel).classList.toggle('camp-six',six);for(const el of all('[data-shape]',panel))el.setAttribute('aria-pressed',String(el===b))}
})
const home=workspaceViews.home
workspaceViews.home=function(){
 const holder=document.createElement('div');holder.innerHTML=home()
 const h=$one('.hub',holder),source=h&&$one('.hub-top',h)
 if(!h||!source)return holder.innerHTML
 const hero=$one('.hub-credit',source),tasks=$one('.hub-tasks',source),radar=$one('.hexa-panel',h)
 if(!hero||!tasks||!radar||!$one('.radar11',radar))return holder.innerHTML
 const balance=document.createElement('div')
 balance.className='hx-balance'
 while(hero.firstChild)balance.append(hero.firstChild)
 hero.append(balance)
 source.insertAdjacentHTML('afterend',`<div class="camp-actions">${actions.map(x=>quick(...x)).join('')}</div>`)
 $one('.hub-line h2',hero).textContent='나의 졸업 학점'
 $one('.hub-line strong',hero)?.parentElement.classList.add('camp-total')
 const detail=$one('.hub-line button',hero);detail.innerHTML='졸업요건 분석 '+getIcon('arrow')
 const board=document.createElement('div');board.className='camp-board'
 const rail=document.createElement('div');rail.className='camp-rail'
 const n=$one('.hub-tasks h2',h)
 if(!tasks.classList.contains('tasks128'))n.innerHTML='지금 할 일 <span>'+tasks.querySelectorAll('button[data-action]').length+'</span>'
 const resume=`<button class="camp-journal" data-action="nav:replay"><i>${getIcon('replay')}</i><span><b>대학생활 리플레이</b><small>학기별 이수 기록 돌아보기</small></span>${getIcon('arrow')}</button>`
 rail.append(tasks);rail.insertAdjacentHTML('beforeend',resume);$one('.camp-journal',rail).insertAdjacentHTML('beforeend',skyline())
 $one('.camp-actions',h).after(board)
 makePanel(radar);board.append(radar,rail)
 return holder.innerHTML
}
let timeMapYear=-1
function atlas(){
 const p=plan(),m=metrics(p),owners=trackOwners(p,m)
 const totals=new Map(semesterModel(p).map(row=>[row.term,row]))
 const ts=[...new Set([1,2,3,4,5,6,7,8,state.profile.current,...totals.keys(),...(state.unverifiedGap||[]),...ALL_TERMS.filter(t=>actualBlocked(t)),...p.entries.map(x=>x.term),...state.history.map(x=>x.term),...p.leave,...(p.external17||[]).map(e=>e.term)])].filter(t=>Number.isFinite(t)&&t>0).sort((a,b)=>a-b)
 const yrs=[...new Set(ts.map(t=>Math.floor((t-1)/2)))]
 const yr=yrs.includes(timeMapYear)?timeMapYear:Math.floor((state.profile.current-1)/2)
 const termList=ts.filter(t=>Number.isInteger(t)||roadEntries(p,t).some(e=>status(e)!=='cancelled')||(p.external17||[]).some(e=>e.term===t))
 const fields=[['track1',p.tracks[0]||'1트랙'],['track2',p.tracks[1]||'2트랙'],['shared','공통 전공'],['general','교양'],['other','일반선택·기타'],['activity','활동']]
 const matrix=termList.map(t=>{
  const cols=Object.fromEntries(fields.map(([k])=>[k,[]]))
  roadEntries(p,t).forEach((e,i)=>{
   const c=catalog[e.code]
   if(!c||status(e)==='cancelled')return
   const k=courseGroup(c,p,owners),slot=cols[k]||cols.other
   const statusKey=({done:'done',doing:'doing',failed:'failed',planned:'planned'})[roadAttemptState(e,m).key]||'review'
   const flag={done:'✓ 이수 완료',doing:'◐ 수강 중',failed:'! 미이수',planned:'◇ 수강 계획',review:'? 확인 필요'}[statusKey]
   slot.push(`<button type="button" class="camp-item ${statusKey}" data-atlas="${t},${i}"><b>${esc(c.name)}</b><small>${flag} · ${c.cr?c.cr+'학점':(c.pt||0)+'pt'}</small>${statusKey==='planned'&&unconfirmedEntry109(m,e)?'<small>개설 미확정</small>':''}</button>`)
  })
  for(const x of (p.external17||[]).filter(e=>e.term===t))cols.activity.push(`<button data-action="nav:outside">${esc(x.name||x.title||'교외활동')}</button>`)
  return cols
 })
 const nav=yrs.map(y=>`<button data-campusyear="${y}" aria-pressed="${y===yr}">${state.timelineBase+y}년</button>`).join('')
 const headers=termList.map(t=>{
  const row=totals.get(t)||{}
  const blocked=planBlocked(p,t),gap=state.unverifiedGap?.includes(Math.floor(t))
  const tag=blocked?'휴학':gap?'이력 확인':t===state.profile.current?'현재':t<state.profile.current?'지난 학기':'예정'
  const credits=[['earned','취득'],['ongoing','수강 중'],['future','계획'],['held','보류']].filter(([key])=>row[key]>0).map(([key,text])=>'<span class="camp-'+key+'">'+text+' '+row[key]+'학점</span>').join('')
  const sub=blocked?'':gap?'이수 단계 미확인':termName(studyAt(p,t))
  return '<div class="camp-termhead'+(t===state.profile.current?' camp-current':'')+'" data-atlasy="'+Math.floor((t-1)/2)+'"><button data-action="openyear" title="이 학기 편집" data-term="'+t+'">'+esc(calendarLabel(t))+' <small>'+tag+' ↗</small></button><div>'+esc(sub)+'</div><div class="camp-amounts">'+(credits||(blocked?'':'0학점'))+'</div></div>'
 }).join('')
 const grid=fields.filter(([k])=>matrix.some(col=>col[k].length)||k==='general'||k==='track1'||k==='track2'&&p.tracks[1]||k==='activity').map(([k,title])=>`<div class="camp-maprow ${k}"><h3>${k.startsWith('track')?'<small>'+k.slice(-1)+'트랙</small>':''}${esc(title)}</h3>${matrix.map(col=>`<div>${col[k].join('')||'<span>—</span>'}</div>`).join('')}</div>`).join('')
 return `<section class="camp-map" aria-label="전공별 학기 지도"><div class="camp-maphead"><h2>전공별 학기 지도</h2><div class="camp-years">${nav}</div><div class="camp-nudge"><button data-shift="-1" aria-label="이전 학기">${getIcon('arrow')}</button><button data-shift="1" aria-label="다음 학기">${getIcon('arrow')}</button></div></div><div class="camp-legend"><span>✓ 이수 완료</span><span>◐ 수강 중</span><span>◇ 수강 계획</span><span>! 미이수</span></div><div class="camp-mapscroll" tabindex="0" role="region" aria-label="학기별 로드맵, 좌우 방향키로 이동"><div style="--camp-n:${termList.length};min-width:calc(var(--camp-w)*${termList.length} + var(--camp-axis))"><div class="camp-maprow camp-mapdates"><b>이수 구분</b>${headers}</div>${grid}</div></div></section>`
}
const entire=workspaceViews.all
workspaceViews.all=()=>{
 const d=document.createElement('div');d.innerHTML=entire()
 if(state.setupDone){
   const redundant=all('.work-panel h2',d).find(el=>el.textContent.trim()==='학기별 계획 요약')?.closest('.work-panel')
   if(redundant)redundant.outerHTML=atlas()
   else ($one('.context-strip',d)||$one('.tabs11',d))?.insertAdjacentHTML('afterend',atlas())
  }
 return d.innerHTML
}
function showEntry(e){
 const c=catalog[e?.code]
 if(!c)return
 if(c.cr)return openCourse58(e,{track:e.assignedTrack,actions:''})
 if(PROGRAM_BY_ID[c.id])return programDetail61(PROGRAM_BY_ID[c.id])
 showModal(esc(c.name),`<p>${esc(calendarLabel(e.term))} · ${esc(c.base||'비교과')} · ${c.pt||0}pt</p>${go('비교과 활동 보기','activity','primary')}`)
}
document.addEventListener('click',e=>{
 const y=e.target.closest('[data-campusyear]'),c=e.target.closest('[data-atlas]'),r=e.target.closest('[data-hxc]')
 if(y){
  timeMapYear=Number(y.dataset.campusyear)
  jumpMap(timeMapYear)
 }
 if(c){
  const [t,i]=c.dataset.atlas.split(',').map(Number)
  showEntry(roadEntries(plan(),t)[i])
 }
 if(r){const h=state.history[+r.dataset.hxc];if(!catalog[h.code]?.cr)showEntry(h)}
})
function prep(){
 if(!state.setupDone)return
 const heading=$one('.heading',root)
 if(!heading)return
 const ribbon=$one('.hx-ribbon',root)
 if(ribbon)heading.after(ribbon)
 if(page==='road'||page==='all')return
 if(page==='builder'){
  const fork=$one('.fork91',root)
  if(fork)for(const [i,el] of [...fork.children].entries())el.insertAdjacentHTML('afterbegin',`<i class="camp-forkicon">${getIcon(i?'new':'builder')}</i>`)
 }
 if(['simtrack','simleave'].includes(page)){
  const l=$one('.sim-layout>.card',root)
  if(l&&$one('#simpreview',root)){
   const name=page==='simtrack'?'트랙변경':'휴학'
   const nav=`<div class="camp-switch">${['simtrack','simleave'].map((id,i)=>`<button data-action="nav:${id}" aria-pressed="${page===id}">${getIcon(id)}${i?'휴학':'트랙변경'}</button>`).join('')}</div>`
   l.insertAdjacentHTML('afterbegin',nav)
   const p=plan(),m=requirementModel()
   const waiting=$one('#simpreview>.card',root)
   if(waiting&&!$one('#sim-summary',root)){
    const track=page==='simtrack'
    const list=track?trackAllocation(p,m.m).map((r,i)=>[i+1+'트랙',r.t||'미선택',r.t?r.earned+'학점':'—']):[['현재',calendarLabel(state.profile.current),''],['마지막 계획',calendarLabel(Math.max(state.profile.current,...p.entries.map(e=>e.term))),'']]
    const oldDates=$one('.leave-dates55',waiting);if(oldDates)oldDates.remove()
    const heading=$one('h2',waiting)
    if(heading)heading.insertAdjacentHTML('afterend',`<div class="camp-base" aria-label="${name} 전 기준">${list.map(([k,v,n])=>`<div><span>${k}</span><b>${esc(v)}</b><strong>${n}</strong></div>`).join('')}</div>`)
   }
  }
 }
 if(page==='grad'){
  const model=requirementModel(),p=model.p
  const ds=model.rows.filter(r=>r.target>0&&!r.unknown&&Number.isFinite(r.earned)&&r.id!=='points').slice(0,4)
  const anchor=$one('.context-strip',root)||ribbon||heading
  if(ds.length)anchor.insertAdjacentHTML('afterend',`<div class="camp-meter">${ds.map((r,i)=>`<div><span>${esc((r.id==='track1'?p.tracks[0]:r.id==='track2'?p.tracks[1]:'')||r.label.split(' · ')[0])}</span><b>${r.earned}<small> / ${r.target}학점</small></b><i style="--n:${Math.min(100,r.earned/r.target*100)}%"></i></div>`).join('')}</div>`)
 }
}
function updateMap(){
 const view=$one('.camp-mapscroll')
 if(!view)return
 const x=view.scrollLeft,w=view.scrollWidth-view.clientWidth
 $one('[data-shift="-1"]').disabled=x<=2
 $one('[data-shift="1"]').disabled=x>=w-2
 const list=all('.camp-termhead',view),first=list[0],left=first.getBoundingClientRect().left+x
 const found=list.find(cell=>cell.getBoundingClientRect().left>=left-4)||list.at(-1)
 const max=x>=w-2,year=max&&view.querySelector('[data-atlasy="'+timeMapYear+'"]')?.offsetLeft>=x-3?timeMapYear:Number(found.dataset.atlasy)
 for(const b of all('[data-campusyear]'))b.setAttribute('aria-pressed',String(+b.dataset.campusyear===year))
}
function jumpMap(year,instant=false){
 const view=$one('.camp-mapscroll'),dest=$one('[data-atlasy="'+year+'"]')
 if(view&&dest)view.scrollTo({left:dest.offsetLeft-$one('.camp-termhead',view).offsetLeft,behavior:instant||matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
}
function mountMap(){
 const view=$one('.camp-mapscroll')
 if(!view)return
 const chosen=$one('[data-campusyear][aria-pressed=true]')
 const step=dx=>{
  const width=$one('.camp-termhead',view).getBoundingClientRect().width
  view.scrollBy({left:dx*width,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 }
 view.addEventListener('scroll',updateMap,{passive:true})
 let drag=null,suppress=false
 view.addEventListener('pointerdown',ev=>{
  if(ev.pointerType!=='mouse'||ev.button!==0||ev.clientY>=view.getBoundingClientRect().top+view.clientHeight)return
  suppress=false
  drag={px:ev.clientX,x:view.scrollLeft}
 })
 view.addEventListener('pointermove',ev=>{
  if(!drag||ev.buttons!==1){drag=null;return}
  const dx=ev.clientX-drag.px
  if(!suppress&&Math.abs(dx)<7)return
  if(!suppress){suppress=true;view.setPointerCapture(ev.pointerId);view.classList.add('camp-dragging')}
  ev.preventDefault()
  view.scrollLeft=drag.x-dx
 })
 const finish=()=>{drag=null;view.classList.remove('camp-dragging');setTimeout(()=>suppress=false,0)}
 view.addEventListener('lostpointercapture',finish)
 view.addEventListener('pointerup',finish)
 view.addEventListener('pointercancel',finish)
 view.addEventListener('click',ev=>{if(suppress){ev.preventDefault();ev.stopImmediatePropagation()}},true)
 view.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
  if(e.key==='Home'||e.key==='End'){e.preventDefault();view.scrollLeft=e.key==='Home'?0:view.scrollWidth}
 })
 for(const b of all('[data-shift]'))b.onclick=()=>step(+b.dataset.shift)
 if(chosen)jumpMap(+chosen.dataset.campusyear,true)
 updateMap()
}
window.addEventListener('resize',updateMap)
const native=render
render=function(...args){
 const value=native(...args)
 if(page==='home'&&!state.setupDone&&$one('.hexa-panel .radar11',root))makePanel($one('.hexa-panel',root))
 prep()
 if(page==='all')mountMap()
 return value
}
})();

;(function(){
'use strict'
const $s=(s,r=document)=>r.querySelector(s)
const side=$s('#sidebar'),shell=$s('.shell'),main=$s('#main')
const strip=$s('.topbar'),brand=$s('#sidebar .brand')
const menu=$s('#menubtn'),nav=$s('#nav')
const tools=$s('.profile',strip)
const short=$s('#hx-search',tools),mode=$s('.hx-mode',tools)
const fab=$s('.hx-fav',tools)
const icon=path=>`<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`
const icons={home:'M12 3 22 11v10H2V11ZM9 21v-7h6v7',road:'M4 5l5-2 6 2 5-2v16l-5 2-6-2-5 2zm5-2v16m6-14v16',grad:'M2 9l10-5 10 5-10 5-10-5m4 3v5q6 5 12 0v-5m4-3v8',activity:'m12 3 3 6 6 1-4.5 4.5 1 6-5.5-3-5.5 3 1-6L3 10l6-1z',simtrack:'M4 7h16l-4-4m4 14H4l4 4M4 7l4 4m12 6-4-4',simleave:'M3 5h18v16H3zM7 3v5m10-5v5M3 10h18m-11 4v3m4-3v3',goal:'M4 21V4q4-3 9 0t8 0v11q-3 3-8 0t-9 0',settings:'M4 21c0-5 3.5-8 8-8s8 3 8 8M8 7a4 4 0 1 1 8 0 4 4 0 1 1-8 0Z',toggle:'M3 5h18v14H3zM9 5v14',timetable:'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0zm9-5v5l4 2'}
const compact=document.createElement('aside')
compact.className='hx-compact'
compact.setAttribute('aria-label','바로가기')
const mini=[['home','종합현황'],['road','진로로드맵'],['grad','학업·졸업 관리'],['activity','활동 관리'],['simtrack','시뮬레이션'],['settings','내 정보']]
compact.innerHTML=`<button data-action="nav:home" aria-label="HSU HEXA">${$s('.hx-logo svg',side).outerHTML}</button>`+mini.map(([k,n],i)=>`<button type="button" title="${n}" aria-label="${n}" ${i&&i<5?'data-group4="'+(i-1)+'"':'data-action="nav:'+k+'"'}>${icon(icons[k])}</button>`).join('')
compact.firstElementChild.after(menu)
menu.setAttribute('title','전체 메뉴 열기')
shell.prepend(compact)
const collapse=$s('.hx-close',brand)
collapse.innerHTML=icon(icons.toggle)
collapse.title='왼쪽 메뉴 접기'
collapse.setAttribute('aria-label','왼쪽 메뉴 접기')
collapse.onclick=()=>{
 if(matchMedia('(min-width:1081px)').matches)document.body.classList.add('hx-fold')
 side.classList.remove('open')
}
menu.addEventListener('click',()=>{
 if(document.body.classList.contains('hx-fold')&&matchMedia('(min-width:1081px)').matches){
  document.body.classList.remove('hx-fold')
  side.classList.remove('open')
 }
})
const shelf=document.createElement('div')
shelf.className='camp-shelf'
shelf.append(short,fab)
brand.after(shelf)
nav.after(tools)
strip.setAttribute('hidden','')
const pop=$s('.hx-pop:not(.hx-mode)>summary',tools)
pop.title='학업 도구'
const home=workspaceViews.home
workspaceViews.home=()=>{
 const el=document.createElement('div')
 el.innerHTML=home()
 const hero=$s('.hub-top',el),credit=$s('.hub-credit',el),panel=$s('.hexa-panel',el),graphic=$s('.radar11',el)
 if(!(hero&&panel&&graphic))return el.innerHTML
 const content=graphic.lastElementChild
 if(content)content.classList.add('axis-details')
 const key=$s('.camp-key',panel),h=$s('.panel-head',panel),set=$s('details',panel)
 const entry=$s('.camp-board',el),info=document.createElement('section')
 info.className='camp-axis-detail'
 if(!entry||!content||!h||!credit)return el.innerHTML
 entry.prepend(info)
 info.append(h,content)
 if(set)info.append(set)
 const toggles=$s('.camp-shape',h)
 const caption=document.createElement('div')
 caption.className='camp-chart-header'
 caption.append(key,toggles)
 const chart=document.createElement('div')
 chart.className='camp-chart'
 chart.append(graphic,caption)
 hero.replaceWith(panel)
 panel.classList.add('camp-summary')
 panel.replaceChildren(credit,chart)
 const s=state.profile,m=requirementModel(),r=m.rows[0],goal=r.target
 const outer=$s('.hub .heading',el)
 const sub=$s('.muted',outer)
 if(sub)sub.innerHTML=`${esc(calendarLabel(s.current))}<i></i>${esc(m.p.tracks.filter(Boolean).join(' · ')||s.admissionUnit||'트랙 미선택')}`
 const p=$s('.hx-balance',credit)
 const desc=$s('.camp-total',p)?.nextElementSibling
 if(desc&&goal&&!r.unknown){
  const gap=Math.max(0,goal-m.m.expected)
  desc.innerHTML=`계획 포함 <b>${m.m.expected}학점</b>`
  const footer=$s('.estimates110',p)
  const total=document.createElement('div')
  total.className='camp-gap'
  total.innerHTML=gap?`계획대로 이수하면 총학점 기준까지 <strong>${gap}학점</strong> 남아요.`:`계획상 총학점 기준을 충족해요.`
  total.title='총학점 기준으로 계산해요. 전공·교양·비교과 요건은 개별 확인이 필요해요.'
  if(footer)footer.before(total);else p.append(total)
 }
 const figure=$s('figure.hexa-plot',graphic)
 if(figure)figure.replaceWith($s('svg',figure))
 const svg=$s('.camp-five',graphic)
 if(svg)svg.setAttribute('aria-label','오각형 달성률 · 1트랙, 2트랙, 교필, 선필교, 비교과')
 return el.innerHTML
}
function mountAccount(){
 const bar=$s('.workspace > .hr-bar')
 if(!bar)return
 const account=$s('#hx-account-tools')
 if(!account)return
 const retry=$s('#campus-status',bar)?.closest('button')
 if(retry){
  retry.classList.add('hx-sync')
  retry.title='저장 상태 확인'
  tools.after(retry)
  const error=$s('#campus-error',bar)
  if(error)retry.after(error)
 }
 for(const b of [...bar.children]){
  if(b.matches('button')&&['공통 목록','성적·활동','학사 점검','AI 추천'].includes(b.textContent.trim()))$s('#hx-tools').append(b)
 }
 account.append(bar)
}
function integrate(){
 mountAccount()
 const heading=$s('.heading',main),actions=heading&&$s('.row',heading)
 if(!state.setupDone||!actions)return
 const link=(text,id,variant='sm')=>{
  if(!$s('[data-action="nav:'+id+'"]',actions))actions.insertAdjacentHTML('beforeend',go(text,id,variant))
 }
 if(['road','all','saved','versions','recover','changes'].includes(page)){
  $s('.tabs11 [data-action="nav:recommend"]',main)?.remove()
  link('로드맵 만들기·수정','builder')
  if(page==='road'||page==='all')link('로드맵 출력','export')
 }
 if(page==='builder')link('맞춤 로드맵 추천','recommend')
 if(page==='recommend')link('로드맵 만들기·수정','builder')
 if(['goal','portfolio','export'].includes(page)){
  $s('.nav68',actions)?.remove()
  if(page==='portfolio')link('대학생활 리플레이','replay','primary sm')
  else link('나의 진로로드맵','road')
 }
 if(['history','confirm','track'].includes(page)&&$s('.tabs35',main)){
  const h=$s('h1',heading),label=h&&($s('.hexa-title130',h)||h)
  if(label)label.textContent='이수내역'
 }
}
const draw=render
render=function(...args){
 const res=draw(...args)
 integrate()
 const group=$s('.nav-child.active',nav)?.closest('.nav-group')
 const key=group?.querySelector('[data-group4]')?.dataset.group4
 for(const b of compact.querySelectorAll('button[title]')){
  const selected=key!=null?key===b.dataset.group4:b.dataset.action==='nav:'+planMenuParent(page)
  if(selected)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')
 }
 const indicator=$s('.nav-child.active',nav)
 if(indicator?.offsetParent&&indicator.getBoundingClientRect().bottom>nav.getBoundingClientRect().bottom)nav.scrollTop+=indicator.getBoundingClientRect().bottom-nav.getBoundingClientRect().bottom+26
 else if(['home','road','builder','all'].includes(page))nav.scrollTop=0
 return res
}
const sync=()=>{if(!matchMedia('(min-width:1081px)').matches)side.classList.remove('open')}
window.addEventListener('resize',sync)
})();
}
