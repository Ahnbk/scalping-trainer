# v19 코드 초안: 커리큘럼 편입 + 리노 하루 실전

> 본 문서는 구현 전 검토용 코드 초안입니다. 기존 파일은 수정하지 않았으며, 실제 구현 시 각 파일에 반영합니다.

---

## 1. `scalping-trainer/js/curriculum.js` 변경 초안

### 1-1. `STAGES` 추가 항목 (`st8` 뒤, `st9` 앞) 및 `st9` 확장
```js
    // ... st8 (대형주 추세추종) 뒤 ...
    {
      id: 'st_l1', no: 9, title: '리노 ① — 철학 · 지수 기준봉 · 스마트머니 · 스윙 ABCD', tag: '🎯 리노 · 일봉·스윙',
      why: '보조지표 없이 지수 기준봉으로 장세 비중을 정하고, 스마트머니 2패턴·역사적 거래량 1~3일차·스윙 ABCD로 일봉 자리를 고릅니다.',
      items: [
        { k: 'lm:R1+R2', type: 'lessonMulti', store: 'l-lessons', base: '#l/', ids: ['R1', 'R2'], title: '[리노] 3대 철학(R1) · 차트·HTS 연결(R2)', goal: '두 레슨 완료', href: '#l/learn/R1', altHref: '#l/learn/R2', altText: 'R2 차트·HTS' },
        { k: 'l:R3', type: 'lesson', store: 'l-lessons', base: '#l/', id: 'R3', title: '[리노] 지수 기준봉 · 120선 · 디커플링 (R3)', goal: '레슨 완료', href: '#l/learn/R3' },
        { k: 'sc:l-regime', type: 'scene', course: 'l', id: 'l-regime', min: 80, title: '[리노] 지수 기준봉 · 장세별 비중', goal: '실전 80점 이상', href: '#l/train/scene/l-regime', altHref: '#l/train/scene/l-regime/practice', altText: '실전 평가' },
        { k: 'lm:R4+R5', type: 'lessonMulti', store: 'l-lessons', base: '#l/', ids: ['R4', 'R5'], title: '[리노] 스마트머니(R4) · 거래량 1~3일차(R5)', goal: '두 레슨 완료', href: '#l/learn/R4', altHref: '#l/learn/R5', altText: 'R5 거래량 1~3일차' },
        { k: 'sc:l-smart', type: 'scene', course: 'l', id: 'l-smart', min: 80, title: '[리노] 스마트머니 2패턴 · 주도주 소멸', goal: '실전 80점 이상', href: '#l/train/scene/l-smart', altHref: '#l/train/scene/l-smart/practice', altText: '실전 평가' },
        { k: 'sc:l-vol3', type: 'scene', course: 'l', id: 'l-vol3', min: 80, title: '[리노] 거래량 폭발 1~3일차 · 상한가 이탈', goal: '실전 80점 이상', href: '#l/train/scene/l-vol3', altHref: '#l/train/scene/l-vol3/practice', altText: '실전 평가' },
        { k: 'l:R6', type: 'lesson', store: 'l-lessons', base: '#l/', id: 'R6', title: '[리노] 스윙 ABCD · 20일선 기울기 (R6)', goal: '레슨 완료', href: '#l/learn/R6' },
        { k: 'sc:l-abcd', type: 'scene', course: 'l', id: 'l-abcd', min: 80, title: '[리노] ABCD 구간 · D+2 · 20일선 턴', goal: '실전 80점 이상', href: '#l/train/scene/l-abcd', altHref: '#l/train/scene/l-abcd/practice', altText: '실전 평가' },
      ],
    },
    {
      id: 'st_l2', no: 10, title: '리노 ② — 호가창 · 관성 단타 · 종가·시초가 · 종합', tag: '🎯 리노 · 실전 대응',
      why: '매도 우위 비율 전환과 체결 발동, 관성·털기·전고점 분기, 종베 30~50% 익일 리듬과 시가갭 대응을 실전 화면으로 익힙니다.',
      items: [
        { k: 'lm:R7+R8', type: 'lessonMulti', store: 'l-lessons', base: '#l/', ids: ['R7', 'R8'], title: '[리노] 호가 비율(R7) · 관성·전고점(R8)', goal: '두 레슨 완료', href: '#l/learn/R7', altHref: '#l/learn/R8', altText: 'R8 관성·전고점' },
        { k: 'sim:l-book', type: 'sim', id: 'l-book', min: 80, title: '[리노] 호가창 비율과 전환점', goal: '실전 80점 이상', href: '#l/train/l-book/guide', altHref: '#l/train/l-book/practice', altText: '실전 연습' },
        { k: 'sim:l-inertia', type: 'sim', id: 'l-inertia', min: 80, title: '[리노] 관성 · 털기 · 하락 함정', goal: '실전 80점 이상', href: '#l/train/l-inertia/guide', altHref: '#l/train/l-inertia/practice', altText: '실전 연습' },
        { k: 'sim:l-high', type: 'sim', id: 'l-high', min: 80, title: '[리노] 전고점 돌파 — 추격 vs 매도', goal: '실전 80점 이상', href: '#l/train/l-high/guide', altHref: '#l/train/l-high/practice', altText: '실전 연습' },
        { k: 'lm:R9+R10', type: 'lessonMulti', store: 'l-lessons', base: '#l/', ids: ['R9', 'R10'], title: '[리노] 종가 30~50%(R9) · 시가갭(R10)', goal: '두 레슨 완료', href: '#l/learn/R9', altHref: '#l/learn/R10', altText: 'R10 시가갭' },
        { k: 'sim:l-jongga', type: 'sim', id: 'l-jongga', min: 80, title: '[리노] 종가베팅 다음 날 시초가', goal: '실전 80점 이상', href: '#l/train/l-jongga/guide', altHref: '#l/train/l-jongga/practice', altText: '실전 연습' },
        { k: 'sim:l-leader', type: 'sim', id: 'l-leader', min: 80, title: '[리노] 대장주 출현 — 후발주 정리', goal: '실전 80점 이상', href: '#l/train/l-leader/guide', altHref: '#l/train/l-leader/practice', altText: '실전 연습' },
        { k: 'sim:l-gap', type: 'sim', id: 'l-gap', min: 80, title: '[리노] 가는 갭 · 죽는 갭 · 디커플링', goal: '실전 80점 이상', href: '#l/train/l-gap/guide', altHref: '#l/train/l-gap/practice', altText: '실전 연습' },
        { k: 'lm:R11+R12', type: 'lessonMulti', store: 'l-lessons', base: '#l/', ids: ['R11', 'R12'], title: '[리노] 분할·리스크(R11) · 장세 매트릭스(R12)', goal: '두 레슨 완료', href: '#l/learn/R11', altHref: '#l/learn/R12', altText: 'R12 장세 매트릭스' },
        { k: 'sc:l-split', type: 'scene', course: 'l', id: 'l-split', min: 80, title: '[리노] 분할매매 · 리스크 관리', goal: '실전 80점 이상', href: '#l/train/scene/l-split', altHref: '#l/train/scene/l-split/practice', altText: '실전 평가' },
        { k: 'sc:l-matrix', type: 'scene', course: 'l', id: 'l-matrix', min: 80, title: '[리노] 장세 매트릭스 종합 — 섞어 풀기', goal: '실전 80점 이상', href: '#l/train/scene/l-matrix', altHref: '#l/train/scene/l-matrix/practice', altText: '실전 평가' },
      ],
    },
    {
      id: 'st9', no: 11, title: '최종 졸업 — 하루 실전 풀코스 (스캘핑 · 리노)', tag: '🏆 전 과정 통합',
      why: '스캘핑 하루 실전(DB·시황·골든타임·종가)과 리노 하루 실전(지수 국면·일봉 선별·호가/관성·종베 리듬)을 모두 완주합니다.',
      items: [
        { k: 'l:L16', type: 'lesson', id: 'L16', title: '[스캘핑] 절대 금지 10계명 & 체크리스트 (L16)', goal: '레슨 완료', href: '#learn/L16' },
        { k: 'day:1', type: 'day', lv: 1, min: 0, title: '[하루 실전] 1단계 (가이드 모드) 완주', goal: '1회 이상 완료', href: '#train/day' },
        { k: 'day:2', type: 'day', lv: 2, min: 70, title: '[하루 실전] 2단계 (힌트 모드) 통과', goal: '70점 이상', href: '#train/day' },
        { k: 'day:3', type: 'day', lv: 3, min: 75, title: '[하루 실전] 3단계 (실전 · 20초 타이머) 졸업', goal: '75점 이상', href: '#train/day' },
        { k: 'lday:1', type: 'day', course: 'l', lv: 1, min: 0, title: '[리노 하루] 1단계 (가이드 모드) 완주', goal: '1회 이상 완료', href: '#l/train/day' },
        { k: 'lday:3', type: 'day', course: 'l', lv: 3, min: 75, title: '[리노 하루] 3단계 (실전 · 20초 타이머) 졸업', goal: '75점 이상', href: '#l/train/day' },
      ],
    },
```

