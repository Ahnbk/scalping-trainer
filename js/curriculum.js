/* 전 과정 통합 마스터 커리큘럼 진행 모드 (#curriculum), v24 배우기 중심:
   단계마다 items = 배우기(레슨, 진도율 기준 12단계 28장), drills = 나중에 해 볼 훈련(잠금 없음, tier core·grad·opt 41개).
   레슨과 같은 내용을 되풀이하던 훈련 9개(hts·pad·h-sit·c-sort·c-money·c-check·c-news·c-event·l-matrix)는 커리큘럼에서 빼고 훈련 탭에만 둔다. */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);

  const STAGES = [
    {
      id: 'st1', no: 1, title: 'HTS 환경 세팅 & 훈련 화면 읽기', tag: '🖥 HTS · 화면 읽기',
      why: '실제 화면 그림에 번호표를 따라 호가창·차트·창 배치를 읽습니다. 손동작 연습은 훈련 탭에서 언제든 할 수 있습니다.',
      items: [
        { k: 'lm:L0+L5', type: 'lessonMulti', ids: ['L0', 'L5'], title: '[스캘핑] 훈련 화면 읽기(L0) · HTS 배치 정리(L5)', goal: '두 레슨 완료', href: '#learn/L0', altHref: '#learn/L5', altText: 'L5 HTS 세팅' },
      ],
      drills: [
      ],
    },
    {
      id: 'st2', no: 2, title: '생존 철학 · 절대 금기 · 계좌 솔루션', tag: '🧭 공통 · 안 잃는 법',
      why: '수익을 내기 전에 깡통을 피하는 자금관리·손절 심법·10초 체크·계좌 병목 진단을 먼저 체화합니다.',
      items: [
        { k: 'lm:L1+L13+L14', type: 'lessonMulti', ids: ['L1', 'L13', 'L14'], title: '[스캘핑] 4대 철학(L1) · 자금관리(L13) · 손절 심법(L14)', goal: '세 레슨 완료', href: '#learn/L1', altHref: '#learn/L13', altText: 'L13 자금관리' },
        { k: 'lm:C20+C21', type: 'lessonMulti', ids: ['C20', 'C21'], store: 'c-lessons', base: '#c/', title: '[공통] 여섯 방식과 내 길(C20) · 일곱 가지 공통 원칙(C21)', goal: '두 레슨 완료', href: '#c/learn/C20', altHref: '#c/learn/C21', altText: 'C21 공통 원칙' },
      ],
      drills: [
      ],
    },
    {
      id: 'st3', no: 3, title: '시황 · 코스피/코스닥 분리 판별 · 매일 DB', tag: '🧭 공통 · 장세와 종목',
      why: '코스피·코스닥 거래대금 분리 판별, 재료 등급, 전날 15:30 DB 루틴이 매일 아침 승률의 70%를 결정합니다.',
      items: [
        { k: 'lm:L2+L4', type: 'lessonMulti', ids: ['L2', 'L4'], title: '[스캘핑] 6대 정량 기준(L2) · 매일 테마 DB 루틴(L4)', goal: '두 레슨 완료', href: '#learn/L2', altHref: '#learn/L4', altText: 'L4 DB 루틴' },
        { k: 'l:C22', type: 'lesson', id: 'C22', store: 'c-lessons', base: '#c/', title: '[공통] 관심종목 2-2-2 · 조건검색 (C22)', goal: '레슨 완료', href: '#c/learn/C22' },
        { k: 'lm:L6+L12', type: 'lessonMulti', ids: ['L6', 'L12'], title: '[스캘핑] 하루 타임라인(L6) · 코스피/코스닥 분리 판별(L12)', goal: '두 레슨 완료', href: '#learn/L6', altHref: '#learn/L12', altText: 'L12 장세·거래대금' },
        { k: 'lm:C17+C18+C19', type: 'lessonMulti', ids: ['C17', 'C18', 'C19'], store: 'c-lessons', base: '#c/', title: '[공통] 재료 수명(C17) · 수급 이어 읽기(C18) · 연말 달력(C19)', goal: '세 레슨 완료', href: '#c/learn/C17', altHref: '#c/learn/C18', altText: 'C18 수급 이어 읽기' },
      ],
      drills: [
        { k: 'sc:c-day', tier: 'opt', type: 'scene', course: 'c', id: 'c-day', min: 80, title: '[공통] 오늘 시황 판정 (국면 → 무기 → 비중 → 금지)', goal: '실전 80점 이상', href: '#c/train/scene/c-day', altHref: '#c/train/scene/c-day/practice', altText: '실전 평가' },
        { k: 'sc:c-live', tier: 'opt', type: 'scene', course: 'c', id: 'c-live', min: 80, title: '[공통] 재료 수명 · 수급 흐름 · 연말 달력 판단', goal: '실전 80점 이상', href: '#c/train/scene/c-live', altHref: '#c/train/scene/c-live/practice', altText: '실전 평가' },
      ],
    },
    {
      id: 'st4', no: 4, title: '호가창 판독 · 허수 구별 · 3-Strike 탈출', tag: '⚡ 스캘핑 · 방어와 탈출',
      why: '진입보다 탈출이 먼저입니다. 허수벽을 걸러내고 3-Strike(시가·프로그램·체결)로 기계적 탈출을 익힙니다.',
      items: [
        { k: 'l:L3', type: 'lesson', id: 'L3', title: '[스캘핑] 호가창 · 체결창 · 프로그램 판독 (L3)', goal: '레슨 완료', href: '#learn/L3' },
      ],
      drills: [
        { k: 'sim:judge', tier: 'core', type: 'sim', id: 'judge', min: 80, title: '[스캘핑] 허수 · 진성 판별 훈련', goal: '실전 80점 이상', href: '#train/judge/guide', altHref: '#train/judge/practice', altText: '실전 연습' },
        { k: 'sim:strike', tier: 'core', type: 'sim', id: 'strike', min: 80, title: '[스캘핑] 3-Strike 탈출 (지수 윗꼬리 · 15:10 청산)', goal: '실전 80점 이상', href: '#train/strike/guide', altHref: '#train/strike/practice', altText: '실전 연습' },
        { k: 'sim:tempt', tier: 'core', type: 'sim', id: 'tempt', min: 80, title: '[스캘핑] 유혹 견디기 (선취매 · FOMO · 보험혼합 금지)', goal: '실전 80점 이상', href: '#train/tempt/guide', altHref: '#train/tempt/practice', altText: '실전 연습' },
      ],
    },
    {
      id: 'st5', no: 5, title: '스캘핑 주력 기법 — 짝꿍 · 돌파 · 눌림 재돌파', tag: '⚡ 스캘핑 · 오전 주력',
      why: '오전 골든타임(09:03~10:30)에 가장 빈번하고 손익비가 뛰어난 3대 핵심 주력 기법을 마스터합니다.',
      items: [
        { k: 'lm:L7+L8', type: 'lessonMulti', ids: ['L7', 'L8'], title: '[스캘핑] 짝꿍매매(L7) · 돌파매매(L8) 이론', goal: '두 레슨 완료', href: '#learn/L7', altHref: '#learn/L8', altText: 'L8 돌파' },
      ],
      drills: [
        { k: 'sim:pair', tier: 'core', type: 'sim', id: 'pair', min: 80, title: '[스캘핑] 짝꿍매매 (1등주 잠김 → 2등주)', goal: '실전 80점 이상', href: '#train/pair/guide', altHref: '#train/pair/practice', altText: '실전 연습' },
        { k: 'sim:breakout', tier: 'core', type: 'sim', id: 'breakout', min: 80, title: '[스캘핑] 돌파매매 (라운드피겨 · 시가지지 선제돌파)', goal: '실전 80점 이상', href: '#train/breakout/guide', altHref: '#train/breakout/practice', altText: '실전 연습' },
        { k: 'sim:rebreak', tier: 'opt', type: 'sim', id: 'rebreak', min: 80, title: '[스캘핑] 재돌파 · 호가창 눌림목 (물타기 금지)', goal: '실전 80점 이상', href: '#train/rebreak/guide', altHref: '#train/rebreak/practice', altText: '실전 연습' },
      ],
    },
    {
      id: 'st6', no: 6, title: '스캘핑 확장 — 상따 · 시가 베팅 · 종가 · NXT', tag: '⚡ 스캘핑 · 전 구간',
      why: '장전 NXT 프리마켓, 개장 시가 베팅, 10시 전 첫 상따, 15~17시 종가 베팅까지 하루 전 구간을 커버합니다.',
      items: [
        { k: 'lm:L9+L11', type: 'lessonMulti', ids: ['L9', 'L11'], title: '[스캘핑] 상따(L9) · 종가·시가 베팅(L11) 이론', goal: '두 레슨 완료', href: '#learn/L9', altHref: '#learn/L11', altText: 'L11 종가·시가' },
        { k: 'lm:L11f+L11g+L11h+L11i', type: 'lessonMulti', ids: ['L11f', 'L11g', 'L11h', 'L11i'], title: '[스캘핑] 시가 베팅 정석 ①~④ (후보 · 갭과 장전 판독 · 사는 자리와 10분 규칙 · 점검표)', goal: '네 레슨 완료', href: '#learn/L11f', altHref: '#learn/L11h', altText: 'L11h 사는 자리' },
      ],
      drills: [
        { k: 'sim:sangtta', tier: 'opt', type: 'sim', id: 'sangtta', min: 80, title: '[스캘핑] 상따 매매 (오전 10시 전 1등주 첫 상한가)', goal: '실전 80점 이상', href: '#train/sangtta/guide', altHref: '#train/sangtta/practice', altText: '실전 연습' },
        { k: 'sim:openbet', tier: 'opt', type: 'sim', id: 'openbet', min: 80, title: '[스캘핑] 시가 베팅 (장전 예상체결 · 두 후보 · 시가 재돌파 · 10분 시간 손절)', goal: '실전 80점 이상', href: '#train/openbet/guide', altHref: '#train/openbet/practice', altText: '실전 연습' },
        { k: 'sc:openbet-std', tier: 'opt', type: 'scene', course: 's', id: 'openbet-std', min: 80, title: '[스캘핑] 시가 베팅 정석 판정 (갭 · 예상체결 · NXT · 파는 규칙)', goal: '실전 80점 이상', href: '#train/scene/openbet-std', altHref: '#train/scene/openbet-std/practice', altText: '실전 평가' },
        { k: 'sim:jongga', tier: 'core', type: 'sim', id: 'jongga', min: 80, title: '[스캘핑] 종가 베팅 (17시 NXT · 08시 거시 반전 청산)', goal: '실전 80점 이상', href: '#train/jongga/guide', altHref: '#train/jongga/practice', altText: '실전 연습' },
        { k: 'sc:jongga-high', tier: 'opt', type: 'scene', course: 's', id: 'jongga-high', min: 80, read: 'L11e', title: '[스캘핑] 신고가 종배 판정 (자리 2% · 마감 · 첫 조정 · 파는 곳)', goal: '실전 80점 이상', href: '#train/scene/jongga-high', altHref: '#train/scene/jongga-high/practice', altText: '실전 평가' },
      ],
    },
    {
      id: 'st7', no: 7, title: '스캘핑 상급 — VI · 대장 체인지 · 낙주 매매', tag: '⚡ 스캘핑 · 변동성',
      why: '급락 패닉장과 VI 변동성, 1·2등주 역전 순간까지 흔들리지 않고 대응하는 최상급 스킬을 완성합니다.',
      items: [
        { k: 'lm:L10+L15', type: 'lessonMulti', ids: ['L10', 'L15'], title: '[스캘핑] 낙주 매매(L10) · 복기 로드맵(L15) 이론', goal: '두 레슨 완료', href: '#learn/L10', altHref: '#learn/L15', altText: 'L15 복기' },
      ],
      drills: [
        { k: 'sim:vi', tier: 'opt', type: 'sim', id: 'vi', min: 80, title: '[스캘핑] VI 대응 (개장 직후 동적 VI · 해제 대응)', goal: '실전 80점 이상', href: '#train/vi/guide', altHref: '#train/vi/practice', altText: '실전 연습' },
        { k: 'sim:leader', tier: 'opt', type: 'sim', id: 'leader', min: 80, title: '[스캘핑] 대장 체인지 (2등주 역전 상한가 대응)', goal: '실전 80점 이상', href: '#train/leader/guide', altHref: '#train/leader/practice', altText: '실전 연습' },
        { k: 'sim:nakju', tier: 'opt', type: 'sim', id: 'nakju', min: 80, title: '[스캘핑] 낙주 매매 (형님주 바닥 · 가짜 바닥 구별)', goal: '실전 80점 이상', href: '#train/nakju/guide', altHref: '#train/nakju/practice', altText: '실전 연습' },
      ],
    },
    {
      id: 'st8', no: 8, title: '대형주 추세추종 — 국면 · 주도주 · JH ZONE · 청산', tag: '📈 대형주 추세',
      why: '코스피 대형주 쏠림장에서도 흔들리지 않도록 지수 국면·주도주 선별·분봉 타점·청산 브레이크를 익힙니다.',
      items: [
        { k: 'lm:T4+T5', type: 'lessonMulti', ids: ['T4', 'T5'], store: 't-lessons', base: '#t/', title: '[대형주 추세] 정량 필터(T4) · 지수 국면(T5)', goal: '두 레슨 완료', href: '#t/learn/T4', altHref: '#t/learn/T5', altText: 'T5 지수 국면' },
        { k: 'lm:T12+T14', type: 'lessonMulti', ids: ['T12', 'T14'], store: 't-lessons', base: '#t/', title: '[대형주 추세] JH ZONE 타점(T12) · 칼손절 4트리거(T14)', goal: '두 레슨 완료', href: '#t/learn/T12', altHref: '#t/learn/T14', altText: 'T14 칼손절' },
        { k: 'l:C23', type: 'lesson', id: 'C23', store: 'c-lessons', base: '#c/', title: '[공통] 하루 2회 훈련법 · 80:20 분할 · 계획이 어긋난 날 (C23)', goal: '레슨 완료', href: '#c/learn/C23' },
      ],
      drills: [
        { k: 'sc:t-regime', tier: 'opt', type: 'scene', course: 't', id: 't-regime', min: 80, title: '[대형주 추세] 지수 국면 판정 (공격·경계·방어·관망)', goal: '실전 80점 이상', href: '#t/train/scene/t-regime', altHref: '#t/train/scene/t-regime/practice', altText: '실전 평가' },
        { k: 'sc:t-leader', tier: 'opt', type: 'scene', course: 't', id: 't-leader', min: 80, title: '[대형주 추세] 주도주 고르기 (거래대금·시총·수급)', goal: '실전 80점 이상', href: '#t/train/scene/t-leader', altHref: '#t/train/scene/t-leader/practice', altText: '실전 평가' },
        { k: 'sc:t-zone', tier: 'opt', type: 'scene', course: 't', id: 't-zone', min: 80, title: '[대형주 추세] JH ZONE 타점 (15분봉 · 3분봉)', goal: '실전 80점 이상', href: '#t/train/scene/t-zone', altHref: '#t/train/scene/t-zone/practice', altText: '실전 평가' },
        { k: 'sc:t-exit', tier: 'opt', type: 'scene', course: 't', id: 't-exit', min: 80, title: '[대형주 추세] 청산 · 손절 · 수급 이탈 판단', goal: '실전 80점 이상', href: '#t/train/scene/t-exit', altHref: '#t/train/scene/t-exit/practice', altText: '실전 평가' },
      ],
    },
    {
      id: 'st_l1', no: 9, title: '리노 ① — 지수 기준봉 · 스마트머니 · 스윙 ABCD', tag: '🎯 리노 · 일봉·스윙',
      why: '스캘핑과 다른 관점(지수 안에 섹터, 섹터 안에 종목 · 본진은 스윙)을 따로 익힙니다. 차트 문제는 과거 실제 시세(종목·날짜 가림)입니다.',
      items: [
        { k: 'lm:R1+R2', type: 'lessonMulti', ids: ['R1', 'R2'], store: 'l-lessons', base: '#l/', title: '[리노] 3대 철학(R1) · 차트·HTS 연결(R2)', goal: '두 레슨 완료', href: '#l/learn/R1', altHref: '#l/learn/R2', altText: 'R2 차트 세팅' },
        { k: 'l:R3', type: 'lesson', id: 'R3', store: 'l-lessons', base: '#l/', title: '[리노] 지수 기준봉 · 120선 · 디커플링 (R3)', goal: '레슨 완료', href: '#l/learn/R3' },
        { k: 'lm:R4+R5', type: 'lessonMulti', ids: ['R4', 'R5'], store: 'l-lessons', base: '#l/', title: '[리노] 스마트머니 2패턴(R4) · 거래량 1~3일차(R5)', goal: '두 레슨 완료', href: '#l/learn/R4', altHref: '#l/learn/R5', altText: 'R5 거래량' },
        { k: 'l:R6', type: 'lesson', id: 'R6', store: 'l-lessons', base: '#l/', title: '[리노] 스윙 ABCD · 20일선 기울기 (R6)', goal: '레슨 완료', href: '#l/learn/R6' },
      ],
      drills: [
        { k: 'sc:l-regime', tier: 'opt', type: 'scene', course: 'l', id: 'l-regime', min: 80, title: '[리노] 지수 위치 보고 오늘 비중 정하기', goal: '실전 80점 이상', href: '#l/train/scene/l-regime', altHref: '#l/train/scene/l-regime/practice', altText: '실전 평가' },
        { k: 'sc:l-smart', tier: 'opt', type: 'scene', course: 'l', id: 'l-smart', min: 80, title: '[리노] 스마트머니 2패턴 · 주도주 소멸', goal: '실전 80점 이상', href: '#l/train/scene/l-smart', altHref: '#l/train/scene/l-smart/practice', altText: '실전 평가' },
        { k: 'sc:l-vol3', tier: 'opt', type: 'scene', course: 'l', id: 'l-vol3', min: 80, title: '[리노] 거래량 폭발 1~3일차 · 상한가 이탈', goal: '실전 80점 이상', href: '#l/train/scene/l-vol3', altHref: '#l/train/scene/l-vol3/practice', altText: '실전 평가' },
        { k: 'sc:l-abcd', tier: 'opt', type: 'scene', course: 'l', id: 'l-abcd', min: 80, title: '[리노] ABCD 구간 · D+2 · 20일선 턴', goal: '실전 80점 이상', href: '#l/train/scene/l-abcd', altHref: '#l/train/scene/l-abcd/practice', altText: '실전 평가' },
      ],
    },
    {
      id: 'st_l2', no: 10, title: '리노 ② — 호가 비율 · 관성 단타 · 종가·시초가 · 분할', tag: '🎯 리노 · 실전 대응',
      why: '호가 비율은 호가창 배치대로 매도 : 매수 순서로 씁니다(왼쪽 매도 · 오른쪽 매수). 하락 중 낙주는 매매하지 않습니다.',
      items: [
        { k: 'lm:R7+R8', type: 'lessonMulti', ids: ['R7', 'R8'], store: 'l-lessons', base: '#l/', title: '[리노] 호가창 비율(R7) · 관성·전고점(R8)', goal: '두 레슨 완료', href: '#l/learn/R7', altHref: '#l/learn/R8', altText: 'R8 관성' },
        { k: 'lm:R9+R10', type: 'lessonMulti', ids: ['R9', 'R10'], store: 'l-lessons', base: '#l/', title: '[리노] 종가베팅 30~50%(R9) · 시가갭·디커플링(R10)', goal: '두 레슨 완료', href: '#l/learn/R9', altHref: '#l/learn/R10', altText: 'R10 시가갭' },
        { k: 'lm:R11+R12', type: 'lessonMulti', ids: ['R11', 'R12'], store: 'l-lessons', base: '#l/', title: '[리노] 분할·리스크(R11) · 장세 매트릭스(R12)', goal: '두 레슨 완료', href: '#l/learn/R11', altHref: '#l/learn/R12', altText: 'R12 종합' },
      ],
      drills: [
        { k: 'sim:l-book', tier: 'core', type: 'sim', id: 'l-book', min: 80, title: '[리노] 호가창 비율과 전환점', goal: '실전 80점 이상', href: '#l/train/l-book/guide', altHref: '#l/train/l-book/practice', altText: '실전 연습' },
        { k: 'sim:l-inertia', tier: 'core', type: 'sim', id: 'l-inertia', min: 80, title: '[리노] 관성 · 털기 · 하락 중 함정', goal: '실전 80점 이상', href: '#l/train/l-inertia/guide', altHref: '#l/train/l-inertia/practice', altText: '실전 연습' },
        { k: 'sim:l-high', tier: 'opt', type: 'sim', id: 'l-high', min: 80, title: '[리노] 전고점 — 보유자 매도 vs 돌파', goal: '실전 80점 이상', href: '#l/train/l-high/guide', altHref: '#l/train/l-high/practice', altText: '실전 연습' },
        { k: 'sim:l-jongga', tier: 'core', type: 'sim', id: 'l-jongga', min: 80, title: '[리노] 종가베팅 다음 날 리듬', goal: '실전 80점 이상', href: '#l/train/l-jongga/guide', altHref: '#l/train/l-jongga/practice', altText: '실전 연습' },
        { k: 'sim:l-gap', tier: 'core', type: 'sim', id: 'l-gap', min: 80, title: '[리노] 가는 갭 · 죽는 갭 · 디커플링', goal: '실전 80점 이상', href: '#l/train/l-gap/guide', altHref: '#l/train/l-gap/practice', altText: '실전 연습' },
        { k: 'sim:l-leader', tier: 'opt', type: 'sim', id: 'l-leader', min: 80, title: '[리노] 같은 섹터 새 대장 출현', goal: '실전 80점 이상', href: '#l/train/l-leader/guide', altHref: '#l/train/l-leader/practice', altText: '실전 연습' },
        { k: 'sc:l-split', tier: 'opt', type: 'scene', course: 'l', id: 'l-split', min: 80, title: '[리노] 분할매매 · 리스크 관리', goal: '실전 80점 이상', href: '#l/train/scene/l-split', altHref: '#l/train/scene/l-split/practice', altText: '실전 평가' },
      ],
    },
    {
      id: 'st_w', no: 11, title: '퇴근 후 — 저녁 7시~8시 종가 베팅', tag: '🌙 퇴근 후 · 저녁과 다음 날 아침',
      why: '낮에 볼 수 없어도 하루의 결과를 다 보고 저녁에 정합니다. 거르고, 나눠 사고, 다음 날 오전에 끝내는 한 바퀴입니다.',
      items: [
        { k: 'lm:W1+W2+W3', type: 'lessonMulti', ids: ['W1', 'W2', 'W3'], store: 'w-lessons', base: '#w/', title: '[퇴근 후] 거르기(W1) · 방식 고르기(W2) · 일정판(W3)', goal: '세 레슨 완료', href: '#w/learn/W1', altHref: '#w/learn/W3', altText: 'W3 일정판' },
        { k: 'lm:W4+W5', type: 'lessonMulti', ids: ['W4', 'W5'], store: 'w-lessons', base: '#w/', title: '[퇴근 후] 저녁 한 시간(W4) · 포기선과 나눠 사기(W5)', goal: '두 레슨 완료', href: '#w/learn/W4', altHref: '#w/learn/W5', altText: 'W5 포기선' },
        { k: 'lm:W6+W7', type: 'lessonMulti', ids: ['W6', 'W7'], store: 'w-lessons', base: '#w/', title: '[퇴근 후] 다음 날 아침(W6) · 급락장과 다시 사기(W7)', goal: '두 레슨 완료', href: '#w/learn/W6', altHref: '#w/learn/W7', altText: 'W7 급락장' },
        { k: 'lm:W8+W9', type: 'lessonMulti', ids: ['W8', 'W9'], store: 'w-lessons', base: '#w/', title: '[퇴근 후] 자동주문(W8) · 계좌 지키기(W9)', goal: '두 레슨 완료', href: '#w/learn/W8', altHref: '#w/learn/W9', altText: 'W9 계좌' },
      ],
      drills: [
        { k: 'sim:w-night', tier: 'core', type: 'sim', id: 'w-night', min: 80, title: '[퇴근 후] 저녁 종가 베팅 → 다음 날 아침', goal: '실전 80점 이상', href: '#w/train/w-night/guide', altHref: '#w/train/w-night/practice', altText: '실전 연습' },
        { k: 'sim:w-morning', tier: 'core', type: 'sim', id: 'w-morning', min: 80, title: '[퇴근 후] 다음 날 아침 정리', goal: '실전 80점 이상', href: '#w/train/w-morning/guide', altHref: '#w/train/w-morning/practice', altText: '실전 연습' },
        { k: 'sc:w-eve', tier: 'core', type: 'scene', course: 'w', id: 'w-eve', min: 80, title: '[퇴근 후] 일정판과 후보 보고 정하기', goal: '실전 80점 이상', href: '#w/train/scene/w-eve', altHref: '#w/train/scene/w-eve/practice', altText: '실전 평가' },
        { k: 'sc:w-am', tier: 'opt', type: 'scene', course: 'w', id: 'w-am', min: 80, title: '[퇴근 후] 다음 날 아침 · 다시 살 때 · 급락장', goal: '실전 80점 이상', href: '#w/train/scene/w-am', altHref: '#w/train/scene/w-am/practice', altText: '실전 평가' },
        { k: 'sc:w-plan', tier: 'opt', type: 'scene', course: 'w', id: 'w-plan', min: 80, title: '[퇴근 후] 거르기 · 방식 · 자동주문 · 계좌', goal: '실전 80점 이상', href: '#w/train/scene/w-plan', altHref: '#w/train/scene/w-plan/practice', altText: '실전 평가' },
      ],
    },
    {
      id: 'st9', no: 12, title: '최종 졸업 — 하루 실전 풀코스 (1·2·3단계)', tag: '🏆 전 과정 통합',
      why: '전날 DB → 08:30 장세 → 09:05 풍향계 → 골든타임(기법 미표기) → 종가 → O/X 복기까지 하루 전체를 완주합니다.',
      items: [
        { k: 'l:C24', type: 'lesson', id: 'C24', store: 'c-lessons', base: '#c/', title: '[공통] 백테스트의 교훈과 반자동 매매 (C24)', goal: '레슨 완료', href: '#c/learn/C24' },
        { k: 'l:L16', type: 'lesson', id: 'L16', title: '[스캘핑] 절대 금지 10계명 & 체크리스트 (L16)', goal: '레슨 완료', href: '#learn/L16' },
      ],
      drills: [
        { k: 'day:1', tier: 'opt', type: 'day', lv: 1, min: 0, title: '[하루 실전] 1단계 (가이드 모드) 완주', goal: '1회 이상 완료', href: '#train/day' },
        { k: 'day:2', tier: 'opt', type: 'day', lv: 2, min: 70, title: '[하루 실전] 2단계 (힌트 모드) 통과', goal: '70점 이상', href: '#train/day' },
        { k: 'day:3', tier: 'grad', type: 'day', lv: 3, min: 75, title: '[하루 실전] 3단계 (실전 · 20초 타이머) 졸업', goal: '75점 이상', href: '#train/day' },
        { k: 'lday:1', tier: 'opt', type: 'day', course: 'l', lv: 1, min: 0, title: '[리노 하루] 1단계 (가이드) 완주', goal: '1회 이상 완료', href: '#l/train/day' },
        { k: 'lday:3', tier: 'grad', type: 'day', course: 'l', lv: 3, min: 75, title: '[리노 하루] 3단계 (실전) 졸업', goal: '75점 이상', href: '#l/train/day' },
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
      const key = ((MT.courses && MT.courses[it.course] || {}).key || '') + 'scene'; // 스캘핑(s)은 앞 글자 없이 'scene'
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

  // 진도율은 배우기(본 과정) 기준. 나중에 해 볼 훈련은 잠그지 않고 따로 센다 (핵심 · 최종 졸업 · 심화)
  const TIER_NAME = { core: '핵심 필수', grad: '최종 졸업', opt: '심화 · 판독' };
  function summary() {
    let total = 0, done = 0, currentStage = null, nextItem = null;
    const cnt = { core: [0, 0], grad: [0, 0], opt: [0, 0] };
    const firstTodo = {};
    const stages = STAGES.map((st) => {
      const items = st.items.map((it) => {
        const ev = evalItem(it);
        total++;
        if (ev.done) done++;
        if (!ev.done && !nextItem) { nextItem = { stage: st, item: it, ev: ev, kind: 'learn' }; currentStage = st.id; }
        return { item: it, ev: ev };
      });
      const drills = (st.drills || []).map((it) => {
        const ev = evalItem(it);
        const c = cnt[it.tier] || cnt.opt;
        c[1]++;
        if (ev.done) c[0]++;
        else if (!firstTodo[it.tier]) firstTodo[it.tier] = { stage: st, item: it, ev: ev, kind: 'drill' };
        return { item: it, ev: ev };
      });
      const stDone = items.filter((x) => x.ev.done).length;
      return { stage: st, items: items, drills: drills, done: stDone, total: items.length, pct: items.length ? Math.round(stDone / items.length * 100) : 100, complete: stDone === items.length, drillDone: drills.filter((x) => x.ev.done).length };
    });
    const pct = total ? Math.round(done / total * 100) : 0;
    const nextDrill = firstTodo.core || firstTodo.grad || firstTodo.opt || null;
    const drillTotal = cnt.core[1] + cnt.grad[1] + cnt.opt[1], drillDone = cnt.core[0] + cnt.grad[0] + cnt.opt[0];
    const practiceDone = cnt.core[0] === cnt.core[1] && cnt.grad[0] === cnt.grad[1];
    const rank = pct >= 100 ? (practiceDone ? '🏆 실전 마스터 트레이더' : '🎓 배우기 완주') : pct >= 75 ? '🔥 배우기 마무리 중' : pct >= 50 ? '⚡ 배우기 절반 넘김' : pct >= 25 ? '🧭 기본기 완성 중' : '🌱 입문 트레이더';
    return { stages: stages, total: total, done: done, pct: pct, rank: rank, currentStage: currentStage, nextItem: nextItem,
      nextDrill: nextDrill, drillTotal: drillTotal, drillDone: drillDone,
      coreTotal: cnt.core[1], coreDone: cnt.core[0], gradTotal: cnt.grad[1], gradDone: cnt.grad[0], optTotal: cnt.opt[1], optDone: cnt.opt[0] };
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
  const RESET_KEYS = ['lessons', 'lessonAt', 'results', 'c-scene', 't-scene', 'h-scene', 'pad', 'hts', 'htsTour', 'htsTourDone', 'day-run', 'day-draft', 'day-log', 'l-lessons', 'l-lessonAt', 'l-scene', 'l-day-run', 'w-lessons', 'w-lessonAt', 'w-scene', 't-lessons', 't-lessonAt', 'c-lessons', 'c-lessonAt', 'curLastKey', 'curActive'];
  let curTab = null, curFilter = 'core'; // 커리큘럼 홈에서 고른 탭·필터를 다시 그려도 유지 (reset 때 탭은 처음으로)
  function reset() {
    curTab = null; // 0%로 되돌리면 배우기 탭부터
    RESET_KEYS.forEach((k) => MT.store.remove(k));
    const old = typeof document !== 'undefined' && document.getElementById('cur-ribbon');
    if (old) old.remove();
  }
  function findItem(k) {
    for (const st of STAGES) {
      const it = st.items.find((x) => x.k === k);
      if (it) return { stage: st, item: it, kind: 'learn' };
      const d = (st.drills || []).find((x) => x.k === k);
      if (d) return { stage: st, item: d, kind: 'drill' };
    }
    return null;
  }
  // 방금 끝낸 것 다음에 할 것: 배우기 중이면 다음 배우기(다 끝났으면 핵심 훈련), 훈련 중이면 다음 훈련
  function nextAfter(curRef, sum) {
    if (curRef && curRef.kind === 'drill') return sum.nextDrill;
    return sum.nextItem || sum.nextDrill;
  }
  const itemLabel = (n) => n.stage.no + '단계 · ' + n.item.title;
  // 훈련으로 가는 단추 이름: 핵심이면 몰아 하기, 졸업이면 졸업 도전, 심화면 다음 훈련
  const drillGo = (n) => n.item.tier === 'core' ? '▶ 핵심 훈련 몰아 하기' : n.item.tier === 'grad' ? '▶ 최종 졸업 도전' : '▶ 다음 훈련으로';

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
    const nx = nextAfter(curRef, sum);
    const label = curRef ? itemLabel(curRef) : (nx ? itemLabel(nx) : '배우기 · 훈련 모두 완료!');
    const nextHref = nx ? nx.ev.nextHref : '#curriculum';
    const nextKey = nx ? nx.item.k : '';

    const bar = h('div', { id: 'cur-ribbon', class: 'cur-ribbon' + (curDone ? ' done' : ''), role: 'region', 'aria-label': '커리큘럼 진행 상태' }, [
      h('div', { class: 'cur-rb-l' }, [
        h('span', { class: 'cur-rb-badge' }, [curRef && curRef.kind === 'drill' ? '▶ 나중 훈련' : '🎓 커리큘럼']),
        h('b', { class: 'cur-rb-now' }, [label]),
        curDone ? h('span', { class: 'cur-rb-ok' }, ['✓ 완료!']) : null,
      ].filter(Boolean)),
      h('div', { class: 'cur-rb-m' }, [
        h('div', { class: 'cur-rb-bar' }, [h('i', { style: 'width:' + sum.pct + '%' })]),
        h('span', { class: 'cur-rb-pct' }, ['배우기 ' + sum.pct + '% (' + sum.done + '/' + sum.total + ')']),
      ]),
      h('div', { class: 'cur-rb-r' }, [
        curDone && nx ? h('a', { class: 'btn small cur-rb-next', href: nextHref, onclick: (e) => { e.preventDefault(); goTo(nextHref, nextKey); } }, [nx.kind === 'drill' ? '다음 훈련 ▶' : '다음 배우기 ▶']) : null,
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
  // 배우기를 끝내면 다음 배우기로 (같은 내용 훈련을 바로 붙이지 않음), 배우기를 다 끝내면 핵심 훈련으로
  function nextCard() {
    if (!isActive()) return null;
    const sum = summary();
    const lastKey = MT.store.get('curLastKey', '');
    const curRef = findItem(lastKey);
    // 커리큘럼을 켠 채 메뉴에서 다른 레슨·훈련을 끝낸 경우: 엉뚱한 미션 카드를 띄우지 않음 (리본은 그대로 보임)
    if (curRef && !onMissionScreen(curRef.item, typeof location !== 'undefined' ? location.hash : null)) return null;
    const curEv = curRef ? evalItem(curRef.item) : null;
    const curDone = !!(curEv && curEv.done);
    const nx = nextAfter(curRef, sum);
    const homeBtn = h('a', { class: 'btn ghost', href: '#curriculum' }, ['🎓 커리큘럼 홈']);

    if (curDone && nx) {
      const toDrill = nx.kind === 'drill';
      const learnJustDone = curRef.kind === 'learn' && !sum.nextItem; // 배우기 마지막 장을 방금 끝냄
      return h('div', { class: 'cur-end-card done' }, [
        h('div', { class: 'cur-end-t' }, [
          h('span', { class: 'cur-rb-ok' }, [learnJustDone ? '🎓 배우기 완주' : '✓ 완료']),
          h('b', null, [learnJustDone ? '배우기 ' + sum.total + '장을 모두 마쳤습니다! 이제 손에 익힐 훈련입니다.' : itemLabel(curRef) + ' 완료! (배우기 ' + sum.pct + '%)']),
        ]),
        h('p', { class: 'muted small' }, [(toDrill ? '다음 훈련 (' + TIER_NAME[nx.item.tier] + '): ' : '다음 배우기: ') + itemLabel(nx) + ' (' + nx.item.goal + ')']),
        h('div', { class: 'c-btns' }, [
          h('a', { class: 'btn big cur-rb-next', href: nx.ev.nextHref, onclick: (e) => { e.preventDefault(); goTo(nx.ev.nextHref, nx.item.k); } }, [toDrill ? (learnJustDone || nx.item.tier !== 'opt' ? drillGo(nx) : '▶ 다음 훈련으로') : '▶ 다음 배우기로 바로 가기']),
          homeBtn,
        ]),
      ]);
    }
    if (curDone && !nx) {
      return h('div', { class: 'cur-end-card done' }, [
        h('div', { class: 'cur-end-t' }, [h('span', { class: 'cur-rb-ok' }, ['🏆 모두 완료']), h('b', null, ['배우기 ' + sum.total + '장과 나중 훈련 ' + sum.drillTotal + '개를 모두 마쳤습니다!'])]),
        h('div', { class: 'c-btns' }, [h('a', { class: 'btn big', href: '#curriculum' }, ['🎓 커리큘럼 졸업장 보기'])]),
      ]);
    }
    if (curRef && !curDone) {
      const isMulti = curRef.item.type === 'lessonMulti';
      // 가이드만 마쳤거나 실전 미통과 시: lessonMulti는 남은 레슨으로, 그 외 altHref가 있으면 실전 평가(altHref)로
      const goHref = isMulti ? curEv.nextHref : (curRef.item.altHref || curEv.nextHref || curRef.item.href);
      const btnText = isMulti ? '▶ 이어서 남은 레슨으로' : (curRef.item.altHref ? '▶ 바로 실전 평가 도전 (' + curRef.item.goal + ')' : '▶ 다시 도전');
      const drill = curRef.kind === 'drill';
      return h('div', { class: 'cur-end-card' }, [
        h('div', { class: 'cur-end-t' }, [
          h('span', { class: 'cur-rb-badge' }, [drill ? '▶ 나중 훈련' : '🎓 커리큘럼 진행 중']),
          h('b', null, [isMulti ? '남은 레슨까지 마치면 다음 배우기로 넘어갑니다' : '통과 기준(' + curRef.item.goal + ')을 채우면 완료로 셉니다']),
        ]),
        h('div', { class: 'c-btns' }, [
          h('a', { class: 'btn big', href: goHref, onclick: (e) => { e.preventDefault(); goTo(goHref, curRef.item.k); } }, [btnText]),
          drill && sum.nextItem ? h('a', { class: 'btn ghost', href: sum.nextItem.ev.nextHref, onclick: (e) => { e.preventDefault(); goTo(sum.nextItem.ev.nextHref, sum.nextItem.item.k); } }, ['📖 배우기 이어하기']) : null,
          homeBtn,
        ].filter(Boolean)),
      ]);
    }
    return null;
  }

  // 설명 단추가 <summary> 안에 있어도 펼침·접힘이 바뀌지 않게
  function tipIn(text) {
    if (!MT.tipBtn) return null;
    const b = MT.tipBtn(text);
    b.addEventListener('click', (e) => {
      e.preventDefault();
      // PC 말풍선은 단추 바로 뒤(summary 안)에 붙는다: 말풍선·닫기를 눌러도 펼침이 바뀌지 않게
      const p = b.nextElementSibling;
      if (p && p.classList.contains('pop')) p.addEventListener('click', (ev) => ev.preventDefault());
    });
    return b;
  }
  function resetBtn(rootEl) {
    return h('button', { type: 'button', class: 'btn small ghost cur-reset', onclick: (e) => {
      const b = e.currentTarget;
      if (!b.dataset.arm) { b.dataset.arm = '1'; b.textContent = '한 번 더 누르면 레슨·훈련·하루 실전 기록을 지우고 0%로 (맞춰 둔 다른 기기도 함께, 되돌릴 수 없음)'; setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.textContent = '↺ 처음부터 다시'; } }, 5000); return; }
      reset(); view(rootEl);
    } }, ['↺ 처음부터 다시']);
  }
  function itemRow(item, ev, isTarget) {
    return h('li', { class: 'cur-item' + (ev.done ? ' done' : '') + (isTarget ? ' target' : ''), 'data-tier': item.tier || null }, [
      h('span', { class: 'cur-ck', 'aria-hidden': 'true' }, [ev.done ? '✓' : isTarget ? '▶' : '○']),
      h('div', { class: 'cur-it-b' }, [
        h('b', null, [item.title]),
        h('div', { class: 'cur-it-m' }, [
          item.tier ? h('span', { class: 'cur-tier ' + item.tier }, [TIER_NAME[item.tier]]) : null,
          h('span', { class: 'cur-goal' }, ['기준: ' + item.goal]),
          h('span', { class: 'cur-stat' + (ev.done ? ' ok' : '') }, [(ev.done ? '✓ ' : '') + ev.status]),
        ].filter(Boolean)),
      ]),
      h('div', { class: 'cur-it-acts' }, [
        item.read ? h('a', { class: 'btn small ghost', href: '#learn/' + item.read, 'aria-label': '먼저 읽을 레슨 ' + item.read }, ['📖 먼저 읽기']) : null,
        ...(item.type === 'lessonMulti' ? item.ids.map((id) => { const fin = !!MT.store.get(item.store || 'lessons', {})[id]; return h('a', { class: 'btn small' + (ev.done || fin ? ' ghost' : ''), href: (item.base || '#') + 'learn/' + id, onclick: () => start(item.k), 'aria-label': id + (fin ? ' 완료' : ' 미완료') }, [(fin ? '✓ ' : '') + id]); }) : [
          h('a', { class: 'btn small' + (ev.done ? ' ghost' : ''), href: item.href, onclick: () => start(item.k) }, [item.altHref ? '가이드' : (ev.done ? '복습' : '시작')])]),
        item.altHref && item.type !== 'lessonMulti' ? h('a', { class: 'btn small ' + (ev.done ? 'ghost' : 'alt'), href: item.altHref, onclick: () => start(item.k) }, [item.altText || '실전']) : null,
      ].filter(Boolean)),
    ]);
  }

  function view(rootEl) {
    const sum = summary();
    const nx = sum.nextItem || sum.nextDrill;
    const learnDone = !sum.nextItem;
    const hero = h('section', { class: 'cur-hero' }, [
      h('div', { class: 'cur-hero-top' }, [
        h('div', null, [
          h('span', { class: 'cur-rank' }, [sum.rank]),
          h('h1', null, ['마스터 커리큘럼 ', tipIn('배우기(레슨)를 단계 순서대로 먼저 끝냅니다. 같은 내용을 되풀이하는 훈련(호가창 둘러보기·클릭 연습·규칙 확인 문제)은 레슨에 이미 들어 있어 커리큘럼에서 뺐습니다. 실시간으로 손에 익혀야 하는 훈련은 \'나중에 해 볼 훈련\'에 모아 두었고, 잠금 없이 언제든 골라 할 수 있습니다. 진도율은 배우기 기준입니다.')]),
        ]),
        h('div', { class: 'cur-pct-box' }, [
          h('b', { class: 'cur-pct' }, [sum.pct + '%']),
          h('small', null, ['배우기 ' + sum.done + ' / ' + sum.total]),
        ]),
      ]),
      h('div', { class: 'cur-bar', role: 'progressbar', 'aria-label': '배우기 진도', 'aria-valuenow': String(sum.pct), 'aria-valuemin': '0', 'aria-valuemax': '100' }, [
        h('i', { style: 'width:' + sum.pct + '%' }),
      ]),
      h('div', { class: 'cur-sub-stats' }, [
        h('span', { class: 'cur-chip' + (sum.coreDone === sum.coreTotal ? ' ok' : '') }, ['핵심 훈련 ' + sum.coreDone + '/' + sum.coreTotal]),
        h('span', { class: 'cur-chip' + (sum.gradDone === sum.gradTotal ? ' ok' : '') }, ['최종 졸업 ' + sum.gradDone + '/' + sum.gradTotal]),
        h('span', { class: 'cur-chip' }, ['심화 ' + sum.optDone + '/' + sum.optTotal]),
      ]),
      MT.sync ? MT.sync.chip() : null,
      nx ? h('div', { class: 'cur-next' }, [
        h('div', { class: 'cur-next-info' }, [
          h('span', { class: 'cur-next-l' }, [learnDone ? '배우기 완주 · 이제 손에 익힐 훈련 (' + TIER_NAME[nx.item.tier] + ')' : (sum.done > 0 ? '멈춘 지점 이어하기 · ' : '지금 시작할 차례 · ') + nx.stage.no + '단계 ' + nx.stage.title]),
          h('b', null, [nx.item.title]),
          h('small', { class: 'muted' }, ['기준: ' + nx.item.goal + ' · 현재: ' + nx.ev.status]),
        ]),
        h('div', { class: 'cur-next-acts' }, [
          h('a', { class: 'btn big', href: nx.ev.nextHref, onclick: () => start(nx.item.k) }, [learnDone ? drillGo(nx) : sum.done > 0 ? '▶ 다음 배우기 이어하기' : '▶ 1단계부터 배우기']),
          sum.done > 0 || sum.drillDone > 0 ? resetBtn(rootEl) : null,
        ].filter(Boolean)),
      ]) : h('div', { class: 'cur-next done' }, [
        h('div', { class: 'cur-next-info' }, [
          h('span', { class: 'cur-next-l' }, ['🏆 배우기 · 훈련 모두 완료!']),
          h('b', null, ['매일 하루 실전 3단계로 감각을 유지하거나 처음부터 다시 복습하세요.']),
        ]),
        h('div', { class: 'cur-next-acts' }, [
          h('a', { class: 'btn big', href: '#train/day', onclick: () => start('day:3') }, ['▶ 하루 실전 3단계']),
          resetBtn(rootEl),
        ]),
      ]),
    ]);

    // 배우기 본 과정
    const learnPanel = h('div', { class: 'cur-stages', id: 'cur-p-learn', role: 'tabpanel' }, sum.stages.map((s) => {
      const isNow = sum.currentStage === s.stage.id;
      return h('details', { class: 'cur-stage' + (s.complete ? ' complete' : isNow ? ' now' : ''), open: isNow }, [
        h('summary', { class: 'cur-st-h' }, [
          h('span', { class: 'cur-st-no' }, [s.complete ? '✓' : String(s.stage.no)]),
          h('div', { class: 'cur-st-t' }, [
            h('div', { class: 'cur-st-row' }, [
              h('b', null, [s.stage.no + '단계 · ' + s.stage.title]),
              tipIn(s.stage.why),
              h('span', { class: 'cur-st-tag' }, [s.stage.tag]),
              h('span', { class: 'cur-st-prog' }, [s.done + '/' + s.total]),
            ].filter(Boolean)),
          ]),
        ]),
        h('ul', { class: 'cur-items' }, s.items.map(({ item, ev }) => itemRow(item, ev, !!(sum.nextItem && sum.nextItem.item.k === item.k)))),
      ]);
    }));

    // 나중에 해 볼 훈련 (잠금 없음, 단계 배우기를 끝냈으면 추천 표시)
    const drillPanel = h('div', { class: 'cur-drills', id: 'cur-p-drill', role: 'tabpanel' });
    function drawDrills() {
      const FILTERS = [['core', '핵심 필수 (' + sum.coreTotal + ')'], ['grad', '최종 졸업 (' + sum.gradTotal + ')'], ['all', '전체 (' + sum.drillTotal + ')']];
      const chips = h('div', { class: 'cur-dfilter', role: 'group', 'aria-label': '훈련 고르기' }, FILTERS.map(([v, t]) =>
        h('button', { type: 'button', class: 'cur-fchip' + (curFilter === v ? ' on' : ''), 'aria-pressed': String(curFilter === v), onclick: () => { curFilter = v; drawDrills(); } }, [t])));
      const groups = sum.stages.map((s) => {
        const rows = s.drills.filter(({ item }) => curFilter === 'all' || item.tier === curFilter);
        if (!rows.length) return null;
        return h('section', { class: 'cur-dgroup' }, [
          h('div', { class: 'cur-dg-h' }, [
            h('b', null, [s.stage.no + '단계 · ' + s.stage.title]),
            s.complete ? h('span', { class: 'cur-rec ok' }, ['✓ 배움 완료 · 추천']) : h('span', { class: 'cur-rec' }, [s.stage.no + '단계 배우기 먼저 권장']),
          ]),
          h('ul', { class: 'cur-items' }, rows.map(({ item, ev }) => itemRow(item, ev, !!(sum.nextDrill && sum.nextDrill.item.k === item.k)))),
        ]);
      }).filter(Boolean);
      drillPanel.replaceChildren(chips, ...groups,
        h('p', { class: 'muted small cur-dnote' }, ['호가창 둘러보기 · 클릭 주문 연습 · 규칙 확인 문제는 레슨에 이미 들어 있어 커리큘럼에서 뺐습니다. 필요하면 ', h('a', { href: '#train/by/hand' }, ['훈련 탭의 주문 손동작']), '에서 언제든 할 수 있습니다.']));
    }
    drawDrills();

    if (!curTab) curTab = learnDone ? 'drill' : 'learn';
    const tabs = [['learn', '📖 배우기 본 과정 (' + sum.done + '/' + sum.total + ')'], ['drill', '▶ 나중에 해 볼 훈련 (' + sum.drillDone + '/' + sum.drillTotal + ')']];
    const tabBar = h('div', { class: 'cur-tabs', role: 'tablist' }, tabs.map(([v, t]) =>
      h('button', { type: 'button', role: 'tab', class: 'cur-tab', 'data-tab': v, 'aria-controls': 'cur-p-' + v, onclick: () => { curTab = v; showTab(); } }, [t])));
    function showTab() {
      tabBar.querySelectorAll('.cur-tab').forEach((b) => { const on = b.dataset.tab === curTab; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
      learnPanel.hidden = curTab !== 'learn';
      drillPanel.hidden = curTab !== 'drill';
    }
    showTab();

    rootEl.replaceChildren(); // 처음부터 다시 뒤 다시 그릴 때 겹치지 않게
    MT.put(rootEl, hero, tabBar, learnPanel, drillPanel);
  }

  MT.curriculum = { STAGES: STAGES, RESET_KEYS: RESET_KEYS, onMissionScreen: onMissionScreen, evalItem: evalItem, summary: summary, findItem: findItem, nextAfter: nextAfter, TIER_NAME: TIER_NAME, isActive: isActive, start: start, stop: stop, reset: reset, renderRibbon: renderRibbon, nextCard: nextCard, goTo: goTo, view: view };
})(typeof window !== 'undefined' ? window : globalThis);
