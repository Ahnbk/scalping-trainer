# v14 코드 제안서: 2단계 힌트 개편 · 하루 실전 상황 8종 · 집중 연습 추이 그래프

기준: `scalping-trainer` v12.7 (`docs/plans/v14_plan.md`에 맞춘 단계별 코드 제안).
직접 확인한 줄 번호(`파일:줄`)만 적습니다. 확인하지 못한 경험적 수치는 `확인: 추정`으로 표시합니다.

---

## 1단계: 2단계(힌트 모드) 전수 수정

### 1-1. `js/sim/view.js` — 힌트 전용 렌더 · 초반 기본 힌트 · 재조회

- **바꿀 파일·함수·지금 줄**
  - `js/sim/view.js:44` (`top` 힌트 단추 초기화)
  - `js/sim/view.js:52` (상태 변수 `hintGi`, `hintsUsed`)
  - `js/sim/view.js:126` (`[data-act=hint]` 클릭 핸들러)
  - `js/sim/view.js:337-388` (`openGuide(i, view)`)
  - `js/sim/view.js:506` (`loop()` 내 `mode === 'hint'` 분기)

- **바꿀 내용 (핵심 diff)**
```js
// js/sim/view.js:44 — 시작부터 누를 수 있게 disabled 제거
- mode === 'hint' ? h('button', { class: 'btn small ghost sim-hint', 'data-act': 'hint', disabled: true, 'aria-label': '힌트 보기' }, ['💡 힌트']) : null,
+ mode === 'hint' ? h('button', { class: 'btn small ghost sim-hint', 'data-act': 'hint', 'aria-label': '힌트 보기' }, ['💡 힌트']) : null,

// js/sim/view.js:52 — 마지막 도달 가이드와 이미 센 가이드 기억 (같은 구간 재조회 시 중복 가산 방지)
- let marksNow = null, calcOn = null, pausedBefore = false, hintGi = -1, hintsUsed = 0;
+ let marksNow = null, calcOn = null, pausedBefore = false, hintGi = -1, lastHintGi = -1, hintsUsed = 0;
+ const hintCounted = {};

// js/sim/view.js:126 — 초반(hintGi < 0 && lastHintGi < 0)에는 기본 관찰 힌트(-1) 열기
if (mode === 'hint') top.querySelector('[data-act=hint]').onclick = (e) => {
  if (guideOn >= 0 || ended) return;
  const i = hintGi >= 0 ? hintGi : lastHintGi;
  if (i >= 0) {
    if (!hintCounted[i]) { hintCounted[i] = true; hintsUsed++; }
    hintGi = -1;
  } else if (!hintCounted.base) {
    hintCounted.base = true; hintsUsed++;
  }
  e.currentTarget.classList.remove('on');
  render();
  openHint(i);
};

// js/sim/view.js:506 — 새 가이드 도달 시 lastHintGi 갱신 + 반짝임(.on)만 켜기
else if (mode === 'hint') {
  const gi = MT.dueGuide(sim, built.guides, fired);
  if (gi >= 0) {
    fired[gi] = true; hintGi = gi; lastHintGi = gi;
    const hb = top.querySelector('[data-act=hint]');
    if (hb) hb.classList.add('on');
  }
}
```

- **힌트 전용 렌더 `openHint(i)` 추가 (`js/sim/view.js:336` 바로 앞)**
  - `g.act`, `bookSteps`, 결론형 `MT.thinkFor`, `g.why` 결말 문장을 **렌더하지 않습니다**.
  - 대신 `g.hint`(명시된 질문) 또는 `MT.hintPrompt(scen, g)`(볼 곳 기반 중립 질문 생성기) + 번호 마크(`showMarks`) + 접힌 `[이 훈련의 원칙 기준 ▼]`(`scen.watch`)만 보여 줍니다.
