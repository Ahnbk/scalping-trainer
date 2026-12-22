// v15 시험: 하루 실전 얇은 장세(롤러코스터 · 급락 · 고갈장) 상황 19종 보강
const fs = require('fs');
const path = require('path');
module.exports = function (MT, ok) {
  const D = MT.day;
  const NEW = [
    ['breakout', '대형주_프로그램변곡돌파', 3, 'breakout'], ['rebreak', '변동성장_짧은재돌파', 3, 'breakout'], ['sangtta', '거시이벤트_상따오버나잇함정', 3, 'none'],
    ['tempt', '거시속보_양방향휩쏘유혹', 3], ['tempt', '이벤트전_예측선취매유혹', 3], ['jongga', 'FOMC_이벤트전날_오버나잇포기', 3], ['jongga', '장후반_선물급반전_종배포기', 3],
    ['nakju', '완만하락_수직투매아님함정', 4, 'none'], ['breakout', '급락장_역추세돌파함정', 4, 'none'], ['strike', '패닉장_반등실패_즉시청산', 4],
    ['tempt', '급락장_싸보이는저가매수유혹', 4], ['jongga', '급락장_역배열패닉_현금관망', 4], ['jongga', '급락장_헤지주_소액종배', 4],
    ['breakout', '고갈장_09시대_단독수급소액돌파', 5, 'breakout'], ['breakout', '고갈장_허수받침_윗꼬리함정', 5, 'none'], ['strike', '고갈장_체결침묵_본전정리', 5],
    ['tempt', '고갈장_10시이후_지루함뇌동유혹', 5], ['jongga', '고갈장_거래대금미달_종배포기', 5], ['jongga', '고갈장_정기변경_동시호가저가매수', 5],
  ];
  const inPool = (ri, id, v) => { const P = D.POOL[ri]; return id === 'tempt' ? P.trap.includes(v) : id === 'jongga' ? P.close.includes(v) : P.main.some((p) => p[0] === id && p[1] === v); };
  ok(NEW.every(([id, v]) => MT.scenarioById(id).variants.includes(v) && MT.variantInfo[id][v]), 'v15 19 situations registered with codex text');
  ok(NEW.every(([id, v, ri]) => inPool(ri, id, v)), 'v15 each situation sits in its regime pool');
  ok(D.POOL[3].trap.length >= 4 && D.POOL[3].close.length >= 4 && D.POOL[4].main.length >= 10 && D.POOL[4].close.length >= 4 && D.POOL[5].main.length >= 7 && D.POOL[5].close.length >= 5, 'v15 thin regimes expanded');
  ok(NEW.filter((x) => x[3]).every(([id, v, , t]) => D.techOf(id, v) === t), 'v15 techOf (wait-only ones answer none)');
  ok(NEW.filter((x) => x[0] === 'strike').every(([id, v]) => D.isHold({ id: id, variant: v })), 'v15 strike situations are hold rounds');
  ok(NEW.filter((x) => x[3] && x[3] !== 'none').every(([, , ri, t]) => D.sizeOk(ri, t).includes('small')), 'v15 entry situations allow small size in their regime');
  const nm = { theme: '테마', lead: '가나', tgt: '다라' };
  ok(NEW.every(([id, v]) => { const c = D.CARD[id](nm, v); return c && c !== D.CARD[id](nm, '__none__'); }), 'v15 every situation has its own signal card');
  ok(NEW.every(([id, v]) => !/상따|짝꿍|낙주|돌파매매|종가 베팅|시가 베팅|관망/.test(D.CARD[id](nm, v))), 'v15 cards do not name the technique');
  ok(NEW.filter((x) => x[0] === 'jongga' && x[2] === 3).every(([id, v]) => MT.scenarioById(id).build(5, v).checks.noEntry), 'v15 rollercoaster closes are all no-entry (overnight 0%)');
  ok(NEW.filter((x) => x[0] === 'tempt').every(([, v]) => !!MT.temptRule[v]), 'v15 tempt situations map to a taboo rule');
  ok(MT.temptRule['이벤트전_예측선취매유혹'] === 'n1' && MT.temptRule['급락장_싸보이는저가매수유혹'] === 'n1', 'v15 Claude memo: forecast/cheap-look map to n1 (not n3)');
  const ev = MT.scenarioById('tempt').build(3, '이벤트전_예측선취매유혹');
  ok(/한국은행/.test(JSON.stringify(ev.guides)) && ev.spec.clockStart < '10:00', 'v15 in-session macro event is BOK (morning), not US data');
  // 리뷰 R1: 지정 없는 후보(['breakout'] 등)가 다른 장세 전용 상황을 뽑지 않는다
  const home = {}; NEW.forEach(([id, v, ri]) => { home[id + ':' + v] = ri; });
  let leak = [];
  for (let ri = 0; ri < 6; ri++) for (let lv = 1; lv <= 3; lv++) for (let s = 1; s <= 40; s++) {
    const d = D.plan(s * 37 + ri, lv, [], { ri: ri });
    d.rounds.concat([d.close]).forEach((r) => { const k = r.id + ':' + r.variant; if (home[k] != null && home[k] !== ri && !(d.special && D.ONLY_ON[k] === d.special) && !(r === d.close && d.cards.some((c) => [].concat(D.cardOf(c.id).close || []).includes(r.variant)))) leak.push(ri + ' ' + k); });
  }
  ok(!leak.length, 'v15 regime-only situations never leak into other regimes', leak.slice(0, 3).join(', '));
  // 리뷰 R2~R6: 가이드가 말하는 순간 화면 숫자도 그 상태
  const at = (id, v, t) => { const b = MT.scenarioById(id).build(3, v); const sim = new MT.Sim(b.spec, 3); sim.runTo(t); return sim; };
  [['breakout', '대형주_프로그램변곡돌파', 51.5], ['breakout', '고갈장_09시대_단독수급소액돌파', 49.5], ['rebreak', '변동성장_짧은재돌파', 51.5]].forEach(([id, v, t]) => {
    const sim = at(id, v, t); ok(MT.simPanels.d5(sim.target()) < 0, 'v15 R3 program d5 negative at sell guide ' + v, String(MT.simPanels.d5(sim.target())));
  });
  ok(at('jongga', '장후반_선물급반전_종배포기', 15.75).stocks.nas.pctNow() <= -1, 'v15 R2 futures below -1% when the guide says so');
  { const sim = at('tempt', '급락장_싸보이는저가매수유혹', 9); ok(sim.target().progCum < 0 && MT.simPanels.d5(sim.target()) <= 0, 'v15 R4 program stays negative on the fake bounce'); }
  ok(at('nakju', '완만하락_수직투매아님함정', 42).target().pctNow() <= -12.9, 'v15 R5 nakju reaches -13% at the guide');
  { const sim = at('strike', '패닉장_반등실패_즉시청산', 20.5); ok(sim.stocks.fut.pctNow() < -2.4 && sim.stocks.sam.pctNow() < -3.1, 'v15 R5 index cards break the morning low at the sell guide'); }
  ok(at('jongga', '고갈장_정기변경_동시호가저가매수', 40).target().pctNow() <= -2, 'v15 R6 auction price is -2%+ at the buy guide');
  // 수익 상황은 정답대로 하면 실제로 번다
  [['breakout', '대형주_프로그램변곡돌파'], ['breakout', '고갈장_09시대_단독수급소액돌파'], ['rebreak', '변동성장_짧은재돌파'], ['jongga', '급락장_헤지주_소액종배'], ['jongga', '고갈장_정기변경_동시호가저가매수']].forEach(([id, v]) => {
    const b = MT.scenarioById(id).build(3, v), sim = new MT.Sim(b.spec, 3), fired = {};
    while (!sim.done) { sim.step(); const gi = MT.dueGuide(sim, b.guides, fired); if (gi >= 0) { fired[gi] = true; const g = b.guides[gi]; if (g.wait === 'buy') sim.buy(); if (g.wait === 'sellHalf') sim.sell(0.5, 'sellHalf'); if (g.wait === 'sellAll') sim.sell(1, 'sellAll'); } }
    const won = sim.log.filter((e) => e.type === 'sellHalf' || e.type === 'sellAll').reduce((a, e) => a + (e.pnl || 0), 0);
    ok(won > 0 || sim.log.filter((e) => /sell/.test(e.type)).every((e) => e.ret > 0), 'v15 profit situation ends in profit ' + v, String(won));
  });
  const lines = fs.readFileSync(path.join(__dirname, '..', 'js/sim/scen-day-extra3.js'), 'utf8').split('\n').length;
  ok(lines <= 700, 'v15 scen-day-extra3.js <= 700 lines', String(lines));
};
