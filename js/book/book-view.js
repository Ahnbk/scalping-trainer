/* 책 차례 화면: #book (30장 목록 + 진도) · #book/<장> (핵심 · 레슨 · 훈련). 내용은 js/book/book-map.js */
(function () {
  const MT = window.MT, K = MT.book;
  const h = (...a) => MT.h(...a);
  const btns = (a) => h('div', { class: 'c-btns' }, a);

  function list(view) {
    const st = K.CH.map((c) => ({ c: c, s: K.state(c) })), ok = st.filter((x) => x.s.ok).length, nx = K.next();
    MT.put(view, h('h1', null, ['책 차례로 배우기']),
      h('p', { class: 'muted' }, ['『트레이딩의 정석』 통합본 ' + K.CH.length + '장을 책 순서대로 배웁니다. 장마다 핵심을 읽고, 레슨과 훈련으로 이어 갑니다. 연결된 레슨을 모두 마치면 ✓가 붙습니다.']),
      h('div', { class: 'l-resume' }, [h('span', null, ['책 ', h('b', null, [ok + ' / ' + K.CH.length]), '장을 마쳤습니다.']),
        nx ? h('a', { class: 'btn', href: '#book/' + nx.n }, [nx.n + '장 이어서 →']) : h('b', null, ['✓ 책을 모두 마쳤습니다'])]));
    const box = h('div', { class: 'llist' });
    let part = '';
    st.forEach((x) => {
      if (x.c.part !== part) { part = x.c.part; MT.put(box, h('h2', null, [part])); }
      const here = nx === x.c;
      MT.put(box, h('a', { class: 'lrow' + (x.s.ok ? ' done' : '') + (here ? ' here' : ''), href: '#book/' + x.c.n }, [
        h('span', { class: 'l-no' }, [String(x.c.n)]),
        h('span', { class: 'l-t' }, [h('b', null, [x.c.t]), h('small', null, ['책 ' + x.c.p + '쪽 · 레슨 ' + x.s.total + '개' + (x.c.trains.length ? ' · 훈련 ' + x.c.trains.length + '개' : '')])]),
        h('span', { class: 'l-st' }, [x.s.ok ? '✓ 완료' : here ? '▶ 여기부터' : x.s.done ? x.s.done + ' / ' + x.s.total : '읽기 →']),
      ]));
    });
    MT.put(box, h('h2', null, ['부록']));
    K.APPX.forEach((a) => MT.put(box, h('div', { class: 'card bk-appx' }, [h('b', null, [a.n + ' · ' + a.t]), h('small', { class: 'muted' }, [' 책 ' + a.p + '쪽']), links(a)])));
    MT.put(view, box);
  }
  function links(a) {
    const ls = a.lessons.map(K.lesson).filter(Boolean).map((x) => h('a', { class: 'chip', href: x.href }, [(x.done ? '✓ ' : '📖 ') + x.L.title]));
    const tr = a.trains.map((t) => h('a', { class: 'chip', href: t[0] }, ['▶ ' + t[1]]));
    if (a.n === '부록 D' && MT.termIndex) tr.push(h('button', { type: 'button', class: 'chip', onclick: () => MT.termIndex('s') }, ['📚 용어 사전 열기']));
    return h('div', { class: 'chips' }, ls.concat(tr));
  }

  function chapter(view, c) {
    const s = K.state(c), next = s.lessons.find((x) => !x.done), nc = K.chapter(c.n + 1), pc = K.chapter(c.n - 1);
    MT.put(view, h('div', { class: 'crumb' }, [h('a', { href: '#book' }, ['← 책 차례']), ' · ' + c.part]),
      h('h1', null, [c.n + '장. ' + c.t]),
      h('p', { class: 'muted' }, ['책 ' + c.p + '쪽부터 · 레슨 ' + s.done + ' / ' + s.total + ' 마침' + (s.ok ? ' ✓' : '')]),
      h('section', { class: 'card bk-key' }, [h('h2', null, ['이 장의 핵심']), h('ul', null, c.keys.map((k) => h('li', null, [k])))]),
      next ? h('a', { class: 'btn big', href: next.href }, ['📖 레슨 읽기: ' + next.L.title + ' →']) : null,
      h('h2', null, ['배우기']),
      h('div', { class: 'llist' }, s.lessons.map((x) => h('a', { class: 'lrow' + (x.done ? ' done' : ''), href: x.href }, [
        h('span', { class: 'l-t' }, [h('b', null, [x.L.title]), h('small', null, [x.C.short + ' 과정 · 카드 ' + x.L.cards.length + '장'])]),
        h('span', { class: 'l-st' }, [x.done ? '✓ 완료' : '읽기 →'])]))));
    if (c.trains.length) MT.put(view, h('h2', null, ['손으로 해 보기']), btns(c.trains.map((t) => h('a', { class: 'btn ghost', href: t[0] }, ['▶ ' + t[1]]))));
    MT.put(view, h('div', { class: 'lnav' }, [
      pc ? h('a', { class: 'btn ghost', href: '#book/' + pc.n }, ['← ' + pc.n + '장']) : h('span'),
      nc ? h('a', { class: 'btn ghost', href: '#book/' + nc.n }, [nc.n + '장 →']) : h('a', { class: 'btn ghost', href: '#book' }, ['책 차례'])]));
  }
  MT.bookView = function (view, n) {
    const c = n && K.chapter(n);
    if (c) chapter(view, c); else list(view);
  };
})();
