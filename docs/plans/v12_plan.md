# v12 작업계획서: 마스터 커리큘럼 · 장면 훈련 개편 · 차트 점선

기준: `scalping-trainer` v11.5 (`docs/STATUS.md` "다음에 하면 좋은 것" 1~3번 이식, 포크 `AGscalping-trainer` 참고).
제외: 4번(BK 과정 삭제)·5번(Pretendard 웹폰트 CDN)은 하지 않으며, 본 앱의 BK 과정과 v11.5 수정분(`js/sim/view.js`의 `curG`, `js/day/*`, `js/sim/sound.js`, `js/common/taboo.js`의 `two()`)을 유지합니다.

---

## 1. 목표
1. **마스터 커리큘럼 모드**: 4개 과정(HTS 세팅·공통·스캘핑·대형주 추세)의 9단계 36미션을 한 흐름(`#curriculum`)으로 묶고, 진행 중 상단 리본(`#cur-ribbon`)과 완료 화면 '다음 미션' 카드(`nextCard`)를 제공합니다. (BK 과정은 독립 유지)
2. **퀴즈·장면 훈련 화면 개편**: 가이드 모드에서 처음부터 정답을 짚는 손가락 애니메이션과 사전 표시를 없애고 **틀렸을 때만** ①②③ 번호·스포트라이트·볼 곳 해설을 보여 줍니다. 모바일·태블릿(768px+)·PC(1280px+) 3단계 글자 크기와 2열 카드형 보기를 적용합니다.
3. **차트의 '내 평단'·'기준가' 점선**: 시뮬레이터 가격 흐름 차트(`P.chart`)에 보유 중 '내 평단' 점선과 기준선 부재 시 '기준가' 점선을 표시합니다. (실제 HTS 일치 여부 확인 후 조건부 반영)

## 2. 판정·채점에 관여하는가
- **기존 채점 공식 변경 없음**: `js/sim/score.js`, `js/scene/view.js`(실전 `pct - slow`), `MT.padScore`, `H.score`, `D.total`의 점수 계산은 건드리지 않습니다.
- **읽기 전용 집계**: `js/curriculum.js`의 `evalItem()`은 기존 저장소 기록(`lessons`, `hts`, `htsTour`, `pad`, `c-scene`, `t-scene`, `h-scene`, `results`, `day-run`)을 읽기만 하여 통과 여부(레슨 완료, 훈련·장면 80점 이상, 하루 실전 1단계 완주·2단계 70점·3단계 75점 이상)를 계산합니다.
- **가이드 흐름만 변경**: `js/scene/view.js`는 가이드 모드(점수 미저장)에서만 오답 시 근거를 늦춰 보여 줍니다. 실전 모드 채점은 동일합니다.
- **차트 점선**: canvas 시각 표시만 추가하며 판정·채점과 무관합니다.

## 3. 파일 자리 (모든 파일 700줄 이하)
- **새 파일 (3개)**
  - `js/curriculum.js` (약 375줄): 9단계 36미션 정의, 진도 집계, 리본·완료 카드·커리큘럼 화면.
  - `css/curriculum.css` (약 115줄): 커리큘럼 홈·리본·완료 카드 스타일(다크 모드·터치 40px+ 보정 포함).
  - `tests/v12-test.js` (약 80줄): v12 회귀 시험.
- **기존 파일 연결 (최소 수정)**
  - `index.html` (151→154줄): `css/curriculum.css`, 주 메뉴 `#curriculum` 1줄, `js/curriculum.js` 1줄 추가. BK 링크·스크립트 유지, 웹폰트 CDN 미추가.
  - `js/app.js` (285→약 291줄): 홈 커리큘럼 버튼, `route()` 리본 렌더·`#curriculum` 분기, `courseUI()`의 `curriculum` 고정 주소 처리, 기록 전체 삭제 키 추가. BK 분기 유지.
  - `js/hts/hts-view.js` (154→156줄): `finish()` 2곳에 `nextCard()` 2줄.
  - `js/pad/view.js` (273→275줄): `finish()` 2곳에 `nextCard()` 2줄.
  - `js/lessons.js` (105→106줄): `check() → answer()`에 `nextCard()` 1줄.
  - `js/scene/view.js` (110→약 106줄): 가이드 지연 표시, `ghostHand` 제거, `finish()`에 `nextCard()` 1줄.
  - `css/scene.css` (93→약 155줄): 3단계 반응형 글자·2열 카드 보기·다크 모드 보강.
  - `js/sim/panels.js` (194→196줄): `P.chart` 점선 2줄 (확인 후 반영).
  - `tests/run.js` (223→224줄): `FILES`에 `'js/curriculum.js'` 추가, `v12-test.js` 호출 1줄.