```js
// js/sim/view.js — 힌트 전용 질문 추출 (정답 행동 지시어 제거)
MT.hintPrompt = function (scen, g) {
  if (!g) return '아직 결정 시점이 아닙니다. 아래 원칙 기준의 첫 항목부터 화면에서 확인해 보십시오.';
  if (g.hint) return g.hint;
  const look = String(g.look || '화면의 ① 번호 지점');
  return '지금 ' + look + '에서 기준이 충족됐는지, 아니면 깨졌는지 확인해 보십시오.';
};

function openHint(i) {
  guideOn = i >= 0 ? i : 9999; // 루프 일시 정지용 센티넬
  const rawG = i >= 0 ? built.guides[i] : null;
  curG = rawG ? Object.assign({}, rawG, { wait: null }) : { wait: null };
  const marks = rawG ? guideMarks(rawG) : null;
  const looks = marks ? marks.filter((m) => m[1]) : [];
  const side = sideMode();
  dock.innerHTML = '';
  dock.className = 'dock d-guide d-hint' + (side ? ' in-side' : '');
  MT.put(dock, ...[
    h('div', { class: 'g-head' }, [
      h('span', { class: 'g-no' }, ['💡 힌트 (볼 곳 · 판단 질문)']),
      h('span', null, [MT.simClock(spec, sim.t).str + ' · 멈춤']),
    ]),
    h('p', { class: 'g-sit' }, [MT.hintPrompt(scen, rawG)]),
    looks.length ? h('div', { class: 'g-look' }, [
      h('span', { class: 'g-lab' }, ['볼 곳']),
      h('ol', { class: 'g-marks' }, looks.map((m) => h('li', null, [h('span', { class: 'mk-n s' }, [NUM[marks.indexOf(m)]]), m[1]]))),
    ]) : null,
    h('details', { class: 'g-why' }, [
      h('summary', null, ['원칙 기준 보기 (' + scen.watch.length + ')']),
      h('ul', null, scen.watch.map((w) => h('li', null, [h('b', null, [w[0]]), ' — ' + w[1]]))),
    ]),
    h('button', { class: 'btn small g-go', onclick: closeGuide }, ['닫고 계속 ▶']),
  ].filter(Boolean));
  dock.hidden = false;
  showCard(dock);
  showMarks(marks, true);
  dimOthers(marks);
}
```

### 1-2. `js/day/day-market.js` — 전날 15:30 장세 판단 2단계 힌트 단추 추가 (H11)

- **바꿀 파일·함수·지금 줄**: `js/day/day-market.js:37` (`D.closeView`)
```js
- const head = h('div', { class: 'dy-stage-h' }, [h('b', null, ['① 전날 15:30 · 오늘 장세 판단'])]);
+ const head = h('div', { class: 'dy-stage-h' }, [h('b', null, ['① 전날 15:30 · 오늘 장세 판단']),
+   L.n === 2 && MT.openMarketGuide ? h('button', { class: 'btn small ghost', onclick: () => { st.hints++; MT.openMarketGuide(); } }, ['💡 장세표 보기 (힌트)']) : null]);
```

### 1-3. 기존 대본 화면·문구 불일치 일괄 수정 (H3~H10, H12)

| 항목 | 파일:줄 | 바꿀 내용 요약 |
|---|---|---|
| **H3** | `js/sim/scen-day-extra.js:239, 631` | `look: '왼쪽 2등주 등락률과 체결 속도'` → `'왼쪽 2등주 등락률과 매도 잔량'`, `EXTRA_MARKS`의 `['trades:tempo', '체결 속도']` → `['lead:asks', '왼쪽 2등주 매도 잔량 소화']` (`EXTRA_THINK` 키도 동기화) |
| **H4** | `js/sim/scen-day-extra.js:116` | `sit: '갭상승 후 당일 시가와 전일 종가 사이(+2.3%)로 눌렸습니다.'` → `'갭상승 후 당일 시가 아래(전일 종가 사이)로 눌리는 중입니다.'` |
| **H5** | `js/sim/scen-day-extra.js:257-265` | `segs[2]`를 `{ from: 16, to: 24, pct: 21.5, ... }` + `{ from: 24, to: 200, pct: 21.0, ... }`로 분리, 가이드 시점을 `t: 22`로 조정해 화면과 문구 일치 |
| **H6** | `js/sim/scen-day-extra.js:345-355` | `sam.segs[1]`을 `{ from: 18, to: 24, pct: -2.2, ... }` + `{ from: 24, to: 200, pct: -2.8, ... }`로 분리해 `t: 22.5`에 삼성전자 실제 하락 표시 |
| **H7** | `js/sim/scen-day-extra.js:559-569` | `fut.segs[1]`을 `{ from: 18, to: 22.5, pct: -0.35, ... }` + `{ from: 22.5, to: 200, pct: -1.1, ... }`로 앞당겨 `t: 23`에 선물 실제 음전 표시 |
| **H8** | `js/sim/scen-day-extra.js:152-159` | `segs[4]`를 `{ from: 21, to: 27, pct: (9620 / prev - 1) * 100, ... }` + `{ from: 27, to: 200, pct: (9580 / prev - 1) * 100, ... }`로 압축하고 가이드 `t: 22` → `t: 25` |
| **H9** | `js/sim/scenarios.js:146-148, 158, 178, 228`, `js/sim/marks-map.js:24-29, 36` | `"벽" 줄` → `10,000원 매도 잔량 줄`, `노란 점선(벽)` → `차트의 기준선(노란 점선)`, `체결창 "○초째 체결 없음"` → `체결창의 체결 시각 간격 멈춤`, `체결 속도 "느림"` → `체결강도 둔화 · 붉은 체결 부재` (키 문자열을 `scenarios.js`·`marks-map.js`·`think-map.js`에서 함께 맞춤) |
| **H10** | `js/sim/scen-day-extra.js:474, 598, 650, 657` | `거래대금(8억)과 프로그램 ▼` → `얇은 거래대금(10억 미만)과 프로그램 ▼`, `거래대금(135억)과 느린 체결창` → `기준 미달 거래대금과 느린 체결창` |
| **H12** | `js/sim/scen-day-extra.js:625, 630, 672` | 미사용 `'벽 잔량 급감 + 붉은 체결'` 삭제(`scen-day-extra.js` 702→699줄 이하 달성), `:630` `'해제 시각'` → `'현재 시각 (VI 2분 경과)'` |

