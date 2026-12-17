/* 반복 학습(상자 5칸): 맞히면 한 칸 위(다음 복습까지 날짜가 길어짐), 틀리면 1칸으로. */
(function (root) {
  const MT = root.MT;
  const GAP = [0, 1, 3, 7, 14, 30]; // 상자 번호 → 다음 복습까지 날
  // 과정 문제 중 훈련과 겹치는 것을 뺀 목록 (지우지 않음: 레슨·로드맵·기록은 전체를 씀)
  const tb = new WeakMap();
  MT.trainBank = function (all, drop) {
    const c = tb.get(all);
    if (c && c.n === all.length) return c.list;
    const list = all.filter((q) => !drop(q));
    tb.set(all, { n: all.length, list: list });
    return list;
  };

  MT.srs = {
    GAP: GAP,
    today() { return Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000); },
    answer(state, id, correct, day) {
      const d = day == null ? this.today() : day;
      const cur = state[id] || { box: 1, due: d, n: 0, miss: 0 };
      cur.n++;
      if (correct) cur.box = Math.min(5, cur.box + 1);
      else { cur.box = 1; cur.miss++; }
      cur.due = d + (correct ? GAP[cur.box - 1] : 0);
      state[id] = cur;
      return cur;
    },
    isDue(state, id, day) {
      const d = day == null ? this.today() : day;
      const s = state[id];
      return !s || s.due <= d;
    },
    load(key) { return MT.store.get((key || '') + 'srs', {}); },
    save(st, key) { MT.store.set((key || '') + 'srs', st); },
    dueCount(st, bank) {
      const d = this.today();
      return (bank || MT.quizBank).filter((q) => st[q.id] && st[q.id].due <= d).length;
    },
    newCount(st, bank) { return (bank || MT.quizBank).filter((q) => !st[q.id]).length; },
    mastered(st, bank) { return (bank || MT.quizBank).filter((q) => st[q.id] && st[q.id].box >= 4).length; },
  };
})(typeof window !== 'undefined' ? window : globalThis);
