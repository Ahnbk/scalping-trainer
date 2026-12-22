/* 시가 베팅 정석 판정 훈련 (v25): 갭 구간 · 예상체결 · NXT 모양 · 사는 자리 · 파는 규칙 · 종배와 구분 — 여섯 순간.
   숫자 기준은 openbet-std.js의 GAP과 레슨 카드를 그대로 쓴다. jongga-high 다음에 넣는다. */
(function (root) {
  const MT = root.MT, S = MT.openbetStd;
  const board = (rows, cap) => MT.sceneBoard(rows, cap);
  const know = (li, ci) => S.lessons[li].cards[ci];
  const won = (v) => MT.fmt(Math.round(v)) + '원';
  const pct = (v) => MT.sgn(v, 1) + '%';
  const gapOf = (a, b) => (a / b - 1) * 100;
  const V = (k, t) => [k, t];

  function gapQ(r, kind) {
    const k = kind || r.pick(['down', 'flat', 'best', 'best', 'high', 'over']);
    const g = { down: -r.int(12, 40), flat: r.int(4, 15), best: r.int(26, 64), high: r.int(76, 94), over: r.int(108, 160) }[k] / 10;
    const prev = r.int(60, 380) * 100, open = MT.roundTick(prev * (1 + g / 100)), gap = gapOf(open, prev);
    const O = ['거른다', '시가 재돌파가 확인되면 절반만', '시가 재돌파가 확인되면 계획 금액', '1~3분 눌린 뒤 시가를 다시 넘을 때만, 절반'];
    const a = { down: 0, over: 0, flat: 1, best: 2, high: 3 }[k];
    const rows = [['전일 종가', won(prev), '', 'prev'], ['시가', won(open), MT.upDn(gap), 'open'], ['재료 · 수급 · 테마 · 일봉', '넷 다 채움', '', 'four'], ['08:59 예상 거래대금', '기준 넘음', '', 'amt']];
    const why = { down: '전일 종가보다 낮게 시작했습니다(' + pct(gap) + '). 밤사이 파는 힘이 이긴 것이라 초보는 거릅니다.',
      flat: pct(gap) + '는 보합~+2% 구간입니다. 힘이 약하니 시가 재돌파가 확인된 뒤 절반만 합니다.',
      best: pct(gap) + '는 +2~+7%, 가장 좋은 구간입니다. 그래도 사는 때는 시가 재돌파가 확인된 뒤입니다.',
      high: pct(gap) + '는 +7~+10% 구간입니다. 차익 매물이 많아 먼저 눌리는지 보고, 시가를 다시 넘을 때 절반만 합니다.',
      over: pct(gap) + '는 +10% 이상입니다. 재료가 좋아도 차익 매물이 커서 거릅니다.' }[k];
    return { tag: '갭', q: '갭을 계산해 보십시오. 어떻게 합니까?', opts: O, a: a, noShuffle: true, gap: gap, kind: k,
      why: won(open) + ' ÷ ' + won(prev) + ' − 1 = ' + pct(gap) + '. ' + why,
      verdict: a === 0 ? V('no', '⛔ 거르는 구간') : k === 'best' ? V('do', '✅ 가장 좋은 구간') : V('cond', '⚠️ 절반만'), know: know(1, 0),
      look: [['prev', '전일 종가'], ['open', '시가 — 갭 ' + pct(gap)]],
      guide: { act: O[a], size: a === 0 ? '0' : k === 'best' ? '계획 금액' : '계획의 절반', exit: a === 0 ? '—' : '시가 이탈 · 늦어도 −2%', when: '09:03 뒤 시가 재돌파' }, screen: () => board(rows, '09:00 시가') };
  }

  function auctionQ(r) {
    const k = r.pick(['theme', 'large', 'thin', 'fake', 'early']), big = k === 'large' || (k !== 'thin' && k !== 'theme' && r() < 0.4);
    const amt = k === 'thin' ? r.int(3, 9) : big ? r.int(12, 24) * 10 : r.int(24, 55);
    const g = r.int(30, 62) / 10, after = r.int(3, 12) / 10;
    const O = ['후보로 남긴다', '오늘은 지운다', '아직 판단하지 않는다 — 08:58에 다시 본다'];
    const a = { theme: 0, large: 0, thin: 1, fake: 1, early: 2 }[k];
    const rows = [['지금', k === 'early' ? '08:4' + r.int(0, 9) : k === 'fake' ? '08:59:45' : '08:59:20', '', 'now'], ['종목', big ? '대형 주도주' : '테마 중소형주', '', 'stk'],
      ['예상체결가', k === 'fake' ? pct(g) + ' → ' + pct(after) + '로 급락' : pct(g), k === 'fake' ? 'dn' : 'up', 'px'], ['예상 거래대금', MT.fmt(amt) + '억 원', '', 'amt'],
      ['매수 호가', k === 'fake' ? '1~3호가 큰 물량이 방금 사라짐' : k === 'early' ? '큰 물량이 들어왔다 나갔다 함' : '예상가와 수량이 함께 조금씩 늘어남', '', 'book']];
    const why = { theme: '테마 중소형주 기준 20~30억 원을 넘었고(' + amt + '억 원) 예상가와 수량이 함께 늘었습니다. 후보로 남기고 시가 재돌파를 기다립니다.',
      large: '대형주 기준 100억 원을 넘었고(' + amt + '억 원) 예상가와 수량이 함께 늘었습니다. 후보로 남깁니다.',
      thin: '예상 거래대금이 ' + amt + '억 원입니다. 10억 원 미만은 호가가 얇아 손절할 때 크게 미끄러집니다.',
      fake: '마감 직전에 받치던 매수가 사라지며 예상가가 무너졌습니다. 가짜 주문이었을 가능성이 커서 지웁니다.',
      early: '08:55 전입니다. 넣었다 빼는 주문이 많아 이 숫자로는 정하지 않습니다.' }[k];
    return { tag: '예상체결', q: '장전 예상체결입니다. 이 후보를 어떻게 합니까?', opts: O, a: a, noShuffle: true, why: why,
      verdict: a === 0 ? V('do', '✅ 후보 유지') : a === 1 ? V('no', '⛔ 지운다') : V('cond', '⚠️ 08:58에 다시'), know: know(1, k === 'early' ? 1 : 2),
      look: { theme: [['amt', '20억 원 이상']], large: [['amt', '100억 원 이상']], thin: [['amt', '10억 원 미만']], fake: [['book', '받치던 매수가 사라짐'], ['px', '예상가 급락']], early: [['now', '08:55 전']] }[k],
      guide: { act: O[a], size: '아직 0 — 사는 때는 09:03 뒤', exit: '—', when: '08:58~08:59' }, screen: () => board(rows, '장전 동시호가') };
  }

  function nxtQ(r) {
    const k = r.pick(['hot', 'quiet', 'digest', 'thin']);
    const hi = { hot: r.int(80, 125), quiet: r.int(8, 28), digest: r.int(60, 90), thin: r.int(50, 90) }[k] / 10;
    const end = { hot: hi - r.int(2, 8) / 10, quiet: hi - r.int(1, 5) / 10, digest: r.int(2, 14) / 10, thin: hi - r.int(1, 6) / 10 }[k];
    const amt = k === 'thin' ? r.int(4, 9) : r.int(40, 180);
    const O = ['따라 사지 않는다 — 눌린 뒤 고점을 다시 넘는지만 본다', '먼저 볼 후보로 올리고 시가 재돌파를 기다린다', '시가를 지키고 NXT 고점을 다시 넘을 때만 산다', '거른다 — 거래대금이 너무 적다'];
    const a = { hot: 0, quiet: 1, digest: 2, thin: 3 }[k];
    const rows = [['NXT 최고', pct(hi), 'up', 'hi'], ['NXT 08:50 끝값', pct(end), MT.upDn(end), 'end'], ['NXT 거래대금', amt + '억 원', '', 'amt'],
      ['08:55 뒤 예상 거래대금', k === 'quiet' ? '갑자기 크게 늚' : k === 'thin' ? r.int(3, 8) + '억 원' : '보통', '', 'pre']];
    const why = { hot: 'NXT에서 이미 ' + pct(hi) + '까지 오른 과열형입니다. 정규장이 열리면 차익 매물이 나오기 쉬워 따라 사지 않습니다.',
      quiet: 'NXT는 ' + pct(hi) + ' 안에서 조용했고 08:55 뒤 돈이 몰립니다. 팔 사람이 적은 준비형이라 먼저 봅니다. 사는 자리는 똑같이 시가 재돌파입니다.',
      digest: 'NXT에서 ' + pct(hi) + '까지 올랐다가 ' + pct(end) + '로 식은 소화형입니다. 시가를 지키고 NXT 고점을 다시 넘어야 힘이 돌아온 것입니다.',
      thin: 'NXT 거래대금이 ' + amt + '억 원뿐이고 예상 거래대금도 10억 원 미만입니다. 적은 돈으로 만든 갭이라 믿기 어렵습니다.' }[k];
    return { tag: 'NXT', q: '아침 NXT 프리마켓이 끝났습니다. 어떻게 봅니까?', opts: O, a: a, noShuffle: true, why: why,
      verdict: { hot: V('no', '⛔ 과열형 — 따라 사지 않기'), quiet: V('do', '✅ 준비형 — 먼저 볼 후보'), digest: V('cond', '⚠️ 소화형 — 고점 재돌파만'), thin: V('no', '⛔ 대금 부족') }[k], know: know(1, 3),
      look: { hot: [['hi', 'NXT에서 이미 크게 오름']], quiet: [['hi', '조용한 NXT'], ['pre', '08:55 뒤 돈이 몰림']], digest: [['hi', '올랐다가'], ['end', '보합 근처로 식음']], thin: [['amt', '거래대금이 적음'], ['pre', '10억 원 미만']] }[k],
      guide: { act: O[a], size: a === 3 ? '0' : k === 'quiet' ? '갭 구간표대로' : '계획의 절반', exit: a === 3 ? '—' : '시가 이탈 · 늦어도 −2%', when: '09:03 뒤' }, screen: () => board(rows, '08:55 NXT 정리') };
  }

  function entryQ(r) {
    const k = r.pick(['early', 'cross', 'under', 'break']);
    const prev = r.int(60, 190) * 100, open = MT.roundTick(prev * (1 + r.int(35, 58) / 1000));
    const up = (n) => { let p = open; for (let i = 0; i < Math.abs(n); i++) p += (n > 0 ? 1 : -1) * MT.tickSize(p); return p; };
    const now = k === 'early' ? up(r.int(3, 6)) : k === 'cross' ? up(r.int(1, 3)) : k === 'under' ? MT.roundTick(open * 0.985) : MT.roundTick(prev * 0.992);
    const O = ['지금 산다', '지켜본다', '후보에서 뺀다'];
    const a = { early: 1, cross: 0, under: 1, break: 2 }[k];
    const rows = [['지금', k === 'early' ? '09:0' + r.int(0, 2) : '09:0' + r.int(4, 7), '', 'now'], ['전일 종가', won(prev), '', 'prev'], ['시가', won(open) + ' (' + pct(gapOf(open, prev)) + ')', '', 'open'], ['현재가', won(now), MT.upDn(now - open), 'px'],
      ['프로그램', k === 'cross' ? '매수로 전환' : k === 'early' ? '아직 방향 없음' : k === 'under' ? '매도 줄어듦' : '매도 이어짐', k === 'cross' ? 'up' : k === 'break' ? 'dn' : '', 'prog'], ['큰 체결', k === 'cross' ? '붉은 ' + r.int(3, 5) + ',000만 원 체결 이어짐' : '없음', k === 'cross' ? 'up' : '', 'tr']];
    const why = { early: '09:03 전입니다. 값이 시가 위여도 개장 3분은 위아래로 크게 흔들립니다. 지켜봅니다.',
      cross: '개장 매물을 받아 내고 시가 ' + won(open) + '을 다시 넘었고, 프로그램 매수 전환과 큰 붉은 체결이 함께 나왔습니다. 손절선은 시가 바로 아래입니다.',
      under: '전일 종가는 지키고 매도도 줄었지만, 아직 시가 ' + won(open) + ' 아래입니다. 다시 넘을 때까지 기다립니다.',
      break: '전일 종가 ' + won(prev) + '까지 깨졌습니다. 갭이 모두 사라졌으니 이 종목은 오늘 끝입니다.' }[k];
    return { tag: '사는 자리', q: '계획한 후보입니다. 지금 어떻게 합니까?', opts: O, a: a, noShuffle: true, why: why,
      verdict: { early: V('cond', '⚠️ 09:03까지 관측'), cross: V('do', '✅ 시가 재돌파'), under: V('cond', '⚠️ 시가 아래 — 대기'), break: V('no', '⛔ 전일 종가 이탈') }[k], know: know(2, 0),
      look: { early: [['now', '09:03 전']], cross: [['px', '시가 위로 다시'], ['prog', '매수 전환'], ['tr', '큰 붉은 체결']], under: [['px', '아직 시가 아래']], break: [['px', '전일 종가 아래']] }[k],
      guide: { act: O[a], size: k === 'cross' ? '갭 구간표대로' : '0', exit: k === 'cross' ? won(open) + ' 이탈 · 늦어도 −2%' : '—', when: '09:03 뒤 시가 재돌파' }, screen: () => board(rows, '개장 직후') };
  }

  function manageQ(r) {
    const k = r.pick(['half', 'stop', 'time', 'prog']);
    const open = MT.roundTick(r.int(80, 190) * 100), buy = MT.roundTick(open * 1.003);
    const x = { half: r.int(11, 19) / 1000, stop: -r.int(8, 14) / 1000, time: r.int(1, 5) / 1000, prog: r.int(24, 38) / 1000 }[k];
    const now = MT.roundTick(buy * (1 + x)), min = k === 'time' ? r.int(10, 13) : r.int(2, 6);
    const O = ['절반 익절, 나머지는 신호를 본다', '전량 정리한다', '더 산다', '오를 때까지 그대로 둔다'];
    const a = k === 'half' ? 0 : 1;
    const rows = [['산 뒤', min + '분', '', 'min'], ['시가', won(open), '', 'open'], ['산 값', won(buy), '', 'buy'], ['현재가', won(now) + ' (' + pct(gapOf(now, buy)) + ')', MT.upDn(now - buy), 'px'],
      ['남은 수량', k === 'prog' ? '절반 (절반은 이미 익절)' : '전부', '', 'qty'], ['프로그램', { half: '매수 이어짐', stop: '매도', time: '거의 없음', prog: '매도로 전환' }[k], { half: 'up', stop: 'dn', time: '', prog: 'dn' }[k], 'prog']];
    const why = { half: '+1~2%에 들어왔고 프로그램도 아직 삽니다. 절반을 챙기고 나머지는 프로그램 매도 전환이나 시가 이탈을 기다립니다.',
      stop: '현재가가 시가 ' + won(open) + ' 아래입니다. −2%가 아직 안 됐어도 시가 이탈이 먼저 왔으니 자릅니다.',
      time: min + '분이 지나도 +1%를 못 갔습니다. 노린 힘이 안 나온 것이니 시간으로 정리합니다.',
      prog: '절반은 챙겼고, 끌어올리던 프로그램이 매도로 돌았습니다. 값이 버틸 때 나머지를 정리합니다.' }[k];
    return { tag: '파는 규칙', q: '시가 재돌파에서 샀습니다. 지금 어떻게 합니까?', opts: O, a: a, noShuffle: true, why: why,
      verdict: { half: V('do', '✅ 절반 익절'), stop: V('no', '⛔ 시가 이탈 — 손절'), time: V('no', '⛔ 10분 규칙 — 정리'), prog: V('do', '✅ 나머지 정리') }[k], know: know(2, 2),
      look: { half: [['px', '+1~2% 도달'], ['prog', '아직 매수']], stop: [['px', '시가 아래'], ['open', '손절선']], time: [['min', '10분 지남'], ['px', '+1% 미달']], prog: [['prog', '매도 전환']] }[k],
      guide: { act: O[a], size: '—', exit: '시가 이탈 · −2% · 10분 중 먼저 온 것', when: '늦어도 09:30' }, screen: () => board(rows, '보유 중') };
  }

  function linkQ(r) {
    const k = r.pick(['gap', 'drop', 'late']);
    const g = { gap: r.int(18, 42) / 10, drop: -r.int(15, 19) / 10, late: r.int(1, 6) / 10 }[k];
    const O = ['종배 절반 익절, 나머지는 시가 이탈 때 정리', '종배를 전량 정리한다', '시가 베팅이라 생각하고 더 산다', '점심까지 들고 간다'];
    const a = k === 'gap' ? 0 : 1;
    const rows = [['지금', k === 'late' ? '10:3' + r.int(0, 9) : '09:0' + r.int(4, 8), '', 'now'], ['어제 산 종배', pct(g), MT.upDn(g), 'pl'], ['시가', k === 'gap' ? '시가 위에서 버팀' : k === 'drop' ? '시가부터 밀림' : '시가 근처에서 멈춤', '', 'open'],
      ['오늘 돈이 몰린 곳', k === 'late' ? '다른 섹터로 옮겨 감' : k === 'gap' ? '같은 섹터' : '뚜렷하지 않음', '', 'sec'], ['마음', k === 'drop' ? '싸졌으니 시가 베팅으로 더 사고 싶다' : '새 후보도 사고 싶다', '', 'mind']];
    const why = { gap: '갭상승이니 종배부터 절반 익절합니다. 새 후보는 그다음에 따로 판단합니다.',
      drop: '종배가 시가부터 −1.5% 넘게 밀렸습니다. 여기서 더 사는 것은 시가 베팅이 아니라 물타기입니다. 먼저 자릅니다.',
      late: '10:30이 넘었고 돈은 다른 섹터로 옮겨 갔습니다. 종배는 늦어도 10:30~11:00 전에 정리합니다.' }[k];
    return { tag: '종배와 구분', q: '어제 산 종배가 있는 아침입니다. 먼저 무엇을 합니까?', opts: O, a: a, noShuffle: true, why: why,
      verdict: { gap: V('do', '✅ 종배 먼저 절반'), drop: V('no', '⛔ 물타기 금지'), late: V('no', '⛔ 시간 끝 — 정리') }[k], know: know(3, 1),
      look: { gap: [['pl', '갭상승']], drop: [['pl', '−1.5% 넘게 밀림'], ['mind', '물타기 마음']], late: [['now', '10:30 지남'], ['sec', '돈이 옮겨 감']] }[k],
      guide: { act: O[a], size: '—', exit: '시가 이탈 전량', when: '늦어도 11:00 전' }, screen: () => board(rows, '종배 다음 날 아침') };
  }

  const KINDS = [gapQ, auctionQ, nxtQ, entryQ, manageQ, linkQ];
  const DRILL = { id: 'openbet-std', title: '시가 베팅 정석 판정', ref: '14장 보강', sees: '갭 · 예상체결 · NXT · 시가 재돌파 · 보유 시간',
    intro: '시가 베팅의 여섯 순간을 순서대로 판정합니다. 갭 구간, 08:59 예상체결, NXT 모양, 사는 자리, 파는 규칙, 어제 종배와 구분하기입니다.',
    set(r) { return KINDS.map((f) => f(r)); } };

  if (MT.sceneDrills) { const j = MT.sceneDrills.findIndex((x) => x.id === 'jongga-high'); MT.sceneDrills.splice(j < 0 ? MT.sceneDrills.length : j + 1, 0, DRILL); }
  S.drill = DRILL; S.gapQ = gapQ;
})(typeof window !== 'undefined' ? window : globalThis);
