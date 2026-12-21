# v22 계획서: 배우기 카드에 실제 훈련 화면 그림 + 번호표 넣기

## 1. 목표
- 배우기 카드 중 화면·창 구성을 설명하는 카드(우선 스캘핑 과정 `L0` "훈련 화면 읽는 법" 5장)에 **실제 훈련 부품을 고정된 한 순간으로 멈춰 그린 화면 그림**과 **①②③ 번호표**를 넣습니다.
- 따로 그린 정적 이미지 대신 앱의 실제 부품(`MT.simPanels`, `MT.hts.window`, `MT.setup.monitor`)을 재사용해, 훈련 화면과 모양·색·다크 모드가 항상 일치하게 합니다.
- **가이드 모드("가이드로 읽기")**에서는 지금 밝힌 글 줄의 번호와 같은 그림 번호표가 함께 강조되고, **일반 모드("한 번에 읽기")**에서는 전체 번호표가 고르게 표시됩니다.
- 344px(폴드 커버)~1366px 모든 화면 폭과 다크 모드에서 가로 넘침이나 번호표 잘림 없이 읽히게 합니다.

---

## 2. 화면 그림 방식과 개선 제안

### 2.1 기본 방식 (채택)
1. **고정 시드 스냅샷**: 카드의 `fig` 설정에 따라 `MT.Sim`(고정 `seed`, 고정 시각 `t`까지 `sim.runTo(t)`) 또는 `MT.hts.Win`(고정 시세·미체결·알림 상태)으로 한 순간의 상태를 만듭니다.
2. **실제 부품으로 그리기**:
   - 호가창: `MT.simPanels.book` (`js/sim/panels.js:20`)
   - 체결창·프로그램: `MT.simPanels.trades` (`:99`), `MT.simPanels.prog` (`:134`)
   - 차트: `MT.simPanels.chart` (`:162`) + 정적 보유 줄(`.sim-pos`) + 정적 버튼 줄(`.sim-acts`)
   - 가이드 말풍선·실시간 해설: `view.js`와 같은 클래스(`.dock.d-guide`, `.p-feed`)로 정적 스냅샷 DOM 조립
   - HTS 호가주문창(2단계 확장): `MT.hts.window` (`js/hts/hts-window.js:15`)
   - HTS 모니터 배치도(2단계 확장): `MT.setup.monitor` (`js/setup/setup-monitor.js:20`)
3. **번호표 레이어 얹기**: 부품 위의 오버레이(`.lf-layer`)에 각 `spot` 요소의 위치(`getBoundingClientRect()`)를 재어 얇은 강조 테두리(`.lf-mk`)와 ①②③ 배지(`.lf-n`)를 올립니다.
4. **누르기·움직임 차단**: 그림 영역에 `inert` 속성과 `pointer-events: none`을 걸어 클릭·드래그·포커스·타이머를 완전히 막습니다. 상단 캡션에 `"연습 화면 예시입니다 (눌러도 주문되지 않습니다)"` 안내를 둡니다.

### 2.2 기본 방식에서 보완·개선할 4가지
1. **`n` 대신 `step`(실제 줄 번호) 기준 매핑**:
   - `MT.lessonSteps(body)` (`js/lesson-guide.js:36`)는 `<ul><li>`뿐 아니라 앞뒤 문단도 순서대로 ①②③ 번호를 붙입니다. 예를 들어 `L0` 카드 2는 앞 문단이 ①, `1등주 · 보기`가 ②, `2등주 · 주문`이 ③, 뒷 문단이 ④입니다.
   - 따라서 `marks`는 `{ step: 2, spot: 'lead:top' }`처럼 **실제 `lessonSteps`의 1-based 줄 번호(`step`)**를 적고, 배지 기호(`①②③`)는 `step`에서 자동 생성합니다. 이렇게 하면 글의 번호와 그림의 번호가 100% 일치하고, 가이드 모드 연동이 `cur + 1 === mark.step` 한 줄로 끝납니다.
