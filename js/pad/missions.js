/* 호가창 클릭 주문 연습 — 과제 9개 (책 3.4절 · 5장 5.2). 계획서 docs/order_pad_plan.md §4.
   과제마다: setup(시작 상태) · ghost(가이드 손 동작) · judge(새 기록 → 끝/틀림/null) */
(function (root) {
  const MT = root.MT;
  const up = (p, n) => MT.upTicks(p, n);
  const last = (es, kind) => es.filter((e) => e.kind === kind).pop();
  const won = (n) => MT.fmt(n) + '원';
  const fillText = (e) => e.fills && e.fills.length ? e.fills.map((f) => won(f.price) + ' ' + MT.fmt(f.qty) + '주').join(' → ') : '';
  // 빈 칸을 눌러 생긴 새 주문 (정정·취소 과제에서 실수)
  const blank = (es) => es.find((e) => e.kind === 'order' && !e.fromModify && !e.err);

  // 시작 가격: 호가 단위 10원 구간(5,000~20,000원)에서 고른다
  function base(r) { const prev = MT.roundTick(6000 + Math.floor(r() * 80) * 100); return { prev: prev, price: MT.roundTick(prev * (1.03 + r() * 0.06)) }; }

  MT.padMissions = [
    { id: 'buyNow', title: '즉시 매수', ref: '3.4 · 즉시 매수',
      say: (p) => '돌파 순간! 오른쪽 <b>분홍 매수</b> 칸에서 현재가(' + won(p.price) + ')보다 <b>2호가 위</b>를 눌러 바로 사세요. (1~3호가 위면 정답)',
      setup: (p, ui) => { ui.pct = 30; },
      ghost: (p) => [{ do: 'tap', at: { cell: 'buy', price: up(p.price, 2) } }],
      judge: (es, p) => {
        const e = last(es, 'order'); if (!e || e.err) return null;
        if (e.side !== 'buy') return { bad: '왼쪽은 매도 칸입니다. 오른쪽 매수 칸을 누르세요.' };
        const cur = e.price;
        if (cur <= p.price) return { bad: '현재가와 같거나 아래 칸은 <b>대기 주문</b>이 됩니다 — 바로 사지지 않습니다.' };
        if (cur > up(p.price, 3)) return { bad: '4호가 넘게 위로 누르면 미끄러짐이 커집니다. 1~3호가 위가 한도입니다.' };
        return { done: '체결: ' + fillText(e) + '. ' + won(cur) + '은 "여기까지는 사겠다"는 한도일 뿐, 싼 매도 호가부터 긁었습니다.' };
      } },
    { id: 'buyWait', title: '대기 매수', ref: '3.4 · 지정가 대기',
      say: (p) => '눌림 받치기: 오른쪽 <b>분홍 매수</b> 칸에서 현재가보다 <b>2호가 아래</b>에 매수를 걸어 두세요.',
      setup: (p, ui) => { ui.pct = 30; },
      ghost: (p) => [{ do: 'tap', at: { cell: 'buy', price: up(p.price, -2) } }],
      judge: (es, p) => {
        const e = last(es, 'order'); if (!e || e.err) return null;
        if (e.side !== 'buy') return { bad: '왼쪽은 매도 칸입니다.' };
        if (e.filled > 0) return { bad: '바로 사 버렸습니다. 대기는 현재가 <b>아래</b> 칸입니다.' };
        return { done: won(e.price) + '에 ' + MT.fmt(e.qty) + '주를 깔아 두었습니다. 시세가 이 가격을 <b>뚫고 내려와야</b> 체결됩니다.' };
      } },
    { id: 'sellHalf', title: '절반 매도', ref: '3.4 · 분할 청산 · 8장 50% 익절',
      say: () => '+2% 슈팅! 수량 <b>50%</b>를 누른 뒤 왼쪽 <b>파란 매도</b> 칸의 <b>현재가</b>를 눌러 절반만 파세요.',
      setup: (p, ui) => { ui.pct = 100; p.pos = { qty: 1000, avg: up(p.price, -10) }; p.cash -= 1000 * p.pos.avg; },
      ghost: (p) => [{ do: 'tap', at: { btn: 'pct50' } }, { do: 'tap', at: { cell: 'sell', price: p.price } }],
      judge: (es, p) => {
        const e = last(es, 'order'); if (!e || e.err) return null;
        if (e.side !== 'sell') return { bad: '오른쪽은 매수 칸입니다. 왼쪽 매도 칸을 누르세요.' };
        if (e.qty > 500) return { bad: '100%로 다 팔았습니다. 분할 익절은 먼저 <b>50%</b>.' };
        if (!e.filled) return { bad: '현재가보다 위에 걸면 대기 주문입니다. 바로 팔려면 현재가 또는 1~2호가 아래.' };
        return { done: '절반 체결: ' + fillText(e) + '. 남은 절반은 저항선·체결 둔화 때 정리합니다.' };
      } },
    { id: 'modify', title: '가격 정정 (끌기)', ref: '3.4 · 드래그 정정',
      say: () => '걸어 둔 매수(◆ 숫자)를 <b>2칸 위</b>로 올리세요. 주문 칸의 <b>숫자를 잡고</b> 위 칸으로 끌어 놓습니다.',
      setup: (p, ui) => { ui.pct = 30; p.place('buy', up(p.price, -3), 300, { setup: true }); },
      ghost: (p) => { const o = p.orders[0]; return o ? [{ do: 'drag', from: { chip: o.id }, to: { cell: 'buy', price: up(o.price, 2) } }] : []; },
      judge: (es) => {
        if (blank(es)) return { bad: '빈 칸을 눌러 <b>신규 주문이 하나 더</b> 들어갔습니다! 숫자를 잡아서 끄세요.' };
        const m = last(es, 'modify'); if (!m || m.err || m.same) return null;
        if (m.to < m.from) return { bad: '아래로 내렸습니다. 위로 올리세요.' };
        return { done: won(m.from) + ' → ' + won(m.to) + ' 정정. 새 가격 대기열 <b>맨 뒤</b>로 섭니다.' };
      } },
    { id: 'cancelDrag', title: '취소 (취소주문 칸에 놓기)', ref: '3.4 · 주문 취소 ①',
      say: () => '돌파 실패 — 걸어 둔 매수 ◆를 호가창 아래 <b>[취소주문]</b> 칸에 끌어 놓으세요. (호가창 바깥에 놓아도 됩니다)',
      setup: (p) => { p.place('buy', up(p.price, -2), 300, { setup: true }); },
      ghost: (p) => { const o = p.orders[0]; return o ? [{ do: 'drag', from: { chip: o.id }, to: { outside: 'right' } }] : []; },
      judge: (es) => {
        if (blank(es)) return { bad: '빈 칸을 눌러 <b>신규 주문</b>이 들어갔습니다.' };
        const m = last(es, 'modify'); if (m && !m.err && !m.same) return { bad: '다른 가격 칸에 놓아 <b>정정</b>이 되었습니다. <b>[취소주문]</b> 칸에 놓으세요.' };
        const c = last(es, 'cancel'); if (!c || c.err) return null;
        return { done: c.how === 'drag' ? '취소 완료. ◆를 끌어 [취소주문]에 놓는 것이 기본 취소입니다.' : '취소 완료 (X 단추). 끌어 놓기도 손에 익혀 두세요.' };
      } },
    { id: 'cancelAll', title: '일괄취소', ref: '3.4 · 주문 취소 ③',
      say: () => '미체결 3개를 <b>한 번에</b> 거두세요 — 아래 <b>일괄취소</b>.',
      setup: (p) => { p.pos = { qty: 500, avg: p.price }; p.cash -= 500 * p.price; p.place('buy', up(p.price, -2), 200, { setup: true }); p.place('buy', up(p.price, -4), 200, { setup: true }); p.place('sell', up(p.price, 4), 300, { setup: true }); },
      ghost: () => [{ do: 'tap', at: { btn: 'cancelAll' } }],
      judge: (es, p) => {
        if (blank(es)) return { bad: '빈 칸을 눌러 신규 주문이 들어갔습니다.' };
        if (last(es, 'cancelAll')) return { done: '한 번에 모두 거뒀습니다.' };
        if (last(es, 'cancel') && !p.orders.length) return { done: '모두 지웠습니다. 일괄취소 단추면 한 번에 됩니다.' };
        return null;
      } },
    { id: 'fixScroll', title: '호가 고정 풀고 상한가에 걸기', ref: '3.4 · 실전 디테일 ①',
      say: (p) => '상한가(' + won(p.limit) + ')에 미리 팔자. <b>🔒 호가 고정</b>을 풀고 높은 가격 쪽으로 올린 뒤(▲ 단추 · 마우스 휠 위로 · 손가락으로 호가를 아래로 끌기) 맨 위 <b>상한</b> 칸의 <b>매도</b>를 누르세요.',
      base: (r) => { const prev = MT.roundTick(16000 + Math.floor(r() * 20) * 100); return { prev: prev, price: MT.roundTick(prev * 1.27) }; },
      setup: (p, ui) => { ui.fixed = true; ui.offset = 0; ui.pct = 100; p.pos = { qty: 500, avg: up(p.price, -20) }; p.cash -= 500 * p.pos.avg; },
      ghost: () => [{ do: 'tap', at: { btn: 'fix' } }, { do: 'swipe', at: { ladder: true } }],
      judge: (es, p) => {
        const e = last(es, 'order'); if (!e || e.err) return null;
        if (e.side !== 'sell') return { bad: '오른쪽은 매수 칸입니다. 왼쪽 매도 칸에 거세요.' };
        if (e.price !== p.limit) return { bad: won(e.price) + '에 걸었습니다. 맨 위 <b>상한</b> 표시 칸입니다.' };
        return { done: '상한가 ' + won(p.limit) + '에 매도 대기. 급등해 화면 밖으로 나가도 미리 걸어 둘 수 있습니다.' };
      } },
    { id: 'multi', title: '다중호가 분할', ref: '3.4 · 실전 디테일 ② · 2장 안전 한도',
      say: () => '큰 금액은 나눠서: <b>다중 3</b>을 켜고, 오른쪽 매수 칸의 현재가 <b>1호가 아래</b>를 한 번 누르세요.',
      setup: (p, ui) => { ui.multi = 1; ui.pct = 50; },
      ghost: (p) => [{ do: 'tap', at: { btn: 'multi3' } }, { do: 'tap', at: { cell: 'buy', price: up(p.price, -1) } }],
      judge: (es) => {
        const m = last(es, 'multi');
        if (m && m.n === 3) return { done: '클릭 한 번에 3칸으로 나눠 깔았습니다. 얇은 호가에서 한 칸에 몰지 않습니다. ⚠ 이 연습판은 수량을 나눠 깔지만, 실제 HTS의 다중호가매매는 <b>칸마다 입력한 수량 그대로</b> 나갑니다 (10주 × 3칸 = 30주). 실전에서는 수량을 먼저 1/3로 줄이십시오.' };
        const e = last(es, 'order'); if (!e || e.err || e.multi) return null;
        return { bad: '한 칸에 몰아넣었습니다. 먼저 <b>다중 3</b>.' };
      } },
    { id: 'credit', title: '현금/신용 확인', ref: '3.4 · 환경 세팅',
      say: () => '주문 전 확인! 주문창이 <b>신용</b>으로 바뀌어 있습니다. <b>현금</b>으로 바꾼 뒤 1호가 위로 바로 사세요.',
      setup: (p, ui) => { p.mode = 'credit'; ui.pct = 30; },
      ghost: (p) => [{ do: 'tap', at: { btn: 'cash' } }, { do: 'tap', at: { cell: 'buy', price: up(p.price, 1) } }],
      judge: (es, p) => {
        const e = last(es, 'order'); if (!e || e.err) return null;
        if (e.mode === 'credit') return { bad: '<b>신용</b>으로 주문했습니다! 미수·레버리지가 나갑니다. 진입 전 늘 현금 확인.' };
        if (e.side !== 'buy' || !e.filled) return { bad: '현금은 맞습니다. 이제 오른쪽 매수 칸 1호가 위.' };
        return { done: '현금으로 체결: ' + fillText(e) + '.' };
      } },
  ];
  MT.padBase = base;
  MT.padMission = (id) => MT.padMissions.find((m) => m.id === id);
  // 실전 연습 점수: 100 - 실수×12 - (40초 넘은 만큼)
  MT.padScore = (mistakes, sec) => Math.max(0, Math.round(100 - mistakes * 12 - Math.max(0, sec - 40)));
})(typeof window !== 'undefined' ? window : globalThis);
