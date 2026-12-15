/* HTS 호가주문창 시험 — run.js가 부른다. 공식 도움말의 동작과 같은지. */
module.exports = function (MT, ok) {
  const up = (p, n) => MT.upTicks(p, n), H = MT.hts;
  const mk = (o) => new H.Win(Object.assign({ seed: 5, prev: 48000, price: 49300 }, o || {}));
  let w = mk(), px = w.pad.price;

  // 수량: 주 · 금액 · 비율
  w.setQty(100, '만'); ok(w.qty('buy', px) === Math.floor(1000000 / px), 'hts: fixed amount to shares');
  w.setQty(100, '%'); ok(w.qty('buy', px) === Math.floor(10000000 / px), 'hts: 100% buy uses cash');
  ok(w.qty('sell', px) === 0, 'hts: 100% sell with nothing held = 0');

  // 다중호가: 칸마다 같은 수량 (10주 × 2호가 = 20주), 매수는 아래 · 매도는 위
  w = mk(); w.setQty(10, '주'); w.multi = { on: true, n: 2, gap: 1 };
  const b0 = up(px, -3); w.order('buy', b0);
  ok(w.pad.orders.length === 2 && w.pad.orders.every((o) => o.qty === 10), 'hts: multi puts full qty on each row');
  ok(w.pad.orders[0].price === b0 && w.pad.orders[1].price === up(b0, -1), 'hts: multi buy goes down');
  ok(w.log.filter((e) => e.k === 'multi')[0].total === 20, 'hts: multi total is n x qty');
  w = mk({ qty: 100 }); w.setQty(10, '주'); w.multi = { on: true, n: 3, gap: 2 }; w.order('sell', up(px, 2));
  ok(w.pad.orders.length === 3 && w.pad.orders[2].price === up(px, 6), 'hts: multi sell goes up by gap');

  // 시장가: 대기로 남지 않음 · NXT에는 없음
  w = mk(); w.setQty(50, '주'); let e = w.market('buy');
  ok(e.filled === 50 && w.pad.orders.length === 0 && w.pad.pos.qty === 50, 'hts: market buy fills, nothing rests');
  w.setEx('NXT'); ok(w.type !== '시장가주문' && w.market('buy').err === 'type' && w.pad.pos.qty === 50, 'hts: no market order on NXT');
  w.setEx('KRX'); w.type = '시장가주문'; w.setQty(100, '%'); e = w.market('sell'); ok(e.filled === 50 && w.pad.pos.qty === 0, 'hts: market sell 100%');

  // IOC · FOK
  w = mk(); const a1 = up(px, 1); w.pad.depth[a1] = 30; w.setQty(50, '주'); w.cond = 'IOC'; e = w.order('buy', a1)[0];
  ok(e.filled === 30 && e.dropped === 20 && !w.pad.orders.length, 'hts: IOC drops the rest');
  w = mk(); w.pad.depth[a1] = 30; w.setQty(50, '주'); w.cond = 'FOK'; e = w.order('buy', a1)[0];
  ok(e.filled === 0 && w.pad.pos.qty === 0 && !w.pad.orders.length, 'hts: FOK all or nothing');

  // 스탑: 바른 자리는 닿아야, 지난 자리는 다음 변동에 즉시 · 두 번 나가지 않음
  w = mk({ qty: 100 }); w.setQty(100, '%'); e = w.addStop('sell', up(px, -3)); ok(!e.wrong, 'hts: sell stop below price is right');
  w.move(up(px, -1)); ok(w.pad.pos.qty === 100 && w.stops.length === 1, 'hts: stop waits before trigger');
  w.move(up(px, -3)); ok(w.pad.pos.qty === 0 && w.stops.length === 0, 'hts: stop fires at trigger');
  w.move(up(px, -5)); ok(w.log.filter((x) => x.k === 'stopFire').length === 1, 'hts: stop fires only once');
  w = mk(); w.setQty(10, '주'); e = w.addStop('buy', up(px, -5)); ok(e.wrong, 'hts: buy stop below price flagged');
  w.move(up(px, 1)); ok(w.pad.pos.qty === 10, 'hts: wrong-side stop fires at next change');

  // 정정 · 일괄취소 · 예수금은 음수가 되지 않음
  w = mk(); w.setQty(10, '주'); w.order('buy', up(px, -2)); w.modify([w.pad.orders[0].id], up(px, -4));
  ok(w.pad.orders.length === 1 && w.pad.orders[0].price === up(px, -4), 'hts: modify moves the order');
  w.order('buy', up(px, -3)); w.cancelSide('buy', 'sum'); ok(!w.pad.orders.length, 'hts: cancel all buys');
  w.setQty(99999, '주'); w.market('buy'); ok(w.pad.cash >= 0, 'hts: cash never negative');

  w = mk(); w.setQty(100, '%'); w.order('buy', up(px, -1)); w.order('buy', up(px, -2)); w.move(up(px, -8));
  ok(w.pad.cash >= 0 && w.pad.pos.qty === Math.floor(10000000 / up(px, -1)), 'hts: resting buys reserve cash');

  // 줄: 현재가 한 줄 · 단위 묶음 · 중앙 정렬
  w = mk(); ok(w.rows(10).length === 20 && w.rows(10).filter((r) => r.cur).length === 1, 'hts: 20 rows one current');
  w.unit = 5; const r5 = w.rows(5); ok(r5[4].price === up(px, 5) && r5.filter((r) => r.cur).length === 1, 'hts: unit 5 groups ticks');
  ok(r5[4].qty === [1, 2, 3, 4, 5].reduce((a, k) => a + w.pad.depth[up(px, k)], 0), 'hts: unit 5 sums depth');
  w.unit = 1; w.move(up(px, 9)); ok(w.rows(5).every((r) => !r.cur), 'hts: price leaves view'); w.center(); ok(w.rows(5).some((r) => r.cur), 'hts: center brings it back');
  w.toggleAlert(up(w.pad.price, 1)); ok(w.move(up(w.pad.price, 2)).some((x) => x.k === 'alert'), 'hts: price alert fires');

  // 둘러보기 · 과제 자료
  ok(H.TOUR.length >= 20 && H.TOUR.every((s) => s.title && s.say && Array.isArray(s.at) && s.chapter) && H.CHAPTERS.every((c, i) => H.TOUR.some((s) => s.ch === i)), 'hts: tour steps complete');
  H.TOUR.concat(H.TASKS).forEach((s, i) => { const m = {}, x = H.newWin(i, s.pos); if (s.setup) s.setup(x, m); const t = typeof s.say === 'function' ? s.say(m) : s.say; if (/undefined|NaN/.test(t)) ok(false, 'hts: step text', s.title || s.id); });
  // 왼쪽(매도)·오른쪽(매수) 비교: 같은 줄에서 매수는 바로 체결, 매도는 대기. 주식 없이 왼쪽부터 누르면 안 됨
  const lr = H.TOUR.find((s) => /왼쪽 파랑/.test(s.title)), lw = H.newWin(3), lm = {}; lr.setup(lw, lm);
  ok(lr.check(lw.order('sell', lm.p)[0], lw, lm).bad, 'hts: left first needs shares');
  ok(lr.check(lw.order('buy', lm.p)[0], lw, lm).wait && lw.pad.pos.qty > 0, 'hts: right above price buys now');
  ok(lr.check(lw.order('sell', lm.p)[0], lw, lm).done && lw.pad.orders.length === 1 && lw.pad.pos.qty > 0, 'hts: left above price rests');
  lw.cancelSide('sell'); ok(lw.order('sell', lw.pad.price)[0].filled > 0 && lr.check(lw.order('buy', up(lw.pad.price, -1))[0], lw, lm).bad, 'hts: left at price sells now, right below rests');
  const bar = H.TASKS.find((s) => s.id === 'multi'), bw = H.newWin(1), bm = {}; bar.setup(bw, bm); bw.multi = { on: true, n: 3, gap: 1 };
  bw.order('buy', bm.p); ok(bar.check(bw.log[bw.log.length - 1], bw, bm).bad, 'hts: task catches 90 x 3'); bw.cancelSide('buy'); bw.setQty(30, '주'); bw.order('buy', bm.p); ok(bar.check(bw.log[bw.log.length - 1], bw, bm).done, 'hts: task accepts 30 x 3');
  // 실전 과제 9개: 바른 동작이면 통과, 엉뚱한 동작이면 통과하지 않음
  const DO = {
    amt: (x) => { x.setQty(100, '만'); x.order('buy', up(x.pad.price, 2)); }, rest: (x, m) => { x.setQty(100, '주'); x.order('buy', m.p); },
    move: (x, m) => x.modify([x.pad.orders[0].id], m.p), drop: (x) => x.cancel(x.pad.orders[0].id, 'drag'), out: (x) => { x.setQty(100, '%'); x.market('sell'); },
    multi: (x, m) => { x.multi = { on: true, n: 3, gap: 1 }; x.setQty(30, '주'); x.order('buy', m.p); }, stop: (x, m) => x.addStop('sell', m.p),
    nxt: (x, m) => { x.setEx('NXT'); x.order('buy', m.p); }, credit: (x, m) => { x.pad.setMode('cash'); x.order('buy', m.p); },
  };
  H.TASKS.forEach((t, i) => {
    const run = (act) => { const x = H.newWin(40 + i, t.pos), m = {}; if (t.setup) t.setup(x, m); x.log.length = 0; act(x, m); return x.log.map((ev) => t.check(ev, x, m)).filter(Boolean); };
    const good = run(DO[t.id]);
    ok(good.length && good[good.length - 1].done && !good.some((r) => r.bad), 'hts: task solvable ' + t.id, JSON.stringify(good));
    ok(!run((x) => { x.setQty(7, '주'); x.order('buy', up(x.pad.price, -9)); }).some((r) => r.done), 'hts: wrong action fails ' + t.id);
  });
  // 레슨 · 퀴즈: 증권사·프로그램 이름과 화면 번호를 쓰지 않음
  const les = MT.lessons.find((x) => x.id === 'L5b'), hq = MT.quizBank.filter((x) => x.tag === 'L5b');
  ok(les && MT.lessons[MT.lessons.indexOf(les) - 1].id === 'L5' && hq.length === 10 && hq.every((x) => x.opts[x.a]), 'hts: lesson after L5, 10 quizzes');
  ok(!/키움|영웅문|\[\d{4}\]/.test(JSON.stringify([les, hq, H.TOUR])), 'hts: no broker names or screen numbers');

  // 화면 연계
  const W = [{ id: 'a', group: 1, stock: 'X' }, { id: 'b', group: 1, stock: 'X' }, { id: 'c', group: 2, stock: 'Y' }, { id: 'd', group: 0, stock: 'Z' }];
  ok(H.linkPick(W, 'a', 'N').map((x) => x.stock).join('') === 'NNYZ', 'hts: link changes same group only');
  ok(H.linkPick(W, 'd', 'N').map((x) => x.stock).join('') === 'XXYN', 'hts: unlinked window changes alone');
};
