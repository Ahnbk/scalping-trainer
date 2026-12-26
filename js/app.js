/* 화면 전환(#주소), 스캘핑 기록, 설명 말풍선. 메뉴 첫 화면(오늘 · 배우기 · 훈련 · 전체 기록)은 js/hub/, 책 차례는 js/book/ (v32) */
(function () {
  const MT = window.MT;
  const h = (...a) => MT.h(...a);
  const view = document.getElementById('view');
  let cleanup = null;

  // ---------- 설명 말풍선 (ⓘ) : PC는 그 자리, 휴대폰은 아래에서 올라오는 창 ----------
  const sheet = document.getElementById('sheet');
  sheet.querySelector('[data-close]').onclick = () => { sheet.hidden = true; };
  MT.tipBtn = function (text) {
    return h('button', { class: 'tip', 'aria-label': '설명 보기', onclick: (e) => {
      e.stopPropagation();
      document.querySelectorAll('.pop').forEach((x) => x.remove());
      if (window.innerWidth < 720) { sheet.querySelector('.sheet-body').textContent = text; sheet.hidden = false; return; }
      const p = h('div', { class: 'pop' }, [text, h('button', { class: 'pop-x', 'aria-label': '닫기', onclick: () => p.remove() }, ['×'])]);
      e.currentTarget.after(p);
    } }, ['ⓘ']);
  };

  function kpi(label, val, tip) {
    return h('div', { class: 'kpi' }, [h('div', { class: 'k-l' }, [label, MT.tipBtn(tip)]), h('div', { class: 'k-v' }, [val])]);
  }

  function trainRun(id, mode, extra, back, C) { // back: 정해진 돌아갈 곳(사례), 없으면 마지막에 보던 목록
    const out = MT.backTo(C || MT.courses.s, 'train');
    const box = h('div', { class: 'sim' });
    MT.put(view, box);
    const keep = extra && (extra.caseTitle || extra.variant) ? { variant: extra.variant, caseTitle: extra.caseTitle } : {};
    const start = (o) => {
      if (cleanup) cleanup();
      cleanup = MT.trainView(box, id, Object.assign({ mode: mode, onExit: () => { location.hash = back || out.href; }, exitText: back ? null : out.text, onAgain: (n) => { mode = n.mode; start(Object.assign({ showIntro: false }, keep, n)); } }, o || {}));
    };
    start(extra);
  }

  // ---------- 기록 ----------
  function stats() {
    const res = MT.store.get('results', []);
    const st = MT.srs.load();
    MT.put(view, h('h1', null, ['기록 — 스캘핑']));
    const rows = MT.scenarios.map((s) => {
      const m = res.filter((r) => r.id === s.id);
      const last = m.slice(-10);
      const avg = last.length ? Math.round(last.reduce((a, b) => a + b.score, 0) / last.length) : '—';
      const en = last.map((r) => r.react && r.react.entry).filter((x) => x != null);
      const ex = last.map((r) => r.react && r.react.exit).filter((x) => x != null);
      const mean = (a) => (a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) + '초' : '—');
      const trend = last.map((r) => r.score);
      return h('tr', null, [h('td', null, [s.title]), h('td', null, [String(m.length)]), h('td', null, [String(avg)]), h('td', null, [mean(en)]), h('td', null, [mean(ex)]), h('td', { class: 'spark' }, [trend.length ? trend.map((x) => (x >= 80 ? '●' : x >= 50 ? '◐' : '○')).join('') : '—'])]);
    });
    MT.put(view, h('h2', null, ['훈련별 (최근 10회)']), h('div', { class: 'tbl-wrap' }, [h('table', { class: 'tbl' }, [
      h('thead', null, [h('tr', null, ['훈련', '횟수', '평균', '진입 반응', '탈출 반응', '최근 (●80+ ◐50+ ○)'].map((x) => h('th', null, [x])))]),
      h('tbody', null, rows)])]));
    MT.put(view, h('p', { class: 'muted' }, ['반응 시간: 신호가 나온 뒤 버튼을 누르기까지 걸린 가상 초. 목표는 진입 2초, 탈출 1~3초 안쪽입니다.']));

    const miss = {};
    MT.quizBank.forEach((q) => { const s = st[q.id]; if (s && s.miss) miss[q.tag] = (miss[q.tag] || 0) + s.miss; });
    const weak = Object.keys(miss).sort((a, b) => miss[b] - miss[a]).slice(0, 3);
    MT.put(view, h('h2', null, ['문제 훈련']),
      h('div', { class: 'kpis' }, [
        kpi('익힌 문제', MT.srs.mastered(st) + ' / ' + MT.quizBank.length, '4칸 이상 올라간 문제(여러 번 연속으로 맞힌 문제)입니다.'),
        kpi('안 푼 문제', MT.srs.newCount(st) + '개', '아직 한 번도 나오지 않은 고정 문제 수입니다.'),
        kpi('오늘 복습', MT.srs.dueCount(st) + '개', '오늘 다시 볼 차례인 문제입니다.'),
      ]),
      weak.length ? h('p', null, ['자주 틀리는 레슨: ', ...weak.map((t) => { const L = MT.lessons.find((l) => l.id === t); return h('a', { class: 'chip', href: '#learn/' + t }, [L ? L.chapter + ' ' + L.title : t]); })]) : null,
      h('button', { class: 'btn ghost small', onclick: (e) => {
        const b = e.currentTarget;
        if (!b.dataset.arm) { b.dataset.arm = '1'; b.textContent = '정말 지웁니까? 맞춰 둔 다른 기기에서도 지워지고 되돌릴 수 없습니다 — 한 번 더 누르면 지움'; setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.textContent = '기록 모두 지우기'; } }, 5000); return; }
        ['day-log', 'srs', 'lessons', 'lessonAt', 'days', 'scene', 'pad', 'hts', 'htsTour', 'htsTourDone', 'day-run', 'day-draft', 'curLastKey', 'curActive'].forEach((k) => MT.store.remove(k));
        MT.clearResults('m'); // 리노 훈련 기록은 리노 과정의 지우기에서
        route();
      } }, ['기록 모두 지우기']));
  }

  // ---------- 주소 ----------
  // 메뉴 첫 화면은 과정과 관계없이 늘 같은 주소: #home 오늘 · #curriculum/#book/#learn/#cases 배우기 · #train(/by/종류) 훈련 · #fav · #stats 기록
  // 과정 하나의 목록은 #<과정>/learn|train|stats|home (스캘핑은 #s/…), 레슨·훈련 하나하나의 옛 주소는 그대로다
  const NAV = { home: 'home', curriculum: 'learn', book: 'learn', learn: 'learn', cases: 'learn', train: 'train', quiz: 'train', road: 'train', fav: 'fav', stats: 'stats', view: 'home', pick: 'train' };
  const setPlace = (href, text, tabs) => MT.setPlace({ href: href, text: text, tabs: tabs });
  // 위 탭(menu, on) · 과정 막대(bar) · 왼쪽 메뉴 표시를 한 번에
  function frame(nav, menu, on, bar) {
    MT.hub.tabs(menu, on);
    document.body.classList.toggle('no-course', !bar);
    document.querySelectorAll('[data-nav]').forEach((a) => { const o = a.dataset.nav === nav; a.classList.toggle('on', o); if (o) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  function hub(all) { // 과정과 관계없는 화면이면 그리고 true
    const top = all[0] || 'home', one = all.length === 1 || !all[1];
    const go = { sync: MT.sync && one, fav: one, home: one, curriculum: one, book: true, learn: one, cases: one, stats: one, train: one || all[1] === 'by' }[top];
    if (!go) return false;
    courseUI(MT.course(MT.store.get('course', 's'))); // 고른 과정은 그대로 둔다
    if (MT.curriculum && MT.curriculum.renderRibbon) MT.curriculum.renderRibbon();
    document.body.classList.remove('in-sim');
    MT.setPlace(null);
    if (top === 'sync') { frame('', null); MT.sync.view(view); }
    else if (top === 'fav') { frame('fav', null); MT.fav.view(view); }
    else if (top === 'curriculum') { frame('learn', 'learn', 'path'); setPlace('#curriculum', '커리큘럼', ['learn', 'train']); MT.curriculum.view(view); }
    else if (top === 'book') { const c = MT.book.chapter(all[1]); frame('learn', 'learn', 'book'); setPlace(c ? '#book/' + c.n : '#book', c ? '책 ' + c.n + '장' : '책 차례', ['learn', 'train']); MT.bookView(view, all[1]); }
    else if (top === 'learn') { frame('learn', 'learn', 'course'); MT.hub.learnView(view); }
    else if (top === 'cases') { frame('learn', 'learn', 'cases'); MT.caseList(view); }
    else if (top === 'train') { frame('train', null); const k = MT.hub.KINDS.find((x) => x.id === all[2]) || MT.hub.KINDS[0]; setPlace(k.href, '훈련 목록', ['train']); MT.hub.trainView(view, k.id); }
    else if (top === 'stats') { frame('stats', 'stats', 'all'); MT.hub.statsView(view); }
    else { frame('home', null); MT.hub.today(view); }
    return true;
  }
  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    document.querySelectorAll('.pop').forEach((x) => x.remove());
    sheet.hidden = true;
    view.innerHTML = '';
    const all = (location.hash || '#home').slice(1).split('/');
    if (all[0] === 'b') { location.replace('#home'); return; } // BK 과정은 v12.5에서 뺐음: 예전 주소·즐겨찾기는 오늘로
    if (all[0] === 's' && (!all[1] || all[1] === 'home')) { location.replace('#s/learn'); return; } // 스캘핑은 과정 길잡이가 따로 없다
    if (hub(all)) { window.scrollTo(0, 0); return; }
    const C = MT.courses[all[0]] || MT.courses.s;
    const parts = MT.courses[all[0]] ? all.slice(1) : all;
    const top = parts[0] || 'home', list = !parts[1];
    courseUI(C);
    if (MT.curriculum && MT.curriculum.renderRibbon) MT.curriculum.renderRibbon(); // 과정별 분기(t·h)보다 앞: 어느 과정 화면에서도 리본 갱신
    // 목록 화면에만 위 탭을 둔다. 과정 막대는 과정 안 화면 어디서나 (훈련 중에는 css가 숨김)
    if (list && (top === 'learn' || top === 'home')) frame('learn', 'learn', 'course', true);
    else if (list && top === 'train') frame('train', 'train', 'course', true);
    else if (list && top === 'stats') frame('stats', 'stats', 'course', true);
    else frame(NAV[top] || 'learn', null, null, top !== 'cases' && top !== 'road');
    if (list && top === 'train') setPlace(MT.courseHref(C, 'train'), '훈련 목록', ['train']);
    else if (list && top === 'home') setPlace(C.base + 'home', '과정 길잡이', ['learn', 'train']);
    else if (list && (top === 'learn' || top === 'stats')) MT.setPlace(null);
    document.body.classList.toggle('in-sim', (top === 'train' && !!parts[1]) || (top === 'cases' && !!parts[2]));
    const simOf = () => trainRun(parts[1], parts[2] === 'practice' ? 'practice' : 'guide', parts[3] ? { variant: decodeURIComponent(parts[3]) } : undefined, null, C);
    if (C.id === 't') { cleanup = (MT.trendRoute && MT.trendRoute(view, parts)) || null; window.scrollTo(0, 0); return; }
    if (C.id === 'h') { cleanup = (MT.setupRoute && MT.setupRoute(view, parts)) || null; window.scrollTo(0, 0); return; }
    if (C.id === 'l' || C.id === 'w' || C.id === 'c') { // 리노 · 퇴근 후 · 공통: 움직이는 훈련은 스캘핑 훈련 화면을 빌려 쓴다
      if (top === 'train' && parts[1] && parts[1] !== 'scene' && MT.scenarioById(parts[1])) simOf();
      else { const go = C.id === 'l' ? MT.leenoRoute : C.id === 'w' ? MT.nightRoute : MT.commonRoute; cleanup = (go && go(view, parts)) || null; }
      window.scrollTo(0, 0); return;
    }
    if (top === 'learn') { if (parts[1]) MT.lessonView(view, parts[1]); else MT.lessonList(view); }
    else if (top === 'train' && parts[1] === 'scene' && MT.sceneView) cleanup = MT.sceneView(view, parts[2], parts[3] === 'practice' ? 'practice' : 'guide');
    else if (top === 'train' && parts[1] === 'day' && MT.dayView) cleanup = MT.dayView(view, parts.slice(2));
    else if (top === 'train' && parts[1] === 'case' && MT.replay) { // 실전 사례 따라 하기 (js/replay)
      if (parts[3] && MT.replay.caseOf(parts[2])) trainRun('r-' + parts[2], parts[3] === 'practice' ? 'practice' : 'guide', undefined, '#train/case/' + parts[2]);
      else { document.body.classList.remove('in-sim'); MT.replay.view(view, parts[2]); }
    }
    else if (top === 'train' && parts[1] === 'decide' && MT.decide) { document.body.classList.remove('in-sim'); MT.decide.view(view, parts[2]); } // 그날의 결정 (js/decide)
    else if (top === 'train' && parts[1] === 'game' && MT.pairGameView) cleanup = MT.pairGameView(view, parts.slice(3));
    else if (top === 'train' && parts[1] === 'pad' && MT.padView) cleanup = MT.padView(view, parts[2] === 'practice' ? 'practice' : 'guide', +parts[3] || 0);
    else if (top === 'train' && parts[1] === 'hts' && MT.hts && MT.hts.view) cleanup = MT.hts.view(view, parts.slice(2));
    else if (top === 'train') { if (parts[1] && MT.scenarioById(parts[1])) simOf(); else { document.body.classList.remove('in-sim'); MT.trainListS(view); } }
    else if (top === 'cases') {
      const c = parts[1] && MT.caseById(parts[1]);
      if (c && parts[2] && c.sim) trainRun(c.sim[0], parts[2] === 'practice' ? 'practice' : 'guide', { variant: c.sim[1], caseTitle: c.title }, '#cases/' + c.id);
      else if (c) MT.caseView(view, c.id); else MT.caseList(view);
    }
    else if (top === 'quiz') MT.quizView(view, parts[1], parts[2]);
    else if (top === 'stats') stats();
    else { location.replace('#home'); return; } // 모르는 주소
    window.scrollTo(0, 0);
  }
  // ---------- 과정 막대 : 과정을 바꿔도 보던 메뉴(배우기 · 훈련 · 기록)는 그대로 ----------
  function courseUI(C) {
    const tab = NAV[(location.hash || '').slice(1).split('/')[MT.courses[(location.hash || '').slice(1).split('/')[0]] ? 1 : 0]] || 'learn';
    document.querySelectorAll('[data-course]').forEach((a) => { const D = MT.courses[a.dataset.course]; if (D) a.setAttribute('href', MT.courseHref(D, tab === 'train' || tab === 'stats' ? tab : 'learn')); });
    if (document.body.dataset.course === C.id) return; // 과정이 그대로면 다시 칠하지 않음
    MT.store.set('course', C.id);
    document.body.dataset.course = C.id;
    document.querySelectorAll('[data-course]').forEach((a) => { const on = a.dataset.course === C.id; a.classList.toggle('on', on); a.setAttribute('aria-current', on ? 'page' : 'false'); });
    const on = document.querySelector('.course-bar a.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' }); // 좁은 화면: 고른 과정이 보이게
  }
  MT.kpi = kpi;
  MT.routeAgain = function () { route(); };
  MT.twinOnce();
  window.addEventListener('hashchange', route);
  document.addEventListener('click', (e) => { if (!e.target.closest('.pop, .tip')) document.querySelectorAll('.pop').forEach((x) => x.remove()); });
  route();
})();
