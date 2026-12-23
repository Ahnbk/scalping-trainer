/* 폰·컴 진도 맞추기: 앱 페이지(claude.ai)의 내 비공개 저장소와 이 기기의 기록을 합친다. 저장소가 없는 곳에서는 지금처럼 기기에만 저장.
   합치는 규칙은 merge.js, 화면은 sync-view.js. 계획: docs/plans/v26_sync_plan.md */
(function (root) {
  'use strict';
  const MT = root.MT, S = MT.syncMerge, KEYS = Object.keys(S.KEYS);
  const META = '_sync', WAIT = 1500, MAX_BYTES = 240000; // 문서 한도 256KB보다 조금 작게
  const Y = MT.sync = { state: 'off', at: 0, note: '', got: 0 };
  let col = null, remote = null, queue = new Set(), timer = null, busy = false, fails = 0, watchers = [], sent = [];

  const now = () => Date.now();
  const meta = () => MT.store.get(META, {});
  const local = (key, m) => S.clean(key, Object.assign({}, (m || meta())[key], { v: MT.store.get(key) }));
  Y.watch = (f) => { watchers.push(f); return () => { watchers = watchers.filter((x) => x !== f); }; };
  function say(state, note) { Y.state = state; Y.note = note || ''; if (state === 'ok') Y.at = now(); watchers.forEach((f) => { try { f(); } catch (e) { /* 표시 오류가 맞추기를 멈추지 않게 */ } }); }

  // ---------- 이 기기에서 바뀐 것 (core.js 저장이 부른다) ----------
  MT.syncNote = function (key, prev, next) {
    if (!S.KEYS[key]) return;
    const m = meta();
    if (S.mark(m, key, prev, next, now())) MT.store.raw(META, m);
    want(key);
  };
  MT.syncCut = function (group) { // 훈련 기록 일부 지움
    const m = meta(), r = m.results = m.results || {};
    r.zg = Object.assign({}, r.zg, { [group]: now() });
    MT.store.raw(META, m); want('results');
  };
  function want(key) { if (!remote) return; queue.add(key); if (Y.state === 'ok') say('saving'); later(WAIT); }
  function later(ms) { if (busy) return; clearTimeout(timer); timer = setTimeout(flush, ms); }

  // ---------- 합친 값을 이 기기에 적기 ----------
  function apply(key, M) {
    if (!MT.store.raw(key, M.v)) return false;
    const m = meta(), x = Object.assign({}, M), z = +(m[key] || {}).z || 0; delete x.v;
    if (Object.keys(x).length) m[key] = x; else delete m[key];
    const ok = MT.store.raw(META, m);
    if ((+x.z || 0) > z && MT.syncWiped) { try { MT.syncWiped(key, x.z); } catch (e) { /* 딸린 기록 정리가 맞추기를 막지 않게 */ } } // 다른 기기에서 지웠다는 소식
    return ok;
  }
  function mergeIn(from) { // from = { 기록 이름: 묶음 } → 이 기기에서 달라진 기록 이름들
    const changed = [];
    Object.keys(from).forEach((key) => {
      if (!S.KEYS[key]) return;
      try {
        const L = local(key), M = S.merge(key, L, from[key]);
        if (S.canon(M) !== S.canon(L) && apply(key, M)) changed.push(key);
      } catch (e) { /* 모양이 깨진 기록 하나가 나머지를 막지 않게 */ }
    });
    return changed;
  }
  function pull(keys) {
    const from = {}; keys.forEach((k) => { from[k] = remote[k] || {}; });
    const changed = mergeIn(from);
    keys.forEach((k) => { try { if (S.canon(local(k)) !== S.canon(remote[k] || {})) queue.add(k); } catch (e) { /* 건너뜀 */ } });
    if (changed.length) { Y.got += changed.length; redraw(); }
    if (queue.size) { say('saving'); later(WAIT); } else if (!busy) say('ok');
  }

  // 보고만 있는 화면이면 다시 그린다. 훈련·문제·레슨 중이거나 글을 쓰는 중에는 그대로 두고 다음 화면부터 반영
  function redraw() {
    if (typeof document === 'undefined' || !MT.routeAgain) return;
    if (MT.curriculum && MT.curriculum.renderRibbon) { try { MT.curriculum.renderRibbon(); } catch (e) { /* 무시 */ } }
    const a = document.activeElement, hash = (root.location.hash || '#home').slice(1);
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
    if (!/^((s|c|t|h|l|w)\/)?(home|learn|stats|train)$|^(curriculum|s|c|t|h|l|w)$|^book(\/\d+)?$|^train\/by\/[a-z]+$/.test(hash) || document.querySelector('.pop, #sheet:not([hidden])')) return;
    const y = root.scrollY, folds = () => Array.from(document.querySelectorAll('#view details')), was = folds().map((d) => d.open);
    MT.routeAgain();
    const after = folds(); if (after.length === was.length) after.forEach((d, i) => { d.open = was[i]; }); // 펼쳐 둔 칸은 그대로
    root.scrollTo(0, y);
  }

  // ---------- 올리기: 한 번에 하나씩, 바뀐 것만 ----------
  async function flush() {
    clearTimeout(timer);
    if (busy || !col || !remote) return;
    busy = true;
    try {
      while (queue.size) {
        const key = queue.values().next().value; queue.delete(key);
        const M = S.merge(key, local(key), remote[key] || {});
        if (!Object.keys(M).length || S.canon(M) === S.canon(remote[key] || {})) continue;
        const text = JSON.stringify(Object.assign({ k: key, s: 1 }, M));
        if (new Blob([text]).size > MAX_BYTES) { Y.big = key; continue; }
        sent = sent.filter((t) => t > now() - 60000); // 두 기기가 서로 되쓰는 일이 생겨도 1분 80번에서 멈춤
        if (sent.length >= 80) { queue.add(key); busy = false; say('wait', '잠시 뒤 다시 올립니다.'); return later(60000); }
        sent.push(now());
        const seen = remote; // 올리는 사이 저장소 소식이 왔으면 그 소식이 맞다 (다른 기기가 동시에 올린 경우)
        try { await col.doc(key).set(JSON.parse(text)); if (remote === seen && remote) remote[key] = M; fails = 0; } catch (e) { queue.add(key); throw e; }
      }
      busy = false;
      if (remote) say('ok');
    } catch (e) {
      busy = false; fails++;
      const code = e && e.code;
      if (code === 'invalid_argument' || code === 'quota_exceeded' || code === 'revoked' || code === 'not_granted' || code === 'capability_disabled' || code === 'capability_removed') { stop(code === 'quota_exceeded' ? '저장소가 가득 찼습니다.' : '저장소에 쓸 수 없습니다.'); return; }
      say('wait', '연결이 끊겨 잠시 뒤 다시 올립니다.');
      later(Math.min(60000, 4000 * Math.pow(2, Math.min(fails, 4))) + Math.random() * 1000);
    }
  }
  let off = null;
  function stop(note) { if (off) off(); off = null; col = null; remote = null; queue.clear(); clearTimeout(timer); say('fail', note); }

  // ---------- 저장소에 붙기 ----------
  function listen(tries) {
    const slow = setTimeout(() => { if (!remote) say('wait', '저장소 답을 기다리는 중입니다.'); }, 10000);
    off = col.onSnapshot((snap) => {
      if (snap.metadata && snap.metadata.fromCache) return; // 확인되지 않은 옛 사본으로는 판단하지 않는다
      clearTimeout(slow);
      const first = !remote, next = {}, ch = [];
      snap.docs.forEach((d) => { if (S.KEYS[d.id]) next[d.id] = S.clean(d.id, d.data()); });
      KEYS.forEach((k) => { if (first || S.canon(next[k] || {}) !== S.canon(remote[k] || {})) ch.push(k); });
      remote = next; fails = 0;
      if (ch.length) pull(ch); else if (!busy && !queue.size) say('ok');
    }, (e) => {
      clearTimeout(slow);
      if (e && e.code === 'unavailable' && tries < 5) { off = null; remote = null; say('wait', '연결이 끊겨 다시 붙는 중입니다.'); setTimeout(() => { if (col) listen(tries + 1); }, 30000); } else stop('저장소와 연결이 끊겼습니다. 앱을 다시 열면 이어서 맞춥니다.');
    });
  }
  Y.start = async function (claude) {
    if (!claude || typeof claude.use !== 'function') { say('off'); return; }
    say('wait', '저장소에 연결하는 중입니다.');
    try {
      const got = await Promise.all([claude.use('db'), claude.use('user')]), db = got[0], user = got[1];
      const id = user && user.id ? await user.id() : null;
      if (!db || !id) { say('fail', '이 화면에서는 저장소를 쓸 수 없습니다. claude.ai에 로그인해 앱 페이지를 열어 주십시오.'); return; }
      col = db.collection('data/users/' + id);
      listen(0);
    } catch (e) { say('fail', '저장소에 연결하지 못했습니다.'); }
  };
  Y.flush = flush;

  // ---------- 코드로 옮기기 (저장소가 없는 설치 앱 ↔ 앱 페이지) ----------
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); };
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const pipe = async (u8, T) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(T)).arrayBuffer());
  Y.exportText = async function () {
    const m = meta(), d = {};
    KEYS.forEach((k) => { const x = local(k, m); if (Object.keys(x).length) d[k] = x; });
    const u8 = new TextEncoder().encode(JSON.stringify({ app: 'stock-trainer', s: 1, at: now(), d: d }));
    return typeof CompressionStream === 'function' ? 'STK1.' + b64(await pipe(u8, new CompressionStream('gzip'))) : 'STK0.' + b64(u8);
  };
  Y.importText = async function (text) { // { ok, changed: [기록 이름], why }
    const t = String(text || '').replace(/\s+/g, ''), kind = t.slice(0, 5);
    if (kind !== 'STK1.' && kind !== 'STK0.') return { ok: false, why: '진도 코드가 아닙니다. "STK"로 시작하는 글 전체를 붙여 넣어 주십시오.' };
    let o = null;
    try {
      let u8 = unb64(t.slice(5));
      if (kind === 'STK1.') u8 = await pipe(u8, new DecompressionStream('gzip'));
      o = JSON.parse(new TextDecoder().decode(u8));
    } catch (e) { return { ok: false, why: '코드가 중간에 잘렸거나 바뀌었습니다. 다시 복사해 주십시오.' }; }
    if (!o || o.app !== 'stock-trainer' || !o.d || typeof o.d !== 'object') return { ok: false, why: '이 앱의 진도 코드가 아닙니다.' };
    const from = {}; Object.keys(o.d).forEach((k) => { if (S.KEYS[k]) from[k] = S.clean(k, o.d[k]); });
    const changed = mergeIn(from);
    changed.forEach(want);
    return { ok: true, changed: changed };
  };

  if (typeof document !== 'undefined' && root.addEventListener) {
    root.addEventListener('load', () => { Y.start(root.claude); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && queue.size) flush(); });
    root.addEventListener('online', () => { if (queue.size) later(500); });
  }
})(typeof window !== 'undefined' ? window : globalThis);