2. **카드에는 선언형 `fig`만, 시드·장면 생성은 `js/lessonfig/presets.js`에 분리**:
   - `js/lessons-data.js`가 이미 크므로 카드에는 `fig: { kind, preset, caption, marks }`만 짧게 두고, `Sim` 스펙·시드·실행 시점은 `js/lessonfig/presets.js`에 모읍니다.
3. **`L0` 카드 1 전용 고정 스펙 사용**:
   - `L0` 카드 1은 한 호가창 안에서 **매도 잔량(`asks`) · 매수 잔량(`bids`) · 현재가(`cur`) · 큰 매도벽(`wall`) · 상한가(`lim`) · 상태 띠(`band`)**를 모두 설명합니다. 기존 시나리오(`pair`, `breakout`)는 `wall`과 `lim`이 동시에 10호가 안에 들어오지 않으므로, `L0-1` 전용 `Sim` 스펙(기준가 대비 +26.5% 출발, 2호가 위 큰 매도벽, 4호가 위 상한가, 상태 띠 표시)을 두어 6곳을 한 창에 깔끔하게 담습니다.
4. **비례 축소(`transform: scale`) + 번호표 역보정**:
   - 344px 화면에서 `pair`(두 호가창 나란히)나 `hts`(5열 주문창)를 그대로 줄이면 `P.book`이 5호가 간단형으로 바뀌어 `wall`·`lim`이 잘리거나 글자가 겹칩니다.
   - 부품별 기준 폭(`baseW`, 예: `book: 400`, `pair: 620`, `tape: 540`, `chart: 440`, `guide: 440`, `hts: 480`, `monitor: 560`)으로 내부 스테이지(`.lf-stage`)를 그린 뒤, 컨테이너 폭이 `baseW`보다 좁을 때만 `scale = cw / baseW`로 축소하고 바깥 높이만 `stageH * scale`로 맞춥니다. 번호표 배지(`.lf-n`)는 너무 작아지지 않도록 `scale(min(1.45, 1 / var(--lf-s)))`로 역보정합니다.

### 2.3 가이드 모드 연동 설계
- v20 과거 사례 차트(`MT.caseChartBox`의 `setStep(cur)`, `js/case/case-view.js:87`)와 같은 인터페이스를 씁니다.
- **배치 위치**: 카드 제목(`<h2>`) 바로 아래, 본문(`.lc-body`) 위에 그림을 둡니다. 가이드 모드에서 줄을 하나씩 넘길 때 위 그림의 번호표가 즉시 바뀌어 시선 이동이 짧습니다.
- **동작 규칙**:
  - **가이드 모드 (`mode: 'guide'`)**: `paint()`마다 `fig.setStep(cur)` 호출. `mark.step === cur + 1`인 번호표만 `.on`(주황 강조 테두리 + 펄스)으로 밝히고 나머지는 `.dim`(흐림, `opacity: 0.30`). 현재 줄에 매핑된 `mark`가 없으면(도입·마무리·링크 줄) 전체를 기본 밝기로 둡니다. 오답으로 `again` 줄이 밝혀지면 `fig.setStep(bi)`로 해당 번호표를 다시 강조하고, 카드를 다 읽어 확인 문제로 넘어가면 `fig.setStep(-1)`로 전체를 고르게 표시합니다.
  - **일반 모드 (`mode: 'all'`)**: `MT.lessonFigBox(c, { mode: 'all' })`로 모든 번호표를 고르게 표시합니다.

---

## 3. 대상 카드 표

### 3.1 1단계 필수 대상: 스캘핑 과정 L0 (5장 전체)

