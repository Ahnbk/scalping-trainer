/* HTS 사운드·체결 음성 시스템 + 전역 글자 크기·다크 모드 툴바 (AG 제안서 Part 3 & 4).
   - 기본: Web Speech API(ko-KR) 체결 음성 + Web Audio API 합성 효과음 (외부 파일 0KB)
   - 개인 PC 영웅문 .wav/.mp3 연동: 브라우저 IndexedDB에만 로컬 저장 (GitHub 배포 안전) */
(function (root) {
  const MT = root.MT;
  if (!MT) return;

  const SLOTS = [
    ['buy', '매수 체결', '매수 주문이 체결되었습니다'],
    ['sell', '매도 체결', '매도 주문이 체결되었습니다'],
    ['order', '지정가 접수', '주문이 접수되었습니다'],
    ['cancel', '정정 · 취소', '주문이 취소되었습니다'],
    ['vi', 'VI 발동 알림', '변동성 완화장치가 발동되었습니다'],
    ['fail', '체결 불가 경고', ''],
  ];
  const DB_NAME = 'ag-scalp-sound', STORE = 'clips';
  const cfg = () => Object.assign({ on: false, voice: true, vol: 0.85 }, MT.store ? MT.store.get('sound', {}) : {}) // 기본 꺼짐 (사용자가 켬);
  const saveCfg = (c) => { if (MT.store) MT.store.set('sound', c); };

  let ac = null, dbp = null;
  const buffers = {}, customNames = {};

  function ctx() {
    if (!ac && (root.AudioContext || root.webkitAudioContext)) ac = new (root.AudioContext || root.webkitAudioContext)();
    if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
    return ac;
  }
  function openDB() {
    if (dbp || !root.indexedDB) return dbp;
    dbp = new Promise((res) => {
      try {
        const req = root.indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE); };
        req.onsuccess = () => res(req.result);
        req.onerror = () => res(null);
      } catch (e) { res(null); }
    });
    return dbp;
  }
  async function loadAllCustom() {
    const db = await openDB(); if (!db) return;
    const tx = db.transaction(STORE, 'readonly'), st = tx.objectStore(STORE);
    SLOTS.forEach(([k]) => {
      const r = st.get(k);
      r.onsuccess = () => {
        const v = r.result;
        if (v && v.buf) { customNames[k] = v.name || '로컬 파일'; decodeSlot(k, v.buf); }
      };
    });
  }
  function decodeSlot(k, arrBuf) {
    const c = ctx(); if (!c) return Promise.resolve();
    return new Promise((ok) => c.decodeAudioData(arrBuf.slice(0), (b) => { buffers[k] = b; ok(); }, () => ok())); // 다 풀린 뒤에 재생해야 새 파일 소리가 남
  }
  async function setCustomFile(k, file) {
    const buf = await file.arrayBuffer();
    customNames[k] = file.name;
    await decodeSlot(k, buf);
    const db = await openDB(); if (!db) return;
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put({ name: file.name, buf: buf }, k);
  }
  async function clearCustom(k) {
    delete buffers[k]; delete customNames[k];
    const db = await openDB(); if (!db) return;
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(k);
  }

  function beep(freq, dur, type, vol) {
    const c = ctx(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(Math.max(0.01, (vol || 0.4) * 0.25), c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + dur);
  }
  function playBuffer(b, vol) {
    const c = ctx(); if (!c || !b) return false;
    const s = c.createBufferSource(), g = c.createGain();
    s.buffer = b; g.gain.value = vol;
    s.connect(g); g.connect(c.destination); s.start(0);
    return true;
  }
  function speak(text, vol) {
    if (!text || !root.speechSynthesis) return;
    try {
      root.speechSynthesis.cancel();
      const u = new root.SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR'; u.rate = 1.25; u.volume = vol;
      root.speechSynthesis.speak(u);
    } catch (e) { /* 무시 */ }
  }

  MT.sound = {
    unlock() { ctx(); },
    play(key, force) { // force: 설정 창의 [테스트]는 꺼져 있어도 들려줌
      const c = cfg();
      if (!c.on && !force) return;
      if (buffers[key] && playBuffer(buffers[key], c.vol)) return;
      if (key === 'buy') { beep(880, 0.08, 'triangle', c.vol); setTimeout(() => beep(1174, 0.1, 'triangle', c.vol), 70); if (c.voice) speak('매수 주문이 체결되었습니다', c.vol); }
      else if (key === 'sell') { beep(784, 0.08, 'triangle', c.vol); setTimeout(() => beep(587, 0.11, 'triangle', c.vol), 70); if (c.voice) speak('매도 주문이 체결되었습니다', c.vol); }
      else if (key === 'order') { beep(660, 0.06, 'sine', c.vol); }
      else if (key === 'cancel') { beep(440, 0.08, 'sine', c.vol); }
      else if (key === 'vi') { beep(1046, 0.12, 'square', c.vol * 0.7); setTimeout(() => beep(1046, 0.16, 'square', c.vol * 0.7), 160); }
      else if (key === 'fail') { beep(240, 0.16, 'sawtooth', c.vol * 0.6); }
      else if (key === 'tick') { beep(920, 0.04, 'sine', c.vol * 0.5); }
    },
    openModal() {
      const h = (...a) => MT.h(...a);
      const old = document.querySelector('.dy-plan-pop.ag-snd-m'); if (old) old.remove();
      const wrap = h('div', { class: 'dy-plan-pop ag-snd-m', onclick: (e) => { if (e.target === wrap) wrap.remove(); } });
      const box = h('div', { class: 'dy-plan-box', role: 'dialog', 'aria-label': 'HTS 사운드 · 영웅문 음성 설정' });
      const draw = () => {
        const cur = cfg();
        box.replaceChildren(
          h('div', { class: 'dy-stage-h' }, [h('b', null, ['🔊 HTS 사운드 · 영웅문 음성 설정']), h('button', { type: 'button', class: 'btn small ghost', style: 'margin-left:auto', onclick: () => wrap.remove() }, ['✕ 닫기'])]),
          h('p', { class: 'muted small' }, ['기본은 브라우저 한국어 음성 + 합성 효과음입니다. 내 PC의 영웅문 설치 폴더(.wav/.mp3)를 연결하면 이 기기 브라우저(IndexedDB)에만 저장되어 실전처럼 재생됩니다.']),
          h('div', { class: 'dy-row' }, [
            h('label', { class: 'dy-pick' }, [h('input', { type: 'checkbox', checked: cur.on, onchange: (e) => { cur.on = e.target.checked; saveCfg(cur); draw(); } }), ' 사운드 켜기']),
            h('label', { class: 'dy-pick' }, [h('input', { type: 'checkbox', checked: cur.voice, onchange: (e) => { cur.voice = e.target.checked; saveCfg(cur); draw(); } }), ' 기본 체결 음성(TTS)']),
          ]),
          h('div', null, SLOTS.map(([k, label]) => {
            const inp = h('input', { type: 'file', accept: 'audio/*,.wav,.mp3', hidden: true, onchange: async (e) => { if (e.target.files[0]) { await setCustomFile(k, e.target.files[0]); draw(); MT.sound.play(k, true); } } });
            return h('div', { class: 'dy-snd-row' }, [
              h('div', null, [h('b', null, [label]), h('div', { class: 'muted small' }, [customNames[k] ? '연결됨: ' + customNames[k] : '기본 사운드 사용 중'])]),
              h('div', { class: 'dy-chips' }, [
                inp,
                h('button', { type: 'button', class: 'btn small ghost', onclick: () => MT.sound.play(k, true) }, ['▶ 테스트']),
                h('button', { type: 'button', class: 'btn small', onclick: () => inp.click() }, ['파일 연결']),
                customNames[k] ? h('button', { type: 'button', class: 'btn small ghost', onclick: async () => { await clearCustom(k); draw(); } }, ['해제']) : null,
              ].filter(Boolean)),
            ]);
          })),
        );
      };
      draw(); wrap.append(box); document.body.append(wrap);
    },
  };

  // 전역 툴바(글자 크기 가/가+/가++ · HTS 다크 모드 · 🔊 사운드)
  function initUI() {
    if (typeof document === 'undefined') return;
    loadAllCustom();
    const FS = ['', 'lg', 'xl'], FSL = { '': '가', lg: '가+', xl: '가++' };
    let fs = (MT.store && MT.store.get('fs', '')) || '';
    let dark = !!(MT.store && MT.store.get('dark', false));
    const apply = () => {
      if (fs) document.documentElement.setAttribute('data-fs', fs); else document.documentElement.removeAttribute('data-fs');
      if (dark) document.documentElement.setAttribute('data-theme', 'dark'); else document.documentElement.removeAttribute('data-theme');
    };
    apply();
    const bar = document.querySelector('.practice-bar');
    if (!bar || bar.querySelector('.ag-tools')) return;
    const h = (...a) => MT.h(...a);
    const bFs = h('button', { type: 'button', class: 'ag-tbtn', title: '글자 크기 조절', onclick: () => { fs = FS[(FS.indexOf(fs) + 1) % FS.length]; if (MT.store) MT.store.set('fs', fs); apply(); bFs.textContent = FSL[fs]; bFs.classList.toggle('on', !!fs); } }, [FSL[fs]]);
    bFs.classList.toggle('on', !!fs);
    const bDk = h('button', { type: 'button', class: 'ag-tbtn' + (dark ? ' on' : ''), title: 'HTS 다크 모드', onclick: () => { dark = !dark; if (MT.store) MT.store.set('dark', dark); apply(); bDk.textContent = dark ? '☀ 라이트' : '🌙 다크'; bDk.classList.toggle('on', dark); } }, [dark ? '☀ 라이트' : '🌙 다크']);
    const bSn = h('button', { type: 'button', class: 'ag-tbtn', title: 'HTS 사운드·영웅문 음성 설정', onclick: () => MT.sound.openModal() }, ['🔊 사운드']);
    bar.append(h('span', { class: 'ag-tools' }, [bFs, bDk, bSn]));
    document.addEventListener('pointerdown', () => MT.sound.unlock(), { once: true });
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initUI); else initUI();
  }
})(typeof window !== 'undefined' ? window : globalThis);
