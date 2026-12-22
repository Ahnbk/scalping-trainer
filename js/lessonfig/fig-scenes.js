/* 배우기 카드의 "화면 그림" 장면: 실제 훈련 부품(js/sim/panels.js · order-book.js)을 고정 시드로 한 순간 멈춰 그린다.
   그림만 그리고 누르기는 막는다(fig-view.js가 inert). 장면마다 { w: 기준 폭, build(stage), late(stage) } — late는 붙인 뒤(폭이 생긴 뒤) 그릴 것(차트).
   계획서 docs/plans/v22_lesson_fig_plan.md */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);
  const P = () => MT.simPanels;

  // 시나리오를 t초까지 돌리며 실시간 해설도 모은다. act: { t초: (sim) => 매수·매도 }
  function run(spec, seed, t, act) {
    const sim = new MT.Sim(spec, seed), comment = MT.makeCommentator(sim), feed = [];
    const done = {};
    while (!sim.done && sim.t < t) {
      sim.step(); feed.push(...comment());
      for (const k in act || {}) if (!done[k] && sim.t >= +k) { done[k] = 1; act[k](sim); }
    }
    return { sim, feed };
  }
  const base = (id, seed) => { const x = MT.scenarioById(id); return x.build(seed, (x.variants || [])[0]); }; // 기본 변형(성공)으로 고정: 라벨이 레슨 글과 같게
  const scen = (id, seed) => base(id, seed).spec;
  // 그림용 주문 호가창(양 끝 색칠 칸): 주문은 나가지 않는다
  const noop = () => {};
  const fakeOb = (el, sim) => MT.orderBook({ el, sim, on: () => false, say: noop, buy: noop, sell: noop, restOpt: () => ({}), canRest: () => '그림', onRest: noop, onFill: noop, redraw: noop, onFrac: noop });
  const feedList = (spec, list) => h('ol', { class: 'feed' }, list.map((e) => h('li', { class: 'f-' + e.tone + (e.mine ? ' mine' : '') + (/끊김/.test(e.text) ? ' lf-gap' : '') }, [
    h('span', { class: 'f-t' }, [MT.simClock(spec, e.t).str]),
    h('span', { class: 'f-m' }, [e.tone === 'good' ? '▲' : e.tone === 'bad' ? '▼' : '•']),
    h('span', null, [e.who ? h('b', null, [e.who + ' ']) : null, e.text]),
  ])));

  // 상한가 근처에 매도벽이 있는 한 순간 (기준가 20,000 · 호가 50원 → 벽 5호가 위 · 상한 26,000 8호가 위)
  const BOOK1 = { duration: 60, clockStart: '09:31:05', clockScale: 1, trade: 'tgt', betWon: 10000000, stocks: { tgt: {
    name: '가온테크', role: '주문 종목', prev: 20000, startPct: 28.0, liqEok: 3, valueStart: 900, progStart: 20, progQty: 500,
    segs: [{ from: 0, to: 200, pct: 28.1, tempo: 6, buy: 0.6, size: 0.05, prog: 1, wall: { price: 25850, shares: 60000, eatFrom: 99, eatTo: 99 }, noise: 1 }] } } };

  // 체결이 활발하고 프로그램이 같은 수량으로 긁다가(▲500 · 6초마다) → 체결이 끊기고 프로그램이 돌아서 파는(▼1,000 · 4초마다) 장면
  const TAPE = { duration: 60, clockStart: '09:42:10', clockScale: 1, trade: 'tgt', betWon: 10000000, stocks: { tgt: {
    name: '한빛소재', role: '주문 종목', prev: 4000, startPct: 12, liqEok: 2.5, valueStart: 600, progStart: 15, progQty: 500,
    segs: [{ from: 0, to: 20, pct: 14, tempo: 8, buy: 0.68, size: 0.05, prog: 1.2, noise: 1 }, { from: 20, to: 200, pct: 13, tempo: 0, buy: 0.3, size: 0.05, prog: -1.5, noise: 0 }] } } };

  // 하락하던 종목의 호가가 매도 우위(총매도가 총매수의 2배 넘게)로 뒤집힌 순간, 위에 중간 덩어리 매도벽 (리노 R7)
  const R7 = { duration: 60, clockStart: '10:12:40', clockScale: 1, trade: 'tgt', betWon: 10000000, stocks: { tgt: {
    name: '다온바이오', role: '주문 종목', prev: 10000, startPct: -8, liqEok: 1.5, valueStart: 300, progStart: 0, progQty: 300,
    segs: [{ from: 0, to: 200, pct: -7.6, tempo: 4, buy: 0.6, size: 0.03, askMul: 1.2, bidMul: 0.9, wall: { price: 9290, shares: 30000, eatFrom: 99, eatTo: 99 }, noise: 1 }] } } };

  MT.lessonFigScenes = {
    _specs: { BOOK1, TAPE, R7 }, // 시험용 (tests/lessonfig-test.js)
    _run: run, // fig-scenes-hts.js · 시험이 같이 씀
    // 호가창 하나 (L0 카드 1)
    book: { w: 420, build(stage) {
      const { sim } = run(BOOK1, 11, 6);
      const el = h('section', { class: 'panel p-book' }); stage.append(el);
      P().book(el, sim.target(), { role: '주문 종목', trade: true, ob: fakeOb(el, sim), n: 10, key: 'tgt' });
    } },
    // 1등주 · 2등주 두 호가창 (L0 카드 2): 1등주가 상한가에 잠긴 순간
    pair: { w: 700, build(stage) {
      const spec = scen('pair', 7);
      let t = 15; for (; t < 60; t++) { if (run(spec, 7, t).sim.stocks.lead.status === 'locked') break; } // 잠긴 첫 순간
      const { sim } = run(spec, 7, t + 2);
      const lead = h('section', { class: 'panel p-book', 'data-panel': 'lead' }), tgt = h('section', { class: 'panel p-book', 'data-panel': 'book' });
      stage.append(h('div', { class: 'books n2' }, [lead, tgt]));
      stage._draw = () => { // 붙은 뒤 폭을 보고 그림 (실제 화면처럼 좁은 칸이면 등락률을 뺌)
        P().book(lead, sim.stocks.lead, { role: sim.stocks.lead.def.role || '보기', n: 8, key: 'lead' });
        P().book(tgt, sim.target(), { role: sim.target().def.role || '주문', trade: true, ob: fakeOb(tgt, sim), mate: lead, n: 8, key: 'tgt' });
      };
      stage._draw();
    }, late(stage) { stage._draw(); } },
    // 체결창 · 프로그램 · 실시간 해설 (L0 카드 3): 템포가 죽고 프로그램이 돌아서는 무렵
    tape: { w: 460, build(stage) {
      const spec = TAPE;
      const { sim, feed } = run(spec, 3, 31);
      const prog = h('section', { class: 'panel p-prog', 'data-panel': 'prog' }), trades = h('section', { class: 'panel p-trades', 'data-panel': 'trades' });
      const gap = feed.filter((e) => /끊김/.test(e.text)).slice(-1), rest = feed.filter((e) => !/끊김/.test(e.text)).slice(-2);
      stage.append(trades, prog, h('section', { class: 'panel p-feed', 'data-panel': 'feed' }, [h('div', { class: 'p-h' }, ['실시간 해설']), feedList(spec, rest.concat(gap).reverse())]));
      P().trades(trades, sim, sim.target()); P().prog(prog, sim.target(), sim);
    } },
    // 프로그램 창 하나 (HTS 세팅 H7 — 시간 · 현재가 · 순매수 · 증감 4열)
    prog: { w: 340, build(stage) {
      const { sim } = run(TAPE, 3, 31);
      const prog = h('section', { class: 'panel p-prog', 'data-panel': 'prog' }); stage.append(prog);
      P().prog(prog, sim.target(), sim);
    } },
    // 매도 우위로 뒤집힌 호가창 (리노 R7 총잔량 비율)
    ratio: { w: 420, build(stage) {
      const { sim } = run(R7, 5, 8);
      const el = h('section', { class: 'panel p-book' }); stage.append(el);
      P().book(el, sim.target(), { role: '주문 종목', trade: true, ob: fakeOb(el, sim), n: 10, key: 'tgt' });
    } },
    // 차트 · 보유 줄 · 버튼 (L0 카드 4): 산 뒤 절반 판 순간
    chart: { w: 460, build(stage) {
      const spec = scen('breakout', 7);
      const { sim } = run(spec, 7, 30, { 17: (s) => s.buy(spec.betWon), 27: (s) => s.sell(0.5, 'sellHalf') });
      stage._sim = sim;
      const chart = h('section', { class: 'panel p-chart', 'data-panel': 'chart' }, [MT.htsBar('chart', { note: sim.target().def.name }), h('p', { class: 'hw-n' }, ['점선 = 내가 그어 둔 기준선']), h('canvas', { 'aria-hidden': 'true' })]);
      const p = sim.pos, pl = sim.pnl(), first = sim.log.find((e) => e.type === 'buy');
      const sec = first ? MT.simClock(spec, sim.t).sec - MT.simClock(spec, first.t).sec : 0;
      const tile = (lab, val, cls, spot) => h('div', { class: 'ps ' + (cls || ''), 'data-spot': spot || null }, [h('span', { class: 'ps-l' }, [lab]), h('b', { class: 'ps-v' }, [val])]);
      const pos = h('div', { class: 'sim-pos', 'data-panel': 'pos' }, [
        tile('보유', MT.fmt(p.qty) + '주'), tile('평단', MT.fmt(p.avg) + '원', 'ps-opt'),
        h('div', { class: 'ps ps-pl ' + (pl.pct > 0.005 ? 'up' : pl.pct < -0.005 ? 'dn' : 'flat'), 'data-spot': 'pl' }, [h('span', { class: 'ps-l' }, ['손익']), h('b', { class: 'ps-v' }, [MT.arrow(pl.pct) + ' ' + MT.fmtPct(pl.pct)])]),
        tile('진입 뒤', (sec >= 60 ? Math.floor(sec / 60) + '분 ' : '') + (sec % 60) + '초', 'ps-time', 'elapsed'),
      ]);
      const acts = h('div', { class: 'sim-acts lf-acts' }, [['buy', '매수', 'buy'], ['sellHalf', '절반 매도', 'half'], ['sellAll', '전량 매도', 'sell']].map((x) => h('button', { type: 'button', class: 'btn ' + x[2], 'data-k': x[0], tabindex: -1 }, [x[1]])));
      stage.append(chart, pos, acts);
    }, late(stage) { const c = stage.querySelector('[data-panel=chart]'); if (c && stage._sim) P().chart(c, stage._sim, stage._sim.target()); } },
    // 가이드 말풍선 · 실시간 해설 (L0 카드 5): 짝꿍매매 실제 가이드 한 장
    guide: { w: 460, build(stage) {
      const b = base('pair', 7), gi = Math.max(0, b.guides.findIndex((x) => x.t >= 20 && x.act && x.why)), g = b.guides[gi]; // 해설이 몇 줄 쌓인 뒤의 가이드
      const { feed } = run(b.spec, 7, Math.max(2, Math.floor(g.t || 20)));
      const dock = h('div', { class: 'dock d-guide lf-dock' }, [
        h('div', { class: 'g-head' }, [h('span', { class: 'g-no' }, ['가이드 ' + (gi + 1) + '/' + b.guides.length]), h('span', null, [MT.simClock(b.spec, g.t || 20).str + ' · 멈춤'])]),
        h('p', { class: 'g-sit' }, [g.sit]),
        h('div', { class: 'g-look' }, [h('span', { class: 'g-lab' }, ['볼 곳']), h('span', null, [h('span', { class: 'mk-n s' }, ['①']), ' ' + (g.look || '')])]),
        h('details', { class: 'g-why', open: true }, [h('summary', null, ['왜 그런가요?']), h('p', null, [g.why])]),
        h('p', { class: 'g-act' }, [h('span', { class: 'g-lab' }, ['할 일']), g.act]),
      ]);
      stage.append(dock, h('section', { class: 'panel p-feed', 'data-panel': 'feed' }, [h('div', { class: 'p-h' }, ['실시간 해설 ', h('small', null, ['화면에서 바뀐 것과 그 뜻'])]), feedList(b.spec, feed.slice(-3).reverse())]));
    } },
  };
})(typeof window !== 'undefined' ? window : globalThis);
