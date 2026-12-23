/* 장면 판단 훈련 화면: #train/scene/<id>[/practice]
   가이드: 먼저 스스로 고르고, 틀렸을 때만 화면에 ①②③ 번호 + 스포트라이트 + 볼 곳 해설이 나와 다시 고름 (손가락 애니메이션 없음).
   실전: 번호 없이 고르고, 고른 뒤 번호·이유를 보여 줌. 점수 = 맞힌 비율 − 느린 만큼(문제당 25초 넘는 시간). 기록 'scene' 최근 30회. */
(function (root) {
  const MT = root.MT;
  const NUM = ['①', '②', '③', '④', '⑤'];

  // o (선택): 다른 화면(리노 하루 등)에 끼워 쓸 때 { qs: 문제 목록, title, onDone({right, n, spent}) } — 기록·결과 화면은 부른 쪽이 맡는다
  MT.sceneView = function (view, id, mode, C, o) {
    C = C || MT.courses.s;
    const T = C.base + 'train', out = MT.backTo(C, 'train'); // out = 훈련을 마치고 돌아갈 목록
    const h = MT.h;
    const d = C.scenes.find((x) => x.id === id);
    if (!d) { MT.put(view, h('p', null, ['없는 훈련입니다.'])); return () => {}; }
    const seed = Math.floor(Math.random() * 1e9);
    const qs = o && o.qs ? o.qs : d.set(MT.rng(seed));
    let i = 0, right = 0, firstTry = true, t0 = Date.now(), spent = 0, guidedNow = false;
    const prog = h('span', { class: 'sc-prog' });
    const top = h('div', { class: 'sc-top' }, [
      h('b', null, [(o && o.title) || d.title]), h('span', { class: 'chip on' }, [mode === 'guide' ? '가이드' : '실전']), prog,
      o ? null : h('a', { class: 'btn small ghost', href: out.href }, ['✕ 나가기'])].filter(Boolean));
    const sees = h('p', { class: 'sc-sees' }, [h('span', { class: 'g-lab' }, ['보는 화면']), d.sees, ' · ' + C.book + ' ' + d.ref]);
    const stage = h('div', { class: 'sc-stage' });
    const qbox = h('div', { class: 'sc-q' });
    const box = h('div', { class: 'sc-box' }, [top, o ? null : sees, stage, qbox].filter(Boolean));
    MT.put(view, box);

    const spot = MT.spotlight ? MT.spotlight() : null; // 가이드: 문제 칸 · 번호 지점만 밝게 (튜토리얼 방식)
    function spotEl(name) { return stage.querySelector('[data-spot="' + CSS.escape(name) + '"]'); }
    function clearMarks() { stage.querySelectorAll('.sc-mk').forEach((x) => x.remove()); stage.querySelectorAll('.sc-hl').forEach((x) => x.classList.remove('sc-hl')); }
    function showMarks(q) {
      clearMarks();
      const base = stage.getBoundingClientRect();
      q.look.forEach((lk, k) => {
        const e = spotEl(lk[0]); if (!e) return;
        e.classList.add('sc-hl');
        const r = e.getBoundingClientRect();
        MT.put(stage, h('span', { class: 'sc-mk mk-n', style: 'left:' + Math.max(0, r.left - base.left - 8) + 'px;top:' + Math.max(0, r.top - base.top - 10) + 'px' }, [NUM[k] || '•']));
      });
    }
    // 대응 가이드 (있을 때만): 행동 · 비중 · 손절/청산 · 판단 시간대
    const GD = [['act', '행동'], ['size', '비중'], ['exit', '손절·청산'], ['when', '언제·무엇을 보고']];
    function guideBox(q) {
      if (!q.guide) return null;
      return h('div', { class: 'sc-gd' }, [h('b', { class: 'sc-gd-t' }, ['대응 가이드']), h('dl', null, GD.filter((g) => q.guide[g[0]]).map((g) => [h('dt', null, [g[1]]), h('dd', null, [q.guide[g[0]]])]).flat())]);
    }
    function lookList(q) { return h('ol', { class: 'g-marks sc-look' }, q.look.map((lk, k) => h('li', null, [h('span', { class: 'mk-n s' }, [NUM[k] || '•']), lk[1]]))); }
    function render() {
      const q = qs[i];
      firstTry = true; guidedNow = false; t0 = Date.now();
      clearMarks();
      if (spot) spot.off();
      prog.textContent = '문제 ' + (i + 1) + '/' + qs.length + (mode === 'practice' ? ' · 맞힘 ' + right : '');
      stage.replaceChildren(q.screen());
      const fb = h('div', { class: 'sc-fb', 'aria-live': 'polite' });
      const opts = h('div', { class: 'sc-opts' }, q.opts.map((o, k) => h('button', { type: 'button', class: 'btn sc-opt', 'data-k': k, onclick: () => pick(k, fb, opts) }, [o])));
      qbox.replaceChildren(h('p', { class: 'sc-qt' }, [q.q]), opts, fb);
    }
    function pick(k, fb, opts) {
      const q = qs[i];
      if (opts.dataset.done) return;
      const okk = k === q.a;
      opts.querySelectorAll('.sc-opt').forEach((b) => b.classList.toggle('wrong', +b.dataset.k === k && !okk));
      if (!okk && mode === 'guide') {
        guidedNow = true;
        showMarks(q);
        if (spot) spot.on(() => [qbox].concat([...stage.querySelectorAll('.sc-hl')], [...stage.querySelectorAll('.sc-mk')]).map((e) => e.getBoundingClientRect()));
        fb.replaceChildren(
          h('p', { class: 'bad' }, ['✗ 틀렸습니다. 표시된 ①② 근거를 보고 다시 골라 보십시오.']),
          h('div', { class: 'sc-guide' }, [h('span', { class: 'g-lab' }, ['볼 곳']), lookList(q)]),
          h('p', { class: 'muted small' }, [q.why]),
        );
        firstTry = false; return;
      }
      opts.dataset.done = '1';
      guidedNow = false;
      if (spot) spot.off();
      spent += Math.min(120, (Date.now() - t0) / 1000);
      if (okk && firstTry) right++;
      if (d.onAnswer) d.onAnswer(q, okk && firstTry); // 공통 과정: 틀린 규칙 모으기
      if (o && o.onAnswer) o.onAnswer(i, okk && firstTry);
      opts.querySelectorAll('.sc-opt').forEach((b) => { b.disabled = true; if (+b.dataset.k === q.a) b.classList.add('right'); });
      showMarks(q);
      fb.replaceChildren(...[MT.verdictBox ? MT.verdictBox(q) : null, h('p', { class: okk ? 'good' : 'bad' }, [okk ? '✓ 맞습니다' : '✗ 정답: ' + q.opts[q.a]]), h('p', null, [q.why]), guideBox(q), q.cases && MT.caseChartBox ? MT.caseChartBox({ cases: q.cases }) : null, MT.knowBox ? MT.knowBox(q, C, C.lessons.find((L) => L.scene === (o && o.sceneIds ? o.sceneIds[i] : d.id))) : null, lookList(q),
        h('button', { type: 'button', class: 'btn', onclick: next }, [i + 1 < qs.length ? '다음 문제 ▶' : '결과 보기'])].filter(Boolean));
      fb.querySelector('button.btn').focus({ preventScroll: true });
    }
    function go(hash) { if (location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = hash; }
    function next() { i++; if (i < qs.length) render(); else finish(); }
    function finish() {
      clearMarks();
      if (o && o.onDone) { if (spot) spot.off(); o.onDone({ right: right, n: qs.length, spent: spent }); return; }
      const pct = Math.round(right / qs.length * 100);
      const slow = Math.max(0, Math.round(spent / qs.length - 25));
      const score = mode === 'practice' ? Math.max(0, pct - slow) : null;
      if (mode === 'practice') MT.addScene(C.key, { id: id, score: score, right: right, n: qs.length });
      MT.markStudy();
      stage.replaceChildren();
      qbox.replaceChildren(h('div', { class: 'card sc-end' }, [
        h('h2', null, [mode === 'practice' ? score + '점' : '가이드 끝']),
        h('p', null, [qs.length + '문제 중 ' + right + '문제를 한 번에 맞혔습니다.' + (mode === 'practice' && slow ? ' 문제당 평균 ' + Math.round(spent / qs.length) + '초 (25초 넘은 만큼 감점).' : '')]),
        MT.curriculum && MT.curriculum.nextCard ? MT.curriculum.nextCard() : null,
        h('div', { class: 'c-btns' }, [h('button', { type: 'button', class: 'btn', onclick: () => go(T + '/scene/' + id + '/practice') }, ['실전 연습 (새 문제)']), h('button', { type: 'button', class: 'btn ghost', onclick: () => go(T + '/scene/' + id) }, ['가이드 다시']), h('a', { class: 'btn ghost', href: out.href }, [out.text])]),
      ].filter(Boolean)));
    }
    const onResize = () => { if (qs[i] && (guidedNow || qbox.querySelector('.sc-opts[data-done]'))) showMarks(qs[i]); };
    window.addEventListener('resize', onResize);
    render();
    return function cleanup() { if (spot) spot.off(); window.removeEventListener('resize', onResize); };
  };
})(typeof window !== 'undefined' ? window : globalThis);
