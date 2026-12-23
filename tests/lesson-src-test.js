/* 레슨 카드의 원문 내용·영상 상자 (v24.2, js/lesson-src.js) */
'use strict';
const fs = require('fs'), path = require('path');
module.exports = function (MT, ok) {
  const S = MT.LESSON_SRC, all = MT.lessons.concat(MT.setup.LESSONS, MT.night.lessons);
  const keys = new Set(); all.forEach((L) => L.cards.forEach((c) => keys.add(L.id + '#' + c.t)));
  const lost = Object.keys(S).filter((k) => !keys.has(k));
  ok(!lost.length, 'lesson-src: every key matches a card ' + lost.join(' | '));
  const bad = [];
  Object.keys(S).forEach((k) => {
    if (!(S[k].v || []).length || (S[k].b && !S[k].ch)) bad.push(k);
    (S[k].v || []).forEach((x) => { if (!/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(x[1]) || !x[0]) bad.push(k + ' url'); });
  });
  ok(!bad.length, 'lesson-src: sources have videos with full addresses ' + bad.join(' | '));
  ok(!/만쥬|전황|디앤서|수급단타왕|이진호|이종호|원정연/.test(JSON.stringify(S)), 'lesson-src: no person names');
  const cite = /책 ?\d+(\.\d+)?(장|절)|\(책 \d|ep\.\d/;
  const left = []; MT.lessons.forEach((L) => L.cards.forEach((c) => { if (cite.test(c.b + (c.tip || ''))) left.push(L.id + '#' + c.t); }));
  ['js/quiz-data.js', 'js/scene/drills.js'].forEach((f) => { if (cite.test(fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''))) left.push(f); });
  ok(!left.length, 'lesson-src: no bare "book chapter" citation the user cannot open ' + left.join(' | '));
};
