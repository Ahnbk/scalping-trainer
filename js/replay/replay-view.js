/* 실전 사례 따라 하기 — 목록(#train/case) · 사례 설명(#train/case/<id>). 훈련 자체는 js/sim/view.js가 연다 (#train/case/<id>/guide|practice) */
(function () {
  const MT = window.MT, R = MT.replay;
  const h = (...a) => MT.h(...a);
  const KIND = { '정석': 'k-good', '함정': 'k-bad', '실패 교훈': 'k-bad', '대응': 'k-info' }, B = '#train/case';
  const mine = (c) => MT.store.get('results', []).filter((r) => r.id === 'r-' + c.id);
  const record = (c) => { const m = mine(c), p = m.filter((r) => r.mode === 'practice'); return !m.length ? '아직 안 해 봤습니다' : p.length ? '실전 ' + p.length + '회 · 최고 ' + Math.max(...p.map((r) => r.score)) + '점' : '가이드 해 봄'; };
  const level = (c) => h('span', { class: 'rp-lv lv-' + c.level }, [R.LEVEL[c.level][0]]);
  const list = (a) => h('ul', { class: 'case-pts' }, a.map((x) => h('li', null, [x])));

  // 훈련 목록 맨 위 입구 카드 (스캘핑 · 추세 훈련 목록이 같이 쓴다)
  R.entry = (group) => {
    const a = R.cases.filter((c) => !group || c.group === group), done = a.filter((c) => mine(c).length).length;
    return h('a', { class: 'card pg-entry rp-entry', href: B }, [
      h('div', { class: 'c-top' }, [h('b', null, ['📼 실전 사례 따라 하기']), h('span', { class: 'tag' }, [done + ' / ' + a.length + '편 해 봄'])]),
      h('p', null, [group ? group + ' ' + a.length + '편: ' + a.map((c) => c.title.split(' — ')[0]).join(' · ') + '. ' : '실제 매매 기록을 그날의 가격과 순서대로 다시 해 봅니다. ', '가이드가 왜 그 순간에 사고팔았는지 한 단계씩 짚고, 끝나면 실제 기록과 나란히 비교합니다.']),
    ]);
  };

  function listView(view) {
    MT.put(view, h('div', { class: 'crumb' }, [h('a', { href: '#train' }, ['← 하루 · 사례'])]), h('h1', null, ['실전 사례 따라 하기']),
      h('p', { class: 'muted' }, ['실제 매매 기록 ' + R.cases.length + '편을 같은 순서로 다시 해 봅니다. 먼저 사례 설명을 읽고, 가이드 모드로 한 번 따라 한 뒤 실전 연습으로 넘어가십시오. 과거 기록을 배우는 곳이며 종목 추천이 아닙니다.']),
      h('div', { class: 'card rp-legend' }, [h('b', null, ['얼마나 그대로인가']), ...Object.keys(R.LEVEL).map((k) => h('p', null, [h('span', { class: 'rp-lv lv-' + k }, [R.LEVEL[k][0]]), ' ', R.LEVEL[k][1]]))]));
    [...new Set(R.cases.map((c) => c.group))].forEach((g) => {
      const a = R.cases.filter((c) => c.group === g);
      MT.put(view, h('h2', null, [g + ' (' + a.length + ')']), h('div', { class: 'cards' }, a.map((c) => h('a', { class: 'card case-card' + (mine(c).length ? ' seen' : ''), href: B + '/' + c.id }, [
        h('div', { class: 'c-top' }, [h('b', null, [c.title]), h('span', { class: 'kind ' + KIND[c.kind] }, [c.kind])]),
        h('p', null, [c.sum]),
        h('div', { class: 'c-meta' }, [level(c), ' ' + c.date + ' · ' + record(c)]),
      ]))));
    });
  }

  function caseView(view, c) {
    const next = R.cases[R.cases.indexOf(c) + 1], at = B + '/' + c.id;
    const go = () => h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: at + '/guide' }, ['가이드 모드로 따라 하기']), h('a', { class: 'btn ghost', href: at + '/practice' }, ['실전 연습'])]);
    const sec = (t, ...x) => MT.put(view, h('h2', null, [t]), ...x);
    MT.markStudy();
    MT.put(view, h('div', { class: 'crumb' }, [h('a', { href: B }, ['← 사례 목록']), ' · ' + c.group]),
      h('h1', null, [c.title, ' ', h('span', { class: 'kind ' + KIND[c.kind] }, [c.kind])]),
      h('p', { class: 'muted' }, [level(c), ' ' + c.date + ' · ' + record(c)]),
      h('p', { class: 'case-sum' }, [c.sum]),
      h('div', { class: 'rp-res' }, [h('b', null, ['실제 결과']), h('span', null, [c.result])]), go());
    const dk = MT.decide && MT.decide.forReplay(c.id);
    if (dk) sec('먼저, 시황', MT.decide.brief(dk));
    sec('그날의 상황', h('p', null, [c.scene]), h('ul', { class: 'case-pts' }, c.pick.map((p) => h('li', null, [h('b', null, [p[0] + ' · ' + p[1]]), ' — ' + p[2]]))));
    sec('왜 이 자리였나', list(c.why));
    sec('실제 매매 순서', h('ol', { class: 'rp-tl' }, c.tl.map((r) => h('li', null, [h('b', { class: 'rp-t' }, [r[0]]), h('div', null, [h('div', { class: 'cs-row' }, [h('span', { class: 'cs-l' }, ['본 것']), h('span', null, [r[1]])]), h('div', { class: 'cs-row' }, [h('span', { class: 'cs-l act' }, ['한 것']), h('span', null, [r[2]])])])]))));
    sec('스스로 묻는 순서', h('ol', { class: 'rp-think' }, c.think.map((t) => h('li', null, [h('b', null, [t[0]]), h('span', null, ['✓ 예: ' + t[1]]), h('span', null, ['✗ 아니요: ' + t[2]])]))));
    sec('값이 움직인 까닭', h('div', { class: 'rp-psy' }, [['사람들의 마음', c.psych[0]], ['돈의 흐름', c.psych[1]], ['왜 유리했나', c.psych[2]], ['조심할 점', c.psych[3]]].map((x) => h('p', null, [h('b', null, [x[0]]), x[1]]))));
    MT.put(view, h('div', { class: 'case-lesson' }, [h('b', null, ['배울 점 ']), c.lesson]));
    sec('이 재현은 얼마나 정확한가', h('p', { class: 'muted' }, [R.LEVEL[c.level][1]]), h('div', { class: 'cards rp-src' }, [['자료에 있는 것', c.doc], ['실제 시세로 확인한 것', c.fact], ['재현하며 채운 것', c.fill]].map((x) => h('div', { class: 'card' }, [h('b', null, [x[0]]), list(x[1])]))));
    if (c.note) MT.put(view, h('p', { class: 'rp-note' }, [h('b', null, ['참고 ']), c.note]));
    if (c.video && c.video.length) sec('관련 영상', h('div', { class: 'c-btns' }, c.video.map((v) => h('a', { class: 'btn ghost small', href: v[1], target: '_blank', rel: 'noopener noreferrer' }, ['▶ ' + v[0]]))));
    sec('직접 해 보기', go());
    MT.put(view, h('div', { class: 'c-btns' }, [next ? h('a', { class: 'btn ghost', href: B + '/' + next.id }, ['다음 사례: ' + next.title.split(' — ')[0] + ' →']) : h('a', { class: 'btn ghost', href: B }, ['사례 목록으로'])]));
  }

  R.view = (view, id) => { const c = id && R.caseOf(id); if (c) caseView(view, c); else listView(view); };
})();
