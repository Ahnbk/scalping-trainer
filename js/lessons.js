/* 배우기: 레슨 목록과 카드 넘기기, 끝의 확인 문제 */
(function () {
  const MT = window.MT;
  const h = (...a) => MT.h(...a);

  MT.lessonList = function (view, C) {
    C = C || MT.courses.s;
    const ls = MT.store.get(C.key + 'lessons', {});
    MT.put(view, h('h1', null, ['배우기']));
    if (MT.learnTabs && C.id === 's') MT.learnTabs(view, 'learn');
    MT.put(view, h('p', { class: 'muted' }, ['위에서부터 차례로 읽으십시오. 장마다 카드 3~5장과 확인 문제 1개가 있습니다.']));
    let part = '';
    const list = h('div', { class: 'llist' });
    C.lessons.forEach((L, i) => {
      if (L.part !== part) { part = L.part; MT.put(list, h('h2', null, [part])); }
      const s = ls[L.id];
      MT.put(list, h('a', { class: 'lrow' + (s ? ' done' : ''), href: C.base + 'learn/' + L.id }, [
        h('span', { class: 'l-no' }, [String(i + 1)]),
        h('span', { class: 'l-t' }, [h('b', null, [L.title]), h('small', null, [L.chapter + (L.train || L.scene ? ' · 훈련 있음' : '') + (L.drill ? ' · 계산 문제 있음' : '')])]),
        h('span', { class: 'l-st' }, [s ? (s.correct ? '✓ 완료' : '✓ 완료(복습)') : '읽기 →']),
      ]));
    });
    MT.put(view, list);
  };

  MT.lessonView = function (view, id, C) {
    C = C || MT.courses.s;
    const idx = C.lessons.findIndex((l) => l.id === id);
    const L = C.lessons[idx];
    if (!L) { location.hash = C.base + 'learn'; return; }
    let i = 0;
    const box = h('div', { class: 'lesson' });
    MT.put(view, h('div', { class: 'crumb' }, [h('a', { href: C.base + 'learn' }, ['← 레슨 목록']), ' · ' + L.part + ' · ' + L.chapter]), h('h1', null, [L.title]), box);

    function dots() {
      return h('div', { class: 'dots', 'aria-label': '진행' }, L.cards.map((_, k) => h('i', { class: k === i ? 'on' : k < i ? 'past' : '' })).concat([h('i', { class: 'q' + (i >= L.cards.length ? ' on' : '') })]));
    }
    function show() {
      box.innerHTML = '';
      MT.put(box, dots());
      if (i < L.cards.length) {
        const c = L.cards[i];
        const body = h('div', { class: 'lc-body', html: c.b });
        MT.put(box, h('section', { class: 'lcard' }, [
          h('h2', null, [c.t, c.tip ? MT.tipBtn(c.tip) : null]), body,
        ]), h('div', { class: 'lnav' }, [
          h('button', { class: 'btn ghost', disabled: i === 0, onclick: () => { i--; show(); } }, ['← 이전']),
          h('span', { class: 'muted' }, [(i + 1) + ' / ' + L.cards.length]),
          h('button', { class: 'btn', onclick: () => { i++; show(); window.scrollTo(0, 0); } }, [i === L.cards.length - 1 ? '확인 문제 →' : '다음 →']),
        ]));
      } else check();
    }
    function check() {
      const q = L.check;
      const wrap = h('section', { class: 'lcard' }, [h('h2', null, ['확인 문제']), h('p', { class: 'q-text' }, [q.q])]);
      const opts = h('div', { class: 'opts' });
      q.opts.forEach((o, k) => MT.put(opts, h('button', { class: 'opt', onclick: () => answer(k) }, [o])));
      MT.put(wrap, opts);
      MT.put(box, wrap);
      function answer(k) {
        const ok = k === q.a;
        opts.querySelectorAll('button').forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
        const ls = MT.store.get(C.key + 'lessons', {});
        ls[L.id] = { correct: ok || (ls[L.id] && ls[L.id].correct) || false, at: Date.now() };
        MT.store.set(C.key + 'lessons', ls);
        MT.markStudy();
        const nxt = C.lessons[idx + 1];
        const sc = L.scene && C.scenes.find((d) => d.id === L.scene);
        MT.put(wrap, 
          h('div', { class: 'fb ' + (ok ? 'ok' : 'no') }, [h('b', null, [ok ? '✓ 맞았습니다. ' : '✗ 틀렸습니다. ']), q.why]),
          h('div', { class: 'c-btns' }, [
            L.train ? h('a', { class: 'btn', href: (C.simBase || '#') + 'train/' + L.train + '/guide' }, ['이 장 훈련하기 (가이드) →']) : null,
            L.train2 ? h('a', { class: 'btn', href: (C.simBase || '#') + 'train/' + L.train2 + '/guide' }, [MT.scenarioById(L.train2).title + ' 훈련 →']) : null,
            sc ? h('a', { class: 'btn', href: C.base + 'train/scene/' + sc.id }, [sc.title + ' 훈련 (가이드) →']) : null,
            L.drill ? h('a', { class: 'btn', href: C.base + 'quiz/drill/' + L.drill }, [C.drillNames[L.drill] + ' 계산 연습 →']) : null,
            nxt ? h('a', { class: 'btn ghost', href: C.base + 'learn/' + nxt.id }, ['다음 레슨: ' + nxt.title]) : h('a', { class: 'btn ghost', href: C.base + 'train' }, ['훈련 목록']),
            h('button', { class: 'btn ghost', onclick: () => { i = 0; show(); } }, ['처음부터 다시 읽기']),
          ]));
      }
    }
    show();
  };
})();
