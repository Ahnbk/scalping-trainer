/* 퇴근 후 과정 — 계산 문제(무한): 살 금액 · 저녁 주문 한도 · 갭하락 손실. drill(rng) → { kind, q, opts(4), a, why } */
(function (root) {
  const MT = root.MT;
  const N = MT.night = MT.night || {};
  const mix = MT.mixOpts, man = (v) => MT.fmt(Math.round(v / 1e4)) + '만 원', won = (v) => MT.fmt(Math.round(v)) + '원';
  // 서로 겹치지 않는 오답 고르기
  const four = (r, right, list) => mix(r, right, list.filter((x, i) => x !== right && list.indexOf(x) === i));

  N.drills = {
    // 살 금액 = 잃어도 되는 돈 ÷ 손절 폭
    amount(r) {
      const cut = r.pick([1, 1.5, 2, 2.5]), base = r.int(2, 12) * 100 * 1e4, risk = Math.round(base * cut / 100), c = four(r, man(base), [man(base * 2), man(base / 2), man(risk * cut), man(base * 1.5), man(base * 3)]);
      return { kind: '살 금액', q: '한 번에 ' + won(risk) + '까지 잃어도 됩니다. 손절은 −' + cut + '%입니다. 최대 살 금액은?', opts: c.opts, a: c.a,
        why: won(risk) + ' ÷ ' + (cut / 100) + ' = ' + man(base) + '. 갭하락하면 더 잃을 수 있으니 이 금액은 최대치입니다.' };
    },
    // 저녁 한 번 주문 = 매수 1~5호가 합계의 30% 안
    thin(r) {
      const sum = r.int(3, 20) * 1000 * 1e4, right = sum * 0.3, c = four(r, man(right), [man(sum), man(sum * 0.6), man(sum * 0.03), man(sum * 1.3)]);
      return { kind: '저녁 주문 한도', q: '19:40, 매수 1~5호가를 더하니 ' + man(sum) + '입니다. 한 번에 넣는 돈은 얼마까지입니까?', opts: c.opts, a: c.a, why: man(sum) + ' × 30% = ' + man(right) + '. 내가 팔 때 받아 줄 돈이 이만큼뿐이라고 생각합니다.' };
    },
    // 갭하락하면 시장가 손절은 시가 근처에 팔린다
    gap(r) {
      const buy = r.int(20, 90) * 500, cut = MT.roundTick(buy * 0.985), open = MT.roundTick(buy * (1 - r.pick([3, 4, 5]) / 100)), qty = r.pick([100, 200, 300, 500]);
      const real = (buy - open) * qty, plan = (buy - cut) * qty, c = four(r, won(real), [won(plan), '0원', won(real * 2), won(real + plan)]);
      return { kind: '갭하락 손절', q: won(buy) + '에 ' + qty + '주를 샀습니다. 손절은 ' + won(cut) + ' 시장가입니다. 다음 날 ' + won(open) + '에 시작해 그 값에 팔렸습니다. 손실은? (수수료·세금 빼고)', opts: c.opts, a: c.a,
        why: '(' + won(buy) + ' − ' + won(open) + ') × ' + qty + '주 = ' + won(real) + '. 손절가가 아니라 시작한 값에 팔립니다. 지정가였다면 아예 안 팔렸을 수 있습니다.' };
    },
  };
  N.drillNames = { amount: '살 금액', thin: '저녁 주문 한도', gap: '갭하락 손절' };
})(typeof window !== 'undefined' ? window : globalThis);
