/* 휴대폰 가이드 가림 검사 (브라우저 안에서 실행, 개발용 — 앱은 이 파일을 쓰지 않음).
   미리보기 서버에서 화면 크기를 정한 뒤 콘솔에서:
     (0,eval)(await (await fetch('tools/guide_cover_check.js')).text()); await coverSims(); await coverTour();
   걸음마다 [해 보기]를 누르고, 눌러야 할 칸의 한가운데가 다른 것에 덮이지 않았는지 · 안내와 아래 칸이 화면의 몇 %인지 잰다. */
(function () {
  const zz = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)];
  const nav = () => { const n = $('.nav').getBoundingClientRect(); return n.top > innerHeight / 2 ? n.top : innerHeight; };
  const seen = (e) => e && e.offsetParent && !e.hidden;
  function mid(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  const hit = (el) => { const [x, y] = mid(el), t = document.elementFromPoint(x, y); return !!t && (el.contains(t) || t.contains(el)); };
  const share = (els) => Math.round(els.filter((e) => e && e.getBoundingClientRect().height).reduce((n, e) => { const r = e.getBoundingClientRect(); return n + Math.max(0, Math.min(nav(), r.bottom) - Math.max(0, r.top)); }, 0) / innerHeight * 100);
  const pe = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1 }));
  const out = (o) => Object.assign({ size: innerWidth + 'x' + innerHeight }, o);

  window.coverSims = async function (ids) {
    const real = performance.now.bind(performance), t0 = real(); const raf = window.requestAnimationFrame, caf = window.cancelAnimationFrame; window.cancelAnimationFrame = (id) => clearTimeout(id); performance.now = () => t0 + (real() - t0) * 40; window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 4); // 빨리 감기
    const res = { steps: 0, presses: 0, covered: [], maxRead: 0, maxPress: 0, unfinished: [], overflow: [] };
    try {
      for (const id of ids || MT.scenarios.map((s) => s.id)) {
        location.hash = '#train'; await zz(120); location.hash = '#train/' + id + '/guide'; await zz(400);
        const go = all('.result.intro .btn').find((b) => /시작/.test(b.textContent)); if (!go) { res.unfinished.push(id + ' no start'); continue; }
        go.click(); let n = 0, idle = 0;
        while (!$('.r-next') && n++ < 900) {
          const acts = $('.sim-acts'), dock = $('.d-guide'), st = $('.gstrip');
          if (document.documentElement.scrollWidth > innerWidth) res.overflow.push(id);
          if (seen(dock)) {
            idle = 0; await zz(60); const s = share([acts]); res.maxRead = Math.max(res.maxRead, s); res.steps++;
            const b = dock.querySelector('.g-go'); if (!b) { res.unfinished.push(id + ' no go'); break; } b.click(); await zz(60);
          } else if (st && !st.hidden) {
            await zz(80); const s = share([st, acts]); res.maxPress = Math.max(res.maxPress, s); res.presses++;
            const txt = st.innerText.replace(/\s+/g, ' ').slice(0, 60), bk = all('[data-panel=book].trade')[0], sell = /매도하십시오/.test(st.innerText.replace(/\s+/g, ' '));
            const pk = all('.sim-acts .pk').filter(seen);
            if (/끝 칸/.test(st.innerText) && bk) {
              if (sell) { const f = $('[data-k="frac' + (/100%/.test(txt) ? 100 : 50) + '"]'); if (!f.classList.contains('on')) { if (!hit(f)) res.covered.push(id + ' frac: ' + txt); f.click(); await zz(60); } }
              const c = MT.bookClickSpot(bk, sell ? 'sell' : 'buy');
              if (!c || !hit(c)) res.covered.push(id + ' cell ' + (c ? mid(c).map(Math.round) : 'none') + ' strip ' + Math.round(st.getBoundingClientRect().top) + ': ' + txt);
              for (let i = 0; i < 2 && c; i++) { const [x, y] = mid(c); pe(c, 'pointerdown', x, y); pe(c, 'pointerup', x, y); }
            } else if (pk.length) { if (!pk.every(hit)) res.covered.push(id + ' button'); pk[0].click(); } else { res.covered.push(id + ' nothing to press: ' + txt); $('.sim-acts .btn').click(); }
            await zz(80); if (!st.hidden) { res.unfinished.push(id + ' stuck: ' + txt); break; }
          } else await zz(30);
        }
        if (!$('.r-next')) res.unfinished.push(id + ' end');
      }
    } finally { performance.now = real; window.requestAnimationFrame = raf; window.cancelAnimationFrame = caf; }
    res.overflow = [...new Set(res.overflow)];
    return out(res);
  };

  window.coverTour = async function () {
    const H = MT.hts, L = H.window; let win = null; H.window = (a, b) => { win = L(a, b); return win; };
    const res = { covered: [], fail: [], maxRead: 0, maxPress: 0, done: 0 };
    const pick = (s, v) => { const e = $(s); e.value = v; e.dispatchEvent(new Event('change')); };
    const el = (t) => { const r = win.rect(t); if (!r) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2; return { x: x, y: y, e: document.elementFromPoint(x, y) }; };
    const bad = (p) => !p || !p.e || !p.e.closest('.hx') || p.y > nav();
    try {
      location.hash = '#train'; await zz(120); location.hash = '#train/hts/guide/1'; await zz(400);
      for (let i = 0; i < H.TOUR.length; i++) {
        const s = H.TOUR[i], nm = (i + 1) + ' ' + s.title; await zz(120);
        res.maxRead = Math.max(res.maxRead, share([$('.ht-card')]));
        if (!s.check) { const t = $('.ht-try'); if (t) { t.click(); await zz(120); } ($('.gstrip:not([hidden]) .btn') || $('.ht-next')).click(); res.done++; continue; }
        const t = $('.ht-try'); if (!t) { res.fail.push(nm + ' no try'); break; } t.click(); await zz(120);
        const see = (at) => { const p = el(at); if (bad(p)) res.covered.push(nm + ' ' + at + ' ' + (p ? Math.round(p.y) + ' ' + (p.e && p.e.className) : 'none')); res.maxPress = Math.max(res.maxPress, share([$('.gstrip')])); return p; };
        const tap = async (at, n) => { for (let k = 0; k < n; k++) { const p = see(at); if (!p || !p.e) return; pe(p.e, 'pointerdown', p.x, p.y); pe(p.e, 'pointerup', p.x, p.y); await zz(50); } };
        const click = (at) => { const p = see(at); if (!p || !p.e) return; const b = p.e.closest('button,label,select') || p.e; (b.tagName === 'LABEL' ? b.querySelector('input') : b).click(); };
        if (/톱니/.test(s.title)) { click('.hx-gear'); await zz(80); $('.hx-pop .ok').click(); }
        else if (/설정 칸 열기/.test(s.title)) { click('.hx-extb'); await zz(80); $('.hx-center').click(); }
        else if (/단위/.test(s.title)) { see('.hx-unit select'); pick('.hx-unit select', '5'); } else if (/거래소 고르기/.test(s.title)) { see('.hx-ex'); pick('.hx-ex', 'NXT 시세'); }
        else if (/종목을 바꾸면/.test(s.title)) { see('.hx-stock'); pick('.hx-stock', H.STOCKS[1].name); }
        else if (/원클릭 취소/.test(s.title)) { click('.hx-onec'); await zz(80); await tap('.hx-body .hx-x', 1); }
        else for (const g of s.ghost || []) {
          if (g.do === 'drag') { const a = see(g.at); see(g.to); pe(a.e, 'pointerdown', a.x, a.y); const b = el(g.to); pe($('.hx-lad'), 'pointermove', b.x, b.y); pe($('.hx-lad'), 'pointerup', b.x, b.y); }
          else if (g.do === 'point') await tap(g.at, 1); else if (/^(buy|sell|stop)|data-kind/.test(g.at)) await tap(g.at, 2); else click(g.at);
          await zz(80);
        }
        let n = 0; while (!$('.gstrip.ok') && n++ < 60) await zz(150);
        if (!$('.gstrip.ok')) { res.fail.push(nm + ': ' + $('.gstrip').innerText.slice(0, 80)); break; }
        $('.gstrip .btn').click(); res.done++;
      }
    } finally { H.window = L; }
    res.left = all('.gstrip').length;
    return out(res);
  };
})();
