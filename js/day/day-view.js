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
    const g = D.load();
    view.replaceChildren();
    const lvBox = h('div', { class: 'dy-lv' });
    let lv = g.level || 1;
    const drawLv = () => lvBox.replaceChildren(...D.LEVELS.map((L) => h('button', { type: 'button', class: 'dy-lvb' + (lv === L.n ? ' on' : ''), 'aria-pressed': String(lv === L.n),
      onclick: () => { lv = L.n; g.level = lv; D.save(g); drawLv(); } }, [h('b', null, [L.n + '단계 · ' + L.name + (L.n === (g.rec || 1) ? ' · 추천' : '')]), h('small', null, [L.desc])])));
    drawLv();
    const days = g.days.slice(-10);
    const avg = (k, mx) => days.length ? Math.round(days.reduce((a, d) => a + d.parts[k], 0) / days.length / mx * 100) : null;
    MT.put(view,
      h('h2', null, ['📅 하루 실전 · 게임 모드']),
      h('p', { class: 'dy-lead' }, ['전날 장세 판단 → 종목 선정 → 장 전 확인 → 골든타임 매매 → 종가 베팅 → 복기. 하루 전체를 한 판으로 연습합니다. 장중 신호는 기법 이름 없이 섞여 나오고, 앞 단계의 판단이 뒤로 이어집니다.']),
      h('div', { class: 'dy-chainline' }, STG.map((s, i) => h('span', null, [(i + 1) + ' ' + s]))),
      lvBox,
      h('div', { class: 'dy-row' }, [
        h('button', { class: 'btn big', onclick: () => play(view, lv, D.daySeed(null, lv)) }, ['▶ 오늘의 하루']),
        h('button', { class: 'btn', onclick: () => play(view, lv, (Date.now() % 1e9) + lv) }, ['새 하루 (무작위)']),
      ]),
      drillBox(view, g, () => lv),
      h('p', { class: 'muted small' }, ['"오늘의 하루"는 날짜마다 같은 판입니다. 반복 연습은 "새 하루"로 — 장세 6가지 × 상황 조합이 매번 바뀌고, 약했던 기법이 더 자주 나옵니다. 단계는 언제든 고를 수 있습니다. 가이드 없이 실전처럼 하려면 3단계. 80점을 넘기면 다음 단계를 추천합니다.']),
      stats(g, avg, days),
      codex(g),
      g.days.length ? h('details', { class: 'dy-hist' }, [h('summary', null, ['지난 하루 (' + g.days.length + '일)']),
        MT.sceneTable([{ k: 'at', t: '날짜', num: true, fmt: (v) => new Date(v).toLocaleDateString('ko-KR') }, { k: 'lv', t: '단계', num: true }, { k: 'ri', t: '장세', fmt: (v) => MT.marketGuide[v][0] },
          { k: 'sum', t: '점수', num: true }, { k: 'won', t: '가상 손익', num: true, fmt: won, cls: MT.upDn }],
        g.days.slice().reverse().map((d) => ({ at: d.at, lv: d.lv, ri: d.ri, sum: d.parts.sum, won: d.won })))]) : null,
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
    return h('div', null, [stats(g, avg, days), codex(g), h('p', null, [h('a', { class: 'btn', href: '#train/day' }, ['📅 하루 실전으로 →'])])]);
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
    ['속보추격', '잡주VI', '점심휩쏘', '복수재진입'].forEach((v) => all.push('tempt:' + v));
    MT.scenarioById('jongga').variants.forEach((v) => all.push('jongga:' + v));
    const uniq = [...new Set(all)];
    const got = uniq.filter((k) => C[k] && C[k].best >= 80).length;
    return h('details', { class: 'dy-codex' }, [h('summary', null, ['상황 도감 ' + got + ' / ' + uniq.length + ' (80점 넘긴 상황)']),
      h('div', { class: 'dy-cx' }, uniq.map((k) => { const [id, v] = k.split(':'), c = C[k]; return h('span', { class: 'dy-cxi' + (c ? c.best >= 80 ? ' ok' : ' seen' : '') }, [(c ? c.best >= 80 ? '★ ' : '○ ' : '? ') + titleOf(id) + ' · ' + (c ? v : '???')]); }))]);
  }

  // ---------- 하루 한 판 ----------
  function play(view, lv, seed, o) {
    o = o || {};
    const L = D.LEVELS[lv - 1], g0 = D.load();
    const T = g0.tech || {};
    const focus = Object.keys(T).filter((k) => T[k].n >= 2 && T[k].ok / T[k].n < 0.7);
    const seen = g0.codex || {};
    const day = o.drill ? D.drillPlan(seed, lv, o.drill, seen) : D.plan(seed, lv, focus, { seen: seen });
    const st = D.newState(day);
    let sub = null, timer = null, stage = 0;
    const clean = () => { if (sub) { try { sub(); } catch (e) { /* 이미 정리됨 */ } } sub = null; clearInterval(timer); };
    view.replaceChildren();
    const bar = h('div', { class: 'dy-top' });
    const body = h('div', { class: 'dy-body' });
    MT.put(view, bar, body);
    const drawBar = () => D.fill(bar, 
      day.drill ? h('div', { class: 'dy-steps' }, [h('span', { class: 'now' }, ['🎯 집중 연습 · ' + techName(day.drill) + ' · 장세 ' + MT.marketGuide[day.ri][0]])]) : h('div', { class: 'dy-steps' }, STG.map((s, i) => h('span', { class: i === stage ? 'now' : i < stage ? 'done' : '' }, [(i < stage ? '✓ ' : (i + 1) + ' ') + s]))),
      h('div', { class: 'dy-acct' }, [h('span', { class: 'badge b-guide' }, [lv + '단계 · ' + L.name]), ' 가상 손익 ', h('b', { class: MT.upDn(st.won) }, [won(st.won)]), ' · 연속 손절 ' + st.losses + '/' + L.maxStops,
        h('button', { class: 'btn small ghost', onclick: () => { if (stage >= 5 || confirm((day.drill ? '집중 연습' : '하루') + '를 그만둘까요? 기록은 남지 않습니다.')) { clean(); menu(view); } } }, ['그만'])]));
    const go = (k, fn) => { clean(); stage = k; drawBar(); body.replaceChildren(); window.scrollTo(0, 0); fn(); };

    if (day.drill) go(3, () => roundAt(0));
    else go(0, () => { sub = D.closeView(body, st, L, () => go(1, () => { sub = D.dbView(body, st, L, () => go(2, () => { sub = D.marketView(body, st, L, () => go(3, () => roundAt(0))); })); })); });

    // ---------- ④ 골든타임 ----------
    function roundAt(i) {
      if (st.stopped || i >= day.rounds.length) { day.rounds.slice(i).forEach((r) => st.results.push({ i: r.i, id: r.id, variant: r.variant, at: r.at, skipped: true })); return day.drill ? go(5, drillReview) : go(4, closeStage); }
      const round = day.rounds[i], b = D.buildRound(day, round), n = b.names, tech = D.techOf(round.id, b.built.variantName || round.variant), hold = D.isHold(Object.assign({}, round, { variant: b.built.variantName || round.variant }));
      clean(); drawBar(); body.replaceChildren(); window.scrollTo(0, 0);
      const pick = {};
      const myRank = (() => { if (!n.inDb || !st.mine) return null; const o = st.mine.order[n.theme] || []; return o.indexOf(n.tgt) + 1; })();
      const inMine = st.mine && st.mine.picked.includes(n.tgt);
      const chain = day.drill || round.id === 'nakju' || round.id === 'tempt' ? null : n.fresh ? '오늘 새로 뜬 테마 — 어제 DB에는 없었습니다.'
        : inMine ? '✓ 내 관심종목 (' + n.theme + (myRank ? ' · 내가 정한 ' + myRank + '등' : '') + ')' + (myRank && n.rank && myRank !== n.rank ? ' ✗ 실제 서열은 ' + n.rank + '등 — 어제 서열이 틀렸습니다' : '')
          : '✗ 내 DB에 없던 종목 — 실전이라면 이 신호를 놓쳤을 수 있습니다';
      const card = h('div', { class: 'dy-card' }, [
        h('div', { class: 'dy-card-t' }, [h('b', null, [(round.at || '').slice(0, 5) + ' · ' + (hold ? '보유 종목' : '신호')]), h('span', { class: 'muted small' }, [' 판 ' + (i + 1) + ' / ' + day.rounds.length])]),
        h('p', { class: 'dy-card-b' }, [D.CARD[round.id] ? D.CARD[round.id](n, b.built.variantName) : (MT.scenarioById(round.id) || {}).scene]),
        chain ? h('p', { class: 'dy-chain ' + (/✗/.test(chain) ? 'bad' : '') }, [chain]) : null,
      ]);
      const start = h('button', { class: 'btn big', disabled: !hold, onclick: () => { if (gd && !(gd.cur && gd.cur.k === 'start')) { gd.wrong('먼저 위 설명을 따라오십시오.'); return; } live(); } }, ['매매 화면으로 ▶']);
      let gd = null;
      const qTech = h('div', { class: 'dy-q', 'data-q': 'tech' }), qSize = h('div', { class: 'dy-q', 'data-q': 'size' });
      const ready = () => { start.disabled = !(pick.tech && pick.size); };
      const drawQ = (box, k, list, title, okFn) => D.fill(box, h('b', null, [title]), ...list.map((x) => h('button', { type: 'button', class: 'dy-opt' + (pick[k] === x[0] ? ' on' : ''), 'data-i': x[0], 'aria-pressed': String(pick[k] === x[0]),
        onclick: () => {
          if (gd) { if (!(gd.cur && gd.cur.k === k)) { gd.wrong('먼저 위 설명을 따라오십시오.'); return; } if (!okFn(x[0])) { gd.wrong('아직 아닙니다. 주황 테두리를 보십시오.'); return; } }
          pick[k] = x[0]; if (k === 'tech' && x[0] === 'none') pick.size = 'zero';
          drawQ(qTech, 'tech', D.TECH, '무엇을 할까?', (v) => v === tech); drawQ(qSize, 'size', D.SIZES, '얼마나?', (v) => D.sizeOk(day.ri, tech).includes(v)); ready();
          if (gd) gd.next();
        } }, [x[1]])));
      const colL = h('div', { class: 'dy-col' }, [L.n < 3 ? D.howBox('round', L) : null, card]), colR = h('div', { class: 'dy-col' });
      MT.put(body, h('div', { class: 'dy-split' }, [colL, colR]));
      if (!hold) {
        drawQ(qTech, 'tech', D.TECH, '무엇을 할까?', (v) => v === tech);
        drawQ(qSize, 'size', D.SIZES, '얼마나?', (v) => D.sizeOk(day.ri, tech).includes(v));
        MT.put(colR, qTech, qSize);
      } else MT.put(colR, h('p', { class: 'dy-why' }, ['들고 있는 종목은 미리 정한 탈출 신호(3-Strike: 시가 이탈 · 프로그램 매도 · 체결 끊김)가 나올 때 팝니다. 신호가 없으면 들고 갑니다.']));
      MT.put(colR, h('div', { class: 'dy-row' }, [start]));
      if (L.cardSec && !hold) { // 3단계: 20초 안에 결정, 넘기면 관망
        let left = L.cardSec;
        const tm = h('div', { class: 'dy-timer' }, [h('i', { style: 'width:100%' })]);
        card.append(tm);
        timer = setInterval(() => { left -= 0.25; tm.firstChild.style.width = Math.max(0, left / L.cardSec * 100) + '%'; if (left <= 0) { clearInterval(timer); if (!pick.tech) { pick.tech = 'none'; pick.size = 'zero'; pick.late = true; } live(); } }, 250);
      }
      if (L.n === 1) {
        const M = MT.marketGuide;
        const okSize = hold ? null : D.sizeOk(day.ri, tech)[0];
        const steps = hold ? [{ at: () => [card], sit: '이번 판은 이미 들고 있는 종목입니다.', why: '보유 종목 관리는 "언제 파는가"가 전부입니다. 탈출 신호가 나오면 바로, 없으면 들고 갑니다.' }, { k: 'start', wait: true, at: () => [start], act: '[매매 화면으로]를 누르십시오. 화면이 멈추며 볼 곳을 짚어 줍니다.' }]
          : [
            { at: () => [card], sit: '신호 카드에는 기법 이름이 없습니다. 실전처럼 화면만 보고 어떤 자리인지 알아봅니다.', why: '같은 급등이라도 짝꿍·돌파·상따·관망은 들어가는 곳과 나오는 곳이 모두 다릅니다.' },
            { at: () => [card], sit: '단서: ' + D.CLUE[tech] },
            { k: 'tech', wait: true, at: () => [qTech.querySelector('[data-i="' + tech + '"]')], act: '주황 테두리를 누르십시오.' },
            { k: 'size', wait: true, at: () => [qSize.querySelector('[data-i="' + okSize + '"]')], sit: '비중은 아침에 정한 장세가 정합니다: ' + M[day.ri][0] + ' → ' + M[day.ri][3] + '.', why: tech === 'none' ? '사지 않으니 비중도 없습니다.' : M[day.ri][4], act: '주황 테두리를 누르십시오.' },
            { k: 'start', wait: true, at: () => [start], sit: tech === 'none' ? '안 사기로 했어도 화면은 지켜봅니다. 유혹을 견디는 연습입니다.' : '이제 실제 매매 화면입니다. 중요한 순간마다 멈추고 볼 곳을 짚어 줍니다.', act: '[매매 화면으로]를 누르십시오.' },
          ];
        if (!hold && tech === 'none') steps.splice(3, 1); // 관망이면 비중 묻지 않음
        gd = D.guide(body, steps);
      }
      sub = () => { if (gd) gd.stop(); };

      function live() {
        clearInterval(timer); if (gd) gd.stop(); gd = null;
        body.replaceChildren();
        const box = h('div', { class: 'dy-live sim' });
        MT.put(body, h('p', { class: 'dy-lead small' }, [(round.at || '').slice(0, 5) + ' · ' + (hold ? '보유 종목 관리' : '내 결정: ' + techName(pick.tech) + ' · ' + sizeName(pick.size))]), box);
        sub = MT.trainView(box, round.id, { mode: L.sim, built: b.built, seed: round.seed, showIntro: false, title: n.tgt + (n.theme ? ' · ' + n.theme : ''),
          onExit: () => {}, onAgain: () => {}, onFinish: (r) => done(r) });
      }
      function done(r) {
        if (r.quit) r = Object.assign({}, r, { res: { score: 0, items: [{ mark: '✗', text: '판을 중간에 그만둠 — 0점' }] }, bought: false, pnl: { pct: 0 } }); // 중간 그만둠은 0점 (유혹 판 100점 꼼수 차단)
        const sc = D.scoreRound(day, round, hold ? null : pick, r.res);
        const w = D.roundWon(r.pnl.pct, hold ? { size: 'std' } : pick, r.bought);
        st.won += w; st.hints += r.hints || 0;
        if (r.bought) { if (r.pnl.pct < 0) st.losses++; else st.losses = 0; }
        if (round.lunch && r.bought) st.violations.push('점심시간(11:30~13:00)에 매매함');
        if (round.variant === '복수재진입' && r.bought) st.violations.push('손절한 종목에 다시 들어감 (복수 매매)');
        st.results.push({ i: round.i, id: round.id, variant: b.built.variantName, at: round.at, names: n, pick: hold ? null : Object.assign({}, pick), tech: tech, score: sc, items: r.res.items, pnl: r.bought ? r.pnl.pct : 0, won: w, bought: r.bought, hints: r.hints, round: round });
        // 손절 뒤 같은 종목이 다시 유혹 (2단계부터, 하루 한 번)
        if (L.n >= 2 && r.bought && r.pnl.pct < 0 && !st.reentry && round.id !== 'tempt' && round.id !== 'nakju') {
          st.reentry = true;
          day.rounds.splice(i + 1, 0, { id: 'tempt', variant: '복수재진입', seed: round.seed + 55, forName: n.tgt, forTheme: n.theme, at: round.at, i: i + 1 });
          day.rounds.forEach((x, k) => { x.i = k; });
        }
        drawBar();
        showRound(st.results[st.results.length - 1], () => {
          if (st.losses >= L.maxStops && !st.stopped) return stopAsk(() => roundAt(i + 1));
          roundAt(i + 1);
        });
      }
    }
    function showRound(x, next) {
      clean(); body.replaceChildren(); window.scrollTo(0, 0);
      const M = MT.marketGuide;
      const tOk = x.pick && x.pick.tech === x.tech, sOk = x.pick && D.sizeOk(day.ri, x.tech).includes(x.pick.size);
      MT.put(body, h('div', { class: 'dy-card' }, [
        h('div', { class: 'dy-card-t' }, [h('b', null, ['판 ' + (x.i + 1) + ' 결과']), x.bought ? h('span', { class: 'dy-pl ' + MT.upDn(x.pnl) }, [MT.fmtPct(x.pnl) + ' · ' + won(x.won)]) : h('span', { class: 'muted' }, [' 매매 없음'])]),
        L.now ? h('div', null, [
          h('p', null, ['이 자리: ', h('b', null, [titleOf(x.id) + ' · ' + x.variant])]),
          x.pick ? h('p', null, [(tOk ? '✓ ' : '✗ ') + '알아보기: ' + techName(x.pick.tech) + (tOk ? '' : ' → 정답 ' + techName(x.tech)) + (x.pick.late ? ' (시간 초과)' : '')]) : null,
          x.pick ? h('p', null, [(sOk ? '✓ ' : '✗ ') + '비중: ' + sizeName(x.pick.size) + (sOk ? '' : ' → 이 장세(' + M[day.ri][0] + ')는 ' + D.sizeOk(day.ri, x.tech).map(sizeName).join('·'))]) : null,
          x.pick && !tOk ? h('p', { class: 'dy-why' }, [D.CLUE[x.tech]]) : null,
          h('p', null, ['매매 ' + x.score.trade + '점 · 이 판 ' + x.score.total + '점' + (x.hints ? ' · 힌트 ' + x.hints + '번' : '')]),
          h('ul', { class: 'r-items' }, x.items.map((it) => h('li', { class: it.mark === '✓' ? 'ok' : it.mark === '✗' ? 'no' : 'mid' }, [h('b', null, [it.mark + ' ']), it.text]))),
        ]) : h('p', { class: 'muted' }, ['실전 단계: 정답과 채점은 장 뒤 복기에서 한 번에 봅니다.']),
      ]), h('div', { class: 'dy-row' }, [h('button', { class: 'btn big', onclick: next }, ['다음 ▶'])]));
    }
    // 연속 손절 → HTS 종료 묻기 (원칙: 연속 2~3번 손절이면 그날 끝)
    function stopAsk(next) {
      clean(); body.replaceChildren();
      const off = h('button', { class: 'btn big', onclick: () => { if (gd) gd.stop(); st.stopped = true; next(); } }, ['HTS 끄기 — 오늘 매매 끝']);
      const more = h('button', { class: 'btn ghost', onclick: () => { if (gd) { gd.wrong('원칙은 여기서 끄는 것입니다.'); return; } st.violations.push('연속 ' + st.losses + '번 손절 뒤에도 계속함'); st.losses = 0; drawBar(); next(); } }, ['한 번만 더 해 본다']);
      MT.put(body, h('div', { class: 'dy-card' }, [h('b', null, ['연속 ' + st.losses + '번 손절했습니다.']), h('p', null, ['가상 손익 ' + won(st.won) + '. 지금 기분으로 다음 판을 하면 어떻게 될까요?'])]), h('div', { class: 'dy-row' }, [off, more]));
      let gd = null;
      if (L.n === 1) gd = D.guide(body, [{ k: 'off', wait: true, at: () => [off], sit: '연속 손절은 오늘 내 판단이 시장과 어긋나 있다는 신호입니다.', why: '여기서 더 하면 손실을 되찾으려는 복수 매매가 됩니다. 원칙: 연속 2~3번 손절이면 HTS를 끕니다.', act: '[HTS 끄기]를 누르십시오.' }]);
    }

    // ---------- ⑤ 종가 베팅 ----------
    function closeStage() {
      if (st.stopped) { st.close = { skipped: true }; return go(5, review); }
      const c = day.close, bb = D.buildRound(day, c), built = bb.built, names = bb.names;
      const card = h('div', { class: 'dy-card' }, [h('div', { class: 'dy-card-t' }, [h('b', null, ['14:56 · 종가 베팅 후보'])]), h('p', { class: 'dy-card-b' }, [D.CARD.jongga({ tgt: names.tgt }, built.variantName)]),
        h('p', { class: 'dy-why' }, ['오늘 장세: ' + MT.marketGuide[day.ri][0] + ' — ' + (/오버나잇 0%/.test(MT.marketGuide[day.ri][3]) ? '오버나잇은 포기하는 장세입니다.' : '미국 선물·동시호가를 보고 정합니다.')])]);
      let gd = null;
      const start = h('button', { class: 'btn big', onclick: () => { if (gd && !(gd.cur && gd.cur.k === 'start')) { gd.wrong('먼저 위 설명을 따라오십시오.'); return; } run(); } }, ['매매 화면으로 ▶']);
      MT.put(body, card, h('div', { class: 'dy-row' }, [start]));
      if (L.n === 1) { // 1단계: 종가 베팅도 가이드로 (무엇을 · 왜 · 무엇을 보고 정하나)
        const M = MT.marketGuide[day.ri], off = /오버나잇 0%/.test(M[3]);
        gd = D.guide(body, [
          { at: () => [card], sit: '장 막판입니다. 종가 베팅은 오늘 14:55~15:18 정규장에 나눠 사고, 15:20~15:30 동시호가에서 예상 체결가를 점검한 뒤, 내일 아침 갭(시초가가 오늘 종가보다 높게 시작)에 파는 매매입니다.', why: '52주 신고가 바로 아래에서 버티는 종목은 위에 물린 매물이 적어 다음 날 갭이 잘 납니다.' },
          { at: () => [card.querySelector('.dy-why')], sit: '먼저 장세를 봅니다: ' + M[0] + '.', why: off ? '이 장세는 밤사이 변수가 커서 오버나잇(하룻밤 들고 가기)을 하지 않습니다. 오늘은 사지 않는 것이 원칙입니다.' : '이 장세는 종가 베팅을 할 수 있습니다. 다만 사기 직전 세 가지를 확인합니다.' },
          { at: () => [card], sit: '사기 직전 확인 세 가지', why: '① 미국 선물이 급락하지 않는가 ② 동시호가 예상 체결가가 무너지지 않는가(매도 폭탄) ③ 장 뒤 시간외에서 받쳐 주는가. 하나라도 어긋나면 사지 않거나 바로 정리합니다.' },
          { k: 'start', wait: true, at: () => [start], sit: '매매 화면에서 이 세 가지가 나오는 순간마다 멈추고 짚어 줍니다.', act: '[매매 화면으로]를 누르십시오.' },
        ]);
        sub = () => gd.stop();
      }
      function run() {
        if (gd) { gd.stop(); gd = null; }
        body.replaceChildren();
        const box = h('div', { class: 'dy-live sim' });
        MT.put(body, box);
        sub = MT.trainView(box, c.id, { mode: L.sim, built: built, seed: c.seed, showIntro: false, title: names.tgt + ' · 종가 베팅', onExit: () => {}, onAgain: () => {},
          onFinish: (r) => {
            const w = D.roundWon(r.pnl.pct, { size: 'std' }, r.bought);
            st.won += w; st.hints += r.hints || 0;
            st.close = { score: { total: r.res.score }, items: r.res.items, variant: built.variantName, pnl: r.bought ? r.pnl.pct : 0, won: w, bought: r.bought, built: built, seed: c.seed, name: names.tgt };
            go(5, review);
          } });
      }
    }

    // ---------- ⑥ 복기 ----------
    let recorded = null;
    function review() {
      if (!recorded) recorded = D.record(st);
      const p = D.total(st), M = MT.marketGuide, wk = D.weakest(st);
      const mark = (v, mx) => v / mx >= 0.8 ? '✓' : v / mx >= 0.5 ? '△' : '✗';
      const mkA = st.closeMk ? st.closeMk.total : 0, mkB = st.market ? st.market.total : 0;
      const chainItems = [['전날 장세', mkA, 8], ['종목 선정', p.db, 20], ['장 전', mkB, 12], ['장중 매매', p.trade, 40], ['하루 규칙', p.rule, 10], ['종가', p.close, 10]];
      const rs = st.results.filter((x) => !x.skipped);
      body.replaceChildren();
      MT.put(body,
        h('div', { class: 'dy-total' }, [h('b', null, [p.sum + '점']), h('span', { class: MT.upDn(st.won) }, ['가상 손익 ' + won(st.won)]), recorded.up ? h('span', { class: 'dy-up' }, ['⬆ 다음엔 ' + (day.lv + 1) + '단계(' + D.LEVELS[day.lv].name + ')를 추천합니다']) : null]),
        h('div', { class: 'dy-chainbox', 'aria-label': '하루 사슬' }, chainItems.map((c) => h('div', { class: 'dy-link ' + { '✓': 'ok', '△': 'mid', '✗': 'no' }[mark(c[1], c[2])] }, [h('b', null, [mark(c[1], c[2]) + ' ' + c[0]]), h('span', null, [c[1] + ' / ' + c[2]])]))),
        h('p', { class: 'dy-weak' }, ['가장 약한 고리: ', h('b', null, [wk.name]), ' → ', h('a', { href: wk.href }, [wk.label])]),
        h('p', null, ['오늘 장세: 전날 ' + M[day.bi][0] + (day.bi !== day.ri ? ' → 밤사이 ' + M[day.ri][0] : ' (이어짐)')]),
        st.stopped ? h('p', { class: 'dy-chain' }, ['✓ 연속 손절 뒤 HTS를 껐습니다. 남은 판과 종가 베팅은 건너뛰었습니다.']) : null,
        st.violations.length ? h('ul', { class: 'dy-viol' }, st.violations.map((v) => h('li', null, ['✗ 규칙: ' + v]))) : h('p', { class: 'muted' }, ['✓ 하루 규칙 위반 없음']),
        st.hints ? h('p', { class: 'muted small' }, ['힌트 ' + st.hints + '번 사용']) : null,
        MT.sceneTable([
          { k: 'at', t: '시각', fmt: (v) => (v || '').slice(0, 5) }, { k: 'name', t: '종목' }, { k: 'what', t: '실제 자리' },
          { k: 'mine', t: '내 판단' }, { k: 'sc', t: '점수', num: true }, { k: 'pnl', t: '손익', num: true, fmt: (v) => MT.fmtPct(v), cls: MT.upDn },
        ], rs.map((x) => ({ at: x.at, name: x.names.tgt, what: titleOf(x.id) + ' · ' + x.variant + (x.tech ? ' (' + techName(x.tech) + ')' : ''),
          mine: x.pick ? (x.pick.tech === x.tech ? '✓ ' : '✗ ') + techName(x.pick.tech) + ' · ' + sizeName(x.pick.size) : '보유 관리', sc: x.score.total, pnl: x.bought ? x.pnl : null })), { caption: '장중 판 (머리글을 누르면 정렬)' }),
        st.close && !st.close.skipped ? h('p', null, ['종가 베팅: ' + st.close.variant + ' · ' + st.close.score.total + '점' + (st.close.bought ? ' · ' + MT.fmtPct(st.close.pnl) : ' · 매수 안 함')]) : null,
        replayList(rs, true),
        h('div', { class: 'dy-row' }, [
          h('button', { class: 'btn big', onclick: () => { clean(); play(view, D.load().level || lv, (Date.now() % 1e9) + lv); } }, ['새 하루 ▶']),
          h('button', { class: 'btn ghost', onclick: () => { clean(); play(view, lv, day.seed); } }, ['같은 하루 다시']),
          h('button', { class: 'btn ghost', onclick: () => { clean(); menu(view); } }, ['메뉴']),
        ]));
    }
    // 판마다: 해설(가이드로 다시 보기) · 다시 풀기(같은 판을 도움 없이). 점수가 낮은 판을 앞에
    function replayList(rs, withClose) {
      const list = rs.slice().sort((a, b) => a.score.total - b.score.total);
      const items = list.map((x) => h('div', { class: 'dy-rp' }, [h('span', null, [(x.score.total < 80 ? '✗ ' : '✓ ') + (x.at || '').slice(0, 5) + ' ' + x.names.tgt + ' · ' + x.score.total + '점']),
        h('button', { class: 'btn small ghost', onclick: () => replay(x.round, x.names, 'guide') }, ['해설']),
        h('button', { class: 'btn small', onclick: () => replay(x.round, x.names, 'practice') }, ['다시 풀기'])]));
      if (withClose && st.close && st.close.built) items.push(h('div', { class: 'dy-rp' }, [h('span', null, ['14:56 종가 베팅 · ' + st.close.score.total + '점']), h('button', { class: 'btn small ghost', onclick: () => replay(null, null, 'guide') }, ['해설']), h('button', { class: 'btn small', onclick: () => replay(null, null, 'practice') }, ['다시 풀기'])]));
      return h('section', null, [h('h3', null, ['판마다 다시 보기']), h('p', { class: 'muted small' }, ['해설 = 가이드로 멈춰 가며 다시 보기 · 다시 풀기 = 같은 판을 도움 없이. 낮은 점수부터.']), h('div', { class: 'dy-replays' }, items)]);
    }
    const back = () => { clean(); if (day.drill) drillReview(); else review(); };
    function replay(round, names, mode) {
      clean(); body.replaceChildren(); window.scrollTo(0, 0);
      const box = h('div', { class: 'dy-live sim' });
      MT.put(body, h('div', { class: 'dy-row' }, [h('button', { class: 'btn ghost', onclick: back }, ['← 복기로'])]), box);
      const guide = mode === 'guide';
      const fin = guide ? back : (r) => { // 다시 풀기 결과
        clean(); body.replaceChildren(); window.scrollTo(0, 0);
        MT.put(body, h('div', { class: 'dy-card' }, [h('b', null, ['다시 풀기 ' + r.res.score + '점']), h('ul', { class: 'r-items' }, r.res.items.map((it) => h('li', { class: it.mark === '✓' ? 'ok' : it.mark === '✗' ? 'no' : 'mid' }, [h('b', null, [it.mark + ' ']), it.text])))]),
          h('div', { class: 'dy-row' }, [h('button', { class: 'btn', onclick: () => replay(round, names, 'practice') }, ['한 번 더']), h('button', { class: 'btn ghost', onclick: back }, ['← 복기로'])]));
      };
      const o2 = { mode: guide ? 'guide' : 'practice', showIntro: false, onExit: () => {}, onAgain: () => {}, onFinish: fin };
      if (round) { const b = D.buildRound(day, round); sub = MT.trainView(box, round.id, Object.assign(o2, { built: b.built, seed: round.seed, title: names.tgt + (guide ? ' · 해설' : ' · 다시 풀기') })); }
      else { const c = day.close, built = D.buildRound(day, c).built; sub = MT.trainView(box, c.id, Object.assign(o2, { built: built, seed: c.seed, title: '종가 베팅' + (guide ? ' · 해설' : ' · 다시 풀기') })); }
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
    cur = clean;
    return clean;
  }

  let cur = null; // 지금 하루의 정리 함수 (다른 화면으로 나갈 때)
  MT.dayView = function (view) { cur = null; menu(view); return () => { if (cur) cur(); cur = null; }; };
  D.play = play; // 시험용
})(typeof window !== 'undefined' ? window : globalThis);
