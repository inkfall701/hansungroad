# Render 배포 준비

이 문서는 설정 안내이며 실제 Render 서비스 생성·결제·배포는 하지 않았다.

## 구성

NestJS 웹 서비스 1개와 별도 PostgreSQL DB 1개를 같은 리전에 둔다. DB 파일을 웹 서버 로컬 디스크에 저장하지 않는다. DB는 Render 내부 연결 주소를 사용한다. 프론트는 현재 별도 배포할 수 있으며 `CORS_ORIGINS`에 정확한 프론트 주소를 등록한다. 향후 프론트 빌드 산출물을 같은 NestJS 서버에서 제공하는 구성으로 바꾸어도 API 계약은 같다. 현재 초안에는 정적 UI 제공 모듈을 넣지 않았다.

## 설정

- Runtime: Node.js. Node 24를 선택한다.
- Branch: `deploy/hansungroad-backend`
- Root Directory: `backend`
- Build Command: `npm ci --include=dev && npm run generate && npm run build`
- Pre-Deploy Command: `npm run db:migrate`
- Start Command: `npm start`
- Health Check Path: `/api/v1/health/ready`

package-lock.json과 .node-version을 함께 관리한다. 시연 카탈로그 등록은 첫 DB 초기화 때 `npm run db:seed`를 별도로 실행한다. 서버 시작마다 시연 자료를 넣지 않는다.

환경 변수:

| 이름 | 설정 |
|---|---|
| DATABASE_URL | Render PostgreSQL 내부 연결 주소. Git에 기록하지 않음 |
| HOST | 0.0.0.0 |
| NODE_ENV | production |
| CORS_ORIGINS | 실제 프론트 주소. 쉼표로 구분, 와일드카드 사용 안 함 |
| DB_POOL_MAX | 처음에는 5. 총 인스턴스 수와 DB 한도에 맞춰 조정 |
| ALLOW_REGISTRATION | 제한된 시연에서만 true. 일반 공개 전 가입·복구 흐름 보강 |
| EXPOSE_DOCS | 운영에서는 false 권장 |
| TRUST_PROXY_HOPS | 실제 프록시 경로 확인 후 설정. 직접 로컬 실행은 0, 단일 신뢰 프록시 뒤라면 1 |

## 초기 예산 설정

HansungRoad 전용 Hobby 워크스페이스를 사용한다. 기존 MissU 서비스와 DB는 공유하지 않는다.

| 항목 | 초기 설정 | 월 기본요금 |
|---|---|---:|
| 웹 서비스 | 0.5 CPU / 512 MB, 인스턴스 1개 | $7 |
| PostgreSQL 17 | 0.5 CPU / 1 GB | $19 |
| DB 저장공간 | 5 GB, 자동 증설 끔 | $1.50 |
| 합계 | Singapore 리전 | $27.50 |

세금, 카드 환율·수수료, 포함량 초과 사용료는 별도다. 원화 5만 원은 목표 예산이며 Render의 강제 총액 제한이 아니다. 자동 스케일링과 추가 유료 자원은 켜지 않는다. 실제 청구 및 사용량은 Billing에서 확인한다.

PORT는 Render가 제공하는 값을 사용한다. 외부에서 보낸 임의의 X-Forwarded-For를 그대로 신뢰하지 않도록 trust proxy를 true로 설정하지 않는다. 다중 서버에서는 메모리 로그인 제한을 공유 저장소 기반으로 바꾼다.

## 운영 검증

총 가입자 1,400명을 동시접속 1,400명으로 해석하지 않는다. 실제 조회·저장·학점 계산·재설계의 비율을 정한 뒤 부하 테스트로 CPU, 메모리, p95 응답시간, 오류율과 DB 풀 대기시간을 측정하고 사양을 정한다. 이 초안의 테스트 결과는 성능 수용량 보장이 아니다.

DB 연결 하나를 사용자 한 명에게 계속 할당하지 않는다. Prisma 드라이버 풀을 재사용한다. 서버를 늘릴 때는 `서버 개수 × DB_POOL_MAX + 관리용 연결`이 DB 연결 한도를 넘지 않게 한다. 필요할 때 Render의 PgBouncer를 검토한다. 첫 단계에서 Redis나 별도 AI 서버를 필수로 두지 않았다.

계정·이력 접근권한, 세션 만료, 백업 복구, 로그에 민감정보가 없는지, 공식 요건 자료의 검토 상태를 확인한다. 카탈로그 조회의 현재 상한 5,000개와 공개 목록 50개는 초기 계약이며 실제 규모에 맞게 페이지네이션과 검색 인덱스를 확장한다.

참고 공식 문서:

- https://docs.nestjs.com/recipes/prisma
- https://www.prisma.io/docs/guides/upgrade-prisma-orm/v7
- https://render.com/docs/deploy-node-express-app
- https://render.com/docs/postgresql-connection-pooling
