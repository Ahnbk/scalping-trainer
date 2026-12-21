/* 레슨 [과거 사례] 카드용 실제 차트 자료 만들기 (v20).
   node tools/build_case_charts.js          → 검사 + js/leeno/case-charts.js 생성
   node tools/build_case_charts.js --fetch  → 없는 종목 시세를 네이버(siseJson, 수정주가)에서 받아 tools/cache/case/ 에 저장 (종목당 1회)
   사례마다 레슨이 말하는 모양을 실제 시세로 검사한다 (아래 KIND). 하나라도 어긋나면 파일을 만들지 않는다.
   원 자료에는 날짜가 없다 → 날짜는 뉴스 시기 + 시세로 고른 것이라 화면에 '시기 추정'으로 밝힌다. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const CACHE = path.join(__dirname, 'cache', 'case');
const OUT = path.join(ROOT, 'js', 'case', 'case-charts.js');
const VIEW = path.join(ROOT, 'js', 'case', 'case-view.js');

const REFS = require('./case_defs_ref.js'); // v21 참고 차트 (사례 18선 · 사례 연구)
const CASES = require('./case_defs.js').concat(REFS);

// ---------- 시세 ----------
function load(code) {
  const f = path.join(CACHE, code + '.json');
  if (!fs.existsSync(f)) throw new Error('시세 없음: ' + code + ' (--fetch)');
  const x = fs.readFileSync(f, 'utf8');
  return [...x.matchAll(/\["(\d{8})",\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*(\d+)/g)]
    .map((m) => ({ d: m[1], o: +m[2], h: +m[3], l: +m[4], c: +m[5], v: +m[6] })).filter((q) => q.o > 0 && q.v > 0)
    .map((q) => Object.assign(q, { h: Math.max(q.h, q.o, q.c), l: Math.min(q.l, q.o, q.c) })); // 수정주가 반올림으로 종가가 고가보다 1원 높은 날이 있어 맞춤
}
async function fetchAll() {
  fs.mkdirSync(CACHE, { recursive: true });
  const codes = [...new Set(CASES.flatMap((c) => [c.code].concat(c.with ? [c.with] : [], c.kind === 'decouple' ? ['KOSPI'] : [])))];
  for (const code of codes) {
    const f = path.join(CACHE, code + '.json');
    if (fs.existsSync(f)) continue;
    const url = 'https://api.finance.naver.com/siseJson.naver?symbol=' + code + '&requestType=1&startTime=20080101&endTime=20261231&timeframe=day';
    const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    fs.writeFileSync(f, await r.text());
    console.log('받음', code);
    await new Promise((ok) => setTimeout(ok, 400));
  }
}
function weekly(b) { // 월~금 한 주 = 봉 하나. 각 일봉이 몇째 주인지(wi)도 돌려준다
  const w = [], wi = [];
  for (const q of b) {
    const t = Date.UTC(+q.d.slice(0, 4), +q.d.slice(4, 6) - 1, +q.d.slice(6));
    const id = Math.floor((t / 864e5 + 3) / 7);
    const L = w[w.length - 1];
    if (L && L.id === id) { L.h = Math.max(L.h, q.h); L.l = Math.min(L.l, q.l); L.c = q.c; L.v += q.v; } else w.push({ id, d: q.d, o: q.o, h: q.h, l: q.l, c: q.c, v: q.v });
    wi.push(w.length - 1);
  }
  return { w, wi };
}

// ---------- 계산 ----------
const ma = (b, n, i) => { if (i < n - 1) return null; let s = 0; for (let k = i - n + 1; k <= i; k++) s += b[k].c; return s / n; };
const avgV = (b, i, n) => { let s = 0, m = 0; for (let k = Math.max(0, i - n); k < i; k++) { s += b[k].v; m++; } return m ? s / m : 0; };
const chg = (b, i) => b[i].c / b[i - 1].c - 1;
const idx = (b, d) => { const i = b.findIndex((q) => q.d === d); if (i < 0) throw new Error('날짜 없음 ' + d); return i; };
const idxTo = (b, d) => { let i = b.length - 1; while (i > 0 && b[i].d > d) i--; return i; }; // d 이전 마지막 봉
const argMax = (b, a, z, f) => { let m = -Infinity, at = a; for (let i = a; i <= z; i++) if (f(b[i]) > m) { m = f(b[i]); at = i; } return at; };
const argMin = (b, a, z, f) => { let m = Infinity, at = a; for (let i = a; i <= z; i++) if (f(b[i]) < m) { m = f(b[i]); at = i; } return at; };
const pct = (x) => (x >= 0 ? '+' : '') + (x * 100).toFixed(1) + '%';
const won = (x) => Math.round(x).toLocaleString('en-US') + '원';
const D = (d) => d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6);

// realRules (훈련 규칙) 재사용
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'leeno', 'real-rules.js'), 'utf8'), ctx);
const RR = ctx.MT.leeno.realRules;

// ---------- 모양 검사: (b, c, S) → 사실 · 짚을 곳 · 가로선. need(조건, 설명)이 거짓이면 실패 ----------
// S = { need, spot(name, a, z, label), line(price, label), fact(text) }
const KIND = {
  smartA(b, c, S) { // 패턴 A: 긴 상승 → 깊은 조정 → 기준봉 아래쪽에서 1차 반등
    const k = idx(b, c.at.base);
    S.need(chg(b, k) >= 0.1, '기준봉 +10% 이상 ' + pct(chg(b, k)));
    S.need(b[k].v >= avgV(b, k, 20) * 5, '기준봉 거래량 20일 평균 5배 이상 ' + (b[k].v / avgV(b, k, 20)).toFixed(1));
    const pk = argMax(b, k + 1, k + 40, (q) => q.h);
    S.need(b[pk].h >= b[k].c * 1.5, '고점이 기준봉 종가의 1.5배 이상 ' + (b[pk].h / b[k].c).toFixed(2));
    const end = idxTo(b, c.to);
    const tr = argMin(b, pk + 1, end, (q) => q.l);
    S.need(b[tr].l <= b[k].c * 1.15 && b[tr].l >= b[k].l * 0.9, '조정 저점이 기준봉 근처 (종가 대비 ' + pct(b[tr].l / b[k].c - 1) + ')');
    const rb = argMax(b, tr, Math.min(end, tr + 15), (q) => q.c);
    S.need(b[rb].c >= b[tr].l * 1.1, '저점 뒤 15일 안 1차 반등 10% 이상 ' + pct(b[rb].c / b[tr].l - 1));
    S.spot('base', k, k, '기준봉 ' + D(b[k].d) + ' ' + pct(chg(b, k)) + ' · 거래량 ' + (b[k].v / avgV(b, k, 20)).toFixed(0) + '배');
    S.spot('top', pk, pk, '고점 ' + D(b[pk].d) + ' ' + won(b[pk].h) + ' (기준봉 종가의 ' + (b[pk].h / b[k].c).toFixed(1) + '배)');
    S.spot('low', tr, tr, '깊은 조정 저점 ' + D(b[tr].d) + ' ' + won(b[tr].l) + ' (기준봉 종가 대비 ' + pct(b[tr].l / b[k].c - 1) + ')');
    S.spot('bounce', tr + 1, rb, '1차 반등 ' + pct(b[rb].c / b[tr].l - 1));
    S.line(b[k].o, '기준봉 시가');
  },
  smartB(b, c, S) { // 패턴 B: 짧은 상승 → 장대양봉 몸통 안 수렴 → 20일선 턴 → 전고점 돌파
    const k = idx(b, c.at.base);
    S.need(chg(b, k) >= 0.1, '기준봉 +10% 이상 ' + pct(chg(b, k)));
    S.need(b[k].v >= avgV(b, k, 20) * 4, '기준봉 거래량 4배 이상 ' + (b[k].v / avgV(b, k, 20)).toFixed(1));
    let turn = -1, hi = b[k].h;
    for (let t = k + 1; t <= k + 70; t++) {
      hi = Math.max(hi, b[t].h);
      S.need(b[t].c >= b[k].o * 0.95 && b[t].l >= b[k].o * 0.92, '수렴 중 종가가 기준봉 몸통 아래(시가 -5%)로 내려가지 않음 ' + D(b[t].d));
      S.need(hi <= b[k].c * 1.3, '짧은 상승 (기준봉 종가의 1.3배 이하) ' + (hi / b[k].c).toFixed(2));
      if (t >= k + 8 && ma(b, 20, t) - ma(b, 20, t - 3) > 0 && ma(b, 20, t - 6) - ma(b, 20, t - 10) <= 0) { turn = t; break; }
    }
    S.need(turn > 0, '20일선 턴');
    const cv = avgV(b, turn + 1, turn - k); S.need(cv <= b[k].v * 0.4, '수렴 중 거래량이 기준봉의 40% 이하 (' + Math.round(cv / b[k].v * 100) + '%)');
    let brk = -1; for (let j = turn + 1; j <= turn + 25; j++) if (b[j].c > hi) { brk = j; break; }
    S.need(brk > 0, '턴 뒤 25일 안에 전고점 돌파');
    S.spot('base', k, k, '장대양봉(기준봉) ' + D(b[k].d) + ' ' + pct(chg(b, k)));
    S.spot('box', k + 1, turn, '몸통 안 수렴 (저점 ' + won(Math.min(...b.slice(k + 1, turn + 1).map((q) => q.l))) + ' · 거래량 기준봉의 ' + Math.round(cv / b[k].v * 100) + '%)');
    S.spot('turn', turn, turn, '20일선 턴 ' + D(b[turn].d));
    S.spot('brk', brk, brk, '전고점 ' + won(hi) + ' 돌파 ' + D(b[brk].d));
    S.line(b[k].o, '몸통 아래'); S.line(hi, '전고점');
  },
  accBear(b, c, S) { // 매집음봉: 거래량 터진 음봉 → 오래 버틴 뒤 큰 파동
    const k = idx(b, c.at.base);
    S.need(b[k].c < b[k].o, '음봉 (종가 < 시가)');
    S.need(b[k].v >= avgV(b, k, 20) * 5, '거래량 20일 평균 5배 이상 ' + (b[k].v / avgV(b, k, 20)).toFixed(1));
    const pk = argMax(b, k + 1, Math.min(b.length - 1, k + 520), (q) => q.h);
    S.need(b[pk].h >= b[k].c * 2.5, '2년 안 고점이 음봉 종가의 2.5배 이상 ' + (b[pk].h / b[k].c).toFixed(1));
    S.need(pk - k >= 120, '파동이 반년 이상 이어짐 (' + (pk - k) + '거래일)');
    S.spot('base', k, k, '매집음봉 ' + D(b[k].d) + ' · 거래량 ' + (b[k].v / avgV(b, k, 20)).toFixed(0) + '배');
    S.spot('wave', k + 1, pk, '장기 파동 → 고점 ' + D(b[pk].d) + ' ' + won(b[pk].h) + ' (' + (b[pk].h / b[k].c).toFixed(1) + '배)');
    S.line(b[k].l, '음봉 저가');
  },
  semi(b, c, S) { // 준-스마트머니: 대장 급등일에 같이 터진 봉 → (후발주는) 기준선 아래쪽 눌림 뒤 반등
    const k = idx(b, c.at.base);
    S.need(b[k].v >= avgV(b, k, 20) * 5, '거래량 5배 이상 ' + (b[k].v / avgV(b, k, 20)).toFixed(1));
    S.need(chg(b, k) >= (c.lead ? 0.1 : 0.05), '양봉 ' + pct(chg(b, k)));
    S.spot('base', k, k, (c.lead ? '대장 급등 ' : '대장과 같은 날 거래량 ') + D(b[k].d) + ' ' + pct(chg(b, k)) + ' · ' + (b[k].v / avgV(b, k, 20)).toFixed(0) + '배');
    if (c.lead) { const k2 = idx(b, c.at.next); S.need(chg(b, k2) >= 0.1, '다시 급등 +10% 이상 ' + pct(chg(b, k2))); S.spot('next', k2, k2, '다시 급등 ' + D(b[k2].d) + ' ' + pct(chg(b, k2))); S.line(b[k].o, '기준봉 시가'); return; }
    const end = idxTo(b, c.to);
    let touch = -1; for (let t = k + 3; t <= end; t++) if (b[t].l <= b[k].o * 1.02) { touch = t; break; }
    S.need(touch > 0 && b[touch].l >= b[k].l * 0.97, '기준봉 아래쪽(시가 근처)까지 눌림');
    const rb = argMax(b, touch, Math.min(end, touch + 6), (q) => q.c);
    S.need(b[rb].c >= b[touch].l * 1.05, '눌림 뒤 반등 5% 이상 ' + pct(b[rb].c / b[touch].l - 1));
    S.spot('touch', touch, touch, '기준선 하단 눌림 ' + D(b[touch].d) + ' ' + won(b[touch].l));
    S.spot('bounce', touch + 1, rb, '반등 ' + pct(b[rb].c / b[touch].l - 1));
    S.line(b[k].o, '기준봉 시가');
  },
  volHist(b, c, S) { // 역사적 거래량: 1년 최대의 2배 넘는 거래량 + 10% 넘는 양봉
    const k = idx(b, c.at.base);
    let m = 0; for (let i = k - 250; i < k; i++) m = Math.max(m, b[i].v);
    S.need(b[k].v >= m * 2, '직전 1년 최대 거래량의 2배 이상 ' + (b[k].v / m).toFixed(1));
    S.need(chg(b, k) >= 0.1, '+10% 이상 ' + pct(chg(b, k)));
    const pk = argMax(b, k, idxTo(b, c.to), (q) => q.h);
    S.spot('base', k, k, '역사적 거래량 ' + D(b[k].d) + ' ' + pct(chg(b, k)) + ' · 1년 최대의 ' + (b[k].v / m).toFixed(1) + '배');
    S.spot('run', k + 1, pk, '이후 고점 ' + D(b[pk].d) + ' ' + won(b[pk].h) + ' (' + pct(b[pk].h / b[k].c - 1) + ')');
  },
  weekDead(b, c, S) { // 주봉 20선을 지키며 오르다 이탈 = 주도주 구간 끝 (훈련 규칙 l-smart:dead 그대로)
    const t = b.findIndex((q) => q.d >= c.at.cut);
    S.need(t > 0 && !!RR['l-smart:dead'].rule(b, t), '훈련 규칙 l-smart:dead (주봉 20선 위 오래 유지 → 이탈)');
    let s = t - 1; while (s > 20 && b[s].c > ma(b, 20, s) * 0.97) s--;
    S.need(t - s >= 30, '주봉 20선 위 ' + (t - s) + '주 유지');
    S.need(b[t - 1].c / b[s + 1].c >= 1.5 || Math.max(...b.slice(s + 1, t).map((q) => q.h)) / b[s + 1].c >= 1.8, '그동안 큰 상승');
    const pk = argMax(b, s + 1, t, (q) => q.h);
    S.spot('hold', s + 1, t - 1, '주봉 20선 위 ' + (t - s - 1) + '주 (고점 ' + D(b[pk].d) + ' 주)');
    S.spot('cut', t, t, '주봉 20선 이탈 ' + D(b[t].d) + ' 주');
  },
  threePeaks(b, c, S) { // 대형주 산 3개 → 하단 쌍바닥 → 거래량 실은 20선 돌파
    const pk = c.at.peaks.map((d) => b.findIndex((q) => q.d >= d));
    pk.forEach((p, n) => { S.need(b[p].h >= Math.max(...b.slice(p - 4, p + 5).map((q) => q.h)), '산 ' + (n + 1) + '이 앞뒤 4주 최고'); });
    for (let n = 0; n < 2; n++) S.need(Math.min(...b.slice(pk[n], pk[n + 1]).map((q) => q.l)) <= b[pk[n]].h * 0.9, '산 ' + (n + 1) + ' 뒤 10% 이상 내려왔다 다시 오름');
    const bt = c.at.bottoms.map((d) => b.findIndex((q) => q.d >= d));
    S.need(b[bt[1]].l >= b[bt[0]].l * 0.95 && b[bt[1]].l <= b[bt[0]].l * 1.12, '쌍바닥: 두 번째 저점이 첫 저점과 비슷하거나 조금 높음 ' + pct(b[bt[1]].l / b[bt[0]].l - 1));
    S.need(Math.max(b[bt[0]].l, b[bt[1]].l) < Math.min(...pk.map((p) => b[p].h)) * 0.85, '바닥이 산보다 15% 이상 아래');
    const k = b.findIndex((q) => q.d >= c.at.brk);
    S.need(b[k].c > ma(b, 20, k) && b[k].c / b[k - 1].c - 1 >= 0.08, '주봉 20선 위 장대양봉 (+8% 이상) ' + pct(b[k].c / b[k - 1].c - 1));
    let below = false; for (let i = Math.max(bt[1], k - 8); i < k; i++) if (b[i].c < ma(b, 20, i)) below = true;
    S.need(below, '쌍바닥 뒤 8주 안에 20선 아래 마감이 있었음 (아래 → 위)');
    S.need(b[k].v >= avgV(b, k, 10) * 1.5, '돌파 주 거래량 10주 평균 1.5배 이상 ' + (b[k].v / avgV(b, k, 10)).toFixed(1));
    pk.forEach((p, n) => S.spot('p' + n, p, p, '산 ' + (n + 1) + ' ' + D(b[p].d) + ' 주 ' + won(b[p].h)));
    S.spot('bt', bt[0], bt[1], '하단 쌍바닥 ' + won(b[bt[0]].l) + ' · ' + won(b[bt[1]].l));
    S.spot('brk', k, k, '거래량 실은 20선 돌파 ' + D(b[k].d) + ' 주');
  },
  pullBreak(b, c, S) { // 급등 뒤 조정: 저점 근처 버팀(매수벽처럼 보임) → 결국 깨짐
    const s = idx(b, c.at.surge);
    const pk = argMax(b, s, s + 8, (q) => q.h);
    S.need(b[pk].h >= b[s - 1].c * 1.5, '급등 50% 이상 ' + pct(b[pk].h / b[s - 1].c - 1));
    const w = idx(b, c.at.wall); // 버티던 저점
    S.need(w > pk && b[w].l === Math.min(...b.slice(pk, w + 4).map((q) => q.l)), '조정 중 며칠 버틴 저점');
    let br = -1; for (let t = w + 4; t <= idxTo(b, c.to); t++) if (b[t].c < b[w].l * 0.98) { br = t; break; }
    S.need(br > 0, '버티던 저점이 결국 깨짐');
    const end = argMin(b, br, idxTo(b, c.to), (q) => q.l);
    S.spot('surge', s, pk, '급등 ' + D(b[s].d) + '~' + D(b[pk].d) + ' ' + pct(b[pk].h / b[s - 1].c - 1));
    S.spot('wall', w, br - 1, '저점 ' + won(b[w].l) + ' 근처에서 며칠 버팀 (원 자료: 이때 호가창은 매수 잔량 우위)');
    S.spot('brk', br, end, '저점 이탈 ' + D(b[br].d) + ' → ' + won(b[end].l) + '까지 추가 하락');
    S.line(b[w].l, '버티던 저점');
  },
  prevHigh(b, c, S) { // 전고점 돌파일 · 다음 날 추격 물량
    const k = idx(b, c.at.brk);
    const H = Math.max(...b.slice(k - 60, k).map((q) => q.h));
    S.need(b[k].c > H || b[k].h > H, '60일 전고점 ' + won(H) + ' 돌파');
    S.need(b[k].v >= avgV(b, k, 20) * 3, '돌파일 거래량 3배 이상 ' + (b[k].v / avgV(b, k, 20)).toFixed(1));
    const n = k + 1;
    S.need(b[n].o > b[k].c && b[n].c < b[n].o && (b[n].h - b[n].c) / b[n].c >= 0.05, '다음 날 갭 출발 뒤 윗꼬리 (추격 물량에 밀림)');
    const lo = argMin(b, n, idxTo(b, c.to), (q) => q.l);
    S.spot('brk', k, k, '전고점 돌파 ' + D(b[k].d) + ' ' + pct(chg(b, k)));
    S.spot('chase', n, n, '다음 날 ' + D(b[n].d) + ' 고가 ' + won(b[n].h) + ' → 종가 ' + won(b[n].c) + ' (윗꼬리)');
    S.spot('after', n + 1, lo, '이후 ' + won(b[lo].l) + '까지');
    S.line(H, '전고점');
  },
  exposure(b, c, S) { // 리듬 일치 → 재료 노출일 → 다음 날 아침 갭상승이 익절 자리
    const r = idx(b, c.at.rhythm), k = idx(b, c.at.news), n = k + 1;
    S.need(chg(b, r) >= 0.08 && b[r].v >= avgV(b, r, 20) * 5, '리듬 일치: 거래량 터진 상승');
    S.need(chg(b, k) >= 0.25 && b[k].v >= avgV(b, k, 20) * 5, '재료 발표일 상한가 근처 ' + pct(chg(b, k)));
    S.need(b[n].o >= b[k].c * 1.03 && b[n].c < b[n].o * 0.9, '다음 날 갭상승 출발 뒤 크게 밀림');
    S.need(b[n].h <= b[n].o * 1.01, '다음 날 고가가 시가 근처 (아침 갭이 그날 꼭대기) ' + pct(b[n].h / b[n].o - 1));
    S.spot('rhythm', r, k - 1, '리듬 일치 ' + D(b[r].d) + ' ' + pct(chg(b, r)) + ' · 거래량 ' + (b[r].v / avgV(b, r, 20)).toFixed(0) + '배');
    S.spot('news', k, k, '재료 발표(노출)일 ' + D(b[k].d) + ' ' + pct(chg(b, k)));
    S.spot('gap', n, n, '다음 날 시가 ' + pct(b[n].o / b[k].c - 1) + ' 갭상승 → 종가 ' + pct(chg(b, n)));
  },
  rhythmMiss(b, c, S) { // 종가베팅 다음 날 시초가 거래량 부진 → 손절 → 재진입 관성
    const k = idx(b, c.at.bet), n = k + 1;
    S.need(chg(b, k) >= 0.1 && b[k].v >= avgV(b, k, 20) * 5, '전날 거래량 실은 급등 ' + pct(chg(b, k)));
    S.need(b[n].o <= b[k].c && b[n].c < b[k].c && b[n].v <= b[k].v * 0.3, '다음 날 약하게 출발 · 거래량 전날의 30% 이하');
    S.need(b[n].l <= b[n].o * 0.975, '다음 날 시가에서 2.5% 넘게 밀림 ' + pct(b[n].l / b[n].o - 1));
    let re = -1; for (let t = n + 1; t <= n + 5; t++) if (b[t].c > b[k].c) { re = t; break; }
    S.need(re > 0, '5일 안 재상승 (재진입 관성)');
    S.spot('bet', k, k, '종가베팅한 날 ' + D(b[k].d) + ' ' + pct(chg(b, k)));
    S.spot('miss', n, n, '다음 날 시가 ' + pct(b[n].o / b[k].c - 1) + ' · 시가에서 ' + pct(b[n].l / b[n].o - 1) + '까지 밀림 · 거래량 전날의 ' + Math.round(b[n].v / b[k].v * 100) + '% (리듬 불일치)');
    S.spot('re', re, re, '재상승 ' + D(b[re].d));
  },
  leader(b, c, S, B2) { // 같은 섹터 같은 날: 더 센 대장 vs 후발주
    const k = idx(b, c.at.day), k2 = idx(B2, c.at.day);
    const me = chg(b, k), other = chg(B2, k2);
    S.need(c.lead ? me >= 0.25 && me - other >= 0.1 : other - me >= 0.1, '같은 날 대장 ' + pct(c.lead ? me : other) + ' vs 후발 ' + pct(c.lead ? other : me));
    const pre = idx(b, c.at.pre);
    S.need(chg(b, pre) >= 0.07, (c.lead ? '먼저 움직인 날' : '먼저 오른 날') + ' +7% 이상 ' + pct(chg(b, pre)));
    S.spot('pre', pre, pre, (c.lead ? '먼저 움직인 날 ' : '먼저 오른 날 ') + D(b[pre].d) + ' ' + pct(chg(b, pre)));
    S.spot('day', k, k, D(b[k].d) + ' ' + (c.lead ? '대장 ' : '후발 ') + pct(me) + ' (' + c.withName + ' ' + pct(other) + ')');
    const z = idxTo(b, c.to); const pk = argMax(b, k, z, (q) => q.h);
    S.spot('after', k + 1, z, '이후 고점 ' + D(b[pk].d) + ' ' + pct(b[pk].h / b[k].c - 1) + ' (그날 종가 대비)');
  },
  gaps(b, c, S) { // 같은 종목의 가는 갭 · 죽는 갭
    const L = idx(b, c.at.live), X = idx(b, c.at.die);
    const g = (i) => b[i].o / b[i - 1].c - 1;
    S.need(g(L) >= 0.05 && b[L].c > b[L].o && chg(b, L) >= g(L) + 0.05, '가는 갭: 5% 넘는 갭 뒤 시가 위로 더 오름');
    S.need(g(X) >= 0.05 && b[X].c < b[X].o, '죽는 갭: 5% 넘는 갭 뒤 시가 아래로 밀려 마감');
    S.spot('live', L, L, '가는 갭 ' + D(b[L].d) + ' 시가 ' + pct(g(L)) + ' → 종가 ' + pct(chg(b, L)));
    S.spot('die', X, X, '죽는 갭 ' + D(b[X].d) + ' 시가 ' + pct(g(X)) + ' → 종가 ' + pct(chg(b, X)));
  },
  decouple(b, c, S, K) { // 지수 하락일에 오른 종목
    const k = idx(b, c.at.day), j = idx(K, c.at.day);
    S.need(chg(K, j) <= -0.01 && chg(b, k) >= 0.03, '코스피 ' + pct(chg(K, j)) + ' 날 종목 ' + pct(chg(b, k)));
    S.spot('day', k, k, D(b[k].d) + ' 코스피 ' + pct(chg(K, j)) + ' · 이 종목 ' + pct(chg(b, k)));
    const z = idxTo(b, c.to); const pk = argMax(b, k, z, (q) => q.h);
    S.spot('after', k + 1, pk, '이후 고점 ' + D(b[pk].d) + ' ' + pct(b[pk].h / b[k].c - 1));
  },
  custom(b, c, S) { c.fn(b, S, { D, pct, won, chg, ma, avgV, idx, idxTo, argMax, argMin }); }, // 사례 정의 안에 검사가 있는 것 (추세 과정 등)
  rule(b, c, S) { // 훈련 규칙 그대로 (분할 피라미딩 · 대량 윗꼬리 · 60일선 손절)
    const t = idx(b, c.at.t);
    const r = RR[c.rule].rule(b, t);
    S.need(!!r, '훈련 규칙 ' + c.rule + ' ' + D(b[t].d));
    c.spots(b, t, r, S, { D, pct, won, chg, ma, avgV, idx });
  },
};

// ---------- 실행 ----------
function build() {
  const out = {}; let bad = 0;
  for (const c of CASES) {
    let b = load(c.code);
    const fails = [], spots = {}, legend = [], lines = [];
    const S = {
      need(ok, what) { if (!ok) fails.push(what); },
      spot(name, a, z, label) { spots[name] = [a, z]; legend.push([name, label]); },
      line(price, label) { lines.push({ price: Math.round(price), label }); },
    };
    let src = b;
    if (c.unit === 'week' && c.checkOn !== 'day') src = weekly(b).w;
    try {
      const extra = c.with ? load(c.with) : c.kind === 'decouple' ? load('KOSPI') : null;
      KIND[c.kind](src, c, S, extra);
    } catch (e) { fails.push('오류 ' + e.message); }
    let bars = src, sp = spots, zd;
    if (c.unit === 'week' && c.checkOn === 'day') { // 용어 설명의 봉 확대용: 짚은 날 앞 6 · 뒤 4 일봉도 따로 (주봉으로는 그날 봉 모양이 안 보임)
      zd = {};
      for (const k in spots) {
        const a0 = Math.max(0, spots[k][0] - 6), z0 = Math.min(b.length - 1, spots[k][1] + 4);
        if (spots[k][1] - spots[k][0] > 5) continue; // 긴 구간은 확대하지 않음
        zd[k] = { d: b.slice(a0, z0 + 1).map((q) => +q.d), b: b.slice(a0, z0 + 1).map((q) => [q.o, q.h, q.l, q.c, Math.max(1, Math.round(q.v / 1000))]), at: [spots[k][0] - a0, spots[k][1] - a0] };
      }
    }
    if (c.unit === 'week' && c.checkOn === 'day') { // 일봉으로 검사한 것을 주봉으로 그림: 짚을 곳도 주 번호로
      const W = weekly(b); bars = W.w; sp = {};
      for (const k in spots) sp[k] = [W.wi[spots[k][0]], W.wi[spots[k][1]]];
    }
    const a = bars.findIndex((q) => q.d >= c.from), z = bars.findIndex((q) => q.d > c.to) - 1;
    const zz = z < 0 ? bars.length - 1 : z;
    const prep = Math.max(...c.mas);
    if (a - prep < 0) fails.push('이평 준비 봉 부족');
    for (const k in sp) if (sp[k][0] < a || sp[k][1] > zz) fails.push('짚을 곳 ' + k + '가 보이는 구간 밖');
    const s0 = Math.max(0, a - prep);
    const rows = bars.slice(s0, zz + 1);
    const spotsOut = {}; for (const k in sp) spotsOut[k] = [sp[k][0] - s0, sp[k][1] - s0];
    console.log((fails.length ? '✗ ' : '✓ ') + c.id + ' ' + c.name + (fails.length ? '  ← ' + fails.join(' / ') : '') + '\n   ' + legend.map((x) => x[1]).join(' | '));
    if (fails.length) { bad++; continue; }
    out[c.id] = {
      card: c.card, step: c.step, name: c.name, alias: c.alias || '', code: c.code, tag: c.tag, unit: c.unit, mas: c.mas,
      d: rows.map((q) => +q.d), b: rows.map((q) => [q.o, q.h, q.l, q.c, Math.max(1, Math.round(q.v / 1000))]), show: zz - a + 1, // 거래량은 막대 모양만 쓰므로 천 주 단위
      spots: spotsOut, legend, lines, note: c.note, dated: !!c.dated, limit: c.limit || '', link: c.link || '',
      also: REFS.also[c.id] || undefined, zd: zd || undefined, ref: c.ref || undefined, src: c.src || undefined,
    };
  }
  if (bad) { console.log('\n어긋난 사례 ' + bad + '개 → 파일을 만들지 않았습니다.'); process.exit(1); }
  const json = JSON.stringify(out);
  const ver = require('crypto').createHash('md5').update(json).digest('hex').slice(0, 8);
  fs.writeFileSync(OUT, '/* 자동 생성: node tools/build_case_charts.js — 손으로 고치지 마십시오. 레슨 [과거 사례] 카드의 실제 일봉 (네이버 금융 수정주가, 거래량 천 주). */\n' +
    '(function (root) { (root.MT = root.MT || {}).caseCharts = ' + json + '; })(typeof window !== \'undefined\' ? window : globalThis);\n');
  if (fs.existsSync(VIEW)) { const v = fs.readFileSync(VIEW, 'utf8'); fs.writeFileSync(VIEW, v.replace(/const CASE_V = '[^']*'/, "const CASE_V = '" + ver + "'")); }
  console.log('\n만듦 ' + path.relative(ROOT, OUT) + ' ' + Object.keys(out).length + '개 · ' + (fs.statSync(OUT).size / 1024).toFixed(0) + 'KB · v=' + ver);
}

if (process.argv.includes('--fetch')) fetchAll().then(build); else build();
