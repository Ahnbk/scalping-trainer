/* BK 새 문제 형식 두 가지 — '문제로 배우기' 10문제마다 한두 개씩 섞인다 (C.pathMix).
   ① 🆚 두 종목 비교: A·B 중 BK에 맞는 쪽  ② 📒 매매일지 틀린 줄 찾기: 다섯 줄 중 규칙을 어긴 줄. 숫자는 가상. */
(function (root) {
  const MT = root.MT;
  const B = MT.bk;
  const h = (...a) => MT.h(...a);

  // ---------- ① 두 종목 비교 ----------
  const F = {
    pbr: { t: 'PBR', ok: (r) => (r.int(30, 65) / 100).toFixed(2), bad: (r) => (r.int(11, 18) / 10).toFixed(1), why: 'PBR 0.7 초과', L: 'B3' },
    debt: { t: '부채비율', ok: (r) => r.int(15, 80) + '%', bad: (r) => r.int(130, 190) + '%', why: '부채비율 100% 초과', L: 'B3' },
    cash: { t: '순현금', ok: (r) => '+' + r.int(50, 900) + '억', bad: (r) => '−' + r.int(100, 500) + '억', why: '순현금 마이너스 (증자·CB 위험)', L: 'B3' },
    drop: { t: '2년 고점 대비', ok: (r) => '−' + r.int(50, 70) + '%', bad: (r) => '−' + r.int(8, 25) + '%', why: '낙폭 부족 (고점 대비 50% 안쪽)', L: 'B4' },
    flow: { t: '수급', ok: (r) => '기관 순매수 ' + r.int(2, 6) + '일째', bad: (r) => '기관·외국인 ' + r.int(2, 5) + '일 연속 순매도', why: '수급 없음 (순매도)', L: 'B4' },
  };
  const CMP_OPTS = ['A', 'B', '둘 다 아니다', '둘 다 후보'];
  function cmpQ(r) {
    const keys = Object.keys(F);
    const mode = r.pick(['one', 'one', 'one', 'none', 'both']);
    const failA = mode === 'one' && r() < 0.5 || mode === 'none' ? r.pick(keys) : null;
    const failB = mode === 'one' && !failA || mode === 'none' ? r.pick(keys.filter((k) => k !== failA)) : null;
    const val = (k, fail) => (fail === k ? F[k].bad(r) : F[k].ok(r));
    const rows = keys.map((k) => [F[k].t, val(k, failA), val(k, failB), k]);
    const ans = mode === 'none' ? 2 : mode === 'both' ? 3 : failA ? 1 : 0;
    const fail = failA || failB;
    const why = mode === 'both' ? '둘 다 재무·낙폭·수급을 모두 통과합니다. 둘 다 관심에 넣고 막판 음전을 기다립니다.' :
      mode === 'none' ? 'A는 ' + F[failA].why + ', B는 ' + F[failB].why + ' — 둘 다 후보가 아닙니다.' :
      (failA ? 'A' : 'B') + '는 ' + F[fail].t + ' "' + rows.find((x) => x[3] === fail)[failA ? 1 : 2] + '" — ' + F[fail].why + '. ' + (failA ? 'B' : 'A') + '는 모두 통과합니다.';
    const verdict = mode === 'none' ? ['no', '⛔ 둘 다 사면 안 된다 — 각각 한 칸씩 걸림'] : mode === 'both' ? ['do', '✅ 둘 다 BK 후보 — 모두 통과'] : ['do', '✅ ' + (failA ? 'B' : 'A') + '가 BK 후보 — ' + (failA ? 'A' : 'B') + '는 ' + F[fail].why];
    const L = B.lessons.find((l) => l.id === (fail ? F[fail].L : 'B3'));
    return { noShuffle: true, kind: '🆚 두 종목 비교', tag: L.id, q: 'BK 후보로 맞는 쪽은?', opts: CMP_OPTS.slice(), a: ans, why: why, verdict: verdict, know: L.cards[fail === 'cash' ? 1 : fail === 'flow' ? 1 : 0],
      screen: () => h('div', { class: 'cmp-wrap' }, [h('table', { class: 'cmp' }, [h('thead', null, [h('tr', null, [h('th', null, ['항목']), h('th', null, ['A']), h('th', null, ['B'])])]),
        h('tbody', null, rows.map((x) => h('tr', null, [h('th', null, [x[0]]), h('td', null, [x[1]]), h('td', null, [x[2]])])))])]) };
  }

  // ---------- ② 매매일지 틀린 줄 찾기 ----------
  const J = [
    { s: '시황', L: 'B2a', good: ['코스피 한 달째 박스, 업종 1위가 매일 바뀜 — 혼조로 보고 BK', '1년 고점 대비 −9%, 하락장 아님 — 현금 30% 유지'],
      bad: [['1년 고점 대비 −24% 하락장인데 현금 15%만 남기고 매수', '하락장에는 현금 50%를 지킵니다.'], ['혼조장이지만 오늘 테마가 세서 신고가 돌파 추격으로 바꿈', '혼조장의 돌파는 자주 속습니다.']] },
    { s: '고르기', L: 'B3', good: ['재무 6줄 통과 · 고점 대비 −61% · 기관 순매수 4일째 — ★★★', 'PBR 0.48 · 부채 42% · 순현금 + · 버팀 62%'],
      bad: [['부채비율 145%지만 −70% 빠져서 싸다고 보고 후보에 넣음', '부채비율 100% 초과는 신규 매수 안 합니다.'], ['기관·외국인 모두 순매도지만 많이 빠져서 후보에 넣음', '수급 유입이 BK의 매수 조건입니다.']] },
    { s: '매수', L: 'B5', good: ['15:12 전일 대비 −1.3%, 기준가 아래, 수급 유지 — 계획 절반 매수', '15:15 막판 음전 확인 후 매수 (동시호가 안 씀)'],
      bad: [['오전 10시 잠정 수급만 보고 계획 금액 전부 매수', '장중 수치는 잠정치 — 오후 늦게 또는 절반씩.'], ['+4% 양봉 돌파에 추격 매수', 'BK는 수급 살아 있는 음봉에서 받습니다.']] },
    { s: '보유', L: 'B6', good: ['−2%, 수급 유지 · 손절 조건 안 닿음 — 그대로', '사흘째 보합, 기관 순매수 유지 — 그대로'],
      bad: [['−7%, 수급 3일 연속 이탈인데 재무가 좋아서 버팀', '재무 안도감 → 손절 마비 함정입니다.'], ['−6%에 물타기로 평단 낮춤', '진입 근거가 흔들릴 때 물타기는 손실을 키웁니다.']] },
    { s: '매도', L: 'B6', good: ['+6%에 절반, +8.7%에 나머지 익절', '+5.4%에 일부 익절, 나머지는 +9% 목표'],
      bad: [['+9% 닿았지만 더 갈 것 같아 목표를 +30%로 올림', 'BK 익절은 +5~9% 나눠서 — 혼조장 반등은 짧습니다.'], ['−3%에서 본전 오면 팔려고 익절 주문 취소', '본전 기준은 감정입니다.']] },
  ];
  const NUM = ['①', '②', '③', '④', '⑤'];
  function journalQ(r) {
    const badAt = r.int(0, J.length - 1);
    const lines = J.map((x, i) => (i === badAt ? r.pick(x.bad) : [r.pick(x.good)]));
    const opts = J.map((x, i) => NUM[i] + ' ' + x.s);
    const b = lines[badAt];
    const L = B.lessons.find((l) => l.id === J[badAt].L);
    return { noShuffle: true, kind: '📒 매매일지 틀린 줄', tag: L.id, q: '이 매매일지에서 BK 규칙을 어긴 줄은?', opts: opts, a: badAt, why: NUM[badAt] + ' "' + b[0] + '" — ' + b[1] + ' 나머지 줄은 규칙대로입니다.',
      verdict: ['no', '⛔ 하면 안 된다: ' + b[0]], know: L.cards[0],
      screen: () => h('ol', { class: 'jr' }, lines.map((x, i) => h('li', null, [h('b', null, [NUM[i] + ' ' + J[i].s]), ' ', x[0]]))) };
  }

  B.cmpQ = cmpQ; B.journalQ = journalQ;
  // 10문제마다 한두 개: 둘 다 또는 하나
  B.pathMix = (r) => (r() < 0.5 ? [cmpQ(r), journalQ(r)] : [r() < 0.5 ? cmpQ(r) : journalQ(r)]);
})(typeof window !== 'undefined' ? window : globalThis);
