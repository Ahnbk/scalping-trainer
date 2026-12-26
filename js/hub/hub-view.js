/* 메뉴 화면 (v32): 위 탭 · 훈련(기법별) · 과정별 배우기 · 전체 기록 · 문제. 묶음표는 js/hub/hub-data.js, 오늘 화면은 js/hub/today.js */
(function () {
  const MT = window.MT, H = MT.hub;
  const h = (...a) => MT.h(...a);
  const href = (C, tab) => MT.courseHref(C, tab);
  const courses = () => H.ORDER.map((id) => MT.courses[id]).filter(Boolean);
  const ICON = { c: '🧭', s: '⚡', t: '📈', h: '🖥', l: '🎯', w: '🌙' };
  const WHAT = {
    c: '시황 · 금지 규칙 · 종목 자격 · 돈. 어떤 매매를 하든 먼저 배웁니다.', s: '짝꿍 · 돌파 · 상따 · 낙주 · 종가 · 시가. 장중에 화면을 볼 수 있을 때.',
    t: '큰 종목을 정한 값에 사서 다음 날까지. 하루 한 시간이면 됩니다.', h: '어떤 창을 띄우고 어떻게 설정하나.', l: '넥스트장이 생기기 전의 옛 방식. 필수 순서에는 없고, 궁금할 때 봅니다.', w: '낮에 일하는 사람의 저녁 7~8시 종가 베팅.' };

  // ---------- 위 탭 ----------
  const TABS = {
    learn: [['path', '순서대로', '#curriculum'], ['book', '책 차례', '#book'], ['course', '과정별', '#learn'], ['cases', '사례 읽기', '#cases']],
    train: H.KINDS.map((k) => [k.id, k.name, k.href]),
    stats: [['all', '전체 한눈에', '#stats'], ['course', '과정별', '#s/stats']],
  };
  H.tabs = function (menu, on) {
    const bar = document.getElementById('subbar'); if (!bar) return;
    const list = TABS[menu]; bar.hidden = !list; bar.replaceChildren();
    if (!list) return;
    bar.setAttribute('aria-label', menu === 'learn' ? '배우는 순서 고르기' : menu === 'train' ? '훈련 종류 고르기' : '기록 고르기');
    list.forEach((t) => bar.append(h('a', { class: 'sub-a' + (t[0] === on ? ' on' : ''), href: menu === 'stats' && t[0] === 'course' ? href(MT.course(MT.store.get('course', 's')), 'stats') : t[2], 'aria-current': t[0] === on ? 'page' : null }, [t[1]])));
    const o = bar.querySelector('.on'); if (o && o.scrollIntoView) o.scrollIntoView({ block: 'nearest', inline: 'center' }); // 좁은 화면: 고른 탭이 보이게
  };

  // ---------- 훈련 ----------
  function meta(i) {
    if (i.kind !== 'go') { const s = H.score(i); return s.n ? '실전 ' + s.n + '회 · 최고 ' + s.best + '점 · 최근 평균 ' + s.avg + '점' : '아직 안 해 봤습니다'; }
    if (i.rec === 'day') { const g = MT.day.load(), l = g.days[g.days.length - 1]; return l ? (g.level || 1) + '단계 · 최근 ' + l.parts.sum + '점 · 모두 ' + g.days.length + '일' : '아직 안 해 봤습니다'; }
    if (i.rec === 'l-day') { const d = MT.leenoDay ? MT.leenoDay.load().days : [], l = d[d.length - 1]; return l ? '최근 ' + l.parts.sum + '점 · 모두 ' + d.length + '회' : '아직 안 해 봤습니다'; }
    if (i.rec === 'cases') return Object.keys(MT.store.get('cases', {})).length + ' / ' + MT.cases.length + '개 읽음';
    if (i.rec === 'decide') { const D = MT.decide, n = (a) => a.filter((c) => D.record(c)).length + ' / ' + a.length + '편'; return n(D.cases) + ' 해 봄 · 별도 사례 ' + n(D.extra); }
    if (i.rec === 'replay') { const r = MT.store.get('results', []); return MT.replay.cases.filter((c) => r.some((x) => x.id === 'r-' + c.id)).length + ' / ' + MT.replay.cases.length + '편 해 봄'; }
    if (i.rec) { const p = i.rec.split(':'), m = MT.store.get(p[0], []).filter((r) => (!p[1] || r.id === p[1]) && r.score != null); return m.length ? '실전 ' + m.length + '회 · 최고 ' + Math.max(...m.map((r) => r.score)) + '점' : '아직 안 해 봤습니다'; }
    return null;
  }
  function card(i) {
    const m = meta(i), sim = i.kind === 'sim', d = i.d;
    let more = null;
    if (d) { // 자세한 설명 · 상황 고르기는 펼칠 때만 만든다 (첫 화면을 빠르게)
      more = h('details', { class: 'hb-more' }, [h('summary', null, [sim && d.variants && d.variants.length > 1 ? '설명 · 상황 고르기 (' + d.variants.length + ')' : '설명'])]);
      more.addEventListener('toggle', () => { if (!more.open || more.dataset.on) return; more.dataset.on = '1';
        MT.put(more, h('p', null, [d.summary || d.intro]), (d.sees || (MT.SEES && sim && MT.SEES[d.id])) ? h('p', { class: 'c-sees' }, [h('b', null, ['보는 화면 ']), d.sees || MT.SEES[d.id]]) : null,
          sim && d.variants && d.variants.length > 1 ? MT.variantPicker(d, MT.store.get('results', []).filter((r) => r.id === d.id), i.C.base) : null); });
    }
    return h('div', { class: 'card hb-card' }, [
      h('div', { class: 'c-top' }, [h('b', null, [i.title]), i.C ? h('span', { class: 'tag' }, [ICON[i.C.id] + ' ' + i.C.short + (i.C.ref ? ' · 참고' : '')]) : null]),
      h('p', { class: 'hb-diff' }, [i.diff]),
      m ? h('div', { class: 'c-meta' }, [m]) : null,
      i.practice ? h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: i.guide }, ['가이드']), h('a', { class: 'btn ghost', href: i.practice }, ['실전 연습'])])
        : h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: i.guide }, ['열기 →'])]),
      more]);
  }
  H.trainView = function (view, id) {
    const K = H.KINDS.find((k) => k.id === id) || H.KINDS[0];
    H.tabs('train', K.id);
    MT.put(view, h('h1', null, ['훈련 — ' + K.name]), h('p', { class: 'muted' }, [K.lead]));
    if (K.id === 'quiz') return quizHub(view);
    if (K.id === 'course') return MT.put(view, h('div', { class: 'cards' }, courses().map((C) => h('a', { class: 'card hb-course', href: href(C, 'train') }, [h('b', null, [ICON[C.id] + ' ' + C.name]), h('p', null, [WHAT[C.id]]), h('span', { class: 'hb-go' }, ['훈련 목록 →'])]))));
    if (K.groups.length > 4) MT.put(view, h('div', { class: 'hb-jump', role: 'group', 'aria-label': '기법으로 바로 가기' }, K.groups.map((g, n) => h('button', { type: 'button', class: 'chip', onclick: () => { const t = document.getElementById('hb-' + n); if (t) t.scrollIntoView({ block: 'start' }); } }, [g.t]))));
    K.groups.forEach((g, n) => MT.put(view, h('h2', { class: 'hb-h', id: 'hb-' + n }, [g.t, h('small', null, [g.d])]), h('div', { class: 'cards' }, g.items.map(H.item).filter(Boolean).map(card))));
    if (K.vary) MT.put(view, h('h2', { class: 'hb-h' }, ['훈련 설정']), MT.varyPicker());
    return null;
  };

  // ---------- 문제 ----------
  H.due = (C) => MT.srs.dueCount(MT.srs.load(C.key), C.bank);
  function quizHub(view) {
    MT.put(view, h('div', { class: 'cards' }, courses().map((C) => {
      const st = MT.srs.load(C.key), bank = C.bank, due = MT.srs.dueCount(st, bank), left = bank.filter((x) => !st[x.id] || st[x.id].box < 2).length;
      return h('div', { class: 'card hb-card' }, [
        h('div', { class: 'c-top' }, [h('b', null, [ICON[C.id] + ' ' + C.name]), h('span', { class: 'tag' }, ['문제 ' + bank.length])]),
        h('div', { class: 'c-meta' }, ['복습 차례 ' + due + '개 · 아직 못 맞힌 문제 ' + left + '개']),
        h('div', { class: 'c-btns' }, [
          due ? h('a', { class: 'btn', href: C.base + 'quiz/review' }, ['복습 ' + due + '개']) : null,
          left ? h('a', { class: due ? 'btn ghost' : 'btn', href: C.base + 'quiz/path' }, ['남은 문제 10개']) : null,
          h('a', { class: 'btn ghost', href: C.base + 'quiz/drill' }, ['계산']), h('a', { class: 'btn ghost', href: C.base + 'quiz' }, ['전체 메뉴'])])]);
    })));
    MT.put(view, h('h2', { class: 'hb-h' }, ['과정을 섞어서']), h('div', { class: 'cards' }, [
      h('a', { class: 'card hb-course', href: '#c/road' }, [h('b', null, ['🧭 결정 순서대로 풀기']), h('p', null, ['공통 · 스캘핑 · 추세 문제를 시황 → 종목 → 돈 → 실행 순서로 섞어 풉니다. (기본기 로드맵)']), h('span', { class: 'hb-go' }, ['열기 →'])]),
      h('a', { class: 'card hb-course', href: '#quiz/mental' }, [h('b', null, ['⏱ 암산 드릴']), h('p', null, ['가격 × 수량, 수익률, 호가 비율을 시간 안에 셈합니다.']), h('span', { class: 'hb-go' }, ['열기 →'])])]));
    return null;
  }

  // ---------- 배우기 · 과정별 ----------
  H.learnView = function (view) {
    MT.put(view, h('h1', null, ['배우기 — 과정별']), h('p', { class: 'muted' }, ['한 과정만 골라 처음부터 끝까지 읽을 때 씁니다. 무엇부터 할지 모르겠으면 위의 "순서대로"를 따라가십시오.']));
    MT.put(view, h('div', { class: 'cards' }, courses().map((C) => {
      const ls = MT.store.get(C.key + 'lessons', {}), n = C.lessons.filter((l) => ls[l.id]).length, rs = MT.lessonResume(C);
      return h('div', { class: 'card hb-card' }, [
        h('div', { class: 'c-top' }, [h('b', null, [ICON[C.id] + ' ' + C.name]), h('span', { class: 'tag' }, [n + ' / ' + C.lessons.length])]),
        h('div', { class: 'hb-bar', role: 'img', 'aria-label': '레슨 ' + n + ' / ' + C.lessons.length }, [h('i', { style: 'width:' + Math.round(n / Math.max(1, C.lessons.length) * 100) + '%' })]),
        h('p', null, [WHAT[C.id]]),
        h('div', { class: 'c-btns' }, [
          rs ? h('a', { class: 'btn', href: rs.href }, [n || rs.reading ? '이어서 배우기' : '첫 레슨']) : h('span', { class: 'hb-ok' }, ['✓ 모두 마침']),
          h('a', { class: 'btn ghost', href: href(C, 'learn') }, ['레슨 목록']),
          C.id === 's' ? null : h('a', { class: 'btn ghost', href: C.base + 'home' }, ['과정 길잡이'])]),
        rs ? h('div', { class: 'c-meta' }, [rs.lesson.title]) : null]);
    })));
  };

  // ---------- 기록 · 전체 ----------
  const sortC = {}, sortT = {}; // 다시 그려도 정렬 유지
  H.statsView = function (view) {
    const all = H.items().filter((i) => i.runs).map((i) => Object.assign({ i: i }, H.score(i)));
    const played = all.filter((x) => x.n), pct = (v) => v + '점';
    const cs = courses().map((C) => { const ls = MT.store.get(C.key + 'lessons', {}), st = MT.srs.load(C.key), mine = played.filter((x) => x.i.C === C);
      return { C: C, name: ICON[C.id] + ' ' + C.short, l: C.lessons.filter((x) => ls[x.id]).length, lt: C.lessons.length, q: MT.srs.mastered(st, C.bank), qt: C.bank.length, due: MT.srs.dueCount(st, C.bank), avg: mine.length ? Math.round(mine.reduce((a, x) => a + x.avg, 0) / mine.length) : null }; });
    const sum = (k) => cs.reduce((a, x) => a + x[k], 0);
    const bk = MT.book.CH.filter((c) => MT.book.state(c).ok).length;
    MT.put(view, h('h1', null, ['기록 — 전체']), MT.sync ? MT.sync.chip() : null,
      h('div', { class: 'kpis' }, [
        MT.kpi('연속 학습', MT.streak() + '일', '하루에 한 번이라도 레슨 · 훈련 · 문제를 하면 1일로 셉니다.'),
        MT.kpi('책', bk + ' / ' + MT.book.CH.length + '장', '장에 이어진 레슨을 모두 마친 장의 수입니다.'),
        MT.kpi('레슨', sum('l') + ' / ' + sum('lt'), '확인 문제까지 푼 레슨 수입니다. 여섯 과정을 모두 더했습니다.'),
        MT.kpi('익힌 문제', sum('q') + ' / ' + sum('qt'), '여러 번 이어서 맞힌 문제 수입니다.'),
        MT.kpi('해 본 훈련', played.length + ' / ' + all.length, '실전 연습을 한 번이라도 끝낸 훈련 수입니다.')]),
      h('h2', null, ['과정별']),
      MT.sceneTable([{ k: 'name', t: '과정' }, { k: 'l', t: '레슨', num: true, fmt: (v, r) => v + ' / ' + r.lt }, { k: 'q', t: '익힌 문제', num: true, fmt: (v, r) => v + ' / ' + r.qt }, { k: 'due', t: '오늘 복습', num: true }, { k: 'avg', t: '훈련 평균', num: true, fmt: pct }], cs, { caption: '머리글을 누르면 정렬', sort: sortC }),
      h('h2', null, ['훈련별 (실전 최근 10회)']));
    const weak = played.filter((x) => x.avg < 80).sort((a, b) => a.avg - b.avg).slice(0, 3);
    if (weak.length) MT.put(view, h('p', null, ['다시 해 볼 훈련: ', ...weak.map((x) => h('a', { class: 'chip', href: x.i.practice }, [x.i.title + ' ' + x.avg + '점']))]));
    MT.put(view, played.length ? MT.sceneTable([{ k: 'name', t: '훈련' }, { k: 'g', t: '기법' }, { k: 'c', t: '과정' }, { k: 'n', t: '횟수', num: true }, { k: 'avg', t: '평균', num: true, fmt: pct }, { k: 'best', t: '최고', num: true, fmt: pct }],
      played.map((x) => ({ name: x.i.title, g: x.i.group, c: x.i.C.short, n: x.n, avg: x.avg, best: x.best })), { caption: '머리글을 누르면 정렬', sort: sortT }) : h('p', { class: 'muted' }, ['아직 실전 연습 기록이 없습니다.']));
    if (MT.day && MT.day.statsBox) MT.put(view, h('h2', null, ['📅 하루 실전']), MT.day.statsBox());
    MT.put(view, h('p', { class: 'muted small' }, ['반응 시간, 자주 틀리는 레슨, 기록 지우기는 위의 "과정별"에 있습니다.']));
  };
})();