- **수정하지 않는 파일**: `js/core.js`(`MT.store.set`에 `MT.curriculum.renderRibbon()` 훅이 이미 있음, `js/core.js:84-86`), `js/sim/view.js`(`nextCard()` 훅과 v11.5 `curG` 수정이 이미 있음), `js/day/*`, `js/sim/sound.js`, `js/common/taboo.js`, `js/bk/*`.

## 4. 외부 호출
- **없음.** (포크의 jsDelivr Pretendard 웹폰트 링크는 가져오지 않습니다.)

## 5. 저장 양·보관 (`scalping-trainer:` 접두어)
- `MT.store` (`js/core.js:68-89`)가 `scalping-trainer:` 접두어를 자동 부여합니다.
- **추가 키 (2개, 합계 100B 미만)**
  - `scalping-trainer:curActive` (`boolean`, 약 5B): 커리큘럼 모드 활성 여부.
  - `scalping-trainer:curLastKey` (`string`, 약 20B): 마지막 시작 미션 키(예: `"sim:pair"`).
- **지우는 규칙**
  - 커리큘럼 홈 `[↺ 처음부터 다시]` (5초 2회 확인): 커리큘럼 대상 13개 키(`lessons`, `lessonAt`, `results`, `c-scene`, `t-scene`, `h-scene`, `pad`, `hts`, `htsTour`, `htsTourDone`, `day-run`, `curLastKey`, `curActive`)만 삭제. **BK 키(`b-*`)는 지우지 않습니다.**
  - 기록 탭 `[기록 모두 지우기]`(`js/app.js:235`): 기존 6개 키에 `curLastKey`, `curActive`를 함께 삭제해 리본 잔류를 막습니다.

## 6. 화면 (6가지 크기 · 터치 40px+ · 글자 11px+)
- 점검 크기: `1366×768`, `1280×620`, `800×1280`, `690×800`, `344×880`, `844×390` 모두 옆 넘침 0.
- **포크 CSS 보정 사항**:
  - `css/curriculum.css`의 40px 미만 버튼 4종(`.cur-reset` 34px, `.cur-it-acts .btn.small` 36px, `.cur-rb-r .btn.small` 32px, `.cur-rb-x` 30×30px)을 모두 `min-height: 40px`(닫기 버튼 `40×40px`) 이상으로 올립니다.
  - `344×880`에서 하단 `.nav`가 5개 탭(칸당 약 68.8px)을 담으므로 글자 12~13px·줄바꿈 방지를 확인하고, `.cur-next .btn.big`은 좁은 화면에서 `white-space: normal`로 넘침을 막습니다.
  - `css/scene.css`는 768px 미만 1열·768px 이상 2열(`minmax(0, 1fr)`), 버튼 `min-height: 48px` 이상, 글자 13px 이상 유지. 다크 모드(`html[data-theme="dark"]`) 대비 보강을 추가합니다.

## 7. 단계 및 완료 기준
1. **1단계 — 마스터 커리큘럼 이식·연결**: `#curriculum` 9단계 36미션 렌더, 상단 리본 자동 갱신, 레슨/HTS/패드/시뮬 완료 시 `nextCard()` 노출, BK 과정(`#b/home`) 유지 및 BK 화면에서도 `#curriculum` 이동 정상 동작.
2. **2단계 — 장면 훈련 화면 개편**: 가이드 첫 화면 사전 표시·손가락 제거, 오답 시 ①②③·스포트라이트·볼 곳 표시, 완료 시 `nextCard()` 노출, 3단계 글자 크기·2열 보기·다크 모드 확인.
3. **3단계 — 차트 점선 (사전 확인 후)**: 실제 HTS 일치 여부 확정 후 `js/sim/panels.js` 반영, 보유 시 평단선·기준선 부재 시 기준선 표시 확인.
4. **4단계 — 시험·검사·화면 검증**: `tests/v12-test.js` 추가 → `python tools/stamp_versions.py` → `node tests/run.js` 0 failed → `.tools/eslint` (`bugs.config.mjs`) 0건 → 6가지 크기 옆 넘침 0건.

## 8. 시험 (`tests/v12-test.js`)
- 커리큘럼 9단계 36미션의 모든 `id`가 본 앱 데이터(`MT.lessons`, `MT.scenarios`, `MT.courses.c/t/h.scenes`)에 실제 존재하는지 검증.
- `evalItem()`·`summary()` 진도율/통과 기준(80점·하루 실전 1/2/3단계) 및 `reset()` 시 `b-lessons`·`b-scene` 미삭제 검증.
- `js/scene/view.js` 소스 가드(`ghostHand` 제거, 오답 분기 내 `showMarks`, `finish()` 내 `nextCard`).
- `css/curriculum.css` 터치 크기 가드(40px 미만 버튼 높이 부재).
- 3단계 반영 시 모의 canvas로 `P.chart`의 평단선·기준선 호출 검증 및 기존 `fact-test.js` `realLike` 통과 확인.

