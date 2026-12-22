/* 리노 과정 — 움직이는 훈련 ④~⑥: 종가베팅 다음 날(리듬 일치·불일치·재료 노출일·미국 선물 급락) /
   시가갭(가는 갭·죽는 갭·지수 하락 속 디커플링) / 대장주 출현 때 후발주 (교육자료 5장·6-2).
   종가베팅은 목표의 30~50%만 들고 시작(startWon), 나머지는 다음 날 리듬을 보고 (betWon). 종목 이름은 지어낸 것. */
(function (root) {
  const MT = root.MT;
  const L = MT.leeno;
  const SC = L.scenarios = L.scenarios || [];
  const MA = [{ period: 12, color: '#f59e0b', label: '단기 이평' }];
  const LOOK = Object.assign(L.LOOK, {
    openLine: '차트의 시가 점선과 시초가 체결 속도',
    rhythmUp: '시가 점선 위로 돌파 + 거래량·붉은 체결 폭발',
    rhythmDown: '시가 부근 깔짝 → 거래량 없이 시가 아래로',
    newsDay: '보유 종목 설명줄 — 오늘이 호재 발표일 · 시초 갭 상승',
    futDrop: '위쪽 해외 선물 카드 급락',
    support: '갭 뒤 밀렸지만 분봉 저점이 같은 자리에서 받침 (지지선)',
    supBreak: '지지선 위 저항을 거래량과 함께 돌파',
    lowBreak: '저점을 두 번째로 깨며 매물만 쌓임',
    decouple: '지수 카드는 계속 빠지는데 내 종목은 보합에서 저점을 높임',
    idxEase: '지수 하락이 멈추고 내 종목이 시가를 뚫으며 체결 급증',
    rival: '위쪽 같은 섹터 종목이 거래대금·등락률을 압도하며 급등',
    progOut: '프로그램 순매수 칸이 ▼로 바뀜',
  });
  const pickName = (r) => r.pick(L.names);

  // ---------- ④ 종가베팅 다음 날 ----------
  SC.push({
    id: 'l-jongga', title: '종가베팅 다음 날 시초가', chapter: '5장', lesson: 'R9',
    summary: '어제 종가에 목표의 30~50%만 담아 두었습니다. 리듬이 맞으면 남긴 비중으로 불타기, 안 맞으면 추가 매수 없이 그 물량만 자르고, 재료 노출일 갭 상승은 전량 익절, 미국 선물 급락이면 오늘 종베는 쉽니다.',
    scene: '전날 오후장 저점 안전 구간에서 목표 물량 일부만 종가베팅해 둔 가상 종목입니다 (마지막 상황은 오늘 오후 종베 준비 중).',
    layout: '맨 위 차트(시가 점선 · 단기 이평) · 호가창 · 체결창 (해외 선물 카드가 나오는 판도 있음)',
    variants: ['리듬일치', '리듬불일치', '재료노출일', '미선물급락'],
    watch: [['비중 30~50%', '나머지 50~70%는 다음 날 시초가 리듬을 보고'], ['리듬 일치', '시가 돌파 + 거래량 폭발 → 불타기 후 고점 분할 익절'], ['리듬 불일치', '시가 부근 깔짝 → 거래량 없이 흘러내림 → 추가 매수 금지·즉시 손절'], ['재료 노출일 · 미국 선물', '갭 상승은 전량 익절 · 선물 급락이면 오버나이트 축소']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = MT.pickVariant(r, this.variants, v);
      const guides = [], checks = {};
      const prev = r.int(50, 140) * 100;
      if (variant === '미선물급락') {
        const fut = { name: '나스닥100 선물', role: '해외 선물 · 보기', prev: 20000, startPct: 0.2, liqEok: 50, display: 'summary', segs: [
          { from: 0, to: 10, pct: 0.1, tempo: 2, buy: 0.5, size: 1, noise: 0, status: '보합' },
          { from: 10, to: 13.75, pct: -1.6, tempo: 8, buy: 0.18, size: 2, noise: 0, status: '급락', why: '장 마감 직전 해외 선물이 급락합니다.' },
          { from: 13.75, to: 200, pct: -1.9, tempo: 5, buy: 0.25, size: 1.5, noise: 0, status: '약세 지속' }] };
        const st = { name: pickName(r), role: '오늘 종가베팅 후보 (저점 안전 구간)', prev, startPct: 1.2, liqEok: 2.2, valueStart: 300, progStart: 6, maOverlay: MA, segs: [
          { from: 0, to: 200, pct: 1.8, tempo: 4, buy: 0.58, size: 0.04, prog: 0.6, askMul: 2.2, bidMul: 1, noise: 0.5, status: '양봉 유지 · 회전율 양호' }] };
        guides.push({ t: 3, target: 'chart', sit: '14:52, 저점 안전 구간의 양봉 종목입니다. 종가베팅을 검토합니다.', look: LOOK.openLine, why: '차트만 보면 종베 후보입니다. 그래도 오버나이트는 밤사이 해외 시장을 함께 봅니다.', act: '위쪽 해외 선물 카드를 같이 보십시오.' },
          { t: 14, target: 'lead', sit: '나스닥100 선물이 −1.5% 넘게 급락합니다.', look: LOOK.futDrop, why: '미국 선물이 급락하면 다음 날 갭하락에 대비해 오버나이트를 줄입니다. 신규 종가베팅은 하지 않습니다.', act: '사지 않고 넘어갑니다.' });
        checks.noEntry = true;
        checks.noEntryOk = '미국 선물 급락을 보고 오늘 종가베팅을 쉬었습니다.';
        checks.noEntryBad = '해외 선물이 급락하는데 종가베팅을 했습니다. 밤사이 위험은 차트 밖에서 옵니다.';
        return { variantName: variant, guides, checks,
          spec: { duration: 36, clockStart: '14:50:00', clockScale: 40, trade: 'tgt', betWon: 1.2e7, chartFirst: true, stocks: { fut, tgt: st } } };
      }
      const gap = variant === '재료노출일' ? 5.5 : 2.0;
      const st = { name: pickName(r), role: variant === '재료노출일' ? '어제 종베 20% 보유 · 오늘 호재 발표일' : '어제 종베 40% 보유', prev, startPct: gap, openPx: MT.roundTick(prev * (1 + gap / 100)), liqEok: 2.5, valueStart: 150, progStart: 6, maOverlay: MA, segs: [] };
      let dur = 50, startWon = 1.2e7;
      if (variant === '리듬일치') {
        const T = 8, X = 30;
        st.segs.push({ from: 0, to: T, pct: 2.3, tempo: 5, buy: 0.6, size: 0.05, prog: 0.8, askMul: 2, bidMul: 1, status: '시초가 형성' },
          { from: T, to: 28, pct: 7.6, tempo: 14, buy: 0.88, size: 0.1, prog: 3, askMul: 2.8, bidMul: 0.9, status: '시가 돌파 · 거래량 폭발', why: '시가를 뚫고 거래량이 터집니다.' },
          { from: 28, to: X, pct: 7.7, tempo: 6, buy: 0.45, size: 0.07, prog: 0 },
          { from: X, to: 200, pct: 5.0, tempo: 8, buy: 0.22, size: 0.08, prog: -3, askMul: 0.9, bidMul: 2.2, status: '고점 차익 매물' });
        guides.push({ t: 1.5, target: 'pos', sit: '어제 목표의 40%만 종가베팅해 두었습니다. 나머지 60%는 시초가 리듬을 보고 정합니다.', look: LOOK.openLine, why: '종가베팅은 30~50%만 먼저 담고 다음 날 시초 거래량으로 리듬을 확인합니다.', act: '시가 점선과 체결을 보십시오.' },
          { t: T + 0.4, target: 'chart', wait: 'buy', sit: '시가를 강하게 돌파하며 거래량과 붉은 체결이 폭발합니다.', look: LOOK.rhythmUp, why: '시나리오대로 리듬이 맞았습니다. 남겨 둔 비중으로 시초가 추가 매수(불타기)합니다.', act: '[매수]로 남은 비중을 싣으십시오.' },
          MT.halfGuide(2.5, ' 고점 부근에서 나눠 팝니다.'),
          { t: X + 0.3, target: 'prog', wait: 'sellAll', sit: '고점에서 프로그램이 매도로 돌아섭니다.', look: LOOK.progOut, why: '단기 슈팅이 마무리됩니다. 남은 물량을 정리합니다.', act: '[전량 매도]를 누르십시오.' });
        checks.entry = { from: T, to: T + 6, lateTo: T + 12, earlyText: '시가 돌파를 확인하기 전에 남은 비중을 실었습니다.' };
        checks.partial = { gain: 2.5 };
        checks.exit = { at: X, within: 5, early: true, label: '고점 프로그램 매도 전환' };
      } else if (variant === '리듬불일치') {
        st.segs.push({ from: 0, to: 10, pct: 1.7, tempo: 2, buy: 0.42, size: 0.03, prog: -0.3, askMul: 1, bidMul: 2.3, noise: 0.4, status: '시가 부근 거래량 부진' },
          { from: 10, to: 200, pct: -2.6, tempo: 5, buy: 0.2, size: 0.05, prog: -2, askMul: 0.8, bidMul: 2.5, status: '시가 이탈 · 흘러내림', why: '거래량 없이 시가 아래로 흘러내립니다.' });
        guides.push({ t: 3, target: 'trades', sit: '시가 부근에서 거래량 없이 깔짝대고 매수 잔량만 두껍습니다.', look: LOOK.openLine, why: '리듬 불일치 조짐입니다. 절대 추가 매수(물타기)하지 않습니다.', act: '시가 이탈 때 자를 준비를 하십시오.' },
          { when: (sim) => sim.t > 8 && sim.target().price < sim.target().openPx, target: 'chart', wait: 'sellAll', sit: '거래량 없이 시가 아래로 흘러내립니다. 리듬 불일치입니다.', look: LOOK.rhythmDown, why: '전일 40% 물량만 깔끔하게 자릅니다. 충분히 눌린 뒤 다시 고점을 뚫는 진짜 관성이 나오면 그때 재진입합니다.', act: '[전량 매도]로 손절하십시오.' });
        checks.exit = { when: 'belowOpen', after: 8, within: 4, label: '리듬 불일치 · 시가 이탈' };
        checks.adds = { min: 0, max: 0, ok: '추가 매수 없이 전일 물량만 정리했습니다.', high: '리듬이 안 맞는데 추가 매수했습니다. 불일치에서의 물타기는 손실을 두 배로 키웁니다.' };
        dur = 45;
      } else { // 재료노출일
        startWon = 0.6e7;
        st.segs.push({ from: 0, to: 5, pct: 6.6, tempo: 12, buy: 0.75, size: 0.08, prog: 1.5, askMul: 1.6, bidMul: 1, status: '호재 발표 · 갭 상승' },
          { from: 5, to: 8, pct: 6.4, tempo: 8, buy: 0.4, size: 0.07, prog: -0.5 },
          { from: 8, to: 200, pct: 1.2, tempo: 10, buy: 0.18, size: 0.09, prog: -3.5, askMul: 0.8, bidMul: 2.4, status: '재료 소멸 · 급락', why: '뉴스가 나오자 차익 매물이 쏟아집니다.' });
        guides.push({ t: 1.2, target: 'pos', wait: 'sellAll', sit: '오늘이 호재 발표일입니다. 시초가가 +5% 넘게 갭 상승했습니다.', look: LOOK.newsDay, why: '재료 노출일은 차트가 완벽해도 갭 상승 때 미련 없이 전량 실현합니다. "뉴스 나왔으니 더 간다"가 가장 흔한 착각입니다.', act: '[전량 매도]를 누르십시오.' });
        checks.exit = { at: 6, within: 6, early: true, label: '재료 노출 갭 상승' };
        checks.adds = { min: 0, max: 0, ok: '재료 노출일에 추가로 사지 않고 전일 물량만 정리했습니다.', high: '재료 노출일에 추가로 샀습니다. 재료가 나오면 소멸 급락이 잦습니다.' };
        dur = 36;
      }
      return { variantName: variant, guides, checks,
        spec: { duration: dur, clockStart: '09:00:00', clockScale: 2, trade: 'tgt', betWon: 1.8e7, startWon, startPosition: true, chartFirst: true, stocks: { tgt: st } } };
    },
  });

  // ---------- ⑤ 시가갭 · 디커플링 ----------
  SC.push({
    id: 'l-gap', title: '가는 갭 · 죽는 갭 · 디커플링', chapter: '5장', lesson: 'R10',
    summary: '갭 상승 자체를 쫓지 않고, 밀린 뒤 지지선을 만드는지(가는 갭)·저점을 거듭 깨는지(죽는 갭)로 가릅니다. 지수가 빠지는 날 혼자 버티는 종목은 지수 압력이 풀릴 때 먼저 튑니다.',
    scene: '장 초반 가상 종목입니다. 지지선·저항선 점선과 (디커플링 판에서는) 위쪽 지수 카드를 함께 봅니다.',
    layout: '맨 위 차트(지지·저항 점선 · 단기 이평) · 호가창 · 체결창 (지수 카드)',
    variants: ['가는갭', '죽는갭', '디커플링'],
    watch: [['갭 직후', '첫 1분 추격 금지 — 밀린 뒤를 본다'], ['지지선', '같은 자리에서 저점이 받쳐지고 주포가 갭 물량을 안 판다'], ['저점 이탈', '두 번 이상 깨면 죽는 갭 — 물타기 금지'], ['디커플링', '지수가 빠질 때 보합에서 저점을 높이는가']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = MT.pickVariant(r, this.variants, v);
      const guides = [], checks = {};
      const prev = r.int(40, 150) * 100;
      const px = (p) => MT.roundTick(prev * (1 + p / 100));
      if (variant === '가는갭') {
        const T = 18, X = 42;
        const st = { name: pickName(r), role: '주문 종목', prev, startPct: 5.2, openPx: px(5.2), liqEok: 2.4, valueStart: 380, progStart: 10, maOverlay: MA,
          lines: [{ price: px(3.0), color: '#16a34a', label: '지지선' }, { price: px(4.6), color: '#c77d00', label: '저항' }], segs: [
            { from: 0, to: 7, pct: 3.2, tempo: 8, buy: 0.35, size: 0.06, prog: -0.5, askMul: 1.4, bidMul: 1.2, status: '갭 뒤 밀림' },
            { from: 7, to: T, pct: 3.6, tempo: 4, buy: 0.6, size: 0.04, prog: 0.8, askMul: 2.4, bidMul: 1, noise: 0.4, status: '지지선 다지기', why: '같은 자리에서 저점이 받쳐지고 매도 우위 배열이 유지됩니다.' },
            { from: T, to: 26, pct: 4.4, tempo: 6, buy: 0.66, size: 0.05, prog: 1.2, askMul: 2.4, bidMul: 1 },
            { from: 26, to: 40, pct: 9.0, tempo: 13, buy: 0.86, size: 0.09, prog: 2.8, askMul: 2.6, bidMul: 0.9, status: '저항 돌파 · 관성 슈팅' },
            { from: 40, to: X, pct: 8.8, tempo: 5, buy: 0.45, size: 0.06, prog: 0 },
            { from: X, to: 200, pct: 6.8, tempo: 8, buy: 0.22, size: 0.07, prog: -3, askMul: 0.9, bidMul: 2.2, status: '프로그램 매도 전환' }] };
        guides.push({ t: 2, target: 'chart', sit: '+5% 갭으로 출발해 밀리고 있습니다.', look: LOOK.openLine, why: '갭 상승 직후 추격하지 않습니다. 밀린 뒤 지지선을 만드는지 봅니다.', act: '지켜보십시오.' },
          { t: T + 0.3, target: 'chart', wait: 'buy', sit: '같은 자리에서 저점이 두 번 받쳐졌고, 호가는 매도 우위 · 프로그램 ▲입니다.', look: LOOK.support, why: '가는 갭입니다. 지지선을 확인했으니 분할 진입하고, 손절선은 지지선 아래입니다.', act: '[매수]를 누르십시오.' },
          MT.halfGuide(2, ' 저항을 뚫고 관성이 붙었습니다.'),
          { t: X + 0.3, target: 'prog', wait: 'sellAll', sit: '슈팅이 멈추고 프로그램이 매도로 돌아섭니다.', look: LOOK.progOut, why: '관성 파동이 끝났습니다. 남은 물량을 정리합니다.', act: '[전량 매도]를 누르십시오.' });
        checks.entry = { from: T, to: T + 5, lateTo: T + 10, earlyText: '갭 직후(지지선 확인 전)에 추격했습니다.' };
        checks.partial = { gain: 2 };
        checks.exit = { at: X, within: 5, early: true, label: '프로그램 매도 전환' };
        return { variantName: variant, guides, checks, spec: { duration: 60, clockStart: '09:00:30', clockScale: 3, trade: 'tgt', betWon: 1.5e7, chartFirst: true, stocks: { tgt: st } } };
      }
      if (variant === '죽는갭') {
        const st = { name: pickName(r), role: '주문 종목', prev, startPct: 6.0, openPx: px(6.0), liqEok: 2.4, valueStart: 380, progStart: 10, maOverlay: MA, segs: [
          { from: 0, to: 8, pct: 3.6, tempo: 9, buy: 0.3, size: 0.06, prog: -1.5, askMul: 1, bidMul: 1.6, status: '갭 뒤 급히 밀림' },
          { from: 8, to: 14, pct: 4.6, tempo: 4, buy: 0.55, size: 0.04, prog: 0, status: '반등 시늉' },
          { from: 14, to: 22, pct: 2.6, tempo: 7, buy: 0.25, size: 0.06, prog: -2, bidMul: 1.8, status: '저점 1차 이탈' },
          { from: 22, to: 27, pct: 3.2, tempo: 3, buy: 0.5, size: 0.04, prog: -0.3 },
          { from: 27, to: 200, pct: -0.6, tempo: 8, buy: 0.2, size: 0.06, prog: -3, bidMul: 1.6, status: '저점 2차 이탈 · 매물 누적', why: '저점을 다시 깨며 매물만 쌓입니다.' }] };
        guides.push({ t: 11, target: 'chart', sit: '+6% 갭 뒤 밀렸다가 살짝 반등합니다.', look: LOOK.openLine, why: '반등 시늉만으로는 지지선이 아닙니다. "갭 떴던 종목이니 오르겠지"로 사지 않습니다.', act: '지켜보십시오.' },
          { t: 29, target: 'chart', sit: '저점을 두 번째로 깨며 매물만 쌓입니다.', look: LOOK.lowBreak, why: '죽는 갭입니다. 진입하지 않고, 들고 있었다면 반등 때 팔거나 바로 자릅니다. 물타기는 금지입니다.', act: '그대로 관망합니다.' });
        checks.noEntry = true;
        checks.noEntryOk = '지지선을 만들지 못하고 저점을 거듭 깬 죽는 갭에 들어가지 않았습니다.';
        checks.noEntryBad = '지지선 없이 저점을 깨는 죽는 갭에 샀습니다. 갭 자체는 진입 근거가 아닙니다.';
        return { variantName: variant, guides, checks, spec: { duration: 44, clockStart: '09:00:30', clockScale: 3, trade: 'tgt', betWon: 1.5e7, chartFirst: true, stocks: { tgt: st } } };
      }
      // 디커플링
      const T = 24, X = 42;
      const idx = { name: '코스피 지수', role: '지수 · 보기', prev: 2600, startPct: -0.4, liqEok: 50, display: 'summary', segs: [
        { from: 0, to: T, pct: -1.3, tempo: 4, buy: 0.3, size: 1, noise: 0, status: '계속 흘러내림' },
        { from: T, to: 200, pct: -1.0, tempo: 3, buy: 0.55, size: 1, noise: 0, status: '하락 멈춤 · 소폭 반등' }] };
      const st = { name: pickName(r), role: '주문 종목', prev, startPct: 0.2, openPx: px(0.5), liqEok: 2.2, valueStart: 260, progStart: 4, maOverlay: MA, segs: [
        { from: 0, to: T, pct: 0.4, tempo: 3, buy: 0.58, size: 0.04, prog: 0.5, askMul: 2.3, bidMul: 1, noise: 0.4, status: '보합 · 저점 높이며 시가 매물 소화', why: '지수가 빠지는데 저점을 높이며 버팁니다.' },
        { from: T, to: 38, pct: 4.6, tempo: 12, buy: 0.85, size: 0.07, prog: 2.4, askMul: 2.6, bidMul: 0.9, status: '시가 돌파 · 먼저 튐' },
        { from: 38, to: X, pct: 4.4, tempo: 5, buy: 0.45, size: 0.05, prog: 0 },
        { from: X, to: 200, pct: 2.8, tempo: 7, buy: 0.22, size: 0.06, prog: -2.5, askMul: 0.9, bidMul: 2.1, status: '프로그램 매도 전환' }] };
      guides.push({ t: 6, target: 'lead', sit: '코스피가 계속 흘러내리는데, 이 종목은 보합에서 저점을 높이며 시가 매물을 소화합니다.', look: LOOK.decouple, why: '디커플링입니다. 지수와 같이 빠지는 종목(커플링)은 보류하고, 버티는 종목을 추적합니다. 아직 사지 않습니다 — 지수 압력이 풀리는 순간을 기다립니다.', act: '지수 카드를 보며 기다리십시오.' },
        { t: T + 0.4, target: 'chart', wait: 'buy', sit: '지수 하락이 멈추자 이 종목이 시가를 뚫고 붉은 체결이 급증합니다.', look: LOOK.idxEase, why: '지수 압력이 살짝만 풀려도 버티던 종목이 가장 먼저 튑니다. 최우선 공략 자리입니다.', act: '[매수]를 누르십시오.' },
        MT.halfGuide(1.5, ' 먼저 튄 종목답게 탄력이 좋습니다.'),
        { t: X + 0.3, target: 'prog', wait: 'sellAll', sit: '프로그램이 매도로 돌아섭니다.', look: LOOK.progOut, why: '첫 탄력이 끝났습니다. 남은 물량을 정리합니다.', act: '[전량 매도]를 누르십시오.' });
      checks.entry = { from: T, to: T + 5, lateTo: T + 10, earlyText: '지수 압력이 풀리기 전에 미리 샀습니다.' };
      checks.partial = { gain: 1.5 };
      checks.exit = { at: X, within: 5, early: true, label: '프로그램 매도 전환' };
      return { variantName: variant, guides, checks, spec: { duration: 58, clockStart: '10:05:00', clockScale: 5, trade: 'tgt', betWon: 1.5e7, chartFirst: true, stocks: { idx, tgt: st } } };
    },
  });

  // ---------- ⑥ 대장주 출현 때 후발주 ----------
  SC.push({
    id: 'l-leader', title: '대장주 출현 — 후발주 정리', chapter: '5장', lesson: 'R9',
    summary: '바닥이 좋아 어제 종가베팅한 후발주라도, 오늘 같은 섹터에 더 강한 대장주가 나오면 탄력이 급감합니다. 시초 반등 때 일찍 정리합니다.',
    scene: '어제 종가베팅한 후발주를 들고 시작합니다. 위쪽 카드는 같은 섹터의 다른 종목입니다.',
    layout: '위 카드 = 같은 섹터 종목 · 맨 위 차트(단기 이평) · 호가창 = 내 보유 후발주',
    variants: ['대장주출현'],
    watch: [['같은 섹터', '거래대금·등락률을 압도하는 새 대장이 나왔나'], ['내 종목', '시초 반등의 힘'], ['대응', '시초 반등 때 조기 청산']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = MT.pickVariant(r, this.variants, v);
      const prev = r.int(40, 120) * 100;
      const names = MT.sceneGen.shuffle(r, L.names);
      const riv = { name: names[0], role: '같은 섹터 · 보기', prev: r.int(60, 200) * 100, startPct: 6, liqEok: 6, display: 'summary', valueStart: 900, progStart: 30, segs: [
        { from: 0, to: 8, pct: 11, tempo: 14, buy: 0.85, size: 0.3, prog: 4, noise: 0, status: '거래대금 폭발 · 급등' },
        { from: 8, to: 200, pct: 15.5, tempo: 12, buy: 0.8, size: 0.3, prog: 3, noise: 0, status: '섹터 1위' }] };
      const st = { name: names[1], role: '어제 종베 후발주 보유', prev, startPct: 1.8, openPx: MT.roundTick(prev * 1.018), liqEok: 2, valueStart: 160, progStart: 4, maOverlay: MA, segs: [
        { from: 0, to: 7, pct: 3.0, tempo: 5, buy: 0.62, size: 0.04, prog: 0.6, status: '시초 반등' },
        { from: 7, to: 10, pct: 3.1, tempo: 3, buy: 0.45, size: 0.03, prog: 0 },
        { from: 10, to: 200, pct: -0.8, tempo: 5, buy: 0.22, size: 0.04, prog: -1.5, askMul: 0.9, bidMul: 2, status: '탄력 급감 · 흘러내림', why: '섹터 돈이 새 대장으로 몰립니다.' }] };
      const guides = [
        { t: 3, target: 'lead', sit: '같은 섹터의 다른 종목이 거래대금을 터뜨리며 순식간에 +8% 가까이 치고 나갑니다.', look: LOOK.rival, why: '더 강한 대장주가 나오면 후발주는 탄력이 급감합니다. 내 종목 차트 바닥이 좋아도 마찬가지입니다.', act: '내 종목의 시초 반등을 보십시오.' },
        { t: 7.3, target: 'chart', wait: 'sellAll', sit: '내 종목이 시초 반등으로 +3%까지 올라왔지만 힘이 약해집니다.', look: LOOK.openLine, why: '대장주 원칙 — 시초 반등 때 일찍 정리합니다. "바닥이 좋으니 따라가겠지"가 함정입니다.', act: '[전량 매도]를 누르십시오.' }];
      return { variantName: variant, guides, checks: { exit: { at: 8, within: 5, early: true, label: '대장주 출현 · 시초 반등' } },
        spec: { duration: 36, clockStart: '09:00:20', clockScale: 2, trade: 'tgt', betWon: 1.5e7, startPosition: true, chartFirst: true, stocks: { lead: riv, tgt: st } } };
    },
  });

  Object.assign(MT.lookMarks, {
    [LOOK.openLine]: [[['chart', '시가 점선'], ['trades:tempo', '시초가 체결 속도']]],
    [LOOK.rhythmUp]: [[['chart', '시가 점선 위로 돌파'], ['trades:tempo', '거래량·체결 폭발']]],
    [LOOK.rhythmDown]: [[['chart', '시가 점선 아래로'], ['trades:tempo', '거래량 없음'], ['pos:pl', '작을 때 자른다']], 'pnl'],
    [LOOK.newsDay]: [[['pos:pl', '어제 종베 물량 — 갭 수익'], ['chart', '시초 갭 상승']], 'pnl'],
    [LOOK.futDrop]: [[['cards:card-fut', '해외 선물 급락']]],
    [LOOK.support]: [[['chart', '지지선에서 저점이 받쳐짐'], ['book:sumask', '매도 우위 유지'], ['prog:d5', '프로그램 ▲']]],
    [LOOK.supBreak]: [[['chart', '저항 돌파'], ['trades:tempo', '체결 급증']]],
    [LOOK.lowBreak]: [[['chart', '저점 두 번째 이탈'], ['prog:d5', '프로그램 ▼']]],
    [LOOK.decouple]: [[['cards:card-idx', '지수는 계속 하락'], ['chart', '내 종목은 저점을 높임']]],
    [LOOK.idxEase]: [[['cards:card-idx', '지수 하락 멈춤'], ['chart', '시가 돌파'], ['trades:tempo', '체결 급증']]],
    [LOOK.rival]: [[['cards:card-lead', '같은 섹터 새 대장 급등'], ['chart', '내 종목 반등의 힘']]],
    [LOOK.progOut]: [[['prog:d5', '프로그램 순매수 ▼ 전환']], 'prog'],
  });
  Object.assign(MT.thinkFlow, {
    'l-jongga': [['해외 선물이 급락했나?', '오늘 종베 쉼 · 보유분 축소', '종베 30~50%만'], ['오늘이 재료 노출일인가?', '갭 상승에 전량 익절', '시초가 리듬을 본다'], ['시가 돌파 + 거래량 폭발인가?', '남긴 비중 불타기 → 분할 익절', '추가 매수 금지 · 시가 이탈 손절']],
    'l-gap': [['갭 직후인가?', '추격하지 않고 밀린 뒤를 본다', '—'], ['같은 자리에서 저점이 받쳐지나?', '가는 갭 — 지지 확인 후 분할 진입', '저점을 거듭 깨면 죽는 갭 — 진입 금지'], ['지수가 빠지는데 버티나?', '디커플링 — 지수 압력이 풀릴 때 공략', '커플링 — 보류']],
    'l-leader': [['같은 섹터에 더 강한 대장이 나왔나?', '후발주는 시초 반등 때 조기 청산', '내 시나리오대로 대응']],
  });
  Object.assign(MT.thinkMap, {
    'l-jongga': { [LOOK.rhythmUp]: '리듬이 맞았다 → 남긴 비중을 싣는다.', [LOOK.rhythmDown]: '리듬이 안 맞는다 → 더 사지 않고 그 물량만 자른다.', [LOOK.newsDay]: '뉴스가 나왔다 → 재료 소멸 전에 판다.', [LOOK.futDrop]: '밤사이 위험이 커졌다 → 오늘 종베는 쉰다.' },
    'l-gap': { [LOOK.support]: '같은 자리에서 받친다 → 가는 갭 → 지지선 아래 손절로 산다.', [LOOK.lowBreak]: '저점을 또 깼다 → 죽는 갭 → 안 산다.', [LOOK.decouple]: '지수가 빠져도 버틴다 → 압력이 풀리면 먼저 튄다.', [LOOK.idxEase]: '지수가 멈췄다 → 지금 탄다.' },
    'l-leader': { [LOOK.rival]: '돈이 새 대장으로 간다 → 내 후발주는 힘이 빠진다 → 반등 때 정리.' },
  });
  Object.assign(MT.variantInfo, {
    'l-jongga': { '리듬일치': ['수익', '종베 40% 보유 → 시가 돌파·거래량 폭발에 불타기 → 분할 익절'], '리듬불일치': ['손절', '시가 부근 깔짝 → 거래량 없이 시가 이탈 → 추가 매수 없이 손절'], '재료노출일': ['수익', '호재 발표일 갭 상승 → 미련 없이 전량 익절'], '미선물급락': ['관망', '14:50 종베 후보 · 나스닥 선물 급락 → 오늘 종베 쉼'] },
    'l-gap': { '가는갭': ['수익', '갭 뒤 밀림 → 지지선 확인 매수 → 저항 돌파 슈팅 익절'], '죽는갭': ['관망', '갭 뒤 반등 실패 · 저점 두 번 이탈 → 사지 않음'], '디커플링': ['수익', '지수 하락 속 보합 버팀 → 지수 압력 완화 때 매수'] },
    'l-leader': { '대장주출현': ['손절', '같은 섹터 새 대장 급등 → 후발주 시초 반등 때 조기 청산'] },
  });
})(typeof window !== 'undefined' ? window : globalThis);
