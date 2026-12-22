/* 시가 베팅 훈련 보강 (v25.2): 새 상황 4개 + 모든 상황에 코스피200 선물 카드.
   08:55 장전 예상체결부터 시작 · 두 후보 비교 · 수급 없는 재돌파(관망) · 09:03 전 급등 유혹.
   scen-openbet.js 뒤에 읽는다. 장전 동시호가 구간은 segs의 pre: true (engine.js — 시가 선 숨김, 예상 거래대금 exp). */
(function (root) {
  const MT = root.MT;
  const sc = MT.scenarioById('openbet');
  if (!sc) return;
  const X = 26, OPEN = 16, XA = OPEN + X; // X = 시가 재돌파(09:03:15). 장전부터 시작하는 상황은 16초 뒤가 09:00
  const V = { pre: '장전예상체결부터', two: '두후보_먼저넘는쪽', weak: '재돌파_수급없음', early: '0903전_급등유혹' };
  const LOOK = {
    fake: '호가창 위 예상체결가와 예상 거래대금 (08:56 전후)',
    real: '호가창 위 예상체결가와 예상 거래대금 (08:59)',
    dump: '시가 점선 아래로 밀리는 가격 (장전부터 본 종목)',
    cross: '시가 점선 재돌파 + 프로그램 ▲ + 선물 카드',
    out: '프로그램 순매수 ▼ 전환과 선물 카드',
    both: '1번 창과 2번 창의 등락률 (개장 직후)',
    lead: '1번 창 등락률이 되살아나지 않음 · 주문 종목은 저점 유지',
    fut: '위쪽 "코스피200 선물" 카드가 밀림',
    weak: '시가 점선을 넘은 가격 · 프로그램 ▼ · 선물 ▼',
    spike: '09:00 직후 치솟는 가격과 프로그램 칸 ▼',
    back: '급등을 다 되돌린 가격과 시가 점선',
  };
  const CLOCK = [{ from: 0, at: '09:00:00', scale: 7.5 }, { from: X, at: '09:03:15', scale: 2 }];
  const INFO = {
    [V.pre]: ['수익', '08:56 허수 급등 무시 → 08:59 예상체결 +4.5% 확인 → 09:03 뒤 시가 재돌파 매수 → 분할 익절'],
    [V.two]: ['수익', '눈에 띄는 1번(+9% 갭)은 시가 회복 실패 · 조용한 2번(+3.5% 갭)이 먼저 시가 재돌파 → 2번 매수'],
    [V.weak]: ['관망', '시가를 살짝 넘었지만 프로그램 ▼ · 선물 ▼ → 사지 않음'],
    [V.early]: ['수익', '09:00 직후 급등은 보내고 → 되돌림 뒤 09:03 지나 시가 재돌파에서 매수 → 분할 익절'],
  };

  const buyAt = (t, sit, why) => ({ t: t + 0.25, target: 'chart', wait: 'buy', sit: sit, look: LOOK.cross, why: why, act: '[매수]를 누르십시오.' });
  const sellAt = (t) => ({ t: t, target: 'prog', wait: 'sellAll', sit: '값은 버티는데 프로그램이 매도로 돌아섰습니다.', look: LOOK.out, why: '끌어올리던 힘이 빠졌습니다. 선물이 버텨도 이 종목의 수급이 먼저입니다.', act: '[전량 매도]를 누르십시오.' });
  // 재돌파 뒤 오르다가 프로그램 매도로 끝나는 뒷부분 (x = 재돌파 시각)
  const winTail = (x, crossPct, topPct) => [
    { from: x, to: x + 2, jump: true, pct: crossPct, tempo: 14, buy: 0.86, size: 0.42, prog: 4, status: '시가 재돌파', why: '당일 시가를 다시 넘었습니다.' },
    { from: x + 2, to: x + 30, pct: topPct, tempo: 10, buy: 0.74, size: 0.35, prog: 2.8 },
    { from: x + 30, to: x + 34, pct: topPct - 0.2, tempo: 6, buy: 0.34, size: 0.34, prog: -3.4, status: '프로그램 매도 전환' },
    { from: x + 34, to: 300, pct: topPct - 2.6, tempo: 9, buy: 0.2, size: 0.38, prog: -4.2, bidMul: 0.6 },
  ];
  const winChecks = (x, earlyText) => ({ entry: { from: x, to: x + 5, lateTo: x + 10, earlyText: earlyText }, partial: { gain: 1.5 }, exit: { at: x + 31, within: 5, early: true, label: '프로그램 매도 전환' } });

  const BUILD = {
    [V.pre]: () => ({ start: 1, open: 4.5, st: { liqEok: 5, valueStart: 6, progStart: 0, progQty: 400, segs: [
      { from: 0, to: 5, pre: true, auction: true, pct: 9.4, exp: [4, 9], prog: 0, status: '장전 동시호가', why: '08:55. 예상체결가가 +9%까지 뛰지만 예상 거래대금은 10억 원도 안 됩니다.' },
      { from: 5, to: 9, pre: true, auction: true, pct: 4.8, exp: [9, 30], prog: 0, status: '큰 주문 취소', why: '위로 끌어올리던 주문이 빠지고 진짜 주문이 쌓입니다.' },
      { from: 9, to: OPEN, pre: true, auction: true, pct: 4.5, exp: [30, 62], prog: 0, noise: 0, status: '예상체결 안정', why: '마감 1분 전. 예상체결가가 한 값에 모입니다.' },
      { from: OPEN, to: OPEN + 11, pct: 2.6, tempo: 13, buy: 0.2, size: 0.32, prog: -1.4, status: '개장 매물', why: '09:00 개장과 함께 차익 매물이 나옵니다.' },
      { from: OPEN + 11, to: OPEN + 20, pct: 2.8, tempo: 4, buy: 0.52, size: 0.2, prog: 0.3, noise: 1, status: '매물 멈춤' },
      { from: OPEN + 20, to: XA, pct: 4.0, tempo: 9, buy: 0.76, size: 0.3, prog: 2.2 },
    ].concat(winTail(XA, 5.5, 9.4)) }, guides: [
      { t: 4, target: 'book', sit: '08:56. 예상체결가가 +7%를 넘어 계속 뜁니다. 예상 거래대금은 10억 원도 안 됩니다.', look: LOOK.fake, why: '이때의 주문은 취소할 수 있어 허수가 섞입니다. 08:58 전 숫자로는 정하지 않습니다.', act: '무시하고 08:59까지 기다리십시오.' },
      { t: 14, target: 'book', sit: '08:59. 예상체결가가 +4.5%에 모였고 예상 거래대금은 50억 원을 넘었습니다.', look: LOOK.real, why: '갭은 +2~+7% 안이고 거래대금은 테마주 기준 20~30억 원을 넘습니다. 오늘 지켜볼 후보로 합격입니다.', act: '후보로 정하고 09:03까지 지켜보십시오.' },
      { t: OPEN + 4, target: 'chart', sit: '09:00 개장. 시가 점선이 생겼고 차익 매물에 밀립니다.', look: LOOK.dump, why: '예상체결이 좋았어도 개장 매물은 나옵니다. 합격한 것은 후보이지 살 자리가 아닙니다.', act: '지켜보십시오.' },
      buyAt(XA, '09:03이 지났고 시가 점선을 다시 넘었습니다. 프로그램 ▲, 선물도 버팁니다.', '장전 판독, 시가 재돌파, 수급이 모두 맞았습니다. 손절선은 시가 바로 아래입니다.'),
      MT.halfGuide(1.5, ' 시가 위에서 파동이 이어집니다.'), sellAt(XA + 31),
    ], checks: winChecks(XA, '장전 숫자나 개장 직후 움직임만 보고 미리 샀습니다. 09:03 뒤 시가 재돌파가 살 자리입니다.'),
    dur: XA + 44, bet: 2e7, clock: [{ from: 0, at: '08:55:00', scale: 18.75 }, { from: OPEN, at: '09:00:00', scale: 7.5 }, { from: XA, at: '09:03:15', scale: 2 }] }),

    [V.two]: (n, n1, r) => {
      const p1 = r.int(80, 220) * 100;
      return { start: 3.5, open: 3.5, st: { role: '2번 창 · 주문', liqEok: 4, valueStart: 260, progStart: 12, progQty: 400, segs: [
        { from: 0, to: 9, pct: 2.4, tempo: 9, buy: 0.32, size: 0.24, prog: -0.4, status: '얕은 개장 매물' },
        { from: 9, to: 20, pct: 2.6, tempo: 5, buy: 0.56, size: 0.2, prog: 0.9, noise: 1, status: '얕은 눌림 · 저점 유지', why: '밀림이 얕고 저점이 그대로입니다.' },
        { from: 20, to: X, pct: 3.0, tempo: 9, buy: 0.76, size: 0.28, prog: 2.4 },
      ].concat(winTail(X, 4.5, 8.4)) },
      lead: { name: n1, role: '1번 창 · 비교', prev: p1, startPct: 9, openPx: MT.roundTick(p1 * 1.09), liqEok: 6, valueStart: 720, progStart: 30, display: 'book', segs: [
        { from: 0, to: 14, pct: 4.6, tempo: 15, buy: 0.18, size: 0.4, prog: -2.6, status: '갭 차익 매물', why: '+9% 갭에 먼저 산 사람들의 매물이 쏟아집니다.' },
        { from: 14, to: 24, pct: 5.4, tempo: 6, buy: 0.46, size: 0.28, prog: -0.8, status: '약한 반등', why: '반등하지만 시가까지 한참 남았습니다.' },
        { from: 24, to: 300, pct: 2.2, tempo: 9, buy: 0.26, size: 0.32, prog: -2.4, status: '시가 회복 실패' },
      ] }, guides: [
        { t: 3, target: 'lead', sit: n1 + ' 종목은 +9%, ' + n + ' 종목은 +3.5% 갭으로 시작했습니다. 눈길은 많이 오른 1번으로 갑니다.', look: LOOK.both, why: '많이 오른 쪽이 좋은 후보는 아닙니다. +7~+10% 갭은 매물이 많고, +2~+7%가 가장 좋은 구간입니다.', act: '둘 다 사지 말고 누가 먼저 시가를 회복하는지 보십시오.' },
        { t: 17, target: 'lead', sit: '1번은 깊게 밀려 시가에서 멀고, 2번은 얕게 눌린 채 저점을 지킵니다.', look: LOOK.lead, why: '개장 매물을 받아 내는 힘은 2번이 더 셉니다. 시가에 가까운 쪽이 먼저 신호를 냅니다.', act: '2번의 시가 점선을 보며 기다리십시오.' },
        buyAt(X, '2번이 먼저 시가 점선을 넘었고 프로그램도 ▲입니다. 1번은 아직 시가 한참 아래입니다.', '이름값이나 등락률이 아니라 시가를 먼저 회복한 쪽을 삽니다. 손절선은 2번의 시가 바로 아래입니다.'),
        MT.halfGuide(1.5, ' 1번은 여전히 시가를 회복하지 못했습니다.'), sellAt(X + 31),
      ], checks: winChecks(X), dur: X + 44, bet: 2e7, clock: CLOCK };
    },

    [V.weak]: () => ({ start: 3.5, open: 3.5, st: { liqEok: 4, valueStart: 310, progStart: 8, progQty: 400, segs: [
      { from: 0, to: 12, pct: 1.7, tempo: 11, buy: 0.24, size: 0.28, prog: -1.4, status: '개장 매물', why: '차익 매물이 나옵니다.' },
      { from: 12, to: 20, pct: 1.9, tempo: 5, buy: 0.5, size: 0.18, prog: -0.7, noise: 1, status: '매물 멈춤' },
      { from: 20, to: X, pct: 3.0, tempo: 6, buy: 0.6, size: 0.12, prog: -1.2, status: '작은 체결로 반등' },
      { from: X, to: X + 2, jump: true, pct: 4.0, tempo: 6, buy: 0.62, size: 0.08, prog: -2.4, status: '시가를 살짝 넘음', why: '값은 시가를 넘었지만 큰 체결이 없고 프로그램은 팝니다.' },
      { from: X + 2, to: X + 7, pct: 3.8, tempo: 5, buy: 0.5, size: 0.08, prog: -2.8 },
      { from: X + 7, to: 300, pct: -0.6, tempo: 10, buy: 0.18, size: 0.32, prog: -4, bidMul: 0.6, status: '시가 이탈 급락', why: '받쳐 주는 큰손이 없어 바로 무너집니다.' },
    ] }, guides: [
      { t: 3, target: 'chart', sit: '+3.5% 갭으로 시작해 개장 매물에 밀립니다.', look: LOOK.dump, why: '갭은 좋은 구간입니다. 09:03까지는 지켜봅니다.', act: '지켜보십시오.' },
      { t: 17, target: 'lead', sit: '종목은 멈췄는데 코스피200 선물이 밀리기 시작했습니다.', look: LOOK.fut, why: '선물이 밀리면 외국인·기관이 프로그램으로 함께 파는 일이 많습니다. 재돌파가 나와도 수급을 더 엄하게 봅니다.', act: '프로그램 칸을 같이 보십시오.' },
      { t: X + 0.75, target: 'chart', sit: '값이 시가 점선을 넘었습니다. 그런데 프로그램은 ▼이고 선물도 더 밀립니다.', look: LOOK.weak, why: '살 자리는 "시가 재돌파 + 프로그램 매수 전환 + 큰 체결"이 함께일 때입니다. 지금은 셋 중 하나뿐입니다.', act: '사지 않습니다.' },
      { t: X + 13, target: 'chart', sit: '몇 초 만에 다시 시가 아래로 무너졌습니다.', look: LOOK.weak, why: '선만 보고 샀다면 바로 손절했을 자리입니다. 안 산 것이 잘한 매매입니다.', act: '확인하고 넘어갑니다.' },
    ], checks: { noEntry: true, noEntryOk: '시가를 넘었지만 프로그램 매도와 선물 하락을 보고 사지 않았습니다. 정답입니다.', noEntryBad: '시가 점선만 보고 샀습니다. 프로그램이 팔고 선물이 밀리는 재돌파는 받쳐 줄 큰손이 없어 바로 무너지기 쉽습니다.' },
    dur: X + 26, bet: 2e7, clock: CLOCK }),

    [V.early]: () => ({ start: 4.5, open: 4.5, st: { liqEok: 5, valueStart: 520, progStart: 18, progQty: 450, segs: [
      { from: 0, to: 5, pct: 8.4, tempo: 18, buy: 0.84, size: 0.22, prog: -1.6, status: '개장 급등', why: '09:00 열리자마자 개인 시장가 매수가 몰립니다. 프로그램은 그 매수에 팔고 있습니다.' },
      { from: 5, to: 14, pct: 2.6, tempo: 15, buy: 0.2, size: 0.38, prog: -2.8, status: '급등 되돌림', why: '따라 산 물량까지 쏟아지며 시가 아래로 내려옵니다.' },
      { from: 14, to: 20, pct: 2.8, tempo: 4, buy: 0.52, size: 0.2, prog: 0.4, noise: 1, status: '매물 멈춤', why: '저점이 더 내려가지 않습니다.' },
      { from: 20, to: X, pct: 4.0, tempo: 9, buy: 0.77, size: 0.3, prog: 2.6 },
    ].concat(winTail(X, 5.5, 9.6)) }, guides: [
      { t: 3.5, target: 'chart', sit: '09:00 열리자마자 값이 치솟습니다. 지금 안 사면 놓칠 것 같은 순간입니다.', look: LOOK.spike, why: '09:00~09:03은 지켜보는 시간입니다. 값은 오르는데 프로그램은 ▼이니 큰손은 팔고 있습니다.', act: '사지 마십시오.' },
      { t: 15, target: 'chart', sit: '급등을 전부 되돌리고 시가 아래까지 내려왔다가 저점이 멈췄습니다.', look: LOOK.back, why: '꼭대기에서 산 사람은 이미 −5% 안팎입니다. 기다린 사람에게는 이제부터 진짜 자리가 만들어집니다.', act: '시가 점선을 보며 기다리십시오.' },
      buyAt(X, '09:03이 지났고 시가 점선을 다시 넘었습니다. 이번에는 프로그램도 ▲입니다.', '같은 상승이라도 첫 급등과 다릅니다. 매물이 소화됐고 큰손이 사며, 손절선(시가)이 바로 아래에 있습니다.'),
      MT.halfGuide(1.5, ' 이번 상승은 프로그램이 함께 삽니다.'), sellAt(X + 31),
    ], checks: winChecks(X, '09:03 전의 급등이나 되돌림에서 미리 샀습니다. 09:03 뒤 시가 재돌파까지 기다려야 손절선이 분명해집니다.'),
    dur: X + 44, bet: 2e7, clock: CLOCK }),
  };

  /* 코스피200 선물 카드: [시작 %, [끝 초, %, 상태], ...]. 결과를 미리 알려 주지 않도록 오르는 날의 실패, 밀리는 날의 회복도 섞는다 */
  const FUT = {
    '성공': [0.2, [26, 0.3, '보합'], [300, 0.6, '강보합']],
    '재돌파실패': [0.3, [300, 0.4, '강보합']],
    '발매도계속': [-0.2, [14, -0.4, '약세'], [300, -0.9, '하락']],
    '갭과열투매': [0.3, [300, 0.3, '보합']],
    '신규주스팩시가베팅': [0.1, [300, 0, '보합']],
    '프리마켓허수갭함정': [0.2, [300, 0.1, '보합']],
    '갭하락_시가돌파반등': [-1.1, [13, -1.4, '하락'], [22, -1.0, '하락 멈춤'], [300, -0.5, '반등']],
    '10분시간손절': [0.1, [300, 0.1, '보합']],
    'NXT과열_눌림재돌파': [0.4, [16, 0.2, '보합'], [300, 0.5, '강보합']],
    '조용한NXT_본장수급': [0.1, [20, 0.3, '보합'], [300, 0.7, '강보합']],
    [V.pre]: [0.1, [OPEN, 0.1, '보합'], [XA, 0.2, '보합'], [300, 0.5, '강보합']],
    [V.two]: [0.2, [300, 0.4, '강보합']],
    [V.weak]: [0.2, [12, 0, '보합'], [20, -0.6, '하락'], [X + 12, -1.4, '급락'], [300, -1.6, '약세']],
    [V.early]: [0.3, [14, 0, '보합'], [300, 0.5, '강보합']],
  };
  function futStock(v) {
    const f = FUT[v]; let from = 0;
    return { name: '코스피200 선물', role: '지수 · 보기', prev: 400, startPct: f[0], liqEok: 50, display: 'summary',
      segs: f.slice(1).map(([to, pct, status]) => { const g = { from: from, to: to, pct: pct, tempo: 2, buy: 0.5, size: 1, noise: 0, status: status }; from = to; return g; }) };
  }

  const NEW = Object.keys(BUILD), orig = sc.build.bind(sc);
  NEW.forEach((v) => { if (sc.variants.indexOf(v) < 0) sc.variants.push(v); });
  Object.assign(MT.variantInfo.openbet, INFO);
  sc.build = function (seed, v) {
    const r = MT.rng(seed), picked = MT.pickVariant(r, sc.variants, v);
    let out;
    if (!BUILD[picked]) out = orig(seed, picked);
    else {
      const [n1, n2] = MT.scenNames(r), prev = r.int(60, 180) * 100, name = picked === V.two ? n2 : n1;
      const b = BUILD[picked](name, n1, r);
      const st = Object.assign({ name: name, role: '주문 종목', prev: prev, startPct: b.start, openPx: MT.roundTick(prev * (1 + b.open / 100)) }, b.st);
      out = { variantName: picked, guides: b.guides, checks: b.checks,
        spec: { duration: b.dur, clock: b.clock, trade: 'tgt', betWon: b.bet, chartFirst: true, stocks: b.lead ? { lead: b.lead, tgt: st } : { tgt: st } } };
    }
    // 마지막 구간(급락)이 훈련이 끝나기 전에 다 나오게 한다. 끝 시각이 200초면 너무 천천히 밀려 늦게 판 손해가 안 보인다
    ['tgt', 'lead'].forEach((k) => { const st = out.spec.stocks[k]; if (!st) return; const g = st.segs[st.segs.length - 1]; g.to = Math.min(g.to, Math.max(g.from + 6, out.spec.duration - 2)); });
    if (FUT[picked]) out.spec.stocks.fut = futStock(picked);
    return out;
  };

  sc.layout = '맨 위 카드 = 코스피200 선물(시장 전체의 방향). 그 아래 큰 차트 = 가격 흐름과 회색 "시가" 점선(이 매매의 기준선). 차트 아래 호가창 = 사고파는 종목 (두 후보 상황은 1번 창이 비교, 2번 창이 주문)';
  sc.watch = sc.watch.concat([
    ['장전 예상체결', '08:55부터 시작하는 상황 — 08:58 전 급등은 무시, 08:59의 갭과 예상 거래대금으로 후보를 정함'],
    ['코스피200 선물', '재돌파 때 선물이 밀리고 프로그램도 ▼면 사지 않음. 선물이 좋아도 종목이 시가를 깨면 손절'],
  ]);

  Object.assign(MT.lookMarks, {
    [LOOK.fake]: [[['book:band', '예상체결가 · 예상 거래대금 — 아직 취소될 수 있음']]],
    [LOOK.real]: [[['book:band', '예상체결가 +4.5% · 예상 거래대금 50억 원 이상']]],
    [LOOK.dump]: [[['chart', '시가 점선 아래로 밀림']]],
    [LOOK.cross]: [[['chart', '시가 점선 위로'], ['prog:d5', '프로그램 ▲'], ['cards:card-fut', '선물도 버팀']]],
    [LOOK.out]: [[['prog:d5', '프로그램 ▼ 전환'], ['cards:card-fut', '선물 — 참고만']], 'prog'],
    [LOOK.both]: [[['lead:px', '1번 — +9% 갭에서 밀림'], ['book:px', '2번 — +3.5% 갭']]],
    [LOOK.lead]: [[['lead:px', '1번 — 시가에서 한참 아래'], ['chart', '2번 — 저점이 그대로']]],
    [LOOK.fut]: [[['cards:card-fut', '선물 ▼ — 밀리기 시작'], ['prog:d5', '프로그램도 ▼']]],
    [LOOK.weak]: [[['chart', '시가 점선 근처'], ['prog:d5', '프로그램 ▼'], ['cards:card-fut', '선물 ▼']]],
    [LOOK.spike]: [[['chart', '개장 직후 급등'], ['prog:d5', '프로그램은 ▼']]],
    [LOOK.back]: [[['chart', '급등을 다 되돌림 · 저점 멈춤']]],
  });
  Object.assign(MT.thinkMap.openbet, {
    [LOOK.fake]: '예상가가 뛴다 → 아직 취소할 수 있는 주문이다 → 08:58 전 숫자는 버린다.',
    [LOOK.real]: '마감 1분 전 → 갭 +4.5%, 예상 거래대금 50억 원 이상 → 후보 합격, 사는 것은 09:03 뒤.',
    [LOOK.dump]: '후보로 합격했어도 개장 매물은 나온다 → 지금은 지켜본다.',
    [LOOK.cross]: '시가를 넘었다 + 프로그램이 산다 + 선물이 버틴다 → 지금 산다.',
    [LOOK.out]: '프로그램이 먼저 판다 → 선물이 좋아도 이 종목은 정리한다.',
    [LOOK.both]: '1번이 더 올랐다 → 그만큼 팔 사람도 많다 → 누가 먼저 시가를 회복하나.',
    [LOOK.lead]: '1번은 시가에서 멀다, 2번은 얕게 눌렸다 → 신호는 2번에서 먼저 나온다.',
    [LOOK.fut]: '선물이 밀린다 → 프로그램 매도가 따라올 수 있다 → 재돌파를 더 엄하게 본다.',
    [LOOK.weak]: '선은 넘었다 → 큰손은 판다 → 받쳐 줄 사람이 없다, 안 산다.',
    [LOOK.spike]: '놓칠 것 같다 → 그런데 큰손은 판다 → 09:03까지 손을 뗀다.',
    [LOOK.back]: '급등이 다 꺼졌다 → 매물이 나올 만큼 나왔다 → 시가를 다시 넘는지 본다.',
  });
  MT.thinkFlow.openbet.splice(3, 0, ['프로그램이 ▲이고 선물이 버티나?', '산다', '시가를 넘어도 사지 않는다']);

  Object.assign(MT.psychData.openbet, {
    [V.pre]: {
      mind: '장전에 예상체결가가 크게 뛰면 좋은 재료가 나온 것처럼 보여 마음이 급해집니다. 일부 주문은 관심을 끌려고 넣었다가 마감 전에 거둬들입니다.',
      flow: '동시호가 앞부분의 가격은 취소될 주문에 끌려 다니고, 마감이 가까울수록 실제로 살 주문이 남아 예상체결가와 거래대금이 한곳으로 모입니다.',
      why: '08:59의 숫자로 후보를 고르고 09:03 뒤 재돌파에서 사면, 허수에 속을 일이 줄고 손절선도 시가로 분명해집니다.',
      trap: '08:59까지 좋았어도 개장 뒤 시가를 회복하지 못하는 날이 있습니다. 장전 합격은 지켜볼 이유일 뿐 살 이유가 아닙니다.',
      sources: ['src_bible', 'lit_berkman2012'],
    },
    [V.two]: {
      mind: '등락률이 큰 종목이 더 강해 보여 눈과 손이 먼저 갑니다. 조용한 쪽은 이미 뒤처진 종목처럼 느껴집니다.',
      flow: '크게 오른 채 시작한 종목은 팔고 싶은 사람도 많아 깊게 밀리고, 적당히 오른 종목은 매물이 가벼워 시가를 먼저 회복하기 쉽습니다.',
      why: '시가를 먼저 회복했다는 것은 개장 매물을 더 빨리 받아 냈다는 뜻입니다. 눈에 띄는 정도가 아니라 이 신호로 고릅니다.',
      trap: '1번이 뒤늦게 살아나는 날도 있습니다. 그때도 2번을 팔고 옮겨 타지 말고, 산 종목의 신호대로 마무리합니다.',
      sources: ['src_bible', 'lit_barber2008'],
    },
    [V.weak]: {
      mind: '기다리던 시가 점선을 넘는 순간, 다른 조건을 잊고 매수 단추부터 누르고 싶어집니다.',
      flow: '작은 체결만으로 선을 넘은 값은 받쳐 주는 돈이 얇습니다. 선물이 밀리고 프로그램이 팔면 몇 초 만에 시가 아래로 무너지기 쉽습니다.',
      why: '재돌파는 가격·수급·큰 체결이 함께일 때 뜻이 있습니다. 하나만 맞은 신호를 거르면 잦은 손절이 줄어듭니다.',
      trap: '거른 뒤에 오르는 날도 있습니다. 프로그램이 ▲로 돌아서며 시가를 다시 넘으면 그때 새로 판단하면 됩니다.',
      sources: ['src_bible', 'src_scenario'],
    },
    [V.early]: {
      mind: '개장 직후 치솟는 값을 보면 "지금 안 사면 놓친다"는 마음이 가장 커집니다. 먼저 산 사람에게는 그 매수가 팔 기회입니다.',
      flow: '첫 급등은 개인의 시장가 매수로 만들어지는 일이 많고, 그 매수가 끊기면 차익 매물과 손절이 겹쳐 시가 아래까지 되돌리기 쉽습니다.',
      why: '09:03까지 기다리면 첫 급등의 매물이 소화됐는지 볼 수 있고, 재돌파에서 사면 손절선이 바로 아래라 틀려도 작게 잃습니다.',
      trap: '되돌림 없이 그대로 가 버리는 날도 있습니다. 그날은 내 자리가 아니었던 것으로 보고 따라가지 않습니다.',
      sources: ['src_bible', 'lit_barber2008'],
    },
  });
  MT.openbetScen2 = { variants: NEW, V: V, FUT: FUT };
})(typeof window !== 'undefined' ? window : globalThis);
