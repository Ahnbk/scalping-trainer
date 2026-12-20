# 앱 현황 (2026-12-20, v18.5)

> 이어서 일하는 계정·세션은 이 파일의 **진행 중 / 다음 할 일**부터 봅니다. 큰 단계마다 이 칸을 고치고 커밋합니다.

## 진행 중 (2026-12-20) — v18 "리노" 탭
- 근거 자료: 사용자가 정리한 교육자료 docx → `docs/review/work/leeno/source.md` (커밋 안 함). 영상 대본은 모으지 않음.
- 계획서: `docs/plans/v18_leeno_plan.md` (레슨 12 · 퀴즈 48 · 멈춘 화면 6 · 움직이는 훈련 6) + `docs/plans/v18_5_realbars_plan.md` (차트를 실제 시세로). 둘 다 끝에 Claude 메모.
- 끝낸 것 (커밋 `c72cc11` v18.3, `8ce5cc0` v18.5 — 아직 **푸시 안 함**):
  - `js/leeno/`: 레슨·퀴즈(Neon 초안), 과정 화면 `course-l.js`, 멈춘 화면 `drills-a/b.js`, 계산 연습 `calc.js`, 움직이는 훈련 `scen-book.js`·`scen-open.js` (19판), 실제 차트 `real-rules.js`(정답 모양 규칙 한 곳) + `real-bars.js`(도구가 만듦).
  - 엔진: 큰 체결 한 건 `seg.bursts`, 차트 단기 이평 `def.maOverlay`, 일부 비중으로 시작 `spec.startWon`, 들고 시작해도 진입 채점(`startPosition && !checks.entry`).
  - 실제 차트: badak-bot 캐시(981종목 일봉 · 코스피 종가)에서 24종류 × 8표본. 종목코드·날짜 없음, 원본과 오차 0.17% 이내, 쓰일 수 있는 기준가 전부에서 정답 모양 유지(시험).
- 남은 것 (순서대로):
  1. 움직이는 훈련 6종 심리 해설 `js/leeno/psych-l.js` — Neon 초안 요청 중 (`tools/leeno-psych.cmd`, 요청서 `docs/review/work/leeno-psych-request.md`). 받으면 확인 → index.html·tests FILES에 추가 → psych 시험을 리노에도.
  2. Neon 최종 리뷰 한 번 (v17 + v18 전체, `before-v18..HEAD`) → 확인·수정.
  3. 도장 → 시험 → ESLint → 6가지 크기 → 커밋·태그 v18.x → **푸시** → 앱 페이지(아티팩트) 바뀐 파일 올리기 (gate.js 제외).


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
