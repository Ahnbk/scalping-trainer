/* 하루 실전 — 상황 카드 화면 · 상황 골라서 하루 · 복기 목록 (v28). 자료와 규칙은 day-event.js. */
(function (root) {
  const MT = root.MT;
  const D = MT.day;
  const h = (...a) => MT.h(...a);

  // 보기 순서 섞기 (같은 하루 = 같은 순서)
  D.cardOrder = function (seed, n) { const r = MT.rng(seed), a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // 카드 한 장. c = { id, at, down }. onAnswer(ok) = 고른 즉시(저장), next() = 다음으로
  D.cardView = function (box, st, L, c, onAnswer, next) {
    const X = D.cardOf(c.id), cal = D.isSpecial(c.id);
    let gd = null, done = false;
    const card = h('div', { class: 'dy-card dy-ev' + (cal ? ' cal' : '') }, [
      h('div', { class: 'dy-card-t' }, [h('b', null, [c.at.slice(0, 5) + ' · ' + (cal ? '📅 오늘 일정' : '⚡ 장중 돌발')]), h('span', { class: 'muted small' }, [X.name])]),
      h('p', { class: 'dy-card-b' }, [X.t])]);
    const grp = h('div', { class: 'dy-q', 'data-q': 'ev' });
    const foot = h('div', { class: 'dy-row' });
    const order = D.cardOrder(st.day.seed * 3 + c.id.length * 17 + st.cards.length, X.opts.length);
    const btns = order.map((i) => h('button', { type: 'button', class: 'dy-opt', 'data-i': i, onclick: () => pick(i) }, [X.opts[i]]));
    MT.put(grp, h('b', null, [X.q]), ...btns);
    D.fill(box, h('div', { class: 'dy-split' }, [h('div', { class: 'dy-col' }, [card]), h('div', { class: 'dy-col' }, [grp, foot])]));
    function pick(i) {
      if (done) return;
      if (gd) {
        if (!(gd.cur && gd.cur.k === 'ev')) { gd.wrong('먼저 위 설명을 따라오십시오.'); return; }
        if (i !== 0) { gd.wrong('아직 아닙니다. 주황 테두리를 보십시오.'); return; }
      }
      done = true;
      const ok = i === 0;
      onAnswer(ok, i);
      if (gd) { gd.stop(); gd = null; }
      if (!L.now) return next(); // 실전 단계: 정답은 복기에서
      btns.forEach((b) => { const k = +b.dataset.i; b.disabled = true; if (k === 0) { b.classList.add('ok'); b.prepend('✓ '); } else if (k === i) { b.classList.add('no'); b.prepend('✗ '); } });
      MT.put(foot, h('div', { class: 'dy-why' }, [h('b', null, [ok ? '✓ 맞습니다. ' : '✗ 틀렸습니다. ']), X.why]),
        c.down ? h('div', { class: 'dy-why' }, ['⚠ 이 뒤로 오늘은 비중을 한 단계 줄이는 것이 맞는 답입니다.']) : null,
        h('button', { class: 'btn big', onclick: next }, ['다음 ▶']));
      foot.scrollIntoView({ block: 'nearest' });
    }
    if (L.n === 1) gd = D.guide(box, [
      { at: () => [card], sit: cal ? '오늘은 보통 날이 아닙니다. 장이 열리기 전에 일정부터 확인합니다.' : '계획에 없던 일이 생겼습니다. 먼저 무슨 일인지 읽습니다.', why: cal ? '일정이 있는 날은 같은 자리라도 들고 가는 시간과 비중이 달라집니다.' : '놀란 채로 단추를 누르면 실수가 나옵니다. 무엇이 멈췄고 무엇이 움직이는지부터 가립니다.' },
      { k: 'ev', wait: true, at: () => [btns[order.indexOf(0)]], sit: X.why, act: '주황 테두리를 누르십시오.' },
    ]);
    return () => { if (gd) gd.stop(); };
  };

  // 복기: 오늘 만난 상황 카드
  D.cardReview = function (st) {
    const list = st.cards || [];
    if (!list.length) return null;
    const miss = D.cardMiss(st);
    return h('section', { class: 'dy-evs' }, [
      h('h3', null, ['오늘 일정 · 돌발 상황 ' + (list.length - miss) + ' / ' + list.length]),
      miss ? h('p', { class: 'muted small' }, ['틀린 카드마다 하루 규칙에서 ' + D.CARD_MISS + '점을 뺐습니다.']) : null,
      ...list.map((c) => { const X = D.cardOf(c.id); if (!X) return null; return h('div', { class: 'dy-ev-r ' + (c.ok ? 'ok' : 'no') }, [
        h('b', null, [(c.ok ? '✓ ' : '✗ ') + c.at.slice(0, 5) + ' ' + X.name]),
        h('p', null, [c.ok ? '내 답: ' + X.opts[0] : '내 답: ' + X.opts[c.ans] + ' → 정답: ' + X.opts[0]]),
        h('p', { class: 'dy-why' }, [X.why, X.learn ? h('a', { href: X.learn[0] }, [' 📖 ' + X.learn[1] + ' →']) : null])]); }).filter(Boolean),
    ]);
  };

  // 상황 골라서 하루: 장세 + 오늘 일정. start({ ri, special })
  const pickSt = { ri: null, special: undefined }; // 메뉴를 다시 그려도 고른 것 유지
  const SHORT = ['테마 확산', '대형주 쏠림', '순환매', '롤러코스터', '급락 · 패닉', '거래 고갈'];
  D.pickBox = function (seen, start) {
    const body = h('div', null, []);
    const chip = (on, text, sub, off, fn) => h('button', { type: 'button', class: 'btn ghost dy-chip' + (on ? ' on' : ''), 'aria-pressed': String(on), disabled: off, onclick: fn }, [text, sub ? h('small', null, [' ' + sub]) : null]);
    const mark = (id) => { const c = seen[D.codexKey(id)]; return c ? (c.best >= 80 ? '★' : '○') : '새로'; };
    const fits = (x, ri) => ri == null || x.ris.includes(ri);
    function draw() {
      const cur = D.SPECIAL.find((x) => x.id === pickSt.special);
      D.fill(body,
        h('b', { class: 'dy-pk-t' }, ['장세']),
        h('div', { class: 'dy-chips' }, [chip(pickSt.ri == null, '무작위', '', false, () => { pickSt.ri = null; draw(); })].concat(SHORT.map((n, i) =>
          chip(pickSt.ri === i, n, '', false, () => { pickSt.ri = i; if (cur && !fits(cur, i)) pickSt.special = undefined; draw(); })))),
        h('b', { class: 'dy-pk-t' }, ['오늘 일정']),
        h('div', { class: 'dy-chips' }, [chip(pickSt.special === undefined, '무작위', '', false, () => { pickSt.special = undefined; draw(); }), chip(pickSt.special === 'none', '보통 날', '', false, () => { pickSt.special = 'none'; draw(); })]
          .concat(D.SPECIAL.map((x) => chip(pickSt.special === x.id, x.name, mark(x.id), !fits(x, pickSt.ri), () => { pickSt.special = x.id; draw(); })))),
        pickSt.ri != null ? h('p', { class: 'muted small' }, ['장세를 고르면 장세 문제의 답을 알고 시작하므로, 이 하루의 점수는 지난 하루 목록과 통과 기록에 넣지 않습니다. 도감과 기법 기록은 남습니다.'])
          : h('p', { class: 'muted small' }, ['흐린 일정은 고른 장세에 나오지 않는 것입니다. ★ 맞힌 적 있음 · ○ 틀린 적만 있음.']),
        h('div', { class: 'dy-row' }, [h('button', { class: 'btn big', onclick: () => start({ ri: pickSt.ri, special: pickSt.special }) }, ['▶ 고른 상황으로 하루'])]));
    }
    draw();
    return h('details', { class: 'dy-drill dy-pickbox', open: pickSt.ri != null || pickSt.special !== undefined }, [h('summary', null, ['🎛 상황 골라서 하루 (장세 6 · 일정 ' + D.SPECIAL.length + ')']), body]);
  };
})(typeof window !== 'undefined' ? window : globalThis);
