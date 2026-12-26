# scalping-trainer — Claude 작업 안내 (어느 계정·세션이든 여기부터)

공통 규칙은 `C:\Users\rebir\.claude\CLAUDE.md` (안 보이면 읽기). 이 파일은 이 저장소에만 해당하는 것.

## 시작 순서
1. `docs/STATUS.md` — 앱 현황 · **진행 중** · 다음 할 일
2. `docs/CHANGELOG.md` 맨 위 — 최근에 무엇이 왜 바뀌었는지. **작업을 마치면 여기에 새 버전을 적는다** (2026-12-22 사용자: 다른 계정에서 참고하게)
3. `git log --oneline -15` · `git status` (커밋 안 된 것 확인)
4. 진행 중 계획서 `docs/plans/<버전>_plan.md` 맨 끝 **Claude 메모** (동의·바꿈·안 함)
5. `AGENTS.md` (Neon 규칙) · `docs/review/README.md` (리뷰 보고서 양식)

## 무엇
- 정적 PWA 주식 매매 연습 앱. GitHub `Ahnbk/scalping-trainer` (master, 공개) → GitHub Pages. 비공개 앱 페이지(아티팩트) slug `c855cdd7-8f92-43c6-b6d3-5b43ce77d28a` — `publish_files` patch 모드로 바뀐 파일만 올림.
- 메뉴(v32): 오늘 · 배우기 · 훈련 · 즐겨찾기 · 기록 5칸, 위 탭과 묶음표는 `js/hub/`, 책 차례는 `js/book/`. 과정은 "과정별" 탭 안.
- 과정(탭): 공통 · 스캘핑 · 추세 · HTS · 퇴근 후 · 리노(v33부터 참고 과정, 전체 커리큘럼에 넣지 않음). 전역 이름공간 `MT`, 과정 `MT.courses.<id>`.

## 지킬 것
- **입장 코드(`js/gate.js`의 값)와 키 파일은 열지도 적지도 않는다.** 아티팩트에 올릴 때도 gate.js는 건드리지 않는다.
- 실제 주문 없음 · 실제 HTS와 같게(화면에 없는 가짜 표시 금지) · 화면 문구에 사람 이름 금지(탭 이름 "리노"만 예외) · 종목 이름은 지어낸 것(실존 종목은 레슨 [과거 사례] 카드와 "실전 사례 따라 하기"(`js/replay/`), "그날의 결정"(`js/decide/`)에만).
- 포크 `C:\DATA\cording\AGscalping-trainer`는 읽기만.
- `docs/review/work/`는 커밋하지 않는 작업 자료(요청서·로그·원문 정리). 원문 대본·캡처는 커밋하지 않는다.

## 명령
- 시험: `node tests/run.js` → 마지막 줄 `OK n passed` (약 2분)
- 빠른 시험: `node tools/test_fast.js` (같은 시험을 나눠 동시에, 약 15초)
- 버전 도장: `PYTHONIOENCODING=utf-8 python tools/stamp_versions.py` (새 script 줄은 `?v=0`으로 넣고 도장)
- 정적 검사: `node C:/DATA/cording/.tools/eslint/node_modules/eslint/bin/eslint.js -c C:/DATA/cording/.tools/eslint/bugs.config.mjs --no-config-lookup js sw.js`
- 화면 확인: preview 서버 `scalping-trainer`(포트 8772). 입장 화면을 피하려고 index.html에서 gate.js 줄을 뺀 복사본 `docs/review/work/view.html`(`<base href="/">`)을 열어 본다 — index.html 바뀌면 다시 만든다.
- 리노 실제 차트 표본 다시 만들기: `node tools/build_real_bars.js` (badak-bot 캐시 읽기만, 새 API 호출 없음)
- 배우기 카드 화면 그림: 카드에 `fig`(장면 `js/lessonfig/fig-scenes.js` · HTS·모니터는 `fig-scenes-hts.js`, 번호 = 가이드 줄 번호). 카드 글 줄을 바꾸면 marks 줄 번호도 같이 (시험이 범위 확인).
- 용어 설명 자료: `js/terms/terms-data.js` 직접 고침 (시험이 레슨·예시 봉·영상 주소 확인). 사례 21선·사례 연구 참고 차트 정의는 `tools/case_defs_ref.js`.
- 레슨 [과거 사례] 실제 차트 다시 만들기: `node tools/build_case_charts.js` → 버전 도장 (사례·검사 `tools/case_defs.js`, 시세 캐시 `tools/cache/case/` 커밋 안 함 → 없으면 `--fetch`, 종목당 네이버 1회)
- 그날의 결정 자료 검사: `node tools/decide_check.js` · 차트 다시 만들기: `node tools/build_decide_charts.js` → 버전 도장 (시세 캐시 `tools/cache/case/`). 2026-09-14 이후가 든 차트는 `--fetch`로 정규장 값을 먼저 받는다.

## Neon(안티그래비티) 도구 — 터미널 탭에서 `& .\tools\X.cmd`
| 파일 | 하는 일 | 요청서 / 결과 |
| --- | --- | --- |
| tools/plan.cmd | 계획서 | docs/review/work/plan-request.md → docs/plans/*_plan.md, *_code_proposal.md |
| tools/review.cmd · code-review.cmd · content-review.cmd | 검수·코드 리뷰 | docs/review/work/ → docs/review/inbox/날짜-주제.md |
| tools/ask.cmd 이름 | 요청서 하나 실행 | docs/review/work/이름-request.md → 로그 agy-이름.log |
| tools/leeno-draft.cmd · leeno-psych.cmd · psych-draft.cmd | 내용 초안(새 파일) | docs/review/work/*-request.md |
모든 .cmd는 `tools/neon.ps1`을 거친다: Gemini 몫이 10% 아래면 실행 안 함·종료 코드 3·로그 `NO_QUOTA` = 협업을 멈추고 그때 선택된 Claude 모델이 전부 직접 (2026-12-22 사용자, Sonnet으로 바꾸지 않음). 로그 맨 위 `USAGE`·`MODEL`·끝 `EXIT` 줄로 결과를 본다.
