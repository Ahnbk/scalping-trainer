// v31 실전 사례 따라 하기: 가이드대로 하면 끝까지 되는가 · 실제 일봉/영상 숫자와 같은가 · 안내 글이 화면과 맞는가 · 금지 문구
const fs = require('fs');
const path = require('path');
module.exports = function (MT, ok) {
  const ROOT = path.join(__dirname, '..'), R = MT.replay;
  ok(!!R && R.cases.length === 17, 'replay: 17 cases', R && R.cases.length);
  if (!R) return;
  ok(!MT.allScenarios().some((s) => /^r-/.test(s.id)) && R.cases.every((c) => MT.scenarioById('r-' + c.id) === R.byId('r-' + c.id)), 'replay: found only by id');
  ok(new Set(R.cases.map((c) => c.id)).size === 17, 'replay: ids unique');
  // 실제 일봉 [저, 고, 종] (네이버 일봉, tools/cache/case). 저녁·장 전 시장 값은 넣지 않는다
  const DAY = {
    kcs: { '8/23': [6940, 9040, 9040], '8/24': [null, 11190, 9240] }, nine: { '8/24': [4700, 5970, 5260] }, lg: { '6/2': [330000, 438000, 392500] }, enertork: { '5/27': [36550, 43800, 43800] },
    doosan: { '6/4': [40750, 42900, 42650], '6/5': [null, 46250, 45900] }, rainbow: { '2/11': [365500, 410000, 399000] }, hynix: { '9/19': [348000, 360000, 353000], '9/22': [345500, 359000, 351000], '9/23': [null, 363000, 361000] },
    samba: { '9/27': [986000, null, 986000], '9/30': [973000, 1003000, 977000] }, rotem: { '2/6': [57200, 73000, 71500], '2/7': [null, 81100, 79600] }, aju: { '5/19': [16300, 19950, 17280] }, ligda: { '4/22': [962000, 1118000, 1020000] },
    lignex: { '3/4': [592000, null, null], '3/5': [null, 792000, 763000] }, tcc: { '4/28': [18990, 22650, 22600], '4/29': [20800, 22950, 21350] },
  };
  const OPEN = { kcs: 7000, nine: 4735, lg: 423000, enertork: 36900, doosan: 40900, rainbow: 369000, hynix: 351500, samba: 1047000, rotem: 60800, aju: 17450, ligda: 970000, tcc: 19050 };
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
  fs.readdirSync(path.join(ROOT, 'js/replay')).forEach((f) => { const n = fs.readFileSync(path.join(ROOT, 'js/replay', f), 'utf8').split('\n').length; ok(n <= 700, 'replay lines ' + f, n); });
  const app = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8'), idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  ok(app.includes("parts[1] === 'case'") && app.includes('MT.replay.entry()') && ['replay-core', 'tape-video', 'replay-a', 'replay-b', 'replay-c', 'replay-d', 'replay-view'].every((x) => idx.includes('js/replay/' + x + '.js')), 'replay wired');
};
