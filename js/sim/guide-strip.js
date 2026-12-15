/* 휴대폰 가이드의 접힌 '할 일' 줄: 설명을 읽은 뒤 [해 보기]를 누르면 큰 설명창 대신 이 줄만 남는다.
   누를 곳의 반대편(위 또는 아래)에 붙고, 이미 가리지 않으면 자리를 옮기지 않는다 (옮겨 다니면 어지러움).
   모의 훈련(js/sim/view.js)과 HTS 호가주문창(js/hts/hts-view.js)이 함께 쓴다. PC 넓은 화면은 쓰지 않는다. */
(function (root) {
  const MT = root.MT;
  const LAB = 34; // 누를 곳 위에 붙는 짧은 글("여기를 두 번") 높이

  // 겹친 높이: spots = [{top, bottom}], zone = {top, bottom}
  MT.stripOver = (spots, zone) => spots.reduce((n, s) => n + Math.max(0, Math.min(s.bottom, zone.bottom) - Math.max(s.top - LAB, zone.top)), 0);
  // 'top' | 'bottom' — cur 자리가 가리지 않으면 그대로, 아니면 덜 가리는 쪽 (같으면 누를 곳의 반대편)
  MT.stripSide = function (spots, topZone, botZone, cur) {
    if (!spots.length) return cur || 'bottom';
    const t = MT.stripOver(spots, topZone), b = MT.stripOver(spots, botZone);
    if (cur && !(cur === 'top' ? t : b)) return cur;
    if (t !== b) return t < b ? 'top' : 'bottom';
    const mid = spots.reduce((n, s) => n + s.top + s.bottom, 0) / spots.length / 2;
    return mid > (topZone.top + botZone.bottom) / 2 ? 'top' : 'bottom';
  };
  // 누를 곳들이 줄 하나를 뺀 나머지 자리 가운데 오도록 얼마나 밀지 (0 = 그대로)
  MT.stripScroll = function (spots, top, bottom, height) {
    if (!spots.length) return 0;
    const a = Math.min(...spots.map((s) => s.top)) - LAB, b = Math.max(...spots.map((s) => s.bottom)), hi = bottom - height - 8;
    if (a >= top && b <= bottom && (b <= hi || a >= top + height + 8)) return 0;
    return Math.round(b - a > hi - top ? a - top : a - (top + (hi - top - (b - a)) / 2));
  };

  /* opt: spots() = 누를 곳 사각형들 · bottom() = 쓸 수 있는 아래 끝(px) · busy() = 끄는 중이면 true(자리를 옮기지 않음) */
  MT.guideStrip = function (opt) {
    const h = MT.h, el = h('div', { class: 'gstrip', role: 'status', hidden: true });
    document.body.appendChild(el);
    let side = null;
    const bar = document.querySelector('.practice-bar');
    const spots = () => opt.spots().filter((r) => r && r.width > 0 && r.height > 0);
    const top = () => Math.max(0, bar ? bar.getBoundingClientRect().bottom : 0) + 6;
    const bottom = () => Math.min(window.innerHeight, opt.bottom()) - 6;
    function place() {
      if (el.hidden || (opt.busy && opt.busy())) return;
      const H = el.offsetHeight, t = top(), b = bottom();
      side = MT.stripSide(spots(), { top: t, bottom: t + H }, { top: b - H, bottom: b }, side);
      const y = Math.round(side === 'top' ? t : b - H) + 'px';
      if (el.style.top !== y) el.style.top = y;
    }
    return {
      el: el,
      on: () => !el.hidden,
      // o: { text(html), tone('do'|'ok'|'bad'|'info'), btns: [[글, 함수, 주 단추?]], open: 누르면 설명 다시 펼치기 }
      show(o) {
        const lab = { do: '할 일', look: '볼 곳' }[o.tone || 'do'];
        el.className = 'gstrip ' + (o.tone || 'do');
        el.replaceChildren(...[
          h(o.open ? 'button' : 'div', { class: 'gs-t', type: o.open ? 'button' : null, onclick: o.open || null, 'aria-label': null, html: (lab ? '<b class="g-lab">' + lab + '</b> ' : '') + o.text }),
          h('div', { class: 'gs-b' }, (o.btns || []).concat(o.open ? [['설명 펼치기', o.open]] : []).map((b) => h('button', { type: 'button', class: 'btn small' + (b[2] ? '' : ' ghost'), onclick: b[1] }, [b[0]]))),
        ]);
        if (el.hidden) side = null;
        el.hidden = false; place();
      },
      place: place,
      fit(list) {
        const d = MT.stripScroll((list || spots()).filter((r) => r && r.height > 0), top(), bottom(), el.offsetHeight);
        window.scrollTo({ top: window.scrollY + d, behavior: 'instant' }); // 0이어도 불러서, 앞에서 부드럽게 밀리던 것을 멈춘다
        place();
      },
      hide() { el.hidden = true; side = null; },
      remove() { el.remove(); },
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
