# 시간표·이수 기반 활동 추천과 알림

## 기존 구조와 연결 지점

이 프로젝트의 운영 화면은 별도 SPA가 아니라 `build-portal.mjs`가 최신
`hansungroad-v*-source/index.html`을 추출하고 `ui11/build.mjs`, `ui12/build.mjs`로
기능을 조합하는 구조다. 변경은 이 빌드 경로에 포함된다. 생성되는
`dist/portal-web.json`을 직접 편집하지 않는다.

- 교내 공고: `ProgramNotice.detail` → `programs.mjs` → `NOTICE_ROWS`, `PROGRAMS`, `PROGRAM_BY_ID`
- 교외 공고: 기존 `externalFeed.rows`와 공식 공고 URL 검증
- 이수·수강 정보: `state.history`, 선택 계획의 `entries`, 현재 학기
- 개인시간표: `state.weekly29`와 `weekly.js`의 실제 종정시 분반 해석 결과
- 진로: 선택 계획의 `aim`, `job35`, `career68`, 제1·제2트랙
- 비교과 부족분: 기존 `requirementModel()`의 확인된 포인트·인정 영역
- 저장: 기존 `campusStore.save/flush`와 `DemoSpace.body` JSON. DB migration 없음

알림·추천은 `activity-center.js`가 기존 자료를 아래 두 순수 모델의 입력으로
변환한다. UI에서 점수를 계산하지 않는다.

## 선택 필드

기존 공고가 이 필드를 가지지 않아도 동작한다. 없는 요일·시각·포인트를
추정하여 저장하지 않는다.

| 원본 선택 필드 | 의미 |
| --- | --- |
| `activityCategory` | 교내 비교과 / 교외활동 / 자격증·어학 / 특강 등 넓은 분류 |
| `scheduleType` | `fixed`, `flexible`, `online`, `weekend` |
| `schedule` | `{date?, day?, start, end, from?, to?, excludedDates?}` 배열 |
| `day`, `startTime`, `endTime` | 단일 반복 일정의 간단한 입력 형식 |
| `deadline` | 마감 시각. 없으면 기존 `end` 활용 |
| `targetTracks`, `eligibleTracks`, `tracks` | 대상 또는 연관 트랙 |
| `targetGrades` | 대상 학년 배열 |
| `tags`, `keywords` | 과목·진로와 비교할 키워드 배열 |
| `expectedPoints`, `points` | 확인된 기대 포인트 |
| `areas`, `recognitionAreas` | 보완 가능한 인정 영역 |
| `workload`, `durationDays` | 부담도와 장기 활동 여부 |

기존 `category`는 부서에 따른 학교 공고 분류로 유지한다. 넓은 추천 분류는
`activityCategory`로 추가한다. 내부 정규화 결과에서는 `category`를 사용한다.

요일은 월요일 `0`부터 일요일 `6`까지다. 시간은 `HH:mm` 또는 자정부터의
분 단위 숫자다. 날짜는 `YYYY-MM-DD`이며, 날짜만 있는 마감은 한국 시간
해당 날짜의 23:59:59.999까지다. 신청 기간과 여러 날의 운영 기간을 고정
회의 시간으로 취급하지 않는다. 기존 개인시간표와 같은 규칙으로, 교내
단일 날짜의 명시된 시작·종료 시각만 자동 일정으로 사용한다.

## 추천 엔진

`ui12/recommendation-engine.mjs`의 `rankActivities(items, context)`는 입력을
변경하지 않고 `{item, score, breakdown, reasons, conflict}` 배열을 반환한다.
`scheduleFit`, `effectiveWeights`, `preferenceMultiplier`도 제공한다.
현재 시각은 `context.now`로 주입한다.

| 구성 요소 | 기본 배점 |
| --- | ---: |
| 시간표·공강 | 30 |
| 현재 수강·기이수 과목 | 25 |
| 선택 진로·제1·제2트랙 | 20 |
| 확인된 비교과·졸업 부족분 | 15 |
| D-3~D-21 준비 기간·학점 부담 | 10 |

튜닝 지점은 파일 상단 `RECOMMENDATION_WEIGHTS`와
`RECOMMENDATION_THRESHOLDS`다. 시간표와 저장 일정이 모두 없으면 일정
30점을 제거하고 남은 배점을 합계 100점으로 재정규화한다. 등록 일정이
있을 때는 그 일정과의 충돌을 계속 검사한다.

