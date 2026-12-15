// 화면 지킴 시험 (브라우저 없이 소스로 확인): 호가창 클릭 주문 · 가이드 강조가 다시 깨지지 않게
const fs = require('fs');
const path = require('path');
module.exports = function (MT, ok) {
  const rd = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
  const css = rd('css/sim.css'), view = rd('js/sim/view.js'), game = rd('js/game/pair-view.js'), pad = rd('js/pad/view.js'), bc = rd('js/sim/order-book.js'), html = rd('index.html');
  // 빈 호가 칸도 줄 높이만큼 (높이 0이면 눌러도 주문이 안 되고 강조도 안 보임)
  ok(/\.br \.q \{[^}]*align-self: stretch/.test(css), 'empty book cell keeps row height (clickable)');
  ok(/\.br \.z \{ align-self: stretch/.test(rd('css/order-book.css')), 'empty edge cell keeps row height');
  // PC에서 주문 칸을 호가창 아래로 옮긴 뒤 보유 줄 넣기는 주문 칸의 실제 부모 기준 (멈춤 오류 v8.6.1)
  ok(view.indexOf('acts.parentNode.insertBefore(pos, acts)') >= 0 && view.indexOf('box.insertBefore(pos, acts)') < 0, 'position row insert follows order bar parent');
  // 가이드 주문 안내: 호가창 클릭이 먼저, 눌러야 할 곳 테두리
  ok(/bookSteps\(g\.wait\)/.test(view) && /ring: !needSeg/.test(view), 'sim guide teaches book click with ring');
  ok(/ring: true, label/.test(pad), 'pad guide rings targets');
  ok(/MT\.orderBook\(\{ el: bTgt/.test(game), 'pair game orders by book click');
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
  // 휴대폰 가이드: 접힌 할 일 줄이 누를 곳을 가리지 않음 (js/sim/guide-strip.js)
  ok(html.indexOf('js/sim/guide-strip.js') > 0 && html.indexOf('js/sim/guide-strip.js') < html.indexOf('js/sim/view.js'), 'guide strip loaded before sim view');
  ok(/MT\.guideStrip\(/.test(view) && /MT\.guideStrip\(/.test(rd('js/hts/hts-view.js')), 'guide strip used by sim and hts');
  const box = { MT: {} }; new Function('window', rd('js/sim/guide-strip.js'))(box); const M = box.MT, H = 90;
  let hid = 0, off = 0, jump = 0;
  [[390, 342], [880, 700], [800, 620], [1280, 1150]].forEach((z) => { // [화면 높이, 쓸 수 있는 아래 끝]
    for (let y = -400; y < z[0] + 400; y += 7) {
      let s = [{ top: y, bottom: y + 28 }];
      const d = M.stripScroll(s, 36, z[1], H); s = [{ top: y - d, bottom: y - d + 28 }];
      const zt = { top: 36, bottom: 36 + H }, zb = { top: z[1] - H, bottom: z[1] }, side = M.stripSide(s, zt, zb, null);
      if (M.stripOver(s, side === 'top' ? zt : zb)) hid++;
      if (s[0].top < 36 || s[0].bottom > z[1]) off++;
      if (M.stripSide(s, zt, zb, side) !== side) jump++;
    }
  });
  ok(!hid && !off && !jump, 'guide strip never covers the target', hid + '/' + off + '/' + jump);
  ok(M.stripSide([{ top: 600, bottom: 628 }], { top: 36, bottom: 126 }, { top: 610, bottom: 700 }, null) === 'top', 'low target puts the strip on top');
  // 호가창 클릭 연습: 결과 안내는 과제 바로 아래(메뉴 막대에 가리지 않게), 8줄은 늘 보이게
  const pv = rd('js/pad/view.js');
  ok(/MT\.put\(box, top, task, msg, ctl, wrap, nav\)/.test(pv) && /Math\.max\(8, Math\.min\(14/.test(pv), 'pad message under the task, 8 rows at least');
  // 레슨 끝: 다음 레슨이 주 단추, 실습은 선택
  const lv = rd('js/lessons.js');
  ok(lv.indexOf("class: 'btn', href: C.base + 'learn/' + nxt.id") > 0 && lv.indexOf('배운 것 실습 (선택)') > lv.indexOf("'learn/' + nxt.id") && !/\(가이드\) →/.test(lv), 'lesson end: next lesson first, practice optional');
};