### 1-2. `evalItem`, `RESET_KEYS`, `onMissionScreen`, `view` 수정 초안
```js
  function evalItem(it) {
    if (it.type === 'lesson') {
      const lessons = MT.store.get(it.store || 'lessons', {});
      const ok = !!lessons[it.id];
      return { done: ok, status: ok ? '완료' : '미완료', nextHref: it.href };
    }
    if (it.type === 'lessonMulti') {
      const lessons = MT.store.get(it.store || 'lessons', {});
      const base = it.base || '#';
      const doneCnt = it.ids.filter((id) => !!lessons[id]).length;
      const ok = doneCnt === it.ids.length;
      const firstTodo = it.ids.find((id) => !lessons[id]) || it.ids[0];
      return { done: ok, status: ok ? '모두 완료' : doneCnt + ' / ' + it.ids.length + ' 완료', nextHref: base + 'learn/' + firstTodo };
    }
    // ... hts, pad, scene, sim 기존 유지 ...
    if (it.type === 'day') {
      const dg = it.course === 'l'
        ? (MT.leenoDay && MT.leenoDay.load ? MT.leenoDay.load() : MT.store.get('l-day-run', { days: [] }))
        : (MT.day && MT.day.load ? MT.day.load() : MT.store.get('day-run', { days: [] }));
      const runs = (dg.days || []).filter((d) => d.lv === it.lv);
      const best = runs.length ? Math.max(...runs.map((d) => (d.parts && d.parts.sum) || 0)) : null;
      const ok = best != null && best >= it.min;
      return { done: ok, status: best != null ? '최고 ' + best + '점 (' + runs.length + '회)' : '미완료', nextHref: it.href };
    }
    return { done: false, status: '미완료', nextHref: it.href };
  }

  const RESET_KEYS = [
    'lessons', 'lessonAt', 'results', 'c-scene', 't-scene', 'h-scene',
    'l-lessons', 'l-lessonAt', 'l-scene', 'l-day-run', 'l-day-draft',
    'pad', 'hts', 'htsTour', 'htsTourDone', 'day-run', 'day-draft', 'curLastKey', 'curActive',
  ];

  function onMissionScreen(it, hash) {
    if (hash == null) return true;
    const cur = baseOf(hash);
    const base = it.base || '#';
    const cands = [it.href, it.altHref]
      .concat(it.ids ? it.ids.map((id) => base + 'learn/' + id) : [])
      .filter(Boolean).map(baseOf);
    return cands.some((c) => cur === c || cur.indexOf(c + '/') === 0);
  }

  // view() 내부 lessonMulti 칩 렌더 (기존 L378 교체)
  // const lsMap = MT.store.get(item.store || 'lessons', {});
  // const base = item.base || '#';
  // item.ids.map((id) => { const fin = !!lsMap[id]; return h('a', { class: 'btn small' + (ev.done || fin ? ' ghost' : ''), href: base + 'learn/' + id, onclick: () => start(item.k), 'aria-label': id + (fin ? ' 완료' : ' 미완료') }, [(fin ? '✓ ' : '') + id]); })
```

