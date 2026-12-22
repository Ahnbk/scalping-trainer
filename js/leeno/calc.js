/* 리노 과정 — 계산·판단 문제(무한). drill(rng) → { q, opts, a, why, kind }
   숫자는 매번 바뀌고, 정답은 같은 식으로 계산해 보기와 어긋나지 않게 한다. 기준값은 교육자료(1-3·4-2·5-2·8-2). */
(function (root) {
  const MT = root.MT;
  const L = MT.leeno = MT.leeno || {};
  const won = (x) => MT.wonText(x);
  const mix = MT.mixOpts;
  const fmt = (x) => MT.fmt(x);

  // 장세 → 비중 (8-2 매트릭스 + 1-3 120선 단계 확대)
  const WEIGHT = [
    ['코스피가 이평선을 뚫고 안착, 주도 섹터 거래대금 증가', '80~100%', '강세장(이평선 돌파·안착)은 80~100%. 그래도 지나친 고점 추격은 금지합니다.'],
    ['지수가 박스권 안에서 위아래로 오감, 뚜렷한 방향 없음', '50~70%', '횡보·박스권은 50~70%. 전고점·윗꼬리 매물대에서 기계적으로 나눠 팝니다.'],
    ['지수가 저항선에 막혀 있고 시장이 불안정함', '40~50%', '"덜 버는 건 괜찮다, 자산을 지키는 게 먼저" — 평소의 40~50%만 운용합니다.'],
    ['대형 악재로 하루 변동이 극심함, 미국 선물도 급락', '15~20% (1/5~1/6)', '극단적 변동성·악재 장세는 평소 물량의 1/5~1/6. 오전장은 관망합니다.'],
    ['역사적 급락 음봉(지수 기준봉) 뒤 3거래일째 반등해 기준봉 아래까지 올라옴', '40~50%', '기준봉 위로 종가 1~2주 안착 전까지는 하락장입니다. 확인하러 올라온 반등에 비중을 싣지 않습니다.'],
    ['박스권 하락 끝에 분봉 120선이 눕고 바닥을 확인함', '주식 70% · 현금 30%', '120선 바닥 전환 단계: 현금 50%·주식 50% → 바닥 확인 시 현금 30%·주식 70% → 가속 구간에서 100%.'],
  ];
  const WOPTS = ['80~100%', '50~70%', '40~50%', '15~20% (1/5~1/6)', '주식 70% · 현금 30%', '100% + 신용'];

  L.drills = {
    weight(r) {
      const k = r.int(0, WEIGHT.length - 1);
      const w = WOPTS.filter((x) => x !== WEIGHT[k][1]);
      for (let i = w.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [w[i], w[j]] = [w[j], w[i]]; } // 오답 3개를 고르게 섞어 뽑음
      const c = mix(r, WEIGHT[k][1], w);
      return { kind: '장세별 비중', q: '시장 상황: ' + WEIGHT[k][0] + '. 단기 계좌 비중은?', opts: c.opts, a: c.a, why: WEIGHT[k][2] };
    },
    // 호가 총잔량 비율 → 유형 (4-2): 매도 2~6 : 매수 1 상승형 표본, 매도 1 : 매수 2~4 함정형, 그 사이 균형
    ratio(r) {
      const kind = r.pick(['up', 'up', 'trap', 'trap', 'even']);
      const bid = r.int(30, 160) * 1000;
      const m = kind === 'up' ? r.pick([2, 2.5, 3, 4, 5, 6]) : kind === 'trap' ? 1 / r.pick([2, 2.5, 3, 4]) : r.pick([0.9, 1, 1.1]);
      const ask = Math.round(bid * m / 1000) * 1000;
      const ratio = ask >= bid ? (Math.round(ask / bid * 10) / 10) + ' : 1' : '1 : ' + (Math.round(bid / ask * 10) / 10); // 매도 : 매수 순서 (호가창 왼쪽 매도 · 오른쪽 매수)
      const ANS = { up: '매도 우위 상승형 — 매매 대상 후보 (체결 발동을 확인한 뒤 진입)', trap: '매수 우위 함정형 — 진입 금지·관망', even: '균형 — 어느 쪽으로 바뀌는지 지켜봄' };
      const wrong = ['매수 잔량이 많으니 바닥 — 바로 매수', '매도 잔량이 많으니 못 뚫음 — 무조건 관망'];
      const c = mix(r, ANS[kind], Object.keys(ANS).filter((x) => x !== kind).map((x) => ANS[x]).concat(wrong));
      const why = kind === 'up' ? '매도 : 매수 = ' + ratio + '로 매도 잔량이 두껍습니다(매도 2~6 : 매수 1). 위 매도벽으로 추격을 막고 아래에서 물량을 모으는 상승형 표본입니다. 다만 비율은 1차 필터일 뿐, 덩어리 소화·체결 속도 급증(발동)을 보고 들어갑니다.'
        : kind === 'trap' ? '매도 : 매수 = ' + ratio + '로 매수 잔량이 두껍습니다(매도 1 : 매수 2~4). "여기가 저점"이라는 호객 받침에 물량을 던지는 함정형이 많아 들어가지 않습니다.'
          : '매도 : 매수 = ' + ratio + ' 균형입니다. 매수 우위 → 1:1 → 매도 우위(매도 2 : 매수 1 이상)로 완전히 뒤바뀌는 변곡점이 진짜 진입 검토 시점입니다.';
      return { kind: '호가 비율 판정', q: '총매도 잔량 ' + fmt(ask) + '주, 총매수 잔량 ' + fmt(bid) + '주. 이 호가창의 유형은?', opts: c.opts, a: c.a, why };
    },
    // 종가베팅 분할 (5-2·5-3): 목표의 30~50%만 종가에, 나머지는 다음 날 리듬을 보고
    jongga(r) {
      const goal = r.pick([1000, 2000, 3000, 5000, 6000]) * 1e4;
      const p = r.pick([30, 40, 50]);
      const now = goal * p / 100, rest = goal - now;
      const ask = r.pick(['now', 'up', 'down']);
      if (ask === 'now') {
        const c = mix(r, won(now), [won(goal), won(rest), won(goal * 0.1), won(goal * 0.8)]);
        return { kind: '종베 분할 비중', q: '목표 물량 ' + won(goal) + ', 종가에 ' + p + '%만 담기로 했습니다. 오늘 종가에 살 금액은?', opts: c.opts, a: c.a,
          why: won(goal) + ' × ' + p + '% = ' + won(now) + '. 종가베팅은 목표의 30~50%만, 나머지 ' + won(rest) + '은 다음 날 시초가 거래량을 보고 결정합니다.' };
      }
      const A = { up: '남겨 둔 ' + won(rest) + '으로 추가 매수(불타기) 후 고점 부근 분할 익절', down: '추가 매수 없이 전일 ' + won(now) + ' 물량만 즉시 손절' };
      const W = ['남겨 둔 ' + won(rest) + '으로 물타기', '아무것도 하지 않고 종가까지 들고 감', '전일 물량을 두 배로 늘림'];
      const c = mix(r, A[ask], [A[ask === 'up' ? 'down' : 'up']].concat(W));
      return { kind: '종베 다음 날', q: '어제 종가에 목표 ' + won(goal) + ' 중 ' + won(now) + '(' + p + '%)을 샀습니다. 오늘 아침 ' + (ask === 'up' ? '시가를 돌파하며 거래량이 폭발합니다.' : '시가 부근에서 깔짝대다 거래량 없이 흘러내립니다.') + ' 대응은?', opts: c.opts, a: c.a,
        why: ask === 'up' ? '리듬 일치: 시나리오대로 갔으니 남긴 비중으로 불타기하고 고점에서 나눠 팝니다.' : '리듬 불일치: 추가 매수는 금지, 전일 물량만 깔끔하게 자릅니다. 충분히 눌린 뒤 진짜 관성이 다시 나올 때 재진입합니다.' };
    },
  };
  L.drillNames = { weight: '장세별 비중', ratio: '호가 비율 판정', jongga: '종베 분할·다음 날' };
})(typeof window !== 'undefined' ? window : globalThis);
