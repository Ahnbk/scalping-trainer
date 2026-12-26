// 대형주 추세추종 과정: 레슨·퀴즈·계산 문제·장면 훈련 모양과 정답 규칙 (화면은 그리지 않음)
module.exports = function (MT, ok) {
  const T = MT.trend, C = MT.courses.t;
  ok(C.lessons === T.lessons && C.fullBank === T.quizBank && C.scenes === T.scenes, 'trend course getters');
  // 레슨
  const ids = new Set(); let badL = [];
  T.lessons.forEach((L) => {
    if (ids.has(L.id)) badL.push('dup ' + L.id); ids.add(L.id);
    if (!L.cards || L.cards.length < 2 || L.cards.some((c) => !c.t || !c.b)) badL.push(L.id + ' cards');
    const q = L.check; if (!q || q.a < 0 || q.a >= q.opts.length || new Set(q.opts).size !== q.opts.length || !q.why) badL.push(L.id + ' check');
    if (L.scene && !T.scenes.some((d) => d.id === L.scene)) badL.push(L.id + ' scene ' + L.scene);
    if (L.drill && !T.drills[L.drill]) badL.push(L.id + ' drill ' + L.drill);
    if (/만쥬|전황|이종호|수급단타왕/.test(JSON.stringify(L))) badL.push(L.id + ' person/channel name');
  });
  ok(badL.length === 0 && T.lessons.length >= 22, 'trend lessons (' + T.lessons.length + ')', badL.join(' | '));
  // 고정 문제
  const qids = new Set(); let badQ = [];
  T.quizBank.forEach((q) => {
    if (qids.has(q.id) || MT.quizBank.some((x) => x.id === q.id)) badQ.push('dup ' + q.id); qids.add(q.id);
    if (!ids.has(q.tag)) badQ.push(q.id + ' tag');
    if (q.a < 0 || q.a >= q.opts.length || new Set(q.opts).size !== q.opts.length || q.opts.length < 3 || !q.why) badQ.push(q.id + ' shape');
    if (/만쥬|전황|이종호/.test(q.q + q.why + q.opts.join())) badQ.push(q.id + ' name');
  });
  ok(badQ.length === 0 && T.quizBank.length >= 40, 'trend quiz bank (' + T.quizBank.length + ')', badQ.join(' | '));
  ok(T.lessons.every((L) => T.quizBank.some((q) => q.tag === L.id)), 'every trend lesson has quiz questions');
  // 계산 문제
  Object.keys(T.drills).forEach((k) => {
    let bad = 0;
    for (let s = 1; s <= 500; s++) {
      const q = T.drills[k](MT.rng(s));
      const good = q.q && q.opts.length >= 3 && new Set(q.opts).size === q.opts.length && q.a >= 0 && q.a < q.opts.length && q.why && !/NaN|undefined|Infinity|(^|[^0-9,])0만 원/.test(q.q + q.why + q.opts.join());
      if (!good) { bad++; if (bad < 3) console.log('  bad calc', k, s, q.q, q.opts, q.a); }
    }
    ok(bad === 0, 'trend calc ' + k, bad);
  });
  // 손실 역산 공식 직접 확인
  const sz = T.drills.size(MT.rng(11));
  const m = /최대 손실 (.+), 예상 손절폭 ([\d.]+)%/.exec(sz.q);
  ok(m && sz.why.indexOf('= ' + sz.opts[sz.a]) > 0, 'trend size answer matches formula', sz.q + ' → ' + sz.opts[sz.a]);
  // 장면 훈련
  T.scenes.forEach((d) => {
    let bad = 0, n = 0; const tags = {};
    for (let s = 1; s <= 300; s++) {
      const qs = d.set(MT.rng(s));
      if (!qs.length) bad++;
      qs.forEach((q) => { n++; tags[q.tag] = (tags[q.tag] || 0) + 1;
        const good = q.q && q.opts.length >= 2 && new Set(q.opts).size === q.opts.length && q.a >= 0 && q.a < q.opts.length && q.why && q.look && q.look.length && typeof q.screen === 'function' && !/NaN|undefined|Infinity/.test(q.q + q.why + q.opts.join() + JSON.stringify(q.look));
        const gd = q.guide && q.guide.act && q.guide.size && q.guide.when && !/NaN|undefined/.test(JSON.stringify(q.guide));
        if (!good || !gd) { bad++; if (bad < 3) console.log('  bad', d.id, s, q.q, q.opts, q.a, q.why, q.guide); } });
    }
    ok(bad === 0, 'trend scene ' + d.id + ' (' + n + ' q)', bad);
    console.log('  ' + d.id + ' ' + JSON.stringify(tags));
  });
  // 하루 타임라인: 시간대 순서가 거꾸로 가지 않음 · 다변수 케이스: 10케이스 모두와 쌍둥이 경우가 나옴
  let back = 0; const seen = {};
  for (let s = 1; s <= 300; s++) {
    const qs = T.scenes.find((d) => d.id === 't-day').set(MT.rng(s));
    if (qs[0].tag !== T.STAGES[0][0]) back++;
    T.scenes.find((d) => d.id === 't-cases').set(MT.rng(s)).forEach((q) => { seen[q.tag] = 1; });
  }
  // 지수 국면 판정: 정답 보기 이름 = 국면 이름, 화면의 일봉을 다시 재도 같은 국면 (선 위치만 보고 따로 계산)
  const bad = [], got = {}, avg = (b, n) => b.slice(-n).reduce((x, q) => x + q.c, 0) / n;
  for (let s = 1; s <= 200; s++) T.scenes.find((d) => d.id === 't-regime').set(MT.rng(s)).forEach((q) => {
    const c = q.bars[q.bars.length - 1].c, up = avg(q.bars, 60) > avg(q.bars, 120), a20 = c > avg(q.bars, 20), under = [20, 60, 120].every((n) => c <= avg(q.bars, n));
    const want = q.tag === '관망' ? '관망' : under ? '방어' : up ? (a20 ? '공격' : '경계') : a20 ? '회복' : '방어'; got[q.tag] = 1;
    if (q.tag !== want || !q.opts[q.a] || q.opts[q.a].indexOf(q.tag) !== 0 || !q.why || /undefined/.test(JSON.stringify([q.why, q.guide, q.look]))) bad.push(s + ':' + q.tag + '/' + want + '/' + q.opts[q.a]);
  });
  ok(!bad.length && Object.keys(got).length === 5, 't-regime answer matches the chart', bad.slice(0, 5).join(' ') + ' ' + Object.keys(got).join());
  // JH ZONE: 답이 화면의 숫자(15분봉 120선 · 고점 대비 · 11시 · 프로그램)와 맞고, 일곱 갈래가 모두 나온다
  { const zb = [], zs = {}; for (let s = 1; s <= 60; s++) T.scenes.find((d) => d.id === 't-zone').set(MT.rng(s)).forEach((q) => { zs[q.tag] = 1; const dr = +(q.why.match(/고점 대비 -([\d.]+)%/) || [])[1]; if (q.tag === '성립' && !(dr <= 2) || q.tag === '2%깨짐' && !(dr > 2) || q.a < 0) zb.push(s + q.tag + dr); });
    ok(!zb.length && Object.keys(zs).length === 7, 't-zone answers follow the first-hand rule', zb.join() + Object.keys(zs)); }
  ok(back === 0, 't-day starts at the night-before stage', back);
  ok(Object.keys(seen).length >= 25, 't-cases covers cases and twins (' + Object.keys(seen).length + ')', Object.keys(seen).sort().join(' '));
};
