/* HTS 세팅 과정 — 네 번째 과정. 주소 #h/..., 저장 키 'h-'.
   홈: 가이드 4단계 길(둘러보기 → 설정 따라 하기 → 상황 대응 → 내 배치) · 체크리스트 6항목 · 출처 안내.
   배우기·퀴즈·상황 훈련은 다른 과정과 같은 화면을 과정 값만 바꿔 쓴다. */
(function (root) {
  const MT = root.MT;
  const S = MT.setup;
  const h = (...a) => MT.h(...a);
  const B = '#h/';
  const C = MT.courses.h = { id: 'h', name: 'HTS 세팅', short: 'HTS', brand: 'HTS 세팅', base: B, key: 'h-', book: 'HTS 세팅', mental: false, simBase: B,
    get lessons() { return S.LESSONS; }, get bank() { return S.BANK; }, get drills() { return S.DRILLS; }, get drillNames() { return S.DRILL_NAMES; }, get scenes() { return [S.sitDrill]; },
    drillDesc: '하루 손실 한도, 고정 금액 단추로 사는 수량, 세금·수수료를 넣은 본전 매도가. 매번 숫자가 바뀝니다.' };

  const sceneRes = () => MT.store.get('h-scene', []);
  const best = (id) => { const m = sceneRes().filter((x) => x.id === id); return m.length ? Math.max(...m.map((x) => x.score)) : null; };
  const ck = (b) => (b ? '✓' : '○');

  // 가이드 길: [이름, 설명, 가이드 주소, 연습 주소, 연습 기록 id, 가이드 끝났나]
  function steps() {
    const tour = MT.store.get('h-tour', {});
    return [
      ['① 모니터 둘러보기', '배치도 2가지의 창을 하나씩 눌러 봅니다 — 무엇을 보여 주나 · 설정 · 보는 법 · 이럴 땐', B + 'train/tour/one', B + 'train/tour/one/practice', 'h-tour-one', !!tour.one],
      ['② 듀얼 모니터 둘러보기', '왼쪽 = 실행·주문·수급, 오른쪽 = 차트·발굴·시황', B + 'train/tour/two', B + 'train/tour/two/practice', 'h-tour-two', !!tour.two],
      ['③ 설정 따라 하기', '가상 설정 창: 고정 금액 단추 · 순간체결량 필터 · 프로그램 4열 · 관심종목 · 링크 · 해외선물 · 백업', B + 'train/config', B + 'train/config/practice', 'h-config', !!MT.store.get('h-config-guide', 0)],
      ['④ 상황 대응', '숫자가 뜬 모니터를 보고 어느 창을 보고 무엇을 할지 고릅니다 (12가지 상황)', B + 'train/scene/h-sit', B + 'train/scene/h-sit/practice', 'h-sit', best('h-sit') != null],
    ];
  }

  function home(view) {
    const st = MT.srs.load(C.key), due = MT.srs.dueCount(st, C.bank);
    const ss = steps(), nx = ss.find((s) => (best(s[4]) || 0) < 90);
    const chk = MT.store.get('h-check', {});
    MT.put(view,
      h('h1', null, ['🖥 HTS 세팅 — 화면을 눌러 가며 배우기']),
      h('p', { class: 'muted' }, ['창 하나하나가 무엇을 보여 주고, 어떻게 설정하고, 어떻게 읽고, 이럴 땐 어디를 보는지 — 가상 모니터를 직접 누르며 익힙니다. 가이드로 먼저, 연습으로 확인.']),
      nx ? h('a', { class: 'btn big', href: nx[5] ? nx[3] : nx[2] }, ['다음 할 것: ' + nx[0] + (nx[5] ? ' 연습 (90점 목표)' : ' 가이드') + ' →']) : h('a', { class: 'btn big', href: B + 'pick' }, ['모두 통과! 내 배치 고르기 →']),
      h('h2', null, ['가이드 4단계']),
      h('ol', { class: 'cc-path' }, ss.map((s) => {
        const b = best(s[4]);
        return h('li', { class: (b || 0) >= 90 ? 'done' : '' }, [
          h('b', null, [((b || 0) >= 90 ? '✓ ' : '') + s[0]]), h('span', { class: 'cc-ck' }, [s[1]]),
          h('span', { class: 'cc-ck' }, [ck(s[5]) + ' 가이드 · ' + ck((b || 0) >= 90) + ' 연습 90점' + (b != null ? ' (최고 ' + b + ')' : '')]),
          h('span', { class: 'cc-links' }, [h('a', { class: 'chip', href: s[2] }, ['가이드']), h('a', { class: 'chip', href: s[3] }, ['연습'])]),
        ]);
      })),
      h('a', { class: 'btn big ghost', href: B + 'pick' }, ['🧩 내 배치 고르기 — 4가지 유형 중 나에게 맞는 화면 →']),
      h('div', { class: 'card cc-today' }, [h('b', null, ['배우기 · 문제']), h('ol', null, [
        h('li', null, [h('a', { href: B + 'learn' }, ['레슨 8개 (1강~8강)'])]),
        h('li', null, [h('a', { href: B + 'quiz/path' }, ['남은 문제 10문제'])]),
        h('li', null, [due ? h('a', { href: B + 'quiz/review' }, ['복습 ' + due + '개']) : '복습 — 오늘은 없음 ✓']),
        h('li', null, [h('a', { href: B + 'quiz/drill' }, ['계산: 하루 손실 한도 · 고정 금액 수량 · 본전 매도가'])]),
        h('li', null, [h('a', { href: '#train/hts' }, ['호가주문창 조작 연습 (스캘핑 과정)'])]),
      ])]),
      h('h2', null, ['내 HTS 세팅 체크리스트']),
      h('ul', { class: 'hs-check' }, S.CHECK.map((c, i) => h('li', null, [h('button', { type: 'button', class: 'hs-chk' + (chk[i] ? ' on' : ''), 'aria-pressed': String(!!chk[i]), onclick: () => { chk[i] = !chk[i]; MT.store.set('h-check', chk); MT.routeAgain(); } }, [(chk[i] ? '☑ ' : '☐ ') + c[1]])]))),
      h('p', { class: 'muted small' }, ['체크는 저장됩니다. ' + S.CHECK.filter((_, i) => chk[i]).length + ' / ' + S.CHECK.length + ' 완료.']),
      h('details', { class: 'card' }, [h('summary', null, ['출처와 바로잡은 것']), h('ul', { class: 'small' }, [
        h('li', null, [S.SRC.ok + ' — 키움 영웅문4 화면 번호·기능']),
        h('li', null, [S.SRC.video + ' — LS증권 번호, 소리 기준 금액 같은 개인 설정값. 배우기 카드 아래의 🎬 단추로 영상을 볼 수 있습니다']),
        h('li', null, ['바로잡음: 등락률 순위 [0163]→[0181], 순간체결량 [1414]→[1413], 잠정치 시각 → 9:30(외국인)·10:00·11:30·13:20·14:30, 확정 15:35·18:00, VI = 거래 정지가 아니라 2분 단일가']),
        h('li', null, ['메뉴·번호는 HTS 판올림 때 바뀔 수 있으니 내 HTS의 화면 번호 검색으로 확인하세요.']),
      ])]),
      h('p', { class: 'muted small' }, ['세팅은 도구일 뿐 수익을 보장하지 않습니다. 세팅 뒤에는 1주 손절 연습 · 복기 · 하루 −5% 한도를 같이 지킵니다. 투자 권유가 아닙니다.']));
  }

  function trainList(view) {
    const g = h('div', { class: 'cards' });
    steps().forEach((s) => {
      const b = best(s[4]);
      MT.put(g, h('div', { class: 'card' }, [
        h('div', { class: 'c-top' }, [h('b', null, [s[0]]), h('span', { class: 'tag' }, [s[5] ? '가이드 ✓' : '가이드 먼저'])]),
        h('p', null, [s[1]]),
        h('div', { class: 'c-meta' }, [b == null ? '아직 연습 기록 없음' : '연습 최고 ' + b + '점']),
        h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: s[2] }, ['가이드 모드']), h('a', { class: 'btn ghost', href: s[3] }, ['연습'])]),
      ]));
    });
    MT.put(g, h('div', { class: 'card' }, [h('div', { class: 'c-top' }, [h('b', null, ['🧩 내 배치 고르기']), h('span', { class: 'tag' }, ['고르기'])]),
      h('p', null, ['매매 시간 · 모니터 수 · 습관을 고르면 4가지 유형 중 맞는 배치와 꼭 할 설정을 보여 줍니다.']), h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: B + 'pick' }, ['고르기'])])]));
    MT.put(view, h('h1', null, ['훈련 — HTS 세팅']), MT.quizCard ? MT.quizCard(C) : null, h('p', { class: 'muted' }, ['가이드는 볼 곳을 짚어 주며 이유를 말합니다. 연습은 혼자 누르고 점수를 받습니다.']), g);
  }

  // ---------- ④ 내 배치 고르기 ----------
  const PICK_Q = [
    ['time', '언제 매매하나요?', [['장중 내내 화면 앞', { fast: 2, trend: 1 }], ['출근 전 · 퇴근 뒤 · 짧게', { simple: 2, trend: 1 }], ['장중에 가끔 확인', { trend: 2, defend: 1 }]]],
    ['mon', '모니터는?', [['노트북 · 1대', { simple: 2 }], ['2대 이상', { fast: 1, defend: 1, trend: 1 }]]],
    ['style', '주로 보는 종목은?', [['빠르게 움직이는 테마주', { fast: 2, defend: 1 }], ['외국인·기관이 사는 종목', { simple: 2, trend: 1 }], ['시가총액 큰 대형주', { trend: 3 }]]],
    ['habit', '고치고 싶은 습관이 있나요?', [['따라 사기 · 몰빵', { defend: 3 }], ['손절이 늦음', { defend: 1, fast: 1 }], ['딱히 없음', {}]]],
  ];
  function pickView(view) {
    const ans = MT.store.get('h-pick', {});
    const score = { fast: 0, defend: 0, simple: 0, trend: 0 };
    PICK_Q.forEach((q) => { const a = q[2][ans[q[0]]]; if (a) Object.keys(a[1]).forEach((k) => { score[k] += a[1][k]; }); });
    const done = PICK_Q.every((q) => ans[q[0]] != null);
    const top = done ? S.TYPES.slice().sort((a, b) => score[b.id] - score[a.id])[0] : null;
    const one = ans.mon === 0;
    MT.put(view, h('h1', null, ['🧩 내 배치 고르기']),
      h('p', { class: 'muted' }, ['네 가지를 고르면 맞는 유형과 화면 배치를 보여 줍니다. 고른 값은 저장됩니다.']),
      h('div', { class: 'hs-pick' }, PICK_Q.map((q) => h('fieldset', { class: 'hs-pq' }, [h('legend', null, [q[1]]), h('div', { class: 'hs-seg' }, q[2].map((o, i) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(ans[q[0]] === i), class: ans[q[0]] === i ? 'on' : '', onclick: () => { ans[q[0]] = i; MT.store.set('h-pick', ans); MT.routeAgain(); } }, [o[0]])))]))),
      h('p', { class: 'hs-banner', role: 'note' }, ['⚠️ 한 계좌에는 한 방식만 — 여러 유형을 섞으면 무엇이 잘되는지 모릅니다.']),
      top ? h('section', { class: 'card hs-type' }, [
        h('h2', null, ['추천: ' + top.name]), h('p', null, [top.concept]), h('p', { class: 'muted small' }, ['이런 분: ' + top.fit]),
        S.monitor(one ? 'one' : top.layout, { hot: top.hot, compact: true }),
        h('p', { class: 'muted small' }, ['★ 표시 = 이 유형이 가장 자주 보는 창. ' + (one && top.layout === 'two' ? '모니터 1대라 5창 배치로 줄였습니다 — 나머지는 단축키로 바꿔 봅니다.' : '')]),
        h('div', { class: 'hs-cols' }, [
          h('div', null, [h('b', null, [one ? '정면 (주로 보는 창)' : '왼쪽 모니터 — 실행']), h('ul', null, top.main.map((x) => h('li', null, [x])))]),
          h('div', null, [h('b', null, [one ? '옆 · 단축키로' : '오른쪽 모니터 — 발굴·시황']), h('ul', null, top.sub.map((x) => h('li', null, [x])))]),
        ]),
        h('b', null, ['꼭 할 설정']), h('ul', null, top.keys.map((x) => h('li', null, [x]))),
        h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: B + 'train/tour/' + (one ? 'one' : top.layout) }, ['이 배치 둘러보기']), h('a', { class: 'btn ghost', href: B + 'learn/' + ({ fast: 'H5', defend: 'H6', simple: 'H7', trend: 'H8' })[top.id] }, ['이 유형 레슨'])]),
        h('details', null, [h('summary', null, ['네 유형 점수 보기']), h('ul', { class: 'small' }, S.TYPES.map((t) => h('li', null, [t.name + ' ' + score[t.id] + '점'])))]),
      ]) : h('p', { class: 'muted' }, ['아직 ' + PICK_Q.filter((q) => ans[q[0]] == null).length + '개를 더 고르면 추천이 나옵니다.']),
      h('p', { class: 'muted small' }, ['화면 배치 추천일 뿐, 어떤 매매가 맞는지에 대한 투자 권유가 아닙니다.']));
  }

  function stats(view) {
    const st = MT.srs.load(C.key);
    const rows = steps().map((s) => { const m = sceneRes().filter((x) => x.id === s[4]), last = m.slice(-10).map((x) => x.score);
      return { name: s[0], n: m.length, avg: last.length ? Math.round(last.reduce((a, b) => a + b, 0) / last.length) : null, best: best(s[4]) }; });
    MT.put(view, h('h1', null, ['기록 — HTS 세팅']),
      h('div', { class: 'kpis' }, [
        MT.kpi('레슨 완료', C.lessons.filter((l) => MT.store.get('h-lessons', {})[l.id]).length + ' / ' + C.lessons.length, '확인 문제까지 푼 레슨 수입니다.'),
        MT.kpi('익힌 문제', MT.srs.mastered(st, C.bank) + ' / ' + C.bank.length, '4칸 이상 올라간 문제입니다.'),
        MT.kpi('체크리스트', S.CHECK.filter((_, i) => MT.store.get('h-check', {})[i]).length + ' / ' + S.CHECK.length, '내 HTS에서 끝낸 세팅 항목입니다.'),
      ]),
      h('h2', null, ['훈련 (연습 최근 10회)']),
      MT.sceneTable([{ k: 'name', t: '훈련', nosort: true }, { k: 'n', t: '횟수', num: true }, { k: 'avg', t: '평균', num: true, fmt: (v) => v + '점' }, { k: 'best', t: '최고', num: true, fmt: (v) => v + '점' }], rows, { caption: '머리글을 누르면 정렬됩니다' }),
      h('button', { class: 'btn ghost small', type: 'button', onclick: (e) => {
        const b = e.currentTarget;
        if (!b.dataset.arm) { b.dataset.arm = '1'; b.textContent = '정말 지웁니까? 맞춰 둔 다른 기기에서도 지워지고 되돌릴 수 없습니다 — 한 번 더 누르면 지움'; setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.textContent = '이 과정 기록 지우기'; } }, 4000); return; }
        ['h-scene', 'h-srs', 'h-lessons', 'h-lessonAt', 'h-tour', 'h-config-guide', 'h-check', 'h-pick'].forEach((k) => MT.store.remove(k)); MT.routeAgain();
      } }, ['이 과정 기록 지우기']));
  }

  MT.setupRoute = function (view, parts) {
    const top = parts[0] || 'home';
    if (top === 'learn') { if (parts[1]) MT.lessonView(view, parts[1], C); else MT.lessonList(view, C); }
    else if (top === 'train' && parts[1] === 'scene') return MT.sceneView(view, parts[2], parts[3] === 'practice' ? 'practice' : 'guide', C);
    else if (top === 'train' && parts[1] === 'tour') return S.tourView(view, parts[2], parts[3] === 'practice' ? 'practice' : 'guide', C);
    else if (top === 'train' && parts[1] === 'config') return S.configView(view, parts[2] === 'practice' ? 'practice' : 'guide', C);
    else if (top === 'train') trainList(view);
    else if (top === 'quiz') MT.quizView(view, parts[1], parts[2], C);
    else if (top === 'stats') stats(view);
    else if (top === 'pick') pickView(view);
    else home(view);
    return null;
  };
})(typeof window !== 'undefined' ? window : globalThis);
