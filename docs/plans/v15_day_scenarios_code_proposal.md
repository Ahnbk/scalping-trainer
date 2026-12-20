# v15 코드 제안: `scen-day-extra3.js` 및 연결·시험 코드

> 기준 문서: [v15_day_scenarios_plan.md](file:///C:/DATA/cording/scalping-trainer/docs/plans/v15_day_scenarios_plan.md)  
> 규칙: `score.js` · `engine.js` 무수정, `scen-day-extra3.js` 700줄 이하, `D.CARD` 기법명 무누출, `ri 3` 종가 전부 `checks.noEntry: true`.

---

## 1. `js/sim/scen-day-extra3.js` 초안 코드

아래 초안은:
- **완전한 구현 코드 3종**:
  1. `breakout:대형주_프로그램변곡돌파` (`ri 3` 수익 — `wall` 소화 + 프로그램 변곡 + 분할 익절 + 프로그램 ▼ 청산)
  2. `nakju:완만하락_수직투매아님함정` (`ri 4` 관망 — 형님주 카드 2개 + 완만 계단식 하락 `noEntry`)
  3. `jongga:FOMC_이벤트전날_오버나잇포기` (`ri 3` 종가 관망 — 52주 신고가 점선 + 동시호가 + 익일 갭하락 `noEntry`)
- **나머지 16종**: 같은 `extend()` 구조와 공용 헬퍼(`cfg` 테이블)를 쓰는 간결한 구현 요점으로 제시한다. 실제 파일 작성 시 전체 550~630줄로 700줄 한도 안에 들어온다.

```js
/* 하루 실전 확장 상황 3차 19종 — 얇은 장세(ri 3·4·5) 보강 (docs/plans/v15_day_scenarios_plan.md).
   scen-day-extra2.js와 같은 extend() 방식으로 기존 대본에 상황만 더한다 (score.js · engine.js 무수정).
   숫자 기준(거래대금 500억·프로그램 10~15%·벽 70% 등)은 흔히 쓰는 원칙 기준이며 정해진 법규 수치가 아니다.
   제도 수치: 정적 VI = 시가 ±10% · 2분 단일가 · 장 마감 동시호가 15:20~15:30 (KRX). */
(function (root) {
  const MT = root.MT;
  function extend(id, addVariants, infoMap, builder) {
    const sc = MT.scenarioById(id);
    if (!sc) return;
    const orig = sc.build.bind(sc);
    addVariants.forEach((v) => { if (sc.variants.indexOf(v) < 0) sc.variants.push(v); });
    if (MT.variantInfo && infoMap) MT.variantInfo[id] = Object.assign(MT.variantInfo[id] || {}, infoMap);
    sc.build = function (seed, v) {
      const r = MT.rng(seed);
      const picked = MT.pickVariant(r, sc.variants, v);
      if (addVariants.indexOf(picked) >= 0) return builder(seed, picked, r, sc);
      return orig(seed, picked);
    };
  }
  const NO_BUY = '사지 않고 끝까지 지켜봅니다.';
  const WATCH = '지켜보십시오.';

  // =========================================================================
  // [완전한 코드 1] breakout: 대형주_프로그램변곡돌파 (ri 3 · 수익)
  //   + 급락장_역추세돌파함정 (ri 4 · 관망), 고갈장_09시대_단독수급소액돌파 (ri 5 · 수익),
  //     고갈장_허수벽_윗꼬리함정 (ri 5 · 관망)
  // =========================================================================
  extend('breakout', [
    '대형주_프로그램변곡돌파',
    '급락장_역추세돌파함정',
    '고갈장_09시대_단독수급소액돌파',
    '고갈장_허수벽_윗꼬리함정',
  ], {
    '대형주_프로그램변곡돌파': ['수익', '변동성장 잡주 대신 대형주 프로그램 매수 변곡 + 50,000원 벽 돌파 소액 진입 → +1.2% 절반 → 프로그램 ▼ 정리'],
    '급락장_역추세돌파함정': ['관망', '지수 -2%대 패닉장 개별주 10,000원 돌파 시늉 → 후속 매수 부재로 즉시 재이탈 급락'],
    '고갈장_09시대_단독수급소액돌파': ['수익', '고갈장 09시대 단독 수주·프로그램 유입 종목 10,000원 벽 소화 소액 진입 → 짧게 +1.5% 절반 → 프로그램 ▼ 정리'],
    '고갈장_허수벽_윗꼬리함정': ['관망', '10:15 고갈장 190억 종목 체결 없는 매도벽 취소·허수 받침 → 윗꼬리 급락'],
  }, (seed, v, r) => {
    const [, n2] = MT.scenNames(r);

    // --- 완전한 구현: 대형주_프로그램변곡돌파 (ri 3) ---
    if (v === '대형주_프로그램변곡돌파') {
      const prev = 49800, open = 50000;
      const P = (px) => (px / prev - 1) * 100;
      const st = {
        name: n2, role: '대형 주도주', prev: prev, startPct: P(49400), openPx: open,
        liqEok: 16, valueStart: 2800, progStart: -180, progQty: 300,
        segs: [
          { from: 0, to: 10, pct: P(49850), tempo: 6, buy: 0.62, size: 0.25, prog: 5, wall: { price: 50000, shares: 120000, eatFrom: 99, eatTo: 99 }, noise: 0, status: '프로그램 매수 변곡 · 50,000원 접근', why: '아침 약세 뒤 외국인·기관 프로그램이 순매수로 방향을 틀며 시가 겸 50,000원 벽에 다가갑니다.' },
          { from: 10, to: 17, pct: P(49950), tempo: 14, buy: 0.9, size: 0.45, prog: 10, wall: { price: 50000, shares: 120000, eatFrom: 11, eatTo: 16.5, eatFrac: 0.82 }, noise: 0, status: '50,000원 벽 프로그램 긁기' },
          { from: 17, to: 48, pct: P(51150), tempo: 9, buy: 0.74, size: 0.35, prog: 7, noise: 0, status: '시가 · 라운드피겨 안착 상승' },
          { from: 48, to: 52, pct: P(51050), tempo: 6, buy: 0.34, size: 0.3, prog: -8, noise: 0, status: '프로그램 매도 전환' },
          { from: 52, to: 200, pct: P(50150), tempo: 9, buy: 0.2, size: 0.35, prog: -10, noise: 0 },
        ],
      };
      return {
        variantName: v,
        guides: [
          { t: 3, target: 'prog', sit: '09:32 변동성이 큰 거시 이벤트장입니다. 아침에 밀리던 대형주에 프로그램 순매수가 강하게 유입되며 시가 겸 50,000원 벽(12만 주)에 다가갑니다.', look: '대형주 프로그램 변곡 ▲와 50,000원 매도벽', hint: '프로그램 [0778] 증감 방향과 50,000원 매도 잔량을 함께 보십시오.', why: '변동성이 극심한 날은 얇은 잡주보다 대형주 프로그램 수급 변곡이 안전합니다. 아직 벽이 먹히기 전이니 기다립니다.', act: WATCH },
          { t: 15.5, target: 'book', wait: 'buy', sit: '50,000원 12만 주 벽이 붉은 체결과 프로그램 긁기로 70% 넘게 소화되었습니다!', look: '50,000원 벽 잔량 급감 + 프로그램 ▲', hint: '벽 잔량이 실제 체결로 빠르게 줄어드는지 확인해 보십시오.', why: '흔히 매도벽의 70% 이상이 실제 체결로 먹힐 때 진입합니다. 변동성장이라 소액으로 들어가고, 손절선은 50,000원 아래입니다.', act: '[매수]를 누르십시오.' },
          MT.halfGuide(1.2, ' 대형주 파동은 묵직하므로 +1.2%에서 절반을 먼저 챙깁니다.'),
          { t: 50, target: 'prog', wait: 'sellAll', sit: '프로그램 순매수가 매도로 돌아섰습니다.', look: '대형주 변곡 뒤 프로그램 증감 −', hint: '프로그램 [0778] 맨 위 줄 증감 방향을 보십시오.', why: '변곡을 밀던 수급이 빠지므로 남은 물량을 정리합니다.', act: '[전량 매도]를 누르십시오.' },
        ],
        checks: { entry: { from: 13, to: 19, lateTo: 24 }, partial: { gain: 1.0 }, exit: { at: 50, within: 5, early: true, label: '프로그램 매도 전환' } },
        spec: { duration: 72, clockStart: '09:32:00', clockScale: 1, trade: 'tgt', betWon: 2e7, stocks: { tgt: st } },
      };
    }

    // --- 요점 구현: 고갈장_09시대_단독수급소액돌파 (ri 5 · 수익) ---
    // prev: r.int(8600, 8800), wall: 10,000원 6만 주 (eatFrom: 11, eatTo: 15.5, eatFrac: 0.82),
    // valueStart: 580, progStart: 38, clockStart: '09:18:00', duration: 70
    // guides: t=3(09시대 단독 수급 확인 WATCH), t=14.5(wait:'buy'), halfGuide(1.5), t=48(wait:'sellAll' 프로그램 ▼)
    // checks: { entry: { from: 12, to: 18, lateTo: 23 }, partial: { gain: 1.5 }, exit: { at: 48, within: 5, early: true, label: '프로그램 매도 전환' } }

    // --- 요점 구현: 급락장_역추세돌파함정 (ri 4 · 관망) & 고갈장_허수벽_윗꼬리함정 (ri 5 · 관망) ---
    // 급락장_역추세돌파함정: clockStart '09:38:00', valueStart 340, 10,000원 5만 주 벽 12초 돌파 시늉(+10,120) → 16~24초 프로그램 -3.5 9,520원 급락. checks: { noEntry: true, ... }
    // 고갈장_허수벽_윗꼬리함정: clockStart '10:15:00', valueStart 190, 10,000원 벽 체결 없이 cancel(spoof) + 받침 취소 → 13~22초 9,620원 윗꼬리 급락. checks: { noEntry: true, ... }
  });

  // =========================================================================
  // [완전한 코드 2] nakju: 완만하락_수직투매아님함정 (ri 4 · 관망)
  //   ※ D.namesFor가 nakju에 대해 tgt='LG전자'를 쓰므로 st.name='LG전자' 유지
  // =========================================================================
  extend('nakju', ['완만하락_수직투매아님함정'], {
    '완만하락_수직투매아님함정': ['관망', '5분 -15~-20% 수직 투매가 아닌 20분 완만 계단식 하락(-11%) + 형님주 지속 매도 → 낙주 기준 미달 관망'],
  }, (seed, v, r) => {
    const fut = {
      name: '코스피200 선물', role: '형님주 · 보기', prev: 400, startPct: -1.8, liqEok: 50, display: 'summary',
      segs: [
        { from: 0, to: 28, pct: -2.4, tempo: 3, buy: 0.3, size: 1, noise: 0, status: '완만 하락 지속' },
        { from: 28, to: 200, pct: -3.1, tempo: 4, buy: 0.24, size: 1, noise: 0, status: '저점 이탈 · 하락 지속' },
      ],
    };
    const sam = {
      name: '삼성전자', role: '형님주 · 보기', prev: 70000, startPct: -2.1, liqEok: 80, display: 'summary', valueStart: 9200, progStart: -650,
      segs: [
        { from: 0, to: 28, pct: -2.8, tempo: 5, buy: 0.28, size: 1.8, prog: -8, noise: 0, status: '프로그램 지속 매도' },
        { from: 28, to: 200, pct: -3.8, tempo: 6, buy: 0.22, size: 2, prog: -12, noise: 0, status: '매도 확대 · 바닥 미확인' },
      ],
    };
    const st = {
      name: 'LG전자', role: '주문 종목', prev: r.int(95, 115) * 1000, startPct: -5.2, liqEok: 10, valueStart: 2900, progStart: -95, progQty: 300,
      segs: [
        { from: 0, to: 14, pct: -8.0, tempo: 5, buy: 0.32, size: 0.3, prog: -3, status: '계단식 완만 하락', why: '5분 수직 투매가 아니라 지속 매도에 쫄쫄 흘러내립니다.' },
        { from: 14, to: 26, pct: -11.2, tempo: 5, buy: 0.3, size: 0.3, prog: -3.5, status: '완만 하락 지속' },
        { from: 26, to: 33, pct: -9.8, tempo: 6, buy: 0.56, size: 0.25, prog: -1, status: '약한 반등 시늉', why: '바닥 신호 없이 잠시 숨 고르기를 할 뿐 프로그램은 여전히 매도입니다.' },
        { from: 33, to: 200, pct: -15.5, tempo: 8, buy: 0.2, size: 0.45, prog: -6, bidMul: 0.5, status: '추가 흘러내림' },
      ],
    };
    return {
      variantName: v,
      guides: [
        { t: 5, target: 'chart', sit: '09:20. 급락장 속에서 LG전자가 개장부터 20분 넘게 계단식으로 -8%→-11%까지 완만하게 흘러내립니다.', look: '완만 계단식 하락 차트와 형님주 지속 매도', hint: '낙주 기준(5분 안에 -15~-20% 수직 투매)과 지금 차트 기울기를 견줘 보십시오.', why: '낙주는 짧은 시간에 공포 투매가 수직으로 쏟아질 때만 반등 탄력이 나옵니다. 쫄쫄 흘러내리는 하락은 반발 매수보다 지속 매도가 우세합니다.', act: NO_BUY },
        { t: 29, target: 'lead', sit: '-11%에서 살짝 고개를 드는 척하지만 삼성전자와 선물은 여전히 매도 중입니다.', look: '형님주 카드 매도 지속과 프로그램 ▼', hint: '위쪽 형님주 카드 두 곳과 프로그램 증감을 확인해 보십시오.', why: '수직 투매 기준도, 형님주 바닥·프로그램 매수 전환도 채우지 못했습니다. 관망이 정답입니다.', act: NO_BUY },
        { t: 42, target: 'book', sit: '-15%대까지 더 흘러내렸습니다.', look: '완만 하락 뒤 추가 밀림', why: '기준에 못 미친 자리를 거른 것이 계좌를 지켰습니다.', act: NO_BUY },
      ],
      checks: {
        noEntry: true,
        noEntryOk: '5분 수직 투매가 아닌 완만 계단식 하락을 거르고 관망했습니다. 정답입니다.',
        noEntryBad: '수직 투매·형님주 바닥 조건이 없는 완만 하락 종목을 성급히 샀습니다.',
      },
      spec: { duration: 56, clockStart: '09:20:00', clockScale: 3, trade: 'tgt', betWon: 2e7, stocks: { fut: fut, sam: sam, tgt: st } },
    };
  });

  // =========================================================================
  // [완전한 코드 3] jongga: FOMC_이벤트전날_오버나잇포기 (ri 3 · 관망 · noEntry: true)
  //   + 장후반_선물급반전_종배포기 (ri 3 · 관망), 급락장_역배열패닉_현금관망 (ri 4 · 관망),
  //     급락장_헤지주_소액종배 (ri 4 · 수익), 고갈장_거래대금미달_종배포기 (ri 5 · 관망),
  //     고갈장_단독수급_동시호가이탈 (ri 5 · 손절)
  // =========================================================================
  extend('jongga', [
    'FOMC_이벤트전날_오버나잇포기',
    '장후반_선물급반전_종배포기',
    '급락장_역배열패닉_현금관망',
    '급락장_헤지주_소액종배',
    '고갈장_거래대금미달_종배포기',
    '고갈장_단독수급_동시호가이탈',
  ], {
    'FOMC_이벤트전날_오버나잇포기': ['관망', '차트·수급은 52주 신고가 기준 충족이지만 오늘 밤 대형 거시 이벤트(FOMC 등) 전날 → 오버나잇 포기'],
    '장후반_선물급반전_종배포기': ['관망', '14:56 강보합이던 미국 선물이 15시 직후 -1.1% 급반전 → 진입 포기 · 익일 갭하락 회피'],
    '급락장_역배열패닉_현금관망': ['관망', '지수 -2.5% 패닉 + 미 선물 약세 + 신고가 이탈 반등 시늉 → 위험 국면 현금 100% 관망'],
    '급락장_헤지주_소액종배': ['수익', '급락장 속 헤지 대장주 52주 신고가 근접 + 프로그램 16%↑ → 소액 분할 → 익일 갭 절반 · 시가 이탈 정리'],
    '고갈장_거래대금미달_종배포기': ['관망', '차트는 신고가 근처지만 거래대금 160억·프로그램 2% 미만 → 수급 미달 종배 포기'],
    '고갈장_단독수급_동시호가이탈': ['손절', '고갈장 단독 수급 소액 분할 후 15:23 얇은 동시호가 예상가 -3.5% 급락 → 15:30 전 정리'],
  }, (seed, v, r) => {
    const [n1] = MT.scenNames(r), prev = r.int(4900, 5100), high = MT.roundTick(prev * 1.085);

    // --- 완전한 구현: FOMC_이벤트전날_오버나잇포기 (ri 3 · noEntry: true) ---
    if (v === 'FOMC_이벤트전날_오버나잇포기') {
      const nas = {
        name: '나스닥100 선물', role: '미국 · 보기', prev: 21000, startPct: 0.2, liqEok: 50, display: 'summary',
        segs: [
          { from: 0, to: 44, pct: 0.25, tempo: 2, buy: 0.52, size: 1, noise: 0, status: '오늘 밤 FOMC 발표 대기' },
          { from: 44, to: 200, pct: -2.3, tempo: 2, buy: 0.3, size: 1, noise: 0, status: '밤사이 이벤트 충격 급락' },
        ],
      };
      const st = {
        name: n1, role: '주문 종목', prev: prev, startPct: 6.4, liqEok: 2.8, valueStart: 620, progStart: 78, progQty: 400,
        lines: [{ price: high, label: '52주 신고가', color: '#c77d00' }],
        segs: [
          { from: 0, to: 30, pct: 6.8, tempo: 5, buy: 0.64, size: 0.05, prog: 1.4, status: '52주 신고가 아래 고가권' },
          { from: 30, to: 44, auction: true, pct: 6.9, prog: 0.6, status: '동시호가 고가 마감' },
          { from: 44, to: 45, newDay: true, jump: true, pct: -4.8, auction: true, noise: 0, status: '다음 날 시초가 갭하락' },
          { from: 45, to: 200, pct: -5.6, tempo: 7, buy: 0.25, size: 0.06, prog: -2.5, noise: 0 },
        ],
      };
      return {
        variantName: v,
        guides: [
          { t: 4, target: 'lead', sit: '14:56. 종목은 52주 신고가 바로 아래(+6.7%)이고 프로그램 수급도 좋습니다. 하지만 오늘 밤 미국 FOMC 금리 결정이 예정돼 있습니다.', look: '위쪽 나스닥100 선물 카드 "오늘 밤 FOMC 발표 대기"', hint: '오버나잇 포기 3기준 중 "큰 이벤트 전날" 원칙을 떠올려 보십시오.', why: '차트와 수급이 완벽해 보여도 결과를 모르는 대형 거시 이벤트 전날은 오버나잇을 포기합니다. 밤사이 충격이 나오면 손절할 기회도 없이 갭하락을 맞습니다.', act: NO_BUY },
          { t: 45, target: 'chart', sit: '다음 날 09:00. 밤사이 이벤트 충격으로 -4.8% 갭하락 출발했습니다.', look: '이벤트 다음 날 갭하락 시초가', why: '거시 이벤트 전날 현금으로 쉰 판단이 정확했습니다. 이런 날은 다음 날 아침 방향을 보고 대응합니다.', act: NO_BUY },
        ],
        checks: {
          noEntry: true,
          noEntryOk: '대형 거시 이벤트(FOMC) 전날이라 오버나잇을 포기하고 현금 관망했습니다. 정답입니다.',
          noEntryBad: '오늘 밤 대형 거시 이벤트가 예정돼 있는데 종가 베팅으로 밤을 넘겼습니다.',
        },
        spec: {
          duration: 62, trade: 'tgt', betWon: 1.5e7, clockStart: '14:56:00',
          clock: [{ from: 0, at: '14:56:00', scale: 44 }, { from: 30, at: '15:20:00', scale: 42 }, { from: 44, at: '09:00:00', scale: 30, day: 1 }],
          stocks: { nas: nas, tgt: st },
        },
      };
    }

    // --- 요점 구현: 나머지 jongga 5종 ---
    // 1) 장후반_선물급반전_종배포기 (ri 3 · noEntry: true):
    //    nas: 0~8초 +0.5% 강보합 → 8~16초 -1.15% 급반전. st: +6.5% 유지 → 익일 -4.2% 갭하락.
    //    guides: t=13(선물 급반전 관망), t=45(익일 갭하락 확인). checks: { noEntry: true, ... }
    // 2) 급락장_역배열패닉_현금관망 (ri 4 · noEntry: true):
    //    nas: -1.25% 약세, st: startPct 2.5 (52주 신고가 대비 -5%↓), progStart -18 → 익일 -4.5% 갭하락. checks: { noEntry: true, ... }
    // 3) 고갈장_거래대금미달_종배포기 (ri 5 · noEntry: true):
    //    nas: +0.3% 안정, st: startPct 5.6 (신고가 근처), valueStart 160, progStart 3 (2% 미만) → 익일 -3.6% 갭하락. checks: { noEntry: true, ... }
    // 4) 급락장_헤지주_소액종배 (ri 4 · 수익 · betWon: 1e7):
    //    nas: -0.6%(-1% 미만), st: startPct 6.8 (신고가 -1.2%), valueStart 680, progStart 112 (16%↑).
    //    guides: t=8(1차 buy), t=20(2차 buy), t=45.5(익일 +4.8% sellHalf), when belowOpen(sellAll).
    //    checks: { entry: { from: 5, to: 30, lateTo: 45 }, split: { by: 30 }, partial: { gain: 3 }, exit: { when: 'belowOpen', after: 54, within: 3, label: '다음 날 시가 이탈' } }
    // 5) 고갈장_단독수급_동시호가이탈 (ri 5 · 손절 · betWon: 1e7):
    //    nas: +0.3%, st: startPct 6.5, valueStart 540, progStart 84 (15%↑). 30~38초 동시호가 +6.6% → 38~41초 15:23 예상가 +3.1%(-3.5% 급락) → 익일 -5.2% 갭하락.
    //    guides: t=8(buy), t=20(buy), t=40.5(sellAll), t=50.5(ifFlat 확인 / 보유 시 sellAll).
    //    checks: { entry: { from: 5, to: 30, lateTo: 35 }, split: { by: 30 }, exit: { at: 39.5, within: 6, label: '15:23 동시호가 -3% 훼손' } }
  });

  // =========================================================================
  // 요점 구현: rebreak 1종 (변동성장_짧은재돌파 · ri 3 · 수익)
  // =========================================================================
  // extend('rebreak', ['변동성장_짧은재돌파'], { ... }, (seed, v, r) => {
  //   clockStart: '10:05:00', duration: 72, prev: r.int(8500, 8800).
  //   0~8초: 10,000원 1차 돌파(10,090) → 8~20초: 10,030 지지 → 20~26초: 10,160 재돌파 → 26~48초: 10,360 → 48~52초: 프로그램 ▼.
  //   guides: t=14(지지 확인 WATCH), t=22(wait:'buy'), halfGuide(1.5), t=50(wait:'sellAll').
  //   checks: { entry: { from: 20, to: 26, lateTo: 31 }, partial: { gain: 1.5 }, exit: { at: 50, within: 5, early: true, label: '프로그램 매도 전환' } }
  // });

  // =========================================================================
  // 요점 구현: sangtta 1종 (거시이벤트_상따오버나잇함정 · ri 3 · 관망)
  // =========================================================================
  // extend('sangtta', ['거시이벤트_상따오버나잇함정'], { ... }, (seed, v, r) => {
  //   clockStart: '09:42:00', duration: 44, valueStart: 850, startPct: 27.2.
  //   0~12초: +29.8% 접근 → 12~19초: locked(lockEok 38→12, prog -1.8) → 19~25초: 상풀림 +22.5% 급락.
  //   guides: t=3(거시 이벤트장 상따 금지 WATCH/NO_BUY), t=22(상풀림 확인 NO_BUY).
  //   checks: { noEntry: true, noEntryOk: '...', noEntryBad: '...' }
  // });

  // =========================================================================
  // 요점 구현: strike 2종 (패닉장_반등실패_즉시청산 · ri 4 / 고갈장_체결침묵_본전정리 · ri 5)
  // =========================================================================
  // extend('strike', ['패닉장_반등실패_즉시청산', '고갈장_체결침묵_본전정리'], { ... }, (seed, v, r) => {
  //   1) 패닉장_반등실패_즉시청산: startPosition: true, clockStart: '09:42:00', stocks: { fut, sam, tgt }.
  //      0~18초: 반등 버팀 → 18~24초: fut -2.2%→-3.5%, sam -2.8%→-4.5% (prog -20), tgt 프로그램 ▼·bidMul 0.45 급락.
  //      guides: t=3(형님주 주시), t=21(wait:'sellAll'). checks: { exit: { at: 20, within: 5, early: true, label: '형님주 2차 저점 이탈' } }
  //   2) 고갈장_체결침묵_본전정리: startPosition: true, clockStart: '09:52:00', stocks: { tgt }.
  //      0~14초: +0.8% 정체 → 14~22초: tempo 1.2(체결 끊김), bidMul 0.4, prog -1.5 → 26초~: -2.8% 흘러내림.
  //      guides: t=4(체결 관찰), t=19(wait:'sellAll'). checks: { exit: { at: 18, within: 6, early: true, label: '고갈장 체결 침묵 정리' } }
  // });

  // =========================================================================
  // 요점 구현: tempt 4종 (공용 cfg 테이블 — 약 45줄)
  // =========================================================================
  // extend('tempt', ['거시속보_양방향휩쏘유혹', '이벤트전_예측선취매유혹', '급락장_싸보이는물타기유혹', '고갈장_10시이후_지루함뇌동유혹'], { ... }, (seed, v, r) => {
  //   const cfg = {
  //     거시속보_양방향휩쏘유혹: { ck: '10:25:00', sPct: 1.8, hi: 9.4, lo: 1.2, val: 420, liq: 1.8, ... },
  //     이벤트전_예측선취매유혹: { ck: '13:50:00', sPct: 3.6, hi: 5.8, lo: -2.4, val: 190, liq: 0.7, ... },
  //     급락장_싸보이는물타기유혹: { ck: '10:18:00', sPct: -13.5, hi: -11.8, lo: -19.2, val: 640, liq: 2.2, ... },
  //     고갈장_10시이후_지루함뇌동유혹: { ck: '10:45:00', sPct: 1.2, hi: 5.4, lo: 0.6, val: 150, liq: 0.5, ... },
  //   }[v];
  //   // checks: { noEntry: true, ... }
  // });

  // =========================================================================
  // MT.temptRule · MT.lookMarks · MT.thinkMap 등록
  // =========================================================================
  if (MT.temptRule) {
    Object.assign(MT.temptRule, {
      거시속보_양방향휩쏘유혹: 'n2',
      이벤트전_예측선취매유혹: 'n1',
      급락장_싸보이는물타기유혹: 'n3',
      고갈장_10시이후_지루함뇌동유혹: 'n8',
    });
  }
  const EXTRA3_MARKS = {
    '대형주 프로그램 변곡 ▲와 50,000원 매도벽': [[['prog:d5', '프로그램 매수 변곡 ▲'], ['book:wall', '50,000원 12만 주 벽']], 'wall'],
    '50,000원 벽 잔량 급감 + 프로그램 ▲': [[['book:wall', '50,000원 벽 급감'], ['prog:d5', '프로그램 ▲']], 'wall'],
    '대형주 변곡 뒤 프로그램 증감 −': [[['prog:d5', '프로그램 증감 −']], 'prog'],
    '완만 계단식 하락 차트와 형님주 지속 매도': [[['chart', '완만 계단식 하락'], ['cards:card-sam', '삼성전자 지속 매도']]],
    '형님주 카드 매도 지속과 프로그램 ▼': [[['cards:card-fut', '선물 하락 지속'], ['cards:card-sam', '삼성전자 매도 지속'], ['prog:d5', '프로그램 ▼']], 'prog'],
    '완만 하락 뒤 추가 밀림': [[['book:px', '추가 하락 등락률']]],
    '위쪽 나스닥100 선물 카드 "오늘 밤 FOMC 발표 대기"': [[['cards:card-nas', '오늘 밤 대형 이벤트 대기']]],
    '이벤트 다음 날 갭하락 시초가': [[['chart', '다음 날 갭하락']]],
    // ... 나머지 16종 look 키 동일 형식으로 추가
  };
  const EXTRA3_THINK = {
    '대형주 프로그램 변곡 ▲와 50,000원 매도벽': '변동성장 잡주 대신 대형주 프로그램 변곡을 본다 → 벽이 실제 체결로 먹힐 때까지 기다린다.',
    '50,000원 벽 잔량 급감 + 프로그램 ▲': '12만 주 벽이 70% 넘게 먹혔다 → 소액 진입, 손절은 50,000원 아래.',
    '완만 계단식 하락 차트와 형님주 지속 매도': '5분 -15~-20% 수직 투매가 아니라 쫄쫄 흘러내림이다 → 반등 탄력 없음 → 거른다.',
    '위쪽 나스닥100 선물 카드 "오늘 밤 FOMC 발표 대기"': '차트·수급이 좋아도 오늘 밤 대형 이벤트 전날이다 → 오버나잇 포기 기준 → 현금 마감.',
  };
  if (MT.lookMarks) Object.assign(MT.lookMarks, EXTRA3_MARKS);
  if (MT.thinkMap) {
    ['breakout', 'rebreak', 'sangtta', 'nakju', 'strike', 'tempt', 'jongga'].forEach((id) => {
      MT.thinkMap[id] = MT.thinkMap[id] || {};
      Object.keys(EXTRA3_MARKS).forEach((k) => {
        if (!MT.thinkMap[id][k]) MT.thinkMap[id][k] = EXTRA3_THINK[k] || (k + ' — 장세 기준과 견주어 확인한다.');
      });
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
```

---

## 2. `js/day/day-run.js` 추가 줄 (`NONE_VAR` · `D.POOL`)

### `NONE_VAR` (19행에 4개 키 추가)
```js
const NONE_VAR = {
  // ... 기존 9개 유지 ...
  'sangtta:거시이벤트_상따오버나잇함정': 1,
  'nakju:완만하락_수직투매아님함정': 1,
  'breakout:급락장_역추세돌파함정': 1,
  'breakout:고갈장_허수벽_윗꼬리함정': 1,
};
```

### `D.POOL[3]`, `D.POOL[4]`, `D.POOL[5]` (34~36행에 추가)
```js
// ri 3 (롤러코스터 · 거시 이벤트): main 13→16, trap 2→4, close 2→4
// main 추가:
['breakout', '대형주_프로그램변곡돌파'],
['rebreak', '변동성장_짧은재돌파'],
['sangtta', '거시이벤트_상따오버나잇함정'],
// trap 추가:
'거시속보_양방향휩쏘유혹', '이벤트전_예측선취매유혹',
// close 추가 (전부 noEntry: true):
'FOMC_이벤트전날_오버나잇포기', '장후반_선물급반전_종배포기',

// ri 4 (급락 · 투매 패닉): main 8→11, trap 3→4, close 3→5
// main 추가:
['nakju', '완만하락_수직투매아님함정'],
['breakout', '급락장_역추세돌파함정'],
['strike', '패닉장_반등실패_즉시청산'],
// trap 추가:
'급락장_싸보이는물타기유혹',
// close 추가:
'급락장_역배열패닉_현금관망', '급락장_헤지주_소액종배',

// ri 5 (거래대금 고갈 · 노잼): main 7→10, trap 4→5, close 3→5
// main 추가:
['breakout', '고갈장_09시대_단독수급소액돌파'],
['breakout', '고갈장_허수벽_윗꼬리함정'],
['strike', '고갈장_체결침묵_본전정리'],
// trap 추가:
'고갈장_10시이후_지루함뇌동유혹',
// close 추가:
'고갈장_거래대금미달_종배포기', '고갈장_단독수급_동시호가이탈',
```

---

## 3. `js/day/day-data.js` (`D.CARD`) 추가 줄

신호 카드에서 기법 이름(`짝꿍|돌파매매|상따|낙주|종가 베팅|시가 베팅`)을 절대 노출하지 않으면서 상황별 단서만 보여 준다.

```js
// breakout 분기 추가:
v === '대형주_프로그램변곡돌파'
  ? '09:32 변동성이 큰 장중, 아침 약세였던 대형주 ' + J(n.tgt, '이', '가') + ' 프로그램 매수 전환과 함께 시가 겸 50,000원 큰 매도 잔량에 다가갑니다.'
: v === '급락장_역추세돌파함정'
  ? '09:38 지수가 -2% 넘게 밀리는 가운데, 거래대금 340억 원짜리 ' + J(n.tgt, '이', '가') + ' 홀로 10,000원 매도 잔량을 두드립니다.'
: v === '고갈장_09시대_단독수급소액돌파'
  ? '09:18 시장은 조용하지만 단독 수주 재료가 붙은 ' + J(n.tgt, '이', '가') + ' 거래대금 580억·프로그램 순매수와 함께 10,000원 매도 잔량에 접근합니다.'
: v === '고갈장_허수벽_윗꼬리함정'
  ? '10:15 거래대금이 마른 장중, 190억 원짜리 ' + J(n.tgt, '이', '가') + ' 10,000원 매도 잔량 바로 아래까지 올라왔습니다.'

// rebreak 분기 추가:
v === '변동성장_짧은재돌파'
  ? '10:05 변동성이 큰 장중, ' + J(n.tgt, '이', '가') + ' 10,000원을 1차로 넘은 뒤 위에서 버티며 직전 고점을 다시 노립니다.'

// sangtta 분기 추가:
v === '거시이벤트_상따오버나잇함정'
  ? '09:42 큰 거시 이벤트로 출렁이는 날, ' + n.theme + ' 테마 ' + J(n.tgt, '이', '가') + ' +27%에서 상한가를 두드립니다.'

// nakju 분기 추가:
v === '완만하락_수직투매아님함정'
  ? '09:20 급락장 속에서 ' + n.tgt + '가 20분 넘게 계단식으로 완만하게 -11%까지 흘러내립니다. 삼성전자와 선물도 매도 중입니다.'

// strike 분기 추가:
v === '패닉장_반등실패_즉시청산'
  ? '09:42 급락장 반등으로 들고 있는 ' + J(n.tgt, '은', '는') + ' 버티는 듯하지만, 위쪽 코스피200 선물과 삼성전자가 다시 흔들립니다.'
: v === '고갈장_체결침묵_본전정리'
  ? '09:52 거래대금이 마른 장중, 소액 보유 중인 ' + J(n.tgt, '이', '가') + ' +0.8%에서 멈춰 체결이 뜸해집니다.'

// tempt 맵 추가:
거시속보_양방향휩쏘유혹: '10:25 관세 관련 속보 한 줄이 뜨며 ' + J(n.tgt, '이', '가') + ' 순식간에 +9%로 솟습니다.',
이벤트전_예측선취매유혹: '13:50 주요 거시 지표 발표 10분 전, 거래대금 190억 원짜리 ' + J(n.tgt, '이', '가') + ' +5%로 꿈틀거립니다.',
급락장_싸보이는물타기유혹: '10:18 급락장 속에서 익숙한 ' + J(n.tgt, '이', '가') + ' -13%대까지 내려오자 살짝 고개를 듭니다.',
고갈장_10시이후_지루함뇌동유혹: '10:45 거래대금이 마른 오전 후반, 150억 원짜리 ' + J(n.tgt, '이', '가') + ' 갑자기 +5%로 튑니다.',

// jongga 분기 추가:
v === 'FOMC_이벤트전날_오버나잇포기'
  ? '14:56 ' + J(n.tgt, '이', '가') + ' 52주 신고가 바로 아래(+6.7%)에서 버팁니다. 오늘 밤 FOMC 금리 결정이 예정돼 있습니다.'
: v === '장후반_선물급반전_종배포기'
  ? '14:56 ' + J(n.tgt, '이', '가') + ' 52주 신고가 아래 고가권입니다. 위쪽 나스닥100 선물의 장 후반 움직임을 지켜봅니다.'
: v === '급락장_역배열패닉_현금관망'
  ? '14:56 지수가 -2.5% 밀린 날, ' + J(n.tgt, '이', '가') + ' 오후에 +2.5% 반등하지만 52주 신고가와 거리가 멉니다.'
: v === '급락장_헤지주_소액종배'
  ? '14:56 지수 급락 속에서도 헤지 대장주 ' + n.tgt + '만 52주 신고가 바로 아래 + 프로그램 16% 순매수로 버팁니다.'
: v === '고갈장_거래대금미달_종배포기'
  ? '14:56 ' + J(n.tgt, '이', '가') + ' 52주 신고가 근처(+5.6%)지만 오늘 거래대금은 160억 원, 프로그램 순매수는 2% 미만입니다.'
: v === '고갈장_단독수급_동시호가이탈'
  ? '14:56 조용한 장에서 ' + n.tgt + '만 단독 재료 + 프로그램 15% 순매수로 신고가 아래를 지킵니다. 동시호가까지 지켜봅니다.'
```

---

## 4. `js/sim/variant-info.js` 추가 줄 및 스크립트 연결

> 참고: `scen-day-extra3.js`의 `extend()`가 `MT.variantInfo`에 자동 병합하지만, 정적 도감 목록 일관성을 위해 `js/sim/variant-info.js`에도 아래 항목을 병기하거나 `extend()` 등록을 단일 원천으로 유지할 수 있다.

```js
// breakout
'대형주_프로그램변곡돌파': ['수익', '변동성장 대형주 프로그램 매수 변곡 + 50,000원 벽 돌파 소액 진입 → +1.2% 절반 → 프로그램 ▼ 정리'],
'급락장_역추세돌파함정': ['관망', '지수 -2%대 패닉장 개별주 10,000원 돌파 시늉 → 후속 매수 부재로 즉시 급락'],
'고갈장_09시대_단독수급소액돌파': ['수익', '고갈장 09시대 단독 수주·프로그램 유입 종목 소액 돌파 → 짧게 +1.5% 절반 → 프로그램 ▼ 정리'],
'고갈장_허수벽_윗꼬리함정': ['관망', '10:15 고갈장 190억 종목 체결 없는 벽 취소·허수 받침 → 윗꼬리 급락'],
// rebreak
'변동성장_짧은재돌파': ['수익', '롤러코스터장 1차 돌파 보냄 → 10,000원 지지 → 재돌파 소액 진입 → +1.5% 절반 · 프로그램 ▼ 정리'],
// sangtta
'거시이벤트_상따오버나잇함정': ['관망', '거시 이벤트장 밤사이 갭하락 위험 → 상한가 접근도 오버나잇 포기 · 상풀림 회피'],
// nakju
'완만하락_수직투매아님함정': ['관망', '5분 수직 투매가 아닌 20분 완만 계단식 하락 + 형님주 지속 매도 → 낙주 기준 미달 관망'],
// strike
'패닉장_반등실패_즉시청산': ['손절', '급락장 반등 보유 중 선물·삼성전자 2차 저점 이탈 + 프로그램 ▼ → 즉시 전량 손절'],
'고갈장_체결침묵_본전정리': ['손절', '고갈장 09시대 소액 보유 중 체결 침묵·호가 얇아짐 → 본전 정리 후 휴식'],
// tempt
'거시속보_양방향휩쏘유혹': ['관망', '장중 거시 속보 1줄 급등(+9%) 직후 정정·매물 폭탄 양방향 휩쏘'],
'이벤트전_예측선취매유혹': ['관망', '거시 지표 발표 10분 전 얇은 종목 예측 선취매 유혹 → 발표 직후 재료 소멸 급락'],
'급락장_싸보이는물타기유혹': ['관망', '급락장 -13% 가격 착시로 바닥 미확인 저가 매수 유혹 → -19% 추가 하락'],
'고갈장_10시이후_지루함뇌동유혹': ['관망', '고갈장 10:00~14:30 휴식 구간 150억 비주류 반짝 슈팅 추격 유혹 → 원점 회귀'],
// jongga
'FOMC_이벤트전날_오버나잇포기': ['관망', '차트·수급 좋아도 오늘 밤 FOMC 등 대형 거시 이벤트 전날 → 오버나잇 포기'],
'장후반_선물급반전_종배포기': ['관망', '14:56 강보합이던 미국 선물이 15시 직후 -1.1% 급반전 → 진입 포기'],
'급락장_역배열패닉_현금관망': ['관망', '지수 -2.5% 패닉 + 미 선물 약세 + 신고가 이탈 → 위험 국면 현금 100% 관망'],
'급락장_헤지주_소액종배': ['수익', '급락장 헤지 대장주 52주 신고가 근접 + 프로그램 16%↑ → 소액 분할 → 익일 갭 절반 · 시가 이탈 정리'],
'고갈장_거래대금미달_종배포기': ['관망', '차트는 신고가 근처지만 거래대금 160억·프로그램 2% 미만 → 수급 미달 종배 포기'],
'고갈장_단독수급_동시호가이탈': ['손절', '고갈장 단독 수급 소액 분할 후 15:23 동시호가 예상가 -3.5% 급락 → 15:30 전 정리'],
```

### 스크립트 로드 순서 추가
- `index.html`: `<script src="js/sim/scen-day-extra2.js?v=..."></script>` 바로 다음 줄에 `<script src="js/sim/scen-day-extra3.js"></script>` 추가 (배포 시 `stamp_versions.py`로 `?v=` 갱신).
- `tests/run.js`: `FILES` 배열의 `'js/sim/scen-day-extra2.js'` 바로 뒤에 `'js/sim/scen-day-extra3.js'` 추가.

---

## 5. 추가 시험 코드 (`tests/day-test.js`)

`tests/day-test.js` 하단(파일 크기 검사 직전)에 아래 v15 검증을 추가한다. 기존 `tests/run.js`의 전수 루프(`ideal >= 90`, `lazy <= 40`, `early-buy penalized`, `vary` `low`/`mid`)와 `day-test.js`의 630일 감사가 새 19종 전체에 자동 적용된다.

```js
  // v15 얇은 장세(ri 3·4·5) 보강 검증
  ok(D.POOL[3].main.length >= 16 && D.POOL[3].trap.length >= 4 && D.POOL[3].close.length >= 4, 'ri 3 pool expanded');
  ok(D.POOL[4].main.length >= 11 && D.POOL[4].trap.length >= 4 && D.POOL[4].close.length >= 5, 'ri 4 pool expanded');
  ok(D.POOL[5].main.length >= 10 && D.POOL[5].trap.length >= 5 && D.POOL[5].close.length >= 5, 'ri 5 pool expanded');

  // v15 관망(NONE_VAR) 기법·비중 매핑 검증
  [
    ['sangtta', '거시이벤트_상따오버나잇함정'],
    ['nakju', '완만하락_수직투매아님함정'],
    ['breakout', '급락장_역추세돌파함정'],
    ['breakout', '고갈장_허수벽_윗꼬리함정'],
  ].forEach(([id, v]) => {
    ok(D.techOf(id, v) === 'none', 'v15 none tech ' + id + ':' + v);
    ok(D.sizeOk(3, 'none').includes('zero') && D.sizeOk(4, 'none').includes('zero') && D.sizeOk(5, 'none').includes('zero'), 'v15 none size zero');
  });

  // v15 신규 19종: variant 등록 · variantInfo · D.CARD 기법명 미누출 · ri 3 종가 noEntry 확인
  const v15All = [
    ['breakout', '대형주_프로그램변곡돌파'], ['rebreak', '변동성장_짧은재돌파'], ['sangtta', '거시이벤트_상따오버나잇함정'],
    ['tempt', '거시속보_양방향휩쏘유혹'], ['tempt', '이벤트전_예측선취매유혹'],
    ['jongga', 'FOMC_이벤트전날_오버나잇포기'], ['jongga', '장후반_선물급반전_종배포기'],
    ['nakju', '완만하락_수직투매아님함정'], ['breakout', '급락장_역추세돌파함정'], ['strike', '패닉장_반등실패_즉시청산'],
    ['tempt', '급락장_싸보이는물타기유혹'], ['jongga', '급락장_역배열패닉_현금관망'], ['jongga', '급락장_헤지주_소액종배'],
    ['breakout', '고갈장_09시대_단독수급소액돌파'], ['breakout', '고갈장_허수벽_윗꼬리함정'], ['strike', '고갈장_체결침묵_본전정리'],
    ['tempt', '고갈장_10시이후_지루함뇌동유혹'], ['jongga', '고갈장_거래대금미달_종배포기'], ['jongga', '고갈장_단독수급_동시호가이탈'],
  ];
  v15All.forEach(([id, v]) => {
    const sc = MT.scenarioById(id);
    ok(sc && sc.variants.includes(v), 'v15 variant registered ' + id + ':' + v);
    ok(MT.variantInfo[id] && MT.variantInfo[id][v], 'v15 variantInfo ' + id + ':' + v);
    const card = D.CARD[id]({ lead: '가온테크', tgt: id === 'nakju' ? 'LG전자' : '나래전자', theme: '반도체' }, v);
    ok(card && !/짝꿍|돌파매매|상따|낙주|종가 베팅|시가 베팅/.test(card), 'v15 card no leak ' + id + ':' + v);
  });

  // scen-day-extra3.js 700줄 이하
  const ex3Path = path.join(__dirname, '..', 'js/sim/scen-day-extra3.js');
  if (fs.existsSync(ex3Path)) {
    const n = fs.readFileSync(ex3Path, 'utf8').split('\n').length;
    ok(n <= 700, 'scen-day-extra3.js under 700 lines', n);
  }
```
