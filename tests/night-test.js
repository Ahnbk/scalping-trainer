// v29 퇴근 후 과정 시험: 레슨·문제 완결성 · 연결 id · 저녁 훈련의 시각과 값 · 판별 훈련 정답 · 해설 · 격리 · 700줄
const fs = require('fs');
const path = require('path');
module.exports = function (MT, ok) {
  const ROOT = path.join(__dirname, '..'), N = MT.night, C = MT.courses.w;
  ok(!!C && C.base === '#w/' && C.key === 'w-' && N.lessons.length === 9 && N.scenes.length === 3 && N.scenarios.length === 2, 'night: course registered');
  const BAN = /대구남자|만쥬|디앤서|전황|수급단타왕|리노|침착해|(?<!자)동주|키움|영웅문|\[0\d{3}\]|수익\s*보장|원금\s*보장|무조건\s*(수익|오른|상승)|반드시 오른|매수\s*추천|지금\s*사세요/;
  const bad = [];
  N.lessons.forEach((l) => {
    if (l.cards.length < 3 || l.cards.length > 5) bad.push(l.id + ' cards');
    if (!l.check || !l.check.why || !l.check.opts[l.check.a]) bad.push(l.id + ' check');
    if (l.scene && !N.scenes.find((s) => s.id === l.scene)) bad.push(l.id + ' scene');
    if (l.train && !MT.scenarioById(l.train)) bad.push(l.id + ' train');
    if (l.drill && !N.drills[l.drill]) bad.push(l.id + ' drill');
    l.cards.forEach((c) => {
      const t = c.t + c.b + (c.tip || '') + (c.more ? c.more.b : '');
      if (BAN.test(t)) bad.push(l.id + ' ' + t.match(BAN)[0]);
      if (c.caseCard && !/^\[과거 사례\]/.test(c.t)) bad.push(l.id + ' case title');
      (t.match(/href="#[^"]+"/g) || []).forEach((h) => { // 카드 속 링크가 실제 레슨·훈련으로 간다
        const m = /#(?:([a-z])\/)?(learn|train)\/(.+)"/.exec(h); if (!m) return;
        const co = MT.courses[m[1] || 's'], p = m[3].split('/');
        const hit = m[2] === 'learn' ? (co ? co.lessons : MT.lessons).some((x) => x.id === p[0]) : p[0] === 'scene' ? ((co && co.scenes) || []).some((x) => x.id === p[1]) : !!MT.scenarioById(p[0]) || ['day', 'game', 'pad', 'hts'].includes(p[0]);
        if (!hit) bad.push(l.id + ' link ' + h);
      });
    });
  });
  ok(!bad.length, 'night: lessons content and links', bad.slice(0, 6).join(' | '));
  const per = {}, qb = N.quizBank;
  qb.forEach((q) => { per[q.tag] = (per[q.tag] || 0) + 1; if (BAN.test(q.q + q.opts.join() + q.why) || !q.opts[q.a] || new Set(q.opts).size !== q.opts.length) bad.push(q.id); });
  ok(!bad.length && new Set(qb.map((q) => q.id)).size === qb.length && N.lessons.every((l) => per[l.id] >= 3), 'night: quiz >=3 per lesson, valid', JSON.stringify(per) + bad.join());
  // 판별 훈련: 모양 · 짚는 자리 · 숫자와 정답이 서로 맞는지
  const vis = [], K = N.kinds;
  N.scenes.forEach((d) => { for (let s = 1; s <= 60; s++) d.set(MT.rng(s)).forEach((q) => { if (!q.opts[q.a] || !q.why || !q.look.length || !q.know || !q.guide.act || BAN.test(q.q + q.why + q.opts.join())) vis.push(d.id + ':' + q.kind); }); });
  for (let s = 1; s <= 200; s++) {
    const e = K.eve(MT.rng(s)), v = e.vals, up = (v.now / v.close - 1) * 100;
    if (v.prog / v.val < 0.095 || v.val < 500) vis.push('eve val');
    if (e.a < 2 && (v.nas <= -1 || up > 5 || v.now > v.high || ['nas', 'risk', 'chase', 'first', 'sell', 'onlyEv'].includes(e.kind))) vis.push('eve buy ' + e.kind + up);
    if (e.kind === 'chase' && !(up > 5 && v.now > v.high)) vis.push('eve chase');
    if (e.kind === 'nas' && v.nas > -1) vis.push('eve nas');
    const m = K.am(MT.rng(s)), p = m.pct;
    if ((m.kind === 'gap' && !(p >= 2 && p <= 5)) || (m.kind === 'big' && p <= 5) || (['cut', 'dip'].includes(m.kind) && !(p < 0 && p > -1.5)) || (m.kind === 'pre' && p > -1.5)) vis.push('am ' + m.kind + p);
    const z = K.size(MT.rng(s)); if ((z.kind === 'over') !== (z.plan > z.max)) vis.push('size');
  }
  ok(!vis.length, 'night: scene answers match their numbers', Array.from(new Set(vis)).slice(0, 6).join());
  let db = 0; Object.keys(N.drills).forEach((k) => { for (let s = 1; s <= 80; s++) { const q = N.drills[k](MT.rng(s)); if (q.opts.length !== 4 || !q.opts[q.a] || !q.why || new Set(q.opts).size !== 4) db++; } });
  ok(Object.keys(N.drills).length === 3 && !db, 'night: calc drills valid', db);
  // 움직이는 훈련: 시각 · 값 · 안내 글의 시각이 화면 시계와 맞는지 · 나스닥 카드 움직임
  const w = [], clk = (t) => { const m = /(\d\d):(\d\d)/.exec(t); return m ? +m[1] * 3600 + +m[2] * 60 : null; };
  N.scenarios.forEach((sc) => sc.variants.forEach((v) => { for (const seed of [1, 2, 3, 5, 8, 13, 21, 34]) {
    const b = sc.build(seed, v), sim = new MT.Sim(b.spec, seed), at = sc.id + '/' + v + '/' + seed, fired = {}, tg = () => sim.target();
    const secs = (t) => { const seg = b.spec.clock.filter((c) => c.from <= t).pop(); return clk(seg.at) + (t - seg.from) * seg.scale; };
    const night = sc.id === 'w-night', day2 = b.spec.clock.find((c) => c.day === 1).from;
    while (!sim.done) {
      sim.step();
      const t = sim.t, up = (tg().price / b.spec.stocks.tgt.closePx - 1) * 100, sec = secs(t);
      if (t < day2 && sec > 20 * 3600 + 5) w.push(at + ' past 20:00 @' + t);
      if (tg().price >= tg().limit) w.push(at + ' limit');
      if (night && b.checks.entry && t >= 24 && t <= 40 && !(up > 0 && up <= 5 && tg().price < b.spec.stocks.tgt.lines[0].price)) w.push(at + ' entry place ' + up.toFixed(1) + '@' + t);
      const g = MT.dueGuide(sim, b.guides, fired);
      if (g >= 0) { fired[g] = true; const x = b.guides[g], c = clk(x.sit); if (c != null && Math.abs(c - sec) > 185) w.push(at + ' sit ' + x.sit.slice(0, 16) + ' screen ' + Math.floor(sec / 3600) + ':' + Math.floor(sec % 3600 / 60)); if (x.wait === 'buy') sim.buy(); if (x.wait === 'sellHalf') { const pl = (tg().price / sim.pos.avg - 1) * 100; if (pl < 1.9 || pl > 5.2) w.push(at + ' half at ' + pl.toFixed(2)); sim.sell(0.5, 'sellHalf'); } if (x.wait === 'sellAll') { const pl = (tg().price / sim.pos.avg - 1) * 100; if (/3분손절|08시급락|막판급락|평단아래/.test(v) && !(pl > -2.95 && pl < 0)) w.push(at + ' cut at ' + pl.toFixed(2)); sim.sell(1, 'sellAll'); } }
    }
    b.guides.forEach((g, i) => { if (!fired[i] && !g.when && !g.ifFlat) w.push(at + ' guide not shown ' + i); if (!MT.lookMarks[g.look]) w.push(at + ' look ' + g.look); if (!MT.thinkMap[sc.id][g.look]) w.push(at + ' think ' + g.look); });
  } }));
  ok(!w.length, 'night: evening clock, prices and guide times fit', w.length + ' ' + Array.from(new Set(w)).slice(0, 8).join(' | '));
  const m = []; N.scenarios.forEach((sc) => sc.variants.forEach((v) => { const p = MT.psychData[sc.id][v]; if (!p || ['mind', 'flow', 'why', 'trap'].some((k) => !p[k] || p[k].length < 15 || p[k].length > 240 || BAN.test(p[k])) || !MT.variantInfo[sc.id][v]) m.push(sc.id + v); }));
  ok(!m.length, 'night: every situation explained', m.join());
  // 날이 바뀌면 오늘 누적은 새로 센다 (모든 과정): 프로그램이 거래대금보다 클 수 없고, 전날 누적이 이어지지 않는다
  const dy = []; MT.allScenarios().forEach((sc) => sc.variants.forEach((v) => { const b = sc.build(3, v), sim = new MT.Sim(b.spec, 3); let first = 1; while (!sim.done) { sim.step(); const s = sim.target(); if (s.dayClose == null) continue; if (first && Math.abs(s.progCum) > 3) dy.push(sc.id + '/' + v + ' carry ' + s.progCum); first = 0; if (Math.abs(s.progCum) * 1e8 > s.value * 0.4) dy.push(sc.id + '/' + v + ' ' + (s.progCum * 1e10 / s.value).toFixed(0) + '%'); } }));
  ok(!dy.length, 'day change: program and value count from zero', Array.from(new Set(dy.map((x) => x.replace(/ [-\d.]+%?$/, '')))).slice(0, 6).join(' | '));
  // v29.2 점검에서 고친 것
  const sq = { q: 'x', opts: ['가', '나', '다', '라'], a: 1 }, pos = {}, rr = MT.rng(7);
  for (let i = 0; i < 200; i++) { const z = MT.shuffleQ(sq, rr); if (z.opts[z.a] !== '나' || z.opts.slice().sort().join() !== '가,나,다,라') pos.bad = 1; pos[z.a] = 1; }
  const both = Array.from({ length: 50 }, () => MT.shuffleQ({ opts: ['가', '둘 다', '나'], a: 1 }, rr));
  ok(!pos.bad && pos[0] && pos[1] && pos[2] && pos[3] && both.every((z) => z.opts[2] === '둘 다' && z.a === 2) && sq.a === 1 && ['js/lessons.js', 'js/lesson-guide.js', 'js/quiz.js'].every((f) => /MT\.shuffleQ\(/.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))), 'v29.2 check options are shuffled everywhere');
  const left = []; N.scenarios.forEach((sc) => sc.variants.forEach((v) => { // 저녁에 걸어 둔 주문은 다음 날로 넘어가지 않는다
    const b = sc.build(3, v), sim = new MT.Sim(b.spec, 3); let o = null, gone = 0;
    while (!sim.done) { sim.step(); const s = sim.target(); if (!o && sim.t >= 2) { o = sim.rest('buy', MT.upTicks(s.lower, 2), { won: 1e6 }); if (o.err) left.push(sc.id + v + o.err); } sim.checkRest(); if (sim.expired) { gone += sim.expired; sim.expired = 0; } if (s.dayClose != null && sim.resting().some((x) => x === o)) left.push(sc.id + v + ' kept'); }
    if (gone !== 1) left.push(sc.id + v + ' gone ' + gone);
  }));
  { const sc = N.scenarios[0], b = sc.build(3, '미국선물급락_안산다'), sim = new MT.Sim(b.spec, 3); while (!sim.done) { sim.step(); if (sim.t === 30) sim.rest('buy', MT.upTicks(b.spec.stocks.tgt.closePx, -3), { won: 5e6 }); sim.checkRest(); } if (sim.log.some((e) => e.type === 'buy')) left.push('filled next day'); }
  ok(!left.length, 'v29.2 evening orders end with the day', left.slice(0, 5).join(' | '));
  const say = []; N.scenarios[1].variants.forEach((v) => { const b = N.scenarios[1].build(3, v), sim = new MT.Sim(b.spec, 3), c = MT.makeCommentator(sim), out = []; while (!sim.done) { sim.step(); c().forEach((x) => out.push(x.text)); } if (out.some((x) => /동시호가 시작/.test(x)) || out.filter((x) => x.includes('09:00 시가 ' + MT.fmt(sim.target().openPx) + '원')).length !== 1) say.push(v); });
  ok(!say.length, 'v29.2 09:00 is told as the opening price', say.join());
  const voc = Object.keys(MT.courses).filter((c) => !(MT.terms || []).some((t) => !(t.courses || []).length || t.courses.includes(c)));
  ok(!voc.length, 'v29.2 every course has glossary terms', voc.join());
  // 격리 · 단원 길
  ok(!MT.scenarios.some((s) => /^w-/.test(s.id)) && !MT.day.TECHS?.some?.((x) => /^w-/.test(x)), 'night: not mixed into scalping list');
  const ids = C.UNITS.flatMap((u) => u[1]), dr = C.UNITS.flatMap((u) => u[2].concat(u[3]));
  ok(ids.join() === N.lessons.map((l) => l.id).join() && N.scenes.concat(N.scenarios).every((x) => dr.includes(x.id)), 'night: units cover all lessons and drills');
  ok(/data-course="w"/.test(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')), 'night: tab in index.html');
  const big = fs.readdirSync(path.join(ROOT, 'js/night')).filter((f) => fs.readFileSync(path.join(ROOT, 'js/night', f), 'utf8').split('\n').length > 700);
  ok(!big.length, 'night: files <= 700 lines', big.join());
};
