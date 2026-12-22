/* 하루 실전 확장 상황 2차 8종 (docs/plans/v14_plan.md 2단계).
   scen-day-extra.js(700줄 한도)를 늘리지 않고 같은 extend() 방식으로 기존 대본에 상황만 더한다.
   숫자 기준(잔량 50억·거래대금 500억 등)은 앱 레슨의 '보통/원칙 기준'이며 정해진 법규 수치가 아니다.
   제도 수치: 정적 VI = 직전 단일가 체결가(여기서는 시가) ±10%, 2분 단일가 · 장 마감 동시호가 15:20~15:30 (KRX). */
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

  // 1. sangtta: 상풀림후_재안착 (수익 · 들고 마감)
  extend('sangtta', ['상풀림후_재안착', '거래대금부족_상따함정'], {
    '상풀림후_재안착': ['수익', '첫 상한가 → 잠깐 상풀림(관망) → 붉은 체결·프로그램 매수로 재돌진할 때 진입 → 재안착 후 들고 마감'],
    '거래대금부족_상따함정': ['관망', '거래대금 180억·얇은 매수 호가 종목의 상한가 터치 → 금세 상풀림 급락'],
  }, (seed, v, r) => {
    const [n1] = MT.scenNames(r);
    if (v === '거래대금부족_상따함정') {
      const st = { name: n1, role: '주문 종목', prev: r.int(30, 80) * 100, startPct: 27, liqEok: 0.45, valueStart: 180, progStart: 3, segs: [
        { from: 0, to: 2.5, pct: 29.1, tempo: 7, buy: 0.8, size: 0.04, prog: 0.3, status: '얇은 상한가 접근' }, // 문구 시각(3초)에 화면도 +29%
        { from: 2.5, to: 12, pct: 29.8, tempo: 6, buy: 0.75, size: 0.04, prog: 0.3, capBelow: true },
        { from: 12, to: 18, locked: true, lockEok: 12, lockEokTo: 3, tempo: 3, prog: -0.5 },
        { from: 18, to: 24, pct: 22, tempo: 9, buy: 0.15, size: 0.06, prog: -1.5, bidMul: 0.4, status: '상풀림 급락', why: '받쳐 줄 거래대금이 없어 상한가 잔량이 금세 먹히고 풀렸습니다.' },
        { from: 24, to: 200, pct: 21.5, tempo: 6, buy: 0.25, size: 0.05, prog: -1, bidMul: 0.5 },
      ] };
      return {
        variantName: v,
        guides: [
          { t: 3, target: 'book', sit: '09:50. 테마주가 +29%까지 올라 상한가를 두드립니다. 그런데 오늘 거래대금이 180억 원뿐입니다.', look: '프로그램 칸 거래대금과 얇은 매수 1~5호가', hint: '상따 기준표의 거래대금 줄과 지금 화면의 거래대금을 견줘 보십시오.', why: '상따는 돈이 몰린 종목에서만 합니다(보통 거래대금 500억 원 이상을 원칙 기준으로 봅니다). 얇은 종목은 상한가에 닿아도 다음 날 팔 사람이 없고, 풀리면 빠져나올 매수 호가도 없습니다.', act: NO_BUY },
          { t: 14, target: 'book', sit: '잠깐 잠겼지만 매수 잔량이 12억에서 빠르게 줄어듭니다.', look: '호가창 맨 위 "상한가 잠김 · 잔량 ○○억" 급감', hint: '잠긴 잔량의 크기와 줄어드는 속도를 보십시오.', why: '잔량 10억대 상한가는 큰 매도 한 번에 풀립니다. 상한가 잔량은 흔히 50억~100억 이상이 쌓여야 안착으로 봅니다.', act: NO_BUY },
          { t: 26, target: 'book', sit: '상풀림. +22%까지 미끄러졌습니다.', look: '얇은 상한가의 상풀림 등락률', why: '거래대금이 기준에 못 미친 상따 자리를 거른 것이 정답입니다.', act: NO_BUY },
        ],
        checks: { noEntry: true, noEntryOk: '거래대금이 기준에 못 미친 얇은 상한가를 사지 않았습니다. 정답입니다.', noEntryBad: '샀습니다. 어긴 규칙: 거래대금이 부족한 종목의 상한가 터치를 따라 샀습니다.' },
        spec: { duration: 45, clockStart: '09:50:00', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } },
      };
    }
    const st = { name: n1, role: '주문 종목', prev: r.int(50, 150) * 100, startPct: 26.5, liqEok: 5, valueStart: 1500, progStart: 60, segs: [
      { from: 0, to: 8, pct: 29.8, tempo: 12, buy: 0.88, size: 0.35, prog: 2, capBelow: true, status: '첫 상한가 직행' },
      { from: 8, to: 14, locked: true, lockEok: 45, lockEokTo: 8, tempo: 3, prog: -1 },
      { from: 14, to: 15.5, pct: 27.8, tempo: 10, buy: 0.35, size: 0.3, prog: -1.5, status: '일시 상풀림', why: '첫 상한가 잔량이 먹히며 잠깐 풀렸습니다. 아직 방향을 알 수 없습니다.' },
      { from: 15.5, to: 21, pct: 28, tempo: 6, buy: 0.45, size: 0.2, prog: -0.5 },
      { from: 21, to: 22.5, pct: 29.3, tempo: 15, buy: 0.92, size: 0.42, prog: 4, status: '붉은 체결 재돌진', why: '굵은 붉은 체결과 프로그램 매수가 다시 상한가로 밀어 올립니다.' },
      { from: 22.5, to: 26, pct: 29.8, tempo: 15, buy: 0.92, size: 0.42, prog: 4, capBelow: true },
      { from: 26, to: 42, locked: true, lockEok: 65, lockEokTo: 120, tempo: 1, prog: 1 }, // 문구 시각(45초)에 잔량 100억+
      { from: 42, to: 200, locked: true, lockEok: 120, lockEokTo: 150, tempo: 1, prog: 1 },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 3, target: 'book', sit: '09:35. 테마 1등주가 오늘 첫 상한가로 직행합니다.', look: '호가창 등락률과 굵은 붉은 체결', hint: '오전 10시 전 · 첫 상한가 · 직행인지 세 가지를 확인해 보십시오.', why: '직행 순간을 놓쳤다면 추격하지 않습니다. 잠긴 뒤의 잔량을 봅니다.', act: WATCH },
        { t: 16, target: 'book', sit: '상한가가 잠깐 풀렸습니다. 매수 잔량이 바닥났습니다.', look: '상풀림 뒤 호가창 등락률과 프로그램', hint: '풀린 뒤 매도가 이어지는지, 다시 붉은 체결이 붙는지 보십시오.', why: '일시 상풀림 구간에서는 사지 않습니다. 다시 상한가로 붙는 힘(붉은 체결 + 프로그램 매수)이 확인될 때만 들어갑니다.', act: '사지 않고 지켜봅니다.' },
        { t: 22.5, target: 'book', wait: 'buy', sit: '굵은 붉은 체결과 프로그램 매수가 터지며 다시 상한가로 치고 올라갑니다!', look: '재돌진 붉은 체결 + 프로그램 ▲', hint: '체결창의 굵은 붉은 체결과 프로그램 증감이 함께 살아났는지 확인해 보십시오.', why: '한 번 풀렸다 다시 붙는 상한가는 위 매물을 소화한 뒤라 재안착 확률이 높아집니다. 손절선은 재돌진 직전 저점입니다.', act: '[매수]를 누르십시오.' },
        { t: 45, target: 'book', sit: '다시 잠겼고 상한가 잔량이 100억 원을 넘어 쌓입니다.', look: '재안착 상한가 잔량', why: '재안착 성공입니다. 상따 수익은 내일 아침 갭에서 나옵니다. 오늘은 팔지 않습니다.', act: '팔지 않고 들고 마감합니다.' },
      ],
      checks: { entry: { from: 21, to: 26.5, lateTo: 29, earlyText: '상한가가 풀린 구간에서 미리 샀습니다. 다시 붙는 힘을 확인한 뒤에 들어갑니다.' }, hold: true },
      spec: { duration: 75, clockStart: '09:35:00', clockScale: 1, trade: 'tgt', betWon: 3e7, stocks: { tgt: st } },
    };
  });

  // 2. nakju: 장중속보급락_선물동반반등 (수익 · 비중 20%)
  extend('nakju', ['장중속보급락_선물동반반등'], {
    '장중속보급락_선물동반반등': ['수익', '장중 거시 속보로 지수·주도주 동반 투매 → 하락 VI 해제 + 형님주 바닥·프로그램 매수 확인 → 비중 20% 반등'],
  }, (seed, v, r) => {
    MT.scenNames(r); // 난수 순서 유지 — 종목명은 카드와 같은 LG전자
    const fut = { name: '코스피200 선물', role: '형님주 · 보기', prev: 400, startPct: 0.2, liqEok: 50, display: 'summary', segs: [
      { from: 0, to: 4, pct: 0.2, tempo: 2, buy: 0.55, size: 1, noise: 0, status: '안정' },
      { from: 4, to: 34, pct: -2.6, tempo: 6, buy: 0.2, size: 1.5, noise: 0, status: '속보 · 선물 급락', why: '장중 거시 속보에 외국인 선물 매도가 쏟아집니다.' },
      { from: 34, to: 42, pct: -2.8, tempo: 3, buy: 0.4, size: 1, noise: 0, status: '하락 둔화' },
      { from: 42, to: 200, pct: -1.6, tempo: 4, buy: 0.62, size: 1, noise: 0, status: '하락 멈춤 · 반등', why: '선물이 저점을 높이며 돌아섭니다.' },
    ] };
    const sam = { name: '삼성전자', role: '형님주 · 보기', prev: 70000, startPct: 0.3, liqEok: 80, display: 'summary', valueStart: 9000, progStart: 50, segs: [
      { from: 0, to: 4, pct: 0.3, tempo: 4, buy: 0.55, size: 1.5, prog: 2, noise: 0, status: '안정' },
      { from: 4, to: 34, pct: -3.2, tempo: 8, buy: 0.2, size: 2, prog: -15, noise: 0, status: '속보 투매 · 프로그램 매도' },
      { from: 34, to: 42, pct: -3.4, tempo: 5, buy: 0.4, size: 1.5, prog: -4, noise: 0 },
      { from: 42, to: 200, pct: -2.2, tempo: 8, buy: 0.66, size: 2, prog: 22, noise: 0, status: '투매 멈춤 · 프로그램 매수', why: '형님주에 대량 프로그램 매수가 들어옵니다. 바닥 신호입니다.' },
    ] };
    const st = { name: 'LG전자', role: '주문 종목', prev: r.int(95, 115) * 1000, startPct: 0.5, liqEok: 12, valueStart: 3800, progStart: 80, progQty: 300, segs: [
      { from: 0, to: 4, pct: 0.4, tempo: 5, buy: 0.5, size: 0.3, prog: 0.5 },
      { from: 4, to: 18, pct: -9.6, tempo: 10, buy: 0.18, size: 0.5, prog: -6, bidMul: 0.3, status: '속보 동반 수직 투매', why: '개별 악재가 아니라 지수와 함께 빠집니다. 매수 호가가 비어 미끄러집니다.' },
      { from: 18, to: 24, vi: true }, // 시가 -10% → 1차 하락 VI
      { from: 24, to: 34, pct: -18.6, tempo: 10, buy: 0.18, size: 0.5, prog: -6, bidMul: 0.3, status: 'VI 풀리고 또 투매' },
      { from: 34, to: 42, vi: true },
      { from: 42, to: 46, pct: -18, tempo: 6, buy: 0.45, size: 0.4, prog: 0, status: 'VI 해제' },
      { from: 46, to: 52, pct: -15, tempo: 14, buy: 0.85, size: 0.9, prog: 12, status: '대량 붉은 체결', why: '하락 VI가 풀린 뒤 굵은 매수 체결이 터지며 고개를 듭니다.' },
      { from: 52, to: 200, pct: -12.5, tempo: 8, buy: 0.7, size: 0.6, prog: 6 },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 7, target: 'chart', sit: '10:15 장중 거시 속보가 뜨자 주도주가 수직으로 밀리기 시작합니다.', look: '속보 뒤 수직 투매 차트', hint: '지금 떨어지는 것이 이 종목만의 악재인지, 시장 전체인지부터 확인해 보십시오.', why: '떨어지는 칼날은 잡지 않습니다. 바닥 신호(형님주 멈춤 + 프로그램 매수)를 기다립니다.', act: WATCH },
        { t: 20, target: 'lead', sit: '첫 번째 하락 VI가 걸렸습니다. 코스피200 선물과 삼성전자도 함께 급락합니다.', look: '형님주 카드 "속보 · 선물 급락"', hint: '위쪽 형님주 카드 두 개의 방향을 보십시오.', why: '지수 발작형 투매입니다. 형님주가 멈출 때 가장 억울하게 밀린 주도주가 먼저 반등합니다.', act: WATCH },
        { t: 34.5, target: 'book', sit: 'VI가 풀린 뒤에도 또 밀려 두 번째 하락 VI가 걸렸습니다. 다시 2분 동안 단일가로 멈춥니다.', look: '호가창 하락 VI 띠', hint: 'VI 중에는 무엇을 확인하며 기다려야 할까요?', why: 'VI 중에는 방향을 모릅니다. 풀린 뒤 붉은 체결과 형님주 바닥을 함께 확인합니다.', act: WATCH },
        { t: 46.5, target: 'lead', wait: 'buy', sit: '선물·삼성전자가 투매를 멈췄고 대량 프로그램 매수가 들어왔습니다. 내 종목도 VI가 풀리고 붉은 체결이 터집니다.', look: '형님주 바닥 + 프로그램 매수 + 붉은 체결', hint: '형님주 카드, 프로그램 칸, 체결창 세 곳이 같은 방향인지 확인해 보십시오.', why: '낙주 진입 조건이 모두 맞았습니다. 급락장 미끄러짐을 생각해 비중은 평소의 15~20%만 씁니다.', act: '[매수 (비중 20%)]를 누르십시오.' },
        MT.halfGuide(1.5, ' 투매 뒤 급반등입니다.', MT.NAKJU_REST),
      ],
      checks: { entry: { from: 45, to: 54, lateTo: 62, needTag: 'small' }, partial: { gain: 1.5 }, endOk: true },
      spec: { duration: 95, clock: [{ from: 0, at: '10:15:00', scale: 6 }, { from: 18, at: '10:16:48', scale: 20 }, { from: 24, at: '10:18:48', scale: 6 }, { from: 34, at: '10:19:48', scale: 15 }, { from: 42, at: '10:21:48', scale: 3 }], trade: 'tgt', betWon: 2e7, stocks: { fut: fut, sam: sam, tgt: st } },
    };
  });

  // 3. openbet: 갭하락_시가돌파반등 (수익)
  extend('openbet', ['갭하락_시가돌파반등'], {
    '갭하락_시가돌파반등': ['수익', '숙련자 예외 · 소액: −3.5% 갭하락 출발 → 개장 투매 멈춤 → 당일 시가 점선 돌파 진입 → 절반 익절 · 프로그램 ▼ 정리'],
  }, (seed, v, r) => {
    const [n1] = MT.scenNames(r);
    const prev = r.int(70, 160) * 100, open = MT.roundTick(prev * 0.965), X = 22;
    const st = { name: n1, role: '주문 종목', prev: prev, startPct: -3.5, openPx: open, liqEok: 4.5, valueStart: 580, progStart: -12, progQty: 400, segs: [
      { from: 0, to: 10, pct: -5.4, tempo: 12, buy: 0.22, size: 0.3, prog: -2.2, status: '개장 갭하락 투매', why: '밤사이 악재로 −3.5% 갭하락 출발 직후 투매가 이어집니다.' },
      { from: 10, to: 16, pct: -5.2, tempo: 4, buy: 0.52, size: 0.18, prog: 0.4, noise: 1, status: '투매 멈춤 · 저점 지지', why: '저점이 더 내려가지 않고 매도 체결이 줄어듭니다.' },
      { from: 16, to: X, pct: -3.7, tempo: 10, buy: 0.78, size: 0.28, prog: 2.8, status: '시가 쪽으로 반등' },
      { from: X, to: X + 3, jump: true, pct: -2.4, tempo: 14, buy: 0.88, size: 0.38, prog: 4.2, status: '당일 시가 돌파', why: '프로그램 매수와 함께 당일 시가 점선을 위로 돌파합니다.' },
      { from: X + 3, to: 52, pct: 0.6, tempo: 9, buy: 0.72, size: 0.32, prog: 2.5 },
      { from: 52, to: 56, pct: 0.4, tempo: 6, buy: 0.32, size: 0.3, prog: -3.5, status: '프로그램 매도 전환' },
      { from: 56, to: 200, pct: -1.8, tempo: 9, buy: 0.2, size: 0.35, prog: -4.2, bidMul: 0.6 },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 3, target: 'chart', sit: '09:00 −3.5% 갭하락 출발 직후 추가 투매가 나옵니다.', look: '갭하락 시가 점선 아래 투매', hint: '가격이 당일 시가 점선 아래로 계속 밀리는지, 저점이 멈추는지 확인해 보십시오.', why: '갭하락 초반 투매 중에는 받지 않습니다. 투매가 멈추고 당일 시가를 돌파하는지 기다립니다.', act: WATCH },
        { t: 13, target: 'chart', sit: '저점이 더 내려가지 않고 매도 체결이 줄었습니다.', look: '저점 유지와 매도 체결 둔화', hint: '저점이 멈췄습니다. 이제 어떤 기준선을 넘어야 진입 조건이 채워지나요?', why: '투매 멈춤은 준비 신호일 뿐입니다. 당일 시가 점선 돌파 + 프로그램 ▲가 진입 조건입니다.', act: '시가 점선을 보며 기다리십시오.' },
        { t: X + 0.25, target: 'chart', wait: 'buy', sit: '당일 시가 점선을 프로그램 매수와 함께 강하게 돌파했습니다!', look: '갭하락 종목 시가 점선 돌파 + 프로그램 ▲', hint: '차트의 시가 점선과 프로그램 [0778] 증감이 동시에 기준을 넘었는지 확인해 보십시오.', why: '갭하락 종목이 당일 시가를 회복하면 저가 매수세가 우위에 섰다는 신호입니다. 갭하락은 보통 거르는 자리라 금액은 소액(500만 원)입니다. 손절선은 시가 바로 아래입니다.', act: '[매수]를 누르십시오.' },
        MT.halfGuide(1.5, ' 갭하락 시가 돌파 뒤 강한 반등입니다.'),
        { t: 53, target: 'prog', wait: 'sellAll', sit: '반등 뒤 프로그램 순매수가 매도로 돌아섰습니다.', look: '반등 뒤 프로그램 증감 −', hint: '프로그램 [0778] 맨 위 줄 증감 방향이 바뀌었는지 확인해 보십시오.', why: '반등을 밀던 수급이 빠지고 있으므로 남은 물량을 정리합니다.', act: '[전량 매도]를 누르십시오.' },
      ],
      checks: { entry: { from: X, to: X + 5, lateTo: X + 10 }, partial: { gain: 1.5 }, exit: { at: 53, within: 5, early: true, label: '프로그램 매도 전환' } },
      spec: { duration: 68, clock: [{ from: 0, at: '09:00:00', scale: 8.5 }, { from: 22, at: '09:03:07', scale: 2 }], trade: 'tgt', betWon: 5e6, chartFirst: true, stocks: { tgt: st } },
    };
  });

  // 4. pair: 이미튄_2등주추격함정 (관망)
  extend('pair', ['이미튄_2등주추격함정'], {
    '이미튄_2등주추격함정': ['관망', '1등주 상한가 순간 2등주가 이미 +24%까지 선반영 → 상한가 여력 좁음 · 매도 잔량에 막혀 밀림'],
  }, (seed, v, r) => {
    const [n1, n2] = MT.scenNames(r), T = 14;
    const lead = { name: n1, role: '1번 창 · 1등주 잠금', prev: r.int(80, 300) * 100, startPct: 27, liqEok: 4, valueStart: 1100, progStart: 40, display: 'book', segs: [
      { from: 0, to: T, pct: 29.9, tempo: 12, buy: 0.9, size: 0.5, prog: 2, capBelow: true, status: '상한가 매도 잔량 소화' },
      { from: T, to: 200, locked: true, lockEok: 80, lockEokTo: 130, tempo: 1, prog: 1 },
    ] };
    const tgt = { name: n2, role: '2번 창 · 2등주 주문', prev: r.int(1300, 1700), startPct: 24.2, liqEok: 2.6, valueStart: 760, progStart: 12, progQty: 1200, segs: [
      { from: 0, to: T, pct: 24.8, tempo: 8, buy: 0.6, size: 0.04, prog: 0.5, askMul: 3 },
      { from: T, to: T + 4, pct: 25.2, tempo: 11, buy: 0.72, size: 0.05, prog: 0.5, askMul: 3, status: '추격 매수 몰림 · 매도 잔량에 막힘' },
      { from: T + 4, to: 27, pct: 19.5, tempo: 9, buy: 0.18, size: 0.07, prog: -3, bidMul: 0.5, status: '2등주 밀림', why: '이미 오른 2등주는 1등주 상한가에도 위 매도 잔량을 못 이기고 밀립니다.' }, // 문구 시각(30초)에 화면도 +19%대
      { from: 27, to: 200, pct: 19.2, tempo: 6, buy: 0.3, size: 0.05, prog: -1.5, bidMul: 0.6 },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 3, target: 'lead', sit: '1등주가 상한가로 갑니다. 그런데 2등주는 벌써 +24%입니다.', look: '1등주 상한가 접근과 이미 오른 2등주', hint: '2등주가 상한가(+30%)까지 남은 거리를 계산해 보십시오.', why: '짝꿍매매의 수익은 2등주가 덜 오른 상태에서 나옵니다. 이미 +24%면 남은 여력이 +6%뿐입니다.', act: WATCH },
        { t: T + 0.25, target: 'lead', sit: '1등주 상한가 안착! 2등주에 추격 매수가 몰리지만 +25% 매도 잔량에 막힙니다.', look: '1등주 잠금 · 2등주 위 매도 잔량', hint: '2등주 호가창 위쪽 매도 잔량이 줄어드는지, 그대로인지 보십시오.', why: '1등주 안착은 신호지만 2등주가 이미 선반영됐다면 따라 사는 자리가 아닙니다(흔히 2등주 +20% 이상이면 추격하지 않습니다 — 원칙 기준).', act: NO_BUY },
        { t: 30, target: 'book', sit: '2등주가 +19%대로 밀렸습니다.', look: '오른쪽 2등주 등락률 하락', why: '이미 튄 2등주를 거른 것이 정답입니다.', act: NO_BUY },
      ],
      checks: { noEntry: true, noEntryOk: '이미 +24% 오른 2등주를 쫓지 않았습니다. 정답입니다.', noEntryBad: '샀습니다. 어긴 규칙: 상한가 여력이 좁은 2등주를 추격했습니다.' },
      spec: { duration: 48, clockStart: '09:24:00', clockScale: 1, trade: 'tgt', betWon: 3e7, stocks: { lead: lead, tgt: tgt } },
    };
  });

  // 5. breakout: 정적VI직전_매물소화돌파 (수익)
  extend('breakout', ['정적VI직전_매물소화돌파'], {
    '정적VI직전_매물소화돌파': ['수익', '정적 VI 가격(시가 +10%) 바로 아래 10,000원 매도 잔량이 체결로 소화 → 진입 → VI 해제 갭 절반 익절 → 프로그램 ▼ 정리'],
  }, (seed, v, r) => {
    const [, n2] = MT.scenNames(r), prev = 9100, A = 17, R = 31; // 시가 = 전일 종가 9,100원 → 정적 VI 약 10,010원
    const P = (px) => (px / prev - 1) * 100;
    const st = { name: n2, role: '주문 종목', prev: prev, startPct: P(9880), openPx: prev, liqEok: 2.4, valueStart: 620, progStart: 15, progQty: 600, segs: [
      { from: 0, to: 10, pct: P(9990), tempo: 6, buy: 0.65, size: 0.05, prog: 1, wall: { price: 10000, shares: 80000, eatFrom: 99, eatTo: 99 }, noise: 1 },
      { from: 10, to: 14.5, pct: P(9990), tempo: 14, buy: 0.9, size: 0.1, prog: 3.5, wall: { price: 10000, shares: 80000, eatFrom: 10, eatTo: 14, eatFrac: 0.8 }, noise: 0, status: '10,000원 매도 잔량 소화' },
      { from: 14.5, to: A, pct: P(10010), tempo: 14, buy: 0.9, size: 0.1, prog: 3, status: '10,000원 돌파 · 정적 VI 가격 도달' },
      { from: A, to: R, vi: true },
      { from: R, to: R + 3, jump: true, pct: 12.6, tempo: 12, buy: 0.8, size: 0.1, prog: 3, status: 'VI 해제 · 갭상승', why: '2분 단일가가 끝나자 대기 매수가 몰려 위로 갭을 띄웁니다.' },
      { from: R + 3, to: 52, pct: 13.4, tempo: 8, buy: 0.66, size: 0.08, prog: 1.5 },
      { from: 52, to: 56, pct: 13, tempo: 6, buy: 0.3, size: 0.08, prog: -4, status: '프로그램 매도 전환' },
      { from: 56, to: 200, pct: 10.5, tempo: 9, buy: 0.2, size: 0.08, prog: -4, bidMul: 0.6 },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 3, target: 'book', sit: '09:28. 시가 대비 +10%(정적 VI 가격) 바로 아래 10,000원에 8만 주 매도 잔량이 있습니다.', look: '정적 VI 직전 10,000원 매도 잔량', hint: '이 매도 잔량이 실제 체결로 줄어드는지, 그냥 사라지는지 무엇으로 구별하나요?', why: '정적 VI 직전 큰 매도 잔량은 돌파의 마지막 문입니다. 붉은 체결로 실제로 먹힐 때만 들어갑니다.', act: WATCH },
        MT.probeGuide(7.5, '10,000', '', '프로그램 매수가'),
        { t: 13.75, target: 'book', wait: 'buy', opt: 'add', sit: '10,000원 매도 잔량이 굵은 붉은 체결로 빠르게 줄었습니다!', look: '10,000원 잔량 급감 + 굵은 붉은 체결', hint: '호가창 10,000원 잔량과 체결창의 굵은 붉은 체결을 함께 보십시오.', why: '잔량의 70% 넘게 실제 체결로 먹혔습니다. 곧 정적 VI 가격에 닿으면 2분 단일가 뒤 갭이 뜨는 경우가 많습니다. 손절선은 10,000원 아래입니다.', act: '[2차 매수]를 누르십시오. 1차를 건너뛰었다면 여기서 2차만 사도 맞습니다.' },
        { t: A + 1, target: 'book', sit: '정적 VI 발동. 2분 동안 단일가로 체결이 멈춥니다.', look: '호가창 정적 VI 띠와 시각', hint: 'VI 중 예상체결가와 매수 잔량이 유지되는지 보십시오.', why: 'VI 중에는 사고팔지 않고 해제 순간의 힘을 봅니다.', act: '들고 기다립니다.' },
        MT.halfGuide(2, ' VI 해제 갭상승입니다.'),
        { t: 53, target: 'prog', wait: 'sellAll', sit: 'VI 해제 뒤 오르던 종목에 프로그램 매도가 나옵니다.', look: 'VI 해제 뒤 프로그램 증감 −', hint: '프로그램 [0778] 증감 방향이 바뀌었는지 확인해 보십시오.', why: '갭을 밀던 수급이 빠집니다. 남은 물량을 정리합니다.', act: '[전량 매도]를 누르십시오.' },
      ],
      checks: { pyramid: {}, entry: { from: 13.25, to: A, lateTo: A }, partial: { gain: 2 }, exit: { at: 53, within: 5, early: true, label: '프로그램 매도 전환' } },
      spec: { duration: 72, clock: [{ from: 0, at: '09:28:00', scale: 1 }, { from: A, at: '09:28:17', scale: 8.5 }, { from: R, at: '09:30:16', scale: 1 }], trade: 'tgt', betWon: 2e7, stocks: { tgt: st } },
    };
  });

  // 6. tempt: 오후장_손실만회유혹 (관망)
  extend('tempt', ['오후장_손실만회유혹'], {
    '오후장_손실만회유혹': ['관망', '오전 손실 뒤 14시대 거래대금 210억 종목 반짝 슈팅 → 손실 만회 심리로 추격 유혹 → 체결 끊김·급락'],
  }, (seed, v, r) => {
    const [, n2] = MT.scenNames(r);
    const st = { name: n2, role: '지켜보는 종목', prev: r.int(40, 90) * 100, startPct: 3, liqEok: 0.55, valueStart: 210, progStart: 2, segs: [
      { from: 0, to: 2.5, pct: 6.2, tempo: 11, buy: 0.85, size: 0.06, prog: 0.5, status: '오후 반짝 슈팅' }, { from: 2.5, to: 10, pct: 6.8, tempo: 9, buy: 0.8, size: 0.05, prog: 0.4 },
      { from: 10, to: 18, pct: 6.4, tempo: 2, buy: 0.4, size: 0.04, prog: -1, status: '체결 끊김' },
      { from: 18, to: 24, pct: 1.5, tempo: 8, buy: 0.16, size: 0.06, prog: -3, bidMul: 0.45, status: '급락 · 윗꼬리', why: '따라 산 물량 위로 매도가 쏟아집니다.' }, { from: 24, to: 200, pct: 1.2, tempo: 5, buy: 0.3, size: 0.05, prog: -1 },
    ] };
    return {
      variantName: v,
      guides: [
        { t: 3, target: 'book', sit: '14:10. 오전에 손실을 봤습니다. 거래대금 210억짜리 종목이 갑자기 +6%대로 튑니다. "이거면 만회할 수 있겠다"는 생각이 듭니다.', look: '오후장 얇은 거래대금과 급등 호가', hint: '이 자리가 오늘 아침 세운 시나리오 안에 있었는지 스스로 물어보십시오.', why: '손실 만회 심리는 뇌동매매의 가장 흔한 출발점입니다(절대 금지 규칙). 오후 2시대 거래대금이 마른 종목은 따라 사는 돈이 없습니다.', act: NO_BUY },
        { t: 14, target: 'trades', sit: '체결이 몇 초씩 끊깁니다.', look: '체결창 체결 시각 간격', hint: '체결창 시각이 몇 초씩 건너뛰는지 보십시오.', why: '돈이 붙지 않는 슈팅입니다. 곧 윗꼬리를 남깁니다.', act: NO_BUY },
        { t: 26, target: 'book', sit: '+1%대로 급락했습니다. 안 산 것이 오늘의 수익입니다.', look: '호가창 하락', why: '손실 뒤에는 매매를 줄이고 쉬는 것이 원칙입니다.', act: NO_BUY },
      ],
      checks: { noEntry: true, noEntryOk: '손실 만회 유혹을 참고 사지 않았습니다. 정답입니다.', noEntryBad: '샀습니다. 어긴 규칙: 손실을 만회하려고 원칙에 없는 종목을 추격했습니다(뇌동매매).' },
      spec: { duration: 42, clockStart: '14:10:00', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } },
    };
  });

  // 7. jongga: 15시25분_예상가허수취소 (손절 회피)
  extend('jongga', ['15시25분_예상가허수취소'], {
    '15시25분_예상가허수취소': ['손절', '정상 분할 종가 매수 → 15:25 예상가를 받치던 큰 매수 주문 취소로 예상가 −3% 넘게 급락 → 15:30 전 정리'],
  }, (seed, v, r) => {
    const [n1] = MT.scenNames(r), prev = r.int(4900, 5100), high = MT.roundTick(prev * 1.085);
    const nas = { name: '나스닥100 선물', role: '미국 · 보기', prev: 21000, startPct: 0.3, liqEok: 50, display: 'summary', segs: [
      { from: 0, to: 50, pct: 0.4, tempo: 2, buy: 0.55, size: 1, noise: 0, status: '안정' },
      { from: 50, to: 200, pct: 0.2, tempo: 1, buy: 0.5, size: 1, noise: 0, status: '밤사이 보합 마감' },
    ] };
    const aw = '장 마감 동시호가 시작. 15:20부터 10분 동안은 체결 없이 예상체결가만 움직이고, 15:30에 한 가격으로 한꺼번에 체결됩니다.';
    const st = { name: n1, role: '주문 종목', prev: prev, startPct: 6.2, liqEok: 2, valueStart: 300, progStart: 32, progQty: 400,
      lines: [{ price: high, label: '52주 신고가', color: '#c77d00' }], segs: [
        { from: 0, to: 14, pct: 6.6, tempo: 5, buy: 0.62, size: 0.05, prog: 1.2, status: '52주 신고가 아래 고가권' },
        { from: 14, to: 30, pct: 7.0, tempo: 4, buy: 0.6, size: 0.05, prog: 1 },
        { from: 30, to: 40, auction: true, pct: 7.6, prog: 0.8, status: '동시호가', why: aw },
        { from: 40, to: 40.8, auction: true, pct: 3.8, prog: -6, status: '15:25 예상가 급락', why: '예상체결가를 받치던 큰 매수 주문이 마감 5분 전에 취소되며 예상가가 무너집니다.' },
        { from: 40.8, to: 50, auction: true, pct: 3.5, prog: -2 },
        { from: 50, to: 51, newDay: true, jump: true, pct: -4.2, auction: true, noise: 0, status: '다음 날 시초가' },
        { from: 51, to: 200, pct: -5, tempo: 6, buy: 0.3, size: 0.05, prog: -2, noise: 0, status: '갭하락' },
      ] };
    return {
      variantName: v,
      guides: [
        { t: 4, target: 'chart', sit: '14:59. 미국 선물은 안정적이고, 종목은 52주 신고가 바로 아래에서 버팁니다.', look: '52주 신고가 점선과 현재가 거리', hint: '종가 베팅 4대 기준 중 신고가 거리 기준을 화면에 대 보십시오.', why: '신고가 -1.5~-2% 안 고가권 마감은 종가 베팅 기준을 채웁니다.', act: '기준을 확인하십시오.' },
        { t: 8, target: 'book', wait: 'buy', sit: '14:58~15:02. 기준을 채웠습니다. 1차 분할 매수 시간입니다.', look: '종가 1차 분할 매수 호가', hint: '오늘 넣을 금액을 몇 번에 나눠 담기로 했는지 떠올려 보십시오.', why: '종가 베팅은 14:55~15:18에 2~3번 나눠 담습니다.', act: '[매수]를 누르십시오.' },
        { t: 20, target: 'chart', wait: 'buy', sit: '15:10. 여전히 고가권을 지킵니다. 2차 분할 매수 시간입니다.', look: '고가권 유지와 2차 분할', hint: '오늘 고가에서 얼마나 밀려 있는지 보십시오.', why: '고가에서 -2% 안을 지킬 때만 나머지를 채웁니다.', act: '[매수]를 누르십시오.' },
        { t: 33, target: 'book', sit: '15:20 장 마감 동시호가. 예상체결가가 +7%대 고가권을 지킵니다.', look: '동시호가 예상체결가 고가권', hint: '동시호가 동안 계속 지켜봐야 할 숫자는 무엇인가요?', why: aw + ' 예상가가 -3% 넘게 무너지면 들고 가지 않는 것이 오버나잇 포기 기준입니다.', act: '예상체결가를 계속 보십시오.' },
        { t: 41, target: 'book', wait: 'sellAll', sit: '15:25. 예상체결가가 갑자기 고가권에서 -3% 넘게 무너졌습니다!', look: '15:25 예상체결가 급락 · 프로그램 ▼', hint: '예상체결가가 고가권에서 몇 % 밀렸는지, 15:30까지 몇 분 남았는지 보십시오.', why: '마감 직전 예상가를 받치던 큰 매수 주문이 빠졌습니다. 15:30 체결 전에 정리 주문을 넣어야 다음 날 갭하락을 피합니다.', act: '[전량 매도]를 누르십시오.' },
        { t: 50.5, target: 'chart', ifFlat: true, sit: '다음 날 09:00. 갭하락으로 시작했습니다.', look: '다음 날 갭하락 시초가', why: '어제 15:25에 정리한 판단이 맞았습니다.', act: '확인하고 넘어갑니다.' },
        { t: 50.5, target: 'chart', wait: 'sellAll', sit: '다음 날 09:00. 갭하락으로 시작했습니다.', look: '다음 날 갭하락 · 보유 손익', why: '들고 있다면 더 버티지 말고 정리합니다. 억지 장기투자 전환은 금지입니다.', act: '[전량 매도]를 누르십시오.' },
      ],
      checks: { entry: { from: 5, to: 30, lateTo: 35 }, split: { by: 30 }, exit: { at: 40.2, within: 6, label: '15:25 예상가 -3% 훼손' } },
      spec: { duration: 72, trade: 'tgt', betWon: 1.5e7, clock: [{ from: 0, at: '14:56:00', scale: 44 }, { from: 30, at: '15:20:00', scale: 30 }, { from: 50, at: '09:00:00', scale: 30, day: 1 }], clockStart: '14:56:00', stocks: { nas: nas, tgt: st } },
    };
  });

  const EXTRA2_MARKS = {
    '프로그램 칸 거래대금과 얇은 매수 1~5호가': [[['prog:pratio', '거래대금 — 기준(500억)에 크게 못 미침'], ['book:bid1', '얇은 매수 1호가'], ['book:bid2', '얇은 매수 2호가']], 'safe'],
    '호가창 맨 위 "상한가 잠김 · 잔량 ○○억" 급감': [[['book:band', '상한가 잔량 급감']], 'lock'],
    '얇은 상한가의 상풀림 등락률': [[['book:px', '상풀림 등락률']]],
    '호가창 등락률과 굵은 붉은 체결': [[['book:px', '상한가 직행 등락률'], ['trades:bigtr', '굵은 붉은 체결']]],
    '상풀림 뒤 호가창 등락률과 프로그램': [[['book:px', '풀린 등락률'], ['prog:d5', '프로그램 증감']]],
    '재돌진 붉은 체결 + 프로그램 ▲': [[['trades:bigtr', '굵은 붉은 체결'], ['prog:d5', '프로그램 ▲']]],
    '재안착 상한가 잔량': [[['book:band', '상한가 잔량 100억+']], 'lock'],
    '속보 뒤 수직 투매 차트': [[['chart', '속보 뒤 수직 투매'], ['book:bid1', '비어 가는 매수 호가']]],
    '형님주 카드 "속보 · 선물 급락"': [[['cards:card-fut', '선물 급락'], ['cards:card-sam', '삼성전자 동반 급락']]],
    '호가창 하락 VI 띠': [[['book:band', '하락 VI 발동 띠'], ['clock', '현재 시각 (VI 2분)']]],
    '형님주 바닥 + 프로그램 매수 + 붉은 체결': [[['cards:card-sam', '삼성전자 투매 멈춤'], ['cards:card-fut', '선물 하락 멈춤'], ['prog:d5', '프로그램 매수'], ['trades:bigtr', '대량 붉은 체결']], 'prog'],
    '갭하락 시가 점선 아래 투매': [[['chart', '시가 점선 아래 투매']]],
    '저점 유지와 매도 체결 둔화': [[['chart', '저점 유지'], ['trades:tempo', '체결강도 회복']]],
    '갭하락 종목 시가 점선 돌파 + 프로그램 ▲': [[['chart', '당일 시가 돌파'], ['prog:d5', '프로그램 ▲']]],
    '반등 뒤 프로그램 증감 −': [[['prog:d5', '프로그램 증감 −']], 'prog'],
    '1등주 상한가 접근과 이미 오른 2등주': [[['lead:px', '1등주 상한가 접근'], ['book:px', '2등주 이미 +24%']]],
    '1등주 잠금 · 2등주 위 매도 잔량': [[['lead:band', '1등주 상한가 잠김'], ['book:asks', '2등주 위 매도 잔량']]],
    '오른쪽 2등주 등락률 하락': [[['book:px', '밀리는 2등주 등락률']]],
    '정적 VI 직전 10,000원 매도 잔량': [[['book:wall', '10,000원 매도 잔량 8만 주'], ['book:px', '현재가']], 'wall'],
    '10,000원 잔량 급감 + 굵은 붉은 체결': [[['book:wall', '10,000원 잔량 급감'], ['trades:bigtr', '굵은 붉은 체결']], 'wall'],
    '호가창 정적 VI 띠와 시각': [[['book:band', '정적 VI 발동 띠'], ['clock', '현재 시각 (VI 2분)']]],
    'VI 해제 뒤 프로그램 증감 −': [[['prog:d5', '프로그램 증감 −']], 'prog'],
    '오후장 얇은 거래대금과 급등 호가': [[['prog:pratio', '거래대금 — 기준(500억)에 크게 못 미침'], ['book:px', '반짝 급등'], ['clock', '14:10 오후장']]],
    '체결창 체결 시각 간격': [[['trades:tlist', '체결 시각 — 몇 초째 새 줄이 없음']]],
    '52주 신고가 점선과 현재가 거리': [[['chart', '52주 신고가 점선'], ['book:px', '현재가']], 'pct'],
    '종가 1차 분할 매수 호가': [[['book:bid1', '매수 1호가'], ['book:bids', '매수 1~5호가 합계']], 'safe'],
    '고가권 유지와 2차 분할': [[['chart', '고가권 유지'], ['pos:pl', '1차 매수 손익']]],
    '동시호가 예상체결가 고가권': [[['book:band', '동시호가 · 예상체결가'], ['prog:d5', '프로그램 증감']]],
    '15:25 예상체결가 급락 · 프로그램 ▼': [[['book:band', '예상체결가 -3% 넘게 급락'], ['prog:d5', '프로그램 ▼'], ['clock', '15:25 마감 5분 전']]],
    '다음 날 갭하락 시초가': [[['chart', '다음 날 갭하락']]],
    '다음 날 갭하락 · 보유 손익': [[['chart', '다음 날 갭하락'], ['pos:pl', '보유 손익']], 'pnl'],
  };
  const EXTRA2_THINK = {
    '프로그램 칸 거래대금과 얇은 매수 1~5호가': '상한가에 닿아도 돈이 없다 → 내일 팔 사람도, 풀릴 때 받아 줄 매수도 없다 → 거른다.',
    '호가창 맨 위 "상한가 잠김 · 잔량 ○○억" 급감': '잔량 10억대가 빠르게 준다 → 큰 매도 한 번이면 풀린다 → 안착이 아니다.',
    '재돌진 붉은 체결 + 프로그램 ▲': '풀렸던 상한가에 다시 굵은 붉은 체결과 프로그램이 붙었다 → 위 매물을 소화했다 → 지금 들어간다.',
    '상풀림 뒤 호가창 등락률과 프로그램': '잠깐 풀렸다 → 다시 붙을지 모른다 → 확인 전에는 사지 않는다.',
    '형님주 바닥 + 프로그램 매수 + 붉은 체결': '형님주가 멈췄다 + 프로그램이 산다 + 내 종목에 붉은 체결 → 세 가지가 맞았다 → 비중 20%로 들어간다.',
    '갭하락 종목 시가 점선 돌파 + 프로그램 ▲': '갭하락 종목이 오늘 시가를 되찾았다 → 아침에 판 사람보다 산 사람이 세다 → 진입, 손절은 시가 아래.',
    '1등주 잠금 · 2등주 위 매도 잔량': '1등주는 잠겼지만 2등주는 이미 +25% → 상한가까지 +5%뿐, 위 매도 잔량도 두껍다 → 따라 사지 않는다.',
    '10,000원 잔량 급감 + 굵은 붉은 체결': '마지막 문(10,000원)이 진짜 체결로 먹힌다 → 곧 정적 VI → 해제 갭을 노리고 지금 들어간다.',
    '오후장 얇은 거래대금과 급등 호가': '오전 손실을 메우고 싶다 → 그게 바로 뇌동의 출발점이다 → 오늘 시나리오에 없는 자리는 안 산다.',
    '15:25 예상체결가 급락 · 프로그램 ▼': '마감 5분 전 예상가를 받치던 매수가 빠졌다 → 고가 마감이 깨졌다 → 15:30 전에 정리한다.',
  };
  if (MT.temptRule) MT.temptRule['오후장_손실만회유혹'] = 'n8'; // 손실 뒤 뇌동(오버트레이딩) 금지
  if (MT.lookMarks) Object.assign(MT.lookMarks, EXTRA2_MARKS);
  if (MT.thinkMap) {
    ['sangtta', 'nakju', 'openbet', 'pair', 'breakout', 'tempt', 'jongga'].forEach((id) => {
      MT.thinkMap[id] = MT.thinkMap[id] || {};
      Object.keys(EXTRA2_MARKS).forEach((k) => { if (!MT.thinkMap[id][k]) MT.thinkMap[id][k] = EXTRA2_THINK[k] || (k + ' — 원칙 기준과 견주어 확인한다.'); });
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
