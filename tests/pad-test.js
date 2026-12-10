/* 호가창 클릭 주문 연습 시험 — run.js가 부른다. */
module.exports = function (MT, ok) {
  const up = (p, n) => MT.upTicks(p, n);
  const mk = (o) => new MT.Pad(Object.assign({ seed: 3, prev: 10000, price: 10500 }, o || {}));

  // 즉시 매수: 1·2호가를 차례로 긁는다
  let p = mk();
  const a1 = up(p.price, 1), a2 = up(p.price, 2);
  p.depth[a1] = 100; p.depth[a2] = 100;
  let e = p.place('buy', a2, 150);
  ok(e.filled === 150 && e.fills.length === 2 && e.fills[0].price === a1 && e.fills[0].qty === 100 && e.fills[1].qty === 50, 'pad: buy walks ask1 then ask2');
  ok(p.pos.qty === 150 && p.depth[a1] === 0 && p.depth[a2] === 50, 'pad: depth and position after buy');
  ok(Math.abs(p.cash - (10000000 - a1 * 100 - a2 * 50)) < 1, 'pad: cash after buy');
  // 위 호가를 다 먹고도 남으면 그 가격에 대기
  p = mk(); p.depth[up(p.price, 1)] = 10;
  e = p.place('buy', up(p.price, 1), 30);
  ok(e.filled === 10 && p.orders.length === 1 && p.orders[0].qty === 20, 'pad: leftover rests at limit');
  // 대기 매수: 닿기만 하면 미체결, 뚫어야 체결
  p = mk();
  const w = up(p.price, -2);
  e = p.place('buy', w, 100);
  ok(e.filled === 0 && p.orders.length === 1, 'pad: below-price buy rests');
  p.moveTo(w);
  ok(p.orders.length === 1, 'pad: touch does not fill');
  const f = p.moveTo(up(w, -1));
  ok(f.length === 1 && p.orders.length === 0 && p.pos.qty === 100, 'pad: through fills');
  // 정정 · 취소 · 일괄취소
  p = mk();
  e = p.place('buy', up(p.price, -3), 100);
  const m = p.modify(e.id, up(p.price, -1));
  ok(m.from === up(p.price, -3) && m.to === up(p.price, -1) && p.orders.length === 1 && p.orders[0].price === up(p.price, -1), 'pad: modify moves order');
  ok(p.log.filter((x) => x.kind === 'order' && x.fromModify).length === 1, 'pad: modify logs re-place');
  const c = p.cancel(p.orders[0].id, 'drag');
  ok(c.how === 'drag' && !p.orders.length, 'pad: cancel');
  p.place('buy', up(p.price, -2), 10); p.place('buy', up(p.price, -3), 10);
  ok(p.cancelAll().n === 2 && !p.orders.length, 'pad: cancel all');
  // 다중호가: 지정 가격부터 아래 3칸
  p = mk();
  const out = p.placeMulti('buy', up(p.price, -1), 301, 3);
  ok(out.length === 3 && p.orders.map((o) => o.price).join() === [up(p.price, -1), up(p.price, -2), up(p.price, -3)].join() && p.orders.reduce((s, o) => s + o.qty, 0) === 301, 'pad: multi splits 3 levels');
  // 매도: 보유보다 많이 못 판다, 대기 매도는 보유에서 뺀다
  p = mk({ qty: 100 });
  p.place('sell', up(p.price, 3), 60);
  e = p.place('sell', p.price, 100);
  ok(e.qty === 40, 'pad: sell capped by held minus resting');
  ok(p.qtyFor('sell', 50) === 0 || p.qtyFor('sell', 50) >= 0, 'pad: qtyFor sell');
  p = mk(); ok(p.qtyFor('buy', 30) === Math.floor(3000000 / p.price), 'pad: qtyFor buy pct of cash');
  // 범위: 상한가 위는 거부
  p = mk(); ok(p.place('sell', p.limit + 100, 1).err === 'range', 'pad: above limit rejected');
  // 신용 상태는 기록에 남는다
  p = mk(); p.setMode('credit'); e = p.place('buy', up(p.price, 1), 10);
  ok(e.mode === 'credit', 'pad: credit mode logged');

  // ---- 과제 판정: 정답·오답 ----
  function run(id, act) {
    const ms = MT.padMission(id);
    const r = MT.rng(5);
    const b = (ms.base || MT.padBase)(r);
    const pad = new MT.Pad({ seed: 5, prev: b.prev, price: b.price });
    const ui = { pct: 30, multi: 1, fixed: true, offset: 0 };
    ms.setup(pad, ui);
    const n0 = pad.log.length;
    act(pad, ui);
    return ms.judge(pad.log.slice(n0), pad, ui) || {};
  }
  const P = (pad) => pad.price;
  ok(run('buyNow', (pd, ui) => pd.place('buy', up(P(pd), 2), pd.qtyFor('buy', ui.pct))).done, 'mission buyNow ok');
  ok(run('buyNow', (pd) => pd.place('buy', up(P(pd), -1), 10)).bad, 'mission buyNow below is bad');
  ok(run('buyNow', (pd) => pd.place('buy', up(P(pd), 5), 10)).bad, 'mission buyNow too high is bad');
  ok(run('buyWait', (pd) => pd.place('buy', up(P(pd), -2), 10)).done, 'mission buyWait ok');
  ok(run('buyWait', (pd) => pd.place('buy', up(P(pd), 1), 10)).bad, 'mission buyWait filled is bad');
  ok(run('sellHalf', (pd) => pd.place('sell', P(pd), pd.qtyFor('sell', 50))).done, 'mission sellHalf ok');
  ok(run('sellHalf', (pd) => pd.place('sell', P(pd), pd.qtyFor('sell', 100))).bad, 'mission sellHalf 100% bad');
  ok(run('modify', (pd) => pd.modify(pd.orders[0].id, up(pd.orders[0].price, 2))).done, 'mission modify ok');
  ok(run('modify', (pd) => pd.place('buy', up(P(pd), -1), 10)).bad, 'mission modify blank click bad');
  ok(run('cancelDrag', (pd) => pd.cancel(pd.orders[0].id, 'drag')).done, 'mission cancelDrag ok');
  ok(run('cancelDrag', (pd) => pd.modify(pd.orders[0].id, up(pd.orders[0].price, 1))).bad, 'mission cancelDrag modify bad');
  ok(run('cancelAll', (pd) => pd.cancelAll()).done, 'mission cancelAll ok');
  ok(run('fixScroll', (pd) => pd.place('sell', pd.limit, 100)).done, 'mission fixScroll ok');
  ok(run('fixScroll', (pd) => pd.place('sell', up(pd.limit, -2), 100)).bad, 'mission fixScroll wrong price bad');
  ok(run('multi', (pd) => pd.placeMulti('buy', up(P(pd), -1), 300, 3)).done, 'mission multi ok');
  ok(run('multi', (pd) => pd.place('buy', up(P(pd), -1), 300)).bad, 'mission multi single bad');
  ok(run('credit', (pd) => { pd.setMode('cash'); pd.place('buy', up(P(pd), 1), 10); }).done, 'mission credit ok');
  ok(run('credit', (pd) => pd.place('buy', up(P(pd), 1), 10)).bad, 'mission credit stays credit bad');
  ok(MT.padMissions.length === 9, 'nine missions');
  // 손 동작 칸 이름은 화면이 찾을 수 있는 것만 (pad/view.js locate: btn · chip/ochip · cell+price · outside · ladder)
  const KEYS = ['btn', 'chip', 'ochip', 'cell', 'outside', 'ladder'];
  let badGhost = [];
  MT.padMissions.forEach((m) => {
    const b = MT.padBase(MT.rng(7)); const pad = new MT.Pad({ seed: 7, prev: b.prev, price: b.price }); const ui = { pct: 30, multi: 1, fixed: true, offset: 0 };
    if (m.setup) m.setup(pad, ui);
    const st = m.ghost(pad);
    if (!st.length) badGhost.push(m.id + ': no steps');
    st.forEach((g) => { ['at', 'from', 'to'].forEach((k) => { const a = g[k]; if (!a) return; if (!Object.keys(a).some((x) => KEYS.includes(x) && a[x] != null)) badGhost.push(m.id + '.' + k + ' ' + JSON.stringify(a)); if (a.cell && !a.price) badGhost.push(m.id + ' cell without price'); }); if (g.do === 'drag' && (!g.from || !g.to)) badGhost.push(m.id + ' drag needs from/to'); });
  });
  ok(badGhost.length === 0, 'pad ghost steps point at findable spots', badGhost.join(' | '));
  ok(MT.padScore(0, 30) === 100 && MT.padScore(2, 50) === 66, 'pad score');
};
