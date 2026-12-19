# v12 코드 제안서

기준: `scalping-trainer` v11.5 (읽기 전용 조사 결과).
원칙: 본 앱 v11.5 수정분(`js/sim/view.js`의 `curG`, `js/day/*`, `js/sim/sound.js`, `js/common/taboo.js`의 `two()`)과 BK 과정(`#b/...`, `js/bk/*`)은 **모두 본 앱 쪽을 유지**합니다.
사전 확인: 본 앱 `js/core.js:84-86`에 `MT.curriculum.renderRibbon()` 훅이, `js/sim/view.js` `finish()`에 `MT.curriculum.nextCard()` 훅이 **이미 들어 있어** 두 파일은 수정하지 않습니다.

---

## 1단계: 마스터 커리큘럼 모드 이식 및 연결

### 1-1. 새 파일 `js/curriculum.js`
- 기준: 포크 `AGscalping-trainer/js/curriculum.js` (1~372줄) 그대로 가져오되, 아래 2곳만 보정합니다.
- 보정 1 (`reset()` — 포크 `js/curriculum.js:230-234`): `htsTourDone` 키도 함께 삭제하고, BK 키(`b-*`)는 건드리지 않는다는 주석을 남깁니다.
```js
  function reset() {
    // BK 과정(b-*)은 커리큘럼 대상이 아니므로 유지
    ['lessons', 'lessonAt', 'results', 'c-scene', 't-scene', 'h-scene', 'pad', 'hts', 'htsTour', 'htsTourDone', 'day-run', 'curLastKey', 'curActive'].forEach((k) => MT.store.remove(k));
    const old = typeof document !== 'undefined' && document.getElementById('cur-ribbon');
    if (old) old.remove();
  }
```
- 보정 2 (`view()` — 포크 `js/curriculum.js:304`): 본 앱에 BK 과정이 남아 있으므로 안내 문구를 1줄 다듬습니다.
```js
h('p', { class: 'muted' }, ['🖥 HTS 세팅 · 🧭 공통 · ⚡ 스캘핑 · 📈 대형주 추세 4개 핵심 과정을 최적의 순서로 마스터합니다. (⚓ BK 과정은 별도 탭에서 학습)']),
```

### 1-2. 새 파일 `css/curriculum.css`
- 기준: 포크 `AGscalping-trainer/css/curriculum.css` (1~106줄) 그대로 가져오되, 터치 영역 40px 이상 및 344px 옆 넘침 방지 5곳을 보정합니다.
```diff
-.cur-reset { min-height: 34px; font-size: 13px; }
+.cur-reset { min-height: 40px; font-size: 13px; }

-.cur-it-acts .btn.small { min-height: 36px; padding: 0 12px; font-size: 13px; }
+.cur-it-acts .btn.small { min-height: 40px; padding: 0 12px; font-size: 13px; }

-.cur-rb-r .btn.small { min-height: 32px; padding: 0 10px; font-size: 13px; white-space: nowrap; }
+.cur-rb-r .btn.small { min-height: 40px; padding: 0 10px; font-size: 13px; white-space: nowrap; }

-.cur-rb-x { width: 30px; height: 30px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; color: var(--muted, #5b6573); font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
+.cur-rb-x { width: 40px; height: 40px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; color: var(--muted, #5b6573); font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }

 @media (max-width: 600px) {
   .cur-hero { padding: 16px; }
   .cur-pct { font-size: 28px; }
-  .cur-next .btn.big { width: 100%; }
+  .cur-next .btn.big { width: 100%; white-space: normal; }
```
- 참고: `index.html`의 하단 `.nav`가 5개 탭이 되므로 `344×880`에서 `.nav a` 옆 넘침이 생기면 `css/curriculum.css` 하단에 `@media (max-width: 400px) { .nav a { font-size: 12px; padding: 0 2px; } }` 1줄을 추가합니다.

