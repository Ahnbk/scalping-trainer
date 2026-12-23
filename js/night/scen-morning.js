/* 퇴근 후 과정 — 움직이는 훈련 ② 다음 날 아침 (08:00 장 시작 전 → 오전). 5가지 상황. 기준은 레슨 W6.
   시각: 0~4초 = 어제 19:50, 4~20초 = 08:00~08:50, 20초부터 09:00 (1초 = 10초). scen-night.js 뒤에 읽는다. */
(function (root) {
  const MT = root.MT, N = MT.night;
  const PRE = 4, OPEN = 20;
  const LOOK = {
    pre: '08시: 장 시작 전 값과 내 손익',
    preBad: '08시: 장 시작 전부터 밀리는 값과 내 손익',
    open: '09시: 새 시가 점선과 내 손익',
    belowOpen: '09시: 오늘 시가 점선 아래로 내려왔는지',
    dip: '09시: 산 값 아래로 내려왔는데 프로그램 증감은 +',
    big: '09시: 산 값보다 +5%를 넘긴 시작',
    late: '오전: 시계가 10:30을 넘었는지와 조용한 내 손익',
    after: '오전: 정리한 뒤의 가격',
  };
  const CLOCK = [{ from: 0, at: '19:50:00', scale: 60 }, { from: PRE, at: '08:00:00', scale: 187, day: 1 }, { from: OPEN, at: '09:00:00', scale: 10, day: 1 }];

  function build(seed, v) {
    const r = MT.rng(seed), variant = MT.pickVariant(r, sc.variants, v), f = N.frame(r), d = (g) => f.d(g);
    const nas = { name: '나스닥100 선물', role: '미국 · 보기', prev: 21000, startPct: 0.3, liqEok: 50, display: 'summary', segs: [
      { from: 0, to: PRE, pct: 0.3, tempo: 2, buy: 0.5, size: 1, noise: 0, status: '안정' },
      { from: PRE, to: 400, jump: true, pct: variant === '08시급락_먼저정리' ? -1.8 : 0.5, tempo: 1, buy: 0.5, size: 1, noise: 0, status: '밤사이 마감' }] };
    // 장 시작 전 값 a → b (산 값 대비 %), 그 뒤 09:00 시가 o
    const pre = (a, b, why) => [
      { from: 0, to: PRE, after: true, pct: f.e(1.008), tempo: 4, buy: 0.55, size: 0.03, prog: 0, noise: 0, status: '어제저녁 매수 뒤' },
      { from: PRE, to: PRE + 1, newDay: true, nxtPre: true, jump: true, pct: d(a), tempo: 4, buy: 0.5, size: 0.02, prog: 0, noise: 0, status: '장 시작 전 시장' },
      { from: PRE + 1, to: OPEN, nxtPre: true, pct: d(b), tempo: 4, buy: b >= a ? 0.6 : 0.3, size: 0.02, prog: 0, noise: 0, status: '장 시작 전 시장', why: why }];
    const open = (o) => ({ from: OPEN, to: OPEN + 1, reopen: true, jump: true, auction: true, pct: d(o), noise: 0, status: '09:00 시가' });
    const seg = (from, to, g, buy, prog, status, why) => ({ from: from, to: to, pct: d(g), tempo: 8, buy: buy, size: 0.06, prog: prog, noise: 0, status: status, why: why });
    const spec = { duration: 56, trade: 'tgt', betWon: 1e7, startPosition: true, clock: CLOCK.map((c) => Object.assign({}, c)), stocks: { nas: nas } };
    const out = (segs, guides, checks) => {
      spec.stocks.tgt = { name: f.name, role: '어제저녁에 산 종목', prev: f.prev, closePx: f.close, startPct: f.e(1.008), liqEok: 1.8, valueStart: 1400, progStart: 175, progQty: 200, lines: [{ price: f.close, label: '어제 종가', color: '#6b7280' }], segs: segs };
      return { variantName: variant, guides: guides, checks: checks, spec: spec };
    };
    const NOADD = { min: 0, max: 0, ok: '아침에 더 사지 않았습니다.', high: '아침에 더 샀습니다. 종가 베팅은 다음 날 파는 매매입니다. 아침 물타기가 가장 크게 다칩니다.' };
    const openCut = { when: (sim) => sim.t > 32 && sim.pos.qty > 0 && sim.target().price < sim.target().openPx, target: 'chart', wait: 'sellAll', sit: '오늘 시가 점선 아래로 내려왔습니다.', look: LOOK.belowOpen, why: '시가가 깨지면 남은 것도 정리합니다. 오전 안에 자리를 비우고 저녁에 다시 봅니다.', act: '[전량 매도]를 누르십시오.' };

    if (variant === '갭상승_절반뒤시가') return out(pre(1.6, 2.4).concat([open(3.0), seg(OPEN + 1, 31, 4.1, 0.7, 2, '갭상승 유지'), seg(31, 42, 1.8, 0.3, -1.5, '시가 아래로', '아침에 따라 산 사람들의 매도가 나옵니다.'), seg(42, 400, 0.2, 0.3, -1.5, '되밀림')]), [
      { t: 6, target: 'pos', sit: '08:06. 장 시작 전부터 산 값보다 높습니다. 아직 호가가 얇아 값이 쉽게 바뀝니다.', look: LOOK.pre, why: '팔 가격과 자를 가격을 지금 적어 둡니다. 09:00에 새로 고민하지 않기 위해서입니다.', act: '두 가격을 정하고 09:00을 기다리십시오.' },
      { t: OPEN + 2.5, target: 'pos', wait: 'sellHalf', sit: '09:00. 산 값보다 +3% 높게 시작했습니다.', look: LOOK.open, why: '산 값에서 +2~5%면 바로 절반 이상 팝니다. 노린 것이 나왔습니다.', act: '[절반 매도]를 누르십시오.' }, openCut],
    { adds: NOADD, partial: { gain: 2 }, exit: { when: 'belowOpen', after: 31, within: 4, label: '오늘 시가 이탈' } });

    if (variant === '08시급락_먼저정리') return out(pre(-0.9, -3.4, '밤사이 미국이 밀리며 장 시작 전부터 팔려는 사람이 많습니다.').concat([open(-6.0), seg(OPEN + 1, 400, -7.4, 0.22, -3, '갭하락', '시가부터 더 낮게 시작했습니다.')]), [
      { t: 9, target: 'pos', wait: 'sellAll', sit: '08:16. 산 값보다 −1.5% 안팎까지 밀렸고 멈출 기미가 없습니다.', look: LOOK.preBad, why: '09:00을 기다리면 더 낮은 값에 시작할 수 있습니다. 시장가가 없는 시간이라 몇 호가 아래 지정가로 바로 나옵니다.', act: '[전량 매도]를 누르십시오.' },
      { t: OPEN + 4, target: 'chart', ifFlat: true, sit: '09:00. 훨씬 낮은 값에 시작했습니다.', look: LOOK.after, why: '08시대에 정리해 손실을 절반 아래로 줄였습니다.', act: '확인하고 넘어갑니다.' }],
    { adds: NOADD, exit: { at: 7, within: 9, early: true, label: '장 시작 전 −1.5% 안팎까지 밀림' } });

    if (variant === '잠깐이탈_프로그램매수') { spec.duration = 64; return out(pre(0.4, 0.6).concat([open(0.6), seg(OPEN + 1, 26, -0.6, 0.45, 2, '산 값 아래로 잠깐', '값은 내려왔지만 프로그램은 계속 사고 있습니다.'), seg(26, 34, 1.6, 0.68, 2.5, '되찾음'), seg(34, 43, 3.4, 0.72, 2.5, '상승'), seg(43, 54, 0.1, 0.27, -2.5, '프로그램 매도 전환', '프로그램이 팔기 시작했습니다.'), seg(54, 400, -1.2, 0.3, -2, '되밀림')]), [
      { t: 24.5, target: 'prog', sit: '09:00. 산 값 아래로 내려왔습니다. 그런데 프로그램은 사고 있습니다.', look: LOOK.dip, why: '자르는 조건은 "산 값 이탈"과 "프로그램 매도"가 함께일 때입니다. 하나만 보이니 09:03까지 봅니다. 다만 −1.5%에 닿으면 이유를 묻지 않고 자릅니다.', act: '팔지도 더 사지도 말고 지켜보십시오.' },
      { t: 41, target: 'pos', wait: 'sellHalf', sit: '09:03. 산 값을 되찾고 +2%를 넘겼습니다.', look: LOOK.open, why: '노린 폭이 나왔으니 절반을 먼저 챙깁니다.', act: '[절반 매도]를 누르십시오.' },
      Object.assign({}, openCut, { when: (sim) => sim.t > 45 && sim.pos.qty > 0 && sim.target().price < sim.target().openPx })],
    { adds: NOADD, partial: { gain: 2 }, exit: { when: 'belowOpen', after: 43, within: 4, label: '오늘 시가 이탈' } }); }

    if (variant === '크게뜸_대부분정리') return out(pre(4.6, 5.8, '밤사이 같은 업종의 미국 대형주가 크게 올랐습니다.').concat([open(6.6), seg(OPEN + 1, 24, 6.9, 0.6, 1, '크게 뜬 시작'), seg(24, 34, 3.4, 0.24, -3, '차익 매물', '기다리던 사람들이 한꺼번에 팝니다.'), seg(34, 400, 1.2, 0.3, -2, '되밀림')]), [
      { t: 7, target: 'pos', sit: '08:09. 장 시작 전에 이미 산 값보다 +4%를 넘었습니다.', look: LOOK.pre, why: '이때 나눠 팔아도 됩니다. 기다린다면 09:00 시작하자마자 팔 준비를 합니다.', act: '팔 준비를 하십시오.' },
      { t: OPEN + 2, target: 'pos', wait: 'sellAll', sit: '09:00. 산 값보다 +6% 넘게 시작했습니다.', look: LOOK.big, why: '+5%를 넘기면 노린 것보다 크게 나온 것입니다. 욕심내지 않고 시가 근처에서 다 정리합니다.', act: '[전량 매도]를 누르십시오.' },
      { t: 40, target: 'chart', ifFlat: true, sit: '정리한 뒤에 크게 되밀렸습니다.', look: LOOK.after, why: '크게 뜬 날은 어제 산 사람 모두가 팔고 싶은 날입니다.', act: '확인하고 넘어갑니다.' }],
    { adds: NOADD, exit: { at: OPEN + 1, within: 6, early: true, label: '+5% 넘는 갭' } });

    // 조용한종목_오전안에
    spec.duration = 74;
    spec.clock = CLOCK.concat([{ from: 30, at: '09:30:00', scale: 180, day: 1 }]); // 30초 = 09:30, 50초 = 10:30, 60초 = 11:00
    return out(pre(0.2, 0.4).concat([open(0.5), seg(OPEN + 1, 30, 0.7, 0.52, 0.2, '조용함'), seg(30, 60, 0.5, 0.5, 0, '거래 줄어듦', '거래가 줄고 값이 거의 움직이지 않습니다.'), seg(60, 400, -2.2, 0.3, -1.5, '오전 힘이 빠짐', '사는 사람이 없어지자 천천히 밀립니다.')]), [
      { t: 26, target: 'pos', sit: '09:01. 산 값 근처에서 조용합니다. 자를 이유도, 챙길 폭도 아직 없습니다.', look: LOOK.open, why: '산 값과 시가를 지키는 동안은 봅니다. 대신 끝나는 시각을 정해 둡니다. 10:30입니다.', act: '10:30까지만 봅니다.' },
      { t: 51, target: 'clock', wait: 'sellAll', sit: '10:33. 정해 둔 시각이 지났습니다. 여전히 조용합니다.', look: LOOK.late, why: '아침에 안 나온 움직임을 오후까지 기다리지 않습니다. 돈을 비워 두어야 저녁에 더 좋은 자리를 살 수 있습니다.', act: '[전량 매도]를 누르십시오.' },
      { t: 70, target: 'chart', ifFlat: true, sit: '정리한 뒤에 힘없이 밀렸습니다.', look: LOOK.after, why: '손실 없이 끝낸 것만으로 충분합니다.', act: '확인하고 넘어갑니다.' }],
    { adds: NOADD, exit: { at: 50, within: 11, early: true, label: '10:30 (늦어도 11:00)' } });
  }

  const sc = {
    id: 'w-morning', title: '다음 날 아침 정리 (08:00 → 오전)', chapter: '6장', lesson: 'W6',
    summary: '어제저녁에 산 종목을 들고 아침을 맞습니다. 갭에 절반을 팔지, 3분 안에 자를지, 조금 더 볼지를 값과 프로그램으로 정합니다.',
    scene: '어제저녁에 한 종목을 샀습니다. 아침 8시에도 거래되는 종목이라 장 시작 전 시장(대체거래소)에서 팔 수 있습니다. 오늘 오전 안에 모두 정리해야 합니다.',
    layout: '맨 위 나스닥 선물 카드 · 산 종목 호가창 · 차트(어제 종가와 오늘 시가 점선) · 프로그램 · 체결창 · 보유 줄',
    variants: ['갭상승_절반뒤시가', '잠깐이탈_프로그램매수', '08시급락_먼저정리', '크게뜸_대부분정리', '조용한종목_오전안에'],
    watch: [['+2~5%', '바로 절반 이상, 나머지는 시가 이탈'], ['+5% 넘게', '시가 근처에서 대부분'], ['산 값 아래 + 프로그램 매도', '바로(3분 안), 프로그램이 사도 −1.5%면 전부'], ['늦어도', '10:30~11:00에는 끝']],
    build: (seed, v) => build(seed, v),
  };
  N.scenarios.push(sc);

  Object.assign(MT.lookMarks, {
    [LOOK.pre]: [[['book:band', '장 시작 전 실시간 값'], ['pos:pl', '내 손익']], 'pnl'],
    [LOOK.preBad]: [[['book:band', '장 시작 전부터 밀림'], ['pos:pl', '내 손익 −1.5% 안팎'], ['clock', '09:00까지 기다리지 않음']], 'pnl'],
    [LOOK.open]: [[['pos:pl', '내 손익'], ['chart', '새 "시가" 점선']], 'pnl'],
    [LOOK.belowOpen]: [[['chart', '"시가" 점선 아래로'], ['prog:d5', '프로그램 증감 −']]],
    [LOOK.dip]: [[['pos:pl', '내 손익 − (잠깐 산 값 아래)'], ['prog:d5', '프로그램 증감 +(빨강)']], 'pnl'],
    [LOOK.big]: [[['pos:pl', '내 손익 +5% 넘게'], ['chart', '새 "시가" 점선']], 'pnl'],
    [LOOK.late]: [[['clock', '10:30이 지남'], ['pos:pl', '내 손익 그대로']], 'pnl'],
    [LOOK.after]: [[['chart', '그 뒤의 가격']]],
  });
  MT.thinkMap['w-morning'] = {
    [LOOK.pre]: '산 값보다 위다 → 팔 가격과 자를 가격을 적는다 → 9시를 본다.',
    [LOOK.preBad]: '벌써 −1.5% 근처다 → 9시에는 더 낮을 수 있다 → 지금 나온다.',
    [LOOK.open]: '산 값에서 몇 %인가 → +2%를 넘으면 절반 → 아니면 시가를 본다.',
    [LOOK.belowOpen]: '시가가 깨졌다 → 남은 것도 판다.',
    [LOOK.dip]: '값은 밀렸는데 프로그램은 산다 → 자를 조건이 하나뿐이다 → 3분까지 본다.',
    [LOOK.big]: '+5%를 넘겼다 → 다들 팔고 싶다 → 먼저 판다.',
    [LOOK.late]: '10시 반이다 → 안 나온 것이다 → 비우고 저녁을 준비한다.',
    [LOOK.after]: '판 뒤의 일은 알 수 없다 → 정한 대로 했는지만 본다.',
  };
  MT.thinkFlow['w-morning'] = [['산 값보다 +5%를 넘겨 시작했나?', '시가 근처에서 대부분 정리', '다음을 본다'], ['+2~5%인가?', '절반 이상 팔고 나머지는 시가 이탈에', '다음을 본다'], ['산 값 아래이고 프로그램도 파나?', '−1.5%까지 기다리지 않고 바로 끝', '10:30까지만 보고 정리']];
  MT.variantInfo['w-morning'] = {
    '갭상승_절반뒤시가': ['수익', '+3% 갭 → 절반 → 시가 이탈에 나머지'],
    '잠깐이탈_프로그램매수': ['수익', '산 값 아래로 잠깐, 프로그램은 매수 → 지켜봄 → +2%에 절반'],
    '08시급락_먼저정리': ['손절', '장 시작 전부터 밀림 → 09:00을 기다리지 않고 지정가 정리'],
    '크게뜸_대부분정리': ['수익', '+6% 넘는 갭 → 시가 근처에서 다 정리'],
    '조용한종목_오전안에': ['본전', '10:30까지 조용 → 오전 안에 정리'],
  };
})(typeof window !== 'undefined' ? window : globalThis);