---

## 2. `scalping-trainer/js/leeno/day-l-run.js` 초안 (코어 로직, DOM 없음)

```js
/* 리노 하루 실전 — 흐름 · 장세별 판 후보 · 채점 · 저장 (화면 없음, node 시험 가능).
   흐름: ① 장 전 지수 국면·비중(20) → ② 일봉·주봉 종목 선별(20) → ③ 장중 실전 판들(40)
        → ④ 오후 종가·오버나이트 점검(10) → ⑤ 복기 + 규칙(10) = 100점.
   매매 판의 시세·채점은 기존 MT.leeno.scenarios와 MT.scoreRun을 그대로 쓴다. */
(function (root) {
  const MT = root.MT;
  const L = MT.leeno = MT.leeno || {};
  const LD = MT.leenoDay = MT.leenoDay || {};

  // 리노 5대 장세(MT.leeno.MATRIX 순서): 0 강세 · 1 횡보 · 2 약세/저항 · 3 극단 악재 · 4 재료 노출일
  LD.REGIMES = [
    { ri: 0, kind: 'bull',   name: '강세장 (이평선 돌파·안착)',   size: 'full',  wText: '80~100%' },
    { ri: 1, kind: 'box',    name: '횡보·박스권',                  size: 'std',   wText: '50~70%' },
    { ri: 2, kind: 'resist', name: '약세장·지수 저항',             size: 'half',  wText: '40~50%' },
    { ri: 3, kind: 'panic',  name: '극단적 변동성·악재',           size: 'small', wText: '15~20% (1/5~1/6)' },
    { ri: 4, kind: 'news',   name: '재료 노출일 (호재 발표일)',    size: 'small', wText: '소액 (갭 전량 익절)' },
  ];

  // 신호 카드 대응 선택지 (5종)
  LD.TECH = [
    ['book',   '호가 비율·발동 — 매도 우위 역전 + 체결 확인 진입'],
    ['gap',    '시가갭·디커플링 — 지지선 확인 또는 지수 역행 공략'],
    ['high',   '전고점·관성 — 초입 돌파 추격 또는 보유분 정리'],
    ['jongga', '종베 익일 대응 — 리듬 일치 불타기 / 불일치·후발주 정리'],
    ['none',   '관망·함정 배제 — 매수 우위·허수·죽는 갭·하락 중 먹기'],
  ];

  LD.SIZES = [
    ['full',  '80~100% — 강세장 확대'],
    ['std',   '50~70% — 횡보·박스권'],
    ['half',  '40~50% — 약세·저항 방어'],
    ['small', '15~20% — 소액·축소'],
    ['zero',  '0% — 관망·진입 금지'],
  ];
  LD.W = { full: 0.9, std: 0.6, half: 0.45, small: 0.2, zero: 0 };

  const NONE_VAR = {
    'l-book:매수우위함정': 1, 'l-book:허수매도벽': 1,
    'l-inertia:하락중먹기': 1, 'l-gap:죽는갭': 1, 'l-jongga:미선물급락': 1,
  };
  const HOLD_VAR = {
    'l-inertia:관성소화': 1, 'l-inertia:털기': 1, 'l-inertia:배열붕괴': 1,
    'l-high:보유자매도': 1,
  };
  LD.isHold = (r) => !!(r.variant && HOLD_VAR[r.id + ':' + r.variant]);
  LD.techOf = (id, v) => {
    if (v && NONE_VAR[id + ':' + v]) return 'none';
    if (v && HOLD_VAR[id + ':' + v]) return null; // 보유 관리 판 (기법 고르기 생략)
    if (id === 'l-book') return 'book';
    if (id === 'l-gap') return 'gap';
    if (id === 'l-high') return 'high';
    if (id === 'l-jongga' || id === 'l-leader') return 'jongga';
    return null;
  };

  // 5대 장세별 장중 판 후보 (모두 실제 scen-book.js · scen-open.js에 존재하는 id·variant)
  LD.POOL = [
    // 0 강세장
    { main: [['l-jongga', '리듬일치'], ['l-gap', '가는갭'], ['l-book', '상승형발동'], ['l-book', '비율전환'], ['l-high', '초입돌파'], ['l-inertia', '관성소화'], ['l-inertia', '털기'], ['l-high', '보유자매도']], trap: [['l-book', '허수매도벽'], ['l-gap', '죽는갭']], closeKind: 'pyramid' },
    // 1 횡보·박스권
    { main: [['l-jongga', '리듬일치'], ['l-jongga', '리듬불일치'], ['l-leader', '대장주출현'], ['l-book', '비율전환'], ['l-gap', '가는갭'], ['l-high', '보유자매도'], ['l-high', '돌파실패'], ['l-inertia', '배열붕괴']], trap: [['l-book', '매수우위함정'], ['l-book', '허수매도벽']], closeKind: 'wick' },
    // 2 약세장·지수 저항
    { main: [['l-gap', '디커플링'], ['l-jongga', '리듬불일치'], ['l-leader', '대장주출현'], ['l-book', '비율전환'], ['l-inertia', '배열붕괴'], ['l-high', '돌파실패']], trap: [['l-book', '매수우위함정'], ['l-inertia', '하락중먹기'], ['l-gap', '죽는갭']], closeKind: 'cut' },
    // 3 극단 변동성·악재
    { main: [['l-gap', '디커플링'], ['l-jongga', '리듬불일치'], ['l-inertia', '배열붕괴'], ['l-book', '비율전환']], trap: [['l-inertia', '하락중먹기'], ['l-book', '매수우위함정'], ['l-gap', '죽는갭']], closeKind: 'fut', closeSim: ['l-jongga', '미선물급락'] },
    // 4 재료 노출일 (호재 발표일)
    { main: [['l-jongga', '재료노출일'], ['l-leader', '대장주출현'], ['l-high', '보유자매도'], ['l-book', '상승형발동'], ['l-gap', '가는갭']], trap: [['l-gap', '죽는갭'], ['l-book', '허수매도벽']], closeKind: 'wick' },
  ];

  LD.sizeOk = function (ri, tech) {
    if (tech === 'none') return ['zero'];
    if (tech === 'jongga') return [LD.REGIMES[ri].size, 'small']; // 종베 익일 대응은 장세 비중 또는 소액 정리 허용
    return [LD.REGIMES[ri].size];
  };

  // 신호 카드 설명 (기법 이름 숨김, 시각·가격·수급 사실만)
  LD.CARD = {
    'l-book': (n) => '09:35 ' + n.tgt + ' — 장 초반 오른 뒤 호가 총잔량과 체결 속도가 변하고 있습니다.',
    'l-inertia': (n, v) => v === '하락중먹기'
      ? '09:35 ' + n.tgt + ' — 오늘 −7%대 하락 중 윗호가에 큰 덩어리 물량이 걸립니다.'
      : '09:35 보유 중인 ' + n.tgt + ' — 단기 이평과 목표 매도벽 사이에서 큰 체결이 나옵니다.',
    'l-high': (n, v) => v === '보유자매도'
      ? '09:35 눌림에서 매수해 보유 중인 ' + n.tgt + ' — 전고점 점선에 다가갑니다.'
      : '09:35 일봉 큰 추세 초입의 ' + n.tgt + ' — 전고점 바로 아래에서 수렴 중입니다.',
    'l-jongga': (n, v) => v === '재료노출일'
      ? '09:00 어제 20% 종가베팅한 ' + n.tgt + ' — 오늘이 호재 발표일이며 시초가 +5%대 갭 출발입니다.'
      : '09:00 어제 목표의 40%만 종가베팅한 ' + n.tgt + ' — 시초가 거래량과 시가 점선 돌파 여부를 봅니다.',
    'l-leader': (n) => '09:00 어제 종가베팅한 후발주 ' + n.tgt + ' 보유 중 — 같은 섹터 다른 종목이 거래대금을 터뜨립니다.',
    'l-gap': (n, v) => v === '디커플링'
      ? '10:05 지수가 계속 흘러내리는 가운데 ' + n.tgt + ' — 보합권에서 저점을 높이며 시가 매물을 소화합니다.'
      : '09:00 +5~6% 시가갭으로 출발한 ' + n.tgt + ' — 개장 직후 밀린 뒤 저점 흐름을 확인합니다.',
  };

  const shuf = (r, a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  LD.daySeed = (d, lv) => { const x = d || new Date(); return (x.getFullYear() * 10000 + (x.getMonth() + 1) * 100 + x.getDate()) * 10 + lv + 700000; };

  LD.plan = function (seed, lv, o) {
    o = o || {};
    const r = MT.rng(seed);
    const LVS = (MT.day && MT.day.LEVELS) || [{ n: 1, rounds: 3, maxStops: 3 }, { n: 2, rounds: 4, maxStops: 3 }, { n: 3, rounds: 5, maxStops: 2 }];
    const LV = LVS[lv - 1];
    const ri = o.ri != null ? o.ri : r.int(0, 4);
    const P = LD.POOL[ri];
    // 재료 노출일은 첫 판에 l-jongga:재료노출일 고정, 그 외엔 셔플
    const must = ri === 4 ? [['l-jongga', '재료노출일']] : [];
    const rest = shuf(r, P.main.filter((p) => !must.some((m) => m[0] === p[0] && m[1] === p[1])));
    const picks = must.concat(rest.slice(0, Math.max(1, LV.rounds - 1 - must.length)));
    picks.push(r.pick(P.trap));
    const rounds = picks.map((p, i) => {
      const sd = seed * 7 + i * 101 + 13;
      const b = MT.scenarioById(p[0]).build(sd, p[1]);
      return { id: p[0], variant: b.variantName, seed: sd, at: b.spec.clockStart || '09:30:00', i: i };
    });
    rounds.sort((a, b) => a.at.localeCompare(b.at)).forEach((x, i) => { x.i = i; });
    return {
      seed: seed, lv: lv, ri: ri,
      regimeKind: ri === 2 && r() < 0.5 ? 'base' : LD.REGIMES[ri].kind,
      pickSeed: seed * 3 + 19,
      rounds: rounds,
      close: P.closeSim ? { id: P.closeSim[0], variant: P.closeSim[1], seed: seed * 7 + 1999 } : { kind: P.closeKind, seed: seed * 7 + 1999 },
    };
  };

  LD.buildRound = function (day, round) {
    const built = MT.scenarioById(round.id).build(round.seed, round.variant);
    const tgt = built.spec.stocks.tgt ? built.spec.stocks.tgt.name : '가상종목';
    return { built: built, names: { tgt: tgt } };
  };

  // ---------- 점수 ----------
  LD.scoreRegime = (ri, ans) => {
    const r = ans.ri === ri ? 12 : 0;
    const s = ans.size === LD.REGIMES[ri].size ? 8 : 0;
    return { regime: r, size: s, total: r + s };
  };
  LD.scorePick = (okCnt, totalCnt) => ({ ok: okCnt, n: totalCnt, total: totalCnt ? Math.round(20 * okCnt / totalCnt) : 20 });
  LD.scoreRound = function (day, round, pick, res) {
    const tech = LD.techOf(round.id, round.variant);
    const trade = res ? res.score : 0;
    if (!tech) return { tech: null, size: null, trade: trade, total: trade };
    const t = pick && pick.tech === tech ? 25 : 0;
    const s = pick && LD.sizeOk(day.ri, tech).includes(pick.size) ? 15 : 0;
    return { tech: t, size: s, trade: trade, total: t + s + Math.round(trade * 0.6) };
  };
  LD.BASE = 1e7;
  LD.roundWon = (pnlPct, pick, bought) => { if (!bought) return 0; const w = pick ? (LD.W[pick.size] || 0.2) : 0.45; return Math.round(pnlPct / 100 * w * LD.BASE); };
  LD.total = function (st) {
    const rs = st.results.filter((x) => !x.skipped);
    const inDay = rs.length ? rs.reduce((a, x) => a + x.score.total, 0) / rs.length : 0;
    const rule = Math.max(0, 10 - st.violations.length * 5);
    const close = st.close ? (st.close.skipped ? 10 : Math.round(st.close.score / 10)) : 10;
    const parts = {
      regime: st.regime ? st.regime.total : 0,
      pick: st.pick ? st.pick.total : 0,
      trade: Math.round(inDay * 0.4),
      rule: rule,
      close: close,
    };
    parts.sum = parts.regime + parts.pick + parts.trade + parts.rule + parts.close;
    return parts;
  };
  LD.weakest = function (st) {
    const p = LD.total(st);
    const rate = [['regime', p.regime / 20], ['pick', p.pick / 20], ['trade', p.trade / 40], ['rule', p.rule / 10], ['close', p.close / 10]].sort((a, b) => a[1] - b[1]);
    const k = rate[0][0];
    const bad = st.results.filter((x) => !x.skipped).sort((a, b) => a.score.total - b.score.total)[0];
    const go = {
      regime: ['지수 국면·장세 비중', '#l/train/scene/l-regime', '지수 기준봉 · 장세별 비중 훈련'],
      pick:   ['일봉·주봉 종목 선별', '#l/train/scene/l-smart', '스마트머니·ABCD 판별 훈련'],
      trade:  ['장중 호가·관성·시초가 대응', bad ? '#l/train/' + bad.id + '/practice' : '#l/train', bad ? (MT.scenarioById(bad.id) || {}).title + ' 훈련' : '리노 훈련 목록'],
      rule:   ['리스크 규칙 (함정 배제 · 연속 손절 멈춤)', '#l/train/scene/l-split', '분할매매·리스크 관리 훈련'],
      close:  ['오후 종가·오버나이트 판단', '#l/train/l-jongga/practice', '종가베팅 다음 날 시초가 훈련'],
    }[k];
    return { key: k, rate: rate[0][1], name: go[0], href: go[1], label: go[2] };
  };

  // ---------- 저장: 'l-day-run' (최근 30일) + 'l-day-draft' ----------
  const KEY = 'l-day-run', DRAFT = 'l-day-draft';
  LD.REFLECT_TAGS = ['#원칙준수', '#매수우위함정진입', '#비중과다', '#물타기', '#재료노출일욕심', '#리듬불일치버팀'];
  LD.load = () => Object.assign({ level: 1, rec: 1, days: [], tech: {}, codex: {}, reflect: {} }, MT.store.get(KEY, {}));
  LD.save = (g) => MT.store.set(KEY, g);
  LD.loadDraft = () => MT.store.get(DRAFT, null);
  LD.saveDraft = (d) => MT.store.set(DRAFT, d);
  LD.clearDraft = () => MT.store.set(DRAFT, null);
  LD.record = function (st) {
    const g = LD.load(), p = LD.total(st);
    g.days.push({ at: Date.now(), seed: st.day.seed, lv: st.day.lv, ri: st.day.ri, parts: p, won: st.won, stopped: !!st.stopped, weak: LD.weakest(st).key });
    if (g.days.length > 30) g.days = g.days.slice(-30);
    st.results.filter((x) => !x.skipped).forEach((x) => {
      if (x.tech && x.pick) {
        const t = g.tech[x.tech] = g.tech[x.tech] || { n: 0, ok: 0, n3: 0, ok3: 0 };
        const ok = x.pick.tech === x.tech ? 1 : 0;
        t.n++; t.ok += ok; if (st.day.lv === 3) { t.n3++; t.ok3 += ok; }
      }
      const k = x.id + ':' + x.variant, c = g.codex[k] = g.codex[k] || { seen: 0, best: 0 };
      c.seen++; c.best = Math.max(c.best, x.score.total);
    });
    let up = false;
    if (p.sum >= 80 && st.day.lv >= (g.rec || 1) && st.day.lv < 3) { g.rec = st.day.lv + 1; g.level = g.rec; up = true; }
    LD.save(g);
    return { g: g, up: up };
  };
  LD.newState = (day) => ({ day: day, regime: null, pick: null, results: [], close: null, violations: [], losses: 0, stopped: false, won: 0, hints: 0 });
})(typeof window !== 'undefined' ? window : globalThis);
```

