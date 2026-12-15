/* 모의 화면 기본 속도: 시작 전에 고르고 저장 · 처음엔 ×2 (보통 장의 체감 속도) */
(function (root) {
  const MT = root.MT;
  MT.SIM_SPEEDS = [0.5, 1, 2, 3];
  MT.simSpeed = function (v) {
    if (v != null) { if (MT.store) MT.store.set('simSpeed', v); return v; }
    const x = MT.store ? Number(MT.store.get('simSpeed', 2)) : 2;
    return MT.SIM_SPEEDS.indexOf(x) >= 0 ? x : 2;
  };
  // 시작 화면용 속도 고르기 (단추 4개)
  MT.speedPicker = function (cur, onPick) {
    const h = MT.h;
    const seg = h('div', { class: 'seg spd', role: 'group', 'aria-label': '기본 속도' });
    const mark = (v) => seg.querySelectorAll('button').forEach((b) => { const on = +b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    MT.SIM_SPEEDS.forEach((v) => MT.put(seg, h('button', { type: 'button', class: 'sb', 'data-v': v, onclick: () => { MT.simSpeed(v); mark(v); if (onPick) onPick(v); } }, ['×' + v + (v === 2 ? ' 보통장' : v === 1 ? ' 천천히' : '')])));
    mark(cur);
    return h('div', { class: 'i-speed' }, [h('span', { class: 'g-lab' }, ['속도']), seg, h('small', { class: 'muted' }, [' ×2가 보통 장의 빠르기입니다. 고른 값은 다음에도 그대로.'])]);
  };
})(typeof window !== 'undefined' ? window : globalThis);
