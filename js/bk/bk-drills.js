/* BK매매 판별 훈련 3개: 후보 고르기(b-pick) · 오늘 살까(b-buy) · 보유 관리(b-hold). 숫자는 매번 바뀌는 가상 자료. */
(function (root) {
  const MT = root.MT;
  const B = MT.bk;
  const board = MT.sceneBoard;
  const pick4 = (r, all, right) => { const o = MT.sceneGen.shuffle(r, all.filter((x) => x !== right)).slice(0, 3); o.splice(r.int(0, 3), 0, right); return o; };
  const gd = (act) => ({ act: act, size: '종목당 계좌 10% 안 · 하락장 현금 50%', exit: '+5~9% 나눠 익절 · 손절 조건은 미리 (보강안)', when: '판단은 장 마감 뒤 확정 수급 · 매수는 15:10~15:15 막판 음전' });

  // ---------- 1. 후보 고르기 ----------
  const PICK_OPTS = ['✅ 후보 — 모두 통과', '⛔ 재무에서 걸림', '⛔ 낙폭이 부족함', '⛔ 수급이 없음'];
  function pickQ(r) {
    const fail = r() < 0.2 ? null : r.pick(['pbr', 'debt', 'res', 'cf', 'cash', 'op', 'drop', 'flow']);
    const v = {
      pbr: fail === 'pbr' ? (r.int(11, 19) / 10).toFixed(1) : (r.int(25, 65) / 100).toFixed(2),
      debt: fail === 'debt' ? r.int(120, 190) + '%' : r.int(15, 85) + '%',
      res: fail === 'res' ? r.int(150, 450) + '%' : MT.fmt(r.int(6, 30) * 100) + '%',
      cf: fail === 'cf' ? '+ / − / +' : '+ / + / +',
      cash: fail === 'cash' ? '−' + r.int(80, 400) + '억' : '+' + r.int(50, 900) + '억',
      op: fail === 'op' ? (r() < 0.5 ? '−' + r.int(55, 80) + '%' : '적자 전환') : (r() < 0.5 ? '−' + r.int(5, 35) : '+' + r.int(3, 40)) + '%',
      drop: fail === 'drop' ? '−' + r.int(8, 25) + '%' : '−' + r.int(50, 72) + '%',
      flow: fail === 'flow' ? '기관 · 외국인 모두 100위 밖 (3일째 순매도)' : '기관 순매수 ' + r.int(5, 90) + '위' + (r() < 0.5 ? ' · 외국인 ' + r.int(10, 95) + '위' : ''),
    };
    const rows = [['PBR', v.pbr, '', 'pbr'], ['부채비율', v.debt, '', 'debt'], ['유보율', v.res, '', 'res'], ['영업현금흐름 3년', v.cf, '', 'cf'], ['순현금', v.cash, '', 'cash'], ['영업이익 12개월', v.op, '', 'op'], ['고점 대비', v.drop, '', 'drop'], ['수급', v.flow, '', 'flow'], ['버팀 · 베타', '버팀 ' + r.int(50, 70) + '% · 베타 ' + (r.int(4, 9) / 10).toFixed(1), '', 'hold']];
    const grp = !fail ? 0 : fail === 'drop' ? 2 : fail === 'flow' ? 3 : 1;
    const REASON = { pbr: 'PBR 0.7 초과', debt: '부채비율 100% 초과', res: '유보율 500% 미만', cf: '영업현금흐름 3년 연속 + 아님', cash: '순현금 마이너스 (증자·CB 위험)', op: '영업이익 급감·적자 (본업 훼손)', drop: '고점 대비 50% 안쪽 — 아직 바닥권이 아님', flow: '기관·외국인 유입 없음 — 가치 함정 위험' };
    const s = MT.sceneGen.shuffle(r, PICK_OPTS.slice());
    return { tag: '후보·' + (fail ? REASON[fail].split(' ')[0] : '통과'), q: '이 종목, BK 후보가 됩니까?', opts: s, a: s.indexOf(PICK_OPTS[grp]),
      verdict: fail ? ['no', '⛔ BK 후보가 아니다 — ' + REASON[fail]] : ['do', '✅ BK 후보 — 관심에 넣고 막판 음전을 기다린다'],
      why: fail ? rows.find((x) => x[3] === fail)[0] + ' "' + v[fail] + '" — ' + REASON[fail] + '. 나머지 칸은 통과입니다.' : '재무 6줄 · 낙폭 · 수급이 모두 맞습니다. 그래도 사는 것은 수급이 살아 있는 날의 막판 음봉입니다.',
      know: grp === 1 ? B.lessons[2].cards[fail === 'cash' || fail === 'op' ? 1 : 0] : grp === 2 ? B.lessons[3].cards[0] : B.lessons[3].cards[1],
      look: fail ? [[fail, '걸린 칸']] : [['flow', '수급'], ['drop', '낙폭']], guide: gd(fail ? '관심에 넣지 않는다' : '관심에 넣는다'), screen: () => board(rows, '후보 카드 — 재무 · 낙폭 · 수급') };
  }

  // ---------- 2. 오늘 살까 ----------
  const BUY = {
    ok: '산다 — 수급 살아 있는 막판 음봉', up: '안 산다 — 전일보다 올랐다 (음전 아님)', brk: '안 산다 — 양봉 돌파 추격', early: '지금 다 사지 않는다 — 장중 잠정 수급뿐',
    out: '안 산다 — 수급 이탈', bear: '안 산다 — 하락장 현금 50% 미달',
  };
  function buyQ(r) {
    const k = r.pick(['ok', 'ok', 'up', 'brk', 'early', 'out', 'bear']);
    const t = k === 'brk' ? '10:' + r.int(10, 40) : k === 'early' ? '10:0' + r.int(1, 9) : '15:1' + r.int(0, 5);
    const chg = k === 'up' ? '+' + (r.int(5, 30) / 10).toFixed(1) + '%' : k === 'brk' ? '+' + r.int(6, 11) + '% 장대양봉 · 20일 고점 돌파' : '−' + (r.int(5, 30) / 10).toFixed(1) + '% (음봉)';
    const flow = k === 'out' ? '기관 ' + r.int(2, 3) + '일 연속 순매도 · 외국인도 매도' : k === 'early' ? '장중 잠정: 기관 순매수 (아직 추정치)' : '기관 순매수 ' + r.int(3, 6) + '일째 (어제 확정)';
    const mkt = k === 'bear' ? '하락장 (코스피 1년 고점 −' + r.int(21, 28) + '%) · 내 현금 ' + r.int(38, 48) + '%' : '혼조장 · 내 현금 ' + r.int(45, 70) + '%';
    const rows = [['시각', t, '', 't'], ['오늘 등락 (전일 대비)', chg, '', 'chg'], ['수급', flow, '', 'flow'], ['시황 · 내 계좌', mkt, '', 'mkt'], ['후보 자격', '재무 6줄 통과 · 고점 −' + r.int(52, 70) + '% · ★★★', '', 'ok']];
    const o = pick4(r, Object.values(BUY), BUY[k]);
    const WHY = { ok: '수급이 살아 있고 막판에 전일보다 낮습니다 — BK 매수 자리입니다.', up: '막판에 전일보다 오른 날(양전)은 사지 않습니다. 음봉에서 받는 매매입니다.', brk: '양봉 돌파 추격은 BK가 아닙니다. 휩소 장세에서 윗꼬리에 물리기 쉽습니다.', early: '장중 수급은 잠정 추정치라 막판에 뒤집히기도 합니다. 오후 늦게, 또는 절반만 (보강안).', out: '진입 근거인 기관·외국인이 빠지는 중입니다. 수급이 다시 붙을 때까지 기다립니다.', bear: '하락장에는 현금 50%를 지키는 안에서만 삽니다.' };
    const spot = { ok: 'chg', up: 'chg', brk: 'chg', early: 'flow', out: 'flow', bear: 'mkt' }[k];
    return { tag: '매수·' + BUY[k].split(' — ')[0], q: '오늘 이 종목, 살까요?', opts: o, a: o.indexOf(BUY[k]),
      verdict: k === 'ok' ? ['do', '✅ 사도 된다 — ' + BUY.ok.split(' — ')[1]] : ['no', '⛔ 지금 사면 안 된다 — ' + BUY[k].split(' — ')[1]],
      why: WHY[k], look: [[spot, '여기를 본다']], guide: gd(k === 'ok' ? '15:10~15:15 매수 (매도호가)' : '사지 않는다'), screen: () => board(rows, '오늘 판') };
  }

  // ---------- 3. 보유 관리 ----------
  const HOLD = {
    tp: '절반 익절 (+5~9% 구간)', tp2: '나머지 익절', stop: '정리 — 손절 조건 (보강안)', keep: '보유 — 손절 조건 아님',
    peak: '정리·비중 축소 — 실적 꺾임 (피크아웃)', trap: '정리 — 물타기·존버 금지', fin: '정리 — 재무 훼손 손절',
  };
  function holdQ(r) {
    const k = r.pick(['tp', 'tp2', 'stop', 'keep', 'peak', 'trap', 'fin']);
    const ret = { tp: r.int(55, 75) / 10, tp2: r.int(88, 99) / 10, stop: -r.int(42, 55) / 10, keep: -r.int(8, 28) / 10, peak: r.int(-10, 15) / 10, trap: -r.int(100, 140) / 10, fin: -r.int(10, 40) / 10 }[k];
    const flow = { stop: '기관 2일 연속 순매도', trap: '기관·외국인 5일 연속 이탈', tp2: '기관 순매수 유지', tp: '기관 순매수 유지', keep: '기관 순매수 유지', peak: '혼조', fin: '혼조' }[k];
    const news = { peak: '다음 분기 영업이익 추정치 ' + r.int(25, 45) + '% 하향', fin: '분기보고서: 부채비율 ' + r.int(105, 140) + '% (100% 초과)', trap: '"재무는 좋으니 버티자"는 생각이 듦' }[k] || '특별한 일 없음';
    const rows = [['수익률 (평단 대비)', (ret > 0 ? '+' : '') + ret.toFixed(1) + '%', '', 'ret'], ['보유', r.int(2, 15) + '거래일' + (k === 'tp2' ? ' · 절반은 이미 익절' : ''), '', 'days'], ['수급 (확정)', flow, '', 'flow'], ['뉴스 · 재무', news, '', 'news']];
    const o = pick4(r, Object.values(HOLD), HOLD[k]);
    const WHY = { tp: '+5~9% 구간에 들어왔습니다. 나눠 팔아 회전율을 지킵니다.', tp2: '목표 상단입니다. 나머지를 정리하고 다음 후보로.', stop: '−4~5% 이탈 + 수급 2일 연속 이탈 — 진입 근거가 사라졌습니다 (보강안, 확정 전).', keep: '수급이 살아 있고 손절 조건에 닿지 않았습니다. 계획대로 둡니다.', peak: '지난 이익이 좋아도 다음 실적이 꺾이면 바닥 밑 지하실이 열립니다 (보강안).', trap: '재무 안도감이 손절을 마비시키는 함정입니다. 물타기·존버하지 않습니다.', fin: '부채비율 100% 초과는 책의 재무 손절 사유입니다. 다음 거래일에 정리하고 매수 금지에 올립니다.' };
    const spot = { tp: 'ret', tp2: 'ret', stop: 'flow', keep: 'flow', peak: 'news', trap: 'news', fin: 'news' }[k];
    const sell = k !== 'keep';
    return { tag: '보유·' + HOLD[k].split(' ')[0], q: '보유 종목입니다. 지금 할 일은?', opts: o, a: o.indexOf(HOLD[k]),
      verdict: sell ? [k === 'tp' || k === 'tp2' ? 'do' : 'no', k === 'tp' || k === 'tp2' ? '✅ 팔아야 한다 — ' + HOLD[k] : '⛔ 계속 들고 있으면 안 된다 — ' + HOLD[k].split(' — ')[1]] : ['do', '✅ 그대로 둔다 — 손절 조건에 닿지 않음'],
      why: WHY[k], look: [[spot, '여기를 본다']], guide: gd(HOLD[k]), screen: () => board(rows, '보유 카드') };
  }

  const many = (fn, n) => (r) => Array.from({ length: n }, () => fn(r));
  B.drills = [
    { id: 'b-pick', title: 'BK 후보 고르기 — 재무 · 낙폭 · 수급', ref: 'BK 3 · 4', sees: '후보 카드 9칸', intro: '재무 6줄, 고점 대비 낙폭, 기관·외국인 수급을 보고 BK 후보가 되는지, 안 되면 어디서 걸리는지 고릅니다. 모두 통과하는 카드도 섞여 있습니다.', set: many(pickQ, 8) },
    { id: 'b-buy', title: '오늘 살까 — 막판 음봉 판정', ref: 'BK 2 · 5', sees: '시각 · 오늘 등락 · 수급 · 시황', intro: '후보 종목의 오늘 판을 보고 살지 말지 정합니다. 수급이 살아 있는 막판 음봉만 삽니다.', set: many(buyQ, 8) },
    { id: 'b-hold', title: '보유 관리 — 익절 · 손절 · 함정', ref: 'BK 6 · 7', sees: '수익률 · 보유일 · 수급 · 뉴스', intro: '보유 종목을 익절할지, 둘지, 정리할지 고릅니다. 손절 기준은 보강안(확정 전)입니다.', set: many(holdQ, 8) },
  ];
  B.pickQ = pickQ; B.buyQ = buyQ; B.holdQ = holdQ;
})(typeof window !== 'undefined' ? window : globalThis);
