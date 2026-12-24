// v30 하루 실전 3단계: 같은 상황도 다르게 움직이고, 체결은 호가만큼만 (docs/plans/v30_day_real_plan.md)
const fs = require('fs');
const path = require('path');
module.exports = function (MT, ok) {
  const D = MT.day, src = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const keys = new Set();
  for (let s = 1; s <= 200; s++) { const d = D.plan(s * 13, 3, [], {}); d.rounds.concat([d.close]).forEach((r) => keys.add(r.id + ':' + r.variant)); }
  ok(keys.size > 90, 'v30 covers the situations of the day mode', keys.size);
  const make = (k, seed, live) => { const [id, v] = k.split(':'), sc = MT.scenarioById(id), b = sc.build(seed, v); return { sc: sc, b: live ? MT.liveApply(b, seed) : b }; };
  const wave0 = MT.waveStep; let crossed = 0, far = 0; // 잔물결이 기준선을 대본에 없이 넘는지 · 얼마나 벗어나는지
  MT.waveStep = function (st, t, seg, p) { const L = st.def.wave.lv.concat(st.openPx || [], st.prev), v = wave0(st, t, seg, p); if (L.some((x) => (p >= x ? v < x - 1e-6 : v > x + 1e-6))) crossed++; far = Math.max(far, Math.abs(v / p - 1) * 100); return v; };
  function play(x, seed, bot) {
    const b = x.b, sim = new MT.Sim(b.spec, seed), fired = {}, bad = new Set(); let sec = -1, top = -99, at = 0;
    while (!sim.done) {
      sim.step(); sim.checkRest(); const s = sim.target(), c = MT.simClock(b.spec, sim.t).sec;
      if (s.price !== MT.roundTick(s.price) || s.price > s.limit || s.price < s.lower) bad.add('price ' + s.price);
      if (c < sec) bad.add('clock back at ' + sim.t); sec = c;
      if (s.pctNow() > top) { top = s.pctNow(); at = sim.t; }
      if (x.sc.judge && bot && sim.t === 5) sim.mark('judge', { choice: b.checks.judge });
      const gi = bot ? MT.dueGuide(sim, b.guides, fired) : -1; if (gi < 0) continue;
      fired[gi] = true; const g = b.guides[gi];
      if (g.wait === 'buy') { const o = g.opt && MT.buyOptsFor(x.sc, b.spec.betWon, b.spec.betWon).find((y) => y.key === g.opt); sim.buy(o ? o.won : x.sc.buyOptions ? 2e7 : null, o ? o.key : x.sc.buyOptions ? 'small' : null); }
      if (g.wait === 'sellHalf') sim.sellNow(0.5, 'sellHalf');
      if (g.wait === 'sellAll') sim.sellNow(1, 'sellAll');
    }
    return { sim: sim, bad: [...bad], top: at, res: MT.scoreRun(sim, b.checks, { startPosition: b.spec.startPosition }) };
  }
  const spread = []; let part = 0, buys = 0, slip = 0;
  keys.forEach((k) => {
    const tops = [];
    [7, 2024, 90001].forEach((seed) => {
      const x = make(k, seed, true), c = x.b.checks, a = play(x, seed, true), base = make(k, seed).b, B = base.checks;
      ok(a.res.score >= 90, 'v30 following the guide still scores 90+ ' + k + '/' + seed, a.res.score + ' ' + a.res.items.filter((i) => i.mark !== '✓').map((i) => i.text).join(' | '));
      ok(!a.bad.length, 'v30 prices stay on the tick grid and inside the daily limits, the clock never goes back ' + k + '/' + seed, a.bad.join());
      tops.push(a.top); if (seed === 7 && !(c.noEntry || c.hold)) { const z = play(make(k, seed, true), seed, false); ok(z.res.score <= 40, 'v30 doing nothing scores low ' + k, z.res.score); }
      // 돈의 합: 판 돈 − 산 돈 = 실현 손익 (남은 물량은 평단으로)
      const L = a.sim.log, p = a.sim.pos, got = L.filter((e) => /^sell(Half|All)$/.test(e.type)), bq = L.filter((e) => e.type === 'buy').reduce((n, e) => n + e.qty, 0), sq = got.reduce((n, e) => n + e.qty, 0);
      ok(bq - sq === p.qty && p.qty >= 0, 'v30 bought − sold = held ' + k + '/' + seed, bq + '-' + sq + '=' + p.qty);
      buys += L.filter((e) => e.type === 'buy' && !e.auto).length; part += L.filter((e) => e.want > e.qty).length; slip += got.filter((e) => e.slip).length;
      // 반응할 시간은 그대로, 정해진 시각이 있는 상황은 신호 시각도 그대로
      if (B.entry) ok(c.entry.to - c.entry.from === B.entry.to - B.entry.from && c.entry.lateTo - c.entry.to === B.entry.lateTo - B.entry.to, 'v30 the time to react is unchanged ' + k + '/' + seed);
      if (x.b.spec.warpClock && B.entry) ok(Math.abs(MT.simClock(x.b.spec, c.entry.from).sec - MT.simClock(base.spec, B.entry.from).sec) <= (base.spec.clockScale || 1), 'v30 timed rules keep their clock ' + k + '/' + seed);
    });
    spread.push(Math.max(...tops) - Math.min(...tops));
  });
  MT.waveStep = wave0;
  ok(crossed === 0, 'v30 the wave never crosses the open, a drawn line, a wall or yesterday’s close on its own', crossed);
  ok(far <= 1, 'v30 the wave stays within 1% of the script', far.toFixed(2));
  ok(spread.sort((a, b) => a - b)[spread.length >> 1] >= 3, 'v30 the high comes at a different time each run (median 3s+ over 3 runs)', spread[spread.length >> 1]);
  ok(slip > 0 && part >= 0 && buys > 0, 'v30 some sells slip', slip + '/' + part + '/' + buys);

  // 종가 베팅: 값이 흔들려도 살 때 신고가까지 2% 안 (레슨 기준, v28.8과 같은 자)
  const off = [];
  keys.forEach((k) => { if (!k.startsWith('jongga:')) return; for (let s = 1; s <= 40; s++) {
    const b = make(k, s * 31, true).b, ln = (b.spec.stocks.tgt.lines || []).find((x) => /신고가/.test(x.label)), buy = b.guides.find((g) => g.wait === 'buy'); if (!ln || !buy || /멀/.test(k)) continue;
    const sim = new MT.Sim(b.spec, s * 31); sim.runTo(buy.t); while (!sim.done && sim.t <= b.checks.entry.to) { const d = (sim.target().price / ln.price - 1) * 100; if (d < -2 || d >= 0) { off.push(k + '/' + s + ' ' + d.toFixed(2)); break; } sim.step(); }
  } });
  ok(!off.length, 'v30 live closing bets stay within 2% of the 52-week high while buying', off.length + ' ' + off.slice(0, 4).join(' | '));

  // 일부 체결: 한 번의 매수로 남고, 이어서 체결되고, 팔기 시작하면 나머지는 거둔다
  let seen = 0, merged = true, dropped = true, money = true;
  for (let s = 1; s <= 80; s++) {
    const x = make('pair:성공', s, true); x.b.spec.betWon = 1e7; const sim = new MT.Sim(x.b.spec, s); let e = null;
    while (!sim.done && sim.t < 60) {
      sim.step(); sim.checkRest();
      if (!e && sim.t >= x.b.checks.entry.from + 1) { e = sim.buy(); if (e && e.want > e.qty) { seen++; if (e.qty < e.want * 0.3 || sim.restQty('buy') !== e.want - e.qty) money = false; if (s % 2) { const y = sim.sellNow(1, 'sellAll'); if (!y || !y.dropped || sim.resting().length || sim.pos.qty) dropped = false; break; } } }
    }
    if (sim.log.filter((q) => q.type === 'buy').length !== 1) merged = false;
    if (e && Math.abs(sim.pos.cost - e.won) > 1) money = false;
  }
  ok(seen >= 5, 'v30 a rush fills only part of the order now and then', seen + '/80');
  ok(merged, 'v30 a buy filled in pieces is one buy in the log (score rules count buys)');
  ok(dropped, 'v30 selling cancels the unfilled rest of the buy');
  ok(money, 'v30 at least 30% fills, the rest waits, cost = what was paid');

  // v32.1 걸어 둔 매도가 체결돼도 덜 산 나머지를 거둔다 → 다 판 뒤 주식이 다시 생기지 않는다 · 하루 손익은 산 만큼만
  let rs = 0, back = 0, told = 0, sum = 0, partly = 0, shareOk = true;
  for (let s = 1; s <= 300; s++) {
    const x = make('pair:성공', s, true); x.b.spec.betWon = 2e7; const sim = new MT.Sim(x.b.spec, s); let e = null, zero = false, q = 0;
    while (!sim.done) {
      sim.step(); sim.checkRest().forEach((f) => { if (f.type !== 'buy' && f.dropped) { told++; if (sim.resting('buy').length) back++; } });
      if (!e && sim.t >= x.b.checks.entry.from + 1) { e = sim.buy(); if (!e || !(e.want > e.qty)) break; rs++; q = sim.rest('sell', MT.upTicks(sim.target().price, 3), { frac: 1 }).qty || 0; }
      if (q && !sim.pos.qty) zero = true; else if (zero) { back++; break; }
    }
    if (e) { const sh = MT.boughtShare(sim), real = sim.pos.cost / (e.want * e.price); if (Math.abs(sh - (e.want > e.qty ? Math.min(1, real) : 1)) > 1e-9) shareOk = false; if (sh < 0.99) partly++; sum++; }
  }
  ok(rs > 100 && told > 50 && back === 0, 'v32.1 a filled resting sell also cancels the unfilled rest of the buy', rs + ' rounds, ' + told + ' cancelled, ' + back + ' came back');
  ok(shareOk && partly > 5, 'v32.1 the share bought = paid / ordered', partly + '/' + sum);
  { const x = make('pair:성공', 3, false), sim = new MT.Sim(x.b.spec, 3); sim.runTo(x.b.checks.entry.from + 1); sim.buy(3e6); ok(MT.boughtShare(sim) === 1, 'v32.1 other levels keep counting the full size'); }
  { const x = make('strike:' + MT.scenarioById('strike').variants[0], 5, true), sim = new MT.Sim(x.b.spec, 5); ok(!x.b.spec.startPosition || MT.boughtShare(sim) === 1, 'v32.1 a position held from the start counts in full'); }
  const dv = src('js/day/day-view.js'), sv = src('js/sim/view.js');
  ok((dv.match(/\* \(r\.share == null \? 1 : r\.share\)/g) || []).length === 2 && /: MT\.boughtShare\(sim\), \/\//.test(sv), 'v32.1 rounds and the closing bet both use the share bought');

  // 어디에 적용되나: 3단계만. 옛 기록(vary 없음)은 그때 모습 그대로
  const d = D.plan(77, 3, [], {}), r = d.rounds[0], js = (b) => JSON.stringify(b.spec);
  const old = D.buildRound(d, r).built, low = D.buildRound(Object.assign({}, d, { vary: 'low' }), r).built, live = D.buildRound(Object.assign({}, d, { vary: 'live' }), r).built, again = D.buildRound(JSON.parse(JSON.stringify(Object.assign({}, d, { vary: 'live' }))), r).built;
  ok(!old.spec.real && js(old) !== js(low) && !low.spec.real && live.spec.real === true, 'v30 only level 3 trades like the real market; old days replay as they were');
  ok(js(live) === js(again), 'v30 a saved day replays the same market');
  ok(/day\.vary = L\.n === 3 \? 'live' : MT\.store\.get\('vary', 'low'\)/.test(src('js/day/day-view.js')), 'v30 the day mode sets how much numbers vary');
};
