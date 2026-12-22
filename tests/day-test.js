// 하루 실전 (게임 모드): DB 기준 · 서열 · 하루 계획 · 채점 · 저장 · 가이드 글
const fs = require('fs');
const path = require('path');
module.exports = function (MT, ok) {
  const D = MT.day;
  ok(D && MT.dayView, 'day mode loaded');
  // DB 기준: +15% 이고 500억 이상 둘 다
  ok(D.passes({ pct: 15, val: 500 }) && !D.passes({ pct: 14.9, val: 900 }) && !D.passes({ pct: 29, val: 499 }), 'db pass criteria');
  // 서열: 상한가 시각 → 등락률 → 거래대금
  const rk = [{ name: 'a', lim: '10:20', pct: 30, val: 300 }, { name: 'b', lim: '09:40', pct: 30, val: 200 }, { name: 'c', lim: null, pct: 25, val: 900 }, { name: 'd', lim: null, pct: 27, val: 600 }].sort(D.rankCmp).map((x) => x.name).join('');
  ok(rk === 'badc', 'rank order limit time > pct > val', rk);
  // 하루 계획: 같은 seed 같은 하루 · 판 시간순 · 판 수 · 전날 장세
  let bad = 0, regimes = new Set();
  D.LEVELS.forEach((L) => {
    for (let s = 1; s <= 60; s++) {
      const d = D.plan(s * 13 + L.n, L.n, []);
      regimes.add(d.ri);
      const t = d.rounds.map((r) => r.at || '');
      const sorted = t.every((x, i) => i === 0 || t[i - 1] <= x);
      const okBi = d.bi === D.baseOf(d.ri) && d.bi !== 3 && d.bi !== 4;
      const okBoard = d.closeBoard.length === 6 && d.board.length >= 6;
      const okDb = d.db.length >= 6 && d.truth.every((g) => g.list.every((x) => D.passes(x)));
      if (!sorted || !okBi || !okBoard || !okDb || d.rounds.length < L.rounds || !d.close) bad++;
      if (s === 5) { const a = JSON.stringify(D.plan(77, L.n, []).rounds), b = JSON.stringify(D.plan(77, L.n, []).rounds); if (a !== b) bad += 100; }
    }
  });
  ok(bad === 0, 'day plan shape and determinism', bad);
  ok(regimes.size === 6, 'all 6 regimes appear', [...regimes].join());
  // 판마다: 만들어지고, 이름이 바뀌고, 카드 글이 있고, 기법 이름을 말하지 않는다
  let badR = 0, leak = 0;
  for (let s = 1; s <= 40; s++) {
    const d = D.plan(s * 31, 2, []);
    d.rounds.concat([d.close]).forEach((r) => {
      const b = D.buildRound(d, r);
      if (!b.built || !b.built.spec || !b.names.tgt) badR++;
      const c = D.CARD[r.id] ? D.CARD[r.id](b.names, b.built.variantName) : '';
      if (D.CARD[r.id] && /짝꿍|돌파매매|상따|낙주|종가 베팅|시가 베팅/.test(c)) leak++;
      if (/\u0001/.test(JSON.stringify(b.built.guides))) badR++;
    });
  }
  ok(badR === 0, 'rounds build with renamed stocks', badR);
  ok(leak === 0, 'signal cards never name the technique', leak);
  // 채점
  const rows = D.makeDB(MT.rng(5), 0).rows, truth = D.truthGroups(rows);
  const pass = rows.filter(D.passes).map((x) => x.name), order = {};
  truth.forEach((g) => { order[g.theme] = g.list.map((x) => x.name); });
  ok(D.scoreDB(rows, pass, order).total === 20, 'db perfect = 20', D.scoreDB(rows, pass, order).total);
  ok(D.scoreDB(rows, [], {}).total < 10, 'db empty low');
  ok(D.scoreClose(2, 2) === 8 && D.scoreClose(2, 0) === 0, 'close regime score');
  const m = D.scoreMarket(4, { regime: 4, size: 4, ban: 4 });
  ok(m.total === 12 && D.scoreMarket(4, { regime: 1, size: 4, ban: 0 }).total === 3, 'market score');
  ok(D.sizeOk(4, 'none').includes('zero') && D.sizeOk(0, 'pair').length > 0, 'size ok by regime');
  // 하루 점수 합 100
  const st = D.newState(D.plan(3, 1, []));
  st.closeMk = { total: 8 }; st.db = { total: 20 }; st.market = { total: 12 };
  st.close = { score: { total: 100 } };
  const p = D.total(st);
  ok(p.sum === 100 - 40 + p.trade && p.rule === 10, 'total parts', JSON.stringify(p));
  // 저장: 30일만
  const mem = {};
  const oldGet = MT.store.get, oldSet = MT.store.set;
  MT.store.get = (k, d) => (k in mem ? JSON.parse(mem[k]) : d); MT.store.set = (k, v) => { mem[k] = JSON.stringify(v); };
  for (let i = 0; i < 35; i++) D.record(st);
  const g = D.load();
  ok(g.days.length === 30, 'record keeps 30 days', g.days.length);
  MT.store.get = oldGet; MT.store.set = oldSet;
  // 가이드 글: 장세마다 읽는 법 · 기법마다 단서
  ok([0, 1, 2, 5].every((i) => D.READ.close[i] && D.READ.close[i].length >= 3), 'close-board reading for base regimes');
  ok([0, 1, 2, 3, 4, 5].every((i) => D.READ.morning[i] && D.READ.morning[i].length >= 2), 'morning reading for all regimes');
  ok(D.TECH.every((t) => D.CLUE[t[0]]), 'clue for every technique');
  ok(['close', 'db', 'morning', 'round'].every((k) => D.HOW[k] && D.HOW[k][1].length >= 4), 'how-to boxes');
  // 가이드가 짚는 시황판 줄이 판에 있다
  let miss = 0;
  for (let s = 1; s <= 40; s++) {
    const d = D.plan(s * 17, 1, []);
    const cs = d.closeBoard.map((r) => r[3]), ms = d.board.map((r) => r[3]);
    (D.READ.close[d.bi] || []).forEach((x) => { if (!cs.includes(x[0])) miss++; });
    (D.READ.morning[d.ri] || []).forEach((x) => { if (!ms.includes(x[0])) miss++; });
  }
  ok(miss === 0, 'guide spots exist on boards', miss);
  // 훈련 화면의 힌트 모드 · onFinish 고리
  const view = fs.readFileSync(path.join(__dirname, '..', 'js/sim/view.js'), 'utf8');
  ok(/mode === 'hint'/.test(view) && /opt\.onFinish/.test(view), 'sim view has hint mode and onFinish hook');
  // 매매 판은 훈련 화면과 같은 배치 틀(.sim: 넓으면 옆으로 나란히) 안에서, 표시 상자는 그 틀 기준
  const dv = fs.readFileSync(path.join(__dirname, '..', 'js/day/day-view.js'), 'utf8');
  ok(!/class: 'dy-live' \}/.test(dv) && (dv.match(/dy-live sim/g) || []).length >= 3, 'day live box uses sim layout');
  ok(/position === 'static'/.test(view), 'sim marks measured against positioned box');
  // 안 본 상황 먼저: 본 것을 모두 seen에 넣으면 다른 상황이 나온다
  const d0 = D.plan(901, 2, []), seen = {};
  d0.rounds.forEach((x) => { seen[x.id + ':' + x.variant] = 1; });
  let fresh = 0, tot = 0;
  for (let s = 1; s <= 30; s++) { const d = D.plan(s * 19, 2, [], { seen: seen }); d.rounds.forEach((x) => { tot++; if (!seen[x.id + ':' + x.variant]) fresh++; }); }
  ok(fresh / tot > 0.6, 'plan prefers unseen situations', fresh + '/' + tot);
  // 집중 연습: 기법마다 5판, 모두 그 기법(관망은 유혹 판), 시간 있음
  let badD = 0;
  D.TECH.forEach((t) => { for (let s = 1; s <= 10; s++) { const d = D.drillPlan(s * 7, 3, t[0], {}); if (d.rounds.length !== D.DRILL_N || d.drill !== t[0] || d.rounds.some((x) => (t[0] === 'none' ? x.id !== 'tempt' : D.techOf(x.id, x.variant) !== t[0]) || !x.at)) badD++; d.rounds.forEach((x) => { if (!D.buildRound(d, x).built) badD++; }); } });
  ok(badD === 0, 'drill plans one technique', badD);
  ok(D.TECH.some((t) => t[0] === D.weakTech({ tech: {} })), 'weak tech default');
  ok(D.weakTech({ tech: { pair: { n: 5, ok: 1 }, breakout: { n: 5, ok: 5 } } }) === 'pair', 'weak tech lowest rate');
  // 집중 연습 기록은 하루 목록에 안 들어가고 기법 기록만
  MT.store.get = (k, d) => (k in mem ? JSON.parse(mem[k]) : d); MT.store.set = (k, v) => { mem[k] = JSON.stringify(v); };
  const before = D.load().days.length;
  const sd = D.newState(D.drillPlan(5, 2, 'pair', {}));
  sd.results.push({ id: 'pair', variant: '성공', tech: 'pair', pick: { tech: 'pair', size: 'std' }, score: { total: 90 } });
  const gd = D.recordDrill(sd);
  ok(gd.days.length === before && gd.tech.pair.n >= 1 && gd.drills.length === 1, 'drill record keeps day list');
  MT.store.get = oldGet; MT.store.set = oldSet;
  // 검수 보강 (교차 검증): 장세마다 후보 5개 이상 · 보유 판은 보유 상황만 · 낙주 종목명 통일 · 힌트 읽기 전용 · DB 정리 함수
  ok(D.POOL.every((P) => P.main.length >= 5), 'every regime has 5+ main situations', D.POOL.map((P) => P.main.length).join());
  ok(D.POOL.every((P) => P.main.filter((p) => p[0] === 'vi').every((p) => D.isHold({ id: 'vi', variant: p[1] }) || D.techOf('vi', p[1]))), 'vi rounds are either hold or have an answer technique');
  // 관망이 정답인 상황은 기법 정답이 '관망'
  ok(D.techOf('breakout', '개장3분휩쏘') === 'none' && D.techOf('breakout', '성공') === 'breakout', 'variant-aware answer technique');
  ok(D.namesFor({ truth: [], db: [] }, { id: 'nakju', seed: 9 }).tgt === 'LG전자', 'nakju name matches scenario');
  const dbSrc = fs.readFileSync(path.join(__dirname, '..', 'js/day/day-db.js'), 'utf8');
  ok(/return \(\) => \{ if \(gd\) gd\.stop\(\); if \(gd2\) gd2\.stop\(\); \};/.test(dbSrc), 'dbView returns cleanup (spotlight not left behind)');
  ok(/sub = D\.dbView\(/.test(fs.readFileSync(path.join(__dirname, '..', 'js/day/day-view.js'), 'utf8')), 'day view keeps dbView cleanup');
  ok(/const isHint = mode === 'hint'/.test(view) && /past \|\| isHint \|\| cantWait/.test(view), 'hint and impossible waits open guide read-only');
  // 630일 전수 점검 (6장세 × 3단계 × 35시드): 판은 그 장세 후보에서만, 장중 판은 종가 전, 오버나잇 0% 장세의 종가는 관망
  let audit = 0; const why = [];
  for (let ri = 0; ri < 6; ri++) {
    const P = D.POOL[ri], allow = new Set();
    P.main.forEach((p) => (p[1] ? [p[1]] : MT.scenarioById(p[0]).variants).forEach((v) => allow.add(p[0] + ':' + v)));
    P.trap.concat(['점심휩쏘']).forEach((v) => allow.add('tempt:' + v));
    const off = /오버나잇 0%/.test(MT.marketGuide[ri][3]);
    for (let lv = 1; lv <= 3; lv++) for (let s = 1; s <= 35; s++) {
      const d = D.plan(s * 101 + ri, lv, [], { ri: ri });
      d.rounds.forEach((r) => { const k = r.id + ':' + r.variant; if (!allow.has(k) && !(d.special && (D.ONLY_ON[k] === d.special || D.cardOf(d.special).trap === r.variant))) { audit++; why.push(ri + ' ' + r.id + ':' + r.variant); } if ((r.at || '') >= '14:56') { audit++; why.push(ri + ' late ' + r.at); } });
      if (off) { const cb = D.buildRound(d, d.close).built; if (!cb.checks.noEntry) { audit++; why.push(ri + ' close ' + d.close.variant); } }
    }
  }
  ok(audit === 0, '630-day audit: rounds fit the regime', why.slice(0, 5).join(' | '));
  // 마감판 지수 칸은 등락률(%)이고 거래대금(조)과 섞이지 않는다
  let idxBad = 0;
  [0, 1, 2, 5].forEach((bi) => { for (let s = 1; s <= 20; s++) { const row = D.makeCloseBoard(MT.rng(s), bi, []).find((x) => x[3] === 'idx'); row[1].split(' · ').forEach((v) => { if (Math.abs(parseFloat(v)) > 4) idxBad++; }); } });
  ok(idxBad === 0, 'close board index row shows % change, not volume', idxBad);
  // 코스피·코스닥 거래대금 분리 표기 & 장세별 논리 일치 + L12·장세표 연결 (포크 시험 이식)
  let badVol = 0;
  for (let ri = 0; ri < 6; ri++) {
    const d = D.plan(100 + ri * 13, 1, [], { ri: ri });
    const row = d.board.find((r) => r[3] === 'vol');
    const m = row && String(row[1]).match(/(\d+)조 원 \(코스피 (\d+)조 · 코스닥 (\d+)조\)/);
    if (!m || Number(m[1]) !== Number(m[2]) + Number(m[3])) { badVol++; continue; }
    const kp = Number(m[2]), kq = Number(m[3]);
    if (ri === 0 && kq < 11) badVol++;
    if (ri === 1 && (kp < 17 || kq > 7)) badVol++;
    if (ri === 5 && kq > 5) badVol++;
  }
  ok(badVol === 0, 'kospi/kosdaq split volume matches regime rules', badVol);
  ok(Array.isArray(MT.marketVolSplit) && MT.marketVolSplit.length === 3, 'market guide has kospi/kosdaq split table');
  const l12 = (MT.lessons || []).find((x) => x.id === 'L12');
  ok(l12 && l12.cards.some((c) => /코스피 · 코스닥 거래대금/.test(c.t)), 'L12 lesson includes kospi/kosdaq split card');
  ok(/#learn\/L12/.test(fs.readFileSync(path.join(__dirname, '..', 'js/day/day-market.js'), 'utf8')), 'day market review links to L12 lesson');
  // 파일 크기
  fs.readdirSync(path.join(__dirname, '..', 'js/day')).forEach((f) => {
    const n = fs.readFileSync(path.join(__dirname, '..', 'js/day', f), 'utf8').split('\n').length;
    ok(n <= 700, 'day file under 700 lines ' + f, n);
  });
};
