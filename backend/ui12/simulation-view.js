function simView(result=''){
 const p=plan(),track=page==='simtrack'
 const title=heading(track?'트랙변경 시뮬레이션':'휴학 시뮬레이션','변경 결과를 확인하고 현재 로드맵에 바로 적용할 수 있어요.',go('로드맵으로 돌아가기','road'))
 if(!state.setupDone)return title+currentLine()
 const available=track?Object.keys(trackNames).length>=2:futureTerms(p).length>0
 if(!available)return title+currentLine()+panel('조건 선택','<p class="empty">'+(track?'변경 가능한 다른 트랙이 없어요.':'휴학을 계획할 수 있는 미래 학기가 없어요.')+'</p>')
 const empty=panel('변경 전후 비교','<div class="empty">'+(track?'변경할 트랙과 새 트랙':'휴학 시작 학기와 기간')+'을 선택하고 변경 결과를 확인하세요.</div>')
 return title+currentLine()+'<div class="sim-layout">'+simulation()+'<div id="simpreview" tabindex="-1">'+(result||empty)+'</div></div>'+sourceNote()
}
