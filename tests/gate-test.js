// 입장 코드 (js/gate.js): 새 기기만 묻고, 쓰던 기기는 그대로. 실제 코드는 공개 저장소라 여기 적지 않는다.
const fs = require('fs'), path = require('path');
module.exports = function (MT, ok) {
  const G = require('../js/gate.js'), html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const box = (o) => { const m = new Map(Object.entries(o || {})); return { m, get length() { return m.size; }, key: (i) => [...m.keys()][i], getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };
  const P = 'scalping-trainer:';
  const fresh = box({ 'other-app:x': '1', _t: '1' });
  ok(G.decide(fresh) === 'need', 'gate: new device is asked');
  fresh.setItem(P + '_moved', '1'); ok(G.decide(fresh) === 'need', 'gate: reload does not skip it');
  fresh.setItem(P + 'gate', 'ok'); ok(G.decide(fresh) === 'ok', 'gate: asked only once');
  const used = box({ [P + '_moved']: '1' }); ok(G.decide(used) === 'ok' && G.decide(used) === 'ok', 'gate: device already in use is not asked');
  const rec = box({ [P + 'days']: '["2026-12-01"]' }); G.decide(rec); ok(rec.getItem(P + 'days') === '["2026-12-01"]', 'gate: records untouched');
  ok(G.decide(null) === 'need', 'gate: no storage means ask');
  const h = G.hash('ab 12'); ok(G.check('ＡＢ12 ', h) && !G.check('ab13', h) && !G.check('', h), 'gate: spaces, case and full-width are forgiven, wrong is not');
  ok(!G.check('') && !G.check('000000') && !G.check('123456'), 'gate: common wrong codes rejected');
  ok(html.indexOf('js/gate.js') > 0 && html.indexOf('js/gate.js') < html.indexOf('js/core.js'), 'gate: loaded before core');
};
