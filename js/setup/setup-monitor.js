/* HTS 세팅 — 가상 모니터 그리기 + ① 모니터 둘러보기 훈련 (#h/train/tour/<one|two>[/practice]).
   가이드: 창을 차례로 밝히고 아래 설명(무엇 · 설정 · 보는 법 · 이럴 땐)을 보여 준다. 아무 창이나 눌러 건너뛸 수 있다.
   연습: "이 일을 하려면 어느 창?"에 창을 직접 누른다. 점수는 'h-scene'에 다른 판별 훈련과 같이 남긴다. */
(function (root) {
  const MT = root.MT;
  const S = MT.setup;
  const h = (...a) => MT.h(...a);
  const firstNum = (s) => { const m = /\[[0-9]{3,4}\]/.exec(s.kw); return m ? m[0] : ''; };

  // 배치도의 칸 목록: [{ spot, k, x, y, w, h, role, mon }] — 같은 창이 두 번 나오면 spot = order2, order3
  S.wins = function (key) {
    const L = S.LAYOUTS[key], seen = {}, out = [];
    L.monitors.forEach((m, mi) => m.wins.forEach((w) => {
      seen[w[0]] = (seen[w[0]] || 0) + 1;
      out.push({ spot: w[0] + (seen[w[0]] > 1 ? seen[w[0]] : ''), k: w[0], x: w[1], y: w[2], w: w[3], h: w[4], role: w[5], mon: mi });
    }));
    return out;
  };

  // 가상 모니터. o = { fill: {spot: 노드|글}, hot: [창 k], sel: spot, onPick(win), compact }
  S.monitor = function (key, o) {
    o = o || {};
    const L = S.LAYOUTS[key], all = S.wins(key);
    return h('div', { class: 'hs-mons' + (L.monitors.length > 1 ? ' two' : '') }, L.monitors.map((m, mi) => h('figure', { class: 'hs-mon' }, [
      h('div', { class: 'hs-scr' }, all.filter((w) => w.mon === mi).map((w) => {
        const s = S.screen(w.k), fill = o.fill && o.fill[w.spot];
        const isHot = o.hot && o.hot.includes(w.k);
        const kids = [h('b', { class: 'hs-wn' }, [(isHot ? '★ ' : '') + s.short]), o.compact ? null : h('small', { class: 'hs-num' }, [firstNum(s) || (s.ls ? 'LS' : '')]), fill == null ? null : h('span', { class: 'hs-fill' }, [fill])].filter(Boolean);
        const attrs = { class: 'hs-win w-' + w.k + (o.hot && o.hot.includes(w.k) ? ' hot' : '') + (o.sel === w.spot ? ' sel' : '') + (fill != null ? ' filled' : ''),
          style: 'left:' + w.x + '%;top:' + w.y + '%;width:' + w.w + '%;height:' + w.h + '%', 'data-spot': w.spot, 'aria-label': s.name + (w.role ? ' — ' + w.role : '') };
        if (o.onPick) { attrs.type = 'button'; attrs.onclick = () => o.onPick(w); return h('button', attrs, kids); }
        return h('div', attrs, kids);
      })),
      h('figcaption', null, [m.name]),
    ])));
  };

  // 창 설명 (둘러보기 · 상황 훈련 해설 · 홈에서 같이 씀)
  S.detail = function (k, role) {
    const s = S.screen(k);
    const sec = (t, kids) => h('div', { class: 'hs-sec' }, [h('b', null, [t]), kids]);
    const list = (a) => h('ul', null, a.map((x) => h('li', null, [x])));
    return h('div', { class: 'hs-det' }, [
      h('div', { class: 'hs-det-h' }, [h('b', null, [s.name]), role ? h('span', { class: 'tag' }, [role]) : null]),
      h('p', { class: 'hs-nums' }, [h('span', null, ['키움 ' + s.kw]), s.ls ? h('span', null, ['LS ' + s.ls + ' 🎬']) : null]),
      sec('무엇을 보여 주나', h('p', null, [s.what])),
      sec('이렇게 설정', list(s.set)),
      sec('이렇게 본다', list(s.read)),
      sec('이럴 땐 이렇게', h('dl', { class: 'hs-when' }, s.when.map((x) => [h('dt', null, [x[0]]), h('dd', null, ['→ ' + x[1]])]).flat())),
      h('p', { class: 'hs-srcl' }, [S.SRC[s.src] + (s.ls && s.src === 'ok' ? ' · LS 번호는 🎬 영상 출처' : '')]),
    ]);
  };

  // ---------- ① 모니터 둘러보기 ----------
  const Q_KINDS = ['when', 'what', 'num'];
  function makeQs(key, r) {
    const ks = [...new Set(S.wins(key).map((w) => w.k))];
    for (let i = ks.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ks[i], ks[j]] = [ks[j], ks[i]]; }
    return ks.slice(0, 8).map((k, i) => {
      const s = S.screen(k), kind = Q_KINDS[i % 3];
      if (kind === 'num' && firstNum(s)) return { k: k, q: '키움 ' + firstNum(s) + ' 화면을 둔 창은 어디인가요?' };
      if (kind === 'when') return { k: k, q: '"' + s.when[0][0] + '" — 먼저 볼 창을 누르세요.' };
      return { k: k, q: s.what.split('. ')[0].replace(/\[[0-9]{3,4}\]/g, '') + ' — 이 창을 누르세요.' };
    });
  }

  S.tourView = function (view, key, mode, C) {
    key = S.LAYOUTS[key] ? key : 'one';
    const B = C.base, L = S.LAYOUTS[key], wins = S.wins(key);
    const box = h('div', { class: 'hs-tour' });
    const other = key === 'one' ? 'two' : 'one';
    MT.put(view, box);
    const top = h('div', { class: 'sc-top' }, [h('b', null, ['모니터 둘러보기']), h('span', { class: 'chip on' }, [mode === 'practice' ? '연습' : '가이드']),
      h('a', { class: 'chip', href: B + 'train/tour/' + other + (mode === 'practice' ? '/practice' : '') }, [S.LAYOUTS[other].name.split(' (')[0] + '로']),
      h('a', { class: 'btn small ghost', href: B + 'train' }, ['✕ 나가기'])]);
    const intro = h('p', { class: 'muted small' }, [L.name + ' · ' + L.who + '. ' + (mode === 'practice' ? '물음에 맞는 창을 직접 누르세요.' : '밝게 표시된 창의 설명을 읽고 [다음]. 아무 창이나 눌러도 됩니다.')]);
    const monBox = h('div', { class: 'hs-monbox' });
    const panel = h('div', { class: 'hs-panel', 'aria-live': 'polite' });
    MT.put(box, top, intro, monBox, panel);

    if (mode !== 'practice') {
      let i = 0;
      const show = (n, scroll) => {
        i = Math.max(0, Math.min(wins.length - 1, n));
        const w = wins[i];
        monBox.replaceChildren(S.monitor(key, { sel: w.spot, onPick: (x) => show(wins.indexOf(x), true) }));
        const nav = h('div', { class: 'hs-nav' }, [
          h('button', { class: 'btn ghost', type: 'button', disabled: i === 0, onclick: () => show(i - 1, true) }, ['← 이전']),
          h('span', { class: 'muted' }, [(i + 1) + ' / ' + wins.length]),
          i < wins.length - 1 ? h('button', { class: 'btn', type: 'button', onclick: () => show(i + 1, true) }, ['다음 →'])
            : h('a', { class: 'btn', href: B + 'train/tour/' + key + '/practice', onclick: () => { const d = MT.store.get('h-tour', {}); d[key] = 1; MT.store.set('h-tour', d); } }, ['다 봤습니다 — 연습 →'])]);
        panel.replaceChildren(S.detail(w.k, w.role), nav);
        if (scroll && window.innerWidth < 720) { const e = monBox.querySelector('.sel'); if (e && e.scrollIntoView) e.scrollIntoView({ block: 'nearest' }); }
      };
      show(0);
      return () => {};
    }

    // 연습
    const qs = makeQs(key, MT.rng(Math.floor(Math.random() * 1e9)));
    let qi = 0, right = 0, first = true, answered = false;
    function ask() {
      first = true; answered = false;
      const q = qs[qi];
      monBox.replaceChildren(S.monitor(key, { compact: true, onPick: (w) => pick(w, q) }));
      panel.replaceChildren(h('p', { class: 'sc-prog' }, ['문제 ' + (qi + 1) + '/' + qs.length + ' · 맞힘 ' + right]), h('p', { class: 'sc-qt' }, [q.q]));
    }
    function pick(w, q) {
      if (answered) return; // 맞힌 뒤 다시 눌러도 점수·안내가 바뀌지 않게
      const good = w.k === q.k;
      if (good) answered = true;
      if (good && first) right++;
      monBox.querySelectorAll('.hs-win').forEach((e) => { e.classList.toggle('sel', e.dataset.spot === w.spot); e.classList.toggle('good', good && e.dataset.spot === w.spot); e.classList.toggle('bad', !good && e.dataset.spot === w.spot); });
      if (!good) {
        first = false;
        panel.querySelectorAll('.sc-fb').forEach((e) => e.remove());
        MT.put(panel, h('p', { class: 'sc-fb bad' }, ['✗ 그 창은 ' + S.screen(w.k).name + '입니다. 다시 골라 보세요.']));
        return;
      }
      const next = qi < qs.length - 1;
      panel.replaceChildren(h('p', { class: 'sc-fb good' }, ['✓ 맞습니다 — ' + S.screen(q.k).name]), S.detail(q.k),
        h('div', { class: 'hs-nav' }, [h('button', { class: 'btn', type: 'button', onclick: () => { if (next) { qi++; ask(); window.scrollTo(0, 0); } else end(); } }, [next ? '다음 문제 →' : '결과 보기'])]));
    }
    function end() {
      const score = Math.round(right / qs.length * 100);
      const all = MT.store.get(C.key + 'scene', []); all.push({ id: 'h-tour-' + key, score: score, right: right, n: qs.length, t: Date.now() }); MT.store.set(C.key + 'scene', all.slice(-30));
      if (MT.markStudy) MT.markStudy();
      monBox.replaceChildren();
      panel.replaceChildren(h('div', { class: 'card' }, [h('b', null, ['결과: ' + score + '점']), h('p', null, ['처음 고른 창이 맞은 문제 ' + right + ' / ' + qs.length + '.']),
        h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: '#', onclick: (e) => { e.preventDefault(); MT.routeAgain(); } }, ['한 번 더']), h('a', { class: 'btn ghost', href: B + 'train/tour/' + key }, ['가이드로 다시 보기']), h('a', { class: 'btn ghost', href: B + 'train' }, ['훈련 목록'])])]));
    }
    ask();
    return () => {};
  };
})(typeof window !== 'undefined' ? window : globalThis);
