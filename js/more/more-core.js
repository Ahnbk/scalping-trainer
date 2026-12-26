/* 보탠 카드 · 보탠 문제 (v35 최종본 대조). 있던 레슨 뒤에 카드를 붙인다 (앞 번호가 바뀌지 않아 즐겨찾기 · 보던 자리가 그대로다).
   MT.more({ L7: [{ t, b, tip }, ...], C14: [...] }, [MT.qOf('m35b-01', 'L7', 질문, 보기, 정답번호, 왜), ...])
   레슨 id 첫 글자: L 스캘핑 · T 추세 · C 공통 · H HTS · W 퇴근 후. 문제는 그 레슨 과정의 문제 은행에 들어간다. */
(function (root) {
  const MT = root.MT, OF = {
    L: () => [MT.lessons, MT.quizBank], T: () => [MT.trend && MT.trend.lessons, MT.trend && MT.trend.quizBank], C: () => [MT.cc && MT.cc.lessons, MT.cc && MT.cc.quizBank],
    H: () => [MT.setup && MT.setup.LESSONS, MT.setup && MT.setup.BANK], W: () => [MT.night && MT.night.lessons, MT.night && MT.night.quizBank],
  };
  MT.moreAdded = { cards: [], quiz: [] };
  MT.more = function (cards, quiz) {
    Object.keys(cards || {}).forEach((id) => {
      const L = ((OF[id[0]] || (() => []))()[0] || []).find((l) => l.id === id);
      cards[id].forEach((c) => { if (L && !L.cards.some((x) => x.t === c.t)) L.cards.push(c); MT.moreAdded.cards.push({ id: id, c: c, ok: !!L }); });
    });
    (quiz || []).forEach((q) => { const b = (OF[q.tag[0]] || (() => []))()[1]; if (b) b.push(q); MT.moreAdded.quiz.push({ q: q, ok: !!b }); });
  };
})(typeof window !== 'undefined' ? window : globalThis);
