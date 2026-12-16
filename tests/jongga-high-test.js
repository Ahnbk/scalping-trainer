// 종배 정석 ⑤ 신고가: 판정 훈련의 숫자가 레슨 기준(자리 2% · 빈 공간 5% · 마감 −2%)과 늘 맞는지
const fs = require('fs'), path = require('path');
module.exports = function (MT, ok) {
  const J = MT.jonggaHigh, ids = MT.lessons.map((l) => l.id), p = (a, b) => (a / b - 1) * 100;
  ok(ids[ids.indexOf('L11d') + 1] === 'L11e' && J.bank.length === 10, 'high lesson after L11d');
  const di = MT.sceneDrills.findIndex((x) => x.id === 'jongga-high');
  ok(di > 0 && MT.sceneDrills[di - 1].id === 'jongga-std', 'high drill after jongga-std');
  const bad = {}, note = (k, s, x) => { (bad[k] = bad[k] || []).push(s + ':' + x); };
  ['near', 'made', 'space', 'wick', 'blocked'].forEach((k) => { for (let s = 1; s <= 600; s++) {
    const b = J.placeBars(MT.rng(s), k), last = b.bars[b.bars.length - 1], hiGap = p(b.c, b.H), top = p(b.c, b.hi), past = Math.max(...b.bars.slice(0, -1).map((x) => x.h));
    if (last.h !== b.hi || last.c !== b.c || b.hi < b.c) note(k, s, 'bar');
    if (k !== 'made' && k !== 'wick' && b.hi > b.H) note(k, s, 'above52');
    if (past > b.H) note(k, s, 'old high over line');
    if (k === 'wick' ? top > -3 : top < -2) note(k, s, 'close ' + top.toFixed(2));
    if (k === 'near' && (hiGap < -2 || hiGap >= 0)) note(k, s, 'near ' + hiGap.toFixed(2));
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
};
