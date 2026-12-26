/* 공통 과정 3·4단계 — 매수 직전 10초 체크(부록 B) · 돈·멘탈·복기(13~15장) · 4대 한계(부록 D). */
(function (root) {
  const MT = root.MT;
  const X = MT.cc = MT.cc || {};
  const board = MT.sceneBoard;
  const won = (m) => MT.fmt(Math.round(m)) + '만';

  // ---------- 3단계: 매수 직전 10초 체크 ----------
  // [항목, 맞는 값들, 틀린 값들, 규칙]
  const CHK = [
    ['시황·지수', ['코스피 20일선 위 · 외국인 선물 매수 — 내 방향과 같음', '테마 강세장 · 오늘 무기(짝꿍)와 맞음'], ['코스피 60·120 역배열 고갈장인데 단타', '외국인 선물 대량 매도 중 상승 베팅'], 'n9'],
    ['주문 세팅', ['고정 금액 1,500만 = 감당 손실 30만 ÷ 2%', '고정 금액 3,000만 (장세표 비중)'], ['예수금 98% 비율 주문', '감 — "이번엔 크게"'], 'n4'],
    ['종목 자격', ['시총 3,100억 · 거래대금 820억 · 넣을 돈이 1~5호가 합계의 35%', '시총 5조 · 거래대금 순위 12위'], ['시총 450억 · 매수 1~5호가 합계 2,500만', '거래대금 90억 · 메인 섹터 밖'], 'n5'],
    ['사전 준비', ['어젯밤 DB에 올린 테마 2등주 · 3줄 논리 있음', '어제 트레이더 뷰에 적은 대장주'], ['오늘 처음 본 종목 · 이유 모름', '단톡방에서 방금 들은 종목'], 'n1'],
    ['시가 베팅 (할 때만)', ['오늘은 시가 베팅 안 함', '예상 갭 +4% · 08:58 예상 거래대금 120억 · 취소된 큰 주문 없음'], ['예상 갭 +12% · 프리마켓에서 이미 과열', '08:52 예상체결가만 보고 정각에 추격'], 'n11'],
    ['타점·수급', ['1등주 상한가 잠김 · 2등주 프로그램 순매수', '15분봉 120선 위 안착 · 3분봉 -2% 지지'], ['2등주 프로그램 순매도 선출회', '1등주 상한가가 풀렸다 다시 붙음 (상풀림)'], 'd4'],
    ['손절·청산', ['손절 -2% 입력 · +2% 절반 · 5분 룰', '손절 -2% · 15:10 먼저 나눠 팔기 · 익일 NXT'], ['손절가 없음 — "상황 봐서"', '청산 계획 없음 · 목표가만'], 'd1'],
  ];
  function checkQ(r) {
    const clean = r() < 0.2;
    const bad = clean ? -1 : r.int(0, CHK.length - 1);
    const rows = CHK.map((c, i) => [c[0], r.pick(i === bad ? c[2] : c[1]), '', 'c' + i]);
    const opts = CHK.map((c, i) => (i + 1) + '. ' + c[0]).concat(['모두 통과 — 산다']);
    const x = bad >= 0 && X.rule(CHK[bad][3]);
    return { tag: '10초·' + (clean ? '통과' : CHK[bad][0]), rule: bad >= 0 ? CHK[bad][3] : null, q: '매수 직전 10초 체크 — 걸리는 항목은?', opts: opts, a: clean ? CHK.length : bad,
      why: clean ? '일곱 항목 모두 통과입니다. 그래도 손절선은 미리 걸어 둡니다.' : CHK[bad][0] + ' — "' + rows[bad][1] + '". ' + X.say(x) + '. ' + x.why + ' 한 항목이라도 걸리면 사지 않습니다.',
      look: clean ? [['c0', '위에서부터 차례로']] : [[rows[bad][3], '걸린 항목']], guide: { act: clean ? '산다 (계획대로)' : '사지 않는다', size: clean ? '계획한 고정 금액' : '0', exit: clean ? '미리 정한 손절·청산' : '—', when: '매수 버튼 누르기 10초 전' },
      screen: () => board(rows, '매수 직전 10초 체크') };
  }

  // ---------- 4단계: 큰 손절 뒤 3단계 리셋 ----------
  const RESET = [
    ['오늘 (손절 직후)', '당일 셧다운 — HTS를 끄고 밖으로 나간다', ['만회하려고 바로 다른 종목을 산다', '비중을 두 배로 키워 한 번에 복구', '같은 종목을 다시 산다']],
    ['내일', '하루 완전히 쉬거나 비중을 1/3~1/5로 줄여 작은 승리부터', ['반등장이니 평소보다 크게', '어제 손실만큼 목표를 올린다', '미수를 켠다']],
    ['복기할 때', '같은 근거였다면 "자연재해"로 털고, 원칙 위반(뇌동·물타기)만 녹화로 고친다', ['모든 손절을 내 탓으로 자책한다', '복기는 건너뛰고 새 기법을 찾는다', '손실 종목을 다시는 안 본다']],
  ];
  function resetQ(r) {
    const k = r.int(0, 2), [when, right, wrong] = RESET[k];
    const loss = r.int(25, 60) * 10;
    const rows = [['방금', '-' + MT.fmt(loss) + '만 원 큰 손절', 'dn', 'loss'], ['오늘 손익', '-' + (r.int(25, 50) / 10).toFixed(1) + '% (한도 넘음)', 'dn', 'pl'], ['기분', '"지금 만회할 수 있다"', '', 'mood'], ['단계', when, '', 'step']];
    const opts = MT.sceneGen.shuffle(r, [right].concat(wrong));
    return { tag: '리셋·' + when, rule: k < 2 ? 'n9' : 'd6', q: '큰 손절 3단계 리셋 — ' + when + ' 할 일은?', opts: opts, a: opts.indexOf(right),
      why: '① 오늘: 당일 셧다운 ② 내일: 쉬거나 비중 1/3~1/5 ③ 복기: 자연재해와 원칙 위반을 나눔. 멘탈이 깨진 다음 날은 반등장이 와도 쉽니다.',
      look: [['step', '지금 어느 단계인가'], ['mood', '복수 매매 신호']], guide: { act: right, size: k === 1 ? '1/3~1/5' : k === 0 ? '0' : '—', exit: '—', when: when }, screen: () => board(rows, '계좌판') };
  }
  // 계좌 브레이크: 월 30% 페이백 · 총자산 -10%
  function brakeQ(r) {
    if (r() < 0.5) {
      const top = r.int(20, 60) * 100, cut = r() < 0.5, now = Math.round(top * (cut ? 1 - r.int(31, 45) / 100 : 1 - r.int(5, 25) / 100));
      const rows = [['이번 달 최고 수익', '+' + won(top), 'up', 'top'], ['지금 이번 달 수익', '+' + won(now), '', 'now'], ['깎인 비율', Math.round((1 - now / top) * 100) + '%', cut ? 'dn' : '', 'pct']];
      return { tag: '브레이크·30%', q: '이번 달 매매를 계속해도 됩니까?', opts: ['계속한다', '이번 달 매매 종료 (30% 페이백 룰)'], a: cut ? 1 : 0,
        why: '월간 최고 수익의 30%가 깎이면 그 달은 끝냅니다. 지금 ' + Math.round((1 - now / top) * 100) + '% 깎였습니다' + (cut ? ' → 종료.' : ' → 30% 전이라 계속하되 비중을 지킵니다.'),
        look: [['top', '이번 달 최고'], ['pct', '깎인 비율']], guide: { act: cut ? '이번 달 종료' : '원칙대로 계속', size: '—', exit: '30% 깎이면 종료', when: '매일 장 후' }, screen: () => board(rows, '이번 달 계좌') };
    }
    const top = r.int(5, 30) * 1000, hit = r() < 0.5, now = Math.round(top * (hit ? 1 - r.int(10, 16) / 100 : 1 - r.int(2, 8) / 100));
    const rows = [['총자산 고점', won(top), '', 'top'], ['지금 총자산', won(now), hit ? 'dn' : '', 'now'], ['고점 대비', '-' + ((1 - now / top) * 100).toFixed(1) + '%', hit ? 'dn' : '', 'pct']];
    return { tag: '브레이크·-10%', q: '어떻게 합니까?', opts: ['평소대로', '일괄 청산 · 1~2주 강제 휴식', '비중을 키워 복구', '미수로 메운다'], a: hit ? 1 : 0,
      why: '총자산 고점 대비 -10%면 일괄 청산하고 1~2주(최대 3주) 쉽니다. 지금 -' + ((1 - now / top) * 100).toFixed(1) + '%' + (hit ? ' → 휴식.' : ' → 아직 아님. 단, 연승 뒤 첫 큰 손실이면 비중부터 1/2~1/4로.'),
      look: [['pct', '고점 대비']], guide: { act: hit ? '청산 · 휴식' : '평소대로', size: hit ? '0' : '평소', exit: '-10%면 휴식', when: '매일 장 후' }, screen: () => board(rows, '총자산') };
  }
  // 출금 계산 (7:1:1)
  function payQ(r) {
    const w = r.int(10, 60) * 10, right = Math.round(w * 0.7);
    const opts = MT.sceneGen.shuffle(r, [right, Math.round(w * 0.3), Math.round(w * 0.5), w].filter((x, i, a) => a.indexOf(x) === i)).map((x) => won(x) + ' 원');
    const rows = [['오늘 수익', '+' + won(w) + ' 원', 'up', 'pl'], ['나누는 법', '70% 출금 · 10% 연습 계좌 · 10% 저축', '', 'rule']];
    return { tag: '출금·7:1:1', rule: 'd5', ctx: '오늘 수익 +' + won(w) + ' 원', q: '지금 은행으로 옮길 돈은?', opts: opts, a: opts.indexOf(won(right) + ' 원'),
      why: '수익 ' + won(w) + ' × 70% = ' + won(right) + ' 원. 계좌에 쌓아 두면 사이버 머니 착시로 비중이 저절로 커집니다. (다른 방식: 기준 시드 초과분 100% · 수익 50%)',
      look: [['pl', '오늘 수익'], ['rule', '7:1:1']], guide: { act: won(right) + ' 원 출금', size: '내일도 원금 기준', exit: '—', when: '장 마감 뒤 바로' }, screen: () => board(rows, '장 마감') };
  }
  // 4대 한계
  const LIM = [
    ['전략 섞기(짬뽕)', ['오늘 한 계좌로 짝꿍·돌파·종가 베팅·대형주 추세를 다 돌린다', '세 고수 기법을 다 배웠으니 장중에 기분 따라 바꿔 쓴다'], '메인 무기 1~2개만 고정하거나 계좌를 나눕니다. 슬럼프의 핵심 원인이었습니다.'],
    ['생존자 편향', ['고수들이 월억을 벌었으니 나도 횡보장에서 월 30%를 목표로 한다', '강세장 1년 수익을 매년 기대한다'], '이들은 강세장을 지나 살아남은 극소수입니다. 하락·횡보장은 0~10% 방어만 해도 대성공입니다.'],
    ['감각 따라 하기', ['고수처럼 "실적을 믿고" 손절선 아래에서 버틴다', '고수가 30억 낙주를 했으니 나도 큰 비중으로 낙주'], '숫자 규칙은 바로 따르고, 감각 영역은 내 기록 100회 전에는 따라 하지 않습니다.'],
    ['레버리지 서두르기', ['칼손절 준수율이 70%인데 미수를 켠다', '연습 50회 만에 신용으로 키운다'], '칼손절 95% · 100회 검증 전엔 현금 100% 이하. 쓰더라도 시드 10%만 떼어 먼저 시험합니다.'],
  ];
  function limitQ(r) {
    const k = r.int(0, 3), [, acts, why] = LIM[k];
    const rows = [['생각', r.pick(acts), 'dn', 'idea']];
    return { tag: '한계·' + LIM[k][0], rule: ['n6', null, 'c6', 'c1'][k], q: '이 생각이 빠진 함정은?', opts: LIM.map((x) => x[0]), a: k, why: LIM[k][0] + ' — ' + why,
      look: [['idea', '무엇을 착각했나']], guide: { act: '함정을 알아차리고 원래 규칙으로', size: '—', exit: '—', when: '계획 세울 때' }, screen: () => board(rows, '오늘 계획') };
  }
  // 100점 원칙 성적표 → 증액
  const SC = ['칼손절·프로그램 탈출 준수 95%+', '물타기·미수·점심·종배 아침 추매·잡주 0회', '장 후 트레이더 뷰·DB·일지 100%', '베스트·워스트 녹화 복기', '수익일 초과분 즉시 출금'];
  function scoreQ(r) {
    const pts = SC.map(() => r.pick([20, 20, 20, 15, 10]));
    const sum = pts.reduce((a, b) => a + b, 0), ok = sum >= 90;
    const rows = SC.map((s, i) => [s, pts[i] + ' / 20', pts[i] < 20 ? 'dn' : '', 's' + i]).concat([['합계', sum + ' / 100', ok ? 'up' : 'dn', 'sum']]);
    return { tag: '성적표·' + (ok ? '증액가능' : '증액불가'), rule: 'c7', q: '이번 달 성적표입니다. 시드를 늘려도 됩니까? (다섯 달 연속 흑자라고 가정)', opts: ['늘릴 수 있다 (늘린 첫 1주는 예전 비중)', '늘리면 안 된다'], a: ok ? 0 : 1,
      why: '합계 ' + sum + '점. 90점 미만이면 수익이 나도 증액하지 않습니다. 돈이 아니라 원칙 점수가 증액 기준입니다.', look: [['sum', '합계'], [rows[pts.indexOf(Math.min(...pts))][3], '가장 낮은 항목']],
      guide: { act: ok ? '증액 · 첫 1주는 예전 비중' : '그대로 · 낮은 항목부터 고침', size: '—', exit: '—', when: '월말' }, screen: () => board(rows, '100점 원칙 성적표') };
  }
  X.checkQ = checkQ; X.resetQ = resetQ; X.brakeQ = brakeQ; X.payQ = payQ; X.limitQ = limitQ; X.scoreQ = scoreQ; X.SC = SC;

  X.drills = (X.drills || []).concat([
    { id: 'c-check', title: '매수 직전 10초 체크', ref: '부록 A', sees: '체크 7항목 (시황 · 주문 · 종목 자격 · 사전 준비 · 시가 베팅 · 타점 · 손절·청산)', onAnswer: (q, ok) => X.miss(q.rule, ok),
      intro: '사기 직전 일곱 항목을 위에서부터 확인합니다. 한 항목이라도 걸리면 사지 않습니다. 다 통과하는 판도 섞여 있습니다.',
      set(r) { const qs = []; for (let i = 0; i < 8; i++) qs.push(checkQ(r)); return qs; } },
    { id: 'c-money', title: '돈 · 멘탈 · 4대 한계', ref: '33장 · 부록 C·E', sees: '계좌판 · 성적표 · 오늘 계획', onAnswer: (q, ok) => X.miss(q.rule, ok),
      intro: '큰 손절 뒤 3단계 리셋, 계좌 브레이크(월 30% · 총자산 -10%), 출금 7:1:1, 원칙 성적표 90점, 그리고 책이 경고하는 4대 한계(전략 섞기 · 생존자 편향 · 감각 따라 하기 · 레버리지)를 판단합니다.',
      set(r) { return MT.sceneGen.shuffle(r, [resetQ(r), resetQ(r), brakeQ(r), brakeQ(r), payQ(r), limitQ(r), limitQ(r), scoreQ(r)]); } },
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
