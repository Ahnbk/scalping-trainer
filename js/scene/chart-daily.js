/* 일봉 차트 (SVG): 봉(빨강 오름 · 파랑 내림) · 이동평균선 · 가로선(신고가 등) · 거래량 · 짚을 곳(data-spot).
   MT.dailyChart(bars, { show: 보일 날 수, mas: [5,20,60], lines: [{price, label, spot}], spots: {이름: [시작날, 끝날]}, upto: 오늘 위치, unit: '주'(주봉일 때),
   line: true(종가만 있는 자료 — 봉 대신 종가 선, 거래량 없음), real: true(과거 실제 차트 표시), win: false(HTS 창 제목 막대 없음) }) */
(function (root) {
  const MT = root.MT;
  const NS = 'http://www.w3.org/2000/svg';
  const MA_COLOR = { 5: '#f59e0b', 10: '#10b981', 20: '#8b5cf6', 60: '#64748b', 120: '#db2777' };
  function el(tag, a, parent) { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.append(e); return e; }

  MT.dailyChart = function (bars, o) {
    o = o || {};
    const end = o.upto != null ? o.upto : bars.length - 1;
    const show = Math.min(o.show || 50, end + 1);
    const from = end - show + 1;
    // 좁은 화면(폴드 커버·휴대폰 세로): 좁고 높은 판으로 그려 봉·글자가 덜 줄어들게 (넓은 판을 줄이면 높이 150px 남짓)
    const narrow = typeof window !== 'undefined' && window.innerWidth < 560;
    const W = narrow ? 440 : 640, PH = narrow ? 300 : 240, VH = o.line ? 0 : narrow ? 64 : 56, PAD = 6, RIGHT = narrow ? 70 : 84;
    const vis = bars.slice(from, end + 1);
    const mas = o.mas || [5, 20, 60];
    let hi = Math.max(...vis.map((b) => b.h)), lo = Math.min(...vis.map((b) => b.l));
    (o.lines || []).forEach((l) => { hi = Math.max(hi, l.price); lo = Math.min(lo, l.price); });
    mas.forEach((n) => { for (let i = from; i <= end; i++) { const m = MT.sceneGen.ma(bars, n, i); if (m != null) { hi = Math.max(hi, m); lo = Math.min(lo, m); } } });
    const span = hi - lo || 1; hi += span * 0.04; lo -= span * 0.04;
    const cw = (W - RIGHT) / show;
    const X = (i) => (i - from + 0.5) * cw;
    const Y = (p) => PAD + (hi - p) / (hi - lo) * (PH - PAD * 2);
    const svg = el('svg', { viewBox: '0 0 ' + W + ' ' + (PH + VH), class: 'dchart' + (narrow ? ' dc-n' : ''), role: 'img', 'aria-label': o.label || '일봉 차트' });
    el('rect', { x: 0, y: 0, width: W - RIGHT, height: PH, class: 'dc-bg' }, svg);
    // 가격 눈금 3개
    [0.15, 0.5, 0.85].forEach((f) => { const p = hi - (hi - lo) * f; el('line', { x1: 0, x2: W - RIGHT, y1: Y(p), y2: Y(p), class: 'dc-grid' }, svg); const t = el('text', { x: W - RIGHT + 4, y: Y(p) + 4, class: 'dc-ax' }, svg); t.textContent = MT.fmt(MT.roundTick(p)); });
    // 짚을 곳 (구간 띠)
    const spotG = el('g', {}, svg);
    for (const k in (o.spots || {})) {
      const [a, b] = o.spots[k]; const s = Math.max(from, a), e = Math.min(end, b);
      if (e < s) continue;
      let h2 = 0, l2 = Infinity; for (let i = s; i <= e; i++) { h2 = Math.max(h2, bars[i].h); l2 = Math.min(l2, bars[i].l); }
      el('rect', { x: X(s) - cw / 2, y: Y(h2) - 4, width: (e - s + 1) * cw, height: Y(l2) - Y(h2) + 8, class: 'dc-spot', 'data-spot': k, rx: 4 }, spotG);
    }
    // 이동평균선
    mas.forEach((n) => {
      let d = '';
      for (let i = from; i <= end; i++) { const m = MT.sceneGen.ma(bars, n, i); if (m == null) continue; d += (d ? ' L' : 'M') + X(i).toFixed(1) + ' ' + Y(m).toFixed(1); }
      if (d) el('path', { d: d, class: 'dc-ma', stroke: MA_COLOR[n] || '#999', 'data-spot': 'ma' + n }, svg);
    });
    // 봉 (종가만 있는 자료는 종가 선 — 시가·꼬리를 지어내지 않는다)
    if (o.line) {
      let d = ''; for (let i = from; i <= end; i++) d += (d ? ' L' : 'M') + X(i).toFixed(1) + ' ' + Y(bars[i].c).toFixed(1);
      el('path', { d: d, class: 'dc-close' }, svg);
      el('circle', { cx: X(end), cy: Y(bars[end].c), r: 4, class: 'dc-today', 'data-spot': 'today' }, svg);
    }
    const vmax = Math.max(...vis.map((b) => b.v)) || 1;
    for (let i = o.line ? end + 1 : from; i <= end; i++) {
      const b = bars[i]; const up = b.c >= b.o; const cls = up ? 'up' : 'dn';
      el('line', { x1: X(i), x2: X(i), y1: Y(b.h), y2: Y(b.l), class: 'dc-wick ' + cls }, svg);
      el('rect', { x: X(i) - cw * 0.34, y: Y(Math.max(b.o, b.c)), width: cw * 0.68, height: Math.max(1, Math.abs(Y(b.o) - Y(b.c))), class: 'dc-body ' + cls, 'data-spot': i === end ? 'today' : 'd' + i }, svg);
      const vh = b.v / vmax * (VH - 8);
      el('rect', { x: X(i) - cw * 0.34, y: PH + VH - vh, width: cw * 0.68, height: vh, class: 'dc-vol ' + cls }, svg);
    }
    // 가로선
    (o.lines || []).forEach((l) => {
      el('line', { x1: 0, x2: W - RIGHT, y1: Y(l.price), y2: Y(l.price), class: 'dc-hline' + (l.cls ? ' ' + l.cls : ''), 'data-spot': l.spot || '' }, svg);
      const t = el('text', { x: 4, y: Y(l.price) < 34 ? Y(l.price) + 6 : Y(l.price) - 5, class: 'dc-hl' + (Y(l.price) < 34 ? ' below' : '') }, svg); // 맨 위 선은 글자를 아래에 (잘리지 않게)
      t.textContent = l.label + ' ' + MT.fmt(l.price);
    });
    // 범례
    const leg = MT.h('div', { class: 'dc-leg' }, mas.map((n) => MT.h('span', null, [MT.h('i', { style: 'background:' + (MA_COLOR[n] || '#999') }), n + (o.unit || '일') + '선'])).concat([MT.h('span', { class: 'muted' }, [o.line ? '선 = 매일 종가' : o.unit === '주' ? '봉 하나 = 1주 · 아래 = 거래량' : '빨강 = 오른 날 · 파랑 = 내린 날 · 아래 = 거래량'])]).concat(o.real ? [MT.h('span', { class: 'dc-real' }, ['과거 실제 차트 · 종목·날짜 가림'])] : [])); // unit '주' = 주봉 차트
    return MT.h('div', { class: 'dc-wrap' }, [o.win === false ? null : MT.htsBar('chart', { note: o.label || '' }), svg, leg].filter(Boolean));
  };
})(typeof window !== 'undefined' ? window : globalThis);
