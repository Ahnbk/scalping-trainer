// v12 시험: 차트 전일가격 기준선 · 장면 훈련 개편 · 마스터 커리큘럼
const fs = require('fs');
const path = require('path');
module.exports = function (MT, ok) {
  const src = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

  // 1단계: 차트 기준선(전일가격) — 실제 키움 종합차트 '기준선 → 전일가격'과 같은 선만. '내 평단'·첫 틱 '기준가' 같은 가짜 선은 없음
  const chartLabels = (s) => {
    const labs = [];
    const c2d = { clearRect() {}, fillText(t) { labs.push(t); }, setLineDash() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, arc() {}, fill() {} };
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
};
