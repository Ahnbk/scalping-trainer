/* 하루 실전 — 하루 흐름 · 단계 · 점수 · 저장 (docs/day_flow_plan.md). 화면 없음, node 시험 가능.
   하루 = ① 전날 DB → ② 장 전 시황 → ③ 골든타임 판들(기법 이름 숨김, 섞어서) → ④ 종가 베팅 → ⑤ 복기.
   매매 판의 시세·채점은 기존 훈련 대본(MT.scenarios)과 MT.scoreRun을 그대로 쓴다 (돈 계산 코드는 고치지 않음). */
(function (root) {
  const MT = root.MT;
  const D = MT.day = MT.day || {};

  // 도움 3단계: 가이드(멈춰서 짚기) → 힌트(멈추지 않고 💡 단추) → 실전(도움 없음, 신호 카드 20초)
  D.LEVELS = [
    { n: 1, name: '가이드', sim: 'guide', rounds: 3, cards: 1, maxStops: 3, criteria: true, now: true, cardSec: 0, desc: '기본 3판 + 돌발 상황 1번. 단계마다 기준을 보여 주고, 매매 화면은 중요한 순간에 멈춰 짚어 줍니다.' },
    { n: 2, name: '힌트', sim: 'hint', rounds: 4, cards: 1, maxStops: 3, criteria: false, now: true, cardSec: 0, desc: '기본 4판 + 점심 유혹 + 돌발 상황 1번. 기준은 ⓘ로만. 막히면 💡 힌트 단추(읽기 전용, 기록에 남음).' },
    { n: 3, name: '실전', sim: 'practice', rounds: 5, cards: 2, maxStops: 2, criteria: false, now: false, cardSec: 20, desc: '기본 5판 + 점심·심리 유혹 + 돌발 상황 2번. 신호 카드 20초 제한, 연속 손절 2번이면 HTS 종료. 같은 상황도 매번 다르게 움직이고, 주문이 밀리거나 일부만 체결될 수 있습니다.' },
  ];
  D.TECH = [['pair', '짝꿍 — 1등주 잠김 보고 2등주'], ['breakout', '돌파 — 큰 매도 잔량 소화'], ['sangtta', '상따 — 1등주 첫 상한가'],
    ['nakju', '낙주 — 투매 뒤 반등'], ['openbet', '시가 베팅 — 프리마켓 선행'], ['none', '관망 — 이번엔 안 산다']];
  D.SIZES = [['full', '적극 — 정한 금액 전부'], ['std', '표준 — 절반~2/3'], ['small', '소액 — 1/5 이하'], ['zero', '안 함']];
  D.W = { full: 1, std: 0.6, small: 0.2, zero: 0 };
  const TECH_OF = { pair: 'pair', 'pair-vi': 'pair', breakout: 'breakout', rebreak: 'breakout', sangtta: 'sangtta', nakju: 'nakju', openbet: 'openbet', tempt: 'none' };
  const NONE_VAR = { 'pair:동시상한가_3등주유혹': 1, 'openbet:갭과열투매': 1, 'openbet:프리마켓허수갭함정': 1, 'breakout:개장3분휩쏘': 1, 'sangtta:오전10시이후늦은상따': 1, 'nakju:개별악재투매함정': 1, 'sangtta:거래대금부족_상따함정': 1, 'pair:이미튄_2등주추격함정': 1,
    'sangtta:거시이벤트_상따오버나잇함정': 1, 'nakju:완만하락_수직투매아님함정': 1, 'breakout:급락장_역추세돌파함정': 1, 'breakout:고갈장_허수받침_윗꼬리함정': 1 };
  const VI_HOLD = { 해제상승: 1, 해제투매: 1, 개장직후동적VI: 1 };
  D.HOLD = { strike: 1, leader: 1 }; // 들고 있는 종목 관리 판 (기법 고르기 없음)
  D.isHold = (r) => !!(D.HOLD[r.id] || (r.id === 'vi' && (!r.variant || VI_HOLD[r.variant])));
  D.techOf = (id, v) => {
    if (v && NONE_VAR[id + ':' + v]) return 'none';
    if (id === 'vi') return v === '대장VI' ? 'pair' : v === '돌파실패' ? 'breakout' : null;
    return TECH_OF[id] || null;
  };

  // 장세(MT.marketGuide 순서)마다 장중 판 후보(모두 5개 이상) · 함정 · 종가 베팅 상황
  D.POOL = [
    { main: [['pair'], ['pair-vi'], ['sangtta'], ['breakout'], ['breakout', '시가지지선제돌파'], ['rebreak'], ['rebreak', '거래량급감방어벽눌림'], ['leader'], ['leader', '2등주역전상한가'], ['sangtta', '상풀림후_재안착'], ['sangtta', '거래대금부족_상따함정'], ['pair', '이미튄_2등주추격함정'], ['breakout', '정적VI직전_매물소화돌파'], ['vi', '대장VI']], trap: ['FOMO급등추격', '속보추격', '잡주VI'], close: ['갭상승', '시간외급등', '신고가못넘김_나눠팔기', '시간외악재공시', '고가대비윗꼬리탈락', '17시NXT돌파종배', '15시25분_예상가허수취소'] },
    { main: [['breakout', '대형주라운드피겨'], ['rebreak'], ['rebreak', '거래량급감방어벽눌림'], ['strike', '프로그램매도'], ['strike', '시가이탈'], ['sangtta', '오전10시이후늦은상따'], ['breakout', '정적VI직전_매물소화돌파'], ['strike', '정상'], ['vi', '돌파실패'],
      ['strike', '템포사망'], ['strike', '지수윗꼬리선제익절'], ['strike', '유상증자공시_즉시정리'], ['vi', '해제상승'], ['vi', '해제투매'], ['openbet', '재돌파_수급없음'], ['openbet', '조용한NXT_본장수급']], trap: ['속보추격', '잡주VI', '윗꼬리돌파유혹', '오후장_손실만회유혹', 'FOMO급등추격'], close: ['갭상승', '동시호가폭탄', '17시NXT돌파종배', '15시25분_예상가허수취소', '호재갭인데프로그램매도', 'strike:15시10분선제청산'] },
    { main: [['pair'], ['breakout'], ['breakout', '시가지지선제돌파'], ['rebreak', '거래량급감방어벽눌림'], ['rebreak', '물타기자폭함정'], ['pair-vi'], ['strike', '프로그램매도'], ['strike', '템포사망'], ['strike', '지수윗꼬리선제익절'], ['openbet', '신규주스팩시가베팅'], ['leader', '2등주역전상한가'], ['sangtta', '오전10시이후늦은상따'], ['nakju', '개별악재투매함정'], ['sangtta', '상풀림후_재안착'], ['sangtta', '거래대금부족_상따함정'], ['pair', '이미튄_2등주추격함정'], ['breakout', '정적VI직전_매물소화돌파'], ['strike', '정상'], ['vi', '대장VI'], ['vi', '돌파실패'], ['strike', '유상증자공시_즉시정리']], trap: ['FOMO급등추격', '잡주VI', '속보추격', '갈것같은선취매유혹', '오후장_손실만회유혹'], close: ['갭상승', '호재갭인데프로그램매도', '신고가못넘김_나눠팔기', '고가대비윗꼬리탈락', '동시호가폭탄', '시간외악재공시', '17시NXT돌파종배', '밤사이거시반전08시청산', '15시25분_예상가허수취소'] },
    { main: [['openbet'], ['openbet', '갭과열투매'], ['openbet', '프리마켓허수갭함정'], ['openbet', '신규주스팩시가베팅'], ['openbet', '10분시간손절'], ['openbet', 'NXT과열_눌림재돌파'], ['openbet', '조용한NXT_본장수급'], ['openbet', '장전예상체결부터'], ['openbet', '두후보_먼저넘는쪽'], ['openbet', '재돌파_수급없음'], ['openbet', '0903전_급등유혹'], ['breakout', '시가지지선제돌파'], ['vi', '해제상승'], ['vi', '해제투매'], ['vi', '개장직후동적VI'], ['breakout', '개장3분휩쏘'], ['strike', '지수급락동반이탈'], ['strike', '지수윗꼬리선제익절'], ['nakju', '장중속보급락_선물동반반등'], ['openbet', '갭하락_시가돌파반등'], ['breakout', '대형주_프로그램변곡돌파'], ['rebreak', '변동성장_짧은재돌파'], ['sangtta', '거시이벤트_상따오버나잇함정']], trap: ['속보추격', '잡주VI', '거시속보_양방향휩쏘유혹', '이벤트전_예측선취매유혹'], close: ['미선물급락', '고가대비윗꼬리탈락', 'FOMC_이벤트전날_오버나잇포기', '장후반_선물급반전_종배포기'] },
    { main: [['nakju', '반등'], ['nakju', '계속하락'], ['nakju', '반등후재하락'], ['nakju', '2차투매_가짜바닥'], ['strike', '프로그램매도'], ['nakju', '장중속보급락_선물동반반등'], ['openbet', '갭하락_시가돌파반등'], ['nakju', '완만하락_수직투매아님함정'], ['breakout', '급락장_역추세돌파함정'], ['strike', '패닉장_반등실패_즉시청산'],
      ['strike', '사이드카급락_보유정리'], ['strike', '지수급락동반이탈'], ['strike', '시가이탈'], ['vi', '해제투매']], trap: ['잡주VI', '속보추격', '방향성혼합보험유혹', '급락장_싸보이는저가매수유혹', '급락뒤급반등_추격유혹'], close: ['미선물급락', '밤사이거시반전08시청산', '급락장_역배열패닉_현금관망', '급락장_헤지주_소액종배'] },
    { main: [['openbet', '발매도계속'], ['openbet', '프리마켓허수갭함정'], ['tempt', '윗꼬리돌파유혹'], ['sangtta', '거래대금부족_상따함정'], ['breakout', '고갈장_09시대_단독수급소액돌파'], ['breakout', '고갈장_허수받침_윗꼬리함정'], ['strike', '고갈장_체결침묵_본전정리'],
      ['strike', '템포사망'], ['strike', '시가이탈'], ['strike', '유상증자공시_즉시정리'], ['openbet', '재돌파_수급없음'], ['openbet', '10분시간손절'], ['sangtta', '오전10시이후늦은상따']], trap: ['잡주VI', '속보추격', '갈것같은선취매유혹', '오후장_손실만회유혹', '고갈장_10시이후_지루함뇌동유혹'], close: ['미선물급락', '고가대비윗꼬리탈락', '독자수급소액종베', '고갈장_거래대금미달_종배포기', '고갈장_정기변경_동시호가저가매수'] },
  ];
  // 장세 후보에 따로 지정된 상황('id:상황')은 그 장세 전용 — 지정 없는 후보(['pair'] 등)에서는 뽑지 않는다
  let PINNED = null;
  D.baseVars = function (id) {
    if (!PINNED) { PINNED = {}; D.POOL.forEach((P) => P.main.forEach((p) => { if (p[1]) PINNED[p[0] + ':' + p[1]] = 1; })); }
    const all = (MT.scenarioById(id) || {}).variants || [];
    const base = all.filter((v) => !PINNED[id + ':' + v]);
    return base.length ? base : all;
  };
  // 장세마다 맞는 비중 (장세별 7대 매매법 비중 칸). windWarn이면 한 단계 축소도 정답 인정
  D.sizeOk = function (ri, tech, windWarn) {
    if (tech === 'none') return ['zero'];
    const T = [
      { pair: ['full'], sangtta: ['full', 'std'], _: ['full', 'std'] },
      { breakout: ['std', 'full'], pair: ['small'], _: ['small', 'std'] },
      { _: ['std'] },
      { _: ['small'] },
      { nakju: ['small'], _: ['zero', 'small'] },
      { _: ['small', 'zero'] },
    ][ri];
    const base = (T[tech] || T._).slice();
    if (windWarn) {
      const step = { full: 'std', std: 'small', small: 'small', zero: 'zero' };
      return [...new Set(base.map((s) => step[s] || s))];
    }
    return base;
  };

  const shuf = (r, a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  D.daySeed = (d, lv) => { const x = d || new Date(); return (x.getFullYear() * 10000 + (x.getMonth() + 1) * 100 + x.getDate()) * 10 + lv; };

  // 하루 판 짜기 (같은 씨앗 = 같은 하루)
  // focus: 약한 기법 id 목록 → 그 기법이 나오는 장세를 더 자주 고른다 (반복 연습)
  // o.seen: 이미 본 상황('id:상황') → 안 본 상황을 먼저 (도감 채우기). o.ri: 장세 고정 (집중 연습 · 골라서 하루)
  // o.special: 오늘 일정 id · 'none' 보통 날 · 없으면 무작위. o.cards: 장중 돌발 수 (없으면 단계 기준) → day-event.js
  D.plan = function (seed, lv, focus, o) {
    o = o || {};
    const r = MT.rng(seed), L = D.LEVELS[lv - 1], seen = o.seen || {};
    let ri = r.int(0, 5);
    if (focus && focus.length && r() < 0.6) {
      const fit = D.POOL.map((P, i) => i).filter((i) => D.POOL[i].main.some((p) => focus.includes(D.techOf(p[0], p[1]) || p[0])));
      if (fit.length) ri = r.pick(fit);
    }
    if (o.ri != null) ri = o.ri;
    else if (o.special && D.cardOf(o.special) && !D.cardOf(o.special).ris.includes(ri)) ri = r.pick(D.cardOf(o.special).ris);
    const special = D.pickSpecial(r, ri, o.special, seen), SP = special ? D.cardOf(special) : {};
    const fresh = (id, list) => { const nv = list.filter((v) => !seen[id + ':' + v]); return nv.length ? r.pick(nv) : r.pick(list); };
    const db = D.makeDB(r, ri);
    const truth = D.truthGroups(db.rows);
    const P = D.POOL[ri], fits = (id, v) => D.dayFits(id + ':' + v, special); // 일정이 있어야 맞는 상황은 그날에만
    let pool = shuf(r, P.main);
    if (focus && focus.length) pool = pool.filter((p) => focus.includes(D.techOf(p[0], p[1]) || p[0])).concat(pool.filter((p) => !focus.includes(D.techOf(p[0], p[1]) || p[0])));
    const picks = pool.slice(0, Math.min(pool.length, L.rounds - 1)).map((p) => p.slice());
    while (picks.length < L.rounds - 1) { // 후보가 모자라면 지정 variant가 없는 후보에서만 확장 (장세 모순 방지)
      const flex = P.main.filter((x) => !x[1]);
      const p = r.pick(flex.length ? flex : P.main);
      if (p[1]) { picks.push(p.slice()); continue; }
      const usedV = picks.filter((x) => x[0] === p[0]).map((x) => x[1]);
      const left = D.baseVars(p[0]).filter((v) => !usedV.includes(v));
      picks.push([p[0], left.length ? r.pick(left) : null]);
    }
    // 상황이 지정되지 않은 후보는 어느 장세에도 따로 지정되지 않은 기본 상황에서만 고른다 (다른 장세 전용 상황이 섞이지 않게)
    picks.forEach((p) => { if (!p[1]) p[1] = o.seen ? fresh(p[0], D.baseVars(p[0])) : r.pick(D.baseVars(p[0])); });
    if (SP.round && !picks.some((p) => p[0] === SP.round[0] && p[1] === SP.round[1])) picks[picks.length - 1] = SP.round.slice();
    const traps = P.trap.filter((v) => fits('tempt', v));
    picks.push(['tempt', SP.trap || (o.seen ? fresh('tempt', traps) : r.pick(traps))]);
    const rounds = picks.map((p, i) => ({ id: p[0], variant: p[1] || null, seed: seed * 7 + i * 101 + 3 }));
    if (lv >= 2) rounds.push({ id: 'tempt', variant: '점심휩쏘', seed: seed * 7 + 977, lunch: true });
    // 화면 시계 순서대로 (09:00 시가 → … → 12:10 점심)
    const at = (x) => { const b = MT.scenarioById(x.id).build(x.seed, x.variant || undefined); x.variant = b.variantName; const c = b.spec.clockStart || (b.spec.clock && b.spec.clock[0].at) || '09:30:00'; return c; };
    rounds.forEach((x) => { x.at = at(x); });
    rounds.sort((a, b) => a.at.localeCompare(b.at)).forEach((x, i) => { x.i = i; });
    // 마감 판: 종가 베팅 또는 15:08 보유 종목 정리('strike:상황'). 돌발·일정이 정한 것이 먼저
    const cards = D.pickCards(r, ri, special, rounds, o.cards != null ? o.cards : L.cards, seen);
    const force = cards.map((c) => D.cardOf(c.id).close).find(Boolean);
    const keyOf = (v) => (v.includes(':') ? v : 'jongga:' + v);
    const closePool = (force ? [].concat(force) : P.close).map(keyOf).filter((k) => force || D.dayFits(k, special));
    const nvClose = o.seen ? closePool.filter((k) => !seen[k]) : [];
    const [cid, cvar] = r.pick(nvClose.length ? nvClose : closePool).split(':');
    const close = { id: cid, variant: cvar, seed: seed * 7 + 1999 };
    const bi = D.baseOf(ri);
    const wind = D.makeWind ? D.makeWind(r, ri) : null;
    return { seed: seed, lv: lv, ri: ri, bi: bi, db: db.rows, truth: truth, closeBoard: D.makeCloseBoard(r, bi, truth), board: D.makeBoard(r, ri, truth, special), special: special, cards: cards, wind: wind, rounds: rounds, close: close };
  };

  // 집중 연습: 한 기법만 5판 (그 기법이 나오는 장세에서, 상황을 바꿔 가며). 시황·DB 단계는 건너뛴다
  D.DRILL_N = 5;
  D.drillPlan = function (seed, lv, tech, seen) {
    const r = MT.rng(seed + 5);
    const ofTech = (p) => (tech === 'none' ? p[0] === 'tempt' : D.techOf(p[0], p[1]) === tech);
    const fit = D.POOL.map((P, i) => i).filter((i) => tech === 'none' || D.POOL[i].main.some(ofTech));
    const ri = r.pick(fit.length ? fit : [0]);
    const day = D.plan(seed, lv, [], { ri: ri, seen: seen, special: 'none', cards: 0 });
    let cand = [];
    D.POOL.forEach((P) => P.main.filter(ofTech).forEach((p) => { (p[1] ? [p[1]] : MT.scenarioById(p[0]).variants.filter((v) => D.techOf(p[0], v) === tech)).forEach((v) => cand.push([p[0], v])); }));
    if (tech === 'none') MT.scenarioById('tempt').variants.forEach((v) => cand.push(['tempt', v])); // 유혹 상황은 대본 목록 그대로 (빠짐 방지)
    cand = [...new Map(cand.map((c) => [c.join(':'), c])).values()];
    const un = cand.filter((c) => !(seen || {})[c.join(':')]), rest = cand.filter((c) => (seen || {})[c.join(':')]);
    const order = shuf(r, un).concat(shuf(r, rest));
    const picks = []; for (let k = 0; k < D.DRILL_N; k++) picks.push(order[k % order.length]);
    day.rounds = picks.map((p, i) => { const x = { id: p[0], variant: p[1], seed: seed * 11 + i * 131 + 7, lunch: p[1] === '점심휩쏘' }; const b = MT.scenarioById(x.id).build(x.seed, x.variant); x.at = b.spec.clockStart || (b.spec.clock && b.spec.clock[0].at) || '09:30:00'; return x; });
    day.rounds.sort((a, b) => a.at.localeCompare(b.at)).forEach((x, i) => { x.i = i; });
    day.drill = tech;
    return day;
  };

  // 판에 들어갈 종목 이름 (정답 관심종목에서). 대본 속 이름을 이 이름으로 바꾼다
  const BIG_VAR = /대형주라운드피겨|대형주_프로그램변곡|정기변경|15시10분선제청산|만기일_마감전/; // 대형주여야 말이 되는 상황
  D.namesFor = function (day, round) {
    const r = MT.rng(round.seed + 11);
    if (BIG_VAR.test(round.variant || '')) { const nm = r.pick(D.BIG); return { lead: nm[1], tgt: nm[1], theme: nm[0], inDb: false, big: true }; }
    if (round.variant === '신규주스팩시가베팅') { const nm = MT.scenNames(r); return { lead: nm[0], tgt: nm[1], theme: '', inDb: false, listed: true }; }
    if (round.id === 'nakju') return { lead: '삼성전자', tgt: 'LG전자', theme: '대형 초주도주', inDb: false };
    if (day.drill && round.id !== 'tempt') { const nm = MT.scenNames ? MT.scenNames(r) : ['가온테크', '나래전자']; return { lead: nm[0], tgt: nm[1], theme: '', inDb: false, fresh: true }; } // 집중 연습은 판마다 다른 종목
    const pairs = day.truth.filter((t) => t.list.length >= 2), any = day.truth.length ? day.truth : null;
    const spare = (MT.scenNames ? MT.scenNames(r) : ['가온테크', '나래전자']);
    const two = round.id === 'pair' || round.id === 'pair-vi' || (round.id === 'vi' && round.variant === '대장VI') || round.variant === '두후보_먼저넘는쪽'; // 1·2등주 두 종목 판
    const g = (two || round.id === 'leader') ? (pairs.length ? r.pick(pairs) : null) : any ? r.pick(any) : null;
    if (round.id === 'tempt') { // 함정: 기준 밖 종목 (손절 재진입은 그 종목)
      const out = day.db.filter((x) => !MT.day.passes(x) && x.theme !== '개별' && !/대형주/.test(x.theme));
      const x = round.forName ? { name: round.forName, theme: round.forTheme || '' } : out.length ? r.pick(out) : { name: spare[1], theme: '' };
      return { lead: x.name, tgt: x.name, theme: x.theme, inDb: false };
    }
    if (!g) return { lead: spare[0], tgt: spare[1], theme: '새', inDb: false, fresh: true };
    const lead = g.list[0], second = g.list[1] || g.list[0];
    if (round.id === 'pair' && round.variant === '동시상한가_3등주유혹') { const third = g.list[2] ? g.list[2].name : (spare[1] !== second.name ? spare[1] : spare[0]); return { lead: second.name, tgt: third, theme: g.theme, inDb: false, rank: 3 }; }
    if (two && lead.name === second.name) return { lead: spare[0], tgt: spare[1], theme: g.theme, inDb: false, fresh: true }; // 한 종목 테마면 두 이름을 새로
    if (two) return { lead: lead.name, tgt: second.name, theme: g.theme, inDb: true, rank: 2 };
    if (round.id === 'leader') return { lead: second.name, tgt: lead.name, theme: g.theme, inDb: true, rank: 1 };
    if (round.id === 'sangtta' || round.id === 'openbet') return { lead: lead.name, tgt: lead.name, theme: g.theme, inDb: true, rank: 1 };
    const x = r.pick(g.list);
    return { lead: lead.name, tgt: x.name, theme: g.theme, inDb: true, rank: g.list.indexOf(x) + 1 };
  };

  // 대본 속 글자 바꾸기 (함수는 그대로)
  function deepRep(o, map, seen) {
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o);
    Object.keys(o).forEach((k) => {
      const v = o[k];
      if (typeof v === 'string') { let s = v; map.forEach(([a, b]) => { if (a && a !== b) s = s.split(a).join(b); }); o[k] = s; }
      else if (v && typeof v === 'object') deepRep(v, map, seen);
    });
  }
  // 대본 만들기 + 이름 바꾸기 → { built, names }
  D.buildRound = function (day, round) {
    const scen = MT.scenarioById(round.id);
    const built = scen.build(round.seed, round.variant || undefined);
    if (day.vary === 'live') MT.liveApply(built, round.seed); else if (day.vary) MT.varyApply(built, round.seed, day.vary); // 없으면 v29 이전 기록: 그때 모습 그대로
    const n = D.namesFor(day, round);
    const st = built.spec.stocks, map = [];
    if (st.lead && st.tgt) { map.push([st.lead.name, '\u0001L'], [st.tgt.name, '\u0001T']); map.push(['\u0001L', n.lead], ['\u0001T', n.tgt]); }
    else if (st.tgt && round.id !== 'nakju') map.push([st.tgt.name, n.tgt]);
    if (map.length) deepRep(built, map, new Set());
    return { built: built, names: n };
  };

  // ---------- 점수 ----------
  // ① DB: 고르기(통과 종목을 맞게) 10 + 서열(그룹마다 1·2·3등 순서) 10
  D.scoreDB = function (rows, picked, order) {
    const truth = D.truthGroups(rows), pass = rows.filter(D.passes).map((x) => x.name);
    const hit = picked.filter((n) => pass.includes(n)).length, wrong = picked.length - hit, miss = pass.length - hit;
    const pickS = pass.length ? Math.max(0, Math.round(10 * (hit - wrong * 0.5) / pass.length)) : (picked.length ? Math.max(0, 10 - picked.length * 4) : 10);
    let ok = 0, all = 0;
    truth.forEach((t) => { if (t.list.length < 2) return; const mine = order[t.theme] || []; t.list.forEach((x, i) => { all++; if (mine[i] === x.name) ok++; }); });
    const rankS = all ? Math.round(10 * ok / all) : 10;
    return { pick: pickS, rank: rankS, total: pickS + rankS, hit: hit, wrong: wrong, miss: miss, okRank: ok, allRank: all };
  };
  // 시황 20 = 전날 장세 8 + 아침 장세 6 + 비중 3 + 금지 3
  D.scoreClose = (bi, a) => (a === bi ? 8 : 0);
  D.scoreMarket = (ri, a) => { const o = { regime: a.regime === ri ? 6 : 0, size: a.size === ri ? 3 : 0, ban: a.ban === ri ? 3 : 0 }; o.total = o.regime + o.size + o.ban; return o; };
  // ③ 판 하나: 기법 25 · 비중 15 · 매매 60 (보유 판은 매매 100)
  D.scoreRound = function (day, round, pick, res) {
    const tech = D.techOf(round.id, round.variant);
    const trade = res ? res.score : 0;
    if (!tech) return { tech: null, size: null, trade: trade, total: trade };
    const t = pick && pick.tech === tech ? 25 : 0;
    const wDown = D.isDown(day, round.at);
    const s = pick && D.sizeOk(day.ri, tech, wDown).includes(pick.size) ? 15 : 0;
    return { tech: t, size: s, trade: trade, total: t + s + Math.round(trade * 0.6) };
  };
  // 판 손익(가상, 원): 고른 비중 × 1,000만 원 기준. '안 함'을 고르고 샀으면 소액으로 친다
  D.BASE = 1e7;
  D.roundWon = (pnlPct, pick, bought) => { if (!bought) return 0; const w = pick ? D.W[pick.size] || 0.2 : 0.6; return Math.round(pnlPct / 100 * (w || 0.2) * D.BASE); };
  // 하루 합계 (100): DB 20 · 시황 20 · 장중 40 · 규칙 10 · 종가 10
  D.total = function (st) {
    const rs = st.results.filter((x) => !x.skipped);
    const inDay = rs.length ? rs.reduce((a, x) => a + x.score.total, 0) / rs.length : 0;
    const rule = Math.max(0, 10 - st.violations.length * 5 - D.cardMiss(st) * D.CARD_MISS);
    const close = st.close ? (st.close.skipped ? 10 : Math.round(st.close.score.total / 10)) : 10;
    const parts = { db: st.db ? st.db.total : 0, market: (st.closeMk ? st.closeMk.total : 0) + (st.market ? st.market.total : 0), trade: Math.round(inDay * 0.4), rule: rule, close: close };
    parts.sum = parts.db + parts.market + parts.trade + parts.rule + parts.close;
    return parts;
  };
  // 가장 약한 고리 → 다음에 할 훈련
  D.weakest = function (st) {
    const p = D.total(st);
    const rate = [['db', p.db / 20], ['market', p.market / 20], ['trade', p.trade / 40], ['rule', p.rule / 10], ['close', p.close / 10]].sort((a, b) => a[1] - b[1]);
    const k = rate[0][0];
    const badRound = st.results.filter((x) => !x.skipped).sort((a, b) => a.score.total - b.score.total)[0];
    const go = {
      db: ['전날 DB 고르기·서열', '#learn/L4', '레슨 L4 DB 루틴 다시 보기'],
      market: ['장 전 시황 판단', '#c/home', '공통 과정 시황 훈련'],
      trade: ['장중 매매', badRound ? '#train/' + badRound.id + '/practice' : '#train/by/skill', badRound ? '가장 낮았던 판의 훈련 (' + (MT.scenarioById(badRound.id) || {}).title + ')' : '훈련 목록'],
      rule: st.violations.length ? ['하루 규칙 (손절 뒤 멈춤 · 재진입 금지 · 점심 금지)', '#train/tempt/practice', '유혹 견디기 훈련'] : ['오늘 일정 · 돌발 상황 대처', '#c/train/scene/c-event', '일정 대응 훈련'],
      close: st.day.close.id === 'strike' ? ['마감 전 보유 종목 정리', '#train/strike/practice', '보유 종목 관리 훈련'] : ['종가 베팅', '#train/jongga/practice', '종가 베팅 훈련'],
    }[k];
    return { key: k, rate: rate[0][1], name: go[0], href: go[1], label: go[2] };
  };

  // ---------- 저장: 'day-run' (하루 요약만, 최근 30일. 복기 통째는 day-log.js) + 'day-draft' (이어하기 임시 저장) ----------
  const KEY = 'day-run', DRAFT = 'day-draft';
  D.REFLECT_TAGS = ['#원칙준수', '#관점혼합(돌파→물림스윙)', '#비중원칙붕괴', '#예측매수', '#늦은손절', '#뇌동추격'];
  D.CHECK10 = [
    '① 남에게 3줄 논리로 설명할 수 있는가?',
    '② 호가 유동성: 1회 베팅 ≤ 매수 1~5호가 합계 × 30~50%인가?',
    '③ 비율(%) 주문이 아닌 고정 금액 주문인가?',
    '④ 진입 전 객관적 손절가(−1~−2%)와 익절가를 정했는가?',
    '⑤ 지금 시간이 09:00~09:03 / 11:30~13:00 금지 구간이 아닌가?',
  ];
  D.load = () => { const g = Object.assign({ level: 1, rec: 1, days: [], tech: {}, codex: {}, reflect: {} }, MT.store.get(KEY, {})); if (!Array.isArray(g.days)) g.days = []; ['tech', 'codex', 'reflect'].forEach((k) => { if (!g[k] || typeof g[k] !== 'object') g[k] = {}; }); return g; };
  D.save = (g) => MT.store.set(KEY, g);
  D.loadDraft = () => MT.store.get(DRAFT, null);
  D.saveDraft = (d) => MT.store.set(DRAFT, d);
  D.clearDraft = () => MT.store.set(DRAFT, null);
  // 회고 태그: 하루에 하나. prev(그 하루에 먼저 고른 태그)는 1 빼고 새 태그를 1 더한다 (바꿔도 중복 집계 없음)
  D.saveReflect = function (tag, prev) { const g = D.load(); g.reflect = g.reflect || {}; if (prev === tag) return g; if (prev && g.reflect[prev]) g.reflect[prev] = Math.max(0, g.reflect[prev] - 1); g.reflect[tag] = (g.reflect[tag] || 0) + 1; D.save(g); return g; };
  D.record = function (st) {
    const g = D.load(), p = D.total(st), at = Date.now();
    if (st.day.picked) { learn(g, st); D.save(g); return { g: g, up: false, at: at }; } // 장세를 골라서 한 날: 답을 알고 하므로 하루 기록·통과에는 넣지 않음
    g.days.push({ at: at, seed: st.day.seed, lv: st.day.lv, ri: st.day.ri, parts: p, won: st.won, stopped: !!st.stopped, weak: D.weakest(st).key });
    g.days = MT.trimKeepBest(g.days, 30, (d) => d.lv, (d) => d.parts && d.parts.sum); // 단계마다 최고 기록은 남김 (커리큘럼 통과)
    learn(g, st);
    // 단계는 늘 아무거나 고를 수 있다. 80점을 넘기면 다음 단계를 추천
    let up = false;
    if (p.sum >= 80 && st.day.lv >= (g.rec || 1) && st.day.lv < 3) { g.rec = st.day.lv + 1; g.level = g.rec; up = true; }
    D.save(g);
    return { g: g, up: up, at: at };
  };
  // 기법 알아보기 · 상황 도감 (하루와 집중 연습 모두)
  function learn(g, st) {
    g.tech = g.tech || {}; g.codex = g.codex || {};
    st.results.filter((x) => !x.skipped).forEach((x) => {
      if (x.tech && x.pick) { const t = g.tech[x.tech] = g.tech[x.tech] || { n: 0, ok: 0, n3: 0, ok3: 0 }; const ok = x.pick.tech === x.tech ? 1 : 0; t.n++; t.ok += ok; if (st.day.lv === 3) { t.n3++; t.ok3 += ok; } }
      const k = x.id + ':' + x.variant, c = g.codex[k] = g.codex[k] || { seen: 0, best: 0 }; c.seen++; c.best = Math.max(c.best, x.score.total);
    });
    if (st.close && !st.close.skipped && st.close.score) { const k = st.day.close.id + ':' + st.close.variant, c = g.codex[k] = g.codex[k] || { seen: 0, best: 0 }; c.seen++; c.best = Math.max(c.best, st.close.score.total); }
    (st.cards || []).forEach((x) => { const k = D.codexKey(x.id), c = g.codex[k] = g.codex[k] || { seen: 0, best: 0 }; c.seen++; c.best = Math.max(c.best, x.ok ? 100 : 0); });
  }
  // 집중 연습 기록: 하루 점수(30일 목록)에는 넣지 않고 기법·도감만
  // 기법마다 최근 20회 보관 (6기법 × 20 = 최대 120건, 한 건 약 80바이트). avg = 5판 평균 점수 → 추이 그래프(day-trend.js)
  D.MAX_DRILL_PER_TECH = 20;
  D.drillScore = (x) => (!x ? 0 : typeof x.avg === 'number' ? x.avg : x.n ? Math.round(x.ok / x.n * 100) : 0); // 예전 기록은 알아보기 정답률
  D.recordDrill = function (st) {
    const g = D.load(); learn(g, st);
    const rs = st.results.filter((x) => !x.skipped), tech = st.day.drill;
    const rec = { at: Date.now(), tech: tech, lv: st.day.lv, ok: st.results.filter((x) => x.pick && x.pick.tech === x.tech).length, n: st.results.filter((x) => x.pick).length,
      avg: rs.length ? Math.round(rs.reduce((a, x) => a + x.score.total, 0) / rs.length) : 0 };
    const all = (g.drills || []).concat([rec]);
    let extra = all.filter((x) => x.tech === tech).length - D.MAX_DRILL_PER_TECH;
    g.drills = all.filter((x) => !(x.tech === tech && extra-- > 0)); // 이 기법의 가장 오래된 것부터 뺌, 다른 기법은 그대로
    D.save(g); return g;
  };
  // 가장 약한 기법 (시도 2번 넘은 것 중 정답률이 가장 낮은 것, 없으면 가장 덜 해 본 것)
  D.weakTech = function (g) {
    const T = g.tech || {}, list = D.TECH.map((t) => t[0]);
    const tried = list.filter((k) => T[k] && T[k].n >= 2).sort((a, b) => T[a].ok / T[a].n - T[b].ok / T[b].n);
    if (tried.length && T[tried[0]].ok / T[tried[0]].n < 0.9) return tried[0];
    return list.slice().sort((a, b) => ((T[a] || {}).n || 0) - ((T[b] || {}).n || 0))[0];
  };
  D.newState = (day) => ({ day: day, closeMk: null, db: null, mine: null, market: null, results: [], close: null, cards: [], violations: [], losses: 0, stopped: false, won: 0, peakWon: 0, hints: 0 });
})(typeof window !== 'undefined' ? window : globalThis);
