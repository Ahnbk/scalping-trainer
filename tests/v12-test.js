// v12 시험: 차트 전일가격 기준선 · 장면 훈련 개편 · 마스터 커리큘럼
const fs = require('fs');
const path = require('path');
module.exports = function (MT, ok) {
  const src = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

  // 1단계: 차트 기준선(전일가격) — 실제 키움 종합차트 '기준선 → 전일가격'과 같은 선만. '내 평단'·첫 틱 '기준가' 같은 가짜 선은 없음
  const chartLabels = (s) => {
    const labs = [];
    const c2d = { clearRect() {}, fillRect() {}, fillText(t) { labs.push(t); }, measureText: (t) => ({ width: String(t).length * 22 }), setLineDash() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, arc() {}, fill() {} };
    const cv = { width: 0, height: 0, style: {}, getContext: () => c2d };
    MT.simPanels.chart({ clientWidth: 500, querySelector: () => cv }, { spec: {}, log: [], pos: { qty: 10, avg: 10100 } }, s);
    return labs;
  };
  const base = (prev, ps) => ({ prev: prev, price: ps[ps.length - 1], def: { segs: [] }, hist: ps.map((p, i) => ({ p: p, t: i })) });
  ok(chartLabels(base(10000, [10000, 10050, 10100])).indexOf('전일가격') >= 0, 'v12 chart prev-close line when near');
  ok(chartLabels(base(10000, [12000, 12050, 12100])).indexOf('전일가격') < 0, 'v12 chart no prev-close line when far');
  const withLine = base(10000, [10000, 10050]); withLine.def.lines = [{ price: 10050, color: '#000', label: '저항' }];
  ok(chartLabels(withLine).indexOf('전일가격') < 0, 'v12 chart prev-close line only when no other line');
  const ps = src('js/sim/panels.js');
  ok(!/내 평단/.test(ps) && !/'기준가'/.test(ps), 'v12 chart no unverified avg/first-tick lines');
  // 2단계: 장면 훈련 — 가이드는 먼저 스스로 고르고, 틀렸을 때만 ①② 번호·볼 곳. 손가락 애니메이션 없음
  const sv = src('js/scene/view.js');
  ok(sv.indexOf('ghostHand') < 0 && !/\bended\b/.test(sv), 'v12 scene no ghost hand, no unused flag');
  ok(/if \(!okk && mode === 'guide'\) \{\s*guidedNow = true;\s*showMarks\(q\);/.test(sv), 'v12 scene marks only after wrong pick');
  ok(/qbox\.replaceChildren\(h\('p', \{ class: 'sc-qt' \}, \[q\.q\]\), opts, fb\);/.test(sv), 'v12 scene no look list before picking');
  ok(/MT\.curriculum && MT\.curriculum\.nextCard/.test(sv), 'v12 scene end shows next mission card');
  const sc = src('css/scene.css');
  ok(/@media \(min-width: 768px\)[\s\S]*repeat\(2, minmax\(0, 1fr\)\)/.test(sc) && /@media \(min-width: 1280px\)/.test(sc), 'v12 scene 3 size steps, 2 columns from 768px');
  ok(/html\[data-theme="dark"\] \.sc-opt\.right/.test(sc) && sc.lastIndexOf('.sc-opt.right') > sc.lastIndexOf('html[data-theme="dark"] .sc-opt {'), 'v12 scene dark keeps right/wrong colors');
  ok(sc.split('\n').filter((l) => /\.sc-(opt|top)/.test(l)).every((l) => { const m = l.match(/min-height:\s*(\d+)px/); return !m || +m[1] >= 40; }), 'v12 scene buttons >= 40px');
  // 3단계: 마스터 커리큘럼 — 미션 id가 본 앱에 모두 있고, 진도 계산이 본 앱 저장 모양과 맞고, BK 기록은 지우지 않음
  const CU = MT.curriculum;
  const sum0 = CU.summary();
  const allIt = CU.STAGES.flatMap((st) => st.items.concat(st.drills || []));
  // v24 배우기 중심: v33 본 과정은 레슨만 21장, 나중 훈련 31개(핵심 9 · 졸업 1 · 심화 21, 리노는 참고 과정으로 빠짐) (v25 시가 베팅 정석 +1·+1, v27 시황 보강 +1·+1, v29 퇴근 후 +4·+5, v34 조 단위 종배형 +1·+1), 같은 내용 훈련 9개는 빠짐
  ok(CU.STAGES.length === 10 && CU.STAGES.every((st, i) => st.no === i + 1) && sum0.total === 22 && CU.STAGES.every((st) => st.items.length && st.items.every((it) => it.type === 'lesson' || it.type === 'lessonMulti')), 'v34 curriculum 10 stages in order, 22 lessons only', CU.STAGES.length + '/' + sum0.total);
  ok(sum0.drillTotal === 32 && sum0.coreTotal === 9 && sum0.gradTotal === 1 && sum0.optTotal === 22 && CU.STAGES.every((st) => (st.drills || []).every((d) => ['core', 'grad', 'opt'].includes(d.tier) && d.type !== 'lesson' && d.type !== 'lessonMulti')), 'v34 later drills 32 (core 9 · grad 1 · opt 22)', sum0.drillTotal + '/' + sum0.coreTotal + '/' + sum0.gradTotal);
  const ks = allIt.map((i) => i.k);
  const gone = ['hts', 'pad', 'sc:h-sit', 'sc:c-sort', 'sc:c-money', 'sc:c-check', 'sc:c-news', 'sc:c-event', 'sc:l-matrix'];
  ok(new Set(ks).size === ks.length && ks.length === 54 && gone.every((k) => !ks.includes(k)), 'v24 repeat drills removed, keys unique', gone.filter((k) => ks.includes(k)).join(','));
  ok(CU.STAGES.find((x) => x.id === 'st8').items.map((i) => i.k).join() === 'lm:T4+T5,lm:T12+T14,l:C23', 'v24 stage 8 has trend lessons');
  const lessonIds = MT.courses.s.lessons.map((l) => l.id), lLessonIds = MT.courses.l.lessons.map((l) => l.id), tLessonIds = MT.courses.t.lessons.map((l) => l.id), cLessonIds = MT.courses.c.lessons.map((l) => l.id);
  const missing = [];
  for (const it of allIt) {
    const ids = it.store === 'l-lessons' ? lLessonIds : it.store === 'w-lessons' ? MT.courses.w.lessons.map((l) => l.id) : it.store === 't-lessons' ? tLessonIds : it.store === 'c-lessons' ? cLessonIds : lessonIds;
    if (it.type === 'lesson' && ids.indexOf(it.id) < 0) missing.push(it.k);
    if (it.type === 'lessonMulti') it.ids.forEach((x) => { if (ids.indexOf(x) < 0) missing.push(it.k + ':' + x); });
    if (it.type === 'sim' && !MT.scenarioById(it.id)) missing.push(it.k);
    const scenes = MT.courses[it.course] ? MT.courses[it.course].scenes : [];
    if (it.type === 'scene' && !scenes.some((d) => d && d.id === it.id)) missing.push(it.k);
  }
  ok(!missing.length, 'v12 curriculum mission ids exist in app', missing.join(','));
  const keep = {};
  ['lessons', 'results', 'hts', 'htsTour', 'htsTourDone', 'pad', 'c-scene', 'day-run', 't-lessons', 'b-lessons', 'b-scene', 'curActive', 'curLastKey'].forEach((k) => { keep[k] = MT.store.get(k, null); });
  CU.reset();
  ok(CU.summary().done === 0 && CU.summary().drillDone === 0, 'v12 curriculum starts at 0 after reset');
  MT.store.set('htsTour', 0); MT.store.set('htsTourDone', true); // 둘러보기를 끝낸 뒤 실제 저장 모양 (평가 함수는 남겨 둠)
  ok(CU.evalItem({ k: 'hts', type: 'hts', href: '#train/hts', altHref: '#train/hts/practice' }).done, 'v12 curriculum hts tour finished counts');
  const lm0 = CU.STAGES[0].items[0];
  MT.store.set('lessons', { L0: { correct: true, at: 1 } });
  ok(!CU.evalItem(lm0).done, 'v12 curriculum lessonMulti needs all lessons');
  MT.store.set('lessons', { L0: { correct: true, at: 1 }, L5: { correct: false, at: 2 } });
  ok(CU.evalItem(lm0).done, 'v12 curriculum lessonMulti done');
  // 배우기를 끝내면 다음 카드는 같은 단계 훈련이 아니라 다음 배우기
  CU.start('lm:L0+L5');
  ok(CU.summary().nextItem.item.k === 'lm:L1+L13+L14' && CU.summary().done === 1, 'v24 after lesson next is the next lesson, not a drill');
  const na = CU.nextAfter(CU.findItem('lm:L0+L5'), CU.summary());
  ok(na && na.kind === 'learn' && na.item.k === 'lm:L1+L13+L14' && /다음 배우기로 바로 가기/.test(src('js/curriculum.js')), 'v24 next card points to next lesson');
  const judge = CU.STAGES[3].drills.find((x) => x.k === 'sim:judge');
  MT.addScene('c-', { id: 'c-day', score: 85, right: 5, n: 6 });
  ok(CU.evalItem(CU.STAGES[2].drills[0]).done, 'v12 curriculum scene score from addScene');
  MT.addResult({ id: 'judge', mode: 'guide', score: 95, at: 0 });
  ok(!CU.evalItem(judge).done && CU.evalItem(judge).nextHref === judge.altHref, 'v12 R2 guide score does not pass sim mission');
  MT.addResult({ id: 'judge', mode: 'practice', score: 79, at: 1 });
  ok(!CU.evalItem(judge).done, 'v12 curriculum sim needs 80');
  const dBefore = CU.summary().done;
  MT.addResult({ id: 'judge', score: 80, at: 2 });
  ok(CU.evalItem(judge).done && CU.summary().coreDone === 1 && CU.summary().done === dBefore, 'v24 drill pass counts as core, not lesson progress');
  const d1 = CU.STAGES.find((x) => x.id === 'st9').drills.find((x) => x.k === 'day:1');
  MT.store.set('day-run', { days: [{ lv: 1, stopped: true, parts: { sum: 50 } }] });
  ok(CU.evalItem(d1).done, 'v12 R1 early-quit/brake day still counts as finished');
  MT.store.set('day-run', { days: [{ lv: 1, stopped: false, parts: { sum: 50 } }] });
  ok(CU.evalItem(d1).done, 'v12 curriculum finished day 1');
  // v33: 리노는 참고 과정 — 단계에는 없지만 자기 저장 키로 세는 계산은 남아 있다 (예전 기록 · 되돌리기)
  const lr = { k: 'lm:R1+R2', type: 'lessonMulti', ids: ['R1', 'R2'], store: 'l-lessons', base: '#l/', href: '#l/learn/R1', altHref: '#l/learn/R2' }, ld3 = { k: 'lday:3', type: 'day', course: 'l', lv: 3, min: 75, href: '#l/train/day' };
  MT.store.set('l-lessons', { R1: { correct: true, at: 1 } });
  ok(!CU.evalItem(lr).done && CU.evalItem(lr).nextHref === '#l/learn/R2' && CU.onMissionScreen(lr, '#l/learn/R2') && !CU.onMissionScreen(lr, '#learn/R2'), 'v19 leeno lessonMulti uses l-lessons and #l/learn');
  MT.store.set('l-day-run', { days: [{ lv: 3, parts: { sum: 74 } }] });
  ok(!CU.evalItem(ld3).done, 'v19 leeno day 3 needs 75');
  MT.store.set('l-day-run', { days: [{ lv: 3, parts: { sum: 75 } }] });
  ok(CU.evalItem(ld3).done, 'v19 leeno day 3 passes at 75');
  // v24: 추세 레슨은 t-lessons로 세고 #t/learn으로 간다, 배우기를 다 끝내면 다음은 핵심 훈련
  const t8 = CU.STAGES.find((x) => x.id === 'st8').items[0];
  MT.store.set('t-lessons', { T4: { correct: true, at: 1 } });
  ok(!CU.evalItem(t8).done && CU.evalItem(t8).nextHref === '#t/learn/T5', 'v24 trend lessonMulti uses t-lessons and #t/learn');
  ok(CU.onMissionScreen(t8, '#t/learn/T4') && !CU.onMissionScreen(t8, '#learn/T4'), 'v24 trend lesson mission screen is #t/learn');
  ok(CU.findItem('hts') === null && CU.nextAfter(null, CU.summary()).kind === 'learn', 'v24 old curLastKey of removed mission falls back to next lesson');
  const naMid = CU.nextAfter(CU.findItem('sim:judge'), CU.summary());
  ok(CU.summary().nextItem && naMid && naMid.kind === 'drill' && naMid.item.k !== 'sim:judge', 'v24 drill done mid-learning goes to next drill', naMid && naMid.item.k);
  const fill = (ids) => Object.fromEntries(ids.map((id) => [id, { correct: true, at: 1 }]));
  const need = { lessons: [], 't-lessons': [], 'c-lessons': [], 'w-lessons': [] };
  CU.STAGES.forEach((st) => st.items.forEach((it) => need[it.store || 'lessons'].push(...(it.ids || [it.id]))));
  Object.keys(need).forEach((k) => MT.store.set(k, fill(need[k])));
  const sAll = CU.summary();
  const naEnd = CU.nextAfter(CU.findItem('l:L16'), sAll), naDrill = CU.nextAfter(CU.findItem('sim:pair'), sAll);
  ok(sAll.pct === 100 && sAll.nextItem === null && naEnd && naEnd.kind === 'drill' && naEnd.item.tier === 'core' && naDrill.kind === 'drill' && /핵심 훈련 몰아 하기/.test(src('js/curriculum.js')), 'v24 all lessons done → next is core drill', sAll.pct + ' ' + (sAll.nextDrill && sAll.nextDrill.item.k));
  CU.reset();
  ok(MT.store.get('t-lessons', null) === null && MT.store.get('w-lessons', null) === null, 'v24 reset clears t-lessons, w-lessons');
  ok(/curTab = null; \/\/ 0%로/.test(src('js/curriculum.js')) && /drillGo\(nx\)/.test(src('js/curriculum.js')) && /html\[data-theme="dark"\] \.pop, html\[data-theme="dark"\] \.sheet/.test(src('css/theme.css')), 'v24 review fixes R1 R4 R5');
  ok(/\.cur-stages\[hidden\], \.cur-drills\[hidden\] \{ display: none; \}/.test(src('css/curriculum.css')) && /l-prac-fold/.test(src('js/lessons.js')) && /'details' : 'div'/.test(src('js/lessons.js')), 'v24 tab panels hide, lesson practice folds in curriculum');
  ok(src('css/curriculum.css').split('\n').filter((l) => /\.cur-(tab|fchip) \{/.test(l)).every((l) => +((l.match(/min-height:\s*(\d+)px/) || [])[1] || 0) >= 40), 'v24 tab and filter buttons >= 40px');
  MT.store.remove('l-lessons'); MT.store.remove('l-day-run');
  MT.store.set('b-lessons', { B1: { correct: true } }); MT.store.set('b-scene', [{ id: 'b-buy', score: 90 }]);
  CU.start('sim:judge');
  ok(CU.isActive() && typeof CU.nextCard === 'function' && MT.store.get('curLastKey', '') === 'sim:judge', 'v12 curriculum start');
  CU.reset();
  ok(!!MT.store.get('b-lessons', {}).B1 && MT.store.get('b-scene', []).length === 1 && !CU.isActive() && !MT.store.get('htsTourDone', false), 'v12 curriculum reset keeps BK, clears own keys');
  Object.keys(keep).forEach((k) => { if (keep[k] == null) MT.store.remove(k); else MT.store.set(k, keep[k]); });
  // 연결: 완료 화면마다 다음 미션 카드, 리본은 대형주·HTS 분기보다 앞
  ['js/hts/hts-view.js', 'js/pad/view.js', 'js/lessons.js', 'js/sim/view.js', 'js/scene/view.js', 'js/day/day-view.js'].forEach((f) => ok(/MT\.curriculum && MT\.curriculum\.nextCard \? MT\.curriculum\.nextCard\(\) : null/.test(src(f)), 'v12 next mission card in ' + f));
  const app = src('js/app.js');
  ok(app.indexOf('MT.curriculum.renderRibbon()') > 0 && app.indexOf('MT.curriculum.renderRibbon()') < app.indexOf("if (C.id === 't')"), 'v12 ribbon before course branches');
  ok(!/data-nav\]'\)\.forEach\(\(a\) => \{ a\.setAttribute\('href'/.test(app) && /'curLastKey', 'curActive'\]\.forEach/.test(app), 'v12 curriculum nav fixed address, clear-all removes curriculum keys');
  const html = src('index.html');
  ok(/href="#curriculum" data-nav="learn"/.test(html) && /js\/curriculum\.js\?v=/.test(html) && html.indexOf('js/curriculum.js') < html.indexOf('js/app.js') && !/data-course="b"/.test(html) && !/jsdelivr|pretendard/i.test(html), 'v12 index curriculum wired, no BK, no web font');
  ok((html.match(/data-nav="/g) || []).length === 5, 'v32 main menu has 5 items'); // v32: 커리큘럼이 배우기 안으로 들어가 5칸
  const cc = src('css/curriculum.css');
  const small = cc.split('\n').filter((l) => { const m = l.match(/min-height:\s*(\d+)px/); return m && +m[1] < 40; });
  ok(!small.length && /\.cur-rb-x \{ width: 40px; height: 40px;/.test(cc), 'v12 curriculum buttons >= 40px', small.join(' | '));
  // 검수 R3~R6
  ok(!/mode === 'practice' \? lookList\(q\) : null/.test(sv) && /guideBox\(q\)/.test(src('js/scene/view.js')), 'v12 R3 look list after every answer');
  const labs2 = chartLabels(base(10000, [10000, 10050, 10100]));
  ok(labs2.indexOf('전일가격') >= 0 && /measureText\(l\[2\]\)[^]*fillText\(lab, x0 \+ 8/.test(src('js/sim/panels.js')), 'v12 R4 line label placed by its width');
  ok(/item\.ids\.map\(\(id\) => /.test(src('js/curriculum.js')) && /href: \(item\.base \|\| '#'\) \+ 'learn\/' \+ id/.test(src('js/curriculum.js')), 'v12 R5 every lesson button in multi-lesson mission');
  ok(/html\[data-theme="dark"\] \.cur-rb-next \{ background: #15803d/.test(src('css/curriculum.css')), 'v12 R6 dark green badge contrast');
  // v12.5 BK 과정 삭제: 파일·스크립트·단추가 없고, 예전 #b/ 주소는 홈으로. BK 기록(b-*)은 지우지 않음
  const root = path.join(__dirname, '..');
  ok(!fs.existsSync(path.join(root, 'js', 'bk')) || !fs.readdirSync(path.join(root, 'js', 'bk')).some((f) => /\.js$/.test(f)) && !fs.existsSync(path.join(root, 'tests', 'bk-test.js')), 'v12.5 BK files removed');
  ok(!/js\/bk\/|#b\/home|⚓/.test(html) && !MT.courses.b && !MT.bk, 'v12.5 BK not loaded or linked');
  ok(/if\s*\(\s*all\[0\]\s*===\s*'b'\s*\)\s*\{\s*location\.replace\(\s*'#home'\s*\)/.test(app) && !/MT\.bkRoute|C\.id === 'b'/.test(app), 'v12.5 old BK address goes home');
  ok(!/'b-/.test(src('js/curriculum.js').replace(/\/\/[^\n]*/g, '')) && !/b-\*|'b-'/.test(app), 'v12.5 BK records are not deleted by code');
  // 코드 리뷰 R1~R8
  const cuSrc = src('js/curriculum.js');
  ok(/rootEl\.replaceChildren\(\);[^\n]*\n\s*MT\.put\(rootEl, hero, tabBar, learnPanel, drillPanel\);/.test(cuSrc), 'v12 CR1 curriculum home redraw does not duplicate');
  const d2 = CU.STAGES.find((x) => x.id === 'st9').drills.find((x) => x.k === 'day:2'), d3 = CU.STAGES.find((x) => x.id === 'st9').drills.find((x) => x.k === 'day:3');
  const dayKeep = MT.store.get('day-run', null);
  MT.store.set('day-run', { days: [{ lv: 2, parts: { sum: 69 } }, { lv: 3, parts: { sum: 74 } }] });
  ok(!CU.evalItem(d2).done && !CU.evalItem(d3).done, 'v12 CR8 day 2/3 below line fail');
  MT.store.set('day-run', { days: [{ lv: 2, parts: { sum: 70 } }, { lv: 3, parts: { sum: 75 } }] });
  ok(CU.evalItem(d2).done && CU.evalItem(d3).done, 'v12 CR8 day 2/3 on line pass');
  if (dayKeep == null) MT.store.remove('day-run'); else MT.store.set('day-run', dayKeep);
  const scen = { k: 'sc:c-sort', type: 'scene', href: '#c/train/scene/c-sort', altHref: '#c/train/scene/c-sort/practice' }, lm = CU.STAGES[1].items[0], sim = CU.STAGES[3].drills.find((x) => x.k === 'sim:judge');
  ok(CU.onMissionScreen(sim, '#train/judge/practice') && CU.onMissionScreen(sim, '#train/judge/guide') && CU.onMissionScreen(scen, '#c/train/scene/c-sort/practice') && CU.onMissionScreen(lm, '#learn/L14'), 'v12 CR3 card on mission screens');
  ok(!CU.onMissionScreen(sim, '#train/strike/practice') && !CU.onMissionScreen(lm, '#learn/L3') && !CU.onMissionScreen(lm, '#c/learn/L1') && !CU.onMissionScreen({ k: 'pad', href: '#train/pad', altHref: '#train/pad/practice' }, '#train/pad2'), 'v12 CR3 no card on other screens');
  const scCss = src('css/scene.css');
  ok(scCss.indexOf('.sc-gd { margin: 8px 0;') < scCss.indexOf('@media (min-width: 768px)'), 'v12 CR4 guide box base before media queries');
  ok(CU.RESET_KEYS.indexOf('day-draft') >= 0 && /'day-run', 'day-draft', 'curLastKey'/.test(app), 'v12 CR5 day draft cleared too');
  ok(/html\[data-theme="dark"\] \.cur-stage\.now \.cur-st-no, html\[data-theme="dark"\] \.cur-rb-badge/.test(src('css/curriculum.css')), 'v12 CR6 dark blue badge contrast');
  ok(/\(fin \? '✓ ' : ''\) \+ id/.test(cuSrc), 'v12 CR7 finished lesson marked with check, not color only');
};

