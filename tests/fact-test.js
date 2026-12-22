/* 사실 점검: 화면 문구 속 호가 단위 설명이 MT.tickSize(2023년 단위표)와 맞는지 */
module.exports = function (MT, ok, files) {
  const fs = require('fs'), path = require('path');
  ok(MT.tickSize(9990) === MT.tickSize(10010), '10,000 boundary keeps tick (10 won both sides)');
  ok(MT.tickSize(4990) * 2 === MT.tickSize(5010), '5,000 boundary doubles tick');
  // "10,000원(만 원)을 넘으면 호가 단위가 커진다" 같은 잘못된 설명이 다시 들어오지 않게
  const bad = [];
  files.forEach((f) => {
    const s = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    s.split(/['"`]/).forEach((t) => { if (/(10,000|1만|만 원)[^.]{0,40}(넘으면|넘어)[^.]{0,30}호가 단위가[^.]{0,10}(커|10원으로)/.test(t)) bad.push(f + ': ' + t.slice(0, 60)); });
  });
  ok(!bad.length, 'no claim that tick grows at 10,000 won ' + bad.join(' | '));
  const q81 = MT.quizBank.find((q) => q.id === 'q81');
  ok(q81 && /10원 그대로/.test(q81.opts[q81.a]), 'q81 answer matches tick table');
  // VI 제도 수치 (한국거래소 규정 화면 RGL03010409·RGL03010201, 2026-12-22 확인): 동적 3%/6%, 정적 10%, 2분 + 30초 안 무작위 종료, 횟수 제한 없음
  const vc = [].concat(...MT.lessons.map((l) => l.cards)).filter((c) => /^VI는 (왜|얼마나)/.test(c.t)).map((c) => c.b).join(' ');
  const vt = (MT.terms || []).find((t) => t.id === 'vi');
  [vc, vt && vt.body].forEach((t, i) => ok(t && /3%/.test(t) && /6%/.test(t) && /10%/.test(t) && /직전 단일가/.test(t) && /2분\s*~\s*2분 30초/.test(t) && /횟수 제한이 없/.test(t), 'VI facts match KRX rule ' + i));
  ok(/시가에서 ±10%/.test(vc) && /11,000원/.test(vc) && /9,000원/.test(vc) && /10,600원/.test(vc) && /9,400원/.test(vc) && Math.round(10500 * 1.1) === 11550 && /11,550원/.test(vc), 'VI card says up and down prices');
  ok(Math.round(10000 * 1.1) === 11000 && Math.round(11200 * 1.1) === 12320 && /12,320원/.test(vc), 'VI example numbers');
};
/* 훈련 화면은 실제 HTS와 같게: 체결창에 '프로그램' 꼬리표를 그리지 않는다 (실제 체결창엔 없음) */
module.exports.realLike = function (MT, ok) {
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js/sim/panels.js'), 'utf8');
  ok(!/pg-tag|\['프로그램'\]/.test(src), 'trade list has no program badge (real HTS has none)');
  // 실제 HTS에 없는 판정 글자·표시 (docs/real_like_plan.md)
  ['노란 "벽"', '매수 유지', '매도로 바뀜', "'속도 '", '거래대금 대비 ', "['비율 '", '안전 한도 \' + MT'].forEach((w) => ok(src.indexOf(w) < 0, 'sim panels: no practice-only label ' + w));
  const view = require('fs').readFileSync(require('path').join(__dirname, '..', 'js/sim/view.js'), 'utf8');
  // 프로그램 칸 = 셋팅 탭 [0778] 4열 (docs/hts_setting_match_plan.md)
  const cfg = require('fs').readFileSync(require('path').join(__dirname, '..', 'js/setup/setup-config.js'), 'utf8');
  ok(/'시간', '현재가', '순매수\(억\)', '증감\(억\)'/.test(src) && /target: \[0, 1, 2, 3\]/.test(cfg), 'sim [0778] columns match setup tab 4 columns');
  ok(/'data-spot': 'd5'/.test(src) && /'data-spot': 'cum'/.test(src) && /'data-spot': 'pspark'/.test(src) && /'data-spot': 'pratio'/.test(src), '[0778] keeps guide spots');
  ok(/sim-strip', hidden: true/.test(view) && /p-watch', hidden: mode !== 'guide'/.test(view), 'summary strip off, coaching panel guide-only');
};
