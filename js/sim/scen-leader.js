/* 훈련 9: 대장 체인지 (책 4.5절 · 15.1 원칙 2)
   기존 대장주(1등주)를 들고 시작한다. 같은 섹터 다른 종목이 프로그램 순매수와 함께 등락률을 추월하면 대장이 바뀐 것 → 즉시 작게 손절.
   상황 3가지: 체인지(새 대장 추월) / 섹터식음(새 대장도 없이 다 같이 식음) / 유지(잠깐 주춤일 뿐, 역전 없음 → 들고 감).
   훈련 목록·지도·속생각·상황 설명도 이 파일에서 더한다 (market-guide.js 뒤에 읽음). */
(function (root) {
  const MT = root.MT;
  const LOOK = {
    both: '두 호가창의 등락률 — 누가 테마 1위인가',
    stall: '내 종목 등락률이 멈추고 체결이 느려짐',
    rivalProg: '왼쪽 종목의 등락률 상승과 프로그램 ▲',
    cross: '두 종목 등락률 순서가 뒤집힘',
    fade: '두 종목 모두 등락률이 내려가고 체결이 마름',
    dip: '내 종목이 잠깐 밀렸다가 다시 붉은 체결',
  };

  MT.scenarios.push({
    id: 'leader', title: '대장 체인지', chapter: '4.5절', lesson: 'L4',
    summary: '들고 있는 1등주가 주춤하는 사이 같은 섹터 다른 종목이 프로그램과 함께 등락률을 추월하면 대장이 바뀐 것 — 바로 작게 자릅니다.',
    scene: '오전 9시 12분, 테마 1등주를 들고 있습니다. 같은 섹터의 다른 종목도 오르기 시작합니다.',
    layout: '왼쪽 호가창 = 같은 섹터 다른 종목(보기만), 오른쪽 호가창 = 내가 들고 있는 1등주',
    variants: ['체인지', '섹터식음', '유지'],
    watch: [['등락률 순서', '내 종목이 아직 테마 1위인가'], ['내 종목 힘', 'VI 앞에서 주춤 + 체결·거래대금이 줄어드나'], ['다른 종목 프로그램', '프로그램 순매수와 함께 치고 오르나'], ['섹터 전체', '새 대장도 없이 다 같이 식으면 그 테마는 패스']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = MT.pickVariant(r, this.variants, v);
      const [n1, n2] = MT.scenNames(r);
      const guides = [], checks = {};
      const tgt = { name: n1, role: '내 보유 · 1등주', prev: r.int(60, 160) * 100, startPct: 21.5, liqEok: 5, valueStart: 1800, progStart: 80, progQty: 400, segs: [
        { from: 0, to: 12, pct: 23, tempo: 10, buy: 0.72, size: 0.3, prog: 1.5, status: '테마 1위' }] };
      const riv = { name: n2, role: '같은 섹터 · 보기', prev: r.int(1500, 4000), startPct: 15, liqEok: 3, valueStart: 600, progStart: 15, progQty: 900, display: 'book', segs: [
        { from: 0, to: 12, pct: 16, tempo: 5, buy: 0.6, size: 0.05, prog: 0.4 }] };
      guides.push({ t: 2, target: 'lead', sit: '테마 1등주를 들고 있습니다(+21%대). 같은 섹터 다른 종목은 +15%입니다.', look: LOOK.both, why: '아침의 1등이 오늘 끝까지 1등이라는 보장은 없습니다. 09:00~10:00에는 대장이 바뀌는 일이 흔합니다. 두 종목의 등락률 순서를 계속 봅니다.', act: '지켜보십시오.' });
      let dur = 60;
      if (variant === '체인지') {
        const X = 25;
        tgt.segs.push({ from: 12, to: 40, pct: 20.5, tempo: 4, buy: 0.4, size: 0.2, prog: -0.5, status: 'VI 앞 주춤 · 체결 둔화', why: '상승 VI를 못 뚫고 멈칫합니다. 체결이 느려지고 거래대금이 줄어듭니다.' },
          { from: 40, to: 200, pct: 17.5, tempo: 8, buy: 0.2, size: 0.3, prog: -3, bidMul: 0.6, status: '대장 자리 잃음' });
        riv.segs.push({ from: 12, to: 34, pct: 26, tempo: 14, buy: 0.85, size: 0.08, prog: 3, askMul: 1.6, status: '프로그램 매수 · 추월 중', why: '프로그램 순매수와 함께 붉은 체결로 치고 오릅니다.' },
          { from: 34, to: 200, pct: 28, tempo: 10, buy: 0.75, size: 0.07, prog: 2, status: '새 대장' });
        guides.push(
          { t: 16, target: 'book', sit: '내 종목이 VI 가격 앞에서 주춤하며 체결이 느려졌습니다.', look: LOOK.stall, why: '대장 체인지의 첫 신호는 "기존 대장의 둔화"입니다. 아직 판단은 이르니 다른 종목의 움직임을 함께 봅니다.', act: '왼쪽 종목을 보십시오.' },
          { t: 20, target: 'lead', sit: '같은 섹터 다른 종목이 프로그램 매수와 함께 빠르게 따라옵니다.', look: LOOK.rivalProg, why: '거래대금·프로그램이 그쪽으로 옮겨 가고 있습니다. 등락률이 뒤집히면 대장이 바뀐 것입니다.', act: '매도 수량 100%를 골라 두고 마우스를 호가창 매도 칸에 올려 두십시오.' },
          { t: X + 0.25, target: 'lead', wait: 'sellAll', sit: '등락률이 뒤집혔습니다. 왼쪽 종목이 테마 1위가 됐고 내 종목은 밀립니다.', look: LOOK.cross, why: '대장이 바뀌면 섹터 돈이 나뉜 신호입니다. 기존 대장은 "다시 올라오겠지"가 함정 — 즉시 작게 자르고 넘어갑니다 (책 4.5 · 15.1 원칙 2).', act: '[전량 매도]로 바로 정리하십시오.' });
        checks.exit = { at: X, within: 4, early: true, label: '대장 체인지 (등락률 역전)' };
      } else if (variant === '섹터식음') {
        const X = 26;
        tgt.segs.push({ from: 12, to: 26, pct: 20.8, tempo: 4, buy: 0.35, size: 0.2, prog: -1, status: '주춤 · 체결 둔화' },
          { from: 26, to: 200, pct: 16.5, tempo: 7, buy: 0.18, size: 0.3, prog: -3, bidMul: 0.6, status: '섹터 전체 식음' });
        riv.segs.push({ from: 12, to: 26, pct: 14.5, tempo: 3, buy: 0.35, size: 0.04, prog: -0.5, status: '함께 밀림' },
          { from: 26, to: 200, pct: 11, tempo: 5, buy: 0.2, size: 0.05, prog: -2 });
        guides.push(
          { t: 16, target: 'book', sit: '내 종목이 주춤하며 체결이 느려졌습니다.', look: LOOK.stall, why: '대장이 둔화할 때는 두 가지 길이 있습니다. 새 대장이 나오거나, 섹터 전체가 식거나.', act: '왼쪽 종목을 보십시오.' },
          { t: X + 0.25, target: 'lead', wait: 'sellAll', sit: '새로 치고 나가는 종목 없이 두 종목이 함께 밀리고 체결이 마릅니다.', look: LOOK.fade, why: '기존 대장이 꺾이는데 2등주도 못 치고 나가면 섹터 전체의 힘이 빠진 것입니다. 그날 그 테마는 패스합니다.', act: '[전량 매도]로 정리하고 이 테마는 쉬십시오.' });
        checks.exit = { at: X, within: 4, early: true, label: '섹터 전체 식음' };
      } else { // 유지: 잠깐 밀렸다가 다시 감 → 팔지 않는다
        tgt.segs.push({ from: 12, to: 20, pct: 21.8, tempo: 6, buy: 0.45, size: 0.25, prog: 0.2, status: '잠깐 눌림' },
          { from: 20, to: 200, pct: 27.5, tempo: 12, buy: 0.8, size: 0.35, prog: 3, status: '다시 상승 · 테마 1위 유지', why: '눌림 뒤 붉은 체결과 프로그램 매수가 다시 들어옵니다.' });
        riv.segs.push({ from: 12, to: 200, pct: 17.5, tempo: 5, buy: 0.55, size: 0.05, prog: 0.3 });
        guides.push({ t: 18, target: 'book', sit: '내 종목이 잠깐 밀렸습니다. 왼쪽 종목은 여전히 +16~17%입니다.', look: LOOK.dip, why: '등락률 순서가 그대로이고, 다른 종목에 프로그램이 몰리지도 않습니다. 잠깐의 눌림은 대장 체인지가 아닙니다. 근거 없이 팔지 않습니다.', act: '들고 가십시오 (팔지 않습니다).' });
        checks.hold = true;
        dur = 50;
      }
      return { variantName: variant, guides: guides, checks: checks,
        spec: { duration: dur, clockStart: '09:12:00', clockScale: 2, trade: 'tgt', betWon: 3e7, startPosition: true, stocks: { lead: riv, tgt: tgt } } };
    },
  });

  Object.assign(MT.lookMarks, {
    [LOOK.both]: [[['lead:px', '같은 섹터 다른 종목 등락률'], ['book:px', '내 종목 등락률 — 아직 1위인가']]],
    [LOOK.stall]: [[['book:px', '등락률이 멈춤'], ['trades:tempo', '체결 속도가 느려짐']]],
    [LOOK.rivalProg]: [[['lead:px', '다른 종목 등락률이 빠르게 오름'], ['lead:asks', '위 매도 잔량이 먹힘']]],
    [LOOK.cross]: [[['lead:px', '이제 이쪽이 테마 1위'], ['book:px', '내 종목은 2위로 밀림'], ['pos:pl', '내 손익 — 작을 때 자른다']], 'pnl'],
    [LOOK.fade]: [[['lead:px', '다른 종목도 밀림'], ['book:px', '내 종목도 밀림'], ['trades:tempo', '체결이 마름']]],
    [LOOK.dip]: [[['book:px', '잠깐 밀린 등락률'], ['lead:px', '다른 종목은 그대로 — 역전 없음']]],
  });
  MT.thinkFlow.leader = [
    ['내 종목이 아직 테마 등락률 1위인가?', '들고 간다', '대장 체인지를 의심한다'],
    ['기존 대장이 VI 앞 주춤 + 체결·거래대금 감소?', '다른 종목을 본다', '잠깐 눌림일 수 있다'],
    ['다른 종목이 프로그램과 함께 등락률을 추월했나?', '대장 체인지 → 즉시 작게 손절', '역전이 없으면 들고 간다'],
    ['새 대장도 없이 섹터 전체가 식나?', '정리하고 그 테마는 패스', '새 대장 기준으로 서열을 다시 세운다'],
  ];
  MT.thinkMap.leader = {
    [LOOK.both]: '아침 1등이 끝까지 1등은 아니다 → 두 종목 순서를 계속 본다.',
    [LOOK.stall]: '내 대장이 멈췄다 → 돈이 어디로 가나? → 옆 종목을 본다.',
    [LOOK.rivalProg]: '옆 종목에 프로그램이 붙었다 → 돈이 옮겨 간다 → 역전되면 끝.',
    [LOOK.cross]: '순서가 뒤집혔다 → 대장이 바뀌었다 → "다시 올라오겠지"는 함정 → 지금 작게 자른다.',
    [LOOK.fade]: '둘 다 식는다 → 섹터 힘이 빠졌다 → 정리하고 오늘 이 테마는 쉰다.',
    [LOOK.dip]: '순서는 그대로, 옆에 돈도 안 몰린다 → 잠깐 눌림 → 근거 없이 팔지 않는다.',
  };
  MT.pickStory.leader = [
    ['장 시작 전', '테마별 1~5등 후보를 관심종목 한 묶음에 등락률 순으로', '실시간 서열을 한눈에 보려고'],
    ['09:00~10:00', '들고 있는 1등주 바로 옆에 같은 섹터 2등주 호가창', '대장 체인지가 가장 잦은 시간'],
    ['보유 중', '내 종목 등락률·체결 속도 + 옆 종목 프로그램 순매수', '역전의 첫 신호를 놓치지 않으려고'],
  ];
  MT.variantInfo.leader = {
    '체인지': ['손절', '내 1등주 주춤 → 옆 종목이 프로그램과 함께 추월 → 즉시 정리'],
    '섹터식음': ['손절', '새 대장도 없이 둘 다 식음 → 정리하고 테마 패스'],
    '유지': ['보유', '잠깐 눌림일 뿐 역전 없음 → 팔지 않고 들고 감'],
  };
  if (MT.marketGuide && MT.marketGuide[0] && MT.marketGuide[0][2].indexOf('leader') < 0) MT.marketGuide[0][2].push('leader');
})(typeof window !== 'undefined' ? window : globalThis);
