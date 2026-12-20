# 앱 현황 (2026-12-21, v20)

> 이어서 일하는 계정·세션은 이 파일의 **진행 중 / 다음 할 일**부터 봅니다. 큰 단계마다 이 칸을 고치고 커밋합니다.

## 최근 끝낸 것 (2026-12-21) — v20 레슨 [과거 사례] 실제 차트
- 리노 [과거 사례] 7장(26개 사례)·추세 T8·T13(3개)에 실제 일봉/주봉 + 짚을 곳 번호 + 일봉 한계 안내. 가이드 읽기에서 줄에 맞춰 종목이 바뀜.
- 자료 `js/case/case-charts.js`(자동 생성, 175KB, 카드를 열 때만 불러옴) · 뷰어 `js/case/case-view.js`.
- 다시 만들기: `node tools/build_case_charts.js` (사례 목록 `tools/case_defs.js`, 시세 캐시 `tools/cache/case/`는 커밋 안 함 — 없으면 `--fetch`로 네이버에서 종목당 1회). 사례마다 레슨 문장을 시세로 검사, 어긋나면 파일을 만들지 않음.
- 날짜는 원 자료에 없어 뉴스·시세로 고른 추정(화면에 표시). 계획서 `docs/plans/v20_case_charts_plan.md`, 리뷰 `docs/review/done/2026-12-21-v20-review.md`.

## 최근 끝낸 것 (2026-12-20) — v19 리노를 커리큘럼·하루에 (푸시·앱 페이지 반영)
- 전체 커리큘럼 11단계 58미션: 9단계 리노 ①(지수·스마트머니·ABCD) · 10단계 리노 ②(호가·관성·종가·시가·분할) · 11단계 졸업에 리노 하루 1·3단계. 리노 레슨은 `store: 'l-lessons'`, 주소 `#l/...`.
- 리노 하루 `#l/train/day` (`js/leeno/day-l-run.js`·`day-l-view.js`): 08:30 지수 → 08:45 종목 → 장중 판(이름 숨김) → 14:50 종가 전 + 다음 날 아침 → 복기. 점수 지수20·종목20·장중40·종가20, 기록 `l-day-run`.
- 화면: 가이드 ①번 지점 우선 스크롤, 태블릿 가로 가이드 칸 sticky, 좁은 화면 일봉 차트 좁고 높게. 계획서 `docs/plans/v19_leeno_integrate_plan.md`, 리뷰 `docs/review/done/2026-12-20-v19-review.md`.

## 최근 끝낸 것 (2026-12-20) — v18 "리노" 탭 (v18.7, 푸시·앱 페이지 반영)
- 근거 자료: 사용자가 정리한 교육자료 docx → `docs/review/work/leeno/source.md` (커밋 안 함). 영상 대본은 모으지 않음.
- 계획서: `docs/plans/v18_leeno_plan.md`, `docs/plans/v18_5_realbars_plan.md` (끝에 Claude 메모). 리뷰: `docs/review/done/2026-12-20-v18-review.md` (7건 모두 수정).
- `js/leeno/`: 레슨 12·퀴즈 48(Neon 초안), 과정 화면 `course-l.js`, 멈춘 화면 `drills-a/b.js`(실제 과거 시세 차트), 계산 연습 `calc.js`, 움직이는 훈련 `scen-book.js`·`scen-open.js`(6종 19판), 심리 해설 `psych-l.js`, 실제 차트 규칙 `real-rules.js` + 표본 `real-bars.js`(`node tools/build_real_bars.js`로 다시 만듦).
- 엔진: `seg.bursts`(큰 체결 한 건), `def.maOverlay`(단기 이평), `spec.startWon`(일부 비중으로 시작), 들고 시작해도 진입 채점(`startPosition && !checks.entry`).

## 다음 할 일 (후보)
- 리노 탭을 기기(폰·태블릿)에서 직접 한 번 풀어 보기 — 시험·브라우저 확인은 했음.
- 분봉 실제 시세로 움직이는 훈련 차트 만들기 (키움 ka10080, 50~100종목 · 100~300회 호출 추정) — 계획서 v18_5 5장 후보.
- 다른 과정의 장면 문제(`js/scene/drills.js`)도 실제 시세 표본으로 (같은 도구에 규칙만 추가).

