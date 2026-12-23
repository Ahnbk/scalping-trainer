/* 공용 도구: 난수(씨앗), 호가 단위, 숫자 표시, 저장. 브라우저와 node 시험에서 같이 쓴다. */
(function (root) {
  const MT = root.MT = root.MT || {};

  // 씨앗이 같으면 같은 수열 (mulberry32)
  MT.rng = function (seed) {
    let a = seed >>> 0;
    const f = function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));
    f.pick = (arr) => arr[Math.floor(f() * arr.length)];
    f.range = (lo, hi) => lo + f() * (hi - lo);
    return f;
  };

  // 2023년 이후 코스피·코스닥 공통 호가 단위
  MT.tickSize = function (p) {
    if (p < 2000) return 1;
    if (p < 5000) return 5;
    if (p < 20000) return 10;
    if (p < 50000) return 50;
    if (p < 200000) return 100;
    if (p < 500000) return 500;
    return 1000;
  };
  MT.roundTick = function (p) {
    const t = MT.tickSize(p);
    return Math.max(t, Math.round(p / t) * t);
  };
  MT.upTicks = function (p, n) {
    let x = p;
    for (let i = 0; i < Math.abs(n); i++) x = n > 0 ? x + MT.tickSize(x) : x - MT.tickSize(x - 1);
    return x;
  };
  // 상한가: 전일 종가 +30%를 호가 단위로 내림
  MT.limitUp = function (prev) {
    const raw = prev * 1.3;
    const t = MT.tickSize(raw);
    return Math.floor(raw / t) * t;
  };

  MT.fmt = (n) => Math.round(n).toLocaleString('ko-KR');
  // 조사: 받침이 있으면 a(이·은·을), 없으면 b(가·는·를). 숫자는 읽는 소리대로 (0 영 · 1 일 · 3 삼 · 6 육 · 7 칠 · 8 팔 = 받침)
  MT.josa = function (w, a, b) {
    w = String(w);
    const ch = w.charAt(w.length - 1), c = w.charCodeAt(w.length - 1);
    const has = c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 > 0 : /[013678]/.test(ch);
    return w + (has ? a : b);
  };
  MT.pct = (p, prev) => (p / prev - 1) * 100;
  MT.fmtPct = function (v, digits) {
    const d = digits == null ? 2 : digits;
    const s = (v > 0 ? '+' : '') + v.toFixed(d) + '%';
    return s;
  };
  // 색만으로 뜻을 전하지 않도록 ▲▼ 글자를 함께
  MT.arrow = (v) => (v > 0 ? '▲' : v < 0 ? '▼' : '–');
  MT.eok = function (won) { // 원 → "12.3억"
    const e = won / 1e8;
    return (Math.abs(e) >= 100 ? e.toFixed(0) : e.toFixed(1)) + '억';
  };

  // 저장: localStorage (없으면 메모리)
  const mem = {};
  const ls = (function () {
    try { if (root.localStorage) { root.localStorage.setItem('_t', '1'); return root.localStorage; } } catch (e) { /* 사파리 사생활 모드 등 */ }
    return { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
  })();
  const PFX = 'scalping-trainer:';
  // 예전 이름으로 저장된 기록을 새 이름으로 한 번 옮긴다 (같은 주소 안에서만)
  try {
    const OLD = 'manju' + '-trainer:';
    if (root.localStorage && ls.getItem(PFX + '_moved') == null) {
      const keys = [];
      for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (k && k.indexOf(OLD) === 0) keys.push(k); }
      keys.forEach((k) => { const nk = PFX + k.slice(OLD.length); if (ls.getItem(nk) == null) ls.setItem(nk, ls.getItem(k)); ls.removeItem(k); });
      ls.setItem(PFX + '_moved', '1');
    }
  } catch (e) { /* 옮기지 못해도 앱은 계속 */ }
  MT.store = {
    get(key, dflt) {
      try {
        const v = ls.getItem(PFX + key); if (v == null) return dflt;
        const x = JSON.parse(v);
        // 저장값이 깨져 모양이 다르면(목록·묶음 자리에 null 등) 기본값으로 — 화면이 멈추지 않게
        if (dflt && typeof dflt === 'object' && (!x || typeof x !== 'object' || Array.isArray(x) !== Array.isArray(dflt))) return dflt;
        return x;
      } catch (e) { return dflt; }
    },
    set(key, val) {
      const prev = MT.syncNote ? MT.store.get(key) : undefined;
      try { ls.setItem(PFX + key, JSON.stringify(val)); } catch (e) { /* 용량 초과 시 무시 */ }
      if (MT.syncNote) MT.syncNote(key, prev, val); // 다른 기기와 맞추기 (js/sync/sync.js)
      if (key !== 'curActive' && key !== 'curLastKey' && MT.curriculum && MT.curriculum.renderRibbon) {
        try { MT.curriculum.renderRibbon(); } catch (e) { /* ignore */ }
      }
    },
    remove(key) { const had = ls.getItem(PFX + key) != null; ls.removeItem(PFX + key); if (had && MT.syncNote) MT.syncNote(key, undefined, undefined); },
    raw(key, val) { try { if (val === undefined) ls.removeItem(PFX + key); else ls.setItem(PFX + key, JSON.stringify(val)); return true; } catch (e) { return false; } }, // 맞추기가 받은 값을 적을 때만 (알림 없이)
  };

  // 오래된 기록부터 지워 max건으로 줄이되, 묶음(keyOf)마다 최고 점수 한 건은 남긴다 → 통과한 훈련이 나중에 '미완료'로 돌아가지 않게. keyOf가 null이면 보호하지 않음
  MT.trimKeepBest = function (list, max, keyOf, scoreOf) {
    let extra = list.length - max;
    if (extra <= 0) return list;
    const best = new Map();
    list.forEach((r) => { const k = keyOf(r); if (k == null) return; const b = best.get(k); if (!b || (scoreOf(r) || 0) >= (scoreOf(b) || 0)) best.set(k, r); });
    const keep = new Set(best.values());
    return list.filter((r) => keep.has(r) || extra-- <= 0);
  };
  // 훈련 기록: 300건 보관 (훈련·상황마다 실전 최고 기록은 남김: 커리큘럼 통과와 상황별 ✓ 표시가 이 기록을 봄)
  MT.MAX_RESULTS = 300;
  MT.addResult = function (r) {
    let list = MT.store.get('results', []);
    list.push(r);
    list = MT.trimKeepBest(list, MT.MAX_RESULTS, (x) => (x.mode === 'guide' || !x.id ? null : x.id + '/' + x.v), (x) => x.score);
    MT.store.set('results', list);
    return list;
  };

  // 보기 섞기 (퀴즈 · 레슨 확인 문제 · 가이드 읽기 공통). '둘 다'처럼 다른 보기를 가리키는 말은 맨 아래에 둔다
  MT.shuffleQ = function (q, r) {
    const idx = q.opts.map((_, i) => i), last = (i) => /^(둘 다( 아니다)?|모두 같음|알 수 없다)$/.test(q.opts[i]);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    const od = idx.filter((i) => !last(i)).concat(idx.filter(last));
    return Object.assign({}, q, { opts: od.map((i) => q.opts[i]), a: od.indexOf(q.a) });
  };

  // 훈련 기록 묶음: 'l' 리노 훈련(l-*) · 'w' 퇴근 후 훈련(w-*) · 'm' 나머지 — 묶음마다 따로 지운다 (sync/merge.js도 같이 씀)
  MT.resultGroup = (r) => (/^l-/.test(r.id) ? 'l' : /^w-/.test(r.id) ? 'w' : 'm');
  MT.clearResults = function (group) {
    MT.store.set('results', MT.store.get('results', []).filter((r) => MT.resultGroup(r) !== group));
    if (MT.syncCut) MT.syncCut(group);
  };

  // 장면 훈련 기록: 훈련(id)마다 최근 MAX_SCENE건 (과정 전체 30건이면 자주 하는 훈련이 다른 훈련의 최고 점수를 밀어냄)
  MT.MAX_SCENE = 30;
  MT.addScene = function (key, rec) {
    const all = MT.store.get(key + 'scene', []);
    rec.t = rec.t || Date.now();
    all.push(rec);
    let extra = all.filter((x) => x.id === rec.id).length - MT.MAX_SCENE;
    const out = extra > 0 ? all.filter((x) => !(x.id === rec.id && extra-- > 0)) : all;
    MT.store.set(key + 'scene', out);
    return out;
  };
  // 글 목록 HTML (레슨 카드용)
  MT.ulHtml = (a) => '<ul>' + a.map((x) => '<li>' + x + '</li>').join('') + '</ul>';
  MT.olHtml = (a) => '<ol>' + a.map((x) => '<li>' + x + '</li>').join('') + '</ol>';
  // 고정 문제 한 개 (문제 은행용)
  MT.qOf = (id, tag, q, opts, a, why) => ({ id: id, tag: tag, q: q, opts: opts, a: a, why: why });
  // 보기 만들기: 정답 + 겹치지 않는 오답 최대 3개를 섞음 (계산 문제 공통)
  MT.mixOpts = function (r, correct, wrongs) {
    const all = [correct];
    wrongs.forEach((w) => { if (all.length < 4 && all.indexOf(w) < 0) all.push(w); });
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    return { opts: all, a: all.indexOf(correct) };
  }
  // 장면 화면의 칩 (훈련 화면에서 '여기를 보라'로 짚는 자리)
  MT.scChip = (text, spot, cls) => MT.h('span', { class: 'sc-chip' + (cls ? ' ' + cls : ''), 'data-spot': spot }, [text]);

  // 오늘 날짜 키 (연속 학습일 계산용)
  MT.dayKey = function (d) {
    const x = d || new Date();
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  };
  MT.markStudy = function () {
    const days = MT.store.get('days', []);
    const k = MT.dayKey();
    if (days[days.length - 1] !== k) { days.push(k); while (days.length > 400) days.shift(); MT.store.set('days', days); }
  };
  MT.streak = function () {
    const days = MT.store.get('days', []);
    let n = 0;
    const d = new Date();
    for (;;) {
      if (days.indexOf(MT.dayKey(d)) < 0) { if (n === 0) { d.setDate(d.getDate() - 1); if (days.indexOf(MT.dayKey(d)) < 0) return 0; continue; } return n; }
      n++; d.setDate(d.getDate() - 1);
    }
  };

  // 작은 DOM 도우미
  // 요소에 자식 붙이기 (null·undefined는 건너뜀 — 조건부 부품이 'null' 글자로 찍히지 않게)
  MT.put = function (el, ...kids) { kids.forEach((c) => { if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c)); }); return el; };
  MT.h = function (tag, attrs, kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    (kids || []).forEach((c) => { if (c != null) e.append(c.nodeType ? c : document.createTextNode(c)); });
    return e;
  };
})(typeof window !== 'undefined' ? window : globalThis);
