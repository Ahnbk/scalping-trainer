/* 실제 시세 표본 만들기 (오프라인 · 새 API 호출 없음): node tools/build_real_bars.js
   읽기만: badak-bot/cache/dailystore.json.gz (일봉) · index_daily.json (코스피 종가). 쓰기: js/leeno/real-bars.js
   정답 모양 규칙은 js/leeno/real-rules.js 하나만 쓴다. 종목코드·날짜는 결과에 넣지 않는다. */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const CACHE = path.join(ROOT, '..', 'badak-bot', 'cache');
const OUT = path.join(ROOT, 'js', 'leeno', 'real-bars.js');
const PER_KIND = 8, PER_CODE_KIND = 1, PER_CODE_ALL = 2, GAP = 40;

const ctx = { Math, console }; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'core.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'leeno', 'real-rules.js'), 'utf8'), ctx);
const L = ctx.MT.leeno, RULES = L.realRules;

// ---- 자료 읽기 ----
const store = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(CACHE, 'dailystore.json.gz'))).toString('utf8')).codes;
const kospi = JSON.parse(fs.readFileSync(path.join(CACHE, 'index_daily.json'), 'utf8')).kospi;

function weekKey(ds) { const d = new Date(ds + 'T00:00:00Z'); const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); return d.toISOString().slice(0, 10); }
function toWeeks(rows) {
  const out = []; let cur = null, key = null;
  for (const x of rows) { const k = weekKey(x.date); if (k !== key) { if (cur) out.push(cur); key = k; cur = { o: x.o, h: x.h, l: x.l, c: x.c, v: x.v }; } else { cur.h = Math.max(cur.h, x.h); cur.l = Math.min(cur.l, x.l); cur.c = x.c; cur.v += x.v; } }
  if (cur) out.push(cur); return out;
}
// 이상한 구간 빼기: 0 이하 값 · 고저 뒤집힘 · 하루 ±31% 넘는 변화(분할·병합·권리락) · 3일 연속 고가=저가(정지) · 동전주 · 거래대금 적음
function cleanWindow(b, a, z, weekly) {
  let flat = 0, val = 0;
  for (let i = a; i <= z; i++) {
    const x = b[i];
    if (!(x.o > 0 && x.h > 0 && x.l > 0 && x.c > 0 && x.v > 0) || x.h < Math.max(x.o, x.c) || x.l > Math.min(x.o, x.c)) return false;
    if (i > a && Math.abs(x.c / b[i - 1].c - 1) > (weekly ? 0.9 : 0.31)) return false;
    flat = x.h === x.l ? flat + 1 : 0; if (flat >= 3) return false;
    if (x.c < 1000) return false;
    val += x.c * x.v;
  }
  return val / (z - a + 1) >= (weekly ? 15e8 : 3e8);
}
// ---- 압축 (0.1% 단위 · 풀기와 같은 사슬로 계산해 오차가 쌓이지 않게) ----
function encode(b, a, z, src) {
  const d = []; let p = 10000;
  if (src === 'idx') { for (let i = a; i <= z; i++) { const x = Math.round((b[i].c / b[i - 1].c - 1) * 10000); d.push(x); p *= 1 + x / 10000; } return d; }
  const f = b[a - 1] ? b[a - 1].c / 10000 : b[a].o / 10000; // 첫 봉 전날 종가 = 10000
  const vs = b.slice(a, z + 1).map((x) => x.v).sort((m, n) => m - n), med = vs[vs.length >> 1] || 1;
  for (let i = a; i <= z; i++) {
    const x = b[i], q = (y) => Math.round((y / f / p - 1) * 1000);
    const c = q(x.c);
    d.push(q(x.o), q(x.h), q(x.l), c, Math.max(1, Math.round(x.v / med * 10)));
    p *= 1 + c / 1000;
  }
  return d;
}
const rngOf = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const rnd = rngOf(20261220);
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// 압축했다 푼 봉에서도 규칙이 맞는지 (여러 가격대에서) — 호가 단위 반올림으로 경계에서 어긋나는 표본은 버린다
function survives(key, s) {
  const rule = RULES[key];
  const bases = L.realBases(rule.src === 'idx');
  for (const base of bases) { const b = ctx.MT.leeno.decodeReal(s, rule.src, base, 100000); const m = rule.rule(b, b.length - 1); if (!m || (m.k == null) !== (s.k == null) || (m.k != null && m.k !== s.k)) return false; }
  return true;
}

