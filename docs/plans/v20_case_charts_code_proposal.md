# v20 코드 초안: [과거 사례] 실제 차트 연동

이 문서는 `docs/plans/v20_case_charts_plan.md`를 구현하기 위한 파일별 코드 초안입니다. 기존 코드(`MT.h`, `MT.dailyChart`, `MT.lessonGuideCard`, `MT.leeno.realRules`)의 문체와 규약(IIFE, 파일 700줄 이하, `file://` 호환)을 그대로 따릅니다.

---

## 1. `js/scene/chart-daily.js` 확장안 (하위 호환 유지)

`o.dates`(날짜 배열)와 `o.realLabel`(커스텀 실제 차트 출처 문구) 두 옵션만 추가합니다. 기존 호출부는 수정하지 않습니다.

```js
// js/scene/chart-daily.js 핵심 변경 부분 (15~68줄)
const W = narrow ? 440 : 640, PH = narrow ? 300 : 240;
const VH = o.line ? 0 : narrow ? 64 : 56;
const DH = o.dates ? (narrow ? 22 : 18) : 0; // 날짜 눈금 여백
const PAD = 6, RIGHT = narrow ? 70 : 84;
// ...
const svg = el('svg', {
  viewBox: '0 0 ' + W + ' ' + (PH + VH + DH),
  class: 'dchart' + (narrow ? ' dc-n' : ''),
  role: 'img',
  'aria-label': o.label || '일봉 차트',
});
// ... (기존 가격 눈금 · 짚을 곳 · 이평선 · 봉 · 가로선 코드 유지)

// 날짜 눈금 3개 (시작 · 기준일 또는 중앙 · 끝)
if (o.dates && o.dates.length === bars.length) {
  const fmtD = (ds) => {
    if (!ds) return '';
    return narrow ? ds.slice(2, 7).replace('-', '.') : ds; // 344px: '18.12', 데스크톱: '2018-12-11'
  };
  const mid = o.keyIdx != null && o.keyIdx > from + 3 && o.keyIdx < end - 3 ? o.keyIdx : Math.floor((from + end) / 2);
  const ticks = [
    [from, 'start', 2],
    [mid, 'middle', X(mid)],
    [end, 'end', W - RIGHT - 2],
  ];
  ticks.forEach(([idx, anchor, x]) => {
    const t = el('text', { x: x.toFixed(1), y: PH + VH + DH - 3, class: 'dc-ax dc-dt', 'text-anchor': anchor }, svg);
    t.textContent = fmtD(o.dates[idx]);
  });
}

// 범례 (realLabel 우선, 없으면 기존 문구 유지)
const realText = o.realLabel || (o.real ? '과거 실제 차트 · 종목·날짜 가림' : null);
const leg = MT.h('div', { class: 'dc-leg' },
  mas.map((n) => MT.h('span', null, [MT.h('i', { style: 'background:' + (MA_COLOR[n] || '#999') }), n + (o.unit || '일') + '선']))
    .concat([MT.h('span', { class: 'muted' }, [o.line ? '선 = 매일 종가' : o.unit === '주' ? '봉 하나 = 1주 · 아래 = 거래량' : '빨강 = 오른 날 · 파랑 = 내린 날 · 아래 = 거래량'])])
    .concat(realText ? [MT.h('span', { class: 'dc-real' }, [realText])] : [])
);
```

---

## 2. `js/leeno/case-charts-view.js` (신규, `index.html`에 포함)

초기 화면에는 이 경량 뷰어(~4KB)만 싣고, 실제 시세 자료(`js/leeno/case-charts.js`)는 `[과거 사례]` 카드를 처음 열 때 1회만 동적 로드합니다.

