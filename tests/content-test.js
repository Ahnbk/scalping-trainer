// 내용 논리 검수(2026-12-20 C1~C14) 회귀 시험
module.exports = function (MT, ok) {
  const D = MT.day;
  const pctAt = (id, v, t, seed) => { const b = MT.scenarioById(id).build(seed || 1, v); const sim = new MT.Sim(b.spec, seed || 1); sim.runTo(t); const s = sim.stocks.tgt; return { b: b, pct: (s.price / s.prev - 1) * 100 }; };
  // C1 시가 베팅 진입은 개장 3분(09:03) 뒤
  [['openbet', '성공'], ['openbet', '재돌파실패'], ['openbet', '신규주스팩시가베팅'], ['openbet', '갭하락_시가돌파반등']].forEach(([id, v]) => {
    const b = MT.scenarioById(id).build(1, v);
    ok(MT.simClock(b.spec, b.checks.entry.from).sec >= 9 * 3600 + 180, 'C1 ' + v + ' entry after 09:03');
  });
  // C2·C3·C13 장세에서 금지한 기법을 매수 정답으로 내지 않음
  const banned = { 1: ['pair:횡보', 'pair:디커플링'], 4: ['pair:상풀림'], 5: ['breakout:무반응', 'rebreak:재돌파실패', 'pair:횡보'] };
  ok(Object.keys(banned).every((ri) => banned[ri].every((k) => !D.POOL[ri].main.some((p) => p.join(':') === k))), 'C2 banned techniques out of regime pools');
  ok(!D.POOL[4].close.includes('동시호가폭탄') && !D.POOL[1].close.includes('독자수급소액종베'), 'C3 C13 close pools match regime');
  // C5~C8 문구 시각의 화면 가격
  ok(pctAt('vi', '돌파실패', 30.5).pct < pctAt('vi', '돌파실패', 14.25).pct, 'C5 vi fail price under buy at exit guide');
  ok(pctAt('jongga', '17시NXT돌파종배', 18).pct > 7.0, 'C6 NXT close line broken at buy guide');
  ok(pctAt('rebreak', '물타기자폭함정', 21).b.spec.stocks.tgt && (() => { const b = MT.scenarioById('rebreak').build(1, '물타기자폭함정'); const sim = new MT.Sim(b.spec, 1); sim.runTo(21); return sim.stocks.tgt.price < 10000; })(), 'C7 below 10,000 at stop guide');
  ok(pctAt('tempt', '점심휩쏘', 32).pct < 3.6 && pctAt('tempt', '복수재진입', 34).pct < 11.2 && pctAt('nakju', '2차투매_가짜바닥', 36).pct < -22 && pctAt('jongga', '밤사이거시반전08시청산', 53).pct < -7, 'C8 prices reach guide text');
  // C10·C11·C12·C14 문구
  const n = { tgt: '가나다', lead: '라마바', theme: '새' };
  ok(!/\+10%/.test(D.CARD.vi(n, '개장직후동적VI')) && /동적/.test(D.CARD.vi(n, '개장직후동적VI')), 'C10 dynamic VI card');
  ok(MT.scenarioById('nakju').build(1, '장중속보급락_선물동반반등').spec.stocks.tgt.name === 'LG전자', 'C11 nakju card name matches screen');
  ok(/매도 잔량/.test(D.CARD.breakout(n, '시가지지선제돌파')), 'C9 open-support breakout card shows the wall');
  const txt = (id, v) => JSON.stringify(MT.scenarioById(id).build(1, v).guides.map((g) => [g.sit, g.why]));
  ok(['신규주스팩시가베팅', '갭과열투매'].every((v) => !/만쥬|디앤서|전황/.test(txt('openbet', v))) && !/만쥬|디앤서|전황/.test(txt('jongga', '17시NXT돌파종배') + txt('jongga', '밤사이거시반전08시청산') + txt('breakout', '시가지지선제돌파')), 'C12 no person names in guides');
  ok(!/해지주/.test(D.CARD.tempt ? D.CARD.tempt(n, '방향성혼합보험유혹') : '') && !/뒤늦게/.test(D.CARD.sangtta(n, '오전10시이후늦은상따')), 'C14 wording');
};
