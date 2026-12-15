/* 가이드 스포트라이트 (튜토리얼 방식): 화면 전체를 어둡게 덮고 가이드 창 · ①② 번호 지점 · 눌러야 할 단추만 구멍을 뚫어 밝게 둔다.
   덮개는 누르기를 막지 않는다 (pointer-events: none). 구멍 자리는 매 프레임 재되, 바뀌었을 때만 다시 그린다. */
(function (root) {
  const MT = root.MT;
  MT.spotlight = function () {
    let el = null, raf = 0, getRects = null, last = '';
    const PAD = 6;
    function frame() {
      raf = requestAnimationFrame(frame);
      const W = window.innerWidth, H = window.innerHeight;
      const rs = getRects().filter((r) => r && r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < H);
      const key = W + 'x' + H + ':' + rs.map((r) => [r.left, r.top, r.width, r.height].map(Math.round).join(',')).join(';');
      if (key === last) return;
      last = key;
      const holes = rs.map((r) => '<rect x="' + Math.round(r.left - PAD) + '" y="' + Math.round(r.top - PAD) + '" width="' + Math.round(r.width + PAD * 2) + '" height="' + Math.round(r.height + PAD * 2) + '" rx="10" fill="black"/>').join('');
      el.innerHTML = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '"><defs><mask id="spot-mask"><rect width="' + W + '" height="' + H + '" fill="white"/>' + holes + '</mask></defs>'
        + '<rect width="' + W + '" height="' + H + '" fill="rgba(15,23,42,.5)" mask="url(#spot-mask)"/></svg>';
    }
    return {
      on(fn) {
        getRects = fn; last = '';
        if (!el) { el = document.createElement('div'); el.className = 'spot-ov'; el.setAttribute('aria-hidden', 'true'); document.body.appendChild(el); }
        if (!raf) frame();
      },
      off() { cancelAnimationFrame(raf); raf = 0; if (el) { el.remove(); el = null; } },
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
