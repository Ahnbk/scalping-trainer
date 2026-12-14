/* 짝꿍매매 게임 — 판 만들기 · 단계 설정 · 판 점수.
   판 = { kind, card(판 카드: 장세·관계·2등주 위치), best(정답 카드 선택들), built(엔진 대본: spec·guides·checks) }.
   시장 움직임은 기존 짝꿍 대본(js/sim/scenarios.js)을 그대로 쓰고, 게임 전용 상황(잠김 실패·테마 오인·이미 급등·고갈장)만 여기서 고쳐 만든다. */
(function (root) {
  const MT = root.MT;
  const PG = MT.pairGame = MT.pairGame || {};

  // ---------- 단계 (난이도 손잡이) ----------
  PG.LEVELS = [
    { n: 1, name: '1주 검증', speed: 1, fx: 2, cardSec: 0, traps: 2, hints: 3, maxStops: 3, maxLoss: 3, desc: '신호를 크게 보여 줍니다. 상한가 게이지 · 🔒 잠김 · ⚠ 경고 · 5분 막대.' },
    { n: 2, name: '소액 50~100만', speed: 1.25, fx: 1, cardSec: 15, traps: 3, hints: 1, maxStops: 3, maxLoss: 3, desc: '게이지와 5분 막대만. 판 카드 15초 제한. 함정이 늘어납니다.' },
    { n: 3, name: '주력', speed: 1.5, fx: 0, cardSec: 8, traps: 4, hints: 0, maxStops: 2, maxLoss: 2, desc: '실전 화면 그대로 (강조 없음). 카드 8초 · 연속 손절 2번이면 종료.' },
  ];
  PG.ROUNDS = 6;
  PG.ACCOUNT = 1e7; // 가상 계좌 1,000만 원
  PG.CLEAR_DAYS = 3; // 다음 단계: 원칙 평균 80점 이상인 하루 3번

  // 판 카드 선택: 비중 (책 7장 장세표)
  PG.eokS = (x) => (x < 1 ? MT.fmt(Math.round(x * 1e4)) + '만' : x.toFixed(1) + '억');
  PG.betOf = (k) => Math.round(PG.ACCOUNT * PG.SIZES.find((s) => s.k === k).frac);
  PG.SIZES = [
    { k: 'full', label: '적극 100%', frac: 1 },
    { k: 'std', label: '표준 60%', frac: 0.6 },
    { k: 'min', label: '최소 20%', frac: 0.2 },
    // 주문은 처음 계좌(1,000만) 기준 고정 금액 — 비율(%) 주문은 시드가 커질 때 몰빵 사고를 낸다 (시황 매뉴얼 8장)
    { k: 'pass', label: '이번엔 패스', frac: 0 },
  ];

  // ---------- 상황 종류 (도감과 같은 키) ----------
  PG.KINDS = {
    ok: { name: '정석 성공', trap: false, src: '9장 사례 1 · 7~9장', sig: '1등주 상한가 안착 → 0.5~2초 안 2등주 매수 → +1.5~2% 절반 익절 → 2등주 프로그램 매도 전환에 나머지 정리', act: '잠김 확인 즉시 진입 · 절반 익절 · 프로그램 ▼에 전량' },
    unlock: { name: '상풀림 (페이크 상한가)', trap: true, src: '9장 함정 ①', sig: '1등주 상한가 매수잔량이 몇 초 사이 빠르게 줄어듦 → 상한가가 풀림', act: '잔량 급감에 미리 · 늦어도 상풀림 순간 전량 매도' },
    flat: { name: '횡보 (5분 룰)', trap: true, src: '7~9장 5분 룰', sig: '1등주는 잠겼는데 2등주가 오르지도 내리지도 않음', act: '진입 뒤 5분 안에 무조건 정리 (오르지 않으면 틀린 것)' },
    decouple: { name: '디커플링', trap: true, src: '9장 함정 ② · 3장 3-Strike', sig: '1등주는 단단히 잠겼는데 2등주에서만 프로그램이 매도로 돌아섬', act: '"1등주가 잠겼으니 괜찮다"는 함정 — 2등주 프로그램 ▼에 전량' },
    nolock: { name: '잠김 실패', trap: true, src: '7~9장 진입 신호', sig: '1등주가 상한가 문턱까지 갔다가 매도벽을 못 넘고 밀림', act: '잠김 확인 전에는 사지 않음 (예측 매수 금지)' },
    theme: { name: '테마 오인', trap: true, src: '9장 사례 4 · 함정 ④', sig: '이름·업종이 비슷해 보이지만 1등주와 돈이 같이 움직이는 관계가 아님', act: '판 카드에서 패스 — 짝꿍 5유형에 없으면 짝꿍이 아님' },
    high: { name: '이미 오른 2등주', trap: true, src: '7~9장 매수 구간', sig: '1등주가 잠길 때 2등주가 이미 +20% 넘게 올라 있음', act: '패스 — 2등주 매수 구간은 +12~18%, 위는 먹을 폭보다 떨어질 폭이 큼' },
    thin: { name: '호가 얇은 잡주', trap: true, src: '시황 매뉴얼 2장 · 9장 실패 사례 · 스캘핑 책 매수 10초 전 체크', sig: '2등주 시총이 900억 미만이고 매수 1~5호가 합계가 넣을 금액보다 얇음', act: '패스 — 넣을 금액은 매수 1~5호가 합계의 30~50% 안, 시총 900억 미만은 뺌' },
    thinPair: { name: '호가 얇은 짝꿍', trap: true, src: '스캘핑 책 매수 10초 전 체크 · 단타 자료 "얇은 2등주는 금액 한도" · 7~9장 실행 디테일', sig: '짝꿍 관계·시총은 맞는데 매수 1~5호가 합계가 넣으려던 금액의 2배도 안 됨 (가격이 호가 단위 경계 바로 위라 1틱도 큼)', act: '버리지 말고 줄인다 — 넣을 금액 = 호가 합계의 30~50%(최소 비중) · +2~3호가 지정가, 안 잡힌 잔량은 취소 · 익절은 매수 잔량이 있을 때 먼저 나눠서' },
    dry: { name: '고갈장', trap: true, src: '9장 함정 ③ · 7장 장세표', sig: '대장주조차 거래대금 300억 미만 · 테마 확산 없음', act: '짝꿍을 접거나 최소(0~20%)로' },
  };

  const THEME = [['원전', '원전'], ['전력', '전력설비'], ['로보', '로봇'], ['조선', '조선'], ['반도체', '반도체 장비'], ['방산', '방산']];
  const themeOf = (name) => { const x = THEME.find((t) => name.indexOf(t[0]) >= 0); return x ? x[1] : '같은 테마'; };
  const REL = [
    ['계열사·형제', '같은 그룹 계열사 — 가장 강한 짝꿍'],
    ['지주·자회사', '지주회사와 자회사'],
    ['밸류체인·협력사', '1등주에 부품·설비를 대는 협력사'],
    ['뉴스·정책 테마', '같은 정책 뉴스로 함께 묶이는 테마주'],
  ];

  // ---------- 판 만들기 ----------
  const VAR = { ok: '성공', unlock: '상풀림', flat: '횡보', decouple: '디커플링' };
  function base(seed, v) { return MT.scenarioById('pair').build(seed, v); }
  function shiftTgt(tgt, d) { tgt.startPct += d; tgt.segs.forEach((s) => { if (s.pct != null) s.pct = Math.min(29.5, s.pct + d); }); }
  function nolock(seed) { // 1등주가 상한가 문턱에서 밀림 → 진입 신호 없음
    const b = base(seed, '성공');
    const T = b.checks.entry.from;
    const lead = b.spec.stocks.lead, tgt = b.spec.stocks.tgt;
    lead.segs = lead.segs.slice(0, 1).concat([
      { from: 20, to: T + 4, pct: 29.6, tempo: 9, buy: 0.75, size: 0.45, prog: 1.5, capBelow: true, status: '매도벽 소화 중', why: '상한가 바로 아래 매도 물량을 먹고 있습니다. 아직 잠기지 않았습니다.' },
      { from: T + 4, to: T + 12, pct: 27.2, tempo: 10, buy: 0.25, size: 0.5, prog: -2, status: '상한가 문턱에서 밀림', why: '매도벽을 다 먹지 못하고 밀렸습니다. 잠기지 않았으니 2등주로 돈이 넘어갈 이유가 없습니다.' },
      { from: T + 12, to: 200, pct: 24.8, tempo: 6, buy: 0.3, size: 0.3, prog: -2 },
    ]);
    tgt.segs = tgt.segs.slice(0, 1).concat([
      { from: T, to: T + 8, pct: 15.2, tempo: 6, buy: 0.6, size: 0.04, prog: 0.4 },
      { from: T + 8, to: 200, pct: 12.4, tempo: 7, buy: 0.25, size: 0.05, prog: -1.5, bidMul: 0.7 },
    ]);
    b.spec.duration = T + 40;
    b.variantName = '잠김 실패';
    b.checks = { noEntry: true, noEntryOk: '1등주가 상한가에 잠기지 않았습니다. 잠김을 확인하기 전에는 사지 않았습니다 — 관망이 정답입니다.', noEntryBad: '1등주가 잠기기 전에 2등주를 샀습니다. 짝꿍의 유일한 진입 신호는 1등주 상한가 안착입니다 (예측 매수 금지).' };
    b.guides = b.guides.slice(0, 1).concat([
      { t: T - 2, target: 'lead', sit: '1등주가 상한가(+30%) 바로 아래까지 왔습니다.', look: '1등주 호가창 맨 위 — 아직 매도 잔량이 남아 있음', why: '"곧 잠기겠지" 하고 미리 사면 예측 매수입니다. 잠김을 눈으로 확인한 뒤에만 들어갑니다.', act: '기다리십시오.' },
      { t: T + 6, target: 'lead', sit: '1등주가 매도벽을 못 넘고 밀렸습니다.', look: '1등주 등락률이 내려가고 매도 잔량이 다시 쌓임', why: '잠김 실패입니다. 2등주로 돈이 넘어갈 신호가 나오지 않았으니 이번 판은 관망이 정답입니다.', act: '아무것도 누르지 않습니다.' },
    ]);
    return b;
  }
  function buildRound(kind, seed) {
    if (VAR[kind]) return base(seed, VAR[kind]);
    if (kind === 'nolock') return nolock(seed);
    if (kind === 'thin') { const b = base(seed, '횡보'); b.spec.stocks.tgt.liqEok = 0.15; b.variantName = '호가 얇은 잡주'; return b; }
    if (kind === 'thinPair') { // 짝꿍은 맞다 — 호가만 얇다 (줄여서 들어가는 판)
      const b = base(seed, '성공'), tgt = b.spec.stocks.tgt;
      tgt.liqEok = +MT.rng(seed + 11).range(0.06, 0.09).toFixed(3); // 매수 1~5호가 합계 600만~900만
      tgt.prev = MT.rng(seed + 13).int(1800, 2040); // 지금 가격 2,050~2,330원 → 호가 단위 5원 (1틱 0.2%대)
      b.variantName = '호가 얇은 짝꿍';
      const g = b.guides.find((x) => x.t === 8);
      if (g) Object.assign(g, { sit: '이 2등주는 짝꿍은 맞는데 호가가 얇습니다. 넣을 금액을 줄여 정합니다.', look: '오른쪽 2등주 호가창 아래 "매수 1~5호가 합계"와 가격의 호가 단위(2,000원대 = 5원)', why: '넣을 금액은 매수 1~5호가 합계의 30~50%까지입니다. 합계가 800만 원이면 240만~400만 원. 더 넣으면 살 때·팔 때 내가 가격을 몇 칸씩 밀어 버립니다. 2,000원대는 1틱이 5원(약 0.23%)이라 한 칸 미끄러짐도 큽니다.', act: '줄인 금액을 확인하고, 신호가 나면 +2~3호가 지정가로 한 번에 넣습니다.' });
      b.guides.push({ t: 60, target: 'book', sit: '얇은 종목은 나올 때가 더 어렵습니다.', look: '2등주 매수 1호가 잔량 — 내 남은 물량보다 적어지는지', why: '팔 사람이 늘면 얇은 매수 잔량부터 사라지고, 시장가 매도는 빈 칸을 건너뛰며 체결됩니다. 매수 잔량이 쌓여 있을 때 먼저 나눠 팔아야 합니다.', act: '절반은 이미 익절했는지 확인하고, 매수 잔량이 줄거나 프로그램이 ▼로 돌면 나머지를 바로 정리하십시오.' });
      return b;
    }
    if (kind === 'high') { const b = base(seed, '상풀림'); shiftTgt(b.spec.stocks.tgt, 9); b.variantName = '이미 오른 2등주'; return b; }
    const b = base(seed, MT.rng(seed + 7)() < 0.5 ? '횡보' : '디커플링'); // 테마 오인 · 고갈장: 들어가도 돈이 안 따라옴
    b.variantName = PG.KINDS[kind].name;
    return b;
  }
  PG.buildRound = buildRound;

  // 판 카드 (장세 · 관계 · 2등주 위치)와 정답 선택. 점수: 선택 → 0~100
  function makeCard(r, kind, built) {
    const lead = built.spec.stocks.lead, tgt = built.spec.stocks.tgt;
    const reg = kind === 'dry' ? 'dry' : r() < 0.6 ? 'bull' : 'rot';
    const market = { bull: ['강세 · 테마 확산', '테마 ' + r.int(3, 5) + '종목 +10% 이상 · 합산 거래대금 ' + MT.fmt(r.int(110, 260) * 10) + '억'],
      rot: ['보합 · 순환매', '테마 1~2개 · 합산 거래대금 ' + MT.fmt(r.int(52, 95) * 10) + '억'],
      dry: ['급락 · 고갈', '대장주 거래대금도 ' + r.int(120, 280) + '억 · 테마 확산 없음'] }[reg];
    const th = themeOf(lead.name);
    let rel = r.pick(REL);
    let sec2 = th;
    if (kind === 'theme') { sec2 = r.pick(['건설', '화장품', '여행', '게임', '제지'].concat(THEME.map((x) => x[1]).filter((x) => x !== th))); rel = ['관계 없음', '이름이 비슷해 보이지만 같은 그룹·공급망·테마가 아님']; }
    const pts = { bull: { full: 100, std: 85, min: 65, pass: 0 }, rot: { full: 55, std: 100, min: 80, pass: 0 }, dry: { full: 15, std: 35, min: 100, pass: 100 } }[reg];
    let sc = kind === 'theme' || kind === 'high' || kind === 'thin' ? { full: 10, std: 15, min: 25, pass: 100 } : pts;
    if (kind === 'thinPair') sc = { full: 10, std: 30, min: 100, pass: reg === 'dry' ? 100 : 60 }; // 짝꿍이 맞으니 줄여서 들어감 (고갈장이면 패스도 정답)
    const px = Math.round(tgt.prev * (1 + tgt.startPct / 100)), tick = MT.tickSize(px);
    const cap = kind === 'thin' ? r.int(38, 85) * 10 : r.int(12, 60) * 100;
    const bidSum = +((tgt.liqEok || 2) * (kind === 'thin' || kind === 'thinPair' ? 1 : r.range(0.9, 1.3))).toFixed(2); // 매수 1~5호가 합계(억)와 같은 눈금
    return { reg: reg, market: market, lead: lead.name, leadSec: th, tgt: tgt.name, tgtSec: sec2, rel: rel, tgtPct: tgt.startPct, leadPct: lead.startPct, cap: cap, bidSum: bidSum, px: px, tickPct: tick / px * 100, score: sc,
      best: Object.keys(sc).filter((k) => sc[k] === 100) };
  }

  // 하루 판 목록: seed가 같으면 같은 하루 (오늘의 장)
  PG.makeDay = function (seed, lv) {
    const L = PG.LEVELS[lv - 1];
    const r = MT.rng(seed);
    const traps = ['unlock', 'flat', 'decouple', 'nolock', 'theme', 'high', 'dry', 'thin', 'thinPair'];
    const pick = MT.sceneGen.shuffle(r, traps).slice(0, L.traps);
    let kinds = pick.concat(Array(PG.ROUNDS - L.traps).fill('ok'));
    kinds = MT.sceneGen.shuffle(r, kinds);
    if (lv === 1) { const i = kinds.indexOf('ok'); kinds.splice(i, 1); kinds.unshift('ok'); } // 1단계 첫 판은 정석
    return kinds.map((k, i) => {
      const s = (seed * 31 + i * 7919) % 1e9 + 1;
      const built = buildRound(k, s);
      return { i: i, kind: k, seed: s, built: built, card: makeCard(MT.rng(s + 3), k, built) };
    });
  };

  // ---------- 판 점수 ----------
  const LIVE_TRAP = { unlock: 1, flat: 1, decouple: 1, nolock: 1 }; // 판 카드로는 안 보이고 실시간에서만 드러나는 함정
  // 들어감: 카드 30% + 엔진 채점 70%. 패스: 카드 점수만. 힌트 1개당 -10.
  PG.scoreRound = function (round, choice, sim, hints) {
    const cs = round.card.score[choice];
    const items = [];
    const kn = PG.KINDS[round.kind];
    let total, simRes = null;
    if (choice === 'pass') {
      total = cs;
      if (cs === 100) items.push({ mark: '✓', text: '패스가 정답이었습니다 — ' + kn.name + ': ' + kn.act });
      else if (LIVE_TRAP[round.kind]) { total = Math.max(cs, 40); items.push({ mark: '△', text: '결과적으로 함정(' + kn.name + ')을 피했지만, 카드 정보로는 들어갈 판이었습니다. 이 함정은 실시간 화면에서 가려냅니다 — ' + kn.act }); }
      else if (round.kind === 'thinPair') items.push({ mark: '△', text: '잃지는 않았지만, 짝꿍이 맞는 판이라 줄여서 들어가는 것이 정답입니다 — ' + kn.act });
      else items.push({ mark: '✗', text: '기회를 놓쳤습니다. 장세와 짝꿍 관계가 맞으면 들어가고, 판단은 잠김 신호에서 합니다.' });
    } else {
      simRes = MT.scoreRun(sim, round.built.checks, {});
      total = Math.round(cs * 0.3 + simRes.score * 0.7);
      items.push({ mark: cs === 100 ? '✓' : cs >= 50 ? '△' : '✗', text: cardWhy(round, choice) });
      simRes.items.forEach((x) => items.push(x));
    }
    if (hints) { total = Math.max(0, total - hints * 10); items.push({ mark: '△', text: '힌트 ' + hints + '개 사용 (−' + hints * 10 + '점)' }); }
    return { score: total, items: items, sim: simRes };
  };
  function cardWhy(round, choice) {
    const c = round.card, lab = PG.SIZES.find((s) => s.k === choice).label;
    if (round.kind === 'theme') return '테마 오인: ' + c.lead + '(' + c.leadSec + ')와 ' + c.tgt + '(' + c.tgtSec + ')는 짝꿍 관계가 아닙니다. 패스가 정답.';
    if (round.kind === 'thin') return '2등주 시총 ' + MT.fmt(c.cap) + '억 · 매수 1~5호가 합계 ' + PG.eokS(c.bidSum) + ' — 얇은 잡주입니다. 시총 900억 미만은 빼고, 넣을 금액은 호가 합계의 30~50% 안이어야 합니다. 패스가 정답.';
    if (round.kind === 'thinPair') {
      const lo = Math.round(c.bidSum * 1e4 * 0.3), hi = Math.round(c.bidSum * 1e4 * 0.5);
      return '짝꿍 관계·시총은 맞지만 매수 1~5호가 합계가 ' + PG.eokS(c.bidSum) + '뿐입니다. 넣을 금액은 ' + MT.fmt(lo) + '만~' + MT.fmt(hi) + '만 원(합계의 30~50%) → 최소 20%(' + MT.fmt(PG.betOf('min') / 1e4) + '만)가 맞습니다 (고른 것: ' + lab + ').' + (choice === 'full' || choice === 'std' ? ' 그 이상은 들어갈 때·나올 때 내가 가격을 밀어 버립니다.' : '');
    }
    if (round.kind === 'high') return '2등주가 이미 ' + MT.fmtPct(c.tgtPct) + '였습니다. 매수 구간(+12~18%) 위라 패스가 정답.';
    const want = { bull: '적극 100%', rot: '표준 50~70%', dry: '최소 20% 또는 패스' }[c.reg];
    return c.score[choice] === 100 ? '장세(' + c.market[0] + ')에 맞는 비중 ' + lab + '.' : '장세가 ' + c.market[0] + '이면 ' + want + '입니다 (고른 것: ' + lab + ').';
  }
})(typeof window !== 'undefined' ? window : globalThis);