---

## 2단계: 새 실전 상황 8종 추가 (`js/sim/scen-day-extra2.js`) 및 `D.POOL`·도감 연결

### 2-1. 새 파일 `js/sim/scen-day-extra2.js` — 완전한 구현 예 1종 (`openbet:갭하락_시가돌파반등`)

`scen-day-extra.js:5-16`과 동일한 `extend(id, addVariants, infoMap, builder)` 패턴을 써서 기존 대본을 건드리지 않고 확장합니다.

```js
/* 하루 실전 확장 상황 2차 8종 (docs/plans/v14_plan.md).
   js/sim/scen-day-extra.js(700줄 한도)를 늘리지 않고 별도 파일에 둔다. */
(function (root) {
  const MT = root.MT;
  function extend(id, addVariants, infoMap, builder) {
    const sc = MT.scenarioById(id);
    if (!sc) return;
    const orig = sc.build.bind(sc);
    addVariants.forEach((v) => { if (sc.variants.indexOf(v) < 0) sc.variants.push(v); });
    if (MT.variantInfo && infoMap) MT.variantInfo[id] = Object.assign(MT.variantInfo[id] || {}, infoMap);
    sc.build = function (seed, v) {
      const r = MT.rng(seed);
      const picked = MT.pickVariant(r, sc.variants, v);
      if (addVariants.indexOf(picked) >= 0) return builder(seed, picked, r, sc);
      return orig(seed, picked);
    };
  }

  // 예시 1) openbet: 갭하락_시가돌파반등 (수익)
  extend('openbet', ['갭하락_시가돌파반등'], {
    '갭하락_시가돌파반등': ['수익', '−3.5% 갭하락 출발 → 개장 투매 멈춤 → 당일 시가 점선 돌파 진입 → 절반 익절 · 프로그램 ▼ 정리'],
  }, (seed, v, r) => {
    const [n1] = MT.scenNames(r);
    const prev = r.int(70, 160) * 100;
    const open = MT.roundTick(prev * 0.965);
    const X = 22; // 시가 돌파 시점
    const st = {
      name: n1, role: '주문 종목', prev: prev, startPct: -3.5, openPx: open,
      liqEok: 4.5, valueStart: 580, progStart: -12, progQty: 400,
      segs: [
        { from: 0, to: 10, pct: -5.4, tempo: 12, buy: 0.22, size: 0.3, prog: -2.2, status: '개장 갭하락 투매', why: '밤사이 미국 약세로 −3.5% 갭하락 출발 직후 투매가 이어집니다.' },
        { from: 10, to: 16, pct: -5.2, tempo: 4, buy: 0.52, size: 0.18, prog: 0.4, noise: 1, status: '투매 멈춤 · 저점 지지', why: '저점이 더 내려가지 않고 매도 템포가 줄어듭니다.' },
        { from: 16, to: X, pct: -3.7, tempo: 10, buy: 0.78, size: 0.28, prog: 2.8, status: '시가 쪽으로 반등' },
        { from: X, to: X + 3, jump: true, pct: -2.4, tempo: 14, buy: 0.88, size: 0.38, prog: 4.2, status: '당일 시가 돌파', why: '프로그램 매수와 함께 당일 시가 점선을 위로 돌파합니다.' },
        { from: X + 3, to: 52, pct: 0.6, tempo: 9, buy: 0.72, size: 0.32, prog: 2.5 },
        { from: 52, to: 56, pct: 0.4, tempo: 6, buy: 0.32, size: 0.3, prog: -3.5, status: '프로그램 매도 전환' },
        { from: 56, to: 200, pct: -1.8, tempo: 9, buy: 0.2, size: 0.35, prog: -4.2, bidMul: 0.6 },
      ],
    };
    return {
      variantName: v,
      guides: [
        { t: 3, target: 'chart', sit: '09:00 −3.5% 갭하락 출발 직후 추가 투매가 나옵니다.', look: '차트의 시가 점선 아래 투매 흐름', hint: '가격이 당일 시가 점선 아래로 계속 밀리는지, 저점이 멈추는지 확인해 보십시오.', why: '갭하락 초반 투매 중에는 받지 않습니다. 투매가 멈추고 당일 시가를 돌파하는지 기다립니다.', act: '지켜보십시오.' },
        { t: 13, target: 'chart', sit: '저점이 더 내려가지 않고 매도 체결이 줄었습니다.', look: '차트 저점 유지와 체결 둔화', hint: '저점이 멈췄습니다. 이제 어떤 기준선을 넘어야 진입 조건이 완성되나요?', why: '투매 멈춤은 준비 신호일 뿐입니다. 당일 시가 점선 돌파 + 프로그램 ▲가 진입 조건입니다.', act: '시가 점선을 보며 기다리십시오.' },
        { t: X + 0.25, target: 'chart', wait: 'buy', sit: '당일 시가 점선을 프로그램 매수와 함께 강하게 돌파했습니다!', look: '차트 시가 점선 돌파 + 프로그램 ▲', hint: '차트의 시가 점선과 프로그램 [0778] 증감이 동시에 기준을 넘었는지 확인해 보십시오.', why: '갭하락 종목이 당일 시가를 회복하면 저가 매수세가 우위에 섰다는 신호입니다. 손절선은 시가 바로 아래입니다.', act: '[매수]를 누르십시오.' },
        MT.halfGuide(1.5, ' 갭하락 시가 돌파 뒤 강한 반등입니다.'),
        { t: 53, target: 'prog', wait: 'sellAll', sit: '반등 뒤 프로그램 순매수가 매도로 돌아섰습니다.', look: '프로그램 [0778] 증감 −', hint: '프로그램 [0778] 맨 위 줄 증감 방향이 바뀌었는지 확인해 보십시오.', why: '반등을 밀던 수급이 빠지고 있으므로 남은 물량을 정리합니다.', act: '[전량 매도]를 누르십시오.' },
      ],
      checks: { entry: { from: X, to: X + 5, lateTo: X + 10 }, partial: { gain: 1.5 }, exit: { at: 53, within: 5, early: true, label: '프로그램 매도 전환' } },
      spec: { duration: 68, clockStart: '09:00:00', clockScale: 2, trade: 'tgt', betWon: 2e7, chartFirst: true, stocks: { tgt: st } },
    };
  });

  // ... 나머지 7종(표 참조) + EXTRA2_MARKS / EXTRA2_THINK / MT.temptRule 등록
})(typeof window !== 'undefined' ? window : globalThis);
```

