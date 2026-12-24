/* v33: 리노를 필수에서 빼고 참고 과정으로 — 기록 보존 · 옮긴 카드와 훈련 · 안내 */
const fs = require('fs'), path = require('path');
const src = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
module.exports = function (MT, ok) {
  const CU = MT.curriculum, KEYS = CU.RESET_KEYS.concat(['l-lessons', 'l-lessonAt', 'l-scene', 'l-day-run']), keep = {};
  KEYS.forEach((k) => { keep[k] = MT.store.get(k, null); MT.store.remove(k); });
  // 예전에 리노 단계까지 하던 사람: 기록이 있어도 순서가 막히지 않고 다음 배우기로 이어진다
  MT.store.set('l-lessons', { R1: { correct: true, at: 1 } }); MT.store.set('l-day-run', { days: [{ lv: 3, parts: { sum: 80 } }] }); MT.store.set('l-scene', [{ id: 'l-abcd', score: 90 }]);
  CU.start('lm:R1+R2');
  const s = CU.summary();
  ok(CU.findItem('lm:R1+R2') === null && s.done === 0 && s.nextItem.item.k === CU.STAGES[0].items[0].k && CU.nextAfter(null, s) === s.nextItem, 'v33 old leeno position falls back to the next lesson');
  MT.addResult({ id: 'l-gap', mode: 'practice', score: 85, at: 5 });
  ok(CU.evalItem(CU.findItem('sim:l-gap').item).done && CU.summary().coreDone === 0 && CU.summary().optDone === 1, 'v33 old l-gap score counts as an extra drill, not core');
  CU.reset();
  ok(MT.store.get('l-lessons', {}).R1 && MT.store.get('l-day-run', {}).days.length === 1 && MT.store.get('l-scene', []).length === 1 && CU.summary().drillDone === 0, 'v33 curriculum reset leaves the reference course records');
  KEYS.forEach((k) => { if (keep[k] == null) MT.store.remove(k); else MT.store.set(k, keep[k]); });
  // 옮긴 카드: 있는 훈련 · 레슨으로만 이어지고 이름이 없다
  const moved = [['L3', /비율이 뒤집히는/, 'l-book'], ['L3', /윗호가 큰 체결/, 'l-inertia'], ['L11h', /가는 갭과 죽는 갭/, 'l-gap'], ['L11f', /혼자 버티는/, null], ['L11c', /재료 발표일/, null]];
  moved.forEach(([id, re, tr]) => {
    const c = MT.lessons.find((l) => l.id === id).cards.find((x) => re.test(x.t));
    ok(c && !/리노/.test(c.t + c.b) && (!tr || (c.b.includes('#train/' + tr + '/guide') && !!MT.scenarioById(tr))), 'v33 moved card in ' + id + ' ' + re.source);
  });
  ['q93', 'q94', 'ob36', 'ob37', 'jg25'].forEach((id) => ok(MT.quizBank.filter((q) => q.id === id).length === 1, 'v33 quiz ' + id));
  ok(!/#l\//.test(src('js/curriculum.js').split('function evalItem')[0].replace(/\/\*[^]*?\*\//g, '')) && !/R\d|#l\//.test(JSON.stringify(MT.book.CH.map((c) => [c.lessons, c.trains]))), 'v33 required path and book do not send people to the reference course');
  ok(/참고 과정입니다/.test(src('js/leeno/course-l.js')) && /넥스트장/.test(MT.courses.l.lessons.find((l) => l.id === 'R9').cards[0].more.b), 'v33 reference notice and NXT note');
  ok(['l-book', 'l-inertia', 'l-gap'].every((id) => MT.hub.items().find((i) => i.key === 'sim:' + id).guide === '#train/' + id + '/guide'), 'v33 moved drills open in scalping');
};
