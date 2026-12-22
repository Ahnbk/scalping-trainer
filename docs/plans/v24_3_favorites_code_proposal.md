# v24.3 코드 제안서: 배우기 카드 즐겨찾기

계획서([v24_3_favorites_plan.md](file:///C:/DATA/cording/scalping-trainer/docs/plans/v24_3_favorites_plan.md))에 따른 새 파일과 기존 파일 수정 초안입니다. 실제 반영은 구현 단계에서 진행합니다.

---

## 1. 새 파일: `js/favorites.js`

브라우저와 `node tests/run.js` 양쪽에서 동작하도록 `root.MT` 패턴을 따릅니다.

```js
/* 배우기 카드 즐겨찾기 (#fav, v24.3): 전 과정 레슨 카드를 담아 두고 펼쳐 보거나 원래 위치 보호 모드로 열기 */
(function (root) {
  'use strict';
  const MT = root.MT = root.MT || {};
  const STORE_KEY = 'favorites';
  const COURSE_ORDER = ['c', 's', 't', 'h', 'l'];
  const COURSE_ICON = { c: '🧭', s: '⚡', t: '📈', h: '🖥', l: '🎯' };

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
      el.setAttribute('aria-label', on ? '이 카드 즐겨찾기 해제' : '이 카드 즐겨찾기 추가');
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
    let undoItem = null;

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

      if (undoItem) {
        const u = undoItem;
        MT.put(rootEl, h('div', { class: 'fav-undo', role: 'status', 'aria-live': 'polite' }, [
          h('span', null, ['「' + u.t + '」을(를) 뺐습니다.']),
          h('button', { type: 'button', class: 'btn small ghost', onclick: () => { restore(u); undoItem = null; draw(); } }, ['되돌리기']),
        ]));
      }

      if (!list.length) {
        const curC = MT.course(MT.store.get('course', 's'));
        MT.put(rootEl, h('div', { class: 'card fav-empty' }, [
          h('p', null, [h('b', null, ['아직 즐겨찾기한 카드가 없습니다.'])]),
          h('p', { class: 'muted' }, ['배우기 화면에서 다시 보고 싶은 카드 제목 옆의 ☆ 단추를 누르면 과정과 관계없이 여기에 모입니다.']),
          h('div', { class: 'c-btns' }, [
            h('a', { class: 'btn', href: curC.base + 'learn' }, ['배우기 보러 가기 →']),
            h('a', { class: 'btn ghost', href: '#curriculum' }, ['🎓 커리큘럼 보기']),
          ]),
        ]));
        return;
      }

      MT.put(rootEl, h('p', { class: 'muted' }, ['모두 ', h('b', null, [list.length + '장']), ' 담았습니다. 카드를 누르면 그 자리에서 펼쳐 읽을 수 있습니다.']));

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
        MT.put(rootEl, h('h2', { class: 'fav-grp-h' }, [icon + ' ' + (C ? C.name : cid) + ' ', h('small', { class: 'muted' }, ['(' + items.length + ')'])]));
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
          const rm = h('button', {
            type: 'button', class: 'fav-btn on', 'aria-label': '즐겨찾기에서 빼기', title: '즐겨찾기에서 빼기',
            onclick: () => { undoItem = remove(it.c, it.l, it.t); draw(); },
          }, ['★']);
          MT.put(ul, h('article', { class: 'card fav-item' }, [h('div', { class: 'fav-head' }, [tog, rm]), bodyBox]));
        });
        MT.put(rootEl, ul);
      });
    }

    draw();
  }

  MT.fav = { load, has, toggle, remove, restore, resolve, btn, view };
})(typeof window !== 'undefined' ? window : globalThis);
```

---

## 2. `index.html` 수정 초안

### 2-1. 주 메뉴에 즐겨찾기 탭 추가 (`index.html:35-42`)
```html
  <nav class="nav" aria-label="주 메뉴">
    <div class="brand">스캘핑 훈련<br><small>주식 매매 학습</small></div>
    <a href="#home" data-nav="home"><span class="ni">⌂</span><span>홈</span></a>
    <a href="#curriculum" data-nav="curriculum"><span class="ni">🎓</span><span>커리큘럼</span></a>
    <a href="#learn" data-nav="learn"><span class="ni">📖</span><span>배우기</span></a>
    <a href="#fav" data-nav="fav"><span class="ni">★</span><span>즐겨찾기</span></a>
    <a href="#train" data-nav="train"><span class="ni">▶</span><span>훈련</span></a>
    <a href="#stats" data-nav="stats"><span class="ni">▤</span><span>기록</span></a>
  </nav>
```

### 2-2. 스크립트 등록 (`index.html:175-177`)
```html
<script src="js/curriculum.js?v=59608373"></script>
<script src="js/favorites.js"></script>
<script src="js/app.js?v=86942748"></script>
```
> 참고: `?v=...` 해시 갱신 스크립트가 있다면 반영 시 함께 실행합니다(미확인).

---

## 3. `js/app.js` 수정 초안

### 3-1. `route()`에 `#fav` 분기 추가 (`js/app.js:244-252` 부근)
`#fav` 진입 시 현재 과정을 덮어쓰지 않고 유지하면서 즐겨찾기 화면을 그립니다.
```js
    if (all[0] === 'b') { location.replace('#home'); return; }
    if (all[0] === 'fav' && MT.fav) {
      courseUI(MT.course(MT.store.get('course', 's')));
      if (MT.curriculum && MT.curriculum.renderRibbon) MT.curriculum.renderRibbon();
      document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === 'fav'));
      document.body.classList.remove('in-sim');
      MT.fav.view(view);
      window.scrollTo(0, 0);
      return;
    }
```

### 3-2. `courseUI(C)`에서 `fav` 주소 고정 (`js/app.js:285`)
```js
    document.querySelectorAll('[data-nav]').forEach((a) => {
      const n = a.dataset.nav;
      a.setAttribute('href', n === 'curriculum' || n === 'fav' ? '#' + n : C.base + n);
    });
```

---

## 4. `js/lessons.js` · `js/lesson-guide.js` 수정 초안

### 4-1. `js/lessons.js:36-96` (`MT.lessonView` 살펴보기 모드 + `☆/★` 단추)
4개 과정 라우터(`trend/views.js`, `common/course-c.js`, `setup/setup-course.js`, `leeno/course-l.js`)를 건드리지 않아도 되도록, `opts` 인자와 `location.hash`의 `/fav/<idx>`를 모두 지원합니다.
```js
  MT.lessonView = function (view, id, C, opts) {
    C = C || MT.courses.s;
    const idx = C.lessons.findIndex((l) => l.id === id);
    const L = C.lessons[idx];
    if (!L) { location.hash = C.base + 'learn'; return; }
    let peek = !!(opts && opts.peek);
    let peekIdx = opts && opts.card != null ? +opts.card : null;
    if (!peek && typeof location !== 'undefined') {
      const m = location.hash.match(/\/fav\/(\d+)$/);
      if (m) { peek = true; peekIdx = +m[1]; }
    }
    let i = peek ? Math.max(0, Math.min(L.cards.length - 1, peekIdx || 0)) : MT.lessonPos(C, L);
    let back = !peek && i > 0; // 보던 카드부터 (즐겨찾기 살펴보기에서는 생략)
    const box = h('div', { class: 'lesson' });
    MT.put(view, h('div', { class: 'crumb' }, [h('a', { href: C.base + 'learn' }, ['← 레슨 목록']), ' · ' + L.part + ' · ' + L.chapter]), h('h1', null, [L.title]), box);

    // ... dots() 그대로 ...

    function show() {
      box.innerHTML = '';
      if (!peek) MT.lessonSave(C, L, i);
      MT.put(box, dots(),
        peek ? h('div', { class: 'fav-peek', role: 'status' }, [
          h('span', null, ['★ 즐겨찾기에서 열어 보는 중입니다. 원래 공부하던 위치는 그대로 유지됩니다.']),
          h('a', { class: 'btn small ghost', href: '#fav' }, ['← 즐겨찾기로']),
        ]) : null,
        back ? h('p', { class: 'l-back', role: 'status' }, ['지난번에 보던 곳부터 이어집니다. ', h('button', { type: 'button', class: 'btn small ghost', onclick: () => { i = 0; show(); } }, ['처음부터 보기'])]) : null);
      back = false;
      if (i < L.cards.length && MT.lessonGuideCard && MT.lessonMode() === 'guide') {
        const c = L.cards[i], q = MT.lessonGuidePlan(L, C)[i];
        const at = i;
        const go = (n) => { if (i !== at) return; i = n; show(); window.scrollTo(0, 0); };
        const favBtn = MT.fav ? MT.fav.btn(C.id, L.id, c.t, at) : null;
        MT.put(box, h('div', { class: 'lg-top' }, [MT.lessonModeBar(show), h('button', { class: 'btn ghost small lg-skip', type: 'button', onclick: () => go(at + 1) }, [at === L.cards.length - 1 ? '확인 문제로 건너뛰기 ⤼' : '이 카드 건너뛰기 ⤼'])]));
        MT.put(box, h('p', { class: 'lg-cardno muted' }, ['카드 ' + (at + 1) + ' / ' + L.cards.length]));
        MT.lessonGuideCard(box, c, q, () => go(at + 1), C.key, favBtn);
        MT.put(box, h('div', { class: 'lnav lg-cardnav' }, [
          h('button', { class: 'btn ghost', disabled: at === 0, onclick: () => go(at - 1) }, ['← 이전 카드']),
        ]));
      } else if (i < L.cards.length) {
        if (MT.lessonModeBar) MT.put(box, MT.lessonModeBar(show));
        const c = L.cards[i];
        const body = h('div', { class: 'lc-body', html: c.b });
        if (MT.termize) MT.termize(body);
        const fig = c.fig && MT.lessonFigBox ? MT.lessonFigBox(c) : null;
        if (fig) MT.lessonFigLink(body, fig);
        const favBtn = MT.fav ? MT.fav.btn(C.id, L.id, c.t, i) : null;
        MT.put(box, h('section', { class: 'lcard' + (c.opinion ? ' opinion' : '') }, [
          h('h2', { class: 'lc-h' }, [h('span', { class: 'lc-h-t' }, [c.t, c.tip ? MT.tipBtn(c.tip) : null]), favBtn]),
          fig, body, MT.lessonMore(c), MT.lessonSrc ? MT.lessonSrc(c) : null, c.cases && MT.caseChartBox ? MT.caseChartBox(c) : null,
        ]), h('div', { class: 'lnav' }, [
          h('button', { class: 'btn ghost', disabled: i === 0, onclick: () => { i--; show(); } }, ['← 이전']),
          h('span', { class: 'muted' }, [(i + 1) + ' / ' + L.cards.length]),
          h('button', { class: 'btn', onclick: () => { i++; show(); window.scrollTo(0, 0); } }, [i === L.cards.length - 1 ? '확인 문제 →' : '다음 →']),
        ]));
      } else check();
    }
```
`check()` 안의 `answer(k)` (`js/lessons.js:95`)도 `peek`일 때는 `lessonSave`를 생략합니다.
```js
        MT.store.set(C.key + 'lessons', ls);
        if (!peek) MT.lessonSave(C, L, null);
```

### 4-2. `js/lesson-guide.js:55-63` (`MT.lessonGuideCard` 6번째 선택 인자 `favBtn`)
```js
  MT.lessonGuideCard = function (box, c, q, onDone, key, favBtn) {
    const body = h('div', { class: 'lc-body lg-on', html: c.b });
    if (MT.termize) MT.termize(body);
    const cases = c.cases && MT.caseChartBox ? MT.caseChartBox(c) : null;
    const fig = c.fig && MT.lessonFigBox ? MT.lessonFigBox(c) : null;
    const card = h('section', { class: 'lcard' + (c.opinion ? ' opinion' : '') }, [
      h('h2', { class: 'lc-h' }, [h('span', { class: 'lc-h-t' }, [c.t, c.tip ? MT.tipBtn(c.tip) : null]), favBtn || null]),
      fig, body, MT.lessonMore ? MT.lessonMore(c) : null, MT.lessonSrc ? MT.lessonSrc(c) : null, cases,
    ]);
```

---

## 5. `css/app.css` · `css/theme.css` 수정 초안

### 5-1. `css/app.css` (하단 6칸 대응 + 즐겨찾기 컴포넌트)
```css
/* 좁은 휴대폰(344px 등): 하단 주 메뉴 6칸이 줄바꿈 없이 들어가게 */
@media (max-width: 480px) {
  .nav a { padding: 4px 1px; font-size: 11px; letter-spacing: -0.04em; white-space: nowrap; min-width: 0; }
  .nav a .ni { font-size: 18px; line-height: 1.1; }
}

/* 카드 제목 + 즐겨찾기 단추 */
.lcard h2.lc-h { display: flex; align-items: flex-start; gap: 8px; }
.lc-h-t { flex: 1; min-width: 0; }
.fav-btn {
  flex: none; display: inline-flex; align-items: center; justify-content: center;
  min-width: 44px; min-height: 44px; padding: 0; border-radius: 10px;
  border: 1px solid var(--line); background: #fff; color: var(--muted);
  font-size: 20px; line-height: 1; cursor: pointer;
}
.fav-btn:hover { border-color: #f59e0b; color: #d97706; }
.fav-btn.on { background: #fffbeb; border-color: #f59e0b; color: #d97706; }

/* 즐겨찾기 살펴보기 띠 · 되돌리기 띠 · 목록 */
.fav-peek, .fav-undo {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
  padding: 10px 12px; margin: 8px 0 12px; border-radius: 10px;
  background: #fffbeb; border: 1px solid #fcd34d; font-size: 14px; color: #78350f;
}
.fav-grp-h { margin: 20px 0 8px; font-size: 17px; }
.fav-list { display: grid; gap: 10px; }
.fav-item { padding: 0; overflow: hidden; }
.fav-head { display: flex; align-items: center; gap: 6px; padding: 6px 8px 6px 12px; }
.fav-tog {
  flex: 1; min-width: 0; min-height: 44px; display: flex; align-items: center; justify-content: space-between; gap: 8px;
  border: 0; background: none; padding: 6px 4px; text-align: left; font: inherit; color: inherit; cursor: pointer;
}
.fav-t { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.fav-t b { font-size: 16px; line-height: 1.4; }
.fav-chev { flex: none; color: var(--muted); font-size: 16px; }
.fav-body { border-top: 1px solid var(--line); padding: 12px 14px; }
.fav-note { margin: 0 0 8px; padding: 6px 10px; border-radius: 8px; background: #fffbeb; font-size: 13px; color: #92400e; }
.fav-empty { text-align: center; padding: 24px 16px; }
.fav-empty .c-btns { justify-content: center; }
```

### 5-2. `css/theme.css` (다크 모드 색 보강, 파일 끝부분)
```css
html[data-theme="dark"] .fav-btn { background: #1f2937; border-color: #334155; color: var(--muted); }
html[data-theme="dark"] .fav-btn.on { background: #2b2210; border-color: #f59e0b; color: #fbbf24; }
html[data-theme="dark"] .fav-peek, html[data-theme="dark"] .fav-undo, html[data-theme="dark"] .fav-note {
  background: #2b2210; border-color: #b45309; color: #fde68a;
}
```

---

## 6. `tests/run.js` 시험 추가 초안

`FILES` 배열(`tests/run.js:10`)의 `'js/curriculum.js'` 뒤에 `'js/favorites.js'`를 넣고, 파일 끝부분에 아래 단위 시험을 추가합니다.

```js
// ---- 즐겨찾기 (v24.3) ----
{
  MT.store.remove('favorites');
  const L = MT.lessons[0], c0 = L.cards[0], c1 = L.cards[1] || L.cards[0];
  ok(MT.fav.load().length === 0, 'fav starts empty');
  ok(MT.fav.toggle('s', L.id, c0.t, 0) === true && MT.fav.has('s', L.id, c0.t), 'fav add');
  ok(MT.fav.toggle('s', L.id, c0.t, 0) === false && !MT.fav.has('s', L.id, c0.t), 'fav toggle off');

  // 순서가 바뀌어도 제목으로 정확히 탐색
  MT.fav.toggle('s', L.id, c1.t, 99);
  const r1 = MT.fav.resolve(MT.fav.load()[0]);
  ok(r1.exact && r1.card === c1 && r1.idx === L.cards.indexOf(c1), 'fav resolve by title');

  // 제목이 바뀌면 인덱스 i로 보조 탐색, 레슨이 없으면 missing
  const r2 = MT.fav.resolve({ c: 's', l: L.id, t: '없는 제목', i: 0, at: 1 });
  ok(!r2.exact && r2.renamed && r2.card === c0 && r2.idx === 0, 'fav fallback by index');
  const r3 = MT.fav.resolve({ c: 's', l: 'NO_SUCH', t: 'x', i: 0, at: 1 });
  ok(r3.missing && !r3.card, 'fav missing safe');

  // 삭제 후 되돌리기 복원
  const rm = MT.fav.remove('s', L.id, c1.t);
  ok(rm && !MT.fav.has('s', L.id, c1.t), 'fav remove');
  ok(MT.fav.restore(rm) && MT.fav.has('s', L.id, c1.t) && MT.fav.load()[0].at === rm.at, 'fav restore');

  // 커리큘럼 reset 후에도 즐겨찾기 유지
  if (MT.curriculum && MT.curriculum.reset) {
    MT.curriculum.reset();
    ok(MT.fav.has('s', L.id, c1.t), 'fav survives curriculum reset');
  }
  MT.store.remove('favorites');
}
```
