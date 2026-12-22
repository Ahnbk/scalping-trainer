// v17 심리·수급 해석 시험: 101개 상황 전수 · 칸 길이 · 출처 · 금지 표현 · 화면 실명 · 700줄
const fs = require('fs');
const path = require('path');
module.exports = function (MT, ok) {
  const ADVICE = /반드시\s*(오른|수익|성공)|무조건\s*(수익|상승|오른)|100%\s*(승률|수익)|확정\s*수익|매수\s*추천|지금\s*사세요/;
  const NAMES = /만쥬|수급단타왕|디앤서|전황|리노/;
  let total = 0, miss = [], bad = [], src = [];
  MT.scenarios.forEach((sc) => {
    if (!MT.psychCommon || !MT.psychCommon[sc.id]) miss.push('common:' + sc.id);
    sc.variants.forEach((v) => {
      total++;
      const p = MT.psychOf(sc.id, v);
      if (!p) { miss.push(sc.id + '/' + v); return; }
      ['mind', 'flow', 'why', 'trap'].forEach((k) => {
        const t = p[k];
        if (typeof t !== 'string' || t.length < 15 || t.length > 240 || ADVICE.test(t) || NAMES.test(t)) bad.push(sc.id + '/' + v + '.' + k);
      });
      const raw = MT.psychData[sc.id][v].sources || [];
      if (!raw.length || raw.some((id) => !MT.psychSources[id])) src.push(sc.id + '/' + v);
    });
  });
  ok(total === 108 && !miss.length, 'v17 psych covers every situation (' + total + ')', miss.slice(0, 8).join(', '));
  ok(!bad.length, 'v17 psych fields 15~240 chars, no advice wording, no names', bad.slice(0, 8).join(', '));
  ok(!src.length, 'v17 psych sources all registered', src.slice(0, 8).join(', '));
  ok(Object.keys(MT.psychSources).every((k) => { const s = MT.psychSources[k]; return s.label && s.verified && !NAMES.test(s.label); }), 'v17 source labels have no names');
  ok(['psych-sources.js', 'psych-core.js', 'psych-data-a.js', 'psych-data-b.js', 'psych-data-c.js'].every((f) => fs.readFileSync(path.join(__dirname, '..', 'js/sim', f), 'utf8').split('\n').length <= 700), 'v17 psych files within 700 lines');
  // 결과 화면엔 붙고, 가이드 말풍선에선 힌트 모드가 아닐 때만 (view.js 코드 확인)
  const view = fs.readFileSync(path.join(__dirname, '..', 'js/sim/view.js'), 'utf8');
  ok(/!isHint && MT\.psychCard/.test(view) && /cls: 'r-psych'/.test(view), 'v17 psych box: result screen always, guide bubble only outside hint mode');
};