### 1-3. `index.html`
- 본 앱 지금 줄: `index.html:25`, `index.html:32`, `index.html:148-149`. (웹폰트 CDN 추가 금지, `index.html:39`의 BK 과정 링크 및 `index.html:113-125`의 BK 스크립트 유지)
```diff
--- a/index.html
+++ b/index.html
@@ -23,6 +23,7 @@
 <link rel="stylesheet" href="css/lesson-guide.css?v=09453751">
 <link rel="stylesheet" href="css/game.css?v=06221822">
 <link rel="stylesheet" href="css/day.css?v=32469888">
+<link rel="stylesheet" href="css/curriculum.css">
 </head>
 <body>
 <div class="app">
   <nav class="nav" aria-label="주 메뉴">
     <div class="brand">스캘핑 훈련<br><small>주식 매매 학습</small></div>
     <a href="#home" data-nav="home"><span class="ni">⌂</span><span>홈</span></a>
+    <a href="#curriculum" data-nav="curriculum"><span class="ni">🎓</span><span>커리큘럼</span></a>
     <a href="#learn" data-nav="learn"><span class="ni">📖</span><span>배우기</span></a>
@@ -146,6 +147,7 @@
 <script src="js/setup/setup-sit.js?v=93917635"></script>
 <script src="js/setup/setup-course.js?v=31249245"></script>
+<script src="js/curriculum.js"></script>
 <script src="js/app.js?v=52463457"></script>
 </body>
```
*(버전 쿼리는 `python tools/stamp_versions.py`로 자동 부여)*

### 1-4. `js/app.js`
- 함수: `home()`, `stats()`, `route()`, `courseUI()`
- 본 앱 지금 줄: `js/app.js:31-35`, `js/app.js:235`, `js/app.js:247-260`, `js/app.js:276`. (BK 분기 `js/app.js:244`, `js/app.js:252`, `js/app.js:280` 그대로 유지)
```diff
--- a/js/app.js
+++ b/js/app.js
@@ -30,9 +30,11 @@
     const avg = recent.length ? Math.round(recent.reduce((a, b) => a + b.score, 0) / recent.length) : null;
     const next = MT.lessonResume(MT.courses.s);
-    const nextBtn = [next ? h('a', { class: 'btn big', href: next.href }, [next.text])
-        : h('a', { class: 'btn big', href: '#train' }, ['모든 레슨 완료! 실전 연습 모드로 훈련 →']),
-      h('a', { class: 'btn big ghost', href: '#c/road' }, ['🧭 기본기 로드맵 (세 과정 문제를 시황부터 결정 순서로) →'])];
+    const cur = MT.curriculum ? MT.curriculum.summary() : null;
+    const nextBtn = [
+      cur ? h('a', { class: 'btn big', href: '#curriculum' }, ['🎓 마스터 커리큘럼 (' + cur.pct + '% · ' + cur.done + '/' + cur.total + ') ' + (cur.nextItem ? '— 다음: ' + cur.nextItem.item.title : '— 완료!') + ' →']) : null,
+      next ? h('a', { class: 'btn big ghost', href: next.href }, [next.text])
+        : h('a', { class: 'btn big ghost', href: '#train' }, ['모든 레슨 완료! 실전 연습 모드로 훈련 →']),
+      h('a', { class: 'btn big ghost', href: '#c/road' }, ['🧭 기본기 로드맵 (세 과정 문제를 시황부터 결정 순서로) →'])].filter(Boolean);
@@ -232,7 +234,7 @@
         if (!b.dataset.arm) { b.dataset.arm = '1'; b.textContent = '정말 지웁니까? 되돌릴 수 없습니다 — 한 번 더 누르면 지움'; setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.textContent = '기록 모두 지우기'; } }, 5000); return; }
-        ['results', 'srs', 'lessons', 'lessonAt', 'days', 'day-run'].forEach((k) => MT.store.remove(k)); route();
+        ['results', 'srs', 'lessons', 'lessonAt', 'days', 'day-run', 'curLastKey', 'curActive'].forEach((k) => MT.store.remove(k)); route();
       } }, ['기록 모두 지우기']));
@@ -245,6 +247,7 @@
     const top = parts[0] || 'home';
     courseUI(C);
+    if (MT.curriculum && MT.curriculum.renderRibbon) MT.curriculum.renderRibbon();
     document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === top || (top === 'quiz' && a.dataset.nav === 'train')));
@@ -257,7 +260,8 @@
     if (top === 'cases') document.querySelector('[data-nav=learn]').classList.add('on');
-    if (top === 'learn') { if (parts[1]) MT.lessonView(view, parts[1]); else MT.lessonList(view); }
+    if (top === 'curriculum' && MT.curriculum) MT.curriculum.view(view);
+    else if (top === 'learn') { if (parts[1]) MT.lessonView(view, parts[1]); else MT.lessonList(view); }
@@ -274,7 +278,7 @@
     document.body.dataset.course = C.id;
-    document.querySelectorAll('[data-nav]').forEach((a) => { a.setAttribute('href', C.base + a.dataset.nav); });
+    document.querySelectorAll('[data-nav]').forEach((a) => { a.setAttribute('href', a.dataset.nav === 'curriculum' ? '#curriculum' : C.base + a.dataset.nav); });
```

