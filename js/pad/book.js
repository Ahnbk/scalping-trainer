/* 호가창 클릭 주문 연습 — 주문 계산 (화면 없음, 시험 가능). 계획서 docs/order_pad_plan.md §5.
   즉시 주문: 지정 가격까지의 반대편 호가를 좋은 가격부터 차례로 긁는다. 남은 수량은 그 가격에 대기.
   대기 주문: 시세가 그 가격을 '뚫고 지나가야' 체결 (닿기만 하면 대기열 뒤라 미체결).
   정정 = 취소 + 새 가격 대기열 맨 뒤. 실제 주문과는 연결되지 않는다. */
(function (root) {
  const MT = root.MT;
  const up = (p, n) => MT.upTicks(p, n);

  function Pad(opt) {
    opt = opt || {};
    this.rng = MT.rng(opt.seed || 1);
    this.prev = opt.prev || 10000;           // 기준가 (전일 종가)
    this.price = MT.roundTick(opt.price || this.prev);   // 현재가 = 매수 1호가
    this.limit = MT.limitUp(this.prev);
    this.floor = Math.ceil(this.prev * 0.7 / MT.tickSize(this.prev * 0.7)) * MT.tickSize(this.prev * 0.7);
    this.cash = opt.cash == null ? 10000000 : opt.cash;
    this.mode = opt.mode || 'cash';           // cash | credit (신용이면 주문은 나가되 실수로 남는다)
    this.pos = { qty: opt.qty || 0, avg: opt.avg || this.price };
    this.orders = [];                          // 대기 주문 { id, side, price, qty, ahead }
    this.log = [];                             // 모든 동작 기록 (과제 판정이 읽음)
    this.t = 0;
    this.seq = 0;
    this.depth = {};                           // 가격 → 잔량 (내 주문 제외)
    this.fillBook();
  }
  // 현재가 주변 호가 잔량을 채운다. 이미 있는 가격은 그대로 둬서 화면이 덜 흔들린다.
  Pad.prototype.fillBook = function () {
    const lo = up(this.price, -40), hi = Math.min(up(this.price, 41), this.limit);
    for (let p = Math.max(lo, this.floor); p <= hi; p = up(p, 1)) {
      if (this.depth[p] == null) this.depth[p] = Math.round((300 + this.rng() * 2700) / 10) * 10;
    }
  };
  Pad.prototype.ask1 = function () { return this.price >= this.limit ? null : up(this.price, 1); };
  Pad.prototype.side = function (p) { return p > this.price ? 'ask' : 'bid'; }; // 현재가 위 = 매도 잔량, 현재가 이하 = 매수 잔량
  Pad.prototype.qtyAt = function (p) { return this.depth[p] || 0; };
  Pad.prototype.myAt = function (side, p) { return this.orders.filter((o) => o.side === side && o.price === p); };
  Pad.prototype.held = function () { // 팔 수 있는 수량 = 보유 - 대기 중인 매도
    return this.pos.qty - this.orders.filter((o) => o.side === 'sell').reduce((a, o) => a + o.qty, 0);
  };
  // 수량 단추: 매수는 예수금 비율, 매도는 청산 가능 수량 비율 (실시간 연동)
  Pad.prototype.qtyFor = function (side, pct, price) {
    if (side === 'buy') return Math.max(0, Math.floor(this.cash * pct / 100 / (price || this.price)));
    return Math.max(0, Math.floor(this.held() * pct / 100));
  };

  function note(pad, e) { e.t = pad.t; e.mode = pad.mode; pad.log.push(e); return e; }

  // 새 주문. 반환: { order(남은 대기 주문 또는 null), fills: [{price, qty}], err }
  Pad.prototype.place = function (side, price, qty, extra) {
    price = MT.roundTick(price);
    if (!(qty > 0)) return note(this, Object.assign({ kind: 'order', side: side, price: price, qty: 0, err: 'qty' }, extra));
    if (price > this.limit || price < this.floor) return note(this, Object.assign({ kind: 'order', side: side, price: price, qty: qty, err: 'range' }, extra));
    if (side === 'sell' && qty > this.held()) qty = this.held();
    if (side === 'sell' && qty <= 0) return note(this, Object.assign({ kind: 'order', side: side, price: price, qty: 0, err: 'noQty' }, extra));
    if (side === 'buy' && qty * price > this.cash) qty = Math.floor(this.cash / price);
    if (side === 'buy' && qty <= 0) return note(this, Object.assign({ kind: 'order', side: side, price: price, qty: 0, err: 'noCash' }, extra));
    const fills = [];
    let left = qty;
    if (side === 'buy') {
      for (let p = this.ask1(); p != null && p <= price && left > 0; p = p >= this.limit ? null : up(p, 1)) {
        const q = Math.min(left, this.qtyAt(p));
        if (q > 0) { fills.push({ price: p, qty: q }); this.depth[p] -= q; left -= q; }
      }
    } else {
      for (let p = this.price; p >= price && left > 0 && p >= this.floor; p = up(p, -1)) {
        const q = Math.min(left, this.qtyAt(p));
        if (q > 0) { fills.push({ price: p, qty: q }); this.depth[p] -= q; left -= q; }
      }
    }
    fills.forEach((f) => this.apply(side, f.price, f.qty));
    let order = null;
    if (left > 0) {
      order = { id: ++this.seq, side: side, price: price, qty: left, ahead: this.qtyAt(price) };
      this.orders.push(order);
    }
    const e = note(this, Object.assign({ kind: 'order', side: side, price: price, qty: qty, filled: qty - left, fills: fills, id: order ? order.id : null }, extra));
    return e;
  };
  Pad.prototype.apply = function (side, price, qty) {
    if (side === 'buy') {
      const cost = price * qty;
      this.pos.avg = (this.pos.avg * this.pos.qty + cost) / (this.pos.qty + qty);
      this.pos.qty += qty; this.cash -= cost;
    } else {
      this.pos.qty -= qty; this.cash += price * qty;
      if (!this.pos.qty) this.pos.avg = 0;
    }
  };
  // 다중호가: n칸에 나눠 깐다. 매수는 지정 가격부터 아래로, 매도는 위로.
  Pad.prototype.placeMulti = function (side, price, qty, n) {
    const each = Math.floor(qty / n), out = [];
    let p = MT.roundTick(price);
    for (let i = 0; i < n; i++) {
      const q = i === n - 1 ? qty - each * (n - 1) : each;
      out.push(this.place(side, p, q, { multi: n, part: i + 1 }));
      p = up(p, side === 'buy' ? -1 : 1);
    }
    note(this, { kind: 'multi', side: side, price: MT.roundTick(price), qty: qty, n: n });
    return out;
  };
  Pad.prototype.find = function (id) { return this.orders.find((o) => o.id === id); };
  Pad.prototype.modify = function (id, price) {
    const o = this.find(id);
    if (!o) return note(this, { kind: 'modify', id: id, err: 'gone' });
    price = MT.roundTick(price);
    if (price === o.price) return note(this, { kind: 'modify', id: id, from: o.price, to: price, same: true });
    const from = o.price;
    this.orders = this.orders.filter((x) => x !== o);
    const e = note(this, { kind: 'modify', id: id, side: o.side, from: from, to: price, qty: o.qty });
    const r = this.place(o.side, price, o.qty, { fromModify: id });
    e.newId = r.id; e.filled = r.filled;
    return e;
  };
  Pad.prototype.cancel = function (id, how) {
    const o = this.find(id);
    if (!o) return note(this, { kind: 'cancel', id: id, err: 'gone' });
    this.orders = this.orders.filter((x) => x !== o);
    return note(this, { kind: 'cancel', id: id, side: o.side, price: o.price, qty: o.qty, how: how || 'x' });
  };
  Pad.prototype.cancelAll = function () {
    const n = this.orders.length;
    this.orders = [];
    return note(this, { kind: 'cancelAll', n: n });
  };
  Pad.prototype.setMode = function (m) { this.mode = m; return note(this, { kind: 'mode', to: m }); };

  // 시세 이동. 대기 주문은 가격을 '뚫고' 지나갈 때만 체결.
  Pad.prototype.moveTo = function (p, quiet) {
    p = Math.min(this.limit, Math.max(this.floor, MT.roundTick(p)));
    const was = this.price;
    this.price = p;
    this.fillBook();
    const done = [];
    this.orders.slice().forEach((o) => {
      const through = o.side === 'buy' ? p < o.price : p > o.price;
      if (through) {
        this.orders = this.orders.filter((x) => x !== o);
        this.apply(o.side, o.price, o.qty);
        done.push(note(this, { kind: 'fill', id: o.id, side: o.side, price: o.price, qty: o.qty }));
      }
    });
    if (!quiet && was !== p) note(this, { kind: 'move', from: was, to: p });
    return done;
  };
  // 실전 연습용: 한 번에 -2~+2호가 무작위 이동
  Pad.prototype.wiggle = function () {
    this.t++;
    const n = Math.round((this.rng() - 0.5) * 4);
    return n ? this.moveTo(up(this.price, n)) : [];
  };
  // 화면 줄: 현재가 기준 위로 a칸, 아래로 b칸 (offset만큼 밀어서). 각 줄 { price, side, qty, mineBuy, mineSell }
  Pad.prototype.rows = function (a, b, offset) {
    const center = up(this.price, offset || 0);
    const out = [];
    for (let i = a; i >= -b + 1; i--) {
      const p = up(center, i);
      if (p > this.limit || p < this.floor) continue;
      out.push({ price: p, side: this.side(p), qty: this.qtyAt(p), cur: p === this.price, lim: p === this.limit,
        buys: this.myAt('buy', p), sells: this.myAt('sell', p) });
    }
    return out;
  };
  MT.Pad = Pad;
})(typeof window !== 'undefined' ? window : globalThis);
