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

/* 미리 매수 금액 정하기 (실제 HTS의 수량 줄처럼 호가를 누르기 전에): 0 = 훈련 기본 금액. 채점은 수익률·규칙 기준이라 금액과 무관 */
(function (root) {
  const MT = root.MT;
  MT.BUY_WONS = [0, 1e6, 3e6, 5e6, 1e7];
  const man = (w) => MT.fmt(Math.round(w / 10000)) + '만';
  MT.amountPicker = function (base, onPick) {
    const h = MT.h, saved = MT.store.get('simWon', 0);
    const seg = h('div', { class: 'seg amt', role: 'group', 'aria-label': '매수 금액 미리 정하기' });
    const pick = (v) => { seg.querySelectorAll('button').forEach((b) => { const on = +b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); onPick(v); };
    MT.BUY_WONS.forEach((v) => MT.put(seg, h('button', { type: 'button', class: 'sb', 'data-v': v, onclick: () => { MT.store.set('simWon', v); pick(v); } }, [v ? man(v) : '기본 ' + man(base)])));
    pick(MT.BUY_WONS.indexOf(saved) >= 0 ? saved : 0);
    return h('div', { class: 'amt-w' }, [h('span', null, ['매수 금액']), seg, MT.tipBtn ? MT.tipBtn('호가를 누르기 전에 한 번에 얼마어치 살지 정합니다. 실제 HTS의 빠른 수량 단추(고정 금액)와 같습니다. 고른 값은 다음 훈련에도 그대로 남습니다. 점수는 규칙과 수익률로 매기므로 금액과 상관없습니다.') : null]);
  };
})(typeof window !== 'undefined' ? window : globalThis);
