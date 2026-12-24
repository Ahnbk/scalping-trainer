/* v19~v24 통합 리뷰에서 나온 것 (docs/review/done/2026-12-22-*): 통과 기록 보존 · 깨진 저장값 · 과정별 기록 분리 · 오프라인 사례 자료 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

module.exports = function (MT, ok) {
  const CU = MT.curriculum, LD = MT.leenoDay;
  const KEYS = ['results', 'day-run', 'l-day-run', 'lessons', 'l-scene'], keep = {};
  KEYS.forEach((k) => { keep[k] = MT.store.get(k, null); MT.store.remove(k); });
  const LDAY = (lv, min) => ({ type: 'day', course: 'l', lv: lv, min: min }), done = (k) => CU.evalItem(k === 'lday:3' ? LDAY(3, 75) : k === 'lday:1' ? LDAY(1, 0) : CU.findItem(k).item).done;

  // 1) 기록이 넘쳐도 통과한 훈련은 통과로 남는다
  const v = MT.scenarioById('judge').variants[0];
  MT.addResult({ id: 'judge', v: v, mode: 'practice', score: 95 });
  MT.addResult({ id: 'l-book', v: 'x', mode: 'guide', score: 100 });
  for (let i = 0; i < 320; i++) MT.addResult({ id: 'vi', v: 'a', mode: 'practice', score: 20, n: i });
  const rs = MT.store.get('results', []);
  ok(rs.length === MT.MAX_RESULTS && done('sim:judge') && rs[rs.length - 1].n === 319, 'v24.1 passed drill survives 300 cap, newest kept');
  ok(!rs.some((r) => r.mode === 'guide'), 'v24.1 guide records are not protected');
  ok(rs.every((r, i) => !i || r.n == null || rs[i - 1].n == null || r.n > rs[i - 1].n), 'v24.1 order kept after trim');

  const full = { pre: { right: 1, n: 1 }, pick: { right: 3, n: 3 }, rounds: [{ score: 100 }], close: { right: 1, n: 1 }, next: { score: 100 } };
  const poor = { pre: { right: 0, n: 1 }, pick: { right: 0, n: 3 }, rounds: [{ id: 'l-book', score: 10 }], close: { right: 1, n: 1 }, next: { score: 0 } };
  LD.record(full, 3); for (let i = 0; i < 40; i++) LD.record(poor, 1);
  const g = LD.load();
  ok(g.days.length === 30 && done('lday:3') && done('lday:1'), 'v24.1 leeno day pass survives 30 cap');
  ok(/trimKeepBest\(g\.days, 30/.test(src('js/day/day-run.js')), 'v24.1 day mode uses the same rule');

  // 2) 리노 하루: 부분 점수 · 약한 고리 · 단계 추천
  const p = LD.parts(poor);
  ok(p.close === 5 && p.trade === 4 && p.pre === 0 && p.sum === 9, 'v24.1 leeno day partial score', JSON.stringify(p));
  ok(LD.weakest({ pre: full.pre, pick: full.pick, rounds: [{ id: 'l-book', score: 10 }], close: full.close, next: full.next }).k === 'trade', 'v24.1 leeno day weakest part');
  MT.store.remove('l-day-run');
  ok(LD.record(poor, 1).level === 1 && LD.record(full, 1).level === 2 && LD.record(full, 1).level === 2 && LD.record(full, 2).level === 3 && LD.record(full, 3).level === 3, 'v24.1 leeno day level recommendation');

  // 3) 저장값이 깨져도 화면이 멈추지 않는다
  let err = null;
  try {
    MT.store.set('lessons', null); MT.store.set('results', {}); MT.store.set('l-scene', 'x'); MT.store.set('l-day-run', { days: null }); MT.store.set('day-run', { days: 3, codex: null });
    CU.summary(); LD.load().days.slice(-10); MT.day.load().days.slice(-10); MT.addResult({ id: 'vi', score: 1 });
  } catch (e) { err = e; }
  ok(!err && MT.store.get('results', []).length === 1 && MT.day.load().codex && MT.store.get('lessons', null) === null, 'v24.1 broken saved values fall back', err && err.message);

  KEYS.forEach((k) => { if (keep[k] == null) MT.store.remove(k); else MT.store.set(k, keep[k]); });

  // 4) 스캘핑 홈 평균 · 지우기는 리노 훈련(l-*)을 건드리지 않고, 스캘핑 기록은 빠짐없이
  const app = src('js/app.js');
  ok(['l-a', 'w-a', 'dolpa'].map((id) => MT.resultGroup({ id: id })).join() === 'l,w,m' && /MT\.clearResults\('m'\)/.test(app), 'v24.1 leeno drills kept apart');
  { const keep = MT.store.get('results', []); MT.store.set('results', [{ id: 'l-a', at: 1 }, { id: 'dolpa', at: 2 }]); MT.clearResults('m'); const m = MT.store.get('results').map((r) => r.id).join(); MT.store.set('results', [{ id: 'l-a', at: 1 }, { id: 'dolpa', at: 2 }]); MT.clearResults('l');
    ok(m === 'l-a' && MT.store.get('results').map((r) => r.id).join() === 'dolpa', 'partial reset keeps the other course'); MT.store.set('results', keep); }
  ok(/'scene', 'pad', 'hts', 'htsTour', 'htsTourDone', 'day-run'/.test(app), 'v24.1 clear-all covers scene, pad, hts');
  ok(/c\.opinion \? ' opinion'/.test(src('js/lesson-guide.js')), 'v24.1 opinion card marked in guide mode');

  // 5) 오프라인: 사례 자료가 sw.js가 담는 목록에 들고, 예전 16진수 번호도 정리 대상
  const sw = src('sw.js'), pick = new RegExp(/matchAll\(\/(.+)\/g\)/.exec(sw)[1], 'g'), old = new RegExp(/if \(\/(.+?)\/\.test\(k\.url\)/.exec(sw)[1]);
  const urls = [...src('index.html').matchAll(pick)].map((m) => m[1]);
  ok(urls.some((u) => /^js\/case\/case-charts\.js\?v=\d+$/.test(u)) && old.test('js/case/case-charts.js?v=98b30e9c') && old.test('js/core.js?v=123'), 'v24.1 case charts cached offline, old copies removed');
};
