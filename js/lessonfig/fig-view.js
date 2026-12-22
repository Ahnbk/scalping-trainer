/* 배우기 카드 "화면 그림" 상자: MT.lessonFigBox(card) → <figure> (없으면 null).
   card.fig = { kind: 장면 이름(fig-scenes.js), cap: 설명 한 줄, marks: [[줄 번호(1부터, 가이드 ①②③과 같음), CSS 선택자], ...] }
   - 그림은 기준 폭으로 그린 뒤 화면 폭에 맞춰 통째로 줄인다(transform) → 344px에서도 실제 화면과 같은 모양.
   - 번호표는 줄이지 않은 겉 칸(layer)에 얹는다. setStep(i): 가이드 모드에서 지금 줄(i, 0부터)의 번호표만 밝힘, -1이면 모두.
   - 그림 안은 누를 수 없다(inert): 주문·설명 창이 열리지 않는다. */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);
  const NUM = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫';
  const PADF = 12; // 그림 둘레 여백 (번호표가 가장자리에서 잘리지 않게) — css .lf-view padding과 같게

  function union(els, base) {
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    els.forEach((e) => { const x = e.getBoundingClientRect(); if (!x.width || !x.height) return; l = Math.min(l, x.left); t = Math.min(t, x.top); r = Math.max(r, x.right); b = Math.max(b, x.bottom); });
    return l === Infinity ? null : { left: l - base.left, top: t - base.top, width: r - l, height: b - t };
  }

  MT.lessonFigBox = function (c) {
    const f = c && c.fig, sc = f && MT.lessonFigScenes && MT.lessonFigScenes[f.kind];
    if (!sc || !MT.simPanels) return null;
    const W = f.w || sc.w; // 기준 폭 (카드마다 바꿀 수 있음)
    const stage = h('div', { class: 'lf-stage', style: 'width:' + W + 'px' });
    try { sc.build(stage, f); } catch (e) { return null; } // 그림이 안 되면 글만 (카드는 그대로)
    stage.inert = true; stage.setAttribute('aria-hidden', 'true');
    const noTab = () => stage.querySelectorAll('button, a, summary, select, input, [tabindex]').forEach((e) => { e.tabIndex = -1; }); // inert를 모르는 브라우저에서도 Tab으로 못 들어감
    noTab();
    const layer = h('div', { class: 'lf-layer', 'aria-hidden': 'true' });
    const view = h('div', { class: 'lf-view' + (f.out ? ' lf-out' : '') }, [stage, layer]);
    const PADL = f.out ? 36 : PADF; // out: 번호표를 칸 왼쪽 바깥에 놓을 자리 (css .lf-view.lf-out)
    const box = h('figure', { class: 'lf' }, [view, h('figcaption', null, ['🖼 ' + (sc.draw ? f.cap : '연습 화면 그대로' + (f.cap ? ' — ' + f.cap : '')) + ' · 그림 번호는 아래 글 번호와 같습니다'])]);
    let cur = -1, late = false, ro = null, lastW = 0, maxH = 0;

    function paint() {
      const hit = f.marks.some((m) => m[0] === cur + 1);
      layer.querySelectorAll('.lf-mk').forEach((mk) => {
        const on = +mk.dataset.step === cur + 1;
        mk.classList.toggle('on', on); mk.classList.toggle('dim', hit && !on);
      });
    }
    function place() {
      layer.innerHTML = '';
      const base = view.getBoundingClientRect(), dots = []; // dots: 이미 놓은 번호 자리 (겹치면 옆으로 비킴)
      f.marks.forEach((m) => {
        const els = [...stage.querySelectorAll(m[1])];
        if (m[2] === 'each') { // 흩어진 줄: 줄마다 테두리, 번호는 첫 줄에만
          els.forEach((e, k) => { const r = union([e], base); if (r) layer.append(h('div', { class: 'lf-mk' + (k ? ' lf-nonum' : ''), 'data-step': m[0], style: 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px' }, k ? [] : [h('span', { class: 'lf-n', style: 'left:auto;right:-11px' }, [NUM[m[0] - 1] || m[0]])])); });
          return;
        }
        const rc = union(els, base); if (!rc) return;
        let dx = 0; while (dots.some((d) => Math.abs(d.x - (rc.left + dx)) < 22 && Math.abs(d.y - rc.top) < 22) && dx < rc.width - 22) dx += 24;
        dots.push({ x: rc.left + dx, y: rc.top });
        const mk = h('div', { class: 'lf-mk', 'data-step': m[0], style: 'left:' + rc.left + 'px;top:' + rc.top + 'px;width:' + rc.width + 'px;height:' + rc.height + 'px' }, [h('span', { class: 'lf-n', style: dx ? 'margin-left:' + dx + 'px' : null }, [NUM[m[0] - 1] || m[0]])]);
        layer.append(mk);
      });
      paint();
    }
    const topBar = () => { const pb = document.querySelector('.practice-bar'); return pb && /sticky|fixed/.test(getComputedStyle(pb).position) ? pb.offsetHeight : 0; }; // 낮은 가로 화면에서는 막대가 붙지 않음
    let pinWant = false; // 가이드 모드가 위에 붙이기를 원함
    // 넓은 카드(820px~): 그림 왼쪽 · 글 오른쪽, 그림은 붙여 둠. 좁은 카드 + 가이드 모드: 그림을 위에 붙이고 화면 높이 4할 안으로
    function layout() {
      const card = box.closest('.lcard'), wide = !!card && card.clientWidth >= 820;
      if (card) card.classList.toggle('lf-split', wide);
      const top = topBar(), H = window.innerHeight;
      const room = wide ? H - top - 40 - 2 * PADF - 24 : pinWant ? Math.min(H * 0.42, H - top - 300) - 2 * PADF - 24 : 0;
      const pin = wide || (pinWant && room >= 140);
      box.classList.toggle('lf-pin', pin); box.style.top = pin ? top + (wide ? 8 : 0) + 'px' : '';
      maxH = pin ? room : 0;
      return { wide, pin };
    }
    function fit() {
      if (!box.isConnected) { if (ro) ro.disconnect(); return; }
      layout();
      const cw = view.clientWidth - PADF - PADL; if (cw <= 0) return;
      if (!late && sc.late) { late = true; try { sc.late(stage, f); } catch (e) { /* 그림 일부가 안 그려져도 카드는 그대로 */ } noTab(); }
      const sh = stage.offsetHeight; // 줄이기 전 높이 (transform은 배치 크기를 바꾸지 않음)
      const s = Math.min(1, cw / W, maxH && sh ? maxH / sh : 1); // maxH: 가이드 모드에서 화면 높이에 맞춤
      stage.style.transform = s < 1 ? 'scale(' + s + ')' : '';
      stage.style.margin = '0 0 0 ' + Math.max(0, Math.round((cw - W * s) / 2)) + 'px'; // 가운데
      view.style.height = Math.ceil(stage.offsetHeight * s) + 2 * PADF + 'px';
      lastW = cw; place();
    }
    if (root.ResizeObserver) { ro = new ResizeObserver(() => { if (view.clientWidth - PADF - PADL !== lastW) fit(); }); ro.observe(view); }
    requestAnimationFrame(() => requestAnimationFrame(fit)); // 붙은 뒤 (글꼴·폭이 정해진 뒤)
    box.setStep = (i) => { cur = i; paint(); };
    // 가이드 모드: 그림을 위에 붙여 두고(읽는 줄과 같이 보이게) 화면 높이의 4할 안으로 줄인다. 너무 낮은 화면(가로 휴대폰)은 붙이지 않음
    // 돌려줌: 읽는 줄을 그림 바로 아래로 옮겨야 하는지 (좁은 화면에서 위에 붙였을 때만)
    box.pin = () => { pinWant = true; lastW = 0; fit(); };
    box.topPinned = () => box.classList.contains('lf-pin') && !box.closest('.lf-split'); // 화면 크기·방향이 바뀌어도 지금 상태로
    box.refit = fit;
    return box;
  };

  // 한 번에 읽기: 글에도 ①②③ 줄 번호를 붙이고, 줄을 누르면 그 번호표를 밝힌다
  MT.lessonFigLink = function (body, fig) {
    if (!fig || !MT.lessonSteps) return;
    body.classList.add('lf-num');
    const steps = MT.lessonSteps(body);
    steps.forEach((e, i) => e.addEventListener('click', (ev) => {
      if (ev.target.closest('a,button')) return;
      const on = e.classList.toggle('lf-sel');
      steps.forEach((x) => { if (x !== e) x.classList.remove('lf-sel'); });
      fig.setStep(on ? i : -1);
    }));
  };
})(typeof window !== 'undefined' ? window : globalThis);
