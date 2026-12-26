/* 그날의 결정 (v35) — 날짜를 아는 실제 사례를 시황 → 재료 → 종목 → 계획 → 대응 → 복기 순서로 판단해 보는 훈련.
   자료: js/decide/decide-a~e.js 가 MT.decide.add({...}). 화면: decide-view.js. 실제 일봉: decide-charts.js(늦게 불러옴, tools/build_decide_charts.js).
   원칙: ① ~ ⑤ 단계에는 '그 순간까지 알 수 있던 것'만 보인다. 나중에 안 것은 later / review 에만 적는다.
   자료 한 편의 모양은 tests/decide-test.js 와 tools/decide_check.js 가 검사한다. */
(function (root) {
  const MT = root.MT = root.MT || {};
  const D = MT.decide = { cases: [], extra: [], held: [] };
  // 장세 네 가지: 코스피 종가와 이동평균선의 위치
  D.REGIME = {
    '공격': ['60일선이 120일선 위 · 지수가 20일선 위', '눌림과 신고가를 삽니다'],
    '경계': ['60일선이 120일선 위 · 지수가 20일선 아래', '추격을 멈추고 골라서 봅니다'],
    '회복': ['60일선이 120일선 아래 · 지수가 20일선 위', '짧게 끊습니다'],
    '방어': ['60일선이 120일선 아래 · 지수가 20일선 아래, 또는 지수가 세 선 모두 아래', '현금을 늘리고 지수를 거스르는 종목만 봅니다'],
  };
  // 언제의 매매인가: 저녁에 팔 수 있었는지가 다르다
  D.ERA = {
    A: ['저녁장이 없던 때', '2025-03-03까지. 넘기면 다음 날 09:00까지 대응하기 어려웠습니다. 2023-11-06부터는 공매도도 금지였습니다.'],
    B: ['저녁장은 NXT만', '2025-03-04 ~ 2026-09-13. 아침 08:00과 저녁에 NXT에서 먼저 팔 수 있었습니다. 다만 첫 2주는 10종목뿐이었고, 3월 31일에야 800종목 안팎으로 늘었습니다. 시간외 단일가도 함께 있었고, 공매도는 2025-03-31에 다시 열렸습니다.'],
    C: ['지금 제도', '2026-09-14부터. KRX 애프터마켓도 열려 거의 모든 종목이 저녁에 거래됩니다.'],
  };
  D.eraOf = (d) => (d < '2025-03-04' ? 'A' : d < '2026-09-14' ? 'B' : 'C');
  D.STAGES = [['mkt', '시황', '오늘은 어떤 장인가'], ['news', '재료', '왜 움직이나'], ['pick', '종목', '왜 이 종목인가'], ['plan', '계획', '얼마나, 어디까지'], ['act', '대응', '그 순간 어떻게 하나'], ['review', '복기', '무엇이 맞고 틀렸나']];
  D.GROUPS = ['스캘핑 · 당일', '종가 베팅', '추세 · 눌림', '지수 · 회피', '실패에서 배우기'];
  // cases = 원문이 날짜를 적은 사례집. extra = 원문에 날짜나 연도가 없어 자체 검색으로 찾은 별도 사례(est = 화면에 보일 안내 한 줄). 책의 '자체 검색' 표시와 같게 나눈다. held = 맞춰 보니 어긋나 싣지 않는 것(까닭)
  // (2026-12-26 사용자: 사례집은 확실한 것만, 추정한 것은 검수한 뒤 따로 모으고 추정했다는 점만 알린다)
  D.add = (c) => { c.era = D.eraOf(c.day); (c.held ? D.held : c.est ? D.extra : D.cases).push(c); return c; };
  D.all = () => D.cases.concat(D.extra);
  D.caseOf = (id) => D.all().find((c) => c.id === id) || null;
  D.questions = (c) => [['mkt', c.mkt.q], ['news', c.news.q], ['pick', c.pick.q], ['plan', c.plan.q]].concat(c.act.map((a) => ['act', a.q]), [['review', c.review.q]]);
  // 점수: 첫 답이 맞은 수. 기록은 가장 좋은 점수와 마지막 날짜
  D.score = (c, hits) => Math.round(hits.filter(Boolean).length / D.questions(c).length * 100);
  D.save = (c, hits) => {
    const all = MT.store.get('decide', {}), s = D.score(c, hits), p = all[c.id];
    all[c.id] = { best: Math.max(s, (p && p.best) || 0), last: s, n: ((p && p.n) || 0) + 1, at: Date.now() };
    MT.store.set('decide', all); return s;
  };
  D.record = (c) => MT.store.get('decide', {})[c.id] || null;
  // 보기 순서는 볼 때마다 섞되, 자료의 a(정답 번호)를 따라간다
  D.mix = (q, r) => { const o = q.opts.map((t, i) => ({ t, ok: i === q.a })); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  D.forReplay = (id) => D.all().find((c) => c.links.replay === id) || null; // 재현 · 사례 연구에서 같은 사례 찾기
  D.forCase = (id) => D.all().find((c) => c.links.cse === id) || null;
})(typeof window !== 'undefined' ? window : globalThis);