| 파일:줄 | 카드 제목 | 부품 (`kind` / `preset`) | 줄 번호(①~) ↔ `spot` 매핑 |
|---|---|---|---|
| `js/lessons-data.js:8` | 호가창: 위는 팔려는 사람, 아래는 사려는 사람 | `book` / `l0-book` (`P.book` 10호가 단일 창) | ① `asks`(매도 잔량 영역) · ② `bids`(매수 잔량 영역) · ③ `cur`(현재가 줄) · ④ `wall`(큰 매도벽 줄) · ⑤ `lim`(상한가 줄) · ⑥ `band`(위 상태 띠) · ⑦(링크 줄, 표시 없음) |
| `js/lessons-data.js:9` | 1등주와 2등주를 나란히 | `pair` / `l0-pair` (`P.book` × 2, `pair` 시나리오 `t=28`) | ①(도입 문단, 표시 없음) · ② `lead:role`(회색 "1등주 · 보기") · ③ `book:role`(남색 "2등주 · 주문") · ④ `lead:band`(1등주 빨간 "상한가 잠김" 띠) |
| `js/lessons-data.js:10` | 체결창과 프로그램 칸 | `tape` / `l0-tape` (`P.trades` + `P.prog`, `pair` 시나리오 `t=89`) | ① `trades:tlist`(체결창 ▲빨강/▼파랑) · ② `trades:tempo`(체결강도·템포 줄) · ③ `trades:progtr`(프로그램 추정 체결 줄) · ④ `prog:d5`(프로그램 [0778] 맨 위 줄 증감 − 전환) |
| `js/lessons-data.js:11` | 차트·보유 줄·버튼 | `chart` / `l0-chart` (`P.chart` + `.sim-pos` + `.sim-acts`) | ① `chart`(점선 기준선·매수/매도 점 차트) · ② `pos`(보유 줄: 보유·평단·손익·경과 시간) · ③ `acts`(매수·절반 매도·전량 매도 버튼) · ④(안내 문단, 표시 없음) |
| `js/lessons-data.js:12` | 가이드 말풍선과 실시간 해설 | `guide` / `l0-guide` (`.dock.d-guide` + `.p-feed`) | ①(도입 문단, 표시 없음) · ② `g-sit`(상황) · ③ `g-look`(볼 곳) · ④ `g-why`(해설) · ⑤ `g-act`(할 일) · ⑥ `feed`(실시간 해설 칸) |

> **참고 (`L0` 카드 3 줄 ②)**: 현재 `P.trades`는 `data-spot="tempo"` 자리에 체결강도(%)를 표시하며 `"○초째 체결 없음"` 문구는 실시간 해설(`feed`) 쪽에 나타납니다. 1단계에서는 `trades:tempo`를 가리키고, 필요 시 추후 카드 문구 정비를 별도 검토합니다.

### 3.2 2단계 확장 후보: 앱 부품으로 보여 줄 수 있는 다른 과정 창 설명 카드

