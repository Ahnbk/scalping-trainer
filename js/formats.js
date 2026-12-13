/* 새 문제 형식 공통 틀 — ① 🆚 두 개 비교(A·B·둘 다 아님·둘 다)  ② 📒 매매일지 틀린 줄 찾기.
   과정마다 자료(spec)만 주면 문제를 만든다. '문제로 배우기' 10문제마다 한두 개 섞인다 (C.pathMix → quiz.js). */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);
  const NUM = ['①', '②', '③', '④', '⑤', '⑥'];
  const lessonOf = (C, id) => C.lessons.find((l) => l.id === id) || C.lessons[0];

  /* spec: { course, fields: {key:{t, ok(r), bad(r), why, L, card?}}, q, noun('후보'), fallbackL } */
  function cmp(spec, r) {
    const C = MT.courses[spec.course], F = spec.fields, keys = Object.keys(F);
    const mode = r.pick(['one', 'one', 'one', 'none', 'both']);
    const failA = (mode === 'one' && r() < 0.5) || mode === 'none' ? r.pick(keys) : null;
    const failB = (mode === 'one' && !failA) || mode === 'none' ? r.pick(keys.filter((k) => k !== failA)) : null;
    const rows = keys.map((k) => [F[k].t, failA === k ? F[k].bad(r) : F[k].ok(r), failB === k ? F[k].bad(r) : F[k].ok(r), k]);
    const ans = mode === 'none' ? 2 : mode === 'both' ? 3 : failA ? 1 : 0;
    const fail = failA || failB, good = failA ? 'B' : 'A', badS = failA ? 'A' : 'B';
    const why = mode === 'both' ? '둘 다 모든 칸을 통과합니다.' :
      mode === 'none' ? 'A는 ' + F[failA].why + ', B는 ' + F[failB].why + ' — 둘 다 안 됩니다.' :
      badS + '는 ' + F[fail].t + ' "' + rows.find((x) => x[3] === fail)[failA ? 1 : 2] + '" — ' + F[fail].why + '. ' + good + '는 모두 통과합니다.';
    const verdict = mode === 'none' ? ['no', '⛔ 둘 다 하면 안 된다 — 각각 한 칸씩 걸림'] : mode === 'both' ? ['do', '✅ 둘 다 ' + spec.noun + ' — 모두 통과'] : ['do', '✅ ' + good + '가 ' + spec.noun + ' — ' + badS + '는 ' + F[fail].why];
    const L = lessonOf(C, fail ? F[fail].L : spec.fallbackL);
    return { noShuffle: true, kind: '🆚 두 개 비교', tag: L.id, q: spec.q, opts: ['A', 'B', '둘 다 아니다', '둘 다 ' + spec.noun], a: ans, why: why, verdict: verdict,
      know: L.cards[(fail && F[fail].card) || 0],
      screen: () => h('div', { class: 'cmp-wrap' }, [h('table', { class: 'cmp' }, [h('thead', null, [h('tr', null, [h('th', null, ['항목']), h('th', null, ['A']), h('th', null, ['B'])])]),
        h('tbody', null, rows.map((x) => h('tr', null, [h('th', null, [x[0]]), h('td', null, [x[1]]), h('td', null, [x[2]])])))])]) };
  }

  /* spec: { course, steps: [{s, L, good:[...], bad:[[줄, 이유], ...]}], q } */
  function journal(spec, r) {
    const C = MT.courses[spec.course], J = spec.steps;
    const badAt = r.int(0, J.length - 1);
    const lines = J.map((x, i) => (i === badAt ? r.pick(x.bad) : [r.pick(x.good)]));
    const b = lines[badAt], L = lessonOf(C, J[badAt].L);
    return { noShuffle: true, kind: '📒 매매일지 틀린 줄', tag: L.id, q: spec.q || '이 매매일지에서 규칙을 어긴 줄은?', opts: J.map((x, i) => NUM[i] + ' ' + x.s), a: badAt,
      why: NUM[badAt] + ' "' + b[0] + '" — ' + b[1] + ' 나머지 줄은 규칙대로입니다.', verdict: ['no', '⛔ 하면 안 된다: ' + b[0]], know: L.cards[0],
      screen: () => h('ol', { class: 'jr' }, lines.map((x, i) => h('li', null, [h('b', null, [NUM[i] + ' ' + J[i].s]), ' ', x[0]]))) };
  }

  // 10문제마다 한두 개: 둘 다 또는 하나
  const mix = (cs, js) => (r) => (r() < 0.5 ? [cmp(cs, r), journal(js, r)] : [r() < 0.5 ? cmp(cs, r) : journal(js, r)]);
  MT.qfmt = { cmp: cmp, journal: journal, mix: mix };
})(typeof window !== 'undefined' ? window : globalThis);
