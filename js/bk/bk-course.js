/* BK 매매 과정 (네 번째 탭) — 주소 #b/..., 저장 키 'b-'. 배우기·퀴즈·장면 훈련 화면은 다른 과정 것을 그대로 쓴다. */
(function (root) {
  const MT = root.MT;
  const B = MT.bk;
  const h = (...a) => MT.h(...a);
  const BASE = '#b/';
  const C = MT.courses.b = { id: 'b', name: 'BK 매매', short: 'BK', brand: 'BK 매매', base: BASE, key: 'b-', book: 'BK 정리', mental: false, simBase: BASE,
    get lessons() { return B.lessons; }, get bank() { return B.bank; }, get drills() { return B.calc; }, get drillNames() { return B.calcNames; }, get scenes() { return B.drills; }, get pathMix() { return B.pathMix; },
    drillDesc: '고점 대비 하락률, 안전마진율, 익절 목표가, 손익비, 현금 여유, F-스코어 판정. 매번 숫자가 바뀝니다.' };

  const best = (id) => { const m = MT.store.get('b-scene', []).filter((x) => x.id === id); return m.length ? Math.max(...m.map((x) => x.score)) : null; };
  function quizPct() { const st = MT.srs.load(C.key); const got = C.bank.filter((q) => st[q.id] && st[q.id].box >= 2).length; return { got: got, n: C.bank.length }; }

  function home(view) {
    const qp = quizPct();
    MT.put(view,
      h('h1', null, ['⚓ BK 매매']),
      h('p', { class: 'bk-def' }, [h('b', null, ['바닥권 재무 + 수급 전환 + 음봉 매수 + 짧은 익절 스윙']), MT.tipBtn ? MT.tipBtn('많이 빠졌지만 망하지 않을 회사(재무 6줄) 중에서, 기관·외국인이 사기 시작한 종목을, 수급이 살아 있는 날의 막판 음봉에 사서 +5~9%에 나눠 팝니다. 정해진 이름은 없고, 흔히 역발상 가치투자의 한 갈래인 "낙폭과대 가치주 스윙"에 수급 확인을 붙인 것으로 설명합니다. 뿌리: 역발상 바닥주 책의 재무 필터 + 스크리너 추린 목록의 수급·버팀 기준.') : null]),
      h('a', { class: 'btn big', href: BASE + 'quiz/path' }, ['📘 문제로 배우기 — 10문제 (맞힘 ' + qp.got + ' / ' + qp.n + ') →']),
      ((r) => h('a', { class: 'btn big ghost', href: r ? r.href : BASE + 'learn' }, [r ? r.text : '레슨 다시 보기 →']))(MT.lessonResume(C)),
      h('a', { class: 'btn big ghost', href: BASE + 'train/scene/b-regime/practice' }, ['🧭 오늘 장 · 업종 · 보유 점검 훈련 →']),
      h('a', { class: 'btn big ghost', href: BASE + 'train/scene/b-index/practice' }, ['🏛️ 지수 편입 수급 — 지금 몇 단계인가 →']),
      h('a', { class: 'btn big ghost', href: BASE + 'learn/B9' }, ['🔎 비슷한 매매법 · 연구 근거 (5부) →']),
      h('h2', null, ['결정 순서']),
      h('ol', { class: 'bk-flow' }, [['① 시황', '큰 추세 없음 · 주도 섹터 없음 · 리밸런싱 수급 → 방어형 스윙 · 경기 둔화면 경기민감 업종 조건부 · 하락장 현금 50%'], ['② 재무', '업종 먼저 (금융·지주·제약·조선·해운은 다른 지표) · PBR 0.7↓ · 부채 100%↓ · 유보 500%↑ · 현금흐름 3년 + · 시총 500억↑ · 순현금 ≥ 0 · 영업이익 급감 아님'], ['③ 낙폭', '고점 대비 −50~70%'], ['④ 수급', '기관·외국인 순매수 유입 · 버팀 · 저베타 · 🔪 빼기'], ['⑤ 매수', '수급 살아 있는 날 15:10~15:15 막판 음봉'], ['⑥ 매도', '+5~9% 나눠 익절 · 손절 조건 미리 (보강안)']].map((x) => h('li', null, [h('b', null, [x[0]]), ' ', x[1]]))),
      h('h2', null, ['판별 훈련']),
      h('div', { class: 'c-btns' }, B.drills.map((d) => { const b = best(d.id); return h('a', { class: 'btn ghost', href: BASE + 'train/scene/' + d.id + '/practice' }, [d.title.split(' — ')[0] + (b != null ? ' · 최고 ' + b + '점' : '')]); })),
      h('h2', null, ['확정이 필요한 것 (보강안)']),
      h('p', { class: 'muted' }, ['붙여 주신 점검에서 나온 보강안입니다. 아직 내 규칙이 아니라서 문제·훈련에 "보강안"으로 표시합니다.']),
      h('ul', { class: 'bk-fix' }, B.RULES.filter((x) => x.fix).map((x) => h('li', null, [B.say(x)]))));
  }
  function trainList(view) {
    MT.put(view, h('h1', null, ['훈련 — BK 매매']), h('p', { class: 'muted' }, ['카드를 보고 고르면 바로 판정 · 해설 · 지식이 나옵니다. 실전 연습은 점수가 기록됩니다.']));
    MT.put(view, h('div', { class: 'cards' }, B.drills.map((d) => h('div', { class: 'card' }, [h('b', null, [d.title]), h('p', null, [d.intro]),
      h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: BASE + 'train/scene/' + d.id + '/practice' }, ['실전 연습 →']), h('a', { class: 'btn ghost', href: BASE + 'train/scene/' + d.id }, ['가이드'])])]))));
  }
  function stats(view) {
    const qp = quizPct();
    MT.put(view, h('h1', null, ['기록 — BK 매매']), h('p', null, ['문제 맞힘 ' + qp.got + ' / ' + qp.n]));
    const rows = B.drills.map((d) => { const m = MT.store.get('b-scene', []).filter((x) => x.id === d.id); return { t: d.title.split(' — ')[0], n: m.length, b: m.length ? Math.max(...m.map((x) => x.score)) : null, l: m.length ? m[m.length - 1].score : null }; });
    MT.put(view, MT.sceneTable([{ k: 't', t: '훈련', nosort: true }, { k: 'n', t: '횟수', num: true }, { k: 'b', t: '최고', num: true }, { k: 'l', t: '최근', num: true }], rows, { caption: '판별 훈련 (실전 연습)' }));
  }

  MT.bkRoute = function (view, parts) {
    const top = parts[0] || 'home';
    if (top === 'learn') { if (parts[1]) MT.lessonView(view, parts[1], C); else MT.lessonList(view, C); }
    else if (top === 'train' && parts[1] === 'scene') return MT.sceneView(view, parts[2], parts[3] === 'practice' ? 'practice' : 'guide', C);
    else if (top === 'train') trainList(view);
    else if (top === 'quiz') MT.quizView(view, parts[1], parts[2], C);
    else if (top === 'stats') stats(view);
    else home(view);
    return null;
  };
})(typeof window !== 'undefined' ? window : globalThis);
