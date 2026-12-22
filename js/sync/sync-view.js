/* 진도 맞추기 화면 (#sync)과 상태 단추. 계산·통신은 sync.js */
(function (root) {
  'use strict';
  const MT = root.MT, Y = MT.sync, h = (...a) => MT.h(...a);
  const hm = (t) => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const SHORT = { off: () => '📱 진도 옮기기', wait: () => '☁ 진도 연결 중…', saving: () => '☁ 진도 올리는 중…', ok: () => '☁ 폰·컴 진도 같음 ✓ ' + hm(Y.at), fail: () => '⚠ 진도 맞추기 안 됨' };
  const LONG = {
    off: () => ['이 주소에서는 자동으로 맞춰지지 않습니다', '기록은 이 기기에 저장됩니다. 아래 코드로 다른 기기에 옮길 수 있습니다. 자동으로 맞추려면 폰과 컴 모두 claude.ai의 앱 페이지로 여십시오.'],
    wait: () => ['연결 중입니다', (Y.note || '') + ' 그동안의 기록은 이 기기에 저장되고, 연결되면 올라갑니다.'],
    saving: () => ['올리는 중입니다', '방금 바뀐 기록을 올리고 있습니다. 보통 몇 초 걸립니다.'],
    ok: () => ['폰과 컴의 진도가 같습니다', hm(Y.at) + '에 맞췄습니다. 따로 할 일은 없습니다. 같은 Claude 계정으로 앱 페이지를 열면 이어서 할 수 있습니다.'],
    fail: () => ['지금은 맞추지 못합니다', (Y.note || '') + ' 기록은 이 기기에 그대로 저장됩니다. 급하면 아래 코드로 옮기십시오.'],
  };
  Y.chip = function () { return h('a', { class: 'sync-chip', href: '#sync', 'data-sync': Y.state }, [SHORT[Y.state]()]); };
  function paint() {
    document.querySelectorAll('.sync-chip').forEach((c) => { c.dataset.sync = Y.state; c.textContent = SHORT[Y.state](); });
    const box = document.getElementById('sync-now'); if (box) box.replaceChildren(...now());
  }
  function now() { const x = LONG[Y.state](); return [h('b', null, [x[0]]), h('p', null, [x[1]]), Y.big ? h('p', null, ['⚠ 기록 하나(' + Y.big + ')가 너무 커서 올리지 못했습니다.']) : null].filter(Boolean); }
  Y.watch(paint);

  // 무엇이 옮겨졌는지 사람이 읽을 말로
  const NAME = [[/lessons$/, '마친 레슨'], [/lessonAt$/, '읽던 위치'], [/srs$/, '복습 문제'], [/scene$/, '장면 훈련 점수'], [/^results$/, '훈련 점수'], [/run$|^game/, '하루 실전·게임'], [/^favorites$/, '즐겨찾기'], [/^t-view$/, '매매 일지'], [/^days$/, '연속 학습일']];
  const names = (keys) => Array.from(new Set(keys.map((k) => (NAME.find((n) => n[0].test(k)) || [0, '그 밖의 기록'])[1])));

  Y.view = function (view) {
    let inFrame = false; try { inFrame = root.self !== root.top; } catch (e) { inFrame = true; }
    let code = '';
    const msg = h('p', { class: 'sync-msg', 'aria-live': 'polite' }), tell = (t, bad) => { msg.textContent = t; msg.classList.toggle('bad', !!bad); };
    const area = h('textarea', { id: 'sync-code', rows: '4', 'aria-label': '다른 기기에서 복사한 진도 코드', placeholder: '다른 기기에서 복사한 코드를 여기에 붙여 넣기 (STK로 시작)' });
    const make = () => Y.exportText().then((t) => { code = t; copy.disabled = false; if (save) save.disabled = false; size.textContent = '코드 길이 ' + MT.fmt(t.length) + '자. 메신저에서 잘리면 파일로 옮기십시오.'; }).catch(() => tell('코드를 만들지 못했습니다.', true));
    const size = h('p', { class: 'muted small' }, ['코드를 만드는 중…']);
    const copy = h('button', { class: 'btn', type: 'button', disabled: true, onclick: () => {
      const done = () => tell('✓ 복사했습니다. 다른 기기의 이 화면에 붙여 넣으십시오.');
      const hand = () => { area.value = code; area.focus(); area.select(); tell('자동 복사가 막혀 아래 칸에 코드를 넣었습니다. 전체를 직접 복사하십시오.', true); };
      try { navigator.clipboard.writeText(code).then(done, hand); } catch (e) { hand(); }
    } }, ['내 진도 코드 복사']);
    const save = inFrame ? null : h('button', { class: 'btn ghost', type: 'button', disabled: true, onclick: () => {
      const u = URL.createObjectURL(new Blob([code], { type: 'text/plain' })), a = h('a', { href: u, download: 'stock-trainer-progress-' + MT.dayKey() + '.txt' });
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); tell('✓ 파일로 저장했습니다.');
    } }, ['파일로 저장']);
    const take = async (t) => {
      const r = await Y.importText(t);
      if (!r.ok) return tell(r.why, true);
      area.value = ''; make();
      tell(r.changed.length ? '✓ 합쳤습니다: ' + names(r.changed).join(' · ') + '. 이 기기에 있던 기록도 그대로입니다.' : '✓ 이미 같은 진도입니다. 바뀐 것이 없습니다.');
    };
    const file = h('input', { type: 'file', id: 'sync-file', accept: '.txt,text/plain', onchange: async (e) => { const f = e.target.files[0]; if (f) { if (f.size > 3e6) tell('진도 파일이 아닙니다.', true); else await take(await f.text()); } e.target.value = ''; } });
    MT.put(view, h('h1', null, ['폰·컴 진도 맞추기']),
      h('div', { class: 'card sync-now', id: 'sync-now', 'aria-live': 'polite' }, now()),
      h('h2', null, ['함께 쓰는 기록']),
      h('ul', null, [
        h('li', null, ['커리큘럼 진도, 마친 레슨, 읽던 카드 위치, 즐겨찾기, 복습 문제']),
        h('li', null, ['훈련·장면 점수, 하루 실전과 게임 기록, 매매 일지, HTS 세팅 체크']),
      ]),
      h('p', { class: 'muted' }, ['양쪽 기록을 합칩니다. 어느 쪽에서든 마친 레슨은 마친 것으로 남습니다. 기록 지우기를 누르면 다른 기기에서도 지워집니다. 소리·어두운 화면·속도 같은 설정과 하루 실전을 하다 만 자리는 기기마다 따로입니다.']),
      h('h2', null, ['코드로 옮기기']),
      h('p', { class: 'muted' }, ['홈 화면에 설치한 앱처럼 자동으로 안 맞는 곳에서 씁니다. 덮어쓰지 않고 합칩니다.']),
      h('div', { class: 'c-btns' }, [copy, save].filter(Boolean)), size,
      h('label', { class: 'sync-l', for: 'sync-code' }, ['다른 기기의 코드 넣기']), area,
      h('div', { class: 'c-btns' }, [h('button', { class: 'btn', type: 'button', onclick: () => take(area.value) }, ['이 기기에 합치기']),
        h('label', { class: 'btn ghost sync-file' }, ['파일에서 넣기', file])]),
      msg);
    make();
  };
})(typeof window !== 'undefined' ? window : globalThis);
