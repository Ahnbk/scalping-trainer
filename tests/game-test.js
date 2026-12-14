// 짝꿍 게임: 판 대본 모양 · 판 카드 정답 · 자동 플레이어 통과율(난이도 측정) · 저장
module.exports = function (MT, ok) {
  const PG = MT.pairGame;
  const KINDS = Object.keys(PG.KINDS);
  // 1) 판 대본: 종류마다 seed 1~120
  KINDS.forEach((k) => {
    let bad = 0;
    for (let s = 1; s <= 120; s++) {
      const b = PG.buildRound(k, s);
      const st = b.spec.stocks;
      const good = b.spec && st.lead && st.tgt && b.checks && b.guides.length && b.spec.duration > 30 && (b.checks.entry || b.checks.noEntry);
      if (!good) bad++;
    }
    ok(bad === 0, 'game round shape ' + k, bad);
  });
  // 2) 하루: 단계마다 판 수 · 함정 수 · 1단계 첫 판 정석 · 같은 seed 같은 하루 · 카드 정답 존재
  PG.LEVELS.forEach((L) => {
    let bad = 0;
    for (let s = 1; s <= 200; s++) {
      const d = PG.makeDay(s, L.n);
      const traps = d.filter((x) => x.kind !== 'ok').length;
      if (d.length !== PG.ROUNDS || traps !== L.traps || (L.n === 1 && d[0].kind !== 'ok') || d.some((x) => !x.card.best.length)) bad++;
    }
    const a = PG.makeDay(42, L.n).map((x) => x.kind + x.seed).join(), b = PG.makeDay(42, L.n).map((x) => x.kind + x.seed).join();
    ok(bad === 0 && a === b, 'game day shape level ' + L.n, bad);
  });
  // 3) 규칙대로 하는 플레이어는 모든 종류에서 원칙 80점 이상 (깰 수 있는 판인지)
  KINDS.forEach((k) => {
    let low = 0, n = 0, ex = '';
    for (let s = 1; s <= 40; s++) {
      const round = PG.makeDay(s * 3 + 1, 3).find((x) => x.kind === k) || PG.makeDay(s * 5 + 2, 1).find((x) => x.kind === k);
      if (!round) continue;
      const p = PG.bot(round, 'rule', MT.rng(s), PG.ACCOUNT);
      const res = PG.scoreRound(round, p.choice, p.sim, 0); n++;
      if (res.score < 80) { low++; if (!ex) ex = s + ': ' + res.score + ' ' + res.items.map((x) => x.mark + x.text).join(' / '); }
    }
    ok(low <= n * 0.05, 'game rule player wins ' + k + ' (' + (n - low) + '/' + n + ')', ex);
  });
  // 4) 난이도: 단계별 하루 통과율 (통과 = 6판 다 하고 원칙 평균 80+)
  const rate = {};
  PG.LEVELS.forEach((L) => {
    ['rule', 'random'].forEach((sty) => {
      let c = 0; const N = 60;
      for (let s = 1; s <= N; s++) if (PG.botDay(s * 13 + L.n, L.n, sty).clear) c++;
      rate[L.n + sty] = Math.round(c / N * 100);
    });
  });
  console.log('  game clear rate % ' + JSON.stringify(rate));
  ok(rate['1rule'] >= 90 && rate['3rule'] >= 75, 'game rule player clears most days', JSON.stringify(rate));
  ok(rate['1random'] <= 40 && rate['3random'] <= 10, 'game random player rarely clears', JSON.stringify(rate));
  // 5) HTS 종료: 연속 손절 한도에서 끝남
  const st = PG.newDayFrom(5, 3);
  const fake = { pos: { cost: 1, qty: 0 }, pnl: () => ({ won: -20000, pct: -1 }), log: [], target: () => ({}) };
  const orig = PG.scoreRound; PG.scoreRound = () => ({ score: 50, items: [] });
  PG.applyRound(st, 'full', fake, 0); PG.applyRound(st, 'full', fake, 0);
  PG.scoreRound = orig;
  ok(st.over === 'stops' && st.results.length === 2, 'game ends on consecutive stops (level 3: 2)', st.over);
  // 호가 얇은 짝꿍: 줄여서(최소) 들어가는 것이 정답 · 최소 금액만 합계의 30~50% 안 · 2,000원대 5원 단위
  { let bad = 0, n = 0, ex = '';
    for (let s = 1; s <= 300 && n < 60; s++) {
      const d = PG.makeDay(s, 3); const x = d.find((y) => y.kind === 'thinPair'); if (!x) continue; n++;
      const c = x.card, wonSum = c.bidSum * 1e8;
      const good = c.best.indexOf('min') >= 0 && c.score.std < 50 && c.score.full < 50 && PG.betOf('min') <= wonSum * 0.5 && PG.betOf('std') > wonSum * 0.5 && MT.tickSize(c.px) === 5 && c.cap >= 900;
      if (!good) { bad++; if (!ex) ex = s + ' ' + JSON.stringify({ best: c.best, bid: c.bidSum, px: c.px, cap: c.cap }); }
    }
    ok(n >= 20 && bad === 0, 'game thinPair card: size down to min (' + n + ')', ex); }
  ok(MT.lessons.find((l) => l.id === 'L7').cards.some((c) => c.t.indexOf('호가 단위') >= 0) && MT.quizBank.filter((q) => /^q7[5-9]$/.test(q.id)).length === 5 && MT.tickSize(4980) === 5 && MT.tickSize(5010) === 10, 'L7 book depth · tick card and quiz');
};