## 지금 들어 있는 것
- 과정 4개 + 마스터 커리큘럼: 공통 · 스캘핑 · 추세(대형주) · HTS. 레슨 카드 → 확인 문제 → 훈련(가이드 → 실전 연습) 순서.
- 매매 훈련 13종: 실제 HTS처럼 생긴 가상 호가창·체결·[0778] 프로그램 표. 화면에 없는 표시는 넣지 않고, 읽는 법은 ⓘ 설명과 가이드에 둔다.
- 🎮 게임 모드 = 📅 하루 실전 (`#train/day`, 파일 `js/day/*`, 계획 `docs/day_flow_plan.md`)
  - 전날 장세 → 종목 선정(DB) → 장 전 확인 → 골든타임(기법 이름 없는 신호) → 종가 베팅 → 복기
  - 1단계 가이드 · 2단계 힌트 · 3단계 실전 (자물쇠 없음, 80점 넘으면 다음 단계 추천)
  - 실력표 · 기법별 정답률 · 상황 도감 45개 · 안 본 상황 먼저 · 🎯 집중 연습(한 기법 5판) · 복기 해설/다시 풀기
- 기록 탭: 훈련별 점수, 문제 복습, 하루 실전 실력표.

## 내보내는 순서 (바꿀 때마다)
1. `python tools/stamp_versions.py`
2. `node tests/run.js` → `OK … 0 failed`
3. 검사: `.tools/eslint` (bugs.config.mjs) 0건
4. 화면 6가지 크기(344 포함) 옆 넘침 없음
5. 커밋 → `git tag vX` → push (GitHub Pages 자동 반영)
6. 비공개 앱 페이지(아티팩트)에 바뀐 파일 올리기

## 다음에 하면 좋은 것 (2026-12-20 갱신, v12.4 기준)
v12에서 끝냄 (계획서 `docs/plans/v12_plan.md`, 검수 `docs/review/done/2026-12-20-v12-review.md`): 마스터 커리큘럼(`#curriculum`), 장면 훈련 개편(틀렸을 때만 번호·볼 곳, 3단계 글자, 2열 카드), 차트 '전일가격' 기준선(키움 종합차트 기준선과 같은 것). '내 평단' 선은 키움 차트 도움말에서 확인되지 않아 넣지 않았습니다.

포크 `C:\DATA\cording\AGscalping-trainer`(v1.6.5)에만 있고 본 앱에 아직 없는 것:
4. ~~BK 과정 삭제~~ → v12.5에서 뺌 (`docs/plans/bk_remove_plan.md`, 기기의 BK 기록 b-* 는 지우지 않음).
**포크 이식은 v12.7로 끝났습니다** (Neon 대조 + Claude 확인, `docs/plans/v13_plan.md`).
5. ~~**Pretendard 글꼴**~~ — 하지 않음 (2026-12-20 사용자 결정: "폰트는 하지 말자"). 기기 기본 글꼴 그대로.
6. **실제 화면 확인**: v11.1~v12.4는 시험만 통과, 브라우저 확인은 입장 코드 화면에서 막혀 못 함. 하루 실전 1·2·3단계를 기기에서 한 번씩.

v15 (2026-12-20): 하루 실전 얇은 장세(롤러코스터·급락·고갈장)에 상황 19종 추가 → 도감 98개 (`js/sim/scen-day-extra3.js`, 계획 `docs/plans/v15_day_scenarios_plan.md`, 리뷰 `docs/review/done/2026-12-20-v15-review.md`). 지정 없는 후보(['breakout'] 등)는 다른 장세 전용 상황을 뽑지 않음(`D.baseVars`).
v16 (2026-12-20): 공통 과정 2단계에 큰 이벤트 강의 C15(달력: FOMC·CPI·PCE·고용·빅테크 실적·잭슨홀·금통위·수출입·만기·정기변경·중국 지표·서머타임)·C16(며칠 안·오늘 밤·발표 직전·속보·만기 동시호가·다음 날 대응) + 퀴즈 10 + 장면 훈련 c-event 8종(이벤트·달·한국 시각 한 묶음, 숫자 매번 바뀜). 커리큘럼 37미션. `js/common/events-c.js`, 리뷰 `docs/review/done/2026-12-20-v16-review.md`.
유튜브 대조(`docs/review/done/2026-12-20-youtube-content.md`): Neon이 자막을 못 열어 보류. 자막을 받으면 특별강의 #03(NXT 스톱지정가)·#14·#04·#15부터 대조.

검수는 `tools/review.cmd`(안티그래비티 Neon 중간)로 시키고, 보고서(`docs/review/inbox/`)의 항목만 확인·수정 (`docs/review/README.md`).