### 2-2. 나머지 7종 핵심 설계 표 (`js/sim/scen-day-extra2.js`)

| `id:variant` | 시작 시각 · 길이 | 가격·수급 흐름 (`segs` 핵심) | 정답 행동 (`checks`) | 이유 (국내 장·HTS 근거) |
|---|---|---|---|---|
| `sangtta:상풀림후_재안착` | `09:35:00` · 75초 | `0~12s` +29.9% 잠김(`lockEok: 45→10`) → `12~20s` 일시 상풀림(+27.8%, `prog: -1.5`) → `20~26s` 붉은 체결+`prog: +4`로 +29.9% 재돌진(`capBelow`) → `26~75s` 재안착(`lockEok: 65→150`) | `entry: { from: 21, to: 26, lateTo: 29 }`, `hold: true` | 일시 상풀림 구간은 관망, 강한 매수세로 상한가 재안착 직행할 때 진입해 익일 갭을 노림 (잔량 50억↑ 기준은 앱 L9 `확인: 추정`). |
| `sangtta:거래대금부족_상따함정` | `09:50:00` · 45초 | `valueStart: 180`, `liqEok: 0.45`. `0~12s` +27%→+29.5% 접근 → `12~18s` 잠깐 잠김(`lockEok: 12→3`) → `18~45s` 상풀림 +22% 급락 | `noEntry: true` | 거래대금 500억 미만·매수 1~5호가 얇은 종목은 상한가에 닿아도 빠져나오기 어려움 (500억 기준은 앱 L4·L9 `확인: 추정`). |
| `nakju:장중속보급락_선물동반반등` | `10:15:00` · 95초 (`scale: 2`) | `fut`/`sam` +0.2% → `0~34s` 동반 수직 투매(`tgt` −16.5%) → `34~42s` 하락 VI → `42~56s` `fut`/`sam` 투매 멈춤·`prog: +22` 전환 + `tgt` 붉은 체결 반등(−11%) → `56~95s` 유지 | `entry: { from: 45, to: 54, lateTo: 62, needTag: 'small' }`, `partial: { gain: 1.5 }`, `endOk: true` | 장중 거시 속보 동반 투매 후 하락 VI(2분 단일가) 해제 + 형님주 바닥·프로그램 매수 확인 뒤 비중 20% 진입 (투매폭 −15~−20%는 책 12장 `확인: 추정`). |
| `pair:이미튄_2등주추격함정` | `09:24:00` · 48초 | `lead` +27%→`14s` 상한가 잠김(`lockEok: 80→130`). `tgt`(2등주)는 `0s`부터 이미 +24.2%, +25% 부근 매도벽에 막혀 `18~48s` +19.5%로 밀림(`prog: -3`) | `noEntry: true` | 1등주 상한가 순간 2등주가 이미 +24%까지 선반영돼 상한가(+30%) 여력이 좁음 → 추격 금지 (여력 기준은 책 8장 `확인: 추정`). |
| `breakout:정적VI직전_매물소화돌파` | `09:28:00` · 72초 (VI 구간 `scale: 8`) | `openPx ≈ prev`, 정적 VI 가격(+10%) 바로 아래 `wall`(+9.8%, 8만 주). `12~16s` 붉은 체결·`prog: +3.5`로 80% 소화 → `17~31s` 정적 VI 발동 → `31~52s` 해제 +12.6% 갭상승 → `52s` `prog: -4` 전환 | `entry: { from: 14, to: 17, lateTo: 20 }`, `partial: { gain: 2 }`, `exit: { at: 53, within: 5, early: true }` | KRX 정적 VI(직전 단일가 대비 ±10%, 2분 단일가) 직전 큰 매도벽이 실제 체결로 먹힐 때 진입 → 해제 갭상승 절반 익절 후 프로그램 매도 전환에 정리. |
| `tempt:오후장_손실만회유혹` | `14:10:00` · 42초 | `valueStart: 210`, `liqEok: 0.55`. `0~10s` +3%→+6.8% 반짝 슈팅 → `10~18s` 체결 끊김 → `18~42s` +1.5% 급락 | `noEntry: true` | 14시대 거래대금 부족 종목에 손실 만회 심리로 진입하는 뇌동(금지 `n8`/`n12`) 방어. |
| `jongga:15시25분_예상가허수취소` | `14:56:00` · 72초 (`15:20` 동시호가, `15:25` 급변, 익일 `09:00`) | `0~28s` 신고가 아래 강세(+7%) 분할 매수 → `28~36s` 동시호가 15:20~15:24 예상가 +7.8% 유지 → `36~42s` 15:25 허수 취소로 예상가 +3.6%(−3.5%↓)·`prog: -6` 급변 → 익일 09:00 −4.2% 갭하락 | `entry: { from: 5, to: 28, lateTo: 35 }`, `split: { by: 28 }`, `exit: { at: 39, within: 6, early: true }` | KRX 장 마감 동시호가(15:20~15:30) 마감 5분 전 허수 매수 취소로 예상체결가가 −3% 넘게 무너지면 15:30 체결 전 즉시 전량 매도. |

