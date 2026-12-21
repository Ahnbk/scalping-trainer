/* v22 배우기 카드 화면 그림: 카드의 fig 자료가 맞고, 그림 장면에 글이 말하는 것이 실제로 들어 있다 (DOM 없이 자료·시세만). */
module.exports = function (MT, ok) {
  const S = MT.lessonFigScenes;
  ok(S && S._specs, 'fig: scenes loaded');
  // 카드 글의 줄 수 (MT.lessonSteps와 같은 규칙: 목록은 한 줄씩, 표·작은 글·문단 같은 덩어리는 하나씩, 그 밖의 글은 <br><br>마다)
  const stepCount = (html) => {
    let n = 0;
    const rest = html.replace(/<(ul|ol)[^>]*>([\s\S]*?)<\/\1>/g, (m, t, inner) => { n += (inner.match(/<li/g) || []).length; return '@@LIST@@'; })
      .replace(/<(table|div|p|small|blockquote|h3|h4|details|figure|pre)\b[^>]*>[\s\S]*?<\/\1>/g, () => { n++; return '@@LIST@@'; });
    rest.split(/@@LIST@@|(?:<br\s*\/?>\s*){2,}/).forEach((x) => { if (x.replace(/<[^>]*>/g, '').trim()) n++; });
    return n;
  };
  const bad = [], seen = [];
  const sets = Object.keys(MT.courses).map((cid) => [cid, MT.courses[cid].lessons || []]);
  if (!MT.courses.h && MT.setup) sets.push(['h', MT.setup.LESSONS]); // 시험에서는 HTS 세팅 과정 묶음 파일을 안 읽음
  sets.forEach(([cid, lessons]) => lessons.forEach((L) => L.cards.forEach((c, i) => {
    if (!c.fig) return;
    const where = cid + ':' + L.id + '#' + (i + 1);
    seen.push(where);
    if (!S[c.fig.kind] || c.fig.kind[0] === '_') bad.push(where + ' kind ' + c.fig.kind);
    const n = stepCount(c.b);
    (c.fig.marks || []).forEach((m) => { if (!(Number.isInteger(m[0]) && m[0] >= 1 && m[0] <= n && typeof m[1] === 'string' && m[1])) bad.push(where + ' mark ' + m[0] + '/' + n); });
    if (!(c.fig.marks || []).length) bad.push(where + ' no marks');
    if (c.fig.kind === 'monitor' && MT.setup) { // 배치도: 짚는 창·★ 창·채울 칸이 그 배치에 있는지
      const L = MT.setup.LAYOUTS[c.fig.mon || 'one'], seen2 = {}, wins = L ? L.monitors.flatMap((mo) => mo.wins.map((w) => { seen2[w[0]] = (seen2[w[0]] || 0) + 1; return { k: w[0], spot: w[0] + (seen2[w[0]] > 1 ? seen2[w[0]] : '') }; })) : [], spots = wins.map((w) => w.spot), ks = wins.map((w) => w.k); // setup-monitor.js S.wins와 같은 이름 규칙
      if (!L) bad.push(where + ' mon ' + c.fig.mon);
      (c.fig.marks || []).forEach((m) => (m[1].match(/data-spot\^?=(\w+)/g) || []).forEach((x) => { const v = x.split('=')[1]; if (!(x.includes('^=') ? spots.some((s) => s.startsWith(v)) : spots.includes(v))) bad.push(where + ' spot ' + v); }));
      (c.fig.hot || []).forEach((k) => { if (!ks.includes(k)) bad.push(where + ' hot ' + k); });
      Object.keys(c.fig.fill || {}).forEach((k) => { if (!spots.includes(k)) bad.push(where + ' fill ' + k); });
    }
    if (c.fig.kind === 'hts' && !['base', 'marks', 'orders'].includes(c.fig.hts)) bad.push(where + ' hts ' + c.fig.hts);
  })));
  ok(!bad.length, 'fig: card marks within lines', bad.slice(0, 5).join(' · '));
  ok(seen.filter((x) => x.startsWith('s:L0#')).length === 5, 'fig: L0 5 cards have figures', seen.join());
  // v23: HTS 호가주문창 6장 · HTS 세팅 12장 · 리노 R7 1장
  ok(seen.filter((x) => x.startsWith('s:L5b#')).length === 6 && seen.filter((x) => x.startsWith('h:')).length === 12 && seen.includes('l:R7#2'), 'fig: v23 cards have figures', seen.join());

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
  // 리노 R7: 총매도가 총매수의 2~6배 (매도 2 : 매수 1 이상) · 위 10호가에서 가장 긴 매도 막대가 벽(9,290)
  const r7 = run(S._specs.R7, 5, 8).sim.target(), sm = r7.sums(), ra = r7.book.asks.slice(0, 10), rmax = Math.max(...ra.map((x) => x.qty));
  ok(sm.ask >= 2 * sm.bid && sm.ask <= 6 * sm.bid, 'fig: ratio scene is ask-heavy 2~6x', sm.ask + '/' + sm.bid);
  ok(ra.some((x) => x.price === 9290 && x.qty === rmax), 'fig: ratio scene wall is the longest ask bar', JSON.stringify(ra.map((x) => x.price + ':' + x.qty)));
};