| 파일:줄 | 카드 제목 | 부품 (`kind` / `preset`) | 줄 번호(①~) ↔ `spot` 매핑 |
|---|---|---|---|
| `js/hts/hts-lessons.js:6` | L5b — 창의 배치부터 외웁니다 | `hts` / `hts-layout` (`MT.hts.window`) | ① `.hx-lad`(매도/매수 끝 칸·호가) · ② `buy:2`(분홍 매수 끝 칸) · ③ `.hx-info`(시·고·저·현재가, `.hx-pr` 체결) · ④ `.hx-chart`(아래 미니 차트) |
| `js/hts/hts-lessons.js:7` | L5b — 호가창의 도형 세 가지 | `hts` / `hts-marks` (`MT.hts.window`, 보유·미체결·알림 세팅) | ① `.mk1-avg`(● 매입단가) · ② `.hx-o`(◆ 미체결 주문) · ③ `.mk1-alert`(▶ 지정호가 알림) |
| `js/hts/hts-lessons.js:8` | L5b — 누르기 전에 수량부터 | `hts` / `hts-qty` (`MT.hts.window`) | ① `.hx-gear`(⚙ 주문설정) · ② `.hx-p0`(% 단추) · ③ `.hx-p3`(고정 금액 단추) · ④ `.hx-mi`(미수 체크) |
| `js/hts/hts-lessons.js:9` | L5b — 정정과 취소 | `hts` / `hts-cancel` (`MT.hts.window`, 미체결 걸림) | ① `.hx-o`(◆ 끌어서 정정) · ② `[data-drop]`(취소주문 칸) · ③ `.ca-sell`(일괄취소) · ④ `.hx-extb`(원클릭 취소 설정) |
| `js/hts/hts-lessons.js:12` | L5b — 거래소와 주문 종류 | `hts` / `hts-ex` (`MT.hts.window`) | ① `.hx-type`(주문 종류) · ② `.hx-ex`(KRX/NXT 거래소) · ④ `.hx-cond`(IOC/FOK) · ⑤ `.hx-mid`(중간가) |
| `js/hts/hts-lessons.js:13` | L5b — 화면 연계(공유그룹) | `hts` / `hts-group` (`MT.hts.window`) | ① `.hx-g`(왼쪽 위 공유그룹 번호) |
| `js/lessons-data.js:35` | L3 — 호가주문창 4대 조작 ([8282]·[5556]) | `hts` / `hts-cancel` (`MT.hts.window`) | ① `buy:2`(즉시/대기 매수·즉시 매도·정정/취소 영역) |
| `js/setup/setup-lessons.js:13` | H1 — HTS는 "창을 고르는 일"이다 | `monitor` / `mon-one` (`MT.setup.monitor('one')`) | ① `order`·`chart`·`rank`·`prog`(한 모니터에 동시에 띄운 창) |
| `js/setup/setup-lessons.js:30` | H2 — 어느 방식이든 쓰는 6창 | `monitor` / `mon-one` (`MT.setup.monitor('one')`) | ① `order`~`index`(6창 전체 배치) |
| `js/setup/setup-lessons.js:33` | H2 — ① 주문·호가 ② 차트 | `monitor` / `mon-one` (`MT.setup.monitor('one')`) | ① `order`(주문·호가창) · ② `chart`(종합차트) |
| `js/setup/setup-lessons.js:36` | H2 — ③ 관심종목 ④ 거래대금·등락 | `monitor` / `mon-one` (`MT.setup.monitor('one')`) | ① `watch`(관심종목) · ② `rank`(거래대금·등락률 순위) |
| `js/setup/setup-lessons.js:39` | H2 — ⑤ 프로그램 ⑥ 지수·수급 | `monitor` / `mon-one` (`MT.setup.monitor('one')`) | ① `prog`(프로그램 4열) · ② `index`(지수·수급) |
| `js/setup/setup-lessons.js:46` | H3 — 비율(%) 단추를 지운다 | `hts` / `hts-qty` (`MT.hts.window`) | ② `.hx-p0`(비율 단추) · ③ `.hx-p3`(고정 금액 단추) |
| `js/setup/setup-lessons.js:54` | H3 — 링크 잠금 · 알림 정리 | `monitor` / `mon-two` (`MT.setup.monitor('two')`) | ① `order`(1번 대장주 잠금) |
| `js/setup/setup-lessons.js:63` | H4 — NXT — 정규장 밖의 시장 | `hts` / `hts-ex` (`MT.hts.window`) | ② `.hx-ex`(KRX / NXT 시세 고르기) |
| `js/setup/setup-lessons.js:88` | H6 — 방어형은 "덜 누르게" 세팅한다 | `monitor` / `mon-one` (`MT.setup.monitor('one')`) | ① `chart`(큰 차트) · `order`(호가창) |
| `js/setup/setup-lessons.js:104` | H7 — 창은 5개면 된다 | `monitor` / `mon-one` (`MT.setup.monitor('one')`) | ① `rank` · ② `prog` · ③ `index` · ④ `fut` |
| `js/setup/setup-lessons.js:116` | H7 — 프로그램 창 4열 · 소액으로 나눠 | `tape` / `h7-prog` (`P.prog` 단독) | ① `prog:d5`(시간·현재가·순매수·증감 4열 표) |
| `js/leeno/lessons-data.js:75` | R7 — 호가 총잔량 비율 | `book` / `r7-ratio` (`P.book` 매도 우위 예시) | ① `ratio` · ② `sumask` · ③ `sumbid` |

