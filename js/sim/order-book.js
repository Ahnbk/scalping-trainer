/* 모든 훈련의 주문 호가창 = HTS 호가주문창 방식 (계획서 docs/hts_book_everywhere_plan.md).
   왼쪽 파란 끝 칸 = 매도 · 오른쪽 분홍 끝 칸 = 매수 · 맨 윗줄 끝 칸 = 시장가 · ◆ = 걸어 둔 주문(끌어서 정정, [취소주문]에 놓으면 취소).
   그리기는 panels.js의 P.book이 이 물건(ob)의 head·edge·foot를 불러 쓰고, 여기서는 수량 줄과 손 동작을 맡는다.
   바로 체결되는 주문은 화면의 act()를 그대로 부르므로 점수 계산은 예전과 같다. */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);
  const SIDE = { buy: '매수', sell: '매도' };
  const ERR = { range: '상·하한가 밖입니다', noQty: '팔 주식이 없습니다 — 왼쪽 파란 칸은 가진 주식을 파는 칸입니다', allRest: '가진 주식이 모두 매도 주문으로 걸려 있습니다' };
  const dbl = () => !MT.padSettings || MT.padSettings().click === 'double';
  const short = (n) => (n >= 10000 ? (n / 10000).toFixed(n >= 100000 ? 0 : 1) + '만' : MT.fmt(n));
  function ticks(a, b) { let n = 0, p = Math.min(a, b); const q = Math.max(a, b); while (p < q && n < 200) { p = MT.upTicks(p, 1); n++; } return n; }
  const seg = (cls, label, items, cur, pick) => {
    const el = h('div', { class: 'seg ' + cls, role: 'group', 'aria-label': label });
    const set = (v) => el.querySelectorAll('button').forEach((b) => { const on = b.dataset.v === String(v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    items.forEach((x) => MT.put(el, h('button', { type: 'button', class: 'sb', 'data-v': x[0], 'data-k': x[2] || null, onclick: () => { set(x[0]); pick(x[0]); } }, [x[1]])));
    set(cur); return el;
  };

  MT.orderSeg = seg; MT.orderShort = (n) => (n >= 100000 ? Math.round(n / 10000) + '만' : MT.fmt(n)); // 좁은 칸의 잔량

  /* cfg: { el, sim, buyPick(요소 또는 없음), on(): 주문 받을 때인지, say(text, cls), buy(), sell(frac), restOpt(): {won, tag}, canRest(side): 막는 이유 글 또는 null,
            half: 나눠 팔기 칸 이름(기본 50%), onRest(종류, 정보): 걸기·정정·취소 알림, onFill(기록), redraw(), onFrac() } */
  MT.orderBook = function (cfg) {
    const el = cfg.el, sim = cfg.sim;
    let frac = 0.5, arm = null, down = null, drag = null;
    const fseg = seg('cfrac', '매도 수량', [[0.5, cfg.half || '50%', 'frac50'], [1, '100%', 'frac100']], frac, (v) => { frac = v; if (cfg.onFrac) cfg.onFrac(); });
    const cseg = seg('cmode', '클릭 방식', [['double', '더블', 'click-double'], ['one', '원클릭', 'click-one']], dbl() ? 'double' : 'one', (v) => MT.store.set('padSet', Object.assign({}, MT.store.get('padSet', {}), { click: v })));
    const bar = h('div', { class: 'ob-bar' }, [cfg.buyPick || null,
      h('span', { class: 'ob-g' }, [h('span', null, ['매도']), fseg]), h('span', { class: 'ob-g ob-c' }, [h('span', null, ['클릭']), cseg,
        MT.tipBtn ? MT.tipBtn((sim.target().def.tape ? '영상 호가가 나오는 구간에서는 매도 1호가부터 위는 바로 사고, 매수 1호가부터 아래는 바로 팝니다. ' : '') + 'HTS 호가주문창과 같은 방식입니다. 먼저 이 줄에서 수량을 정하고, 호가창의 색칠된 끝 칸을 누릅니다. 오른쪽 분홍 칸 = 매수: 현재가 위는 바로 사고, 현재가와 그 아래는 ◆로 걸어 두고 기다립니다. 왼쪽 파란 칸 = 매도: 현재가와 그 아래는 바로 팔고, 현재가 위는 ◆로 걸어 둡니다. 맨 윗줄 끝 칸은 시장가입니다. 매수 금액은 다음 훈련에도 남고, 점수와는 상관없습니다. ◆를 끌어 다른 줄에 놓으면 정정, [취소주문]에 놓으면 취소입니다. 가운데 잔량 숫자를 눌러도 주문되지 않습니다.') : null])].filter(Boolean));

    const keyOf = (c) => c.kind + c.side + c.price;
    const zone = (side, price, kind, kids) => h('div', { class: 'z ' + side + (arm && arm.key === kind + side + price ? ' arm' : ''), 'data-z': side, 'data-p': price, 'data-kind': kind }, kids || []);
    const mine = (side, price) => sim.resting(side).filter((o) => o.price === price);
    function edge(side, price, narrow) {
      const l = mine(side, price), n = l.reduce((a, o) => a + o.qty, 0);
      return zone(side, price, 'o', l.length ? [h('span', { class: 'hx-o', 'data-ids': l.map((o) => o.id).join(','), title: '끌어서 정정·취소' }, [h('i', null, ['◆']), narrow ? short(n) + (l.length > 1 ? '(' + l.length + ')' : '') : MT.fmt(n) + '(' + l.length + ')'])] : []);
    }
    const drop = () => h('div', { class: 'ob-drop', 'data-drop': '1' }, ['취소주문']);
    const head = () => h('div', { class: 'ob-r' }, [zone('sell', 0, 'm', ['시장가']), drop(), zone('buy', 0, 'm', ['시장가'])]);
    const foot = () => {
      const c = (side) => { const n = sim.resting(side).length; return h('button', { type: 'button', class: 'ob-ca ' + side, 'data-ca': side, disabled: !n, 'aria-label': SIDE[side] + ' 주문 모두 취소' }, [h('span', null, ['일괄']), h('span', null, ['취소'])]); };
      return h('div', { class: 'ob-r' }, [c('sell'), drop(), c('buy')]);
    };

    // 누른 칸에 잠깐 표시 (바로 체결된 주문은 ◆로 남지 않는다)
    function flash(r, side) {
      document.querySelectorAll('.bc-flash').forEach((x) => x.remove());
      const f = h('div', { class: 'bc-flash ' + side }, ['◆ ' + SIDE[side] + ' 주문 → 체결']);
      const half = 62; f.style.left = Math.round(Math.max(half, Math.min(innerWidth - half, r.left + r.width / 2))) + 'px'; f.style.top = Math.round(r.top + r.height / 2) + 'px';
      document.body.appendChild(f); setTimeout(() => f.remove(), 1100);
    }
    function go(c) {
      const s = sim.target();
      if (c.kind === 'm' && s.curSeg && (s.curSeg.after || s.curSeg.nxtPre)) { cfg.say('저녁·장 시작 전 시장에는 시장가가 없습니다 — 가격 칸을 눌러 지정가로 내십시오', 'warn'); return; }
      const now = c.kind === 'm' || MT.crossNow(s, c.side, c.price);
      if (now) {
        if (c.side === 'buy' && c.kind !== 'm') { const n = ticks(MT.tapeNow(s) ? MT.upTicks(s.book.asks[0].price, -1) : s.price, c.price); if (n > 3) cfg.say(n + '호가 위 — 1~3호가 위가 한도입니다 (미끄러짐 주의)', 'warn'); }
        const n0 = sim.log.length;
        if (c.side === 'buy') cfg.buy(); else cfg.sell(frac);
        if (sim.log.slice(n0).some((e) => e.type === 'buy' || e.type === 'sellHalf' || e.type === 'sellAll')) flash(c.r, c.side);
        return;
      }
      const no = cfg.canRest && cfg.canRest(c.side); if (no) { cfg.say(no, 'warn'); cfg.redraw(); return; }
      const o = sim.rest(c.side, c.price, c.side === 'buy' ? cfg.restOpt() : { frac: frac });
      if (o.err) cfg.say(ERR[o.err] || '주문이 나가지 않았습니다', 'warn');
      else { cfg.say('◆ ' + SIDE[c.side] + ' ' + MT.fmt(o.qty) + '주 @' + MT.fmt(o.price) + ' 걸어 둠 — 가격이 닿으면 체결', c.side); cfg.onRest('rest', o); }
      cfg.redraw();
    }
    function tap(c) {
      const key = keyOf(c);
      if (!dbl() || (arm && arm.key === key && Date.now() - arm.t < 900)) { arm = null; go(c); return; }
      arm = { key: key, t: Date.now() };
      el.querySelectorAll('.z.arm').forEach((x) => x.classList.remove('arm')); c.z.classList.add('arm');
      cfg.say('한 번 더 누르면 ' + (c.kind === 'm' ? '시장가 ' : MT.fmt(c.price) + '원 ') + SIDE[c.side], '');
      setTimeout(() => { if (arm && arm.key === key && Date.now() - arm.t >= 900) { arm = null; cfg.redraw(); } }, 950);
    }
    const fly = (e) => { drag.fl.style.transform = 'translate(' + (e.clientX - 20) + 'px,' + (e.clientY - 18) + 'px)'; };
    const stopDrag = () => { const d = drag; drag = null; d.fl.remove(); el.classList.remove('dragging'); return d; };
    el.addEventListener('pointerdown', (e) => {
      if (!cfg.on() || e.target.closest('button')) return;
      const chip = e.target.closest('.hx-o'), z = e.target.closest('.z');
      if (chip) {
        e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* 시험용 가짜 손가락 */ }
        const fl = h('div', { class: 'hx-o fly' }, [chip.textContent]); document.body.append(fl);
        drag = { ids: chip.dataset.ids.split(',').map(Number), fl: fl, x: e.clientX, y: e.clientY }; el.classList.add('dragging'); fly(e); return;
      }
      if (z) { down = { c: { side: z.dataset.z, price: +z.dataset.p, kind: z.dataset.kind, z: z, r: z.getBoundingClientRect() }, x: e.clientX, y: e.clientY }; return; }
      if (e.target.closest('.br') && e.target.closest('.q, .px')) cfg.say('주문은 양쪽 끝 색칠된 칸에서 나갑니다 — 왼쪽 파랑 매도 · 오른쪽 분홍 매수', '');
    });
    el.addEventListener('pointermove', (e) => { if (drag) fly(e); });
    el.addEventListener('pointerup', (e) => {
      if (drag) {
        const d = stopDrag(), t = document.elementFromPoint(e.clientX, e.clientY), row = t && t.closest('.br[data-p]');
        if (Math.abs(e.clientX - d.x) < 6 && Math.abs(e.clientY - d.y) < 6) cfg.say('◆를 끌어 다른 가격에 놓으면 정정, [취소주문]에 놓으면 취소', '');
        else if (t && el.contains(t) && t.closest('[data-drop]')) { const n = d.ids.map((id) => sim.cancelRest(id)).filter(Boolean); if (n.length) { cfg.say(SIDE[n[0].side] + ' 주문 취소', ''); cfg.onRest('cancel', n[0]); } }
        else if (row && el.contains(row)) {
          const rs = d.ids.map((id) => sim.modifyRest(id, +row.dataset.p)), r = rs.find((x) => x.to);
          if (r) { cfg.say('정정 ' + MT.fmt(r.from) + ' → ' + MT.fmt(r.to), ''); cfg.onRest('modify', r); }
          rs.forEach((x) => { if (x.fill) cfg.onFill(x.fill); });
        }
        cfg.redraw(); return;
      }
      const d = down; down = null;
      if (d && cfg.on() && Math.abs(e.clientX - d.x) < 10 && Math.abs(e.clientY - d.y) < 10) tap(d.c);
    });
    el.addEventListener('pointercancel', () => { if (drag) stopDrag(); down = null; });
    el.addEventListener('pointerleave', () => { if (!drag) down = null; });
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ca]'); if (!b || !cfg.on()) return;
      const l = sim.cancelSide(b.dataset.ca); if (l.length) { cfg.say(SIDE[b.dataset.ca] + ' 주문 ' + l.length + '건 모두 취소', ''); cfg.onRest('cancelAll', { side: b.dataset.ca, n: l.length }); } cfg.redraw();
    });

    return {
      bar: bar, edge: edge, head: head, foot: foot,
      get frac() { return frac; },
      busy: () => !!(drag || down || (arm && Date.now() - arm.t < 900)), // 누르는 동안은 줄이 움직이지 않게 다시 그리지 않는다
      stop() { if (drag) stopDrag(); down = arm = null; },
    };
  };

  // 가이드 손이 누를 칸: 매수 = 현재가 2호가 위 줄의 오른쪽 끝 칸, 매도 = 매수 1호가 줄의 왼쪽 끝 칸
  MT.bookClickSpot = function (el, side) {
    if (side === 'buy') { const a = el.querySelectorAll('.br.ask'), row = a[a.length - 2] || a[a.length - 1]; return row && row.querySelector('.z.buy'); }
    const bid = el.querySelector('.br.bid'); return bid && bid.querySelector('.z.sell');
  };
})(typeof window !== 'undefined' ? window : globalThis);
