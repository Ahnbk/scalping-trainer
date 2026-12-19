// v14 시험: 하루 실전 2단계 힌트 개편 · 판 문구와 화면 일치 · (뒤 단계) 새 상황 · 집중 연습 추이
const fs = require('fs');
const path = require('path');
module.exports = function (MT, ok) {
  const src = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const lines = (f) => src(f).split('\n').length - (src(f).endsWith('\n') ? 1 : 0);

  // 1단계: 힌트는 볼 곳·질문만 — 어떤 판의 어떤 가이드에서도 정답 행동을 말하지 않음
  const ACT = /\[매수\]|\[절반 매도\]|\[전량 매도\]|누르십시오|사지 마십시오|관망이 정답/;
  let bad = [];
  MT.scenarios.forEach((sc) => (sc.variants || [null]).forEach((v) => {
    const b = sc.build(3, v);
    (b.guides || []).forEach((g) => { if (g && (ACT.test(MT.hintPrompt(sc, g)) || ACT.test(g.sit || '') || ACT.test(g.look || ''))) bad.push(sc.id + ':' + v); });
  }));
  ok(!bad.length && !ACT.test(MT.hintPrompt(null, null)), 'v14 hint never tells the answer', bad.slice(0, 5).join(','));
  const view = src('js/sim/view.js');
  ok(/isHint \? h\('p', \{ class: 'g-think g-q' \}/.test(view) && /isHint \? watchList\(\) : h\('p', \{ class: 'g-act' \}/.test(view) && /!isHint && MT\.thinkFor/.test(view), 'v14 hint card hides act, why, inner thought');
  ok(!/'data-act': 'hint', disabled: true/.test(view) && /if \(i < 0\) \{ openBaseHint\(\); return; \}/.test(view) && /if \(!hintSeen\[i\]\) \{ hintSeen\[i\] = true; hintsUsed\+\+; \}/.test(view), 'v14 hint usable from start, re-open not double counted');
  ok(/① 전날 15:30 · 오늘 장세 판단'\]\),\s*L\.n === 2 && MT\.openMarketGuide/.test(src('js/day/day-market.js')), 'v14 market step 1 has level-2 hint');
  // 판 문구 시각에 화면 숫자가 실제로 그 상태 (H4~H8)
  const at = (id, v, t, k) => { const b = MT.scenarioById(id).build(1, v); const sim = new MT.Sim(b.spec, 1); sim.runTo(t); const s = sim.stocks[k]; return { pct: (s.price / s.prev - 1) * 100, price: s.price, g: b.guides }; };
  const w = at('breakout', '개장3분휩쏘', 27.5, 'tgt');
  ok(w.price <= 9700 && w.g.some((g) => g.t === 27.5), 'v14 H8 whipsaw -3% shown when said');
  ok(at('sangtta', '오전10시이후늦은상따', 23, 'tgt').pct < 22, 'v14 H5 late limit-up drop shown when said');
  const s6 = at('strike', '지수급락동반이탈', 22.5, 'sam');
  ok(s6.pct <= -1 && at('strike', '지수급락동반이탈', 22.5, 'fut').pct <= -1, 'v14 H6 futures and Samsung already -1% when said');
  ok(at('strike', '지수윗꼬리선제익절', 23, 'fut').pct < 0, 'v14 H7 futures negative when said');
  // 실제 화면에 없는 표시 이름(벽 글자·느림·끊김 초)을 볼 곳에 쓰지 않음, 고정 거래대금 숫자 없음
  const sims = ['scenarios', 'marks-map', 'think-map', 'scen-day-extra'].map((f) => src('js/sim/' + f + '.js')).join('\n');
  ok(!/"벽" 줄|노란 점선\(벽\)|초째 체결 없음|체결 속도 "느림"|"끊김 ○초"|거래대금\(8억\)|거래대금\(135억\)/.test(sims), 'v14 H9/H10 look names match real screen');
  ok(!/'벽 잔량 급감 \+ 붉은 체결'/.test(sims) && /\['lead:px', '치솟는 2등주'\], \['lead:asks'/.test(sims), 'v14 H3/H12 marks point at the right panel');
  ok(lines('js/sim/scen-day-extra.js') <= 700, 'v14 scen-day-extra.js <= 700 lines', String(lines('js/sim/scen-day-extra.js')));
};