### 3.3 제외한 카드와 이유
- **HTS 세팅 `H1` 카드 2 (`setup-lessons.js:14` "증권사는 달라도 창은 같다")**: 실제 키움/LS 화면 번호 검색 입력창 설명으로, 앱에 해당 부품이 없어 제외합니다.
- **HTS 세팅 `H5` 순간체결량(`0148`/`1413`) · 복기창(`4030`), `H8` 3단 차트·연속 매매(`0763`)**: 실제 증권사 전용 창이라 앱에 부품이 없어 제외합니다.
- **대형주 추세 과정 (`js/trend/lessons-data.js`) · 공통 과정 (`js/common/lessons-c.js`) · 리노 과정 `R2`**: 개념·규칙·외부 HTS 화면 번호 설명이 중심이고, 과거 차트 사례는 이미 v20 `cases`(`MT.caseChartBox`)로 제공 중이므로 제외합니다.

---

## 4. 파일 구조 (700줄 이하 원칙)

- **새 폴더 `scalping-trainer/js/lessonfig/`**:
  - `js/lessonfig/presets.js` (~160줄): 고정 시드 `Sim` 스펙·시점 실행·`hts.Win` 프리셋 모음.
  - `js/lessonfig/render.js` (~220줄): `kind`별 부품 그리기(`book`, `pair`, `tape`, `chart`, `guide`, `hts`, `monitor`) 및 `findSpot` 탐색기.
  - `js/lessonfig/view.js` (~160줄): `MT.lessonFigBox(card, opt)` — 컨테이너·축소 계산(`ResizeObserver`)·번호표 배치·`setStep(cur)` 연동·정리(`destroy`).
- **새 스타일**:
  - `css/lesson-fig.css` (~100줄): `.lf-wrap`, `.lf-viewport`, `.lf-stage`, `.lf-layer`, `.lf-mk`(`.on`/`.dim`), 다크 모드, `prefers-reduced-motion`.
- **기존 파일 연결 (최소 수정)**:
  - `index.html`: CSS 1줄 + JS 3줄 추가.
  - `js/lesson-guide.js`: `MT.lessonFigBox` 생성·삽입 및 `paint()` / `again` / `finish()`에서 `setStep` 호출 (약 6줄).
  - `js/lessons.js`: 일반 모드 카드에 `MT.lessonFigBox(c, { mode: 'all' })` 삽입 (약 2줄).
  - `js/lessons-data.js` (1단계), `js/hts/hts-lessons.js` · `js/setup/setup-lessons.js` · `js/leeno/lessons-data.js` (2단계): 대상 카드에 `fig` 속성 추가.

---

## 5. 단계별 실행 및 시험 계획

### 1단계: 핵심 엔진 + L0 5장 적용
- **작업**: `js/lessonfig/{presets,render,view}.js`, `css/lesson-fig.css` 작성 → `index.html`, `js/lesson-guide.js`, `js/lessons.js` 연결 → `js/lessons-data.js` L0 5장에 `fig` 추가.
- **시험**:
  1. **spot 실존 전수 시험**: L0 5장을 차례로 열어 `fig.marks`의 모든 `spot`이 DOM에서 1개 이상 매칭되고 크기가 `> 0`인지, `mark.step`이 실제 `MT.lessonSteps` 줄 수(`1..steps.length`) 범위 안인지 자동 검증.
  2. **가이드 연동 시험**: L0 5장에서 `다음 줄 ▶`을 끝까지 누르며 현재 줄과 같은 `step`의 번호표만 `.on`이고 나머지는 `.dim`인지, "한 번에 읽기" 전환 시 전체 번호표가 고르게 표시되는지 확인.
  3. **비상호작용 시험**: 그림 안 호가 칸·버튼·`ⓘ` 단추 클릭 시 아무 동작(주문·팝업·해시 이동)도 일어나지 않는지 확인.

