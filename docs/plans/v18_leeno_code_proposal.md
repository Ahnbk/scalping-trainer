# v18 코드 제안서: "리노" 과정 (`js/leeno/`)

> 기준 본보기: `js/trend/` (대형주 추세추종 과정) + `js/common/course-c.js` (시뮬레이터 겸용 라우팅).
> 모든 신규 파일은 **700줄 이하**로 유지하며, 기존 `js/curriculum.js`와 `js/road/*`는 수정하지 않는다.

---

## 1. 파일 구성과 줄 수 예산

| 파일 경로 | 역할 | 예상 줄 수 | 단계 |
| --- | --- | --- | --- |
| `css/leeno.css` | `body[data-course="l"]` 강조색(`#b45309`), 보완 의견 박스(`.l-opinion`), 과거 사례 배지(`.l-case`), 장세 매트릭스·6개월 루틴 카드 스타일 | ~60줄 | v18.1 |
| `js/leeno/lessons-data.js` | `MT.leeno.lessons` (`R1`~`R12` 레슨 카드, 확인 문제, 보완 의견 분리, 과거 사례 카드, `#h/home` 링크) | ~240줄 | v18.1 |
| `js/leeno/quiz-data.js` | `MT.leeno.quizBank` (`lq01`~`lq48`, `MT.qOf` 형식) | ~90줄 | v18.1 |
| `js/leeno/calc.js` | `MT.leeno.drills` & `drillNames` (무한 계산·판단 5종: `weight` 장세별 비중, `ratio` 호가 비율 판정, `abcd` D+2·20일선 판정, `jongga` 종베 분할 비중, `risk` 손절·레버리지 한도) | ~180줄 | v18.1 |
| `js/leeno/context.js` | `MT.leeno.names` (가상 종목명 18개), `MT.leeno.ctx`, `ctxChips`, `MATRIX` (장세 매트릭스 상수 5행) | ~90줄 | v18.2 |
| `js/leeno/drills-a.js` | `MT.leeno.scenes` 1~3 (`l-regime` 지수 기준봉·120선, `l-smart` 스마트머니·주도주 소멸, `l-vol3` 거래량 1~3일차·상한가 이탈) | ~320줄 | v18.2 |
| `js/leeno/drills-b.js` | `MT.leeno.scenes` 4~6 (`l-abcd` ABCD·D+2·20일선 턴, `l-split` 분할·리스크·중장기, `l-matrix` 장세 매트릭스 종합 인터리빙) | ~340줄 | v18.2 / v18.4 |
| `js/leeno/scen-book.js` | `MT.leeno.scenarios` 1~3 (`l-book` 비율·전환점, `l-inertia` 관성·털기·하락 함정, `l-high` 전고점 추격 vs 매도) | ~380줄 | v18.3 |
| `js/leeno/scen-open.js` | `MT.leeno.scenarios` 4~6 (`l-jongga` 종가베팅 익일, `l-gap` 시가갭·디커플링, `l-leader` 대장주 출현 후발주) | ~360줄 | v18.3 |
| `js/leeno/psych.js` | `MT.psychData['l-*']`, `MT.psychCommon['l-*']`, `MT.variantInfo['l-*']`, `MT.lookMarks` 추가분, `MT.thinkFlow['l-*']`, `MT.thinkMap['l-*']` | ~260줄 | v18.3 |
| `js/leeno/views.js` | `MT.leenoRoute(view, parts)`, 홈(`home`), 훈련 목록(`trainList`), 기록(`stats`), 6개월 루틴 체크(`routinePage`), 장세 매트릭스 펼침표(`matrixCard`) | ~230줄 | v18.1 / v18.4 |

---

## 2. 기존 파일 연결 위치 (파일:줄)

### 2-1. `index.html`
- **CSS 추가 (`index.html:26` 바로 아래)**:
  ```html
  <link rel="stylesheet" href="css/leeno.css">
  ```
