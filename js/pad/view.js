/* 호가창 클릭 주문 연습 화면. #train/pad (가이드) · #train/pad/practice (실전 연습).
   누르기(더블클릭/원클릭) · 숫자 끌어 정정 · 바깥으로 끌어 취소 · X · 일괄취소 · 수량·다중·현금/신용·호가 고정. */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);
  const STILL = ['modify', 'cancelDrag', 'cancelAll', 'fixScroll']; // 걸어 둔 주문이 저절로 체결되면 안 되는 과제는 시세를 멈춘다

  MT.padSettings = () => Object.assign({ click: 'double' }, MT.store.get('padSet', {}));

  MT.padView = function (view, mode, startAt) {
    const practice = mode === 'practice';
    const ui = { pct: 30, multi: 1, fixed: true, offset: 0, click: MT.padSettings().click };
    const seed0 = Date.now() % 100000;
    const rnd = MT.rng(seed0);
    let list = MT.padMissions.slice();
    if (practice) { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } list = list.slice(0, 5); }
    let idx = 0, ms = null, pad = null, n0 = 0, mistakes = 0, solved = false, ended = false;
    let arm = null, down = null, drag = null, fixHint = 0, timer = null, resetT = null;
    const t0 = Date.now();
    const ghost = MT.ghostHand();

    const box = h('div', { class: 'pad' });
    const top = h('div', { class: 'pad-top' });
    const task = h('div', { class: 'pad-task', 'aria-live': 'polite' });
    const ctl = h('div', { class: 'pad-ctl' });
    const lad = h('div', { class: 'pad-lad', role: 'grid', 'aria-label': '호가창 — 오른쪽 분홍 끝 칸 매수, 왼쪽 파란 끝 칸 매도' });
    const nav = h('div', { class: 'pad-nav' });
    const foot = h('div', { class: 'pad-foot' }); // 호가창 바로 아래 (휴대폰 가로에서도 함께 보이게)
    const wrap = h('div', { class: 'pad-wrap' }, [
      h('div', { class: 'pad-mid' }, [MT.htsBar('order', { note: '가상 계좌' }), h('div', { class: 'pad-head' }, [['매도', 'sell'], ['매도잔량', 'qa'], ['호가', 'p'], ['매수잔량', 'qb'], ['매수', 'buy']].map((x) => h('span', { class: x[1] }, [x[0]]))), lad,
        h('div', { class: 'pad-drop', 'data-drop': '1' }, ['취소주문 (◆를 끌어 놓기)']), foot]),
    ]);
    const msg = h('div', { class: 'pad-msg', 'aria-live': 'polite' });
    MT.put(box, top, task, msg, ctl, wrap, nav); // 결과 안내(msg)는 과제 바로 아래: 맨 밑에 두면 휴대폰 메뉴 막대에 가린다
    MT.put(view, box);

    const won = (n) => MT.fmt(n) + '원';
    const spot = MT.spotlight ? MT.spotlight() : null; // 가이드: 과제 칸 · 안내 글 · 손 동작 자리만 밝게 (튜토리얼 방식)
    function spotOn() {
      if (!spot || practice) return;
      spot.on(() => {
        const rs = [task.getBoundingClientRect(), msg.getBoundingClientRect()];
        if (!solved) {
          const st = ms.ghost(pad) || [], many = st.length > 1;
          st.forEach((s, k) => {
            const no = many ? '①②③④⑤'[k] + ' ' : '';
            const lab = s.do === 'drag' ? '여기서 끌어' : s.do === 'swipe' ? '여기를 밀기' : s.at && s.at.cell ? '여기를 ' + (ui.click === 'double' ? '두 번' : '한 번') : '여기 누르기';
            rs.push({ rect: locate(s.at || s.from), ring: true, label: no + lab });
            if (s.to) rs.push({ rect: locate(s.to), ring: true, label: '여기에 놓기' });
          });
        }
        return rs;
      });
    }
    function say(html, tone) { msg.className = 'pad-msg ' + (tone || ''); msg.innerHTML = html; }

    function start(i) {
      clearTimeout(resetT);
      idx = i; ms = list[i]; solved = false; arm = null;
      const b = (ms.base || MT.padBase)(MT.rng(seed0 + i * 31 + mistakes));
      pad = new MT.Pad({ seed: seed0 + i, prev: b.prev, price: b.price });
      Object.assign(ui, { pct: 30, multi: 1, fixed: true, offset: 0 });
      ms.setup(pad, ui);
      n0 = pad.log.length;
      say(practice ? '시세가 움직입니다. 지시대로 빠르고 정확하게.' : '먼저 손 동작을 보고 따라 하세요.', 'info');
      renderAll();
      spotOn();
      if (!practice) setTimeout(() => { if (!ended && ms === list[i]) playGhost(); }, 450);
    }
    function locate(a) {
      if (!a) return null;
      if (a.btn) { const b = ctl.querySelector('[data-b="' + a.btn + '"]') || foot.querySelector('[data-b="' + a.btn + '"]'); return b && b.getBoundingClientRect(); }
      if (a.ochip || a.chip) { const c = lad.querySelector('.ochip[data-id="' + (a.ochip || a.chip) + '"] .cq'); return c && c.getBoundingClientRect(); }
      if (a.cell) { const r = lad.querySelector('.pr[data-p="' + a.price + '"] .pc.' + a.cell); return r && r.getBoundingClientRect(); }
      if (a.outside) return wrap.querySelector('.pad-drop').getBoundingClientRect();
      if (a.ladder) return lad.getBoundingClientRect();
      return null;
    }
    function playGhost() {
      ghost.stop();
      const steps = ms.ghost(pad).map((s) => ({ do: s.do === 'tap' && s.at.cell && ui.click === 'double' ? 'dbl' : s.do, rect: () => locate(s.at || s.from), to: s.to ? () => locate(s.to) : null }));
      ghost.play(steps);
    }
    function after() {
      const es = pad.log.slice(n0); n0 = pad.log.length;
      if (solved || !es.length) return;
      const r = ms.judge(es, pad, ui);
      if (r && r.done) {
        solved = true; say('✓ ' + r.done, 'ok'); if (spot) spot.off();
        if (practice) resetT = setTimeout(next, 1400);
      } else if (r && r.bad) {
        mistakes++; say('✗ ' + r.bad + (practice ? '' : ' — 처음부터 다시 해 봅니다.'), 'bad');
        resetT = setTimeout(() => start(idx), practice ? 1600 : 2200);
      }
      renderAll();
    }
    function next() { if (idx + 1 < list.length) start(idx + 1); else finish(); }

    // ---------- 그리기 ----------
    function seg(label, items) {
      return h('div', { class: 'pc-g' }, [h('span', { class: 'pc-l' }, [label]), h('div', { class: 'seg' }, items.map((it) => h('button', { type: 'button', class: 'sb' + (it.on ? ' on' : ''), 'data-b': it.b, 'aria-pressed': it.on ? 'true' : 'false', onclick: it.fn }, [it.t])))]);
    }
    function renderTop() {
      top.innerHTML = '';
      MT.put(top, h('b', null, ['호가창 클릭 주문 연습']), h('span', { class: 'mode-chip ' + (practice ? 'm-prac' : 'm-guide') }, [practice ? '실전 연습' : '가이드']),
        h('span', { class: 'pad-prog' }, ['과제 ' + (idx + 1) + '/' + list.length + (practice ? ' · 실수 ' + mistakes : '')]),
        h('a', { class: 'btn small ghost pad-x', href: MT.backTo(MT.courses.s, 'train').href, 'aria-label': '나가기' }, ['✕', h('span', null, [' 나가기'])]));
    }
    function renderTask() {
      task.innerHTML = '';
      MT.put(task, h('div', { class: 'pt-h' }, [h('b', null, [ms.title]), h('small', null, [' 책 ' + ms.ref])]), h('p', { class: 'pt-say', html: ms.say(pad) }),
        h('div', { class: 'pt-btns' }, [
          !practice ? h('button', { type: 'button', class: 'btn small ghost', onclick: playGhost }, ['▶ 손 동작 다시 보기']) : null,
          solved && !practice ? h('button', { type: 'button', class: 'btn small', onclick: next }, [idx + 1 < list.length ? '다음 과제 ▶' : '끝내기 ▶']) : null,
        ]));
    }
    function setPct(v) { ui.pct = v; renderCtl(); }
    function renderCtl() {
      ctl.innerHTML = '';
      MT.put(ctl,
        seg('주문', [{ t: '현금', b: 'cash', on: pad.mode === 'cash', fn: () => { pad.setMode('cash'); after(); } }, { t: '신용', b: 'credit', on: pad.mode === 'credit', fn: () => { pad.setMode('credit'); after(); } }]),
        seg('수량', [10, 30, 50, 100].map((v) => ({ t: v + '%', b: 'pct' + v, on: ui.pct === v, fn: () => setPct(v) }))),
        seg('다중', [1, 3].map((v) => ({ t: v === 1 ? '1칸' : '3칸', b: 'multi' + v, on: ui.multi === v, fn: () => { ui.multi = v; renderCtl(); } }))),
        seg('클릭', [{ t: '더블', b: 'dbl', on: ui.click === 'double', fn: () => setClick('double') }, { t: '원클릭', b: 'one', on: ui.click === 'one', fn: () => setClick('one') }]),
        h('button', { type: 'button', class: 'sb fix' + (ui.fixed ? ' on' : ''), 'data-b': 'fix', 'aria-pressed': ui.fixed ? 'true' : 'false', onclick: () => { ui.fixed = !ui.fixed; if (ui.fixed) ui.offset = 0; renderAll(); } }, [ui.fixed ? '🔒 호가 고정' : '🔓 고정 해제']));
    }
    function setClick(v) { ui.click = v; MT.store.set('padSet', { click: v }); renderCtl(); say(v === 'one' ? '원클릭: 한 번 누르면 바로 주문됩니다. 빠른 만큼 오클릭도 바로 나갑니다.' : '더블클릭: 같은 칸을 두 번 눌러야 주문됩니다 (책 권장 시작).', 'info'); }
    let rh = 40; // 줄 높이: 8줄이 메뉴 막대 위에 다 들어오게 28~40px (과제의 주문이 현재가 3호가 아래까지 있어 8줄은 늘 보여야 함)
    function rowH() { return rh; }
    function rowCount() {
      const low = innerHeight < 500, avail = innerHeight - (lad.getBoundingClientRect().top + window.scrollY) - (low ? 112 : 146);
      rh = Math.max(28, Math.min(low ? 28 : 40, Math.floor(avail / 8)));
      return Math.max(8, Math.min(14, Math.floor(avail / rh)));
    }
    function chip(o) {
      return h('span', { class: 'ochip', 'data-id': o.id }, [h('span', { class: 'cq' }, ['◆' + MT.fmt(o.qty)]), h('button', { type: 'button', class: 'cx', 'data-x': o.id, 'aria-label': '이 주문 취소' }, ['✕'])]);
    }
    function renderLadder() {
      const n = rowCount(), a = Math.ceil(n / 2);
      const rows = pad.rows(a, n - a, ui.fixed ? 0 : ui.offset);
      const max = Math.max(1, ...rows.map((r) => r.qty));
      lad.innerHTML = '';
      lad.style.setProperty('--rh', rowH() + 'px');
      rows.forEach((r) => {
        const pct = MT.pct(r.price, pad.prev);
        const bar = (on) => on ? [h('i', { style: 'width:' + Math.round(r.qty / max * 100) + '%' }), h('span', { class: 'qn' }, [r.qty ? MT.fmt(r.qty) : ''])] : [];
        lad.append(h('div', { class: 'pr ' + r.side + (r.cur ? ' cur' : '') + (r.lim ? ' lim' : ''), 'data-p': r.price, role: 'row' }, [
          h('div', { class: 'pc sell' + (arm && arm.key === 'sell' + r.price ? ' arm' : ''), role: 'gridcell', 'aria-label': won(r.price) + ' 매도' }, r.sells.map(chip)),
          h('div', { class: 'pq a' }, bar(r.side === 'ask')),
          h('div', { class: 'pp ' + (pct >= 0 ? 'up' : 'dn') }, [MT.fmt(r.price), h('small', null, [r.lim ? '상한' : MT.fmtPct(pct, 1)])]),
          h('div', { class: 'pq b' }, bar(r.side === 'bid')),
          h('div', { class: 'pc buy' + (arm && arm.key === 'buy' + r.price ? ' arm' : ''), role: 'gridcell', 'aria-label': won(r.price) + ' 매수' }, r.buys.map(chip)),
        ]));
      });
      nav.innerHTML = '';
      if (!ui.fixed) MT.put(nav, h('button', { type: 'button', class: 'sb', 'data-b': 'up', onclick: () => { ui.offset += 3; renderLadder(); } }, ['▲ 높은 가격']), h('button', { type: 'button', class: 'sb', 'data-b': 'down', onclick: () => { ui.offset -= 3; renderLadder(); } }, ['▼ 낮은 가격']), h('button', { type: 'button', class: 'sb', onclick: () => { ui.offset = 0; renderLadder(); } }, ['현재가로']));
    }
    function renderFoot() {
      foot.innerHTML = '';
      MT.put(foot, h('button', { type: 'button', class: 'btn small sell', 'data-b': 'cancelAll', onclick: () => { pad.cancelAll(); after(); } }, ['일괄취소']),
        h('span', null, ['보유 ' + MT.fmt(pad.pos.qty) + '주' + (pad.pos.qty ? ' · 평균 ' + won(Math.round(pad.pos.avg)) : '')]),
        h('span', null, ['미체결 ' + pad.orders.length]),
        h('span', { class: pad.mode === 'credit' ? 'bad' : '' }, [pad.mode === 'credit' ? '⚠ 신용' : '현금']));
    }
    function renderAll() { renderTop(); renderTask(); renderCtl(); renderLadder(); renderFoot(); }

    // ---------- 손 동작 ----------
    function cellOf(el) { const c = el && el.closest('.pc'); const r = c && c.closest('.pr'); return c && r ? { side: c.classList.contains('buy') ? 'buy' : 'sell', price: +r.dataset.p } : null; }
    const ERR = { qty: '수량이 0입니다 — 수량 단추를 확인하세요.', noQty: '팔 수 있는 수량이 없습니다.', noCash: '예수금이 모자랍니다.', range: '상·하한가 밖입니다.' };
    function order(c) {
      if (solved) { say('이 과제는 끝났습니다. ' + (practice ? '' : '"다음 과제 ▶"를 누르세요.'), 'info'); return; }
      const qty = pad.qtyFor(c.side, ui.pct, c.price);
      let e;
      if (ui.multi > 1) { pad.placeMulti(c.side, c.price, qty, ui.multi); e = pad.log.filter((x) => x.kind === 'order').pop(); }
      else e = pad.place(c.side, c.price, qty);
      if (e.err) say(ERR[e.err] || '주문 안 됨', 'bad');
      else say((c.side === 'buy' ? '매수 ' : '매도 ') + MT.fmt(e.qty) + '주 @' + won(e.price) + (e.filled ? ' → 체결 ' + MT.fmt(e.filled) + '주' : ' → 대기') + (pad.mode === 'credit' ? ' (⚠ 신용)' : ''), c.side);
      after();
    }
    function tap(c) {
      const key = c.side + c.price;
      if (ui.click === 'one') { arm = null; order(c); return; }
      if (arm && arm.key === key && Date.now() - arm.t < 900) { arm = null; order(c); return; }
      arm = { key: key, t: Date.now() };
      say('한 번 더 누르면 주문 (더블클릭 모드) — ' + won(c.price) + (c.side === 'buy' ? ' 매수' : ' 매도'), 'info');
      renderLadder();
      setTimeout(() => { if (arm && arm.key === key && Date.now() - arm.t >= 900) { arm = null; renderLadder(); } }, 950);
    }
    lad.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.cx')) return;
      const ch = e.target.closest('.ochip');
      lad.setPointerCapture(e.pointerId);
      if (ch) {
        const id = +ch.dataset.id;
        const fl = h('div', { class: 'ochip fly' }, [ch.querySelector('.cq').textContent]);
        document.body.append(fl);
        drag = { id: id, fl: fl };
        moveFly(e);
        box.classList.add('dragging');
        ghost.stop();
        return;
      }
      down = { x: e.clientX, y: e.clientY, c: cellOf(e.target), off: ui.offset, moved: false };
    });
    function moveFly(e) { drag.fl.style.transform = 'translate(' + (e.clientX - 20) + 'px,' + (e.clientY - 18) + 'px)'; }
    lad.addEventListener('pointermove', (e) => {
      if (drag) { moveFly(e); return; }
      if (!down) return;
      const dy = e.clientY - down.y;
      if (Math.abs(dy) > 10 || Math.abs(e.clientX - down.x) > 14) down.moved = true;
      if (down.moved && Math.abs(dy) > 10) {
        if (ui.fixed) { if (Date.now() - fixHint > 2500) { fixHint = Date.now(); say('🔒 호가 고정 중 — 고정을 풀어야 호가가 움직입니다.', 'info'); } return; }
        const off = down.off + Math.round(dy / rowH());
        if (off !== ui.offset) { ui.offset = off; renderLadder(); }
      }
    });
    function endDrag(e) {
      const d = drag; drag = null; d.fl.remove(); box.classList.remove('dragging');
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const row = el && el.closest('.pr');
      const wr = lad.getBoundingClientRect();
      if ((el && el.closest('[data-drop]')) || e.clientX < wr.left || e.clientX > wr.right) { pad.cancel(d.id, 'drag'); say('주문 취소 (끌어 놓기)', 'info'); }
      else if (row && lad.contains(row)) { const p = +row.dataset.p; const m = pad.modify(d.id, p); if (!m.same) say('정정 ' + won(m.from) + ' → ' + won(p), 'info'); }
      after();
    }
    lad.addEventListener('pointerup', (e) => {
      if (drag) { endDrag(e); return; }
      const d = down; down = null;
      if (d && !d.moved && !d.c) say('주문은 양쪽 끝 색칠된 칸에서 나갑니다 — 왼쪽 파랑 매도 · 오른쪽 분홍 매수', 'info');
      if (!d || d.moved || !d.c) return;
      const c = cellOf(document.elementFromPoint(e.clientX, e.clientY));
      if (c && c.side === d.c.side && c.price === d.c.price) tap(c);
    });
    lad.addEventListener('pointercancel', () => { if (drag) { drag.fl.remove(); drag = null; box.classList.remove('dragging'); } down = null; });
    lad.addEventListener('click', (e) => { const x = e.target.closest('.cx'); if (x) { pad.cancel(+x.dataset.x, 'x'); say('주문 취소 (X)', 'info'); after(); } });
    lad.addEventListener('wheel', (e) => {
      if (ui.fixed) { if (Date.now() - fixHint > 2500) { fixHint = Date.now(); say('🔒 호가 고정 중 — 고정을 풀어야 휠로 움직입니다.', 'info'); } return; }
      e.preventDefault(); ui.offset += e.deltaY < 0 ? 1 : -1; renderLadder();
    }, { passive: false });

    // ---------- 실전 연습: 시세 움직임 ----------
    if (practice) timer = setInterval(() => {
      if (ended || drag || solved || !pad || STILL.includes(ms.id)) return;
      const f = pad.wiggle();
      if (f.length) say('대기 ' + (f[0].side === 'buy' ? '매수' : '매도') + ' ' + MT.fmt(f[0].qty) + '주 체결 @' + won(f[0].price), f[0].side);
      if (ms.id === 'buyNow' || ms.id === 'buyWait' || ms.id === 'credit') renderTask();
      renderLadder(); renderFoot();
      after();
    }, 1300);

    function finish() {
      if (spot) spot.off();
      ended = true; clearInterval(timer); ghost.stop();
      const sec = Math.round((Date.now() - t0) / 1000);
      box.innerHTML = '';
      if (practice) {
        const score = MT.padScore(mistakes, sec);
        const res = MT.store.get('pad', []); res.push({ at: Date.now(), score: score, mistakes: mistakes, sec: sec }); MT.store.set('pad', res.slice(-20));
        const best = Math.max(...res.map((r) => r.score));
        MT.put(box, h('div', { class: 'card pad-end' }, [h('h2', null, ['실전 연습 ' + score + '점']), h('p', null, ['과제 ' + list.length + '개 · 실수 ' + mistakes + '번 · ' + sec + '초 (최고 ' + best + '점)']),
          h('p', { class: 'muted small' }, ['점수 = 100 − 실수 × 12 − (40초를 넘긴 초)']),
          MT.curriculum && MT.curriculum.nextCard ? MT.curriculum.nextCard() : null,
          h('div', { class: 'c-btns' }, [h('a', { class: 'btn big', href: '#train/pad/practice', onclick: (ev) => { ev.preventDefault(); MT.padView(view.parentNode ? (view.innerHTML = '', view) : view, 'practice'); } }, ['▶ 다시 연습']), h('a', { class: 'btn ghost', href: '#train/pad' }, ['가이드 모드']), h('a', { class: 'btn ghost', href: MT.backTo(MT.courses.s, 'train').href }, [MT.backTo(MT.courses.s, 'train').text])])]));
      } else {
        MT.put(box, h('div', { class: 'card pad-end' }, [h('h2', null, ['9개 손 동작을 모두 따라 했습니다']), h('p', null, ['실수 ' + mistakes + '번. 이제 시세가 움직이는 실전 연습으로 손에 익히세요.']),
          MT.curriculum && MT.curriculum.nextCard ? MT.curriculum.nextCard() : null,
          h('div', { class: 'c-btns' }, [h('a', { class: 'btn big', href: '#train/pad/practice' }, ['▶ 실전 연습']), h('a', { class: 'btn ghost', href: MT.backTo(MT.courses.s, 'train').href }, [MT.backTo(MT.courses.s, 'train').text])])]));
      }
    }
    const onWin = () => { if (!ended && pad && !drag) renderLadder(); };
    window.addEventListener('resize', onWin);
    start(startAt > 0 && startAt < list.length ? startAt : 0); // #train/pad/guide/3 = 4번째 동작부터
    return function cleanup() { ended = true; if (spot) spot.off(); clearInterval(timer); clearTimeout(resetT); ghost.remove(); window.removeEventListener('resize', onWin); document.querySelectorAll('.ochip.fly').forEach((x) => x.remove()); };
  };
})(typeof window !== 'undefined' ? window : globalThis);
