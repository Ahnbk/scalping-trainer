/* 장면 판단 훈련용 가짜 자료 만들기 (실제 시세 아님 · 같은 seed면 같은 결과).
   일봉: [{o,h,l,c,v}] 오래된 날 → 오늘. 이동평균·정배열 판정·신고가 거리 계산도 여기. */
(function (root) {
  const MT = root.MT;
  const G = MT.sceneGen = {};

  // segs: [{days, drift(하루 평균 %), vol(하루 흔들림 %), volMul}], 마지막에 special 날(그날 등락률 %) 붙임
  G.daily = function (r, start, segs, special) {
    const out = [];
    let p = start, baseV = r.int(80, 160) * 1000;
    const push = (pct, vm, wick) => {
      const o = p * (1 + (r() - 0.5) * 0.006);
      let c = p * (1 + pct / 100);
      const hi = Math.max(o, c) * (1 + (wick != null ? wick : r() * 0.012));
      const lo = Math.min(o, c) * (1 - r() * 0.012);
      out.push({ o: MT.roundTick(o), h: MT.roundTick(hi), l: MT.roundTick(lo), c: MT.roundTick(c), v: Math.round(baseV * (vm || 1) * r.range(0.7, 1.3)) });
      p = out[out.length - 1].c;
    };
    segs.forEach((s) => { for (let i = 0; i < s.days; i++) push(s.drift + (r() - 0.5) * 2 * (s.vol || 1.5), (s.volMul || 1) * (s.drift > 2 ? 1.6 : 1)); });
    (special || []).forEach((x) => push(x.pct, x.volMul || 3, x.wick));
    return out;
  };
  G.ma = function (bars, n, i) { // i번째 날의 n일 이동평균 (모자라면 null)
    if (i == null) i = bars.length - 1;
    if (i + 1 < n) return null;
    let s = 0; for (let k = i - n + 1; k <= i; k++) s += bars[k].c; return s / n;
  };
  // 정배열 = 5 > 20 > 60, 역배열 = 5 < 20 < 60, 그 밖은 '혼조'
  G.align = function (bars, i) {
    const a = G.ma(bars, 5, i), b = G.ma(bars, 20, i), c = G.ma(bars, 60, i);
    if (a == null || b == null || c == null) return '혼조';
    if (a > b && b > c) return '정배열';
    if (a < b && b < c) return '역배열';
    return '혼조';
  };
  G.highBefore = function (bars, from, to) { let m = 0; for (let k = Math.max(0, from); k < to; k++) m = Math.max(m, bars[k].h); return m; };

  // 정배열 / 역배열 일봉을 확실하게 만든다 (120일)
  G.alignedBars = function (r, start, kind) {
    if (kind === '정배열') return G.daily(r, start, [{ days: 60, drift: 0.05, vol: 1.2 }, { days: 40, drift: 0.35, vol: 1.2 }, { days: 20, drift: 0.55, vol: 1 }]);
    return G.daily(r, start, [{ days: 60, drift: -0.05, vol: 1.2 }, { days: 40, drift: -0.35, vol: 1.2 }, { days: 20, drift: -0.55, vol: 1 }]);
  };
  G.shuffle = function (r, a) { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
})(typeof window !== 'undefined' ? window : globalThis);
