/* 레슨 가이드 방식 (docs/lesson_guide_plan.md): 카드 글을 줄(목록 한 줄 · 문단)로 나눠 ①②③ 번호를 붙이고 한 줄씩 밝힌다.
   카드를 다 짚으면 그 카드와 낱말이 가장 많이 겹치는 레슨 문제 1개를 바로 낸다. 틀리면 답이 든 줄을 다시 밝혀 다시 고르게 한다.
   기록(레슨 완료 · 이어 보기 · 복습)은 건드리지 않는다. 고르기 'lessonMode' = guide | all (기본 guide). */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);
  const NUM = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';
  const num = (i) => NUM[i] || '(' + (i + 1) + ')';
  const later = (f) => setTimeout(f, 0);
  MT.LG_GUARD = 400; // ms: 화면이 바뀐 직후 잘못 눌림을 막는 시간
  const MIN = 4; // 문제-카드 짝으로 인정하는 최소 겹침 점수

  MT.lessonMode = () => (MT.store.get('lessonMode', 'guide') === 'all' ? 'all' : 'guide');

  // 카드마다 낼 문제: [q 또는 null] (레슨 안에서 겹치지 않게, 겹침이 큰 짝부터)
  const plans = new WeakMap();
  MT.lessonGuidePlan = function (L, C) {
    let p = plans.get(L);
    const all = C.fullBank || C.bank || []; // 훈련에만 남긴 규칙 문제도 레슨 바로 확인에는 씀
    if (p && p.bank === all) return p.list;
    const chk = L.check ? L.check.q : null;
    const pool = all.filter((q) => q.tag === L.id && Array.isArray(q.opts) && q.a != null && q.q !== chk);
    const pairs = [];
    pool.forEach((q) => {
      const text = q.q + ' ' + q.opts[q.a] + ' ' + (q.why || '');
      L.cards.forEach((c, i) => { const s = MT.wordScore(text, c); if (s >= MIN) pairs.push([s, i, q]); });
    });
    pairs.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    const list = L.cards.map(() => null), used = new Set();
    pairs.forEach((x) => { if (!list[x[1]] && !used.has(x[2])) { list[x[1]] = x[2]; used.add(x[2]); } });
    plans.set(L, { bank: all, list: list });
    return list;
  };

  // 카드 본문을 줄로 나눈다: 목록은 한 줄씩, 표·문단·작은 글은 통째로, 그 밖의 글은 <br><br> 마다 끊어 묶음
  MT.lessonSteps = function (body) {
    body.innerHTML = body.innerHTML.replace(/(?:<br\s*\/?>\s*){2,}/gi, '<i data-lg-cut></i>');
    const steps = [];
    let grp = null;
    const flush = () => { if (grp) { while (grp.firstChild && grp.firstChild.nodeName === 'BR') grp.firstChild.remove(); while (grp.lastChild && grp.lastChild.nodeName === 'BR') grp.lastChild.remove(); if (grp.textContent.trim()) steps.push(grp); else grp.remove(); } grp = null; };
    [...body.childNodes].forEach((n) => {
      const tag = n.nodeType === 1 ? n.tagName : '';
      if (tag === 'I' && n.hasAttribute('data-lg-cut')) { flush(); n.remove(); return; }
      if (tag === 'UL' || tag === 'OL') { flush(); [...n.children].forEach((li) => steps.push(li)); return; }
      if (tag === 'TABLE') { flush(); const w = document.createElement('div'); w.className = 'lg-blk lg-tbl'; n.before(w); w.append(n); steps.push(w); return; } // 표 안에 번호를 넣지 않게 감쌈
      if (/^(DIV|P|SMALL|BLOCKQUOTE|H3|H4|DETAILS|FIGURE|PRE)$/.test(tag)) { flush(); steps.push(n); return; }
      if (!grp) { if (n.nodeType === 3 && !n.textContent.trim()) return; grp = document.createElement('span'); grp.className = 'lg-blk'; n.before(grp); }
      grp.append(n);
    });
    flush();
    steps.forEach((e, i) => { e.classList.add('lg-step'); e.prepend(h('span', { class: 'lg-n', 'aria-hidden': 'true' }, [num(i)])); });
    return steps;
  };

  // 가이드 카드 하나: box에 그리고, 카드 끝(문제까지)이면 onDone()
  MT.lessonGuideCard = function (box, c, q, onDone, key, favBtn) {
    const body = h('div', { class: 'lc-body lg-on', html: c.b });
    if (MT.termize) MT.termize(body); // 용어 설명 단추 (줄 나누기 전에: data-term만 쓰므로 innerHTML을 다시 써도 됨)
    const cases = c.cases && MT.caseChartBox ? MT.caseChartBox(c) : null; // [과거 사례] 실제 차트: 읽는 줄의 종목으로 바뀜
    const fig = c.fig && MT.lessonFigBox ? MT.lessonFigBox(c) : null; // 창 설명 카드: 실제 화면 그림, 읽는 줄의 번호표가 밝아짐 (js/lessonfig/)
    const card = h('section', { class: 'lcard' + (c.opinion ? ' opinion' : '') }, [h('h2', { class: 'lc-h' }, [h('span', { class: 'lc-h-t' }, [c.t, c.tip ? MT.tipBtn(c.tip) : null]), favBtn || null]), fig, body, MT.lessonMore ? MT.lessonMore(c) : null, MT.lessonSrc ? MT.lessonSrc(c) : null, cases]);
    MT.put(box, card);
    const steps = MT.lessonSteps(body);
    let cur = 0;
    // 그림이 크거나 키가 낮은 화면은 첫 줄이 아래 [다음 줄] 막대 밑에 숨는다 → 가려진 만큼만 올린다
    requestAnimationFrame(() => {
      if (fig) fig.pin();
      if (!box.isConnected || cur !== 0 || !steps[0] || !bar.isConnected) return;
      const over = steps[0].getBoundingClientRect().bottom - (bar.getBoundingClientRect().top - 8);
      if (over > 0 && window.scrollY < 4) window.scrollBy({ top: over, behavior: 'smooth' });
    });
    // 그림이 위에 붙어 있으면 그 줄을 그림 바로 아래로 (번호표와 글을 같이 보게). 옮겼으면 true
    const underFig = (el) => {
      if (!fig || !fig.topPinned() || !el) return false;
      window.scrollBy({ top: el.getBoundingClientRect().top - ((parseFloat(fig.style.top) || 0) + fig.offsetHeight + 10), behavior: 'smooth' });
      return true;
    };
    const lab = h('span', { class: 'lg-cnt', 'aria-live': 'polite' });
    const prev = h('button', { type: 'button', class: 'btn ghost', onclick: () => go(cur - 1) }, ['← 앞 줄']);
    const next = h('button', { type: 'button', class: 'btn lg-next' }); // 누름 처리는 아래 next.onclick 하나만 (둘이면 한 번에 두 줄씩 넘어감)
    const bar = h('div', { class: 'lg-bar' }, [prev, lab, next]);
    const qbox = h('div', { class: 'lg-q' });
    MT.put(box, bar, qbox);
    steps.forEach((e, i) => e.addEventListener('click', (ev) => { if (ev.target.closest('a,button')) return; if (i > cur) go(cur + 1); })); // 흐린 줄을 눌러도 한 줄씩만 (건너뛰지 않게)

    function paint(scroll) {
      steps.forEach((e, i) => { e.classList.toggle('past', i < cur); e.classList.toggle('cur', i === cur); e.classList.toggle('todo', i > cur); e.classList.remove('again'); });
      lab.textContent = steps.length ? num(cur) + ' ' + (cur + 1) + ' / ' + steps.length + '줄' : '';
      prev.disabled = cur === 0;
      if (cases && cases.setStep) cases.setStep(cur);
      if (fig) fig.setStep(cur);
      next.textContent = cur < steps.length - 1 ? '다음 줄 ▶' : q ? '바로 확인 ▶' : '다음 카드 ▶';
      if (scroll && underFig(steps[cur])) return;
      if (scroll && steps[cur] && steps[cur].scrollIntoView) steps[cur].scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    function go(i) {
      if (i < 0) return;
      if (i >= steps.length) return finish();
      cur = i; paint(true);
    }
    function finish() {
      if (fig) fig.setStep(-1);
      steps.forEach((e) => { e.classList.remove('todo', 'cur'); e.classList.add('past'); });
      bar.remove();
      if (!q) return later(onDone); // 카드 그리기가 끝난 뒤 넘어가게 (번호 어긋남 방지)
      ask();
    }
    function ask() {
      if (!q.noShuffle) q = MT.shuffleQ(q, Math.random); // 자리로 외우지 않게 볼 때마다 섞음
      const opts = h('div', { class: 'opts' });
      const fb = h('div', { 'aria-live': 'polite' });
      q.opts.forEach((o, k) => MT.put(opts, h('button', { class: 'opt', type: 'button', 'data-k': k, onclick: () => answer(k) }, [o])));
      qbox.replaceChildren(h('b', { class: 'lg-ql' }, ['바로 확인']), h('p', { class: 'q-text' }, [q.q]), opts, fb);
      const shown = Date.now(); // [다음 줄]을 빠르게 두 번 눌러 보기가 잘못 눌리지 않게 잠깐 막음
      if (qbox.scrollIntoView) qbox.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      let first = true; // 첫 고름만 복습 기록에 (퀴즈와 같은 규칙: 맞히면 한 칸 위, 틀리면 1칸)
      function answer(k) {
        if (Date.now() - shown < MT.LG_GUARD) return;
        if (first && key != null && MT.srs) { first = false; const st = MT.srs.load(key); MT.srs.answer(st, q.id, k === q.a); MT.srs.save(st, key); }
        const b = opts.querySelector('[data-k="' + k + '"]');
        if (k !== q.a) { // 가이드: 답이 든 줄을 다시 밝히고 다시 고르게
          b.classList.add('wrong'); b.disabled = true;
          const text = q.opts[q.a] + ' ' + (q.why || '') + ' ' + q.q;
          let bi = -1, bs = 0;
          steps.forEach((e, i) => { const s = MT.wordScore(text, { t: '', b: e.textContent }); if (s > bs) { bs = s; bi = i; } });
          steps.forEach((e) => e.classList.remove('again'));
          if (bi >= 0 && bs >= 2) { steps[bi].classList.add('again'); if (fig) fig.setStep(bi); if (!underFig(steps[bi]) && steps[bi].scrollIntoView) steps[bi].scrollIntoView({ block: 'center', behavior: 'smooth' }); }
          fb.replaceChildren(h('p', { class: 'fb no' }, ['✗ 다시 보십시오. ' + (bi >= 0 && bs >= 2 ? '위의 ' + num(bi) + '번 줄에 답이 있습니다.' : '카드를 다시 읽고 고르세요.')]));
          return;
        }
        opts.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        b.classList.add('right');
        steps.forEach((e) => e.classList.remove('again'));
        const nb = h('button', { type: 'button', class: 'btn', onclick: onDone }, ['다음 ▶']);
        fb.replaceChildren(h('div', { class: 'fb ok' }, [h('b', null, ['✓ 맞았습니다. ']), q.why || '']), h('div', { class: 'lnav' }, [h('span'), nb]));
        nb.focus({ preventScroll: true });
      }
    }
    paint(false);
    if (!steps.length) finish();
    const t0 = Date.now(); // 새 카드가 뜬 직후의 누름은 앞 카드에서 이어진 두 번 누름일 수 있음
    next.onclick = () => { if (Date.now() - t0 >= MT.LG_GUARD) go(cur + 1); };
  };

  // 레슨 위 고르기: 가이드로 읽기 | 한 번에 읽기
  MT.lessonModeBar = function (onChange) {
    const m = MT.lessonMode();
    const b = (v, t) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(m === v), class: m === v ? 'on' : '', onclick: () => { MT.store.set('lessonMode', v); onChange(); } }, [t]);
    return h('div', { class: 'lg-mode', role: 'radiogroup', 'aria-label': '읽는 방식' }, [b('guide', '👉 가이드로 읽기'), b('all', '📄 한 번에 읽기')]);
  };
})(typeof window !== 'undefined' ? window : globalThis);
