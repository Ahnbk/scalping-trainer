/* 장면 판단 훈련 5가지. drill.set(rng) → 문제 목록.
   문제 = { screen(): 화면 요소, q, opts, a(정답 번호), why, look: [[짚을 곳(data-spot), 설명]], tag }
   정답은 그린 자료에서 규칙으로 계산한다 (그림과 정답이 어긋나지 않게). */
(function (root) {
  const MT = root.MT;
  const G = MT.sceneGen;
  const h = (...a) => MT.h(...a);
  const NAMES = ['한빛원전기술', '대한기자재', '미래전력설비', '세명케이블', '누리로보틱스', '한결감속기', '동해조선', '동해기자재', '하나반도체장비', '세진검사', '태성방산', '태성정밀', '우진에너지', '한성소재', '대진테크', '서울바이오'];
  const pickNames = (r, n) => G.shuffle(r, NAMES).slice(0, n);
  const D = MT.sceneDrills = [];

  // ---------- ① 일봉 자리 고르기 (돌파·상따 전) ----------
  const SPOT_OPTS = ['들어간다', '관망 — 바로 위에 매물대(이전 고점)', '관망 — 이미 과열(2연상)'];
  function spotQ(r, kind) {
    const start = r.int(40, 160) * 100;
    let bars, lines = [], spots = {}, a, why, look, q;
    if (kind === '신고가') {
      bars = G.daily(r, start, [{ days: 50, drift: 0.1, vol: 1.6 }, { days: 50, drift: 0.02, vol: 1.3 }, { days: 19, drift: 0.12, vol: 1.1 }]);
      const ph = G.highBefore(bars, 0, bars.length);
      const last = bars[bars.length - 1].c;
      const pct = Math.min(24, Math.max(8, (ph * 1.025 / last - 1) * 100));
      bars = bars.concat(G.daily(r, last, [], [{ pct: pct, volMul: 4, wick: 0.004 }]));
      lines = [{ price: ph, label: '이전 최고가', spot: 'hl' }];
      a = 0; q = '테마 1등주가 오늘 +' + pct.toFixed(0) + '%, 뉴스와 함께 거래량이 터졌습니다. 돌파 매매로 들어갈 자리입니까?';
      why = '오늘 봉이 차트 안의 모든 고점(이전 최고가 선) 위로 올라섰습니다. 위에 물린 사람이 없어 팔 물량(매물대)이 없는 신고가 초입이라 돌파 매매 자리입니다. 실제 진입은 호가창에서 매도벽 70% 소진을 보고 합니다.';
      look = [['hl', '이전 최고가 선 — 오늘 봉이 그 위로'], ['today', '오늘 봉 — 큰 빨간 봉'], ['ma5', '이동평균선이 모두 아래 (정배열)']];
    } else if (kind === '매물대') {
      bars = G.daily(r, start, [{ days: 45, drift: 0, vol: 1.4 }, { days: 14, drift: 1.6, vol: 1.2 }, { days: 26, drift: -1.1, vol: 1.3 }, { days: 30, drift: 0.05, vol: 1.2 }]);
      let pk = 0; for (let i = 1; i < bars.length; i++) if (bars[i].h > bars[pk].h) pk = i;
      const last = bars[bars.length - 1].c;
      const ph = bars[pk].h;
      const pct = Math.min(9, Math.max(5, (ph * 0.86 / last - 1) * 100));
      bars = bars.concat(G.daily(r, last, [], [{ pct: pct, volMul: 2.5 }]));
      lines = [{ price: ph, label: '이전 고점 (위 매물대)', spot: 'hl', cls: 'warn' }];
      spots = { zone: [pk - 3, pk + 3] };
      a = 1; q = '오늘 +' + pct.toFixed(0) + '% 오르는 종목입니다. 돌파 매매로 들어갈 자리입니까?';
      why = '바로 위에 몇 주 전 고점이 있습니다. 그때 산 사람들이 본전에 팔려고 기다리는 자리(매물대)라 오르다 막히기 쉽습니다. 돌파 매매는 위 매물대가 없는 신고가에서 합니다.';
      look = [['zone', '몇 주 전 고점 구간 — 여기서 산 사람들이 물려 있음'], ['hl', '이전 고점 선 — 아직 그 아래'], ['today', '오늘 봉']];
    } else if (kind === '2연상') {
      bars = G.daily(r, start, [{ days: 70, drift: 0, vol: 1.2 }, { days: 47, drift: 0.05, vol: 1 }], [{ pct: 29.9, volMul: 6, wick: 0 }, { pct: 29.9, volMul: 5, wick: 0 }]);
      const last = bars[bars.length - 1].c;
      bars = bars.concat(G.daily(r, last, [], [{ pct: 26, volMul: 4 }]));
      spots = { two: [bars.length - 3, bars.length - 2] };
      a = 2; q = '이틀 연속 상한가를 간 종목이 오늘 또 +26%로 상한가에 다가갑니다. 상따로 들어갈 자리입니까?';
      why = '이미 2연상입니다. 상따는 시세 초입의 첫 상한가에서만 합니다. 2연상 이후는 아침 오버슈팅·광기 구간이라 "내 영역이 아니다"로 관망합니다.';
      look = [['two', '이미 지난 두 날 상한가 (2연상)'], ['today', '오늘 또 급등 — 과열']];
    } else { // 첫상한가
      bars = G.daily(r, start, [{ days: 25, drift: 1.2, vol: 1.4 }, { days: 35, drift: -0.9, vol: 1.3 }, { days: 59, drift: 0, vol: 1 }]);
      const last = bars[bars.length - 1].c;
      bars = bars.concat(G.daily(r, last, [], [{ pct: 29.9, volMul: 6, wick: 0 }]));
      a = 0; q = '테마 1등주가 큰 재료로 오늘 처음 상한가(+30%)에 들어갑니다. 오랫동안 바닥에서 쉬던 종목입니다. 상따 자리입니까?';
      why = '긴 바닥 뒤 첫 상한가 = 시세 초입입니다. 1등주의 첫 상한가는 상따 자리입니다. 위쪽 옛 고점은 30% 넘게 멀어 오늘 판단에는 걸리지 않습니다.';
      look = [['today', '오늘 첫 상한가 봉 + 거래량 폭발'], ['ma60', '긴 바닥 — 이동평균선이 옆으로 누움']];
    }
    return { tag: kind, q: q, opts: SPOT_OPTS, a: a, why: why, look: look, screen: () => MT.dailyChart(bars, { show: 60, lines: lines, spots: spots, label: '일봉 60일' }) };
  }
  D.push({ id: 'spot', title: '일봉 자리 고르기', ref: '10·11장', sees: '일봉 차트 (신고가선 · 매물대 · 이동평균선)',
    intro: '돌파·상따는 호가창을 보기 전에 일봉에서 "들어갈 자리인가"부터 거릅니다. 신고가 초입 · 위 매물대 · 2연상 과열 · 첫 상한가를 구별합니다.',
    set(r) { return G.shuffle(r, ['신고가', '매물대', '2연상', '첫상한가', '신고가', '매물대']).map((k) => spotQ(r, k)); } });

  // ---------- ② 대장주·2등주 고르기 (순위표) ----------
  function leaderQ(r, ask) {
    const nm = pickNames(r, 5);
    const order = r.pick([1, 2, 3]);
    const rows = [
      { name: nm[0], role: 'L', pct: 29.9, val: r.int(700, 1200), book: r.int(12, 25), nxt: r.int(8, 15) },
      { name: nm[1], role: 'H', pct: +(r.range(0.6, 1.8)).toFixed(1), val: r.int(1500, 2600), book: r.int(60, 120), nxt: +(r.range(0, 1.5)).toFixed(1) },
      { name: nm[2], role: 'T', pct: +(r.range(17, 21)).toFixed(1), val: r.int(250, 420), book: +(order * r.range(0.25, 0.5)).toFixed(1), nxt: r.int(3, 7) },
      { name: nm[3], role: 'S', pct: +(r.range(13, 16.5)).toFixed(1), val: r.int(250, 450), book: +(order * r.range(2.2, 4)).toFixed(1), nxt: r.int(2, 6) },
      { name: nm[4], role: 'W', pct: +(r.range(5, 9)).toFixed(1), val: r.int(25, 60), book: +(order * r.range(2.2, 3)).toFixed(1), nxt: r.int(0, 3) },
    ];
    const shown = G.shuffle(r, rows);
    const opts = shown.map((x) => x.name);
    const want = ask === 'leader' ? 'L' : 'S';
    shown.forEach((x) => { x._spot = 'r' + x.role; });
    const cols = [{ k: 'name', t: '종목', nosort: true }, { k: 'pct', t: '등락률', num: true, fmt: (v) => MT.sgn(v, 1) + '%', cls: MT.upDn }, { k: 'val', t: '거래대금', num: true, fmt: (v) => MT.fmt(v) + '억' }, { k: 'book', t: '매수 1~5호가 합계', num: true, fmt: (v) => v + '억' }, { k: 'nxt', t: 'NXT 아침', num: true, fmt: (v) => MT.sgn(v, 1) + '%', cls: MT.upDn }];
    const L = rows[0], S = rows[3], T = rows[2], H = rows[1], W = rows[4];
    const why = ask === 'leader'
      ? MT.josa(L.name, '이', '가') + ' 대장입니다: 등락률 1위(상한가) + 거래대금이 크고 + 아침 NXT에서 가장 먼저 올랐습니다. ' + MT.josa(H.name, '은', '는') + ' 거래대금은 가장 크지만 +' + H.pct + '%밖에 안 움직이는 무거운 종목이라 단타 대장에서 뺍니다.'
      : MT.josa(S.name, '이', '가') + ' 2등주입니다. ' + MT.josa(T.name, '은', '는') + ' 등락률 2위지만 매수 1~5호가 합계가 ' + T.book + '억으로 내 주문 ' + order + '억보다 얇아 탈락, ' + MT.josa(W.name, '은', '는') + ' 거래대금이 말라 탈락, ' + MT.josa(H.name, '은', '는') + ' 무거운 종목입니다. 남은 종목 중 등락률·거래대금을 갖추고 호가가 내 물량을 받아 주는 종목이 2등주입니다.';
    const look = ask === 'leader' ? [['rL', '등락률 1위 · 상한가'], ['rH', '거래대금 1위지만 +1%대 — 무거움'], ['rL:nxt', 'NXT 아침 선행']]
      : [['rT:book', '2위지만 매수 1~5호가가 내 주문보다 얇음 → 탈락'], ['rW:val', '거래대금 마름 → 탈락'], ['rS', '남은 2등주 — 호가가 받쳐 줌']];
    return { tag: ask, q: (ask === 'leader' ? '오늘 테마의 대장주(1등주)는?' : '내 주문은 ' + order + '억입니다. 2등주로 쓸 종목은?'), opts: opts, a: opts.indexOf(want === 'L' ? L.name : S.name), why: why, look: look,
      screen: () => h('div', null, [h('p', { class: 'sc-note' }, ['같은 테마 5종목 · 09:10 · 내 주문 금액 ', h('b', null, [order + '억'])]), MT.sceneTable(cols, shown, { caption: '테마 순위표 (머리글을 누르면 정렬)' })]) };
  }
  D.push({ id: 'leader', title: '대장주·2등주 고르기', ref: '4.5절', sees: '순위표 (등락률 · 거래대금 · 매수 1~5호가 합계 · NXT)',
    intro: '순위표만 보고 오늘의 대장주와 2등주를 고릅니다. 거래대금만 큰 무거운 종목, 매수 호가가 얇은 종목(내 주문이 1~5호가 합계의 30~50%를 넘음), 거래대금이 마른 종목을 걸러 냅니다.',
    set(r) { return ['leader', 'second', 'leader', 'second', 'second', 'leader'].map((k) => leaderQ(r, k)); } });

  // ---------- ③ 종가 베팅 후보 고르기 ----------
  function jbStock(r, kind) {
    const start = r.int(30, 120) * 100;
    let bars = G.daily(r, start, [{ days: 60, drift: 0.05, vol: 1.3 }, { days: 50, drift: 0.3, vol: 1.2 }]);
    const ph = G.highBefore(bars, 0, bars.length);
    const last = bars[bars.length - 1].c;
    let pct, wick, fl;
    if (kind === 'good') { pct = (ph * 0.99 / last - 1) * 100; wick = 0.003; fl = [r.int(20, 60), r.int(10, 40), 0]; }
    else if (kind === 'wick') { pct = (ph * 0.975 / last - 1) * 100; wick = 0.07; fl = [-r.int(15, 40), r.int(5, 20), 0]; }
    else { pct = (ph * 0.88 / last - 1) * 100; wick = 0.004; fl = [r.int(15, 40), r.int(10, 30), 0]; }
    pct = Math.max(-3, Math.min(12, pct));
    bars = bars.concat(G.daily(r, last, [], [{ pct: pct, volMul: 2, wick: wick }]));
    const b = bars[bars.length - 1];
    const val = r.int(600, 1500);
    fl[2] = kind === 'good' ? Math.round(val * r.range(0.11, 0.18)) : kind === 'wick' ? -Math.round(val * r.range(0.02, 0.06)) : Math.round(val * r.range(0.08, 0.14));
    return { kind: kind, bars: bars, ph: ph, close: b.c, high: b.h, fromHigh: (b.c / ph - 1) * 100, fromTop: (b.c / b.h - 1) * 100, frg: fl[0], inst: fl[1], prog: fl[2], val: val };
  }
  function jbQ(r) {
    const macroBad = r() < 0.3;
    const nm = pickNames(r, 3);
    const ks = G.shuffle(r, ['good', 'wick', 'far']);
    const st = ks.map((k, i) => Object.assign(jbStock(r, k), { name: nm[i], _spot: 's' + i }));
    const fut = macroBad ? -(r.range(1.1, 1.8)) : r.range(-0.3, 0.6);
    const ev = macroBad && r() < 0.5 ? '오늘 밤 FOMC 발표' : '큰 일정 없음';
    const opts = st.map((s) => s.name).concat(['오늘은 오버나잇 포기']);
    const gi = ks.indexOf('good');
    const a = macroBad ? 3 : gi;
    const cols = [{ k: 'name', t: '종목', nosort: true }, { k: 'fromHigh', t: '52주 신고가 대비', num: true, fmt: (v) => MT.sgn(v, 1) + '%', cls: MT.upDn }, { k: 'fromTop', t: '오늘 고가 대비', num: true, fmt: (v) => MT.sgn(v, 1) + '%', cls: MT.upDn }, { k: 'frg', t: '외국인', num: true, fmt: (v) => MT.sgn(v) + '억', cls: MT.upDn }, { k: 'inst', t: '기관', num: true, fmt: (v) => MT.sgn(v) + '억', cls: MT.upDn }, { k: 'prog', t: '프로그램', num: true, fmt: (v, x) => MT.sgn(v) + '억 (' + Math.round(v / x.val * 100) + '%)', cls: MT.upDn }];
    const g = st[gi];
    const why = macroBad
      ? '나스닥 선물 ' + fut.toFixed(1) + '%' + (ev !== '큰 일정 없음' ? ' · ' + ev : '') + ' — 오버나잇을 포기하는 기준입니다(장 후반 미 선물 −1% 이상, 큰 이벤트 전날). 종목이 좋아도 밤사이 갭하락을 피할 길이 없습니다.'
      : g.name + ': 52주 신고가 대비 ' + MT.sgn(g.fromHigh, 1) + '%, 오늘 고가 대비 ' + MT.sgn(g.fromTop, 1) + '%로 고가 마감하고 외국인·기관·프로그램이 모두 사고 있습니다(프로그램이 거래대금의 10% 이상). 나머지는 오늘 고가에서 −3% 넘게 밀린 긴 윗꼬리 + 외국인 매도, 또는 52주 신고가에서 멀리 떨어져 있습니다.';
    const look = macroBad ? [['fut', '나스닥 선물 −1% 넘게 밀림'], ['ev', '오늘 밤 일정']] : [['c' + gi, '52주 신고가 선 바로 아래 고가 마감'], [g._spot + ':prog', '프로그램이 거래대금의 10% 이상'], [g._spot + ':frg', '외국인·기관 동반 매수']];
    return { tag: macroBad ? '포기' : '후보', q: '14:58입니다. 종가 베팅할 종목은?', opts: opts, a: a, why: why, look: look,
      screen: () => h('div', null, [
        h('div', { class: 'sc-chips' }, [h('span', { class: 'sc-chip ' + MT.upDn(fut), 'data-spot': 'fut' }, ['나스닥100 선물 ' + MT.sgn(fut, 1) + '%']), h('span', { class: 'sc-chip', 'data-spot': 'ev' }, [ev])]),
        MT.sceneTable(cols, st, { caption: '오늘 수급 (머리글을 누르면 정렬)' }),
        h('div', { class: 'sc-grid3' }, st.map((s, i) => h('div', { class: 'sc-mini', 'data-spot': 'c' + i }, [h('b', null, [s.name]), MT.dailyChart(s.bars, { show: 40, mas: [5, 20], lines: [{ price: s.ph, label: '52주 신고가', spot: 'hl' + i }] })]))),
      ]) };
  }
  D.push({ id: 'jongga', title: '종가 베팅 후보 고르기', ref: '13장', sees: '일봉 (52주 신고가 거리 · 오늘 고가 대비 마감) + 수급표 + 미국 선물',
    intro: '14:58, 후보 세 종목의 일봉과 수급표, 미국 선물을 보고 살 종목을 고르거나 오버나잇을 포기합니다.',
    set(r) { return [0, 1, 2, 3, 4].map(() => jbQ(r)); } });

  // ---------- ④ 아침 시황판 · 09:05 대형주 점검 ----------
  function morningPair(r) {
    const sc = r.pick(['A', 'B', 'C']);
    const m = sc === 'A' ? { nas: r.range(0.8, 2), sox: r.range(1, 3), rate: r.range(4.1, 4.6), oil: r.range(-2, 0.5), geo: r.pick(['휴전 합의', '한미 정상회담 성과']), kospi: '역사적 신고가 돌파 · 갭 유지', frg3: r.int(3000, 9000), fut: r.range(0.4, 1.2) }
      : sc === 'B' ? { nas: -r.range(2.2, 3.5), sox: -r.range(3, 5), rate: r.range(4.4, 4.9), oil: r.range(-1, 2), geo: r.pick(['미·중 관세 충돌', '중동 공습 확대']), kospi: '갭하락 출발 예상', frg3: -r.int(6000, 15000), fut: -r.range(1.6, 2.6) }
        : { nas: r.range(-0.6, 0.4), sox: r.range(-1, 0.5), rate: r.range(5.0, 5.3), oil: r.range(2, 4), geo: r.pick(['전쟁 장기화', '유가 급등']), kospi: '박스권 상단 (위가 막힘)', frg3: -r.int(1500, 5000), fut: r.range(-0.5, 0.2) };
    const board = [
      { k: '나스닥', v: MT.sgn(m.nas, 1) + '%', n: m.nas, _spot: 'nas' }, { k: '필라델피아 반도체', v: MT.sgn(m.sox, 1) + '%', n: m.sox, _spot: 'sox' },
      { k: '미 10년물 금리', v: m.rate.toFixed(2) + '%', n: null, _spot: 'rate' }, { k: '국제 유가', v: MT.sgn(m.oil, 1) + '%', n: m.oil, _spot: 'oil' },
      { k: '밤사이 뉴스', v: m.geo, n: null, _spot: 'geo' }, { k: '코스피 위치', v: m.kospi, n: null, _spot: 'kospi' },
      { k: '외국인 최근 3일', v: MT.sgn(m.frg3) + '억', n: m.frg3, _spot: 'frg3' }, { k: '코스피200 선물', v: MT.sgn(m.fut, 1) + '%', n: m.fut, _spot: 'fut' },
    ];
    const SC = ['A — 지수 강세: 대표 주도주에 높은 비중', 'B — 지수 급락: 지수주 패스, 헷지 테마만', 'C — 박스권 상단 + 악재: 개별 테마만 절반 이하'];
    const whyA = { A: '미 증시 반등 + 완화 재료 + 금리 5% 아래 + 코스피 신고가 돌파 + 외국인 매수 → 시나리오 A.', B: '미 증시 급락(나스닥·반도체 크게 밀림) + 악재 + 선물 급락 → 시나리오 B. 지수 연동주는 패스하고 헷지 테마만, 없으면 일찍 끝냅니다.', C: '금리 5% 이상 + 유가 상승 + 박스권 상단 + 외국인 매도 → 시나리오 C. 지수주는 쉬고 개별 테마만 비중 절반 이하로.' }[sc];
    const q1 = { tag: '시나리오' + sc, q: '08:40 장전입니다. 오늘 시나리오는?', opts: SC, a: 'ABC'.indexOf(sc), why: whyA,
      look: sc === 'A' ? [['nas', '미 증시 반등'], ['rate', '금리 5% 아래'], ['kospi', '지수 신고가 돌파']] : sc === 'B' ? [['nas', '나스닥 급락'], ['geo', '악재'], ['fut', '선물 급락']] : [['rate', '금리 5% 이상'], ['oil', '유가 상승'], ['kospi', '박스권 상단']],
      screen: () => MT.sceneTable([{ k: 'k', t: '항목', nosort: true }, { k: 'v', t: '값', nosort: true, cls: (v, x) => MT.upDn(x.n || 0) }], board, { caption: '장전 시황판', cls: 'board' }) };
    // 09:05 점검: 삼성전자·SK하이닉스 이평선 배열 + 창구·프로그램
    const kinds = [r.pick(['정배열', '역배열']), r.pick(['정배열', '역배열'])];
    const sellBoth = r() < 0.6;
    const mk = (nm, kind, i) => {
      const bars = G.alignedBars(r, i ? 180000 : 70000, kind);
      const al = G.align(bars);
      const sell = sellBoth || (i === 1 && r() < 0.5);
      return { name: nm, bars: bars, al: al, win: sell ? -r.int(300, 900) : r.int(100, 600), prog: sell ? -r.int(400, 1500) : r.int(100, 800), _spot: 'k' + i };
    };
    const big = [mk('삼성전자', kinds[0], 0), mk('SK하이닉스', kinds[1], 1)];
    const cut = big.every((x) => x.al === '역배열' && x.win < 0 && x.prog < 0);
    const q2 = { tag: cut ? '50%' : '100%', q: '09:05 대형주 점검입니다. 오늘 거래 비중은?', opts: ['평소대로 (100%)', '오늘은 50%로 낮춤'], a: cut ? 1 : 0,
      why: (cut ? '두 종목 모두 역배열(5일선이 20일선·60일선 아래)이고 외국계 창구·프로그램이 모두 팔고 있습니다. 메이저가 팔면 보통 장 끝까지 팝니다 → 그날 비중 50%.' : '조건이 다 맞지 않습니다. ' + big.map((x) => x.name + ' ' + x.al + (x.win < 0 && x.prog < 0 ? '·메이저 매도' : '·메이저 매도 아님')).join(', ') + '. 두 종목 모두 역배열 + 메이저 매도일 때만 낮춥니다.') + ' (사용자 기준 · 일봉 5·20·60일선)',
      look: [['c0', '삼성전자 이동평균선 순서 (5·20·60)'], ['c1', 'SK하이닉스 이동평균선 순서'], ['k0:prog', '창구·프로그램 — 파는지']],
      screen: () => h('div', null, [
        h('div', { class: 'sc-grid2' }, big.map((x, i) => h('div', { class: 'sc-mini', 'data-spot': 'c' + i }, [h('b', null, [x.name + ' 일봉']), MT.dailyChart(x.bars, { show: 60, mas: [5, 20, 60] })]))),
        MT.sceneTable([{ k: 'name', t: '종목', nosort: true }, { k: 'win', t: '외국계 창구', num: true, fmt: (v) => MT.sgn(v) + '억', cls: MT.upDn }, { k: 'prog', t: '프로그램', num: true, fmt: (v) => MT.sgn(v) + '억', cls: MT.upDn }], big, { caption: '09:00~09:05 수급' }),
      ]) };
    return [q1, q2];
  }
  D.push({ id: 'morning', title: '아침 시황판 · 09:05 점검', ref: '15.1절', sees: '시황판 (미 증시·금리·유가·지수 위치) + 삼성전자·SK하이닉스 일봉 이동평균선 + 창구·프로그램',
    intro: '장전 시황판으로 A·B·C 시나리오를 고르고, 09:05에 삼성전자·SK하이닉스의 이동평균선 배열과 메이저 수급으로 그날 비중을 정합니다.',
    set(r) { return [].concat(morningPair(r), morningPair(r), morningPair(r)); } });

  // ---------- ⑤ 스윙 일봉 넘기기 ----------
  const SW_OPTS = ['산다', '들고 간다 / 지켜본다', '절반 익절', '전량 정리'];
  D.push({ id: 'swing', title: '스윙 일봉 넘기기', ref: '14장', sees: '일봉 (5·10일선 눌림 · 지지선 종가 이탈) + 외국인·기관 연속 순매수',
    intro: '하루씩 넘기며 사고·들고 가고·익절하고·정리합니다. 주도 섹터 + 외국인·기관 연속 순매수 종목이 5·10일선까지 눌리면 사고, +5% 넘으면 절반 익절, 10일선을 종가로 깨면 정리합니다.',
    set(r) {
      for (let k = 0; k < 8; k++) { const qs = this.once(r); const t = qs.map((q) => q.tag); if (t.indexOf('산다') >= 0 && t.indexOf('절반 익절') >= 0 && t[t.length - 1] === '전량 정리') return qs; }
      return this.once(r);
    },
    once(r) {
      const start = r.int(50, 150) * 100;
      const base = G.daily(r, start, [{ days: 50, drift: 0.05, vol: 1.2 }, { days: 40, drift: 0.45, vol: 0.6 }]);
      const plan = [-0.9, -0.7, 2.2, 2, 1.8, 2.4, 0.6, -1, -3.8, -3, -2.5];
      const bars = base.slice();
      plan.forEach((p) => { const last = bars[bars.length - 1].c; bars.push(G.daily(r, last, [], [{ pct: p + (r() - 0.5) * 0.4, volMul: p < -3 ? 2.5 : 1 }])[0]); });
      const qs = []; let hold = false, half = false, entry = 0, days = 0, done = false;
      for (let i = base.length; i < bars.length && !done; i++) {
        const c = bars[i].c, m5 = G.ma(bars, 5, i), m10 = G.ma(bars, 10, i);
        let a, why, look;
        if (!hold) {
          const near = c <= m5 * 1.015 && c >= m10 && bars[i].c < bars[i - 1].c;
          if (near && days >= 1) { a = 0; hold = true; entry = c; why = '정배열 상승 중에 5일선 근처까지 눌렸고, 10일선은 지키고 있습니다. 외국인·기관 순매수도 이어집니다 → 눌림목 매수 자리.'; look = [['ma5', '5일선까지 눌림'], ['ma10', '10일선 위 유지'], ['today', '오늘 종가']]; }
          else { a = 1; why = near ? '눌림을 하루 더 확인합니다. 첫 음봉 하나로 사지 않습니다.' : '아직 5일선 근처까지 눌리지 않았습니다. 추격하지 않고 눌림을 기다립니다.'; look = [['ma5', '5일선과 오늘 종가의 거리'], ['today', '오늘 종가']]; }
          days++;
        } else {
          const g = (c / entry - 1) * 100;
          if (c < m10) { a = 3; done = true; why = '종가가 10일선 아래로 내려갔습니다(지지선 종가 이탈). 스윙의 기계적 손절·청산 자리입니다.'; look = [['ma10', '10일선'], ['today', '오늘 종가가 10일선 아래']]; }
          else if (g >= 5 && !half) { a = 2; half = true; why = '진입가 대비 +' + g.toFixed(1) + '%. +5% 넘으면 절반을 먼저 챙기고 나머지는 10일선을 지키는 동안 들고 갑니다.'; look = [['today', '진입 뒤 +5% 넘음']]; }
          else { a = 1; why = '10일선 위에서 추세가 살아 있습니다' + (half ? ' (절반은 이미 익절).' : '. 아직 +5% 전이라 그대로 들고 갑니다.'); look = [['ma10', '10일선 위 유지'], ['today', '오늘 종가']]; }
        }
        const upto = i, st = { hold: hold && a !== 0 ? '보유 중' + (half && a !== 2 ? ' (절반 익절함)' : '') : a === 0 ? '보유 없음' : '보유 없음', flow: r.int(3, 9) };
        qs.push({ tag: SW_OPTS[a], q: 'D+' + (i - base.length + 1) + ' 장 마감 — 오늘 할 일은?', opts: SW_OPTS, a: a, why: why, look: look,
          screen: () => h('div', null, [h('div', { class: 'sc-chips' }, [h('span', { class: 'sc-chip' }, [st.hold]), h('span', { class: 'sc-chip up' }, ['외국인·기관 순매수 ' + st.flow + '일째'])]), MT.dailyChart(bars, { upto: upto, show: 45, mas: [5, 10, 20] })]) });
      }
      return qs;
    } });

  MT.sceneDrill = (id) => D.find((d) => d.id === id);
})(typeof window !== 'undefined' ? window : globalThis);
