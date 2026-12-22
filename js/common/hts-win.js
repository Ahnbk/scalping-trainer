/* 훈련 화면에 뜨는 창 = 실제 키움 HTS(영웅문4) 창. 번호와 이름은 키움 공식 도움말 제목 그대로 (docs/plans/v25.3_hts_titles_plan.md).
   MT.htsBar('order', { note: 종목 이름 등, add: [단추], spot: 짚는 자리 이름 }) → 창 제목 막대. 번호는 여기 한 곳에서만 고친다. */
(function (root) {
  const MT = root.MT;
  const W = MT.HTS_WIN = {
    order: ['8282', '주식호가주문'],
    order2: ['8283', '주식호가주문2'],
    chart: ['0600', '키움종합차트'],
    prog: ['0778', '종목일별 프로그램매매추이'],
    tape: ['0120', '미니체결'],
    fut: ['0401', '선물현재가'],
    index: ['0211', '업종현재가'],
    price: ['0101', '키움현재가'],
    gfut: ['', '글로벌 미니차트', '해외선물 · 별도 프로그램'], // 영웅문 글로벌: 국내 HTS가 아니라 따로 켜는 프로그램이라 번호 없음
  };
  // 위쪽 보기 카드(선물 · 형님주)가 실제로는 어느 창인지
  MT.htsCardKey = (name) => (/나스닥|원유|S&P|해외/.test(name) ? 'gfut' : /선물/.test(name) ? 'fut' : /지수$/.test(name) ? 'index' : 'price');
  MT.htsBar = function (key, o) {
    const w = W[key]; o = o || {};
    if (!w) throw new Error('hts window: ' + key);
    const h = MT.h;
    return h('div', { class: 'hw-t', 'data-hw': key, 'data-spot': o.spot || null }, [
      w[0] ? h('span', { class: 'hw-no' }, ['[' + w[0] + ']']) : null,
      h('b', null, [w[1]]),
      h('small', null, [o.note || w[2] || '']),
    ].concat(o.add || [], [h('span', { class: 'hw-x', 'aria-hidden': 'true' }, ['─ □ ✕'])]).filter(Boolean));
  };
})(typeof window !== 'undefined' ? window : globalThis);
