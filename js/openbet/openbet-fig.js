/* 시가 베팅 정석 카드 그림 (v25): 갭 구간 사다리 1장 · 시가 재돌파 가격 흐름 2장(사는 순서 / 파는 규칙).
   js/lessonfig/fig-view.js 상자에 얹는 예시 그림(draw: 실제 훈련 화면이 아니라 그린 그림). 숫자는 레슨 글(전일 종가 10,000 · 시가 10,500 · 산 값 10,520)과 같다. */
(function (root) {
  const MT = root.MT, S = MT.openbetStd;
  if (!S || !MT.lessonFigScenes) return;
  const N = { prev: 10000, open: 10500, buy: 10520, half: [10630, 10730], goal: 11050, cut: 10310 };
  // [분, 가격] — 09:00부터
  const PATH = [[0, 10500], [0.5, 10410], [1, 10430], [2, 10310], [2.6, 10330], [3.2, 10320], [3.8, 10430], [4.2, 10520], [5, 10640], [5.6, 10590], [6.6, 10740], [7.6, 10700], [9, 10880], [10.4, 10830], [12, 11000], [13, 10960], [15, 10900]];
  const W = 400, H = 280, X = (m) => 26 + m * 23.4, Y = (p) => 244 - (p - 9950) * 0.185; // 344px 화면에서 0.7배로 줄어도 글자가 11px 이상
  const won = (v) => MT.fmt(v) + '원';
  const zone = (cls, x, y, w, h, fill, op) => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" fill-opacity="${op}" rx="4"/>`;
  const line = (p, col, txt, x) => `<line x1="26" x2="386" y1="${Y(p)}" y2="${Y(p)}" stroke="${col}" stroke-width="1.5" stroke-dasharray="5 4"/><text x="${x || 384}" y="${Y(p) - 12}" text-anchor="end" font-size="16" font-weight="700" fill="${col}">${txt}</text>`;

  function pathSvg(sell) {
    const d = PATH.map((a, i) => (i ? 'L' : 'M') + X(a[0]).toFixed(1) + ' ' + Y(a[1]).toFixed(1)).join('');
    const z = sell
      ? zone('ob-half', X(4.7), Y(N.half[1]), X(7.4) - X(4.7), Y(N.half[0]) - Y(N.half[1]), 'var(--up)', 0.16) + zone('ob-goal', X(10.8), Y(N.goal) - 6, X(13.2) - X(10.8), 26, 'var(--up)', 0.1)
        + zone('ob-stop', X(4.2), Y(N.open), X(7.4) - X(4.2), Y(N.cut) - Y(N.open), 'var(--dn)', 0.14) + zone('ob-time', X(14.2) - 5, 34, 10, 210, 'var(--warn)', 0.28)
      : zone('ob-watch', X(0), 34, X(3) - X(0), 210, 'var(--muted)', 0.13) + zone('ob-prev', 26, Y(N.prev) - 7, 360, 14, 'var(--dn)', 0.14)
        + zone('ob-low', X(1.7), Y(10345), X(3.5) - X(1.7), 22, 'var(--warn)', 0.2) + zone('ob-cross', X(4.2) - 13, Y(10520) - 13, 26, 26, 'var(--up)', 0.22) + zone('ob-open', X(5.4), Y(N.open) - 5, 386 - X(5.4), 10, 'var(--accent2)', 0.12);
    const lines = sell
      ? line(N.goal, 'var(--up)', '+5% ' + won(N.goal), 196) + line(N.open, 'var(--accent2)', '시가 ' + won(N.open), X(13.6)) + line(N.cut, 'var(--dn)', '−2% ' + won(N.cut), X(13.6))
      : line(N.open, 'var(--accent2)', '시가 ' + won(N.open)) + line(N.prev, 'var(--dn)', '전일 종가 ' + won(N.prev));
    const lab = (x, y, t, a) => `<text x="${x}" y="${y}" font-size="16" font-weight="700" fill="var(--ink)" text-anchor="${a || 'middle'}">${t}</text>`;
    const words = sell ? lab(X(4.2) - 10, Y(N.buy) - 10, '산 값', 'end') + lab(X(14.2), 24, '10분') : lab(X(1.5), 24, '지켜봄') + lab(X(4.2) + 20, Y(N.buy) + 34, '여기서 산다', 'start');
    const ticks = [0, 3, 6, 9, 12].map((m) => `<text x="${X(m)}" y="272" font-size="15" text-anchor="middle" fill="var(--muted)">09:${String(m).padStart(2, '0')}</text>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="display:block;background:var(--card);border-radius:8px">${z}${lines}<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="2.6" stroke-linejoin="round"/><circle cx="${X(4.2)}" cy="${Y(N.buy)}" r="5" fill="var(--up)"/>${words}${ticks}</svg>`;
  }
  const RNG = { down: '10,000원 아래', flat: '10,000~10,200원', best: '10,200~10,700원', high: '10,700~11,000원', over: '11,000원 이상' };
  const COL = { down: 'var(--muted)', flat: 'var(--warn)', best: 'var(--good)', high: 'var(--warn)', over: 'var(--muted)' };
  const MARK = { down: '✗', flat: '△', best: '✓', high: '△', over: '✗' };
  function gapHtml() {
    return '<div style="background:var(--card);border-radius:8px;padding:10px 12px;color:var(--ink);font-size:16px">' + S.GAP.slice().reverse().map((z) =>
      `<div class="gz-${z.k}" style="display:grid;grid-template-columns:100px 1fr;gap:10px;align-items:center;margin:0 0 7px;padding:6px 8px 6px 20px;border-left:8px solid ${COL[z.k]};background:var(--bg);border-radius:6px"><b>${z.k === 'down' ? '0% 아래' : z.name}</b><span>${RNG[z.k]}<br><b>${MARK[z.k]}</b> ${z.act}</span></div>`).join('') + '</div>';
  }
  Object.assign(MT.lessonFigScenes, {
    openpath: { w: W, draw: true, build(stage) { stage.innerHTML = pathSvg(false); } },
    opensell: { w: W, draw: true, build(stage) { stage.innerHTML = pathSvg(true); } },
    gapzone: { w: 390, draw: true, build(stage) { stage.innerHTML = gapHtml(); } },
  });
  const card = (id, i) => S.lessons.find((L) => L.id === id).cards[i];
  card('L11g', 0).fig = { kind: 'gapzone', cap: '어제 10,000원에 끝난 종목의 예', marks: [[2, '.gz-down'], [3, '.gz-flat'], [4, '.gz-best'], [5, '.gz-high'], [6, '.gz-over']] };
  card('L11h', 0).fig = { kind: 'openpath', cap: '어제 10,000원에 끝나고 오늘 10,500원에 시작한 종목의 예', marks: [[2, '.ob-watch'], [3, '.ob-prev'], [4, '.ob-low'], [5, '.ob-cross'], [6, '.ob-open']] };
  card('L11h', 2).fig = { kind: 'opensell', cap: '10,520원에 산 종목의 예', marks: [[2, '.ob-half'], [3, '.ob-goal'], [4, '.ob-stop'], [5, '.ob-time']] };
  S.fig = { N: N, PATH: PATH };
})(typeof window !== 'undefined' ? window : globalThis);
