/* 가이드 손 애니메이션: 손 모양이 칸으로 이동 → 누름 물결 → (끌기면) 점선 궤적.
   기존 훈련(view.js)도 같은 손을 쓴다. 움직임 줄이기 설정이면 이동 없이 그 자리에 잠깐 보인다. */
(function (root) {
  const MT = root.MT;
  const calm = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  MT.ghostHand = function () {
    const layer = MT.h('div', { class: 'gh-layer', 'aria-hidden': 'true' });
    const hand = MT.h('div', { class: 'gh-hand' }, ['👆']);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'gh-trail');
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svg.append(line);
    layer.append(svg, hand);
    document.body.append(layer);
    let x = innerWidth / 2, y = innerHeight - 80, stopped = false, run = 0;
    const off = (my) => stopped || my !== run;
    const place = (nx, ny) => { x = nx; y = ny; hand.style.transform = 'translate(' + (x - 10) + 'px,' + (y - 4) + 'px)'; };
    place(x, y);
    async function move(nx, ny, ms) {
      if (stopped) return;
      if (calm()) { place(nx, ny); await wait(250); return; }
      // 도착 자리를 먼저 적어 둔 뒤 움직임만 덧씌운다 (끝난 순간 출발 자리로 한 번 튀는 것 막기)
      const from = hand.style.transform;
      place(nx, ny);
      const a = hand.animate([{ transform: from }, { transform: hand.style.transform }], { duration: ms || 700, easing: 'cubic-bezier(.3,.7,.3,1)' });
      await a.finished.catch(() => {});
    }
    function ripple(px, py) {
      const r = MT.h('i', { class: 'gh-ripple', style: 'left:' + px + 'px;top:' + py + 'px' });
      layer.append(r);
      setTimeout(() => r.remove(), 650);
    }
    async function press(fast) { hand.classList.add('down'); ripple(x, y); await wait(fast ? 110 : calm() ? 200 : 260); hand.classList.remove('down'); await wait(fast ? 90 : 120); }
    const mid = (r) => [r.left + r.width / 2, r.top + r.height / 2];
    return {
      // steps: [{ do: 'tap'|'dbl'|'drag'|'swipe', rect: DOMRect, to: DOMRect|{x,y} }]  (위치는 부르는 쪽이 계산)
      play: async function (steps) {
        stopped = false; layer.hidden = false;
        const my = ++run; // 다시 부르면 앞의 재생은 그 자리에서 끝난다 (손 두 개가 번갈아 끌지 않게)
        hand.getAnimations().forEach((a) => a.cancel());
        for (const s of steps) {
          if (off(my)) break;
          const r = typeof s.rect === 'function' ? s.rect() : s.rect;
          if (!r) continue;
          const [cx, cy] = mid(r);
          await move(cx, cy);
          if (off(my)) break;
          if (s.do === 'tap') await press();
          else if (s.do === 'dbl') { await press(true); await press(true); }
          else if (s.do === 'point') await wait(calm() ? 300 : 650);
          else if (s.do === 'drag') {
            const t = typeof s.to === 'function' ? s.to() : s.to;
            const [tx, ty] = t.width != null ? mid(t) : [t.x, t.y];
            hand.classList.add('down'); ripple(cx, cy);
            line.setAttribute('d', 'M' + cx + ' ' + cy + ' L' + tx + ' ' + ty);
            svg.classList.add('on');
            await move(tx, ty, 900);
            hand.classList.remove('down');
            await wait(350); svg.classList.remove('on');
          } else if (s.do === 'swipe') {
            for (let i = 0; i < 2 && !off(my); i++) {
              hand.classList.add('down'); await move(cx, cy + Math.min(120, r.height / 3), 450); hand.classList.remove('down');
              await move(cx, cy, 250);
            }
          }
          await wait(200);
        }
        await wait(500);
        if (!off(my)) layer.hidden = true;
      },
      stop: function () { stopped = true; run++; layer.hidden = true; hand.getAnimations().forEach((a) => a.cancel()); },
      remove: function () { stopped = true; layer.remove(); },
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
