/* 하루 실전 3단계: 같은 상황도 매번 조금씩 다르게 움직이게 한다 (docs/plans/v30_day_real_plan.md).
   신호의 순서·제도 규칙은 그대로 두고 ① 조용한 구간의 길이 ② 흐름 둘레의 잔물결 ③ 나갈 신호가 지난 뒤의 깊이만 바꾼다.
   같은 번호(seed)면 같은 모양이다. 채점 시각(checks)도 같은 자로 옮기므로 score.js는 그대로 쓴다. */
(function (root) {
  const MT = root.MT;
  const DT = 0.25, q = (x) => Math.round(x / DT) * DT;

  // ---------- 시각 옮기기: warp = [[대본 초, 화면 초], …] 사이는 직선 ----------
  function along(w, x, a, b) {
    let i = 1; while (i < w.length - 1 && x > w[i][a]) i++;
    const p = w[i - 1], n = w[i], k = (x - p[a]) / Math.max(1e-9, n[a] - p[a]);
    return x > n[a] ? n[b] + (x - n[a]) : p[b] + (n[b] - p[b]) * k;
  }
  MT.warpT = (w, t) => q(along(w, t, 0, 1));
  MT.unwarpT = (w, t) => along(w, t, 1, 0);

  // 길이를 바꾸면 안 되는 구간들 (신호 둘레 · VI · 동시호가 · 벽 소화 · 큰 체결)
  function guarded(spec, c) {
    const g = [], add = (a, b) => g.push([a, b]);
    if (c.entry) add(c.entry.from - 3, c.entry.lateTo + 1);
    (c.zones || []).forEach((z) => add(z.from - 3, z.to + 3));
    if (c.exit && c.exit.at != null) add(c.exit.at - 4, c.exit.at + c.exit.within + 6);
    if (c.pyramid && c.pyramid.probeGone != null) add(c.pyramid.probeGone - 4, c.pyramid.probeGone + 4);
    if (c.split) add(0, c.split.by + 1);
    for (const k in spec.stocks) spec.stocks[k].segs.forEach((s, i, all) => {
      const from = i ? all[i - 1].pct : spec.stocks[k].startPct;
      if (s.pct != null && from != null && Math.abs(s.pct - from) / (s.to - s.from) > 0.25) add(s.from, s.to); // 급하게 움직이는 구간은 빠르기를 바꾸지 않는다
      if (s.vi || s.auction || s.pre || s.capBelow) add(s.from - 1, s.to + 1);
      if (s.jump || s.newDay || s.reopen) add(s.from - 2, s.from + 3);
      if (s.wall) { add(s.wall.eatFrom - 1, s.wall.eatTo + 1); if (s.wall.cancelAt != null) add(s.wall.cancelAt - 2, s.wall.cancelAt + 2); }
      if (s.spoof) add(s.spoof.cancelAt - 2, s.spoof.cancelAt + 2);
      (s.bursts || []).forEach((b) => add(b.at - 1, b.at + 1));
    });
    return g.sort((a, b) => a[0] - b[0]);
  }

  function makeWarp(spec, c, r) {
    const w = [[0, 0]]; let at = 0, off = 0;
    const quiet = (a, b) => { // 6초 넘게 조용한 곳만 늘리거나 줄인다
      a = Math.ceil(a / DT) * DT; b = Math.floor(b / DT) * DT;
      if (b - a < 6) return;
      const len = q((b - a) * r.range(0.65, 1.7));
      w.push([a, a + off]); off += len - (b - a); w.push([b, b + off]);
    };
    guarded(spec, c).forEach((x) => { if (x[0] > at) quiet(at, x[0]); at = Math.max(at, x[1]); });
    if (spec.duration > at) quiet(at, spec.duration);
    w.push([Math.max(spec.duration, w[w.length - 1][0] + DT), Math.max(spec.duration, w[w.length - 1][0] + DT) + off]);
    return w;
  }

  // 정해진 시각이 뜻을 갖는 상황(배속 시계 · 여러 구간 시계 · 장 시작 직후 · 글에 시각이 나옴)은 화면 시계를 대본 시각에 맞춘다
  const clockBound = (b) => !!(b.spec.clock || (b.spec.clockScale || 1) !== 1 || (b.spec.clockStart || '') < '09:05' || b.guides.some((g) => /\d{1,2}:\d{2}/.test([g.sit, g.look, g.why, g.act].join(' '))));

  function applyWarp(b, r) {
    const spec = b.spec, c = b.checks, w = makeWarp(spec, c, r), T = (t) => MT.warpT(w, t);
    const move = (o, keys) => { if (o) keys.forEach((k) => { if (o[k] != null) o[k] = T(o[k]); }); };
    if (clockBound(b)) spec.warpClock = w;
    for (const k in spec.stocks) spec.stocks[k].segs.forEach((s) => {
      move(s, ['from', 'to']); move(s.wall, ['eatFrom', 'eatTo', 'cancelAt']); move(s.spoof, ['cancelAt']); (s.bursts || []).forEach((x) => move(x, ['at']));
    });
    spec.duration = T(spec.duration);
    move(c.entry, ['from', 'to', 'lateTo']); (c.zones || []).forEach((z) => move(z, ['from', 'to']));
    move(c.exit, ['at', 'after']); move(c.pyramid, ['probeGone']); move(c.split, ['by']);
    b.guides.forEach((g) => {
      move(g, ['t']);
      if (g.when) { const f = g.when; g.when = (sim) => f(Object.create(sim, { t: { value: MT.unwarpT(w, sim.t) } })); } // 글 속 조건은 대본 시각으로 묻는다
    });
  }

  // ---------- 나갈 신호가 지난 뒤: 얼마나 더 빠지나 · 되돌리나 ----------
  function applyTail(b, r) {
    const ex = b.checks.exit, spec = b.spec;
    if (!ex || ex.at == null) return;
    const s = spec.stocks[spec.trade || 'tgt'], i = s.segs.findIndex((g) => g.from >= ex.at - 1 && g.to >= spec.duration);
    if (i < 1 || i !== s.segs.length - 1) return;
    const g = s.segs[i], p0 = s.segs[i - 1].pct;
    if (p0 == null || g.pct == null || g.pct >= p0 || g.jump || g.newDay || g.locked || g.vi || g.auction || g.reopen || g.wall) return;
    const end = spec.duration, drop = (g.pct - p0) * (end - g.from) / (g.to - g.from) * r.range(0.6, 1.35); // 끝날 때까지 실제로 빠지는 폭
    const back = r() < 0.35, calm = ex.at + ex.within + 4;
    if (back && end - calm >= 10) {
      const mid = q(Math.max(calm, g.from + (end - g.from) * 0.55));
      s.segs.splice(i, 1, Object.assign({}, g, { to: mid, pct: +(p0 + drop).toFixed(2) }),
        { from: mid, to: end, pct: +(p0 + drop * r.range(0.5, 0.75)).toFixed(2), tempo: (g.tempo || 3) * 0.7, buy: 0.55, size: g.size, prog: (g.prog || 0) * 0.2, bidMul: g.bidMul });
    } else { g.to = end; g.pct = +(p0 + drop).toFixed(2); }
  }

  // ---------- 잔물결 ----------
  const nearHigh = (s) => (s.lines || []).find((x) => /신고가/.test(x.label || ''));
  function addWave(b, seed) {
    const spec = b.spec, s = spec.stocks[spec.trade || 'tgt'], c = b.checks;
    const p = s.segs.filter((g) => g.pct != null && !g.locked).map((g) => g.pct).concat(s.startPct || 0);
    const amp = Math.min(0.4, Math.max(0.12, (Math.max(...p) - Math.min(...p)) * 0.05)); // 하루 폭이 클수록 크게 흔들린다 (%)
    const near = [];
    if (c.entry) near.push([c.entry.from - 2, c.entry.lateTo]);
    (c.zones || []).forEach((z) => near.push([z.from - 2, z.to]));
    if (c.exit && c.exit.at != null) near.push([c.exit.at - 2, c.exit.at + c.exit.within]);
    const lv = (s.lines || []).map((x) => x.price).concat(s.openPx || [], s.closePx || [], s.segs.map((g) => (g.wall ? g.wall.price || MT.roundTick(s.prev * (1 + g.wall.pct / 100)) : [])).flat());
    s.wave = { seed: (seed ^ 0x2f6e2b1) >>> 0, amp: +amp.toFixed(3), near: near, lv: [...new Set(lv)].filter((x) => x > 0) };
    const hi = nearHigh(s);
    if (hi && c.entry) { s.wave.floor = hi.price * 0.985; s.wave.floorTo = c.entry.lateTo; } // 배우기 기준: 살 때 신고가까지 2% 안쪽 (한 호가 흔들림까지 넣어 1.5%)
  }
  // 대본 값 p에 잔물결을 더한 값. 중요한 값(시가·기준선·벽·전일 종가)을 대본에 없이 넘지 않는다. 반환 = 값, this.waveUp = 지금 오르는 중인가
  MT.waveStep = function (st, t, seg, p) {
    const w = st.def.wave;
    if (!st.waveR) { st.waveR = MT.rng(w.seed); st.wx = 0; st.we = 0; }
    const r = st.waveR, n = (r() + r() + r() - 1.5) * 2, old = st.wx * st.we;
    st.wx = Math.max(-2.2, Math.min(2.2, st.wx * 0.96 + n * 0.28)); // 약 6초 동안 이어지는 흔들림
    const still = seg.capBelow || seg.jump || seg.auction || seg.pre || seg.locked;
    const goal = still ? 0 : seg.noise === 0 || w.near.some((x) => t >= x[0] && t <= x[1]) ? 0.35 : 1;
    st.we += Math.max(-0.125, Math.min(0.125, goal - st.we)); if (still) st.we = 0;
    st.waveUp = st.wx * st.we - old;
    let v = p * (1 + st.wx * st.we * w.amp / 100);
    const step = p * 0.0012, off = st.wo || 0; v = p + Math.max(off - step, Math.min(off + step, v - p)); // 한 걸음(0.25초)에 0.12%까지만 달라진다: 기준선을 지날 때 튀지 않게
    if (w.floor && t <= w.floorTo && p >= w.floor * 0.995) v = Math.max(v, w.floor);
    const two = MT.tickSize(p) * 2;
    w.lv.concat(st.openPx || [], st.prev).forEach((L) => { const gap = Math.min(two, Math.abs(p - L)); v = p >= L ? Math.max(v, L + gap) : Math.min(v, L - gap); });
    st.wo = v - p;
    return v;
  };

  MT.liveApply = function (built, seed) {
    const s = built.spec.stocks[built.spec.trade || 'tgt'], c = built.checks, was = s.segs.map((g) => g.pct);
    MT.varyApply(built, seed, 'mid');
    if (c.entry && nearHigh(s)) s.segs.forEach((g, i) => { if (g.from < c.entry.lateTo && g.pct < was[i]) g.pct = was[i]; }); // 신고가 자리에서 사는 상황: 사기 전 값이 더 멀어지지는 않게
    const r = MT.rng((seed ^ 0x71c3a9d) >>> 0);
    if (!built.checks.judge) { applyTail(built, r); applyWarp(built, r); addWave(built, seed); }
    built.spec.real = true; // 체결도 실제처럼 (live-fill.js)
    return built;
  };
})(typeof window !== 'undefined' ? window : globalThis);