### 1-5. `js/hts/hts-view.js`
- 함수: `H.view` 내부 `finish()`
- 본 앱 지금 줄: `js/hts/hts-view.js:114-122`
```diff
--- a/js/hts/hts-view.js
+++ b/js/hts/hts-view.js
@@ -114,10 +114,12 @@
       if (guide) {
         MT.store.set('htsTour', 0); MT.store.set('htsTourDone', true);
-        MT.put(res, h('h2', null, ['창 둘러보기를 마쳤습니다']), h('p', null, ['이제 시세가 움직이는 실전 과제로 손에 익히십시오.']), h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: '#train/hts/practice' }, ['▶ 실전 과제']), h('a', { class: 'btn ghost', href: '#train/hts/link' }, ['화면 연계 연습']), h('a', { class: 'btn ghost', href: '#learn/L5b' }, ['레슨 보기'])]));
+        MT.put(res, h('h2', null, ['창 둘러보기를 마쳤습니다']), h('p', null, ['이제 시세가 움직이는 실전 과제로 손에 익히십시오.']),
+          MT.curriculum && MT.curriculum.nextCard ? MT.curriculum.nextCard() : null,
+          h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: '#train/hts/practice' }, ['▶ 실전 과제']), h('a', { class: 'btn ghost', href: '#train/hts/link' }, ['화면 연계 연습']), h('a', { class: 'btn ghost', href: '#learn/L5b' }, ['레슨 보기'])]));
       } else {
         const sec = Math.round((Date.now() - t0) / 1000), sc = H.score(miss, sec), all = MT.store.get('hts', []);
         all.push({ at: Date.now(), score: sc, miss: miss, sec: sec }); MT.store.set('hts', all.slice(-20));
         MT.put(res, h('h2', null, ['실전 과제 ' + sc + '점']), h('p', null, ['실수 ' + miss + '번 · ' + sec + '초 · 최고 ' + Math.max(...all.map((x) => x.score)) + '점']), h('p', { class: 'muted small' }, ['점수 = 100 − 실수 × 12 − (90초를 넘긴 시간 ÷ 2)']),
+          MT.curriculum && MT.curriculum.nextCard ? MT.curriculum.nextCard() : null,
           h('div', { class: 'c-btns' }, [h('button', { type: 'button', class: 'btn', onclick: () => { view.innerHTML = ''; again = H.view(view, ['practice']); } }, ['▶ 다시']), h('a', { class: 'btn ghost', href: '#train/hts' }, ['둘러보기']), h('a', { class: 'btn ghost', href: '#train' }, ['훈련 목록'])]));
       }
```

### 1-6. `js/pad/view.js`
- 함수: `MT.padView` 내부 `finish()`
- 본 앱 지금 줄: `js/pad/view.js:259-267`
```diff
--- a/js/pad/view.js
+++ b/js/pad/view.js
@@ -260,9 +260,11 @@
         MT.put(box, h('div', { class: 'card pad-end' }, [h('h2', null, ['실전 연습 ' + score + '점']), h('p', null, ['과제 ' + list.length + '개 · 실수 ' + mistakes + '번 · ' + sec + '초 (최고 ' + best + '점)']),
           h('p', { class: 'muted small' }, ['점수 = 100 − 실수 × 12 − (40초를 넘긴 초)']),
+          MT.curriculum && MT.curriculum.nextCard ? MT.curriculum.nextCard() : null,
           h('div', { class: 'c-btns' }, [h('a', { class: 'btn big', href: '#train/pad/practice', onclick: (ev) => { ev.preventDefault(); MT.padView(view.parentNode ? (view.innerHTML = '', view) : view, 'practice'); } }, ['▶ 다시 연습']), h('a', { class: 'btn ghost', href: '#train/pad' }, ['가이드 모드']), h('a', { class: 'btn ghost', href: '#train' }, ['훈련 목록'])])]));
       } else {
         MT.put(box, h('div', { class: 'card pad-end' }, [h('h2', null, ['9개 손 동작을 모두 따라 했습니다']), h('p', null, ['실수 ' + mistakes + '번. 이제 시세가 움직이는 실전 연습으로 손에 익히세요.']),
+          MT.curriculum && MT.curriculum.nextCard ? MT.curriculum.nextCard() : null,
           h('div', { class: 'c-btns' }, [h('a', { class: 'btn big', href: '#train/pad/practice' }, ['▶ 실전 연습']), h('a', { class: 'btn ghost', href: '#train' }, ['훈련 목록'])])]));
       }
```

