/* 그날의 결정 실제 일봉 만들기: node tools/build_decide_charts.js → js/decide/decide-charts.js (다음: python tools/stamp_versions.py)
   사례 자료(js/decide/decide-a~e.js)의 chart 칸대로 시세 캐시 tools/cache/case/<코드>.json 에서 잘라 담는다. 캐시가 없으면 멈춘다.
   네이버 일봉은 2026-09-14 저녁장이 생긴 뒤로 고가 · 저가 · 종가에 저녁장 체결이 섞인다. 그날부터는 정규장(15:30) 값 reg-<코드>.json 으로 덮고 저녁장 종가는 night 칸에 따로 둔다.
   정규장 값 받기: node tools/build_decide_charts.js --fetch (야후 일봉, 필요한 종목당 1회) */
'use strict';
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', 'js', 'decide'), CACHE = path.join(__dirname, 'cache', 'case'), box = { MT: {} };
const run = (f) => new Function('window', 'globalThis', fs.readFileSync(path.join(DIR, f), 'utf8'))(box, box);
run('decide-core.js'); fs.readdirSync(DIR).filter((f) => /^decide-[a-e]\.js$/.test(f)).forEach(run);
const NIGHT = '20260914', regFile = (code) => path.join(CACHE, 'reg-' + code + '.json');
const raw = (code) => [...fs.readFileSync(path.join(CACHE, code + '.json'), 'utf8').matchAll(/\["(\d{8})",\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*(\d+)/g)].map((m) => ({ d: m[1], o: +m[2], h: +m[3], l: +m[4], c: +m[5], v: +m[6] })).filter((q) => q.o > 0 && q.v > 0);
const load = (code) => {
  const b = raw(code); if (code === 'KOSPI' || !b.some((q) => q.d >= NIGHT)) return b; // 지수는 15:30에 끝난다
  const reg = fs.existsSync(regFile(code)) ? JSON.parse(fs.readFileSync(regFile(code), 'utf8')) : {};
  return b.map((q) => (q.d < NIGHT ? q : reg[q.d] ? Object.assign({}, q, { o: reg[q.d][0], h: reg[q.d][1], l: reg[q.d][2], c: reg[q.d][3], night: q.c }) : Object.assign({ mixed: true }, q)));
};
const needReg = () => [...new Set(box.MT.decide.all().filter((c) => c.chart && c.chart.to >= NIGHT && c.chart.code !== 'KOSPI').map((c) => c.chart.code))];
async function fetchReg() {
  for (const code of needReg()) {
    let res = null;
    for (const m of ['.KS', '.KQ']) {
      const j = await (await fetch('https://query1.finance.yahoo.com/v8/finance/chart/' + code + m + '?interval=1d&period1=' + Date.UTC(2026, 8, 14) / 1000 + '&period2=' + Math.floor(Date.now() / 1000), { headers: { 'User-Agent': 'Mozilla/5.0' } })).json();
      const r = j.chart && j.chart.result && j.chart.result[0]; if (r && r.timestamp && r.timestamp.length > 5) { res = r; break; }
    }
    if (!res) throw new Error('정규장 값을 받지 못함 ' + code);
    const q = res.indicators.quote[0], out = {};
    res.timestamp.forEach((t, i) => { if (q.close[i] != null) out[new Date((t + 32400) * 1000).toISOString().slice(0, 10).replace(/-/g, '')] = [q.open[i], q.high[i], q.low[i], q.close[i]]; });
    fs.writeFileSync(regFile(code), JSON.stringify(out)); console.log('받음 ' + code + ' ' + Object.keys(out).length + '일');
  }
}
const tick = (p) => (p < 2000 ? 1 : p < 5000 ? 5 : p < 20000 ? 10 : p < 50000 ? 50 : p < 200000 ? 100 : p < 500000 ? 500 : 1000);
function build() {
const out = {};
box.MT.decide.all().filter((c) => c.chart).forEach((c) => {
  const x = c.chart, b = load(x.code), at = (d) => { const i = b.findIndex((q) => q.d === d); if (i < 0) throw new Error(c.id + ' 거래일 아님 ' + d); return i; };
  const a = at(x.from), z = at(x.to), s = Math.max(0, a - Math.max(...x.mas)), r = b.slice(s, z + 1), n = (v) => { if (!x.raw) return +v.toFixed(2); const p = v / x.raw, t = tick(p); return Math.round(p / t) * t; }; // raw = 수정 계수. 있으면 그때 화면의 가격으로 되돌린다
  const mixed = r.filter((q) => q.mixed).map((q) => q.d); if (mixed.length) throw new Error(c.id + ' 정규장 값 없음 ' + mixed.join() + ' → --fetch');
  const night = {}; r.forEach((q) => { if (q.night && q.night !== q.c) night[q.d] = q.night; });
  out[c.id] = { name: x.code === 'KOSPI' ? '코스피' : c.name, mas: x.mas, show: z - a + 1, cut: at(x.cut) - s, d: r.map((q) => +q.d), b: r.map((q) => [n(q.o), n(Math.max(q.h, q.o, q.c)), n(Math.min(q.l, q.o, q.c)), n(q.c), Math.max(1, Math.round(q.v / 1000))]), raw: x.raw ? 1 : undefined, night: Object.keys(night).length ? night : undefined, spots: x.spots.map((p) => [at(p[0]) - s, at(p[1]) - s, p[2]]), lines: (x.lines || []).map((l) => ({ price: l[0], label: l[1] })) };
});
const f = path.join(DIR, 'decide-charts.js');
fs.writeFileSync(f, '/* 자동 생성: node tools/build_decide_charts.js — 손으로 고치지 마십시오. 실제 일봉(네이버 금융 수정주가, raw 는 그때 화면의 가격으로 되돌린 것. 거래량 천 주). 2026-09-14부터는 정규장(15:30) 값, 저녁장 종가는 night. */\n(function (root) { root.MT.decide.charts = ' + JSON.stringify(out) + '; })(typeof window !== \'undefined\' ? window : globalThis);\n');
console.log('만듦 ' + Object.keys(out).length + '편 · ' + Math.round(fs.statSync(f).size / 1024) + 'KB');
}
(process.argv.includes('--fetch') ? fetchReg() : Promise.resolve()).then(build).catch((e) => { console.error(e.message); process.exit(1); });
