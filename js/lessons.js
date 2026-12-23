/* 배우기: 레슨 목록과 카드 넘기기, 끝의 확인 문제 */
(function () {
  const MT = window.MT;
  const h = (...a) => MT.h(...a);

  // 카드에 붙은 보완 의견 (원 자료 밖, 리노 과정): 관련 카드 안에서 함께 보이게
  MT.lessonMore = function (c) {
    if (!c.more) return null;
    const body = h('div', { class: 'lc-body', html: c.more.b.replace(/^<b>보완 의견 \(원 자료 외 추가\)<\/b>(<br>)?/, '') });
    if (MT.termize) MT.termize(body);
    return h('div', { class: 'l-more' }, [h('div', { class: 'l-more-t' }, ['💡 보완 의견 — ' + c.more.t, h('span', { class: 'muted' }, [' (원 자료 밖)'])]), body]);
  };

  MT.lessonList = function (view, C) {
    C = C || MT.courses.s;
    const ls = MT.store.get(C.key + 'lessons', {});
    MT.put(view, h('h1', null, ['배우기 — ' + C.name]));
    MT.put(view, h('p', { class: 'muted' }, ['위에서부터 차례로 읽으십시오. 장마다 카드 3~5장과 확인 문제 1개가 있습니다. 글 속 점선 용어를 누르면 설명이 나옵니다.']));
    if (MT.termIndex) MT.put(view, h('button', { type: 'button', class: 'btn ghost', onclick: () => MT.termIndex(C.id) }, ['📚 용어 사전 (이 과정)'])); // js/terms/terms-view.js
    const rs = MT.lessonResume(C), nd = C.lessons.filter((l) => ls[l.id]).length;
    MT.put(view, h('div', { class: 'l-resume' }, [h('span', null, ['지금까지 ', h('b', null, [nd + ' / ' + C.lessons.length]), ' 레슨을 마쳤습니다.']), rs ? h('a', { class: 'btn', href: rs.href }, [rs.text]) : h('b', null, ['✓ 모두 마쳤습니다'])]));
    let part = '';
    const list = h('div', { class: 'llist' });
    C.lessons.forEach((L, i) => {
      if (L.part !== part) { part = L.part; MT.put(list, h('h2', null, [part])); }
      const s = ls[L.id], p = MT.lessonPos(C, L), here = !!rs && rs.lesson === L;
      MT.put(list, h('a', { class: 'lrow' + (s ? ' done' : '') + (here ? ' here' : ''), href: C.base + 'learn/' + L.id }, [
        h('span', { class: 'l-no' }, [String(i + 1)]),
        h('span', { class: 'l-t' }, [h('b', null, [L.title]), h('small', null, [L.chapter + (L.train || L.scene ? ' · 훈련 있음' : '') + (L.drill ? ' · 계산 문제 있음' : '') + ((t) => (t ? ' · ' + t.C.short + ' ' + t.L.id + '와 같은 레슨 (한쪽만 보면 됩니다)' : ''))(MT.lessonTwin(L.id))])]),
        h('span', { class: 'l-st' }, [p ? '▶ ' + (p >= L.cards.length ? '확인 문제' : p + 1 + '/' + L.cards.length) + '부터' : here ? '▶ 여기부터' : s ? (s.correct ? '✓ 완료' : '✓ 완료(복습)') : '읽기 →']),
      ]));
    });
    MT.put(view, list);
  };

  MT.lessonView = function (view, id, C) {
    C = C || MT.courses.s;
    const idx = C.lessons.findIndex((l) => l.id === id);
    const L = C.lessons[idx];
    if (!L) { location.hash = MT.courseHref(C, 'learn'); return; }
    const pk = /\/fav\/(\d+)$/.exec(location.hash), peek = !!pk; // 즐겨찾기에서 연 카드: 공부하던 위치를 바꾸지 않는다 (js/favorites.js)
    let i = peek ? Math.max(0, Math.min(L.cards.length - 1, +pk[1])) : MT.lessonPos(C, L), back = !peek && i > 0; // 보던 카드부터
    const box = h('div', { class: 'lesson' });
    MT.put(view, h('div', { class: 'crumb' }, [((b) => h('a', { href: b.href }, ['← ' + b.text]))(MT.backTo(C, 'learn')), ' · ' + L.part + ' · ' + L.chapter]), h('h1', null, [L.title]), box);

    function dots() {
      return h('div', { class: 'dots', 'aria-label': '진행' }, L.cards.map((_, k) => h('i', { class: k === i ? 'on' : k < i ? 'past' : '' })).concat([h('i', { class: 'q' + (i >= L.cards.length ? ' on' : '') })]));
    }
    function show() {
      box.innerHTML = '';
      if (!peek) MT.lessonSave(C, L, i);
      MT.put(box, peek ? h('div', { class: 'fav-peek' }, [h('span', null, ['★ 즐겨찾기에서 연 카드입니다. 공부하던 위치와 진도는 바뀌지 않습니다.']), h('a', { class: 'btn small ghost', href: '#fav' }, ['← 즐겨찾기로'])]) : null, dots(), back ? h('p', { class: 'l-back', role: 'status' }, ['지난번에 보던 곳부터 이어집니다. ', h('button', { type: 'button', class: 'btn small ghost', onclick: () => { i = 0; show(); } }, ['처음부터 보기'])]) : null);
      back = false;
      if (i < L.cards.length && MT.lessonGuideCard && MT.lessonMode() === 'guide') { // 가이드: 한 줄씩 짚고 바로 확인 (js/lesson-guide.js)
        const c = L.cards[i], q = MT.lessonGuidePlan(L, C)[i];
        const at = i; // 이 카드 번호 (넘어갈 때 두 번 넘어가지 않게)
        const go = (n) => { if (i !== at) return; i = n; show(); window.scrollTo(0, 0); };
        // 건너뛰기는 위에 둔다: 아래에 두면 [다음 줄]을 빠르게 누를 때 단추가 손가락 밑으로 올라와 카드가 통째로 넘어감
        MT.put(box, h('div', { class: 'lg-top' }, [MT.lessonModeBar(show), h('button', { class: 'btn ghost small lg-skip', type: 'button', onclick: () => go(at + 1) }, [at === L.cards.length - 1 ? '확인 문제로 건너뛰기 ⤼' : '이 카드 건너뛰기 ⤼'])]));
        MT.put(box, h('p', { class: 'lg-cardno muted' }, ['카드 ' + (at + 1) + ' / ' + L.cards.length]));
        MT.lessonGuideCard(box, c, q, () => go(at + 1), C.key, MT.fav ? MT.fav.btn(C.id, L.id, c.t, at) : null);
        MT.put(box, h('div', { class: 'lnav lg-cardnav' }, [
          h('button', { class: 'btn ghost', disabled: at === 0, onclick: () => go(at - 1) }, ['← 이전 카드']),
        ]));
      } else if (i < L.cards.length) {
        if (MT.lessonModeBar) MT.put(box, MT.lessonModeBar(show));
        const c = L.cards[i];
        const body = h('div', { class: 'lc-body', html: c.b });
        if (MT.termize) MT.termize(body); // 용어를 누르면 설명 창 (js/terms/terms-view.js)
        const fig = c.fig && MT.lessonFigBox ? MT.lessonFigBox(c) : null; // 창 설명 카드: 실제 화면 그림 + 줄 번호표 (js/lessonfig/)
        if (fig) MT.lessonFigLink(body, fig);
        MT.put(box, h('section', { class: 'lcard' + (c.opinion ? ' opinion' : '') }, [ // opinion: 원 자료 밖 보완 의견 카드 (리노 과정)
          h('h2', { class: 'lc-h' }, [h('span', { class: 'lc-h-t' }, [c.t, c.tip ? MT.tipBtn(c.tip) : null]), MT.fav ? MT.fav.btn(C.id, L.id, c.t, i) : null]), fig, body, MT.lessonMore(c), MT.lessonSrc ? MT.lessonSrc(c) : null, c.cases && MT.caseChartBox ? MT.caseChartBox(c) : null, // [과거 사례] 실제 차트 (js/leeno/case-charts-view.js)
        ]), h('div', { class: 'lnav' }, [
          h('button', { class: 'btn ghost', disabled: i === 0, onclick: () => { i--; show(); } }, ['← 이전']),
          h('span', { class: 'muted' }, [(i + 1) + ' / ' + L.cards.length]),
          h('button', { class: 'btn', onclick: () => { i++; show(); window.scrollTo(0, 0); } }, [i === L.cards.length - 1 ? '확인 문제 →' : '다음 →']),
        ]));
      } else check();
    }
    function check() {
      const q = MT.shuffleQ(L.check, Math.random); // 자리로 외우지 않게 볼 때마다 섞음
      const wrap = h('section', { class: 'lcard' }, [h('h2', null, ['확인 문제']), h('p', { class: 'q-text' }, [q.q])]);
      const opts = h('div', { class: 'opts' });
      q.opts.forEach((o, k) => MT.put(opts, h('button', { class: 'opt', onclick: () => answer(k) }, [o])));
      MT.put(wrap, opts);
      MT.put(box, wrap);
      function answer(k) {
        const ok = k === q.a;
        opts.querySelectorAll('button').forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
        if (!peek) { // 즐겨찾기에서 연 레슨은 답만 확인하고 완료·진도는 남기지 않는다
          const ls = MT.store.get(C.key + 'lessons', {});
          ls[L.id] = { correct: ok || (ls[L.id] && ls[L.id].correct) || false, at: Date.now() };
          MT.store.set(C.key + 'lessons', ls); MT.twinDone(L.id, ls[L.id]); MT.lessonSave(C, L, null);
          MT.markStudy();
        }
        const nxt = C.lessons[idx + 1];
        const later = L.scene && C.lessons.slice(idx + 1, idx + 4).filter((l) => l.scene === L.scene).pop(); // 같은 실습을 쓰는 바로 뒤 레슨 (예: 시황 ①②③)
        const sc = L.scene && C.scenes.find((d) => d.id === L.scene);
        const curOn = !!(MT.curriculum && MT.curriculum.isActive && MT.curriculum.isActive());
        MT.put(wrap, 
          h('div', { class: 'fb ' + (ok ? 'ok' : 'no') }, [h('b', null, [ok ? '✓ 맞았습니다. ' : '✗ 틀렸습니다. ']), q.why]),
          !peek && MT.curriculum && MT.curriculum.nextCard ? MT.curriculum.nextCard() : null,
          // 공부 흐름이 먼저: 다음 레슨이 주 단추, 실습은 아래에 따로 (선택)
          h('div', { class: 'c-btns' }, [
            nxt ? h('a', { class: 'btn', href: C.base + 'learn/' + nxt.id }, ['다음 레슨: ' + nxt.title + ' →']) : h('a', { class: 'btn', href: MT.courseHref(C, 'learn') }, ['레슨 목록 →']),
            h('button', { class: 'btn ghost', onclick: () => { i = 0; show(); } }, ['처음부터 다시 읽기']),
          ]),
          // 커리큘럼(배우기 중심) 중에는 실습을 접어 두어 다음 배우기에 집중 (펼치면 바로 할 수 있음)
          L.train || L.train2 || sc || L.drill || L.guides ? h(curOn ? 'details' : 'div', { class: 'l-prac' + (curOn ? ' l-prac-fold' : '') }, [curOn ? h('summary', null, ['이 장 훈련 바로 해 보기 (선택)']) : h('b', null, ['배운 것 실습 (선택)']),
            h('p', null, [later ? '이 실습은 뒤 레슨 "' + later.title + '" 내용까지 나옵니다. 거기까지 읽고 해도 됩니다.' : '설명을 보면서 따라 하는 방식으로 열립니다.']),
            h('div', { class: 'c-btns' }, [
            L.train ? h('a', { class: 'btn ghost', href: (C.simBase || '#') + 'train/' + L.train + '/guide' }, ['이 장 훈련 해 보기']) : null,
            L.train2 ? h('a', { class: 'btn ghost', href: (C.simBase || '#') + 'train/' + L.train2 + '/guide' }, [MT.scenarioById(L.train2).title + ' 훈련']) : null,
            sc ? h('a', { class: 'btn ghost', href: C.base + 'train/scene/' + sc.id }, [sc.title.replace(/ \(.*\)$/, '') + ' 훈련']) : null,
            L.drill ? h('a', { class: 'btn ghost', href: C.base + 'quiz/drill/' + L.drill }, [C.drillNames[L.drill] + ' 계산 연습']) : null,
            ].concat((L.guides || []).map((g) => h('a', { class: 'btn ghost', href: (g[0][0] === '#' ? '' : C.base) + g[0] }, [g[1]]))))]) : null);
      }
    }
    show();
  };
})();
