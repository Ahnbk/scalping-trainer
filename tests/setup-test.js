/* HTS 세팅 과정 시험: 레슨·문제 연결, 사람 이름 없음, 화면 번호는 확인표에 있는 것만, 상황 훈련 갈래, 설정 채점, 계산 문제 */
module.exports = function (MT, ok) {
  const S = MT.setup;
  ok(S && S.LESSONS.length === 8, 'setup: 8 lessons');
  const ids = S.LESSONS.map((l) => l.id);
  ok(S.BANK.every((q) => ids.includes(q.tag) && q.a >= 0 && q.a < q.opts.length), 'setup: bank tags/answers');
  ok(new Set(S.BANK.map((q) => q.id)).size === S.BANK.length, 'setup: bank ids unique');
  ok(S.LESSONS.every((l) => l.check && l.check.a < l.check.opts.length && l.cards.length >= 3), 'setup: lesson checks');
  ok(ids.every((id) => S.BANK.some((q) => q.tag === id)), 'setup: every lesson has questions');

  const all = JSON.stringify([S.LESSONS, S.BANK, S.SCREENS, S.TYPES, S.PANELS || [], S.CHECK]);
  ok(!/만쥬|디앤서|수급단타왕|전황|이진호|이종호|원정연/.test(all), 'setup: no person names');
  // 공식 도움말로 확인한 키움 번호 + LS 번호(영상 출처 표시) + 바로잡았다고 밝힌 번호만
  const KW_OK = ['0130', '0148', '0163', '0181', '0184', '0186', '0193', '0600', '0641', '0700', '0763', '0778', '0783', '0796', '1052', '1413', '1700', '4989', '8282', '8283'];
  const LS = ['5555', '5556', '407', '1637', '1740', '4030', '6102'];
  const FIXED = ['1414', '0198'];
  const nums = [...new Set((all.match(/\[(\d{3,4})\]/g) || []).map((x) => x.slice(1, -1)))];
  const bad = nums.filter((n) => !KW_OK.includes(n) && !LS.includes(n) && !FIXED.includes(n));
  ok(!bad.length, 'setup: screen numbers verified', bad.join());
  ok(!/\[1414\]/.test(JSON.stringify(S.SCREENS)) && !/\[0198\]/.test(JSON.stringify(S.SCREENS)), 'setup: unverified numbers not used as screens');
  const facts = JSON.stringify([S.BANK.map((q) => q.q + q.opts[q.a] + q.why), S.SCREENS, S.TYPES]); // 틀린 보기는 옛 시각이 일부러 들어감
  ok(/9:30/.test(facts) && /11:30/.test(facts) && /14:30/.test(facts) && !/14:20|11:00 ·/.test(facts), 'setup: provisional times corrected');

  // 배치도: 칸이 화면 안, 겹치지 않음
  ['one', 'two'].forEach((k) => {
    const L = S.LAYOUTS[k];
    L.monitors.forEach((m, mi) => {
      const ws = m.wins;
      const inside = ws.every((w) => S.SCREENS[w[0]] && w[1] >= 0 && w[2] >= 0 && w[1] + w[3] <= 100.01 && w[2] + w[4] <= 100.01);
      let overlap = false;
      ws.forEach((a, i) => ws.forEach((b, j) => { if (i < j && a[1] < b[1] + b[3] - 0.01 && b[1] < a[1] + a[3] - 0.01 && a[2] < b[2] + b[4] - 0.01 && b[2] < a[2] + a[4] - 0.01) overlap = true; }));
      const area = ws.reduce((n, w) => n + w[3] * w[4], 0);
      ok(inside && !overlap && Math.abs(area - 10000) < 1, 'setup: layout ' + k + mi + ' tiles the screen', area);
    });
  });
  ok(S.TYPES.length === 4 && S.TYPES.every((t) => S.LAYOUTS[t.layout] && t.hot.every((x) => S.SCREENS[x])), 'setup: types');

  // 상황 훈련: 모든 상황이 정답 갈래를 가지고, 갈래가 있는 상황은 정답이 바뀐다
  const rightsBy = {};
  let badQ = 0;
  for (let s = 1; s <= 300; s++) {
    const r = MT.rng(s);
    S.SIT_KEYS.forEach((k) => {
      const q = S.sitGen[k](r);
      if (!(q.a >= 0 && q.a < q.opts.length && new Set(q.opts).size === q.opts.length && q.look.every((l) => S.SCREENS[l[0].replace(/\d+$/, '')]))) badQ++;
      (rightsBy[k] = rightsBy[k] || new Set()).add(q.opts[q.a].replace(/[\d,.]+/g, '#'));
    });
  }
  ok(!badQ, 'setup: situation questions valid', badQ);
  ['progTurn', 'nxtAfter', 'futDrop', 'dailyLoss', 'trend15'].forEach((k) => ok(rightsBy[k].size >= 2, 'setup: ' + k + ' has both branches'));
  ok(S.sitDrill.set(MT.rng(9)).length === 8, 'setup: drill set size');
  // 잠정치 시각 정답 확인
  for (let s = 1; s <= 200; s++) {
    const q = S.sitGen.supplyTime(MT.rng(s));
    const t = q.q.match(/(\d+):(\d+)/), m = +t[1] * 60 + +t[2];
    const want = m < 600 ? '9:30' : m < 690 ? '10:00' : m < 800 ? '11:30' : m < 870 ? '13:20' : m < 935 ? '14:30' : '15:35';
    if (!q.opts[q.a].startsWith(want)) { ok(false, 'setup: supply time answer', q.q + ' → ' + q.opts[q.a]); break; }
  }
  // 하루 손실: 5% 넘으면 끝
  for (let s = 1; s <= 200; s++) {
    const q = S.sitGen.dailyLoss(MT.rng(s));
    const n = q.q.match(/원금 ([\d,]+)만 원.*손실이 ([\d,]+)만 원/);
    const over = +n[2].replace(/,/g, '') / +n[1].replace(/,/g, '') > 0.05;
    if (over !== /오늘 매매 끝/.test(q.opts[q.a])) { ok(false, 'setup: daily loss branch', q.q); break; }
  }

  // 설정 따라 하기 (setup-config.js는 DOM 없이 자료만 시험)
  if (S.PANELS) {
    ok(S.PANELS.every((p) => !S.panelOk(p, S.initState(p))), 'setup: defaults are not passing');
    ok(S.PANELS.every((p) => { const st = {}; p.ctl.forEach((c) => { st[c.k] = Array.isArray(c.target) ? c.target.slice() : c.target; }); return S.panelOk(p, st); }), 'setup: targets pass');
    const order = S.PANELS.find((p) => p.id === 'order'), st = S.initState(order);
    st.click = 1; st.depth = 1; st.mini = true; // 비율 단추만 그대로
    ok(!S.panelOk(order, st), 'setup: ratio buttons fail');
    const prog = S.PANELS.find((p) => p.id === 'prog').ctl[0];
    ok(!S.ctlOk(prog, [0, 1, 2]) && !S.ctlOk(prog, [0, 1, 2, 3, 4]) && S.ctlOk(prog, [3, 2, 1, 0]), 'setup: program 4 columns exact');
    ok(S.missCount(prog, [0, 1, 2, 3, 4]) === 1 && S.missCount(prog, prog.def) === 4, 'setup: multi miss count');
  }

  // 계산 문제
  let badD = 0;
  for (let s = 1; s <= 300; s++) Object.keys(S.DRILLS).forEach((k) => { const q = S.DRILLS[k](MT.rng(s)); if (!(q.a >= 0 && q.opts.length >= 3 && new Set(q.opts).size === q.opts.length && ids.includes(q.tag))) badD++; });
  ok(!badD, 'setup: drills valid', badD);
  for (let s = 1; s <= 100; s++) {
    const q = S.DRILLS.even(MT.rng(s));
    const buy = +q.q.match(/^([\d,]+)원/)[1].replace(/,/g, ''), ans = +q.opts[q.a].replace(/[^\d]/g, '');
    const t = MT.tickSize(ans);
    if (!(ans >= buy * 1.0023 - 1e-6 && ans - t < buy * 1.0023 && ans % t === 0)) { ok(false, 'setup: breakeven tick', buy + '→' + ans); break; }
  }
  ok(Math.abs(S.breakeven(0.015) - 0.23) < 1e-9, 'setup: breakeven 0.23%');
};
