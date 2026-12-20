/* 리노 과정 — 다섯 번째 과정(탭). 주소 #l/..., 저장 키 'l-'. 전체 커리큘럼 9·10단계와 졸업 단계(리노 하루, #l/train/day)에 들어간다 (v19).
   배우기·퀴즈·장면 판별 화면은 다른 과정과 같은 것을 과정 값만 바꿔 쓰고, 움직이는 훈련은 스캘핑 훈련 화면을 #l/train/<id> 로 연다.
   시뮬레이터 상황은 MT.leeno.scenarios 에 따로 두어 스캘핑 훈련 목록·하루 실전·기록에 섞이지 않게 한다. 리노 하루는 js/leeno/day-l-*.js. */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);
  const B = '#l/';
  const L = MT.leeno = MT.leeno || {};
  L.scenarios = L.scenarios || [];
  L.scenes = L.scenes || [];
  const C = MT.courses.l = { id: 'l', name: '리노 실전 매매법', short: '리노', brand: '리노', base: B, key: 'l-', book: '교육자료', mental: false, simBase: B,
    get lessons() { return L.lessons || []; }, get bank() { return L.quizBank || []; },
    get drills() { return L.drills || {}; }, get drillNames() { return L.drillNames || {}; },
    get scenes() { return L.scenes; }, get scenarios() { return L.scenarios; },
    drillDesc: '장세별 비중, 호가 잔량 비율 판정, 종가베팅 분할 비중. 매번 숫자가 바뀝니다.' };

  // 단원: [이름, 레슨 id들, 장면 판별 id들, 움직이는 훈련 id들]
  const UNITS = [
    ['1부 철학과 틀', ['R1', 'R2'], [], []],
    ['2부 시황과 지수', ['R3'], ['l-regime'], []],
    ['3부 종목과 스마트머니', ['R4', 'R5'], ['l-smart', 'l-vol3'], []],
    ['4부 스윙 ABCD', ['R6'], ['l-abcd'], []],
    ['5부 호가창·관성 단타', ['R7', 'R8'], [], ['l-book', 'l-inertia', 'l-high']],
    ['6부 종가·시초가', ['R9', 'R10'], [], ['l-jongga', 'l-leader', 'l-gap']],
    ['7부 분할·리스크·중장기', ['R11'], ['l-split'], []],
    ['8부 체화와 종합', ['R12'], ['l-matrix'], []],
  ];
  C.UNITS = UNITS;
  // 장세 매트릭스 (교육자료 8-2)
  const MATRIX = L.MATRIX = [
    ['강세장 (이평선 돌파·안착)', '80~100%', '스윙 ABCD, 스마트머니 몸통 상단 눌림, 돌파 피라미딩, 성장주 중장기', '지나친 고점 추격 금지, 매수·매도 타점 함께 보기'],
    ['횡보·박스권', '50~70%', '장대양봉 내 수렴 후 20일선 턴, 저점 안전 구간 종가베팅, 파동 내 분할매매', '전고점·윗꼬리 매물대에서 기계적 분할 익절'],
    ['약세장·지수 저항', '40~50%', '디커플링 강세주 위주, 스마트머니 꼬리 하단 1차 반등', '덜 버는 것을 받아들이고 나머지는 현금'],
    ['극단적 변동성·악재', '15~20% (1/5~1/6)', '오전장 관망, 소액 감각 유지용 관성 단타 또는 휴식', '물타기·신용·미수 금지, 미국 선물 급락 시 오버나이트 축소'],
    ['재료 노출일 (호재 발표일)', '소액 (대폭 축소)', '전일 종베 물량은 아침 갭 상승 때 전량 익절', '재료 소멸 급락 주의'],
  ];
  const ROUTINE = [
    ['한 가지 기법 6개월', '종가베팅 6개월, 시초가 매매 6개월처럼 한 방식만 최소 반년 반복해 내 승률과 감각을 만듭니다.'],
    ['나만의 통계', '이평선 배열·지지 여부·거래대금에 따른 주가 반응을 차트 복기로 숫자로 확인합니다.'],
    ['매매일지 주 1회', '타점을 복기하고, 거시 뉴스를 산업 → 종목으로 바꿔 생각하는 연습을 이어 갑니다.'],
  ];

  const sceneRes = () => MT.store.get('l-scene', []);
  const best = (id) => { const m = sceneRes().filter((x) => x.id === id); return m.length ? Math.max(...m.map((x) => x.score)) : null; };
  const simRes = (id) => MT.store.get('results', []).filter((x) => x.id === id && x.mode === 'practice');
  const simBest = (id) => { const m = simRes(id); return m.length ? Math.max(...m.map((x) => x.score)) : null; };
  const sceneOf = (id) => L.scenes.find((x) => x.id === id);
  const simOf = (id) => L.scenarios.find((x) => x.id === id);
  const ck = (b) => (b ? '✓' : '○');
  function unitState(u) {
    const ls = MT.store.get('l-lessons', {});
    const lessons = u[1].every((id) => ls[id]);
    const scenes = u[2].every((id) => (best(id) || 0) >= 80);
    const sims = u[3].every((id) => (simBest(id) || 0) >= 80);
    return { lessons, scenes, sims, done: lessons && scenes && sims };
  }
  C.unitState = unitState;
  // 다음 할 것: 단원 순서대로 레슨 → 판별 → 움직이는 훈련
  function nextStep() {
    const ls = MT.store.get('l-lessons', {});
    for (const u of UNITS) {
      const l = u[1].find((id) => !ls[id]); if (l) { const x = C.lessons.find((y) => y.id === l); return [B + 'learn/' + l, '레슨: ' + (x ? x.title : l)]; }
      const sc = u[2].find((id) => sceneOf(id) && (best(id) || 0) < 80); if (sc) return [B + 'train/scene/' + sc + (best(sc) == null ? '' : '/practice'), '판별: ' + sceneOf(sc).title + (best(sc) == null ? ' (가이드)' : ' (실전 80점 목표)')];
      const sm = u[3].find((id) => simOf(id) && (simBest(id) || 0) < 80); if (sm) return [B + 'train/' + sm + (simRes(sm).length ? '/practice' : '/guide'), '훈련: ' + simOf(sm).title + (simRes(sm).length ? ' (실전 80점 목표)' : ' (가이드)')];
    }
    return [B + 'train/scene/l-matrix/practice', '모든 단원 통과! 장세 매트릭스 종합 1판'];
  }
  function matrixCard(open) {
    return h('details', { class: 'card l-matrix', open: open || null }, [
      h('summary', null, ['장세별 대응 매트릭스 (8장)']),
      MT.sceneTable([{ k: 'p', t: '장세', nosort: true }, { k: 'w', t: '비중', nosort: true }, { k: 's', t: '주력 전략', nosort: true }, { k: 'x', t: '주의', nosort: true }], MATRIX.map((x) => ({ p: x[0], w: x[1], s: x[2], x: x[3] })), { cls: 'board' }),
      h('p', { class: 'muted small' }, ['비중은 교육자료의 기준값입니다. 내 계좌에 맞는 비중은 직접 정합니다.']),
    ]);
  }
  function routineCard() {
    return h('details', { class: 'card' }, [h('summary', null, ['체화 훈련 루틴 (8-1)']), h('ul', { class: 'small' }, ROUTINE.map((r) => h('li', null, [h('b', null, [r[0] + ' — ']), r[1]])))]);
  }

  function home(view) {
    const st = MT.srs.load(C.key), due = MT.srs.dueCount(st, C.bank);
    const nx = nextStep();
    const path = h('ol', { class: 'cc-path' }, UNITS.map((u) => {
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
    MT.put(view,
      h('h1', null, ['🎯 리노 — 실전 화면 대응 과정']),
      h('p', { class: 'muted' }, ['실제 매매 화면(호가창·체결·분봉·일봉)을 보고 어떻게 대응하는지를 익히는 과정입니다. 짧게 읽고 → 멈춘 화면에서 유형을 가르고 → 움직이는 화면에서 직접 사고팔고 → 문제로 꺼내 보고 → 간격을 두고 다시 풉니다.']),
      h('a', { class: 'btn big', href: nx[0] }, ['다음 할 것: ' + nx[1] + ' →']),
      ((r) => (r && r.reading ? h('a', { class: 'btn big ghost', href: r.href }, [r.text]) : null))(MT.lessonResume(C)),
      h('div', { class: 'card cc-today' }, [h('b', null, ['오늘의 15분']), h('ol', null, [
        h('li', null, [due ? h('a', { href: B + 'quiz/review' }, ['복습 ' + due + '문제']) : '복습 — 오늘은 없음 ✓']),
        h('li', null, [h('a', { href: B + 'quiz/path' }, ['남은 문제 10문제'])]),
        h('li', null, [h('a', { href: B + 'train/l-book/practice' }, ['호가창 비율 훈련 1판'])]),
        h('li', null, [h('a', { href: B + 'train/scene/l-matrix/practice' }, ['장세 매트릭스 섞어 풀기 1세트'])]),
      ])]),
      h('h2', null, ['8단원 길']), path,
      matrixCard(false), routineCard(),
      h('p', { class: 'muted small' }, ['내용은 사용자가 정리한 교육자료를 바탕으로 했고, "보완 의견" 표시는 원 자료가 아닌 덧붙인 의견입니다. 훈련의 숫자·종목은 학습용 가상 자료입니다. 투자 권유가 아닙니다.']));
  }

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
  function trainList(view) {
    const sims = h('div', { class: 'cards' }), scenes = h('div', { class: 'cards' });
    UNITS.forEach((u) => { u[3].map(simOf).filter(Boolean).forEach((sc) => MT.put(sims, simCard(sc))); u[2].map(sceneOf).filter(Boolean).forEach((d) => MT.put(scenes, sceneCard(d))); });
    const ld = MT.leenoDay ? MT.leenoDay.load() : { days: [] }, lastD = ld.days[ld.days.length - 1];
    const dayCard = MT.leenoDay ? h('a', { class: 'card pg-entry', href: B + 'train/day' }, [h('b', null, ['📅 리노 하루 — 지수 → 종목 → 장중 판 → 종가·다음 날 → 복기']),
      h('div', { class: 'muted small' }, [lastD ? '지난 하루 ' + lastD.lv + '단계 ' + lastD.parts.sum + '점 · 모두 ' + ld.days.length + '회' : '배운 것을 하루 흐름으로 한 번에 풀어 봅니다 (가이드 · 힌트 · 실전).'])]) : null;
    MT.put(view, h('h1', null, ['훈련 — 리노']), dayCard, MT.quizCard ? MT.quizCard(C) : null,
      h('h2', null, ['▶ 움직이는 화면 — 호가창·체결·시초가']),
      h('p', { class: 'muted' }, ['가상 호가창이 움직이는 중에 사고, 버티고, 나눠 팔고, 자릅니다. 가이드 모드로 볼 곳을 익힌 뒤 실전 연습으로 채점받습니다.']),
      L.scenarios.length ? sims : h('p', { class: 'muted' }, ['준비 중입니다.']),
      h('h2', null, ['멈춘 화면 판별 — 일봉·지수·장세']),
      h('p', { class: 'muted' }, ['차트 한 장마다 유형을 가릅니다. 짝으로 비교되는 화면(가는 갭·죽는 갭처럼)을 많이 볼수록 눈이 빨라집니다.']),
      L.scenes.length ? scenes : h('p', { class: 'muted' }, ['준비 중입니다.']),
      matrixCard(false));
  }

  function stats(view) {
    const st = MT.srs.load(C.key);
    const avg10 = (a) => { const l = a.slice(-10).map((x) => x.score); return l.length ? Math.round(l.reduce((p, q) => p + q, 0) / l.length) : null; };
    const simRows = L.scenarios.map((sc) => { const m = simRes(sc.id); return { name: sc.title, n: m.length, avg: avg10(m), best: simBest(sc.id) }; });
    const scRows = L.scenes.map((d) => { const m = sceneRes().filter((x) => x.id === d.id); return { name: d.title, n: m.length, avg: avg10(m), best: best(d.id) }; });
    const cols = [{ k: 'name', t: '훈련', nosort: true }, { k: 'n', t: '횟수', num: true }, { k: 'avg', t: '평균', num: true, fmt: (v) => v + '점' }, { k: 'best', t: '최고', num: true, fmt: (v) => v + '점' }];
    MT.put(view, h('h1', null, ['기록 — 리노']),
      h('div', { class: 'kpis' }, [
        MT.kpi('레슨 완료', C.lessons.filter((l) => MT.store.get('l-lessons', {})[l.id]).length + ' / ' + C.lessons.length, '확인 문제까지 푼 레슨 수입니다.'),
        MT.kpi('익힌 문제', MT.srs.mastered(st, C.bank) + ' / ' + C.bank.length, '4칸 이상 올라간 문제입니다.'),
        MT.kpi('단원 통과', UNITS.filter((u) => unitState(u).done).length + ' / ' + UNITS.length, '레슨을 마치고 판별·훈련 실전 80점을 넘은 단원 수입니다.'),
      ]),
      h('h2', null, ['움직이는 훈련 (실전 최근 10회)']), MT.sceneTable(cols, simRows, { caption: '머리글을 누르면 정렬' }),
      h('h2', null, ['멈춘 화면 판별 (실전 최근 10회)']), MT.sceneTable(cols, scRows, { caption: '머리글을 누르면 정렬' }),
      h('button', { class: 'btn ghost small', type: 'button', onclick: (e) => {
        const b = e.currentTarget;
        if (!b.dataset.arm) { b.dataset.arm = '1'; b.textContent = '정말 지웁니까? 되돌릴 수 없습니다 — 한 번 더 누르면 지움'; setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.textContent = '이 과정 기록 지우기'; } }, 5000); return; }
        ['l-scene', 'l-srs', 'l-lessons', 'l-lessonAt', 'l-day-run'].forEach((k) => MT.store.remove(k));
        MT.store.set('results', MT.store.get('results', []).filter((x) => !/^l-/.test(x.id)));
        MT.routeAgain();
      } }, ['이 과정 기록 지우기']));
  }

  MT.leenoRoute = function (view, parts) {
    const top = parts[0] || 'home';
    if (top === 'train' && parts[1] === 'day' && MT.leenoDayView) return MT.leenoDayView(view);
    if (top === 'learn') { if (parts[1]) MT.lessonView(view, parts[1], C); else MT.lessonList(view, C); }
    else if (top === 'train' && parts[1] === 'scene') return MT.sceneView(view, parts[2], parts[3] === 'practice' ? 'practice' : 'guide', C);
    else if (top === 'train') trainList(view);
    else if (top === 'quiz') MT.quizView(view, parts[1], parts[2], C);
    else if (top === 'stats') stats(view);
    else home(view);
    return null;
  };
})(typeof window !== 'undefined' ? window : globalThis);
