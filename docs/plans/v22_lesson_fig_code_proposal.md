# v22 코드 제안서: 배우기 카드 실제 훈련 화면 그림 + 번호표

## 1. 파일 구성 개요

| 구분 | 경로 | 역할 | 예상 줄 수 |
|---|---|---|---|
| 새 파일 | `js/lessonfig/presets.js` | 고정 시드 `Sim` 스펙·시점 실행·`hts.Win` 상태 생성 | ~160줄 |
| 새 파일 | `js/lessonfig/render.js` | `kind`별 부품 그리기(`book`, `pair`, `tape`, `chart`, `guide`, `hts`, `monitor`) · `findSpot` | ~220줄 |
| 새 파일 | `js/lessonfig/view.js` | `MT.lessonFigBox(card, opt)` · 축소 스케일 · 번호표 배치 · `setStep` | ~160줄 |
| 새 파일 | `css/lesson-fig.css` | 그림 틀 · 비례 축소 · 번호표(`.on`/`.dim`) · 다크 모드 | ~100줄 |
| 연결 수정 | `index.html` | CSS 1줄 · JS 3줄 추가 | +4줄 |
| 연결 수정 | `js/lesson-guide.js` | `MT.lessonFigBox` 생성·삽입 · `setStep` 연동 | +6줄 |
| 연결 수정 | `js/lessons.js` | 일반 모드 카드에 `MT.lessonFigBox` 삽입 | +2줄 |
| 데이터 수정 | `js/lessons-data.js` (1단계) | L0 카드 5장에 `fig` 속성 추가 | +15줄 |

---

## 2. 카드 데이터 형식 (`js/lessons-data.js` L0 예시)

`step`은 `MT.lessonSteps(body)`가 붙이는 **1-based 줄 번호(①=1, ②=2, …)**와 정확히 일치시킵니다.

```js
// scalping-trainer/js/lessons-data.js 8~12줄 (L0 카드 5장)
// 카드 1 (8줄)
fig: {
  kind: 'book', preset: 'l0-book',
  caption: '실제 훈련 호가창 예시입니다 (눌러도 주문되지 않습니다)',
  marks: [
    { step: 1, spot: 'asks' },
    { step: 2, spot: 'bids' },
    { step: 3, spot: 'cur' },
    { step: 4, spot: 'wall' },
    { step: 5, spot: 'lim' },
    { step: 6, spot: 'band' },
  ],
}

// 카드 2 (9줄)
fig: {
  kind: 'pair', preset: 'l0-pair',
  caption: '짝꿍매매 두 호가창 예시입니다',
  marks: [
    { step: 2, spot: 'lead:role' },
    { step: 3, spot: 'book:role' },
    { step: 4, spot: 'lead:band' },
  ],
}

// 카드 3 (10줄)
fig: {
  kind: 'tape', preset: 'l0-tape',
  caption: '체결창과 프로그램 [0778] 칸 예시입니다',
  marks: [
    { step: 1, spot: 'trades:tlist' },
    { step: 2, spot: 'trades:tempo' },
    { step: 3, spot: 'trades:progtr' },
    { step: 4, spot: 'prog:d5' },
  ],
}

// 카드 4 (11줄)
fig: {
  kind: 'chart', preset: 'l0-chart',
  caption: '차트·보유 줄·주문 버튼 예시입니다',
  marks: [
    { step: 1, spot: 'chart' },
    { step: 2, spot: 'pos' },
    { step: 3, spot: 'acts' },
  ],
}

// 카드 5 (12줄)
fig: {
  kind: 'guide', preset: 'l0-guide',
  caption: '가이드 말풍선과 실시간 해설 예시입니다',
  marks: [
    { step: 2, spot: 'g-sit' },
    { step: 3, spot: 'g-look' },
    { step: 4, spot: 'g-why' },
    { step: 5, spot: 'g-act' },
    { step: 6, spot: 'feed' },
  ],
}
```

---

## 3. 새 파일 골격

### 3.1 `scalping-trainer/js/lessonfig/presets.js`