// ---- 훑기 ----
const series = { day: [], week: [] };
for (const code of Object.keys(store)) {
  const rows = store[code].bars.map((x) => ({ date: x[0], o: x[1], h: x[2], l: x[3], c: x[4], v: x[5] }));
  if (rows.length < 120) continue;
  series.day.push({ code, b: rows });
  series.week.push({ code, b: toWeeks(rows) });
}
const ib = kospi.filter((x) => x[0] >= '1995-01-01').map((x) => ({ o: x[1], h: x[1], l: x[1], c: x[1], v: 1 }));
series.idx = [{ code: 'KOSPI', b: ib }];

// 정확도: 원래 가격대(첫 봉 전날 종가)로 풀어 원본 시가·고가·저가·종가와 비교한 최대 상대 오차, 거래량 비율 오차
function fidelity(b, a, t, src, s) {
  const base = src === 'idx' ? b[a - 1].c : b[a - 1].c, dec = L.decodeReal(s, src, base, 1);
  let e = 0;
  for (let i = a; i <= t; i++) { const x = b[i], y = dec[i - a]; for (const f of src === 'idx' ? ['c'] : ['o', 'h', 'l', 'c']) e = Math.max(e, Math.abs(y[f] / x[f] - 1)); }
  return e;
}
const maxErr = {};
const cand = {};
for (const key of Object.keys(RULES)) {
  const rule = RULES[key]; cand[key] = [];
  for (const sr of series[rule.src]) {
    const b = sr.b; let last = -1e9;
    for (let t = rule.len; t < b.length; t++) {
      if (t - last < (rule.src === 'week' ? 15 : GAP)) continue;
      const a = t - rule.len + 1;
      let m; try { m = rule.rule(b, t); } catch (e) { m = null; }
      if (!m) continue;
      if (rule.src !== 'idx' && !cleanWindow(b, a, t, rule.src === 'week')) continue;
      const s = { k: m.k == null ? null : m.k - a, d: encode(b, a, t, rule.src) };
      if (!survives(key, s)) continue;
      const err = fidelity(b, a, t, rule.src, s); if (err > (rule.src === 'idx' ? 0.0005 : 0.006)) continue; // 원본과 봉마다 비교 — 어긋나면 버림
      maxErr[key] = Math.max(maxErr[key] || 0, err);
      cand[key].push({ code: sr.code, s }); last = t;
    }
  }
}
// ---- 고르기: 드문 종류부터, 종목당 한 종류 1개 · 전체 2개 ----
const used = {}, pick = {};
for (const key of Object.keys(RULES).sort((x, y) => cand[x].length - cand[y].length)) {
  pick[key] = [];
  const per = {};
  for (const c of shuffle(cand[key].slice())) {
    if (pick[key].length >= PER_KIND) break;
    if (c.code !== 'KOSPI' && ((per[c.code] || 0) >= PER_CODE_KIND || (used[c.code] || 0) >= PER_CODE_ALL)) continue;
    pick[key].push(c.s); per[c.code] = (per[c.code] || 0) + 1; used[c.code] = (used[c.code] || 0) + 1;
  }
}
// ---- 쓰기 (표본 하나 = 한 줄) ----
const lines = ['/* 자동 생성: node tools/build_real_bars.js — 과거 실제 일봉·주봉·코스피 종가 표본 (종목코드·날짜 없음, 손으로 고치지 않음).', '   한 봉 = [시가, 고가, 저가, 종가](전 봉 종가 대비 0.1%) + 거래량(구간 중앙값 대비 10% 단위). 지수 = 종가 변화(0.01%). 풀기·규칙: js/leeno/real-rules.js */', '(function (root) {', '  const L = root.MT.leeno = root.MT.leeno || {};', '  L.realBars = {'];
for (const key of Object.keys(RULES)) {
  lines.push('    ' + JSON.stringify(key) + ': [');
  for (const s of pick[key]) lines.push('      ' + JSON.stringify(s) + ',');
  lines.push('    ],');
}
lines.push('  };', "})(typeof window !== 'undefined' ? window : globalThis);", '');
fs.writeFileSync(OUT, lines.join('\n'));
for (const key of Object.keys(RULES)) console.log(key.padEnd(18) + ' 후보 ' + String(cand[key].length).padStart(5) + ' · 고름 ' + pick[key].length + ' · 원본과 최대 오차 ' + ((maxErr[key] || 0) * 100).toFixed(2) + '%');
console.log('파일 ' + (fs.statSync(OUT).size / 1024).toFixed(0) + 'KB · ' + lines.length + '줄');