- 마감·완료·관심 없음 활동은 점수 계산 전에 제외한다.
- F 과목과 아직 미래 학기의 완료 기록은 취득 과목 근거로 사용하지 않는다.
- 계절학기는 기존 학년 계산 규칙을 따른다.
- 고정 수업/활동의 날짜 범위, 실제 요일, 휴일 제외일, 겹친 구간을 비교한다.
  같은 시간에 여러 수업이 있어도 겹친 분을 중복 합산하지 않는다.
- 자기 자신과 연결된 시간표 행은 자기 충돌에서 제외한다.
- `online`만 명시된 활동이나 시간 미정 활동을 공강 확정으로 표시하지 않는다.
- 관심 없음은 해당 활동을 숨기고 유사 태그 선호도를 낮춘다. 기록·학점은
  변경하지 않는다.
- 점수 숫자 대신 사유 뱃지 2~3개를 보여 주며, 충돌 사유를 우선 노출한다.

공식 비교과 기준이 미확정이면 부족 포인트를 임의로 계산하거나 리마인더를
생성하지 않는다. 실제 신청과 포인트 인정은 기존 학교 절차를 따른다.

## 알림 상태와 생성 규칙

`ui12/activity-notifications.mjs`는 순수 상태 전이 함수다. 계정 상태에
선택 필드 `activityCenter170`을 추가한다.

```js
{
  bookmarks: [], dismissed: [], tagPreferences: {},
  settings: {
    deadline: true, recommendation: true, conflict: true, reminder: true,
    deadlineDays: [7, 3, 1], excludeConflicts: true, browser: false
  },
  notifications: [], ledger: {},
  seen: { initialized: false, ids: [] }
}
```

교내 북마크의 기준은 기존 `state.programFavorites`다. 새 허브의 북마크에는
교외 항목을 저장하여 기존 별표 해제와 충돌하지 않는다. 예전 교외 참여
기록에 ID가 없으면 정확한 정규화 이름이 유일하게 일치할 때만 연결한다.

- 마감: 북마크/참여 중 활동의 선택한 D-7, D-3, D-1 당일
- 신규 추천: 처음 접속한 기존 목록은 관찰 기준으로만 저장. 이후 새로
  관찰한 항목 중 임계점 이상을 알림. 기본 70점, 한 갱신 최대 3건
- 충돌: 선택 계획의 수업·담은 활동 겹침과 충돌 서명이 바뀐 경우
- 비교과: 확인된 목표와 부족 포인트가 있을 때 주당 최대 한 번

신규 추천 임계점과 보관 상한은 파일 상단
`ACTIVITY_NOTIFICATION_LIMITS170`에서 조정한다. 중복 키는
`JSON.stringify([userId, type, targetId, triggerKey])`이다. 마감일 자체도
트리거에 포함하므로 동일 공고의 마감 변경을 구분한다. 충돌 키에는 계획과
겹친 일정의 서명이 포함되며 알림을 누르면 해당 계획의 시간표로 이동한다.

읽음/카드 정리와 dedupe ledger를 분리했다. 새로고침이나 모두 읽음 후에도
같은 D-3 알림을 다시 만들지 않는다. 최대 카드 60개, 허브 112 KiB이며
전체 계정 요청의 256 KiB 한도도 함께 고려한다. 오래된/읽은 카드만 줄이고
기존 메모·이수 자료·중복 키를 보존한다. 더 줄일 수 없으면 새 변경을
보류한다. `campus-sync.js` 저장 경로도 이 예산을 적용하므로 이후 메모가
길어지는 경우를 처리한다.

앱이 열려 있을 때 분 단위로 조건을 재평가한다. 공개 공고 피드는 15분
간격 및 다시 활성화된 탭에서 갱신하며, 실패한 피드는 마지막 정상
자료를 유지한다. 외부 원문 수집은 기존 서버 수집 경로를 따른다.

## 알림 UI와 전송 범위

`notification-center.js`는 공통 상단 헤더의 `#hx-header-actions`에 하나의
벨을 배치한다. 데스크톱·모바일 및 사이드바 펼침·접힘 상태에서 같은 위치를
유지한다. 768px 미만에서는 화면 안의 시트, 그 외에는 벨의 오른쪽에 맞춘
드롭다운이다. 안 읽음 0개는 배지를 숨기고, 1~99개는 숫자, 100개 이상은
`99+`로 표시한다. 접근성 레이블에는 실제 개수를 유지한다.
전체/마감/추천/충돌, 개별 읽음, 모두 읽음, 설정, 빈 상태를 지원한다.
모바일 포커스 제한, Escape 닫기, 열기 전 버튼으로 포커스 복귀가 포함된다.