```js
/* 레슨 [과거 사례] 실제 차트 뷰어 + 지연 로더.
   case-charts.js는 index.html에 미리 싣지 않고 카드가 열릴 때 1회만 불러온다. */
(function (root) {
  const MT = root.MT = root.MT || {};
  const L = MT.leeno = MT.leeno || {};
  const h = (...a) => MT.h(...a);

  let state = 0; // 0: 미로드, 1: 로딩중, 2: 완료, 3: 실패
  const waiters = [];

  MT.loadCaseCharts = function (cb) {
    if (L.caseCharts) { state = 2; cb(true); return; }
    if (state === 3) { cb(false); return; }
    waiters.push(cb);
    if (state === 1) return;
    state = 1;
    const s = document.createElement('script');
    s.src = 'js/leeno/case-charts.js?v=20';
    s.onload = () => { state = L.caseCharts ? 2 : 3; while (waiters.length) waiters.shift()(state === 2); };
    s.onerror = () => { state = 3; while (waiters.length) waiters.shift()(false); };
    document.head.append(s);
  };

  // 숫자 배열 [[o,h,l,c,v], ...] → MT.dailyChart용 봉 객체 배열
  function unpackBars(raw) {
    return raw.map((x) => ({ o: x[0], h: x[1], l: x[2], c: x[3], v: x[4] }));
  }

  // 카드에 붙는 사례 차트 상자: { el, setStep(stepIdx) }
  MT.caseChartBox = function (card) {
    const items = card.cases || []; // [{ id, label, step }]
    if (!items.length) return null;
    const wrap = h('div', { class: 'lc-cases' });
    const chips = h('div', { class: 'lc-chips', role: 'tablist', 'aria-label': '과거 사례 종목 고르기' });
    const stage = h('div', { class: 'lc-stage' }, [h('p', { class: 'muted small' }, ['실제 차트 불러오는 중...'])]);
    MT.put(wrap, chips, stage);

    let activeId = items[0].id;
    let activeSpot = null;
    let loaded = false;

    const btns = {};
    items.forEach((it) => {
      const b = h('button', {
        type: 'button',
        class: 'lc-chip',
        role: 'tab',
        'aria-selected': 'false',
        onclick: () => { activeId = it.id; activeSpot = null; render(); },
      }, [it.label]);
      btns[it.id] = b;
      chips.append(b);
    });

    function highlightSpot(rootEl, spot) {
      rootEl.querySelectorAll('.sc-hl').forEach((x) => x.classList.remove('sc-hl'));
      if (!spot) return;
      rootEl.querySelectorAll('[data-spot="' + spot + '"]').forEach((x) => x.classList.add('sc-hl'));
    }

    function render() {
      Object.keys(btns).forEach((id) => {
        const on = id === activeId;
        btns[id].classList.toggle('on', on);
        btns[id].setAttribute('aria-selected', String(on));
      });
      if (!loaded) return;
      const db = L.caseCharts || {};
      const rec = db[activeId];
      if (!rec) {
        stage.replaceChildren(h('p', { class: 'muted small' }, ['이 사례의 차트 자료가 아직 등록되지 않았습니다.']));
        return;
      }
      if (rec.status === 'out_of_range') {
        stage.replaceChildren(h('div', { class: 'lc-notice' }, [
          h('b', null, [rec.name + ' (' + rec.code + ')']),
          h('p', null, [rec.note || '2014년 이전 구간이라 네이버 일봉 자료 범위 밖입니다.']),
        ]));
        return;
      }
      const bars = unpackBars(rec.bars);
      const head = h('div', { class: 'lc-head' }, [
        h('b', null, [rec.name + (rec.alias ? ' (' + rec.alias + ')' : '')]),
        h('span', { class: 'lc-code' }, [rec.code]),
        h('span', { class: 'lc-span' }, [rec.from + ' ~ ' + rec.to]),
        rec.keyLabel ? h('span', { class: 'lc-key' }, [rec.keyLabel]) : null,
      ]);
      const metaChips = (rec.chips || []).length
        ? h('div', { class: 'sc-chips' }, rec.chips.map((x) => h('span', { class: 'sc-chip' + (x.cls ? ' ' + x.cls : '') }, [x.text])))
        : null;
      const chart = MT.dailyChart(bars, {
        show: rec.show,
        upto: rec.upto != null ? rec.upto : bars.length - 1,
        mas: rec.mas || [5, 20, 60],
        lines: rec.lines || [],
        spots: rec.spots || {},
        unit: rec.unit || '일',
        dates: rec.dates,
        keyIdx: rec.keyIdx,
        label: rec.name + ' 실제 ' + (rec.unit === '주' ? '주봉' : '일봉') + ' 차트 (' + rec.from + '~' + rec.to + ')',
        realLabel: '실제 차트 · 수정주가 · 네이버 금융',
      });
      const foot = h('div', { class: 'lc-foot' }, [
        rec.note ? h('p', { class: 'lc-note' }, [rec.note]) : null,
        rec.intraday ? h('div', { class: 'lc-limit' }, [
          h('span', null, ['※ 일봉 문맥 참고용입니다. 장중 호가·분봉 흐름은 훈련 화면에서 연습하십시오. ']),
          rec.trainHref ? h('a', { href: rec.trainHref }, ['해당 훈련 열기 →']) : null,
        ]) : null,
      ]);
      stage.replaceChildren(head, metaChips, chart, foot);
      highlightSpot(chart, activeSpot || rec.focusSpot);
    }

    function setStep(stepIdx) {
      const hit = items.find((it) => it.step === stepIdx);
      if (hit) {
        activeId = hit.id;
        activeSpot = hit.spot || null;
        render();
      } else if (stepIdx === 0) {
        activeSpot = null;
        render();
      }
    }

    MT.loadCaseCharts((ok) => {
      loaded = true;
      if (!ok) {
        stage.replaceChildren(h('p', { class: 'muted small' }, ['차트 자료를 불러오지 못했습니다. (글로 계속 읽을 수 있습니다)']));
        return;
      }
      render();
    });

    return { el: wrap, setStep };
  };
})(typeof window !== 'undefined' ? window : globalThis);
```

