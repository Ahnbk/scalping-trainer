/* 장세(시황)별 추천 기법 — 책 15장 의사결정 트리 · 7장 장세별 비중을 정리.
   판정·점수에는 쓰지 않는다. 홈·훈련 목록·훈련 시작 화면이 같이 쓴다. */
(function (root) {
  const MT = root.MT;
  // [장세 이름, 알아보는 신호, 추천 기법(훈련 id 목록), 비중, 한 줄 요령]
  MT.marketGuide = [
    ['강세장 · 테마 동반 급등', '같은 테마 3종목 이상 +10%, 테마 합산 거래대금 1,000억 원 이상, 1등주 상한가 직행', ['pair', 'sangtta', 'breakout'], '적극 (계획 비중 100%)', '09:03~10:30에 짝꿍을 주력으로. 큰 재료 초입이면 상따, 속보 + 신고가 벽 소진이면 돌파.'],
    ['순환매 장세', '테마가 하루 이틀씩 돌아가며 오르고, 한 테마가 오래 못 감', ['pair', 'jongga'], '표준 (50~70%)', '1·2등주만. 3·4등주는 얇아서 금지. 오후에는 고가권 마감 종목으로 종가 베팅.'],
    ['급락 · 발작 장세', '밤사이 미국 급락, 개장 지수 -2% 이상, 대형 주도주 5분 -20% 투매', ['nakju'], '낙주 15~20%, 짝꿍 0~20%', '형님주(삼성전자·선물)가 멈추는 순간만 노림. 바닥 신호 없으면 관망이 정답.'],
    ['롤러코스터 · 이벤트 전날', '지수가 위아래로 크게 흔들림, 오늘 밤 FOMC 같은 큰 발표', ['jongga:미선물급락'], '오버나잇 0%', '종가 베팅(밤새 들고 가기)은 포기. 장중 짧게만, 흔히 "시가 베팅 모드"로 아침에만 매매.'],
    ['고갈 장세', '대장주조차 거래대금 300억 원 미만, 상한가 종목이 거의 없음', [], '0~20% · 쉬기', '억지로 찾지 않음. 매매 일지·복기, 훈련 앱으로 연습하는 날.'],
  ];
  MT.marketTime = [
    ['08:30', '밤사이 충격이 큰가? → 크면 낙주·시가 베팅 / 아니면 정상 장세 기법'],
    ['09:03~10:30', '짝꿍 · 상따 · 돌파 (오전 주력 시간)'],
    ['11:30~13:00', '매매 금지 (거래대금 바닥, 얇은 호가에 물림)'],
    ['14:30~15:20', '종가 베팅 (미국 선물 안정 + 수급 + 신고가 근처일 때만)'],
  ];
  MT.always = '보유 중에는 장세와 관계없이 3-Strike(시가·프로그램·체결)로 팝니다. 허수 판별도 모든 기법의 바탕입니다.';
  // 훈련 시작 화면용: 이 기법이 맞는 장세
  MT.marketFit = function (scenId) {
    const fits = MT.marketGuide.filter((m) => m[2].some((x) => x.split(':')[0] === scenId));
    if (fits.length) return fits.map((m) => m[0] + ' (' + m[3] + ')').join(' · ');
    if (scenId === 'strike' || scenId === 'judge') return '모든 장세 — 산 뒤 팔 때, 호가를 읽을 때 늘 씀';
    return '';
  };
  // 화면 조각 (h = MT.h)
  MT.marketCard = function (h, open) {
    const name = (x) => { const [id, v] = x.split(':'); const s = MT.scenarioById ? MT.scenarioById(id) : null; return h('a', { class: 'mg-link', href: '#train/' + id + '/guide' + (v ? '/' + encodeURIComponent(v) : '') }, [(s ? s.title : id) + (v ? ' · ' + v : '') + ' →']); };
    return h('details', { class: 'card mg', open: !!open }, [
      h('summary', null, [h('b', null, ['오늘 장세에 맞는 기법 고르기']), h('small', null, [' 책 15장 의사결정 트리'])]),
      h('ol', { class: 'mg-time' }, MT.marketTime.map((t) => h('li', null, [h('span', { class: 'pk-t' }, [t[0]]), t[1]]))),
      h('div', { class: 'mg-list' }, MT.marketGuide.map((m) => h('div', { class: 'mg-row' }, [
        h('div', { class: 'mg-h' }, [h('b', null, [m[0]]), h('span', { class: 'mg-w' }, ['비중 ' + m[3]])]),
        h('p', { class: 'mg-sig' }, [h('span', { class: 'g-lab' }, ['신호']), m[1]]),
        h('p', { class: 'mg-tip' }, [m[4]]),
        m[2].length ? h('div', { class: 'mg-links' }, m[2].map(name)) : h('div', { class: 'mg-links muted' }, ['추천 훈련 없음 — 쉬는 것도 기법']),
      ]))),
      h('p', { class: 'muted small' }, [MT.always]),
    ]);
  };
})(typeof window !== 'undefined' ? window : globalThis);