- **상단 과정 탭 추가 (`index.html:41` `.course-bar` 끝 `</nav>` 직전)**:
  ```html
  <a href="#l/home" data-course="l">🎯 리노<span class="cb-l2"> 실전</span></a>
  ```
  - `css/trend.css:2`의 `.course-bar { overflow-x: auto; }`와 `css/trend.css:44`의 `@media (max-width: 760px) { .course-bar .cb-l2 { display: none; } }`, 그리고 `js/app.js:280`의 `scrollIntoView` 덕분에 344px에서도 가로 넘침 없이 동작한다.
- **스크립트 로드 (`index.html:148` `js/curriculum.js` 앞, `js/sim/*`·`js/scene/*`·`js/course.js` 뒤)**:
  ```html
  <script src="js/leeno/lessons-data.js"></script>
  <script src="js/leeno/quiz-data.js"></script>
  <script src="js/leeno/calc.js"></script>
  <script src="js/leeno/context.js"></script>
  <script src="js/leeno/drills-a.js"></script>
  <script src="js/leeno/drills-b.js"></script>
  <script src="js/leeno/scen-book.js"></script>
  <script src="js/leeno/scen-open.js"></script>
  <script src="js/leeno/psych.js"></script>
  <script src="js/leeno/views.js"></script>
  ```
  - `js/app.js`(`index.html:150`)는 마지막에 실행되므로 초기 `route()` 시점에 `MT.leenoRoute`와 `MT.courses.l`이 모두 준비되어 있다.

### 2-2. `js/course.js`
- **`MT.courses` 등록 (`js/course.js:15` `t: { ... }` 바로 아래)**:
  ```js
  l: {
    id: 'l', name: '리노 실전 매매법', short: '리노', brand: '리노 실전',
    base: '#l/', key: 'l-', book: '교본', mental: false, simBase: '#l/',
    get lessons() { return (MT.leeno && MT.leeno.lessons) || []; },
    get bank() { return (MT.leeno && MT.leeno.quizBank) || []; },
    get drills() { return (MT.leeno && MT.leeno.drills) || {}; },
    get drillNames() { return (MT.leeno && MT.leeno.drillNames) || {}; },
    get scenes() { return (MT.leeno && MT.leeno.scenes) || []; },
    get scenarios() { return (MT.leeno && MT.leeno.scenarios) || []; },
    drillDesc: '장세별 비중, 호가 잔량 비율, ABCD D+2 조건, 종가베팅 분할 비중, 리스크 한도. 매번 숫자가 바뀝니다.',
  },
  ```

### 2-3. `js/app.js`
- **과정 판별 (`js/app.js:244`)**:
  ```js
  const C = all[0] === 't' ? MT.courses.t
    : all[0] === 'c' && MT.courses.c ? MT.courses.c
    : all[0] === 'h' && MT.courses.h ? MT.courses.h
    : all[0] === 'l' && MT.courses.l ? MT.courses.l
    : MT.courses.s;
  ```
- **`#l/` 라우팅 분기 (`js/app.js:256` `C.id === 'c'` 블록 바로 아래)**:
  ```js
  if (C.id === 'l') {
    if (top === 'train' && parts[1] && parts[1] !== 'scene' && MT.scenarioById(parts[1])) {
      trainRun(parts[1], parts[2] === 'practice' ? 'practice' : 'guide',
        parts[3] ? { variant: decodeURIComponent(parts[3]) } : undefined, '#l/train');
    } else {
      cleanup = (MT.leenoRoute && MT.leenoRoute(view, parts)) || null;
    }
    window.scrollTo(0, 0); return;
  }
  ```
- **문서 제목 (`js/app.js:281`)**:
  ```js
  document.title = C.id === 't' ? '대형주 추세추종 연습'
    : C.id === 'c' ? '공통 과정 — 시황·금기'
    : C.id === 'h' ? 'HTS 세팅 — 화면 배치·설정'
    : C.id === 'l' ? '리노 실전 매매법 연습'
    : '주식 매매 학습';
  ```