### 2단계: 반응형(344~1366px) · 다크 모드 · 글자 크기 마무리
- **작업**: `ResizeObserver` 기반 비례 축소와 번호표 역보정, `html[data-theme="dark"]` 대비, `html[data-fs="lg"|"xl"]` 높이 재계산 안정화.
- **시험**:
  1. **폭별 넘침 시험**: `344×740`(폴드 커버), `390×844`(모바일), `768×1024`(태블릿), `1366×768`(PC) 4개 뷰포트에서 `scrollWidth <= innerWidth` 확인, 모든 `.lf-mk`가 `.lf-wrap` 바깥으로 나가지 않는지 좌표 검증.
  2. **다크 모드·글자 확대 시험**: `data-theme="dark"`와 `data-fs="xl"` 조합에서 콘솔 오류 0건, 캔버스 차트·호가창·번호표 겹침 여부 시각 확인.

### 3단계: 2단계 후보 카드 확장 (`L5b`, `H1~H7`, `L3`, `R7`)
- **작업**: `hts` (`MT.hts.window`)와 `monitor` (`MT.setup.monitor`) 렌더러 연결 및 `hts-lessons.js`, `setup-lessons.js`, `leeno/lessons-data.js` 후보 카드에 `fig` 추가.
- **시험**:
  1. **전 과정 spot 실존 시험**: 모든 과정의 `fig` 보유 카드를 한 번에 순회하며 `spot` 누락·크기 0·콘솔 오류 0건 확인.
  2. **리소스 정리 시험**: `hts` 그림 카드를 여러 번 앞뒤로 넘긴 뒤 `window.resize` 발생 시 오류가 없고 끊긴 DOM에 대한 리스너가 남지 않는지 확인.

---

## 6. 위험 요소 및 대응

| 위험 | 원인 | 대응 |
|---|---|---|
| 카드 문구 수정 시 줄 번호(`step`) 어긋남 | `lessonSteps`가 문단·목록 줄을 순서대로 세므로 줄이 늘거나 줄면 번호가 밀림 | 1단계 시험에 `mark.step <= steps.length` 검사를 넣고, 가능하면 카드 수정 시 `fig.marks`를 같은 커밋에서 함께 점검 |
| `P.book`의 `wall`·`lim` 누락 | `P.book`은 좁은 폭(`clientWidth < 290`)에서 5호가로 줄어 위쪽 `lim`이 빠질 수 있음 | `.lf-stage`를 기준 폭(`baseW: 400`)으로 고정 렌더한 뒤 바깥만 `transform: scale` 축소하여 항상 10호가 유지 |
| `P.chart` 캔버스가 비어 보임 | `panels.js:164`에서 `el.clientWidth <= 0`이면 그리기를 건너뜀 | DOM 연결 뒤 `requestAnimationFrame`에서 `P.chart`를 호출하고, `ResizeObserver`에서도 폭 변화 시 다시 그림 |
| `MT.hts.window` 리스너 누수 | `hts-window.js:230`이 `window.addEventListener('resize', ...)`를 등록함 | `render.js`가 `win.close()`를 정리 함수로 반환하고, `view.js`가 `ResizeObserver`에서 `!wrap.isConnected` 감지 시 자동 호출 |
| 344px에서 번호표 글자가 너무 작아짐 | `pair`(`baseW: 620`)를 344px로 축소하면 `scale ≈ 0.52`가 되어 22px 배지가 11px로 줄어듦 | 배지(`.lf-n`)에만 `transform: scale(var(--lf-inv))` (`min(1.45, 1/scale)`)을 적용해 최소 16px 이상 가독성 유지 |
| `L0` 카드 3 문구와 `P.trades` 화면 차이 | 카드 3 줄 ②는 `"○초째 체결 없음"`을 언급하나 현재 `P.trades` 상단은 `체결강도`를 표시 | `trades:tempo` 영역을 가리켜 위치 혼선을 줄이고, 문구 동기화는 별도 정리 과제로 분리 |
| `L0` 카드 1의 `노란 줄 "벽"` 표현 | `panels.js:32`는 실제 호가창처럼 벽 줄 배경을 노랗게 칠하지 않고 잔량 막대로만 표시 | `data-spot="wall"`에 번호표와 호박색 테두리(`.lf-mk`)를 얹어 어느 줄이 큰 매도벽인지 바로 식별되게 함 |

