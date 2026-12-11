/* 대형주 추세추종 — 장면 판단 훈련 ⑤~⑧ (청산·손절 · 계좌 브레이크 · 매수 전 10문항 · 추세 따라가기).
   drills-a.js 다음에 읽는다 (MT.trend.scenes · names를 같이 씀). */
(function (root) {
  const MT = root.MT;
  const G = MT.sceneGen;
  const h = (...a) => MT.h(...a);
  const T = MT.trend;
  const S = T.scenes;
  const won = (x) => MT.wonText(x);
  const chip = (text, spot, cls) => h('span', { class: 'sc-chip' + (cls ? ' ' + cls : ''), 'data-spot': spot }, [text]);
  const factTable = (rows, caption) => MT.sceneTable([{ k: 'k', t: '항목', nosort: true }, { k: 'v', t: '내용', nosort: true, cls: (v, x) => x.c || '' }], rows, { caption: caption, cls: 'board' });
  // 고른 보기 + 나머지에서 3개 (보기는 4개, 정답 포함)
  function pick4(r, pool, ans) { return G.shuffle(r, [ans].concat(G.shuffle(r, pool.filter((x) => x !== ans)).slice(0, 3))); }

  // ---------- ⑤ 청산·손절 판단 ----------
  const EX = {
    stop2: '즉시 손절 — 평단 -2% 이탈',
    stop120: '즉시 손절 — 15분봉 120선 이탈',
    t1510: '지금 분할 매도 — 15:10~15:15 선제 청산',
    nxt: 'NXT 아침 슈팅에 분할 익절',
    sector: '일단 전량 매도 후 관망 — 섹터 악재',
    slow: '가볍게 자르고 더 강한 주도주로 교체 — 탄력 둔화',
    hold: '계획대로 보유 — 손절선 전',
    guard: '계획한 수익 방어선에서 전량 정리',
    flow: '-2%를 기다리지 않고 지금 선제 손절 — 수급 급변',
    gap2: '덜 확신하는 종목부터 장 초반 전량 정리 → 노출을 절반 이하로',
    climax: '보유 전량 정리 · 신규 진입 금지 — 업황 피날레 신호',
    over: '오버나잇 홀딩 — 일봉 신고가 그림과 수급이 살아 있음',
  };
  const EXG = { // 대응 가이드: [행동 뒤 할 일, 언제(T.STAGES 번호)]
    stop2: ['손절 뒤 복구 충동 금지 · 조건이 다시 맞으면 새 시나리오로', 3], stop120: ['손절 뒤 오후에 120선 재안착 + 수급 복귀면 새 시나리오로 재진입 가능', 3],
    t1510: ['남은 물량도 15:15 전에 마무리', 4], nxt: ['절반은 슈팅에, 나머지는 5일선 지지 확인하며', 1], sector: ['섹터 악재가 소화되는지 하루 이상 관망', 3],
    slow: ['같은 섹터에서 더 강한 대장으로 교체 (조건 충족 시)', 3], hold: ['손절선 지정가 확인 뒤 화면 이탈', 3], guard: ['수익 확정 · 다음 눌림 대기', 3],
    flow: ['오후에 외국인·프로그램이 다시 매수로 돌고 15분봉 120선에 재안착하면 새 시나리오로 차분히 재진입', 2],
    gap2: ['남은 종목도 손절선 이탈 시 기계적 정리 (초·중급자는 둘 다 자연재해로 인정)', 1],
    climax: ['자리 이탈 · 다음 주도 섹터가 나올 때까지 관망 (끝물 음봉은 -30~-40% 무덤)', 3], over: ['다음 날 NXT·장 초반 +3~5% 슈팅에 분할 익절', 4] };
  const EXP = Object.values(EX);
  function exitQ(r, kind) {
    const nm = r.pick(T.names), avg = r.int(500, 4000) * 100;
    const at = (p) => MT.roundTick(avg * (1 + p / 100));
    let pl = 0, time = '11:40', plan = '오버나잇 후 다음 날 슈팅 청산 · 손절 평단 -2%', mkt = r.range(-0.4, 0.6), m120 = '위', news = '특이 뉴스 없음', maxPl = null, why, look;
    let flowT = '외국인 선물 순매수 유지 · 프로그램 순매수', tpT = '연속 상향';
    if (kind === 'stop2') { pl = -r.range(2.1, 2.9); why = '평단 대비 ' + pl.toFixed(1) + '%. 정한 손절선(-2%)을 넘었습니다. 미련 없이 자릅니다 — 최악에도 -5% 안.'; look = [['pl', '손익이 -2% 넘음'], ['plan', '계획한 손절선']]; }
    else if (kind === 'stop120') { pl = -r.range(0.6, 1.5); m120 = '아래로 이탈 (종가 기준)'; why = '평단 -2%까지는 안 갔지만 15분봉이 120선 아래로 내려갔습니다. 필살기의 또 다른 손절 기준입니다.'; look = [['m120', '15분봉 120선 이탈'], ['pl', '손익은 아직 -2% 전']]; }
    else if (kind === 't1510') { pl = r.range(1.2, 3.2); time = '15:11'; plan = r.pick(['당일 청산 (오버나잇 안 함)', '평소 다음 날 갭이 잘 안 뜨고 장 막판 차익 매물이 잦은 종목']); why = '당일 청산 계획이거나 갭이 잘 안 뜨는 종목입니다. 15:15 이후 알고리즘·외국인 차익 투매가 자주 나오므로 동시호가까지 끌지 않고 지금 나눠 팝니다.'; look = [['time', '15:11'], ['plan', '당일 청산 계획']]; }
    else if (kind === 'nxt') { pl = r.range(3.4, 5.6); time = '다음 날 08:12 (NXT 프리마켓)'; why = '오버나잇한 주도주가 NXT 장 초반 ' + MT.sgn(pl, 1) + '% 슈팅입니다. 대중이 흥분해 달려드는 이 구간에서 시장이 주는 만큼 나눠 팝니다.'; look = [['time', 'NXT 장 초반'], ['pl', '+3~5% 슈팅']]; }
    else if (kind === 'sector') { pl = r.range(-0.5, 1.2); news = '같은 섹터 1등주: 대규모 수주 취소 공시'; why = '내 종목이 아니어도 같은 섹터 대장의 악재는 섹터 전체를 흔듭니다. 일단 전량 매도하고 관망합니다 (손절 트리거 3).'; look = [['news', '같은 섹터 대장 악재']]; }
    else if (kind === 'slow') { pl = -r.range(0.1, 0.7); mkt = r.range(1.2, 2); time = '13:30'; plan = '어제 강세라 매수 · 손절 평단 -2%'; why = '시장은 ' + MT.sgn(mkt, 1) + '%인데 내 종목은 ' + MT.sgn(pl, 1) + '%로 지지부진합니다. "우리가 사는 종목은 늘 강해야 한다" — 손실이 커지기 전에 가볍게 자르고 바꿉니다 (트리거 4).'; look = [['mkt', '코스피는 강함'], ['pl', '내 종목은 지지부진']]; }
    else if (kind === 'hold') { pl = -r.range(0.4, 1.2); why = '흔들리고 있지만 정한 손절선(-2%) 전이고 15분봉 120선 위입니다. 계획대로 실행하는 그릇이 실력입니다.'; look = [['pl', '아직 -2% 전'], ['m120', '15분봉 120선 위'], ['plan', '계획']]; }
    else if (kind === 'flow') { pl = -r.range(1.3, 1.8); time = '10:20'; plan = '09:30 조건 충족 진입 · 손절 평단 -2%'; flowT = '10:15부터 외국인 선물 대량 매도 · 프로그램 수십만 주 매도'; why = '아직 -2% 전이지만 [0783] 외국인 선물과 프로그램이 함께 투매로 돌변했습니다. 수급 급변 트리거 — -2%까지 기다리지 말고 반등을 살짝 줄 때 선제로 자릅니다.'; look = [['flow', '외국인 선물·프로그램 동반 투매'], ['pl', '아직 -2% 전']]; }
    else if (kind === 'gap2') { pl = -r.range(0.5, 0.9); time = '08:45 (장 전)'; plan = '두 종목 합계 100% 오버나잇 (이 종목 40% · 다른 종목 60% 보합)'; news = '간밤 미국 관세 노이즈 + 이 종목 투자주의 공시'; why = '둘 다 들고 -4%를 맞으면 계좌 치명타입니다. 총 노출부터 줄입니다 — 덜 확신하는(약한) 종목을 장 초반 바로 정리해 노출을 절반 이하로, 남은 종목은 손절선을 기계적으로.'; look = [['plan', '두 종목 합계 100% 노출'], ['news', '간밤 돌발 악재 (자연재해)']]; }
    else if (kind === 'climax') { pl = r.range(4, 9); time = '13:30'; plan = '추세 홀딩 · 종가 20일선 이탈 시 정리'; tpT = '100만 → 101만 (상향 정체)'; news = '역대급 거래대금 · 긴 윗꼬리 장대음봉 -7% · 커뮤니티 "지금 안 사면 바보"'; why = '목표가 상향 정체 + 비정상 거래대금 폭발 + 대중 광기 = 대형주 마지막 피날레 신호입니다. 첫 음봉 눌림이 아니라 끝물 — 수익이 남아 있을 때 전량 정리합니다.'; look = [['tp', '목표가 상향이 멈춤'], ['news', '역대급 거래대금 장대음봉 · 대중 광기']]; }
    else if (kind === 'over') { pl = r.range(2.5, 4.5); time = '15:20'; plan = '일봉 신고가 돌파 그림 · 다음 날 갭이 잘 뜨는 대장'; why = '일봉 신고가 돌파 그림이 선명하고 업황 근거와 수급이 살아 있습니다. 당일 1~2%에 팔지 않고 오버나잇해 다음 날 슈팅에 나눠 팝니다.'; look = [['plan', '신고가 그림 · 갭이 잘 뜨는 종목'], ['flow', '수급 유지'], ['time', '15:20']]; }
    else { maxPl = r.range(5, 7); pl = r.range(1.6, 2); plan = '전고점 돌파 기대 홀딩 · 수익 방어선 +2%'; why = '+' + maxPl.toFixed(1) + '%까지 갔던 수익이 ' + MT.sgn(pl, 1) + '%로 줄었습니다. 미리 정한 방어선(+2%)에서 정리합니다. 수익 난 종목을 손실로 바꾸지 않는 것이 멘탈 방어입니다.'; look = [['max', '오늘 최고 수익'], ['pl', '방어선 +2%에 닿음'], ['plan', '수익 방어선']]; }
    pl = Math.round(pl * 10) / 10; mkt = Math.round(mkt * 10) / 10;
    const rows = [
      { k: '종목 · 평단', v: nm + ' · ' + MT.fmt(avg) + '원', _spot: 'nm' },
      { k: '현재가 · 손익', v: MT.fmt(at(pl)) + '원 · ' + MT.sgn(pl, 1) + '%', c: MT.upDn(pl), _spot: 'pl' },
      maxPl != null ? { k: '오늘 최고 수익', v: '+' + maxPl.toFixed(1) + '%', c: 'up', _spot: 'max' } : null,
      { k: '시각', v: time, _spot: 'time' },
      { k: '세워 둔 계획', v: plan, _spot: 'plan' },
      { k: '코스피', v: MT.sgn(mkt, 1) + '%', c: MT.upDn(mkt), _spot: 'mkt' },
      { k: '15분봉 120선', v: '가격이 120선 ' + m120, c: m120 === '위' ? '' : 'dn', _spot: 'm120' },
      { k: '[0783] 외국인 선물 · 프로그램', v: flowT, c: kind === 'flow' ? 'dn' : 'up', _spot: 'flow' },
      { k: '해외 리포트 목표가', v: tpT, c: kind === 'climax' ? 'dn' : '', _spot: 'tp' },
      { k: '뉴스', v: news, c: news === '특이 뉴스 없음' ? '' : 'dn', _spot: 'news' },
    ].filter(Boolean);
    const ans = EX[kind];
    const opts = pick4(r, EXP, ans);
    const g = EXG[kind];
    const guide = { act: ans + ' → ' + g[0], size: kind === 'gap2' ? '계좌 노출 절반 이하' : kind === 'hold' || kind === 'over' ? '지금 비중 유지 (늘리지 않음)' : '이 종목 0%', exit: kind === 'over' || kind === 'hold' ? '평단 -2% · 15분봉 120선 · 수익 방어선' : '', when: T.when(g[1]) };
    return { tag: kind, q: '보유 중인 종목입니다. 지금 할 일은?', opts: opts, a: opts.indexOf(ans), why: why, look: look, guide: guide, screen: () => factTable(rows, '보유 현황') };
  }
  S.push({ id: 't-exit', title: '청산·손절 판단', ref: '5.6~5.8절', sees: '보유 현황표 (손익 · 시각 · 계획 · 코스피 · 15분봉 120선 · [0783] 수급 · 리포트 목표가 · 뉴스)',
    intro: '평단 -2%, 15분봉 120선, 15:10~15:15, NXT 슈팅, 섹터 악재, 탄력 둔화, 수익 방어선, 수급 급변, 오버나잇 돌발 악재, 업황 피날레 — 보유 중 나오는 상황마다 미리 정한 규칙대로 고릅니다.',
    set(r) { return G.shuffle(r, Object.keys(EX)).slice(0, 7).map((k) => exitQ(r, k)); } });

  // ---------- ⑥ 계좌 브레이크 ----------
  const BR = {
    dd10: '전 종목 일괄 청산 + 1~2주 휴식 (자산 고점 -10%)',
    maxloss: '즉시 손절하고 퇴근, 내일은 매매 쉼 (최대 손실 초과)',
    payback: '전량 정리하고 이번 달 마감 (월 수익 30% 페이백)',
    streak: '비중 1/2~1/4로 줄이고 1~2주 쉬어 감 (계좌 고점 뒤 첫 큰 손실)',
    ok: '규칙대로 계속',
  };
  function eqChart(pts, peakI) { // 이번 달 누적 수익 선 (만 원)
    const NS = 'http://www.w3.org/2000/svg', W = 640, H = 200, P = 18;
    const mk = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (par) par.append(e); return e; };
    const lo = Math.min(0, ...pts), hi = Math.max(...pts), sp = hi - lo || 1;
    const X = (i) => P + i / Math.max(1, pts.length - 1) * (W - P * 2 - 60), Y = (v) => P + (hi - v) / sp * (H - P * 2);
    const svg = mk('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'dchart', role: 'img', 'aria-label': '이번 달 누적 수익 곡선' });
    mk('rect', { x: 0, y: 0, width: W - 60, height: H, class: 'dc-bg' }, svg);
    mk('line', { x1: 0, x2: W - 60, y1: Y(0), y2: Y(0), class: 'dc-grid' }, svg);
    mk('path', { d: pts.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' '), class: 'dc-ma', stroke: '#1d4ed8', 'data-spot': 'curve' }, svg);
    mk('circle', { cx: X(peakI), cy: Y(pts[peakI]), r: 6, fill: '#d42a2a', 'data-spot': 'peak' }, svg);
    mk('circle', { cx: X(pts.length - 1), cy: Y(pts[pts.length - 1]), r: 6, fill: '#1f5fd1', 'data-spot': 'now' }, svg);
    const t1 = mk('text', { x: X(peakI) + 8, y: Y(pts[peakI]) + 4, class: 'dc-hl' }, svg); t1.textContent = '고점 ' + won(pts[peakI] * 1e4);
    const t2 = mk('text', { x: X(pts.length - 1) + 8, y: Y(pts[pts.length - 1]) + 4, class: 'dc-hl' }, svg); t2.textContent = '지금';
    return h('div', { class: 'dc-wrap' }, [svg]);
  }
  function brakeQ(r, kind) {
    const asset0 = r.int(10, 200) * 1000; // 월초 자산 (만 원, 1천만 원 단위)
    let peakM, nowM, assetPeak, assetNow, streak = r.int(0, 4), today, maxLoss = Math.round(asset0 * 0.02 / 100) * 100;
    peakM = Math.round(asset0 * r.range(0.06, 0.25) / 100) * 100;
    if (kind === 'payback') { nowM = Math.round(peakM * r.range(0.55, 0.69) / 100) * 100; today = -Math.round((peakM - nowM) * 0.3 / 100) * 100; }
    else if (kind === 'streak') { streak = r.int(10, 13); nowM = Math.round(peakM * r.range(0.82, 0.9) / 100) * 100; today = nowM - peakM; }
    else if (kind === 'ok') { nowM = Math.round(peakM * r.range(0.86, 0.97) / 100) * 100; today = -Math.round(asset0 * 0.003 / 100) * 100; }
    else if (kind === 'maxloss') { nowM = Math.round(peakM * r.range(0.8, 0.88) / 100) * 100; today = -(maxLoss + Math.round(maxLoss * r.range(0.2, 0.5) / 100) * 100); nowM = Math.min(nowM, peakM + today); }
    else { nowM = -Math.round(asset0 * r.range(0.06, 0.1) / 100) * 100; today = -Math.round(asset0 * 0.02 / 100) * 100; }
    assetPeak = asset0 + peakM; assetNow = asset0 + nowM;
    if (kind === 'dd10') { assetNow = Math.round(assetPeak * r.range(0.86, 0.895) / 100) * 100; nowM = assetNow - asset0; }
    if (today > 0) today = -100;
    if (kind === 'maxloss' && -today <= maxLoss) today = -(maxLoss + 100);
    if (kind !== 'maxloss' && -today > maxLoss) today = -Math.round(maxLoss * 0.8 / 100) * 100;
    if (kind === 'streak' && -today < maxLoss * 0.5) today = -Math.round(maxLoss * 0.7 / 100) * 100;
    // 판정 (우선순위: 자산 -10% > 오늘 최대 손실 초과 > 30% 페이백 > 연속 수익 뒤 첫 큰 손실 > 계속)
    const dd = (1 - assetNow / assetPeak) * 100, back = peakM > 0 ? (1 - nowM / peakM) * 100 : 0;
    const st = dd >= 10 ? 'dd10' : -today > maxLoss ? 'maxloss' : back >= 30 ? 'payback' : streak >= 10 && -today >= maxLoss * 0.5 ? 'streak' : 'ok';
    // 곡선: 0 → 고점 → 지금
    const n = r.int(12, 18), pi = r.int(Math.floor(n * 0.5), n - 3), pts = [];
    for (let i = 0; i <= pi; i++) pts.push(Math.round(peakM * Math.pow(i / pi, 1.2) + (i && i < pi ? (r() - 0.5) * peakM * 0.08 : 0)));
    for (let i = pi + 1; i < n; i++) pts.push(Math.round(peakM + (nowM - today - peakM) * (i - pi) / (n - pi)));
    pts.push(nowM);
    const why = {
      dd10: '운용 자산이 고점 대비 -' + dd.toFixed(1) + '%입니다. -10%면 이평선과 상관없이 전 종목을 일괄 청산하고 비중을 줄이거나 1~2주 쉽니다.',
      maxloss: '오늘 손실 ' + won(-today * 1e4) + '이 미리 정한 하루 최대 손실(' + won(maxLoss * 1e4) + ')을 넘었습니다. 멘탈이 깨진 채 앉아 있으면 더 잃습니다 → 손절 후 바로 일어나고 다음 날은 쉽니다.',
      payback: '이번 달 수익이 고점 ' + won(peakM * 1e4) + '에서 ' + won(nowM * 1e4) + '로 ' + back.toFixed(0) + '% 줄었습니다. 30% 페이백 → "이번 추세는 여기까지", 이번 달을 마감합니다.',
      streak: streak + '일 연속 수익 뒤 처음으로 큰 손실(' + won(-today * 1e4) + ')이 났습니다. 계좌 고점 뒤에는 2~3주 조정이 흔해 비중을 줄이거나 쉬어 갑니다. 본전 찾으려 키우는 것은 금지.',
      ok: '자산 고점 대비 -' + dd.toFixed(1) + '%, 월 수익은 고점 대비 ' + back.toFixed(0) + '% 줄어 아직 브레이크 선 전입니다. 오늘 손실도 한도 안입니다.',
    }[st];
    const look = { dd10: [['an', '자산 고점 대비 -10% 넘음'], ['ap', '자산 고점']], maxloss: [['td', '오늘 손실'], ['ml', '하루 최대 손실 한도']], payback: [['peak', '이번 달 수익 고점'], ['now', '지금 — 30% 넘게 줄어듦']], streak: [['sk', '연속 수익 일수'], ['td', '첫 큰 손실']], ok: [['an', '자산 하락 폭 작음'], ['now', '월 수익 고점 근처']] }[st];
    const rows = [
      { k: '이번 달 수익 고점 → 지금', v: won(peakM * 1e4) + ' → ' + won(nowM * 1e4), c: MT.upDn(nowM - peakM), _spot: 'mp' },
      { k: '운용 자산 고점', v: won(assetPeak * 1e4), _spot: 'ap' },
      { k: '지금 자산', v: won(assetNow * 1e4) + ' (고점 대비 -' + dd.toFixed(1) + '%)', c: dd > 0 ? 'dn' : '', _spot: 'an' },
      { k: '오늘 손익', v: '-' + won(-today * 1e4), c: 'dn', _spot: 'td' },
      { k: '하루 최대 손실 한도 (미리 정함)', v: won(maxLoss * 1e4), _spot: 'ml' },
      { k: '직전 연속 수익일', v: streak + '일', _spot: 'sk' },
    ];
    const ans = BR[st];
    const o2 = pick4(r, Object.values(BR), ans);
    const guide = { act: ans, size: { dd10: '0% → 1~2주 쉰 뒤 절반 비중으로 복귀', maxloss: '내일 0% (하루 완전 휴식)', payback: '이번 달 0% → 다음 달 정상 비중', streak: '평시의 1/2~1/4 또는 1~2주(길면 3주) 휴식', ok: '정한 비중 그대로' }[st],
      exit: st === 'ok' ? '' : '본전 찾으려 비중 키우기 금지', when: '장 마감 후 5분 — 계좌 곡선·자산 고점·하루 손실 한도 점검 (매일)' };
    return { tag: st, q: '장 마감 후 계좌입니다. 내일부터 어떻게 합니까?', opts: o2, a: o2.indexOf(ans), why: why, look: look, guide: guide,
      screen: () => h('div', null, [h('div', { class: 'sc-mini', 'data-spot': 'eq' }, [h('b', null, ['이번 달 누적 수익']), eqChart(pts, pi)]), factTable(rows, '계좌 현황')]) };
  }
  S.push({ id: 't-brake', title: '계좌 브레이크', ref: '5.7절 · 부록 E', sees: '이번 달 누적 수익 곡선 + 계좌 현황 (자산 고점 · 하루 손실 한도 · 연속 수익)',
    intro: '꼭지는 맞히지 않습니다. 내 계좌 곡선으로 멈춥니다: 자산 -10%, 하루 최대 손실 초과, 월 수익 30% 페이백, 연속 수익 뒤 첫 큰 손실, 큰 손절 다음 날의 반등장.',
    set(r) { return G.shuffle(r, Object.keys(BR).concat(['payback', r.pick(['nextday', 'nextday', 'nextok'])])).map((k) => (k.slice(0, 4) === 'next' ? nextQ(r, k) : brakeQ(r, k))); } });

  // 큰 손절 다음 날 아침 반등장 (부록 F Case 8) — 어제 손실이 한도 안이었으면 평소대로 (쌍둥이 경우)
  const NX = { nextday: '오늘은 강제 휴식 — HTS 끄고 외출·운동', nextok: '평소 규칙대로 — 국면·타점이 맞으면 정한 비중으로', chase: '반등장에서 비중을 키워 어제 손실을 바로 만회', full: '주도주 갭 상승 출발에 시장가로 바로 추격' };
  function nextQ(r, kind) {
    const asset = r.int(10, 200) * 1000, lim = Math.round(asset * 0.02 / 100) * 100;
    const loss = kind === 'nextday' ? lim + Math.round(lim * r.range(0.4, 1.5) / 100) * 100 : Math.max(100, Math.round(lim * r.range(0.4, 0.9) / 100) * 100);
    const us = r.range(1.6, 3.2);
    const rows = [
      { k: '시각', v: '다음 날 09:00', _spot: 'time' },
      { k: '어제 손익', v: '-' + won(loss * 1e4) + (loss > lim ? ' (한도 초과)' : ' (정한 손절)'), c: 'dn', _spot: 'yl' },
      { k: '하루 최대 손실 한도', v: won(lim * 1e4), _spot: 'ml' },
      { k: '간밤 미 증시', v: '나스닥 ' + MT.sgn(us, 1) + '% 급등', c: 'up', _spot: 'us' },
      { k: '국내 주도주', v: '일제히 갭 상승 출발', c: 'up', _spot: 'gap' },
      { k: '지금 기분', v: kind === 'nextday' ? '"오늘 바로 찾아야 한다"' : '담담함 — 규칙대로 잘랐음', _spot: 'mind' },
    ];
    const ans = NX[kind];
    const o = G.shuffle(r, Object.values(NX));
    const why = kind === 'nextday' ? '어제 손실 ' + won(loss * 1e4) + '이 미리 정한 한도(' + won(lim * 1e4) + ')를 넘었습니다. 멘탈이 깨진 상태로 반등장에 뛰어드는 것은 가장 위험한 매매입니다. 하루 완전히 쉬어 감정을 리셋해야 정상 승률로 복구할 수 있습니다.'
      : '어제 손실(' + won(loss * 1e4) + ')은 한도(' + won(lim * 1e4) + ') 안에서 규칙대로 자른 정상 손절입니다. 쉴 이유는 없지만, 만회하려고 비중을 키우거나 갭 상승을 추격하지는 않습니다 — 오늘 국면과 타점이 맞을 때만.';
    return { tag: kind, q: '어제 손절한 다음 날 아침입니다. 오늘은?', opts: o, a: o.indexOf(ans), why: why, look: [['yl', '어제 손실'], ['ml', '한도와 비교'], ['mind', '지금 마음 상태']],
      guide: { act: ans, size: kind === 'nextday' ? '0% (하루 완전 휴식)' : '정한 비중 그대로 (만회용 증액 금지)', exit: '', when: T.when(1) + ' — 장 전에 오늘 쉴지 먼저 정함' },
      screen: () => factTable(rows, '계좌 · 아침 상황') };
  }

  // ---------- ⑦ 매수 전 10문항 ----------
  const CK = [
    ['지수 위치', '코스피 60·120 정배열 · 20일선 위', '코스피 60일선이 120일선 아래 (역배열)'],
    ['외국인 선물·현물', '[0783] 외국인 선물 순매수 · 현물도 매수', '[0783] 외국인 선물 대량 매도 · 현물도 매도'],
    ['시총·거래대금', '시총 18조 · 거래대금 4위', '시총 1.8조 · 거래대금 52위'],
    ['섹터·메인 트렌드', '섹터 상위 20 중 5개 동반 상승 · 수주 숫자 확인', '섹터 동반 없음 · 개별 단발 재료'],
    ['종목 일봉', '일봉 60·120 정배열 · 20일선 위', '일봉 20일선 아래로 이탈 3일째'],
    ['전날 트레이더 뷰', '어젯밤 트레이더 뷰에 적어 둔 종목', '오늘 아침 급등을 보고 처음 본 종목'],
    ['15분봉·3분봉·프로그램', '15분봉 120선 안착 · 3분봉 고점 대비 -1.3% 20선 지지 · 프로그램 순매수', '3분봉 고점 대비 -3.4% · 20선 아래로 이탈'],
    ['손실·손절 숫자', '최대 손실 200만 원 · 손절 -2% → 1억 원 비중', '손절선·비중을 아직 안 정함'],
    ['계좌 상태', '자산 고점 대비 -3% · 월 수익 페이백 전', '자산 고점 대비 -11% (휴식 구간)'],
    ['과거로 돌아가도', '근거를 3줄로 설명할 수 있음', '"왠지 오를 것 같다" — 3줄 설명 불가'],
  ];
  const YES = '모두 Yes — 정한 비중대로 매수';
  function checkQ(r, failIdx) {
    const nm = r.pick(T.names);
    const rows = CK.map((c, i) => ({ k: (i + 1) + '. ' + c[0], v: i === failIdx ? c[2] : c[1], c: i === failIdx ? 'dn' : '', _spot: 'i' + i }));
    const ans = failIdx < 0 ? YES : 'No — ' + CK[failIdx][0];
    const others = G.shuffle(r, CK.map((c, i) => i).filter((i) => i !== failIdx)).slice(0, failIdx < 0 ? 3 : 2).map((i) => 'No — ' + CK[i][0]);
    const opts = G.shuffle(r, (failIdx < 0 ? [YES] : [YES, ans]).concat(others));
    const why = failIdx < 0 ? '10문항 모두 Yes입니다. 정한 손절선과 비중대로 실행합니다.' : CK[failIdx][0] + ' 항목이 No입니다 ("' + CK[failIdx][2] + '"). 하나라도 No면 매수 버튼을 누르지 않습니다.';
    const guide = failIdx < 0 ? { act: '정한 비중대로 분할 매수 → 손절 지정가 걸고 화면 이탈', size: '최대 손실 ÷ 손절폭 (8번 숫자 그대로)', exit: '평단 -2% · 15분봉 120선', when: '매수 버튼 직전 — 보통 4단계 (10:30~14:00, 11~12시 매집 구간)' }
      : { act: CK[failIdx][0] + '이 Yes로 바뀔 때까지 매수 보류', size: '0%', exit: '', when: failIdx <= 3 ? T.when(0) : failIdx === 6 ? T.when(3) : '매수 버튼 직전' };
    return { tag: failIdx < 0 ? '매수' : 'No', q: nm + ' 매수 버튼을 누르기 전 10문항입니다. 결과는?', opts: opts, a: opts.indexOf(ans), why: why, guide: guide,
      look: failIdx < 0 ? [['i0', '지수'], ['i6', '타점'], ['i7', '손절·비중 숫자']] : [['i' + failIdx, 'No인 항목']],
      screen: () => factTable(rows, nm + ' · 매수 전 점검') };
  }
  S.push({ id: 't-check', title: '매수 전 10문항', ref: '부록 B', sees: '매수 전 점검표 10줄 (지수 · 수급 · 정량 필터 · 섹터 · 일봉 · 트레이더 뷰 · 타점 · 손절 · 계좌 · 3줄 논리)',
    intro: '10개 중 하나라도 No면 사지 않습니다. 점검표에서 No인 줄을 빨리 찾는 연습입니다.',
    set(r) { const f = G.shuffle(r, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4); f.splice(r.int(0, 4), 0, -1); return f.map((i) => checkQ(r, i)); } });

  // ---------- ⑧ 추세 따라가기 (일봉 넘기기 · 반복 파동) ----------
  const FW = ['산다 — 신고가 추세의 -2~-6% 눌림', '들고 간다 / 지켜본다', '익절 — 진입 뒤 +2% 넘게 오름', '파동 매매 중단 — 일봉 20일선 이탈'];
  S.push({ id: 't-follow', title: '추세 따라가기 (반복 파동)', ref: '5.4절 ③ · 5.5절', sees: '일봉 (20·60·120일선 · 최근 고점 대비 눌림 폭)',
    intro: '시대의 대장주가 20일선 위에서 신고가를 이어 갈 때, 최근 고점 대비 -2~-6% 눌림에 사고 +2% 넘게 오르면 판다를 반복합니다. 종가가 20일선을 깨면 파동 매매를 멈춥니다.',
    set(r) {
      for (let k = 0; k < 10; k++) { const qs = this.once(r); const t = qs.map((q) => q.a); if (t.filter((x) => x === 0).length >= 2 && t.indexOf(2) >= 0 && t[t.length - 1] === 3) return qs; }
      return this.once(r);
    },
    once(r) {
      const base = G.daily(r, r.int(500, 3000) * 100, [{ days: 80, drift: 0, vol: 1.1 }, { days: 70, drift: 0.35, vol: 1 }, { days: 15, drift: 0.6, vol: 0.8 }]);
      const plan = [-1.6, -1.4, 2.6, 0.6, 1.2, -2.2, -1.2, 0.8, 2.4, 1, -1.8, -2.6, -3.4, -3, -2.8];
      const bars = base.slice();
      plan.forEach((p) => { bars.push(G.daily(r, bars[bars.length - 1].c, [], [{ pct: p + (r() - 0.5) * 0.4, volMul: p < -2.5 ? 2 : 1 }])[0]); });
      const qs = []; let hold = false, entry = 0, done = false;
      for (let i = base.length; i < bars.length && !done; i++) {
        const c = bars[i].c, m20 = G.ma(bars, 20, i);
        let hi = 0; for (let k = i - 10; k < i; k++) hi = Math.max(hi, bars[k].c);
        const draw = (c / hi - 1) * 100;
        let a, why, look;
        if (c < m20) { a = 3; done = true; why = '종가가 일봉 20일선 아래로 내려갔습니다. 신고가 반복 파동 매매는 여기서 멈춥니다' + (hold ? ' (들고 있던 물량도 정리).' : '.') + ' 큰 추세(60·120)가 살아 있으면 관심에 두고 20일선 회복을 기다립니다.'; look = [['ma20', '20일선'], ['today', '종가가 20일선 아래']]; }
        else if (hold) {
          const g = (c / entry - 1) * 100;
          if (g >= 2) { a = 2; hold = false; why = '진입가 대비 ' + MT.sgn(g, 1) + '%. 다음 날 2~3% 오르면 익절하고, 다시 눌리면 재매수하는 파동을 반복합니다.'; look = [['today', '진입 뒤 +2% 넘음']]; }
          else { a = 1; why = '진입 뒤 아직 +2% 전이고 20일선 위입니다. 들고 갑니다.'; look = [['ma20', '20일선 위 유지'], ['today', '오늘 종가']]; }
        } else if (draw <= -2 && draw >= -6 && c < bars[i - 1].c) { a = 0; hold = true; entry = c; why = '최근 10일 고점 대비 ' + draw.toFixed(1) + '% 눌렸고 20일선 위입니다. "너무 높다"는 공포를 규칙으로 누르고 분할 매수합니다.'; look = [['ma20', '20일선 위'], ['today', '고점 대비 -2~-6% 눌림']]; }
        else { a = 1; why = draw > -2 ? '고점 근처라 아직 눌림이 아닙니다(' + draw.toFixed(1) + '%). 추격하지 않고 기다립니다.' : '눌림 폭이 ' + draw.toFixed(1) + '%로 크거나 오늘 반등 중이라 기다립니다.'; look = [['today', '최근 고점 대비 ' + draw.toFixed(1) + '%']]; }
        const upto = i, holding = hold && a !== 0, dr = draw;
        const guide = [{ act: '종가 부근 분할 매수', size: '평시 비중 (지수 경계면 절반)', exit: '진입가 +2~3%에 익절 · 종가 20일선 이탈 시 중단' }, { act: hold ? '보유 유지 — 익절 선(+2%)과 20일선만 확인' : '다음 -2~-6% 눌림까지 기다림', size: hold ? '그대로' : '0% (대기)', exit: hold ? '종가 20일선 이탈' : '' },
          { act: '익절 → 다시 눌리면 재매수 (파동 반복)', size: '0%로 (현금 대기)', exit: '' }, { act: '파동 매매 중단 · 관심 목록에 두고 20일선 회복일 대기', size: '0%', exit: '' }][a];
        guide.when = T.when(4);
        qs.push({ tag: FW[a], q: 'D+' + (i - base.length + 1) + ' 장 마감 — 오늘 할 일은?', opts: FW, a: a, why: why, look: look, guide: guide,
          screen: () => h('div', null, [h('div', { class: 'sc-chips' }, [chip(holding || a === 2 ? '보유 중' : '보유 없음', 'pos'), chip('최근 10일 고점 대비 ' + MT.sgn(dr, 1) + '%', 'dr', MT.upDn(dr))]), MT.dailyChart(bars, { upto: upto, show: 60, mas: [20, 60, 120], label: '일봉' })]) });
      }
      return qs;
    } });
})(typeof window !== 'undefined' ? window : globalThis);
