/* 배우기 카드 그림 장면 (HTS 과정 · HTS 세팅 과정): 실제 HTS 호가주문창(js/hts/hts-window.js)과 가상 모니터(js/setup/setup-monitor.js)를
   고정 상태로 한 번 그린다. fig-scenes.js와 같은 모양 { w, build(stage, fig), late(stage, fig) }.
   카드 fig에 장면 옵션: hts = 'base' | 'marks'(● ◆ ▶) | 'orders'(걸린 주문 여러 건) · mon = 'one' | 'two', fill, hot */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);
  const noop = () => {};
  const S = MT.lessonFigScenes;
  if (!S) return;

  // 걸어 둔 주문 (호가창 그림에 ◆가 보이게): n = 현재가에서 몇 호가
  const ord = (w, side, n, qty) => { const keep = w.q; w.q = { v: qty || 20, u: '주' }; w.order(side, MT.upTicks(w.pad.price, n)); w.q = keep; };
  const STATES = {
    base: noop,
    marks: (w) => { ord(w, 'buy', -3); w.toggleAlert(MT.upTicks(w.pad.price, 3)); },
    orders: (w) => { ord(w, 'buy', -2); ord(w, 'buy', -3, 30); ord(w, 'sell', 3); },
  };
  // 다시 그리면 사라지는 표시용 이름표 (번호표 선택자가 찾게)
  function tag(stage) {
    stage.querySelectorAll('.hx-body .px').forEach((e) => {
      const m = e.querySelector('.mk1'), t = m ? m.textContent : '';
      e.classList.toggle('lf-avg', t === '●'); e.classList.toggle('lf-alert', t === '▶');
    });
    stage.querySelectorAll('.hx-lad button').forEach((b) => { if (/^기타(매도|매수)$/.test(b.textContent)) b.classList.add('lf-etc'); });
  }

  // HTS 호가주문창 (차트 붙은 창): 위아래 5호가씩, 줄 높이 고정
  S.hts = { w: 470, build(stage, f) {
    const H = MT.hts;
    const holder = h('div', { class: 'lf-hts' }); stage.append(holder); // .ht-win을 쓰면 좁은 화면 규칙(아래 여백 46vh)이 붙음
    const win = H.window(holder, { on: noop, drag: noop, rh: 24, n: 5 });
    win.close(); // 그림: 창 크기에 따라 다시 그리지 않음 (resize 듣기 해제)
    const w = H.newWin(7, 100); // 100주 보유 → ● 매입단가
    win.load(w);
    w.presets = H.PRESETS.map((p) => Object.assign({}, p)); // 사용자가 바꾼 단추 대신 기본 단추 (100% · 100주 · 500주 · 100만)
    (STATES[f && f.hts] || noop)(w);
    win.render();
    stage._win = win; tag(stage);
  }, late(stage) { if (stage._win) { stage._win.render(); tag(stage); } } }; // 미니 차트는 폭이 생긴 뒤

  // 가상 모니터 배치도: fill = { 칸: 글 } · hot = [창] (★)
  S.monitor = { w: 560, build(stage, f) {
    stage.append(MT.setup.monitor((f && f.mon) || 'one', { fill: f && f.fill, hot: f && f.hot }));
  } };
})(typeof window !== 'undefined' ? window : globalThis);
