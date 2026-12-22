/* 장세(시황)별 추천 기법 — 책 7장 시황표 · 12장 낙주 · 14장 스윙·시가 베팅 · 15장 의사결정 트리 · 17장 하락장 생존 3원칙을 정리.
   2026-12-10: 사용자가 준 '장세별 7대 매매법 분류'를 책과 대조해 반영. 책에 없는 내용은 note('책과 다른 점')로 따로 밝힌다.
   판정·점수에는 쓰지 않는다. 홈·훈련 목록·훈련 시작 화면이 같이 쓴다. */
(function (root) {
  const MT = root.MT;
  // [0 장세 이름, 1 알아보는 신호, 2 추천 훈련 id 목록, 3 비중, 4 한 줄 요령, 5 최적 기법 목록, 6 주의(하지 말 것), 7 근거, 8 책과 다른 점]
  MT.marketGuide = [
    ['강세 · 테마 확산장',
      '주도 테마 안에서 3종목 이상 동반 +10%, 테마 합산 거래대금 1,000억 원 이상, 1등주 상한가 직행',
      ['pair', 'pair-vi', 'breakout', 'rebreak', 'sangtta', 'tempt'], '짝꿍 적극 (100%)',
      '무거운 대형주를 쫓기보다 짝꿍 회전율을 높입니다. 09:03~10:30이 주력 시간.',
      ['① 짝꿍 (주력): 1등주 상한가(+30%)·강한 VI 안착 순간 2등주의 키 맞추기',
        '② 돌파·상따 (병행): 일봉 신고가를 뚫는 1등주 돌파, 오전 10시 이전 큰 재료를 받은 1등주의 첫 상한가 상따'],
      '소외주 역추세 매수, 3·4등 잡주(거래대금 300억 미만)는 금지.',
      '책 7장 시황표 · 11장 상따 기준 · 15장 트리', ''],
    ['대형주 · 지수 쏠림 강세장',
      '코스피는 강하게 오르는데 중소형 테마주는 소외. 반도체·조선·방산·전력기기 등 시총 상위에만 외국인·기관 수급이 몰림',
      ['jongga', 'breakout'], '짝꿍 크게 줄임',
      '대장주만 가고 후발주(2·3등주)가 안 따라오는 날이 많습니다. 수급이 몰린 대형 주도주를 종가·스윙으로.',
      ['① 종가 베팅 · 단기 스윙 (2~5일): 외인·기관·프로그램 순매수가 이어지는 대형 주도주의 일봉 눌림목 또는 신고가 근접 종가',
        '② 대형주 돌파: 수급이 몰린 대장주의 라운드 피겨(만 원·10만 원 단위) 돌파'],
      '중소형 2·3등주 짝꿍 (후발주가 따로 노는 디커플링이 잦음).',
      '책 13장 종가 베팅 4대 기준 ④ · 14장 단기 스윙 · 7장 라운드 피겨 돌파',
      '정리본에는 이 장세가 따로 나뉘어 있지 않습니다. "대형주장에서 짝꿍을 줄인다"는 강의(#55) 내용으로, 정리본에서는 확인하지 못했습니다.'],
    ['보합 · 순환매장',
      '주도 테마 1~2개에 집중, 1·2등주 합산 거래대금 500~1,000억 원. 테마가 하루 이틀씩 돌아가며 오름',
      ['pair', 'jongga'], '짝꿍 표준 (50~70%)',
      '1·2등주만 압축. 1~3분 안에 짧게 청산. 오후에는 고가권 마감 종목으로 종가 베팅.',
      ['① 짝꿍 (1·2등주만, 짧게)', '② 종가 베팅 (고가권 마감 종목)'],
      '3·4등주는 얇아서 금지.',
      '책 7장 시황표', ''],
    ['롤러코스터 · 거시 이벤트장',
      '중동·유가 충격, 미국 빅테크 실적, FOMC·관세 발언 등으로 밤사이 미국·국내 지수가 크게 오르내리고 갭이 큼',
      ['breakout', 'jongga:미선물급락'], '오버나잇 0%',
      '밤사이 재료가 다 반영된 아침에 방향을 보고 치고 빠집니다.',
      ['① 시가 베팅 모드: 08:00~08:50 NXT 프리마켓 거래대금 상위 선행주 / 09:00~09:03은 지켜보고, 발매도(전일 종베 차익 매물)가 멈춘 뒤 당일 시가를 강하게 다시 뚫을 때. 갭 +2~+7%가 가장 좋고 +10% 이상은 거름. 시가 이탈이면 -1~-2% 칼손절, 10분 안에 안 가면 정리',
        '② 장중 돌파 스캘핑: 짧게 먹고 나옴',
        '변동성이 극심하면 잡주 대신 삼성전자·SK하이닉스의 프로그램 수급 변곡'],
      '종가 베팅·상따(밤새 들고 가기)는 자제·포기 — 밤사이 갭하락 위험.',
      '책 14장 시가 베팅 모드 · 15장 트리 · 17장 하락장 원칙 ② · 강의 #13·#47·#49·실전 #06·#07',
      '시간: 08:00~08:50은 NXT에서 후보를 보고, 09:03 뒤 시가 재돌파에서 삽니다. 보유는 5~10분, 길어도 09:30까지입니다 (레슨 시가 베팅 정석 ①~④).'],
    ['급락 · 투매 패닉장',
      '지수 발작·공포로 개장 초 시장 전체와 초주도주가 짧은 시간에 수직 폭락. 지수 -1.5~-2% 이상',
      ['nakju'], '낙주 15~20% · 짝꿍 0~20%',
      '바닥 신호가 안 보이면 현금 100% 관망이 최고의 수익입니다.',
      ['① 낙주 (평소 비중의 15~20%): 흘러내리는 잡주가 아닌 대형주·초주도주가 5분 안에 고가 대비 -15~-20% 수직 투매할 때만. 코스피200 선물·삼성전자·SK하이닉스 투매 멈춤 + 대량 프로그램 매수 + 하락 VI 해제 뒤 붉은 체결로 고개 들 때 한 박자 늦게',
        '② 관망 (현금 100%)'],
      '짝꿍 (상풀림·디커플링 함정이 잦음), 일반 돌파. 흘러내리는 잡주·개별 악재 급락주 낙주 금지.',
      '책 7장 시황표 · 12장 5대 절대 기준 · 17장 하락장 생존 3원칙 · 강의 실전 #03·#56',
      '투매 기준: 정리본은 5분 안에 고가 대비 -15~-20%, 강의(실전 #03)는 -20% 이상. 더 엄격한 -20%를 쓰면 안전합니다.'],
    ['거래대금 고갈 · 지루한 박스권장',
      '시장 거래대금이 마르고 주도 테마가 없음. 대장주조차 300억 원 미만, 돌파해도 윗꼬리 달고 흘러내림',
      [], '0~20% · 쉬기',
      '억지로 찾지 않습니다. 오전 09:00~10:00만 짧게 보고, 10:00~14:30은 HTS를 끄고 쉽니다. 훈련 앱으로 연습하는 날.',
      ['① 장중 매매 금지 · 휴식 (10:00~14:30)', '② 현금 100% 관망, 매매 일지·복기', '③ 독자 수급주 소액 종베 (14:30~15:20): 지수와 무관하게 외인·기관 수급 + 단독 재료가 살아 있는 종목만, 소액으로'],
      '장중 뇌동 돌파·추격 매매.',
      '책 6장 타임라인 · 15장 트리 · 17장 하락장 원칙 ①② · 강의 #19·#46',
      '정리본은 고갈장이면 오버나잇 포기 · 현금 관망이고, 그보다 나중 강의(#19·#46)는 10:00~14:30 휴식과 독자 수급주 소액 종베를 더했습니다. 둘 다 적었습니다 — 자신이 없으면 정리본 기준(현금)이 안전합니다.'],
  ];
  // 08:30 한 줄 판별 (치트키)
  MT.marketVolSplit = [
    ['코스닥 ≥ 코스피 (코스닥 10~12조+)', '테마주·단타 판 깔림 (개인 회전율 극대화, 상한가·VI 속출)', '짝꿍·돌파·상따 적극 공략 (테마 확산장)'],
    ['코스피 압도 (코스피 17~22조+ · 코스닥 5~7조)', '대형주 쏠림장 (합산은 커도 중소형 테마는 소외·메마름)', '중소형 2·3등주 배제, 대형주 수급·라운드피겨만 공략'],
    ['양 시장 모두 축소 (합산 10~12조 · 코스닥 4~5조)', '거래대금 고갈장 (돌파 시 윗꼬리·슬리피지 폭탄)', '장중 매매 휴식 또는 단독 수급주 초소액만'],
  ];
  MT.marketCheat = [
    ['테마 3개+ 동반 급등', '짝꿍 (100%) + 돌파·상따'],
    ['대형주·지수만 가는 강세', '종가 베팅 + 단기 스윙, 짝꿍 줄임'],
    ['미 증시·이벤트로 출렁', '시가 베팅 모드 (갭 +2~+7% · 09:03 뒤 시가 재돌파 · 10분 규칙), 오버나잇 금지'],
    ['개장 초 -20% 수직 투매', '낙주 (비중 15~20%, 삼전·하닉 바닥 확인)'],
    ['거래대금 마른 노잼장', '장중 매매 금지 + 현금 관망 (또는 독자 수급주 소액 종베)'],
  ];
  MT.marketTime = [
    ['장전', '시황 5단계(매크로·지수 위치·풍향계 대형주·섹터 순환·NXT) → A 강세 / B 급락 / C 박스권 상단 시나리오를 미리 짜 둠'],
    ['08:30', '밤사이 충격이 큰가? → 크면 낙주·시가 베팅 / 아니면 정상 장세 기법'],
    ['09:05', '삼성전자·SK하이닉스 점검: 이동평균선 정배열(짧은 선이 위)/역배열 · 창구(외국계) · 프로그램. 메이저가 팔고 있으면 보통 장 끝까지 판다 → 그날 거래 비중을 낮춤 (사용자 기준 · 정리본에는 없음)'],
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
  // 2026-12-11: 펼침(details) 대신 단추 → 새 창(가운데 창, 휴대폰은 꽉 찬 창). 장세마다 탭 하나라 길게 내리지 않고 본다.
  MT.marketShort = ['강세·테마', '대형주 쏠림', '보합·순환', '롤러코스터', '급락·투매', '거래대금 고갈'];
  let lastTab = 0;
  function guidePane(h, i) {
    if (i === 0) {
      return [
        h('div', { class: 'mg-cheat' }, [
          h('b', null, ['⚡ 08:30 한 줄 판별']),
          h('ol', { class: 'mg-time' }, MT.marketCheat.map((c) => h('li', null, [h('span', { class: 'mg-c1' }, [c[0]]), '→ ' + c[1]]))),
        ]),
        h('div', { class: 'mg-cheat' }, [
          h('b', null, ['📊 코스피 · 코스닥 거래대금 분리 판별']), h('small', { class: 'muted' }, [' 흔히 보는 기준이며 정해진 값은 없습니다. 날마다 시장 크기를 같이 봅니다.']),
          h('ol', { class: 'mg-time' }, MT.marketVolSplit.map((v) => h('li', null, [h('span', { class: 'mg-c1' }, [v[0]]), v[1] + ' → ' + v[2]]))),
          h('div', { class: 'mg-links', style: 'margin-top:6px' }, [h('a', { class: 'mg-link', href: '#learn/L12' }, ['📖 L12 장세·거래대금 배우기']), h('a', { class: 'mg-link', href: '#train/day' }, ['▶ 하루 실전 장세 훈련'])]),
        ]),
        h('ol', { class: 'mg-time' }, MT.marketTime.map((t) => h('li', null, [h('span', { class: 'pk-t' }, [t[0]]), t[1]]))),
        h('p', { class: 'muted small' }, [MT.always]),
      ];
    }
    if (i > MT.marketGuide.length && MT.common) return MT.common.timePane();
    const m = MT.marketGuide[i - 1];
    const name = (x) => { const [id, v] = x.split(':'); const s = MT.scenarioById ? MT.scenarioById(id) : null; return h('a', { class: 'mg-link', href: '#train/' + id + '/guide' + (v ? '/' + encodeURIComponent(v) : '') }, [(s ? s.title : id) + (v ? ' · ' + v : '') + ' →']); };
    return [h('div', { class: 'mg-row' }, [
      h('div', { class: 'mg-h' }, [h('b', null, [m[0]]), h('span', { class: 'mg-w' }, ['비중 ' + m[3]])]),
      h('p', { class: 'mg-sig' }, [h('span', { class: 'g-lab' }, ['신호']), m[1]]),
      m[5] && m[5].length ? h('ul', { class: 'mg-best' }, m[5].map((x) => h('li', null, [x]))) : null,
      m[6] ? h('p', { class: 'mg-avoid' }, [h('b', null, ['✗ 주의 ']), m[6]]) : null,
      h('p', { class: 'mg-tip' }, [m[4]]),
      m[2].length ? h('div', { class: 'mg-links' }, m[2].map(name)) : h('div', { class: 'mg-links muted' }, ['추천 훈련 없음 — 쉬는 것도 기법']),
      m[8] ? h('p', { class: 'mg-note' }, [h('b', null, ['⚠ 정리본과 다른 점 ']), m[8]]) : null,
      m[7] ? h('p', { class: 'mg-src' }, ['근거 (누르면 배우기로): '].concat(srcLinks(m[7]))) : null,
    ])];
  }
  // '책 7장 시황표'의 장 번호를 그 내용을 배우는 레슨 링크로 (정리본 책은 앱에 없으므로)
  const CH = { 7: 'L7', 8: 'L7', 9: 'L7', 10: 'L8', 11: 'L9', 12: 'L10', 13: 'L11', 14: 'L11', 15: 'L12', 16: 'L13', 17: 'L14', 18: 'L15', 19: 'L15' };
  function srcLinks(t) {
    return t.split(' · ').map((x) => {
      const m = /^(?:책 )?(\d+)장 (.+)$/.exec(x);
      return m ? MT.h('a', { class: 'mg-link', href: '#learn/' + (m[2] === '시황표' ? 'L12' : CH[m[1]] || 'L' + m[1]) }, [(m[2] === '트리' ? '의사결정 트리' : m[2]) + ' →']) : MT.h('span', null, [x + ' ']);
    });
  }
  MT.openMarketGuide = function (tab) {
    const h = MT.h;
    const old = document.querySelector('.mgm');
    if (old) old.remove();
    if (tab != null) lastTab = tab;
    const body = h('div', { class: 'mgm-body' });
    const tabs = h('div', { class: 'mgm-tabs', role: 'tablist' });
    const labels = ['⚡ 한눈에'].concat(MT.marketShort, MT.common ? ['🕘 세 자료 시간표'] : []);
    const show = (i) => {
      lastTab = i;
      [...tabs.children].forEach((b, k) => { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); b.classList.toggle('on', k === i); });
      body.replaceChildren(...guidePane(h, i).filter(Boolean));
      body.scrollTop = 0;
    };
    labels.forEach((t, i) => tabs.append(h('button', { type: 'button', role: 'tab', class: 'mgm-tab', onclick: () => show(i) }, [t])));
    const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); window.removeEventListener('hashchange', close); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    const closeBtn = h('button', { type: 'button', class: 'mgm-x', 'aria-label': '닫기', onclick: close }, ['✕ 닫기']);
    const box = h('div', { class: 'mgm-box', role: 'dialog', 'aria-modal': 'true', 'aria-label': '오늘 장세에 맞는 기법 고르기' }, [
      h('div', { class: 'mgm-head' }, [h('b', null, ['오늘 장세에 맞는 기법']), closeBtn]),
      tabs, body,
    ]);
    const wrap = h('div', { class: 'mgm', onclick: (e) => { if (e.target === wrap) close(); } }, [box]);
    document.body.append(wrap);
    document.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', close);
    // 탭마다 창 크기가 달라지지 않게: 가장 긴 탭의 높이로 몸통 높이를 고정 (화면보다 크면 화면에 맞추고 안에서 스크롤)
    const fit = () => {
      if (!wrap.isConnected) { window.removeEventListener('resize', fit); return; }
      body.style.height = '';
      let mx = 0;
      labels.forEach((t, i) => { body.replaceChildren(...guidePane(h, i).filter(Boolean)); mx = Math.max(mx, body.scrollHeight); });
      const room = box.parentElement.clientHeight - (box.offsetHeight - body.offsetHeight) - 24;
      body.style.height = Math.max(160, Math.min(mx, room)) + 'px';
      show(lastTab);
    };
    fit();
    window.addEventListener('resize', fit);
    closeBtn.focus();
  };
  // 화면 조각: 누르면 새 창으로 연다 (open 인자는 예전 호환용, 쓰지 않음)
  MT.marketCard = function (h) {
    return h('button', { type: 'button', class: 'card mg mg-open', onclick: () => MT.openMarketGuide() }, [
      h('span', { class: 'mg-ot' }, [h('b', null, ['오늘 장세에 맞는 기법 고르기'])]),
      h('span', { class: 'mg-go' }, ['열기 ›']),
    ]);
  };
})(typeof window !== 'undefined' ? window : globalThis);
