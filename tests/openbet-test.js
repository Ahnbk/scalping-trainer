// 시가 베팅 정석 (v25): 레슨 자리 · 갭 구간 숫자 · 판정 훈련 · 새 상황 3개의 실제 움직임 · 연결된 곳들의 기준 일치
const fs = require('fs'), path = require('path');
module.exports = function (MT, ok) {
  const nm0 = { theme: '테마', lead: '가나', tgt: '다라' };
  const S = MT.openbetStd, D = MT.day, IDS = ['L11f', 'L11g', 'L11h', 'L11i'];
  const ids = MT.lessons.map((L) => L.id), i = ids.indexOf('L11e');
  ok(ids.slice(i + 1, i + 5).join() === IDS.join(), 'openbet lessons after L11e', ids.slice(i, i + 5).join());
  ok(IDS.every((t) => S.bank.filter((q) => q.tag === t).length >= 6) && new Set(S.bank.map((q) => q.id)).size === S.bank.length, 'openbet quiz per lesson');
  // 갭 구간 경계
  ok([[-0.1, 'down'], [0, 'flat'], [1.99, 'flat'], [2, 'best'], [6.99, 'best'], [7, 'high'], [9.99, 'high'], [10, 'over'], [30, 'over']].every(([g, k]) => S.zoneOf(g).k === k), 'gap zone edges');
  const bad = [];
  ['down', 'flat', 'best', 'high', 'over'].forEach((k) => { for (let s = 1; s <= 500; s++) { const q = S.gapQ(MT.rng(s), k); if (S.zoneOf(q.gap).k !== k) bad.push(k + s + ':' + q.gap.toFixed(2)); } });
  ok(!bad.length, 'gap question number always inside its zone', bad.slice(0, 3).join());
  // 판정 훈련
  const di = MT.sceneDrills.findIndex((x) => x.id === 'openbet-std');
  ok(di > 0 && MT.sceneDrills[di - 1].id === 'jongga-high', 'openbet drill after jongga-high');
  const seen = {}; let broken = 0;
  for (let s = 1; s <= 400; s++) S.drill.set(MT.rng(s)).forEach((q) => {
    seen[q.tag + ':' + q.a] = 1;
    if (!q.verdict || !q.know || !q.know.t || !q.guide || !q.look || !q.opts[q.a] || /NaN|undefined|null/.test(q.why + q.q + JSON.stringify(q.guide) + JSON.stringify(q.look))) broken++;
  });
  const need = ['갭:0', '갭:1', '갭:2', '갭:3', '예상체결:0', '예상체결:1', '예상체결:2', 'NXT:0', 'NXT:1', 'NXT:2', 'NXT:3', '사는 자리:0', '사는 자리:1', '사는 자리:2', '파는 규칙:0', '파는 규칙:1', '종배와 구분:0', '종배와 구분:1'];
  ok(!broken && need.every((k) => seen[k]), 'openbet drill complete and every branch appears', broken + ' ' + need.filter((k) => !seen[k]).join());
  // 화면 글: 이름 · 없어진 제도 · 단정
  const all = JSON.stringify([S.lessons, S.bank]) + S.drill.intro + JSON.stringify(MT.openbetScen.variants.map((v) => [MT.variantInfo.openbet[v], MT.psychData.openbet[v]]));
  ok(!/만쥬|수급단타왕|원정연|전황|디앤서|이진호|침착해|동주|키움|영웅문|\[0\d{3}\]|시간외 단일가|100% 허수/.test(all), 'openbet no names or stale terms');
  // 새 상황: 09:03 뒤 진입 · 갭 구간 · 정답대로 하면 나오는 결과
  const sc = MT.scenarioById('openbet'), NEW = MT.openbetScen.variants;
  ok(NEW.length === 3 && NEW.every((v) => sc.variants.includes(v) && MT.variantInfo.openbet[v] && MT.psychOf('openbet', v)), 'openbet 3 new situations registered');
  const zone = { '10분시간손절': 'best', 'NXT과열_눌림재돌파': 'high', '조용한NXT_본장수급': 'best' };
  const res = [];
  NEW.forEach((v) => { for (let s = 1; s <= 25; s++) {
    const b = sc.build(s, v), sim = new MT.Sim(b.spec, s), fired = {}, t0 = sim.target();
    const note = (x) => res.push(v + s + ' ' + x);
    if (S.zoneOf((t0.openPx / t0.prev - 1) * 100).k !== zone[v]) note('gap');
    if (MT.simClock(b.spec, b.checks.entry.from).sec < 9 * 3600 + 180) note('early');
    let buyT = null, last = 0, minHold = 99;
    while (!sim.done) { sim.step(); const gi = MT.dueGuide(sim, b.guides, fired);
      if (sim.pos.qty) { minHold = Math.min(minHold, sim.target().price / sim.target().openPx - 1); }
      if (gi >= 0) { fired[gi] = true; const g = b.guides[gi];
        if (g.wait === 'buy') { if (sim.target().price <= sim.target().openPx) note('buy under open'); sim.buy(); buyT = sim.t; }
        if (g.wait === 'sellHalf') sim.sell(0.5, 'sellHalf');
        if (g.wait === 'sellAll') { last = sim.pnl().pct; if (v === '10분시간손절' && MT.simClock(b.spec, sim.t).sec - MT.simClock(b.spec, buyT).sec < 600) note('not 10 min'); sim.sell(1, 'sellAll'); } } }
    if (v === '10분시간손절' ? Math.abs(last) >= 1 : last < 1.5) note('result ' + last.toFixed(2));
    if (minHold < 0) note('under open while holding');
    const sco = MT.scoreRun(sim, b.checks); if (sco.score < 90) note('score ' + sco.score);
  } });
  ok(!res.length, 'openbet new situations behave as told', res.slice(0, 5).join(' | ') + ' n=' + res.length);
  // 보강 상황 4개 (v25.2): 장전 예상체결 · 두 후보 · 수급 없는 재돌파 · 09:03 전 급등. 모든 상황에 선물 카드
  { const S2 = MT.openbetScen2, V = S2.V, out = [];
    ok(S2.variants.length === 4 && sc.variants.length === 14 && S2.variants.every((v) => sc.variants.includes(v) && MT.variantInfo.openbet[v] && MT.psychOf('openbet', v)), 'openbet 4 more situations registered');
    ok(sc.variants.every((v) => { const f = sc.build(3, v).spec.stocks.fut; return f && f.display === 'summary' && f.segs[f.segs.length - 1].to >= sc.build(3, v).spec.duration - 2; }), 'openbet futures card in every situation');
    // 선물 방향만 보고 결과를 맞힐 수 없게: 오르는 날의 실패, 밀리는 날의 수익이 하나씩은 있다
    const end = (v) => { const f = S2.FUT[v]; return f[f.length - 1][1]; }, res2 = (v) => MT.variantInfo.openbet[v][0];
    ok(sc.variants.some((v) => end(v) > 0.2 && res2(v) !== '수익') && sc.variants.some((v) => end(v) < 0 && res2(v) === '수익'), 'openbet futures do not give the answer away');
    S2.variants.forEach((v) => { for (let s = 1; s <= 25; s++) {
      const b = sc.build(s, v), sim = new MT.Sim(b.spec, s), fired = {}, note = (x) => out.push(v + s + ' ' + x), g0 = sim.target();
      const texts = JSON.stringify(b.guides.map((g) => [g.sit, g.why, g.act, g.look])); if (/undefined|NaN|null/.test(texts)) note('text');
      b.guides.forEach((g) => { if (!g.when && !MT.lookMarks[g.look]) note('mark ' + g.look); });
      let last = 0, minHold = 99, peak = 0, low = 99, leadOver = 0, over = 0, preV = 0, preLine = 0;
      while (!sim.done) { sim.step(); const st = sim.target(), rel = st.price / st.openPx - 1, sec = MT.simClock(b.spec, sim.t).sec;
        if (sec <= 32400) { if (MT.openKnown(st) && st.curSeg.pre) preLine++; preV = Math.max(preV, st.expWon || 0); if (v === V.pre && sec < 32280) peak = Math.max(peak, st.pctNow()); }
        if (v === V.early && sec < 32580) peak = Math.max(peak, st.price);
        if (v === V.early && sec > 32440 && sec < 32560) low = Math.min(low === 99 ? 1e9 : low, st.price);
        if (v === V.two && sim.stocks.lead.price >= sim.stocks.lead.openPx && sim.t > 2) leadOver++;
        if (v === V.weak && sim.t > 26 && sim.t < 30 && rel > 0) { over++; if (st.curSeg.prog >= 0) note('weak prog'); }
        if (sim.pos.qty) minHold = Math.min(minHold, rel);
        const gi = MT.dueGuide(sim, b.guides, fired);
        if (gi >= 0) { fired[gi] = true; const g = b.guides[gi];
          if (g.wait === 'buy') { if (rel <= 0) note('buy under open'); if (sec < 32580) note('early'); sim.buy(); }
          if (g.wait === 'sellHalf') sim.sell(0.5, 'sellHalf');
          if (g.wait === 'sellAll') { last = sim.pnl().pct; sim.sell(1, 'sellAll'); } } }
      if (S.zoneOf((g0.openPx / g0.prev - 1) * 100).k !== 'best') note('gap');
      if (MT.scoreRun(sim, b.checks).score < 90) note('score');
      if (v !== V.weak) { if (last < 1.5) note('result ' + last.toFixed(2)); if (minHold < 0) note('under open while holding'); }
      if (v === V.pre && (peak < 8 || preV < 5e9 || preLine || sim.target().high > g0.prev * 1.12)) note('pre ' + [peak, preV, preLine]);
      if (v === V.early && low / peak - 1 > -0.045) note('fomo ' + (low / peak - 1));
      if (v === V.two && leadOver) note('lead over open');
      if (v === V.weak && over < 5) note('weak never over open');
      // 09:03 전에 산 사람은 낮은 점수
      const s3 = new MT.Sim(b.spec, s); s3.runTo(4); s3.buy(); while (!s3.done) s3.step();
      if (MT.scoreRun(s3, b.checks).score > 50) note('early buyer scores');
    } });
    // 마지막 급락이 화면에 실제로 나온다 · 안내 글의 '무너졌습니다'가 그 순간의 값과 맞다
    const slow = []; sc.variants.forEach((v) => { for (let s = 1; s <= 10; s++) { const b = sc.build(s, v), sim = new MT.Sim(b.spec, s), g = b.spec.stocks.tgt.segs.slice(-1)[0]; while (!sim.done) sim.step(); if (Math.abs(sim.target().pctNow() - g.pct) > 0.6) slow.push(v + s + ':' + sim.target().pctNow().toFixed(1) + '/' + g.pct); } });
    ok(!slow.length, 'openbet last fall finishes on screen', slow.slice(0, 4).join());
    for (let s = 1; s <= 25; s++) { const b = sc.build(s, V.weak), sim = new MT.Sim(b.spec, s); sim.runTo(b.guides[3].t); if (sim.target().price >= sim.target().openPx) out.push('weak fall not under open ' + s); }
    // 수치 변동 '많이'에서도 신호 전에 시가를 넘지 않는다
    const early = []; S2.variants.filter((v) => v !== V.early).forEach((v) => { for (let s = 1; s <= 40; s++) { const b = MT.varyApply(sc.build(s, v), s, 'mid').built, sim = new MT.Sim(b.spec, s), x = b.checks.entry ? b.checks.entry.from : 26; while (sim.t < x - 0.5) { sim.step(); const st = sim.target(); if (MT.openKnown(st) && MT.simClock(b.spec, sim.t).sec > 32410 && st.price > st.openPx) { early.push(v + s + '@' + sim.t); break; } } } });
    ok(!early.length, 'openbet varied numbers never cross the open before the signal', early.slice(0, 4).join());
    ok(!out.length, 'openbet 4 more situations behave as told', out.slice(0, 5).join(' | ') + ' n=' + out.length);
    ok(S2.variants.every((v) => D.POOL[3].main.some((p) => p[0] === 'openbet' && p[1] === v) && D.CARD.openbet(nm0, v) !== D.CARD.openbet(nm0, '성공') && !/시가 베팅|관망|undefined/.test(D.CARD.openbet(nm0, v))) && D.techOf('openbet', V.weak) === 'openbet', 'openbet day cards v25.2'); }
  // 하루 실전 카드 · 장세
  const nm = { theme: '테마', lead: '가나', tgt: '다라' };
  ok(NEW.every((v) => D.POOL[3].main.some((p) => p[0] === 'openbet' && p[1] === v) && D.CARD.openbet(nm, v) !== D.CARD.openbet(nm, '성공') && !/시가 베팅|관망/.test(D.CARD.openbet(nm, v))), 'openbet day cards');
  // 그림 숫자 = 레슨 글 숫자
  { const n = S.fig.N, P = S.fig.PATH, txt = S.lessons[2].cards[0].b + S.lessons[2].cards[2].b;
    ok([n.prev, n.open, n.buy, n.half[0], n.half[1], n.goal, n.cut].every((v) => txt.includes(MT.fmt(v))) && Math.abs(n.goal / n.buy - 1.05) < 0.001 && Math.abs(n.cut / n.buy - 0.98) < 0.001, 'openbet figure numbers match the card');
    ok(P.filter((x) => x[0] <= 3.8).every((x) => x[1] > n.prev && x[1] <= n.open) && P.filter((x) => x[0] >= 4.2).every((x) => x[1] > n.open), 'openbet figure path holds prev close then stays over open'); }
  // 연결: 커리큘럼 · 로드맵 · 용어 · 옛 기준이 남지 않음
  const rd = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  ok(/lm:L11f\+L11g\+L11h\+L11i/.test(rd('js/curriculum.js')) && /sc:openbet-std/.test(rd('js/curriculum.js')), 'openbet in curriculum');
  ok(IDS.every((t) => rd('js/road/road-data.js').includes("'" + t + "'")) && /"lesson":"s:L11f"/.test(rd('js/terms/terms-data.js')), 'openbet in road and terms');
  ok(!/\+3~8%/.test(rd('js/sim/scen-open.js')) && !/09:00~09:15|08:00~09:15/.test(rd('js/market-guide.js')), 'openbet old numbers gone');
  { const noV = (rd('index.html').match(/(?:src|href)="(?:js|css)\/[^"]+"/g) || []).filter((x) => !/\?v=\d+/.test(x) && !/gate\.js/.test(x)); ok(!noV.length, 'every js/css tag has a ?v= stamp', noV.join()); }
  ['js/openbet/openbet-std.js', 'js/openbet/openbet-drill.js', 'js/openbet/scen-openbet.js', 'js/openbet/scen-openbet2.js'].forEach((f) => ok(rd(f).split('\n').length <= 700, 'lines ' + f));
};
