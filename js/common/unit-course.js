/* 단원형 과정(리노 · 퇴근 후)이 같이 쓰는 부분: 단원 통과 판정 · 다음 할 것 · 단원 길 · 훈련 카드 · 기록 화면.
   U = MT.unitCourse(C, UNITS, { last: [주소, 글], group: 훈련 기록 묶음, extraKeys: 같이 지울 저장 키 })
   UNITS = [[이름, 레슨 id들, 장면 판별 id들, 움직이는 훈련 id들], ...]. C.scenes · C.scenarios · C.key · C.base 를 쓴다. */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);
  MT.unitCourse = function (C, UNITS, o) {
    const B = C.base, K = C.key;
    const sceneRes = () => MT.store.get(K + 'scene', []);
    const top = (m) => (m.length ? Math.max(...m.map((x) => x.score)) : null);
    const best = (id) => top(sceneRes().filter((x) => x.id === id));
    const simRes = (id) => MT.store.get('results', []).filter((x) => x.id === id && x.mode === 'practice');
    const simBest = (id) => top(simRes(id));
    const sceneOf = (id) => C.scenes.find((x) => x.id === id);
    const simOf = (id) => C.scenarios.find((x) => x.id === id);
    const ck = (b) => (b ? '✓' : '○');
    function unitState(u) {
      const ls = MT.store.get(K + 'lessons', {});
      const lessons = u[1].every((id) => ls[id]), scenes = u[2].every((id) => (best(id) || 0) >= 80), sims = u[3].every((id) => (simBest(id) || 0) >= 80);
      return { lessons, scenes, sims, done: lessons && scenes && sims };
    }
    // 다음 할 것: 단원 순서대로 레슨 → 판별 → 움직이는 훈련
    function nextStep() {
      const ls = MT.store.get(K + 'lessons', {});
      for (const u of UNITS) {
        const l = u[1].find((id) => !ls[id]); if (l) { const x = C.lessons.find((y) => y.id === l); return [B + 'learn/' + l, '레슨: ' + (x ? x.title : l)]; }
        const sc = u[2].find((id) => sceneOf(id) && (best(id) || 0) < 80); if (sc) return [B + 'train/scene/' + sc + (best(sc) == null ? '' : '/practice'), '판별: ' + sceneOf(sc).title + (best(sc) == null ? ' (가이드)' : ' (실전 80점 목표)')];
        const sm = u[3].find((id) => simOf(id) && (simBest(id) || 0) < 80); if (sm) return [B + 'train/' + sm + (simRes(sm).length ? '/practice' : '/guide'), '훈련: ' + simOf(sm).title + (simRes(sm).length ? ' (실전 80점 목표)' : ' (가이드)')];
      }
      return o.last;
    }
    const path = () => h('ol', { class: 'cc-path' }, UNITS.map((u) => {
      const x = unitState(u);
      const links = u[1].map((id) => h('a', { class: 'chip', href: B + 'learn/' + id }, [id]))
        .concat(u[2].filter(sceneOf).map((id) => h('a', { class: 'chip', href: B + 'train/scene/' + id }, [sceneOf(id).title])),
          u[3].filter(simOf).map((id) => h('a', { class: 'chip', href: B + 'train/' + id + '/guide' }, ['▶ ' + simOf(id).title])));
      return h('li', { class: x.done ? 'done' : '' }, [
        h('b', null, [(x.done ? '✓ ' : '') + u[0]]),
        h('span', { class: 'cc-ck' }, [ck(x.lessons) + ' 레슨' + (u[2].length ? ' · ' + ck(x.scenes) + ' 판별 80점' : '') + (u[3].length ? ' · ' + ck(x.sims) + ' 훈련 80점' : '')]),
        h('span', { class: 'cc-links' }, links),
      ]);
    }));
    function simCard(sc) {
      const b = simBest(sc.id), n = simRes(sc.id).length;
      const vi = (MT.variantInfo && MT.variantInfo[sc.id]) || {};
      return h('div', { class: 'card' }, [
        h('div', { class: 'c-top' }, [h('b', null, ['▶ ' + sc.title]), h('span', { class: 'tag' }, [sc.chapter || '훈련'])]),
        h('p', null, [sc.summary]),
        h('div', { class: 'c-meta' }, [b == null ? '아직 안 해 봤습니다' : '실전 ' + n + '회 · 최고 ' + b + '점']),
        h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: B + 'train/' + sc.id + '/guide' }, ['가이드 모드']), h('a', { class: 'btn ghost', href: B + 'train/' + sc.id + '/practice' }, ['실전 연습'])]),
        sc.variants && sc.variants.length > 1 ? h('details', { class: 'small' }, [h('summary', null, ['상황 고르기 (' + sc.variants.length + '가지)']),
          h('ul', { class: 'l-vlist' }, sc.variants.map((v) => h('li', null, [h('a', { href: B + 'train/' + sc.id + '/guide/' + encodeURIComponent(v) }, [v]), vi[v] ? h('small', null, [' — ' + vi[v][1]]) : null])))]) : null,
      ]);
    }
    function sceneCard(d) {
      const m = sceneRes().filter((x) => x.id === d.id);
      return h('div', { class: 'card' }, [
        h('div', { class: 'c-top' }, [h('b', null, [d.title]), h('span', { class: 'tag' }, [d.ref || '판별'])]),
        h('p', null, [d.intro]), h('p', { class: 'c-sees' }, [h('b', null, ['보는 화면 ']), d.sees]),
        h('div', { class: 'c-meta' }, [m.length ? '실전 ' + m.length + '회 · 최고 ' + best(d.id) + '점' : '아직 안 해 봤습니다']),
        h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: B + 'train/scene/' + d.id }, ['가이드 모드']), h('a', { class: 'btn ghost', href: B + 'train/scene/' + d.id + '/practice' }, ['실전 연습'])]),
      ]);
    }
    // 단원 순서대로 훈련 카드 두 묶음
    function cards() {
      const sims = h('div', { class: 'cards' }), scenes = h('div', { class: 'cards' });
      UNITS.forEach((u) => { u[3].map(simOf).filter(Boolean).forEach((sc) => MT.put(sims, simCard(sc))); u[2].map(sceneOf).filter(Boolean).forEach((d) => MT.put(scenes, sceneCard(d))); });
      return { sims: sims, scenes: scenes };
    }
    function stats(view) {
      const st = MT.srs.load(K);
      const avg10 = (a) => { const l = a.slice(-10).map((x) => x.score); return l.length ? Math.round(l.reduce((p, q) => p + q, 0) / l.length) : null; };
      const simRows = C.scenarios.map((sc) => { const m = simRes(sc.id); return { name: sc.title, n: m.length, avg: avg10(m), best: simBest(sc.id) }; });
      const scRows = C.scenes.map((d) => { const m = sceneRes().filter((x) => x.id === d.id); return { name: d.title, n: m.length, avg: avg10(m), best: best(d.id) }; });
      const cols = [{ k: 'name', t: '훈련', nosort: true }, { k: 'n', t: '횟수', num: true }, { k: 'avg', t: '평균', num: true, fmt: (v) => v + '점' }, { k: 'best', t: '최고', num: true, fmt: (v) => v + '점' }];
      MT.put(view, h('h1', null, ['기록 — ' + C.short]),
        h('div', { class: 'kpis' }, [
          MT.kpi('레슨 완료', C.lessons.filter((l) => MT.store.get(K + 'lessons', {})[l.id]).length + ' / ' + C.lessons.length, '확인 문제까지 푼 레슨 수입니다.'),
          MT.kpi('익힌 문제', MT.srs.mastered(st, C.bank) + ' / ' + C.bank.length, '4칸 이상 올라간 문제입니다.'),
          MT.kpi('단원 통과', UNITS.filter((u) => unitState(u).done).length + ' / ' + UNITS.length, '레슨을 마치고 판별·훈련 실전 80점을 넘은 단원 수입니다.'),
        ]),
        h('h2', null, ['움직이는 훈련 (실전 최근 10회)']), MT.sceneTable(cols, simRows, { caption: '머리글을 누르면 정렬' }),
        h('h2', null, ['멈춘 화면 판별 (실전 최근 10회)']), MT.sceneTable(cols, scRows, { caption: '머리글을 누르면 정렬' }),
        h('button', { class: 'btn ghost small', type: 'button', onclick: (e) => {
          const b = e.currentTarget;
          if (!b.dataset.arm) { b.dataset.arm = '1'; b.textContent = '정말 지웁니까? 맞춰 둔 다른 기기에서도 지워지고 되돌릴 수 없습니다 — 한 번 더 누르면 지움'; setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.textContent = '이 과정 기록 지우기'; } }, 5000); return; }
          ['scene', 'srs', 'lessons', 'lessonAt'].map((k) => K + k).concat(o.extraKeys || []).forEach((k) => MT.store.remove(k));
          MT.clearResults(o.group);
          MT.routeAgain();
        } }, ['이 과정 기록 지우기']));
    }
    return { best, simRes, simBest, sceneOf, simOf, unitState, nextStep, path, cards, stats };
  };
})(typeof window !== 'undefined' ? window : globalThis);
