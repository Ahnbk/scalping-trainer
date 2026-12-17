/* HTS 세팅 — ③ 상황 대응 (판별 훈련 화면 MT.sceneView를 빌려 씀: #h/train/scene/h-sit[/practice]).
   가상 모니터의 창 몇 개에 숫자가 뜨고, "어느 창을 보고 무엇을 하나"를 고른다. 가이드는 볼 창에 ①② 번호를 붙인다.
   자료의 상황 5개(프로그램 매도 전환 · 장 뒤 후속주 · 15분봉 안착 · 해외선물 급락 · 하루 −5%)에 7개를 더했고,
   상황마다 숫자와 갈래(맞는 답이 바뀜)가 무작위로 나온다. */
(function (root) {
  const MT = root.MT;
  const S = MT.setup;
  const h = (...a) => MT.h(...a);
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const man = (x) => MT.fmt(x) + '만 원';

  // 보기 섞기: 맞는 답이 늘 첫째가 되지 않게
  function opts(r, right, wrongs) {
    const all = [right].concat(wrongs.slice(0, 3));
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    return { opts: all, a: all.indexOf(right) };
  }
  // 화면: 가상 모니터(짧은 표시) + 아래 "확대" 표 (창 이름 · 내용)
  function screen(lay, fill, zoom, hot) {
    return () => h('div', { class: 'hs-sit' }, [S.monitor(lay, { fill: fill, hot: hot, compact: true }),
      h('table', { class: 'hs-zoom' }, [h('caption', null, ['창 확대']), h('tbody', null, zoom.map((z) => h('tr', null, [h('th', { scope: 'row' }, [S.screen(z[0]).short]), h('td', { class: z[2] || '' }, [z[1]])])))])]);
  }
  function Q(r, o) {
    const x = opts(r, o.right, o.wrongs);
    return { tag: o.tag, q: o.q, opts: x.opts, a: x.a, noShuffle: true, why: o.why, verdict: o.verdict, look: o.look, guide: o.guide, screen: screen(o.lay || 'one', o.fill, o.zoom, o.look.map((l) => l[0].replace(/\d+$/, ''))) };
  }

  const GEN = {
    progTurn(r) {
      const top = pick(r, [8, 12, 15, 21]), turn = r() < 0.6;
      const now = turn ? top - pick(r, [6, 9]) : top + pick(r, [2, 4]);
      const price = pick(r, [10000, 12450, 8320]);
      return Q(r, { tag: 'H2', lay: 'one', q: '10:15 보유 종목이 ' + MT.fmt(price) + '원 지지선 위에서 옆으로 기는 중입니다. 프로그램 창을 보니?',
        fill: { prog: turn ? '▼ 3분 연속' : '▲ 계속', chart: '지지선 위' },
        zoom: [['prog', turn ? '순매수 최고 +' + top + '만 주 → 지금 +' + now + '만 주, 최근 3분 연속 순매도 ▼' : '순매수 +' + top + '만 주 → +' + now + '만 주, 계속 쌓이는 중 ▲', turn ? 'bad' : 'good'], ['chart', '값은 아직 ' + MT.fmt(price) + '원 지지선 위']],
        right: turn ? '봉이 끝나기를 기다리지 않고 정리한다' : '들고 간다 — 손절가는 그대로 둔다',
        wrongs: turn ? ['지지선이 깨질 때까지 기다린다', '싸졌으니 더 산다', '프로그램은 무시하고 차트만 본다'] : ['프로그램이 샀으니 비중을 두 배로', '아무 이유 없이 정리한다', '손절가를 아래로 내린다'],
        why: turn ? '받치던 프로그램 순매수가 꺾여 연달아 팔고 있습니다. 값은 늦게 반응하므로 지지선이 깨진 뒤면 한꺼번에 밀립니다.' : '순매수가 계속 쌓이며 값이 버팁니다. 받치는 힘이 남았으니 계획대로 들고 가되, 손절가는 옮기지 않습니다.',
        verdict: turn ? ['do', '받치던 힘이 빠지면 바로 정리'] : ['cond', '받치는 힘이 남아 있는 동안만 보유'],
        look: [['prog', '순매수 흐름 (꺾였나, 쌓이나)'], ['chart', '값은 늦게 반응']],
        guide: { act: turn ? '바로 정리' : '보유, 손절가 유지', when: '프로그램 창의 순매수 증감' } });
    },
    nxtAfter(r) {
      const up = pick(r, [6, 7, 9]), why = r() < 0.6;
      return Q(r, { tag: 'H4', lay: 'two', q: '19:40 NXT 애프터마켓. 오늘 대장주가 정규장 상한가였고, 괴리율 순위에 같은 업종 후속주가 +' + up + '% 올라 있습니다.',
        fill: { rank: '괴리율 +' + up + '%', news: why ? '재료 있음' : '뉴스 없음' },
        zoom: [['rank', 'KRX 종가 대비 NXT 상승률 순위 1위: 후속주 +' + up + '%'], ['news', why ? '대장주와 같은 수주 소식에 후속주도 이름이 나옴' : '후속주 관련 뉴스 없음 — 왜 오르는지 모름', why ? 'good' : 'bad']],
        right: why ? '재료를 확인했으니 아주 적은 고정 금액으로 나눠 산다 (19:58~59 급락 주의)' : '이유를 모르니 지나친다',
        wrongs: why ? ['한 번에 크게 산다', '19:59에 몰아서 산다', '비율 98% 단추로 산다'] : ['오르니 일단 크게 산다', '19:59에 몰아서 산다', '다음 날 시장가로 따라 산다'],
        why: why ? '장 뒤 시장은 거래가 적어 끝 무렵 갑자기 밀리는 일이 잦습니다. 재료가 있어도 적은 수량으로 나눠, 다음 날 08:00 NXT부터 대응합니다.' : '재료 없이 오르는 장 뒤 종목은 다음 날 그대로 밀리기 쉽습니다. 뉴스 창에서 이유를 찾지 못하면 지나칩니다.',
        verdict: why ? ['cond', '재료 확인 + 소액 분할일 때만'] : ['no', '이유 모르는 장 뒤 급등은 사지 않는다'],
        look: [['rank', '장 뒤 상승률(괴리율) 순위'], ['news', '오르는 이유가 있나']],
        guide: { act: why ? '소액 나눠 사기' : '지나치기', size: why ? '아주 적은 고정 금액' : '0', when: '19:58~59 급락, 다음 날 08:00 NXT' } });
    },
    futDrop(r) {
      const big = r() < 0.6, nq = big ? pick(r, [1.2, 1.5, 1.8]) : pick(r, [0.1, 0.2, 0.3]), oil = big ? pick(r, [3.5, 4, 5]) : pick(r, [0.2, 0.4]);
      return Q(r, { tag: 'H4', lay: 'one', q: '09:45 어제 산 대형주가 보합입니다. 독립 실행해 둔 해외선물 창을 보니?',
        fill: { fut: big ? '나스닥 −' + nq + '%' : '조용', chart: '보합', index: big ? '밀리는 중' : '보합' },
        zoom: [['fut', '나스닥100 선물 ' + (big ? '−' : '+') + nq + '% · 원유 +' + oil + '%', big ? 'bad' : ''], ['chart', '보유 대형주 보합 (0.0%)'], ['index', big ? '코스피 −0.6%, 밀리기 시작' : '코스피 +0.1%']],
        right: big ? '비중을 크게 줄인다 — 시황이 차트·수급보다 위' : '평소 계획대로 — 해외선물은 조용하다',
        wrongs: big ? ['보합이니 아무것도 안 한다', '싸질 테니 더 산다', '해외선물 창을 끈다'] : ['무조건 전부 판다', '해외선물을 보며 더 산다', '손절가를 없앤다'],
        why: big ? '나스닥 선물 급락과 원유 급등은 국내 대형주에 먼저 부담입니다. 아직 보합이어도 시황이 먼저 바뀌었으니 비중부터 줄입니다.' : '해외선물이 거의 움직이지 않았습니다. 시황에서 막을 이유가 없으니 원래 계획대로 갑니다.',
        verdict: big ? ['do', '시황이 바뀌면 비중부터'] : ['cond', '시황이 조용할 때는 계획대로'],
        look: [['fut', '나스닥100 선물 · 원유'], ['index', '국내 지수 반응']],
        guide: { act: big ? '비중 축소' : '계획대로', when: '해외선물 독립창' } });
    },
    dailyLoss(r) {
      const seed = pick(r, [1000, 2000, 3000]), over = r() < 0.6;
      const loss = over ? Math.round(seed * pick(r, [0.0525, 0.06])) : Math.round(seed * pick(r, [0.02, 0.03]));
      const lim = seed * 0.05, pct = (loss / seed * 100).toFixed(2).replace(/\.?0+$/, '');
      return Q(r, { tag: 'H6', lay: 'two', q: '10:05 원금 ' + man(seed) + ' 계좌. 따라 사다가 오늘 손실이 ' + man(loss) + '이 됐습니다.',
        fill: { bal: '−' + pct + '%' },
        zoom: [['bal', '오늘 손익 −' + man(loss) + ' (−' + pct + '%) · 하루 한도 −' + man(lim), over ? 'bad' : '']],
        right: over ? '오늘 매매 끝 — HTS를 끄고 자리를 뜬다' : '한도까지 ' + man(lim - loss) + ' 남았다 — 비중을 줄여 계획대로만',
        wrongs: over ? ['비중을 키워 바로 만회한다', '점심에 짧게 한 번 더', '손절 없이 버틴다'] : ['한도가 남았으니 비중을 키운다', '바로 만회하려 같은 종목을 더 산다', '손실을 잊고 원클릭으로 바꾼다'],
        why: over ? man(loss) + ' ÷ ' + man(seed) + ' = ' + pct + '%로 −5%를 넘었습니다. 복수 매매·점심 단타는 금지, 다음 날은 쉬거나 비중을 1/3로.' : '아직 −5%(' + man(lim) + ')에 닿지 않았습니다. 그래도 따라 사다 잃은 것이니, 남은 한도를 알고 비중을 줄여 계획한 자리만 봅니다.',
        verdict: over ? ['do', '하루 −5%면 그날 끝'] : ['cond', '한도 안이면 비중을 줄여 계획대로'],
        look: [['bal', '오늘 손익과 하루 한도']],
        guide: { act: over ? 'HTS 끄기' : '비중 줄이기', size: over ? '0' : '평소의 절반 이하', when: '잔고 창 손익' } });
    },
    vi(r) {
      const drop = pick(r, [10, 11]);
      return Q(r, { tag: 'H4', lay: 'two', q: '보유 종목이 갑자기 −' + drop + '% 밀리며 VI가 걸렸습니다. 맞는 대응은?',
        fill: { vi: '정적 VI', order: '단일가 2분' },
        zoom: [['vi', '보유 종목 정적 VI 발동 — 2분 단일가'], ['order', '예상 체결가만 표시, 주문은 접수 중'], ['bal', '손절가는 −2%였음', 'bad']],
        right: '2분 동안에도 주문을 받으니 정해 둔 손절대로 매도 주문을 낸다 (NXT 거래 종목이면 NXT 호가도 확인)',
        wrongs: ['거래 정지라 아무것도 할 수 없다', 'VI 뒤엔 반드시 오르니 더 산다', 'VI가 풀리자마자 시장가로 더 산다'],
        why: 'VI는 거래 정지가 아니라 2분 단일가 매매입니다. 주문은 받습니다. 두 시장의 VI는 따로 걸리지만 NXT에도 VI가 있으니 "NXT로 가면 무조건 팔린다"고 믿지 않습니다. 풀린 직후는 크게 흔들립니다.',
        verdict: ['do', '정해 둔 손절은 VI 중에도 지킨다'],
        look: [['vi', 'VI 발동 목록'], ['order', '단일가 예상 체결가'], ['bal', '손절가']],
        guide: { act: '손절 주문', when: 'VI 2분 안' } });
    },
    tickFlood(r) {
      const n = pick(r, [7, 8, 9]);
      return Q(r, { tag: 'H5', lay: 'two', q: '순간체결량 창이 쉴 새 없이 흐르는데, 보니 ' + n + '줄이 ETF·ETN입니다. 할 일은?',
        fill: { tick: 'ETF ' + n + '/10' },
        zoom: [['tick', '최근 10줄 중 ' + n + '줄: ○○200 ETF, ○○ 레버리지 ETF, ○○ ETN …', 'bad']],
        right: 'ETF·ETN·ELW를 제외 목록에 넣는다', wrongs: ['기준 금액을 1천만 원으로 낮춘다', '소리를 끈다', '창을 닫는다'],
        why: '이 상품들은 큰 체결이 잦아 주식 체결을 덮습니다. 제외 목록에 넣으면 주식의 뭉칫돈만 남습니다.',
        verdict: ['do', '도배하는 상품은 뺀다'], look: [['tick', 'ETF·ETN 줄이 대부분']], guide: { act: '제외 목록 설정', when: '순간체결량 설정' } });
    },
    supplyTime(r) {
      const T = pick(r, [[9, 50], [10, 40], [11, 10], [12, 20], [13, 50], [14, 10], [14, 50], [15, 50]]);
      const marks = [[9, 30, '9:30 잠정 (외국인만)'], [10, 0, '10:00 잠정'], [11, 30, '11:30 잠정'], [13, 20, '13:20 잠정'], [14, 30, '14:30 잠정'], [15, 35, '15:35 확정']];
      const mins = T[0] * 60 + T[1];
      const cur = marks.filter((m) => m[0] * 60 + m[1] <= mins).pop();
      const nxt = marks.find((m) => m[0] * 60 + m[1] > mins);
      const t = T[0] + ':' + String(T[1]).padStart(2, '0');
      return Q(r, { tag: 'H7', lay: 'two', q: '지금 ' + t + '. 종목 수급 창의 외국인·기관 값은 언제 집계된 것일까요?',
        fill: { flow: '잠정치' },
        zoom: [['flow', '외국인 +32만 주 · 기관 +8만 주 (잠정)']],
        right: cur[2], wrongs: marks.filter((m) => m !== cur).map((m) => m[2]).sort(() => r() - 0.5).concat(['지금 이 순간 (실시간)']).slice(0, 3),
        why: '잠정치는 9:30(외국인만) · 10:00 · 11:30 · 13:20 · 14:30에, 확정치는 15:35 · 18:00에 바뀝니다. ' + t + '에 보이는 값은 ' + cur[2] + ' 값' + (nxt ? '이고, 다음은 ' + nxt[2] + '입니다.' : '입니다. 18:00에 한 번 더 확정됩니다.'),
        verdict: ['cond', '잠정치는 정해진 시각에만 바뀌는 추정'], look: [['flow', '잠정치는 정해진 시각 값']], guide: { when: '잠정 시각표' } });
    },
    ratioBtn(r) {
      const cash = pick(r, [3000, 5000, 8000]), amt = Math.round(cash * 0.98);
      return Q(r, { tag: 'H3', lay: 'one', q: '시드가 늘어 예수금이 ' + man(cash) + '입니다. 주문창에는 아직 19% · 49% · 98% 단추가 있습니다.',
        fill: { order: '98% 단추' },
        zoom: [['order', '98% 단추 한 번 = 약 ' + man(amt) + ' 매수', 'bad']],
        right: '비율 단추를 지우고 고정 금액 단추(예: 50만·100만·500만 원)로 바꾼다', wrongs: ['예수금이 많으니 98%로 크게 산다', '49%만 쓰면 괜찮다', '원클릭으로 바꿔 더 빠르게'],
        why: '98% 단추 한 번이 약 ' + man(amt) + '입니다. 흥분한 순간 누르면 그대로 몰빵입니다. 고정 금액이면 시드가 늘어도 한 번에 들어가는 돈은 그대로입니다.',
        verdict: ['do', '비율 단추 대신 고정 금액'], look: [['order', '비율 단추']], guide: { act: '고정 금액으로 바꾸기', when: '시드가 바뀔 때마다 확인' } });
    },
    leaderLock(r) {
      return Q(r, { tag: 'H3', lay: 'two', q: '관심종목에서 방향키로 2등주를 보려 했더니 1번 호가창의 대장주까지 바뀌어 대장주 호가를 놓쳤습니다.',
        fill: { order: '바뀜!', watch: '방향키' },
        zoom: [['order', '1번 창(대장주)도 관심종목과 연동 중', 'bad'], ['watch', '방향키로 내리면 연동된 창이 모두 바뀜']],
        right: '1번 창은 대장주로 잠그고, 2·3번 창만 관심종목과 연동한다', wrongs: ['모든 창 연동을 끈다', '호가창을 하나만 쓴다', '대장주는 기억으로 본다'],
        why: '대장주가 흔들리면 2·3등주도 따라 흔들립니다. 1번은 늘 대장주로 남기고, 나머지만 따라가게 링크를 나눕니다.',
        verdict: ['do', '1번은 잠금, 나머지만 연동'], look: [['order', '1번 창 (대장주)'], ['watch', '관심종목 방향키']], guide: { act: '링크 그룹 나누기' } });
    },
    trend15(r) {
      const ok = r() < 0.55;
      return Q(r, { tag: 'H8', lay: 'one', q: '09:20 일봉이 60·120일선 정배열인 대형주. 15분봉 60·120선은 좁은 역배열이고, 09시 첫 15분봉은 양봉입니다.',
        fill: { chart: ok ? '몸통 120선 위' : '몸통 걸침' },
        zoom: [['chart', ok ? '첫 양봉 몸통 아래끝이 120선보다 0.4% 위 — 몸통 전체가 위' : '첫 양봉 몸통 아래쪽이 120선 아래 — 몸통이 120선에 걸침', ok ? 'good' : 'bad'], ['index', '외국인 선물 매수 · 개인 매도']],
        right: ok ? '합격 — 11시 뒤 3분봉 조건을 보며 지정가로 나눠 모은다' : '아직 아니다 — 몸통 전체가 120선 위에 올라설 때까지 기다린다',
        wrongs: ok ? ['역배열이니 무조건 탈락', '바로 시장가로 전부 산다', '15분봉은 보지 않는다'] : ['양봉이니 바로 산다', '역배열이니 반대로 판다', '3분봉만 보면 된다'],
        why: ok ? '장 초반 좁은 역배열은 봐줍니다. 첫 양봉 몸통 전체가 120선 위에 안착했으니 자격이 생겼고, 이제 3분봉(오전 고점 −2% 바닥 · 20선 지지 · 프로그램 유지)을 봅니다.' : '역배열 초입은 봐주지만, 첫 양봉 몸통 전체가 120선 위에 있어야 합니다. 걸쳐 있으면 아직 아닙니다.',
        verdict: ok ? ['cond', '몸통 전체 안착이면 다음 단계로'] : ['no', '120선에 걸친 몸통은 아직 아님'],
        look: [['chart', '15분봉 첫 봉 몸통과 120선'], ['index', '선물 흐름']], guide: { act: ok ? '3분봉 조건 확인 뒤 나눠 모으기' : '기다림', when: '15분봉 120선' } });
    },
    closeTime(r) {
      const t = pick(r, ['14:52', '14:58', '15:03']);
      return Q(r, { tag: 'H8', lay: 'one', q: '지금 ' + t + '. 대형주 추세형으로 오늘 안에 정리할 종목이 있습니다. 언제 어떻게 파나요?',
        fill: { order: '정리 예정' },
        zoom: [['order', '오늘 청산 예정 — 남은 수량 전부']],
        right: '15:10~15:15에 미리 나눠 판다', wrongs: ['15:20 동시호가에 한 번에 판다', '장이 끝난 뒤 판다', '다음 날 아무 때나 판다'],
        why: '마감 동시호가에는 매도가 한꺼번에 몰려 값이 크게 밀릴 수 있습니다. 그 전에 나눠 팝니다.',
        verdict: ['do', '마감 전에 미리 나눠 정리'], look: [['order', '남은 수량']], guide: { act: '나눠 팔기', when: '15:10~15:15' } });
    },
    sector(r) {
      const n = pick(r, [4, 5, 6]), sec = pick(r, ['방산', '원전', '로봇', '반도체']);
      return Q(r, { tag: 'H2', lay: 'one', q: '09:40 거래대금 상위 1~10위에 ' + sec + ' 종목이 ' + n + '개입니다. 관심종목은 가나다순 한 그룹입니다.',
        fill: { rank: sec + ' ' + n + '/10', watch: '가나다순' },
        zoom: [['rank', '1~10위 중 ' + sec + ' ' + n + '개'], ['watch', '한 그룹에 가나다순', 'bad']],
        right: sec + ' 그룹을 따로 만들어 1·2·3등주 순서로 놓고 방향키로 훑는다', wrongs: ['가나다순 그대로 하나씩 찾는다', '1위 종목만 바로 산다', '순위 창을 닫는다'],
        why: '돈이 한 업종에 몰리는 날입니다. 업종 그룹 안에서 대장주부터 2·3등주가 따라오는지 봐야 다음 자리가 보입니다.',
        verdict: ['do', '쏠린 업종은 그룹으로 묶어 대장주부터'], look: [['rank', '같은 업종이 몇 개'], ['watch', '관심종목 정리 방식']], guide: { act: '업종 그룹 만들기', when: '장 초반 거래대금 순위' } });
    },
  };
  S.SIT_KEYS = Object.keys(GEN);
  S.sitGen = GEN;

  S.sitDrill = { id: 'h-sit', title: '상황 대응 — 어느 창을 보고 무엇을 하나', ref: '1~8강', sees: '가상 모니터 + 창 확대',
    intro: '프로그램 매도 전환 · 장 뒤 후속주 · 해외선물 급락 · 하루 −5% · VI · 잠정치 시각 · 15분봉 안착 등 12가지 상황. 숫자와 갈래가 매번 바뀝니다.',
    set(r) {
      const ks = S.SIT_KEYS.slice();
      for (let i = ks.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ks[i], ks[j]] = [ks[j], ks[i]]; }
      return ks.slice(0, 8).map((k) => GEN[k](r));
    } };
})(typeof window !== 'undefined' ? window : globalThis);
