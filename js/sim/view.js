/* 훈련 화면: 가상 호가창·체결창·프로그램·차트를 그리고, 가이드 말풍선과 버튼을 다룬다. */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);

  function clockStr(spec, t) {
    const [H, M, S] = spec.clockStart.split(':').map(Number);
    let s = H * 3600 + M * 60 + S + Math.floor(t * (spec.clockScale || 1));
    const hh = Math.floor(s / 3600); s -= hh * 3600; const mm = Math.floor(s / 60); const ss = s - mm * 60;
    return [hh, mm, ss].map((x) => String(x).padStart(2, '0')).join(':');
  }
  const BTN = { buy: '매수', sellHalf: '절반 매도', sellAll: '전량 매도' };

  MT.trainView = function (box, scenId, opt) {
    const scen = MT.scenarioById(scenId);
    const mode = opt.mode || 'guide';
    const seed = opt.seed || (Date.now() % 1e9);
    const built = scen.build(seed, opt.variant);
    const spec = built.spec;
    const sim = new MT.Sim(spec, seed);
    const fired = {};
    let speed = opt.speed || 1, paused = false, guideOn = -1, timer = null, acc = 0, last = performance.now(), ended = false;
    const narrow = () => box.clientWidth < 720;

    // ---------- 뼈대 ----------
    box.innerHTML = '';
    const top = h('div', { class: 'sim-top' }, [
      h('div', { class: 'sim-title' }, [h('b', null, [scen.title]), h('span', { class: 'badge ' + (mode === 'guide' ? 'b-guide' : 'b-practice') }, [mode === 'guide' ? '가이드 모드' : '실전 연습 모드'])]),
      h('div', { class: 'sim-clock', 'data-panel': 'clock' }, ['--:--:--']),
      h('div', { class: 'sim-ctrl' }, [
        h('button', { class: 'btn small', 'data-act': 'pause', 'aria-label': '일시정지' }, ['⏸ 멈춤']),
        h('select', { class: 'speed', 'aria-label': '속도' }, [0.5, 1, 2].map((x) => h('option', { value: x, selected: x === speed }, ['×' + x]))),
        h('button', { class: 'btn small ghost', 'data-act': 'quit' }, ['그만']),
      ]),
    ]);
    const cards = h('div', { class: 'sim-cards' });
    const strip = h('div', { class: 'sim-strip', 'aria-live': 'off' });
    const book = h('section', { class: 'panel p-book', 'data-panel': 'book' });
    const chart = h('section', { class: 'panel p-chart', 'data-panel': 'chart' }, [h('div', { class: 'p-h' }, ['가격 흐름']), h('canvas', { height: 120 })]);
    const prog = h('section', { class: 'panel p-prog', 'data-panel': 'prog' });
    const trades = h('section', { class: 'panel p-trades', 'data-panel': 'trades' });
    const pos = h('div', { class: 'sim-pos', 'data-panel': 'pos' });
    const acts = h('div', { class: 'sim-acts' });
    const guide = h('div', { class: 'guide', hidden: true });
    box.append(top, cards, strip, h('div', { class: 'sim-grid' }, [book, h('div', { class: 'sim-side' }, [chart, prog, trades])]), pos, acts, guide);

    // 버튼
    function addBtn(key, label, cls, fn) { const b = h('button', { class: 'btn ' + cls, 'data-k': key, onclick: fn }, [label]); acts.append(b); return b; }
    if (scen.judge) {
      addBtn('real', '진성 (진짜 매수세)', 'buy', () => act('real'));
      addBtn('fake', '허수 (가짜 받침)', 'sell', () => act('fake'));
    } else {
      if (scen.buyOptions) scen.buyOptions.forEach((o) => addBtn('buy:' + o.key, o.label, 'buy', () => act('buy', o)));
      else addBtn('buy', '매수', 'buy', () => act('buy'));
      addBtn('sellHalf', '절반 매도', 'half', () => act('sellHalf'));
      addBtn('sellAll', '전량 매도', 'sell', () => act('sellAll'));
    }
    top.querySelector('[data-act=pause]').onclick = () => { if (guideOn < 0) setPause(!paused); };
    top.querySelector('.speed').onchange = (e) => { speed = Number(e.target.value); };
    top.querySelector('[data-act=quit]').onclick = () => finish(true);

    function setPause(p) { paused = p; top.querySelector('[data-act=pause]').textContent = p ? '▶ 계속' : '⏸ 멈춤'; }
    function flash(text, cls) {
      const f = h('div', { class: 'flash ' + (cls || '') }, [text]);
      box.append(f); setTimeout(() => f.remove(), 1400);
    }

    // ---------- 행동 ----------
    function act(type, o) {
      if (ended) return;
      if (guideOn >= 0) {
        const g = built.guides[guideOn];
        const want = g.wait;
        if (!want) return;
        const ok = type === want || (want === 'buy' && type === 'buy' && (!scen.buyOptions || (o && o.key === 'small')));
        if (!ok) { flash('가이드가 가리키는 버튼을 눌러 보십시오', 'warn'); return; }
      }
      if (type === 'real' || type === 'fake') {
        if (sim.log.some((e) => e.type === 'judge')) return;
        sim.mark('judge', { choice: type });
        flash(type === 'real' ? '진성으로 판단' : '허수로 판단');
        acts.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        speed = Math.max(speed, 2);
      } else if (type === 'buy') {
        const e = sim.buy(o ? o.won : null, o ? o.key : null);
        if (!e) flash(sim.target().status === 'locked' ? '상한가 잠김 — 살 수 없습니다 (이미 늦음)' : '지금은 체결되지 않습니다 (VI 단일가)', 'warn');
        else flash('매수 ' + MT.fmt(e.qty) + '주 @' + MT.fmt(e.price), 'buy');
      } else {
        const e = sim.sell(type === 'sellAll' ? 1 : 0.5, type);
        if (!e) flash('팔 물량이 없습니다', 'warn');
        else flash((type === 'sellAll' ? '전량' : '절반') + ' 매도 @' + MT.fmt(e.price) + ' (' + MT.fmtPct(e.ret) + ')', 'sell');
      }
      if (guideOn >= 0) closeGuide();
      render();
    }

    // ---------- 가이드 ----------
    function openGuide(i) {
      guideOn = i; fired[i] = true;
      const g = built.guides[i];
      box.querySelectorAll('.hl').forEach((x) => x.classList.remove('hl'));
      const tgt = g.target === 'lead' ? cards.firstChild : box.querySelector('[data-panel="' + g.target + '"]');
      if (tgt) { tgt.classList.add('hl'); if (narrow()) tgt.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      let btn = null;
      if (g.wait) {
        const key = g.wait === 'buy' && scen.buyOptions ? 'buy:small' : g.wait;
        btn = acts.querySelector('[data-k="' + key + '"]');
        if (btn) btn.classList.add('hl-btn');
      }
      guide.innerHTML = '';
      guide.append(h('p', null, [g.text]));
      if (g.wait) guide.append(h('p', { class: 'g-wait' }, ['▶ 아래 [' + (btn ? btn.textContent : BTN[g.wait]) + '] 버튼을 누르십시오']));
      else guide.append(h('button', { class: 'btn small', onclick: closeGuide }, ['알겠습니다, 계속 ▶']));
      guide.hidden = false;
    }
    function closeGuide() {
      guideOn = -1; guide.hidden = true;
      box.querySelectorAll('.hl, .hl-btn').forEach((x) => x.classList.remove('hl', 'hl-btn'));
    }

    // ---------- 그리기 ----------
    function summaryCard(s) {
      const pct = s.pctNow();
      let st = '';
      if (s.status === 'locked') st = '상한가 잠김 · 매수잔량 ' + MT.eok((s.book.lockedQty || 0) * s.limit);
      else if (s.status === 'vi') st = 'VI 발동 (단일가)';
      else if (s.status) st = s.status;
      return h('div', { class: 'scard' + (s.status === 'locked' ? ' locked' : '') + (s.status === '상풀림' ? ' broken' : '') }, [
        h('div', { class: 'sc-name' }, [s.def.name]),
        h('div', { class: 'sc-px ' + (pct >= 0 ? 'up' : 'dn') }, [MT.fmt(s.price) + ' ', h('span', null, [MT.arrow(pct) + MT.fmtPct(pct)])]),
        h('div', { class: 'sc-st' }, [st || ' ']),
      ]);
    }
    function renderCards() {
      cards.innerHTML = '';
      for (const k in sim.stocks) { const s = sim.stocks[k]; if (s.def.display === 'summary') cards.append(summaryCard(s)); }
      cards.hidden = !cards.childNodes.length;
    }
    function renderBook() {
      const s = sim.target();
      const n = narrow() ? 5 : 10;
      const asks = s.book.asks.slice(0, n).reverse();
      const bids = s.book.bids.slice(0, n);
      const max = Math.max(1, ...asks.map((x) => x.qty), ...bids.map((x) => x.qty));
      const sums = s.sums();
      const wallPx = s.curSeg && s.curSeg.wall ? (s.curSeg.wall.price || MT.roundTick(s.prev * (1 + s.curSeg.wall.pct / 100))) : null;
      const rows = [];
      const row = (side, x) => {
        const p = MT.pct(x.price, s.prev);
        const bar = Math.round(x.qty / max * 100);
        const isCur = x.price === s.price;
        return h('div', { class: 'br ' + side + (isCur ? ' cur' : '') + (x.price === wallPx ? ' wall' : '') + (x.price === s.limit ? ' lim' : '') }, [
          h('span', { class: 'q a' }, side === 'ask' ? [h('i', { style: 'width:' + bar + '%' }), MT.fmt(x.qty)] : ['']),
          h('span', { class: 'px ' + (p >= 0 ? 'up' : 'dn') }, [MT.fmt(x.price), h('small', null, [MT.fmtPct(p, 1)])]),
          h('span', { class: 'q b' }, side === 'bid' ? [h('i', { style: 'width:' + bar + '%' }), MT.fmt(x.qty)] : ['']),
        ]);
      };
      if (!asks.length) rows.push(h('div', { class: 'br empty' }, [s.status === 'locked' ? '매도 잔량 없음 (상한가)' : '']));
      asks.forEach((x) => rows.push(row('ask', x)));
      if (s.status === 'vi') rows.push(h('div', { class: 'br vi' }, ['VI 발동 · 2분 단일가 (체결 멈춤)']));
      bids.forEach((x) => rows.push(row('bid', x)));
      const ratio = sums.bid ? (sums.ask / sums.bid) : 0;
      const pct = s.pctNow();
      book.innerHTML = '';
      book.append(
        h('div', { class: 'p-h' }, [h('b', null, [s.def.name]), ' ', h('span', { class: pct >= 0 ? 'up' : 'dn' }, [MT.fmt(s.price) + ' ' + MT.arrow(pct) + MT.fmtPct(pct)])]),
        h('div', { class: 'bk-head' }, [h('span', null, ['매도잔량']), h('span', null, ['호가 (등락)']), h('span', null, ['매수잔량'])]),
        h('div', { class: 'bk' }, rows),
        h('div', { class: 'bk-foot' }, [
          h('span', null, ['총매도 ' + MT.fmt(sums.ask)]),
          h('span', { class: ratio >= 2 && ratio <= 3.2 ? 'good' : '' }, ['비율 ' + (ratio ? ratio.toFixed(1) + ' : 1' : '-')]),
          h('span', null, ['총매수 ' + MT.fmt(sums.bid)]),
        ]),
        h('div', { class: 'bk-foot2' }, ['매수 1~5호가 합계 ' + MT.eok(sums.bid5Won) + ' → 안전 한도 ' + MT.eok(sums.bid5Won * 0.3) + '~' + MT.eok(sums.bid5Won * 0.5)]),
      );
    }
    function renderTrades() {
      const s = sim.target();
      const list = s.trades.slice(-9).reverse();
      const gap = sim.t - s.lastTradeT;
      trades.innerHTML = '';
      trades.append(h('div', { class: 'p-h' }, ['체결 ', h('small', { class: gap > 2 ? 'dn' : '' }, [gap > 2 ? '· ' + gap.toFixed(0) + '초째 체결 없음' : '· 최근 5초 매수체결 ' + s.recentBuys(sim.t, 5) + '건'])]));
      const ul = h('div', { class: 'tl' });
      list.forEach((x) => ul.append(h('div', { class: 'tr ' + (x.buy ? 'up' : 'dn') }, [
        h('span', null, [clockStr(spec, x.t).slice(3)]), h('span', null, [MT.fmt(x.price)]), h('span', null, [(x.buy ? '▲ ' : '▼ ') + MT.fmt(x.qty)]),
      ])));
      if (!list.length) ul.append(h('div', { class: 'tr' }, ['체결 없음']));
      trades.append(ul);
    }
    function renderProg() {
      const s = sim.target();
      const hs = s.hist;
      const prev5 = hs.length > 5 ? hs[hs.length - 6].prog : s.def.progStart || 0;
      const d5 = s.progCum - prev5;
      const val = s.value / 1e8;
      const ratio = val ? s.progCum / val * 100 : 0;
      prog.innerHTML = '';
      prog.append(
        h('div', { class: 'p-h' }, ['프로그램 순매수 ', h('small', null, ['[0778]'])]),
        h('div', { class: 'pg-big ' + (s.progCum >= 0 ? 'up' : 'dn') }, [(s.progCum >= 0 ? '+' : '') + s.progCum.toFixed(1) + '억']),
        h('div', { class: 'pg-row' }, [h('span', { class: d5 >= 0 ? 'up' : 'dn' }, ['최근 5초 ' + MT.arrow(d5) + ' ' + (d5 >= 0 ? '+' : '') + d5.toFixed(1) + '억']), h('span', null, ['거래대금 대비 ' + ratio.toFixed(1) + '%'])]),
      );
    }
    function renderChart() {
      const cv = chart.querySelector('canvas');
      const w = chart.clientWidth - 16; if (w <= 0) return;
      if (cv.width !== w * 2) { cv.width = w * 2; cv.height = 240; cv.style.width = w + 'px'; cv.style.height = '120px'; }
      const c = cv.getContext('2d'); const s = sim.target();
      const hs = s.hist.slice(-120); if (hs.length < 2) return;
      const lines = [];
      const wall = s.def.segs.find((x) => x.wall); if (wall) lines.push([wall.wall.price || MT.roundTick(s.prev * (1 + wall.wall.pct / 100)), '#c77d00', '벽']);
      if (s.def.openPx) lines.push([s.openPx, '#666', '시가']);
      let lo = Math.min(...hs.map((x) => x.p)), hi = Math.max(...hs.map((x) => x.p));
      lines.forEach((l) => { lo = Math.min(lo, l[0]); hi = Math.max(hi, l[0]); });
      if (hi === lo) { hi += MT.tickSize(hi); lo -= MT.tickSize(lo); }
      const Y = (p) => 220 - (p - lo) / (hi - lo) * 200; const X = (i) => 8 + i / (hs.length - 1) * (cv.width - 70);
      c.clearRect(0, 0, cv.width, cv.height); c.font = '22px sans-serif';
      lines.forEach(([p, col, lab]) => { c.strokeStyle = col; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(0, Y(p)); c.lineTo(cv.width - 60, Y(p)); c.stroke(); c.setLineDash([]); c.fillStyle = col; c.fillText(lab, cv.width - 56, Y(p) + 7); });
      const up = s.price >= s.prev;
      c.strokeStyle = up ? '#d42a2a' : '#1f5fd1'; c.lineWidth = 3; c.beginPath();
      hs.forEach((x, i) => (i ? c.lineTo(X(i), Y(x.p)) : c.moveTo(X(i), Y(x.p)))); c.stroke();
    }
    function renderPos() {
      const p = sim.pos, pl = sim.pnl();
      pos.innerHTML = '';
      if (scen.judge) { pos.append(h('span', null, ['진짜 매수세인지 가짜 받침인지 골라 보십시오. 고른 뒤 결과가 이어서 나옵니다.'])); return; }
      if (!p.qty && !p.cost) { pos.append(h('span', null, ['보유 없음 · 가상 계좌 (실제 돈 아님)'])); return; }
      const first = sim.log.find((e) => e.type === 'buy');
      pos.append(
        h('span', null, ['보유 ' + MT.fmt(p.qty) + '주']),
        h('span', null, ['평단 ' + MT.fmt(p.avg)]),
        h('span', { class: pl.pct >= 0 ? 'up' : 'dn' }, ['손익 ' + MT.arrow(pl.pct) + MT.fmtPct(pl.pct)]),
        first ? h('span', null, ['진입 뒤 ' + Math.round((sim.t - first.t) * (spec.clockScale || 1)) + '초']) : null,
      );
    }
    function renderStrip() {
      const s = sim.target();
      const hs = s.hist;
      const prev5 = hs.length > 5 ? hs[hs.length - 6].prog : s.def.progStart || 0;
      const d5 = s.progCum - prev5;
      const gap = sim.t - s.lastTradeT;
      const nb = s.recentBuys(sim.t, 5);
      strip.innerHTML = '';
      strip.append(
        h('span', { class: d5 >= 0 ? 'up' : 'dn' }, ['프로그램 ' + MT.arrow(d5) + ' ' + (d5 >= 0 ? '+' : '') + d5.toFixed(1) + '억/5초']),
        h('span', { class: gap > 2 ? 'dn' : 'up' }, [gap > 2 ? '체결 ' + gap.toFixed(0) + '초째 끊김' : '매수체결 ' + nb + '건/5초']),
      );
    }
    function render() {
      top.querySelector('.sim-clock').textContent = clockStr(spec, sim.t);
      renderCards(); renderStrip(); renderBook(); renderTrades(); renderProg(); renderChart(); renderPos();
      if (!scen.judge) {
        const has = sim.pos.qty > 0;
        acts.querySelectorAll('[data-k=sellHalf],[data-k=sellAll]').forEach((b) => { b.disabled = !has; });
      }
    }

    // ---------- 진행 ----------
    function loop() {
      const now = performance.now(); const dt = Math.min(0.5, (now - last) / 1000); last = now;
      if (ended) return;
      if (!paused && guideOn < 0) {
        acc += dt * speed;
        let stepped = false;
        while (acc >= MT.Sim.DT && !sim.done) {
          acc -= MT.Sim.DT; sim.step(); stepped = true;
          if (mode === 'guide') { const gi = MT.dueGuide(sim, built.guides, fired); if (gi >= 0) { openGuide(gi); break; } }
          if (scen.judge && built.checks.judgeBy && sim.t >= built.checks.judgeBy + 8 && sim.log.some((e) => e.type === 'judge')) { sim.done = true; }
        }
        if (stepped) render();
        if (sim.done) return finish(false);
      }
      timer = requestAnimationFrame(loop);
    }
    function onKey(e) {
      if (ended || e.target.tagName === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (k === ' ') { e.preventDefault(); if (guideOn < 0) setPause(!paused); else if (!built.guides[guideOn].wait) closeGuide(); }
      else if (k === 'b') act('buy', scen.buyOptions ? scen.buyOptions[1] : null);
      else if (k === 'h') act('sellHalf');
      else if (k === 's') act('sellAll');
    }
    document.addEventListener('keydown', onKey);

    function finish(quit) {
      if (ended) return; ended = true; cancelAnimationFrame(timer); closeGuide();
      document.removeEventListener('keydown', onKey);
      const res = MT.scoreRun(sim, built.checks, { startPosition: spec.startPosition });
      if (!quit) {
        MT.addResult({ id: scen.id, v: built.variantName, mode: mode, score: res.score, react: res.react, pnl: +sim.pnl().pct.toFixed(2), at: Date.now() });
        MT.markStudy();
      }
      const pl = sim.pnl();
      const card = h('div', { class: 'result' }, [
        h('div', { class: 'r-score ' + (res.score >= 80 ? 'good' : res.score >= 50 ? 'mid' : 'bad') }, [quit ? '중단' : res.score + '점']),
        h('div', { class: 'r-var' }, ['이번 상황: ', h('b', null, [built.variantName]), ' · ', mode === 'guide' ? '가이드 모드' : '실전 연습 모드']),
        sim.pos.cost ? h('div', { class: 'r-pnl ' + (pl.pct >= 0 ? 'up' : 'dn') }, ['가상 손익 ' + MT.arrow(pl.pct) + MT.fmtPct(pl.pct) + ' (세금·수수료 0.22% 뺌)']) : null,
        h('ul', { class: 'r-items' }, res.items.map((it) => h('li', { class: it.mark === '✓' ? 'ok' : it.mark === '✗' ? 'no' : 'mid' }, [h('b', null, [it.mark + ' ']), it.text]))),
        h('div', { class: 'r-btns' }, [
          h('button', { class: 'btn', onclick: () => opt.onAgain({ mode: mode }) }, ['새 상황으로 다시']),
          h('button', { class: 'btn ghost', onclick: () => opt.onAgain({ mode: mode, seed: seed, variant: built.variantName }) }, ['같은 상황 다시']),
          h('button', { class: 'btn ghost', onclick: () => opt.onAgain({ mode: mode === 'guide' ? 'practice' : 'guide' }) }, [mode === 'guide' ? '실전 연습 모드로' : '가이드 모드로']),
          h('button', { class: 'btn ghost', onclick: opt.onExit }, ['훈련 목록']),
        ]),
      ]);
      box.append(h('div', { class: 'result-wrap' }, [card]));
      card.scrollIntoView({ block: 'nearest' });
    }

    render();
    if (opt.showIntro !== false) {
      paused = true;
      const intro = h('div', { class: 'result-wrap' }, [h('div', { class: 'result intro' }, [
        h('h3', null, [scen.title + ' (' + scen.chapter + ')']),
        h('p', null, [scen.summary]),
        h('p', { class: 'muted' }, ['눈여겨볼 곳: ' + scen.watch.join(' · ')]),
        h('p', { class: 'muted' }, [mode === 'guide' ? '가이드 모드: 중요한 순간마다 멈추고 어디를 볼지 알려 줍니다.' : '실전 연습 모드: 멈추지 않습니다. 직접 보고 판단하십시오. 매번 상황(성공·함정)이 바뀝니다.']),
        h('p', { class: 'muted small' }, ['PC 단축키: B 매수 · H 절반 매도 · S 전량 매도 · 스페이스 멈춤']),
        h('button', { class: 'btn', onclick: () => { intro.remove(); paused = false; last = performance.now(); } }, ['시작 ▶']),
      ])]);
      box.append(intro);
    }
    last = performance.now();
    timer = requestAnimationFrame(loop);
    return function cleanup() { ended = true; cancelAnimationFrame(timer); document.removeEventListener('keydown', onKey); };
  };
})(typeof window !== 'undefined' ? window : globalThis);
