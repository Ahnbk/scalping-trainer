/* 배우기 카드 즐겨찾기 (#fav, v24.3): 전 과정 레슨 카드를 담아 두고 펼쳐 보거나 원래 위치 보호 모드로 열기 */
(function (root) {
  'use strict';
  const MT = root.MT = root.MT || {};
  const STORE_KEY = 'favorites';
  const COURSE_ORDER = ['c', 's', 't', 'h', 'l', 'w'];
  const COURSE_ICON = { c: '🧭', s: '⚡', t: '📈', h: '🖥', l: '🎯', w: '🌙' };

  const keyOf = (c, l, t) => c + '#' + l + '#' + t;

  function load() {
    const raw = MT.store.get(STORE_KEY, []);
    return raw.filter((x) => x && typeof x === 'object' && x.c && x.l && x.t);
  }
  function save(list) {
    MT.store.set(STORE_KEY, list);
  }
  function has(c, l, t) {
    const k = keyOf(c, l, t);
    return load().some((x) => keyOf(x.c, x.l, x.t) === k);
  }
  function toggle(c, l, t, i) {
    const list = load();
    const k = keyOf(c, l, t);
    const pos = list.findIndex((x) => keyOf(x.c, x.l, x.t) === k);
    if (pos >= 0) {
      list.splice(pos, 1);
      save(list);
      return false;
    }
    list.push({ c: c, l: l, t: t, i: Number.isInteger(i) ? i : 0, at: Date.now() });
    save(list);
    return true;
  }
  function remove(c, l, t) {
    const list = load();
    const k = keyOf(c, l, t);
    const pos = list.findIndex((x) => keyOf(x.c, x.l, x.t) === k);
    if (pos < 0) return null;
    const removed = list.splice(pos, 1)[0];
    save(list);
    return removed;
  }
  function restore(item) {
    if (!item || !item.c || !item.l || !item.t) return false;
    const list = load();
    const k = keyOf(item.c, item.l, item.t);
    if (list.some((x) => keyOf(x.c, x.l, x.t) === k)) return false;
    list.push(item);
    save(list);
    return true;
  }

  // 저장된 즐겨찾기 항목을 실제 과정·레슨·카드로 찾는다 (제목 우선 → 인덱스 보조 → 없음 안전 처리)
  function resolve(item) {
    const C = MT.courses && MT.courses[item.c];
    if (!C) return { course: null, lesson: null, card: null, idx: -1, exact: false, renamed: false, missing: true };
    const L = (C.lessons || []).find((x) => x.id === item.l);
    if (!L || !Array.isArray(L.cards)) return { course: C, lesson: null, card: null, idx: -1, exact: false, renamed: false, missing: true };
    const exactIdx = L.cards.findIndex((x) => x.t === item.t);
    if (exactIdx >= 0) return { course: C, lesson: L, card: L.cards[exactIdx], idx: exactIdx, exact: true, renamed: false, missing: false };
    if (Number.isInteger(item.i) && item.i >= 0 && item.i < L.cards.length) {
      return { course: C, lesson: L, card: L.cards[item.i], idx: item.i, exact: false, renamed: true, missing: false };
    }
    return { course: C, lesson: L, card: null, idx: -1, exact: false, renamed: false, missing: true };
  }

  // 레슨 카드 제목 옆 ☆/★ 단추 (44×44px, aria-pressed)
  function btn(c, l, t, i) {
    const h = MT.h;
    const el = h('button', { type: 'button', class: 'fav-btn' });
    function sync(on) {
      el.classList.toggle('on', on);
      el.setAttribute('aria-pressed', String(on));
      el.setAttribute('aria-label', '즐겨찾기');
      el.title = on ? '즐겨찾기 해제' : '즐겨찾기에 담기';
      el.textContent = on ? '★' : '☆';
    }
    sync(has(c, l, t));
    el.onclick = (e) => {
      e.stopPropagation();
      sync(toggle(c, l, t, i));
    };
    return el;
  }

  function fmtDate(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    return (d.getMonth() + 1) + '/' + d.getDate();
  }

  // #fav 화면
  function view(rootEl) {
    const h = MT.h;
    function buildBody(res) {
      const wrap = h('div', { class: 'fav-body-in' });
      if (res.missing || !res.card) {
        MT.put(wrap,
          h('p', { class: 'muted' }, ['내용이 바뀌었거나 찾을 수 없는 카드입니다.']),
          res.lesson && res.course
            ? h('div', { class: 'c-btns' }, [h('a', { class: 'btn small ghost', href: res.course.base + 'learn/' + res.lesson.id }, ['레슨 열기 →'])])
            : null);
        return wrap;
      }
      if (res.renamed) {
        MT.put(wrap, h('p', { class: 'fav-note' }, ['카드 제목이 바뀌어 같은 자리의 카드를 보여 드립니다.']));
      }
      const body = h('div', { class: 'lc-body', html: res.card.b });
      if (MT.termize) MT.termize(body);
      MT.put(wrap, body);
      if (MT.lessonMore) MT.put(wrap, MT.lessonMore(res.card));
      if (MT.lessonSrc) MT.put(wrap, MT.lessonSrc(res.card));
      if (res.card.fig || res.card.cases) {
        MT.put(wrap, h('p', { class: 'muted small' }, ['그림·차트가 포함된 카드입니다. 아래 "레슨에서 보기"로 전체 화면을 볼 수 있습니다.']));
      }
      MT.put(wrap, h('div', { class: 'c-btns' }, [
        h('a', { class: 'btn small', href: res.course.base + 'learn/' + res.lesson.id + '/fav/' + res.idx }, ['레슨에서 보기 →']),
      ]));
      return wrap;
    }

    function draw() {
      rootEl.innerHTML = '';
      const list = load().slice().sort((a, b) => (b.at || 0) - (a.at || 0));
      MT.put(rootEl, h('h1', null, ['★ 즐겨찾기']));

      if (!list.length) {
        const curC = MT.course(MT.store.get('course', 's'));
        MT.put(rootEl, h('div', { class: 'card fav-empty' }, [
          h('p', null, [h('b', null, ['아직 즐겨찾기한 카드가 없습니다.'])]),
          h('p', { class: 'muted' }, ['배우기 화면에서 다시 보고 싶은 카드 제목 옆의 ☆ 단추를 누르면 과정과 관계없이 여기에 모입니다.']),
          h('div', { class: 'c-btns' }, [
            h('a', { class: 'btn', href: MT.courseHref(curC, 'learn') }, ['배우기 보러 가기 →']),
            h('a', { class: 'btn ghost', href: '#curriculum' }, ['🎓 커리큘럼 보기']),
          ]),
        ]));
        return;
      }

      const cnt = h('b', null, [list.length + '장']);
      MT.put(rootEl, h('p', { class: 'muted' }, ['모두 ', cnt, ' 담았습니다. 카드를 누르면 그 자리에서 펼쳐 읽을 수 있습니다.']));

      // 과정별 묶음 (course-bar 순서 유지, 미등록 과정은 뒤에)
      const groups = new Map();
      list.forEach((it) => {
        if (!groups.has(it.c)) groups.set(it.c, []);
        groups.get(it.c).push(it);
      });
      const order = COURSE_ORDER.filter((id) => groups.has(id)).concat([...groups.keys()].filter((id) => !COURSE_ORDER.includes(id)));

      order.forEach((cid) => {
        const C = MT.courses && MT.courses[cid];
        const items = groups.get(cid);
        const icon = COURSE_ICON[cid] || '📖';
        const num = h('span', null, ['(' + items.length + ')']);
        const count = () => { const now = load(); cnt.textContent = now.length + '장'; num.textContent = '(' + now.filter((x) => x.c === cid).length + ')'; };
        MT.put(rootEl, h('h2', { class: 'fav-grp-h' }, [icon + ' ' + (C ? C.name : cid) + ' ', h('small', { class: 'muted' }, [num])]));
        const ul = h('div', { class: 'fav-list' });
        items.forEach((it) => {
          const res = resolve(it);
          const titleText = res.card ? res.card.t : it.t;
          const metaText = res.lesson
            ? res.lesson.chapter + ' · ' + res.lesson.title + (it.at ? ' · ' + fmtDate(it.at) : '')
            : it.l + ' (찾을 수 없음)';
          const bodyBox = h('div', { class: 'fav-body', hidden: true });
          let built = false;
          const chev = h('span', { class: 'fav-chev', 'aria-hidden': 'true' }, ['▾']);
          const tog = h('button', {
            type: 'button', class: 'fav-tog', 'aria-expanded': 'false',
            onclick: () => {
              const open = bodyBox.hidden;
              if (open && !built) { MT.put(bodyBox, buildBody(res)); built = true; }
              bodyBox.hidden = !open;
              tog.setAttribute('aria-expanded', String(open));
              chev.textContent = open ? '▴' : '▾';
            },
          }, [
            h('span', { class: 'fav-t' }, [
              h('b', null, [titleText]),
              res.renamed ? h('span', { class: 'tag' }, ['제목 변경']) : null,
              res.missing ? h('span', { class: 'tag' }, ['확인 필요']) : null,
              h('small', { class: 'muted' }, [metaText]),
            ]),
            chev,
          ]);
          // 빼면 그 자리에 되돌리기를 남긴다 (다시 그리지 않아 펼쳐 둔 다른 카드·스크롤이 그대로)
          const rm = h('button', { type: 'button', class: 'fav-btn on', 'aria-label': '즐겨찾기에서 빼기', title: '즐겨찾기에서 빼기', onclick: () => {
            const gone = remove(it.c, it.l, it.t);
            const back = h('button', { type: 'button', class: 'btn small ghost', onclick: () => { restore(gone || it); undo.replaceWith(art); count(); rm.focus(); } }, ['되돌리기']);
            const undo = h('div', { class: 'fav-undo', role: 'status' }, [h('span', null, ['「' + titleText + '」 뺐습니다.']), back]);
            art.replaceWith(undo); count(); back.focus();
          } }, ['★']);
          const art = h('article', { class: 'card fav-item' }, [h('div', { class: 'fav-head' }, [tog, rm]), bodyBox]);
          MT.put(ul, art);
        });
        MT.put(rootEl, ul);
      });
    }

    draw();
  }

  MT.fav = { load, has, toggle, remove, restore, resolve, btn, view };
})(typeof window !== 'undefined' ? window : globalThis);
