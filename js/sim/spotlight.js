/* 가이드 스포트라이트 (튜토리얼 방식): 화면 전체를 어둡게 덮고 가이드 창 · ①② 번호 지점 · 눌러야 할 곳만 구멍을 뚫어 밝게 둔다.
   눌러야 할 곳은 { rect, ring: true, label } 로 주면 주황 테두리(깜빡임)와 짧은 글("여기를 두 번")을 함께 그린다.
   덮개는 누르기를 막지 않는다 (pointer-events: none). 구멍 자리는 매 프레임 재되, 바뀌었을 때만 다시 그린다. */
(function (root) {
  const MT = root.MT;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* 짚은 곳이 위 띠 아래 ~ 안내 상자 위(limit)에 오게 화면을 옮긴다. 다 안 들어가면 first(①번 지점의 위)를 맨 위로.
     모든 훈련 가이드가 같이 쓴다. under = 띠 아래 더 붙어 있는 막대 높이, press = 꼭 눌러야 할 칸들 */
  MT.scrollFit = function (top, bot, limit, o) {
    o = o || {};
    const pbar = document.querySelector('.practice-bar'); // 휴대폰은 두 줄이라 더 높다
    const stuck = pbar && getComputedStyle(pbar).position === 'sticky'; // 키가 낮은 화면은 띠가 붙지 않는다 → 짧은 글("여기를 누르기") 자리만
    const T0 = Math.max(stuck ? Math.max(56, pbar.getBoundingClientRect().bottom + 14) : 30, (o.under || 0) + 14), room = limit - T0;
    let first = o.first == null ? top : o.first;
    (o.press || []).forEach((c) => { // 꼭 눌러야 할 칸: 다 안 들어가면 이 칸이 먼저 보이게
      top = Math.min(top, c.top); bot = Math.max(bot, c.bottom);
      first = c.top < first ? c.top : Math.max(first, c.bottom - room);
    });
    if (top >= T0 - 8 && bot <= limit) return;
    window.scrollBy({ top: bot - top < room ? top - T0 - (room - (bot - top)) / 2 : first - T0, behavior: o.behavior || 'smooth' });
  };
  MT.spotlight = function () {
    let el = null, raf = 0, getRects = null, last = '';
    const PAD = 6;
    function frame() {
      if (!el) return;
      raf = requestAnimationFrame(frame);
      const W = window.innerWidth, H = window.innerHeight;
      const items = getRects().map((x) => (x && x.rect ? x : { rect: x }))
        .filter((x) => { const r = x.rect; return r && r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < H; });
      const key = W + 'x' + H + ':' + items.map((x) => [x.rect.left, x.rect.top, x.rect.width, x.rect.height].map(Math.round).join(',') + (x.ring ? 'r' + (x.label || '') : '')).join(';');
      if (key === last) return;
      last = key;
      const box = (r, p) => 'x="' + Math.round(r.left - p) + '" y="' + Math.round(r.top - p) + '" width="' + Math.round(r.width + p * 2) + '" height="' + Math.round(r.height + p * 2) + '"';
      const holes = items.map((x) => '<rect ' + box(x.rect, PAD) + ' rx="10" fill="black"/>').join('');
      const rings = items.filter((x) => x.ring).map((x) => {
        const r = x.rect, above = r.top - PAD - 24 > 0; // 글은 위에 (아래는 가이드 창이 오는 일이 많음)
        const ty = above ? r.top - PAD - 8 : r.bottom + PAD + 18;
        const hw = (x.label || '').length * 7.5 + 6; // 글이 화면 옆으로 잘리지 않게
        const tx = Math.min(W - hw, Math.max(hw, r.left + r.width / 2));
        return '<rect class="spot-ring" ' + box(x.rect, 2) + ' rx="6"/>' + (x.label ? '<text class="spot-lab" x="' + Math.round(tx) + '" y="' + Math.round(ty) + '" text-anchor="middle">' + esc(x.label) + '</text>' : '');
      }).join('');
      el.innerHTML = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '"><defs><mask id="spot-mask"><rect width="' + W + '" height="' + H + '" fill="white"/>' + holes + '</mask></defs>'
        + '<rect width="' + W + '" height="' + H + '" fill="rgba(15,23,42,.5)" mask="url(#spot-mask)"/>' + rings + '</svg>';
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

