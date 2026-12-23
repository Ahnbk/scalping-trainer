/* 화면 전환(#주소), 홈, 훈련 목록, 기록, 설명 말풍선 */
(function () {
  const MT = window.MT;
  const h = (...a) => MT.h(...a);
  const view = document.getElementById('view');
  let cleanup = null;

  // ---------- 설명 말풍선 (ⓘ) : PC는 그 자리, 휴대폰은 아래에서 올라오는 창 ----------
  const sheet = document.getElementById('sheet');
  sheet.querySelector('[data-close]').onclick = () => { sheet.hidden = true; };
  MT.tipBtn = function (text) {
    return h('button', { class: 'tip', 'aria-label': '설명 보기', onclick: (e) => {
      e.stopPropagation();
      document.querySelectorAll('.pop').forEach((x) => x.remove());
      if (window.innerWidth < 720) { sheet.querySelector('.sheet-body').textContent = text; sheet.hidden = false; return; }
      const p = h('div', { class: 'pop' }, [text, h('button', { class: 'pop-x', 'aria-label': '닫기', onclick: () => p.remove() }, ['×'])]);
      e.currentTarget.after(p);
    } }, ['ⓘ']);
  };

  function lessonState() { return MT.store.get('lessons', {}); }

  // ---------- 홈 ----------
  function home() {
    const ls = lessonState();
    const done = MT.lessons.filter((l) => ls[l.id]).length;
    const st = MT.srs.load();
    const due = MT.srs.dueCount(st);
    const res = MT.store.get('results', []).filter((r) => MT.resultGroup(r) === 'm'); // 리노(l-*) · 퇴근 후(w-*) 훈련은 그 과정에서 따로 셈
    const recent = res.slice(-20);
    const avg = recent.length ? Math.round(recent.reduce((a, b) => a + b.score, 0) / recent.length) : null;
    const next = MT.lessonResume(MT.courses.s);
    const cur = MT.curriculum ? MT.curriculum.summary() : null;
    const nextBtn = [
      cur ? h('a', { class: 'btn big', href: '#curriculum' }, ['🎓 마스터 커리큘럼 (배우기 ' + cur.pct + '% · ' + cur.done + '/' + cur.total + ') ' + (cur.nextItem ? '— 다음: ' + cur.nextItem.item.title : cur.nextDrill ? '— 이제 손에 익힐 훈련' : '— 완료!') + ' →']) : null,
      next ? h('a', { class: 'btn big ghost', href: next.href }, [next.text])
        : h('a', { class: 'btn big ghost', href: '#train' }, ['모든 레슨 완료! 실전 연습 모드로 훈련 →']),
      h('a', { class: 'btn big ghost', href: '#c/road' }, ['🧭 기본기 로드맵 (세 과정 문제를 시황부터 결정 순서로) →'])].filter(Boolean);
    MT.put(view, 
      h('h1', null, ['오늘의 학습']),
      MT.sync ? MT.sync.chip() : null,
      h('div', { class: 'kpis' }, [
        kpi('연속 학습', MT.streak() + '일', '하루에 한 번이라도 레슨·훈련을 하면 1일로 셉니다.'),
        kpi('레슨 진도', done + ' / ' + MT.lessons.length, '레슨 끝의 확인 문제까지 풀면 완료로 표시됩니다.'),
        kpi('오늘 복습', due + '문제', '예전에 푼 문제 중 오늘 다시 볼 차례인 문제 수입니다. 틀린 문제는 다음 날, 맞힌 문제는 1·3·7·14·30일 뒤에 다시 나옵니다.'),
        kpi('훈련 평균', avg == null ? '—' : avg + '점', '최근 20번 훈련의 평균 점수입니다. 진입 40 + 탈출 40 + 원칙 20 = 100점.'),
      ]),
      ...nextBtn,
      due ? h('a', { class: 'btn big ghost', href: '#quiz/review' }, ['복습 문제 ' + due + '개 풀기 →']) : null,
      MT.installCard ? MT.installCard(h) : null,
      MT.marketCard ? MT.marketCard(h, false) : null,
      h('h2', null, ['이렇게 공부합니다']),
      h('ol', { class: 'steps' }, [
        h('li', null, [h('b', null, ['배우기']), ' — 장마다 카드 3~5장. 끝에 확인 문제 1개.']),
        h('li', null, [h('b', null, ['훈련 · 가이드 모드']), ' — 가상 호가창에서 "어디를 보고 무엇을 누르는지" 멈춰 가며 따라 합니다.']),
        h('li', null, [h('b', null, ['훈련 · 실전 연습 모드']), ' — 멈추지 않습니다. 매번 성공·함정 상황이 바뀌니 80점 넘을 때까지 반복합니다.']),
        h('li', null, [h('b', null, ['책 사례 연구']), ' — 책에 나온 사례·함정 ' + MT.cases.length + '개를 단계별로 읽고, 같은 모양의 가상 시세로 직접 대응합니다. ', h('a', { href: '#cases' }, ['사례 보기 →'])]),
        h('li', null, [h('b', null, ['문제 훈련']), ' (훈련 탭 맨 위) — 숫자 기준과 판단을 매일 몇 문제씩. 틀린 것은 자주 다시 나옵니다.']),
      ]),
      h('p', { class: 'muted' }, ['이 앱의 시세·종목·체결은 모두 학습용으로 만든 가상 자료입니다. 투자 권유가 아닙니다. 개인 학습용 주식 매매 학습 앱입니다.']),
    );
  }
  function kpi(label, val, tip) {
    return h('div', { class: 'kpi' }, [h('div', { class: 'k-l' }, [label, MT.tipBtn(tip)]), h('div', { class: 'k-v' }, [val])]);
  }

  // ---------- 훈련 목록 ----------
  // 훈련마다 판단에 쓰는 화면 (책: 매매법마다 보는 화면이 다르다)
  const SEES = {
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
  function trainList() {
    const res = MT.store.get('results', []);
    MT.put(view, h('h1', null, ['훈련 (가상 HTS)']), MT.quizCard ? MT.quizCard(MT.courses.s) : null,
      h('p', { class: 'muted' }, [h('a', { href: '#c/train/scene/x-common/practice' }, ['세 자료 공통 원칙 점검은 🧭 공통 과정 훈련에 있습니다 →'])]),
      h('p', { class: 'muted' }, ['처음에는 가이드 모드로 한 번 따라 하고, 그다음 실전 연습 모드로 반복하십시오. 같은 훈련도 매번 가격·시점·결말이 바뀝니다.']),
      varyPicker(),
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
        variantPicker(s, mine),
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
  }
  // 수치 변동: 고른 훈련의 줄거리·시각은 그대로, 속도·잔량·크기만 조금씩 (가이드도 그대로 작동)
  function varyPicker() {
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
  }
  // 상황 고르기: 무작위(추천) 또는 특정 상황. 고른 상황은 가이드·실전 단추 주소에 붙는다.
  function variantPicker(s, mine) {
    const info = (MT.variantInfo || {})[s.id] || {};
    const desc = h('p', { class: 'vp-desc' });
    const g = h('a', { class: 'btn' }, ['가이드 모드']);
    const p = h('a', { class: 'btn ghost' }, ['실전 연습']);
    const chips = h('div', { class: 'vp-chips', role: 'radiogroup', 'aria-label': s.title + ' 상황 고르기' });
    const set = (v) => {
      const tail = v ? '/' + encodeURIComponent(v) : '';
      g.href = '#train/' + s.id + '/guide' + tail; p.href = '#train/' + s.id + '/practice' + tail;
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
  }
  function trainRun(id, mode, extra, back) {
    const box = h('div', { class: 'sim' });
    MT.put(view, box);
    const keep = extra && (extra.caseTitle || extra.variant) ? { variant: extra.variant, caseTitle: extra.caseTitle } : {};
    const start = (o) => {
      if (cleanup) cleanup();
      cleanup = MT.trainView(box, id, Object.assign({ mode: mode, onExit: () => { location.hash = back || '#train'; }, onAgain: (n) => { mode = n.mode; start(Object.assign({ showIntro: false }, keep, n)); } }, o || {}));
    };
    start(extra);
  }

  // ---------- 기록 ----------
  function stats() {
    const res = MT.store.get('results', []);
    const st = MT.srs.load();
    MT.put(view, h('h1', null, ['기록']), MT.sync ? MT.sync.chip() : null);
    const rows = MT.scenarios.map((s) => {
      const m = res.filter((r) => r.id === s.id);
      const last = m.slice(-10);
      const avg = last.length ? Math.round(last.reduce((a, b) => a + b.score, 0) / last.length) : '—';
      const en = last.map((r) => r.react && r.react.entry).filter((x) => x != null);
      const ex = last.map((r) => r.react && r.react.exit).filter((x) => x != null);
      const mean = (a) => (a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) + '초' : '—');
      const trend = last.map((r) => r.score);
      return h('tr', null, [h('td', null, [s.title]), h('td', null, [String(m.length)]), h('td', null, [String(avg)]), h('td', null, [mean(en)]), h('td', null, [mean(ex)]), h('td', { class: 'spark' }, [trend.length ? trend.map((x) => (x >= 80 ? '●' : x >= 50 ? '◐' : '○')).join('') : '—'])]);
    });
    MT.put(view, h('h2', null, ['훈련별 (최근 10회)']), h('div', { class: 'tbl-wrap' }, [h('table', { class: 'tbl' }, [
      h('thead', null, [h('tr', null, ['훈련', '횟수', '평균', '진입 반응', '탈출 반응', '최근 (●80+ ◐50+ ○)'].map((x) => h('th', null, [x])))]),
      h('tbody', null, rows)])]));
    MT.put(view, h('p', { class: 'muted' }, ['반응 시간: 신호가 나온 뒤 버튼을 누르기까지 걸린 가상 초. 목표는 진입 2초, 탈출 1~3초 안쪽입니다.']));

    if (MT.day && MT.day.statsBox) MT.put(view, h('h2', null, ['📅 하루 실전']), MT.day.statsBox());

    const miss = {};
    MT.quizBank.forEach((q) => { const s = st[q.id]; if (s && s.miss) miss[q.tag] = (miss[q.tag] || 0) + s.miss; });
    const weak = Object.keys(miss).sort((a, b) => miss[b] - miss[a]).slice(0, 3);
    MT.put(view, h('h2', null, ['문제 훈련']),
      h('div', { class: 'kpis' }, [
        kpi('익힌 문제', MT.srs.mastered(st) + ' / ' + MT.quizBank.length, '4칸 이상 올라간 문제(여러 번 연속으로 맞힌 문제)입니다.'),
        kpi('안 푼 문제', MT.srs.newCount(st) + '개', '아직 한 번도 나오지 않은 고정 문제 수입니다.'),
        kpi('오늘 복습', MT.srs.dueCount(st) + '개', '오늘 다시 볼 차례인 문제입니다.'),
      ]),
      weak.length ? h('p', null, ['자주 틀리는 레슨: ', ...weak.map((t) => { const L = MT.lessons.find((l) => l.id === t); return h('a', { class: 'chip', href: '#learn/' + t }, [L ? L.chapter + ' ' + L.title : t]); })]) : null,
      h('button', { class: 'btn ghost small', onclick: (e) => {
        const b = e.currentTarget;
        if (!b.dataset.arm) { b.dataset.arm = '1'; b.textContent = '정말 지웁니까? 맞춰 둔 다른 기기에서도 지워지고 되돌릴 수 없습니다 — 한 번 더 누르면 지움'; setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.textContent = '기록 모두 지우기'; } }, 5000); return; }
        ['day-log', 'srs', 'lessons', 'lessonAt', 'days', 'scene', 'pad', 'hts', 'htsTour', 'htsTourDone', 'day-run', 'day-draft', 'curLastKey', 'curActive'].forEach((k) => MT.store.remove(k));
        MT.clearResults('m'); // 리노 훈련 기록은 리노 과정의 지우기에서
        route();
      } }, ['기록 모두 지우기']));
  }

  // ---------- 주소 ----------
  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    document.querySelectorAll('.pop').forEach((x) => x.remove());
    sheet.hidden = true;
    view.innerHTML = '';
    const all = (location.hash || '#home').slice(1).split('/');
    if (all[0] === 'b') { location.replace('#home'); return; } // BK 과정은 v12.5에서 뺐음: 예전 주소·즐겨찾기는 홈으로
    if (all[0] === 'sync' && MT.sync) { // 폰·컴 진도 맞추기 (js/sync/sync-view.js)
      courseUI(MT.course(MT.store.get('course', 's')));
      if (MT.curriculum && MT.curriculum.renderRibbon) MT.curriculum.renderRibbon();
      document.querySelectorAll('[data-nav]').forEach((a) => a.classList.remove('on'));
      document.body.classList.remove('in-sim');
      MT.sync.view(view); window.scrollTo(0, 0); return;
    }
    if (all[0] === 'fav' && MT.fav) { // 즐겨찾기: 과정과 관계없는 화면이라 고른 과정은 그대로 둔다 (js/favorites.js)
      courseUI(MT.course(MT.store.get('course', 's')));
      if (MT.curriculum && MT.curriculum.renderRibbon) MT.curriculum.renderRibbon();
      document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === 'fav'));
      document.body.classList.remove('in-sim');
      MT.fav.view(view); window.scrollTo(0, 0); return;
    }
    const C = all[0] === 't' ? MT.courses.t : all[0] === 'c' && MT.courses.c ? MT.courses.c : all[0] === 'h' && MT.courses.h ? MT.courses.h : all[0] === 'l' && MT.courses.l ? MT.courses.l : all[0] === 'w' && MT.courses.w ? MT.courses.w : MT.courses.s;
    const parts = C.id !== 's' ? all.slice(1) : all;
    const top = parts[0] || 'home';
    courseUI(C);
    if (MT.curriculum && MT.curriculum.renderRibbon) MT.curriculum.renderRibbon(); // 과정별 분기(t·h)보다 앞: 어느 과정 화면에서도 리본 갱신
    document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === top || (top === 'quiz' && a.dataset.nav === 'train'))); // 문제 훈련(#quiz)은 훈련 탭 안
    document.body.classList.toggle('in-sim', (top === 'train' && !!parts[1]) || (top === 'cases' && !!parts[2]));
    if (C.id === 't') { cleanup = (MT.trendRoute && MT.trendRoute(view, parts)) || null; window.scrollTo(0, 0); return; }
    if (C.id === 'h') { cleanup = (MT.setupRoute && MT.setupRoute(view, parts)) || null; window.scrollTo(0, 0); return; }
    if (C.id === 'l' || C.id === 'w') { // 리노 · 퇴근 후 과정: 움직이는 훈련은 스캘핑 훈련 화면을 빌려 쓰고 나가면 #l/train · #w/train
      if (top === 'train' && parts[1] && parts[1] !== 'scene' && MT.scenarioById(parts[1])) trainRun(parts[1], parts[2] === 'practice' ? 'practice' : 'guide', parts[3] ? { variant: decodeURIComponent(parts[3]) } : undefined, C.base + 'train');
      else { const go = C.id === 'l' ? MT.leenoRoute : MT.nightRoute; cleanup = (go && go(view, parts)) || null; }
      window.scrollTo(0, 0); return;
    }
    if (C.id === 'c') { // 공통 과정: 실전 훈련은 스캘핑 훈련 화면을 빌려 쓰고 나가면 #c/train
      if (top === 'train' && parts[1] && MT.scenarioById(parts[1])) trainRun(parts[1], parts[2] === 'practice' ? 'practice' : 'guide', parts[3] ? { variant: decodeURIComponent(parts[3]) } : undefined, '#c/train');
      else cleanup = (MT.commonRoute && MT.commonRoute(view, parts)) || null;
      window.scrollTo(0, 0); return;
    }
    if (top === 'cases') document.querySelector('[data-nav=learn]').classList.add('on');
    if (top === 'curriculum' && MT.curriculum) MT.curriculum.view(view);
    else if (top === 'learn') { if (parts[1]) MT.lessonView(view, parts[1]); else MT.lessonList(view); }
    else if (top === 'train' && parts[1] === 'scene' && MT.sceneView) cleanup = MT.sceneView(view, parts[2], parts[3] === 'practice' ? 'practice' : 'guide');
    else if (top === 'train' && parts[1] === 'day' && MT.dayView) cleanup = MT.dayView(view, parts.slice(2));
    else if (top === 'train' && parts[1] === 'case' && MT.replay) { // 실전 사례 따라 하기 (js/replay)
      if (parts[3] && MT.replay.caseOf(parts[2])) trainRun('r-' + parts[2], parts[3] === 'practice' ? 'practice' : 'guide', undefined, '#train/case/' + parts[2]);
      else { document.body.classList.remove('in-sim'); MT.replay.view(view, parts[2]); }
    }
    else if (top === 'train' && parts[1] === 'game' && MT.pairGameView) cleanup = MT.pairGameView(view, parts.slice(3));
    else if (top === 'train' && parts[1] === 'pad' && MT.padView) cleanup = MT.padView(view, parts[2] === 'practice' ? 'practice' : 'guide', +parts[3] || 0);
    else if (top === 'train' && parts[1] === 'hts' && MT.hts && MT.hts.view) cleanup = MT.hts.view(view, parts.slice(2));
    else if (top === 'train') { if (parts[1] && MT.scenarioById(parts[1])) trainRun(parts[1], parts[2] === 'practice' ? 'practice' : 'guide', parts[3] ? { variant: decodeURIComponent(parts[3]) } : undefined); else trainList(); }
    else if (top === 'cases') {
      const c = parts[1] && MT.caseById(parts[1]);
      if (c && parts[2] && c.sim) trainRun(c.sim[0], parts[2] === 'practice' ? 'practice' : 'guide', { variant: c.sim[1], caseTitle: c.title }, '#cases/' + c.id);
      else if (c) MT.caseView(view, c.id); else MT.caseList(view);
    }
    else if (top === 'quiz') MT.quizView(view, parts[1], parts[2]);
    else if (top === 'stats') stats();
    else home();
    window.scrollTo(0, 0);
  }
  // ---------- 과정 고르기 (맨 위 막대) : 고른 과정에 따라 아래 메뉴 주소·이름이 바뀐다 ----------
  function courseUI(C) {
    if (document.body.dataset.course === C.id) return; // 과정이 그대로면 다시 칠하지 않음
    MT.store.set('course', C.id);
    document.body.dataset.course = C.id;
    document.querySelectorAll('[data-nav]').forEach((a) => { a.setAttribute('href', a.dataset.nav === 'curriculum' || a.dataset.nav === 'fav' ? '#' + a.dataset.nav : C.base + a.dataset.nav); });
    document.querySelectorAll('[data-course]').forEach((a) => { const on = a.dataset.course === C.id; a.classList.toggle('on', on); a.setAttribute('aria-current', on ? 'page' : 'false'); });
    const b = document.querySelector('.brand'); if (b) b.firstChild.textContent = C.brand;
    const on = document.querySelector('.course-bar a.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' }); // 좁은 화면: 고른 과정이 보이게
    document.title = C.id === 't' ? '대형주 추세추종 연습' : C.id === 'c' ? '공통 과정 — 시황·금기' : C.id === 'h' ? 'HTS 세팅 — 화면 배치·설정' : C.id === 'l' ? '리노 — 실전 화면 대응' : C.id === 'w' ? '퇴근 후 — 저녁 종가 베팅' : '주식 매매 학습';
  }
  MT.kpi = kpi;
  MT.routeAgain = function () { route(); };
  if (!location.hash && MT.store.get('course', 's') !== 's' && MT.courses[MT.store.get('course', 's')]) history.replaceState(null, '', MT.courses[MT.store.get('course', 's')].base + 'home');
  window.addEventListener('hashchange', route);
  document.addEventListener('click', (e) => { if (!e.target.closest('.pop, .tip')) document.querySelectorAll('.pop').forEach((x) => x.remove()); });
  route();
})();
