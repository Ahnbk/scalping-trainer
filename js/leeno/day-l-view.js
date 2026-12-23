/* 리노 하루 화면: #l/train/day — 메뉴(단계 · 최근 기록) → 하루 한 판 → 복기.
   장면 문제는 MT.sceneView(끼워 쓰기 o), 매매 판은 MT.trainView(onFinish)를 그대로 부른다. 기록은 day-l-run.js. */
(function (root) {
  const MT = root.MT;
  const LD = MT.leenoDay;
  const h = (...a) => MT.h(...a);
  const STG = ['장 전 지수', '종목 고르기', '장중 판', '종가·다음 날', '복기'];
  const titleOf = (id) => (MT.scenarioById(id) || {}).title || id;
  const sceneTitle = (id) => ((MT.leeno.scenes || []).find((d) => d.id === id) || {}).title || id;
  let cur = null; // 지금 띄운 하위 화면 정리 함수

  function stop() { if (cur) cur(); cur = null; }

  // ---------- 메뉴 ----------
  function menu(view) {
    stop();
    const g = LD.load();
    let lv = g.level || 1;
    const lvBox = h('div', { class: 'dy-lv' });
    const startBtn = h('button', { class: 'btn big', onclick: () => play(view, lv, Math.floor(Math.random() * 1e8)) });
    const drawLv = () => (startBtn.textContent = '▶ 하루 시작 (' + lv + '단계)', lvBox.replaceChildren(...LD.LEVELS.map((L) => h('button', { type: 'button', class: 'dy-lvb' + (lv === L.n ? ' on' : ''), 'aria-pressed': String(lv === L.n),
      onclick: () => { lv = L.n; drawLv(); } }, [h('b', null, [L.n + '단계 · ' + L.name + (L.n === (g.level || 1) ? ' · 추천' : '')]), h('small', null, [L.desc])]))));
    drawLv();
    const days = g.days.slice(-10).reverse();
    const rows = days.map((d, i) => ({ no: g.days.length - i, lv: d.lv, sum: d.parts.sum, pre: d.parts.pre, pick: d.parts.pick, trade: d.parts.trade, close: d.parts.close }));
    view.replaceChildren(h('div', { class: 'ld-wrap' }, [
      h('div', { class: 'c-btns' }, [((b) => h('a', { class: 'btn small ghost', href: b.href }, ['← ' + b.text]))(MT.backTo(MT.courses.l, 'train'))]),
      h('h1', null, ['📅 리노 하루']),
      h('p', { class: 'muted' }, ['하루 흐름을 한 번에: ① 08:30 지수 보고 비중 → ② 08:45 종목 고르기 → ③ 장중 판(무슨 상황인지 이름 없이) → ④ 14:50 종가 전 점검 + 다음 날 아침 종가 물량 대응 → ⑤ 복기. 점수 100 = 지수 20 · 종목 20 · 장중 40 · 종가·다음 날 20.']),
      lvBox,
      h('div', { class: 'dy-row' }, [startBtn]),
      rows.length ? h('h2', null, ['최근 기록']) : null,
      rows.length ? MT.sceneTable([{ k: 'no', t: '회차', num: true }, { k: 'lv', t: '단계', num: true }, { k: 'sum', t: '합계', num: true }, { k: 'pre', t: '지수', num: true }, { k: 'pick', t: '종목', num: true }, { k: 'trade', t: '장중', num: true }, { k: 'close', t: '종가', num: true }], rows) : h('p', { class: 'muted' }, ['아직 마친 하루가 없습니다.']),
    ]));
  }

  // ---------- 하루 한 판 ----------
  function play(view, lv, seed) {
    stop();
    const L = LD.LEVELS[lv - 1], day = LD.plan(seed, lv);
    const st = { pre: null, pick: null, rounds: [], close: null, next: null, pickRes: [] };
    const steps = h('div', { class: 'dy-steps' });
    let recorded = false;
    const quitBtn = h('button', { class: 'btn small ghost', onclick: () => { if (recorded || confirm('이 하루를 그만둘까요? 기록은 남지 않습니다.')) menu(view); } }, ['그만']);
    const bar = h('div', { class: 'dy-top' }, [h('div', { class: 'dy-stage-h' }, [h('b', null, ['리노 하루 · ' + lv + '단계 ' + L.name]), steps,
      quitBtn])]);
    const body = h('div', { class: 'ld-body' });
    view.replaceChildren(bar, body);
    const drawSteps = (k) => steps.replaceChildren(...STG.map((s, i) => h('span', { class: i < k ? 'done' : i === k ? 'now' : '' }, [s])));
    const clear = () => { if (cur) cur(); cur = null; body.replaceChildren(); window.scrollTo(0, 0); };
    const lead = (time, text) => h('div', { class: 'dy-card' }, [h('div', { class: 'dy-card-t' }, [h('b', null, [time])]), h('p', { class: 'dy-card-b' }, [text])]);

    function scenes(k, part, time, text, title, next) {
      clear(); drawSteps(k);
      const qs = LD.questions(day, part), box = h('div');
      MT.put(body, lead(time, text), box);
      const ids = part === 'pick' ? day.picks : null;
      cur = MT.sceneView(box, part === 'pre' ? 'l-regime' : part === 'close' ? 'l-split' : day.picks[0], L.scene, MT.courses.l, {
        qs: qs, title: title, sceneIds: ids || qs.map(() => (part === 'pre' ? 'l-regime' : 'l-split')),
        onAnswer: (i, ok) => { if (ids) st.pickRes[i] = { id: ids[i], ok: ok }; },
        onDone: (r) => { st[part] = { right: r.right, n: r.n }; next(); } });
    }
    function sim(x, time, text, title, onEnd) {
      clear(); drawSteps(x.id === 'l-jongga' ? 3 : 2);
      const start = h('button', { class: 'btn big', onclick: () => {
        clear(); bar.classList.add('in-live');
        const box = h('div', { class: 'dy-live sim' });
        MT.put(body, h('p', { class: 'dy-lead small' }, [time + ' · ' + title]), box);
        cur = MT.trainView(box, x.id, { mode: L.sim, built: LD.build(x), seed: x.seed, showIntro: false, hideQuit: true, title: title,
          onExit: () => {}, onAgain: () => {}, onFinish: (r) => { bar.classList.remove('in-live'); onEnd(r.quit ? 0 : r.res.score, r); } });
      } }, ['매매 화면으로 ▶']);
      MT.put(body, lead(time, text), h('div', { class: 'dy-row' }, [start]));
    }
    function afterRound(x, score, r, next) {
      clear();
      const items = r && r.res ? r.res.items : [];
      MT.put(body, h('div', { class: 'dy-card' }, [
        h('div', { class: 'dy-card-t' }, [h('b', null, [x.at.slice(0, 5) + ' 판 결과']), h('span', null, [score + '점'])]),
        L.n < 3 ? h('p', null, ['이 자리: ', h('b', null, [titleOf(x.id) + ' · ' + x.variant])]) : h('p', { class: 'muted' }, ['실전 단계: 정답과 채점 내용은 장 뒤 복기에서 봅니다.']),
        L.n < 3 ? h('ul', { class: 'r-items' }, items.map((it) => h('li', { class: it.mark === '✓' ? 'ok' : it.mark === '✗' ? 'no' : 'mid' }, [h('b', null, [it.mark + ' ']), it.text]))) : null,
      ]), h('div', { class: 'dy-row' }, [h('button', { class: 'btn big', onclick: next }, ['다음 ▶'])]));
    }

    // ① → ② → ③ → ④ → ⑤
    const runRound = (i) => {
      if (i >= day.rounds.length) return closePart();
      const x = day.rounds[i];
      sim(x, x.at.slice(0, 5), '장중 판 ' + (i + 1) + ' / ' + day.rounds.length + ' — 무슨 상황인지 이름은 숨겼습니다. 호가창·체결·차트를 보고 사고, 나눠 팔고, 지켜보기를 정하십시오.', '장중 판 ' + (i + 1),
        (score, r) => { st.rounds.push({ id: x.id, variant: x.variant, at: x.at, score: score, items: r && r.res ? r.res.items : [] }); afterRound(x, score, r, () => runRound(i + 1)); });
    };
    const closePart = () => scenes(3, 'close', '14:50 · 종가 전', '장 마감이 다가옵니다. 들고 있는 물량과 종가베팅(30~50%)을 어떻게 할지 정합니다.', '14:50 종가 전 점검', () => {
      const x = day.next;
      sim(x, '다음 날 08:55', '어제 종가에 실어 둔 물량이 있습니다. 오늘 아침 흐름(전날 리듬·재료·해외 선물)을 보고 정리하거나 더 싣습니다.', '다음 날 아침 · 어제 종가 물량', (score, r) => {
        st.next = { score: score, items: r && r.res ? r.res.items : [] }; review();
      });
    });
    scenes(0, 'pre', '08:30 · 장 전', '개별 종목보다 지수가 먼저입니다. 오늘 코스피 자리를 보고 단기 계좌 비중을 정하십시오.', '08:30 장 전 · 오늘 지수', () =>
      scenes(1, 'pick', '08:45 · 종목 고르기', '관심 종목 차트를 하나씩 봅니다. 지금 살 자리인지, 지켜볼 자리인지, 버릴 종목인지 가르십시오.', '08:45 종목 고르기', () => runRound(0)));

    function review() {
      clear(); drawSteps(4);
      const p = LD.parts(st);
      const worstPick = st.pickRes.find((x) => x && !x.ok);
      if (worstPick) st.pickWorst = worstPick.id;
      const w = LD.weakest(st);
      LD.record(st, lv); recorded = true; quitBtn.textContent = '메뉴';
      const rows = st.rounds.map((x) => ({ at: x.at.slice(0, 5), what: titleOf(x.id) + ' · ' + x.variant, score: x.score })).concat([{ at: '다음 날', what: titleOf(day.next.id) + ' · ' + day.next.variant, score: st.next.score }]);
      MT.put(body,
        h('div', { class: 'card sc-end' }, [h('h2', null, [p.sum + '점']), h('p', null, ['지수 ' + p.pre + '/20 · 종목 ' + p.pick + '/20 · 장중 ' + p.trade + '/40 · 종가·다음 날 ' + p.close + '/20'])]),
        h('div', { class: 'dy-card' }, [h('b', null, ['가장 약한 고리: ' + w.name]), h('p', null, [h('a', { class: 'btn', href: w.href }, ['▶ ' + w.text + ' 다시 하기'])])]),
        h('h2', null, ['판별 복기']),
        h('ul', { class: 'r-items' }, [
          h('li', { class: st.pre && st.pre.right ? 'ok' : 'no' }, [(st.pre && st.pre.right ? '✓ ' : '✗ ') + '장 전 지수 판단 — ' + sceneTitle('l-regime')]),
          ...st.pickRes.filter(Boolean).map((x) => h('li', { class: x.ok ? 'ok' : 'no' }, [(x.ok ? '✓ ' : '✗ ') + '종목 — ' + sceneTitle(x.id)])),
          h('li', { class: st.close && st.close.right ? 'ok' : 'no' }, [(st.close && st.close.right ? '✓ ' : '✗ ') + '종가 전 점검 — ' + sceneTitle('l-split')]),
        ]),
        MT.sceneTable([{ k: 'at', t: '시각', nosort: true }, { k: 'what', t: '이 판의 상황', nosort: true }, { k: 'score', t: '점수', num: true }], rows, { caption: '장중 판 · 다음 날 (이름 공개)' }),
        h('details', { class: 'dy-how' }, [h('summary', null, ['판마다 채점 내용 보기']), ...st.rounds.concat([Object.assign({ at: '다음 날' }, st.next)]).map((x) => h('div', null, [h('b', null, [x.at.slice(0, 5)]),
          h('ul', { class: 'r-items' }, (x.items || []).map((it) => h('li', { class: it.mark === '✓' ? 'ok' : it.mark === '✗' ? 'no' : 'mid' }, [h('b', null, [it.mark + ' ']), it.text])))]))]),
        MT.curriculum && MT.curriculum.nextCard ? MT.curriculum.nextCard() : null,
        h('div', { class: 'dy-row' }, [h('button', { class: 'btn big', onclick: () => play(view, lv, Math.floor(Math.random() * 1e8)) }, ['새 하루']), h('button', { class: 'btn ghost', onclick: () => menu(view) }, ['메뉴'])]));
    }
  }

  MT.leenoDayView = function (view) { menu(view); return stop; };
})(typeof window !== 'undefined' ? window : globalThis);
