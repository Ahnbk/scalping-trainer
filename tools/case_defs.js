/* 레슨 [과거 사례] 카드의 사례 목록 (tools/build_case_charts.js가 읽음).
   card = 레슨 id, step = 가이드 읽기에서 이 사례가 나오는 줄 (0 = 안내 문단), at = 기준 날짜 (원 자료에 없음 → 뉴스 시기 + 시세로 고름).
   from~to = 화면에 보일 구간. kind = 검사할 모양 (build_case_charts.js의 KIND). note = 차트 아래 한 줄. */
const DAY5 = [5, 20, 60];
module.exports = [
  // ---------- R4 스마트머니 2패턴 · 매집음봉 · 준-스마트머니 ----------
  { id: 'r4-ananti', card: 'R4', step: 1, code: '025980', name: '아난티', tag: '패턴 A', unit: 'day', mas: DAY5, kind: 'smartA',
    at: { base: '20181211' }, from: '20181101', to: '20190430',
    note: '기준봉 뒤 2.5배 넘게 오른 만큼 조정도 깊었고, 기준봉 근처까지 내려온 뒤 1차 반등이 나왔습니다.' },
  { id: 'r4-winix', card: 'R4', step: 1, code: '044340', name: '위닉스', tag: '패턴 A', unit: 'day', mas: DAY5, kind: 'smartA',
    at: { base: '20190306' }, from: '20190201', to: '20190615',
    note: '미세먼지 재료로 길게 오른 뒤 깊게 조정했고, 기준봉 위쪽에서 1차 반등이 나왔습니다.' },
  { id: 'r4-hanjin', card: 'R4', step: 2, code: '180640', name: '한진칼', tag: '패턴 B', unit: 'day', mas: DAY5, kind: 'smartB',
    at: { base: '20191223' }, from: '20191115', to: '20200310',
    note: '장대양봉 뒤 많이 오르지 않고 몸통 안에서 수렴하다가, 20일선이 고개를 든 뒤 전고점을 넘었습니다.' },
  { id: 'r4-wing', card: 'R4', step: 2, code: '900340', name: '윙입푸드', tag: '패턴 B', unit: 'day', mas: [5, 20], kind: 'smartB',
    at: { base: '20190225' }, from: '20190125', to: '20190531',
    note: '상장 석 달 차라 60일선은 없습니다. 장대양봉 몸통 안에서 버티다 20일선 턴 뒤 전고점을 넘었습니다.' },
  { id: 'r4-dongsung', card: 'R4', step: 2, code: '002210', name: '동성제약', tag: '패턴 B', unit: 'day', mas: DAY5, kind: 'smartB',
    at: { base: '20171114' }, from: '20171016', to: '20180213',
    note: '장대양봉 몸통 아래를 지키며 수렴하다 20일선 턴과 함께 전고점을 돌파했습니다.' },
  { id: 'r4-samick', card: 'R4', step: 3, code: '002450', name: '삼익악기', tag: '매집음봉', unit: 'week', checkOn: 'day', mas: [5, 20], kind: 'accBear',
    at: { base: '20130703' }, from: '20130401', to: '20150831',
    note: '거래량이 터진 음봉 뒤 1~2년에 걸쳐 큰 파동이 나왔습니다. 주봉(봉 하나 = 1주)입니다.' },
  { id: 'r4-megamd', card: 'R4', step: 3, code: '133750', name: '메가엠디', tag: '대장', unit: 'day', mas: DAY5, kind: 'semi', lead: true,
    at: { base: '20191022', next: '20191025' }, from: '20190916', to: '20191231',
    note: '정시 확대 소식에 교육주 중 가장 세게 오른 대장입니다.' },
  { id: 'r4-megastudy', card: 'R4', step: 3, code: '072870', name: '메가스터디', tag: '후발', unit: 'day', mas: DAY5, kind: 'semi',
    at: { base: '20191022' }, from: '20190916', to: '20191231',
    note: '대장과 같은 날 거래량이 터진 후발주는 그 봉 아래쪽(기준선 하단)까지 눌렸다가 반등했습니다.' },
  // ---------- R5 역사적 거래량 · 주도주 소멸 · 산 3개 ----------
  { id: 'r5-dongjin', card: 'R5', step: 1, code: '005290', name: '동진쎄미켐', tag: '역사적 거래량', unit: 'day', mas: DAY5, kind: 'volHist',
    at: { base: '20190701' }, from: '20190502', to: '20190930',
    note: '일본 수출 규제 발표 날, 1년 중 가장 많은 거래량의 몇 배가 한 번에 터졌습니다.' },
  { id: 'r5-winix', card: 'R5', step: 1, code: '044340', name: '위닉스', tag: '역사적 거래량', unit: 'day', mas: DAY5, kind: 'volHist',
    at: { base: '20190306' }, from: '20190102', to: '20190430',
    note: '사상 최악의 미세먼지 주간에 1년 최대의 몇 배 거래량이 터지며 시세가 시작됐습니다.' },
  { id: 'r5-celltrion', card: 'R5', step: 2, code: '068270', name: '셀트리온', tag: '주봉 20선', unit: 'week', mas: [5, 20], kind: 'weekDead',
    at: { cut: '20180416' }, from: '20161003', to: '20181228',
    note: '오르는 동안 주봉 20선(20주 이평)을 지켰고, 그 선을 깬 주부터 주도주 흐름이 꺾였습니다. 원 자료의 전성기가 2014년 이전이라면 다른 구간일 수 있습니다.' },
  { id: 'r5-elevator', card: 'R5', step: 3, code: '017800', name: '현대엘리베이터', tag: '산 3개', unit: 'week', mas: [5, 20], kind: 'threePeaks',
    at: { peaks: ['20160816', '20161114', '20170508'], bottoms: ['20170925', '20171204'], brk: '20180122' }, from: '20160502', to: '20180430',
    note: '봉우리 3개 뒤 아래에서 쌍바닥(두 번째가 조금 높음)을 만들고, 거래량을 실어 주봉 20선을 넘으며 추세가 바뀌었습니다.' },
  { id: 'r5-hhi', card: 'R5', step: 3, code: '009540', name: '현대중공업', alias: '현 HD한국조선해양', tag: '산 3개', unit: 'week', mas: [5, 20], kind: 'threePeaks',
    at: { peaks: ['20161114', '20170612', '20171106'], bottoms: ['20171226', '20180716'], brk: '20180820' }, from: '20160801', to: '20181130',
    note: '봉우리 3개 뒤 비슷한 가격에서 쌍바닥을 만들고, 거래량을 실어 주봉 20선을 넘었습니다. 지금 이름은 HD한국조선해양(같은 종목코드)입니다.' },
  // ---------- R7 호가창 비율 변질 ----------
  { id: 'r7-asianaidt', card: 'R7', step: 1, code: '267850', name: '아시아나IDT', tag: '저점 매수벽', unit: 'day', mas: [5, 20], kind: 'pullBreak',
    at: { surge: '20190411', wall: '20190429' }, from: '20190318', to: '20190528',
    limit: '호가 잔량 비율(1:2 → 1:1 → 2:1~4:1)은 장중 호가창에서만 보입니다. 일봉으로는 급등 뒤 조정과 저점 이탈 흐름만 볼 수 있습니다.', link: '#l/train/l-book/guide',
    note: '급등 뒤 조정에서 한동안 버티던 저점이 결국 깨지며 더 내려갔습니다.' },
  // ---------- R8 전고점 돌파 ----------
  { id: 'r8-woori', card: 'R8', step: 1, code: '041190', name: '우리기술투자', tag: '전고점 돌파', unit: 'day', mas: DAY5, kind: 'prevHigh',
    at: { brk: '20190513' }, from: '20190301', to: '20190715',
    limit: '돌파 순간의 추격 체결은 장중 화면에서만 보입니다. 일봉으로는 돌파일과 다음 날 윗꼬리만 보입니다.', link: '#l/train/l-high/guide',
    note: '전고점을 넘은 다음 날 갭으로 더 올랐다가 밀려 긴 윗꼬리를 남겼습니다. 원 자료는 이 구간을 개인 추격 물량이 몰린 자리, 아래에서 산 물량을 정리하는 자리로 설명합니다.' },
  // ---------- R9 리듬 · 대장주 · 재료 노출일 ----------
  { id: 'r9-airbusan', card: 'R9', step: 1, code: '298690', name: '에어부산', tag: '재료 노출일', unit: 'day', mas: DAY5, kind: 'exposure',
    at: { rhythm: '20191108', news: '20191112' }, from: '20190917', to: '20191213',
    limit: '시가 돌파·아침 갭 익절은 장중 흐름입니다. 일봉으로는 발표 다음 날 갭상승 뒤 밀린 결과를 봅니다.', link: '#l/train/l-jongga/guide',
    note: '매각 우선협상대상자 발표 다음 날, 아침 갭상승이 그날 가장 높은 자리였습니다.' },
  { id: 'r9-sfa', card: 'R9', step: 2, code: '036540', name: 'SFA반도체', tag: '리듬 불일치', unit: 'day', mas: DAY5, kind: 'rhythmMiss',
    at: { bet: '20190429' }, from: '20190318', to: '20190531',
    limit: '시초가 거래량 부진은 장중 흐름입니다. 일봉으로는 다음 날 약한 출발과 거래량 급감만 보입니다.', link: '#l/train/l-jongga/guide',
    note: '종가베팅 다음 날 거래량 없이 약하게 시작했고, 며칠 뒤 다시 올랐습니다.' },
  { id: 'r9-ajin', card: 'R9', step: 3, code: '013310', name: '아진산업', tag: '대장', unit: 'day', mas: [5, 20], kind: 'leader', lead: true, with: '019540', withName: '일지테크',
    at: { day: '20190121', pre: '20181212' }, from: '20181203', to: '20190228',
    note: '같은 수소차 부품주 중 더 세게 오른 쪽(대장)입니다.' },
  { id: 'r9-ilji', card: 'R9', step: 3, code: '019540', name: '일지테크', tag: '후발', unit: 'day', mas: DAY5, kind: 'leader', with: '013310', withName: '아진산업',
    at: { day: '20190121', pre: '20190118' }, from: '20181203', to: '20190228',
    note: '먼저 올랐지만 다음 날 더 센 대장이 뜨자 탄력이 약해졌습니다. 후발주는 이때 일찍 정리하는 편이 유리합니다.' },
  // ---------- R10 시가갭 · 지수 역행 ----------
  { id: 'r10-hwacheon', card: 'R10', step: 1, code: '010660', name: '화천기계', tag: '시가갭', unit: 'day', mas: DAY5, kind: 'gaps',
    at: { live: '20190930', die: '20191227' }, from: '20190902', to: '20200110',
    limit: '저점을 몇 번 깼는지·분봉 지지선은 장중에서만 보입니다. 일봉으로는 갭 뒤 그날 어떻게 끝났는지만 봅니다.', link: '#l/train/l-gap/guide',
    note: '같은 종목도 날마다 갭의 결과가 다릅니다.' },
  { id: 'r10-hlb', card: 'R10', step: 1, code: '028300', name: 'HLB', alias: '구 에이치엘비', tag: '시가갭', unit: 'day', mas: DAY5, kind: 'gaps',
    at: { live: '20191007', die: '20191024' }, from: '20190902', to: '20191129',
    limit: '저점을 몇 번 깼는지·분봉 지지선은 장중에서만 보입니다. 일봉으로는 갭 뒤 그날 어떻게 끝났는지만 봅니다.', link: '#l/train/l-gap/guide',
    note: '임상 발표 뒤 강한 갭이 이어지다가, 큰 갭으로 시작해 시가 아래로 밀린 날이 나왔습니다.' },
  { id: 'r10-kyungin', card: 'R10', step: 1, code: '012610', name: '경인양행', tag: '시가갭', unit: 'day', mas: DAY5, kind: 'gaps',
    at: { live: '20190726', die: '20190729' }, from: '20190603', to: '20190830',
    limit: '저점을 몇 번 깼는지·분봉 지지선은 장중에서만 보입니다. 일봉으로는 갭 뒤 그날 어떻게 끝났는지만 봅니다.', link: '#l/train/l-gap/guide',
    note: '+29.9%로 마감한 갭 바로 다음 날, 또 갭으로 시작했지만 시가 아래로 밀렸습니다.' },
  { id: 'r10-seoam', card: 'R10', step: 2, code: '100660', name: '서암기계공업', tag: '지수 역행', unit: 'day', mas: DAY5, kind: 'decouple',
    at: { day: '20181206' }, from: '20181015', to: '20190131',
    limit: '보합권에서 저점을 높이는 모습은 분봉에서만 보입니다. 일봉으로는 지수가 빠진 날 오른 결과만 봅니다.', link: '#l/train/l-leader/guide',
    note: '코스피가 크게 빠진 날에도 버티며 올라 마감했습니다.' },
  // ---------- R11 분할매매 · 60일선 손절 ----------
  { id: 'r11-dongjin', card: 'R11', step: 1, code: '005290', name: '동진쎄미켐', tag: '피라미딩', unit: 'day', mas: DAY5, kind: 'rule', rule: 'l-split:pyramid',
    at: { t: '20190924' }, from: '20190603', to: '20191115',
    spots(b, t, r, S, F) { const k = F.idx(b, '20190701'); S.spot('k', k, k, '첫 돌파 ' + F.D(b[k].d) + ' ' + F.pct(F.chg(b, k)) + ' (역사적 거래량)'); S.spot('t', t, t, '저항선 다시 돌파 ' + F.D(b[t].d) + ' ' + F.pct(F.chg(b, t)) + ' · 거래량 ' + (b[t].v / F.avgV(b, t, 20)).toFixed(1) + '배 → 비중 추가'); },
    note: '저항선을 거래량 실어 넘을 때마다 확인하고 비중을 늘리는 방식입니다.' },
  { id: 'r11-ilshin', card: 'R11', step: 1, code: '007110', name: '일신석재', tag: '파동 분할', unit: 'day', mas: DAY5, kind: 'rule', rule: 'l-split:wick',
    at: { t: '20180514' }, from: '20180302', to: '20180629',
    spots(b, t, r, S, F) { const k = r.k; S.spot('wick', k, k, '대량거래 윗꼬리 ' + F.D(b[k].d) + ' 고가 ' + F.won(b[k].h)); S.spot('t', t, t, '다시 그 가격대 접근 ' + F.D(b[t].d)); S.line(b[k].h, '윗꼬리 고점'); },
    note: '대량거래 윗꼬리 고점은 다음 파동의 매물대입니다. 그 가격대에 다가가면 미리 나눠 팝니다.' },
  { id: 'r11-mico', card: 'R11', step: 2, code: '059090', name: '미코', tag: '60일선 손절', unit: 'day', mas: [5, 20, 60], kind: 'rule', rule: 'l-split:cut',
    at: { t: '20190327' }, from: '20181203', to: '20190531',
    spots(b, t, r, S, F) { S.spot('cut', t, t, '60일선 이탈 ' + F.D(b[t].d) + ' ' + F.pct(F.chg(b, t))); let lo = t; for (let i = t; i < Math.min(b.length, t + 40); i++) if (b[i].l < b[lo].l) lo = i; S.spot('after', t + 1, lo, '이후 ' + F.won(b[lo].l) + '까지 (' + F.pct(b[lo].l / b[t].c - 1) + ')'); },
    note: '오르던 60일선이 깨진 날 판단이 틀렸음을 인정하고 줄였다면, 그 뒤 하락을 피할 수 있었습니다.' },
  // ---------- 추세 과정 (책에 날짜가 있는 사례: dated) ----------
  { id: 't8-hanwhaocean', card: 'T8', step: 1, code: '042660', name: '한화오션', tag: '섹터 대장', unit: 'day', mas: [5, 20, 60, 120], kind: 'custom', dated: true,
    from: '20240902', to: '20250331',
    fn(b, S, F) {
      const k = F.idx(b, '20241107');
      const amt = b[k].c * b[k].v / 1e8;
      S.need(F.chg(b, k) >= 0.1 && amt >= 3000, '장대양봉 · 거래대금 약 ' + Math.round(amt) + '억');
      S.need(F.ma(b, 60, k) > F.ma(b, 120, k) && b[k].c > F.ma(b, 60, k), '60일선 > 120일선 (정배열) 위');
      const pk = F.argMax(b, k, F.idxTo(b, '20250331'), (q) => q.h);
      S.need(b[pk].h >= b[k].c * 2, '이후 2배 넘게 (책: +150%) ' + F.pct(b[pk].h / b[k].c - 1));
      S.spot('k', k, k, F.D(b[k].d) + ' 장대양봉 ' + F.pct(F.chg(b, k)) + ' · 거래대금 약 ' + Math.round(amt).toLocaleString('en-US') + '억 원 (종가×거래량 어림)');
      S.spot('run', k + 1, pk, '이후 고점 ' + F.D(b[pk].d) + ' ' + F.pct(b[pk].h / b[k].c - 1));
    },
    limit: '지수 대비 상대강도·등락률 상위 20개 중 조선 5개 같은 조건은 그날 시장 전체 화면에서 봅니다. 이 차트는 이 종목의 일봉만 보여 줍니다.',
    note: '섹터가 함께 오른 날 거래대금이 가장 컸던 대장이 이후 크게 이어졌습니다.' },
  { id: 't13-doosan', card: 'T13-1', step: 1, code: '034020', name: '두산에너빌리티', tag: '눌림 매집', unit: 'day', mas: [5, 10, 20, 60, 120], kind: 'custom', dated: true,
    from: '20250502', to: '20250731',
    fn(b, S, F) {
      const a = F.idx(b, '20250604'), m = F.idx(b, '20250616'), k = F.idx(b, '20250715');
      [a, m, k].forEach((t) => S.need(F.ma(b, 60, t) > F.ma(b, 120, t), '60 > 120 정배열 ' + F.D(b[t].d)));
      S.need(b[a].l <= F.ma(b, 10, a) * 1.02 && b[a].l >= F.ma(b, 10, a) * 0.97, '6월 4일 저가가 10일선 ±3% 안');
      S.need(b[m].l <= F.ma(b, 5, m) * 1.02 && b[m].l >= F.ma(b, 5, m) * 0.97, '6월 16일 저가가 5일선 ±3% 안');
      S.need(b[k - 1].c < F.ma(b, 20, k - 1) && b[k].c > F.ma(b, 20, k), '7월 15일 20일선 아래 → 위로 마감');
      [a, m].forEach((t) => S.need(b[t + 1].h >= b[t].c * 1.02, '다음 날 고가 +2% 이상 ' + F.D(b[t + 1].d)));
      S.spot('a', a, a, '6월 4일 10일선 눌림 → 다음 날 고가 ' + F.pct(b[a + 1].h / b[a].c - 1));
      S.spot('m', m, m, '6월 16일 5일선 눌림 → 다음 날 고가 ' + F.pct(b[m + 1].h / b[m].c - 1));
      S.spot('k', k, k, '7월 15일 20일선 아래 → 위로 ' + F.pct(F.chg(b, k)) + ' (분할 매집한 날)');
    },
    limit: '15분봉 120선·3분봉 -2% 지지, 프로그램 매수, NXT(8시) 초반 슈팅은 장중·시간외 화면에서만 보입니다. 이 일봉은 정규장 결과입니다.',
    note: '정배열 대장이 짧은 이평선까지 눌린 날을 매집 자리로 삼았습니다.' },
  { id: 't13-hynix', card: 'T13-2', step: 1, code: '000660', name: 'SK하이닉스', tag: '반복 파동', unit: 'day', mas: [5, 20, 60, 120], kind: 'custom', dated: true,
    from: '20250602', to: '20251128',
    fn(b, S, F) {
      const at = (d) => b.findIndex((q) => q.d >= d);
      let cut = -1; for (let t = at('20250701'); t <= F.idxTo(b, '20250831'); t++) if (b[t].c < F.ma(b, 20, t) && b[t - 1].c >= F.ma(b, 20, t - 1)) { cut = t; break; }
      S.need(cut > 0, '7월 단기 급등 뒤 20일선 이탈');
      S.need(F.ma(b, 60, cut) > F.ma(b, 120, cut) && F.ma(b, 60, cut) > F.ma(b, 60, cut - 10), '그때도 60·120 큰 추세는 우상향');
      let go = -1, H = 0; for (let t = at('20250901'); t <= F.idxTo(b, '20250930'); t++) { H = Math.max(...b.slice(at('20250102'), t).map((q) => q.h)); if (b[t].c > F.ma(b, 20, t) && b[t].h > H) { go = t; break; } } // 전고점 = 그날 직전까지 올해 최고가
      S.need(go > 0, '9월 20일선 위 + 신고가 돌파');
      const pk = F.argMax(b, go, F.idxTo(b, '20251107'), (q) => q.h);
      S.spot('cut', cut, cut, '20일선 이탈 ' + F.D(b[cut].d) + ' → 거래 중단·대기');
      S.spot('go', go, go, '20일선 위 신고가 돌파 ' + F.D(b[go].d) + ' (전고점 ' + F.won(H) + ') → 다시 투입');
      S.spot('wave', go + 1, pk, '11월 초까지 반복 매매 구간 (고점 ' + F.D(b[pk].d) + ' ' + F.pct(b[pk].h / b[go].c - 1) + ')');
      S.line(H, '전고점');
    },
    limit: '종가 무렵 매수·다음 날 +2~3% 익절·장중 -2~-3% 눌림 재매수는 장중 흐름입니다. 일봉으로는 쉬는 구간과 다시 들어간 구간만 봅니다.',
    note: '20일선이 깨지면 쉬고, 큰 추세가 살아 있는 동안 20일선 회복·신고가 때 다시 들어갔습니다.' },
];
