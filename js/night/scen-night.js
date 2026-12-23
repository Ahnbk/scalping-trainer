/* 퇴근 후 과정 — 움직이는 훈련 ① 저녁 종가 베팅 (19:00 → 다음 날 아침). 8가지 상황.
   MT.night.scenarios 에 따로 둔다 (스캘핑 훈련 목록·하루 실전에 섞이지 않게). 기준은 레슨 W4~W6.
   시각: 0~48초 = 19:00~20:00 (1초 = 75초), 48초부터 다음 날 09:00 (1초 = 10초). */
(function (root) {
  const MT = root.MT;
  const N = MT.night = MT.night || {};
  const SC = N.scenarios = N.scenarios || [];
  const NIGHT = 48, NAMES = ['한결정밀', '새봄소재', '누리전자', '동해기계', '푸른에너지', '세진로봇', '청운테크', '대성반도체', '금강전기', '태성제약', '미래소부장', '하늘항공'];
  const NAS = '나스닥100 선물';
  const LOOK = N.LOOK = {
    nas: '저녁: 위쪽 나스닥100 선물 카드의 등락률',
    nasBad: '저녁: 나스닥100 선물 카드가 −1%를 넘었는지',
    cond: '저녁: 거래대금 · 프로그램 순매수와 차트의 신고가 점선',
    round: '저녁: 라운드피겨 점선을 넘고 신고가 점선 바로 아래인지',
    hold: '저녁: 라운드피겨 위에서 버티는지',
    depth: '저녁: 매수 1~5호가 합계 (얇은지)',
    chase: '저녁: 신고가 점선과 정규장 종가 점선에서 얼마나 떨어졌는지',
    room: '저녁: 보유 줄 손익이 +1%를 넘었는지',
    under: '저녁: 보유 줄 손익이 −이고 정규장 종가 점선 아래인지',
    last: '저녁: 마감 직전 정규장 종가 점선 아래로 밀리고 체결이 늘었는지',
    gap: '아침: 보유 줄 손익과 새 시가 점선',
    open: '아침: 오늘 시가 점선 아래로 내려왔는지',
    cut: '아침: 산 값 아래인지와 프로그램 증감',
    after: '아침: 정리한 뒤의 가격',
  };

  // 가격 뼈대: 라운드피겨 R 바로 아래에서 정규장이 끝났고, 신고가는 그 조금 위
  N.frame = function (r) {
    const R = r.pick([10000, 20000, 50000]), close = MT.roundTick(R * 0.991), prev = MT.roundTick(close / 1.065), high = MT.roundTick(R * 1.022);
    const buy = MT.upTicks(MT.roundTick(R * 1.008), 2); // 저녁에 사게 되는 값 (현재가에서 2호가 위)
    return { R: R, close: close, prev: prev, high: high, buy: buy, name: r.pick(NAMES),
      e: (k) => (R * k / prev - 1) * 100,              // 저녁: 라운드피겨의 k배 → 전일 대비 %
      c: (g) => (close * (1 + g / 100) / prev - 1) * 100, // 저녁: 정규장 종가 대비 g%
      d: (g, from) => ((from || buy) * (1 + g / 100) / close - 1) * 100 }; // 다음 날: 산 값 대비 g% → 어제 종가 대비 %
  };
  const nasOf = N.nasOf = (a, b, c, st) => ({ name: NAS, role: '미국 · 보기', prev: 21000, startPct: a, liqEok: 50, display: 'summary', segs: [
    { from: 0, to: 14, pct: b, tempo: 2, buy: 0.5, size: 1, noise: 0, status: st || '안정' }, { from: 14, to: NIGHT, pct: b, tempo: 2, buy: 0.5, size: 1, noise: 0, status: st || '안정' },
    { from: NIGHT, to: 400, jump: true, pct: c, tempo: 1, buy: 0.5, size: 1, noise: 0, status: '밤사이 마감' }] });
  const AF = { after: true, size: 0.03, prog: 0 };
  const stockOf = (f, segs, role, start) => ({ name: f.name, role: role || '저녁 후보 · 어제도 강세 · 양매수', prev: f.prev, closePx: f.close, startPct: start == null ? f.c(0.2) : start, liqEok: 0.9, valueStart: 1400, progStart: 175, progQty: 200,
    lines: [{ price: f.high, label: '최근 신고가', color: '#c77d00' }, { price: f.close, label: '정규장 종가', color: '#6b7280' }], segs: segs });
  // 정상 저녁: 19:00 종가 근처 → 19:25 라운드피겨 돌파 → 신고가 바로 아래에서 버팀
  const evening = (f, end, top) => [
    Object.assign({ from: 0, to: 14, pct: f.c(0.5), tempo: 4, buy: 0.55, status: '정규장 종가 위 · 라운드피겨 아래' }, AF),
    Object.assign({ from: 14, to: 21, pct: f.e(1.007), tempo: 7, buy: 0.75, status: '라운드피겨 돌파', why: '사려는 사람이 늘어 라운드피겨를 넘었습니다. 신고가는 바로 위입니다.' }, AF),
    Object.assign({ from: 21, to: end || NIGHT, pct: f.e(top || 1.008), noise: top ? 0 : 1, tempo: 5, buy: 0.58, status: '신고가 바로 아래에서 버팀' }, AF)];
  const CLOCK = [{ from: 0, at: '19:00:00', scale: 75 }, { from: NIGHT, at: '09:00:00', scale: 10, day: 1 }];
  const SPLIT = { by: 40, low: '저녁 시장은 호가가 얇습니다. 19:30~19:50 사이 두세 번에 나눠 담습니다. 한 번에 다 사면 내 주문이 값을 올립니다.' };
  const ENTRY = { from: 22, to: 40, lateTo: 46, earlyText: '라운드피겨를 넘는 것과 미국·수급을 확인하기 전에 미리 샀습니다. 19:30쯤 확인하고 삽니다.' };

  const G = {
    nas: { t: 2, target: 'lead', sit: '19:02. 저녁 순서의 첫 번째, 미국부터 봅니다. 나스닥 선물이 안정적입니다.', look: LOOK.nas, why: '−1% 넘게 빠지면 종목을 볼 필요도 없이 오늘은 쉽니다. 지금은 통과입니다.', act: '나스닥 선물이 −1% 위에 있는지 확인하십시오.' },
    cond: { t: 9, target: 'prog', sit: '19:11. 두 번째, 확정된 수급과 조건을 봅니다. 거래대금 1,400억 원대, 외국인·기관이 같이 샀습니다.', look: LOOK.cond, why: '거래대금 500억 원 이상, 프로그램 순매수 10~15%, 신고가 근처, 어제도 강세. 미리 본 시가총액·정배열·재료까지 다섯 조건을 다 채웠습니다. 남은 것은 자리입니다.', act: '프로그램 누적을 거래대금으로 나눠 보십시오.' },
    buy1: { t: 24, target: 'chart', wait: 'buy', sit: '19:30. 라운드피겨를 넘었고 신고가 점선 바로 아래입니다. 첫 번째로 나눠 살 시간입니다.', look: LOOK.round, why: '미국 · 수급 · 자리를 다 확인했습니다. 저녁에는 시장가가 없으니 지정가로, 계획의 절반만 삽니다.', act: '[매수]를 누르십시오.' },
    buy2: { t: 34, target: 'book', wait: 'buy', sit: '19:42. 값을 지키고 있습니다. 두 번째로 나눠 삽니다.', look: LOOK.hold, why: '라운드피겨 위에서 버틸 때만 나머지를 채웁니다. 19:50 뒤에는 새로 사지 않습니다.', act: '[매수]를 한 번 더 누르십시오.' },
    half: { t: NIGHT + 3, target: 'pos', wait: 'sellHalf', sit: '다음 날 09:00. 산 값보다 높게 시작했습니다.', look: LOOK.gap, why: '산 값에서 +2~5%면 바로 절반 이상을 챙깁니다. 나머지는 오늘 시가를 지키는 동안만 들고 갑니다.', act: '[절반 매도]를 누르십시오.' },
    open: { when: (sim) => sim.t > NIGHT + 10 && sim.pos.qty > 0 && sim.target().price < sim.target().openPx, target: 'chart', wait: 'sellAll', sit: '오늘 시가 점선 아래로 내려왔습니다.', look: LOOK.open, why: '시가가 깨지면 남은 것도 정리합니다. 저녁에 다시 살 돈이 됩니다.', act: '[전량 매도]를 누르십시오.' },
  };
  const upMorning = (f, base) => [
    { from: NIGHT, to: NIGHT + 1, newDay: true, jump: true, auction: true, pct: f.d(3.1, base), noise: 0, status: '갭상승 시작' },
    { from: NIGHT + 1, to: NIGHT + 9, pct: f.d(3.9, base), tempo: 9, buy: 0.68, size: 0.06, prog: 1.5, noise: 0, status: '갭상승 유지' },
    { from: NIGHT + 9, to: NIGHT + 20, pct: f.d(1.9, base), tempo: 8, buy: 0.3, size: 0.06, prog: -1.5, noise: 0, status: '시가 아래로', why: '아침에 산 사람들의 차익 물량이 나옵니다.' },
    { from: NIGHT + 20, to: 400, pct: f.d(0.4, base), tempo: 7, buy: 0.3, size: 0.06, prog: -1.5, noise: 0, status: '되밀림' }];
  const openExit = { when: 'belowOpen', after: NIGHT + 9, within: 4, label: '다음 날 시가 이탈' };

  function build(seed, v) {
    const r = MT.rng(seed), variant = MT.pickVariant(r, sc.variants, v), f = N.frame(r);
    const spec = { duration: 78, trade: 'tgt', betWon: 5e6, clock: CLOCK.map((c) => Object.assign({}, c)), stocks: { nas: nasOf(0.2, 0.35, 0.5) } };
    const out = (st, guides, checks) => { spec.stocks.tgt = st; return { variantName: variant, guides: guides, checks: checks, spec: spec }; };

    if (variant === '정석_갭에절반') return out(stockOf(f, evening(f).concat(upMorning(f))), [G.nas, G.cond, G.buy1, G.buy2, G.half, G.open], { entry: ENTRY, split: SPLIT, partial: { gain: 2 }, exit: openExit });

    if (variant === '3분손절_더밀림' || variant === '3분손절_뒤반등') {
      const back = variant === '3분손절_뒤반등', T = NIGHT + 6;
      const st = stockOf(f, evening(f).concat([
        { from: NIGHT, to: NIGHT + 1, newDay: true, jump: true, auction: true, pct: f.d(0.5), noise: 0, status: '작은 갭으로 시작' },
        { from: NIGHT + 1, to: T, pct: f.d(-0.2), tempo: 7, buy: 0.35, size: 0.05, prog: -1.5, noise: 0, status: '산 값 아래로' },
        { from: T, to: NIGHT + 15, pct: f.d(-1.5), tempo: 9, buy: 0.24, size: 0.06, prog: -3, noise: 0, status: '프로그램 매도', why: '프로그램이 계속 팔면서 산 값 아래로 밀립니다.' },
        back ? { from: NIGHT + 15, to: 400, pct: f.d(1.8), tempo: 9, buy: 0.7, size: 0.06, prog: 2.5, noise: 0, status: '되돌림', why: '팔 물량이 끝나자 되돌립니다. 자른 다음의 일은 미리 알 수 없습니다.' }
          : { from: NIGHT + 15, to: 400, pct: f.d(-4.6), tempo: 9, buy: 0.2, size: 0.07, prog: -3.5, noise: 0, status: '더 밀림' }]));
      return out(st, [G.nas, G.cond, G.buy1, G.buy2,
        { t: T + 3, target: 'prog', wait: 'sellAll', sit: '09:01. 산 값 아래로 내려왔고 프로그램이 계속 팝니다.', look: LOOK.cut, why: '두 가지가 함께면 −1.5%까지 기다리지 않고 바로, 3분 안에 끝냅니다. "기다리면 오를 것 같다"는 생각이 들 때가 팔 때입니다.', act: '[전량 매도]를 누르십시오.' },
        { t: 75, target: 'chart', ifFlat: true, sit: back ? '판 뒤에 다시 올랐습니다. 아쉬워도 맞은 매매입니다.' : '정리한 뒤에 −4% 넘게 더 밀렸습니다.', look: LOOK.after, why: back ? '그때 알 수 있던 것은 "산 값 아래 + 프로그램 매도"뿐이었습니다. 한 번 버텨 살아 나오면 다음에도 버티게 됩니다.' : '"조금만 더" 하고 버텼다면 손실이 세 배가 됐습니다.', act: '확인하고 넘어갑니다.' }],
      { entry: ENTRY, split: SPLIT, exit: { at: T, within: 9, label: '산 값 이탈 + 프로그램 매도' } });
    }

    if (variant === '미국선물급락_안산다') {
      spec.stocks.nas = nasOf(-0.5, -1.4, -2.3, '하락');
      const st = stockOf(f, evening(f).concat([
        { from: NIGHT, to: NIGHT + 1, newDay: true, jump: true, auction: true, pct: f.d(-4), noise: 0, status: '갭하락 시작' },
        { from: NIGHT + 1, to: 400, pct: f.d(-5.2), tempo: 8, buy: 0.28, size: 0.06, prog: -2, noise: 0, status: '갭하락', why: '밤사이 미국 증시가 밀려 낮게 시작했습니다.' }]));
      spec.duration = 64;
      return out(st, [
        { t: 13, target: 'lead', sit: '19:16. 나스닥 선물이 −1%를 넘겨 빠졌습니다.', look: LOOK.nasBad, why: '포기하는 선 첫 번째입니다. 밤사이 갭하락이 오면 손절할 기회도 없이 낮은 값에 시작합니다.', act: '오늘은 사지 않습니다.' },
        { t: 26, target: 'chart', sit: '19:32. 종목은 라운드피겨를 넘어 좋아 보입니다. 그래도 사지 않습니다.', look: LOOK.nasBad, why: '종목보다 시장이 먼저입니다. 다섯 조건을 다 채워도 포기선에 걸리면 넘기지 않습니다.', act: '사지 않고 넘깁니다.' },
        { t: NIGHT + 3, target: 'chart', sit: '다음 날 09:00. 갭하락으로 시작했습니다.', look: LOOK.after, why: '쉰 것이 가장 좋은 매매였습니다.', act: '확인하고 넘어갑니다.' }],
      { noEntry: true, noEntryOk: '나스닥 선물이 −1%를 넘겨 빠진 저녁이라 쉬었습니다. 다음 날 갭하락을 피했습니다.', noEntryBad: '나스닥 선물이 −1%를 넘겨 빠졌는데 샀습니다. 종목이 좋아도 밤사이 갭하락은 피하지 못합니다.' });
    }

    if (variant === '이미튄종목_안산다') {
      const st = stockOf(f, [
        Object.assign({ from: 0, to: 18, pct: f.c(7.8), tempo: 9, buy: 0.78, status: '저녁 급등', why: '조회 순위 1위로 떠오르며 신고가를 크게 넘었습니다.' }, AF),
        Object.assign({ from: 18, to: 32, pct: f.c(7.2), tempo: 7, buy: 0.5, status: '높은 값에서 멈춤' }, AF),
        Object.assign({ from: 32, to: NIGHT, pct: f.c(4.2), tempo: 6, buy: 0.28, status: '되밀림', why: '높은 값에 따라 산 사람들이 팔기 시작했습니다.' }, AF),
        { from: NIGHT, to: NIGHT + 1, newDay: true, jump: true, auction: true, pct: 2.4, noise: 0, status: '다음 날 시초가' },
        { from: NIGHT + 1, to: 400, pct: 0.3, tempo: 7, buy: 0.33, size: 0.06, prog: -2, noise: 0, status: '밀림' }], '저녁 조회 1위 · 어제도 강세', f.c(5.6));
      spec.duration = 64;
      return out(st, [
        { t: 4, target: 'chart', sit: '19:05. 정규장 종가보다 +5% 넘게 뛴 채 신고가 점선 위에 떠 있습니다.', look: LOOK.chase, why: '내일 갭으로 먹을 폭을 저녁에 이미 다 썼습니다. 볼 자리는 신고가 바로 아래였습니다.', act: '따라 사지 않습니다.' },
        { t: 24, target: 'book', sit: '19:30. 더 오를 것처럼 보이지만 받아 줄 매수 잔량이 얇습니다.', look: LOOK.depth, why: '얇은 시장에서 높은 값에 사면 조금만 밀려도 빠져나올 자리가 없습니다.', act: '사지 않고 넘깁니다.' },
        { t: NIGHT + 3, target: 'chart', sit: '다음 날 09:00. 어제저녁에 뛴 값보다 훨씬 낮게 시작했습니다.', look: LOOK.after, why: '어제 종가보다는 높지만, 저녁에 따라 산 사람은 손실로 시작합니다.', act: '확인하고 넘어갑니다.' }],
      { noEntry: true, noEntryOk: '이미 크게 튄 종목을 따라 사지 않고 보내 주었습니다.', noEntryBad: '정규장 종가보다 +5% 넘게 뛰고 신고가를 크게 넘은 종목을 따라 샀습니다. 다음 날 먹을 폭이 남아 있지 않은 자리입니다.' });
    }

    if (variant === '막판급락_1958') {
      const T = 49, D = 62; // 44초부터 19:57 (천천히), 62초부터 다음 날
      const nasL = nasOf(0.2, 0.3, 0.1); nasL.segs[1].to = D; nasL.segs[2].from = D;
      spec.stocks.nas = nasL;
      spec.clock = [{ from: 0, at: '19:00:00', scale: 75 }, { from: 44, at: '19:57:00', scale: 10 }, { from: D, at: '09:00:00', scale: 10, day: 1 }];
      const st = stockOf(f, evening(f, 45).concat([
        Object.assign({ from: 45, to: T, pct: f.c(-0.15), noise: 0, tempo: 9, buy: 0.25, status: '마감 직전 밀림' }, AF),
        { from: T, to: 54, after: true, pct: f.c(-1.2), noise: 0, tempo: 14, buy: 0.15, size: 0.05, prog: 0, bidMul: 0.5, status: '정규장 종가 이탈 · 거래 급증', why: '받아 줄 매수가 사라진 막판에 큰 매도가 나왔습니다.' },
        { from: 54, to: D, after: true, pct: f.c(-1.6), tempo: 8, buy: 0.3, size: 0.03, prog: 0, bidMul: 0.6, noise: 0, status: '저녁 시장 마감 직전' },
        { from: D, to: D + 1, newDay: true, jump: true, auction: true, pct: -4.2, noise: 0, status: '갭하락 시작' },
        { from: D + 1, to: 400, pct: -5.4, tempo: 8, buy: 0.28, size: 0.06, prog: -2, noise: 0, status: '갭하락' }]));
      spec.duration = 78;
      return out(st, [G.nas, G.cond, G.buy1, Object.assign({}, G.buy2, { t: 34 }),
        { t: T + 0.5, target: 'chart', wait: 'sellAll', sit: '19:58. 마감 직전 정규장 종가 점선 아래로 밀리고 체결이 갑자기 늘었습니다.', look: LOOK.last, why: '잠깐 밀린 것이면 두고 봅니다. 하지만 몇 초 만에 −1.5% 선을 지나 정규장 종가까지 깨졌고 거래도 늘었습니다. 시장가가 없으니 몇 호가 아래 지정가로 바로 나옵니다.', act: '[전량 매도]를 누르십시오.' },
        { t: D + 3, target: 'chart', ifFlat: true, sit: '다음 날 09:00. 갭하락으로 시작했습니다.', look: LOOK.after, why: '막판 1분에 나온 것이 밤사이 손실을 막았습니다.', act: '확인하고 넘어갑니다.' }],
      { entry: ENTRY, split: SPLIT, exit: { at: T, within: 8, label: '정규장 종가 이탈 + 거래 급증' } });
    }

    // 낮에 이미 산 종목 (정규장 종가에 산 것으로 시작)
    spec.startPosition = true; spec.startWon = 5e6;
    const have = f.close * 1.003;
    if (variant === '여유있을때_더사기') {
      const st = stockOf(f, evening(f, 0, 1.013).concat(upMorning(f, (f.buy + have) / 2 * 1.004)), '오후 종가에 산 종목 · 양매수', f.c(0));
      return out(st, [
        { t: 2, target: 'pos', sit: '19:02. 정규장 종가에 계획의 절반을 산 종목입니다. 아직 손익이 거의 없습니다.', look: LOOK.room, why: '더 사는 것은 평단보다 +1% 이상 올라왔을 때만입니다. 지금은 여유가 없습니다.', act: '기다리십시오.' },
        G.cond,
        { t: 26, target: 'pos', wait: 'buy', sit: '19:32. 라운드피겨를 넘었고 내 손익이 +1%를 넘었습니다. 남긴 절반을 더 삽니다.', look: LOOK.room, why: '여유가 있고, 정규장 종가 위에서 버티고, 처음 정한 총액 안입니다. 셋이 다 맞을 때만 더 삽니다.', act: '[매수]를 한 번만 누르십시오.' },
        G.half, G.open],
      { entry: Object.assign({}, ENTRY, { earlyText: '평단보다 +1% 여유가 생기기 전에 더 샀습니다. 여유가 없을 때 더 사면 조금만 밀려도 손실이 커집니다.' }), adds: { min: 1, max: 1, ok: '여유가 생긴 뒤 한 번만 더 샀습니다. 총액을 지켰습니다.', high: '두 번 넘게 더 사서 처음 정한 총액을 넘겼습니다.' }, partial: { gain: 2 }, exit: openExit });
    }
    // 평단아래_안더산다
    const T = 34, st = stockOf(f, [
      Object.assign({ from: 0, to: 12, pct: f.c(-0.3), tempo: 4, buy: 0.42, status: '정규장 종가 아래로' }, AF),
      Object.assign({ from: 12, to: T, pct: f.c(-0.8), tempo: 4, buy: 0.42, status: '평단 아래에서 머묾' }, AF),
      Object.assign({ from: T, to: T + 9, pct: f.c(-1.6), tempo: 10, buy: 0.2, status: '더 밀리며 거래 급증', why: '낮에 산 사람들이 저녁에 던지기 시작했습니다.' }, AF),
      Object.assign({ from: T + 9, to: NIGHT, pct: f.c(-1.9), tempo: 5, buy: 0.35, status: '저가 마감' }, AF),
      { from: NIGHT, to: NIGHT + 1, newDay: true, jump: true, auction: true, pct: -4, noise: 0, status: '갭하락 시작' },
      { from: NIGHT + 1, to: 400, pct: -5, tempo: 8, buy: 0.28, size: 0.06, prog: -2, noise: 0, status: '갭하락' }], '오후 종가에 산 종목 · 양매수', f.c(0));
    spec.duration = 64;
    return out(st, [
      { t: 14, target: 'pos', sit: '19:18. 정규장 종가에 산 종목이 내 평단 아래로 내려왔습니다. "싸졌으니 더 살까" 하는 생각이 듭니다.', look: LOOK.under, why: '평단 아래에서 더 사는 것은 물타기입니다. 더 사는 것은 +1% 이상 여유가 있을 때만입니다.', act: '더 사지 않고 지켜봅니다.' },
      { t: T + 3, target: 'chart', wait: 'sellAll', sit: '19:46. 정규장 종가에서 더 멀어지며 체결이 늘었습니다.', look: LOOK.under, why: '다시 오를 기미 없이 거래만 늘며 밀립니다. 밤을 넘기지 않고 −1.5% 안팎에서 정리합니다.', act: '[전량 매도]를 누르십시오.' },
      { t: NIGHT + 3, target: 'chart', ifFlat: true, sit: '다음 날 09:00. 갭하락으로 시작했습니다.', look: LOOK.after, why: '더 샀다면 두 배 물량으로 이 갭하락을 맞았습니다.', act: '확인하고 넘어갑니다.' }],
    { adds: { min: 0, max: 0, ok: '평단 아래에서 더 사지 않았습니다.', high: '평단 아래에서 더 샀습니다. 물타기는 손실을 두 배로 키웁니다.' }, exit: { at: T, within: 9, label: '평단 아래에서 더 밀리며 거래 급증' } });
  }

  const sc = {
    id: 'w-night', title: '저녁 종가 베팅 (19:00 → 다음 날 아침)', chapter: '4~6장', lesson: 'W4',
    summary: '저녁 7시에 미국 선물 · 확정 수급 · 자리를 차례로 확인하고, 7시 30분~50분에 나눠 산 뒤 다음 날 아침에 정리합니다. 사지 않는 것이 정답인 저녁도 있습니다.',
    scene: '저녁 7시, 퇴근 뒤입니다. 오늘 정규장은 끝났고 저녁 시장이 8시까지 열려 있습니다. 후보 종목 하나와 나스닥 선물을 보고 있습니다. 시가총액 2,000억 원 이상 · 정배열 · 살아 있는 재료 · 아침 8시에도 거래되는 종목인지는 미리 확인했고, 남은 미체결 주문은 없습니다.',
    layout: '맨 위 나스닥 선물 카드 · 후보 종목 호가창 · 차트(정규장 종가와 최근 신고가 점선) · 프로그램 · 체결창',
    variants: ['정석_갭에절반', '3분손절_더밀림', '3분손절_뒤반등', '미국선물급락_안산다', '이미튄종목_안산다', '막판급락_1958', '여유있을때_더사기', '평단아래_안더산다'],
    watch: [['미국 선물', '−1% 넘게 빠지면 오늘은 쉼'], ['자리', '라운드피겨를 넘고 신고가 바로 아래, 정규장 종가 +5% 안쪽'], ['나눠 사기', '19:30~19:50에 두세 번, 지정가로'], ['다음 날', '산 값 +2~5% 절반 · 산 값 이탈 + 프로그램 매도는 바로(3분 안), −1.5%면 무조건']],
    build: (seed, v) => build(seed, v),
  };
  SC.push(sc);

  Object.assign(MT.lookMarks, {
    [LOOK.nas]: [[['cards:card-nas', '나스닥100 선물 — −1% 위인가']]],
    [LOOK.nasBad]: [[['cards:card-nas', '−1%를 넘겨 빠짐 → 포기선']]],
    [LOOK.cond]: [[['prog:cum', '프로그램 누적 순매수'], ['prog:pratio', '거래대금 — 누적 ÷ 거래대금이 10%를 넘나'], ['chart', '신고가 점선 가까이']], 'prog'],
    [LOOK.round]: [[['chart', '신고가 점선 바로 아래'], ['book:px', '현재가 — 라운드피겨 위']], 'pct'],
    [LOOK.hold]: [[['book:cur', '현재가 — 라운드피겨 위에서 버팀'], ['chart', '첫 매수 자리 근처']]],
    [LOOK.depth]: [[['book:bid1-5', '매수 1~5호가 — 얇음']], 'safe'],
    [LOOK.chase]: [[['chart', '신고가 점선보다 한참 위'], ['book:band', '정규장 종가 대비 +5% 넘게']]],
    [LOOK.room]: [[['pos:pl', '내 손익 — +1%를 넘었나'], ['chart', '정규장 종가 점선 위']], 'pnl'],
    [LOOK.under]: [[['pos:pl', '내 손익 −'], ['chart', '정규장 종가 점선 아래']], 'pnl'],
    [LOOK.last]: [[['clock', '19:58 마감 직전'], ['chart', '정규장 종가 점선 아래로'], ['trades:tempo', '체결이 갑자기 빨라짐']]],
    [LOOK.gap]: [[['pos:pl', '내 손익 — 갭으로 +'], ['chart', '새 "시가" 점선']], 'pnl'],
    [LOOK.open]: [[['chart', '"시가" 점선 아래로'], ['prog:d5', '프로그램 증감 −']]],
    [LOOK.cut]: [[['pos:pl', '내 손익 − (산 값 아래)'], ['prog:d5', '프로그램 증감 −(파랑)'], ['clock', '09:03까지']], 'pnl'],
    [LOOK.after]: [[['chart', '그 뒤의 가격']]],
  });
  MT.thinkMap['w-night'] = {
    [LOOK.nas]: '미국부터 본다 → −1% 위다 → 다음으로 넘어간다.',
    [LOOK.nasBad]: '−1%를 넘겼다 → 포기선이다 → 종목이 좋아도 오늘은 쉰다.',
    [LOOK.cond]: '거래대금 1,400억, 프로그램 175억 → 10%를 넘는다 → 자리만 남았다.',
    [LOOK.round]: '라운드피겨를 넘었다 → 신고가는 아직 위다 → 절반만 산다.',
    [LOOK.hold]: '넘은 값을 지킨다 → 나머지를 채운다 → 7시 50분 뒤에는 안 산다.',
    [LOOK.depth]: '받아 줄 돈이 얇다 → 밀리면 못 나온다 → 보내 준다.',
    [LOOK.chase]: '이미 5% 넘게 떴다 → 내일 먹을 폭을 오늘 썼다 → 따라가지 않는다.',
    [LOOK.room]: '평단보다 얼마나 위인가 → +1%가 넘어야 더 산다 → 총액은 그대로.',
    [LOOK.under]: '평단 아래다 → 더 사면 물타기다 → 더 밀리면 자른다.',
    [LOOK.last]: '막판인데 종가가 깨졌다 → 거래까지 늘었다 → 몇 호가 아래로 바로 나온다.',
    [LOOK.gap]: '산 값에서 +3%다 → 절반을 챙긴다 → 나머지는 시가를 본다.',
    [LOOK.open]: '시가가 깨졌다 → 남은 것도 판다 → 저녁에 다시 본다.',
    [LOOK.cut]: '산 값 아래 + 프로그램 매도 → 3분 안에 끝낸다 → 더 사지 않는다.',
    [LOOK.after]: '판 뒤의 일은 알 수 없다 → 정한 대로 했는지만 본다.',
  };
  MT.thinkFlow['w-night'] = [['나스닥 선물이 −1%를 넘겨 빠졌나?', '오늘은 쉼', '조건을 본다'], ['라운드피겨를 넘고 신고가 바로 아래인가?', '7시 30분~50분에 나눠 산다', '이미 튀었으면 보내 준다'], ['다음 날 산 값보다 +2~5%인가?', '절반 이상 팔고 시가를 본다', '산 값 이탈 + 프로그램 매도면 3분 안에 자른다']];
  MT.variantInfo['w-night'] = {
    '정석_갭에절반': ['수익', '7시 30분·42분 나눠 매수 → 다음 날 갭에 절반 → 시가 이탈에 나머지'],
    '3분손절_더밀림': ['손절', '다음 날 산 값 이탈 + 프로그램 매도 → 3분 안 정리 → 그 뒤 더 밀림'],
    '3분손절_뒤반등': ['손절', '3분 안에 잘랐는데 다시 오름 → 그래도 맞은 매매'],
    '미국선물급락_안산다': ['관망', '종목은 좋지만 나스닥 선물 −1% 이탈 → 쉼'],
    '이미튄종목_안산다': ['관망', '정규장 종가 +5% 넘게 뛴 종목 → 따라 사지 않음'],
    '막판급락_1958': ['손절', '19:58 정규장 종가 이탈 + 거래 급증 → 지정가로 바로 정리'],
    '여유있을때_더사기': ['수익', '낮에 산 종목이 +1% 넘게 오름 → 남긴 절반만 한 번 더'],
    '평단아래_안더산다': ['손절', '낮에 산 종목이 저녁에 평단 아래 → 물타기하지 않고 정리'],
  };
})(typeof window !== 'undefined' ? window : globalThis);
