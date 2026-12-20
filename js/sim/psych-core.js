/* 심리·수급 해석 (v17): "왜 이렇게 대응하나" — 규칙 이유('왜 그런가요?')와 따로 둔 별도 항목.
   데이터: psych-sources.js(출처·기법 공통 배경) + psych-data-a/b/c.js(상황별 mind·flow·why·trap·sources).
   보이는 곳: 판이 끝난 결과 화면(모든 모드) · 가이드 모드 말풍선 안 접기. 힌트·실전 연습 중에는 만들지 않는다. */
(function (root) {
  const MT = root.MT;
  const ROWS = [['mind', '참여자 심리'], ['flow', '가격·수급 흐름'], ['why', '대응이 맞는 이유'], ['trap', '틀리는 경우(함정)']];

  MT.psychOf = function (scenId, variant) {
    const d = MT.psychData && MT.psychData[scenId] && MT.psychData[scenId][variant];
    if (!d) return null;
    const src = (d.sources || []).map((id) => (MT.psychSources || {})[id]).filter(Boolean);
    return { common: (MT.psychCommon || {})[scenId] || '', mind: d.mind, flow: d.flow, why: d.why, trap: d.trap, sources: src };
  };

  // opt: { cls: 'r-psych' | 'g-psych', open, compact(공통 배경 생략) }
  MT.psychCard = function (h, scenId, variant, opt) {
    const p = MT.psychOf(scenId, variant);
    if (!p) return null;
    const o = opt || {};
    return h('details', { class: 'psych-box ' + (o.cls || ''), open: !!o.open }, [
      h('summary', null, ['왜 이렇게 대응하나 (심리·수급)']),
      !o.compact && p.common ? h('p', { class: 'psych-common' }, [p.common]) : null,
      h('dl', { class: 'psych-dl' }, ROWS.map(([k, lab]) => h('div', { class: k === 'trap' ? 'psych-trap' : null }, [h('dt', null, [lab]), h('dd', null, [p[k]])]))),
      p.sources.length ? h('p', { class: 'psych-src' }, ['근거: ' + p.sources.map((s) => s.label).join(' · ')]) : null,
    ]);
  };
})(typeof window !== 'undefined' ? window : globalThis);
