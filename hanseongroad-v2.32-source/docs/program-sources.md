# 비교과 프로그램 출처 및 데이터 정책

확인일: 2026-12-17. 학교 공개 공고의 제목, 기관, 포인트, 신청 및 운영 기간을 시연용 스냅샷에 반영했다. 공고가 바뀌거나 마감될 수 있으며 신청 대상의 추가 조건 및 실제 승인 여부는 공식 페이지 확인이 필요하다.

- 공식 분류/교외 인정 안내: https://hsportal.hansung.ac.kr/
- AI 리터러시와 미래역량 1차: https://hsportal.hansung.ac.kr/ko/program/all/view/14289
- 대학연합 HSP 경진대회 참관: https://hsportal.hansung.ac.kr/ko/program/all/view/14300
- 한성 AX 융합 튜터링 성과공유회 참관: https://hsportal.hansung.ac.kr/ko/program/all/view/14299
- 컴퓨터공학부 AI·SW 해커톤: https://hsportal.hansung.ac.kr/ko/program/all/view/14268

`src/program-data.js`의 `PROGRAMS`가 프로그램 원본이다. `data/programs.json`은 API 연동 및 공유용 파생 데이터다. `npm run data:export`로 동기화한다. `source: official`과 `source: demo`를 구분한다. 썸네일은 공고 원본이 아닌 자체 SVG 그래픽이며 실제 신청은 외부 공식 링크를 사용한다. 6개 가상 프로그램은 학교의 실제 운영 계획이 아니다. 진로 키워드/연계 트랙/배치 학기 및 추천 점수는 프론트엔드 시연 목적의 분류다.
