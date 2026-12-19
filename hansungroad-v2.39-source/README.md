# 한성로드 · 동기화 전 빈 화면
dist/index.html 단독 실행 또는 index.html과 src 폴더 사용. npm run build로 재생성.
로그인과 서버 통신은 별도 작업입니다. 새로 열 때마다 이전 로컬 기록을 읽지 않습니다.
로그인 후 서버 응답을 src/core.js의 seed() 형태로 변환하고 setupDone=true, isSample=false, 유효한 트랙과 active 계획을 포함한 전체 상태를 window.loadAcademicState(payload)에 전달하세요. 사용자 변경 시 페이지를 새로 여세요.
기존 교과목, 비교과 목록과 규칙은 개발용입니다. 실제 판정 전 서버 기준으로 교체하세요. 연동 후 편집 저장은 기존 로컬 방식이므로 운영 전 서버 저장으로 교체하세요.