```js
/* 배우기 카드 화면 그림용 고정 스냅샷 생성기 (같은 시드로 항상 같은 장면 재현) */
(function (root) {
  const MT = root.MT = root.MT || {};
  const LF = MT.lessonFig = MT.lessonFig || {};

  function runScen(id, variant, seed, atT, ops) {
    const scen = MT.scenarioById(id);
    const built = scen.build(seed, variant);
    const sim = new MT.Sim(built.spec, seed);
    if (ops) {
      let cur = 0;
      ops.forEach((op) => {
        if (op.t > cur) { sim.runTo(op.t); cur = op.t; }
        if (op.act === 'buy') sim.buy(op.won || null);
        if (op.act === 'sellHalf') sim.sell(0.5, 'sellHalf');
      });
    }
    if (sim.t < atT) sim.runTo(atT);
    return { sim: sim, spec: built.spec, built: built };
  }

  // L0 카드 1 전용: 매도·매수 잔량, 현재가, 큰 매도벽, 상한가, 상태 띠가 한 10호가 창에 모두 보이게 구성
  function l0Book() {
    const prev = 10000; // 상한가 13,000원 (호가 단위 10원 → 12,960원 출발이면 4호가 위가 상한가)
    const wallPx = 12980;
    const spec = {
      duration: 20, clockStart: '09:18:00', clockScale: 1, trade: 'tgt', betWon: 1e7,
      stocks: {
        tgt: {
          name: '한빛원전기술', role: '보기', prev: prev, startPct: 29.6, liqEok: 3,
          valueStart: 850, progStart: 25,
          segs: [{
            from: 0, to: 20, pct: 29.6, tempo: 5, buy: 0.7, size: 0.05, prog: 1, noise: 0,
            status: 'vi', vi: false, // 상태 띠는 auction 또는 vi로 표시
            wall: { price: wallPx, shares: 95000, eatFrom: 15, eatTo: 20, eatFrac: 0.1 },
          }],
        },
      },
    };
    const sim = new MT.Sim(spec, 101);
    sim.runTo(4);
    sim.target().status = 'vi'; // 위 상태 띠에 'VI 발동 · 2분 단일가'가 선명하게 보이도록 고정
    return { sim: sim, spec: spec };
  }

  LF.PRESETS = {
    'l0-book': l0Book,
    'l0-pair': () => runScen('pair', '성공', 202, 28),
    'l0-tape': () => runScen('pair', '성공', 202, 89),
    'l0-chart': () => runScen('breakout', '성공', 303, 52, [
      { t: 18, act: 'buy' },
      { t: 40, act: 'sellHalf' },
    ]),
    'l0-guide': () => ({
      clock: '09:21:56',
      sit: '1등주 상한가 안착! 매도 잔량이 사라지고 상한가에 매수 잔량이 쌓였습니다.',
      look: '1등주 호가창 맨 위 "상한가 잠김 · 잔량 62억"',
      why: '이것이 짝꿍매매의 유일한 진입 신호입니다. 2등주로 돈이 몰리기 전에 들어갑니다.',
      act: '2등주 [매수]를 누르십시오. (+2~3호가 지정가로 들어갑니다)',
      feeds: [
        { t: '09:21:56', tone: 'good', who: '1등주', text: '상한가 잠김 · 매수잔량 62억' },
        { t: '09:21:50', tone: 'good', who: '1등주', text: '상한가 바로 아래 매도벽 빠르게 소진' },
        { t: '09:21:42', tone: 'info', who: '2등주', text: '프로그램 순매수 +14.2억 유지' },
      ],
    }),
    // 2단계 확장용 (HTS 창 · 모니터)
    'hts-layout': () => ({ seed: 7, prev: 48000, price: 49300 }),
    'hts-marks': () => ({ seed: 7, prev: 48000, price: 49300, held: true, rest: true, alert: true }),
    'mon-one': () => ({ layout: 'one' }),
    'mon-two': () => ({ layout: 'two' }),
  };
})(typeof window !== 'undefined' ? window : globalThis);
```

### 3.2 `scalping-trainer/js/lessonfig/render.js`

