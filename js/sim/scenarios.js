/* 훈련 대본: 상황(variant)마다 시장 구간·가이드·채점 기준을 만든다.
   build(seed, variant) → { spec, guides, checks, variantName, lesson }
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

  // ---------------- 1. 짝꿍매매 ----------------
  S.push({
    id: 'pair', title: '짝꿍매매', chapter: '7~9장', lesson: 'L7',
    summary: '1등주가 상한가에 들어가는 순간 2등주를 사고, 상풀림·프로그램 매도·5분 룰로 빠져나옵니다.',
    variants: ['성공', '상풀림', '횡보'],
    watch: ['1등주 상태(상한가 안착 여부)', '2등주 매수 1~5호가 합계', '프로그램 순매수 방향'],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = pickVariant(r, this.variants, v);
      const [n1, n2] = names(r);
      const T = 26; // 1등주 상한가 안착
      const lead = { name: n1 + ' (1등주)', prev: r.int(80, 300) * 100, startPct: 25, liqEok: 4, valueStart: 900, progStart: 40, display: 'summary', segs: [
        { from: 0, to: 20, pct: 27.6, tempo: 6, buy: 0.7, size: 0.3, prog: 1 },
        { from: 20, to: T, pct: 29.9, tempo: 12, buy: 0.9, size: 0.5, prog: 2, capBelow: true, status: '매도벽 소화 중' },
      ] };
      const tgt = { name: n2 + ' (2등주)', prev: r.int(1300, 1700), startPct: 14, liqEok: 2.6, valueStart: 520, progStart: 12, progQty: 1200, segs: [
        { from: 0, to: T, pct: 14.6, tempo: 4, buy: 0.6, size: 0.03, prog: 0.3, askMul: 2.6, bidMul: 1 },
      ] };
      const guides = [
        { t: 1, target: 'lead', text: '왼쪽(위) 카드는 1등주입니다. +25%를 넘었지만 아직 사지 않습니다. 상한가에 들어가는 것을 눈으로 확인한 뒤에만 들어갑니다. (예측 매수 금지)' },
        { t: 8, target: 'book', text: '2등주 호가창의 매수 1~5호가 합계를 보세요. 한 번에 넣을 수 있는 최대 금액은 이 합계의 30~50%입니다. 총매도 잔량이 총매수의 2~3배면 오르기 좋은 모양입니다.' },
        { t: 21, target: 'lead', text: '1등주가 매도벽을 빠르게 먹고 있습니다. 손가락을 [매수] 버튼 위에 올려 두십시오.' },
        { t: T + 0.25, target: 'lead', wait: 'buy', text: '1등주 상한가 안착! 이 순간이 신호입니다. 2등주 [매수]를 누르십시오. (+2~3호가 지정가로 들어갑니다)' },
      ];
      const checks = { entry: { from: T, to: T + 6, lateTo: T + 14 } };
      let dur = 110;
      if (variant === '성공') {
        lead.segs.push({ from: T, to: 200, locked: true, lockEok: 60, lockEokTo: 140, tempo: 1, prog: 1 });
        tgt.segs.push(
          { from: T, to: T + 5, pct: 15.6, tempo: 12, buy: 0.88, size: 0.06, prog: 2, askMul: 1.8 },
          { from: T + 5, to: 88, pct: 17.4, tempo: 6, buy: 0.68, size: 0.05, prog: 1.2, askMul: 2 },
          { from: 88, to: 92, pct: 17.2, tempo: 5, buy: 0.35, size: 0.06, prog: -3, status: '프로그램 매도 출회' },
          { from: 92, to: 200, pct: 15.2, tempo: 7, buy: 0.2, size: 0.07, prog: -4, bidMul: 0.6 });
        checks.exit = { at: 89, within: 5, early: true, label: '프로그램 매도 출회' };
        checks.partial = { gain: 1.5 };
        guides.push(
          { when: (sim) => sim.pos.qty && sim.pnl().pct >= 1.5 && !sim.log.some((e) => e.type === 'sellHalf'), target: 'pos', wait: 'sellHalf', text: '수익이 +1.5%를 넘었습니다. 절반을 먼저 익절합니다. [절반 매도]를 누르십시오.' },
          { t: 89, target: 'prog', wait: 'sellAll', text: '프로그램 순매수가 꺾여 매도로 돌아섰습니다. 차트를 기다리지 말고 남은 물량을 전량 시장가로 파십시오.' });
      } else if (variant === '상풀림') {
        lead.segs.push(
          { from: T, to: 36, locked: true, lockEok: 45, lockEokTo: 30, tempo: 1, prog: 0.5 },
          { from: 36, to: 44, locked: true, lockEok: 30, lockEokTo: 4, tempo: 3, prog: -2 },
          { from: 44, to: 200, pct: 25.5, tempo: 10, buy: 0.15, size: 0.4, prog: -5, status: '상풀림' });
        tgt.segs.push(
          { from: T, to: T + 6, pct: 15.4, tempo: 11, buy: 0.85, size: 0.06, prog: 1.5, askMul: 1.8 },
          { from: T + 6, to: 44, pct: 15.6, tempo: 4, buy: 0.5, size: 0.04, prog: 0 },
          { from: 44, to: 200, pct: 11.8, tempo: 9, buy: 0.15, size: 0.07, prog: -3, bidMul: 0.5 });
        checks.exit = { at: 44, within: 4, early: true, label: '1등주 상풀림' };
        guides.push(
          { t: 38, target: 'lead', text: '1등주 상한가 매수잔량이 빠르게 줄어듭니다. 상풀림 조짐입니다. 매도 버튼 위에 손을 올리십시오.' },
          { t: 44, target: 'lead', wait: 'sellAll', text: '상풀림! 수익이든 손실이든 상관없이 지금 전량 시장가로 파십시오.' });
      } else { // 횡보: 5분 룰 (시계 3배속: 100초 = 5분)
        lead.segs.push({ from: T, to: 300, locked: true, lockEok: 50, lockEokTo: 70, tempo: 1, prog: 0.5 });
        tgt.segs.push(
          { from: T, to: 126, pct: 14.8, tempo: 2, buy: 0.5, size: 0.02, prog: 0, noise: 1 },
          { from: 126, to: 300, pct: 13.4, tempo: 3, buy: 0.3, size: 0.03, prog: -1 });
        checks.exit = { at: T + 100, within: 3, early: true, label: '5분 보유 한도' };
        dur = 150;
        guides.push(
          { t: T + 45, target: 'pos', text: '1등주는 상한가인데 2등주가 오르지도 내리지도 않습니다. 시계를 보십시오. 5분 안에 반응이 없으면 무조건 나옵니다.' },
          { t: T + 92, target: 'clock', wait: 'sellAll', text: '진입 뒤 5분이 다 되어 갑니다. 횡보 = 탈출. [전량 매도]를 누르십시오.' });
      }
      return { variantName: variant, guides: guides, checks: checks,
        spec: { duration: dur, clockStart: '09:21:30', clockScale: 3, trade: 'tgt', betWon: 3e7, stocks: { lead: lead, tgt: tgt } } };
    },
  });

  // ---------------- 2. 돌파매매 ----------------
  S.push({
    id: 'breakout', title: '돌파매매', chapter: '10장', lesson: 'L8',
    summary: '10,000원 매도벽이 70% 넘게 먹히는 순간 들어가고, 재이탈·1분 무반응이면 바로 손절합니다.',
    variants: ['성공', '재이탈', '무반응'],
    watch: ['10,000원 매도벽 잔량이 줄어드는 속도', '붉은 체결 템포', '프로그램 순매수 유입'],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = pickVariant(r, this.variants, v);
      const [, n2] = names(r);
      const prev = r.int(8700, 8880);
      const wallPct = (10000 / prev - 1) * 100;
      const pre = (9970 / prev - 1) * 100;
      const st = { name: n2, prev: prev, startPct: (9930 / prev - 1) * 100, liqEok: 2.4, valueStart: 780, progStart: 35, progQty: 800, segs: [
        { from: 0, to: 14, pct: pre, tempo: 4, buy: 0.6, size: 0.04, prog: 1.2, wall: { price: 10000, shares: 95000, eatFrom: 99, eatTo: 99 }, noise: 1 },
        { from: 14, to: 18, pct: pre, tempo: 14, buy: 0.92, size: 0.12, prog: 3, wall: { price: 10000, shares: 95000, eatFrom: 14, eatTo: 17.5, eatFrac: 0.8 }, noise: 0, status: '매도벽 소화 중' },
      ] };
      const T = 17; // 70% 소화 시점 근처
      const checks = { entry: { from: 16, to: T + 4, lateTo: T + 10 } };
      const guides = [
        { t: 1, target: 'book', text: '10,000원에 큰 매도벽이 있습니다. 끝자리가 0인 마디 가격(라운드 피겨)을 넘으면 1틱의 가치가 커져 탄력이 붙습니다.' },
        { t: 7, target: 'prog', text: '프로그램 순매수가 꾸준히 들어오고, 체결창에 같은 수량의 붉은 체결이 일정한 간격으로 찍힙니다. 기계적 긁기 = 좋은 신호입니다.' },
        { t: 16, target: 'book', wait: 'buy', text: '매도벽이 2~3초 만에 70% 넘게 사라졌습니다! 지금 [매수]를 누르십시오.' },
      ];
      let dur = 90;
      if (variant === '성공') {
        st.segs.push(
          { from: 18, to: 24, pct: wallPct + 1.2, tempo: 12, buy: 0.85, size: 0.1, prog: 3 },
          { from: 24, to: 60, pct: wallPct + 3.6, tempo: 7, buy: 0.7, size: 0.06, prog: 1.5 },
          { from: 60, to: 64, pct: wallPct + 3.3, tempo: 6, buy: 0.3, size: 0.07, prog: -3, status: '프로그램 매도 출회' },
          { from: 64, to: 200, pct: wallPct + 1.2, tempo: 8, buy: 0.2, size: 0.08, prog: -4 });
        checks.exit = { at: 61, within: 5, early: true, label: '프로그램 매도 출회' };
        checks.partial = { gain: 1.5 };
        guides.push(
          { when: (sim) => sim.pos.qty && sim.pnl().pct >= 1.5 && !sim.log.some((e) => e.type === 'sellHalf'), target: 'pos', wait: 'sellHalf', text: '+1.5~2%에 절반 익절합니다. [절반 매도]를 누르십시오.' },
          { t: 61, target: 'prog', wait: 'sellAll', text: '프로그램이 매도로 돌아섰습니다. 남은 물량을 모두 파십시오.' });
      } else if (variant === '재이탈') {
        st.segs.push(
          { from: 18, to: 24, pct: wallPct + 0.6, tempo: 9, buy: 0.75, size: 0.07, prog: 1 },
          { from: 24, to: 28, pct: (9950 / prev - 1) * 100, tempo: 10, buy: 0.2, size: 0.1, prog: -2, status: '돌파선 재이탈' },
          { from: 28, to: 45, pct: (9800 / prev - 1) * 100, tempo: 8, buy: 0.25, size: 0.08, prog: -1 },
          { from: 45, to: 200, pct: (9900 / prev - 1) * 100, tempo: 4, buy: 0.5, size: 0.05, prog: 0 });
        checks.exit = { at: 26, within: 3, early: true, label: '10,000원 재이탈' };
        guides.push({ when: (sim) => sim.t > 24 && sim.target().price < 10000, target: 'chart', wait: 'sellAll', text: '10,000원 아래로 다시 내려왔습니다(재이탈). 0.1초도 망설이지 말고 시장가 손절입니다.' });
      } else {
        st.segs.push(
          { from: 18, to: 80, pct: wallPct + 0.1, tempo: 2, buy: 0.5, size: 0.03, prog: 0, noise: 1 },
          { from: 80, to: 200, pct: wallPct - 1.5, tempo: 5, buy: 0.25, size: 0.05, prog: -1 });
        checks.exit = { at: 77, within: 3, early: true, label: '1분 무반응' };
        guides.push(
          { t: 45, target: 'trades', text: '돌파 뒤에 슈팅이 나오지 않고 체결이 느려졌습니다. 매수 후 1분 안에 반응이 없으면 손절합니다.' },
          { t: 74, target: 'clock', wait: 'sellAll', text: '1분이 지났습니다. 무반응 = 칼손절. [전량 매도]를 누르십시오.' });
      }
      return { variantName: variant, guides: guides, checks: checks,
        spec: { duration: dur, clockStart: '09:14:10', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } } };
    },
  });

  // ---------------- 3. 3-Strike 탈출 ----------------
  S.push({
    id: 'strike', title: '3-Strike 탈출', chapter: '3장', lesson: 'L3',
    summary: '이미 들고 있는 종목에서 외부 기준 훼손·프로그램 매도·체결 템포 사망 중 하나라도 보이면 즉시 팝니다.',
    variants: ['프로그램매도', '템포사망', '시가이탈', '정상'],
    watch: ['프로그램 순매수 방향', '붉은 체결이 끊기는지', '당일 시가선'],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = pickVariant(r, this.variants, v);
      const [, n2] = names(r);
      const prev = r.int(4000, 6000);
      const X = r.int(22, 40);
      const st = { name: n2, prev: prev, startPct: 6.5, liqEok: 2.2, valueStart: 640, progStart: 48, progQty: 600, segs: [
        { from: 0, to: X, pct: 9, tempo: 5, buy: 0.68, size: 0.04, prog: 1.5, spoof: variant === '템포사망' ? { shares: 60000, cancelAt: X + 1 } : null },
      ] };
      st.openPx = MT.roundTick(prev * 1.065);
      const checks = { hold: variant === '정상' };
      const guides = [
        { t: 1, target: 'pos', text: '이미 이 종목을 들고 있습니다. 세 가지 중 하나라도 보이면 봉이 완성되길 기다리지 말고 즉시 팝니다: ① 외부 기준 훼손(시가 이탈 등) ② 프로그램 매도 선출회 ③ 체결 템포 사망·받침 취소.' },
      ];
      if (variant === '프로그램매도') {
        st.segs.push({ from: X, to: X + 4, pct: 9, tempo: 5, buy: 0.4, size: 0.05, prog: -4, status: '프로그램 매도 출회' },
          { from: X + 4, to: 200, pct: 3, tempo: 9, buy: 0.15, size: 0.08, prog: -5 });
        checks.exit = { at: X + 0.5, within: 3, label: '프로그램 매도 선출회' };
        guides.push({ t: X + 1, target: 'prog', wait: 'sellAll', text: '가격은 아직 버티는데 프로그램 순매수가 꺾여 매도로 돌아섰습니다. 프로그램이 먼저 던집니다. 지금 파십시오.' });
      } else if (variant === '템포사망') {
        st.segs.push({ from: X, to: X + 3, pct: 9, tempo: 0.3, buy: 0.2, size: 0.02, prog: 0, status: '체결 끊김' },
          { from: X + 3, to: 200, pct: 3.5, tempo: 8, buy: 0.12, size: 0.08, prog: -2, bidMul: 0.4 });
        checks.exit = { at: X + 1.5, within: 3, label: '체결 템포 사망 + 받침 취소' };
        guides.push(
          { t: 3, target: 'book', text: '매수 1~2호가에 아주 큰 받침 물량이 있습니다. 진짜인지 허수인지는 위 호가를 긁는 붉은 체결이 함께 나오는지로 판단합니다.' },
          { t: X + 1.5, target: 'trades', wait: 'sellAll', text: '붉은 체결이 2~3초 넘게 끊기고, 매수 1~2호가의 큰 받침이 순식간에 사라졌습니다. 허수였습니다. 즉시 파십시오.' });
      } else if (variant === '시가이탈') {
        const openPct = 6.5;
        st.segs.push({ from: X, to: X + 6, pct: openPct - 0.6, tempo: 7, buy: 0.25, size: 0.06, prog: -1 },
          { from: X + 6, to: 200, pct: 1, tempo: 7, buy: 0.2, size: 0.07, prog: -2 });
        checks.exit = { when: 'belowOpen', after: X, within: 3, label: '당일 시가 이탈' };
        guides.push({ when: (sim) => sim.t > X && sim.target().price < sim.target().openPx, target: 'chart', wait: 'sellAll', text: '당일 시가 아래로 내려왔습니다. 외부 기준이 깨졌으니 바로 파십시오.' });
      } else {
        st.segs.push({ from: X, to: 200, pct: 12.5, tempo: 6, buy: 0.72, size: 0.05, prog: 1.8 });
        guides.push({ t: X + 10, target: 'prog', text: '프로그램 순매수가 계속 늘고 붉은 체결도 이어집니다. 탈출 신호가 없으니 들고 갑니다. 이유 없이 팔지 않는 것도 연습입니다.' });
      }
      return { variantName: variant, guides: guides, checks: checks,
        spec: { duration: 70, clockStart: '09:33:00', clockScale: 1, trade: 'tgt', betWon: 2e7, startPosition: true, stocks: { tgt: st } } };
    },
  });

  // ---------------- 4. 상따 ----------------
  S.push({
    id: 'sangtta', title: '상따 매매', chapter: '11장', lesson: 'L9',
    summary: '+25%부터 지켜보다 +27→29%로 상한가에 직행하는 순간 들어가고, 10초 안에 안착하지 못하거나 상풀림이면 손절합니다.',
    variants: ['안착', '10초실패', '상풀림'],
    watch: ['등락률 +27% 돌파 순간', '상한가 매수잔량', '파란 매도 체결'],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = pickVariant(r, this.variants, v);
      const [n1] = names(r);
      const st = { name: n1, prev: r.int(50, 150) * 100, startPct: 22, liqEok: 5, valueStart: 1300, progStart: 60, segs: [
        { from: 0, to: 14, pct: 25.4, tempo: 6, buy: 0.68, size: 0.2, prog: 1 },
        { from: 14, to: 20, pct: 26.6, tempo: 6, buy: 0.62, size: 0.2, prog: 1 },
        { from: 20, to: 25, pct: 29.8, tempo: 15, buy: 0.92, size: 0.4, prog: 3, capBelow: true, status: '상한가 직행' },
      ] };
      const checks = { entry: { from: 20.5, to: 25.5, lateTo: 27 } };
      const guides = [
        { t: 1, target: 'chart', text: '+10%대에는 미리 사지 않습니다. +25%를 넘으면 지켜보기 시작합니다.' },
        { t: 20.75, target: 'book', wait: 'buy', text: '+27%를 뚫고 상한가로 직행합니다! 잔량이 빠르게 쌓이는 지금이 타점입니다. [매수]를 누르십시오.' },
      ];
      let dur = 70;
      if (variant === '안착') {
        st.segs.push({ from: 25, to: 200, locked: true, lockEok: 60, lockEokTo: 160, tempo: 1, prog: 1 });
        checks.hold = true;
        guides.push({ t: 40, target: 'book', text: '상한가 매수잔량이 50억~100억 원 넘게 빠르게 쌓입니다. 안착 성공입니다. 오늘은 팔지 않고 다음 날 시초가 갭상승(+5~10%)에서 나눠 팝니다.' });
      } else if (variant === '10초실패') {
        st.segs.push({ from: 25, to: 38, pct: 28.3, tempo: 8, buy: 0.35, size: 0.25, prog: -1, capBelow: true, status: '상한가 문턱에서 주춤' },
          { from: 38, to: 200, pct: 24, tempo: 9, buy: 0.2, size: 0.3, prog: -3 });
        checks.exit = { at: 26, within: 10, early: true, label: '10초 안에 상한가 실패' };
        guides.push({ t: 30, target: 'trades', wait: 'sellAll', text: '상한가에 붙지 못하고 +28~29%에서 주춤하며 파란 매도가 나옵니다. 10초 칼손절입니다. 지금 파십시오.' });
      } else {
        st.segs.push({ from: 25, to: 40, locked: true, lockEok: 55, lockEokTo: 40, tempo: 1, prog: 0.5 },
          { from: 40, to: 48, locked: true, lockEok: 40, lockEokTo: 3, tempo: 4, prog: -3 },
          { from: 48, to: 200, pct: 22, tempo: 12, buy: 0.12, size: 0.4, prog: -6, status: '상풀림' });
        checks.exit = { at: 48, within: 4, early: true, label: '상풀림' };
        guides.push({ t: 42, target: 'book', text: '상한가 매수잔량이 빠르게 줄어듭니다. 큰 매도가 쏟아지고 있습니다.' },
          { t: 48, target: 'book', wait: 'sellAll', text: '상풀림! 손실이 -1%든 -5%든 이유 불문 전량 시장가 손절입니다.' });
      }
      return { variantName: variant, guides: guides, checks: checks,
        spec: { duration: dur, clockStart: '09:41:05', clockScale: 1, trade: 'tgt', betWon: 3e7, stocks: { tgt: st } } };
    },
  });

  // ---------------- 5. 낙주 ----------------
  S.push({
    id: 'nakju', title: '낙주 매매', chapter: '12장', lesson: 'L10',
    summary: '5분 안에 -20% 수직 투매가 나오고, 삼성전자·선물이 멈추고 프로그램 매수가 들어올 때만 비중을 15~20%로 줄여 들어갑니다.',
    variants: ['반등', '계속하락'],
    watch: ['삼성전자·코스피200 선물이 멈췄는지', '프로그램 순매수 전환', '하락 VI 해제 뒤 붉은 체결'],
    buyOptions: [{ key: 'full', label: '매수 (평소 비중)', won: 1e8 }, { key: 'small', label: '매수 (비중 20%)', won: 2e7 }],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = pickVariant(r, this.variants, v);
      const fut = { name: '코스피200 선물', prev: 400, startPct: -0.8, liqEok: 50, display: 'summary', segs: [
        { from: 0, to: 58, pct: -3.4, tempo: 3, buy: 0.3, size: 1, noise: 0 }] };
      const sam = { name: '삼성전자', prev: 70000, startPct: -1, liqEok: 80, display: 'summary', valueStart: 9000, progStart: -800, segs: [
        { from: 0, to: 58, pct: -4.6, tempo: 6, buy: 0.3, size: 2, prog: -12, noise: 0 }] };
      const st = { name: 'LG전자', prev: r.int(95, 115) * 1000, startPct: 2, liqEok: 12, valueStart: 4200, progStart: 120, progQty: 300, segs: [
        { from: 0, to: 48, pct: -17.5, tempo: 10, buy: 0.18, size: 0.5, prog: -6, bidMul: 0.3 },
        { from: 48, to: 56, vi: true, status: '하락 VI (단일가)' },
      ] };
      const checks = {};
      const guides = [
        { t: 2, target: 'chart', text: '아침부터 초주도주가 수직으로 떨어집니다. 떨어지는 칼날은 잡지 않습니다. 추락 중 예측 매수 금지.' },
        { t: 20, target: 'lead', text: '위 카드의 삼성전자와 코스피200 선물도 같이 빠집니다. 개별 악재가 아니라 지수 발작입니다. 형님주가 멈추는지 지켜봅니다.' },
        { t: 48.5, target: 'book', text: '하락 VI가 걸렸습니다. 2분 단일가 동안은 기다립니다. VI가 풀린 뒤 붉은 체결로 고개를 들 때 한 박자 늦게 삽니다.' },
      ];
      let dur = 110;
      if (variant === '반등') {
        fut.segs.push({ from: 58, to: 200, pct: -2.6, tempo: 4, buy: 0.6, size: 1, noise: 0 });
        sam.segs.push({ from: 58, to: 200, pct: -3.2, tempo: 8, buy: 0.65, size: 2, prog: 25, noise: 0, status: '투매 멈춤 · 프로그램 매수' });
        st.segs.push({ from: 56, to: 60, pct: -18.3, tempo: 6, buy: 0.4, size: 0.4, prog: 0 },
          { from: 60, to: 66, pct: -15.8, tempo: 14, buy: 0.85, size: 0.9, prog: 12, status: '대량 붉은 체결' },
          { from: 66, to: 200, pct: -11.5, tempo: 8, buy: 0.7, size: 0.6, prog: 6 });
        checks.entry = { from: 59, to: 68, lateTo: 76, needTag: 'small' };
        checks.partial = { gain: 1.5 };
        checks.endOk = true;
        guides.push({ t: 60, target: 'lead', wait: 'buy', text: '삼성전자·선물이 투매를 멈추고 대량 프로그램 매수가 들어왔습니다. VI도 풀렸고 붉은 체결이 터집니다. [매수 (비중 20%)]로 들어가십시오.' },
          { when: (sim) => sim.pos.qty && sim.pnl().pct >= 2 && !sim.log.some((e) => e.type === 'sellHalf'), target: 'pos', wait: 'sellHalf', text: '급반등이 나왔습니다. 나눠서 팝니다. [절반 매도]를 누르십시오.' });
      } else {
        fut.segs.push({ from: 58, to: 200, pct: -5.2, tempo: 3, buy: 0.25, size: 1, noise: 0 });
        sam.segs.push({ from: 58, to: 200, pct: -6.5, tempo: 6, buy: 0.25, size: 2, prog: -15, noise: 0 });
        st.segs.push({ from: 56, to: 200, pct: -24, tempo: 6, buy: 0.25, size: 0.3, prog: -4, status: '쫄쫄 흘러내림' });
        checks.noEntry = true;
        guides.push({ t: 66, target: 'lead', text: 'VI가 풀렸지만 삼성전자·선물이 계속 빠지고 프로그램도 매도입니다. 바닥 신호가 없습니다. 이번에는 사지 않는 것이 정답입니다.' });
      }
      return { variantName: variant, guides: guides, checks: checks,
        spec: { duration: dur, clockStart: '09:00:30', clockScale: 3, trade: 'tgt', betWon: 2e7, stocks: { fut: fut, sam: sam, tgt: st } } };
    },
  });

  // ---------------- 6. 허수·진성 판별 ----------------
  S.push({
    id: 'judge', title: '허수·진성 판별', chapter: '3장', lesson: 'L3', judge: true,
    summary: '큰 매수 받침이 진짜인지(진성) 가짜인지(허수) 호가창과 체결창을 보고 고릅니다. 짧고 여러 번 반복하기 좋습니다.',
    variants: ['진성', '허수'],
    watch: ['매도벽이 붉은 체결로 실제로 먹히는지', '체결 템포', '총매도:총매수 비율'],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = pickVariant(r, this.variants, v);
      const [, n2] = names(r);
      const prev = r.int(4400, 4480);
      const wall = 5000;
      const pre = (4985 / prev - 1) * 100;
      const st = { name: n2, prev: prev, startPct: (4960 / prev - 1) * 100, liqEok: 1.8, valueStart: 560, progStart: 20, segs: [] };
      if (variant === '진성') {
        st.segs.push({ from: 0, to: 14, pct: pre, tempo: 9, buy: 0.85, size: 0.07, prog: 1.5, askMul: 2.5, bidMul: 1.2,
          wall: { price: wall, shares: 120000, eatFrom: 3, eatTo: 13, eatFrac: 0.75 }, noise: 0 },
        { from: 14, to: 40, pct: (5150 / prev - 1) * 100, tempo: 10, buy: 0.8, size: 0.07, prog: 2 });
      } else {
        st.segs.push({ from: 0, to: 14, pct: pre, tempo: 1.2, buy: 0.45, size: 0.03, prog: -0.6, askMul: 0.8, bidMul: 3,
          wall: { price: wall, shares: 120000, eatFrom: 99, eatTo: 99 }, spoof: { shares: 90000, cancelAt: 14 }, noise: 0 },
        { from: 14, to: 40, pct: (4800 / prev - 1) * 100, tempo: 10, buy: 0.12, size: 0.07, prog: -3, status: '받침 취소 → 급락' });
      }
      const guides = [
        { t: 1, target: 'book', text: '매수 1~3호가의 큰 물량과 5,000원 매도벽을 보십시오. 진짜 받침이라면 동시에 위 매도 1호가를 붉은 체결로 계속 긁어 올립니다.' },
        { t: 5, target: 'trades', text: '체결창을 보십시오. 0.1~0.3초 간격 굵은 붉은 체결이 이어지면 진성, 2~3초씩 끊기면 의심합니다. 이제 [진성] 또는 [허수]를 고르십시오.' },
      ];
      return { variantName: variant, guides: guides, checks: { judge: variant === '진성' ? 'real' : 'fake', judgeBy: 14 },
        spec: { duration: 30, clockStart: '09:07:40', clockScale: 1, trade: 'tgt', stocks: { tgt: st } } };
    },
  });

  MT.scenarioById = (id) => S.find((x) => x.id === id);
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
      return i;
    }
    return -1;
  };
})(typeof window !== 'undefined' ? window : globalThis);
