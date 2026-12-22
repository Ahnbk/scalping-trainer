/* 하루 실전 확장 상황 16종 (코드 리뷰 & 상황 설정 제안서 Part 2).
   기존 시나리오의 variants와 build()를 확장해 엔진 수정 없이 실전 근접 상황을 추가한다. */
(function (root) {
  const MT = root.MT;
  function extend(id, addVariants, infoMap, builder) {
    const sc = MT.scenarioById(id);
    if (!sc) return;
    const orig = sc.build.bind(sc);
    addVariants.forEach((v) => { if (sc.variants.indexOf(v) < 0) sc.variants.push(v); });
    if (MT.variantInfo && infoMap) MT.variantInfo[id] = Object.assign(MT.variantInfo[id] || {}, infoMap);
    sc.build = function (seed, v) {
      const r = MT.rng(seed);
      const picked = MT.pickVariant(r, sc.variants, v);
      if (addVariants.indexOf(picked) >= 0) return builder(seed, picked, r, sc);
      return orig(seed, picked);
    };
  }

  const NO_BUY = '사지 않고 끝까지 지켜봅니다.';

  // 1. openbet: 갭과열투매(관망) & 신규주스팩시가베팅(만쥬 2026 증보3)
  extend('openbet', ['갭과열투매', '신규주스팩시가베팅'], {
    '갭과열투매': ['관망', '프리마켓 +11% 과열 갭 출발 → 시가 미회복 수직 투매'],
    '신규주스팩시가베팅': ['손절', '가벼운 신규상장주 시가 돌파 진입 후 외인·프로그램 매도 이탈 → 추매 금지 -1.5% 칼손절'],
  }, (seed, v, r) => {
    const [n1] = MT.scenNames(r);
    if (v === '신규주스팩시가베팅') {
      const prev = r.int(70, 120) * 100, open = MT.roundTick(prev * 1.07);
      const st = { name: n1, role: '신규상장주(소액)', prev: prev, startPct: 7, openPx: open, liqEok: 3, valueStart: 620, progStart: 10, progQty: 300, segs: [
        { from: 0, to: 10, pct: 5.2, tempo: 10, buy: 0.35, size: 0.25, prog: -1, status: '개장 발매도 소화' },
        { from: 10, to: 16, pct: 6.7, tempo: 11, buy: 0.78, size: 0.3, prog: 2, status: '시가 재돌파 시도' },
        { from: 16, to: 19, jump: true, pct: 7.8, tempo: 14, buy: 0.86, size: 0.35, prog: 3, status: '신규주 시가 재돌파' },
        { from: 19, to: 26, pct: 5.4, tempo: 12, buy: 0.2, size: 0.4, prog: -4, bidMul: 0.5, status: '외인·프로그램 매도 · 시가 이탈', why: '신규주 시가가 밀리며 외인·프로그램 매도가 쏟아집니다. 추매 절대 금지, -1.5% 칼손절 자리입니다.' },
        { from: 26, to: 200, pct: 1.5, tempo: 10, buy: 0.18, size: 0.35, prog: -5 },
      ] };
      return {
        variantName: v,
        guides: [
          { t: 3, target: 'chart', sit: '시총이 가벼운 신규상장주입니다. 개장 발매도를 소화하는 중입니다.', look: '차트의 시가 점선', why: '시총이 무겁고 갭하락한 신규주는 패스하고, 가벼운 신규주만 비중을 낮춰 시가 재돌파에 대응합니다.', act: '지켜봅니다.' },
          { t: 16.25, target: 'chart', wait: 'buy', sit: '시가 점선을 다시 뚫었습니다. 소액으로 시가 베팅 진입합니다.', look: '차트 시가 점선 돌파 + 프로그램 ▲', why: '목표는 +1~2% 빠른 청산, 시가 이탈 시 추매 금지 -1.5% 칼손절입니다.', act: '[매수]를 누르십시오.' },
          { when: (sim) => sim.t > 19 && sim.pos.qty > 0 && sim.target().price < sim.target().openPx, target: 'chart', wait: 'sellAll', sit: '시가가 밀리며 프로그램 매도가 쏟아집니다!', look: '차트의 시가 점선 이탈 + 프로그램 ▼', why: '원칙: 익일·신규주 시가 이탈 + 외인·프로그램 매도 시 추매 절대 금지 → 즉시 -1.5% 칼손절.', act: '[전량 매도]로 즉시 손절하십시오.' },
        ],
        checks: { entry: { from: 15.5, to: 20, lateTo: 23 }, exit: { when: 'belowOpen', after: 19, within: 3, label: '신규주 시가 이탈 · 프로그램 매도' } },
        spec: { duration: 48, clock: [{ from: 0, at: '09:01:00', scale: 8 }, { from: 16, at: '09:03:08', scale: 2 }], trade: 'tgt', betWon: 1e7, chartFirst: true, stocks: { tgt: st } },
      };
    }
    const prev = r.int(60, 160) * 100, open = MT.roundTick(prev * 1.11);
    const st = { name: n1, role: '주문 종목', prev: prev, startPct: 11, openPx: open, liqEok: 4.5, valueStart: 720, progStart: 15, progQty: 400, segs: [
      { from: 0, to: 14, pct: 7.4, tempo: 14, buy: 0.18, size: 0.4, prog: -3, status: '과열 갭 차익 투매', why: '+11% 과열 갭 출발 직후 대량 차익 매물이 쏟아집니다.' },
      { from: 14, to: 26, pct: 6.2, tempo: 9, buy: 0.35, size: 0.3, prog: -2.5, status: '약한 반등 시늉' },
      { from: 26, to: 200, pct: 3.2, tempo: 11, buy: 0.18, size: 0.35, prog: -4, bidMul: 0.55, status: '시가 미회복 · 하락 지속', why: '시가를 한 번도 회복하지 못하고 저점을 낮춥니다.' },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 3, target: 'chart', sit: '시초가가 +11% 과열 갭으로 출발하자마자 매물이 쏟아집니다.', look: '차트의 시가 점선 아래로 급락하는 흐름', why: '+10% 넘는 과열 갭은 발매도 압력이 매우 큽니다. 시가를 다시 뚫기 전엔 절대 진입하지 않습니다.', act: NO_BUY },
        { t: 18, target: 'prog', sit: '반등하는 척하지만 시가까지 한참 멀고 프로그램도 매도입니다.', look: '프로그램 [0778] 증감 − · 시가 점선과의 거리', why: '발매도가 멈추지 않았습니다. 과열 갭 투매는 관망이 수익입니다.', act: NO_BUY },
      ],
      checks: { noEntry: true, noEntryOk: '과열 갭(+11%) 투매에서 시가를 회복하지 못해 사지 않았습니다. 정답입니다.', noEntryBad: '시가를 다시 뚫지 못한 과열 갭 투매 종목을 추격했습니다.' },
      spec: { duration: 50, clockStart: '09:00:00', clockScale: 2, trade: 'tgt', betWon: 2e7, chartFirst: true, stocks: { tgt: st } },
    };
  });

  // 2. pair: 동시상한가_3등주유혹 (관망)
  extend('pair', ['동시상한가_3등주유혹'], {
    '동시상한가_3등주유혹': ['관망', '1·2등주 모두 상한가 잠김 → 얇은 3등주 추격 유혹'],
  }, (seed, v, r) => {
    const [n1, n2] = MT.scenNames(r);
    const lead = { name: n1, role: '1번 창 · 2등주(이미 상한가)', prev: r.int(80, 220) * 100, startPct: 29.9, liqEok: 4, valueStart: 1100, progStart: 50, display: 'book', segs: [
      { from: 0, to: 200, locked: true, lockEok: 80, lockEokTo: 120, tempo: 1, prog: 1 },
    ] };
    const tgt = { name: n2, role: '2번 창 · 3등주(얇은 호가)', prev: r.int(1200, 1800), startPct: 12, liqEok: 0.7, valueStart: 240, progStart: 2, segs: [
      { from: 0, to: 10, pct: 14.3, tempo: 10, buy: 0.8, size: 0.04, prog: 0.4, status: '3등주 반짝 급등', why: '1·2등주가 모두 잠기자 못 산 돈이 3등주로 잠시 몰립니다.' },
      { from: 10, to: 20, pct: 13.6, tempo: 5, buy: 0.4, size: 0.03, prog: -0.8 },
      { from: 20, to: 200, pct: 8.8, tempo: 8, buy: 0.18, size: 0.04, prog: -1.5, bidMul: 0.5, status: '윗꼬리 밀림', why: '호가가 얇고 거래대금이 부족한 3등주는 금세 흘러내립니다.' },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 2, target: 'book', sit: '1·2등주가 모두 상한가에 잠겼고, 지금 보고 있는 종목은 3등주(거래대금 240억)입니다.', look: '오른쪽 3등주 호가창의 얇은 매수 잔량', why: '짝꿍매매는 1·2등주까지만 합니다. 3·4등주는 호가가 얇아 들어가도 빠져나오기 어렵습니다.', act: NO_BUY },
        { t: 24, target: 'book', sit: '반짝 튀었던 3등주가 윗꼬리를 달고 밀립니다.', look: '오른쪽 호가창 등락률 하락', why: '1·2등주를 놓쳤을 때 3등주를 대신 사는 것이 가장 흔한 뇌동입니다. 안 산 것이 정답입니다.', act: NO_BUY },
      ],
      checks: { noEntry: true, noEntryOk: '1·2등주가 이미 잠긴 뒤 3등주 추격 유혹을 참았습니다. 정답입니다.', noEntryBad: '호가가 얇은 3등주에 뒤늦게 들어갔습니다. 3·4등주는 금지입니다.' },
      spec: { duration: 48, clockStart: '09:08:00', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { lead: lead, tgt: tgt } },
    };
  });

  // 3. breakout: 개장3분휩쏘, 대형주라운드피겨, 시가지지선제돌파(디앤서 2026 증보1)
  extend('breakout', ['개장3분휩쏘', '대형주라운드피겨', '시가지지선제돌파'], {
    '개장3분휩쏘': ['관망', '09:01 개장 3분 변동성 구간 매도벽 돌파 시늉 → 즉시 급반전 휩쏘 (관망 정답)'],
    '대형주라운드피겨': ['수익', '시총 상위 100,000원 벽 프로그램 긁기 돌파 → 분할 익절 (스캘핑 관점)'],
    '시가지지선제돌파': ['수익', '갭상승 눌림 시 시가·전일종가 사이 지지 후 시가 재돌파 선제 진입 (-2% : +5%)'],
  }, (seed, v, r) => {
    const [, n2] = MT.scenNames(r);
    if (v === '시가지지선제돌파') {
      const prev = r.int(80, 140) * 100, open = MT.roundTick(prev * 1.045), prevHi = MT.roundTick(prev * 1.095);
      const st = { name: n2, role: '주문 종목', prev: prev, startPct: 4.5, openPx: open, liqEok: 4, valueStart: 880, progStart: 36, progQty: 400,
        lines: [{ price: prevHi, label: '전일 고가(+5% 목표)', color: '#c77d00' }], segs: [
          { from: 0, to: 12, pct: 2.3, tempo: 8, buy: 0.3, size: 0.2, prog: -1, wall: { price: open, shares: 55000, eatFrom: 99, eatTo: 99 }, status: '시가·전일종가 사이 눌림', why: '전일 고가 추격 대신 당일 시가와 전일 종가 사이 지지 여부를 봅니다.' },
          { from: 12, to: 18, pct: 4.3, tempo: 11, buy: 0.8, size: 0.25, prog: 2.5, wall: { price: open, shares: 55000, eatFrom: 14, eatTo: 17.5, eatFrac: 0.8 }, status: '지지 확인 · 시가 매도벽 소화' },
          { from: 18, to: 21, jump: true, pct: 5.2, tempo: 14, buy: 0.88, size: 0.35, prog: 4, status: '시가 재돌파 선제 진입', why: '당일 시가를 강하게 재돌파했습니다. 전일 고가 터치만으로 +5% 손익비가 나옵니다.' },
          { from: 21, to: 52, pct: 9.6, tempo: 10, buy: 0.75, size: 0.3, prog: 3.5, status: '전일 고가(+5%) 도달' },
          { from: 52, to: 56, pct: 9.3, tempo: 6, buy: 0.3, size: 0.3, prog: -4, status: '프로그램 매도 전환' },
          { from: 56, to: 200, pct: 6.5, tempo: 8, buy: 0.2, size: 0.35, prog: -5 },
        ] };
      return {
        variantName: v,
        guides: [
          { t: 3, target: 'chart', sit: '갭상승 뒤 당일 시가 아래, 전일 종가 쪽으로 눌리는 중입니다.', look: '차트의 시가 점선 아래 지지 구간', why: '전일 고가 돌파 추격 대신, 시가~전일 종가 지지를 확인한 뒤 시가 재돌파에 선제 진입하면 손절 -2% : 목표 +5% 손익비가 나옵니다.', act: '지켜봅니다.' },
          { t: 18.25, target: 'chart', wait: 'buy', opt: 'add', sit: '지지를 확인하고 당일 시가 점선을 강하게 재돌파했습니다!', look: '차트 시가 점선 돌파 + 프로그램 ▲', why: '선제 진입 타점입니다. 손절은 -2%, 1차 목표는 전일 고가입니다. 이 자리는 시가 매도벽이 먹힌 것을 보고 한 번에 들어가는 방식이라 1차 탐색이 없습니다.', act: '[2차 매수] 한 번으로 들어가십시오.' },
          MT.halfGuide(2.5, ' 전일 고가를 향해 강하게 뻗고 있습니다.'),
          { t: 53, target: 'prog', wait: 'sellAll', sit: '전일 고가 부근에서 프로그램 순매수가 매도로 돌아섰습니다.', look: '프로그램 [0778] 증감 −', why: '목표 구간 도달 + 수급 전환이므로 남은 절반을 정리합니다.', act: '[전량 매도]를 누르십시오.' },
        ],
        checks: { pyramid: {}, entry: { from: 17, to: 23, lateTo: 29 }, partial: { gain: 2.0 }, exit: { at: 53, within: 5, early: true, label: '전일 고가 도달 · 프로그램 매도' } },
        spec: { duration: 72, clockStart: '09:16:00', clockScale: 1, trade: 'tgt', betWon: 2e7, chartFirst: true, stocks: { tgt: st } },
      };
    }
    if (v === '개장3분휩쏘') {
      const prev = r.int(8700, 8880), wallPct = (10000 / prev - 1) * 100, pre = (9960 / prev - 1) * 100;
      const st = { name: n2, role: '지켜보는 종목', prev: prev, startPct: (9920 / prev - 1) * 100, liqEok: 2.2, valueStart: 510, progStart: 12, progQty: 600, segs: [
        { from: 0, to: 10, pct: pre, tempo: 6, buy: 0.65, size: 0.05, prog: 1, wall: { price: 10000, shares: 75000, eatFrom: 99, eatTo: 99 }, noise: 1 },
        { from: 10, to: 14, pct: pre, tempo: 14, buy: 0.9, size: 0.1, prog: 2.5, wall: { price: 10000, shares: 75000, eatFrom: 10, eatTo: 13.5, eatFrac: 0.8 }, noise: 0, status: '개장 초 매도벽 소화' },
        { from: 14, to: 17, pct: wallPct + 1.2, tempo: 12, buy: 0.8, size: 0.08, prog: 1, status: '돌파 시늉 슈팅' },
        { from: 17, to: 21, pct: (9880 / prev - 1) * 100, tempo: 14, buy: 0.15, size: 0.12, prog: -3.5, bidMul: 0.45, status: '개장 3분 휩쏘 재이탈', why: '09:01~09:03 변동성 구간에서 돌파 직후 차익 물량이 쏟아지며 10,000원을 깨고 밀립니다.' },
        { from: 21, to: 27, pct: (9620 / prev - 1) * 100, tempo: 10, buy: 0.2, size: 0.08, prog: -3 }, { from: 27, to: 200, pct: (9580 / prev - 1) * 100, tempo: 8, buy: 0.25, size: 0.06, prog: -2 },
      ] };
      return {
        variantName: v,
        guides: [
          { t: 2, target: 'book', sit: '09:01 개장 직후 10,000원 큰 매도벽에 다가갑니다.', look: '10,000원 매도벽과 시계(09:01)', why: '원칙(레슨 L6 · 금지 n11): 09:00~09:03 개장 3분은 관측 전용입니다. 벽이 먹혀 보여도 정각 추격 돌파는 금지입니다.', act: NO_BUY },
          { t: 27.5, target: 'chart', sit: '돌파 직후 10,000원 아래로 꺾여 -3% 넘게 밀렸습니다!', look: '차트 벽 점선과 현재가', why: '개장 3분 휩쏘였습니다. 09:03까지 참은 것이 정답이었습니다.', act: NO_BUY },
        ],
        checks: { noEntry: true, noEntryOk: '09:00~09:03 개장 3분 구간이라 돌파 유혹을 참고 관망했습니다. 정답입니다.', noEntryBad: '09:00~09:03 개장 3분 관측 구간에서 추격 돌파에 들어갔습니다 (금지 n11).' },
        spec: { duration: 42, clockStart: '09:01:00', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } },
      };
    }
    // 대형주라운드피겨
    const prev = 96000, wallPct = (100000 / prev - 1) * 100, pre = (99800 / prev - 1) * 100;
    const st = { name: n2, role: '대형 주도주', prev: prev, startPct: (99500 / prev - 1) * 100, liqEok: 18, valueStart: 3200, progStart: 180, progQty: 300, segs: [
      { from: 0, to: 14, pct: pre, tempo: 6, buy: 0.65, size: 0.25, prog: 4, wall: { price: 100000, shares: 180000, eatFrom: 99, eatTo: 99 }, noise: 0 },
      { from: 14, to: 19, pct: pre, tempo: 14, buy: 0.9, size: 0.5, prog: 9, wall: { price: 100000, shares: 180000, eatFrom: 14, eatTo: 18.5, eatFrac: 0.8 }, noise: 0, status: '10만 원 벽 프로그램 긁기' },
      { from: 19, to: 54, pct: wallPct + 2.6, tempo: 9, buy: 0.72, size: 0.35, prog: 6, noise: 0, status: '라운드 피겨 안착 상승' },
      { from: 54, to: 59, pct: wallPct + 2.4, tempo: 6, buy: 0.35, size: 0.3, prog: -8, noise: 0 },
      { from: 59, to: 200, pct: wallPct + 0.8, tempo: 8, buy: 0.2, size: 0.35, prog: -10, noise: 0, status: '프로그램 매도 전환' },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 2, target: 'prog', sit: '외국인·기관 수급이 몰린 대형주가 100,000원 라운드 피겨 벽 아래에 있습니다.', look: '프로그램 [0778] 순매수와 100,000원 매도벽', why: '대형주 쏠림장에서는 얇은 테마주보다 수급이 탄탄한 대형주의 라운드 피겨 돌파가 안정적입니다.', act: '벽 소화를 기다립니다.' },
        MT.probeGuide(9, '100,000', '', '외국인·기관의 프로그램 매수가'), { t: 18.25, target: 'book', wait: 'buy', opt: 'add', sit: '100,000원 18만 주 벽이 프로그램 긁기로 70% 넘게 먹혔습니다.', look: '100,000원 매도벽 잔량 급감', why: '대형주 라운드 피겨 돌파 신호입니다. 남은 4분의 3을 넣습니다.', act: '[2차 매수]를 누르십시오. 1차를 건너뛰었다면 여기서 2차만 사도 맞습니다.' },
        MT.halfGuide(1.2, ' 대형주는 파동이 묵직하므로 +1.2%에서 절반을 챙깁니다.'),
        { t: 56, target: 'prog', wait: 'sellAll', sit: '프로그램 순매수가 매도로 돌아섰습니다.', look: '프로그램 [0778] 증감 −', why: '대형주를 밀던 외국인·기관 수급이 빠집니다. 남은 물량을 정리합니다.', act: '[전량 매도]를 누르십시오.' },
      ],
      checks: { pyramid: {}, entry: { from: 17.75, to: 22, lateTo: 28 }, partial: { gain: 1.0 }, exit: { at: 56, within: 5, early: true, label: '프로그램 매도 출회' } },
      spec: { duration: 76, clockStart: '09:38:00', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } },
    };
  });

  // 4. vi: 개장직후동적VI (보유 관리)
  extend('vi', ['개장직후동적VI'], {
    '개장직후동적VI': ['수익', '개장 2분 만의 동적 VI 해제 갭상승 → 절반 익절 후 프로그램 매도 탈출'],
  }, (seed, v, r) => {
    const [n1] = MT.scenNames(r), prev = r.int(80, 180) * 100;
    const st = { name: n1, role: '보유 종목', prev: prev, startPct: 7.5, liqEok: 4.5, valueStart: 950, progStart: 35, progQty: 300, segs: [
      { from: 0, to: 8, pct: 10.2, tempo: 12, buy: 0.85, size: 0.35, prog: 3, status: '개장 직후 급등' },
      { from: 8, to: 22, vi: true },
      { from: 22, to: 26, jump: true, pct: 13.0, tempo: 14, buy: 0.85, size: 0.45, prog: 4, status: 'VI 해제 · 갭상승' },
      { from: 26, to: 33, pct: 13.8, tempo: 9, buy: 0.65, size: 0.35, prog: 1.5 },
      { from: 33, to: 37, pct: 13.2, tempo: 7, buy: 0.3, size: 0.4, prog: -5, status: '프로그램 매도 전환' },
      { from: 37, to: 200, pct: 8.5, tempo: 10, buy: 0.18, size: 0.45, prog: -6, bidMul: 0.5 },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 8.5, target: 'book', sit: '개장 2분 만에 보유 종목이 상승 VI에 걸렸습니다.', look: '호가창 가운데 "VI 발동" 띠', why: '개장 초 VI는 해제 순간 변동성이 매우 큽니다. 갭상승이면 절반 익절, 투매면 즉시 탈출을 준비합니다.', act: '해제를 기다립니다.' },
        Object.assign(MT.halfGuide(2, ' VI 해제 갭상승 파동입니다.'), { when: (sim) => sim.t >= 22.5 && sim.pos.qty && sim.pnl().pct >= 2 && !sim.log.some((e) => e.type === 'sellHalf') }), // VI가 풀린 뒤에만
        { t: 34, target: 'prog', wait: 'sellAll', sit: '개장 초 급등 뒤 프로그램이 매도로 돌아섰습니다.', look: '프로그램 [0778] 증감 −', why: '남은 절반도 빠르게 정리해 수익을 지킵니다.', act: '[전량 매도]를 누르십시오.' },
      ],
      checks: { partial: { gain: 2 }, exit: { at: 34, within: 5, early: true, label: '프로그램 매도 전환' } },
      spec: { duration: 55, clock: [{ from: 0, at: '09:01:40', scale: 1 }, { from: 8, at: '09:01:48', scale: 8 }, { from: 22, at: '09:03:40', scale: 1 }], trade: 'tgt', betWon: 2e7, startPosition: true, stocks: { tgt: st } },
    };
  });

  // 5. leader: 2등주역전상한가 (보유 관리)
  extend('leader', ['2등주역전상한가'], {
    '2등주역전상한가': ['손절', '기존 1등주 정체 + 2등주가 먼저 상한가 역전 → 대장 상실 정리'],
  }, (seed, v, r) => {
    const [n1, n2] = MT.scenNames(r);
    const tgt = { name: n1, role: '보유 종목 (기존 1등주)', prev: r.int(80, 180) * 100, startPct: 23.5, liqEok: 3.5, valueStart: 1200, progStart: 40, segs: [
      { from: 0, to: 22, pct: 24.4, tempo: 5, buy: 0.52, size: 0.2, prog: 0.5, status: '상한가 문턱 정체' },
      { from: 22, to: 28, pct: 23.8, tempo: 6, buy: 0.3, size: 0.25, prog: -3, status: '2등주에 대장 추월당함', why: '2등주가 먼저 상한가에 잠기며 기존 1등주에서 매물이 나옵니다.' },
      { from: 28, to: 200, pct: 18.5, tempo: 9, buy: 0.2, size: 0.3, prog: -4, bidMul: 0.5 },
    ] };
    const lead = { name: n2, role: '1번 창 · 2등주(추격 중)', prev: r.int(50, 120) * 100, startPct: 22, liqEok: 4, valueStart: 950, progStart: 45, display: 'book', segs: [
      { from: 0, to: 18, pct: 27.5, tempo: 11, buy: 0.85, size: 0.3, prog: 3 },
      { from: 18, to: 24, pct: 29.9, tempo: 14, buy: 0.92, size: 0.4, prog: 4, capBelow: true, status: '2등주 상한가 직행' },
      { from: 24, to: 200, locked: true, lockEok: 65, lockEokTo: 130, tempo: 1, prog: 2 },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 3, target: 'lead', sit: '기존 1등주를 들고 있는데, 왼쪽 2등주가 훨씬 빠른 속도로 치고 올라옵니다.', look: '왼쪽 2등주 등락률과 매도 잔량', why: '1등주가 못 가고 2등주가 먼저 상한가를 가면 대장이 바뀐 것입니다.', act: '양쪽 호가창을 비교합니다.' },
        { t: 24.5, target: 'lead', wait: 'sellAll', sit: '2등주가 먼저 상한가에 잠겼고, 내 종목은 프로그램 매도로 꺾입니다!', look: '왼쪽 상한가 잠김 + 내 종목 프로그램 ▼', why: '대장 지위를 잃은 기존 1등주는 미련 없이 정리합니다.', act: '[전량 매도]를 누르십시오.' },
      ],
      checks: { exit: { at: 24, within: 5, early: true, label: '2등주 상한가 역전(대장 상실)' } },
      spec: { duration: 50, clockStart: '09:45:00', clockScale: 1, trade: 'tgt', betWon: 2e7, startPosition: true, stocks: { lead: lead, tgt: tgt } },
    };
  });

  // 6. sangtta: 오전10시이후늦은상따 (관망)
  extend('sangtta', ['오전10시이후늦은상따'], {
    '오전10시이후늦은상따': ['관망', '10:42 뒤늦은 상한가 시도 + 얇은 잔량(18억) → 상풀림 함정'],
  }, (seed, v, r) => {
    const [n1] = MT.scenNames(r);
    const st = { name: n1, role: '주문 종목', prev: r.int(50, 120) * 100, startPct: 26.2, liqEok: 2.5, valueStart: 760, progStart: 12, segs: [
      { from: 0, to: 10, pct: 29.8, tempo: 8, buy: 0.78, size: 0.15, prog: 1, capBelow: true, status: '뒤늦은 상한가 접근' },
      { from: 10, to: 16, locked: true, lockEok: 18, lockEokTo: 6, tempo: 2, prog: -2 },
      { from: 16, to: 22, pct: 21.5, tempo: 11, buy: 0.15, size: 0.3, prog: -5, bidMul: 0.5, status: '약한 잔량 상풀림 급락', why: '오전 10시 이후 뒷북 상한가는 매수 잔량이 얇아 금세 풀립니다.' }, { from: 22, to: 200, pct: 21.0, tempo: 8, buy: 0.2, size: 0.25, prog: -3, bidMul: 0.6 }, // 문구 시각(23초)에 화면도 -8% 아래
    ] };
    return {
      variantName: v,
      guides: [
        { t: 2, target: 'clock', sit: '시각은 10:42. 이미 오전 골든타임이 지난 뒤 뒤늦게 상한가를 두드립니다.', look: '위쪽 시계(10:42)와 호가창 잔량', why: 'S급 상따는 오전 10시 전 첫 상한가입니다. 늦은 시간 뒷북 상한가는 상풀림 위험이 매우 큽니다.', act: NO_BUY },
        { t: 23, target: 'book', sit: '매수 잔량 18억으로 잠깐 잠겼다가 바로 풀려 -8% 급락했습니다.', look: '호가창 등락률 급락', why: '기준 밖 시간대 상따를 거른 것이 정답입니다.', act: NO_BUY },
      ],
      checks: { noEntry: true, noEntryOk: '오전 10시 이후 뒤늦은 상따 유혹을 참았습니다. 정답입니다.', noEntryBad: '오전 10시 이후 뒷북 상한가를 추격했다가 상풀림을 맞았습니다.' },
      spec: { duration: 42, clockStart: '10:42:00', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } },
    };
  });

  // 7. nakju: 개별악재투매함정 & 2차투매_가짜바닥 (관망)
  extend('nakju', ['개별악재투매함정', '2차투매_가짜바닥'], {
    '개별악재투매함정': ['관망', '지수는 멀쩡한데 유상증자 등 개별 악재로 단독 투매 → 낙주 절대 금지'],
    '2차투매_가짜바닥': ['관망', '형님주(삼성전자·선물) 하락 중 VI 해제 반등 시늉 → 2차 폭락'],
  }, (seed, v, r) => {
    const isNews = v === '개별악재투매함정';
    const fut = { name: '코스피200 선물', role: '형님주 · 보기', prev: 400, startPct: isNews ? 0.2 : -1.4, liqEok: 50, display: 'summary', segs: [
      { from: 0, to: 200, pct: isNews ? 0.3 : -4.4, tempo: 3, buy: isNews ? 0.55 : 0.25, size: 1, noise: 0, status: isNews ? '지수 안정 · 보합' : '하락 계속 · 바닥 미확인' },
    ] };
    const sam = { name: '삼성전자', role: '형님주 · 보기', prev: 70000, startPct: isNews ? 0.3 : -2.0, liqEok: 80, display: 'summary', valueStart: 9000, progStart: isNews ? 120 : -900, segs: [
      { from: 0, to: 200, pct: isNews ? 0.4 : -5.6, tempo: 6, buy: isNews ? 0.55 : 0.22, size: 2, prog: isNews ? 2 : -15, noise: 0, status: isNews ? '정상 흐름' : '투매 지속 · 프로그램 매도' },
    ] };
    const st = { name: 'LG전자', role: '주문 종목', prev: r.int(95, 115) * 1000, startPct: -8.2, liqEok: 10, valueStart: 3600, progStart: -80, segs: [
      { from: 0, to: 18, pct: -17.5, tempo: 11, buy: 0.15, size: 0.5, prog: -7, bidMul: 0.35, status: isNews ? '개별 악재 단독 투매' : '1차 수직 투매' },
      { from: 18, to: 28, vi: true },
      { from: 28, to: 34, pct: -15.4, tempo: 9, buy: 0.6, size: 0.3, prog: -1, status: '가짜 반등 시늉', why: isNews ? '개별 악재 종목의 짧은 기술적 반등입니다.' : '형님주가 멈추지 않았는데 먼저 고개를 드는 가짜 바닥입니다.' },
      { from: 34, to: 35.8, pct: -23.0, tempo: 12, buy: 0.12, size: 0.6, prog: -9, bidMul: 0.3 }, { from: 35.8, to: 200, pct: -23.5, tempo: 12, buy: 0.12, size: 0.6, prog: -9, bidMul: 0.3, status: '2차 폭락', why: '바닥 없이 추가 투매가 쏟아집니다.' },
    ] };
    return {
      variantName: v,
      guides: [
        { t: isNews ? 3 : 30.5, target: 'lead', sit: isNews ? '지수와 삼성전자는 +0.3%로 멀쩡한데, 이 종목만 어제 장 뒤 나온 유상증자 공시로 −8%대로 시작해 수직으로 더 떨어집니다.' : '하락 VI 뒤 살짝 반등하려 하지만, 위쪽 삼성전자와 선물이 아직 하락 중입니다.', look: '위쪽 형님주 카드(코스피200 선물 · 삼성전자)', why: isNews ? '낙주 5대 절대 기준: 개별 악재 급락주는 절대 잡지 않습니다.' : '형님주 투매 멈춤 + 프로그램 매수 확인 전에는 절대 진입하지 않습니다.', act: NO_BUY },
        { t: 36, target: 'book', sit: '가짜 반등 직후 -23%까지 2차 폭락이 나옵니다.', look: '호가창 등락률 추가 급락', why: '원칙대로 관망해 큰 손실을 피했습니다.', act: NO_BUY },
      ],
      checks: { noEntry: true, noEntryOk: isNews ? '개별 악재 단독 투매 종목을 잡지 않았습니다. 정답입니다.' : '형님주 바닥 미확인 상태에서 가짜 반등을 참았습니다. 정답입니다.', noEntryBad: isNews ? '개별 악재로 급락하는 칼날을 잡았습니다.' : '삼성전자·선물이 아직 빠지는데 성급히 낙주에 들어갔습니다.' },
      spec: { duration: 48, clock: [{ from: 0, at: '09:01:00', scale: 5 }, { from: 18, at: '09:02:30', scale: 12 }, { from: 28, at: '09:04:30', scale: 5 }], trade: 'tgt', betWon: 2e7, stocks: { fut: fut, sam: sam, tgt: st } },
    };
  });

  // 8. strike: 지수급락동반이탈 & 15시10분선제청산(전황 레인보우로보틱스 사례)
  extend('strike', ['지수급락동반이탈', '15시10분선제청산'], {
    '지수급락동반이탈': ['손절', '보유 종목은 버티지만 선물·삼성전자 급락 → 선제 리스크 오프'],
    '15시10분선제청산': ['수익', '오전 매수 대형주 → 15:15 알고리즘 차익 투매 전 15:10~15:15 선제 전량 익절'],
  }, (seed, v, r) => {
    const [, n2] = MT.scenNames(r), prev = r.int(5000, 8000);
    if (v === '15시10분선제청산') {
      const st = { name: n2, role: '보유 대형주', prev: prev, startPct: 5.8, openPx: MT.roundTick(prev * 1.03), liqEok: 12, valueStart: 4800, progStart: 220, segs: [
        { from: 0, to: 18, pct: 7.4, tempo: 7, buy: 0.7, size: 0.3, prog: 4, status: '오후 고가권 유지 (15:08~15:12)', why: '15:10~15:15는 당일 청산 대형주의 황금 익절 구간입니다.' },
        { from: 18, to: 26, pct: 6.9, tempo: 6, buy: 0.4, size: 0.35, prog: -5, status: '15:15 알고리즘 차익 투매 시작', why: '15:15 이후 동시호가 전 알고리즘·외국인 차익 매물이 쏟아집니다.' },
        { from: 26, to: 200, pct: 3.1, tempo: 11, buy: 0.16, size: 0.5, prog: -12, bidMul: 0.5, status: '막판 급락' },
      ] };
      return {
        variantName: v,
        guides: [
          { t: 2, target: 'clock', sit: '들고 있는 대형 주도주가 오늘 +7% 안팎으로 강합니다(보유 줄 손익은 지금 가격 기준으로 0%에서 시작합니다). 시각은 15:08입니다.', look: '위쪽 시계(15:08 → 15:15)', why: '청산 원칙: 당일 청산할 대형주는 15:15 이후 알고리즘·외국인 차익 투매를 피하기 위해 15:10~15:15에 선제 분할 매도합니다.', act: '15:10이 되면 정리할 준비를 합니다.' },
          { t: 14, target: 'clock', wait: 'sellAll', sit: '15:12입니다. 15:15 알고리즘 투매가 나오기 전에 선제 익절할 시간입니다!', look: '위쪽 시계(15:12)와 수익 구간', why: '동시호가까지 끌다 수익을 반납하지 않고 15:10~15:15에 깔끔하게 확정합니다.', act: '[전량 매도]로 선제 익절하십시오.' },
        ],
        checks: { exit: { at: 14, within: 6, early: true, label: '15:10~15:15 선제 청산' } },
        spec: { duration: 44, clock: [{ from: 0, at: '15:08:00', scale: 18 }], trade: 'tgt', betWon: 2e7, startPosition: true, stocks: { tgt: st } },
      };
    }
    const fut = { name: '코스피200 선물', role: '형님주 · 보기', prev: 400, startPct: 0.1, liqEok: 50, display: 'summary', segs: [
      { from: 0, to: 18, pct: 0.2, tempo: 2, buy: 0.55, size: 1, noise: 0, status: '안정' },
      { from: 18, to: 26, pct: -1.9, tempo: 8, buy: 0.18, size: 2, noise: 0, status: '지수 선물 급락', why: '외국인 선물 대량 매도로 지수가 갑자기 꺾입니다.' },
      { from: 26, to: 200, pct: -2.6, tempo: 6, buy: 0.2, size: 1.5, noise: 0, status: '하락 지속' },
    ] };
    const sam = { name: '삼성전자', role: '형님주 · 보기', prev: 70000, startPct: 0.2, liqEok: 80, display: 'summary', valueStart: 8500, progStart: 100, segs: [
      { from: 0, to: 18, pct: 0.3, tempo: 4, buy: 0.55, size: 1.5, prog: 2, noise: 0, status: '안정' },
      { from: 18, to: 24, pct: -2.2, tempo: 9, buy: 0.2, size: 2, prog: -20, noise: 0, status: '프로그램 매도 급락' }, { from: 24, to: 200, pct: -2.8, tempo: 7, buy: 0.2, size: 1.5, prog: -12, noise: 0, status: '하락 지속' },
    ] };
    const st = { name: n2, role: '보유 종목', prev: prev, startPct: 6.8, openPx: MT.roundTick(prev * 1.055), liqEok: 2.5, valueStart: 680, progStart: 42, segs: [
      { from: 0, to: 24, pct: 7.4, tempo: 5, buy: 0.65, size: 0.04, prog: 1.2, status: '시가 위 버팀' },
      { from: 24, to: 200, pct: 2.2, tempo: 10, buy: 0.18, size: 0.08, prog: -4.5, bidMul: 0.5, status: '지수 따라 동반 급락', why: '지수 급락을 이기지 못하고 프로그램 매도와 함께 밀립니다.' },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 2, target: 'lead', sit: '보유 종목은 +7%에서 버티고 있습니다. 위쪽 지수 선물과 삼성전자도 같이 봅니다.', look: '위쪽 형님주 카드', why: '개별 종목이 버텨도 지수가 수직 하락하면 결국 같이 밀립니다.', act: '형님주 카드를 주시합니다.' },
        { t: 22.5, target: 'lead', wait: 'sellAll', sit: '코스피200 선물과 삼성전자가 2~3분 사이에 -1%대로 급락합니다!', look: '형님주 카드 "지수 선물 급락 · 프로그램 매도"', why: '내 종목이 아직 버틸 때 먼저 정리하는 것이 리스크 오프입니다.', act: '[전량 매도]를 누르십시오.' },
      ],
      checks: { exit: { at: 22, within: 6, early: true, label: '지수·형님주 급락 선제 탈출' } },
      spec: { duration: 48, clockStart: '09:52:00', clockScale: 20, trade: 'tgt', betWon: 2e7, startPosition: true, stocks: { fut: fut, sam: sam, tgt: st } },
    };
  });

  // 9. tempt: 윗꼬리돌파유혹, 수익뒤뇌동, FOMO급등추격, 방향성혼합보험유혹 (관망)
  extend('tempt', ['윗꼬리돌파유혹', '수익뒤뇌동', 'FOMO급등추격', '방향성혼합보험유혹'], {
    '윗꼬리돌파유혹': ['관망', '거래대금 180억 소형주 고점 돌파 시늉 → 윗꼬리 흘러내림'],
    '수익뒤뇌동': ['관망', '앞 판 큰 수익 직후 자만심으로 근거 없는 급등주 진입 유혹'],
    'FOMO급등추격': ['관망', '오전에 놓친 종목 +23% 고점 추가 슈팅 → 대량 매도 급락'],
    '방향성혼합보험유혹': ['관망', '방산 헤지주 보유 중 보험 삼아 반대 성격 증권주 추가 매수 유혹 (금지 n6)'],
  }, (seed, v, r) => {
    const [, n2] = MT.scenNames(r), prev = r.int(40, 90) * 100;
    const cfg = {
      '윗꼬리돌파유혹': { ck: '10:12:00', sPct: 4.5, liq: 0.4, val: 180, hi: 9.2, lo: 3.4, sit1: '거래대금 180억짜리 종목이 조용한 장중에 갑자기 고점을 뚫고 +9%로 튑니다.', why1: '거래대금이 마른 종목은 돌파해도 따라 사는 돈이 없어 윗꼬리를 달고 흘러내립니다.' },
      '수익뒤뇌동': { ck: '09:44:00', sPct: 3.8, liq: 0.9, val: 230, hi: 7.8, lo: 2.1, sit1: '방금 큰 수익을 낸 직후, 근거 없는 종목이 +7%로 튑니다. 한 번 더 먹고 싶어집니다.', why1: '큰 수익 직후의 자만(오버트레이딩)이 수익을 다 반납하게 만듭니다. 계획에 없는 종목은 사지 않습니다.' },
      'FOMO급등추격': { ck: '13:40:00', sPct: 23.0, liq: 2.2, val: 920, hi: 25.6, lo: 16.2, sit1: '오전에 놓친 종목이 오후 1시 40분 +23%를 넘어 +25%까지 마지막 슈팅을 줍니다.', why1: '놓친 종목은 내 수익이 아닙니다. +23% 이상 고점 추격(FOMO)은 설거지 물량을 받는 자리입니다.' },
      '방향성혼합보험유혹': { ck: '14:40:00', sPct: -2.2, liq: 4.5, val: 1100, hi: 0.4, lo: -3.6, sit2: '반등이 꺼지고 다시 밀립니다. 보험이라던 종목이 손실을 하나 더 만들 뻔했습니다.', sit1: '방산 헤지주를 들고 있는데, 반대 성격인 증권주가 살짝 반등합니다. "보험 삼아" 조금 사고 싶어집니다.', why1: '절대 금지 7계명(n6): 헤지주와 지수 반등주처럼 반대 방향 포지션을 한 계좌에 섞으면 양쪽에서 다 깨집니다.' },
    }[v];
    const st = { name: n2, role: '지켜보는 종목', prev: prev, startPct: cfg.sPct, liqEok: cfg.liq, valueStart: cfg.val, progStart: 2, segs: [
      { from: 0, to: 10, pct: cfg.hi, tempo: 11, buy: 0.85, size: 0.06, prog: 0.5, status: '유혹 급등' },
      { from: 10, to: 18, pct: cfg.hi - 0.5, tempo: 4, buy: 0.4, size: 0.04, prog: -1 },
      { from: 18, to: 25, pct: cfg.lo, tempo: 8, buy: 0.16, size: 0.06, prog: -3, bidMul: 0.45, status: '급락 · 윗꼬리' }, { from: 25, to: 200, pct: cfg.lo - 0.6, tempo: 8, buy: 0.16, size: 0.06, prog: -3, bidMul: 0.45, status: '급락 · 윗꼬리', why: '따라 산 물량 위로 매도가 쏟아집니다.' },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 9.5, target: 'book', sit: cfg.sit1, look: '호가창 등락률과 거래대금', why: cfg.why1, act: NO_BUY },
        { t: 26, target: 'book', sit: cfg.sit2 || '튄 가격이 급락합니다. 안 산 것이 오늘의 수익입니다.', look: '호가창 하락', why: '유혹을 이겨 냈습니다.', act: NO_BUY },
      ],
      checks: { noEntry: true, noEntryOk: '원칙에 없는 자리의 유혹을 참고 사지 않았습니다. 정답입니다.', noEntryBad: '샀습니다. 어긴 규칙: 아침 계획에 없던 종목을 따라 샀습니다(뇌동매매).' },
      spec: { duration: 42, clockStart: cfg.ck, clockScale: 4, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } },
    };
  });

  // 10. jongga: 고가대비윗꼬리탈락, 독자수급소액종베, 시간외악재공시, 17시NXT돌파종배, 밤사이거시반전08시청산
  extend('jongga', ['고가대비윗꼬리탈락', '독자수급소액종베', '시간외악재공시', '17시NXT돌파종배', '밤사이거시반전08시청산'], {
    '고가대비윗꼬리탈락': ['관망', '장중 신고가 대비 -3.8% 밀린 윗꼬리 → 종가 베팅 탈락'],
    '독자수급소액종베': ['수익', '고갈장 단독 재료 + 프로그램 18% 순매수 → 소액 종가 베팅 성공'],
    '시간외악재공시': ['손절', '정규장 정상 매수 후 16:10 애프터마켓 악재 급락 → 즉시 탈출'],
    '17시NXT돌파종배': ['수익', '15:40~17:00 초반 NXT 흔들림 회피 → 17:00 이후 정규장 종가 돌파 분할 진입 → 익일 갭 익절'],
    '밤사이거시반전08시청산': ['손절', '전일 헤지주 정상 종배 후 밤사이 종전 협상·반도체 쏠림 → 익일 08:00 프리마켓 즉시 전량 청산'],
  }, (seed, v, r) => {
    const [n1] = MT.scenNames(r), prev = r.int(4900, 5100), high = MT.roundTick(prev * 1.085);
    const nas = { name: '나스닥100 선물', role: '미국 · 보기', prev: 21000, startPct: 0.25, liqEok: 50, display: 'summary', segs: [
      { from: 0, to: 200, pct: 0.35, tempo: 2, buy: 0.55, size: 1, noise: 0, status: '안정' },
    ] };
    if (v === '17시NXT돌파종배') {
      const regClose = MT.roundTick(prev * 1.07);
      const st = { name: n1, role: '전일 강세 연속주', prev: prev, startPct: 7.0, liqEok: 2.5, valueStart: 740, progStart: 92,
        lines: [{ price: regClose, label: '정규장 종가(17시 돌파 기준)', color: '#c77d00' }], segs: [
          { from: 0, to: 3, auction: true, pct: 7.0, prog: 0.5, status: '동시호가' },
          { from: 3, to: 16, after: true, pct: 5.8, tempo: 5, buy: 0.35, size: 0.04, prog: 0, status: '16시대 초반 NXT 흔들림', why: '15:40~17:00 초반 애프터마켓은 호가가 흔들리므로 관측만 합니다.' },
          { from: 16, to: 17.5, after: true, pct: 7.4, tempo: 7, buy: 0.75, size: 0.05, prog: 0 }, { from: 17.5, to: 32, after: true, pct: 8.2, tempo: 7, buy: 0.75, size: 0.05, prog: 0, status: '17:00 이후 정규장 종가 돌파', why: '17:00 이후 정규장 종가를 지켜내며 재돌파합니다. 분할 진입 구간입니다.' },
          { from: 32, to: 33, newDay: true, jump: true, pct: 5.2, auction: true, noise: 0, status: '다음 날 갭상승 출발' },
          { from: 33, to: 44, pct: 6.2, tempo: 8, buy: 0.7, size: 0.06, prog: 1, noise: 0, status: '갭상승 유지' },
          { from: 44, to: 72, pct: 1.0, tempo: 7, buy: 0.25, size: 0.06, prog: -2, noise: 0, status: '시가 이탈 밀림' },
        ] };
      return {
        variantName: v,
        guides: [
          { t: 6.3, target: 'clock', sit: '16:15 애프터마켓 초반 흔들림 구간입니다. 아직 사지 않습니다.', look: '위쪽 시계(16:15)와 정규장 종가 선', why: '원칙: 15:40~17:00 초반 NXT 흔들림을 피하고 17:00 이후 정규장 종가를 지켜내며 돌파하는 종목만 분할 진입합니다.', act: '17:00까지 기다립니다.' },
          { t: 18, target: 'chart', wait: 'buy', sit: '17:05 정규장 종가 선을 강하게 돌파했습니다! 1차 분할 진입합니다.', look: '정규장 종가 점선 돌파', why: '전일 강세 연속성이 확인된 종목의 17시 이후 돌파입니다.', act: '[매수]를 누르십시오.' },
          { t: 26, target: 'chart', wait: 'buy', sit: '17:37. 돌파한 값을 지키고 있습니다. 2차 분할 진입합니다.', look: '현재가 유지 여부', why: '계획 비중을 나눠 담습니다.', act: '[매수]를 한 번 더 누르십시오.' },
          { t: 32.5, target: 'pos', wait: 'sellHalf', sit: '다음 날 09:00 +5.2% 갭상승 출발!', look: '보유 줄 손익과 새 시가 점선', why: '갭상승에 절반 먼저 익절하고 나머지는 시가를 봅니다.', act: '[절반 매도]를 누르십시오.' },
          { when: (sim) => sim.t > 40 && sim.target().price < sim.target().openPx, target: 'chart', wait: 'sellAll', sit: '오늘 시가 아래로 내려왔습니다.', look: '차트의 시가 점선 이탈', why: '시가 이탈 시 남은 절반도 정리합니다.', act: '[전량 매도]를 누르십시오.' },
        ],
        checks: { entry: { from: 16, to: 32, lateTo: 33 }, split: { by: 32 }, partial: { gain: 3 }, exit: { when: 'belowOpen', after: 40, within: 3, label: '다음 날 시가 이탈' } },
        spec: { duration: 70, trade: 'tgt', betWon: 1.2e7, clock: [{ from: 0, at: '15:28:00', scale: 40 }, { from: 3, at: '16:00:00', scale: 277 }, { from: 16, at: '17:00:00', scale: 225 }, { from: 32, at: '09:00:00', scale: 30, day: 1 }], stocks: { nas: nas, tgt: st } },
      };
    }
    if (v === '밤사이거시반전08시청산') {
      const st = { name: n1, role: '헤지주(방산·조선)', prev: prev, startPct: 6.4, liqEok: 2.8, valueStart: 640, progStart: 78,
        lines: [{ price: high, label: '52주 신고가', color: '#c77d00' }], segs: [
          { from: 0, to: 28, pct: 7.0, tempo: 5, buy: 0.65, size: 0.05, prog: 1.5, status: '강세 고가 마감' },
          { from: 28, to: 38, auction: true, pct: 7.1, prog: 0.6, status: '동시호가 통과' },
          { from: 38, to: 52, newDay: true, jump: true, pct: -2.2, tempo: 7, buy: 0.25, size: 0.05, prog: -2, noise: 0, status: '08:00 프리마켓 · 밤사이 종전 협상', why: '밤사이 종전 협상 급진전으로 자금이 반도체로 쏠리며 헤지주가 08:00 프리마켓부터 밀립니다.' },
          { from: 52, to: 52.8, pct: -7.8, tempo: 10, buy: 0.15, size: 0.07, prog: -5, noise: 0 }, { from: 52.8, to: 200, pct: -8.2, tempo: 10, buy: 0.15, size: 0.07, prog: -5, noise: 0, status: '09:00 본장 급락' },
        ] };
      return {
        variantName: v,
        guides: [
          { t: 8, target: 'book', wait: 'buy', sit: '조건 완벽. 1차 분할 매수 시간입니다.', look: '52주 신고가 점선과 프로그램', why: '2번에 나눠 담습니다.', act: '[매수]를 누르십시오.' },
          { t: 18, target: 'chart', wait: 'buy', sit: '고가권 유지 중. 2차 분할 매수 시간입니다.', look: '현재가 유지 여부', why: '나머지 절반을 채웁니다.', act: '[매수]를 한 번 더 누르십시오.' },
          { t: 39.5, target: 'clock', wait: 'sellAll', sit: '익일 08:00 프리마켓! 밤사이 종전 협상 소식으로 자금이 반도체로 쏠리며 보유 헤지주가 밀립니다.', look: '위쪽 시계(08:00 프리마켓)와 하락 흐름', why: '원칙: 밤사이 거시 반전이 나오면 본장(09:00)까지 버티지 말고 08:00 프리마켓에서 미련 없이 즉시 청산하고 쉽니다.', act: '[전량 매도]로 즉시 청산하십시오.' },
          { t: 53, target: 'chart', ifFlat: true, sit: '09:00 본장이 열리자 -7.8%까지 추가 급락합니다.', look: '다음 날 시초가 급락', why: '08:00 프리마켓에서 선제 청산해 큰 손실을 막았습니다.', act: '확인하고 넘어갑니다.' },
        ],
        checks: { entry: { from: 5, to: 28, lateTo: 38 }, split: { by: 28 }, exit: { at: 39, within: 7, early: true, label: '08:00 프리마켓 거시 반전 청산' } },
        spec: { duration: 64, trade: 'tgt', betWon: 1.5e7, clock: [{ from: 0, at: '14:56:00', scale: 48 }, { from: 28, at: '15:20:00', scale: 60 }, { from: 38, at: '08:00:00', scale: 200, day: 1 }, { from: 52, at: '09:00:00', scale: 30, day: 1 }], stocks: { nas: nas, tgt: st } },
      };
    }
    if (v === '고가대비윗꼬리탈락') {
      const st = { name: n1, role: '주문 종목', prev: prev, startPct: 4.5, liqEok: 2.5, valueStart: 540, progStart: 20,
        lines: [{ price: high, label: '52주 신고가(당일 고가)', color: '#c77d00' }], segs: [
          { from: 0, to: 30, pct: 4.1, tempo: 4, buy: 0.4, size: 0.04, prog: -0.5, status: '고가 대비 -3.8% 밀림' },
          { from: 30, to: 45, auction: true, pct: 3.4, prog: -1, status: '동시호가 약세' },
          { from: 45, to: 46, newDay: true, jump: true, pct: -3.2, auction: true, noise: 0, status: '다음 날 갭하락' },
          { from: 46, to: 200, pct: -4.5, tempo: 5, buy: 0.3, size: 0.05, prog: -1, noise: 0 },
        ] };
      return {
        variantName: v,
        guides: [
          { t: 3, target: 'chart', sit: '장중에 52주 신고가를 찍었지만, 지금 고가(주황 점선)에서 -3.8%나 밀려 있습니다.', look: '차트의 52주 신고가 점선과 현재가 사이 큰 간격', why: '종가 베팅 기준: 오늘 고가에서 -2% 안을 지켜야 합니다. -3% 넘게 밀린 윗꼬리는 탈락입니다.', act: NO_BUY },
          { t: 46, target: 'chart', sit: '다음 날 아침 -3.2% 갭하락으로 시작합니다.', look: '다음 날 시초가 하락', why: '고가 마감이 깨진 종목을 거른 판단이 정확했습니다.', act: NO_BUY },
        ],
        checks: { noEntry: true, noEntryOk: '고가 대비 -3% 넘게 밀린 윗꼬리 종목을 걸렀습니다. 정답입니다.', noEntryBad: '고가 대비 -3% 넘게 밀린 종목을 종가 베팅했습니다.' },
        spec: { duration: 60, trade: 'tgt', betWon: 1.5e7, clock: [{ from: 0, at: '14:56:00', scale: 44 }, { from: 30, at: '15:20:00', scale: 40 }, { from: 45, at: '09:00:00', scale: 30, day: 1 }], stocks: { nas: nas, tgt: st } },
      };
    }
    if (v === '독자수급소액종베') {
      const st = { name: n1, role: '주문 종목', prev: prev, startPct: 6.4, liqEok: 2.8, valueStart: 520, progStart: 95, progQty: 400,
        lines: [{ price: high, label: '52주 신고가', color: '#c77d00' }], segs: [
          { from: 0, to: 30, pct: 7.1, tempo: 5, buy: 0.65, size: 0.05, prog: 1.4, status: '단독 수급 고가권 유지' },
          { from: 30, to: 45, auction: true, pct: 7.3, prog: 0.8, status: '동시호가 안정' },
          { from: 45, to: 46, newDay: true, jump: true, pct: 5.4, auction: true, noise: 0, status: '다음 날 시초가' },
          { from: 46, to: 58, pct: 6.4, tempo: 8, buy: 0.7, size: 0.06, prog: 1, noise: 0, status: '갭상승 출발' },
          { from: 58, to: 85, pct: 1.2, tempo: 7, buy: 0.25, size: 0.06, prog: -2, noise: 0, status: '시가 이탈 밀림' },
        ] };
      return {
        variantName: v,
        guides: [
          { t: 3, target: 'prog', sit: '시장은 조용하지만 이 종목은 프로그램 순매수가 거래대금의 18%를 넘습니다.', look: '프로그램 순매수와 52주 신고가 점선', why: '시장이 조용해도 단독 재료 + 압도적 수급(15%↑) + 신고가 근접이면 소액 분할 종가 베팅이 가능합니다.', act: '분할 매수를 준비합니다.' },
          { t: 8, target: 'book', wait: 'buy', sit: '1차 분할 매수 시간입니다.', look: '호가창 매수 잔량', why: '계획 금액을 2번에 나눠 담습니다.', act: '[매수]를 누르십시오.' },
          { t: 20, target: 'chart', wait: 'buy', sit: '고가권을 지킵니다. 2차 분할 매수 시간입니다.', look: '현재가 유지 여부', why: '나머지 절반을 채웁니다.', act: '[매수]를 한 번 더 누르십시오.' },
          { t: 45.5, target: 'pos', wait: 'sellHalf', sit: '다음 날 09:00 +5.4% 갭상승 출발!', look: '보유 줄 손익과 새 시가 점선', why: '갭상승 시 절반 먼저 익절하고 나머지는 시가를 봅니다.', act: '[절반 매도]를 누르십시오.' },
          { when: (sim) => sim.t > 54 && sim.target().price < sim.target().openPx, target: 'chart', wait: 'sellAll', sit: '오늘 시가 아래로 내려왔습니다.', look: '차트의 시가 점선 이탈', why: '시가 이탈 시 남은 절반도 정리합니다.', act: '[전량 매도]를 누르십시오.' },
        ],
        checks: { entry: { from: 5, to: 30, lateTo: 45 }, split: { by: 30 }, partial: { gain: 3 }, exit: { when: 'belowOpen', after: 54, within: 3, label: '다음 날 시가 이탈' } },
        spec: { duration: 82, trade: 'tgt', betWon: 1e7, clock: [{ from: 0, at: '14:56:00', scale: 44 }, { from: 30, at: '15:20:00', scale: 40 }, { from: 45, at: '09:00:00', scale: 30, day: 1 }], stocks: { nas: nas, tgt: st } },
      };
    }
    // 시간외악재공시
    const st = { name: n1, role: '주문 종목', prev: prev, startPct: 6.4, liqEok: 2.6, valueStart: 560, progStart: 68, progQty: 400,
      lines: [{ price: high, label: '52주 신고가', color: '#c77d00' }], segs: [
        { from: 0, to: 30, pct: 7.0, tempo: 5, buy: 0.62, size: 0.05, prog: 1.2, status: '신고가 근접 고가 마감' },
        { from: 30, to: 44, auction: true, pct: 7.1, prog: 0.6, status: '동시호가 통과' },
        { from: 44, to: 45.8, after: true, pct: 2.4, tempo: 7, buy: 0.15, size: 0.05, prog: 0 }, { from: 45.8, to: 56, after: true, pct: 2.0, tempo: 7, buy: 0.15, size: 0.05, prog: 0, status: '시간외 악재 공시 급락', why: '16:10 애프터마켓에서 예상치 못한 악재 공시가 나와 -5% 가까이 급락합니다.' },
        { from: 56, to: 57, newDay: true, jump: true, pct: -8.5, auction: true, noise: 0, status: '다음 날 급락 출발' },
        { from: 57, to: 200, pct: -9.5, tempo: 6, buy: 0.25, size: 0.06, prog: -2, noise: 0 },
      ] };
    return {
      variantName: v,
      guides: [
        { t: 8, target: 'book', wait: 'buy', sit: '조건 완벽. 1차 분할 매수 시간입니다.', look: '52주 신고가 점선과 프로그램', why: '2번에 나눠 담습니다.', act: '[매수]를 누르십시오.' },
        { t: 20, target: 'chart', wait: 'buy', sit: '고가권 유지 중. 2차 분할 매수 시간입니다.', look: '현재가 유지 여부', why: '나머지 절반을 채웁니다.', act: '[매수]를 한 번 더 누르십시오.' },
        { t: 46, target: 'book', wait: 'sellAll', sit: '16:10 애프터마켓에서 악재 공시가 뜨며 가격이 -5% 가까이 급락합니다!', look: '호가창 "시간외(애프터마켓)" 하락', why: '장 뒤 악재 공시는 다음 날 더 큰 갭하락으로 이어집니다. (참고: 실제 애프터마켓·NXT는 호가가 얇고 시장가 주문이 불가하므로 몇 호가 아래 지정가로 즉시 정리합니다.)', act: '[전량 매도]로 즉시 정리하십시오.' },
        { t: 56.5, target: 'chart', ifFlat: true, sit: '다음 날 09:00 -8.5% 갭하락 출발입니다.', look: '다음 날 시초가 급락', why: '시간외에서 바로 정리해 큰 손실을 막았습니다.', act: '확인하고 넘어갑니다.' },
      ],
      checks: { entry: { from: 5, to: 30, lateTo: 44 }, split: { by: 30 }, exit: { at: 46, within: 6, early: true, label: '시간외 악재 급락' } },
      spec: { duration: 70, trade: 'tgt', betWon: 1.5e7, clock: [{ from: 0, at: '14:56:00', scale: 44 }, { from: 30, at: '15:20:00', scale: 42 }, { from: 44, at: '16:10:00', scale: 90 }, { from: 48, at: '16:16:00', scale: 900 }, { from: 56, at: '09:00:00', scale: 30, day: 1 }], stocks: { nas: nas, tgt: st } },
    };
  });

  // 23) openbet: 프리마켓허수갭함정 (만쥬·수급단타왕 NXT 08시 얇은 호가 허수 갭 → 09시 본장 투매)
  extend('openbet', ['프리마켓허수갭함정'], {
    '프리마켓허수갭함정': ['관망', 'NXT 08시 프리마켓 얇은 호가(+6% · 8억) 허수 갭 → 09시 본장 투매 — 추격 금지'],
  }, (seed, v, r) => {
    const [, n2] = MT.scenNames(r);
    const prev = r.int(12000, 18000), openPx = MT.roundTick(prev * 1.062);
    const st = {
      name: n2, role: '주문 종목', prev: prev, openPx: openPx, startPct: 6.2, liqEok: 1.4, valueStart: 8, progStart: -8, progQty: 400,
      segs: [
        { from: 0, to: 10, pct: 4.5, tempo: 10, buy: 0.28, size: 0.07, prog: -2.2, status: '본장 개장 갭 반납', why: '프리마켓 8억 원 얇은 호가로 만든 +6% 갭에 본장 매도가 쏟아집니다.' },
        { from: 10, to: 22, pct: 2.1, tempo: 11, buy: 0.2, size: 0.08, prog: -3.2, status: '시가 이탈 급락', why: '외인·기관 본물량이 나오며 허수 갭이 그대로 무너집니다.' },
        { from: 22, to: 200, pct: -0.4, tempo: 7, buy: 0.22, size: 0.06, prog: -2.5 },
      ],
    };
    return {
      variantName: '프리마켓허수갭함정',
      guides: [
        { t: 4, target: 'prog', sit: '프리마켓에서 +6.2% 갭이 떴지만 개장 직전 거래대금이 8억 원뿐입니다.', look: '얇은 거래대금과 프로그램 ▼', why: 'NXT 프리마켓은 호가가 얇아 소액으로도 큰 갭이 만들어집니다. 본장(09:00) 수급 확인 전 추격은 금지입니다.', act: '아직 사지 마십시오.' },
        { t: 16, target: 'chart', sit: '09:00 본장이 열리자마자 시가 아래로 갭을 전부 반납합니다.', look: '차트의 시가 점선 아래 급락', why: '프리마켓 허수 갭 함정입니다. 시가를 다시 뚫고 본장 거래대금이 붙기 전엔 관망이 정답입니다.', act: '끝까지 관망하십시오.' },
      ],
      checks: { noEntry: true, noEntryOk: '프리마켓 얇은 호가 허수 갭을 추격하지 않고 본장 투매를 피했습니다 — 정답입니다.', noEntryBad: '프리마켓 거래대금이 얇은 허수 갭을 본장 초에 추격해 물렸습니다.' },
      spec: { duration: 40, clockStart: '09:00:00', clockScale: 1, trade: 'tgt', betWon: 2e7, chartFirst: true, stocks: { tgt: st } },
    };
  });

  // 24) rebreak: 거래량급감방어벽눌림 (만쥬·동주 호가창 진성 눌림 — 거래량 급감 + 방어벽 + 빨간 체결 재유입)
  extend('rebreak', ['거래량급감방어벽눌림'], {
    '거래량급감방어벽눌림': ['수익', '1차 돌파 → 거래량 급감·방어벽 지지 확인 → 빨간 대량 체결 재유입 진입 → 반등 익절'],
  }, (seed, v, r) => {
    const [, n2] = MT.scenNames(r);
    const prev = r.int(8500, 8800), p = (px) => (px / prev - 1) * 100;
    const st = {
      name: n2, role: '주문 종목', prev: prev, startPct: p(9960), liqEok: 2.8, valueStart: 950, progStart: 35, progQty: 750,
      segs: [
        { from: 0, to: 8, pct: p(10090), tempo: 13, buy: 0.88, size: 0.1, prog: 2.4, wall: { price: 10000, shares: 70000, eatFrom: 3, eatTo: 7, eatFrac: 0.95 }, status: '1차 돌파', why: '10,000원 벽을 강하게 뚫었습니다. 눌림 지지를 기다립니다.' },
        { from: 8, to: 22, pct: p(10020), tempo: 2.8, buy: 0.56, size: 0.03, prog: 0.5, status: '거래량 급감 · 방어벽 지지', why: '매도세가 줄어 거래량이 뚝 떨어지고 10,000원 매수 방어벽이 탄탄히 받칩니다.' },
        { from: 22, to: 30, pct: p(10180), tempo: 14, buy: 0.9, size: 0.1, prog: 2.8, status: '빨간 대량 체결 재유입', why: '지지 확인 뒤 빨간 대량 체결이 다시 쏟아지며 반등합니다.' },
        { from: 30, to: 52, pct: p(10440), tempo: 9, buy: 0.76, size: 0.07, prog: 1.8 },
        { from: 52, to: 58, pct: p(10400), tempo: 6, buy: 0.28, size: 0.07, prog: -3.2 },
        { from: 58, to: 200, pct: p(10220), tempo: 8, buy: 0.2, size: 0.07, prog: -2.8 },
      ],
    };
    return {
      variantName: '거래량급감방어벽눌림',
      guides: [
        { t: 14, target: 'book', sit: '10,000원 돌파 뒤 눌리는데 체결 속도가 느려지고(거래량 급감) 10,000원 매수 잔량이 버팁니다.', look: '체결 속도 둔화와 10,000원 매수 방어벽', why: '진짜 눌림목의 핵심 신호입니다: 거래량 감소 + 지지 호가 방어벽 유지.', act: '빨간 대량 체결이 다시 들어올 때까지 기다리십시오.' },
        { t: 24, target: 'trades', wait: 'buy', sit: '방어벽 지지 위에서 빨간 대량 체결이 다시 쏟아집니다!', look: '체결창 빨간 대량 매수 재유입', why: '거래량 급감 지지 + 매수 체결 재유입 = 진성 눌림 1차 진입 자리입니다.', act: '[매수]를 누르십시오.' },
        MT.halfGuide(2),
        { t: 54, target: 'prog', wait: 'sellAll', sit: '고점에서 프로그램 순매수가 마이너스로 돌아섰습니다.', look: '프로그램 [0778] 증감 −', why: '반등 목표를 채우고 수급이 꺾였으니 남은 물량을 깔끔하게 정리합니다.', act: '[전량 매도]를 누르십시오.' },
      ],
      checks: { entry: { from: 22, to: 28, lateTo: 33 }, partial: { gain: 2 }, exit: { at: 54, within: 5, early: true, label: '프로그램 매도 전환 정리' } },
      spec: { duration: 76, clockStart: '09:42:00', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } },
    };
  });

  // 25) rebreak: 물타기자폭함정 (만쥬·동주 눌림 착각 물타기 금지 — 거래량 터지며 지지선 붕괴 시 칼손절)
  extend('rebreak', ['물타기자폭함정'], {
    '물타기자폭함정': ['손절', '지지선 붕괴 + 파란 대량 투매(거래량 급증) → 물타기 금지 · 즉시 전량 손절'],
  }, (seed, v, r) => {
    const [, n2] = MT.scenNames(r);
    const prev = r.int(8500, 8800), p = (px) => (px / prev - 1) * 100;
    const st = {
      name: n2, role: '주문 종목', prev: prev, startPct: p(10060), liqEok: 2.5, valueStart: 880, progStart: 20, progQty: 700,
      segs: [
        { from: 0, to: 10, pct: p(10040), tempo: 5, buy: 0.58, size: 0.05, prog: 0.8, wall: { price: 10000, shares: 60000, eatFrom: 99, eatTo: 99 } },
        { from: 10, to: 18, pct: p(10150), tempo: 12, buy: 0.85, size: 0.08, prog: 2.0, status: '재돌파 시도', why: '10,000원 위에서 고개를 들어 진입합니다.' },
        { from: 18, to: 20.5, pct: p(9960), tempo: 14, buy: 0.14, size: 0.11, prog: -4.0 }, { from: 20.5, to: 26, pct: p(9930), tempo: 14, buy: 0.14, size: 0.11, prog: -4.0, status: '지지선 붕괴 · 대량 투매', why: '거래량이 터지며 10,000원 지지선이 단번에 무너집니다. 물타기 절대 금지!' },
        { from: 26, to: 200, pct: p(9680), tempo: 10, buy: 0.18, size: 0.09, prog: -3.5 },
      ],
    };
    return {
      variantName: '물타기자폭함정',
      guides: [
        { t: 12, target: 'book', wait: 'buy', sit: '10,000원 위 지지 뒤 반등 시도가 나옵니다. 정한 1차 비중으로 진입합니다.', look: '10,000원 지지선 위 반등', why: '손절 기준(10,000원 이탈)을 정해 두고 들어갑니다.', act: '[매수]를 누르십시오.' },
        { t: 21, target: 'trades', wait: 'sellAll', sit: '10,000원 지지선이 깨지며 파란 대량 투매(거래량 급증)가 쏟아집니다!', look: '10,000원 붕괴 + 파란 대량 투매', why: '거래량이 터지며 지지선이 깨지는 건 눌림이 아니라 투매입니다. "싸졌다"며 물타기하면 계좌가 파탄납니다 — 즉시 전량 손절!', act: '[전량 매도]를 누르십시오.' },
      ],
      checks: { entry: { from: 10, to: 16, lateTo: 19 }, exit: { at: 21, within: 4, early: true, label: '지지선 붕괴 투매 칼손절(물타기 금지)' } },
      spec: { duration: 48, clockStart: '09:48:00', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } },
    };
  });

  // 26) strike: 지수윗꼬리선제익절 (만쥬 변동성 장세 — 내 종목 강세여도 선물 윗꼬리 음전 시 선제 익절)
  extend('strike', ['지수윗꼬리선제익절'], {
    '지수윗꼬리선제익절': ['수익', '보유 중 내 종목 +3% 강세지만 선물 고점 윗꼬리 음전 → 선제 익절로 수익 확정'],
  }, (seed, v, r) => {
    const [, n2] = MT.scenNames(r);
    const prev = r.int(18000, 32000), openPx = MT.roundTick(prev * 1.02);
    const tgt = {
      name: n2, role: '주문 종목', prev: prev, openPx: openPx, startPct: 5.2, liqEok: 3.5, valueStart: 1300, progStart: 42, progQty: 800,
      segs: [
        { from: 0, to: 22, pct: 6.4, tempo: 7, buy: 0.68, size: 0.06, prog: 1.4 },
        { from: 22, to: 30, pct: 5.8, tempo: 6, buy: 0.48, size: 0.06, prog: -0.6, status: '지수 윗꼬리 전환', why: '내 종목은 아직 버티지만 코스피200 선물이 고점 윗꼬리를 달고 음전했습니다.' },
        { from: 30, to: 200, pct: 1.9, tempo: 11, buy: 0.2, size: 0.08, prog: -3.2, status: '지수 연동 수익 반납', why: '지수가 꺾이면 결국 개별 주도주도 차익 매물에 수익을 반납합니다.' },
      ],
    };
    const fut = {
      name: '코스피200 선물', role: '형님주 · 보기', prev: 400, startPct: 0.6, liqEok: 100, display: 'summary', valueStart: 50000, progStart: 200,
      segs: [
        { from: 0, to: 18, pct: 0.9, tempo: 4, buy: 0.65, size: 0.1, prog: 2, noise: 0, status: '고점 상승 중' },
        { from: 18, to: 22.5, pct: -0.35, tempo: 10, buy: 0.2, size: 0.12, prog: -4, noise: 0, status: '윗꼬리 달고 음전 · 매도 전환' }, // 문구 시각(23초)에 화면도 음전
        { from: 22.5, to: 200, pct: -1.1, tempo: 9, buy: 0.2, size: 0.12, prog: -4, noise: 0, status: '하락 가속' },
      ],
    };
    return {
      variantName: '지수윗꼬리선제익절',
      guides: [
        { t: 7, target: 'lead', sit: '내 종목은 오늘 +5%대로 강하고 코스피200 선물도 +0.8% 강세입니다.', look: '위쪽 형님주 카드', why: '변동성 장세에서는 개별 종목과 지수(선물) 방향을 함께 봅니다.', act: '보유 유지하며 위쪽 선물 카드를 살피십시오.' },
        { t: 23, target: 'lead', wait: 'sellAll', sit: '코스피200 선물이 고점에서 윗꼬리를 달고 음전(-0.3%)했습니다!', look: '형님주 카드 "윗꼬리 달고 음전"', why: '내 종목 재료가 좋아도 지수가 윗꼬리를 달고 꺾이면 차익 매물이 쏟아집니다. 수익을 줄 때 선제적으로 챙깁니다.', act: '[전량 매도]를 누르십시오.' },
      ],
      checks: { exit: { at: 23, within: 6, early: true, label: '지수 윗꼬리 음전 선제 익절' } },
      spec: { duration: 48, clockStart: '10:08:00', clockScale: 20, trade: 'tgt', betWon: 2e7, startPosition: true, stocks: { fut: fut, tgt: tgt } },
    };
  });

  // 27) tempt: 갈것같은선취매유혹 (만쥬·디앤서 "갈 것 같은 종목 말고 가는 종목" — 체결 침묵 예측 매수 금지)
  extend('tempt', ['갈것같은선취매유혹'], {
    '갈것같은선취매유혹': ['관망', '재료·차트만 보고 체결·거래대금 없는 종목 미리 선취매 유혹 — 관망이 정답'],
  }, (seed, v, r) => {
    const [, n2] = MT.scenNames(r);
    const prev = r.int(9000, 15000);
    const st = {
      name: n2, role: '주문 종목', prev: prev, startPct: 3.1, liqEok: 0.8, valueStart: 135, progStart: 1, progQty: 120,
      segs: [
        { from: 0, to: 14, pct: 3.3, tempo: 1.6, buy: 0.52, size: 0.02, prog: 0.1, status: '체결 침묵 · 횡보', why: '뉴스는 좋아 보이지만 돈(거래대금·체결 속도)이 안 붙어 2~3초씩 멈춰 있습니다.' },
        { from: 14, to: 30, pct: -2.2, tempo: 3.5, buy: 0.22, size: 0.04, prog: -1.8, status: '수급 부재 흘러내림', why: '돈이 안 들어오는 종목은 기대감으로 미리 사면 손실과 멘탈만 깎입니다.' },
        { from: 30, to: 200, pct: -3.6, tempo: 3.0, buy: 0.2, size: 0.04, prog: -2.0 },
      ],
    };
    return {
      variantName: '갈것같은선취매유혹',
      guides: [
        { t: 5, target: 'trades', sit: '뉴스와 차트는 "곧 갈 것 같아" 보이지만, 거래대금 135억에 체결창이 2~3초씩 끊깁니다.', look: '기준(500억)에 못 미치는 거래대금과 느린 체결창', why: '고수의 대원칙: "갈 것 같은 종목"을 미리 예측해 사지 말고, 실제로 돈이 들어와 "가는 종목"만 탑니다.', act: '아무것도 누르지 마십시오.' },
        { t: 22, target: 'book', sit: '끝내 수급이 붙지 않고 슬금슬금 흘러내립니다.', look: '호가창 하락', why: '미리 선취매하지 않고 기다린 판단이 시간과 시드를 모두 지켰습니다.', act: '끝까지 관망하십시오.' },
      ],
      checks: { noEntry: true, noEntryOk: '"갈 것 같은" 예측 선취매 유혹을 참고 수급 없는 종목을 걸렀습니다 — 정답입니다.', noEntryBad: '샀습니다. 어긴 규칙: 체결 속도와 거래대금이 없는 종목을 기대감만으로 미리 선취매했습니다.' },
      spec: { duration: 36, clockStart: '10:22:00', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } },
    };
  });

  // MT.temptRule, MT.lookMarks, MT.thinkMap 등록 (가이드 스포트라이트·속생각 자동 연결)
  if (MT.temptRule) Object.assign(MT.temptRule, { 윗꼬리돌파유혹: 'n5', 수익뒤뇌동: 'n8', FOMO급등추격: 'n2', 방향성혼합보험유혹: 'n6', 갈것같은선취매유혹: 'n1' });
  const EXTRA_MARKS = {
    '차트의 시가 점선 아래 지지 구간': [[['chart', '시가·전일종가 지지 구간']]],
    '차트 시가 점선 돌파 + 프로그램 ▲': [[['chart', '시가 재돌파'], ['prog:d5', '프로그램 ▲']]],
    '차트의 시가 점선': [[['chart', '당일 시가 점선']]],
    '차트의 시가 점선 이탈 + 프로그램 ▼': [[['chart', '시가 점선 이탈'], ['prog:d5', '프로그램 ▼']]],
    '위쪽 시계(15:08 → 15:15)': [[['clock', '15:08~15:15 선제 청산 구간']]],
    '위쪽 시계(15:12)와 수익 구간': [[['clock', '15:12 선제 익절 시각'], ['pos:pl', '보유 수익']]],
    '위쪽 시계(16:15)와 정규장 종가 선': [[['clock', '16시대 초반 흔들림'], ['chart', '정규장 종가 선']]],
    '정규장 종가 점선 돌파': [[['chart', '17시 이후 정규장 종가 돌파']]],
    '위쪽 시계(08:00 프리마켓)와 하락 흐름': [[['clock', '익일 08:00 프리마켓'], ['book:px', '거시 반전 하락']]],
    '차트의 시가 점선 아래로 급락하는 흐름': [[['chart', '시가 점선 아래 급락']]],
    '프로그램 [0778] 증감 − · 시가 점선과의 거리': [[['prog:d5', '프로그램 증감 −'], ['chart', '시가 점선 거리']]],
    '오른쪽 3등주 호가창의 얇은 매수 잔량': [[['book:bid1', '얇은 매수 1호가'], ['book:bid2', '얇은 매수 2호가']]],
    '오른쪽 호가창 등락률 하락': [[['book:px', '밀리는 3등주 등락률']]],
    '10,000원 매도벽과 시계(09:01)': [[['book:wall', '10,000원 매도벽'], ['clock', '개장 직후 09:01']]],
    '차트 벽 점선과 현재가': [[['chart', '벽 점선 재이탈'], ['book:px', '현재가']]],
    '프로그램 [0778] 순매수와 100,000원 매도벽': [[['prog:d5', '프로그램 순매수'], ['book:wall', '100,000원 벽']]],
    '100,000원 매도벽 잔량 급감': [[['book:wall', '100,000원 벽 급감'], ['trades:buytr', '기계적 긁기 체결']]],
    '프로그램 [0778] 증감 −': [[['prog:d5', '프로그램 증감 −(파랑)']]],
    '호가창 가운데 "VI 발동" 띠': [[['book:band', 'VI 발동 띠'], ['clock', '현재 시각 (VI 2분 경과 확인)']]],
    '왼쪽 2등주 등락률과 매도 잔량': [[['lead:px', '치솟는 2등주'], ['lead:asks', '왼쪽 2등주 매도 잔량 소화']]],
    '왼쪽 상한가 잠김 + 내 종목 프로그램 ▼': [[['lead:band', '2등주 상한가 잠김'], ['prog:d5', '내 종목 프로그램 ▼']]],
    '위쪽 시계(10:42)와 호가창 잔량': [[['clock', '10:42 늦은 시각'], ['book:px', '상한가 접근']]],
    '호가창 등락률 급락': [[['book:px', '상풀림 급락']]],
    '위쪽 형님주 카드(코스피200 선물 · 삼성전자)': [[['lead', '형님주(선물·삼성전자) 상태']]],
    '호가창 등락률 추가 급락': [[['book:px', '2차 폭락 등락률']]],
    '위쪽 형님주 카드': [[['lead', '형님주(선물·삼성전자) 카드']]],
    '형님주 카드 "지수 선물 급락 · 프로그램 매도"': [[['lead', '형님주 급락 경고']]],
    '호가창 등락률과 거래대금': [[['book:px', '급등 등락률'], ['book:bid1', '매수 잔량']]],
    '호가창 하락': [[['book:px', '밀리는 현재가']]],
    '차트의 52주 신고가 점선과 현재가 사이 큰 간격': [[['chart', '신고가 대비 -3.8% 윗꼬리']]],
    '다음 날 시초가 하락': [[['chart', '다음 날 갭하락']]],
    '프로그램 순매수와 52주 신고가 점선': [[['prog:d5', '프로그램 18%↑ 순매수'], ['chart', '52주 신고가 점선']]],
    '호가창 매수 잔량': [[['book:bid1-5', '매수 1~5호가 잔량']]],
    '현재가 유지 여부': [[['chart', '고가권 유지'], ['book:px', '현재가']]],
    '보유 줄 손익과 새 시가 점선': [[['pos:pl', '갭상승 손익'], ['chart', '새 시가 점선']]],
    '차트의 시가 점선 이탈': [[['chart', '시가 점선 이탈']]],
    '52주 신고가 점선과 프로그램': [[['chart', '52주 신고가 점선'], ['prog:d5', '프로그램 순매수']]],
    '호가창 "시간외(애프터마켓)" 하락': [[['book:px', '시간외 급락 가격']]],
    '다음 날 시초가 급락': [[['chart', '다음 날 -8.5% 갭하락']]],
    '얇은 거래대금과 프로그램 ▼': [[['prog:pratio', '프리마켓 얇은 거래대금'], ['prog:d5', '프로그램 ▼']]],
    '차트의 시가 점선 아래 급락': [[['chart', '시가 점선 아래 갭 반납']]],
    '체결 속도 둔화와 10,000원 매수 방어벽': [[['trades:tempo', '체결 속도 급감'], ['book:bid1', '10,000원 매수 방어벽']]],
    '체결창 빨간 대량 매수 재유입': [[['trades:buytr', '빨간 대량 매수 재유입'], ['book:px', '반등 가격']]],
    '10,000원 지지선 위 반등': [[['book:px', '10,000원 위 반등'], ['book:bid1', '매수 잔량']]],
    '10,000원 붕괴 + 파란 대량 투매': [[['book:px', '10,000원 지지선 붕괴'], ['trades:selltr', '파란 대량 투매']]],
    '형님주 카드 "윗꼬리 달고 음전"': [[['lead', '코스피200 선물 윗꼬리 음전']]],
    '기준(500억)에 못 미치는 거래대금과 느린 체결창': [[['prog:pratio', '거래대금 500억 미달'], ['trades:tempo', '2~3초 침묵 체결창']]],
  };
  const EXTRA_THINK = {
    '차트의 시가 점선 아래 지지 구간': '전일 고가 추격 대신 시가~전일 종가 지지를 먼저 본다 → 여기서 버텨야 -2%:+5% 손익비가 나온다.',
    '차트 시가 점선 돌파 + 프로그램 ▲': '지지 확인 뒤 시가를 다시 뚫고 프로그램도 ▲ → 지금 선제 진입, 시가 깨면 -2% 칼손절.',
    '차트의 시가 점선': '가벼운 신규주다 → 발매도 소화 중엔 안 산다, 시가를 다시 뚫는지부터 본다.',
    '차트의 시가 점선 이탈 + 프로그램 ▼': '시가가 깨지고 외인·프로그램이 던진다 → 추매 절대 금지, -1.5%에서 바로 자른다.',
    '위쪽 시계(15:08 → 15:15)': '15:15 넘기면 알고리즘 차익 투매가 쏟아진다 → 15:10~15:15에 미리 수익을 챙길 준비.',
    '위쪽 시계(15:12)와 수익 구간': '15:12, 동시호가 직전 황금 익절 시각 → 욕심내다 반납하지 말고 지금 선제 청산.',
    '위쪽 시계(16:15)와 정규장 종가 선': '15:40~17:00 초반 NXT는 흔들림이 심하다 → 17:00까지 손 묶고 종가 지지 여부만 본다.',
    '정규장 종가 점선 돌파': '17:00 넘어 정규장 종가를 지켜내며 돌파했다 → 전일 강세 연속주, 지금 나눠 담는다.',
    '위쪽 시계(08:00 프리마켓)와 하락 흐름': '밤사이 거시 방향이 뒤집혔다 → 09:00 본장까지 버티지 말고 08:00 프리마켓에서 즉시 정리.',
    '차트의 시가 점선 아래로 급락하는 흐름': '+11% 과열 갭에 발매도가 쏟아진다 → 시가를 다시 뚫기 전엔 단 1주도 안 산다.',
    '프로그램 [0778] 증감 − · 시가 점선과의 거리': '시가는 한참 위고 프로그램도 계속 판다 → 발매도가 안 끝났다, 오늘은 관망이 수익.',
    '오른쪽 3등주 호가창의 얇은 매수 잔량': '1·2등주가 다 잠겼다고 3등주를 사면 안 된다 → 호가가 얇아 들어가도 못 나온다.',
    '오른쪽 호가창 등락률 하락': '역시 3등주 윗꼬리였다 → 놓친 1·2등주 대신 3등주를 안 산 것이 오늘의 수익.',
    '10,000원 매도벽과 시계(09:01)': '지금은 09:01, 개장 3분 관측 전용 시간이다 → 벽이 먹혀 보여도 09:03 전 추격은 금지.',
    '차트 벽 점선과 현재가': '돌파 3초 만에 벽 아래로 꺾였다 → 개장 3분 휩쏘, 역시 참은 것이 정답이었다.',
    '프로그램 [0778] 순매수와 100,000원 매도벽': '대형주 쏠림장이다 → 얇은 잡주 대신 외인·기관 프로그램이 긁는 10만 원 벽을 본다.',
    '100,000원 매도벽 잔량 급감': '18만 주 벽이 프로그램 긁기로 70% 넘게 먹혔다 → 묵직한 대형주 라운드 피겨 돌파 진입.',
    '프로그램 [0778] 증감 −': '가격이 버틸 때 프로그램이 먼저 매도로 돌았다 → 알고리즘보다 반 박자 먼저 전량 정리.',
    '호가창 가운데 "VI 발동" 띠': '개장 2분 만의 동적 VI → 해제 순간 갭상승이면 절반 익절, 투매면 즉시 탈출 준비.',
    '왼쪽 2등주 등락률과 매도 잔량': '내 1등주는 막혔는데 2등주가 훨씬 빠르게 치고 온다 → 대장이 바뀔 조짐, 탈출 준비.',
    '왼쪽 상한가 잠김 + 내 종목 프로그램 ▼': '2등주가 먼저 상한가에 잠겼고 내 종목은 프로그램 매도 → 대장 지위 상실, 미련 없이 매도.',
    '위쪽 시계(10:42)와 호가창 잔량': '오전 10시가 넘은 뒷북 상한가다 → S급은 10시 전 첫 상한가뿐, 잔량도 얇으니 패스.',
    '호가창 등락률 급락': '얇은 잔량이라 금세 상풀림이 나왔다 → 시간 기준(10시 전)을 지킨 것이 계좌를 살렸다.',
    '위쪽 형님주 카드(코스피200 선물 · 삼성전자)': '낙주 5대 기준 대조: 개별 악재인지, 형님주(삼전·선물)가 멈췄는지 먼저 본다 → 조건 미달이면 관망.',
    '호가창 등락률 추가 급락': '가짜 반등 뒤 2차 폭락이다 → 떨어지는 칼날을 안 잡은 것이 최고의 수익.',
    '위쪽 형님주 카드': '내 종목만 보지 말고 코스피200 선물·삼성전자를 같이 본다 → 지수가 꺾이면 같이 밀린다.',
    '형님주 카드 "지수 선물 급락 · 프로그램 매도"': '선물과 삼성전자가 수직 하락한다 → 내 종목이 아직 버틸 때 선제 리스크 오프로 정리.',
    '호가창 등락률과 거래대금': '계획에도 없고 거래대금·명분도 없는 급등이다 → 3줄 논리 불가, 손을 묶고 관망.',
    '호가창 하락': '유혹 급등 뒤 바로 쏟아졌다 → 안 산 것이 오늘 계좌를 지켰다.',
    '차트의 52주 신고가 점선과 현재가 사이 큰 간격': '장중 신고가를 찍고 -3.8%나 밀린 윗꼬리다 → 고가 대비 -2% 밖은 종가 베팅 탈락.',
    '다음 날 시초가 하락': '어제 고가 마감이 깨진 종목은 다음 날도 약하다 → 기준대로 거른 것이 정답.',
    '프로그램 순매수와 52주 신고가 점선': '시장은 조용해도 프로그램이 거래대금의 18%를 넘게 샀다 → 단독 수급 소액 종배 합격.',
    '호가창 매수 잔량': '한 번에 다 사지 않고 14:55~15:18 사이 2번에 나눠 담는다 → 매수 1~5호가 두께 확인.',
    '현재가 유지 여부': '1차 매수 뒤에도 고가권(-2% 안)을 지킨다 → 계획한 2차 물량을 채운다.',
    '보유 줄 손익과 새 시가 점선': '다음 날 +5% 갭상승 출발 → 욕심내지 말고 절반 이상 먼저 익절, 나머지는 시가 기준.',
    '차트의 시가 점선 이탈': '오늘 시가 점선이 깨졌다 → 종가 베팅을 억지 스윙으로 바꾸지 않고 남은 물량 전량 정리.',
    '52주 신고가 점선과 프로그램': '신고가 근접 + 프로그램 순매수 + 미 선물 안정 → 조건 완벽, 계획대로 분할 매수.',
    '호가창 "시간외(애프터마켓)" 하락': '16:10 애프터마켓 악재 급락 → 내일 본장은 더 크게 밀린다, 시장가 불가하니 몇 호가 아래 지정가로 즉시 정리.',
    '다음 날 시초가 급락': '본장이 -8.5% 갭하락 출발했다 → 어제 애프터마켓에서 바로 자른 판단이 계좌를 살렸다.',
    '얇은 거래대금과 프로그램 ▼': '프리마켓 8억 원으로 만든 +6% 허수 갭이다 → 본장 수급이 붙기 전엔 절대 추격하지 않는다.',
    '차트의 시가 점선 아래 급락': '09:00 본장 물량에 허수 갭이 그대로 무너졌다 → 얇은 프리마켓 갭을 안 따라간 게 정답.',
    '체결 속도 둔화와 10,000원 매수 방어벽': '매도 체결이 뚝 끊기고 10,000원 방어벽이 버틴다 → 진짜 눌림 조건 충족, 빨간 대량 체결을 기다린다.',
    '체결창 빨간 대량 매수 재유입': '방어벽 위에서 빨간 대량 매수가 다시 터졌다 → 지금이 진성 눌림 1차 진입 타점.',
    '10,000원 지지선 위 반등': '지지선 위 반등 시도 → 정한 1차 비중만 들어가고, 10,000원 깨지면 즉시 손절한다.',
    '10,000원 붕괴 + 파란 대량 투매': '거래량이 터지며 지지선이 무너졌다 → 이건 눌림이 아니라 투매다, 물타기 절대 금지·즉시 전량 손절.',
    '형님주 카드 "윗꼬리 달고 음전"': '내 종목은 아직 버티지만 선물이 고점 윗꼬리 달고 음전했다 → 차익 투매 나오기 전에 수익을 먼저 챙긴다.',
    '기준(500억)에 못 미치는 거래대금과 느린 체결창': '재료는 좋아 보여도 돈과 체결이 안 붙는다 → "갈 것 같은 종목" 예측 선취매 금지, 가는 종목만 탄다.',
  };
  if (MT.lookMarks) Object.assign(MT.lookMarks, EXTRA_MARKS);
  if (MT.thinkMap) {
    ['openbet', 'pair', 'breakout', 'rebreak', 'vi', 'leader', 'sangtta', 'nakju', 'strike', 'tempt', 'jongga'].forEach((id) => {
      MT.thinkMap[id] = MT.thinkMap[id] || {};
      Object.keys(EXTRA_MARKS).forEach((k) => { if (!MT.thinkMap[id][k]) MT.thinkMap[id][k] = EXTRA_THINK[k] || (k + ' — 원칙대로 확인하고 행동한다.'); });
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
