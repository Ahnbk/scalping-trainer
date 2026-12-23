/* 훈련 7: 종가 베팅 · 동시호가 (13장)
   14:56 분할 진입 → 15:20~15:30 장 마감 동시호가 점검 → 다음 날 09:00 갭 대응.
   시간: 0~30초 = 14:56~15:18, 30~50초 = 15:20~15:30 동시호가, 50~90초 = 다음 날 09:00~09:20 */
(function (root) {
  const MT = root.MT;

  MT.scenarios.push({
    id: 'jongga', title: '종가 베팅 · 동시호가', chapter: '13장', lesson: 'L11',
    summary: '14:55~15:18에 나눠 사고, 15:20 동시호가에서 예상체결가를 점검한 뒤, 다음 날 아침 갭상승이면 절반 익절·시가 이탈이면 전량 정리합니다.',
    scene: '오후 2시 56분, 52주 신고가 바로 아래에서 버티는 종목이 있습니다. 오늘 사서 내일 아침에 파는 것이 목표입니다.',
    layout: '위 카드 = 나스닥100 선물(밤사이 위험), 호가창 = 사고파는 종목. 차트 주황 점선 = 52주 신고가(최근 1년 최고가)',
    variants: ['갭상승', '동시호가폭탄', '미선물급락', '시간외급등'],
    watch: [['나스닥 선물', '장 후반 -1% 넘게 밀리면 오버나잇 포기'], ['52주 신고가 거리', '-1.5~-2% 안이면 합격 (아니면 위 매물대까지 +5% 이상)'], ['마감 힘', '오늘 고가에서 -2% 안. -3% 넘게 밀린 윗꼬리는 탈락'], ['프로그램 / 거래대금', '10~15% 이상이면 우대'], ['동시호가 예상체결가', '-3% 넘게 무너지면 종가에 정리'], ['다음 날 시가', '갭상승 절반 익절 · 시가 이탈 전량']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = MT.pickVariant(r, this.variants, v);
      const [n1] = MT.scenNames(r);
      const prev = r.int(4900, 5100);
      const high = MT.roundTick(prev * 1.081);
      const usBad = variant === '미선물급락';
      const nas = { name: '나스닥100 선물', role: '미국 · 보기', prev: 21000, startPct: usBad ? -0.4 : 0.3, liqEok: 50, display: 'summary', segs: usBad ? [
        { from: 0, to: 12, pct: -1.35, tempo: 2, buy: 0.3, size: 1, noise: 0, status: '장 후반 급락', why: '미국 선물이 -1%를 넘어 밀립니다. 오늘 밤 미국 증시가 약할 수 있습니다.' },
        { from: 12, to: 50, pct: -1.5, tempo: 2, buy: 0.4, size: 1, noise: 0, status: '약세 지속' },
        { from: 50, to: 200, pct: -2.1, tempo: 1, buy: 0.4, size: 1, noise: 0, status: '밤사이 약세 마감' },
      ] : [
        { from: 0, to: 50, pct: 0.4, tempo: 2, buy: 0.55, size: 1, noise: 0, status: '안정' },
        { from: 50, to: 200, pct: 0.6, tempo: 1, buy: 0.55, size: 1, noise: 0, status: '밤사이 강보합 마감' },
      ] };
      const st = { name: n1, role: '주문 종목', prev: prev, startPct: 6.45, liqEok: 2, valueStart: 300, progStart: 32, progQty: 400,
        lines: [{ price: high, label: '52주 신고가', color: '#c77d00' }], segs: [
          { from: 0, to: 14, pct: 6.6, tempo: 5, buy: 0.62, size: 0.05, prog: 1.2, status: '52주 신고가 아래 고가권', why: '52주 신고가 바로 아래에서 밀리지 않고 버팁니다.' },
          { from: 14, to: 30, pct: 7.0, tempo: 4, buy: 0.6, size: 0.05, prog: 1 },
        ] };
      const auctionWhy = '장 마감 동시호가 시작. 15:20부터 10분 동안은 체결 없이 예상체결가만 움직이고, 15:30에 한 가격으로 한꺼번에 체결됩니다.';
      const guides = [
        { t: 1, target: 'lead', sit: '14:56. 오늘 사서 밤을 넘기고 내일 아침 갭상승에 파는 종가 베팅 시간입니다.', look: '위쪽 "나스닥100 선물" 카드의 등락률', why: '오버나잇 포기 기준 1번: 장 후반 미국 선물이 -1% 넘게 밀리면 오늘은 종가 베팅을 하지 않습니다. 종목보다 밤사이 위험을 먼저 봅니다.', act: '선물 등락률을 확인하십시오.' },
      ];
      const checks = {};
      let clock = [{ from: 0, at: '14:56:00', scale: 44 }, { from: 30, at: '15:20:00', scale: 30 }, { from: 50, at: '09:00:00', scale: 30, day: 1 }];
      if (usBad) {
        st.segs.push({ from: 30, to: 50, auction: true, pct: 6.7, prog: 0.4, status: '동시호가', why: auctionWhy },
          { from: 50, to: 51, newDay: true, jump: true, pct: -3.5, auction: true, noise: 0, status: '다음 날 시초가' },
          { from: 51, to: 200, pct: -4.6, tempo: 5, buy: 0.35, size: 0.05, prog: -1, noise: 0, status: '갭하락', why: '밤사이 미국 증시가 밀려 갭하락으로 시작했습니다.' });
        checks.noEntry = true;
        checks.noEntryOk = '미국 선물이 -1% 넘게 밀린 날이라 오버나잇을 포기했습니다. 다음 날 갭하락을 피했습니다.';
        checks.noEntryBad = '종목이 좋아 보여도 장 후반 미국 선물이 -1% 넘게 밀리면 종가 베팅을 하지 않습니다.';
        guides.push(
          { t: 12, target: 'lead', sit: '나스닥 선물이 -1.3% 넘게 밀렸습니다. 종목 차트는 여전히 좋아 보입니다.', look: '나스닥100 선물 카드 ▼', why: '틀리면 손절할 기회도 없이 내일 아침 갭하락을 맞는 밤입니다. 이런 날은 현금 관망이 수익입니다. (밤사이 위험이 크면 다음 날 "시가 베팅"으로 바꿉니다)', act: '아무것도 누르지 않고 끝까지 관망합니다.' },
          { t: 50.5, target: 'chart', sit: '다음 날 09:00. 밤사이 미국이 밀려 갭하락으로 시작했습니다.', look: '차트의 "다음 날" 구분선 뒤 가격', why: '어제 사지 않은 판단이 맞았습니다. 좋은 종목보다 좋은 밤을 고르는 것이 종가 베팅입니다.', act: '그대로 관망합니다.' });
      } else {
        checks.entry = { from: 5, to: 30, lateTo: 50 };
        checks.split = { by: 30 };
        guides.push(
          { t: 4, target: 'chart', sit: '미국 선물은 안정적입니다. 종목은 52주 신고가(주황 점선) 바로 아래에서 버팁니다.', look: '차트의 "52주 신고가" 점선과 현재가 사이 거리', why: '4대 기준 2번: 52주 신고가 -1.5~-2% 안에서 고가 마감. 위에 물린 사람이 적어 다음 날 갭으로 넘기 쉽습니다. 찍기만 하고 -3% 넘게 밀렸다면 탈락입니다.', act: '점선까지 2% 안쪽인지 확인하십시오.' },
          { t: 6, target: 'prog', sit: '외인·기관 프로그램이 꾸준히 삽니다.', look: '프로그램 칸의 누적 순매수와 거래대금', why: '4대 기준 3번: 프로그램 순매수가 거래대금의 10~15% 이상이면 우대합니다. 큰손도 오늘 밤을 같이 넘긴다는 뜻입니다.', act: '10%를 넘는지 보십시오.' },
          { t: 8, target: 'book', wait: 'buy', sit: '14:58~15:02. 기준을 채웠습니다. 1차 분할 매수 시간입니다.', look: '호가창 매수 1~5호가 잔량 (더해서 넣을 금액과 견줌)', why: '종가 베팅은 한 번에 다 사지 않고 14:55~15:18에 2~3번 나눠 담습니다. 이번 매수는 계획 금액의 절반입니다.', act: '[매수]를 누르십시오.' },
          { t: 20, target: 'chart', wait: 'buy', sit: '15:10. 여전히 고가권을 지킵니다. 2차 분할 매수 시간입니다.', look: '현재가가 1차 매수 가격 근처에서 버티는지', why: '오늘 고가에서 -2% 안을 지킬 때만 나머지를 채웁니다. 더 밀렸다면 고가 마감이 아니므로 2차는 건너뜁니다.', act: '[매수]를 한 번 더 누르십시오.' },
          { t: 30.5, target: 'book', sit: '15:20 장 마감 동시호가가 시작되었습니다.', look: '호가창 위 "동시호가 · 예상체결가"와 프로그램 칸', why: auctionWhy + ' 오버나잇 포기 기준 3번: 예상가가 프로그램 매도 폭탄으로 -3% 넘게 무너지면 들고 가지 않습니다. 동시호가 중에 낸 매도는 15:30 종가로 체결됩니다.', act: '예상체결가를 지켜보십시오.' });
        if (variant === '시간외급등') {
          clock = [{ from: 0, at: '14:56:00', scale: 44 }, { from: 30, at: '15:20:00', scale: 40 }, { from: 45, at: '16:00:00', scale: 1440 }, { from: 55, at: '09:00:00', scale: 30, day: 1 }];
          st.segs.push({ from: 30, to: 45, auction: true, pct: 7.2, prog: 0.8, status: '동시호가', why: auctionWhy },
            { from: 45, to: 49, after: true, pct: 12.9, prog: 0, tempo: 4, buy: 0.72, size: 0.03 }, { from: 49, to: 55, after: true, pct: 13.0, prog: 0, tempo: 4, buy: 0.72, size: 0.03, status: '시간외(애프터마켓)', why: '장 마감 뒤 호재 공시가 나와 애프터마켓(16:00~20:00, 정규장처럼 실시간 체결, 호가는 얇음)에서 급등합니다.' },
            { from: 55, to: 56, newDay: true, jump: true, pct: 6, auction: true, noise: 0, status: '다음 날 시초가' },
            { from: 56, to: 66, pct: 7.2, tempo: 8, buy: 0.68, size: 0.06, prog: 1, noise: 0, status: '갭상승 출발', why: '시간외 급등을 이어받아 갭상승으로 시작했습니다.' },
            { from: 66, to: 90, pct: 1.5, tempo: 7, buy: 0.22, size: 0.06, prog: -2, noise: 0, status: '밀림', why: '갭을 메우며 시가 아래로 밀립니다.' });
          checks.exit = { when: 'belowOpen', after: 60, within: 3, label: '다음 날 시가 이탈' };
          checks.partial = { gain: 3 };
          guides.push(
            { t: 44, target: 'book', sit: '예상체결가가 고가권을 지킵니다. 그대로 들고 마감합니다.', look: '예상체결가 등락률', why: '동시호가 점검 통과입니다.', act: '팔지 않습니다.' },
            { t: 50, target: 'book', wait: 'sellHalf', sit: '장 마감 뒤 호재로 시간외(애프터마켓)가 오늘 종가보다 +5% 넘게 올랐습니다.', look: '호가창 위 "시간외(애프터마켓)"', why: '시간외에서 크게 오르면 흔히 그 자리에서 절반을 챙깁니다. 다음 날 시초가가 시간외 가격보다 낮게 시작하는 일이 잦기 때문입니다. 나머지는 내일 아침 시가를 보고 정합니다.', act: '[절반 매도]를 누르십시오. (시간외(애프터마켓)로 체결)' },
            { t: 55.5, target: 'chart', sit: '다음 날 09:00. 갭상승으로 시작했습니다.', look: '차트의 "다음 날" 구분선 뒤 가격', why: '남은 절반은 시가(회색 점선)를 지키는 동안만 들고 갑니다.', act: '시가를 지키는지 보십시오.' },
            { when: (sim) => sim.t > 60 && sim.target().price < sim.target().openPx, target: 'chart', wait: 'sellAll', sit: '가격이 오늘 시가 아래로 내려왔습니다.', look: '차트의 "시가" 점선', why: '시가 이탈이면 남은 물량을 전량 정리합니다.', act: '[전량 매도]를 누르십시오.' });
        } else if (variant === '갭상승') {
          st.segs.push({ from: 30, to: 50, auction: true, pct: 7.2, prog: 0.8, status: '동시호가', why: auctionWhy },
            { from: 50, to: 51, newDay: true, jump: true, pct: 5.5, auction: true, noise: 0, status: '다음 날 시초가' },
            { from: 51, to: 60, pct: 6.6, tempo: 8, buy: 0.7, size: 0.06, prog: 1, noise: 0, status: '갭상승 출발', why: '어제 고가 마감 + 밤사이 미국 강세로 +5% 넘게 갭상승했습니다.' },
            { from: 60, to: 70, pct: 6.2, tempo: 5, buy: 0.5, size: 0.05, prog: 0, noise: 0 },
            { from: 70, to: 90, pct: 1, tempo: 7, buy: 0.25, size: 0.06, prog: -2, noise: 0, status: '밀림', why: '갭을 메우며 밀립니다. 시가를 지키는지가 기준입니다.' });
          checks.exit = { when: 'belowOpen', after: 56, within: 3, label: '다음 날 시가 이탈' };
          checks.partial = { gain: 3 };
          guides.push(
            { t: 44, target: 'book', sit: '예상체결가가 고가권을 지킵니다.', look: '예상체결가 등락률', why: '동시호가 점검을 통과했습니다. 그대로 들고 내일 아침을 맞습니다.', act: '팔지 않습니다.' },
            { t: 50.5, target: 'pos', wait: 'sellHalf', sit: '다음 날 09:00. 시초가가 +5% 넘게 갭상승으로 시작했습니다.', look: '아래 보유 줄의 손익과 차트의 새 "시가" 점선', why: '갭상승이면 09:00~09:30에 절반을 바로 익절합니다. 나머지는 시가를 지키는 동안만 들고 갑니다.', act: '[절반 매도]를 누르십시오.' },
            { when: (sim) => sim.t > 56 && sim.target().price < sim.target().openPx, target: 'chart', wait: 'sellAll', sit: '가격이 오늘 시가(회색 점선) 아래로 내려왔습니다.', look: '차트의 "시가" 점선', why: '시가 이탈이면 남은 물량을 전량 정리합니다. 종가 베팅을 억지로 장기투자로 바꾸지 않습니다.', act: '[전량 매도]를 누르십시오.' });
        } else {
          st.segs.push({ from: 30, to: 36, auction: true, pct: 7.1, prog: 0.5, status: '동시호가', why: auctionWhy },
            { from: 36, to: 42, auction: true, pct: 3.4, prog: -7, status: '예상가 급락', why: '예상체결가에 프로그램 매도 폭탄이 쏟아집니다.' },
            { from: 42, to: 50, auction: true, pct: 3, prog: -3 },
            { from: 50, to: 51, newDay: true, jump: true, pct: -4, auction: true, noise: 0, status: '다음 날 시초가' },
            { from: 51, to: 200, pct: -5.5, tempo: 6, buy: 0.3, size: 0.05, prog: -2, noise: 0, status: '갭하락', why: '어제 동시호가에서 무너진 종목은 다음 날도 약했습니다.' });
          checks.exit = { at: 41, within: 6, early: true, label: '동시호가 -3% 훼손' };
          guides.push(
            { t: 37, target: 'prog', sit: '예상체결가가 밀리기 시작합니다. 프로그램 순매수가 매도로 돌아섰습니다.', look: '프로그램 [0778] "증감" −와 예상체결가', why: '장 마감 직전 큰손이 물량을 던지는 모습입니다. -3%를 넘으면 오버나잇 포기 기준입니다.', act: '[전량 매도]를 준비하십시오.' },
            { t: 41, target: 'book', wait: 'sellAll', sit: '예상체결가가 고가권에서 -3% 넘게 무너졌습니다.', look: '호가창 위 예상체결가 등락률', why: '오버나잇 포기 3번 기준에 걸렸습니다. 고가 마감이 깨진 종목은 다음 날 갭하락 위험이 큽니다.', act: '[전량 매도]를 누르십시오. (15:30 종가로 체결)' },
            { t: 50.5, target: 'chart', ifFlat: true, sit: '다음 날 09:00. 갭하락으로 시작했습니다.', look: '차트의 "다음 날" 구분선 뒤 가격', why: '어제 동시호가에서 정리한 판단이 맞았습니다. 들고 갔다면 시작부터 -5% 넘게 잃었습니다.', act: '확인하고 넘어갑니다.' },
            { t: 50.5, target: 'chart', wait: 'sellAll', sit: '다음 날 09:00. 갭하락으로 시작했습니다.', look: '보유 줄 손익', why: '들고 있다면 더 버티지 말고 정리합니다. 억지 장기투자 전환은 금지입니다.', act: '[전량 매도]를 누르십시오.' });
        }
      }
      return { variantName: variant, guides: guides, checks: checks,
        spec: { duration: 90, trade: 'tgt', betWon: 1.5e7,
          clock: clock,
          clockStart: '14:56:00', stocks: { nas: nas, tgt: st } } };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
