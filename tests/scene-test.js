// 장면 판단 훈련: 문제 만들기·정답 규칙 시험 (화면은 그리지 않음)
module.exports = function (MT, ok) {
  const G = MT.sceneGen;
  // 정배열/역배열 일봉이 뜻대로 나온다
  let badAl = 0;
  for (let s = 1; s <= 200; s++) for (const k of ['정배열', '역배열']) if (G.align(G.alignedBars(MT.rng(s), 70000, k)) !== k) badAl++;
  ok(badAl === 0, 'scene alignedBars kind', badAl);
  ok(Math.abs(G.ma([{ c: 1 }, { c: 2 }, { c: 3 }], 3) - 2) < 1e-9 && G.ma([{ c: 1 }], 3) === null, 'scene ma');
  for (const d of MT.sceneDrills) {
    let bad = 0, n = 0, tags = {};
    for (let s = 1; s <= 300; s++) {
      const qs = d.set(MT.rng(s));
      if (!qs.length) bad++;
      qs.forEach((q) => { n++; tags[q.tag] = (tags[q.tag] || 0) + 1;
        const good = q.q && q.opts.length >= 2 && new Set(q.opts).size === q.opts.length && q.a >= 0 && q.a < q.opts.length && q.why && q.look && q.look.length && typeof q.screen === 'function' && !/NaN|undefined|Infinity/.test(q.q + q.why + q.opts.join());
        if (!good) { bad++; if (bad < 3) console.log('  bad', d.id, s, q.q, q.opts, q.a); } });
    }
    ok(bad === 0, 'scene drill ' + d.id + ' (' + n + ' questions)', bad);
    if (d.id === 'spot') ok(Object.keys(tags).length === 4, 'scene spot kinds', JSON.stringify(tags));
    if (d.id === 'morning') ok(tags['50%'] > 50 && tags['100%'] > 50 && tags['시나리오A'] && tags['시나리오B'] && tags['시나리오C'], 'scene morning mix', JSON.stringify(tags));
    if (d.id === 'jongga') ok(tags['포기'] > 30 && tags['후보'] > 100, 'scene jongga mix', JSON.stringify(tags));
    if (d.id === 'swing') {
      let noStory = 0;
      for (let s = 1; s <= 300; s++) { const t = d.set(MT.rng(s)).map((q) => q.tag); if (t.indexOf('산다') < 0 || t[t.length - 1] !== '전량 정리' || t.indexOf('절반 익절') < 0) { noStory++; if (noStory < 3) console.log('  swing', s, t.join(',')); } }
      ok(noStory <= 15, 'scene swing story (buy → half → exit)', noStory);
    }
  }
  ok(MT.padScore ? true : true, 'scene end');
};
