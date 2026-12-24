/* 훈련 화면: 가이드 말풍선(상황·볼 곳·해설·할 일), 호가창(1등주·2등주 나란히), 실시간 해설, 버튼, 결과·복기.
   조각 그리기는 panels.js, 해설 찾기는 commentary.js */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);
  const P = MT.simPanels;
  const BTN = { buy: '매수', sellHalf: '절반 매도', sellAll: '전량 매도' }, SIDE = { buy: '매수', sell: '매도' };

  function feedItem(spec, e) {
    return h('li', { class: 'f-' + e.tone + (e.mine ? ' mine' : '') }, [
      h('span', { class: 'f-t' }, [MT.simClock(spec, e.t).str]),
      h('span', { class: 'f-m' }, [e.mine ? '나' : e.tone === 'good' ? '▲' : e.tone === 'bad' ? '▼' : '•']),
      h('span', null, [e.who ? h('b', null, [e.who + ' ']) : null, e.text]),
    ]);
  }

  MT.trainView = function (box, scenId, opt) {
    const scen = MT.scenarioById(scenId);
    const mode = opt.mode || 'guide';
    const rep = scen.replay ? MT.replay : null; // 실전 사례 따라 하기: 늘 같은 시세 (js/replay)
    const seed = opt.seed || (rep ? scen.seed : Date.now() % 1e9);
    const varyLv = rep ? 'off' : opt.vary || (MT.store ? MT.store.get('vary', 'low') : 'off');
    // opt.built: 이미 만든 대본을 그대로 재생 (게임 판 해설 다시 보기)
    const vr = opt.built ? { built: opt.built, notes: [] } : MT.varyApply ? MT.varyApply(scen.build(seed, opt.variant), seed, varyLv) : { built: scen.build(seed, opt.variant), notes: [] };
    const built = vr.built;
    const spec = opt.betWon ? Object.assign({}, built.spec, { betWon: opt.betWon }) : built.spec;
    const sim = new MT.Sim(spec, seed);
    const PART = spec.sellParts ? '나눠' : '절반', PART_Q = spec.sellParts ? '1회분' : '50%'; // 정해진 수량씩 나눠 파는 사례
    const comment = MT.makeCommentator(sim);
    const feedLog = [];
    const fired = {};
    let ob = null, hand = null;
    // 기본 속도: 시작 전에 고른 값(저장) · 처음엔 ×2 (보통 장의 체감 속도 — 사용자 2026-12-15)
    let speed = opt.speed || MT.simSpeed(), paused = false, guideOn = -1, timer = null, acc = 0, last = performance.now(), ended = false, lastDraw = 0, dirty = false;
    const guideTotal = built.guides.length;
    let guideCount = 0;
    const gHist = []; // 지금까지 연 가이드 (◀ 앞 설명으로 돌아보기)
    const tKey = spec.trade || 'tgt';
    const watchKeys = Object.keys(sim.stocks).filter((k) => k !== tKey && sim.stocks[k].def.display === 'book');

    // ---------- 뼈대 ----------
    box.innerHTML = '';
    box.classList.toggle('sim-real', mode === 'practice'); // 실전 연습: 실제 창에 없는 ⓘ·도움 글을 감춘다 (css/hts-win.css)
    const top = h('div', { class: 'sim-top' }, [
      h('div', { class: 'sim-title' }, [h('b', null, [opt.title || scen.title]), h('span', { class: 'badge ' + (mode === 'guide' ? 'b-guide' : 'b-practice') }, [mode === 'guide' ? '가이드 모드' : mode === 'hint' ? '힌트 모드' : '실전 연습 모드'])]),
      h('div', { class: 'sim-clock', 'data-panel': 'clock' }, ['--:--:--']),
      h('div', { class: 'sim-ctrl' }, [
        mode === 'hint' ? h('button', { class: 'btn small ghost sim-hint', 'data-act': 'hint', 'aria-label': '힌트 보기' }, ['💡 힌트']) : null,
        h('button', { class: 'btn small', 'data-act': 'pause', 'aria-label': '일시정지' }, ['⏸ 멈춤']),
        h('select', { class: 'speed', 'aria-label': '속도' }, MT.SIM_SPEEDS.map((x) => h('option', { value: x, selected: x === speed }, ['×' + x]))),
        opt.hideQuit ? null : h('button', { class: 'btn small ghost', 'data-act': 'quit' }, [opt.quitLabel || '그만']),
      ].filter(Boolean)),
    ]);
    const dock = h('div', { class: 'dock', hidden: true, role: 'status', 'aria-live': 'polite' });
    const layer = h('div', { class: 'marks', 'aria-hidden': 'true' });
    let marksNow = null, calcOn = null, pausedBefore = false, hintGi = -1, lastHintGi = -1, hintsUsed = 0; // 힌트 모드: 새로 온 가이드 번호 · 마지막 가이드 번호 · 쓴 횟수
    const hintSeen = {}; // 같은 힌트를 다시 열면 횟수에 넣지 않음
    const cards = h('div', { class: 'sim-cards', 'data-panel': 'cards' });
    const strip = h('div', { class: 'sim-strip', hidden: true }); // 요약 줄은 실제 HTS에 없어 그리지 않음
    const books = h('div', { class: 'books n' + (watchKeys.length + 1) });
    const bookEls = {};
    watchKeys.forEach((k) => { bookEls[k] = h('section', { class: 'panel p-book', 'data-panel': 'lead' }); MT.put(books, bookEls[k]); });
    bookEls[tKey] = h('section', { class: 'panel p-book', 'data-panel': 'book' }); MT.put(books, bookEls[tKey]);
    const chart = h('section', { class: 'panel p-chart', 'data-panel': 'chart' }, [MT.htsBar('chart', { note: sim.target().def.name }), h('p', { class: 'hw-n' }, ['점선 = 내가 그어 둔 기준선(실제 차트에서도 직접 긋습니다) · 점 = 내 매수/매도']), h('canvas', { height: 120 })]);
    const prog = h('section', { class: 'panel p-prog', 'data-panel': 'prog' });
    const trades = h('section', { class: 'panel p-trades', 'data-panel': 'trades' });
    const feed = h('section', { class: 'panel p-feed', 'data-panel': 'feed', hidden: mode !== 'guide' }, [h('div', { class: 'p-h' }, ['실시간 해설 ', h('small', null, ['화면에서 바뀐 것과 그 뜻'])]), h('ol', { class: 'feed' }, [h('li', { class: 'f-empty' }, ['아직 변화가 없습니다. 잠김·프로그램 방향·체결 끊김 같은 변화가 생기면 여기에 뜹니다.'])])]);
    function thinkList(id) {
      return h('ol', { class: 'think-flow' }, MT.thinkFlow[id].map((q) => h('li', null, [h('b', null, [q[0]]),
        h('div', { class: 'tf-yn' }, [h('span', { class: 'tf-y' }, ['예 → ' + q[1]]), q[2] && q[2] !== '—' ? h('span', { class: 'tf-n' }, ['아니오 → ' + q[2]]) : null])])));
    }
    const watch = h('details', { class: 'panel p-watch', hidden: mode !== 'guide' }, [ // 코칭 칸: 가이드에서만
      h('summary', null, ['이 훈련에서 볼 것 (' + scen.watch.length + ')']),
      h('ul', null, scen.watch.map((w) => h('li', null, [h('b', null, [w[0]]), ' — ' + w[1]]))),
      (MT.thinkFlow || {})[scen.id] ? h('div', { class: 'w-think' }, [h('b', null, ['생각 순서']), thinkList(scen.id)]) : null,
    ]);
    const pos = h('div', { class: 'sim-pos', 'data-panel': 'pos' });
    // PC 넓은 화면: 안내·계산 카드는 오른쪽 칸 맨 위(시세를 가리지 않음). 그 밖에는 아래 주문 단추 위.
    const coachSlot = h('div', { class: 'g-coach' });
    const sideMode = () => box.clientWidth >= 1060;
    const holder = () => (sideMode() ? coachSlot : acts);
    const acts = h('div', { class: 'sim-acts' });
    const grid = h('div', { class: 'sim-grid' + (watchKeys.length ? ' two' : '') }, [
      h('div', { class: 'g-books' }, spec.chartFirst ? [chart, books] : [books]),
      h('div', { class: 'g-side' }, spec.chartFirst ? [prog, trades] : [chart, prog, trades]),
      h('div', { class: 'g-feed' }, [coachSlot, feed, watch]),
    ]);
    MT.put(box, top, cards, strip, grid, pos, acts, layer);
    // 표시 상자는 box 기준으로 재서 그린다 → box가 기준 틀이어야 어긋나지 않는다 (하루 실전처럼 다른 화면 안에 넣을 때)
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    if (box.clientWidth >= 720) watch.open = true;

    // 버튼
    function addBtn(key, label, cls, fn) { const b = h('button', { class: 'btn ' + cls, 'data-k': key, onclick: fn }, [label]); MT.put(acts, b); return b; }
    MT.put(acts, dock);
    const forRow = h('div', { class: 'acts-for' });
    MT.put(acts, MT.put(forRow, h('span', null, [scen.judge ? '판별 종목: ' : '주문 종목: ', h('b', null, [sim.target().def.name]), ' · 가상 계좌'])));
    let buyWon = 0, buyPick = null; // buyWon 0 = 이 훈련의 기본 금액
    const split = !!(scen.buyOptions && scen.buyOptions[0].frac); // 1차·2차로 나눠 사는 훈련 (pyramid.js)
    const total = opt.betWon || (split && !rep && MT.store ? MT.store.get('simWon', 0) : 0) || built.spec.betWon || 1e7;
    const buyOpts = MT.buyOptsFor(scen, total, built.spec.betWon);
    let optKey = split ? 'probe' : 'small';
    const wantKey = (g) => (g && g.opt) || 'small'; // 안내가 누르라는 매수 단추
    const bookOpt = () => (buyOpts ? buyOpts.find((o) => o.key === optKey) : null); // 비중을 고르는 훈련
    const pickOpt = (k) => { const b = buyPick && buyPick.querySelector('.cbuy [data-v="' + k + '"]'); if (b && optKey !== k) b.click(); };
    const nextOpt = (k) => { if (split && k === 'probe') pickOpt('add'); }; // 1차가 나가면 호가창 클릭은 2차로
    if (scen.judge) {
      addBtn('real', '진성 (진짜 매수세)', 'buy', () => act('real'));
      addBtn('fake', '허수 (가짜 받침)', 'sell', () => act('fake'));
    } else {
      if (buyOpts) {
        buyOpts.forEach((o) => addBtn('buy:' + o.key, split ? h('span', null, [o.name + ' ', h('span', { style: 'white-space:nowrap;font-size:.82em' }, [o.short.slice(o.name.length + 1)])]) : o.label, 'buy', () => act('buy', o)));
        buyPick = h('span', { class: 'ob-g' }, [h('span', null, ['매수']), MT.orderSeg('cbuy', '매수 비중', buyOpts.map((o) => [o.key, o.short]), optKey, (v) => { optKey = v; })]);
      } else { addBtn('buy', '매수', 'buy', () => act('buy')); buyPick = rep ? rep.buyNote(spec) : MT.amountPicker(spec.betWon || 1e7, (v) => { buyWon = v; }); }
      addBtn('sellHalf', PART + ' 매도', 'half', () => act('sellHalf'));
      addBtn('sellAll', '전량 매도', 'sell', () => act('sellAll'));
      // 주문 호가창 = HTS 호가주문창 방식 (order-book.js): 수량 줄은 호가창 위, 주문은 양쪽 색칠된 끝 칸
      ob = MT.orderBook({ el: bookEls[tKey], sim: sim, half: PART_Q, buyPick: buyPick, say: flash, on: () => !ended, redraw: () => render(),
        buy: () => act('buy', bookOpt()), sell: (f) => act(f >= 1 ? 'sellAll' : 'sellHalf'),
        restOpt: () => { const o = bookOpt(); return { won: o ? o.won : buyWon || null, tag: o ? o.key : null }; },
        canRest: () => (guideOn >= 0 ? '지금은 주황 테두리 칸에서 바로 체결되는 주문을 해 보십시오' : null),
        onRest: (k, o) => { if (k === 'rest' && o.side === 'buy') nextOpt(optKey); if (MT.sound) MT.sound.play(k === 'rest' ? 'order' : 'cancel'); note('info', { rest: '걸어 둠: ' + SIDE[o.side] + ' ' + MT.fmt(o.qty || 0) + '주 @' + MT.fmt(o.price || 0), cancel: SIDE[o.side] + ' 주문 취소', cancelAll: SIDE[o.side] + ' 주문 ' + o.n + '건 모두 취소', modify: SIDE[o.side] + ' 정정 ' + MT.fmt(o.from || 0) + ' → ' + MT.fmt(o.to || 0) }[k]); },
        onFill: restFill, onFrac: () => { if (folded()) { strip2.fit(); if (guideOn >= 0) demo(gWait()); } } });
      books.prepend(ob.bar);
    }
    // 힌트: 판 시작부터 누를 수 있음. 아직 결정 시점 전이면 원칙 기준만(횟수에 안 넣음), 지난 힌트는 다시 볼 수 있음(중복 집계 없음)
    if (mode === 'hint') top.querySelector('[data-act=hint]').onclick = (e) => {
      if (guideOn >= 0 || ended || calcOn || !dock.hidden) return;
      const i = hintGi >= 0 ? hintGi : lastHintGi; hintGi = -1;
      e.currentTarget.classList.remove('on'); render();
      if (i < 0) { openBaseHint(); return; }
      if (!hintSeen[i]) { hintSeen[i] = true; hintsUsed++; }
      openGuide(i);
    };
    top.querySelector('[data-act=pause]').onclick = () => { if (guideOn < 0 && !calcOn && dock.hidden) setPause(!paused); }; // 힌트·가이드 칸이 열려 있으면 멈춤 유지
    top.querySelector('.speed').onchange = (e) => { speed = Number(e.target.value); MT.simSpeed(speed); };
    const qBtn = top.querySelector('[data-act=quit]');
    if (qBtn) qBtn.onclick = () => finish(true);

    function setPause(p) { paused = p; top.querySelector('[data-act=pause]').textContent = p ? '▶ 계속' : '⏸ 멈춤'; }
    function flash(text, cls) {
      box.querySelectorAll('.flash').forEach((x) => x.remove()); // 앞 알림과 겹치지 않게
      const f = h('div', { class: 'flash ' + (cls || '') }, [text]);
      MT.put(box, f); setTimeout(() => f.remove(), 1400);
    }
    function note(tone, text) {
      const e = { t: sim.t, tone: tone, text: text, mine: true, who: '' };
      feedLog.push(e); addFeed([e]);
    }
    function addFeed(list) {
      if (mode !== 'guide' || !list.length) return;
      const ol = feed.querySelector('.feed');
      ol.querySelectorAll('.f-empty').forEach((x) => x.remove());
      list.forEach((e) => { const li = feedItem(spec, e); li.classList.add('new'); ol.prepend(li); });
      while (ol.children.length > 12) ol.lastChild.remove();
      setTimeout(() => ol.querySelectorAll('.new').forEach((x) => x.classList.remove('new')), 1500);
    }

    // ---------- 행동 ----------
    function act(type, o) {
      if (ended) return;
      if (guideOn >= 0) {
        const want = gWait();
        if (!want) return;
        const ok = type === want && (type !== 'buy' || !scen.buyOptions || (o && o.key === wantKey(curG)));
        if (!ok) { flash(type === want && split ? '이번은 ' + buyOpts.find((x) => x.key === wantKey(curG)).label + '입니다' : want === 'sellHalf' && type === 'sellAll' ? '이번은 ' + PART + ' 매도입니다 — 수량 ' + PART_Q + '를 고른 뒤 매도 칸을 누르십시오' : want === 'sellAll' && type === 'sellHalf' ? '이번은 전량 매도입니다 — 수량 100%를 고른 뒤 매도 칸을 누르십시오' : '가이드 칸의 "호가창으로 주문" 순서대로, 주황 테두리 자리를 눌러 보십시오', 'warn'); return; }
      }
      if (type === 'real' || type === 'fake') {
        if (sim.log.some((e) => e.type === 'judge')) return;
        sim.mark('judge', { choice: type });
        flash(type === 'real' ? '진성으로 판단' : '허수로 판단');
        note('info', (type === 'real' ? '진성' : '허수') + '으로 판단했습니다');
        acts.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        speed = Math.max(speed, 2);
      } else if (type === 'buy') {
        const e = sim.buy(o ? o.won : buyWon || null, o ? o.key : null);
        if (!e) { if (MT.sound) MT.sound.play('fail'); flash(sim.target().status === 'locked' ? '상한가 잠김 — 살 수 없습니다 (이미 늦음)' : '지금은 체결되지 않습니다 (VI 단일가)', 'warn'); }
        else { if (MT.sound) MT.sound.play('buy'); const part = e.want > e.qty ? ' · 일부만 체결, 나머지 ' + MT.fmt(e.want - e.qty) + '주는 대기' : ''; flash('매수 ' + MT.fmt(e.qty) + '주 @' + MT.fmt(e.price) + part, 'buy'); note('info', '매수 ' + MT.fmt(e.qty) + '주 @' + MT.fmt(e.price) + part + (o ? ' (' + o.label.replace('매수 ', '') + ')' : '')); if (o) nextOpt(o.key); }
      } else {
        const e = sim.sellNow(type === 'sellAll' ? 1 : 0.5, type);
        if (!e) { if (MT.sound) MT.sound.play('fail'); flash('팔 물량이 없습니다', 'warn'); }
        else { if (MT.sound) MT.sound.play('sell'); const tx = (type === 'sellAll' ? '전량' : PART) + ' 매도 @' + MT.fmt(e.price) + ' (' + MT.fmtPct(e.ret) + ')' + (e.freed ? ' · 걸어 둔 매도 ' + e.freed + '건은 거둠' : '') + (e.slip ? ' · 누른 값보다 ' + e.slip + '호가 밀림' : '') + (e.dropped ? ' · 덜 산 ' + MT.fmt(e.dropped) + '주 주문은 취소' : ''); flash(tx, 'sell'); note('info', tx); }
      }
      if (guideOn >= 0) closeGuide();
      render();
    }

    function restFill(e) { // 걸어 둔 주문이 체결됨
      const buy = e.type === 'buy', tx = '◆ ' + (e.rem ? '남은' : '걸어 둔') + ' ' + (buy ? '매수' : '매도') + ' 체결 ' + MT.fmt(e.qty) + '주 @' + MT.fmt(e.price) + (buy ? '' : ' (' + MT.fmtPct(e.ret) + ')') + (e.left ? ' · 대기 ' + MT.fmt(e.left) + '주' : '') + (e.dropped ? ' · 덜 산 ' + MT.fmt(e.dropped) + '주 주문은 취소' : '');
      if (MT.sound) MT.sound.play(buy ? 'buy' : 'sell');
      flash(tx, buy ? 'buy' : 'sell'); note('info', tx);
    }

    // ---------- 지점 표시 (번호 + 얇은 테두리, 내용은 가리지 않음) ----------
    const NUM = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];
    function panelOf(name) {
      if (name === 'lead') return watchKeys.length ? bookEls[watchKeys[0]] : cards.firstChild;
      if (name === 'cards') return cards;
      return box.querySelector('[data-panel="' + name + '"]');
    }
    function findSpot(addr) { // 'book:bid1' · 'lead:band' · 'book:bid1-5' · 'cards:card-sam' · 'chart'
      const [pn, sp] = addr.split(':');
      const pnl = panelOf(pn); if (!pnl) return [];
      if (!sp) return [pnl];
      const m = sp.match(/^bid(\d)-(\d)$/);
      const names = m ? Array.from({ length: m[2] - m[1] + 1 }, (_, i) => 'bid' + (Number(m[1]) + i)) : [sp];
      const els = [];
      names.forEach((n) => pnl.querySelectorAll('[data-spot~="' + n + '"]').forEach((e) => els.push(e)));
      return els.length ? els : [pnl];
    }
    let markRects = [];
    function placeMarks() {
      layer.innerHTML = '';
      markRects = [];
      if (!marksNow) { placeCard(); return; }
      const br = box.getBoundingClientRect();
      const box1 = (e, i, badge) => { const r = e.getBoundingClientRect(); const L = r.left - br.left, T = r.top - br.top;
        markRects.push({ L: L - 6, T: T - 6, R: L + r.width + 6, B: T + r.height + 6 });
        MT.put(layer, h('div', { class: 'mk row', style: 'left:' + (L - 2) + 'px;top:' + (T - 1) + 'px;width:' + (r.width + 4) + 'px;height:' + (r.height + 2) + 'px' }, [badge ? h('span', { class: 'mk-n' }, [NUM[i] || String(i + 1)]) : null])); };
      marksNow.forEach((mk, i) => {
        const els = findSpot(mk[0]).filter((e) => e.offsetParent);
        if (!els.length) return;
        // 체결 줄처럼 흩어진 지점은 줄마다 따로 표시 (한 덩어리 테두리는 무엇을 보라는지 흐림)
        if (/(progtr|buytr|selltr|bigtr)$/.test(mk[0]) && els.length && els[0].classList.contains('tr')) { els.slice(0, 5).forEach((e, k) => box1(e, i, k === 0)); return; }
        const rs = els.map((e) => e.getBoundingClientRect());
        const L = Math.min(...rs.map((r) => r.left)) - br.left, T = Math.min(...rs.map((r) => r.top)) - br.top;
        const R = Math.max(...rs.map((r) => r.right)) - br.left, B = Math.max(...rs.map((r) => r.bottom)) - br.top;
        markRects.push({ L: L - 6, T: T - 6, R: R + 6, B: B + 6 });
        MT.put(layer, h('div', { class: 'mk', style: 'left:' + (L - 3) + 'px;top:' + (T - 3) + 'px;width:' + (R - L + 6) + 'px;height:' + (B - T + 6) + 'px' }, [
          h('span', { class: 'mk-n' }, [NUM[i] || String(i + 1)]),
        ]));
      });
      placeCard();
    }
    /* 말풍선 자리: 넓은 화면은 ①번 지점 바로 옆(오른쪽 → 왼쪽 → 아래 → 위)에, 다른 번호 지점은 가리지 않는 곳.
       자리가 없거나 좁은 화면(휴대폰)은 아래 주문 단추 위 안내 칸으로. */
    /* 자리는 말풍선을 열 때(또는 창 크기가 바뀔 때) 한 번만 정한다 → 'float'(지점 옆) 또는 'dock'(아래 칸).
       다시 그릴 때는 정한 자리 안에서 위치만 맞춘다 (옆 ↔ 아래를 오가면 깜빡이고 단추가 안 눌리므로). */
    let floatCard = null;
    function toDock(card) {
      const hd = holder();
      if (card.parentNode !== hd) { hd.prepend(card); if (hd === coachSlot) coachSlot.parentNode.scrollTop = 0; }
      card.classList.remove('floating'); card.removeAttribute('style'); delete card.dataset.side;
      acts.classList.toggle('docked', hd === acts);
    }
    // 안내·계산은 늘 아래 칸 한 곳에만 (지점 옆에 띄우면 내용을 가리고 위치가 흔들림 — 사용자 결정 2026-12-10)
    function placeCard() { if (floatCard) toDock(floatCard); }
    let lastW = window.innerWidth;
    /* PC 넓은 화면: 시세 칸들을 화면 아래(주문 단추 위)까지 늘려 오른쪽 해설 칸이 괜히 스크롤되지 않게 (사용자 요청 2026-12-15) */
    /* PC 넓은 화면: 보유 줄·주문 단추는 두 호가창 바로 아래 빈 곳으로 (사용자 요청 2026-12-15). 좁은 화면은 맨 아래 그대로 */
    function placeActs() {
      const gB = grid.querySelector('.g-books');
      if (sideMode()) { if (acts.parentNode !== gB) { gB.append(acts); if (pos.parentNode !== acts) gB.insertBefore(pos, acts); } }
      else if (acts.parentNode !== box) grid.after(acts); // 보유 줄 자리는 renderPos가 정함
    }
    function fitFeed() {
      placeActs();
      if (!sideMode()) { grid.style.removeProperty('--fill'); return; }
      const gt = grid.getBoundingClientRect().top + window.scrollY;
      // 훈련 칸이 화면보다 길면(태블릿 가로 등 낮은 화면) 오른쪽 안내 칸은 화면 높이로 맞추고 따라 내려온다(sticky) → 아래 번호 지점으로 내려가도 설명이 보임
      const tall = grid.offsetHeight > window.innerHeight - 40;
      grid.classList.toggle('feed-stick', tall);
      const f = Math.floor(window.innerHeight - (tall ? Math.max(46, gt - window.scrollY) + 8 : gt + 20)); // 아직 안 내려갔으면 그만큼 짧게 → 해설 칸 바닥의 [계속] 단추가 늘 화면 안에
      const v = Math.max(0, f) + 'px';
      if (grid.style.getPropertyValue('--fill') !== v) grid.style.setProperty('--fill', v);
    }
    requestAnimationFrame(fitFeed);
    /* 가이드가 떠 있는 동안: 튜토리얼처럼 화면 전체를 어둡게 하고 가이드 창 · 번호 지점 · 눌러야 할 단추만 밝게 (사용자 요청 2026-12-15) */
    const spot = MT.spotlight ? MT.spotlight() : null;
    // 휴대폰: 설명을 읽은 뒤에는 접힌 '할 일' 줄만 (js/sim/guide-strip.js)
    let curG = null; // 지금 열린 가이드 (힌트·지난 설명·할 수 없는 동작이면 wait를 비운 사본)
    const gWait = () => (guideOn >= 0 && curG && curG.wait) || null;
    const wantFrac = () => (gWait() === 'sellAll' ? 1 : 0.5);
    const byBook = () => !!(gWait() && BTN[gWait()] && ob);
    const bookCell = () => (byBook() ? MT.bookClickSpot(bookEls[tKey], gWait() === 'buy' ? 'buy' : 'sell') : null); // 손 모양이 가리키는 호가 칸
    const fracBtn = () => (ob && gWait() && gWait() !== 'buy' && ob.frac !== wantFrac() ? ob.bar.querySelector('.cfrac') : null); // 매도 수량부터 골라야 할 때
    const rectOf = (e) => e.getBoundingClientRect();
    const strip2 = MT.guideStrip ? MT.guideStrip({ bottom: () => rectOf(acts).top, spots: () => { const c = fracBtn() || bookCell(); return c ? [rectOf(c)] : gWait() ? [] : [...layer.querySelectorAll('.mk')].map(rectOf); } }) : null;
    const folded = () => !!(strip2 && strip2.on());
    function dimOthers(marks) {
      box.classList.toggle('guiding', !!marks);
      if (!spot) return;
      if (!marks) { spot.off(); return; }
      spot.on(() => {
        if (strip2) strip2.place();
        const card = [dock].concat(strip2 ? [strip2.el] : [], [...box.querySelectorAll('.calc-pop')]).filter((c) => !c.hidden && c.isConnected);
        const gw = gWait();
        const cell = folded() || sideMode() || !strip2 ? bookCell() : null; // 휴대폰에서 읽는 동안은 설명과 번호 지점만
        const seg = gw && gw !== 'buy' && cell ? ob.bar.querySelector('.cfrac') : null; // 매도 수량 고르기
        const want = wantFrac(), needSeg = !!fracBtn();
        const dbl = !MT.padSettings || MT.padSettings().click === 'double';
        const rs = card.concat([...layer.querySelectorAll('.mk')], [...box.querySelectorAll('.hl-btn')]).map((e) => e.getBoundingClientRect());
        // 눌러야 할 곳: 주황 테두리 + 짧은 글 (매도면 수량부터)
        if (seg) rs.push({ rect: seg.getBoundingClientRect(), ring: needSeg, label: needSeg ? '① ' + (want === 1 ? '100%' : PART_Q) + ' 고르기' : '' });
        if (cell) rs.push({ rect: cell.getBoundingClientRect(), ring: !needSeg, label: !needSeg ? (seg ? '② ' : '') + '여기를 ' + (dbl ? '두 번' : '한 번') : '' });
        return rs;
      });
    }
    const onWin = () => { fitFeed(); if (window.innerWidth !== lastW) { lastW = window.innerWidth; if (folded()) unfold(); if (marksNow) placeMarks(); } };
    const onScroll = () => { if (grid.classList.contains('feed-stick')) fitFeed(); };
    window.addEventListener('resize', onWin); window.addEventListener('scroll', onScroll, { passive: true });
    function showCard(card) {
      if (floatCard && floatCard !== card && floatCard !== dock) floatCard.remove();
      floatCard = card;
    }
    function hideCard(card) {
      card.remove(); if (floatCard === card) floatCard = null;
      acts.classList.remove('docked');
    }
    function showMarks(list, scroll) {
      marksNow = list && list.length ? list : null;
      placeMarks();
      if (!scroll || !marksNow) return;
      // 첫 지점이 화면 위쪽 빈 곳(아래 안내 칸에 가리지 않는 곳)에 오도록
      const first = findSpot(marksNow[0][0]);
      if (!first.length) return;
      let top = first[0].getBoundingClientRect().top, bot = first[0].getBoundingClientRect().bottom;
      if (floatCard && floatCard.classList.contains('floating')) { const c = floatCard.getBoundingClientRect(); top = Math.min(top, c.top); bot = Math.max(bot, c.bottom); }
      // 모든 번호 지점이 아래 안내 칸 위에 들어오도록: 들어가면 가운데쯤, 안 들어가면 첫 지점을 맨 위로
      if (markRects.length) { const br = box.getBoundingClientRect(); top = Math.min(top, br.top + Math.min(...markRects.map((m) => m.T))); bot = Math.max(bot, br.top + Math.max(...markRects.map((m) => m.B))); }
      const limit = acts.getBoundingClientRect().top - 12;
      // 다 안 들어가면(태블릿 가로·휴대폰처럼 낮은 화면) 가장 위 지점이 아니라 ①번 지점을 맨 위로 — 설명을 ①부터 읽으므로
      const fTop = Math.min(first[0].getBoundingClientRect().top, ...(markRects.length ? [box.getBoundingClientRect().top + markRects[0].T] : []));
      // PC: 볼 곳과 함께 지금 눌러야 할 호가창 칸도 보이게. 다 안 들어가면 누를 칸이 먼저
      const press = sideMode() && byBook() ? [fracBtn(), bookCell()].filter(Boolean).map(rectOf) : [];
      MT.scrollFit(top, bot, limit, { first: fTop, press: press });
      setTimeout(placeMarks, 450);
    }
    const ro = new ResizeObserver(() => { if (marksNow) placeMarks(); }); ro.observe(box);

    // ---------- 가이드 (아래 안내 칸 = 말풍선) ----------
    function guideMarks(g) {
      if (g.marks) return g.marks;
      const lm = MT.lookMarks[g.look]; if (lm) return lm[0];
      if (g.calc) { const c = MT.calc[g.calc](sim, g.calcKey); return (c.spots || []).map((sp) => [(g.calcPanel || 'book') + ':' + sp, '']); }
      return [[g.target, '']];
    }
    // view: 앞 설명 돌아보기/돌아오기 (번호를 늘리지 않음). 지난 설명은 이미 한 동작이므로 기다리지 않는다
    function openGuide(i, view) {
      guideOn = i; fired[i] = true;
      if (!view) { guideCount++; if (gHist[gHist.length - 1] !== i) gHist.push(i); }
      const pos = view ? gHist.lastIndexOf(i) : gHist.length - 1, past = pos < gHist.length - 1;
      const isHint = mode === 'hint';
      const rawG = built.guides[i];
      const cantWait = rawG.wait && (
        ((rawG.wait === 'sellHalf' || rawG.wait === 'sellAll') && sim.pos.qty <= 0) ||
        ((rawG.wait === 'real' || rawG.wait === 'fake') && sim.log.some((e) => e.type === 'judge')) ||
        (rawG.wait === 'buy' && (sim.target().status === 'locked' || sim.target().status === 'vi'))
      );
      const g = (past || isHint || cantWait) ? Object.assign({}, rawG, { wait: null }) : rawG;
      curG = g;
      if (buyOpts && g.wait === 'buy') pickOpt(wantKey(g));
      const marks = guideMarks(g);
      let btn = null;
      // 주문 안내는 호가창 클릭이 먼저 (호가창 클릭 주문 연습과 같은 방식) · 아래 단추는 보조
      const bookMode = byBook();
      if (g.wait) {
        btn = acts.querySelector('[data-k="' + (g.wait === 'buy' && scen.buyOptions ? 'buy:' + wantKey(g) : g.wait) + '"]');
        if (btn && !bookMode) btn.classList.add('hl-btn');
      }
      const lm = MT.lookMarks[g.look] || [];
      const ck = g.calc || lm[1], cks = g.calcKey || lm[2];
      const calc = ck ? MT.calc[ck](sim, cks === 'lead' ? watchKeys[0] : cks) : null;
      const looks = marks.filter((m) => m[1]);
      dock.innerHTML = '';
      const narrow = box.clientWidth < 720;
      const side = sideMode();
      const fold = !side && !!strip2;
      dock.className = 'dock d-guide' + (calc ? ' has-calc' : '') + (side ? ' in-side' : '');
      MT.put(dock, ...[
        h('div', { class: 'g-head' }, [pos > 0 && !isHint ? h('button', { type: 'button', class: 'btn small ghost g-back', onclick: () => openGuide(gHist[pos - 1], true) }, ['◀ 앞 설명']) : null,
          h('span', { class: 'g-no' }, [isHint ? '💡 힌트' : '가이드 ' + (past ? (pos + 1) + ' (지난 설명)' : guideCount) + '/' + guideTotal]), h('span', null, [MT.simClock(spec, sim.t).str + ' · 멈춤']),
          fold && !g.wait ? h('button', { type: 'button', class: 'btn small ghost g-fold', onclick: foldUp }, ['접기 ▼']) : null]),
        isHint ? (MT.hintSit(g.sit) ? h('p', { class: 'g-sit' }, [MT.hintSit(g.sit)]) : null) : h('p', { class: 'g-sit' }, [g.sit]),
        (function () {
          const list = looks.length ? h('ol', { class: 'g-marks' + (looks.length > 3 ? ' inline' : '') }, looks.map((m) => h('li', null, [h('span', { class: 'mk-n s' }, [NUM[marks.indexOf(m)]]), m[1]])))
            : h('span', null, [h('span', { class: 'mk-n s' }, ['①']), ' ' + g.look]);
          // 좁은 화면: 안내 칸이 번호 지점을 가리지 않게 '볼 곳'은 접어 둔다 (화면의 번호가 이미 보임)
          return narrow || fold ? h('details', { class: 'g-look' }, [h('summary', null, ['볼 곳 ' + Math.max(1, looks.length) + '곳 — 화면의 ① 번호 ▼']), list])
            : h('div', { class: 'g-look' }, [h('span', { class: 'g-lab' }, ['볼 곳']), list]);
        })(),
        !isHint && MT.thinkFor && MT.thinkFor(scen.id, g.look) ? h('p', { class: 'g-think' }, [h('span', { class: 'g-lab' }, ['속으로']), MT.thinkFor(scen.id, g.look)]) : null,
        calc ? h('details', { class: 'g-calc', open: !narrow && !side }, [h('summary', null, [narrow || side ? '계산 보기 ▼' : '계산 보기 — 번호는 화면의 번호와 같습니다']), MT.calcRender(h, calc, { foldRead: true })]) : null,
        isHint ? h('p', { class: 'g-think g-q' }, [h('span', { class: 'g-lab' }, ['스스로 묻기']), MT.hintPrompt(scen, g)]) : h('details', { class: 'g-why' }, [h('summary', null, ['왜 그런가요?']), h('p', null, [g.why])]),
        !isHint && MT.psychCard ? MT.psychCard(h, scen.id, built.variantName, { cls: 'g-psych', open: false, compact: true }) : null, // 심리·수급 해석 (가이드 모드만, 접힘)
        isHint ? watchList() : h('p', { class: 'g-act' }, [h('span', { class: 'g-lab' }, ['할 일']), ob ? bookify(g.act) : g.act]),
        isHint ? h('button', { class: 'btn small g-go', onclick: closeGuide }, ['닫고 계속 ▶'])
        : past ? h('button', { class: 'btn small g-go', onclick: () => openGuide(gHist[pos + 1], true) }, [pos + 1 === gHist.length - 1 ? '지금 설명으로 ▶' : '다음 설명 ▶'])
        : fold && g.wait ? h('button', { class: 'btn small g-go', 'data-k': 'try', onclick: foldUp }, ['해 보기 ▶'])
          : bookMode ? bookSteps(g.wait)
          : g.wait ? h('p', { class: 'g-wait' }, ['▼ 아래 [' + (btn ? btn.textContent : BTN[g.wait]) + '] 버튼을 누르면 이어집니다'])
            : h('button', { class: 'btn small g-go', onclick: closeGuide }, ['알겠습니다, 계속 ▶']),
      ].filter(Boolean));
      dock.hidden = false;
      showCard(dock);
      showMarks(marks, true);
      dimOthers(marks);
      if (!isHint && bookMode && !fold && MT.ghostHand) setTimeout(() => { if (guideOn === i) demo(g.wait); }, 500);
    }
    const watchList = () => h('details', { class: 'g-why' }, [h('summary', null, ['원칙 기준 보기 (' + scen.watch.length + ')']), h('ul', null, scen.watch.map((w) => h('li', null, [h('b', null, [w[0]]), ' — ' + w[1]])))]);
    // 힌트 모드에서 아직 결정 시점 전: 원칙 기준만 보여 주고 잠깐 멈춤
    function openBaseHint() {
      const was = paused; setPause(true);
      dock.innerHTML = ''; dock.className = 'dock d-guide' + (sideMode() ? ' in-side' : '');
      MT.put(dock, h('div', { class: 'g-head' }, [h('span', { class: 'g-no' }, ['💡 힌트']), h('span', null, [MT.simClock(spec, sim.t).str + ' · 멈춤'])]),
        h('p', { class: 'g-sit' }, [MT.hintPrompt(scen, null)]),
        h('ul', null, scen.watch.map((w) => h('li', null, [h('b', null, [w[0]]), ' — ' + w[1]]))),
        h('button', { class: 'btn small g-go', onclick: () => { closeGuide(); if (!was) setPause(false); } }, ['닫고 계속 ▶']));
      dock.hidden = false; showCard(dock); placeCard(); // 다른 안내와 같은 자리(아래 칸·PC 해설 칸)에, 주문 단추 접기
    }
    /* 휴대폰 [해 보기]·[접기]: 설명창을 접고 할 일 한두 줄만. 주문 칸에는 지금 쓸 단추만 남긴다 */
    function foldUp() {
      const i = guideOn, g = curG || built.guides[i]; if (!g || !strip2) return;
      if (hand) hand.stop();
      dock.hidden = true; floatCard = null; acts.classList.remove('docked'); acts.classList.add('press');
      if (g.wait) {
        const k = g.wait === 'buy' && scen.buyOptions ? 'buy:' + wantKey(g) : g.wait;
        acts.querySelectorAll('.btn[data-k]').forEach((b) => b.classList.toggle('pk', scen.judge ? b.dataset.k === 'real' || b.dataset.k === 'fake' : b.dataset.k === k));
        showMarks(null);
      }
      const press = !MT.padSettings || MT.padSettings().click === 'double' ? '<b>두 번</b>' : '<b>한 번</b>';
      const book = byBook(), n = marksNow ? marksNow.length : 0;
      strip2.show(g.wait ? {
        text: !book ? MT.h('i', null, [g.act]).innerHTML : g.wait === 'buy' ? '<b>오른쪽 분홍 끝 칸</b>의 주황 테두리(' + (MT.tapeNow(sim.target()) ? '매도 2호가' : '현재가 2호가 위') + ')를 ' + press + ' 눌러 ' + (split ? '<b>' + bookOpt().label + '</b> ' : '') + '매수하십시오' : '① 매도 수량 <b>' + (wantFrac() === 1 ? '100%' : PART_Q) + '</b> → ② <b>왼쪽 파란 끝 칸</b>의 주황 테두리를 ' + press + ' 눌러 매도하십시오',
        btns: book && MT.ghostHand ? [['손 동작', () => { strip2.fit(); demo(g.wait); }]] : [], open: unfold,
      } : { tone: 'look', text: n > 1 ? '화면의 번호 ①~' + NUM[n - 1] + '을 차례로 보십시오' : '화면의 ① 번호를 보십시오', btns: [['계속 ▶', closeGuide, true]], open: unfold });
      strip2.fit();
      if (book && MT.ghostHand) setTimeout(() => { if (guideOn === i && folded()) { strip2.fit(); demo(g.wait); } }, 350);
    }
    function offStrip() { if (strip2) strip2.hide(); acts.classList.remove('press'); acts.querySelectorAll('.pk').forEach((b) => b.classList.remove('pk')); }
    function unfold() { // 설명 다시 펼치기
      if (hand) hand.stop();
      offStrip(); openGuide(guideOn, true);
    }
    // 손 동작 보여 주기: (매도면 수량 고르기 →) 호가창 칸 누르기
    function demo(wait) {
      if (ended) return; // 화면을 떠난 뒤 늦게 도는 타이머
      const side = wait === 'buy' ? 'buy' : 'sell';
      const want = wait === 'sellAll' ? 1 : 0.5;
      const dbl = !MT.padSettings || MT.padSettings().click === 'double';
      const steps = [];
      const pickFirst = side === 'sell' && ob.frac !== want;
      if (pickFirst) steps.push({ do: 'tap', rect: () => { const b = ob.bar.querySelector('[data-k="frac' + (want * 100) + '"]'); return b && b.getBoundingClientRect(); } });
      if (!pickFirst || !folded()) steps.push({ do: dbl ? 'dbl' : 'tap', rect: () => { const c = MT.bookClickSpot(bookEls[tKey], side); return c && c.getBoundingClientRect(); } });
      if (!hand) hand = MT.ghostHand();
      hand.play(steps);
    }
    // 대본의 "[매수]를 누르십시오" 같은 말을 호가창 클릭 말로 (단추 이름은 남김 — 보조 수단)
    function bookify(t) {
      return String(t || '').replace(/\[(\d차 )?매수\]/g, '[$1매수](오른쪽 분홍 칸)').replace(/\[(절반|나눠) 매도\]/g, '[$1 매도](' + PART_Q + ' → 왼쪽 파란 칸)').replace(/\[전량 매도\]/g, '[전량 매도](100% → 왼쪽 파란 칸)');
    }
    function bookSteps(wait) {
      const dbl = !MT.padSettings || MT.padSettings().click === 'double';
      const press = dbl ? '<b>두 번</b>(더블클릭)' : '<b>한 번</b>(원클릭)';
      const name = sim.target().def.name;
      const bt = acts.querySelector('.btn[data-k="' + (wait === 'buy' && scen.buyOptions ? 'buy:' + wantKey(curG) : wait) + '"]'); // 실제 단추 이름 (분할 매수는 '1차 250만' 등)
      const tp = MT.tapeNow(sim.target()); // 영상 호가: 현재가가 매수 1호가가 아닐 수 있다
      const li = wait === 'buy'
        ? ['주문 호가창(' + name + ')의 <b>오른쪽 분홍 끝 칸 = 매수</b>입니다', (tp ? '<b>매도 2호가</b> 줄(' : '현재가보다 <b>2호가 위</b> 줄(') + '손 모양 자리)을 ' + press + ' 누릅니다', tp ? '매도 호가 줄 = 바로 체결 · 매수 호가 줄 = ◆로 걸려 기다립니다' : '1~3호가 위 = 바로 체결 · 현재가와 같거나 아래 = ◆로 걸려 기다립니다']
          .concat(scen.buyOptions ? ['호가창 클릭 매수는 <b>' + bookOpt().label.replace('매수 ', '') + '</b>' + (split ? '으로 들어갑니다 (÷ ' + MT.fmt(sim.target().price) + '원 ≈ ' + MT.fmt(Math.floor(bookOpt().won / sim.target().price)) + '주)' : '로 들어갑니다')] : [])
        : ['호가창 위 <b>매도 수량</b>에서 <b>' + (wait === 'sellAll' ? '100%' : PART_Q) + '</b>를 고릅니다', '주문 호가창(' + name + ')의 <b>왼쪽 파란 끝 칸</b>에서 ' + (tp ? '매수 1호가' : '현재가') + ' 줄을 ' + press + ' 누릅니다', tp ? '매수 호가 줄 = 바로 체결 · 매도 호가 줄 = ◆로 걸려 기다립니다' : '현재가·아래 = 바로 체결 · 현재가 위 = ◆로 걸려 기다립니다'];
      return h('div', { class: 'g-book' }, [
        h('span', { class: 'g-lab' }, ['호가창으로 주문']),
        h('ol', null, li.map((x) => h('li', { html: x }))),
        h('div', { class: 'g-book-btns' }, [
          h('button', { type: 'button', class: 'btn small ghost', onclick: () => demo(wait) }, ['▶ 손 동작 다시 보기']),
          h('small', null, ['급할 때는 아래 [' + (bt ? bt.textContent : BTN[wait]) + '] 단추도 됩니다 · 클릭 방식은 호가창 위에서 더블/원클릭']),
        ]),
      ]);
    }
    function closeGuide() {
      offStrip();
      if (hand) hand.stop();
      guideOn = -1; dock.hidden = true; if (floatCard === dock) { floatCard = null; } holder().prepend(dock); dock.removeAttribute('style'); dock.classList.remove('floating'); acts.classList.remove('docked');
      box.querySelectorAll('.hl-btn').forEach((x) => x.classList.remove('hl-btn'));
      showMarks(null);
      dimOthers(null);
    }
    // ---------- 계산 보기 ----------
    function openCalc(key, sk) {
      const fn = MT.calc[key]; if (!fn) return;
      const c = fn(sim, sk || undefined);
      if (!calcOn) pausedBefore = paused;
      calcOn = { key: key, sk: sk };
      setPause(true);
      const card = h('div', { class: 'calc-pop', role: 'dialog', 'aria-label': c ? c.title : '계산' }, [
        MT.calcRender(h, c),
        h('button', { class: 'btn small', onclick: closeCalc }, [guideOn >= 0 ? '가이드로 돌아가기' : '닫고 계속 ▶']),
      ]);
      box.querySelectorAll('.calc-pop').forEach((x) => x.remove());
      if (guideOn >= 0) { offStrip(); dock.hidden = true; }
      showCard(card);
      const pn = sk && watchKeys.indexOf(sk) >= 0 ? 'lead' : key === 'prog' ? 'prog' : key === 'pnl' ? 'pos' : 'book';
      const cm = c && c.spots ? c.spots.map((sp) => [pn + ':' + sp, '']) : [[pn, '']];
      showMarks(cm, true);
      if (guideOn >= 0) dimOthers(cm);
    }
    function closeCalc() {
      box.querySelectorAll('.calc-pop').forEach((x) => hideCard(x));
      calcOn = null;
      if (guideOn >= 0) { dock.hidden = false; showCard(dock); showMarks(guideMarks(built.guides[guideOn]), false); dimOthers(guideMarks(built.guides[guideOn])); }
      else { showMarks(null); setPause(pausedBefore); last = performance.now(); }
    }
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-calc]'); if (!b || ended) return;
      e.preventDefault(); openCalc(b.dataset.calc, b.dataset.sk);
    });

    // ---------- 그리기 ----------
    function renderPos() {
      const p = sim.pos, pl = sim.pnl();
      // 좁은·세로 화면: 보유 줄을 아래 고정 칸(주문 단추 위)에 넣어 늘 보이게. PC 3칸은 화면 안에 들어오므로 본문에.
      const inActs = !sideMode();
      if (inActs && pos.parentNode !== acts) acts.insertBefore(pos, acts.querySelector('.acts-for'));
      else if (!inActs && pos.nextSibling !== acts) acts.parentNode.insertBefore(pos, acts); // PC: 주문 칸 바로 위 (호가창 아래)
      pos.classList.toggle('in-acts', inActs);
      pos.innerHTML = '';
      if (scen.judge) { MT.put(pos, h('span', null, ['진짜 매수세인지 가짜 받침인지 골라 보십시오. 고른 뒤 결과가 이어서 나옵니다.'])); return; }
      pos.hidden = false;
      if (!p.qty && !p.cost && !sim.resting().length) { if (inActs) { pos.hidden = true; return; } MT.put(pos, h('span', null, ['보유 없음 · 가상 계좌 (실제 돈 아님)'])); return; }
      const first = sim.log.find((e) => e.type === 'buy');
      let el = '';
      if (first && p.qty) {
        const sec = MT.simClock(spec, sim.t).sec - MT.simClock(spec, first.t).sec;
        el = sec > 3 * 3600 ? '어제 산 물량' : '진입 뒤 ' + (sec >= 60 ? Math.floor(sec / 60) + '분 ' : '') + (sec % 60) + '초';
      }
      // 한눈에 보이게: 이름(작게) 위, 값(크게) 아래. 손익은 색 배경 칸 + ▲▼ + 금액
      const tile = (lab, val, cls, spot) => h('div', { class: 'ps ' + (cls || ''), 'data-spot': spot || null }, [h('span', { class: 'ps-l' }, [lab]), h('b', { class: 'ps-v' }, val)]);
      const wonS = (pl.won >= 0 ? '+' : '−') + MT.fmt(Math.abs(Math.round(pl.won))) + '원';
      MT.put(pos, ...[
        tile(p.qty ? '보유' : '상태', [p.qty ? MT.fmt(p.qty) + '주' : p.cost ? '정리 완료' : '보유 없음']),
        p.qty ? tile('평단', [MT.fmt(p.avg) + '원'], 'ps-opt') : null,
        p.qty ? tile('지금가', [MT.fmt(sim.target().price) + '원'], 'ps-opt') : null,
        h('div', { class: 'ps ps-pl ' + (pl.pct > 0.005 ? 'up' : pl.pct < -0.005 ? 'dn' : 'flat'), 'data-spot': 'pl' }, [
          h('span', { class: 'ps-l' }, ['손익', h('span', { class: 'ps-sub' }, [' (세금·수수료 뺀 값)']), ' ', P.cb('pnl', '', '손익')]),
          h('b', { class: 'ps-v' }, [MT.arrow(pl.pct) + ' ' + MT.fmtPct(pl.pct), h('small', null, [' ' + wonS])]),
        ]),
        sim.resting().length ? tile('미체결', ['◆ ' + [['buy', '매수'], ['sell', '매도']].filter((x) => sim.resting(x[0]).length).map((x) => x[1] + ' ' + MT.fmt(sim.restQty(x[0])) + '주').join(' · ')], 'ps-rest') : null,
        el ? tile('진입 뒤', [el.replace('진입 뒤 ', '')], 'ps-time', 'elapsed') : null,
      ].filter(Boolean));
    }
    function renderStrip() {} // 요약 줄 없음 (실제 HTS에 없는 표시)

    // 호가 줄 수: PC 3칸 배치에서는 화면 높이에 맞춰 줄인다(한 화면에 들어오게). 단 매도벽 줄은 늘 보이게.
    const wallPx = (sim.target().def.segs || []).map((g) => g.wall && (g.wall.price || null)).find(Boolean);
    function bookRows() {
      const base = watchKeys.length ? 8 : 10;
      if (box.clientWidth < 1060) return base;
      let n = Math.max(5, Math.min(base, Math.floor((window.innerHeight - (ob ? 526 : 486) - (cards.hidden ? 0 : cards.offsetHeight + 8)) / 48)));
      if (wallPx) { let p = sim.target().price, k = 1; while (p < wallPx && k <= 10) { p = MT.upTicks(p, 1); k++; } n = Math.max(n, Math.min(base, k)); }
      return n;
    }
    function render() {
      const ck = MT.simClock(spec, sim.t);
      top.querySelector('.sim-clock').textContent = ((ck.name || (ck.day ? '다음 날' : '')) + ' ' + ck.str).trim();
      cards.innerHTML = '';
      for (const k in sim.stocks) if (sim.stocks[k].def.display === 'summary') MT.put(cards, P.card(sim.stocks[k], k, mode !== 'practice'));
      cards.hidden = !cards.childNodes.length;
      const n = bookRows();
      const hints = mode === 'guide';
      watchKeys.forEach((k) => P.book(bookEls[k], sim.stocks[k], { role: sim.stocks[k].def.role || '보기', n: n, hints: hints, key: k }));
      P.book(bookEls[tKey], sim.target(), { role: sim.target().def.role || '주문', trade: true, ob: ob, mate: watchKeys.length ? bookEls[watchKeys[0]] : null, n: n, hints: hints, key: tKey });
      renderStrip(); P.trades(trades, sim, sim.target()); P.prog(prog, sim.target(), sim); P.chart(chart, sim, sim.target()); renderPos();
      if (marksNow) placeMarks(); // 다시 그려도 표시 유지
      if (!scen.judge) {
        const has = sim.pos.qty > 0;
        acts.querySelectorAll('[data-k=sellHalf],[data-k=sellAll]').forEach((b) => { b.disabled = !has; });
      }
    }

    // ---------- 진행 ----------
    function loop() {
      const now = performance.now(); const dt = Math.min(0.5, (now - last) / 1000); last = now;
      if (ended) return;
      if (!paused && guideOn < 0 && !calcOn) {
        acc += dt * speed;
        let stepped = false;
        while (acc >= MT.Sim.DT && !sim.done) {
          acc -= MT.Sim.DT; sim.step(); sim.checkRest().forEach(restFill); stepped = true;
          if (sim.expired) { note('info', '어제 걸어 둔 주문 ' + sim.expired + '건은 장이 끝나 취소되었습니다'); sim.expired = 0; }
          const ev = comment(); if (ev.length) { feedLog.push(...ev); addFeed(ev); if (MT.sound && ev.some((x) => /VI 발동/.test(x.text))) MT.sound.play('vi'); }
          if (mode === 'guide') { const gi = MT.dueGuide(sim, built.guides, fired); if (gi >= 0) { render(); openGuide(gi); stepped = false; break; } }
          else if (mode === 'hint') { const gi = MT.dueGuide(sim, built.guides, fired); if (gi >= 0) { fired[gi] = true; hintGi = gi; lastHintGi = gi; const hb = top.querySelector('[data-act=hint]'); if (hb) hb.classList.add('on'); } }
          if (scen.judge && built.checks.judgeBy && sim.t >= built.checks.judgeBy + 8 && sim.log.some((e) => e.type === 'judge')) { sim.done = true; }
        }
        if (stepped) dirty = true;
        if (dirty && now - lastDraw >= 100) { render(); dirty = false; lastDraw = now; } // 빠른 배속에서도 초당 10번까지만 다시 그림
        if (sim.done) return finish(false);
      }
      timer = requestAnimationFrame(loop);
    }
    function onKey(e) {
      if (ended || e.target.tagName === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (k === ' ') { e.preventDefault(); if (guideOn < 0) { if (!calcOn && dock.hidden) setPause(!paused); } else if (!gWait()) closeGuide(); } // 힌트 칸이 열려 있으면 그대로 멈춤
      else if (k === 'b') act('buy', split ? bookOpt() : buyOpts ? buyOpts[buyOpts.length - 1] : null); // 나눠 사는 훈련은 지금 고른 차수 · 마지막 = 작은 비중 (단추가 하나면 그것)
      else if (k === 'h') act('sellHalf');
      else if (k === 's') act('sellAll');
    }
    document.addEventListener('keydown', onKey);

    function finish(quit) {
      if (ended) return; ended = true; cancelAnimationFrame(timer); closeGuide(); box.querySelectorAll('.calc-pop').forEach((x) => x.remove()); ro.disconnect();
      document.removeEventListener('keydown', onKey); if (ob) ob.stop();
      const left = sim.resting().length;
      const res = MT.scoreRun(sim, built.checks, { startPosition: spec.startPosition });
      // 하루 실전 등 다른 과정이 결과를 받아 자기 화면을 그린다 (기록도 그쪽에서)
      if (opt.onFinish) { opt.onFinish({ res: res, pnl: sim.pnl(), part: MT.boughtShare(sim), share: split ? Math.min(1, sim.pos.cost / total) : MT.boughtShare(sim), // 1차만 샀거나 일부만 체결됐으면 그만큼만 하루 손익에
         bought: sim.log.some((e) => e.type === 'buy'), quit: quit, built: built, seed: seed, hints: hintsUsed, feed: feedLog.slice(), log: sim.log.slice() }); return; }
      if (!quit) {
        MT.addResult({ id: scen.id, v: built.variantName, mode: mode, score: res.score, react: res.react, pnl: +sim.pnl().pct.toFixed(2), at: Date.now() });
        MT.markStudy();
      }
      const pl = sim.pnl();
      const cases = (MT.cases || []).filter((c) => c.sim && c.sim[0] === scen.id);
      const card = h('div', { class: 'result' }, [
        h('div', { class: 'r-score ' + (res.score >= 80 ? 'good' : res.score >= 50 ? 'mid' : 'bad') }, [quit ? '중단' : res.score + '점']),
        h('div', { class: 'r-var' }, ['이번 상황: ', h('b', null, [built.variantName]), ' · ', mode === 'guide' ? '가이드 모드' : '실전 연습 모드']),
        sim.pos.cost ? h('div', { class: 'r-pnl ' + (pl.pct >= 0 ? 'up' : 'dn') }, ['가상 손익 ' + MT.arrow(pl.pct) + MT.fmtPct(pl.pct) + ' (세금·수수료 0.22% 뺌)']) : null,
        left ? h('p', { class: 'muted small' }, ['체결되지 않고 끝난 주문 ' + left + '건 — 점수와는 상관없지만, 실전에서는 나가기 전에 미체결을 모두 거둡니다.']) : null,
        MT.curriculum && MT.curriculum.nextCard ? MT.curriculum.nextCard() : null,
        mode === 'guide' ? h('div', { class: 'r-next' }, [
          h('b', null, ['이제 가이드 없이 직접 해 보십시오']),
          h('p', null, ['방금과 똑같은 시세가 흐릅니다. 멈춤·설명 없이 스스로 신호를 보고 누릅니다.']),
          h('button', { class: 'btn big', onclick: () => opt.onAgain({ mode: 'practice', seed: seed, variant: built.variantName }) }, ['▶ 같은 상황 직접 해 보기']),
          rep ? null : h('button', { class: 'btn ghost', onclick: () => opt.onAgain({ mode: 'practice', variant: built.variantName }) }, ['같은 종류, 가격만 다른 상황으로']),
        ]) : null,
        rep && !quit ? rep.compare(h, scen.replay, res, sim) : null,
        h('ul', { class: 'r-items' }, res.items.map((it) => h('li', { class: it.mark === '✓' ? 'ok' : it.mark === '✗' ? 'no' : 'mid' }, [h('b', null, [it.mark + ' ']), it.text]))),
        MT.psychCard ? MT.psychCard(h, scen.id, built.variantName, { cls: 'r-psych', open: mode !== 'guide' }) : null,
        h('details', { class: 'r-review', open: mode !== 'guide' }, [
          h('summary', null, ['복기: 무슨 일이 있었나 (' + feedLog.length + '개)']),
          h('ol', { class: 'feed' }, feedLog.map((e) => feedItem(spec, e))),
        ]),
        cases.length ? h('p', { class: 'r-cases' }, ['책의 사례로 더 보기: '].concat(cases.map((c) => h('a', { href: '#cases/' + c.id }, [c.title])))) : null,
        h('div', { class: 'r-btns' }, [
          rep ? null : h('button', { class: 'btn', onclick: () => opt.onAgain({ mode: mode }) }, ['새 상황으로 다시']),
          h('button', { class: 'btn ghost', onclick: () => opt.onAgain({ mode: mode, seed: seed, variant: built.variantName }) }, ['같은 상황 다시']),
          h('button', { class: 'btn ghost', onclick: () => opt.onAgain({ mode: mode === 'guide' ? 'practice' : 'guide' }) }, [mode === 'guide' ? '실전 연습 모드로' : '가이드 모드로']),
          h('button', { class: 'btn ghost', onclick: opt.onExit }, [rep ? '사례 설명' : opt.exitText || '훈련 목록']),
        ]),
      ]);
      MT.put(box, h('div', { class: 'result-wrap' }, [card]));
      card.scrollIntoView({ block: 'nearest' });
    }

    render();
    if (opt.showIntro !== false) {
      paused = true;
      const intro = h('div', { class: 'result-wrap' }, [h('div', { class: 'result intro' }, [
        h('h3', null, [scen.title + ' (' + scen.chapter + ')']),
        opt.caseTitle ? h('p', { class: 'i-case' }, ['책 사례: ' + opt.caseTitle]) : null,
        h('p', { class: 'i-scene' }, [MT.sceneOf ? MT.sceneOf(scen, built) : scen.scene]),
        MT.marketFit && MT.marketFit(scen.id) ? h('p', { class: 'i-fit' }, [h('span', { class: 'g-lab' }, ['맞는 장세']), MT.marketFit(scen.id)]) : null,
        vr.notes.length ? h('p', { class: 'i-vary' }, [h('span', { class: 'g-lab' }, ['수치 변동 ' + (MT.varyLevels.find((x) => x[0] === varyLv) || [])[1]]), vr.notes[0]]) : null,
        h('p', null, [scen.summary]),
        (MT.pickStory || {})[scen.id] ? h('div', { class: 'i-box i-pick' }, [h('b', null, ['이 종목은 이렇게 골랐습니다']),
          h('ol', { class: 'pick-steps' }, MT.pickStory[scen.id].map((p) => h('li', null, [h('span', { class: 'pk-t' }, [p[0]]), h('div', null, [h('b', null, [p[1]]), h('p', null, [p[2]])])])))]) : null,
        (MT.thinkFlow || {})[scen.id] ? h('div', { class: 'i-box i-think' }, [h('b', null, ['이렇게 생각합니다 (순서대로 묻기)']), thinkList(scen.id)]) : null,
        h('details', { class: 'i-box' }, [h('summary', null, ['화면 배치 · 볼 것']), h('p', null, [scen.layout]), h('ul', null, scen.watch.map((w) => h('li', null, [h('b', null, [w[0]]), ' — ' + w[1]])))]),
        h('p', { class: 'muted' }, [mode === 'guide' ? '가이드 모드: 중요한 순간마다 화면이 멈추고 상황·볼 곳·해설·할 일을 알려 줍니다. "실시간 해설" 칸에 화면 변화와 그 뜻이 계속 적힙니다.' : '실전 연습 모드: 멈추지 않고 해설도 없습니다. 끝나면 복기에서 무슨 일이 있었는지 보여 줍니다. 상황(성공·함정)은 매번 바뀝니다.']),
        h('p', { class: 'muted small' }, ['PC 단축키: B 매수 · H 절반 매도 · S 전량 매도 · 스페이스 멈춤']),
        MT.speedPicker(speed, (v) => { speed = v; top.querySelector('.speed').value = String(v); }),
        h('button', { class: 'btn', onclick: () => { intro.remove(); paused = false; last = performance.now(); } }, ['시작 ▶']),
      ])]);
      MT.put(box, intro);
    }
    last = performance.now();
    timer = requestAnimationFrame(loop);
    return function cleanup() { ended = true; box.classList.remove('sim-real'); if (ob) ob.stop(); dimOthers(null); if (strip2) strip2.remove(); if (hand) hand.remove(); ro.disconnect(); window.removeEventListener('resize', onWin); window.removeEventListener('scroll', onScroll); cancelAnimationFrame(timer); document.removeEventListener('keydown', onKey); };
  };
})(typeof window !== 'undefined' ? window : globalThis);
