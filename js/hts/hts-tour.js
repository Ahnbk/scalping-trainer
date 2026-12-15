/* HTS 호가주문창 — '창 둘러보기' 걸음(가이드)과 실전 과제. 화면 없는 자료 + 판정 (시험 가능).
   걸음: { ch, title, say, act, at: [{ t: 대상, l: 글 }], ghost, setup(win), ext, check(e, win) → { done } | { bad } | null }
   check가 없으면 읽고 넘어가는 걸음. 대상 글자는 hts-window.js의 rect() 규칙. */
(function (root) {
  const MT = root.MT, H = MT.hts;
  const up = (p, n) => MT.upTicks(p, n);
  const won = (n) => MT.fmt(n) + '원';
  const ord = (w, side, n, qty) => { const keep = w.q; w.q = { v: qty || 20, u: '주' }; const r = w.order(side, up(w.pad.price, n)); w.q = keep; return r; };
  const C = ['창 읽기', '주문하기', '고치고 취소하기', '설정 칸', '스탑주문', '거래소와 마무리'];

  H.TOUR = [
    { ch: 0, title: '창의 다섯 구역', say: '차트까지 한 창에 붙은 호가주문창입니다. <b>왼쪽 파란 칸 = 매도주문</b>, <b>오른쪽 분홍 칸 = 매수주문</b>. 주문은 이 색칠된 가장자리 칸에서만 나갑니다. 가운데 숫자(잔량)를 눌러도 주문되지 않습니다.',
      at: [{ t: '.hx-b2', l: '① 수량 줄' }, { t: 'sell:1', l: '② 매도' }, { t: 'buy:-1', l: '③ 매수' }, { t: '.hx-extb', l: '④ 설정' }, { t: '.hx-chart', l: '⑤ 차트' }] },
    { ch: 0, title: '시세 칸과 체결', say: '위쪽 오른편은 <b>시·고·저·기준·현재가</b>, 아래쪽 왼편은 <b>체결 수량과 체결강도</b>입니다. 아래 [투·거·외·일·차·뉴·권·기]는 관련 화면을 여는 단추입니다.', act: '<b>[투]</b>를 눌러 보십시오.',
      at: [{ t: '.hx-ln .hb', l: '여기 누르기' }], ghost: [{ do: 'tap', at: '.hx-ln .hb' }],
      check: (e) => (e.k === 'link' ? { done: e.v === '투' ? '투자자별 매매동향이 열리는 단추입니다. 화면을 따로 찾지 않아도 이 종목으로 바로 열립니다.' : '다른 단추도 이렇게 관련 화면을 엽니다.' } : null) },
    { ch: 1, title: '먼저 금액부터 정하기', say: '호가를 누르기 전에 <b>수량 줄</b>에서 얼마어치인지 정합니다. 비율(100%)은 계좌가 커지면 주문도 저절로 커지므로, 연습은 <b>고정 금액</b>으로 시작합니다.', act: '<b>[100만원]</b>을 누르십시오. 왼쪽 수량 칸이 주식 수로 바뀝니다.',
      at: [{ t: '.hx-ps [data-u="만"]', l: '여기 누르기' }], ghost: [{ do: 'tap', at: '.hx-ps [data-u="만"]' }], setup: (w) => { needMan(w); },
      check: (e, w) => (e.k === 'qty' ? (e.u === '만' ? { done: '100만원 → ' + MT.fmt(w.qty('buy')) + '주. 주가가 달라도 금액은 늘 같습니다.' } : { bad: '고정 금액(만원) 단추를 누르십시오.' }) : null) },
    { ch: 1, title: '톱니바퀴: 주문설정', say: '빠른 수량 단추의 값은 <b>주 · % · 금액</b> 중에서 정할 수 있습니다. <b>주문확인창 보기</b>와 <b>한번 클릭시 주문전송</b>(원클릭)도 여기 있습니다. 익숙해질 때까지는 더블클릭을 권합니다.', act: '<b>⚙</b>를 열고 내용을 본 뒤 <b>[확인]</b>을 누르십시오.',
      at: [{ t: '.hx-gear', l: '① ⚙ 열기' }, { t: '.hx-pop:not([hidden]) .ok', l: '② 확인' }], ghost: [{ do: 'tap', at: '.hx-gear' }],
      check: (e) => (e.k === 'gear' ? { done: '단추 값은 다음에도 그대로 남습니다.' } : null) },
    { ch: 1, title: '바로 사기 (현재가 위 칸)', say: '현재가보다 <b>2호가 위</b>의 매수 칸을 누르면, 그 값까지 나와 있는 매도 잔량을 사서 <b>바로 체결</b>됩니다. 다 체결되면 주문 숫자가 남지 않고, 잔량보다 많이 주문하면 못 산 수량만 ◆로 남습니다.', act: '오른쪽 분홍 칸의 강조된 줄에서 주문하십시오.',
      at: [{ t: 'buy:2', l: '*' }], ghost: [{ do: 'tap', at: 'buy:2' }], setup: (w) => { w.setQty(100, '만'); },
      check: (e) => (e.k !== 'order' ? null : e.err ? { bad: '주문이 나가지 않았습니다. 수량을 확인하십시오.' } : e.side !== 'buy' ? { bad: '왼쪽은 매도 칸입니다.' } : e.filled && !e.id ? { done: '바로 체결됐습니다. 가격 옆 <b>●</b>가 내 매입단가입니다.' } : { bad: '현재가와 같거나 아래라서 대기 주문이 됐습니다.' }) },
    { ch: 1, title: '걸어 두기 (현재가 아래 칸)', say: '현재가보다 <b>아래</b> 매수 칸은 바로 체결되지 않고 기다립니다. 걸린 주문은 <b>◆수량(건수)</b>로 그 줄에 남고, 체결되면 사라집니다.', act: '현재가 2호가 아래 매수 칸에 주문을 걸어 보십시오.',
      at: [{ t: 'buy:-2', l: '*' }], ghost: [{ do: 'tap', at: 'buy:-2' }], setup: (w) => { w.setQty(100, '만'); },
      check: (e) => (e.k !== 'order' ? null : e.err || e.side !== 'buy' ? { bad: '매수 칸(오른쪽)에 걸어 보십시오.' } : e.id ? { done: '◆' + MT.fmt(e.qty) + '(1) = ' + MT.fmt(e.qty) + '주짜리 주문 1건이 대기 중입니다.' } : { bad: '현재가 위라서 바로 체결됐습니다. 아래 칸을 누르십시오.' }) },
    { ch: 1, title: '왼쪽 파랑과 오른쪽 분홍의 차이', say: '같은 줄이라도 <b>왼쪽은 팔기, 오른쪽은 사기</b>이고, 바로 체결되는 자리가 위아래로 반대입니다.<table class="ht-lr"><tr><th></th><th class="s">파랑 = 매도</th><th class="b">분홍 = 매수</th></tr><tr><th>현재가 위</th><td>걸고 기다림</td><td><b>바로 삼</b></td></tr><tr><th>현재가·아래</th><td><b>바로 팖</b></td><td>걸고 기다림</td></tr></table>파랑은 <b>가진 주식이 있어야</b> 주문됩니다.', act: '현재가 2호가 위 <b>같은 줄</b>에서 <b>오른쪽</b>으로 사고, 이어서 <b>왼쪽</b>을 눌러 보십시오.',
      at: [{ t: 'buy:2', l: '① *' }, { t: 'sell:2', l: '② *' }], ghost: [{ do: 'tap', at: 'buy:2' }, { do: 'tap', at: 'sell:2' }], setup: (w, m) => { w.setQty(100, '만'); m.p = up(w.pad.price, 2); }, after: () => {},
      check: (e, w, m) => {
        if (e.k !== 'order') return null;
        if (e.side === 'buy') return e.err ? { bad: '주문이 나가지 않았습니다.' } : e.price === m.p ? { wait: '① 오른쪽 = 바로 샀습니다. ② 이제 <b>같은 줄 왼쪽 파란 칸</b>을 누르십시오.' } : { bad: '현재가 2호가 위 줄이 아닙니다.' };
        if (e.err) return { bad: '가진 주식이 없어 매도 주문이 나가지 않습니다. 오른쪽에서 먼저 사십시오.' };
        return e.price === m.p ? { done: '같은 줄인데 오른쪽은 바로 사졌고, 왼쪽은 <b>◆로 기다립니다</b>. 지금 바로 팔려면 왼쪽 파란 칸을 <b>현재가나 그 아래</b>에서 누릅니다.' } : { bad: e.filled ? '현재가나 그 아래의 파란 칸이라 바로 팔렸습니다. 이번에는 2호가 위 같은 줄입니다.' : '2호가 위 같은 줄의 왼쪽 칸입니다.' };
      } },
    { ch: 1, title: '시장가 주문', say: '맨 윗줄 종류가 <b>시장가주문</b>이면, 그 줄의 양쪽 끝 칸이 시장가 매도·매수 칸입니다. 값을 정하지 않고 나와 있는 호가를 차례로 받습니다. 빠르지만 얇은 호가에서는 크게 미끄러집니다. ⚠ 바로 아랫줄 끝 칸은 <b>상한가</b>, 아래쪽 끝 칸은 <b>하한가</b> 주문이니 헷갈리지 마십시오.', act: '보유 주식을 <b>[100%]</b>로 정하고, 맨 윗줄 왼쪽 <b>시장가</b> 칸에서 모두 파십시오.',
      at: [{ t: '.hx-ps [data-u="%"]', l: '① 100%' }, { t: '.z.sell[data-kind="m"]', l: '② *' }], ghost: [{ do: 'tap', at: '.hx-ps [data-u="%"]' }, { do: 'tap', at: '.z.sell[data-kind="m"]' }], setup: (w) => { needPct(w); w.setQty(20, '주'); }, pos: 300,
      check: (e, w) => (e.k !== 'order' ? null : !e.market || e.side !== 'sell' ? { bad: '맨 윗줄 왼쪽 시장가 칸입니다.' } : w.pad.pos.qty ? { bad: '일부만 팔렸습니다. 수량을 100%로 정하십시오.' } : { done: '전량 정리됐습니다. 급할 때 가장 빠른 길입니다.' }) },

    { ch: 2, title: '정정: 끌어서 옮기기', say: '걸린 주문의 <b>◆숫자</b>를 잡아 다른 가격 줄에 놓으면 <b>정정</b>됩니다. 정정한 주문은 그 가격 대기 줄의 <b>맨 뒤</b>로 갑니다. 실제 창에서는 정정 확인 창이 뜰 수 있습니다.', act: '◆를 잡아 <b>2호가 위</b>로 옮기십시오.',
      at: [{ t: '.hx-body .hx-o', l: '① 끌어서' }, { t: 'buy:-2', l: '② 여기에' }], ghost: [{ do: 'drag', at: '.hx-body .hx-o', to: 'buy:-2' }], setup: (w) => ord(w, 'buy', -4),
      check: (e) => (e.k === 'modify' ? { done: won(e.from) + ' → ' + won(e.to) + ' 정정했습니다.' } : e.k === 'cancel' ? { bad: '취소됐습니다. 가격 줄에 놓아야 정정입니다.' } : null) },
    { ch: 2, title: '취소: 취소주문 칸에 놓기', say: '◆를 끌어 <b>[취소주문]</b> 칸에 놓으면 그 주문이 취소됩니다.', act: '◆를 잡아 <b>[취소주문]</b>에 놓으십시오.',
      at: [{ t: '.hx-body .hx-o', l: '① 끌어서' }, { t: '.drop.lo', l: '② 여기에' }], ghost: [{ do: 'drag', at: '.hx-body .hx-o', to: '.drop.lo' }], setup: (w) => ord(w, 'buy', -3),
      check: (e) => (e.k === 'cancel' ? { done: '취소했습니다.' } : e.k === 'modify' ? { bad: '다른 가격에 놓아 정정됐습니다.' } : null) },
    { ch: 2, title: '한꺼번에 취소', say: '주문이 여러 건이면 맨 아랫줄 <b>합계 숫자</b>를 [취소주문]에 놓거나 <b>[일괄취소]</b>를 누릅니다. 위의 일괄취소는 매도, 아래의 일괄취소는 매수입니다. 합계 숫자를 <b>가격 줄</b>에 놓으면 취소가 아니라 <b>일괄정정</b>입니다.', act: '매수 주문 3건을 아래 <b>[일괄취소]</b>로 모두 지우십시오.',
      at: [{ t: '.ca-buy', l: '여기 누르기' }, { t: '.sum[data-sum="buy"]', l: '또는 끌기' }], ghost: [{ do: 'tap', at: '.ca-buy' }], setup: (w) => { [-1, -2, -3].forEach((n) => ord(w, 'buy', n)); },
      check: (e, w) => (e.k === 'cancelAll' ? (w.pad.orders.length ? { bad: '위쪽은 매도 일괄취소입니다. 아래쪽을 누르십시오.' } : { done: '한 번에 모두 지웠습니다. 나가기 전에 미체결을 남기지 마십시오.' }) : null) },

    { ch: 3, title: '설정 칸 열기 · 현재가 중앙', say: '가격이 크게 움직여 현재가가 화면 밖으로 나갔습니다. <b>[설정 열기]</b>를 누르면 오른쪽에 설정 칸이 나오고, <b>[현재가 중앙]</b>이 현재가를 가운데로 되돌립니다.', act: '[설정 열기] → <b>[현재가 중앙]</b>을 누르십시오.',
      at: [{ t: '.hx-center', l: '② 현재가 중앙' }, { t: '.hx-extb:not(.on)', l: '① 설정 열기' }], ghost: [{ do: 'tap', at: '.hx-extb:not(.on)' }], setup: (w) => { w.move(up(w.pad.price, 16)); },
      check: (e) => (e.k === 'center' ? { done: '현재가(노란 테두리)가 가운데로 돌아왔습니다. VI 앞뒤처럼 크게 움직일 때 씁니다.' } : null) },
    { ch: 3, title: '호가 단위 묶어 보기', ext: true, say: '호가가 촘촘한 종목은 <b>단위</b>를 키우면 여러 호가를 한 줄로 더해 보여 줍니다. 멀리 있는 큰 매물대를 찾을 때 씁니다.', act: '단위를 <b>5</b>로 바꾸십시오.',
      at: [{ t: '.hx-unit select', l: '5 고르기' }], check: (e) => (e.k === 'unit' ? (e.v === 5 ? { done: '한 줄이 5호가씩입니다. 주문할 때는 다시 1로 두는 편이 안전합니다.' } : { bad: '5를 고르십시오.' }) : null) },
    { ch: 3, title: '다중호가매매 — 수량이 나뉘지 않습니다', ext: true, say: '한 번 눌러 여러 호가에 주문을 깝니다. 매수는 <b>아래로</b>, 매도는 <b>위로</b> 깔립니다. ⚠ 수량은 <b>나뉘지 않고 칸마다 그대로</b> 들어갑니다. 10주 × 2호가 = <b>20주</b>입니다.', act: '<b>다중호가매매</b>를 켜고, 현재가 1호가 아래 매수 칸에 주문하십시오 (수량 10주).',
      at: [{ t: '.hx-multi', l: '① 켜기' }, { t: 'buy:-1', l: '② *' }], ghost: [{ do: 'tap', at: '.hx-multi' }, { do: 'tap', at: 'buy:-1' }], setup: (w) => { w.setQty(10, '주'); },
      check: (e) => (e.k === 'multi' ? { done: MT.fmt(e.qty) + '주 × ' + e.n + '칸 = <b>' + MT.fmt(e.total) + '주</b>가 나갔습니다. 총 금액을 먼저 호가수로 나눠 수량을 정하십시오.' } : e.k === 'order' && !e.multi ? { bad: '다중호가매매를 먼저 켜십시오.' } : null) },
    { ch: 3, title: '원클릭 취소', ext: true, say: '끌지 않고 <b>한 번 눌러</b> 취소하는 표시를 켭니다. 호가가 빨리 움직일 때 끌기보다 빠릅니다.', act: '<b>원클릭 취소</b>를 켜고, ◆ 옆 <b>✕</b>를 누르십시오.',
      at: [{ t: '.hx-onec', l: '① 켜기' }, { t: '.hx-body .hx-x', l: '② ✕' }], ghost: [{ do: 'tap', at: '.hx-onec' }], setup: (w) => ord(w, 'buy', -2),
      check: (e) => (e.k === 'cancel' ? (e.how === 'one' ? { done: '바로 취소됐습니다. 실수로도 눌리니 주문 칸과 헷갈리지 마십시오.' } : { bad: '이번에는 ✕를 눌러 취소하십시오.' }) : null) },
    { ch: 3, title: '현금과 신용', ext: true, say: '<b>현금/신용</b>은 이 창에서 나가는 주문의 결제 구분입니다. 신용은 돈을 빌려 사는 주문입니다. <b>종목변경 시 자동</b>을 켜면 보유 잔고에 맞춰 바뀝니다.', act: '지금 <b>신용</b>으로 되어 있습니다. <b>[현금]</b>으로 바꾸십시오.',
      at: [{ t: '.cc-cash', l: '여기 누르기' }], ghost: [{ do: 'tap', at: '.cc-cash' }], setup: (w) => { w.pad.mode = 'credit'; },
      check: (e) => (e.k === 'pay' && e.v === 'cash' ? { done: '주문 전에 이 표시부터 보는 습관을 들이십시오.' } : null) },

    { ch: 4, title: '스탑주문: 손절 예약', ext: true, pos: 200, say: '<b>스탑주문 활성</b>을 켜면 양쪽 바깥에 스탑 칸이 생깁니다. 왼쪽 바깥 칸 = 매도 스탑. 보유 종목의 <b>현재가보다 아래</b>에 걸면, 가격이 거기 닿을 때 매도가 나갑니다. 실제 창에서는 나가는 <b>주문 값</b>을 스탑 칸 맨 위에서 고릅니다 (이 연습판은 2호가 불리한 값).', act: '스탑을 켜고, 현재가 3호가 아래 <b>왼쪽 바깥 칸</b>에 거십시오.',
      at: [{ t: '.hx-stopon', l: '① 켜기' }, { t: 'stopS:-3', l: '② *' }], ghost: [{ do: 'tap', at: '.hx-stopon' }, { do: 'tap', at: 'stopS:-3' }], setup: (w) => { w.setQty(100, '%'); }, after: (win) => { win.drift = -1; },
      check: (e) => (e.k === 'stop' ? (e.err ? { bad: '스탑이 걸리지 않았습니다.' } : e.side !== 'sell' ? { bad: '오른쪽 바깥은 매수 스탑입니다. 왼쪽에 거십시오.' } : e.wrong ? { bad: '현재가와 같거나 위에 건 매도 스탑은 다음 변동에 바로 나갑니다. 아래에 거십시오.' } : { wait: '걸렸습니다. 가격이 내려갑니다 — 닿는 순간을 보십시오.' }) : e.k === 'stopFire' ? { done: '감시가 ' + won(e.trig) + '에 닿아 매도가 나갔습니다.' } : null) },
    { ch: 4, title: '함정: 반대쪽에 건 스탑', ext: true, say: '"싸지면 사야지" 하고 현재가보다 <b>낮은</b> 값에 매수 스탑을 걸면 어떻게 될까요? 조건이 <b>이미 지난 것</b>으로 보아 다음 가격 변동에 <b>현재가 근처로 바로 주문</b>이 나갑니다.', act: '일부러 해 봅니다. 현재가 3호가 아래 <b>오른쪽 바깥 칸</b>에 매수 스탑을 거십시오.',
      at: [{ t: 'stopB:-3', l: '*' }], ghost: [{ do: 'tap', at: 'stopB:-3' }], setup: (w) => { w.stopOn = true; w.setQty(10, '주'); },
      check: (e) => (e.k === 'stop' ? (e.err ? { bad: '걸리지 않았습니다.' } : e.side === 'buy' && e.wrong ? { wait: '걸었습니다. 다음 변동을 보십시오.' } : { bad: '오른쪽 바깥 칸, 현재가보다 아래입니다.' }) : e.k === 'stopFire' ? { done: '싸지지 않았는데도 <b>바로 사졌습니다</b>. 떨어질 때 사려면 그냥 매수 칸에 걸어 두거나, 따로 있는 스탑(조건) 주문 화면을 쓰십시오.' } : null) },
    { ch: 4, title: '종목을 바꾸면 스탑이 사라집니다', ext: true, pos: 200, say: '이 창의 스탑은 <b>창을 닫거나 종목을 바꾸면 모두 지워집니다</b>. 손절을 맡겨 두고 다른 종목을 보면 안 됩니다.', act: '손절 스탑이 걸려 있습니다. 위에서 <b>종목</b>을 바꿔 보십시오.',
      at: [{ t: '.hx-stock', l: '① 종목 바꾸기' }, { t: '.hx-body .hx-s', l: '걸린 스탑' }], setup: (w) => { w.stopOn = true; w.setQty(200, '주'); w.addStop('sell', up(w.pad.price, -3)); },
      check: (e) => (e.k === 'stock' ? { done: '스탑 ' + e.gone + '건이 지워졌습니다. 보유 종목 창은 따로 띄우고, 자리를 비울 때는 <b>서버 감시 방식</b>의 자동 손절 기능을 확인해 쓰십시오.' } : null) },

    { ch: 5, title: '거래소 고르기: KRX와 NXT', say: '거래소를 바꾸면 <b>시세·손익·미체결</b>이 그 거래소 것으로 바뀌고 <b>주문도 그쪽으로</b> 나갑니다. NXT에는 <b>시장가주문이 없습니다</b>.', act: '거래소를 <b>NXT 시세</b>로 바꾸고 주문 종류를 보십시오.',
      at: [{ t: '.hx-ex', l: 'NXT 고르기' }, { t: '.hx-type', l: '주문 종류' }], check: (e) => (e.k === 'ex' && e.ex === 'NXT' ? { done: '시장가주문이 목록에서 사라졌습니다. NXT에서 급히 팔 때는 현재가보다 몇 호가 아래 <b>지정가</b>로 냅니다.' } : null) },
    { ch: 5, title: '지정호가 알림 ▶', say: '가운데 <b>가격 숫자</b>를 누르면 ▶가 붙고, 그 값에 닿을 때 알려 줍니다. 주문이 나가는 것은 아닙니다.', act: '현재가 3호가 위 <b>가격</b>을 누르십시오.',
      at: [{ t: 'price:3', l: '여기 누르기' }], ghost: [{ do: 'point', at: 'price:3' }], after: (win) => { win.drift = 1; },
      check: (e) => (e.k === 'alertSet' ? (e.on ? { wait: '▶가 붙었습니다. 가격이 다가갑니다.' } : null) : e.k === 'alert' ? { done: '알림이 왔습니다. ● 매입단가 · ◆ 미체결 · ▶ 알림, 세 가지만 기억하십시오.' } : e.k === 'order' ? { bad: '주문 칸을 눌렀습니다. 가운데 가격 숫자입니다.' } : null) },
    { ch: 5, title: '실전 전 확인 5가지', say: '<ol><li><b>Enter 주문 막기</b>: 종합환경설정의 주문설정에서 "주문버튼 Enter/Space키 주문 사용 안함"을 켭니다.</li><li><b>미수 체크</b>: 꺼도 미수가 안 생긴다는 뜻이 아닙니다. 증거금률을 따로 확인합니다.</li><li><b>현금/신용</b> 표시를 먼저 봅니다.</li><li><b>수량 단추</b>는 고정 금액으로 둡니다.</li><li><b>보유 종목 창</b>은 공유그룹을 따로 둡니다.</li></ol>', at: [] },
  ];
  H.TOUR.forEach((s) => { s.chapter = C[s.ch]; });
  H.CHAPTERS = C;

  // 사용자가 단추 값을 바꿨어도 걸음에 필요한 단추는 있게 (저장 값은 그대로 두고 이 창에서만)
  function needMan(w) { if (!w.presets.some((p) => p.u === '만')) w.presets[w.presets.length - 1] = { v: 100, u: '만' }; }
  function needPct(w) { if (!w.presets.some((p) => p.u === '%' && p.v === 100)) w.presets[0] = { v: 100, u: '%' }; }

  // ---------- 실전 과제: 시세가 움직인다. still = 걸어 둔 주문이 저절로 체결되면 안 되는 과제 ----------
  const near = (a, b) => Math.abs(a - b) <= b * 0.1;
  H.TASKS = [
    { id: 'amt', say: () => '<b>100만원어치</b>를 지금 바로 사십시오.', setup: needMan,
      check: (e) => (e.k !== 'order' ? null : e.err ? { bad: '주문 안 됨 — 수량부터.' } : e.side !== 'buy' || !e.filled ? { bad: '바로 사는 주문이 아닙니다.' } : near(e.qty * e.price, 1e6) ? { done: '금액을 정하고 바로 샀습니다.' } : { bad: '100만원어치가 아닙니다 (' + MT.fmt(Math.round(e.qty * e.price / 10000)) + '만원).' }) },
    { id: 'rest', still: true, setup: (w, m) => { m.p = up(w.pad.price, -3); }, say: (m) => '<b>' + won(m.p) + '</b>에 <b>100주</b> 매수를 걸어 두십시오.',
      check: (e, w, m) => (e.k !== 'order' ? null : e.side === 'buy' && e.price === m.p && e.qty === 100 ? { done: '정확히 걸었습니다.' } : { bad: won(e.price) + ' · ' + MT.fmt(e.qty) + '주로 나갔습니다.' }) },
    { id: 'move', still: true, setup: (w, m) => { ord(w, 'buy', -4, 50); m.p = up(w.pad.price, -2); }, say: (m) => '걸린 매수 ◆를 <b>' + won(m.p) + '</b>으로 정정하십시오.',
      check: (e, w, m) => (e.k === 'modify' ? (e.to === m.p ? { done: '정정했습니다.' } : { bad: won(e.to) + '에 놓았습니다.' }) : e.k === 'cancel' ? { bad: '취소됐습니다.' } : null) },
    { id: 'drop', still: true, setup: (w) => { ord(w, 'sell', 3, 50); }, pos: 100, say: () => '걸어 둔 <b>매도</b> 주문을 취소하십시오 (방법은 자유).',
      check: (e, w) => ((e.k === 'cancel' || e.k === 'cancelAll') && !w.pad.orders.length ? { done: '취소했습니다.' } : e.k === 'cancelAll' ? { bad: '매수 쪽 일괄취소였습니다.' } : e.k === 'modify' ? { bad: '정정됐습니다.' } : null) },
    { id: 'out', pos: 300, setup: (w) => { needPct(w); w.setQty(10, '주'); }, say: () => '위험합니다. 보유 <b>전량을 시장가로</b> 파십시오.',
      check: (e, w) => (e.k !== 'order' ? null : e.side === 'sell' && !w.pad.pos.qty ? { done: '전량 정리했습니다.' } : { bad: w.pad.pos.qty + '주가 남았습니다.' }) },
    { id: 'multi', still: true, ext: true, setup: (w, m) => { m.p = up(w.pad.price, -1); w.setQty(90, '주'); }, say: (m) => '<b>합계 90주</b>를 <b>' + won(m.p) + '</b>부터 아래로 <b>3호가 · 1틱</b> 간격으로 까십시오.',
      check: (e, w, m) => (e.k === 'multi' ? (e.total === 90 && e.n === 3 && e.gap === 1 && e.price === m.p ? { done: '30주 × 3칸 = 90주.' } : { bad: '합계 ' + MT.fmt(e.total) + '주 · ' + e.n + '칸 · ' + e.gap + '틱. 칸마다 같은 수량이 들어갑니다.' }) : e.k === 'order' && !e.multi ? { bad: '다중호가를 켜지 않았습니다.' } : null) },
    { id: 'stop', still: true, ext: true, pos: 200, setup: (w, m) => { w.stopOn = true; w.setQty(100, '%'); m.p = up(w.pad.price, -3); }, say: (m) => '보유 전량에 <b>' + won(m.p) + '</b> 손절 스탑을 거십시오.',
      check: (e, w, m) => (e.k === 'stop' ? (e.side === 'sell' && e.trig === m.p && e.qty === 200 ? { done: '손절 예약을 걸었습니다.' } : { bad: '매도(왼쪽 바깥) · ' + won(m.p) + ' · 전량이 아닙니다.' }) : e.k === 'order' ? { bad: '스탑이 아니라 일반 주문이 나갔습니다.' } : null) },
    { id: 'nxt', still: true, setup: (w, m) => { m.p = up(w.pad.price, -2); w.setQty(50, '주'); }, say: (m) => '<b>NXT</b>로 바꿔 <b>' + won(m.p) + '</b>에 <b>50주</b> 매수를 거십시오.',
      check: (e, w, m) => (e.k !== 'order' ? null : e.ex !== 'NXT' ? { bad: 'KRX로 주문이 나갔습니다.' } : e.side === 'buy' && e.price === m.p && e.qty === 50 ? { done: 'NXT로 걸었습니다.' } : { bad: won(e.price) + ' · ' + MT.fmt(e.qty) + '주로 나갔습니다.' }) },
    { id: 'credit', still: true, ext: true, setup: (w, m) => { w.pad.mode = 'credit'; w.setQty(30, '주'); m.p = up(w.pad.price, -2); }, say: (m) => '<b>현금</b>으로 <b>' + won(m.p) + '</b>에 <b>30주</b> 매수를 거십시오.',
      check: (e, w, m) => (e.k !== 'order' ? null : w.pad.mode === 'credit' ? { bad: '신용으로 주문이 나갔습니다!' } : e.side === 'buy' && e.price === m.p && e.qty === 30 ? { done: '현금으로 바꾸고 걸었습니다.' } : { bad: won(e.price) + ' · ' + MT.fmt(e.qty) + '주로 나갔습니다.' }) },
  ];
  H.score = (miss, sec) => Math.max(0, Math.round(100 - miss * 12 - Math.max(0, sec - 90) / 2));
  H.newWin = function (seed, pos) {
    const s = H.STOCKS ? H.STOCKS[0] : { prev: 48000, price: 49300 };
    return new H.Win({ seed: seed, prev: s.prev, price: s.price, qty: pos || 0, avg: up(s.price, -4) });
  };
})(typeof window !== 'undefined' ? window : globalThis);
