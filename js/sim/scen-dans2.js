/* 훈련: 돌파 → 지지 → 재돌파 (시황 매뉴얼 무기 ② · 통합본 12장). 화면 글에는 사람 이름을 쓰지 않는다.
   원문 요지: 장 초반 시가 변동성은 건너뛰고, 핵심 가격(당일 고가·라운드피겨) 1차 돌파는 추격하지 않으며,
   이탈 없는 지지를 확인한 뒤 재돌파 구간에서 진입. 진입 전 손절 -2%와 목표가를 미리 정한다.
   기존 '돌파매매'(벽 70% 소진 순간 진입)와 다른 방식이라 따로 연습한다. */
(function (root) {
  const MT = root.MT;
  const LOOK = {
    first: '10,000원(당일 고가 · 마디 가격)을 처음 넘는 순간의 호가창',
    hold: '돌파선 10,000원 위에서 밀리지 않고 버티는지 (지지)',
    rebreak: '지지 뒤 다시 위로 — 직전 고점을 넘는 체결',
    lose: '10,000원 아래로 다시 내려옴 (지지 실패)',
    prog: '프로그램 [0778] 맨 위 줄 "증감"이 −로 바뀜',
  };
  MT.scenarios.push({
    id: 'rebreak', title: '재돌파 (돌파 → 지지 → 재돌파)', chapter: '시황 매뉴얼 무기 ②', lesson: 'L8',
    summary: '1차 돌파는 보내고, 돌파선 위에서 버티는 것을 본 뒤 재돌파에 들어갑니다. 지지가 무너지면 안 사는 것이 정답.',
    scene: '오전 9시 40분, 수주 재료가 나온 종목이 당일 고가이자 마디 가격인 10,000원 바로 아래입니다.',
    layout: '호가창 한 개 = 사고파는 종목. 10,000원 줄에 쌓인 큰 매도 잔량 = 벽 (화면에 따로 표시는 없고 잔량 숫자로 봄)',
    variants: ['재돌파', '지지실패', '재돌파실패'],
    watch: [['1차 돌파', '추격하지 않고 지켜봄'], ['지지', '10,000원 위에서 밀리지 않나'], ['재돌파', '직전 고점을 다시 넘을 때 진입 · 손절 -2% 미리'], ['지지 실패', '10,000원 아래로 오면 판을 버림']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = MT.pickVariant(r, this.variants, v);
      const [, n2] = MT.scenNames(r);
      const prev = r.int(8500, 8800);
      const p = (px) => (px / prev - 1) * 100;
      const st = { name: n2, role: '주문 종목', prev: prev, startPct: p(9960), liqEok: 2.6, valueStart: 900, progStart: 30, progQty: 700, segs: [
        { from: 0, to: 8, pct: p(9980), tempo: 5, buy: 0.62, size: 0.05, prog: 1, wall: { price: 10000, shares: 80000, eatFrom: 99, eatTo: 99 } },
        { from: 8, to: 12, pct: p(10080), tempo: 14, buy: 0.9, size: 0.1, prog: 2.5, wall: { price: 10000, shares: 80000, eatFrom: 8, eatTo: 11, eatFrac: 0.95 }, status: '1차 돌파', why: '10,000원 벽을 먹고 처음 넘었습니다. 이 방식은 여기서 따라 사지 않습니다.' },
      ] };
      const T = 30; // 재돌파 시점
      const checks = {}, guides = [
        { t: 3, target: 'book', sit: '10,000원(당일 고가 · 마디 가격) 바로 아래입니다. 손절 -2%와 목표가를 미리 정해 둡니다.', look: LOOK.first, why: '이 방식은 사기 전에 정량 손절가와 객관적 목표가를 먼저 확정합니다.', act: '아직 사지 않습니다.' },
        { t: 11, target: 'book', sit: '10,000원을 처음 넘었습니다!', look: LOOK.first, why: '1차 돌파는 추격하지 않습니다. 돌파선 위에서 버티는지(지지)를 먼저 봅니다.', act: '기다리십시오.' },
      ];
      if (variant === '지지실패') {
        st.segs.push({ from: 12, to: 20, pct: p(10020), tempo: 6, buy: 0.4, size: 0.06, prog: -0.5 },
          { from: 20, to: 26, pct: p(9900), tempo: 10, buy: 0.2, size: 0.08, prog: -2.5, status: '돌파선 이탈', why: '10,000원을 지키지 못했습니다. 가짜 돌파입니다.' },
          { from: 26, to: 200, pct: p(9760), tempo: 7, buy: 0.25, size: 0.06, prog: -2 });
        guides.push({ t: 24, target: 'chart', sit: '10,000원 아래로 다시 내려왔습니다.', look: LOOK.lose, why: '지지 확인이 안 됐으니 이 판은 버립니다. 1차 돌파를 추격했다면 지금 손절입니다.', act: '아무것도 누르지 마십시오.' });
        checks.noEntry = true;
        checks.noEntryOk = '1차 돌파를 추격하지 않았고, 지지가 무너져 끝까지 사지 않았습니다 — 정답입니다.';
        checks.noEntryBad = '지지 확인 없이 샀습니다. 돌파 → 지지 → 재돌파 순서에서 지지가 빠지면 들어가지 않습니다.';
        return { variantName: variant, guides: guides, checks: checks, spec: { duration: 55, clockStart: '09:40:00', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } } };
      }
      st.segs.push({ from: 12, to: T - 2, pct: p(10040), tempo: 5, buy: 0.55, size: 0.04, prog: 0.8, status: '돌파선 위 지지', why: '10,000원 위에서 매도가 나와도 밀리지 않고 받칩니다.' },
        { from: T - 2, to: T + 4, pct: p(10180), tempo: 13, buy: 0.88, size: 0.09, prog: 2.5, status: '재돌파', why: '직전 고점(10,080원)을 다시 넘습니다.' });
      guides.push({ t: 20, target: 'chart', sit: '10,000원 위에서 버팁니다. 매도가 나와도 밀리지 않습니다.', look: LOOK.hold, why: '지지 확인 중입니다. 아직 아닙니다 — 재돌파를 기다립니다.', act: '기다리십시오.' },
        { t: T, target: 'book', wait: 'buy', sit: '지지를 확인하고 직전 고점을 다시 넘습니다 — 재돌파!', look: LOOK.rebreak, why: '이 방식의 진입 자리입니다. 정해 둔 손절 -2%·목표가대로 들어갑니다.', act: '[매수]를 누르십시오.' });
      checks.entry = { from: T - 1, to: T + 4, lateTo: T + 9, earlyText: '1차 돌파를 추격했습니다. 이 방식은 돌파선 위 지지를 확인한 뒤 재돌파에서만 들어갑니다.' };
      if (variant === '재돌파') {
        st.segs.push({ from: T + 4, to: 62, pct: p(10420), tempo: 8, buy: 0.72, size: 0.06, prog: 1.5 },
          { from: 62, to: 66, pct: p(10390), tempo: 6, buy: 0.3, size: 0.07, prog: -3 },
          { from: 66, to: 200, pct: p(10200), tempo: 8, buy: 0.2, size: 0.07, prog: -3 });
        guides.push(MT.halfGuide(2),
          { t: 63, target: 'prog', wait: 'sellAll', sit: '오르던 힘이 빠지고 프로그램이 매도로 돌아섰습니다.', look: LOOK.prog, why: '가격이 꺾이기 전에 남은 물량을 정리합니다.', act: '[전량 매도]를 누르십시오.' });
        checks.exit = { at: 63, within: 5, early: true, label: '프로그램 매도 전환' };
        checks.partial = { gain: 2 };
        return { variantName: variant, guides: guides, checks: checks, spec: { duration: 85, clockStart: '09:40:00', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } } };
      }
      st.segs.push({ from: T + 4, to: T + 9, pct: p(10120), tempo: 7, buy: 0.4, size: 0.06, prog: -0.5 },
        { from: T + 9, to: T + 13, pct: p(9970), tempo: 11, buy: 0.18, size: 0.09, prog: -3, status: '재돌파 실패 · 돌파선 이탈', why: '다시 10,000원 아래로 내려왔습니다.' },
        { from: T + 13, to: 200, pct: p(9850), tempo: 7, buy: 0.2, size: 0.06, prog: -2 });
      guides.push({ when: (sim) => sim.t > T + 9 && sim.target().price < 10000, target: 'chart', wait: 'sellAll', sit: '재돌파 뒤 다시 10,000원 아래로 내려왔습니다.', look: LOOK.lose, why: '미리 정한 기준(돌파선 이탈)이 깨졌습니다. 근거가 사라졌으니 바로 자릅니다.', act: '[전량 매도]를 누르십시오.' });
      checks.exit = { at: T + 11, within: 3, early: true, label: '돌파선 재이탈' };
      return { variantName: variant, guides: guides, checks: checks, spec: { duration: 60, clockStart: '09:40:00', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } } };
    },
  });
  Object.assign(MT.lookMarks, {
    [LOOK.first]: [[['book:wall', '10,000원 벽'], ['book:px', '현재가']], 'wall'],
    [LOOK.hold]: [[['book:px', '10,000원 위에서 버티는 가격'], ['book:bid1', '받치는 매수 잔량']]],
    [LOOK.rebreak]: [[['book:px', '직전 고점을 넘는 가격'], ['trades:tempo', '빨라진 체결']]],
    [LOOK.lose]: [[['book:px', '10,000원 아래 가격'], ['pos:pl', '내 손익']], 'pnl'],
    [LOOK.prog]: [[['prog:d5', '프로그램 순매수 ▼ 전환']], 'prog'],
  });
  MT.thinkFlow['rebreak'] = [
    ['사기 전에 손절 -2%와 목표가를 정했나?', '돌파선을 지켜본다', '안 정했으면 사지 않는다'],
    ['1차 돌파가 나왔나?', '따라 사지 않고 지지를 본다', '—'],
    ['돌파선 위에서 버티나?', '재돌파를 기다린다', '아래로 내려오면 판을 버린다'],
    ['직전 고점을 다시 넘나?', '진입', '지지 뒤 재돌파 실패면 바로 손절'],
  ];
  MT.thinkMap['rebreak'] = {
    [LOOK.first]: '처음 넘었다 → 진짜인지 아직 모른다 → 지지를 본다.',
    [LOOK.hold]: '매도가 나와도 밀리지 않는다 → 위에서 받아 주는 돈이 있다.',
    [LOOK.rebreak]: '지지 + 재돌파 → 여기가 자리. 손절은 미리 정한 그대로.',
    [LOOK.lose]: '돌파선 아래 → 근거가 사라졌다 → 자른다(또는 안 산다).',
    [LOOK.prog]: '프로그램이 먼저 던진다 → 가격이 버틸 때 정리.',
    '아래 보유 줄의 손익(%)': '+2%면 절반 먼저 챙긴다.',
  };
  MT.pickStory['rebreak'] = [
    ['장 전', '당일 고가 · 신고가 · 마디 가격(10,000원 등)을 핵심 가격으로 적어 둠', '돌파를 볼 선을 미리 정하려고'],
    ['진입 전', '정량 손절가(-2%)와 객관적 목표가를 확정', '근거 없는 확신으로 버티지 않으려고'],
  ];
  MT.variantInfo['rebreak'] = {
    '재돌파': ['수익', '1차 돌파 보냄 → 지지 확인 → 재돌파 진입 → +2% 절반 → 프로그램 ▼ 정리'],
    '지지실패': ['관망', '1차 돌파 뒤 돌파선 이탈 → 사지 않음'],
    '재돌파실패': ['손절', '재돌파 진입 → 다시 돌파선 아래 → 칼손절'],
  };
})(typeof window !== 'undefined' ? window : globalThis);