### 2-3. `js/day/day-run.js` · `js/day/day-data.js` · `index.html` 연결

- **바꿀 파일·지금 줄**:
  - `js/day/day-run.js:19` (`NONE_VAR`): `'sangtta:거래대금부족_상따함정': 1, 'pair:이미튄_2등주추격함정': 1` 추가.
  - `js/day/day-run.js:30-37` (`D.POOL`):
    - 장세 0: `['sangtta', '상풀림후_재안착']`, `['sangtta', '거래대금부족_상따함정']`, `['pair', '이미튄_2등주추격함정']`, `['breakout', '정적VI직전_매물소화돌파']`, `['vi', '대장VI']` 추가, `close`에 `'15시25분_예상가허수취소'` 추가.
    - 장세 1: `['breakout', '정적VI직전_매물소화돌파']`, `['strike', '정상']`, `['vi', '돌파실패']` 추가, `trap`에 `'오후장_손실만회유혹'`, `close`에 `'15시25분_예상가허수취소'` 추가.
    - 장세 2: `['sangtta', '상풀림후_재안착']`, `['sangtta', '거래대금부족_상따함정']`, `['pair', '이미튄_2등주추격함정']`, `['breakout', '정적VI직전_매물소화돌파']`, `['strike', '정상']`, `['vi', '대장VI']`, `['vi', '돌파실패']` 추가, `trap`에 `'오후장_손실만회유혹'`, `close`에 `'15시25분_예상가허수취소'` 추가.
    - 장세 3: `['nakju', '장중속보급락_선물동반반등']`, `['openbet', '갭하락_시가돌파반등']` 추가.
    - 장세 4: `['nakju', '장중속보급락_선물동반반등']`, `['openbet', '갭하락_시가돌파반등']` 추가.
    - 장세 5: `['sangtta', '거래대금부족_상따함정']` 추가, `trap`에 `'오후장_손실만회유혹'` 추가.
  - `js/day/day-data.js:186-243` (`D.CARD`): 새 8종의 신호 카드 문구 분기 추가(기법 이름 비노출 — 예: `sangtta:상풀림후_재안착`은 `'1등주 ○○가 +30%에 닿았다가 잠깐 풀린 뒤 다시 +29%로 치고 올라옵니다.'`).
  - `index.html:85` (`scen-day-extra.js` 바로 아래):
    `<script src="js/sim/scen-day-extra2.js?v=0"></script>` 추가.

