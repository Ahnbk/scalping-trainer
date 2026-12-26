/* 그날의 결정 자료 검사: node tools/decide_check.js [decide-a.js ...]
   모양 · 금지어 · 코스피 값과 장세(시세 캐시 KOSPI.json) · 차트 날짜 · 글 속 가격이 그 종목 일봉 범위에 드는지. 어긋나면 종료 코드 1 */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'js', 'decide'), CACHE = path.join(__dirname, 'cache', 'case');
const bars = {};
const load = (c) => bars[c] || (bars[c] = fs.existsSync(path.join(CACHE, c + '.json')) ? [...fs.readFileSync(path.join(CACHE, c + '.json'), 'utf8').matchAll(/\["(\d{8})",\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*(\d+)/g)].map((m) => ({ d: m[1], o: +m[2], h: +m[3], l: +m[4], c: +m[5], v: +m[6] })).filter((q) => q.c > 0) : null);
const ma = (b, n, i) => b.slice(i - n + 1, i + 1).reduce((s, q) => s + q.c, 0) / n;
const regime = (day) => { const b = load('KOSPI'), i = b.findIndex((q) => q.d === day); if (i < 120) return null; const c = b[i].c, a = ma(b, 20, i), m = ma(b, 60, i), l = ma(b, 120, i);
  const r = c < a && c < m && c < l ? '방어' : m > l ? (c > a ? '공격' : '경계') : (c > a ? '회복' : '방어'); const hi = Math.max(...b.slice(Math.max(0, i - 249), i + 1).map((q) => q.c)); return { r, c, chg: (c / b[i - 1].c - 1) * 100, m20: (c / b[i - 20].c - 1) * 100, hi: (c / hi - 1) * 100 }; };
const BAN = /만쥬|전황|디앤서|수급단타왕|동주|돌고래|침착해|원정연|이진호|주미사|나주다|키움|영웅문|유안타|이베스트|\[0\d{3}\]|개파락|외인|투경|잡주|시배|종가배팅|배팅|수익\s*보장|무조건\s*오른/;
const files = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(DIR).filter((f) => /^decide-[a-e]\.js$/.test(f));
const box = { MT: {} }; let err = 0;
const run = (f) => new Function('window', 'globalThis', fs.readFileSync(path.join(DIR, f), 'utf8'))(box, box);
run('decide-core.js'); files.forEach(run);
const D = box.MT.decide, seen = new Set();
D.all().forEach((c) => {
  const E = (t) => { err++; console.log('✗', c.id, t); }, W = (t) => console.log('·', c.id, t);
  if (seen.has(c.id)) E('id 겹침'); seen.add(c.id);
  ['id', 'name', 'day', 'date', 'group', 'kind', 'title', 'sum', 'page', 'lesson', 'links'].forEach((k) => { if (!c[k]) E('없는 칸 ' + k); });
  if (!D.GROUPS.includes(c.group)) E('묶음 이름 ' + c.group);
  if (!['정석', '대응', '실패 교훈', '함정'].includes(c.kind)) E('kind ' + c.kind);
  if (!/^\d{4}-\d\d-\d\d$/.test(c.day)) E('day 모양');
  if (!(c.mkt.rows || []).length || !c.mkt.known || !c.mkt.later || !D.REGIME[c.mkt.regime] || (c.mkt.am && !D.REGIME[c.mkt.am])) E('mkt 칸');
  if (!c.news.known || !c.news.later || !(c.pick.known || []).length || !(c.plan.rows || []).length || !c.act.length || !c.review.result || !(c.review.check || []).length || !c.review.now) E('news/pick/plan/act/review 칸');
  if (c.act.length < 1 || c.act.length > 5) E('act 는 1~5개');
  c.act.forEach((a) => { if (!a.at || !a.see || !a.real) E('act 칸 ' + (a.at || '')); });
  D.questions(c).forEach(([k, q]) => {
    if (!q || !q.q || !Array.isArray(q.opts) || q.opts.length < 3 || q.opts.length > 4 || !(q.a >= 0 && q.a < q.opts.length) || !q.why) return E('문제 모양 ' + k);
    if (new Set(q.opts).size !== q.opts.length) E('같은 보기 ' + k);
    const L = q.opts.map((o) => o.length), r = L[q.a], rest = L.filter((_, i) => i !== q.a); if (r > Math.max(...rest) * 1.7) W(k + ' 정답만 유난히 김: ' + q.opts[q.a]);
  });
  const txt = JSON.stringify(c), m = txt.match(BAN); if (m) E('금지어 "' + m[0] + '" … ' + txt.slice(Math.max(0, m.index - 20), m.index + 20));
  if (/undefined|NaN|null/.test(txt)) E('빈 값');
  const day = c.day.replace(/-/g, ''), k = regime(day);
  if (!k) E('코스피에 없는 날 ' + c.day);
  else { if (k.r !== c.mkt.regime && !c.mkt.period) E('장세 ' + c.mkt.regime + ' ≠ 계산 ' + k.r); W('코스피 ' + Math.round(k.c) + ' ' + k.chg.toFixed(1) + '% 20일 ' + k.m20.toFixed(1) + '% 1년고점 ' + k.hi.toFixed(1) + '% 장세 ' + k.r); }
  if (c.chart) {
    const b = load(c.chart.code); if (!b) return E('시세 없음 ' + c.chart.code);
    const has = (d) => b.some((q) => q.d === d);
    [c.chart.from, c.chart.cut, c.chart.to].concat(c.chart.spots.flatMap((s) => [s[0], s[1]])).forEach((d) => { if (!has(d)) E('차트에 없는 거래일 ' + d); });
    if (!((c.chart.after ? c.chart.from <= c.chart.cut : c.chart.from < c.chart.cut) && c.chart.cut < c.chart.to)) E('차트 from < cut < to');
    { const s = b.filter((q) => q.d >= c.chart.from && q.d <= c.chart.to), f = c.chart.raw || 1, lo = Math.round(Math.min(...s.map((q) => q.l)) / f), hi = Math.round(Math.max(...s.map((q) => q.h)) / f);
      const P = [...JSON.stringify([c.pick, c.plan, c.act, c.review]).matchAll(/(?<![\d,])(\d{1,3}(?:,\d{3})+)원/g)].map((x) => +x[1].replace(/,/g, '')).filter((v) => v > lo * 0.4 && v < hi * 2.5 && (v < lo * 0.97 || v > hi * 1.03)); if (P.length) W('차트 범위(' + lo + '~' + hi + ') 밖 가격: ' + [...new Set(P)].join(', ')); }
  }
});
console.log(err ? '어긋남 ' + err + '건' : 'OK ' + D.cases.length + '편 · 별도 사례 ' + D.extra.length + '편'); process.exit(err ? 1 : 0);
