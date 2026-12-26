/* 그날의 결정 화면 — 목록(#train/decide) · 한 편(#train/decide/<id>). 단계마다 답한 뒤에야 실제 기록과 다음 단계가 열린다.
   D.brief(c): 다른 화면(실전 사례 따라 하기 · 사례 연구)에 붙이는 '그날의 시황' 상자 */
(function () {
  const MT = window.MT, D = MT.decide, h = (...a) => MT.h(...a), B = '#train/decide';
  const KIND = { '정석': 'k-good', '함정': 'k-bad', '실패 교훈': 'k-bad', '대응': 'k-info' };
  const R_CLS = { '공격': 'go', '경계': 'warn', '회복': 'back', '방어': 'stop' };
  const chip = (r) => h('span', { class: 'dk-rg rg-' + R_CLS[r] }, [r + '장']);
  // 장중에 결정하는 사례는 아침(전날 종가)과 그날 종가의 장세가 다를 수 있다 → mkt.am 이 있으면 둘 다 적는다
  const rgLine = (c) => c.mkt.am ? ['아침에 본 장세 ', chip(c.mkt.am), ' ' + D.REGIME[c.mkt.am][1] + '. 종가로 매기면 ', chip(c.mkt.regime), '입니다.'] : [chip(c.mkt.regime), ' ' + D.REGIME[c.mkt.regime][1] + '.'];
  const NUM = ['①', '②', '③', '④', '⑤', '⑥'];

  // 단계 줄은 위 "연습용 가상 화면" 띠 바로 아래에 붙는다. 띠는 휴대폰에서 두 줄, 낮은 가로 화면에서는 따라오지 않으므로 그때그때 잰다
  function fit() {
    const b = document.querySelector('.practice-bar');
    document.documentElement.style.setProperty('--dk-top', (b && getComputedStyle(b).position === 'sticky' ? b.offsetHeight : 0) + 'px');
  }
  let watching = false; // 글자 크기 · 소리 단추가 나중에 붙어 띠가 커지므로 띠도 지켜본다
  const watch = () => { fit(); if (!watching) { watching = true; window.addEventListener('resize', fit); const b = document.querySelector('.practice-bar'); if (b && window.ResizeObserver) new ResizeObserver(fit).observe(b); } };

  // ---------- 실제 일봉 (늦게 불러옴) ----------
  let wait = null;
  D.loadCharts = (cb) => {
    if (D.charts) return cb(D.charts);
    if (wait) { wait.push(cb); return; }
    wait = [cb];
    const l = document.querySelector('link[data-lazy="decide-charts"]'), s = document.createElement('script');
    const done = () => { const w = wait; wait = null; w.forEach((f) => f(D.charts || null)); };
    s.src = (l && l.getAttribute('href')) || 'js/decide/decide-charts.js'; s.onload = done; s.onerror = done; document.head.appendChild(s);
  };
  const day = (n) => String(n).replace(/(\d{4})(\d\d)(\d\d)/, '$1-$2-$3');
  function chart(c, full) { // full 이 아니면 결정하던 때까지의 봉만
    if (!c.chart) return null;
    const box = h('div', { class: 'dk-chart' }, [h('p', { class: 'muted' }, ['실제 일봉 불러오는 중…'])]);
    D.loadCharts((all) => {
      const x = all && all[c.id]; if (!x) { box.replaceChildren(h('p', { class: 'muted' }, ['차트를 불러오지 못했습니다. 글만으로도 풀 수 있습니다.'])); return; }
      const bars = x.b.map((r) => ({ o: r[0], h: r[1], l: r[2], c: r[3], v: r[4] })), last = full ? bars.length - 1 : x.cut, spots = {};
      if (full) x.spots.forEach((s, i) => { spots['s' + i] = [s[0], s[1]]; });
      const svg = MT.dailyChart(bars, { show: Math.min(x.show, last - (bars.length - x.show) + 1), upto: last, mas: x.mas, spots: spots, lines: full ? x.lines : [], label: x.name + ' 일봉' });
      svg.querySelectorAll('.dc-spot').forEach((e) => e.classList.add('sc-hl'));
      const from = bars.length - x.show;
      box.replaceChildren(h('div', { class: 'dk-cap' }, [h('b', null, [x.name + ' 일봉']), h('span', { class: 'muted' }, [' ' + day(x.d[from]) + ' ~ ' + day(x.d[last]) + (full ? '' : ' · 결정하던 때까지')])]), svg,
        full ? h('ol', { class: 'dk-spots' }, x.spots.map((s) => h('li', null, [h('b', null, [day(x.d[s[0]]).slice(5) + (s[1] > s[0] ? '~' + day(x.d[s[1]]).slice(5) : '')]), ' ' + s[2] + (s[0] === s[1] && x.night && x.night[x.d[s[0]]] ? ' (저녁장 ' + MT.fmt(x.night[x.d[s[0]]]) + '원)' : '')]))) : '',
        h('p', { class: 'dk-src' }, ['실제 시세(네이버 금융' + (x.raw ? ', 그때 화면의 가격으로 되돌림' : ' 수정주가') + ') · 선: ' + x.mas.join(' · ') + '일 평균 · 학습 참고용']));
    });
    return box;
  }

  const rows = (a) => h('dl', { class: 'dk-rows' }, a.map((r) => h('div', { class: r[3] || '' }, [h('dt', null, [r[0]]), h('dd', null, [h('b', null, [r[1]]), r[2] ? h('span', null, [r[2]]) : null])])));
  const facts = (a) => h('dl', { class: 'dk-rows wide' }, a.map((r) => h('div', null, [h('dt', null, [r[0]]), h('dd', null, [r[1]])])));
  const note = (t, x, cls) => x ? h('p', { class: 'dk-note ' + (cls || '') }, [h('b', null, [t + ' ']), x]) : null;

  // 다른 화면에 붙이는 상자
  D.brief = (c) => h('section', { class: 'card dk-brief' }, [
    h('div', { class: 'c-top' }, [h('b', null, ['그날의 시황 · ' + c.date]), chip(c.mkt.am || c.mkt.regime)]), rows(c.mkt.rows), h('p', null, [c.mkt.known]), note('재료', c.news.known),
    h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: B + '/' + c.id }, ['🧭 시황부터 매도까지 직접 판단하기'])])]);

  // ---------- 목록 ----------
  let filter = '전체';
  function listView(view) {
    const wrap = h('div'), bar = h('div', { class: 'dk-filter', role: 'group', 'aria-label': '장세로 고르기' });
    const draw = () => {
      bar.replaceChildren(...['전체'].concat(Object.keys(D.REGIME)).map((r) => h('button', { type: 'button', class: 'chip' + (r === filter ? ' on' : ''), 'aria-pressed': String(r === filter), onclick: () => { filter = r; draw(); } }, [r === '전체' ? '전체 ' + D.all().length : r + '장 ' + D.all().filter((c) => c.mkt.regime === r).length])));
      wrap.replaceChildren();
      if (filter !== '전체') MT.put(wrap, h('p', { class: 'dk-note' }, [h('b', null, [filter + '장: ']), D.REGIME[filter][0] + ' → ' + D.REGIME[filter][1] + '.']));
      const hit = (c) => filter === '전체' || c.mkt.regime === filter;
      const block = (t, a, say, split) => { if (!a.length) return;
        MT.put(wrap, h('h2', null, [t + ' (' + a.length + ')']), say ? h('p', { class: 'dk-note' }, [say]) : null, ...(split ? D.GROUPS.map((g) => [g, a.filter((c) => c.group === g)]).filter((x) => x[1].length) : [['', a]]).flatMap(([g, list]) => [g ? h('h3', null, [g + ' (' + list.length + ')']) : null, h('div', { class: 'cards' }, list.map((c) => { const r = D.record(c); return h('a', { class: 'card case-card' + (r ? ' seen' : ''), href: B + '/' + c.id }, [
          h('div', { class: 'c-top' }, [h('b', null, [c.title]), r || filter !== '전체' ? chip(c.mkt.regime) : null]), h('p', null, [c.sum]), h('div', { class: 'c-meta' }, [c.date + ' · ' + (r ? '최고 ' + r.best + '점 · ' + r.n + '번' : '아직 안 해 봤습니다')])]); }))]));
      };
      D.GROUPS.forEach((g) => block(g, D.cases.filter((c) => c.group === g && hit(c))));
      block('별도 사례', D.extra.filter(hit), '원문에 날짜나 연도가 없거나 시세와 하루 달라, 자체 검색 · 영상 대조 · 시세로 맞춘 사례입니다.', true);
    };
    MT.put(view, h('div', { class: 'crumb' }, [h('a', { href: '#train' }, ['← 하루 · 사례'])]), h('h1', null, ['그날의 결정']),
      h('p', { class: 'muted' }, ['실제 매매 ' + D.all().length + '편을 시황 → 재료 → 종목 → 계획 → 대응 → 복기 순서로 직접 판단합니다. 단계마다 그때 알 수 있던 것만 보여 주고, 답한 뒤에 실제 기록을 엽니다.']),
      h('details', { class: 'card' }, [h('summary', null, [h('b', null, ['장세 네 가지와 읽을 때 주의할 점'])]), facts(Object.keys(D.REGIME).map((k) => [k + '장', D.REGIME[k][0] + ' → ' + D.REGIME[k][1]])),
        h('p', { class: 'muted' }, ['잘된 매매를 주로 모은 자료라 승률 통계가 아닙니다. 수익금은 본인이 밝힌 값이고, 시세는 실제 일봉과 맞춰 봤습니다. 원문이 날짜를 적은 사례를 먼저 묶음별로 싣고, 날짜를 찾아 맞춘 사례는 그 아래 별도 사례에 모았습니다. 자체 검색은 시세 · 기사 · 영상 등록일과, 영상 대조는 영상을 찍은 때 · 말한 내용과 맞춰 찾은 것이고, 본인이 확인해 준 날짜는 아닙니다. 매매한 값이나 시각이 책에 없으면 "기록에 없음"으로 적었습니다.'])]), bar, wrap);
    draw();
  }

  // ---------- 한 편 ----------
  function caseView(view, c) {
    const Q = D.questions(c), hits = [], rnd = Math.random, list = c.est ? D.extra : D.cases, next = list[list.indexOf(c) + 1];
    watch();
    const steps = h('ol', { class: 'dk-steps', 'aria-label': '여섯 단계' }, D.STAGES.map((s, i) => h('li', { 'data-k': s[0] }, [h('span', null, [String(i + 1)]), s[1]])));
    const body = h('div', { class: 'dk-body' });
    const mark = (k) => { const at = D.STAGES.findIndex((s) => s[0] === k); [...steps.children].forEach((li, i) => { li.className = i < at ? 'done' : i === at ? 'now' : ''; if (i === at) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); }); };
    MT.markStudy();
    MT.put(view, h('div', { class: 'crumb' }, [h('a', { href: B }, ['← 그날의 결정 목록']), ' · ' + c.group]), h('h1', null, [c.title, ' ', h('span', { class: 'kind ' + KIND[c.kind] }, [c.kind])]),
      h('p', { class: 'muted' }, [c.date + ' · ' + D.ERA[c.era][0]]), c.est ? h('p', { class: 'dk-note' }, [c.est]) : null, h('p', { class: 'case-sum' }, [c.sum]), steps, body);

    // 단계 하나 (나중에 드러난 것(later)은 다음 단계의 답이 되므로 복기에서만 보인다): 보이는 것 → 문제 → (답한 뒤) 해설 · 실제 기록 → 다음
    const LABEL = { mkt: '실제로는', act: '실제로는' };
    const parts = [
      { k: 'mkt', see: () => [rows(c.mkt.rows), h('p', null, [c.mkt.known]), h('details', { class: 'dk-help' }, [h('summary', null, ['장세 네 가지 보는 법']), facts(Object.keys(D.REGIME).map((k) => [k + '장', D.REGIME[k][0]]))])], q: c.mkt.q,
        after: () => [h('p', { class: 'dk-note' }, [h('b', null, ['그날의 장세 ']), ...rgLine(c)])] },
      { k: 'news', see: () => [h('p', null, [c.news.known])], q: c.news.q, after: () => [] },
      { k: 'pick', see: () => [facts(c.pick.known), c.chart && c.chart.after ? null : chart(c, false)], q: c.pick.q, after: () => [note(LABEL.mkt, c.pick.real)] },
      { k: 'plan', see: () => [h('p', null, ['사기 전에 진입 · 비중 · 손절 · 팔 곳을 정합니다.'])], q: c.plan.q, after: () => [h('p', { class: 'dk-sub' }, ['기록에 남은 계획']), facts(c.plan.rows), note('', c.plan.real)] },
    ].concat(c.act.map((a, i) => ({ k: 'act', t: c.act.length > 1 ? ' ' + (i + 1) + '/' + c.act.length : '', see: () => [h('p', { class: 'dk-at' }, [a.at]), h('p', null, [a.see])], q: a.q, after: () => [note(LABEL.act, a.real)] })), [
      { k: 'review', see: () => [chart(c, true), facts([['결과', c.review.result]]), note('나중에 드러난 것 · 시황', c.mkt.later, 'later'), note('나중에 드러난 것 · 재료', c.news.later, 'later'), h('p', { class: 'dk-sub' }, ['자료와 맞춰 보기']), h('ul', { class: 'case-pts' }, c.review.check.map((x) => h('li', null, [x]))), note('지금 내가 한다면', c.review.now, 'now')], q: c.review.q, after: () => [h('div', { class: 'case-lesson' }, [h('b', null, ['배울 점 ']), c.lesson])] }]);

    function open(n) {
      const p = parts[n], st = D.STAGES.find((s) => s[0] === p.k), qb = h('div', { class: 'dk-q' }), opts = h('div', { class: 'opts' }), out = h('div', { 'aria-live': 'polite' });
      mark(p.k);
      const o = D.mix(p.q, rnd);
      o.forEach((x, i) => MT.put(opts, h('button', { type: 'button', class: 'opt', onclick: () => {
        if (hits[n] != null) return;
        hits[n] = x.ok; const right = o.find((y) => y.ok).t;
        [...opts.children].forEach((b, j) => { b.disabled = true; if (o[j].ok) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); });
        MT.put(out, h('div', { class: 'fb ' + (x.ok ? 'ok' : 'no') }, [(x.ok ? '✓ 맞았습니다. ' : '✗ 정답은 "' + right + '"입니다. ') + p.q.why]), ...p.after());
        const last = n === parts.length - 1, nx = !last && D.STAGES.find((s) => s[0] === parts[n + 1].k);
        MT.put(out, last ? null : h('button', { type: 'button', class: 'btn big dk-next', onclick: (e) => { e.currentTarget.remove(); open(n + 1); } }, [parts[n + 1].k === p.k ? '다음 순간 →' : '다음: ' + nx[1] + ' →']));
        if (last) finish();
      } }, [x.t])));
      const sec = h('section', { class: 'card dk-stage', tabindex: '-1' }, [h('h2', null, [NUM[D.STAGES.indexOf(st)] + ' ' + st[1] + (p.t || ''), h('small', null, [' ' + st[2]])]), ...p.see().filter(Boolean), MT.put(qb, h('p', { class: 'q-text' }, [p.q.q]), opts), out]);
      MT.put(body, sec);
      if (n) { sec.focus({ preventScroll: true }); sec.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    }
    function finish() {
      const s = D.save(c, hits), miss = [...new Set(parts.filter((p, i) => !hits[i]).map((p) => D.STAGES.find((x) => x[0] === p.k)[1]))], all = MT.store.get('decide-note', {});
      const L = (c.links.lessons || []).map((id) => MT.book.lesson(id)).filter(Boolean), ta = h('textarea', { rows: '3', maxlength: '400', 'aria-label': '내 한 줄 복기', placeholder: '이날 나라면 손절은 어디에, 얼마를 살까요?' }, [(all[c.id] || {}).t || '']);
      const say = h('span', { class: 'muted', role: 'status' });
      [...steps.children].forEach((li) => { li.className = 'done'; li.removeAttribute('aria-current'); });
      MT.put(body, h('section', { class: 'card dk-end' }, [h('h2', null, ['한 편을 마쳤습니다 · ' + s + '점']), h('p', null, [hits.filter(Boolean).length + ' / ' + Q.length + '개를 맞혔습니다.' + (miss.length ? ' 다시 볼 단계: ' + miss.join(' · ') : ' 여섯 단계를 모두 맞혔습니다.')]),
        h('p', { class: 'dk-sub' }, ['내 일지에 옮길 한 줄']), ta, h('div', { class: 'c-btns' }, [h('button', { type: 'button', class: 'btn ghost', onclick: () => { const m = MT.store.get('decide-note', {}); m[c.id] = { t: ta.value.trim(), at: Date.now() }; MT.store.set('decide-note', m); say.textContent = ' 저장했습니다'; } }, ['적은 것 저장']), say]),
        L.length ? h('p', null, ['관련 레슨: ', ...L.flatMap((x, i) => [i ? ' · ' : '', h('a', { href: x.href }, [x.L.title])])]) : null,
        h('div', { class: 'c-btns' }, [c.links.replay ? h('a', { class: 'btn', href: '#train/case/' + c.links.replay }, ['📼 이제 호가창에서 따라 하기']) : c.links.drill ? h('a', { class: 'btn', href: c.links.drill }, ['관련 훈련 하기']) : null,
          c.links.cse ? h('a', { class: 'btn ghost', href: '#cases/' + c.links.cse }, ['📖 사례 읽기']) : null, h('button', { type: 'button', class: 'btn ghost', onclick: () => { view.replaceChildren(); caseView(view, c); window.scrollTo(0, 0); } }, ['다시 하기']),
          next ? h('a', { class: 'btn ghost', href: B + '/' + next.id }, ['다음: ' + next.name + ' →']) : h('a', { class: 'btn ghost', href: B }, ['목록으로'])])]));
    }
    open(0);
  }

  D.view = (view, id) => { const c = id && D.caseOf(id); if (c) caseView(view, c); else listView(view); };
})();