### 1-7. `js/lessons.js`
- 함수: `MT.lessonView` 내부 `check() → answer()`
- 본 앱 지금 줄: `js/lessons.js:84-86`
```diff
--- a/js/lessons.js
+++ b/js/lessons.js
@@ -83,6 +83,7 @@
         MT.put(wrap, 
           h('div', { class: 'fb ' + (ok ? 'ok' : 'no') }, [h('b', null, [ok ? '✓ 맞았습니다. ' : '✗ 틀렸습니다. ']), q.why]),
+          MT.curriculum && MT.curriculum.nextCard ? MT.curriculum.nextCard() : null,
           // 공부 흐름이 먼저: 다음 레슨이 주 단추, 실습은 아래에 따로 (선택)
```

---

## 2단계: 퀴즈·장면 훈련 화면 개편

### 2-1. `js/scene/view.js`
- 함수: `MT.sceneView` 내부 `render()`, `pick()`, `finish()`, `onResize`, `cleanup()`
- 본 앱 지금 줄: `js/scene/view.js:16`, `js/scene/view.js:47-80`, `js/scene/view.js:97-106`
- 포크 `AGscalping-trainer/js/scene/view.js`와 같게 바꾸되, 미사용 변수 `ended`를 제거합니다.
```diff
--- a/js/scene/view.js
+++ b/js/scene/view.js
@@ -13,7 +13,7 @@
     const seed = Math.floor(Math.random() * 1e9);
     const qs = d.set(MT.rng(seed));
-    let i = 0, right = 0, firstTry = true, t0 = Date.now(), spent = 0, hand = null, ended = false;
+    let i = 0, right = 0, firstTry = true, t0 = Date.now(), spent = 0, guidedNow = false;
@@ -46,31 +46,27 @@
     function render() {
       const q = qs[i];
-      firstTry = true; t0 = Date.now();
+      firstTry = true; guidedNow = false; t0 = Date.now();
+      clearMarks();
+      if (spot) spot.off();
       prog.textContent = '문제 ' + (i + 1) + '/' + qs.length + (mode === 'practice' ? ' · 맞힘 ' + right : '');
       stage.replaceChildren(q.screen());
       const fb = h('div', { class: 'sc-fb', 'aria-live': 'polite' });
       const opts = h('div', { class: 'sc-opts' }, q.opts.map((o, k) => h('button', { type: 'button', class: 'btn sc-opt', 'data-k': k, onclick: () => pick(k, fb, opts) }, [o])));
-      qbox.replaceChildren(...[h('p', { class: 'sc-qt' }, [q.q]), mode === 'guide' ? h('div', { class: 'sc-guide' }, [h('span', { class: 'g-lab' }, ['볼 곳']), lookList(q)]) : null, opts, fb].filter(Boolean));
-      if (mode === 'guide') {
-        requestAnimationFrame(() => { ... ghostHand ... });
-      }
+      qbox.replaceChildren(h('p', { class: 'sc-qt' }, [q.q]), opts, fb);
     }
     function pick(k, fb, opts) {
       const q = qs[i];
       if (opts.dataset.done) return;
       const okk = k === q.a;
-      if (hand) hand.stop();
       opts.querySelectorAll('.sc-opt').forEach((b) => b.classList.toggle('wrong', +b.dataset.k === k && !okk));
       if (!okk && mode === 'guide') {
-        fb.replaceChildren(h('p', { class: 'bad' }, ['✗ 다시 보십시오. 번호 붙은 곳을 차례로 보면 답이 보입니다.']), h('p', { class: 'muted small' }, [q.why]));
+        guidedNow = true;
+        showMarks(q);
+        if (spot) spot.on(() => [qbox].concat([...stage.querySelectorAll('.sc-hl')], [...stage.querySelectorAll('.sc-mk')]).map((e) => e.getBoundingClientRect()));
+        fb.replaceChildren(
+          h('p', { class: 'bad' }, ['✗ 틀렸습니다. 표시된 ①② 근거를 보고 다시 골라 보십시오.']),
+          h('div', { class: 'sc-guide' }, [h('span', { class: 'g-lab' }, ['볼 곳']), lookList(q)]),
+          h('p', { class: 'muted small' }, [q.why]),
+        );
         firstTry = false; return;
       }
       opts.dataset.done = '1';
+      guidedNow = false;
       if (spot) spot.off();
@@ -96,10 +92,11 @@
       qbox.replaceChildren(h('div', { class: 'card sc-end' }, [
         h('h2', null, [mode === 'practice' ? score + '점' : '가이드 끝']),
         h('p', null, [qs.length + '문제 중 ' + right + '문제를 한 번에 맞혔습니다.' + (mode === 'practice' && slow ? ' 문제당 평균 ' + Math.round(spent / qs.length) + '초 (25초 넘은 만큼 감점).' : '')]),
+        MT.curriculum && MT.curriculum.nextCard ? MT.curriculum.nextCard() : null,
         h('div', { class: 'c-btns' }, [h('button', { type: 'button', class: 'btn', onclick: () => go(T + '/scene/' + id + '/practice') }, ['실전 연습 (새 문제)']), h('button', { type: 'button', class: 'btn ghost', onclick: () => go(T + '/scene/' + id) }, ['가이드 다시']), h('a', { class: 'btn ghost', href: T }, ['훈련 목록'])]),
-      ]));
+      ].filter(Boolean)));
     }
-    const onResize = () => { if (qs[i] && (mode === 'guide' || qbox.querySelector('.sc-opts[data-done]'))) showMarks(qs[i]); };
+    const onResize = () => { if (qs[i] && (guidedNow || qbox.querySelector('.sc-opts[data-done]'))) showMarks(qs[i]); };
     window.addEventListener('resize', onResize);
     render();
-    return function cleanup() { ended = true; if (spot) spot.off(); if (hand) hand.remove(); window.removeEventListener('resize', onResize); };
+    return function cleanup() { if (spot) spot.off(); window.removeEventListener('resize', onResize); };
```

