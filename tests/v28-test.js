// v28 하루 실전 다양한 상황: 오늘 일정 · 장중 돌발 · 얇은 장세 보강 · 골라서 하루 (docs/plans/v28_day_variety_plan.md)
const fs = require('fs');
const path = require('path');
module.exports = function (MT, ok) {
  const D = MT.day, src = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const cards = D.SPECIAL.concat(D.INCIDENT);
  ok(D.SPECIAL.length === 9 && D.INCIDENT.length === 12, 'v28 9 special days + 12 incidents', D.SPECIAL.length + '/' + D.INCIDENT.length);
  ok(cards.every((c) => c.name && c.t && c.q && c.why && c.opts.length === 4 && new Set(c.opts).size === 4 && c.ris.length), 'v28 every card has text, 4 different answers, a reason');
  ok(new Set(cards.map((c) => c.id)).size === cards.length, 'v28 card ids are unique');
  // 정답이 늘 가장 긴 보기면 읽지 않고 맞힌다
  const longest = cards.filter((c) => c.opts[0].length > Math.max(...c.opts.slice(1).map((x) => x.length)) + 3).map((c) => c.id);
  ok(longest.length <= cards.length / 3, 'v28 the right answer is not usually the longest', longest.join());
  // 배우기 주소가 실제로 있다
  const badLink = cards.filter((c) => c.learn).filter((c) => { const m = c.learn[0].match(/^#(c\/)?learn\/(\w+)$/); if (m) return !(m[1] ? MT.courses.c.lessons : MT.lessons).some((l) => l.id === m[2]); return !/^#(train\/pad|c\/train\/scene\/c-sort)$/.test(c.learn[0]); }).map((c) => c.id);
  ok(!badLink.length, 'v28 card lesson links exist', badLink.join());
  // 제도 수치
  const T = (id) => { const c = D.cardOf(id); return c.t + c.why + (c.row || ''); };
  ok(/−5% 아래에서 1분/.test(T('sidecar')) && /5분 동안 멈/.test(T('sidecar')), 'v28 sidecar 5% · 1 min · 5 min');
  ok(/−8% 아래에서 1분/.test(T('cb')) && /20분 동안 멈/.test(T('cb')) && /10분 동안 주문을 모아/.test(T('cb')) && /취소만/.test(T('cb')), 'v28 circuit breaker 8% · 1 min · 20 min · 10 min auction');
  ok(/3·6·9·12월 둘째 목요일/.test(T('expiry')) && /15:20~15:30/.test(T('expiry')), 'v28 expiry day');
  ok(/9:30\(외국인만\)·10:00·11:30·13:20·14:30/.test(T('flow')) && D.cardOf('flow').win[0] >= 665 && D.cardOf('flow').win[1] < 690, 'v28 stale investor numbers: shown 11:05~11:25, value is 10:00');
  // 새 상황 6개: 이름 · 카드 · 해석 · 유혹 규칙
  const N = MT.dayScen4, nm = { lead: '가온테크', tgt: '나래전자', theme: '로봇' };
  let bad = [];
  Object.keys(N).forEach((id) => N[id].forEach((v) => { const c = D.CARD[id](nm, v); if (!MT.scenarioById(id).variants.includes(v) || !MT.variantInfo[id][v] || !MT.psychOf(id, v) || !c || c === D.CARD[id](nm, '__none__') || /상따|짝꿍|낙주|돌파매매|종가 베팅|시가 베팅|관망/.test(c)) bad.push(v); }));
  ok(!bad.length && Object.values(N).flat().length === 6, 'v28 six new situations are complete', bad.join());
  ok(N.tempt.every((v) => MT.temptRule[v]), 'v28 new temptations map to a taboo rule');
  // 하루 1,200일: 일정·돌발·판이 서로 맞는다
  const seen = {}, why = [], cnt = {}; let sp = 0, all = 0;
  for (let ri = 0; ri < 6; ri++) for (let lv = 1; lv <= 3; lv++) for (let s = 1; s <= 70; s++) {
    const d = D.plan(s * 53 + ri * 7 + lv, lv, [], { ri: ri }), S = d.special ? D.cardOf(d.special) : null;
    all++; if (S) sp++;
    d.rounds.concat([d.close]).forEach((r) => { const k = r.id + ':' + r.variant; seen[k] = 1; if (D.ONLY_ON[k] && D.ONLY_ON[k] !== d.special) why.push('only ' + k); });
    d.cards.forEach((c) => { seen['card:' + c.id] = 1; if (!D.cardOf(c.id).ris.includes(ri)) why.push('ris ' + c.id); });
    const cal = d.board.find((x) => x[3] === 'cal'), news = d.board.find((x) => x[3] === 'news')[1];
    if (!cal || (S ? cal[1] !== S.row : !/특별한 일정 없음/.test(cal[1]))) why.push('row');
    if (d.special === 'fomc' && /FOMC/.test(news)) why.push('fomc news');
    if (S && (d.cards[0].id !== d.special || d.cards[0].at !== '08:50')) why.push('first card');
    if (S && S.close && !d.cards.some((c) => c.id === 'cb') && d.close.id + ':' + d.close.variant !== S.close) why.push('special close ' + d.special);
    if (S && S.trap && !d.rounds.some((r) => r.variant === S.trap)) why.push('special trap ' + d.special);
    if (S && S.round && !d.rounds.some((r) => r.id === S.round[0] && r.variant === S.round[1])) why.push('special round');
    if (d.cards.length !== (S ? 1 : 0) + D.LEVELS[lv - 1].cards) why.push('count ' + d.cards.length);
    if (d.cards.some((c, i) => i && d.cards[i - 1].at > c.at)) why.push('order');
    if (d.cards.filter((c) => c.down).length > 1) why.push('two shocks');
    if (d.cards.some((c) => c.id === 'sidecar') && d.rounds.some((r) => r.variant === '사이드카급락_보유정리')) why.push('sidecar twice');
    const cb = d.cards.find((c) => c.id === 'cb'); if (cb && (d.rounds.some((r) => r.at > cb.at) || !D.cardOf('cb').close.includes(d.close.variant))) why.push('cb');
    cnt[ri] = cnt[ri] || new Set(); d.rounds.concat([d.close]).forEach((r) => cnt[ri].add(r.id + ':' + r.variant));
  }
  ok(!why.length, 'v28 day audit: calendar, incidents and rounds agree', [...new Set(why)].slice(0, 6).join(' | '));
  ok(sp / all > 0.3 && sp / all < 0.5, 'v28 about 4 in 10 days are special', (sp / all).toFixed(2));
  // 모든 상황이 하루에 나온다 (judge = 따로 하는 판독, 두 유혹은 손절·수익 뒤에 끼어듦)
  const need = []; MT.scenarios.forEach((sc) => sc.id !== 'judge' && sc.variants.forEach((v) => need.push(sc.id + ':' + v)));
  cards.forEach((c) => need.push('card:' + c.id));
  const miss = need.filter((k) => !seen[k] && !['tempt:복수재진입', 'tempt:수익뒤뇌동'].includes(k));
  ok(!miss.length, 'v28 every situation can appear in a day', miss.join(', '));
  ok([1, 4, 5].every((ri) => cnt[ri].size >= 25), 'v28 thin regimes have 25+ situations', [0, 1, 2, 3, 4, 5].map((ri) => cnt[ri].size).join());
  // 골라서 하루
  const p1 = D.plan(11, 2, [], { ri: 0, special: 'expiry' }), p2 = D.plan(11, 2, [], { special: 'rebal' }), p3 = D.plan(11, 2, [], { ri: 4, special: 'none' });
  ok(p1.ri === 0 && p1.special === 'expiry' && p2.ri === 5 && p2.special === 'rebal' && p3.ri === 4 && !p3.special, 'v28 picked regime and calendar are honoured');
  ok(D.plan(11, 2, [], { ri: 4, special: 'expiry' }).special === null, 'v28 calendar that does not fit the regime is ignored');
  // 비중 축소: 급변 뒤부터, 집중 연습은 제외
  const dd = { cards: [{ id: 'turn', at: '10:00', down: true }] };
  ok(!D.isDown(dd, '09:50:00') && D.isDown(dd, '10:01:00') && !D.isDown({ drill: 'pair', cards: dd.cards }, '10:01') && !D.isDown({}, '10:01'), 'v28 size-down only after the shock');
  const rd = { ri: 0, cards: dd.cards, rounds: [] }, res = { score: 100 };
  ok(D.scoreRound(rd, { id: 'pair', variant: '성공', at: '10:05:00' }, { tech: 'pair', size: 'std' }, res).size === 15 && D.scoreRound(rd, { id: 'pair', variant: '성공', at: '09:30:00' }, { tech: 'pair', size: 'std' }, res).size === 0, 'v28 round size is judged by the time of the shock');
  ok(D.drillPlan(9, 2, 'pair', {}).cards.length === 0 && !D.drillPlan(9, 2, 'pair', {}).special, 'v28 drills have no calendar or incidents');
  // 채점·저장
  const st = D.newState(D.plan(5, 2, [])); st.cards = [{ id: 'hts', at: '09:30', ok: true, ans: 0 }, { id: 'rumor', at: '10:00', ok: false, ans: 1 }];
  st.close = { skipped: true };
  ok(D.total(st).rule === 7, 'v28 a wrong card costs 3 rule points', D.total(st).rule);
  const mem = {}, g0 = MT.store.get, s0 = MT.store.set;
  MT.store.get = (k, d) => (k in mem ? JSON.parse(mem[k]) : d); MT.store.set = (k, v) => { mem[k] = JSON.stringify(v); };
  D.record(st); const a = D.load(); st.day.picked = true; D.record(st); const b = D.load();
  MT.store.get = g0; MT.store.set = s0;
  ok(a.days.length === 1 && b.days.length === 1 && b.codex['card:hts'].best === 100 && b.codex['card:hts'].seen === 2 && b.codex['card:rumor'].best === 0, 'v28 picked-regime days feed the codex, not the day list');
  // 예전 임시 저장(일정·카드 없음)도 이어진다
  const old = D.plan(5, 2, []); delete old.cards; delete old.special;
  ok(D.scoreRound(old, old.rounds[0], null, res) && D.cardMiss({}) === 0, 'v28 old drafts without cards still score');
  // 훈련 시작 창: 상황의 시작 시각과 장면 글의 시각이 어긋나지 않는다
  const off = [];
  MT.scenarios.forEach((sc) => sc.variants.forEach((v) => { const b = sc.build(3, v), t = MT.sceneOf(sc, b), at = (b.spec.clockStart || (b.spec.clock && b.spec.clock[0].at) || '').slice(0, 5); const m = t.match(/^(\d\d:\d\d)/); if (t !== sc.scene && (!m || m[1] !== at || /undefined/.test(t))) off.push(v + ' ' + at); }));
  ok(!off.length && MT.sceneOf(MT.scenarioById('strike'), MT.scenarioById('strike').build(3, '만기일_마감전정리')).startsWith('15:08'), 'v28 start window matches the situation clock', off.join());
  // 차트 기준선: 이름표가 겹치지 않고, 보이는 높이 그대로 그린다 (v28.1)
  const tg = MT.spreadTags([20, 22, 190], 30, 16, 200), tb = MT.spreadTags([198, 199], 30, 16, 200);
  ok(tg[1] - tg[0] >= 30 && tg[2] === 190 && tb[1] <= 200 && tb[1] - tb[0] >= 30 && src('js/sim/panels.js').includes('cv.clientHeight'), 'v28.1 chart line labels stay apart', JSON.stringify([tg, tb]));
  const dv = src('js/day/day-view.js');
  ok(/again: day0/.test(dv) && /today: true/.test(dv) && /JSON\.parse\(o\.again\)/.test(dv), 'v28 same day again and today are fixed days');
  ok(!/warn && !day\.drill/.test(dv + src('js/day/day-run.js')), 'v28 size-down rule lives in one place (D.isDown)');
  ok(src('js/sim/scen-day-extra4.js').split('\n').length <= 700, 'v28 scenario file under 700 lines');
};