---

## 3. `scalping-trainer/js/leeno/day-l-view.js` 핵심 구조 초안

> 기존 `MT.day.LEVELS`, `MT.day.guide`, `MT.trainView`, `MT.dailyChart`, `MT.leeno.scenes`, `MT.curriculum.nextCard`를 복사하지 않고 그대로 호출합니다. 전체 길이는 약 450줄(700줄 제한 이내)로 유지합니다.

```js
/* 리노 하루 실전 화면: #l/train/day — 메뉴 → ① 지수 국면 → ② 종목 선별 → ③ 장중 판들 → ④ 종가·리스크 → ⑤ 복기. */
(function (root) {
  const MT = root.MT;
  const LD = MT.leenoDay;
  const D = MT.day; // LEVELS, guide, fill 재사용
  const h = (...a) => MT.h(...a);
  const STG = ['지수 국면', '종목 선별', '장중 대응', '종가·리스크', '복기'];

  function menu(view) {
    // 단계 선택(D.LEVELS), 임시 저장 이어하기(LD.loadDraft), 오늘의 하루 / 새 하루,
    // 실력표(최근 10일 5개 고리 평균), 리노 상황 도감(6대본 19변형) 표시
  }

  function play(view, lv, seed, o) {
    const L = D.LEVELS[lv - 1];
    const day = (o && o.resume) ? o.resume.day : LD.plan(seed, lv);
    const st = (o && o.resume) ? Object.assign(LD.newState(day), o.resume.st, { day }) : LD.newState(day);
    // ① 지수 국면: MT.leeno.scenes('l-regime')의 차트 생성 결과 + 재료 노출일 칩 표시,
    //    1단계는 D.guide(body, steps)로 짚어 주고 2단계는 💡 장세 매트릭스 팝업 힌트 제공
    // ② 종목 선별: l-smart · l-vol3 · l-abcd에서 3문제 추출해 일봉·주봉 판별 (20점)
    // ③ 장중 대응: roundAt(i)에서 LD.CARD로 신호 카드 제시(3단계 20초 타이머),
    //    LD.TECH + LD.SIZES 선택 후 MT.trainView(box, round.id, { mode: L.sim, built, showIntro: false, hideQuit: true, betWon, onFinish }) 호출
    //    연속 손절 >= L.maxStops 시 매매 중단(브레이크) 확인
    // ④ 종가·리스크: day.close.id('l-jongga:미선물급락')면 MT.trainView 실행,
    //    그 외엔 l-split(pyramid/wick/cut/fut) 1문제로 14:50 오버나이트 판단 (10점)
    // ⑤ 복기: LD.record(st) → 5개 고리 사슬 점수 + 가장 약한 고리 링크 +
    //    MT.curriculum && MT.curriculum.nextCard ? MT.curriculum.nextCard() : null +
    //    판별 해설(guide)·다시 풀기(practice) + 리노 회고 태그
  }

  let cur = null;
  MT.leenoDayView = function (view) { cur = null; menu(view); return () => { if (cur) cur(); cur = null; }; };
  LD.play = play; // 시험용 진입점
})(typeof window !== 'undefined' ? window : globalThis);
```

