/* 공통 과정 2단계 — 시황 3단계 (통합본 2장 · 16장 · 부록 C 일일 워크시트).
   ① 온도계(미 증시·코스피 20·60·120일선) → ② 엔진(외국인 선물·현물, 기관 연속, 프로그램) → ③ 방향타(돈이 몰린 섹터, 재료 등급).
   아침 판 한 장으로 국면 → 무기 → 비중 → 오늘 금지 하나를 이어서 정한다. 재료 등급 훈련 포함. */
(function (root) {
  const MT = root.MT;
  const X = MT.cc = MT.cc || {};
  const board = MT.sceneBoard;
  const f1 = (x) => (x > 0 ? '+' : '') + x.toFixed(1) + '%';

  // 6국면: 이름, 무기, 비중, 오늘 금지(규칙 id), 판 만들기
  const PH = [
    { k: 'bull', name: '1. 대세 상승 (대형주 주도)', arm: '대형주 추세 (눌림 지정가 · 신고가 파동) · 수급주 · 지수 주도주 종가 베팅', size: '80~100% (익숙해진 뒤 단계적으로 · 레버리지는 검증된 사람만)', no: 'n6',
      rows: (r) => [['간밤 미 증시', '나스닥 ' + f1(r.int(6, 18) / 10) + ' · 빅테크 실적 호조', 'up', 'us'], ['코스피 위치', '20일선 위 · 60·120일선 정배열', 'up', 'idx'], ['외국인', '선물 ' + MT.fmt(r.int(5, 14) * 1000) + '계약 · 현물 반도체 순매수', 'up', 'fut'], ['기관', r.int(6, 12) + '일 연속 순매수 (투신·연기금)', 'up', 'inst'], ['돈이 몰린 곳', '반도체·전력 대형주 거래대금 상위 독식 · 테마 2등주는 안 따라옴', '', 'rank'], ['재료', 'A급 — 미 빅테크 AI 투자 확대', 'up', 'news']],
      look: [['idx', '지수 20일선 위 · 정배열'], ['fut', '외국인 선물·현물 매수'], ['rank', '대형주가 거래대금 독식']] },
    { k: 'theme', name: '2. 테마·순환매 강세', arm: '짝꿍 · 신고가 돌파 · 상따 · 시세 초입 NXT 종가 베팅', size: '50~70% · 10시에 벌었으면 일찍 끝', no: 'n7',
      rows: (r) => [['간밤 미 증시', '보합 ' + f1(r.int(-3, 3) / 10), '', 'us'], ['코스피 위치', '바닥권 횡보 · 20일선 근처', '', 'idx'], ['외국인', '선물 소폭 매도 · 방향 없음', '', 'fut'], ['기관', '관망', '', 'inst'], ['돈이 몰린 곳', r.pick(['로봇', '원전', '전력설비', '조선기자재']) + ' 테마 ' + r.int(3, 6) + '종목 동반 급등 · 합산 거래대금 ' + MT.fmt(r.int(11, 25) * 100) + '억', 'up', 'rank'], ['재료', 'B급 — 국내 정책 발표 (산업 지원)', 'up', 'news']],
      look: [['rank', '테마 3종목+ 동반 · 합산 1,000억+'], ['idx', '지수는 바닥·횡보']] },
    { k: 'dip', name: '3. 단기 조정 · 변동성 발작', arm: '오버나잇 포기 → 시가 베팅(시가 재돌파 · 10분) · 5분 -20% 낙주 · 대장주 -10~-11% 깊은 눌림만', size: '0~10% (평소의 1/10) · 5분 급락을 받는 매매는 15~20%, 깊은 눌림은 평소의 50% 이하까지', no: 'n15',
      rows: (r) => [['간밤 미 증시', '나스닥 ' + f1(-r.int(21, 35) / 10) + ' 급락', 'dn', 'us'], ['코스피 위치', '20일선 이탈 · 60일선은 아직 위', 'dn', 'idx'], ['외국인', '선물 ' + MT.fmt(r.int(6, 15) * 1000) + '계약 순매도', 'dn', 'fut'], ['기관', '혼조', '', 'inst'], ['돈이 몰린 곳', '대형주 개장 5분 -' + r.int(15, 20) + '% 투매 뒤 멈칫', 'dn', 'rank'], ['재료', 'A급 — 미 금리 급등 우려', 'dn', 'news']],
      look: [['us', '밤사이 -2%+ 급락'], ['idx', '지수 20일선 이탈'], ['rank', '대형주 수직 투매']] },
    { k: 'war', name: '4. 지정학 위기 · 급락장', arm: '헤지 테마(방산·유가·보안) 한 방향 종가 베팅 · 3~4일 차부터 아주 잘게', size: '작게 · 맞지 않으면 전면 관망', no: 'n6',
      rows: (r) => [['간밤 미 증시', '유가 +' + r.int(6, 12) + '% 폭등 · 증시 하락', 'dn', 'us'], ['코스피 위치', '-' + (r.int(30, 50) / 10).toFixed(1) + '% 급락 · 서킷브레이커 경고', 'dn', 'idx'], ['외국인', '선물·현물 대량 매도', 'dn', 'fut'], ['기관', '방산만 순매수', '', 'inst'], ['돈이 몰린 곳', '방산·유가·보안 대장주만 지수 거스르고 상승', 'up', 'rank'], ['재료', 'A급 — ' + r.pick(['중동 전쟁 확전', '해협 봉쇄 우려', '지정학 위기 고조']), 'dn', 'news']],
      look: [['idx', '지수 급락'], ['rank', '헤지 섹터만 역행'], ['news', '전쟁·유가 재료']] },
    { k: 'dry', name: '5. 장기 하락 · 거래대금 고갈', arm: '매매하지 않음 (현금 관망 · 운용금 70% 인출)', size: '0%', no: 'n9',
      rows: (r) => [['간밤 미 증시', '약보합', '', 'us'], ['코스피 위치', '60·120일선 역배열 · ' + r.int(3, 8) + '주째 하락', 'dn', 'idx'], ['외국인', '현물 ' + r.int(10, 25) + '일 연속 순매도', 'dn', 'fut'], ['기관', '관망', '', 'inst'], ['돈이 몰린 곳', '대장주 거래대금 ' + r.int(150, 290) + '억 (300억 미만) · 테마 확산 없음', 'dn', 'rank'], ['재료', 'C급 — 개별 공시뿐', '', 'news']],
      look: [['idx', '60·120일선 역배열'], ['rank', '대장주 거래대금 300억 미만']] },
    { k: 'top', name: '6. 계좌 고점 · 과열 · 연휴 직전', arm: '비중 1/2~1/4로 줄이거나 1~2주 쉼 · 기다리던 발표가 있는 날은 아침 갭에 모두 팖 · 다음 주도 섹터 기다림', size: '1/2~1/4 또는 0%', no: 'n13',
      rows: (r) => [['간밤 미 증시', '사상 최고치 근처', 'up', 'us'], ['코스피 위치', '20일선과 이격 +' + r.int(9, 15) + '% · 과열', '', 'idx'], ['외국인', '차익 실현 매도 시작', 'dn', 'fut'], ['내 계좌', r.int(9, 12) + '일 연속 수익 뒤 어제 첫 큰 손실 -' + (r.int(25, 45) / 10).toFixed(1) + '%', 'dn', 'acct'], ['돈이 몰린 곳', '상한가 ' + r.int(12, 20) + '종목 속출 · 주도주 거래대금 폭발 뒤 장대음봉', 'dn', 'rank'], ['일정', r.pick(['내일부터 사흘 연휴', '공매도 재개 이틀 전', '관세 발표 전날']), '', 'news']],
      look: [['acct', '연승 뒤 첫 큰 손실'], ['rank', '상한가 속출 광기 · 끝물 음봉'], ['news', '연휴·제도 일정']] },
  ];
  X.PHASES = PH;
  const pickOpts = (r, all, right, n) => { const o = MT.sceneGen.shuffle(r, all.filter((x) => x !== right)).slice(0, n - 1); o.splice(r.int(0, n - 1), 0, right); return o; };

  function dayChain(r, ph) {
    const p = ph || r.pick(PH);
    const rows = p.rows(r);
    const scr = () => board(rows, '아침 판 — ① 온도계 · ② 엔진 · ③ 방향타');
    const gd = { act: p.arm, size: p.size, exit: '종목 -2% · 하루 -2~-3%면 종료', when: '장 전 08:40까지 (전날 밤 80% · 장중 20% 확인)' };
    const no = X.rule(p.no);
    const allNo = ['n7', 'n6', 'n15', 'n13', 'n9', 'n11', 'n2', 'n3'];
    const noOpts = pickOpts(r, allNo, p.no, 4);
    return [
      { tag: '판정·국면', rule: null, q: '① 오늘 국면은?', opts: PH.map((x) => x.name), a: PH.indexOf(p), why: p.name + ' — 판별 신호: ' + p.look.map((x) => x[1]).join(' · ') + '.', look: p.look, guide: gd, screen: scr },
      { tag: '판정·무기', q: '② ' + p.name.slice(3) + ' 장에서 꺼낼 무기는?', opts: (() => { const o = pickOpts(r, PH.map((x) => x.arm), p.arm, 4); return o; })(), a: null, why: '책의 국면표: ' + p.arm + '.', look: p.look.slice(0, 1), guide: gd, screen: scr, _right: p.arm },
      { tag: '판정·비중', q: '③ 오늘 허용 비중은?', opts: null, a: null, why: '국면이 비중을 정합니다: ' + p.size + '. 주문창은 이 비중을 고정 금액으로 미리 바꿔 둡니다.', look: p.look.slice(0, 1), guide: gd, screen: scr, _right: p.size, _all: PH.map((x) => x.size) },
      { tag: '판정·금지', rule: p.no, q: '④ 오늘 특히 하지 말 것 하나는?', opts: noOpts.map((id) => X.rule(id).rule), a: noOpts.indexOf(p.no), verdict: ['no', '⛔ 오늘 하면 안 된다: ' + no.rule], why: p.name.slice(3) + ' 장에서 가장 자주 계좌를 깨는 행동: ' + no.rule + '. ' + no.why, look: p.look.slice(-1), guide: gd, screen: scr },
    ].map((q) => {
      if (q._right && !q.opts) { const all = [...new Set(q._all)]; q.opts = pickOpts(r, all, q._right, Math.min(4, all.length)); }
      if (q._right) q.a = q.opts.indexOf(q._right);
      delete q._right; delete q._all;
      return q;
    });
  }

  // ---------- 재료 등급 · 언제 쓰나 ----------
  const NEWS = {
    A: ['미 빅테크 4곳 AI 데이터센터 투자 30% 확대 발표', '중동 전쟁 확전 · 유가 급등', '미 연준 금리 인하 시작', '엔비디아 실적 서프라이즈'],
    B: ['정부, 원전 수출 지원 대책 발표', '국내 반도체 특별법 국회 통과', '조선 3사 수주 잔고 사상 최대 (업계 통계)', '정부 로봇 산업 육성 5개년 계획'],
    C: ['코스닥 중소형사 30억 원 공급계약 공시', '○○전자 자사주 10억 매입', '△△바이오 임상 1상 신청', '□□산업 최대주주 변경'],
  };
  const GOPT = ['A급 — 세계급 큰 이슈', 'B급 — 국내 정책·산업', 'C급 — 개별 단일 공시'];
  function gradeQ(r) {
    const g = r.pick(['A', 'B', 'C']), t = r.pick(NEWS[g]);
    const rows = [['뉴스', t, '', 'news'], ['등급 기준', 'A 세계급(AI·전쟁·빅테크·미 금리) > B 국내 정책·산업 > C 개별 공시', '', 'rule']];
    return { tag: '재료·등급', q: '이 재료의 크기는?', opts: GOPT, a: 'ABC'.indexOf(g),
      why: g + '급. 이슈가 클수록 여러 종목이 오래 움직입니다. ' + (g === 'C' ? 'C급은 한 종목만 잠깐 — 테마 확산을 기대하지 않습니다.' : g === 'B' ? 'B급은 국내 테마 확산 재료 — 1·2·3등주를 미리 DB에 묶어 둡니다.' : 'A급은 섹터 전체·며칠 지속 — 대장주와 2등주를 모두 봅니다.'),
      look: [['news', '재료 내용'], ['rule', '등급 기준']], guide: { act: g === 'C' ? '그 종목만, 짧게' : '관련 테마 1·2·3등주 정리', size: '—', exit: '—', when: '전날 밤 · 장 전' }, screen: () => board(rows, '뉴스 카드') };
  }
  const WOPT = ['내일 시나리오에 넣는다 (장 전 계획용)', '바로 따라 산다', '이미 반영 — 오른 이유 확인용으로만 본다', '무시한다'];
  function whenQ(r) {
    const pre = r() < 0.5, g = r.pick(['A', 'B']), t = r.pick(NEWS[g]);
    const at = pre ? '전날 ' + r.int(18, 22) + ':' + String(r.int(0, 5) * 10).padStart(2, '0') + ' 기사' : '장중 ' + r.int(10, 13) + ':' + String(r.int(0, 59)).padStart(2, '0') + ' 텔레그램 속보 · 관련주 이미 +' + r.int(6, 14) + '%';
    const rows = [['뉴스', t, '', 'news'], ['본 때', at, pre ? '' : 'dn', 'at']];
    return { tag: '재료·시점', rule: pre ? 'd7' : 'n2', q: '이 뉴스를 어떻게 씁니까?', opts: WOPT, a: pre ? 0 : 2,
      why: pre ? '전날 18시 이후 뉴스는 다음 날 시나리오의 재료입니다. 장 전에 관련 1·2·3등주를 정리해 둡니다.' : '장중 속보의 95%는 이미 가격에 반영된 "뉴스에 팔아라" 재료입니다. 오른 이유를 확인하는 데만 쓰고 추격하지 않습니다.',
      look: [['at', '언제 본 뉴스인가'], ['news', '재료']], guide: { act: pre ? '시나리오에 넣음' : '추격하지 않음', size: '—', exit: '—', when: pre ? '장 전' : '장중' }, screen: () => board(rows, '뉴스 카드') };
  }
  function numQ(r) {
    const num = r() < 0.5;
    const t = num ? r.pick(['1조 2,000억 원 LNG선 수주 공시', '3분기 영업이익 전년 대비 +68% (발표)', '해외 증권사 목표주가 60만→70만→90만 연속 상향'])
      : r.pick(['"내년 실적이 좋아질 것" 유튜브 전망', '"수주 기대감" 커뮤니티 글', '"곧 대형 계약 임박" 루머']);
    const rows = [['재료', t, '', 'news'], ['대형주 추세 기준', '실제 숫자가 찍힌 수주·실적 재료만', '', 'rule']];
    return { tag: '재료·숫자', rule: num ? null : 'n1', q: '대형주 추세 매매의 근거로 쓸 수 있습니까?', opts: ['쓴다 — 숫자가 찍힌 재료', '안 쓴다 — 기대감·말뿐'], a: num ? 0 : 1,
      why: num ? '실제 숫자(수주액·실적·목표가 상향 추세)가 찍혔습니다. 3줄 논리의 한 줄이 됩니다.' : '숫자가 없는 기대감·루머입니다. 소음 차단 — 유튜브·리딩방·루머는 근거가 아닙니다.',
      look: [['news', '숫자가 있나'], ['rule', '기준']], guide: { act: num ? '관심 종목에 올림' : '근거에서 뺌', size: '—', exit: '—', when: '장 후 트레이더 뷰' }, screen: () => board(rows, '재료 카드') };
  }
  X.dayChain = dayChain; X.gradeQ = gradeQ; X.whenQ = whenQ; X.numQ = numQ;

  X.drills = (X.drills || []).concat([
    { id: 'c-day', title: '오늘 시황 판정 (국면 → 무기 → 비중 → 금지)', ref: '4장 · 33장 · 부록 C', sees: '아침 판 (미 증시 · 코스피 위치 · 외국인 · 기관 · 돈이 몰린 곳 · 재료)', onAnswer: (q, ok) => X.miss(q.rule, ok),
      intro: '아침 판 한 장을 보고 네 가지를 이어서 정합니다 — ① 국면(6개 중) ② 오늘 꺼낼 무기 ③ 허용 비중 ④ 오늘 특히 하지 말 것. 책의 일일 워크시트와 같은 순서입니다.',
      set(r) { const ps = MT.sceneGen.shuffle(r, PH).slice(0, 2); return dayChain(r, ps[0]).concat(dayChain(r, ps[1])); } },
    { id: 'c-news', title: '재료 등급 · 언제 쓰나', ref: '4장 방향타', sees: '뉴스 카드 · 재료 카드', onAnswer: (q, ok) => X.miss(q.rule, ok),
      intro: '재료 크기(A 세계급 > B 국내 정책 > C 개별 공시), 본 시점(전날 밤 계획용 / 장중 속보는 95% 반영), 숫자가 찍힌 재료인지를 가립니다.',
      set(r) { return MT.sceneGen.shuffle(r, [gradeQ(r), gradeQ(r), gradeQ(r), whenQ(r), whenQ(r), whenQ(r), numQ(r), numQ(r)]); } },
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
