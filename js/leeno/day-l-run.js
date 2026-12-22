/* 리노 하루 — 하루 계획 · 점수 · 기록 (화면 없음, node 시험 가능). 주소 #l/train/day, 저장 키 'l-day-run'.
   하루 = ① 08:30 장 전 지수(장세·비중) → ② 08:45 종목 고르기(스마트머니·거래량·ABCD) → ③ 장중 판(호가·관성·전고점·시가갭·대장 — 이름 숨김)
        → ④ 14:50 종가 전 점검(분할·리스크) + 다음 날 아침 종가베팅 물량 대응 → ⑤ 복기.
   문제·판은 리노 과정의 장면 문제(L.scenes)와 움직이는 훈련(L.scenarios)을 그대로 불러 쓴다 (복사 없음). 매매 채점은 MT.scoreRun 그대로. */
(function (root) {
  const MT = root.MT;
  const L = MT.leeno = MT.leeno || {};
  const LD = MT.leenoDay = MT.leenoDay || {};

  // 도움 3단계 — 장면 문제 모드 · 매매 화면 모드 · 종목 문제 수 · 장중 판 수
  LD.LEVELS = [
    { n: 1, name: '가이드', scene: 'guide', sim: 'guide', picks: 2, rounds: 2, desc: '문제는 틀리면 근거를 짚어 주고, 매매 화면은 중요한 순간에 멈춰 설명합니다. 장중 2판.' },
    { n: 2, name: '힌트', scene: 'practice', sim: 'hint', picks: 3, rounds: 3, desc: '문제는 혼자 풀고, 매매 화면은 💡 힌트 단추만 있습니다. 장중 3판.' },
    { n: 3, name: '실전', scene: 'practice', sim: 'practice', picks: 3, rounds: 3, desc: '도움 없이 풉니다. 장중 판의 상황 이름과 채점 내용은 장 뒤 복기에서 봅니다. 장중 3판.' },
  ];
  LD.PICK_SCENES = ['l-smart', 'l-vol3', 'l-abcd'];
  LD.INTRADAY = ['l-book', 'l-inertia', 'l-high', 'l-gap', 'l-leader'];
  LD.MAX = { pre: 20, pick: 20, trade: 40, close: 20 }; // 합 100
  LD.PART_NAME = { pre: '장 전 지수 판단', pick: '종목 고르기', trade: '장중 대응', close: '종가·다음 날' };

  const sceneOf = (id) => (L.scenes || []).find((d) => d.id === id);
  const clockOf = (b) => b.spec.clockStart || (b.spec.clock && b.spec.clock[0].at) || '09:30:00';

  // 하루 계획 — 같은 seed면 같은 하루 (문제 seed · 판 변형 · 시각)
  LD.plan = function (seed, lv) {
    const r = MT.rng(seed), Lv = LD.LEVELS[lv - 1] || LD.LEVELS[0];
    const picks = LD.PICK_SCENES.slice();
    for (let i = picks.length - 1; i > 0; i--) { const j = r.int(0, i); [picks[i], picks[j]] = [picks[j], picks[i]]; }
    const ids = LD.INTRADAY.slice();
    for (let i = ids.length - 1; i > 0; i--) { const j = r.int(0, i); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    const rounds = ids.slice(0, Lv.rounds).map((id, i) => {
      const sc = MT.scenarioById(id), variant = r.pick(sc.variants), sd = seed * 7 + i * 131 + 11;
      return { id: id, variant: variant, seed: sd, at: clockOf(sc.build(sd, variant)) };
    }).sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
    const jg = MT.scenarioById('l-jongga');
    return { seed: seed, lv: Lv.n, preSeed: seed + 1, pickSeed: seed + 2, closeSeed: seed + 3,
      picks: picks.slice(0, Lv.picks), rounds: rounds, next: { id: 'l-jongga', variant: r.pick(jg.variants.filter((v) => v !== '미선물급락')), seed: seed * 7 + 977 } }; // 미선물급락은 14:50 종가 판이라 '다음 날 아침'에서 뺌
  };

  // 장면 문제 꺼내기 (뷰가 화면에 띄움): 장 전 1문제 · 종목 n문제(장면마다 1문제) · 종가 전 1문제
  LD.questions = function (day, part) {
    if (part === 'pre') return sceneOf('l-regime').set(MT.rng(day.preSeed)).slice(0, 1);
    if (part === 'close') return sceneOf('l-split').set(MT.rng(day.closeSeed)).slice(0, 1);
    return day.picks.map((id, i) => sceneOf(id).set(MT.rng(day.pickSeed + i * 17))[0]);
  };
  LD.build = (x) => MT.scenarioById(x.id).build(x.seed, x.variant);

  // 점수 — st = { pre:{right,n}, pick:{right,n}, rounds:[{score}], close:{right,n}, next:{score} }
  const ratio = (x) => (x && x.n ? x.right / x.n : 0);
  const avg = (a) => (a.length ? a.reduce((s, x) => s + (x.score || 0), 0) / a.length : 0);
  LD.parts = function (st) {
    const p = {
      pre: Math.round(LD.MAX.pre * ratio(st.pre)),
      pick: Math.round(LD.MAX.pick * ratio(st.pick)),
      trade: Math.round(LD.MAX.trade * avg(st.rounds || []) / 100),
      close: Math.round(5 * ratio(st.close) + 15 * ((st.next && st.next.score) || 0) / 100),
    };
    p.sum = p.pre + p.pick + p.trade + p.close;
    return p;
  };
  // 가장 약한 고리 → 다시 할 곳
  LD.weakest = function (st) {
    const p = LD.parts(st);
    const k = ['pre', 'pick', 'trade', 'close'].map((x) => [x, p[x] / LD.MAX[x]]).sort((a, b) => a[1] - b[1])[0][0];
    const bad = (st.rounds || []).slice().sort((a, b) => (a.score || 0) - (b.score || 0))[0];
    const to = { pre: ['#l/train/scene/l-regime/practice', '지수 위치 보고 비중 정하기'], pick: ['#l/train/scene/' + ((st.pickWorst) || 'l-smart') + '/practice', '종목 차트 판별 연습'],
      trade: bad ? ['#l/train/' + bad.id + '/practice', (MT.scenarioById(bad.id) || {}).title || bad.id] : ['#l/train', '훈련 목록'],
      close: ['#l/train/l-jongga/practice', '종가베팅 다음 날 리듬'] }[k];
    return { k: k, name: LD.PART_NAME[k], href: to[0], text: to[1] };
  };

  // 기록 — 복기까지 마친 날만, 최근 30일
  const KEY = 'l-day-run';
  LD.load = () => { const g = Object.assign({ level: 1, days: [] }, MT.store.get(KEY, {})); if (!Array.isArray(g.days)) g.days = []; return g; };
  LD.save = (g) => MT.store.set(KEY, g);
  LD.record = function (st, lv) {
    const g = LD.load(), p = LD.parts(st);
    g.days.push({ at: Date.now(), lv: lv, parts: p });
    g.days = MT.trimKeepBest(g.days, 30, (d) => d.lv, (d) => d.parts && d.parts.sum); // 단계마다 최고 기록은 남김 (커리큘럼 통과)
    if (lv === g.level && lv < 3 && p.sum >= 70) g.level = lv + 1; // 70점 넘으면 다음 단계 추천
    LD.save(g);
    if (MT.markStudy) MT.markStudy();
    return g;
  };
})(typeof window !== 'undefined' ? window : globalThis);
