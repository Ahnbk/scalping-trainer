/* v34: 조 단위 종배형 — 레슨 4장 · 문제 · 판정 훈련(정답이 화면 숫자와 맞는지) · 실제 사례 4개 */
const fs = require('fs'), path = require('path');
const src = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
module.exports = function (MT, ok) {
  const B = MT.jonggaBig, IDS = ['L11j', 'L11k', 'L11l', 'L11m'];
  const ids = MT.lessons.map((l) => l.id), i = ids.indexOf('L11i');
  ok(ids.slice(i + 1, i + 5).join() === IDS.join(), 'v34 lessons after L11i');
  ok(IDS.every((t) => B.bank.filter((q) => q.tag === t).length >= 3) && B.bank.every((q) => MT.quizBank.filter((x) => x.id === q.id).length === 1), 'v34 quiz per lesson, unique ids');
  const cases = MT.cases.filter((c) => /^big-/.test(c.id));
  const all = JSON.stringify([B.lessons, B.bank, cases]) + B.drill.intro + B.drill.title + B.drill.sees;
  ok(!/만쥬|침착해|동주|수급돌고래|주미사|나주다|키움|영웅문|이베스트|미래에셋|\[0\d{3}\]|투경|외인|개파락|수익\s*보장/.test(all), 'v34 no names or jargon');
  ok(/성공한 극소수/.test(all) && /지수 선물/.test(all), 'v34 survivorship and leverage warning');
  // 판정 훈련: 화면에 보이는 숫자에서 정답을 다시 계산
  const num = (s) => +String(s).replace(/[^\d.-]/g, ''), eok = (s) => (/조/.test(s) ? parseFloat(s) * 10000 : num(s));
  const board0 = MT.sceneBoard; MT.sceneBoard = (rows) => rows.map((x) => x[0] + ' | ' + x[1]).join('\n'); // 화면 표의 글자만 받는다
  const seen = {}, bad = [];
  for (let s = 1; s <= 500; s++) B.drill.set(MT.rng(s)).forEach((q) => {
    seen[q.tag + ':' + q.a] = 1;
    const h = q.screen().replace(/<[^>]+>/g, ' ').replace(/−/g, '-'), txt = q.why + q.q + JSON.stringify([q.guide, q.look, q.verdict]) + h;
    if (!q.opts[q.a] || new Set(q.opts).size !== q.opts.length || !q.know || !q.know.t || /NaN|undefined|null/.test(txt)) bad.push(q.tag + s);
    let m;
    if (q.tag === '5대 기준') {
      m = h.match(/([\d.,]+(?:조|억)) 원 · ([\d.,]+(?:조|억)) 원/) || h.match(/([\d.,]+\s?(?:조|억)) 원\s*·\s*([\d.,]+\s?(?:조|억))/);
      if (!m) bad.push('five-parse' + s); else if ((eok(m[1]) < 2000 || eok(m[2]) < 1000) !== (q.a === 1)) bad.push('five' + s);
    }
    if (q.tag === '투자경고 암산') {
      const p = h.match(/([\d,]+)원 \(\+60% 기준선 ([\d,]+)원/), n = h.match(/([\d,]+)원 \(\+[\d.]+% · 최근/), rk = h.match(/시총 (?:상위 )?(\d+)위/);
      if (!p || !n || !rk) bad.push('warn-parse' + s);
      else { const over = num(n[1]) >= num(p[1]) * 1.6; if (num(p[2]) !== Math.round(num(p[1]) * 1.6) || q.a !== (!over ? 2 : +rk[1] <= 100 ? 1 : 0)) bad.push('warn' + s); }
    }
    if (q.tag === '첫 매수') {
      const plan = num(h.match(/([\d,]+)만 원 \(시드의/)[1]), inside = q.opts.filter((o) => { const v = num(o.match(/([\d,]+)만/)[1]); return v >= plan * 0.2 && v <= plan * 0.3; });
      if (inside.length !== 1 || q.opts[q.a] !== inside[0]) bad.push('size' + s);
    }
    if (q.tag === '10시 분기') {
      const rec = num(h.match(/([\d,]+)번/)[1]);
      if (q.a === 0 && (rec < 100 || !/조 원/.test(h))) bad.push('ten' + s);
      if (/전일 고점을 넘음/.test(h) && rec < 100 && q.a !== 2) bad.push('newbie' + s);
    }
  });
  MT.sceneBoard = board0;
  ok(!bad.length, 'v34 drill answers follow the numbers on screen', bad.slice(0, 5).join());
  const need = ['5대 기준:0', '5대 기준:1', '5대 기준:2', '5대 기준:3', '투자경고 암산:0', '투자경고 암산:1', '투자경고 암산:2', '첫 매수:0', '10시 분기:0', '10시 분기:1', '10시 분기:2', '갭하락:0', '갭하락:1', '재료 수명:0', '재료 수명:1', '시간대:0', '시간대:1'];
  ok(need.every((k) => seen[k]), 'v34 every branch appears', need.filter((k) => !seen[k]).join());
  // 사례의 값 = 실제 일봉
  const box = {}; new Function('window', 'globalThis', src('js/case/case-charts.js'))({ MT: box }, { MT: box });
  const CH = box.caseCharts;
  ok(cases.length === 4 && cases.every((c) => CH[c.chart] && Object.keys(CH[c.chart].spots).length >= 2), 'v34 four cases with real charts');
  const bar = (id, d) => { const c = CH[id], n = c.b[c.d.indexOf(d)] || []; return { o: n[0], h: n[1], l: n[2], c: n[3] }; };
  {
    const a = bar('sc-big-hwo', 20250228), b = bar('sc-big-hwo', 20250304), c = bar('sc-big-shi', 20250224), e = bar('sc-big-asic', 20240223), f = bar('sc-big-yuhan', 20240913);
    ok(a.c === 74300 && b.o === 76900 && b.h === 87200 && c.c === 13910 && c.h === 14400 && e.o === 64400 && f.c === 125000, 'v34 case prices match the daily bars');
  }
  const CU = MT.curriculum, st = CU.STAGES.find((x) => x.id === 'st6');
  ok(st.items.some((x) => x.k === 'lm:L11k+L11l') && !st.items.some((x) => /L11j|L11m/.test(x.k)) && st.drills.find((x) => x.k === 'sc:jongga-big').tier === 'opt', 'v34 only the method is on the required path');
  ok(src('js/jongga/jongga-big.js').split('\n').length <= 700, 'v34 file size');
};
