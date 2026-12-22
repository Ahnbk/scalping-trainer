/* 하루 실전 — 복기 보관함 자료 (v28.6). 마친 하루를 복기 화면 그대로 다시 열 수 있게 이 기기에 저장한다 (화면은 day-log-view.js).
   한 건 = { at, tag, day, st } 약 6~9KB. 최근 60일 + 단계마다 최고 점수 하루. 다른 기기와 맞추기에는 넣지 않는다 (크기 때문).
   채점·매매 규칙은 여기서 바꾸지 않는다: 저장한 답을 D.total 등 원래 계산에 그대로 넣는다. */
(function (root) {
  const MT = root.MT;
  const D = MT.day;
  const KEY = 'day-log';
  D.LOG_MAX = 60;
  D.LOG_OK = 70; // 판 점수 70 이상 = O (복기 화면의 원칙 O/X와 같은 기준)

  const good = (e) => !!(e && typeof e === 'object' && e.at && e.day && e.st && Array.isArray(e.day.rounds) && e.day.close && Array.isArray(e.st.results) && MT.marketGuide[e.day.ri] && D.LEVELS[e.day.lv - 1]);
  D.logLoad = () => MT.store.get(KEY, []).filter(good); // 깨진 건은 건너뛴다
  D.logGet = (at) => D.logLoad().find((e) => String(e.at) === String(at)) || null;

  // 저장할 모양: 화면용 큰 대본(built)은 빼고 표시만 남긴다 → 다시 볼 때 같은 번호로 다시 만든다
  D.logEntry = function (at, st, day0) {
    const s = JSON.parse(JSON.stringify(Object.assign({}, st, { day: undefined, close: st.close ? Object.assign({}, st.close, { built: st.close.built ? 1 : undefined }) : null })));
    return { at: at, tag: null, day: JSON.parse(day0), st: s };
  };
  const trim = (list, max) => MT.trimKeepBest(list, max, (e) => (e.day.picked ? null : e.day.lv), (e) => D.total(e.st).sum);
  D.logAdd = function (at, st, day0) {
    const all = D.logLoad().filter((e) => e.at !== at).concat([D.logEntry(at, st, day0)]);
    for (const max of [D.LOG_MAX, 30, 10]) { // 기기 저장 공간이 모자라면 오래된 것부터 줄여 다시
      MT.store.set(KEY, trim(all, max));
      if (D.logGet(at)) return true;
    }
    return false;
  };
  D.logTag = function (at, tag) { const all = D.logLoad(), e = all.find((x) => x.at === at); if (e) { e.tag = tag; MT.store.set(KEY, all); } };

  // 다른 기기에서 하루 기록을 지우면 (맞추기가 알려 준다) 그 전에 마친 복기도 이 기기에서 지운다. 지운 뒤에 마친 것은 남긴다
  MT.syncWiped = function (key, z) { if (key === 'day-run') MT.store.set(KEY, D.logLoad().filter((e) => e.at > z)); };

  // ---------- 목록 ----------
  const two = (n) => String(n).padStart(2, '0');
  D.logWhen = function (at) { const d = new Date(at), y = d.getFullYear() !== new Date().getFullYear() ? d.getFullYear() + '/' : ''; return y + (d.getMonth() + 1) + '/' + d.getDate() + ' ' + two(d.getHours()) + ':' + two(d.getMinutes()); };
  const whenText = (at) => { const d = new Date(at); return D.logWhen(at) + ' ' + d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월' + d.getDate() + '일'; };
  const techName = (k) => (D.TECH.find((x) => x[0] === k) || [k, '보유 관리'])[1];
  const titleOf = (id) => { const s = MT.scenarioById(id); return s ? s.title : id; };

  // 한 하루의 판들 (장중 판 + 종가). kind = 기법 고르기에 쓰는 묶음
  D.logRounds = function (e) {
    const out = e.st.results.filter((x) => x && !x.skipped && x.score).map((x) => ({ at: e.at, time: (x.at || '').slice(0, 5), name: (x.names || {}).tgt || '', kind: x.tech || 'hold', what: titleOf(x.id) + ' · ' + x.variant,
      mine: x.pick ? (x.pick.tech === x.tech ? '✓ ' : '✗ ') + techName(x.pick.tech) : '보유 관리', sc: x.score.total, ok: x.score.total >= D.LOG_OK, pnl: x.bought ? x.pnl : null }));
    const c = e.st.close;
    if (c && !c.skipped && c.score) out.push({ at: e.at, time: e.day.close.id === 'strike' ? '15:08' : '14:56', name: c.name || '', kind: 'close', what: (e.day.close.id === 'strike' ? '마감 전 정리' : '종가 베팅') + ' · ' + c.variant, mine: c.bought ? '매수' : '매수 안 함', sc: c.score.total, ok: c.score.total >= D.LOG_OK, pnl: c.bought ? c.pnl : null });
    const day = whenText(e.at) + ' ' + MT.marketGuide[e.day.ri][0] + ' ' + (e.tag || '');
    out.forEach((r) => { r.ri = e.day.ri; r.lv = e.day.lv; r.text = [day, r.time, r.name, r.what, r.kind === 'close' ? '종가' : techName(r.kind)].join(' ').toLowerCase(); });
    return out;
  };
  // 하루마다: 자세히 저장한 날 + 예전 기록(점수만). 새 날이 위
  D.logDays = function () {
    const log = D.logLoad(), have = new Set(log.map((e) => e.at));
    const full = log.map((e) => {
      const rs = D.logRounds(e), cards = (e.st.cards || []).map((c) => (D.cardOf(c.id) || {}).name || '');
      return { at: e.at, lv: e.day.lv, ri: e.day.ri, sum: D.total(e.st).sum, won: e.st.won, ok: rs.filter((r) => r.ok).length, n: rs.length, tag: e.tag, picked: !!e.day.picked, full: true, rounds: rs,
        text: (whenText(e.at) + ' ' + MT.marketGuide[e.day.ri][0] + ' ' + (e.tag || '') + ' ' + cards.join(' ')).toLowerCase() };
    });
    const old = D.load().days.filter((d) => d && d.at && d.parts && MT.marketGuide[d.ri] && !have.has(d.at)).map((d) => ({ at: d.at, lv: d.lv, ri: d.ri, sum: d.parts.sum, won: d.won, ok: null, n: null, tag: null, picked: false, full: false, rounds: [],
      text: (whenText(d.at) + ' ' + MT.marketGuide[d.ri][0]).toLowerCase() }));
    return full.concat(old).sort((a, b) => b.at - a.at);
  };
  // 찾기. f = { q(띄어 쓴 말 모두), ri, lv, kind, res('ok'|'no') } — 빈 값은 전체
  const words = (f) => String(f.q || '').toLowerCase().replace(/(\d+)\s*월\s*(\d+)\s*일/g, '$1월$2일').split(/\s+/).filter(Boolean);
  // 숫자로 시작하는 말은 앞에 다른 숫자가 붙은 곳은 뺀다 ("2월"이 12월에, "5일"이 15일에 걸리지 않게). "12월 5일"은 한 말로 묶는다 ("5일선"에 걸리지 않게)
  const has = (t, w) => { if (!/^\d/.test(w)) return t.includes(w); for (let i = t.indexOf(w); i >= 0; i = t.indexOf(w, i + 1)) if (!i || !/\d/.test(t[i - 1])) return true; return false; };
  const dayFit = (d, f) => (f.ri == null || d.ri === f.ri) && (f.lv == null || d.lv === f.lv);
  const roundFit = (r, f) => (!f.kind || r.kind === f.kind) && (!f.res || r.ok === (f.res === 'ok'));
  D.logFindRounds = (days, f) => { const w = words(f); return days.filter((d) => dayFit(d, f)).flatMap((d) => d.rounds.filter((r) => roundFit(r, f) && w.every((x) => has(r.text, x)))); };
  D.logFindDays = function (days, f) {
    const w = words(f), byRound = !!(f.kind || f.res);
    return days.filter((d) => {
      if (!dayFit(d, f)) return false;
      if (!byRound && w.every((x) => has(d.text, x))) return true;
      if (!byRound && !w.length) return true;
      return d.rounds.some((r) => roundFit(r, f) && w.every((x) => has(r.text, x) || has(d.text, x))); // 고른 기법·결과와 찾는 말이 같은 판에 있어야
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
