// v18 리노 과정 시험: 레슨·퀴즈 완결성 · 연결 id · 판별 훈련 모양 · 금지 표현 · 실존 종목 위치 · 격리 · 700줄
const fs = require('fs');
const path = require('path');
module.exports = function (MT, ok) {
  const ROOT = path.join(__dirname, '..');
  const L = MT.leeno || {};
  const C = MT.courses.l;
  ok(!!C && C.base === '#l/' && C.key === 'l-', 'leeno: course registered');
  ok((L.lessons || []).length === 12, 'leeno: 12 lessons', (L.lessons || []).length);
  const BAN = /리노|LeenoTV|나는주식트레이더다|Gemini|제미나이|만쥬|디앤서|수익\s*보장|원금\s*보장|무조건\s*(수익|오른|상승)|확실히\s*오른|매수\s*추천|지금\s*사세요/;
  const STOCK = /아난티|위닉스|한진칼|윙입푸드|동성제약|동진쎄미켐|셀트리온|아시아나|우리기술투자|에어부산|SFA|아진산업|일지테크|화천기계|HLB|경인양행|서암기계|일신석재|미코|메가엠디|메가스터디|삼익악기|현대엘리베이터|현대중공업/;
  const bad = [];
  (L.lessons || []).forEach((l) => {
    if (!(l.cards.length >= 3 && l.cards.length <= 5)) bad.push(l.id + ' cards ' + l.cards.length);
    const ck = l.check; if (!ck || !(ck.a >= 0 && ck.a < ck.opts.length) || !ck.why) bad.push(l.id + ' check');
    l.cards.forEach((c, i) => {
      const t = c.t + c.b + (c.more ? c.more.t + c.more.b : '');
      if (BAN.test(t)) bad.push(l.id + '#' + i + ' ban ' + t.match(BAN)[0]);
      if (STOCK.test(t) && !c.caseCard) bad.push(l.id + '#' + i + ' real stock outside [과거 사례]');
      if (c.caseCard && !/^\[과거 사례\]/.test(c.t)) bad.push(l.id + '#' + i + ' caseCard title');
      if (c.opinion && !/^\[보완 의견\]/.test(c.t)) bad.push(l.id + '#' + i + ' opinion title');
      if (c.more && !(c.more.t && /원 자료 외/.test(c.more.b))) bad.push(l.id + '#' + i + ' more (보완 의견 표시)');
      if (/91\.03|16\.04/.test(t) && !/상징/.test(t)) bad.push(l.id + '#' + i + ' symbolic number without note');
    });
    if (l.scene && !L.scenes.find((s) => s.id === l.scene)) bad.push(l.id + ' scene ' + l.scene);
    [l.train, l.train2].filter(Boolean).forEach((id) => { if (L.scenarios.length && !MT.scenarioById(id)) bad.push(l.id + ' train ' + id); });
    if (l.drill && !(L.drills || {})[l.drill]) bad.push(l.id + ' drill ' + l.drill);
  });
  ok(!bad.length, 'leeno: lessons content rules', bad.slice(0, 5).join(' | '));
  const qb = L.quizBank || [], per = {}, qbad = [];
  qb.forEach((q) => { per[q.tag] = (per[q.tag] || 0) + 1; const t = q.q + q.opts.join() + q.why; if (BAN.test(t) || STOCK.test(t)) qbad.push(q.id); if (!(q.a >= 0 && q.a < q.opts.length)) qbad.push(q.id + ' a'); });
  ok(qb.length >= 48 && L.lessons.every((l) => (per[l.id] || 0) >= 3), 'leeno: quiz >=3 per lesson', JSON.stringify(per));
  ok(new Set(qb.map((q) => q.id)).size === qb.length && !qbad.length, 'leeno: quiz ids unique, no banned/real names', qbad.join(','));
  // 판별 훈련: 6종, 문제 모양, 차트가 의도한 모양으로 나옴 (L.misses 0)
  ok(L.scenes.length === 6, 'leeno: 6 scene drills', L.scenes.length);
  const before = L.misses || 0; let sbad = [];
  L.scenes.forEach((d) => { for (let s = 1; s <= 40; s++) d.set(MT.rng(s)).forEach((q) => { if (!(q.a >= 0 && q.a < q.opts.length && q.why && q.look.length && typeof q.screen === 'function')) sbad.push(d.id + ':' + q.tag); if (BAN.test(q.q + q.why) || STOCK.test(q.q + q.why + q.opts.join())) sbad.push(d.id + ' ban'); }); });
  ok(!sbad.length && (L.misses || 0) === before, 'leeno: scene drills valid', sbad.slice(0, 3).join(',') + ' misses ' + ((L.misses || 0) - before));
  const a1 = L.scenes[0].set(MT.rng(9)).map((q) => q.tag + q.a).join(), a2 = L.scenes[0].set(MT.rng(9)).map((q) => q.tag + q.a).join();
  ok(a1 === a2, 'leeno: scene same seed same set');
  let dbad = 0; Object.keys(L.drills || {}).forEach((k) => { for (let s = 1; s <= 60; s++) { const q = L.drills[k](MT.rng(s)); if (!(q.opts.length === 4 && q.a >= 0 && q.opts[q.a] && q.why)) dbad++; } });
  ok(Object.keys(L.drills || {}).length === 3 && !dbad, 'leeno: 3 drills valid', dbad);
  // 격리: 스캘핑 상황 목록·커리큘럼·길잡이에 안 섞임
  ok(!MT.scenarios.some((s) => /^l-/.test(s.id)), 'leeno: not in MT.scenarios');
  // 길잡이(road)에는 안 섞임
  const cur = fs.readdirSync(path.join(ROOT, 'js/road')).map((f) => fs.readFileSync(path.join(ROOT, 'js/road', f), 'utf8')).join('');
  ok(!/leeno|'l-|#l\//.test(cur), 'leeno: not in road');
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  ok(/data-course="l">🎯 리노 · 참고<\/a><\/nav>/.test(html) && MT.courses.l.ref && MT.hub.ORDER.slice(-1)[0] === 'l', 'leeno: reference tab is last in course bar');
  const big = fs.readdirSync(path.join(ROOT, 'js/leeno')).filter((f) => fs.readFileSync(path.join(ROOT, 'js/leeno', f), 'utf8').split('\n').length > 700);
  ok(!big.length, 'leeno: files <= 700 lines', big.join(','));

  // v18.5 실제 시세 표본: 모든 종류에 표본 · 풀어도 정답 규칙 그대로 (여러 가격대) · 봉 무결 · 종목코드·날짜 없음 · 크기
  const RB = L.realBars || {}, RR = L.realRules || {};
  const rbad = [];
  for (const key of Object.keys(RR)) {
    const pool = RB[key] || [];
    if (pool.length < 4) rbad.push(key + ' n=' + pool.length);
    pool.forEach((smp, i) => {
      for (const base of L.realBases(RR[key].src === 'idx')) { // 쓰일 수 있는 기준가 전부
        const b = L.decodeReal(smp, RR[key].src, base, 100000), t = b.length - 1, m = RR[key].rule(b, t);
        if (!m || m.k !== smp.k) { rbad.push(key + '#' + i + '@' + base); break; }
        if (b.length !== RR[key].len) { rbad.push(key + '#' + i + ' len'); break; }
        if (b.some((x, j) => !(x.o > 0 && x.h >= Math.max(x.o, x.c) && x.l <= Math.min(x.o, x.c) && (RR[key].src === 'idx' || x.v > 0) && (!j || Math.abs(x.c / b[j - 1].c - 1) <= (RR[key].src === 'week' ? 0.95 : 0.32))))) { rbad.push(key + '#' + i + ' bar'); break; }
      }
    });
  }
  ok(!rbad.length, 'leeno: real samples keep their answer shape', rbad.slice(0, 5).join(','));
  const rtxt = fs.readFileSync(path.join(ROOT, 'js/leeno/real-bars.js'), 'utf8');
  ok(!/\d{6}|(19|20)\d\d-\d\d-\d\d/.test(rtxt), 'leeno: real samples carry no code or date');
  ok(rtxt.length <= 340 * 1024, 'leeno: real-bars.js size', Math.round(rtxt.length / 1024) + 'KB');
  // 실제 표본이 문제에 쓰이고 같은 seed면 같은 차트
  const ids = ['l-regime', 'l-smart', 'l-vol3', 'l-abcd', 'l-split'];
  let realN = 0, detOk = true;
  ids.forEach((id) => { const d = L.scenes.find((x) => x.id === id); for (const seed of [3, 8]) { const q1 = d.set(MT.rng(seed)), q2 = d.set(MT.rng(seed)); q1.forEach((q, i) => { if (q.tag !== q2[i].tag || q.q !== q2[i].q) detOk = false; }); } });
  const rpick = L.pickReal(MT.rng(5), 'l-abcd:E'); realN = rpick && rpick.real ? 1 : 0;
  ok(detOk && realN === 1, 'leeno: real samples deterministic and used');

  // 움직이는 훈련 심리·수급 해설 (psych-l.js): 6개 상황 · 모든 판 · 칸 15~240자 · 권유 표현·이름 없음 · 출처 등록
  const ADV = /반드시\s*(오른|수익|성공)|무조건\s*(수익|상승|오른)|100%\s*(승률|수익)|확정\s*수익|매수\s*추천|지금\s*사세요/;
  const pbad = [];
  L.scenarios.forEach((sc) => {
    if (!MT.psychCommon[sc.id]) pbad.push('common:' + sc.id);
    sc.variants.forEach((v) => {
      const p = MT.psychOf(sc.id, v);
      if (!p) { pbad.push(sc.id + '/' + v); return; }
      ['mind', 'flow', 'why', 'trap'].forEach((k) => { const t = p[k]; if (typeof t !== 'string' || t.length < 15 || t.length > 240 || ADV.test(t) || BAN.test(t)) pbad.push(sc.id + '/' + v + '.' + k); });
      const raw = MT.psychData[sc.id][v].sources || [];
      if (!raw.length || raw.some((id) => !MT.psychSources[id])) pbad.push(sc.id + '/' + v + ' src');
    });
  });
  ok(!pbad.length && L.scenarios.length === 6, 'leeno: psych notes cover every live drill', pbad.slice(0, 5).join(','));

  // v18.7 리뷰 R1·R3: 가이드 시각에 걸려 있는 매도벽은 10호가 안에 보여야 하고, 카드 주소(cards:card-키)는 실제 요약 카드가 있는 종목이어야 한다
  const wbad = [], cbad = [];
  L.scenarios.forEach((sc) => sc.variants.forEach((v) => [1, 7, 42].forEach((seed) => {
    const b = sc.build(seed, v), sim = new MT.Sim(b.spec, seed), fired = {};
    while (!sim.done) {
      sim.step();
      const gi = MT.dueGuide(sim, b.guides, fired); if (gi < 0) continue;
      fired[gi] = true; const g = b.guides[gi], st = sim.stocks[b.spec.trade], w = st.curSeg && st.curSeg.wall;
      const saysWall = /벽/.test(g.sit || '') || ((MT.lookMarks[g.look] || [[]])[0] || []).some(([addr]) => addr === 'book:wall' || addr === 'book:asks');
      if (w && saysWall && st.status !== 'locked') {
        const wp = w.price || MT.roundTick(st.prev * (1 + w.pct / 100)), live = st.price < wp && !(w.cancelAt != null && sim.t >= w.cancelAt) && !(sim.t >= w.eatTo && (w.eatFrac || 0.75) >= 1);
        if (live && !st.book.asks.some((x) => x.price === wp)) wbad.push(sc.id + '/' + v + '@' + g.t);
      }
      ((MT.lookMarks[g.look] || [[]])[0] || []).forEach(([addr]) => { const m = /^cards:card-(\w+)$/.exec(addr); if (m && !(b.spec.stocks[m[1]] && b.spec.stocks[m[1]].display === 'summary')) cbad.push(sc.id + '/' + v + ' ' + addr); if (/^card-/.test(addr)) cbad.push(sc.id + '/' + v + ' ' + addr); });
      if (g.wait === 'buy') sim.buy(); if (g.wait === 'sellHalf') sim.sell(0.5, 'sellHalf'); if (g.wait === 'sellAll') sim.sell(1, 'sellAll');
    }
  })));
  ok(!wbad.length, 'leeno: walls named by guides are inside the 10-level book', wbad.slice(0, 5).join(','));
  ok(!cbad.length, 'leeno: card marks point at real summary cards', cbad.slice(0, 5).join(','));

  // v19: 리노 하루 — 3단계 × seed 여러 개로 계획 → 문제·판이 실제로 만들어지고, 점수 합계 0~100
  const LD = MT.leenoDay, ldBad = [];
  [1, 2, 3].forEach((lv) => [3, 77, 1234, 99991].forEach((seed) => {
    try {
      const day = LD.plan(seed, lv), again = LD.plan(seed, lv);
      if (JSON.stringify(day) !== JSON.stringify(again)) ldBad.push('nondet ' + lv + '/' + seed);
      if (day.next.variant === '미선물급락' || LD.build(day.next).spec.clockStart !== '09:00:00') ldBad.push('next not morning ' + day.next.variant);
      if (day.rounds.length !== LD.LEVELS[lv - 1].rounds || day.picks.length !== LD.LEVELS[lv - 1].picks) ldBad.push('count ' + lv);
      ['pre', 'pick', 'close'].forEach((pt) => { const qs = LD.questions(day, pt); if (!qs.length || qs.some((q) => !q || !q.opts || q.a == null || typeof q.screen !== 'function')) ldBad.push('q ' + pt); });
      day.rounds.concat([day.next]).forEach((x) => { const b = LD.build(x); if (!b || !b.spec || b.variantName !== x.variant) ldBad.push('build ' + x.id); });
      const full = LD.parts({ pre: { right: 1, n: 1 }, pick: { right: 3, n: 3 }, rounds: [{ score: 100 }], close: { right: 1, n: 1 }, next: { score: 100 } });
      const zero = LD.parts({ rounds: [] });
      if (full.sum !== 100 || zero.sum !== 0) ldBad.push('sum ' + full.sum + '/' + zero.sum);
    } catch (e) { ldBad.push(lv + '/' + seed + ' ' + e.message); }
  }));
  ok(!ldBad.length, 'leeno day: plans build and score 0..100', ldBad.slice(0, 5).join(','));

  // v33: 전체 커리큘럼(필수 순서)에는 리노가 없고, 옮긴 훈련 3개만 심화로 있다
  const cbad2 = [];
  (MT.curriculum.STAGES || []).forEach((stg) => stg.items.concat(stg.drills || []).forEach((it) => {
    if (it.store === 'l-lessons') (it.ids || [it.id]).forEach((id) => { if (!L.lessons.some((x) => x.id === id)) cbad2.push(it.k); });
    if (it.course === 'l' && it.type === 'scene' && !L.scenes.some((d) => d.id === it.id)) cbad2.push(it.k);
    if (it.type === 'sim' && /^l-/.test(it.id) && !L.scenarios.some((x) => x.id === it.id)) cbad2.push(it.k);
  }));
  const lk = (MT.curriculum.STAGES || []).flatMap((x) => x.items.concat(x.drills || []).map((i) => i.k));
  ok(MT.curriculum.STAGES && !cbad2.length && new Set(lk).size === lk.length && !lk.some((k) => /R\d|lday|sc:l-/.test(k)) && lk.filter((k) => /^sim:l-/.test(k)).join() === 'sim:l-book,sim:l-inertia,sim:l-gap', 'curriculum: no leeno steps, three moved drills', cbad2.join(','));

  // v20 레슨 [과거 사례] 실제 차트: 카드마다 사례가 있고, 봉·날짜·짚을 곳이 맞고, 파일이 크지 않다
  {
    const vm = require('vm');
    const file = path.join(ROOT, 'js', 'case', 'case-charts.js');
    const g = { }; g.window = g; vm.createContext(g); vm.runInContext(fs.readFileSync(file, 'utf8'), g);
    const all = g.MT.caseCharts || {}, cbad = [];
    const cards = []; (L.lessons || []).concat(MT.courses.t ? MT.courses.t.lessons : []).forEach((l) => l.cards.forEach((c) => { if (c.caseCard || c.cases) cards.push([l.id, c]); }));
    if (cards.filter(([id]) => /^T/.test(id)).length < 2) cbad.push('trend cards');
    cards.forEach(([id, c]) => {
      if (!c.cases || c.cases.split('-')[0] !== id) cbad.push(id + ' cases key');
      const mine = Object.keys(all).filter((k) => all[k].card === c.cases);
      if (!mine.length) cbad.push(id + ' no charts');
      const n = c.b.split('<li').length - 1;
      mine.forEach((k) => { if (!(all[k].step >= (c.caseCard ? 1 : 0) && all[k].step <= n)) cbad.push(k + ' step ' + all[k].step + '/' + n); });
    });
    for (const k in all) {
      const x = all[k];
      if (x.d.length !== x.b.length || !(x.show > 10 && x.show <= x.b.length)) cbad.push(k + ' length');
      if (x.b.length - x.show < Math.max(...x.mas) - 1) cbad.push(k + ' ma prep');
      for (let i = 0; i < x.b.length; i++) { const [o, hh, lo, c, v] = x.b[i]; if (!(o > 0 && v > 0 && hh >= Math.max(o, c) && lo <= Math.min(o, c))) { cbad.push(k + ' bar ' + x.d[i]); break; } if (i && x.d[i] <= x.d[i - 1]) { cbad.push(k + ' date order'); break; } }
      const from = x.b.length - x.show;
      for (const s in x.spots) { const [a, z] = x.spots[s]; if (!(a >= from && z >= a && z < x.b.length)) cbad.push(k + ' spot ' + s); }
      if (x.legend.length !== Object.keys(x.spots).length) cbad.push(k + ' legend');
      if (BAN.test(x.note + x.limit + x.legend.map((q) => q[1]).join())) cbad.push(k + ' ban');
      if (x.link && !/^#l\/train\//.test(x.link)) cbad.push(k + ' link');
    }
    ok(!cbad.length && Object.keys(all).length >= 20, 'leeno v20: case charts match cards', Object.keys(all).length + ' ' + cbad.slice(0, 5).join(' | '));
    { // v21 참고 차트: 사례 18선(cc-번호) · 사례 연구(chart) · L10 카드가 가리키는 차트가 모두 있다
      const keys = new Set(); for (const k in all) { keys.add(all[k].card); (all[k].also || []).forEach((x) => keys.add(x)); }
      const want = ['cc-2', 'cc-3', 'cc-4', 'cc-5', 'cc-9', 'cc-13'];
      (MT.cases || []).forEach((c) => { if (c.chart) want.push(c.chart); });
      (MT.lessons || []).forEach((l) => l.cards.forEach((c) => { if (c.cases) want.push(c.cases); }));
      const miss = want.filter((k) => !keys.has(k));
      const refs = Object.keys(all).filter((k) => all[k].ref);
      ok(!miss.length && want.length >= 11 && refs.length >= 10 && refs.every((k) => all[k].src), 'v21: reference charts for book cases resolve', want.length + ' ' + miss.join(','));
    }
    const kb = fs.statSync(file).size / 1024;
    const vtxt = fs.readFileSync(path.join(ROOT, 'js', 'case', 'case-view.js'), 'utf8');
    const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    ok(kb <= 240 && /data-lazy="case-charts"/.test(vtxt) && /<link data-lazy="case-charts" href="js\/case\/case-charts\.js\?v=\d+">/.test(idx) && !/<script[^>]*case-charts\.js/.test(idx) && /js\/case\/case-view\.js/.test(idx), 'leeno v20: case data lazy-loaded and under 240KB', kb.toFixed(0) + 'KB');
    { // v21 용어 설명: 자료가 온전하고, 예시 봉·레슨·영상 주소가 실제로 있다
      const T = MT.terms || [], tb = [], ids = new Set(), words = new Set();
      T.forEach((t) => {
        if (ids.has(t.id)) tb.push('dup ' + t.id); ids.add(t.id);
        t.courses.forEach((c) => [t.name].concat(t.aka || []).forEach((w) => { if (words.has(c + w)) tb.push('word ' + c + ' ' + w); words.add(c + w); })); // 과정마다 낱말 하나에 뜻 하나
        if (!t.short || !t.body || t.body.length < 80 || !(t.see || []).length || !(t.courses || []).length) tb.push('fields ' + t.id);
        const [c, lid] = String(t.lesson).split(':'); const C = MT.courses[c];
        const hts = c === 'h' && fs.readFileSync(path.join(ROOT, 'js', 'setup', 'setup-lessons.js'), 'utf8').includes("id: '" + lid + "'"); // HTS 과정은 시험에 싣지 않아 파일에서 찾음
        if (!hts && !(C && C.lessons.some((l) => l.id === lid))) tb.push('lesson ' + t.id + ' ' + t.lesson);
        if (t.example && !(all[t.example.case] && all[t.example.case].spots[t.example.spot])) tb.push('example ' + t.id);
        if (t.video && !/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(t.video.url)) tb.push('video ' + t.id);
        if (t.video && t.video.t != null && !(t.video.t > 0)) tb.push('video t ' + t.id);
        if (BAN.test(t.name + t.short + t.body + t.see.join())) tb.push('ban ' + t.id);
      });
      ['기준봉', '매집음봉', '스마트머니', '준-스마트머니'].forEach((w) => { if (!words.has('l' + w)) tb.push('missing ' + w); });
      ok(!tb.length && T.length >= 40, 'v21: glossary terms well-formed', T.length + ' ' + tb.slice(0, 5).join(' | '));
    }
    const rb = fs.readFileSync(path.join(ROOT, 'js', 'leeno', 'real-bars.js'), 'utf8');
    ok(!/\d{6}|(19|20)\d\d-\d\d-\d\d/.test(rb.replace(/^\/\*[\s\S]*?\*\//, '')), 'leeno v20: training samples still hide code and date');
  }
};
