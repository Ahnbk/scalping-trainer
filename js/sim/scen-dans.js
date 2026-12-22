/* 훈련: 짝꿍 VI 타점 — 2구간 분할식 짝꿍 (시황 매뉴얼 = 트레이더 디앤서 마스터북 5장). 화면 글에는 사람 이름을 쓰지 않는다.
   원문: "의미 없는 중간 구간은 버리고 오직 대장주 2차 VI 구간과 상한가 직전 구간에만 진입" ·
   "대장주 체결창이 '따다닥' 튕겨 올라가는 압도적 속도 확인" · "애매한 자리는 소액 1회 진입 후 칼손절,
   대장 상한가 직행 시에만 3분할 등으로 비중" · "대장 가기 전에 미리 살 거라면 짝꿍이 아니라 대장주 매매".
   만쥬식 짝꿍(1등주 상한가 잠김 확인 뒤 진입, js/sim/scenarios.js)과 VI 대응(scen-vi.js)은 그대로 두고, 다른 고수의 방식으로 따로 연습한다.
   매수 단추 한 번 = 1/3. 채점은 score.js의 checks.zones(허용 구간)·checks.adds(나눠 싣기). */
(function (root) {
  const MT = root.MT;
  const LOOK = {
    speed: '1등주 호가창 위쪽 매도 잔량이 먹히는 속도와 등락률',
    vi2: '왼쪽 1등주 호가창 가운데 "VI 발동" 띠 (2차 VI)',
    tgtNow: '오른쪽 2등주 등락률 — 1등주 VI 동안 돈이 넘어오나',
    release: 'VI 해제 순간 1등주 등락률 — 위로인가 아래로인가',
    nearLimit: '1등주 등락률 +28~29% · 상한가 바로 아래 매도 잔량',
    locked: '1등주 호가창 맨 위 "상한가 잠김 · 매수잔량"',
    drop: '1등주 등락률이 꺾이고 2등주가 따라 밀림',
    progTurn: '2등주 프로그램 [0778] 맨 위 줄 "증감"이 −로 바뀜',
  };
  const VI_SCALE = 8; // VI 2분을 가상 14초로 줄여 보여 준다
  const Z1 = '1등주 2차 VI 구간', Z2 = '상한가 직전·잠김 구간';
  const OUT = '1등주가 2차 VI에 닿기 전, 의미 없는 중간 구간에서 샀습니다. 시황 매뉴얼 기준: 수수료·세금만 내는 중간 구간은 버리고 2차 VI와 상한가 직전 두 구간에서만 들어갑니다.';

  MT.scenarios.push({
    id: 'pair-vi', title: '짝꿍 VI 타점 (2구간 분할식)', chapter: '시황 매뉴얼 5장', lesson: 'L7',
    summary: '또 다른 짝꿍 방식: 1등주 2차 VI와 상한가 직전 두 구간에서만 2등주를 1/3씩. 직행이면 3분할로 싣고, 애매하면 1번만 사고 칼손절.',
    scene: '오전 9시 25분, 같은 테마 1등주가 1차 VI를 지나 +15%에서 빠르게 오릅니다. 오른쪽 2등주는 +9%대입니다.',
    layout: '왼쪽 호가창 = 1등주(보기만), 오른쪽 = 2등주(주문). 매수 단추 한 번 = 정해 둔 금액의 1/3. 노란 "VI 발동" 띠 = 2분 단일가',
    variants: ['직행', '해제밀림', '직전실패', '체결느림'],
    buyOptions: [{ key: 'small', label: '매수 1/3', won: 1e7 }],
    watch: [['1등주 체결 속도', "매도 잔량을 '따다닥' 먹어 치우는 압도적 속도인가 — 느리면 짝꿍 아님"], ['2대 구간', '1등주 2차 VI · 상한가 직전, 그 사이 중간 구간은 버림'], ['비중', '애매하면 1/3 한 번 · 상한가 직행이 보이면 3분할까지'], ['칼손절', 'VI 해제 뒤 1등주가 밀리거나 상한가 문턱에서 꺾이면 바로']],
    build(seed, v) {
      const r = MT.rng(seed);
      const variant = MT.pickVariant(r, this.variants, v);
      const [n1, n2] = MT.scenNames(r);
      const T1 = 18, R = 32, P = 42; // 2차 VI 발동 · 해제 · 상한가 잠김(직행)
      const slow = variant === '체결느림';
      const lead = { name: n1, role: '1번 창 · 1등주 잠금', prev: r.int(100, 300) * 100, startPct: 15, liqEok: 4, valueStart: 1100, progStart: 45, display: 'book', segs: [
        slow ? { from: 0, to: T1, pct: 20.9, tempo: 3, buy: 0.6, size: 0.12, prog: 0.3, status: '느릿느릿 2차 VI 가격으로', why: '오르긴 하지만 체결이 띄엄띄엄이고 주문 크기도 작습니다. 돈이 몰리는 속도가 아닙니다.' }
          : { from: 0, to: T1, pct: 20.9, tempo: 14, buy: 0.88, size: 0.5, prog: 2.5, status: '2차 VI 가격으로 돌진', why: "매도 잔량을 '따다닥' 먹어 치우며 2차 VI 가격(+21% 근처)으로 갑니다." },
        { from: T1, to: R, vi: true },
      ] };
      const tgt = { name: n2, role: '2번 창 · 2등주 주문', prev: r.int(1300, 1700), startPct: 9.5, liqEok: 2.6, valueStart: 480, progStart: 10, progQty: 1200, segs: [
        { from: 0, to: T1, pct: 10.8, tempo: 4, buy: 0.6, size: 0.03, prog: 0.3, askMul: 2.4 },
      ] };
      const guides = [
        { t: 2, target: 'lead', sit: '1등주가 1차 VI를 지나 2차 VI 가격(+21% 근처)으로 오릅니다. 2등주는 아직 +10%대입니다.', look: LOOK.speed,
          why: slow ? '이 방식은 먼저 1등주 체결이 압도적으로 빠른지 봅니다. 지금은 띄엄띄엄 느립니다 — 이런 대장주에는 2등주로 돈이 넘어오지 않습니다.'
            : "이 방식은 1·2등주 호가·체결을 같이 띄우고, 1등주 체결이 '따다닥' 튕겨 오르는 속도부터 확인합니다. 지금은 중간 구간이라 아직 사지 않습니다.",
          act: '기다리십시오. 중간 구간에서는 사지 않습니다.' },
      ];
      const checks = {};
      let dur = 60;
      if (slow) {
        lead.segs.push({ from: R, to: R + 3, jump: true, pct: 19.4, tempo: 8, buy: 0.3, size: 0.3, prog: -1, status: 'VI 해제 · 힘없이 밀림' },
          { from: R + 3, to: 200, pct: 17.2, tempo: 6, buy: 0.25, size: 0.3, prog: -2 });
        tgt.segs.push({ from: T1, to: R, pct: 11.6, tempo: 5, buy: 0.62, size: 0.03, prog: 0.4 },
          { from: R, to: 200, pct: 9.6, tempo: 6, buy: 0.25, size: 0.04, prog: -1.5, bidMul: 0.7 });
        guides.push(
          { t: T1 + 0.25, target: 'lead', sit: '1등주가 2차 VI에 걸렸습니다. 하지만 여기까지 오는 체결이 느렸습니다.', look: LOOK.vi2, why: '구간은 맞지만 조건 하나가 빠졌습니다. 대장주 체결 속도가 압도적이지 않으면 못 산 돈이 2등주로 몰리지 않습니다.', act: '이번에는 사지 않습니다 (관망).' },
          { t: R + 1, target: 'lead', sit: 'VI가 풀리자 1등주가 힘없이 밀립니다.', look: LOOK.release, why: '관망이 정답이었습니다. 구간만 보고 사면 여기서 같이 물립니다.', act: '아무것도 누르지 않습니다.' });
        checks.noEntry = true;
        checks.noEntryOk = '1등주가 2차 VI에 닿았지만 체결이 느렸습니다. 속도 조건이 빠졌으니 관망 — 정답입니다.';
        checks.noEntryBad = '1등주 체결이 느린데 샀습니다. 시황 매뉴얼 기준: 1등주 체결이 압도적으로 빨라야 2등주로 돈이 넘어옵니다.';
        dur = 50;
      } else {
        tgt.segs.push({ from: T1, to: R, pct: 13.2, tempo: 11, buy: 0.86, size: 0.05, prog: 2, askMul: 1.8, status: '1등주 2차 VI → 돈이 2등주로', why: '1등주가 2분간 멈추자 못 산 단타 돈이 2등주로 쏠립니다.' });
        guides.push({ t: T1 + 0.25, target: 'lead', wait: 'buy', sit: "1등주 2차 VI 발동! 여기까지 체결이 '따다닥' 빨랐습니다.", look: LOOK.vi2,
          why: '이 방식의 첫 번째 진입 구간입니다. 다만 VI가 풀린 뒤 어느 쪽으로 갈지 모르니 한 번에 다 넣지 않고 1/3만 넣습니다.', act: '[매수 1/3]을 한 번 누르십시오.' });
        checks.zones = [{ from: T1, to: T1 + 6, label: Z1 }];
        checks.outText = OUT;
        if (variant === '해제밀림') {
          lead.segs.push({ from: R, to: R + 3, jump: true, pct: 17.5, tempo: 16, buy: 0.12, size: 0.7, prog: -6, bidMul: 0.4, status: 'VI 해제 · 아래로 투매', why: '예상체결가가 밀린 채 풀리고 차익 물량이 쏟아집니다.' },
            { from: R + 3, to: 200, pct: 15.5, tempo: 10, buy: 0.2, size: 0.4, prog: -4 });
          tgt.segs.push({ from: R, to: R + 4, pct: 10.6, tempo: 12, buy: 0.15, size: 0.07, prog: -3, bidMul: 0.5, status: '1등주 따라 급락' },
            { from: R + 4, to: 200, pct: 9.8, tempo: 7, buy: 0.2, size: 0.05, prog: -2, bidMul: 0.6 });
          guides.push({ t: R + 0.5, target: 'lead', wait: 'sellAll', sit: 'VI가 풀리자 1등주가 아래로 밀립니다. 2등주도 같이 꺾입니다.', look: LOOK.release,
            why: '애매해진 자리입니다. 1/3만 넣었으니 더 밀려도 다치는 폭이 작습니다. 시황 매뉴얼 기준: 소액 1회 진입 후 칼손절 — 물을 타거나 더 사지 않습니다.', act: '[전량 매도]를 바로 누르십시오.' });
          checks.exit = { at: R, within: 3, early: true, label: 'VI 해제 뒤 1등주 밀림' };
          checks.adds = { min: 1, max: 1, ok: '애매한 자리에서 1/3 한 번만 넣고 잘랐습니다 (소액 1회 · 칼손절).', high: '직행이 확인되지 않았는데 더 샀습니다. 애매한 자리는 소액 1회만, 밀리면 바로 자릅니다.' };
          dur = 55;
        } else {
          lead.segs.push({ from: R, to: R + 3, jump: true, pct: 25.5, tempo: 15, buy: 0.88, size: 0.55, prog: 3, status: 'VI 해제 · 위로', why: '예상체결가가 위에서 정해지고 매수세가 이어집니다.' },
            { from: R + 3, to: P, pct: 29.9, tempo: 14, buy: 0.9, size: 0.5, prog: 2.5, capBelow: true, status: '상한가 직전 · 매도벽 소화', why: '상한가 바로 아래 매도 잔량을 빠르게 먹고 있습니다.' });
          tgt.segs.push({ from: R, to: P, pct: 14.6, tempo: 8, buy: 0.75, size: 0.05, prog: 1.5 });
          checks.zones.push({ from: P - 5, to: P + (variant === '직행' ? 5 : 0), label: Z2 });
          guides.push(
            { t: R + 1, target: 'lead', sit: 'VI가 위로 풀렸습니다. 1등주가 상한가로 다시 달립니다.', look: LOOK.release, why: '첫 1/3이 맞았습니다. 아직은 다음 구간(상한가 직전)이 아니니 더 사지 않고 지켜봅니다.', act: '기다리십시오.' },
            { t: P - 3, target: 'lead', wait: 'buy', sit: '1등주가 +28~29%, 상한가 바로 아래 매도벽을 먹고 있습니다.', look: LOOK.nearLimit,
              why: '이 방식의 두 번째 구간 — 상한가 직전입니다. 손익비가 큰 자리라 1/3을 더 넣습니다.', act: '[매수 1/3]을 한 번 더 누르십시오.' });
          if (variant === '직행') {
            lead.segs.push({ from: P, to: 200, locked: true, lockEok: 50, lockEokTo: 120, tempo: 1, prog: 1 });
            tgt.segs.push({ from: P, to: P + 5, pct: 16.4, tempo: 12, buy: 0.88, size: 0.06, prog: 2, askMul: 1.8 },
              { from: P + 5, to: 86, pct: 18.2, tempo: 6, buy: 0.68, size: 0.05, prog: 1.2, askMul: 2 },
              { from: 86, to: 90, pct: 18, tempo: 5, buy: 0.35, size: 0.06, prog: -3 },
              { from: 90, to: 200, pct: 15.8, tempo: 7, buy: 0.2, size: 0.07, prog: -4, bidMul: 0.6 });
            guides.push(
              { t: P + 0.5, target: 'lead', wait: 'buy', sit: '1등주 상한가 잠김 — 직행입니다!', look: LOOK.locked, why: '대장이 상한가로 직행할 때만 3분할 마지막 1/3까지 실어 수익을 키웁니다.', act: '[매수 1/3]을 마지막으로 누르십시오.' },
              (() => { const hg = MT.halfGuide(2, ' 1등주는 상한가에 잠겨 있습니다.'); const w = hg.when; hg.when = (sim) => sim.t >= P + 1 && w(sim); return hg; })(), // 3분할을 다 싣고 나서 절반
              { t: 87, target: 'prog', wait: 'sellAll', sit: '2등주 가격은 버티는데 프로그램 순매수가 매도로 돌아섰습니다.', look: LOOK.progTurn, why: '알고리즘이 먼저 던지기 시작했습니다. 가격이 버틸 때 남은 물량을 정리합니다.', act: '[전량 매도]를 누르십시오.' });
            checks.exit = { at: 87, within: 5, early: true, label: '2등주 프로그램 매도 전환' };
            checks.partial = { gain: 2 };
            checks.adds = { min: 2, max: 3, ok: '두 구간에서 나눠 실었습니다 (직행이라 3분할까지 정답).', low: '상한가 직행인데 1/3만 넣었습니다. 시황 매뉴얼 기준: 대장이 직행할 때는 3분할로 비중을 실어 수익을 키웁니다.' };
            dur = 105;
          } else { // 직전실패
            lead.segs.push({ from: P, to: P + 4, pct: 28, tempo: 12, buy: 0.25, size: 0.5, prog: -3, status: '상한가 문턱에서 밀림', why: '매도벽을 다 먹지 못하고 꺾였습니다.' },
              { from: P + 4, to: 200, pct: 25, tempo: 8, buy: 0.2, size: 0.4, prog: -3 });
            tgt.segs.push({ from: P, to: P + 4, pct: 13.2, tempo: 10, buy: 0.2, size: 0.06, prog: -2.5, bidMul: 0.6, status: '1등주 따라 밀림' },
              { from: P + 4, to: 200, pct: 11.8, tempo: 7, buy: 0.2, size: 0.05, prog: -2, bidMul: 0.6 });
            guides.push({ t: P + 1, target: 'lead', wait: 'sellAll', sit: '1등주가 상한가 문턱에서 꺾였습니다. 잠기지 못했습니다.', look: LOOK.drop,
              why: '직행 실패입니다. 마지막 1/3은 넣지 않았으니 다치지 않았습니다. 꺾이면 바로 자릅니다 (칼손절).', act: '[전량 매도]를 누르십시오.' });
            checks.exit = { at: P, within: 3, early: true, label: '상한가 문턱에서 밀림' };
            checks.adds = { min: 1, max: 2, ok: '직행이 확인되기 전에는 두 번까지만 넣었습니다.', high: '상한가 잠김(직행)을 확인하기 전에 3분할을 다 실었습니다. 마지막 1/3은 직행이 보일 때만 넣습니다.' };
            dur = 60;
          }
        }
      }
      const spec = { duration: dur, clock: [{ from: 0, at: '09:25:10', scale: 1 }, { from: T1, at: '09:25:28', scale: VI_SCALE }, { from: R, at: '09:27:20', scale: 3 }], trade: 'tgt', betWon: 3e7, stocks: { lead: lead, tgt: tgt } };
      return { variantName: variant, guides: guides, checks: checks, spec: spec };
    },
  });

  // ---- 화면 지점 · 속생각 · 상황 설명 ----
  Object.assign(MT.lookMarks, {
    [LOOK.speed]: [[['lead:asks', '1등주 매도 잔량이 먹히는 속도'], ['lead:px', '1등주 등락률']]],
    [LOOK.vi2]: [[['lead:band', '"VI 발동" 띠 — 2차 VI (2분 단일가)'], ['lead:px', '1등주 등락률 +21% 근처']]],
    [LOOK.tgtNow]: [[['book:px', '2등주 등락률'], ['book:asks', '2등주 매도 잔량이 먹히나']]],
    [LOOK.release]: [[['lead:px', 'VI 해제 뒤 1등주 방향'], ['book:px', '2등주가 따라가나']]],
    [LOOK.nearLimit]: [[['lead:px', '1등주 +28~29%'], ['lead:asks', '상한가 바로 아래 매도 잔량']]],
    [LOOK.locked]: [[['lead:band', '"상한가 잠김 · 매수잔량"'], ['lead:px', '+30%']], 'lock'],
    [LOOK.drop]: [[['lead:px', '1등주가 꺾임'], ['pos:pl', '내 손익']], 'pnl'],
    [LOOK.progTurn]: [[['prog:d5', '프로그램 순매수 ▼ 전환']], 'prog'],
  });
  MT.thinkFlow['pair-vi'] = [
    ["1등주 체결이 '따다닥' 압도적으로 빠른가?", '두 구간을 기다린다', '느리면 짝꿍이 아니다 → 관망'],
    ['지금이 2차 VI 또는 상한가 직전인가?', '1/3을 넣는다', '중간 구간이면 사지 않는다'],
    ['1등주가 상한가로 직행하나?', '나머지 1/3씩 더 실어 3분할', 'VI 해제 뒤 밀리거나 문턱에서 꺾이면 칼손절'],
    ['보유 중 2등주 프로그램이 ▼로 바뀌나?', '남은 물량 정리', '+2%에서 절반 먼저'],
  ];
  MT.thinkMap['pair-vi'] = {
    [LOOK.speed]: '대장이 빨리 먹어 치우나? → 빠르면 두 구간을 기다리고, 느리면 이 판은 버린다.',
    [LOOK.vi2]: '대장이 멈췄다 → 못 산 돈은 2등주로 → 첫 구간, 1/3만.',
    [LOOK.tgtNow]: '2등주로 돈이 넘어오나 → 체결이 빨라지고 매도 잔량이 먹힌다.',
    [LOOK.release]: '위로 풀렸으면 다음 구간을 기다리고, 아래로 풀렸으면 1/3을 바로 자른다.',
    [LOOK.nearLimit]: '상한가 문턱 = 두 번째 구간 → 1/3 더. 마지막 1/3은 잠김을 보고.',
    [LOOK.locked]: '직행 확정 → 이때만 3분할 마지막까지 싣는다.',
    [LOOK.drop]: '문턱에서 꺾였다 → 직행 실패 → 칼손절.',
    [LOOK.progTurn]: '프로그램이 먼저 던진다 → 가격이 버틸 때 나머지를 정리.',
    '아래 보유 줄의 손익(%)': '+2%가 났다 → 3분할로 실은 만큼 절반 먼저 챙기면 나머지는 편하게 신호를 기다린다.',
  };
  MT.pickStory['pair-vi'] = [
    ['장 전', '평소 VI가 걸리는 종목들의 지분 관계·테마를 정리해 외워 둠 (엑셀)', '대장이 움직이는 순간 2등주를 바로 떠올리려고'],
    ['09:00~10:00', '1·2·3등주 호가창·체결창을 동시에 띄움', "대장 체결 속도('따다닥')와 2등주로 넘어오는 돈을 같이 보려고"],
    ['종목 고르기', '시총 900억 이상 · 호가가 받아 줄 만큼 두꺼운 2등주', '얇은 잡주는 VI가 걸려도 빠져나오기 어려움'],
  ];
  MT.variantInfo['pair-vi'] = {
    '직행': ['수익', '2차 VI 1/3 → 상한가 직전 1/3 → 잠김 확인 1/3 (3분할) → +2% 절반 → 프로그램 ▼에 정리'],
    '해제밀림': ['손절', '2차 VI 1/3 → VI 해제 뒤 1등주 밀림 → 더 사지 않고 칼손절'],
    '직전실패': ['손절', '2차 VI 1/3 → 상한가 직전 1/3 → 문턱에서 꺾임 → 칼손절 (마지막 1/3은 안 넣음)'],
    '체결느림': ['관망', '2차 VI에 닿았지만 대장 체결이 느림 → 사지 않음'],
  };
})(typeof window !== 'undefined' ? window : globalThis);
