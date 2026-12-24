/* 리노 과정 — 다섯 번째 과정(탭). 주소 #l/..., 저장 키 'l-'. v33부터 '참고' 과정: 전체 커리큘럼(필수 순서)에는 없고 기록은 그대로 남는다. 리노 하루는 #l/train/day.
   배우기·퀴즈·장면 판별 화면은 다른 과정과 같은 것을 과정 값만 바꿔 쓰고, 움직이는 훈련은 스캘핑 훈련 화면을 #l/train/<id> 로 연다.
   시뮬레이터 상황은 MT.leeno.scenarios 에 따로 두어 스캘핑 훈련 목록·하루 실전·기록에 섞이지 않게 한다. 리노 하루는 js/leeno/day-l-*.js. */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);
  const B = '#l/';
  const L = MT.leeno = MT.leeno || {};
  L.scenarios = L.scenarios || [];
  L.scenes = L.scenes || [];
  const C = MT.courses.l = { id: 'l', name: '리노 실전 매매법', short: '리노', brand: '리노', ref: true, base: B, key: 'l-', book: '교육자료', mental: false, simBase: B,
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

  // 단원 통과 · 다음 할 것 · 훈련 카드 · 기록 화면은 단원형 과정 공통 (js/common/unit-course.js)
  const U = MT.unitCourse(C, UNITS, { last: [B + 'train/scene/l-matrix/practice', '모든 단원 통과! 장세 매트릭스 종합 1판'], group: 'l', extraKeys: ['l-day-run'] });
  C.unitState = U.unitState;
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

  // 참고 과정 안내: 왜 필수가 아닌지 · 지금 시장과 다른 두 곳 · 옮겨 간 내용
  const MOVED = [['#learn/L3', '호가 비율 · 큰 체결 함정'], ['#learn/L11f', '지수가 밀리는 날 버티는 종목'], ['#learn/L11h', '가는 갭 · 죽는 갭'], ['#learn/L11c', '재료 발표일']];
  function refCard() {
    return h('section', { class: 'card l-ref' }, [
      h('b', null, ['📎 참고 과정입니다 — 안 봐도 진도에 영향이 없습니다']),
      h('p', null, ['넥스트장(NXT)이 생기기 전의 방식입니다. 지금 시장과 다른 곳이 두 군데 있습니다.']),
      h('ul', { class: 'small' }, [
        h('li', null, [h('b', null, ['종가베팅 — ']), '"다음 날 9시 시가에 확인"이라고 배우지만, 지금은 저녁 8시까지와 아침 8시부터 값이 먼저 움직입니다.']),
        h('li', null, [h('b', null, ['호가 비율 — ']), '주문이 두 시장으로 나뉘어, 한쪽 호가창의 비율만으로는 틀릴 수 있습니다.'])]),
      h('p', { class: 'muted small' }, ['지금도 쓸 만한 내용은 스캘핑 레슨으로 옮겼습니다.']),
      h('div', { class: 'l-moved' }, MOVED.map((m) => h('a', { class: 'chip', href: m[0] }, ['📖 ' + m[1]]))),
    ]);
  }

  function home(view) {
    const st = MT.srs.load(C.key), due = MT.srs.dueCount(st, C.bank);
    const nx = U.nextStep(), path = U.path();
    MT.put(view,
      h('h1', null, ['🎯 리노 — 실전 화면 대응 (참고)']),
      refCard(),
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

  function trainList(view) {
    const K = U.cards();
    const ld = MT.leenoDay ? MT.leenoDay.load() : { days: [] }, lastD = ld.days[ld.days.length - 1];
    const dayCard = MT.leenoDay ? h('a', { class: 'card pg-entry', href: B + 'train/day' }, [h('b', null, ['📅 리노 하루 — 지수 → 종목 → 장중 판 → 종가·다음 날 → 복기']),
      h('div', { class: 'muted small' }, [lastD ? '지난 하루 ' + lastD.lv + '단계 ' + lastD.parts.sum + '점 · 모두 ' + ld.days.length + '회' : '배운 것을 하루 흐름으로 한 번에 풀어 봅니다 (가이드 · 힌트 · 실전).'])]) : null;
    MT.put(view, h('h1', null, ['훈련 — 리노 (참고)']), dayCard, MT.quizCard ? MT.quizCard(C) : null,
      h('h2', null, ['▶ 움직이는 화면 — 호가창·체결·시초가']),
      h('p', { class: 'muted' }, ['가상 호가창이 움직이는 중에 사고, 버티고, 나눠 팔고, 자릅니다. 가이드 모드로 볼 곳을 익힌 뒤 실전 연습으로 채점받습니다.']),
      L.scenarios.length ? K.sims : h('p', { class: 'muted' }, ['준비 중입니다.']),
      h('h2', null, ['멈춘 화면 판별 — 일봉·지수·장세']),
      h('p', { class: 'muted' }, ['차트 한 장마다 유형을 가릅니다. 짝으로 비교되는 화면(가는 갭·죽는 갭처럼)을 많이 볼수록 눈이 빨라집니다.']),
      L.scenes.length ? K.scenes : h('p', { class: 'muted' }, ['준비 중입니다.']),
      matrixCard(false));
  }

  MT.leenoRoute = function (view, parts) {
    const top = parts[0] || 'home';
    if (top === 'train' && parts[1] === 'day' && MT.leenoDayView) return MT.leenoDayView(view);
    if (top === 'learn') { if (parts[1]) MT.lessonView(view, parts[1], C); else MT.lessonList(view, C); }
    else if (top === 'train' && parts[1] === 'scene') return MT.sceneView(view, parts[2], parts[3] === 'practice' ? 'practice' : 'guide', C);
    else if (top === 'train') trainList(view);
    else if (top === 'quiz') MT.quizView(view, parts[1], parts[2], C);
    else if (top === 'stats') U.stats(view);
    else home(view);
    return null;
  };
})(typeof window !== 'undefined' ? window : globalThis);
