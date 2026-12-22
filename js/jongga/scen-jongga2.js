/* 종가 베팅 새 상황 (v27): 밤사이 호재로 갭상승했는데 개장 뒤 프로그램이 파는 날. 배우기 C18 "좋은 뉴스보다 프로그램"의 실시간 연습.
   scen-day-extra3.js 뒤, tail.js 앞에 읽는다. */
(function (root) {
  const MT = root.MT;
  const sc = MT.scenarioById('jongga');
  if (!sc) return;
  const NAME = '호재갭인데프로그램매도', FLIP = 56;
  const LOOK = {
    gap: '차트의 새 시가 점선과 밤사이 뉴스 (호재 갭)',
    flip: '프로그램 순매수 ▼ 전환과 시가 점선 이탈 (호재인데 매도)',
    after: '정리한 뒤 더 밀리는 가격 (호재인데 매도)',
  };
  const orig = sc.build.bind(sc);
  sc.variants.push(NAME);
  MT.variantInfo.jongga[NAME] = ['손절', '밤사이 호재로 갭상승 → 개장 뒤 프로그램 매도 전환 · 시가 이탈 → 뉴스를 믿지 않고 바로 정리'];
  sc.build = function (seed, v) {
    const r = MT.rng(seed), picked = MT.pickVariant(r, sc.variants, v);
    if (picked !== NAME) return orig(seed, picked);
    const [n1] = MT.scenNames(r), prev = r.int(9000, 9900), high = MT.roundTick(prev * 1.085);
    const nas = { name: '나스닥100 선물', role: '미국 · 보기', prev: 21000, startPct: 0.3, liqEok: 50, display: 'summary', segs: [
      { from: 0, to: 50, pct: 0.4, tempo: 2, buy: 0.55, size: 1, noise: 0, status: '안정' },
      { from: 50, to: 51, jump: true, pct: 1.4, tempo: 1, buy: 0.55, size: 1, noise: 0, status: '밤사이 강세 마감' },
      { from: 51, to: 200, pct: 1.5, tempo: 1, buy: 0.55, size: 1, noise: 0, status: '밤사이 강세 마감' }] };
    const st = { name: n1, role: '주문 종목', prev: prev, startPct: 6.2, liqEok: 2.4, valueStart: 420, progStart: 46, progQty: 400,
      lines: [{ price: high, label: '52주 신고가', color: '#c77d00' }], segs: [
        { from: 0, to: 14, pct: 6.7, tempo: 5, buy: 0.62, size: 0.05, prog: 1.2, status: '52주 신고가 아래 고가권' },
        { from: 14, to: 30, pct: 7.0, tempo: 4, buy: 0.6, size: 0.05, prog: 1 },
        { from: 30, to: 50, auction: true, pct: 7.1, prog: 0.6, status: '동시호가 통과' },
        { from: 50, to: 51, newDay: true, jump: true, pct: 8.3, auction: true, noise: 0, status: '다음 날 시초가 · 밤사이 호재', why: '밤사이 미국의 같은 업종 대형주가 8% 올라 갭상승으로 시작했습니다.' },
        { from: 51, to: 54, pct: 8.8, tempo: 9, buy: 0.62, size: 0.06, prog: 0.8, noise: 0, status: '뉴스를 본 개인 매수' },
        { from: 54, to: FLIP, pct: 8.0, tempo: 9, buy: 0.3, size: 0.08, prog: -4, noise: 0, status: '프로그램 매도 전환', why: '호재는 그대로인데 외국인·프로그램이 이 매수에 대고 팝니다.' },
        { from: FLIP, to: 62, pct: 6.4, tempo: 9, buy: 0.26, size: 0.08, prog: -4, noise: 0, status: '시가 이탈' },
        { from: 62, to: 200, pct: -0.4, tempo: 8, buy: 0.2, size: 0.08, prog: -4.5, bidMul: 0.7, noise: 0, status: '계속 밀림', why: '뉴스를 믿고 산 사람들까지 팔기 시작했습니다.' }] };
    return { variantName: NAME, checks: { entry: { from: 5, to: 30, lateTo: 50 }, split: { by: 30 }, exit: { at: FLIP, within: 5, label: '프로그램 매도 전환 · 시가 이탈' } },
      guides: [
        { t: 6, target: 'book', wait: 'buy', sit: '14:58~15:02. 미국 선물이 안정적이고 신고가 아래에서 버티며 프로그램도 삽니다. 1차 분할 매수 시간입니다.', look: '호가창 매수 1~5호가 잔량 (더해서 넣을 금액과 견줌)', why: '종가 베팅은 2~3번 나눠 담습니다. 이번에는 계획 금액의 절반입니다.', act: '[매수]를 누르십시오.' },
        { t: 19, target: 'chart', wait: 'buy', sit: '15:10. 여전히 고가권을 지킵니다. 2차 분할 매수 시간입니다.', look: '현재가가 1차 매수 가격 근처에서 버티는지', why: '고가권을 지킬 때만 나머지를 채웁니다.', act: '[매수]를 한 번 더 누르십시오.' },
        { t: 51, target: 'chart', sit: '다음 날 09:00. 밤사이 미국의 같은 업종 대형주가 8% 올라 갭상승으로 시작했습니다.', look: LOOK.gap, why: '좋은 뉴스는 이미 시가에 들어갔습니다. 이제는 누가 사고 누가 파는지를 봅니다. 갭이 작아 절반 익절 자리(+3%)에는 닿지 않았습니다.', act: '프로그램 칸을 보십시오.' },
        { t: FLIP + 0.2, target: 'prog', wait: 'sellAll', sit: '호재는 그대로인데 프로그램이 매도로 돌았고 시가도 깨졌습니다.', look: LOOK.flip, why: '좋은 뉴스에도 큰손이 판다면 뉴스는 파는 기회로 쓰인 것입니다. 종배가 시가부터 밀리면 −1.5% 안에서 자릅니다.', act: '[전량 매도]를 누르십시오.' },
        { t: 72, target: 'chart', ifFlat: true, sit: '정리한 뒤에도 계속 밀립니다.', look: LOOK.after, why: '뉴스를 믿고 버텼다면 −7% 가까이 잃었습니다. 더 샀다면 두 배였습니다.', act: '확인하고 넘어갑니다.' },
      ],
      spec: { duration: 82, trade: 'tgt', betWon: 1.5e7, clockStart: '14:56:00', clock: [{ from: 0, at: '14:56:00', scale: 44 }, { from: 30, at: '15:20:00', scale: 30 }, { from: 50, at: '09:00:00', scale: 30, day: 1 }], stocks: { nas: nas, tgt: st } } };
  };
  Object.assign(MT.lookMarks, {
    [LOOK.gap]: [[['chart', '새 시가 점선'], ['prog:d5', '지금 누가 사나']]],
    [LOOK.flip]: [[['prog:d5', '프로그램 ▼ 전환'], ['chart', '시가 점선 아래']], 'prog'],
    [LOOK.after]: [[['chart', '정리한 뒤 더 밀림']]],
  });
  Object.assign(MT.thinkMap.jongga, {
    [LOOK.gap]: '호재는 이미 시가에 들어갔다 → 이제 뉴스가 아니라 프로그램을 본다.',
    [LOOK.flip]: '좋은 뉴스인데 큰손이 판다 → 시가도 깨졌다 → 더 사지 않고 바로 정리.',
    [LOOK.after]: '작게 끊었더니 큰 손실을 피했다 → 뉴스보다 지금 파는 힘이 먼저.',
  });
  MT.psychData.jongga[NAME] = {
    mind: '밤사이 호재를 확인한 사람은 오를 것이라고 믿고, 값이 밀려도 "뉴스가 좋은데 왜 빠지지, 곧 오르겠지"라며 버티거나 더 사고 싶어집니다.',
    flow: '갭상승에 몰린 개인 매수는 큰손에게 많은 물량을 팔 기회가 됩니다. 프로그램 매도가 이 매수를 다 채우면 받아 줄 돈이 줄어 시가 아래로 밀리기 쉽습니다.',
    why: '종배의 목적은 다음 날 아침의 슈팅이나 갭입니다. 호재에도 슈팅이 없고 프로그램이 팔면 노린 것이 안 나온 것이므로, 손실이 작을 때 끊는 편이 낫습니다.',
    trap: '프로그램이 잠깐 팔았다가 다시 사는 날도 있습니다. 그때는 시가를 다시 넘는 것을 확인하고 새 매매로 판단하면 됩니다. 버티는 이유로 삼지 않습니다.',
    sources: ['src_jg_ep58', 'src_scenario', 'lit_odean1998'],
  };
  MT.jonggaScen2 = { name: NAME, LOOK: LOOK };
})(typeof window !== 'undefined' ? window : globalThis);
