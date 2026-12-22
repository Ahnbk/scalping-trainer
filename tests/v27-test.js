// v27: 통합본 대조 — 재료 수명 · 수급 이어 읽기 · 연말 달력 · 저녁 7시 · 유통 물량 · 호재인데 프로그램 매도
module.exports = function (MT, ok) {
  const L = MT.liveC, X = MT.cc, ids = X.lessons.map((l) => l.id), i = ids.indexOf('C16');
  ok(ids.slice(i, i + 4).join() === 'C16,C17,C18,C19', 'v27 lessons after C16', ids.join());
  ok(['C17', 'C18', 'C19'].every((t) => L[t].cards.every((c) => c.t && c.b && c.tip) && L[t].check.opts[L[t].check.a] && X.quizBank.filter((q) => q.tag === t).length >= 4), 'v27 lessons complete, 4+ quiz each');
  const NAMES = /만쥬|디앤서|전황|리노|김성환|에코프로|요시|JH/;
  ok(!NAMES.test(JSON.stringify([L.C17, L.C18, L.C19, L.quiz])), 'v27 no person or stock names');
  ok(X.drills.some((d) => d.id === 'c-live'), 'c-live drill registered');

  // 잠정치 시각은 앱 어디서나 같다
  const all = JSON.stringify([MT.lessons, X.lessons, X.quizBank, MT.quizBank, X.drills, MT.setup || {}]);
  const fs = require('fs'), path = require('path'), stale = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) return walk(p);
    if (/\.js$/.test(e.name) && e.name !== 'setup-lessons.js' && // 그 파일은 옛 시각을 '바로잡았다'고 밝힌 곳
      /10:00[^\n]{0,6}11:00[^\n]{0,6}13:20|13:20[^\n]{0,6}14:20/.test(fs.readFileSync(p, 'utf8'))) stale.push(e.name);
  });
  walk(path.join(__dirname, '..', 'js'));
  ok(!stale.length && all.length > 1000, 'no outdated estimate times', stale.join());

  // 연말 달력: 실제 요일과 맞고 2거래일 전 = 매도일
  const W = '일월화수목금토', bad = [];
  Object.keys(L.YEAR_END).forEach((y) => L.YEAR_END[y].forEach((d) => { const [m, n] = d[0].split('/'); if (W[new Date(+y, m - 1, +n).getDay()] !== d[1]) bad.push(y + ' ' + d); }));
  ok(!bad.length, 'year-end weekdays are right', bad.join(' '));
  ok(L.YEAR_END[2026][2][0] === '12/28' && L.YEAR_END[2026][3][0] === '12/29' && L.YEAR_END[2025][2][0] === '12/26', 'year-end 2026 dates');

  // 훈련: 갈래마다 나오고, 숫자가 답과 맞는다
  const seen = {}, wrong = [];
  Object.keys(L.kinds).forEach((k) => { for (let s = 1; s <= 300; s++) {
    const q = L.kinds[k](MT.rng(s * 17 + 3)); seen[k + ':' + (q.kind || q.right)] = 1;
    const say = (t) => { if (wrong.length < 8) wrong.push(k + s + ' ' + t); };
    if (!q.q || !q.why || !q.opts[q.a] || new Set(q.opts).size !== q.opts.length || !q.know || !q.look.length || !q.guide || !q.verdict) say('비어 있음');
    if (/NaN|undefined|null/.test(JSON.stringify(q))) say('빈 값');
    if (k === 'cum') { const [a, b, c] = q.vals; if (c <= 0 || (q.a === 0 && !(c - b >= 2000 && b - a >= 1500)) || (q.a === 1 && Math.abs(c - a) > 500) || (q.a === 2 && b - c < 3000)) say('누적 ' + q.vals); }
    if (k === 'news' && (q.a === 1) !== (q.below && q.gain < 0)) say('호재 ' + q.gain);
    if (k === 'news' && q.a === 1 && (q.gain > 0 || q.gain < -1.5)) say('손절 폭 ' + q.gain);
    if (k === 'size' && (q.a === 0) !== (q.flow > 0)) say('비중');
    if (k === 'size' && q.a > 0 && q.flow > -10000) say('1조 미만');
    if (k === 'box') { const p = q.at; if (!((q.a === 0 && p >= 80 && p <= 100) || (q.a === 1 && p > 35 && p < 65) || (q.a === 2 && p >= 0 && p <= 20) || (q.a === 3 && p < 0))) say('박스 ' + p); }
    if (k === 'eve') { const n = q.px, okp = { 0: n > q.R && n < q.H, 1: n < q.R, 2: n > q.R && n < q.H, 3: n > q.H * 1.03 }[q.a]; if (!okp || q.up < 1.5 || q.up > 10.5) say('저녁 ' + n + ' ' + q.up); }
    if (k === 'float' && ((q.a === 1 && q.kind === 'heavy') !== (q.kind === 'heavy') || (q.kind !== 'heavy' && q.rate >= 10) || (q.kind === 'heavy' && q.rate < 30))) say('유통 ' + q.rate);
  } });
  ok(!wrong.length, 'c-live numbers match the answers', wrong.join(' | '));
  const need = ['life:first', 'life:again', 'life:off', 'cum:up', 'cum:flat', 'cum:turn', 'est:10:00', 'est:11:30', 'est:13:20', 'est:14:30', 'news:sell', 'news:buy', 'size:ok', 'size:sell', 'size:event', 'box:top', 'box:mid', 'box:low', 'box:broke', 'cal:tax', 'cal:div', 'cal:ex', 'eve:near', 'eve:below', 'eve:nobody', 'eve:gone', 'float:calc', 'float:light', 'float:heavy'];
  ok(need.every((n) => seen[n]), 'c-live every branch appears', need.filter((n) => !seen[n]).join());

  // 실시간: 호재 갭인데 프로그램이 판다
  const sc = MT.scenarioById('jongga'), S = MT.jonggaScen2, err = [];
  for (let s = 1; s <= 12; s++) {
    const b = sc.build(s, S.name), sim = new MT.Sim(b.spec, s), at = {};
    while (!sim.done) { sim.step(); const t = Math.floor(sim.t); if (at[t] == null) at[t] = [sim.target().price, sim.target().openPx, sim.target().pctNow()]; }
    if (!(at[52][0] >= at[52][1])) err.push(s + ' 개장 직후 시가 아래');
    if (!(at[57][0] < at[57][1])) err.push(s + ' 정리할 때 시가 위 ' + at[57]);
    const buy = at[8][2], out = (100 + at[57][2]) / (100 + buy) * 100 - 100, late = (100 + at[80][2]) / (100 + buy) * 100 - 100;
    if (out < -1.5 || late > -5.5) err.push(s + ' 손익 ' + out.toFixed(1) + '/' + late.toFixed(1));
  }
  ok(!err.length, 'jongga good-news sell scenario matches its text', err.join(' | '));
};
