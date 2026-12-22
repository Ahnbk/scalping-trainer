/* 돌파매매 1차 탐색 → 2차 불타기 (정리본 10장: 저항선 아래 20~30% 탐색, 벽이 70% 넘게 먹히며 뚫릴 때 70~80%).
   금액 나누기 · 안내 한 단계 · 채점 조각만 둔다. 화면은 view.js, 채점 뼈대는 score.js */
(function (root) {
  const MT = root.MT;
  const man = (w) => MT.fmt(Math.round(w / 10000)) + '만';
  MT.PYRAMID = [{ key: 'probe', name: '1차', frac: 0.25 }, { key: 'add', name: '2차', frac: 0.75 }];

  // 매수 단추 목록에 실제 금액을 채운다. total = 이번에 쓸 돈 전체, base = 대본의 기본 금액
  MT.buyOptsFor = function (scen, total, base) {
    if (!scen.buyOptions) return null;
    return scen.buyOptions.map((o) => {
      if (o.frac) { const w = Math.round(total * o.frac); return Object.assign({}, o, { won: w, label: o.name + ' ' + man(w) + ' 원', short: o.name + ' ' + man(w) }); }
      const w = Math.round(o.won * (base ? total / base : 1));
      return Object.assign({}, o, { won: w, short: o.label.replace(/^매수 ?/, '').replace(/[()]/g, '') });
    });
  };

  // 벽 아래 1차 탐색 안내
  MT.probeGuide = (t, wall, why, fact) => ({
    t: t, target: 'book', wait: 'buy', opt: 'probe',
    sit: (fact || '재료와 프로그램 매수가') + ' 확인되었고, 가격은 ' + wall + '원 벽 바로 아래입니다.',
    look: '벽 바로 아래 현재가와 프로그램 매수',
    why: '뚫릴지는 아직 모릅니다. 그래서 쓸 돈의 4분의 1만 먼저 넣습니다(1차 탐색). 뚫리면 평단이 낮아 유리하고, 벽이 가짜면 1차만 잃고 나옵니다.' + (why || ''),
    act: '[1차 매수]를 누르십시오. 나머지는 벽이 먹힐 때까지 기다립니다.',
  });

  const mine = (log) => log.filter((e) => e.type === 'buy' && !e.auto);
  const isProbe = (e) => e.tag === 'probe';
  // 본매수(2차 또는 꼬리표 없는 매수)
  MT.mainBuy = (log) => mine(log).find((e) => !isProbe(e)) || null;
  // 같은 차수를 두 번 샀나
  MT.pyramidDup = (log) => { const p = mine(log).filter(isProbe).length; return p > 1 || mine(log).length - p > 1; };

  // 허수벽에서 1차만 넣은 경우의 점수. gone = 벽이 취소된 시각, x = 다 판 시각(없으면 null)
  MT.scoreProbeOnly = function (log, gone, x) {
    const first = mine(log)[0];
    if (first.t >= gone) return { score: 40, items: [{ mark: '✗', text: '벽이 취소로 사라진 뒤에 1차를 샀습니다. 체결 없이 사라진 벽은 허수입니다.' }] };
    const items = [{ mark: '✓', text: '벽 아래에서 1차(탐색)만 넣고, 체결 없이 벽이 사라지자 2차를 넣지 않았습니다.' }];
    if (x == null) { items.push({ mark: '✗', text: '벽이 가짜로 드러났는데 1차 물량을 끝까지 들고 있었습니다.' }); return { score: 40, items: items }; }
    const late = Math.max(0, x - gone - 4);
    items.push(late ? { mark: '△', text: '벽이 취소된 지 ' + (x - gone).toFixed(1) + '초 뒤에 1차를 뺐습니다. 이유가 사라지면 바로 뺍니다(4초 이내).' }
      : { mark: '✓', text: '1차 물량을 바로 빼서 손실을 작게 막았습니다.' });
    return { score: Math.max(50, Math.round(100 - late * 6)), items: items };
  };
})(typeof window !== 'undefined' ? window : globalThis);