### 2-4. `js/sim/scenarios.js`
- **시나리오 조회 확장 (`js/sim/scenarios.js:400`)**:
  ```js
  MT.scenarioById = (id) => S.find((x) => x.id === id)
    || ((MT.leeno && MT.leeno.scenarios) || []).find((x) => x.id === id);
  ```
  - `MT.leeno.scenarios`를 `MT.scenarios`와 분리함으로써 스캘핑 `#train`(`app.js:97`), 스캘핑 `#stats`(`app.js:209`), 하루 실전(`day-*`), 커리큘럼(`curriculum.js`)에 리노 시나리오가 섞이지 않는다.

### 2-5. 수정하지 않는 파일 (격리 확인)
- `js/curriculum.js`: `STAGES`·`RESET_KEYS` 무변경.
- `js/road/*`: `road-data.js`, `flow.js`, `road-view.js` 무변경.
- `js/setup/*`, `js/trend/*`, `js/common/*`: 무변경 (레슨 `R2`에서 `#h/home` 해시 링크로만 연결).

---

## 3. 데이터 모양 (스키마)

### 3-1. `MT.leeno.lessons` (`js/leeno/lessons-data.js`)
기존 `js/lessons.js`의 `MT.lessonList` / `MT.lessonView`와 100% 호환되는 형태를 사용한다.
```js
{
  id: 'R7',
  part: '5부 호가창·관성 단타',
  chapter: '4장',
  title: '호가창 비율(1:2~1:6 vs 2:1~4:1)과 전환점',
  train: 'l-book',        // 선택: 확인 문제 뒤 "이 장 훈련 해 보기" → #l/train/l-book/guide (C.simBase 사용)
  scene: null,            // 선택: 장면 판별 훈련 id → #l/train/scene/<id>
  drill: 'ratio',         // 선택: 계산 문제 id → #l/quiz/drill/ratio
  guides: [['#h/home', 'HTS 화면 세팅 보기']], // R2 등 HTS 연결용 (lessons.js:100 이미 지원)
  cards: [
    { t: '카드 제목', b: '짧은 HTML (<b>, <ul>, <div class="l-opinion"> 등)', tip: '선택 말풍선', opinion: false, caseCard: false }
  ],
  check: { q: '확인 문제', opts: ['정답', '오답1', '오답2', '오답3'], a: 0, why: '해설' }
}
```
- 참고: `js/lessons.js:97-100`은 `C.simBase`, `L.train`, `L.scene`, `L.drill`, `L.guides`를 **이미 모두 지원**하므로 `js/lessons.js`를 수정할 필요가 없다.

### 3-2. `MT.leeno.quizBank` (`js/leeno/quiz-data.js`)
`MT.qOf(id, tag, q, opts, a, why)` 사용 (`tag` = `'R1'`~`'R12'`). `js/quiz.js` 및 `js/srs.js`(`l-srs`)와 무수정 호환.

### 3-3. `MT.leeno.scenes` (`js/leeno/drills-a.js`, `drills-b.js`)
`MT.sceneView(view, id, mode, C)`와 무수정 호환:
```js
{
  id: 'l-abcd',
  title: 'ABCD 구간 · D+2 · 20일선 턴',
  ref: '3장',
  sees: '일봉 (5·20·60·120일선 · 거래량 · 당일 시가선) + 장세 칩',
  intro: '20일선 기울기 전환(A), D+2 종가 조건, 의미 있는 구간 결합 여부를 판별합니다.',
  set(r) {
    // 각 문제: { tag, q, opts, a, why, look: [[spot, 설명]], guide: { act, size, exit, when }, screen() }
  }
}
```

### 3-4. `MT.leeno.scenarios` (`js/leeno/scen-book.js`, `scen-open.js`)
`MT.trainView(box, scenId, opt)`와 호환 (`course: 'l'` 명시). 각 시나리오의 모든 variant에 대해 `js/leeno/psych.js`에 아래 4개 맵을 함께 등록한다.
- `MT.variantInfo['l-*'][variant] = [종류('수익'|'손절'|'관망'|'보유'), 한줄설명]`
- `MT.psychCommon['l-*'] = '기법 공통 배경'`
- `MT.psychData['l-*'][variant] = { mind, flow, why, trap, sources: ['leeno'] }`
- `MT.thinkFlow['l-*'] = [[질문, 예, 아니오], ...]` / `MT.thinkMap['l-*'] = { [look]: '속생각' }`

