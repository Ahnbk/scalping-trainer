/* BK 매매 과정 시험: 문제 형식 · 판정 띠 · 훈련 200회 · 계산 · 레슨 연결 · 사람 이름 없음 */
module.exports = function (MT, ok) {
  const C = MT.courses.b, B = MT.bk;
  ok(C && C.base === '#b/' && C.key === 'b-', 'bk: course registered');
  const good = (q) => q && Array.isArray(q.opts) && q.opts.length >= 3 && new Set(q.opts).size === q.opts.length && q.a >= 0 && q.a < q.opts.length && q.q && q.why;
  ok(new Set(C.bank.map((q) => q.id)).size === C.bank.length, 'bk: quiz ids unique');
  ok(C.bank.length >= 40 && C.bank.every(good), 'bk: fixed questions well-formed', C.bank.length + ' ' + (C.bank.find((q) => !good(q)) || {}).id);
  ok(C.bank.every((q) => C.lessons.some((L) => L.id === q.tag)), 'bk: every question tagged to a lesson');
  ok(C.bank.filter((q) => /^br-/.test(q.id)).every((q) => q.verdict && q.verdict[1][0] === q.opts[q.a][0]), 'bk: rule questions carry matching verdict');
  ok(B.RULES.filter((x) => x.kind === 'no').length >= 5 && B.RULES.every((x) => B.say(x).length > x.rule.length), 'bk: rules and verdict text');
  let bad = 0; const ans = {};
  B.drills.forEach((d) => { ans[d.id] = new Set(); for (let s = 1; s <= 200; s++) d.set(MT.rng(s * 104729)).forEach((q) => { if (!good(q) || !q.verdict || !q.look || !q.guide || typeof q.screen !== 'function') bad++; ans[d.id].add(q.a); }); });
  ok(bad === 0, 'bk: drill questions well-formed (200 sets each)', bad);
  B.drills.forEach((d) => ok(ans[d.id].size >= 3, 'bk: ' + d.id + ' answers vary'));
  let cb = 0; Object.keys(B.calc).forEach((k) => { for (let s = 1; s <= 300; s++) { if (!good(B.calc[k](MT.rng(s * 7 + k.length)))) cb++; } });
  ok(cb === 0, 'bk: calc questions valid', cb);
  ok(C.lessons.every((L) => L.cards.length >= 3 && L.check && L.check.opts[L.check.a] && (!L.scene || B.drills.some((d) => d.id === L.scene))), 'bk: lessons and scene links');
  ok(C.lessons.length === 16 && C.lessons[2].id === 'B2a' && C.lessons[4].id === 'B2c' && C.lessons[6].id === 'B3a' && C.bank.filter((q) => /^bs/.test(q.id)).length >= 14 && C.bank.filter((q) => /^bg/.test(q.id)).length >= 12 && B.methods.length >= 6 && C.bank.filter((q) => /^bw/.test(q.id)).length >= 20, 'bk: research part (lessons 9-12, methods, questions)');
  let fb = 0; const fa = { c: new Set(), j: new Set() };
  for (let s = 1; s <= 300; s++) { const r = MT.rng(s * 31337); const c = B.cmpQ(r), j = B.journalQ(r); [c, j].forEach((q) => { if (!good(q) || !q.verdict || typeof q.screen !== 'function' || !C.lessons.some((L) => L.id === q.tag)) fb++; }); fa.c.add(c.a); fa.j.add(j.a); }
  ok(fb === 0 && fa.c.size === 4 && fa.j.size === 5, 'bk: new formats (compare, journal) valid and varied', fb);
  ok([1, 2].includes(B.pathMix(MT.rng(5)).length), 'bk: path mixes one or two new-format questions');
  // v8.2 지수 편입 수급 (B2c · bi · b-index)
  const bd = B.drills.find((d) => d.id === 'b-index');
  const bt = {}; let bbad = 0;
  for (let s = 1; s <= 300; s++) bd.set(MT.rng(s)).forEach((q) => { bt[q.tag] = 1; if (!q.verdict || !q.know || !q.know.t || q.a < 0 || q.a >= q.opts.length || /NaN|undefined/.test(q.why)) bbad++; });
  ok(bbad === 0 && ['①~③', '④', '⑤·⑥', '적용 뒤', '탈락'].every((t) => bt[t]) && C.bank.filter((q) => /^bi/.test(q.id)).length >= 12 && B.drills[B.drills.findIndex((d) => d.id === 'b-regime') + 1] === bd, 'bk: index-inclusion drill and questions', bbad + ' ' + Object.keys(bt).join(','));
  const txt = JSON.stringify([C.lessons, C.bank, B.RULES]);
  ok(!/만쥬|전황|디앤서|이진호|이종호|원정연/.test(txt), 'bk: no person names');
};
