/* 하루 실전 ① 전날 15:30 DB 정리 화면 (레슨 L4 'DB 루틴').
   가) 마감표에서 기준 통과 종목 고르기 → 나) 테마별로 1·2·3등주 순서 정하기 → 점수 · (1·2단계는 바로 풀이) */
(function (root) {
  const MT = root.MT;
  const D = MT.day;
  const h = (...a) => MT.h(...a);
  const tipT = '기준(레슨 L4): 오늘 +15% 이상 그리고 거래대금 500억 원 이상. 서열은 상한가 도달 시각이 빠른 순 → 등락률 → 거래대금 순서로 정합니다. 거래대금이 크다고 1등주가 아닙니다.';

  D.dbView = function (box, st, L, done) {
    const rows = st.day.db, picked = new Set();
    let gd = null, gd2 = null;
    const passN = rows.filter(D.passes).map((x) => x.name), truth = D.truthGroups(rows);
    const order = {}; // 테마 → [이름 순서]
    box.replaceChildren();
    const head = h('div', { class: 'dy-stage-h' }, [h('b', null, ['② 전날 15:40 · 종목 선정 (DB)']), MT.tipBtn ? MT.tipBtn(tipT) : null]);
    const how = D.howBox ? D.howBox('db', L) : null;
    const M = MT.marketGuide, bi = st.day.bi;
    const use = h('p', { class: 'dy-why' }, ['지금은 전날 15:40, 장이 끝난 뒤입니다. 오늘 장세(' + M[bi][0] + ') → ' + ['테마 1·2등주 짝이 내일의 핵심입니다.', '중소형 2·3등주는 따라오지 않는 장입니다. 그래도 기준 통과 종목은 적어 두고, 1등주 위주로 봅니다.', '1·2등주만 남기고 짧게 봅니다.', '', '', '쉬는 장이어도 DB 정리는 매일 합니다. 통과 종목이 없으면 빈 DB가 정답이고, 있으면 적어 둡니다.'][bi] + ' 내일 장세는 다음 단계(③ 내일 아침 08:30)에서 밤사이 자료로 다시 판단합니다.']);
    const lead = h('p', { class: 'dy-lead' }, [L.criteria ? '기준: 등락률 +15% 이상 그리고 거래대금 500억 원 이상 → 고른 종목을 테마로 묶고, 상한가 도달 시각 → 등락률 → 거래대금 순서로 1·2·3등주를 정합니다.'
      : '오늘 장 마감표입니다. 내일 볼 관심종목을 고르십시오. (기준은 ⓘ)']);
    const nameCell = (v, r) => h('label', { class: 'dy-pick' }, [
      h('input', { type: 'checkbox', checked: picked.has(r.name), onchange: (e) => {
        if (gd && (!gd.cur || gd.cur.k !== 'pick')) { e.target.checked = picked.has(r.name); gd.wrong('먼저 위 설명을 읽고 [다음]을 누르십시오.'); return; }
        if (gd && !e.target.checked && passN.includes(r.name)) { e.target.checked = true; gd.wrong('이미 고른 기준 통과 종목입니다. 나머지 주황 테두리 종목을 체크하십시오.'); return; }
        if (gd && e.target.checked && !passN.includes(r.name)) { e.target.checked = false; gd.wrong(r.name + ' — ' + (r.pct < 15 ? '등락률이 +15%에 못 미칩니다.' : '거래대금이 500억 원에 못 미칩니다.')); return; }
        if (e.target.checked) picked.add(r.name); else picked.delete(r.name); cnt.textContent = picked.size + '개 고름';
        if (gd && gd.cur && gd.cur.k === 'pick' && passN.every((n) => picked.has(n))) gd.next();
      } }), ' ' + v]);
    const cols = [
      { k: 'name', t: '종목', fmt: nameCell },
      { k: 'pct', t: '등락률', num: true, fmt: (v) => MT.sgn(v, 1) + '%', cls: MT.upDn },
      { k: 'val', t: '거래대금(억)', num: true, fmt: (v) => MT.fmt(v) },
      { k: 'limN', t: '상한가 도달', num: true, fmt: (v, r) => r.lim || '–' },
      { k: 'theme', t: '테마', fmt: (v, r) => v + ' · ' + r.why },
    ];
    // 상한가 도달 칸은 이른 시각이 위로 오게 (작은 값 = 늦음 → 음수로)
    const data = rows.map((x) => Object.assign({}, x, { limN: x.lim ? -(+x.lim.slice(0, 2) * 60 + +x.lim.slice(3)) : null }));
    const cnt = h('span', { class: 'dy-cnt' }, ['0개 고름']);
    const table = MT.sceneTable(cols, data.map((x) => Object.assign(x, { _spot: 'r-' + x.name })), { caption: '전날 마감표 (머리글을 누르면 정렬)' });
    const next = h('button', { class: 'btn big', onclick: () => rankStep() }, ['고르기 끝 → 서열 정하기']);
    MT.put(box, head, how, lead, use, table, h('div', { class: 'dy-row' }, [cnt, next]));
    const rowEl = (n) => table.querySelector('tr[data-spot="r-' + n + '"]');
    const colEl = (k) => table.querySelector('th:nth-child(' + (cols.findIndex((c) => c.k === k) + 1) + ')');
    if (L.n === 1) {
      const steps = [
        { at: () => [table], sit: '장이 끝난 뒤 오늘 크게 오른 종목을 모은 마감표입니다. 여기서 내일 볼 관심종목을 고릅니다.', why: '장중에 새 종목을 찾으면 늦습니다. 전날 미리 1·2등주를 정해 두어야 신호가 뜨는 순간 바로 움직입니다.' },
        { at: () => [use], sit: '방금 정한 장세는 "오늘이 어떤 장이었나"입니다. 내일 장세가 아닙니다.', why: '종목 선정은 장세와 상관없이 매일 장 뒤에 합니다. 장세는 고르는 방식만 바꿉니다. 내일 매매할지·얼마나 할지는 ③ 내일 아침에 밤사이 자료로 다시 판단해 정합니다.' },
        { at: () => [colEl('pct')], sit: '첫째 기준: 등락률 +15% 이상.', why: '하루에 15% 넘게 오른 종목만 "시세를 낸 종목"으로 봅니다.' },
        { at: () => [colEl('val')], sit: '둘째 기준: 거래대금 500억 원 이상.', why: '돈이 몰려야 내일도 사고팔 사람이 있습니다. 거래대금이 작으면 호가가 얇아 들어가도 못 나옵니다.' },
      ];
      const trap = rows.find((x) => !D.passes(x) && x.pct >= 15) || rows.find((x) => !D.passes(x) && x.val >= 500);
      if (trap) steps.push({ at: () => [rowEl(trap.name)], sit: trap.name + ': ' + (trap.pct >= 15 ? '등락률은 ' + MT.sgn(trap.pct, 1) + '%로 넘지만 거래대금이 ' + MT.fmt(trap.val) + '억뿐입니다.' : '거래대금은 ' + MT.fmt(trap.val) + '억으로 크지만 등락률이 ' + MT.sgn(trap.pct, 1) + '%입니다.'), why: '둘 중 하나만 넘으면 고르지 않습니다. 둘 다 넘어야 합니다.' });
      steps.push(passN.length ? { k: 'pick', wait: true, at: () => passN.map(rowEl), sit: '주황 테두리가 두 기준을 모두 넘은 ' + passN.length + '종목입니다.', why: '이 종목들이 내일의 관심종목 후보입니다.', act: '주황 테두리 종목의 칸을 모두 체크하십시오.' }
        : { at: () => [table], sit: '두 기준을 모두 넘은 종목이 하나도 없습니다.', why: '이런 날은 관심종목을 억지로 만들지 않습니다. 장세 판단과 같은 결론입니다.' });
      steps.push({ k: 'next', wait: true, at: () => [next], sit: '고르기가 끝났습니다.', act: '[고르기 끝 → 서열 정하기]를 누르십시오.' });
      gd = D.guide(box, steps);
    }

    function rankStep() {
      if (gd && gd.cur && gd.cur.k !== 'next') { gd.wrong('먼저 위 설명을 따라오십시오.'); return; }
      if (gd) gd.stop();
      const mine = rows.filter((x) => picked.has(x.name));
      const groups = {};
      mine.forEach((x) => { (groups[x.theme] = groups[x.theme] || []).push(x); });
      D.fill(box, head, h('p', { class: 'dy-lead' }, [L.criteria ? '테마마다 1등주부터 차례로 누르십시오. 상한가에 먼저 간 종목이 1등주, 그다음 등락률, 그다음 거래대금.' : '테마마다 1등주부터 차례로 누르십시오.']));
      const keys = Object.keys(groups);
      gd2 = null;
      if (!keys.length) MT.put(box, h('p', { class: 'muted' }, ['고른 종목이 없습니다. 오늘은 관심종목 없이 장을 맞습니다.']));
      keys.forEach((th) => {
        const list = groups[th];
        order[th] = list.length === 1 ? [list[0].name] : [];
        const wrap = h('div', { class: 'dy-grp' });
        const draw = () => {
          D.fill(wrap, h('b', null, [th + (list.length === 1 ? ' (한 종목 — 짝 없음)' : '')]), h('div', { class: 'dy-chips' }, list.map((x) => {
            const k = order[th].indexOf(x.name);
            return h('button', { type: 'button', class: 'chip dy-chip' + (k >= 0 ? ' on' : ''), 'aria-pressed': String(k >= 0), onclick: () => {
              if (list.length === 1) return;
              if (gd2) {
                if (!gd2.cur || gd2.cur.k !== 'rank-' + th) { gd2.wrong('먼저 위 설명을 읽고 [다음]을 누르십시오.'); return; }
                if (order[th].length === list.length) { gd2.next(); return; }
                const want = (truth.find((t) => t.theme === th) || { list: [] }).list.map((y) => y.name);
                if (k >= 0 || want[order[th].length] !== x.name) { gd2.wrong(D.josa(x.name, '은', '는') + ' ' + (order[th].length + 1) + '등이 아닙니다. 상한가 시각 → 등락률 → 거래대금 순서로 보십시오.'); return; }
              }
              if (k >= 0) order[th] = order[th].filter((n) => n !== x.name); else order[th].push(x.name);
              draw();
              if (gd2 && gd2.cur && gd2.cur.k === 'rank-' + th && order[th].length === list.length) gd2.next();
            } }, [k >= 0 ? (k + 1) + '등 · ' : '', x.name, h('small', null, [' ' + (x.lim ? x.lim + ' 상한가' : MT.sgn(x.pct, 1) + '%') + ' · ' + MT.fmt(x.val) + '억'])]);
          })));
        };
        draw();
        MT.put(box, wrap);
      });
      const fin = h('button', { class: 'btn big', onclick: () => { if (gd2 && !(gd2.cur && gd2.cur.k === 'fin')) { gd2.wrong('먼저 위 설명을 따라오십시오.'); return; } if (gd2) gd2.stop(); finish(); } }, ['DB 완성']);
      MT.put(box, h('div', { class: 'dy-row' }, [
        L.n === 1 ? null : h('button', { class: 'btn ghost', onclick: () => { D.fill(box, head, how, lead, use, table, h('div', { class: 'dy-row' }, [cnt, next])); } }, ['← 다시 고르기']),
        fin,
      ]));
      if (L.n === 1) {
        const steps = [];
        keys.forEach((th, gi) => {
          const t = truth.find((x) => x.theme === th);
          if (!t || t.list.length < 2) return;
          const g = box.querySelectorAll('.dy-grp')[gi];
          const a = t.list[0], b = t.list[1];
          const reason = a.lim && b.lim ? D.josa(a.name, '이', '가') + ' ' + a.lim + '에 먼저 상한가에 갔습니다 (' + D.josa(b.name, '은', '는') + ' ' + b.lim + ').' : a.lim ? a.name + '만 상한가에 갔습니다.' : a.name + '의 등락률이 더 높습니다.';
          const valTrap = b.val > a.val ? ' 거래대금은 ' + D.josa(b.name, '이', '가') + ' 더 크지만(' + MT.fmt(b.val) + '억) 서열은 상한가 시각이 먼저입니다.' : '';
          steps.push({ at: () => [g], sit: th + ' 테마: ' + reason + valTrap, why: '1등주 = 테마에서 상한가에 가장 먼저 간 종목. 내일 짝꿍매매에서 신호를 주는 종목이 1등주이고, 실제로 사는 종목이 2등주입니다.' });
          steps.push({ k: 'rank-' + th, wait: true, at: () => [g], sit: '정답 순서: ' + t.list.map((x, i) => (i + 1) + '등 ' + x.name).join(' → '), act: '이 순서대로 누르십시오.' });
        });
        steps.push({ k: 'fin', wait: true, at: () => [fin], sit: !keys.length ? '오늘은 기준을 넘은 종목이 없어 관심종목 그룹이 비었습니다. 이것도 정답입니다 — 내일은 쉬거나 아주 작게 합니다.' : '관심종목 그룹이 완성됐습니다. 실제로는 [0130]에 테마별 그룹, 1등주 바로 아래 2등주로 넣고 아침에 소리 내어 복습합니다.', act: '[DB 완성]을 누르십시오.' });
        gd2 = D.guide(box, steps);
      }
    }

    function finish() {
      const sc = D.scoreDB(rows, [...picked], order);
      st.db = sc;
      st.mine = { picked: [...picked], order: order };
      if (!L.now) return done();
      // 풀이: 정답 관심종목 + 내 답
      const truth = D.truthGroups(rows), pass = rows.filter(D.passes);
      const why = (x) => x.lim ? x.lim + ' 상한가' : '등락률 ' + MT.sgn(x.pct, 1) + '%';
      D.fill(box, head,
        h('div', { class: 'dy-score' }, [h('b', null, ['DB ' + sc.total + ' / 20']), ' — 고르기 ' + sc.pick + '/10 (맞음 ' + sc.hit + ' · 빠뜨림 ' + sc.miss + ' · 잘못 고름 ' + sc.wrong + ') · 서열 ' + sc.rank + '/10']),
        h('p', { class: 'dy-lead' }, ['기준 통과 ' + pass.length + '종목: ' + (pass.map((x) => x.name).join(', ') || '없음 — 오늘 같은 날은 관심종목을 억지로 만들지 않습니다')]),
        ...rows.filter((x) => picked.has(x.name) !== D.passes(x)).map((x) => h('p', { class: 'dy-miss' }, [(D.passes(x) ? '✗ 빠뜨림 ' : '✗ 잘못 고름 ') + x.name + ' — 등락률 ' + MT.sgn(x.pct, 1) + '% · 거래대금 ' + MT.fmt(x.val) + '억' + (D.passes(x) ? ' (둘 다 기준 넘음)' : x.pct < 15 ? ' (등락률 +15% 미달)' : ' (거래대금 500억 미달)')])),
        truth.length ? h('b', null, ['정답 서열']) : null,
        truth.length ? h('ol', { class: 'dy-truth' }, truth.map((t) => h('li', null, [h('b', null, [t.theme + ': ']), t.list.map((x, i) => (i + 1) + '등 ' + x.name + '(' + why(x) + ', ' + MT.fmt(x.val) + '억)').join(' → '),
          (order[t.theme] || []).join() === t.list.map((x) => x.name).join() ? ' ✓' : (t.list.length > 1 ? ' ✗ 내 순서: ' + ((order[t.theme] || []).join(' → ') || '안 정함') : '')]))) : null,
        h('div', { class: 'dy-row' }, [h('button', { class: 'btn big', onclick: done }, ['장 전 시황으로 →'])]));
    }
    return () => { if (gd) gd.stop(); if (gd2) gd2.stop(); };
  };
})(typeof window !== 'undefined' ? window : globalThis);
