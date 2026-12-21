/* 리노 과정 — 움직이는 훈련 ①~③: 호가창 비율·전환점 / 관성·털기·하락 함정 / 전고점 추격 vs 매도 (교육자료 4장).
   MT.leeno.scenarios 에 넣는다 (스캘핑 MT.scenarios 와 따로). 화면의 '단기 이평'은 실전의 3분봉 5이평 역할.
   호가 잔량 비율은 어느 쪽이 몇 배인지로 말한다 (매도 2~6 : 매수 1 = 매도 우위 상승형, 매도 1 : 매수 2~4 = 매수 우위 함정형). 종목 이름은 지어낸 것. */
(function (root) {
  const MT = root.MT;
  const L = MT.leeno;
  const SC = L.scenarios = L.scenarios || [];
  const MA = [{ period: 12, color: '#f59e0b', label: '단기 이평' }];
  const LOOK = L.LOOK = Object.assign(L.LOOK || {}, {
    bidHeavy: '호가창 총매수·총매도 — 매수 잔량이 훨씬 두꺼움 (매수 우위)',
    askHeavy: '호가창 총매도·총매수 — 매도 잔량이 2~5배 (매도 우위)',
    even: '호가창 총매도·총매수가 비슷함 (1:1 균형)',
    nearHigh: '차트 전고점 점선에 가까워짐 + 내 손익',
    flip: '총잔량이 매도 우위로 뒤바뀜 + 붉은 체결 급증',
    noFill: '매도 잔량은 두꺼운데 체결창에 붉은 체결이 거의 없음',
    wallGone: '두꺼운 매도벽이 체결 없이 사라짐 + 가격 밀림',
    wallThin: '목표 매도벽 잔량이 빠르게 줄어듦',
    collapse: '매도 우위 배열이 무너지고 매수 잔량만 두꺼워짐 · 체결 급감',
    bigSell: '체결창의 큰 파란 매도 한 건 — 그래도 매도 우위 · 단기 이평 유지',
    bigBuyDown: '하락 중 윗호가 덩어리를 붉은 체결이 한 번에 먹음',
    belowMa: '가격이 단기 이평 아래로 내려가고 체결이 마름',
    highHit: '전고점 도달 + 붉은 추격 체결 폭발',
    highEat: '전고점 매도벽이 빠른 붉은 체결로 70% 넘게 소화됨',
    highFail: '가격이 전고점 선 아래로 다시 내려감 · 프로그램 ▼',
  });
  const pickName = (r) => r.pick(L.names);
  const base = (r, o) => Object.assign({ name: pickName(r), role: '주문 종목', prev: r.int(40, 160) * 100, liqEok: 2.2, valueStart: 420, progStart: 8, progQty: 300, maOverlay: MA, segs: [] }, o);
  // 매도벽은 '그 시각 가격에서 n호가 위'에 둔다 — 실제 호가창은 10호가까지만 보이므로 가격대(prev)와 상관없이 화면 안에 들게
  const wallAt = (st, pct, n) => MT.upTicks(MT.roundTick(st.prev * (1 + pct / 100)), n);
  const pctOf = (st, px) => (px / st.prev - 1) * 100;
  const spec = (st, o) => Object.assign({ duration: 60, clockStart: '09:35:00', clockScale: 2, trade: 'tgt', betWon: 1.5e7, chartFirst: true, stocks: { tgt: st } }, o);

  // ---------- ① 호가창 비율과 전환점 ----------
  SC.push({
    id: 'l-book', title: '호가창 비율과 전환점', chapter: '4장', lesson: 'R7',
    summary: '매수 우위 함정형(매도 1 : 매수 2~4)는 거르고, 매도 우위(매도 2~6 : 매수 1)로 뒤바뀌며 붉은 체결이 붙는 "발동" 순간에만 들어갑니다. 비율 숫자만으로는 들어가지 않습니다.',
    scene: '오전 9시 35분, 장 초반 오른 가상 종목입니다. 맨 위 차트(주황 = 단기 이평), 아래 호가창의 총매도·총매수 잔량과 체결창을 함께 봅니다.',
    layout: '맨 위 차트(주황 단기 이평) · 호가창 아래 총매도·총매수 · 체결창',
    variants: ['비율전환', '매수우위함정', '상승형발동', '허수매도벽'],
    watch: [['매도 : 매수 총잔량', '매도 우위(매도 2~6 : 매수 1) = 상승형 표본, 매수 우위(매도 1 : 매수 2~4) = 함정형'], ['전환점', '매수 우위 → 1:1 → 매도 우위로 완전히 뒤바뀌는 순간'], ['체결', '비율은 1차 필터 — 붉은 연속 체결·덩어리 소화가 방아쇠'], ['단기 이평', '배열과 이평 지지가 함께 깨지면 손절']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = MT.pickVariant(r, this.variants, v);
      const st = base(r, { startPct: 5.5 });
      const guides = [], checks = {};
      let dur = 60;
      if (variant === '비율전환') {
        const T = 22, X = 40;
        st.segs.push({ from: 0, to: 14, pct: 4.6, tempo: 3, buy: 0.4, size: 0.04, prog: -0.4, askMul: 0.8, bidMul: 2.6, status: '매수 우위 조정' },
          { from: 14, to: T, pct: 4.8, tempo: 4, buy: 0.55, size: 0.05, prog: 0.4, askMul: 1.3, bidMul: 1.3, status: '1:1 균형' },
          { from: T, to: 36, pct: 8.6, tempo: 12, buy: 0.86, size: 0.08, prog: 2.6, askMul: 3, bidMul: 0.9, wall: { price: wallAt(st, 7.3, 2), shares: 60000, eatFrom: 24, eatTo: 32, eatFrac: 0.85 }, status: '매도 우위 역전 · 발동', why: '총잔량이 매도 우위로 뒤바뀌고 붉은 체결이 몰립니다.' },
          { from: 36, to: X, pct: 8.4, tempo: 5, buy: 0.45, size: 0.06, prog: 0.2, askMul: 1.6, bidMul: 1.4 },
          { from: X, to: 200, pct: 6.2, tempo: 7, buy: 0.22, size: 0.07, prog: -3, askMul: 0.9, bidMul: 2.3, status: '배열 붕괴 · 차익 매물', why: '매수 잔량만 두꺼워지고 체결이 마릅니다.' });
        guides.push({ t: 3, target: 'book', sit: '조정 중이고, 총매수 잔량이 총매도보다 두 배 넘게 두껍습니다.', look: LOOK.bidHeavy, why: '매수 우위(매도 1 : 매수 2~4)는 "여기가 저점"이라는 받침에 물량을 넘기는 함정형인 경우가 많습니다. 여기서 미리 잡지 않습니다.', act: '비율이 뒤바뀌는지 지켜보십시오.' },
          { t: 16, target: 'book', sit: '총잔량이 1:1 근처로 맞춰졌습니다.', look: LOOK.even, why: '균형은 아직 진입 자리가 아닙니다. 매도 우위로 완전히 뒤바뀌고 체결이 붙어야 합니다.', act: '조금 더 기다리십시오.' },
          { t: T + 0.3, target: 'book', wait: 'buy', sit: '총잔량이 매도 우위(약 매도 3 : 매수 1)로 뒤바뀌고 붉은 체결이 빠르게 몰립니다.', look: LOOK.flip, why: '비율 전환점 + 체결 발동 + 단기 이평 지지가 겹쳤습니다. 이 순간 분위기가 상승형으로 바뀌면 분봉상 저항처럼 보이는 자리도 뚫습니다.', act: '[매수]로 1차 진입하십시오.' },
          MT.halfGuide(1.8, ' 위 매도벽이 빠르게 줄어듭니다.'),
          { t: X + 0.3, target: 'book', wait: 'sellAll', sit: '매도 우위 배열이 무너지고 매수 잔량만 두꺼워집니다. 체결도 마릅니다.', look: LOOK.collapse, why: '관성의 목표(매도벽)를 다 처리했고 배열이 깨졌습니다. "매수벽이 두꺼우니 안 깨지겠지"가 가장 위험한 생각입니다.', act: '[전량 매도]로 정리하십시오.' });
        checks.entry = { from: T, to: T + 5, lateTo: T + 10, earlyText: '매수 우위·균형 구간에서 미리 샀습니다. 매도 우위로 뒤바뀌고 체결이 붙을 때까지 기다립니다.' };
        checks.partial = { gain: 1.8 };
        checks.exit = { at: X, within: 5, early: true, label: '배열 붕괴' };
      } else if (variant === '매수우위함정') {
        st.segs.push({ from: 0, to: 16, pct: 4.9, tempo: 2.5, buy: 0.35, size: 0.04, prog: -0.8, askMul: 0.7, bidMul: 3, status: '매수 우위 받침', why: '아래 매수 잔량만 두껍고 위는 얇습니다.' },
          { from: 16, to: 200, pct: 1.6, tempo: 8, buy: 0.18, size: 0.07, prog: -2.5, askMul: 0.8, bidMul: 2.4, status: '받침에 물량 투하', why: '두꺼운 매수 호가에 물량을 던지며 밀어 내립니다.' });
        guides.push({ t: 4, target: 'book', sit: '총매수 잔량이 총매도의 약 3배입니다. 체결은 느리고 파란 매도가 섞입니다.', look: LOOK.bidHeavy, why: '상식과 달리 매수 우위(매도 1 : 매수 2~4)는 개인을 안심시켜 물량을 받아 내게 하는 함정형이 많습니다. 확률이 낮은 예외까지 잡으려 하지 않습니다.', act: '사지 않고 지켜봅니다.' },
          { t: 19, target: 'chart', sit: '받침이 있던 자리 아래로 밀리기 시작합니다.', look: LOOK.belowMa, why: '받침을 믿고 샀다면 −2% 손절선까지 순식간입니다. 관망이 정답이었습니다.', act: '그대로 관망합니다.' });
        checks.noEntry = true;
        checks.noEntryOk = '매수 우위 함정형(매도 1 : 매수 3)에서 들어가지 않았습니다.';
        checks.noEntryBad = '매수 잔량이 두꺼워 안전해 보였지만 함정형이었습니다. 매수 우위(매도 1 : 매수 2~4)에서는 들어가지 않습니다.';
        dur = 45;
      } else if (variant === '상승형발동') {
        const T = 16, X = 36;
        st.segs.push({ from: 0, to: T, pct: 6.0, tempo: 3, buy: 0.55, size: 0.04, prog: 0.3, askMul: 3.2, bidMul: 0.9, noise: 0.6, status: '매도 우위 수렴', why: '위 매도 잔량이 3배 넘게 두꺼운데 가격은 밀리지 않습니다.' },
          { from: T, to: 32, pct: 9.4, tempo: 13, buy: 0.86, size: 0.09, prog: 2.8, askMul: 2.8, bidMul: 0.9, wall: { price: wallAt(st, 6.0, 4), shares: 50000, eatFrom: 17, eatTo: 22, eatFrac: 0.9 }, status: '발동 · 덩어리 소화', why: '중간 덩어리 매도벽을 붉은 체결이 먹어 치웁니다.' },
          { from: 32, to: X, pct: 9.2, tempo: 5, buy: 0.45, size: 0.06, prog: 0, askMul: 1.5, bidMul: 1.4 },
          { from: X, to: 200, pct: 7.2, tempo: 7, buy: 0.22, size: 0.07, prog: -3, askMul: 0.9, bidMul: 2.2, status: '배열 붕괴' });
        guides.push({ t: 4, target: 'book', sit: '총매도 잔량이 총매수의 3배가 넘습니다. 그런데 가격은 단기 이평 위에서 버팁니다.', look: LOOK.askHeavy, why: '두꺼운 매도벽은 "못 뚫는다"는 공포로 추격을 막는 상승형 표본입니다. 다만 비율만 보고 사지 않습니다 — 발동을 기다립니다.', act: '체결 속도를 보며 기다리십시오.' },
          { t: T + 0.3, target: 'trades', wait: 'buy', sit: '체결 속도가 갑자기 빨라지며 붉은 체결이 연속으로 찍히고, 중간 매도벽이 먹히기 시작합니다.', look: LOOK.flip, why: '매도 우위 배열 + 덩어리 소화 + 체결 발동. 방아쇠는 비율이 아니라 이 순간의 체결입니다.', act: '[매수]로 1차 진입하십시오.' },
          MT.halfGuide(1.8, ' 관성이 이어집니다.'),
          { t: X + 0.3, target: 'book', wait: 'sellAll', sit: '배열이 무너지고 프로그램이 매도로 돌아섭니다.', look: LOOK.collapse, why: '목표 덩어리를 다 처리한 뒤 배열이 깨졌습니다. 남은 물량을 정리합니다.', act: '[전량 매도]를 누르십시오.' });
        checks.entry = { from: T, to: T + 5, lateTo: T + 10, earlyText: '발동 전에 비율만 보고 샀습니다. 비율은 1차 필터, 방아쇠는 체결입니다.' };
        checks.partial = { gain: 1.8 };
        checks.exit = { at: X, within: 5, early: true, label: '배열 붕괴' };
        dur = 56;
      } else { // 허수매도벽 (보완 의견)
        st.segs.push({ from: 0, to: 18, pct: 5.7, tempo: 1.6, buy: 0.42, size: 0.03, prog: -1.2, askMul: 1.2, bidMul: 1, noise: 0.5, wall: { price: wallAt(st, 5.6, 5), shares: 140000, eatFrom: 99, eatTo: 99, cancelAt: 18 }, status: '매도 잔량 두꺼움 · 체결 없음', why: '매도 잔량은 4배 가까이 두껍지만 실제 체결이 거의 없습니다.' },
          { from: 18, to: 200, pct: 2.8, tempo: 7, buy: 0.2, size: 0.06, prog: -3, askMul: 0.8, bidMul: 2, status: '벽 취소 → 밀림', why: '큰 매도벽이 체결 없이 사라지고 가격이 밀립니다.' });
        guides.push({ t: 4, target: 'trades', sit: '총매도 잔량이 총매수의 세 배 가까이 두꺼워 상승형처럼 보입니다. 그런데 체결창에 붉은 체결이 거의 없고 프로그램은 팝니다.', look: LOOK.noFill, why: '[보완 의견] 요즘은 알고리즘이 매도 잔량을 깔아 두고 체결 없이 취소하는 허수가 정교합니다. 비율보다 연속 실체결과 프로그램 순매수를 먼저 확인합니다.', act: '사지 않고 지켜봅니다.' },
          { t: 19, target: 'book', sit: '두꺼운 매도벽이 체결 없이 사라졌고 가격이 밀립니다.', look: LOOK.wallGone, why: '허수였습니다. 비율 숫자만 보고 샀다면 바로 손절 자리입니다.', act: '그대로 관망합니다.' });
        checks.noEntry = true;
        checks.noEntryOk = '매도 잔량은 두꺼웠지만 실체결·프로그램이 받쳐 주지 않아 들어가지 않았습니다.';
        checks.noEntryBad = '비율 숫자만 보고 샀습니다. 붉은 연속 체결과 프로그램 순매수가 없으면 허수일 수 있습니다.';
        dur = 42;
      }
      return { variantName: variant, guides, checks, spec: spec(st, { duration: dur }) };
    },
  });

  // ---------- ② 관성 · 털기 · 하락 함정 ----------
  SC.push({
    id: 'l-inertia', title: '관성 · 털기 · 하락 함정', chapter: '4장', lesson: 'R8',
    summary: '관성은 목표 덩어리(전고점·매도벽)까지 밀고 갑니다. 벽이 얇아질 때 나눠 팔고, 큰 매도 한 번(털기)에는 배열을 보고 버티고, 하락 중 윗호가 먹기에는 따라붙지 않습니다.',
    scene: '장중 가상 종목입니다. 들고 시작하는 판과 지켜보는 판이 섞여 있습니다. 체결창의 큰 체결 한 건과 호가 배열을 함께 보십시오.',
    layout: '맨 위 차트(주황 단기 이평) · 호가창(목표 매도벽) · 체결창(큰 체결은 굵게)',
    variants: ['관성소화', '털기', '하락중먹기', '배열붕괴'],
    watch: [['목표 덩어리', '관성은 그 벽을 처리해야 멈춥니다'], ['큰 매도 한 건', '배열(매도 우위)과 단기 이평이 살아 있으면 털기'], ['하락 중 덩어리 먹기', '−7% 넘게 빠지는 중이면 유인 트릭'], ['배열 붕괴', '벽은 그대로 · 체결 급감 · 매수벽만 두꺼움 → 즉시 손절']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = MT.pickVariant(r, this.variants, v);
      const guides = [], checks = {};
      let st, sp;
      if (variant === '관성소화') {
        st = base(r, { role: '보유 종목', startPct: 6.4 });
        const wpx = wallAt(st, 8.6, 6), wpc = pctOf(st, wpx);
        st.segs.push({ from: 0, to: 12, pct: 7.6, tempo: 8, buy: 0.72, size: 0.06, prog: 1.5, askMul: 2.6, bidMul: 1, status: '관성 상승' },
          { from: 12, to: 24, pct: wpc - 0.15, tempo: 12, buy: 0.85, size: 0.08, prog: 2.5, askMul: 2.4, bidMul: 0.9, wall: { price: wpx, shares: 90000, eatFrom: 13, eatTo: 25, eatFrac: 0.95 }, status: '목표 벽 소화 중', why: '목표 매도벽 잔량이 빠르게 줄어듭니다.' },
          { from: 24, to: 27, pct: wpc + 0.5, tempo: 14, buy: 0.9, size: 0.1, prog: 1, askMul: 1.2, bidMul: 1.2, status: '벽 소화 · 추격 몰림' },
          { from: 27, to: 200, pct: 7.2, tempo: 9, buy: 0.2, size: 0.08, prog: -3, askMul: 0.9, bidMul: 2.2, status: '차익 매물', why: '목표를 처리한 뒤 차익 매물이 나옵니다.' });
        guides.push({ t: 3, target: 'chart', sit: '단기 이평을 타고 오르는 중입니다. 조금 위에 목표가 될 큰 매도 덩어리가 있습니다.', look: LOOK.askHeavy, why: '관성은 목표 덩어리를 처리할 때까지 밀고 갑니다. 그 전에는 흔들려도 팔지 않습니다.', act: '목표 벽 잔량을 보십시오.' },
          { t: 19, target: 'book', wait: 'sellHalf', sit: '목표 매도벽 잔량이 빠르게 얇아집니다.', look: LOOK.wallThin, why: '물량 소화 직전·직후에 매도 호가에 대고 먼저 나눠 팝니다. 소화가 끝나는 순간이 가장 비싸게 팔 기회입니다.', act: '[절반 매도]를 누르십시오.' },
          { t: 25.3, target: 'trades', wait: 'sellAll', sit: '벽이 다 소화되고 개인 추격 체결이 몰립니다.', look: LOOK.highHit, why: '목표 지점에 닿았습니다. 추격이 몰릴 때 남은 물량을 넘깁니다. 지수가 꺾이면 한 템포 더 빨리 팝니다.', act: '[전량 매도]를 누르십시오.' });
        checks.partial = { gain: 1.5 };
        checks.exit = { at: 26, within: 4, early: true, label: '목표 벽 소화 · 추격 몰림' };
        sp = spec(st, { duration: 44, startPosition: true });
      } else if (variant === '털기') {
        st = base(r, { role: '보유 종목', startPct: 6.2 });
        st.segs.push({ from: 0, to: 15, pct: 7.4, tempo: 6, buy: 0.66, size: 0.05, prog: 1.2, askMul: 2.8, bidMul: 1, status: '매도 우위 · 상승' },
          { from: 15, to: 19, pct: 6.9, tempo: 7, buy: 0.4, size: 0.06, prog: 0.5, askMul: 2.8, bidMul: 1, bursts: [{ at: 15.5, qty: 90000, buy: false }], status: '대량 매도 한 번', why: '9만 주 파란 매도가 한 번 찍혔지만 배열은 그대로입니다.' },
          { from: 19, to: 200, pct: 9.4, tempo: 10, buy: 0.8, size: 0.07, prog: 2, askMul: 2.6, bidMul: 0.9, status: '물량 받아 내고 재상승' });
        guides.push({ t: 16.3, target: 'trades', sit: '9만 주짜리 큰 파란 매도가 한 번 찍히며 가격이 살짝 밀렸습니다.', look: LOOK.bigSell, why: '총잔량은 여전히 매도 우위이고 단기 이평도 지킵니다. 공포를 주고 물량을 다시 받아 내는 털기로 해석합니다. 근거가 살아 있으면 팔지 않습니다.', act: '들고 가십시오 (팔지 않습니다).' });
        checks.hold = true;
        sp = spec(st, { duration: 42, startPosition: true });
      } else if (variant === '하락중먹기') {
        st = base(r, { startPct: -7.0 });
        const lump = Math.round(2.2e8 / 5 / (st.prev * 0.925) * 4 / 100) * 100; // 평소 한 칸 잔량의 약 4배
        st.segs.push({ from: 0, to: 11, pct: -7.6, tempo: 4, buy: 0.3, size: 0.04, prog: -1.5, askMul: 1, bidMul: 1.4, status: '하락 중' },
          { from: 11, to: 13.6, pct: -7.5, tempo: 4, buy: 0.35, size: 0.04, prog: -1, askMul: 1, bidMul: 1.4, wall: { price: wallAt(st, -7.5, 2), shares: lump, eatFrom: 13.4, eatTo: 13.6, eatFrac: 1 }, status: '윗호가에 덩어리 등장' },
          { from: 13.6, to: 17, pct: -6.4, tempo: 9, buy: 0.75, size: 0.05, prog: 0.5, bursts: [{ at: 13.6, qty: lump, buy: true }], status: '윗호가 덩어리 먹기', why: '누군가 윗호가 덩어리를 한 번에 먹었습니다.' },
          { from: 17, to: 200, pct: -10.5, tempo: 7, buy: 0.18, size: 0.06, prog: -3, bidMul: 1.2, status: '다시 꼬꾸라짐', why: '따라붙은 매수를 받아 내며 다시 밀어 내립니다.' });
        guides.push({ t: 4, target: 'chart', sit: '오늘 −7%대로 계속 빠지는 종목입니다. 윗호가 잔량은 칸마다 고만고만합니다.', look: LOOK.belowMa, why: '하락 추세의 낙주는 원칙적으로 매매하지 않습니다.', act: '지켜보기만 하십시오.' },
          { t: 15.3, target: 'trades', sit: '윗호가에 평소의 네 배쯤 되는 덩어리(' + MT.fmt(lump) + '주)가 갑자기 걸리더니 붉은 체결이 한 번에 먹었습니다. 가격이 튑니다.', look: LOOK.bigBuyDown, why: '개인은 "바닥 반등 신호"로 보지만, 하락 중 윗호가 덩어리 먹기는 일부를 사서 개인을 따라붙게 한 뒤 다시 꼬꾸라뜨리는 유인 트릭인 경우가 많습니다.', act: '따라 사지 않습니다.' });
        checks.noEntry = true;
        checks.noEntryOk = '하락 중 윗호가 덩어리 먹기에 따라붙지 않았습니다. 유인 트릭이었습니다.';
        checks.noEntryBad = '하락 중 윗호가 먹기를 반등 신호로 보고 샀습니다. 공매도·주포의 유인 트릭인 경우가 많고, 낙주는 원칙적으로 배제합니다.';
        sp = spec(st, { duration: 40 });
      } else { // 배열붕괴
        st = base(r, { role: '보유 종목', startPct: 6.6 });
        const X = 22;
        st.segs.push({ from: 0, to: 11, pct: 7.0, tempo: 7, buy: 0.65, size: 0.05, prog: 1, askMul: 2.7, bidMul: 1, status: '매도 우위 · 상승' },
          { from: 11, to: X, pct: 6.6, tempo: 2, buy: 0.42, size: 0.04, prog: -0.5, askMul: 1.1, bidMul: 2.4, wall: { price: wallAt(st, 6.8, 5), shares: 80000, eatFrom: 99, eatTo: 99 }, status: '벽 그대로 · 체결 급감', why: '목표 매도벽이 줄지 않고, 매수 잔량만 두꺼워집니다.' },
          { from: X, to: 200, pct: 4.2, tempo: 8, buy: 0.2, size: 0.06, prog: -3, askMul: 0.8, bidMul: 2.5, status: '지지 이탈', why: '단기 이평 아래로 밀립니다.' });
        guides.push({ t: 14, target: 'book', sit: '목표 매도벽이 줄지 않고 체결 속도가 뚝 떨어졌습니다. 매도 우위(약 매도 3 : 매수 1)였던 총잔량이 1:1까지 와서 매수 쪽이 두꺼워지는 중입니다.', look: LOOK.collapse, why: '배열이 상승형에서 함정형으로 변질되는 중입니다. 손절 준비를 합니다.', act: '전량 매도를 준비하십시오.' },
          { t: X + 0.3, target: 'chart', wait: 'sellAll', sit: '가격이 단기 이평 아래로 내려갔습니다.', look: LOOK.belowMa, why: '진입 근거였던 지지 라인이 깨졌습니다. "매수벽이 두꺼우니 안 깨지겠지"라는 미련을 버리고 바로 자릅니다. 손절 뒤 복수 매매는 하지 않습니다.', act: '[전량 매도]로 손절하십시오.' });
        checks.exit = { at: X, within: 4, early: true, label: '배열 붕괴 · 지지 이탈' };
        sp = spec(st, { duration: 44, startPosition: true });
      }
      return { variantName: variant, guides, checks, spec: sp };
    },
  });

  // ---------- ③ 전고점 돌파: 추격 vs 매도 ----------
  SC.push({
    id: 'l-high', title: '전고점 돌파 — 추격 vs 매도', chapter: '4장', lesson: 'R8',
    summary: '아래에서 이미 수익 중이면 전고점에서 개인 추격에 나눠 다 팔고, 큰 추세 초입에서 전고점 매도벽이 빠르게 소화될 때만 제한적으로 따라 삽니다. 다시 밀리면 바로 자릅니다.',
    scene: '전고점(점선) 근처의 가상 종목입니다. 내가 이미 들고 있는지, 처음 사는 것인지에 따라 같은 자리의 정답이 달라집니다.',
    layout: '맨 위 차트(전고점 점선 · 단기 이평) · 호가창(전고점 매도벽) · 체결창',
    variants: ['보유자매도', '초입돌파', '돌파실패'],
    watch: [['내 위치', '아래서 산 수익 물량인가, 처음 사는 것인가'], ['전고점 매도벽', '빠른 붉은 체결로 70% 넘게 먹히는가'], ['추격 체결', '전고점에서 개인 추격이 폭발하면 들고 있는 쪽은 넘긴다'], ['재이탈', '돌파 뒤 전고점 아래로 다시 내려오면 즉시 손절']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = MT.pickVariant(r, this.variants, v);
      const guides = [], checks = {};
      const hiPct = 9.0;
      let st, sp;
      if (variant === '보유자매도') {
        st = base(r, { role: '보유 종목 (눌림에서 산 물량)', startPct: 5.2 });
        st.lines = [{ price: MT.roundTick(st.prev * (1 + hiPct / 100)), color: '#c77d00', label: '전고점' }];
        st.segs.push({ from: 0, to: 16, pct: 8.4, tempo: 7, buy: 0.7, size: 0.05, prog: 1.5, askMul: 2.4, bidMul: 1, status: '전고점으로' },
          { from: 16, to: 20, pct: 9.2, tempo: 15, buy: 0.9, size: 0.09, prog: 1, askMul: 1.2, bidMul: 1.3, status: '전고점 · 추격 폭발', why: '전고점에 닿자 개인 추격 매수가 몰립니다.' },
          { from: 20, to: 200, pct: 6.4, tempo: 9, buy: 0.2, size: 0.08, prog: -3, askMul: 0.9, bidMul: 2.2, status: '윗꼬리 · 차익 매물' });
        guides.push({ t: 13, target: 'chart', wait: 'sellHalf', sit: '아래에서 산 물량이 수익 중이고 전고점이 가까워졌습니다.', look: LOOK.nearHigh, why: '이미 아래(눌림)에서 단타 물량을 받아 두었습니다. 전고점은 넘기는 자리입니다. 먼저 절반을 팝니다.', act: '[절반 매도]를 누르십시오.' },
          { t: 17.3, target: 'trades', wait: 'sellAll', sit: '전고점에 닿자 붉은 추격 체결이 폭발합니다.', look: LOOK.highHit, why: '개인 추격 물량에 미련 없이 넘깁니다. 여기서 "더 갈 것 같다"며 따라 사면 매수·매도 타점이 함께 망가집니다.', act: '[전량 매도]를 누르십시오.' });
        checks.partial = { gain: 2 };
        checks.exit = { at: 17, within: 4, early: true, label: '전고점 도달 · 추격 폭발' };
        sp = spec(st, { duration: 40, startPosition: true });
      } else {
        const fail = variant === '돌파실패';
        st = base(r, { role: '관심 종목 (일봉 큰 추세 초입)', startPct: 7.0 });
        const hp = MT.roundTick(st.prev * (1 + hiPct / 100));
        st.lines = [{ price: hp, color: '#c77d00', label: '전고점' }];
        const T = 20;
        st.segs.push({ from: 0, to: 14, pct: 8.3, tempo: 4, buy: 0.6, size: 0.04, prog: 0.6, askMul: 2.6, bidMul: 1, status: '전고점 아래 수렴' },
          { from: 14, to: T + 4, pct: 9.0, tempo: 13, buy: 0.88, size: 0.09, prog: 2.6, askMul: 2.4, bidMul: 0.9, wall: { price: hp, shares: 70000, eatFrom: 15, eatTo: 23, eatFrac: 0.95 }, status: '전고점 벽 소화', why: '전고점 매도벽이 빠른 붉은 체결로 먹힙니다.' });
        if (!fail) {
          st.segs.push({ from: T + 4, to: 40, pct: 13.5, tempo: 12, buy: 0.82, size: 0.09, prog: 2.5, askMul: 2.2, bidMul: 0.9, status: '돌파 · 관성 슈팅' },
            { from: 40, to: 200, pct: 11.2, tempo: 8, buy: 0.22, size: 0.08, prog: -3, askMul: 0.9, bidMul: 2.2, status: '프로그램 매도 전환' });
        } else {
          st.segs.push({ from: T + 4, to: T + 6, pct: 9.3, tempo: 6, buy: 0.5, size: 0.06, prog: 0 },
            { from: T + 6, to: T + 9, pct: 7.6, tempo: 10, buy: 0.15, size: 0.08, prog: -3, askMul: 0.9, bidMul: 2.3, status: '전고점 아래로 재이탈' },
            { from: T + 9, to: 200, pct: 5.6, tempo: 9, buy: 0.2, size: 0.07, prog: -3, askMul: 0.9, bidMul: 2.3, status: '전고점 아래로 재이탈', why: '돌파하는 척하다 다시 밀립니다.' });
        }
        guides.push({ t: 5, target: 'book', sit: '일봉으로는 큰 추세의 초입입니다. 전고점 바로 아래에서 매도 우위로 수렴합니다.', look: LOOK.askHeavy, why: '돌파 추격은 큰 추세 초입이면서 전고점 매도벽이 빠르게 소화될 때만 제한적으로 합니다. 확인 전에 미리 사지 않습니다.', act: '가격이 전고점 점선에 다가가는지, 체결 속도가 붙는지 보십시오.' },
          { t: T + 0.3, target: 'book', wait: 'buy', sit: '전고점 매도벽이 빠른 붉은 체결로 70% 넘게 먹혔습니다.', look: LOOK.highEat, why: '강한 관성과 벽 소화 속도가 확인됐습니다. 제한적으로 따라 삽니다. 손절선은 전고점 바로 아래입니다.', act: '[매수]를 누르십시오.' });
        checks.entry = { from: T, to: T + 4, lateTo: T + 9, earlyText: '전고점 벽이 소화되는지 확인하기 전에 미리 샀습니다.' };
        if (!fail) {
          guides.push(MT.halfGuide(2, ' 전고점을 뚫고 관성이 붙었습니다.'),
            { t: 40.3, target: 'prog', wait: 'sellAll', sit: '슈팅이 멈추고 프로그램이 매도로 돌아섭니다.', look: LOOK.collapse, why: '관성 파동이 끝나는 신호입니다. 남은 물량을 정리합니다.', act: '[전량 매도]를 누르십시오.' });
          checks.partial = { gain: 2 };
          checks.exit = { at: 40, within: 5, early: true, label: '프로그램 매도 전환' };
          sp = spec(st, { duration: 58 });
        } else {
          guides.push({ t: T + 8.3, target: 'chart', wait: 'sellAll', sit: '가격이 전고점 선 아래로 다시 내려갔습니다. 프로그램도 ▼입니다.', look: LOOK.highFail, why: '돌파가 실패했습니다. "눌림목이겠지" 하고 버티면 급락을 맞습니다. 손절선(전고점 아래)에서 바로 자릅니다.', act: '[전량 매도]로 손절하십시오.' });
          checks.exit = { at: T + 8, within: 5, early: true, label: '전고점 아래로 재이탈' };
          sp = spec(st, { duration: 45 });
        }
      }
      return { variantName: variant, guides, checks, spec: sp };
    },
  });

  // 볼 곳 번호 · 계산 보기 (화면 번호 지점)
  Object.assign(MT.lookMarks, {
    [LOOK.bidHeavy]: [[['book:sumbid', '총매수 — 훨씬 두꺼움'], ['book:sumask', '총매도 — 얇음'], ['trades:tempo', '체결 느림']], 'ratio'],
    [LOOK.askHeavy]: [[['book:sumask', '총매도 — 2~5배 두꺼움'], ['book:sumbid', '총매수'], ['chart', '단기 이평 위에서 버팀']], 'ratio'],
    [LOOK.flip]: [[['book:sumask', '매도 우위로 뒤바뀜'], ['trades:tempo', '체결 속도·강도 급증'], ['trades:buytr', '붉은 연속 체결']], 'ratio'],
    [LOOK.noFill]: [[['book:sumask', '총매도 — 두꺼움'], ['trades:tlist', '붉은 체결이 거의 없음'], ['prog:d5', '프로그램 ▼']]],
    [LOOK.even]: [[['book:sumask', '총매도'], ['book:sumbid', '총매수 — 비슷함'], ['trades:tempo', '아직 체결이 붙지 않음']], 'ratio'],
    [LOOK.nearHigh]: [[['chart', '전고점 점선이 가까움'], ['pos:pl', '내 손익 — 수익 중']], 'pnl'],
    [LOOK.wallGone]: [[['book:asks', '매도벽이 사라짐'], ['chart', '가격 밀림']]],
    [LOOK.wallThin]: [[['book:wall', '목표 매도벽 잔량'], ['pos:pl', '내 손익']]],
    [LOOK.collapse]: [[['book:sumbid', '매수 잔량만 두꺼워짐'], ['trades:tempo', '체결 급감'], ['prog:d5', '프로그램 ▼']], 'ratio'],
    [LOOK.bigSell]: [[['trades:bigtr', '큰 파란 매도 한 건'], ['book:sumask', '그래도 매도 우위'], ['chart', '단기 이평 유지']]],
    [LOOK.bigBuyDown]: [[['trades:bigtr', '윗호가 덩어리를 먹은 큰 체결'], ['chart', '오늘 −7%대 하락 추세']]],
    [LOOK.belowMa]: [[['chart', '가격이 단기 이평 아래'], ['trades:tempo', '체결이 마름']]],
    [LOOK.highHit]: [[['chart', '전고점 도달'], ['trades:buytr', '붉은 추격 체결 폭발'], ['pos:pl', '내 손익']]],
    [LOOK.highEat]: [[['book:wall', '전고점 매도벽 — 빠르게 줄어듦'], ['trades:tempo', '체결 속도 급증']]],
    [LOOK.highFail]: [[['chart', '전고점 선 아래로'], ['prog:d5', '프로그램 ▼'], ['pos:pl', '작을 때 자른다']], 'pnl'],
  });
  Object.assign(MT.thinkFlow, {
    'l-book': [['총잔량이 매도 우위(매도 2~6 : 매수 1)인가?', '상승형 표본 — 발동을 기다린다', '매수 우위(매도 1 : 매수 2~4)면 함정형 — 관망'], ['붉은 연속 체결·덩어리 소화(발동)가 붙었나?', '그 순간 1차 진입', '비율만으로는 사지 않는다 (허수 주의)'], ['배열이 무너지고 매수 잔량만 두꺼워졌나?', '즉시 정리', '관성 목표까지 들고 간다']],
    'l-inertia': [['목표 덩어리(벽)가 남아 있나?', '흔들려도 들고 간다', '소화 직전·직후 나눠 판다'], ['큰 매도 한 건에도 배열·이평이 유지되나?', '털기 — 버틴다', '배열 붕괴 — 즉시 손절'], ['−7% 넘게 빠지는 중 윗호가 먹기인가?', '유인 트릭 — 안 산다', '—']],
    'l-high': [['아래서 산 수익 물량인가?', '전고점 추격 체결에 넘긴다', '처음 사는 자리다'], ['큰 추세 초입 + 전고점 벽이 빠르게 소화되나?', '제한적으로 따라 산다', '사지 않는다'], ['돌파 뒤 전고점 아래로 다시 내려왔나?', '즉시 손절', '분할 익절하며 들고 간다']],
  });
  Object.assign(MT.thinkMap, {
    'l-book': { [LOOK.bidHeavy]: '받침이 두껍다 → 안심시키려는 것 → 여기서 안 산다.', [LOOK.askHeavy]: '위가 두꺼운데 안 밀린다 → 상승형 표본 → 체결을 기다린다.', [LOOK.flip]: '뒤바뀌고 체결이 붙었다 → 지금이다.', [LOOK.noFill]: '잔량만 있고 체결이 없다 → 허수일 수 있다.', [LOOK.collapse]: '배열이 깨졌다 → 미련 없이 판다.' },
    'l-inertia': { [LOOK.wallThin]: '벽이 얇아진다 → 소화 직전이 가장 비싸다 → 나눠 판다.', [LOOK.bigSell]: '큰 매도에도 배열이 그대로 → 털기다 → 버틴다.', [LOOK.bigBuyDown]: '빠지는 중의 덩어리 먹기 → 따라붙게 하려는 것 → 안 산다.', [LOOK.belowMa]: '지지가 깨졌다 → 근거가 사라졌다 → 자른다.' },
    'l-high': { [LOOK.highHit]: '추격이 몰린다 → 들고 있는 나는 넘기는 쪽이다.', [LOOK.highEat]: '벽이 빠르게 먹힌다 → 초입 관성 → 제한적으로 탄다.', [LOOK.highFail]: '다시 밀렸다 → 가짜 돌파 → 작을 때 자른다.' },
  });
  Object.assign(MT.variantInfo, {
    'l-book': { '비율전환': ['수익', '매수 우위 → 1:1 → 매도 우위 역전 + 발동 매수 → 절반 익절 → 배열 붕괴에 정리'], '매수우위함정': ['관망', '매수 잔량 매도 1 : 매수 3 받침 → 사지 않음 → 받침에 물량 투하'], '상승형발동': ['수익', '매도 우위 수렴 → 체결 발동 매수 → 절반 익절 → 정리'], '허수매도벽': ['관망', '매도 잔량 매도 4 : 매수 1인데 체결 없음 → 벽 취소 (보완 의견)'] },
    'l-inertia': { '관성소화': ['수익', '보유 중 목표 벽이 얇아질 때 절반 → 소화 직후 추격에 정리'], '털기': ['보유', '9만 주 대량 매도 한 번 → 배열 유지 → 버팀'], '하락중먹기': ['관망', '−7% 하락 중 윗호가 덩어리 먹기 → 따라 사지 않음'], '배열붕괴': ['손절', '벽 그대로 · 체결 급감 · 매수벽만 두꺼움 → 지지 이탈 손절'] },
    'l-high': { '보유자매도': ['수익', '눌림에서 산 물량 → 전고점 추격 폭발에 나눠 전량 매도'], '초입돌파': ['수익', '큰 추세 초입 · 전고점 벽 70% 소화 매수 → 슈팅 익절'], '돌파실패': ['손절', '벽 소화 매수 → 전고점 아래 재이탈 즉시 손절'] },
  });
})(typeof window !== 'undefined' ? window : globalThis);
