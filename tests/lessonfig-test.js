/* v22 배우기 카드 화면 그림: 카드의 fig 자료가 맞고, 그림 장면에 글이 말하는 것이 실제로 들어 있다 (DOM 없이 자료·시세만). */
module.exports = function (MT, ok) {
  const S = MT.lessonFigScenes;
  ok(S && S._specs, 'fig: scenes loaded');
  // 카드 글의 줄 수 (MT.lessonSteps와 같은 규칙: 목록은 한 줄씩, 그 밖의 글은 <br><br>마다)
  const stepCount = (html) => {
    let n = 0;
    const rest = html.replace(/<(ul|ol)[^>]*>([\s\S]*?)<\/\1>/g, (m, t, inner) => { n += (inner.match(/<li/g) || []).length; return '@@LIST@@'; });
    rest.split(/@@LIST@@|(?:<br\s*\/?>\s*){2,}/).forEach((x) => { if (x.replace(/<[^>]*>/g, '').trim()) n++; });
    return n;
  };
  const bad = [], seen = [];
  Object.keys(MT.courses).forEach((cid) => (MT.courses[cid].lessons || []).forEach((L) => L.cards.forEach((c, i) => {
    if (!c.fig) return;
    const where = cid + ':' + L.id + '#' + (i + 1);
    seen.push(where);
    if (!S[c.fig.kind] || c.fig.kind[0] === '_') bad.push(where + ' kind ' + c.fig.kind);
    const n = stepCount(c.b);
    (c.fig.marks || []).forEach((m) => { if (!(Number.isInteger(m[0]) && m[0] >= 1 && m[0] <= n && typeof m[1] === 'string' && m[1])) bad.push(where + ' mark ' + m[0] + '/' + n); });
    if (!(c.fig.marks || []).length) bad.push(where + ' no marks');
  })));
  ok(!bad.length, 'fig: card marks within lines', bad.slice(0, 5).join(' · '));
  ok(seen.filter((x) => x.startsWith('s:L0#')).length === 5, 'fig: L0 5 cards have figures', seen.join());

  const run = (spec, seed, t) => { const sim = new MT.Sim(spec, seed), c = MT.makeCommentator(sim), feed = []; while (!sim.done && sim.t < t) { sim.step(); feed.push(...c()); } return { sim, feed }; };
  // 카드 1: 한 호가창 10줄 안에 벽(가장 긴 매도 막대)과 상한가가 같이
  const b1 = run(S._specs.BOOK1, 11, 6).sim.target(), asks = b1.book.asks.slice(0, 10);
  const wall = asks.find((x) => x.price === 25850), maxQ = Math.max(...asks.map((x) => x.qty));
  ok(wall && wall.qty === maxQ && asks.some((x) => x.price === b1.limit) && b1.limit === 26000, 'fig: book scene shows wall + limit', JSON.stringify(asks.map((x) => x.price)));
  // 카드 2: 기본 변형 짝꿍에서 1등주가 상한가에 잠기는 순간이 있고 라벨이 글과 같다
  const pb = MT.scenarioById('pair'), ps = pb.build(7, pb.variants[0]).spec;
  let locked = false; { const sim = new MT.Sim(ps, 7); while (!sim.done && sim.t < 60) { sim.step(); if (sim.stocks.lead.status === 'locked') { locked = true; break; } } }
  ok(locked && ps.stocks.lead.role === '1번 창 · 1등주 잠금' && ps.stocks.tgt.role === '2번 창 · 2등주 주문', 'fig: pair scene locks + labels match L0 text');
  // 카드 3: 체결 끊김 해설 · 같은 수량 프로그램 체결 · 맨 위 줄 증감이 −로
  const tp = run(S._specs.TAPE, 3, 31), ts = tp.sim.target();
  const progQ = ts.trades.filter((x) => x.prog).map((x) => x.qty);
  ok(tp.feed.some((e) => /초째 끊김/.test(e.text)), 'fig: tape scene has gap comment');
  ok(progQ.filter((q) => q === 500).length >= 2 && progQ.filter((q) => q === 1000).length >= 2, 'fig: tape scene has same-size program prints', progQ.join());
  const hs = ts.hist, d5 = hs[hs.length - 1].prog - hs[hs.length - 6].prog;
  ok(d5 < 0, 'fig: tape scene top row change is negative', d5);
};
