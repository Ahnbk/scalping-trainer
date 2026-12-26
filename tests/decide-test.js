/* v35 그날의 결정: 자료 모양 · 미리 보기 금지 · 이름 · 연결 · 차트가 결정한 날까지만 보이는지 */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
module.exports = function (MT, ok) {
  const opens = require('./opens.js')(MT), D = MT.decide, C = D.cases, ALL = D.all(), bad = {}, note = (k, x) => (bad[k] = bad[k] || []).push(x);
  ok(C.length >= 12 && ALL.length >= 38 && new Set(ALL.concat(D.held).map((c) => c.id)).size === ALL.length + D.held.length, 'decide cases', C.length);
  ok(D.held.every((c) => c.held && !D.caseOf(c.id)) && !C.some((c) => /검색|추정|잡음|맞춤|대조/.test(c.date)), 'decide keeps only cases the book dates', C.filter((c) => /검색|추정|잡음/.test(c.date)).map((c) => c.id).join());
  // 원문에 날짜나 연도가 없는 사례는 따로 모으고, 목록과 글 첫머리에서 자체 검색했다고 알린다
  ok(D.extra.length && D.extra.every((c) => /자체 검색했습니다|정했습니다/.test(c.est) && c.est.length <= 40 && /자체 검색|잡음|시세로 맞춤|영상 대조/.test(c.date) && D.caseOf(c.id) === c && !C.includes(c)) && !C.some((c) => c.est) && /block\('별도 사례', D\.extra/.test(src('js/decide/decide-view.js')), 'decide keeps estimated cases apart');
  // 앱 어디에서든 #train/decide/<id> 연결은 실린 사례로만 간다
  const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(d + '/' + e.name) : /\.js$/.test(e.name) ? [d + '/' + e.name] : []));
  const dead = walk('js').flatMap((f) => [...src(f).matchAll(/train\/decide\/([a-z0-9]+)/g)].filter((m) => !D.caseOf(m[1])).map((m) => f + ' ' + m[1]));
  ok(!dead.length, 'decide links point to kept cases', dead.join());
  const les = new Set(Object.values(MT.courses).flatMap((x) => x.lessons.map((l) => l.id)));
  const BAN = /만쥬|전황|디앤서|수급단타왕|동주(?!의)|돌고래|침착해|원정연|이진호|주미사|나주다|키움|영웅문|유안타|이베스트|\[0\d{3}\]|개파락|외인|투경|잡주|시배|배팅|수익\s*보장/;
  ALL.forEach((c) => {
    const Q = D.questions(c), L = c.links, all = JSON.stringify(c);
    if (BAN.test(all) || /undefined|NaN|null,/.test(all)) note('text', c.id + ':' + (all.match(BAN) || [''])[0]);
    if (Q.length < 6 || Q.some(([, q]) => !q || q.opts.length < 3 || q.opts.length > 4 || new Set(q.opts).size !== q.opts.length || !q.opts[q.a] || !q.why)) note('quiz', c.id);
    // 보기를 섞어도 정답은 자료의 정답 그대로
    if (Q.some(([, q]) => D.mix(q, MT.rng(3)).find((o) => o.ok).t !== q.opts[q.a] || D.mix(q, MT.rng(5)).length !== q.opts.length)) note('mix', c.id);
    if (!D.REGIME[c.mkt.regime] || (c.mkt.am && !D.REGIME[c.mkt.am]) || !D.GROUPS.includes(c.group) || c.era !== D.eraOf(c.day)) note('kind', c.id);
    if (!(L.lessons || []).length || L.lessons.some((x) => !les.has(x)) || (L.replay && !MT.replay.caseOf(L.replay)) || (L.cse && !MT.caseById(L.cse)) || (L.drill && !opens(L.drill))) note('links', c.id + ' ' + JSON.stringify(L));
    // 답하기 전 화면(시황 · 재료 · 종목)에 결정한 날보다 뒤의 날짜가 있으면 미리 보기
    const y = +c.day.slice(0, 4), md = +c.day.slice(5, 7) * 100 + +c.day.slice(8), early = JSON.stringify([c.title, c.sum, c.mkt.rows, c.mkt.known, c.mkt.q, c.news.known, c.news.q, c.pick.known, c.pick.q]);
    if (!c.mkt.period) for (const m of early.matchAll(/(?:(\d{4})-)?\b(\d\d)-(\d\d)\b/g)) if ((m[1] ? +m[1] : y) * 10000 + +m[2] * 100 + +m[3] > y * 10000 + md) note('early', c.id + ' ' + m[0]);
    if (/나중에 드러|결과적으로|결국 \+/.test(early)) note('early', c.id);
    if (!c.review.now || !c.lesson) note('now', c.id);
    // 마감 전 시각(15:20 · 마감 무렵)에는 그날 종가를 확정된 값처럼 쓰지 않는다
    c.act.forEach((a) => { if (/15:[12]\d|마감 무렵/.test(a.at) && /\d원(\([+−][\d.]+%\))?(입니다|으로)/.test(a.see) && !/부근|근처|상한가|마감 기준/.test(a.see)) note('close', c.id + ' ' + a.at); });
  });
  ok(!Object.keys(bad).length, 'decide data', JSON.stringify(bad).slice(0, 600));
  // 정답 자리가 한쪽에 몰려 있어도 화면에서는 섞인다. 자료의 장세는 네 가지가 모두 있다
  ok(Object.keys(D.REGIME).every((r) => C.some((c) => c.mkt.regime === r)), 'decide has every regime');
  // 차트: 결정한 날에서 끊긴다
  const box = { MT: { decide: { charts: {} } } }, cf = 'js/decide/decide-charts.js'; if (fs.existsSync(path.join(ROOT, cf))) new Function('window', 'globalThis', src(cf))(box, box); const CH = box.MT.decide.charts, miss = [];
  ALL.filter((c) => c.chart).forEach((c) => { const x = CH[c.id]; if (!x || String(x.d[x.cut]) !== c.chart.cut || x.cut >= x.d.length - 1 || x.d.length !== x.b.length || x.cut < x.d.length - x.show || x.spots.length !== c.chart.spots.length || +c.chart.cut > +c.day.replace(/-/g, '') && !c.mkt.period) miss.push(c.id); });
  ok(!miss.length, 'decide charts match the cases (node tools/build_decide_charts.js)', miss.join());
  // 같은 사례를 다루는 화면끼리 날짜가 같다: 그날의 결정 ↔ 실전 사례 따라 하기 (한쪽만 고치고 남기는 일 막기)
  const diff = ALL.filter((c) => c.links.replay).map((c) => [c, MT.replay.caseOf(c.links.replay)]).filter(([c, r]) => !r.date.startsWith(c.day) || /자체 검색/.test(c.date) !== /자체 검색/.test(r.date));
  ok(!diff.length, 'decide and replay agree on the date', diff.map(([c, r]) => c.id + ' ' + c.date + ' / ' + r.date).join());
  // 오늘 밤 큰 발표가 있으면 넘기지 않는다는 기준(레슨 C15 · 퀴즈 C14)과 사례가 어긋나지 않게
  { const b = D.caseOf('bounce'); ok(b.kind !== '정석' && /0%/.test(b.review.now) && /0원/.test(b.news.q.why), 'decide bounce case keeps the no-overnight rule'); }
  ok(ALL.filter((c) => c.chart && c.chart.after).every((c) => c.chart.cut === c.day.replace(/-/g, '')) && MT.cc.CASES.every((c) => c[2].some((r) => r[0] === '시기' || r[0] === '시황')), 'every casebook card says when it was');
  // 지시서(2026-12-26)로 바로잡은 사실: 두산 15억과 8억은 다른 매매 · LG전자 금액은 싣지 않음 · 하이닉스는 다음 날 청산
  ok(!walk('js').some((f) => /376,884,534|3억 7,688/.test(src(f))) && !/15억/.test(JSON.stringify(D.caseOf('doosan').plan)) && D.caseOf('hynix19').act.some((a) => a.at.startsWith('09-20')), 'decide keeps the corrected facts');
  // 지시서(2026-12-26 원문 순도): 남이 덧붙인 사례와 해석은 싣지 않고, 원문을 못 본 사례는 뺀다
  const own = walk('js').filter((f) => !/^js\/leeno\/|charts\.js$/.test(f)).map((f) => [f, src(f)]);
  const old = own.filter(([, s]) => /클로봇|로보티즈|유한양행|오토닉스|멜콘|몸통 전체가 120선|120선 위에 완전|첫 봉 몸통|3분봉 60선|상위 20(위|개)? ?(안|중)|이후 \+150%/.test(s)).map(([f]) => f);
  ok(!old.length, 'only the first-hand rules and cases', old.join());
  // 2026-09-14 저녁장 뒤의 일봉은 정규장(15:30) 값이고, 저녁장 값은 따로 있다
  { const x = CH.namuga, i = x.d.indexOf(20261209); ok(x.b[i][3] === 19600 && x.b[i][1] === 20100 && x.night[20261209] === 20300 && Object.keys(CH).every((k) => CH[k].name === '코스피' || !CH[k].d.some((d) => d >= 20260914) || CH[k].night) && /정규장 종가 18,170원/.test(JSON.stringify(D.caseOf('down11'))), 'daily bars use the 15:30 close'); }
  // 점수 · 기록
  const keep = MT.store.get('decide', null), c0 = C[0], n = c0 ? D.questions(c0).length : 1;
  MT.store.remove('decide');
  ok(!!c0 && D.save(c0, Array(n).fill(true)) === 100 && D.save(c0, [true]) === Math.round(100 / n) && D.record(c0).best === 100 && D.record(c0).n === 2, 'decide keeps the best score');
  if (keep == null) MT.store.remove('decide'); else MT.store.set('decide', keep);
  // 기기 사이에 합칠 때: 점수와 메모가 남고, 최고점은 어느 기기 것이든 지킨다
  const S = MT.syncMerge, A = S.clean('decide', { v: { nine: { best: 100, last: 100, n: 3, at: 10 } }, e: { nine: 10 } }), B2 = S.clean('decide', { v: { nine: { best: 40, last: 40, n: 1, at: 20 }, kcs15: { best: 50, last: 50, n: 1, at: 5 } }, e: { nine: 20, kcs15: 5 } });
  const M1 = S.merge('decide', A, B2), M2 = S.merge('decide', B2, A);
  ok(M1.v && M1.v.nine.best === 100 && M1.v.nine.last === 40 && M1.v.nine.n === 3 && M1.v.kcs15.best === 50 && S.canon(M1) === S.canon(M2) && S.canon(S.merge('decide', M1, A)) === S.canon(M1), 'decide records survive sync');
  ok((S.clean('decide-note', { v: { nine: { t: '메모', at: 1 } }, e: { nine: 1 } }).v || {}).nine.t === '메모', 'decide notes survive sync');
  // 재현 · 사례 연구에서 시황 상자로 이어진다
  const rp = ALL.filter((c) => c.links.replay), cs = ALL.filter((c) => c.links.cse);
  ok(rp.length >= 7 && rp.every((c) => D.forReplay(c.links.replay)) && new Set(rp.map((c) => c.links.replay)).size === rp.length && cs.every((c) => D.forCase(c.links.cse)), 'decide linked from replay and cases', rp.map((c) => c.links.replay).join());
  ok(/MT\.decide\.brief\(dk\)/.test(src('js/replay/replay-view.js')) && /MT\.decide\.brief\(dk\)/.test(src('js/cases.js')) && MT.hub.items().some((i) => i.key === '#train/decide'), 'decide hooked up');
  ['a', 'b', 'c', 'd', 'e', 'core', 'view'].forEach((f) => ok(fs.existsSync(path.join(ROOT, 'js/decide/decide-' + f + '.js')) && src('js/decide/decide-' + f + '.js').split('\n').length <= 700, 'decide file size ' + f));
};