```js
/* 배우기 카드 화면 그림: kind별 실제 훈련 부품 조립 및 spot 탐색 */
(function (root) {
  const MT = root.MT = root.MT || {};
  const LF = MT.lessonFig = MT.lessonFig || {};
  const h = (...a) => MT.h(...a);

  // 부품별 기준 폭(px): 컨테이너가 이보다 좁으면 view.js가 비례 축소한다
  LF.BASE_W = { book: 400, pair: 620, tape: 540, chart: 460, guide: 460, hts: 480, monitor: 560 };

  function renderPosSnapshot(sim, spec) {
    const p = sim.pos, pl = sim.pnl();
    const wonS = (pl.won >= 0 ? '+' : '−') + MT.fmt(Math.abs(Math.round(pl.won))) + '원';
    const tile = (lab, val, cls) => h('div', { class: 'ps ' + (cls || '') }, [h('span', { class: 'ps-l' }, [lab]), h('b', { class: 'ps-v' }, [val])]);
    return h('div', { class: 'sim-pos lf-pos', 'data-spot': 'pos' }, [
      tile('보유', MT.fmt(p.qty) + '주'),
      tile('평단', MT.fmt(Math.round(p.avg)) + '원'),
      h('div', { class: 'ps ps-pl ' + (pl.pct >= 0 ? 'up' : 'dn') }, [
        h('span', { class: 'ps-l' }, ['손익']),
        h('b', { class: 'ps-v' }, [MT.arrow(pl.pct) + ' ' + MT.fmtPct(pl.pct) + ' ', h('small', null, [wonS])]),
      ]),
      tile('진입 뒤', '34초', 'ps-time'),
    ]);
  }

  function renderActsSnapshot(name) {
    return h('div', { class: 'sim-acts lf-acts', 'data-spot': 'acts' }, [
      h('div', { class: 'acts-for' }, ['주문 종목: ', h('b', null, [name]), ' · 가상 계좌']),
      h('button', { type: 'button', class: 'btn buy', tabindex: '-1' }, ['매수']),
      h('button', { type: 'button', class: 'btn half', tabindex: '-1' }, ['절반 매도']),
      h('button', { type: 'button', class: 'btn sell', tabindex: '-1' }, ['전량 매도']),
    ]);
  }

  LF.render = function (stage, fig) {
    const P = MT.simPanels;
    const data = LF.PRESETS[fig.preset] ? LF.PRESETS[fig.preset]() : null;
    if (!data) return { draw: null, destroy: null };
    let draw = null, destroy = null;

    if (fig.kind === 'book') {
      const el = h('section', { class: 'panel p-book', 'data-panel': 'book' });
      stage.replaceChildren(el);
      P.book(el, data.sim.target(), { role: '보기', n: 5, hints: true, key: 'tgt' });
    } else if (fig.kind === 'pair') {
      const leadEl = h('section', { class: 'panel p-book', 'data-panel': 'lead' });
      const tgtEl = h('section', { class: 'panel p-book', 'data-panel': 'book' });
      const wrap = h('div', { class: 'books n2' }, [leadEl, tgtEl]);
      stage.replaceChildren(wrap);
      const lead = data.sim.stocks.lead, tgt = data.sim.target();
      P.book(leadEl, lead, { role: '1등주 · 보기', n: 5, hints: true, key: 'lead' });
      P.book(tgtEl, tgt, { role: '2등주 · 주문', trade: true, n: 5, hints: true, key: 'tgt' });
      const r1 = leadEl.querySelector('.role'); if (r1) r1.setAttribute('data-spot', 'role');
      const r2 = tgtEl.querySelector('.role'); if (r2) r2.setAttribute('data-spot', 'role');
    } else if (fig.kind === 'tape') {
      const trEl = h('section', { class: 'panel p-trades', 'data-panel': 'trades' });
      const pgEl = h('section', { class: 'panel p-prog', 'data-panel': 'prog' });
      stage.replaceChildren(h('div', { class: 'lf-two' }, [trEl, pgEl]));
      P.trades(trEl, data.sim, data.sim.target());
      P.prog(pgEl, data.sim.target(), data.sim);
    } else if (fig.kind === 'chart') {
      const chEl = h('section', { class: 'panel p-chart', 'data-panel': 'chart', 'data-spot': 'chart' }, [
        h('div', { class: 'p-h' }, ['가격 흐름 ', h('small', null, ['점선 = 기준선 · 빨간 점 = 매수 · 파란 점 = 매도'])]),
        h('canvas', { height: 120 }),
      ]);
      stage.replaceChildren(chEl, renderPosSnapshot(data.sim, data.spec), renderActsSnapshot(data.sim.target().def.name));
      draw = () => P.chart(chEl, data.sim, data.sim.target());
    } else if (fig.kind === 'guide') {
      const dock = h('div', { class: 'dock d-guide lf-dock' }, [
        h('div', { class: 'g-head' }, [h('span', { class: 'g-no' }, ['가이드 4/6']), h('span', null, [data.clock + ' · 멈춤'])]),
        h('p', { class: 'g-sit', 'data-spot': 'g-sit' }, [data.sit]),
        h('div', { class: 'g-look', 'data-spot': 'g-look' }, [h('span', { class: 'g-lab' }, ['볼 곳']), h('span', null, [data.look])]),
        h('div', { class: 'g-why', 'data-spot': 'g-why' }, [h('span', { class: 'g-lab' }, ['해설']), h('span', null, [data.why])]),
        h('p', { class: 'g-act', 'data-spot': 'g-act' }, [h('span', { class: 'g-lab' }, ['할 일']), data.act]),
      ]);
      const feed = h('section', { class: 'panel p-feed', 'data-spot': 'feed' }, [
        h('div', { class: 'p-h' }, ['실시간 해설 ', h('small', null, ['화면에서 바뀐 것과 그 뜻'])]),
        h('ol', { class: 'feed' }, data.feeds.map((f) => h('li', { class: 'f-' + f.tone }, [
          h('span', { class: 'f-t' }, [f.t]),
          h('span', { class: 'f-m' }, [f.tone === 'good' ? '▲' : '•']),
          h('span', null, [h('b', null, [f.who + ' ']), f.text]),
        ]))),
      ]);
      stage.replaceChildren(dock, feed);
    } else if (fig.kind === 'hts' && MT.hts && MT.hts.window) {
      const holder = h('div', { class: 'lf-hts' });
      stage.replaceChildren(holder);
      const win = new MT.hts.Win({ seed: data.seed, prev: data.prev, price: data.price, cash: 1e7 });
      win.setQty(10, '주');
      if (data.held) win.order('buy', MT.upTicks(data.price, 2));
      if (data.rest) win.order('buy', MT.upTicks(data.price, -2));
      if (data.alert) win.toggleAlert(MT.upTicks(data.price, 3));
      const ui = MT.hts.window(holder, { on: () => {} });
      ui.load(win, 0);
      destroy = () => ui.close();
    } else if (fig.kind === 'monitor' && MT.setup && MT.setup.monitor) {
      stage.replaceChildren(MT.setup.monitor(data.layout || 'one', {}));
    }
    return { draw: draw, destroy: destroy };
  };

  // 'panel:spot' | 'spot' | CSS 선택자(.hx-g 등) 모두 지원
  LF.findSpot = function (stage, addr) {
    if (!addr) return [];
    if (/^[.#\[]/.test(addr)) return [...stage.querySelectorAll(addr)];
    const parts = addr.split(':');
    const rootEl = parts.length > 1 ? stage.querySelector('[data-panel="' + parts[0] + '"]') : stage;
    const sp = parts.length > 1 ? parts[1] : parts[0];
    if (!rootEl) return [];
    const list = [...rootEl.querySelectorAll('[data-spot~="' + sp + '"]')];
    if (list.length) return list;
    const self = rootEl.matches('[data-spot~="' + sp + '"]') ? [rootEl] : [];
    return self;
  };
})(typeof window !== 'undefined' ? window : globalThis);
```

