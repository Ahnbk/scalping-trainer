/* 폰·컴 진도 맞추기 (v26, js/sync/): 가짜 저장소 하나에 기기 여러 대를 붙여 같은 진도가 되는지 본다 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const CODE = ['js/core.js', 'js/sync/merge.js', 'js/sync/sync.js'].map((f) => new vm.Script(src(f), { filename: f }));
const turn = () => new Promise((r) => setImmediate(r));

// 가짜 시계·타이머·저장소
function world() {
  const W = { now: 1.8e12, timers: [], docs: {}, subs: [], sets: 0, fail: 0 };
  class FakeDate extends Date { constructor(...a) { if (a.length) super(...a); else super(W.now); } static now() { return W.now; } }
  const snap = () => ({ metadata: { fromCache: false }, docs: Object.keys(W.docs).map((id) => ({ id: id, data: () => JSON.parse(W.docs[id]) })) });
  W.push = () => W.subs.slice().forEach((s) => { if (s.dev.online) s.next(snap()); });
  W.device = () => {
    const mem = {}, dev = { online: true };
    const ctx = { console, Math, JSON, Date: FakeDate, Blob, Response, TextEncoder, TextDecoder, CompressionStream, DecompressionStream, btoa, atob,
      localStorage: { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; }, key: (i) => Object.keys(mem)[i], get length() { return Object.keys(mem).length; } },
      setTimeout: (f, ms) => { const t = { f: f, at: W.now + ms }; W.timers.push(t); return t; }, clearTimeout: (t) => { W.timers = W.timers.filter((x) => x !== t); } };
    ctx.globalThis = ctx; vm.createContext(ctx); CODE.forEach((s) => s.runInContext(ctx));
    dev.MT = ctx.MT; dev.mem = mem;
    dev.claude = { use: async (n) => (n === 'user' ? { id: async () => 'me' } : { collection: (p) => { if (p.split('/').length % 2 === 0) throw new TypeError('path'); return {
      doc: (id) => ({ set: async (d) => { W.live = (W.live || 0) + 1; try { await turn(); } finally { W.live--; } if (!dev.online || W.fail-- > 0) throw { code: 'unavailable' }; W.fail = Math.max(0, W.fail); W.sets++; W.docs[id] = JSON.stringify(d); W.push(); } }),
      onSnapshot: (next) => { const s = { dev: dev, next: next }; W.subs.push(s); if (dev.online) setImmediate(() => next(snap())); return () => { W.subs = W.subs.filter((x) => x !== s); }; } }; } }) };
    dev.start = () => dev.MT.sync.start(dev.claude);
    return dev;
  };
  W.settle = async (sec) => { // 시간을 흘려 보낸다
    const end = W.now + (sec || 120) * 1000;
    for (let g = 0; g < 4000; g++) {
      for (let i = 0; i < 6 || W.live; i++) await turn(); // 올리는 중이면 끝날 때까지
      for (let i = 0; i < 3; i++) { await turn(); while (W.live) { await turn(); i = 0; } }
      const t = W.timers.filter((x) => x.at <= end).sort((a, b) => a.at - b.at)[0];
      if (!t) break;
      W.timers = W.timers.filter((x) => x !== t); W.now = Math.max(W.now, t.at); t.f();
    }
    W.now = end;
  };
  return W;
}
const state = (d) => { const S = d.MT.syncMerge, o = {}; Object.keys(S.KEYS).forEach((k) => { const v = d.MT.store.get(k); if (v !== undefined) o[k] = v; }); return S.canon(o); };

async function all(MT, ok) {
  // 저장하는 기록 이름은 모두 '맞춤' 아니면 '기기마다 따로'로 정해져 있어야 한다 (새 기록을 만들고 잊지 않게)
  const LOCAL = ['_sync', 'curActive', 'day-draft', 'day-log', 'course', 'dark', 'fs', 'sound', 'simSpeed', 'simWon', 'vary', 'lessonMode', 'padSet', 'htsSet', 'htsLink', 'twin1'];
  const W0 = world(), K = W0.device().MT.syncMerge.KEYS, miss = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((f) => { const p = path.join(d, f.name); if (f.isDirectory()) return walk(p); if (!/\.js$/.test(f.name) || f.name === 'gate.js') return;
    const s = fs.readFileSync(p, 'utf8'); (s.match(/store\.set\('([^']+)'/g) || []).concat((s.match(/const (?:KEY|DRAFT|STORE_KEY) = '[^']+'/g) || [])).forEach((m) => { const k = m.match(/'([^']+)'/)[1]; if (!K[k] && LOCAL.indexOf(k) < 0) miss.push(f.name + ':' + k); }); });
  walk(path.join(__dirname, '..', 'js'));
  ok(!miss.length, 'sync: every stored key is decided', miss.join());

  // 1) 이미 따로 쓰던 폰과 컴: 처음 붙을 때 둘 다 잃지 않는다
  let W = world(), pc = W.device(), ph = W.device();
  pc.MT.store.set('lessons', { L1: { correct: true, at: 10 }, L2: { correct: false, at: 20 } }); ph.MT.store.set('lessons', { L2: { correct: true, at: 5 }, L3: { correct: true, at: 30 } });
  pc.MT.addResult({ id: 'dolpa', v: 'a', mode: 'practice', score: 90, at: 100 }); ph.MT.addResult({ id: 'dolpa', v: 'a', mode: 'practice', score: 70, at: 200 });
  ph.MT.store.set('favorites', [{ c: 's', l: 'L1', t: '카드', i: 0, at: 3 }]);
  pc.MT.store.set('srs', { q1: { box: 3, due: 9, n: 4, miss: 0 } }); ph.MT.store.set('srs', { q1: { box: 1, due: 7, n: 1, miss: 1 }, q2: { box: 2, due: 8, n: 1, miss: 0 } });
  pc.start(); await W.settle(); ph.start(); await W.settle();
  const pl = ph.MT.store.get('lessons'), cl = pc.MT.store.get('lessons');
  ok(state(pc) === state(ph), 'sync: two old devices become the same');
  ok(Object.keys(cl).join() === 'L1,L2,L3' && cl.L2.correct && cl.L2.at === 20 && pl.L1, 'sync: lessons are joined', JSON.stringify(cl));
  ok(pc.MT.store.get('results').map((r) => r.score).join() === '90,70' && pc.MT.store.get('srs').q1.box === 3 && ph.MT.store.get('srs').q1.box === 3 && pc.MT.store.get('srs').q2 && pc.MT.store.get('favorites').length === 1, 'sync: results, review, favorites joined');
  const n0 = W.sets; await W.settle(600); ok(W.sets === n0, 'sync: no writes while nothing changes');

  // 2) 즐겨찾기를 폰에서 빼면 컴에서도 빠지고 되살아나지 않는다. 다시 넣으면 다시 보인다
  const fav = ph.MT.store.get('favorites')[0];
  ph.MT.store.set('favorites', []); await W.settle();
  ok(pc.MT.store.get('favorites').length === 0 && ph.MT.store.get('favorites').length === 0, 'sync: removed favorite stays removed');
  pc.MT.store.set('favorites', [fav]); await W.settle();
  ok(ph.MT.store.get('favorites').length === 1, 'sync: restored favorite comes back');

  // 3) 오프라인으로 하던 폰: 컴에서 지운 옛 기록은 되살아나지 않고, 지운 뒤 새로 한 것은 남는다
  ph.online = false; W.now += 1000;
  pc.MT.store.remove('lessons'); pc.MT.store.remove('srs'); pc.MT.clearResults('m'); W.now += 60000;
  const ol = ph.MT.store.get('lessons'); ol.L9 = { correct: true, at: W.now }; ph.MT.store.set('lessons', ol); ph.MT.addResult({ id: 'l-x', v: 'b', mode: 'practice', score: 60, at: W.now });
  await W.settle(); ph.online = true; W.push(); await W.settle(300);
  ok(state(pc) === state(ph) && Object.keys(pc.MT.store.get('lessons')).join() === 'L9' && !Object.keys(ph.MT.store.get('srs') || {}).length, 'sync: reset wins over old offline records', JSON.stringify(ph.MT.store.get('lessons')));
  ok(pc.MT.store.get('results').map((r) => r.id).join() === 'l-x', 'sync: partial reset keeps the other group');

  // 4) 읽던 위치: 나중에 읽은 쪽이 '이어서'가 되고, 끝낸 레슨의 위치는 되살아나지 않는다
  pc.MT.store.set('lessonAt', { last: 'L1', pos: { L1: 2 } }); await W.settle(); ph.MT.store.set('lessonAt', { last: 'L2', pos: { L1: 2, L2: 1 } }); await W.settle();
  ok(pc.MT.store.get('lessonAt').last === 'L2' && pc.MT.store.get('lessonAt').pos.L1 === 2, 'sync: reading place follows the later device');
  pc.MT.store.set('lessonAt', { last: 'L1', pos: { L2: 1 } }); await W.settle();
  ok(ph.MT.store.get('lessonAt').pos.L1 === undefined && ph.MT.store.get('lessonAt').last === 'L1', 'sync: finished place is cleared everywhere');

  // 5) 코드로 옮기기: 저장소 없는 기기
  const solo = W.device(); solo.MT.store.set('lessons', { L5: { correct: true, at: W.now } });
  const code = await pc.MT.sync.exportText(), r1 = await solo.MT.sync.importText(code.slice(0, 40) + '\n' + code.slice(40));
  ok(/^STK1\./.test(code) && r1.ok && r1.changed.indexOf('lessons') >= 0 && solo.MT.store.get('lessons').L5 && solo.MT.store.get('lessons').L9, 'sync: code joins without overwriting', JSON.stringify(r1));
  ok((await solo.MT.sync.importText(code)).changed.length === 0, 'sync: same code twice changes nothing');
  const bad = [await solo.MT.sync.importText('hello'), await solo.MT.sync.importText(code.slice(0, code.length >> 1)), await solo.MT.sync.importText('STK0.' + btoa(JSON.stringify({ app: 'x' })))];
  ok(bad.every((b) => !b.ok && b.why) && solo.MT.store.get('lessons').L5, 'sync: broken codes are refused');
  { // 한 기기에서 지우면 다른 기기에 딸린 기록(복기)을 정리하라고 지운 때를 한 번만 알려 준다
    const W2 = world(), a = W2.device(), b = W2.device(), got = []; b.MT.syncWiped = (k, z) => got.push([k, z]);
    a.MT.store.set('day-run', { level: 1, rec: 1, days: [{ at: W2.now, lv: 1, parts: { sum: 50 } }] }); await a.start(); await b.start(); await W2.settle(60);
    const had = (b.MT.store.get('day-run', {}).days || []).length; W2.now += 1000; const t = W2.now; a.MT.store.remove('day-run'); await W2.settle(60); b.MT.store.set('days', ['2026-12-01']); await W2.settle(60);
    ok(had === 1 && !b.MT.store.get('day-run') && got.length === 1 && got[0][0] === 'day-run' && got[0][1] === t, 'v28.7 sync: a wipe on one device is told once to the other', JSON.stringify([had, got, t]));
  }
  const evil = await solo.MT.sync.importText('STK0.' + btoa(JSON.stringify({ app: 'stock-trainer', s: 1, d: { lessons: 'x', results: { a: 1 }, days: [1, '2026-01-01'], sound: { v: 1 }, 'day-run': { v: [] }, srs: { v: [1] } } })));
  ok(evil.ok && solo.MT.store.get('lessons').L5 && solo.MT.store.get('sound') === undefined && !Array.isArray(solo.MT.store.get('day-run', {})), 'sync: wrong shapes and settings are ignored');

  // 6) 저장소가 잠시 끊겨도 나중에 올라간다 · 저장소가 없으면 기기에만
  W.fail = 3; pc.MT.store.set('mental', { a: { n: 2, right: 1, time: 5 } }); await W.settle(400);
  ok(ph.MT.store.get('mental') && ph.MT.store.get('mental').a.n === 2 && pc.MT.sync.state === 'ok', 'sync: retries after a broken connection', pc.MT.sync.state);
  const none = W.device(); await none.MT.sync.start({ use: async () => null }); none.MT.store.set('days', ['2026-12-22']);
  ok(none.MT.sync.state === 'fail' && none.MT.store.get('days').length === 1, 'sync: without a store the app still saves');
  const pages = W.device(); await pages.MT.sync.start(undefined); ok(pages.MT.sync.state === 'off', 'sync: off outside the app page');

  // 7) 아무렇게나 섞기: 기기 3대, 끊김 포함 → 마지막에 모두 같고, 마친 레슨은 사라지지 않고, 합치는 순서와 관계없다
  let same = 0, kept = 0, law = 0, laws = 0, most = 0; const N = +process.env.SYNC_N || 40, whyBad = [];
  for (let s = 1; s <= N; s++) {
    const r = MT.rng(s * 77); W = world(); const D = [W.device(), W.device(), W.device()], must = {}; D.forEach((d) => d.start()); await W.settle(20);
    const act = [
      (d) => { const v = d.MT.store.get('lessons', {}), k = 'L' + r.int(1, 9); v[k] = { correct: r() < 0.6 || !!(v[k] && v[k].correct), at: W.now }; must[k] = 1; d.MT.store.set('lessons', v); },
      (d) => d.MT.addResult({ id: r.pick(['a', 'b', 'l-c']), v: r.pick(['x', 'y']), mode: r.pick(['guide', 'practice']), score: r.int(0, 100), at: W.now }),
      (d) => d.MT.addScene('c-', { id: r.pick(['p', 'q']), score: r.int(0, 100), t: W.now }),
      (d) => { const v = d.MT.store.get('srs', {}), k = 'q' + r.int(1, 6), c = v[k] || { box: 1, due: 1, n: 0, miss: 0 }; c.n++; c.box = r.int(1, 5); c.due = r.int(1, 40); v[k] = c; d.MT.store.set('srs', v); },
      (d) => { let v = d.MT.store.get('favorites', []); const t = 'T' + r.int(1, 5); v = v.some((x) => x.t === t) ? v.filter((x) => x.t !== t) : v.concat([{ c: 's', l: 'L1', t: t, i: 0, at: W.now }]); d.MT.store.set('favorites', v); },
      (d) => { const v = d.MT.store.get('lessonAt', { last: null, pos: {} }), k = 'L' + r.int(1, 5); v.last = k; if (r() < 0.4) delete v.pos[k]; else v.pos[k] = r.int(1, 5); d.MT.store.set('lessonAt', v); },
      (d) => { const v = d.MT.store.get('day-run', { level: 1, rec: 1, days: [], tech: {}, codex: {}, reflect: {} }); v.days.push({ at: W.now, lv: r.int(1, 3), parts: { sum: r.int(20, 100) } }); v.level = r.int(1, 3); v.rec = Math.max(v.rec, r.int(1, 3)); v.codex.a = { seen: ((v.codex.a || {}).seen || 0) + 1, best: r.int(0, 100) }; d.MT.store.set('day-run', v); },
      (d) => { const v = d.MT.store.get('game-pair', { level: 1, cleared: [0, 0, 0], best: {}, days: [], codex: {}, todayDone: {} }); v.cleared[r.int(0, 2)]++; v.best[1] = { avg: r.int(0, 99), combo: 1, pct: -1.5 }; v.days.push({ at: W.now, lv: 1, avg: 5 }); d.MT.store.set('game-pair', v); },
      (d) => d.MT.store.set('curLastKey', 'k' + r.int(1, 9)), (d) => d.MT.store.remove('srs'), (d) => d.MT.clearResults(r.pick(['l', 'm'])), (d) => { d.online = !d.online; if (d.online) W.push(); },
    ];
    for (let i = 0; i < 60; i++) { W.now += r.int(1, 4000); r.pick(act)(r.pick(D)); if (r() < 0.3) await W.settle(r.int(1, 5)); }
    // 규칙 자체: 순서를 바꿔도 같고, 두 번 합쳐도 같다
    const S = D[0].MT.syncMerge, m = D.map((d) => d.MT.store.get('_sync', {}));
    Object.keys(S.KEYS).forEach((k) => { const e = D.map((d, i) => S.clean(k, Object.assign({}, m[i][k], { v: d.MT.store.get(k) }))), ab = S.merge(k, e[0], e[1]), c = S.canon; laws++; if (c(ab) === c(S.merge(k, e[1], e[0])) && c(S.merge(k, ab, ab)) === c(ab) && c(S.merge(k, ab, e[1])) === c(ab) && c(S.merge(k, ab, e[2])) === c(S.merge(k, e[0], S.merge(k, e[1], e[2])))) law++; else whyBad.push(k); });
    D.forEach((d) => { d.online = true; }); W.push(); await W.settle(400); const b = W.sets; W.push(); await W.settle(200);
    if (state(D[0]) === state(D[1]) && state(D[1]) === state(D[2]) && W.sets === b) same++; else whyBad.push('seed' + s);
    if (Object.keys(must).every((k) => D.every((d) => d.MT.store.get('lessons')[k]))) kept++;
    most = Math.max(most, W.sets);
  }
  ok(same === N, 'sync: random use on 3 devices ends equal ' + same + '/' + N, Array.from(new Set(whyBad)).slice(0, 8).join());
  ok(kept === N, 'sync: finished lessons never disappear ' + kept + '/' + N);
  ok(law === laws, 'sync: joining does not depend on order ' + law + '/' + laws, Array.from(new Set(whyBad)).slice(0, 8).join());
  ok(most < 250, 'sync: writes stay few', String(most));

  // 8) 실제 양: 훈련 300건 + 문제 1,500개를 합치는 데 걸리는 시간과 크기
  W = world(); pc = W.device(); ph = W.device();
  for (let i = 0; i < 300; i++) pc.MT.addResult({ id: 'scenario-' + (i % 30), v: '돌파 성공 ' + (i % 5), mode: 'practice', score: i % 100, react: { entry: 1.2, exit: 2.3 }, pnl: 1.25, at: 1.7e12 + i });
  const big = {}; for (let i = 0; i < 1500; i++) big['s:Q' + i] = { box: 3, due: 20800, n: 4, miss: 1 }; pc.MT.store.set('r-srssrs', big);
  const t0 = process.hrtime.bigint(); pc.start(); ph.start(); await W.settle(60); const ms = Number(process.hrtime.bigint() - t0) / 1e6, kb = Math.max(...Object.values(W.docs).map((d) => Buffer.byteLength(d))) / 1024;
  ok(state(pc) === state(ph) && ms < 1500 && kb < 235, 'sync: real amount ' + Math.round(ms) + 'ms, largest ' + Math.round(kb) + 'KB');
};
// 약속(비동기) 시험이라 따로 돌리고 결과 줄만 옮겨 센다
module.exports = function (MT, ok) {
  const K = MT.syncMerge.KEYS;
  ok(Object.values(MT.courses).every((c) => ['lessons', 'srs', 'scene', 'lessonAt'].every((x) => K[c.key + x])) && !!K[MT.road.course.key + 'srs'], 'sync: keys of every course');
  // 커리큘럼이 스캘핑 장면 훈련 점수를 실제 저장 이름에서 읽는다 (v26 전에는 's-scene'을 찾아 늘 미완료였음)
  MT.store.remove('scene'); const it = () => MT.curriculum.summary().drillDone, b = it();
  MT.addScene('', { id: 'openbet-std', score: 95, right: 1, n: 1 }); ok(it() === b + 1, 'curriculum counts the scalping scene drill'); MT.store.remove('scene');
  const r = require('child_process').spawnSync(process.execPath, [__filename], { encoding: 'utf8', timeout: 90000 }), L = String(r.stdout).split('\n');
  ok(L.some((l) => /^OK \d+ passed, 0 failed/.test(l)), 'sync: simulation finished', String(r.stderr).slice(-300));
  L.forEach((l) => { const m = /^(ok|FAIL) (.*)/.exec(l); if (m) ok(m[1] === 'ok', m[2]); });
};
if (require.main === module) { let p = 0, f = 0; const c = { Math, JSON, Date }; c.globalThis = c; vm.createContext(c); CODE[0].runInContext(c);
  all(c.MT, (x, n, e) => { if (x) { p++; console.log('ok ' + n); } else { f++; console.log('FAIL ' + n + (e ? ' :: ' + e : '')); } }).then(() => { console.log((f ? 'FAILED ' : 'OK ') + p + ' passed, ' + f + ' failed'); process.exit(f ? 1 : 0); }, (e) => { console.log('FAIL crashed :: ' + (e && e.stack || e)); process.exit(1); }); }
