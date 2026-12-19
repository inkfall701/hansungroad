# v2.32 최종 검사

Chromium 143 헤드리스와 Python Playwright로 실행했다. npm test와 아래 6개 검사 스크립트가 최종 통과했다. 테스트별 범위는 아래 원본 출력에 한정한다. tests/check32.py와 migration32.py는 로컬 HTTP 실제 브라우저 저장소를 쓴다. 후자는 v2.31 단독 파일을 old.html로 프로젝트 루트에 두고 실행한다. 나머지 회귀 검사는 메모리 저장소를 사용한다. 실행은 루트에서 CHROMIUM_PATH 환경 변수 설정 후 python tests/스크립트명.py 형태다.

초기 분석 회귀에서 최근 메뉴와 본 메뉴 선택자가 겹쳐 바로가기 이벤트를 분리했다. 졸업 해결 링크 목적지를 grad로 바꾸고 더 보기 안의 변경사항을 찾아 검사하도록 테스트를 조정했다. 구버전 테스트 파일명은 계보를 나타내며 실행 대상은 새 dist다.

시연 학생 3명의 23개 화면 열기, 즐겨찾기 유지, 과목 추가 전후 예상 131 → 134, 군휴학 적용 후 새로고침과 복원, 375·768·1440 폭을 점검했다. 유형 번호 1·4·6·7·8·9는 생성 흐름 기록이며 각각의 최적 배치 검증은 아니다. 실제 규정과 예상 졸업일의 일치, 모든 유형 조합, 전체 보조기기, 원격 배포, 실학생 검증은 미수행이다.

## tests/analytics_browser-final32.log
~~~
PASS computing: six gauges, audit totals, track composite rule, held split
PASS six metric links and targeted keyboard focus
PASS term filters, tooltip, numeric table; gauges preserved
PASS action links
PASS simulation isolation and leave visualization
PASS profile track change recalculates and preserves previous plan
PASS unsupported admission year: no invented target or percentage
PASS mechanical: six gauges, audit totals, track composite rule, held split
PASS returning: six gauges, audit totals, track composite rule, held split
PASS result updates credits without fabricating ratio
PASS potential retake equivalence withheld, original records preserved
PASS source transcript not erased by plan editing
PASS actual leave updates calendar gap, preserves history
PASS leave cancellation restores unresolved gap
PASS v2.0 saved-plan and draft migration, stale preview invalidation
PASS 1280px desktop layout
PASS 360px layout, local table scroll, mobile nav, reduced motion
PASS no uncaught JavaScript page errors
0
~~~
## tests/browser_test-final32.log
~~~
DATA computing {'earned': 56, 'pending': 0, 'tracks': '개발/경영'}
PASS 23 routes computing
sim fields 5 true
PASS sim copy
PASS preview/import
DATA mechanical {'earned': 52, 'pending': 0, 'tracks': '기계공학/전자공학'}
PASS 23 routes mechanical
PASS mechanical no unsupported track data
DATA returning {'earned': 0, 'pending': 20, 'tracks': '개발/데이터'}
PASS 23 routes returning
PASS unknown result confirmation
PASS simulated localStorage reload
PASS returning leave simulation beyond original calendar horizon
PASS leave registration/cancellation and actual records preserved
PASS profile storage isolation
PASS integrated recovery preview, actual history preserved
PASS mobile navigation / no page overflow / no JS errors
0
~~~
## tests/check32-final32.log
~~~
127.0.0.1 - - [18/Dec/2026 20:14:41] "GET /dist/?demo=mechanical HTTP/1.1" 200 -
127.0.0.1 - - [18/Dec/2026 20:14:45] "GET /dist/?demo=mechanical HTTP/1.1" 304 -
127.0.0.1 - - [18/Dec/2026 20:14:45] "GET /dist/?demo=returning HTTP/1.1" 200 -
127.0.0.1 - - [18/Dec/2026 20:14:47] "GET /dist/?demo=returning HTTP/1.1" 304 -
127.0.0.1 - - [18/Dec/2026 20:14:47] "GET /dist/?demo=computing HTTP/1.1" 200 -
127.0.0.1 - - [18/Dec/2026 20:14:49] "GET /dist/?demo=computing HTTP/1.1" 304 -
127.0.0.1 - - [18/Dec/2026 20:14:54] "GET /dist/?demo=computing HTTP/1.1" 304 -
mechanical [] [] 23
PASS menus & persistence
returning [] [] 23
PASS menus & persistence
computing [] [] 23
PASS menus & persistence
[] 131
added 134
1 [] 2
4 [] 3
6 [] 4
7 [] 5
8 [] 6
9 [] 7
[] [5, 5.5, 6, 6.5, 7, 7.5]
PASS history apply restore
PASS widths []
0
~~~
## tests/data32.log
~~~

> hanseongroad@2.32.0 test
> node --check src/decision.js && node --check src/datasets.js && node --check src/core.js && node --check src/analytics.js && node --check src/course-ui.js && node --check src/program-data.js && node --check src/program-ui.js && node --check src/road-ui.js && node --check src/workspace.js && node tests/data.test.mjs && node tests/analytics.test.mjs && node tests/program-data.test.mjs

PASS computing cohort consistency
PASS mechanical cohort consistency
PASS returning cohort consistency
PASS source counts and unknown returning credits
PASS JSON exports match canonical datasets; review pair codes exist
PASS safe percentage, bounds, missing denominator and no premature 100%
PASS official snapshot / demo separation, unique program IDs, date bounds and JSON parity
PASS program eligibility, track/goal score, snapshot deadline boundaries
~~~
## tests/migration32.log
~~~
127.0.0.1 - - [18/Dec/2026 20:14:54] "GET /old.html HTTP/1.1" 200 -
127.0.0.1 - - [18/Dec/2026 20:14:55] "GET /dist/ HTTP/1.1" 200 -
127.0.0.1 - - [18/Dec/2026 20:14:55] "GET /dist/ HTTP/1.1" 304 -
PASS v2.31 saved plan and history
PASS malformed JSON protected
~~~
## tests/v231_browser-final32.log
~~~
PASS computing semester audit and status parity
PASS mechanical semester audit and status parity
PASS returning semester audit and status parity
PASS compact and fold are non-mutating
PASS year navigation and current label
PASS batch add, history preservation, undo
PASS invalid numeric term cannot commit
PASS move and undo
PASS delete and undo
PASS keyboard modal focus return
PASS past move blocked
PASS actual drag and drop, undo
PASS atomic batch rejects combined conflict (temporary credit-cap fixture)
PASS current semester shortcut
PASS leave block and no add control
PASS 1440 / 768 / 375 responsive widths
PASS reduced motion
PASS no JavaScript page errors
0
~~~
## tests/v23_browser-final32.log
~~~
PASS computing track groups / status filters / actual-only general history / unique credit allocation
PASS computing targeted recommendations / program category / sort / eligibility / official snapshot
PASS mechanical track groups / status filters / actual-only general history / unique credit allocation
PASS mechanical targeted recommendations / program category / sort / eligibility / official snapshot
PASS returning track groups / status filters / actual-only general history / unique credit allocation
PASS returning targeted recommendations / program category / sort / eligibility / official snapshot
PASS favorite / official detail / add once / planned points only
PASS explicit recognition gate / one-time credit / HEXA / completed exclusion
PASS cancel future program / preserve earned points
PASS profile storage isolation / mock reload
PASS actual track change refreshes recommendation rank
PASS fixed-date program is held, not rescheduled, in hypothetical leave
PASS 768px tablet layout
PASS 360px layout, both screens no page overflow
PASS no uncaught JS errors
0
~~~