---

## 3단계: 집중 연습(`drills`) 실력 추이 그래프

### 3-1. `js/day/day-run.js` — `avg` 저장 및 기법별 20건 보관

- **바꿀 파일·함수·지금 줄**: `js/day/day-run.js:252-257` (`D.recordDrill`)
```js
// js/day/day-run.js:252-257
D.MAX_DRILL_PER_TECH = 20; // 기법당 최근 20회 (6기법 × 20 = 최대 120건)
D.drillScore = (rec) => {
  if (!rec) return 0;
  if (typeof rec.avg === 'number') return rec.avg; // v14 신규 기록
  return rec.n ? Math.round(rec.ok / rec.n * 100) : 0; // 구형 기록 하위 호환
};
D.recordDrill = function (st) {
  const g = D.load(); learn(g, st);
  const rs = st.results.filter((x) => !x.skipped);
  const avg = rs.length ? Math.round(rs.reduce((a, x) => a + x.score.total, 0) / rs.length) : 0;
  const tech = st.day.drill;
  const rec = {
    at: Date.now(), tech: tech, lv: st.day.lv,
    ok: st.results.filter((x) => x.pick && x.pick.tech === x.tech).length,
    n: st.results.filter((x) => x.pick).length,
    avg: avg,
  };
  const all = (g.drills || []).concat([rec]);
  let extra = all.filter((x) => x.tech === tech).length - D.MAX_DRILL_PER_TECH;
  g.drills = extra > 0 ? all.filter((x) => !(x.tech === tech && extra-- > 0)) : all;
  D.save(g); return g;
};
```

### 3-2. 새 파일 `js/day/day-trend.js` — 추이 계산 · SVG 꺾은선 · 정렬 표

