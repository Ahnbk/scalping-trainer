/* 모의 훈련·짝꿍 게임의 걸어 두기(대기 주문) 계산 — 화면 없음, 시험 가능. 계획서 docs/hts_book_everywhere_plan.md 3단계.
   이 엔진에서 price = 매수 1호가이므로: 매도는 price ≥ 건 값이면 받아 줄 매수가 있어 체결, 매수는 price < 건 값(= 매도 1호가 ≤ 건 값)일 때 체결.
   영상 호가를 재생하는 구간(tape)만은 현재가 = 마지막 체결가라서 호가창의 매도 1호가·매수 1호가로 가린다 (MT.crossNow).
   단일가(VI·동시호가) 중에는 체결하지 않는다. 채점은 sim.log의 체결 기록(시각·값)만 읽으므로, 걸기·정정·취소는 점수에 들어가지 않는다. */
(function (root) {
  const MT = root.MT, P = MT.Sim.prototype;
  const stopped = (s) => s.status === 'vi' || s.status === 'auction';
  // 영상 호가가 나오는 중인가 · 그 값의 주문이 지금 바로 체결될 자리인가 (order-book.js도 같은 것을 쓴다)
  MT.tapeNow = (s) => !!(s.curSeg && s.curSeg.tape && s.book.asks.length && s.book.bids.length);
  MT.crossNow = function (s, side, price) {
    if (MT.tapeNow(s)) return side === 'buy' ? price >= s.book.asks[0].price : price <= s.book.bids[0].price;
    return side === 'buy' ? price > s.price : price <= s.price;
  };
  const list = (sim) => sim.orders || (sim.orders = []);

  P.resting = function (side) { return list(this).filter((o) => !side || o.side === side); };
  P.restQty = function (side) { return this.resting(side).reduce((a, o) => a + o.qty, 0); };
  P.freeQty = function () { return Math.max(0, this.pos.qty - this.restQty('sell')); }; // 팔 수 있는 수량 = 보유 − 걸어 둔 매도

  // 걸기. opt: 매수 { won, tag } · 매도 { frac }
  P.rest = function (side, price, opt) {
    opt = opt || {};
    const s = this.target();
    if (price > s.limit || price < s.lower) return { err: 'range' };
    if (MT.crossNow(s, side, price)) return { err: 'cross' }; // 바로 체결될 자리
    let qty;
    if (side === 'buy') qty = MT.fixedQty && MT.fixedQty(this, 'buy', opt.tag, price) || Math.max(1, Math.floor((opt.won || this.spec.betWon || 1e7) / price));
    else { const free = this.freeQty(); if (!free) return { err: this.pos.qty ? 'allRest' : 'noQty' }; qty = opt.frac >= 1 ? free : Math.min(free, MT.fixedQty && MT.fixedQty(this, 'sell') || Math.max(1, Math.floor(free * opt.frac))); }
    const o = { id: this.orderSeq = (this.orderSeq || 0) + 1, side: side, price: price, qty: qty, tag: opt.tag || null, t: this.t, day: s.dayNo };
    if (MT.planMark && (side === 'buy' || opt.frac < 1)) MT.planMark(this, o, side);
    list(this).push(o);
    return o;
  };
  P.cancelRest = function (id) { const o = list(this).find((x) => x.id === id); if (o) this.orders = this.orders.filter((x) => x !== o); return o || null; };
  P.cancelSide = function (side) { const a = this.resting(side); this.orders = list(this).filter((o) => side && o.side !== side); return a; };

  P.fillRest = function (o, price) {
    this.cancelRest(o.id);
    const k = o.k == null ? {} : { k: o.k };
    const p = this.pos, s = this.target();
    if (o.side === 'buy') {
      p.avg = (p.avg * p.qty + price * o.qty) / (p.qty + o.qty);
      p.qty += o.qty; p.entries++; p.cost += price * o.qty;
      const e = Object.assign({ t: this.t, type: 'buy', price: Math.round(price), qty: o.qty, pct: s.pctNow(), tag: o.tag, rest: true }, k);
      this.log.push(e); return e;
    }
    const qty = Math.min(o.qty, p.qty); if (!qty) return null;
    p.realized += (price - p.avg) * qty; p.qty -= qty;
    const e = Object.assign({ t: this.t, type: p.qty ? 'sellHalf' : 'sellAll', price: Math.round(price), qty: qty, ret: (price / p.avg - 1) * 100, rest: true }, k);
    this.log.push(e); return e;
  };
  // 하루가 끝나면 남은 주문은 사라진다 (다음 날로 넘어가지 않음). 지운 개수는 expired에 → 화면이 알린다
  P.expireRest = function () {
    const d = this.target().dayNo, keep = list(this).filter((o) => o.day === d);
    this.expired = (this.expired || 0) + this.orders.length - keep.length; this.orders = keep;
  };
  // 시세가 한 걸음 간 뒤 부른다 → 체결 기록 목록
  P.checkRest = function () {
    this.expireRest();
    const s = this.target(); if (!list(this).length || stopped(s)) return [];
    if (this.real) return this.realRest();
    return this.orders.filter((o) => MT.crossNow(s, o.side, o.price)).map((o) => this.fillRest(o, o.price)).filter(Boolean);
  };
  // 정정: 바로 체결될 자리로 옮기면 바로 체결 (매수는 매도 1호가, 매도는 매수 1호가 값)
  P.modifyRest = function (id, price) {
    const o = list(this).find((x) => x.id === id), s = this.target();
    if (!o) return { err: 'gone' };
    if (price === o.price) return { same: true };
    if (price > s.limit || price < s.lower) return { err: 'range' };
    const from = o.price; o.price = price;
    this.orders = this.orders.filter((x) => x !== o).concat(o); // 대기 줄 맨 뒤로
    const buy = o.side === 'buy', at = () => (!MT.tapeNow(s) ? (buy ? MT.upTicks(s.price, 1) : s.price) : buy ? Math.min(price, MT.tapePx(s, true, o.qty)) : Math.max(price, MT.tapePx(s, false, o.qty)));
    return { from: from, to: price, side: o.side, fill: MT.crossNow(s, o.side, price) && !this.real && !stopped(s) ? this.fillRest(o, at()) : null };
  };
  // 바로 팔기: 걸어 둔 매도 때문에 수량이 모자라면 그 주문부터 거둔다 (같은 주식을 두 번 팔지 않게)
  P.sellNow = function (frac, type) {
    const want = frac >= 1 ? this.pos.qty : MT.fixedQty && MT.fixedQty(this, 'sell') || Math.max(1, Math.floor(this.pos.qty * frac));
    const less = this.real ? this.dropRemain() : 0; // 덜 산 나머지는 거둔다
    const gone = this.pos.qty && this.freeQty() < want ? this.cancelSide('sell').length : 0;
    const e = this.sell(frac, type);
    if (e) { e.freed = gone; e.dropped = less; }
    return e;
  };
})(typeof window !== 'undefined' ? window : globalThis);
