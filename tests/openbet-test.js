// 시가 베팅 정석 (v25): 레슨 자리 · 갭 구간 숫자 · 판정 훈련 · 새 상황 3개의 실제 움직임 · 연결된 곳들의 기준 일치
const fs = require('fs'), path = require('path');
module.exports = function (MT, ok) {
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
  ['js/openbet/openbet-std.js', 'js/openbet/openbet-drill.js', 'js/openbet/scen-openbet.js'].forEach((f) => ok(rd(f).split('\n').length <= 700, 'lines ' + f));
};
