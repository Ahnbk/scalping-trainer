// 종배 정석 ⑤ 신고가: 판정 훈련의 숫자가 레슨 기준(자리 2% · 빈 공간 5% · 마감 −2%)과 늘 맞는지
const fs = require('fs'), path = require('path');
module.exports = function (MT, ok) {
  const J = MT.jonggaHigh, ids = MT.lessons.map((l) => l.id), p = (a, b) => (a / b - 1) * 100;
  ok(ids[ids.indexOf('L11d') + 1] === 'L11e' && J.bank.length === 10, 'high lesson after L11d');
  const di = MT.sceneDrills.findIndex((x) => x.id === 'jongga-high');
  ok(di > 0 && MT.sceneDrills[di - 1].id === 'jongga-std', 'high drill after jongga-std');
  const bad = {}, note = (k, s, x) => { (bad[k] = bad[k] || []).push(s + ':' + x); };
  ['near', 'made', 'space', 'wick', 'blocked', 'far'].forEach((k) => { for (let s = 1; s <= 600; s++) {
    const b = J.placeBars(MT.rng(s), k), last = b.bars[b.bars.length - 1], hiGap = p(b.c, b.H), top = p(b.c, b.hi), past = Math.max(...b.bars.slice(0, -1).map((x) => x.h));
    if (last.h !== b.hi || last.c !== b.c || b.hi < b.c) note(k, s, 'bar');
    if (k !== 'made' && k !== 'wick' && b.hi > b.H) note(k, s, 'above52');
    if (past > b.H) note(k, s, 'old high over line');
    if (k === 'wick' ? top > -3 : top < -2) note(k, s, 'close ' + top.toFixed(2));
    if (k === 'near' && (hiGap < -2 || hiGap >= 0)) note(k, s, 'near ' + hiGap.toFixed(2));
    if (k === 'far' && (hiGap > -2.5 || p(b.H, b.c) >= 5 || b.R)) note(k, s, 'far ' + hiGap.toFixed(2));
    if (k === 'made' && hiGap <= 0) note(k, s, 'made');
    if (k === 'wick' && b.hi < b.H) note(k, s, 'not touched');
    if (k === 'space' && (p(b.R, b.c) < 5 || hiGap > -2)) note(k, s, 'space');
    if (k === 'blocked' && (p(b.R, b.c) >= 5 || p(b.R, b.hi) <= 0 || hiGap > -2)) note(k, s, 'blocked');
  } });
  ok(Object.keys(bad).length === 0, 'high drill numbers match the rules', Object.keys(bad).map((k) => k + ' ' + bad[k].length + ' ' + bad[k].slice(0, 3)).join(' | '));
  const seen = {}; let txt = 0;
  for (let s = 1; s <= 400; s++) J.drill.set(MT.rng(s)).forEach((q) => { seen[q.tag + ':' + q.a] = 1; if (!q.know || !q.verdict || !q.guide || /NaN|undefined|null/.test(q.why + q.q)) txt++; });
  const need = ['신고가 자리:0', '신고가 자리:1', '신고가 자리:2', '신고가 자리:3', '첫 조정:0', '첫 조정:1', '첫 조정:2', '파는 곳:0', '파는 곳:1', '파는 곳:2'];
  ok(txt === 0 && need.every((k) => seen[k]), 'high drill complete and every branch appears', need.filter((k) => !seen[k]).join());
  const all = JSON.stringify([J.lesson, J.bank]) + J.drill.intro;
  ok(!/만쥬|수급단타왕|원정연|전황|디앤서|키움|영웅문|\[0\d{3}\]/.test(all), 'high lesson has no names');
  ok(/52주/.test(MT.lessons.find((l) => l.id === 'L11').cards[0].b), 'basic lesson says which high');
  const rd = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  ['js/sim/scen-jongga.js', 'js/sim/think-map.js', 'js/sim/marks-map.js'].forEach((f) => ok(rd(f).indexOf('차트의 "52주 신고가" 점선과 현재가 사이 거리') >= 0, 'sim look text linked ' + f));
  ok(!/"신고가"|label: '신고가'/.test(rd('js/sim/scen-jongga.js')), 'sim line is labelled 52-week high');
  // v28.8 실시간 종가 베팅: 살 때 신고가까지 2% 안 (가이드가 확인하라고 하는 기준), 신고가를 미리 넘지 않음
  const sc = MT.scenarioById('jongga'), far = [], S3 = MT.jonggaScen3, e3 = [];
  sc.variants.filter((v) => !/윗꼬리탈락|역배열패닉/.test(v)).forEach((v) => { for (let s = 1; s <= 15; s++) for (const lv of ['off', 'mid']) {
    const b = MT.varyApply(sc.build(s, v), s, lv).built, ln = (b.spec.stocks.tgt.lines || []).find((x) => /52주 신고가/.test(x.label)); if (!ln) return;
    const sim = new MT.Sim(b.spec, s), first = b.guides.find((g) => g.wait === 'buy'); [4, first ? first.t : 8].concat(first ? 20 : []).forEach((t) => { sim.runTo(t); const d = p(sim.target().price, ln.price); if (d < -2 || d >= 0) far.push(v + '/' + s + '/' + lv + ' t' + t + ' ' + d.toFixed(2)); });
  } });
  ok(!far.length, 'v28.8 live closing bets sit within 2% of the 52-week high', far.length + ' ' + far.slice(0, 4).join(' | '));
  // 신고가를 못 넘는 날: 점선에 닿지 않고, 절반 매도는 +0.6% 이상, 끝까지 들면 손실
  for (let s = 1; s <= 25; s++) { const b = sc.build(s, S3.name), H = b.spec.stocks.tgt.lines[0].price, sim = new MT.Sim(b.spec, s); let mx = 0, buy = 0, half = 0;
    while (!sim.done) { sim.step(); const x = sim.target().price; if (sim.t >= 51) mx = Math.max(mx, x); if (!buy && sim.t >= 20) buy = x; if (!half && sim.t >= 58) { half = x; if (!(MT.simPanels.d5(sim.target()) < 0)) e3.push(s + ' 프로그램 증감 +'); } }
    if (mx >= H || p(mx, H) < -0.8 || p(half, buy) < 0.6 || p(sim.target().price, buy) > -2) e3.push([s, p(mx, H).toFixed(2), p(half, buy).toFixed(2), p(sim.target().price, buy).toFixed(2)].join('/')); }
  ok(!e3.length, 'v28.8 stalled-at-high day matches its text', e3.slice(0, 4).join(' | '));
  const cur = rd('js/curriculum.js'); ok(/k: 'sc:jongga-high', tier: 'opt'[^\n]*read: 'L11e'/.test(cur) && /item\.read \?/.test(cur), 'v28.8 new-high drill is an optional curriculum item with its lesson linked');
};
