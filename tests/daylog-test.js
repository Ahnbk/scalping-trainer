/* 복기 보관함 (v28.6): 저장한 하루를 다시 열면 점수·판·대본이 그대로인지, 찾기, 오래된 것 정리, 저장 공간 부족 */
const fs = require('fs'), path = require('path');
const rd = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
module.exports = function (MT, ok) {
  const D = MT.day, keep = MT.store.get('day-log', []), keepRun = MT.store.get('day-run', null), now = Date.now;
  let clock = new Date(2026, 11, 1, 9, 0).getTime();
  MT.store.set('day-log', []); MT.store.set('day-run', { level: 1, rec: 1, days: [], tech: {}, codex: {}, reflect: {} });
  const make = (seed, lv, ri, o) => {
    const day = D.plan(seed, lv, [], Object.assign({ ri: ri }, o || {})), day0 = JSON.stringify(day), st = D.newState(day), r = MT.rng(seed);
    st.closeMk = { ans: 0, total: 8 }; st.market = { ans: { regime: ri, size: ri, ban: ri }, total: 12 }; st.db = { total: 15 };
    day.rounds.forEach((x) => {
      const b = D.buildRound(day, x), tech = D.techOf(x.id, b.built.variantName), res = { score: r.int(20, 100), items: [{ mark: '✓', text: '진입' }] }, pick = tech ? { tech: r() < 0.6 ? tech : 'none', size: 'std' } : null;
      st.results.push({ i: x.i, id: x.id, variant: b.built.variantName, at: x.at, names: b.names, pick: pick, tech: tech, score: D.scoreRound(day, x, pick, res), items: res.items, pnl: 1.2, won: 12000, bought: true, hints: 0, round: x });
    });
    const c = D.buildRound(day, day.close); st.close = { score: { total: 80 }, items: [], variant: c.built.variantName, pnl: 1, won: 5000, bought: true, built: c.built, seed: day.close.seed, name: c.names.tgt };
    (day.cards || []).forEach((x) => st.cards.push({ id: x.id, at: x.at, ok: true, ans: 0 })); st.won = 17000;
    return { day: day, day0: day0, st: st };
  };
  const finish = (x) => { clock += 86400000; const t = clock; Date.now = () => t; const rec = D.record(x.st); Date.now = now; return D.logAdd(rec.at, x.st, x.day0) ? rec.at : null; };
  try {
    let same = true, replay = true, size = 0;
    for (let ri = 0; ri < 6; ri++) for (let lv = 1; lv <= 3; lv++) {
      const x = make(500 + ri * 10 + lv, lv, ri), at = finish(x), e = D.logGet(at); size = Math.max(size, JSON.stringify(e).length);
      const st2 = Object.assign({}, e.st, { day: e.day });
      if (JSON.stringify(D.total(st2)) !== JSON.stringify(D.total(x.st)) || D.weakest(st2).key !== D.weakest(x.st).key || JSON.stringify(e.st.results) !== JSON.stringify(x.st.results)) same = false;
      e.st.results.forEach((q, i) => { const a = D.buildRound(e.day, q.round), b = D.buildRound(x.day, x.day.rounds[i]); if (JSON.stringify(a.built) !== JSON.stringify(b.built) || a.names.tgt !== q.names.tgt || a.built.variantName !== q.variant) replay = false; });
      if (D.buildRound(e.day, e.day.close).built.variantName !== e.st.close.variant) replay = false;
      if (e.st.close.built !== 1 || typeof x.st.close.built !== 'object') same = false;
    }
    ok(same, 'daylog: reopened day keeps the same score, weakest link and answers');
    ok(replay, 'daylog: replays rebuild the same round and names');
    ok(size < 14000, 'daylog: one day stays small', size);
    const days = D.logDays();
    ok(days.length === 18 && days.every((d, i) => d.full && (!i || days[i - 1].at > d.at)), 'daylog: list has every day, newest first');
    ok(D.load().days.length === 18 && D.load().days.every((d) => D.logGet(d.at)), 'daylog: score list and log share the same time');

    // 찾기
    const all = D.logFindRounds(days, {}), n = days.reduce((a, d) => a + d.rounds.length, 0);
    ok(all.length === n && n > 18, 'daylog: no filter shows every round');
    const no = D.logFindRounds(days, { res: 'no' }), yes = D.logFindRounds(days, { res: 'ok' });
    ok(no.length + yes.length === n && no.every((r) => r.sc < 70) && yes.every((r) => r.sc >= 70), 'daylog: result filter splits at 70');
    ok(D.TECH.map((t) => t[0]).concat('hold', 'close').reduce((a, k) => a + D.logFindRounds(days, { kind: k }).length, 0) === n, 'daylog: technique filter covers every round once');
    ok([0, 1, 2, 3, 4, 5].every((ri) => D.logFindDays(days, { ri: ri }).length === 3) && D.logFindDays(days, { lv: 2 }).length === 6, 'daylog: regime and level filters');
    const pickR = all[3]; ok(D.logFindRounds(days, { q: pickR.name }).every((r) => r.name === pickR.name || r.text.includes(pickR.name.toLowerCase())) && D.logFindRounds(days, { q: pickR.name }).includes(pickR), 'daylog: search by stock name');
    ok(D.logFindDays(days, { q: '12/5' }).length >= 1 && D.logFindDays(days, { q: '12월 5일' }).length === 1, 'daylog: search by date');
    ok(D.logFindDays(days, { q: '없는말없는말' }).length === 0 && D.logFindRounds(days, { q: '  ' }).length === n, 'daylog: no match and blank search');
    ok(D.logFindDays(days, { kind: 'close', res: 'no' }).length === 0 && D.logFindDays(days, { kind: 'close', res: 'ok' }).length === 18, 'daylog: technique and result must hold in the same round');
    D.logTag(days[0].at, '#늦은손절'); ok(D.logFindDays(D.logDays(), { q: '늦은손절' }).length === 1, 'daylog: tag saved and searchable');

    // 예전 기록(점수만) · 깨진 건 · 골라서 한 날
    const g = D.load(); g.days.unshift({ at: 1000, seed: 1, lv: 1, ri: 2, parts: { sum: 44 }, won: -3000 }); D.save(g);
    const old = D.logDays().pop(); ok(!old.full && old.sum === 44 && old.ok == null && D.logFindDays([old], { res: 'no' }).length === 0, 'daylog: old days show the score only');
    MT.store.set('day-log', MT.store.get('day-log', []).concat([null, { at: 5 }, { at: 6, day: {}, st: {} }])); ok(D.logLoad().length === 18 && D.logDays().length === 19, 'daylog: broken entries are skipped');
    const pk = make(901, 2, 3); pk.day.picked = true; pk.day0 = JSON.stringify(pk.day); const runN = D.load().days.length, pAt = finish(pk);
    ok(D.load().days.length === runN && D.logGet(pAt) && D.logDays()[0].picked, 'daylog: picked-regime day is reviewed but not scored');

    const L0 = D.logLoad(), cutAt = L0[8].at; MT.syncWiped('day-run', cutAt); const L1 = D.logLoad(); MT.syncWiped('lessons', 9e15);
    ok(L1.length === L0.filter((e) => e.at > cutAt).length && L1.length > 0 && !D.logGet(cutAt) && D.logLoad().length === L1.length, 'v28.7 daylog: a wipe on another device clears only the days before it');
    // 60일 정리: 단계마다 최고는 남김
    const best = make(700, 3, 1); best.st.results.forEach((x) => { x.score = { tech: 25, size: 15, trade: 100, total: 100 }; }); best.st.db.total = 20; const bAt = finish(best);
    const base = make(701, 1, 0); for (let i = 0; i < 70; i++) finish(base);
    ok(D.logLoad().length === D.LOG_MAX && D.logGet(bAt), 'daylog: keeps 60 days and the best day of each level', D.logLoad().length);
    // 저장 공간 부족: 줄여서 다시 저장, 그래도 안 되면 false (멈추지 않음)
    const set = MT.store.set; let lim = 200000;
    MT.store.set = (k, v) => { if (k === 'day-log' && JSON.stringify(v).length > lim) return; set.call(MT.store, k, v); };
    const s1 = finish(base), n1 = D.logLoad().length; lim = 100; const before = JSON.stringify(D.logLoad()), s2 = finish(base); MT.store.set = set;
    ok(s1 && n1 < 60 && s2 === null && JSON.stringify(D.logLoad()) === before, 'daylog: low storage drops the oldest, never breaks', n1);
  } finally { Date.now = now; MT.store.set('day-log', keep); if (keepRun) MT.store.set('day-run', keepRun); else MT.store.remove('day-run'); }

  const dv = rd('js/day/day-view.js'), html = rd('index.html');
  ok(html.indexOf('day-run.js') < html.indexOf('day-log.js') && html.indexOf('day-log.js') < html.indexOf('day-log-view.js') && html.indexOf('day-log-view.js') < html.indexOf('day-view.js'), 'daylog: scripts load in order');
  ok(/let recorded = past \? /.test(dv) && /if \(!recorded\) \{ recorded = D\.record\(st\); if \(D\.logAdd\)/.test(dv), 'daylog: reopening never records or clears the draft');
  ok(/if \(!draftOk\(e\.currentTarget\)\) return; clean\(\); history\.replaceState/.test(dv), 'v28.7 daylog: replaying a past day asks before dropping the saved draft');
  ok(/'day-log'/.test(rd('js/app.js')) && !MT.syncMerge.KEYS['day-log'], 'daylog: cleared with the course, not synced');
};