---

## 3. `js/lesson-guide.js` · `js/lessons.js` 연동 초안

차트 영역(`.lc-cases`)을 `body` 바깥 형제 요소로 붙여 `MT.lessonSteps(body)`의 번호 붙이기와 흐림 효과에서 완전히 격리합니다.

```js
// js/lesson-guide.js (56~78줄 수정안)
MT.lessonGuideCard = function (box, c, q, onDone, key) {
  const body = h('div', { class: 'lc-body lg-on', html: c.b });
  const caseBox = c.cases && MT.caseChartBox ? MT.caseChartBox(c) : null;
  const card = h('section', { class: 'lcard' + (c.opinion ? ' opinion' : '') }, [
    h('h2', null, [c.t, c.tip ? MT.tipBtn(c.tip) : null]),
    body,
    caseBox ? caseBox.el : null, // body 바깥 → MT.lessonSteps 영향 없음
  ]);
  MT.put(box, card);
  const steps = MT.lessonSteps(body);
  // ...
  function paint(scroll) {
    steps.forEach((e, i) => { e.classList.toggle('past', i < cur); e.classList.toggle('cur', i === cur); e.classList.toggle('todo', i > cur); e.classList.remove('again'); });
    lab.textContent = steps.length ? num(cur) + ' ' + (cur + 1) + ' / ' + steps.length + '줄' : '';
    prev.disabled = cur === 0;
    next.textContent = cur < steps.length - 1 ? '다음 줄 ▶' : q ? '바로 확인 ▶' : '다음 카드 ▶';
    if (caseBox) caseBox.setStep(cur); // 현재 줄에 맞는 사례 차트·강조 구간으로 전환
    if (scroll && steps[cur] && steps[cur].scrollIntoView) steps[cur].scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
```

```js
// js/lessons.js (51~58줄, '한 번에 읽기' 모드 수정안)
const c = L.cards[i];
const body = h('div', { class: 'lc-body', html: c.b });
const caseBox = c.cases && MT.caseChartBox ? MT.caseChartBox(c) : null;
MT.put(box, h('section', { class: 'lcard' + (c.opinion ? ' opinion' : '') }, [
  h('h2', null, [c.t, c.tip ? MT.tipBtn(c.tip) : null]),
  body,
  caseBox ? caseBox.el : null,
]), /* ... 기존 이전/다음 버튼 유지 */);
```

---

## 4. `js/leeno/lessons-data.js` 카드 메타 예시 (R4 · R5 · R7)

카드 본문 HTML(`b`)은 건드리지 않고, `cases` 배열만 추가합니다. `step`은 `MT.lessonSteps(body)`가 만드는 0-based 줄 번호입니다(0 = `<p>`, 1~N = 각 `<li>`).

