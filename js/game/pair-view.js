/* 짝꿍매매 게임 — 화면: 메뉴(단계·오늘의 장·도감·기록) · 판 카드 · 실시간(실제 호가창 + 게임 표시) · 판 결과 · 하루 성적표 · 해설 다시 보기.
   주소: #train/game/pair · /play/<단계>/<today|free> · /day · /replay/<판> */
(function (root) {
  const MT = root.MT;
  const PG = MT.pairGame;
  const h = (...a) => MT.h(...a);
  const P = () => MT.simPanels;
  const BASE = '#train/game/pair';
  const wonS = (x) => (x > 0 ? '+' : x < 0 ? '−' : '') + MT.fmt(Math.abs(Math.round(x))) + '원';
  const manS = (x) => MT.fmt(Math.round(x / 1e4)) + '만';

  // ---------- 메뉴 ----------
  function menu(view) {
    const g = PG.load();
    const lvCards = PG.LEVELS.map((L) => {
      const open = L.n <= g.level;
      const done = g.todayDone[L.n] === PG.todaySeed(L.n);
      const b = g.best[L.n];
      return h('div', { class: 'card pg-lv' + (open ? '' : ' locked') }, [
        h('div', { class: 'c-top' }, [h('b', null, [(open ? '' : '🔒 ') + L.n + '단계 · ' + L.name]), h('span', { class: 'tag' }, [open ? '열림' : '잠김'])]),
        h('p', null, [L.desc]),
        h('p', { class: 'c-meta' }, [open ? (b ? '최고: 원칙 ' + b.avg + '점 · 콤보 🔥' + b.combo + ' · 손익 ' + MT.fmtPct(b.pct) : '아직 안 해 봤습니다') + ' · 통과한 날 ' + (g.cleared[L.n - 1] || 0) + '/' + PG.CLEAR_DAYS
          : (L.n - 1) + '단계에서 원칙 평균 80점 이상인 하루를 ' + PG.CLEAR_DAYS + '번 하면 열립니다 (' + (g.cleared[L.n - 2] || 0) + '/' + PG.CLEAR_DAYS + ')']),
        open ? h('div', { class: 'c-btns' }, [
          h('a', { class: 'btn', href: BASE + '/play/' + L.n + '/today' }, [done ? '오늘의 장 ✓ 다시' : '오늘의 장']),
          h('a', { class: 'btn ghost', href: BASE + '/play/' + L.n + '/free' }, ['자유 연습 (새 판)']),
        ]) : null,
      ]);
    });
    const cx = Object.keys(PG.KINDS).map((k) => {
      const c = g.codex[k] || {}, K = PG.KINDS[k];
      if (!c.seen) return h('div', { class: 'pg-cx locked' }, [h('b', null, ['?']), h('small', null, ['아직 못 만남'])]);
      return h('details', { class: 'pg-cx' + (c.star ? ' star' : '') }, [
        h('summary', null, [(c.star ? '★ ' : '☆ ') + K.name]),
        h('p', null, [h('b', null, ['신호 ']), K.sig]), h('p', null, [h('b', null, ['대응 ']), K.act]), h('p', { class: 'muted small' }, ['책 ' + K.src]),
      ]);
    });
    const seen = Object.keys(g.codex).filter((k) => g.codex[k].seen).length, stars = Object.keys(g.codex).filter((k) => g.codex[k].star).length;
    MT.put(view,
      h('div', { class: 'crumb' }, [((b) => h('a', { href: b.href }, ['← ' + b.text]))(MT.backTo(MT.courses.s, 'train'))]),
      h('h1', null, ['🎮 짝꿍 골든타임 챌린지']),
      h('p', { class: 'muted' }, ['오전 골든타임 하루 동안 짝꿍 신호 ' + PG.ROUNDS + '판. 화면은 실전 호가창 그대로, 가상 계좌 ' + manS(PG.ACCOUNT) + ' 원으로 버팁니다. 연습용 게임이며 실제 돈과 무관합니다.']),
      h('ol', { class: 'steps pg-how' }, [
        h('li', null, [h('b', null, ['판 카드']), ' — 장세·짝꿍 관계·2등주 위치를 보고 비중을 고르거나 패스 (장세표)']),
        h('li', null, [h('b', null, ['실시간']), ' — 1등주 상한가 잠김을 보고 2등주 매수, +1.5~2% 절반 익절, 상풀림·프로그램 ▼·5분이면 전량']),
        h('li', null, [h('b', null, ['주문']), ' — 배운 호가주문창 그대로입니다. 2등주 호가창의 오른쪽 분홍 칸 = 매수(현재가 위는 바로, 아래는 ◆로 걸기), 왼쪽 파란 칸 = 매도(현재가·아래는 바로, 위는 ◆로 걸기). 매도 수량 50%·100%와 더블/원클릭은 호가창 위에서 고릅니다.']),
        h('li', null, [h('b', null, ['점수']), ' — 손익이 아니라 원칙 점수로 단계가 오릅니다. 80점 이상이 이어지면 콤보 🔥']),
        h('li', null, [h('b', null, ['HTS 종료']), ' — 연속 손절 한도나 하루 손실 한도에 닿으면 그날은 끝 (책: 연속 2~3회 손절 · -2~-3%)']),
      ]),
      h('div', { class: 'cards' }, lvCards),
      MT.speedPicker ? MT.speedPicker(MT.simSpeed()) : null,
      h('h2', null, ['상황 도감 ' + seen + '/' + Object.keys(PG.KINDS).length + ' · ★ ' + stars]),
      h('p', { class: 'muted small' }, ['처음 만나면 열리고, 80점 이상으로 대응하면 ★. 눌러서 신호·대응·책 출처를 봅니다.']),
      h('div', { class: 'pg-codex' }, cx),
      g.days.length ? h('h2', null, ['최근 기록']) : null,
      g.days.length ? MT.sceneTable([
        { k: 'at', t: '날짜', num: true, fmt: (v) => new Date(v).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' }) },
        { k: 'lv', t: '단계', num: true, fmt: (v) => v + '단계' }, { k: 'n', t: '판', num: true }, { k: 'avg', t: '원칙', num: true, fmt: (v) => v + '점' },
        { k: 'pct', t: '손익', num: true, fmt: (v) => MT.fmtPct(v), cls: MT.upDn }, { k: 'bestCombo', t: '콤보', num: true, fmt: (v) => '🔥' + v },
        { k: 'res', t: '결과', nosort: true },
      ], g.days.slice().reverse().map((d) => Object.assign({}, d, { res: d.clear ? '✓ 통과' : d.over === 'done' ? '완주' : 'HTS 종료' })), { caption: '머리글을 누르면 정렬 (최근 30일)' }) : null,
    );
    return null;
  }

  // ---------- 한 판 (판 카드 → 실시간 → 결과) ----------
  function play(view, lv, daily) {
    const g = PG.load();
    if (lv > g.level) { location.hash = BASE; return null; }
    const st = PG.newDay(lv, daily);
    PG.last = st;
    const L = PG.LEVELS[lv - 1];
    let raf = null, tmr = null, dead = false, offLive = null;
    const hud = h('div', { class: 'pg-hud', role: 'status' });
    const stage = h('div', { class: 'pg-stage' });
    MT.put(view, h('div', { class: 'pg' }, [hud, stage]));
    function drawHud(extra) {
      const pct = (st.account / st.account0 - 1) * 100;
      const dots = st.rounds.map((r, i) => { const x = st.results[i]; return h('span', { class: 'pg-dot ' + (x ? (x.score >= 80 ? 'ok' : 'bad') : i === st.i ? 'now' : '') }, [x ? (x.score >= 80 ? '✓' : '✗') : i === st.i ? '●' : '○']); });
      hud.replaceChildren(...[
        h('span', { class: 'pg-lvb' }, ['Lv' + lv + ' ' + L.name + (daily ? ' · 오늘의 장' : '')]),
        h('span', { class: 'pg-acc ' + MT.upDn(pct) }, ['계좌 ' + manS(st.account) + ' (' + MT.fmtPct(pct) + ')']),
        h('span', { class: 'pg-dots', 'aria-label': '판 ' + (st.i + 1) + '/' + st.rounds.length }, dots),
        h('span', { class: 'pg-combo' + (st.combo >= 2 ? ' hot' : '') }, ['🔥' + st.combo]),
        h('span', { class: 'pg-stops', title: '연속 손절 (한도 ' + L.maxStops + ')' }, ['손절 ' + '■'.repeat(st.stops) + '□'.repeat(Math.max(0, L.maxStops - st.stops))]),
        L.hints ? h('span', { class: 'pg-hn' }, ['💡' + st.hintsLeft]) : null,
        extra || null,
      ].filter(Boolean));
    }
    function cardPhase() {
      if (dead) return;
      drawHud();
      const round = st.rounds[st.i], c = round.card;
      const clock = '09:' + String(5 + st.i * 7).padStart(2, '0');
      let left = L.cardSec, chosen = false;
      const timer = L.cardSec ? h('div', { class: 'pg-timer' }, [h('i', { style: 'width:100%' })]) : null;
      const choose = (k) => { if (chosen) return; chosen = true; clearInterval(tmr); livePhase(k); };
      const sizeTip = L.fx >= 1 && MT.tipBtn ? MT.tipBtn('장세표 — 강세·테마 확산(테마 3종목+ +10%, 합산 1,000억+): 적극 100% · 보합·순환매(500~1,000억): 표준 50~70%, 1·2등주만 · 급락·고갈(대장주도 300억 미만): 0~20% 또는 접음. 짝꿍 5유형: 계열사·형제 > 지주·자회사 > 본주·우선주(소액) > 밸류체인 > 뉴스·정책 테마. 2등주 매수 구간 +12~18%.') : null;
      stage.replaceChildren(h('div', { class: 'pg-card' }, [
        h('div', { class: 'pg-card-h' }, [h('b', null, ['판 ' + (st.i + 1) + ' · ' + clock]), ' 짝꿍 후보가 떴습니다', sizeTip]),
        timer,
        h('dl', { class: 'pg-facts' }, [
          h('dt', null, ['장세']), h('dd', null, [h('b', null, [c.market[0]]), ' — ' + c.market[1]]),
          h('dt', null, ['짝꿍']), h('dd', null, [c.lead + ' (' + c.leadSec + ', ' + MT.fmtPct(c.leadPct, 0) + ') ↔ ' + c.tgt + ' (' + c.tgtSec + ')', h('br'), h('b', null, [c.rel[0]]), L.fx >= 1 ? h('small', null, [' — ' + c.rel[1]]) : null]),
          h('dt', null, ['2등주 체급', MT.tipBtn ? MT.tipBtn(MT.bookDepthTip) : null]), h('dd', { class: c.cap < 900 || c.bidSum < 0.1 ? 'dn' : '' }, ['시총 ' + MT.fmt(c.cap) + '억 · 매수 1~5호가 합계 ' + PG.eokS(c.bidSum), c.px ? ' · ' + MT.fmt(c.px) + '원(1틱 ' + c.tickPct.toFixed(2) + '%)' : '', L.fx >= 2 ? h('small', null, [' (시총 900억+ · 넣을 금액 ≤ 합계의 30~50%)']) : null]),
          h('dt', null, ['2등주 지금']), h('dd', { class: c.tgtPct > 20 ? 'dn' : '' }, [MT.fmtPct(c.tgtPct, 1), L.fx >= 2 ? h('small', null, [' (매수 구간 +12~18%)']) : null]),
        ]),
        h('p', { class: 'pg-q' }, ['비중은? 주문은 처음 계좌 기준 고정 금액입니다 (비율 주문 금지). 들어가면 실시간 호가창으로 넘어갑니다.']),
        h('div', { class: 'pg-sizes' }, PG.SIZES.map((s) => h('button', { type: 'button', class: 'btn ' + (s.k === 'pass' ? 'ghost' : 'buy'), onclick: () => choose(s.k) }, [s.label, s.frac ? h('small', null, [' ' + manS(PG.betOf(s.k)) + ' 고정']) : null]))),
      ]));
      if (L.cardSec) {
        const t0 = Date.now();
        tmr = setInterval(() => { if (dead) return clearInterval(tmr); left = L.cardSec - (Date.now() - t0) / 1000; timer.firstChild.style.width = Math.max(0, left / L.cardSec * 100) + '%'; if (left <= 0) { clearInterval(tmr); MT.put(stage, h('p', { class: 'pg-toast bad' }, ['⏰ 시간 초과 — 패스로 처리'])); setTimeout(() => choose('pass'), 600); } }, 100);
      }
    }
    function livePhase(choice) {
      const round = st.rounds[st.i];
      if (choice === 'pass') return resultPhase(round, choice, null, 0);
      const sim = PG.makeSim(round);
      const spec = round.built.spec;
      const bet = PG.betOf(choice);
      const lead = sim.stocks.lead, tgt = sim.target();
      let soldAt = null, userFF = false, hints = 0, lastLock = false, fired = {}, acc = 0, last = performance.now(), lastDraw = 0, dirty = false;
      const lt = PG.lockTrack();
      const bLead = h('section', { class: 'panel p-book', 'data-panel': 'lead' });
      const bTgt = h('section', { class: 'panel p-book', 'data-panel': 'book' });
      const prog = h('section', { class: 'panel p-prog', 'data-panel': 'prog' });
      const gauge = h('div', { class: 'pg-gauge', hidden: L.fx < 1 });
      const alerts = h('div', { class: 'pg-alerts', 'aria-live': 'polite' });
      const pos = h('div', { class: 'sim-pos pg-pos', 'data-panel': 'pos' });
      const burst = h('div', { class: 'pg-burst', hidden: true, 'aria-hidden': 'true' });
      const clk = h('span', { class: 'pg-clk', 'data-panel': 'clock' });
      const ffBadge = h('span', { class: 'pg-ff', hidden: true }, ['⏩ 빨리 감는 중']);
      const btn = (k, label, cls, fn) => h('button', { type: 'button', class: 'btn ' + cls, 'data-k': k, onclick: fn }, [label]);
      const bBuy = btn('buy', '매수', 'buy', () => doAct('buy'));
      const bHalf = btn('half', '절반 매도', 'half', () => doAct('half'));
      const bAll = btn('all', '전량 매도', 'sell', () => doAct('all'));
      const bFF = btn('ff', '⏩', 'ghost pg-sbtn', () => { userFF = !userFF; bFF.classList.toggle('on', userFF); bFF.setAttribute('aria-pressed', userFF); });
      bFF.setAttribute('aria-label', '빨리 감기 (3배)');
      const bHint = st.hintsLeft ? btn('hint', '💡', 'ghost pg-sbtn', () => useHint()) : null;
      if (bHint) bHint.setAttribute('aria-label', '힌트 — 지금 볼 곳 (−10점)');
      const toast = h('div', { class: 'pg-toast', hidden: true, role: 'status' });
      // 주문 호가창 = HTS 호가주문창 방식 (js/sim/order-book.js): 수량 줄은 호가창 위, 주문은 양쪽 색칠된 끝 칸
      const fillText = (e) => say('◆ 걸어 둔 ' + (e.type === 'buy' ? '매수' : '매도') + ' 체결 ' + MT.fmt(e.qty) + '주 @' + MT.fmt(e.price) + (e.type === 'buy' ? '' : ' (' + MT.fmtPct(e.ret) + ')'), e.type === 'buy' ? 'buy' : 'sell');
      const onFill = (e) => { fillText(e); if (e.type === 'buy') sim.cancelSide('buy'); else if (!sim.pos.qty) soldAt = sim.t; }; // 한 판에 한 번만 산다
      const oneBuy = () => (sim.pos.cost ? '1이벤트 1타점 — 한 판에 한 번만 삽니다' : sim.resting('buy').length ? '매수 주문이 이미 걸려 있습니다 — ◆를 끌어 정정하거나 취소하십시오' : null);
      const ob = MT.orderBook({ el: bTgt, sim: sim, buyPick: h('span', { class: 'ob-g' }, [h('span', null, ['매수']), h('b', null, [manS(bet) + '원'])]),
        say: (t, c) => say(t, c || 'hint'), on: () => !dead && soldAt == null, redraw: () => draw(),
        buy: () => doAct('buy'), sell: (v) => doAct(v >= 1 ? 'all' : 'half'), restOpt: () => ({ won: bet }), canRest: (side) => (side === 'buy' ? oneBuy() : null), onRest: () => {}, onFill: onFill });
      const acts = h('div', { class: 'sim-acts pg-acts' }, [bBuy, bHalf, bAll, bFF, bHint].filter(Boolean));
      const left = h('div', { class: 'pg-left' }, [h('div', { class: 'pg-books-wrap' }, [h('div', { class: 'books n2' }, [ob.bar, bLead, bTgt]), burst])]);
      // 넓은 화면: 주문 단추를 두 호가창 바로 아래로 (모의 훈련과 같은 자리) · 좁은·낮은 화면은 맨 아래 고정
      const wideActs = () => window.innerWidth >= 800 && window.innerHeight > 520;
      const placeActs = () => { const want = wideActs() ? left : stage; if (acts.parentNode !== want) want.append(acts); };
      const spot = MT.spotlight ? MT.spotlight() : null; // 💡 힌트: 볼 곳 · 안내 · 주문 단추만 밝게 (튜토리얼 방식)
      stage.replaceChildren(
        h('div', { class: 'pg-live-top' }, [h('b', null, ['판 ' + (st.i + 1)]), ' 주문: ' + tgt.def.name + ' · ' + manS(bet) + '원', clk, ffBadge]),
        gauge,
        h('div', { class: 'pg-live-main' }, [
          left,
          h('div', { class: 'pg-side' }, [pos, alerts, prog]), // 넓은 화면: 오른쪽 열 (손익이 늘 보이게) · 좁은 화면: 호가창 아래
        ]),
        toast,
      );
      placeActs();
      if (offLive) offLive();
      window.addEventListener('resize', placeActs);
      offLive = () => { ob.stop(); window.removeEventListener('resize', placeActs); if (spot) spot.off(); };
      function say(t, cls) { toast.textContent = t; toast.className = 'pg-toast ' + (cls || ''); toast.hidden = false; clearTimeout(say.t); say.t = setTimeout(() => { toast.hidden = true; }, 1600); }
      function pop(t, cls) { if (L.fx < 2) return; burst.textContent = t; burst.className = 'pg-burst ' + cls; burst.hidden = false; clearTimeout(pop.t); pop.t = setTimeout(() => { burst.hidden = true; }, 1300); }
      function doAct(k) {
        if (soldAt != null) return;
        if (k === 'buy') {
          if (sim.pos.cost) return say(oneBuy(), 'warn');
          const e = sim.buy(bet); if (e) sim.cancelSide('buy');
          if (!e) return say(tgt.status === 'locked' ? '2등주가 상한가 — 살 수 없음' : '지금은 체결되지 않습니다', 'warn');
          say('매수 ' + MT.fmt(e.qty) + '주 @' + MT.fmt(e.price), 'buy');
        } else {
          if (!sim.pos.qty) return;
          const e = sim.sellNow(k === 'all' ? 1 : 0.5, k === 'all' ? 'sellAll' : 'sellHalf');
          if (e) say((k === 'all' ? '전량' : '절반') + ' 매도 @' + MT.fmt(e.price) + ' (' + MT.fmtPct(e.ret) + ')' + (e.freed ? ' · 걸어 둔 매도는 거둠' : ''), 'sell');
          if (!sim.pos.qty) soldAt = sim.t;
        }
        draw();
      }
      function useHint() {
        if (!st.hintsLeft || soldAt != null) return;
        const g = round.built.guides.filter((x, i) => !fired[i] && (x.t == null || x.t >= sim.t - 2)).sort((a, b) => (a.t || 999) - (b.t || 999))[0]
          || round.built.guides[round.built.guides.length - 1];
        st.hintsLeft--; hints++; drawHud(); if (bHint && !st.hintsLeft) bHint.disabled = true;
        const el = { lead: bLead, book: bTgt, prog: prog, pos: pos, clock: clk }[g.target] || bLead;
        el.classList.add('pg-hint');
        if (spot) spot.on(() => [el, acts, ob.bar].concat(toast.hidden ? [] : [toast]).map((e) => e.getBoundingClientRect()));
        setTimeout(() => { el.classList.remove('pg-hint'); if (spot) spot.off(); }, 3000);
        say('💡 ' + g.look + (g.act ? ' → ' + g.act : ''), 'hint');
      }
      function draw() {
        clk.textContent = MT.simClock(spec, sim.t).str;
        const n = window.innerWidth < 700 || window.innerHeight < 760 ? 5 : 7; // 낮은 화면(태블릿 가로·휴대폰 가로)은 5호가
        P().book(bLead, lead, { role: lead.def.role || '1번 창 · 1등주 잠금', n: n, hints: L.fx >= 1, key: 'lead' });
        P().book(bTgt, tgt, { role: tgt.def.role || '2번 창 · 2등주 주문', trade: true, ob: ob, mate: bLead, n: n, hints: L.fx >= 1, key: 'tgt' });
        P().prog(prog, tgt, sim);
        // 게이지: 1등주 상한가까지
        const lp = lead.pctNow(), locked = lead.status === 'locked';
        if (L.fx >= 1) {
          const w = Math.max(0, Math.min(100, (lp - 20) / 10 * 100));
          gauge.className = 'pg-gauge' + (locked ? ' lock' : '');
          gauge.replaceChildren(h('span', { class: 'pg-g-l' }, [(locked ? '🔒 1등주 상한가 잠김' : '1등주 상한가까지') + ' (연습 도움)']), h('span', { class: 'pg-g-bar' }, [h('i', { style: 'width:' + w + '%' })]), h('b', null, [MT.fmtPct(lp, 1) + ' / +30%']));
        }
        // 경고 (1단계): 잔량 급감 · 2등주 프로그램 ▼ · 5분 막대 (1~2단계)
        const al = [];
        const drain = locked && lt.drain(0.7);
        if (L.fx >= 2 && drain) al.push(h('span', { class: 'pg-al bad' }, ['⚠ 1등주 상한가 잔량 급감']));
        if (L.fx >= 2 && sim.pos.qty && PG.d5(tgt) < -0.3) al.push(h('span', { class: 'pg-al bad' }, ['⚠ 2등주 프로그램 ▼ 매도 전환']));
        const first = sim.log.find((e) => e.type === 'buy');
        if (L.fx >= 1 && first && sim.pos.qty) {
          const sec = MT.simClock(spec, sim.t).sec - MT.simClock(spec, first.t).sec;
          al.push(h('span', { class: 'pg-al pg-5m' + (sec >= 240 ? ' bad' : '') }, ['⏱ 진입 뒤 ' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') + ' / 5:00 ', h('i', { style: 'width:' + Math.min(100, sec / 3) + '%' })]));
        }
        const aa = al.filter(Boolean); if (aa.length) aa.unshift(h('small', { class: 'pg-aid' }, ['연습 도움 · 실제 HTS엔 없음']));
        alerts.replaceChildren(...aa);
        // 보유 줄
        const p = sim.pos, pl = sim.pnl();
        const wait = sim.resting(); if (wait.length && !p.cost) pos.replaceChildren(h('span', null, ['◆ 매수 ' + MT.fmt(sim.restQty('buy')) + '주를 ' + MT.fmt(wait[0].price) + '원에 걸어 두었습니다']));
        else pos.replaceChildren(...(p.cost ? [h('span', null, [p.qty ? '보유 ' + MT.fmt(p.qty) + '주 · 평단 ' + MT.fmt(Math.round(p.avg)) + (sim.restQty('sell') ? ' · ◆ 매도 ' + MT.fmt(sim.restQty('sell')) + '주 대기' : '') : '정리 완료']), h('span', { class: 'pl ' + MT.upDn(pl.pct) }, [MT.arrow(pl.pct) + ' ' + MT.fmtPct(pl.pct) + ' ' + wonS(pl.won)])] : [h('span', null, ['보유 없음 — 1등주 상한가 잠김이 유일한 진입 신호'])]));
        bBuy.disabled = !!p.cost; bHalf.disabled = !p.qty; bAll.disabled = !p.qty;
      }
      function loop() {
        if (dead) return;
        const now = performance.now(), dt = Math.min(0.5, (now - last) / 1000); last = now;
        const pre = !sim.pos.cost && lead.status !== 'locked' && lead.pctNow() < 28.3; // 신호 전 지루한 구간
        ffBadge.hidden = !(pre || userFF);
        acc += dt * L.speed * MT.simSpeed() / 2 * (pre ? 4 : 1) * (userFF ? 3 : 1); // 기본 ×2 = 단계 속도 그대로, 고른 속도에 비례
        let stepped = false;
        while (acc >= MT.Sim.DT && !PG.roundOver(round, sim, soldAt)) {
          acc -= MT.Sim.DT; sim.step(); sim.checkRest().forEach(onFill); stepped = true;
          const locked = lt.push(lead);
          if (locked && !lastLock) pop('🔒 잠김!', 'lock');
          if (!locked && lastLock) pop('💥 상풀림!', 'bad');
          lastLock = locked;
          round.built.guides.forEach((x, i) => { if (x.t != null && sim.t >= x.t) fired[i] = true; });
        }
        if (stepped) dirty = true;
        if (dirty && now - lastDraw >= 100) { draw(); dirty = false; lastDraw = now; } // 빨리 감기에서도 초당 10번까지만 다시 그림
        if (PG.roundOver(round, sim, soldAt)) {
          ob.stop(); sim.cancelSide();
          if (sim.pos.qty) sim.sell(1, 'sellAll'); // 판 끝: 남은 물량은 정리 (5분 룰·탈출 실패는 채점에 반영됨)
          return setTimeout(() => resultPhase(round, choice, sim, hints), 400);
        }
        raf = requestAnimationFrame(loop);
      }
      draw();
      raf = requestAnimationFrame(loop);
    }
    function resultPhase(round, choice, sim, hints) {
      if (dead) return;
      if (offLive) { offLive(); offLive = null; }
      const out = PG.applyRound(st, choice, sim, hints);
      drawHud();
      const K = PG.KINDS[round.kind];
      const over = st.over && st.over !== 'done';
      stage.replaceChildren(h('div', { class: 'pg-res ' + (out.score >= 80 ? 'good' : out.score >= 50 ? 'mid' : 'bad') }, [
        h('div', { class: 'pg-res-top' }, [
          h('b', { class: 'pg-big' }, [out.score + '점']),
          h('span', { class: 'pg-won ' + MT.upDn(out.won) }, [choice === 'pass' ? '패스 (손익 0)' : wonS(out.won)]),
          out.combo >= 2 ? h('span', { class: 'pg-combo hot' }, ['🔥' + out.combo + ' 콤보']) : null,
        ]),
        h('p', { class: 'pg-kind' }, ['이번 상황: ', h('b', null, [K.name]), ' — ' + K.act]),
        h('ul', { class: 'r-items' }, out.items.map((x) => h('li', { class: x.mark === '✓' ? 'good' : x.mark === '△' ? 'mid' : 'bad' }, [h('b', null, [x.mark + ' ']), x.text]))),
        over ? h('div', { class: 'pg-over' }, [h('b', null, ['⛔ HTS 종료']), ' — ' + (st.over === 'stops' ? '연속 손절 ' + L.maxStops + '번' : '하루 손실 -' + L.maxLoss + '% 도달') + '. 책: 연속 2~3회 손절이나 일일 허용 손실(-2~-3%)이면 바로 HTS를 끄고 쉽니다.']) : null,
        h('div', { class: 'c-btns' }, [st.over ? h('button', { type: 'button', class: 'btn big', onclick: () => { location.hash = BASE + '/day'; } }, ['하루 성적표 ▶'])
          : h('button', { type: 'button', class: 'btn big', onclick: cardPhase }, ['다음 판 ▶'])]),
      ]));
      stage.querySelector('.c-btns .btn').focus({ preventScroll: true });
      if (st.over) st.final = PG.finishDay(st);
    }
    cardPhase();
    return () => { dead = true; cancelAnimationFrame(raf); clearInterval(tmr); if (offLive) offLive(); };
  }

  // ---------- 하루 성적표 ----------
  function dayEnd(view) {
    const st = PG.last;
    if (!st || !st.final) { location.hash = BASE; return null; }
    const f = st.final, s = f.sum, L = PG.LEVELS[st.lv - 1];
    MT.put(view,
      h('div', { class: 'crumb' }, [h('a', { href: BASE }, ['← 게임 메뉴'])]),
      h('h1', null, ['하루 성적표 · ' + st.lv + '단계 ' + L.name]),
      h('div', { class: 'pg-verdict ' + (s.clear ? 'good' : 'bad') }, [s.clear ? '✓ 통과 — 원칙 평균 80점 이상으로 완주' : st.over === 'done' ? '완주 — 원칙 평균이 80점에 못 미침' : '⛔ HTS 종료로 하루가 일찍 끝남']),
      f.unlocked ? h('p', { class: 'pg-unlock' }, ['🎉 ' + f.unlocked + '단계 · ' + MT.josa(PG.LEVELS[f.unlocked - 1].name, '이', '가') + ' 열렸습니다!']) : null,
      h('div', { class: 'kpis' }, [
        MT.kpi('원칙 평균', s.avg + '점', '판마다 카드(비중·패스) 30% + 실시간 매매 채점(진입·탈출·원칙) 70%. 손익이 아니라 이 점수로 단계가 오릅니다.'),
        MT.kpi('손익', wonS(s.won) + ' (' + MT.fmtPct(s.pct) + ')', '엔진의 실제 체결가로 계산 (+2호가 매수 · 1호가 매도 · 세금·수수료 0.22%). 원칙대로 했어도 손실이 날 수 있습니다.'),
        MT.kpi('최고 콤보', '🔥' + s.bestCombo, '원칙 80점 이상 판이 연달아 나온 수.'),
        MT.kpi('한 판 수', s.n + ' / ' + st.rounds.length, 'HTS 종료면 남은 판은 하지 않습니다.'),
      ]),
      f.newCards.length ? h('p', null, ['새로 열린 도감: ', ...f.newCards.map((k) => h('span', { class: 'chip' }, [PG.KINDS[k].name]))]) : null,
      MT.sceneTable([
        { k: 'no', t: '판', num: true }, { k: 'kind', t: '상황', nosort: true }, { k: 'pick', t: '고른 것', nosort: true },
        { k: 'score', t: '원칙', num: true, fmt: (v) => v + '점' }, { k: 'won', t: '손익', num: true, fmt: wonS, cls: MT.upDn }, { k: 'see', t: '해설', nosort: true },
      ], st.results.map((x) => ({ no: x.i + 1, kind: PG.KINDS[x.kind].name, pick: PG.SIZES.find((z) => z.k === x.choice).label, score: x.score, won: x.won,
        see: '판 ' + (x.i + 1), _i: x.i })), { caption: '판마다 해설 다시 보기는 아래 단추 (가이드 모드로 같은 판을 재생)' }),
      h('div', { class: 'pg-replays' }, st.results.map((x) => h('a', { class: 'btn ghost small', href: BASE + '/replay/' + x.i }, ['▶ 판 ' + (x.i + 1) + ' 해설']))),
      h('div', { class: 'c-btns' }, [h('a', { class: 'btn big', href: BASE + '/play/' + st.lv + '/free' }, ['새 하루 (자유 연습)']), h('a', { class: 'btn ghost', href: BASE }, ['게임 메뉴'])]),
    );
    return null;
  }

  // ---------- 해설 다시 보기: 같은 판을 가이드 모드로 ----------
  function replay(view, i) {
    const st = PG.last, x = st && st.rounds[i];
    if (!x) { location.hash = BASE; return null; }
    const box = h('div', { class: 'sim' });
    MT.put(view, h('div', { class: 'crumb' }, [h('a', { href: BASE + '/day' }, ['← 하루 성적표'])]), box);
    const K = PG.KINDS[x.kind];
    let stop = null;
    const start = () => {
      if (stop) stop();
      stop = MT.trainView(box, 'pair', { mode: 'guide', seed: x.seed, built: PG.buildRound(x.kind, x.seed), caseTitle: '게임 판 ' + (i + 1) + ' · ' + K.name,
        onExit: () => { location.hash = BASE + '/day'; }, onAgain: (n) => { if (n.seed) start(); else location.hash = '#train/pair'; } });
    };
    start();
    return () => { if (stop) stop(); };
  }

  MT.pairGameView = function (view, parts) {
    const p = parts || [];
    if (p[0] === 'play') return play(view, Math.max(1, Math.min(3, +p[1] || 1)), p[2] === 'today');
    if (p[0] === 'day') return dayEnd(view);
    if (p[0] === 'replay') return replay(view, +p[1] || 0);
    return menu(view);
  };
})(typeof window !== 'undefined' ? window : globalThis);
