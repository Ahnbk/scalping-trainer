// 공통 과정 (시황·금기): 문제마다 정답 번호·규칙 번호가 맞고, 종류가 고르게 나오며, 레슨·훈련 연결이 살아 있고, 사람 이름이 없다
module.exports = function (MT, ok, run) {
  const X = MT.cc, C = MT.courses.c;
  const NAMES = /만쥬|전황|디앤서|이진호|이종호|원정연/;
  ok(!!C && C.base === '#c/' && C.key === 'c-', 'course c registered');
  ok(X.RULES.length >= 30 && new Set(X.RULES.map((r) => r.id)).size === X.RULES.length, 'rules unique', X.RULES.length);
  ['do', 'no', 'cond'].forEach((k) => ok(X.RULES.filter((r) => r.kind === k).length >= 8, 'rules kind ' + k));
  const drills = C.scenes;
  let bad = [], named = [];
  const dist = {};
  drills.forEach((d) => {
    dist[d.id] = {};
    for (let s = 1; s <= 200; s++) {
      let qs; try { qs = d.set(MT.rng(s)); } catch (e) { bad.push(d.id + ' throw ' + e.message); break; }
      qs.forEach((q) => {
        const why = (m) => bad.push(d.id + '/' + q.tag + ' ' + m);
        if (!Array.isArray(q.opts) || q.opts.length < 2) why('opts');
        else if (!(q.a >= 0 && q.a < q.opts.length)) why('answer ' + q.a);
        if (q.opts && new Set(q.opts).size !== q.opts.length) why('dup opts');
        if (!q.why || !q.q || !q.look || !q.look.length || !q.guide || typeof q.screen !== 'function') why('fields');
        if (q.rule && !X.rule(q.rule)) why('rule ' + q.rule);
        dist[d.id][q.a] = (dist[d.id][q.a] || 0) + 1;
        if (s <= 30 && NAMES.test(q.q + q.why + q.opts.join() + JSON.stringify(q.guide))) named.push(d.id);
      });
    }
  });
  ok(bad.length === 0, 'course c drills well-formed', bad.slice(0, 5).join(' | '));
  ['c-sort', 'c-spot', 'c-cond', 'c-check', 'c-day', 'c-news', 'c-money', 'c-cases', 'c-arms'].forEach((id) => {
    ok(drills.some((d) => d.id === id), 'course c drill ' + id);
    const k = Object.keys(dist[id] || {}); ok(k.length >= 2, 'answers vary ' + id, JSON.stringify(dist[id]));
  });
  // 규칙 종류 판별: 정답이 규칙 목록의 종류와 같다
  let wrongKind = 0;
  for (let s = 1; s <= 300; s++) { const q = X.sortQ(MT.rng(s)); if (q.a !== { do: 0, no: 1, cond: 2 }[X.rule(q.rule).kind]) wrongKind++; }
  ok(wrongKind === 0, 'sort answer matches rule kind', wrongKind);
  // 틀린 곳 찾기: 위반 없음 판도 나오고, 위반 판은 규칙 번호가 있다
  let clean = 0, noRule = 0;
  for (let s = 1; s <= 300; s++) { const q = X.spotQ(MT.rng(s)); if (q.a === 4) clean++; else if (!q.rule) noRule++; }
  ok(clean > 10 && clean < 120 && noRule === 0, 'spot has clean and ruled boards', clean + '/' + noRule);
  // 시황 판정: 6국면이 모두 나오고 판마다 질문 4개가 같은 국면
  const ph = {};
  for (let s = 1; s <= 200; s++) X.drills.find((d) => d.id === 'c-day').set(MT.rng(s)).filter((q) => q.tag === '판정·국면').forEach((q) => { ph[q.a] = 1; });
  ok(Object.keys(ph).length === 6, 'day chain covers 6 phases', Object.keys(ph).join());
  // 레슨·퀴즈·계산
  ok(C.lessons.length >= 14, 'course c lessons', C.lessons.length);
  C.lessons.forEach((L) => {
    ok(!L.scene || drills.some((d) => d.id === L.scene), 'lesson scene ' + L.id, L.scene);
    ok(!L.train || !!MT.scenarioById(L.train), 'lesson train ' + L.id, L.train);
    ok(L.check && L.check.a < L.check.opts.length, 'lesson check ' + L.id);
    ok(C.bank.filter((q) => q.tag === L.id).length >= 3, 'lesson quiz count ' + L.id);
    if (NAMES.test(JSON.stringify(L))) named.push(L.id);
  });
  ok(C.bank.length >= 80 && C.bank.every((q) => q.a >= 0 && q.a < q.opts.length && new Set(q.opts).size === q.opts.length), 'course c quiz bank', C.bank.length);
  ok(new Set(C.bank.map((q) => q.id)).size === C.bank.length, 'course c quiz ids unique');
  if (NAMES.test(JSON.stringify(C.bank) + JSON.stringify(X.RULES) + JSON.stringify(X.CASES) + JSON.stringify(X.PHASES.map((p) => [p.name, p.arm, p.size])))) named.push('bank/rules/cases');
  let calcBad = [];
  Object.keys(C.drills).forEach((k) => { for (let s = 1; s <= 100; s++) { const q = C.drills[k](MT.rng(s)); if (!(q.a >= 0 && q.a < q.opts.length) || !q.q || !q.why) { calcBad.push(k); break; } } });
  ok(calcBad.length === 0 && Object.keys(C.drillNames).length === Object.keys(C.drills).length, 'course c calc drills', calcBad.join());
  // 유혹 훈련: 안 사면 100, 사면 낮은 점수 + 어긴 규칙이 적힌다
  const tp = MT.scenarioById('tempt');
  tp.variants.forEach((v) => {
    const idle = run(tp, 7, v, 'none');
    ok(idle.res.score === 100, 'tempt idle 100 ' + v, idle.res.score);
    const early = run(tp, 7, v, 'early');
    ok(early.res.score <= 40 && early.res.items.some((x) => x.text.includes('어긴 규칙')), 'tempt buy low ' + v, early.res.score);
    ok(!!X.rule(MT.temptRule[v]), 'tempt rule ' + v);
    const b = tp.build(3, v); if (NAMES.test(JSON.stringify(b.guides) + JSON.stringify(b.checks))) named.push('tempt');
  });
  const rb = MT.scenarioById('rebreak');
  rb.variants.forEach((v) => { const b = rb.build(3, v); if (NAMES.test(JSON.stringify(b.guides) + JSON.stringify(b.checks) + rb.title + rb.summary)) named.push('rebreak'); });
  ok(named.length === 0, 'course c no person names', named.join(','));
  // 단계 길: 단계마다 레슨·훈련이 실제로 있다
  C.STAGES.forEach((s) => ok(s[1].every((id) => C.lessons.some((L) => L.id === id)) && s[2].every((id) => drills.some((d) => d.id === id)) && s[3].every((id) => !!MT.scenarioById(id)), 'stage links ' + s[0]));
  // v35.7 책 완성본과 맞춘 숫자: 비율 단추 없음 · 매수 1~5호가 30~50% · 미수 최대 1.5~2배 · 10초 체크 7항목 · 책 쪽수
  const txt = (a) => JSON.stringify(a), byId = (a, id) => txt(a.find((l) => l.id === id));
  const L3 = byId(MT.lessons, 'L3'), L4 = byId(MT.lessons, 'L4'), L5 = byId(MT.lessons, 'L5'), T18 = byId(MT.courses.t.lessons, 'T18'), T20 = byId(MT.courses.t.lessons, 'T20');
  ok(!/10·30·50·100%|10\/30\/50\/100%/.test(L3 + L5) && /고정 금액/.test(L3) && /고정 금액/.test(L5) && /\[0181\] 등락률/.test(L5), 'lessons keep fixed-amount buttons');
  ok(!/10호가(가| 합계가| 두께)/.test(L3 + L4) && /1~5호가 합계의 30~50%/.test(L4), 'order size limit uses the 5 bid rows');
  ok(!/250%/.test(T18) && /최대 1\.5~2배/.test(T18) && !/정배열\(또는/.test(T20), 'trend lessons match the book limits');
  for (let s = 1, seen = new Set(); s <= 200; s++) { const q = X.checkQ(MT.rng(s)); seen.add(q.a); if (q.opts.length !== 8) ok(false, 'check has 7 items'); if (s === 200) ok(seen.size === 8, '10-second check uses all 7 items and a clean board', seen.size); }
  ok(!/통합본/.test(txt(C.lessons.concat(C.scenes, [C.book]))) && C.lessons.find((l) => l.id === 'C13').chapter.startsWith('34장') && MT.decide.all().every((c) => c.page >= 14 && c.page < 184) && MT.decide.all().find((c) => c.id === 'steeltech').page === 153, 'chapter and page labels follow the final edition');
  ok(MT.book.PAGES === 203 && MT.book.CH[26].p === 143 && MT.book.CH[34].p === 180 && MT.book.APPX[0].p === 184, 'book pages follow the final edition');
  // v36 최종판(203쪽)에서 빠진 옛 문구가 다시 들어오지 않게, 고수마다 답이 다른 것은 방식을 밝혀 묻게
  const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', 'js'), all = [];
  (function walk(d) { fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.js$/.test(e.name) && e.name !== 'gate.js' && !/charts\.js$/.test(e.name)) all.push([e.name, fs.readFileSync(p, 'utf8')]); }); })(root);
  ['몸통 안착', '몸통 전체', '09시 안착', '3분봉 20선', '3분봉 20·60선', '같은 섹터 5개', '클로봇', '로보티즈', '등락률 10위', '3,408', '14,720', '시가 120,000원', '30~50억', '10·11·13·14시', '376,884,534', '오토닉스', '저스텍', '저스택', '스트라드비전'].forEach((w) => { const hit = all.filter((x) => x[1].includes(w)).map((x) => x[0]); ok(!hit.length, 'old book wording is gone: ' + w, hit.join(' ')); });
  const qs = [].concat(...Object.values(MT.courses).map((x) => x.bank || [])).map((q) => q.q);
  ok(qs.length > 500 && !qs.some((q) => /^종가 베팅 분할 진입 시간|수익의 80%|평생 번 돈|몇 명입니까|백테스트에서 맞은/.test(q)), 'quizzes do not ask earnings, hit rates or unnamed styles');
};
