/* 기본기 로드맵 시험: 모든 고정 문제가 한 단계에 들어가는지, 결정 사슬이 순서대로·쉼이면 멈추는지 */
module.exports = function (MT, ok) {
  const R = MT.road;
  ['s', 't', 'c'].forEach((k) => {
    const miss = MT.courses[k].bank.filter((q) => R.stepOf(q) < 0);
    ok(miss.length === 0, 'road: every ' + k + ' question has a step', miss.slice(0, 5).map((q) => q.id + '/' + q.tag).join(','));
  });
  const B = R.bank();
  ok(new Set(B.map((q) => q.id)).size === B.length, 'road: ids unique');
  ok(new Set(B.map((q) => q.q)).size === B.length, 'road: no duplicate question text');
  R.STEPS.forEach((s) => ok(B.filter((q) => q.step === s.id).length >= 10, 'road: step ' + s.id + ' has 10+ questions', B.filter((q) => q.step === s.id).length));
  ok(B.every((q, i) => i === 0 || B[i - 1].step <= q.step), 'road: bank sorted by step');
  R.ORDER_QS.forEach((q) => ok(q.opts.length === 4 && new Set(q.opts).size === 4 && q.a === 0 && q.why, 'road: order question ' + q.id));
  const know = B.filter((q) => MT.knowFor(q, R.course)).length;
  ok(know >= B.length * 0.95, 'road: knowledge card for 95%+', know + '/' + B.length);
  // 결정 사슬
  const PH = MT.cc.PHASES;
  let bad = 0, dryOk = 0, full = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const r = MT.rng(seed * 7919);
    const p = PH[seed % PH.length];
    const ch = MT.cc.flowChain(r, p);
    ch.forEach((q) => { if (!(q.opts && q.opts.length >= 3 && q.a >= 0 && q.a < q.opts.length && new Set(q.opts).size === q.opts.length && q.why && q.look && q.guide)) bad++; });
    if (p.k === 'dry') { if (ch.length === 2 && /고르지 않고 끝/.test(ch[1].opts[ch[1].a])) dryOk++; }
    else if (ch.length === 5 && ch.map((q) => q.tag.slice(3, 4)).join('') === '①②③④⑤') full++;
  }
  ok(bad === 0, 'road: flow questions well-formed', bad);
  ok(dryOk > 0 && dryOk + full === 200, 'road: flow stops on rest day, else 5 steps in order', dryOk + '+' + full);
  const d = MT.courses.c.scenes.find((x) => x.id === 'c-flow');
  ok(d && d.set(MT.rng(3)).length >= 4, 'road: c-flow registered as scene drill');
};
