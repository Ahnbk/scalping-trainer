# BK 과정 삭제 계획 (v12.5, 2026-12-20)

사용자 지시: "BK 과정 삭제도 진행해" (포크 AGscalping-trainer도 삭제함).

- **목표**: ⚓ BK 매매(바닥권 재무·수급 스윙) 과정을 화면·코드·시험에서 뺍니다. 나머지 4개 과정(공통·스캘핑·대형주 추세·HTS)과 마스터 커리큘럼은 그대로입니다.
- **판정·채점 관여**: 없음. BK 화면만 빠지고 다른 과정 점수 계산은 건드리지 않습니다.
- **지우는 파일**: `js/bk/` 9개(`bk-course·bk-data·bk-quiz·bk-drills·bk-world·bk-regime·bk-sector·bk-index·bk-formats`), `tests/bk-test.js`.
- **고치는 곳**: `index.html`(BK 스크립트 9줄·과정 막대 BK 단추), `js/app.js`(BK 주소 분기·제목, 예전 `#b/…` 주소는 홈으로), `css/trend.css`(BK 전용 7줄), 시험(`run.js`·`formats-test`·`lesson-resume-test`·`quiz-merge-test`·`v12-test`), 커리큘럼 문구의 BK 안내.
- **남기는 것**: 같은 이름이지만 BK와 무관한 호가창 CSS(`.bk-head` 등, book의 약자), `js/jongga/*`(스캘핑 종가 과정), 공용 `MT.ulHtml`(core.js).
- **사용자 기록**: 기기에 저장된 BK 기록(`scalping-trainer:b-*`)은 **지우지 않습니다** (사용자 자료 보존. 화면에서만 안 쓰임, 몇 KB).
- **외부 호출·저장 양**: 변화 없음 (파일 9개 줄어 첫 화면 읽기량 감소).
- **되돌리기**: 태그 `before-bk-remove`.
- **시험**: 남은 시험 전부 통과 + BK 파일·단추·스크립트가 없고 `#b/` 주소가 홈으로 가는지 확인하는 시험.
