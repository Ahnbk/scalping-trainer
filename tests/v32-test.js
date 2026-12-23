/* v32: 책 전체 배우기(C20~C24 · 책 차례) + 메뉴 정리(훈련은 어딘가에 정확히 한 번 · 옛 주소 · 돌아갈 곳) */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
module.exports = function (MT, ok) {
  const NAMES = /만쥬|전황|디앤서|수급단타왕|이진호|이종호|원정연|동주(?!의)|침착해/;
  const B = MT.book, all = (id) => MT.courses[id];
  // 주소가 실제로 열리는 화면인지 (app.js의 갈래와 같은 규칙)
  const opens = (href) => {
    const a = String(href).replace(/^#/, '').split('/'), C = MT.courses[a[0]] || all('s'), p = (MT.courses[a[0]] ? a.slice(1) : a).map(decodeURIComponent);
    if (p[0] === 'curriculum' || p[0] === 'book' || p[0] === 'home' || p[0] === 'fav') return true;
    if (p[0] === 'learn') return !p[1] || C.lessons.some((l) => l.id === p[1]);
    if (p[0] === 'view') return C.id === 't'; if (p[0] === 'pick') return C.id === 'h';
    if (p[0] === 'cases') return C.id === 's' && (!p[1] || !!MT.caseById(p[1]));
    if (p[0] === 'quiz') return !p[1] || ['review', 'path', 'mental'].includes(p[1]) || (p[1] === 'drill' && (!p[2] || !!C.drills[p[2]]));
    if (p[0] !== 'train') return false;
    if (!p[1]) return true;
    if (p[1] === 'by') return MT.hub.KINDS.some((k) => k.id === p[2]);
    if (p[1] === 'scene') return C.scenes.some((s) => s.id === p[2]);
    if (C.id === 'h') return ['tour', 'config'].includes(p[1]);
    if (p[1] === 'day') return C.id === 's' || C.id === 'l';
    if (C.id === 's' && ['pad', 'hts'].includes(p[1])) return true;
    if (C.id === 's' && p[1] === 'game') return p[2] === 'pair';
    if (C.id === 's' && p[1] === 'case') return !p[2] || !!MT.replay.caseOf(p[2]);
    const s = MT.scenarioById(p[1]); return !!s && (!p[3] || s.variants.includes(p[3]));
  };

  // ---------- 책 차례 ----------
  ok(B.CH.length === 30 && B.CH.every((c, i) => c.n === i + 1 && (i === 0 || c.p > B.CH[i - 1].p) && c.p <= B.PAGES) && B.APPX.length === 6, 'v32 book has 30 chapters in page order');
  B.CH.concat(B.APPX).forEach((c) => {
    ok(c.lessons.every((id) => !!B.lesson(id)), 'v32 book lessons exist: ' + c.n, c.lessons.filter((id) => !B.lesson(id)).join());
    ok(c.trains.every((t) => opens(t[0])), 'v32 book trainings open: ' + c.n, c.trains.filter((t) => !opens(t[0])).map((t) => t[0]).join());
    ok(new Set(c.lessons).size === c.lessons.length && new Set(c.trains.map((t) => t[0])).size === c.trains.length, 'v32 book no repeats in ' + c.n);
  });
  ok(B.CH.every((c) => c.lessons.length && c.keys.length >= 2 && c.keys.every((k) => k.length <= 130)), 'v32 every chapter teaches something');
  ok(!NAMES.test(src('js/book/book-map.js').replace(/\/\*[^]*?\*\//g, '')) && !NAMES.test(JSON.stringify(MT.bookLessons)), 'v32 no person names in book texts');

  // ---------- 새 레슨 ----------
  const C = all('c'), cur = MT.curriculum.STAGES.flatMap((s) => s.items);
  ['C20', 'C21', 'C22', 'C23', 'C24'].forEach((id) => {
    const L = C.lessons.find((l) => l.id === id);
    ok(L && L.cards.length >= 4 && L.cards.every((c) => c.t && c.b && c.tip) && (L.guides || []).every((g) => opens(g[0])) && (!L.train || !!MT.scenarioById(L.train)) && (!L.scene || C.scenes.some((s) => s.id === L.scene)), 'v32 lesson complete ' + id);
    ok(MT.cc.quizBank.filter((q) => q.tag === id).length >= 5 && cur.some((it) => (it.ids || [it.id]).includes(id)) && C.STAGES.some((s) => s[1].includes(id)), 'v32 lesson has quizzes, curriculum and stage ' + id);
  });
  ok(C.lessons[0].id === 'C20' && C.lessons[1].id === 'C21', 'v32 common course starts with direction');
  MT.bookLessons.quiz.concat(MT.bookLessons.list.map((l) => l.check)).forEach((q) => ok(q.a >= 0 && q.a < q.opts.length && new Set(q.opts).size === q.opts.length && q.opts.length >= 3 && q.why, 'v32 quiz ok ' + (q.id || q.q.slice(0, 12))));
  Object.keys(MT.bookLessons.more).forEach((id) => { const L = (id[0] === 'L' ? MT.lessons : C.lessons).find((l) => l.id === id); ok(L.cards[L.cards.length - 1].t === MT.bookLessons.more[id].t, 'v32 extra card is last in ' + id); });
  const curs = cur.concat(MT.curriculum.STAGES.flatMap((s) => s.drills || []));
  ok(curs.every((it) => opens(it.href) && (!it.altHref || opens(it.altHref))), 'v32 curriculum links open', curs.filter((it) => !opens(it.href) || (it.altHref && !opens(it.altHref))).map((it) => it.k).join());

  // ---------- 훈련 메뉴: 모든 훈련이 정확히 한 번 ----------
  const items = MT.hub.items(), keys = items.map((i) => i.key), want = [];
  ['s', 't', 'c', 'h', 'l', 'w'].forEach((id) => all(id).scenes.forEach((s) => want.push(id + ':' + s.id)));
  [].concat(MT.scenarios, all('l').scenarios, all('w').scenarios).forEach((s) => want.push('sim:' + s.id));
  want.push('#train/pad', '#train/hts', '#train/day', '#l/train/day', '#train/game/pair', '#train/case', '#cases', '#h/train/tour/one', '#h/train/tour/two', '#h/train/config', '#h/pick');
  ok(new Set(keys).size === keys.length, 'v32 no training listed twice', keys.filter((k, i) => keys.indexOf(k) !== i).join());
  ok(want.every((k) => keys.includes(k)), 'v32 every training is in the menu', want.filter((k) => !keys.includes(k)).join());
  ok(items.length === MT.hub.KINDS.reduce((a, k) => a + k.groups.reduce((b, g) => b + g.items.length, 0), 0) && items.every((i) => i.diff && opens(i.guide) && (!i.practice || opens(i.practice))), 'v32 menu entries open', items.filter((i) => !opens(i.guide) || (i.practice && !opens(i.practice))).map((i) => i.key).join());
  ok(MT.hub.KINDS.map((k) => k.href).join() === '#train,#train/by/skill,#train/by/read,#train/by/hand,#train/by/quiz,#train/by/course', 'v32 training tabs');

  // ---------- 과정 주소 · 돌아갈 곳 · 같은 레슨 ----------
  ok(MT.courseHref(all('s'), 'learn') === '#s/learn' && MT.courseHref(all('t'), 'train') === '#t/train', 'v32 course list address');
  MT.setPlace(null);
  ok(MT.backTo(all('s'), 'train').href === '#s/train' && MT.backTo(all('w'), 'learn').href === '#w/learn', 'v32 default way back');
  MT.setPlace({ href: '#book/9', text: '책 9장', tabs: ['learn', 'train'] });
  ok(MT.backTo(all('s'), 'train').href === '#book/9' && MT.backTo(all('t'), 'learn').text === '책 9장', 'v32 way back to the book');
  MT.setPlace({ href: '#train/by/skill', text: '훈련 목록', tabs: ['train'] });
  ok(MT.backTo(all('l'), 'train').href === '#train/by/skill' && MT.backTo(all('l'), 'learn').href === '#l/learn', 'v32 training list does not catch lessons');
  MT.setPlace(null);
  const keep = ['lessons', 't-lessons', 'twin1'].map((k) => [k, MT.store.get(k, null)]);
  const put = (a, b, t) => { [['lessons', a], ['t-lessons', b], ['twin1', t]].forEach((x) => (x[1] == null ? MT.store.remove(x[0]) : MT.store.set(x[0], x[1]))); };
  put({}, {}, null); MT.twinDone('L17', { correct: true, at: 5 });
  ok(MT.store.get('t-lessons', {}).T23.at === 5 && !MT.store.get('lessons', {}).L17, 'v32 finishing L17 finishes T23');
  MT.twinDone('L17', { correct: false, at: 9 }); ok(MT.store.get('t-lessons', {}).T23.at === 5, 'v32 twin keeps the older record');
  MT.twinDone('L1', { at: 1 }); ok(Object.keys(MT.store.get('t-lessons', {})).length === 1, 'v32 other lessons have no twin');
  put({}, { T23: { correct: true, at: 3 } }, null); MT.twinOnce(); ok(MT.store.get('lessons', {}).L17.at === 3, 'v32 old record is matched once');
  MT.store.set('lessons', {}); MT.twinOnce(); ok(!MT.store.get('lessons', {}).L17, 'v32 cleared record stays cleared');
  put(keep[0][1], keep[1][1], keep[2][1]);
  const L17 = MT.lessons.find((l) => l.id === 'L17'), T23 = all('t').lessons.find((l) => l.id === 'T23');
  ok(L17.cards.every((c, i) => c.b === T23.cards[i].b), 'v32 L17 and T23 are still the same lesson');
  ok(!all('t').bank.some((q) => /^tqc/.test(q.id)) && all('t').fullBank.filter((q) => /^tqc/.test(q.id)).length >= 5 && all('t').bank.length === all('t').fullBank.length - all('t').fullBank.filter((q) => /^tqc/.test(q.id)).length, 'v32 repeated questions left out of trend practice');

  // ---------- 메뉴 연결 ----------
  const html = src('index.html'), app = src('js/app.js');
  ok((html.match(/data-nav="([a-z]+)"/g) || []).join() === 'data-nav="home",data-nav="learn",data-nav="train",data-nav="fav",data-nav="stats"', 'v32 five menus in order');
  ok(/id="subbar"/.test(html) && html.indexOf('id="subbar"') < html.indexOf('class="course-bar"') && /href="#s\/learn" data-course="s"/.test(html), 'v32 tabs above the course bar');
  ok(!/MT\.store\.get\('course', 's'\) !== 's'/.test(app) && /MT\.twinOnce\(\)/.test(app), 'v32 always opens on today');
  ok(['js/app.js', 'js/hub/hub-view.js', 'js/hub/hub-data.js', 'js/hub/today.js', 'js/hub/train-list.js', 'js/book/book-map.js', 'js/book/book-view.js', 'js/common/lessons-book.js', 'css/hub.css'].every((f) => src(f).split('\n').length <= 700), 'v32 files under 700 lines');
  const rx = new RegExp(/if \(!(\/\^\(\(s\|c.*?\$\/)\.test\(hash\)/.exec(src('js/sync/sync.js'))[1].slice(1, -1));
  ok(['home', 'stats', 'train', 'train/by/skill', 'book', 'book/9', 's/learn', 'w/train', 'curriculum', 'l'].every((x) => rx.test(x)) && ['train/pair/guide', 'learn/L1', 'c/road/1', 'train/scene/spot', 'quiz/review'].every((x) => !rx.test(x)), 'v32 sync redraws lists only');
};
