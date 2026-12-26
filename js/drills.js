/* 계산·판단 문제를 매번 새로 만든다. drill(rng) → { q, opts, a, why, tag } */
(function (root) {
  const MT = root.MT;

  function won(x) { // 원 → "1억 2,000만 원" / "3,500만 원"
    const man = x / 1e4, u = man >= 1000 ? 100 : man >= 100 ? 10 : 1; // 큰돈은 100만 단위로 반올림, 작은 돈은 그대로 (50만 → 100만이 되지 않게)
    const t = Math.round(man / u) * u, e = Math.floor(t / 1e4), m = t - e * 1e4;
    if (e && m) return e + '억 ' + MT.fmt(m) + '만 원';
    if (e) return e + '억 원';
    return MT.fmt(m) + '만 원';
  }
  const shuffleWith = MT.mixOpts;

  const TIMELINE = [
    [8 * 60, 8 * 60 + 40, '미국 증시·뉴스 확인, 전날 DB 복습, NXT 프리마켓 확인'],
    [8 * 60 + 58, 8 * 60 + 59, '허수가 빠진 진짜 예상체결 확인'],
    [9 * 60, 9 * 60 + 2, '관측 (초보는 추격 매수 금지)'],
    [9 * 60 + 3, 10 * 60 + 29, '골든타임: 짝꿍·돌파·상따·낙주 집중'],
    [10 * 60 + 30, 11 * 60 + 29, '주도주 눌림 재돌파·새 속보만 골라서'],
    [11 * 60 + 30, 12 * 60 + 59, '매매 금지: 식사·산책·오전 녹화 점검'],
    [14 * 60 + 30, 15 * 60 + 18, '종가 베팅 분할 진입'],
    [15 * 60 + 30, 19 * 60 + 59, 'DB 정리·녹화 복기·수익금 출금'],
  ];

  MT.drills = {
    safeBet(r) {
      const p = MT.roundTick(r.int(1200, 18000));
      let total = 0; const parts = [];
      for (let i = 0; i < 5; i++) { const q = r.int(8, 60) * 1000; parts.push(MT.fmt(q)); total += q * MT.upTicks(p, -i); }
      const lo = total * 0.3, hi = total * 0.5;
      const right = won(lo) + ' ~ ' + won(hi);
      const w = [won(total * 0.9) + ' ~ ' + won(total), won(total * 0.05) + ' ~ ' + won(total * 0.1), won(total * 1.5) + ' ~ ' + won(total * 2)];
      const s = shuffleWith(r, right, w);
      return { tag: 'L2', kind: '안전 베팅 한도', q: '현재가 ' + MT.fmt(p) + '원. 매수 1~5호가 잔량이 ' + parts.join(' / ') + '주입니다. 1회 최대 안전 베팅 한도는? (합계 금액 ≈ ' + won(total) + ')', opts: s.opts, a: s.a,
        why: '매수 1~5호가 합계 ' + won(total) + ' × 0.3~0.5 = ' + right + '. 1호가가 얇은 중소형 2등주라면 3,000만 원 이하로 더 줄입니다.' };
    },
    progRatio(r) {
      const val = r.int(3, 15) * 100;
      const cats = ['5% 이하 · 영향 미미', '10% 이상 · 의미 있는 유입', '15% 이상 · 강한 주도 수급', '20% 이상 · 압도적 매집'];
      const pick = r.int(0, 3);
      const ratio = [r.range(1, 4.5), r.range(10.5, 14), r.range(15.5, 19), r.range(21, 30)][pick];
      const prog = Math.round(val * ratio / 100);
      const real = prog / val * 100;
      const a = real < 5 ? 0 : real < 15 ? 1 : real < 20 ? 2 : 3;
      return { tag: 'L3', kind: '프로그램 강도', q: '당일 거래대금 ' + val + '억 원, 프로그램 순매수 ' + prog + '억 원. 수급 강도는?', opts: cats, a: a,
        why: prog + ' ÷ ' + val + ' × 100 = ' + real.toFixed(1) + '% → ' + cats[a] + '.' };
    },
    ev(r) {
      const wr = r.int(3, 7) * 10, win = r.int(15, 60) / 10, loss = r.int(5, 20) / 10;
      const e = wr / 100 * win - (1 - wr / 100) * loss;
      const f = (x) => (x >= 0 ? '+' : '') + x.toFixed(2) + '%';
      const s = shuffleWith(r, f(e), [f(wr / 100 * win), f(e + loss), f(win - loss), f(-e)]);
      return { tag: 'L7', kind: '기대값', q: '승률 ' + wr + '%, 평균 익절 +' + win.toFixed(1) + '%, 평균 손절 -' + loss.toFixed(1) + '%. 1회 기대값은?', opts: s.opts, a: s.a,
        why: wr / 100 + ' × ' + win.toFixed(1) + ' − ' + (1 - wr / 100).toFixed(1) + ' × ' + loss.toFixed(1) + ' = ' + f(e) + (e > 0 ? '. 플러스면 반복할 가치가 있는 싸움입니다.' : '. 마이너스면 하지 않는 싸움입니다.') };
    },
    askBid(r) {
      const bid = r.int(10, 40) * 10000;
      const k = r.pick([0.6, 1.5, 2.4, 2.8, 4.5]);
      const ask = Math.round(bid * k / 1000) * 1000;
      const ratio = ask / bid;
      const cats = ['2:1~3:1 — 오르기 좋은 모양', '매수 잔량이 더 두꺼움 — 오히려 빠지기 쉬움', '1~2배 — 애매함, 더 지켜봄', '3.5배 이상 — 매도벽이 무거움'];
      const a = ratio < 1 ? 1 : ratio < 2 ? 2 : ratio <= 3.2 ? 0 : 3;
      return { tag: 'L2', kind: '호가 비율', q: '총매도 잔량 ' + MT.fmt(ask) + '주, 총매수 잔량 ' + MT.fmt(bid) + '주. 어떻게 봅니까?', opts: cats, a: a,
        why: '비율 ' + ratio.toFixed(1) + ' : 1. 건강한 상승 호가는 총매도 : 총매수 = 2:1~3:1입니다.' };
    },
    tickValue(r) {
      const p = MT.roundTick(r.pick([r.int(1500, 1990), r.int(2000, 2400), r.int(4000, 4990), r.int(5000, 6000), r.int(9000, 9990), r.int(10000, 12000)]));
      const t = MT.tickSize(p); const v = t / p * 100;
      const f = (x) => x.toFixed(2) + '%';
      const s = shuffleWith(r, f(v), [f(v * 5), f(v / 5), f(v * 2), f(v / 2)]);
      return { tag: 'L2', kind: '1틱 가치', q: MT.fmt(p) + '원 종목의 호가 1틱은 ' + t + '원입니다. 1틱의 가치(%)는?', opts: s.opts, a: s.a,
        why: t + ' ÷ ' + MT.fmt(p) + ' × 100 = ' + f(v) + '. 세금·수수료(왕복 약 0.23%)를 넘기려면 약 ' + Math.ceil(0.23 / v) + '틱은 올라야 합니다. 1틱이 클수록 적은 틱으로 비용을 넘기지만, 잘못 사면 1틱 손실도 그만큼 큽니다.' };
    },
    timeAction(r) {
      const slot = r.pick(TIMELINE);
      const m = r.int(slot[0], slot[1]);
      const hh = String(Math.floor(m / 60)).padStart(2, '0'), mm = String(m % 60).padStart(2, '0');
      const others = TIMELINE.filter((x) => x !== slot).map((x) => x[2]);
      for (let i = others.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [others[i], others[j]] = [others[j], others[i]]; }
      const s = shuffleWith(r, slot[2], others.slice(0, 3));
      return { tag: 'L6', kind: '시간대', q: '지금 ' + hh + ':' + mm + '. 이 시간에 할 일은?', opts: s.opts, a: s.a, why: '하루 타임라인(6장)을 따릅니다.' };
    },
    jongbe(r) {
      // [글, 종류] — 나쁜 조건과 같은 종류의 좋은 조건은 함께 내지 않는다 (선물이 -1.3%이면서 안정일 수는 없음)
      const bad = [['장 후반 나스닥 선물 -1.3%', ['fut'], '미 선물 -1% 넘는 급락은 오버나잇을 포기하는 기준입니다.'], ['내일 새벽 FOMC 발표', ['event'], '큰 이벤트 전날은 오버나잇을 포기하는 기준입니다.'],
        ['엔비디아 실적 발표 전날', ['event'], '큰 이벤트 전날은 오버나잇을 포기하는 기준입니다.'], ['오늘 고가 대비 -3.5% 밀림, 프로그램이 대량 매도로 돌아섬', ['flow', 'high'], '고가에서 -3% 넘게 밀리고 수급이 꺾이면 종가 베팅 조건(고가 근처 마감 · 순매수)이 깨진 것입니다.']];
      const good = [['미국 선물 +0.2%로 안정', 'fut'], ['52주 신고가 5,500원, 오늘 고가 5,430원, 5,400원 근처 마감 예상', 'high'], ['외국인·기관·프로그램 동반 순매수 (거래대금 대비 13%)', 'flow'], ['내일도 이어질 정책 뉴스', 'news']];
      const isBad = r() < 0.5, b = isBad ? r.pick(bad) : null;
      const g = good.filter((x) => !b || !b[1].includes(x[1])), conds = [];
      while (conds.length < (isBad ? 2 : 3)) conds.push(g.splice(r.int(0, g.length - 1), 1)[0]);
      if (b) conds.splice(r.int(0, 2), 0, b);
      const opts = ['진입 (14:55~15:18, 1~3종목 분할)', '오버나잇 포기 · 현금 관망'];
      return { tag: 'L11', kind: '종가 베팅 판단', q: '14:58. 후보 종목 상황: ' + conds.map((c) => c[0]).join(' / ') + '. 어떻게 합니까?', opts: opts, a: isBad ? 1 : 0,
        why: b ? '"' + b[0] + '" — ' + b[2] + ' 나머지가 좋아도 쉽니다.' : '보이는 세 가지가 모두 조건에 맞고, 포기 기준에 걸리는 것이 없습니다. 다음 날 갭상승 50% 익절, 시가 이탈 시 전량 청산.' };
    },
    methodPick(r) {
      const cases = [
        ['밤사이 미국 급락, 대형 초주도주가 5분 만에 -20% 수직 투매, 개별 악재 없음', '낙주 매매 (비중 15~20%)'],
        ['09:12, 원전 테마 3종목 동반 급등, 1등주가 상한가에 직행', '짝꿍 매매'],
        ['09:20, 세계급 재료로 시세 초입 첫 상한가를 향해 +27%를 뚫는 중', '상따 매매'],
        ['09:40, 신선한 속보 + 일봉 52주 신고가, 10,000원 매도벽이 빠르게 소진', '돌파 매매'],
        ['14:50, 미국 선물 안정, 외인·기관·프로그램 순매수, 52주 신고가 1.5% 아래에서 고가 마감 예상', '종가 베팅'],
        ['롤러코스터 장세, 밤사이 위험이 커서 오버나잇이 부담', '시가 베팅 모드'],
        ['12:10, 거래대금이 바닥인데 얇은 잡주가 갑자기 튄다', '매매 금지 (점심시간)'],
      ];
      const c = r.pick(cases);
      const s = shuffleWith(r, c[1], cases.filter((x) => x !== c).map((x) => x[1]).sort(() => r() - 0.5).slice(0, 3));
      return { tag: 'L12', kind: '기법 고르기', q: c[0] + '. 알맞은 선택은?', opts: s.opts, a: s.a, why: '15장 의사결정 트리를 따릅니다.' };
    },
    fee(r) {
      const turn = r.pick([50, 100, 200, 300, 500]);
      const diff = turn * 1e8 * 0.0001;
      const s = shuffleWith(r, won(diff), [won(diff * 10), won(diff / 10), won(diff * 2)]);
      return { tag: 'L13', kind: '수수료', q: '한 달에 ' + turn + '억 원을 회전합니다. 수수료율 0.01% 차이는 한 달에 얼마?', opts: s.opts, a: s.a,
        why: turn + '억 × 0.01% = ' + won(diff) + '. 1년이면 ' + won(diff * 12) + '. 우대 수수료를 꼭 확인합니다.' };
    },
  };
  MT.drillNames = { safeBet: '안전 베팅 한도', progRatio: '프로그램 강도', ev: '기대값', askBid: '호가 비율', tickValue: '1틱 가치', timeAction: '시간대 행동', jongbe: '종가 베팅 판단', methodPick: '기법 고르기', fee: '수수료' };
  MT.wonText = won;
})(typeof window !== 'undefined' ? window : globalThis);
