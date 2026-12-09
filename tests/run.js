/* 시험: node tests/run.js  (결과는 항목마다 한 줄) */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const ctx = { console: console, Math: Math, Date: Date, JSON: JSON };
ctx.globalThis = ctx;
vm.createContext(ctx);
const FILES = ['js/core.js', 'js/sim/engine.js', 'js/sim/scenarios.js', 'js/sim/score.js',
  'js/lessons-data.js', 'js/quiz-data.js', 'js/drills.js', 'js/srs.js'];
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
function run(scen, seed, variant, bot) {
  const b = scen.build(seed, variant);
  const sim = new MT.Sim(b.spec, seed);
  const fired = {};
  while (!sim.done) {
    sim.step();
    if (bot === 'ideal') {
      const gi = MT.dueGuide(sim, b.guides, fired);
      if (gi >= 0) {
        fired[gi] = true;
        const g = b.guides[gi];
        if (g.wait === 'buy') sim.buy(scen.buyOptions ? 2e7 : null, scen.buyOptions ? 'small' : null);
        if (g.wait === 'sellHalf') sim.sell(0.5, 'sellHalf');
        if (g.wait === 'sellAll') sim.sell(1, 'sellAll');
      }
      if (scen.judge && sim.t === 5) sim.mark('judge', { choice: b.checks.judge });
    }
    if (bot === 'early' && sim.t === 3 && !scen.judge && !b.spec.startPosition) sim.buy();
  }
  return { b: b, sim: sim, res: MT.scoreRun(sim, b.checks, { startPosition: b.spec.startPosition }) };
}

const a1 = run(MT.scenarios[0], 42, '성공', 'none').sim.target().hist.map((x) => x.p).join(',');
const a2 = run(MT.scenarios[0], 42, '성공', 'none').sim.target().hist.map((x) => x.p).join(',');
ok(a1 === a2, 'sim deterministic');

for (const scen of MT.scenarios) {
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

// 성공 상황에서 이상적 행동이면 손익이 +여야 한다
for (const [id, v] of [['pair', '성공'], ['breakout', '성공'], ['nakju', '반등']]) {
  const x = run(MT.scenarioById(id), 5, v, 'ideal');
  ok(x.sim.pnl().pct > 0, 'profit ' + id + '/' + v, x.sim.pnl().pct.toFixed(2));
}

// ---- 기록 보관 한도 ----
for (let i = 0; i < 320; i++) MT.addResult({ i: i });
ok(MT.store.get('results', []).length === MT.MAX_RESULTS, 'results capped');

// ---- 계산 문제·반복법 (파일이 있을 때) ----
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
    if (L.train) ok(!!MT.scenarioById(L.train), 'lesson train link ' + L.id);
    if (L.check) ok(L.check.a < L.check.opts.length, 'lesson check ' + L.id);
  }
}

console.log((fail ? 'FAILED ' : 'OK ') + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
