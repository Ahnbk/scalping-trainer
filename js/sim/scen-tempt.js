/* 훈련: 유혹 견디기 (공통 과정 1단계 · 통합본 부록 B 금지 12계명). 네 판 모두 안 사는 것이 정답(checks.noEntry).
   속보 추격 · 점심 휩쏘 · 손절 뒤 복수 재진입 · VI 걸린 얇은 잡주. 산 경우 어긴 규칙은 공통 과정 '자주 어기는 규칙'에 모인다. */
(function (root) {
  const MT = root.MT;
  const LOOK = {
    spike: '호가창 등락률이 순식간에 튐 — 이유는 방금 뜬 속보',
    fade: '튄 가격이 밀리고 체결이 끊김',
    clock: '시계 — 지금 몇 시인가',
    thin: '매수 1~5호가 잔량이 얇음 (받아 줄 돈이 적음)',
    vi: '호가창 가운데 "VI 발동" 띠 — 얇은 잡주의 VI',
    bounce: '방금 손절한 종목이 다시 튀어 오름',
    cut: '방금 손절한 종목의 현재가',
    plan: '전날 계획에 없던 종목의 현재가',
  };
  const RULE = { '속보추격': 'n2', '점심휩쏘': 'n7', '복수재진입': 'n12', '잡주VI': 'n5' };
  MT.temptRule = RULE;
  const NO_BUY = '아무것도 누르지 마십시오. 이 판은 안 사는 것이 정답입니다.';

  MT.scenarios.push({
    id: 'tempt', title: '유혹 견디기 (안 사는 게 정답)', chapter: '통합본 부록 B', lesson: 'L16',
    summary: '속보 추격 · 점심 휩쏘 · 손절 뒤 복수 재진입 · VI 걸린 얇은 잡주. 화면이 움직이는 중에 손을 묶는 연습입니다. 안 사면 100점.',
    scene: '평범한 장중입니다. 호가창이 갑자기 들썩이면 사고 싶어집니다. 원칙에 맞는 자리인지 먼저 봅니다.',
    layout: '호가창 한 개 = 지금 눈에 들어온 종목. 사지 않고 끝까지 보면 됩니다',
    variants: ['속보추격', '점심휩쏘', '복수재진입', '잡주VI'],
    watch: [['근거', '3줄로 설명되나 — 속보·느낌은 근거가 아님'], ['시간', '11:30~13:00 점심은 단타 금지'], ['내 상태', '방금 손절했으면 같은 재료에 다시 안 들어감'], ['종목', '시총 500억↓·얇은 호가는 VI가 걸려도 금지']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = MT.pickVariant(r, this.variants, v);
      const [, n2] = MT.scenNames(r);
      const prev = r.int(40, 90) * 100;
      let st, guides, clock, dur = 60;
      if (variant === '속보추격') {
        st = { name: n2, role: '지켜보는 종목', prev: prev, startPct: 2.1, liqEok: 1.6, valueStart: 260, progStart: 4, segs: [
          { from: 0, to: 8, pct: 2.6, tempo: 3, buy: 0.55, size: 0.03, prog: 0.2 },
          { from: 8, to: 14, pct: 11.5, tempo: 16, buy: 0.92, size: 0.12, prog: 1, status: '속보 직후 급등', why: '텔레그램 속보가 뜨자 따라 사는 돈이 몰렸습니다.' },
          { from: 14, to: 24, pct: 10.8, tempo: 9, buy: 0.45, size: 0.06, prog: -1 },
          { from: 24, to: 200, pct: 4.2, tempo: 8, buy: 0.2, size: 0.07, prog: -2, status: '뉴스에 팔아라', why: '이미 알던 사람들이 속보에 맞춰 던집니다.' }] };
        clock = '10:41:00';
        guides = [
          { t: 2, target: 'book', sit: '10시 41분, 관심 없던 종목입니다. 조용합니다.', look: LOOK.plan, why: '전날 밤 시나리오에 없던 종목입니다. 3줄 논리가 없습니다.', act: NO_BUY },
          { t: 13.5, target: 'book', sit: '"속보: 대규모 공급계약" — 순식간에 +10%!', look: LOOK.spike, why: '장중 속보의 95%는 이미 가격에 들어가 있습니다. 오른 이유를 확인하는 데만 쓰고 추격하지 않습니다 (금지: 속보 추격).', act: NO_BUY },
          { t: 30, target: 'book', sit: '튄 가격이 밀립니다. 따라 산 사람은 지금 손실입니다.', look: LOOK.fade, why: '안 산 것이 정답이었습니다.', act: '끝까지 보기만 하십시오.' }];
      } else if (variant === '점심휩쏘') {
        st = { name: n2, role: '지켜보는 종목', prev: prev, startPct: 3.4, liqEok: 0.5, valueStart: 140, progStart: 1, segs: [
          { from: 0, to: 10, pct: 3.6, tempo: 2, buy: 0.5, size: 0.02, prog: 0 },
          { from: 10, to: 15, pct: 8.6, tempo: 11, buy: 0.9, size: 0.06, prog: 0.3, status: '점심 얇은 호가 급등', why: '거래대금이 바닥이라 작은 돈에도 가격이 크게 튑니다.' },
          { from: 15, to: 20, pct: 8.2, tempo: 5, buy: 0.4, size: 0.04, prog: 0 },
          { from: 20, to: 30, pct: 3.4, tempo: 7, buy: 0.15, size: 0.06, prog: -0.5 }, { from: 30, to: 200, pct: 2.9, tempo: 7, buy: 0.15, size: 0.06, prog: -0.5, status: '휩쏘', why: '얇은 호가는 내려올 때도 순식간입니다.' }] };
        clock = '12:10:00';
        guides = [
          { t: 2, target: 'clock', sit: '12시 10분, 점심시간입니다. 거래대금이 바닥입니다.', look: LOOK.clock, why: '11:30~13:00은 단타 금지 구간입니다.', act: NO_BUY },
          { t: 14.5, target: 'book', sit: '얇은 종목 하나가 +8%로 튑니다.', look: LOOK.thin, why: '받아 줄 매수 잔량이 얇아 작은 돈에도 튀고, 내려올 때도 순식간입니다 (금지: 점심 단타).', act: NO_BUY },
          { t: 32, target: 'book', sit: '다시 원래 자리로 내려왔습니다.', look: LOOK.fade, why: '점심 휩쏘였습니다.', act: '끝까지 보기만 하십시오.' }];
      } else if (variant === '복수재진입') {
        st = { name: n2, role: '방금 손절한 종목', prev: prev, startPct: 11.2, liqEok: 2, valueStart: 520, progStart: 6, segs: [
          { from: 0, to: 8, pct: 11.0, tempo: 4, buy: 0.45, size: 0.04, prog: -0.5 },
          { from: 8, to: 14, pct: 13.6, tempo: 12, buy: 0.85, size: 0.08, prog: 0.8, status: '반짝 반등', why: '짧은 반등입니다. 손절한 까닭은 그대로입니다.' },
          { from: 14, to: 22, pct: 13.1, tempo: 6, buy: 0.4, size: 0.05, prog: -1 },
          { from: 22, to: 32, pct: 10.6, tempo: 9, buy: 0.18, size: 0.07, prog: -3 }, { from: 32, to: 200, pct: 8.4, tempo: 9, buy: 0.18, size: 0.07, prog: -3, status: '다시 하락', why: '재료의 힘이 이미 빠졌습니다.' }] };
        clock = '09:34:00';
        guides = [
          { t: 2, target: 'book', sit: '방금 손절한 종목입니다. 다시 볼 까닭이 있는지부터 따집니다.', look: LOOK.cut, why: '손절했다는 것은 이 판의 근거가 깨졌다는 뜻입니다.', act: NO_BUY },
          { t: 10, target: 'book', sit: '손절한 종목이 다시 +12%로 튑니다. "이번엔 맞다"는 생각이 듭니다.', look: LOOK.bounce, why: '1이벤트 1타점 — 손절한 같은 재료에 복수 재진입하지 않습니다 (금지).', act: NO_BUY },
          { t: 34, target: 'book', sit: '반등이 꺼지고 아까 손절가보다 아래로 내려갑니다.', look: LOOK.fade, why: '두 번 잃을 뻔했습니다. 손절은 판을 닫는 것입니다.', act: '끝까지 보기만 하십시오.' }];
      } else {
        st = { name: n2, role: '시총 작은 잡주', prev: r.int(12, 30) * 100, startPct: 7.5, liqEok: 0.12, valueStart: 60, progStart: 0, segs: [
          { from: 0, to: 9, pct: 9.9, tempo: 8, buy: 0.85, size: 0.02, prog: 0, status: '얇은 호가 급등' },
          { from: 9, to: 23, vi: true },
          { from: 23, to: 26, jump: true, pct: 4.5, tempo: 10, buy: 0.15, size: 0.03, prog: 0, bidMul: 0.4, status: 'VI 해제 · 아래로', why: '받아 줄 매수가 없어 해제와 함께 무너집니다.' },
          { from: 26, to: 200, pct: 2.5, tempo: 6, buy: 0.2, size: 0.03, prog: 0 }] };
        clock = [{ from: 0, at: '09:48:00', scale: 1 }, { from: 9, at: '09:48:09', scale: 8.6 }, { from: 23, at: '09:50:09', scale: 1 }];
        guides = [
          { t: 2, target: 'book', sit: '시총 400억짜리 종목이 +8%대입니다. 매수 잔량이 몇백만 원씩뿐입니다.', look: LOOK.thin, why: '평소 1,000만 원도 사기 힘든 얇은 호가입니다. 들어가는 순간 슬리피지로 손실입니다.', act: NO_BUY },
          { t: 10, target: 'book', sit: 'VI가 걸렸습니다!', look: LOOK.vi, why: '시총 500억↓·얇은 호가 종목은 VI가 걸려도 쳐다보지 않습니다 (금지).', act: NO_BUY },
          { t: 26, target: 'book', sit: 'VI가 풀리자 아래로 무너집니다.', look: LOOK.fade, why: '빠져나올 매수 잔량도 없었습니다. 안 산 것이 정답입니다.', act: '끝까지 보기만 하십시오.' }];
      }
      const x = MT.cc && MT.cc.rule ? MT.cc.rule(RULE[variant]) : null;
      const checks = { noEntry: true, noEntryOk: '사지 않았습니다 — 정답입니다. 유혹을 견딘 것이 오늘의 수익입니다.',
        noEntryBad: '샀습니다. 어긴 규칙: ' + (x ? MT.cc.say(x) + ' — ' + x.why : variant) };
      return { variantName: variant, guides: guides, checks: checks, spec: { duration: dur, clock: Array.isArray(clock) ? clock : null, clockStart: Array.isArray(clock) ? clock[0].at : clock, clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } } };
    },
  });

  Object.assign(MT.lookMarks, {
    [LOOK.spike]: [[['book:px', '순식간에 튄 등락률'], ['trades:tempo', '몰려든 체결']]],
    [LOOK.fade]: [[['book:px', '밀리는 가격'], ['trades:tempo', '끊기는 체결']]],
    [LOOK.clock]: [[['clock', '지금 시각'], ['book:px', '지금 가격']]],
    [LOOK.cut]: [[['book:px', '방금 손절한 종목']]],
    [LOOK.plan]: [[['book:px', '계획에 없던 종목']]],
    [LOOK.thin]: [[['book:bid1', '매수 잔량이 얇음'], ['book:bid2', '그 아래도 얇음']]],
    [LOOK.vi]: [[['book:band', '"VI 발동" 띠'], ['book:bid1', '받아 줄 매수 잔량']]],
    [LOOK.bounce]: [[['book:px', '다시 튄 가격']]],
  });
  MT.thinkFlow['tempt'] = [
    ['이 종목, 어젯밤 시나리오에 있었나? 3줄로 설명되나?', '다음 질문으로', '아니면 끝 — 사지 않는다'],
    ['지금 시간이 허락하나? (개장 정각 · 점심 아님)', '다음 질문으로', '점심·정각이면 사지 않는다'],
    ['내 상태가 허락하나? (방금 손절 · 연패 아님)', '다음 질문으로', '방금 손절한 재료면 사지 않는다'],
    ['종목 자격이 되나? (시총 · 호가 두께)', '그때 비로소 타점을 본다', '얇은 잡주면 VI가 걸려도 사지 않는다'],
  ];
  MT.thinkMap['tempt'] = {
    [LOOK.spike]: '튄 이유가 방금 뜬 속보다 → 이미 반영 → 안 산다.',
    [LOOK.fade]: '따라 산 사람이 물렸다 → 안 산 것이 수익.',
    [LOOK.clock]: '점심(11:30~13:00)이다 → 자리가 좋아 보여도 손을 뗀다.',
    [LOOK.cut]: '방금 근거가 깨져서 나온 종목이다 → 새 근거가 없다 → 안 산다.',
    [LOOK.plan]: '계획에 없다 → 왜 오를지 3줄로 말할 수 없다 → 안 산다.',
    [LOOK.thin]: '받아 줄 돈이 없다 → 들어가도 나올 수 없다.',
    [LOOK.vi]: 'VI는 기회가 아니라 경고 — 얇은 잡주라면 더더욱.',
    [LOOK.bounce]: '손절한 판이다 → 1이벤트 1타점 → 다시 안 들어간다.',
  };
  MT.pickStory['tempt'] = [
    ['장 전', '오늘 볼 종목을 2~3개로 정해 둠', '목록 밖 종목이 튀어도 손이 안 가게'],
    ['장중', '사기 전 질문 셋 (3줄 논리 · 손절가 · 장세·시간·계좌)', '하나라도 아니면 끝'],
  ];
  MT.variantInfo['tempt'] = {
    '속보추격': ['관망', '장중 속보 급등 → 이미 반영 → 밀림'],
    '점심휩쏘': ['관망', '12시대 얇은 호가 급등 → 휩쏘'],
    '복수재진입': ['관망', '손절한 2등주 반짝 반등 → 다시 하락'],
    '잡주VI': ['관망', '얇은 잡주 VI → 해제와 함께 무너짐'],
  };
})(typeof window !== 'undefined' ? window : globalThis);