---

## 4. 시뮬레이터 엔진에 더할 것 (최소 변경 3곳)

기존 `js/sim/*`은 호가 비율(`askMul`/`bidMul`), 매도벽(`wall`), 허수 받침(`spoof`), 체결 속도(`tempo`/`buy`/`size`), 익일 갭(`newDay`/`jump`), 시간외(`after`)를 이미 지원한다. 리노 과정의 핵심 장면을 구현하기 위해 **아래 3곳만 최소한으로 추가**한다.

### 4-1. `js/sim/engine.js` — 대량 덩어리 체결 이벤트 `seg.bursts` (~10줄)
- **목적**: "9만 주 대량 매도 털기(`l-inertia`)", "하락 중 윗호가 1.5만 주 먹기 함정(`l-inertia`)"처럼 특정 시각에 1건의 초대형 체결을 정확히 발생시킨다.
- **삽입 위치**: `js/sim/engine.js:108` (`Stock.prototype.step` 체결 블록 끝, `while (this.trades.length > 60)` 직전).
  ```js
  if (s.bursts) {
    s.bursts.forEach((b) => {
      if (t >= b.at && t < b.at + DT) {
        const px = b.buy ? MT.upTicks(this.price, 1) : this.price;
        this.trades.push({ t: t, price: Math.min(px, this.limit), qty: b.qty, buy: !!b.buy, big: true });
        if (b.buy) this.buyVol += b.qty; else this.sellVol += b.qty;
        this.value += b.qty * px;
        this.lastTradeT = t;
      }
    });
  }
  ```
- **하위 호환**: `s.bursts`가 없는 기존 스캘핑 시나리오에는 전혀 동작하지 않는다.

### 4-2. `js/sim/panels.js` — 차트 이평선 오버레이 `s.def.maOverlay` (~20줄)
- **목적**: `l-book`, `l-inertia`, `l-gap`에서 `3분봉 5이평`(주황) 또는 `분봉 120선`(검정·두께 3) 지지/이탈을 실시간 가격 선차트 위에 함께 보여 준다.
- **삽입 위치**: `js/sim/panels.js:186` (`P.chart`에서 가격선 `c.stroke()` 바로 아래).
  ```js
  (s.def.maOverlay || []).forEach((m) => {
    const n = m.period || 12;
    c.strokeStyle = m.color || '#f59e0b';
    c.lineWidth = m.width || 2.5;
    c.beginPath();
    let started = false;
    hs.forEach((x, i) => {
      const from = Math.max(0, i - n + 1);
      let sum = 0; for (let j = from; j <= i; j++) sum += hs[j].p;
      const avg = sum / (i - from + 1);
      if (!started) { c.moveTo(X(i), Y(avg)); started = true; } else c.lineTo(X(i), Y(avg));
    });
    c.stroke();
  });
  ```
- **하위 호환**: `s.def.maOverlay`가 없는 기존 시나리오에는 영향 없음.

### 4-3. `js/sim/score.js` — 전일 보유 + 익일 불타기 채점 허용 (2줄)
- **목적**: `l-jongga`의 `리듬일치` 상황은 전일 40%를 보유한 채(`startPosition: true`) 다음 날 시초가 돌파 시 잔여 60%를 추가 매수(`checks.entry`)해야 한다. 현재 `score.js:67`은 `startPosition`이면 `checks.entry`를 무시한다.
- **수정 위치**:
  - `js/sim/score.js:67`: `if (o.startPosition) {` → `if (o.startPosition && !checks.entry) {`
  - `js/sim/score.js:121`: `if (o.startPosition) b *= 2;` → `if (o.startPosition && !checks.entry) b *= 2;`
- **하위 호환**: 기존 `startPosition: true` 시나리오(`strike` 등)는 `checks.entry`가 없으므로 기존과 100% 동일하게 채점된다.

---

## 5. `js/leeno/views.js` 라우팅·함수·저장소 설계

