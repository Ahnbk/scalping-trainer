/* 훈련 화면 조각 그리기: 호가창·체결·프로그램·차트·형님주 카드. view.js가 부른다. */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);
  const P = MT.simPanels = {};

  // 호가창 위 상태 띠: 상한가 잠김 / VI / 동시호가 / 대본 상태
  // 계산 보기 단추 (view.js가 data-calc로 한꺼번에 받는다)
  const cb = P.cb = (key, sk, label) => h('button', { class: 'cb', 'data-calc': key, 'data-sk': sk || '', 'aria-label': (label || '') + ' 계산 보기', title: (label || '') + ' — 어떻게 나온 숫자인지 보기' }, ['ⓘ']);
  function statusBand(s, hints, sk) {
    if (s.status === 'locked') return h('div', { class: 'band locked', 'data-spot': 'band' }, ['상한가 잠김 · 매수잔량 ' + MT.eok((s.book.lockedQty || 0) * s.limit) + ' ', cb('lock', sk, '상한가 잔량')]);
    if (s.status === 'vi') return h('div', { class: 'band vi', 'data-spot': 'band' }, ['VI 발동 · 2분 단일가 (체결 멈춤)']);
    if (s.curSeg && s.curSeg.after) return h('div', { class: 'band auction', 'data-spot': 'band' }, ['시간외(애프터마켓) · 실시간 ' + MT.fmt(s.price) + ' (종가 대비 ' + MT.fmtPct((s.price / (s.closeCand || s.prev) - 1) * 100) + ')']);
    if (s.status === 'auction') return h('div', { class: 'band auction', 'data-spot': 'band' }, ['동시호가 · 예상체결가 ' + MT.fmt(s.price) + ' (' + MT.fmtPct(s.pctNow()) + ')']);
    if (s.status && hints) return h('div', { 'data-spot': 'band', class: 'band' + (/풀림|급락|이탈|하락|매도|주춤|밀림|투매/.test(s.status) ? ' bad' : '') }, [s.status]);
    return h('div', { class: 'band empty', 'data-spot': 'band' }, [' ']);
  }

  /* 호가창. opt.role: 머리 라벨, opt.trade: 주문 종목인지, opt.n: 호가 수 */
  // opt.ob: 주문 호가창(order-book.js) — 양쪽 색칠된 끝 칸이 붙는다. 없으면 보기만 하는 호가창
  P.book = function (el, s, opt) {
    const ob = opt.ob; if (ob && ob.busy()) return;
    const compact = el.clientWidth > 0 && el.clientWidth < 290, narrow = compact || (ob && el.clientWidth > 0 && el.clientWidth < 400);
    const mate = opt.mate && opt.mate.clientWidth > 0 && opt.mate.clientWidth < 290; // 옆의 보기 창이 간단형이면 줄 수를 맞춘다
    const n = compact || mate ? 5 : opt.n || 10;
    const asks = s.book.asks.slice(0, n).reverse();
    const bids = s.book.bids.slice(0, n);
    const max = Math.max(1, ...asks.map((x) => x.qty), ...bids.map((x) => x.qty));
    const sums = s.sums();
    const wallPx = s.curSeg && s.curSeg.wall ? (s.curSeg.wall.price || MT.roundTick(s.prev * (1 + s.curSeg.wall.pct / 100))) : null;
    const rows = [];
    const row = (side, x, i) => {
      const sp = [side + 's', side === 'ask' && i === 0 ? 'ask1' : '', side === 'bid' && i < 5 ? 'bid' + (i + 1) : '', x.price === wallPx ? 'wall' : '', x.price === s.limit ? 'lim' : '', x.price === s.price ? 'cur' : ''].filter(Boolean).join(' ');
      const p = MT.pct(x.price, s.prev);
      const bar = h('i', { style: 'width:' + Math.round(x.qty / max * 100) + '%' });
      const cls = 'br ' + side + (x.price === s.price ? ' cur' : '') + (x.price === wallPx ? ' wall' : '') + (x.price === s.limit ? ' lim' : '');
      const px = h('span', { class: 'px ' + (p >= 0 ? 'up' : 'dn') }, [MT.fmt(x.price), narrow ? null : h('small', null, [MT.fmtPct(p, 1)])]);
      const bq = (on) => h('span', { class: 'q ' + (on === 'ask' ? 'a' : 'b') + (side === on ? '' : ' no') }, side === on ? [bar, compact ? MT.orderShort(x.qty) : MT.fmt(x.qty)] : ['']);
      if (ob) return h('div', { class: cls, 'data-spot': sp, 'data-p': x.price }, [ob.edge('sell', x.price, narrow), bq('ask'), px, bq('bid'), ob.edge('buy', x.price, narrow)]);
      if (compact) return h('div', { class: cls, 'data-spot': sp, 'data-p': x.price }, [h('span', { class: 'q ' + (side === 'ask' ? 'a' : 'b') }, [bar, MT.fmt(x.qty)]), px]);
      return h('div', { class: cls, 'data-spot': sp, 'data-p': x.price }, [
        h('span', { class: 'q a' }, side === 'ask' ? [bar, MT.fmt(x.qty)] : ['']), px,
        h('span', { class: 'q b' }, side === 'bid' ? [bar, MT.fmt(x.qty)] : ['']),
      ]);
    };
    if (!asks.length) rows.push(h('div', { class: 'br note' }, [s.status === 'locked' ? '매도 잔량 없음 (상한가)' : '—']));
    asks.forEach((x, j) => rows.push(row('ask', x, asks.length - 1 - j)));
    bids.forEach((x, j) => rows.push(row('bid', x, j)));
    const pct = s.pctNow();
    const ratio = sums.bid ? sums.ask / sums.bid : 0;
    el.className = 'panel p-book' + (ob ? ' ob' + (compact ? ' four' : '') : '') + (compact ? ' compact' : '') + (opt.trade ? ' trade' : ' watch');
    el.innerHTML = '';
    MT.put(el, ...[
      h('div', { class: 'bk-top' }, [
        h('span', { class: 'role ' + (opt.trade ? 'r-trade' : 'r-watch') }, [opt.role]),
        h('b', { class: 'bk-name' }, [s.def.name]),
        h('span', { class: 'bk-px ' + (pct >= 0 ? 'up' : 'dn'), 'data-spot': 'px' }, [MT.fmt(s.price) + ' ' + MT.arrow(pct) + MT.fmtPct(pct)]),
        cb('pct', opt.key, '등락률'),
      ]),
      statusBand(s, opt.hints, opt.key),
      ob ? h('div', { class: 'bk-head' }, (compact ? ['매도', '호가', '잔량', '매수'] : ['매도', '매도잔량', '호가', '매수잔량', '매수']).map((x) => h('span', null, [x])))
        : compact ? h('div', { class: 'bk-head c' }, [h('span', null, ['잔량']), h('span', null, ['호가'])])
        : h('div', { class: 'bk-head' }, [h('span', null, ['매도잔량']), h('span', null, ['호가 (등락)']), h('span', null, ['매수잔량'])]),
      ob ? ob.head() : null,
      h('div', { class: 'bk' }, rows),
      ob ? ob.foot() : null,
      h('div', { class: 'bk-foot' }, [
        h('span', { 'data-spot': 'sumask' }, ['총매도 ' + MT.fmt(sums.ask)]),
        h('span', { class: ratio >= 2 && ratio <= 3.2 ? 'good' : '', 'data-spot': 'ratio' }, ['비율 ' + (ratio ? ratio.toFixed(1) + ':1' : '-'), ' ', cb('ratio', opt.key, '비율')]),
        h('span', { 'data-spot': 'sumbid' }, ['총매수 ' + MT.fmt(sums.bid)]),
      ]),
      opt.trade ? h('div', { class: 'bk-foot2', 'data-spot': 'safe' }, ['매수 1~5호가 합계 ' + MT.eok(sums.bid5Won) + ' → 안전 한도 ' + MT.eok(sums.bid5Won * 0.3) + '~' + MT.eok(sums.bid5Won * 0.5) + ' ', cb('safe', opt.key, '안전 한도')]) : null,
      wallPx ? h('div', { class: 'bk-foot2' }, ['노란 "벽" = ' + MT.fmt(wallPx) + '원 큰 매도 물량 ', cb('wall', opt.key, '매도벽')]) : null,
    ].filter(Boolean));
  };

  P.card = function (s, key) {
    const pct = s.pctNow();
    const st = s.status === 'locked' ? '상한가 잠김' : s.status === 'vi' ? 'VI 발동' : s.status === 'auction' ? '동시호가' : s.status;
    const bad = /급락|하락|투매|매도|약세|풀림/.test(st || '');
    const good = /멈춤|반등|매수|안정|강보합/.test(st || '');
    return h('div', { class: 'scard' + (bad ? ' broken' : good ? ' okc' : ''), 'data-spot': 'card-' + key }, [
      h('div', { class: 'sc-name' }, [h('span', { class: 'role r-watch' }, [s.def.role || '보기']), ' ' + s.def.name]),
      h('div', { class: 'sc-px ' + (pct >= 0 ? 'up' : 'dn') }, [MT.fmt(s.price) + ' ', h('span', null, [MT.arrow(pct) + MT.fmtPct(pct)])]),
      h('div', { class: 'sc-st' }, [(bad ? '▼ ' : good ? '▲ ' : '') + (st || ' ')]),
    ]);
  };

  // 최근 n초 체결 통계 (체결창·계산 보기가 같이 쓴다)
  P.tape = function (sim, s, n) {
    const xs = s.trades.filter((x) => x.t > sim.t - n);
    const buy = xs.filter((x) => x.buy), sell = xs.filter((x) => !x.buy);
    const won = (a) => a.reduce((m, x) => m + x.qty * x.price, 0);
    return { n: xs.length, buy: buy.length, sell: sell.length, prog: xs.filter((x) => x.prog).length,
      buyWon: won(buy), sellWon: won(sell), gap: sim.t - s.lastTradeT };
  };
  P.trades = function (el, sim, s) {
    const list = s.trades.slice(-30).reverse(); // 넓은 화면은 칸 높이만큼 더 보임 (좁은 화면은 9줄, CSS)
    const stop = s.status === 'auction' || s.status === 'vi';
    const tp = P.tape(sim, s, 5);
    const share = tp.buyWon + tp.sellWon ? tp.buyWon / (tp.buyWon + tp.sellWon) : 0.5;
    const speed = stop ? ['멈춤', 'mid'] : tp.gap > 2 ? ['끊김 ' + tp.gap.toFixed(0) + '초', 'dn'] : tp.buy >= 8 ? ['빠름', 'up'] : tp.buy >= 4 ? ['보통', 'mid'] : ['느림', 'dn'];
    const big = Math.max(1, ...list.slice(0, 9).map((x) => x.qty)) * 0.7;
    el.innerHTML = '';
    MT.put(el,
      h('div', { class: 'p-h', 'data-spot': 'thead' }, ['체결 ', h('small', null, ['실제로 거래된 가격·수량']), cb('tape', '', '체결')]),
      stop ? h('div', { class: 'tp-row', 'data-spot': 'tempo' }, [h('b', null, ['지금은 체결 없음']), ' ' + (s.status === 'vi' ? 'VI 단일가 2분' : '동시호가 · 끝날 때 한 번에')])
        : h('div', { class: 'tp-row', 'data-spot': 'tempo' }, [
          h('span', { class: 'tp-speed ' + speed[1] }, [(speed[1] === 'up' ? '▲ ' : speed[1] === 'dn' ? '▼ ' : '■ ') + '속도 ' + speed[0]]),
          h('span', { class: 'tp-cnt' }, ['5초 매수 ' + tp.buy + ' · 매도 ' + tp.sell]),
          h('span', { class: 'tp-meter', title: '최근 5초 체결 금액 중 매수 비중', 'aria-label': '매수 비중 ' + Math.round(share * 100) + '%' }, [h('i', { style: 'width:' + Math.round(share * 100) + '%' }), h('em', null, ['매수 ' + Math.round(share * 100) + '%'])]),
        ]),
    );
    const ul = h('div', { class: 'tl', 'data-spot': 'tlist' });
    list.forEach((x) => MT.put(ul, h('div', { class: 'tr ' + (x.buy ? 'up' : 'dn') + (x.prog ? ' pg' : '') + (x.qty >= big ? ' big' : ''),
      'data-spot': 'tr' + (x.prog ? ' progtr' : '') + (x.buy ? ' buytr' : ' selltr') + (x.qty >= big ? ' bigtr' : '') }, [
      h('span', null, [MT.simClock(sim.spec, x.t).str.slice(3)]), h('span', null, [MT.fmt(x.price)]),
      h('span', null, [(x.buy ? '▲ ' : '▼ ') + MT.fmt(x.qty), x.prog ? h('i', { class: 'pg-tag' }, ['프로그램']) : null]),
    ])));
    if (!list.length) MT.put(ul, h('div', { class: 'tr' }, ['체결 없음']));
    MT.put(el, ul);
  };

  P.d5 = function (s) { const hs = s.hist; return s.progCum - (hs.length > 5 ? hs[hs.length - 6].prog : s.def.progStart || 0); };
  // 프로그램 누적 흐름(최근 40초) 작은 선: 꺾이는 순간이 눈에 보이게
  function spark(s) {
    const hs = s.hist.slice(-40);
    if (hs.length < 3) return h('div', { class: 'pg-spark empty', 'data-spot': 'pspark' }, ['흐름이 쌓이면 선이 그려집니다']);
    const v = hs.map((x) => x.prog), lo = Math.min(...v), hi = Math.max(...v), rg = hi - lo || 1;
    const pts = v.map((y, i) => (i / (v.length - 1) * 100).toFixed(1) + ',' + (28 - (y - lo) / rg * 24).toFixed(1)).join(' ');
    const d = v[v.length - 1] - v[Math.max(0, v.length - 6)];
    const svg = '<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + pts + '" fill="none" stroke="' + (d >= 0 ? '#e0262f' : '#1e5fd6') + '" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>';
    return h('div', { class: 'pg-spark', 'data-spot': 'pspark', html: svg, title: '최근 40초 프로그램 누적 순매수 흐름' });
  }
  P.prog = function (el, s) {
    const d5 = P.d5(s);
    const val = s.value / 1e8;
    const ratio = val ? s.progCum / val * 100 : 0;
    const flip = d5 < -0.3 ? ['▼ 매도로 바뀜', 'dn'] : d5 > 0.3 ? ['▲ 매수 유지', 'up'] : ['■ 멈춤', 'mid'];
    el.innerHTML = '';
    MT.put(el,
      h('div', { class: 'p-h' }, ['프로그램 순매수 ', h('small', null, ['외인·기관 알고리즘 [0778]']), cb('prog', '', '프로그램')]),
      h('div', { class: 'pg-top' }, [
        h('div', { 'data-spot': 'cum', class: 'pg-big ' + (s.progCum >= 0 ? 'up' : 'dn') }, [(s.progCum >= 0 ? '+' : '') + s.progCum.toFixed(1) + '억']),
        spark(s),
      ]),
      h('div', { class: 'pg-row' }, [
        h('span', { 'data-spot': 'd5', class: 'pg-d ' + flip[1] }, [flip[0] + ' · 5초 ' + (d5 >= 0 ? '+' : '') + d5.toFixed(1) + '억']),
        h('span', { 'data-spot': 'pratio', class: ratio >= 10 ? 'good' : '' }, ['거래대금 대비 ' + ratio.toFixed(1) + '%']),
      ]),
    );
  };

  P.chart = function (el, sim, s) {
    const cv = el.querySelector('canvas');
    const w = el.clientWidth - 16; if (w <= 0) return;
    const ch = sim.spec.chartFirst ? (el.clientWidth < 400 ? 170 : 230) : el.clientWidth < 400 ? 96 : 130;
    if (cv.width !== w * 2 || cv.height !== ch * 2) { cv.width = w * 2; cv.height = ch * 2; cv.style.width = '100%'; cv.style.height = ch + 'px'; }
    const c = cv.getContext('2d');
    const hs = s.hist.slice(-120);
    if (hs.length < 2) { c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = '#9aa3ae'; c.font = '24px sans-serif'; c.textAlign = 'center'; c.fillText('시세가 쌓이면 여기에 그려집니다', cv.width / 2, cv.height / 2); c.textAlign = 'start'; return; }
    const lines = [];
    (s.def.lines || []).forEach((l) => lines.push([l.price, l.color, l.label]));
    const wall = s.def.segs.find((x) => x.wall); if (wall) lines.push([wall.wall.price || MT.roundTick(s.prev * (1 + wall.wall.pct / 100)), '#c77d00', '벽']);
    if (s.def.openPx || s.dayClose != null) lines.push([s.openPx, '#6b7280', '시가']);
    let lo = Math.min(...hs.map((x) => x.p)), hi = Math.max(...hs.map((x) => x.p));
    lines.forEach((l) => { lo = Math.min(lo, l[0]); hi = Math.max(hi, l[0]); });
    if (hi === lo) { hi += MT.tickSize(hi); lo -= MT.tickSize(lo); }
    const H = cv.height, W = cv.width;
    const Y = (p) => H - 16 - (p - lo) / (hi - lo) * (H - 32); const X = (i) => 8 + i / (hs.length - 1) * (W - 90);
    c.clearRect(0, 0, W, H); c.font = '22px sans-serif'; c.lineWidth = 2;
    lines.forEach(([p, col, lab]) => { c.strokeStyle = col; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(0, Y(p)); c.lineTo(W - 80, Y(p)); c.stroke(); c.setLineDash([]); c.fillStyle = col; c.fillText(lab, W - 76, Y(p) + 7); });
    const di = hs.findIndex((x) => x.d === 1);
    if (di > 0) { c.strokeStyle = '#9aa3ae'; c.setLineDash([4, 6]); c.beginPath(); c.moveTo(X(di), 0); c.lineTo(X(di), H); c.stroke(); c.setLineDash([]); c.fillStyle = '#5b6573'; c.fillText('다음 날', X(di) + 6, 24); }
    c.strokeStyle = s.price >= s.prev ? '#d42a2a' : '#1f5fd1'; c.lineWidth = 3; c.beginPath();
    hs.forEach((x, i) => { if (i === di) c.moveTo(X(i), Y(x.p)); else if (i) c.lineTo(X(i), Y(x.p)); else c.moveTo(X(i), Y(x.p)); }); c.stroke();
    // 매수·매도 표시
    sim.log.forEach((e) => {
      if (e.type !== 'buy' && e.type !== 'sellHalf' && e.type !== 'sellAll') return;
      const i = hs.findIndex((x) => x.t >= e.t); if (i < 0) return;
      c.fillStyle = e.type === 'buy' ? '#d42a2a' : '#1f5fd1';
      c.beginPath(); c.arc(X(i), Y(e.price), 7, 0, 7); c.fill();
      c.fillText(e.type === 'buy' ? '매수' : '매도', X(i) - 20, Y(e.price) + (e.type === 'buy' ? 34 : -14));
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
