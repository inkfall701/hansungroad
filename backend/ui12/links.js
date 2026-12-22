// Verified from the official 교외비교과활동 navigation, 2026-12-22.
function recognition13(category){
 const paths=new Map([
  ['국가자격증','national'],['민간자격증','private'],['공인어학시험','language'],
  ['교외수상실적','contest'],['재직·조기취업','enrollment'],['봉사활동','volunteer'],['기타','etc']
 ])
 const path=paths.get(category)
 if(!path)return '공식 경로 확인 필요'
 return '<a class="btn sm" href="https://hsportal.hansung.ac.kr/ko/certificate/'+path+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(category)+' 인정 기준 확인 (새 탭)">인정 기준 확인 ↗</a>'
}
