/* 시가 베팅 훈련 새 상황 3개 (v25): 10분 시간 손절 · 고갭 눌림 뒤 재돌파 · 조용한 NXT 뒤 본장 수급.
   scen-open.js의 openbet에 상황만 더한다 (scen-day-extra2.js 뒤에 읽음). 진입은 모두 09:03 뒤 시가 재돌파. */
(function (root) {
  const MT = root.MT;
  const sc = MT.scenarioById('openbet');
  if (!sc) return;
  const X = 26; // 시가 재돌파 = 09:03:15
  const LOOK = {
    gap: '차트의 시가 점선과 전일 종가 대비 등락률',
    hold: '차트의 저점이 멈추고 체결이 줄어듦 (고갭 눌림)',
    cross: '시가 점선 재돌파 + 프로그램 ▲ (시가 베팅)',
    flat: '시가 바로 위에서 멈춘 가격과 느려진 체결',
    time: '산 뒤 10분이 지난 시계와 제자리 손익',
    out: '프로그램 순매수 ▼ 전환 (시가 베팅 나머지 정리)',
  };
  const CLOCK = [{ from: 0, at: '09:00:00', scale: 7.5 }, { from: X, at: '09:03:15', scale: 2 }];
  const INFO = {
    '10분시간손절': ['정리', '+4% 갭 → 시가 재돌파 매수 → 10분 동안 제자리 → 시간으로 정리'],
    'NXT과열_눌림재돌파': ['수익', 'NXT 과열 뒤 +8.5% 갭 → 따라 사지 않고 눌림 대기 → 시가 재돌파에 절반 금액 매수 → 분할 익절'],
    '조용한NXT_본장수급': ['수익', '조용한 NXT → +4% 갭 → 얕은 눌림 → 시가 재돌파 매수 → 분할 익절'],
  };

  const buyGuide = (sit, why) => ({ t: X + 0.25, target: 'chart', wait: 'buy', sit: sit, look: LOOK.cross, why: why, act: '[매수]를 누르십시오.' });
  const BUILD = {
    '10분시간손절': (n, r) => {
      const prev = r.int(60, 180) * 100, T = 62; // 62초 = 산 지 10분 남짓 (시계 배속)
      return { prev: prev, start: 4, st: { liqEok: 4, valueStart: 420, progStart: 10, progQty: 300, segs: [
        { from: 0, to: 12, pct: 2.4, tempo: 13, buy: 0.2, size: 0.3, prog: -1.2, status: '개장 매물', why: '어제 산 사람들이 갭에 차익 물량을 던집니다.' },
        { from: 12, to: 20, pct: 2.6, tempo: 4, buy: 0.5, size: 0.2, prog: 0, noise: 1, status: '매물 멈춤' },
        { from: 20, to: X, pct: 3.8, tempo: 9, buy: 0.74, size: 0.28, prog: 1.6 },
        { from: X, to: X + 2, jump: true, pct: 4.8, tempo: 13, buy: 0.84, size: 0.35, prog: 2.6, status: '시가 재돌파', why: '당일 시가를 다시 뚫었습니다.' },
        { from: X + 2, to: 36, pct: 4.9, tempo: 5, buy: 0.52, size: 0.2, prog: 0.3, status: '힘이 붙지 않음', why: '재돌파는 했지만 따라 사는 돈이 없습니다.' },
        { from: 36, to: T + 6, pct: 4.8, tempo: 2.5, buy: 0.5, size: 0.14, prog: 0, status: '제자리', why: '10분이 다 되도록 +1%를 가지 못합니다.' },
        { from: T + 6, to: 200, pct: 2.2, tempo: 9, buy: 0.2, size: 0.3, prog: -3, bidMul: 0.6, status: '기다리던 물량이 나옴', why: '안 가는 것을 본 사람들이 한꺼번에 팝니다.' },
      ] }, guides: [
        { t: 3, target: 'chart', sit: '+4% 갭으로 시작했고 개장 매물이 나옵니다.', look: LOOK.gap, why: '+2~+7%는 가장 좋은 갭 구간입니다. 그래도 09:03까지는 지켜봅니다.', act: '지켜보십시오.' },
        buyGuide('시가 점선을 다시 넘었고 프로그램도 ▲입니다.', '조건이 채워졌으니 삽니다. 손절선은 시가 바로 아래, 시간 제한은 10분입니다.'),
        { t: 46, target: 'trades', sit: '산 뒤 몇 분이 지났는데 값이 제자리이고 체결이 느려졌습니다.', look: LOOK.flat, why: '시가 베팅은 개장 직후의 힘을 먹는 매매입니다. 힘이 없으면 기다릴 까닭도 줄어듭니다.', act: '10분이 될 때까지 +1%를 가는지만 봅니다. 더 사지 않습니다.' },
        { t: T, target: 'pos', wait: 'sellAll', sit: '산 지 10분이 지났습니다. 아직 +1%를 못 갔습니다.', look: LOOK.time, why: '시가를 깨지 않았어도 시간으로 자릅니다. 본전 근처에서 나오는 것이 이 매매의 좋은 마무리입니다.', act: '[전량 매도]로 정리하십시오.' },
      ], checks: { entry: { from: X, to: X + 5, lateTo: X + 10 }, exit: { at: T, within: 5, early: true, label: '10분 시간 손절' } },
      dur: 78, bet: 2e7, clock: CLOCK.concat([{ from: 32, at: '09:03:27', scale: 20 }]) };
    },
    'NXT과열_눌림재돌파': (n, r) => {
      const prev = r.int(60, 180) * 100;
      return { prev: prev, start: 8.5, st: { liqEok: 5, valueStart: 780, progStart: 15, progQty: 400, segs: [
        { from: 0, to: 13, pct: 5.4, tempo: 14, buy: 0.18, size: 0.4, prog: -2.4, status: 'NXT 차익 매물', why: 'NXT에서 먼저 산 사람들이 정규장이 열리자 팝니다.' },
        { from: 13, to: 20, pct: 5.7, tempo: 4, buy: 0.52, size: 0.2, prog: 0.2, noise: 1, status: '눌림 멈춤', why: '저점이 더 내려가지 않습니다.' },
        { from: 20, to: X, pct: 8.2, tempo: 11, buy: 0.8, size: 0.32, prog: 3, status: '시가 쪽으로 반등' },
        { from: X, to: X + 2, jump: true, pct: 9.3, tempo: 14, buy: 0.87, size: 0.42, prog: 4, status: '시가 재돌파', why: 'NXT 고점이던 시가를 다시 넘었습니다.' },
        { from: X + 2, to: 56, pct: 12.6, tempo: 10, buy: 0.74, size: 0.34, prog: 2.6 },
        { from: 56, to: 60, pct: 12.4, tempo: 6, buy: 0.34, size: 0.34, prog: -3.4, status: '프로그램 매도 전환' },
        { from: 60, to: 200, pct: 9.4, tempo: 9, buy: 0.2, size: 0.38, prog: -4.2, bidMul: 0.6 },
      ] }, guides: [
        { t: 3, target: 'chart', sit: 'NXT에서 이미 +8%대까지 올랐던 종목이 +8.5%로 시작하자마자 밀립니다.', look: LOOK.gap, why: '+7~+10% 갭은 차익 매물이 많습니다. 09:00에 따라 사면 이 매물을 받게 됩니다.', act: '사지 말고 지켜보십시오.' },
        { t: 16, target: 'chart', sit: '저점이 더 안 내려가고 파는 체결이 줄었습니다. 전일 종가 위를 지키고 있습니다.', look: LOOK.hold, why: '눌림이 끝나 간다는 준비 신호입니다. 살 때는 시가를 다시 넘는 순간입니다.', act: '시가 점선을 보며 기다리십시오.' },
        buyGuide('눌림 뒤 시가 점선을 다시 넘었고 프로그램이 강하게 삽니다.', '갭이 큰 구간이라 금액은 평소의 절반(1,000만 원)입니다. 손절선은 시가 바로 아래입니다.'),
        MT.halfGuide(1.5, ' 고갭 종목은 되밀림이 빠르니 절반을 먼저 챙깁니다.'),
        { t: 57, target: 'prog', wait: 'sellAll', sit: '값은 버티는데 프로그램이 매도로 돌아섰습니다.', look: LOOK.out, why: '끌어올리던 힘이 빠졌습니다. 값이 버틸 때 정리합니다.', act: '[전량 매도]를 누르십시오.' },
      ], checks: { entry: { from: X, to: X + 5, lateTo: X + 10 }, partial: { gain: 1.5 }, exit: { at: 57, within: 5, early: true, label: '프로그램 매도 전환' } },
      dur: 70, bet: 1e7, clock: CLOCK };
    },
    '조용한NXT_본장수급': (n, r) => {
      const prev = r.int(60, 180) * 100;
      return { prev: prev, start: 4, st: { liqEok: 5, valueStart: 540, progStart: 25, progQty: 450, segs: [
        { from: 0, to: 9, pct: 2.9, tempo: 11, buy: 0.3, size: 0.28, prog: -0.6, status: '얕은 개장 매물', why: 'NXT에서 미리 산 사람이 적어 팔 물량도 적습니다.' },
        { from: 9, to: 20, pct: 3.1, tempo: 5, buy: 0.56, size: 0.22, prog: 0.8, noise: 1, status: '얕은 눌림 · 저점 유지' },
        { from: 20, to: X, pct: 3.8, tempo: 9, buy: 0.76, size: 0.3, prog: 2.4 },
        { from: X, to: X + 2, jump: true, pct: 5.0, tempo: 15, buy: 0.88, size: 0.45, prog: 4.5, status: '시가 재돌파', why: '정규장 수급이 붙으며 시가를 다시 넘었습니다.' },
        { from: X + 2, to: 56, pct: 9.4, tempo: 11, buy: 0.76, size: 0.38, prog: 3.2 },
        { from: 56, to: 60, pct: 9.2, tempo: 6, buy: 0.34, size: 0.34, prog: -3.4, status: '프로그램 매도 전환' },
        { from: 60, to: 200, pct: 7, tempo: 9, buy: 0.2, size: 0.38, prog: -4.2, bidMul: 0.6 },
      ] }, guides: [
        { t: 3, target: 'chart', sit: 'NXT에서는 +1%대로 조용했는데, 08:55 뒤 돈이 몰려 +4%로 시작했습니다.', look: LOOK.gap, why: '팔 사람이 적은 준비형이고 갭도 +2~+7% 안입니다. 먼저 볼 후보지만 09:03까지는 지켜봅니다.', act: '지켜보십시오.' },
        { t: 14, target: 'chart', sit: '밀림이 얕고 저점이 그대로입니다.', look: LOOK.hold, why: '매물이 적다는 뜻입니다. 그래도 시가 아래에서는 미리 사지 않습니다.', act: '시가 점선을 보며 기다리십시오.' },
        buyGuide('시가 점선을 다시 넘었고 프로그램 매수가 크게 붙었습니다.', '갭·NXT·수급이 모두 맞은 자리입니다. 손절선은 시가 바로 아래(−1~−2%)입니다.'),
        MT.halfGuide(1.5, ' 정규장 수급이 이어지고 있습니다.'),
        { t: 57, target: 'prog', wait: 'sellAll', sit: '값은 버티는데 프로그램이 매도로 돌아섰습니다.', look: LOOK.out, why: '끌어올리던 힘이 빠졌습니다. 남은 물량을 정리합니다.', act: '[전량 매도]를 누르십시오.' },
      ], checks: { entry: { from: X, to: X + 5, lateTo: X + 10 }, partial: { gain: 1.5 }, exit: { at: 57, within: 5, early: true, label: '프로그램 매도 전환' } },
      dur: 70, bet: 2e7, clock: CLOCK };
    },
  };

  const NEW = Object.keys(BUILD), orig = sc.build.bind(sc);
  NEW.forEach((v) => { if (sc.variants.indexOf(v) < 0) sc.variants.push(v); });
  Object.assign(MT.variantInfo.openbet, INFO);
  sc.build = function (seed, v) {
    const r = MT.rng(seed), picked = MT.pickVariant(r, sc.variants, v);
    if (!BUILD[picked]) return orig(seed, picked);
    const [n1] = MT.scenNames(r), b = BUILD[picked](n1, r);
    const st = Object.assign({ name: n1, role: '주문 종목', prev: b.prev, startPct: b.start, openPx: MT.roundTick(b.prev * (1 + b.start / 100)) }, b.st);
    return { variantName: picked, guides: b.guides, checks: b.checks,
      spec: { duration: b.dur, clock: b.clock, trade: 'tgt', betWon: b.bet, chartFirst: true, stocks: { tgt: st } } };
  };

  Object.assign(MT.lookMarks, {
    [LOOK.gap]: [[['chart', '시가 점선 — 오늘의 기준']]],
    [LOOK.hold]: [[['chart', '저점이 더 안 내려감'], ['trades:tempo', '체결이 줄어듦']]],
    [LOOK.cross]: [[['chart', '시가 점선 위로'], ['prog:d5', '프로그램 ▲']]],
    [LOOK.flat]: [[['chart', '시가 바로 위에서 멈춤'], ['trades:tempo', '느려진 체결']]],
    [LOOK.time]: [[['pos:pl', '10분째 +1% 미만'], ['chart', '제자리']], 'pnl'],
    [LOOK.out]: [[['prog:d5', '프로그램 ▼ 전환']], 'prog'],
  });
  Object.assign(MT.thinkMap.openbet, {
    [LOOK.gap]: '갭이 몇 %인가 → 구간이 비중을 정한다 → 09:03까지는 손을 뗀다.',
    [LOOK.hold]: '저점이 멈췄다 → 팔 사람이 줄었다 → 시가를 넘기 전엔 아직 안 산다.',
    [LOOK.cross]: '시가를 다시 넘었다 + 프로그램이 산다 → 지금 산다, 손절선은 시가 아래.',
    [LOOK.flat]: '샀는데 안 간다 → 따라 사는 돈이 없다 → 10분까지만 본다, 더 사지 않는다.',
    [LOOK.time]: '10분이 지났고 +1%도 못 갔다 → 노린 힘이 없다 → 본전 근처에서 나온다.',
    [LOOK.out]: '프로그램이 먼저 판다 → 값이 버틸 때 나머지를 정리한다.',
  });
  Object.assign(MT.psychData.openbet, PSYCH());
  function PSYCH() {
    return {
      '10분시간손절': {
        mind: '재돌파에 들어간 사람들은 곧 튈 것이라 기대하지만, 몇 분이 지나도 값이 제자리면 "조금만 더"와 "나만 물린 것 아닌가" 사이에서 흔들립니다.',
        flow: '따라 사는 돈이 없으면 체결이 마르고, 한 명이 먼저 팔기 시작할 때 기다리던 단타 물량이 함께 나와 시가 아래로 밀리기 쉽습니다.',
        why: '시가 베팅의 근거는 개장 직후의 힘입니다. 10분 안에 +1%도 못 갔다면 근거가 사라진 것이므로, 가격 손절선에 닿기 전에 시간으로 나오는 편이 손실이 작습니다.',
        trap: '나온 뒤에 오르는 날도 있습니다. 그래도 매번 기다리면 작은 본전 정리가 −2% 손절로 바뀌는 일이 더 많아집니다.',
        sources: ['src_bible', 'src_scenario', 'lit_odean1998'],
      },
      'NXT과열_눌림재돌파': {
        mind: 'NXT에서 이미 크게 오른 종목은 놓칠까 봐 09:00에 바로 사고 싶어지고, 먼저 산 사람은 정규장이 열리는 순간을 팔 기회로 봅니다.',
        flow: '개장과 함께 차익 매물이 쏟아져 깊게 눌린 뒤, 그 물량을 받아 낸 매수세가 시가이자 NXT 고점이던 값을 다시 넘으면 위로 새 파동이 붙기 쉽습니다.',
        why: '09:00에 따라 사면 눌림을 그대로 맞지만, 재돌파까지 기다리면 매물이 소화된 것을 확인하고 시가 바로 아래에 손절선을 둘 수 있습니다. 갭이 크니 금액은 절반입니다.',
        trap: '대부분의 과열 갭은 시가를 다시 넘지 못합니다. 재돌파가 안 나오면 사지 않고 끝내는 것이 정답입니다.',
        sources: ['src_bible', 'lit_berkman2012', 'lit_barber2008'],
      },
      '조용한NXT_본장수급': {
        mind: 'NXT에서 조용했던 종목은 눈에 띄지 않아 미리 산 사람이 적습니다. 08:55 뒤 돈이 몰리면 그제야 사람들이 알아보고 서두릅니다.',
        flow: '차익을 노리고 던질 물량이 적으니 개장 눌림이 얕고, 정규장 외국인·기관·프로그램 매수가 시가 위로 값을 밀어 올리기 쉽습니다.',
        why: '갭이 +2~+7% 안이고 매물이 가벼우며 수급이 새로 붙는 자리입니다. 그래도 시가 재돌파를 확인해야 손절선이 분명해집니다.',
        trap: '예상 거래대금만 보고 09:00에 바로 사면, 동시호가 주문이 허수였을 때 시가 아래로 밀리는 것을 그대로 맞습니다.',
        sources: ['src_bible', 'lit_berkman2012', 'lit_lou2019'],
      },
    };
  }
  MT.openbetScen = { variants: NEW };
})(typeof window !== 'undefined' ? window : globalThis);
