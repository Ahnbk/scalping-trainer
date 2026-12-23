/* 퇴근 후 과정 — 여섯 번째 과정(탭, v29). 주소 #w/..., 저장 키 'w-'. 커리큘럼 11단계에 들어간다.
   저녁 종가 베팅(지금 방식)이 중심이고, 겹치는 내용은 원래 레슨(L11a~L11i · T4~T14 · C15~C19)으로 링크한다.
   움직이는 훈련은 스캘핑 훈련 화면을 #w/train/<id> 로 연다. 화면 부품은 js/common/unit-course.js. */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);
  const B = '#w/', N = MT.night;
  const C = MT.courses.w = { id: 'w', name: '퇴근 후 — 저녁 종가 베팅', short: '퇴근 후', brand: '퇴근 후', base: B, key: 'w-', book: '정리본', mental: false, simBase: B,
    get lessons() { return N.lessons; }, get bank() { return N.quizBank; }, get drills() { return N.drills; }, get drillNames() { return N.drillNames; },
    get scenes() { return N.scenes; }, get scenarios() { return N.scenarios; },
    drillDesc: '살 금액, 저녁 주문 한도, 갭하락 손절 손실. 매번 숫자가 바뀝니다.' };
  // 단원: [이름, 레슨 id들, 장면 판별 id들, 움직이는 훈련 id들]
  const UNITS = C.UNITS = [
    ['1부 큰 그림 — 거르기와 방식', ['W1', 'W2', 'W3'], [], []],
    ['2부 저녁 7시~8시', ['W4', 'W5'], ['w-eve'], ['w-night']],
    ['3부 다음 날 아침과 급락장', ['W6', 'W7'], ['w-am'], ['w-morning']],
    ['4부 자동주문과 계좌 지키기', ['W8', 'W9'], ['w-plan'], []],
  ];
  const U = MT.unitCourse(C, UNITS, { last: [B + 'train/w-night/practice', '모든 단원 통과! 저녁 종가 베팅 실전 1판'], group: 'w' });
  C.unitState = U.unitState;

  // 저녁부터 다음 날까지 한 장 (매일 펴 볼 표)
  const DAY = [
    ['19:00', '나스닥 선물', '−1% 넘게 빠지면 오늘은 끝'],
    ['19:10', '확정 수급 · 다섯 조건', '하나라도 빠지면 다음 종목'],
    ['19:20', '일정판 · 아침 8시 거래 여부', '일정이 겹치면 계획 금액, 없으면 절반. 8시에 안 되는 종목은 더 작게'],
    ['19:30~19:50', '지정가로 나눠 매수', '미체결부터 취소. 라운드피겨 위, 신고가 바로 아래'],
    ['20:00', '내일 팔 가격 · 자를 가격 적기', '산 값 +2~5% / 끝선 −1.5%'],
    ['다음 날 08:00', '장 시작 전 값', '−1.5%를 넘기면 먼저 정리 (8시에 거래되는 종목만)'],
    ['09:00~09:03', '갭이면 절반, 산 값 이탈 + 프로그램 매도면 바로 전부', '프로그램이 사도 −1.5%면 전부. 더 사지 않음'],
    ['10:30~11:00', '남은 것 모두 정리', '저녁에 쓸 돈 만들기'],
  ];
  const dayCard = (open) => h('details', { class: 'card', open: open || null }, [h('summary', null, ['저녁부터 다음 날까지 한 장']),
    h('ol', { class: 'w-day1' }, DAY.map((x) => h('li', null, [h('time', null, [x[0]]), h('div', null, [h('b', null, [x[1]]), h('span', null, [x[2]])])])))]);

  function home(view) {
    const due = MT.srs.dueCount(MT.srs.load(C.key), C.bank), nx = U.nextStep(), rs = MT.lessonResume(C);
    MT.put(view,
      h('h1', null, ['🌙 퇴근 후 — 저녁 종가 베팅']),
      h('p', { class: 'muted' }, ['낮에 화면을 볼 수 없는 사람의 방식입니다. 저녁 7시에 하루의 결과를 다 보고 정하고, 8시 전에 나눠 사고, 다음 날 오전에 끝냅니다. 2026년 지금 방식이 기준이고, 예전 방식(미리 사 두는 스윙·자동주문)은 보조로만 다룹니다.']),
      h('a', { class: 'btn big', href: nx[0] }, ['다음 할 것: ' + nx[1] + ' →']),
      rs && rs.reading ? h('a', { class: 'btn big ghost', href: rs.href }, [rs.text]) : null,
      dayCard(true),
      h('div', { class: 'card cc-today' }, [h('b', null, ['오늘의 15분']), h('ol', null, [
        h('li', null, [due ? h('a', { href: B + 'quiz/review' }, ['복습 ' + due + '문제']) : '복습 — 오늘은 없음 ✓']),
        h('li', null, [h('a', { href: B + 'train/w-night/practice' }, ['저녁 종가 베팅 실전 1판'])]),
        h('li', null, [h('a', { href: B + 'train/w-morning/practice' }, ['다음 날 아침 정리 1판'])]),
        h('li', null, [h('a', { href: B + 'train/scene/w-eve/practice' }, ['일정판과 후보 보고 정하기 1세트'])]),
      ])]),
      h('h2', null, ['4단원 길']), U.path(),
      h('p', { class: 'muted small' }, ['내용은 사용자가 정리한 두 문서를 바탕으로 했습니다. 훈련의 숫자·종목은 학습용 가상 자료입니다. 투자 권유가 아닙니다.']));
  }
  function trainList(view) {
    const K = U.cards();
    MT.put(view, h('h1', null, ['훈련 — 퇴근 후']), MT.quizCard ? MT.quizCard(C) : null,
      h('h2', null, ['▶ 움직이는 화면 — 저녁과 다음 날 아침']),
      h('p', { class: 'muted' }, ['시계가 저녁 7시부터 다음 날 오전까지 흐릅니다. 사지 않는 것이 정답인 저녁도 섞여 나옵니다.']), K.sims,
      h('h2', null, ['멈춘 화면 판별 — 일정판 · 아침 · 계좌']),
      h('p', { class: 'muted' }, ['표와 일정판을 보고 오늘 할 일을 고릅니다. 숫자는 매번 바뀝니다.']), K.scenes, dayCard(false));
  }

  MT.nightRoute = function (view, parts) {
    const top = parts[0] || 'home';
    if (top === 'learn') { if (parts[1]) MT.lessonView(view, parts[1], C); else MT.lessonList(view, C); }
    else if (top === 'train' && parts[1] === 'scene') return MT.sceneView(view, parts[2], parts[3] === 'practice' ? 'practice' : 'guide', C);
    else if (top === 'train') trainList(view);
    else if (top === 'quiz') MT.quizView(view, parts[1], parts[2], C);
    else if (top === 'stats') U.stats(view);
    else home(view);
    return null;
  };
})(typeof window !== 'undefined' ? window : globalThis);