### 2-2. `css/scene.css`
- 기준: 본 앱 지금 줄 `css/scene.css:1-93`을 포크 `AGscalping-trainer/css/scene.css` (1~144줄)로 교체하고, 파일 끝에 다크 모드 보강 6줄을 덧붙입니다.
```css
html[data-theme="dark"] .sc-opt { background: var(--card); border-color: var(--line); color: var(--ink); }
html[data-theme="dark"] .sc-opt:hover:not(:disabled) { background: #1a2840; border-color: var(--accent2); color: var(--ink); }
html[data-theme="dark"] .st.board { background: var(--card); border-color: var(--line); }
html[data-theme="dark"] .st.board thead th { background: #141c28; border-bottom-color: var(--line); }
html[data-theme="dark"] .st.board td { border-bottom-color: var(--line); }
html[data-theme="dark"] .sc-gd { background: #142238; border-color: #2b4266; }
```

---

## 3단계: 차트의 '내 평단'·'기준가' 점선 (실제 HTS 확인 후 반영)

### 3-1. `js/sim/panels.js`
- 함수: `P.chart`
- 본 앱 지금 줄: `js/sim/panels.js:170-173`
- 포크 그대로 반영 시 diff:
```diff
--- a/js/sim/panels.js
+++ b/js/sim/panels.js
@@ -169,6 +169,8 @@
     (s.def.lines || []).forEach((l) => lines.push([l.price, l.color, l.label]));
     const wall = s.def.segs.find((x) => x.wall); if (wall) lines.push([wall.wall.price || MT.roundTick(s.prev * (1 + wall.wall.pct / 100)), '#c77d00', '기준선']);
     if (s.def.openPx || s.dayClose != null) lines.push([s.openPx, '#6b7280', '시가']);
+    if (!lines.length && hs.length) lines.push([hs[0].p, '#94a3b8', '기준가']);
+    if (sim.pos && sim.pos.qty > 0 && sim.pos.avg > 0) lines.push([sim.pos.avg, '#7c3aed', '내 평단']);
     let lo = Math.min(...hs.map((x) => x.p)), hi = Math.max(...hs.map((x) => x.p));
```
- **주의 (`확인: 추정`)**:
  - `'내 평단'` 점선은 실제 HTS 차트의 '매입평균가(평단) 표시'와 대응합니다.
  - `'기준가'` 점선은 `hs[0].p`(훈련 시작 첫 틱)를 그리므로 실제 HTS의 기준가(전일 종가 `s.prev`)와 다릅니다. 실제 HTS 기준에 맞춘다면 (a) `'내 평단'` 1줄만 추가하거나 (b) `hs[0].p` 대신 `s.prev`를 쓰고 범위를 벗어나지 않을 때만 표시하거나 (c) 라벨을 `'시작가'`로 바꾸는 방안을 권장합니다.

