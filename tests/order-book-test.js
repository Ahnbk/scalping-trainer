// 주문 호가창 통일 · 걸어 두기 (js/sim/resting.js, js/sim/order-book.js)
const fs = require('fs'), path = require('path');
module.exports = function (MT, ok) {
  const rd = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
  const up = MT.upTicks;
  const mk = (segs, o) => new MT.Sim(Object.assign({ duration: 60, trade: 'tgt', stocks: { tgt: { name: 't', prev: 10000, startPct: 2, segs: segs } } }, o), 5);
  const flat = [{ from: 0, to: 60, pct: 2, noise: 0 }];
  // 걸기: 바로 체결될 자리는 받지 않고, 수량은 금액·비율대로
  let s = mk(flat), p = s.target().price;
  ok(s.rest('buy', up(p, 1), { won: 1e6 }).err === 'cross' && s.rest('sell', up(p, 2), { frac: 1 }).err === 'noQty' && s.rest('buy', s.target().limit + 100, {}).err === 'range', 'rest: refuses crossing, no shares, out of range');
  const o = s.rest('buy', p, { won: 1e6 }); ok(o.qty === Math.floor(1e6 / p) && s.resting('buy').length === 1 && !s.log.length, 'rest: buy rests at current price, nothing logged');
  s.step(); ok(!s.checkRest().length, 'rest: price equal does not fill a buy');
  s.target().price = up(p, -1); const f = s.checkRest(); ok(f.length === 1 && f[0].price === p && s.pos.qty === o.qty && s.pos.avg === p && s.log[0].type === 'buy', 'rest: buy fills when price goes through');
  // 매도: 겹쳐 팔기 막기
  const a = s.rest('sell', up(p, 3), { frac: 0.5 }), b = s.rest('sell', up(p, 5), { frac: 1 });
  ok(a.qty + b.qty === s.pos.qty && s.rest('sell', up(p, 6), { frac: 1 }).err === 'allRest', 'rest: never rests more than held');
  s.target().price = up(p, 3); const g = s.checkRest(); ok(g.length === 1 && g[0].type === 'sellHalf' && g[0].ret > 0 && s.pos.qty === b.qty, 'rest: sell fills at its price');
  const e = s.sellNow(1, 'sellAll'); ok(e && e.freed === 1 && s.pos.qty === 0 && !s.resting().length, 'rest: market sell takes back resting sells first');
  // 전량이 걸린 채 체결되면 sellAll, 보유 0
  s = mk(flat, { startPosition: true }); p = s.target().price; s.rest('sell', up(p, 1), { frac: 1 }); s.target().price = up(p, 4);
  const h = s.checkRest(); ok(h[0].type === 'sellAll' && h[0].price === up(p, 1) && !s.pos.qty && s.pos.realized !== 0, 'rest: full resting sell empties position');
  // VI 중 체결 안 됨 · 상한가 잠김이면 매수는 안 되고 매도는 됨
  s = mk(flat, { startPosition: true }); p = s.target().price; s.rest('sell', up(p, 2), { frac: 1 }); s.rest('buy', p, {});
  s.target().status = 'vi'; s.target().price = up(p, 5); ok(!s.checkRest().length, 'rest: no fill during VI');
  s.target().status = 'locked'; s.target().price = s.target().limit; const k = s.checkRest(); ok(k.length === 1 && k[0].type === 'sellAll' && s.resting('buy').length === 1, 'rest: limit-up fills sells only');
  // 정정 · 취소
  s = mk(flat); p = s.target().price; const m = s.rest('buy', up(p, -4), { won: 1e6, tag: 'small' });
  ok(s.modifyRest(m.id, up(p, -2)).to === up(p, -2) && s.resting()[0].price === up(p, -2) && s.modifyRest(m.id, up(p, -2)).same, 'rest: modify moves the order');
  const x = s.modifyRest(m.id, up(p, 3)); ok(x.fill && x.fill.price === up(p, 1) && x.fill.tag === 'small' && !s.resting().length, 'rest: modify across the price fills at best ask');
  s.rest('buy', up(p, -1), {}); s.rest('buy', up(p, -2), {}); ok(s.cancelSide('buy').length === 2 && !s.resting().length && s.cancelRest(99) === null, 'rest: cancel side');
  // 대기 주문이 없으면 시장·손익이 예전과 같다 (모든 훈련)
  let same = true;
  MT.scenarios.forEach((sc) => { const run = (chk) => { const z = new MT.Sim(sc.build(11).spec, 11); let i = 0; while (!z.done) { z.step(); if (chk) z.checkRest(); if (++i === 60) z.buy(); if (i === 120) { if (chk) z.sellNow(0.5); else z.sell(0.5); } if (i === 160) { if (chk) z.sellNow(1); else z.sell(1); } } const pl = z.pnl(); return JSON.stringify([pl, z.log.map((q) => [q.t, q.type, q.price, q.qty]), z.target().price]); }; if (run(true) !== run(false)) same = false; });
  ok(same, 'rest: without resting orders every sim is unchanged');
  // 화면 연결: 주문은 끝 칸에서만, 예전 방식 파일은 없음
  const view = rd('js/sim/view.js'), game = rd('js/game/pair-view.js'), ob = rd('js/sim/order-book.js'), pan = rd('js/sim/panels.js'), html = rd('index.html'), pad = rd('js/pad/view.js'), css = rd('css/order-book.css');
  ok(!/book-click/.test(html) && !fs.existsSync(path.join(__dirname, '..', 'js/sim/book-click.js')) && html.indexOf('js/sim/resting.js') > html.indexOf('js/sim/engine.js') && html.indexOf('js/sim/order-book.js') < html.indexOf('js/sim/view.js'), 'order book files loaded in order');
  ok(/MT\.orderBook\(/.test(view) && /MT\.orderBook\(/.test(game) && /ob: ob/.test(view) && /ob: ob/.test(game), 'sim and game share one order book');
  ok(/closest\('\.z'\)/.test(ob) && /양쪽 끝 색칠된 칸/.test(ob) && /양쪽 끝 색칠된 칸/.test(pad), 'orders leave only from the coloured edge cells');
  ok(/ob\.busy\(\)\) return/.test(pan), 'book does not move while pressing');
  ok(/#cfe0f5/.test(css) && /#f8d3d3/.test(css) && /#cfe0f5/.test(rd('css/hts.css')) && /#cfe0f5/.test(rd('css/pad.css')), 'same blue and pink everywhere');
};
