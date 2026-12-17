/* 계산 보기: 화면에 나온 숫자가 어떻게 나왔는지, 지금 화면 값으로 한 줄씩 풀어 준다.
   MT.calc[key](sim, stockKey) → { title, rows: [[이름, 식, 값]], result, note }
   rows의 이름 앞 ①②… 는 호가창 등에 찍히는 지점 번호와 같다. 판정·점수에는 쓰지 않는다. */
(function (root) {
  const MT = root.MT;
  const C = MT.calc = {};
  const won = (x) => MT.wonText ? MT.wonText(x) : MT.eok(x);
  const N = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'];
  const st = (sim, k) => (k && sim.stocks[k]) || sim.target();

  // 매수 1~5호가 합계 → 안전 한도
  C.safe = function (sim, k) {
    const s = st(sim, k);
    const b5 = s.book.bids.slice(0, 5);
    const rows = b5.map((x, i) => [N[i] + ' 매수 ' + (i + 1) + '호가', MT.fmt(x.price) + '원 × ' + MT.fmt(x.qty) + '주', won(x.price * x.qty)]);
    const sum = b5.reduce((a, x) => a + x.price * x.qty, 0);
    rows.push(['합계', rows.length ? '①~' + N[rows.length - 1] + ' 더하기' : '-', won(sum)]);
    rows.push(['× 30%', won(sum) + ' × 0.3', won(sum * 0.3)]);
    rows.push(['× 50%', won(sum) + ' × 0.5', won(sum * 0.5)]);
    const bet = sim.spec.betWon;
    const res = '한 번에 넣을 안전 한도: ' + won(sum * 0.3) + ' ~ ' + won(sum * 0.5);
    let note = '실제 호가창에는 이 합계가 따로 나오지 않습니다. 매수 잔량(아래 빨간 칸) 위에서 5줄의 금액(가격 × 주식 수)을 더한 뒤 30~50%만 씁니다. 그보다 많이 넣으면 팔 때 내 물량이 호가를 몇 칸씩 밀어 내려 미끄러짐(슬리피지)이 커집니다.';
    if (bet) note += ' 이 훈련의 매수 금액은 ' + won(bet) + '이라 ' + (bet <= sum * 0.5 ? '한도 안입니다 ✓' : '한도를 넘습니다 ✗ — 실제라면 금액을 줄여야 합니다') + '.';
    const p1 = b5.length ? b5[0].price : 0, q5 = b5.reduce((a, x) => a + x.qty, 0);
    const tip = '암산: 다섯 줄 가격은 거의 같으니 "1호가 가격 × 다섯 줄 잔량 합"으로 어림합니다. ' + MT.fmt(p1) + '원 × ' + MT.fmt(q5) + '주 ≈ ' + won(p1 * q5) + '. 30%는 "3으로 나누고 조금 덜", 50%는 "반". 몇 번 하면 호가창만 보고 "한도 1억 안팎" 정도가 바로 떠오릅니다.';
    return { title: '매수 1~5호가 합계와 안전 한도', rows: rows, result: res, note: note, tip: tip, spots: ['bid1', 'bid2', 'bid3', 'bid4', 'bid5'] };
  };

  // 총매도 : 총매수
  C.ratio = function (sim, k) {
    const s = st(sim, k);
    const a = s.book.asks.reduce((x, y) => x + y.qty, 0), b = s.book.bids.reduce((x, y) => x + y.qty, 0);
    const r = b ? a / b : 0;
    return { title: '총매도 ÷ 총매수 (직접 나눠 보기)', rows: [
      ['① 총매도', '매도 1~' + s.book.asks.length + '호가 잔량 더하기', MT.fmt(a) + '주'],
      ['② 총매수', '매수 1~' + s.book.bids.length + '호가 잔량 더하기', MT.fmt(b) + '주'],
      ['비율', '① ÷ ②', b ? r.toFixed(2) + ' : 1' : '-'],
    ], result: r >= 2 && r <= 3.2 ? '✓ 2~3 : 1 — 위로 가기 좋은 모양' : r > 3.2 ? '▲ 매도가 너무 두꺼움 — 위가 무거움' : r ? '△ 매수가 더 두껍거나 비슷함 — 받침이 허수일 수도' : '상한가라 매도 잔량이 없음',
    tip: '암산: 막대 길이로 봅니다. 위쪽 파란 막대 합이 아래쪽 빨간 막대 합의 2~3배로 "확실히 더 두꺼우면" 정상입니다. 아래가 더 두꺼우면 의심부터 합니다.',
    note: '실제 호가창에는 총매도·총매수 잔량 숫자만 나오고 비율은 없습니다. 두 숫자를 직접 나누거나 막대 길이로 어림합니다. 건강하게 오르는 종목은 위(매도)가 아래(매수)보다 2~3배 두껍습니다. 사는 사람이 위 물량을 체결로 먹으며 올라가기 때문입니다. 아래가 훨씬 두꺼우면 개미를 안심시키는 허수 받침일 수 있습니다 (3장).', spots: ['sumask', 'sumbid'] };
  };

  // 상한가 매수잔량 ○○억
  C.lock = function (sim, k) {
    const s = st(sim, k);
    const q = s.book.lockedQty || 0;
    return { title: '상한가 매수잔량 (억 원)', rows: [
      ['① 상한가', '기준가 ' + MT.fmt(s.prev) + '원 × 1.3 → 호가 단위로 내림', MT.fmt(s.limit) + '원'],
      ['② 상한가 매수잔량', '상한가에 사려고 줄 선 주식 수', MT.fmt(q) + '주'],
      ['금액', '① × ②', won(q * s.limit)],
    ], result: s.status === 'locked' ? '지금 상한가 매수잔량 ' + MT.eok(q * s.limit) : '지금은 상한가가 아닙니다',
    tip: '암산: 주식 수 × 가격을 "만"과 "억"으로 끊습니다. 2만 원짜리 50만 주 = 2만 × 50만 = 100억. 1만 원짜리 10만 주 = 10억. 숫자보다 "몇 초 사이에 줄어드는 속도"가 더 중요합니다.',
    note: '상따는 이 금액이 50억~100억 원 넘게 빠르게 쌓이면 안착으로 봅니다. 짝꿍매매에서는 1등주의 이 숫자가 몇 초 사이에 크게 줄면 상풀림 조짐입니다.', spots: ['band', 'lim'] };
  };

  // 프로그램
  C.prog = function (sim, k) {
    const s = st(sim, k);
    const hs = s.hist;
    const before = hs.length > 5 ? hs[hs.length - 6].prog : s.def.progStart || 0;
    const val = s.value / 1e8;
    const d5 = s.progCum - before;
    const r = val ? s.progCum / val * 100 : 0;
    return { title: '프로그램 순매수', rows: [
      ['① 누적 순매수', '외인·기관 프로그램이 산 돈 − 판 돈 (오늘 누적)', (s.progCum >= 0 ? '+' : '') + s.progCum.toFixed(1) + '억'],
      ['② 5초 전 누적', '5초 전의 ①', (before >= 0 ? '+' : '') + before.toFixed(1) + '억'],
      ['증감 (맨 위 줄)', '① − ②', (d5 >= 0 ? '+' : '') + d5.toFixed(1) + '억 ' + MT.arrow(d5)],
      ['③ 누적 거래대금', '오늘 체결된 금액 합계', val.toFixed(0) + '억'],
      ['거래대금 대비', '① ÷ ③ × 100', r.toFixed(1) + '%'],
    ], result: (d5 >= 0 ? '증감 + (5초 사이 순매수) ▲' : '증감 − (5초 사이 순매도) ▼') + ' · 거래대금 대비 ' + r.toFixed(1) + '%' + (r >= 10 ? ' (10% 이상 ✓ 우대)' : ''),
    read: [
      ['무엇인가', '외국인·기관이 컴퓨터 알고리즘으로 자동 주문한 금액에서 판 금액을 뺀 값입니다. 사람보다 빠르고 큰 돈이라, 방향이 바뀌면 몇 초 뒤 가격이 따라갑니다.'],
      ['실제 화면', '키움 [0778] 종목일별 프로그램매매추이: HTS 셋팅 탭에서 맞춘 4열(시간 · 현재가 · 순매수 · 증감) 표에 새 줄이 맨 위로 쌓이고, [차트] 단추를 누르면 아래에 추이 차트가 나옵니다([종가]를 고르면 가격선이 겹침). 훈련 칸도 같은 모양이며, 맨 위 줄 증감 = 5초 사이 변화입니다. "매수 유지" 같은 판정 글자는 없으니 숫자의 +/−와 선의 꺾임으로 직접 판단합니다. 거래대금 대비 %도 나오지 않아 현재가 창의 거래대금으로 직접 나눕니다.'],
      ['어떻게 읽나', '큰 숫자(누적)는 오늘 하루 합계라 천천히 변합니다. 봐야 할 것은 "최근 5초"의 방향과 작은 추이 차트 선이 꺾이는 순간입니다. 누적이 +40억이어도 최근 5초가 −(파랑)이면 지금은 팔고 있는 것입니다.'],
      ['보통 보는 기준', '+(빨강)에서 −(파랑)으로 바뀌는 순간 = 프로그램 매도 선출회(3-Strike ②) → 가격이 버텨도 정리. 거래대금 대비 10~15% 이상이면 큰손이 꾸준히 사는 종목으로 우대(종가 베팅).'],
      ['함께 볼 것', '체결창의 같은 수량·일정 간격 체결 — 알고리즘의 "기계적 긁기"로 추정 (실제 체결창에는 프로그램 표시가 없습니다; 이 칸 숫자가 같이 오르는지로 맞춰 봄). 가격 — 프로그램이 먼저 꺾이고 가격이 나중에 꺾입니다. 실제 화면: [0778] 종목일별 프로그램매매추이, [0767] 종목별프로그램매매현황, [0766] 프로그램순매수상위.'],
    ],
    tip: '거래대금 대비 %는 "누적 ÷ 거래대금"을 10% 단위로 어림합니다. 거래대금 800억에 누적 +80억이면 10%, +40억이면 5%. 거래대금의 앞자리 한 칸을 뗀 값이 10%입니다.',
    note: '중요한 것은 누적 숫자보다 맨 위 줄 증감(5초 사이 변화)의 +/−입니다. +에서 −로 바뀌는 순간이 프로그램 매도 선출회(3-Strike ②)입니다. 거래대금 대비 10~15% 이상이면 큰손이 꾸준히 사는 종목으로 우대합니다 (3장·13장).', spots: ['d5', 'pspark', 'pratio'] };
  };

  // 등락률
  C.pct = function (sim, k) {
    const s = st(sim, k);
    const rows = [
      ['① 기준가', s.dayClose != null ? '어제(전날) 종가' : '전날 종가', MT.fmt(s.prev) + '원'],
      ['② 현재가', s.status === 'auction' ? '동시호가 예상체결가' : '마지막 체결 가격', MT.fmt(s.price) + '원'],
      ['등락률', '(② ÷ ① − 1) × 100', MT.fmtPct(s.pctNow())],
      ['상한가', '① × 1.3 → 호가 단위로 내림', MT.fmt(s.limit) + '원 (+30%)'],
    ];
    (s.def.lines || []).forEach((l) => rows.push(['거리: ' + l.label, '(② ÷ ' + MT.fmt(l.price) + ' − 1) × 100', MT.fmtPct((s.price / l.price - 1) * 100)]));
    if (s.openPx && (s.def.openPx || s.dayClose != null)) rows.push(['거리: 당일 시가', '(② ÷ ' + MT.fmt(s.openPx) + ' − 1) × 100', MT.fmtPct((s.price / s.openPx - 1) * 100)]);
    const tk = MT.tickSize(s.price);
    rows.push(['1틱 가치', '호가 단위 ' + tk + '원 ÷ ② × 100', (tk / s.price * 100).toFixed(2) + '%']);
    return { title: '등락률·기준선까지 거리', rows: rows, result: s.def.name + ' ' + MT.fmt(s.price) + '원 ' + MT.arrow(s.pctNow()) + MT.fmtPct(s.pctNow()),
      tip: '암산: 기준가의 1% = 기준가 ÷ 100. 기준가 17,000원이면 1% = 170원, 30%(상한가) ≈ 5,100원 위. 1틱 가치 = 호가 단위 ÷ 가격: 1,630원 종목은 1원 ÷ 1,630 ≈ 0.06%, 그래서 짧게 먹으려면 여러 틱이 필요합니다.',
    note: '상따는 +25%부터 지켜보고 +27% → +29% 직행 순간에 들어갑니다. 종가 베팅은 52주 신고가 −1.5~−2% 안이면서 오늘 고가도 지킨 마감을 고릅니다. 1틱 가치가 왕복 비용(약 0.2%)보다 크면 짧게 먹기 유리합니다 (5장).', spots: ['px'] };
  };

  // 손익
  C.pnl = function (sim) {
    const p = sim.pos, s = sim.target();
    if (!p.cost) return { title: '내 손익', rows: [], result: '아직 산 것이 없습니다', note: '' };
    const unreal = p.qty ? (s.price - p.avg) * p.qty : 0;
    const fee = p.cost * 0.0022;
    const pl = sim.pnl();
    return { title: '내 손익 (가상 계좌)', rows: [
      ['① 들어간 돈', '산 가격 × 주식 수 (모두 더함)', won(p.cost)],
      ['② 평단', '① ÷ 산 주식 수', MT.fmt(p.avg) + '원'],
      ['③ 이미 판 손익', '(판 가격 − ②) × 판 주식 수', won(p.realized)],
      ['④ 남은 물량 평가', '(현재가 ' + MT.fmt(s.price) + ' − ②) × ' + MT.fmt(p.qty) + '주', won(unreal)],
      ['⑤ 세금·수수료', '① × 0.22%', '−' + won(fee)],
      ['손익', '(③ + ④ − ⑤) ÷ ① × 100', MT.fmtPct(pl.pct)],
    ], result: '손익 ' + MT.arrow(pl.pct) + MT.fmtPct(pl.pct) + ' (' + won(pl.won) + ')',
    tip: '암산: 수익률 ≈ (지금가 − 평단) ÷ 평단. 평단 1,630원에서 +1%는 약 16원(16틱), +2.5%는 약 41원. 세금·수수료 0.22%를 빼면 +0.3% 안팎은 사실상 본전입니다.',
    note: '매수는 매도 1호가보다 한 틱 높은 지정가, 매도는 매수 1호가에 시장가로 체결된다고 봅니다. 실제 증권사 수수료·세금은 계좌마다 다릅니다.', spots: ['pl'] };
  };

  // 매도벽 소진
  C.wall = function (sim, k) {
    const s = st(sim, k);
    const seg = s.def.segs.find((x) => x.wall);
    if (!seg) return null;
    const wp = seg.wall.price;
    const row = s.book.asks.find((x) => x.price === wp);
    const now = row ? row.qty : 0;
    const gone = (1 - now / seg.wall.shares) * 100;
    return { title: MT.fmt(wp) + '원 매도벽', rows: [
      ['① 처음 벽 잔량', '벽이 처음 보였을 때', MT.fmt(seg.wall.shares) + '주'],
      ['② 지금 벽 잔량', row ? '호가창의 그 가격 줄 (벽)' : '현재가가 벽 위로 올라감', row ? MT.fmt(now) + '주' : '0주'],
      ['줄어든 비율', '(1 − ② ÷ ①) × 100', gone.toFixed(0) + '%'],
      ['벽 금액', '① × ' + MT.fmt(wp) + '원', won(seg.wall.shares * wp)],
    ], result: gone >= 70 ? '✓ 70% 넘게 소진 — 체결창에 붉은 체결이 있으면 돌파 신호' : '아직 ' + gone.toFixed(0) + '% 소진',
    tip: '암산: 9.5만 주 벽이 3만 주 아래로 줄면 70% 넘게 소진입니다(9.5만의 30% ≈ 2.9만).',
    note: '같은 "줄어듦"이라도 붉은 체결로 먹힌 것(진짜)과 주문 취소로 사라진 것(허수)은 다릅니다. 벽 숫자와 체결창을 반드시 함께 봅니다 (10장).', spots: ['wall'] };
  };

  // 체결창 읽기
  C.tape = function (sim, k) {
    const s = st(sim, k);
    const tp = MT.simPanels.tape(sim, s, 5);
    const str = MT.simPanels.strength(s);
    return { title: '체결강도와 체결 흐름', rows: [
      ['① 체결강도', '매수 체결량 ÷ 매도 체결량 × 100 (오늘 누적, 체결창 위 숫자)', str.toFixed(1) + '%'],
      ['② 최근 5초 붉은 체결', '▲ 줄 = 매도 호가를 사서 먹은 거래 (직접 세어 봄)', tp.buy + '건'],
      ['③ 최근 5초 파란 체결', '▼ 줄 = 매수 호가에 던진 거래', tp.sell + '건'],
      ['④ 마지막 체결 뒤', '맨 위 줄 시각과 지금의 차이', tp.gap.toFixed(1) + '초'],
      ['같은 수량 반복', '같은 수량이 일정 간격으로 찍힌 체결 (프로그램 추정, 실제 화면엔 표시 없음)', tp.prog + '건'],
    ], result: tp.gap > 2 ? '▼ 체결이 ' + tp.gap.toFixed(0) + '초째 끊김 — 템포 사망 경고' : (str >= 100 ? '체결강도 100% 위 — 사는 체결이 더 많음' : '체결강도 100% 아래 — 파는 체결이 더 많음') + ' · 최근 5초 붉은 ' + tp.buy + '건',
    read: [
      ['무엇인가', '호가창은 "사겠다·팔겠다"는 주문(바뀌거나 취소될 수 있음), 체결창은 "실제로 거래된 것"(취소 불가)입니다. 그래서 체결창이 진짜 힘을 보여 줍니다.'],
      ['어떻게 읽나', '붉은 ▲ 줄이 많고 빠르면 사는 쪽이 매도 호가를 먹으며 올리는 중입니다. 파란 ▼ 줄이 섞이면 위에서 던지는 물량이 나온 것입니다. 줄 사이 시각이 벌어지면(2~3초 끊김) 받치던 매수세가 사라진 것입니다.'],
      ['실제 화면', '키움 체결창 위에는 체결강도(%)가 나옵니다. 속도·매수 비중 같은 판정 글자는 없으니, 줄의 색(▲빨강·▼파랑)과 줄 사이 시각 간격을 직접 봅니다.'],
      ['보통 보는 기준', '체결강도는 100%가 기준선입니다(사는 체결 = 파는 체결). 정해진 숫자는 없지만 강한 종목은 100%를 넘고, 0.1~0.3초 간격으로 붉은 체결이 이어집니다. 2~3초 끊기면 3-Strike ③(템포 사망)입니다. 체결강도는 오늘 누적이라 늦게 움직이므로, 지금 힘은 줄 간격으로 봅니다.'],
      ['함께 볼 것', '호가창의 매도벽·매수 받침 — 벽이 줄었는데 붉은 체결이 없으면 "취소"(허수), 붉은 체결과 함께 줄면 "먹힘"(진짜). 프로그램 칸 — 같은 수량이 일정 간격으로 찍히면 알고리즘이 사는 중.'],
    ],
    tip: '숫자를 세지 말고 "줄 색깔이 빨강 일색인가, 파랑이 섞였나, 시각이 멈췄나" 세 가지만 눈으로 훑습니다. 위 "속도" 글자가 그 요약입니다.',
    note: '', spots: ['tempo', 'tlist'] };
  };

  // 매수 수량
  C.order = function (sim, won0) {
    const s = sim.target();
    const ask1 = s.book.asks.length ? s.book.asks[0].price : s.price;
    const px = Math.min(MT.upTicks(ask1, 1), s.limit);
    const amt = won0 || sim.spec.betWon || 1e7;
    return { title: '매수 주문 계산', rows: [
      ['① 매도 1호가', '지금 가장 싸게 파는 가격', MT.fmt(ask1) + '원'],
      ['② 주문 가격', '① + 1틱 (지정가, 빨리 체결되도록)', MT.fmt(px) + '원'],
      ['③ 주문 금액', '이 훈련의 1회 매수 금액', won(amt)],
      ['수량', '③ ÷ ② (소수 버림)', MT.fmt(Math.floor(amt / px)) + '주'],
    ], result: MT.fmt(Math.floor(amt / px)) + '주 @' + MT.fmt(px) + '원',
    tip: '암산: 금액 ÷ 가격. 3,000만 원 ÷ 1,630원 ≈ 3,000만 ÷ 1,600 ≈ 1.8만 주. 앞자리만 나누고 0을 붙입니다.',
    note: '책은 +2~3호가 지정가를 권합니다. 이 훈련은 매도 1호가 + 1틱(= 현재가 기준 +2호가)으로 바로 체결된다고 봅니다.', spots: ['ask1'] };
  };

  MT.calcRender = function (h, c, o) {
    o = o || {};
    if (!c) return h('p', null, ['계산할 값이 없습니다.']);
    return h('div', { class: 'calc' }, [
      h('b', { class: 'calc-t' }, [c.title]),
      c.read ? (function () {
        const dl = h('dl', { class: 'calc-read' }, [].concat(...c.read.map((x) => [h('dt', null, [x[0]]), h('dd', null, [x[1]])])));
        return o.foldRead ? h('details', { class: 'calc-readbox' }, [h('summary', null, ['이 칸 읽는 법 — 무엇이고 어떻게 보나 ▼']), dl]) : dl;
      })() : null,
      c.read && c.rows.length ? h('b', { class: 'calc-sub' }, ['지금 화면의 숫자로 계산']) : null,
      c.rows.length ? h('table', { class: 'calc-tb' }, [h('tbody', null, c.rows.map((r) => h('tr', null, [h('th', null, [r[0]]), h('td', { class: 'cf' }, [r[1]]), h('td', { class: 'cv' }, [r[2]])])))]) : null,
      h('p', { class: 'calc-r' }, ['= ' + c.result]),
      c.note ? h('p', { class: 'calc-n' }, [c.note]) : null,
      c.tip ? h('p', { class: 'calc-tip' }, [h('b', null, ['💡 머릿속 계산 ']), c.tip]) : null,
    ]);
  };
})(typeof window !== 'undefined' ? window : globalThis);
