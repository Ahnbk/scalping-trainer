/* 새 문제 형식(두 개 비교 · 매매일지) — 공통·스캘핑·추세 과정 */
module.exports = function (MT, ok) {
  const good = (q) => q && q.opts.length >= 4 && new Set(q.opts).size === q.opts.length && q.a >= 0 && q.a < q.opts.length && q.q && q.why && q.verdict && typeof q.screen === 'function';
  ['c', 's', 't', 'b'].forEach((k) => {
    const C = MT.courses[k]; ok(typeof C.pathMix === 'function', 'formats: ' + k + ' has pathMix');
    let bad = 0; const ans = new Set(), kinds = new Set();
    for (let s = 1; s <= 300; s++) { const r = MT.rng(s * 7919 + k.charCodeAt(0)); C.pathMix(r).forEach((q) => { if (!good(q) || !C.lessons.some((L) => L.id === q.tag) || !q.know) bad++; ans.add(q.kind + q.a); kinds.add(q.kind); }); }
    ok(bad === 0 && kinds.size === 2 && ans.size >= 8, 'formats: ' + k + ' questions valid and varied', bad + ' ' + ans.size);
  });
  const txt = JSON.stringify(MT.qfmtSpecs, (key, v) => (typeof v === 'function' ? String(v) : v));
  ok(!/만쥬|전황|디앤서|이진호|이종호|원정연/.test(txt), 'formats: no person names');
};
