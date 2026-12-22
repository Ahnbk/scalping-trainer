// 실제 장에서 일어날 수 있는 움직임인가 (v25.4): 모든 훈련 상황을 끝까지 돌려 규칙으로 확인한다
// ① 마지막 움직임이 훈련 안에 끝남 ② ±10%를 VI 없이 지나가지 않음 ③ VI는 약 2분 ④ 지수가 1분에 1.4% 넘게 안 움직임 ⑤ 안내 글의 시각 = 화면 시계
module.exports = function (MT, ok) {
  const bad = { tail: [], vi: [], vilen: [], idx: [], clock: [] };
  const HALT = 0.35; // 호가 한두 칸 흔들림
  MT.scenarios.concat(MT.leeno.scenarios).forEach((sc) => sc.variants.forEach((v) => {
    const b = sc.build(1, v), sim = new MT.Sim(b.spec, 1), me = sc.id + ':' + v, st = {}, fired = {};
    const kept = MT.tailKeep[sc.id] === true || (MT.tailKeep[sc.id] || []).indexOf(v) >= 0;
    for (const k in b.spec.stocks) {
      const g = b.spec.stocks[k].segs.slice(-1)[0];
      if (!kept && g.pct != null && !g.locked && !g.vi && g.from > 0 && g.from + 6 < b.spec.duration && g.to > b.spec.duration) bad.tail.push(me + ' ' + k);
    }
    b.guides.forEach((g) => { // ⑤
      if (g.t == null) return;
      const m = /^(\d{1,2}):(\d\d)(?!\d)(?!~)/.exec(String(g.sit)), c = MT.simClock(b.spec, g.t).sec % 86400;
      if (m && Math.abs(m[1] * 3600 + m[2] * 60 - c) > 185) bad.clock.push(me + ' ' + m[0] + ' vs ' + MT.simClock(b.spec, g.t).str);
    });
    while (!sim.done) {
      sim.step();
      const ck = MT.simClock(b.spec, sim.t);
      for (const k in sim.stocks) {
        const s = sim.stocks[k], p = s.pctNow(), o = st[k] = st[k] || { day: ck.day, lo: p, hi: p, h: [], vi: null };
        const add = (key, x) => { if (!fired[key + k]) { fired[key + k] = 1; bad[key].push(me + ' ' + k + ' ' + x + ' ' + ck.str); } };
        if (o.day !== ck.day) { o.day = ck.day; o.wait = true; o.h = []; }
        if (s.def.display === 'summary' && k !== 'lead') { // ④
          if (o.wait) { if (s.curSeg.jump) continue; o.wait = false; }
          if (s.curSeg.jump) { o.h = []; continue; }
          o.h.push([ck.sec, p]); while (o.h[0][0] < ck.sec - 60) o.h.shift();
          if (o.h.some((x) => Math.abs(x[1] - p) > 1.4)) add('idx', p.toFixed(1));
          continue;
        }
        if (s.status === 'vi') { if (o.vi == null) o.vi = ck.sec; o.vp = p; continue; }
        if (o.vi != null) { const d = ck.sec - o.vi; if (d < 100 || d > 135) add('vilen', d + '초'); o.vi = null; o.lo = o.hi = o.vp; }
        if (s.status === 'auction' || s.status === 'locked') { o.lo = o.hi = p; continue; }
        if (o.wait) { if (s.curSeg.auction || s.curSeg.newDay || Math.abs(p - o.hi) > 3) { o.lo = o.hi = p; continue; } o.wait = false; o.lo = o.hi = p; }
        o.lo = Math.min(o.lo, p); o.hi = Math.max(o.hi, p);
        // 시작 값(또는 마지막 VI 가격)에서 10% 넘게 움직였는데 VI가 없었다 — 상한가 바로 앞은 뺀다
        if (p < 29.5 && ((100 + o.hi) / (100 + o.lo) - 1) * 100 > 11.2 + HALT) add('vi', o.lo.toFixed(1) + '~' + o.hi.toFixed(1));
      }
    }
  }));
  ok(!bad.tail.length, 'real market: last move finishes inside the drill', bad.tail.join(' | '));
  ok(!bad.vi.length, 'real market: no 10% move without a VI', bad.vi.join(' | '));
  ok(!bad.vilen.length, 'real market: a VI lasts about two minutes', bad.vilen.join(' | '));
  ok(!bad.idx.length, 'real market: index speed is possible', bad.idx.join(' | '));
  ok(!bad.clock.length, 'real market: time in the text matches the clock', bad.clock.join(' | '));
  // 낙주: 원문 기준 그대로 5분 안에 -20% 가까이 (그 사이 하락 VI 두 번)
  { const b = MT.scenarioById('nakju').build(1, '반등'), vis = b.spec.stocks.tgt.segs.filter((g) => g.vi);
    const sec = MT.simClock(b.spec, vis[1].from).sec - MT.simClock(b.spec, 0).sec;
    ok(vis.length === 2 && sec <= 300, 'nakju: two down VIs within 5 minutes', sec + '초'); }
};
