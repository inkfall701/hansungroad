# 한성로드 백엔드 초안 v0.1.0

UI 초안이 변경되어도 사용할 수 있도록 학생·교과목·실제 이수·수강계획을 기준으로 만든 NestJS / Prisma / PostgreSQL API다. 기존 UI HTML을 수정한 완성본은 아니며, 프론트엔드 연결 예제를 함께 제공한다.

## 포함한 기능

- 회원가입, 비밀번호 해시, 만료 가능한 로그인 세션, 로그아웃.
- 본인 학생 정보와 실제 이수·미이수·학적 기록 저장.
- 교과·비교과 공통 항목 조회와 여러 로드맵 저장·편집.
- 취득·예상 학점 분리, 중복·선수과목·휴학·학기부담 검사.
- 변경 전 트랙·휴학 시뮬레이션. 원래 계획과 실제 이력을 바꾸지 않는다.
- 변경 후 경로 재설계 미리보기·적용·버전 복원. 과거 성적을 덮어쓰지 않는다.
- 공개 계획 조회·복사. 작성자의 이메일과 실제 성적은 공유하지 않는다.
- Swagger API 문서, DB 마이그레이션, 시연 자료, 단위·실제 PostgreSQL 통합 테스트.

## 현재 범위와 해석

현재 과목 58개와 규칙은 사용자가 제공한 v2.31 UI의 `data/computing.json`을 옮긴 **시연 자료**다. 입학년도 2022/2025에 같은 시연 규칙을 넣었으며 실제 한성대 규정이라는 의미가 아니다. 모든 자료의 `verified`는 false다. 실제 학생 성적과 비밀번호는 포함하지 않는다. 학교 자동 로그인·학사 API 연동은 구현하지 않았다.

130학점, 트랙당 39학점 등 시연 수치를 실제 졸업요건으로 사용하면 안 된다. 공식 전공상호인정, 세부 교양 영역, 재수강 성적 대체, 비교과 학기별 인정한도·이월, 개인별 학사경고 수강 한도는 아직 구현하지 않았다. 현재 규칙은 공통 과목을 한 트랙에 배정하는 단순 시연 방식이다. `NEEDS_VERIFICATION`은 오류가 아니라 자료 검증이 필요하다는 뜻이다. 포인트 인정 체크도 사용자의 직접 입력이며 학교 확인 결과를 자동으로 받아온 것이 아니다.

재설계는 유효 후보를 찾는 휴리스틱이다. 최단 졸업 시점이나 모든 가능한 시간표를 보장하지 않는다. 분반·수업 시간 중복, 실제 수강신청·교수 승인은 처리하지 않는다. 졸업 후 5년 계획은 `futureGoals` 최대 5개 문자열로 저장하며 별도 경력관리 화면은 포함하지 않는다.

OT의 약 1,400명은 전체 신입생 이용 규모다. 이 초안은 가입자별 데이터를 분리하고 DB 인덱스와 연결 풀을 두었지만, 1,400명 서비스의 응답시간·동시접속 처리는 아직 부하 검증하지 않았다.

## Windows에서 실행하기

Node.js 24 LTS, PostgreSQL 16 이상을 준비한다. VS Code에서 이 폴더를 열고 터미널을 PowerShell로 선택한다. npm.ps1 실행이 막히면 아래 명령의 `npm` 대신 `npm.cmd`를 사용한다.

1. `.env`를 만들고 DB 연결 정보를 입력한다.

```powershell
Copy-Item .env.example .env
notepad .env
```

`DATABASE_URL`은 **이 프로젝트 전용 DB** 주소로 설정한다. 기존 미슈 DB와 구분한다. `.env`는 GitHub에 올리지 않는다. 예시 비밀번호는 로컬 설정용 자리표시자다.

PostgreSQL이 이미 있으면 pgAdmin 등에서 다음을 실행하여 전용 사용자와 DB를 만들 수 있다. 비밀번호는 본인 값으로 바꾼다.

```sql
CREATE ROLE hansungroad LOGIN PASSWORD '본인이정한비밀번호';
CREATE DATABASE hansungroad OWNER hansungroad;
```

Docker Desktop을 쓰는 경우에는 `.env`의 `POSTGRES_PASSWORD`와 `DATABASE_URL` 비밀번호를 동일하게 설정하고 다음으로 DB를 시작할 수 있다. 기존 PostgreSQL이 5432 포트를 사용 중이면 둘 중 하나의 포트를 조정한다.

```powershell
docker compose up -d postgres
```

