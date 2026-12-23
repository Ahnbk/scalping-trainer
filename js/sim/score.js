/* 훈련 채점: 진입 40 + 탈출·보유 40 + 원칙(분할·1타점·비중) 20 = 100점.
   각 항목은 ✓(지킴) △(늦음·부분) ✗(어김)와 이유 문장으로 돌려준다. */
(function (root) {
  const MT = root.MT;

  function exitTime(log, after) {
    // 보유가 0이 된 첫 시각 (after: 이 시각 뒤만 — 1차를 뺐다가 다시 들어간 경우)
    let qty = 0, bought = false;
    for (const e of log) {
      if (e.type === 'buy') { qty += e.qty; bought = true; }
      if (e.type === 'sellHalf' || e.type === 'sellAll') { qty -= e.qty; if (bought && qty <= 0 && e.t >= (after || 0)) return e.t; }
    }
    return null;
  }

  function signalTime(sim, ex, afterT) {
    if (ex.at != null) return ex.at;
    if (ex.when === 'belowOpen') {
      const s = sim.target();
      const from = Math.max(afterT || 0, ex.after || 0);
      const h = s.hist.find((x) => x.t > from && x.p < s.openPx);
      return h ? h.t - 1 : null; // 1초 간격 기록이라 1초 여유
    }
    return null;
  }

  MT.scoreRun = function (sim, checks, opts) {
    if (checks.steps) return MT.replay.score(sim, checks); // 실전 사례 따라 하기: 실제 기록의 순서대로 했는가 (js/replay)
    const o = opts || {};
    const log = sim.log;
    const items = [];
    const add = (mark, text) => items.push({ mark: mark, text: text });
    const react = {};
    let a = 0, b = 0, c = 0;

    // ----- 판별 훈련 -----
    if (checks.judge) {
      const j = log.find((e) => e.type === 'judge');
      if (!j) { add('✗', '시간 안에 진성·허수를 고르지 않았습니다.'); return { score: 0, items: items, react: react }; }
      react.judge = j.t;
      if (j.choice === checks.judge) {
        const sc = Math.max(60, Math.round(100 - Math.max(0, j.t - 4) * 3));
        add('✓', (checks.judge === 'real' ? '진성을' : '허수를') + ' 맞혔습니다. (' + j.t.toFixed(1) + '초 만에 판단)');
        if (sc < 100) add('△', '조금 더 빨리 판단할수록 점수가 높습니다. 체결 템포와 매도벽 소화 여부를 먼저 보십시오.');
        return { score: sc, items: items, react: react };
      }
      add('✗', checks.judge === 'real'
        ? '진성이었습니다. 매도벽이 붉은 체결로 실제로 먹히고 체결이 빠르게 이어졌습니다.'
        : '허수였습니다. 큰 받침만 있고 위 매도벽은 먹히지 않았으며, 체결이 끊긴 뒤 받침이 사라졌습니다.');
      return { score: 0, items: items, react: react };
    }

    const buys = log.filter((e) => e.type === 'buy');
    const py = checks.pyramid; // 1차 탐색 → 2차 불타기 (pyramid.js)
    const any = buys.find((e) => !e.auto);
    const first = py ? MT.mainBuy(log) : any; // 신호에 맞춰 산 매수

    // ----- 관망이 정답인 상황 -----
    if (checks.noEntry) {
      if (any && !first && py.probeGone != null) { const p = MT.scoreProbeOnly(log, py.probeGone, exitTime(log)); return { score: p.score, items: p.items, react: react }; }
      if (!any) { add('✓', checks.noEntryOk || '바닥 신호(형님주 멈춤·프로그램 매수)가 없어서 사지 않았습니다. 관망이 정답입니다.'); return { score: 100, items: items, react: react }; }
      add('✗', checks.noEntryBad || '바닥 신호 없이 흘러내리는 종목을 샀습니다. 쫄쫄 흘러내리는 종목은 낙주로 잡지 않습니다.');
      const x = exitTime(log);
      let sc = 15;
      const b0 = first || any;
      if (x != null && x - b0.t <= 10) { sc += 25; add('△', '그래도 ' + (x - b0.t).toFixed(1) + '초 만에 잘라 손실을 줄였습니다.'); }
      else add('✗', '빨리 자르지 못했습니다. 틀렸다고 판단되면 바로 손절합니다.');
      return { score: sc, items: items, react: react };
    }

    // ----- 진입 (40) -----
    if (o.startPosition && !checks.entry) { // 들고 시작해도 추가 매수 신호(checks.entry)가 있으면 진입도 채점 (종베 다음 날 불타기)
      a = 0; // 들고 시작하는 훈련은 탈출 판단만 본다 (아래에서 두 배로 매김)
    } else if (checks.zones) { // 정해 둔 구간에서만 사는 훈련 (디앤서식 짝꿍: 2차 VI · 상한가 직전)
      const zs = checks.zones;
      const zoneOf = (e) => zs.find((z) => e.t >= z.from && e.t <= z.to);
      const mine = buys.filter((e) => !e.auto);
      if (!first) {
        add('✗', '진입 구간(' + zs.map((z) => z.label).join(' · ') + ')이 왔는데 사지 않았습니다.');
        return { score: 0, items: items, react: react };
      }
      react.entry = first.t - zs[0].from;
      const out = mine.filter((e) => !zoneOf(e));
      if (!out.length) { a = 40; add('✓', '정해 둔 구간(' + [...new Set(mine.map((e) => zoneOf(e).label))].join(' · ') + ')에서만 샀습니다.'); }
      else {
        a = out.length === mine.length ? 10 : 20;
        add('✗', out[0].t < zs[0].from ? (checks.outText || '신호 구간 전에 미리 샀습니다.') : '구간이 지난 뒤 따라 샀습니다 (추격 매수).');
      }
    } else if (checks.entry) {
      const en = checks.entry;
      if (!any) {
        add('✗', '진입 신호를 놓쳤습니다. 신호가 나오면 망설이지 않고 들어갑니다.');
        return { score: 0, items: items, react: react };
      }
      if (first) react.entry = first.t - en.from;
      if (!first) { a = 20; add('△', '1차(탐색)만 하고, 벽이 먹히는 순간의 2차(나머지 4분의 3)를 놓쳤습니다.'); }
      else if (first.t < en.from) { a = 10; add('✗', en.earlyText || (py ? '벽이 70% 넘게 먹히기 전에 2차까지 샀습니다. 벽 아래에서는 1차(4분의 1)만 넣습니다. 예측 매수는 금지입니다.' : '') || '신호가 나오기 전에 미리 샀습니다. 예측 매수는 금지입니다.'); }
      else if (first.t <= en.to) { a = 40; add('✓', '신호 뒤 ' + react.entry.toFixed(1) + '초 만에 ' + (!py ? '진입했습니다.' : any !== first ? '2차를 더했습니다. 벽 아래 1차 → 돌파 순간 2차, 정석대로입니다.' : '한 번에 들어갔습니다. 1차 없이 확인하고 사는 것도 맞는 답입니다.')); }
      else if (first.t <= en.lateTo) { a = 25; add('△', '진입이 ' + react.entry.toFixed(1) + '초 늦었습니다. 신호 뒤에는 몇 초 사이에 값이 달라집니다.'); }
      else { a = 10; add('✗', '너무 늦게 따라 샀습니다(추격 매수). 이미 튄 뒤에는 들어가지 않습니다.'); }
      if (en.needTag && first.tag !== en.needTag) { a = Math.max(0, a - 15); add('✗', '낙주는 평소 비중의 15~20%로 줄여서 들어갑니다. 급락장에서는 빠져나올 때 미끄러짐이 큽니다.'); }
      else if (en.needTag) add('✓', '비중을 20%로 줄여 들어갔습니다.');
    }

    // ----- 탈출·보유 (40) -----
    const x = exitTime(log, py && first ? first.t : 0);
    const held = sim.pos.qty > 0;
    if (checks.hold) {
      const sold = log.some((e) => e.type === 'sellHalf' || e.type === 'sellAll');
      if (!sold) { b = 40; add('✓', o.startPosition ? '탈출 신호가 없어 끝까지 들고 갔습니다. 근거 없이 팔지 않았습니다.' : '상한가에 안착한 종목을 팔지 않고 들고 갔습니다. 다음 날 시초가 갭상승에서 나눠 팝니다.'); }
      else { b = 15; add('✗', '탈출 신호가 없었는데 팔았습니다. 외부 기준이 살아 있으면 들고 갑니다.'); }
    } else if (checks.exit) {
      const ex = checks.exit;
      const st = signalTime(sim, ex, any ? any.t : 0);
      if (held || x == null) { b = 0; add('✗', '\'' + ex.label + '\' 신호에 빠져나오지 못했습니다.'); }
      else if (st == null) { b = 30; add('△', '신호가 나오기 전에 팔았습니다.'); }
      else if (x < st) {
        if (ex.early) { b = 40; add('✓', '신호(' + ex.label + ')가 나오기 전에 먼저 정리했습니다.'); }
        else { b = 25; add('△', '신호(' + ex.label + ')가 나오기 전에 팔았습니다. 근거 없이 너무 빨리 판 것은 아닌지 돌아보십시오.'); }
      } else {
        react.exit = x - st;
        if (react.exit <= ex.within) { b = 40; add('✓', '\'' + ex.label + '\' 뒤 ' + react.exit.toFixed(1) + '초 만에 탈출했습니다.'); }
        else { b = Math.max(5, Math.round(40 - (react.exit - ex.within) * 4)); add('✗', '\'' + ex.label + '\' 뒤 ' + react.exit.toFixed(1) + '초 걸렸습니다. 목표는 ' + ex.within + '초 이내입니다.'); }
      }
    } else if (checks.endOk) {
      b = 40; add('✓', '바닥 신호 뒤 반등을 잡았습니다.');
    } else b = 40;
    if (py && any && !first) b = Math.min(b, 20); // 1차만 들고 있던 탈출은 절반만 인정
    if (o.startPosition && !checks.entry) b *= 2;

    // ----- 원칙 (20) -----
    if (checks.partial) {
      const half = log.find((e) => e.type === 'sellHalf' && e.ret >= checks.partial.gain - 0.3);
      if (half) { c = 20; add('✓', '+' + half.ret.toFixed(1) + '%에서 절반을 먼저 익절했습니다.'); }
      else { c = 10; add('△', checks.partial.low || '수익이 +1.5~2.5%일 때 절반을 먼저 파는 분할 매도를 연습하십시오.'); }
    } else c = 20;
    const nb = buys.filter((e) => !e.auto).length;
    if (checks.adds) { // 나눠 싣기: 몇 번이 맞는지는 상황마다 (직행이면 3분할, 애매하면 1번)
      const A = checks.adds;
      if (nb < A.min) { c = Math.max(0, c - 8); add('△', A.low || '비중을 너무 적게 실었습니다.'); }
      else if (nb > A.max) { c = 0; add('✗', A.high || '너무 여러 번 샀습니다.'); }
      else add('✓', A.ok || '비중을 상황에 맞게 나눠 실었습니다.');
    } else if (checks.split) {
      const inWin = buys.filter((e) => !e.auto && e.t <= checks.split.by).length;
      if (inWin >= 2 && nb <= 3) add('✓', '한 번에 다 사지 않고 ' + inWin + '번에 나눠 담았습니다 (분할 진입).');
      else if (nb > 3) { c = Math.max(0, c - 10); add('✗', '너무 여러 번 나눠 샀습니다. 1~3종목·2~3번이면 충분합니다.'); }
      else { c = Math.max(0, c - 8); add('△', checks.split.low || '종가 베팅은 14:55~15:18 사이 2~3번에 나눠 담습니다. 한 번에 다 사면 막판 흔들림에 평단이 나빠집니다.'); }
    } else if (py ? MT.pyramidDup(log) : nb > 1) { c = Math.max(0, c - 10); add('✗', py ? '같은 차수를 두 번 이상 샀습니다. 1차 한 번, 2차 한 번이면 끝입니다.' : '한 번의 신호에 여러 번 들어갔습니다. 1이벤트 1타점, 손절 뒤 복수 매매 금지.'); }

    return { score: a + b + c, items: items, react: react };
  };
})(typeof window !== 'undefined' ? window : globalThis);
