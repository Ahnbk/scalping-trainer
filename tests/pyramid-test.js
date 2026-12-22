/* 돌파매매 1차 탐색 → 2차 불타기: 채점 · 금액 · 안내 글이 화면과 맞는지 */
module.exports = function (MT, ok) {
  const scen = MT.scenarioById('breakout');
  // plan: [[시각, 'probe' | 'add' | null | 'sell'], ...]
  const play = (v, plan, seed) => {
    const b = scen.build(seed || 5, v), sim = new MT.Sim(b.spec, seed || 5), O = MT.buyOptsFor(scen, b.spec.betWon, b.spec.betWon), q = plan.slice();
    while (!sim.done) { sim.step(); while (q.length && sim.t >= q[0][0]) { const k = q.shift()[1]; if (k === 'sell') sim.sell(1, 'sellAll'); else { const o = O.find((x) => x.key === k); sim.buy(o ? o.won : null, k); } } }
    return MT.scoreRun(sim, b.checks, {});
  };
  // ---- 금액 ----
  const a = MT.buyOptsFor(scen, 2e7, 2e7);
  ok(a.length === 2 && a[0].won === 5e6 && a[1].won === 15e6 && a[0].label === '1차 500만 원' && a[1].label === '2차 1,500만 원', 'pyramid 500 / 1500', JSON.stringify(a));
  ok(MT.buyOptsFor(scen, 2e6, 2e7)[0].won === 5e5, 'pyramid follows the size chosen for the day');
  const nk = MT.buyOptsFor(MT.scenarioById('nakju'), 2e6, 2e7);
  ok(nk[1].won === 2e6 && nk[0].won === 1e7 && MT.buyOptsFor(MT.scenarioById('nakju'), 2e7, 2e7)[1].won === 2e7, 'nakju small follows the day size, unchanged in training');

  // ---- 채점: 재이탈(돌파선 재이탈 26초) ----
  const good = play('재이탈', [[10.5, 'probe'], [17.25, 'add'], [27, 'sell']]).score;
  const once = play('재이탈', [[17.25, 'add'], [27, 'sell']]).score;
  const early = play('재이탈', [[10.5, 'probe'], [12, 'add'], [27, 'sell']]).score;
  const untagged = play('재이탈', [[10.5, null], [27, 'sell']]).score;
  const only = play('재이탈', [[10.5, 'probe'], [27, 'sell']]).score;
  const dup = play('재이탈', [[8, 'probe'], [10.5, 'probe'], [17.25, 'add'], [27, 'sell']]).score;
  const again = play('재이탈', [[10.5, 'probe'], [14, 'sell'], [17.25, 'add'], [27, 'sell']]).score;
  ok(good === 100 && once === 100 && again === 100, 'probe+add and single buy at the break are both full marks', [good, once, again].join());
  ok(early <= 75 && untagged <= 75, 'adding before the wall is eaten is penalized', [early, untagged].join());
  ok(only < once && only <= 60, 'probe only misses the break', only);
  ok(dup === 90, 'same step bought twice', dup);

  // ---- 허수벽(15.5초 취소) ----
  const F = '허수벽', none = play(F, []).score, quick = play(F, [[10.5, 'probe'], [17, 'sell']]).score, slow = play(F, [[10.5, 'probe'], [23, 'sell']]).score, hold = play(F, [[10.5, 'probe']]).score, add = play(F, [[10.5, 'probe'], [16, 'add'], [18, 'sell']]).score;
  ok(none === 100 && quick === 100, 'fake wall: no buy or probe with a quick exit', [none, quick].join());
  ok(slow < quick && hold < slow && add <= 40 && hold <= 40, 'fake wall: slower is worse, adding is worst', [slow, hold, add].join());
  // 개장 3분·급락장·고갈장은 1차도 사지 않는다
  ['개장3분휩쏘', '급락장_역추세돌파함정', '고갈장_허수받침_윗꼬리함정'].forEach((v) => { const s = play(v, [[5, 'probe'], [7, 'sell']]).score; ok(play(v, []).score === 100 && s <= 40, 'trap ' + v + ': no probe either', s); });

  // ---- 안내: 2차를 말할 때 벽은 정말 70% 넘게 먹혔고, 1차 때는 벽이 그대로다 ----
  scen.variants.forEach((v) => ['off', 'high'].forEach((lv) => [5, 31, 777].forEach((seed) => {
    let b = scen.build(seed, v); if (lv !== 'off') b = MT.varyApply(b, seed, lv).built;
    const adds = b.guides.filter((g) => g.opt === 'add'), probes = b.guides.filter((g) => g.opt === 'probe');
    const w0 = b.spec.stocks.tgt.segs.map((s) => s.wall).filter(Boolean);
    adds.forEach((g) => {
      const w = w0.find((x) => x.eatFrac); const at = w.eatFrom + (w.eatTo - w.eatFrom) * 0.7 / w.eatFrac;
      ok(g.t >= at, 'wall is 70% eaten at the 2nd buy ' + v, g.t + ' < ' + at);
      ok(b.checks.entry.from <= at && b.checks.entry.from >= at - 0.6, 'entry window opens at about 70% ' + v, b.checks.entry.from + ' vs ' + at);
      probes.forEach((p) => ok(p.t < w.eatFrom, 'probe comes before the wall is eaten ' + v));
    });
  })));
  scen.variants.filter((v) => /소액|대형주_/.test(v)).forEach((v) => ok(scen.build(5, v).spec.betWon <= 5e6, 'small-size variant is small ' + v));

  // ---- 유혹 훈련: 안내가 말하는 등락률이 그때 화면과 맞는다 (±1.3%p) ----
  MT.scenarioById('tempt').variants.forEach((v) => {
    const b = MT.scenarioById('tempt').build(5, v), sim = new MT.Sim(b.spec, 5), g = b.guides.find((x) => /(\+\d+)%(대|로|를|!)/.test(x.sit) && /튑|솟|!|슈팅/.test(x.sit)); if (!g) return;
    const says = Math.max(...[...g.sit.matchAll(/\+(\d+)%/g)].map((m) => +m[1]));
    while (sim.t < g.t) sim.step();
    ok(Math.abs(sim.target().pctNow() - says) <= 1.3, 'tempt text matches the screen ' + v, says + ' vs ' + sim.target().pctNow().toFixed(1));
  });
};
