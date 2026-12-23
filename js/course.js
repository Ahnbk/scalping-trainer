/* 과정(코스): 스캘핑 단타 / 대형주 추세. 같은 화면(배우기·퀴즈·장면 훈련)을 과정 값만 바꿔 쓴다.
   base = 주소 앞부분, key = 저장 키 앞부분. 내용은 늦게 읽히는 파일에 있어 getter로 가져온다. */
(function (root) {
  const MT = root.MT;
  MT.courses = {
    s: { id: 's', name: '스캘핑 단타', short: '스캘핑', brand: '스캘핑 훈련', base: '#', key: '', book: '책', mental: true,
      get lessons() { return MT.lessons; }, get bank() { return MT.quizBank; }, get drills() { return MT.drills; },
      get drillNames() { return MT.drillNames; }, get scenes() { return MT.sceneDrills || []; },
      drillDesc: '안전 베팅 한도, 프로그램 강도, 기대값, 호가 비율, 시간대, 종가 베팅 판단 등. 매번 숫자가 바뀝니다.' },
    t: { id: 't', name: '대형주 추세추종', short: '대형주 추세', brand: '대형주 추세', base: '#t/', key: 't-', book: '마스터북', mental: false,
      get lessons() { return (MT.trend && MT.trend.lessons) || []; }, get bank() { return MT.trend && MT.trend.quizBank ? MT.trainBank(MT.trend.quizBank, (q) => /^tqc/.test(q.id)) : []; }, // tqc* = 스캘핑 qc*와 같은 문제 (L17 = T23)
      get fullBank() { return (MT.trend && MT.trend.quizBank) || []; },
      get drills() { return (MT.trend && MT.trend.drills) || {}; }, get drillNames() { return (MT.trend && MT.trend.drillNames) || {}; },
      get scenes() { return (MT.trend && MT.trend.scenes) || []; },
      drillDesc: '손실 역산 비중, 지수 국면별 비중, 정량 필터, 30% 페이백·-10% 휴식, 50% 인출, 손익비 기대값. 매번 숫자가 바뀝니다.' },
  };
  // 어디까지 배웠나: 과정마다 { last: 마지막에 본 레슨, pos: { 레슨: 보던 카드 번호 } } 하나만 저장 (카드 번호 = cards.length 이면 확인 문제)
  const K = 'lessonAt';
  const at = (C) => { const a = MT.store.get(C.key + K, {}); return { last: a.last || null, pos: a.pos || {} }; };
  MT.lessonPos = (C, L) => Math.max(0, Math.min(L.cards.length, +at(C).pos[L.id] || 0));
  MT.lessonSave = function (C, L, i) { // i = null: 끝까지 마침
    const a = at(C), done = MT.store.get(C.key + 'lessons', {})[L.id];
    if (i === 0 && done) { delete a.pos[L.id]; } // 마친 레슨을 열어만 본 것은 기억하지 않는다
    else { a.last = L.id; if (i == null) delete a.pos[L.id]; else a.pos[L.id] = i; }
    MT.store.set(C.key + K, a);
  };
  // 이어서 배울 곳: 보던 레슨 → 마지막에 마친 레슨의 다음 → 안 읽은 첫 레슨. 모두 마쳤으면 null
  MT.lessonResume = function (C) {
    const a = at(C), ls = MT.store.get(C.key + 'lessons', {}), all = C.lessons;
    let k = all.findIndex((l) => l.id === a.last);
    const reading = k >= 0 && a.pos[a.last] != null;
    if (!reading) { const n = all.findIndex((l, j) => j > k && !ls[l.id]); k = n >= 0 ? n : all.findIndex((l) => !ls[l.id]); }
    if (k < 0) return null;
    const L = all[k], c = MT.lessonPos(C, L), n = L.cards.length;
    return { lesson: L, no: k + 1, card: c, reading: c > 0, href: C.base + 'learn/' + L.id,
      text: c > 0 ? '이어서 배우기: ' + L.title + ' (' + (c >= n ? '확인 문제' : (c + 1) + '/' + n + '번째 카드') + ') →' : (a.last || Object.keys(ls).length ? '다음 레슨 읽기: ' : '첫 레슨 읽기: ') + L.title + ' →' };
  };
  // 과정 목록 화면 주소 (v32): '#learn' '#train' '#stats'는 과정과 관계없는 메뉴 첫 화면이라 스캘핑 목록은 #s/… 를 쓴다
  MT.courseHref = (C, tab) => (C.id === 's' ? '#s/' : C.base) + tab;
  // 레슨 · 훈련을 마치고 돌아갈 곳: 마지막에 보던 목록 화면 (책 5장에서 왔으면 책 5장으로). js/app.js가 목록 화면을 열 때마다 적는다
  let place = null; // { href, text, tabs: ['learn', 'train'] }
  MT.setPlace = (p) => { place = p; };
  MT.backTo = (C, tab) => (place && place.tabs.includes(tab) ? place : { href: MT.courseHref(C, tab), text: tab === 'learn' ? '레슨 목록' : '훈련 목록' });
  // 내용이 같은 레슨: 한쪽을 마치면 다른 쪽도 마친 것으로
  const TWIN = { L17: ['t', 'T23'], T23: ['s', 'L17'] };
  MT.lessonTwin = (id) => { const t = TWIN[id], C = t && MT.courses[t[0]], L = C && C.lessons.find((l) => l.id === t[1]); return L ? { C: C, L: L } : null; };
  MT.twinDone = function (id, rec) {
    const t = MT.lessonTwin(id); if (!t) return;
    const ls = MT.store.get(t.C.key + 'lessons', {}); if (ls[t.L.id]) return;
    ls[t.L.id] = Object.assign({}, rec); MT.store.set(t.C.key + 'lessons', ls);
  };
  MT.twinOnce = function () { // 예전에 한쪽만 마친 기록을 한 번만 맞춘다 (그 뒤 과정 기록을 지우면 지운 대로 둔다)
    if (MT.store.get('twin1', false)) return;
    MT.store.set('twin1', true);
    Object.keys(TWIN).forEach((id) => { const o = MT.lessonTwin(TWIN[id][1]), r = MT.store.get((o ? o.C.key : '') + 'lessons', {})[id]; if (o && r) MT.twinDone(id, r); });
  };
  MT.course = (id) => MT.courses[id] || MT.courses.s;
})(typeof window !== 'undefined' ? window : globalThis);
