/* 훈련 대본: 상황(variant)마다 시장 구간·가이드·채점 기준을 만든다.
   build(seed, variant) → { spec, guides, checks, variantName }
   가이드 = { t 또는 when, target(볼 곳 패널), sit(상황), look(볼 곳), why(해설), act(할 일), wait(눌러야 할 버튼) }
   시간 단위는 가상 초. clockScale은 화면 시계가 몇 배로 흐르는지(5분 룰 압축용). */
(function (root) {
  const MT = root.MT;
  const S = MT.scenarios = [];

  function pickVariant(r, list, v) { return v && list.indexOf(v) >= 0 ? v : r.pick(list); }
  function names(r) {
    return r.pick([
      ['한빛원전기술', '대한기자재'], ['미래전력설비', '세명케이블'], ['누리로보틱스', '한결감속기'],
      ['동해조선', '동해기자재'], ['하나반도체장비', '세진검사'], ['태성방산', '태성정밀'],
    ]);
  }
  MT.scenNames = names;
  MT.pickVariant = pickVariant;
  const NAKJU_REST = MT.NAKJU_REST = '낙주 반등은 짧습니다. 절반을 먼저 챙깁니다. 나머지는 프로그램이 매도로 바뀌거나 삼성전자·선물이 다시 밀리면 바로 다 팝니다. 둘 다 없으면 들고 봅니다.';
  const halfGuide = MT.halfGuide = (gain, extra, why) => ({
    when: (sim) => sim.pos.qty && sim.pnl().pct >= gain && !sim.log.some((e) => e.type === 'sellHalf'),
    target: 'pos', wait: 'sellHalf',
    sit: '수익이 +' + gain + '%를 넘었습니다.' + (extra || ''),
    look: '아래 보유 줄의 손익(%)',
    why: why || '한 번에 다 팔지도, 다 들고 가지도 않습니다. 절반을 먼저 챙기면 나머지는 마음 편하게 신호를 기다릴 수 있습니다.',
    act: '[절반 매도]를 누르십시오.',
  });

  // ---------------- 1. 짝꿍매매 ----------------
  S.push({
    id: 'pair', title: '짝꿍매매', chapter: '7~9장', lesson: 'L7',
    summary: '1등주가 상한가에 들어가는 순간 2등주를 사고, 상풀림·프로그램 매도·5분 룰로 빠져나옵니다.',
    scene: '오전 9시 20분, 같은 테마 두 종목이 함께 오릅니다. 왼쪽 1등주는 +25%, 오른쪽 2등주는 +14%입니다.',
    layout: '왼쪽 호가창 = 1등주(보기만 함), 오른쪽 호가창 = 2등주(실제로 사고파는 종목)',
    variants: ['성공', '상풀림', '횡보', '디커플링'],
    watch: [['1등주 상한가 안착', '1등주가 +30%에 잠기는 순간이 유일한 진입 신호'], ['1등주 상한가 매수잔량', '줄어들면 상풀림 조짐'], ['2등주 프로그램 순매수', '매도로 바뀌면 남은 물량 정리'], ['진입 뒤 시간', '5분 안에 반응이 없으면 탈출']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = pickVariant(r, this.variants, v);
      const [n1, n2] = names(r);
      const T = 26; // 1등주 상한가 안착
      const lead = { name: n1, role: '1번 창 · 1등주 잠금', prev: r.int(80, 300) * 100, startPct: 25, liqEok: 4, valueStart: 900, progStart: 40, display: 'book', segs: [
        { from: 0, to: 20, pct: 27.6, tempo: 6, buy: 0.7, size: 0.3, prog: 1 },
        { from: 20, to: T, pct: 29.9, tempo: 12, buy: 0.9, size: 0.5, prog: 2, capBelow: true, status: '매도벽 소화 중', why: '상한가 바로 아래 매도 물량을 빠르게 먹고 있습니다. 곧 잠길 수 있습니다.' },
      ] };
      const tgt = { name: n2, role: '2번 창 · 2등주 주문', prev: r.int(1300, 1700), startPct: 14, liqEok: 2.6, valueStart: 520, progStart: 12, progQty: 1200, segs: [
        { from: 0, to: T, pct: 14.6, tempo: 4, buy: 0.6, size: 0.03, prog: 0.3, askMul: 2.6, bidMul: 1 },
      ] };
      const guides = [
        { t: 1, target: 'lead', sit: '같은 테마의 1등주가 +25%를 넘어 상한가(+30%)를 향해 갑니다.', look: '왼쪽 1등주 호가창의 등락률과 위쪽 매도 잔량', why: '아직 상한가에 잠기지 않았습니다. 여기서 2등주를 미리 사면 1등주가 꺾일 때 같이 물립니다(예측 매수 금지).', act: '지켜보기만 합니다.' },
        { t: 8, target: 'book', sit: '그 사이 2등주에 넣을 금액을 미리 정합니다.', look: '오른쪽 2등주 호가창의 매수 1~5호가 잔량과 총잔량', why: '한 번에 넣을 수 있는 최대 금액은 매수 1~5호가 합계의 30~50%입니다. 총매도:총매수가 2~3 : 1이면 위로 가기 좋은 모양입니다.', act: '안전 한도 금액을 확인하십시오.' },
        { t: 21, target: 'lead', sit: '1등주가 상한가 바로 아래 매도벽을 빠르게 먹고 있습니다.', look: '1등주 호가창 위쪽 매도 잔량이 줄어드는 속도', why: '매도 잔량이 다 먹히면 상한가에 잠깁니다. 그 순간 못 산 돈이 0.5~2초 안에 2등주로 옮겨 갑니다.', act: '마우스를 2등주 호가창 매수 칸(현재가 2호가 위)에 올려 두십시오.' },
        { t: T + 0.25, target: 'lead', wait: 'buy', sit: '1등주 상한가 안착! 매도 잔량이 사라지고 상한가에 매수 잔량이 쌓였습니다.', look: '1등주 호가창 맨 위 "상한가 잠김 · 잔량 ○○억"', why: '이것이 짝꿍매매의 유일한 진입 신호입니다. 2등주로 돈이 몰리기 전에 들어갑니다.', act: '2등주 [매수]를 누르십시오. (+2~3호가 지정가로 들어갑니다)' },
      ];
      const checks = { entry: { from: T, to: T + 6, lateTo: T + 14 } };
      let dur = 110;
      if (variant === '성공') {
        lead.segs.push({ from: T, to: 200, locked: true, lockEok: 60, lockEokTo: 140, tempo: 1, prog: 1 });
        tgt.segs.push(
          { from: T, to: T + 5, pct: 15.6, tempo: 12, buy: 0.88, size: 0.06, prog: 2, askMul: 1.8 },
          { from: T + 5, to: 88, pct: 17.4, tempo: 6, buy: 0.68, size: 0.05, prog: 1.2, askMul: 2 },
          { from: 88, to: 92, pct: 17.2, tempo: 5, buy: 0.35, size: 0.06, prog: -3 },
          { from: 92, to: 200, pct: 15.2, tempo: 7, buy: 0.2, size: 0.07, prog: -4, bidMul: 0.6 });
        checks.exit = { at: 89, within: 5, early: true, label: '프로그램 매도 출회' };
        checks.partial = { gain: 1.5 };
        guides.push(halfGuide(1.5, ' 1등주 상한가 잔량도 계속 늘고 있습니다.'),
          { t: 89, target: 'prog', wait: 'sellAll', sit: '2등주 가격은 아직 버티는데 프로그램 순매수가 꺾여 매도로 돌아섰습니다.', look: '프로그램 [0778] 맨 위 줄 "증감"이 −(파랑)으로 바뀜', why: '알고리즘(프로그램)은 사람보다 먼저 던집니다. 가격이 빠지는 것을 보고 팔면 이미 늦습니다.', act: '남은 물량을 [전량 매도]로 시장가 정리하십시오.' });
      } else if (variant === '상풀림') {
        lead.segs.push(
          { from: T, to: 36, locked: true, lockEok: 45, lockEokTo: 30, tempo: 1, prog: 0.5 },
          { from: 36, to: 44, locked: true, lockEok: 30, lockEokTo: 4, tempo: 3, prog: -2 },
          { from: 44, to: 200, pct: 25.5, tempo: 10, buy: 0.15, size: 0.4, prog: -5, status: '상풀림', why: '상한가 매수 잔량이 다 소진되어 가격이 풀렸습니다. 가짜 상한가였습니다.' });
        tgt.segs.push(
          { from: T, to: T + 6, pct: 15.4, tempo: 11, buy: 0.85, size: 0.06, prog: 1.5, askMul: 1.8 },
          { from: T + 6, to: 44, pct: 15.6, tempo: 4, buy: 0.5, size: 0.04, prog: 0 },
          { from: 44, to: 200, pct: 11.8, tempo: 9, buy: 0.15, size: 0.07, prog: -3, bidMul: 0.5 });
        checks.exit = { at: 44, within: 4, early: true, label: '1등주 상풀림' };
        guides.push(
          { t: 38, target: 'lead', sit: '1등주 상한가 매수 잔량이 몇 초 사이에 빠르게 줄고 있습니다.', look: '1등주 호가창 맨 위 "잔량 ○○억" 숫자', why: '누군가 상한가에 큰 물량을 던지고 있다는 뜻입니다. 다 먹히면 상한가가 풀립니다(상풀림).', act: '매도 수량 100%를 골라 두고 마우스를 호가창 매도 칸(현재가)에 올려 두십시오. 미리 팔아도 됩니다.' },
          { t: 44, target: 'lead', wait: 'sellAll', sit: '상풀림! 1등주가 상한가에서 내려왔습니다.', look: '1등주 호가창에 매도 잔량이 다시 생기고 등락률이 내려감', why: '2등주가 오른 이유(1등주 상한가)가 사라졌습니다. 수익이든 손실이든 이유가 없어졌으니 바로 나옵니다.', act: '[전량 매도]를 누르십시오.' });
      } else if (variant === '디커플링') {
        lead.segs.push({ from: T, to: 200, locked: true, lockEok: 60, lockEokTo: 150, tempo: 1, prog: 1 });
        tgt.segs.push(
          { from: T, to: T + 5, pct: 15.6, tempo: 12, buy: 0.88, size: 0.06, prog: 2, askMul: 1.8 },
          { from: T + 5, to: 56, pct: 16.3, tempo: 5, buy: 0.62, size: 0.05, prog: 0.8, askMul: 2 },
          { from: 56, to: 60, pct: 16.1, tempo: 5, buy: 0.3, size: 0.06, prog: -4, status: '2등주만 프로그램 매도', why: '1등주는 단단히 잠겨 있는데 2등주에서만 프로그램이 던집니다. 짝꿍이 따로 놀기 시작했습니다(디커플링).' },
          { from: 60, to: 200, pct: 13.4, tempo: 7, buy: 0.2, size: 0.07, prog: -4, bidMul: 0.6 });
        checks.exit = { at: 57, within: 5, early: true, label: '2등주 프로그램 매도(디커플링)' };
        guides.push(
          { t: 44, target: 'lead', sit: '1등주 상한가 잔량이 계속 늘고, 2등주도 천천히 따라 오릅니다.', look: '1등주 잔량과 2등주 프로그램을 번갈아', why: '짝꿍매매에서 보는 것은 두 가지뿐입니다. 1등주가 잠겨 있는지, 2등주에 돈(프로그램)이 계속 들어오는지. 둘 중 하나라도 깨지면 나옵니다.', act: '두 곳을 번갈아 보십시오.' },
          { t: 57, target: 'prog', wait: 'sellAll', sit: '1등주는 여전히 상한가에 단단히 잠겨 있는데, 2등주 프로그램만 매도로 돌아섰습니다.', look: '2등주 프로그램 ▼ · 1등주는 여전히 잠김', why: '"1등주가 잠겨 있으니 괜찮겠지"가 함정입니다. 내가 들고 있는 것은 2등주입니다. 2등주에서 큰손이 빠지면 1등주와 상관없이 밀립니다.', act: '[전량 매도]를 누르십시오.' });
      } else { // 횡보: 5분 룰 (시계 3배속: 100초 = 5분)
        lead.segs.push({ from: T, to: 300, locked: true, lockEok: 50, lockEokTo: 70, tempo: 1, prog: 0.5 });
        tgt.segs.push(
          { from: T, to: T + 20, pct: 14.8, tempo: 3, buy: 0.55, size: 0.02, prog: 0.2, noise: 1 },
          { from: T + 20, to: 126, pct: 14.8, tempo: 2, buy: 0.5, size: 0.02, prog: 0, noise: 1, status: '횡보', why: '1등주는 상한가인데 2등주가 따라오지 않습니다(디커플링). 돈이 다른 곳으로 갔습니다.' },
          { from: 126, to: 300, pct: 13.4, tempo: 3, buy: 0.3, size: 0.03, prog: -1 });
        checks.exit = { at: T + 100, within: 3, early: true, label: '5분 보유 한도' };
        dur = 150;
        guides.push(
          { t: T + 45, target: 'pos', sit: '1등주는 상한가인데 2등주는 오르지도 내리지도 않습니다.', look: '아래 보유 줄의 "진입 뒤 ○초"와 2등주 체결 속도', why: '짝꿍은 보통 1~2분 안에 키맞추기가 나옵니다. 안 나오면 돈이 다른 데로 갔다는 뜻입니다.', act: '5분이 되기 전에 정리할 준비를 하십시오.' },
          { t: T + 92, target: 'clock', wait: 'sellAll', sit: '진입 뒤 5분이 다 되어 갑니다. 여전히 횡보입니다.', look: '위쪽 시계와 보유 줄의 경과 시간', why: '5분 룰: 오르지 않으면 틀린 것입니다. 손실이 작을 때 끊어야 다음 기회에 들어갈 돈과 마음이 남습니다.', act: '[전량 매도]를 누르십시오.' });
      }
      return { variantName: variant, guides: guides, checks: checks,
        spec: { duration: dur, clockStart: '09:21:30', clockScale: 3, trade: 'tgt', betWon: 3e7, stocks: { lead: lead, tgt: tgt } } };
    },
  });

  // ---------------- 2. 돌파매매 ----------------
  S.push({
    id: 'breakout', title: '돌파매매', chapter: '10장', lesson: 'L8',
    summary: '10,000원 벽 아래에서 1차(쓸 돈의 4분의 1)로 탐색하고, 벽이 70% 넘게 먹히는 순간 2차(4분의 3)를 더합니다. 재이탈·1분 무반응이면 바로 손절합니다.',
    scene: '오전 9시 14분, 신선한 수주 속보가 나온 종목이 52주 신고가 근처 9,9○○원에서 10,000원 매도벽에 막혀 있습니다.',
    layout: '호가창 한 개 = 사고파는 종목. 노란 줄 "벽" = 큰 매도벽',
    variants: ['성공', '재이탈', '무반응', '허수벽'],
    buyOptions: MT.PYRAMID,
    watch: [['벽 바로 아래', '재료·프로그램 매수가 확인되면 1차(4분의 1)만'], ['10,000원 매도벽 잔량', '2~3초 안에 체결로 70% 넘게 줄면 2차(4분의 3)'], ['붉은 체결 속도', '0.1~0.3초 간격으로 터지면 진짜'], ['차트의 벽 선', '다시 아래로 내려오면 손절'], ['2차 매수 뒤 1분', '슈팅이 없으면 손절']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = pickVariant(r, this.variants, v);
      const [, n2] = names(r);
      const prev = r.int(8700, 8880);
      const wallPct = (10000 / prev - 1) * 100;
      const pre = (9970 / prev - 1) * 100;
      const st = { name: n2, role: '주문 종목', prev: prev, startPct: (9930 / prev - 1) * 100, liqEok: 2.4, valueStart: 780, progStart: 35, progQty: 800, segs: [
        { from: 0, to: 14, pct: pre, tempo: 4, buy: 0.6, size: 0.04, prog: 1.2, wall: { price: 10000, shares: 95000, eatFrom: 99, eatTo: 99 }, noise: 1 },
      ] };
      const fake = variant === '허수벽';
      st.segs.push(fake
        ? { from: 14, to: 18, pct: pre, tempo: 1, buy: 0.4, size: 0.03, prog: 0, wall: { price: 10000, shares: 95000, eatFrom: 99, eatTo: 99, cancelAt: 15.5 }, noise: 0, status: '매도벽 사라짐(체결 없음)', why: '10,000원 벽이 붉은 체결 없이 한 번에 사라졌습니다. 먹힌 것이 아니라 주문을 취소한 것입니다.' }
        : { from: 14, to: 18, pct: pre, tempo: 14, buy: 0.92, size: 0.12, prog: 3, wall: { price: 10000, shares: 95000, eatFrom: 14, eatTo: 17.5, eatFrac: 0.8 }, noise: 0, status: '매도벽 소화 중', why: '10,000원 벽이 실제 붉은 체결로 먹히고 있습니다. 진짜 돌파의 모습입니다.' });
      const T = 17;
      const checks = fake ? { pyramid: { probeGone: 15.5 } } : { pyramid: {}, entry: { from: T - 0.25, to: T + 4, lateTo: T + 10 } }; // 벽 70% 소진 = 약 17초
      const guides = [
        { t: 1, target: 'book', sit: '현재가 바로 위 10,000원에 9.5만 주짜리 큰 매도벽이 있습니다.', look: '호가창 10,000원 줄의 큰 매도 잔량(벽)', why: '10,000원처럼 끝자리가 0인 마디 값(라운드 피겨)에는 익절·지정가 매도가 몰려 벽이 쌓입니다. 이 벽이 실제 체결로 먹히면 그 위는 매물이 얇아 탄력이 붙습니다. (10,000원은 위아래 모두 10원이라 호가 단위는 그대로입니다. 단위가 바뀌는 경계는 2,000·5,000·2만·5만 원)', act: '벽 잔량 숫자를 계속 보십시오.' },
        { t: 7, target: 'prog', sit: '프로그램 순매수가 꾸준히 들어옵니다.', look: '프로그램 칸 숫자와 체결창에 같은 수량(800주)이 일정 간격으로 찍히는지', why: '외인·기관 알고리즘이 일정하게 긁어 올리는 "기계적 긁기"로 봅니다. 실제 체결창에는 "프로그램" 표시가 없어서, 같은 수량·일정 간격 체결과 프로그램 칸(실제 [0778]) 숫자가 함께 오르는지로 추정합니다. 돌파를 받쳐 주는 힘입니다.', act: '지켜봅니다. 아직 벽이 그대로입니다.' },
        MT.probeGuide(10.5, '10,000'),
        fake ? null : { t: 17.25, target: 'book', wait: 'buy', opt: 'add', sit: '9.5만 주 벽이 2~3초 만에 70% 넘게 사라졌습니다!', look: '10,000원 매도 잔량이 몇만 주로 급감 + 체결창의 굵은 붉은 체결', why: '벽이 취소된 게 아니라 실제 체결로 먹혔습니다. 남은 4분의 3을 넣는 자리입니다(2차 불타기). 물타기와 반대로, 맞았을 때 더하는 매수입니다.', act: '[2차 매수]를 누르십시오. 1차를 건너뛰었다면 여기서 2차만 사도 맞습니다.' },
      ];
      if (fake) {
        st.segs.push(
          { from: 18, to: 24, pct: wallPct + 0.1, tempo: 2, buy: 0.45, size: 0.03, prog: 0, noise: 1, status: '돌파 시늉', why: '벽이 사라져 10,000원을 잠깐 찍지만 따라 사는 체결이 없습니다.' },
          { from: 24, to: 200, pct: (9840 / prev - 1) * 100, tempo: 7, buy: 0.2, size: 0.07, prog: -2, status: '다시 밀림', why: '허수벽에 속아 따라 산 사람들의 물량이 쏟아집니다.' });
        checks.noEntry = true;
        checks.noEntryOk = '벽이 붉은 체결 없이 취소로 사라진 허수벽이라 사지 않았습니다. 가짜 돌파를 피했습니다. (1차만 넣었다가 바로 빼는 것도 맞는 답입니다)';
        checks.noEntryBad = '2차까지 샀습니다. 벽이 "줄었다"가 아니라 "체결로 먹혔다"일 때만 들어갑니다. 체결창이 조용한데 벽만 사라지면 취소(허수)입니다.';
        guides.push(
          { t: 15.75, target: 'book', ifFlat: true, sit: '9.5만 주 벽이 한순간에 거의 다 사라졌습니다. 그런데 체결창이 조용합니다.', look: '매도 잔량은 급감했는데 체결창에 붉은 체결이 거의 없음', why: '벽이 사라지는 길은 둘입니다. 사는 사람이 체결로 먹거나(진짜), 판 사람이 주문을 취소하거나(허수). 체결 없이 사라졌다면 개미를 유인해 위에서 떠넘기려는 허수벽입니다.', act: '사지 않고 지켜봅니다.' },
          { t: 15.75, target: 'book', wait: 'sellAll', sit: '9.5만 주 벽이 한순간에 거의 다 사라졌습니다. 그런데 체결창이 조용합니다.', look: '매도 잔량은 급감했는데 체결창에 붉은 체결이 거의 없음', why: '체결 없이 사라졌다면 판 사람이 주문을 취소한 허수벽입니다. 2차는 넣지 않습니다. 탐색한 까닭이 사라졌으니 1차도 바로 뺍니다. 4분의 1만 넣었기에 손실도 작습니다.', act: '2차는 사지 않고 [전량 매도]로 1차를 뺍니다.' },
          { t: 27, target: 'chart', sit: '10,000원을 잠깐 찍고 다시 아래로 밀립니다.', look: '차트의 기준선(주황 점선)과 호가창 현재가', why: '따라 산 사람들은 지금 손실입니다. 2차를 넣지 않은 것이 정답이었습니다.', act: '끝까지 관망합니다.' });
      } else if (variant === '성공') {
        st.segs.push(
          { from: 18, to: 24, pct: wallPct + 1.2, tempo: 12, buy: 0.85, size: 0.1, prog: 3 },
          { from: 24, to: 60, pct: wallPct + 3.6, tempo: 7, buy: 0.7, size: 0.06, prog: 1.5 },
          { from: 60, to: 64, pct: wallPct + 3.3, tempo: 6, buy: 0.3, size: 0.07, prog: -3 },
          { from: 64, to: 200, pct: wallPct + 1.2, tempo: 8, buy: 0.2, size: 0.08, prog: -4 });
        checks.exit = { at: 61, within: 5, early: true, label: '프로그램 매도 출회' };
        checks.partial = { gain: 1.5 };
        guides.push(halfGuide(1.5),
          { t: 61, target: 'prog', wait: 'sellAll', sit: '오르던 종목에서 프로그램이 매도로 돌아섰습니다.', look: '프로그램 [0778] 맨 위 줄 "증감"이 −로 바뀜', why: '돌파를 밀던 힘이 빠지고 있습니다. 가격이 꺾이기 전에 남은 물량을 정리합니다.', act: '[전량 매도]를 누르십시오.' });
      } else if (variant === '재이탈') {
        st.segs.push(
          { from: 18, to: 24, pct: wallPct + 0.6, tempo: 9, buy: 0.75, size: 0.07, prog: 1 },
          { from: 24, to: 28, pct: (9950 / prev - 1) * 100, tempo: 10, buy: 0.2, size: 0.1, prog: -2, status: '돌파선 재이탈', why: '10,000원을 지키지 못하고 다시 아래로 내려왔습니다. 개미털기이거나 가짜 돌파입니다.' },
          { from: 28, to: 45, pct: (9800 / prev - 1) * 100, tempo: 8, buy: 0.25, size: 0.08, prog: -1 },
          { from: 45, to: 200, pct: (9900 / prev - 1) * 100, tempo: 4, buy: 0.5, size: 0.05, prog: 0 });
        checks.exit = { at: 26, within: 3, early: true, label: '10,000원 재이탈' };
        guides.push({ when: (sim) => sim.t > 24 && sim.target().price < 10000, target: 'chart', wait: 'sellAll', sit: '10,000원 위로 올라갔던 가격이 다시 벽 아래로 내려왔습니다.', look: '차트의 기준선(주황 점선)과 호가창 현재가', why: '돌파선 재이탈 = 외부 기준이 깨졌습니다. 기다리면 -3~-10% 개미털기를 맞을 수 있습니다. 진짜 재돌파가 나오면 그때 새로 들어갑니다.', act: '0.1초도 망설이지 말고 [전량 매도].' });
      } else {
        st.segs.push(
          { from: 18, to: 80, pct: wallPct + 0.1, tempo: 2, buy: 0.5, size: 0.03, prog: 0, noise: 1, status: '돌파 뒤 무반응', why: '벽은 넘었지만 따라 사는 돈이 없습니다.' },
          { from: 80, to: 200, pct: wallPct - 1.5, tempo: 5, buy: 0.25, size: 0.05, prog: -1 });
        checks.exit = { at: 77, within: 3, early: true, label: '1분 무반응' };
        guides.push(
          { t: 45, target: 'trades', sit: '돌파는 했는데 슈팅이 나오지 않고 체결이 느려졌습니다.', look: '체결창의 체결 간격과 체결강도', why: '진짜 돌파라면 1분 안에 위로 튀어야 합니다. 반응이 없으면 돈이 들어오지 않는 것입니다.', act: '1분이 되면 정리할 준비를 하십시오.' },
          { t: 77.25, target: 'clock', wait: 'sellAll', sit: '2차 매수 뒤 1분이 지났습니다. 여전히 제자리입니다.', look: '시계와 보유 줄 경과 시간', why: '1분 무반응 칼손절 규칙입니다. 작게 잃고 다음 기회를 기다립니다.', act: '[전량 매도]를 누르십시오.' });
      }
      return { variantName: variant, guides: guides.filter(Boolean), checks: checks,
        spec: { duration: 90, clockStart: '09:14:10', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } } };
    },
  });

  // ---------------- 3. 3-Strike 탈출 ----------------
  S.push({
    id: 'strike', title: '3-Strike 탈출', chapter: '3장', lesson: 'L3',
    summary: '이미 들고 있는 종목에서 외부 기준 훼손·프로그램 매도·체결 템포 사망 중 하나라도 보이면 즉시 팝니다.',
    scene: '오전 9시 33분, 이미 이 종목을 사서 들고 있습니다. 시가(회색 점선) 위에서 조금씩 오르는 중입니다.',
    layout: '호가창 한 개 = 들고 있는 종목. 차트의 회색 점선 = 당일 시가',
    variants: ['프로그램매도', '템포사망', '시가이탈', '정상'],
    watch: [['① 시가선', '가격이 회색 점선 아래로 가면 매도'], ['② 프로그램 순매수', '꺾여 매도로 바뀌면 매도'], ['③ 붉은 체결 + 매수 받침', '체결이 2~3초 끊기고 큰 받침이 사라지면 매도'], ['신호가 없으면', '근거 없이 팔지 않고 들고 감']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = pickVariant(r, this.variants, v);
      const [, n2] = names(r);
      const prev = r.int(4000, 6000);
      const X = r.int(22, 40);
      const st = { name: n2, role: '보유 종목', prev: prev, startPct: 6.5, liqEok: 2.2, valueStart: 640, progStart: 48, progQty: 600, segs: [
        { from: 0, to: X, pct: 9, tempo: 5, buy: 0.68, size: 0.04, prog: 1.5, status: '시가 위 상승', why: '시가 위에서 붉은 체결과 프로그램 매수가 함께 들어옵니다. 세 신호 모두 살아 있습니다.', spoof: variant === '템포사망' ? { shares: 60000, cancelAt: X + 1 } : null },
      ] };
      st.openPx = MT.roundTick(prev * 1.065);
      const checks = { hold: variant === '정상' };
      const guides = [
        { t: 1, target: 'pos', sit: '이미 이 종목을 들고 있습니다. 지금은 잘 오르고 있습니다.', look: '세 곳: 차트 시가선 · 프로그램 칸 · 체결창', why: '셋 중 하나라도 깨지면 봉이 완성되길 기다리지 않고 바로 팝니다. ① 외부 기준 훼손(시가 이탈 등) ② 프로그램 매도 선출회 ③ 체결 템포 사망·받침 취소.', act: '세 곳을 번갈아 보십시오.' },
      ];
      if (variant === '프로그램매도') {
        st.segs.push({ from: X, to: X + 4, pct: 9, tempo: 5, buy: 0.4, size: 0.05, prog: -4, status: '프로그램 매도 선출회', why: '가격은 아직 그대로인데 프로그램이 먼저 매도로 돌아섭니다.' },
          { from: X + 4, to: 200, pct: 3, tempo: 9, buy: 0.15, size: 0.08, prog: -5 });
        checks.exit = { at: X + 0.5, within: 3, label: '프로그램 매도 선출회' };
        guides.push({ t: X + 1, target: 'prog', wait: 'sellAll', sit: '가격은 아직 그대로인데 프로그램 순매수가 꺾여 매도로 돌아섰습니다.', look: '프로그램 [0778] 맨 위 줄 "증감" −(파랑)', why: '② 프로그램 매도 선출회. 알고리즘이 먼저 던지고 몇 초 뒤 가격이 무너집니다. "흐름이 위협받는 순간 그냥 던진다."', act: '[전량 매도]를 누르십시오.' });
      } else if (variant === '템포사망') {
        st.segs.push({ from: X, to: X + 3, pct: 9, tempo: 0.3, buy: 0.2, size: 0.02, prog: 0, status: '체결 끊김', why: '붉은 체결이 갑자기 멈췄습니다. 받쳐 주던 매수세가 사라지는 중입니다.' },
          { from: X + 3, to: 200, pct: 3.5, tempo: 8, buy: 0.12, size: 0.08, prog: -2, bidMul: 0.4 });
        checks.exit = { at: X + 1.5, within: 3, label: '체결 템포 사망 + 받침 취소' };
        guides.push(
          { t: 3, target: 'book', sit: '매수 1~2호가에 6만 주 넘는 큰 받침 물량이 있습니다.', look: '호가창 아래쪽(빨강) 매수 1~2호가 잔량 막대', why: '큰 받침이 진짜라면 동시에 위 매도 호가를 붉은 체결로 긁어 올립니다. 받침만 크고 체결이 없으면 허수일 수 있습니다.', act: '받침 크기와 체결창을 함께 보십시오.' },
          { t: X + 1.5, target: 'trades', wait: 'sellAll', sit: '붉은 체결이 2~3초 넘게 끊겼고, 큰 매수 받침이 순식간에 사라졌습니다.', look: '체결창의 체결 시각 멈춤과 호가창 매수 1~2호가', why: '③ 체결 템포 사망 + 받침 취소. 허수 받침을 치우고 던질 준비를 하는 모습입니다.', act: '[전량 매도]를 누르십시오.' });
      } else if (variant === '시가이탈') {
        st.segs.push({ from: X, to: X + 6, pct: 5.9, tempo: 7, buy: 0.25, size: 0.06, prog: -1, status: '밀림', why: '파란 매도 체결이 늘며 시가(회색 점선) 쪽으로 밀립니다.' },
          { from: X + 6, to: 200, pct: 1, tempo: 7, buy: 0.2, size: 0.07, prog: -2 });
        checks.exit = { when: 'belowOpen', after: X, within: 3, label: '당일 시가 이탈' };
        guides.push({ when: (sim) => sim.t > X && sim.target().price < sim.target().openPx, target: 'chart', wait: 'sellAll', sit: '가격이 당일 시가 아래로 내려왔습니다.', look: '차트의 회색 점선(시가)', why: '① 외부 기준 훼손. 오늘 산 사람 대부분이 손실로 바뀌는 자리라 던지는 물량이 늘어납니다.', act: '[전량 매도]를 누르십시오.' });
      } else {
        st.segs.push({ from: X, to: 200, pct: 12.5, tempo: 6, buy: 0.72, size: 0.05, prog: 1.8, status: '상승 지속', why: '프로그램 매수가 더 세지고 붉은 체결이 이어집니다. 깨진 신호가 없습니다.' });
        guides.push({ t: X + 10, target: 'prog', sit: '프로그램 순매수가 계속 늘고 붉은 체결도 이어집니다.', look: '프로그램 칸 ▲ · 체결창 붉은 체결 · 시가선 위', why: '세 신호 중 깨진 것이 없습니다. 이유 없이 파는 것도 실수입니다. 외부 기준이 살아 있으면 들고 갑니다.', act: '팔지 않고 끝까지 들고 갑니다.' });
      }
      return { variantName: variant, guides: guides, checks: checks,
        spec: { duration: 70, clockStart: '09:33:00', clockScale: 1, trade: 'tgt', betWon: 2e7, startPosition: true, stocks: { tgt: st } } };
    },
  });

  // ---------------- 4. 상따 ----------------
  S.push({
    id: 'sangtta', title: '상따 매매', chapter: '11장', lesson: 'L9',
    summary: '+25%부터 지켜보다 +27→29%로 상한가에 직행하는 순간 들어가고, 10초 안에 안착하지 못하거나 상풀림이면 손절합니다.',
    scene: '오전 9시 41분, 세계급 재료가 나온 테마의 1등주(테마에서 가장 먼저 오르는 종목)가 시세 초입 첫 상한가를 향해 오릅니다. 지금 +22%입니다.',
    layout: '호가창 한 개 = 사고파는 종목. "상한" 표시 = 상한가 가격',
    variants: ['안착', '10초실패', '상풀림', '다음날갭상승', '다음날갭하락'],
    watch: [['등락률 +27%', '이 선을 뚫고 직행하는 순간이 타점'], ['상한가 매수잔량', '50억~100억 이상 빠르게 쌓이면 안착'], ['진입 뒤 10초', '상한가에 못 붙고 파란 매도가 나오면 손절'], ['잔량 급감', '상풀림 조짐 → 이유 불문 손절']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = pickVariant(r, this.variants, v);
      const [n1] = names(r);
      const st = { name: n1, role: '주문 종목', prev: r.int(50, 150) * 100, startPct: 22, liqEok: 5, valueStart: 1300, progStart: 60, segs: [
        { from: 0, to: 14, pct: 25.4, tempo: 6, buy: 0.68, size: 0.2, prog: 1 },
        { from: 14, to: 20, pct: 26.6, tempo: 6, buy: 0.62, size: 0.2, prog: 1 },
        { from: 20, to: 25, pct: 29.8, tempo: 15, buy: 0.92, size: 0.4, prog: 3, capBelow: true, status: '상한가 직행', why: '+27%를 뚫고 굵은 붉은 체결이 연달아 터집니다. 상한가로 바로 가는 모습입니다.' },
      ] };
      const checks = { entry: { from: 20.5, to: 25.5, lateTo: 27 } };
      let clock = null, dur = 70;
      const guides = [
        { t: 1, target: 'chart', sit: '+22%. 강한 종목이지만 아직 상한가까지 거리가 있습니다.', look: '호가창 위 등락률', why: '+10~20%대에서 미리 사면 상한가에 못 가고 꺾일 때 크게 물립니다. 상따는 +25%부터 지켜봅니다.', act: '지켜보기만 합니다.' },
        { t: 20.75, target: 'book', wait: 'buy', sit: '+27%를 뚫고 상한가로 직행합니다!', look: '호가창 등락률과 체결창의 굵은 붉은 체결', why: '"+27% → +29% 직행 순간"이 상따 타점입니다. 오전 10시 전·세계급 재료·첫 상한가라 S급 자리입니다.', act: '[매수]를 누르십시오.' },
      ];
      if (variant === '안착') {
        st.segs.push({ from: 25, to: 38, locked: true, lockEok: 60, lockEokTo: 110, tempo: 1, prog: 1 }, { from: 38, to: 200, locked: true, lockEok: 110, lockEokTo: 180, tempo: 1, prog: 1 });
        checks.hold = true;
        guides.push({ t: 40, target: 'book', sit: '상한가에 잠겼고 매수 잔량이 100억 원을 넘어 계속 쌓입니다.', look: '호가창 맨 위 "상한가 잠김 · 잔량 ○○억"', why: '안착 성공입니다. 상따의 수익은 오늘이 아니라 다음 날 시초가 갭상승(+5~10%)에서 나옵니다.', act: '팔지 않고 들고 갑니다. (다음 날 09:00~09:20에 나눠 팝니다)' });
      } else if (variant === '다음날갭상승' || variant === '다음날갭하락') {
        const up = variant === '다음날갭상승';
        clock = [{ from: 0, at: '09:41:05', scale: 1 }, { from: 25, at: '09:41:30', scale: 90 }, { from: 45, at: '09:00:00', scale: 20, day: 1 }];
        dur = 90;
        st.segs.push({ from: 25, to: 45, locked: true, lockEok: 75, lockEokTo: 170, tempo: 1, prog: 1 },
          { from: 45, to: 46, newDay: true, jump: true, pct: up ? 7 : -5, auction: true, noise: 0, status: '다음 날 시초가' });
        guides.push({ t: 32, target: 'book', sit: '상한가에 잠겼고 매수 잔량이 100억 원을 넘어 쌓입니다.', look: '호가창 맨 위 "상한가 잠김 · 잔량 ○○억"', why: '안착 성공입니다. 오늘은 팔지 않고 상한가로 마감합니다. 승부는 내일 아침 시초가입니다.', act: '들고 갑니다. 화면이 다음 날 아침으로 넘어갑니다.' });
        if (up) {
          st.segs.push({ from: 46, to: 58, pct: 9, tempo: 8, buy: 0.66, size: 0.2, prog: 1.5, noise: 0, status: '갭상승 출발', why: '상한가 다음 날 +7% 갭상승으로 시작했습니다.' },
            { from: 58, to: 64, pct: 8.2, tempo: 5, buy: 0.45, size: 0.2, prog: 0, noise: 0 },
            { from: 64, to: 90, pct: 2, tempo: 8, buy: 0.22, size: 0.25, prog: -3, noise: 0, status: '밀림', why: '갭을 메우며 시가 아래로 밀립니다.' });
          checks.exit = { when: 'belowOpen', after: 52, within: 3, label: '다음 날 시가 이탈' };
          checks.partial = { gain: 3 };
          guides.push(
            { t: 45.5, target: 'pos', wait: 'sellHalf', sit: '다음 날 09:00. 시초가가 +7% 갭상승으로 시작했습니다.', look: '아래 보유 줄의 손익과 차트의 새 "시가" 점선', why: '상따의 수익은 이 순간에서 나옵니다. 09:00~09:20 사이 절반을 먼저 익절하고, 나머지는 시가를 지키는 동안만 들고 갑니다.', act: '[절반 매도]를 누르십시오.' },
            { when: (sim) => sim.t > 52 && sim.target().price < sim.target().openPx, target: 'chart', wait: 'sellAll', sit: '가격이 오늘 시가(회색 점선) 아래로 내려왔습니다.', look: '차트의 "시가" 점선', why: '시가 이탈 = 오늘 아침 산 사람들이 손실로 바뀌는 자리입니다. 남은 절반도 정리합니다.', act: '[전량 매도]를 누르십시오.' });
        } else {
          st.segs.push({ from: 46, to: 54, pct: -2.4, tempo: 8, buy: 0.68, size: 0.2, prog: 2.5, noise: 0, status: '프로그램 매수 반등', why: '갭하락 출발 뒤 프로그램 매수가 들어오며 반등합니다.' },
            { from: 54, to: 58, pct: -2.7, tempo: 6, buy: 0.3, size: 0.2, prog: -4, noise: 0, status: '프로그램 매도 전환', why: '반등을 밀던 프로그램이 매도로 돌아섰습니다.' },
            { from: 58, to: 200, pct: -8, tempo: 8, buy: 0.18, size: 0.25, prog: -4, noise: 0 });
          checks.exit = { at: 55, within: 4, early: true, label: '프로그램 매도 전환' };
          guides.push(
            { t: 45.5, target: 'chart', sit: '다음 날 09:00. 밤사이 악재로 -5% 갭하락 출발입니다.', look: '차트의 "다음 날" 구분선 뒤 가격', why: '상따가 늘 갭상승으로 끝나지는 않습니다. 갭하락이면 첫 반등에서 줄이고, 반등이 꺾이면 나머지도 정리합니다. 시작하자마자 겁먹고 바닥에 던지지는 않습니다.', act: '첫 반등을 기다립니다.' },
            { t: 53.5, target: 'prog', wait: 'sellHalf', sit: '프로그램 매수가 들어오며 -2%대까지 반등했습니다.', look: '프로그램 칸 ▲ · 체결창 붉은 체결 · 시가선 위', why: '갭하락 날의 첫 반등은 줄일 기회입니다. 손실을 절반으로 줄여 둡니다.', act: '[절반 매도]를 누르십시오.' },
            { t: 55, target: 'prog', wait: 'sellAll', sit: '반등을 밀던 프로그램이 매도로 돌아섰습니다.', look: '프로그램 [0778] 맨 위 줄 "증감" −(파랑)', why: '반등의 이유가 사라졌습니다. 상따 실패 종목을 장기투자로 바꾸지 않습니다.', act: '[전량 매도]를 누르십시오.' });
        }
      } else if (variant === '10초실패') {
        st.segs.push({ from: 25, to: 38, pct: 28.3, tempo: 8, buy: 0.35, size: 0.25, prog: -1, capBelow: true, status: '상한가 문턱에서 주춤', why: '상한가에 붙지 못하고 파란 매도가 나옵니다. 위에서 던지는 물량이 더 큽니다.' },
          { from: 38, to: 200, pct: 24, tempo: 9, buy: 0.2, size: 0.3, prog: -3 });
        checks.exit = { at: 26, within: 10, early: true, label: '10초 안에 상한가 실패' };
        guides.push({ t: 30, target: 'trades', wait: 'sellAll', sit: '산 지 몇 초가 지났는데 +28~29%에서 멈추고 파란 매도가 섞입니다.', look: '체결창 색(▼ 파랑)과 호가창 등락률', why: '10초 안에 상한가에 붙지 못하면 실패입니다. 기다릴수록 -5% 이상 밀릴 수 있습니다(-1% 안에서 끊기).', act: '[전량 매도]를 누르십시오.' });
      } else {
        st.segs.push({ from: 25, to: 40, locked: true, lockEok: 55, lockEokTo: 40, tempo: 1, prog: 0.5 },
          { from: 40, to: 48, locked: true, lockEok: 40, lockEokTo: 3, tempo: 4, prog: -3 },
          { from: 48, to: 200, pct: 22, tempo: 12, buy: 0.12, size: 0.4, prog: -6, status: '상풀림', why: '상한가 매수 잔량이 다 먹혀 가격이 풀렸습니다.' });
        checks.exit = { at: 48, within: 4, early: true, label: '상풀림' };
        guides.push({ t: 42, target: 'book', sit: '상한가 매수 잔량이 빠르게 줄어듭니다.', look: '호가창 맨 위 "잔량 ○○억"', why: '상한가에 큰 매도 물량이 쏟아지는 중입니다. 다 먹히면 상풀림입니다.', act: '매도 수량 100%를 골라 두고 마우스를 호가창 매도 칸(현재가)에 올려 두십시오.' },
          { t: 48, target: 'book', wait: 'sellAll', sit: '상풀림! 상한가가 풀려 매도 잔량이 다시 생겼습니다.', look: '호가창 위쪽 매도 잔량과 등락률', why: '손실이 -1%든 -5%든 이유 불문 전량 손절입니다. 미수 상따로 -20%를 맞은 경험에서 나온 철칙입니다.', act: '[전량 매도]를 누르십시오.' });
      }
      return { variantName: variant, guides: guides, checks: checks,
        spec: { duration: dur, clock: clock || undefined, clockStart: '09:41:05', clockScale: 1, trade: 'tgt', betWon: 3e7, stocks: { tgt: st } } };
    },
  });

  // ---------------- 5. 낙주 ----------------
  S.push({
    id: 'nakju', title: '낙주 매매', chapter: '12장', lesson: 'L10',
    summary: '5분 안에 -20% 수직 투매가 나오고, 삼성전자·선물이 멈추고 프로그램 매수가 들어올 때만 비중을 15~20%로 줄여 들어갑니다.',
    scene: '오전 9시, 밤사이 미국 급락으로 지수가 흔들립니다. 어제까지 초주도주였던 LG전자가 수직으로 떨어집니다.',
    layout: '위 카드 = 형님주(코스피200 선물·삼성전자, 보기만 함), 호가창 = LG전자(사고파는 종목)',
    variants: ['반등', '계속하락', '반등후재하락'],
    buyOptions: [{ key: 'full', label: '매수 (평소 비중)', won: 1e8 }, { key: 'small', label: '매수 (비중 20%)', won: 2e7 }],
    watch: [['형님주 카드', '삼성전자·선물이 투매를 멈췄는지'], ['프로그램 순매수', '대량 매수로 바뀌었는지'], ['하락 VI', '풀린 뒤 붉은 체결로 고개를 드는지'], ['비중', '평소의 15~20%만']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = pickVariant(r, this.variants, v);
      const fut = { name: '코스피200 선물', role: '형님주 · 보기', prev: 400, startPct: -1.9, liqEok: 50, display: 'summary', segs: [
        { from: 0, to: 58, pct: -3.4, tempo: 3, buy: 0.3, size: 1, noise: 0, status: '하락 중' }] };
      const sam = { name: '삼성전자', role: '형님주 · 보기', prev: 70000, startPct: -2.4, liqEok: 80, display: 'summary', valueStart: 9000, progStart: -800, segs: [
        { from: 0, to: 58, pct: -4.6, tempo: 6, buy: 0.3, size: 2, prog: -12, noise: 0, status: '투매 중 · 프로그램 매도' }] };
      const st = { name: 'LG전자', role: '주문 종목', prev: r.int(95, 115) * 1000, startPct: 2, liqEok: 12, valueStart: 4200, progStart: 120, progQty: 300, segs: [
        { from: 0, to: 20, pct: -8.2, tempo: 10, buy: 0.18, size: 0.5, prog: -6, bidMul: 0.3, status: '수직 투매', why: '개별 악재 없이 지수와 함께 빠집니다. 매수 호가가 텅 비어 미끄러지듯 내려갑니다.' },
        { from: 20, to: 26, vi: true }, // 시가 -10% → 1차 하락 VI (v25.4: 전에는 VI 없이 그냥 지나갔음)
        { from: 26, to: 48, pct: -17.4, tempo: 10, buy: 0.18, size: 0.5, prog: -6, bidMul: 0.3, status: 'VI 풀리고 또 투매', why: '1차 하락 VI가 풀렸는데도 받는 사람이 없어 다시 미끄러집니다.' },
        { from: 48, to: 56, vi: true },
      ] };
      const checks = {};
      const guides = [
        { t: 2, target: 'chart', sit: '개장하자마자 초주도주가 수직으로 떨어지기 시작합니다.', look: '차트와 호가창의 얇은 매수 잔량', why: '떨어지는 칼날은 잡지 않습니다. 추락 중 예측 매수는 금지입니다. 바닥 신호를 기다립니다.', act: '지켜보기만 합니다.' },
        { t: 21, target: 'lead', sit: '시가 대비 −10%에서 첫 번째 하락 VI가 걸렸습니다. 삼성전자와 코스피200 선물도 같이 빠집니다.', look: '위쪽 형님주 카드 두 개', why: '개별 악재가 아니라 지수 발작입니다. 이런 날은 형님주(삼성전자·선물)가 멈출 때 가장 억울하게 밀린 종목이 가장 세게 튑니다.', act: '형님주가 멈추는지 지켜보십시오.' },
        { t: 48.5, target: 'book', sit: 'VI가 풀린 뒤에도 또 밀려 두 번째 하락 VI가 걸렸습니다. 다시 2분 동안 단일가로 체결이 멈춥니다.', look: '호가창 가운데 노란 "VI 발동" 줄', why: 'VI 중에는 방향을 알 수 없습니다. 풀린 뒤 붉은 체결로 고개를 들 때 한 박자 늦게 사는 것이 원칙입니다.', act: '기다립니다.' },
      ];
      if (variant === '반등후재하락') {
        fut.segs.push({ from: 58, to: 74, pct: -2.6, tempo: 4, buy: 0.6, size: 1, noise: 0, status: '하락 멈춤 · 반등' },
          { from: 74, to: 200, pct: -4.2, tempo: 4, buy: 0.25, size: 1, noise: 0, status: '다시 하락', why: '지수 선물이 반등을 지키지 못하고 다시 밀립니다.' });
        sam.segs.push({ from: 58, to: 74, pct: -3.2, tempo: 8, buy: 0.65, size: 2, prog: 25, noise: 0, status: '투매 멈춤 · 프로그램 매수' },
          { from: 74, to: 200, pct: -5.4, tempo: 7, buy: 0.25, size: 2, prog: -18, noise: 0, status: '다시 투매 · 프로그램 매도', why: '형님주에 프로그램 매도가 다시 쏟아집니다.' });
        st.segs.push({ from: 56, to: 60, pct: -18.3, tempo: 6, buy: 0.4, size: 0.4, prog: 0, status: 'VI 해제' },
          { from: 60, to: 66, pct: -15.8, tempo: 14, buy: 0.85, size: 0.9, prog: 12, status: '대량 붉은 체결' },
          { from: 66, to: 74, pct: -12.2, tempo: 8, buy: 0.7, size: 0.6, prog: 6 },
          { from: 74, to: 78, pct: -12.8, tempo: 7, buy: 0.3, size: 0.6, prog: -8, status: '프로그램 재매도', why: '반등을 밀던 프로그램이 다시 매도로 돌아섰습니다.' },
          { from: 78, to: 200, pct: -19, tempo: 9, buy: 0.18, size: 0.6, prog: -6 });
        checks.entry = { from: 59, to: 68, lateTo: 76, needTag: 'small' };
        checks.exit = { at: 75, within: 5, early: true, label: '프로그램 재매도' };
        guides.push({ t: 60.5, target: 'lead', wait: 'buy', sit: '삼성전자·선물이 투매를 멈췄고 대량 프로그램 매수가 들어왔습니다. LG전자도 VI가 풀리고 붉은 체결이 터집니다.', look: '형님주 카드 "투매 멈춤 · 프로그램 매수" + LG전자 체결창', why: '낙주 기준을 채웠습니다. 비중은 평소의 15~20%만.', act: '[매수 (비중 20%)]를 누르십시오.' },
          halfGuide(2, ' 급반등이 나왔습니다.', NAKJU_REST),
          { t: 75, target: 'prog', wait: 'sellAll', sit: '반등하던 LG전자에 프로그램 매도가 다시 쏟아지고, 삼성전자도 다시 밀립니다.', look: '형님주 카드와 LG전자 프로그램 칸 ▼', why: '들어간 이유(형님주 바닥 + 프로그램 매수)가 사라졌습니다. 낙주 반등은 짧게 먹고 나오는 싸움입니다. 이유가 사라지면 수익이든 손실이든 바로 정리합니다.', act: '[전량 매도]를 누르십시오.' });
      } else if (variant === '반등') {
        fut.segs.push({ from: 58, to: 200, pct: -2.6, tempo: 4, buy: 0.6, size: 1, noise: 0, status: '하락 멈춤 · 반등', why: '지수 선물이 바닥을 찍고 돌아섭니다.' });
        sam.segs.push({ from: 58, to: 200, pct: -3.2, tempo: 8, buy: 0.65, size: 2, prog: 25, noise: 0, status: '투매 멈춤 · 프로그램 매수', why: '형님주에 대량 프로그램 매수가 들어왔습니다. 바닥 신호입니다.' });
        st.segs.push({ from: 56, to: 60, pct: -18.3, tempo: 6, buy: 0.4, size: 0.4, prog: 0, status: 'VI 해제' },
          { from: 60, to: 66, pct: -15.8, tempo: 14, buy: 0.85, size: 0.9, prog: 12, status: '대량 붉은 체결', why: 'VI가 풀린 뒤 굵은 매수 체결이 터지며 고개를 듭니다.' },
          { from: 66, to: 200, pct: -11.5, tempo: 8, buy: 0.7, size: 0.6, prog: 6 });
        checks.entry = { from: 59, to: 68, lateTo: 76, needTag: 'small' };
        checks.partial = { gain: 1.5 };
        checks.endOk = true;
        guides.push({ t: 60.5, target: 'lead', wait: 'buy', sit: '삼성전자·선물이 투매를 멈췄고 대량 프로그램 매수가 들어왔습니다. LG전자도 VI가 풀리고 붉은 체결이 터집니다.', look: '형님주 카드 "투매 멈춤 · 프로그램 매수" + LG전자 체결창', why: '낙주 5대 기준을 모두 채웠습니다: 5분 -20% 수직 투매 · 개별 악재 없음 · 형님주 바닥 · 프로그램 매수 · VI 해제 뒤 반등. 급락장은 미끄러짐이 커서 비중은 평소의 15~20%만.', act: '[매수 (비중 20%)]를 누르십시오.' },
          halfGuide(2, ' 급반등이 나왔습니다.', NAKJU_REST));
      } else {
        fut.segs.push({ from: 58, to: 200, pct: -5.2, tempo: 3, buy: 0.25, size: 1, noise: 0, status: '계속 하락' });
        sam.segs.push({ from: 58, to: 200, pct: -6.5, tempo: 6, buy: 0.25, size: 2, prog: -15, noise: 0, status: '투매 지속 · 프로그램 매도' });
        st.segs.push({ from: 56, to: 200, pct: -24, tempo: 6, buy: 0.25, size: 0.3, prog: -4, status: '쫄쫄 흘러내림', why: 'VI가 풀렸는데도 반등 없이 계속 밀립니다. 바닥이 아닙니다.' });
        checks.noEntry = true;
        guides.push({ t: 66, target: 'lead', sit: 'VI는 풀렸지만 삼성전자·선물이 계속 빠지고 프로그램도 매도입니다.', look: '형님주 카드 "투매 지속"과 LG전자 프로그램 칸 ▼', why: '바닥 신호가 하나도 없습니다. 낙주는 "3번 중 1번만 제대로 먹어도 되는 싸움"이라, 신호가 없으면 사지 않는 것이 정답입니다.', act: '아무것도 누르지 않고 끝까지 관망합니다.' });
      }
      return { variantName: variant, guides: guides, checks: checks,
        spec: { duration: 110, clock: [{ from: 0, at: '09:00:30', scale: 3 }, { from: 20, at: '09:01:30', scale: 20 }, { from: 26, at: '09:03:30', scale: 3 }, { from: 48, at: '09:04:36', scale: 15 }, { from: 56, at: '09:06:36', scale: 5 }], trade: 'tgt', betWon: 2e7, stocks: { fut: fut, sam: sam, tgt: st } } };
    },
  });

  // ---------------- 6. 허수·진성 판별 ----------------
  S.push({
    id: 'judge', title: '허수·진성 판별', chapter: '3장', lesson: 'L3', judge: true,
    summary: '큰 매수 받침이 진짜인지(진성) 가짜인지(허수) 호가창과 체결창을 보고 고릅니다. 짧고 여러 번 반복하기 좋습니다.',
    scene: '오전 9시 7분, 5,000원 마디 가격 바로 아래. 매수 쪽에 큰 물량이 보입니다. 진짜 매수세일까요?',
    layout: '호가창 한 개. 매수 받침(빨강 막대)과 5,000원 매도벽(노란 줄)을 함께 봅니다',
    variants: ['진성', '허수'],
    watch: [['5,000원 매도벽', '붉은 체결로 실제로 줄어드는지'], ['체결 템포', '굵은 붉은 체결이 쉬지 않고 이어지는지'], ['총매도 : 총매수', '매수가 훨씬 두꺼우면 오히려 의심']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = pickVariant(r, this.variants, v);
      const [, n2] = names(r);
      const prev = r.int(4400, 4480);
      const pre = (4985 / prev - 1) * 100;
      const st = { name: n2, role: '판별 종목', prev: prev, startPct: (4960 / prev - 1) * 100, liqEok: 1.8, valueStart: 560, progStart: 20, segs: [] };
      if (variant === '진성') {
        st.segs.push({ from: 0, to: 14, pct: pre, tempo: 9, buy: 0.85, size: 0.07, prog: 1.5, askMul: 2.5, bidMul: 1.2,
          wall: { price: 5000, shares: 120000, eatFrom: 3, eatTo: 13, eatFrac: 0.75 }, noise: 0 },
        { from: 14, to: 40, pct: (5150 / prev - 1) * 100, tempo: 10, buy: 0.8, size: 0.07, prog: 2, status: '벽 돌파 · 상승', why: '벽을 먹고 올라갔습니다. 진성 매수세였습니다.' });
      } else {
        st.segs.push({ from: 0, to: 14, pct: pre, tempo: 1.2, buy: 0.45, size: 0.03, prog: -0.6, askMul: 0.8, bidMul: 3,
          wall: { price: 5000, shares: 120000, eatFrom: 99, eatTo: 99 }, spoof: { shares: 90000, cancelAt: 14 }, noise: 0 },
        { from: 14, to: 40, pct: (4800 / prev - 1) * 100, tempo: 10, buy: 0.12, size: 0.07, prog: -3, status: '받침 취소 → 급락', why: '큰 받침이 한꺼번에 취소되며 가격이 무너졌습니다. 허수였습니다.' });
      }
      const guides = [
        { t: 1, target: 'book', sit: '매수 1~3호가에 큰 물량이 있고, 위 5,000원에는 12만 주 매도벽이 있습니다.', look: '호가창의 매수 잔량 막대(받침)와 5,000원 줄의 큰 매도 잔량(벽)', why: '진짜 받침이라면 동시에 위 매도벽을 붉은 체결로 계속 긁어 올립니다. 받침만 크고 벽이 그대로면 개미를 안심시키는 허수일 수 있습니다.', act: '벽 잔량이 줄어드는지 보십시오.' },
        { t: 5, target: 'trades', sit: '몇 초가 지났습니다. 이제 판단할 때입니다.', look: '체결창의 체결 간격·색과 벽 잔량 변화', why: '0.1~0.3초 간격의 굵은 붉은 체결 + 벽이 줄어듦 = 진성. 체결이 2~3초씩 끊기고 벽이 그대로 = 허수 의심.', act: '[진성] 또는 [허수]를 고르십시오.' },
      ];
      return { variantName: variant, guides: guides, checks: { judge: variant === '진성' ? 'real' : 'fake', judgeBy: 14 },
        spec: { duration: 30, clockStart: '09:07:40', clockScale: 1, trade: 'tgt', stocks: { tgt: st } } };
    },
  });

  // 리노 · 퇴근 후 과정 상황은 따로 둔다 (스캘핑 목록에 안 섞임)
  MT.allScenarios = () => S.concat((MT.leeno && MT.leeno.scenarios) || [], (MT.night && MT.night.scenarios) || []);
  MT.scenarioById = (id) => MT.allScenarios().find((x) => x.id === id) || (MT.replay ? MT.replay.byId(id) : null) || undefined; // 실전 사례(r-…)는 여기서만
  // 기존 대본에 상황만 더한다 (scen-day-extra*.js가 같이 쓴다): builder(seed, 상황, r, 대본)
  MT.extendScenario = function (id, addVariants, infoMap, builder) {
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
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* 지금 띄울 가이드 번호 (없으면 -1). 화면과 시험이 같이 쓴다. */
(function (root) {
  const MT = root.MT;
  MT.dueGuide = function (sim, guides, fired) {
    for (let i = 0; i < guides.length; i++) {
      if (fired[i]) continue;
      const g = guides[i];
      const due = g.when ? !!g.when(sim) : sim.t >= g.t;
      if (!due) continue;
      if ((g.wait === 'sellAll' || g.wait === 'sellHalf') && !sim.pos.qty) { fired[i] = true; continue; }
      if (g.wait === 'buy' && g.onlyIfFlat && sim.pos.qty) { fired[i] = true; continue; }
      if (g.ifFlat && sim.pos.qty) { fired[i] = true; continue; }
      return i;
    }
    return -1;
  };
})(typeof window !== 'undefined' ? window : globalThis);