### 3.3 `scalping-trainer/js/lessonfig/view.js`

```js
/* 배우기 카드 화면 그림 상자: 비례 축소 + 번호표 오버레이 + 가이드 모드 setStep(cur) 연동 */
(function (root) {
  const MT = root.MT = root.MT || {};
  const LF = MT.lessonFig = MT.lessonFig || {};
  const h = (...a) => MT.h(...a);
  const NUM = '①②③④⑤⑥⑦⑧⑨⑩';
  const num = (step) => NUM[step - 1] || String(step);

  MT.lessonFigBox = function (card, opt) {
    const fig = card && card.fig;
    if (!fig || !LF.render) return null;
    opt = opt || {};
    const mode = opt.mode === 'guide' ? 'guide' : 'all';
    const baseW = fig.baseW || LF.BASE_W[fig.kind] || 440;

    const stage = h('div', { class: 'lf-stage lf-' + fig.kind, style: 'width:' + baseW + 'px' });
    const layer = h('div', { class: 'lf-layer', 'aria-hidden': 'true' });
    const inner = h('div', { class: 'lf-inner', style: 'width:' + baseW + 'px' }, [stage, layer]);
    const viewport = h('div', { class: 'lf-viewport', inert: '' }, [inner]);
    const cap = h('figcaption', { class: 'lf-cap' }, [fig.caption || '연습 화면 예시입니다 (눌러도 주문되지 않습니다)']);
    const wrap = h('figure', { class: 'lf-wrap', 'data-fig-kind': fig.kind, 'data-fig-preset': fig.preset || '' }, [cap, viewport]);

    const ctx = LF.render(stage, fig);
    let curStep = mode === 'guide' ? 1 : -1;
    let raf = 0;

    function layout() {
      if (!wrap.isConnected) { cleanup(); return; }
      const cw = viewport.clientWidth;
      if (cw <= 0) return;
      if (ctx.draw) ctx.draw();
      const s = Math.min(1, cw / baseW);
      const inv = Math.min(1.45, 1 / s);
      inner.style.transform = s < 1 ? 'scale(' + s.toFixed(4) + ')' : '';
      inner.style.setProperty('--lf-s', s.toFixed(4));
      inner.style.setProperty('--lf-inv', inv.toFixed(3));
      const sh = stage.offsetHeight;
      viewport.style.height = Math.ceil(sh * s) + 'px';
      placeMarks(s);
    }

    function placeMarks(s) {
      layer.innerHTML = '';
      const br = stage.getBoundingClientRect();
      if (!br.width) return;
      const marks = fig.marks || [];
      const hasActive = mode === 'guide' && curStep > 0 && marks.some((m) => m.step === curStep);
      marks.forEach((m) => {
        const els = LF.findSpot(stage, m.spot);
        if (!els.length) return;
        const rs = els.map((e) => e.getBoundingClientRect());
        // getBoundingClientRect는 scale 적용 뒤 값이므로 / s 로 스테이지 내부 좌표 복원
        const L = (Math.min(...rs.map((r) => r.left)) - br.left) / s;
        const T = (Math.min(...rs.map((r) => r.top)) - br.top) / s;
        const R = (Math.max(...rs.map((r) => r.right)) - br.left) / s;
        const B = (Math.max(...rs.map((r) => r.bottom)) - br.top) / s;
        const on = hasActive && m.step === curStep;
        const dim = hasActive && m.step !== curStep;
        const cls = 'lf-mk' + (on ? ' on' : dim ? ' dim' : '');
        const badge = h('span', { class: 'lf-n' }, [num(m.step)]);
        layer.append(h('div', {
          class: cls, 'data-step': m.step, 'data-spot-ref': m.spot,
          style: 'left:' + Math.max(0, L - 2) + 'px;top:' + Math.max(0, T - 2) + 'px;width:' + Math.max(16, R - L + 4) + 'px;height:' + Math.max(16, B - T + 4) + 'px',
        }, [badge]));
      });
    }

    function paintStep() {
      const marks = [...layer.querySelectorAll('.lf-mk')];
      if (!marks.length) return;
      const hasActive = mode === 'guide' && curStep > 0 && marks.some((e) => Number(e.dataset.step) === curStep);
      marks.forEach((e) => {
        const on = hasActive && Number(e.dataset.step) === curStep;
        e.classList.toggle('on', on);
        e.classList.toggle('dim', hasActive && !on);
      });
    }

    const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(layout); };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    if (ro) ro.observe(viewport);
    window.addEventListener('resize', schedule);
    schedule();

    function cleanup() {
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', schedule);
      if (ctx.destroy) ctx.destroy();
    }

    // 가이드 모드 연동: cur는 0-based (lesson-guide.js와 동일). -1이면 전체 균등 표시
    wrap.setStep = function (cur) {
      curStep = cur >= 0 ? cur + 1 : -1;
      paintStep();
    };
    wrap.destroy = cleanup;
    return wrap;
  };
})(typeof window !== 'undefined' ? window : globalThis);
```

