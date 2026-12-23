/* 훈련 목록 부품: 스캘핑 훈련 목록(#s/train) · 수치 변동 · 상황 고르기. js/app.js에서 옮김 (v32) */
(function () {
  const MT = window.MT;
  const h = (...a) => MT.h(...a);

  // ---------- 훈련 목록 ----------
  // 훈련마다 판단에 쓰는 화면 (책: 매매법마다 보는 화면이 다르다)
  const SEES = MT.SEES = {
    pair: '호가창 2개 (1등주 상한가 잠김 · 2등주) + 프로그램',
    breakout: '호가창 (매도벽 소화) + 프로그램 · 일봉 자리는 "일봉 자리 고르기"',
    strike: '호가창 · 체결 · 프로그램 (팔 때 3가지 신호)',
    sangtta: '호가창 (상한가 직행) · 일봉 자리는 "일봉 자리 고르기"',
    nakju: '형님주 카드 (지수·삼성전자) + 차트의 하락 속도 + 하락 VI',
    judge: '호가창 받침 물량 + 체결',
    jongga: '차트 (신고가선) + 동시호가 예상체결가 + 미국 선물 · 후보는 "종가 베팅 후보 고르기"',
    vi: '호가창 VI 띠 + 시계 + 체결',
    leader: '두 종목 등락률 순서 + 프로그램',
    openbet: '큰 차트 (당일 시가 점선) + 프로그램 · 장전 판독은 "시가 베팅 정석 판정"',
  };
  MT.trainListS = function (view) {
    const res = MT.store.get('results', []);
    MT.put(view, h('h1', null, ['훈련 — 스캘핑']), MT.quizCard ? MT.quizCard(MT.courses.s) : null,
      h('p', { class: 'muted' }, [h('a', { href: '#c/train/scene/x-common/practice' }, ['세 자료 공통 원칙 점검은 🧭 공통 과정 훈련에 있습니다 →'])]),
      h('p', { class: 'muted' }, ['처음에는 가이드 모드로 한 번 따라 하고, 그다음 실전 연습 모드로 반복하십시오. 같은 훈련도 매번 가격·시점·결말이 바뀝니다.']),
      MT.varyPicker(),
      MT.marketCard ? MT.marketCard(h, false) : null);
    if (MT.dayView) { // 게임 모드 = 하루 실전 (docs/day_flow_plan.md)
      const dg = MT.day.load(), last = dg.days[dg.days.length - 1];
      MT.put(view, h('a', { class: 'card pg-entry', href: '#train/day' }, [
        h('div', { class: 'c-top' }, [h('b', null, ['🎮 게임 모드 · 📅 하루 실전']), h('span', { class: 'tag' }, [(dg.level || 1) + '단계' + (last ? ' · 최근 ' + last.parts.sum + '점' : '')])]),
        h('p', null, ['전날 장세 → 종목 선정 → 장 전 확인 → 골든타임(기법 이름 없이 섞인 신호) → 종가 베팅 → 복기. 하루 전체를 한 판으로. 가이드 · 힌트 · 실전 3단계.']),
      ]));
    }
    if (MT.replay && MT.replay.entry) MT.put(view, MT.replay.entry());
    const grid = h('div', { class: 'cards' });
    MT.scenarios.forEach((s) => {
      const mine = res.filter((r) => r.id === s.id);
      const best = mine.length ? Math.max(...mine.map((r) => r.score)) : null;
      const last5 = mine.slice(-5);
      const avg = last5.length ? Math.round(last5.reduce((a, b) => a + b.score, 0) / last5.length) : null;
      MT.put(grid, h('div', { class: 'card' }, [
        h('div', { class: 'c-top' }, [h('b', null, [s.title]), h('span', { class: 'tag' }, [s.chapter])]),
        h('p', null, [s.summary]),
        SEES[s.id] ? h('p', { class: 'c-sees' }, [h('b', null, ['보는 화면 ']), SEES[s.id]]) : null,
        (function () { const cs = MT.cases.filter((c) => c.sim && c.sim[0] === s.id); return cs.length ? h('div', { class: 'c-meta' }, ['책 사례: '].concat(cs.map((c) => h('a', { href: '#cases/' + c.id, class: 'c-case' }, [c.title])))) : null; })(),
        h('div', { class: 'c-meta' }, [mine.length ? '횟수 ' + mine.length + ' · 최고 ' + best + '점 · 최근 5회 평균 ' + avg + '점' : '아직 안 해 봤습니다']),
        MT.variantPicker(s, mine),
      ]));
    });
    if (MT.hts && MT.hts.view) {
      const hr = MT.store.get('hts', []), at = MT.store.get('htsTour', 0);
      grid.prepend(h('div', { class: 'card' }, [
        h('div', { class: 'c-top' }, [h('b', null, ['HTS 호가주문창 (차트 붙은 창)']), h('span', { class: 'tag' }, ['5장 보충'])]),
        h('p', null, ['실제 창과 같은 배치에서 칸 하나씩 짚으며 배웁니다. 금액 먼저 정하기 · 정정·취소 · 다중호가 · 스탑주문 함정 · KRX/NXT · 화면 연계.']),
        h('div', { class: 'c-meta' }, [hr.length ? '실전 과제 ' + hr.length + '회 · 최고 ' + Math.max(...hr.map((r) => r.score)) + '점' : at ? '둘러보기 ' + (at + 1) + '번째 걸음까지' : '아직 안 해 봤습니다']),
        h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: '#train/hts' }, ['창 둘러보기']), h('a', { class: 'btn ghost', href: '#train/hts/practice' }, ['실전 과제']), h('a', { class: 'btn ghost', href: '#train/hts/link' }, ['화면 연계'])]),
      ]));
    }
    if (MT.padView) {
      const pr = MT.store.get('pad', []);
      const pb = pr.length ? Math.max(...pr.map((r) => r.score)) : null;
      grid.prepend(h('div', { class: 'card' }, [
        h('div', { class: 'c-top' }, [h('b', null, ['호가창 클릭 주문 연습']), h('span', { class: 'tag' }, ['3.4절'])]),
        h('p', null, ['칸 누르기로 즉시·대기 주문, 숫자 끌어 정정, 바깥으로 끌어 취소, 일괄취소, 다중호가, 호가 고정, 현금/신용 확인까지 9가지 손 동작. 가이드는 손 모양이 먼저 보여 줍니다.']),
        h('div', { class: 'c-meta' }, [pr.length ? '실전 연습 ' + pr.length + '회 · 최고 ' + pb + '점' : '아직 안 해 봤습니다']),
        h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: '#train/pad' }, ['가이드 모드']), h('a', { class: 'btn ghost', href: '#train/pad/practice' }, ['실전 연습'])]),
      ]));
    }
    MT.put(view, grid);
    if (MT.sceneDrills) {
      const sr = MT.store.get('scene', []);
      MT.put(view, h('h2', { class: 'sc-h2' }, ['장면 판단 훈련 — 차트·표·시황판으로 판단하는 매매']),
        h('p', { class: 'muted' }, ['호가창보다 일봉·순위표·수급표·시황판을 보고 정하는 매매는 그 화면으로 연습합니다. 멈춘 화면 한 장마다 하나를 고릅니다.']));
      const g2 = h('div', { class: 'cards' });
      MT.sceneDrills.forEach((d) => {
        const mine = sr.filter((x) => x.id === d.id); const best = mine.length ? Math.max(...mine.map((x) => x.score)) : null;
        MT.put(g2, h('div', { class: 'card' }, [
          h('div', { class: 'c-top' }, [h('b', null, [d.title]), h('span', { class: 'tag' }, [d.ref])]),
          h('p', null, [d.intro]),
          h('p', { class: 'c-sees' }, [h('b', null, ['보는 화면 ']), d.sees]),
          h('div', { class: 'c-meta' }, [mine.length ? '실전 ' + mine.length + '회 · 최고 ' + best + '점' : '아직 안 해 봤습니다']),
          h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: '#train/scene/' + d.id }, ['가이드 모드']), h('a', { class: 'btn ghost', href: '#train/scene/' + d.id + '/practice' }, ['실전 연습'])]),
        ]));
      });
      MT.put(view, g2);
    }
  };
  // 수치 변동: 고른 훈련의 줄거리·시각은 그대로, 속도·잔량·크기만 조금씩 (가이드도 그대로 작동)
  MT.varyPicker = function () {
    const cur = MT.store.get('vary', 'low');
    const desc = h('p', { class: 'vp-desc' });
    const chips = h('div', { class: 'vp-chips', role: 'radiogroup', 'aria-label': '수치 변동' });
    const set = (v) => {
      MT.store.set('vary', v);
      chips.querySelectorAll('.chip').forEach((c) => { const on = c.dataset.v === v; c.classList.toggle('on', on); c.setAttribute('aria-checked', on ? 'true' : 'false'); });
      const L = MT.varyLevels.find((x) => x[0] === v); desc.textContent = L ? L[2] + '. 같은 훈련·같은 상황이라도 숫자가 매번 달라 외워서 풀 수 없습니다. 가이드는 그대로 작동합니다. 하루 실전 3단계는 이 설정과 상관없이 늘 실제 시장처럼 바뀝니다.' : '';
    };
    MT.varyLevels.forEach((L) => MT.put(chips, h('button', { class: 'chip', type: 'button', role: 'radio', 'data-v': L[0], onclick: () => set(L[0]) }, [L[1]])));
    set(cur);
    return h('div', { class: 'card vp vary' }, [h('div', { class: 'vp-h' }, ['수치 변동 ', h('small', null, ['모든 훈련에 적용']), MT.tipBtn('고른 훈련과 상황(성공·함정)의 줄거리와 신호가 나오는 시각은 그대로 두고, 거래 속도·주문 크기·프로그램 세기·상한가 잔량·매도벽 크기를 조금씩 바꿉니다. "많이"는 가격 폭도 조금 바꿉니다. 판단 기준(예: 벽 70% 소진, 프로그램 ▼, 5분 룰)은 같으니, 숫자가 달라도 같은 원리로 판단하는 연습이 됩니다.')]), chips, desc]);
  };
  // 상황 고르기: 무작위(추천) 또는 특정 상황. 고른 상황은 가이드·실전 단추 주소에 붙는다.
  MT.variantPicker = function (s, mine, base) {
    base = (base || '#') + 'train/';
    const info = (MT.variantInfo || {})[s.id] || {};
    const desc = h('p', { class: 'vp-desc' });
    const g = h('a', { class: 'btn' }, ['가이드 모드']);
    const p = h('a', { class: 'btn ghost' }, ['실전 연습']);
    const chips = h('div', { class: 'vp-chips', role: 'radiogroup', 'aria-label': s.title + ' 상황 고르기' });
    const set = (v) => {
      const tail = v ? '/' + encodeURIComponent(v) : '';
      g.href = base + s.id + '/guide' + tail; p.href = base + s.id + '/practice' + tail;
      chips.querySelectorAll('.chip').forEach((c) => { const on = c.dataset.v === v; c.classList.toggle('on', on); c.setAttribute('aria-checked', on ? 'true' : 'false'); });
      desc.textContent = v ? (info[v] ? info[v][1] : '') + ' · 결말을 알고 시작합니다' : '매번 상황이 바뀝니다. 실전 연습은 무작위를 권합니다.';
    };
    const chip = (v, label, kind, done) => h('button', { class: 'chip' + (kind ? ' k-' + kind : ''), 'data-v': v, role: 'radio', type: 'button', onclick: () => set(v) }, [
      kind ? h('span', { class: 'chip-k' }, [kind]) : null, label, done ? h('span', { class: 'chip-ok', title: '80점 이상 해 봄' }, [' ✓']) : null,
    ]);
    MT.put(chips, chip('', '무작위', '', false));
    s.variants.forEach((v) => MT.put(chips, chip(v, v, info[v] ? info[v][0] : '', mine.some((r) => r.v === v && r.score >= 80))));
    set('');
    return h('div', { class: 'vp' }, [h('div', { class: 'vp-h' }, ['상황 고르기 ', h('small', null, [s.variants.length + '가지'])]), chips, desc, h('div', { class: 'c-btns' }, [g, p])]);
  };
})();