브라우저 권한은 사용자가 브라우저 알림 스위치를 직접 켰을 때만 요청한다.
`created` 알림은 서버 저장이 성공한 뒤에만 실제 Notification API로 보낸다.
권한 거부·미지원·저장 실패는 성공으로 표시하지 않는다. 서버 백그라운드
푸시가 아니므로 앱이 닫힌 동안 브라우저 알림이 발송되는 것은 아니다.
이메일·카카오톡·서버 푸시는 추후 제공자 어댑터 연결 지점만 남겼다.

## 공통 상단 액션

`campus-layout.js`와 `campus-layout.css`는 기존 `.workspace > .topbar`를
불투명한 테마 배경과 하단 구분선이 있는 sticky 헤더로 유지한다.
일반 문서 흐름에서 헤더 높이를 확보하며, 상위 `.shell`과 `.workspace`의
overflow가 sticky를 막지 않도록 한다. 오른쪽 순서는 만들기, 알림, 프로필이다.
모바일에서는 만들기 문구를 숨기고 44px의 + 버튼과 접근성 레이블을 유지한다.

상단 `[data-create-roadmap]`은 전용 핸들러를 사용한다. 다른 화면에서는 기존
`builder`로 이동해 그 안의 `[data-start91="new"]` 진입점을 실행한다. 이미
builder라면 `navigate()`를 다시 호출하지 않으므로 진행 단계·입력·초안을
초기화하지 않는다. 사이드바의 `.hx-create-plan`, `[data-new-map]` 마크업,
문구, 스타일, 기존 클릭 핸들러는 그대로 유지한다.

프로필은 기존 `.hx-mode`, `.hx-account`, 계정 `.hr-bar` DOM을 이동해 내 정보와
로그인·로그아웃 등의 기존 이벤트를 보존한다. 학업 도구는 사이드바에 남는다.
프로필 메뉴는 오른쪽 정렬과 화면 폭·높이 제한을 적용하고, 이름과 계정 문자열은
말줄임 처리한다. 바깥 클릭과 Escape로 닫고, Escape 때 프로필 버튼으로
포커스를 돌린다.

표시 계층은 헤더 1000, 드롭다운 1600, 모바일 드로어 배경 9988, 드로어 9990,
일반 모달 11000으로 관리한다. native dialog는 기존 top layer를 사용한다.
본문의 고정 졸업요건 패널과 주요 scrollIntoView 대상에도 헤더 여백을 반영한다.

## 검증과 배포

```bash
npm run generate
npm test
node ui12/activity-browser.mjs
```

브라우저 검증은 기존 프로젝트의 별도 브라우저 테스트와 같이 Playwright와
Chromium 실행 환경이 필요하다. `activity-browser.mjs`의 환경변수 설명을
참고한다. 실제 운영 계정을 수정하지 않고 가상 학생 화면과 테스트 공고로
360/390/430px, 라이트/다크, 벨/패널/필터/사유 뱃지 및 액션을 검증한다.

2027-01-01 검증 결과: `npm test` 282개 통과, 격리 Chromium 확인 항목
418개 통과. 테스트 공고에서 같은 연관도의 공강 활동은 79점, 수업
60분 충돌 활동은 49점이었다. 마감·완료·관심 없음 제외, 빈 시간표,
저장 상태 복원 후 D-3 중복 방지, 설정 저장 실패·권한 거부를 확인했다.
실제 운영 계정에는 테스트 활동을 저장하지 않았다.

| 모바일 폭 | 문서/body 가로 폭 | 알림 패널 좌우 | 내부 가로 넘침 |
| --- | --- | --- | --- |
| 360px | 360 / 360px | 8–352px | 없음 |
| 390px | 390 / 390px | 8–382px | 없음 |
| 430px | 430 / 430px | 8–422px | 없음 |

위 결과는 두 테마 모두 동일했다. 1366px 데스크톱과 접힌 내비게이션에서도
벨·드롭다운 위치를 확인했다. 종합현황, 로드맵, 시간표, 내 정보, 교외활동의
헤더 배치와 sticky 조상, 상단 생성 재클릭의 입력·히스토리 보존, 프로필과
학업 도구의 열기·닫기도 확인했다. 브라우저 JS 예외는 0건이었다.
추가 화면 검증 18개 항목으로 긴 이름·계정 문자열의 말줄임과 일반 모달이
헤더·알림·모바일 드로어 위에 표시되는 것을 두 테마에서 확인했다.

`main` 반영 시 기존 Render `hansungroad-api`의 On Commit 자동 배포를
사용한다. 빌드 및 상태 확인 경로는 기존 설정을 유지하며,
`/api/v1/health/ready`와 공개 체험 화면에서 결과를 확인한다.
