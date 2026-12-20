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
    (b.guides || []).forEach((g) => { if (g && (MT.HINT_ACT.test(MT.hintPrompt(sc, g)) || MT.HINT_ACT.test(MT.hintSit(g.sit)) || ACT.test(g.sit || '') || ACT.test(g.look || ''))) bad.push(sc.id + ':' + v); });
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
  ok(MT.hintSit('조건 완벽. 1차 분할 매수 시간입니다.') === '조건 완벽.'.replace('조건 완벽.', '') && MT.hintSit('15:10. 여전히 고가권을 지킵니다. 2차 분할 매수 시간입니다.') === '15:10. 여전히 고가권을 지킵니다.' && MT.hintSit('저점이 멈췄습니다!') === '저점이 멈췄습니다!', 'v14 R2 hint drops conclusion sentences only');
  ok(/isHint \? \(MT\.hintSit\(g\.sit\)/.test(view) && /!calcOn && dock\.hidden\) setPause/.test(view), 'v14 R2/R6 hint sit filtered, pause blocked while card open');
  ok(lines('js/sim/scen-day-extra.js') <= 700, 'v14 scen-day-extra.js <= 700 lines', String(lines('js/sim/scen-day-extra.js')));
  // 2단계: 새 상황 8종 — 등록 · 관망 2종 · 출제 목록 · 신호 카드 · 도감 수
  const D = MT.day;
  const NEW = [['sangtta', '상풀림후_재안착', 'sangtta'], ['sangtta', '거래대금부족_상따함정', 'none'], ['nakju', '장중속보급락_선물동반반등', 'nakju'], ['openbet', '갭하락_시가돌파반등', 'openbet'],
    ['pair', '이미튄_2등주추격함정', 'none'], ['breakout', '정적VI직전_매물소화돌파', 'breakout'], ['tempt', '오후장_손실만회유혹', 'none'], ['jongga', '15시25분_예상가허수취소', null]];
  ok(NEW.every(([id, v]) => MT.scenarioById(id).variants.includes(v) && MT.variantInfo[id][v]), 'v14 8 new situations registered');
  ok(NEW.filter((x) => x[0] !== 'jongga' && x[0] !== 'tempt').every(([id, v, t]) => D.techOf(id, v) === t), 'v14 techOf incl. 2 wait-only situations');
  const inPool = (id, v) => D.POOL.some((P) => (id === 'tempt' ? P.trap.includes(v) : id === 'jongga' ? P.close.includes(v) : P.main.some((p) => p[0] === id && p[1] === v)));
  ok(NEW.every(([id, v]) => inPool(id, v)) && [['vi', '대장VI'], ['vi', '돌파실패'], ['strike', '정상']].every(([id, v]) => inPool(id, v)), 'v14 new + vi/strike situations reachable in day pool');
  const nm = { theme: '테마', lead: '가나', tgt: '다라' };
  ok(NEW.every(([id, v]) => { const c = D.CARD[id](nm, v); return c && c !== D.CARD[id](nm, '__none__'); }), 'v14 every new situation has its own signal card');
  ok(NEW.every(([id, v]) => !/상따|짝꿍|낙주|돌파매매|시가 베팅|관망/.test(D.CARD[id](nm, v))), 'v14 cards do not name the technique');
  const all = [];
  D.POOL.forEach((P) => P.main.forEach((p) => (p[1] ? [p[1]] : MT.scenarioById(p[0]).variants).forEach((v) => all.push(p[0] + ':' + v))));
  MT.scenarioById('tempt').variants.forEach((x) => all.push('tempt:' + x)); MT.scenarioById('jongga').variants.forEach((x) => all.push('jongga:' + x));
  ok(new Set(all).size >= 79, 'v14 codex grows to 79+ situations', String(new Set(all).size));
  // 새 상황 채점: 정답 흐름대로 하면 높은 점수 (관망 판은 안 사면 100)
  ['거래대금부족_상따함정', '이미튄_2등주추격함정'].forEach((v) => { const id = v[0] === '이' ? 'pair' : 'sangtta'; const b = MT.scenarioById(id).build(2, v); const sim = new MT.Sim(b.spec, 2); sim.runTo(b.spec.duration); ok(MT.scoreRun(sim, b.checks).score === 100, 'v14 wait-only ' + v + ' scores 100 when not bought'); });
  ok(lines('js/sim/scen-day-extra2.js') <= 700 && lines('js/day/day-data.js') <= 700 && lines('js/day/day-run.js') <= 700, 'v14 new/changed files <= 700 lines');
  // 검수 R1·R3: 새 상황 문구 시각에 화면 숫자가 실제로 그 상태
  ok(at('sangtta', '거래대금부족_상따함정', 26, 'tgt').pct < 22.5 && at('sangtta', '거래대금부족_상따함정', 3, 'tgt').pct >= 29, 'v14 review R1 thin limit-up numbers match text');
  ok(at('pair', '이미튄_2등주추격함정', 30, 'tgt').pct < 20 && at('tempt', '오후장_손실만회유혹', 26, 'tgt').pct < 2 && at('tempt', '오후장_손실만회유혹', 3, 'tgt').pct >= 6, 'v14 review R1/R3 pair/tempt numbers match text');
  { const b = MT.scenarioById('jongga').build(1, '15시25분_예상가허수취소'); const sim = new MT.Sim(b.spec, 1); sim.runTo(39.9); const hi = sim.stocks.tgt.price; sim.runTo(41); ok((sim.stocks.tgt.price / hi - 1) * 100 <= -3, 'v14 review R3 15:25 auction price already -3% when said'); }
  ok(/'cards:card-fut', '선물 급락'\], \['cards:card-sam'/.test(src('js/sim/scen-day-extra2.js')) && !/거래대금 (180|210)억'/.test(src('js/sim/scen-day-extra2.js')), 'v14 review R4/R5 marks: both index cards, no fixed money');
  // 3단계: 집중 연습 추이 — 점수 저장 · 기법당 20회 · 예전 기록 호환 · 추이 계산 · 화면 연결
  {
    const store = {}, oldLoad = D.load, oldSave = D.save;
    D.load = () => JSON.parse(JSON.stringify(store.g || { days: [], drills: [] })); D.save = (g) => { store.g = g; };
    try {
      store.g = { days: [], drills: [{ at: 1, tech: 'nakju', lv: 2, ok: 3, n: 4 }] }; // 예전 기록 (avg 없음)
      const res = (sc) => ({ score: { total: sc }, tech: 'pair', pick: { tech: 'pair' }, id: 'pair', variant: '성공' });
      for (let i = 0; i < 23; i++) D.recordDrill({ day: { drill: 'pair', lv: 2 }, results: [res(60 + i), res(70 + i), { skipped: true, score: { total: 0 } }] });
      const g = store.g, pairs = g.drills.filter((x) => x.tech === 'pair');
      ok(pairs.length === 20 && g.drills.some((x) => x.tech === 'nakju'), 'v14 drills keep 20 per technique, others untouched', pairs.length + '');
      ok(pairs[pairs.length - 1].avg === Math.round((82 + 92) / 2) && pairs[0].avg === Math.round((63 + 73) / 2), 'v14 drill avg saved (skipped rounds excluded, oldest dropped first)');
      ok(D.drillScore(g.drills.find((x) => x.tech === 'nakju')) === 75 && D.drillScore(null) === 0, 'v14 old drill record falls back to accuracy');
      const ts = D.trendSeries(g, 'pair', 10);
      ok(ts.scores.length === 10 && ts.delta === 1 && ts.arrow === '▲' && ts.avg5 === Math.round((83 + 84 + 85 + 86 + 87) / 5), 'v14 trendSeries last 10, delta, arrow, 5-avg');
      const one = D.trendSeries({ drills: [{ tech: 'openbet', avg: 40 }] }, 'openbet');
      ok(one.delta === null && one.arrow === '–' && D.trendSeries({}, 'pair').last === null, 'v14 trendSeries first record / empty');
      const svg = D.trendSvg(ts.scores);
      ok(/<polyline/.test(svg) && (svg.match(/<circle/g) || []).length === 10 && /aria-label="최근 10회 점수/.test(svg) && !/<polyline/.test(D.trendSvg([50])), 'v14 trend svg points + label');
    } finally { D.load = oldLoad; D.save = oldSave; }
  }
  const dv = src('js/day/day-view.js'), tr = src('js/day/day-trend.js');
  ok((dv.match(/D\.trendBox \? D\.trendBox\(g\) : null/g) || []).length === 2, 'v14 trend box on day menu and stats tab');
  ok(/MT\.sceneTable\(/.test(tr) && /MT\.tipBtn\(tip\)/.test(tr) && /'▲ \+' : v < 0 \? '▼ −'/.test(tr) && /★/.test(tr), 'v14 trend uses sortable table, tip, arrows, symbols');
  ok(/html\[data-theme="dark"\] \.dy-trend/.test(src('css/day.css')) && lines('js/day/day-trend.js') <= 700, 'v14 trend dark style, file size');
  // 코드 리뷰 R1~R7
  ok(/dock\.hidden = false; showCard\(dock\); placeCard\(\);/.test(view) && /if \(guideOn < 0\) \{ if \(!calcOn && dock\.hidden\) setPause\(!paused\); \}/.test(view), 'v14 CR1 base hint placed like guides, space key keeps pause');
  { const one = D.namesFor({ truth: [{ theme: '한종목', list: [{ name: '가가' }] }], db: [] }, { id: 'vi', variant: '대장VI', seed: 5 });
    const two = D.namesFor({ truth: [{ theme: '두종목', list: [{ name: '가가' }, { name: '나나' }] }], db: [] }, { id: 'vi', variant: '대장VI', seed: 5 });
    ok(one.lead !== one.tgt && two.lead === '가가' && two.tgt === '나나', 'v14 CR2 leader-VI round always has two different names'); }
  { const b = MT.scenarioById('jongga').build(1, '15시25분_예상가허수취소'); const sim = new MT.Sim(b.spec, 1);
    sim.runTo(9); sim.buy(); sim.runTo(21); sim.buy(); sim.runTo(40.5); sim.sell(1, 'sellAll'); sim.runTo(b.spec.duration);
    const res = MT.scoreRun(sim, b.checks); ok(res.items.some((x) => x.mark === '✓' && /15:25 예상가/.test(x.text)), 'v14 CR3 selling right after the 15:25 drop gets full exit credit', res.items.map((x) => x.mark + x.text).join(' | ')); }
  ok(/html\[data-theme="dark"\] \.g-think \{ background: #2a2540/.test(src('css/theme.css')), 'v14 CR4 dark hint question readable');
  ok(/class: 'btn ghost dy-chip'/.test(tr) && /\.dy-trend \.dy-chip\.on, html\[data-theme="dark"\] \.dy-trend \.dy-chip\.on/.test(src('css/day.css')), 'v14 CR5 trend tabs: outline vs filled');
  ok(/\.dy-stage-h \.btn\.small, \.btn\.small\.sim-hint \{ min-height: 40px; \}/.test(src('css/day.css')), 'v14 CR6 hint buttons 40px');
};
