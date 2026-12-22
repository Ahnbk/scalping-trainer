/* 배우기 카드 즐겨찾기 (v24.3, js/favorites.js) */
'use strict';
const fs = require('fs'), path = require('path');
const src = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
module.exports = function (MT, ok) {
  MT.store.remove('favorites');
  const L = MT.lessons[0], c0 = L.cards[0], c1 = L.cards[1] || L.cards[0];
  ok(MT.fav.load().length === 0, 'fav starts empty');
  ok(MT.fav.toggle('s', L.id, c0.t, 0) === true && MT.fav.has('s', L.id, c0.t), 'fav add');
  ok(MT.fav.toggle('s', L.id, c0.t, 0) === false && !MT.fav.has('s', L.id, c0.t), 'fav toggle off');

  // 순서가 바뀌어도 제목으로 정확히 탐색
  MT.fav.toggle('s', L.id, c1.t, 99);
  const r1 = MT.fav.resolve(MT.fav.load()[0]);
  ok(r1.exact && r1.card === c1 && r1.idx === L.cards.indexOf(c1), 'fav resolve by title');

  // 제목이 바뀌면 인덱스 i로 보조 탐색, 레슨이 없으면 missing
  const r2 = MT.fav.resolve({ c: 's', l: L.id, t: '없는 제목', i: 0, at: 1 });
  ok(!r2.exact && r2.renamed && r2.card === c0 && r2.idx === 0, 'fav fallback by index');
  const r3 = MT.fav.resolve({ c: 's', l: 'NO_SUCH', t: 'x', i: 0, at: 1 });
  ok(r3.missing && !r3.card, 'fav missing safe');

  // 삭제 후 되돌리기 복원
  const rm = MT.fav.remove('s', L.id, c1.t);
  ok(rm && !MT.fav.has('s', L.id, c1.t), 'fav remove');
  ok(MT.fav.restore(rm) && MT.fav.has('s', L.id, c1.t) && MT.fav.load()[0].at === rm.at, 'fav restore');

  // 커리큘럼 reset 후에도 즐겨찾기 유지
  if (MT.curriculum && MT.curriculum.reset) {
    MT.curriculum.reset();
    ok(MT.fav.has('s', L.id, c1.t), 'fav survives curriculum reset');
  }
  MT.store.remove('favorites');

  // 한 레슨 안에서 카드 제목이 겹치면 다른 카드가 같이 담긴다
  const dup = [];
  [MT.lessons, MT.trend && MT.trend.lessons, MT.setup.LESSONS, MT.courses.c && MT.courses.c.lessons, MT.courses.l && MT.courses.l.lessons].filter(Boolean).forEach((ls) => ls.forEach((l) => { if (new Set(l.cards.map((c) => c.t)).size !== l.cards.length) dup.push(l.id); }));
  ok(!dup.length, 'fav: card titles are unique inside a lesson ' + dup.join());
  // 즐겨찾기에서 연 카드는 공부하던 위치를 저장하지 않는다
  const L1 = src('js/lessons.js');
  const blk = /if \(!peek\) \{[\s\S]*?MT\.markStudy\(\);\s*\}/.exec(L1);
  ok(/if \(!peek\) MT\.lessonSave\(C, L, i\)/.test(L1) && blk && /store\.set\(C\.key \+ 'lessons'/.test(blk[0]) && /lessonSave\(C, L, null\)/.test(blk[0]) && (L1.match(/MT\.markStudy\(/g) || []).length === 1 && (L1.match(/MT\.lessonSave\(/g) || []).length === 2 && /!peek && MT\.curriculum/.test(L1), 'fav: peek never changes position, completion or curriculum');
  // 어느 과정의 '기록 모두 지우기'도 즐겨찾기를 지우지 않는다
  ok(['js/app.js', 'js/trend/views.js', 'js/common/course-c.js', 'js/setup/setup-course.js', 'js/leeno/course-l.js', 'js/curriculum.js'].every((f) => !/['"]favorites['"]/.test(src(f))), 'fav: record reset keeps favorites');
};
