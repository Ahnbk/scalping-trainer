/* 수치 변동(랜덤) 훈련: 고른 훈련·상황의 "줄거리와 시각"은 그대로 두고,
   거래 속도·주문 크기·프로그램 세기·잔량·벽 크기·가격 폭을 조금씩 바꾼다.
   시각을 그대로 두므로 가이드(멈추는 순간·볼 곳)가 그대로 맞는다. 점수 기준도 같다. */
(function (root) {
  const MT = root.MT;
  const LEVELS = { off: 0, low: 0.12, mid: 0.22 };
  MT.varyLevels = [['off', '변동 없음', '책 그대로의 기본 수치'], ['low', '조금', '속도·잔량·크기 ±12% 안팎'], ['mid', '많이', '±22% 안팎 + 가격 폭도 조금']];
  MT.varyApply = function (built, seed, level) {
    const a = LEVELS[level] || 0;
    if (!a) return { built: built, notes: [] };
    const r = MT.rng((seed ^ 0x5bd1e995) >>> 0);
    const f = () => 1 + (r() * 2 - 1) * a;            // 1 ± a
    const notes = [];
    const spec = built.spec;
    Object.keys(spec.stocks || {}).forEach((k) => {
      const s = spec.stocks[k];
      ['liqEok', 'valueStart'].forEach((p) => { if (s[p]) s[p] = +(s[p] * f()).toFixed(2); });
      if (s.progStart) s.progStart = +(s.progStart * f()).toFixed(1);
      if (s.progQty) s.progQty = Math.max(100, Math.round(s.progQty * f() / 100) * 100);
      (s.segs || []).forEach((g) => {
        if (g.tempo) g.tempo = +(g.tempo * f()).toFixed(2);
        if (g.size) g.size = +(g.size * f()).toFixed(3);
        if (g.prog) g.prog = +(g.prog * f()).toFixed(2);
        if (g.lockEok) g.lockEok = Math.round(g.lockEok * f());
        if (g.lockEokTo) g.lockEokTo = Math.round(g.lockEokTo * f());
        if (g.askMul) g.askMul = +(g.askMul * f()).toFixed(2);
        if (g.bidMul) g.bidMul = +(g.bidMul * f()).toFixed(2);
        if (g.wall && g.wall.shares) g.wall.shares = Math.round(g.wall.shares * f() / 1000) * 1000;
        // 가격 폭: "많이"일 때만, 판정 문턱(상한가·캡·점프·동시호가·시간외)은 건드리지 않는다
        if (a >= 0.2 && g.pct != null && !g.locked && !g.capBelow && !g.jump && !g.auction && !g.after && !g.vi && Math.abs(g.pct) > 2 && Math.abs(g.pct) < 25) {
          g.pct = +(g.pct + (r() * 2 - 1) * 0.35).toFixed(2);
        }
      });
    });
    notes.push('거래 속도·주문 크기·프로그램 세기·잔량이 ' + (a >= 0.2 ? '±20%' : '±10%') + ' 안팎으로 바뀌었습니다' + (a >= 0.2 ? ' (가격 폭도 조금)' : '') + '. 신호가 나오는 순서와 판단 기준은 같습니다.');
    return { built: built, notes: notes };
  };
})(typeof window !== 'undefined' ? window : globalThis);
