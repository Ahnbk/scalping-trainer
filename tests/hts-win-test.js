/* 훈련 창 제목 막대 시험: 번호·이름이 공식 도움말 확인표와 같음, 훈련의 모든 창이 막대를 부름, 실전에서는 카드 판정 글자 없음 */
const fs = require('fs'), path = require('path');
module.exports = function (MT, ok) {
  const rd = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
  // 2026-12-22 download.kiwoom.com/hero4_help_new/<번호>.htm 제목과 맞춤
  const OFFICIAL = { '8282': '주식호가주문', '8283': '주식호가주문2', '0600': '키움종합차트', '0778': '종목일별 프로그램매매추이', '0120': '미니체결', '0401': '선물현재가', '0101': '키움현재가', '0211': '업종현재가' };
  const W = MT.HTS_WIN;
  Object.keys(W).forEach((k) => ok(k === 'gfut' ? !W[k][0] : OFFICIAL[W[k][0]] === W[k][1], 'hts-win: official number and name ' + k, W[k].join(' ')));
  const kw = JSON.stringify(MT.setup.SCREENS);
  ['order', 'order2', 'chart', 'prog'].forEach((k) => ok(kw.indexOf('[' + W[k][0] + '] ' + W[k][1]) >= 0, 'hts-win: same as setup tab ' + k));

  const pan = rd('js/sim/panels.js'), view = rd('js/sim/view.js');
  ["htsBar('order')", "htsBar('tape'", "htsBar('prog'", 'htsBar(MT.htsCardKey('].forEach((x) => ok(pan.indexOf(x) > 0, 'hts-win: panel uses ' + x));
  [view, rd('js/scene/chart-daily.js'), rd('js/lessonfig/fig-scenes.js')].forEach((x, i) => ok(x.indexOf("htsBar('chart'") > 0, 'hts-win: chart bar ' + i));
  ok(/MT\.HTS_WIN\.order2/.test(rd('js/hts/hts-window.js')) && /htsBar\('order'/.test(rd('js/pad/view.js')), 'hts-win: order windows titled');
  const html = rd('index.html');
  ok(html.indexOf('js/common/hts-win.js') > 0 && html.indexOf('js/common/hts-win.js') < html.indexOf('js/sim/panels.js') && html.indexOf('css/hts-win.css') > html.indexOf('css/theme.css'), 'hts-win: load order');

  // 훈련에 나오는 보기 카드는 모두 알맞은 창으로
  const want = { '코스피200 선물': 'fut', '나스닥100 선물': 'gfut', '삼성전자': 'price', '코스피 지수': 'index', '금강전기': 'price' };
  const names = {};
  MT.scenarios.concat(MT.leeno.scenarios).forEach((sc) => sc.variants.forEach((v) => {
    const st = sc.build(MT.rng(3), v).spec.stocks; for (const k in st) if (st[k].display === 'summary') names[st[k].name] = 1;
  }));
  ok(Object.keys(names).length >= 3, 'hts-win: cards found', Object.keys(names).join());
  Object.keys(names).forEach((n) => ok(MT.htsCardKey(n) === (want[n] || (/해외/.test(n) ? 'gfut' : '?')), 'hts-win: card window ' + n));
  ok(/P\.card\(sim\.stocks\[k\], k, mode !== 'practice'\)/.test(view) && /real \|\| \(guide && st\)/.test(pan), 'hts-win: verdict words only in guide and hint');
  // 실전 연습 모드에서만 ⓘ·도움 글을 감춤 (가이드·힌트는 그대로)
  const css = rd('css/hts-win.css');
  ok(/toggle\('sim-real', mode === 'practice'\)/.test(view) && /classList\.remove\('sim-real'\)/.test(view) && ['.sim-grid .cb', '.hw-n', '.bk-foot2', '.tp-row small'].every((x) => css.indexOf('.sim-real ' + x) >= 0), 'hts-win: practice hides app-only helps');
};
