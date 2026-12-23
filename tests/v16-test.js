// v16 시험: 큰 이벤트 레슨 C15·C16, 퀴즈 10문항, 장면 훈련 c-event (시각·서머타임·숫자·대응 규칙), 커리큘럼·로드맵 연결
const fs = require('fs');
const path = require('path');

module.exports = function (MT, ok) {
  const C = MT.courses.c, X = MT.cc, E = MT.eventLesson;
  const NAMES = /만쥬|전황|디앤서|이진호|이종호|원정연/;

  // 1. 레슨 위치·카드·확인 문제
  const i8 = C.lessons.findIndex((l) => l.id === 'C8');
  const l15 = C.lessons[i8 + 1], l16 = C.lessons[i8 + 2];
  ok(l15 && l15.id === 'C15' && l16 && l16.id === 'C16', 'v16 C15/C16 right after C8');
  ok(l15.part === C.lessons[i8].part && l16.part === C.lessons[i8].part, 'v16 C15/C16 same part as C8');
  ok(l15.cards.length === 7 && l16.cards.length === 6 && l15.cards.concat(l16.cards).every((c) => c.t && c.b && c.tip), 'v16 cards with tips', l15.cards.length + '/' + l16.cards.length);
  ok([l15, l16].every((l) => l.check.a >= 0 && l.check.a < l.check.opts.length), 'v16 check questions valid');
  ok(l16.guides.every((g) => { const m = decodeURIComponent(g[0]).match(/^train\/(\w+)\/guide\/(.+)$/); const s = m && MT.scenarioById(m[1]); return s && s.variants.includes(m[2]); }), 'v16 guide links point to real variants');

  // 2. 레슨 본문 숫자가 앱 기준과 맞다 (시각·주기)
  const txt = (l) => l.cards.map((c) => c.b + c.tip).join(' ');
  const t15 = txt(l15), t16 = txt(l16);
  ['03:00', '04:00', '03:30', '04:30', '21:30', '22:30', '연 8회', '3·6·9·12월', '10시 무렵', '10:30', '11:00', '15:20~15:30', '3월 둘째 일요일', '11월 첫째 일요일', '23:00', '6·12월', '2·5·8·11월', '매월 1일'].forEach((k) => ok(t15.includes(k), 'v16 C15 states ' + k));
  ok(/절반 이하/.test(t16) && /오버나잇 0%/.test(t16) && /n1/.test(t16) && /n2/.test(t16) && /n11/.test(t16) && /−3%/.test(t16), 'v16 C16 responses match app rules');

  // 3. 퀴즈 10문항 · 로드맵 · 레슨 가이드 짝짓기
  const q15 = C.bank.filter((q) => q.tag === 'C15'), q16 = C.bank.filter((q) => q.tag === 'C16');
  ok(q15.length === 5 && q16.length === 5, 'v16 quiz 5+5', q15.length + '/' + q16.length);
  ok(q15.concat(q16).every((q) => q.a >= 0 && q.a < q.opts.length && MT.road.stepOf(q) === 1), 'v16 quiz valid and road step 1');
  const p15 = MT.lessonGuidePlan(l15, C).filter(Boolean).length, p16 = MT.lessonGuidePlan(l16, C).filter(Boolean).length;
  ok(p15 >= 4 && p16 >= 4, 'v16 lesson guide pairs >= 4', p15 + '/' + p16);

  // 4. 장면 훈련 300판: 모양 · 규칙 · 정답 다양성 · 시각과 서머타임 일치 · 숫자 범위
  const dr = C.scenes.find((d) => d.id === 'c-event');
  ok(!!dr, 'v16 c-event registered');
  const ans = new Set(), tags = new Set(), why = new Set();
  let bad = 0, badTime = 0, badNum = 0;
  const DST = ['03:00', '21:30', '05:00 무렵'], STD = ['04:00', '22:30', '06:00 무렵'];
  for (let s = 1; s <= 300; s++) {
    const qs = dr.set(MT.rng(s));
    if (qs.length !== 6 || new Set(qs.map((q) => q.tag)).size !== 6) bad++;
    qs.forEach((q) => {
      if (!q.q || !q.why || q.opts.length !== 4 || new Set(q.opts).size !== 4 || !(q.a >= 0 && q.a < 4)) bad++;
      if (!q.look.length || !q.guide || (q.rule && !X.rule(q.rule))) bad++;
      ans.add(q.a); tags.add(q.tag); why.add(q.why);
    });
  }
  // 시각 검사: 이벤트 묶음을 직접 뽑아 달과 시각이 맞는지
  for (let s = 1; s <= 400; s++) {
    const r = MT.rng(s);
    E.SCENS.forEach((sc) => {
      const d = sc.make(r);
      const m = d.q.match(/^(\d+)월/) || (d.chips.join(' ').match(/(\d+)월 · 미 서머타임/));
      const dstOn = /서머타임 중/.test(d.chips.join(' ')) || /서머타임 중이라/.test(d.why);
      const times = d.rows.map((x) => x.time).join(' ');
      if (sc.k === 'tonight' || sc.k === 'days') {
        const mo = +m[1];
        const want = (mo >= 4 && mo <= 10);
        if (want !== dstOn) badTime++;
        if ((dstOn ? STD : DST).some((t) => times.includes(t))) badTime++;
      }
      if (sc.k === 'kst') {
        const mo = +m[1], want = (mo >= 4 && mo <= 10);
        const right = d.opts[d.a];
        if (!(want ? DST : STD).includes(right)) badTime++;
      }
      if (sc.k === 'tonight' && /\(금\)/.test(times) && /내일 08:00/.test(times)) badTime++;
      const spots = new Set(d.rows.map((x) => x._spot).concat(['now']));
      if (!d.look.every((l) => spots.has(l[0]))) bad++;
      const nums = (d.now + ' ' + d.chips.join(' ')).match(/[−+-]\d+\.\d%/g) || [];
      if (sc.k === 'close' && !nums.some((n) => parseFloat(n.replace('−', '-')) <= -3.05)) badNum++;
      if (sc.k === 'news' && !nums.some((n) => parseFloat(n) >= 7)) badNum++;
    });
  }
  const banned = E.SCENS.filter((sc) => sc.ban).every((sc) => { for (let s = 1; s <= 100; s++) { const q = E.eventQ(MT.rng(s), sc); if (q.opts.some((o) => o.startsWith('장중 발표 직전'))) return false; } return true; });
  ok(banned, 'v16 c-event confusable option kept out of tonight/days/close');
  ok(bad === 0, 'v16 c-event 300 seeds valid', String(bad));
  ok(badTime === 0, 'v16 c-event KST times always match US DST', String(badTime));
  ok(badNum === 0, 'v16 c-event numbers stay in answer-safe range', String(badNum));
  ok(ans.size === 4 && tags.size === 8, 'v16 c-event answer positions and 8 types', ans.size + '/' + tags.size);
  ok(why.size > 300, 'v16 c-event numbers vary between seeds', String(why.size));
  // FOMC 달은 실제 회의가 있는 달만
  ok(E.US.fomc.dst.concat(E.US.fomc.std).every((m) => [1, 3, 5, 6, 7, 9, 10, 11, 12].includes(m)), 'v16 FOMC months real');
  // 정답 규칙: 오늘 밤=c2/0%, 며칠 안=절반, 발표 전=n1, 속보=n2, 다음 날=n11
  const R = {}; E.SCENS.forEach((s) => { R[s.k] = s.rule; });
  ok(R.tonight === 'c2' && R.days === 'c2' && R.pre === 'n1' && R.news === 'n2' && R.next === 'n11' && R.close === 'c2', 'v16 c-event rule map');

  // 5. 연결 · 인명 · 줄 수
  ok(C.STAGES[2][1].includes('C15') && C.STAGES[2][1].includes('C16') && C.STAGES[2][2].includes('c-event'), 'v16 course-c stage 2 linked');
  ok(!MT.curriculum.STAGES.some((s) => s.items.concat(s.drills || []).some((it) => it.k === 'sc:c-event')), 'v24 c-event left to train tab (same as lessons C15·C16)');
  const src = fs.readFileSync(path.join(__dirname, '..', 'js/common/events-c.js'), 'utf8');
  ok(!NAMES.test(src), 'v16 no person names');
  ok(src.split('\n').length <= 700, 'v16 events-c.js <= 700 lines', String(src.split('\n').length));
};