### 주소표 (`#l/...`)
| 해시 주소 | 호출 함수 | 설명 |
| --- | --- | --- |
| `#l/home` | `home(view)` | KPI 5종(연속 학습·레슨 진도·오늘 복습·판별 평균·시뮬레이터 평균) + 이어하기 + 오늘 복습 + 장세 매트릭스 펼침표 + 6개월 루틴 바로가기 |
| `#l/learn` / `#l/learn/<R1~R12>` | `MT.lessonList` / `MT.lessonView(view, id, C)` | 공용 레슨 뷰 재사용 |
| `#l/train` | `trainList(view)` | 상단 `MT.quizCard(C)` → **① 실시간 시뮬레이터 6종**(가이드·실전 + 상황 고르기) → **② 멈춘 화면 판별 훈련 6종**(가이드·실전) → 장세 매트릭스 펼침표 |
| `#l/train/<l-*>/(guide\|practice)[/<variant>]` | `app.js`의 `trainRun(..., '#l/train')` | 공용 가상 HTS 시뮬레이터 재사용, 나가기 시 `#l/train` 복귀 |
| `#l/train/scene/<l-*>[(/practice)]` | `MT.sceneView(view, id, mode, C)` | 공용 장면 판별 뷰 재사용 |
| `#l/quiz[/(review\|path\|drill\|miss\|lesson)/...]` | `MT.quizView(view, kind, arg, C)` | 공용 퀴즈·간격 반복 뷰 재사용 |
| `#l/routine` | `routinePage(view)` | 단일 기법 6개월 집중 훈련 체크 + 주간 매매일지(이 기기 저장, 최근 60건) |
| `#l/stats` | `stats(view)` | 시뮬레이터 6종(`results`에서 `id.startsWith('l-')` 필터) + 판별 6종(`l-scene`) + 약점 레슨 칩 + 기록 초기화(루틴 일지는 유지) |

### 저장소 키 (`localStorage`, 접두어 `scalping-trainer:`)
- `l-lessons`, `l-lessonAt`, `l-srs`, `l-scene`, `l-routine` (모두 `l-` 네임스페이스로 격리).
- 시뮬레이터 결과는 기존 `results` 배열에 `{ id: 'l-book', ... }` 형태로 기록되며, `#stats`(스캘핑)는 `MT.scenarios`만 순회하고 `#l/stats`(리노)는 `MT.leeno.scenarios`만 순회하므로 서로 섞이지 않는다.

---

## 6. 시험 파일 제안 (`확인: 추정`)

> 기존 저장소의 자동 시험 폴더 경로와 실행 방식은 본 계획 단계에서 직접 확인하지 않았으므로 아래 파일 경로는 `확인: 추정`이다.

- **제안 파일**: `tests/test_leeno.mjs` (Node 기반 단위·데이터 감사 시험, `확인: 추정`)
  1. `MT.leeno.lessons` 12개 완결성 + `quizBank` 레슨별 ≥ 3문항 커버리지 검사.
  2. `MT.leeno.scenes` 6종 × seed 1~5 실행 시 `a`, `why`, `look`, `guide` 유효성 검사.
  3. `MT.leeno.scenarios` 6종 × 전체 variant 결정론(동일 seed 2회 일치) + `variantInfo`·`psychData`(`mind`, `flow`, `why`, `trap`) 존재 검사.
  4. 정규식 감사: 금지 표현 0건, 인물명("리노" 제외) 0건, 실존 종목명이 `drills-*.js`·`scen-*.js`에 0건, `curriculum.js`·`road/*`에 `l-` 미포함 확인.
  5. 줄 수 검사: `js/leeno/*.js`, `css/leeno.css` 모든 파일 ≤ 700줄.
- **레이아웃 검증 (브라우저 6뷰포트, `확인: 추정`)**: `344×740`, `390×844`, `768×1024`, `1024×768`, `1280×800`, `1366×768`에서 `#l/home`, `#l/learn/R7`, `#l/train`, `#l/train/scene/l-abcd`, `#l/train/l-book/guide`, `#l/stats` 가로 넘침(`scrollWidth <= clientWidth`) 0건 확인.