---

## 4단계: 시험 추가

### 4-1. `tests/run.js`
- 본 앱 지금 줄: `tests/run.js:10`, `tests/run.js:217`
```diff
--- a/tests/run.js
+++ b/tests/run.js
@@ -7,7 +7,7 @@
-const FILES = [..., 'js/setup/setup-sit.js'];
+const FILES = [..., 'js/setup/setup-sit.js', 'js/curriculum.js'];
@@ -215,6 +215,7 @@
 require('./day-test.js')(MT, ok);
 require('./review-v11-test.js')(MT, ok);
+require('./v12-test.js')(MT, ok);
```

### 4-2. 새 파일 `tests/v12-test.js` (요약 구조)
```js
const fs = require('fs');
const path = require('path');
module.exports = function (MT, ok) {
  const rd = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
  // 1) 커리큘럼 9단계 36미션 ID 무결성
  const sum0 = MT.curriculum.summary();
  ok(MT.curriculum.STAGES.length === 9 && sum0.total === 36, 'curriculum 9 stages 36 items');
  for (const st of MT.curriculum.STAGES) for (const it of st.items) {
    if (it.type === 'lesson') ok(MT.lessons.some((l) => l.id === it.id), 'cur lesson ' + it.id);
    if (it.type === 'lessonMulti') it.ids.forEach((id) => ok(MT.lessons.some((l) => l.id === id), 'cur lessonMulti ' + id));
    if (it.type === 'sim') ok(!!MT.scenarioById(it.id), 'cur sim ' + it.id);
    if (it.type === 'scene') ok(MT.courses[it.course].scenes.some((s) => s.id === it.id), 'cur scene ' + it.id);
  }
  // 2) 진도 집계 & reset() 시 BK 키 보존
  MT.store.set('b-lessons', { B1: { correct: true } });
  MT.store.set('lessons', { L0: { correct: true }, L5: { correct: true } });
  ok(MT.curriculum.summary().done >= 1, 'curriculum counts completed lessonMulti');
  MT.curriculum.reset();
  ok(MT.curriculum.summary().done === 0 && !!MT.store.get('b-lessons', {}).B1, 'reset clears curriculum but keeps BK');
  // 3) 장면 훈련 개편 & 커리큘럼 연결 소스 가드
  const sv = rd('js/scene/view.js');
  ok(sv.indexOf('ghostHand') < 0 && /!okk && mode === 'guide'[\s\S]{0,120}showMarks\(q\)/.test(sv) && sv.indexOf('MT.curriculum.nextCard') > 0, 'scene guide delayed marks + nextCard');
  // 4) 커리큘럼 CSS 터치 크기 40px+ 가드
  const cc = rd('css/curriculum.css');
  ok(!/min-height:\s*3[0-9]px/.test(cc) && !/\.cur-rb-x\s*\{[^}]*height:\s*30px/.test(cc), 'curriculum buttons >= 40px');
};
```
*(3단계 차트 점선 반영 시 `P.chart` 모의 canvas 검증 1블록 추가)*
