/* 훈련 10: 시가 베팅 (책 14장 · 실전 강의 #06 발매도 이후 시가베팅)
   주 화면 = 가격 흐름(1분봉 대신 선 차트)과 '시가' 점선. 09:00~09:02 발매도(전일 종베 차익 투매)가 멈춘 뒤
   당일 시가를 다시 뚫을 때 진입, 시가를 다시 깨면 −1~−2% 안에서 손절. 발매도가 멈추지 않으면 사지 않는다.
   시계 2배속 (가상 30초 ≈ 1분). 지도·속생각·상황 설명도 이 파일에서 더한다 (market-guide.js 뒤에 읽음). */
(function (root) {
  const MT = root.MT;
  const LOOK = {
    dump: '가격 흐름 차트 — 시가 점선 아래로 밀리는 속도',
    stop: '차트의 저점이 더 안 내려가고 체결 템포가 줄어듦',
    cross: '차트에서 가격이 시가 점선을 다시 뚫고 올라감',
    under: '차트에서 가격이 시가 점선 아래로 다시 내려감',
    noStop: '저점이 계속 낮아지고 프로그램 ▼',
    progOut: '프로그램 순매수 칸이 ▼로 바뀜',
  };
  MT.scenarios.push({
    id: 'openbet', title: '시가 베팅', chapter: '14장', lesson: 'L11h',
    summary: '09:00 발매도(전일 종가 베팅 차익 투매)가 멈춘 뒤 당일 시가를 다시 뚫을 때 사고, 시가를 다시 깨면 바로 자릅니다. 이 훈련은 차트가 주 화면입니다.',
    scene: '어제 강했거나 밤사이 재료가 붙은 종목이 09:00 개장을 맞습니다. 시초가 갭은 상황마다 다르니 차트에서 먼저 확인하십시오.',
    layout: '맨 위 큰 차트 = 가격 흐름과 회색 "시가" 점선(이 매매의 기준선). 그 아래 호가창 = 사고파는 종목',
    variants: ['성공', '재돌파실패', '발매도계속'],
    watch: [['시가 점선', '오늘의 기준선 — 위로 다시 뚫으면 진입, 아래로 다시 깨면 손절'], ['발매도 멈춤', '저점이 더 안 내려가고 파는 체결이 줄어드는가'], ['프로그램', '재돌파 때 프로그램 ▲가 함께 붙는가'], ['NXT 선행', '아침 NXT에서 먼저 오른 테마인가']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = MT.pickVariant(r, this.variants, v);
      const [n1] = MT.scenNames(r);
      const prev = r.int(60, 180) * 100;
      const open = MT.roundTick(prev * 1.06);
      const st = { name: n1, role: '주문 종목', prev: prev, startPct: 6, openPx: open, liqEok: 5, valueStart: 600, progStart: 20, progQty: 400, segs: [
        { from: 0, to: 12, pct: 3.2, tempo: 14, buy: 0.18, size: 0.4, prog: -1.5, status: '발매도 (전일 종베 차익 투매)', why: '어제 종가 베팅한 사람들이 시초가 갭에 차익 물량을 던집니다.' }] };
      const guides = [{ t: 3, target: 'chart', sit: '09:00 시초가 +6% 출발 직후 차익 매물(발매도)이 쏟아집니다.', look: LOOK.dump, why: '발매도 중에는 사지 않습니다. 시가 베팅은 "발매도가 멈춘 뒤 시가를 다시 뚫는 순간"이 유일한 자리입니다.', act: '지켜보십시오.' }];
      const checks = {};
      let dur = 70;
      if (variant === '발매도계속') {
        st.segs.push({ from: 12, to: 22, pct: 2.4, tempo: 10, buy: 0.3, size: 0.35, prog: -2, status: '잠깐 반등 시늉' },
          { from: 22, to: 200, pct: -1.5, tempo: 12, buy: 0.15, size: 0.4, prog: -3, bidMul: 0.6, status: '발매도 계속 · 저점 갱신', why: '멈추지 않고 저점을 계속 낮춥니다.' });
        guides.push({ t: 16, target: 'chart', sit: '살짝 튀었지만 시가 점선까지는 한참 멀고, 프로그램은 계속 팝니다.', look: LOOK.noStop, why: '발매도가 멈췄다는 근거(저점 유지·매도 템포 감소)가 없습니다. 시가를 다시 뚫지도 않았습니다. 오늘은 시가 베팅 자리가 아닙니다.', act: '사지 않고 넘어갑니다.' });
        checks.noEntry = true;
        checks.noEntryOk = '발매도가 멈추지 않았고 시가도 다시 뚫지 못해 사지 않았습니다. 시가 베팅은 자리가 안 나오면 쉬는 것이 정답입니다.';
        checks.noEntryBad = '발매도가 멈추지 않았는데 샀습니다. 시가 베팅은 발매도가 멈추고 시가를 다시 뚫을 때만 들어갑니다.';
        dur = 50;
      } else {
        const X = 26;
        st.segs.push({ from: 12, to: 20, pct: 3.4, tempo: 4, buy: 0.5, size: 0.2, prog: 0, noise: 1, status: '발매도 멈춤', why: '저점이 더 안 내려가고 파는 체결이 줄었습니다.' },
          { from: 20, to: X, pct: 5.7, tempo: 9, buy: 0.75, size: 0.3, prog: 2, status: '시가 쪽으로 반등' },
          { from: X, to: X + 2, jump: true, pct: 6.9, tempo: 14, buy: 0.85, size: 0.4, prog: 3.5, status: '시가 재돌파', why: '당일 시가를 다시 뚫었습니다. 발매도를 다 받아 낸 매수세입니다.' });
        guides.push({ t: 15, target: 'chart', sit: '저점이 더 안 내려가고 파는 체결이 줄었습니다.', look: LOOK.stop, why: '발매도가 멈췄다는 첫 신호입니다. 아직 사지 않습니다 — 시가를 다시 뚫는지가 진입 조건입니다.', act: '시가 점선을 보며 기다리십시오.' },
          { t: X + 0.25, target: 'chart', wait: 'buy', sit: '가격이 시가 점선을 다시 뚫고 올라갔습니다. 프로그램도 ▲입니다.', look: LOOK.cross, why: '시가 재돌파 = 진입 신호. 손절선은 시가 바로 아래(−1~−2%)라 손익비가 좋습니다.', act: '[매수]를 누르십시오 (호가창 오른쪽 칸 클릭도 됩니다).' });
        checks.entry = { from: X, to: X + 5, lateTo: X + 10 };
        if (variant === '성공') {
          st.segs.push({ from: X + 2, to: 58, pct: 10, tempo: 10, buy: 0.72, size: 0.35, prog: 2.5 },
            { from: 58, to: 62, pct: 9.8, tempo: 6, buy: 0.35, size: 0.35, prog: -3 },
            { from: 62, to: 200, pct: 7.6, tempo: 9, buy: 0.2, size: 0.4, prog: -4, bidMul: 0.6, status: '프로그램 매도 전환' });
          guides.push(MT.halfGuide(1.5, ' 시가 위에서 파동이 이어집니다.'),
            { t: 59, target: 'prog', wait: 'sellAll', sit: '가격은 버티는데 프로그램 순매수가 매도로 돌아섰습니다.', look: LOOK.progOut, why: '파동이 끝나는 신호입니다. 남은 물량을 정리합니다 (3-Strike).', act: '[전량 매도]를 누르십시오.' });
          checks.partial = { gain: 1.5 };
          checks.exit = { at: 59, within: 5, early: true, label: '프로그램 매도 전환' };
        } else {
          st.segs.push({ from: X + 2, to: X + 9, pct: 5.0, tempo: 10, buy: 0.25, size: 0.4, prog: -2.5, status: '재돌파 실패', why: '시가 위를 지키지 못하고 다시 밀립니다.' },
            { from: X + 9, to: 200, pct: 3, tempo: 9, buy: 0.2, size: 0.35, prog: -3, bidMul: 0.6 });
          guides.push({ when: (sim) => sim.t > X + 2 && sim.pos.qty > 0 && sim.target().price < sim.target().openPx, target: 'chart', wait: 'sellAll', sit: '가격이 시가 점선 아래로 다시 내려갔습니다.', look: LOOK.under, why: '시가 재돌파가 실패했습니다. 시가 이탈은 시가 베팅의 기계적 손절선입니다(−1~−2%). 망설이면 발매도 저점까지 밀립니다.', act: '[전량 매도]로 손절하십시오.' });
          checks.exit = { when: 'belowOpen', after: X + 2, within: 3, label: '시가 이탈' };
          dur = 55;
        }
      }
      return { variantName: variant, guides: guides, checks: checks,
        spec: { duration: dur, clock: [{ from: 0, at: '09:00:00', scale: 7.5 }, { from: 26, at: '09:03:15', scale: 2 }], trade: 'tgt', betWon: 2e7, chartFirst: true, stocks: { tgt: st } } };
    },
  });

  Object.assign(MT.lookMarks, {
    [LOOK.dump]: [[['chart', '가격 흐름 — 시가 점선 아래로 밀림']]],
    [LOOK.stop]: [[['chart', '저점이 더 안 내려감'], ['trades:tempo', '체결 템포 감소']]],
    [LOOK.cross]: [[['chart', '가격이 시가 점선 위로'], ['prog:d5', '프로그램 ▲']]],
    [LOOK.under]: [[['chart', '가격이 시가 점선 아래로'], ['pos:pl', '내 손익 — 작을 때 자른다']], 'pnl'],
    [LOOK.noStop]: [[['chart', '저점이 계속 낮아짐'], ['prog:d5', '프로그램 ▼']]],
    [LOOK.progOut]: [[['prog:d5', '프로그램 순매수 ▼ 전환']], 'prog'],
  });
  MT.thinkFlow.openbet = [
    ['밤사이 미국장·NXT에서 먼저 반응한 테마인가?', '시가 베팅 후보', '오늘은 시가 베팅 쉼'],
    ['개장 발매도가 멈췄나? (저점 유지 · 매도 템포 감소)', '시가 점선을 본다', '사지 않는다'],
    ['가격이 당일 시가를 다시 뚫었나?', '그 순간 진입', '뚫기 전에는 예측 매수 금지'],
    ['산 뒤 시가를 다시 깼나?', '−1~−2% 안에서 즉시 손절', '프로그램 ▲면 들고 가며 분할 익절'],
    ['산 지 10분이 지났는데 +1%도 못 갔나?', '본전 근처에서 정리', '신호대로 분할 익절'],
  ];
  MT.thinkMap.openbet = {
    [LOOK.dump]: '시초가 갭에 어제 종베 물량이 쏟아진다 → 지금은 받는 자리가 아니다.',
    [LOOK.stop]: '저점이 멈췄다 → 발매도가 끝나 간다 → 그래도 시가를 뚫기 전엔 안 산다.',
    [LOOK.cross]: '시가를 다시 넘었다 → 발매도를 다 받아 냈다 → 지금 산다, 손절선은 시가 아래.',
    [LOOK.under]: '시가를 다시 깼다 → 근거가 사라졌다 → 작을 때 바로 자른다.',
    [LOOK.noStop]: '저점이 계속 낮아진다 → 발매도가 안 끝났다 → 오늘은 쉰다.',
    [LOOK.progOut]: '프로그램이 먼저 던진다 → 가격이 버틸 때 정리.',
    '아래 보유 줄의 손익(%)': '수익이 났다 → 절반 먼저 챙기면 나머지는 편하게 신호를 기다린다.',
  };
  MT.pickStory.openbet = [
    ['08:00~08:50', 'NXT 프리마켓 등락률·거래대금 상위', '밤사이 미국장 급등 섹터가 아침에 먼저 반응하는지'],
    ['08:58~08:59', '예상체결 갭 +2~+7% · 예상 거래대금 테마 20억·대형 100억 원 이상', '+7~+10%는 절반만, +10% 이상은 거름'],
    ['09:03 뒤', '차트에 당일 시가 점선', '이 매매의 진입선이자 손절선'],
  ];
  MT.variantInfo.openbet = {
    '성공': ['수익', '발매도 멈춤 → 시가 재돌파 매수 → 절반 익절 → 프로그램 매도에 정리'],
    '재돌파실패': ['손절', '시가를 다시 뚫어 샀지만 다시 깨짐 → 시가 이탈 손절'],
    '발매도계속': ['관망', '발매도가 멈추지 않고 저점 갱신 → 사지 않음'],
  };
  const row = MT.marketGuide && MT.marketGuide.find((m) => /롤러코스터/.test(m[0]));
  if (row && row[2].indexOf('openbet') < 0) row[2].push('openbet');
})(typeof window !== 'undefined' ? window : globalThis);