---

## Claude 메모 (2026-12-21)
- **동의·한 것**: 실제 부품 고정 시드 그림, 줄 번호(step) 기준 번호표(가이드 ①②③과 같은 번호), 가이드 모드에서 읽는 줄 번호표만 밝힘, 기준 폭으로 그린 뒤 통째로 줄이기, 그림 안 누르기 막기(inert), L0 전용 장면(BOOK1: 벽+상한가 한 화면, TAPE: 체결 끊김 해설 + 같은 수량 프로그램 체결 + 증감 − 전환 — 기존 시나리오에서는 이 순간이 안 나와서 새로 만듦).
- **바꾼 것**: 파일 3개(presets·render·view) 대신 2개(`fig-scenes.js` 장면, `fig-view.js` 상자). marks는 `[줄 번호, CSS 선택자]`(한 줄에 여러 곳 가능, 여러 요소는 합친 상자). 그림 위치는 카드 제목 아래 그대로 두되 **가이드 모드 좁은 화면은 그림을 위에 붙이고(sticky) 화면 높이 4할로 줄여** 읽는 줄을 그림 바로 아래로 스크롤, **넓은 카드(820px~)는 그림 왼쪽·글 오른쪽** — 휴대폰에서 그림과 줄이 한 화면에 안 들어오는 문제 때문. 한 번에 읽기에도 줄 번호를 붙이고 줄을 누르면 번호표가 밝아짐. 번호표가 겹치면 옆으로 비킴.
- **L0 글 고침** (화면과 어긋나 있던 것): 노란 줄 벽(지금은 칠하지 않음) · 양 끝 주문 칸 줄 추가 · 창 이름 · "○초째 체결 없음"(실제는 실시간 해설의 "체결이 ○초째 끊김") · 노란 말풍선(실제는 주황 테두리).
- **안 한 것(이번)**: 2단계 HTS·세팅 과정 카드 확장 — L0 반응을 보고 다음 묶음으로. ⑥ 띠(상한가 잠김 등)는 카드 1 그림에 없어(그 순간 띠가 빈칸) 카드 2 그림에서 짚음.

## Claude 메모 — v23 (2026-12-21, 2단계)
- **한 것**: §3.2 후보 중 19장. L5b 6장(배치·도형·수량·정정취소·거래소·공유그룹), H1·H2(4)·H3(2)·H4·H5(2)·H7(2), 리노 R7. 렌더러는 계획의 `render.js` 대신 장면 파일 `fig-scenes-hts.js` 하나.
- **바꾼 것**: `MT.hts.window` 리스너 정리는 ResizeObserver 감시 대신 만든 직후 `close()` (그림은 크기 따라 다시 그릴 필요가 없음, 줄 높이·수는 `hook.rh`·`hook.n`으로 고정). 듀얼 모니터는 기준 폭 700으로 나란히. R7은 `P.book` 매도 우위 장면을 새로 만듦(기존 시나리오에 그 순간이 없음).
- **안 한 것**: L3 [8282] 카드(글이 `<br>` 한 줄로 묶여 번호표 하나뿐 — 이미 HTS 훈련 링크가 있음), H6 방어형(배치도 'two'는 차트가 오른쪽이라 "왼쪽 큰 차트" 글과 어긋남), H7 ③ 종목 매매 동향(1대 배치도에 창이 없어 캡션으로).
