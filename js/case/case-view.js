/* 레슨 [과거 사례] 카드 아래 실제 차트 (v20, 리노·추세 과정 공용).
   카드에 cases: '사례 묶음 이름'이 있으면 MT.caseChartBox(c)가 종목 칩 + 일봉(주봉) 차트를 붙인다.
   자료(js/case/case-charts.js, 약 150KB, tools/build_case_charts.js가 만듦)는 처음 화면에 싣지 않고 이 카드를 열 때 한 번만 불러온다.
   가이드 읽기에서는 box.setStep(줄 번호)로 지금 읽는 줄의 종목으로 바꾼다. */
(function (root) {
  const MT = root.MT = root.MT || {};
  // 자료 주소(버전 번호 포함)는 index.html의 <link data-lazy="case-charts">에 있다: 버전 도장·오프라인 담기(sw.js)는 거기서, 불러오기는 여기서
  const caseSrc = () => { const l = document.querySelector('link[data-lazy="case-charts"]'); return (l && l.getAttribute('href')) || 'js/case/case-charts.js'; };
  const NUM = ['①', '②', '③', '④', '⑤', '⑥', '⑦'];
  let loading = false; const waiting = [];

  MT.loadCaseCharts = function (cb) {
    if (MT.caseCharts) return cb(MT.caseCharts);
    if (typeof document === 'undefined' || !document.createElement) return cb(null);
    waiting.push(cb);
    if (loading) return;
    loading = true;
    const s = document.createElement('script');
    const done = () => { loading = false; const w = waiting.splice(0); w.forEach((f) => { try { f(MT.caseCharts || null); } catch (e) { console.error(e); } }); };
    s.src = caseSrc();
    s.onload = done; s.onerror = done;
    document.head.appendChild(s);
  };

  const D = (n) => { const s = String(n); return s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6); };

  MT.caseChartBox = function (c) {
    if (!c || !c.cases) return null;
    const h = MT.h;
    const chips = h('div', { class: 'lc-chips', role: 'group', 'aria-label': '사례 종목' });
    const stage = h('div', { class: 'lc-stage' }, [h('p', { class: 'muted' }, ['실제 차트 불러오는 중…'])]);
    const box = h('div', { class: 'lc-cases' }, [h('div', { class: 'lc-cap' }, ['📈 실제 차트로 보기']), chips, stage]);
    let list = [], cur = null, step = -1;

    function show(id) {
      cur = id;
      [...chips.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
      const x = MT.caseCharts[id];
      const bars = x.b.map((r) => ({ o: r[0], h: r[1], l: r[2], c: r[3], v: r[4] }));
      const last = bars.length - 1, from = last - x.show + 1;
      const chart = MT.dailyChart(bars, { show: x.show, upto: last, mas: x.mas, spots: x.spots, lines: x.lines, unit: x.unit === 'week' ? '주' : '일', label: x.name + ' ' + (x.unit === 'week' ? '주봉' : '일봉') + ' 차트' });
      chart.querySelectorAll('.dc-spot').forEach((e) => e.classList.add('sc-hl'));
      const plot = h('div', { class: 'lc-plot' }, [chart]);
      const keys = x.legend.map((g) => g[0]);
      stage.replaceChildren(...[ // 없는 칸(null)은 빼고
        h('div', { class: 'lc-head' }, [h('b', null, [x.name]), x.alias ? h('span', { class: 'muted' }, [' (' + x.alias + ')']) : null, ' ', h('span', { class: 'muted' }, [x.code + ' · ' + (x.unit === 'week' ? '주봉' : '일봉') + ' · ' + D(x.d[from]) + ' ~ ' + D(x.d[last])])]),
        plot,
        h('ol', { class: 'lc-legend' }, x.legend.map((g, k) => h('li', null, [h('span', { class: 'lc-n', 'aria-hidden': 'true' }, [NUM[k] || '•']), g[1]]))),
        h('p', { class: 'lc-note' }, [x.note]),
        x.ref && !x.limit ? h('p', { class: 'lc-limit' }, ['⏱ 장중 판단은 위 설명을 보세요. 이 차트는 그날 일봉 결과만 보여 줍니다.']) : null,
        x.limit ? h('p', { class: 'lc-limit' }, [(x.ref ? '⏱ 장중 판단은 위 설명을 보세요. ' : '⏱ 일봉의 한계: ') + x.limit + ' ', x.link ? h('a', { href: x.link }, ['장중 연습 →']) : null]) : null,
        h('p', { class: 'lc-src' }, ['실제 시세(네이버 금융 수정주가) · ' + (x.src || (x.dated ? '날짜는 교재에 적힌 것' : '원 자료에 날짜가 없어 뉴스·시세로 고른 시기(추정)')) + ' · 학습 참고용']),
      ].filter(Boolean));
      marks(plot, keys);
    }
    let offResize = null; // 칩을 바꾸면 앞 차트의 크기 관찰을 바로 멈춘다
    function marks(plot, keys) { // 짚을 곳마다 번호 (차트 크기가 바뀌면 다시)
      if (offResize) offResize();
      const place = () => {
        if (!plot.isConnected) return offResize && offResize();
        plot.querySelectorAll('.lc-mk').forEach((e) => e.remove());
        const base = plot.getBoundingClientRect();
        const put = []; // 이미 놓은 번호 자리 — 바로 옆 봉끼리는 겹치지 않게 한 단씩 올림
        keys.forEach((k, n) => {
          const e = plot.querySelector('[data-spot="' + k + '"]'); if (!e) return;
          const r = e.getBoundingClientRect();
          let x = Math.max(0, Math.min(base.width - 22, r.left - base.left + r.width / 2 - 11)), y = Math.max(0, r.top - base.top - 22);
          for (let g = 0; g < 4 && put.some((p) => Math.abs(p[0] - x) < 22 && Math.abs(p[1] - y) < 20); g++) { if (y >= 20) y -= 20; else x = Math.min(base.width - 22, x + 22); }
          put.push([x, y]);
          plot.append(h('span', { class: 'lc-mk mk-n', 'aria-hidden': 'true', style: 'left:' + x + 'px;top:' + y + 'px' }, [NUM[n] || '•']));
        });
      };
      requestAnimationFrame(place);
      const ro = new ResizeObserver(place); ro.observe(plot); // 화면에서 빠질 때도 불리므로 카드를 넘기면 스스로 멈춘다
      offResize = () => { ro.disconnect(); offResize = null; };
    }
    MT.loadCaseCharts((all) => {
      if (!all) { stage.replaceChildren(h('p', { class: 'muted' }, ['차트 자료를 불러오지 못했습니다. 글만 읽어도 됩니다.'])); return; }
      list = Object.keys(all).filter((id) => all[id].card === c.cases || (all[id].also || []).includes(c.cases)); // also: 같은 사례를 다른 카드에서도
      if (!list.length) { box.remove(); return; }
      list.forEach((id) => chips.append(h('button', { type: 'button', class: 'lc-chip', 'data-id': id, 'aria-pressed': 'false', onclick: () => show(id) }, [all[id].name + ' · ' + all[id].tag])));
      if (list.length === 1) chips.hidden = true; // 종목이 하나면 칩은 숨김
      if (all[list[0]].ref) box.firstChild.textContent = '📊 참고 차트 — 그날 일봉'; // 장중 판단이 핵심인 사례: 일봉은 참고만
      const first = step >= 0 && list.find((id) => all[id].step === step);
      show(first || list[0]);
    });
    // 가이드 읽기: 줄이 바뀔 때만 그 줄의 첫 종목으로 (같은 줄에서 고른 칩은 그대로)
    box.setStep = function (i) {
      if (i === step) return;
      step = i;
      const all = MT.caseCharts; if (!all || !list.length) return;
      const id = list.find((k) => all[k].step === i);
      if (id && id !== cur) show(id);
    };
    return box;
  };
})(typeof window !== 'undefined' ? window : globalThis);
