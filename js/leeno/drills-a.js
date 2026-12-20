/* 리노 과정 — 멈춘 화면 판별 ①~③ (지수 기준봉·장세 비중 · 스마트머니·주도주 소멸 · 거래량 폭발 1~3일차).
   문제 = { tag, q, opts, a, why, look: [[data-spot, 설명]], guide, screen() }. 차트는 정답 모양으로 만들고, 안 나오면 다시 만든다.
   종목 이름은 모두 지어낸 것 (실존 종목 사례는 레슨의 [과거 사례] 카드에만). */
(function (root) {
  const MT = root.MT;
  const G = MT.sceneGen;
  const h = (...a) => MT.h(...a);
  const L = MT.leeno = MT.leeno || {};
  const S = L.scenes = L.scenes || [];
  const chip = MT.scChip;
  const ch = (t, spot, cls) => [t, spot, cls]; // 칩은 화면 그릴 때 만든다 (시험은 DOM 없이 돎)
  const ma = G.ma;
  const rt = (x) => MT.roundTick(x);
  const NAMES = L.names = ['한결정밀', '새봄소재', '가람바이오', '누리전자', '동해기계', '백두화학', '푸른에너지', '세진로봇', '청운테크', '대성반도체', '온누리게임', '금강전기', '서해모빌리티', '태성제약', '미래소부장', '한빛2차전지', '우진AI', '하늘항공'];
  const avgV = (b) => { const s = b.slice(-20); return s.reduce((p, x) => p + x.v, 0) / s.length; };
  // 전날 종가 대비 %로 봉 하나 붙이기: o 시가, hi 고가, lo 저가, c 종가, vm 거래량 배수(최근 20일 평균 대비)
  function add(b, o, hi, lo, c, vm) {
    const p = b[b.length - 1].c, O = rt(p * (1 + o / 100)), Cc = rt(p * (1 + c / 100));
    b.push({ o: O, c: Cc, h: Math.max(O, Cc, rt(p * (1 + hi / 100))), l: Math.min(O, Cc, rt(p * (1 + lo / 100))), v: Math.round(avgV(b) * vm) });
    return b.length - 1;
  }
  // n일 동안 target 가격 근처로 천천히 가기 (작은 흔들림, 거래량 vm)
  function walk(r, b, n, target, vm, noise) {
    for (let k = 0; k < n; k++) {
      const p = b[b.length - 1].c, step = (Math.pow(target / p, 1 / (n - k)) - 1) * 100, e = (r() - 0.5) * 2 * (noise || 0.8);
      const c = step + e, o = c * r.range(-0.3, 0.3);
      add(b, o, Math.max(o, c) + r() * 0.8, Math.min(o, c) - r() * 0.8, c, vm * r.range(0.7, 1.3));
    }
  }
  const slope = (b, n, k) => ma(b, n) - ma(b, n, b.length - 1 - k); // n일선이 k일 전보다 얼마나 올랐나
  const retry = (make, ok) => { let x; for (let k = 0; k < 40; k++) { x = make(); if (ok(x)) return x; } L.misses = (L.misses || 0) + 1; return x; }; // 끝내 모양이 안 나오면 세어 둠 (시험이 0인지 본다)
  const shuffle = G.shuffle;
  L.sg = { add, walk, slope, retry, avgV, NAMES };

  // ---------- ① 지수 기준봉 · 장세별 비중 ----------
  const REG_OPTS = ['80~100% — 비중 확대', '50~70% — 박스권 운용', '40~50% — 덜 벌어도 지킨다', '15~20% — 극단적 축소 · 오전장 관망'];
  function regimeQ(r, kind) {
    const s0 = r.int(2300, 2900);
    const real = L.pickReal(r, 'l-regime:' + kind, s0); // 과거 실제 코스피 종가 (없으면 만든 봉)
    let b, line = null, chips = [], a, why, look;
    if (kind === 'bull') {
      b = real || retry(() => { const x = G.daily(r, s0, [{ days: 80, drift: 0, vol: 0.9 }, { days: 45, drift: 0.05, vol: 0.6 }, { days: 25, drift: 0.32, vol: 0.7 }]); return x; },
        (x) => { const hi = G.highBefore(x, x.length - 70, x.length - 25); return x[x.length - 1].c > hi && ma(x, 20) > ma(x, 60); });
      line = { price: G.highBefore(b, b.length - 70, b.length - 25), label: '뚫어 낸 저항', spot: 'res' };
      chips = [ch('외국인·기관 순매수 · 주도 섹터 거래대금 증가', 'flow', 'up')];
      a = 0; why = '지수가 저항(매물대)을 뚫고 이평선 위에 안착했습니다. 지수가 방향을 위로 틀 때 비로소 비중을 늘립니다(강세장 80~100%). 그래도 지나친 고점 추격은 하지 않습니다.';
      look = [['res', '저항선을 뚫고 위에 머묾'], ['ma20', '20일선 위'], ['flow', '수급']];
    } else if (kind === 'box') {
      b = real || retry(() => G.daily(r, s0, [{ days: 150, drift: 0, vol: 1 }]), (x) => Math.abs(x[x.length - 1].c / ma(x, 60) - 1) < 0.03);
      chips = [ch('뚜렷한 주도 섹터 없음 · 외국인 매수·매도 번갈아', 'flow')];
      a = 1; why = '지수가 박스 안에서 오르내립니다(횡보장 50~70%). 장대양봉 내 수렴 후 20일선 턴, 저점 안전 구간 종가베팅 위주로 하고 전고점·윗꼬리에서는 기계적으로 나눠 팝니다.';
      look = [['ma60', '60일선 근처를 오감'], ['flow', '방향 없는 수급']];
    } else if (kind === 'resist') {
      b = real || retry(() => G.daily(r, s0, [{ days: 90, drift: 0.02, vol: 0.9 }, { days: 30, drift: 0.3, vol: 0.7 }, { days: 30, drift: 0, vol: 0.6 }]),
        (x) => x[x.length - 1].c < G.highBefore(x, x.length - 30, x.length) * 0.985);
      line = { price: G.highBefore(b, b.length - 30, b.length), label: '막힌 저항', spot: 'res' };
      chips = [ch('저항선에서 두 번 밀림 · 외국인 현물 매도', 'flow', 'dn')];
      a = 2; why = '시장이 불안정하거나 지수가 저항에 막혀 있을 때는 "덜 버는 건 괜찮다, 자산을 지키는 게 먼저" — 평소 비중의 40~50%만 쓰고 나머지는 현금으로 둡니다.';
      look = [['res', '저항선 아래에서 막힘'], ['flow', '외국인 매도']];
    } else if (kind === 'base') { // 역사적 급락 음봉(기준봉) 뒤 확인 반등
      b = real || retry(() => { const x = G.daily(r, s0, [{ days: 120, drift: 0.04, vol: 0.8 }, { days: 12, drift: -0.5, vol: 0.8 }]); const k = add(x, -1, -0.5, -9.5, -8.4, 5); x.kIdx = k; walk(r, x, r.int(4, 8), x[k].o * r.range(0.95, 0.985), 1.3, 0.9); return x; },
        (x) => x[x.length - 1].c < x[x.kIdx].o);
      line = real ? { price: b[b.kIdx - 1].c, label: '급락 전 종가', spot: 'base' } : { price: b[b.kIdx].o, label: '지수 기준봉 시가', spot: 'base' }; // 실제 지수는 종가만 있어 시가 대신 급락 전날 종가
      chips = [ch('급락 음봉 뒤 ' + (b.length - 1 - b.kIdx) + '거래일째 반등', 'days')];
      a = 2; why = '역사적 급락 음봉(기준봉) 위로 종가가 1~2주 이상 완전히 올라서기 전까지는 하락장입니다. 기준봉을 확인하러 올라온 반등에 비중을 싣지 않고 40~50%로 지킵니다.';
      look = [['base', real ? '급락 전 종가 아래에 있음' : '기준봉 시가 아래에 있음'], ['days', '반등 기간이 아직 짧음']];
    } else { // panic
      b = real || retry(() => { const x = G.daily(r, s0, [{ days: 120, drift: 0.03, vol: 0.8 }, { days: 18, drift: -0.7, vol: 1.4 }]); add(x, -1.5, -1, -4.8, -4.2, 3); return x; }, () => true);
      chips = [ch('대형 악재 · 미국 선물 −2.3%', 'fut', 'dn')];
      a = 3; why = '대형 악재·극심한 변동성 장세는 평소 물량의 1/5~1/6로 극단적으로 줄이고, 오전장 흐름이 진정될 때까지 서두르지 않습니다. 미국 선물이 급락하면 오버나이트도 줄입니다.';
      look = [['today', real ? '오늘 큰 폭 하락' : '오늘 큰 음봉'], ['fut', '미국 선물 급락']];
    }
    const lines = line ? [line] : [];
    const spots = kind === 'base' ? { base: [b.kIdx, b.kIdx] } : {};
    return { tag: kind, q: '오늘 코스피입니다. 단기 계좌 비중은?', opts: REG_OPTS, a, why, look,
      guide: { act: ['비중 확대, 단 고점 추격 금지', '박스 안 저점 매수 · 고점 분할 익절', '평소의 40~50%만, 나머지 현금', '오전장 관망, 감각 유지용 소액만'][a], size: REG_OPTS[a].split(' — ')[0], exit: '진입 근거였던 지지선 이탈 시 정리', when: '장 시작 전 지수 일봉 위치 → 장중 섹터 → 종목 순 ("지수 안에 섹터, 섹터 안에 종목")' },
      screen: () => h('div', null, [h('div', { class: 'sc-chips' }, chips.map((c) => chip(...c))), MT.dailyChart(b, { show: 90, mas: b.lineOnly ? [20, 60, 120] : [5, 20, 60, 120], lines, spots, line: b.lineOnly, real: b.real, label: b.lineOnly ? '코스피 종가 90일' : '코스피 일봉 90일' })]) };
  }
  S.push({ id: 'l-regime', title: '지수 기준봉 · 장세별 비중', ref: '1장 1-3', sees: '코스피 일봉 (5·20·60·120일선 · 기준봉 · 저항선) + 수급 칩',
    intro: '지수 위치(저항 돌파·박스·저항에 막힘·기준봉 아래 반등·급락)를 보고 오늘 쓸 비중을 정합니다.',
    set(r) { return shuffle(r, ['bull', 'box', 'resist', 'base', 'panic']).map((k) => regimeQ(r, k)); } });

  // ---------- ② 스마트머니 2패턴 · 주도주 소멸 ----------
  const SM_OPTS = ['스마트머니 기준봉 하단 — 분할 매수, 1차 반등(30~50%)에서 익절', '장대양봉 안 수렴 + 20일선 턴 — 집중 관찰 · 분할 진입', '수렴 중이지만 20일선이 아직 꺾이는 중 — 관망', '주봉 20선 붕괴 — 주도주 소멸, 관심에서 제외', '주봉 20선 위 상승 유지 — 주도주 유효, 눌림 관찰'];
  function smartQ(r, kind) {
    const name = r.pick(NAMES), s0 = r.int(30, 150) * 100;
    const real = L.pickReal(r, 'l-smart:' + kind, s0);
    let b, lines = [], spots = {}, a, why, look, unit = null, show = 90, q = name + ' 일봉입니다. 지금 이 자리는?';
    if (kind === 'A') { // 장대 상승형 → 깊은 조정 → 기준봉 몸통 상단
      if (real) b = real;
      else {
        b = G.daily(r, s0, [{ days: 60, drift: 0, vol: 1 }]);
        const k0 = add(b, 1, 16, 0, 15, 8); b.kIdx = k0;
        walk(r, b, 14, b[k0].c * r.range(1.7, 2.0), 2.2, 1.5);
        walk(r, b, r.int(16, 22), b[k0].c * r.range(1.0, 1.03), 0.7, 1.2);
      }
      const k = b.kIdx;
      lines = [{ price: b[k].c, label: '기준봉 몸통 상단', spot: 'sm' }]; spots = { smbar: [k, k] };
      a = 0; why = '거래대금이 터진 장대양봉(스마트머니) 뒤 길고 가파르게 올랐으니 조정도 깊습니다. 상승장에서는 그 봉의 몸통 상단 근처가 1차 반등 자리 — 첫 반등이 가장 탄력적이고 보통 30~50%입니다. 매물대 근처에서 힘이 붙지 않으면 꺾이므로 1차 반등에서 챙깁니다.';
      look = [['smbar', '돈이 들어온 기준봉 (거래량 폭발)'], ['sm', '몸통 상단까지 내려옴']];
    } else if (kind === 'B' || kind === 'Bdown') { // 단기 상승형 → 장대양봉 안 수렴
      const up = kind === 'B';
      b = real || retry(() => {
        const x = G.daily(r, s0, [{ days: 60, drift: 0, vol: 1 }]);
        const k = add(x, 1, 22, 0, 21, 9); x.kIdx = k;
        const mid = x[k].o + (x[k].c - x[k].o) * 0.45;
        walk(r, x, 12, mid, 0.5, 0.7); // 몸통 가운데까지 눌림
        walk(r, x, 16, mid * r.range(0.99, 1.01), 0.4, 0.5); // 거래 없이 단봉 수렴
        walk(r, x, 6, mid * (up ? 1.06 : 0.96), 0.55, 0.4);
        return x;
      }, (x) => { const lo = Math.min(...x.slice(x.kIdx + 1).map((y) => y.l)); const s3 = slope(x, 20, 3), past = ma(x, 20, x.length - 7) - ma(x, 20, x.length - 11); return lo > x[x.kIdx].o && x[x.length - 1].c < x[x.kIdx].c && (up ? s3 > 0 && past < 0 : s3 < 0); });
      const k = b.kIdx;
      lines = [{ price: b[k].c, label: '장대양봉 몸통 위', spot: 'top' }, { price: b[k].o, label: '몸통 아래', spot: 'bot' }]; spots = { conv: [k + 1, b.length - 1] };
      a = up ? 1 : 2;
      why = up ? '짧게 오른 뒤 장대양봉 몸통 안에서 거래량 없이 단봉으로 수렴했고, 20일선 기울기가 막 우상향으로 돌아섰습니다. 집중 관찰을 시작하고 20일선 위에서 ABCD가 만들어지며 거래가 터질 때 본격적으로 싣습니다.'
        : '장대양봉 몸통 안에서 수렴하는 모양은 맞지만 20일선 기울기가 아직 아래로 꺾이는 중입니다. 이 구간은 가격 조정이 더 나오므로 매매를 쉬고 기울기가 돌아서기를 기다립니다.';
      look = [['conv', '몸통 안에서 작은 봉으로 수렴'], ['ma20', up ? '20일선이 위로 고개를 듦' : '20일선이 아직 내려감']];
    } else { // 주봉 — 주도주 유지 / 소멸
      const dead = kind === 'dead';
      unit = '주'; show = 60; q = name + ' 주봉입니다 (봉 하나 = 1주). 이 종목을 어떻게 봅니까?';
      b = real || retry(() => G.daily(r, s0, [{ days: 20, drift: 0, vol: 2.5 }, { days: 32, drift: 2.2, vol: 3 }].concat(dead ? [{ days: 8, drift: -3.5, vol: 2.5 }] : [{ days: 8, drift: 1, vol: 2.5 }])),
        (x) => (dead ? x[x.length - 1].c < ma(x, 20) * 0.96 : Math.min(...x.slice(-30).map((y) => y.c - ma(x, 20, x.indexOf(y)))) > 0));
      a = dead ? 3 : 4;
      why = dead ? '대세 상승을 이끈 진짜 주도주는 파동 내내 주봉 20선을 깨지 않습니다. 주봉 20선이 무너진 순간 주도주는 끝난 것으로 보고, 아무리 매력적으로 보여도 관심에서 뺍니다.'
        : '상승 파동 내내 주봉 20선 위를 지키고 있습니다. 주도주가 살아 있는 동안은 주봉 20선 근처 눌림을 관찰합니다.';
      look = [['ma20', '주봉 20선'], ['today', dead ? '이번 주 20선 아래로' : '20선 위 유지']];
    }
    return { tag: kind, q, opts: SM_OPTS, a, why, look,
      guide: { act: ['기준선 근처 분할 매수 → 1차 반등 익절', '20일선 위 ABCD · 상단 거래 폭발 때 본격 진입', '기울기가 돌아설 때까지 쉼', '포트폴리오에서 제외', '주봉 20선 근처 눌림만 관찰'][a], size: a === 0 ? '분할 (신경 쓰지 않고 툭툭)' : a === 1 ? '관찰 → 확인 뒤 분할' : '0%', exit: a <= 1 ? '기준선 아래로 확실히 무너지면 손절' : '', when: '장 마감 뒤 일봉·주봉 복기' },
      screen: () => MT.dailyChart(b, { show, mas: [5, 20, 60], lines, spots, unit, real: b.real, label: unit ? '주봉 60주' : '일봉 90일' }) };
  }
  S.push({ id: 'l-smart', title: '스마트머니 2패턴 · 주도주 소멸', ref: '2장 2-1·2-4', sees: '일봉 (기준봉 · 몸통선 · 20일선) / 주봉 (20주선)',
    intro: '돈이 들어온 봉 뒤 깊은 조정형과 몸통 안 수렴형을 가르고, 주봉 20선으로 주도주가 살아 있는지 봅니다.',
    set(r) { return shuffle(r, ['A', 'B', 'Bdown', 'dead', 'alive']).map((k) => smartQ(r, k)); } });

  // ---------- ③ 역사적 거래량 1~3일차 · 상한가 이탈 ----------
  const V_OPTS = ['2일차 시초가·반등에서 1일차 물량 익절', '깔끔한 음봉 — 종가에 소량 깃발, 3일차 오전부터 본격 매매', '윗꼬리 긴 음봉 — 신뢰 낮음, 지켜보기만', '보이는 그대로 악재로 인정 — 장 초반 빠르게 정리', '개미 털기로 보고 버티며 추가 매수'];
  function volQ(r, kind) {
    const name = r.pick(NAMES), s0 = r.int(20, 120) * 100;
    const real = L.pickReal(r, 'l-vol3:' + kind, s0);
    const b = real || G.daily(r, s0, [{ days: 70, drift: 0.02, vol: 1.2 }]);
    let q, a, why, look, chips = [];
    if (kind === 'limit') {
      const k = real ? b.kIdx : add(b, 3, 30, 2, 29.9, 7);
      chips = [ch('어제 상한가 · 오늘 장 시작 동시호가에 상한가가 이어지지 못하고 약세 예상가', 'auction', 'dn')];
      q = name + ' — 어제 상한가로 마감했습니다. 오늘 아침 모습은 칩과 같습니다. 대응은?';
      a = 3; why = '전일 상한가가 다음 날 풀려 버린 종목을 "개미 털기"라고 합리화하면 손절을 못 해 크게 잃습니다. 보이는 데이터를 그대로 악재로 인정하고 장 초반에 빠르게 정리합니다.';
      look = [['d' + k, '어제 상한가'], ['auction', '오늘 동시호가 약세']];
    } else {
      const k = real ? b.kIdx : add(b, 2, 19, 1, 18, 12); // 1일차: 10년 만의 거래량 (실제 표본은 자료 안 최대의 2배 넘는 거래량)
      chips = [ch('영업이익 개선 · 시대 재료', 'fund', 'up'), ch('공매도 + 기관·외국인·프로그램 종일 대량 순매도', 'sell', 'dn'), ch('개인(큰손) 대량 순매수', 'smart', 'up')];
      if (kind === 'd1') {
        q = name + ' — 오늘 ' + (real ? '최근 반년 최대치의 두 배가 넘는' : '10년 만의') + ' 거래량이 터졌고 일부 샀습니다. 내일(2일차) 대응은?';
        a = 0; why = '대량 거래 폭발 다음 날은 음봉 조정이 나올 확률이 높습니다. 1일차에 산 물량은 2일차 시초가나 반등 때 일단 익절합니다.';
        look = [['d' + k, '1일차 거래량 폭발 봉'], ['smart', '큰손 개인이 물량을 받음']];
      } else {
        const clean = kind === 'd2clean';
        if (!real) { if (clean) add(b, 0.8, 0.9, -6.5, -5.5, 4); else add(b, 1.5, 9.5, -4, -3.2, 5); }
        q = name + ' — 오늘은 거래량 폭발 2일차, 장 마감 직전입니다. 대응은?';
        a = clean ? 1 : 2;
        why = clean ? '2일차 음봉은 윗꼬리가 없을수록(깔끔할수록) 믿을 만합니다. 종가 동시호가에 아주 적은 수량으로 "깃발"을 꽂아 추적하고, 3일차 오전 출렁임부터 본격적으로 매매합니다.'
          : '2일차 음봉에 윗꼬리가 길게 달렸습니다. 깔끔한 음봉일수록 신뢰도가 높다는 기준에 못 미치므로 깃발을 꽂지 않고 지켜보기만 합니다.';
        look = [['d' + k, '1일차 폭발 봉'], ['today', clean ? '윗꼬리 없는 깔끔한 음봉' : '긴 윗꼬리']];
      }
    }
    return { tag: kind, q, opts: V_OPTS, a, why, look,
      guide: { act: ['2일차 시초가·반등 익절', '종가 깃발(아주 소량) → 3일차 오전 공략', '관망', '장 초반 정리', ''][a], size: a === 1 ? '깃발은 아주 소량' : a === 0 ? '1일차 물량 정리' : '0%', exit: a === 3 ? '합리화 금지, 시초 정리' : '', when: '1일차 마감 → 2일차 시초·마감 → 3일차 오전' },
      screen: () => h('div', null, [h('div', { class: 'sc-chips' }, chips.map((c) => chip(...c))), MT.dailyChart(b, { show: 50, mas: [5, 20, 60], real: b.real, label: '일봉 50일' })]) };
  }
  S.push({ id: 'l-vol3', title: '거래량 폭발 1~3일차 · 상한가 이탈', ref: '2장 2-3', sees: '일봉 (거래량 폭발 봉 · 2일차 음봉) + 수급 칩',
    intro: '역사적 거래량(실제 차트 문제는 최근 반년 최대치의 두 배 넘게)이 터진 종목의 1·2·3일차 대응과, 상한가가 풀린 다음 날의 정리를 연습합니다.',
    set(r) { return shuffle(r, ['d1', 'd2clean', 'd2wick', 'limit', r.pick(['d2clean', 'd2wick'])]).map((k) => volQ(r, k)); } });
})(typeof window !== 'undefined' ? window : globalThis);
