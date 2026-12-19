# API 계약 v0.1

기준 주소는 `/api/v1`이다. UI의 메뉴 이름·화면 배치와 API를 일대일로 고정하지 않는다. React로 전환하거나 화면을 재배치해도 아래 데이터 계약을 유지할 수 있다. 버전 호환이 깨지는 변경은 `/api/v2` 등 별도 계약으로 처리한다.

## 공통 규칙

- 로그인 외의 개인 API는 `Authorization: Bearer <accessToken>`이 필요하다. 세션은 7일 만료이며 로그아웃으로 폐기된다.
- `userId`를 요청 본문에 보내지 않는다. 로그인 세션에서 소유자를 결정한다.
- 실제 연도·학기는 `year`, `term`으로 표현한다. `term`은 SPRING/SUMMER/FALL/WINTER다. `studyTerm`은 학생의 이수 단계이며 실제 연도와 별개다.
- 이름이 바뀌어도 과목·활동 `code`, 계획 UUID `id`는 유지한다.
- `POST` 성공은 기본 201, `GET/PATCH` 성공은 200이다. 입력 400, 미인증 401, 없는 자료·타인 계획 404, 중복·버전 충돌 409, 로그인 요청 제한 429를 사용한다.
- 입력에 정의되지 않은 필드가 있으면 400이다. 서버 내부 오류·DB 연결 문자열·비밀번호 해시는 응답에 노출하지 않는다.

## API 목록

| 메서드·주소 | 기능 |
|---|---|
| POST `/auth/register`, `/auth/login`, `/auth/logout` | 가입·로그인·로그아웃 |
| GET `/me` | 내 정보와 현재 revision |
| PATCH `/me/profile` | 내 학생 정보 등록·수정. expectedRevision 필수 |
| GET/POST `/me/history` | 실제 이수 시도 조회·등록·정정. POST에 expectedRevision 필수 |
| GET/POST `/me/terms` | 실제 재학·휴학·미확정 학기 기록. ENROLLED/LEAVE/UNKNOWN |
| GET `/catalog?kind=COURSE` | 과목·PROGRAM·EXTERNAL 항목 조회 |
| GET `/requirements` | 입학년도별 최신 규칙 버전. 없으면 null |
| GET/POST `/plans` | 내 계획 목록·생성 |
| GET/PATCH `/plans/{id}` | 내 계획 조회·전체 수정. PATCH에 expectedVersion 필수 |
| POST `/plans/{id}/audit` | 취득·예상·미확정·충돌 계산 |
| POST `/plans/{id}/simulate` | 변경 전 비교안. 원본 수정 없음 |
| POST `/plans/{id}/recovery` | 변경 후 수정안 미리보기 |
| POST `/plans/{id}/recovery/{scenarioId}/apply` | 확인한 수정안 적용. expectedVersion 필수 |
| GET `/plans/{id}/versions` | 이전 계획 버전 조회 |
| POST `/plans/{id}/versions/{version}/restore` | 과거 계획을 새 버전으로 복원. 비공개로 전환 |
| GET `/public/plans`, `/public/plans/{id}` | 공개 계획만 조회. 공개 목록은 최근 50개 |
| POST `/plans/{id}/copy` | 본인 또는 공개 계획 복제. 성적 복사 없음 |
| GET `/health`, `/health/ready` | 프로세스 상태·DB 준비 상태 |

## 두 차별점

시뮬레이션 입력 예시:

```json
{ "track2": "데이터", "leaveTerms": [{ "year": 2027, "term": "SPRING" }] }
```

응답 `result.before`, `result.after`로 인정 구분·학점·부족 요건·충돌을 비교한다. `Scenario` 행만 추가하며 실제 프로필·성적·계획은 바꾸지 않는다. 시뮬레이션을 실제 전과·휴학 신청과 연결하지 않는다. 비교안의 계획 저장은 별도 계획 생성 API로 사용자가 명시적으로 선택한다.

재설계 입력 예시:

```json
{ "retakeCodes": ["CS101"] }
```

본인의 미이수 기록에서 재수강할 과목을 선택한다. 모든 F를 자동으로 필수 재수강으로 결정하지 않는다. `result.candidate`, `changes`, `unresolved`, `canApply`를 보여주고 사용자가 확인한 뒤 적용 API를 호출한다. 과거 완료·진행 기록은 보존하며 입력된 실제 트랙·휴학을 반영한다. 현재 학기 변경 자체는 profile에서 명시적으로 수정한다. 자동으로 달력 날짜만 보고 학기를 진행시키지 않는다.

수정안 생성 후 계획 version, 학생 revision 또는 규칙 버전이 바뀌면 적용을 거절한다. 적용은 한 트랜잭션으로 처리하며 같은 수정안의 두 번째 적용은 409다. 복원해도 실제 성적과 학적은 되돌리지 않는다.

## 프론트엔드 연결 순서

1. `frontend/api-client.js`를 연결하고 로그인·내 정보·계획 조회를 먼저 붙인다.
2. UI 상태를 서버 입력 형태로 변환한다. 현재 v2.31 숫자 슬롯 변환 예제는 `ui-adapter.js`다. 실제 계절학기는 year/term으로 보낸다.
3. 저장 버튼은 요청 중 상태를 표시하고 성공한 뒤 서버 version을 교체한다. 실패하면 사용자가 작성한 초안을 유지한다. 409에 자동 덮어쓰기를 하지 않는다.
4. 대시보드·졸업요건·트랙 화면은 동일한 audit 응답을 사용한다. 프론트에 서로 다른 공식 계산식을 중복 구현하지 않는다.
5. 시뮬레이션과 재설계는 before/after와 변경 이유를 보여준다. 실제 이수 완료 체크는 `/me/history`이며 미래 계획 저장과 분리한다.
6. 기존 `localStorage`는 임시 초안 백업으로 남길 수 있다. 모든 브라우저 상태를 그대로 서버에 보내지 않는다. 다른 학생 프로필·계획 ID·임시 비교안을 자동 이관하지 않는다.

API 예제 클라이언트는 토큰을 메모리에 보관하므로 새로고침 후 재로그인한다. 이 초안에 장기 토큰을 localStorage에 저장하는 코드는 없다. 운영 단계의 세션 유지 UX는 별도로 합의한다.

## 규칙·데이터 확장

현재 규칙 JSON은 교과·요건 검증을 위한 교체 지점이다. 실제 도입 때에는 입학년도·교육과정·전공상호인정과 동일·대체과목의 공식 자료를 검토한 버전을 추가한다. 기존 RuleSet을 수정하는 대신 새 버전·ID를 만든다. 카탈로그의 학점·인정 관계 변경도 해당 규칙 버전에 연결하도록 확장해야 한다.

실제 프로그램 신청·포인트 부여 API는 제공하지 않는다. 프로그램 참여 신청은 학교 공식 포털에서 별도로 진행한다. AI API 연결과 포트폴리오 PDF 렌더링도 이 초안의 구현 범위에 포함하지 않는다.