```js
// R4 [과거 사례] 카드 (49줄)
{ t: '[과거 사례] 스마트머니 2패턴 · 매집음봉 · 준-스마트머니', caseCard: true,
  cases: [
    { id: 'r4-ananti',     label: '아난티 · 패턴A',     step: 1, spot: 'base' },
    { id: 'r4-winix',      label: '위닉스 · 패턴A',     step: 1, spot: 'pull' },
    { id: 'r4-hanjinkal',  label: '한진칼 · 패턴B',     step: 2, spot: 'pull' },
    { id: 'r4-wingyip',    label: '윙입푸드 · 패턴B',   step: 2, spot: 'pull' },
    { id: 'r4-dongsung',   label: '동성제약 · 패턴B',   step: 2, spot: 'pull' },
    { id: 'r4-samick',     label: '삼익악기 · 매집음봉', step: 3, spot: 'base' },
    { id: 'r4-megamd',     label: '메가엠디 · 대장',    step: 3, spot: 'base' },
    { id: 'r4-megastudy',  label: '메가스터디 · 후발',  step: 3, spot: 'pull' },
  ],
  b: '...' },

// R5 [과거 사례] 카드 (62줄)
{ t: '[과거 사례] 역사적 거래량 · 주도주 소멸 · 산 3개', caseCard: true,
  cases: [
    { id: 'r5-dongjin',    label: '동진쎄미켐 · 거래량', step: 1, spot: 'base' },
    { id: 'r5-winix',      label: '위닉스 · 거래량',     step: 1, spot: 'base' },
    { id: 'r5-celltrion',  label: '셀트리온 · 주봉20',   step: 2, spot: 'cut' },
    { id: 'r5-hyelev',     label: '현대엘리베이터 · 산3', step: 3, spot: 'pull' },
    { id: 'r5-hhi',        label: '현대중공업 · 산3',    step: 3, spot: 'pull' },
  ],
  b: '...' },

// R7 [과거 사례] 카드 (86줄)
{ t: '[과거 사례] 호가창 비율 변질과 저점 매수벽 함정', caseCard: true,
  cases: [
    { id: 'r7-asianaidt',  label: '아시아나IDT · 조정 문맥', step: 1, spot: 'pull' },
  ],
  b: '...' },
```

---

## 5. `js/leeno/case-charts.js` 데이터 스키마 예시 (자동 생성 산출물)

```js
/* 자동 생성: node tools/build_case_charts.js — 레슨 [과거 사례] 실제 시세 (수정주가 · 네이버 금융).
   손으로 고치지 않는다. 훈련용 real-bars.js(무종목·무날짜)와 완전 분리. */
(function (root) {
  const L = root.MT.leeno = root.MT.leeno || {};
  L.caseCharts = {
    'r4-ananti': {
      name: '아난티',
      alias: null,          // 사명 변경 시 예: '현 HD한국조선해양'
      code: '025980',
      unit: '일',           // '일' | '주'
      from: '2018-11-15',   // 화면 표시 구간 시작일
      to: '2019-04-30',     // 화면 표시 구간 끝일
      keyIdx: 82,           // bars 배열 내 기준봉 위치
      keyLabel: '기준봉 2018-12-11',
      ruleKey: 'l-smart:A', // 검증에 쓴 규칙 키
      ruleIdx: 135,         // rule(bars, ruleIdx) 검증 위치
      show: 95,             // 화면에 그릴 봉 수 (앞쪽은 60일선 준비 봉)
      mas: [5, 20, 60],
      lines: [
        { price: 12500, label: '기준봉 종가', spot: 'base' },
      ],
      spots: {
        base: [82, 82],
        pull: [120, 138],
      },
      focusSpot: 'base',
      intraday: false,
      trainHref: null,
      chips: [],            // 예: R10 서암기계공업 [{ text: '당일 코스피 -1.5%', cls: 'dn' }, { text: '종목 +6.2%', cls: 'up' }]
      note: '2018-12-11 대량 거래 장대양봉 이후 가파른 상승을 거친 뒤 기준봉 부근까지 깊은 조정이 나왔습니다.',
      dates: ['2018-08-20', '...'], // bars와 같은 길이
      bars: [[9500, 9700, 9400, 9600, 123400], /* ... */],
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
```

---

