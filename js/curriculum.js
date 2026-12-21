/* 전 과정 통합 마스터 커리큘럼 진행 모드 (#curriculum):
   🖥 HTS 세팅 · 🧭 공통 과정 · ⚡ 스캘핑 단타 · 📈 대형주 추세 4개 전 과정을 과정 구분 없이
   가장 합리적·교육적 학습 순서(11단계 58미션, 리노 9·10단계 포함)로 통합해 실시간 진도율을 자동 관리한다. */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);

  const STAGES = [
    {
      id: 'st1', no: 1, title: 'HTS 환경 세팅 & 호가창 손동작', tag: '🖥 HTS · 화면 실습',
      why: '글로만 외우지 않고 실제 호가창·차트·설정에 위치 표시를 보며 직접 눌러 오주문 사고를 원천 차단합니다.',
      items: [
        { k: 'hts', type: 'hts', title: '[HTS] 호가주문창 둘러보기 (실제 창 위치 표시 가이드)', goal: '둘러보기 끝까지 또는 실전 과제 1회', href: '#train/hts', altHref: '#train/hts/practice', altText: '실전 과제' },
        { k: 'pad', type: 'pad', min: 80, title: '[스캘핑] 호가창 클릭 주문 연습 (9가지 손동작)', goal: '실전 80점 이상', href: '#train/pad', altHref: '#train/pad/practice', altText: '실전 연습' },
        { k: 'sc:h-sit', type: 'scene', course: 'h', id: 'h-sit', min: 80, title: '[HTS 세팅] 상황 대응 — 어느 창을 보고 무엇을 하나', goal: '실전 80점 이상', href: '#h/train/scene/h-sit', altHref: '#h/train/scene/h-sit/practice', altText: '실전 평가' },
        { k: 'lm:L0+L5', type: 'lessonMulti', ids: ['L0', 'L5'], title: '[스캘핑] 훈련 화면 읽기(L0) · HTS 배치 정리(L5)', goal: '두 레슨 완료', href: '#learn/L0', altHref: '#learn/L5', altText: 'L5 HTS 세팅' },
      ],
    },
    {
      id: 'st2', no: 2, title: '생존 철학 · 절대 금기 · 계좌 솔루션', tag: '🧭 공통 · 안 잃는 법',
      why: '수익을 내기 전에 깡통을 피하는 자금관리·손절 심법·10초 체크·계좌 병목 진단을 먼저 체화합니다.',
      items: [
        { k: 'lm:L1+L13+L14', type: 'lessonMulti', ids: ['L1', 'L13', 'L14'], title: '[스캘핑] 4대 철학(L1) · 자금관리(L13) · 손절 심법(L14)', goal: '세 레슨 완료', href: '#learn/L1', altHref: '#learn/L13', altText: 'L13 자금관리' },
        { k: 'sc:c-sort', type: 'scene', course: 'c', id: 'c-sort', min: 80, title: '[공통] 실전 판단 혼합 (지뢰 · 결단 · 복기 · 계좌 솔루션)', goal: '실전 80점 이상', href: '#c/train/scene/c-sort', altHref: '#c/train/scene/c-sort/practice', altText: '실전 평가' },
        { k: 'sc:c-money', type: 'scene', course: 'c', id: 'c-money', min: 80, title: '[공통] 돈 · 멘탈 · 4대 한계 점검', goal: '실전 80점 이상', href: '#c/train/scene/c-money', altHref: '#c/train/scene/c-money/practice', altText: '실전 평가' },
        { k: 'sc:c-check', type: 'scene', course: 'c', id: 'c-check', min: 80, title: '[공통] 매수 직전 10초 체크리스트 훈련', goal: '실전 80점 이상', href: '#c/train/scene/c-check', altHref: '#c/train/scene/c-check/practice', altText: '실전 평가' },
      ],
    },
    {
      id: 'st3', no: 3, title: '시황 · 코스피/코스닥 분리 판별 · 매일 DB', tag: '🧭 공통 · 장세와 종목',
      why: '코스피·코스닥 거래대금 분리 판별, 재료 등급, 전날 15:30 DB 루틴이 매일 아침 승률의 70%를 결정합니다.',
      items: [
        { k: 'lm:L2+L4', type: 'lessonMulti', ids: ['L2', 'L4'], title: '[스캘핑] 6대 정량 기준(L2) · 매일 테마 DB 루틴(L4)', goal: '두 레슨 완료', href: '#learn/L2', altHref: '#learn/L4', altText: 'L4 DB 루틴' },
        { k: 'lm:L6+L12', type: 'lessonMulti', ids: ['L6', 'L12'], title: '[스캘핑] 하루 타임라인(L6) · 코스피/코스닥 분리 판별(L12)', goal: '두 레슨 완료', href: '#learn/L6', altHref: '#learn/L12', altText: 'L12 장세·거래대금' },
        { k: 'sc:c-day', type: 'scene', course: 'c', id: 'c-day', min: 80, title: '[공통] 오늘 시황 판정 (국면 → 무기 → 비중 → 금지)', goal: '실전 80점 이상', href: '#c/train/scene/c-day', altHref: '#c/train/scene/c-day/practice', altText: '실전 평가' },
        { k: 'sc:c-news', type: 'scene', course: 'c', id: 'c-news', min: 80, title: '[공통] 재료 등급 · 언제 쓰나 판별', goal: '실전 80점 이상', href: '#c/train/scene/c-news', altHref: '#c/train/scene/c-news/practice', altText: '실전 평가' },
        { k: 'sc:c-event', type: 'scene', course: 'c', id: 'c-event', min: 80, title: '[공통] 큰 이벤트 달력 보고 대응 고르기', goal: '실전 80점 이상', href: '#c/train/scene/c-event', altHref: '#c/train/scene/c-event/practice', altText: '실전 평가' },
      ],
    },
    {
      id: 'st4', no: 4, title: '호가창 판독 · 허수 구별 · 3-Strike 탈출', tag: '⚡ 스캘핑 · 방어와 탈출',
      why: '진입보다 탈출이 먼저입니다. 허수벽을 걸러내고 3-Strike(시가·프로그램·체결)로 기계적 탈출을 익힙니다.',
      items: [
        { k: 'l:L3', type: 'lesson', id: 'L3', title: '[스캘핑] 호가창 · 체결창 · 프로그램 판독 (L3)', goal: '레슨 완료', href: '#learn/L3' },
        { k: 'sim:judge', type: 'sim', id: 'judge', min: 80, title: '[스캘핑] 허수 · 진성 판별 훈련', goal: '실전 80점 이상', href: '#train/judge/guide', altHref: '#train/judge/practice', altText: '실전 연습' },
        { k: 'sim:strike', type: 'sim', id: 'strike', min: 80, title: '[스캘핑] 3-Strike 탈출 (지수 윗꼬리 · 15:10 청산)', goal: '실전 80점 이상', href: '#train/strike/guide', altHref: '#train/strike/practice', altText: '실전 연습' },
        { k: 'sim:tempt', type: 'sim', id: 'tempt', min: 80, title: '[스캘핑] 유혹 견디기 (선취매 · FOMO · 보험혼합 금지)', goal: '실전 80점 이상', href: '#train/tempt/guide', altHref: '#train/tempt/practice', altText: '실전 연습' },
      ],
    },
    {
      id: 'st5', no: 5, title: '스캘핑 주력 기법 — 짝꿍 · 돌파 · 눌림 재돌파', tag: '⚡ 스캘핑 · 오전 주력',
      why: '오전 골든타임(09:03~10:30)에 가장 빈번하고 손익비가 뛰어난 3대 핵심 주력 기법을 마스터합니다.',
      items: [
        { k: 'lm:L7+L8', type: 'lessonMulti', ids: ['L7', 'L8'], title: '[스캘핑] 짝꿍매매(L7) · 돌파매매(L8) 이론', goal: '두 레슨 완료', href: '#learn/L7', altHref: '#learn/L8', altText: 'L8 돌파' },
        { k: 'sim:pair', type: 'sim', id: 'pair', min: 80, title: '[스캘핑] 짝꿍매매 (1등주 잠김 → 2등주)', goal: '실전 80점 이상', href: '#train/pair/guide', altHref: '#train/pair/practice', altText: '실전 연습' },
        { k: 'sim:breakout', type: 'sim', id: 'breakout', min: 80, title: '[스캘핑] 돌파매매 (라운드피겨 · 시가지지 선제돌파)', goal: '실전 80점 이상', href: '#train/breakout/guide', altHref: '#train/breakout/practice', altText: '실전 연습' },
        { k: 'sim:rebreak', type: 'sim', id: 'rebreak', min: 80, title: '[스캘핑] 재돌파 · 호가창 눌림목 (물타기 금지)', goal: '실전 80점 이상', href: '#train/rebreak/guide', altHref: '#train/rebreak/practice', altText: '실전 연습' },
      ],
    },
    {
      id: 'st6', no: 6, title: '스캘핑 확장 — 상따 · 시가 베팅 · 종가 · NXT', tag: '⚡ 스캘핑 · 전 구간',
      why: '장전 NXT 프리마켓, 개장 시가 베팅, 10시 전 첫 상따, 15~17시 종가 베팅까지 하루 전 구간을 커버합니다.',
      items: [
        { k: 'lm:L9+L11', type: 'lessonMulti', ids: ['L9', 'L11'], title: '[스캘핑] 상따(L9) · 종가·시가 베팅(L11) 이론', goal: '두 레슨 완료', href: '#learn/L9', altHref: '#learn/L11', altText: 'L11 종가·시가' },
        { k: 'sim:sangtta', type: 'sim', id: 'sangtta', min: 80, title: '[스캘핑] 상따 매매 (오전 10시 전 1등주 첫 상한가)', goal: '실전 80점 이상', href: '#train/sangtta/guide', altHref: '#train/sangtta/practice', altText: '실전 연습' },
        { k: 'sim:openbet', type: 'sim', id: 'openbet', min: 80, title: '[스캘핑] 시가 베팅 (프리마켓 허수 갭 · 신규주)', goal: '실전 80점 이상', href: '#train/openbet/guide', altHref: '#train/openbet/practice', altText: '실전 연습' },
        { k: 'sim:jongga', type: 'sim', id: 'jongga', min: 80, title: '[스캘핑] 종가 베팅 (17시 NXT · 08시 거시 반전 청산)', goal: '실전 80점 이상', href: '#train/jongga/guide', altHref: '#train/jongga/practice', altText: '실전 연습' },
      ],
    },
    {
      id: 'st7', no: 7, title: '스캘핑 상급 — VI · 대장 체인지 · 낙주 매매', tag: '⚡ 스캘핑 · 변동성',
      why: '급락 패닉장과 VI 변동성, 1·2등주 역전 순간까지 흔들리지 않고 대응하는 최상급 스킬을 완성합니다.',
      items: [
        { k: 'lm:L10+L15', type: 'lessonMulti', ids: ['L10', 'L15'], title: '[스캘핑] 낙주 매매(L10) · 복기 로드맵(L15) 이론', goal: '두 레슨 완료', href: '#learn/L10', altHref: '#learn/L15', altText: 'L15 복기' },
        { k: 'sim:vi', type: 'sim', id: 'vi', min: 80, title: '[스캘핑] VI 대응 (개장 직후 동적 VI · 해제 대응)', goal: '실전 80점 이상', href: '#train/vi/guide', altHref: '#train/vi/practice', altText: '실전 연습' },
        { k: 'sim:leader', type: 'sim', id: 'leader', min: 80, title: '[스캘핑] 대장 체인지 (2등주 역전 상한가 대응)', goal: '실전 80점 이상', href: '#train/leader/guide', altHref: '#train/leader/practice', altText: '실전 연습' },
        { k: 'sim:nakju', type: 'sim', id: 'nakju', min: 80, title: '[스캘핑] 낙주 매매 (형님주 바닥 · 가짜 바닥 구별)', goal: '실전 80점 이상', href: '#train/nakju/guide', altHref: '#train/nakju/practice', altText: '실전 연습' },
      ],
    },
    {
      id: 'st8', no: 8, title: '대형주 추세추종 — 국면 · 주도주 · JH ZONE · 청산', tag: '📈 대형주 추세',
      why: '코스피 대형주 쏠림장에서도 흔들리지 않도록 지수 국면·주도주 선별·분봉 타점·청산 브레이크를 익힙니다.',
      items: [
        { k: 'sc:t-regime', type: 'scene', course: 't', id: 't-regime', min: 80, title: '[대형주 추세] 지수 국면 판정 (공격·경계·방어·관망)', goal: '실전 80점 이상', href: '#t/train/scene/t-regime', altHref: '#t/train/scene/t-regime/practice', altText: '실전 평가' },
        { k: 'sc:t-leader', type: 'scene', course: 't', id: 't-leader', min: 80, title: '[대형주 추세] 주도주 고르기 (거래대금·시총·수급)', goal: '실전 80점 이상', href: '#t/train/scene/t-leader', altHref: '#t/train/scene/t-leader/practice', altText: '실전 평가' },
        { k: 'sc:t-zone', type: 'scene', course: 't', id: 't-zone', min: 80, title: '[대형주 추세] JH ZONE 타점 (15분봉 · 3분봉)', goal: '실전 80점 이상', href: '#t/train/scene/t-zone', altHref: '#t/train/scene/t-zone/practice', altText: '실전 평가' },
        { k: 'sc:t-exit', type: 'scene', course: 't', id: 't-exit', min: 80, title: '[대형주 추세] 청산 · 손절 · 수급 이탈 판단', goal: '실전 80점 이상', href: '#t/train/scene/t-exit', altHref: '#t/train/scene/t-exit/practice', altText: '실전 평가' },
      ],
    },
    {
      id: 'st_l1', no: 9, title: '리노 ① — 지수 기준봉 · 스마트머니 · 스윙 ABCD', tag: '🎯 리노 · 일봉·스윙',
      why: '스캘핑과 다른 관점(지수 안에 섹터, 섹터 안에 종목 · 본진은 스윙)을 따로 익힙니다. 차트 문제는 과거 실제 시세(종목·날짜 가림)입니다.',
      items: [
        { k: 'lm:R1+R2', type: 'lessonMulti', ids: ['R1', 'R2'], store: 'l-lessons', base: '#l/', title: '[리노] 3대 철학(R1) · 차트·HTS 연결(R2)', goal: '두 레슨 완료', href: '#l/learn/R1', altHref: '#l/learn/R2', altText: 'R2 차트 세팅' },
        { k: 'l:R3', type: 'lesson', id: 'R3', store: 'l-lessons', base: '#l/', title: '[리노] 지수 기준봉 · 120선 · 디커플링 (R3)', goal: '레슨 완료', href: '#l/learn/R3' },
        { k: 'sc:l-regime', type: 'scene', course: 'l', id: 'l-regime', min: 80, title: '[리노] 지수 위치 보고 오늘 비중 정하기', goal: '실전 80점 이상', href: '#l/train/scene/l-regime', altHref: '#l/train/scene/l-regime/practice', altText: '실전 평가' },
        { k: 'lm:R4+R5', type: 'lessonMulti', ids: ['R4', 'R5'], store: 'l-lessons', base: '#l/', title: '[리노] 스마트머니 2패턴(R4) · 거래량 1~3일차(R5)', goal: '두 레슨 완료', href: '#l/learn/R4', altHref: '#l/learn/R5', altText: 'R5 거래량' },
        { k: 'sc:l-smart', type: 'scene', course: 'l', id: 'l-smart', min: 80, title: '[리노] 스마트머니 2패턴 · 주도주 소멸', goal: '실전 80점 이상', href: '#l/train/scene/l-smart', altHref: '#l/train/scene/l-smart/practice', altText: '실전 평가' },
        { k: 'sc:l-vol3', type: 'scene', course: 'l', id: 'l-vol3', min: 80, title: '[리노] 거래량 폭발 1~3일차 · 상한가 이탈', goal: '실전 80점 이상', href: '#l/train/scene/l-vol3', altHref: '#l/train/scene/l-vol3/practice', altText: '실전 평가' },
        { k: 'l:R6', type: 'lesson', id: 'R6', store: 'l-lessons', base: '#l/', title: '[리노] 스윙 ABCD · 20일선 기울기 (R6)', goal: '레슨 완료', href: '#l/learn/R6' },
        { k: 'sc:l-abcd', type: 'scene', course: 'l', id: 'l-abcd', min: 80, title: '[리노] ABCD 구간 · D+2 · 20일선 턴', goal: '실전 80점 이상', href: '#l/train/scene/l-abcd', altHref: '#l/train/scene/l-abcd/practice', altText: '실전 평가' },
      ],
    },
    {
      id: 'st_l2', no: 10, title: '리노 ② — 호가 비율 · 관성 단타 · 종가·시초가 · 분할', tag: '🎯 리노 · 실전 대응',
      why: '호가 비율은 호가창 배치대로 매도 : 매수 순서로 씁니다(왼쪽 매도 · 오른쪽 매수). 하락 중 낙주는 매매하지 않습니다.',
      items: [
        { k: 'lm:R7+R8', type: 'lessonMulti', ids: ['R7', 'R8'], store: 'l-lessons', base: '#l/', title: '[리노] 호가창 비율(R7) · 관성·전고점(R8)', goal: '두 레슨 완료', href: '#l/learn/R7', altHref: '#l/learn/R8', altText: 'R8 관성' },
        { k: 'sim:l-book', type: 'sim', id: 'l-book', min: 80, title: '[리노] 호가창 비율과 전환점', goal: '실전 80점 이상', href: '#l/train/l-book/guide', altHref: '#l/train/l-book/practice', altText: '실전 연습' },
        { k: 'sim:l-inertia', type: 'sim', id: 'l-inertia', min: 80, title: '[리노] 관성 · 털기 · 하락 중 함정', goal: '실전 80점 이상', href: '#l/train/l-inertia/guide', altHref: '#l/train/l-inertia/practice', altText: '실전 연습' },
        { k: 'sim:l-high', type: 'sim', id: 'l-high', min: 80, title: '[리노] 전고점 — 보유자 매도 vs 돌파', goal: '실전 80점 이상', href: '#l/train/l-high/guide', altHref: '#l/train/l-high/practice', altText: '실전 연습' },
        { k: 'lm:R9+R10', type: 'lessonMulti', ids: ['R9', 'R10'], store: 'l-lessons', base: '#l/', title: '[리노] 종가베팅 30~50%(R9) · 시가갭·디커플링(R10)', goal: '두 레슨 완료', href: '#l/learn/R9', altHref: '#l/learn/R10', altText: 'R10 시가갭' },
        { k: 'sim:l-jongga', type: 'sim', id: 'l-jongga', min: 80, title: '[리노] 종가베팅 다음 날 리듬', goal: '실전 80점 이상', href: '#l/train/l-jongga/guide', altHref: '#l/train/l-jongga/practice', altText: '실전 연습' },
        { k: 'sim:l-gap', type: 'sim', id: 'l-gap', min: 80, title: '[리노] 가는 갭 · 죽는 갭 · 디커플링', goal: '실전 80점 이상', href: '#l/train/l-gap/guide', altHref: '#l/train/l-gap/practice', altText: '실전 연습' },
        { k: 'sim:l-leader', type: 'sim', id: 'l-leader', min: 80, title: '[리노] 같은 섹터 새 대장 출현', goal: '실전 80점 이상', href: '#l/train/l-leader/guide', altHref: '#l/train/l-leader/practice', altText: '실전 연습' },
        { k: 'lm:R11+R12', type: 'lessonMulti', ids: ['R11', 'R12'], store: 'l-lessons', base: '#l/', title: '[리노] 분할·리스크(R11) · 장세 매트릭스(R12)', goal: '두 레슨 완료', href: '#l/learn/R11', altHref: '#l/learn/R12', altText: 'R12 종합' },
        { k: 'sc:l-split', type: 'scene', course: 'l', id: 'l-split', min: 80, title: '[리노] 분할매매 · 리스크 관리', goal: '실전 80점 이상', href: '#l/train/scene/l-split', altHref: '#l/train/scene/l-split/practice', altText: '실전 평가' },
        { k: 'sc:l-matrix', type: 'scene', course: 'l', id: 'l-matrix', min: 80, title: '[리노] 장세 매트릭스 — 섞어 풀기', goal: '실전 80점 이상', href: '#l/train/scene/l-matrix', altHref: '#l/train/scene/l-matrix/practice', altText: '실전 평가' },
      ],
    },
    {
      id: 'st9', no: 11, title: '최종 졸업 — 하루 실전 풀코스 (1·2·3단계)', tag: '🏆 전 과정 통합',
      why: '전날 DB → 08:30 장세 → 09:05 풍향계 → 골든타임(기법 미표기) → 종가 → O/X 복기까지 하루 전체를 완주합니다.',
      items: [
        { k: 'l:L16', type: 'lesson', id: 'L16', title: '[스캘핑] 절대 금지 10계명 & 체크리스트 (L16)', goal: '레슨 완료', href: '#learn/L16' },
        { k: 'day:1', type: 'day', lv: 1, min: 0, title: '[하루 실전] 1단계 (가이드 모드) 완주', goal: '1회 이상 완료', href: '#train/day' },
        { k: 'day:2', type: 'day', lv: 2, min: 70, title: '[하루 실전] 2단계 (힌트 모드) 통과', goal: '70점 이상', href: '#train/day' },
        { k: 'day:3', type: 'day', lv: 3, min: 75, title: '[하루 실전] 3단계 (실전 · 20초 타이머) 졸업', goal: '75점 이상', href: '#train/day' },
        { k: 'lday:1', type: 'day', course: 'l', lv: 1, min: 0, title: '[리노 하루] 1단계 (가이드) 완주', goal: '1회 이상 완료', href: '#l/train/day' },
        { k: 'lday:3', type: 'day', course: 'l', lv: 3, min: 75, title: '[리노 하루] 3단계 (실전) 졸업', goal: '75점 이상', href: '#l/train/day' },
      ],
    },
  ];

  function evalItem(it) {
    const lessons = MT.store.get(it.store || 'lessons', {});
    if (it.type === 'lesson') {
      const ok = !!lessons[it.id];
      return { done: ok, status: ok ? '완료' : '미완료', nextHref: it.href };
    }
    if (it.type === 'lessonMulti') {
      const doneCnt = it.ids.filter((id) => !!lessons[id]).length;
      const ok = doneCnt === it.ids.length;
      const firstTodo = it.ids.find((id) => !lessons[id]) || it.ids[0];
      return { done: ok, status: ok ? '모두 완료' : doneCnt + ' / ' + it.ids.length + ' 완료', nextHref: (it.base || '#') + 'learn/' + firstTodo };
    }
    if (it.type === 'hts') {
      // 둘러보기를 끝내면 htsTour는 0으로 돌아가고 htsTourDone이 남는다 (js/hts/hts-view.js)
      const hr = MT.store.get('hts', []), tour = MT.store.get('htsTour', 0), tourDone = !!MT.store.get('htsTourDone', false);
      const ok = hr.length > 0 || tourDone;
      return { done: ok, status: hr.length ? '과제 ' + hr.length + '회 (최고 ' + Math.max(...hr.map((x) => x.score)) + '점)' : tourDone ? '둘러보기 완료' : tour ? '둘러보기 ' + (tour + 1) + '단계' : '미완료', nextHref: tourDone ? it.altHref : it.href };
    }
    if (it.type === 'pad') {
      const pr = MT.store.get('pad', []);
      const best = pr.length ? Math.max(...pr.map((x) => x.score)) : null;
      const ok = best != null && best >= it.min;
      return { done: ok, status: best != null ? '최고 ' + best + '점' : '미완료', nextHref: best == null ? it.href : it.altHref };
    }
    if (it.type === 'scene') {
      const key = it.course ? it.course + '-scene' : 'scene';
      const list = (MT.store.get(key, []) || []).filter((x) => x.id === it.id);
      const best = list.length ? Math.max(...list.map((x) => x.score)) : null;
      const ok = best != null && best >= it.min;
      return { done: ok, status: best != null ? '최고 ' + best + '점' : '미완료', nextHref: best == null ? it.href : it.altHref };
    }
    if (it.type === 'sim') {
      // 통과 기준은 '실전' 점수: 안내대로 따라 하는 가이드 점수는 세지 않음 (mode 없는 예전 기록은 실전으로)
      const all = (MT.store.get('results', []) || []).filter((x) => x.id === it.id);
      const res = all.filter((x) => x.mode !== 'guide');
      const best = res.length ? Math.max(...res.map((x) => x.score)) : null;
      const ok = best != null && best >= it.min;
      return { done: ok, status: best != null ? '실전 최고 ' + best + '점 (' + res.length + '회)' : all.length ? '가이드만 함 — 실전 미완료' : '미완료', nextHref: all.length ? it.altHref : it.href };
    }
    if (it.type === 'day') {
      const dg = it.course === 'l' ? (MT.leenoDay && MT.leenoDay.load ? MT.leenoDay.load() : MT.store.get('l-day-run', { days: [] })) : MT.day && MT.day.load ? MT.day.load() : MT.store.get('day-run', { days: [] });
      const runs = (dg.days || []).filter((d) => d.lv === it.lv); // 기록은 복기까지 마친 날만 남는다 (10시 조기 퇴근·HTS 끄기도 원칙대로 끝낸 완주, 도중 중단은 기록 안 됨)
      const best = runs.length ? Math.max(...runs.map((d) => (d.parts && d.parts.sum) || 0)) : null;
      const ok = best != null && best >= it.min;
      return { done: ok, status: best != null ? '최고 ' + best + '점 (' + runs.length + '회)' : '미완료', nextHref: it.href };
    }
    return { done: false, status: '미완료', nextHref: it.href };
  }

  function summary() {
    let total = 0, done = 0, currentStage = null, nextItem = null;
    const stages = STAGES.map((st) => {
      const items = st.items.map((it) => {
        const ev = evalItem(it);
        total++;
        if (ev.done) done++;
        if (!ev.done && !nextItem) { nextItem = { stage: st, item: it, ev: ev }; currentStage = st.id; }
        return { item: it, ev: ev };
      });
      const stDone = items.filter((x) => x.ev.done).length;
      return { stage: st, items: items, done: stDone, total: items.length, pct: Math.round(stDone / items.length * 100), complete: stDone === items.length };
    });
    const pct = total ? Math.round(done / total * 100) : 0;
    const rank = pct >= 100 ? '🏆 마스터 트레이더' : pct >= 75 ? '🔥 실전 상급자' : pct >= 50 ? '⚡ 실전 중급자' : pct >= 25 ? '🧭 기본기 완성 중' : '🌱 입문 트레이더';
    return { stages: stages, total: total, done: done, pct: pct, rank: rank, currentStage: currentStage, nextItem: nextItem };
  }

  function isActive() { return !!MT.store.get('curActive', false); }
  function start(itemKey) {
    MT.store.set('curActive', true);
    if (itemKey) MT.store.set('curLastKey', itemKey);
  }
  function stop() {
    MT.store.set('curActive', false);
    const old = typeof document !== 'undefined' && document.getElementById('cur-ribbon');
    if (old) old.remove();
  }
  // 진도는 각 훈련 기록으로 계산하므로 0%로 되돌리려면 그 기록을 지운다. 과정별 복습(srs) 기록과 예전 BK 과정 기록(b-*)은 대상이 아니라 남긴다.
  const RESET_KEYS = ['lessons', 'lessonAt', 'results', 'c-scene', 't-scene', 'h-scene', 'pad', 'hts', 'htsTour', 'htsTourDone', 'day-run', 'day-draft', 'l-lessons', 'l-lessonAt', 'l-scene', 'l-day-run', 'curLastKey', 'curActive'];
  function reset() {
    RESET_KEYS.forEach((k) => MT.store.remove(k));
    const old = typeof document !== 'undefined' && document.getElementById('cur-ribbon');
    if (old) old.remove();
  }
  function findItem(k) {
    for (const st of STAGES) {
      const it = st.items.find((x) => x.k === k);
      if (it) return { stage: st, item: it };
    }
    return null;
  }

  function renderRibbon() {
    if (typeof document === 'undefined') return;
    const viewEl = document.getElementById('view');
    if (!viewEl || !viewEl.parentNode) return;
    const old = document.getElementById('cur-ribbon');
    const hash = (location.hash || '#home').replace(/^#/, '');
    // 커리큘럼 홈 자체에서는 히어로 카드가 있으므로 상단 리본 생략
    if (!isActive() || hash === 'curriculum') { if (old) old.remove(); return; }
    const sum = summary();
    const lastKey = MT.store.get('curLastKey', '');
    const curRef = findItem(lastKey);
    const curEv = curRef ? evalItem(curRef.item) : null;
    const curDone = !!(curEv && curEv.done);
    const label = curRef ? (curRef.stage.no + '단계 · ' + curRef.item.title) : (sum.nextItem ? sum.nextItem.stage.no + '단계 · ' + sum.nextItem.item.title : '전체 마스터 완료!');
    const nextHref = sum.nextItem ? sum.nextItem.ev.nextHref : '#train/day';
    const nextKey = sum.nextItem ? sum.nextItem.item.k : '';

    const bar = h('div', { id: 'cur-ribbon', class: 'cur-ribbon' + (curDone ? ' done' : ''), role: 'region', 'aria-label': '커리큘럼 진행 상태' }, [
      h('div', { class: 'cur-rb-l' }, [
        h('span', { class: 'cur-rb-badge' }, ['🎓 커리큘럼']),
        h('b', { class: 'cur-rb-now' }, [label]),
        curDone ? h('span', { class: 'cur-rb-ok' }, ['✓ 완료!']) : null,
      ].filter(Boolean)),
      h('div', { class: 'cur-rb-m' }, [
        h('div', { class: 'cur-rb-bar' }, [h('i', { style: 'width:' + sum.pct + '%' })]),
        h('span', { class: 'cur-rb-pct' }, [sum.pct + '% (' + sum.done + '/' + sum.total + ')']),
      ]),
      h('div', { class: 'cur-rb-r' }, [
        curDone && sum.nextItem ? h('a', { class: 'btn small cur-rb-next', href: nextHref, onclick: (e) => { e.preventDefault(); goTo(nextHref, nextKey); } }, ['다음 미션 ▶']) : null,
        h('a', { class: 'btn small ghost', href: '#curriculum' }, ['🎓 커리큘럼 홈']),
        h('button', { type: 'button', class: 'cur-rb-x', title: '커리큘럼 모드 종료', 'aria-label': '커리큘럼 모드 종료', onclick: stop }, ['✕']),
      ].filter(Boolean)),
    ]);
    if (old) old.replaceWith(bar);
    else viewEl.parentNode.insertBefore(bar, viewEl);
  }

  function goTo(href, key) {
    if (key) start(key);
    if (typeof location !== 'undefined' && location.hash === href) {
      if (MT.routeAgain) MT.routeAgain();
      else if (typeof window !== 'undefined') window.dispatchEvent(new HashChangeEvent('hashchange'));
      return false;
    }
    if (typeof location !== 'undefined') location.hash = href;
    return false;
  }

  // 지금 주소가 그 미션의 화면인지 (가이드·실전·변형 꼬리는 떼고 비교). 주소를 모르면(시험) 맞는 것으로 본다
  const baseOf = (u) => String(u || '').replace(/^#/, '').replace(/\/(guide|practice)(\/.*)?$/, '');
  function onMissionScreen(it, hash) {
    if (hash == null) return true;
    const cur = baseOf(hash);
    const cands = [it.href, it.altHref].concat(it.ids ? it.ids.map((id) => (it.base || '#') + 'learn/' + id) : []).filter(Boolean).map(baseOf);
    return cands.some((c) => cur === c || cur.indexOf(c + '/') === 0);
  }

  // 레슨·훈련·실전 완료 화면에 자동 삽입되는 커리큘럼 연속 진행 카드
  function nextCard() {
    if (!isActive()) return null;
    const sum = summary();
    const lastKey = MT.store.get('curLastKey', '');
    const curRef = findItem(lastKey);
    // 커리큘럼을 켠 채 메뉴에서 다른 레슨·훈련을 끝낸 경우: 엉뚱한 미션 카드를 띄우지 않음 (리본은 그대로 보임)
    if (curRef && !onMissionScreen(curRef.item, typeof location !== 'undefined' ? location.hash : null)) return null;
    const curEv = curRef ? evalItem(curRef.item) : null;
    const curDone = !!(curEv && curEv.done);

    if (curDone && sum.nextItem) {
      const nh = sum.nextItem.ev.nextHref;
      const nk = sum.nextItem.item.k;
      return h('div', { class: 'cur-end-card done' }, [
        h('div', { class: 'cur-end-t' }, [
          h('span', { class: 'cur-rb-ok' }, ['✓ 미션 통과']),
          h('b', null, [curRef.stage.no + '단계 · ' + curRef.item.title + ' 완료! (전체 ' + sum.pct + '%)']),
        ]),
        h('p', { class: 'muted small' }, ['다음 커리큘럼: ' + sum.nextItem.stage.no + '단계 · ' + sum.nextItem.item.title + ' (' + sum.nextItem.item.goal + ')']),
        h('div', { class: 'c-btns' }, [
          h('a', { class: 'btn big cur-rb-next', href: nh, onclick: (e) => { e.preventDefault(); goTo(nh, nk); } }, ['▶ 다음 커리큘럼으로 바로 가기']),
          h('a', { class: 'btn ghost', href: '#curriculum' }, ['🎓 커리큘럼 전체 보기']),
        ]),
      ]);
    }
    if (curDone && !sum.nextItem) {
      return h('div', { class: 'cur-end-card done' }, [
        h('div', { class: 'cur-end-t' }, [h('span', { class: 'cur-rb-ok' }, ['🏆 100% 마스터']), h('b', null, ['전 과정 ' + STAGES.length + '단계 ' + sum.total + '미션을 모두 졸업했습니다!'])]),
        h('div', { class: 'c-btns' }, [h('a', { class: 'btn big', href: '#curriculum' }, ['🎓 커리큘럼 졸업장 보기'])]),
      ]);
    }
    if (curRef && !curDone) {
      const isMulti = curRef.item.type === 'lessonMulti';
      // 가이드만 마쳤거나 실전 미통과 시: lessonMulti는 남은 레슨으로, 그 외 altHref가 있으면 반드시 실전 평가(altHref)로!
      const goHref = isMulti ? curEv.nextHref : (curRef.item.altHref || curEv.nextHref || curRef.item.href);
      const btnText = isMulti ? '▶ 이어서 남은 레슨으로' : (curRef.item.altHref ? '▶ 바로 실전 평가 도전 (' + curRef.item.goal + ')' : '▶ 미션 다시 도전');
      return h('div', { class: 'cur-end-card' }, [
        h('div', { class: 'cur-end-t' }, [
          h('span', { class: 'cur-rb-badge' }, ['🎓 커리큘럼 진행 중']),
          h('b', null, [isMulti ? '남은 레슨까지 마치면 다음 단계로 넘어갑니다' : '실전 통과 기준(' + curRef.item.goal + ')을 채우면 다음 단계로 넘어갑니다']),
        ]),
        h('div', { class: 'c-btns' }, [
          h('a', { class: 'btn big', href: goHref, onclick: (e) => { e.preventDefault(); goTo(goHref, curRef.item.k); } }, [btnText]),
          h('a', { class: 'btn ghost', href: '#curriculum' }, ['🎓 커리큘럼 홈']),
        ]),
      ]);
    }
    return null;
  }

  function view(rootEl) {
    const sum = summary();
    const hero = h('section', { class: 'cur-hero' }, [
      h('div', { class: 'cur-hero-top' }, [
        h('div', null, [
          h('span', { class: 'cur-rank' }, [sum.rank]),
          h('h1', null, ['마스터 커리큘럼']),
          h('p', { class: 'muted' }, ['🖥 HTS 세팅 · 🧭 공통 · ⚡ 스캘핑 · 📈 대형주 추세 · 🎯 리노 5개 과정을 과정 구분 없이 학습 순서대로 한 번에 익힙니다.']),
        ]),
        h('div', { class: 'cur-pct-box' }, [
          h('b', { class: 'cur-pct' }, [sum.pct + '%']),
          h('small', null, [sum.done + ' / ' + sum.total + ' 미션 완료']),
        ]),
      ]),
      h('div', { class: 'cur-bar', role: 'progressbar', 'aria-valuenow': String(sum.pct), 'aria-valuemin': '0', 'aria-valuemax': '100' }, [
        h('i', { style: 'width:' + sum.pct + '%' }),
      ]),
      sum.nextItem ? h('div', { class: 'cur-next' }, [
        h('div', { class: 'cur-next-info' }, [
          h('span', { class: 'cur-next-l' }, [(sum.done > 0 ? '멈춘 지점 이어하기 · ' : '지금 시작할 차례 · ') + sum.nextItem.stage.no + '단계 ' + sum.nextItem.stage.title]),
          h('b', null, [sum.nextItem.item.title]),
          h('small', { class: 'muted' }, ['통과 기준: ' + sum.nextItem.item.goal + ' · 현재: ' + sum.nextItem.ev.status]),
        ]),
        h('div', { class: 'cur-next-acts' }, [
          h('a', { class: 'btn big', href: sum.nextItem.ev.nextHref, onclick: () => start(sum.nextItem.item.k) }, [sum.done > 0 ? '▶ 멈춘 지점부터 이어하기' : '▶ 1단계부터 시작하기']),
          sum.done > 0 ? h('button', { type: 'button', class: 'btn small ghost cur-reset', onclick: (e) => {
            const b = e.currentTarget;
            if (!b.dataset.arm) { b.dataset.arm = '1'; b.textContent = '한 번 더 누르면 레슨·훈련·하루 실전 기록을 지우고 0%로 (되돌릴 수 없음)'; setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.textContent = '↺ 처음부터 다시'; } }, 5000); return; }
            reset(); view(rootEl);
          } }, ['↺ 처음부터 다시']) : null,
        ].filter(Boolean)),
      ]) : h('div', { class: 'cur-next done' }, [
        h('div', { class: 'cur-next-info' }, [
          h('span', { class: 'cur-next-l' }, ['🏆 전체 ' + STAGES.length + '단계 마스터 완료!']),
          h('b', null, ['모든 커리큘럼을 통과했습니다. 매일 하루 실전 3단계로 감각을 유지하거나 처음부터 다시 복습하세요.']),
        ]),
        h('div', { class: 'cur-next-acts' }, [
          h('a', { class: 'btn big', href: '#train/day', onclick: () => start('day:3') }, ['▶ 하루 실전 3단계']),
          h('button', { type: 'button', class: 'btn small ghost cur-reset', onclick: (e) => {
            const b = e.currentTarget;
            if (!b.dataset.arm) { b.dataset.arm = '1'; b.textContent = '한 번 더 누르면 레슨·훈련·하루 실전 기록을 지우고 0%로 (되돌릴 수 없음)'; setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.textContent = '↺ 처음부터 다시'; } }, 5000); return; }
            reset(); view(rootEl);
          } }, ['↺ 처음부터 다시']),
        ]),
      ]),
    ]);

    const list = h('div', { class: 'cur-stages' }, sum.stages.map((s) => {
      const isNow = sum.currentStage === s.stage.id;
      const cls = 'cur-stage' + (s.complete ? ' complete' : isNow ? ' now' : '');
      const det = h('details', { class: cls, open: isNow || (!sum.currentStage && s.stage.no === STAGES.length) }, [
        h('summary', { class: 'cur-st-h' }, [
          h('span', { class: 'cur-st-no' }, [s.complete ? '✓' : String(s.stage.no)]),
          h('div', { class: 'cur-st-t' }, [
            h('div', { class: 'cur-st-row' }, [
              h('b', null, [s.stage.no + '단계 · ' + s.stage.title]),
              h('span', { class: 'cur-st-tag' }, [s.stage.tag]),
              h('span', { class: 'cur-st-prog' }, [s.done + '/' + s.total + ' (' + s.pct + '%)']),
            ]),
            h('p', { class: 'cur-st-why' }, [s.stage.why]),
          ]),
        ]),
        h('ul', { class: 'cur-items' }, s.items.map(({ item, ev }) => {
          const isTarget = sum.nextItem && sum.nextItem.item.k === item.k;
          return h('li', { class: 'cur-item' + (ev.done ? ' done' : '') + (isTarget ? ' target' : '') }, [
            h('span', { class: 'cur-ck', 'aria-hidden': 'true' }, [ev.done ? '✓' : isTarget ? '▶' : '○']),
            h('div', { class: 'cur-it-b' }, [
              h('b', null, [item.title]),
              h('div', { class: 'cur-it-m' }, [
                h('span', { class: 'cur-goal' }, ['기준: ' + item.goal]),
                h('span', { class: 'cur-stat' + (ev.done ? ' ok' : '') }, [ev.status]),
              ]),
            ]),
            h('div', { class: 'cur-it-acts' }, [
              ...(item.type === 'lessonMulti' ? item.ids.map((id) => (() => { const fin = !!MT.store.get(item.store || 'lessons', {})[id]; return h('a', { class: 'btn small' + (ev.done || fin ? ' ghost' : ''), href: (item.base || '#') + 'learn/' + id, onclick: () => start(item.k), 'aria-label': id + (fin ? ' 완료' : ' 미완료') }, [(fin ? '✓ ' : '') + id]); })()) : [
              h('a', { class: 'btn small' + (ev.done ? ' ghost' : ''), href: item.href, onclick: () => start(item.k) }, [item.altHref ? '가이드' : (ev.done ? '복습' : '시작')])]),
              item.altHref && item.type !== 'lessonMulti' ? h('a', { class: 'btn small ' + (ev.done ? 'ghost' : 'alt'), href: item.altHref, onclick: () => start(item.k) }, [item.altText || '실전']) : null,
            ].filter(Boolean)),
          ]);
        })),
      ]);
      return det;
    }));

    rootEl.replaceChildren(); // 처음부터 다시 뒤 다시 그릴 때 겹치지 않게
    MT.put(rootEl, hero, list);
  }

  MT.curriculum = { STAGES: STAGES, RESET_KEYS: RESET_KEYS, onMissionScreen: onMissionScreen, evalItem: evalItem, summary: summary, isActive: isActive, start: start, stop: stop, reset: reset, renderRibbon: renderRibbon, nextCard: nextCard, view: view };
})(typeof window !== 'undefined' ? window : globalThis);
