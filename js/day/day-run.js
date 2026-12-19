/* 하루 실전 — 하루 흐름 · 단계 · 점수 · 저장 (docs/day_flow_plan.md). 화면 없음, node 시험 가능.
   하루 = ① 전날 DB → ② 장 전 시황 → ③ 골든타임 판들(기법 이름 숨김, 섞어서) → ④ 종가 베팅 → ⑤ 복기.
   매매 판의 시세·채점은 기존 훈련 대본(MT.scenarios)과 MT.scoreRun을 그대로 쓴다 (돈 계산 코드는 고치지 않음). */
(function (root) {
  const MT = root.MT;
  const D = MT.day = MT.day || {};

  // 도움 3단계: 가이드(멈춰서 짚기) → 힌트(멈추지 않고 💡 단추) → 실전(도움 없음, 신호 카드 20초)
  D.LEVELS = [
    { n: 1, name: '가이드', sim: 'guide', rounds: 3, maxStops: 3, criteria: true, now: true, cardSec: 0, desc: '단계마다 기준을 보여 주고, 매매 화면은 중요한 순간에 멈춰 짚어 줍니다.' },
    { n: 2, name: '힌트', sim: 'hint', rounds: 4, maxStops: 3, criteria: false, now: true, cardSec: 0, desc: '기준은 ⓘ로만. 매매 화면은 멈추지 않고, 막히면 💡 힌트 단추 (쓰면 기록에 남음).' },
    { n: 3, name: '실전', sim: 'practice', rounds: 5, maxStops: 2, criteria: false, now: false, cardSec: 20, desc: '도움 없음. 신호 카드는 20초 안에 결정, 연속 손절 2번이면 HTS 종료. 채점은 장 뒤에 한 번에.' },
  ];
  D.TECH = [['pair', '짝꿍 — 1등주 잠김 보고 2등주'], ['breakout', '돌파 — 큰 매도 잔량 소화'], ['sangtta', '상따 — 1등주 첫 상한가'],
    ['nakju', '낙주 — 투매 뒤 반등'], ['openbet', '시가 베팅 — 프리마켓 선행'], ['none', '관망 — 이번엔 안 산다']];
  D.SIZES = [['full', '적극 — 정한 금액 전부'], ['std', '표준 — 절반~2/3'], ['small', '소액 — 1/5 이하'], ['zero', '안 함']];
  D.W = { full: 1, std: 0.6, small: 0.2, zero: 0 };
  const TECH_OF = { pair: 'pair', 'pair-vi': 'pair', breakout: 'breakout', rebreak: 'breakout', sangtta: 'sangtta', nakju: 'nakju', openbet: 'openbet', tempt: 'none' };
  D.HOLD = { strike: 1, vi: 1, leader: 1 }; // 들고 있는 종목 관리 판 (기법 고르기 없음)
  D.techOf = (id) => TECH_OF[id] || null;

  // 장세(MT.marketGuide 순서)마다 장중 판 후보 · 함정 · 종가 베팅 상황
  D.POOL = [
    { main: [['pair'], ['pair-vi'], ['sangtta'], ['breakout'], ['rebreak'], ['leader']], trap: ['속보추격', '잡주VI'], close: null },
    { main: [['breakout'], ['rebreak'], ['pair', '횡보'], ['pair', '디커플링'], ['strike']], trap: ['속보추격', '잡주VI'], close: null },
    { main: [['pair'], ['breakout'], ['pair-vi'], ['strike'], ['pair', '횡보']], trap: ['잡주VI', '속보추격'], close: null },
    { main: [['openbet'], ['vi', '해제상승'], ['vi', '해제투매'], ['breakout'], ['strike', '시가이탈']], trap: ['속보추격'], close: '미선물급락' },
    { main: [['nakju'], ['nakju', '계속하락'], ['nakju', '반등후재하락'], ['strike', '프로그램매도'], ['pair', '상풀림']], trap: ['잡주VI', '속보추격'], close: '동시호가폭탄' },
    { main: [['breakout', '무반응'], ['breakout', '허수벽'], ['rebreak', '재돌파실패'], ['openbet', '발매도계속'], ['pair', '횡보']], trap: ['잡주VI', '속보추격'], close: '미선물급락' },
  ];
  // 장세마다 맞는 비중 (장세별 7대 매매법 비중 칸)
  D.sizeOk = function (ri, tech) {
    if (tech === 'none') return ['zero'];
    const T = [
      { pair: ['full'], sangtta: ['full', 'std'], _: ['full', 'std'] },
      { breakout: ['std', 'full'], pair: ['small'], _: ['small', 'std'] },
      { _: ['std'] },
      { _: ['small'] },
      { nakju: ['small'], _: ['zero', 'small'] },
      { _: ['small', 'zero'] },
    ][ri];
    return T[tech] || T._;
  };

  const shuf = (r, a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  D.daySeed = (d, lv) => { const x = d || new Date(); return (x.getFullYear() * 10000 + (x.getMonth() + 1) * 100 + x.getDate()) * 10 + lv; };

  // 하루 판 짜기 (같은 씨앗 = 같은 하루)
  // focus: 약한 기법 id 목록 → 그 기법이 나오는 장세를 더 자주 고른다 (반복 연습)
  // o.seen: 이미 본 상황('id:상황') → 안 본 상황을 먼저 (도감 채우기). o.ri: 장세 고정 (집중 연습)
  D.plan = function (seed, lv, focus, o) {
    o = o || {};
    const r = MT.rng(seed), L = D.LEVELS[lv - 1], seen = o.seen || {};
    let ri = r.int(0, 5);
    if (focus && focus.length && r() < 0.6) {
      const fit = D.POOL.map((P, i) => i).filter((i) => D.POOL[i].main.some((p) => focus.includes(D.techOf(p[0]) || p[0])));
      if (fit.length) ri = r.pick(fit);
    }
    if (o.ri != null) ri = o.ri;
    const fresh = (id, list) => { const nv = list.filter((v) => !seen[id + ':' + v]); return nv.length ? r.pick(nv) : r.pick(list); };
    const db = D.makeDB(r, ri);
    const truth = D.truthGroups(db.rows);
    const P = D.POOL[ri];
    let pool = shuf(r, P.main);
    if (focus && focus.length) pool = pool.filter((p) => focus.includes(D.techOf(p[0]) || p[0])).concat(pool.filter((p) => !focus.includes(D.techOf(p[0]) || p[0])));
    const picks = pool.slice(0, Math.min(pool.length, L.rounds - 1)).map((p) => p.slice());
    while (picks.length < L.rounds - 1) { // 후보가 모자라면 같은 판, 다른 상황으로
      const p = r.pick(P.main), sc = MT.scenarioById(p[0]);
      const usedV = picks.filter((x) => x[0] === p[0]).map((x) => x[1]);
      const left = (sc.variants || []).filter((v) => !usedV.includes(v));
      picks.push([p[0], left.length ? r.pick(left) : null]);
    }
    picks.forEach((p) => { if (!p[1] && o.seen) p[1] = fresh(p[0], MT.scenarioById(p[0]).variants || []); });
    picks.push(['tempt', o.seen ? fresh('tempt', P.trap) : r.pick(P.trap)]);
    const rounds = picks.map((p, i) => ({ id: p[0], variant: p[1] || null, seed: seed * 7 + i * 101 + 3 }));
    if (lv >= 2) rounds.push({ id: 'tempt', variant: '점심휩쏘', seed: seed * 7 + 977, lunch: true });
    // 화면 시계 순서대로 (09:00 시가 → … → 12:10 점심)
    const at = (x) => { const b = MT.scenarioById(x.id).build(x.seed, x.variant || undefined); x.variant = b.variantName; const c = b.spec.clockStart || (b.spec.clock && b.spec.clock[0].at) || '09:30:00'; return c; };
    rounds.forEach((x) => { x.at = at(x); });
    rounds.sort((a, b) => a.at.localeCompare(b.at)).forEach((x, i) => { x.i = i; });
    const close = { id: 'jongga', variant: P.close || (o.seen ? fresh('jongga', ['갭상승', '동시호가폭탄', '미선물급락', '시간외급등']) : r.pick(['갭상승', '동시호가폭탄', '미선물급락', '시간외급등'])), seed: seed * 7 + 1999 };
    const bi = D.baseOf(ri);
    return { seed: seed, lv: lv, ri: ri, bi: bi, db: db.rows, truth: truth, closeBoard: D.makeCloseBoard(r, bi, truth), board: D.makeBoard(r, ri, truth), rounds: rounds, close: close };
  };

  // 집중 연습: 한 기법만 5판 (그 기법이 나오는 장세에서, 상황을 바꿔 가며). 시황·DB 단계는 건너뛴다
  D.DRILL_N = 5;
  D.drillPlan = function (seed, lv, tech, seen) {
    const r = MT.rng(seed + 5);
    const ofTech = (p) => (tech === 'none' ? p[0] === 'tempt' : D.techOf(p[0]) === tech);
    const fit = D.POOL.map((P, i) => i).filter((i) => tech === 'none' || D.POOL[i].main.some(ofTech));
    const ri = r.pick(fit.length ? fit : [0]);
    const day = D.plan(seed, lv, [], { ri: ri, seen: seen });
    let cand = [];
    D.POOL.forEach((P) => P.main.filter(ofTech).forEach((p) => { (p[1] ? [p[1]] : MT.scenarioById(p[0]).variants).forEach((v) => cand.push([p[0], v])); }));
    if (tech === 'none') ['속보추격', '잡주VI', '복수재진입', '점심휩쏘'].forEach((v) => cand.push(['tempt', v]));
    cand = [...new Map(cand.map((c) => [c.join(':'), c])).values()];
    const un = cand.filter((c) => !(seen || {})[c.join(':')]), rest = cand.filter((c) => (seen || {})[c.join(':')]);
    const order = shuf(r, un).concat(shuf(r, rest));
    const picks = []; for (let k = 0; k < D.DRILL_N; k++) picks.push(order[k % order.length]);
    day.rounds = picks.map((p, i) => { const x = { id: p[0], variant: p[1], seed: seed * 11 + i * 131 + 7, lunch: p[1] === '점심휩쏘' }; const b = MT.scenarioById(x.id).build(x.seed, x.variant); x.at = b.spec.clockStart || (b.spec.clock && b.spec.clock[0].at) || '09:30:00'; return x; });
    day.rounds.sort((a, b) => a.at.localeCompare(b.at)).forEach((x, i) => { x.i = i; });
    day.drill = tech;
    return day;
  };

  // 판에 들어갈 종목 이름 (정답 관심종목에서). 대본 속 이름을 이 이름으로 바꾼다
  D.namesFor = function (day, round) {
    const r = MT.rng(round.seed + 11);
    if (round.id === 'nakju') return { lead: '삼성전자', tgt: 'LG전자', theme: '', inDb: false, fresh: true }; // 대본의 실제 종목 (DB 이름과 섞지 않음)
    if (day.drill && round.id !== 'tempt') { const nm = MT.scenNames ? MT.scenNames(r) : ['가온테크', '나래전자']; return { lead: nm[0], tgt: nm[1], theme: '', inDb: false, fresh: true }; } // 집중 연습은 판마다 다른 종목
    const pairs = day.truth.filter((t) => t.list.length >= 2), any = day.truth.length ? day.truth : null;
    const spare = (MT.scenNames ? MT.scenNames(r) : ['가온테크', '나래전자']);
    const g = (round.id === 'pair' || round.id === 'pair-vi' || round.id === 'leader') ? (pairs.length ? r.pick(pairs) : null) : any ? r.pick(any) : null;
    if (round.id === 'tempt') { // 함정: 기준 밖 종목 (손절 재진입은 그 종목)
      const out = day.db.filter((x) => !MT.day.passes(x) && x.theme !== '개별' && !/대형주/.test(x.theme));
      const x = round.forName ? { name: round.forName, theme: round.forTheme || '' } : out.length ? r.pick(out) : { name: spare[1], theme: '' };
      return { lead: x.name, tgt: x.name, theme: x.theme, inDb: false };
    }
    if (!g) return { lead: spare[0], tgt: spare[1], theme: '오늘 새 테마', inDb: false, fresh: true };
    const lead = g.list[0], second = g.list[1] || g.list[0];
    if (round.id === 'pair' || round.id === 'pair-vi') return { lead: lead.name, tgt: second.name, theme: g.theme, inDb: true, rank: 2 };
    if (round.id === 'leader') return { lead: second.name, tgt: lead.name, theme: g.theme, inDb: true, rank: 1 };
    if (round.id === 'sangtta' || round.id === 'openbet') return { lead: lead.name, tgt: lead.name, theme: g.theme, inDb: true, rank: 1 };
    const x = r.pick(g.list);
    return { lead: lead.name, tgt: x.name, theme: g.theme, inDb: true, rank: g.list.indexOf(x) + 1 };
  };

  // 대본 속 글자 바꾸기 (함수는 그대로)
  function deepRep(o, map, seen) {
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o);
    Object.keys(o).forEach((k) => {
      const v = o[k];
      if (typeof v === 'string') { let s = v; map.forEach(([a, b]) => { if (a && a !== b) s = s.split(a).join(b); }); o[k] = s; }
      else if (v && typeof v === 'object') deepRep(v, map, seen);
    });
  }
  // 대본 만들기 + 이름 바꾸기 → { built, names }
  D.buildRound = function (day, round) {
    const scen = MT.scenarioById(round.id);
    const built = scen.build(round.seed, round.variant || undefined);
    const n = D.namesFor(day, round);
    const st = built.spec.stocks, map = [];
    if (st.lead && st.tgt) { map.push([st.lead.name, '\u0001L'], [st.tgt.name, '\u0001T']); map.push(['\u0001L', n.lead], ['\u0001T', n.tgt]); }
    else if (st.tgt && round.id !== 'nakju') map.push([st.tgt.name, n.tgt]);
    if (map.length) deepRep(built, map, new Set());
    return { built: built, names: n };
  };

  // ---------- 점수 ----------
  // ① DB: 고르기(통과 종목을 맞게) 10 + 서열(그룹마다 1·2·3등 순서) 10
  D.scoreDB = function (rows, picked, order) {
    const truth = D.truthGroups(rows), pass = rows.filter(D.passes).map((x) => x.name);
    const hit = picked.filter((n) => pass.includes(n)).length, wrong = picked.length - hit, miss = pass.length - hit;
    const pickS = pass.length ? Math.max(0, Math.round(10 * (hit - wrong * 0.5) / pass.length)) : (picked.length ? Math.max(0, 10 - picked.length * 4) : 10);
    let ok = 0, all = 0;
    truth.forEach((t) => { if (t.list.length < 2) return; const mine = order[t.theme] || []; t.list.forEach((x, i) => { all++; if (mine[i] === x.name) ok++; }); });
    const rankS = all ? Math.round(10 * ok / all) : 10;
    return { pick: pickS, rank: rankS, total: pickS + rankS, hit: hit, wrong: wrong, miss: miss, okRank: ok, allRank: all };
  };
  // 시황 20 = 전날 장세 8 + 아침 장세 6 + 비중 3 + 금지 3
  D.scoreClose = (bi, a) => (a === bi ? 8 : 0);
  D.scoreMarket = (ri, a) => { const o = { regime: a.regime === ri ? 6 : 0, size: a.size === ri ? 3 : 0, ban: a.ban === ri ? 3 : 0 }; o.total = o.regime + o.size + o.ban; return o; };
  // ③ 판 하나: 기법 25 · 비중 15 · 매매 60 (보유 판은 매매 100)
  D.scoreRound = function (day, round, pick, res) {
    const tech = D.techOf(round.id);
    const trade = res ? res.score : 0;
    if (!tech) return { tech: null, size: null, trade: trade, total: trade };
    const t = pick && pick.tech === tech ? 25 : 0;
    const s = pick && D.sizeOk(day.ri, tech).includes(pick.size) ? 15 : 0;
    return { tech: t, size: s, trade: trade, total: t + s + Math.round(trade * 0.6) };
  };
  // 판 손익(가상, 원): 고른 비중 × 1,000만 원 기준. '안 함'을 고르고 샀으면 소액으로 친다
  D.BASE = 1e7;
  D.roundWon = (pnlPct, pick, bought) => { if (!bought) return 0; const w = pick ? D.W[pick.size] || 0.2 : 0.6; return Math.round(pnlPct / 100 * (w || 0.2) * D.BASE); };
  // 하루 합계 (100): DB 20 · 시황 20 · 장중 40 · 규칙 10 · 종가 10
  D.total = function (st) {
    const rs = st.results.filter((x) => !x.skipped);
    const inDay = rs.length ? rs.reduce((a, x) => a + x.score.total, 0) / rs.length : 0;
    const rule = Math.max(0, 10 - st.violations.length * 5);
    const close = st.close ? (st.close.skipped ? 10 : Math.round(st.close.score.total / 10)) : 10;
    const parts = { db: st.db ? st.db.total : 0, market: (st.closeMk ? st.closeMk.total : 0) + (st.market ? st.market.total : 0), trade: Math.round(inDay * 0.4), rule: rule, close: close };
    parts.sum = parts.db + parts.market + parts.trade + parts.rule + parts.close;
    return parts;
  };
  // 가장 약한 고리 → 다음에 할 훈련
  D.weakest = function (st) {
    const p = D.total(st);
    const rate = [['db', p.db / 20], ['market', p.market / 20], ['trade', p.trade / 40], ['rule', p.rule / 10], ['close', p.close / 10]].sort((a, b) => a[1] - b[1]);
    const k = rate[0][0];
    const badRound = st.results.filter((x) => !x.skipped).sort((a, b) => a.score.total - b.score.total)[0];
    const go = {
      db: ['전날 DB 고르기·서열', '#learn/L5', '레슨 L5 DB 루틴 다시 보기'],
      market: ['장 전 시황 판단', '#c/home', '공통 과정 시황 훈련'],
      trade: ['장중 매매', badRound ? '#train/' + badRound.id + '/practice' : '#train', badRound ? '가장 낮았던 판의 훈련 (' + (MT.scenarioById(badRound.id) || {}).title + ')' : '훈련 목록'],
      rule: ['하루 규칙 (손절 뒤 멈춤 · 재진입 금지 · 점심 금지)', '#train/tempt/practice', '유혹 견디기 훈련'],
      close: ['종가 베팅', '#train/jongga/practice', '종가 베팅 훈련'],
    }[k];
    return { key: k, rate: rate[0][1], name: go[0], href: go[1], label: go[2] };
  };

  // ---------- 저장: 'day-run' (하루 요약만, 최근 30일) ----------
  const KEY = 'day-run';
  D.load = () => Object.assign({ level: 1, rec: 1, days: [], tech: {}, codex: {} }, MT.store.get(KEY, {}));
  D.save = (g) => MT.store.set(KEY, g);
  D.record = function (st) {
    const g = D.load(), p = D.total(st);
    g.days.push({ at: Date.now(), seed: st.day.seed, lv: st.day.lv, ri: st.day.ri, parts: p, won: st.won, stopped: !!st.stopped, weak: D.weakest(st).key });
    if (g.days.length > 30) g.days = g.days.slice(-30);
    learn(g, st);
    // 단계는 늘 아무거나 고를 수 있다. 80점을 넘기면 다음 단계를 추천
    let up = false;
    if (p.sum >= 80 && st.day.lv >= (g.rec || 1) && st.day.lv < 3) { g.rec = st.day.lv + 1; g.level = g.rec; up = true; }
    D.save(g);
    return { g: g, up: up };
  };
  // 기법 알아보기 · 상황 도감 (하루와 집중 연습 모두)
  function learn(g, st) {
    g.tech = g.tech || {}; g.codex = g.codex || {};
    st.results.filter((x) => !x.skipped).forEach((x) => {
      if (x.tech && x.pick) { const t = g.tech[x.tech] = g.tech[x.tech] || { n: 0, ok: 0, n3: 0, ok3: 0 }; const ok = x.pick.tech === x.tech ? 1 : 0; t.n++; t.ok += ok; if (st.day.lv === 3) { t.n3++; t.ok3 += ok; } }
      const k = x.id + ':' + x.variant, c = g.codex[k] = g.codex[k] || { seen: 0, best: 0 }; c.seen++; c.best = Math.max(c.best, x.score.total);
    });
    if (st.close && !st.close.skipped && st.close.score) { const k = 'jongga:' + st.close.variant, c = g.codex[k] = g.codex[k] || { seen: 0, best: 0 }; c.seen++; c.best = Math.max(c.best, st.close.score.total); }
  }
  // 집중 연습 기록: 하루 점수(30일 목록)에는 넣지 않고 기법·도감만
  D.recordDrill = function (st) {
    const g = D.load(); learn(g, st);
    g.drills = (g.drills || []).concat([{ at: Date.now(), tech: st.day.drill, lv: st.day.lv, ok: st.results.filter((x) => x.pick && x.pick.tech === x.tech).length, n: st.results.filter((x) => x.pick).length }]).slice(-30);
    D.save(g); return g;
  };
  // 가장 약한 기법 (시도 2번 넘은 것 중 정답률이 가장 낮은 것, 없으면 가장 덜 해 본 것)
  D.weakTech = function (g) {
    const T = g.tech || {}, list = D.TECH.map((t) => t[0]);
    const tried = list.filter((k) => T[k] && T[k].n >= 2).sort((a, b) => T[a].ok / T[a].n - T[b].ok / T[b].n);
    if (tried.length && T[tried[0]].ok / T[tried[0]].n < 0.9) return tried[0];
    return list.slice().sort((a, b) => ((T[a] || {}).n || 0) - ((T[b] || {}).n || 0))[0];
  };
  D.newState = (day) => ({ day: day, closeMk: null, db: null, mine: null, market: null, results: [], close: null, violations: [], losses: 0, stopped: false, won: 0, hints: 0 });
})(typeof window !== 'undefined' ? window : globalThis);
