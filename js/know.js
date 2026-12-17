/* 문제 풀이 중심 학습: 답을 고르면 정답·해설 아래에 "알아야 할 지식" 카드를 바로 펼쳐 보여 준다.
   지식 = 문제에 붙은 q.know {t, b} 가 있으면 그것, 없으면 그 문제의 레슨 카드 중 낱말이 가장 많이 겹치는 카드.
   레슨을 먼저 읽지 않아도 문제 → 해설 → 지식 순으로 배우게 한다. */
(function (root) {
  const MT = root.MT;
  const plain = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ');
  const words = (s) => (plain(s).match(/[가-힣A-Za-z]{2,}|\d+(?:[.,]\d+)?%?/g) || []).filter((w) => !STOP.has(w));
  const STOP = new Set(['합니다', '입니다', '있습니다', '없습니다', '그리고', '그래서', '지금', '이번', '어느', '무엇', '어떻게', '합니까', '입니까', '됩니까', '있나', '없나', '하는', '하지', '않습니다', '않는다', '한다', '이다', '것은', '것이', '때는', '때만', '정답', '다음']);
  const cache = new WeakMap(); // 카드 낱말은 한 번만 뽑아 둔다
  function cardWords(c) { let w = cache.get(c); if (!w) { w = new Set(words(c.t + ' ' + c.b)); cache.set(c, w); } return w; }

  // 가장 잘 맞는 레슨 카드: { L, card } 또는 null
  MT.knowFor = function (q, C, lessonHint) {
    if (q.know) return { L: null, card: q.know };
    const lessons = (C && C.lessons) || [];
    const L0 = lessonHint || lessons.find((l) => l.id === q.tag);
    const pool = L0 ? [L0] : lessons;
    const qw = words(q.q + ' ' + (q.opts ? q.opts[q.a] : '') + ' ' + q.why);
    let best = null, bs = 0;
    pool.forEach((L) => (L.cards || []).forEach((c) => {
      const cw = cardWords(c);
      let s = 0; qw.forEach((w) => { if (cw.has(w)) s += w.length >= 3 || /\d/.test(w) ? 2 : 1; });
      if (s > bs) { bs = s; best = { L: L, card: c }; }
    }));
    return bs >= 2 ? best : null;
  };

  // 글 a의 낱말이 카드(또는 {t, b}) 낱말과 얼마나 겹치나 — 레슨 가이드의 문제 짝짓기·다시 볼 줄 찾기에 씀
  MT.wordScore = function (a, card) {
    const cw = cardWords(card);
    let s = 0; words(a).forEach((w) => { if (cw.has(w)) s += w.length >= 3 || /\d/.test(w) ? 2 : 1; });
    return s;
  };

  // 화면 상자 (기본 펼침). C.base 로 레슨 링크.
  MT.knowBox = function (q, C, lessonHint) {
    const k = MT.knowFor(q, C, lessonHint);
    if (!k) return null;
    const h = MT.h;
    return h('details', { class: 'know', open: true }, [
      h('summary', null, ['📘 알아야 할 지식 — ' + (k.L ? k.L.chapter + ' · ' : '') + k.card.t]),
      h('div', { class: 'lc-body', html: k.card.b }),
      k.L ? h('a', { class: 'btn ghost small', href: (q.src && MT.courses[q.src] ? MT.courses[q.src].base : C.base) + 'learn/' + k.L.id }, ['이 레슨 전체 보기 →']) : null,
    ]);
  };
  MT.knowWords = words;

  // 판정 띠: 규칙이 걸린 문제는 답 바로 위에 "✅ 해야 한다 / ⛔ 하면 안 된다 / ⚠️ 조건이 맞을 때만"을 크게 보여 준다.
  // q.verdict [종류, 글] 이 있으면 그것 (상황 판정), 없으면 q.rule·cr- 번호의 규칙, 없으면 정답 보기의 ✅⛔⚠️.
  MT.verdictOf = function (q) {
    if (q.verdict) return { k: q.verdict[0], t: q.verdict[1] };
    const X = MT.cc;
    const id = q.rule || (/(^|:)cr-/.test(q.id || '') ? String(q.id).split('cr-')[1] : null);
    const x = id && X && X.rule ? X.rule(id) : null;
    if (x) return { k: x.kind, t: X.say(x) };
    const right = q.opts ? String(q.opts[q.a]) : '';
    const k = right.startsWith('⛔') ? 'no' : right.startsWith('✅') ? 'do' : right.startsWith('⚠️') ? 'cond' : null;
    if (!k || !X || !X.SAY) return null;
    const m = String(q.q).match(/"([^"]+)"/);
    return { k: k, t: X.SAY[k] + (m ? ': ' + m[1] : '') };
  };
  MT.verdictBox = function (q) {
    const v = MT.verdictOf(q);
    return v ? MT.h('div', { class: 'verdict v-' + v.k, role: 'note' }, [v.t]) : null;
  };
})(typeof window !== 'undefined' ? window : globalThis);
