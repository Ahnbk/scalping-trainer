/* 그날의 결정 실제 일봉 만들기: node tools/build_decide_charts.js → js/decide/decide-charts.js (다음: python tools/stamp_versions.py)
   사례 자료(js/decide/decide-a~e.js)의 chart 칸대로 시세 캐시 tools/cache/case/<코드>.json 에서 잘라 담는다. 캐시가 없으면 멈춘다. */
'use strict';
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', 'js', 'decide'), CACHE = path.join(__dirname, 'cache', 'case'), box = { MT: {} };
const run = (f) => new Function('window', 'globalThis', fs.readFileSync(path.join(DIR, f), 'utf8'))(box, box);
run('decide-core.js'); fs.readdirSync(DIR).filter((f) => /^decide-[a-e]\.js$/.test(f)).forEach(run);
const load = (code) => [...fs.readFileSync(path.join(CACHE, code + '.json'), 'utf8').matchAll(/\["(\d{8})",\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*(\d+)/g)].map((m) => ({ d: m[1], o: +m[2], h: +m[3], l: +m[4], c: +m[5], v: +m[6] })).filter((q) => q.o > 0 && q.v > 0);
const tick = (p) => (p < 2000 ? 1 : p < 5000 ? 5 : p < 20000 ? 10 : p < 50000 ? 50 : p < 200000 ? 100 : p < 500000 ? 500 : 1000);
const out = {};
box.MT.decide.all().filter((c) => c.chart).forEach((c) => {
  const x = c.chart, b = load(x.code), at = (d) => { const i = b.findIndex((q) => q.d === d); if (i < 0) throw new Error(c.id + ' 거래일 아님 ' + d); return i; };
  const a = at(x.from), z = at(x.to), s = Math.max(0, a - Math.max(...x.mas)), r = b.slice(s, z + 1), n = (v) => { if (!x.raw) return +v.toFixed(2); const p = v / x.raw, t = tick(p); return Math.round(p / t) * t; }; // raw = 수정 계수. 있으면 그때 화면의 가격으로 되돌린다
  out[c.id] = { name: x.code === 'KOSPI' ? '코스피' : c.name, mas: x.mas, show: z - a + 1, cut: at(x.cut) - s, d: r.map((q) => +q.d), b: r.map((q) => [n(q.o), n(Math.max(q.h, q.o, q.c)), n(Math.min(q.l, q.o, q.c)), n(q.c), Math.max(1, Math.round(q.v / 1000))]), raw: x.raw ? 1 : undefined, spots: x.spots.map((p) => [at(p[0]) - s, at(p[1]) - s, p[2]]), lines: (x.lines || []).map((l) => ({ price: l[0], label: l[1] })) };
});
const f = path.join(DIR, 'decide-charts.js');
fs.writeFileSync(f, '/* 자동 생성: node tools/build_decide_charts.js — 손으로 고치지 마십시오. 실제 일봉(네이버 금융 수정주가, raw 는 그때 화면의 가격으로 되돌린 것. 거래량 천 주). */\n(function (root) { root.MT.decide.charts = ' + JSON.stringify(out) + '; })(typeof window !== \'undefined\' ? window : globalThis);\n');
console.log('만듦 ' + Object.keys(out).length + '편 · ' + Math.round(fs.statSync(f).size / 1024) + 'KB');
