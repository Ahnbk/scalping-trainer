/* 사례 연구 화면: 책의 사례 목록 → 단계별 풀이 → 확인 문제 → 같은 모양의 가상 훈련 */
(function () {
  const MT = window.MT;
  const h = (...a) => MT.h(...a);
  const KIND = { '정석': 'k-good', '함정': 'k-bad', '실패 교훈': 'k-bad', '대응': 'k-info' };

  function seen() { return MT.store.get('cases', {}); }

  MT.learnTabs = function (view, on) {
    MT.put(view, h('div', { class: 'tabs', role: 'tablist' }, [
      h('a', { class: 'tab' + (on === 'learn' ? ' on' : ''), href: '#learn', role: 'tab' }, ['레슨 ' + MT.lessons.length + '개']),
      h('a', { class: 'tab' + (on === 'cases' ? ' on' : ''), href: '#cases', role: 'tab' }, ['책 사례 연구 ' + MT.cases.length + '개']),
    ]));
  };

  MT.caseList = function (view) {
    const sn = seen();
    MT.put(view, h('h1', null, ['책 사례 연구']));
    MT.learnTabs(view, 'cases');
    MT.put(view, h('p', { class: 'muted' }, ['책에 나온 실제 사례와 함정을 단계별로 풉니다. "정석"은 따라 할 모범, "함정"·"실패 교훈"은 피할 모습입니다. 훈련 단추가 있는 사례는 같은 모양의 가상 시세로 직접 대응해 볼 수 있습니다.']));
    MT.caseGroups.forEach((g) => {
      const list = MT.cases.filter((c) => c.group === g);
      if (!list.length) return;
      MT.put(view, h('h2', null, [g + ' (' + list.length + ')']));
      const grid = h('div', { class: 'cards' });
      list.forEach((c) => MT.put(grid, h('a', { class: 'card case-card' + (sn[c.id] ? ' seen' : ''), href: '#cases/' + c.id }, [
        h('div', { class: 'c-top' }, [h('b', null, [c.title]), h('span', { class: 'kind ' + KIND[c.kind] }, [c.kind])]),
        h('p', null, [c.summary]),
        h('div', { class: 'c-meta' }, [c.src + (c.sim ? ' · 훈련 있음' : '') + (sn[c.id] ? ' · ✓ 읽음' : '')]),
      ])));
      MT.put(view, grid);
    });
  };

  MT.caseView = function (view, id) {
    const c = MT.caseById(id);
    if (!c) { location.hash = '#cases'; return; }
    const sn = seen(); sn[c.id] = sn[c.id] || { at: Date.now() }; MT.store.set('cases', sn); MT.markStudy();
    const idx = MT.cases.indexOf(c);
    const next = MT.cases[idx + 1];
    const scen = c.sim && MT.scenarioById(c.sim[0]);
    MT.put(view, 
      h('div', { class: 'crumb' }, [h('a', { href: '#cases' }, ['← 사례 목록']), ' · ' + c.group]),
      h('h1', null, [c.title, ' ', h('span', { class: 'kind ' + KIND[c.kind] }, [c.kind])]),
      h('p', { class: 'muted' }, ['출처: ' + c.src]),
      h('p', { class: 'case-sum' }, [c.summary]),
      h('h2', null, ['단계별로 보기']),
      h('ol', { class: 'case-steps' }, c.steps.map((s, i) => h('li', null, [
        h('div', { class: 'cs-no' }, [String(i + 1)]),
        h('div', { class: 'cs-body' }, [
          h('b', null, [s[0]]),
          h('div', { class: 'cs-row' }, [h('span', { class: 'cs-l' }, ['보이는 것']), h('span', null, [s[1]])]),
          s[2] ? h('div', { class: 'cs-row' }, [h('span', { class: 'cs-l act' }, ['판단·행동']), h('span', null, [s[2]])]) : null,
        ]),
      ]))),
      h('h2', null, ['화면에서 볼 곳']),
      h('ul', { class: 'case-pts' }, c.points.map((p) => h('li', null, [p]))),
      h('div', { class: 'case-lesson' }, [h('b', null, ['교훈 ']), c.lesson]),
    );
    if (c.chart && MT.caseChartBox) MT.put(view, MT.caseChartBox({ cases: c.chart })); // 실존 종목 사례: 그날 실제 일봉 (js/case/case-view.js)
    // 확인 문제
    const q = c.q;
    const qa = h('div', { class: 'lcard' }, [h('p', { class: 'q-text' }, [q.q])]);
    const opts = h('div', { class: 'opts' });
    q.opts.forEach((o, i) => MT.put(opts, h('button', { class: 'opt', onclick: () => {
      opts.querySelectorAll('button').forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); });
      MT.put(qa, h('div', { class: 'fb ' + (i === q.a ? 'ok' : 'no') }, [(i === q.a ? '✓ 맞았습니다. ' : '✗ 정답은 "' + q.opts[q.a] + '"입니다. ') + q.why]));
    } }, [o])));
    MT.put(qa, opts);
    MT.put(view, h('h2', null, ['확인 문제']), qa);
    // 훈련으로
    const btns = h('div', { class: 'c-btns' });
    const rp = MT.replay && ({ wemade: 'wemade', kcs: 'kcs', enertork: 'enertork', round10000: 'wall', 'lg-nakju': 'lg' })[c.id]; // 같은 사례의 실전 재현
    if (rp) MT.put(view, h('h2', null, ['실전 사례 따라 하기']), h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: '#train/case/' + rp }, ['📼 그날의 순서대로 다시 해 보기'])]));
    if (scen) {
      MT.put(view, h('h2', null, ['직접 대응해 보기']),
        h('p', { class: 'muted' }, ['"' + scen.title + '" 훈련의 "' + c.sim[1] + '" 상황으로 같은 모양을 재현합니다. 종목 이름과 가격은 가상입니다.']));
      MT.put(btns, h('a', { class: 'btn', href: '#cases/' + c.id + '/guide' }, ['가이드 모드로 따라 하기']),
        h('a', { class: 'btn ghost', href: '#cases/' + c.id + '/practice' }, ['실전 연습으로 풀기']));
    }
    if (next) MT.put(btns, h('a', { class: 'btn ghost', href: '#cases/' + next.id }, ['다음 사례: ' + next.title + ' →']));
    MT.put(view, btns);
  };
})();
