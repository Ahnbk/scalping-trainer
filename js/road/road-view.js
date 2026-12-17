/* 기본기 로드맵 화면 (#c/road) + 문제 묶음. 세 과정 고정 문제를 결정 순서 단계로 묶어 단계마다 10문제씩.
   기록은 r-srs 하나 (과정별 퀴즈 기록과 따로). 문제 풀이 화면은 js/quiz.js 의 'road' 종류를 그대로 쓴다. */
(function (root) {
  const MT = root.MT;
  const R = MT.road;
  const RELATED = { 1: ['c-flow', 'c-day', 'c-news'], 3: ['c-spot', 'c-sort', 'c-cond', 'c-check'], 4: ['c-cases', 'c-arms', 'c-flow'], 5: ['c-check'], 6: ['c-money'] };

  let cache = null;
  function bank() { // 한 번만 만든다
    if (cache) return cache;
    const seen = new Set(), out = [];
    R.ORDER_QS.forEach((q) => out.push(Object.assign({}, q, { id: 'r:' + q.id, src: 'c', step: 0 })));
    R.EXTRA_QS.forEach((q) => { seen.add(q.q); out.push(Object.assign({}, q, { id: 'r:' + q.id, step: q.road, _i: -1 })); });
    ['c', 's', 't'].forEach((k) => (MT.courses[k] ? MT.courses[k].fullBank || MT.courses[k].bank : []).forEach((q, i) => {
      const step = R.stepOf(q);
      if (step < 0 || seen.has(q.q)) return;
      seen.add(q.q);
      out.push(Object.assign({}, q, { id: k + ':' + q.id, src: k, step: step, _i: i }));
    }));
    const pos = (q) => { const t = R.STEPS[q.step].tags.indexOf(q.tag); return t < 0 ? 99 : t; };
    out.sort((a, b) => a.step - b.step || pos(a) - pos(b) || (a.src === b.src ? (a._i || 0) - (b._i || 0) : 0));
    cache = out;
    return out;
  }
  R.bank = bank;

  const RC = R.course = {
    key: 'r-srs', base: '#c/', road: true,
    get bank() { return bank(); },
    get lessons() { return [].concat(...['s', 't', 'c'].map((k) => (MT.courses[k] ? MT.courses[k].lessons : []))); },
    get drills() { return MT.courses.c.drills; }, get drillNames() { return MT.courses.c.drillNames; }, get drillDesc() { return MT.courses.c.drillDesc; },
  };

  R.progress = function (step) {
    const st = MT.srs.load(RC.key);
    const qs = bank().filter((q) => q.step === step);
    const got = qs.filter((q) => st[q.id] && st[q.id].box >= 2).length;
    return { got: got, n: qs.length, pct: qs.length ? Math.round(got / qs.length * 100) : 0 };
  };
  R.next = function () { return R.STEPS.find((s) => R.progress(s.id).pct < 80) || null; };

  R.howBox = function (step, open) {
    const s = R.STEPS[step], h = MT.h;
    return h('details', { class: 'road-how', open: open || null }, [h('summary', null, ['🧭 ' + s.no + ' ' + s.name + ' 푸는 법 — ' + s.ask]), h('ol', null, s.how.map((x) => h('li', null, [x])))]);
  };

  MT.roadView = function (view, arg) {
    const h = MT.h;
    if (arg != null && arg !== '' && R.STEPS[+arg]) return MT.quizView(view, 'road', +arg, RC);
    const nx = R.next();
    const scenes = MT.courses.c.scenes;
    MT.put(view, h('div', { class: 'crumb' }, [h('a', { href: '#c/home' }, ['← 공통 과정'])]),
      h('h1', null, ['🧭 기본기 로드맵']),
      h('p', { class: 'muted' }, ['거래를 할지 말지는 시황이 정합니다. 세 과정 문제 ' + bank().length + '개를 실제 결정 순서로 묶었습니다 — 시황 → 로직 → 필터링 → 전략 → 실행 → 돈·멘탈. 단계마다 "푸는 법"을 먼저 보고 10문제씩 풉니다. 한 번 맞히면 빠지고, 80%를 맞히면 다음 단계로 넘어가면 됩니다.']),
      nx ? h('a', { class: 'btn big', href: '#c/road/' + nx.id }, ['이어서: ' + nx.no + ' ' + nx.name + ' 10문제 →']) : h('p', { class: 'good' }, ['✓ 모든 단계 80% 이상 — 이제 결정 사슬과 실전 훈련으로 굳히십시오.']));
    const list = h('div', { class: 'road-steps' });
    R.STEPS.forEach((s) => {
      const p = R.progress(s.id);
      const rel = (RELATED[s.id] || []).map((id) => scenes.find((d) => d.id === id)).filter(Boolean);
      MT.put(list, h('section', { class: 'road-step' + (nx && nx.id === s.id ? ' now' : '') }, [
        h('div', { class: 'rs-head' }, [h('b', null, [s.no + ' ' + s.name]), h('span', { class: 'rs-pct' }, [(p.pct >= 80 ? '✓ ' : '') + p.got + ' / ' + p.n + ' (' + p.pct + '%)'])]),
        h('div', { class: 'rs-bar', role: 'progressbar', 'aria-valuenow': p.pct, 'aria-valuemin': 0, 'aria-valuemax': 100 }, [h('i', { style: 'width:' + p.pct + '%' })]),
        h('p', { class: 'rs-ask' }, [s.ask]),
        R.howBox(s.id, false),
        h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: '#c/road/' + s.id }, [p.got >= p.n ? '복습 10문제 →' : '10문제 풀기 →'])].concat(rel.map((d) => h('a', { class: 'btn ghost small', href: '#c/train/scene/' + d.id }, [d.title.split(' (')[0]])))),
      ]));
    });
    MT.put(view, list);
  };
})(typeof window !== 'undefined' ? window : globalThis);
