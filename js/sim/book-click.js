/* 기존 훈련의 주문 호가창을 눌러 주문하기 (책 3.4절). 주문은 view.js의 act()를 그대로 불러 점수·판정은 바뀌지 않는다.
   오른쪽(매수) 칸 = 현재가 1~3호가 위면 즉시 매수 · 왼쪽(매도) 칸 = 현재가~2호가 아래면 즉시 매도.
   좁은 호가창(한 줄짜리)은 위쪽 줄 = 매수, 아래쪽 줄 = 매도. 대기 주문은 '호가창 클릭 주문 연습'에서 연습한다. */
(function (root) {
  const MT = root.MT;
  function ticks(a, b) { let n = 0, p = Math.min(a, b); const q = Math.max(a, b); while (p < q && n < 200) { p = MT.upTicks(p, 1); n++; } return n; }

  // cfg: { el, stock(), buy(), sell(), say(text, cls), click(): 'double'|'one', on(): 주문 받을 때인지 }
  MT.bookClick = function (cfg) {
    let arm = null;
    function where(t, x) {
      const row = t.closest('.br');
      if (!row || !row.dataset.p) return null;
      const p = +row.dataset.p;
      const compact = cfg.el.classList.contains('compact');
      let side = null;
      if (compact) side = row.classList.contains('ask') ? 'buy' : row.classList.contains('bid') ? 'sell' : null;
      else if (t.closest('.q.b')) side = 'buy';
      else if (t.closest('.q.a')) side = 'sell';
      else if (x != null && !t.closest('.px')) { // 칸 사이 틈을 눌렀을 때: 가로 위치로 판단
        const a = row.querySelector('.q.a'), b = row.querySelector('.q.b');
        if (b && x >= b.getBoundingClientRect().left) side = 'buy'; else if (a && x <= a.getBoundingClientRect().right) side = 'sell';
      }
      return side ? { side: side, price: p } : null;
    }
    // 누른 칸에 '◆ 주문' 표시 → 바로 체결되면 잠깐 뒤 사라짐 (실제 HTS: 즉시 체결 주문은 미체결 칸에 남지 않음)
    function flash(r, side) {
      if (!r || typeof document === 'undefined') return;
      const f = document.createElement('div');
      f.className = 'bc-flash ' + side;
      f.textContent = '◆ ' + (side === 'buy' ? '매수' : '매도') + ' 주문 → 체결';
      f.style.left = Math.round(r.left + r.width / 2) + 'px'; f.style.top = Math.round(r.top + r.height / 2) + 'px';
      document.body.appendChild(f);
      setTimeout(() => f.remove(), 1100);
    }
    function go(c) {
      const s = cfg.stock();
      if (c.side === 'buy') {
        if (c.price <= s.price) { cfg.say('현재가와 같거나 아래 칸 = 대기 주문 — 이 훈련은 즉시 주문만 받습니다 (대기는 "호가창 클릭 주문 연습")', 'warn'); return; }
        const n = ticks(s.price, c.price);
        if (n > 3) cfg.say(n + '호가 위 — 1~3호가 위가 한도입니다 (미끄러짐 주의)', 'warn');
        cfg.buy(); flash(c.r, 'buy');
      } else {
        if (c.price > s.price) { cfg.say('현재가 위 매도 칸 = 목표가에 걸어 두는 대기 주문 — 이 훈련은 즉시 매도만 받습니다', 'warn'); return; }
        cfg.sell(); flash(c.r, 'sell');
      }
    }
    cfg.el.addEventListener('pointerdown', (e) => {
      if (!cfg.on() || e.target.closest('.cb')) return;
      const c = where(e.target, e.clientX);
      if (!c) return;
      e.preventDefault();
      c.r = (e.target.closest('.q') || e.target.closest('.br') || e.target).getBoundingClientRect();
      const key = c.side + c.price;
      if (cfg.click() === 'one') { arm = null; go(c); return; }
      if (arm && arm.key === key && Date.now() - arm.t < 900) { arm = null; go(c); return; }
      arm = { key: key, t: Date.now() };
      cfg.say('한 번 더 누르면 ' + (c.side === 'buy' ? '매수' : '매도') + ' (더블클릭 모드 · ' + MT.fmt(c.price) + '원)', '');
    });
    cfg.el.classList.add('clickable');
  };
  // 가이드 손이 누를 칸: 매수 = 매도 2호가(없으면 1호가) 줄의 매수 칸, 매도 = 매수 1호가 줄의 매도 칸
  MT.bookClickSpot = function (el, side) {
    const compact = el.classList.contains('compact');
    if (side === 'buy') {
      const asks = el.querySelectorAll('.br.ask');
      const row = asks[asks.length - 2] || asks[asks.length - 1];
      return row && (compact ? row : row.querySelector('.q.b'));
    }
    const bid = el.querySelector('.br.bid');
    return bid && (compact ? bid : bid.querySelector('.q.a'));
  };
})(typeof window !== 'undefined' ? window : globalThis);
