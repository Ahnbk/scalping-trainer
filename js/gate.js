/* 입장 코드: 새 기기에서 처음 열 때 한 번만 묻는다. 이미 쓰던 기기(저장된 기록이 있음)는 묻지 않는다.
   반드시 core.js보다 먼저 불러온다 (core.js가 저장소에 첫 표시를 남기기 전에 새 기기인지 본다).
   공개 저장소라 가벼운 자물쇠다: 코드는 적지 않고 계산한 값만 둔다. 코드를 바꾸려면
   node -e "console.log(require('./js/gate.js').hash('새코드'))" 로 나온 값을 HASH에 넣는다. */
(function () {
  const HASH = 'c9c47b62ba1ef0bd';
  const PFX = 'scalping-trainer:', KEY = PFX + 'gate', OLD = 'manju' + '-trainer:';
  const clean = (s) => String(s == null ? '' : s).normalize('NFKC').replace(/\s+/g, '').toLowerCase();
  function hash(code) {
    let s = 'st-gate|' + clean(code), a = 0x811c9dc5, b = 0x1b873593;
    for (let n = 0; n < 20000; n++) {
      for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ (c + n), 2654435761); b ^= b >>> 13; }
      if (n === 0) s = s.slice(8);
      if (!s) s = '-';
    }
    return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
  }
  const check = (code, want) => hash(code) === (want || HASH);
  // 'ok' 바로 열기 / 'need' 코드 묻기. 새 기기는 'need'를 남겨, 새로고침으로 지나가지 못하게 한다.
  function decide(ls) {
    try {
      const v = ls.getItem(KEY);
      if (v === 'ok' || v === 'need') return v;
      let used = false;
      for (let i = 0; i < ls.length; i++) { const k = ls.key(i) || ''; if (k.indexOf(PFX) === 0 || k.indexOf(OLD) === 0) used = true; }
      ls.setItem(KEY, used ? 'ok' : 'need');
      return used ? 'ok' : 'need';
    } catch (e) { return 'need'; }
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { hash, check, decide }; return; }

  let store = null; try { store = window.localStorage; } catch (e) { /* 저장이 막힌 곳 */ }
  // 주인만 여는 비공개 미리보기 틀 안에서는 묻지 않는다 (공개 주소를 틀에 넣은 경우는 묻는다)
  let framed = false; try { framed = window.self !== window.top; } catch (e) { framed = true; }
  if (framed && !/\.github\.io$/.test(location.hostname)) return;
  if (decide(store) === 'ok') return;

  const root = document.documentElement;
  root.classList.add('gate-on');
  const box = document.createElement('div');
  box.className = 'gate';
  box.innerHTML = '<form class="card gate-card" novalidate><img src="icons/icon-192.png" alt="" width="56" height="56"><h1>스캘핑 매매 연습</h1>'
    + '<label for="gate-in">입장 코드를 입력해 주십시오</label>'
    + '<input id="gate-in" type="text" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" aria-describedby="gate-msg">'
    + '<p id="gate-msg" class="gate-msg" role="alert"></p><button class="btn big" type="submit">들어가기</button>'
    + '<p class="muted gate-note">이 기기에서 처음 한 번만 묻습니다.</p></form>';
  document.body.prepend(box);
  const inp = box.querySelector('input'), msg = box.querySelector('.gate-msg');
  inp.addEventListener('input', () => { msg.textContent = ''; inp.removeAttribute('aria-invalid'); });
  box.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!clean(inp.value)) { msg.textContent = '코드를 입력해 주십시오.'; inp.focus(); return; }
    if (!check(inp.value)) { msg.textContent = '✗ 코드가 맞지 않습니다. 다시 입력해 주십시오.'; inp.setAttribute('aria-invalid', 'true'); inp.select(); return; }
    try { store.setItem(KEY, 'ok'); } catch (err) { /* 저장이 막히면 열 때마다 묻는다 */ }
    box.remove(); root.classList.remove('gate-on');
    window.dispatchEvent(new Event('hashchange')); // 가려진 동안 그린 화면을 제 크기로 다시
  });
  inp.focus();
})();
