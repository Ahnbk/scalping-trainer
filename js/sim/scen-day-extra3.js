/* 하루 실전 확장 상황 3차 19종 — 얇은 장세(롤러코스터 · 급락 · 고갈장) 보강 (docs/plans/v15_day_scenarios_plan.md).
   scen-day-extra2.js와 같은 extend() 방식으로 기존 대본에 상황만 더한다 (score.js · engine.js 무수정).
   숫자 기준(거래대금 500억 · 프로그램 10~15% · 벽 70% 등)은 앱 레슨의 '흔히 보는 원칙 기준'이며 법규 수치가 아니다.
   제도 수치: 장 마감 동시호가 15:20~15:30 (KRX). 한국은행 기준금리 결정은 흔히 오전 10시 전후 발표. */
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
  const WATCH = '지켜보십시오.';
  const SELL = '[전량 매도]를 누르십시오.';
  const nb = (ok, bad) => ({ noEntry: true, noEntryOk: ok + ' 정답입니다.', noEntryBad: '샀습니다. 어긴 규칙: ' + bad });
  const card = (name, role, prev, start, segs, extra) => Object.assign({ name: name, role: role, prev: prev, startPct: start, liqEok: 50, display: 'summary', segs: segs }, extra || {});
  const fut = (segs, start) => card('코스피200 선물', '형님주 · 보기', 400, start, segs);
  const sam = (segs, start) => card('삼성전자', '형님주 · 보기', 70000, start, segs, { liqEok: 80, valueStart: 9000, progStart: -300 });
  const nasd = (segs, start) => card('나스닥100 선물', '미국 · 보기', 21000, start, segs);
  const S = (from, to, pct, status, o) => Object.assign({ from: from, to: to, pct: pct, tempo: 2, buy: 0.5, size: 1, noise: 0, status: status }, o || {});

  MT.dayScenKit = { extend: extend, nb: nb, fut: fut, sam: sam, nasd: nasd, S: S, NO_BUY: NO_BUY, SELL: SELL }; // scen-day-extra4.js가 같이 쓴다

  // ---------------------------------------------------------------- breakout 4종
  extend('breakout', ['대형주_프로그램변곡돌파', '급락장_역추세돌파함정', '고갈장_09시대_단독수급소액돌파', '고갈장_허수받침_윗꼬리함정'], {
    대형주_프로그램변곡돌파: ['수익', '롤러코스터장: 잡주 대신 대형주 — 프로그램 매수 변곡 + 50,000원 벽이 체결로 먹힐 때 소액 진입 → 절반 익절 → 프로그램 ▼ 정리'],
    급락장_역추세돌파함정: ['관망', '지수 −2%대 패닉장에서 개별주가 10,000원 벽을 넘는 시늉 → 따라 사는 돈이 없어 바로 되밀림'],
    고갈장_09시대_단독수급소액돌파: ['수익', '거래대금 고갈장이라도 09시대 단독 재료 + 거래대금 500억↑ + 프로그램 유입 종목만 소액 돌파 → 짧게 익절'],
    고갈장_허수받침_윗꼬리함정: ['관망', '10:15 거래대금 190억 종목이 작은 벽을 넘지만 매수 1~2호가 큰 받침이 허수 → 받침 취소와 함께 윗꼬리 급락'],
  }, (seed, v, r) => {
    const [, n2] = MT.scenNames(r);
    if (v === '대형주_프로그램변곡돌파') {
      const prev = 49800, P = (px) => (px / prev - 1) * 100;
      const st = { name: n2, role: '대형 주도주', prev: prev, startPct: P(49400), liqEok: 16, valueStart: 2800, progStart: -180, progQty: 300, segs: [
        { from: 0, to: 10, pct: P(49900), tempo: 6, buy: 0.62, size: 0.25, prog: 5, wall: { price: 50000, shares: 120000, eatFrom: 99, eatTo: 99 }, noise: 0, status: '프로그램 매수 변곡 · 50,000원 접근', why: '아침 약세 뒤 프로그램이 순매수로 방향을 틀며 50,000원 벽에 다가갑니다.' },
        { from: 10, to: 15, pct: P(49950), tempo: 14, buy: 0.9, size: 0.45, prog: 10, wall: { price: 50000, shares: 120000, eatFrom: 10, eatTo: 14.5, eatFrac: 0.82 }, noise: 0, status: '50,000원 벽 프로그램 긁기' },
        { from: 15, to: 48, pct: P(51250), tempo: 9, buy: 0.74, size: 0.35, prog: 7, noise: 0, status: '라운드피겨 안착 상승' },
        { from: 48, to: 52, pct: P(51150), tempo: 6, buy: 0.34, size: 0.3, prog: -8, noise: 0, status: '프로그램 매도 전환' },
        { from: 52, to: 200, pct: P(50150), tempo: 9, buy: 0.2, size: 0.35, prog: -10, noise: 0 },
      ] };
      return {
        variantName: v,
        guides: [
          { t: 3, target: 'prog', sit: '09:32. 미국 지표 발표로 출렁이는 날입니다. 아침에 밀리던 대형주에 프로그램 순매수가 들어오며 50,000원 벽(12만 주)에 다가갑니다.', look: '대형주 프로그램 변곡과 50,000원 매도벽', hint: '프로그램 [0778] 증감 방향과 50,000원 매도 잔량을 함께 보십시오.', why: '위아래로 크게 흔드는 날은 얇은 잡주보다 수급이 보이는 대형주가 덜 위험합니다. 아직 벽이 먹히기 전이니 기다립니다.', act: WATCH },
          MT.probeGuide(7.5, '50,000', ' 출렁이는 날이라 전체 금액도 소액(500만 원)입니다.', '프로그램 매수 전환이'),
          { t: 14.75, target: 'book', wait: 'buy', opt: 'add', sit: '50,000원 12만 주 벽이 붉은 체결과 프로그램 매수로 빠르게 줄었습니다!', look: '50,000원 벽 급감과 프로그램 매수', hint: '벽 잔량이 실제 체결로 줄어드는지 확인해 보십시오.', why: '흔히 벽의 70% 넘게 실제 체결로 먹힐 때 들어갑니다. 출렁이는 장이라 소액으로, 손절선은 50,000원 아래입니다.', act: '[2차 매수]를 누르십시오. 1차를 건너뛰었다면 여기서 2차만 사도 맞습니다.' },
          MT.halfGuide(1.2, ' 대형주는 파동이 묵직해서 일찍 절반을 챙깁니다.'),
          { t: 51.5, target: 'prog', wait: 'sellAll', sit: '프로그램 순매수가 매도로 돌아섰습니다.', look: '대형주 프로그램 증감 −', hint: '프로그램 [0778] 맨 위 줄 증감 방향을 보십시오.', why: '오름을 밀던 수급이 빠집니다. 출렁이는 날은 더 기다리지 않고 남은 물량을 정리합니다.', act: SELL },
        ],
        checks: { pyramid: {}, entry: { from: 13.5, to: 19, lateTo: 24 }, partial: { gain: 1.0 }, exit: { at: 51, within: 5, early: true, label: '프로그램 매도 전환' } },
        spec: { duration: 72, clockStart: '09:32:00', clockScale: 1, trade: 'tgt', betWon: 5e6, stocks: { tgt: st } },
      };
    }
    if (v === '고갈장_09시대_단독수급소액돌파') {
      const prev = 9600, P = (px) => (px / prev - 1) * 100;
      const st = { name: n2, role: '주문 종목', prev: prev, startPct: P(9880), liqEok: 2.6, valueStart: 580, progStart: 38, progQty: 600, segs: [
        { from: 0, to: 11, pct: P(9980), tempo: 6, buy: 0.64, size: 0.05, prog: 1.2, wall: { price: 10000, shares: 60000, eatFrom: 99, eatTo: 99 }, noise: 1, status: '단독 재료 · 10,000원 접근' },
        { from: 11, to: 15, pct: P(9990), tempo: 14, buy: 0.9, size: 0.1, prog: 3.5, wall: { price: 10000, shares: 60000, eatFrom: 11, eatTo: 14.5, eatFrac: 0.82 }, noise: 0, status: '10,000원 벽 소화' },
        { from: 15, to: 46, pct: P(10260), tempo: 9, buy: 0.72, size: 0.08, prog: 2, status: '돌파 뒤 상승' },
        { from: 46, to: 50, pct: P(10230), tempo: 5, buy: 0.32, size: 0.07, prog: -3.5, status: '프로그램 매도 전환' },
        { from: 50, to: 200, pct: P(10020), tempo: 7, buy: 0.2, size: 0.07, prog: -3, bidMul: 0.6 },
      ] };
      return {
        variantName: v,
        guides: [
          { t: 3, target: 'prog', sit: '09:18. 시장 전체 거래대금이 마른 날입니다. 그런데 이 종목만 단독 수주 재료로 거래대금 580억 원, 프로그램 순매수가 붙었습니다.', look: '고갈장 단독 종목 거래대금과 프로그램', hint: '오늘 같은 장세에서 매매해도 되는 시간대와 종목 조건을 떠올려 보십시오.', why: '고갈장은 09:00~10:00만 짧게 봅니다. 그 시간에 돈이 한곳에 몰린 1등 종목만 소액으로 대응합니다.', act: WATCH },
          MT.probeGuide(8, '10,000', ' 고갈장이라 전체 금액도 소액(500만 원)입니다.'),
          { t: 14.75, target: 'book', wait: 'buy', opt: 'add', sit: '10,000원 6만 주 벽이 붉은 체결로 빠르게 먹혔습니다!', look: '10,000원 벽 급감과 프로그램 매수', hint: '호가창 10,000원 잔량과 프로그램 증감을 함께 보십시오.', why: '벽이 실제 체결로 먹혔습니다. 고갈장이라 비중은 소액, 손절선은 10,000원 아래입니다.', act: '[2차 매수]를 누르십시오. 1차를 건너뛰었다면 여기서 2차만 사도 맞습니다.' },
          MT.halfGuide(1.2, ' 고갈장은 오름이 짧아 빨리 절반을 챙깁니다.'),
          { t: 49.5, target: 'prog', wait: 'sellAll', sit: '프로그램이 매도로 돌아섰습니다.', look: '고갈장 돌파 뒤 프로그램 증감 −', hint: '프로그램 [0778] 증감 방향을 보십시오.', why: '받쳐 주던 수급이 빠졌습니다. 정리하고 오늘 오전 매매를 마칩니다(10:00~14:30은 쉼).', act: SELL },
        ],
        checks: { pyramid: {}, entry: { from: 13.75, to: 18, lateTo: 23 }, partial: { gain: 1.0 }, exit: { at: 49, within: 5, early: true, label: '프로그램 매도 전환' } },
        spec: { duration: 70, clockStart: '09:18:00', clockScale: 1, trade: 'tgt', betWon: 5e6, stocks: { tgt: st } },
      };
    }
    if (v === '급락장_역추세돌파함정') {
      const prev = 9500, P = (px) => (px / prev - 1) * 100;
      const f = fut([S(0, 30, -2.3, '급락 지속', { buy: 0.3 }), S(30, 200, -2.8, '저점 이탈', { buy: 0.25 })], -2.0);
      const st = { name: n2, role: '주문 종목', prev: prev, startPct: P(9900), liqEok: 1.6, valueStart: 340, progStart: 4, progQty: 600, segs: [
        { from: 0, to: 9, pct: P(9980), tempo: 7, buy: 0.66, size: 0.06, prog: 0.6, wall: { price: 10000, shares: 50000, eatFrom: 99, eatTo: 99 }, noise: 1, status: '급락장 속 홀로 10,000원 접근' },
        { from: 9, to: 13, pct: P(9990), tempo: 14, buy: 0.9, size: 0.08, prog: 1, wall: { price: 10000, shares: 50000, eatFrom: 9, eatTo: 12.5, eatFrac: 0.8 }, noise: 0, status: '10,000원 벽 돌파 시늉' },
        { from: 13, to: 16, pct: P(10110), tempo: 6, buy: 0.5, size: 0.05, prog: 0, status: '뒤따르는 매수 없음' },
        { from: 16, to: 24, pct: P(9550), tempo: 10, buy: 0.15, size: 0.08, prog: -3.5, bidMul: 0.4, status: '되밀림 급락', why: '지수가 무너지는 날은 돌파에 따라붙는 돈이 없어 벽 위가 오히려 출구가 됩니다.' },
        { from: 24, to: 200, pct: P(9500), tempo: 6, buy: 0.25, size: 0.06, prog: -2, bidMul: 0.5 },
      ] };
      return {
        variantName: v,
        guides: [
          { t: 4, target: 'lead', sit: '09:38. 코스피200 선물이 −2% 넘게 밀리는 패닉장입니다. 그런데 이 종목만 10,000원 벽을 향해 오릅니다.', look: '패닉장 선물 카드와 홀로 오르는 종목', hint: '오늘 장세표에서 이런 날 금지된 매매가 무엇이었는지 떠올려 보십시오.', why: '급락장에서는 일반 돌파를 하지 않습니다. 시장 전체가 팔고 있을 때 개별 돌파에 따라붙는 돈이 적습니다.', act: NO_BUY },
          { t: 14, target: 'book', sit: '벽은 넘었지만 체결이 금세 느려집니다.', look: '돌파 직후 느려진 체결', hint: '돌파 뒤 체결 속도가 빨라지는지 느려지는지 보십시오.', why: '진짜 돌파라면 벽을 넘은 뒤 체결이 더 빨라집니다. 느려지면 시늉일 뿐입니다.', act: NO_BUY },
          { t: 26, target: 'book', sit: '9,500원대로 되밀렸습니다.', look: '돌파 실패 뒤 등락률', why: '장세를 거스르는 돌파를 거른 것이 정답입니다.', act: NO_BUY },
        ],
        checks: nb('지수 패닉장에서 역추세 돌파 시늉을 거르고 관망했습니다.', '급락장에서 일반 돌파를 따라 샀습니다.'),
        spec: { duration: 46, clockStart: '09:38:00', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { fut: f, tgt: st } },
      };
    }
    // 고갈장_허수받침_윗꼬리함정
    const prev = 9450, P = (px) => (px / prev - 1) * 100;
    const st = { name: n2, role: '주문 종목', prev: prev, startPct: P(9880), liqEok: 0.5, valueStart: 190, progStart: 1, progQty: 800, segs: [
      { from: 0, to: 8, pct: P(9970), tempo: 5, buy: 0.6, size: 0.04, prog: 0.2, wall: { price: 10000, shares: 15000, eatFrom: 99, eatTo: 99 }, spoof: { shares: 40000, cancelAt: 14 }, noise: 1, status: '얇은 종목 · 큰 매수 받침' },
      { from: 8, to: 12, pct: P(9990), tempo: 9, buy: 0.82, size: 0.05, prog: 0.4, wall: { price: 10000, shares: 15000, eatFrom: 8, eatTo: 11.5, eatFrac: 0.85 }, spoof: { shares: 40000, cancelAt: 14 }, noise: 0, status: '작은 벽 돌파' },
      { from: 12, to: 14, pct: P(10060), tempo: 4, buy: 0.55, size: 0.04, prog: 0, spoof: { shares: 40000, cancelAt: 14 }, status: '돌파 뒤 체결 뜸함' },
      { from: 14, to: 22, pct: P(9620), tempo: 9, buy: 0.15, size: 0.06, prog: -1.5, bidMul: 0.4, status: '받침 취소 · 윗꼬리 급락', why: '매수 1~2호가의 큰 받침이 체결 없이 취소되며 따라 산 물량이 그대로 밀립니다.' },
      { from: 22, to: 200, pct: P(9600), tempo: 5, buy: 0.3, size: 0.05, prog: -0.5, bidMul: 0.5 },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 4, target: 'book', sit: '10:15. 거래대금이 마른 날, 190억 원짜리 종목이 10,000원 아래까지 왔습니다. 매수 1~2호가에 큰 받침이 보입니다.', look: '얇은 거래대금과 큰 매수 받침', hint: '받침 주문이 실제로 체결되고 있는지, 그냥 쌓여만 있는지 보십시오.', why: '돌파는 돈이 몰린 종목에서만 합니다(흔히 거래대금 500억 원 이상). 얇은 종목의 큰 받침은 따라 사게 만드는 허수일 때가 많습니다.', act: NO_BUY },
        { t: 13, target: 'book', sit: '작은 벽은 넘었지만 체결이 뜸합니다.', look: '돌파 직후 느려진 체결', hint: '돌파 뒤 체결 속도가 빨라지는지 느려지는지 보십시오.', why: '돈이 붙지 않는 돌파입니다. 10시 이후 고갈장에서는 더더욱 사지 않습니다.', act: NO_BUY },
        { t: 22, target: 'book', sit: '받침이 사라지며 9,600원대로 급락했습니다.', look: '받침 취소 뒤 윗꼬리', why: '허수 받침과 얇은 거래대금을 거른 것이 정답입니다.', act: NO_BUY },
      ],
      checks: nb('얇은 종목의 허수 받침 돌파를 거르고 관망했습니다.', '거래대금이 기준에 못 미치는 종목의 돌파 시늉을 따라 샀습니다.'),
      spec: { duration: 44, clockStart: '10:15:00', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } },
    };
  });

  // ---------------------------------------------------------------- rebreak 1종
  extend('rebreak', ['변동성장_짧은재돌파'], {
    변동성장_짧은재돌파: ['수익', '롤러코스터장: 1차 돌파는 보냄 → 10,000원 위 지지 확인 → 직전 고점 재돌파에 소액 진입 → 짧게 절반 → 프로그램 ▼ 정리'],
  }, (seed, v, r) => {
    const [, n2] = MT.scenNames(r), prev = 9700, P = (px) => (px / prev - 1) * 100;
    const st = { name: n2, role: '주문 종목', prev: prev, startPct: P(9930), liqEok: 2.4, valueStart: 640, progStart: 20, progQty: 600, segs: [
      { from: 0, to: 2, pct: P(9980), tempo: 8, buy: 0.75, size: 0.06, prog: 1.5, wall: { price: 10000, shares: 50000, eatFrom: 0.5, eatTo: 2, eatFrac: 0.85 }, noise: 0, status: '1차 돌파' },
      { from: 2, to: 8, pct: P(10090), tempo: 10, buy: 0.8, size: 0.07, prog: 2, status: '1차 돌파 급등' },
      { from: 8, to: 20, pct: P(10030), tempo: 5, buy: 0.55, size: 0.05, prog: 0.3, noise: 1, status: '10,000원 위 지지', why: '눌려도 10,000원 아래로 내려가지 않고 매수 잔량이 버팁니다.' },
      { from: 20, to: 26, pct: P(10160), tempo: 13, buy: 0.88, size: 0.09, prog: 3, status: '직전 고점 재돌파' },
      { from: 26, to: 48, pct: P(10360), tempo: 9, buy: 0.72, size: 0.07, prog: 2 },
      { from: 48, to: 52, pct: P(10330), tempo: 5, buy: 0.32, size: 0.06, prog: -3.5, status: '프로그램 매도 전환' },
      { from: 52, to: 200, pct: P(10050), tempo: 8, buy: 0.2, size: 0.07, prog: -3, bidMul: 0.6 },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 3, target: 'book', sit: '10:05. 출렁이는 장입니다. 종목이 10,000원을 단숨에 넘었습니다.', look: '1차 돌파 급등 호가', hint: '이런 장세에서 첫 돌파를 바로 따라가도 되는지 생각해 보십시오.', why: '롤러코스터장은 첫 돌파 직후 휩쏘가 잦습니다. 첫 돌파는 보내고, 돌파선 위에서 버티는지 봅니다.', act: WATCH },
        { t: 14, target: 'chart', sit: '눌렸지만 10,000원 위에서 버팁니다.', look: '돌파선 위 지지', hint: '눌림의 저점이 10,000원 위에 있는지 보십시오.', why: '지지가 확인되면 직전 고점을 다시 넘을 때가 자리입니다.', act: WATCH },
        { t: 22, target: 'book', wait: 'buy', sit: '직전 고점을 붉은 체결과 프로그램 매수로 다시 넘었습니다!', look: '재돌파 붉은 체결과 프로그램 매수', hint: '체결창 굵은 붉은 체결과 프로그램 증감을 함께 보십시오.', why: '지지 확인 뒤 재돌파는 첫 돌파보다 휩쏘가 적습니다. 출렁이는 날이라 소액, 손절선은 10,000원 아래입니다.', act: '[매수]를 누르십시오.' },
        MT.halfGuide(1.2, ' 출렁이는 날은 오래 끌지 않습니다.'),
        { t: 51.5, target: 'prog', wait: 'sellAll', sit: '프로그램이 매도로 돌아섰습니다.', look: '재돌파 뒤 프로그램 증감 −', hint: '프로그램 [0778] 증감 방향을 보십시오.', why: '수급이 꺾이면 바로 나옵니다. 롤러코스터장은 되돌림도 빠릅니다.', act: SELL },
      ],
      checks: { entry: { from: 20, to: 26, lateTo: 31 }, partial: { gain: 1.0 }, exit: { at: 51, within: 5, early: true, label: '프로그램 매도 전환' } },
      spec: { duration: 72, clockStart: '10:05:00', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } },
    };
  });

  // ---------------------------------------------------------------- sangtta 1종
  extend('sangtta', ['거시이벤트_상따오버나잇함정'], {
    거시이벤트_상따오버나잇함정: ['관망', '거시 이벤트로 출렁이는 날: 상한가에 닿아도 밤사이 갭하락 위험이 커 상따(오버나잇)를 하지 않음 · 잔량도 쉽게 흔들려 상풀림'],
  }, (seed, v, r) => {
    const [n1] = MT.scenNames(r);
    const st = { name: n1, role: '주문 종목', prev: r.int(50, 120) * 100, startPct: 27.2, liqEok: 3, valueStart: 850, progStart: 20, segs: [
      { from: 0, to: 2.5, pct: 29.2, tempo: 10, buy: 0.85, size: 0.2, prog: 1.5, status: '상한가 접근' },
      { from: 2.5, to: 12, pct: 29.8, tempo: 9, buy: 0.8, size: 0.2, prog: 1, capBelow: true },
      { from: 12, to: 19, locked: true, lockEok: 38, lockEokTo: 12, tempo: 3, prog: -1.8 },
      { from: 19, to: 25, pct: 22.5, tempo: 10, buy: 0.15, size: 0.3, prog: -3, bidMul: 0.4, status: '상풀림 급락', why: '장중 지수가 다시 흔들리자 잠겼던 잔량이 빠르게 먹히며 풀렸습니다.' },
      { from: 25, to: 200, pct: 21, tempo: 7, buy: 0.25, size: 0.25, prog: -1.5, bidMul: 0.5 },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 3, target: 'book', sit: '09:42. 밤사이 미국 지표로 지수가 크게 출렁이는 날입니다. 테마주가 +29%로 상한가를 두드립니다.', look: '출렁이는 날의 상한가 접근', hint: '오늘 장세표에서 오버나잇 비중이 몇 %였는지 떠올려 보십시오.', why: '상따 수익은 내일 아침 갭에서 납니다. 거시 이벤트로 출렁이는 날은 밤사이 방향이 뒤집힐 위험이 커서 오버나잇 0%가 원칙입니다.', act: NO_BUY },
        { t: 15, target: 'book', sit: '잠겼지만 잔량이 38억에서 빠르게 줄어듭니다.', look: '호가창 맨 위 상한가 잔량 급감', hint: '잠긴 잔량의 크기와 줄어드는 속도를 보십시오.', why: '잔량이 흔히 50억~100억 넘게 쌓여야 안착으로 봅니다. 출렁이는 날은 잔량도 쉽게 흔들립니다.', act: NO_BUY },
        { t: 27, target: 'book', sit: '상한가가 풀려 +22%대까지 밀렸습니다.', look: '출렁이는 날 상풀림 등락률', why: '장세 원칙대로 오버나잇 매매를 쉰 것이 정답입니다.', act: NO_BUY },
      ],
      checks: nb('출렁이는 장세에서 상따(오버나잇)를 하지 않았습니다.', '오버나잇 0%인 장세에서 상한가를 따라 샀습니다.'),
      spec: { duration: 44, clockStart: '09:42:00', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } },
    };
  });

  // ---------------------------------------------------------------- nakju 1종
  extend('nakju', ['완만하락_수직투매아님함정'], {
    완만하락_수직투매아님함정: ['관망', '5분 −15~−20% 수직 투매가 아니라 20분 넘게 계단식으로 흘러내림(−13%) + 형님주 매도 지속 → 낙주 기준 미달 관망'],
  }, (seed, v, r) => {
    const f = fut([S(0, 28, -2.4, '완만 하락 지속', { buy: 0.3 }), S(28, 36, -3.1, '저점 이탈', { buy: 0.24 }), S(36, 200, -3.2, '하락 지속', { buy: 0.3 })], -1.8);
    const s = sam([S(0, 28, -2.8, '프로그램 매도 지속', { prog: -8, buy: 0.28 }), S(28, 36, -3.8, '매도 확대 · 바닥 미확인', { prog: -12, buy: 0.22 }), S(36, 200, -3.9, '바닥 미확인', { prog: -6, buy: 0.3 })], -2.1);
    const st = { name: 'LG전자', role: '주문 종목', prev: r.int(95, 115) * 1000, startPct: -5.2, liqEok: 10, valueStart: 2900, progStart: -95, progQty: 300, segs: [
      { from: 0, to: 14, pct: -8, tempo: 5, buy: 0.32, size: 0.3, prog: -3, status: '계단식 완만 하락', why: '짧고 굵은 투매가 아니라 매도가 꾸준히 나오며 흘러내립니다.' },
      { from: 14, to: 26, pct: -11.2, tempo: 5, buy: 0.3, size: 0.3, prog: -3.5, status: '완만 하락 지속' },
      { from: 26, to: 33, pct: -9.8, tempo: 6, buy: 0.56, size: 0.25, prog: -1, status: '약한 반등 시늉' },
      { from: 33, to: 41, pct: -13.2, tempo: 8, buy: 0.2, size: 0.45, prog: -6, bidMul: 0.5, status: '추가 흘러내림' },
      { from: 41, to: 200, pct: -13.6, tempo: 6, buy: 0.25, size: 0.35, prog: -3, bidMul: 0.5 },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 5, target: 'chart', sit: '09:20. 급락장에서 LG전자가 개장부터 계단식으로 천천히 흘러내려 −6%대입니다. 매도가 꾸준히 나옵니다.', look: '계단식 완만 하락 차트', hint: '낙주 기준(5분 안에 −15~−20% 수직 투매)과 지금 차트 기울기를 견줘 보십시오.', why: '반등 탄력은 짧은 시간에 공포 투매가 쏟아진 뒤에 나옵니다. 천천히 흘러내리는 하락은 파는 쪽이 꾸준히 이기고 있다는 뜻입니다.', act: NO_BUY },
        { t: 29, target: 'lead', sit: '−10% 근처에서 살짝 고개를 들지만, 선물과 삼성전자는 여전히 매도 중입니다.', look: '형님주 카드 매도 지속과 프로그램 매도', hint: '위쪽 형님주 카드 두 곳과 프로그램 증감을 확인해 보십시오.', why: '수직 투매 기준도, 형님주 바닥·프로그램 매수 전환도 채우지 못했습니다.', act: NO_BUY },
        { t: 42, target: 'book', sit: '−13%대까지 더 밀렸습니다.', look: '완만 하락 뒤 추가 밀림', why: '기준에 못 미친 자리를 거른 것이 계좌를 지켰습니다.', act: NO_BUY },
      ],
      checks: nb('수직 투매가 아닌 완만한 하락을 거르고 관망했습니다.', '수직 투매·형님주 바닥 조건이 없는 완만한 하락을 샀습니다.'),
      spec: { duration: 56, clockStart: '09:20:00', clockScale: 8, trade: 'tgt', betWon: 2e7, stocks: { fut: f, sam: s, tgt: st } },
    };
  });

  // ---------------------------------------------------------------- strike 2종 (들고 시작)
  extend('strike', ['패닉장_반등실패_즉시청산', '고갈장_체결침묵_본전정리'], {
    패닉장_반등실패_즉시청산: ['손절', '급락장 반등에 들어간 뒤 선물·삼성전자가 저점을 다시 깸 + 프로그램 매도 → 즉시 전량 정리'],
    고갈장_체결침묵_본전정리: ['손절', '고갈장 09시대 소액 보유 중 체결이 몇 초씩 끊기고 매수 호가가 얇아짐(템포 사망) → 본전 근처 정리 후 쉼'],
  }, (seed, v, r) => {
    const [, n2] = MT.scenNames(r);
    if (v === '패닉장_반등실패_즉시청산') {
      const f = fut([S(0, 18, -2.2, '반등 · 버팀', { buy: 0.5 }), S(18, 21, -3.1, '저점 재이탈', { tempo: 7, buy: 0.18, size: 1.5, why: '선물이 아침 저점을 다시 깨며 2차 투매가 나옵니다.' }), S(21, 200, -3.6, '하락 지속', { tempo: 5, buy: 0.25 })], -2.4);
      const s = sam([S(0, 18, -2.8, '버팀', { prog: 2, buy: 0.5 }), S(18, 21, -3.8, '프로그램 매도 · 저점 이탈', { prog: -20, tempo: 8, buy: 0.18 }), S(21, 200, -4.7, '하락 지속', { prog: -10, tempo: 6, buy: 0.22 })], -3.1);
      const st = { name: n2, role: '보유 종목', prev: r.int(80, 160) * 100, startPct: -11, liqEok: 3, valueStart: 1200, progStart: -30, segs: [
        { from: 0, to: 20, pct: -10.4, tempo: 5, buy: 0.55, size: 0.06, prog: 0.5, status: '반등 뒤 버팀' },
        { from: 20, to: 30, pct: -15.8, tempo: 11, buy: 0.15, size: 0.1, prog: -5, bidMul: 0.45, status: '2차 투매 · 매수 호가 증발', why: '형님주가 무너지자 받쳐 주던 매수가 사라졌습니다.' },
        { from: 30, to: 200, pct: -16.5, tempo: 7, buy: 0.25, size: 0.08, prog: -3, bidMul: 0.5 },
      ] };
      return {
        variantName: v,
        guides: [
          { t: 3, target: 'lead', sit: '09:42. 급락장 반등에 들어가 종목을 들고 있습니다. 위쪽 선물과 삼성전자도 같이 봅니다.', look: '보유 중 형님주 카드', why: '급락장 반등 매매의 근거는 형님주 바닥입니다. 그 바닥이 깨지면 근거도 사라집니다.', act: '형님주 카드를 주시합니다.' },
          { t: 20.5, target: 'lead', wait: 'sellAll', sit: '선물과 삼성전자가 아침 저점을 다시 깹니다! 프로그램 매도도 커집니다.', look: '형님주 저점 재이탈과 프로그램 매도', hint: '형님주 카드 두 곳이 아침 저점 아래로 내려갔는지 보십시오.', why: '"조금만 버티면 다시 오른다"는 생각이 2차 투매에서 가장 큰 손실을 만듭니다. 근거가 깨졌으니 바로 정리합니다.', act: SELL },
        ],
        checks: { exit: { at: 20, within: 5, early: true, label: '형님주 저점 재이탈' } },
        spec: { duration: 48, clockStart: '09:42:00', clockScale: 20, trade: 'tgt', betWon: 2e7, startPosition: true, stocks: { fut: f, sam: s, tgt: st } },
      };
    }
    const st = { name: n2, role: '보유 종목', prev: r.int(60, 120) * 100, startPct: 0.6, liqEok: 0.9, valueStart: 520, progStart: 12, segs: [
      { from: 0, to: 14, pct: 0.8, tempo: 6, buy: 0.58, size: 0.05, prog: 0.4, noise: 1, status: '+0.8% 정체' },
      { from: 14, to: 24, pct: 0.4, tempo: 1.2, buy: 0.42, size: 0.04, prog: -1.5, bidMul: 0.4, status: '체결 끊김 · 매수 호가 얇아짐', why: '10시가 가까워지자 체결이 몇 초씩 끊기고 매수 잔량이 빠집니다.' },
      { from: 24, to: 200, pct: -2.8, tempo: 6, buy: 0.2, size: 0.05, prog: -1.5, bidMul: 0.5, status: '얇은 호가 타고 흘러내림' },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 4, target: 'trades', sit: '09:52. 고갈장 오전에 소액으로 산 종목이 +0.8%에서 멈췄습니다.', look: '정체 구간 체결 속도', why: '고갈장은 10시가 다가오면 거래가 급격히 마릅니다. 체결 속도를 계속 봅니다.', act: '체결창을 주시합니다.' },
        { t: 18, target: 'trades', wait: 'sellAll', sit: '체결이 몇 초씩 끊기고 매수 1~2호가 잔량이 얇아졌습니다.', look: '체결 끊김과 얇아진 매수 호가', hint: '체결창 시각 간격과 매수 1~2호가 잔량을 보십시오.', why: '3-Strike의 "체결 템포 사망"입니다. 손실로 바뀌기 전에 본전 근처에서 정리하고 10:00~14:30은 쉽니다.', act: SELL },
      ],
      checks: { exit: { at: 17, within: 6, early: true, label: '체결 템포 사망' } },
      spec: { duration: 46, clockStart: '09:52:00', clockScale: 1, trade: 'tgt', betWon: 2e7, startPosition: true, stocks: { tgt: st } },
    };
  });

  // ---------------------------------------------------------------- tempt 4종 (관망)
  const TEMPT = {
    거시속보_양방향휩쏘유혹: { ck: '10:25:00', s: 1.8, segs: [[4, 1.8, 3, 0.55], [11, 9.4, 16, 0.92, '속보 급등'], [17, 8.6, 4, 0.4, '체결 급감'], [24, 1.2, 10, 0.15, '확인 안 된 속보 · 되밀림'], [200, 0.4, 6, 0.3]], val: 420, rule: 'n2',
      g: ['10:25. 출렁이는 날, "관세 유예 검토" 속보 한 줄이 뜨자 이 종목이 순식간에 +9%로 솟습니다.', '확인되지 않은 속보 급등', '출렁이는 장은 속보 한 줄에 위아래로 크게 흔듭니다. 장중 속보의 95%는 이미 가격에 들어가 있거나 곧 되돌려집니다. 전날 시나리오에 없던 자리는 사지 않습니다.', '+1%대로 되밀렸습니다. 따라 산 사람은 지금 큰 손실입니다.'],
      ok: '확인되지 않은 속보 급등을 따라가지 않았습니다.', bad: '장중 속보를 보고 추격 매수했습니다.' },
    이벤트전_예측선취매유혹: { ck: '09:50:00', clock: [{ from: 0, at: '09:50:00', scale: 40 }, { from: 14, at: '10:00:00', scale: 3 }], s: 3.6, segs: [[12, 5.8, 4, 0.72, '발표 전 기대감'], [14, 5.6, 2, 0.5, '발표 대기'], [22, -2.4, 12, 0.15, '발표 직후 실망 매물'], [200, -2.8, 6, 0.3]], val: 190, rule: 'n1',
      g: ['09:58. 곧 10시에 한국은행 기준금리 결정이 나옵니다. 수혜주라는 종목이 "인하될 것 같다"는 기대로 +5%대까지 슬금슬금 오릅니다.', '발표 전 기대감 상승과 얇은 거래대금', '결과가 나오기 전에 미리 사는 것은 예측이지 매매가 아닙니다. 거래대금도 190억 원뿐이라 결과가 어긋나면 빠져나올 매수 호가가 없습니다. 발표를 확인한 뒤 대응합니다.', '10시 발표 직후 −2%대로 급락했습니다.'],
      ok: '발표 결과를 확인하기 전에 사지 않았습니다.', bad: '결과를 모르는 발표 직전에 기대감으로 미리 샀습니다.' },
    급락장_싸보이는저가매수유혹: { ck: '10:18:00', s: -13.5, segs: [[5, -13.2, 4, 0.45], [11, -11.8, 7, 0.62, '반등 시늉'], [15, -12.6, 5, 0.4], [24, -19.2, 10, 0.15, '추가 투매'], [200, -19.5, 6, 0.3]], val: 640, rule: 'n1', neg: true,
      g: ['10:18. 급락장입니다. 평소 잘 알던 종목이 −13%대까지 빠지자 "이 정도면 싸다"는 생각이 듭니다. 살짝 고개도 듭니다.', '가격 착시와 수급 없는 반등 시늉', '어제 가격과 비교해 싸 보이는 것은 근거가 아닙니다. 형님주 바닥과 프로그램 매수 전환 없이 사면 떨어지는 칼날을 잡는 일입니다. 3줄 논리로 설명할 수 없으면 사지 않습니다.', '−19%대까지 더 밀렸습니다.'],
      ok: '싸 보인다는 착각에 흔들리지 않고 관망했습니다.', bad: '바닥 신호 없이 가격이 싸 보여서 샀습니다.' },
    고갈장_10시이후_지루함뇌동유혹: { ck: '10:45:00', s: 1.2, segs: [[4, 1.2, 2, 0.5], [11, 5.4, 12, 0.88, '반짝 슈팅'], [17, 5.0, 1.5, 0.45, '체결 끊김'], [24, 0.6, 8, 0.15, '원점 회귀'], [200, 0.4, 5, 0.3]], val: 150, rule: 'n8',
      g: ['10:45. 거래대금이 마른 날, 오전에 한 번도 못 샀습니다. 150억 원짜리 종목이 갑자기 +5%대로 튑니다.', '쉬는 시간대 얇은 종목 반짝 슈팅', '고갈장은 10:00~14:30을 쉬는 시간으로 정해 둡니다. "오늘 아무것도 못 했다"는 조급함이 뇌동을 부릅니다. 쉬는 것도 매매입니다.', '+0%대로 돌아왔습니다. 안 산 것이 오늘의 수익입니다.'],
      ok: '쉬는 시간대의 반짝 슈팅을 참았습니다.', bad: '고갈장 쉬는 시간대에 조급함으로 얇은 종목을 추격했습니다.' },
  };
  extend('tempt', Object.keys(TEMPT), {
    거시속보_양방향휩쏘유혹: ['관망', '출렁이는 날 확인 안 된 거시 속보 한 줄에 +9% 급등 → 곧바로 되밀림 (금지: 속보 추격)'],
    이벤트전_예측선취매유혹: ['관망', '한국은행 금리 결정 직전 기대감 선취매 유혹 → 발표 직후 실망 매물 급락 (금지: 3줄 논리 없는 매수)'],
    급락장_싸보이는저가매수유혹: ['관망', '급락장 −13% "싸 보인다" 착각 · 바닥 신호 없는 반등 시늉 → −19% 추가 투매'],
    고갈장_10시이후_지루함뇌동유혹: ['관망', '고갈장 10:00~14:30 쉬는 시간, 조급함에 150억 원짜리 반짝 슈팅 추격 유혹 → 원점 회귀'],
  }, (seed, v, r) => {
    const [, n2] = MT.scenNames(r), c = TEMPT[v];
    let from = 0;
    const segs = c.segs.map((x) => { const sg = { from: from, to: x[0], pct: x[1], tempo: x[2], buy: x[3], size: 0.06, prog: c.neg ? (x[3] < 0.2 ? -3 : -1) : x[3] > 0.6 ? 0.5 : x[3] < 0.2 ? -2 : 0 }; if (x[3] < 0.2) sg.bidMul = 0.45; if (x[4]) sg.status = x[4]; from = x[0]; return sg; });
    const st = { name: n2, role: '지켜보는 종목', prev: r.int(40, 120) * 100, startPct: c.s, liqEok: c.val / 300, valueStart: c.val, progStart: c.neg ? -45 : 2, segs: segs };
    const peak = c.segs.findIndex((x) => x[4]) >= 0 ? c.segs[1][0] - 2 : 8;
    return {
      variantName: v,
      guides: [
        { t: Math.max(3, c.neg ? peak : peak + 1.5), target: 'book', sit: c.g[0], look: c.g[1], hint: '이 자리가 오늘 아침 세운 시나리오 안에 있었는지 스스로 물어보십시오.', why: c.g[2], act: NO_BUY },
        { t: c.segs[c.segs.length - 2][0] + 1, target: 'book', sit: c.g[3], look: '유혹 뒤 되밀린 등락률', why: '원칙에 없는 자리를 거른 것이 정답입니다.', act: NO_BUY },
      ],
      checks: nb(c.ok, c.bad),
      spec: { duration: 42, clock: c.clock, clockStart: c.ck, clockScale: 3, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } },
    };
  });
  if (MT.temptRule) Object.keys(TEMPT).forEach((k) => { MT.temptRule[k] = TEMPT[k].rule; });

  // ---------------------------------------------------------------- jongga 6종
  extend('jongga', ['FOMC_이벤트전날_오버나잇포기', '장후반_선물급반전_종배포기', '급락장_역배열패닉_현금관망', '급락장_헤지주_소액종배', '고갈장_거래대금미달_종배포기', '고갈장_정기변경_동시호가저가매수'], {
    FOMC_이벤트전날_오버나잇포기: ['관망', '차트·수급은 종배 기준을 채워도 오늘 밤 FOMC 같은 큰 이벤트가 있으면 오버나잇 포기'],
    장후반_선물급반전_종배포기: ['관망', '14:56 강보합이던 미국 선물이 15시 전후 −1% 넘게 급반전 → 오버나잇 포기 기준 → 진입하지 않음'],
    급락장_역배열패닉_현금관망: ['관망', '지수 패닉 + 미국 선물 약세 + 52주 신고가와 먼 반짝 반등 → 위험 국면은 종배 0%'],
    급락장_헤지주_소액종배: ['수익', '급락장 예외: 하락 원인의 수혜를 받는 헤지 대장주가 52주 신고가 근접 + 프로그램 16% → 소액 분할 → 다음 날 갭 절반 · 시가 이탈 정리'],
    고갈장_거래대금미달_종배포기: ['관망', '차트는 52주 신고가 근처지만 거래대금 160억 · 프로그램 2% 미만 → 다음 날 받아 줄 돈이 없어 포기'],
    고갈장_정기변경_동시호가저가매수: ['수익', '지수 정기변경 날 초우량주가 기계적 물량으로 동시호가 −2.8% 밀림(재료·수급 그대로) → 동시호가 소액 매수 → 다음 날 목표보다 크게 뜨면 시가에 정리'],
  }, (seed, v, r) => {
    const [n1] = MT.scenNames(r), prev = r.int(4900, 5100), high = MT.roundTick(prev * 1.085);
    const line = [{ price: high, label: '52주 신고가', color: '#c77d00' }];
    const clk = (nd, sc2) => [{ from: 0, at: '14:56:00', scale: 44 }, { from: 30, at: '15:20:00', scale: sc2 || 40 }, { from: nd, at: '09:00:00', scale: 30, day: 1 }];
    const aw = '장 마감 동시호가 시작. 15:20부터 10분 동안은 체결 없이 예상체결가만 움직이고, 15:30에 한 가격으로 한꺼번에 체결됩니다.';
    const flat = (nasSegs, nasStart, stO, segs, g1, g2, ok, bad) => ({
      variantName: v,
      guides: [{ t: g1[5] || 4, target: g1[0], sit: g1[1], look: g1[2], hint: g1[3], why: g1[4], act: NO_BUY }, { t: 46, target: 'chart', sit: g2[0], look: g2[1], why: g2[2], act: NO_BUY }],
      checks: nb(ok, bad),
      spec: { duration: 60, trade: 'tgt', betWon: 1.5e7, clock: clk(45), stocks: { nas: nasd(nasSegs, nasStart), tgt: Object.assign({ name: n1, role: '주문 종목', prev: prev, liqEok: 2.6, progQty: 400, lines: line, segs: segs }, stO) } },
    });
    const tail = (close, gap, after, o) => [
      Object.assign({ from: 30, to: 45, auction: true, pct: close, prog: 0.4, status: '동시호가', why: aw }, o || {}),
      { from: 45, to: 46, newDay: true, jump: true, pct: gap, auction: true, noise: 0, status: '다음 날 시초가' },
      { from: 46, to: 200, pct: after, tempo: 7, buy: after < gap ? 0.25 : 0.6, size: 0.06, prog: after < gap ? -2 : 1, noise: 0 },
    ];
    if (v === 'FOMC_이벤트전날_오버나잇포기') return flat([S(0, 45, 0.25, '오늘 밤 FOMC 발표 대기'), S(45, 46, -2.1, '밤사이 이벤트 충격', { jump: true }), S(46, 200, -2.3, '밤사이 이벤트 충격')], 0.2,
      { startPct: 6.4, valueStart: 620, progStart: 78 }, [{ from: 0, to: 30, pct: 6.8, tempo: 5, buy: 0.64, size: 0.05, prog: 1.4, status: '52주 신고가 아래 고가권' }].concat(tail(6.9, -4.8, -5.6)),
      ['lead', '14:59. 종목은 52주 신고가 바로 아래이고 프로그램 수급도 좋습니다. 하지만 오늘 밤 미국 FOMC 금리 결정이 있습니다.', '나스닥 선물 카드 오늘 밤 이벤트', '오버나잇 포기 기준 중 "큰 이벤트 전날"을 떠올려 보십시오.', '차트와 수급이 좋아 보여도 결과를 모르는 큰 이벤트 전날은 오버나잇을 포기합니다. 밤사이 충격이 오면 손절할 기회 없이 갭하락을 맞습니다.'],
      ['다음 날 09:00. 밤사이 이벤트 충격으로 −4.8% 갭하락 출발했습니다.', '이벤트 다음 날 갭하락', '현금으로 쉰 판단이 맞았습니다. 이런 날은 다음 날 아침 방향을 보고 대응합니다.'],
      '큰 이벤트 전날이라 오버나잇을 포기했습니다.', '오늘 밤 큰 거시 이벤트가 있는데 종가 베팅으로 밤을 넘겼습니다.');
    if (v === '장후반_선물급반전_종배포기') return flat([S(0, 8, 0.5, '강보합'), S(8, 16, -1.15, '장 후반 급반전', { tempo: 6, buy: 0.2, why: '미국 선물이 갑자기 −1% 아래로 꺾였습니다.' }), S(16, 200, -1.4, '약세 지속', { buy: 0.3 })], 0.4,
      { startPct: 6.3, valueStart: 600, progStart: 60 }, [{ from: 0, to: 12, pct: 6.5, tempo: 5, buy: 0.62, size: 0.05, prog: 1.2, status: '고가권' }, { from: 12, to: 30, pct: 5.9, tempo: 5, buy: 0.42, size: 0.05, prog: -0.5 }].concat(tail(5.8, -4.2, -5)),
      ['lead', '15:07. 강보합이던 나스닥 선물이 갑자기 −1%를 넘게 꺾였습니다. 종목 차트는 아직 고가권에서 버팁니다.', '나스닥 선물 장 후반 급반전', '오버나잇 포기 기준 중 미국 선물 기준을 떠올려 보십시오.', '장 후반 미국 선물이 −1% 넘게 빠지면 오버나잇을 포기합니다. 출렁이는 장에서는 15시 전후에 이런 급반전이 흔합니다. 1차 매수 전에 선물을 다시 확인합니다.', 15.75],
      ['다음 날 09:00. −4.2% 갭하락 출발했습니다.', '다음 날 갭하락 시초가', '선물 급반전을 보고 쉰 판단이 맞았습니다.'],
      '장 후반 미국 선물 급반전을 보고 오버나잇을 포기했습니다.', '미국 선물이 −1% 넘게 꺾였는데 종가 베팅을 했습니다.');
    if (v === '급락장_역배열패닉_현금관망') return flat([S(0, 45, -1.25, '약세'), S(45, 46, -1.7, '밤사이 추가 하락', { jump: true }), S(46, 200, -1.8, '밤사이 추가 하락')], -1.1,
      { startPct: 1.2, valueStart: 450, progStart: -18 }, [{ from: 0, to: 30, pct: 2.5, tempo: 5, buy: 0.55, size: 0.05, prog: -0.6, status: '오후 반짝 반등' }].concat(tail(1.8, -4.5, -5.2, { prog: -1 })),
      ['chart', '14:59. 지수가 −2.5% 밀린 날입니다. 종목이 오후에 +1~2%대로 반등했지만 52주 신고가와는 거리가 멀고 프로그램은 매도입니다.', '52주 신고가와 먼 반등', '종배 4대 기준 중 몇 개를 채우는지 세어 보십시오.', '지수 패닉 · 미국 선물 약세 · 신고가와 먼 위치가 겹쳤습니다. 위험 국면의 종배 비중은 0%가 기본입니다.'],
      ['다음 날 09:00. −4.5% 갭하락 출발했습니다.', '다음 날 갭하락 시초가', '위험 국면에 현금으로 쉰 것이 최고의 방어였습니다.'],
      '위험 국면에서 현금으로 쉬었습니다.', '지수 패닉 · 미국 선물 약세 날 기준에 못 미치는 종목을 종가 베팅했습니다.');
    if (v === '고갈장_거래대금미달_종배포기') return flat([S(0, 45, 0.3, '안정'), S(45, 200, 0.1, '밤사이 보합')], 0.3,
      { startPct: 5.4, valueStart: 160, progStart: 3, liqEok: 0.5 }, [{ from: 0, to: 30, pct: 5.6, tempo: 3, buy: 0.58, size: 0.04, prog: 0.1, status: '신고가 근처 · 얇은 거래' }].concat(tail(4.9, -3.6, -4.2)),
      ['prog', '14:59. 차트는 52주 신고가 근처입니다. 그런데 오늘 거래대금이 160억 원, 프로그램 순매수는 거래대금의 2%도 안 됩니다.', '얇은 거래대금과 작은 프로그램 순매수', '종배 기준표의 거래대금·수급 줄과 견줘 보십시오.', '고갈장 종배는 단독 재료 + 압도적 수급(흔히 프로그램 10~15% 이상) + 충분한 거래대금이 있을 때만 소액으로 합니다. 차트 모양만 좋은 얇은 종목은 다음 날 받아 줄 돈이 없습니다.'],
      ['다음 날 09:00. −3.6% 갭하락 출발했습니다.', '다음 날 갭하락 시초가', '수급이 모자란 종목을 거른 판단이 맞았습니다.'],
      '거래대금·수급이 모자란 종목을 걸렀습니다.', '거래대금과 수급이 기준에 못 미치는 종목을 종가 베팅했습니다.');
    if (v === '급락장_헤지주_소액종배') {
      const st = { name: n1, role: '주문 종목', prev: prev, startPct: 6.8, liqEok: 2.8, valueStart: 680, progStart: 112, progQty: 400, lines: line, segs: [
        { from: 0, to: 30, pct: 7.1, tempo: 5, buy: 0.66, size: 0.05, prog: 1.5, status: '헤지 대장주 · 신고가 근접' },
        { from: 30, to: 45, auction: true, pct: 7.2, prog: 0.8, status: '동시호가 안정', why: aw },
        { from: 45, to: 46, newDay: true, jump: true, pct: 4.8, auction: true, noise: 0, status: '다음 날 시초가' },
        { from: 46, to: 58, pct: 5.6, tempo: 8, buy: 0.68, size: 0.06, prog: 1, noise: 0, status: '갭상승 출발' },
        { from: 58, to: 85, pct: 0.8, tempo: 7, buy: 0.25, size: 0.06, prog: -2, noise: 0, status: '시가 이탈 밀림' },
      ] };
      return {
        variantName: v,
        guides: [
          { t: 3, target: 'prog', sit: '14:58. 지수가 급락한 날입니다. 그런데 하락 원인(지정학 긴장)의 수혜를 받는 헤지 대장주만 52주 신고가 바로 아래에서 버티고, 프로그램 순매수가 거래대금의 16%입니다.', look: '헤지 대장주 프로그램과 52주 신고가', hint: '위험 국면 종배의 기본 비중과 예외 조건을 떠올려 보십시오.', why: '위험 국면의 종배는 기본 0%입니다. 다만 하락 원인과 반대로 수혜를 받는 대장주가 신고가 · 수급을 모두 채우면 숙련자가 소액으로만 들어가는 예외가 있습니다. 반대 성격 종목을 섞지는 않습니다.', act: '소액 분할 매수를 준비합니다.' },
          { t: 8, target: 'book', wait: 'buy', sit: '1차 분할 매수 시간입니다.', look: '종가 1차 분할 매수 호가', why: '계획 금액을 평소보다 작게 잡아 2번에 나눠 담습니다.', act: '[매수]를 누르십시오.' },
          { t: 20, target: 'chart', wait: 'buy', sit: '고가권을 지킵니다. 2차 분할 매수 시간입니다.', look: '고가권 유지와 2차 분할', why: '나머지 절반을 채웁니다.', act: '[매수]를 한 번 더 누르십시오.' },
          { t: 45.5, target: 'pos', wait: 'sellHalf', sit: '다음 날 09:00 +4.8% 갭상승 출발!', look: '다음 날 갭상승 보유 손익', why: '갭상승에 절반을 먼저 익절하고 나머지는 시가를 봅니다.', act: '[절반 매도]를 누르십시오.' },
          { when: (sim) => sim.t > 54 && sim.target().price < sim.target().openPx, target: 'chart', wait: 'sellAll', sit: '오늘 시가 아래로 내려왔습니다.', look: '차트의 시가 점선 이탈', why: '시가 이탈 시 남은 절반도 정리합니다.', act: SELL },
        ],
        checks: { entry: { from: 5, to: 30, lateTo: 45 }, split: { by: 30 }, partial: { gain: 3 }, exit: { when: 'belowOpen', after: 54, within: 3, label: '다음 날 시가 이탈' } },
        spec: { duration: 82, trade: 'tgt', betWon: 1e7, clock: clk(45), stocks: { nas: nasd([S(0, 45, -0.6, '약세 · −1% 안'), S(45, 200, -0.3, '밤사이 보합')], -0.5), tgt: st } },
      };
    }
    // 고갈장_정기변경_동시호가저가매수 (특별강의 #18)
    const bp = r.int(150, 190) * 1000;
    const st = { name: n1, role: '초우량주 · 주문', prev: bp, startPct: 0.3, liqEok: 20, valueStart: 4200, progStart: 60, progQty: 200, segs: [
      { from: 0, to: 30, pct: 0.5, tempo: 5, buy: 0.55, size: 0.3, prog: 1, status: '보합 · 재료·수급 변화 없음' },
      { from: 30, to: 36, auction: true, pct: 0.2, prog: -1, status: '동시호가', why: aw },
      { from: 36, to: 39, auction: true, pct: -2.3, prog: -8, status: '정기변경 기계적 매도', why: '지수 정기변경으로 펀드들이 종가에 맞춰 기계적으로 파는 물량이 몰립니다.' },
      { from: 39, to: 45, auction: true, pct: -2.3, prog: -1 },
      { from: 45, to: 46, newDay: true, jump: true, pct: 2.4, auction: true, noise: 0, status: '다음 날 시초가 되돌림' },
      { from: 46, to: 200, pct: 1.6, tempo: 6, buy: 0.45, size: 0.2, prog: 0, noise: 0 },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 4, target: 'chart', sit: '14:59. 시장 전체가 조용한 날입니다. 오늘은 지수 정기변경(리밸런싱) 날이고, 이 초우량주는 재료·수급에 변화가 없습니다.', look: '정기변경 날 초우량주 보합', hint: '정기변경 날 동시호가에서 무슨 일이 생기는지 떠올려 보십시오.', why: '정기변경 날은 지수를 따르는 펀드가 종가에 맞춰 기계적으로 사고팝니다. 이유가 기계적 물량이면 동시호가 하락이 오히려 기회가 될 수 있습니다.', act: '동시호가를 기다립니다.' },
        { t: 40, target: 'book', wait: 'buy', sit: '15:25. 예상체결가가 −2%대로 밀렸습니다. 프로그램 매도가 몰렸지만 재료·수급 변화는 없습니다.', look: '정기변경 동시호가 예상가 하락', hint: '왜 밀렸는지부터 보십시오 — 재료·수급이 꺾였나, 기계적 물량인가.', why: '같은 동시호가 −3%라도 이유가 다릅니다. 재료·수급이 꺾인 매도면 포기, 날짜가 정해진 기계적 물량이면 소액 기회입니다(특별강의 #18).', act: '[매수]를 누르십시오.' },
        { t: 46.5, target: 'pos', wait: 'sellAll', sit: '다음 날 09:00. +2.4%로 출발했습니다. 목표(흔히 +1% 안팎)보다 크게 떴습니다.', look: '다음 날 갭상승 보유 손익', why: '기계적 물량 되돌림은 시가에 대부분 끝납니다. 목표보다 크게 뜨면 시가에 다 팝니다.', act: SELL },
      ],
      checks: { entry: { from: 37, to: 44.5, lateTo: 45 }, exit: { at: 46, within: 4, label: '다음 날 목표 초과 갭 · 시가 정리' } },
      spec: { duration: 64, trade: 'tgt', betWon: 1e7, clock: clk(45, 40), stocks: { nas: nasd([S(0, 45, 0.2, '안정'), S(45, 200, 0.3, '밤사이 보합')], 0.1), tgt: st } },
    };
  });

  // ---------------------------------------------------------------- 화면 지점 · 생각 순서
  const M = {
    '대형주 프로그램 변곡과 50,000원 매도벽': [[['prog:d5', '프로그램 매수 변곡'], ['book:wall', '50,000원 12만 주 벽']], 'wall'],
    '50,000원 벽 급감과 프로그램 매수': [[['book:wall', '50,000원 벽 급감'], ['prog:d5', '프로그램 ▲']], 'wall'],
    '대형주 프로그램 증감 −': [[['prog:d5', '프로그램 증감 −']], 'prog'],
    '고갈장 단독 종목 거래대금과 프로그램': [[['prog:pratio', '거래대금 580억 · 단독 집중'], ['prog:d5', '프로그램 순매수'], ['clock', '09시대']], 'prog'],
    '10,000원 벽 급감과 프로그램 매수': [[['book:wall', '10,000원 벽 급감'], ['prog:d5', '프로그램 ▲']], 'wall'],
    '고갈장 돌파 뒤 프로그램 증감 −': [[['prog:d5', '프로그램 증감 −']], 'prog'],
    '패닉장 선물 카드와 홀로 오르는 종목': [[['cards:card-fut', '선물 −2%대'], ['book:px', '홀로 오르는 등락률']]],
    '돌파 직후 느려진 체결': [[['trades:tlist', '체결 간격이 벌어짐'], ['book:wall', '넘은 벽']], 'tape'],
    '돌파 실패 뒤 등락률': [[['book:px', '되밀린 등락률']]],
    '얇은 거래대금과 큰 매수 받침': [[['prog:pratio', '거래대금 — 기준(500억)에 크게 못 미침'], ['book:bid1', '큰 매수 받침'], ['book:bid2', '큰 매수 받침']], 'safe'],
    '받침 취소 뒤 윗꼬리': [[['book:bid1', '사라진 받침'], ['book:px', '윗꼬리 등락률']]],
    '1차 돌파 급등 호가': [[['book:px', '1차 돌파'], ['trades:bigtr', '붉은 체결']]],
    '돌파선 위 지지': [[['chart', '10,000원 위 눌림 저점'], ['book:bids', '버티는 매수 잔량']]],
    '재돌파 붉은 체결과 프로그램 매수': [[['trades:bigtr', '굵은 붉은 체결'], ['prog:d5', '프로그램 ▲']]],
    '재돌파 뒤 프로그램 증감 −': [[['prog:d5', '프로그램 증감 −']], 'prog'],
    '출렁이는 날의 상한가 접근': [[['book:px', '상한가 접근 등락률'], ['clock', '오버나잇 0% 장세']]],
    '호가창 맨 위 상한가 잔량 급감': [[['book:band', '상한가 잔량 급감']], 'lock'],
    '출렁이는 날 상풀림 등락률': [[['book:px', '상풀림 등락률']]],
    '계단식 완만 하락 차트': [[['chart', '천천히 흘러내리는 계단식 하락'], ['clock', '20분 넘게 이어짐']]],
    '형님주 카드 매도 지속과 프로그램 매도': [[['cards:card-fut', '선물 하락 지속'], ['cards:card-sam', '삼성전자 매도 지속'], ['prog:d5', '프로그램 ▼']], 'prog'],
    '완만 하락 뒤 추가 밀림': [[['book:px', '추가 하락 등락률']]],
    '보유 중 형님주 카드': [[['cards:card-fut', '선물'], ['cards:card-sam', '삼성전자'], ['pos:pl', '보유 손익']], 'pnl'],
    '형님주 저점 재이탈과 프로그램 매도': [[['cards:card-fut', '선물 저점 재이탈'], ['cards:card-sam', '삼성전자 프로그램 매도'], ['book:bid1', '비어 가는 매수 호가']], 'prog'],
    '정체 구간 체결 속도': [[['trades:tlist', '체결 속도'], ['pos:pl', '보유 손익']], 'tape'],
    '체결 끊김과 얇아진 매수 호가': [[['trades:tlist', '체결 시각 — 몇 초째 새 줄이 없음'], ['book:bid1', '얇아진 매수 1호가']], 'tape'],
    '확인되지 않은 속보 급등': [[['book:px', '속보 급등 등락률'], ['trades:bigtr', '몰리는 추격 체결']]],
    '발표 전 기대감 상승과 얇은 거래대금': [[['prog:pratio', '거래대금 190억'], ['clock', '10시 발표 직전']]],
    '가격 착시와 수급 없는 반등 시늉': [[['book:px', '−13%대 등락률'], ['prog:d5', '프로그램 매도 그대로']], 'prog'],
    '쉬는 시간대 얇은 종목 반짝 슈팅': [[['clock', '10:45 쉬는 시간'], ['prog:pratio', '거래대금 150억'], ['book:px', '반짝 슈팅']]],
    '유혹 뒤 되밀린 등락률': [[['book:px', '되밀린 등락률']]],
    '나스닥 선물 카드 오늘 밤 이벤트': [[['cards:card-nas', '오늘 밤 FOMC 대기'], ['chart', '52주 신고가 점선']]],
    '나스닥 선물 장 후반 급반전': [[['cards:card-nas', '−1% 넘게 급반전'], ['clock', '15시 전후']]],
    '52주 신고가와 먼 반등': [[['chart', '52주 신고가 점선과 먼 현재가'], ['prog:d5', '프로그램 매도']], 'pct'],
    '얇은 거래대금과 작은 프로그램 순매수': [[['prog:pratio', '거래대금 160억 · 프로그램 2% 미만'], ['chart', '52주 신고가 점선']], 'prog'],
    '이벤트 다음 날 갭하락': [[['chart', '다음 날 갭하락']]],
    '헤지 대장주 프로그램과 52주 신고가': [[['prog:pratio', '프로그램 순매수 16%'], ['chart', '52주 신고가 점선'], ['cards:card-nas', '미국 선물 −1% 안']], 'prog'],
    '다음 날 갭상승 보유 손익': [[['chart', '다음 날 갭상승'], ['pos:pl', '보유 손익']], 'pnl'],
    '정기변경 날 초우량주 보합': [[['chart', '보합 · 변화 없음'], ['clock', '정기변경 날 14:59']]],
    '정기변경 동시호가 예상가 하락': [[['book:band', '예상체결가 −2%대'], ['prog:d5', '기계적 프로그램 매도'], ['clock', '15:25']], 'prog'],
  };
  const T = {
    '50,000원 벽 급감과 프로그램 매수': '출렁이는 날엔 대형주 → 12만 주 벽이 진짜 체결로 먹혔다 → 소액 진입, 손절은 50,000원 아래.',
    '패닉장 선물 카드와 홀로 오르는 종목': '시장이 다 팔고 있다 → 홀로 돌파는 따라붙는 돈이 없다 → 급락장 돌파 금지.',
    '얇은 거래대금과 큰 매수 받침': '돈이 없는 종목 + 체결 안 되는 큰 받침 → 따라 사게 만드는 허수 → 거른다.',
    '돌파선 위 지지': '첫 돌파는 보냈다 → 돌파선 위에서 버틴다 → 직전 고점 재돌파를 기다린다.',
    '출렁이는 날의 상한가 접근': '상따 수익은 내일 갭에서 난다 → 오늘 밤 방향을 모른다 → 오버나잇 0%.',
    '계단식 완만 하락 차트': '5분 수직 투매가 아니라 쫄쫄 흘러내린다 → 파는 쪽이 꾸준히 이긴다 → 낙주 아님.',
    '형님주 저점 재이탈과 프로그램 매도': '반등 근거는 형님주 바닥 → 그 바닥이 깨졌다 → 근거 소멸 → 바로 정리.',
    '체결 끊김과 얇아진 매수 호가': '체결이 몇 초씩 끊긴다 → 템포 사망 → 손실 되기 전 본전 정리 후 쉰다.',
    '확인되지 않은 속보 급등': '시나리오에 없던 속보 → 95%는 이미 반영 · 되돌림 → 추격 금지.',
    '발표 전 기대감 상승과 얇은 거래대금': '결과를 모른다 → 미리 사면 예측 → 발표 확인 뒤 대응.',
    '가격 착시와 수급 없는 반등 시늉': '싸 보인다는 건 근거가 아니다 → 형님주 바닥 · 프로그램 매수가 없다 → 사지 않는다.',
    '쉬는 시간대 얇은 종목 반짝 슈팅': '지금은 쉬는 시간 → 조급함이 뇌동을 부른다 → HTS를 닫는다.',
    '나스닥 선물 카드 오늘 밤 이벤트': '차트 · 수급이 좋아도 오늘 밤 큰 이벤트 → 오버나잇 포기 기준 → 현금 마감.',
    '나스닥 선물 장 후반 급반전': '미국 선물 −1% 넘게 꺾임 → 오버나잇 포기 기준 → 1차 매수도 하지 않는다.',
    '52주 신고가와 먼 반등': '지수 패닉 + 선물 약세 + 신고가와 멀다 → 위험 국면 → 종배 0%.',
    '얇은 거래대금과 작은 프로그램 순매수': '차트만 좋다 → 거래대금 · 수급이 모자라다 → 내일 받아 줄 돈이 없다 → 포기.',
    '헤지 대장주 프로그램과 52주 신고가': '위험 국면 기본 0% → 하락 원인의 수혜 대장주 + 신고가 + 수급 16% → 소액 예외.',
    '정기변경 동시호가 예상가 하락': '왜 밀렸나? 재료 · 수급은 그대로, 정기변경 기계적 물량 → 소액 기회 → 내일 크게 뜨면 시가 정리.',
  };
  if (MT.lookMarks) Object.assign(MT.lookMarks, M);
  if (MT.thinkMap) {
    ['breakout', 'rebreak', 'sangtta', 'nakju', 'strike', 'tempt', 'jongga'].forEach((id) => {
      MT.thinkMap[id] = MT.thinkMap[id] || {};
      Object.keys(M).forEach((k) => { if (!MT.thinkMap[id][k]) MT.thinkMap[id][k] = T[k] || (k + ' — 장세 기준과 견주어 확인한다.'); });
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
