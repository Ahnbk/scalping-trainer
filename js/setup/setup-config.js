/* HTS 세팅 — ② 설정 따라 하기 (#h/train/config[/practice]).
   가상 설정 창의 단추를 직접 바꾼다. 가이드: 바꿀 곳 하나만 주황 테두리로 짚고, 맞게 바꾸면 까닭을 보여 준 뒤 다음 곳으로.
   연습: 목표만 글로 보고 모든 창을 맞춘 뒤 [채점]. 잘못된 설정(비율 단추 등)은 통과하지 않는다. */
(function (root) {
  const MT = root.MT;
  const S = MT.setup;
  const h = (...a) => MT.h(...a);

  // 조절 하나 = { k, type: seg|check|multi|btn, label, opts, def, target, ok 맞췄을 때 까닭, bad 틀렸을 때 }
  S.PANELS = [
    { id: 'order', win: '주문·호가창 [8283] 설정', goal: '한 번 누름에 들어가는 돈이 늘 같게, 실수 주문이 바로 나가지 않게, 호가는 넓게, 아래에 흐름도 보이게', ctl: [
      { k: 'btns', type: 'seg', label: '주문 단추', opts: ['비율 19% · 49% · 98%', '고정 금액 50만 · 100만 · 500만'], def: 0, target: 1, ok: '시드가 늘어도 한 번에 들어가는 돈이 그대로입니다.', bad: '비율 단추는 예수금이 늘수록 커져 몰빵이 됩니다.' },
      { k: 'click', type: 'seg', label: '주문 방식', opts: ['원클릭', '더블클릭'], def: 0, target: 1, ok: '두 번 눌러야 주문 — 손이 미끄러져도 바로 체결되지 않습니다.', bad: '원클릭은 익숙해진 뒤의 선택입니다.' },
      { k: 'depth', type: 'seg', label: '호가 단계', opts: ['5단계', '10단계'], def: 0, target: 1, ok: '위아래 10단계 잔량으로 벽이 어디 있는지 봅니다.', bad: '5단계로는 위쪽 벽이 잘 안 보입니다.' },
      { k: 'mini', type: 'check', label: '아래 미니 차트', def: false, target: true, ok: '호가와 흐름을 한 창에서 봅니다.', bad: '호가만 보면 흐름(추세)을 놓칩니다.' },
    ] },
    { id: 'tick', win: '순간체결량 [0148]·[1413] 설정', goal: '큰 체결만 (예시 기준 금액), 도배하는 상품 빼기, 귀로도 알기', ctl: [
      { k: 'amt', type: 'seg', label: '기준 금액 (예시)', opts: ['1천만 원', '3천만 원', '5천만 원', '1억 원'], def: 0, target: 2, ok: '자료의 예시 기준입니다. 내 종목의 평소 체결 크기에 맞춰 바꿉니다.', bad: '너무 낮으면 창이 쉴 새 없이 흐르고, 너무 높으면 거의 안 뜹니다. 연습 기준은 5천만 원.' },
      { k: 'etf', type: 'check', label: 'ETF 제외', def: false, target: true, ok: 'ETF는 큰 체결이 잦아 창을 도배합니다.', bad: 'ETF를 빼야 합니다.' },
      { k: 'etn', type: 'check', label: 'ETN 제외', def: false, target: true, ok: 'ETN도 같은 까닭으로 뺍니다.', bad: 'ETN도 빼야 합니다.' },
      { k: 'elw', type: 'check', label: 'ELW 제외', def: false, target: true, ok: 'ELW도 뺍니다. 이제 주식 체결만 뜹니다.', bad: 'ELW도 빼야 합니다.' },
      { k: 'snd', type: 'check', label: '소리 알림', def: false, target: true, ok: '호가창을 보는 동안에도 뭉칫돈을 귀로 압니다.', bad: '소리가 없으면 다른 창을 볼 때 놓칩니다.' },
    ] },
    { id: 'prog', win: '프로그램 [0778] 열 고르기', goal: '좁은 칸에 꼭 필요한 4열만', ctl: [
      { k: 'cols', type: 'multi', label: '남길 열', opts: ['시간', '현재가', '순매수(수량)', '증감', '매도 수량', '매수 수량', '차익', '거래량'], def: [0, 1, 2, 3, 4, 5, 6, 7], target: [0, 1, 2, 3], ok: '시간 · 현재가 · 순매수 · 증감 — 받치는 힘이 꺾이는 순간만 봅니다.', bad: '4열(시간 · 현재가 · 순매수 · 증감)만 남깁니다.' },
    ] },
    { id: 'watch', win: '관심종목 [0130] 정리', goal: '업종끼리 묶고, 대장주부터, 방향키 하나로 다른 창이 따라오게', ctl: [
      { k: 'grp', type: 'seg', label: '그룹', opts: ['한 그룹에 모두', '업종(섹터)별 그룹'], def: 0, target: 1, ok: '같은 업종이 한꺼번에 오르는지 한눈에 봅니다.', bad: '한 그룹에 모두 넣으면 업종 쏠림이 안 보입니다.' },
      { k: 'ord', type: 'seg', label: '그룹 안 순서', opts: ['가나다순', '1등주 · 2등주 · 3등주'], def: 0, target: 1, ok: '대장주부터 방향키로 2·3등주를 훑습니다.', bad: '가나다순은 대장주를 찾느라 눈이 헤맵니다.' },
      { k: 'link', type: 'check', label: '방향키로 호가창·차트 연동', def: false, target: true, ok: '한 줄 내리면 호가창·차트가 같이 바뀝니다.', bad: '연동이 없으면 종목을 창마다 다시 넣어야 합니다.' },
    ] },
    { id: 'link', win: '호가창 3개 링크 그룹', goal: '대장주는 늘 보이게, 나머지만 관심종목을 따라가게', ctl: [
      { k: 'one', type: 'seg', label: '1번 창', opts: ['관심종목과 연동', '대장주로 잠금'], def: 0, target: 1, ok: '대장주 호가는 늘 같은 자리에 남습니다.', bad: '1번까지 연동하면 다른 종목을 볼 때 대장주가 사라집니다.' },
      { k: 'rest', type: 'seg', label: '2번 · 3번 창', opts: ['잠금', '관심종목과 연동'], def: 0, target: 1, ok: '방향키로 고른 종목이 2·3번 창에 뜹니다.', bad: '2·3번까지 잠그면 다른 종목을 볼 수 없습니다.' },
    ] },
    { id: 'fut', win: '영웅문 글로벌 미니차트', goal: '미국 시장 분위기 두 가지를 늘 보이게', ctl: [
      { k: 'items', type: 'multi', label: '띄울 종목', opts: ['나스닥100 선물', '원유', '금', '달러 인덱스'], def: [], target: [0, 1], ok: '나스닥100 선물과 원유 두 개만 — 국내 장에 먼저 부담을 주는 둘입니다.', bad: '자료 기준은 나스닥100 선물 + 원유 두 개입니다.' },
      { k: 'solo', type: 'check', label: '독립 실행', def: false, target: true, ok: '해외 프로그램 창을 내려도 국내 HTS 위에 떠 있습니다.', bad: '독립 실행이 아니면 창을 내릴 때 같이 사라집니다.' },
    ] },
    { id: 'save', win: '설정 백업', goal: '다 만든 세팅을 잃지 않게', ctl: [
      { k: 'srv', type: 'btn', label: '개인설정정보 서버 저장', def: false, target: true, ok: '저장했습니다. 다른 PC에서도 불러올 수 있습니다.', bad: '아직 저장하지 않았습니다.' },
    ] },
  ];

  const same = (a, b) => Array.isArray(a) ? a.length === b.length && a.every((x) => b.includes(x)) : a === b;
  S.ctlOk = (c, v) => same(c.target, v);
  S.missCount = (c, v) => c.opts.filter((_, i) => v.includes(i) !== c.target.includes(i)).length; // multi: 목표와 다른 칸 수
  S.panelOk = (p, st) => p.ctl.every((c) => S.ctlOk(c, st[c.k]));
  S.initState = (p) => { const st = {}; p.ctl.forEach((c) => { st[c.k] = Array.isArray(c.def) ? c.def.slice() : c.def; }); return st; };

  function control(c, st, onChange, ring) {
    const v = st[c.k];
    let body;
    if (c.type === 'seg') body = h('div', { class: 'hs-seg', role: 'radiogroup', 'aria-label': c.label }, c.opts.map((o, i) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(v === i), class: v === i ? 'on' : '', onclick: () => onChange(c, i) }, [o])));
    else if (c.type === 'check') body = h('button', { type: 'button', class: 'hs-chk' + (v ? ' on' : ''), 'aria-pressed': String(!!v), onclick: () => onChange(c, !v) }, [(v ? '☑ ' : '☐ ') + c.label]);
    else if (c.type === 'multi') body = h('div', { class: 'hs-seg multi' }, c.opts.map((o, i) => { const on = v.includes(i); return h('button', { type: 'button', 'aria-pressed': String(on), class: on ? 'on' : '', onclick: () => onChange(c, on ? v.filter((x) => x !== i) : v.concat([i]).sort((a, b) => a - b)) }, [(on ? '☑ ' : '☐ ') + o]); }));
    else body = h('button', { type: 'button', class: 'btn' + (v ? ' ghost' : ''), onclick: () => onChange(c, true) }, [v ? '✓ 저장됨' : c.label]);
    return h('div', { class: 'hs-ctl' + (ring ? ' ring' : ''), 'data-k': c.k }, [c.type === 'check' || c.type === 'btn' ? null : h('span', { class: 'hs-ctl-l' }, [c.label]), body, ring ? h('span', { class: 'hs-here' }, ['👉 여기를 바꾸세요']) : null].filter(Boolean));
  }
  function dialog(p, st, onChange, ringK, marks) {
    return h('section', { class: 'hs-dlg', 'data-spot': p.id }, [
      h('div', { class: 'hs-dlg-t' }, [h('b', null, [p.win]), h('span', { class: 'hs-x', 'aria-hidden': 'true' }, ['✕'])]),
      h('div', { class: 'hs-dlg-b' }, p.ctl.map((c) => { const el = control(c, st, onChange, ringK === c.k); if (marks) { const good = S.ctlOk(c, st[c.k]); el.classList.add(good ? 'good' : 'bad'); MT.put(el, h('small', { class: 'hs-mark' }, [(good ? '✓ ' : '✗ ') + (good ? c.ok : c.bad)])); } return el; })),
    ]);
  }

  S.configView = function (view, mode, C) {
    const B = C.base;
    const top = h('div', { class: 'sc-top' }, [h('b', null, ['설정 따라 하기']), h('span', { class: 'chip on' }, [mode === 'practice' ? '연습' : '가이드']), h('a', { class: 'btn small ghost', href: B + 'train' }, ['✕ 나가기'])]);
    const stage = h('div', { class: 'hs-cfg' });
    MT.put(view, h('div', { class: 'hs-tour' }, [top, h('p', { class: 'muted small' }, [mode === 'practice' ? '목표만 보고 일곱 개 창을 모두 맞춘 뒤 [채점]을 누르세요.' : '주황 테두리 한 곳씩 바꿉니다. 맞게 바꾸면 까닭이 나오고 다음 곳으로 넘어갑니다.']), stage]));
    const states = S.PANELS.map(S.initState);

    if (mode !== 'practice') {
      let pi = 0, msg = null;
      const draw = () => {
        const p = S.PANELS[pi], st = states[pi];
        const ringC = p.ctl.find((c) => !S.ctlOk(c, st[c.k]));
        const done = !ringC;
        stage.replaceChildren(
          h('p', { class: 'sc-prog' }, ['창 ' + (pi + 1) + '/' + S.PANELS.length + ' · 목표: ' + p.goal]),
          dialog(p, st, (c, v) => {
            const before = st[c.k]; st[c.k] = v;
            const closer = c.type === 'multi' && !S.ctlOk(c, v) && S.missCount(c, v) < S.missCount(c, before); // 맞는 쪽으로 하나 바꿈
            msg = S.ctlOk(c, v) ? ['good', '✓ ' + c.ok] : closer ? ['', '좋습니다 — ' + S.missCount(c, v) + '개 더 바꾸면 됩니다.'] : ['bad', '✗ ' + c.bad]; draw();
          }, ringC && ringC.k),
          msg ? h('p', { class: 'sc-fb ' + msg[0], 'aria-live': 'polite' }, [msg[1]]) : null,
          done ? h('div', { class: 'hs-nav' }, [pi < S.PANELS.length - 1
            ? h('button', { class: 'btn', type: 'button', onclick: () => { pi++; msg = null; draw(); window.scrollTo(0, 0); } }, ['다음 설정 창 →'])
            : h('a', { class: 'btn', href: B + 'train/config/practice', onclick: () => MT.store.set('h-config-guide', 1) }, ['다 맞췄습니다 — 연습 →'])]) : null);
        const r = stage.querySelector('.ring');
        if (r && r.scrollIntoView && window.innerWidth < 720) r.scrollIntoView({ block: 'nearest' });
      };
      draw();
      return () => {};
    }

    let graded = false;
    const draw = () => {
      const onChange = (pi) => (c, v) => { states[pi][c.k] = v; if (graded) { graded = false; } draw(); };
      stage.replaceChildren(...S.PANELS.map((p, pi) => h('div', { class: 'hs-cfg-i' }, [h('p', { class: 'hs-goal' }, [h('b', null, ['목표 ']), p.goal]), dialog(p, states[pi], onChange(pi), null, graded)])),
        h('div', { class: 'hs-nav' }, [h('button', { class: 'btn big', type: 'button', onclick: grade }, ['채점'])]));
    };
    function grade() {
      graded = true;
      const all = S.PANELS.flatMap((p, pi) => p.ctl.map((c) => S.ctlOk(c, states[pi][c.k])));
      const right = all.filter(Boolean).length, score = Math.round(right / all.length * 100);
      draw();
      const rec = MT.store.get(C.key + 'scene', []); rec.push({ id: 'h-config', score: score, right: right, n: all.length, t: Date.now() }); MT.store.set(C.key + 'scene', rec.slice(-30));
      if (MT.markStudy) MT.markStudy();
      stage.prepend(h('div', { class: 'card', 'aria-live': 'polite' }, [h('b', null, ['결과: ' + score + '점 (' + right + ' / ' + all.length + ')']), h('p', { class: 'small' }, [score === 100 ? '모두 맞습니다. 내 HTS에서도 같은 순서로 바꾸고, 마지막에 서버 저장!' : '✗ 표시된 곳의 까닭을 읽고 고친 뒤 다시 [채점]을 누르세요.'])]));
      window.scrollTo(0, 0);
    }
    draw();
    return () => {};
  };
})(typeof window !== 'undefined' ? window : globalThis);
