/* 퇴근 후 과정 — 판정 훈련 3개. 숫자는 매번 새로 나온다.
   w-plan 거르기·방식·자동주문·살 금액 / w-eve 저녁 후보(일정판과 함께) / w-am 다음 날 아침·회복 재진입·급락장.
   문제 모양: { tag, q, opts, a, noShuffle, why, verdict, know, look, guide, screen } (js/scene/view.js) */
(function (root) {
  const MT = root.MT, N = MT.night;
  const h = (...a) => MT.h(...a);
  const board = (rows, cap) => MT.sceneBoard(rows, cap);
  const V = (k, t) => [k, t], man = (v) => MT.fmt(Math.round(v / 1e4)) + '만 원', won = (v) => MT.fmt(Math.round(v)) + '원';
  const pct = (v) => MT.sgn(v, 1) + '%';
  const know = (id, i) => N.lessons.find((x) => x.id === id).cards[i];
  const one = (r, lo, hi) => Math.round((lo + r() * (hi - lo)) * 10) / 10;

  // ---------- w-plan ----------
  function dayQ(r, kind) {
    const k = kind || r.pick(['go', 'care', 'sell', 'def']);
    const d20 = k === 'go' ? one(r, 0.8, 3) : k === 'care' ? -one(r, 0.6, 2.5) : one(r, 0.3, 1.5);
    const fr = { go: r.int(20, 60) * 100, care: -r.int(5, 40) * 100, sell: -r.int(110, 180) * 100, def: -r.int(110, 180) * 100 }[k], ev = k === 'def' ? r.pick(['오늘 밤 미국 금리 결정', '오늘 밤 미국 물가 발표', '오늘 밤 미국 대형 반도체 실적']) : '없음';
    const O = ['70~100%', '30~50%, 미수 없이', '평소의 5분의 1~절반, 지수와 무관한 종목만', '종가 베팅 0%'], a = { go: 0, care: 1, sell: 2, def: 3 }[k];
    return { tag: '오늘 비중', q: '오늘 단기 매매에 쓸 비중은?', opts: O, a: a, noShuffle: true, kind: k,
      why: { go: '20일선 위이고 외국인이 삽니다. 공격하는 날이지만 100%를 넘기지는 않습니다.', care: '20일선만 깼습니다. 60·120일선은 아직 지키고 있습니다. 30~50%까지만 쓰고 미수는 쓰지 않습니다.', sell: '외국인이 1조 원 넘게 팔았습니다. 큰 발표는 없으니 지수를 따라가지 않는 종목만 작게 합니다.', def: '외국인이 1조 원 넘게 팔고 오늘 밤 큰 발표까지 있습니다. 밤을 넘기지 않습니다.' }[k],
      verdict: { go: V('do', '✅ 공격'), care: V('cond', '⚠️ 조심'), sell: V('cond', '⚠️ 아주 작게'), def: V('no', '⛔ 넘기지 않음') }[k], know: know('W1', 1),
      look: { go: [['ma', '20일선 위'], ['fr', '외국인이 삼']], care: [['ma', '20일선 아래']], sell: [['fr', '1조 원 넘게 팖'], ['ev', '발표는 없음']], def: [['fr', '1조 원 넘게 팖'], ['ev', '오늘 밤 발표']] }[k],
      guide: { act: O[a], size: O[a], exit: '비중을 먼저 정하고 종목을 봄', when: '장 마감 뒤 · 저녁 7시' },
      screen: () => board([['코스피와 20일선', pct(d20) + (d20 > 0 ? ' (위)' : ' (아래)'), MT.upDn(d20), 'ma'], ['60·120일선', '정배열 · 지수가 두 선 위', 'up', 'ml'], ['외국인 순매수', (fr > 0 ? '+' : '−') + MT.fmt(Math.abs(fr)) + '억', MT.upDn(fr), 'fr'], ['큰 발표', ev, '', 'ev']], '오늘 시장') };
  }
  function modeQ(r, kind) {
    const k = kind || r.pick(['now', 'old', 'none']);
    const T = { now: ['지수가 한 해 최고 근처 · 하루 2~4%씩 흔들림', '저녁 7시~8시 볼 수 있음'], old: ['지수가 낮은 자리 · 하루 1% 안쪽으로 잔잔함', '낮에는 못 봄 · 저녁 7시~8시는 볼 수 있음'], none: ['지수가 한 해 최고 근처 · 하루 2~4%씩 흔들림', '저녁에도 아침에도 보기 어려움'] }[k];
    const O = ['지금 방식 — 저녁 종가 베팅 70~80%', '예전 방식 70% + 지금 방식 30%', '종가 베팅을 하지 않고 현금을 늘림', '미수로 스윙을 늘림'], a = { now: 0, old: 1, none: 2 }[k];
    return { tag: '방식 고르기', q: '이 시장과 내 시간에 맞는 방식은?', opts: O, a: a, noShuffle: true, kind: k,
      why: { now: '높은 자리에서 흔들리면 들고 있는 시간을 줄입니다. 저녁에 볼 수 있으니 지금 방식이 맞습니다.', old: '잔잔한 장입니다. 배당·실적 스윙과 자동주문을 중심으로 두고, 저녁에 볼 수 있으니 지금 방식을 조금 섞습니다.', none: '흔들리는 장인데 아침 손절을 누를 수 없습니다. 볼 수 없는 매매는 하지 않습니다.' }[k],
      verdict: { now: V('do', '✅ 저녁 종가 베팅'), old: V('cond', '⚠️ 예전 방식 섞기'), none: V('no', '⛔ 현금') }[k], know: k === 'none' ? know('W1', 3) : know('W2', 2),
      look: [['mk', '시장이 흔들리나'], ['me', '볼 수 있는 시간']], guide: { act: O[a], size: { now: '70~80%', old: '70 : 30', none: '0' }[k], exit: '몇 주마다 다시 판단', when: '한 달에 한 번' },
      screen: () => board([['시장', T[0], '', 'mk'], ['내 시간', T[1], '', 'me']], '시장과 내 시간표') };
  }
  function autoQ(r, kind) {
    const k = kind || r.pick(['off', 'limit', 'line', 'ok']), sup = r.int(20, 90) * 500, tk = MT.tickSize(sup - 1), cut = k === 'line' ? sup : MT.upTicks(sup, -1);
    const tp = MT.roundTick(sup * 1.06), buy = MT.roundTick(sup * 1.02);
    const O = ['감시를 켠다', '손절 주문을 시장가(또는 3~5호가 아래)로 바꾼다', '손절 가격을 지지선 한 호가 아래로 내린다', '그대로 둔다'], a = { off: 0, limit: 1, line: 2, ok: 3 }[k];
    return { tag: '자동주문', q: '저녁에 자동주문을 걸었습니다. 고칠 것은?', opts: O, a: a, noShuffle: true, kind: k,
      why: { off: '저장만 하고 감시가 꺼져 있습니다. 이대로면 내일 아무 일도 일어나지 않습니다.', limit: '딱 맞춘 지정가 손절은 갭하락으로 더 낮게 시작하면 안 팔리고 남습니다.', line: '지지선 ' + won(sup) + '에 딱 맞춰 걸었습니다. 살짝 찍고 오를 때 팔려 버립니다. 한 호가(' + MT.fmt(tk) + '원) 아래에 둡니다.', ok: '세 가격이 있고, 손절은 한 호가 아래 시장가이며, 감시도 켜져 있습니다.' }[k],
      verdict: k === 'ok' ? V('do', '✅ 이대로') : V('cond', '⚠️ 고치고 시작'), know: { off: know('W8', 1), limit: know('W8', 2), line: know('W8', 0), ok: know('W8', 1) }[k],
      look: { off: [['on', '감시 꺼짐']], limit: [['type', '지정가 손절']], line: [['cut', '지지선과 같은 값'], ['sup', '지지선']], ok: [['cut', '한 호가 아래'], ['type', '시장가'], ['on', '켜짐']] }[k],
      guide: { act: O[a], size: '현금 · 계획 금액', exit: '손절은 정규장 시장가', when: '저녁 8시 뒤' },
      screen: () => board([['지지선', won(sup), '', 'sup'], ['매수', won(buy) + '에 닿으면', '', 'buy'], ['익절', won(tp), 'up', 'tp'], ['손절', won(cut) + ' 아래로 가면', 'dn', 'cut'], ['손절 주문', k === 'limit' ? '지정가 ' + won(cut) : '시장가', '', 'type'], ['감시', k === 'off' ? '꺼짐' : '켜짐', '', 'on']], '자동주문 설정') };
  }
  function sizeQ(r) {
    const cut = r.pick([1.5, 2]), risk = r.int(3, 20) * 1e4, max = risk / cut * 100, over = r() < 0.5, plan = Math.round(max * (over ? r.pick([1.5, 2, 3]) : r.pick([0.6, 0.8, 0.9])) / 1e5) * 1e5;
    const O = ['계획대로 산다', '금액을 줄인다', '손절을 더 넓힌다', '손절을 없앤다'];
    return { tag: '살 금액', q: '이 계획대로 사도 됩니까?', opts: O, a: over ? 1 : 0, noShuffle: true, kind: over ? 'over' : 'in', max: max, plan: plan,
      why: won(risk) + ' ÷ ' + cut / 100 + ' = 최대 약 ' + man(max) + '입니다. ' + (over ? '계획이 더 크니 줄입니다. 손절을 넓혀 맞추면 잃는 돈이 커집니다.' : '계획이 그 안입니다.'),
      verdict: over ? V('cond', '⚠️ 금액 줄이기') : V('do', '✅ 계획 안'), know: know('W9', 0), look: [['risk', '잃어도 되는 돈'], ['cut', '손절 폭'], ['plan', '최대 ' + man(max)]],
      guide: { act: over ? '최대 금액 아래로 줄임' : '계획대로', size: '최대 ' + man(max), exit: '−' + cut + '%', when: '사기 전' },
      screen: () => board([['한 번에 잃어도 되는 돈', won(risk), '', 'risk'], ['손절', '−' + cut + '%', 'dn', 'cut'], ['사려는 금액', man(plan), '', 'plan']], '매수 계획') };
  }
  const STOPS = [
    ['오늘 원금 대비 −3.2%, 세 번 연속 손절', '오늘은 끝낸다', 'day', '하루 한도와 연속 손절 둘 다 걸렸습니다. 앱을 끄고 나갑니다.'],
    ['이달 최고 +200만 원 → 지금 +130만 원', '이달은 끝낸다', 'month', '번 돈의 35%를 돌려줬습니다. 30%를 넘기면 그달은 끝입니다.'],
    ['계좌가 최고점보다 −11%', '며칠 쉬고 원인부터 찾는다', 'acct', '−10%를 넘었습니다. 금액을 늘려 되찾으려 하지 않고 쉽니다.'],
    ['기록 40번, 손절 지킨 비율 88%. 미수를 써 볼까 함', '봉인을 그대로 둔다', 'seal', '100번 기록, 6개월 연속 흑자, 지킨 비율 95%를 채우지 못했습니다.'],
  ];
  function stopQ(r) {
    const x = r.pick(STOPS), O = MT.sceneGen.shuffle(r, STOPS.map((y) => y[1]));
    return { tag: '브레이크', q: '지금 할 일은?', opts: O, a: O.indexOf(x[1]), noShuffle: true, kind: x[2], why: x[3], verdict: V('no', '⛔ 멈춤'), know: x[2] === 'seal' ? know('W9', 3) : know('W9', 1), look: [['now', '정해 둔 선을 넘었나']],
      guide: { act: x[1], size: '0', exit: '돈을 더 넣지 않음', when: '선에 닿은 즉시' }, screen: () => board([['지금 상태', x[0], '', 'now']], '내 계좌') };
  }

  // ---------- w-eve : 일정판(달력) + 후보 표 ----------
  const TODAY = 9; // 일정판의 오늘은 늘 월요일 칸
  const SECT = [['로봇', '로봇 박람회'], ['반도체', '반도체 전시회'], ['바이오', '암 학회'], ['조선', '조선 해양 전시회'], ['2차전지', '배터리 박람회']];
  const RISK = ['미국 금리 결정', '미국 물가 발표', '미국 대형 반도체 실적'];
  // 두 주짜리 일정판: 오늘 · 날짜마다 일정 하나. ev = [{ at: 오늘부터 며칠 뒤, t, risk }]
  function calendar(today, ev, marks) {
    const cells = [];
    for (let i = 0; i < 10; i++) {
      const add = i + Math.floor(i / 5) * 2, e = ev.find((x) => x.at === i); // 월~금 두 줄, 주말은 건너뜀
      cells.push(h('div', { class: 'w-day' + (i === 0 ? ' today' : '') + (e ? (e.risk ? ' risk' : ' ev') : ''), 'data-spot': e ? e.spot : i === 0 ? 'today' : 'd' + i }, [h('b', null, [String(today + add) + (i === 0 ? ' 오늘' : '')]), e ? h('span', null, [(e.risk ? '⚠ ' : '★ ') + e.t]) : null].filter(Boolean)));
    }
    return h('div', { class: 'w-cal', role: 'img', 'aria-label': '일정판: ' + (ev.map((x) => (x.at === 0 ? '오늘 밤 ' : x.at + '거래일 뒤 ') + x.t).join(', ') || '일정 없음') }, ['월', '화', '수', '목', '금'].map((x) => h('div', { class: 'w-wd' }, [x])).concat(cells));
  }
  const CASES = {
    all: '수급 · 차트 · 일정 셋이 겹칩니다. 계획한 금액을 다 씁니다.', two: '수급과 차트는 좋지만 이어지는 일정이 없습니다. 절반쯤 합니다.',
    onlyEv: '일정은 가깝지만 외국인·기관이 팔고 차트도 20일선 아래입니다. 일정만으로는 사지 않습니다.', nas: '나스닥 선물이 −1%를 넘겨 빠졌습니다. 포기하는 선입니다.',
    risk: '일정판에 오늘 밤 큰 발표가 있습니다. 포기하는 선입니다.', chase: '정규장 종가보다 +5% 넘게 떠 있고 신고가도 크게 넘었습니다. 보내 줍니다.', first: '오늘 처음 튄 종목입니다. 내일도 이어질지 확인되지 않았습니다.',
    sell: '일정이 바로 내일이고 기대감으로 이미 올랐습니다. 새로 사지 않습니다. 들고 있었다면 파는 자리입니다.',
  };
  function eveQ(r, kind) {
    const k = kind || r.pick(Object.keys(CASES)), s = r.pick(SECT), good = k !== 'onlyEv';
    const val = r.int(9, 30) * 100, prog = Math.round(val * r.int(11, 15) / 100), nas = k === 'nas' ? -one(r, 1.2, 2) : one(r, -0.4, 0.7);
    const ev = [];
    if (k === 'all' || k === 'onlyEv') ev.push({ at: r.int(3, 6), t: s[1], spot: 'ev' }); // 며칠 남은 일정
    if (k === 'sell') ev.push({ at: 1, t: s[1], spot: 'ev' });
    if (k === 'risk') ev.push({ at: 0, t: r.pick(RISK), risk: true, spot: 'ev' }); else if (k === 'all' || k === 'two') ev.push({ at: r.int(7, 9), t: r.pick(RISK), risk: true, spot: 'rk' });
    const R = r.pick([10000, 20000, 50000]), close = MT.roundTick(R * 0.99), high = MT.roundTick(R * 1.025), now = MT.roundTick(k === 'chase' ? close * (1 + one(r, 6, 9) / 100) : k === 'onlyEv' ? close * 1.002 : R * 1.01);
    const up = k === 'sell' ? '최근 5일 +' + r.int(12, 18) + '%' : k === 'first' ? '어제까지 조용, 오늘 처음 +' + r.int(8, 12) + '%' : k === 'onlyEv' ? '최근 이틀 하락' : '어제 +' + r.int(3, 6) + '%, 오늘 +' + r.int(4, 7) + '%';
    const O = ['계획한 금액을 다 써서 나눠 산다', '절반쯤만 나눠 산다', '사지 않는다'], a = k === 'all' ? 0 : k === 'two' ? 1 : 2;
    const L = { all: [['flow', '양매수'], ['px', '신고가 바로 아래'], ['ev', '며칠 뒤 이어지는 일정']], two: [['flow', '양매수'], ['px', '신고가 바로 아래'], ['cal', '이어지는 일정 없음']], onlyEv: [['flow', '외국인·기관이 팖'], ['ma', '20일선 아래']], nas: [['nas', '−1%를 넘김']], risk: [['ev', '오늘 밤 큰 발표']], chase: [['px', '정규장 종가 ' + pct((now / close - 1) * 100)], ['hi', '신고가를 크게 넘음']], first: [['up', '어제도 강했나 → 아니오']], sell: [['ev', '바로 내일'], ['up', '이미 많이 오름']] }[k];
    return { tag: '저녁 후보', q: '저녁 7시 30분입니다. ' + s[0] + ' 대표 종목을 어떻게 합니까? (평소 계획 금액 안에서)', opts: O, a: a, noShuffle: true, kind: k, vals: { nas: nas, now: now, close: close, high: high, val: val, prog: prog },
      why: CASES[k], verdict: k === 'all' ? V('do', '✅ 계획 금액') : k === 'two' ? V('cond', '⚠️ 절반') : V('no', '⛔ 사지 않음'),
      know: { all: know('W3', 2), two: know('W3', 2), onlyEv: know('W3', 2), nas: know('W5', 1), risk: know('W5', 1), chase: know('W5', 2), first: know('W4', 1), sell: know('W3', 3) }[k], look: L,
      guide: { act: O[a], size: k === 'all' ? '계획 금액' : k === 'two' ? '절반' : '0', exit: a < 2 ? '다음 날 산 값 +2~5% 절반 · −1.5%' : '다음 날 다시 봄', when: '19:30~19:50, 지정가' },
      screen: () => h('div', { class: 'w-eve' }, [h('div', { 'data-spot': 'cal' }, [h('p', { class: 'w-cap' }, ['내 일정판 (★ 업종 일정 · ⚠ 시장 전체가 흔들릴 날)']), calendar(TODAY, ev)]),
        board([['나스닥 선물', pct(nas), MT.upDn(nas), 'nas'], ['거래대금 · 프로그램', MT.fmt(val) + '억 · ' + (good ? '+' + prog : '−' + Math.round(prog / 2)) + '억', '', 'val'], ['외국인 · 기관 (18시 확정)', good ? '둘 다 순매수' : '둘 다 순매도', good ? 'up' : 'dn', 'flow'],
          ['이동평균선', good ? '정배열' : '20일선 아래', '', 'ma'], ['최근 흐름', up, '', 'up'], ['정규장 종가 → 지금', won(close) + ' → ' + won(now), MT.upDn(now - close), 'px'], ['최근 신고가', won(high), '', 'hi']], s[0] + ' 대표 종목')]) };
  }

  // ---------- w-am ----------
  function amQ(r, kind) {
    const k = kind || r.pick(['gap', 'big', 'cut', 'dip', 'late', 'pre']), buy = r.int(20, 90) * 500;
    const g = { gap: one(r, 2.2, 4.6), big: one(r, 5.6, 8), cut: -one(r, 0.6, 1.4), dip: -one(r, 0.3, 0.9), late: one(r, 0.1, 0.6), pre: -one(r, 1.6, 2.4) }[k];
    const at = { gap: '09:00', big: '09:00', cut: '09:02', dip: '09:01', late: '10:4' + r.int(0, 9), pre: '08:' + r.int(10, 25) }[k], now = MT.roundTick(buy * (1 + g / 100)), real = (now / buy - 1) * 100;
    const pg = { gap: r.int(5, 20), big: r.int(5, 20), cut: -r.int(8, 30), dip: r.int(8, 25), late: 0, pre: null }[k];
    const O = ['절반 이상 팔고 나머지는 시가를 본다', '지금 전부(또는 대부분) 정리한다', '아직 팔지 않고 09:03까지 본다', '더 사서 평단을 낮춘다'], a = { gap: 0, big: 1, cut: 1, dip: 2, late: 1, pre: 1 }[k];
    return { tag: '아침 정리', q: '어제저녁에 산 종목입니다. 지금 할 일은?', opts: O, a: a, noShuffle: true, kind: k, pct: real,
      why: { gap: '산 값에서 ' + pct(real) + '입니다. +2~5%면 절반 이상을 먼저 챙깁니다.', big: pct(real) + '로 노린 폭보다 크게 나왔습니다. 시가 근처에서 대부분 정리합니다.', cut: '산 값 아래이고 프로그램도 팝니다. 둘이 함께면 −1.5%까지 기다리지 않고 바로 끝냅니다.', dip: '산 값 아래지만 프로그램은 사고 있습니다. 09:03까지 보되 −1.5%에 닿으면 자릅니다.', late: '10:30이 지났습니다. 안 나온 움직임을 오후까지 기다리지 않습니다.', pre: '장 시작 전에 이미 −1.5%를 넘겼습니다. 몇 호가 아래 지정가로 먼저 나옵니다.' }[k],
      verdict: { gap: V('do', '✅ 절반 이상 익절'), big: V('do', '✅ 대부분 정리'), cut: V('no', '⛔ 지금 정리'), dip: V('cond', '⚠️ 3분만 본다'), late: V('cond', '⚠️ 오전 안에 끝'), pre: V('no', '⛔ 지금 정리') }[k], know: { gap: know('W6', 1), big: know('W6', 1), cut: know('W6', 2), dip: know('W6', 2), late: know('W6', 4), pre: know('W6', 2) }[k],
      look: { gap: [['px', pct(real)]], big: [['px', pct(real)]], cut: [['px', '산 값 아래'], ['pg', '프로그램 매도']], dip: [['px', '산 값 아래'], ['pg', '프로그램 매수']], late: [['at', '10:30이 지남']], pre: [['at', '장 시작 전'], ['px', '−1.5%를 넘김']] }[k],
      guide: { act: O[a], size: '새로 사지 않음', exit: k === 'dip' ? '−1.5% 또는 09:03' : k === 'gap' ? '오늘 시가 이탈' : '지금', when: at },
      screen: () => board([['시각', at + (k === 'pre' ? ' (장 시작 전 시장)' : ''), '', 'at'], ['내가 산 값', won(buy), '', 'buy'], ['지금 값', won(now) + ' (' + pct(real) + ')', MT.upDn(real), 'px'], ['프로그램', pg == null ? '장 시작 전이라 없음' : pg === 0 ? '거의 움직임 없음' : (pg > 0 ? '+' : '−') + Math.abs(pg) + '억', pg ? MT.upDn(pg) : '', 'pg']], '다음 날 아침') };
  }
  function backQ(r, kind) {
    const k = kind || r.pick(['yes', 'below', 'angry', 'three']), sold = r.int(20, 90) * 500, now = MT.roundTick(sold * (k === 'below' ? 0.985 : 1.012));
    const O = ['조건을 다시 확인하고 산다', '아직 사지 않고 본다', '이 종목은 뺀다'], a = { yes: 0, below: 1, angry: 1, three: 2 }[k];
    return { tag: '회복 재진입', q: '한 번 판 종목입니다. 다시 살까요?', opts: O, a: a, noShuffle: true, kind: k,
      why: { yes: '판 값을 되찾고 버티며 수급도 그대로입니다. 처음 살 때의 조건을 다시 확인하고 삽니다.', below: '아직 판 값 아래입니다. 회복한 것이 아닙니다.', angry: '판 지 1분입니다. 버티는지 확인할 시간이 없었습니다. 지금 사면 복수 매매입니다.', three: '같은 종목에서 세 번 손절했습니다. 나와 맞지 않는 종목으로 봅니다.' }[k],
      verdict: { yes: V('do', '✅ 조건 확인 뒤'), below: V('cond', '⚠️ 기다림'), angry: V('no', '⛔ 지금은 안 됨'), three: V('no', '⛔ 뺌') }[k], know: know('W7', 1),
      look: { yes: [['px', '판 값 위'], ['time', '버팀']], below: [['px', '판 값 아래']], angry: [['time', '1분밖에 안 됨']], three: [['cnt', '세 번째 손절']] }[k],
      guide: { act: O[a], size: k === 'yes' ? '처음 계획 안' : '0', exit: '판 값을 다시 깨면', when: '19:30~19:50' },
      screen: () => board([['내가 판 값', won(sold), '', 'sold'], ['지금 값', won(now), MT.upDn(now - sold), 'px'], ['판 뒤 시간', k === 'angry' ? '1분' : '40분 · ' + (k === 'below' ? '아직 못 넘음' : '20분째 판 값 위'), '', 'time'], ['외국인 · 기관', '둘 다 순매수', 'up', 'flow'], ['이 종목 손절', { yes: '없음', below: '없음', angry: '방금 한 번', three: '이번 달 세 번' }[k], '', 'cnt']], '판 종목 다시 보기') };
  }
  function crashQ(r, kind) {
    const k = kind || r.pick(['first', 'fut', 'ok']), d1 = -one(r, 6, 10), d2 = -one(r, 5, 8), fut = k === 'ok' ? one(r, 0.6, 1.5) : -one(r, 0.8, 2);
    const O = ['현금으로, 평소보다 작게 종가 베팅', '아직 사지 않는다', '미수로 크게 산다'], a = k === 'ok' ? 0 : 1;
    return { tag: '급락장', q: '급락장의 저녁입니다. 되돌림을 노려도 됩니까?', opts: O, a: a, noShuffle: true, kind: k,
      why: { first: '크게 빠진 것이 이번이 처음입니다. 두 번째 급락 뒤에, 미국 선물이 돌아서는지까지 봅니다.', fut: '두 번 빠졌지만 미국 선물이 아직 내려가고 있습니다. 오름으로 돌아서는 것을 보고 합니다.', ok: '두 번 크게 빠졌고, 미국 선물이 올랐고, 반도체에 돈이 들어왔습니다. 그래도 현금으로 작게 합니다.' }[k],
      verdict: k === 'ok' ? V('cond', '⚠️ 현금으로 작게') : V('no', '⛔ 아직'), know: know('W7', 0), look: { first: [['drop', '첫 급락'], ['fut', '선물도 하락']], fut: [['fut', '아직 하락']], ok: [['drop', '두 번째 급락 뒤'], ['fut', '오름으로 돌아섬'], ['flow', '돈이 들어옴']] }[k],
      guide: { act: O[a], size: k === 'ok' ? '평소보다 작게, 현금' : '0', exit: '다음 날 오전', when: '19:30 뒤' },
      screen: () => board([['코스피 급락', k === 'first' ? '오늘 ' + pct(d1) + ' (처음)' : '지난주 ' + pct(d1) + ', 어제 ' + pct(d2), 'dn', 'drop'], ['나스닥 선물', pct(fut), MT.upDn(fut), 'fut'], ['외국인 · 기관', k === 'ok' ? '반도체를 다시 삼' : '모두 순매도', k === 'ok' ? 'up' : 'dn', 'flow']], '급락장 저녁') };
  }

  const mix = (r, a) => MT.sceneGen.shuffle(r, a).map((f) => f());
  const pickN = (r, list, n) => MT.sceneGen.shuffle(r, list).slice(0, n);
  N.scenes = [
    { id: 'w-eve', title: '저녁 7시 반 — 일정판과 후보 보고 정하기', ref: '3~5장', sees: '두 주짜리 일정판 · 나스닥 선물 · 확정 수급 · 거래대금 · 정규장 종가와 지금 값',
      intro: '일정판과 후보 표를 같이 보고 계획 금액을 다 쓸지, 절반만 할지, 사지 않을지 정합니다. 여덟 가지 가운데 여섯이 나옵니다.',
      set: (r) => mix(r, ['all', 'two'].concat(pickN(r, ['onlyEv', 'nas', 'risk', 'chase', 'first', 'sell'], 4)).map((k) => () => eveQ(r, k))) },
    { id: 'w-am', title: '다음 날 아침 · 다시 살 때 · 급락장', ref: '6~7장', sees: '시각 · 내가 산 값 · 지금 값 · 프로그램 / 판 값과 회복 / 급락 횟수와 미국 선물',
      intro: '아침에 절반을 팔지, 지금 끊을지, 3분만 더 볼지 고릅니다. 판 종목을 다시 살 때와 급락장 저녁도 함께 나옵니다.',
      set: (r) => mix(r, pickN(r, ['gap', 'big', 'late', 'pre'], 2).concat(['cut', 'dip']).map((k) => () => amQ(r, k)).concat([() => backQ(r, r.pick(['yes', 'yes', 'below', 'angry', 'three'])), () => crashQ(r)])) },
    { id: 'w-plan', title: '거르기 · 방식 · 자동주문 · 계좌', ref: '1~2장 · 8~9장', sees: '코스피와 20일선 · 외국인 · 큰 발표 / 자동주문 설정표 / 매수 계획 / 계좌 상태',
      intro: '오늘 비중, 방식 고르기, 자동주문 점검, 살 금액, 브레이크를 한 번씩 봅니다.',
      set: (r) => mix(r, [() => dayQ(r), () => dayQ(r, r.pick(['go', 'def'])), () => modeQ(r), () => autoQ(r), () => sizeQ(r), () => stopQ(r)]) },
  ];
  N.kinds = { day: dayQ, mode: modeQ, auto: autoQ, size: sizeQ, stop: stopQ, eve: eveQ, am: amQ, back: backQ, crash: crashQ };
  N.calendar = calendar;
})(typeof window !== 'undefined' ? window : globalThis);
