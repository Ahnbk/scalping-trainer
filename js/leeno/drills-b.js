/* 리노 과정 — 멈춘 화면 판별 ④~⑥ (ABCD·D+2·20일선 턴 · 분할매매·리스크 · 장세 매트릭스 종합 섞어 풀기).
   ⑥은 기법 이름을 숨기고 여러 단원 상황을 섞어 "지금 어떤 대응을 골라야 하나"를 스스로 고르게 한다 (섞어 풀기). */
(function (root) {
  const MT = root.MT;
  const G = MT.sceneGen;
  const h = (...a) => MT.h(...a);
  const L = MT.leeno;
  const S = L.scenes;
  const chip = MT.scChip;
  const ch = (t, spot, cls) => [t, spot, cls]; // 칩은 화면 그릴 때 만든다 (시험은 DOM 없이 돎)
  const ma = G.ma;
  const { add, walk, slope, retry, NAMES } = L.sg;
  const shuffle = G.shuffle;
  const H = L.realHelpers;

  // ---------- ④ ABCD · D+2 · 20일선 턴 ----------
  const AB_OPTS = ['A구간 — 20일선이 위로 돌아서는 첫 변곡, 집중 관찰', '20일선이 아직 내려가는 중 — 관망', 'D+2 유효 — 다음 날 매물대 돌파(E구간) 기대', 'D+2 무효 — 진입 보류', 'E구간 — 매물대를 뚫은 장대양봉, 보유분 수익 실현 구간'];
  function abcdQ(r, kind) {
    const name = r.pick(NAMES), s0 = r.int(30, 150) * 100;
    const real = L.pickReal(r, 'l-abcd:' + kind, s0); // 과거 실제 일봉 (없으면 만든 봉)
    let b, lines = [], spots = {}, a, why, look;
    if (kind === 'A' || kind === 'fall') {
      const up = kind === 'A';
      b = real || retry(() => { const x = G.daily(r, s0, [{ days: 50, drift: 0.05, vol: 1 }, { days: 25, drift: -0.7, vol: 1 }]); walk(r, x, 12, x[x.length - 1].c * 1.0, 0.6, 0.6); walk(r, x, 6, x[x.length - 1].c * (up ? 1.08 : 0.95), up ? 1.4 : 0.7, 0.6); return x; },
        (x) => (up ? slope(x, 20, 2) > 0 && ma(x, 20, x.length - 8) < ma(x, 20, x.length - 12) : slope(x, 20, 2) < 0));
      spots = real ? (up ? { base: [b.length - 12, b.length - 1] } : {}) : { base: [b.length - 18, b.length - 7] }; // 실제 표본: A는 최근 12일 수렴(규칙), 관망은 짚을 바닥이 없음
      a = up ? 0 : 1;
      why = up ? '바닥에서 거래량을 싣고 끌어올린 뒤 단봉으로 수렴하며, 내려가던 20일선을 위로 돌려놓는 첫 변곡입니다(A구간 바닥 수렴형). A만 정확히 잡으면 이어지는 B·C는 자연스럽게 수익을 줍니다.'
        : '20일선 기울기가 아직 아래로 꺾이는 중입니다. 가격 조정이 더 나올 수 있으니 매매를 쉬고 기울기가 위로 돌아서는 순간을 기다립니다.';
      look = (spots.base ? [['base', '바닥 수렴 구간']] : []).concat([['ma20', up ? '20일선이 위로 돌아섬' : '20일선이 아직 내려감']]);
    } else if (kind === 'D2ok' || kind === 'D2bad') {
      const ok = kind === 'D2ok';
      let res;
      if (real) { b = real; res = H.maxH(b, b.length - 71, b.length - 4); } else {
        b = G.daily(r, s0, [{ days: 40, drift: 0, vol: 1 }, { days: 25, drift: 0.9, vol: 1.1 }]);
        res = G.highBefore(b, 0, b.length); // 지금까지 고점 = 위 매물대
        add(b, 0.3, 0.8, -2.2, -1.8, 0.8); add(b, -0.2, 0.6, -1.9, -1.2, 0.7); // D · D+1 (연장 조정)
        if (ok) add(b, -0.8, 1.6, -1.4, 0.9, 0.8); else add(b, 0.6, 1.0, -3.2, -2.6, 1.1); // D+2: 시가·보합 위 마감 / 시가·보합 아래 음봉
      }
      const t = b[b.length - 1];
      lines = [{ price: res, label: '위 매물대', spot: 'res' }, { price: b[b.length - 2].c, label: '전일 종가(보합)', spot: 'prev' }];
      spots = { dzone: [b.length - 3, b.length - 1] };
      a = ok ? 2 : 3;
      why = ok ? 'D가 D+1, D+2로 길어졌지만 오늘(D+2) 종가가 보합 위·당일 시가 위에서 마감했습니다(' + MT.fmt(t.c) + '원). 패턴이 완성되어 다음 날 매물대 돌파(E구간)를 기대할 수 있습니다.'
        : 'D+2 판별 조건은 "종가가 보합 위 또는 당일 시가 위 마감"입니다. 오늘은 시가와 전일 종가 아래 음봉으로 끝나 조건이 깨졌습니다. 진입을 미룹니다.';
      look = [['dzone', 'D · D+1 · D+2 연장 조정'], ['prev', '전일 종가(보합)선'], ['today', ok ? '보합·시가 위 마감' : '보합·시가 아래 음봉']];
    } else { // E구간
      let res;
      if (real) { b = real; res = H.maxH(b, b.length - 31, b.length - 2); } else {
        b = G.daily(r, s0, [{ days: 40, drift: 0, vol: 1 }, { days: 20, drift: 0.8, vol: 1 }, { days: 8, drift: -0.3, vol: 0.7 }]);
        res = G.highBefore(b, b.length - 30, b.length);
        add(b, 0.5, 13, 0.2, 12, 5);
      }
      lines = [{ price: res, label: '위 매물대', spot: 'res' }];
      a = 4; why = '악성 매물대를 뚫고 관성이 터지며 거래량 실린 장대양봉이 나왔습니다(E구간). 핵심 수익 실현 구간이므로 A~D에서 모은 물량을 나눠 정리합니다. 여기서 처음 추격하는 것은 높은 매수 타점입니다.';
      look = [['res', '매물대 돌파'], ['today', '거래량 실린 장대양봉']];
    }
    return { tag: kind, q: name + ' 일봉입니다. 지금 구간과 대응은?', opts: AB_OPTS, a, why, look,
      guide: { act: ['집중 관찰, 20일선 위 ABCD 시작 때 분할 진입', '쉼', '다음 날 매물대 돌파 확인 뒤 대응', '보류', '보유분 분할 익절 (신규 추격은 높은 타점)'][a], size: a === 2 ? '종베라면 30~50%만' : a === 0 ? '관찰 → 분할' : '', exit: '20일선·의미 있는 구간 아래로 무너지면 정리', when: '장 마감 직전(D+2 종가 확인) · 장 마감 뒤 복기' },
      screen: () => MT.dailyChart(b, { show: 70, mas: [5, 20, 60], lines, spots, real: b.real, label: '일봉 70일' }) };
  }
  S.push({ id: 'l-abcd', title: 'ABCD 구간 · D+2 · 20일선 턴', ref: '3장', sees: '일봉 (20일선 기울기 · 매물대선 · 전일 종가선)',
    intro: 'A(20일선 턴)·관망(20일선 하락)·D+2 유효/무효·E(매물대 돌파)를 가릅니다. D+2는 종가가 보합 또는 당일 시가 위인지가 기준입니다.',
    set(r) { return shuffle(r, ['A', 'fall', 'D2ok', 'D2bad', 'E']).map((k) => abcdQ(r, k)); } });

  // ---------- ⑤ 분할매매 · 리스크 ----------
  const SP_OPTS = ['저항 돌파를 확인했으니 확인 매수로 비중을 한 단계 늘린다', '직전 대량 거래 윗꼬리 가격대가 가까우니 미리 비중을 줄인다', '핵심 기준선(60일선)이 깨졌으니 판단이 틀렸다 — 60~70%를 바로 판다', '미국 선물 급락 — 장 마감 전 보유 절반 이상 정리', '손실이 났으니 물타기로 평단을 낮춘다'];
  function splitQ(r, kind) {
    const name = r.pick(NAMES), s0 = r.int(30, 150) * 100;
    const real = L.pickReal(r, 'l-split:' + kind, s0);
    let b, lines = [], chips = [], a, why, look, q;
    if (kind === 'pyramid') {
      let res;
      if (real) { b = real; res = H.maxH(b, b.length - 26, b.length - 2); } else {
        b = G.daily(r, s0, [{ days: 50, drift: 0.1, vol: 1 }, { days: 25, drift: 0, vol: 0.7 }]);
        res = G.highBefore(b, b.length - 25, b.length); add(b, 0.4, 6.5, 0.2, 6, 3);
      }
      lines = [{ price: res, label: '주요 저항', spot: 'res' }]; chips = [ch('보유 1차 물량 수익 중', 'pos', 'up')];
      q = name + ' — 1차로 조금 사 두었고 오늘 저항을 거래량과 함께 뚫었습니다.'; a = 0;
      why = '추세 돌파 피라미딩: 주요 저항·매물대를 확실히 뚫을 때 확인 매수로 비중을 차례로 늘립니다. 돌파 전에 미리 다 실었다가 눌리면 평단 부담으로 심리가 무너집니다.';
      look = [['res', '저항 돌파'], ['today', '거래량 실린 양봉']];
    } else if (kind === 'wick') {
      if (real) b = real;
      else { b = G.daily(r, s0, [{ days: 40, drift: 0, vol: 1 }]); const k0 = add(b, 1, 14, 0.5, 3, 6); b.kIdx = k0; walk(r, b, 12, b[k0].c * 0.93, 0.7, 0.8); walk(r, b, 8, b[k0].h * 0.965, 1, 0.8); }
      const wickTop = b[b.kIdx].h;
      lines = [{ price: wickTop, label: '직전 대량 거래 윗꼬리', spot: 'wick' }]; chips = [ch('파동 안 분할 매수 물량 보유', 'pos', 'up')];
      q = name + ' — 눌림에서 나눠 사 둔 물량이 올라와 위 가격대에 다가갑니다.'; a = 1;
      why = '직전 대량 거래 윗꼬리 구간은 그때 물린 매물이 나오는 강한 저항입니다. 그 가격대에 닿기 전에 미리 비중을 줄여 두고, 눌리면 다시 모읍니다(파동 안 반복 분할매매).';
      look = [['wick', '직전 대량 거래 윗꼬리'], ['today', '가까이 다가옴']];
    } else if (kind === 'cut') {
      b = real || retry(() => { const x = G.daily(r, s0, [{ days: 70, drift: 0.15, vol: 1 }, { days: 10, drift: -0.4, vol: 1 }]); add(x, -0.5, 0.3, -5.5, -4.8, 2.2); return x; }, (x) => x[x.length - 1].c < ma(x, 60) && x[x.length - 2].c > ma(x, 60, x.length - 2) * 0.99);
      chips = [ch('의미 있는 구간이라 보고 비중을 늘린 상태', 'pos')];
      q = name + ' — 비중을 늘려 들고 있는데 오늘 60일선이 깨졌습니다.'; a = 2;
      why = '아무리 의미 있는 구간이라 판단했어도 60일선 같은 핵심 기준선이 깨지면 틀린 것입니다. 틀렸음을 인정하고 보유 물량의 60~70%를 손실 상태라도 바로 팔아 위험을 끊습니다. 스텝이 꼬였을 때 빨리 고쳐 밟는 것이 실력입니다.';
      look = [['ma60', '60일선'], ['today', '60일선 아래로 마감']];
    } else if (kind === 'fut') {
      if (real) b = real; else { b = G.daily(r, s0, [{ days: 50, drift: 0.2, vol: 1 }]); add(b, 0.5, 4, 0, 3.2, 1.6); }
      chips = [ch('오늘 보유분 +3% 수익 중', 'pos', 'up'), ch('14:50 미국 나스닥 선물 −1.8% 급락', 'fut', 'dn')];
      q = name + ' — 오늘 수익 중인데 장 마감 직전 해외 선물 화면이 칩과 같습니다.'; a = 3;
      why = '당일 수익 구간이라도 미국 선물이 급락하면 다음 날 갭하락에 대비해 보유 비중의 절반 이상을 장 마감 전에 정리합니다. 오버나이트 위험은 차트 밖에서 옵니다.';
      look = [['fut', '미국 선물 급락'], ['pos', '수익 중이어도 줄임']];
    } else { // 물타기 유혹 — 정답은 기준선 이탈이면 손절(③)
      b = real || retry(() => { const x = G.daily(r, s0, [{ days: 60, drift: 0.1, vol: 1 }, { days: 14, drift: -1.1, vol: 1.2 }]); return x; }, (x) => x[x.length - 1].c < ma(x, 60) * 0.97);
      chips = [ch('평가손 −8%', 'pos', 'dn')];
      q = name + ' — 하락 추세 속에 −8% 손실 중입니다. 60일선도 이미 아래입니다.'; a = 2;
      why = '하락 추세에서 오기로 하는 물타기는 계좌를 크게 망가뜨립니다. 기준선(60일선)이 깨진 이상 판단이 틀린 것이므로 물량 대부분을 정리합니다. 신용·미수로 버티는 것도 금지입니다.';
      look = [['ma60', '60일선 아래'], ['pos', '손실 확대']];
    }
    return { tag: kind, q: q + ' 대응은?', opts: SP_OPTS, a, why, look,
      guide: { act: SP_OPTS[a].split(' — ').pop(), size: a === 0 ? '확인될 때마다 한 단계씩' : a === 2 ? '60~70% 즉시 매도' : a === 3 ? '절반 이상 정리' : '미리 일부 축소', exit: '진입 근거 기준선 이탈 = 정리', when: a === 3 ? '장 마감 전 미국 선물 확인' : '장중 · 장 마감 뒤 점검' },
      screen: () => h('div', null, [h('div', { class: 'sc-chips' }, chips.map((c) => chip(...c))), MT.dailyChart(b, { show: 60, mas: [5, 20, 60], lines, real: b.real, label: '일봉 60일' })]) };
  }
  S.push({ id: 'l-split', title: '분할매매 · 리스크 관리', ref: '6장', sees: '일봉 (60일선 · 저항 · 윗꼬리) + 보유 상태·해외 선물 칩',
    intro: '돌파 피라미딩, 윗꼬리 앞 축소, 기준선 이탈 손절, 미국 선물 급락 대응, 물타기 유혹을 가릅니다.',
    set(r) { return shuffle(r, ['pyramid', 'wick', 'cut', 'fut', 'avg']).map((k) => splitQ(r, k)); } });

  // ---------- ⑥ 장세 매트릭스 종합 (섞어 풀기) ----------
  // [상황 칩들, 정답, 이유]. 보기는 정답 + 다른 상황의 정답 3개 (기법 이름은 숨김)
  const MIX = [
    [['코스피 이평선 돌파·안착', '종목: 몸통 상단까지 눌린 스마트머니'], '80~100% 장세 — 몸통 상단 눌림 분할 매수', '강세장에서 스마트머니 몸통 상단 눌림은 주력 전략입니다.'],
    [['지수 박스권', '종목: 장대양봉 안 수렴 뒤 20일선 턴'], '50~70% 장세 — 20일선 턴 자리 분할 진입', '횡보장 주력: 장대양봉 내 수렴 후 20일선 턴.'],
    [['지수 저항에 막힘 · 외국인 매도', '종목: 지수가 빠지는데 보합에서 저점을 높임'], '40~50% 장세 — 디커플링 종목만 골라 지수 압력이 풀릴 때 공략', '약세장에서는 디커플링 강세주 위주로, 덜 버는 것을 받아들입니다.'],
    [['대형 악재 · 미국 선물 −2%', '오전 9시 10분'], '15~20%로 줄이고 오전장 관망', '극단적 변동성 장세는 1/5~1/6, 오전장은 서두르지 않습니다.'],
    [['어제 종베한 종목', '오늘이 호재 발표일(재료 노출일)', '시초 +5% 갭 상승'], '갭 상승에 전량 익절', '재료 노출일은 비중을 줄이고 아침 갭 상승 때 미련 없이 실현합니다.'],
    [['어제 종베 40% 보유', '시가 돌파 + 거래량 폭발'], '남긴 비중으로 불타기 후 고점 분할 익절', '리듬 일치 — 시나리오대로 가면 남겨 둔 50~70%를 씁니다.'],
    [['어제 종베 40% 보유', '시가 부근 깔짝 → 거래량 없이 흘러내림'], '추가 매수 없이 전일 물량만 즉시 손절', '리듬 불일치 — 물타기 금지, 손절 뒤 진짜 관성이 나올 때 재진입.'],
    [['같은 섹터에 더 강한 대장주 출현', '내 종목은 후발주(어제 종베)'], '시초 반등 때 후발주 조기 청산', '대장주 원칙 — 후발주는 탄력이 급감합니다.'],
    [['호가 총잔량 매도 1 : 매수 3', '매수 1~3호가 두꺼운 받침 · 체결 느림'], '진입 금지 — 받침에 던지는 함정형', '매수 우위(매도 1 : 매수 2~4)는 호객 받침에 물량을 넘기는 함정형이 많습니다.'],
    [['조정 중 호가가 매수 우위 → 1:1 → 매도 우위 매도 3 : 매수 1로 역전', '붉은 체결 속도 급증'], '발동 순간 1차 분할 진입', '비율 전환점 + 체결 발동이 진짜 진입 시점입니다.'],
    [['당일 −7.5% 하락 중', '윗호가 15,000주 덩어리를 누군가 순식간에 먹음'], '추격하지 않음 — 유인 트릭', '하락 중 윗호가 덩어리 먹기는 개인을 따라붙게 만드는 함정입니다. 낙주는 배제합니다.'],
    [['보유 중 9만 주 대량 매도 한 번', '매도 우위 배열 유지 · 단기 이평 지지'], '공포에 팔지 않고 목표 지점까지 홀딩', '배열과 지지가 유지되면 털기로 해석합니다.'],
    [['갭 상승 뒤 반등 실패', '저점을 두 번 깨며 매물만 쌓임'], '진입 금지 · 보유 시 즉시 손절', '죽는 갭 — 물타기 금지.'],
    [['갭 상승 뒤 밀렸지만 분봉 지지선을 다짐', '호가에서 갭 물량을 팔지 않음'], '지지 확인 후 분할 진입, 저항 돌파 때 분할 익절', '가는 갭 — 지지선 공략과 관성 슈팅.'],
  ];
  function mixQ(r, k) {
    const m = MIX[k];
    const others = shuffle(r, MIX.filter((_, i) => i !== k).map((x) => x[1])).slice(0, 3);
    const c = MT.mixOpts(r, m[1], others);
    return { tag: 'mix' + k, q: '지금 상황에서 맞는 대응은?', opts: c.opts, a: c.a, why: m[2], look: m[0].map((t, i) => ['m' + i, t]),
      guide: { act: m[1], when: '상황 칩을 먼저 읽고 → 장세 → 종목 화면 순' },
      screen: () => h('div', { class: 'sc-chips l-mix' }, m[0].map((t, i) => chip(t, 'm' + i))) };
  }
  S.push({ id: 'l-matrix', title: '장세 매트릭스 종합 — 섞어 풀기', ref: '8장 · 전체', sees: '상황 칩 (지수·해외 선물·재료 일정·호가·차트 요약) — 기법 이름 없음',
    intro: '여러 단원의 상황이 섞여 나옵니다. 기법 이름 없이 화면만 보고 맞는 대응을 고릅니다. 마지막 관문입니다.',
    set(r) { return shuffle(r, MIX.map((_, i) => i)).slice(0, 8).map((k) => mixQ(r, k)); } });
})(typeof window !== 'undefined' ? window : globalThis);
