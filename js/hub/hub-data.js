/* 훈련 메뉴 묶음표 (v32): 여섯 과정의 훈련을 "무엇을 연습하나"로 다시 묶는다. 훈련 자체 · 채점 · 기록은 그대로이고 여기에는 어디에 보일지만 적는다.
   한 줄 = ['sim' 움직이는 훈련 | 'sc' 멈춘 화면 판단, 과정, id, 다른 것과 무엇이 다른가]  또는  ['go', 주소, 제목, 설명, 기록 저장 키]
   모든 훈련은 어딘가에 정확히 한 번 나온다 (tests/v32-test.js). 화면은 js/hub/hub-view.js */
(function (root) {
  const MT = root.MT;
  const G = (t, d, items) => ({ t: t, d: d, items: items });
  const SKILL = [
    G('짝꿍 · 대장주', '1등주를 보고 2등주를 삽니다', [
      ['sim', 's', 'pair', '기본형: 1등주가 상한가에 닫히는 순간'], ['sim', 's', 'pair-vi', '1등주가 VI에 걸렸을 때 두 구간'], ['sim', 's', 'leader', '1등이 바뀌는 순간 갈아타기'],
      ['sim', 'l', 'l-leader', '대장이 나온 뒤 후발주 정리'], ['sc', 's', 'leader', '순위표에서 1등 · 2등 가르기'], ['go', '#train/game/pair', '🎮 짝꿍 찾기 게임', '흩어진 종목에서 같은 테마 짝을 빨리 찾습니다']]),
    G('돌파 · 재돌파', '저항을 넘는 순간', [
      ['sim', 's', 'breakout', '벽이 먹히는 첫 돌파'], ['sim', 's', 'rebreak', '첫 돌파는 보내고 지지 뒤 다시 넘을 때'], ['sim', 'l', 'l-high', '앞 고점에서 쫓을까 팔까'], ['sc', 's', 'spot', '일봉에서 돌파할 만한 자리 찾기']]),
    G('상한가 · VI', '닫히는지, 풀리는지', [['sim', 's', 'sangtta', '상한가로 바로 갈 때만 사기'], ['sim', 's', 'vi', 'VI 2분 동안 볼 것과 풀린 뒤']]),
    G('낙주', '급락 뒤 첫 반등 (상급)', [['sim', 's', 'nakju', '지수가 멈춘 것을 보고 한 박자 늦게']]),
    G('시가 베팅', '개장 뒤 5~10분', [
      ['sim', 's', 'openbet', '시가를 되찾을 때 사고 10분 안에 끝내기'], ['sim', 's', 'l-gap', '이어질 갭과 꺾일 갭 가르기'], ['sc', 's', 'openbet-std', '장 전 숫자로 할지 말지'], ['sc', 's', 'morning', '아침 시황판과 09:05 점검']]),
    G('종가 베팅 · 스윙', '오늘 사서 다음 날 팔기', [
      ['sim', 's', 'jongga', '14:55~15:30 낮 종가 · 동시호가'], ['sim', 'w', 'w-night', '19:00~20:00 저녁 종가 (퇴근 후)'], ['sim', 'w', 'w-morning', '저녁에 산 것을 다음 날 오전에 끝내기'], ['sim', 'l', 'l-jongga', '다음 날 시초가 리듬에 맞춰 팔기'],
      ['sc', 's', 'jongga', '후보 표에서 고르기'], ['sc', 's', 'jongga-std', '넘길 조건 · 비중 · 정리 판정'], ['sc', 's', 'jongga-high', '어떤 신고가에 얼마나 가까운가'], ['sc', 's', 'jongga-big', '큰 주도주 고르기 · 투자경고 · 다음 날 10시'], ['sc', 'w', 'w-eve', '저녁 7시 반 일정판과 후보'], ['sc', 'w', 'w-am', '다음 날 아침 · 다시 살 때 · 급락장'],
      ['sc', 'c', 'c-arms', '종배 4유형 · 수급주 60+40 · 초분할'], ['sc', 's', 'swing', '일봉을 넘기며 들고 갈지 정하기'], ['sc', 'l', 'l-abcd', 'ABCD 구간과 20일선 꺾임']]),
    G('대형주 추세', '느리게, 정한 값에', [
      ['sc', 't', 't-daily', '일봉에서 살 자리인지'], ['sc', 't', 't-zone', '15분봉 · 3분봉으로 사는 값 정하기'], ['sc', 't', 't-follow', '반복 파동에서 다시 사고팔기'], ['sc', 't', 't-exit', '자를 때와 팔 때']]),
    G('호가 읽기 · 팔기', '사고 난 뒤가 더 어렵습니다', [
      ['sim', 's', 'judge', '받침이 진짜인지 가짜인지'], ['sim', 's', 'strike', '나가는 신호 3가지에 바로 팔기'], ['sim', 's', 'l-book', '매도:매수 비율이 뒤집히는 순간'], ['sim', 's', 'l-inertia', '밀리는 척인지 진짜 하락인지']]),
    G('참기 · 금지', '사지 않는 것이 정답', [['sim', 's', 'tempt', '사고 싶은 화면에서 안 사기'], ['sc', 'c', 'c-sort', '하지 말 것 · 결단 섞어 풀기'], ['sc', 'c', 'c-spot', '매수 직전 틀린 곳 찾기'], ['sc', 'c', 'c-cond', '조건이 맞을 때만 되는 일']]),
  ];
  const READ = [
    G('시황', '오늘 해도 되는 장인가', [
      ['sc', 'c', 'c-day', '국면 → 무기 → 비중 → 금지'], ['sc', 't', 't-regime', '코스피 일봉으로 국면 정하기'], ['sc', 'l', 'l-regime', '지수 기준봉으로 비중 정하기'], ['sc', 'c', 'c-event', 'FOMC · 실적 같은 큰 날 대응'], ['sc', 't', 't-day', '시각마다 무엇을 보고 정하나']]),
    G('재료 · 수급', '돈이 왜, 얼마나 오래 들어오나', [
      ['sc', 'c', 'c-news', '재료 등급과 쓰는 때'], ['sc', 'c', 'c-live', '재료 수명 · 수급 흐름 · 연말'], ['sc', 'l', 'l-smart', '큰손이 모으는 모양 · 끝난 주도주'], ['sc', 'l', 'l-vol3', '거래량이 터진 뒤 1~3일']]),
    G('종목 자격', '살 만한 종목인가', [['sc', 't', 't-leader', '거래대금 · 상승률 · 시총으로 주도주 고르기'], ['sc', 'c', 'c-check', '매수 직전 10초'], ['sc', 't', 't-check', '매수 전 10문항']]),
    G('돈 · 계좌', '얼마나 사고 언제 쉬나', [['sc', 'c', 'c-money', '비중 · 출금 · 멘탈 · 한계'], ['sc', 't', 't-brake', '계좌 곡선을 보고 멈추기'], ['sc', 'l', 'l-split', '나눠 사기와 손실 한도'], ['sc', 'w', 'w-plan', '저녁 매매의 거르기 · 자동주문 · 계좌']]),
    G('섞어 풀기', '배운 것을 한 번에', [['sc', 'c', 'c-flow', '시황부터 실행까지 결정 사슬'], ['sc', 'l', 'l-matrix', '장세마다 비중과 전략'], ['sc', 'c', 'x-common', '세 자료 공통 원칙']]),
  ];
  const HAND = [
    G('주문 손동작', '빠르고 틀리지 않게', [
      ['go', '#train/pad', '호가창 클릭 주문 연습', '즉시 · 대기 · 정정 · 취소 · 다중호가 9가지 손동작', 'pad', '#train/pad/practice'],
      ['go', '#train/hts', 'HTS 호가주문창', '실제 창과 같은 배치에서 칸마다 배우고 과제를 풉니다', 'hts', '#train/hts/practice'],
      ['go', '#train/hts/link', '화면 연계 연습', '종목을 바꾸면 어느 창이 함께 바뀌는지']]),
    G('HTS 화면 꾸미기', '무엇을 띄우고 어떻게 설정하나', [
      ['go', '#h/train/tour/one', '모니터 1대 둘러보기', '창마다 무엇을 보여 주나', 'h-scene:h-tour-one', '#h/train/tour/one/practice'],
      ['go', '#h/train/tour/two', '모니터 2대 둘러보기', '왼쪽은 주문 · 수급, 오른쪽은 차트 · 시황', 'h-scene:h-tour-two', '#h/train/tour/two/practice'],
      ['go', '#h/train/config', '설정 따라 하기', '고정 금액 단추 · 체결 필터 · 링크 · 백업', 'h-scene:h-config', '#h/train/config/practice'],
      ['sc', 'h', 'h-sit', '이럴 땐 어느 창을 보나 (12가지)'],
      ['go', '#h/pick', '🧩 내 배치 고르기', '네 가지 질문으로 맞는 화면 찾기']]),
  ];
  const DAY = [
    G('하루를 통째로', '배운 것을 한 판으로', [
      ['go', '#train/day', '📅 하루 실전', '전날 장세부터 복기까지. 가이드 · 힌트 · 실전 3단계', 'day'],
      ['go', '#l/train/day', '📅 리노 하루 (참고)', '지수 → 종목 → 장중 판 → 종가와 다음 날', 'l-day']]),
    G('실제 사례', '읽고, 따라 하고, 판정하기', [
      ['go', '#train/decide', '🧭 그날의 결정', '실제 매매를 시황 → 재료 → 종목 → 계획 → 대응 → 복기 순서로 직접 판단합니다', 'decide'],
      ['go', '#cases', '📖 사례 읽기', '정석과 함정을 단계별로 읽습니다', 'cases'],
      ['go', '#train/case', '📼 실전 사례 따라 하기', '실제 매매 기록을 그날의 값과 순서대로 다시 합니다', 'replay'],
      ['sc', 'c', 'c-cases', '사례 21선을 보고 살까 거를까'], ['sc', 't', 't-cases', '값 여러 개를 함께 보는 10케이스']]),
  ];
  const KINDS = [
    { id: 'day', name: '하루 · 사례', href: '#train', lead: '하루 전체나 실제 사례를 한 판으로 해 봅니다.', groups: DAY },
    { id: 'skill', name: '매매 기법', href: '#train/by/skill', lead: '기법마다 여섯 과정의 훈련을 모았습니다. 처음에는 가이드, 그다음 실전 연습입니다.', groups: SKILL, vary: true },
    { id: 'read', name: '시황 · 종목 · 돈', href: '#train/by/read', lead: '멈춘 화면 한 장마다 하나를 고릅니다.', groups: READ },
    { id: 'hand', name: '주문 손동작', href: '#train/by/hand', lead: '주문창과 HTS 화면을 손에 익힙니다.', groups: HAND },
    { id: 'quiz', name: '문제', href: '#train/by/quiz', lead: '짧은 문제와 계산으로 숫자를 외웁니다.', groups: [] },
    { id: 'course', name: '과정별', href: '#train/by/course', lead: '예전처럼 과정 하나의 훈련만 모아 봅니다.', groups: [] },
  ];
  MT.hub = MT.hub || {};
  MT.hub.KINDS = KINDS;
  MT.hub.ORDER = ['c', 's', 't', 'h', 'w', 'l']; // 과정 막대와 같은 순서 (참고 과정은 맨 뒤)
  // 훈련 하나의 이름 · 설명 · 주소 · 기록을 같은 모양으로
  MT.hub.item = function (x) {
    if (x[0] === 'go') return { kind: 'go', key: x[1], title: x[2], diff: x[3], guide: x[1], practice: x[5] || null, rec: x[4] || null };
    const C = MT.courses[x[1]], sim = x[0] === 'sim', d = sim ? MT.scenarioById(x[2]) : C.scenes.find((s) => s.id === x[2]);
    if (!d) return null;
    const at = C.base + 'train/' + (sim ? '' : 'scene/') + d.id;
    return { kind: x[0], key: (sim ? 'sim:' : C.id + ':') + d.id, title: d.title, diff: x[3], C: C, d: d, guide: at + (sim ? '/guide' : ''), practice: at + '/practice',
      runs: () => (sim ? MT.store.get('results', []).filter((r) => r.id === d.id) : MT.store.get(C.key + 'scene', []).filter((r) => r.id === d.id)).filter((r) => r.score != null) };
  };
  MT.hub.items = () => KINDS.flatMap((k) => k.groups.flatMap((g) => g.items.map((x) => { const i = MT.hub.item(x); return i && Object.assign(i, { group: g.t, tab: k.id }); }))).filter(Boolean);
  // 실전 기록 요약: 최근 10회 평균 · 최고 (가이드로 본 것은 횟수에 넣지 않음)
  MT.hub.score = function (i) {
    const m = i.runs ? i.runs().filter((r) => r.mode !== 'guide') : [], l = m.slice(-10);
    return { n: m.length, best: m.length ? Math.max(...m.map((r) => r.score)) : null, avg: l.length ? Math.round(l.reduce((a, r) => a + r.score, 0) / l.length) : null };
  };
})(typeof window !== 'undefined' ? window : globalThis);