### 3.4 `scalping-trainer/css/lesson-fig.css`

```css
/* 배우기 카드 실제 훈련 화면 그림 + 번호표 (v22) */
.lf-wrap { margin: 10px 0 14px; padding: 10px; border: 1px solid var(--line); border-radius: 12px; background: var(--bg); overflow: hidden; }
.lf-cap { font-size: 13px; font-weight: 700; color: var(--muted); margin: 0 0 8px; }
.lf-viewport { position: relative; width: 100%; overflow: hidden; pointer-events: none; user-select: none; }
.lf-inner { position: relative; transform-origin: top left; }
.lf-stage { position: relative; }
.lf-stage .cb { display: none; } /* 그림 안 계산 보기(ⓘ) 단추는 숨김 */
.lf-two { display: grid; grid-template-columns: 1fr 1.15fr; gap: 8px; align-items: start; }
.lf-pos { margin-top: 8px; }
.lf-acts { position: static; margin-top: 8px; box-shadow: none; }
.lf-dock { max-height: none; overflow: visible; margin-bottom: 8px; }
.lf-dock::after { display: none; }

/* 번호표 레이어 */
.lf-layer { position: absolute; inset: 0; pointer-events: none; z-index: 10; }
.lf-mk { position: absolute; border: 2px solid var(--coach, #f59e0b); border-radius: 6px; background: rgba(245, 158, 11, .08); transition: opacity .18s, box-shadow .18s, border-color .18s; }
.lf-mk .lf-n { position: absolute; left: -10px; top: -10px; min-width: 22px; height: 22px; padding: 0 4px; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; background: #f59e0b; color: #1d1300; font-weight: 800; font-size: 14px; line-height: 1; box-shadow: 0 1px 4px rgba(0, 0, 0, .28); transform-origin: top left; transform: scale(var(--lf-inv, 1)); }
.lf-mk.dim { opacity: .28; }
.lf-mk.on { opacity: 1; z-index: 5; border-width: 2.5px; border-color: #ea580c; background: rgba(249, 115, 22, .14); box-shadow: 0 0 0 3px rgba(249, 115, 22, .25); animation: lf-pulse 1.5s ease-in-out infinite; }
.lf-mk.on .lf-n { background: #ea580c; color: #fff; }
@keyframes lf-pulse { 50% { box-shadow: 0 0 0 6px rgba(249, 115, 22, .35); } }
@media (prefers-reduced-motion: reduce) { .lf-mk, .lf-mk.on { animation: none; transition: none; } }

/* 다크 모드 */
html[data-theme="dark"] .lf-wrap { background: #121822; border-color: var(--line); }
html[data-theme="dark"] .lf-mk { background: rgba(251, 191, 36, .12); }
html[data-theme="dark"] .lf-mk.on { background: rgba(249, 115, 22, .22); border-color: #fb923c; }
```

