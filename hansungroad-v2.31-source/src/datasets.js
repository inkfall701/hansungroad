const DATASETS = {
  "computing": {
    "courses": [
      {
        "id": "G101",
        "name": "대학 글쓰기",
        "cr": 3,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "의사소통 기초",
        "pt": 0
      },
      {
        "id": "G102",
        "name": "기초영어",
        "cr": 3,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "기초 의사소통",
        "pt": 0
      },
      {
        "id": "G104",
        "name": "사회와 기술",
        "cr": 3,
        "base": "교양",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "기술과 사회 이해",
        "pt": 0
      },
      {
        "id": "CS101",
        "name": "프로그래밍 기초",
        "cr": 3,
        "base": "전필",
        "tracks": [
          "개발",
          "데이터"
        ],
        "season": 1,
        "pre": [],
        "why": "프로그래밍 기초 역량",
        "pt": 0
      },
      {
        "id": "CS202",
        "name": "알고리즘",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발",
          "데이터"
        ],
        "season": 2,
        "pre": [
          "V020002"
        ],
        "why": "자료구조 기반 문제 해결",
        "pt": 0
      },
      {
        "id": "CS203",
        "name": "데이터베이스",
        "cr": 3,
        "base": "전필",
        "tracks": [
          "개발",
          "데이터"
        ],
        "season": 2,
        "pre": [
          "V020002"
        ],
        "why": "데이터 저장·처리",
        "pt": 0
      },
      {
        "id": "CS301",
        "name": "웹프로그래밍",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 1,
        "pre": [
          "V020001"
        ],
        "why": "웹 서비스 구현",
        "pt": 0
      },
      {
        "id": "CS302",
        "name": "소프트웨어 설계",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 2,
        "pre": [
          "CS202"
        ],
        "why": "소프트웨어 구조 설계",
        "pt": 0
      },
      {
        "id": "CS401",
        "name": "캡스톤디자인",
        "cr": 3,
        "base": "전필",
        "tracks": [
          "개발",
          "데이터"
        ],
        "season": 2,
        "pre": [
          "CS202"
        ],
        "why": "프로젝트 결과물 제작",
        "pt": 0
      },
      {
        "id": "DA101",
        "name": "기초통계",
        "cr": 3,
        "base": "전필",
        "tracks": [
          "데이터"
        ],
        "season": 1,
        "pre": [],
        "why": "데이터 분석 기초",
        "pt": 0
      },
      {
        "id": "DA201",
        "name": "데이터 분석",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "데이터"
        ],
        "season": 2,
        "pre": [
          "DA101"
        ],
        "why": "데이터 기반 의사결정",
        "pt": 0
      },
      {
        "id": "DA301",
        "name": "데이터 시각화",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "데이터"
        ],
        "season": 1,
        "pre": [
          "DA201"
        ],
        "why": "분석 결과 전달",
        "pt": 0
      },
      {
        "id": "CS303",
        "name": "서버 프로그래밍",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 1,
        "pre": [
          "CS203"
        ],
        "why": "서버 개발 직무 연결",
        "pt": 0
      },
      {
        "id": "MG201",
        "name": "서비스 기획",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 2,
        "pre": [
          "CTS0009"
        ],
        "why": "서비스 설계",
        "pt": 0
      },
      {
        "id": "EX01",
        "name": "진로 상담",
        "cr": 0,
        "base": "비교과",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "진로 방향 점검",
        "pt": 20
      },
      {
        "id": "EX02",
        "name": "취업 역량 워크숍",
        "cr": 0,
        "base": "비교과",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "직무 준비",
        "pt": 30
      },
      {
        "id": "EX03",
        "name": "개발 스터디",
        "cr": 0,
        "base": "비교과",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "협업 및 문제 해결",
        "pt": 40
      },
      {
        "id": "EX04",
        "name": "포트폴리오 특강",
        "cr": 0,
        "base": "비교과",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "결과물 정리",
        "pt": 20
      },
      {
        "id": "OUT01",
        "name": "개인 개발 프로젝트",
        "cr": 0,
        "base": "교외활동",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "실무 경험",
        "pt": 0
      },
      {
        "id": "OUT02",
        "name": "팀 프로젝트",
        "cr": 0,
        "base": "교외활동",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "협업 경험",
        "pt": 0
      },
      {
        "id": "OUT03",
        "name": "인턴십 준비",
        "cr": 0,
        "base": "교외활동",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "취업 준비",
        "pt": 0
      },
      {
        "id": "POL01",
        "name": "마이크로디그리 탐색",
        "cr": 0,
        "base": "학사제도",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "학사제도 활용",
        "pt": 0
      },
      {
        "id": "GEN0926",
        "name": "AI와 SW 기초",
        "cr": 3,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "REQ0313",
        "name": "영어커뮤니케이션 독해/작문 III",
        "cr": 2,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "GEN0691",
        "name": "북미 사회와 문화의 이해",
        "cr": 3,
        "base": "선필교",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "GEN0923",
        "name": "사회봉사 I",
        "cr": 1,
        "base": "선필교",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "GEN0986",
        "name": "디지털마케팅의 이해와 활용 (캡스톤디자인)",
        "cr": 3,
        "base": "선필교",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "CTA0012",
        "name": "게임그래픽기초",
        "cr": 3,
        "base": "일선",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "M033013",
        "name": "SAP 구매 프로세스",
        "cr": 3,
        "base": "일선",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "GEN0924",
        "name": "한성 이마기난스",
        "cr": 3,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "GEN0925",
        "name": "사고와 표현",
        "cr": 3,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "REQ0423",
        "name": "영어커뮤니케이션 청취/회화 III",
        "cr": 2,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "GEN0969",
        "name": "대학생을 위한 인터뷰하기",
        "cr": 3,
        "base": "선필교",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "CTE0002",
        "name": "웹프로그래밍기초",
        "cr": 3,
        "base": "전기",
        "tracks": [
          "개발"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "CTS0009",
        "name": "경영학의 이해",
        "cr": 3,
        "base": "전기",
        "tracks": [
          "경영"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "GEN0677",
        "name": "성찰을 위한 자기서사",
        "cr": 3,
        "base": "선필교",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "R010018",
        "name": "기업윤리",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "R010056",
        "name": "조직행동론",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "V020001",
        "name": "객체지향언어1",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "V020002",
        "name": "자료구조",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "V020004",
        "name": "프로그래밍랩",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "V020005",
        "name": "프로그래밍언어론",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "BIZ-F01",
        "name": "마케팅원론",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 2,
        "pre": [],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F02",
        "name": "회계원리",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 2,
        "pre": [],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "DEV-F01",
        "name": "운영체제",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 1,
        "pre": [
          "V020002"
        ],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F03",
        "name": "소비자행동론",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 1,
        "pre": [
          "BIZ-F01"
        ],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "DEV-F02",
        "name": "컴퓨터네트워크",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 2,
        "pre": [],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F04",
        "name": "재무관리",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 2,
        "pre": [
          "BIZ-F02"
        ],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F05",
        "name": "경영정보시스템",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 2,
        "pre": [],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F06",
        "name": "시장조사론",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 2,
        "pre": [
          "BIZ-F01"
        ],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "DEV-F03",
        "name": "모바일서비스개발",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 1,
        "pre": [
          "CS301"
        ],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "DEV-F04",
        "name": "인공지능기초",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 1,
        "pre": [
          "CS202"
        ],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F07",
        "name": "디지털비즈니스",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 1,
        "pre": [],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F08",
        "name": "전략경영",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 1,
        "pre": [],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "DEV-F05",
        "name": "소프트웨어테스트",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 2,
        "pre": [
          "CS302"
        ],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F09",
        "name": "창업과 사업계획",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 2,
        "pre": [],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F10",
        "name": "비즈니스 캡스톤",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 2,
        "pre": [
          "BIZ-F08"
        ],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F11",
        "name": "제품관리 실무",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 2,
        "pre": [],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      }
    ],
    "trackNames": {
      "개발": "개발 트랙",
      "데이터": "데이터 트랙",
      "경영": "경영 트랙"
    },
    "demoRules": {
      "total": 130,
      "major": 78,
      "general": 30,
      "points": 800,
      "limit": 21
    },
    "trackRules": {
      "개발": {
        "credits": 39,
        "required": [
          "V020001",
          "V020002",
          "CS401"
        ],
        "note": "가상 개발 트랙 요건"
      },
      "데이터": {
        "credits": 39,
        "required": [
          "DA101",
          "DA201",
          "DA301"
        ],
        "note": "가상 데이터 트랙 요건"
      },
      "경영": {
        "credits": 39,
        "required": [
          "CTS0009",
          "R010018",
          "BIZ-F10"
        ],
        "note": "가상 경영 트랙 요건"
      }
    },
    "templates": [
      {
        "id": "template1",
        "name": "백엔드 개발자 성장 계획",
        "tracks": [
          "개발",
          "데이터"
        ],
        "goal": "백엔드 개발자",
        "desc": "서버·데이터베이스 중심의 예시 로드맵",
        "codes": [
          [
            "CS101",
            1
          ],
          [
            "V020001",
            2
          ],
          [
            "V020002",
            3
          ],
          [
            "CS202",
            4
          ],
          [
            "CS203",
            4
          ],
          [
            "CS303",
            5
          ],
          [
            "CS401",
            8
          ],
          [
            "OUT01",
            5
          ]
        ]
      },
      {
        "id": "template2",
        "name": "데이터 분석가 준비 계획",
        "tracks": [
          "데이터",
          "개발"
        ],
        "goal": "데이터 분석가",
        "desc": "통계와 데이터 분석 프로젝트 중심",
        "codes": [
          [
            "CS101",
            1
          ],
          [
            "DA101",
            1
          ],
          [
            "DA201",
            2
          ],
          [
            "V020002",
            3
          ],
          [
            "DA301",
            3
          ],
          [
            "CS202",
            4
          ],
          [
            "OUT02",
            5
          ]
        ]
      },
      {
        "id": "template3",
        "name": "IT 서비스 기획 융합 계획",
        "tracks": [
          "개발",
          "경영"
        ],
        "goal": "서비스 기획자",
        "desc": "개발·서비스 기획을 융합한 예시",
        "codes": [
          [
            "CS101",
            1
          ],
          [
            "CTS0009",
            1
          ],
          [
            "MG201",
            2
          ],
          [
            "V020001",
            2
          ],
          [
            "EX03",
            3
          ],
          [
            "OUT02",
            5
          ]
        ]
      },
      {
        "id": "template4",
        "name": "데이터 기반 비즈니스 기획 계획",
        "tracks": [
          "데이터",
          "경영"
        ],
        "goal": "데이터 기반 서비스 기획자",
        "desc": "통계·분석과 서비스 기획을 연결하는 예시",
        "codes": [
          [
            "DA101",
            1
          ],
          [
            "CTS0009",
            1
          ],
          [
            "DA201",
            2
          ],
          [
            "MG201",
            2
          ],
          [
            "DA301",
            3
          ],
          [
            "EX02",
            4
          ],
          [
            "OUT02",
            5
          ]
        ]
      },
      {
        "id": "template-computing-business",
        "name": "개발·경영 융합 성장 계획",
        "tracks": [
          "개발",
          "경영"
        ],
        "goal": "IT 서비스 기획·개발",
        "desc": "제공 과목 목록 및 가상 미래 학기 기반 시연",
        "codes": [
          [
            "GEN0926",
            1
          ],
          [
            "REQ0313",
            1
          ],
          [
            "GEN0691",
            1
          ],
          [
            "GEN0923",
            1
          ],
          [
            "GEN0986",
            1
          ],
          [
            "CTA0012",
            1
          ],
          [
            "M033013",
            1
          ],
          [
            "GEN0924",
            2
          ],
          [
            "GEN0925",
            2
          ],
          [
            "REQ0423",
            2
          ],
          [
            "GEN0969",
            2
          ],
          [
            "CTE0002",
            2
          ],
          [
            "CTS0009",
            2
          ],
          [
            "GEN0677",
            3
          ],
          [
            "R010018",
            3
          ],
          [
            "R010056",
            3
          ],
          [
            "V020001",
            3
          ],
          [
            "V020002",
            3
          ],
          [
            "V020004",
            3
          ],
          [
            "V020005",
            3
          ],
          [
            "CS202",
            4
          ],
          [
            "CS203",
            4
          ],
          [
            "MG201",
            4
          ],
          [
            "BIZ-F01",
            4
          ],
          [
            "BIZ-F02",
            4
          ],
          [
            "EX01",
            4
          ],
          [
            "CS301",
            5
          ],
          [
            "CS303",
            5
          ],
          [
            "DEV-F01",
            5
          ],
          [
            "BIZ-F03",
            5
          ],
          [
            "G104",
            5
          ],
          [
            "EX03",
            5
          ],
          [
            "CS302",
            6
          ],
          [
            "DEV-F02",
            6
          ],
          [
            "BIZ-F04",
            6
          ],
          [
            "BIZ-F05",
            6
          ],
          [
            "BIZ-F06",
            6
          ],
          [
            "EX02",
            6
          ],
          [
            "DEV-F03",
            7
          ],
          [
            "DEV-F04",
            7
          ],
          [
            "BIZ-F07",
            7
          ],
          [
            "BIZ-F08",
            7
          ],
          [
            "G101",
            7
          ],
          [
            "EX04",
            7
          ],
          [
            "CS401",
            8
          ],
          [
            "DEV-F05",
            8
          ],
          [
            "BIZ-F09",
            8
          ],
          [
            "BIZ-F10",
            8
          ],
          [
            "BIZ-F11",
            8
          ],
          [
            "OUT03",
            8
          ]
        ]
      }
    ],
    "initial": {
      "profile": {
        "name": "컴퓨터공학·경영 시연 학생",
        "entry": 2025,
        "current": 4,
        "studyTerm": 4,
        "track1": "개발",
        "track2": "경영",
        "goal": "IT 서비스 기획·개발"
      },
      "timelineBase": 2025,
      "setupDone": true,
      "isSample": true,
      "history": [
        {
          "code": "GEN0926",
          "term": 1,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "REQ0313",
          "term": 1,
          "status": "done",
          "credit": 2,
          "pt": 0
        },
        {
          "code": "GEN0691",
          "term": 1,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "GEN0923",
          "term": 1,
          "status": "done",
          "credit": 1,
          "pt": 0
        },
        {
          "code": "GEN0986",
          "term": 1,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "CTA0012",
          "term": 1,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "M033013",
          "term": 1,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "GEN0924",
          "term": 2,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "GEN0925",
          "term": 2,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "REQ0423",
          "term": 2,
          "status": "done",
          "credit": 2,
          "pt": 0
        },
        {
          "code": "GEN0969",
          "term": 2,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "CTE0002",
          "term": 2,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "CTS0009",
          "term": 2,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "GEN0677",
          "term": 3,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "R010018",
          "term": 3,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "R010056",
          "term": 3,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "V020001",
          "term": 3,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "V020002",
          "term": 3,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "V020004",
          "term": 3,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "V020005",
          "term": 3,
          "status": "done",
          "credit": 3,
          "pt": 0
        }
      ],
      "plans": [
        {
          "id": "main",
          "name": "개발·경영 융합 시연 계획",
          "tracks": [
            "개발",
            "경영"
          ],
          "entries": [
            {
              "id": "1",
              "code": "GEN0926",
              "term": 1
            },
            {
              "id": "2",
              "code": "REQ0313",
              "term": 1
            },
            {
              "id": "3",
              "code": "GEN0691",
              "term": 1
            },
            {
              "id": "4",
              "code": "GEN0923",
              "term": 1
            },
            {
              "id": "5",
              "code": "GEN0986",
              "term": 1
            },
            {
              "id": "6",
              "code": "CTA0012",
              "term": 1
            },
            {
              "id": "7",
              "code": "M033013",
              "term": 1
            },
            {
              "id": "8",
              "code": "GEN0924",
              "term": 2
            },
            {
              "id": "9",
              "code": "GEN0925",
              "term": 2
            },
            {
              "id": "10",
              "code": "REQ0423",
              "term": 2
            },
            {
              "id": "11",
              "code": "GEN0969",
              "term": 2
            },
            {
              "id": "12",
              "code": "CTE0002",
              "term": 2
            },
            {
              "id": "13",
              "code": "CTS0009",
              "term": 2
            },
            {
              "id": "14",
              "code": "GEN0677",
              "term": 3
            },
            {
              "id": "15",
              "code": "R010018",
              "term": 3
            },
            {
              "id": "16",
              "code": "R010056",
              "term": 3
            },
            {
              "id": "17",
              "code": "V020001",
              "term": 3
            },
            {
              "id": "18",
              "code": "V020002",
              "term": 3
            },
            {
              "id": "19",
              "code": "V020004",
              "term": 3
            },
            {
              "id": "20",
              "code": "V020005",
              "term": 3
            },
            {
              "id": "21",
              "code": "CS202",
              "term": 4
            },
            {
              "id": "22",
              "code": "CS203",
              "term": 4
            },
            {
              "id": "23",
              "code": "MG201",
              "term": 4
            },
            {
              "id": "24",
              "code": "BIZ-F01",
              "term": 4
            },
            {
              "id": "25",
              "code": "BIZ-F02",
              "term": 4
            },
            {
              "id": "26",
              "code": "EX01",
              "term": 4
            },
            {
              "id": "27",
              "code": "CS301",
              "term": 5
            },
            {
              "id": "28",
              "code": "CS303",
              "term": 5
            },
            {
              "id": "29",
              "code": "DEV-F01",
              "term": 5
            },
            {
              "id": "30",
              "code": "BIZ-F03",
              "term": 5
            },
            {
              "id": "31",
              "code": "G104",
              "term": 5
            },
            {
              "id": "32",
              "code": "EX03",
              "term": 5
            },
            {
              "id": "33",
              "code": "CS302",
              "term": 6
            },
            {
              "id": "34",
              "code": "DEV-F02",
              "term": 6
            },
            {
              "id": "35",
              "code": "BIZ-F04",
              "term": 6
            },
            {
              "id": "36",
              "code": "BIZ-F05",
              "term": 6
            },
            {
              "id": "37",
              "code": "BIZ-F06",
              "term": 6
            },
            {
              "id": "38",
              "code": "EX02",
              "term": 6
            },
            {
              "id": "39",
              "code": "DEV-F03",
              "term": 7
            },
            {
              "id": "40",
              "code": "DEV-F04",
              "term": 7
            },
            {
              "id": "41",
              "code": "BIZ-F07",
              "term": 7
            },
            {
              "id": "42",
              "code": "BIZ-F08",
              "term": 7
            },
            {
              "id": "43",
              "code": "G101",
              "term": 7
            },
            {
              "id": "44",
              "code": "EX04",
              "term": 7
            },
            {
              "id": "45",
              "code": "CS401",
              "term": 8
            },
            {
              "id": "46",
              "code": "DEV-F05",
              "term": 8
            },
            {
              "id": "47",
              "code": "BIZ-F09",
              "term": 8
            },
            {
              "id": "48",
              "code": "BIZ-F10",
              "term": 8
            },
            {
              "id": "49",
              "code": "BIZ-F11",
              "term": 8
            },
            {
              "id": "50",
              "code": "OUT03",
              "term": 8
            }
          ],
          "leave": [],
          "post": "1년차: IT 서비스 개발·기획 직무 탐색\n2~3년차: 제품 개발 경험 축적\n4~5년차: 서비스 기획·프로젝트 관리 역량 강화",
          "public": false,
          "versions": []
        }
      ],
      "active": "main",
      "representative": "main",
      "event": null,
      "eventLog": [],
      "portfolio": {
        "role": "",
        "url": "",
        "note": ""
      },
      "imports": []
    },
    "label": "개발 · 경영",
    "sourceNote": "이미지 20과목·56학점: 과목명/코드/학점/구분 원본, 학기·이수·트랙 가정."
  },
  "mechanical": {
    "courses": [
      {
        "id": "G101",
        "name": "대학 글쓰기",
        "cr": 3,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "의사소통 기초",
        "pt": 0
      },
      {
        "id": "G102",
        "name": "기초영어",
        "cr": 3,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "기초 의사소통",
        "pt": 0
      },
      {
        "id": "G104",
        "name": "사회와 기술",
        "cr": 3,
        "base": "교양",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "기술과 사회 이해",
        "pt": 0
      },
      {
        "id": "EX01",
        "name": "진로 상담",
        "cr": 0,
        "base": "비교과",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "진로 방향 점검",
        "pt": 20
      },
      {
        "id": "EX02",
        "name": "취업 역량 워크숍",
        "cr": 0,
        "base": "비교과",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "직무 준비",
        "pt": 30
      },
      {
        "id": "EX03",
        "name": "개발 스터디",
        "cr": 0,
        "base": "비교과",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "협업 및 문제 해결",
        "pt": 40
      },
      {
        "id": "EX04",
        "name": "포트폴리오 특강",
        "cr": 0,
        "base": "비교과",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "결과물 정리",
        "pt": 20
      },
      {
        "id": "OUT01",
        "name": "개인 개발 프로젝트",
        "cr": 0,
        "base": "교외활동",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "실무 경험",
        "pt": 0
      },
      {
        "id": "OUT02",
        "name": "팀 프로젝트",
        "cr": 0,
        "base": "교외활동",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "협업 경험",
        "pt": 0
      },
      {
        "id": "OUT03",
        "name": "인턴십 준비",
        "cr": 0,
        "base": "교외활동",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "취업 준비",
        "pt": 0
      },
      {
        "id": "POL01",
        "name": "마이크로디그리 탐색",
        "cr": 0,
        "base": "학사제도",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "학사제도 활용",
        "pt": 0
      },
      {
        "id": "ME-D01",
        "name": "로봇공학기초",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "기계공학"
        ],
        "season": 1,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D02",
        "name": "AI와 SW 기초",
        "cr": 3,
        "base": "교필",
        "tracks": [],
        "season": 1,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D03",
        "name": "영어커뮤니케이션 독해/작문 II",
        "cr": 2,
        "base": "교필",
        "tracks": [],
        "season": 1,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D04",
        "name": "일반물리학 및 실험 I",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "기계공학",
          "전자공학"
        ],
        "season": 1,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D05",
        "name": "창의적 기계설계",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "기계공학"
        ],
        "season": 1,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D06",
        "name": "대학수학 I",
        "cr": 3,
        "base": "교양",
        "tracks": [],
        "season": 1,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D07",
        "name": "시스템 반도체의 기초",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "전자공학"
        ],
        "season": 2,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D08",
        "name": "전공탐색 길라잡이",
        "cr": 2,
        "base": "교필",
        "tracks": [],
        "season": 2,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D09",
        "name": "한성 이마기난스",
        "cr": 2,
        "base": "교필",
        "tracks": [],
        "season": 2,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D10",
        "name": "일반물리학 및 실험 II",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "기계공학",
          "전자공학"
        ],
        "season": 2,
        "pre": [
          "ME-D04"
        ],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D11",
        "name": "영어커뮤니케이션 청취/회화 II",
        "cr": 2,
        "base": "교필",
        "tracks": [],
        "season": 2,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D12",
        "name": "전자공학의 기초",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "전자공학"
        ],
        "season": 2,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D13",
        "name": "사고와 표현",
        "cr": 3,
        "base": "교필",
        "tracks": [],
        "season": 2,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D14",
        "name": "회로이론 I",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "전자공학"
        ],
        "season": 1,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D15",
        "name": "반도체소자",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "전자공학"
        ],
        "season": 1,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D16",
        "name": "논리회로",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "전자공학"
        ],
        "season": 1,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D17",
        "name": "세상을 밝힌 수학자들: 미적분학의 탄생",
        "cr": 2,
        "base": "교양",
        "tracks": [],
        "season": 1,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D18",
        "name": "과학기술과 인문학",
        "cr": 3,
        "base": "교양",
        "tracks": [],
        "season": 1,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D19",
        "name": "공학수학",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "기계공학",
          "전자공학"
        ],
        "season": 1,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D20",
        "name": "교육봉사",
        "cr": 2,
        "base": "교양",
        "tracks": [],
        "season": 2,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D21",
        "name": "대중문화와 과학의 만남",
        "cr": 3,
        "base": "교양",
        "tracks": [],
        "season": 2,
        "pre": [],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D22",
        "name": "전자회로",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "전자공학"
        ],
        "season": 2,
        "pre": [
          "ME-D14"
        ],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D23",
        "name": "회로이론 II",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "전자공학"
        ],
        "season": 2,
        "pre": [
          "ME-D14"
        ],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D24",
        "name": "디지털회로 실험",
        "cr": 2,
        "base": "전선",
        "tracks": [
          "전자공학"
        ],
        "season": 2,
        "pre": [
          "ME-D16"
        ],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D25",
        "name": "전기전자회로 실험",
        "cr": 2,
        "base": "전선",
        "tracks": [
          "전자공학"
        ],
        "season": 2,
        "pre": [
          "ME-D14"
        ],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-D26",
        "name": "신호 및 시스템",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "전자공학"
        ],
        "season": 2,
        "pre": [
          "ME-D19"
        ],
        "why": "시간표에서 확인한 과목명 · 학점/분류/개설학기 등 가상",
        "pt": 0
      },
      {
        "id": "ME-F01",
        "name": "공학역학",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "기계공학"
        ],
        "season": 1,
        "pre": [],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F02",
        "name": "열역학",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "기계공학"
        ],
        "season": 1,
        "pre": [],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F03",
        "name": "기계재료",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "기계공학"
        ],
        "season": 1,
        "pre": [],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F04",
        "name": "기계 CAD 설계",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "기계공학"
        ],
        "season": 1,
        "pre": [
          "ME-D05"
        ],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F05",
        "name": "제어공학 기초",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "전자공학"
        ],
        "season": 1,
        "pre": [
          "ME-D23"
        ],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F06",
        "name": "유체역학",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "기계공학"
        ],
        "season": 2,
        "pre": [
          "ME-F02"
        ],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F07",
        "name": "동역학",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "기계공학"
        ],
        "season": 2,
        "pre": [
          "ME-F01"
        ],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F08",
        "name": "기계제작 실습",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "기계공학"
        ],
        "season": 2,
        "pre": [
          "ME-F03"
        ],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F09",
        "name": "임베디드 시스템",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "전자공학"
        ],
        "season": 2,
        "pre": [
          "ME-D16"
        ],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F10",
        "name": "센서 및 계측",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "전자공학"
        ],
        "season": 2,
        "pre": [
          "ME-D22"
        ],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F11",
        "name": "기계요소설계",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "기계공학"
        ],
        "season": 1,
        "pre": [
          "ME-F07"
        ],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F12",
        "name": "로봇제어",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "기계공학"
        ],
        "season": 1,
        "pre": [
          "ME-F05",
          "ME-F07"
        ],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F13",
        "name": "메카트로닉스",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "기계공학",
          "전자공학"
        ],
        "season": 1,
        "pre": [
          "ME-F09"
        ],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F14",
        "name": "전력전자",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "전자공학"
        ],
        "season": 1,
        "pre": [
          "ME-D23"
        ],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F15",
        "name": "공학윤리",
        "cr": 3,
        "base": "교양",
        "tracks": [],
        "season": 1,
        "pre": [],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F16",
        "name": "기계공학 캡스톤디자인",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "기계공학"
        ],
        "season": 2,
        "pre": [
          "ME-F11"
        ],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F17",
        "name": "전자공학 캡스톤디자인",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "전자공학"
        ],
        "season": 2,
        "pre": [
          "ME-F09"
        ],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F18",
        "name": "자동화 시스템 설계",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "기계공학"
        ],
        "season": 2,
        "pre": [
          "ME-F12"
        ],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F19",
        "name": "기술창업과 경영",
        "cr": 3,
        "base": "교양",
        "tracks": [],
        "season": 2,
        "pre": [],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-F20",
        "name": "공학 프로젝트 관리",
        "cr": 3,
        "base": "교양",
        "tracks": [],
        "season": 2,
        "pre": [],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 0
      },
      {
        "id": "ME-X01",
        "name": "기계설계 진로 상담",
        "cr": 0,
        "base": "비교과",
        "tracks": [],
        "season": 1,
        "pre": [],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 80
      },
      {
        "id": "ME-X02",
        "name": "공학 프로젝트 워크숍",
        "cr": 0,
        "base": "비교과",
        "tracks": [],
        "season": 2,
        "pre": [],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 100
      },
      {
        "id": "ME-X03",
        "name": "로봇 제작 비교과 프로그램",
        "cr": 0,
        "base": "비교과",
        "tracks": [],
        "season": 1,
        "pre": [],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 120
      },
      {
        "id": "ME-X04",
        "name": "취업 포트폴리오 특강",
        "cr": 0,
        "base": "비교과",
        "tracks": [],
        "season": 2,
        "pre": [],
        "why": "향후 계획용 가상 과목 · 실제 개설 확인 필요",
        "pt": 80
      }
    ],
    "trackNames": {
      "기계공학": "기계공학 트랙",
      "전자공학": "전자공학 트랙 (가상 제2트랙)"
    },
    "demoRules": {
      "total": 130,
      "major": 78,
      "general": 30,
      "points": 800,
      "limit": 21
    },
    "trackRules": {
      "기계공학": {
        "credits": 39,
        "required": [
          "ME-D05",
          "ME-F11",
          "ME-F16"
        ],
        "note": "가상 기계공학 졸업요건"
      },
      "전자공학": {
        "credits": 39,
        "required": [
          "ME-D14",
          "ME-D23",
          "ME-F17"
        ],
        "note": "가상 전자공학 졸업요건"
      }
    },
    "templates": [
      {
        "id": "template-me-1",
        "name": "기계·전자 융합 로봇 설계 계획",
        "tracks": [
          "기계공학",
          "전자공학"
        ],
        "goal": "로봇 엔지니어",
        "desc": "시간표 기반 시연 과목 + 가상 미래 학기",
        "codes": [
          [
            "ME-D01",
            1
          ],
          [
            "ME-D02",
            1
          ],
          [
            "ME-D03",
            1
          ],
          [
            "ME-D04",
            1
          ],
          [
            "ME-D05",
            1
          ],
          [
            "ME-D06",
            1
          ],
          [
            "ME-D07",
            2
          ],
          [
            "ME-D08",
            2
          ],
          [
            "ME-D09",
            2
          ],
          [
            "ME-D10",
            2
          ],
          [
            "ME-D11",
            2
          ],
          [
            "ME-D12",
            2
          ],
          [
            "ME-D13",
            2
          ],
          [
            "ME-D14",
            3
          ],
          [
            "ME-D15",
            3
          ],
          [
            "ME-D16",
            3
          ],
          [
            "ME-D17",
            3
          ],
          [
            "ME-D18",
            3
          ],
          [
            "ME-D19",
            3
          ],
          [
            "ME-D20",
            4
          ],
          [
            "ME-D21",
            4
          ],
          [
            "ME-D22",
            4
          ],
          [
            "ME-D23",
            4
          ],
          [
            "ME-D24",
            4
          ],
          [
            "ME-D25",
            4
          ],
          [
            "ME-D26",
            4
          ],
          [
            "ME-F01",
            5
          ],
          [
            "ME-F02",
            5
          ],
          [
            "ME-F03",
            5
          ],
          [
            "ME-F04",
            5
          ],
          [
            "ME-F05",
            5
          ],
          [
            "ME-F06",
            6
          ],
          [
            "ME-F07",
            6
          ],
          [
            "ME-F08",
            6
          ],
          [
            "ME-F09",
            6
          ],
          [
            "ME-F10",
            6
          ],
          [
            "ME-F11",
            7
          ],
          [
            "ME-F12",
            7
          ],
          [
            "ME-F13",
            7
          ],
          [
            "ME-F14",
            7
          ],
          [
            "ME-F15",
            7
          ],
          [
            "ME-F16",
            8
          ],
          [
            "ME-F17",
            8
          ],
          [
            "ME-F18",
            8
          ],
          [
            "ME-F19",
            8
          ],
          [
            "ME-F20",
            8
          ],
          [
            "ME-X01",
            5
          ],
          [
            "ME-X02",
            6
          ],
          [
            "ME-X03",
            7
          ],
          [
            "ME-X04",
            8
          ]
        ]
      }
    ],
    "initial": {
      "profile": {
        "name": "기계공학 시연 학생",
        "entry": 2025,
        "current": 4,
        "studyTerm": 4,
        "track1": "기계공학",
        "track2": "전자공학",
        "goal": "로봇·메카트로닉스 엔지니어"
      },
      "history": [
        {
          "code": "ME-D01",
          "term": 1,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "ME-D02",
          "term": 1,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "ME-D03",
          "term": 1,
          "status": "done",
          "credit": 2,
          "pt": 0
        },
        {
          "code": "ME-D04",
          "term": 1,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "ME-D05",
          "term": 1,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "ME-D06",
          "term": 1,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "ME-D07",
          "term": 2,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "ME-D08",
          "term": 2,
          "status": "done",
          "credit": 2,
          "pt": 0
        },
        {
          "code": "ME-D09",
          "term": 2,
          "status": "done",
          "credit": 2,
          "pt": 0
        },
        {
          "code": "ME-D10",
          "term": 2,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "ME-D11",
          "term": 2,
          "status": "done",
          "credit": 2,
          "pt": 0
        },
        {
          "code": "ME-D12",
          "term": 2,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "ME-D13",
          "term": 2,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "ME-D14",
          "term": 3,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "ME-D15",
          "term": 3,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "ME-D16",
          "term": 3,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "ME-D17",
          "term": 3,
          "status": "done",
          "credit": 2,
          "pt": 0
        },
        {
          "code": "ME-D18",
          "term": 3,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "ME-D19",
          "term": 3,
          "status": "done",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "ME-D20",
          "term": 4,
          "status": "doing",
          "credit": 2,
          "pt": 0
        },
        {
          "code": "ME-D21",
          "term": 4,
          "status": "doing",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "ME-D22",
          "term": 4,
          "status": "doing",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "ME-D23",
          "term": 4,
          "status": "doing",
          "credit": 3,
          "pt": 0
        },
        {
          "code": "ME-D24",
          "term": 4,
          "status": "doing",
          "credit": 2,
          "pt": 0
        },
        {
          "code": "ME-D25",
          "term": 4,
          "status": "doing",
          "credit": 2,
          "pt": 0
        },
        {
          "code": "ME-D26",
          "term": 4,
          "status": "doing",
          "credit": 3,
          "pt": 0
        }
      ],
      "plans": [
        {
          "id": "main",
          "name": "기계공학·전자공학 융합 시연 계획",
          "tracks": [
            "기계공학",
            "전자공학"
          ],
          "entries": [
            {
              "id": "1",
              "code": "ME-D01",
              "term": 1
            },
            {
              "id": "2",
              "code": "ME-D02",
              "term": 1
            },
            {
              "id": "3",
              "code": "ME-D03",
              "term": 1
            },
            {
              "id": "4",
              "code": "ME-D04",
              "term": 1
            },
            {
              "id": "5",
              "code": "ME-D05",
              "term": 1
            },
            {
              "id": "6",
              "code": "ME-D06",
              "term": 1
            },
            {
              "id": "7",
              "code": "ME-D07",
              "term": 2
            },
            {
              "id": "8",
              "code": "ME-D08",
              "term": 2
            },
            {
              "id": "9",
              "code": "ME-D09",
              "term": 2
            },
            {
              "id": "10",
              "code": "ME-D10",
              "term": 2
            },
            {
              "id": "11",
              "code": "ME-D11",
              "term": 2
            },
            {
              "id": "12",
              "code": "ME-D12",
              "term": 2
            },
            {
              "id": "13",
              "code": "ME-D13",
              "term": 2
            },
            {
              "id": "14",
              "code": "ME-D14",
              "term": 3
            },
            {
              "id": "15",
              "code": "ME-D15",
              "term": 3
            },
            {
              "id": "16",
              "code": "ME-D16",
              "term": 3
            },
            {
              "id": "17",
              "code": "ME-D17",
              "term": 3
            },
            {
              "id": "18",
              "code": "ME-D18",
              "term": 3
            },
            {
              "id": "19",
              "code": "ME-D19",
              "term": 3
            },
            {
              "id": "20",
              "code": "ME-D20",
              "term": 4
            },
            {
              "id": "21",
              "code": "ME-D21",
              "term": 4
            },
            {
              "id": "22",
              "code": "ME-D22",
              "term": 4
            },
            {
              "id": "23",
              "code": "ME-D23",
              "term": 4
            },
            {
              "id": "24",
              "code": "ME-D24",
              "term": 4
            },
            {
              "id": "25",
              "code": "ME-D25",
              "term": 4
            },
            {
              "id": "26",
              "code": "ME-D26",
              "term": 4
            },
            {
              "id": "27",
              "code": "ME-F01",
              "term": 5
            },
            {
              "id": "28",
              "code": "ME-F02",
              "term": 5
            },
            {
              "id": "29",
              "code": "ME-F03",
              "term": 5
            },
            {
              "id": "30",
              "code": "ME-F04",
              "term": 5
            },
            {
              "id": "31",
              "code": "ME-F05",
              "term": 5
            },
            {
              "id": "32",
              "code": "ME-F06",
              "term": 6
            },
            {
              "id": "33",
              "code": "ME-F07",
              "term": 6
            },
            {
              "id": "34",
              "code": "ME-F08",
              "term": 6
            },
            {
              "id": "35",
              "code": "ME-F09",
              "term": 6
            },
            {
              "id": "36",
              "code": "ME-F10",
              "term": 6
            },
            {
              "id": "37",
              "code": "ME-F11",
              "term": 7
            },
            {
              "id": "38",
              "code": "ME-F12",
              "term": 7
            },
            {
              "id": "39",
              "code": "ME-F13",
              "term": 7
            },
            {
              "id": "40",
              "code": "ME-F14",
              "term": 7
            },
            {
              "id": "41",
              "code": "ME-F15",
              "term": 7
            },
            {
              "id": "42",
              "code": "ME-F16",
              "term": 8
            },
            {
              "id": "43",
              "code": "ME-F17",
              "term": 8
            },
            {
              "id": "44",
              "code": "ME-F18",
              "term": 8
            },
            {
              "id": "45",
              "code": "ME-F19",
              "term": 8
            },
            {
              "id": "46",
              "code": "ME-F20",
              "term": 8
            },
            {
              "id": "47",
              "code": "ME-X01",
              "term": 5
            },
            {
              "id": "48",
              "code": "ME-X02",
              "term": 6
            },
            {
              "id": "49",
              "code": "ME-X03",
              "term": 7
            },
            {
              "id": "50",
              "code": "ME-X04",
              "term": 8
            }
          ],
          "leave": [],
          "post": "1년차: 기계·전자 융합 직무 취업 준비\n2~3년차: 설계·제어 프로젝트 경험\n4~5년차: 자동화 시스템 역량 강화",
          "public": false,
          "versions": []
        }
      ],
      "active": "main",
      "representative": "main",
      "event": null,
      "eventLog": [],
      "portfolio": {
        "role": "",
        "url": "",
        "note": ""
      },
      "imports": [],
      "setupDone": true,
      "isSample": true,
      "timelineBase": 2025
    },
    "label": "기계공학 · 전자공학",
    "sourceNote": "시간표 26과목: 과목명·학기 참고, 코드·학점·제2트랙·이수 가정."
  },
  "returning": {
    "courses": [
      {
        "id": "G101",
        "name": "대학 글쓰기",
        "cr": 3,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "의사소통 기초",
        "pt": 0
      },
      {
        "id": "G102",
        "name": "기초영어",
        "cr": 3,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "기초 의사소통",
        "pt": 0
      },
      {
        "id": "G104",
        "name": "사회와 기술",
        "cr": 3,
        "base": "교양",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "기술과 사회 이해",
        "pt": 0
      },
      {
        "id": "CS101",
        "name": "프로그래밍 기초",
        "cr": 3,
        "base": "전필",
        "tracks": [
          "개발",
          "데이터"
        ],
        "season": 1,
        "pre": [],
        "why": "프로그래밍 기초 역량",
        "pt": 0
      },
      {
        "id": "CS202",
        "name": "알고리즘",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발",
          "데이터"
        ],
        "season": 2,
        "pre": [
          "V020002"
        ],
        "why": "자료구조 기반 문제 해결",
        "pt": 0
      },
      {
        "id": "CS203",
        "name": "데이터베이스",
        "cr": 3,
        "base": "전필",
        "tracks": [
          "개발",
          "데이터"
        ],
        "season": 2,
        "pre": [
          "V020002"
        ],
        "why": "데이터 저장·처리",
        "pt": 0
      },
      {
        "id": "CS301",
        "name": "웹프로그래밍",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 1,
        "pre": [
          "V020001"
        ],
        "why": "웹 서비스 구현",
        "pt": 0
      },
      {
        "id": "CS302",
        "name": "소프트웨어 설계",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 2,
        "pre": [
          "CS202"
        ],
        "why": "소프트웨어 구조 설계",
        "pt": 0
      },
      {
        "id": "CS401",
        "name": "캡스톤디자인",
        "cr": 3,
        "base": "전필",
        "tracks": [
          "개발",
          "데이터"
        ],
        "season": 2,
        "pre": [
          "CS202"
        ],
        "why": "프로젝트 결과물 제작",
        "pt": 0
      },
      {
        "id": "DA101",
        "name": "기초통계",
        "cr": 3,
        "base": "전필",
        "tracks": [
          "데이터"
        ],
        "season": 1,
        "pre": [],
        "why": "데이터 분석 기초",
        "pt": 0
      },
      {
        "id": "DA201",
        "name": "데이터 분석",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "데이터"
        ],
        "season": 2,
        "pre": [
          "DA101"
        ],
        "why": "데이터 기반 의사결정",
        "pt": 0
      },
      {
        "id": "DA301",
        "name": "데이터 시각화",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "데이터"
        ],
        "season": 1,
        "pre": [
          "DA201"
        ],
        "why": "분석 결과 전달",
        "pt": 0
      },
      {
        "id": "CS303",
        "name": "서버 프로그래밍",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 1,
        "pre": [
          "CS203"
        ],
        "why": "서버 개발 직무 연결",
        "pt": 0
      },
      {
        "id": "MG201",
        "name": "서비스 기획",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 2,
        "pre": [
          "CTS0009"
        ],
        "why": "서비스 설계",
        "pt": 0
      },
      {
        "id": "EX01",
        "name": "진로 상담",
        "cr": 0,
        "base": "비교과",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "진로 방향 점검",
        "pt": 20
      },
      {
        "id": "EX02",
        "name": "취업 역량 워크숍",
        "cr": 0,
        "base": "비교과",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "직무 준비",
        "pt": 30
      },
      {
        "id": "EX03",
        "name": "개발 스터디",
        "cr": 0,
        "base": "비교과",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "협업 및 문제 해결",
        "pt": 40
      },
      {
        "id": "EX04",
        "name": "포트폴리오 특강",
        "cr": 0,
        "base": "비교과",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "결과물 정리",
        "pt": 20
      },
      {
        "id": "OUT01",
        "name": "개인 개발 프로젝트",
        "cr": 0,
        "base": "교외활동",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "실무 경험",
        "pt": 0
      },
      {
        "id": "OUT02",
        "name": "팀 프로젝트",
        "cr": 0,
        "base": "교외활동",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "협업 경험",
        "pt": 0
      },
      {
        "id": "OUT03",
        "name": "인턴십 준비",
        "cr": 0,
        "base": "교외활동",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "취업 준비",
        "pt": 0
      },
      {
        "id": "POL01",
        "name": "마이크로디그리 탐색",
        "cr": 0,
        "base": "학사제도",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "학사제도 활용",
        "pt": 0
      },
      {
        "id": "GEN0926",
        "name": "AI와 SW 기초",
        "cr": 3,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "REQ0313",
        "name": "영어커뮤니케이션 독해/작문 III",
        "cr": 2,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "GEN0691",
        "name": "북미 사회와 문화의 이해",
        "cr": 3,
        "base": "선필교",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "GEN0923",
        "name": "사회봉사 I",
        "cr": 1,
        "base": "선필교",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "GEN0986",
        "name": "디지털마케팅의 이해와 활용 (캡스톤디자인)",
        "cr": 3,
        "base": "선필교",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "CTA0012",
        "name": "게임그래픽기초",
        "cr": 3,
        "base": "일선",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "M033013",
        "name": "SAP 구매 프로세스",
        "cr": 3,
        "base": "일선",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "GEN0924",
        "name": "한성 이마기난스",
        "cr": 3,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "REQ0423",
        "name": "영어커뮤니케이션 청취/회화 III",
        "cr": 2,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "GEN0969",
        "name": "대학생을 위한 인터뷰하기",
        "cr": 3,
        "base": "선필교",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "CTS0009",
        "name": "경영학의 이해",
        "cr": 3,
        "base": "전기",
        "tracks": [
          "경영"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "GEN0677",
        "name": "성찰을 위한 자기서사",
        "cr": 3,
        "base": "선필교",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "R010018",
        "name": "기업윤리",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "R010056",
        "name": "조직행동론",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "V020005",
        "name": "프로그래밍언어론",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지: 과목명·코드·이수구분·학점 그대로 / 학기·인정트랙·이수상태 가정",
        "pt": 0
      },
      {
        "id": "BIZ-F01",
        "name": "마케팅원론",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 2,
        "pre": [],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F02",
        "name": "회계원리",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 2,
        "pre": [],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "DEV-F01",
        "name": "운영체제",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 1,
        "pre": [
          "V020002"
        ],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F03",
        "name": "소비자행동론",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 1,
        "pre": [
          "BIZ-F01"
        ],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "DEV-F02",
        "name": "컴퓨터네트워크",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 2,
        "pre": [],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F04",
        "name": "재무관리",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 2,
        "pre": [
          "BIZ-F02"
        ],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F05",
        "name": "경영정보시스템",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 2,
        "pre": [],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F06",
        "name": "시장조사론",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 2,
        "pre": [
          "BIZ-F01"
        ],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "DEV-F03",
        "name": "모바일서비스개발",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 1,
        "pre": [
          "CS301"
        ],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "DEV-F04",
        "name": "인공지능기초",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 1,
        "pre": [
          "CS202"
        ],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F07",
        "name": "디지털비즈니스",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 1,
        "pre": [],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F08",
        "name": "전략경영",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 1,
        "pre": [],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "DEV-F05",
        "name": "소프트웨어테스트",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 2,
        "pre": [
          "CS302"
        ],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F09",
        "name": "창업과 사업계획",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 2,
        "pre": [],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F10",
        "name": "비즈니스 캡스톤",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 2,
        "pre": [
          "BIZ-F08"
        ],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "BIZ-F11",
        "name": "제품관리 실무",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "경영"
        ],
        "season": 2,
        "pre": [],
        "why": "미래 시연용 가상 과목 · 실제 개설 및 인정 확인 필요",
        "pt": 0
      },
      {
        "id": "REQ0018",
        "name": "문제해결을 위한 코딩 첫 걸음",
        "cr": 2,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2022년 1학기 · 트랙 표시 없음 · 이수 결과 확인 필요",
        "pt": 0
      },
      {
        "id": "REQ0021",
        "name": "사고와 표현(읽기와 쓰기)",
        "cr": 2,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2022년 1학기 · 트랙 표시 없음 · 이수 결과 확인 필요",
        "pt": 0
      },
      {
        "id": "REQ0312",
        "name": "영어커뮤니케이션 독해/작문 II",
        "cr": 2,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2022년 1학기 · 트랙 표시 없음 · 이수 결과 확인 필요",
        "pt": 0
      },
      {
        "id": "GEN0631",
        "name": "대학수학 I",
        "cr": 3,
        "base": "일교",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2022년 1학기 · 트랙 표시 없음 · 이수 결과 확인 필요",
        "pt": 0
      },
      {
        "id": "CTE0001",
        "name": "컴퓨터프로그래밍",
        "cr": 3,
        "base": "전기",
        "tracks": [
          "데이터"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2022년 1학기 · 현재 제2트랙 · 이수 결과 확인 필요",
        "pt": 0
      },
      {
        "id": "CTE0002",
        "name": "웹프로그래밍기초",
        "cr": 3,
        "base": "일선",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2022년 1학기 · 트랙 표시 없음 · 이수 결과 확인 필요",
        "pt": 0
      },
      {
        "id": "CCA0005",
        "name": "삶과 꿈",
        "cr": 2,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2022년 2학기 · 트랙 표시 없음 · 이수 결과 확인 필요",
        "pt": 0
      },
      {
        "id": "REQ0025",
        "name": "디자인씽킹",
        "cr": 2,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2022년 2학기 · 트랙 표시 없음 · 이수 결과 확인 필요",
        "pt": 0
      },
      {
        "id": "REQ0422",
        "name": "영어커뮤니케이션 청취/회화 II",
        "cr": 2,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2022년 2학기 · 트랙 표시 없음 · 이수 결과 확인 필요",
        "pt": 0
      },
      {
        "id": "CTE0009",
        "name": "인터넷윤리와 보안개론",
        "cr": 3,
        "base": "전기",
        "tracks": [
          "개발"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2022년 2학기 · 현재 제1트랙 · 이수 결과 확인 필요",
        "pt": 0
      },
      {
        "id": "GEN0925",
        "name": "(R)사고와 표현",
        "cr": 3,
        "base": "교필",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2023년 1학기 · 트랙 표시 없음 · 이수 결과 확인 필요 · (R) 재수강 표시",
        "pt": 0
      },
      {
        "id": "GEN0727",
        "name": "생활속의 인공지능",
        "cr": 3,
        "base": "선필교",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2023년 1학기 · 선필교(융합교양 분야) · 이수 결과 확인 필요",
        "pt": 0
      },
      {
        "id": "V020002",
        "name": "자료구조",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "데이터"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2023년 1학기 · 현재 제2트랙 · 이수 결과 확인 필요",
        "pt": 0
      },
      {
        "id": "V040005",
        "name": "웹프로그래밍",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2023년 1학기 · 현재 제1트랙 · 이수 결과 확인 필요",
        "pt": 0
      },
      {
        "id": "Y030008",
        "name": "C프로그래밍",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2023년 1학기 · 현재 제1트랙 · 이수 결과 확인 필요",
        "pt": 0
      },
      {
        "id": "V020001",
        "name": "(R)객체지향언어1",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "데이터"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2026년 1학기 · 현재 제2트랙 · 이수 결과 확인 필요 · (R) 재수강 표시",
        "pt": 0
      },
      {
        "id": "V020003",
        "name": "컴퓨터구조",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "데이터"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2026년 1학기 · 현재 제2트랙 · 이수 결과 확인 필요",
        "pt": 0
      },
      {
        "id": "V020004",
        "name": "프로그래밍랩",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "데이터"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2026년 1학기 · 현재 제2트랙 · 이수 결과 확인 필요",
        "pt": 0
      },
      {
        "id": "Y030002",
        "name": "(R)선형대수",
        "cr": 3,
        "base": "전선",
        "tracks": [
          "개발"
        ],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2026년 1학기 · 현재 제1트랙 · 이수 결과 확인 필요 · (R) 재수강 표시",
        "pt": 0
      },
      {
        "id": "Y030005",
        "name": "디지털 논리 및 회로",
        "cr": 3,
        "base": "일선",
        "tracks": [],
        "season": 0,
        "pre": [],
        "why": "제공 이미지 · 2026년 1학기 · 트랙 표시 없음 · 이수 결과 확인 필요",
        "pt": 0
      }
    ],
    "trackNames": {
      "개발": "개발 트랙",
      "데이터": "데이터 트랙",
      "경영": "경영 트랙"
    },
    "demoRules": {
      "total": 130,
      "major": 78,
      "general": 30,
      "points": 800,
      "limit": 21
    },
    "trackRules": {
      "개발": {
        "credits": 39,
        "required": [
          "Y030008",
          "V040005",
          "CS401"
        ],
        "note": "제1트랙 명칭 미확인 · 가상 개발 트랙 기준"
      },
      "데이터": {
        "credits": 39,
        "required": [
          "V020002",
          "V020001",
          "DA301"
        ],
        "note": "제2트랙 명칭 미확인 · 가상 데이터 트랙 기준"
      },
      "경영": {
        "credits": 39,
        "required": [
          "CTS0009",
          "R010018",
          "BIZ-F10"
        ],
        "note": "가상 경영 트랙 요건"
      }
    },
    "templates": [
      {
        "id": "template1",
        "name": "백엔드 개발자 성장 계획",
        "tracks": [
          "개발",
          "데이터"
        ],
        "goal": "백엔드 개발자",
        "desc": "서버·데이터베이스 중심의 예시 로드맵",
        "codes": [
          [
            "CS101",
            1
          ],
          [
            "V020001",
            2
          ],
          [
            "V020002",
            3
          ],
          [
            "CS202",
            4
          ],
          [
            "CS203",
            4
          ],
          [
            "CS303",
            5
          ],
          [
            "CS401",
            8
          ],
          [
            "OUT01",
            5
          ]
        ]
      },
      {
        "id": "template2",
        "name": "데이터 분석가 준비 계획",
        "tracks": [
          "데이터",
          "개발"
        ],
        "goal": "데이터 분석가",
        "desc": "통계와 데이터 분석 프로젝트 중심",
        "codes": [
          [
            "CS101",
            1
          ],
          [
            "DA101",
            1
          ],
          [
            "DA201",
            2
          ],
          [
            "V020002",
            3
          ],
          [
            "DA301",
            3
          ],
          [
            "CS202",
            4
          ],
          [
            "OUT02",
            5
          ]
        ]
      },
      {
        "id": "template3",
        "name": "IT 서비스 기획 융합 계획",
        "tracks": [
          "개발",
          "경영"
        ],
        "goal": "서비스 기획자",
        "desc": "개발·서비스 기획을 융합한 예시",
        "codes": [
          [
            "CS101",
            1
          ],
          [
            "CTS0009",
            1
          ],
          [
            "MG201",
            2
          ],
          [
            "V020001",
            2
          ],
          [
            "EX03",
            3
          ],
          [
            "OUT02",
            5
          ]
        ]
      },
      {
        "id": "template4",
        "name": "데이터 기반 비즈니스 기획 계획",
        "tracks": [
          "데이터",
          "경영"
        ],
        "goal": "데이터 기반 서비스 기획자",
        "desc": "통계·분석과 서비스 기획을 연결하는 예시",
        "codes": [
          [
            "DA101",
            1
          ],
          [
            "CTS0009",
            1
          ],
          [
            "DA201",
            2
          ],
          [
            "MG201",
            2
          ],
          [
            "DA301",
            3
          ],
          [
            "EX02",
            4
          ],
          [
            "OUT02",
            5
          ]
        ]
      },
      {
        "id": "template-computing-business",
        "name": "개발·경영 융합 성장 계획 (기존 예시)",
        "tracks": [
          "개발",
          "경영"
        ],
        "goal": "IT 서비스 기획·개발",
        "desc": "제공 과목 목록 및 가상 미래 학기 기반 시연",
        "codes": [
          [
            "GEN0926",
            1
          ],
          [
            "REQ0313",
            1
          ],
          [
            "GEN0691",
            1
          ],
          [
            "GEN0923",
            1
          ],
          [
            "GEN0986",
            1
          ],
          [
            "CTA0012",
            1
          ],
          [
            "M033013",
            1
          ],
          [
            "GEN0924",
            2
          ],
          [
            "GEN0925",
            2
          ],
          [
            "REQ0423",
            2
          ],
          [
            "GEN0969",
            2
          ],
          [
            "CTE0002",
            2
          ],
          [
            "CTS0009",
            2
          ],
          [
            "GEN0677",
            3
          ],
          [
            "R010018",
            3
          ],
          [
            "R010056",
            3
          ],
          [
            "V020001",
            3
          ],
          [
            "V020002",
            3
          ],
          [
            "V020004",
            3
          ],
          [
            "V020005",
            3
          ],
          [
            "CS202",
            4
          ],
          [
            "CS203",
            4
          ],
          [
            "MG201",
            4
          ],
          [
            "BIZ-F01",
            4
          ],
          [
            "BIZ-F02",
            4
          ],
          [
            "EX01",
            4
          ],
          [
            "CS301",
            5
          ],
          [
            "CS303",
            5
          ],
          [
            "DEV-F01",
            5
          ],
          [
            "BIZ-F03",
            5
          ],
          [
            "G104",
            5
          ],
          [
            "EX03",
            5
          ],
          [
            "CS302",
            6
          ],
          [
            "DEV-F02",
            6
          ],
          [
            "BIZ-F04",
            6
          ],
          [
            "BIZ-F05",
            6
          ],
          [
            "BIZ-F06",
            6
          ],
          [
            "EX02",
            6
          ],
          [
            "DEV-F03",
            7
          ],
          [
            "DEV-F04",
            7
          ],
          [
            "BIZ-F07",
            7
          ],
          [
            "BIZ-F08",
            7
          ],
          [
            "G101",
            7
          ],
          [
            "EX04",
            7
          ],
          [
            "CS401",
            8
          ],
          [
            "DEV-F05",
            8
          ],
          [
            "BIZ-F09",
            8
          ],
          [
            "BIZ-F10",
            8
          ],
          [
            "BIZ-F11",
            8
          ],
          [
            "OUT03",
            8
          ]
        ]
      }
    ],
    "initial": {
      "profile": {
        "name": "2022학번 이력 공백 시연 학생",
        "entry": 2022,
        "current": 10,
        "studyTerm": 5,
        "track1": "개발",
        "track2": "데이터",
        "goal": "IT 개발 직무 탐색 (가정)"
      },
      "timelineBase": 2022,
      "setupDone": true,
      "isSample": true,
      "unverifiedGap": [
        4,
        5,
        6,
        7,
        8
      ],
      "sourceTranscript": true,
      "history": [],
      "plans": [
        {
          "id": "main",
          "name": "이력 공백 · 이수결과 확인 시연",
          "tracks": [
            "개발",
            "데이터"
          ],
          "entries": [
            {
              "id": "1",
              "code": "REQ0018",
              "term": 1
            },
            {
              "id": "2",
              "code": "REQ0021",
              "term": 1
            },
            {
              "id": "3",
              "code": "REQ0312",
              "term": 1
            },
            {
              "id": "4",
              "code": "GEN0631",
              "term": 1
            },
            {
              "id": "5",
              "code": "CTE0001",
              "term": 1
            },
            {
              "id": "6",
              "code": "CTE0002",
              "term": 1
            },
            {
              "id": "7",
              "code": "CCA0005",
              "term": 2
            },
            {
              "id": "8",
              "code": "REQ0025",
              "term": 2
            },
            {
              "id": "9",
              "code": "REQ0422",
              "term": 2
            },
            {
              "id": "10",
              "code": "CTE0009",
              "term": 2
            },
            {
              "id": "11",
              "code": "GEN0925",
              "term": 3
            },
            {
              "id": "12",
              "code": "GEN0727",
              "term": 3
            },
            {
              "id": "13",
              "code": "V020002",
              "term": 3
            },
            {
              "id": "14",
              "code": "V040005",
              "term": 3
            },
            {
              "id": "15",
              "code": "Y030008",
              "term": 3
            },
            {
              "id": "16",
              "code": "V020001",
              "term": 9
            },
            {
              "id": "17",
              "code": "V020003",
              "term": 9
            },
            {
              "id": "18",
              "code": "V020004",
              "term": 9
            },
            {
              "id": "19",
              "code": "Y030002",
              "term": 9
            },
            {
              "id": "20",
              "code": "Y030005",
              "term": 9
            },
            {
              "id": "21",
              "code": "CS202",
              "term": 10
            },
            {
              "id": "22",
              "code": "CS203",
              "term": 10
            },
            {
              "id": "23",
              "code": "EX01",
              "term": 10
            },
            {
              "id": "24",
              "code": "CS301",
              "term": 11
            },
            {
              "id": "25",
              "code": "CS303",
              "term": 11
            },
            {
              "id": "26",
              "code": "DA101",
              "term": 11
            },
            {
              "id": "27",
              "code": "EX03",
              "term": 11
            },
            {
              "id": "28",
              "code": "CS302",
              "term": 12
            },
            {
              "id": "29",
              "code": "DEV-F02",
              "term": 12
            },
            {
              "id": "30",
              "code": "DA201",
              "term": 12
            },
            {
              "id": "31",
              "code": "EX02",
              "term": 12
            },
            {
              "id": "32",
              "code": "DA301",
              "term": 13
            },
            {
              "id": "33",
              "code": "DEV-F03",
              "term": 13
            },
            {
              "id": "34",
              "code": "G104",
              "term": 13
            },
            {
              "id": "35",
              "code": "CS401",
              "term": 14
            }
          ],
          "leave": [],
          "post": "시연용 미래 목표",
          "public": false,
          "versions": []
        }
      ],
      "active": "main",
      "representative": "main",
      "event": null,
      "eventLog": [],
      "portfolio": {
        "role": "",
        "url": "",
        "note": ""
      },
      "imports": []
    },
    "sourceThrough": 9,
    "reviewPairs": [["REQ0021", "GEN0925"]],
    "label": "학적 공백 · 재수강",
    "sourceNote": "이미지 20과목·신청 54학점: 성적·취득 미확정, 5개 학기 자료 공백은 휴학 확정 아님. 트랙명 가정."
  }
};
