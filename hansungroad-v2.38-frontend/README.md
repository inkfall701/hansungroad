# 한성로드 v2.38

dist/index.html을 열고 직접 기본 정보와 두 트랙을 설정하세요. 학점과 이수내역, 휴학, 활동, 계획은 빈 상태로 시작합니다. 시연 학생 선택과 URL 전환은 제거했습니다. 기존 시연 저장소는 읽거나 삭제하지 않습니다.

현재는 이 브라우저의 같은 사이트에서 한 프로필만 사용합니다. 사용자 교체 전 학생 정보 설정에서 내 기록 초기화를 실행하세요. login.html은 독립된 디자인 시안으로 인증이나 계정별 분리는 연결하지 않았습니다. 실제 로그인 연동 시 서버에서 인증된 사용자별 기록을 조회해야 합니다.

과목과 추천 예시, 일정 자료는 공통 카탈로그입니다. 2025학번 예시 규칙만 있어 다른 연도는 판정을 보류합니다.

npm test 후 npm run build로 dist를 생성합니다. GitHub Pages는 .github/workflows/pages.yml을 사용합니다. Chromium 검사는 CHROMIUM_PATH를 지정하고 python tests/personal.py로 실행하세요.

로그인 UI는 login.html에 독립적으로 포함됩니다. #student, #pass, #loginButton을 사용하며 제출 및 인증 처리가 없습니다. 실제 연동 시 버튼의 aria-disabled 속성을 제거하세요.
