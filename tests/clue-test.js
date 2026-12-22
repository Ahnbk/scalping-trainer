/* v28.1 하루 실전: 신호 카드 · 단서 · 매매 화면 첫 장면이 서로 맞는지 (상황 전부) */
module.exports = function (MT, ok) {
  const D = MT.day, A = { lead: '가나전자', tgt: '다라정밀', theme: '로봇' }, B = { lead: '다라정밀', tgt: '가나전자', theme: '로봇' };
  const all = []; MT.scenarios.forEach((s) => { if (D.CARD[s.id]) s.variants.forEach((v) => all.push([s, v])); });
  const nums = (t) => (String(t).replace(/−/g, '-').match(/[+-]\d+(?:\.\d+)?%|\d[\d,]*억/g) || []);
  const clue = (s, v) => (s.id === 'jongga' ? D.closeClue(v).c : D.clueOf(s.id, v, D.techOf(s.id, v)));
  const no = [], num = [], lunch = [], josa = [], start = [], dead = [];
  all.forEach(([s, v]) => {
    const c = clue(s, v), t = D.techOf(s.id, v), card = D.CARD[s.id](A, v), k = s.id + ':' + v;
    if (!c[0] || !c[1] || /undefined/.test(c.join())) no.push(k);
    if (t === 'none' && (!(D.CLUES[s.id] || {})[v] || !/관망입니다/.test(c[1]))) no.push(k + '(관망)');
    if (t && t !== 'none' && /그래서 관망/.test(c[1])) no.push(k + '(관망 아님)');
    const have = nums(card); nums(c[0]).forEach((x) => { if (!have.includes(x)) num.push(k + ' ' + x); }); // 단서의 숫자는 카드에 있는 숫자
    if (/점심/.test(c.join()) !== (v === '점심휩쏘')) lunch.push(k);
    if (/정밀(가|는|를) |전자(이|은|을) /.test(card + D.CARD[s.id](B, v))) josa.push(k);
    // (반대 헤지주 +4%와 장전 예상체결은 빼고) 카드의 등락률은 매매 화면이 시작될 때의 값이어야 한다 (뒤에 벌어질 일을 미리 적지 않는다)
    if (['tempt', 'nakju', 'sangtta', 'pair', 'openbet'].includes(s.id)) {
      const b = s.build(5, v), at = Object.values(b.spec.stocks).map((x) => x.startPct), pc = nums(card.replace(/\([^)]*\)/g, '')).filter((x) => /%/.test(x)).map(parseFloat);
      if (v !== '방향성혼합보험유혹' && v !== '장전예상체결부터' && pc.some((p) => !at.some((a) => Math.abs(a - p) <= 1.6))) start.push(k + ' ' + pc + ' / ' + at);
    }
  });
  Object.keys(D.CLUES).forEach((id) => Object.keys(D.CLUES[id]).forEach((v) => { if (v !== '_' && !all.some(([s, x]) => s.id === id && x === v)) dead.push(id + ':' + v); }));
  Object.keys(D.CLOSE_CLUE).forEach((v) => { if (v !== '_' && !all.some(([s, x]) => s.id === 'jongga' && x === v)) dead.push('jongga:' + v); });
  ok(all.length > 90 && !no.length, 'v28.1 every situation has a fitting clue', no.slice(0, 5).join());
  ok(!num.length, 'v28.1 clue numbers are on the card', num.slice(0, 5).join(' | '));
  ok(!lunch.length, 'v28.1 lunch clue only at lunch', lunch.slice(0, 5).join());
  ok(!josa.length, 'v28.1 card particles', josa.slice(0, 5).join());
  ok(!start.length, 'v28.1 card prices match the opening of the screen', start.slice(0, 6).join(' | '));
  ok(!dead.length, 'v28.1 no clue for a missing situation', dead.join());
  // 카드가 같으면 정답도 같다 (카드만 보고 가릴 수 없는 문제 금지)
  const by = {}; all.forEach(([s, v]) => { const c = D.CARD[s.id](A, v); (by[c] = by[c] || new Set()).add(String(D.techOf(s.id, v))); });
  ok(Object.values(by).every((x) => x.size === 1), 'v28.1 same card, same answer');
  // 종가 베팅 가이드: 사지 않을 자리에는 "사기 직전 확인"이 없고, 0% 장세의 예외는 헤지주만
  const st = (v, ri) => D.closeSteps(v, ri || 0).map((x) => x.join(' ')).join(' ');
  ok(!/사기 직전/.test(st('고가대비윗꼬리탈락')) && /−3\.8%/.test(st('고가대비윗꼬리탈락')) && /사기 직전/.test(st('갭상승')) && !/사기 직전/.test(st('갭상승', 3)) && /소액만 예외/.test(st('급락장_헤지주_소액종배', 4)) && !/예외/.test(st('FOMC_이벤트전날_오버나잇포기', 3)) && /오늘은 사지 않습니다/.test(st('미선물급락', 4)) && /소액으로 합니다/.test(st('독자수급소액종베', 5)), 'v28.1 closing guide by situation');
  // 대형주 상황에는 대형주 이름, 새로 상장한 종목은 DB에 없다고 알린다
  const day = D.plan(3, 1, [], {}), nb = D.namesFor(day, { id: 'breakout', variant: '대형주라운드피겨', seed: 5 }), nl = D.namesFor(day, { id: 'openbet', variant: '신규주스팩시가베팅', seed: 5 });
  ok(nb.big && D.BIG.some((x) => x[1] === nb.tgt) && /대형주/.test(D.dbNote(nb, '')) && /상장/.test(D.dbNote(nl, '')) && D.dbNote({ inDb: true }, '') === null && /못 미친/.test(D.dbNote({ fresh: true }, '10분시간손절')), 'v28.1 big-cap names and DB note');
  // 1단계 가이드 비중: 사는 자리에서 '안 함'을 고르게 하지 않는다
  ok([0, 1, 2, 3, 4, 5].every((ri) => ['pair', 'breakout', 'sangtta', 'nakju', 'openbet'].every((t) => [true, false].every((d) => { const z = D.guideSize(ri, t, d); return z !== 'zero' && D.sizeOk(ri, t, d).includes(z) && D.sizeWhy(ri, t).length > 15; }))) && D.guideSize(3, 'none', false) === 'zero', 'v28.1 guide size fits the market and the trade');
  // VI가 풀리기 전에 "해제" 안내가 나오지 않는다
  const b = MT.scenarioById('vi').build(5, '개장직후동적VI'), sim = new MT.Sim(b.spec, 5), g = b.guides.find((x) => x.when); let at = null;
  while (sim.t < 40 && at == null) { sim.step(); if (g.when(sim)) at = sim.t; }
  ok(at == null || at >= 22.5, 'v28.1 VI release guide after the release', String(at));
  // 안내대로 사고팔면: 수익 안내의 숫자가 그 순간의 손익과 맞고, 절반을 판 뒤 남은 절반을 언제 파는지 알려 준다
  const gain = [], rest = [];
  MT.scenarios.forEach((s) => s.variants.forEach((v) => {
    const b0 = s.build(1, v), hi = b0.guides.findIndex((x) => x.wait === 'sellHalf');
    if (hi < 0) return;
    if (!b0.guides.some((x, i) => i !== hi && x.wait === 'sellAll') && !/나머지는 .*팝니다/.test(b0.guides[hi].why)) rest.push(s.id + ':' + v);
    [1, 2].forEach((seed) => {
      const bb = s.build(seed, v), m = new MT.Sim(bb.spec, seed), fired = {};
      while (!m.done) {
        m.step(); const i = MT.dueGuide(m, bb.guides, fired); if (i < 0) continue;
        fired[i] = true; const x = bb.guides[i], w = /수익이 \+([\d.]+)%를 넘었습니다/.exec(x.sit);
        if (w && !(m.pos.qty > 0 && m.pnl().pct >= +w[1] && m.pnl().pct < +w[1] + 3)) gain.push(s.id + ':' + v + ' ' + w[1]);
        if (x.wait === 'buy') { const o = x.opt && MT.buyOptsFor(s, bb.spec.betWon, bb.spec.betWon).find((y) => y.key === x.opt); m.buy(o ? o.won : s.buyOptions ? 2e7 : null, o ? o.key : s.buyOptions ? 'small' : null); }
        if (x.wait === 'sellHalf') m.sell(0.5, 'sellHalf');
        if (x.wait === 'sellAll') m.sell(1, 'sellAll');
      }
    });
  }));
  ok(!gain.length, 'v28.1 profit guides match the profit on screen', gain.slice(0, 5).join(' | '));
  ok(!rest.length, 'v28.1 every half sale says when to sell the rest', rest.join());
  // v28.3 누를 곳이 안내 상자에 가리지 않게 옮기는 계산 (MT.scrollFit)
  const rd = (f) => require('fs').readFileSync(require('path').join(__dirname, '..', f), 'utf8');
  let moved = 0;
  const win = { MT: {}, scrollBy: (o) => { moved = o.top; } }, doc = { querySelector: () => ({ getBoundingClientRect: () => ({ bottom: 39 }) }) };
  new Function('window', 'document', 'getComputedStyle', rd('js/sim/spotlight.js'))(win, doc, () => ({ position: 'sticky' }));
  const fitAt = (top, bot, limit, o) => { moved = 0; win.MT.scrollFit(top, bot, limit, o); return [top - moved, bot - moved]; };
  let fitOk = true;
  for (let top = -600; top <= 1600; top += 37) for (const hh of [20, 44, 120, 300]) for (const limit of [150, 300, 425, 700]) {
    const [a, b] = fitAt(top, top + hh, limit); // 옮긴 뒤 자리
    if (hh <= limit - 56 ? a < 48 || b > limit + 0.01 : Math.abs(a - 56) > 0.01 && (a < 48 || b > limit)) fitOk = false;
  }
  ok(fitOk, 'v28.3 scrollFit always puts the target between the top bar and the guide box');
  const p = { top: -150, bottom: -110 }; // 볼 곳은 화면 안, 눌러야 할 칸은 위로 벗어남
  fitAt(100, 900, 500, { first: 100, press: [p] }); const y1 = p.top - moved;
  const q = { top: 1000, bottom: 1040 }; fitAt(100, 300, 500, { first: 100, press: [q] }); const y2 = q.bottom - moved;
  ok(y1 >= 48 && y1 + 40 <= 500 && y2 <= 500.01 && y2 - 40 >= 48, 'v28.3 scrollFit keeps the cell to press on screen', y1 + ' ' + y2);
  const gsrc = rd('js/day/day-guide.js');
  ok(/MT\.scrollFit\(/.test(gsrc) && !/scrollIntoView/.test(gsrc) && /min-width: 900px\) \{ :root \{ --nav-h: 0px/.test(rd('css/app.css')), 'v28.3 day guide fits above its box, wide screens have no bottom menu gap');
  // v28.5 하루 실전 1단계: 고르는 화면마다 가이드가 있다 (09:05 풍향계 · 10시 조기 퇴근이 빠져 있었음)
  const dvw = rd('js/day/day-view.js'), part = (a, b) => dvw.slice(dvw.indexOf(a), dvw.indexOf(b, dvw.indexOf(a)));
  [['function windStage', 'if (day.drill) go'], ['function earlyQuitAsk', 'function stopAsk'], ['function stopAsk', 'function closeStage'], ['function closeStage', 'function run()'], ['function roundAt', 'let lived']].forEach(([a, b]) => ok(/L\.n === 1\)[^]*D\.guide\(body/.test(part(a, b)), 'v28.5 guide on every choice screen: ' + a));
  const btn = (t) => ({ textContent: t }), K = btn('계획 비중 유지'), C2 = btn('09:05 이후 비중 한 단계 축소'), seenW = {};
  for (let sd = 1; sd < 60; sd++) for (let ri = 0; ri < 6; ri++) {
    const w = MT.day.plan(sd, 1, [], { ri: ri }).wind; if (!w) continue;
    const tr = [btn('a'), btn('b'), btn('c')], ss = MT.day.windSteps(w, tr, K, C2), last = ss[ss.length - 1]; seenW[w.warn] = 1;
    if (!(last.wait && last.k === 'wind' && last.at()[0] === (w.warn ? C2 : K) && last.act.includes(last.at()[0].textContent) && w.rows.every((x) => ss.some((s) => s.sit.includes(x[1]))) && !/\d{4}억/.test(w.rows[2][1]))) { ok(false, 'v28.5 wind guide answer', sd + ' ' + ri); break; }
  }
  ok(seenW.true && seenW.false, 'v28.5 wind guide covers both answers');
};
