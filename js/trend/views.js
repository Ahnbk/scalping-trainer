/* 대형주 추세추종 과정 — 화면: 홈 · 훈련 목록 · 기록 · 트레이더 뷰 작성지, 그리고 #t/... 주소 처리.
   배우기·퀴즈·장면 훈련 화면은 스캘핑과 같은 것을 과정 값(MT.courses.t)만 바꿔 쓴다. */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);
  const C = MT.courses.t;
  const T = MT.trend;
  const B = C.base;
  const sceneRes = () => MT.store.get('t-scene', []);
  const avg = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);

  // ---------- 6가지 국면 빠른 표 (홈 · 훈련에서 펼쳐 봄) ----------
  const PHASES = [
    ['대세 강세장', '코스피 60·120 정배열 + 20일선 위 + 외국인 선물·현물 매수', '신고가 대장 2~3종목 반복 파동 + JH ZONE. 원금 100%'],
    ['강세장 끝자락 · 계좌 고점', '연속 수익 뒤 첫 큰 손실', '복구 시도 금지. 비중 1/2~1/4 또는 1~2주 휴식'],
    ['단기 조정 · 깊은 눌림', '지수 20일선 이탈, 조정 -10~-11%로 커짐', '웬만하면 쉼. 메인 대장 -10~11% 투매만, 비중 50% 이하'],
    ['장기 하락장', '코스피 60·120 이탈 · 역배열', '약 70% 인출, 30% 이하 관망 또는 휴식'],
    ['거시 불확실성 · 제도 변화', '관세·공매도 재개·거래소 혼선·연휴 직전', '1~2주~1개월 현금 관망'],
    ['조정 직후 섹터 교체기', '깊은 조정 뒤 지수가 바닥을 다지고 돌아섬', '새 초대형 주도주에 10일~2주 스윙 선제 투입'],
  ];
  function stageCard() { // 부록 F.1 — 언제 무엇을 보고 판단하나
    return h('details', { class: 'card t-phase' }, [
      h('summary', null, ['하루 판단 시간표 — 언제 무엇을 보나 (부록 F.1)']),
      MT.sceneTable([{ k: 'p', t: '시간대', nosort: true }, { k: 's', t: '보는 것', nosort: true }, { k: 'd', t: '하는 일', nosort: true }], T.STAGES.map((x) => ({ p: x[0] + ' ' + x[1], s: x[2], d: x[3] })), { cls: 'board t-stage' }),
      h('p', { class: 'muted small' }, ['80%는 전날 밤에 정하고, 장중에는 20%만 확인합니다.']),
    ]);
  }
  // 원칙 준수율 (부록 F.3): 트레이더 뷰의 O/X 칸
  function oxRate() { const v = Object.values(MT.store.get('t-view', {})).map((x) => x.ox).filter(Boolean); const o = v.filter((x) => x === 'O').length; return { n: v.length, pct: v.length ? Math.round(o / v.length * 100) : null }; }
  function phaseCard() {
    return h('details', { class: 'card t-phase' }, [
      h('summary', null, ['6가지 시장 국면별 대응표 (8장)']),
      MT.sceneTable([{ k: 'p', t: '국면', nosort: true }, { k: 's', t: '판별 신호', nosort: true }, { k: 'd', t: '대응 · 비중', nosort: true }], PHASES.map((x) => ({ p: x[0], s: x[1], d: x[2] })), { cls: 'board' }),
    ]);
  }

  // ---------- 홈 ----------
  function home(view) {
    const ls = MT.store.get('t-lessons', {});
    const done = C.lessons.filter((l) => ls[l.id]).length;
    const st = MT.srs.load(C.key);
    const due = MT.srs.dueCount(st, C.bank);
    const sr = sceneRes().filter((x) => x.score != null).slice(-20);
    const next = MT.lessonResume(C);
    const ox = oxRate();
    const todayView = (MT.store.get('t-view', {})[MT.dayKey()]) ? '오늘 씀 ✓' : '오늘 아직';
    MT.put(view,
      h('h1', null, ['대형주 추세추종 — 오늘의 학습']),
      h('div', { class: 'kpis' }, [
        MT.kpi('연속 학습', MT.streak() + '일', '하루에 한 번이라도 레슨·훈련을 하면 1일로 셉니다 (두 과정 합산).'),
        MT.kpi('레슨 진도', done + ' / ' + C.lessons.length, '레슨 끝의 확인 문제까지 풀면 완료로 표시됩니다.'),
        MT.kpi('오늘 복습', due + '문제', '예전에 푼 문제 중 오늘 다시 볼 차례인 문제 수입니다. 틀린 문제는 다음 날, 맞힌 문제는 1·3·7·14·30일 뒤에 다시 나옵니다.'),
        MT.kpi('장면 훈련 평균', sr.length ? avg(sr.map((x) => x.score)) + '점' : '—', '최근 20번 실전 연습의 평균입니다. 맞힌 비율에서 문제당 25초를 넘긴 만큼 뺍니다.'),
        MT.kpi('트레이더 뷰', todayView, '장 마감 후 15분, 내일 볼 종목과 시나리오를 적습니다.'),
        MT.kpi('원칙 준수율', ox.pct == null ? '—' : ox.pct + '% (' + ox.n + '회)', '트레이더 뷰의 장 마감 O/X 칸으로 셉니다. 수익과 상관없이 원칙대로 했으면 O, 어겼으면 X. 100회 누적 95% 이상이 목표입니다 (부록 F.3).'),
      ]),
      next ? h('a', { class: 'btn big', href: next.href }, [next.text])
        : h('a', { class: 'btn big', href: B + 'train' }, ['모든 레슨 완료! 장면 훈련 실전 연습 →']),
      h('a', { class: 'btn big ghost', href: '#c/road' }, ['🧭 기본기 로드맵 (세 과정 문제를 시황부터 결정 순서로) →']),
      due ? h('a', { class: 'btn big ghost', href: B + 'quiz/review' }, ['복습 문제 ' + due + '개 풀기 →']) : null,
      h('a', { class: 'btn big ghost', href: B + 'view' }, ['오늘 트레이더 뷰 쓰기 →']),
      stageCard(),
      phaseCard(),
      h('h2', null, ['이렇게 공부합니다']),
      h('ol', { class: 'steps' }, [
        h('li', null, [h('b', null, ['배우기']), ' — 마스터북 1~9장과 부록을 레슨 ' + C.lessons.length + '개로. 끝에 확인 문제 1개.']),
        h('li', null, [h('b', null, ['장면 훈련']), ' — 이 매매법이 실제로 보는 화면(코스피 일봉·순위표·15분봉·3분봉·계좌 곡선)으로 판단합니다. 호가창 순발력 훈련이 아닙니다.']),
        h('li', null, [h('b', null, ['문제 훈련']), ' (훈련 › 문제) — 숫자 기준(35위·100위·3조·-2%·15:10·30%·-10%)과 손실 역산 비중 계산을 매일 몇 문제씩.']),
        h('li', null, [h('b', null, ['트레이더 뷰']), ' — 매일 밤 15분. 책의 1~3개월 차 과제는 "같은 대장주를 뽑는 눈"입니다.']),
      ]),
      h('p', { class: 'muted' }, ['이 과정의 차트·종목·숫자는 학습용으로 만든 가상 자료입니다(레슨 속 사례는 책 내용). 투자 권유가 아닙니다. 책도 레버리지는 100회 이상 기록으로 손절 준수를 증명한 뒤, 시드 10%로만 연습하라고 합니다.']),
    );
  }

  // ---------- 훈련 목록 ----------
  function trainList(view) {
    const sr = sceneRes();
    MT.put(view, h('h1', null, ['장면 판단 훈련 — 대형주 추세추종']), MT.quizCard ? MT.quizCard(C) : null,
      h('p', { class: 'muted' }, [h('a', { href: '#c/train/scene/x-common/practice' }, ['세 자료 공통 원칙 점검은 🧭 공통 과정 훈련에 있습니다 →'])]),
      h('p', { class: 'muted' }, ['이 매매법은 호가창보다 코스피 일봉·순위표·분봉·계좌 곡선을 보고 정합니다. 멈춘 화면 한 장마다 하나를 고릅니다. 처음엔 가이드(볼 곳에 번호와 손 모양), 다음엔 실전 연습(점수).']),
      MT.replay && MT.replay.entry ? MT.replay.entry('대형주 추세추종') : null);
    const order = ['t-day', 't-cases', 't-regime', 't-leader', 't-daily', 't-zone', 't-exit', 't-follow', 't-brake', 't-check'];
    const g = h('div', { class: 'cards' });
    order.map((id) => C.scenes.find((d) => d.id === id)).filter(Boolean).forEach((d, i) => {
      const mine = sr.filter((x) => x.id === d.id);
      const best = mine.length ? Math.max(...mine.map((x) => x.score)) : null;
      MT.put(g, h('div', { class: 'card' }, [
        h('div', { class: 'c-top' }, [h('b', null, [(i + 1) + '. ' + d.title]), h('span', { class: 'tag' }, [d.ref])]),
        h('p', null, [d.intro]),
        h('p', { class: 'c-sees' }, [h('b', null, ['보는 화면 ']), d.sees]),
        h('div', { class: 'c-meta' }, [mine.length ? '실전 ' + mine.length + '회 · 최고 ' + best + '점 · 최근 ' + mine[mine.length - 1].score + '점' : '아직 안 해 봤습니다']),
        h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: B + 'train/scene/' + d.id }, ['가이드 모드']), h('a', { class: 'btn ghost', href: B + 'train/scene/' + d.id + '/practice' }, ['실전 연습'])]),
      ]));
    });
    MT.put(view, g, h('h2', null, ['매일 쓰는 도구']), h('div', { class: 'cards' }, [
      h('div', { class: 'card' }, [h('div', { class: 'c-top' }, [h('b', null, ['트레이더 뷰 작성지']), h('span', { class: 'tag' }, ['부록 A'])]),
        h('p', null, ['코스피 위치·허용 비중, 메인 키워드, 양매수 섹터, 교집합 대장주, 내일 시나리오(구역·손절·역산 비중·청산)를 날짜별로 적어 둡니다. 이 기기에만 저장됩니다.']),
        h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: B + 'view' }, ['오늘 쓰기'])])]),
    ]), stageCard(), phaseCard());
  }

  // ---------- 트레이더 뷰 작성지 (부록 A) ----------
  const VIEW_F = [
    ['case', '08:50 장 전 3분 — 오늘 시장은 10케이스 중 몇 번에 가장 가까운가 (부록 F.3)', '예: 1 정석 골든타임 / 7 계좌 고점 뒤 첫 손실'],
    ['idx', '코스피 추세 · 오늘 허용 최대 비중', '예: 60·120 정배열, 20일선 위 → 100%'],
    ['limit', '오늘의 한도 — 장세 · 최대 손실(5% 안) · 매매 횟수', '예: 경계장 · −30만 원 · 2번'],
    ['kw', '신문 · 해외 리포트 메인 키워드 (최대 3개)', '예: 데이터센터 전력, 조선 수주, HBM'],
    ['tp', '해외 리포트 목표주가 추세', '상향 지속 / 정체 / 하향 전환'],
    ['flow', '[0763] 양매수 섹터 · 단체 상승 섹터', ''],
    ['lead', '거래대금 35위 × 상승률 100위 × 시총 3~5조+ 교집합 대장주', ''],
    ['plan', '내일 시나리오 (2~3종목): 일봉 위치 · 진입 구역 · 손절선과 손절폭 · 최대 손실 → 역산 비중 · 청산 계획(15:10에 팔 종목인지, 넘길 종목인지)', ''],
    ['why', '비판적 지인 설득 — 한 줄 논리', ''],
    ['cmp', '검증된 다른 트레이더 시황과 비교 · 오차', ''],
    ['ox', '장 마감 후 5분 채점 — 오늘 내 행동이 가이드대로였나 (수익과 무관)', 'select'],
  ];
  function viewPage(view, day) {
    const all = MT.store.get('t-view', {});
    const d = day && /^\d{4}-\d\d-\d\d$/.test(day) ? day : MT.dayKey();
    const cur = all[d] || {};
    const status = h('p', { class: 'muted small', 'aria-live': 'polite' }, [cur._t ? '마지막 저장 ' + new Date(cur._t).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) : '아직 저장 안 함']);
    let timer = null;
    const save = () => {
      const o = { _t: Date.now() };
      form.querySelectorAll('textarea, select').forEach((t) => { if (t.value.trim()) o[t.name] = t.value; });
      const now = MT.store.get('t-view', {});
      if (Object.keys(o).length > 1) now[d] = o; else delete now[d];
      const keys = Object.keys(now).sort(); while (keys.length > 60) delete now[keys.shift()]; // 최근 60일만 보관
      MT.store.set('t-view', now);
      status.textContent = '저장됨 ' + new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    };
    const form = h('form', { class: 't-form', onsubmit: (e) => { e.preventDefault(); save(); } }, VIEW_F.map((f) => h('label', { class: 't-field' }, [
      h('span', null, [f[1]]), f[2] === 'select'
        ? h('select', { name: f[0], onchange: save }, [['', '아직 안 함'], ['O', 'O — 원칙대로 (손절이어도 O)'], ['X', 'X — 원칙을 어김 (수익이어도 X)']].map((x) => h('option', { value: x[0] }, [x[1]])))
        : h('textarea', { name: f[0], rows: f[0] === 'plan' ? 5 : 2, placeholder: f[2], oninput: () => { clearTimeout(timer); status.textContent = '입력 중…'; timer = setTimeout(save, 600); } }),
    ])).concat([h('div', { class: 'c-btns' }, [h('button', { class: 'btn', type: 'submit' }, ['저장']), h('a', { class: 'btn ghost', href: B + 'quiz/drill/size' }, ['손실 역산 비중 계산 연습'])])]));
    form.querySelectorAll('textarea, select').forEach((t) => { t.value = cur[t.name] || ''; });
    const days = Object.keys(all).sort().reverse();
    MT.put(view, h('div', { class: 'crumb' }, [h('a', { href: B + 'home' }, ['← 홈'])]),
      h('h1', null, ['트레이더 뷰 · ' + d]),
      h('p', { class: 'muted' }, ['장 마감 후 15~20분. 쓰는 대로 자동 저장됩니다(최근 60일). 다음 날 장 시작 전 1분 동안 다시 읽고, 장중에는 여기에 적힌 시나리오대로만 실행합니다.']),
      status, form,
      days.length ? h('h2', null, ['지난 기록']) : null,
      days.length ? h('div', { class: 'chips' }, days.map((k) => h('a', { class: 'chip' + (k === d ? ' on' : ''), href: B + 'view/' + k }, [k]))) : null);
    return () => { if (timer) { clearTimeout(timer); save(); } };
  }

  // ---------- 기록 ----------
  function stats(view) {
    const sr = sceneRes();
    const st = MT.srs.load(C.key);
    const ls = MT.store.get('t-lessons', {});
    MT.put(view, h('h1', null, ['기록 — 대형주 추세추종']));
    const rows = C.scenes.map((d) => {
      const m = sr.filter((x) => x.id === d.id), last = m.slice(-10).map((x) => x.score);
      return { name: d.title, n: m.length, avg: avg(last), best: m.length ? Math.max(...m.map((x) => x.score)) : null, trend: last.map((x) => (x >= 80 ? '●' : x >= 50 ? '◐' : '○')).join('') || '—' };
    });
    MT.put(view, h('h2', null, ['장면 훈련 (실전 연습 최근 10회)']), MT.sceneTable([
      { k: 'name', t: '훈련', nosort: true }, { k: 'n', t: '횟수', num: true }, { k: 'avg', t: '평균', num: true, fmt: (v) => v + '점' }, { k: 'best', t: '최고', num: true, fmt: (v) => v + '점' }, { k: 'trend', t: '최근 (●80+ ◐50+ ○)', nosort: true },
    ], rows, { caption: '머리글을 누르면 정렬' }));
    const miss = {};
    C.bank.forEach((q) => { const s = st[q.id]; if (s && s.miss) miss[q.tag] = (miss[q.tag] || 0) + s.miss; });
    const weak = Object.keys(miss).sort((a, b) => miss[b] - miss[a]).slice(0, 3);
    MT.put(view, h('h2', null, ['레슨 · 퀴즈']),
      h('div', { class: 'kpis' }, [
        MT.kpi('레슨 완료', C.lessons.filter((l) => ls[l.id]).length + ' / ' + C.lessons.length, '확인 문제까지 푼 레슨 수입니다.'),
        MT.kpi('익힌 문제', MT.srs.mastered(st, C.bank) + ' / ' + C.bank.length, '4칸 이상 올라간 문제(여러 번 연속으로 맞힌 문제)입니다.'),
        MT.kpi('안 푼 문제', MT.srs.newCount(st, C.bank) + '개', '아직 한 번도 나오지 않은 고정 문제 수입니다.'),
        MT.kpi('오늘 복습', MT.srs.dueCount(st, C.bank) + '개', '오늘 다시 볼 차례인 문제입니다.'),
        MT.kpi('원칙 준수율', oxRate().pct == null ? '—' : oxRate().pct + '% (' + oxRate().n + '회)', '트레이더 뷰 O/X 칸 기준 (최근 60일 보관분). 목표 95% 이상.'),
      ]),
      weak.length ? h('p', null, ['자주 틀리는 레슨: ', ...weak.map((t) => { const L = C.lessons.find((l) => l.id === t); return h('a', { class: 'chip', href: B + 'learn/' + t }, [L ? L.chapter + ' ' + L.title : t]); })]) : null,
      h('button', { class: 'btn ghost small', type: 'button', onclick: (e) => {
        const b = e.currentTarget;
        if (!b.dataset.arm) { b.dataset.arm = '1'; b.textContent = '정말 지웁니까? 맞춰 둔 다른 기기에서도 지워지고 되돌릴 수 없습니다 — 한 번 더 누르면 지움'; setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.textContent = '이 과정 기록 지우기 (트레이더 뷰는 남김)'; } }, 4000); return; }
        ['t-scene', 't-srs', 't-lessons', 't-lessonAt'].forEach((k) => MT.store.remove(k)); MT.routeAgain();
      } }, ['이 과정 기록 지우기 (트레이더 뷰는 남김)']));
  }

  // ---------- 주소: #t/<top>/... ----------
  MT.trendRoute = function (view, parts) {
    const top = parts[0] || 'home';
    if (top === 'learn') { if (parts[1]) MT.lessonView(view, parts[1], C); else MT.lessonList(view, C); }
    else if (top === 'train' && parts[1] === 'scene') return MT.sceneView(view, parts[2], parts[3] === 'practice' ? 'practice' : 'guide', C);
    else if (top === 'train') trainList(view);
    else if (top === 'quiz') MT.quizView(view, parts[1], parts[2], C);
    else if (top === 'stats') stats(view);
    else if (top === 'view') return viewPage(view, parts[1]);
    else home(view);
    return null;
  };
})(typeof window !== 'undefined' ? window : globalThis);
