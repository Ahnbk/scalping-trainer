/* 결정 사슬 (c-flow): 아침 판 한 장으로 ① 할까 말까(시황) → ② 오늘 돈의 논리 → ③ 후보 4종목 중 거를 것 → ④ 무기 → ⑤ 비중·손절.
   시황이 '쉼'이면 ②에서 "고르지 않고 끝"이 정답이고 사슬이 멈춘다. 6국면 자료는 js/common/regime3.js (MT.cc.PHASES). */
(function (root) {
  const MT = root.MT;
  const X = MT.cc;
  const board = MT.sceneBoard;
  const pick = (r, all, right, n) => { const o = MT.sceneGen.shuffle(r, [...new Set(all)].filter((x) => x !== right)).slice(0, n - 1); o.splice(r.int(0, o.length), 0, right); return o; };

  const MODE = { bull: '공격 — 비중 크게 (대형 주도주)', theme: '보통 — 단타 회전, 10시에 벌면 일찍 끝', dip: '조심 — 비중 15~50%, 짧게 현금화', war: '아주 작게 — 맞지 않으면 전면 관망', dry: '쉼 — 매매하지 않음 (현금 관망)', top: '줄이기 — 비중 1/2~1/4 또는 1~2주 쉼' };
  const LOGIC = { bull: '외국인·기관이 대형주를 사서 → 대형 주도주가 거래대금을 독식한다', theme: '지수는 쉬고 → 테마 안 1등주에서 2등주로 돈이 옮겨 간다', dip: '투매로 대형주가 과하게 빠졌다 → 짧은 반등만 노린다', war: '위험 회피 → 헤지 섹터(방산·유가·보안)만 거꾸로 오른다', top: '과열·차익 실현 → 끝물 광기, 새 돈은 들어오지 않는다' };
  const NAMES = ['가', '나', '다', '라'];
  const won = (eok) => eok >= 10000 ? (eok / 10000).toFixed(1).replace(/\.0$/, '') + '조' : MT.fmt(eok) + '억';

  // 후보 4종목: 하나만 탈락. trend = 추세 기준(시총 3조+ · 35위 · 정배열), 아니면 단타 기준(900억+ · 상위 · 호가 · 위치)
  function cands(r, trend) {
    const fails = trend ? ['cap', 'rank', 'ma', 'db'] : ['cap', 'rank', 'book', 'chase', 'db'];
    const bad = r.int(0, 3), why = r.pick(fails);
    const rows = [];
    for (let i = 0; i < 4; i++) {
      const f = i === bad ? why : null;
      let cap, rank, extra;
      if (trend) {
        cap = f === 'cap' ? r.int(8, 25) * 1000 : r.int(4, 60) * 10000;
        rank = f === 'rank' ? r.int(50, 120) : r.int(1, 30);
        extra = f === 'ma' ? '60·120 역배열' : '60·120 정배열 · 양매수';
      } else {
        cap = f === 'cap' ? r.int(2, 5) * 100 : r.int(12, 90) * 100;
        rank = f === 'rank' ? r.int(60, 150) : r.int(1, 15);
        const sum = r.int(25, 60) / 10, put = f === 'book' ? +(sum * r.int(15, 25) / 10).toFixed(1) : +(sum * r.int(2, 4) / 10).toFixed(1);
        const up = f === 'chase' ? r.int(22, 27) : r.int(3, 14);
        extra = '호가 합계 ' + sum.toFixed(1) + '억 / 넣을 돈 ' + put + '억 · ' + (f === 'chase' ? '2등주 · 이미 +' : '+') + up + '%';
      }
      const db = f === 'db' ? '어젯밤 DB ✗ (장중 처음 봄)' : '어젯밤 DB ✓';
      rows.push([NAMES[i] + ' 종목', '시총 ' + won(cap) + ' · 거래대금 ' + rank + '위 · ' + extra + ' · ' + db, f ? 'dn' : '', 'c' + i]);
    }
    const reason = {
      cap: trend ? '시총 3조 미만 — 추세 기준 미달 (작전·급등락 위험)' : '시총 500억 이하 초소형 — 등락률이 높아도 뺌 (기준 900억+)',
      rank: trend ? '거래대금 35위 밖 — 큰돈이 1~2호가에서 체결되지 않음' : '거래대금 순위가 한참 밖 — 당일 상위 종목만',
      ma: '60·120일선 역배열 — 추세의 시작점이 아님',
      book: '넣을 돈이 매수 1~5호가 합계보다 큼 — 30~50% 안이어야 빠져나올 수 있음',
      chase: '이미 크게 슈팅한 2등주 — 추격 금지 (2등주는 +12~18% 안에서)',
      db: '어젯밤 DB에 없던 즉흥 종목 — 3줄 논리가 없음',
    }[why];
    return { rows: rows, bad: bad, reason: reason };
  }

  function chain(r, p) {
    const rows = p.rows(r);
    const scr = () => board(rows, '아침 판 — ① 온도계 · ② 엔진 · ③ 방향타');
    const gd = { act: p.arm, size: p.size, exit: '종목 -2% · 하루 -2~-3%면 종료', when: '전날 밤 시나리오 → 08:40까지 확정' };
    const mOpts = pick(r, Object.values(MODE), MODE[p.k], 4);
    const out = [{ tag: '결정 ① 시황', q: '① 오늘 매매할까, 얼마나 세게?', opts: mOpts, a: mOpts.indexOf(MODE[p.k]),
      why: p.name + ' — ' + p.look.map((x) => x[1]).join(' · ') + '. 그래서 "' + MODE[p.k] + '". 시황이 할지 말지를 정합니다.', look: p.look, guide: gd, screen: scr }];
    if (p.k === 'dry') {
      const o = ['종목을 고르지 않고 끝 — 현금 관망', '거래대금 1위 종목만 작게', '테마주 짝꿍으로 회전', '손절을 넓혀 버틴다'];
      const s = MT.sceneGen.shuffle(r, o.slice());
      out.push({ tag: '결정 ② 멈춤', q: '② 시황이 "쉼"입니다. 다음 단계는?', opts: s, a: s.indexOf(o[0]), why: '앞 단계가 "아니오"면 뒤 단계(로직·필터·전략)는 보지 않습니다. 거래대금이 마른 장에서는 안 사는 것이 실력입니다.', look: p.look, guide: gd, screen: scr });
      return out;
    }
    const lOpts = pick(r, Object.values(LOGIC), LOGIC[p.k], 4);
    out.push({ tag: '결정 ② 로직', q: '② 오늘 돈은 어디로, 왜 움직이나?', opts: lOpts, a: lOpts.indexOf(LOGIC[p.k]), why: LOGIC[p.k] + '. 무기는 이 논리에 맞춰 고릅니다.', look: p.look.slice(-1), guide: gd, screen: scr });
    const trend = p.k === 'bull';
    const c = cands(r, trend);
    const cOpts = NAMES.map((n) => n + ' 종목');
    out.push({ tag: '결정 ③ 필터링', q: '③ 후보 4종목 중 걸러야 할 하나는? (' + (trend ? '추세 기준' : '단타 기준') + ')', opts: cOpts, a: c.bad,
      why: NAMES[c.bad] + ' 종목: ' + c.reason + '. 나머지 셋은 ' + (trend ? '시총 3조+ · 거래대금 35위 안 · 정배열 · DB' : '시총 900억+ · 거래대금 상위 · 넣을 돈 ≤ 호가 합계 50% · DB') + ' 모두 통과입니다.',
      look: [['c' + c.bad, '걸러야 할 칸']], guide: gd, screen: () => board(c.rows, '후보 4종목 — ' + (trend ? '추세 기준: 시총 3조+ · 35위 · 정배열' : '단타 기준: 시총 900억+ · 상위 · 호가 · 위치')) });
    const aOpts = pick(r, X.PHASES.filter((x) => x.k !== 'dry').map((x) => x.arm), p.arm, 4);
    out.push({ tag: '결정 ④ 전략', q: '④ 남은 후보에 쓸 무기는?', opts: aOpts, a: aOpts.indexOf(p.arm), why: '국면이 무기를 고릅니다 — ' + p.name.slice(3) + ': ' + p.arm + '.', look: p.look.slice(0, 1), guide: gd, screen: scr });
    const right = p.size + ' · 손절가 미리 (-2%)';
    const wrong = X.PHASES.filter((x) => x.k !== p.k && x.k !== 'dry').map((x) => x.size + ' · 손절가 미리 (-2%)').slice(0, 3);
    const sOpts = pick(r, [p.size + ' · 손절은 보면서 정함', '원금 200% (미수) · 손절가 미리 (-2%)'].concat(wrong), right, 4);
    out.push({ tag: '결정 ⑤ 실행', q: '⑤ 진입 전 비중과 손절은?', opts: sOpts, a: sOpts.indexOf(right), why: '비중은 국면이 정하고(' + p.size + '), 손절가는 누르기 전에 정합니다. 미수·"보면서 정함"은 금지입니다.', look: p.look.slice(0, 1), guide: gd, screen: scr });
    return out;
  }

  X.drills = (X.drills || []).concat([
    { id: 'c-flow', title: '결정 사슬 (시황 → 로직 → 거르기 → 전략 → 실행)', ref: '결정 순서 · 2장 · 3장 · 16장', sees: '아침 판 · 후보 4종목 표',
      intro: '실제 결정 순서대로 다섯 번 묻습니다 — ① 할까 말까 ② 오늘 돈의 논리 ③ 후보 중 거를 종목 ④ 무기 ⑤ 비중·손절. 시황이 "쉼"이면 ②에서 멈추는 것이 정답입니다.',
      set(r) { const ps = MT.sceneGen.shuffle(r, X.PHASES).slice(0, 2); return chain(r, ps[0]).concat(chain(r, ps[1])); } },
  ]);
  X.flowChain = chain;
})(typeof window !== 'undefined' ? window : globalThis);
