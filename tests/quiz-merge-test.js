/* 퀴즈 탭 → 훈련 합치기 (docs/quiz_merge_plan.md): 규칙 문제는 훈련에만, 레슨·로드맵은 전체 */
module.exports = function (MT, ok) {
  const c = MT.courses.c, b = MT.courses.b;
  const K3 = [MT.cc.KIND.do, MT.cc.KIND.no, MT.cc.KIND.cond].join();
  ok(c.bank.length < c.fullBank.length && !c.bank.some((q) => /^cr-/.test(q.id) || q.opts.join() === K3), 'common rule questions hidden from quiz (' + c.bank.length + '/' + c.fullBank.length + ')');
  ok(b.bank.length < b.fullBank.length && !b.bank.some((q) => /^br-/.test(q.id)), 'bk rule questions hidden from quiz (' + b.bank.length + '/' + b.fullBank.length + ')');
  ok(c.bank === c.bank, 'hidden list cached');
  ok(MT.road.bank().some((q) => /^c:cr-/.test(q.id)), 'roadmap still uses rule questions');
  const T23 = MT.trend.lessons.find((L) => L.id === 'T23');
  ok(T23 && !T23.scene && T23.guides[0][0] === '#c/train/scene/x-common/guide', 'trend lesson links to common drill');
  const st = {}; MT.srs.answer(st, 'x', true, 100); ok(st.x.box === 2, 'lesson first-right moves box up');
};
/* 장면 기록: 훈련마다 30건 (docs/cleanup_plan.md) */
module.exports.scene = function (MT, ok) {
  const mem = {}; const keep = MT.store; MT.store = { get: (k, d) => (k in mem ? JSON.parse(mem[k]) : d), set: (k, v) => { mem[k] = JSON.stringify(v); } };
  MT.addScene('z-', { id: 'rare', score: 90 });
  for (let i = 0; i < 50; i++) MT.addScene('z-', { id: 'often', score: i });
  const all = MT.store.get('z-scene', []);
  ok(all.filter((x) => x.id === 'often').length === 30 && all.some((x) => x.id === 'rare' && x.score === 90), 'scene records kept per drill (rare drill best survives)');
  ok(all.filter((x) => x.id === 'often')[0].score === 20, 'oldest of the busy drill dropped first');
  MT.store = keep;
  ok(MT.ulHtml(['a', 'b']) === '<ul><li>a</li><li>b</li></ul>', 'shared list helper');
};
