/* 시험: node tests/run.js  (결과는 항목마다 한 줄) */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const ctx = { console: console, Math: Math, Date: Date, JSON: JSON };
ctx.globalThis = ctx;
vm.createContext(ctx);
const FILES = ['js/core.js', 'js/sync/merge.js', 'js/sync/sync.js', 'js/course.js', 'js/sim/engine.js', 'js/sim/resting.js', 'js/sim/pyramid.js', 'js/sim/scenarios.js', 'js/sim/scen-jongga.js', 'js/sim/commentary.js', 'js/sim/calc.js', 'js/common/hts-win.js', 'js/sim/panels.js', 'js/sim/marks-map.js', 'js/sim/variant-info.js', 'js/sim/psych-sources.js', 'js/sim/psych-core.js', 'js/sim/psych-data-a.js', 'js/sim/psych-data-b.js', 'js/sim/psych-data-c.js', 'js/sim/think-map.js', 'js/sim/vary.js', 'js/sim/live-path.js', 'js/sim/live-fill.js', 'js/market-guide.js', 'js/day/day-data.js', 'js/day/day-clue.js', 'js/day/day-event.js', 'js/day/day-run.js', 'js/day/day-guide.js', 'js/day/day-market.js', 'js/day/day-event-view.js', 'js/day/day-db.js', 'js/day/day-log.js', 'js/day/day-trend.js', 'js/day/day-view.js', 'js/sim/scen-vi.js', 'js/sim/scen-leader.js', 'js/sim/scen-dans.js', 'js/sim/scen-tempt.js', 'js/sim/scen-dans2.js', 'js/sim/scen-open.js', 'js/sim/scen-day-extra.js', 'js/sim/scen-day-extra2.js', 'js/sim/scen-day-extra3.js', 'js/sim/scen-day-extra4.js', 'js/sim/sound.js', 'js/sim/score.js', 'js/lessons-data.js', 'js/cases-data.js', 'js/quiz-data.js', 'js/drills.js', 'js/mental-math.js', 'js/srs.js', 'js/know.js', 'js/lesson-guide.js', 'js/formats.js', 'js/scene/gen.js', 'js/scene/tables.js', 'js/scene/drills.js', 'js/trend/lessons-data.js', 'js/trend/quiz-data.js', 'js/trend/calc.js', 'js/trend/context.js', 'js/trend/drills-a.js', 'js/trend/drills-b.js', 'js/trend/drills-c.js', 'js/common/principles.js', 'js/common/taboo.js', 'js/common/regime3.js', 'js/common/money.js', 'js/common/cases-c.js', 'js/common/lessons-c.js', 'js/common/quiz-c.js', 'js/common/events-c.js', 'js/common/live-c.js', 'js/common/lessons-book.js', 'js/common/course-c.js', 'js/road/road-data.js', 'js/road/flow.js', 'js/road/road-view.js', 'js/jongga/jongga-std.js', 'js/jongga/jongga-defense.js', 'js/jongga/jongga-high.js', 'js/openbet/openbet-std.js', 'js/openbet/openbet-drill.js', 'js/jongga/jongga-big.js', 'js/common/live-c-drill.js', 'js/openbet/scen-openbet.js', 'js/openbet/scen-openbet2.js', 'js/jongga/scen-jongga2.js', 'js/jongga/scen-jongga3.js', 'js/formats-data.js', 'js/game/pair-rounds.js', 'js/game/pair-game.js', 'js/pad/book.js', 'js/pad/missions.js', 'js/hts/hts-core.js', 'js/hts/hts-tour.js', 'js/hts/hts-lessons.js', 'js/setup/setup-data.js', 'js/setup/setup-lessons.js', 'js/setup/setup-config.js', 'js/setup/setup-sit.js', 'js/leeno/lessons-data.js', 'js/night/lessons-w.js', 'js/lesson-src.js', 'js/leeno/quiz-data.js', 'js/leeno/calc.js', 'js/leeno/real-rules.js', 'js/leeno/real-bars.js', 'js/leeno/drills-a.js', 'js/leeno/drills-b.js', 'js/leeno/scen-book.js', 'js/leeno/scen-open.js', 'js/night/quiz-w.js', 'js/more/more-core.js', 'js/more/more-a.js', 'js/more/more-b.js', 'js/more/more-c.js', 'js/more/more-d.js', 'js/more/more-f.js', 'js/more/more-g.js', 'js/night/calc-w.js', 'js/night/drills-w.js', 'js/night/scen-night.js', 'js/night/scen-morning.js', 'js/sim/tail.js', 'js/leeno/psych-l.js', 'js/night/psych-w.js', 'js/leeno/day-l-run.js', 'js/case/case-view.js', 'js/terms/terms-data.js', 'js/terms/terms-view.js', 'js/lessonfig/fig-scenes.js', 'js/lessonfig/fig-scenes-hts.js', 'js/night/fig-w.js', 'js/openbet/openbet-fig.js', 'js/common/unit-course.js', 'js/leeno/course-l.js', 'js/night/course-w.js', 'js/curriculum.js', 'js/favorites.js', 'js/replay/replay-core.js', 'js/replay/tape-video.js', 'js/replay/replay-a.js', 'js/replay/replay-b.js', 'js/replay/replay-c.js', 'js/replay/replay-d.js', 'js/decide/decide-core.js', 'js/decide/decide-a.js', 'js/decide/decide-b.js', 'js/decide/decide-c.js', 'js/decide/decide-d.js', 'js/decide/decide-e.js', 'js/setup/setup-course.js', 'js/book/book-map.js', 'js/hub/hub-data.js'];
for (const f of FILES) {
  const p = path.join(ROOT, f);
  if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: f });
}
const MT = ctx.MT;