## 9. 위험·확인 필요
- **[확인 필요 · 실제 HTS 일치 여부] 3번 차트 점선**:
  - `'내 평단'` 점선: 키움 영웅문4 종합차트 등에서 '매입평균가 표시' 기능으로 실제 제공됩니다(`확인: 추정` — 실제 HTS 기본 표시 여부·명칭 확인 필요).
  - `'기준가'` 점선: 포크(`AGscalping-trainer/js/sim/panels.js:172`)는 기존 선이 없을 때 차트 첫 틱 가격(`hs[0].p`)에 `'기준가'`라고 긋습니다. 실제 HTS의 '기준가'는 전일 종가(`s.prev`)이므로 용어 충돌 위험이 있습니다. 반영 전 (a) `'내 평단'`만 도입 (b) `'기준가'`를 `s.prev`로 변경 (c) 라벨을 `'시작가'`로 변경 중 선택이 필요합니다.
- **본 앱과 포크 충돌 방지**: `js/sim/view.js`(v11.5 `curG` + `nextCard()` 기적용), `js/core.js`(`renderRibbon()` 기적용), `js/day/*`, `js/sim/sound.js`, `js/common/taboo.js`는 포크 파일로 덮어쓰지 않습니다.
- **BK 과정 공존**: 커리큘럼은 4개 과정(HTS·공통·스캘핑·대형주 추세) 기준이며 BK 과정은 독립 유지합니다. `courseUI()`에서 `curriculum` 메뉴만 `#curriculum`으로 고정해 `#b/curriculum` 깨진 주소를 방지합니다.
- **정적 검사·다크 모드**: 포크 `js/scene/view.js:16`의 미사용 변수 `ended`는 제거하고, `css/scene.css`에 `html[data-theme="dark"]` 스타일을 보강해야 합니다.

---

## 10. Claude 확인·수정 (2026-12-20)
제안서의 `파일:줄`을 본 앱·포크와 대조했습니다. 훅(`js/core.js:84-86`, `js/sim/view.js:577`)·연결 줄·BK 분기 위치는 **맞음**. 아래만 고쳤습니다.
- **[고침] 3번 차트 점선 → 1단계로 먼저, 내용 변경**: 키움 영웅문4 [0600] 종합차트 도움말(https://download.kiwoom.com/hero4_help_new/0600.htm)을 확인한 결과, 가격차트 설정 → 속성 → **기준선**에 `당일가격`·`전일가격`·Pivot·DeMark·사용자 정의가 있고, **매입가·평균단가 선은 없습니다**.
  - `'내 평단'` 선: 실제 차트에서 확인되지 않아 **넣지 않음**.
  - 포크의 `'기준가'`(첫 틱 `hs[0].p`): 실제와 다른 가짜 표시라 **넣지 않음**. 대신 실제 기준선 이름 그대로 **`'전일가격'`(`s.prev`)** 을, 다른 선이 없고 가격 범위 근처일 때만 긋습니다 (멀리 있으면 차트가 납작해지므로 생략).
- **[고침] 단계 순서**: 사용자 지시대로 1) 차트 2) 장면 훈련 3) 커리큘럼 순서로 합니다.
- **[보충] `route()` 리본 위치**: BK 분기(`if (C.id === 'b') … return`)보다 **앞**에 `renderRibbon()`을 둬야 BK 화면에서도 리본이 갱신됩니다 (포크 위치와 같음).
- **[고침] 리본 위치**: 대형주(`t`)·HTS(`h`) 분기도 `return`하므로, `renderRibbon()`은 BK 앞이 아니라 `courseUI(C)` 바로 뒤에 둡니다 (제안서의 위치로는 두 과정 화면에서 리본이 안 바뀜).
- **[고침] 포크 버그 — HTS 둘러보기 완료가 통과로 안 잡힘**: 둘러보기를 끝내면 `js/hts/hts-view.js:114`가 `htsTour`를 0으로 되돌리고 `htsTourDone`을 남기는데, 포크 `evalItem()`은 `htsTour >= 3`만 봅니다. `htsTourDone`으로 판정하고 기준 문구를 '둘러보기 끝까지 또는 실전 과제 1회'로.
- **[고침] 하루 실전 '완주'**: 중간에 그만둔 날(`stopped`)은 빼고 셉니다.
- **[고침] 처음부터 다시**: 지우는 범위를 단추 문구에 밝힘('레슨·훈련·하루 실전 기록을 지우고 0%로 (BK 제외, 되돌릴 수 없음)'). 키 목록은 `MT.curriculum.RESET_KEYS` 하나로.
- **[고침] 새 파일 `?v=`**: `tools/stamp_versions.py`는 이미 `?v=`가 있는 줄만 바꾸므로 새 줄은 `?v=0`으로 넣고 찍습니다.
