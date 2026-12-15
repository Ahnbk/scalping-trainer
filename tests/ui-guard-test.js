// 화면 지킴 시험 (브라우저 없이 소스로 확인): 호가창 클릭 주문 · 가이드 강조가 다시 깨지지 않게
const fs = require('fs');
const path = require('path');
module.exports = function (MT, ok) {
  const rd = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
  const css = rd('css/sim.css'), view = rd('js/sim/view.js'), game = rd('js/game/pair-view.js'), pad = rd('js/pad/view.js'), bc = rd('js/sim/book-click.js'), html = rd('index.html');
  // 빈 호가 칸도 줄 높이만큼 (높이 0이면 눌러도 주문이 안 되고 강조도 안 보임)
  ok(/\.br \.q \{[^}]*align-self: stretch/.test(css), 'empty book cell keeps row height (clickable)');
  ok(/where\(e\.target, e\.clientX\)/.test(bc), 'book click falls back to x position');
  // PC에서 주문 칸을 호가창 아래로 옮긴 뒤 보유 줄 넣기는 주문 칸의 실제 부모 기준 (멈춤 오류 v8.6.1)
  ok(view.indexOf('acts.parentNode.insertBefore(pos, acts)') >= 0 && view.indexOf('box.insertBefore(pos, acts)') < 0, 'position row insert follows order bar parent');
  // 가이드 주문 안내: 호가창 클릭이 먼저, 눌러야 할 곳 테두리
  ok(/bookSteps\(g\.wait\)/.test(view) && /ring: !needSeg/.test(view), 'sim guide teaches book click with ring');
  ok(/ring: true, label/.test(pad), 'pad guide rings targets');
  ok(/MT\.bookClick\(\{ el: bTgt/.test(game), 'pair game orders by book click');
  // 가이드 글이 단추 위에 손을 올리라고 하지 않음 (호가창 칸 기준)
  const scenTxt = ['js/sim/scenarios.js', 'js/sim/scen-vi.js', 'js/sim/scen-leader.js'].map(rd).join('');
  ok(!/버튼 위|에 손을 올|손가락을/.test(scenTxt), 'guide text points to book cells, not buttons');
  ok(/bc-flash/.test(bc) && /\.bc-flash/.test(css), 'book click shows order flash');
  ok(/MT\.amountPicker\(/.test(view) && /sim\.buy\(o \? o\.won : buyWon \|\| null/.test(view), 'sim buys the preset amount');
  // 기본 속도: 처음엔 ×2, 시작 화면에서 고름
  const sp = rd('js/sim/speed.js');
  ok(/get\('simSpeed', 2\)/.test(sp) && /MT\.speedPicker\(speed/.test(view) && /MT\.simSpeed\(\)/.test(game), 'default speed x2 with picker (sim + game)');
  ok(html.indexOf('js/sim/speed.js') >= 0 && html.indexOf('js/sim/speed.js') < html.indexOf('js/sim/view.js'), 'speed loaded before sim view');
  ok(html.indexOf('js/sim/spotlight.js') >= 0 && html.indexOf('js/sim/spotlight.js') < html.indexOf('js/sim/view.js'), 'spotlight loaded before sim view');
};
