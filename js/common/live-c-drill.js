/* 판단 훈련 c-live (v27): 재료 수명 · 누적 수급 · 잠정치 시각 · 호재와 프로그램 · 비중/박스권 · 연말 달력 · 저녁 7시 · 신규상장 유통 물량.
   레슨 C17~C19 · L11b · L11i 의 기준을 숫자로 바꿔 매번 새로 낸다. live-c.js · openbet-std.js 뒤에 읽는다. */
(function (root) {
  const MT = root.MT, X = MT.cc, L = MT.liveC;
  const board = (rows, cap) => MT.sceneBoard(rows, cap);
  const V = (k, t) => [k, t];
  const won = (v) => MT.fmt(Math.round(v)) + '원';
  const pct = (v) => MT.sgn(v, 1) + '%';
  // 억 → "1조 2,000억"
  const eok = (v) => { const a = Math.abs(v), j = Math.floor(a / 1e4), e = a % 1e4; return (v > 0 ? '+' : v < 0 ? '−' : '') + (j ? j + '조' + (e ? ' ' : '') : '') + (e || !j ? MT.fmt(e) + '억' : ''); };
  const know = (id, i) => L[id].cards[i];
  const cardOf = (id, re) => { const l = (MT.lessons || []).find((x) => x.id === id); return l && l.cards.find((c) => re.test(c.t)); };

  const LIFE = {
    first: [['처음 보는 감염병 확산, 진단 관련주', '처음 나온 재료', '없음'], ['희귀 원료 수출 금지 첫 발표, 대체 소재주', '처음 나온 재료', '없음'], ['세계 첫 대형 로봇 양산 발표, 로봇 부품주', '처음 나온 재료', '없음']],
    again: [['가축병이 2년 만에 다시 발생, 방역주', '전에 며칠 만에 끝난 적 있음', '없음'], ['요소수 품귀 우려 재등장, 관련주', '전에 2~3주 만에 끝난 적 있음', '없음'], ['황사 예보, 마스크·공기청정기주', '해마다 되풀이', '없음']],
    off: [['가축병 테마, 방역주', '전에도 나온 재료', '"긴급 백신 접종 완료" 발표'], ['원료 품귀 테마, 대체 소재주', '처음 나온 재료', '"해외 물량 확보 · 통관 재개" 발표'], ['보조금 정책 테마, 관련 부품주', '처음 나온 재료', '오늘 "법안 최종 확정"']],
  };
  function lifeQ(r, kind) {
    const k = kind || r.pick(['first', 'again', 'off']), x = r.pick(LIFE[k]), day = k === 'off' ? r.int(3, 6) : r.int(1, 2);
    const O = ['계획대로 본다 — 처음 나온 재료의 초반', '평소의 절반 이하로 짧게 — 되풀이된 재료', '새로 사지 않고, 있으면 정리 — 꺾이는 신호', '한 달 이상 들고 간다'];
    const a = { first: 0, again: 1, off: 2 }[k];
    return { tag: '재료 수명', q: '이 재료를 오늘 어떻게 다룹니까?', opts: O, a: a, noShuffle: true, kind: k,
      why: { first: '처음 나온 재료의 ' + day + '일 차이고 꺾이는 신호도 없습니다. 결말을 아는 사람이 적어 조금 더 갈 수 있습니다. 그래도 자리와 손절은 평소 규칙 그대로입니다.',
        again: '이미 겪어 본 재료입니다. 결말을 아는 사람들이 먼저 사고 먼저 팔아서 짧게 끝나기 쉽습니다. 금액을 줄이고 짧게 봅니다.',
        off: '좋은 소식처럼 보이지만, 이 종목이 오른 이유가 사라지는 소식입니다. ' + day + '일째 오른 뒤라 팔 사람도 많습니다.' }[k],
      verdict: { first: V('do', '✅ 계획대로'), again: V('cond', '⚠️ 절반 이하로 짧게'), off: V('no', '⛔ 새로 사지 않음') }[k], know: k === 'off' ? know('C17', 2) : know('C17', 0),
      look: k === 'off' ? [['off', '오른 이유가 사라짐'], ['day', day + '일째']] : [['hist', '전에 나온 적이 있나'], ['off', '꺾이는 신호가 있나']],
      guide: { act: O[a], size: { first: '계획 금액', again: '절반 이하', off: '0' }[k], exit: k === 'off' ? '지금' : '꺾이는 신호가 나오면', when: '장 전 · 뉴스가 나올 때' },
      screen: () => board([['재료', x[0], '', 'mat'], ['전에 나온 적', x[1], '', 'hist'], ['며칠째', day + '일 차', '', 'day'], ['꺾이는 신호', x[2], k === 'off' ? 'dn' : '', 'off']], '재료 카드') };
  }

  function cumQ(r, kind) {
    const k = kind || r.pick(['up', 'flat', 'turn']);
    const v1 = r.int(40, 80) * 100;
    const v2 = k === 'up' ? v1 + r.int(15, 30) * 100 : k === 'flat' ? v1 + r.int(-2, 2) * 100 : v1 + r.int(5, 15) * 100;
    const v3 = k === 'up' ? v2 + r.int(20, 40) * 100 : k === 'flat' ? v2 + r.int(-2, 2) * 100 : v2 - r.int(30, 35) * 100;
    const d = v3 - v2, O = ['계획대로 — 사는 힘이 이어짐', '새로 사는 것은 멈추고 확인', '새로 사지 않고 들고 있는 것부터 줄임', '합계가 플러스니 더 산다'];
    const a = { up: 0, flat: 1, turn: 2 }[k];
    return { tag: '누적 수급', q: '14시입니다. 외국인 누적 순매수를 이어서 읽으면?', opts: O, a: a, noShuffle: true, kind: k, vals: [v1, v2, v3],
      why: '12시부터 14시까지 ' + eok(d) + (d === 0 ? ' (변화 없음)' : '') + '입니다. ' + { up: '10시 뒤로 계속 늘었습니다. 지수를 따라가는 종목에 유리한 흐름입니다.', flat: '합계는 플러스지만 10시 뒤로 거의 사지 않았습니다. 힘이 더 붙는지 확인한 뒤에 합니다.', turn: '합계는 아직 플러스지만 지금은 파는 중입니다. 합계만 보면 놓칩니다.' }[k],
      verdict: { up: V('do', '✅ 계획대로'), flat: V('cond', '⚠️ 확인 뒤'), turn: V('no', '⛔ 줄임') }[k], know: know('C18', 0),
      look: [['t2', '12시 값'], ['t3', '14시 값 — ' + eok(d)]],
      guide: { act: O[a], size: { up: '계획 금액', flat: '새 매수 0', turn: '줄임' }[k], exit: '다시 늘면 다시 판단', when: '10시 · 12시 · 14시' },
      screen: () => board([['10:00', eok(v1), 'up', 't1'], ['12:00', eok(v2), 'up', 't2'], ['14:00', eok(v3), 'up', 't3']], '외국인 코스피 누적 순매수') };
  }

  const NOW = [['10:40', 1], ['11:10', 1], ['11:50', 2], ['12:40', 2], ['13:10', 2], ['13:50', 3], ['14:20', 3], ['14:50', 4], ['15:10', 4]];
  function estQ(r) {
    const n = r.pick(NOW), right = L.EST[n[1]], pool = L.EST.filter((x) => x !== right);
    const next = n[1] < 4 ? L.EST[n[1] + 1] : '15:35 확정치';
    const O = MT.sceneGen.shuffle(r, [right].concat(MT.sceneGen.shuffle(r, pool).slice(0, 2), ['방금 바뀐 실시간 값'])), q = r.int(3, 40) * 1000;
    return { tag: '잠정치 시각', q: '화면의 기관 순매수는 몇 시 값입니까?', opts: O, a: O.indexOf(right), now: n[0], right: right,
      why: '종목별 잠정치는 ' + L.EST.join(' · ') + '에만 바뀝니다(09:30은 외국인만). ' + n[0] + '에 보이는 것은 ' + right + ' 값이고, 다음은 ' + next + '입니다.',
      verdict: V('cond', '⚠️ ' + right + ' 값'), know: know('C18', 1), look: [['now', '지금 시각'], ['inst', '정해진 시각에만 바뀌는 값']],
      guide: { act: '그 뒤의 움직임은 프로그램으로 확인', size: '—', exit: '—', when: '다음 값 ' + next },
      screen: () => board([['지금', n[0], '', 'now'], ['기관 순매수 (잠정)', '+' + MT.fmt(q) + '주', 'up', 'inst'], ['프로그램', '실시간으로 바뀜', '', 'prog']], '종목 수급') };
  }

  function newsQ(r, kind) {
    const k = kind || r.pick(['sell', 'sell', 'buy']);
    const buy = MT.roundTick(r.int(80, 180) * 100), open = MT.roundTick(buy * (k === 'sell' ? 1.006 : 1.03)), now = MT.roundTick(k === 'sell' ? buy * 0.991 : open * 1.008);
    const p1 = r.int(50, 95) * 100, p2 = k === 'sell' ? -r.int(120, 220) * 100 : p1 + r.int(80, 200) * 100;
    const O = ['절반 익절, 나머지는 시가를 지키는 동안', '더 밀리기 전에 정리한다 (−1.5% 안)', '호재를 믿고 더 산다', '점심까지 기다린다'], a = k === 'sell' ? 1 : 0;
    const g = (now / buy - 1) * 100;
    return { tag: '호재와 프로그램', q: '어제 산 종배입니다. 밤사이 호재가 떴습니다. 지금 어떻게 합니까?', opts: O, a: a, noShuffle: true, kind: k, gain: g, below: now < open,
      why: k === 'sell' ? '호재는 그대로지만 프로그램이 +' + MT.fmt(p1) + '주에서 −' + MT.fmt(-p2) + '주로 바뀌었고 시가도 깨졌습니다. 지금 파는 쪽이 이기고 있습니다. ' + pct(g) + '에서 끊습니다. 더 사면 물타기입니다.'
        : '호재에 프로그램 매수까지 이어지고 시가 위입니다. 갭에 절반을 챙기고 나머지는 시가를 기준으로 봅니다.',
      verdict: k === 'sell' ? V('no', '⛔ 정리') : V('do', '✅ 절반 익절'), know: know('C18', 2),
      look: [['prog', k === 'sell' ? '매수 → 매도로 바뀜' : '매수가 늘어남'], ['now', k === 'sell' ? '시가 아래' : '시가 위']],
      guide: { act: O[a], size: '—', exit: k === 'sell' ? '지금' : '시가 이탈 · 프로그램 매도 전환', when: '09:00~09:30' },
      screen: () => board([['밤사이 뉴스', '미국 같은 업종 대형주 +' + r0(k, buy) + '%', 'up', 'news'], ['산 값', won(buy), '', 'buy'], ['오늘 시가', won(open), '', 'open'], ['현재가', won(now) + ' (' + pct(g) + ')', MT.upDn(g), 'now'], ['프로그램 09:01 → 09:08', '+' + MT.fmt(p1) + '주 → ' + (p2 > 0 ? '+' : '−') + MT.fmt(Math.abs(p2)) + '주', p2 > 0 ? 'up' : 'dn', 'prog']], '09:08 종배 다음 날') };
  }
  const r0 = (k, b) => 5 + (b / 100) % 4; // 화면을 다시 그려도 같은 값

  function sizeQ(r, kind) {
    const k = kind || r.pick(['ok', 'sell', 'event']);
    const f = k === 'ok' ? r.int(20, 80) * 100 : -r.int(105, 180) * 100, ev = r.pick(['미국 물가(CPI) 발표', '미국 금리 결정(FOMC)', '미국 반도체 대형주 실적']);
    const O = ['원칙 비중대로', '평소의 1/5~절반, 지수와 무관한 단독 재료만', '쉬는 것이 기본. 해도 1/10, 장중에만', '많이 빠졌으니 대형주를 크게'], a = { ok: 0, sell: 1, event: 2 }[k];
    return { tag: '오늘 비중', q: '오늘 비중은?', opts: O, a: a, noShuffle: true, kind: k, flow: f,
      why: { ok: '외국인이 사고 큰 일정도 없습니다. 줄일 이유가 없으니 원칙대로 합니다.', sell: '외국인이 1조 원 넘게 팝니다. 다만 결과를 모르는 일정은 없으니, 줄여서 지수와 무관한 종목만 짧게 합니다.', event: '외국인이 1조 원 넘게 팔고 오늘 밤 ' + ev + '까지 있습니다. 방향을 모르는 날이라 쉬는 것이 기본이고 종가 베팅은 0%입니다.' }[k],
      verdict: { ok: V('do', '✅ 원칙대로'), sell: V('cond', '⚠️ 1/5~절반'), event: V('no', '⛔ 쉼 · 해도 1/10') }[k], know: know('C18', 3),
      look: [['flow', '외국인 ' + eok(f)], ['ev', '오늘 밤 일정']], guide: { act: O[a], size: { ok: '원칙 비중', sell: '1/5~절반', event: '0~1/10' }[k], exit: k === 'event' ? '당일 정리' : '평소 규칙', when: '장 전 · 10시' },
      screen: () => board([['외국인 코스피', eok(f), MT.upDn(f), 'flow'], ['코스피', k === 'ok' ? '20일선 위' : '−' + (r1(f)).toFixed(1) + '%', k === 'ok' ? 'up' : 'dn', 'idx'], ['오늘 밤 일정', k === 'event' ? ev : '큰 일정 없음', k === 'event' ? 'dn' : '', 'ev']], '오늘 시황') };
  }
  const r1 = (f) => 1 + (Math.abs(f) / 100 % 7) / 10;

  function boxQ(r, kind) {
    const k = kind || r.pick(['top', 'mid', 'low', 'broke']);
    const lo = r.int(58, 64) * 100, hi = lo + r.int(6, 9) * 100, w = hi - lo;
    const p = k === 'top' ? r.int(84, 97) : k === 'mid' ? r.int(38, 62) : k === 'low' ? r.int(4, 16) : -r.int(8, 15);
    const now = Math.round(lo + w * p / 100), O = ['추격하지 않는다 — 위쪽이 가깝다', '새로 사지 않는다 — 가운데다', '받치는지 확인하고 절반 안에서', '사지 않는다 — 박스 아래를 깼다'], a = { top: 0, mid: 1, low: 2, broke: 3 }[k];
    const at = (now - lo) / w * 100;
    return { tag: '박스권', q: '지수가 몇 주째 이 사이만 오갑니다. 지금은?', opts: O, a: a, noShuffle: true, kind: k, at: at,
      why: '(' + MT.fmt(now) + ' − ' + MT.fmt(lo) + ') ÷ ' + MT.fmt(w) + ' = ' + (at < 0 ? '−' : '') + Math.round(Math.abs(at)) + '% 자리입니다. ' + { top: '위로 남은 폭은 ' + MT.fmt(hi - now) + ', 아래로는 ' + MT.fmt(now - lo) + '입니다.', mid: '위아래 폭이 비슷해 이길 이유가 뚜렷하지 않습니다.', low: '아래로 ' + MT.fmt(now - lo) + '만 밀리면 틀린 것을 압니다. 그래도 받치는 것을 먼저 확인합니다.', broke: '박스 아래를 깼으니 지금까지의 기준이 끝났습니다. 싸진 것이 아닙니다.' }[k],
      verdict: k === 'low' ? V('cond', '⚠️ 확인하고 절반 안') : V('no', '⛔ 새로 사지 않음'), know: know('C18', 4), look: [['now', at < 0 ? '박스 아래' : Math.round(at) + '% 자리'], ['lo', '아래 끝'], ['hi', '위 끝']],
      guide: { act: O[a], size: k === 'low' ? '절반 안' : '0', exit: k === 'low' ? '박스 아래 이탈' : '—', when: '장 전' },
      screen: () => board([['박스 위', MT.fmt(hi), '', 'hi'], ['코스피 지금', MT.fmt(now), '', 'now'], ['박스 아래', MT.fmt(lo), '', 'lo']], '박스권 지수') };
  }

  function calQ(r, kind) {
    const y = r.pick(Object.keys(L.YEAR_END)), d = L.YEAR_END[y], k = kind || r.pick(['tax', 'div', 'ex']);
    const i = k === 'ex' ? 3 : 2, lab = (x) => x[0] + ' (' + x[1] + ')', O = d.slice(1).map(lab), a = i - 1;
    return { tag: '연말 달력', q: { tax: '대주주를 피하려는 사람이 파는 마지막 날은?', div: '연말 배당을 받으려고 사는 마지막 날은?', ex: '배당락일은?' }[k], opts: O, a: a, noShuffle: true, kind: k, year: y,
      why: '마지막 거래일 ' + lab(d[4]) + '에서 거꾸로 셉니다. 2거래일 전 ' + lab(d[2]) + '이 팔거나 사는 마지막 날, 1거래일 전 ' + lab(d[3]) + '이 배당락일입니다.',
      verdict: V('do', '✅ ' + lab(d[i])), know: know('C19', 0), look: [['d4', '마지막 거래일'], ['d' + i, k === 'ex' ? '1거래일 전' : '2거래일 전']],
      guide: { act: '마지막 거래일부터 거꾸로 센다', size: '—', exit: '—', when: '12월 중순' },
      screen: () => board(d.map((x, j) => [lab(x), j === 4 ? '거래 · 올해 마지막 거래일' : '거래', '', 'd' + j]), y + '년 마지막 거래일들 (쉬는 날은 뺌)') };
  }

  function eveQ(r, kind) {
    const k = kind || r.pick(['near', 'below', 'nobody', 'gone']), R = r.pick([10000, 20000, 50000]);
    const H = MT.roundTick(R * 1.03), px = MT.roundTick(k === 'below' ? R * 0.996 : k === 'gone' ? H * 1.055 : H * 0.99), close = MT.roundTick(px / (1 + (k === 'gone' ? r.int(88, 96) : r.int(22, 34)) / 1000));
    const up = (px / close - 1) * 100, O = ['정규장 비중의 20~30%만 나눠 담는다', '아직 안 산다 — ' + won(R) + '을 넘는지 먼저 본다', '안 산다 — 큰손이 사지 않았다', '안 산다 — 이미 튀었다'], a = { near: 0, below: 1, nobody: 2, gone: 3 }[k], q = r.int(8, 40) * 1000;
    return { tag: '저녁 7시', q: '19시, 조회 순위에 새로 떴습니다. 정규장 종배는 50번 넘게 기록했습니다. 어떻게 합니까?', opts: O, a: a, noShuffle: true, kind: k, px: px, R: R, H: H, up: up,
      why: { near: won(R) + ' 위에서 버티고, 신고가 ' + won(H) + ' 바로 아래까지 붙었으며 기관도 샀습니다. 호가가 얇은 시간이라 20~30%만 나눠 담습니다.', below: '아직 ' + won(R) + ' 아래입니다. 이 값에는 팔려는 주문이 몰려 있어, 넘는 것을 본 뒤에 판단합니다.', nobody: '값 자리는 좋지만 외국인·기관이 모두 팔았습니다. 내일 아침까지 받쳐 줄 쪽이 없습니다.', gone: '신고가 ' + won(H) + '을 이미 크게 넘어 ' + pct(up) + '입니다. 얇은 호가에서 따라 사면 조금만 밀려도 손실이 큽니다.' }[k],
      verdict: k === 'near' ? V('cond', '⚠️ 20~30%만') : V('no', '⛔ 안 산다'), know: cardOf('L11b', /저녁 7시/),
      look: { near: [['px', '신고가 바로 아래'], ['inst', '기관 매수']], below: [['px', won(R) + ' 아래'], ['rd', '라운드피겨']], nobody: [['inst', '큰손 매도']], gone: [['px', '이미 크게 넘음'], ['hi', '신고가']] }[k],
      guide: { act: O[a], size: k === 'near' ? '정규장 비중의 20~30%' : '0', exit: '평단을 깨면 더 사지 않음 · 다음 날 아침 정리', when: '19:00~19:50' },
      screen: () => board([['오늘 종가', won(close), '', 'close'], ['장 뒤 지금', won(px) + ' (' + pct(up) + ')', 'up', 'px'], ['라운드피겨', won(R), '', 'rd'], ['최근 신고가', won(H), '', 'hi'], ['오늘 외국인·기관', k === 'nobody' ? '둘 다 매도' : '기관 +' + MT.fmt(q) + '주', k === 'nobody' ? 'dn' : 'up', 'inst']], '19:00 장 뒤 시장') };
  }

  function floatQ(r, kind) {
    const k = kind || r.pick(['calc', 'light', 'heavy']);
    const all = r.int(8, 20) * 100, f = k === 'heavy' ? r.int(38, 55) : r.int(5, 9), fr = Math.round(all * f / 100), offer = 10000; // 만 주
    const rate = fr / all * 100, open = k === 'heavy' ? r.int(90, 97) * 100 : r.int(140, 185) * 100, money = Math.round(fr * open / 1e4); // 만 주 × 원 ÷ 1만 = 억
    const base = [['상장 주식 수', MT.fmt(all) + '만 주', '', 'all'], ['오늘 팔 수 있는 주식', MT.fmt(fr) + '만 주', '', 'fr'], ['공모가 → 시가', won(offer) + ' → ' + won(open), MT.upDn(open - offer), 'open']];
    const O = k === 'calc' ? null : ['소액(평소의 1/4 이하)으로, 시가 재돌파에만', '거른다 — 풀린 물량이 많고 공모가 아래로 시작', '평소 비중으로 산다', '하루 종일 들고 간다'];
    if (k === 'calc') {
      const ans = Math.round(rate), set = [ans, ans * 10 > 95 ? ans + 30 : ans * 10, ans + 15, Math.max(1, ans - 4)].map((x) => x + '%'), o = MT.sceneGen.shuffle(r, set);
      return { tag: '유통 물량', q: '유통 비율은 얼마입니까?', opts: o, a: o.indexOf(ans + '%'), kind: k, rate: rate, why: MT.fmt(fr) + ' ÷ ' + MT.fmt(all) + ' × 100 = 약 ' + ans + '%입니다. 시가 기준으로 약 ' + MT.fmt(money) + '억 원어치만 풀려 있어, 적은 돈으로도 크게 오르고 크게 밀립니다.',
        verdict: V('cond', '⚠️ 10% 미만 — 흔들림이 큼'), know: cardOf('L11i', /유통 물량/), look: [['fr', '오늘 팔 수 있는 주식'], ['all', '전체 주식']], guide: { act: '유통 주식 ÷ 전체 주식', size: '평소의 1/4 이하', exit: '−1.5%', when: '상장 전날 밤' }, screen: () => board(base, '신규상장 첫날') };
    }
    const a = k === 'light' ? 0 : 1;
    return { tag: '유통 물량', q: '신규상장 첫날입니다. 확인형 시가 베팅은 50번 넘게 기록했습니다. 어떻게 합니까?', opts: O, a: a, noShuffle: true, kind: k, rate: rate,
      why: '유통 비율 ' + MT.fmt(fr) + ' ÷ ' + MT.fmt(all) + ' = 약 ' + Math.round(rate) + '%. ' + (k === 'light' ? '물량이 적어 가볍고, 공모가 대비 ' + pct((open / offer - 1) * 100) + '로 +100% 아래입니다. 대신 밀릴 때도 빠르니 소액으로만 합니다.' : '약 ' + MT.fmt(money) + '억 원어치가 풀려 있고 공모가보다 낮게 시작했습니다. 받아 줄 돈보다 팔 물량이 많습니다.'),
      verdict: k === 'light' ? V('cond', '⚠️ 소액만') : V('no', '⛔ 거름'), know: cardOf('L11i', /유통 물량/), look: [['fr', '약 ' + Math.round(rate) + '%'], ['open', k === 'light' ? '공모가 +100% 아래' : '공모가 아래']],
      guide: { act: O[a], size: k === 'light' ? '평소의 1/4 이하' : '0', exit: '+1~2% 익절 · −1.5% 손절', when: '09:03 뒤' }, screen: () => board(base, '신규상장 첫날') };
  }

  const KINDS = { life: lifeQ, cum: cumQ, est: estQ, news: newsQ, size: sizeQ, box: boxQ, cal: calQ, eve: eveQ, float: floatQ };
  const DRILL = { id: 'c-live', title: '재료 수명 · 수급 흐름 · 연말 달력 판단', ref: '2장 보강',
    sees: '재료 카드 · 누적 수급 · 프로그램 · 지수 위치 · 달력 · 장 뒤 값 · 유통 주식 수', onAnswer: (q, ok) => X.miss(q.rule, ok),
    intro: '장 전부터 저녁까지 실제로 만나는 여덟 순간입니다. 재료가 처음인지, 외국인이 지금도 사는지, 호재인데 누가 파는지, 오늘 비중과 박스 위치, 연말 날짜, 저녁 7시 종목, 신규상장 물량을 숫자로 판단합니다.',
    set(r) { return MT.sceneGen.shuffle(r, [lifeQ, cumQ, estQ, newsQ, r() < 0.5 ? sizeQ : boxQ, calQ, eveQ, floatQ]).map((f) => f(r)); } };
  X.drills = (X.drills || []).concat([DRILL]);
  L.drill = DRILL; L.kinds = KINDS;
})(typeof window !== 'undefined' ? window : globalThis);
