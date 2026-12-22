/* 장면 훈련용 표: 머리글을 눌러 정렬 (큰 순 ▼ → 작은 순 ▲ → 원래 순서, 정렬한 칸 옆 ✕로 빼기).
   숫자 칸은 보이는 글자가 아니라 실제 값으로 정렬, 값 없는 줄은 맨 아래.
   cols: [{k, t(머리글), num(숫자 정렬), fmt(값→글), cls(값→칸 class), nosort, tip}], rows: [{...값, _spot}] */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);

  MT.sceneTable = function (cols, rows, o) {
    o = o || {};
    const keep = o.sort || {}; // 다시 그려도 정렬을 이어 가려면 o.sort 묶음을 넘긴다
    let sortK = keep.k || null, dir = keep.dir || 0; // 1 큰 순, -1 작은 순
    const wrap = h('div', { class: 'st-wrap' });
    function draw() {
      keep.k = sortK; keep.dir = dir;
      let list = rows.map((r, i) => Object.assign({ _i: i }, r));
      if (sortK && dir) {
        const c = cols.find((x) => x.k === sortK);
        list.sort((a, b) => {
          const va = a[sortK], vb = b[sortK];
          if (va == null && vb == null) return a._i - b._i; if (va == null) return 1; if (vb == null) return -1;
          if (c.num) return (vb - va) * dir || a._i - b._i;
          return String(va).localeCompare(String(vb), 'ko') * -dir || a._i - b._i;
        });
      }
      const head = h('tr', null, cols.map((c) => {
        const on = sortK === c.k && dir;
        if (c.nosort) return h('th', { scope: 'col', class: c.num ? 'n' : null }, [c.t]);
        return h('th', { scope: 'col', class: c.num ? 'n' : null, 'aria-sort': on ? (dir > 0 ? 'descending' : 'ascending') : 'none' }, [
          h('button', { type: 'button', class: 'st-sort', onclick: () => { if (sortK !== c.k) { sortK = c.k; dir = 1; } else if (dir === 1) dir = -1; else { sortK = null; dir = 0; } draw(); } }, [c.t, on ? (dir > 0 ? ' ▼' : ' ▲') : '']),
          on ? h('button', { type: 'button', class: 'st-x', 'aria-label': '정렬 빼기', onclick: () => { sortK = null; dir = 0; draw(); } }, ['✕']) : null,
        ]);
      }));
      const body = list.map((r) => h('tr', { 'data-spot': r._spot || null, class: r._cls || null }, cols.map((c) => {
        const v = r[c.k];
        return h(c.k === cols[0].k ? 'th' : 'td', { scope: c.k === cols[0].k ? 'row' : null, class: (c.num ? 'n ' : '') + (c.cls ? c.cls(v, r) || '' : ''), 'data-spot': r._spot ? r._spot + ':' + c.k : null }, [v == null ? '–' : c.fmt ? c.fmt(v, r) : String(v)]);
      })));
      wrap.replaceChildren(h('table', { class: 'st' + (o.cls ? ' ' + o.cls : '') }, [o.caption ? h('caption', null, [o.caption]) : null, h('thead', null, [head]), h('tbody', null, body)]));
    }
    draw();
    return wrap;
  };
  // 항목·내용 두 칸 판 (시황판·계좌판): rows = [[항목, 내용, 칸 class, 볼 곳 spot]]
  MT.sceneBoard = (rows, caption) => MT.sceneTable([{ k: 'k', t: '항목', nosort: true }, { k: 'v', t: '내용', nosort: true, cls: (v, x) => x.c || '' }],
    rows.map((x) => ({ k: x[0], v: x[1], c: x[2] || '', _spot: x[3] })), { caption: caption, cls: 'board' });
  MT.sgn = (v, d) => (v > 0 ? '+' : '') + (d != null ? v.toFixed(d) : MT.fmt(v));
  MT.upDn = (v) => (v > 0 ? 'up' : v < 0 ? 'dn' : '');
})(typeof window !== 'undefined' ? window : globalThis);
