/* HTS 호가주문창 화면: #train/hts (창 둘러보기) · #train/hts/practice (실전 과제) · #train/hts/link (화면 연계 연습). */
(function (root) {
  const MT = root.MT, H = MT.hts;
  const h = (...a) => MT.h(...a);

  const head = (mode, right) => h('div', { class: 'ht-top' }, [h('b', null, ['HTS 호가주문창']),
    h('div', { class: 'seg', role: 'group', 'aria-label': '연습 종류' }, [['guide', '둘러보기', '#train/hts'], ['practice', '실전 과제', '#train/hts/practice'], ['link', '화면 연계', '#train/hts/link']].map((x) => h('a', { class: 'sb' + (x[0] === mode ? ' on' : ''), href: x[2], 'aria-current': x[0] === mode ? 'page' : null }, [x[1]]))),
    right || null, h('a', { class: 'btn small ghost ht-x', href: MT.backTo(MT.courses.s, 'train').href }, ['✕ 나가기'])]);

  H.view = function (view, parts) {
    const mode = parts[0] === 'practice' || parts[0] === 'link' ? parts[0] : 'guide';
    if (mode === 'link') { MT.put(view, h('div', { class: 'ht' }, [head('link'), H.linkView()])); return null; }
    const guide = mode === 'guide', seed = Date.now() % 100000;
    const box = h('div', { class: 'ht' }), prog = h('span', { class: 'ht-prog' }), card = h('div', { class: 'ht-card', 'aria-live': 'polite' }), holder = h('div', { class: 'ht-win' });
    MT.put(box, head(mode, prog), h('div', { class: 'ht-grid' }, [holder, card]));
    MT.put(view, box);
    const navEl = document.querySelector('[data-nav]'), nr = navEl && navEl.parentNode.getBoundingClientRect(); // 휴대폰 아래 메뉴 막대 위에 안내 카드를 둔다
    box.style.setProperty('--ht-nav', (nr && nr.top > innerHeight / 2 ? Math.round(innerHeight - nr.top) : 0) + 'px');
    const spot = MT.spotlight(), ghost = MT.ghostHand();
    const list = guide ? H.TOUR : H.TASKS.slice().sort((a, b) => MT.rng(seed + H.TASKS.indexOf(a) * 7)() - MT.rng(seed + H.TASKS.indexOf(b) * 7)()).slice(0, 6);
    let idx = 0, step = null, memo = {}, solved = false, ended = false, miss = 0, lock = false, timers = [], t0 = Date.now();
    const ctl = { drift: 0 };
    const later = (fn, ms) => { timers.push(setTimeout(() => { if (!ended) fn(); }, ms)); };
    // 휴대폰: 설명(카드)을 읽고 [해 보기]를 누르면 접힌 '할 일' 줄만 남는다 (js/sim/guide-strip.js)
    const spots = () => { const pop = holder.querySelector('.hx-pop:not([hidden])'); return pop ? [pop.getBoundingClientRect()] : solved ? [] : (step.at || []).map((a) => win.rect(a.t)); };
    const strip = guide ? MT.guideStrip({ spots: spots, bottom: () => innerHeight - (parseFloat(box.style.getPropertyValue('--ht-nav')) || 0), busy: () => win.busy }) : null;
    const narrow = () => getComputedStyle(card).position === 'fixed';
    const folded = () => !!(strip && strip.on());
    function foldUp() {
      card.hidden = true;
      const say = step.act || '테두리 친 곳을 차례로 보십시오';
      strip.show({ tone: step.act ? 'do' : 'look', text: say, open: unfold, btns: step.check ? (step.ghost ? [['손 동작', () => { strip.fit(); play(); }]] : []) : [['다음 ▶', next, true]] });
      strip.fit(); later(play, 400);
    }
    function unfold() { ghost.stop(); strip.hide(); card.hidden = false; later(fit, 30); }
    const win = H.window(holder, { on: judge, drag: () => ghost.stop() });

    function start(i) {
      timers.forEach(clearTimeout); timers = []; ghost.stop();
      idx = i; step = list[i]; solved = lock = false; memo = {}; ctl.drift = 0;
      const w = H.newWin(seed + i, step.pos);
      win.load(w);
      if (step.setup) { step.setup(w, memo); w.log.length = 0; }
      win.openExt(!!step.ext); win.render();
      win.say(guide ? '가상 계좌입니다. 마음껏 눌러 보십시오.' : '시세가 움직입니다. 과제대로 정확하게.', 'info');
      if (guide) MT.store.set('htsTour', i);
      card.hidden = false; if (strip) strip.hide();
      draw(); if (guide) { spot.on(rects); later(fit, 60); if (!narrow()) later(play, 700); }
    }
    const presses = () => (MT.padSettings().click === 'double' ? '두 번 누르기' : '한 번 누르기');
    function rects() {
      if (strip) strip.place();
      const rs = [(folded() ? strip.el : card).getBoundingClientRect()], pop = holder.querySelector('.hx-pop:not([hidden])');
      if (pop) rs.push(pop.getBoundingClientRect());
      if (!solved) (step.at || []).forEach((a) => { if (pop && a.t.indexOf('.hx-pop') < 0) return; rs.push({ rect: win.rect(a.t), ring: true, label: a.l.replace('*', presses()) }); });
      const c = rs[0], under = (r) => !folded() && narrow() && r.top + r.height / 2 > c.top && r.top < c.bottom; // 안내 카드 밑에 깔린 자리는 빼고
      return rs.filter((r, i) => r && (!('rect' in r) || (r.rect && !under(r.rect))));
    }
    // 좁은 화면: 아래 붙은 안내 카드에 가리지 않게 눌러야 할 자리를 위로 올린다
    // last = 한 동작을 마친 뒤에는 다음(마지막) 자리만 맞춘다
    function fit(last) {
      if (folded()) { strip.fit(last === true ? spots().slice(-1) : null); return; }
      let r = (step.at || []).map((a) => win.rect(a.t)).filter(Boolean); if (!r.length) return;
      if (last) r = r.slice(-1);
      const top = Math.min(...r.map((x) => x.top)), bot = Math.max(...r.map((x) => x.bottom)), c = card.getBoundingClientRect(), fixed = getComputedStyle(card).position === 'fixed', lo = fixed ? c.top - 12 : innerHeight - 12;
      if (bot > lo || top < 60) window.scrollBy({ top: bot - top > lo - 90 ? top - 90 : top - Math.max(90, (lo - (bot - top)) / 2), behavior: 'auto' });
    }
    function play() {
      if (!step.ghost || solved) return;
      ghost.play(step.ghost.map((g) => ({ do: g.do === 'tap' && /^(buy|sell|stop)|data-kind/.test(g.at) && MT.padSettings().click === 'double' ? 'dbl' : g.do, rect: () => win.rect(g.at), to: g.to ? () => win.rect(g.to) : null })));
    }
    function judge(e) {
      if (solved || ended || !step || !step.check || lock) return;
      const r = step.check(e, win.w, memo);
      if (!r) { if (guide) fit(true); return; }
      if (r.wait) { note('info', r.wait); if (folded()) strip.show({ tone: 'info', text: r.wait }); ghost.stop(); if (step.after) step.after(ctl); else ctl.drift = -1; return; }
      if (r.done) {
        solved = true; ctl.drift = 0; ghost.stop(); draw(r.done);
        if (folded()) strip.show({ tone: 'ok', text: '✓ ' + r.done, btns: [[idx + 1 < list.length ? '다음 ▶' : '끝내기 ▶', next, true]] });
        if (!guide) later(next, 1100); else { const b = card.querySelector('.ht-next'); if (b && getComputedStyle(card).position !== 'fixed') b.focus({ preventScroll: true }); }
      } else if (r.bad) {
        miss++; lock = true; note('bad', r.bad + (guide ? ' 다시 해 봅니다.' : '')); if (folded()) strip.show({ tone: 'bad', text: '✗ ' + r.bad + ' 다시 해 봅니다.' }); const again = folded(); later(() => { start(idx); if (again) foldUp(); }, guide ? 2200 : 1700);
      }
    }
    function note(tone, text) { const n = card.querySelector('.ht-note'); n.className = 'ht-note ' + tone; n.innerHTML = (tone === 'bad' ? '✗ ' : '') + text; }
    function next() { if (idx + 1 < list.length) start(idx + 1); else finish(); }

    function draw(done) {
      prog.textContent = guide ? (idx + 1) + ' / ' + list.length : '과제 ' + (idx + 1) + ' / ' + list.length + ' · 실수 ' + miss;
      const read = !step.check, kids = [];
      if (guide) {
        kids.push(h('div', { class: 'ht-ch' }, H.CHAPTERS.map((c, i) => h('button', { type: 'button', class: i === step.ch ? 'on' : '', 'aria-current': i === step.ch ? 'step' : null, onclick: () => start(H.TOUR.findIndex((s) => s.ch === i)) }, [c]))),
          h('h2', null, [(idx + 1) + '. ' + step.title]), h('div', { class: 'ht-say', html: step.say }));
        if (step.act) kids.push(h('p', { class: 'ht-act', html: '<span class="g-lab">할 일</span> ' + step.act }));
      } else kids.push(h('h2', { class: 'ht-task', html: step.say(memo) }));
      kids.push(h('p', { class: 'ht-note' + (done ? ' ok' : ''), html: done ? '✓ ' + done : '' }));
      if (guide) kids.push(h('div', { class: 'ht-btns' }, [
        h('button', { type: 'button', class: 'btn small ghost', disabled: idx === 0, onclick: () => start(idx - 1) }, ['◀ 이전']),
        narrow() && !done && (step.check || step.at) ? h('button', { type: 'button', class: 'btn small ht-try', onclick: foldUp }, [step.check ? '해 보기 ▶' : '접고 보기']) : step.ghost && !done ? h('button', { type: 'button', class: 'btn small ghost', onclick: () => { fit(); play(); } }, ['손 동작 보기']) : null,
        h('button', { type: 'button', class: 'btn small ht-next' + (done || read ? '' : ' ghost'), onclick: next }, [done || read ? (idx + 1 < list.length ? '다음 ▶' : '끝내기 ▶') : '건너뛰기'])]));
      card.replaceChildren(...kids);
    }

    const beat = setInterval(() => {
      if (ended || document.hidden || win.busy || !step) return;
      if (ctl.drift) win.step(MT.upTicks(win.w.pad.price, ctl.drift)); // 스탑·알림이 닿는 모습을 보여 준다
      else if (!guide && !solved && !step.still && !lock) win.step();
    }, 1100);

    function finish() {
      stop(); box.replaceChildren(head(mode));
      const res = h('div', { class: 'card ht-end' });
      if (guide) {
        MT.store.set('htsTour', 0); MT.store.set('htsTourDone', true);
        MT.put(res, h('h2', null, ['창 둘러보기를 마쳤습니다']), h('p', null, ['이제 시세가 움직이는 실전 과제로 손에 익히십시오.']),
          MT.curriculum && MT.curriculum.nextCard ? MT.curriculum.nextCard() : null,
          h('div', { class: 'c-btns' }, [h('a', { class: 'btn', href: '#train/hts/practice' }, ['▶ 실전 과제']), h('a', { class: 'btn ghost', href: '#train/hts/link' }, ['화면 연계 연습']), h('a', { class: 'btn ghost', href: '#learn/L5b' }, ['레슨 보기'])]));
      } else {
        const sec = Math.round((Date.now() - t0) / 1000), sc = H.score(miss, sec), all = MT.store.get('hts', []);
        all.push({ at: Date.now(), score: sc, miss: miss, sec: sec }); MT.store.set('hts', all.slice(-20));
        MT.put(res, h('h2', null, ['실전 과제 ' + sc + '점']), h('p', null, ['실수 ' + miss + '번 · ' + sec + '초 · 최고 ' + Math.max(...all.map((x) => x.score)) + '점']), h('p', { class: 'muted small' }, ['점수 = 100 − 실수 × 12 − (90초를 넘긴 시간 ÷ 2)']),
          MT.curriculum && MT.curriculum.nextCard ? MT.curriculum.nextCard() : null,
          h('div', { class: 'c-btns' }, [h('button', { type: 'button', class: 'btn', onclick: () => { view.innerHTML = ''; again = H.view(view, ['practice']); } }, ['▶ 다시']), h('a', { class: 'btn ghost', href: '#train/hts' }, ['둘러보기']), h('a', { class: 'btn ghost', href: MT.backTo(MT.courses.s, 'train').href }, [MT.backTo(MT.courses.s, 'train').text])]));
      }
      MT.put(box, res);
    }
    let again = null;
    function stop() { ended = true; clearInterval(beat); timers.forEach(clearTimeout); spot.off(); ghost.remove(); if (strip) strip.remove(); win.close(); document.querySelectorAll('.hx-o.fly').forEach((x) => x.remove()); }
    const want = parts[1] != null && parts[1] !== '' ? +parts[1] - 1 : guide ? MT.store.get('htsTour', 0) : 0; // #train/hts/guide/5 = 5번째 걸음
    start(want > 0 && want < list.length ? want : 0);
    return function cleanup() { if (!ended) stop(); if (again) again(); };
  };

  // ---------- 화면 연계(공유그룹) 미니 연습 ----------
  H.linkView = function () {
    const S = ['가온반도체', '누리로봇', '한빛조선'], COL = ['해제', '1', '2'], HOLD = '세종바이오';
    let wins = [{ id: 'list', name: '관심종목', group: 1, stock: S[0] }, { id: 'day', name: '일봉 차트', group: 1, stock: S[0] }, { id: 'min', name: '분봉 차트', group: 0, stock: S[2] }, { id: 'ord', name: '메인 호가주문창', group: 2, stock: S[2] }, { id: 'hold', name: '보유 종목 호가주문창', group: 1, stock: HOLD, hold: true }, { id: 'idx', name: '지수 차트', group: 1, stock: '코스피', fix: true }];
    const box = h('div', { class: 'lk' }), msg = h('p', { class: 'ht-note', 'aria-live': 'polite' });
    const WANT = { list: [1], day: [1], min: [1], ord: [1], hold: [0, 2], idx: [0, 2] };
    const bad = () => wins.filter((w) => WANT[w.id].indexOf(w.group) < 0).concat(wins.find((w) => w.id === 'hold').group === 2 && wins.find((w) => w.id === 'idx').group === 2 ? [wins.find((w) => w.id === 'idx')] : []);
    function draw() {
      box.replaceChildren(h('div', { class: 'card' }, [h('h2', null, ['공유그룹 맞추기']), h('p', null, ['창 왼쪽 위 번호가 같은 창끼리만 종목이 함께 바뀝니다. 관심종목을 누르면 ', h('b', null, ['일봉·분봉·메인 호가주문창']), '이 따라오고, ', h('b', null, ['보유 종목 창과 지수 차트']), '는 그대로 있게 맞추십시오.']), h('p', { class: 'muted small' }, ['번호를 누르면 1 → 2 → 해제로 바뀝니다. 다 맞췄으면 관심종목에서 종목을 눌러 보십시오.'])]),
        h('div', { class: 'lk-grid' }, wins.map((w) => h('div', { class: 'lk-w g' + w.group + (w.moved ? ' moved' : '') }, [
          h('div', { class: 'lk-h' }, [h('button', { type: 'button', class: 'lk-g', 'data-id': w.id, 'aria-label': w.name + ' 공유그룹 ' + COL[w.group] + ' — 눌러서 바꾸기', onclick: () => { wins = wins.map((x) => Object.assign({}, x, { moved: false }, x.id === w.id ? { group: (x.group + 1) % 3 } : {})); msg.textContent = ''; msg.className = 'ht-note'; draw(); } }, [COL[w.group]]), h('b', null, [w.name])]),
          w.id === 'list' ? h('div', { class: 'lk-l' }, S.map((s) => h('button', { type: 'button', class: 'sb' + (w.stock === s ? ' on' : ''), onclick: () => pick(s) }, [s]))) : h('p', { class: 'lk-s' }, [w.stock, h('small', null, [w.moved ? ' ← 바뀜' : w.hold ? ' 보유 중' : ''])])]))), msg);
    }
    function pick(s) {
      const b = bad(), before = wins;
      wins = H.linkPick(wins, 'list', s).map((w, i) => Object.assign({}, w, { moved: w.id !== 'list' && w.stock !== before[i].stock }));
      const hold = wins.find((w) => w.id === 'hold');
      if (!b.length) { msg.className = 'ht-note ok'; msg.innerHTML = '✓ 맞습니다. 그룹 1은 함께 바뀌고 보유 종목 창과 지수는 그대로입니다. 그룹 하나에는 핵심 창 4~5개만 두면 느려지지 않습니다.'; MT.store.set('htsLink', true); } else { msg.className = 'ht-note bad'; msg.innerHTML = '✗ ' + (hold.moved ? '<b>보유 종목 창까지 바뀌었습니다.</b> 급락해도 엉뚱한 종목을 보게 됩니다. ' : '') + '다시 볼 창: ' + b.map((w) => w.name).join(', '); wins = wins.map((w) => (w.id === 'hold' ? Object.assign({}, w, { stock: HOLD }) : w.fix ? Object.assign({}, w, { stock: '코스피' }) : w)); }
      draw();
    }
    draw();
    return box;
  };
})(typeof window !== 'undefined' ? window : globalThis);
