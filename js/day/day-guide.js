/* 하루 실전 가이드 모드 (1단계): 매매 훈련 가이드처럼 볼 곳을 주황 테두리로 짚고, 아래 말풍선에 상황 · 왜 · 할 일.
   steps = [{ at: () => [요소], sit, why, act, wait }] — wait 단계는 '계속' 단추가 없고, 맞는 동작을 하면 화면 코드가 g.next()를 부른다.
   g.wrong(글) = 틀린 동작에 짧은 안내. g.stop() = 정리. 2·3단계에서는 쓰지 않는다. */
(function (root) {
  const MT = root.MT;
  const D = MT.day;
  const h = (...a) => MT.h(...a);

  D.guide = function (box, steps, onEnd) {
    let i = -1, marked = [], stopped = false, max = -1; // max = 가장 멀리 간 단계 (◀ 앞 설명으로 돌아봐도 기억)
    const spot = MT.spotlight ? MT.spotlight() : null; // 훈련 가이드와 같은 덮개 (볼 곳만 구멍 + 주황 테두리)
    const card = h('div', { class: 'dy-gd', role: 'status', 'aria-live': 'polite' });
    box.append(card);
    const unmark = () => { marked.forEach((e) => e.classList.remove('dy-mk')); marked = []; if (spot) spot.off(); };
    /* 짚은 곳을 안내 상자에 가리지 않는 자리로 옮긴다 (2026-12-23 사용자: "겹쳐서 클릭하기가 어렵다").
       상자는 화면 아래에 붙어 있으므로 그 위 빈 곳에 맞춘다. 체크할 줄이 여럿이면 아직 안 한 줄부터. */
    function fit() {
      const left = marked.filter((e) => e.isConnected && !e.querySelector('input:checked')), els = left.length ? left : marked.filter((e) => e.isConnected);
      if (stopped || !els.length) return;
      const w = els[0].closest('.st-wrap'), a = els[0].getBoundingClientRect(), b = w && w.getBoundingClientRect(); // 좁은 화면: 옆으로 밀리는 표 안의 칸
      if (b && a.width <= b.width && (a.left < b.left - 1 || a.right > b.right + 1)) w.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
      const rs = els.map((e) => e.getBoundingClientRect()), bar = document.querySelector('.dy-top'), cs = getComputedStyle(card);
      const limit = window.innerHeight - (parseFloat(cs.bottom) || 0) - card.offsetHeight - 12;
      MT.scrollFit(Math.min(...rs.map((r) => r.top)), Math.max(...rs.map((r) => r.bottom)), limit, { under: bar && getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight : 0 });
    }
    const refit = () => fit();
    box.addEventListener('change', refit); window.addEventListener('resize', refit);
    const unfit = () => { box.removeEventListener('change', refit); window.removeEventListener('resize', refit); };
    function show() {
      unmark();
      if (stopped) return;
      if (i >= steps.length) { unfit(); card.remove(); if (onEnd) onEnd(); return; }
      const s = steps[i], passed = i < max;
      marked = (s.at ? s.at() : []).filter(Boolean);
      marked.forEach((e) => e.classList.add('dy-mk'));
      if (spot) spot.on(() => [card.getBoundingClientRect()].concat(marked.filter((e) => e.isConnected).map((e) => ({ rect: e.getBoundingClientRect(), ring: true, label: s.wait ? '여기를 누르기' : '' }))));
      card.replaceChildren(...[
        h('div', { class: 'dy-gd-n' }, ['가이드 ' + (i + 1) + ' / ' + steps.length]),
        s.sit ? h('p', { class: 'dy-gd-sit' }, [s.sit]) : null,
        s.why ? h('p', { class: 'dy-gd-why' }, [h('span', { class: 'dy-gd-l' }, ['왜']), s.why]) : null,
        s.act ? h('p', { class: 'dy-gd-act' }, [h('span', { class: 'dy-gd-l' }, ['할 일']), s.act]) : null,
        h('p', { class: 'dy-gd-msg', hidden: true }),
        h('div', { class: 'dy-gd-btns' }, [
          i > 0 ? h('button', { type: 'button', class: 'btn ghost', onclick: () => { i--; show(); } }, ['◀ 앞 설명']) : null,
          s.wait && !passed ? null : h('button', { type: 'button', class: 'btn', onclick: () => g.next() }, [passed ? '다음 설명 ▶' : '알겠습니다, 계속 ▶'])].filter(Boolean))].filter(Boolean));
      fit(); // 상자 글이 바뀐 뒤 (높이가 정해진 뒤)에 맞춘다
    }
    const g = {
      next() { if (stopped) return; i++; max = Math.max(max, i); show(); },
      wrong(t) { const m = card.querySelector('.dy-gd-msg'); if (m) { m.hidden = false; m.textContent = '✗ ' + t; fit(); } },
      stop() { stopped = true; unfit(); unmark(); card.remove(); },
      get step() { return i; },
      get cur() { return steps[i]; }, // 지금 단계 (wait 단계의 k = 기다리는 질문)
    };
    g.next();
    return g;
  };

  // 09:05 풍향계: 표 세 줄을 차례로 읽고 → 비중 유지 · 한 단계 축소. rows = 표의 줄, keep·cut = 단추
  D.windSteps = function (w, rows, keep, cut) {
    const bad = w.warn;
    return [
      { at: () => rows, sit: '장이 열리고 5분이 지났습니다. 다음 판을 하기 전에 삼성전자 · SK하이닉스부터 봅니다.', why: '두 종목은 코스피에서 차지하는 몫이 가장 커서 지수를 끌고 갑니다. 큰손이 두 종목을 팔면 내 종목의 매수세도 약해지기 쉽습니다.' },
      { at: () => [rows[0]], sit: '① 가격: ' + w.rows[0][1] + '.', why: bad ? '시가 아래 = 오늘 아침에 산 사람이 손해인 자리입니다. 오르면 본전에 팔려는 물량이 나옵니다.' : '시가 위 = 오늘 아침에 산 사람이 이익인 자리입니다. 급하게 던질 물량이 적습니다.' },
      { at: () => [rows[1], rows[2]], sit: '② 큰손: ' + w.rows[1][1] + ' · 프로그램 ' + w.rows[2][1] + '.', why: bad ? '가격만 잠깐 밀린 것이 아니라 외국계와 프로그램이 함께 팔고 있습니다. 세 줄이 모두 나쁜 쪽입니다.' : '외국계와 프로그램이 함께 사고 있습니다. 세 줄이 모두 좋은 쪽입니다.' },
      { k: 'wind', wait: true, at: () => [bad ? cut : keep], sit: bad ? '그래서 지금부터는 아침에 정한 비중보다 한 단계 줄입니다. (적극 → 표준, 표준 → 소액)' : '그래서 아침에 정한 비중을 그대로 씁니다. 비중을 더 늘리라는 뜻은 아닙니다.', why: bad ? '시장이 나쁠 때는 같은 자리라도 실패가 잦습니다. 틀렸을 때 잃는 돈을 먼저 줄입니다.' : '줄일 까닭이 없는데 겁이 나서 줄이면, 맞는 자리에서도 적게 벌게 됩니다.', act: '[' + (bad ? cut : keep).textContent + ']를 누르십시오.' },
    ];
  };
})(typeof window !== 'undefined' ? window : globalThis);