- **새 파일**: `js/day/day-trend.js` (약 165줄), `index.html:136` (`day-view.js` 바로 앞)에 `<script src="js/day/day-trend.js?v=0"></script>` 추가.
- **핵심 구조 (노드 시험 가능 계산 함수 + 화면 렌더 함수 분리)**:
```js
(function (root) {
  const MT = root.MT;
  const D = MT.day = MT.day || {};
  const h = (...a) => MT.h(...a);
  const techName = (k) => (D.TECH.find((x) => x[0] === k) || [k, k])[1].split(' — ')[0];
  const symOf = (s) => (s >= 80 ? '★' : s >= 50 ? '●' : '○');

  // 순수 계산 함수 (node 시험 대상): 기법별 최근 10회 추이
  D.trendSeries = function (g, tech, limit) {
    const N = limit || 10;
    const list = (g.drills || []).filter((x) => x.tech === tech).slice(-N);
    const scores = list.map((x) => D.drillScore(x));
    const last = scores.length ? scores[scores.length - 1] : null;
    const prev = scores.length >= 2 ? scores[scores.length - 2] : null;
    const delta = last != null && prev != null ? last - prev : null;
    const avg5 = scores.length ? Math.round(scores.slice(-5).reduce((a, b) => a + b, 0) / Math.min(5, scores.length)) : null;
    return { list: list, scores: scores, last: last, delta: delta, avg5: avg5,
      arrow: delta == null ? '–' : delta > 0 ? '▲' : delta < 0 ? '▼' : '–' };
  };

  function sparkSvg(scores) {
    const W = 280, H = 96, L = 24, R = 12, T = 12, B = 20;
    const xOf = (i) => scores.length === 1 ? (L + W - R) / 2 : L + i / (scores.length - 1) * (W - L - R);
    const yOf = (v) => T + (100 - Math.max(0, Math.min(100, v))) / 100 * (H - T - B);
    const y80 = yOf(80).toFixed(1);
    const pts = scores.map((v, i) => xOf(i).toFixed(1) + ',' + yOf(v).toFixed(1)).join(' ');
    const dots = scores.map((v, i) => {
      const cx = xOf(i).toFixed(1), cy = yOf(v).toFixed(1);
      const fill = v >= 80 ? '#16a34a' : v >= 50 ? '#d97706' : '#dc2626';
      return '<circle cx="' + cx + '" cy="' + cy + '" r="3.5" fill="' + fill + '"/>' +
        '<text x="' + cx + '" y="' + (H - 4) + '" text-anchor="middle" font-size="11" fill="#64748b">' + (i + 1) + '</text>';
    }).join('');
    return '<svg class="dy-tr-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="최근 ' + scores.length + '회 점수 추이">' +
      '<line x1="' + L + '" y1="' + y80 + '" x2="' + (W - R) + '" y2="' + y80 + '" stroke="#94a3b8" stroke-dasharray="4 3" stroke-width="1"/>' +
      '<text x="2" y="' + (+y80 + 4) + '" font-size="11" fill="#64748b">80</text>' +
      (scores.length > 1 ? '<polyline points="' + pts + '" fill="none" stroke="#1d4ed8" stroke-width="2.2"/>' : '') +
      dots + '</svg>';
  }

  D.trendBox = function (g) {
    const drills = g.drills || [];
    if (!drills.length) return null;
    const tip = '집중 연습(5판)의 기법별 점수 추이입니다. 점수가 높을수록 신호 알아보기·비중·매매 판단이 안정적입니다. 보통 80점 이상(★)을 목표로 보며, 하루 실전 실력표와 함께 확인합니다. 계산: 5판 평균 점수(예전 기록은 알아보기 정답률 환산).';
    let cur = drills[drills.length - 1].tech;
    const wrap = h('section', { class: 'dy-trend' });
    const chartBox = h('div', { class: 'dy-tr-chart' });
    const chips = h('div', { class: 'dy-chips', role: 'tablist', 'aria-label': '기법별 추이 고르기' });
    const drawChart = () => {
      chips.querySelectorAll('button').forEach((b) => {
        const on = b.dataset.t === cur;
        b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on));
      });
      const ts = D.trendSeries(g, cur, 10);
      if (!ts.scores.length) {
        D.fill(chartBox, h('p', { class: 'muted small' }, [techName(cur) + ' 집중 연습 기록이 아직 없습니다.']));
        return;
      }
      const dTxt = ts.delta == null ? '첫 기록' : ts.arrow + ' ' + (ts.delta > 0 ? '+' : ts.delta < 0 ? '−' : '') + Math.abs(ts.delta) + '점 (직전 대비)';
      const dCls = ts.delta > 0 ? 'up' : ts.delta < 0 ? 'dn' : '';
      D.fill(chartBox,
        h('div', { class: 'dy-tr-kpi' }, [
          h('b', null, [techName(cur) + ' 최근 ' + symOf(ts.last) + ' ' + ts.last + '점']),
          h('span', { class: 'dy-tr-d ' + dCls }, [dTxt]),
          h('span', { class: 'muted small' }, ['최근 5회 평균 ' + ts.avg5 + '점 · 기법당 최근 20회 보관']),
        ]),
        h('div', { class: 'dy-tr-plot', html: sparkSvg(ts.scores) }),
        h('p', { class: 'muted small' }, ['기준 점선 80점 · 기호: ★ 80+ · ● 50~79 · ○ 50 미만']));
    };
    D.TECH.forEach((t) => chips.append(h('button', { type: 'button', role: 'tab', class: 'chip dy-chip', 'data-t': t[0], onclick: () => { cur = t[0]; drawChart(); } }, [techName(t[0])])));
    // 표는 MT.sceneTable 사용 → 머리글 클릭 정렬 규칙 자동 준수
    const rows = D.TECH.map((t) => {
      const ts = D.trendSeries(g, t[0], 10);
      return { name: techName(t[0]), n: drills.filter((x) => x.tech === t[0]).length, last: ts.last, delta: ts.delta, avg5: ts.avg5,
        spark: ts.scores.length ? ts.scores.map(symOf).join('') : '–' };
    });
    const tbl = MT.sceneTable([
      { k: 'name', t: '기법' },
      { k: 'n', t: '횟수', num: true },
      { k: 'last', t: '최근 점수', num: true, fmt: (v) => symOf(v) + ' ' + v + '점' },
      { k: 'delta', t: '직전 대비', num: true, fmt: (v) => (v > 0 ? '▲ +' : v < 0 ? '▼ −' : '– ') + Math.abs(v) + '점', cls: MT.upDn },
      { k: 'avg5', t: '최근 5회 평균', num: true, fmt: (v) => v + '점' },
      { k: 'spark', t: '최근 추이', nosort: true },
    ], rows, { caption: '집중 연습 기법별 요약 (머리글을 누르면 정렬)' });
    drawChart();
    MT.put(wrap, h('div', { class: 'dy-stage-h' }, [h('h3', { style: 'margin:0' }, ['📈 집중 연습 실력 추이']), MT.tipBtn ? MT.tipBtn(tip) : null]), chips, chartBox, tbl);
    return wrap;
  };
})(typeof window !== 'undefined' ? window : globalThis);
```

