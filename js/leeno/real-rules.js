/* 리노 과정 — 실제 시세 표본: 정답 모양 규칙(한 곳) + 표본 풀기.
   규칙은 표본 만드는 도구(tools/build_real_bars.js)와 시험(tests/leeno-test.js)이 같이 쓴다 → 두 벌로 어긋날 일이 없다.
   rule(b, t) : b = [{o,h,l,c,v}], t = '오늘' 위치 → 맞으면 {k: 기준 봉 위치 또는 null}, 아니면 null. t보다 뒤는 보지 않는다.
   표본 자료(L.realBars)는 js/leeno/real-bars.js (도구가 만듦, 종목코드·날짜 없음). */
(function (root) {
  const MT = root.MT = root.MT || {};
  const L = MT.leeno = MT.leeno || {};
  const ma = (b, n, i) => { if (i < n - 1) return null; let s = 0; for (let k = i - n + 1; k <= i; k++) s += b[k].c; return s / n; };
  const avgV = (b, i, n) => { let s = 0, m = 0; for (let k = Math.max(0, i - n); k < i; k++) { s += b[k].v; m++; } return m ? s / m : 0; };
  const maxH = (b, a, z) => { let m = 0; for (let k = Math.max(0, a); k <= z; k++) m = Math.max(m, b[k].h); return m; };
  const maxC = (b, a, z) => { let m = 0; for (let k = Math.max(0, a); k <= z; k++) m = Math.max(m, b[k].c); return m; };
  const minL = (b, a, z) => { let m = Infinity; for (let k = Math.max(0, a); k <= z; k++) m = Math.min(m, b[k].l); return m; };
  const minC = (b, a, z) => { let m = Infinity; for (let k = Math.max(0, a); k <= z; k++) m = Math.min(m, b[k].c); return m; };
  const chg = (b, i) => b[i].c / b[i - 1].c - 1;
  const ok = (k) => ({ k: k == null ? null : k });
  const up20 = (b, t, d) => ma(b, 20, t) > ma(b, 20, t - d);

  // len = 표본 길이(보일 봉 + 이평 준비분), src = 'day' 일봉 · 'week' 주봉 · 'idx' 지수 종가
  const R = L.realRules = {
    // ① 지수 장세 (종가만 → 선 차트)
    'l-regime:bull': { src: 'idx', len: 215, rule(b, t) { const H = maxC(b, t - 70, t - 25); return b[t].c > H * 1.005 && b[t - 20].c < H && ma(b, 20, t) > ma(b, 60, t) && up20(b, t, 5) ? ok(null) : null; } },
    'l-regime:box': { src: 'idx', len: 215, rule(b, t) { const m = ma(b, 60, t); const hi = maxC(b, t - 60, t), lo = minC(b, t - 60, t); return Math.abs(b[t].c / m - 1) < 0.02 && hi / lo < 1.1 && Math.abs(m / ma(b, 60, t - 20) - 1) < 0.015 ? ok(null) : null; } },
    'l-regime:resist': { src: 'idx', len: 215, rule(b, t) { const H = maxC(b, t - 30, t - 5); let touch = 0; for (let k = t - 30; k <= t - 5; k++) if (b[k].c > H * 0.985 && (k === t - 30 || b[k - 1].c <= H * 0.985)) touch++; return touch >= 2 && b[t].c < H * 0.97 && b[t].c > H * 0.92 && maxC(b, t - 4, t) < H && ma(b, 60, t) > ma(b, 60, t - 40) ? ok(null) : null; } },
    'l-regime:base': { src: 'idx', len: 215, rule(b, t) { for (let k = t - 8; k <= t - 4; k++) if (chg(b, k) <= -0.045 && b[t].c < b[k - 1].c * 0.985 && b[t].c > b[k].c * 1.01 && minC(b, k, t) >= b[k].c * 0.97) return ok(k); return null; } },
    'l-regime:panic': { src: 'idx', len: 215, rule(b, t) { return chg(b, t) <= -0.03 && b[t].c / maxC(b, t - 20, t) < 0.92 ? ok(null) : null; } },
    // ② 스마트머니 · 주도주
    'l-smart:A': { src: 'day', len: 150, rule(b, t) { for (let k = t - 60; k <= t - 22; k++) { if (k < 25 || !(chg(b, k) >= 0.1 && b[k].c / b[k].o - 1 >= 0.07 && b[k].v >= avgV(b, k, 20) * 5)) continue; const pk = maxH(b, k + 1, Math.min(k + 25, t)); if (pk < b[k].c * 1.5) continue; if (b[t].c >= b[k].c * 0.97 && b[t].c <= b[k].c * 1.1 && minL(b, k + 1, t) >= b[k].c * 0.9 && b[t].c < pk * 0.75) return ok(k); } return null; } },
    'l-smart:B': { src: 'day', len: 150, rule(b, t) { return smartB(b, t, true); } },
    'l-smart:Bdown': { src: 'day', len: 150, rule(b, t) { return smartB(b, t, false); } },
    'l-smart:dead': { src: 'week', len: 80, rule(b, t) { const m = ma(b, 20, t); if (!(b[t].c < m * 0.96 && b[t - 1].c > ma(b, 20, t - 1) * 0.97)) return null; let above = 0; for (let k = t - 21; k <= t - 2; k++) if (b[k].c > ma(b, 20, k)) above++; return above >= 16 && maxC(b, t - 25, t) / minC(b, t - 45, t - 20) >= 1.6 ? ok(null) : null; } },
    'l-smart:alive': { src: 'week', len: 80, rule(b, t) { for (let k = t - 29; k <= t; k++) if (!(b[k].c > ma(b, 20, k))) return null; return b[t].c / b[t - 30].c >= 1.5 && b[t].c > maxC(b, t - 6, t - 1) * 0.9 ? ok(null) : null; } },
    // ③ 거래량 폭발 1~3일차 · 상한가 — k = 폭발 봉 (자료 안에서 그 이전 120일 최대의 2배 넘는 거래량 + 10% 넘는 양봉)
    'l-vol3:d1': { src: 'day', len: 110, rule(b, t) { return volBurst(b, t) ? ok(t) : null; } },
    'l-vol3:d2clean': { src: 'day', len: 110, rule(b, t) { const k = t - 1; if (!volBurst(b, k)) return null; const x = b[t]; const r = x.c / b[k].c - 1; return x.c < x.o && r <= -0.02 && r >= -0.1 && (x.h - x.o) / x.o <= 0.008 ? ok(k) : null; } },
    'l-vol3:d2wick': { src: 'day', len: 110, rule(b, t) { const k = t - 1; if (!volBurst(b, k)) return null; const x = b[t]; return x.c < x.o && x.c < b[k].c && (x.h - x.o) / b[k].c >= 0.04 ? ok(k) : null; } },
    'l-vol3:limit': { src: 'day', len: 110, rule(b, t) { return chg(b, t) >= 0.295 && b[t].c === b[t].h && maxC(b, t - 60, t - 1) < b[t].c * 0.85 ? ok(t) : null; } },
    // ④ ABCD
    'l-abcd:A': { src: 'day', len: 130, rule(b, t) { return up20(b, t, 2) && ma(b, 20, t - 8) < ma(b, 20, t - 12) && b[t].c > ma(b, 20, t) && maxC(b, t - 60, t - 25) / minC(b, t - 25, t) >= 1.2 && maxC(b, t - 12, t) / minC(b, t - 12, t) < 1.15 && volLift(b, t) ? ok(null) : null; } },
    'l-abcd:fall': { src: 'day', len: 130, rule(b, t) { for (let k = t - 9; k <= t; k++) if (!(ma(b, 20, k) < ma(b, 20, k - 1))) return null; return b[t].c < ma(b, 20, t) && b[t].c / maxC(b, t - 60, t) <= 0.8 ? ok(null) : null; } },
    'l-abcd:D2ok': { src: 'day', len: 130, rule(b, t) { if (!d2base(b, t)) return null; const x = b[t]; return x.c >= b[t - 1].c && x.c > x.o ? ok(t - 2) : null; } },
    'l-abcd:D2bad': { src: 'day', len: 130, rule(b, t) { if (!d2base(b, t)) return null; const x = b[t]; return x.c < b[t - 1].c && x.c < x.o ? ok(t - 2) : null; } },
    'l-abcd:E': { src: 'day', len: 130, rule(b, t) { const res = maxH(b, t - 30, t - 1); return chg(b, t) >= 0.08 && b[t].c / b[t].o - 1 >= 0.05 && b[t].v >= avgV(b, t, 20) * 3 && b[t].c > res && b[t - 1].c < res * 0.97 && maxH(b, t - 30, t - 8) >= res * 0.99 && ma(b, 20, t) > ma(b, 60, t) * 0.97 ? ok(null) : null; } },
    // ⑤ 분할매매
    'l-split:pyramid': { src: 'day', len: 120, rule(b, t) { const res = maxH(b, t - 25, t - 1); return b[t].c > res && b[t - 1].c <= res && chg(b, t) >= 0.04 && b[t].v >= avgV(b, t, 20) * 2 && ma(b, 20, t) > ma(b, 60, t) && maxH(b, t - 25, t - 6) >= res * 0.99 ? ok(null) : null; } },
    'l-split:wick': { src: 'day', len: 120, rule(b, t) { for (let k = t - 30; k <= t - 12; k++) { const x = b[k]; if (!(x.v >= avgV(b, k, 20) * 4 && (x.h - Math.max(x.o, x.c)) / b[k - 1].c >= 0.06)) continue; const top = x.h; if (minC(b, k + 1, t) <= x.c * 0.95 && b[t].c >= top * 0.93 && b[t].c <= top * 0.99 && maxH(b, k + 1, t) < top * 0.99 && b[t].c > b[t - 5].c) return ok(k); } return null; } },
    'l-split:cut': { src: 'day', len: 120, rule(b, t) { return b[t].c < ma(b, 60, t) && b[t - 1].c > ma(b, 60, t - 1) * 0.99 && chg(b, t) <= -0.03 && ma(b, 60, t) > ma(b, 60, t - 20) ? ok(null) : null; } },
    'l-split:fut': { src: 'day', len: 120, rule(b, t) { const r = chg(b, t); return r >= 0.02 && r <= 0.05 && b[t].c > b[t].o && ma(b, 20, t) > ma(b, 60, t) && up20(b, t, 5) ? ok(null) : null; } },
    'l-split:avg': { src: 'day', len: 120, rule(b, t) { return b[t].c < ma(b, 60, t) * 0.97 && ma(b, 20, t) < ma(b, 20, t - 5) && ma(b, 60, t) < ma(b, 60, t - 10) && b[t].c / maxC(b, t - 20, t) <= 0.85 ? ok(null) : null; } },
  };
  function smartB(b, t, up) {
    for (let k = t - 40; k <= t - 15; k++) {
      if (k < 25 || !(chg(b, k) >= 0.12 && b[k].v >= avgV(b, k, 20) * 5)) continue;
      if (!(minL(b, k + 1, t) > b[k].o && b[t].c < b[k].c && maxH(b, k + 1, t) <= b[k].c * 1.25 && avgV(b, t + 1, 10) < b[k].v * 0.3)) continue;
      const s3 = ma(b, 20, t) - ma(b, 20, t - 3), past = ma(b, 20, t - 7) - ma(b, 20, t - 11);
      if (up ? s3 > 0 && past < 0 : s3 < 0) return ok(k);
    }
    return null;
  }
  function volBurst(b, k) { let m = 0; for (let i = Math.max(0, k - 120); i < k; i++) m = Math.max(m, b[i].v); return k >= 80 && b[k].v >= m * 2 && chg(b, k) >= 0.1 && chg(b, k) < 0.295 && b[k].c / b[k].o - 1 >= 0.05; } // 폭발 봉 = 거래량 + 10%↑ 마감 + 몸통 5%↑ 양봉
  function volLift(b, t) { for (let k = t - 25; k <= t - 5; k++) if (b[k].v >= avgV(b, k, 20) * 2 && b[k].c > b[k].o) return true; return false; } // 바닥에서 거래량 실은 양봉
  function d2base(b, t) { // D(t-2)·D+1(t-1) 연장 조정 — 직전에 매물대 근처까지 오른 상승 추세
    const res = maxH(b, t - 70, t - 3);
    return b[t - 2].c < b[t - 3].c && b[t - 1].c < b[t - 2].c && b[t - 3].c >= res * 0.9 && maxC(b, t - 8, t - 3) >= maxC(b, t - 40, t - 3) * 0.995 && b[t - 1].c / b[t - 3].c > 0.92 && up20(b, t - 3, 5);
  }
  L.realHelpers = { ma, maxH, maxC, minL, minC, avgV };

  // ---------- 표본 풀기: 정수 배열 → 봉 ----------
  // 일·주봉 한 봉 = [시가, 고가, 저가, 종가] (전 봉 종가 대비 0.1% 단위) + 거래량(구간 중앙값 대비 10% 단위). 지수 = 종가 변화(0.01% 단위) 하나.
  L.decodeReal = function (s, src, base, baseV) {
    const d = s.d, out = [];
    let p = 10000;
    if (src === 'idx') { for (let i = 0; i < d.length; i++) { p = p * (1 + d[i] / 10000); const c = Math.round(p * base / 100) / 100; out.push({ o: c, h: c, l: c, c, v: 0 }); } return out; }
    const rt = MT.roundTick || ((x) => Math.round(x));
    for (let i = 0; i < d.length; i += 5) {
      const f = base / 10000, P = (x) => rt(p * (1 + x / 1000) * f);
      const o = P(d[i]), c = P(d[i + 3]);
      out.push({ o, c, h: Math.max(o, c, P(d[i + 1])), l: Math.min(o, c, P(d[i + 2])), v: Math.max(1, Math.round(d[i + 4] / 10 * baseV)) });
      p = p * (1 + d[i + 3] / 1000);
    }
    return out;
  };
  // 기준가는 정해진 칸으로만 (종목 3,000~15,000원 500원 단위 · 지수 1,800~3,200 100 단위) — 도구가 이 칸 전부에서 정답 모양이 유지되는 표본만 골랐다
  L.realBases = (idx) => { const out = []; if (idx) for (let x = 1800; x <= 3200; x += 100) out.push(x); else for (let x = 3000; x <= 15000; x += 500) out.push(x); return out; };
  L.realBase = (x, idx) => { const g = idx ? 100 : 500, lo = idx ? 1800 : 3000, hi = idx ? 3200 : 15000; return Math.min(hi, Math.max(lo, Math.round(x / g) * g)); };
  // 문제 하나에 쓸 실제 표본 (없으면 null → 가짜 봉으로). seed 같으면 같은 표본·가격대
  L.pickReal = function (r, key, base) {
    const pool = (L.realBars || {})[key], rule = R[key];
    if (!pool || !pool.length || !rule) return null;
    const s = r.pick(pool);
    const b = L.decodeReal(s, rule.src, rule.src === 'idx' ? L.realBase(base || 2500, true) : L.realBase(base || 10000), r.int(80, 160) * 1000);
    b.kIdx = s.k == null ? null : s.k;
    b.real = true; b.lineOnly = rule.src === 'idx';
    return b;
  };
})(typeof window !== 'undefined' ? window : globalThis);
