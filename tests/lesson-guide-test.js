/* 레슨 가이드: 모든 과정 레슨의 카드별 짝 문제가 그 레슨 문제이고, 레슨 안에서 겹치지 않는다. 짝 비율을 한 줄로 보인다. */
module.exports = function (MT, ok) {
  ok(typeof MT.lessonGuidePlan === 'function' && typeof MT.wordScore === 'function', 'guide: functions loaded');
  const stat = [];
  Object.keys(MT.courses).forEach((cid) => {
    const C = MT.courses[cid];
    let cards = 0, paired = 0, bad = [];
    (C.lessons || []).forEach((L) => {
      const p = MT.lessonGuidePlan(L, C);
      cards += L.cards.length;
      const qs = p.filter(Boolean);
      paired += qs.length;
      if (p.length !== L.cards.length) bad.push(L.id + ' length');
      if (qs.some((q) => q.tag !== L.id)) bad.push(L.id + ' tag');
      if (new Set(qs).size !== qs.length) bad.push(L.id + ' dup');
      if (L.check && qs.some((q) => q.q === L.check.q)) bad.push(L.id + ' check reused');
      if (MT.lessonGuidePlan(L, C) !== p) bad.push(L.id + ' not cached');
    });
    ok(!bad.length, 'guide: plan valid ' + cid, bad.slice(0, 5).join());
    stat.push(cid + ' ' + paired + '/' + cards);
  });
  console.log('  guide paired cards ' + stat.join(' · '));
};
