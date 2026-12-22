// v26 논리 점검에서 고친 것이 다시 어긋나지 않는지: 무한 계산 문제를 많이 만들어 숫자·글을 다시 계산해 본다
module.exports = function (MT, ok) {
  const N = 400, num = (s) => { const m = /(?:([\d,]+)억)?\s*(?:([\d,]+)만)?\s*원/.exec(s); return (+(m[1] || '0').replace(/,/g, '')) * 1e8 + (+(m[2] || '0').replace(/,/g, '')) * 1e4; };
  const each = (fn) => { const bad = []; for (let i = 0; i < N; i++) { const q = fn(MT.rng(5000 + i)), e = q && check(q); if (e) bad.push(e); } return bad; };
  let check;
  const clean = (q) => new Set(q.opts).size === q.opts.length && q.a >= 0 && q.a < q.opts.length && !/이\(가\)|은\(는\)|을\(를\)|undefined|NaN|(^|\D)0만 원/.test(q.q + '|' + q.opts.join('|') + '|' + q.why);

  check = (q) => { const t = +/([\d,]+)억 원을 회전/.exec(q.q)[1], v = num(q.opts[q.a]); return clean(q) && v === t * 1e8 * 0.0001 && num(/1년이면 ([^.]+)/.exec(q.why)[1]) === v * 12 ? null : q.why; };
  let b = each(MT.drills.fee); ok(!b.length, 'v26 fee drill: 0.01% of turnover is exact', b[0]);

  check = (q) => { const s = q.q; return clean(q) && !/15:2\d/.test(s) && !(/선물 -1/.test(s) && /선물 \+/.test(s)) && !(/-3\.5% 밀림/.test(s) && /동반 순매수|마감 예상/.test(s)) && s.split(' / ').length === 3 ? null : s; };
  b = each(MT.drills.jongbe); ok(!b.length, 'v26 closing-bet drill: no contradicting conditions, nothing from after 14:58', b[0]);

  check = (q) => (clean(q) && /왕복 약 0\.23%/.test(q.why) ? null : q.why);
  b = each(MT.drills.tickValue); ok(!b.length, 'v26 tick value drill explains cost in ticks', b[0]);

  check = (q) => { const p = [...(q.q + q.opts.join(' ')).matchAll(/([\d,]+)원/g)].map((m) => +m[1].replace(/,/g, '')).filter((x) => x % MT.tickSize(x)); return clean(q) && !p.length ? null : p.join() + ' ' + q.q; };
  b = each(MT.trend.drills.band); ok(!b.length, 'v26 band drill prices sit on real ticks', b[0]);

  const X = MT.cc.calc;
  check = (q) => { const m = /손실 ([\d,]+)만 원, 손절폭 ([\d.]+)%/.exec(q.q); return clean(q) && Math.abs(num(q.opts[q.a]) - +m[1] * 1e4 / (+m[2] / 100)) <= 5000 && !/\d{2},\d{3}만/.test(q.opts.join()) ? null : q.why; };
  b = each(X.size); ok(!b.length, 'v26 size drill: loss / stop, written as 억·만', b[0]);
  check = (q) => { const p = +/= ([\d.]+)%/.exec(q.why)[1]; return clean(q) && [5, 10, 15, 20].every((x) => Math.abs(p - x) > 0.3) ? null : q.why; };
  b = each(X.prog); ok(!b.length, 'v26 program ratio drill stays off the class boundaries', b[0]);
  check = (q) => (clean(q) && (!/애프터마켓\) 종가/.test(q.q) || /17시 이후/.test(q.why)) ? null : q.q + q.why);
  b = each(X.cond); ok(!b.length, 'v26 condition drill: particles and own rule', b[0]);
  check = (q) => (clean(q) && !/원로 |원는 |%\)를/.test(q.q + q.opts.join() + q.why) ? null : q.q);
  b = each(MT.leeno.drills.jongga); ok(!b.length, 'v26 leeno closing-bet drill particles', b[0]);

  ok(MT.josa('대장', '이', '가') === '대장이' && MT.josa('시가', '이', '가') === '시가가' && MT.josa('3', '이', '가') === '3이' && MT.josa('2', '이', '가') === '2가', 'v26 particle helper');
  ok(MT.wonText(1.99999e8) === '2억 원' && MT.wonText(5e5) === '50만 원' && MT.wonText(1.2e8) === '1억 2,000만 원', 'v26 won text rounding', MT.wonText(1.99999e8));
};