## 6. `css/leeno.css` 추가 스타일 (폴드 커버 344px · 다크 모드 포함)

```css
/* [과거 사례] 실제 차트 뷰어 */
.lc-cases { margin-top: 12px; padding-top: 10px; border-top: 1px dashed var(--line); }
.lc-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
.lc-chip {
  min-height: 36px; padding: 4px 10px; border: 1px solid var(--line); border-radius: 999px;
  background: var(--card, #fff); color: var(--ink); font: inherit; font-size: 13px; font-weight: 600;
  cursor: pointer; line-height: 1.3;
}
.lc-chip.on { background: #fef3e2; border-color: #b45309; color: #92400e; font-weight: 700; }
.lc-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 8px; margin-bottom: 6px; font-size: 14px; overflow-wrap: anywhere; }
.lc-code { font-size: 12px; color: var(--ink2); font-variant-numeric: tabular-nums; }
.lc-span { font-size: 12px; color: var(--ink2); }
.lc-key { font-size: 12px; font-weight: 700; color: #b45309; background: #fef3e2; padding: 1px 6px; border-radius: 4px; }
.lc-foot { margin-top: 6px; font-size: 13px; line-height: 1.5; overflow-wrap: anywhere; }
.lc-note { margin: 0 0 4px; color: var(--ink2); }
.lc-limit { padding: 6px 8px; border-radius: 6px; background: #f8fafc; border-left: 3px solid #64748b; font-size: 12.5px; color: var(--ink2); }
.lc-limit a { font-weight: 700; white-space: nowrap; }
.lc-notice { padding: 10px 12px; border-radius: 8px; background: #f8fafc; border: 1px solid var(--line); font-size: 13.5px; }
.dc-dt { font-size: 11px; }
.dchart.dc-n .dc-dt { font-size: 14px; }
html[data-theme="dark"] .lc-chip { background: var(--card); border-color: var(--line); color: var(--ink); }
html[data-theme="dark"] .lc-chip.on { background: #3b2610; border-color: #f59e0b; color: #fde68a; }
html[data-theme="dark"] .lc-key { background: #3b2610; color: #fbbf24; }
html[data-theme="dark"] .lc-limit, html[data-theme="dark"] .lc-notice { background: #141c28; border-color: var(--line); }
```

---

## 7. `tools/build_case_charts.js` 골격 (수집 · 규칙 검증 · 생성)

```js
/* 사례 차트 생성기: node tools/build_case_charts.js
   1) 네이버 금융 일봉(수정주가, 2014~현재)을 종목당 1회 호출해 tools/cache/case_raw.json에 캐시
   2) 각 사례의 후보 기간 안에서 real-rules.js 또는 사례 보조 규칙을 돌려 실제 모양 검증
   3) 통과한 사례만 js/leeno/case-charts.js로 출력, 불일치 사례는 콘솔 리포트 출력 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'js', 'leeno', 'case-charts.js');

// real-rules.js를 VM으로 로드해 훈련과 동일한 규칙 함수 재사용
const ctx = { Math, console }; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'core.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'leeno', 'real-rules.js'), 'utf8'), ctx);
const RR = ctx.MT.leeno.realRules;
const H = ctx.MT.leeno.realHelpers;

// 사례 전용 보조 규칙 (real-rules.js에 없는 매집음봉 · 갭 · 지수역행 등)
const CASE_RULES = {
  'case:accBear'(b, t) { // 대량거래 음봉 출현 후 장기 상승 확인
    if (t < 25 || t + 60 >= b.length) return null;
    const x = b[t];
    if (!(x.c < x.o && x.v >= H.avgV(b, t, 20) * 4)) return null;
    const futHi = H.maxH(b, t + 20, Math.min(b.length - 1, t + 240));
    return futHi >= x.c * 1.4 ? { k: t } : null;
  },
  'case:openGap'(b, t) { // 시가갭 ≥ +4%
    if (t < 20) return null;
    return b[t].o / b[t - 1].c - 1 >= 0.04 ? { k: t } : null;
  },
  'case:prevHigh'(b, t) { // 60일 전고점 돌파 시도 + 거래량 2배
    if (t < 60) return null;
    const prevH = H.maxH(b, t - 60, t - 1);
    return b[t].h >= prevH && b[t].v >= H.avgV(b, t, 20) * 2 ? { k: t } : null;
  },
  'case:decouple'(b, t, kospiMap) { // 지수 ≤ -1% 하락일, 종목 ≥ +3% 양봉
    const kd = kospiMap[b[t].date];
    if (kd == null || kd > -0.01) return null;
    return b[t].c / b[t - 1].c - 1 >= 0.03 && b[t].c > b[t].o && b[t].v >= H.avgV(b, t, 20) * 2 ? { k: t } : null;
  },
};

// 후보 기간 [winFrom, winTo] 안에서 규칙에 맞는 날짜를 탐색, 없으면 전체 기간 재탐색 리포트
function findMatch(bars, ruleKey, winFrom, winTo, extra) {
  const fn = RR[ruleKey] ? RR[ruleKey].rule : CASE_RULES[ruleKey];
  if (!fn) return null;
  const scan = (loDate, hiDate) => {
    const hits = [];
    for (let t = 25; t < bars.length; t++) {
      const ds = bars[t].date;
      if (loDate && ds < loDate) continue;
      if (hiDate && ds > hiDate) continue;
      const m = fn(bars, t, extra);
      if (m) hits.push({ t, k: m.k, date: ds });
    }
    return hits;
  };
  const inWin = scan(winFrom, winTo);
  if (inWin.length) return { status: 'ok', hit: inWin[0], all: inWin };
  const anywhere = scan('2014-01-01', '2021-12-31');
  return { status: 'mismatch', suggestions: anywhere.slice(0, 5) };
}
```

