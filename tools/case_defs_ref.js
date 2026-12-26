/* v21 참고 차트 — 공통 "사례 18선"(cc-번호) · 스캘핑 "사례 연구"(sc-id)의 실존 종목.
   이 사례들은 장중(호가·분봉) 판단이 핵심이라 일봉은 "그날 무슨 일이 있었나"를 보여 주는 참고용이다.
   그래서 모양 검사는 하지 않고, 날짜가 맞는지(그날 거래가 있고 사례 문장의 일봉 사실과 맞는지)만 확인한다.
   날짜 근거: docs/plans/v21_case_periods.md (Neon 조사) + 시세 대조. 날짜를 하나로 못 좁힌 사례는 넣지 않는다. */
const REF = (o) => Object.assign({ unit: 'day', mas: [5, 20, 60], kind: 'custom', ref: true, step: 0 }, o);

module.exports = [
  REF({ id: 'cc-lg-nakju', card: 'cc-2', code: '066570', name: 'LG전자', tag: '지수 발작일 낙주', src: '날짜는 교재에 적힌 것 (2026.06.02)',
    from: '20260415', to: '20260619',
    fn(b, S, F) {
      const a = F.idx(b, '20260529'), k = F.idx(b, '20260602');
      S.need(F.chg(b, a) >= 0.29 && F.chg(b, a + 1) >= 0.29, '5/29 · 6/1 2연상');
      S.need(b[k].l / b[k].h - 1 <= -0.2 && b[k].c > b[k].l * 1.1, '6/2 고가 대비 -20% 넘게 밀린 뒤 반등 마감');
      S.spot('up', a, a + 1, '2연상 (' + F.D(b[a].d) + ' · ' + F.D(b[a + 1].d) + ')');
      S.spot('k', k, k, F.D(b[k].d) + ' 고가 ' + F.won(b[k].h) + ' → 저가 ' + F.won(b[k].l) + ' (' + F.pct(b[k].l / b[k].h - 1) + ') → 종가 ' + F.pct(F.chg(b, k)));
    },
    limit: '5분 만의 -20% 투매와 형님주(삼성전자·SK하이닉스·선물) 멈춤, 프로그램 매수는 장중 화면입니다. 일봉에는 긴 아래꼬리로만 남습니다.',
    note: '2연상 다음 날 지수 발작에 함께 무너졌다가, 바닥에서 되돌아 긴 아래꼬리를 남겼습니다.' }),
  REF({ id: 'sc-lg-sangtta', card: 'sc-lg-sangtta', code: '066570', name: 'LG전자', tag: '시세 초입 첫 상한가', src: '날짜는 뉴스·시세로 확인 (6년 만의 상한가)',
    from: '20260401', to: '20260605',
    fn(b, S, F) {
      const k = F.idx(b, '20260521');
      S.need(F.chg(b, k) >= 0.29, '5/21 상한가');
      S.need(b[k].v > F.avgV(b, k, 20) * 1.3, '거래량이 평소보다 많음');
      S.need(b[k - 1].c <= b[k - 4].c * 0.8, '직전 3일 -20% 넘게 하락 ' + F.pct(b[k - 1].c / b[k - 4].c - 1));
      S.spot('drop', k - 3, k - 1, '직전 3일 ' + F.pct(b[k - 1].c / b[k - 4].c - 1));
      S.spot('k', k, k, F.D(b[k].d) + ' 첫 상한가 ' + F.pct(F.chg(b, k)) + ' · ' + F.won(b[k].c));
      S.spot('next', k + 1, k + 1, '다음 날 시가 ' + F.pct(b[k + 1].o / b[k].c - 1) + ' 갭');
    },
    limit: '+25% → +27% → +29% 직행 순간과 상한가 잔량 변화는 장중 호가창에서 봅니다.',
    note: '사흘 동안 크게 밀린 뒤 나온 첫 상한가였고, 며칠 뒤 2연상(5/29·6/1)으로 이어졌습니다.' }),
  REF({ id: 'cc-nextil', card: 'cc-9', code: '092790', name: '넥스틸', tag: '대장 (상한가 직행)', src: '날짜는 뉴스·시세로 확인',
    from: '20260310', to: '20260512',
    fn(b, S, F) {
      const k = F.idx(b, '20260428');
      S.need(F.chg(b, k) >= 0.29, '4/28 상한가');
      S.spot('k', k, k, F.D(b[k].d) + ' 상한가 ' + F.won(b[k].c));
    },
    note: '대장주는 이날 상한가로 직행해 살 틈이 없었습니다. 옆 칩의 TCC스틸이 후속주입니다.' }),
  REF({ id: 'cc-tcc', card: 'cc-9', code: '002710', name: 'TCC스틸', tag: 'NXT 후속주', src: '날짜는 뉴스·시세로 확인',
    from: '20260310', to: '20260512',
    fn(b, S, F) {
      const k = F.idx(b, '20260428');
      S.need(b[k - 1].c < 20000 && b[k].c > 20000, '4/28 2만 원 돌파 마감');
      S.need(b[k + 1].o > b[k].c, '다음 날 시가 갭상승');
      S.spot('k', k, k, F.D(b[k].d) + ' 2만 원 돌파 ' + F.pct(F.chg(b, k)) + ' (종가 ' + F.won(b[k].c) + ')');
      S.spot('next', k + 1, k + 1, '다음 날 시가 ' + F.pct(b[k + 1].o / b[k].c - 1) + ' 갭 → 사례에선 여기서 전량 매도');
      S.line(20000, '2만 원');
    },
    limit: '프리마켓·NXT 종가 베팅과 잘게 나눈 재매집은 장중 흐름입니다.',
    note: '대장을 놓쳤어도 NXT에서 거래되는 유일한 후속주가 2만 원 마디를 넘었습니다.' }),
  REF({ id: 'cc-hanwhasys', card: 'cc-13', code: '272210', name: '한화시스템', tag: '종가 베팅 (방산 헤지)', src: '날짜는 뉴스·시세로 확인 (3/4 코스피 서킷브레이커)',
    from: '20260115', to: '20260320',
    fn(b, S, F) {
      const k = F.idx(b, '20260303');
      S.need(F.chg(b, k) >= 0.25, '3/3 지수 급락 속 급등');
      S.need(b[k + 1].h / b[k].c - 1 > 0.15 && b[k + 1].c < b[k].c, '3/4 갭 뒤 급락');
      S.spot('k', k, k, F.D(b[k].d) + ' 지수 급락 속 ' + F.pct(F.chg(b, k)) + ' (종가 베팅한 날)');
      S.spot('next', k + 1, k + 1, '다음 날 고가 ' + F.pct(b[k + 1].h / b[k].c - 1) + ' → 종가 ' + F.pct(F.chg(b, k + 1)));
    },
    note: '헤지 대장주 하나만 들고 갔다면 다음 날 아침 큰 수익 구간이 있었습니다. 옆 칩의 증권주가 방향을 섞은 보험입니다.' }),
  REF({ id: 'cc-mirae', card: 'cc-13', code: '006800', name: '미래에셋증권', tag: '방향 섞은 보험', src: '날짜는 뉴스·시세로 확인',
    from: '20260115', to: '20260320',
    fn(b, S, F) {
      const k = F.idx(b, '20260303');
      S.need(F.chg(b, k + 1) <= -0.1, '3/4 급락');
      S.spot('k', k, k, F.D(b[k].d) + ' 보험 삼아 추가 매수한 날 ' + F.pct(F.chg(b, k)));
      S.spot('next', k + 1, k + 1, '다음 날 ' + F.pct(F.chg(b, k + 1)) + ' (지수 서킷브레이커)');
    },
    note: '지수를 따라가는 증권주는 방산 헤지와 반대 방향이라, 다음 날 폭락에 그대로 맞았습니다.' }),
  REF({ id: 'sc-enertork', card: 'sc-enertork', code: '019990', name: '에너토크', tag: '역전한 1등주', dated: true, src: '날짜는 교재에 적힌 것 (2024.05.27)',
    from: '20240328', to: '20240611',
    fn(b, S, F) {
      const k = F.idx(b, '20240527');
      S.need(F.chg(b, k) >= 0.29, '5/27 상한가');
      S.spot('k', k, k, F.D(b[k].d) + ' 상한가 ' + F.won(b[k].c));
    },
    limit: '장 초반 우진엔텍이 앞서다 에너토크가 1등주로 역전한 순서는 분봉·호가창에서만 보입니다.',
    note: '원전 테마 날, 두 종목 모두 상한가로 마감했습니다.' }),
  REF({ id: 'sc-woojin', mas: [5, 20], card: 'sc-enertork', code: '457550', name: '우진엔텍', tag: '2등주', dated: true, src: '날짜는 교재에 적힌 것 (2024.05.27)',
    from: '20240328', to: '20240611',
    fn(b, S, F) {
      const k = F.idx(b, '20240527');
      S.need(F.chg(b, k) >= 0.29, '5/27 상한가');
      S.spot('k', k, k, F.D(b[k].d) + ' 상한가 ' + F.won(b[k].c) + ' (사례에선 에너토크 상한가 안착 때 들어가 +1.78%)');
    },
    note: '2등주도 결국 상한가로 마감했지만, 사례의 매매는 1등주가 잠기는 순간의 짧은 키맞추기였습니다.' }),
  REF({ id: 'sc-samsung', card: 'sc-bigcap', code: '005930', name: '삼성전자', tag: '변동성 장세', src: '날짜는 뉴스·시세로 확인 (3/4 폭락 · 3/5 급반등)',
    from: '20260115', to: '20260320',
    fn(b, S, F) {
      const k = F.idx(b, '20260304');
      S.need(F.chg(b, k - 1) <= -0.08 && F.chg(b, k) <= -0.08 && F.chg(b, k + 1) >= 0.08, '3/3 · 3/4 폭락 · 3/5 급반등');
      S.spot('k', k - 1, k, '이틀 폭락 ' + F.pct(F.chg(b, k - 1)) + ' · ' + F.pct(F.chg(b, k)));
      S.spot('up', k + 1, k + 1, F.D(b[k + 1].d) + ' 급반등 ' + F.pct(F.chg(b, k + 1)));
    },
    limit: '프로그램 수급을 따라가는 짧은 매매는 장중 화면입니다.',
    note: '지수가 이틀 만에 -8%대 폭락·급반등할 때, 유동성이 큰 대형주도 하루 ±10% 안팎씩 움직였습니다.' }),
  REF({ id: 'sc-hynix', card: 'sc-bigcap', code: '000660', name: 'SK하이닉스', tag: '변동성 장세', src: '날짜는 뉴스·시세로 확인',
    from: '20260115', to: '20260320',
    fn(b, S, F) {
      const k = F.idx(b, '20260304');
      S.need(F.chg(b, k - 1) <= -0.08 && F.chg(b, k) <= -0.08 && F.chg(b, k + 1) >= 0.08, '3/3 · 3/4 폭락 · 3/5 급반등');
      S.spot('k', k - 1, k, '이틀 폭락 ' + F.pct(F.chg(b, k - 1)) + ' · ' + F.pct(F.chg(b, k)));
      S.spot('up', k + 1, k + 1, F.D(b[k + 1].d) + ' 급반등 ' + F.pct(F.chg(b, k + 1)));
    },
    note: '삼성전자와 같은 날 같은 모양 — 대형주 둘이 지수를 끌고 다닌 장이었습니다.' }),
  // ---------- v34 조 단위 종배형 사례 4개 (날짜: 뉴스·원자료 + 시세 대조, 2026-12-26) ----------
  REF({ id: 'sc-big-hwo', card: 'sc-big-hwo', code: '042660', name: '한화오션', tag: '지수 급락일에 버팀', src: '날짜는 코스피 급락일·연휴와 시세로 고름 (2025.02.28)',
    from: '20250115', to: '20250325',
    fn(b, S, F) {
      const k = F.idx(b, '20250228');
      S.need(F.chg(b, k) > 0 && b[k + 1].o / b[k].c - 1 > 0.03 && b[k + 1].h > 80000, '2/28 버팀 → 3/4 갭과 8만 원 위');
      S.spot('k', k, k, F.D(b[k].d) + ' 코스피 −3.39% 날 ' + F.pct(F.chg(b, k)) + ' · ' + F.won(b[k].c));
      S.spot('next', k + 1, k + 1, F.D(b[k + 1].d) + ' 시가 ' + F.pct(b[k + 1].o / b[k].c - 1) + ' · 고가 ' + F.won(b[k + 1].h));
    },
    limit: '외국인 선물 매도와 삼성중공업과의 차이는 장중 화면에서 본 것입니다.',
    note: '코스피가 크게 빠진 날 버텼고, 연휴 뒤 첫 거래일에 크게 올랐습니다.' }),
  REF({ id: 'sc-big-shi', card: 'sc-big-shi', code: '010140', name: '삼성중공업', tag: '손절 뒤 재진입', src: '원자료에 날짜가 없어 리포트 날짜와 시세로 고름 (2025.02.19~26)',
    from: '20250110', to: '20250320',
    fn(b, S, F) {
      const k = F.idx(b, '20250219');
      S.need(F.chg(b, k) > 0.12 && F.chg(b, k + 1) < -0.06 && F.chg(b, k + 2) < 0, '2/19 급등 → 이틀 음봉');
      S.need(b[k + 4].h > b[k + 3].h && b[k + 4].c > b[k].c && b[k + 5].o > b[k + 4].c, '2/25 전일 고점 돌파 → 2/26 갭');
      S.spot('buy', k, k, F.D(b[k].d) + ' 1차 종배 ' + F.won(b[k].c) + ' (' + F.pct(F.chg(b, k)) + ')');
      S.spot('cut', k + 1, k + 2, '손절 · 음봉 이틀 (' + F.pct(F.chg(b, k + 1)) + ', ' + F.pct(F.chg(b, k + 2)) + ')');
      S.spot('re', k + 3, k + 3, F.D(b[k + 3].d) + ' 다시 매수 ' + F.won(b[k + 3].c));
      S.spot('out', k + 4, k + 5, '전일 고점 돌파 → ' + F.D(b[k + 5].d) + ' 시가 ' + F.won(b[k + 5].o));
    },
    limit: '외국인 매도와 10시 기관 잠정치는 장중 수급 창에서 본 것입니다.',
    note: '산 이유가 사라진 날 자르고, 이틀 뒤 수급이 돌아왔을 때 다시 들어갔습니다.' }),
  REF({ id: 'sc-big-yuhan', card: 'sc-big-yuhan', code: '000100', name: '유한양행', tag: '2조 원 기준봉 뒤 눌림', dated: true, src: '월 · 일은 원자료, 연도는 자체 검색 (2024.08.28 · 09.13 · 09.19 · 09.20)',
    from: '20240801', to: '20241010',
    fn(b, S, F) {
      const a = F.idx(b, '20240828'), x = F.idx(b, '20240913'), y = F.idx(b, '20240919'), k = F.idx(b, '20240920');
      S.need(F.chg(b, a) >= 0.2 && b[a].c * b[a].v > 2e12, '8/28 +20% · 거래대금 2조 원');
      S.need([x, y].every((i) => b[i].c < b[i].o && b[i].c > (b[i].c + b[i - 1].c + b[i - 2].c + b[i - 3].c + b[i - 4].c) / 5), '9/13 · 9/19 5일선 위 음봉');
      S.need(b[k].h / b[k - 1].c - 1 > 0.05, '9/20 급등');
      S.spot('base', a, a, F.D(b[a].d) + ' 거래대금 2조 원 · ' + F.pct(F.chg(b, a)));
      S.spot('buy', x, y, '9/13 · 9/19 나눠 매수 (' + F.won(b[x].c) + ' · ' + F.won(b[y].c) + ')');
      S.spot('k', k, k, F.D(b[k].d) + ' 고가 ' + F.pct(b[k].h / b[k - 1].c - 1) + ' · 종가 ' + F.pct(F.chg(b, k)));
    },
    limit: '오전 +4~5%에서 판 것과 외국인·기관 수급은 장중 화면에서 본 것입니다.',
    note: '큰 거래대금으로 오른 뒤 2주를 식고, 5일선을 되찾은 다음 다시 올랐습니다.' }),
  REF({ id: 'sc-big-asic', card: 'sc-big-asic', code: '445090', name: '에이직랜드', tag: '거래대금이 터진 날 종배', src: '날짜는 뉴스·시세로 확인 (2024.02.22~23)',
    from: '20240110', to: '20240315', mas: [5, 20], // 2023년 11월 상장이라 60일선은 아직 없다
    fn(b, S, F) {
      const k = F.idx(b, '20240222');
      S.need(F.chg(b, k) >= 0.15 && b[k].c * b[k].v > 4.5e11 && b[k + 1].o / b[k].c - 1 > 0.07, '2/22 거래대금 → 2/23 갭');
      S.spot('k', k, k, F.D(b[k].d) + ' ' + F.pct(F.chg(b, k)) + ' · ' + F.won(b[k].c) + ' · 거래대금 약 4,800억 원');
      S.spot('next', k + 1, k + 1, F.D(b[k + 1].d) + ' 시가 ' + F.won(b[k + 1].o) + ' (' + F.pct(b[k + 1].o / b[k].c - 1) + ')');
    },
    limit: '절반만 산 것과 장중에 일부 판 것은 분봉에서 본 흐름입니다.',
    note: '거래대금이 크게 터진 날 종가에 넘겨 다음 날 시가 갭에 정리했습니다.' }),
];
// v20 레슨 사례 차트를 다른 카드에서도 그대로 보여 줌 (같은 사례)
module.exports.also = { 't8-hanwhaocean': ['cc-3'], 't13-doosan': ['cc-4'], 't13-hynix': ['cc-5'] };