---

## 4. 기존 파일 최소 연결 초안

### 4-1. `scalping-trainer/js/leeno/course-l.js`
```js
// L1~L3 주석 정리:
/* 리노 과정 — 다섯 번째 과정(탭). 주소 #l/..., 저장 키 'l-'.
   전체 커리큘럼(#curriculum) 9~11단계에 통합되며, 리노 하루 실전(#l/train/day)과 연동된다.
   시뮬레이터 상황은 MT.leeno.scenarios에 두어 스캘핑 훈련 목록과 섞이지 않게 한다. */

// home() · trainList()에 진입 카드 1개 추가:
if (MT.leenoDay && MT.leenoDayView) {
  const lg = MT.leenoDay.load(), last = lg.days[lg.days.length - 1];
  MT.put(view, h('a', { class: 'card pg-entry', href: '#l/train/day' }, [
    h('div', { class: 'c-top' }, [
      h('b', null, ['📅 리노 하루 실전']),
      h('span', { class: 'tag' }, [(lg.level || 1) + '단계' + (last ? ' · 최근 ' + last.parts.sum + '점' : '')]),
    ]),
    h('p', null, ['장 전 지수 국면 → 일봉·주봉 종목 선별 → 장중 호가·관성·시초가(기법 숨김) → 오후 종가·오버나이트 → 복기. 3단계.']),
  ]));
}

// stats() '이 과정 기록 지우기' 키 목록(L160)에 'l-day-run', 'l-day-draft' 추가

// MT.leenoRoute (L165~L174):
MT.leenoRoute = function (view, parts) {
  const top = parts[0] || 'home';
  if (top === 'learn') { if (parts[1]) MT.lessonView(view, parts[1], C); else MT.lessonList(view, C); }
  else if (top === 'train' && parts[1] === 'day' && MT.leenoDayView) return MT.leenoDayView(view);
  else if (top === 'train' && parts[1] === 'scene') return MT.sceneView(view, parts[2], parts[3] === 'practice' ? 'practice' : 'guide', C);
  else if (top === 'train') trainList(view);
  else if (top === 'quiz') MT.quizView(view, parts[1], parts[2], C);
  else if (top === 'stats') stats(view);
  else home(view);
  return null;
};
```

### 4-2. `scalping-trainer/index.html` (`course-l.js` 앞 2줄 추가)
```html
<script src="js/leeno/day-l-run.js"></script>
<script src="js/leeno/day-l-view.js"></script>
<script src="js/leeno/course-l.js?v=07829883"></script>
```
> `app.js:255`는 `#l/train/day` 요청 시 `MT.scenarioById('day')`가 `undefined`이므로 별도 수정 없이 `MT.leenoRoute`로 전달합니다.
