// 세 자료 공통 원칙: 문제 종류가 다 나오고, 두 과정 모두에 훈련·레슨·퀴즈가 있으며, 화면 글에 사람 이름이 없다
module.exports = function (MT, ok) {
  const C = MT.common;
  const d = C.drill;
  const tags = {};
  for (let s = 1; s <= 300; s++) d.set(MT.rng(s)).forEach((q) => { tags[q.tag] = (tags[q.tag] || 0) + 1; });
  const need = ['국면·테마', '국면·지수', '국면·급락', '국면·고갈', '거르기·통과', '거르기·시총', '거르기·호가', '거르기·과열', '시간대·개장', '시간대·조기퇴근', '시간대·점심', '시간대·종가', '돈관리·종료', '돈관리·계속', '돈관리·비율주문', '돈관리·출금', '돈관리·방향섞기', '돈관리·일정재료'];
  const miss = need.filter((t) => !(tags[t] > 5));
  ok(miss.length === 0, 'common drill covers all kinds', miss.join(',') + ' ' + JSON.stringify(tags));
  // 손실 한도 규칙: -2% 이상이면 종료가 정답
  let badStop = 0;
  for (let s = 1; s <= 200; s++) { const q = C.moneyQ(MT.rng(s), 0); const p = +/-(\d+\.\d)%/.exec(q.q)[1]; if ((p >= 2) !== (q.a === 1)) badStop++; }
  ok(badStop === 0, 'common daily-loss answer rule', badStop);
  ok(!MT.sceneDrills.some((x) => x.id === 'x-common') && !MT.trend.scenes.some((x) => x.id === 'x-common') && MT.courses.c.scenes.some((x) => x.id === 'x-common'), 'common drill only in common course');
  ok(MT.lessons.some((L) => L.id === 'L17') && MT.trend.lessons.some((L) => L.id === 'T23'), 'common lesson in both courses');
  ok(MT.quizBank.filter((q) => q.tag === 'L17').length >= 5 && MT.trend.quizBank.filter((q) => q.tag === 'T23').length >= 5, 'common quiz in both courses');
  // 화면 글(문제·레슨·퀴즈·표·새 훈련)에 사람 이름 없음
  const NAMES = /만쥬|전황|디앤서|이진호|이종호/;
  let named = [];
  for (let s = 1; s <= 50; s++) d.set(MT.rng(s)).forEach((q) => { const t = q.q + q.why + q.opts.join() + JSON.stringify(q.guide) + JSON.stringify(q.look); if (NAMES.test(t)) named.push(q.tag); });
  if (NAMES.test(JSON.stringify(C.TIMES) + JSON.stringify(C.DIFFS) + JSON.stringify(MT.lessons.find((L) => L.id === 'L17')) + JSON.stringify(MT.quizBank.filter((q) => q.tag === 'L17')))) named.push('lesson/table');
  const pv = MT.scenarioById('pair-vi');
  ['직행', '해제밀림', '직전실패', '체결느림'].forEach((v) => { const b = pv.build(3, v); if (NAMES.test(JSON.stringify(b.guides) + JSON.stringify(b.checks) + pv.title + pv.summary + pv.scene + JSON.stringify(pv.watch) + JSON.stringify(MT.variantInfo['pair-vi']))) named.push('pair-vi ' + v); });
  ok(named.length === 0, 'no person names in screen text', named.join(','));
};

// 배포 점검: index.html의 ?v= 번호가 파일 내용과 맞는다 (python tools/stamp_versions.py 를 돌렸는지)
module.exports.stamps = function (ok) {
  const fs = require('fs'), path = require('path'), crypto = require('crypto');
  const root = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const bad = [];
  for (const m of html.matchAll(/(?:src|href)="([^"#?]+\.(?:js|css))\?v=(\d+)"/g)) {
    const h = crypto.createHash('md5').update(fs.readFileSync(path.join(root, m[1]))).digest('hex');
    if (String(parseInt(h.slice(0, 8), 16) % 1e8).padStart(8, '0') !== m[2]) bad.push(m[1]);
  }
  ok(bad.length === 0, 'index.html ?v= stamps match files (run python tools/stamp_versions.py)', bad.join(', '));
};