let pass = 0, fail = 0;
function ok(cond, name, extra) {
  if (cond) { pass++; } else { fail++; console.log('FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}

// ---- 공용 ----
ok(MT.tickSize(1999) === 1 && MT.tickSize(2000) === 5 && MT.tickSize(10000) === 10 && MT.tickSize(70000) === 100, 'tick sizes');
ok(MT.limitUp(10000) === 13000 && MT.limitUp(1537) === 1998, 'limit up', MT.limitUp(1537));
const r1 = MT.rng(7), r2 = MT.rng(7);
ok(r1() === r2() && r1() === r2(), 'rng same seed');

// ---- 훈련: 같은 seed면 같은 시장 ----
function run(scen, seed, variant, bot, vary) {
  let b = scen.build(seed, variant);
  if (vary) b = MT.varyApply(b, seed, vary).built;
  const sim = new MT.Sim(b.spec, seed);
  const fired = {};
  while (!sim.done) {
    sim.step();
    if (bot === 'ideal') {
      const gi = MT.dueGuide(sim, b.guides, fired);
      if (gi >= 0) {
        fired[gi] = true;
        const g = b.guides[gi];
        if (g.wait === 'buy') { const o = g.opt && MT.buyOptsFor(scen, b.spec.betWon, b.spec.betWon).find((x) => x.key === g.opt); sim.buy(o ? o.won : scen.buyOptions ? 2e7 : null, o ? o.key : scen.buyOptions ? 'small' : null); }
        if (g.wait === 'sellHalf') sim.sell(0.5, 'sellHalf');
        if (g.wait === 'sellAll') sim.sell(1, 'sellAll');
      }
      if (scen.judge && sim.t === 5) sim.mark('judge', { choice: b.checks.judge });
    }
    if (bot === 'early' && sim.t === 3 && !scen.judge && (!b.spec.startPosition || b.checks.entry)) sim.buy();
  }
  return { b: b, sim: sim, res: MT.scoreRun(sim, b.checks, { startPosition: b.spec.startPosition }) };
}

const a1 = run(MT.scenarios[0], 42, '성공', 'none').sim.target().hist.map((x) => x.p).join(',');
const a2 = run(MT.scenarios[0], 42, '성공', 'none').sim.target().hist.map((x) => x.p).join(',');
ok(a1 === a2, 'sim deterministic');

for (const scen of MT.allScenarios()) { // 리노 · 퇴근 후 과정 상황도 같은 기준 (이상 봇 90↑ · 게으른 봇 40↓ · 성급한 매수 감점)
  for (const v of scen.variants) {
    for (const seed of [1, 2, 3, 99, 1234]) {
      const ideal = run(scen, seed, v, 'ideal');
      ok(ideal.res.score >= 90, 'ideal ' + scen.id + '/' + v + '/seed' + seed,
        ideal.res.score + ' ' + ideal.res.items.map((x) => x.mark + x.text).join(' | '));
      const lazy = run(scen, seed, v, 'none');
      const lazyOk = (ideal.b.checks.noEntry || ideal.b.checks.hold) ? true : lazy.res.score <= 40;
      ok(lazyOk, 'lazy ' + scen.id + '/' + v + '/seed' + seed, lazy.res.score);
      if (ideal.b.checks.entry) {
        const early = run(scen, seed, v, 'early');
        ok(early.res.score < ideal.res.score, 'early-buy penalized ' + scen.id + '/' + v, early.res.score);
      }
    }
  }
}

// 수치 변동(랜덤)을 켜도 가이드대로 하면 통과하고, 가만히 있으면 낮다
for (const scen of MT.scenarios) for (const v of scen.variants) for (const lv of ['low', 'mid']) for (const seed of [7, 31, 555, 2024, 90001, 4242]) {
  const ideal = run(scen, seed, v, 'ideal', lv);
  ok(ideal.res.score >= 90, 'vary ideal ' + lv + ' ' + scen.id + '/' + v + '/seed' + seed, ideal.res.score + ' ' + ideal.res.items.filter((x) => x.mark !== '✓').map((x) => x.text).join(' | '));
  const lazy = run(scen, seed, v, 'none', lv);
  ok((ideal.b.checks.noEntry || ideal.b.checks.hold) ? true : lazy.res.score <= 40, 'vary lazy ' + lv + ' ' + scen.id + '/' + v + '/seed' + seed, lazy.res.score);
}
{ const sc = MT.scenarios[0]; const x = MT.varyApply(sc.build(5, '성공'), 5, 'mid').built.spec.stocks.tgt.liqEok, y = sc.build(5, '성공').spec.stocks.tgt.liqEok; ok(x !== y, 'vary changes numbers', x + ' ' + y); }
// 성공 상황에서 이상적 행동이면 손익이 +여야 한다
for (const [id, v] of [['pair', '성공'], ['breakout', '성공'], ['nakju', '반등'], ['jongga', '갭상승']]) {
  const x = run(MT.scenarioById(id), 5, v, 'ideal');
  ok(x.sim.pnl().pct > 0, 'profit ' + id + '/' + v, x.sim.pnl().pct.toFixed(2));
}

// ---- 기록 보관 한도 ----
for (let i = 0; i < 320; i++) MT.addResult({ i: i });
ok(MT.store.get('results', []).length === MT.MAX_RESULTS, 'results capped');

// ---- 계산 문제·반복법 (파일이 있을 때) ----
// ---- 암산 드릴: 보기 3~4개, 서로 다르고, 정답 하나, 설명 있음 ----
for (const k in MT.mental) for (let sd = 1; sd <= 300; sd++) {
  const q = MT.mental[k](MT.rng(sd));
  const good = q && q.opts.length >= 3 && new Set(q.opts).size === q.opts.length && q.a >= 0 && q.a < q.opts.length && q.how && q.exact && !/NaN|undefined|Infinity/.test(JSON.stringify(q));
  if (!good || sd % 100 === 0) ok(good, 'mental ' + k + ' seed' + sd, JSON.stringify(q && [q.q, q.opts, q.a]));
}
{ // 정답이 정확한 값에 가장 가까운 보기인지 (금액·수량·가격형)
  const num = (t) => { let v = 0; const e = /(\d[\d,]*)억/.exec(t), m = /(\d[\d,]*)만/.exec(t); if (e) v += +e[1].replace(/,/g, '') * 1e8; if (m) v += +m[1].replace(/,/g, '') * 1e4; if (!e && !m) { const n = /(\d[\d,]*)/.exec(t); v = n ? +n[1].replace(/,/g, '') : NaN; } return v; };
  let bad = 0;
  for (const k of ['amount', 'shares', 'limitUp']) for (let sd = 1; sd <= 200; sd++) {
    const q = MT.mental[k](MT.rng(sd)); const ex = num(q.exact);
    const d = q.opts.map((o) => Math.abs(Math.log(num(o) / ex)));
    if (d.indexOf(Math.min(...d)) !== q.a) { bad++; if (bad < 3) console.log('  closest?', k, sd, q.exact, q.opts, q.a); }
  }
  ok(bad === 0, 'mental answer is closest', bad);
}
if (MT.drills) {
  for (const k in MT.drills) {
    for (let s = 1; s <= 30; s++) {
      const q = MT.drills[k](MT.rng(s));
      ok(q && q.opts && q.opts.length >= 2 && q.a >= 0 && q.a < q.opts.length && new Set(q.opts).size === q.opts.length,
        'drill ' + k + ' seed' + s, JSON.stringify(q && q.opts));
    }
  }
  const sb = MT.drills.safeBet(MT.rng(3));
  ok(/만 원|억/.test(sb.opts[sb.a]), 'safeBet answer text');
}
if (MT.quizBank) {
  const ids = new Set();
  for (const q of MT.quizBank) {
    ok(!ids.has(q.id), 'quiz id unique ' + q.id); ids.add(q.id);
    ok(q.a >= 0 && q.a < q.opts.length, 'quiz answer index ' + q.id);
  }
}
if (MT.srs) {
  const st = {};
  MT.srs.answer(st, 'q1', true, 10); ok(st.q1.box === 2 && st.q1.due === 11, 'srs up');
  MT.srs.answer(st, 'q1', true, 11); ok(st.q1.box === 3 && st.q1.due === 14, 'srs up2');
  MT.srs.answer(st, 'q1', false, 14); ok(st.q1.box === 1 && st.q1.due === 14, 'srs reset');
  ok(MT.srs.isDue(st, 'q1', 14) && !MT.srs.isDue({ q2: { box: 3, due: 20 } }, 'q2', 14) && MT.srs.isDue({}, 'new', 1), 'srs due');
}
if (MT.lessons) {
  for (const L of MT.lessons) {
    ok(L.cards && L.cards.length >= 2, 'lesson cards ' + L.id);
    if (L.train) ok(L.train === 'hts' || !!MT.scenarioById(L.train), 'lesson train link ' + L.id);
    if (L.check) ok(L.check.a < L.check.opts.length, 'lesson check ' + L.id);
  }
}

// ---- 실시간 해설: 모든 훈련·상황에서 오류 없이 돌고, 핵심 변화를 잡는다 ----
for (const scen of MT.scenarios) {
  for (const v of scen.variants) {
    const b = scen.build(11, v); const sim = new MT.Sim(b.spec, 11); const tick = MT.makeCommentator(sim);
    let ev = [], err = null;
    try { while (!sim.done) { sim.step(); ev = ev.concat(tick()); } } catch (e) { err = e; }
    ok(!err && ev.length >= 2, 'commentary ' + scen.id + '/' + v, err ? err.message : ev.length);
    if (scen.id === 'pair') ok(ev.some((e) => /상한가 잠김/.test(e.text)), 'commentary pair lock ' + v);
    if (scen.id === 'pair' && v === '상풀림') ok(ev.some((e) => /잔량 급감/.test(e.text)), 'commentary lock drain');
    if (scen.id === 'jongga') ok(ev.some((e) => /동시호가 시작/.test(e.text)) && ev.some((e) => /15:30 종가/.test(e.text)) && ev.some((e) => /다음 날 시초가/.test(e.text)), 'commentary auction/nextday ' + v);
    if (scen.id === 'breakout') ok(ev.some((e) => /벽 70%/.test(e.text)) && (v !== '허수벽' || ev.some((e) => /허수벽/.test(e.text))) && (v === '허수벽' || ev.some((e) => /실제로 먹힘/.test(e.text))), 'commentary wall ' + v);
  }
}
// ---- 가이드마다 화면 지점·계산이 연결되어 있다 ----
for (const scen of MT.scenarios) {
  for (const v of scen.variants) {
    const b = scen.build(3, v);
    b.guides.forEach((g, i) => {
      const lm = MT.lookMarks[g.look];
      ok(!!lm || !!g.marks, 'guide marks ' + scen.id + '/' + v + '#' + i, g.look);
      ok(!!MT.thinkFor(scen.id, g.look), 'guide think ' + scen.id + '/' + v + '#' + i, g.look);
      if (lm && lm[1]) ok(typeof MT.calc[lm[1]] === 'function', 'guide calc ' + lm[1]);
    });
  }
}
// ---- 계산 보기: 모든 훈련 중간 시점에서 오류 없이 값이 나온다 ----
for (const scen of MT.scenarios) {
  const b = scen.build(5); const sim = new MT.Sim(b.spec, 5); sim.runTo(b.spec.duration / 2);
  let err = null;
  try { ['safe', 'ratio', 'lock', 'prog', 'pct', 'pnl', 'order', 'tape'].forEach((k) => { const c = MT.calc[k](sim); if (!c || !c.title || !c.result) throw new Error(k); }); MT.calc.wall(sim); } catch (e) { err = e.message; }
  ok(!err, 'calc ' + scen.id, err);
}
{ const b = MT.scenarioById('pair').build(1, '성공'); const sim = new MT.Sim(b.spec, 1); sim.runTo(10);
  const c = MT.calc.safe(sim); const sum = sim.target().book.bids.slice(0, 5).reduce((a, x) => a + x.price * x.qty, 0);
  ok(c.rows.length === 8 && Math.abs(sim.target().sums().bid5Won - sum) < 1, 'calc safe sums 5 bids'); }
for (const scen of MT.scenarios) { ok(!!MT.thinkFlow[scen.id], 'thinkFlow ' + scen.id); ok(!!MT.pickStory[scen.id], 'pickStory ' + scen.id); }
for (const scen of MT.scenarios) ok(!!MT.marketFit(scen.id), 'marketFit ' + scen.id);
for (const m of MT.marketGuide) for (const x of m[2]) { const [id, v] = x.split(':'); const sc = MT.scenarioById(id); ok(!!sc && (!v || sc.variants.includes(v)), 'marketGuide link ' + x); }
// ---- 모든 상황에 한 줄 설명이 있다 ----
for (const scen of MT.scenarios) scen.variants.forEach((v) => ok(!!(MT.variantInfo[scen.id] && MT.variantInfo[scen.id][v]), 'variantInfo ' + scen.id + '/' + v));
// ---- 시계 ----
const jb = MT.scenarioById('jongga').build(1, '갭상승').spec;
ok(MT.simClock(jb, 0).str === '14:56:00' && MT.simClock(jb, 30).str === '15:20:00' && MT.simClock(jb, 50).str === '09:00:00' && MT.simClock(jb, 50).day === 1, 'jongga clock');
ok(MT.simClock(MT.scenarioById('pair').build(1).spec, 10).str === '09:22:00', 'pair clock');
// ---- 사례 연구 ----
if (MT.cases) {
  const cid = new Set();
  for (const c of MT.cases) {
    ok(!cid.has(c.id) && c.steps.length >= 2 && c.q && c.q.a < c.q.opts.length && MT.caseGroups.indexOf(c.group) >= 0, 'case ' + c.id); cid.add(c.id);
    if (c.sim) { const sc = MT.scenarioById(c.sim[0]); ok(sc && sc.variants.indexOf(c.sim[1]) >= 0, 'case sim link ' + c.id); }
  }
}

require('./pad-test.js')(MT, ok);
require('./scene-test.js')(MT, ok);
require('./trend-test.js')(MT, ok);
require('./game-test.js')(MT, ok);
require('./common-test.js')(MT, ok);
require('./common-test.js').stamps(ok);
require('./quiz-merge-test.js')(MT, ok);
require('./quiz-merge-test.js').scene(MT, ok);
require('./fact-test.js')(MT, ok, FILES);
require('./fact-test.js').realLike(MT, ok);
require('./cc-test.js')(MT, ok, run);
require('./road-test.js')(MT, ok);
require('./formats-test.js')(MT, ok);
require('./jongga-test.js')(MT, ok);
require('./jongga-high-test.js')(MT, ok);
require('./openbet-test.js')(MT, ok);
require('./ui-guard-test.js')(MT, ok);
require('./hts-test.js')(MT, ok);
require('./order-book-test.js')(MT, ok);
require('./lesson-resume-test.js')(MT, ok);
require('./gate-test.js')(MT, ok);
require('./setup-test.js')(MT, ok);
require('./lesson-guide-test.js')(MT, ok);
require('./day-test.js')(MT, ok);
require('./review-v11-test.js')(MT, ok);
require('./v12-test.js')(MT, ok);
require('./v14-test.js')(MT, ok);
require('./v15-test.js')(MT, ok);
require('./v16-test.js')(MT, ok);
require('./content-test.js')(MT, ok);
require('./psych-test.js')(MT, ok);
require('./leeno-test.js')(MT, ok);
require('./night-test.js')(MT, ok);
require('./live-test.js')(MT, ok);
require('./lessonfig-test.js')(MT, ok);
require('./review-v24-test.js')(MT, ok);
require('./review-v26-test.js')(MT, ok);
require('./lesson-src-test.js')(MT, ok);
require('./favorites-test.js')(MT, ok);
require('./pyramid-test.js')(MT, ok);
require('./hts-win-test.js')(MT, ok);
require('./real-market-test.js')(MT, ok);
require('./sync-test.js')(MT, ok);
require('./v27-test.js')(MT, ok);
require('./v28-test.js')(MT, ok);
require('./clue-test.js')(MT, ok);
require('./daylog-test.js')(MT, ok);
require('./replay-test.js')(MT, ok);
require('./v32-test.js')(MT, ok);
require('./v33-test.js')(MT, ok);
require('./v34-test.js')(MT, ok);
require('./decide-test.js')(MT, ok);
// 문제로 배우기: 고정 문제마다 답 뒤에 보여 줄 지식 카드가 찾아진다
['s', 't', 'c'].forEach((k) => { const C = MT.courses[k]; const miss = C.bank.filter((q) => !MT.knowFor(q, C)); ok(miss.length <= Math.ceil(C.bank.length * 0.05), 'knowledge card coverage ' + k, miss.length + '/' + C.bank.length + ' ' + miss.slice(0, 3).map((q) => q.id).join(',')); });

console.log((fail ? 'FAILED ' : 'OK ') + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
