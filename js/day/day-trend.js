/* 집중 연습 실력 추이 (docs/plans/v14_plan.md 3단계).
   기법마다 최근 10회 점수 꺾은선 + 직전 대비 ▲▼ + 기법별 정렬 표. 계산 함수(D.trendSeries)는 화면 없이 시험한다. */
(function (root) {
  const MT = root.MT;
  const D = MT.day = MT.day || {};
  const h = (...a) => MT.h(...a);
  const techName = (k) => (D.TECH.find((x) => x[0] === k) || [k, k])[1].split(' — ')[0];
  const symOf = (s) => (s == null ? '–' : s >= 80 ? '★' : s >= 50 ? '●' : '○');

  // 기법 하나의 최근 N회(기본 10) 점수 추이
  D.trendSeries = function (g, tech, limit) {
    const list = ((g && g.drills) || []).filter((x) => x.tech === tech).slice(-(limit || 10));
    const scores = list.map((x) => D.drillScore(x));
    const n = scores.length, last = n ? scores[n - 1] : null, prev = n >= 2 ? scores[n - 2] : null;
    const delta = last != null && prev != null ? last - prev : null;
    const r5 = scores.slice(-5), avg5 = n ? Math.round(r5.reduce((a, b) => a + b, 0) / r5.length) : null;
    return { scores: scores, last: last, delta: delta, avg5: avg5, arrow: delta == null ? '–' : delta > 0 ? '▲' : delta < 0 ? '▼' : '–' };
  };

  // 0~100 점수 꺾은선 (80점 점선 = 보통 목표로 보는 기준)
  D.trendSvg = function (scores) {
    const W = 300, H = 110, L = 26, R = 12, T = 10, B = 22;
    const xOf = (i) => (scores.length === 1 ? (L + W - R) / 2 : L + i / (scores.length - 1) * (W - L - R));
    const yOf = (v) => T + (100 - Math.max(0, Math.min(100, v))) / 100 * (H - T - B);
    const y80 = yOf(80).toFixed(1), y50 = yOf(50).toFixed(1);
    const pts = scores.map((v, i) => xOf(i).toFixed(1) + ',' + yOf(v).toFixed(1)).join(' ');
    const dots = scores.map((v, i) => {
      const cx = xOf(i).toFixed(1), cy = yOf(v).toFixed(1), c = v >= 80 ? 'ok' : v >= 50 ? 'mid' : 'bad';
      return '<circle class="tr-d ' + c + '" cx="' + cx + '" cy="' + cy + '" r="4"/>' +
        '<text class="tr-x" x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle">' + (i + 1) + '</text>';
    }).join('');
    return '<svg class="dy-tr-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="최근 ' + scores.length + '회 점수: ' + scores.join(', ') + '점">' +
      '<line class="tr-g80" x1="' + L + '" y1="' + y80 + '" x2="' + (W - R) + '" y2="' + y80 + '"/><text class="tr-y" x="2" y="' + (+y80 + 4) + '">80</text>' +
      '<line class="tr-g50" x1="' + L + '" y1="' + y50 + '" x2="' + (W - R) + '" y2="' + y50 + '"/><text class="tr-y" x="2" y="' + (+y50 + 4) + '">50</text>' +
      (scores.length > 1 ? '<polyline class="tr-l" points="' + pts + '"/>' : '') + dots + '</svg>';
  };

  D.trendBox = function (g) {
    const drills = (g && g.drills) || [];
    if (!drills.length) return null;
    const tip = '집중 연습(한 기법 5판)의 점수 추이입니다. 점수는 5판 평균(알아보기·비중·매매·원칙)이며, 높을수록 그 기법을 안정적으로 하고 있다는 뜻입니다. ' +
      '정해진 기준은 없고, 이 앱은 흔히 80점 이상(★)을 목표로, 50점 아래(○)는 다시 볼 기법으로 봅니다. 하루 실전 실력표와 함께 보십시오. ' +
      '계산: 기법마다 최근 20회를 보관하고 그래프는 최근 10회, 예전 기록(점수 없음)은 알아보기 정답률로 바꿔 보여 줍니다.';
    let cur = drills[drills.length - 1].tech;
    const chartBox = h('div', { class: 'dy-tr-chart', 'aria-live': 'polite' });
    const chips = h('div', { class: 'dy-chips', role: 'tablist', 'aria-label': '기법별 추이 고르기' });
    const draw = () => {
      chips.querySelectorAll('button').forEach((b) => { const on = b.dataset.t === cur; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
      const ts = D.trendSeries(g, cur, 10);
      if (!ts.scores.length) { D.fill(chartBox, h('p', { class: 'muted small' }, [techName(cur) + ' 집중 연습 기록이 아직 없습니다.'])); return; }
      const dTxt = ts.delta == null ? '첫 기록' : ts.arrow + ' ' + (ts.delta > 0 ? '+' : ts.delta < 0 ? '−' : '') + Math.abs(ts.delta) + '점 (직전 대비)';
      D.fill(chartBox,
        h('div', { class: 'dy-tr-kpi' }, [
          h('b', null, [techName(cur) + ' 최근 ' + symOf(ts.last) + ' ' + ts.last + '점']),
          h('span', { class: 'dy-tr-d ' + MT.upDn(ts.delta || 0) }, [dTxt]),
          h('span', { class: 'muted small' }, ['최근 5회 평균 ' + ts.avg5 + '점']),
        ]),
        h('div', { class: 'dy-tr-plot', html: D.trendSvg(ts.scores) }),
        h('p', { class: 'muted small' }, ['점선 80점·50점 · ★ 80점 이상 · ● 50~79점 · ○ 50점 미만 · 아래 숫자 = 회차(오른쪽이 최근)']));
    };
    D.TECH.forEach((t) => chips.append(h('button', { type: 'button', role: 'tab', class: 'btn ghost dy-chip', 'data-t': t[0], onclick: () => { cur = t[0]; draw(); } }, [techName(t[0])])));
    const rows = D.TECH.map((t) => {
      const ts = D.trendSeries(g, t[0], 10);
      return { name: techName(t[0]), n: drills.filter((x) => x.tech === t[0]).length || null, last: ts.last, delta: ts.delta, avg5: ts.avg5, spark: ts.scores.length ? ts.scores.map(symOf).join('') : null };
    });
    const tbl = MT.sceneTable([
      { k: 'name', t: '기법' },
      { k: 'n', t: '횟수', num: true },
      { k: 'last', t: '최근', num: true, fmt: (v) => symOf(v) + ' ' + v + '점' },
      { k: 'delta', t: '직전 대비', num: true, fmt: (v) => (v > 0 ? '▲ +' : v < 0 ? '▼ −' : '– ') + Math.abs(v) + '점', cls: MT.upDn },
      { k: 'avg5', t: '5회 평균', num: true, fmt: (v) => v + '점' },
      { k: 'spark', t: '최근 흐름', nosort: true },
    ], rows, { caption: '기법별 집중 연습 요약 (머리글을 누르면 정렬)' });
    draw();
    return h('section', { class: 'dy-trend' }, [
      h('div', { class: 'dy-tr-h' }, [h('h3', null, ['📈 집중 연습 실력 추이']), MT.tipBtn ? MT.tipBtn(tip) : null]),
      chips, chartBox, tbl]);
  };
})(typeof window !== 'undefined' ? window : globalThis);
