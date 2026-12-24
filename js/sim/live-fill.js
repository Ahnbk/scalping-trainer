/* 하루 실전 3단계의 체결 (spec.real일 때만): 호가에 남은 만큼만 사고, 빠질 때는 아래 호가로 밀려 팔린다.
   이어서 체결된 물량은 처음 매수 기록에 더한다 → 매수 "횟수"를 세는 채점은 달라지지 않는다. 돈 계산(평단·실현)은 실제 체결값 그대로. */
(function (root) {
  const MT = root.MT, P = MT.Sim.prototype;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const stopped = (s) => s.status === 'vi' || s.status === 'auction';

  // 몰리는 정도 0~1: 초당 체결 수 × 그쪽 비율
  function heat(s, side) { const g = s.curSeg || {}, b = g.buy == null ? 0.5 : g.buy; return clamp((g.tempo == null ? 3 : g.tempo) * (side === 'buy' ? b : 1 - b) / 10, 0, 1); }
  // 최근 2초 동안 1초에 몇 % 움직였나 (+ 오름)
  function speed(s) { const a = s.hist, n = a.length; return n < 3 || a[n - 3].d !== a[n - 1].d ? 0 : (a[n - 1].p / a[n - 3].p - 1) * 50; }

  // 그 순간 내 차례까지 남아 있는 비율. 몰릴 때는 앞사람들이 거의 다 가져가는 초가 있다 (같은 시세·같은 초면 같은 값)
  function room(sim, s, side) {
    const h = heat(s, side), r = MT.rng((Math.floor(sim.t) * 7919 + s.def.prev * 31 + (side === 'buy' ? 1 : 2)) >>> 0); r();
    return r() < h * 0.6 ? 0.02 + 0.13 * r() : 1 - 0.55 * h;
  }

  function addBuy(sim, e, px, qty) {
    const p = sim.pos;
    p.avg = (p.avg * p.qty + px * qty) / (p.qty + qty); p.qty += qty; p.cost += px * qty;
    e.won = (e.won || 0) + px * qty; e.qty += qty; e.price = Math.round(e.won / e.qty);
  }

  P.realBuy = function (won, tag) {
    const s = this.target(), asks = s.book.asks, px = Math.min(MT.upTicks(asks[0].price, 1), s.limit); // +2호가 지정가
    const want = Math.max(1, Math.floor((won || this.spec.betWon || 1e7) / px)), cut = room(this, s, 'buy');
    let left = want; const e = { t: this.t, type: 'buy', price: px, qty: 0, pct: s.pctNow(), tag: tag || null };
    const min = Math.ceil(want * 0.3);
    this.pos.entries++;
    asks.filter((a) => a.price <= px).forEach((a, i, all) => {
      let n = Math.min(left, Math.floor(a.qty * cut));
      if (i === all.length - 1) n = Math.min(left, Math.max(n, min - (want - left))); // 적어도 30%는 잡힌다
      if (n > 0) { addBuy(this, e, a.price, n); left -= n; }
    });
    e.want = want;
    this.log.push(e);
    if (left > 0) (this.orders || (this.orders = [])).push({ id: this.orderSeq = (this.orderSeq || 0) + 1, side: 'buy', price: px, qty: left, tag: e.tag, t: this.t, day: s.dayNo, rem: true, entry: e });
    return e;
  };

  P.realSell = function (frac, type) {
    const p = this.pos, s = this.target(), qty = frac >= 1 ? p.qty : Math.max(1, Math.floor(p.qty * frac));
    const v = speed(s), cut = (1 - 0.5 * heat(s, 'sell')) * (1 - clamp(-v, 0, 1) * 0.6); // 빠지는 중에는 받치던 주문도 사라진다
    const bid1 = s.book.bids[0].price, late = clamp(Math.round(-v * 0.4 / 100 * bid1 / MT.tickSize(bid1)), 0, 4); // 누르고 닿기까지 0.4초
    let left = qty, got = 0, low = bid1;
    s.book.bids.forEach((b) => { if (left <= 0) return; low = b.price; const n = Math.min(left, Math.floor(b.qty * cut)); got += n * Math.max(s.lower, MT.upTicks(b.price, -late)); left -= n; });
    if (left > 0) got += left * Math.max(s.lower, MT.upTicks(low, -1 - late));
    const avg = got / qty;
    p.realized += (avg - p.avg) * qty; p.qty -= qty;
    const e = { t: this.t, type: type || (frac >= 1 ? 'sellAll' : 'sellHalf'), price: Math.round(avg), qty: qty, ret: (avg / p.avg - 1) * 100, slip: Math.max(0, Math.round((bid1 - avg) / MT.tickSize(bid1))) };
    this.log.push(e); return e;
  };

  // 걸어 둔 주문: 반대쪽 호가에 있는 만큼만. 반환 = 이번에 체결된 만큼의 알림
  P.realRest = function () {
    const s = this.target(), out = [];
    if (stopped(s)) return out;
    (this.orders || []).slice().forEach((o) => {
      if (this.orders.indexOf(o) < 0) return; // 같은 걸음에 앞의 매도가 거둔 주문
      const buy = o.side === 'buy', book = (buy ? s.book.asks : s.book.bids).filter((x) => (buy ? x.price <= o.price : x.price >= o.price));
      if (!book.length) return;
      const can = Math.max(1, Math.floor(book.reduce((a, x) => a + x.qty, 0) * room(this, s, o.side) * 0.3)); // 한 걸음(0.25초)에 새로 나오는 만큼만
      const n = Math.min(o.qty, can, buy ? Infinity : this.pos.qty); if (n <= 0) return;
      o.qty -= n; if (!o.qty) this.cancelRest(o.id);
      let e = o.entry, less = 0;
      if (buy) {
        if (!e) { e = o.entry = { t: this.t, type: 'buy', price: o.price, qty: 0, want: o.qty + n, pct: s.pctNow(), tag: o.tag, rest: true }; this.pos.entries++; this.log.push(e); }
        addBuy(this, e, o.price, n);
      } else {
        const p = this.pos; p.realized += (o.price - p.avg) * n; p.qty -= n;
        if (!e) { e = o.entry = { t: this.t, type: 'sellHalf', price: o.price, qty: 0, ret: (o.price / p.avg - 1) * 100, rest: true }; this.log.push(e); }
        e.qty += n; e.t = this.t; e.type = p.qty ? 'sellHalf' : 'sellAll';
        less = this.dropRemain(); // 바로 팔 때와 같게: 팔기 시작하면 덜 산 나머지는 거둔다
      }
      out.push({ t: this.t, type: e.type, price: o.price, qty: n, ret: e.ret, rest: true, rem: !!o.rem, left: o.qty, dropped: less });
    });
    return out;
  };

  // 덜 산 나머지 거두기 (팔기 시작하면 더 사지 않는다) → 거둔 주식 수
  P.dropRemain = function () { const a = (this.orders || []).filter((o) => o.rem); this.orders = (this.orders || []).filter((o) => !o.rem); return a.reduce((n, o) => n + o.qty, 0); };

  // 사려던 금액 가운데 실제로 산 비율 0~1 (하루 손익은 산 만큼만 더한다). 모두 체결됐거나 들고 시작한 판은 1
  MT.boughtShare = function (sim) {
    const e = sim.log.find((x) => x.type === 'buy');
    return !sim.real || !e || e.auto || !(e.want > e.qty) ? 1 : Math.min(1, sim.pos.cost / (e.want * e.price));
  };
})(typeof window !== 'undefined' ? window : globalThis);
