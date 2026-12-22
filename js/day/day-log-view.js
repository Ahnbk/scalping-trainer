/* 하루 실전 — 복기 목록 화면 (#train/day/log). 하루마다 · 판마다 보기, 찾기, 고르기. 날짜를 누르면 그날 복기가 열린다. 자료는 day-log.js. */
(function (root) {
  const MT = root.MT;
  const D = MT.day;
  const h = (...a) => MT.h(...a);
  const won = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + MT.fmt(Math.abs(Math.round((v || 0) / 1000)) * 1000) + '원';
  const S = { mode: 'day', f: { q: '', ri: null, lv: null, kind: '', res: '' }, sort: { day: {}, round: {} } }; // 복기를 보고 돌아와도 고른 것·정렬 유지

  const link = (at) => h('a', { class: 'dy-lg-a', href: '#train/day/log/' + at }, [D.logWhen(at)]);
  D.logView = function (view) {
    const days = D.logDays(), full = days.filter((d) => d.full).length;
    const out = h('div', { class: 'dy-lg-out' }), f = S.f;
    view.replaceChildren();
    if (!days.length) {
      MT.put(view, h('h2', null, ['📒 복기 목록']), h('p', { class: 'muted' }, ['아직 복기가 없습니다. 하루 실전을 끝까지 하면 그날 복기가 여기에 저장됩니다.']), h('p', null, [h('a', { class: 'btn', href: '#train/day' }, ['📅 하루 실전으로 →'])]));
      return;
    }
    const sel = (name, k, opts, conv) => h('label', { class: 'dy-lg-f' }, [h('span', null, [name]),
      h('select', { 'data-k': k, onchange: (e) => { f[k] = conv ? conv(e.target.value) : e.target.value; draw(); } }, opts.map((o) => h('option', { value: String(o[0]), selected: String(f[k] == null ? '' : f[k]) === String(o[0]) }, [o[1]])))]);
    const num = (v) => (v === '' ? null : +v);
    const q = h('input', { type: 'search', value: f.q, placeholder: '예: 허수벽, 12/23, 늦은손절', 'aria-label': '복기 찾기', oninput: (e) => { f.q = e.target.value; draw(); } });
    const tab = (k, t) => h('button', { type: 'button', 'data-m': k, onclick: () => { S.mode = k; draw(); } }, [t]);
    const tabs = h('div', { class: 'dy-lg-tabs', role: 'group', 'aria-label': '보기' }, [tab('day', '하루마다'), tab('round', '판마다')]);
    const reset = h('button', { type: 'button', class: 'btn small ghost', onclick: () => { Object.assign(f, { q: '', ri: null, lv: null, kind: '', res: '' }); D.logView(view); } }, ['✕ 고른 것 지우기']);
    MT.put(view,
      h('p', { class: 'dy-lg-back' }, [h('a', { href: '#train/day' }, ['← 하루 실전'])]),
      h('h2', null, ['📒 복기 목록']),
      h('div', { class: 'dy-lg-bar' }, [
        h('label', { class: 'dy-lg-f wide' }, [h('span', null, ['찾기']), q]),
        sel('기법', 'kind', [['', '전체']].concat(D.TECH.map((t) => [t[0], t[1]]), [['hold', '보유 관리'], ['close', '종가 · 마감']])),
        sel('결과', 'res', [['', '전체'], ['no', '✗ 70점 아래'], ['ok', '✓ 70점 이상']]),
        sel('장세', 'ri', [['', '전체']].concat(MT.marketGuide.slice(0, 6).map((m, i) => [i, m[0]])), num),
        sel('단계', 'lv', [['', '전체']].concat(D.LEVELS.map((L) => [L.n, L.n + '단계'])), num),
      ]),
      tabs, out,
      h('p', { class: 'muted small' }, ['날짜를 누르면 그날 복기가 열리고, 판마다 해설과 다시 풀기도 할 수 있습니다. 최근 ' + D.LOG_MAX + '일과 단계마다 최고 점수 하루를 이 기기에 저장합니다. 다른 기기에서 한 하루와 예전 기록은 점수만 보입니다.']));
    function draw() {
      tabs.querySelectorAll('button').forEach((b) => { const on = b.dataset.m === S.mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      const isDay = S.mode === 'day', rows = isDay ? D.logFindDays(days, f) : D.logFindRounds(days, f);
      const on = !!(f.q.trim() || f.ri != null || f.lv != null || f.kind || f.res);
      const head = h('div', { class: 'dy-lg-n', 'aria-live': 'polite' }, [h('b', null, [rows.length + (isDay ? '일' : '판')]), on ? ' 찾음 ' : isDay ? ' (자세히 볼 수 있는 날 ' + full + '일)' : '', on ? reset : null]);
      if (!rows.length) { D.fill(out, head, h('p', { class: 'muted' }, [on ? '맞는 복기가 없습니다. 찾는 말을 줄이거나 고른 것을 지워 보십시오.' : '판마다 볼 수 있는 복기가 아직 없습니다. 이제부터 마치는 하루가 저장됩니다.'])); return; }
      const M = MT.marketGuide;
      D.fill(out, head, isDay ? MT.sceneTable([
        { k: 'at', t: '날짜', num: true, fmt: (v, r) => (r.full ? link(v) : D.logWhen(v)) }, { k: 'sum', t: '점수', num: true },
        { k: 'ok', t: '잘한 판', num: true, fmt: (v, r) => v + ' / ' + r.n }, { k: 'won', t: '가상 손익', num: true, fmt: won, cls: MT.upDn },
        { k: 'ri', t: '장세', fmt: (v) => M[v][0] }, { k: 'lv', t: '단계', num: true }, { k: 'note', t: '메모' },
      ], rows.map((d) => Object.assign({}, d, { note: [d.tag, d.picked ? '장세를 골라서 함' : '', d.full ? '' : '점수만 있음'].filter(Boolean).join(' · ') || null })), { sort: S.sort.day })
        : MT.sceneTable([
          { k: 'at', t: '날짜', num: true, fmt: link }, { k: 'what', t: '실제 자리' }, { k: 'mine', t: '내 판단' }, { k: 'sc', t: '점수', num: true, fmt: (v, r) => (r.ok ? '✓ ' : '✗ ') + v },
          { k: 'pnl', t: '손익', num: true, fmt: (v) => MT.fmtPct(v), cls: MT.upDn }, { k: 'name', t: '종목' }, { k: 'time', t: '시각' },
        ], rows, { sort: S.sort.round }));
    }
    draw();
  };
  D.logLink = function () { const n = D.logDays().length; return h('a', { class: 'btn ghost dy-lg-go', href: '#train/day/log' }, ['📒 복기 목록' + (n ? ' (' + n + '일)' : '')]); };
})(typeof window !== 'undefined' ? window : globalThis);