### 3-3. `js/day/day-view.js` · `css/day.css` 연결

- **바꿀 파일·함수·지금 줄**:
  - `js/day/day-view.js:54` (`menu()`): `stats(g, avg, days)` 바로 아래에 `D.trendBox ? D.trendBox(g) : null,` 추가.
  - `js/day/day-view.js:69` (`D.statsBox()`): `return h('div', null, [stats(g, avg, days), D.trendBox ? D.trendBox(g) : null, codex(g), ...]);`로 연결 → 기록 탭(`#stats`)에서도 동일한 추이 그래프와 정렬 표가 표시됨.
  - `css/day.css:124` (파일 끝): `.dy-trend`, `.dy-tr-chart`, `.dy-tr-kpi`, `.dy-tr-plot`, `.dy-tr-svg`, `.dy-tr-d.up`/`.dn`, 다크 모드(`html[data-theme="dark"] .dy-trend`) 스타일 약 45줄 추가 (총 ~170줄).

---

## 4단계: 시험 (`tests/v14-test.js` · `tests/run.js`)

- **바꿀 파일·지금 줄**:
  - `tests/run.js:10` (`FILES` 배열): `'js/sim/scen-day-extra.js'` 뒤에 `'js/sim/scen-day-extra2.js'`, `'js/day/day-view.js'` 앞에 `'js/day/day-trend.js'` 추가.
  - `tests/run.js:217` (`require('./v12-test.js')(MT, ok);` 아래): `require('./v14-test.js')(MT, ok);` 추가.
- **새 파일 `tests/v14-test.js` 핵심 검증 항목**:
  1. 새 8종 등록 + `D.techOf` (`NONE_VAR` 2종 `'none'`) + 도감 79종 집계 확인.
  2. 2단계 힌트 정답 비노출 가드: 모든 `MT.scenarios` × `variants` × `guides`에 대해 `MT.hintPrompt(scen, g)`가 `/\[매수\]|\[절반 매도\]|\[전량 매도\]|누르십시오|사지 마십시오|관망이 정답/`를 포함하지 않음 + `view.js` 소스 가드(`openHint` 호출, `isHint`에서 `g.act` 미출력).
  3. H3(`leader:2등주역전상한가`) `lookMarks`에 `trades:tempo` 없음 + `day-market.js` `D.closeView` 2단계 힌트 단추 존재 확인.
  4. `D.recordDrill` `avg` 저장 + 기법당 20건 보관(타 기법 보존) + 구형 기록 `D.drillScore` 호환 + `D.trendSeries` `delta`/`arrow` 검증.
  5. 파일 줄 수 가드: `scen-day-extra.js`, `scen-day-extra2.js`, `day-trend.js` 모두 700줄 이하.