---

## 8. `tests/leeno-test.js` 추가 시험 초안

```js
// tests/leeno-test.js 끝에 추가: v20 [과거 사례] 실제 차트 무결성 · 규칙 일치 · 크기
const ccPath = path.join(ROOT, 'js/leeno/case-charts.js');
if (fs.existsSync(ccPath)) {
  const ccTxt = fs.readFileSync(ccPath, 'utf8');
  ok(ccTxt.length <= 180 * 1024, 'leeno: case-charts.js size <= 180KB', Math.round(ccTxt.length / 1024) + 'KB');
  const vm = require('vm');
  const ctx = { MT: { leeno: {} } }; ctx.globalThis = ctx;
  vm.runInNewContext(ccTxt, ctx);
  const CC = ctx.MT.leeno.caseCharts || {};
  const cErr = [];
  (L.lessons || []).forEach((l) => l.cards.forEach((c) => (c.cases || []).forEach((it) => {
    const rec = CC[it.id];
    if (!rec) { cErr.push('missing:' + it.id); return; }
    if (rec.status === 'out_of_range') return;
    if (!/^\d{6}$/.test(rec.code)) cErr.push(it.id + ':code');
    if (BAN.test(rec.note || '')) cErr.push(it.id + ':ban');
    if (!Array.isArray(rec.bars) || rec.bars.length !== (rec.dates || []).length) { cErr.push(it.id + ':len'); return; }
    const bars = rec.bars.map((x) => ({ o: x[0], h: x[1], l: x[2], c: x[3], v: x[4] }));
    for (let i = 0; i < bars.length; i++) {
      const x = bars[i];
      if (!(x.o > 0 && x.h >= Math.max(x.o, x.c) && x.l <= Math.min(x.o, x.c) && x.v > 0)) { cErr.push(it.id + ':bar#' + i); break; }
      if (i > 0 && !(rec.dates[i] > rec.dates[i - 1])) { cErr.push(it.id + ':date#' + i); break; }
    }
    const maxMa = Math.max(...(rec.mas || [20]));
    const showFrom = (rec.upto != null ? rec.upto : bars.length - 1) - (rec.show || 60) + 1;
    if (showFrom < maxMa - 1) cErr.push(it.id + ':maWarmup');
    if (rec.ruleKey && RR[rec.ruleKey] && rec.ruleIdx != null) {
      if (!RR[rec.ruleKey].rule(bars, rec.ruleIdx)) cErr.push(it.id + ':ruleFail:' + rec.ruleKey);
    }
  })));
  ok(!cErr.length, 'leeno: case charts valid and match rules', cErr.slice(0, 6).join(', '));
}
```
