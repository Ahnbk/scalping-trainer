/* 훈련 8: VI(변동성 완화장치) 대응 (책 3.5절 · 8장 · 12장)
   상황 4가지: 대장주 VI → 2등주 / 보유 종목 VI 해제 뒤 상승 / 해제 뒤 투매 / VI 돌파 실패 손절.
   VI 2분은 화면 시계만 빨리 흐르게 해서 줄여 보여 준다(가상 초 14초 ≈ 2분).
   훈련 목록·지도·속생각·상황 설명도 이 파일에서 더한다 (market-guide.js 뒤에 읽음). */
(function (root) {
  const MT = root.MT;
  const LOOK = {
    leadVi: '왼쪽 1등주 호가창 가운데 "VI 발동" 줄',
    tgtRun: '오른쪽 2등주 등락률과 체결 속도',
    viRelease: '1등주 VI 해제 시각 — 위쪽 시계',
    myVi: '호가창 가운데 "VI 발동" 줄과 위쪽 시계',
    afterUp: 'VI 해제 뒤 체결과 프로그램 ▲',
    afterDump: 'VI 해제 직후 체결창의 파란 대량 매도',
    progTurn: '프로그램 순매수 칸이 ▼로 바뀜',
    approach: '호가창 위쪽 매도 잔량과 등락률 +9%대 (VI 가격 +10% 바로 아래)',
    fail: '등락률이 꺾이고 매수가 아래로 내려감',
    pos: '아래 보유 줄의 손익(%)',
  };
  const VI_SCALE = 8; // VI 2분을 가상 15초로

  MT.scenarios.push({
    id: 'vi', title: 'VI 대응', chapter: '3.5절', lesson: 'L3',
    summary: 'VI(2분 단일가) 앞뒤에서 사고팝니다. 대장주 VI에 덜 오른 2등주, 내 종목 VI 해제 뒤 상승·투매, VI 돌파 실패 손절.',
    scene: '오전 9시 30분, 오늘 주도 테마 종목이 상승 VI 가격(+10%) 근처까지 올라왔습니다.',
    layout: '호가창이 두 개면 왼쪽 = 1등주(보기만), 오른쪽 = 사고파는 종목. 하나면 그 종목을 사고팝니다. 노란 "VI 발동" 줄 = 2분 단일가',
    variants: ['대장VI', '해제상승', '해제투매', '돌파실패'],
    watch: [['VI 가격', '상승 VI 가격을 미리 알고 다가가는 속도를 본다'], ['1등주 VI', '발동 순간 아직 덜 오른 2등주가 기회, 이미 튀었으면 추격 금지'], ['VI 해제 순간', '양날의 검 — 매수세 지속이면 분할 매도, 투매면 즉시 정리'], ['돌파 실패', '풀비중 −0.5~−1%, 분할 진입 −1~−2%에서 청산']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = MT.pickVariant(r, this.variants, v);
      const [n1, n2] = MT.scenNames(r);
      const guides = [], checks = {};
      let spec;
      if (variant === '대장VI') {
        const T = 20, R = 34; // 1등주 VI 발동·해제
        const lead = { name: n1, role: '1번 창 · 1등주 잠금', prev: r.int(100, 300) * 100, startPct: 14, liqEok: 4, valueStart: 800, progStart: 30, display: 'book', segs: [
          { from: 0, to: T, pct: 19.9, tempo: 12, buy: 0.85, size: 0.4, prog: 2, status: 'VI 가격으로 돌진', why: '1등주가 매도벽을 붉은 체결로 먹으며 상승 VI 가격에 다가갑니다.' },
          { from: T, to: R, vi: true },
          { from: R, to: 200, pct: 15.5, tempo: 12, buy: 0.15, size: 0.5, prog: -4, status: 'VI 해제 뒤 갭하락', why: 'VI가 풀리자 차익 물량이 쏟아져 1등주가 밀립니다.' }] };
        const tgt = { name: n2, role: '2번 창 · 2등주 주문', prev: r.int(1300, 1700), startPct: 10.5, liqEok: 2.6, valueStart: 420, progStart: 10, progQty: 1200, segs: [
          { from: 0, to: T, pct: 11, tempo: 4, buy: 0.6, size: 0.03, prog: 0.3, askMul: 2.4 },
          { from: T, to: R - 1, pct: 14.6, tempo: 12, buy: 0.88, size: 0.06, prog: 2.5, askMul: 1.6, status: '1등주 VI → 돈이 2등주로', why: '1등주가 2분간 멈추자 단타 돈이 2등주로 쏠립니다.' },
          { from: R - 1, to: R, pct: 14.4, tempo: 6, buy: 0.5, size: 0.05, prog: 0 },
          { from: R, to: 200, pct: 10.8, tempo: 10, buy: 0.15, size: 0.07, prog: -3, bidMul: 0.5, status: '1등주 따라 급락' }] };
        guides.push(
          { t: 2, target: 'lead', sit: '1등주가 두 번째 상승 VI 가격(+20% 근처)으로 빠르게 올라갑니다. 2등주는 아직 +11%입니다.', look: LOOK.tgtRun, why: '아직 VI가 걸리지 않았습니다. 미리 사면 1등주가 VI 앞에서 꺾일 때 같이 물립니다.', act: '손만 올려 두고 기다리십시오.' },
          { t: T + 0.25, target: 'lead', wait: 'buy', sit: '1등주 상승 VI 발동! 2분 동안 단일가로 멈췄습니다. 2등주는 아직 덜 올랐습니다.', look: LOOK.leadVi, why: '대장주가 멈추면 사지 못한 단타 돈이 2등주로 옮겨 갑니다. 발동 순간 덜 오른 2등주가 기회입니다 (2등주가 이미 튀었다면 추격하지 않습니다).', act: '[매수]를 누르십시오 (호가창 오른쪽 칸 클릭도 됩니다).' },
          MT.halfGuide(1.5, ' 1등주 VI 동안 2등주가 슈팅 중입니다.'),
          { t: R - 1.5, target: 'clock', wait: 'sellAll', sit: '1등주 VI 해제가 10초 남짓 남았습니다.', look: LOOK.viRelease, why: '"대장주 VI 해제 직전까지 먹고 나온다"가 이 매매의 규칙입니다. 해제 순간 1등주가 밀리면 2등주는 더 크게 밀립니다.', act: '[전량 매도]로 남은 물량을 정리하십시오.' });
        checks.entry = { from: T, to: T + 5, lateTo: T + 10 };
        checks.exit = { at: R - 1, within: 4, early: true, label: '1등주 VI 해제 직전' };
        checks.partial = { gain: 1.5 };
        spec = { duration: 60, clock: [{ from: 0, at: '09:29:40', scale: 1 }, { from: T, at: '09:30:00', scale: VI_SCALE }, { from: R, at: '09:31:52', scale: 1 }], trade: 'tgt', betWon: 3e7, stocks: { lead: lead, tgt: tgt } };
      } else if (variant === '해제상승' || variant === '해제투매') {
        const T = 8, R = 22;
        const up = variant === '해제상승';
        const prev = r.int(80, 200) * 100;
        const st = { name: n1, role: '보유 종목', prev: prev, startPct: 8, liqEok: 5, valueStart: 1500, progStart: 60, progQty: 300, segs: [
          { from: 0, to: T, pct: 10, tempo: 10, buy: 0.8, size: 0.3, prog: 2, status: 'VI 가격으로 상승' },
          { from: T, to: R, vi: true }] };
        if (up) {
          st.segs.push({ from: R, to: R + 3, jump: true, pct: 12.5, tempo: 14, buy: 0.85, size: 0.5, prog: 4, status: 'VI 해제 · 갭상승', why: '예상체결가가 위에서 정해지고 매수세가 이어집니다.' },
            { from: R + 3, to: 46, pct: 14.5, tempo: 10, buy: 0.72, size: 0.4, prog: 2.5 },
            { from: 46, to: 50, pct: 14.2, tempo: 6, buy: 0.35, size: 0.4, prog: -3 },
            { from: 50, to: 200, pct: 11.8, tempo: 8, buy: 0.2, size: 0.5, prog: -4, bidMul: 0.6, status: '프로그램 매도 전환' });
          guides.push(
            { t: T + 0.25, target: 'book', sit: '내 종목이 상승 VI에 걸렸습니다. 2분 동안 단일가로 멈춥니다.', look: LOOK.myVi, why: 'VI 중에는 방향을 알 수 없습니다. 해제 순간 위로 갈지(매수세 지속) 아래로 갈지(차익 투매) 보고 바로 움직일 준비를 합니다.', act: '마우스를 호가창(매수·매도 칸)에 올려 두고 해제를 기다리십시오.' },
            { t: R + 0.25, target: 'trades', sit: 'VI가 풀리며 위로 갭이 뜨고 붉은 체결이 이어집니다.', look: LOOK.afterUp, why: '해제 뒤 매수세가 이어지면 파동을 즐기며 나눠 팝니다. 한 번에 다 팔 필요는 없습니다.', act: '수익이 +2%를 넘으면 절반을 파십시오.' },
            MT.halfGuide(2, ' VI 해제 뒤 갭상승 파동입니다.'),
            { t: 47, target: 'prog', wait: 'sellAll', sit: '가격은 버티는데 프로그램 순매수가 매도로 돌아섰습니다.', look: LOOK.progTurn, why: '파동이 끝나는 신호입니다. 남은 절반도 정리합니다.', act: '[전량 매도]를 누르십시오.' });
          checks.partial = { gain: 2 };
          checks.exit = { at: 47, within: 5, early: true, label: '프로그램 매도 전환' };
        } else {
          st.segs.push({ from: R, to: R + 4, jump: true, pct: 8.6, tempo: 16, buy: 0.12, size: 0.8, prog: -6, bidMul: 0.4, status: 'VI 해제 · 차익 투매', why: '예상체결가가 밀린 채 풀리고 파란 대량 매도가 쏟아집니다.' },
            { from: R + 4, to: 200, pct: 4, tempo: 10, buy: 0.15, size: 0.5, prog: -4, bidMul: 0.5 });
          guides.push(
            { t: T + 0.25, target: 'book', sit: '내 종목이 상승 VI에 걸렸습니다. 2분 동안 단일가로 멈춥니다.', look: LOOK.myVi, why: 'VI 해제 순간은 양날의 검입니다. 거래가 폭발하지만 차익 물량도 함께 쏟아집니다.', act: '마우스를 호가창(매수·매도 칸)에 올려 두고 해제를 기다리십시오.' },
            { t: R + 0.5, target: 'trades', wait: 'sellAll', sit: 'VI가 풀리자마자 파란 대량 매도가 쏟아지고 가격이 밀립니다.', look: LOOK.afterDump, why: '해제 직후 차익 투매는 1초의 망설임도 비쌉니다. 매수가를 위협하면 바로 던집니다.', act: '[전량 매도]를 누르십시오.' });
          checks.exit = { at: R, within: 3, early: true, label: 'VI 해제 직후 투매' };
        }
        spec = { duration: up ? 70 : 45, clock: [{ from: 0, at: '09:35:12', scale: 1 }, { from: T, at: '09:35:20', scale: VI_SCALE }, { from: R, at: '09:37:12', scale: 1 }], trade: 'tgt', betWon: 2e7, startPosition: true, stocks: { tgt: st } };
      } else { // 돌파실패
        const T = 14, F = 30;
        const st = { name: n1, role: '주문 종목', prev: r.int(80, 200) * 100, startPct: 7.2, liqEok: 5, valueStart: 1300, progStart: 40, progQty: 300, segs: [
          { from: 0, to: T, pct: 9.2, tempo: 8, buy: 0.72, size: 0.3, prog: 1.5 },
          { from: T, to: 22, pct: 9.7, tempo: 12, buy: 0.82, size: 0.35, prog: 3, status: 'VI 가격 바로 아래', why: '프로그램 매수와 붉은 체결로 상승 VI 가격(+10%) 바로 아래까지 왔습니다.' },
          { from: 22, to: F, pct: 9.4, tempo: 6, buy: 0.4, size: 0.3, prog: -1, status: 'VI 앞에서 막힘', why: 'VI 가격 앞 매도 물량을 못 뚫고 매수세가 식습니다.' },
          { from: F, to: F + 3, pct: 8.2, tempo: 10, buy: 0.18, size: 0.4, prog: -4, bidMul: 0.6 }, { from: F + 3, to: 200, pct: 6.5, tempo: 10, buy: 0.18, size: 0.4, prog: -4, bidMul: 0.6, status: '안착 실패 · 밀림' }] };
        guides.push(
          { t: 3, target: 'book', sit: '주도 테마 종목이 프로그램 매수와 함께 상승 VI 가격(+10%)으로 올라갑니다.', look: LOOK.approach, why: 'VI 돌파는 눌림을 기다리는 매매가 아니라, 돈이 강하게 밀어 올릴 때 같이 타는 매매입니다. 아직은 거리가 있습니다.', act: '지켜보십시오.' },
          { t: T + 0.25, target: 'book', wait: 'buy', sit: 'VI 가격 바로 아래, 매도 잔량을 붉은 체결로 빠르게 먹고 있습니다.', look: LOOK.approach, why: 'VI 가격을 뚫기 직전이 1차 진입 자리입니다. 아직 뚫지 못했으니 1차 금액(500만 원)만 넣고, 강하게 뚫으면 그때 2차를 더합니다(불타기).', act: '[매수]를 누르십시오 (1차만).' },
          { t: F + 0.5, target: 'book', wait: 'sellAll', sit: 'VI를 뚫지 못하고 가격이 꺾여 매수가 아래로 내려갑니다.', look: LOOK.fail, why: 'VI에 안착하지 못하면 돌파 실패입니다. 뚫지 못했으므로 2차는 넣지 않습니다. 분할 진입이면 최대 −1~−2%, 풀비중이면 −0.5~−1%에서 바로 자릅니다.', act: '[전량 매도]로 손절하십시오.' });
        checks.entry = { from: T, to: T + 5, lateTo: T + 10 };
        checks.exit = { at: F, within: 3, label: 'VI 안착 실패' };
        spec = { duration: 50, clockStart: '09:30:10', clockScale: 1, trade: 'tgt', betWon: 5e6, stocks: { tgt: st } };
      }
      return { variantName: variant, guides: guides, checks: checks, spec: spec };
    },
  });

  // ---- 화면 지점 · 속생각 · 상황 설명 · 장세 연결 ----
  Object.assign(MT.lookMarks, {
    [LOOK.leadVi]: [[['lead:band', '1등주 상태 띠 — "VI 발동"'], ['lead:px', '1등주 등락률 (멈춤)']]],
    [LOOK.tgtRun]: [[['book:px', '2등주 등락률 — 아직 덜 올랐나'], ['trades:tempo', '2등주 체결 속도']]],
    [LOOK.viRelease]: [[['clock', 'VI 2분이 끝나는 시각'], ['lead:band', '1등주 VI 띠']]],
    [LOOK.myVi]: [[['book:band', '"VI 발동" 띠 — 2분 단일가'], ['clock', '해제까지 남은 시간']]],
    [LOOK.afterUp]: [[['trades:buytr', '붉은 체결이 이어지나'], ['prog:d5', '프로그램 ▲']]],
    [LOOK.afterDump]: [[['trades:selltr', '파란 대량 매도'], ['book:px', '등락률이 밀림']]],
    [LOOK.progTurn]: [[['prog:d5', '프로그램 순매수 ▼ 전환']], 'prog'],
    [LOOK.approach]: [[['book:asks', '위쪽 매도 잔량이 먹히는 속도'], ['book:px', '등락률 +9%대 — VI 가격 바로 아래']]],
    [LOOK.fail]: [[['book:px', '등락률이 꺾임'], ['pos:pl', '매수가 아래로 — 내 손익']], 'pnl'],
  });
  MT.thinkFlow.vi = [
    ['VI 가격을 미리 알고 있나? (호가창에 상승·하락 VI 가격 표시)', '다가가는 속도를 본다', '먼저 VI 가격부터 띄운다'],
    ['1등주 VI 발동 순간 2등주가 아직 덜 올랐나?', '2등주를 사고 해제 직전까지 나눠 판다', '이미 튀었으면 추격하지 않는다'],
    ['내 종목 VI 해제: 매수세가 이어지나?', '갭상승 파동을 나눠 판다', '투매·예상체결가 밀림이면 즉시 던진다'],
    ['VI 돌파를 노렸는데 안착했나?', '불타기', '풀비중 −0.5~−1% · 분할 −1~−2%에서 손절'],
  ];
  MT.thinkMap.vi = {
    [LOOK.leadVi]: '대장이 멈췄다 → 못 산 돈은 어디로? → 덜 오른 2등주. 단 이미 튀었으면 늦었다.',
    [LOOK.tgtRun]: '2등주는 아직 +11% → VI가 걸리기 전엔 예측 매수 금지.',
    [LOOK.viRelease]: '해제 순간 대장이 밀리면 2등주는 더 밀린다 → 그 전에 나온다.',
    [LOOK.myVi]: '지금은 방향을 모른다 → 해제 순간 위면 나눠 팔고, 아래면 바로 던진다.',
    [LOOK.afterUp]: '붉은 체결 + 프로그램 ▲ → 파동이 살아 있다 → 다 팔지 말고 절반씩.',
    [LOOK.afterDump]: '해제 직후 파란 폭탄 → 1초 망설이면 더 싸게 판다 → 지금 던진다.',
    [LOOK.progTurn]: '프로그램이 먼저 던진다 → 가격이 버틸 때 나머지를 정리.',
    [LOOK.approach]: '돈이 VI 가격을 향해 밀고 있나? → 뚫기 직전 1차, 뚫으면 불타기.',
    [LOOK.fail]: 'VI를 못 뚫었다 → 돌파 실패 → 손절선 안에서 바로 자른다.',
    [LOOK.pos]: '수익이 났다 → 절반 먼저 챙기면 나머지는 편하게 신호를 기다린다.',
  };
  MT.pickStory.vi = [
    ['장 시작 전', '호가창에 상승·하락 VI 가격 표시 켜기', 'VI로 직행할지, 앞에서 꺾일지 미리 계산하려고'],
    ['09:00~10:00', '오늘 주도 테마의 1등주·2등주를 나란히 띄움', '대장주 VI가 2등주 발사 신호라서'],
    ['VI 직전', '프로그램 순매수 + 붉은 체결로 VI 가격에 다가가는 종목', '뒤늦은 VI(재료 없는 가벼운 종목 +25% 뒤)는 제외'],
  ];
  MT.variantInfo.vi = {
    '대장VI': ['수익', '1등주 상승 VI 발동 → 덜 오른 2등주 매수 → 해제 직전 정리'],
    '해제상승': ['수익', '보유 종목 VI 해제 뒤 갭상승 → 절반 익절 → 프로그램 매도에 정리'],
    '해제투매': ['손절', '보유 종목 VI 해제 직후 차익 투매 → 즉시 전량 매도'],
    '돌파실패': ['손절', 'VI 가격 앞에서 막혀 안착 실패 → 손절선 안에서 청산'],
  };
  if (MT.marketGuide && MT.marketGuide[0] && MT.marketGuide[0][2].indexOf('vi') < 0) MT.marketGuide[0][2].push('vi');
})(typeof window !== 'undefined' ? window : globalThis);
