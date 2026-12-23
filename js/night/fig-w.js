/* 퇴근 후 과정 카드 그림 3장: 월간 일정판(W3) · 저녁 한 시간(W4) · 자동주문 세 가격(W8).
   js/lessonfig/fig-view.js 상자에 얹는 예시 그림(draw). 번호표는 카드 글의 줄 번호와 같다. */
(function (root) {
  const MT = root.MT, N = MT.night;
  if (!N || !MT.lessonFigScenes) return;
  const card = (id, i) => N.lessons.find((x) => x.id === id).cards[i];
  // 월간 일정판: [날짜, 일정, 업종 · 대표 종목, 대응, 빨강]
  const PLAN = [['9', '로봇 박람회 D-7', '로봇 · 대표 2종목', '수급 겹치면 계획 금액'], ['12', '1~10일 수출 발표', '반도체 · 대표 1종목', '좋으면 다음 날 갭 정리'], ['16', '로봇 박람회 시작', '로봇', '그 전에 다 팔기'], ['18', '미국 금리 결정', '시장 전체', '전날부터 쉼', 1], ['24', '미국 반도체 회사 실적', '반도체', '결과 보고 다음 날', 1]];
  function planHtml() {
    return '<div class="w-plan">' + PLAN.map((x, i) =>
      `<div class="w-row${x[4] ? ' red' : ''}"><span class="p-date p-date${i}"><b>${x[4] ? '⚠ ' : ''}${x[0]}일</b> ${x[1]}</span><span class="p-sect${i}">${x[2]}</span><span class="p-act${i}">→ ${x[3]}</span></div>`).join('') + '</div>';
  }
  const STEPS = [['19:00', '미국', '나스닥 선물 −1% 넘게 빠졌나'], ['19:10', '수급', '외국인·기관 확정 순매수'], ['19:20', '후보', '대표 종목 + 일정판'], ['19:30', '매수', '~19:50, 두세 번 나눠'], ['19:50', '끝', '새로 사지 않음']];
  const evenHtml = () => '<div class="w-time">' + STEPS.map((x, i) => `<div class="w-st s${i + 1}"><b>${x[0]}</b><i></i><span><b>${x[1]}</b><br>${x[2]}</span></div>`).join('') + '</div>';
  // 자동주문: 지지선 10,000 · 매수 10,200 · 익절 10,600 · 손절 9,990
  const Q = { sup: 10000, buy: 10200, tp: 10600, cut: 9990 };
  const W = 400, H = 250, Y = (p) => 222 - (p - 9880) * 0.25;
  const PTS = [[14, 10480], [44, 10590], [74, 10330], [104, 10090], [130, 10010], [156, 10130], [182, 10080], [208, 10200], [234, 10310], [258, 10270], [286, 10470], [316, 10600]];
  function autoSvg() {
    const line = (k, p, col, t, dy) => `<g class="q-${k}"><rect x="8" y="${Y(p) - 9}" width="384" height="18" fill="${col}" fill-opacity=".12"/><line x1="8" x2="392" y1="${Y(p)}" y2="${Y(p)}" stroke="${col}" stroke-width="2" stroke-dasharray="6 4"/></g><text x="390" y="${Y(p) + (dy || -13)}" text-anchor="end" font-size="18" font-weight="700" fill="${col}">${t}</text>`;
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="display:block;background:var(--card);border-radius:8px">` + line('tp', Q.tp, 'var(--up)', '익절 10,600원 (직전 고점)', 26) + line('buy', Q.buy, 'var(--accent2)', '매수 10,200원') + line('cut', Q.cut, 'var(--dn)', '손절 9,990원 (지지선 한 호가 아래)', 26)
      + `<path d="${PTS.map((a, i) => (i ? 'L' : 'M') + a[0] + ' ' + Y(a[1]).toFixed(1)).join('')}" fill="none" stroke="var(--ink)" stroke-width="2.6" stroke-linejoin="round"/><circle cx="208" cy="${Y(Q.buy)}" r="6" fill="var(--accent2)"/><circle cx="316" cy="${Y(Q.tp)}" r="6" fill="var(--up)"/></svg>`;
  }
  Object.assign(MT.lessonFigScenes, {
    nightplan: { w: 340, draw: true, build(stage) { stage.innerHTML = planHtml(); } },
    nighttime: { w: 340, draw: true, build(stage) { stage.innerHTML = evenHtml(); } },
    nightauto: { w: W, draw: true, build(stage) { stage.innerHTML = autoSvg(); } },
  });
  card('W3', 0).fig = { kind: 'nightplan', cap: '한 달 일정판의 예', marks: [[2, '.p-date0'], [3, '.p-sect0'], [4, '.p-act0'], [5, '.w-row.red', 'each']] };
  card('W4', 0).fig = { kind: 'nighttime', cap: '저녁 한 시간', marks: [[1, '.w-st.s1'], [2, '.w-st.s2'], [3, '.w-st.s3'], [4, '.w-st.s4'], [5, '.w-st.s5']] };
  card('W8', 0).fig = { kind: 'nightauto', cap: '지지선이 10,000원인 종목의 예', marks: [[2, '.q-tp'], [3, '.q-buy'], [4, '.q-cut']] };
  N.fig = { Q: Q, PLAN: PLAN };
})(typeof window !== 'undefined' ? window : globalThis);
