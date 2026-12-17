/* 퀴즈: 오늘 복습(반복 학습), 계산·판단 문제(무한), 레슨별, 틀린 문제 */
(function () {
  const MT = window.MT;
  const h = (...a) => MT.h(...a);
  const SESSION = 10;

  function shuffleQ(q, r) {
    const idx = q.opts.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return Object.assign({}, q, { opts: idx.map((i) => q.opts[i]), a: idx.indexOf(q.a) });
  }

  // 훈련 탭 맨 위 카드: 복습 · 남은 문제 · 계산 (퀴즈 탭을 훈련으로 합침, docs/quiz_merge_plan.md)
  MT.quizCard = function (C) {
    const st = MT.srs.load(C.key), bank = C.bank, B = C.base;
    const due = MT.srs.dueCount(st, bank), left = bank.filter((x) => !st[x.id] || st[x.id].box < 2).length;
    return h('div', { class: 'card q-train' }, [
      h('b', null, ['📝 문제 훈련', MT.tipBtn ? MT.tipBtn('레슨의 "바로 확인"에서 맞힌 문제는 다시 내지 않습니다. 맞힌 문제는 1·3·7·14·30일 뒤 복습으로, 틀린 문제는 바로 다음에 다시 나옵니다. 화면을 보고 고르는 판단 문제는 아래 훈련에 있습니다.') : null]),
      h('p', null, ['복습 차례 ' + due + '개 · 아직 못 맞힌 문제 ' + left + '개']),
      h('div', { class: 'c-btns' }, [
        due ? h('a', { class: 'btn', href: B + 'quiz/review' }, ['복습 ' + due + '개 →']) : null,
        left ? h('a', { class: due ? 'btn ghost' : 'btn', href: B + 'quiz/path' }, ['남은 문제 10개 →']) : null,
        h('a', { class: 'btn ghost', href: B + 'quiz/drill' }, ['계산 문제 →']),
        h('a', { class: 'btn ghost', href: B + 'quiz' }, ['틀린 문제 · 레슨별 →']),
      ]),
    ]);
  };
  function menu(view, C) {
    const st = MT.srs.load(C.key);
    const due = MT.srs.dueCount(st, C.bank), fresh = MT.srs.newCount(st, C.bank);
    MT.put(view, h('div', { class: 'crumb' }, [h('a', { href: C.base + 'train' }, ['← 훈련'])]), h('h1', null, ['📝 문제 훈련']), h('p', { class: 'muted' }, ['레슨 "바로 확인"에서 맞힌 문제는 여기서 다시 내지 않습니다. 맞힌 문제는 1·3·7·14·30일 뒤에, 틀린 문제는 바로 다음에 다시 나옵니다. 하루 10문제씩이면 충분합니다.']));
    const pathLeft = C.bank.filter((x) => !st[x.id] || st[x.id].box < 2).length;
    MT.put(view, h('div', { class: 'card q-path' }, [h('b', null, ['📘 남은 문제 (추천)']),
      h('p', null, ['레슨을 먼저 읽지 않아도 됩니다. 레슨 순서대로 10문제씩 풀고, 답을 고르면 바로 정답·해설과 "알아야 할 지식" 카드가 펼쳐집니다. 남은 문제 ' + pathLeft + ' / ' + C.bank.length + '개 (한 번 맞히면 빠지고, 틀리면 다시 나옵니다).']),
      h('a', { class: 'btn big', href: C.base + 'quiz/path' }, [pathLeft ? '이어서 10문제 →' : '모두 맞혔습니다 — 복습하기 →'])]));
    MT.put(view, h('div', { class: 'cards' }, [
      h('div', { class: 'card' }, [h('b', null, ['오늘 복습']), h('p', null, ['복습 차례 ' + due + '개 + 새 문제 ' + Math.min(fresh, Math.max(0, SESSION - due)) + '개']), h('a', { class: 'btn', href: C.base + 'quiz/review' }, ['시작 →'])]),
      h('div', { class: 'card' }, [h('b', null, ['계산·판단 문제 (무한)']), h('p', null, [C.drillDesc]), h('a', { class: 'btn', href: C.base + 'quiz/drill' }, ['시작 →'])]),
      !C.mental ? null : h('div', { class: 'card' }, [h('b', null, ['암산 드릴 (시간 재기)']), h('p', null, ['가격 × 수량, 안전 한도, 수익률, 호가 비율, 프로그램 %, 상한가 가격 등을 어림으로. 문제마다 초를 잽니다.']), h('a', { class: 'btn', href: '#quiz/mental' }, ['시작 →'])]),
      h('div', { class: 'card' }, [h('b', null, ['틀린 문제만']), h('p', null, ['한 번이라도 틀린 문제를 다시 풉니다.']), h('a', { class: 'btn', href: C.base + 'quiz/miss' }, ['시작 →'])]),
    ]));
    MT.put(view, h('h2', null, ['레슨별']));
    MT.put(view, h('div', { class: 'chips' }, C.lessons.filter((L) => C.bank.some((q) => q.tag === L.id)).map((L) => h('a', { class: 'chip', href: C.base + 'quiz/lesson/' + L.id }, [L.chapter + ' ' + L.title]))));
    MT.put(view, h('h2', null, ['계산 문제 종류별']));
    MT.put(view, h('div', { class: 'chips' }, Object.keys(C.drills).map((k) => h('a', { class: 'chip', href: C.base + 'quiz/drill/' + k }, [C.drillNames[k]]))));
  }

  function buildSet(kind, arg, r, C) {
    const st = MT.srs.load(C.key);
    const bank = C.bank;
    const day = MT.srs.today();
    let fixed = [];
    if (kind === 'review') {
      const due = bank.filter((q) => st[q.id] && st[q.id].due <= day);
      const fresh = bank.filter((q) => !st[q.id]);
      fixed = due.concat(fresh).slice(0, SESSION);
    } else if (kind === 'lesson') fixed = bank.filter((q) => q.tag === arg);
    else if (kind === 'miss') fixed = bank.filter((q) => st[q.id] && st[q.id].miss);
    else if (kind === 'road') { // 기본기 로드맵: 이 단계에서 아직 못 맞힌 문제를 순서대로 10개, 다 맞혔으면 단계 복습
      const inStep = bank.filter((q) => q.step === arg);
      const left = inStep.filter((q) => !st[q.id] || st[q.id].box < 2);
      const src = left.length ? left : MT.sceneGen.shuffle(r, inStep.slice());
      return src.slice(0, SESSION).map((q) => Object.assign({ fixed: true }, q));
    }
    else if (kind === 'path') { // 문제로 배우기: 레슨 순서대로, 아직 못 맞힌 문제 10개 (레슨 안에서만 섞음)
      const order = C.lessons.map((l) => l.id);
      const left = bank.filter((q) => !st[q.id] || st[q.id].box < 2);
      if (!left.length) return buildSet('review', arg, r, C);
      const byL = order.map((id) => left.filter((q) => q.tag === id)).concat([left.filter((q) => !order.includes(q.tag))]);
      const out = [];
      byL.forEach((g) => { const a = g.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } a.forEach((q) => { if (out.length < SESSION) out.push(Object.assign({ fixed: true, path: true }, q)); }); });
      if (C.pathMix && out.length >= 4) { // 새 형식 문제를 한두 개 섞는다 (기록에는 안 남음)
        const extra = C.pathMix(r);
        out.splice(out.length - extra.length, extra.length);
        extra.forEach((q) => out.splice(1 + Math.floor(r() * out.length), 0, Object.assign({ path: true }, q)));
      }
      return out;
    }
    const out = fixed.map((q) => Object.assign({ fixed: true }, q));
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }

  MT.quizView = function (view, kind, arg, C) {
    C = C || MT.courses.s;
    if (!kind) return menu(view, C);
    if (kind === 'mental' && C.mental) return MT.mentalView(view, arg);
    const r = MT.rng(Date.now() % 1e9);
    const infinite = kind === 'drill';
    const keys = Object.keys(C.drills);
    let set = infinite ? [] : buildSet(kind, arg, r, C);
    if (!infinite && kind === 'review' && set.length < 5) { // 복습할 것이 적으면 계산 문제로 채운다
      for (let i = set.length; i < 6; i++) set.push(null);
    }
    if (!infinite && !set.length) {
      MT.put(view, h('h1', null, ['📝 문제 훈련']), h('p', null, [kind === 'miss' ? '틀린 문제가 없습니다.' : '풀 문제가 없습니다.']), h('a', { class: 'btn', href: C.base + 'quiz' }, ['퀴즈 메뉴']));
      return;
    }
    let n = 0, right = 0;
    const box = h('div', { class: 'quiz' });
    const title = infinite ? '계산·판단 문제' + (arg ? ' · ' + C.drillNames[arg] : '') : kind === 'road' ? '기본기 로드맵 · ' + MT.road.STEP_LABEL[arg] : kind === 'path' ? '남은 문제' : kind === 'review' ? '오늘 복습' : kind === 'miss' ? '틀린 문제' : '레슨별 문제';
    const howBox = kind === 'road' ? MT.road.howBox(arg, true) : null;
    MT.put(view, h('div', { class: 'crumb' }, [kind === 'road' ? h('a', { href: C.base + 'road' }, ['← 기본기 로드맵']) : h('a', { href: C.base + 'quiz' }, ['← 문제 훈련'])]), h('h1', null, [title]), howBox, box);

    function nextQ() {
      if (!infinite && n >= set.length) return done();
      let q = infinite ? null : set[n];
      if (!q) { const k = arg && C.drills[arg] ? arg : r.pick(keys); q = C.drills[k](r); q.drillKey = k; }
      else q = q.noShuffle ? q : shuffleQ(q, r);
      n++;
      box.innerHTML = '';
      MT.put(box, h('div', { class: 'qhead' }, [h('span', null, [infinite ? n + '번째 · 맞힘 ' + right : n + ' / ' + set.length]), h('span', { class: 'tag' }, [q.kind || (q.step != null && MT.road ? MT.road.STEP_LABEL[q.step] + ' · ' : '') + (C.lessons.find((l) => l.id === q.tag) || {}).chapter || ''])]));
      const card = h('section', { class: 'lcard' }, [h('p', { class: 'q-text' }, [q.q]), q.screen ? q.screen() : null]);
      const opts = h('div', { class: 'opts' });
      q.opts.forEach((o, k) => MT.put(opts, h('button', { class: 'opt', onclick: () => answer(k) }, [o])));
      MT.put(card, opts); MT.put(box, card);
      function answer(k) {
        const ok = k === q.a;
        if (ok) right++;
        opts.querySelectorAll('button').forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
        if (q.fixed) { const st = MT.srs.load(C.key); MT.srs.answer(st, q.id, ok); MT.srs.save(st, C.key); }
        MT.markStudy();
        if (howBox) howBox.open = false; // 첫 답 뒤에는 접어 둔다 (누르면 다시 펼침)
        const L = C.lessons.find((l) => l.id === q.tag);
        const LB = q.src && MT.courses[q.src] ? MT.courses[q.src].base : C.base;
        MT.put(card, MT.verdictBox ? MT.verdictBox(q) : null, h('div', { class: 'fb ' + (ok ? 'ok' : 'no') }, [h('b', null, [ok ? '✓ 맞았습니다. ' : '✗ 틀렸습니다. 정답: ' + q.opts[q.a] + '. ']), q.why]),
          MT.knowBox ? MT.knowBox(q, C) : null,
          h('div', { class: 'c-btns' }, [
            h('button', { class: 'btn', onclick: nextQ }, [!infinite && n >= set.length ? '결과 보기' : '다음 문제 →']),
            !ok && L ? h('a', { class: 'btn ghost', href: LB + 'learn/' + L.id }, ['레슨 다시 읽기']) : null,
            infinite ? h('a', { class: 'btn ghost', href: C.base + 'quiz' }, ['그만']) : null,
          ]));
        card.querySelector('.c-btns .btn').focus();
      }
    }
    function done() {
      box.innerHTML = '';
      const pct = Math.round(right / set.length * 100);
      MT.put(box, h('section', { class: 'lcard center' }, [
        h('div', { class: 'r-score ' + (pct >= 80 ? 'good' : pct >= 50 ? 'mid' : 'bad') }, [right + ' / ' + set.length]),
        h('p', null, [pct >= 80 ? '좋습니다. 내일 복습 차례에 다시 만납니다.' : '틀린 문제는 내일 다시 나옵니다. 해당 레슨을 한 번 더 읽어 보십시오.']),
        h('div', { class: 'c-btns' }, [kind === 'path' || kind === 'road' ? h('a', { class: 'btn', href: '#', onclick: (e) => { e.preventDefault(); MT.routeAgain(); } }, ['다음 10문제 →']) : null, kind === 'road' ? h('a', { class: 'btn ghost', href: C.base + 'road' }, ['로드맵 보기']) : h('a', { class: kind === 'path' ? 'btn ghost' : 'btn', href: C.base + 'quiz/drill' }, ['계산 문제 더 풀기']), h('a', { class: 'btn ghost', href: C.base + 'train' }, ['훈련하러 가기']), h('a', { class: 'btn ghost', href: C.base + 'home' }, ['홈'])]),
      ]));
    }
    nextQ();
  };
})();
