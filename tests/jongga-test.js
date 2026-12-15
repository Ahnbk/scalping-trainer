// 종배 정석 (v8.0): 레슨 자리 · 문제 · 판정 훈련 · 이름 없음
module.exports = function (MT, ok) {
  const ids = MT.lessons.map((L) => L.id);
  const i = ids.indexOf('L11');
  ok(ids[i + 1] === 'L11a' && ids[i + 2] === 'L11b' && ids[i + 3] === 'L11c' && ids[i + 4] === 'L11d', 'jongga lessons after L11', ids.slice(i, i + 4).join(','));
  ok(['L11a', 'L11b', 'L11c', 'L11d'].every((t) => MT.quizBank.filter((q) => q.tag === t).length >= 6), 'jongga quiz per lesson');
  const d = MT.sceneDrills.find((x) => x.id === 'jongga-std');
  ok(!!d && MT.sceneDrills[MT.sceneDrills.indexOf(d) - 1].id === 'jongga', 'jongga-std drill after jongga');
  const ans = {}; let bad = 0;
  for (let s = 1; s <= 400; s++) d.set(MT.rng(s)).forEach((q) => {
    ans[q.tag + ':' + q.a] = 1;
    if (!q.verdict || !q.know || !q.guide || !q.know.t) bad++;
    const txt = JSON.stringify(q.screen ? '' : '') + q.why;
    if (/NaN|undefined/.test(txt)) bad++;
  });
  ok(bad === 0, 'jongga-std questions complete', bad);
  const need = ['시각:1', '시각:2', '시각:3', '동시호가:1', '동시호가:2', '장 뒤:0', '장 뒤:1', '장 뒤:2', '다음 날:0', '다음 날:1', '다음 날:2', '다음 날:3', '재진입:0', '재진입:1', '재진입:3', '방어:0', '방어:1', '방어:2'];
  ok(need.every((k) => ans[k]), 'jongga-std every branch appears', need.filter((k) => !ans[k]).join(','));
  const NAMES = /만쥬|전황|디앤서|수급단타왕|이진호|이종호|원정연/;
  ok(!NAMES.test(JSON.stringify(MT.jonggaStd.lessons) + JSON.stringify(MT.jonggaStd.bank) + JSON.stringify(MT.jonggaDefense.lesson) + JSON.stringify(MT.jonggaDefense.bank) + d.intro + d.title), 'jongga no person names');
  const old = JSON.stringify(MT.lessons.filter((L) => L.id !== 'L11b')) + JSON.stringify(MT.quizBank.filter((q) => q.id !== 'jg12')) + JSON.stringify(MT.trend.quizBank);
  const c1 = MT.lessons.find((x) => x.id === 'L11c').cards[0];
  ok(/목적/.test(c1.t) && /갭에 팝니다/.test(c1.b), 'jongga purpose card first');
  ok(!/키움|영웅문|\[0\d{3}\]/.test(JSON.stringify(MT.jonggaDefense)), 'jongga defense no broker name');
  ok(!/시간외 단일가/.test(old), 'no stale after-hours term');
};
