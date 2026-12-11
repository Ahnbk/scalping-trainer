/* 짝꿍매매 게임 — 하루 진행 (계좌 · 콤보 · HTS 종료 · 저장 · 도감) + 자동 플레이어(시험·난이도 측정용).
   화면이 없는 순수 계산이라 node 시험에서도 그대로 돈다. 저장 키 'game-pair' (요약만, 수 KB). */
(function (root) {
  const MT = root.MT;
  const PG = MT.pairGame;

  // ---------- 저장 ----------
  const KEY = 'game-pair';
  PG.load = () => Object.assign({ level: 1, cleared: [0, 0, 0], best: {}, days: [], codex: {}, todayDone: {} }, MT.store.get(KEY, {}));
  PG.save = (g) => MT.store.set(KEY, g);
  PG.todaySeed = (lv, d) => { const x = d || new Date(); return (x.getFullYear() * 10000 + (x.getMonth() + 1) * 100 + x.getDate()) * 10 + lv; };

  // ---------- 하루 ----------
  PG.newDay = function (lv, daily) {
    const st = PG.newDayFrom(daily ? PG.todaySeed(lv) : (Date.now() % 1e9) + lv, lv);
    st.daily = !!daily;
    return st;
  };
  // 판 하나 반영. sim: 들어간 판의 엔진(패스면 null)
  PG.applyRound = function (st, choice, sim, hints) {
    const L = PG.LEVELS[st.lv - 1];
    const round = st.rounds[st.i];
    const res = PG.scoreRound(round, choice, sim, hints || 0);
    const won = sim && sim.pos.cost ? Math.round(sim.pnl().won) : 0;
    st.account += won;
    if (res.score >= 80) { st.combo++; st.bestCombo = Math.max(st.bestCombo, st.combo); } else st.combo = 0;
    if (won < 0) st.stops++; else if (won > 0) st.stops = 0; // 연속 손절 (패스는 그대로)
    const out = { i: st.i, kind: round.kind, choice: choice, score: res.score, items: res.items, won: won, combo: st.combo, hints: hints || 0 };
    st.results.push(out);
    st.i++;
    const dayPct = (st.account / st.account0 - 1) * 100;
    if (st.stops >= L.maxStops) st.over = 'stops';
    else if (dayPct <= -L.maxLoss) st.over = 'loss';
    else if (st.i >= st.rounds.length) st.over = 'done';
    return out;
  };
  PG.summary = function (st) {
    const sc = st.results.map((x) => x.score);
    const avg = sc.length ? Math.round(sc.reduce((a, b) => a + b, 0) / sc.length) : 0;
    const full = st.over === 'done' && st.results.length === st.rounds.length;
    return { at: Date.now(), lv: st.lv, daily: st.daily, seed: st.seed, n: st.results.length, avg: avg, won: st.account - st.account0,
      pct: +((st.account / st.account0 - 1) * 100).toFixed(2), bestCombo: st.bestCombo, over: st.over, clear: full && avg >= 80 };
  };
  // 하루 마감: 기록 · 단계 열기 · 도감. 돌려줌: { sum, unlocked(새로 열린 단계 번호), newCards[] }
  PG.finishDay = function (st) {
    const g = PG.load();
    const sum = PG.summary(st);
    g.days.push(sum); g.days = g.days.slice(-30);
    const b = g.best[st.lv] || {};
    g.best[st.lv] = { avg: Math.max(b.avg || 0, sum.avg), combo: Math.max(b.combo || 0, sum.bestCombo), pct: Math.max(b.pct == null ? -99 : b.pct, sum.pct) };
    let unlocked = 0;
    if (sum.clear) { g.cleared[st.lv - 1] = (g.cleared[st.lv - 1] || 0) + 1; if (g.cleared[st.lv - 1] >= PG.CLEAR_DAYS && g.level === st.lv && st.lv < PG.LEVELS.length) { g.level = st.lv + 1; unlocked = g.level; } }
    if (st.daily) g.todayDone[st.lv] = PG.todaySeed(st.lv);
    const newCards = [];
    st.results.forEach((x) => { const c = g.codex[x.kind] || {}; if (!c.seen) newCards.push(x.kind); c.seen = 1; if (x.score >= 80) c.star = 1; g.codex[x.kind] = c; });
    PG.save(g);
    return { sum: sum, unlocked: unlocked, newCards: newCards };
  };

  // ---------- 엔진 보조 ----------
  PG.d5 = (s) => { const hs = s.hist; return s.progCum - (hs.length > 5 ? hs[hs.length - 6].prog : s.def.progStart || 0); };
  // 1등주 상한가 매수잔량 기록 → 급감(상풀림 조짐) 판단. 자동 플레이어와 화면 경고가 같은 기준을 쓴다
  PG.lockTrack = () => {
    const hist = [];
    return {
      push(lead) { const locked = lead.status === 'locked'; hist.push(locked ? lead.book.lockedQty || 0 : 0); if (hist.length > 12) hist.shift(); return locked; },
      drain(ratio) { return hist.length > 8 && hist[0] > 0 && hist[hist.length - 1] > 0 && hist[hist.length - 1] < hist[0] * ratio; },
    };
  };
  PG.makeSim = (round) => new MT.Sim(round.built.spec, round.seed);
  // 판이 끝났는가: 다 팔았거나 · 대본 끝 · 안 들어가고 신호 창이 지남
  PG.roundOver = function (round, sim, soldAt) {
    if (sim.done) return true;
    if (soldAt != null && sim.t >= soldAt + 2) return true;
    const en = round.built.checks.entry;
    if (!sim.pos.cost && en && sim.t > en.lateTo + 8) return true;
    return false;
  };

  // ---------- 자동 플레이어 (시험·난이도 측정) ----------
  // style 'rule' = 책대로 (잠김 1초 뒤 진입 · +1.5% 절반 · 상풀림/잔량 급감/프로그램 ▼/5분에 전량) · 'random' = 아무렇게나
  PG.bot = function (round, style, r) {
    const L = round.card;
    const choice = style === 'rule' ? L.best[0] : r.pick(PG.SIZES).k;
    if (choice === 'pass') return { choice: choice, sim: null };
    const amt = PG.betOf(choice);
    const sim = PG.makeSim(round);
    const lead = sim.stocks.lead, tgt = sim.target();
    let lockAt = null, buyAt = null, soldAt = null, wasLocked = false; const lt = PG.lockTrack();
    const rb = r.range(5, 50), rs = r.range(5, 60);
    while (!PG.roundOver(round, sim, soldAt)) {
      sim.step();
      if (soldAt != null) continue;
      if (style === 'random') {
        if (buyAt == null && sim.t >= rb) { if (sim.buy(amt)) buyAt = sim.t; }
        else if (buyAt != null && sim.t >= buyAt + rs) { sim.sell(1); soldAt = sim.t; }
        continue;
      }
      const locked = lt.push(lead);
      if (locked && lockAt == null) lockAt = sim.t;
      if (buyAt == null) {
        if (lockAt != null && sim.t >= lockAt + 1 && locked) { if (sim.buy(amt)) buyAt = sim.t; }
        continue;
      }
      if (locked) wasLocked = true;
      const pl = sim.pnl().pct;
      if (pl >= 1.5 && !sim.log.some((e) => e.type === 'sellHalf')) sim.sell(0.5);
      const drain = locked && lt.drain(0.6);
      if ((wasLocked && !locked) || drain || PG.d5(tgt) < -0.3 || sim.t - buyAt >= 92) { sim.sell(1); soldAt = sim.t; }
    }
    return { choice: choice, sim: sim };
  };
  // 하루를 자동으로: 돌려줌 요약
  PG.botDay = function (seed, lv, style) {
    const st = PG.newDayFrom(seed, lv);
    const r = MT.rng(seed + 99);
    while (!st.over) {
      const round = st.rounds[st.i];
      const p = PG.bot(round, style, r);
      PG.applyRound(st, p.choice, p.sim, 0);
    }
    return Object.assign(PG.summary(st), { results: st.results });
  };
  PG.newDayFrom = function (seed, lv) { const L = PG.LEVELS[lv - 1]; return { seed: seed, lv: lv, daily: false, rounds: PG.makeDay(seed, lv), i: 0, account0: PG.ACCOUNT, account: PG.ACCOUNT, results: [], combo: 0, bestCombo: 0, stops: 0, hintsLeft: L.hints, over: null }; };
})(typeof window !== 'undefined' ? window : globalThis);
