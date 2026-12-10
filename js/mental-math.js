/* 암산 드릴 문제: 호가창·체결에서 자주 하는 어림 계산을 시간 재며 반복.
   MT.mental[key](rng) → { kind, q, book?, opts, a, exact, how }
   보기는 서로 1.5배 이상 떨어지게 만들어 "어림"으로 고를 수 있게 한다. 판정·점수(훈련)와 무관. */
(function (root) {
  const MT = root.MT;
  const won = (x) => MT.wonText(x);
  const pct = (x) => (x >= 0 ? '+' : '') + x.toFixed(1) + '%';
  // 정답 값 v 와 배수 목록으로 보기 4개 (중복 글자는 건너뜀)
  function choices(r, v, fmt, muls) {
    const right = fmt(v);
    const all = [right];
    for (const m of muls) { const t = fmt(v * m); if (all.length < 4 && all.indexOf(t) < 0) all.push(t); }
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    return { opts: all, a: all.indexOf(right) };
  }
  const MUL = (r) => r.pick([[0.5, 2, 3], [0.33, 0.5, 2], [0.5, 2, 0.25], [2, 3, 0.5]]);
  // 큰 금액을 2자리 유효숫자 "억·만"으로
  const wonR = (x) => { const d = Math.pow(10, Math.floor(Math.log10(Math.max(1, x))) - 1); return won(Math.round(x / d) * d); };

  MT.mental = {
    // 1. 가격 × 수량 → 금액
    amount(r) {
      const p = MT.roundTick(r.pick([r.int(1100, 4900), r.int(5000, 19900), r.int(20000, 98000)]));
      const q = r.int(2, 95) * 1000 * r.pick([1, 10]);
      const v = p * q;
      const s = choices(r, v, wonR, [10, 0.1, MUL(r)[1]]);
      const p2 = Math.round(p / Math.pow(10, Math.floor(Math.log10(p)) - 1)) * Math.pow(10, Math.floor(Math.log10(p)) - 1);
      return { kind: '가격 × 수량', q: MT.fmt(p) + '원 × ' + MT.fmt(q) + '주 ≈ ?', opts: s.opts, a: s.a, exact: won(v),
        how: '가격을 앞 두 자리로 줄여 ' + MT.fmt(p2) + '원으로 보고 곱합니다. 만 × 만 = 억: 1만 원 × 1만 주 = 1억 원. 자릿수(0이 몇 개)만 맞아도 보기 셋은 지워집니다.' };
    },
    // 2. 매수 1~5호가 → 안전 한도 (합계를 주지 않음)
    limit(r) {
      const p = MT.roundTick(r.int(1200, 18000));
      const rows = []; let tot = 0;
      for (let i = 0; i < 5; i++) { const pr = MT.upTicks(p, -i), q = r.int(8, 70) * 1000; rows.push([pr, q]); tot += pr * q; }
      const qs = rows.reduce((a, x) => a + x[1], 0);
      const mid = tot * 0.4;
      const s = choices(r, mid, (x) => '약 ' + wonR(x), MUL(r));
      return { kind: '안전 한도', q: '매수 1~5호가가 아래와 같습니다. 1회 안전 한도(합계의 30~50%)의 가운데쯤은?', book: rows, opts: s.opts, a: s.a,
        exact: '합계 ' + won(tot) + ' → 30~50% = ' + won(tot * 0.3) + ' ~ ' + won(tot * 0.5),
        how: '다섯 줄 가격은 거의 같으니 "1호가 가격 × 잔량 합": ' + MT.fmt(p) + '원 × ' + MT.fmt(qs) + '주 ≈ ' + wonR(p * qs) + '. 그 40%는 "반보다 조금 적게".' };
    },
    // 3. 금액 ÷ 가격 → 주식 수
    shares(r) {
      const p = MT.roundTick(r.int(1100, 60000));
      const m = r.pick([500, 1000, 2000, 3000, 5000]) * 1e4;
      const v = m / p;
      const fmtQ = (x) => { const d = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, x))) - 1)); return MT.fmt(Math.round(x / d) * d) + '주'; };
      const s = choices(r, v, fmtQ, [10, 0.1, MUL(r)[0]]);
      return { kind: '살 수 있는 주식 수', q: won(m) + '으로 ' + MT.fmt(p) + '원짜리를 사면 약 몇 주?', opts: s.opts, a: s.a, exact: MT.fmt(Math.floor(v)) + '주',
        how: '가격을 앞 두 자리로 줄이고(' + MT.fmt(p) + ' → ' + MT.fmt(Math.round(p / Math.pow(10, Math.floor(Math.log10(p)) - 1)) * Math.pow(10, Math.floor(Math.log10(p)) - 1)) + '원) 나눕니다. 1만 원짜리면 1,000만 원에 1,000주 — 이 기준에서 가격이 몇 배인지로 맞춥니다. ≈ ' + fmtQ(v) + '.' };
    },
    // 4. 평단 → 지금가 수익률
    ret(r) {
      const p0 = MT.roundTick(r.int(1200, 50000));
      const d = r.pick([-1, 1]) * r.range(0.6, 4.5);
      const p1 = MT.roundTick(p0 * (1 + d / 100));
      const v = (p1 / p0 - 1) * 100;
      const step = r.pick([1, 1.5, 2]);
      const cand = [v, v + step, v - step, -v, v * 2].map((x) => x);
      const right = pct(v);
      const all = [right]; cand.slice(1).forEach((x) => { const t = pct(x); if (all.length < 4 && all.indexOf(t) < 0) all.push(t); });
      for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
      const one = p0 / 100;
      return { kind: '수익률', q: '평단 ' + MT.fmt(p0) + '원, 지금 ' + MT.fmt(p1) + '원. 수익률은?', opts: all, a: all.indexOf(right), exact: pct(v),
        how: '평단의 1% = ' + MT.fmt(Math.round(one)) + '원 (평단 ÷ 100). 차이 ' + MT.fmt(Math.abs(p1 - p0)) + '원은 그 ' + (Math.abs(p1 - p0) / one).toFixed(1) + '배 → ' + pct(v) + '. 세금·수수료 약 0.2%를 빼면 실제 손익입니다.' };
    },
    // 5. 매도 합 ÷ 매수 합 (몇 배)
    ratio(r) {
      const b = r.int(20, 120) * 1000, x = r.pick([0.6, 1, 1.5, 2.5, 3.5]);
      const a = Math.round(b * x * r.range(0.9, 1.1) / 1000) * 1000;
      const v = a / b;
      const cats = ['1배 아래 (매수가 더 두꺼움 · 의심)', '1~2배 (보통)', '2~3배 (건강한 상승)', '3배 넘음 (위가 매우 무거움)'];
      const k = v < 1 ? 0 : v < 2 ? 1 : v < 3 ? 2 : 3;
      return { kind: '호가 비율', q: '매도 1~5호가 잔량 합 ' + MT.fmt(a) + '주, 매수 1~5호가 잔량 합 ' + MT.fmt(b) + '주. 비율은?', opts: cats, a: k, exact: v.toFixed(2) + '배',
        how: '앞 두 자리끼리 나눕니다: ' + MT.fmt(Math.round(a / 1000)) + ' ÷ ' + MT.fmt(Math.round(b / 1000)) + '. 매수 합을 두 번, 세 번 더해 보며 매도 합과 비교하면 빠릅니다.' };
    },
    // 6. 프로그램 ÷ 거래대금
    prog(r) {
      const val = r.int(3, 30) * 100;
      const want = r.pick([3, 7, 12, 18, 25]);
      const pg = Math.max(1, Math.round(val * want / 100 * r.range(0.85, 1.15)));
      const v = pg / val * 100;
      const cats = ['5% 아래', '5~10%', '10~15%', '15~20%', '20% 이상'];
      const k = v < 5 ? 0 : v < 10 ? 1 : v < 15 ? 2 : v < 20 ? 3 : 4;
      const opts = cats.slice(Math.max(0, Math.min(k - 1, 1)), Math.max(0, Math.min(k - 1, 1)) + 4);
      return { kind: '프로그램 비중', q: '거래대금 ' + MT.fmt(val) + '억, 프로그램 순매수 +' + pg + '억. 거래대금 대비 몇 %?', opts: opts, a: opts.indexOf(cats[k]), exact: v.toFixed(1) + '%',
        how: '거래대금의 10% = 끝자리 0 하나 떼기: ' + MT.fmt(val) + '억 → ' + MT.fmt(val / 10) + '억. +' + pg + '억이 그보다 큰지 작은지, 반(5%)·1.5배(15%)·2배(20%)와 비교합니다.' };
    },
    // 7. 상한가·+N% 가격
    limitUp(r) {
      const prev = MT.roundTick(r.int(1500, 90000));
      const n = r.pick([10, 20, 25, 27, 30]);
      const v = prev * (1 + n / 100);
      const fmtP = (x) => '약 ' + MT.fmt(MT.roundTick(x)) + '원';
      const s = choices(r, v, fmtP, [(1 + (n - 10) / 100) / (1 + n / 100), (1 + (n + 10) / 100) / (1 + n / 100), (1 + n / 200) / (1 + n / 100)]);
      return { kind: '등락률 가격', q: '기준가(어제 종가) ' + MT.fmt(prev) + '원. +' + n + '% 가격은?' + (n === 30 ? ' (상한가)' : ''), opts: s.opts, a: s.a, exact: MT.fmt(MT.roundTick(v)) + '원',
        how: '10% = 기준가 ÷ 10 = ' + MT.fmt(Math.round(prev / 10)) + '원. ' + n + '%는 그 ' + (n / 10) + '배 = ' + MT.fmt(Math.round(prev * n / 100)) + '원을 더합니다. (실제 상한가는 호가 단위로 내림)' };
    },
    // 8. 벽 소진 %
    wall(r) {
      const w0 = r.int(40, 150) * 1000;
      const used = r.pick([0.3, 0.5, 0.7, 0.85]) * r.range(0.95, 1.05);
      const left = Math.round(w0 * (1 - used) / 100) * 100;
      const v = (1 - left / w0) * 100;
      const cats = ['50% 아래 · 아직', '50~70% · 지켜봄', '70% 넘음 · 돌파 매수 자리'];
      const k = v < 50 ? 0 : v < 70 ? 1 : 2;
      return { kind: '벽 소진', q: '처음 ' + MT.fmt(w0) + '주였던 매도벽이 지금 ' + MT.fmt(left) + '주 남았습니다. 얼마나 먹혔나?', opts: cats, a: k, exact: v.toFixed(0) + '% 소진',
        how: '남은 양이 처음의 30%(≈ 3분의 1보다 조금 적게) 아래면 70% 넘게 먹힌 것입니다. 처음 ' + MT.fmt(w0) + '주의 30% ≈ ' + MT.fmt(Math.round(w0 * 0.3)) + '주.' };
    },
  };
  MT.mentalNames = { amount: '가격 × 수량', limit: '안전 한도', shares: '주식 수', ret: '수익률', ratio: '호가 비율', prog: '프로그램 비중', limitUp: '등락률 가격', wall: '벽 소진' };
  MT.mentalTarget = 10; // 목표 초 (흔히 실전에서는 몇 초 안에 판단해야 해서 정한 연습 기준)
})(typeof window !== 'undefined' ? window : globalThis);
