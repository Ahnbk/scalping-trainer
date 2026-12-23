/* 오늘 (#home): 다음 할 것 하나 · 복습 · 오늘 해 볼 훈련 · 도구. 과정과 관계없이 늘 같은 화면 (v32) */
(function () {
  const MT = window.MT, H = MT.hub;
  const h = (...a) => MT.h(...a);

  // 오늘 해 볼 훈련 두 개: ① 하루 실전 ② 평균이 가장 낮은 훈련(80점 미만) → 없으면 커리큘럼의 다음 훈련
  H.pick = function () {
    const low = H.items().filter((i) => i.runs).map((i) => ({ i: i, s: H.score(i) })).filter((x) => x.s.n && x.s.avg < 80).sort((a, b) => a.s.avg - b.s.avg)[0];
    if (low) return { title: low.i.title, href: low.i.practice, why: '최근 평균 ' + low.s.avg + '점 — 80점을 넘길 때까지' };
    const nd = MT.curriculum && MT.curriculum.summary().nextDrill;
    return nd ? { title: nd.item.title, href: nd.ev.nextHref, why: '아직 통과하지 않은 훈련' } : null;
  };

  H.today = function (view) {
    const cur = MT.curriculum.summary(), nx = cur.nextItem || cur.nextDrill;
    const due = H.ORDER.map((id) => MT.courses[id]).filter(Boolean).map((C) => ({ C: C, n: H.due(C) })).filter((x) => x.n).sort((a, b) => b.n - a.n);
    const total = due.reduce((a, x) => a + x.n, 0), pk = H.pick();
    const bk = MT.book.CH.filter((c) => MT.book.state(c).ok).length;
    MT.put(view, h('h1', null, ['오늘']), MT.sync ? MT.sync.chip() : null,
      h('div', { class: 'kpis' }, [
        MT.kpi('연속 학습', MT.streak() + '일', '하루에 한 번이라도 레슨 · 훈련 · 문제를 하면 1일로 셉니다.'),
        MT.kpi('배우기', cur.pct + '%', '커리큘럼 ' + cur.total + '단원 가운데 ' + cur.done + '단원을 마쳤습니다.'),
        MT.kpi('책', bk + ' / ' + MT.book.CH.length + '장', '장에 이어진 레슨을 모두 마친 장의 수입니다.'),
        MT.kpi('오늘 복습', total + '문제', '여섯 과정을 더한 수입니다. 틀린 문제는 다음 날, 맞힌 문제는 1·3·7·14·30일 뒤에 다시 나옵니다.')]),
      h('section', { class: 'card td-next' }, [h('small', null, ['① 다음 할 것']), h('b', null, [nx ? nx.item.title : '배우기와 훈련을 모두 마쳤습니다']),
        nx ? h('p', { class: 'muted' }, [nx.stage.no + '단계 · ' + nx.stage.title]) : null,
        nx ? h('a', { class: 'btn big', href: nx.ev.nextHref, onclick: (e) => { e.preventDefault(); MT.curriculum.goTo(nx.ev.nextHref, nx.item.k); } }, [cur.nextItem ? (cur.done ? '이어서 배우기 →' : '배우기 시작 →') : '훈련하기 →'])
          : h('a', { class: 'btn big', href: '#train/day' }, ['하루 실전 한 판 →']),
        h('div', { class: 'td-links' }, [h('a', { href: '#curriculum' }, ['전체 순서 보기']), h('a', { href: '#book' }, ['책 차례로 배우기'])])]),
      h('section', { class: 'card td-next' }, [h('small', null, ['② 복습']), h('b', null, [total ? '오늘 볼 문제 ' + total + '개' : '오늘 복습은 없습니다 ✓']),
        total ? h('div', { class: 'c-btns' }, due.map((x, i) => h('a', { class: 'btn' + (i ? ' ghost' : ''), href: x.C.base + 'quiz/review' }, [x.C.short + ' ' + x.n + '개']))) : h('p', { class: 'muted' }, ['푼 문제가 며칠 뒤 이곳에 다시 나옵니다.'])]),
      h('section', { class: 'card td-next' }, [h('small', null, ['③ 손에 익히기']), h('b', null, ['오늘 해 볼 훈련']),
        h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: '#train/day' }, ['📅 하루 실전']), pk ? h('a', { class: 'btn ghost', href: pk.href }, [pk.title]) : null]),
        pk ? h('p', { class: 'muted' }, [pk.title + ': ' + pk.why]) : null]),
      h('h2', null, ['도구']),
      h('div', { class: 'c-btns' }, [h('a', { class: 'btn ghost', href: '#t/view' }, ['📝 트레이더 뷰 쓰기']), MT.termIndex ? h('button', { type: 'button', class: 'btn ghost', onclick: () => MT.termIndex('s') }, ['📚 용어 사전']) : null, h('a', { class: 'btn ghost', href: '#h/pick' }, ['🧩 내 화면 배치'])]),
      MT.marketCard ? MT.marketCard(h, false) : null,
      h('details', { class: 'card' }, [h('summary', null, [h('b', null, ['이렇게 공부합니다'])]), h('ol', { class: 'steps' }, [
        h('li', null, [h('b', null, ['배우기']), ' — "순서대로"를 따라 카드를 읽고 끝의 확인 문제를 풉니다. 책을 옆에 두고 볼 때는 "책 차례"가 편합니다.']),
        h('li', null, [h('b', null, ['훈련 · 가이드']), ' — 어디를 보고 무엇을 누르는지 멈춰 가며 따라 합니다.']),
        h('li', null, [h('b', null, ['훈련 · 실전 연습']), ' — 멈추지 않습니다. 매번 상황이 바뀌니 80점을 넘을 때까지 반복합니다.']),
        h('li', null, [h('b', null, ['복습']), ' — 푼 문제는 며칠 뒤 이 화면 ②에 다시 나옵니다.'])])]),
      MT.installCard ? MT.installCard(h) : null,
      h('p', { class: 'muted small' }, ['시세 · 종목 · 체결은 학습용으로 만든 가상 자료입니다. 실제 종목이 나오는 사례는 지난 기록입니다. 투자 권유가 아닙니다.']));
  };
})();
