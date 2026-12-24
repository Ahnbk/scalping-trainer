/* 실전 사례 따라 하기 — 재생 · 순서 채점 · 등록 (계획서 docs/plans/v31_case_replay_plan.md)
   사례는 MT.replay.add()로 넣고 MT.scenarioById('r-이름')으로 찾는다. MT.allScenarios에는 넣지 않는다(하루 실전·수치 변동과 섞이지 않게).
   늘 같은 시세가 나온다: 씨앗 고정, 수치 변동 없음. */
(function (root) {
  const MT = root.MT;
  const R = MT.replay = { cases: [], scenarios: [], VAR: '실제 기록대로', SEED: 7 };
  R.LEVEL = {
    tape: ['영상 호가창 그대로', '영상에서 읽은 호가 잔량·현재가·누적 거래량을 그 시각에 그대로 보여 줍니다.'],
    day: ['실제 일봉에 맞춤', '그날의 시가·고가·저가·종가는 실제 값이고, 그 사이 움직임은 자료 설명에 맞춰 채웠습니다.'],
    guess: ['가격은 추정', '자료에 날짜나 가격이 없어 일부를 추정했습니다. 순서와 기준은 자료 그대로입니다.'],
  };

  // ---------- 대본 쓰기: 시각과 "원" 값으로 적으면 구간(seg)으로 바꾼다 ----------
  R.line = function (prev, open) {
    let t = 0, base = prev, box = null, last = open;
    const segs = [], pct = (p) => (p / base - 1) * 100;
    const add = (to, o) => { segs.push(Object.assign({ from: t, to: to, clamp: box }, o)); t = to; return L; };
    const L = {
      segs: segs,
      get t() { return t; },
      day: (lo, hi) => { box = [lo, hi]; return L; },                       // 그날 실제 저가·고가를 넘지 않게
      to: (to, price, o) => { last = price; return add(to, Object.assign({ pct: pct(price) }, o)); },
      vi: (to, o) => add(to, Object.assign({ vi: true }, o)),
      lock: (to, a, b, o) => { last = MT.limitUp(base); return add(to, Object.assign({ locked: true, lockEok: a, lockEokTo: b, status: '상한가 안착' }, o)); },
      auction: (to, price, o) => { last = price; return add(to, Object.assign({ auction: true, pct: pct(price), noise: 0, status: '동시호가' }, o)); }, // 장 마감 동시호가 = 종가
      after: (to, price, o) => add(to, Object.assign({ after: true, pct: pct(price), prog: 0 }, o)), // 저녁 시장은 종가를 바꾸지 않는다
      next: (to, price, o) => { base = (o && o.close) || last; if (o) delete o.close; last = price; return add(to, Object.assign({ newDay: true, jump: true, auction: true, pct: pct(price), noise: 0, status: '다음 날 시초가' }, o)); },
      nxt: (to, price, o) => { base = last; last = price; return add(to, Object.assign({ newDay: true, nxtPre: true, jump: true, pct: pct(price), noise: 0, status: '장 시작 전 시장' }, o)); },
      reopen: (to, price, o) => add(to, Object.assign({ reopen: true, jump: true, auction: true, pct: pct(price), noise: 0, status: '09:00 시가' }, o)),
      tape: (to, o) => add(to, Object.assign({ tape: true }, o)),
    };
    return L;
  };
  // 화면 시계: [시작 초, '시:분:초', 날짜 이름, 며칠째, 빠르기]. 빠르기를 비우면 다음 줄의 시각에 맞춘다 (같은 날일 때)
  R.clock = (rows) => rows.map((r, i) => {
    const sec = (x) => x.split(':').reduce((a, b) => a * 60 + +b, 0), n = rows[i + 1];
    return { from: r[0], at: r[1], name: r[2] || '', day: r[3] || 0, scale: r[4] != null ? r[4] : n && (n[3] || 0) === (r[3] || 0) ? (sec(n[1]) - sec(r[1])) / (n[0] - r[0]) : 1 };
  });
  // 사기 1초 전에 멈추고 묻는 세 가지 (문서 5.3의 정지 화면 훈련법)
  R.q3 = (t, marks, a, b, c, th, o) => R.g(t, marks, '사기 1초 전, 멈추고 세 가지를 스스로 묻습니다. ① 왜 이 종목인가: ' + a + ' ② 호가·프로그램·체결은: ' + b + ' ③ 어디서 자르고 어디서 파나: ' + c, th,
    '산 뒤에는 돈이 걸려 판단이 흐려집니다. 이유와 자를 값·팔 값은 사기 전에만 냉정하게 정할 수 있습니다. 하나라도 답이 막히면 사지 않습니다.', '세 가지에 답했으면 이어서 봅니다.', null, o);
  // 안내 한 단계: 시각 · [[볼 곳, 이름표]] · 상황 · 속으로 · 까닭 · 할 일 · 누를 단추 · 그 밖
  R.g = (t, marks, sit, th, why, act, wait, o) => Object.assign({ t: t, marks: marks, target: marks[0][0].split(':')[0], look: marks.map((m) => m[1]).join(' · '), sit: sit, th: th, why: why, act: act, wait: wait || null }, o);

  // ---------- 영상 호가창 재생 ----------
  // '5370:2513 17754 5400:10' = 5,370부터 한 호가씩. 값이 건너뛰면 새 가격을 적는다
  function side(txt, dir) {
    let p = 0;
    return txt.split(' ').map((x) => { const a = x.split(':'); p = a.length > 1 ? +a[0] : MT.upTicks(p, dir); return { price: p, qty: +a[a.length - 1] }; });
  }
  R.frames = function (tape) {
    if (!tape.list) tape.list = tape.f.map((x) => ({ t: tape.at + x[0], price: x[1], vol: x[2], asks: side(x[3], 1), bids: side(x[4], -1), cut: !!x[5] }));
    return tape.list;
  };
  MT.tapeStep = function (s, t0, g) {
    const t = t0 + MT.Sim.DT; // 이 걸음이 끝났을 때(화면에 보이는 때)의 장면
    const fs = R.frames(s.def.tape);
    let i = fs.length - 1; while (i > 0 && fs[i].t > t + 1e-6) i--;
    const f = fs[i], n = fs[i + 1];
    s.price = f.price; s.book = { asks: f.asks, bids: f.bids };
    if (f.cut && s.tapeAt !== i) s.tapeVol = f.vol;                        // 영상이 건너뛴 곳: 그 사이 거래량은 체결로 그리지 않는다
    s.tapeAt = i;
    if (!f.vol) return true;                                             // 단일가 중: 누적 거래량이 화면에 없었다
    if (s.tapeVol == null) s.tapeVol = f.vol;
    s.value = s.tapeVol * s.def.tape.avg;
    if (g.auction || g.vi) return true;
    // 다음 장면까지 늘어난 거래량을 그 사이에 나눠 체결로 (개별 체결은 채운 것, 합은 영상과 같다)
    const want = n && !n.cut ? Math.round(f.vol + (n.vol - f.vol) * Math.min(1, (t - f.t) / (n.t - f.t))) : f.vol;
    let left = want - s.tapeVol; const up = n ? n.price >= f.price : true, k = left > 0 ? 1 + Math.floor(s.rng() * 3) : 0;
    for (let j = 0; j < k && left > 0; j++) {
      const q = j === k - 1 ? left : Math.max(1, Math.round(left * s.rng.range(0.2, 0.7))), buy = s.rng() < (up ? 0.68 : 0.3);
      s.trades.push({ t: t0, price: buy ? f.asks[0].price : f.bids[0].price, qty: q, buy: buy });
      if (buy) s.buyVol += q; else s.sellVol += q;
      left -= q; s.lastTradeT = t0;
    }
    s.tapeVol = want; while (s.trades.length > 60) s.trades.shift();
    return true;
  };
  // 그 순간 영상 호가에 남아 있던 만큼 먹으며 체결 → 평균값
  MT.tapePx = function (s, buy, qty) {
    const a = buy ? s.book.asks : s.book.bids, cap = buy ? MT.upTicks(a[0].price, 1) : 0; // 매수는 +2호가 지정가까지
    let left = qty, won = 0, px = a[0].price;
    for (const x of a) { if (left <= 0 || (buy && x.price > cap)) break; const n = Math.min(left, x.qty); won += n * x.price; left -= n; px = x.price; }
    return (won + left * px) / qty;
  };
  // 정해진 수량: 매수는 단추마다, 나눠 팔기는 차례대로 (없으면 null)
  // buyQty: { 단추: 주식 수 } 또는 [첫 번째, 두 번째 …] · buyWons: [첫 번째 금액, …]
  // 몇 번째 몫인가: 체결된 것과 걸어 둔 것(k)을 빼고 남은 가장 앞 번호. 걸어 둔 주문을 취소하면 그 번호가 다시 빈다
  const planned = (sim, type) => (type === 'buy' ? sim.spec.buyWons || sim.spec.buyQty : sim.spec.sellParts);
  MT.planNext = function (sim, type) {
    const used = new Set(sim.log.filter((e) => !e.auto && (type === 'buy' ? e.type === 'buy' : e.type === 'sellHalf' || e.type === 'sellAll')).concat(sim.resting(type)).map((e) => e.k));
    let k = 0; while (used.has(k)) k++; return k;
  };
  MT.planMark = function (sim, x, type) { if (planned(sim, type)) x.k = MT.planNext(sim, type); };
  MT.fixedQty = function (sim, type, tag, px) {
    const sp = sim.spec;
    if (type === 'buy') {
      const k = MT.planNext(sim, 'buy'), at = (a) => a[Math.min(k, a.length - 1)];
      if (sp.buyWons && !(sp.startPosition && !sim.pos.entries)) return Math.floor(at(sp.buyWons) / px);
      return sp.buyQty ? (Array.isArray(sp.buyQty) ? at(sp.buyQty) : sp.buyQty[tag || 'small']) || null : null;
    }
    if (!sp.sellParts) return null;
    const n = MT.planNext(sim, 'sell');
    return Math.min(sim.pos.qty, sp.sellParts[Math.min(n, sp.sellParts.length - 1)]);
  };

  // ---------- 순서 채점: 실제 기록의 순서대로 했는가 ----------
  /* steps: { act:'buy'|'sell'|'wait', from, to, late, label, real(실제 기록), tag(매수 단추), all(남은 것 전부), ban('buy'|'sell'), soft(wait를 어겼을 때 남는 몫), stop(이 손익률 % 아래에서 다 팔았으면 규칙 손절 — 그 뒤 단계는 점수에서 뺀다), broke(어긴 까닭) } */
  R.score = function (sim, checks) {
    const isSell = (e) => e.type === 'sellHalf' || e.type === 'sellAll';
    const ev = sim.log.filter((e) => (e.type === 'buy' && !e.auto) || isSell(e)).map((e) => ({ e: e, t: e.t, buy: e.type === 'buy' }));
    let q = sim.log.filter((e) => e.auto).reduce((a, e) => a + e.qty, 0);
    ev.forEach((x) => { q += x.buy ? x.e.qty : -x.e.qty; x.left = q; });
    const items = [], rows = [], react = {};
    const say = (st, k, mark, text, mine) => { items.push({ mark: mark, text: st.label + ' — ' + text }); rows.push({ label: st.label, real: st.real || '', mine: mine || '하지 않음', mark: mark, at: st.from }); st.k = k; };
    const clock = (t) => { const c = MT.simClock(sim.spec, t); return (c.name ? c.name + ' ' : '') + c.str; };
    const tell = (x) => clock(x.t) + ' ' + MT.fmt(x.e.price) + '원 ' + MT.fmt(x.e.qty) + '주 ' + (x.buy ? '매수' : '매도 (' + MT.fmtPct(x.e.ret) + ')');
    const steps = checks.steps.map((s) => Object.assign({}, s));
    // 규칙 손절로 끝낸 판: 그 매도는 뒤의 "나눠 팔기"와 짝짓지 않고, 다시 사지 않았으면 뒤 단계를 점수에 넣지 않는다
    const cutSt = steps.find((s) => s.act === 'wait' && s.stop != null), cut = cutSt && ev.find((x) => !x.buy && x.t >= cutSt.from && x.t < cutSt.to && x.left <= 0 && x.e.ret <= cutSt.stop);
    if (cut) ev.forEach((x) => { if (!x.buy && x.t <= cut.t) x.used = true; });
    const again = cut && ev.some((x) => x.buy && x.t > cut.t);
    let done = 0;
    steps.filter((s) => s.act !== 'wait').forEach((st) => { // 먼저 사고판 기록을 단계에 짝지운다
      const buy = st.act === 'buy', free = ev.filter((x) => !x.used && x.buy === buy);
      const inWin = free.filter((x) => x.t >= st.from && x.t <= (st.late || st.to)), hit = inWin.find((x) => !st.tag || x.e.tag === st.tag) || inWin[0];
      if (hit) {
        hit.used = true; st.hit = hit;
        const wrong = (st.tag && hit.e.tag !== st.tag) || (!buy && !st.all && hit.left <= 0), over = hit.t > st.to, some = !buy && st.all && hit.left > 0;
        if (some) { const rest = ev.find((x) => !x.used && !x.buy && x.t > hit.t && x.t <= (st.late || st.to) && x.left <= 0); if (rest) { rest.used = true; st.hit = rest; } else st.part = true; }
        st.k0 = (wrong ? 0.4 : 1) * (over ? 0.6 : 1) * (st.part ? 0.5 : 1); st.why0 = [wrong, over, st.part];
        if (react[buy ? 'entry' : 'exit'] == null) react[buy ? 'entry' : 'exit'] = Math.max(0, hit.t - st.from);
      } else {
        const pre = free.filter((x) => x.t < st.from).pop();
        if (cut && !again && st.from > cutSt.from) { st.k0 = 0; st.skip = true; }
        else if (pre) { pre.used = true; st.hit = pre; st.k0 = 0.25; st.pre = true; }
        else if (!buy && st.all && ev.length && ev[ev.length - 1].left <= 0 && ev.some((x) => x.buy || sim.spec.startPosition)) { st.k0 = 0.4; st.gone = true; }
        else st.k0 = 0;
      }
      if (st.k0 > 0) done++;
    });
    steps.forEach((st) => {
      if (st.act === 'wait') {
        if (!done) return say(st, 0, '△', '이 뒤에 해야 할 매매가 없어 점수에 넣지 않았습니다.', '지켜봄');
        const bad = ev.find((x) => x.t >= st.from && x.t < st.to && (st.ban === 'sell' ? !x.buy : st.ban === 'buy' ? x.buy : true));
        if (!bad) return say(st, 1, '✓', st.good || '정해 둔 때까지 기다렸습니다.', '기다림');
        return say(st, st.soft || 0, st.soft ? '△' : '✗', st.broke || '기다릴 자리에서 주문했습니다.', tell(bad));
      }
      if (st.skip) return say(st, 0, '△', '규칙대로 손절해 끝낸 뒤라 점수에 넣지 않았습니다.', '손절로 끝냄');
      const x = st.hit, buy = st.act === 'buy';
      if (st.gone) return say(st, 0.4, '△', '그 전에 이미 다 팔아 남은 주식이 없었습니다.', '이미 정리');
      if (!x) return say(st, 0, '✗', buy ? '이 자리에서 사지 않았습니다.' : '팔지 않았습니다.');
      if (st.pre) return say(st, 0.25, '✗', st.preText || (buy ? '신호가 나오기 전에 먼저 샀습니다.' : '때가 되기 전에 먼저 팔았습니다.'), tell(x));
      const w = st.why0, why = [w[0] ? (buy ? st.tagText || '다른 비중으로 샀습니다.' : '나눠 팔 자리에서 한 번에 다 팔았습니다.') : '', w[1] ? '조금 늦었습니다.' : '', w[2] ? '일부가 남았습니다.' : ''].filter(Boolean).join(' ');
      say(st, st.k0, st.k0 >= 1 ? '✓' : '△', why || (st.good || '실제 기록과 같은 자리입니다.'), tell(x));
    });
    const extra = ev.filter((x) => x.buy && !x.used).length;
    if (extra) items.push({ mark: '✗', text: '사례에 없는 매수가 ' + extra + '번 더 있습니다. 정해 둔 자리에서만 삽니다.' });
    const full = steps.reduce((a, s) => a + (s.skip ? 0 : s.w || 1), 0), got = steps.reduce((a, s) => a + s.k * (s.w || 1), 0);
    return { score: Math.max(0, Math.round(got / full * 100) - Math.min(24, extra * 8)), items: items, react: react, rows: rows };
  };

  // 화면 조각: 매수 금액 자리(고르지 않고 실제 기록대로) · 끝난 뒤 실제 기록과 나란히
  R.buyNote = (spec) => MT.h('span', { class: 'ob-g rp-buy' }, [MT.h('span', null, ['매수']), MT.h('b', null, [spec.buyText])]);
  R.compare = function (h, c, res, sim) {
    const pl = sim.pnl();
    return h('div', { class: 'rp-cmp' }, [h('b', null, ['실제 기록과 나란히 보기']),
      h('div', { class: 'tbl-wrap' }, [h('table', { class: 'tbl' }, [h('thead', null, [h('tr', null, ['순서', '실제 기록', '내가 한 것'].map((x) => h('th', null, [x])))]),
        h('tbody', null, res.rows.map((r) => h('tr', null, [h('td', null, [r.mark + ' ' + r.label]), h('td', null, [r.real]), h('td', null, [r.mine])]))
          .concat([h('tr', { class: 'rp-sum' }, [h('td', null, ['결과']), h('td', null, [c.result]), h('td', null, [sim.pos.cost ? MT.arrow(pl.pct) + ' ' + MT.fmtPct(pl.pct) + ' (' + (pl.won >= 0 ? '+' : '−') + MT.fmt(Math.abs(Math.round(pl.won))) + '원)' : '매매 없음'])])]))])]),
      h('p', { class: 'case-lesson' }, [h('b', null, ['배울 점 ']), c.lesson])]);
  };

  // ---------- 등록 ----------
  R.byId = (id) => R.scenarios.find((s) => s.id === id) || null;
  R.caseOf = (id) => R.cases.find((c) => c.id === id) || null;
  R.add = function (c) {
    const id = 'r-' + c.id;
    const sc = {
      id: id, replay: c, title: c.title, chapter: '실전 사례', lesson: null, seed: R.SEED,
      summary: c.sum, scene: c.scene, layout: c.layout, variants: [R.VAR], watch: c.watch,
      buyOptions: c.buy ? c.buy.map((b) => (b.frac ? b : { key: b[0], label: b[1], won: b[2] })) : null,
      build() {
        const o = c.build();
        MT.thinkMap[id] = {}; o.guides.forEach((g) => { MT.thinkMap[id][g.look] = g.th; });
        return { variantName: R.VAR, guides: o.guides, checks: { steps: o.steps }, spec: o.spec };
      },
    };
    MT.psychData[id] = { [R.VAR]: { mind: c.psych[0], flow: c.psych[1], why: c.psych[2], trap: c.psych[3], sources: [] } };
    MT.thinkFlow[id] = c.think; MT.pickStory[id] = c.pick; MT.variantInfo[id] = { [R.VAR]: [c.kind, c.sum] };
    R.cases.push(c); R.scenarios.push(sc);
  };
})(typeof window !== 'undefined' ? window : globalThis);
