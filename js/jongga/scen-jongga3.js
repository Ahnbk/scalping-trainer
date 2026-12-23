/* 종가 베팅 새 상황 (v28.8): 신고가 바로 아래에서 샀는데 다음 날 신고가를 못 넘고 막히는 날.
   배우기 L11e "다음 날 어디서 파나"의 실시간 연습. scen-jongga2.js 뒤, tail.js 앞에 읽는다. */
(function (root) {
  const MT = root.MT;
  const sc = MT.scenarioById('jongga');
  if (!sc) return;
  const NAME = '신고가못넘김_나눠팔기', STALL = 57;
  const LOOK = {
    room: '다음 날 시초가와 신고가 점선 사이 거리',
    stall: '신고가 점선 바로 아래에서 멈춘 가격과 프로그램',
    after: '신고가를 못 넘고 되밀린 가격',
  };
  const orig = sc.build.bind(sc);
  sc.variants.push(NAME);
  MT.variantInfo.jongga[NAME] = ['수익', '다음 날 52주 신고가 바로 아래에서 막힘 → 점선 아래에서 절반 → 시가 이탈에 나머지 정리'];
  sc.build = function (seed, v) {
    const r = MT.rng(seed), picked = MT.pickVariant(r, sc.variants, v);
    if (picked !== NAME) return orig(seed, picked);
    const [n1] = MT.scenNames(r), prev = r.int(9000, 9900), high = MT.roundTick(prev * 1.081);
    const nas = { name: '나스닥100 선물', role: '미국 · 보기', prev: 21000, startPct: 0.2, liqEok: 50, display: 'summary', segs: [
      { from: 0, to: 200, pct: 0.3, tempo: 2, buy: 0.55, size: 1, noise: 0, status: '안정' }] };
    const st = { name: n1, role: '주문 종목', prev: prev, startPct: 6.2, liqEok: 2.4, valueStart: 420, progStart: 46, progQty: 400,
      lines: [{ price: high, label: '52주 신고가', color: '#c77d00' }], segs: [
        { from: 0, to: 14, pct: 6.5, tempo: 5, buy: 0.62, size: 0.05, prog: 1.2, status: '52주 신고가 아래 고가권' },
        { from: 14, to: 30, pct: 6.6, tempo: 4, buy: 0.6, size: 0.05, prog: 1 },
        { from: 30, to: 50, auction: true, pct: 6.6, prog: 0.5, status: '동시호가 통과' },
        { from: 50, to: 51, newDay: true, jump: true, pct: 0.4, auction: true, noise: 0, status: '다음 날 시초가 · 작은 갭' },
        { from: 51, to: 56, pct: 1.15, tempo: 8, buy: 0.62, size: 0.05, prog: 0.1, noise: 0, status: '신고가로 다가감' },
        { from: 56, to: 62, pct: 1.15, tempo: 7, buy: 0.48, size: 0.05, prog: -1.2, askMul: 2.2, noise: 0, status: '신고가 바로 아래에서 막힘', why: '전에 물린 사람과 어제 산 큰손이 신고가 앞에서 팝니다.' },
        { from: 62, to: 68, pct: -0.4, tempo: 8, buy: 0.26, size: 0.07, prog: -2.5, noise: 0, status: '시가 이탈', why: '넘기를 기다리던 사람들이 팔기 시작했습니다.' },
        { from: 68, to: 200, pct: -3.2, tempo: 7, buy: 0.22, size: 0.07, prog: -3, noise: 0, status: '되밀림' }] };
    return { variantName: NAME,
      checks: { entry: { from: 5, to: 30, lateTo: 50 }, split: { by: 30 },
        partial: { gain: 0.9, low: '신고가를 못 넘고 막히면 점선 바로 아래에서 절반을 먼저 팝니다. 넘기를 기다리면 번 것을 돌려줍니다.' },
        exit: { when: 'belowOpen', after: 62, within: 3, label: '다음 날 시가 이탈' } },
      guides: [
        { t: 4, target: 'chart', sit: '14:59. 미국 선물은 안정적이고, 종목은 52주 신고가(주황 점선) 바로 아래에서 버팁니다.', look: '차트의 "52주 신고가" 점선과 현재가 사이 거리', why: '2% 안쪽이면 합격입니다. 내일은 두 가지로 나눠 준비합니다. 신고가를 넘기면 그 위에서, 못 넘으면 바로 아래에서 나눠 팝니다.', act: '점선까지 2% 안쪽인지 확인하십시오.' },
        { t: 8, target: 'book', wait: 'buy', sit: '14:58~15:02. 자리와 수급이 기준을 채웠습니다. 1차 분할 매수 시간입니다.', look: '호가창 매수 1~5호가 잔량 (더해서 넣을 금액과 견줌)', why: '종가 베팅은 2~3번 나눠 담습니다. 이번에는 계획 금액의 절반입니다.', act: '[매수]를 누르십시오.' },
        { t: 20, target: 'chart', wait: 'buy', sit: '15:10. 여전히 고가권을 지킵니다. 2차 분할 매수 시간입니다.', look: '현재가가 1차 매수 가격 근처에서 버티는지', why: '고가권을 지킬 때만 나머지를 채웁니다.', act: '[매수]를 한 번 더 누르십시오.' },
        { t: 51, target: 'chart', sit: '다음 날 09:00. 갭이 작습니다. 신고가 점선까지 아직 남았습니다.', look: LOOK.room, why: '큰 갭이 없으면 신고가를 넘는지부터 봅니다. 점선 앞은 전에 물린 사람과 어제 산 큰손이 파는 자리입니다.', act: '점선을 넘는지 지켜보십시오.' },
        { t: STALL + 1, target: 'chart', wait: 'sellHalf', sit: '신고가 점선 바로 아래까지 왔는데 더 못 올라갑니다. 프로그램 증감도 −(파랑)로 돌았습니다.', look: LOOK.stall, why: '넘는 것을 확인하려고 샀는데 못 넘고 있습니다. +1% 안팎이라도 점선 아래에서 절반을 먼저 챙깁니다. 나머지는 시가를 지키는 동안만 들고 갑니다.', act: '[절반 매도]를 누르십시오.' },
        { when: (sim) => sim.t > 62 && sim.target().price < sim.target().openPx, target: 'chart', wait: 'sellAll', sit: '가격이 오늘 시가(회색 점선) 아래로 내려왔습니다.', look: '차트의 "시가" 점선', why: '신고가를 넘지 못했고 시가도 깨졌습니다. 노린 것이 안 나왔으니 남은 물량을 모두 정리합니다. 물타기는 하지 않습니다.', act: '[전량 매도]를 누르십시오.' },
        { t: 76, target: 'chart', ifFlat: true, sit: '정리한 뒤에 더 밀립니다.', look: LOOK.after, why: '"한 번은 넘겠지" 하고 버텼다면 벌었던 +1%가 −3% 안팎의 손실이 됩니다.', act: '확인하고 넘어갑니다.' },
      ],
      spec: { duration: 84, trade: 'tgt', betWon: 1.5e7, clockStart: '14:56:00', clock: [{ from: 0, at: '14:56:00', scale: 44 }, { from: 30, at: '15:20:00', scale: 30 }, { from: 50, at: '09:00:00', scale: 30, day: 1 }], stocks: { nas: nas, tgt: st } } };
  };
  Object.assign(MT.lookMarks, {
    [LOOK.room]: [[['chart', '신고가까지 남은 거리'], ['book:px', '작은 갭']]],
    [LOOK.stall]: [[['chart', '신고가 점선 바로 아래'], ['book:asks', '두꺼워진 매도 잔량'], ['prog:d5', '프로그램 증감 −']]],
    [LOOK.after]: [[['chart', '못 넘고 되밀림']]],
  });
  Object.assign(MT.thinkMap.jongga, {
    [LOOK.room]: '갭이 작다 → 아직 넘은 것이 아니다 → 신고가를 넘는지부터 본다.',
    [LOOK.stall]: '점선 앞에서 멈췄다 → 여기서 파는 사람이 많다 → 넘기를 기다리지 않고 절반.',
    [LOOK.after]: '못 넘은 신고가는 벽이 된다 → 절반을 챙기고 시가에서 끊은 것이 맞았다.',
  });
  MT.psychData.jongga[NAME] = {
    mind: '신고가가 바로 앞이면 "조금만 더 가면 뚫는다"는 생각에 작은 수익을 챙기기 아까워집니다. 목표를 눈앞에 두고 팔기가 가장 어렵습니다.',
    flow: '신고가 앞에는 전에 그 값에서 물린 사람과 어제 싸게 산 큰손의 팔 물량이 함께 모입니다. 이 물량을 받아 줄 매수가 모자라면 점선 앞에서 멈춥니다.',
    why: '종가 베팅은 다음 날 신고가를 넘겨 주기를 노리는 매매입니다. 앞에서 멈췄다면 노린 것이 아직 안 나온 것이므로, 바로 아래에서 절반을 챙기고 나머지는 시가를 기준으로 둡니다.',
    trap: '절반을 판 뒤 신고가를 넘기는 날도 있습니다. 그때는 남은 절반이 있으니 라운드피겨 아래에서 나눠 팔면 됩니다. 판 것을 되사며 쫓아가지 않습니다.',
    sources: ['src_jg_17', 'src_scenario', 'lit_george2004'],
  };
  MT.jonggaScen3 = { name: NAME, LOOK: LOOK };
})(typeof window !== 'undefined' ? window : globalThis);
