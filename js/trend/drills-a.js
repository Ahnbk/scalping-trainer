/* 대형주 추세추종 — 장면 판단 훈련 ①~④ (지수 국면 · 주도주 고르기 · 일봉 자리 · JH ZONE 타점).
   문제 = { tag, q, opts, a, why, look: [[data-spot, 설명]], screen() }. 정답은 그린 자료를 규칙으로 판정해 정한다.
   자료가 의도한 모양이 안 나오면 다시 만든다 (같은 rng 흐름이라 seed가 같으면 결과도 같음). 종목 이름은 모두 지어낸 것. */
(function (root) {
  const MT = root.MT;
  const G = MT.sceneGen;
  const h = (...a) => MT.h(...a);
  const T = MT.trend = MT.trend || {};
  const S = T.scenes = T.scenes || [];
  const NAMES = T.names = ['한빛중공업', '대한전력', '미래반도체', '동해조선', '태성에어로', '누리바이오', '세진원자력', '한결케이블', '우진증권', '대성케미칼', '가람로보틱스', '새봄엔터', '금강건설', '청운자동차', '서해해운', '백두전자', '푸른제약', '온누리통신'];
  const chip = MT.scChip;
  const retry = (r, make, ok) => { let x; for (let k = 0; k < 40; k++) { x = make(); if (ok(x)) return x; } return x; };
  const ma = G.ma;

  // ---------- ① 지수 국면 판정 ----------
  const REG = ['공격', '경계', '회복', '방어', '관망']; // 순서 = T.regimeOpts (calc.js)
  function idxBars(r, kind) {
    const s = r.int(2300, 2900);
    if (kind === '공격') return G.daily(r, s, [{ days: 80, drift: -0.04, vol: 0.8 }, { days: 70, drift: 0.22, vol: 0.8 }, { days: 30, drift: 0.28, vol: 0.6 }]);
    if (kind === '경계') return G.daily(r, s, [{ days: 80, drift: -0.04, vol: 0.8 }, { days: 70, drift: 0.25, vol: 0.8 }, { days: 22, drift: 0.2, vol: 0.6 }, { days: 8, drift: -0.55, vol: 0.4 }]);
    if (kind === '회복') return G.daily(r, s, [{ days: 80, drift: 0.08, vol: 0.8 }, { days: 70, drift: -0.3, vol: 0.8 }, { days: 20, drift: -0.1, vol: 0.6 }, { days: 10, drift: 0.6, vol: 0.5 }]);
    if (kind === '방어') return G.daily(r, s, [{ days: 80, drift: 0.08, vol: 0.8 }, { days: 70, drift: -0.25, vol: 0.8 }, { days: 30, drift: -0.25, vol: 0.7 }]);
    return G.daily(r, s, [{ days: 180, drift: 0, vol: 0.9 }]);
  }
  function idxState(b) { // 지수 위치 판정 (이벤트 빼고)
    const c = b[b.length - 1].c, m20 = ma(b, 20), m60 = ma(b, 60), m120 = ma(b, 120);
    if (c <= m20 && c <= m60 && c <= m120) return '방어'; // 세 선을 모두 깨면 정배열이어도 방어
    if (m60 > m120) return c > m20 ? '공격' : '경계';
    if (m60 < m120) return c > m20 ? '회복' : '방어';
    return '?';
  }
  function regimeQ(r, kind) {
    const ev = kind === '관망';
    const bars = retry(r, () => idxBars(r, kind), (b) => (ev ? true : idxState(b) === kind));
    const st = idxState(bars);
    const ans = ev ? '관망' : st;
    const a = REG.indexOf(ans), inv = ma(bars, 60) < ma(bars, 120), all3 = [20, 60, 120].every((n) => bars[bars.length - 1].c <= ma(bars, n));
    const fut = ans === '공격' ? r.int(3, 12) * 1000 : ans === '방어' ? -r.int(4, 14) * 1000 : r.int(-6, 6) * 1000 || 1500;
    const evText = ev ? r.pick(['내일 미국 관세 발표 · 외국인·기관 관망', '공매도 재개 첫 주 · 거래소 시스템 혼선', '징검다리 연휴 직전 · 대형 정치 일정']) : '특이 일정 없음';
    const why = {
      공격: '60일선이 120일선 위(정배열)이고 지수가 20일선 위에 있습니다. 외국인 선물도 사고 있습니다 → 자산 증식 골든타임.',
      경계: '60일선은 아직 120일선 위(정배열)지만 지수가 20일선 아래로 내려왔습니다 → 강세장 속 흔들기. 신규 추격은 멈추고 20일선 회복을 기다립니다.',
      회복: '60일선은 아직 120일선 아래(역배열)지만 지수가 20일선을 되찾았습니다 → 하락 속의 반등입니다. 오래 들지 않고 짧게 끊습니다. 20일선을 다시 깨면 방어로 돌아갑니다.',
      방어: (all3 ? '지수가 20일선·60일선·120일선 모두 아래에 있습니다' + (inv ? ' (60·120일선도 역배열).' : '. 정배열이어도 세 선을 모두 깨면 방어입니다.') : '60일선이 120일선 아래(역배열)이고 지수가 20일선 아래입니다.') + ' → 지수를 이기는 종목은 없습니다. 약 70%를 빼 두고 쉽니다.',
      관망: '차트와 상관없이 큰 불확실성 일정(' + evText + ')이 있습니다. 메이저 자금이 멈추는 구간이라 현금으로 기다립니다 (8장 국면 5).',
    }[ans];
    const look = ev ? [['ev', '불확실성 일정'], ['fut', '외국인 선물 — 방향이 흐림']]
      : ans === '공격' ? [['ma60', '60일선이 120일선 위'], ['ma120', '120일선'], ['ma20', '지수가 20일선 위'], ['fut', '외국인 선물 순매수']]
        : ans === '경계' ? [['ma60', '60일선은 아직 120일선 위'], ['ma20', '20일선 아래로 내려옴'], ['today', '오늘 지수']]
          : ans === '회복' ? [['ma60', '60일선은 아직 120일선 아래'], ['ma20', '20일선을 되찾음'], ['today', '오늘 지수']]
            : [['ma60', inv ? '60일선이 120일선 아래로' : '60일선'], ['ma120', '120일선'], ['today', all3 ? '지수가 세 선 모두 아래' : '지수가 20일선 아래']];
    const guide = { act: { 공격: '신고가 대장 2~3종목 반복 파동 + JH ZONE 분할 매집', 경계: '신규 추격 중단 · 보유는 손절선 관리 · 메인 대장 -10~11% 투매만 단기 대응', 회복: '강한 종목만 며칠 안에 끝내는 짧은 매매 · 크게 싣지 않음', 방어: '신규 매수 중단 · 개별 반등 매매 금지', 관망: '매매 휴식 — 일정이 지나고 외국인·기관이 돌아올 때까지' }[ans],
      size: T.SIZE[ans], exit: ans === '공격' ? '평단 -2% · 15분봉 120선 이탈' : '보유분은 정해 둔 손절선에서 기계적으로 정리', when: T.when(0) };
    return { tag: ans, bars: bars, q: '오늘 코스피입니다. 운용은?', opts: T.regimeOpts, a: a, why: why, look: look, guide: guide,
      screen: () => h('div', null, [h('div', { class: 'sc-chips' }, [chip('외국인 코스피200 선물 ' + MT.sgn(fut) + '계약', 'fut', MT.upDn(fut)), chip(evText, 'ev', ev ? 'dn' : '')]),
        MT.dailyChart(bars, { show: 100, mas: [20, 60, 120], label: '코스피 일봉 100일' })]) };
  }
  S.push({ id: 't-regime', title: '지수 국면 판정', ref: '3.4절 · 8장', sees: '코스피 일봉 (20·60·120일선) + 외국인 선물 + 일정',
    intro: '코스피 20·60·120일선 위치와 외국인 선물, 불확실성 일정으로 오늘 국면(공격·경계·회복·방어·관망)과 운용 비중을 정합니다.',
    set(r) { return G.shuffle(r, REG).map((k) => regimeQ(r, k)); } });

  // ---------- ② 주도주 고르기 (순위표) ----------
  const HOT = ['조선', '전력기기', '반도체', '방산', '원전', '로봇'];
  const OTHER = ['디스플레이', '2차전지', '화학', '건설', '엔터', '통신', '해운'];
  const NONE = '오늘은 후보 없음';
  const SUP = { both: '기관·외국인 양매수', frg: '외국인만', sell: '기관·외국인 매도', inst: '기관만' };
  function leaderQ(r) {
    const main = r.pick(HOT), cnt = r.int(4, 8);
    const names = G.shuffle(r, NAMES);
    const none = r() < 0.22;
    const L = { role: 'L', sector: main, vr: r.int(1, 6), pct: r.range(4, 9), cap: r.int(80, 600) / 10, sup: 'both' };
    const S2 = { role: 'S2', sector: main, vr: L.vr + r.int(3, 18), pct: r.range(3.5, 8), cap: r.int(40, 300) / 10, sup: 'both' };
    const D = { role: 'D', sector: r.pick(OTHER), vr: r.int(1, Math.max(1, L.vr - 1)) , pct: -r.range(3, 6.5), cap: r.int(100, 800) / 10, sup: 'sell' };
    const O = { role: 'O', sector: r.pick(OTHER), vr: r.int(5, 20), pct: r.range(8, 13), cap: r.int(35, 120) / 10, sup: 'both' };
    const M = { role: 'M', sector: main, vr: r.int(10, 30), pct: r.range(14, 22), cap: r.int(10, 27) / 10, sup: 'both' };
    const F = { role: 'F', sector: main, vr: r.int(8, 30), pct: r.range(3, 7), cap: r.int(35, 150) / 10, sup: r.pick(['frg', 'inst']) };
    const X1 = { role: 'X', sector: r.pick(OTHER), vr: r.int(36, 70), pct: r.range(-1, 1.5), cap: r.int(30, 200) / 10, sup: 'inst' };
    const X2 = { role: 'X', sector: r.pick(HOT.filter((x) => x !== main)), vr: r.int(36, 90), pct: r.range(0.5, 2.5), cap: r.int(30, 200) / 10, sup: 'frg' };
    let rows = [L, S2, D, O, M, F, X1, X2];
    if (none) rows = rows.filter((x) => x.role !== 'L' && x.role !== 'S2');
    // 거래대금 순위가 겹치지 않게 차례로 다시 매김
    rows.sort((a, b) => a.vr - b.vr).forEach((x, i, arr) => { if (i && x.vr <= arr[i - 1].vr) x.vr = arr[i - 1].vr + r.int(1, 3); });
    // 상승률 순위: 등락률 큰 순으로 증가 (오른 종목은 100위 안, 거의 안 오른 종목은 120위 밖, 내린 종목은 400위 밖)
    let rk = r.int(1, 4);
    rows.slice().sort((a, b) => b.pct - a.pct).forEach((x) => { if (x.pct >= 2.6) { x.rr = rk; rk += r.int(2, 12); } else if (x.pct >= 0) x.rr = r.int(120, 380); else x.rr = r.int(400, 900); });
    rows.forEach((x, i) => { x.name = names[i]; x.pct = Math.round(x.pct * 10) / 10; x.val = Math.round(26000 / Math.pow(x.vr, 0.85)); x.supT = SUP[x.sup]; x._spot = 'r' + x.role; });
    const passes = (x) => x.vr <= 35 && x.rr <= 100 && x.cap >= 3 && x.sup === 'both' && x.sector === main;
    const cands = rows.filter(passes).sort((a, b) => a.vr - b.vr);
    const ans = cands.length ? cands[0].name : NONE;
    const byRole = (k) => rows.find((x) => x.role === k);
    const optRows = none ? [byRole('M'), byRole('F'), byRole('D'), byRole('O')] : [byRole('L'), byRole('S2'), byRole('D'), byRole('O')];
    const opts = G.shuffle(r, optRows.map((x) => x.name)).concat([NONE]);
    const shown = G.shuffle(r, rows);
    const kospi = r.range(-0.8, 0.9);
    const reason = {
      L: '주도 섹터(' + main + ') 안에서 거래대금이 가장 큰 대장, 상승률 100위 안, 시총 3조+, 양매수',
      S2: '조건은 맞지만 같은 섹터에서 거래대금이 더 작은 2등',
      D: '거래대금은 크지만 내리면서 터진 투매 거래대금 (상승률 100위 밖)',
      O: '강하게 올랐지만 메인 섹터가 아닌 곁가지 (금기 1)',
      M: '많이 올랐지만 시총 3조 미만',
      F: '기관·외국인 양매수가 아님',
      X: '거래대금 35위 밖',
    };
    const why = (ans === NONE ? '조건을 모두 통과하는 종목이 없습니다. 기준에 맞는 종목이 없으면 안 하는 것이 최고의 수익입니다. ' : ans + ': ' + reason.L + '. ') +
      '나머지 — ' + optRows.filter((x) => x.name !== ans).map((x) => x.name + ': ' + reason[x.role]).join(' / ') + '.';
    const tgt = ans === NONE ? null : cands[0];
    const look = [['sec', '등락률 상위 20 중 ' + main + ' ' + cnt + '개 — 오늘의 주도 섹터']].concat(tgt ? [[tgt._spot + ':val', '그 섹터에서 거래대금이 가장 큼'], [tgt._spot + ':sup', '기관·외국인 양매수']] : [[byRole('M')._spot + ':cap', '시총 3조 미만'], [byRole('F')._spot + ':sup', '양매수 아님']]);
    const cols = [{ k: 'name', t: '종목', nosort: true }, { k: 'sector', t: '섹터' }, { k: 'val', t: '거래대금', num: true, fmt: (v) => MT.fmt(v) + '억' }, { k: 'vr', t: '대금 순위', num: true, fmt: (v) => v + '위' },
      { k: 'pct', t: '등락률', num: true, fmt: (v) => MT.sgn(v, 1) + '%', cls: MT.upDn }, { k: 'rr', t: '상승률 순위', num: true, fmt: (v) => v + '위' }, { k: 'cap', t: '시총', num: true, fmt: (v) => v.toFixed(1) + '조' }, { k: 'supT', t: '[0763] 수급' }];
    const guide = { act: ans === NONE ? '내일 매수 후보 없음 — 트레이더 뷰에 "관망"이라고 적음' : '트레이더 뷰에 ' + ans + ' 시나리오: 일봉 위치 → 15분봉·3분봉 JH ZONE 지정가 구역 적기',
      size: ans === NONE ? '0%' : '최대 손실 ÷ 손절폭 (예: 200만 원 ÷ 2% = 1억 원)을 상한으로, 장세에 따라 줄임', exit: ans === NONE ? '' : '평단 -2% · 15분봉 120선 이탈', when: T.when(0) };
    return { tag: ans === NONE ? '없음' : '대장', q: '장 마감 후 순위표입니다. 내일 시나리오를 쓸 대장주는?', opts: opts, a: opts.indexOf(ans), why: why, look: look, guide: guide,
      screen: () => h('div', null, [h('div', { class: 'sc-chips' }, [chip('등락률 상위 20 중 ' + main + ' ' + cnt + '개', 'sec', 'up'), chip('코스피 ' + MT.sgn(kospi, 1) + '%', 'kospi', MT.upDn(kospi))]),
        MT.sceneTable(cols, shown, { caption: '거래대금 상위 종목 (머리글을 누르면 정렬)' })]) };
  }
  S.push({ id: 't-leader', title: '주도주 고르기', ref: '3.3절 · 4.4절', sees: '순위표 (거래대금·상승률 순위·시총·[0763] 수급) + 섹터 단체 상승',
    intro: '정량 필터(거래대금 35위 · 상승률 100위 · 시총 3조 · 양매수)와 섹터 단체 상승으로 거르고, 주도 섹터에서 거래대금이 가장 큰 대장을 고릅니다. 표 머리글을 눌러 정렬해 보십시오.',
    set(r) { return [0, 1, 2, 3, 4].map(() => leaderQ(r)); } });

  // ---------- ③ 일봉 자리 ----------
  const DY = ['매매 대상 — 내일 시나리오 구역(JH ZONE)을 적는다', '추격 금지 — 20일선과 이격이 너무 벌어짐', '매매 대상에서 제외 — 관심은 두고 20일선 회복을 기다림', '매매 포인트 — 거래대금 실린 20일선 회복', '거래 중단 — 60·120일선 역배열', '쉼 — 종목은 좋아도 지수가 역배열 (지수를 이기는 종목은 없음)'];
  const DK = ['눌림', '이격', '이탈', '회복', '역배열', '지수역배열'];
  function dayBars(r, kind) {
    const s = r.int(300, 2000) * 100;
    const up = [{ days: 80, drift: -0.02, vol: 1.2 }, { days: 70, drift: 0.32, vol: 1.2 }];
    if (kind === '눌림') return G.daily(r, s, up.concat([{ days: 16, drift: 0.5, vol: 1 }, { days: 4, drift: -1.1, vol: 0.5 }]), [{ pct: 1.8, volMul: 1.4 }]);
    if (kind === '이격') return G.daily(r, s, up.concat([{ days: 12, drift: 0.25, vol: 1 }]), [{ pct: 5, volMul: 2 }, { pct: 6, volMul: 2.5 }, { pct: 4.5, volMul: 2 }, { pct: 6.5, volMul: 3 }, { pct: 5, volMul: 2.5 }]);
    if (kind === '이탈') return G.daily(r, s, up.concat([{ days: 12, drift: 0.5, vol: 1 }, { days: 8, drift: -1.3, vol: 0.6 }]));
    if (kind === '회복') return G.daily(r, s, up.concat([{ days: 12, drift: 0.5, vol: 1 }, { days: 8, drift: -1.1, vol: 0.6 }]), [{ pct: 5.5, volMul: 4 }]);
    return G.daily(r, s, [{ days: 80, drift: 0.1, vol: 1.2 }, { days: 70, drift: -0.35, vol: 1.2 }, { days: 22, drift: -0.3, vol: 1 }]);
  }
  function dayState(b) {
    const n = b.length - 1, c = b[n].c, m20 = ma(b, 20, n), m60 = ma(b, 60, n), m120 = ma(b, 120, n);
    const pc = b[n - 1].c, pm20 = ma(b, 20, n - 1);
    let av = 0; for (let k = n - 20; k < n; k++) av += b[k].v; av /= 20;
    if (m60 < m120) return c < m60 ? '역배열' : '?';
    if (c < m20) return '이탈';
    if (pc < pm20 && b[n].v >= av * 2) return '회복';
    if (c / m20 - 1 >= 0.1) return '이격';
    if (c / m20 - 1 <= 0.05 && pc >= pm20) return '눌림';
    return '?';
  }
  function dailyQ(r, kind) {
    const ck = kind === '지수역배열' ? r.pick(['눌림', '회복']) : kind; // 차트 모양
    const cx = T.ctx(r, kind === '지수역배열' ? '방어' : r.pick(['공격', '공격', '경계']));
    const bars = retry(r, () => dayBars(r, ck), (b) => dayState(b) === ck);
    const cs = dayState(bars);
    const st = cx.reg === '방어' && (cs === '눌림' || cs === '회복') ? '지수역배열' : cs;
    const a = DK.indexOf(st);
    const n = bars.length - 1, gap = (bars[n].c / ma(bars, 20, n) - 1) * 100;
    const why = {
      눌림: '60일선이 120일선 위(정배열)이고, 오늘 종가가 20일선에서 ' + MT.sgn(gap, 1) + '% — 이격이 크지 않은 눌림 뒤 반등입니다. 내일 15분봉·3분봉 구역을 시나리오로 적습니다.',
      이격: '연속 양봉으로 20일선보다 ' + MT.sgn(gap, 1) + '% 위까지 벌어졌습니다. 이격이 큰 자리는 추격하지 않습니다 (5.1절 3단계).',
      이탈: '정배열 주도주라도 종가가 20일선 아래(' + MT.sgn(gap, 1) + '%)면 매매 대상에서 즉시 뺍니다. 관심종목에서 지우지 않고 회복하는 날을 기다립니다. 예외는 하나, 업황이 살아 있는 대장주가 고점 대비 -10~-11%로 투매가 쏟아진 날뿐이고 그때도 절반 이하로 사서 다음 날 팝니다. 이 차트는 며칠에 걸쳐 흘러내린 모양이라 그 자리가 아닙니다.',
      회복: '20일선 아래에 있다가 오늘 거래량이 평소의 2배 넘게 실리며 20일선 위로 올라왔습니다 → 책이 말하는 최고의 매매 포인트.',
      역배열: '60일선이 120일선 아래(역배열)이고 가격도 그 아래입니다. 아무리 좋은 리포트가 나와도 거래를 중단합니다 (최종 방어선).',
      지수역배열: '종목 일봉은 ' + (cs === '회복' ? '20일선 회복' : '눌림 반등') + '으로 좋아 보이지만, 코스피가 60·120 역배열입니다. 지수를 이기는 종목은 없습니다 — 국면 판단(전날 밤)이 종목 판단보다 먼저입니다.',
    }[st] + (cx.reg === '경계' && (st === '눌림' || st === '회복') ? ' 단, 지수가 20일선 아래(경계)라 비중은 평시의 절반 이하로.' : '');
    const look = {
      눌림: [['ma60', '60일선 위 120일선 아래 = 정배열'], ['ma20', '20일선 근처'], ['today', '오늘 반등']],
      이격: [['ma20', '20일선'], ['today', '20일선에서 멀리 벌어진 오늘 종가']],
      이탈: [['ma20', '20일선'], ['today', '종가가 20일선 아래']],
      회복: [['ma20', '20일선 회복'], ['today', '거래량 실린 오늘 양봉']],
      역배열: [['ma60', '60일선이 120일선 아래'], ['ma120', '120일선'], ['today', '가격도 아래']],
      지수역배열: [['cx-reg', '코스피 역배열 — 이것이 먼저'], ['today', '종목은 좋아 보여도']],
    }[st];
    const buy = st === '눌림' || st === '회복';
    const guide = { act: { 눌림: '트레이더 뷰에 JH ZONE 지정가 구역과 손절선 적기', 이격: '추격 금지 — 다음 눌림(-2~-6%)까지 기다림', 이탈: '매매 대상에서 빼고 20일선 회복일을 기다림 (관심 목록엔 둠)', 회복: '내일 15분봉·3분봉 확인 뒤 적극 매수 시나리오', 역배열: '거래 중단 — 관심 목록 정리', 지수역배열: '신규 매수 중단 · 지수 회복까지 현금' }[st],
      size: buy ? T.SIZE[cx.reg] : st === '지수역배열' ? T.SIZE.방어 : '0% (신규)', exit: buy ? '평단 -2% · 15분봉 120선 · 종가 20일선 이탈' : '', when: T.when(0) };
    return { tag: st, q: '관심 대형주의 일봉입니다 (오늘 장 마감). 판단은?', opts: DY, a: a, why: why, look: look, guide: guide,
      screen: () => h('div', null, [T.ctxChips(cx), MT.dailyChart(bars, { show: 90, mas: [5, 20, 60, 120], label: '일봉 90일' })]) };
  }
  S.push({ id: 't-daily', title: '일봉 자리 판단', ref: '4.4절 · 5.3절', sees: '일봉 (5·20·60·120일선 · 거래량) + 코스피 장세 · 외국인 선물 · 업황',
    intro: '60·120일선 정배열인가, 20일선 위에서 이격이 크지 않은 눌림인가, 20일선을 깼거나 회복했는가로 내일 매매 대상인지 정합니다.',
    set(r) { return G.shuffle(r, DK.concat([r.pick(['눌림', '이탈', '회복'])])).map((k) => dailyQ(r, k)); } });

  // ---------- ④ JH ZONE 타점 (15분봉 · 3분봉) ----------
  const ZN = ['11시 이후 쉬는 박스 저점에서 분할 매수 (손절: 평단 -2% · 15분봉 120선)', '아직 기다림 — 11시 이후 흐름을 더 확인', '들어가지 않음 — 15분봉 첫 봉이 120선 아래', '들어가지 않음 — 3분봉 고점 대비 -2% · 20선 지지가 깨짐', '들어가지 않음 — 프로그램 매수가 꺾임', '들어가지 않음 — 오늘 국면은 쉼 (지수 역배열·불확실성 일정)', '신규 진입 중단 — [0783] 외국인 선물 대량 매도 · 개인 매수'];
  const ZK = ['성립', '11시전', '120아래', '2%깨짐', '프로그램', '국면', '외국인'];
  function ib(r, p, segs) { // 분봉 만들기: segs [[봉 수, 봉당 %, 흔들림 %]]
    const out = [];
    segs.forEach(([n, d, v]) => { for (let i = 0; i < n; i++) { const o = p; const c = p * (1 + (d + (r() - 0.5) * 2 * v) / 100); const hi = Math.max(o, c) * (1 + r() * v * 0.006); const lo = Math.min(o, c) * (1 - r() * v * 0.006); out.push({ o: MT.roundTick(o), h: MT.roundTick(hi), l: MT.roundTick(lo), c: MT.roundTick(c), v: Math.round(r.range(40, 120) * 1000 * (1 + Math.abs(d) * 3)) }); p = out[out.length - 1].c; } });
    return out;
  }
  function zoneData(r, kind0) {
    const kind = kind0 === '국면' || kind0 === '외국인' ? '성립' : kind0; // 가격 모양
    const cx = T.ctx(r, kind0 === '국면' ? r.pick(['방어', '관망']) : r.pick(['공격', '공격', '경계']));
    if (kind0 === '외국인') { cx.fut = -r.int(8, 20) * 1000; cx.ind = '개인 순매수'; }
    const p0 = r.int(600, 4000) * 100;
    // 15분봉: 지난 5일 살짝 내림(60·120 역배열) → 오늘 첫 봉
    const prior = ib(r, p0, [[140, -0.045, 0.18]]);
    const pc = prior[prior.length - 1].c;
    const strong = kind !== '120아래';
    const o = MT.roundTick(pc * (strong ? 1.045 : 1.003)), c = MT.roundTick(o * (strong ? 1.01 : 1.006));
    const first = { o: o, c: c, h: MT.roundTick(c * 1.003), l: MT.roundTick(o * 0.998), v: 380000 };
    const minutes = kind === '11시전' ? r.int(65, 105) : r.int(130, 160); // 9시부터 지난 분
    const n15 = Math.floor(minutes / 15);
    const m15 = prior.concat([first], ib(r, c, [[Math.max(0, n15 - 1), 0.03, 0.15]]));
    // 3분봉: 어제 오후 완만한 상승 → 오늘 오전 상승 → 눌림 → 박스
    const n3 = Math.floor(minutes / 3);
    const y3 = ib(r, MT.roundTick(pc * 0.99), [[70, 0.015, 0.06]]);
    const k1 = Math.min(14, Math.floor(n3 * 0.3));
    const drop = kind === '2%깨짐' ? r.range(3, 4.2) : r.range(0.7, 1.5);
    const k2 = Math.min(10, Math.floor(n3 * 0.2));
    const rest = Math.max(4, n3 - k1 - k2);
    const t3 = ib(r, o, [[k1, (c / o - 1) * 100 / Math.max(1, k1) + 0.06, 0.06], [k2, -drop / Math.max(1, k2), 0.05], [rest, kind === '2%깨짐' ? -0.05 : 0.012, 0.04]]);
    const m3 = y3.concat(t3);
    const prog = kind === '프로그램' ? -r.int(60, 400) : r.int(80, 700);
    return { m15: m15, fi: prior.length, m3: m3, ti: y3.length, minutes: minutes, prog: prog, cx: cx };
  }
  function zoneState(d) {
    if (d.cx.reg === '방어' || d.cx.reg === '관망') return '국면'; // 전날 밤·장 전 판단이 먼저
    if (d.cx.fut <= -8000) return '외국인';
    const f = d.m15[d.fi], m120 = ma(d.m15, 120, d.fi);
    if (!(m120 && Math.min(f.o, f.c) > m120)) return '120아래';
    const today = d.m3.slice(d.ti), hi = Math.max(...today.map((x) => x.h)), n = d.m3.length - 1, last = d.m3[n].c;
    const dr = (hi - last) / hi * 100, m20 = ma(d.m3, 20, n), up60 = ma(d.m3, 60, n) > ma(d.m3, 60, n - 10);
    if (!(dr <= 2 && last >= m20 && up60)) return '2%깨짐';
    if (d.minutes < 120) return '11시전';
    if (d.prog < 0) return '프로그램';
    return '성립';
  }
  const clock = (m) => { const t = 9 * 60 + m; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
  function zoneQ(r, kind) {
    const d = retry(r, () => zoneData(r, kind), (x) => zoneState(x) === kind);
    const st = zoneState(d);
    const a = ZK.indexOf(st);
    const today = d.m3.slice(d.ti), hi = Math.max(...today.map((x) => x.h)), last = d.m3[d.m3.length - 1].c, dr = (hi - last) / hi * 100;
    const why = {
      성립: '일봉 눌림 반등일 + 15분봉 첫 봉 몸통이 120선 위 + 3분봉 고점 대비 -' + dr.toFixed(1) + '%로 20선 지지 + ' + clock(d.minutes) + '(11시 이후)에도 프로그램 순매수 유지. 필살기 조건이 모두 맞습니다 → 쉬는 박스 저점에서 천천히 분할 매집, 물타기 없음.',
      '11시전': '조건은 좋아 보이지만 아직 ' + clock(d.minutes) + '입니다. 오전 상승 뒤 11시 무렵 꺾이는 종목이 많아, 11시 이후에도 무너지지 않고 프로그램 매수가 이어지는지 1시간 더 봅니다.',
      '120아래': '15분봉 장 초반 첫 봉의 몸통이 120선 위로 완전히 올라서지 못했습니다. 정배열 전환 조짐이 없으니 필살기 자리가 아닙니다.',
      '2%깨짐': '3분봉이 오전 고점 대비 -' + dr.toFixed(1) + '%로 -2%를 넘었거나 20선 아래로 내려갔습니다. 버티는 힘이 없는 흐름이라 들어가지 않습니다.',
      프로그램: '가격 조건은 맞지만 프로그램이 순매도(' + MT.sgn(d.prog) + '억)로 돌았습니다. 11시 이후 프로그램 매수 유지가 필살기의 마지막 조건입니다.',
      국면: '차트 조건이 아무리 좋아도 오늘 장세가 "' + T.REG_TEXT[d.cx.reg] + '"입니다. 쉴 장인지는 전날 밤·장 전에 이미 정해 두고, 장중 차트로 뒤집지 않습니다.',
      외국인: '[0783] 외국인 선물이 ' + MT.sgn(d.cx.fut) + '계약 대량 매도이고 개인이 받고 있습니다. 장 초반 판단 기준 — 이 조합이면 신규 진입을 전면 중단합니다.',
    }[st] + (st === '성립' && d.cx.reg === '경계' ? ' 다만 지수가 20일선 아래(경계)라 평시 비중의 절반 이하로.' : '');
    const look = { 성립: [['first', '15분봉 첫 봉 몸통이 120선 위'], ['hi', '3분봉 오전 고점'], ['ma20', '3분봉 20선 지지'], ['prog', '프로그램 순매수 유지'], ['tm', '11시 이후']],
      '11시전': [['tm', '아직 11시 전'], ['hi', '오전 고점 — 꺾이는지 볼 시간']],
      '120아래': [['first', '15분봉 첫 봉'], ['ma120', '15분봉 120선 — 몸통이 아래']],
      '2%깨짐': [['m2', '고점 대비 -2% 선'], ['ma20', '3분봉 20선'], ['c3', '3분봉 흐름 — 선 아래로']],
      프로그램: [['prog', '프로그램 순매도 전환'], ['tm', '11시 이후']],
      국면: [['cx-reg', '오늘 장세 — 쉬는 장']],
      외국인: [['cx-fut', '외국인 선물 대량 매도 · 개인 매수']] }[st];
    const guide = { act: { 성립: '11~12시 박스 저점에서 천천히 분할 매집 (물타기 없음) → 지정가 세팅 뒤 화면 이탈', '11시전': '12시 무렵까지 박스·프로그램을 지켜봄', '120아래': '이 종목은 오늘 패스 — 다른 관심 대장 확인', '2%깨짐': '패스 — 버티는 힘 없음', 프로그램: '패스 — 프로그램이 다시 들어오는지만 확인', 국면: '오늘 매매 휴식 (HTS 끄기)', 외국인: '신규 진입 전면 중단 · 보유분 손절선 점검' }[st],
      size: st === '성립' ? T.SIZE[d.cx.reg] : st === '국면' ? T.SIZE[d.cx.reg] : '0% (신규)',
      exit: st === '성립' ? '평단 -2% 또는 15분봉 120선 이탈 즉시 · 안 깨지면 오버나잇 후 NXT +3~5% 슈팅에 분할 익절' : '',
      when: st === '국면' ? T.when(0) : st === '외국인' || st === '120아래' ? T.when(2) : T.when(3) };
    return { tag: st, q: '관심 대장주의 장중 화면입니다. 지금 할 일은?', opts: ZN, a: a, why: why, look: look, guide: guide,
      screen: () => h('div', null, [T.ctxChips(d.cx),
        h('div', { class: 'sc-chips' }, [chip('지금 ' + clock(d.minutes), 'tm'), chip('일봉: 60·120 정배열 · 어제 10일선 눌림', 'day'), chip('프로그램 ' + MT.sgn(d.prog) + '억', 'prog', MT.upDn(d.prog)), chip('오전 고점 대비 -' + dr.toFixed(1) + '%', 'dr')]),
        h('div', { class: 'sc-grid2' }, [
          h('div', { class: 'sc-mini', 'data-spot': 'c15' }, [h('b', null, ['15분봉 (60·120선)']), MT.dailyChart(d.m15, { show: 40, mas: [60, 120], spots: { first: [d.fi, d.fi] }, label: '15분봉' })]),
          h('div', { class: 'sc-mini', 'data-spot': 'c3' }, [h('b', null, ['3분봉 (20·60선)']), MT.dailyChart(d.m3, { show: 70, mas: [20, 60], lines: [{ price: hi, label: '오전 고점', spot: 'hi' }, { price: MT.roundTick(hi * 0.98), label: '-2%', spot: 'm2', cls: 'warn' }], label: '3분봉' })]),
        ])]) };
  }
  S.push({ id: 't-zone', title: 'JH ZONE 타점 (15분봉·3분봉)', ref: '5.4절', sees: '코스피 장세 · [0783] 외국인 선물 + 15분봉 (60·120선 · 첫 봉) + 3분봉 (20·60선 · 오전 고점 -2%) + 프로그램 + 시각',
    intro: '필살기 타점: 15분봉 첫 봉 몸통이 120선 위, 3분봉 고점 대비 -2% 안에서 20선 지지, 11시 이후에도 프로그램 매수. 하나라도 빠지면 들어가지 않습니다. 그 전에 오늘 장세와 외국인 선물부터 봅니다.',
    set(r) { return G.shuffle(r, ZK.concat(['성립'])).map((k) => zoneQ(r, k)); } });
})(typeof window !== 'undefined' ? window : globalThis);
