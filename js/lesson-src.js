/* 레슨 카드의 "원문 내용 · 영상" 상자 — 카드에 출처 이름만 적혀 무엇인지 알 수 없던 것을, 내용과 영상 링크로 바꿈 (v24.2).
   열쇠 = 레슨 id + '#' + 카드 제목. b = 바탕 정리본에서 카드에 없는 내용만 쉬운 말로 옮긴 것. v = [단추 이름, 유튜브 주소, 시작 초(설명란 챕터로 확인한 것만), 1이면 참고 영상].
   원문 = 자료가 인용한 영상, 참고 = 키움증권 공식 채널 등 같은 창을 설명하는 다른 영상. n = 원문을 못 찾았을 때 알림.
   영상 주소는 oEmbed로 채널·제목을 확인한 것만 넣는다. 화면 글에는 사람 이름을 쓰지 않는다. */
(function (root) {
  'use strict';
  const MT = root.MT = root.MT || {};
  const yt = (id) => 'https://www.youtube.com/watch?v=' + id;
  const EP57 = ['장세 전환 · 심법 솔루션 영상', yt('lM0NVeYNoZo')];
  const REBREAK = ['돌파매매 솔루션 영상', yt('mqLHMVTTnf8')];
  const MARKET = ['시황 보는 법 영상', yt('FSX5bZvshPM')];
  const HTS_K = ['키움 HTS 세팅 영상', yt('Vcx__KoSoIQ')];
  const HTS_LS = ['LS증권 HTS 설정 영상 (2025)', yt('AxHlqmT6GBE')];
  const LS_BOOK = ['LS 빠른호가창 5556 영상', yt('zDdDyoyE9xA')];

  // 참고 영상 (키움증권 공식 채널: 채널K · 키움영웅전)
  const ref = (name, id, t) => [name, yt(id), t || 0, 1];
  const K_ALL = ref('키움 공식: HTS 세팅 한 번에', 'F_urGvb5_RU');
  const K_ORDER = ref('키움 공식: 호가주문 [8282]', 'RO25xgNFJiE', 369);
  const K_PROG = ref('키움 공식: 프로그램 [0778]', 'lb41DCW0pSo', 265);
  const NO_SRC = '이 유형의 원문 세팅 영상은 주소를 찾지 못해, 같은 방식을 다룬 참고 영상을 넣었습니다.';

  MT.LESSON_SRC = {
    'L3#프로그램 수급 주도주 매매 순서': { ch: '3장', b: '<ul><li><b>프로그램의 두 얼굴:</b> 가격을 끌어올린 뒤 고점·상한가 부근에서 차익 물량을 던지는 일도 많습니다. 과열 구간에서는 따라 사기보다 챙기는 쪽에 집중합니다</li><li><b>재진입이 되는 때:</b> 익절한 뒤 프로그램 매수가 다시 강해지면 새 근거가 생긴 것이라 괜찮습니다</li><li><b>재진입이 안 되는 때:</b> 손절한 직후 같은 종목을 다시 사는 것은 복수 매매라 금지입니다</li><li><b>물량 나누기:</b> 단타 물량과 종베·스윙 물량은 비중을 나눠 따로 관리합니다</li></ul>', v: [REBREAK, MARKET, ['발매도 뒤 시가 베팅 영상', yt('DjqAw-rwf4c')]] },
    'L3#VI 상황별 대응 4가지': { ch: '3장', b: '<ul><li><b>늘 띄워 둘 것:</b> 호가주문창에 상승 VI 가격과 하락 VI 가격. 미리 알아야 뚫고 갈지, 바로 아래에서 막힐지 계산할 수 있습니다</li><li><b>쫓지 않을 VI:</b> 가볍고 재료 없는 종목이 아침에 이미 +25% 넘게 오른 뒤 나오는 늦은 VI — 물량을 떠넘기는 자리입니다</li><li><b>해제 순간은 양날의 검:</b> 거래가 폭발하지만 차익 물량도 같이 나옵니다. 나눠 팔 준비를 하고 기다립니다</li></ul>', v: [REBREAK] },
    'L4#오전 대장주·2등주 판별 5가지': { ch: '4장', b: '<ul><li><b>대장이 바뀌는 때:</b> 09:00~10:00에는 흔합니다. 기존 대장이 상승 VI를 못 뚫고 거래대금이 주는 사이, 같은 테마 다른 종목이 프로그램 순매수와 함께 등락률을 앞지르면 대장이 바뀐 것으로 봅니다</li><li><b>기존 대장을 들고 있다면</b> 바로 작게 손절합니다</li><li><b>패스하는 때:</b> 기존 대장이 꺾이는데 새로 치고 나가는 종목도 없으면 그날 그 테마는 쉽니다</li></ul>', v: [['주도주 찾기 영상', yt('6YkrSwzQHXI')], ['테마 분류 영상', yt('VzhM0b_vohM')], ['종목 선정 영상', yt('jvnBSn8QDTY')]] },
    'L11#NXT 종베 · 종베 뒤 상한가 불타기': { ch: '13장', b: '<ul><li><b>왜 쿠션이 먼저인가:</b> 상한가에 들어가자마자 쫓으면 상한가가 풀릴 때 손절이 잦습니다. 먼저 벌어 둔 수익이 있으면 흔들림을 견딜 수 있습니다. 쿠션 없이 상한가에서 크게 처음 사는 것과는 다릅니다</li><li><b>장전 큰 뉴스로 쏠린 종목:</b> 프로그램이 사고팔기를 반복해도 순매수 방향에 맞춰 나눠 따라가고, 순매도로 굳으면 나옵니다</li><li><b>밤을 넘기지 않는 날:</b> 장 후반 국내 지수와 미국 선물이 같이 급락 · 큰 실적·금리 발표 전날 · 동시호가에 프로그램 대량 매도</li></ul>', v: [EP57] },
    'L11f#시가 베팅 = 아침 5~10분 승부': { v: [['시가 베팅으로 바꾸는 때 (#49)', yt('44GJHt9Znj0')]] },
    'L11f#시가 베팅 4가지 유형': { v: [['시가 베팅 4가지 영상 (#13)', yt('9wst84fSXuY')]] },
    'L11h#확인형 — 사는 순서': { v: [['발매도 이후 시가 베팅 실전 (#06)', yt('DjqAw-rwf4c')]] },
    'L11i#직장인이라면': { v: [['직장인 종가 베팅 방법 영상', yt('8hxOFuYBbc0')]] },
    'L12#장전 A·B·C 시나리오 + 원칙 3': { ch: '15장', b: '<ul><li><b>시황을 보는 까닭:</b> 미래를 맞히려는 것이 아니라 "대형주를 살까, 개별 테마를 살까, 쉴까"를 고르는 거름망입니다</li><li><b>대표 대형주가 풍향계:</b> 좋은 실적에도 대표주가 꺾이면 지수 전체가 같이 빠지는 일이 많습니다. 이때는 지수주를 멈추고 방어로 갑니다</li><li><b>박스권:</b> 위쪽에서 외국인이 연속으로 팔면 지수주를 피하고, 아래쪽에서만 비중을 늘립니다</li></ul>', v: [MARKET, ['풀매수의 근거 영상', yt('LjRrzik3rTA')], ['시황매매 영상', yt('JEUId3Da0Ag')]] },
    'L13#포지션 분리 · 미수 악순환': { v: [EP57] },
    'L14#시나리오 매매 = "이렇게 움직이면 이렇게 한다"': { v: [['시나리오 매매 강의 영상', yt('Jt80vayyFr8')]] },
    'L14#장세 전환 · 내 그릇 지키기': { ch: '17장', b: '<ul><li><b>꺾이는 신호 B (지수 급락):</b> 장 초반부터 지수가 크게 밀리면 지수를 따라 움직이는 종목은 전부 패스. 지수와 반대로 오르는 헷지 테마만 보고, 없으면 일찍 끝내고 현금을 지킵니다</li><li><b>꺾이는 신호 C (박스 상단 + 악재):</b> 지수 위가 막히고 악재가 겹치면 지수 관련주를 쉬고, 독자 호재가 있는 개별 테마만 평소 비중의 절반 이하로 짧게</li><li><b>왜 환경을 보나:</b> 손절선을 지킬 수 없는 곳에서 들어가는 것은 그 자체가 원칙 위반입니다</li><li><b>슬럼프 뒤 순서:</b> 쉬면서 마음을 비우고 → 비중을 1/3~1/5로 줄여 → 이미 아는 손절·비중·시간대 원칙을 다시 지킵니다</li></ul>', v: [EP57] },
    // HTS 세팅
    'L5#꼭 쓰는 화면 번호 (키움)': { v: [HTS_K, HTS_LS] },
    'L5#호가창 설정 7가지': { v: [HTS_K, LS_BOOK, K_ORDER] },
    'H1#HTS는 "창을 고르는 일"이다': { v: [HTS_K, HTS_LS, K_ALL] },
    'H1#증권사는 달라도 창은 같다': { v: [HTS_K, HTS_LS] },
    'H2#어느 방식이든 쓰는 6창': { v: [HTS_K, HTS_LS, K_ALL] },
    'H2#① 주문·호가 ② 차트': { v: [LS_BOOK, K_ORDER, ref('키움 공식: 종합차트 [0600]', 'O3GesmhVMi0')] },
    'H2#③ 관심종목 ④ 거래대금·등락': { v: [ref('키움 공식: 관심종목 사용법', 'XG2DaMF5HMQ'), ref('키움 공식: 당일 시장 종목 파악', 'F_urGvb5_RU', 725)] },
    'H2#⑤ 프로그램 ⑥ 지수·수급': { v: [K_PROG, ref('키움 공식: 수급 창 정리', 'bPP29FOQvlQ')] },
    'H3#비율(%) 단추를 지운다': { v: [HTS_K, HTS_LS] },
    'H3#처음엔 더블클릭': { v: [K_ORDER] },
    'H4#NXT — 정규장 밖의 시장': { v: [['NXT 활용법 영상', yt('2Si7Xg5JiIY')], ['NXT 종목 선정 영상', yt('szzqLq5gbl0')], ref('키움 공식: NXT 화면 안내', 'EUVVbQp6J9Q')] },
    'H4#해외선물은 따로 띄워 늘 보이게': { v: [['전쟁 리스크 때 HTS 설정 영상 (2026)', yt('cSREizTzSfc')]] },
    'H5#초단타형은 귀로도 본다': { v: [HTS_LS, HTS_K, LS_BOOK] },
    'H5#순간체결량 창': { v: [HTS_K, ref('키움 공식: 순간체결량 [1413]', 'uXtOSmRJ6AE')] },
    'H5#소리 · 노란 강조 · 알림': { v: [HTS_LS, HTS_K] },
    'H6#방어형은 "덜 누르게" 세팅한다': { n: NO_SRC, v: [ref('방어형 트레이더 인터뷰: 투자 전략 변화', '2K3rhTlNn74', 589), K_ALL] },
    'H7#창은 5개면 된다': { n: NO_SRC, v: [ref('수급형 트레이더의 오후 매매 관점', '1BB8H05mUTU'), ref('키움 공식: 수급 파악하기', 'F_urGvb5_RU', 1171)] },
    'H7#잠정치 시간표': { v: [ref('키움 공식: 장중 잠정치 창', 'bPP29FOQvlQ', 194)] },
    'H7#프로그램 창 4열 · 소액으로 나눠': { v: [K_PROG] },
    'H8#거르는 순서': { n: NO_SRC, v: [ref('추세형 트레이더의 매매방법', 'upWQIP5Bq_c'), ref('대형주 추세추종 인터뷰', '6EoKi5vb8pM')] },
    // 퇴근 후 과정 (v29)
    'W2#나란히 놓고 보기': { v: [['지금 방식 — 직장인 저녁 종가 베팅 영상 (2026)', yt('jVv-dMqGTt4')], ['예전 방식 — 직장인 스윙 인터뷰 영상 (2024)', yt('Ia4m0MW6MAs')]] },
    'W3#적을 일정은 네 종류': { v: [['주간 일정 보는 법 영상 (2024)', yt('xcQ6LI9H4Os')], ['전시회·실적 일정 영상 (2023)', yt('he_ywr_ISqY')]] },
    'W7#[과거 사례] 2026년 3월, 다섯 종목': { v: [['급락장 저녁 종가 베팅 영상 (2026)', yt('jVv-dMqGTt4')]] },
    'W8#거는 순서 여섯 단계': { v: [['자동주문 거는 법 영상 (2024)', yt('CY71hbBfFGU')]] },
    'W9#아직 열지 않는 다섯 가지': { v: [['슬럼프에서 빠져나온 이야기 영상 (2025)', yt('oHnH2uzANRM')]] },
  };
  // 카드에 붙인다 (이 파일은 모든 레슨 자료 뒤에 읽힘)
  const all = (MT.lessons || []).concat((MT.setup && MT.setup.LESSONS) || [], (MT.night && MT.night.lessons) || []);
  all.forEach((L) => L.cards.forEach((c) => { const s = MT.LESSON_SRC[L.id + '#' + c.t]; if (s) c.src = s; }));

  MT.lessonSrc = function (c) {
    const s = c.src;
    if (!s) return null;
    const h = MT.h;
    const mmss = (t) => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
    const links = (s.v || []).map((x) => h('a', { class: 'btn ghost', href: x[1] + (x[2] ? '&t=' + x[2] + 's' : ''), target: '_blank', rel: 'noopener' }, ['▶ ' + (x[3] ? '참고 · ' : '') + x[0] + (x[2] ? ' (' + mmss(x[2]) + '부터)' : '')]));
    const row = links.length ? h('div', { class: 'l-src-v' }, links) : null;
    const allRef = (s.v || []).every((x) => x[3]);
    if (!s.b) return h('div', { class: 'l-src' }, [h('div', { class: 'l-src-t' }, [allRef ? '🎬 참고 영상' : '🎬 원문 영상']), s.n ? h('p', { class: 'muted small' }, [s.n]) : null, row]);
    const body = h('div', { class: 'lc-body', html: s.b });
    if (MT.termize) MT.termize(body);
    return h('details', { class: 'l-src' }, [h('summary', null, ['📖 원문 내용 더 보기']),
      h('p', { class: 'muted small' }, ['이 과정의 바탕이 된 매매법 정리본 ' + s.ch + '에서, 카드에 다 못 적은 내용입니다.']), body, row]);
  };
})(typeof window !== 'undefined' ? window : globalThis);
