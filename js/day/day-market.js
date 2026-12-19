/* 하루 실전 시황 화면 두 개 (장세표 MT.marketGuide).
   D.closeView: 전날 15:30 마감 시황판 → 오늘 장세 (종목 선정 전에)
   D.marketView: 다음 날 08:30 시황판 → 오늘 장세(이어지나 바뀌나) · 비중·주력 · 하지 말 것
   1단계는 가이드: 판의 줄을 하나씩 짚어 읽는 법을 보여 준 뒤 맞는 답을 누르게 한다. */
(function (root) {
  const MT = root.MT;
  const D = MT.day;
  const h = (...a) => MT.h(...a);
  const G = () => MT.marketGuide;

  function shuffled(seed, n) { const r = MT.rng(seed), a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function howBox(k, L) {
    if (L.n >= 3) return null;
    const H = D.HOW[k];
    return h('details', { class: 'dy-how', open: L.n === 1 && !(root.matchMedia && root.matchMedia('(max-width: 700px)').matches) }, [h('summary', null, ['📘 ' + H[0]]), h('ol', null, H[1].map((x) => h('li', null, [x])))]);
  }
  D.howBox = howBox;
  // 보기 묶음: q = { k, q, opt(i), sub(i) }, right = 정답 번호. 가이드 중이면 정답만 받는다
  function question(st, q, order, right, ans, onChange, gd) {
    const grp = h('div', { class: 'dy-q', role: 'radiogroup', 'aria-label': q.q, 'data-q': q.k });
    const draw = () => D.fill(grp, h('b', null, [q.q]), ...order.map((i) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(ans[q.k] === i), class: 'dy-opt' + (ans[q.k] === i ? ' on' : ''), 'data-i': i,
      onclick: () => {
        const g = gd();
        if (g && !(g.cur && g.cur.wait && g.cur.k === q.k)) { g.wrong('먼저 위 설명을 따라오십시오.'); return; }
        if (g && i !== right) { g.wrong('아직 아닙니다. 주황 테두리를 보십시오.'); return; }
        ans[q.k] = i; draw(); onChange(); if (g) g.next();
      } }, [q.opt(i), q.sub ? h('small', null, [q.sub(i)]) : null])));
    draw();
    return grp;
  }
  const rowAt = (box, sp) => () => [box.querySelector('tr[data-spot="' + sp + '"]')];
  const optAt = (box, k, i) => () => [box.querySelector('[data-q="' + k + '"] [data-i="' + i + '"]')];

  // ---------- 전날 15:30 장세 ----------
  D.closeView = function (box, st, L, done) {
    const bi = st.day.bi, M = G(), ans = {};
    let gd = null;
    box.replaceChildren();
    const head = h('div', { class: 'dy-stage-h' }, [h('b', null, ['① 전날 15:30 · 오늘 장세 판단']),
      L.n === 2 && MT.openMarketGuide ? h('button', { class: 'btn small ghost', onclick: () => { st.hints++; MT.openMarketGuide(); } }, ['💡 장세표 보기 (힌트)']) : null]); // ③과 같은 2단계 힌트
    const board = MT.sceneBoard(st.day.closeBoard, '오늘 장 마감 시황판');
    const btn = h('button', { class: 'btn big', disabled: true, onclick: finish }, ['장세 결정 → 종목 선정']);
    const q = { k: 'regime', q: '오늘은 어떤 장이었나?', opt: (i) => M[i][0], sub: L.n === 1 ? (i) => M[i][1] : null };
    const order = shuffled(st.day.seed + 3, M.length);
    // 훈련 화면처럼 넓은 화면은 판(왼쪽) · 질문(오른쪽) 나란히
    MT.put(box, head, h('div', { class: 'dy-split' }, [
      h('div', { class: 'dy-col' }, [howBox('close', L), h('p', { class: 'dy-lead' }, ['장세가 정해져야 어떤 종목을 고를지 정해집니다. 마감 시황판부터 봅니다.']), board]),
      h('div', { class: 'dy-col' }, [question(st, q, order, bi, ans, () => { btn.disabled = ans.regime == null; }, () => gd), h('div', { class: 'dy-row' }, [btn])])]));
    if (L.n === 1) {
      const steps = [{ at: () => [board], sit: '장이 끝났습니다. 내일 볼 종목을 고르기 전에, 먼저 오늘이 어떤 장이었는지 정합니다.', why: '같은 +20% 종목이라도 테마 확산장이면 짝꿍 후보, 대형주 쏠림장이면 버릴 종목입니다.' }]
        .concat((D.READ.close[bi] || []).map((x) => ({ at: rowAt(box, x[0]), sit: x[1], why: x[2] })))
        .concat([{ at: optAt(box, 'regime', bi), sit: '그래서 오늘은 "' + M[bi][0] + '"입니다.', why: '알아보는 신호: ' + M[bi][1], act: '주황 테두리의 장세를 누르십시오.', wait: true, k: 'regime' }]);
      gd = D.guide(box, steps, () => { btn.disabled = false; btn.click(); });
    }
    let doneOnce = false;
    function finish() {
      if (doneOnce) return; doneOnce = true;
      if (gd) gd.stop();
      st.closeMk = { total: D.scoreClose(bi, ans.regime), ans: ans.regime };
      if (!L.now || L.n === 1) return done();
      D.fill(box, head, h('div', { class: 'dy-score' }, [h('b', null, ['전날 장세 ' + st.closeMk.total + ' / 8'])]),
        h('p', null, [(ans.regime === bi ? '✓ ' : '✗ ') + '오늘 장세: ', h('b', null, [M[bi][0]]), ans.regime !== bi ? ' (내 답: ' + M[ans.regime][0] + ')' : '']),
        h('p', { class: 'dy-why' }, ['알아보는 신호: ' + M[bi][1]]),
        ans.regime !== bi ? h('p', { class: 'dy-why' }, [h('a', { class: 'dy-link', href: '#learn/L12' }, ['📖 L12 장세 · 코스피/코스닥 거래대금 분리 판별 복습 →'])]) : null,
        h('div', { class: 'dy-row' }, [h('button', { class: 'btn big', onclick: done }, ['종목 선정으로 →'])]));
    }
    return () => { if (gd) gd.stop(); };
  };

  // ---------- 다음 날 08:30 장 전 ----------
  D.marketView = function (box, st, L, done) {
    const M = G(), ri = st.day.ri, ans = {};
    let gd = null;
    const Q = [
      { k: 'regime', q: '오늘 장세는? (어제가 이어지나, 밤사이 바뀌었나)', opt: (i) => M[i][0], sub: L.n === 1 ? (i) => M[i][1] : null },
      { k: 'size', q: '오늘 비중·주력은?', opt: (i) => M[i][3] + ' — ' + M[i][4] },
      { k: 'ban', q: '오늘 하지 말 것 하나는?', opt: (i) => M[i][6] },
    ];
    box.replaceChildren();
    const head = h('div', { class: 'dy-stage-h' }, [h('b', null, ['③ 다음 날 08:30 · 장 전 확인']),
      L.n === 2 && MT.openMarketGuide ? h('button', { class: 'btn small ghost', onclick: () => { st.hints++; MT.openMarketGuide(); } }, ['💡 장세표 보기 (힌트)']) : null]);
    const board = MT.sceneBoard(st.day.board, '08:30 시황판');
    const btn = h('button', { class: 'btn big', disabled: true, onclick: finish }, ['결정 → 09:00 장 시작']);
    const right = h('div', { class: 'dy-col' });
    MT.put(box, head, h('div', { class: 'dy-split' }, [h('div', { class: 'dy-col' }, [howBox('morning', L), h('p', { class: 'dy-lead' }, ['어제 장세: ' + M[st.day.bi][0] + '. 밤사이 무엇이 바뀌었는지 봅니다.']), board]), right]));
    Q.forEach((q, n) => MT.put(right, question(st, q, shuffled(st.day.seed + 7 + n, M.length), ri, ans, () => { btn.disabled = Q.some((x) => ans[x.k] == null); }, () => gd)));
    MT.put(right, h('div', { class: 'dy-row' }, [btn]));
    if (L.n === 1) {
      const changed = ri !== st.day.bi;
      const steps = [{ at: () => [board], sit: '다음 날 아침입니다. 어제 정한 장세(' + M[st.day.bi][0] + ')가 오늘도 이어지는지 밤사이 자료로 확인합니다.', why: '밤사이 미국·환율·뉴스가 크게 바뀌면 어제 만든 계획을 버려야 합니다.' }]
        .concat((D.READ.morning[ri] || []).map((x) => ({ at: rowAt(box, x[0]), sit: x[1], why: x[2] })))
        .concat([
          { at: optAt(box, 'regime', ri), sit: changed ? '밤사이 장세가 바뀌었습니다: "' + M[ri][0] + '".' : '어제 장세가 이어집니다: "' + M[ri][0] + '".', why: '알아보는 신호: ' + M[ri][1], act: '주황 테두리를 누르십시오.', wait: true, k: 'regime' },
          { at: optAt(box, 'size', ri), sit: '이 장세의 비중: ' + M[ri][3] + '.', why: M[ri][4], act: '주황 테두리를 누르십시오. 장중 신호 카드에서 고르는 비중도 이 기준으로 채점합니다.', wait: true, k: 'size' },
          { at: optAt(box, 'ban', ri), sit: '오늘 하지 말 것: ' + M[ri][6], why: '장세마다 잘 안 되는 매매가 정해져 있습니다. 하나만 정해 두고 장중에 지킵니다.', act: '주황 테두리를 누르십시오.', wait: true, k: 'ban' },
        ]);
      gd = D.guide(box, steps, () => { btn.disabled = false; btn.click(); });
    }
    let doneOnce = false;
    function finish() {
      if (doneOnce) return; doneOnce = true;
      if (gd) gd.stop();
      const sc = D.scoreMarket(ri, ans);
      st.market = Object.assign(sc, { ans: Object.assign({}, ans) });
      if (!L.now || L.n === 1) return done();
      const mark = (ok) => ok ? '✓ ' : '✗ ';
      D.fill(box, head,
        h('div', { class: 'dy-score' }, [h('b', null, ['장 전 ' + sc.total + ' / 12']), ' — 장세 ' + sc.regime + '/6 · 비중 ' + sc.size + '/3 · 금지 ' + sc.ban + '/3']),
        h('p', null, [mark(sc.regime) + '오늘 장세: ', h('b', null, [M[ri][0]]), ans.regime !== ri ? ' (내 답: ' + M[ans.regime][0] + ')' : '']),
        h('p', { class: 'dy-why' }, ['알아보는 신호: ' + M[ri][1]]),
        h('p', null, [mark(sc.size) + '비중·주력: ' + M[ri][3] + ' — ' + M[ri][4]]),
        h('p', null, [mark(sc.ban) + '하지 말 것: ' + M[ri][6]]),
        sc.total < 12 ? h('p', { class: 'dy-why' }, [h('a', { class: 'dy-link', href: '#learn/L12' }, ['📖 L12 장세 · 거래대금 분리 판별 복습']), ' · ', h('a', { class: 'dy-link', href: '#c/train/scene/c-sort' }, ['🧪 실전 판단·계좌 솔루션 훈련'])]) : null,
        h('div', { class: 'dy-row' }, [h('button', { class: 'btn big', onclick: done }, ['09:00 장 시작 →'])]));
    }
    return () => { if (gd) gd.stop(); };
  };
})(typeof window !== 'undefined' ? window : globalThis);
