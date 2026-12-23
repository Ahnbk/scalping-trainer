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
    if (s.curSeg && s.curSeg.nxtPre) return h('div', { class: 'band auction', 'data-spot': 'band' }, ['장 시작 전 시장(08:00~08:50) · 실시간 ' + MT.fmt(s.price) + ' (어제 종가 대비 ' + MT.fmtPct(s.pctNow()) + ')']);
    if (s.status === 'auction') return h('div', { class: 'band auction', 'data-spot': 'band' }, ['동시호가 · 예상체결가 ' + MT.fmt(s.price) + ' (' + MT.fmtPct(s.pctNow()) + ')' + (s.expWon ? ' · 예상 거래대금 ' + MT.eok(s.expWon) : '')]);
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
      const sp = [side + 's', side === 'ask' && i === 0 ? 'ask1' : '', side === 'bid' && i < 5 ? 'bid' + (i + 1) + ' safe' : '', x.price === wallPx ? 'wall' : '', x.price === s.limit ? 'lim' : '', x.price === s.price ? 'cur' : ''].filter(Boolean).join(' ');
      const p = MT.pct(x.price, s.prev);
      const bar = h('i', { style: 'width:' + Math.round(x.qty / max * 100) + '%' });
      const cls = 'br ' + side + (x.price === s.price ? ' cur' : '') + (x.price === s.limit ? ' lim' : ''); // 벽 줄은 칠하지 않음 (실제 호가창엔 표시 없음, 잔량 막대로 봄)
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
    el.className = 'panel p-book' + (ob ? ' ob' + (compact ? ' four' : '') : '') + (compact ? ' compact' : '') + (opt.trade ? ' trade' : ' watch');
    el.innerHTML = '';
    MT.put(el, ...[
      MT.htsBar('order'),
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
      h('div', { class: 'bk-foot', 'data-spot': 'ratio' }, [ // 실제 호가창처럼 총잔량만. 비율은 계산 보기(ⓘ)에서 직접 나눠 봄
        h('span', { 'data-spot': 'sumask' }, ['총매도 ' + MT.fmt(sums.ask)]),
        cb('ratio', opt.key, '총잔량 비율'),
        h('span', { 'data-spot': 'sumbid' }, ['총매수 ' + MT.fmt(sums.bid)]),
      ]),
      opt.trade ? h('div', { class: 'bk-foot2' }, ['매수 1~5호가 잔량으로 넣을 금액 가늠 ', cb('safe', opt.key, '1~5호가 합계')]) : null,
    ].filter(Boolean));
  };

  // 카드 안 가격 흐름선 (실제 창에서 보는 것은 값과 흐름뿐)
  function spark(s) {
    const v = s.hist.slice(-60).map((x) => x.p); while (v.length < 2) v.push(s.price);
    const lo = Math.min(...v), rg = (Math.max(...v) - lo) || 1;
    const pts = v.map((p, i) => (i / (v.length - 1) * 100).toFixed(1) + ',' + (23 - (p - lo) / rg * 20).toFixed(1)).join(' ');
    return h('div', { html: '<svg class="sc-spark" viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + pts + '" fill="none" stroke="currentColor" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>' });
  }
  // guide: 대본의 판정 글자(급락 · 멈춤)와 색은 실제 창에 없으므로 가이드·힌트에서만 보여 준다
  P.card = function (s, key, guide) {
    const real = s.status === 'locked' || s.status === 'vi' || s.status === 'auction'; // 실제 창에도 나오는 상태
    const pct = s.pctNow();
    const st = s.status === 'locked' ? '상한가 잠김' : s.status === 'vi' ? 'VI 발동' : s.status === 'auction' ? '동시호가' : s.status;
    const bad = guide && /급락|하락|투매|매도|약세|풀림/.test(st || '');
    const good = guide && /멈춤|반등|매수|안정|강보합/.test(st || '');
    return h('div', { class: 'scard' + (bad ? ' broken' : good ? ' okc' : ''), 'data-spot': 'card-' + key }, [
      MT.htsBar(MT.htsCardKey(s.def.name)),
      h('div', { class: 'sc-name' }, [h('span', { class: 'role r-watch' }, [s.def.role || '보기']), ' ' + s.def.name]),
      h('div', { class: 'sc-px ' + (pct >= 0 ? 'up' : 'dn') }, [MT.fmt(s.price) + ' ', h('span', null, [MT.arrow(pct) + MT.fmtPct(pct)])]),
      s.def.valueStart && s.value > 0 ? h('div', { class: 'sc-val' }, ['거래대금 ' + MT.eok(s.value)]) : null, // [0101]에도 나오는 값
      spark(s),
      real || (guide && st) ? h('div', { class: 'sc-st' }, [(bad ? '▼ ' : good ? '▲ ' : '') + st]) : null,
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
  // 체결강도 = 매수 체결량 ÷ 매도 체결량 × 100 (키움 체결창과 같은 뜻). 장 시작부터의 몫은 등락률로 어림해 깔아 둠
  P.strength = function (s) {
    if (s.str0 == null) { const up = Math.max(0, s.pctNow()); s.str0 = { b: 1e5 * (1 + up / 20), s: 1e5 }; }
    return (s.str0.b + (s.buyVol || 0)) / (s.str0.s + (s.sellVol || 0)) * 100;
  };
  P.trades = function (el, sim, s) {
    const list = s.trades.slice(-30).reverse(); // 넓은 화면은 칸 높이만큼 더 보임 (좁은 화면은 9줄, CSS)
    const str = P.strength(s);
    const big = Math.max(1, ...list.slice(0, 9).map((x) => x.qty)) * 0.7;
    el.innerHTML = '';
    MT.put(el,
      MT.htsBar('tape', { spot: 'thead', note: s.def.name, add: [cb('tape', '', '체결')] }),
      h('div', { class: 'tp-row', 'data-spot': 'tempo' }, [h('span', { class: 'tp-str ' + (str >= 100 ? 'up' : 'dn') }, ['체결강도 ' + str.toFixed(1) + '%']), h('small', null, [' 매수 체결량 ÷ 매도 체결량 × 100 (오늘 누적)'])]),
    );
    const ul = h('div', { class: 'tl', 'data-spot': 'tlist' });
    list.forEach((x) => MT.put(ul, h('div', { class: 'tr ' + (x.buy ? 'up' : 'dn') + (x.qty >= big ? ' big' : ''), // 실제 체결창처럼 프로그램 표시 없음 (가이드는 data-spot으로만 짚음)
      'data-spot': 'tr' + (x.prog ? ' progtr' : '') + (x.buy ? ' buytr' : ' selltr') + (x.qty >= big ? ' bigtr' : '') }, [
      h('span', null, [MT.simClock(sim.spec, x.t).str.slice(3)]), h('span', null, [MT.fmt(x.price)]),
      h('span', null, [(x.buy ? '▲ ' : '▼ ') + MT.fmt(x.qty)]),
    ])));
    if (!list.length) MT.put(ul, h('div', { class: 'tr' }, ['체결 없음']));
    MT.put(el, ul);
  };

  P.d5 = (s) => s.progCum - s.progBefore();
  // [0778] 종목일별 프로그램매매추이 — 셋팅 탭대로 시간 · 현재가 · 순매수 · 증감 4열 + 아래 추이 차트([종가] 겹침).
  // 맨 위 줄 = 지금, 증감 = 5초 전 줄 대비 (P.d5와 같은 값). 판정 글자 없음 (docs/hts_setting_match_plan.md)
  const sg = (v) => (v > 0.05 ? '+' : v < -0.05 ? '−' : '') + Math.abs(v).toFixed(1);
  const ud = (v) => v > 0.05 ? 'up' : v < -0.05 ? 'dn' : 'mid';
  function trendChart(hs) {
    if (hs.length < 3) return h('div', { class: 'pg-spark empty', 'data-spot': 'pspark' }, ['시간이 지나면 추이 차트가 그려집니다']);
    const line = (v, y0, y1) => { const lo = Math.min(...v), rg = (Math.max(...v) - lo) || 1; return v.map((y, i) => (i / (v.length - 1) * 100).toFixed(1) + ',' + (y1 - (y - lo) / rg * (y1 - y0)).toFixed(1)).join(' '); };
    const pg = hs.map((x) => x.prog), px = hs.map((x) => x.p);
    const svg = '<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">' +
      '<polyline points="' + line(px, 4, 36) + '" fill="none" stroke="#9aa3ae" stroke-width="1.5" stroke-dasharray="3 2" vector-effect="non-scaling-stroke"/>' +
      '<polyline points="' + line(pg, 4, 36) + '" fill="none" stroke="#c2410c" stroke-width="2.2" vector-effect="non-scaling-stroke"/></svg>';
    return h('div', { class: 'pg-chart', 'data-spot': 'pspark', title: '최근 1분 프로그램 순매수(주황 실선)와 가격(회색 점선)' }, [
      h('div', { class: 'pg-plot', html: svg }), h('small', { class: 'pg-leg' }, ['━ 순매수 · ┅ 가격(종가)']),
    ]);
  }
  P.prog = function (el, s, sim) {
    const day = s.dayNo, hs = s.hist.filter((x) => x.d === day), n = hs.length; // 날이 바뀌면 오늘 줄만
    const clock = (t) => sim ? MT.simClock(sim.spec, t).str : t + '초';
    const rows = [];
    for (let k = 0; k < 6 && n - 1 - 5 * k >= 0; k++) {
      const i = n - 1 - 5 * k, x = hs[i];
      const before = i >= 5 ? hs[i - 5].prog : (day ? 0 : s.def.progStart || 0);
      const d = x.prog - before;
      rows.push(h('tr', { class: k ? '' : 'now' }, [
        h('td', null, [clock(x.t)]),
        h('td', { class: x.p >= s.prev ? 'up' : 'dn' }, [MT.fmt(x.p)]),
        h('td', k ? { class: ud(x.prog) } : { class: ud(x.prog), 'data-spot': 'cum' }, [sg(x.prog)]),
        h('td', k ? { class: ud(d) } : { class: ud(d), 'data-spot': 'd5' }, [sg(d)]),
      ]));
    }
    el.innerHTML = '';
    MT.put(el,
      MT.htsBar('prog', { note: s.def.name, add: [cb('prog', '', '프로그램')] }),
      rows.length ? h('div', { class: 'pg-wrap' }, [h('table', { class: 'pg-tbl' }, [
        h('thead', null, [h('tr', null, ['시간', '현재가', '순매수(억)', '증감(억)'].map((x) => h('th', { scope: 'col' }, [x])))]),
        h('tbody', null, rows),
      ])]) : h('div', { class: 'pg-spark empty', 'data-spot': 'cum' }, ['장이 열리면 줄이 쌓입니다']),
      trendChart(hs.slice(-60)),
      h('div', { class: 'pg-row' }, [h('span', { 'data-spot': 'pratio' }, ['거래대금 ' + MT.fmt(Math.round(s.value / 1e8)) + '억 ', h('small', null, ['(현재가 창)'])])]),
    );
  };


  // 이름표 세로 자리: 원래 높이를 지키되 서로 gap 이상 떨어지게 (위에서 아래로 밀고, 바닥을 넘으면 위로 되민다)
  MT.spreadTags = function (ys, gap, min, max) {
    const o = ys.map((y, i) => [Math.min(max, Math.max(min, y)), i]).sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < o.length; i++) o[i][0] = Math.max(o[i][0], o[i - 1][0] + gap);
    for (let i = o.length - 1, m = max; i >= 0; i--) { o[i][0] = Math.min(o[i][0], m); m = o[i][0] - gap; }
    const out = []; o.forEach(([y, i]) => { out[i] = y; }); return out;
  };

  P.chart = function (el, sim, s) {
    const cv = el.querySelector('canvas');
    const w = el.clientWidth - 16; if (w <= 0) return;
    let ch = sim.spec.chartFirst ? (el.clientWidth < 400 ? 170 : 230) : el.clientWidth < 400 ? 96 : 130;
    if (cv.style.height !== ch + 'px') { cv.style.width = '100%'; cv.style.height = ch + 'px'; }
    ch = cv.clientHeight || ch; // 넓은 화면은 CSS가 높이를 110px로 줄인다. 보이는 크기 그대로 그려야 선·글자가 눌려 흐려지지 않는다
    if (cv.width !== w * 2 || cv.height !== ch * 2) { cv.width = w * 2; cv.height = ch * 2; }
    const c = cv.getContext('2d');
    const hs = s.hist.slice(-120);
    if (hs.length < 2) { c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = '#9aa3ae'; c.font = '24px sans-serif'; c.textAlign = 'center'; c.fillText('시세가 쌓이면 여기에 그려집니다', cv.width / 2, cv.height / 2); c.textAlign = 'start'; return; }
    const lines = [], dark = typeof document !== 'undefined' && !!document.documentElement && document.documentElement.getAttribute('data-theme') === 'dark';
    (s.def.lines || []).forEach((l) => lines.push([l.price, l.color, l.label]));
    const wall = s.def.segs.find((x) => x.wall); if (wall) lines.push([wall.wall.price || MT.roundTick(s.prev * (1 + wall.wall.pct / 100)), '#c77d00', '기준선']); // 실제 차트에서도 벽 가격에 직접 긋는 수평선
    if (MT.openKnown(s)) lines.push([s.openPx, dark ? '#d1d5db' : '#4b5563', '시가']);
    let lo = Math.min(...hs.map((x) => x.p)), hi = Math.max(...hs.map((x) => x.p));
    // 키움 종합차트 '기준선 → 전일가격'과 같은 선. 다른 선이 없고 화면 범위 근처일 때만 (멀면 차트가 납작해짐)
    const near = Math.max(hi - lo, MT.tickSize(s.prev) * 4) / 2;
    if (!lines.length && s.prev >= lo - near && s.prev <= hi + near) lines.push([s.prev, '#94a3b8', '전일가격']);
    lines.forEach((l) => { lo = Math.min(lo, l[0]); hi = Math.max(hi, l[0]); });
    if (hi === lo) { hi += MT.tickSize(hi); lo -= MT.tickSize(lo); }
    const H = cv.height, W = cv.width;
    c.clearRect(0, 0, W, H); c.font = 'bold 24px sans-serif';
    const tagW = lines.map((l) => c.measureText(l[2]).width + 16), padR = Math.min(W * 0.4, Math.max(74, ...tagW) + 14);
    const Y = (p) => H - 20 - (p - lo) / (hi - lo) * (H - 40); const X = (i) => 8 + i / (hs.length - 1) * (W - 8 - padR);
    // 기준 점선: 2px로 또렷하게, 이름표는 오른쪽 끝에 바탕을 깔아서. 두 선이 가까우면 이름표만 아래로 비킨다
    const tagY = MT.spreadTags(lines.map((l) => Y(l[0])), 30, 16, H - 16);
    lines.forEach(([p, col, lab], k) => {
      const y = Math.round(Y(p) / 2) * 2, x0 = W - tagW[k] - 2;
      c.strokeStyle = col; c.lineWidth = 4; c.setLineDash([14, 8]); c.beginPath(); c.moveTo(0, y); c.lineTo(W - padR + 4, y); c.stroke(); c.setLineDash([]);
      c.fillStyle = col; c.fillRect(x0, tagY[k] - 15, tagW[k], 30); c.fillStyle = dark && lab === '시가' ? '#111827' : '#fff'; c.fillText(lab, x0 + 8, tagY[k] + 9);
    });
    c.font = '22px sans-serif'; c.lineWidth = 2;
    const newDay = (i) => i > 0 && hs[i].d !== hs[i - 1].d; // 날이 바뀐 자리 (사흘이면 두 곳)
    hs.forEach((x, di) => { if (!newDay(di)) return; c.strokeStyle = '#9aa3ae'; c.setLineDash([4, 6]); c.beginPath(); c.moveTo(X(di), 0); c.lineTo(X(di), H); c.stroke(); c.setLineDash([]); c.fillStyle = '#5b6573'; c.fillText('다음 날', X(di) + 6, 24); });
    c.strokeStyle = s.price >= s.prev ? '#d42a2a' : '#1f5fd1'; c.lineWidth = 3; c.beginPath();
    hs.forEach((x, i) => { if (newDay(i)) c.moveTo(X(i), Y(x.p)); else if (i) c.lineTo(X(i), Y(x.p)); else c.moveTo(X(i), Y(x.p)); }); c.stroke();
    (s.def.maOverlay || []).forEach((m) => { // 단기 이평선 (리노 과정: 실전의 3분봉 5이평 역할). 1초 기록을 n개씩 평균
      const n = m.period || 12; c.strokeStyle = m.color || '#f59e0b'; c.lineWidth = m.width || 2.5; c.beginPath();
      let sum = 0; hs.forEach((x, i) => { sum += x.p; if (i >= n) sum -= hs[i - n].p; const avg = sum / Math.min(i + 1, n); if (i) c.lineTo(X(i), Y(avg)); else c.moveTo(X(i), Y(avg)); }); c.stroke();
      c.fillStyle = m.color || '#f59e0b'; c.fillText(m.label || '단기 이평', 10, H - 22);
    });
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
