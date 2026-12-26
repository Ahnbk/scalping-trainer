// v31 실전 사례 따라 하기: 가이드대로 하면 끝까지 되는가 · 실제 일봉/영상 숫자와 같은가 · 안내 글이 화면과 맞는가 · 금지 문구
const fs = require('fs');
const path = require('path');
module.exports = function (MT, ok) {
  const ROOT = path.join(__dirname, '..'), R = MT.replay;
  ok(!!R && R.cases.length === 15, 'replay: 15 cases', R && R.cases.length);
  if (!R) return;
  ok(!MT.allScenarios().some((s) => /^r-/.test(s.id)) && R.cases.every((c) => MT.scenarioById('r-' + c.id) === R.byId('r-' + c.id)), 'replay: found only by id');
  ok(new Set(R.cases.map((c) => c.id)).size === 15, 'replay: ids unique');
  // 실제 일봉 [저, 고, 종] (네이버 일봉, tools/cache/case). 저녁·장 전 시장 값은 넣지 않는다
  const DAY = {
    kcs: { '8/23': [6940, 9040, 9040], '8/24': [null, 11190, 9240] }, nine: { '8/24': [4700, 5970, 5260] }, lg: { '6/2': [330000, 438000, 392500] }, enertork: { '5/27': [36550, 43800, 43800] },
    doosan: { '6/16': [54200, 59800, 59600], '6/17': [56500, 63200, 59400] }, rainbow: { '2/11': [365500, 410000, 399000] }, hynix: { '9/19': [144700, 155700, 152800] },
    samba: { '9/27': [986000, null, 986000], '9/30': [973000, 1003000, 977000] }, rotem: { '2/6': [57200, 73000, 71500], '2/7': [null, 81100, 79600] }, aju: { '5/19': [16300, 19950, 17280] }, ligda: { '4/22': [962000, 1118000, 1020000] },
    lignex: { '3/4': [592000, null, null], '3/5': [null, 792000, 763000] }, tcc: { '4/28': [18990, 22650, 22600], '4/29': [20800, 22950, 21350] },
  };
  const OPEN = { kcs: 7000, nine: 4735, lg: 423000, enertork: 36900, doosan: 55500, rainbow: 369000, hynix: 154700, samba: 1047000, rotem: 60800, aju: 17450, ligda: 970000, tcc: 19050 };
  const BAN = /리노|만쥬|전황|디앤서|원정연|이종호|이진호|부자회사원|Gemini|제미나이|수익\s*보장|원금\s*보장|무조건\s*(수익|오른|상승)|매수\s*추천|지금\s*사세요/;
  const num = (x) => +x.replace(/,/g, '');
  const play = (c, bot, each) => {
    const sc = R.byId('r-' + c.id), b = sc.build(R.SEED, R.VAR), sim = new MT.Sim(b.spec, R.SEED), fired = {};
    while (!sim.done) {
      sim.step();
      if (each) each(sim, b, null);
      if (bot === 'early' && sim.t === 3) sim.buy(sc.buyOptions ? sc.buyOptions[0].won : null, sc.buyOptions ? sc.buyOptions[0].key : null);
      const gi = bot === 'guide' ? MT.dueGuide(sim, b.guides, fired) : -1;
      if (gi < 0) continue;
      const g = b.guides[gi]; fired[gi] = true;
      if (each) each(sim, b, g);
      if (g.wait === 'buy') { const o = g.opt && sc.buyOptions.find((x) => x.key === g.opt); sim.buy(o ? o.won : null, o ? o.key : null); }
      if (g.wait === 'sellHalf') sim.sell(0.5, 'sellHalf');
      if (g.wait === 'sellAll') sim.sell(1, 'sellAll');
    }
    return { b: b, sim: sim, n: Object.keys(fired).length, res: MT.scoreRun(sim, b.checks, { startPosition: b.spec.startPosition }) };
  };
  R.cases.forEach((c) => {
    const days = {}, bad = [];
    const guide = play(c, 'guide', (sim, b, g) => {
      const ck = MT.simClock(b.spec, sim.t), p = sim.target().price;
      if (!g) { const d = days[ck.name] = days[ck.name] || { l: p, h: p }; d.l = Math.min(d.l, p); d.h = Math.max(d.h, p); d.c = p; return; }
      const hms = g.sit.match(/^(\d\d:\d\d:\d\d)\./), hm = g.sit.match(/^(\d\d):(\d\d)(?::\d\d)?(?:대|부터|\.)/);
      const at = ck.str.split(':').reduce((a, x) => a * 60 + +x, 0);
      if (hms && Math.abs(at - hms[1].split(':').reduce((a, x) => a * 60 + +x, 0)) > 1) bad.push('t' + g.t + ' ' + hms[1] + '≠' + ck.str);
      if (hm && Math.abs(at - (+hm[1] * 3600 + +hm[2] * 60)) > 90) bad.push('t' + g.t + ' ' + hm[0] + '≠' + ck.str);
      g.marks.forEach((m) => { const x = m[0] === 'book:px' && m[1].match(/(\d[\d,]{3,})원/); if (x && Math.abs(num(x[1]) / p - 1) > 0.012) bad.push('t' + g.t + ' ' + m[1] + ' vs ' + p); });
      const s = g.sit.match(/^(?:\d\d:\d\d(?::\d\d)?\. )?(\d[\d,]{3,})원[,.]/); if (s && Math.abs(num(s[1]) / p - 1) > 0.006) bad.push('t' + g.t + ' ' + s[0] + ' vs ' + p);
    });
    ok(guide.res.score >= 95 && guide.n === guide.b.guides.length, 'replay guide ' + c.id, guide.res.score + ' ' + guide.n + '/' + guide.b.guides.length);
    ok(guide.sim.pos.qty === 0 && guide.sim.pnl().won > 0, 'replay guide closes in profit ' + c.id, guide.sim.pnl().won);
    ok(play(c, 'none').res.score <= 40, 'replay idle ' + c.id);
    ok(play(c, 'early').res.score <= 50, 'replay early ' + c.id);
    ok(!bad.length, 'replay guide text = screen ' + c.id, bad.join(' | '));
    Object.keys(DAY[c.id] || {}).forEach((d) => { const w = DAY[c.id][d], g = days[d] || {}; ok((w[0] == null || g.l === w[0]) && (w[1] == null || g.h === w[1]) && (w[2] == null || g.c === w[2]), 'replay daily bar ' + c.id + ' ' + d, JSON.stringify(g) + ' want ' + w); });
    if (OPEN[c.id]) ok(guide.b.spec.stocks.tgt.openPx === OPEN[c.id], 'replay open ' + c.id);
    ok(new Set(guide.b.guides.map((g) => g.look)).size === guide.b.guides.length, 'replay look labels unique ' + c.id);
    ok(guide.b.guides.some((g) => /세 가지를 스스로 묻습니다/.test(g.sit)) && guide.b.guides.every((g) => g.sit && g.th && g.why && g.act), 'replay guide full ' + c.id);
    ok(R.LEVEL[c.level] && c.psych.length === 4 && c.think.length >= 3 && c.pick.length >= 2 && c.why.length >= 2 && c.tl.length >= 3 && c.tl.every((r) => r.length === 3) && c.doc.length && c.fact.length && c.fill.length && c.lesson && c.result, 'replay page full ' + c.id);
    const txt = JSON.stringify([c, guide.b.guides]); ok(!BAN.test(txt), 'replay banned words ' + c.id, (txt.match(BAN) || [])[0]);
    ok((c.video || []).every((v) => /^https:\/\/www\.youtube\.com\/(watch\?v=[\w-]{11}$|results\?search_query=)/.test(v[1])), 'replay video url ' + c.id);
  });
  // 영상에서 읽은 숫자: 그 시각의 잔량이 화면에 그대로
  const at = (id, t) => { const c = R.caseOf(id), b = R.byId('r-' + id).build(), s = new MT.Sim(b.spec, R.SEED); while (s.t < t) s.step(); return s; };
  ['nine', 'kcs'].forEach((id) => {
    const b = R.byId('r-' + id).build(), s = new MT.Sim(b.spec, R.SEED), fr = R.frames(b.spec.stocks.tgt.tape), miss = []; let k = 1; // 첫 장면은 구간이 시작되는 순간이라 다음 장면부터
    while (!s.done && k < fr.length) { s.step(); const f = fr[k]; if (s.t >= f.t - 1e-6) { const T = s.target(); if (s.t < f.t + MT.Sim.DT && (T.price !== f.price || JSON.stringify(T.book.asks) !== JSON.stringify(f.asks) || JSON.stringify(T.book.bids) !== JSON.stringify(f.bids))) miss.push(f.t); k++; } }
    ok(k === fr.length && !miss.length, 'replay tape as filmed ' + id, k + '/' + fr.length + ' ' + miss.slice(0, 5));
  });
  const wall = at('nine', 46.5).target().book.asks[0]; ok(wall.price === 5500 && wall.qty === 1762, 'replay nine wall 1,762 left', JSON.stringify(wall));
  const end = (id) => { const r = play(R.caseOf(id), 'guide'), buys = r.sim.log.filter((e) => e.type === 'buy'), q = buys.reduce((a, e) => a + e.qty, 0); return { q: q, avg: buys.reduce((a, e) => a + e.qty * e.price, 0) / q, won: r.sim.pnl().won, pct: r.sim.pnl().pct }; };
  const K = end('kcs'), N = end('nine'), G = end('lg'), E = end('enertork');
  ok(K.q === 12404 && Math.abs(K.avg / 8989 - 1) < 0.002 && Math.abs(K.won / 22430000 - 1) < 0.06, 'replay kcs qty/avg/profit', JSON.stringify(K));
  ok(N.q === 13494 && Math.abs(N.avg / 5390 - 1) < 0.002 && N.won > 0, 'replay nine qty/avg', JSON.stringify(N));
  ok(Math.abs(G.pct - 2.64) < 0.25 && Math.abs(E.pct - 1.78) < 0.15, 'replay lg/enertork result', G.pct + ' ' + E.pct);
  // v31.1 영상 호가에서 호가창을 직접 눌렀을 때: 현재가가 아니라 매도 1호가·매수 1호가로 가린다
  const s1 = at('nine', 12.25), a1 = s1.target().book.asks[0].price, b1 = s1.target().book.bids[0].price;
  ok(s1.target().price === a1 && MT.crossNow(s1.target(), 'buy', a1) && s1.rest('buy', a1, {}).err === 'cross' && s1.rest('sell', a1, { frac: 1 }).err === 'noQty' && !MT.crossNow(s1.target(), 'sell', a1) && MT.crossNow(s1.target(), 'sell', b1), 'replay tape cross by book', a1 + ' ' + b1);
  let wrong = 0, seen = 0; // 걸어 둔 주문은 반대쪽 1호가가 그 값에 닿은 순간에만, 그 값에 체결된다
  ['nine', 'kcs'].forEach((id) => { [-3, -1, 1, 3].forEach((n) => { const s = at(id, id === 'nine' ? 13 : 78); s.buy(); let o = null; while (!s.done && MT.tapeNow(s.target())) {
    const T = s.target(); if (!s.resting().length) { o = n < 0 ? s.rest('buy', MT.upTicks(T.book.bids[0].price, n), {}) : s.rest('sell', MT.upTicks(T.book.asks[0].price, n), { frac: 0.5 }); if (o.err) break; }
    s.step(); const f = s.checkRest(), X = s.target(); if (!MT.tapeNow(X)) break; const hit = o.side === 'buy' ? X.book.asks[0].price <= o.price : X.book.bids[0].price >= o.price; if (!!f.length !== hit || (f.length && f[0].price !== o.price)) wrong++; seen += f.length; } }); });
  ok(!wrong && seen > 10, 'replay tape resting fills only when book reaches', wrong + ' / ' + seen);
  const s2 = at('nine', 24.25); s2.pos = { qty: 10000, avg: 5380, realized: 0, cost: 53800000, entries: 1 }; const o2 = s2.rest('sell', 5310, { frac: 1 }); s2.step(); ok(!o2.err && !s2.checkRest().length, 'replay tape no fill above best bid');
  const m2 = s2.modifyRest(o2.id, s2.target().book.bids[0].price); ok(m2.fill && m2.fill.price <= s2.target().book.bids[0].price && Number.isInteger(m2.fill.price) && !s2.pos.qty, 'replay tape modify to cross', JSON.stringify(m2));
  // 나눠 걸기: 걸어 둔 것도 차례로 센다. 취소하면 그 차례가 다시 빈다
  const s3 = at('nine', 13), q1 = s3.rest('buy', 5340, {}), q2 = s3.rest('buy', 5330, {}); s3.cancelRest(q1.id); const q3 = s3.rest('buy', 5320, {});
  ok(q1.qty === 10000 && q2.qty === 3494 && q3.qty === 10000, 'replay resting buys in order', [q1.qty, q2.qty, q3.qty].join());
  s3.cancelSide('buy'); s3.buy(); s3.runTo(43); s3.buy(); const r1 = s3.rest('sell', 5600, { frac: 0.5 }), r2 = s3.rest('sell', 5650, { frac: 0.5 }), r3 = s3.rest('sell', 5700, { frac: 1 });
  ok(s3.pos.qty === 13494 && r1.qty === 1000 && r2.qty === 4000 && r3.qty === 8494, 'replay resting sells in order', [r1.qty, r2.qty, r3.qty].join());
  const s4 = at('hynix', 9), h1 = s4.buy(); ok(h1.k === 0 && Math.abs(h1.qty * h1.price / 1.5e8 - 1) < 0.01, 'replay first add is not counted with the start position', h1.qty);
  // v32.1 나인테크: 규칙 손절(−1% 아래에서 전량)로 끝내면 뒤 단계는 점수에서 뺀다. 겁나서 일찍 판 것 · 다시 산 것은 그대로 채점
  const cutRun = (when, re) => { const b = R.byId('r-nine').build(), s = new MT.Sim(b.spec, R.SEED); s.runTo(13.25); const e = s.buy(); let cut = null;
    while (!s.done) { s.step(); const px = s.target().book.bids[0].price; if (!cut && when(s, (px / e.price - 1) * 100)) cut = s.sell(1, 'sellAll'); else if (cut && re && s.t === 43) s.buy(); }
    return Object.assign({ ret: cut && cut.ret }, MT.scoreRun(s, b.checks, {})); };
  const cA = cutRun((s, p) => p <= -1.5), cB = cutRun((s, p) => s.t === 17.5 && p > -1), cC = cutRun((s, p) => p <= -1.5, true);
  ok(cA.ret <= -1 && cA.score === 90 && !cA.items.some((x) => x.mark === '✗') && cA.rows.length === 6, 'v32.1 nine stop-loss by the rule scores 90', cA.score + ' ' + cA.ret);
  ok(cB.ret > -1 && cB.score < 60, 'v32.1 nine sold before the stop level is still marked down', cB.score + ' ' + cB.ret);
  ok(cC.score < cA.score && cC.items.some((x) => x.mark === '✗'), 'v32.1 nine bought again must also be sold', cC.score);
  // 사흘짜리: 날마다 프로그램 누적을 새로 세고, 걸어 둔 주문은 그날로 끝나고, 종가·시초가를 날마다 알린다
  const L3 = R.line(353000, 351500).day(348000, 360000); L3.to(14, 360000).to(56, 348000).to(76, 352500).auction(80, 353000); // 지어낸 사흘짜리 판 (지금 사례에는 사흘짜리가 없다)
  L3.day(345250, 359000).next(82, 349000).to(88, 345250).to(98, 359000).to(104, 351500).auction(107, 351000); L3.day(353000, 363000).next(109, 355500).to(124, 363000).to(134, 361000);
  L3.segs.forEach((x) => { if (!x.auction) x.prog = 12; });
  const spec3 = { duration: 134, trade: 'tgt', betWon: 1e8, clock: R.clock([[0, '09:00:00', '9/19'], [80, '15:30:00', '9/19', 0, 0], [80, '09:00:00', '9/22', 3], [107, '15:30:00', '9/22', 3, 0], [107, '09:00:00', '9/23', 4], [134, '15:30:00', '9/23', 4]]), stocks: { tgt: { name: '시험전자', role: '주문 종목', prev: 353000, startPct: (351500 / 353000 - 1) * 100, openPx: 351500, liqEok: 60, valueStart: 400, progQty: 200, segs: L3.segs } } };
  const s5 = new MT.Sim(spec3, R.SEED), say = MT.makeCommentator(s5), T5 = s5.target(), news = []; let left = null, gap = 0;
  while (!s5.done) { s5.step(); s5.checkRest(); news.push(...say().map((x) => x.who + x.text)); const nm = MT.simClock(s5.spec, s5.t).name, last = T5.hist.filter((x) => x.d === T5.dayNo);
    if (nm === '9/22' && T5.status !== 'auction' && left === null && s5.t < 100) { s5.rest('buy', T5.lower, {}); left = 1; }
    if (T5.dayNo === 2) { left = s5.resting().length; if (last.length < 6) gap = Math.max(gap, Math.abs(T5.progBefore())); } }
  ok(T5.dayNo === 2 && gap === 0, 'replay day 3 program starts from zero', gap); ok(left === 0 && s5.expired === 1, 'replay day 2 order expires', left + ' ' + s5.expired);
  const cnt = (x) => news.filter((n) => n.startsWith(x)).length; ok(cnt('다음 날 시초가') === 2 && cnt('15:30 종가 353,000') === 1 && cnt('15:30 종가 351,000') === 1, 'replay each close and open is told once', news.filter((n) => /종가|시초가/.test(n)).join(' | '));
  fs.readdirSync(path.join(ROOT, 'js/replay')).forEach((f) => { const n = fs.readFileSync(path.join(ROOT, 'js/replay', f), 'utf8').split('\n').length; ok(n <= 700, 'replay lines ' + f, n); });
  const app = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8'), idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  ok(app.includes("parts[1] === 'case'") && fs.readFileSync(path.join(ROOT, 'js/hub/train-list.js'), 'utf8').includes('MT.replay.entry()') && ['replay-core', 'tape-video', 'replay-a', 'replay-b', 'replay-c', 'replay-d', 'replay-view'].every((x) => idx.includes('js/replay/' + x + '.js')), 'replay wired');
};
