/* HTS 호가주문창 아래 미니 차트: 분·초·틱·일 단추 + 봉 · 이동평균 5/20 · 거래량. 가상 자료. */
(function (root) {
  const MT = root.MT, H = MT.hts;
  const h = (...a) => MT.h(...a);
  const PER = { '1분': 0.0022, '3분': 0.004, '초': 0.0007, '틱': 0.0005, '일': 0.028 }; // 봉 하나의 보통 크기
  H.chart = function (box, win, onPeriod) {
    let period = '1분', bars = {};
    function gen(w) {
      const r = MT.rng(w.pad.prev + period.length * 17 + period.charCodeAt(0)), v = PER[period], out = [];
      let c = w.pad.price;
      for (let i = 0; i < 60; i++) {
        const o = c * (1 - (r() - 0.44) * v * 2);
        out.unshift({ o: o, c: c, h: Math.max(o, c) * (1 + r() * v * 0.6), l: Math.min(o, c) * (1 - r() * v * 0.6), v: 20 + r() * 60 + Math.abs(o - c) / c / v * 60 });
        c = o;
      }
      return out;
    }
    function draw() {
      const w = win(), b = bars[period] || (bars[period] = gen(w)), last = b[b.length - 1], p = w.pad.price;
      last.c = p; last.h = Math.max(last.h, p); last.l = Math.min(last.l, p);
      const W = Math.max(280, Math.round(box.clientWidth || 500)), HH = innerWidth >= 900 && innerHeight < 880 ? 64 : 104, TOP = HH - 40, R = 54, pw = (W - R) / b.length;
      const hi = Math.max(...b.map((x) => x.h)), lo = Math.min(...b.map((x) => x.l)), vm = Math.max(...b.map((x) => x.v));
      const y = (v) => 9 + (hi - v) / (hi - lo || 1) * (HH > 90 ? TOP : 40), f = (n) => n.toFixed(1);
      const ma = (n, col) => {
        const pts = [];
        for (let i = n - 1; i < b.length; i++) { let s = 0; for (let k = 0; k < n; k++) s += b[i - k].c; pts.push(f(i * pw + pw / 2) + ',' + f(y(s / n))); }
        return '<polyline fill="none" stroke="' + col + '" stroke-width="1.2" points="' + pts.join(' ') + '"/>';
      };
      const bar = (x, i) => {
        const col = x.c >= x.o ? '#dc2626' : '#2563eb', cx = f(i * pw + pw / 2), t = y(Math.max(x.o, x.c)), vh = x.v / vm * (HH > 90 ? 24 : 13), pos = 'x="' + f(i * pw + 0.8) + '" width="' + f(Math.max(1, pw - 1.6)) + '"';
        return '<line x1="' + cx + '" x2="' + cx + '" y1="' + f(y(x.h)) + '" y2="' + f(y(x.l)) + '" stroke="' + col + '"/><rect ' + pos + ' y="' + f(t) + '" height="' + f(Math.max(1, y(Math.min(x.o, x.c)) - t)) + '" fill="' + col + '"/><rect ' + pos + ' y="' + f(HH - vh) + '" height="' + f(vh) + '" fill="' + col + '" opacity=".55"/>';
      };
      const tabs = Object.keys(PER).map((k) => h('button', { type: 'button', class: 'hb xs' + (k === period ? ' on' : ''), onclick: () => { period = k; draw(); onPeriod(k); } }, [k]));
      const svg = '<svg width="100%" height="' + HH + '" viewBox="0 0 ' + W + ' ' + HH + '" role="img" aria-label="' + period + ' 차트, 현재가 ' + MT.fmt(p) + '">' + b.map(bar).join('') + ma(5, '#db2777') + ma(20, '#b45309')
        + '<rect x="' + (W - R + 2) + '" y="' + f(y(p) - 8) + '" width="' + (R - 2) + '" height="16" fill="#b42318"/><text x="' + (W - 3) + '" y="' + f(y(p) + 4) + '" text-anchor="end" font-size="12" fill="#fff">' + MT.fmt(p) + '</text></svg>';
      box.replaceChildren(h('div', { class: 'hx-ct' }, tabs.concat([h('small', null, ['이동평균 ', h('i', { style: 'color:#be185d' }, ['5']), ' · ', h('i', { style: 'color:#92400e' }, ['20'])])])), h('div', { html: svg }));
    }
    return { draw: draw, reset() { bars = {}; } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
