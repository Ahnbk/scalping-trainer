/* 마지막 움직임 마무리 (v25.4): 상황 대본의 마지막 구간은 끝 시각이 200초쯤으로 적혀 있어, 훈련이 끝날 때까지 정해 둔 값의
   일부만 움직였다 (급락이라면서 거의 안 밀림 → 늦게 판 손해가 안 보임). 훈련이 끝나기 2초 전까지 다 움직이게 맞춘다.
   모든 상황 파일 뒤에 읽는다. 하루 실전·수치 변동도 이 build를 거친다. */
(function (root) {
  const MT = root.MT;
  // 천천히 움직이는 것이 내용인 상황은 그대로 둔다
  const KEEP = MT.tailKeep = {
    judge: true,                                  // 움직이는 도중에 진성·허수를 고른다
    nakju: ['계속하락', '2차투매_가짜바닥', '완만하락_수직투매아님함정'], // 쫄쫄 흘러내림을 가려내는 훈련
  };
  const kept = (id, v) => KEEP[id] === true || (KEEP[id] || []).indexOf(v) >= 0;
  MT.finishTail = function (spec) {
    for (const k in spec.stocks) {
      const segs = spec.stocks[k].segs, g = segs && segs[segs.length - 1];
      if (!g || g.pct == null || g.locked || g.vi || g.to <= spec.duration || g.from === 0) continue; // 처음부터 끝까지 한 구간이면 흐름 자체가 완만한 것
      g.to = Math.max(g.from + 6, spec.duration - 2);
    }
  };
  (MT.scenarios || []).concat((MT.leeno && MT.leeno.scenarios) || []).forEach((sc) => {
    const build = sc.build;
    sc.build = function () {
      const out = build.apply(sc, arguments);
      if (!kept(sc.id, out.variantName)) MT.finishTail(out.spec);
      return out;
    };
  });
})(typeof window !== 'undefined' ? window : globalThis);
