/* 휴대폰·태블릿에 앱으로 설치: 설치 단추(안드로이드 크롬·삼성 인터넷·PC 크롬/엣지/브레이브) + 아이폰·아이패드 안내.
   claude.ai 미리보기 안처럼 설치가 안 되는 곳에서는 조용히 넘어간다. */
(function () {
  const MT = window.MT;
  let deferred = null;
  const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  try {
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
    }
  } catch (e) { /* 막힌 곳(미리보기 틀 등) */ }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; document.querySelectorAll('.inst-btn').forEach((b) => { b.hidden = false; }); });
  window.addEventListener('appinstalled', () => { deferred = null; document.querySelectorAll('.inst-card').forEach((c) => c.remove()); });

  // 홈 화면에 넣을 카드. 이미 설치해 연 경우·설치가 불가능한 틀 안에서는 null.
  MT.installCard = function (h) {
    if (standalone()) return null;
    let inFrame = false; try { inFrame = window.self !== window.top; } catch (e) { inFrame = true; }
    if (inFrame || location.protocol === 'file:') return null;
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const btn = h('button', { class: 'btn inst-btn', type: 'button', hidden: !deferred, onclick: async () => {
      if (!deferred) return; deferred.prompt(); try { await deferred.userChoice; } catch (e) { /* 무시 */ } deferred = null; btn.hidden = true;
    } }, ['앱으로 설치']);
    return h('div', { class: 'card inst-card' }, [
      h('b', null, ['휴대폰·태블릿에 앱으로 설치']),
      h('p', { class: 'muted' }, ['설치하면 홈 화면 아이콘으로 바로 열리고, 인터넷이 없어도 레슨·훈련를 할 수 있습니다. 기록은 그 기기에 저장되고, 다른 기기와는 "진도 맞추기"에서 코드로 옮깁니다.']),
      btn,
      h('details', null, [h('summary', null, ['단추가 안 보이면 직접 설치하는 법']), h('ul', { class: 'inst-how' }, ios ? [
        h('li', null, ['사파리에서 열고 아래(아이패드는 위) ', h('b', null, ['공유 □↑']), ' → ', h('b', null, ['홈 화면에 추가'])]),
      ] : [
        h('li', null, [h('b', null, ['크롬']), ': 오른쪽 위 ⋮ → ', h('b', null, ['앱 설치']), ' 또는 ', h('b', null, ['홈 화면에 추가'])]),
        h('li', null, [h('b', null, ['삼성 인터넷']), ': 아래 ≡ → ', h('b', null, ['현재 페이지 추가 → 홈 화면'])]),
        h('li', null, [h('b', null, ['PC 크롬·엣지·브레이브']), ': 주소창 오른쪽 설치 아이콘(⊕)']),
      ])]),
    ]);
  };
})();
