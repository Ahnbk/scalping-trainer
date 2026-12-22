/* 용어 설명 (v21): 레슨 글 속 용어(기준봉·매집음봉 등)를 누르면 자세한 설명 창.
   - MT.termize(el): el 안 글자에서 용어를 찾아 처음 한 번만 점선 단추로 바꾼다 (지금 과정에서 쓰는 용어만).
   - 단추는 data-term만 달고 클릭은 문서 한 곳에서 받는다 → 가이드 읽기가 innerHTML을 다시 써도 동작한다.
   - 창: 한 줄 정의 → 자세한 설명 → 보는 법 → 실제 봉 확대(사례 차트에서 그 봉과 앞뒤 몇 개만) → 관련 레슨 · 영상(재생 시각부터).
   자료: js/terms/terms-data.js (MT.terms). 확대 차트는 js/case/case-charts.js를 처음 열 때만 불러온다. */
(function (root) {
  const MT = root.MT = root.MT || {};
  let byId = null;
  const perCourse = {}; // 과정마다 따로: 같은 낱말이 과정마다 다른 뜻일 수 있다 (예: 디커플링)

  function index() {
    if (byId) return;
    byId = {}; (MT.terms || []).forEach((t) => { byId[t.id] = t; });
  }
  function courseIndex(cid) {
    if (perCourse[cid]) return perCourse[cid];
    index();
    const byWord = {}, words = [];
    (MT.terms || []).forEach((t) => {
      if (t.courses && t.courses.length && !t.courses.includes(cid)) return;
      [t.name].concat(t.aka || []).forEach((w) => { if (w && w.length >= 2 && !byWord[w]) { byWord[w] = t; words.push(w); } });
    });
    words.sort((a, b) => b.length - a.length); // 긴 말 먼저: '준-스마트머니'가 '스마트머니'보다 앞
    const rx = words.length ? new RegExp(words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g') : null;
    return (perCourse[cid] = { rx, byWord });
  }
  const WORDCH = /[가-힣A-Za-z0-9]/; // 앞 글자가 이것이면 다른 낱말의 일부 (예: '초주도주'의 '주도주')

  // 글자만 바꾼다 (단추·링크·표 머리·제목 안은 건드리지 않음). 카드마다 같은 용어는 처음 한 번만.
  MT.termize = function (el, course) {
    if (!el || !MT.terms || typeof document === 'undefined') return el;
    const cid = course || (document.body && document.body.dataset.course) || 's';
    const { rx, byWord } = courseIndex(cid); if (!rx) return el;
    const seen = new Set();
    const walk = document.createTreeWalker(el, 4, { acceptNode: (n) => (n.parentElement && n.parentElement.closest('a,button,h1,h2,h3,th,.term,.lg-n,script,style') ? 2 : 1) });
    const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
    nodes.forEach((n) => {
      const s = n.nodeValue; rx.lastIndex = 0;
      let m, last = 0, frag = null;
      while ((m = rx.exec(s))) {
        const t = byWord[m[0]];
        if (!t || seen.has(t.id) || (m.index > 0 && WORDCH.test(s[m.index - 1]))) continue;
        seen.add(t.id);
        frag = frag || document.createDocumentFragment();
        frag.append(s.slice(last, m.index));
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'term'; b.dataset.term = t.id; b.textContent = m[0];
        b.setAttribute('aria-label', m[0] + ' — 용어 설명 보기');
        frag.append(b); last = m.index + m[0].length;
      }
      if (frag) { frag.append(s.slice(last)); n.replaceWith(frag); }
    });
    return el;
  };

  const lessonHref = (ref) => { // 'l:R4' → '#l/learn/R4'
    const [c, id] = String(ref || '').split(':'); const C = MT.courses && MT.courses[c];
    return C && id ? C.base + 'learn/' + id : null;
  };
  const clock = (t) => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');

  // 실제 봉 확대: 사례 차트에서 짚은 봉과 앞 5개 · 뒤 4개만 크게
  function zoom(ex, h) {
    const box = h('div', { class: 'tm-zoom' }, [h('p', { class: 'muted' }, ['실제 봉 불러오는 중…'])]);
    MT.loadCaseCharts((all) => {
      const x = all && all[ex.case], sp = x && x.spots[ex.spot];
      if (!sp) { box.remove(); return; }
      const z = x.zd && x.zd[ex.spot]; // 주봉 사례는 그날 일봉으로 확대 (주봉 하나로는 그날 봉 모양이 안 보임)
      const src = z ? z.b : x.b, at = z ? z.at : sp, week = x.unit === 'week' && !z;
      const bars = src.map((r) => ({ o: r[0], h: r[1], l: r[2], c: r[3], v: r[4] }));
      const end = Math.min(bars.length - 1, at[1] + 4), from = Math.max(0, at[0] - 5);
      const chart = MT.dailyChart(bars, { show: end - from + 1, upto: end, mas: z ? [] : [5, 20], spots: { k: at }, unit: week ? '주' : '일', label: x.name + ' 봉 확대', win: false });
      chart.querySelectorAll('.dc-spot').forEach((e) => e.classList.add('sc-hl'));
      const lg = x.legend.find((g) => g[0] === ex.spot);
      const d = String(z ? z.d[at[0]] : x.d[sp[0]]);
      box.replaceChildren(
        h('div', { class: 'tm-cap' }, ['🔍 실제 봉 확대 — ', h('b', null, [x.name]), ' ' + d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6) + ' (' + (week ? '주봉' : '일봉') + ')']),
        h('div', { class: 'tm-plot' }, [chart]),
        lg ? h('p', { class: 'tm-lg' }, ['노란 칸: ' + lg[1]]) : null,
      );
    });
    return box;
  }

  let panel = null, back = null; // back: 창을 열기 전 포커스 (닫으면 돌려줌)
  const esc = (e) => { if (e.key === 'Escape') close(); };
  function close() {
    if (!panel) return;
    panel.remove(); panel = null;
    document.removeEventListener('keydown', esc);
    if (back && back.isConnected && back.focus) back.focus({ preventScroll: true });
    back = null;
  }
  function open(card) { // 창은 늘 하나: 열려 있으면 내용만 바꿈
    const h = MT.h;
    if (!panel) {
      back = document.activeElement;
      panel = h('div', { class: 'tm-wrap', onclick: (e) => { if (e.target === panel) close(); } });
      document.body.append(panel);
      document.addEventListener('keydown', esc);
    }
    panel.replaceChildren(card);
    const x = card.querySelector('.tm-x'); if (x) x.focus({ preventScroll: true });
  }
  MT.termSheet = function (id) {
    index();
    const t = byId[id]; if (!t) return;
    const h = MT.h;
    const lh = lessonHref(t.lesson);
    const v = t.video;
    const body = h('div', { class: 'tm-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': t.name + ' 설명' }, [
      h('div', { class: 'tm-head' }, [h('b', { class: 'tm-name' }, [t.name]), (t.aka || []).length ? h('span', { class: 'muted' }, [' (' + t.aka.join(' · ') + ')']) : null,
        h('button', { type: 'button', class: 'tm-x', 'aria-label': '닫기', onclick: close }, ['×'])]),
      h('p', { class: 'tm-short' }, [t.short]),
      h('p', { class: 'tm-body' }, [t.body]),
      (t.see || []).length ? h('div', { class: 'tm-see' }, [h('b', null, ['이렇게 봅니다']), h('ul', null, t.see.map((s) => h('li', null, [s])))]) : null,
      t.example && MT.loadCaseCharts && MT.dailyChart ? zoom(t.example, h) : null,
      h('div', { class: 'tm-links' }, [
        lh ? h('a', { class: 'btn ghost', href: lh, onclick: close }, ['📖 레슨에서 보기']) : null,
        v && v.url ? h('a', { class: 'btn ghost', href: v.url + (v.t ? (v.url.includes('?') ? '&' : '?') + 't=' + v.t + 's' : ''), target: '_blank', rel: 'noopener' },
          ['▶ 관련 영상' + (v.t ? ' (' + clock(v.t) + '부터)' : '')]) : null,
      ].filter(Boolean)),
      v && v.url ? h('p', { class: 'tm-src muted' }, ['영상: ' + (v.title || '') + (v.t ? '' : ' — 재생 구간은 확인하지 못했습니다') + ' (외부 사이트로 열림)']) : null,
    ].filter(Boolean));
    open(body);
  };

  // 용어 사전: 이 과정에서 쓰는 용어 목록 (누르면 설명 창)
  MT.termIndex = function (course) {
    index();
    const h = MT.h;
    const list = (MT.terms || []).filter((t) => !course || !(t.courses || []).length || t.courses.includes(course));
    const body = h('div', { class: 'tm-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': '용어 사전' }, [
      h('div', { class: 'tm-head' }, [h('b', { class: 'tm-name' }, ['📚 용어 사전']), h('span', { class: 'muted' }, [' ' + list.length + '개']),
        h('button', { type: 'button', class: 'tm-x', 'aria-label': '닫기', onclick: close }, ['×'])]),
      h('ul', { class: 'tm-index' }, list.map((t) => h('li', null, [h('button', { type: 'button', class: 'tm-row', onclick: () => MT.termSheet(t.id) }, [h('b', null, [t.name]), ' ', h('span', { class: 'muted' }, [t.short])])]))),
    ]);
    open(body);
  };

  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('.term[data-term]');
      if (!b) return;
      e.preventDefault(); e.stopPropagation();
      MT.termSheet(b.dataset.term);
    });
    window.addEventListener('hashchange', () => { back = null; close(); });
  }
})(typeof window !== 'undefined' ? window : globalThis);
