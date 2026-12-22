/* HTS 호가주문창 — 창 그리기와 손 동작. 실제 HTS의 차트 붙은 호가주문창과 같은 배치:
   [종목·잔·미·설정] [수량 줄] [왼쪽 파랑 = 매도주문 | 매도잔량 | 가격 | 매수잔량 | 오른쪽 빨강 = 매수주문] [확장 설정 칸] [미니 차트]
   MT.hts.window(holder, { on(e), drag() }) → { w, el, say, render, rect(대상), load(win), step(가격), close() } */
(function (root) {
  const MT = root.MT, H = MT.hts;
  const h = (...a) => MT.h(...a);
  const up = (p, n) => MT.upTicks(p, n);
  const won = (n) => MT.fmt(n) + '원';
  const SIDE = { buy: '매수', sell: '매도' };
  const ERR = { qty: '수량이 0입니다 — 위 수량 칸부터 정하십시오.', noQty: '팔 수 있는 수량이 없습니다.', noCash: '예수금이 모자랍니다 (걸어 둔 매수 주문 금액도 빠집니다).', range: '상·하한가 밖입니다.' };
  H.STOCKS = [{ name: '한결전자', prev: 48000, price: 49300 }, { name: '누리소재', prev: 18500, price: 19120 }];
  // 연결 단추: 누르면 실제 HTS에서는 그 화면이 열린다
  H.LINKS = [['투', '투자자별 매매동향 — 개인·기관·외국인이 사는지 파는지'], ['거', '거래원 — 어느 증권사 창구로 많이 사고파는지'], ['외', '외국인 보유 비중·일자별 매매동향'], ['일', '일자별 주가'], ['차', '큰 차트 (일·주·월·분·틱)'], ['뉴', '뉴스·공시'], ['권', '청약·증자·배당 같은 권리 일정'], ['기', '기업분석 — 재무·실적']];

  H.window = function (holder, hook) {
    const set = Object.assign({ presets: H.PRESETS, confirm: false }, MT.store.get('htsSet', {}));
    const click = () => MT.padSettings().click;
    let w = null, si = 0, arm = null, down = null, drag = null, ext = false, midOn = false, prints = [], vol = 0;
    const el = h('div', { class: 'hx' });
    const bar1 = h('div', { class: 'hx-b1' }), bar2 = h('div', { class: 'hx-b2' }), lad = h('div', { class: 'hx-lad', role: 'group', 'aria-label': '호가 주문 영역 — 왼쪽 파란 칸 매도, 오른쪽 분홍 칸 매수' });
    const extEl = h('div', { class: 'hx-ext' }), chart = h('div', { class: 'hx-chart' }), st = h('div', { class: 'hx-st', 'aria-live': 'polite' }), popEl = h('div', { class: 'hx-pop', hidden: true });
    const say = (t, c) => { st.className = 'hx-st ' + (c || ''); st.textContent = t; };
    const emit = (e) => { if (e) hook.on(e); };
    const btn = (t, cls, fn, a) => h('button', Object.assign({ type: 'button', class: 'hb ' + (cls || ''), onclick: fn }, a || {}), [t]);
    const sel = (cls, label, opts, cur, fn) => { const s = h('select', { class: cls, 'aria-label': label }, opts.map((o) => h('option', { value: o }, [String(o)]))); s.value = String(cur); s.onchange = () => fn(s.value); return s; };
    const chk = (cls, label, on, fn) => { const i = h('input', { type: 'checkbox' }); i.checked = !!on; i.onchange = () => fn(i.checked); return h('label', { class: 'hx-ck ' + cls }, [i, h('span', null, [label])]); };
    const links = h('div', { class: 'hx-ln', role: 'group', 'aria-label': '관련 화면 단추' }, H.LINKS.map((l) => btn(l[0], 'sq', () => { say('[' + l[0] + '] ' + l[1] + ' 화면이 열립니다.', 'info'); emit({ k: 'link', v: l[0] }); }, { title: l[1], 'aria-label': l[1] })));
    MT.put(el, h('div', { class: 'hx-t' }, [h('span', { class: 'hx-g', title: '공유그룹 번호' }, ['1']), h('b', null, ['[' + MT.HTS_WIN.order2[0] + '] ' + MT.HTS_WIN.order2[1]]), h('small', null, ['가상 계좌'])]),
      bar1, bar2, st, h('div', { class: 'hx-main' }, [lad, extEl]), links, chart, popEl);
    MT.put(holder, el);
    const mini = H.chart(chart, () => w, (k) => emit({ k: 'period', v: k }));

    // ---------- 위 두 줄 ----------
    function renderBars() {
      bar1.replaceChildren(
        sel('hx-stock', '종목', H.STOCKS.map((s) => s.name), H.STOCKS[si].name, (v) => changeStock(H.STOCKS.findIndex((s) => s.name === v))),
        btn('잔', 'sq hx-bal', () => openPop('bal'), { title: '계좌 잔고', 'aria-label': '잔고 보기' }), btn('미', 'sq hx-open', () => openPop('open'), { title: '미체결 주문', 'aria-label': '미체결 보기' }),
        h('span', { class: 'hx-cash' }, ['예수금 ' + MT.fmt(Math.round(w.avail() / 10000)) + '만']),
        btn(ext ? '설정 닫기' : '설정 열기', 'hx-extb' + (ext ? ' on' : ''), () => { ext = !ext; renderAll(); emit({ k: 'ext', on: ext }); }, { 'aria-expanded': ext ? 'true' : 'false' }));
      const inp = h('input', { class: 'hx-q', type: 'number', min: 0, inputmode: 'numeric', 'aria-label': '주문 수량(주)' });
      inp.value = w.q.u === '주' ? w.q.v : w.qty(w.q.u === '%' && w.pad.held() > 0 ? 'sell' : 'buy');
      inp.onchange = () => { emit(w.setQty(inp.value, '주')); renderBars(); };
      inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); say('⚠ 실제 HTS는 수량·가격이 찍힌 채 Enter를 누르면 주문이 나갈 수 있습니다. 이 연습판은 막아 두었습니다.', 'warn'); emit({ k: 'enter' }); } };
      bar2.replaceChildren(h('span', { class: 'hx-qw' }, [inp, h('span', null, ['주'])]),
        h('span', { class: 'hx-ps' }, w.presets.map((p, i) => btn(H.presetText(p), 'hx-p' + i + (w.q.u === p.u && w.q.v === p.v ? ' on' : ''), () => {
          const e = w.setQty(p.v, p.u);
          say('수량: ' + H.presetText(p) + (p.u === '%' ? ' — 매수는 예수금, 매도는 팔 수 있는 수량의 비율' : p.u === '만' ? ' → 지금 값으로 ' + MT.fmt(w.qty('buy')) + '주' : ''), 'info'); renderBars(); emit(e);
        }, { 'data-u': p.u, 'data-v': p.v }))),
        chk('hx-mi', '미수', w.misu, (v) => { w.misu = v; say(v ? '미수: 예수금보다 많은 수량까지 계산합니다 (이 연습판은 예수금까지만). 쓰지 않으면 꺼 두십시오.' : '주의: 체크를 꺼도 미수가 안 생긴다는 뜻은 아닙니다. 수량 계산용 체크입니다.', 'warn'); emit({ k: 'misu', on: v }); }),
        sel('hx-cond', '주문 조건', ['없음', 'IOC', 'FOK'], w.cond, (v) => { w.cond = v; say(v === 'IOC' ? 'IOC: 바로 체결되는 만큼만 하고 나머지는 즉시 취소' : v === 'FOK' ? 'FOK: 전부 체결되지 않으면 통째로 취소' : '조건 없음: 남은 수량은 대기', 'info'); emit({ k: 'cond', v: v }); }),
        btn('⚙', 'sq hx-gear', () => openPop('gear'), { 'aria-label': '주문설정' }),
        h('span', { class: 'hx-pay' + (w.pad.mode === 'credit' ? ' bad' : '') }, [w.pad.mode === 'credit' ? '⚠ 신용' : '현금']));
    }

    // ---------- 호가 본문 ----------
    const rowH = () => hook.rh || (innerWidth < 900 ? 34 : innerHeight < 880 ? 24 : 26); // hook.rh · hook.n: 배우기 카드 그림처럼 화면 크기와 상관없이 고정
    const rowN = () => hook.n || Math.max(5, Math.min(10, Math.floor((innerHeight - (innerWidth >= 900 ? 600 : 480)) / rowH() / 2)));
    const ids = (l) => l.map((o) => o.id).join(',');
    const total = (l) => MT.fmt(l.reduce((a, o) => a + o.qty, 0)) + '(' + l.length + ')';
    const chip = (l, side) => (l.length ? h('span', { class: 'hx-o', 'data-ids': ids(l), title: '끌어서 정정·취소' }, [h('i', null, ['◆']), total(l), w.oneCancel ? h('b', { class: 'hx-x', 'data-x': ids(l), role: 'button', 'aria-label': SIDE[side] + ' 주문 바로 취소' }, ['✕']) : null]) : null);
    const stopChip = (l) => (l.length ? h('span', { class: 'hx-s' + (l[0].wrong ? ' bad' : '') }, [total(l)]) : null);
    const sum = (side) => { const l = w.pad.orders.filter((o) => o.side === side); return l.length ? h('span', { class: 'hx-o sum', 'data-sum': side, 'data-ids': ids(l) }, [total(l)]) : null; };
    const zone = (side, p, cls, kids, kind) => h('div', { class: 'z ' + side + ' ' + (cls || '') + (arm && arm.key === (kind || 'o') + side + p ? ' arm' : ''), 'data-z': side, 'data-kind': kind || 'o', 'data-p': p }, kids || []);
    const cell = (cls, kids) => h('div', { class: cls || '' }, kids || []);
    const line = (cls, cells) => h('div', { class: 'hx-r ' + cls }, [w.stopOn ? cell('sz') : null].concat(cells, [w.stopOn ? cell('sz') : null]));
    const colr = (p) => (p > w.pad.prev ? 'up' : p < w.pad.prev ? 'dn' : '');
    const strength = () => { const s = (u) => prints.filter((p) => p.up === u).reduce((a, p) => a + p.q, 0); return s(false) ? Math.round(s(true) / s(false) * 100) : 100; };
    const shift = (n) => { w.anchor = up(w.anchor, n * w.unit); renderLad(); };

    function bodyOf(rows, rh) {
      const body = h('div', { class: 'hx-body' }), pad = w.pad, max = Math.max(1, ...rows.map((r) => r.qty)), asks = rows.filter((r) => r.side === 'ask').length, bids = rows.length - asks;
      rows.forEach((r) => {
        const q = (on, c) => cell('q ' + c, on ? [h('span', { class: 'bar', style: 'width:' + Math.round(r.qty / max * 100) + '%' }), h('span', null, [r.qty ? MT.fmt(r.qty) : ''])] : []);
        const cs = [zone('sell', r.price, '', [chip(r.sells, 'sell')]), q(r.side === 'ask', 'a'),
          h('div', { class: 'px ' + colr(r.price) + (r.cur ? ' cur' : ''), 'data-price': r.price, title: '누르면 지정호가 알림 ▶' }, [h('span', { class: 'mk1' }, [r.alert ? '▶' : r.avg ? '●' : '']), MT.fmt(r.price)]),
          q(r.side === 'bid', 'b'), zone('buy', r.price, '', [chip(r.buys, 'buy')])];
        MT.put(body, h('div', { class: 'hx-r ' + r.side, 'data-row': r.price }, (w.stopOn ? [zone('sell', r.price, 'sz', [stopChip(r.stopS)], 's')] : []).concat(cs, w.stopOn ? [zone('buy', r.price, 'sz', [stopChip(r.stopB)], 's')] : [])));
      });
      // 위쪽 오른편 = 시세 · 아래쪽 왼편 = 체결 (실제 창과 같은 자리)
      const diff = pad.price - pad.prev;
      const info = [[w.open, '시'], [w.hi, '고'], [w.lo, '저'], [pad.prev, '기준'], [pad.price, '현재', 1]].map((x) => h('p', { class: colr(x[0]) + (x[2] ? ' now' : '') }, [MT.fmt(x[0]), h('small', null, [x[1]])]))
        .concat([h('p', { class: colr(pad.price) }, [(diff >= 0 ? '▲' : '▼') + MT.fmt(Math.abs(diff)), h('small', null, [MT.fmtPct(MT.pct(pad.price, pad.prev), 1)])]), h('p', null, [MT.fmt(vol), h('small', null, ['주'])]), h('p', null, [strength() + '%', h('small', null, ['강도'])])]);
      const over = (top, n, kids) => h('div', { class: 'hx-ov hx-r', style: 'top:' + top * rh + 'px;height:' + n * rh + 'px' }, [w.stopOn ? cell() : null].concat(kids, [w.stopOn ? cell() : null]));
      if (asks > 2) MT.put(body, over(0, asks, [cell(), cell(), cell(), h('div', { class: 'hx-info' }, info.slice(0, Math.floor(asks * rh / 16))), cell()]));
      if (bids > 2) MT.put(body, over(asks, bids, [cell(), h('div', { class: 'hx-pr' }, prints.slice(0, bids).map((p) => h('p', { class: p.up ? 'up' : 'dn', style: 'height:' + rh + 'px' }, [h('span', null, [MT.fmt(p.q)]), h('small', null, [p.s])]))), cell(), cell(), cell()]));
      return body;
    }
    function renderLad() {
      if (drag) return;
      const pad = w.pad, rows = w.rows(rowN()), rh = rowH(), mk = w.type === '시장가주문', mt = [mk ? '시장가' : '—'], off = mk ? 'mkt' : 'mkt off';
      lad.style.setProperty('--rh', rh + 'px');
      lad.className = 'hx-lad' + (w.stopOn ? ' stops' : '');
      const tot = (s) => MT.fmt(rows.filter((r) => r.side === s).reduce((a, r) => a + r.qty, 0));
      const type = sel('hx-type', '주문 종류', H.TYPES[w.ex], w.type, (v) => { w.type = v; if (v !== '시장가주문') say(v + ': 정해진 시간·값으로 나가는 주문입니다. 이 연습판은 지정가와 시장가만 됩니다.', 'info'); renderLad(); emit({ k: 'type', v: v }); });
      const exs = sel('hx-ex', '거래소', ['KRX 시세', 'NXT 시세'], w.ex + ' 시세', (v) => { const e = w.setEx(v.slice(0, 3)); say(w.ex === 'NXT' ? 'NXT: 시세·미체결이 NXT 기준으로 바뀌고 주문도 NXT로 갑니다. 시장가주문이 목록에서 사라졌습니다.' : 'KRX: 시장가주문을 쓸 수 있습니다.', 'info'); renderLad(); emit(e); });
      const drop = (lo) => h('div', { class: 'drop' + (lo || ''), 'data-drop': '1' }, ['취소주문']), hint = () => cell('sm', ['◆ 끌어 놓기']);
      const mid = btn(midOn ? '중간가' : '합계', 'xs hx-mid', () => { midOn = !midOn; renderLad(); if (midOn) say('중간가 = 매도 1호가와 매수 1호가의 한가운데 값', 'info'); emit({ k: 'mid', on: midOn }); }, { title: '합계 ↔ 중간가' });
      lad.replaceChildren(
        line('hd', [zone('sell', 0, off, mt, 'm'), cell('c2', [type]), cell('', [exs]), zone('buy', 0, off, mt, 'm')]),
        line('hd', [zone('sell', pad.limit), cell('', [btn('일괄취소', 'xs ca-sell', () => cancelSide('sell'))]), cell('px lim up', [h('small', null, ['상한']), MT.fmt(pad.limit)]), drop(), zone('buy', pad.limit)]),
        line('hd', [cell('z0 sell'), cell('', [btn('기타매도', 'xs', () => openPop('etc', 'sell'))]), cell('px', [btn('▲', 'xs', () => shift(3), { 'aria-label': '높은 가격 보기' })]), hint(), cell('z0 buy')]),
        bodyOf(rows, rh),
        line('hd', [cell('z0 sell'), drop(' lo'), cell('px', [btn('▼', 'xs', () => shift(-3), { 'aria-label': '낮은 가격 보기' })]), cell('', [btn('기타매수', 'xs', () => openPop('etc', 'buy'))]), cell('z0 buy')]),
        line('hd', [zone('sell', pad.floor), hint(), cell('px lim dn', [h('small', null, ['하한']), MT.fmt(pad.floor)]), cell('', [btn('일괄취소', 'xs ca-buy', () => cancelSide('buy'))]), zone('buy', pad.floor)]),
        line('hd tot', [cell('z0 sell sumc', [sum('sell')]), cell('q', [midOn ? '' : tot('ask')]), cell('px', [mid]), cell('q', [midOn ? MT.fmt(w.mid()) : tot('bid')]), cell('z0 buy sumc', [sum('buy')])]));
    }
    function cancelSide(side) { const e = w.cancelSide(side, 'all'); say(e.n ? SIDE[side] + ' 미체결 ' + e.n + '건 모두 취소' : '취소할 ' + SIDE[side] + ' 주문이 없습니다.', e.n ? 'info' : 'warn'); renderAll(); emit(e); }

    // ---------- 확장 설정 칸 ----------
    function renderExt() {
      extEl.hidden = !ext; el.classList.toggle('ext', ext);
      if (!ext) return;
      const m = w.multi, ms = () => emit({ k: 'multiSet', n: m.n, gap: m.gap });
      extEl.replaceChildren(
        btn('현재가 중앙', 'hx-center', () => { const e = w.center(); say('현재가를 가운데로 다시 맞췄습니다.', 'info'); renderLad(); emit(e); }),
        h('label', { class: 'hx-unit' }, [h('span', null, ['단위']), sel('', '호가 단위 묶음', [1, 2, 5, 10], w.unit, (v) => { w.unit = +v; say(+v > 1 ? v + '틱씩 묶어 봅니다. 잔량도 더해서 보입니다.' : '기본: 1틱씩', 'info'); renderLad(); emit({ k: 'unit', v: +v }); }), h('span', null, ['틱'])]),
        chk('hx-stopon', '스탑주문 활성', w.stopOn, (v) => { w.stopOn = v; if (!v) w.clearStops('off'); say(v ? '호가창 양쪽 바깥에 스탑 칸이 생겼습니다. 왼쪽 = 매도 스탑, 오른쪽 = 매수 스탑' : '스탑 칸을 닫았습니다.', 'info'); renderAll(); emit({ k: 'stopOn', on: v }); }),
        btn('위험고지보기', 'hx-risk', () => openPop('risk')),
        chk('hx-multi', '다중호가매매', m.on, (v) => { m.on = v; emit({ k: 'multiOn', on: v }); }),
        h('div', { class: 'hx-mset' }, [sel('hx-mn', '호가수', [2, 3, 4, 5], m.n, (v) => { m.n = +v; ms(); }), h('span', null, ['호가']), sel('hx-mg', '틱 간격', [1, 2, 3, 5], m.gap, (v) => { m.gap = +v; ms(); }), h('span', null, ['틱'])]),
        chk('hx-onec', '원클릭 취소', w.oneCancel, (v) => { w.oneCancel = v; say(v ? '내 주문 옆에 ✕가 생겼습니다. 한 번 누르면 바로 취소됩니다.' : '✕를 숨겼습니다. 취소는 끌어서.', 'info'); renderLad(); emit({ k: 'oneCancel', on: v }); }),
        chk('hx-auto', '종목변경 시 현금·신용 자동', w.auto, (v) => { w.auto = v; emit({ k: 'auto', on: v }); }),
        h('div', { class: 'hx-cc', role: 'group', 'aria-label': '현금·신용' }, ['cash', 'credit'].map((k) => btn(k === 'cash' ? '현금' : '신용', (w.pad.mode === k ? 'on ' : '') + 'cc-' + k, () => { w.pad.setMode(k); renderAll(); emit({ k: 'pay', v: k }); }, { 'aria-pressed': w.pad.mode === k ? 'true' : 'false' }))));
    }

    // ---------- 작은 창 ----------
    const popHead = (t) => h('div', { class: 'hx-ph' }, [h('b', null, [t]), btn('✕', 'sq', closePop, { 'aria-label': '닫기' })]);
    function showPop(t, kids) { popEl.replaceChildren(popHead(t), ...kids); popEl.hidden = false; }
    function closePop() { popEl.hidden = true; }
    function openPop(k, side) {
      const pad = w.pad, p1 = (t, c) => h('p', { class: c || '' }, [t]);
      if (k === 'bal') showPop('잔고', [pad.pos.qty ? p1(H.STOCKS[si].name + ' ' + MT.fmt(pad.pos.qty) + '주 · 매입단가 ' + won(Math.round(pad.pos.avg)) + ' · ' + MT.fmtPct((pad.price / pad.pos.avg - 1) * 100, 2)) : p1('보유 종목이 없습니다.'), p1('예수금 ' + won(Math.round(pad.cash)))]);
      if (k === 'open') showPop('미체결', pad.orders.length ? pad.orders.map((o) => p1(SIDE[o.side] + ' ' + MT.fmt(o.qty) + '주 @' + won(o.price), o.side === 'buy' ? 'up' : 'dn')) : [p1('미체결 주문이 없습니다.')]);
      if (k === 'risk') showPop('스탑주문 위험고지', [h('ul', null, ['감시가에 닿은 뒤 주문이 나가므로 원하는 값보다 불리하게 체결될 수 있습니다 (미끄러짐).', '급락 중에는 체결되지 않고 남을 수 있습니다.', '이 창을 닫거나 종목을 바꾸면 걸어 둔 스탑이 모두 지워집니다.', '현재가가 이미 지난 자리에 걸면 다음 가격 변동에 바로 나갑니다.'].map((x) => h('li', null, [x])))]);
      if (k === 'etc') {
        const i = h('input', { type: 'number', 'aria-label': '주문 가격' }); i.value = up(pad.price, side === 'buy' ? -20 : 20);
        showPop('기타' + SIDE[side] + ' — 화면에 없는 가격', [h('p', null, [i, ' 원']), btn(SIDE[side] + ' 주문', side, () => { closePop(); doOrder(side, MT.roundTick(+i.value || 0), 'o'); })]);
      }
      if (k === 'gear') {
        const ps = w.presets.map((p, i) => { const v = h('input', { type: 'number', min: 1, 'aria-label': '단추 ' + (i + 1) + ' 값' }); v.value = p.v; const u = sel('', '단추 ' + (i + 1) + ' 단위', ['주', '%', '만'], p.u, () => {}); return { v: v, u: u, row: h('p', null, ['단추 ' + (i + 1), v, u]) }; });
        const cf = chk('', '주문확인창 보기 (실제 HTS는 처음에 켜져 있음)', set.confirm, () => {}), one = chk('', '한번 클릭시 주문전송 (원클릭)', click() === 'one', () => {});
        showPop('주문설정', [h('b', null, ['빠른 주문수량 단추']), h('div', { class: 'hx-ps4' }, ps.map((p) => p.row)), h('small', null, ['만 = 만원 단위 고정 금액']), cf, one, btn('확인', 'ok', () => {
          w.presets = ps.map((p) => ({ v: Math.min(p.u.value === '%' ? 100 : 1e6, Math.max(1, Math.floor(+p.v.value) || 1)), u: p.u.value }));
          set.presets = w.presets; set.confirm = cf.firstChild.checked; MT.store.set('htsSet', set);
          MT.store.set('padSet', Object.assign({}, MT.store.get('padSet', {}), { click: one.firstChild.checked ? 'one' : 'double' }));
          closePop(); renderAll(); emit({ k: 'gear', presets: w.presets });
        })]);
      }
      emit({ k: 'pop', v: k });
    }

    // ---------- 주문 ----------
    function doOrder(side, p, kind) {
      const run = () => {
        let e;
        if (kind === 's') {
          e = w.addStop(side, p);
          say(e.err ? ERR[e.err] : SIDE[side] + ' 스탑 ' + MT.fmt(e.qty) + '주 · 감시가 ' + won(p) + (e.wrong ? ' — ⚠ 이미 지난 자리! 다음 변동에 바로 나갑니다' : ' — 닿으면 주문'), e.err || e.wrong ? 'bad' : 'info');
        } else if (kind === 'm') {
          e = w.market(side);
          say(e.err === 'type' ? '이 연습판은 지정가·시장가만 됩니다. 주문 종류를 시장가주문으로 바꾸십시오.' : e.err ? ERR[e.err] : '시장가 ' + SIDE[side] + ' ' + MT.fmt(e.filled) + '주 → 평균 ' + won(Math.round(e.avg || e.price)) + ' 체결', e.err ? 'bad' : side);
        } else {
          const es = w.order(side, p), good = es.filter((x) => !x.err); e = es[0];
          if (!good.length) say(ERR[e.err] || '주문 안 됨', 'bad');
          else if (es.length > 1) { say('다중호가: ' + MT.fmt(good[0].qty) + '주 × ' + good.length + '칸 = 합계 ' + MT.fmt(good.reduce((a, x) => a + x.qty, 0)) + '주', side); e = w.log[w.log.length - 1]; } else say(SIDE[side] + ' ' + MT.fmt(e.qty) + '주 @' + won(e.price) + (e.filled ? ' → 체결 ' + MT.fmt(e.filled) + '주' : '') + (e.dropped ? ' · ' + MT.fmt(e.dropped) + '주 취소 (' + e.cond + ')' : e.id ? ' → 대기 ◆' : ''), side);
        }
        renderAll(); emit(e);
      };
      if (!set.confirm) { run(); return; }
      showPop('주문확인', [h('p', null, [(kind === 'm' ? '시장가 ' : kind === 's' ? '스탑 ' : '') + (p ? won(p) + ' ' : '') + SIDE[side] + ' ' + MT.fmt(w.qty(side, p)) + '주' + (w.multi.on && kind === 'o' ? ' × ' + w.multi.n + '칸' : '')]), btn('확인', side, () => { closePop(); run(); }), btn('취소', '', closePop)]);
    }
    function tap(z) {
      closePop();
      const side = z.dataset.z, p = +z.dataset.p, kind = z.dataset.kind, key = kind + side + p;
      if (click() === 'one' || (arm && arm.key === key && Date.now() - arm.t < 900)) { arm = null; doOrder(side, p, kind); return; }
      arm = { key: key, t: Date.now() }; renderLad();
      say('한 번 더 누르면 ' + (kind === 'm' ? '시장가 ' : kind === 's' ? '스탑 ' : '') + SIDE[side] + (p ? ' ' + won(p) : '') + ' (더블클릭)', 'info');
      setTimeout(() => { if (arm && arm.key === key && Date.now() - arm.t >= 900) { arm = null; renderLad(); } }, 950);
    }
    const at = (e) => document.elementFromPoint(e.clientX, e.clientY);
    const hit = (t) => { // 누른 자리: 주문 칸 또는 가격 칸 (다시 그려져도 같은 값이면 같은 칸)
      const z = t && t.closest('[data-z]'), p = t && t.closest('[data-price]');
      return z && lad.contains(z) ? { key: z.dataset.kind + z.dataset.z + z.dataset.p, z: z } : p && lad.contains(p) ? { key: 'p' + p.dataset.price, price: +p.dataset.price } : null;
    };
    const fly = (e) => { drag.fl.style.transform = 'translate(' + (e.clientX - 20) + 'px,' + (e.clientY - 18) + 'px)'; };
    const endDrag = () => { const d = drag; drag = null; d.fl.remove(); el.classList.remove('dragging'); return d; };
    lad.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, select')) return;
      const x = e.target.closest('.hx-x'), c = e.target.closest('.hx-o');
      if (x) { down = { x: x.dataset.x }; return; }
      if (c) {
        e.preventDefault(); lad.setPointerCapture(e.pointerId);
        const fl = h('div', { class: 'hx-o fly' }, [c.textContent.replace('✕', '')]); document.body.append(fl);
        drag = { ids: c.dataset.ids.split(',').map(Number), sum: c.dataset.sum, fl: fl }; fly(e); el.classList.add('dragging'); if (hook.drag) hook.drag(); return;
      }
      const t = hit(e.target); down = t && { cx: e.clientX, cy: e.clientY, key: t.key };
    });
    lad.addEventListener('pointermove', (e) => { if (drag) fly(e); });
    lad.addEventListener('pointerup', (e) => {
      if (drag) {
        const d = endDrag(), t = at(e), row = t && t.closest('[data-row]'); let r = null;
        if (t && t.closest('[data-drop]')) { r = d.sum ? w.cancelSide(d.sum, 'sum') : d.ids.map((id) => w.cancel(id, 'drag')).pop(); say(d.sum ? '합계를 끌어 ' + SIDE[d.sum] + ' 주문 ' + r.n + '건 모두 취소' : '주문 취소', 'info'); } else if (row && lad.contains(row)) { r = w.modify(d.ids, +row.dataset.row); if (r) say('정정 ' + won(r.from) + ' → ' + won(r.to) + (r.n > 1 ? ' · ' + r.n + '건' : '') + ' (대기 순서는 맨 뒤로)', 'info'); }
        renderAll(); emit(r); return;
      }
      const d = down; down = null; if (!d) return;
      if (d.x) { const r = d.x.split(',').map((id) => w.cancel(+id, 'one')).pop(); say('원클릭 취소', 'info'); renderAll(); emit(r); return; }
      if (Math.abs(e.clientX - d.cx) > 10 || Math.abs(e.clientY - d.cy) > 10) return;
      const t = hit(at(e)); if (!t || t.key !== d.key) return;
      if (t.z) { tap(t.z); return; }
      const r = w.toggleAlert(t.price); say(r.on ? '▶ 지정호가 알림: ' + won(t.price) + '에 닿으면 알려 줍니다.' : '알림을 지웠습니다.', 'info'); renderLad(); emit(r);
    });
    lad.addEventListener('pointercancel', () => { if (drag) endDrag(); down = null; });

    // ---------- 종목 · 시세 ----------
    function changeStock(i) {
      const gone = w.clearStops('stock'), s = H.STOCKS[i], old = w; si = i;
      w = new H.Win({ seed: 7 + i, prev: s.prev, price: s.price, cash: old.pad.cash, presets: old.presets });
      ['q', 'multi', 'unit', 'stopOn', 'oneCancel', 'auto', 'ex', 'type', 'cond', 'misu'].forEach((k) => { w[k] = old[k]; });
      fresh(); renderAll(); say((gone ? '⚠ 종목을 바꿔서 걸어 둔 스탑 ' + gone.n + '건이 모두 지워졌습니다. ' : '') + s.name + '(으)로 바뀌었습니다.', gone ? 'bad' : 'info'); emit({ k: 'stock', name: s.name, gone: gone ? gone.n : 0 });
    }
    function print() { const r = w.pad.rng, u = r() < 0.6, q = 1 + Math.round(Math.pow(r(), 3) * 900); vol += q; prints.unshift({ up: u, q: q, s: (60 + r() * 60).toFixed(1) }); prints.length = Math.min(prints.length, 14); }
    function fresh() { mini.reset(); prints = []; vol = 43000 + Math.round(w.pad.rng() * 9000); for (let i = 0; i < 12; i++) print(); }
    function renderAll() { renderBars(); renderLad(); renderExt(); mini.draw(); }
    const onWin = () => { if (w && !drag) { renderLad(); mini.draw(); } };
    window.addEventListener('resize', onWin);
    const firedText = (e) => (e.k === 'stopFire' ? '스탑 발동! 감시가 ' + won(e.trig) + ' → ' + SIDE[e.side] + ' ' + MT.fmt(e.qty) + '주 주문' : e.k === 'alert' ? '▶ 알림: ' + won(e.price) + '에 닿았습니다' : '대기 ' + SIDE[e.side] + ' ' + MT.fmt(e.qty) + '주 체결 @' + won(e.price));
    return {
      el: el, say: say, render: renderAll, closePop: closePop, get w() { return w; }, get busy() { return !!drag; }, openExt(v) { ext = v; },
      load(win, i) { si = i || 0; arm = null; w = win; w.presets = set.presets.map((p) => Object.assign({}, p)); closePop(); fresh(); renderAll(); },
      step(p) { // 시세 한 번 움직임 (p 없으면 -2~+2호가)
        const es = w.move(p != null ? p : up(w.pad.price, Math.round((w.pad.rng() - 0.5) * 4)));
        print(); renderLad(); mini.draw(); if (es.length) renderBars();
        es.forEach((e) => { say(firedText(e), e.wrong ? 'bad' : e.side || 'info'); emit(e); });
        return es;
      },
      // 강조할 자리: 'buy:2' = 매수 칸 현재가+2호가 · 'sell:0' · 'price:3' · 'stopS:-3' · 그 밖은 CSS 선택자
      rect(t) {
        const m = /^(buy|sell|price|stopS|stopB):(-?\d+)$/.exec(t); let x;
        if (m) { const p = up(w.pad.price, +m[2]), stop = m[1].indexOf('stop') === 0; x = m[1] === 'price' ? lad.querySelector('[data-price="' + p + '"]') : lad.querySelector('[data-row="' + p + '"] [data-kind="' + (stop ? 's' : 'o') + '"][data-z="' + (m[1] === 'buy' || m[1] === 'stopB' ? 'buy' : 'sell') + '"]'); } else x = el.querySelector(t);
        return x && x.offsetParent !== null ? x.getBoundingClientRect() : null;
      },
      close() { window.removeEventListener('resize', onWin); if (drag) endDrag(); },
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