2. 패키지 설치와 코드·DB 준비를 순서대로 실행한다.

```powershell
npm install
npm run generate
npm run db:migrate
npm run build
npm run db:seed
npm start
```

- 서버 상태: http://localhost:3000/api/v1/health
- DB 연결 확인: http://localhost:3000/api/v1/health/ready
- API 문서: http://localhost:3000/docs

이 초안은 검증에 사용한 직접 의존성 버전을 `package.json`에 고정했다. 설치한 뒤 생성되는 `package-lock.json`도 팀 저장소에서 관리한다.

코드 수정 후에는 `npm run build`를 다시 실행하고 서버를 재시작한다. `npm run dev`는 TypeScript 컴파일 감시만 실행한다. 다른 터미널의 서버 재시작은 별도다.

## 첫 API 사용 순서

Swagger에서 `POST /api/v1/auth/register`로 가상 테스트 계정을 만든다. 같은 이메일과 비밀번호로 `/auth/login`을 호출하고, 응답의 `accessToken`을 문서 상단 Authorize에 넣는다. 비밀번호는 12~128자다.

`GET /api/v1/me`에서 `revision`을 확인하고 다음 예시를 `PATCH /api/v1/me/profile`에 입력한다. 예시는 가상 학생이다.

```json
{
  "displayName": "시연 학생",
  "entryYear": 2025,
  "currentYear": 2026,
  "currentTerm": "FALL",
  "studyTerm": 4,
  "track1": "개발",
  "track2": "경영",
  "goal": "백엔드 개발자",
  "expectedRevision": 1
}
```

`POST /api/v1/plans`로 계획을 만든다. 코드가 카탈로그에 있는지 먼저 확인한다.

```json
{
  "name": "백엔드 진로계획 초안",
  "track1": "개발",
  "track2": "경영",
  "goal": "백엔드 개발자",
  "isPublic": false,
  "items": [{ "code": "CS101", "year": 2027, "term": "SPRING" }],
  "leaveTerms": [],
  "futureGoals": ["개발자 취업", "서비스 운영 경험", "분야 전문성 확보", "기술 발표", "장기 진로 재검토"]
}
```

생성된 계획 `id`로 `/plans/{id}/audit`를 호출한다. 현재는 공식 요건을 검증하지 않았으므로 `NEEDS_VERIFICATION`이 정상이다. 수정은 `PATCH /plans/{id}`에 계획 전체와 `expectedVersion`을 보낸다. 응답의 새 `version`을 다음 저장에 사용한다. 실제 이수와 학적 수정은 최신 `expectedRevision`을 보낸다. 409 응답이면 최신 서버 데이터를 불러와 사용자 초안과 비교한다.

## 프로젝트 파일

| 위치 | 역할 |
|---|---|
| `prisma/schema.prisma` | DB 모델과 인덱스 |
| `prisma/migrations/` | 초기 DB 테이블 생성 SQL |
| `src/domain/` | UI·DB와 분리된 계산·시뮬레이션·재설계 |
| `src/auth.ts` | 인증과 소유자 식별 |
| `src/road.service.ts` | 데이터 저장, 버전 충돌 검사, 트랜잭션 |
| `src/controllers.ts`, `src/dto.ts` | API 주소와 입력 계약 |
| `frontend/` | UI 기술에 의존하지 않는 API 클라이언트·기존 UI 변환 예제 |
| `docs/API.md` | API 계약과 기능 연결 순서 |
| `docs/DEPLOY.md` | Render 배포 준비 |
| `docs/VERIFICATION.md` | 이번 초안의 실제 검증 범위 |

## 테스트

```powershell
npm run generate
npm test
```

실제 PostgreSQL 통합 테스트는 **localhost의 `hsu_draft_test`라는 전용 DB**만 허용한다. 테스트는 가상 계정·계획을 추가하므로 다른 프로젝트 DB를 사용하지 않는다.

```powershell
$env:DATABASE_URL = 'postgresql://테스트사용자:비밀번호@localhost:5432/hsu_draft_test'
npm run db:migrate
npm run build
npm run db:seed
$env:HSU_TEST_DATABASE_URL = $env:DATABASE_URL
npm run test:integration
```

운영 공개 전에는 실제 학교 규칙 검토, 이메일 확인·비밀번호 재설정, 다중 서버용 로그인 요청 제한, 개인정보 관리 정책, 백업 복구와 부하 테스트를 마무리해야 한다. 현재는 팀 개발·제한된 시연용 초안이다.
