/* HTS 호가주문창 연습 — 계산 (화면 없음, 시험 가능). 계획서 docs/hts_order_window_plan.md.
   체결·대기·정정·취소는 호가창 연습 엔진(MT.Pad)을 그대로 쓰고, 여기서는 창의 기능만 더한다:
   수량 단추(주·%·금액) · 시장가 · IOC/FOK · 다중호가 · 스탑주문 · 호가 단위 묶음 · 거래소별 주문 종류.
   기준: 증권사 공식 도움말 (다중호가 = 칸마다 '입력한 수량 그대로', 스탑 = 감시가가 이미 지난 자리면 다음 변동에 즉시 발동). */
(function (root) {
  const MT = root.MT;
  const up = (p, n) => MT.upTicks(p, n);
  const H = MT.hts = MT.hts || {};

  // 거래소에 따라 고를 수 있는 주문 종류 (지정가는 호가 줄을 누르는 기본 주문)
  H.TYPES = { KRX: ['시장가주문', '중간가주문', '장전시간외주문', '장후시간외주문'], NXT: ['중간가주문', '장후시간외주문'] };
  H.PRESETS = [{ v: 100, u: '%' }, { v: 100, u: '주' }, { v: 500, u: '주' }, { v: 100, u: '만' }];
  H.presetText = (p) => MT.fmt(p.v) + (p.u === '만' ? '만원' : p.u);

  function Win(opt) {
    opt = opt || {};
    this.ex = 'KRX'; this.type = '시장가주문'; this.cond = '없음';
    this.q = { v: 0, u: '주' };
    this.presets = (opt.presets || H.PRESETS).map((p) => Object.assign({}, p));
    this.multi = { on: false, n: 2, gap: 1 };
    this.unit = 1; this.stopOn = false; this.oneCancel = false;
    this.stops = []; this.seq = 0; this.alerts = [];
    this.log = [];
    this.pad = new MT.Pad(opt);
    this.anchor = this.pad.price;
    this.open = this.hi = this.lo = this.pad.price;
  }
  const P = Win.prototype;
  P.note = function (k, x) { const e = Object.assign({ k: k }, x || {}); this.log.push(e); return e; };

  // 지금 칸에 적힌 수량으로 실제 나갈 주식 수. %는 매수 = 예수금, 매도 = 팔 수 있는 수량 기준. 금액은 만원 단위.
  P.qty = function (side, price) {
    const q = this.q, px = price || this.pad.price;
    if (q.u === '%') return side === 'buy' ? Math.max(0, Math.floor(this.avail() * q.v / 100 / px)) : this.pad.qtyFor(side, q.v, px);
    const n = q.u === '만' ? Math.floor(q.v * 10000 / px) : Math.floor(q.v);
    return side === 'sell' ? Math.min(n, Math.max(0, this.pad.held())) : n;
  };
  // 쓸 수 있는 예수금 = 예수금 − 걸어 둔 매수 주문 금액 (겹쳐 걸어 예수금을 넘기지 않게)
  P.avail = function () { return this.pad.cash - this.pad.orders.filter((o) => o.side === 'buy').reduce((a, o) => a + o.qty * o.price, 0); };
  P.setQty = function (v, u) { this.q = { v: Math.max(0, +v || 0), u: u || '주' }; return this.note('qty', { v: this.q.v, u: this.q.u }); };
  P.setEx = function (ex) {
    this.ex = ex;
    if (H.TYPES[ex].indexOf(this.type) < 0) this.type = H.TYPES[ex][0];
    return this.note('ex', { ex: ex, type: this.type });
  };

  // 한 가격에 한 주문 + 주문 조건(IOC·FOK)
  P.one = function (side, price, qty, extra) {
    const pad = this.pad;
    if (side === 'buy' && qty > 0) {
      const can = Math.floor(this.avail() / price);
      if (can <= 0) return this.note('order', Object.assign({ side: side, price: price, qty: 0, err: 'noCash' }, extra));
      qty = Math.min(qty, can);
    }
    if (this.cond === 'FOK') {
      let can = 0;
      if (side === 'buy') for (let p = up(pad.price, 1); p <= price && p <= pad.limit; p = up(p, 1)) can += pad.qtyAt(p);
      else for (let p = pad.price; p >= price && p >= pad.floor; p = up(p, -1)) can += pad.qtyAt(p);
      if (can < qty) return this.note('order', Object.assign({ side: side, price: price, qty: qty, filled: 0, dropped: qty, cond: 'FOK' }, extra));
    }
    const r = pad.place(side, price, qty);
    const e = this.note('order', Object.assign({ side: side, price: r.price, qty: r.qty, filled: r.filled || 0, id: r.id || null, err: r.err, cond: this.cond, ex: this.ex, unit: this.q.u }, extra));
    if (this.cond === 'IOC' && r.id) { const o = pad.find(r.id); e.dropped = o.qty; pad.cancel(r.id, 'ioc'); e.id = null; }
    return e;
  };
  // 호가 줄 주문. 다중호가면 매수는 아래로, 매도는 위로 '같은 수량'을 줄마다 넣는다 (나누는 것이 아님)
  P.order = function (side, price) {
    const qty = this.qty(side, price);
    if (!this.multi.on) return [this.one(side, price, qty)];
    const out = [];
    for (let i = 0; i < this.multi.n; i++) out.push(this.one(side, up(price, (side === 'buy' ? -1 : 1) * this.multi.gap * i), qty, { multi: i + 1 }));
    this.note('multi', { side: side, price: price, qty: qty, n: this.multi.n, gap: this.multi.gap, total: out.reduce((a, e) => a + (e.err ? 0 : e.qty), 0) });
    return out;
  };
  // 시장가: 상대 호가를 다 채울 때까지 긁는다. 대기로 남지 않는다.
  P.market = function (side) {
    if (this.type !== '시장가주문') return this.note('order', { side: side, err: 'type', type: this.type });
    const pad = this.pad, qty = this.qty(side, side === 'buy' ? up(pad.price, 1) : pad.price);
    const r = this.one(side, side === 'buy' ? Math.min(pad.limit, up(pad.price, 30)) : Math.max(pad.floor, up(pad.price, -30)), qty, { market: true });
    if (r.id) { pad.cancel(r.id, 'market'); r.id = null; }
    if (r.filled) { const f = pad.log.filter((x) => x.kind === 'order').pop(); r.avg = f.fills.reduce((a, x) => a + x.price * x.qty, 0) / r.filled; }
    return r;
  };
  P.cancel = function (id, how) { const r = this.pad.cancel(id, how); return this.note('cancel', { how: how, side: r.side, qty: r.qty, err: r.err }); };
  P.cancelSide = function (side, how) {
    const list = this.pad.orders.filter((o) => o.side === side);
    list.forEach((o) => this.pad.cancel(o.id, how));
    return this.note('cancelAll', { side: side, n: list.length, how: how });
  };
  P.modify = function (ids, price) {
    const rs = ids.map((id) => this.pad.modify(id, price)).filter((r) => !r.err && !r.same);
    return rs.length ? this.note('modify', { side: rs[0].side, from: rs[0].from, to: rs[0].to, n: rs.length, filled: rs[0].filled }) : null;
  };

  // 스탑주문: 감시가에 닿으면 현재가에서 2호가 불리한 값으로 주문. 이미 지난 자리면 다음 가격 변동에 바로 나간다.
  P.addStop = function (side, trig) {
    const qty = this.qty(side, trig);
    if (!(qty > 0)) return this.note('stop', { side: side, trig: trig, err: side === 'sell' ? 'noQty' : 'qty' });
    const wrong = side === 'buy' ? trig <= this.pad.price : trig >= this.pad.price;
    const s = { id: ++this.seq, side: side, trig: trig, qty: qty, wrong: wrong };
    this.stops.push(s);
    return this.note('stop', { side: side, trig: trig, qty: qty, wrong: wrong, id: s.id });
  };
  P.clearStops = function (why) { const n = this.stops.length; this.stops = []; return n ? this.note('stopsGone', { n: n, why: why }) : null; };

  // 시세 이동: 대기 주문 체결 → 스탑 감시 → 지정호가 알림
  P.move = function (price) {
    const was = this.pad.price, out = [];
    this.pad.moveTo(price).forEach((f) => out.push(this.note('fill', { side: f.side, price: f.price, qty: f.qty })));
    const now = this.pad.price;
    if (now === was) return out;
    this.hi = Math.max(this.hi, now); this.lo = Math.min(this.lo, now);
    this.stops.slice().forEach((s) => {
      if (s.side === 'buy' ? now < s.trig && !s.wrong : now > s.trig && !s.wrong) return;
      this.stops = this.stops.filter((x) => x !== s);
      const r = this.pad.place(s.side, up(now, s.side === 'buy' ? 2 : -2), s.qty);
      out.push(this.note('stopFire', { side: s.side, trig: s.trig, at: now, qty: r.qty, filled: r.filled || 0, wrong: s.wrong, err: r.err }));
    });
    this.alerts.slice().forEach((a) => {
      if ((was < a && now >= a) || (was > a && now <= a)) { this.alerts = this.alerts.filter((x) => x !== a); out.push(this.note('alert', { price: a })); }
    });
    return out;
  };
  P.center = function () { this.anchor = this.pad.price; return this.note('center'); };
  P.toggleAlert = function (p) {
    const on = this.alerts.indexOf(p) < 0;
    this.alerts = on ? this.alerts.concat(p) : this.alerts.filter((x) => x !== p);
    return this.note('alertSet', { price: p, on: on });
  };

  // 화면 줄: 붙박이 기준가(anchor)에서 위로 n줄 · 아래로 n줄. 단위 u면 u틱씩 묶어 잔량을 더한다.
  P.rows = function (n) {
    const pad = this.pad, u = this.unit, out = [];
    const get = (p) => { if (p > pad.limit || p < pad.floor) return 0; if (pad.depth[p] == null) pad.depth[p] = Math.round((300 + pad.rng() * 2700) / 10) * 10; return pad.depth[p]; };
    for (let i = n; i > -n; i--) {
      const p = up(this.anchor, i * u);
      if (p > pad.limit || p < pad.floor) continue;
      const side = pad.side(p), span = [p];
      for (let k = 1; k < u; k++) { const t = up(p, side === 'ask' ? -k : k); if (pad.side(t) === side) span.push(t); }
      const mine = (s) => pad.orders.filter((o) => o.side === s && span.indexOf(o.price) >= 0);
      const st = (s) => this.stops.filter((o) => o.side === s && span.indexOf(o.trig) >= 0);
      out.push({ price: p, side: side, cur: side === 'bid' && span.indexOf(pad.price) >= 0, qty: span.reduce((a, t) => a + get(t), 0),
        buys: mine('buy'), sells: mine('sell'), stopB: st('buy'), stopS: st('sell'),
        avg: pad.pos.qty > 0 && pad.pos.avg >= span.reduce((a, t) => Math.min(a, t), p) && pad.pos.avg < up(span.reduce((a, t) => Math.max(a, t), p), 1),
        alert: span.some((t) => this.alerts.indexOf(t) >= 0) });
    }
    return out;
  };
  P.mid = function () { const a = this.pad.ask1(); return a == null ? null : (a + this.pad.price) / 2; };
  H.Win = Win;

  // 화면 연계(공유그룹): 한 창에서 종목을 바꾸면 같은 번호 창만 따라 바뀐다. 0 = 해제
  H.linkPick = function (wins, fromId, stock) {
    const src = wins.find((w) => w.id === fromId);
    return wins.map((w) => (w === src || (src.group && w.group === src.group) ? Object.assign({}, w, { stock: stock }) : w));
  };
})(typeof window !== 'undefined' ? window : globalThis);
