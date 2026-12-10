/* 암산 드릴 화면: 10문제, 문제마다 시간 재기, 끝나면 정답 수·평균 시간·종류별 기록 */
(function () {
  const MT = window.MT;
  const h = (...a) => MT.h(...a);
  const N = 10;
  const rec = () => MT.store.get('mental', {});

  function menu(view) {
    const R = rec();
    MT.put(view, h('div', { class: 'crumb' }, [h('a', { href: '#quiz' }, ['← 퀴즈 메뉴'])]),
      h('h1', null, ['암산 드릴']),
      h('p', { class: 'muted' }, ['호가창·체결을 보며 자주 하는 어림 계산을 시간 재며 연습합니다. 정확한 값이 아니라 "자릿수와 대략"을 맞히는 연습입니다. 한 번에 ' + N + '문제, 목표는 문제당 ' + MT.mentalTarget + '초 안.']),
      h('a', { class: 'btn big', href: '#quiz/mental/mix' }, ['섞어서 ' + N + '문제 시작 →']),
      h('h2', null, ['종류별']),
      h('div', { class: 'cards mm-kinds' }, Object.keys(MT.mental).map((k) => {
        const x = R[k];
        return h('a', { class: 'card mm-kind', href: '#quiz/mental/' + k }, [h('b', null, [MT.mentalNames[k]]),
          h('small', null, [x && x.n ? '정답 ' + Math.round(x.right / x.n * 100) + '% · 평균 ' + (x.time / x.n).toFixed(1) + '초 · ' + x.n + '문제' : '아직 안 풀어 봄'])]);
      })),
      h('p', { class: 'muted small' }, ['자주 하면 익숙해집니다: 같은 어림 방법을 반복하면 계산하지 않고도 "대략 1억 안팎"처럼 바로 떠오르게 됩니다. 기록은 이 기기에만 저장됩니다.']));
  }

  MT.mentalView = function (view, kind) {
    if (!kind) return menu(view);
    const keys = Object.keys(MT.mental);
    const r = MT.rng(Date.now() % 1e9);
    let n = 0, right = 0, tSum = 0, fast = 0, timer = null;
    const box = h('div', { class: 'quiz mm' });
    MT.put(view, h('div', { class: 'crumb' }, [h('a', { href: '#quiz/mental' }, ['← 암산 드릴'])]),
      h('h1', null, ['암산 드릴' + (MT.mentalNames[kind] ? ' · ' + MT.mentalNames[kind] : ' · 섞어서')]), box);
    const stop = () => { if (timer) clearInterval(timer); timer = null; };
    // 화면을 떠나면 시계를 멈춘다
    window.addEventListener('hashchange', stop, { once: true });

    function bookTable(rows) {
      return h('table', { class: 'mm-book' }, [h('tbody', null, rows.map((x, i) => h('tr', null, [
        h('td', { class: 'muted' }, ['매수 ' + (i + 1)]), h('td', { class: 'up' }, [MT.fmt(x[0]) + '원']), h('td', null, [MT.fmt(x[1]) + '주'])])))]);
    }
    function next() {
      stop();
      if (n >= N) return done();
      const k = MT.mental[kind] ? kind : r.pick(keys);
      const q = MT.mental[k](r);
      n++;
      const t0 = performance.now();
      const clock = h('span', { class: 'mm-clock', 'aria-live': 'off' }, ['0.0초']);
      timer = setInterval(() => { const s = (performance.now() - t0) / 1000; clock.textContent = s.toFixed(1) + '초'; clock.classList.toggle('late', s > MT.mentalTarget); }, 100);
      box.innerHTML = '';
      MT.put(box, h('div', { class: 'qhead' }, [h('span', null, [n + ' / ' + N + ' · 맞힘 ' + right]), h('span', { class: 'tag' }, [q.kind]), clock]));
      const card = h('section', { class: 'lcard' }, [h('p', { class: 'q-text' }, [q.q]), q.book ? bookTable(q.book) : null]);
      const opts = h('div', { class: 'opts' });
      q.opts.forEach((o, i) => MT.put(opts, h('button', { class: 'opt', onclick: () => answer(i) }, [o])));
      MT.put(card, opts); MT.put(box, card);
      function answer(i) {
        stop();
        const sec = (performance.now() - t0) / 1000;
        const ok = i === q.a;
        if (ok) right++;
        if (ok && sec <= MT.mentalTarget) fast++;
        tSum += sec;
        const R = rec(); const x = R[k] || { n: 0, right: 0, time: 0 };
        x.n++; x.right += ok ? 1 : 0; x.time += sec; R[k] = x; MT.store.set('mental', R);
        MT.markStudy();
        opts.querySelectorAll('button').forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); });
        MT.put(card, h('div', { class: 'fb ' + (ok ? 'ok' : 'no') }, [
          h('b', null, [(ok ? '✓ 맞았습니다' : '✗ 틀렸습니다') + ' · ' + sec.toFixed(1) + '초' + (ok && sec <= MT.mentalTarget ? ' (목표 안)' : sec > MT.mentalTarget ? ' (목표 ' + MT.mentalTarget + '초 넘음)' : '')]),
          h('p', { class: 'mm-exact' }, ['정확한 값: ' + q.exact]),
          h('p', { class: 'calc-tip' }, [h('b', null, ['💡 이렇게 어림 ']), q.how]),
        ]), h('div', { class: 'c-btns' }, [
          h('button', { class: 'btn', onclick: next }, [n >= N ? '결과 보기' : '다음 문제 →']),
          h('a', { class: 'btn ghost', href: '#quiz/mental' }, ['그만']),
        ]));
        card.querySelector('.c-btns .btn').focus();
      }
    }
    function done() {
      box.innerHTML = '';
      const avg = tSum / N;
      MT.put(box, h('section', { class: 'lcard center' }, [
        h('div', { class: 'r-score ' + (right >= 8 ? 'good' : right >= 5 ? 'mid' : 'bad') }, [right + ' / ' + N]),
        h('p', null, ['평균 ' + avg.toFixed(1) + '초 · ' + MT.mentalTarget + '초 안에 맞힌 문제 ' + fast + '개']),
        h('p', { class: 'muted' }, [right >= 8 && avg <= MT.mentalTarget ? '좋습니다. 훈련 화면에서도 계산 보기를 열기 전에 먼저 어림해 보십시오.' : '틀린 문제의 "이렇게 어림"을 한 번 더 읽고 같은 종류를 다시 풀어 보십시오.']),
        h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: '#quiz/mental/' + kind, onclick: (e) => { e.preventDefault(); view.innerHTML = ''; MT.mentalView(view, kind); } }, ['한 번 더']), h('a', { class: 'btn ghost', href: '#quiz/mental' }, ['종류 고르기']), h('a', { class: 'btn ghost', href: '#train' }, ['훈련하러 가기'])]),
      ]));
    }
    next();
  };
})();
