/* 공통 과정 (시황·금기) — 세 번째 과정. 주소 #c/..., 저장 키 'c-'.
   배우기·퀴즈·장면 훈련 화면은 다른 과정과 같은 것을 과정 값만 바꿔 쓴다. 실전 훈련은 스캘핑 훈련 화면을 #c/train/<id> 로 연다.
   첫 화면: 0~6단계 길(단계마다 ✓ 레슨 · 퀴즈 80% · 판별 90점) · 오늘의 10분 · 자주 어기는 규칙 3개. */
(function (root) {
  const MT = root.MT;
  const X = MT.cc;
  const h = (...a) => MT.h(...a);
  const B = '#c/';
  const sceneList = () => X.drills.concat(MT.common ? [MT.common.drill] : []);
  const C = MT.courses.c = { id: 'c', name: '공통 과정 (시황·금기)', short: '공통', brand: '공통 과정', base: B, key: 'c-', book: '통합본', mental: false, simBase: B,
    get lessons() { return X.lessons; }, get bank() { return MT.trainBank(X.quizBank, (q) => /^cr-/.test(q.id) || q.opts.join() === [X.KIND.do, X.KIND.no, X.KIND.cond].join()); }, get fullBank() { return X.quizBank; }, get drills() { return X.calc; }, get drillNames() { return X.calcNames; }, get scenes() { return sceneList(); },
    drillDesc: '규칙 종류(✅⛔⚠️), 조건 판정, 프로그램 비중, 손실 역산 비중, 출금 7:1:1. 매번 숫자가 바뀝니다.' };

  // 단계: [이름, 레슨 id들, 장면 훈련 id들, 실전 훈련 id들]
  const STAGES = [
    ['0단계 방향 잡기', ['C20', 'C21'], [], []],
    ['1단계 하지 말 것', ['C1', 'C2', 'C3', 'C4'], ['c-sort', 'c-spot', 'c-cond'], ['tempt']],
    ['2단계 시황 3단계', ['C5', 'C6', 'C7', 'C8', 'C15', 'C16', 'C17', 'C18', 'C19'], ['c-day', 'c-news', 'c-event', 'c-live', 'c-flow'], []],
    ['3단계 종목 자격 · 10초 체크', ['C9', 'C22'], ['c-check', 'x-common'], []],
    ['4단계 돈 · 멘탈 · 복기', ['C10', 'C11', 'C12'], ['c-money'], []],
    ['5단계 사례 18선 · 4대 한계', ['C13'], ['c-cases'], []],
    ['6단계 무기 더하기', ['C14', 'C23', 'C24'], ['c-arms'], ['rebreak', 'pair-vi']],
  ];
  C.STAGES = STAGES;
  const sceneRes = () => MT.store.get('c-scene', []);
  const best = (id) => { const m = sceneRes().filter((x) => x.id === id); return m.length ? Math.max(...m.map((x) => x.score)) : null; };
  const simBest = (id) => { const m = MT.store.get('results', []).filter((x) => x.id === id && x.mode === 'practice'); return m.length ? Math.max(...m.map((x) => x.score)) : null; };
  function quizPct(ids) {
    const st = MT.srs.load(C.key), qs = C.bank.filter((q) => ids.includes(q.tag));
    const seen = qs.filter((q) => st[q.id]);
    if (!qs.length) return null;
    return seen.length < qs.length ? null : Math.round(qs.filter((q) => st[q.id] && (st[q.id].box || 0) >= 2).length / qs.length * 100);
  }
  function stageState(s) {
    const ls = MT.store.get('c-lessons', {});
    const lessons = s[1].every((id) => ls[id]);
    const qp = quizPct(s[1]);
    const scenes = s[2].every((id) => (best(id) || 0) >= 90);
    const sims = s[3].every((id) => (simBest(id) || 0) >= 90);
    return { lessons: lessons, quiz: qp != null && qp >= 80, qp: qp, scenes: scenes, sims: sims, done: qp != null && qp >= 80 && scenes && sims }; // 레슨 읽기는 선택 (문제 풀이 중심)
  }
  C.stageState = stageState;
  const title = (id) => { const d = sceneList().find((x) => x.id === id); return d ? d.title : id; };
  const simTitle = (id) => { const s = MT.scenarioById(id); return s ? s.title : id; };
  const ck = (b) => (b ? '✓' : '○');

  // 다음 할 것 하나
  function nextStep() {
    for (const s of STAGES) {
      const st = stageState(s);
      if (st.done) continue;
      if (!st.quiz) return [B + 'quiz/path', '남은 문제 — ' + s[0] + ' (10문제씩, 답 뒤에 해설·지식)'];
      const sc = s[2].find((id) => (best(id) || 0) < 90); if (sc) return [B + 'train/scene/' + sc + (best(sc) == null ? '' : '/practice'), '판별 훈련: ' + title(sc) + (best(sc) == null ? ' (가이드)' : ' (실전 90점 목표)')];
      const sm = s[3].find((id) => (simBest(id) || 0) < 90); if (sm) return [B + 'train/' + sm + '/practice', '실전 훈련: ' + simTitle(sm) + ' (90점 목표)'];
    }
    return [B + 'train/scene/c-day/practice', '모든 단계 통과! 매일 시황 판정 1판'];
  }

  // 자주 어기는 규칙: 판별 훈련 틀림 + 유혹 훈련에서 산 판 (최근 200건)
  function weak() {
    const cnt = {};
    MT.store.get('c-weak', []).forEach((x) => { if (!x[1]) cnt[x[0]] = (cnt[x[0]] || 0) + 1; });
    MT.store.get('results', []).forEach((x) => { if (x.id === 'tempt' && x.score < 100 && MT.temptRule[x.v]) cnt[MT.temptRule[x.v]] = (cnt[MT.temptRule[x.v]] || 0) + 1; });
    return Object.keys(cnt).filter((id) => X.rule(id)).sort((a, b) => cnt[b] - cnt[a]).slice(0, 3).map((id) => [X.rule(id), cnt[id]]);
  }
  C.weak = weak;

  function home(view) {
    const st = MT.srs.load(C.key), due = MT.srs.dueCount(st, C.bank);
    const nx = nextStep(), wk = weak();
    const path = h('ol', { class: 'cc-path' }, STAGES.map((s, i) => {
      const x = stageState(s);
      return h('li', { class: x.done ? 'done' : '' }, [
        h('b', null, [(x.done ? '✓ ' : '') + s[0]]),
        h('span', { class: 'cc-ck' }, [ck(x.quiz) + ' 문제 80%' + (x.qp != null ? ' ' + x.qp + '%' : '') + ' · ' + ck(x.scenes) + ' 판별 90점' + (s[3].length ? ' · ' + ck(x.sims) + ' 실전 90점' : '')]),
        h('span', { class: 'cc-links' }, s[1].map((id) => h('a', { class: 'chip', href: B + 'learn/' + id }, [id])).concat(s[2].map((id) => h('a', { class: 'chip', href: B + 'train/scene/' + id }, [title(id)])), s[3].map((id) => h('a', { class: 'chip', href: B + 'train/' + id + '/guide' }, ['▶ ' + simTitle(id)])))),
      ]);
    }));
    MT.put(view,
      h('h1', null, ['공통 과정 — 시황·금기 체화']),
      h('p', { class: 'muted' }, ['스캘핑이든 대형주 추세든 먼저 몸에 익혀야 하는 것: 하지 말 것, 시황 3단계, 종목 자격, 돈·멘탈. 문제부터 풉니다 — 답을 고르면 바로 정답·해설과 "알아야 할 지식" 카드가 펼쳐집니다. 단계마다 문제 → 판별 훈련 → 실전 훈련 순이고, 레슨은 필요할 때만 읽습니다. 통과 기준은 원칙 성적표처럼 90점입니다.']),
      MT.road ? h('a', { class: 'btn big', href: B + 'road' }, ['🧭 기본기 로드맵 — 시황부터 결정 순서대로 문제 풀기 →']) : null,
      h('a', { class: 'btn big ghost', href: nx[0] }, ['다음 할 것: ' + nx[1] + ' →']), ((r) => (r && r.reading ? h('a', { class: 'btn big ghost', href: r.href }, [r.text]) : null))(MT.lessonResume(C)),
      h('div', { class: 'card cc-today' }, [h('b', null, ['오늘의 10분']), h('ol', null, [
        h('li', null, [h('a', { href: B + 'quiz/path' }, ['남은 문제 10문제'])]),
        h('li', null, [due ? h('a', { href: B + 'quiz/review' }, ['복습 ' + due + '개']) : '복습 — 오늘은 없음 ✓']),
        h('li', null, [h('a', { href: B + 'train/scene/c-sort/practice' }, ['하지 말 것 구분 1세트 (10장)'])]),
        h('li', null, [h('a', { href: B + 'train/scene/c-day/practice' }, ['오늘 시황 판정 1판'])]),
      ])]),
      h('div', { class: 'card' }, [h('b', null, ['자주 어기는 규칙']), wk.length
        ? h('ol', { class: 'cc-weak' }, wk.map((w) => h('li', null, [X.say(w[0]) + ' — ' + w[1] + '번 어김', h('small', null, [w[0].why])])))
        : h('p', { class: 'muted small' }, ['아직 기록이 없습니다. 판별 훈련에서 틀린 규칙과 유혹 훈련에서 산 판이 여기에 모입니다.'])]),
      h('h2', null, ['단계 길 (0~6단계)']), path,
      h('p', { class: 'muted small' }, ['이 과정의 숫자·종목은 학습용 가상 자료이고, 사례는 책 내용입니다. 투자 권유가 아닙니다.']));
  }

  function trainList(view) {
    const g = h('div', { class: 'cards' });
    STAGES.forEach((s) => {
      s[2].forEach((id) => {
        const d = sceneList().find((x) => x.id === id); if (!d) return;
        const m = sceneRes().filter((x) => x.id === id);
        MT.put(g, h('div', { class: 'card' }, [
          h('div', { class: 'c-top' }, [h('b', null, [d.title]), h('span', { class: 'tag' }, [s[0].split(' ')[0]])]),
          h('p', null, [d.intro]), h('p', { class: 'c-sees' }, [h('b', null, ['보는 화면 ']), d.sees]),
          h('div', { class: 'c-meta' }, [m.length ? '실전 ' + m.length + '회 · 최고 ' + best(id) + '점' : '아직 안 해 봤습니다']),
          h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: B + 'train/scene/' + id }, ['가이드 모드']), h('a', { class: 'btn ghost', href: B + 'train/scene/' + id + '/practice' }, ['실전 연습'])]),
        ]));
      });
      s[3].forEach((id) => {
        const sc = MT.scenarioById(id); if (!sc) return;
        const b = simBest(id);
        MT.put(g, h('div', { class: 'card' }, [
          h('div', { class: 'c-top' }, [h('b', null, ['▶ ' + sc.title]), h('span', { class: 'tag' }, [s[0].split(' ')[0] + ' · 실전'])]),
          h('p', null, [sc.summary]),
          h('div', { class: 'c-meta' }, [b == null ? '아직 안 해 봤습니다' : '실전 최고 ' + b + '점']),
          h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: B + 'train/' + id + '/guide' }, ['가이드 모드']), h('a', { class: 'btn ghost', href: B + 'train/' + id + '/practice' }, ['실전 연습'])]),
        ]));
      });
    });
    MT.put(view, h('h1', null, ['훈련 — 공통 과정']), MT.quizCard ? MT.quizCard(C) : null, h('p', { class: 'muted' }, ['판별 훈련은 멈춘 화면 한 장마다 하나를 고릅니다. ▶ 실전 훈련은 화면이 움직이는 중에 판단합니다.']), g);
  }

  function stats(view) {
    const st = MT.srs.load(C.key);
    const rows = sceneList().map((d) => { const m = sceneRes().filter((x) => x.id === d.id), last = m.slice(-10).map((x) => x.score);
      return { name: d.title, n: m.length, avg: last.length ? Math.round(last.reduce((a, b) => a + b, 0) / last.length) : null, best: best(d.id) }; });
    const wk = weak();
    MT.put(view, h('h1', null, ['기록 — 공통 과정']),
      h('div', { class: 'kpis' }, [
        MT.kpi('레슨 완료', C.lessons.filter((l) => MT.store.get('c-lessons', {})[l.id]).length + ' / ' + C.lessons.length, '확인 문제까지 푼 레슨 수입니다.'),
        MT.kpi('익힌 문제', MT.srs.mastered(st, C.bank) + ' / ' + C.bank.length, '4칸 이상 올라간 문제입니다.'),
        MT.kpi('단계 통과', STAGES.filter((s) => stageState(s).done).length + ' / ' + STAGES.length, '문제 80% · 판별 90점 · 실전 90점을 모두 넘은 단계 수입니다 (레슨 읽기는 선택).'),
      ]),
      h('h2', null, ['판별 훈련 (실전 최근 10회)']),
      MT.sceneTable([{ k: 'name', t: '훈련', nosort: true }, { k: 'n', t: '횟수', num: true }, { k: 'avg', t: '평균', num: true, fmt: (v) => v + '점' }, { k: 'best', t: '최고', num: true, fmt: (v) => v + '점' }], rows, { caption: '머리글을 누르면 정렬' }),
      h('h2', null, ['자주 어기는 규칙']),
      wk.length ? MT.sceneTable([{ k: 'r', t: '규칙', nosort: true }, { k: 'k', t: '종류' }, { k: 'n', t: '횟수', num: true }], wk.map((w) => ({ r: X.say(w[0]), k: X.FAM[w[0].fam], n: w[1] })), { caption: '틀린 판별 + 유혹 훈련에서 산 판' }) : h('p', { class: 'muted' }, ['아직 없습니다.']),
      h('button', { class: 'btn ghost small', type: 'button', onclick: (e) => {
        const b = e.currentTarget;
        if (!b.dataset.arm) { b.dataset.arm = '1'; b.textContent = '정말 지웁니까? 맞춰 둔 다른 기기에서도 지워지고 되돌릴 수 없습니다 — 한 번 더 누르면 지움'; setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.textContent = '이 과정 기록 지우기'; } }, 5000); return; }
        ['c-scene', 'c-srs', 'c-lessons', 'c-lessonAt', 'c-weak'].forEach((k) => MT.store.remove(k)); MT.routeAgain();
      } }, ['이 과정 기록 지우기']));
  }

  MT.commonRoute = function (view, parts) {
    const top = parts[0] || 'home';
    if (top === 'learn') { if (parts[1]) MT.lessonView(view, parts[1], C); else MT.lessonList(view, C); }
    else if (top === 'train' && parts[1] === 'scene') return MT.sceneView(view, parts[2], parts[3] === 'practice' ? 'practice' : 'guide', C);
    else if (top === 'train') trainList(view);
    else if (top === 'quiz') MT.quizView(view, parts[1], parts[2], C);
    else if (top === 'stats') stats(view);
    else if (top === 'road' && MT.roadView) MT.roadView(view, parts[1]);
    else home(view);
    return null;
  };
})(typeof window !== 'undefined' ? window : globalThis);
