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
    function show() {
      unmark();
      if (stopped) return;
      if (i >= steps.length) { card.remove(); if (onEnd) onEnd(); return; }
      const s = steps[i], passed = i < max;
      marked = (s.at ? s.at() : []).filter(Boolean);
      marked.forEach((e) => e.classList.add('dy-mk'));
      if (marked[0]) marked[0].scrollIntoView({ block: 'center', behavior: 'smooth' });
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
    }
    const g = {
      next() { if (stopped) return; i++; max = Math.max(max, i); show(); },
      wrong(t) { const m = card.querySelector('.dy-gd-msg'); if (m) { m.hidden = false; m.textContent = '✗ ' + t; } },
      stop() { stopped = true; unmark(); card.remove(); },
      get step() { return i; },
      get cur() { return steps[i]; }, // 지금 단계 (wait 단계의 k = 기다리는 질문)
    };
    g.next();
    return g;
  };
})(typeof window !== 'undefined' ? window : globalThis);