---

## 4. 기존 파일 연결 위치 (최소 변경)

### 4.1 `scalping-trainer/index.html`
- **CSS (30줄 근처, `lesson-guide.css` 아래)**:
  ```html
  <link rel="stylesheet" href="css/lesson-fig.css">
  ```
- **JS (82줄 근처, `lesson-guide.js` 아래)**:
  ```html
  <script src="js/lessonfig/presets.js"></script>
  <script src="js/lessonfig/render.js"></script>
  <script src="js/lessonfig/view.js"></script>
  ```

### 4.2 `scalping-trainer/js/lesson-guide.js`
- **54~58줄 (`MT.lessonGuideCard` 안)**:
  ```js
  const fig = c.fig && MT.lessonFigBox ? MT.lessonFigBox(c, { mode: 'guide' }) : null;
  const cases = c.cases && MT.caseChartBox ? MT.caseChartBox(c) : null;
  const card = h('section', { class: 'lcard' }, [
    h('h2', null, [c.t, c.tip ? MT.tipBtn(c.tip) : null]),
    fig,
    body,
    MT.lessonMore ? MT.lessonMore(c) : null,
    cases,
  ]);
  ```
- **72줄 (`paint()` 안)**:
  ```js
  if (fig && fig.setStep) fig.setStep(cur);
  ```
- **84줄 (`finish()` 안)** 및 **108줄 (오답 `again` 강조 직후)**:
  ```js
  if (fig && fig.setStep) fig.setStep(-1); // finish(): 확인 문제 단계에서 전체 번호표 고르게 표시
  // 오답 시:
  if (bi >= 0 && bs >= 2 && fig && fig.setStep) fig.setStep(bi);
  ```

### 4.3 `scalping-trainer/js/lessons.js`
- **70~73줄 (일반 모드 카드 그리기)**:
  ```js
  const fig = c.fig && MT.lessonFigBox ? MT.lessonFigBox(c, { mode: 'all' }) : null;
  MT.put(box, h('section', { class: 'lcard' + (c.opinion ? ' opinion' : '') }, [
    h('h2', null, [c.t, c.tip ? MT.tipBtn(c.tip) : null]),
    fig,
    body,
    MT.lessonMore(c),
    c.cases && MT.caseChartBox ? MT.caseChartBox(c) : null,
  ]), ...);
  ```
