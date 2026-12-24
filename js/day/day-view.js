/* 하루 실전 (게임 모드) 화면: #train/day — 메뉴(단계 해금 · 실력표 · 도감) → 하루 한 판 → 복기.
   하루 = ① 전날 장세 → ② 종목 선정 → ③ 장 전 확인 → ④ 골든타임 판들(기법 이름 숨김) → ⑤ 종가 베팅 → ⑥ 복기.
   매매 판은 기존 훈련 화면(MT.trainView)을 그대로 쓴다: 1단계 가이드 · 2단계 힌트 · 3단계 실전. */
(function (root) {
  const MT = root.MT;
  const D = MT.day;
  const h = (...a) => MT.h(...a);
  const STG = ['전날 장세', '종목 선정', '장 전', '골든타임', '종가', '복기'];
  const won = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + MT.fmt(Math.abs(Math.round(v / 1000)) * 1000) + '원';
  const techName = (k) => (D.TECH.find((x) => x[0] === k) || [k, k])[1].split(' — ')[0];
  const sizeName = (k) => (D.SIZES.find((x) => x[0] === k) || [k, k])[1].split(' — ')[0];
  const titleOf = (id) => (MT.scenarioById(id) || {}).title || id;

  // ---------- 메뉴 ----------
  function menu(view) {
    const g = D.load(), draft = D.loadDraft ? D.loadDraft() : null;
    view.replaceChildren();
    const lvBox = h('div', { class: 'dy-lv' });
    let lv = g.level || 1;
    const drawLv = () => lvBox.replaceChildren(...D.LEVELS.map((L) => h('button', { type: 'button', class: 'dy-lvb' + (lv === L.n ? ' on' : ''), 'aria-pressed': String(lv === L.n),
      onclick: () => { lv = L.n; g.level = lv; D.save(g); drawLv(); } }, [h('b', null, [L.n + '단계 · ' + L.name + (L.n === (g.rec || 1) ? ' · 추천' : '')]), h('small', null, [L.desc])])));
    drawLv();
    const days = g.days.slice(-10);
    const avg = (k, mx) => days.length ? Math.round(days.reduce((a, d) => a + d.parts[k], 0) / days.length / mx * 100) : null;
    const draftBox = draft && draft.day && draft.st ? h('div', { class: 'dy-draft' }, [
      h('div', null, [h('b', null, ['⏸ 진행 중인 하루가 임시 저장되어 있습니다']), h('div', { class: 'muted small' }, [draft.day.lv + '단계 · ' + (STG[draft.stage] || '골든타임') + (draft.stage === 3 ? ' (판 ' + ((draft.ri || 0) + 1) + '/' + draft.day.rounds.length + ')' : '')])]),
      h('div', { class: 'dy-chips' }, [
        h('button', { class: 'btn', onclick: () => play(view, draft.day.lv, draft.day.seed, { resume: draft }) }, ['▶ 이어하기']),
        h('button', { class: 'btn small ghost', onclick: () => { D.clearDraft(); menu(view); } }, ['지우기']),
      ]),
    ]) : null;
    MT.put(view,
      h('h2', null, ['📅 하루 실전 · 게임 모드']),
      h('p', { class: 'dy-lead' }, ['전날 장세 판단 → 종목 선정 → 장 전 확인 → 09:05 풍향계 → 골든타임 매매 → 종가 베팅 → 복기. 하루 전체를 한 판으로 연습합니다.']),
      h('div', { class: 'dy-chainline' }, STG.map((s, i) => h('span', null, [(i + 1) + ' ' + s]))),
      draftBox,
      lvBox,
      h('div', { class: 'dy-row' }, [
        h('button', { class: 'btn big', onclick: () => play(view, lv, D.daySeed(null, lv), { today: true }) }, ['▶ 오늘의 하루']),
        h('button', { class: 'btn', onclick: () => play(view, lv, (Date.now() % 1e9) + lv) }, ['새 하루 (무작위)']),
        D.logLink ? D.logLink() : null,
      ].filter(Boolean)),
      D.pickBox(g.codex || {}, (o) => play(view, lv, (Date.now() % 1e9) + lv, { pick: o })),
      drillBox(view, g, () => lv),
      h('p', { class: 'muted small' }, ['"오늘의 하루"는 날짜마다 같은 판입니다. 반복 연습은 "새 하루"로 — 장세 6가지 × 오늘 일정 × 장중 돌발 × 상황 조합이 매번 바뀌고, 약했던 기법이 더 자주 나옵니다. 단계는 언제든 고를 수 있습니다. 가이드 없이 실전처럼 하려면 3단계. 80점을 넘기면 다음 단계를 추천합니다.']),
      stats(g, avg, days),
      D.trendBox ? D.trendBox(g) : null,
      codex(g),
      MT.pairGameView ? h('p', { class: 'muted small' }, [h('a', { href: '#train/game/pair' }, ['예전 짝꿍 골든타임 챌린지 →'])]) : null);
    return null;
  }
  // 집중 연습: 한 기법만 5판 (시황·DB 건너뜀). 약한 기법을 '추천'으로
  function drillBox(view, g, lvNow) {
    const wk = D.weakTech(g), T = g.tech || {};
    return h('section', { class: 'dy-drill' }, [
      h('h3', null, ['🎯 집중 연습 (한 기법만 ' + D.DRILL_N + '판)']),
      h('p', { class: 'muted small' }, ['하루 전체가 길게 느껴지거나 약한 기법만 다듬고 싶을 때. 시황·종목 선정 없이 신호 카드부터 바로 시작하고, 안 본 상황이 먼저 나옵니다.']),
      h('div', { class: 'dy-chips' }, D.TECH.map((t) => { const x = T[t[0]]; return h('button', { type: 'button', class: 'btn dy-chip' + (t[0] === wk ? ' rec' : ''), onclick: () => play(view, lvNow(), (Date.now() % 1e9) + 3, { drill: t[0] }) },
        [techName(t[0]) + (t[0] === wk ? ' · 추천' : ''), h('small', null, [x && x.n ? ' ' + Math.round(x.ok / x.n * 100) + '% (' + x.n + '번)' : ' 아직 없음'])]); })),
    ]);
  }
  D.statsBox = function () { // 기록 탭에서 쓰는 요약
    const g = D.load(), days = g.days.slice(-10);
    const avg = (k, mx) => days.length ? Math.round(days.reduce((a, d) => a + d.parts[k], 0) / days.length / mx * 100) : null;
    return h('div', null, [stats(g, avg, days), D.trendBox ? D.trendBox(g) : null, codex(g), h('p', { class: 'dy-row' }, [h('a', { class: 'btn', href: '#train/day' }, ['📅 하루 실전으로 →']), D.logLink ? D.logLink() : null])]);
  };
  function stats(g, avg, days) {
    if (!days.length) return h('p', { class: 'muted' }, ['아직 기록이 없습니다. 1단계 가이드로 하루를 끝까지 따라 해 보십시오.']);
    const bar = (name, v) => h('div', { class: 'dy-bar' }, [h('span', null, [name]), h('i', null, [h('b', { style: 'width:' + (v || 0) + '%' })]), h('em', null, [v == null ? '–' : v + '%'])]);
    const T = g.tech || {};
    const rows = D.TECH.map((t) => { const x = T[t[0]] || { n: 0, ok: 0, n3: 0, ok3: 0 }; return { name: techName(t[0]), n: x.n, rate: x.n ? Math.round(x.ok / x.n * 100) : null, r3: x.n3 ? Math.round(x.ok3 / x.n3 * 100) : null, m: x.n3 >= 5 && x.ok3 / x.n3 >= 0.9 ? '★ 마스터' : '' }; });
    const best = Math.max(...g.days.map((d) => d.parts.sum));
    const l3 = g.days.filter((d) => d.lv === 3).slice(-5);
    const dayMaster = l3.length >= 5 && l3.every((d) => d.parts.sum >= 90);
    return h('section', { class: 'dy-stats' }, [
      h('h3', null, ['실력표 (최근 ' + days.length + '일 평균)' + (dayMaster ? ' · ★ 하루 마스터' : '')]),
      bar('장세 판단', avg('market', 20)), bar('종목 선정', avg('db', 20)), bar('장중 매매', avg('trade', 40)), bar('하루 규칙', avg('rule', 10)), bar('종가 베팅', avg('close', 10)),
      h('p', { class: 'muted small' }, ['최고 ' + best + '점 · 누적 가상 손익 ' + won(g.days.reduce((a, d) => a + d.won, 0)) + ' · 하루 마스터 = 3단계 실전에서 5일 연속 90점 이상']),
      MT.sceneTable([{ k: 'name', t: '기법 알아보기' }, { k: 'n', t: '시도', num: true }, { k: 'rate', t: '정답률', num: true, fmt: (v) => v + '%' }, { k: 'r3', t: '실전 단계', num: true, fmt: (v) => v + '%' }, { k: 'm', t: '마스터', nosort: true }], rows, { caption: '기법별 (마스터 = 실전 단계 5번 넘게, 90% 이상)' }),
    ]);
  }
  function codex(g) {
    const C = g.codex || {}, all = [];
    D.POOL.forEach((P) => P.main.forEach((p) => { const sc = MT.scenarioById(p[0]); (p[1] ? [p[1]] : sc.variants).forEach((v) => all.push(p[0] + ':' + v)); }));
    MT.scenarioById('tempt').variants.forEach((x) => all.push('tempt:' + x)); // 유혹 상황은 대본 목록 그대로
    MT.scenarioById('jongga').variants.forEach((v) => all.push('jongga:' + v));
    D.POOL.forEach((P) => P.close.forEach((k) => { if (k.includes(':')) all.push(k); }));
    D.SPECIAL.forEach((x) => { if (x.close) all.push(x.close); });
    D.SPECIAL.concat(D.INCIDENT).forEach((x) => all.push(D.codexKey(x.id)));
    const uniq = [...new Set(all)];
    const got = uniq.filter((k) => C[k] && C[k].best >= 80).length;
    return h('details', { class: 'dy-codex' }, [h('summary', null, ['상황 도감 ' + got + ' / ' + uniq.length + ' (80점 넘긴 상황)']),
      h('div', { class: 'dy-cx' }, uniq.map((k) => { const [id, v] = k.split(':'), c = C[k]; return h('span', { class: 'dy-cxi' + (c ? c.best >= 80 ? ' ok' : ' seen' : '') }, [(c ? c.best >= 80 ? '★ ' : '○ ' : '? ') + (id === 'card' ? (D.isSpecial(v) ? '오늘 일정' : '장중 돌발') + ' · ' + (c ? D.cardOf(v).name : '???') : titleOf(id) + ' · ' + (c ? v : '???'))]); }))]);
  }

  // ---------- 하루 한 판 ----------
  function play(view, lv, seed, o) {
    o = o || {};
    const past = o.past ? JSON.parse(JSON.stringify(o.past)) : null; // 복기 목록에서 연 지난 하루: 복기 화면만 다시 (기록·임시 저장은 건드리지 않음)
    const res = past ? { day: past.day, st: past.st, stage: 5, ri: 0 } : o.resume || null;
    const L = D.LEVELS[lv - 1], g0 = D.load();
    const T = g0.tech || {};
    const focus = Object.keys(T).filter((k) => T[k].n >= 2 && T[k].ok / T[k].n < 0.7);
    const seen = g0.codex || {};
    const pk = o.pick || {};
    // 오늘의 하루 = 날짜마다 같은 판 (본 상황·약한 기법에 따라 바뀌지 않게). again = 방금 한 하루를 그대로
    const day = res ? res.day : o.again ? JSON.parse(o.again) : o.drill ? D.drillPlan(seed, lv, o.drill, seen) : o.today ? D.plan(seed, lv, [], {}) : D.plan(seed, lv, pk.ri != null ? [] : focus, { seen: seen, ri: pk.ri, special: pk.special });
    if (pk.ri != null) day.picked = true;
    if (!res && !o.again) day.vary = L.n === 3 ? 'live' : MT.store.get('vary', 'low'); // 3단계 = 실제 시장처럼 (live-path.js · live-fill.js)
    const day0 = o.again || JSON.stringify(day); // 유혹 판이 끼어들기 전 모습
    const st = res ? Object.assign(D.newState(day), res.st, { day: day }) : D.newState(day);
    let sub = null, timer = null, stage = res ? res.stage : 0, curRoundIdx = res ? (res.ri || 0) : 0;
    const saveSnap = () => { if (!day.drill && stage < 5 && D.saveDraft) D.saveDraft({ day: day, st: Object.assign({}, st, { day: undefined }), stage: stage, ri: curRoundIdx }); };
    const clean = () => { if (sub) { try { sub(); } catch (e) { /* 이미 정리됨 */ } } sub = null; clearInterval(timer); };
    const onUnload = (e) => { if (!day.drill && stage < 5) { saveSnap(); e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', onUnload);
    view.replaceChildren();
    const bar = h('div', { class: 'dy-top' });
    const body = h('div', { class: 'dy-body' });
    MT.put(view, bar, body);
    function openPlan() {
      const M = MT.marketGuide, old = document.querySelector('.dy-plan-pop.ag-pl-m'); if (old) old.remove();
      const wrap = h('div', { class: 'dy-plan-pop ag-pl-m', onclick: (e) => { if (e.target === wrap) wrap.remove(); } });
      const mkAns = st.market && st.market.ans;
      const myGrp = st.mine ? Object.keys(st.mine.order || {}).map((th) => th + ': ' + (st.mine.order[th] || []).map((nm, k) => (k + 1) + '등 ' + nm).join(' → ')) : [];
      wrap.append(h('div', { class: 'dy-plan-box', role: 'dialog', 'aria-label': '내 오늘 계획표' }, [
        h('div', { class: 'dy-stage-h' }, [h('b', null, ['📋 내 오늘 계획표']), h('button', { class: 'btn small ghost', style: 'margin-left:auto', onclick: () => wrap.remove() }, ['✕ 닫기'])]),
        h('p', null, [h('b', null, ['오늘 장세(내 판단): ']), mkAns ? M[mkAns.regime][0] : '미정']),
        h('p', null, [h('b', null, ['목표 비중: ']), mkAns ? M[mkAns.size][3] : '미정', st.windDown ? ' (09:05 풍향계로 한 단계 축소)' : '']),
        h('p', null, [h('b', null, ['오늘 금지: ']), mkAns ? M[mkAns.ban][6] : '미정']),
        h('p', null, [h('b', null, ['오늘 일정: ']), day.special ? D.cardOf(day.special).row : '특별한 일정 없음']),
        h('p', null, [h('b', null, ['내 관심종목 [0130]: '])]),
        myGrp.length ? h('ul', { class: 'dy-truth' }, myGrp.map((x) => h('li', null, [x]))) : h('p', { class: 'muted small' }, ['등록된 관심종목 없음']),
        h('hr', { style: 'border:0;border-top:1px solid var(--line);margin:10px 0' }),
        h('b', null, ['✅ 매수 직전 10초 체크리스트 (마스터북 부록 B)']),
        h('ul', { class: 'dy-truth' }, (D.CHECK10 || []).map((x) => h('li', null, [x]))),
      ]));
      document.body.append(wrap);
    }
    function openQuit() {
      if (past) { location.hash = '#train/day/log'; return; }
      if (stage >= 5 || day.drill) { clean(); window.removeEventListener('beforeunload', onUnload); menu(view); return; }
      const old = document.querySelector('.dy-plan-pop.ag-qt-m'); if (old) old.remove();
      const wrap = h('div', { class: 'dy-plan-pop ag-qt-m', onclick: (e) => { if (e.target === wrap) wrap.remove(); } });
      wrap.append(h('div', { class: 'dy-plan-box', role: 'dialog', 'aria-label': '하루 실전 중단' }, [
        h('b', { style: 'font-size:17px' }, ['하루 실전을 잠시 멈출까요?']),
        h('p', { class: 'muted small' }, ['임시 저장하면 나중에 메뉴에서 지금 단계부터 이어서 풀 수 있습니다.']),
        h('div', { class: 'dy-row' }, [
          h('button', { class: 'btn', onclick: () => { saveSnap(); wrap.remove(); clean(); window.removeEventListener('beforeunload', onUnload); menu(view); } }, ['⏸ 임시 저장하고 나가기']),
          h('button', { class: 'btn ghost', onclick: () => { if (D.clearDraft) D.clearDraft(); wrap.remove(); clean(); window.removeEventListener('beforeunload', onUnload); menu(view); } }, ['✕ 이번 하루 포기']),
          h('button', { class: 'btn small ghost', onclick: () => wrap.remove() }, ['계속 풀기']),
        ]),
      ]));
      document.body.append(wrap);
    }
    const drawBar = () => D.fill(bar,
      day.drill ? h('div', { class: 'dy-steps' }, [h('span', { class: 'now' }, ['🎯 집중 연습 · ' + techName(day.drill) + ' · 장세 ' + MT.marketGuide[day.ri][0]])]) : h('div', { class: 'dy-steps' }, STG.map((s, i) => h('span', { class: i === stage ? 'now' : i < stage ? 'done' : '' }, [(i < stage ? '✓ ' : (i + 1) + ' ') + s]))),
      h('div', { class: 'dy-acct' }, [h('span', { class: 'badge b-guide' }, [lv + '단계 · ' + L.name]), ' 손익 ', h('b', { class: MT.upDn(st.won) }, [won(st.won)]), ' · 손절 ' + st.losses + '/' + L.maxStops,
        !day.drill && stage >= 3 && stage < 5 ? h('button', { class: 'btn small ghost', onclick: openPlan }, ['📋 내 계획']) : null,
        h('button', { class: 'btn small ghost', onclick: openQuit }, [past ? '← 복기 목록' : stage >= 5 ? '메뉴' : '⏸ 중단/저장'])].filter(Boolean)));
    const go = (k, fn) => { clean(); bar.classList.remove('in-live'); stage = k; saveSnap(); drawBar(); body.replaceChildren(); window.scrollTo(0, 0); fn(); };
    function windStage(nextIdx) {
      const w = day.wind;
      if (!w) { st.windSeen = true; return roundAt(nextIdx); }
      const head = h('div', { class: 'dy-stage-h' }, [h('b', null, ['09:05 · 풍향계 대형주 점검 (삼성전자 · SK하이닉스)'])]);
      const brd = MT.sceneBoard(w.rows, '09:05 풍향계 수급판');
      let gd = null;
      const pick = (down) => {
        if (gd) { // 1단계: 설명을 다 읽은 뒤 맞는 단추만
          if (!(gd.cur && gd.cur.k === 'wind')) { gd.wrong('먼저 위 설명을 따라오십시오.'); return; }
          if (down !== w.warn) { gd.wrong('아직 아닙니다. 주황 테두리를 보십시오.'); return; }
          gd.stop(); gd = null;
        }
        st.windSeen = true; st.windDown = down; saveSnap(); // 고른 뒤에야 끝난 것으로 저장 (고르기 전 이어하기는 풍향계부터)
        const ok = down === w.warn;
        if (!L.now) return roundAt(nextIdx);
        D.fill(body, head, h('div', { class: 'dy-score' }, [h('b', null, [ok ? '✓ 정확한 풍향계 판단!' : '△ 풍향계 참고']), ' — ' + w.why]),
          h('div', { class: 'dy-row' }, [h('button', { class: 'btn big', onclick: () => roundAt(nextIdx) }, ['골든타임 계속 ▶'])]));
      };
      const keep = h('button', { class: 'btn big', onclick: () => pick(false) }, ['계획 비중 유지']), cut = h('button', { class: 'btn ghost', onclick: () => pick(true) }, ['09:05 이후 비중 한 단계 축소']);
      D.fill(body, head, h('p', { class: 'dy-lead' }, ['개장 5분, 메이저(외국계·프로그램)가 삼성전자·SK하이닉스를 사고 있나요, 팔고 있나요?']), brd,
        h('div', { class: 'dy-row' }, [keep, cut]));
      if (L.n === 1) { gd = D.guide(body, D.windSteps(w, [...brd.querySelectorAll('tbody tr')], keep, cut)); sub = () => { if (gd) gd.stop(); }; }
    }

    if (past) { /* 맨 아래에서 바로 복기로 */ }
    else if (day.drill) go(3, () => roundAt(0));
    else if (res) {
      if (stage === 0) go(0, () => { sub = D.closeView(body, st, L, () => go(1, () => { sub = D.dbView(body, st, L, () => go(2, () => { sub = D.marketView(body, st, L, () => go(3, () => roundAt(0))); })); })); });
      else if (stage === 1) go(1, () => { sub = D.dbView(body, st, L, () => go(2, () => { sub = D.marketView(body, st, L, () => go(3, () => roundAt(0))); })); });
      else if (stage === 2) go(2, () => { sub = D.marketView(body, st, L, () => go(3, () => roundAt(0))); });
      else if (stage === 3) go(3, () => roundAt(curRoundIdx));
      else go(4, closeStage);
    } else go(0, () => { sub = D.closeView(body, st, L, () => go(1, () => { sub = D.dbView(body, st, L, () => go(2, () => { sub = D.marketView(body, st, L, () => go(3, () => roundAt(0))); })); })); });

    // 오늘 일정 · 장중 돌발 카드 (day-event-view.js)
    function cardAt(c, i) {
      clean(); drawBar(); body.replaceChildren(); window.scrollTo(0, 0);
      sub = D.cardView(body, st, L, c, (ok, ans) => { st.cards.push({ id: c.id, at: c.at, ok: ok, ans: ans }); saveSnap(); }, () => roundAt(i));
    }

    // ---------- ④ 골든타임 ----------
    function roundAt(i) {
      curRoundIdx = i; saveSnap(); bar.classList.remove('in-live');
      const nc = !day.drill && !st.stopped ? (day.cards || [])[st.cards.length] : null; // 다음 상황 카드 (판 시각보다 먼저면 카드부터)
      const nextAt = i < day.rounds.length ? day.rounds[i].at || '09:30' : '99', windWait = i < day.rounds.length && day.wind && !st.windSeen;
      if (nc && nc.at <= nextAt && (nc.at < '09:05' || !windWait)) return cardAt(nc, i);
      if (st.stopped || i >= day.rounds.length) { day.rounds.slice(i).forEach((r) => st.results.push({ i: r.i, id: r.id, variant: r.variant, at: r.at, skipped: true })); return day.drill ? go(5, drillReview) : go(4, closeStage); }
      const round = day.rounds[i];
      if (!day.drill && day.wind && !st.windSeen && (round.at || '09:30') >= '09:05') return windStage(i);
      const b = D.buildRound(day, round), n = b.names, tech = D.techOf(round.id, b.built.variantName), hold = D.isHold ? D.isHold(round) : !!D.HOLD[round.id];
      clean(); drawBar(); body.replaceChildren(); window.scrollTo(0, 0);
      const pick = {}, clue = D.clueOf(round.id, b.built.variantName, tech);
      const myRank = (() => { if (!n.inDb || !st.mine) return null; const o = st.mine.order[n.theme] || []; return o.indexOf(n.tgt) + 1; })();
      const inMine = st.mine && st.mine.picked.includes(n.tgt);
      const chain = day.drill || round.id === 'nakju' || round.id === 'tempt' ? null : D.dbNote(n, b.built.variantName) || (inMine ? '✓ 내 관심종목 (' + n.theme + (myRank ? ' · 내가 정한 ' + myRank + '등' : '') + ')' + (myRank && n.rank && myRank !== n.rank ? ' ✗ 실제 서열은 ' + n.rank + '등 — 어제 서열이 틀렸습니다' : '')
          : '✗ 내 DB에 없던 종목 — 실전이라면 이 신호를 놓쳤을 수 있습니다');
      const rawCard = D.CARD[round.id] ? D.CARD[round.id](n, b.built.variantName) : (MT.scenarioById(round.id) || {}).scene;
      const cardNodes = String(rawCard || '').split(/([+\-−]\d+(?:\.\d+)?%|\d{1,3}(?:,\d{3})+원)/g).map((p) => (/^\+\d/.test(p) ? h('span', { class: 'dy-hl-num' }, [p]) : /^[\-−]\d/.test(p) ? h('span', { class: 'dy-hl-dn' }, [p]) : /원$/.test(p) ? h('b', null, [p]) : p));
      const card = h('div', { class: 'dy-card' }, [
        h('div', { class: 'dy-card-t' }, [h('b', null, [(round.at || '').slice(0, 5) + ' · ' + (hold ? '보유 종목' : '신호')]), h('span', { class: 'muted small' }, [' 판 ' + (i + 1) + ' / ' + day.rounds.length])]),
        h('p', { class: 'dy-card-b' }, cardNodes),
        chain ? h('p', { class: 'dy-chain ' + (/✗/.test(chain) ? 'bad' : '') }, [chain]) : null,
      ]);
      const start = h('button', { class: 'btn big', disabled: !hold, onclick: () => { if (gd && !(gd.cur && gd.cur.k === 'start')) { gd.wrong('먼저 위 설명을 따라오십시오.'); return; } live(); } }, ['매매 화면으로 ▶']);
      let gd = null;
      const qTech = h('div', { class: 'dy-q', 'data-q': 'tech' }), qSize = h('div', { class: 'dy-q dy-size-row', 'data-q': 'size' });
      const ready = () => { start.disabled = !(pick.tech && pick.size); };
      const wDown = D.isDown(day, round.at);
      const drawQ = (box, k, list, title, okFn) => D.fill(box, h('b', null, [title]), ...list.map((x) => h('button', { type: 'button', class: 'dy-opt' + (pick[k] === x[0] ? ' on' : ''), 'data-i': x[0], 'aria-pressed': String(pick[k] === x[0]),
        onclick: () => {
          if (gd) { if (!(gd.cur && gd.cur.k === k)) { gd.wrong('먼저 위 설명을 따라오십시오.'); return; } if (!okFn(x[0])) { gd.wrong('아직 아닙니다. 주황 테두리를 보십시오.'); return; } }
          pick[k] = x[0]; if (k === 'tech' && x[0] === 'none') pick.size = 'zero';
          drawQ(qTech, 'tech', D.TECH, '무엇을 할까?', (v) => v === tech); drawQ(qSize, 'size', D.SIZES, '얼마나?', (v) => D.sizeOk(day.ri, tech, wDown).includes(v)); ready();
          if (gd) gd.next();
        } }, [k === 'size' ? x[1].split(' — ')[0] : x[1]])));
      const colL = h('div', { class: 'dy-col' }, [L.n < 3 ? D.howBox('round', L) : null, card]), colR = h('div', { class: 'dy-col' });
      MT.put(body, h('div', { class: 'dy-split' }, [colL, colR]));
      if (!hold) {
        drawQ(qTech, 'tech', D.TECH, '무엇을 할까?', (v) => v === tech);
        drawQ(qSize, 'size', D.SIZES, '얼마나?', (v) => D.sizeOk(day.ri, tech, wDown).includes(v));
        MT.put(colR, qTech, qSize);
      } else MT.put(colR, h('p', { class: 'dy-why' }, [L.n === 1 ? clue.join(' ') : D.clueOf(round.id)[1]]));
      MT.put(colR, h('div', { class: 'dy-row' }, [start]));
      if (L.cardSec && !hold) { // 3단계: 20초 안에 결정, 남은 초 + 5초 이하 빨간 점멸 + 틱음
        let left = L.cardSec, lastSec = L.cardSec;
        const tmBar = h('div', { class: 'dy-timer' }, [h('i', { style: 'width:100%' })]);
        const tmSec = h('span', { class: 'dy-timer-s' }, [L.cardSec + '초']);
        const tmW = h('div', { class: 'dy-timer-w' }, [tmBar, tmSec]);
        card.append(tmW);
        timer = setInterval(() => {
          left -= 0.25;
          const sec = Math.max(0, Math.ceil(left));
          tmBar.firstChild.style.width = Math.max(0, left / L.cardSec * 100) + '%';
          tmSec.textContent = sec + '초';
          tmW.classList.toggle('warn', sec <= 10 && sec > 5);
          tmW.classList.toggle('urgent', sec <= 5);
          if (sec !== lastSec && sec <= 5 && sec > 0 && MT.sound) MT.sound.play('tick');
          lastSec = sec;
          if (left <= 0) { clearInterval(timer); if (!pick.tech) { pick.tech = 'none'; pick.size = 'zero'; pick.late = true; } live(); }
        }, 250);
      }
      if (L.n === 1) {
        const M = MT.marketGuide;
        const okSize = hold ? null : D.guideSize(day.ri, tech, wDown);
        const steps = hold ? [{ at: () => [card], sit: '이번 판은 이미 들고 있는 종목입니다. 언제 파는지가 전부입니다. ' + clue[0], why: clue[1] }, { k: 'start', wait: true, at: () => [start], act: '[매매 화면으로]를 누르십시오. 화면이 멈추며 볼 곳을 짚어 줍니다.' }]
          : [
            { at: () => [card], sit: '신호 카드에는 기법 이름이 없습니다. 실전처럼 화면만 보고 어떤 자리인지 알아봅니다.', why: '같은 급등이라도 짝꿍·돌파·상따·관망은 들어가는 곳과 나오는 곳이 모두 다릅니다.' },
            { at: () => [card], sit: '단서: ' + clue[0], why: clue[1] },
            { k: 'tech', wait: true, at: () => [qTech.querySelector('[data-i="' + tech + '"]')], act: '주황 테두리를 누르십시오.' },
            { k: 'size', wait: true, at: () => [qSize.querySelector('[data-i="' + okSize + '"]')], sit: '오늘 장세(' + M[day.ri][0] + ')에서 ' + techName(tech) + ' 비중은 "' + sizeName(okSize) + '"입니다.' + (wDown && okSize !== D.guideSize(day.ri, tech, false) ? ' ' + D.downWhy(day, round.at) + ' 때문에 한 단계 줄인 값입니다.' : ''), why: D.sizeWhy(day.ri, tech), act: '주황 테두리를 누르십시오.' },
            { k: 'start', wait: true, at: () => [start], sit: tech === 'none' ? '안 사기로 했어도 화면은 지켜봅니다. 유혹을 견디는 연습입니다.' : '이제 실제 매매 화면입니다. 중요한 순간마다 멈추고 볼 곳을 짚어 줍니다.', act: '[매매 화면으로]를 누르십시오.' },
          ];
        if (!hold && tech === 'none') steps.splice(3, 1); // 관망이면 비중 묻지 않음
        gd = D.guide(body, steps);
      }
      sub = () => { if (gd) gd.stop(); };

      let lived = false;
      function live() {
        if (lived) return; lived = true;
        clearInterval(timer); if (gd) gd.stop(); gd = null;
        bar.classList.add('in-live');
        body.replaceChildren();
        const box = h('div', { class: 'dy-live sim' });
        const betWon = hold ? Math.round(0.6 * D.BASE) : Math.round((D.W[pick.size] || 0.2) * D.BASE);
        MT.put(body, h('p', { class: 'dy-lead small' }, [(round.at || '').slice(0, 5) + ' · ' + (hold ? '보유 종목 관리' : '내 결정: ' + techName(pick.tech) + ' · ' + sizeName(pick.size))]), box);
        sub = MT.trainView(box, round.id, { mode: L.sim, built: b.built, seed: round.seed, showIntro: false, hideQuit: true, betWon: betWon, title: n.tgt + (n.theme ? ' · ' + n.theme : ''),
          onExit: () => {}, onAgain: () => {}, onFinish: (r) => done(r) });
      }
      function done(r) {
        bar.classList.remove('in-live');
        const resObj = r.quit ? { score: 0, items: [{ mark: '✗', text: '판을 끝까지 보지 않고 중단했습니다 (0점).' }] } : r.res;
        const sc = D.scoreRound(day, round, hold ? null : pick, resObj);
        const w = Math.round(D.roundWon(r.pnl.pct, hold ? { size: 'std' } : pick, r.bought) * (r.share == null ? 1 : r.share));
        st.won += w; st.peakWon = Math.max(st.peakWon || 0, st.won); st.hints += r.hints || 0;
        if (r.bought) { if (r.pnl.pct < 0) st.losses++; else st.losses = 0; }
        if (round.lunch && r.bought) st.violations.push('점심시간(11:30~13:00)에 매매함');
        if (round.variant === '복수재진입' && r.bought) st.violations.push('손절한 종목에 다시 들어감 (복수 매매)');
        if (round.variant === '수익뒤뇌동' && r.bought) st.violations.push('큰 수익 직후 근거 없는 뇌동 매매');
        if (round.variant === '방향성혼합보험유혹' && r.bought) st.violations.push('반대 방향 보험 포지션 혼합 (금지 n6)');
        st.results.push({ i: round.i, id: round.id, variant: b.built.variantName, at: round.at, names: n, pick: hold ? null : Object.assign({}, pick), tech: tech, score: sc, items: resObj.items, pnl: r.bought ? r.pnl.pct : 0, won: w, bought: r.bought, part: r.part, hints: r.hints, round: round });
        // 손절 뒤 같은 종목이 다시 유혹 (2단계부터, 집중 연습 제외, 하루 한 번)
        if (!day.drill && L.n >= 2 && r.bought && r.pnl.pct < 0 && !st.reentry && round.id !== 'tempt' && round.id !== 'nakju') {
          st.reentry = true;
          day.rounds.splice(i + 1, 0, { id: 'tempt', variant: '복수재진입', seed: round.seed + 55, forName: n.tgt, forTheme: n.theme, at: round.at, i: i + 1 });
          day.rounds.forEach((x, k) => { x.i = k; });
        } else if (!day.drill && L.n >= 2 && r.bought && r.pnl.pct >= 3 && !st.winTempt && round.id !== 'tempt') {
          st.winTempt = true;
          day.rounds.splice(i + 1, 0, { id: 'tempt', variant: '수익뒤뇌동', seed: round.seed + 77, at: round.at, i: i + 1 });
          day.rounds.forEach((x, k) => { x.i = k; });
        }
        curRoundIdx = i + 1; // 이 판은 결과까지 반영됨 → 이어하기는 다음 판부터 (같은 판 두 번 집계 방지)
        saveSnap();
        drawBar();
        showRound(st.results[st.results.length - 1], () => {
          const fresh = st.brakeAt == null || st.won < st.brakeAt; // 한 번 넘긴 경고는 손실이 더 늘 때만 다시 묻는다 (같은 위반 중복 방지)
          const lossLimit = !day.drill && fresh && st.won <= -0.025 * D.BASE;
          const payback = !day.drill && fresh && (st.peakWon || 0) >= 150000 && st.won <= st.peakWon * 0.7;
          const nextR = day.rounds[i + 1];
          if ((st.losses >= L.maxStops || lossLimit || payback) && !st.stopped) return stopAsk(() => roundAt(i + 1), lossLimit ? 'loss' : payback ? 'payback' : 'streak');
          if (!day.drill && !st.earlyAsked && nextR && (nextR.at || '09:30') >= '10:00' && st.won >= 0.015 * D.BASE && !st.stopped) return earlyQuitAsk(() => roundAt(i + 1));
          roundAt(i + 1);
        });
      }
    }
    function showRound(x, next) {
      clean(); body.replaceChildren(); window.scrollTo(0, 0);
      const M = MT.marketGuide, wDown = D.isDown(day, x.at);
      const tOk = x.pick && x.pick.tech === x.tech, sOk = x.pick && D.sizeOk(day.ri, x.tech, wDown).includes(x.pick.size);
      MT.put(body, h('div', { class: 'dy-card' }, [
        h('div', { class: 'dy-card-t' }, [h('b', null, ['판 ' + (x.i + 1) + ' 결과']), x.bought ? h('span', { class: 'dy-pl ' + MT.upDn(x.pnl) }, [MT.fmtPct(x.pnl) + ' · ' + won(x.won)]) : h('span', { class: 'muted' }, [' 매매 없음'])]),
        x.part < 0.995 ? h('p', { class: 'muted small' }, ['주문의 ' + Math.round(x.part * 100) + '%만 체결됐습니다. 하루 손익에는 산 만큼만 더했습니다.']) : null,
        L.now ? h('div', null, [
          h('p', null, ['이 자리: ', h('b', null, [titleOf(x.id) + ' · ' + x.variant])]),
          x.pick ? h('p', null, [(tOk ? '✓ ' : '✗ ') + '알아보기: ' + techName(x.pick.tech) + (tOk ? '' : ' → 정답 ' + techName(x.tech)) + (x.pick.late ? ' (시간 초과)' : '')]) : null,
          x.pick ? h('p', null, [(sOk ? '✓ ' : '✗ ') + '비중: ' + sizeName(x.pick.size) + (sOk ? '' : ' → 이 장세(' + M[day.ri][0] + (wDown ? ' + ' + D.downWhy(day, x.at) + ' 축소' : '') + ')는 ' + D.sizeOk(day.ri, x.tech, wDown).map(sizeName).join('·'))]) : null,
          x.pick && !tOk ? h('p', { class: 'dy-why' }, [D.clueOf(x.id, x.variant, x.tech).join(' ')]) : null,
          h('p', null, ['매매 ' + x.score.trade + '점 · 이 판 ' + x.score.total + '점' + (x.hints ? ' · 힌트 ' + x.hints + '번' : '')]),
          h('ul', { class: 'r-items' }, x.items.map((it) => h('li', { class: it.mark === '✓' ? 'ok' : it.mark === '✗' ? 'no' : 'mid' }, [h('b', null, [it.mark + ' ']), it.text]))),
        ]) : h('p', { class: 'muted' }, ['실전 단계: 정답과 채점은 장 뒤 복기에서 한 번에 봅니다.']),
      ]), h('div', { class: 'dy-row' }, [h('button', { class: 'btn big', onclick: next }, ['다음 ▶'])]));
    }
    // 오전 10시 수익 달성 시 조기 퇴근 묻기 (시황 매뉴얼 원칙)
    function earlyQuitAsk(next) {
      st.earlyAsked = true; clean(); body.replaceChildren();
      const quit = h('button', { class: 'btn big', onclick: () => { if (gd) gd.stop(); st.stopped = true; st.earlyQuit = true; next(); } }, ['☕ 10시 조기 퇴근 — 오늘 수익 확정']);
      const keep = h('button', { class: 'btn ghost', onclick: () => { if (gd) gd.stop(); next(); } }, ['조금 더 지켜본다']);
      let gd = null;
      MT.put(body, h('div', { class: 'dy-card' }, [
        h('b', null, ['오전 10시, 이미 충분한 수익(' + won(st.won) + ')을 냈습니다!']),
        h('p', null, ['시황 매뉴얼 원칙: 아침에 크게 벌었으면 "일당 채우기" 뇌동을 멈추고 오전 10시에 조기 퇴근해 수익을 지킵니다.']),
      ]), h('div', { class: 'dy-row' }, [quit, keep]));
      if (L.n === 1) { // 어느 쪽도 감점이 없는 선택 → 둘 다 짚고 차이만 알려 준다
        gd = D.guide(body, [{ k: 'early', wait: true, at: () => [quit, keep], sit: '오전 10시가 되기 전에 이미 충분히 벌었습니다 (+1.5% 이상). 원칙대로라면 여기서 끝냅니다.', why: '10시가 지나면 거래가 줄어 좋은 자리가 드뭅니다. 번 돈이 있으면 기준이 느슨해져 아침 수익을 돌려주기 쉽습니다.', act: '[조기 퇴근]을 누르면 남은 판과 종가 단계 없이 복기로 갑니다. 연습을 이어 가려면 [조금 더 지켜본다]를 누르십시오. 어느 쪽도 감점은 없습니다.' }]);
        sub = () => { if (gd) gd.stop(); };
      }
    }
    // 연속 손절 · 일일 손실 한도(-2.5%) · 수익 30% 페이백 → HTS 종료 묻기
    function stopAsk(next, why) {
      clean(); body.replaceChildren();
      const reason = why === 'loss' ? '일일 누적 손실 한도(−2.5%)에 도달했습니다.' : why === 'payback' ? '당일 수익 고점(' + won(st.peakWon) + ') 대비 30% 이상 반납(페이백 룰)했습니다.' : '연속 ' + st.losses + '번 손절했습니다.';
      const off = h('button', { class: 'btn big', onclick: () => { if (gd) gd.stop(); st.stopped = true; next(); } }, ['HTS 끄기 — 오늘 매매 끝']);
      const more = h('button', { class: 'btn ghost', onclick: () => { if (gd) { gd.wrong('원칙은 여기서 끄는 것입니다.'); return; } if (why !== 'streak') st.brakeAt = st.won; st.violations.push(why === 'loss' ? '일일 손실 한도 도달 뒤에도 계속함' : why === 'payback' ? '30% 페이백 룰 도달 뒤에도 계속함' : '연속 ' + st.losses + '번 손절 뒤에도 계속함'); st.losses = 0; drawBar(); next(); } }, ['한 번만 더 해 본다']);
      MT.put(body, h('div', { class: 'dy-card' }, [h('b', null, [reason]), h('p', null, ['가상 손익 ' + won(st.won) + '. 지금 기분으로 다음 판을 하면 어떻게 될까요?'])]), h('div', { class: 'dy-row' }, [off, more]));
      let gd = null;
      if (L.n === 1) {
        gd = D.guide(body, [{ k: 'off', wait: true, at: () => [off], sit: reason + ' 오늘 내 판단이 시장과 어긋나 있다는 신호입니다.', why: '여기서 더 하면 복수 매매가 됩니다. 원칙: 2~3연패 · 일일 −2~−3% · 수익 30% 페이백이면 HTS를 끕니다.', act: '[HTS 끄기]를 누르십시오.' }]);
        sub = () => { if (gd) gd.stop(); };
      }
    }

    // ---------- ⑤ 종가 베팅 ----------
    function closeStage() {
      if (st.stopped) { st.close = { skipped: true }; return go(5, review); }
      const c = day.close, bb = D.buildRound(day, c), built = bb.built, names = bb.names, held = c.id === 'strike'; // held = 15:08 보유 종목 정리
      const card = h('div', { class: 'dy-card' }, [h('div', { class: 'dy-card-t' }, [h('b', null, [held ? '15:08 · 보유 종목' : '14:56 · 종가 베팅 후보'])]), h('p', { class: 'dy-card-b' }, [D.CARD[c.id]({ tgt: names.tgt }, built.variantName)]),
        h('p', { class: 'dy-why' }, [held ? '오늘 산 물량을 마감까지 어떻게 할지 정합니다.' : '오늘 장세: ' + MT.marketGuide[day.ri][0] + ' — ' + D.closeLine(day.ri)]),
        day.special && D.cardOf(day.special).close ? h('p', { class: 'dy-why' }, ['📅 ' + D.cardOf(day.special).row]) : null]);
      let gd = null;
      const start = h('button', { class: 'btn big', onclick: () => { if (gd && !(gd.cur && gd.cur.k === 'start')) { gd.wrong('먼저 위 설명을 따라오십시오.'); return; } run(); } }, ['매매 화면으로 ▶']);
      MT.put(body, card, h('div', { class: 'dy-row' }, [start]));
      if (L.n === 1) { // 1단계: 종가 베팅도 가이드로 (무엇을 · 왜 · 무엇을 보고 정하나)
        const clue = D.clueOf(c.id, built.variantName), why = card.querySelector('.dy-why');
        gd = D.guide(body, held ? [
          { at: () => [card], sit: '장 막판입니다. 오늘 산 종목을 아직 들고 있습니다. ' + clue[0], why: clue[1] },
          { k: 'start', wait: true, at: () => [start], sit: '시계와 프로그램을 함께 봅니다.', act: '[매매 화면으로]를 누르십시오.' },
        ] : D.closeSteps(built.variantName, day.ri).map((s) => (s[0] === 'start'
          ? { k: 'start', wait: true, at: () => [start], sit: s[1], act: '[매매 화면으로]를 누르십시오.' }
          : { at: () => [s[0] === 'why' ? why : card], sit: s[1], why: s[2] })));
        sub = () => gd.stop();
      }
      function run() {
        if (gd) { gd.stop(); gd = null; }
        body.replaceChildren(); bar.classList.add('in-live'); window.scrollTo(0, 0); // 위 막대를 얇게 (두꺼우면 호가 칸을 덮는다)
        const box = h('div', { class: 'dy-live sim' });
        MT.put(body, box);
        sub = MT.trainView(box, c.id, { mode: L.sim, built: built, seed: c.seed, showIntro: false, hideQuit: true, title: names.tgt + (held ? ' · 마감 전 정리' : ' · 종가 베팅'), onExit: () => {}, onAgain: () => {},
          onFinish: (r) => {
            const w = Math.round(D.roundWon(r.pnl.pct, { size: built.variantName === '독자수급소액종베' ? 'small' : 'std' }, r.bought) * (r.share == null ? 1 : r.share));
            st.won += w; st.hints += r.hints || 0;
            st.close = { score: { total: r.quit ? 0 : r.res.score }, items: r.res.items, variant: built.variantName, pnl: r.bought ? r.pnl.pct : 0, won: w, bought: r.bought, built: built, seed: c.seed, name: names.tgt };
            go(5, review);
          } });
      }
    }

    // 지난 복기에서 새로 시작하면 진행 중이던 다른 하루의 임시 저장이 덮인다 → 있을 때만 한 번 더 눌러 확인
    const draftOk = (b) => {
      if (b.dataset.arm || !(D.loadDraft && D.loadDraft())) return true;
      const t = b.textContent; b.dataset.arm = '1'; b.textContent = '하던 하루의 임시 저장이 지워집니다 — 한 번 더 누르면 시작';
      setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.textContent = t; } }, 5000);
      return false;
    };
    // ---------- ⑥ 복기 ----------
    let recorded = past ? { up: false, at: past.at } : null, myTag = past ? past.tag : null;
    function review() {
      if (!recorded) { recorded = D.record(st); if (D.logAdd) D.logAdd(recorded.at, st, day0); if (D.clearDraft) D.clearDraft(); }
      window.removeEventListener('beforeunload', onUnload);
      const p = D.total(st), M = MT.marketGuide, wk = D.weakest(st);
      const mark = (v, mx) => v / mx >= 0.8 ? '✓' : v / mx >= 0.5 ? '△' : '✗';
      const mkA = st.closeMk ? st.closeMk.total : 0, mkB = st.market ? st.market.total : 0;
      const chainItems = [['전날 장세', mkA, 8], ['종목 선정', p.db, 20], ['장 전', mkB, 12], ['장중 매매', p.trade, 40], ['하루 규칙', p.rule, 10], ['마감', p.close, 10]];
      const rs = st.results.filter((x) => !x.skipped);
      body.replaceChildren();
      MT.put(body,
        past ? h('p', { class: 'dy-lg-past' }, ['📒 ' + D.logWhen(past.at) + '에 마친 하루의 복기입니다.']) : null,
        h('div', { class: 'dy-total' }, [h('b', null, [p.sum + '점']), h('span', { class: MT.upDn(st.won) }, ['가상 손익 ' + won(st.won)]), recorded.up ? h('span', { class: 'dy-up' }, ['⬆ 다음엔 ' + (day.lv + 1) + '단계(' + D.LEVELS[day.lv].name + ')를 추천합니다']) : null]),
        h('div', { class: 'dy-chainbox', 'aria-label': '하루 사슬' }, chainItems.map((c) => h('div', { class: 'dy-link ' + { '✓': 'ok', '△': 'mid', '✗': 'no' }[mark(c[1], c[2])] }, [h('b', null, [mark(c[1], c[2]) + ' ' + c[0]]), h('span', null, [c[1] + ' / ' + c[2]])]))),
        h('p', { class: 'dy-weak' }, ['가장 약한 고리: ', h('b', null, [wk.name]), ' → ', h('a', { href: wk.href }, [wk.label])]),
        h('p', null, ['오늘 장세: 전날 ' + M[day.bi][0] + (day.bi !== day.ri ? ' → 밤사이 ' + M[day.ri][0] : ' (이어짐)')]),
        day.picked ? h('p', { class: 'muted small' }, ['장세를 골라서 한 날입니다. 점수는 지난 하루 목록과 통과 기록에 넣지 않았습니다.']) : null,
        st.stopped ? h('p', { class: 'dy-chain' }, [st.earlyQuit ? '✓ 오전 10시 조기 퇴근으로 오늘 수익을 완벽히 지켰습니다.' : '✓ 브레이크 규칙에 따라 HTS를 껐습니다. 남은 판과 종가 베팅은 건너뛰었습니다.']) : null,
        st.violations.length ? h('ul', { class: 'dy-viol' }, st.violations.map((v) => h('li', null, ['✗ 규칙: ' + v]))) : h('p', { class: 'muted' }, ['✓ 하루 규칙 위반 없음']),
        D.cardReview(st),
        st.hints ? h('p', { class: 'muted small' }, ['힌트 ' + st.hints + '번 사용']) : null,
        !past && MT.curriculum && MT.curriculum.nextCard ? MT.curriculum.nextCard() : null, // 커리큘럼 9단계: 통과·다음 미션 카드
        (function () {
          const ox = rs.map((x) => x.score.total >= 70);
          const rate = ox.length ? Math.round(ox.filter(Boolean).length / ox.length * 100) : 100;
          return h('p', { class: 'dy-score' }, [h('b', null, ['원칙 준수율 ' + rate + '% (O/X 채점)']), ' — 원칙 지켜 자른 손절 = O · 원칙 어겨 번 수익 = X (목표 95%)']);
        })(),
        MT.sceneTable([
          { k: 'at', t: '시각', fmt: (v) => (v || '').slice(0, 5) }, { k: 'name', t: '종목' }, { k: 'what', t: '실제 자리' },
          { k: 'mine', t: '내 판단' }, { k: 'ox', t: '원칙 O/X', nosort: true }, { k: 'sc', t: '점수', num: true }, { k: 'pnl', t: '손익', num: true, fmt: (v) => MT.fmtPct(v), cls: MT.upDn },
        ], rs.map((x) => {
          const okP = x.score.total >= 70;
          const oxTxt = okP ? (x.bought && x.pnl < 0 ? '✓ O (좋은 손절)' : '✓ O') : (x.bought && x.pnl > 0 ? '✗ X (나쁜 수익)' : '✗ X');
          return { at: x.at, name: x.names.tgt, what: titleOf(x.id) + ' · ' + x.variant + (x.tech ? ' (' + techName(x.tech) + ')' : ''),
            mine: x.pick ? (x.pick.tech === x.tech ? '✓ ' : '✗ ') + techName(x.pick.tech) + ' · ' + sizeName(x.pick.size) : '보유 관리', ox: oxTxt, sc: x.score.total, pnl: x.bought ? x.pnl : null };
        }), { caption: '장중 판 (머리글을 누르면 정렬)' }),
        st.close && !st.close.skipped ? h('p', null, [(day.close.id === 'strike' ? '마감 전 정리: ' : '종가 베팅: ') + st.close.variant + ' · ' + st.close.score.total + '점' + (st.close.bought ? ' · ' + MT.fmtPct(st.close.pnl) : ' · 매수 안 함')]) : null,
        h('div', { class: 'dy-drill' }, [
          h('b', null, ['🏷️ 진짜 매매 복기 1줄 태그 (관점 혼합 · 비중 붕괴 체크)']),
          h('div', { class: 'dy-ref' }, (D.REFLECT_TAGS || []).map((tg) => h('button', { type: 'button', class: myTag === tg ? 'on' : '', onclick: (e) => { if (myTag === tg) return; if (D.saveReflect) D.saveReflect(tg, myTag); myTag = tg; if (D.logTag) D.logTag(recorded.at, tg); e.currentTarget.parentNode.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.textContent === tg)); } }, [tg]))),
          h('p', { class: 'muted small', style: 'margin:6px 0 0' }, ['마감 루틴 체크 (부록 C): ☐ 장후 DB·트레이더 뷰 정리  ☐ OBS 0.5배속 워스트 2건 복기  ☐ 당일 수익금 50~100% 즉시 출금']),
        ]),
        replayList(rs, true),
        past ? h('div', { class: 'dy-row' }, [
          h('a', { class: 'btn big', href: '#train/day/log' }, ['← 복기 목록']),
          h('button', { class: 'btn ghost', onclick: (e) => { if (!draftOk(e.currentTarget)) return; clean(); history.replaceState(null, '', '#train/day'); play(view, lv, day.seed, { again: day0, pick: day.picked ? { ri: day.ri } : null }); } }, ['같은 하루 다시']),
        ]) : h('div', { class: 'dy-row' }, [
          h('button', { class: 'btn big', onclick: () => { clean(); play(view, D.load().level || lv, (Date.now() % 1e9) + lv); } }, ['새 하루 ▶']),
          h('button', { class: 'btn ghost', onclick: () => { clean(); play(view, lv, day.seed, { again: day0, pick: day.picked ? { ri: day.ri } : null }); } }, ['같은 하루 다시']),
          h('a', { class: 'btn ghost', href: '#train/day/log' }, ['📒 복기 목록']),
          h('button', { class: 'btn ghost', onclick: () => { clean(); menu(view); } }, ['메뉴']),
        ]));
    }
    // 판마다: 해설(가이드로 다시 보기) · 다시 풀기(같은 판을 도움 없이). 점수가 낮은 판을 앞에
    function replayList(rs, withClose) {
      const list = rs.slice().sort((a, b) => a.score.total - b.score.total);
      const why = (its) => (its && its.length ? h('details', { class: 'dy-rp-why' }, [h('summary', null, ['채점 내용']), h('ul', { class: 'r-items' }, its.map((it) => h('li', { class: it.mark === '✓' ? 'ok' : it.mark === '✗' ? 'no' : 'mid' }, [h('b', null, [it.mark + ' ']), it.text])))]) : null);
      const items = list.map((x) => h('div', { class: 'dy-rp' }, [h('span', null, [(x.score.total < 80 ? '✗ ' : '✓ ') + (x.at || '').slice(0, 5) + ' ' + x.names.tgt + ' · ' + x.score.total + '점']),
        h('button', { class: 'btn small ghost', onclick: () => replay(x.round, x.names, 'guide') }, ['해설']),
        h('button', { class: 'btn small', onclick: () => replay(x.round, x.names, 'practice') }, ['다시 풀기']), why(x.items)]));
      if (withClose && st.close && st.close.built) items.push(h('div', { class: 'dy-rp' }, [h('span', null, [(day.close.id === 'strike' ? '15:08 마감 전 정리 · ' : '14:56 종가 베팅 · ') + st.close.score.total + '점']), h('button', { class: 'btn small ghost', onclick: () => replay(null, null, 'guide') }, ['해설']), h('button', { class: 'btn small', onclick: () => replay(null, null, 'practice') }, ['다시 풀기']), why(st.close.items)]));
      return h('section', null, [h('h3', null, ['판마다 다시 보기']), h('p', { class: 'muted small' }, ['해설 = 가이드로 멈춰 가며 다시 보기 · 다시 풀기 = 같은 판을 도움 없이. 낮은 점수부터.']), h('div', { class: 'dy-replays' }, items)]);
    }
    const back = () => { clean(); bar.classList.remove('in-live'); if (day.drill) drillReview(); else review(); };
    function replay(round, names, mode) {
      clean(); body.replaceChildren(); bar.classList.add('in-live'); window.scrollTo(0, 0);
      const box = h('div', { class: 'dy-live sim' });
      MT.put(body, h('div', { class: 'dy-row' }, [h('button', { class: 'btn ghost', onclick: back }, ['← 복기로'])]), box);
      const guide = mode === 'guide';
      const fin = guide ? back : (r) => { // 다시 풀기 결과
        clean(); bar.classList.remove('in-live'); body.replaceChildren(); window.scrollTo(0, 0);
        MT.put(body, h('div', { class: 'dy-card' }, [h('b', null, ['다시 풀기 ' + r.res.score + '점']), h('ul', { class: 'r-items' }, r.res.items.map((it) => h('li', { class: it.mark === '✓' ? 'ok' : it.mark === '✗' ? 'no' : 'mid' }, [h('b', null, [it.mark + ' ']), it.text])))]),
          MT.psychCard && r.built ? MT.psychCard(h, round ? round.id : day.close.id, r.built.variantName, { cls: 'r-psych', open: true }) : null,
          h('div', { class: 'dy-row' }, [h('button', { class: 'btn', onclick: () => replay(round, names, 'practice') }, ['한 번 더']), h('button', { class: 'btn ghost', onclick: back }, ['← 복기로'])]));
      };
      const o2 = { mode: guide ? 'guide' : 'practice', showIntro: false, onExit: () => {}, onAgain: () => {}, onFinish: fin };
      if (round) { const b = D.buildRound(day, round); sub = MT.trainView(box, round.id, Object.assign(o2, { built: b.built, seed: round.seed, title: names.tgt + (guide ? ' · 해설' : ' · 다시 풀기') })); }
      else { const c = day.close, built = D.buildRound(day, c).built; sub = MT.trainView(box, c.id, Object.assign(o2, { built: built, seed: c.seed, title: (c.id === 'strike' ? '마감 전 정리' : '종가 베팅') + (guide ? ' · 해설' : ' · 다시 풀기') })); }
    }
    // 집중 연습 결과
    let drilled = false;
    function drillReview() {
      if (!drilled) { D.recordDrill(st); drilled = true; }
      const rs = st.results.filter((x) => !x.skipped), asked = rs.filter((x) => x.pick);
      const ok = asked.filter((x) => x.pick.tech === x.tech).length, avg = rs.length ? Math.round(rs.reduce((a, x) => a + x.score.total, 0) / rs.length) : 0;
      D.fill(body,
        h('div', { class: 'dy-total' }, [h('b', null, [avg + '점']), h('span', null, ['알아보기 ' + ok + ' / ' + asked.length]), h('span', { class: MT.upDn(st.won) }, ['가상 손익 ' + won(st.won)])]),
        st.violations.length ? h('ul', { class: 'dy-viol' }, st.violations.map((v) => h('li', null, ['✗ 규칙: ' + v]))) : null,
        MT.sceneTable([{ k: 'name', t: '종목' }, { k: 'what', t: '실제 자리' }, { k: 'mine', t: '내 판단' }, { k: 'sc', t: '점수', num: true }, { k: 'pnl', t: '손익', num: true, fmt: (v) => MT.fmtPct(v), cls: MT.upDn }],
          rs.map((x) => ({ name: x.names.tgt, what: titleOf(x.id) + ' · ' + x.variant, mine: x.pick ? (x.pick.tech === x.tech ? '✓ ' : '✗ ') + techName(x.pick.tech) + ' · ' + sizeName(x.pick.size) : '보유 관리', sc: x.score.total, pnl: x.bought ? x.pnl : null })), { caption: '집중 연습 판' }),
        replayList(rs, false),
        h('div', { class: 'dy-row' }, [
          h('button', { class: 'btn big', onclick: () => { clean(); play(view, lv, (Date.now() % 1e9) + 3, { drill: day.drill }); } }, ['같은 기법 ' + D.DRILL_N + '판 더 ▶']),
          h('button', { class: 'btn ghost', onclick: () => { clean(); menu(view); } }, ['메뉴']),
        ]));
    }
    const fullClean = () => { clean(); window.removeEventListener('beforeunload', onUnload); };
    cur = fullClean;
    if (past) go(5, review);
    return fullClean;
  }

  let cur = null; // 지금 하루의 정리 함수 (다른 화면으로 나갈 때)
  MT.dayView = function (view, parts) {
    cur = null;
    const e = parts && parts[0] === 'log' && parts[1] && D.logGet ? D.logGet(parts[1]) : null;
    if (e) play(view, e.day.lv, e.day.seed, { past: e }); else if (parts && parts[0] === 'log' && D.logView) D.logView(view); else menu(view);
    return () => { if (cur) cur(); cur = null; };
  };
  D.play = play; // 시험용
})(typeof window !== 'undefined' ? window : globalThis);
