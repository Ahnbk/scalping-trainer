/* 가상 시장 엔진: 대본(구간 목록)을 따라 가격·호가·체결·프로그램 순매수를 만든다.
   실제 시세가 아니다. 같은 seed면 같은 결과가 나온다(시험용). */
(function (root) {
  const MT = root.MT;
  const DT = 0.25; // 한 걸음 = 가상 0.25초

  /* 구간(seg) 필드
     from,to: 시작·끝 초 / pct: 구간 끝 등락률 목표(없으면 유지)
     tempo: 초당 체결 수 / buy: 체결 중 매수 비율(0~1) / size: 체결 1건 평균(억)
     prog: 초당 프로그램 순매수(억, 음수=매도) / bidMul, askMul: 잔량 두께 배수
     locked: 상한가 잠김 / lockEok: 상한가 매수잔량(억, 시작→끝 선형) / lockEokTo
     wall: {pct 또는 price, shares, eatFrom, eatTo, eatFrac} 매도벽과 소화
     spoof: {shares, cancelAt} 매수 1~2호가 허수 받침 / vi: 단일가(정지)
     bursts: [{at, qty, buy}] 그 시각에 큰 체결 한 건
     tape: 영상에서 읽은 호가를 그대로 재생 · clamp: [그날 저가, 고가] 밖으로 나가지 않음 (둘 다 실전 사례 따라 하기, js/replay)
     noise: 틱 흔들림 정도 */

  function Stock(def, rng) {
    this.def = def;
    this.rng = rng;
    this.prev = def.prev;
    this.limit = MT.limitUp(def.prev);
    this.lower = Math.ceil(def.prev * 0.7 / MT.tickSize(def.prev * 0.7)) * MT.tickSize(def.prev * 0.7);
    this.price = MT.roundTick(def.prev * (1 + (def.startPct || 0) / 100));
    this.trades = [];
    this.buyVol = 0; this.sellVol = 0; // 체결강도(매수 체결량 ÷ 매도 체결량)용 누적 — 보여 주기 전용
    this.hist = []; this.dayNo = 0; // dayNo: 며칠째 날인가 (다음 날이 올 때마다 +1)
    this.progCum = def.progStart || 0; // 억
    this.value = (def.valueStart || 0) * 1e8; // 누적 거래대금(원)
    this.high = this.price;
    this.openPx = def.openPx || this.price; // 당일 시가
    if (def.closePx) this.closeCand = def.closePx; // 저녁(장 뒤)에 시작하는 상황: 오늘 정규장 종가를 미리 알려 줌
    this.segStartPct = def.startPct || 0;
    this.segIdx = -1;
    this.lastTradeT = 0;
    this.book = { asks: [], bids: [] };
    this.status = '';
  }

  Stock.prototype.seg = function (t) {
    const segs = this.def.segs;
    for (let i = 0; i < segs.length; i++) if (t >= segs[i].from && t < segs[i].to) return [segs[i], i];
    return [segs[segs.length - 1], segs.length - 1];
  };

  // 5초 전 프로그램 누적 (날이 바뀌었으면 오늘 것만)
  Stock.prototype.progBefore = function () {
    const x = this.hist[this.hist.length - 6];
    if (this.dayNo) return x && x.d === this.dayNo ? x.prog : 0;
    return x ? x.prog : this.def.progStart || 0;
  };

  Stock.prototype.step = function (t) {
    const r = this.rng;
    const [s, idx] = this.seg(t);
    if (idx !== this.segIdx) {
      this.segIdx = idx;
      if (s.newDay) { // 다음 날: 오늘 종가가 새 기준가
        this.prev = this.closeCand || this.price; this.limit = MT.limitUp(this.prev);
        const lw = this.prev * 0.7; this.lower = Math.ceil(lw / MT.tickSize(lw)) * MT.tickSize(lw);
        this.dayClose = this.prev; this.openPx = null; this.dayNo++;
        // "오늘" 누적값은 새로 센다: 프로그램·체결강도 0부터, 거래대금은 시초가에 한꺼번에 체결된 만큼(전날의 10%, 장 시작 전 시장이면 1%)
        this.dayValue = this.value; this.value *= s.nxtPre ? 0.01 : 0.1;
        this.progCum = 0; this.buyVol = 0; this.sellVol = 0; this.trades = []; this.high = 0;
      }
      if (s.reopen) { this.openPx = null; this.value += (this.dayValue || 0) * 0.1; } // 장 시작 전 시장 뒤 09:00: 시가를 새로 잡는다
      this.segStartPct = s.jump && s.pct != null ? s.pct : MT.pct(this.price, this.prev);
    }
    const span = Math.max(DT, s.to - s.from);
    const k = Math.min(1, (t - s.from + DT) / span);
    // 장 시작 동시호가(pre): 예상 거래대금(exp, 억)만 움직이고, 09:00에 한꺼번에 체결된다
    if (s.pre) this.expWon = (s.exp[0] + (s.exp[1] - s.exp[0]) * k) * 1e8;
    else if (this.expWon) { this.value += this.expWon; this.expWon = 0; this.high = this.price; }

    // 1) 가격
    const tape = s.tape && MT.tapeStep(this, t, s);
    if (tape) { /* 가격·호가·체결 모두 영상 그대로 */ } else if (s.locked) {
      this.price = this.limit;
    } else if (!s.vi) { // 동시호가(auction)도 예상체결가는 움직인다
      const target = s.pct == null ? this.segStartPct : this.segStartPct + (s.pct - this.segStartPct) * k;
      let p = this.prev * (1 + target / 100);
      if (this.def.wave) p = MT.waveStep(this, t, s, p); // 하루 실전 3단계의 잔물결 (live-path.js)
      const nz = s.noise == null ? 1 : s.noise;
      if (nz > 0 && r() < 0.5 && !(s.clamp && k > 0.95)) p = MT.upTicks(MT.roundTick(p), r() < 0.5 ? -nz : nz);
      p = MT.roundTick(p);
      if (p >= this.limit) p = s.capBelow ? MT.upTicks(this.limit, -1) : this.limit;
      if (p < this.lower) p = this.lower;
      if (s.clamp) p = Math.max(s.clamp[0], Math.min(s.clamp[1], p));
      this.price = p;
    }
    if (!s.pre && this.price > this.high) this.high = this.price;
    if (s.auction && !s.after && !s.newDay) this.closeCand = this.price; // 정규장 종가 후보 (시간외는 제외)

    // 2) 프로그램
    this.progCum += (s.prog || 0) * DT;
    if (this.dayClose != null && !s.auction) this.value += Math.abs(s.prog || 0) * DT * 3e8; // 다음 날: 프로그램 돈도 거래대금의 일부 (전체의 3분의 1을 넘지 않게)

    // 3) 체결
    if (!tape && !s.vi && !s.auction) {
      const lam = (s.tempo == null ? 3 : s.tempo) * DT;
      let n = 0; let L = Math.exp(-lam), pp = 1;
      do { n++; pp *= r(); } while (pp > L && n < 30);
      n -= 1;
      for (let i = 0; i < n; i++) {
        const isBuy = r() < (s.buy == null ? 0.5 : s.buy) + (this.waveUp ? (this.waveUp > 0 ? 0.06 : -0.06) : 0);
        const sizeEok = (s.size == null ? 0.05 : s.size) * r.range(0.3, 1.8);
        const qty = Math.max(1, Math.round(sizeEok * 1e8 / this.price / 10) * 10);
        const px = s.locked ? this.limit : isBuy ? MT.upTicks(this.price, 1) : this.price;
        this.trades.push({ t: t, price: Math.min(px, this.limit), qty: qty, buy: isBuy });
        if (isBuy) this.buyVol += qty; else this.sellVol += qty;
        this.value += qty * px;
        this.lastTradeT = t;
      }
      // 프로그램의 '기계적 긁기': 일정 간격·같은 수량
      if ((s.prog || 0) > 0.5 && Math.abs((t / 2) % 3) < DT / 2) {
        const q = this.def.progQty || 500;
        this.trades.push({ t: t, price: Math.min(MT.upTicks(this.price, 1), this.limit), qty: q, buy: true, prog: true });
        this.buyVol += q;
      }
      if ((s.prog || 0) < -0.5 && Math.abs((t / 2) % 2) < DT / 2) {
        const q = this.def.progQty || 500;
        this.trades.push({ t: t, price: this.price, qty: q * 2, buy: false, prog: true });
        this.sellVol += q * 2;
      }
      if (s.bursts) s.bursts.forEach((b) => { // 정해진 시각의 큰 덩어리 체결 한 건 (털기 매도·윗호가 먹기 등). 가격 흐름은 구간 pct가 정한다
        if (t >= b.at && t < b.at + DT) {
          const px = b.buy ? Math.min(MT.upTicks(this.price, 1), this.limit) : this.price;
          this.trades.push({ t: t, price: px, qty: b.qty, buy: !!b.buy });
          if (b.buy) this.buyVol += b.qty; else this.sellVol += b.qty;
          this.value += b.qty * px; this.lastTradeT = t;
        }
      });
      while (this.trades.length > 60) this.trades.shift();
    }

    // 4) 호가
    if (!tape) this.buildBook(t, s);
    if (this.openPx == null) this.openPx = this.price; // 다음 날 시가
    this.status = s.locked ? 'locked' : s.vi ? 'vi' : s.auction ? 'auction' : (s.status || '');
    this.curSeg = s;
    if (Math.abs(t - Math.round(t)) < DT / 2) {
      this.hist.push({ t: Math.round(t), p: this.price, prog: this.progCum, d: this.dayNo });
      if (this.hist.length > 900) this.hist.shift();
    }
  };

  Stock.prototype.buildBook = function (t, s) {
    const r = this.rng;
    const liq = (this.def.liqEok || 2) * 1e8 / 5; // 한 호가 평균 금액(원)
    const asks = [], bids = [];
    if (s.locked) {
      const k = Math.min(1, Math.max(0, (t - s.from) / Math.max(1, s.to - s.from)));
      const eok = (s.lockEok || 50) + ((s.lockEokTo == null ? s.lockEok || 50 : s.lockEokTo) - (s.lockEok || 50)) * k;
      bids.push({ price: this.limit, qty: Math.round(eok * 1e8 / this.limit) });
      let p = this.limit;
      for (let i = 1; i < 10; i++) { p = MT.upTicks(p, -1); bids.push({ price: p, qty: Math.round(liq / p * r.range(0.4, 1.2)) }); }
      this.book = { asks: asks, bids: bids, lockedQty: bids[0].qty };
      return;
    }
    let p = this.price;
    for (let i = 0; i < 10; i++) {
      p = MT.upTicks(p, 1);
      if (p > this.limit) break;
      let q = Math.round(liq / p * (s.askMul || 1) * r.range(0.6, 1.4) * (1 + i * 0.08));
      const w = s.wall;
      if (w) {
        const wp = w.price || MT.roundTick(this.prev * (1 + w.pct / 100));
        if (p === wp && this.price < wp) {
          let frac = 0;
          if (t >= w.eatFrom) frac = Math.min(w.eatFrac || 0.75, (t - w.eatFrom) / Math.max(0.5, w.eatTo - w.eatFrom) * (w.eatFrac || 0.75));
          q = Math.round(w.shares * (1 - frac));
          if (w.cancelAt != null && t >= w.cancelAt) q = Math.round(w.shares * 0.04); // 체결 없이 주문 취소(허수벽)
        }
      }
      asks.push({ price: p, qty: q });
    }
    p = this.price;
    for (let i = 0; i < 10; i++) {
      if (i > 0) p = MT.upTicks(p, -1);
      if (p < this.lower) break;
      let q = Math.round(liq / p * (s.bidMul || 1) * r.range(0.6, 1.4));
      if (s.spoof && i < 2 && t < s.spoof.cancelAt) q += s.spoof.shares;
      bids.push({ price: p, qty: q });
    }
    this.book = { asks: asks, bids: bids };
  };

  // 오늘 시가 선을 보여 줄 수 있나 (장 시작 동시호가 중에는 아직 시가가 없다)
  MT.openKnown = function (s) { return !!(s.def.openPx || s.dayClose != null) && !(s.curSeg && (s.curSeg.pre || s.curSeg.nxtPre)); };
  Stock.prototype.pctNow = function () { return MT.pct(this.price, this.prev); };
  Stock.prototype.sums = function () {
    const a = this.book.asks.reduce((x, y) => x + y.qty, 0);
    const b = this.book.bids.reduce((x, y) => x + y.qty, 0);
    const b5 = this.book.bids.slice(0, 5).reduce((x, y) => x + y.qty * y.price, 0);
    return { ask: a, bid: b, bid5Won: b5 };
  };
  // 최근 n초 체결 템포: 매수 체결 수
  Stock.prototype.recentBuys = function (t, n) {
    return this.trades.filter((x) => x.buy && x.t > t - n).length;
  };

  /* 시뮬레이터: stocks = {키: 정의}, duration(초) */
  function Sim(spec, seed) {
    this.spec = spec;
    this.rng = MT.rng(seed || 1);
    this.t = 0;
    this.stocks = {};
    for (const k in spec.stocks) this.stocks[k] = new Stock(spec.stocks[k], this.rng);
    this.done = false;
    this.pos = { qty: 0, avg: 0, realized: 0, cost: 0, entries: 0 };
    this.log = [];
    this.step();
    this.real = false;
    if (spec.startPosition) { const e = this.buy(spec.startWon || null); if (e) e.auto = true; } // startWon: 들고 시작하는 금액 (종베 30~50%처럼 일부만)
    this.real = !!spec.real; // 실제처럼 체결 (live-fill.js)
  }
  Sim.DT = DT;

  Sim.prototype.step = function () {
    for (const k in this.stocks) this.stocks[k].step(this.t);
    this.t = Math.round((this.t + DT) * 100) / 100;
    if (this.t >= this.spec.duration) this.done = true;
  };
  Sim.prototype.runTo = function (t) { while (!this.done && this.t < t) this.step(); };

  Sim.prototype.target = function () { return this.stocks[this.spec.trade || 'tgt']; };

  // 매수: 정해진 금액을 +2호가 지정가로 (그 가격까지 바로 체결된다고 본다)
  Sim.prototype.buy = function (won, tag) {
    const s = this.target();
    if (s.status === 'locked' || s.status === 'vi') { this.log.push({ t: this.t, type: 'buyFail', why: s.status }); return null; }
    if (this.real && s.status !== 'auction' && s.book.asks.length) return this.realBuy(won, tag);
    const amount = won || this.spec.betWon || 1e7;
    const ask1 = s.book.asks.length ? s.book.asks[0].price : s.price;
    let px = Math.min(MT.upTicks(ask1, 1), s.limit);
    const qty = MT.fixedQty && MT.fixedQty(this, 'buy', tag, px) || Math.max(1, Math.floor(amount / px));
    const tape = s.curSeg.tape && s.status !== 'auction';
    if (tape) px = MT.tapePx(s, true, qty);
    const p = this.pos;
    p.avg = (p.avg * p.qty + px * qty) / (p.qty + qty);
    p.qty += qty; p.entries++; p.cost += px * qty;
    const e = { t: this.t, type: 'buy', price: Math.round(px), qty: qty, pct: s.pctNow(), tag: tag || null };
    if (MT.planMark) MT.planMark(this, e, 'buy');
    this.log.push(e); return e;
  };
  // 매도: 시장가 → 매수 1호가 (얇으면 한 틱 더 밀림)
  Sim.prototype.sell = function (frac, type) {
    const p = this.pos;
    if (!p.qty) { this.log.push({ t: this.t, type: 'sellEmpty' }); return null; }
    const s = this.target();
    if (this.real && !s.status.match(/^(vi|auction|locked)$/) && s.book.bids.length) return this.realSell(frac, type);
    const qty = frac >= 1 ? p.qty : MT.fixedQty && MT.fixedQty(this, 'sell') || Math.max(1, Math.floor(p.qty * frac));
    let px = s.book.bids.length ? s.book.bids[0].price : s.price;
    if (s.book.bids.length && s.book.bids[0].qty < qty) px = MT.upTicks(px, -1);
    if (s.curSeg.tape && s.status !== 'auction') px = MT.tapePx(s, false, qty);
    p.realized += (px - p.avg) * qty;
    p.qty -= qty;
    const e = { t: this.t, type: type || (frac >= 1 ? 'sellAll' : 'sellHalf'), price: Math.round(px), qty: qty, ret: (px / p.avg - 1) * 100 };
    if (MT.planMark && frac < 1) MT.planMark(this, e, 'sell');
    this.log.push(e); return e;
  };
  Sim.prototype.mark = function (type, extra) { const e = Object.assign({ t: this.t, type: type }, extra || {}); this.log.push(e); return e; };

  // 손익(%) = (실현 + 평가) / 들어간 돈. 세금·수수료 0.22%는 왕복에 한 번 뺀다.
  Sim.prototype.pnl = function () {
    const p = this.pos; const s = this.target();
    if (!p.cost) return { won: 0, pct: 0 };
    const unreal = p.qty ? (s.price - p.avg) * p.qty : 0;
    const fee = p.cost * 0.0022;
    const won = p.realized + unreal - fee;
    return { won: won, pct: won / p.cost * 100 };
  };

  /* 화면 시계: spec.clock = [{from, at:'14:56:00', scale, day}] 구간별로 흐른다. 없으면 clockStart·clockScale.
     sec = 그날 0시부터 초 + day*86400 (날을 넘겨도 경과 시간을 잴 수 있게) */
  MT.simClock = function (spec, t) {
    if (spec.warpClock) t = MT.unwarpT(spec.warpClock, t) + 1e-6; // 조용한 구간의 길이를 바꾼 판: 시계는 대본 시각 (live-path.js)
    const ph = spec.clock ? spec.clock.filter((c) => t >= c.from).pop() || spec.clock[0]
      : { from: 0, at: spec.clockStart, scale: spec.clockScale || 1, day: 0 };
    const [H, M, S] = ph.at.split(':').map(Number);
    const day = ph.day || 0;
    let s = H * 3600 + M * 60 + S + Math.floor((t - ph.from) * (ph.scale || 1));
    const sec = s + day * 86400;
    const hh = Math.floor(s / 3600) % 24; s -= Math.floor(s / 3600) * 3600; const mm = Math.floor(s / 60); const ss = s - mm * 60;
    return { sec: sec, day: day, name: ph.name || '', str: [hh, mm, ss].map((x) => String(x).padStart(2, '0')).join(':') };
  };

  MT.Sim = Sim;
})(typeof window !== 'undefined' ? window : globalThis);
