/* 기록 합치기 (화면·통신 없는 순수 계산). 두 기기의 기록을 순서와 관계없이 같은 결과로 합친다. 설명: docs/plans/v26_sync_plan.md
   묶음 하나 = { v: 값, t: 바꾼 시각, z: 지운 시각, zg: {l,m} 훈련 기록 일부 지운 시각, e: { 칸: 바꾼 시각 } } */
(function (root) {
  'use strict';
  const MT = root.MT;
  const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const num = (x) => (typeof x === 'number' && isFinite(x) ? x : 0);
  // 칸 순서와 관계없이 같은 값이면 같은 글자
  const canon = (x) => (Array.isArray(x) ? '[' + x.map((y) => canon(y === undefined ? null : y)).join(',') + ']'
    : isObj(x) ? '{' + Object.keys(x).filter((k) => x[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + canon(x[k])).join(',') + '}' : JSON.stringify(x === undefined ? null : x));
  const bigger = (a, b) => (canon(a) >= canon(b) ? a : b);
  const timeOf = (r) => (Array.isArray(r) ? num(r[2]) : num(r.at) || num(r.t)); // 약점 기록은 [규칙, 맞음, 시각]
  const lastN = (n) => (l) => l.slice(-n);

  const favKey = (x) => x.c + '#' + x.l + '#' + x.t;
  const elemOf = { // 칸 단위 기록: 값 ↔ { 칸: 내용 }
    fav: { out: (v) => { const m = {}; (Array.isArray(v) ? v : []).forEach((x) => { if (isObj(x) && x.c && x.l && x.t) m[favKey(x)] = x; }); return m; },
      back: (m) => Object.keys(m).sort().map((k) => m[k]).sort((a, b) => num(a.at) - num(b.at)) },
    map: { out: (v) => (isObj(v) ? Object.assign({}, v) : {}), back: (m) => m },
    pos: { out: (v) => (isObj(v) && isObj(v.pos) ? Object.assign({}, v.pos) : {}) },
  };
  const trimScene = (l) => { const left = {}; l.forEach((x) => { left[x.id] = (left[x.id] || 0) + 1; }); return l.filter((x) => left[x.id]-- <= MT.MAX_SCENE); };
  const trimRes = (l) => MT.trimKeepBest(l, MT.MAX_RESULTS, (x) => (x.mode === 'guide' || !x.id ? null : x.id + '/' + x.v), (x) => x.score);

  const KEYS = {
    results: { kind: 'list', trim: trimRes }, 'c-weak': { kind: 'list', trim: lastN(200) }, pad: { kind: 'list', trim: lastN(20) }, hts: { kind: 'list', trim: lastN(20) },
    days: { kind: 'days' }, cases: { kind: 'done' }, 'h-tour': { kind: 'flags' }, htsTourDone: { kind: 'flag' }, 'h-config-guide': { kind: 'flag' }, mental: { kind: 'count' },
    favorites: { kind: 'elem', el: 'fav' }, 't-view': { kind: 'elem', el: 'map' }, 'h-check': { kind: 'elem', el: 'map' },
    decide: { kind: 'elem', el: 'map', best: true }, 'decide-note': { kind: 'elem', el: 'map' }, // 그날의 결정
    'h-pick': { kind: 'last', obj: true }, htsTour: { kind: 'last' }, curLastKey: { kind: 'last' },
    'day-run': { kind: 'game' }, 'l-day-run': { kind: 'game' }, 'game-pair': { kind: 'game' },
  };
  ['', 'c-', 't-', 'h-', 'l-', 'w-'].forEach((p) => {
    KEYS[p + 'lessons'] = { kind: 'done' }; KEYS[p + 'srs'] = { kind: 'count' };
    KEYS[p + 'scene'] = { kind: 'list', trim: trimScene }; KEYS[p + 'lessonAt'] = { kind: 'elem', el: 'pos' };
  });

  KEYS['r-srssrs'] = { kind: 'count' }; // 기본기 로드맵 (js/road/road-view.js)

  // ---------- 기록 모양이 맞는 것만 (저장소·붙여 넣은 코드에서 온 값) ----------
  const objList = (v) => (Array.isArray(v) ? v.filter((x) => isObj(x)) : undefined);
  const objMap = (v) => { if (!isObj(v)) return undefined; const o = {}; Object.keys(v).forEach((k) => { if (k !== '__proto__' && (isObj(v[k]) || v[k] === true)) o[k] = v[k] === true ? { at: 0 } : v[k]; }); return o; };
  const numMap = (v) => { const o = {}; if (isObj(v)) Object.keys(v).forEach((k) => { if (k !== '__proto__' && num(v[k]) > 0) o[k] = v[k]; }); return o; };
  function cleanV(key, v) {
    const K = KEYS[key];
    if (v == null) return undefined;
    if (key === 'c-weak') return Array.isArray(v) ? v.filter((x) => Array.isArray(x) && typeof x[0] === 'string') : undefined;
    if (K.kind === 'list') return objList(v);
    if (K.kind === 'days') return Array.isArray(v) ? v.filter((x) => /^\d{4}-\d\d-\d\d$/.test(x)) : undefined;
    if (K.kind === 'done' || K.kind === 'count' || key === 't-view' || key === 'decide' || key === 'decide-note') return objMap(v);
    if (K.kind === 'flags' || key === 'h-check') return isObj(v) ? v : undefined;
    if (K.kind === 'flag') return v ? v : undefined;
    if (K.el === 'fav') return Array.isArray(v) ? elemOf.fav.back(elemOf.fav.out(v)) : undefined;
    if (K.el === 'pos') return isObj(v) ? { last: typeof v.last === 'string' ? v.last : null, pos: numKeep(v.pos) } : undefined;
    if (K.kind === 'game') return isObj(v) ? v : undefined;
    if (K.obj) return isObj(v) ? v : undefined;
    return key === 'curLastKey' ? (typeof v === 'string' ? v : undefined) : typeof v === 'number' ? v : undefined;
  }
  function numKeep(v) { const o = {}; if (isObj(v)) Object.keys(v).forEach((k) => { if (k !== '__proto__' && typeof v[k] === 'number') o[k] = v[k]; }); return o; }
  function clean(key, d) {
    if (!KEYS[key] || !isObj(d)) return {};
    return pack({ v: cleanV(key, d.v), t: num(d.t), z: num(d.z), zg: numMap(d.zg), e: numMap(d.e) });
  }
  function pack(x) { // 빈 칸은 뺀다
    const o = {};
    if (x.v !== undefined && x.v !== null) o.v = x.v;
    if (x.t) o.t = x.t; if (x.z) o.z = x.z;
    if (x.zg && Object.keys(x.zg).length) o.zg = x.zg;
    if (x.e && Object.keys(x.e).length) o.e = x.e;
    return o;
  }

  // ---------- 종류마다 합치기 ----------
  const group = MT.resultGroup; // 훈련 기록: 리노 / 퇴근 후 / 나머지는 따로 지울 수 있다
  function list(a, b, trim, cut) {
    const m = {};
    (a || []).concat(b || []).forEach((r) => { if (cut(r)) return; const k = timeOf(r) + '/' + (Array.isArray(r) ? canon(r) : r.id || r.lv || r.tech || ''); m[k] = m[k] ? bigger(m[k], r) : r; });
    return trim(Object.keys(m).sort().map((k) => m[k]).sort((x, y) => timeOf(x) - timeOf(y)));
  }
  function byKey(a, b, f) { const o = {}; Object.keys(a || {}).concat(Object.keys(b || {})).forEach((k) => { if (k in o || k === '__proto__') return; const x = a && a[k], y = b && b[k]; o[k] = x == null ? y : y == null ? x : f(x, y); }); return o; }
  const done1 = (x, y) => { const w = num(x.at) === num(y.at) ? bigger(x, y) : num(x.at) > num(y.at) ? x : y; return x.correct || y.correct ? Object.assign({}, w, { correct: true }) : w; };
  const count1 = (x, y) => (num(x.n) !== num(y.n) ? (num(x.n) > num(y.n) ? x : y) : num(x.due) !== num(y.due) ? (num(x.due) > num(y.due) ? x : y) : bigger(x, y));
  const maxEach = (x, y) => (isObj(x) && isObj(y) ? byKey(x, y, (p, q) => (typeof p === 'number' && typeof q === 'number' ? Math.max(p, q) : bigger(p, q))) : typeof x === 'number' && typeof y === 'number' ? Math.max(x, y) : bigger(x, y));
  function game(key, a, b, ta, tb) {
    if (!a || !b) return a || b;
    const o = byKey(a, b, bigger), keep = (l) => (key === 'game-pair' ? l.slice(-30) : MT.trimKeepBest(l, 30, (d) => d.lv, (d) => d.parts && d.parts.sum)), no = () => false;
    o.days = list(objList(a.days), objList(b.days), keep, no);
    if (a.drills || b.drills) o.drills = list(objList(a.drills), objList(b.drills), (l) => { const left = {}; l.forEach((x) => { left[x.tech] = (left[x.tech] || 0) + 1; }); return l.filter((x) => left[x.tech]-- <= 20); }, no);
    ['codex', 'best', 'todayDone', 'reflect'].forEach((k) => { if (a[k] || b[k]) o[k] = byKey(a[k], b[k], maxEach); });
    if (a.tech || b.tech) o.tech = byKey(a.tech, b.tech, count1);
    if (a.cleared || b.cleared) o.cleared = [0, 1, 2].map((i) => Math.max(num((a.cleared || [])[i]), num((b.cleared || [])[i])));
    if (a.rec || b.rec) o.rec = Math.max(num(a.rec), num(b.rec));
    // 하루 실전의 단계는 사용자가 고르는 값 → 나중에 바꾼 쪽. 나머지는 열린 단계 → 큰 쪽
    o.level = key === 'day-run' && ta !== tb ? (ta > tb ? a : b).level : Math.max(num(a.level), num(b.level));
    return o;
  }
  function elem(K, a, b, z) {
    const E = elemOf[K.el], va = E.out(a.v), vb = E.out(b.v), ea = a.e || {}, eb = b.e || {}, m = {}, e = {};
    Object.keys(Object.assign({}, va, vb, ea, eb)).forEach((k) => {
      let sa = num(ea[k]), sb = num(eb[k]), ha = k in va, hb = k in vb;
      if (z && sa <= z) { ha = false; sa = 0; } if (z && sb <= z) { hb = false; sb = 0; } // 지우기 전 것
      const s = Math.max(sa, sb); if (s) e[k] = s;
      if (sa > sb ? ha : sb > sa ? hb : ha || hb) m[k] = sa > sb ? va[k] : sb > sa ? vb[k] : ha && hb ? bigger(va[k], vb[k]) : ha ? va[k] : vb[k];
      if (K.best && ha && hb) m[k] = Object.assign({}, m[k], { best: Math.max(num(va[k].best), num(vb[k].best)), n: Math.max(num(va[k].n), num(vb[k].n)) }); // 최고점은 어느 기기 것이든 남긴다
    });
    return { m: m, e: e };
  }
  function merge(key, A, B) {
    const K = KEYS[key]; if (!K) return {};
    const z = Math.max(num(A.z), num(B.z)), zg = byKey(A.zg || {}, B.zg || {}, Math.max), has = (x) => x.v !== undefined;
    // 나중에 지운 쪽이 있으면: 시각이 있는 기록은 지운 뒤 것만, 시각이 없는 기록은 지운 쪽 것만 남긴다
    const old = (x) => num(x.z) < z, live = (x) => (old(x) ? undefined : x.v);
    const cut = (r) => { const t = timeOf(r); return (!!z && t <= z) || (key === 'results' && !!num(zg[group(r)]) && t <= zg[group(r)]); };
    const both = (f) => { const x = live(A), y = live(B); return x === undefined ? y : y === undefined ? x : f(x, y); };
    const o = { z: z, zg: zg };
    if (K.kind === 'list') o.v = has(A) || has(B) ? list(A.v, B.v, K.trim, cut) : undefined;
    else if (K.kind === 'days') o.v = both((x, y) => Array.from(new Set(x.concat(y))).sort().slice(-400));
    else if (K.kind === 'done') { const f = (v) => { if (!z || !v) return v; const r = {}; Object.keys(v).forEach((k) => { if (num(v[k].at) > z) r[k] = v[k]; }); return r; }; o.v = has(A) || has(B) ? byKey(f(A.v), f(B.v), done1) : undefined; }
    else if (K.kind === 'count') o.v = both((x, y) => byKey(x, y, count1));
    else if (K.kind === 'flags') o.v = both((x, y) => byKey(x, y, bigger));
    else if (K.kind === 'flag') o.v = both(bigger);
    else if (K.kind === 'elem') {
      const r = elem(K, A, B, z), any = has(A) || has(B); o.e = r.e;
      if (K.el === 'pos') { const w = live(A) === undefined ? B : live(B) === undefined ? A : num(A.t) !== num(B.t) ? (num(A.t) > num(B.t) ? A : B) : bigger(A.v.last, B.v.last) === A.v.last ? A : B; o.t = Math.max(old(A) ? 0 : num(A.t), old(B) ? 0 : num(B.t)); o.v = any ? { last: (live(w) || {}).last || null, pos: r.m } : undefined; }
      else o.v = any ? elemOf[K.el].back(r.m) : undefined;
    } else if (K.kind === 'last') { o.t = Math.max(old(A) ? 0 : num(A.t), old(B) ? 0 : num(B.t)); o.v = both((x, y) => (num(A.t) === num(B.t) ? bigger(x, y) : num(A.t) > num(B.t) ? x : y)); }
    else if (K.kind === 'game') { o.t = Math.max(old(A) ? 0 : num(A.t), old(B) ? 0 : num(B.t)); o.v = both((x, y) => game(key, x, y, num(A.t), num(B.t))); }
    return pack(o);
  }

  // ---------- 바뀐 때 적기 (core.js의 저장이 부른다) : 시각이 필요한 종류만 ----------
  function mark(meta, key, prev, next, now) {
    const K = KEYS[key]; if (!K) return false;
    const m = meta[key] || {};
    if (next === undefined) { meta[key] = { z: now }; return true; } // 지움
    if (K.kind === 'last' || K.kind === 'game' || K.el === 'pos') m.t = now;
    if (K.kind === 'elem') {
      const E = elemOf[K.el], a = E.out(prev), b = E.out(next); m.e = m.e || {};
      Object.keys(Object.assign({}, a, b)).forEach((k) => { if (canon(a[k]) !== canon(b[k])) m.e[k] = now; });
    }
    if (!Object.keys(m).length) return false;
    meta[key] = m; return true;
  }

  MT.syncMerge = { KEYS: KEYS, merge: merge, clean: clean, canon: canon, mark: mark, pack: pack };
})(typeof window !== 'undefined' ? window : globalThis);
