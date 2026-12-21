# v24 코드 초안 — 배우기 중심 마스터 커리큘럼

> [!NOTE]
> 이 문서는 구현 검토용 코드 초안입니다. 기존 앱 파일은 수정하지 않았으며, 적용 시 아래 블록을 해당 파일 위치에 반영합니다.

---

## 1. `scalping-trainer/js/curriculum.js` (전체 교체 초안)

- `STAGES`: 11단계 유지. 각 단계는 `items`(본 과정 배우기 레슨 18개)와 `drills`(나중에 해 볼 훈련 33개, `tier: 'core' | 'opt' | 'grad'`)로 분리.
- 제외된 9개 훈련(`hts`, `pad`, `sc:h-sit`, `sc:c-sort`, `sc:c-money`, `sc:c-check`, `sc:c-news`, `sc:c-event`, `sc:l-matrix`)은 커리큘럼에서 빼고 기존 `훈련` 탭에서 자유 이용.
- `summary()`: 본 과정 기준 `total / done / pct / nextItem / currentStage` 계산 + 나중 훈련 기준 `drillTotal / drillDone / coreTotal / coreDone / gradTotal / gradDone / nextDrill` 분리 집계.
- `nextCard()`: 레슨 완료 시 다음 레슨으로, 본 과정 100% 완료 시 핵심 훈련으로, 나중 훈련 완료 시 다음 훈련으로 안내.
- `view()`: 결과 먼저 히어로 + `ⓘ` 설명 + 2탭(`배우기 본 과정` / `나중에 해 볼 훈련`) + 필터(`핵심 필수` / `최종 졸업` / `전체`).

```js
/* 전 과정 통합 마스터 커리큘럼 진행 모드 (#curriculum):
   본 과정은 배우기(레슨)만 11단계 18미션 순서대로 진행하고,
   손에 익혀야 하는 실시간 시뮬레이션·차트 판독·하루 실전(33개)은 '나중에 해 볼 훈련' 탭에 단계별로 모아 둔다.
   레슨과 거의 겹치는 9개 훈련(hts·pad·h-sit·c-sort·c-money·c-check·c-news·c-event·l-matrix)은 커리큘럼에서 빼고 훈련 탭에서 자유 선택한다. */
(function (root) {
  const MT = root.MT;
  const h = (...a) => MT.h(...a);

  const STAGES = [
    {
      id: 'st1', no: 1, title: 'HTS 환경 세팅 & 호가창 읽기', tag: '🖥 HTS · 기본 화면',
      why: '호가창·체결창·프로그램 화면 구조와 오주문 방지 배치 원칙을 먼저 정리합니다.',
      items: [
        { k: 'lm:L0+L5', type: 'lessonMulti', ids: ['L0', 'L5'], title: '[스캘핑] 훈련 화면 읽기(L0) · HTS 배치 정리(L5)', goal: '두 레슨 완료', href: '#learn/L0', altHref: '#learn/L5', altText: 'L5 HTS 세팅' },
      ],
      drills: [],
    },
    {
      id: 'st2', no: 2, title: '생존 철학 · 절대 금기 · 계좌 관리', tag: '🧭 공통 · 안 잃는 법',
      why: '수익을 내기 전에 깡통을 피하는 4대 철학·자금관리·손절 심법을 먼저 세웁니다.',
      items: [
        { k: 'lm:L1+L13+L14', type: 'lessonMulti', ids: ['L1', 'L13', 'L14'], title: '[스캘핑] 4대 철학(L1) · 자금관리(L13) · 손절 심법(L14)', goal: '세 레슨 완료', href: '#learn/L1', altHref: '#learn/L13', altText: 'L13 자금관리' },
      ],
      drills: [],
    },
    {
      id: 'st3', no: 3, title: '시황 · 코스피/코스닥 분리 판별 · 매일 DB', tag: '🧭 공통 · 장세와 종목',
      why: '6대 정량 기준, 전날 15:30 DB 루틴, 하루 타임라인과 코스피/코스닥 분리 판별을 익힙니다.',
      items: [
        { k: 'lm:L2+L4', type: 'lessonMulti', ids: ['L2', 'L4'], title: '[스캘핑] 6대 정량 기준(L2) · 매일 테마 DB 루틴(L4)', goal: '두 레슨 완료', href: '#learn/L2', altHref: '#learn/L4', altText: 'L4 DB 루틴' },
        { k: 'lm:L6+L12', type: 'lessonMulti', ids: ['L6', 'L12'], title: '[스캘핑] 하루 타임라인(L6) · 코스피/코스닥 분리 판별(L12)', goal: '두 레슨 완료', href: '#learn/L6', altHref: '#learn/L12', altText: 'L12 장세·거래대금' },
      ],
      drills: [
        { k: 'sc:c-day', type: 'scene', tier: 'opt', course: 'c', id: 'c-day', min: 80, title: '[공통] 오늘 시황 판정 (국면 → 무기 → 비중 → 금지)', goal: '실전 80점 이상', href: '#c/train/scene/c-day', altHref: '#c/train/scene/c-day/practice', altText: '실전 평가' },
      ],
    },
    {
      id: 'st4', no: 4, title: '호가창 판독 · 허수 구별 · 3-Strike 탈출', tag: '⚡ 스캘핑 · 방어와 탈출',
      why: '진입보다 탈출이 먼저입니다. 허수벽 판별과 3-Strike(시가·프로그램·체결) 기계적 탈출 기준을 배웁니다.',
      items: [
        { k: 'l:L3', type: 'lesson', id: 'L3', title: '[스캘핑] 호가창 · 체결창 · 프로그램 판독 (L3)', goal: '레슨 완료', href: '#learn/L3' },
      ],
      drills: [
        { k: 'sim:judge', type: 'sim', tier: 'core', id: 'judge', min: 80, title: '[스캘핑] 허수 · 진성 판별 훈련', goal: '실전 80점 이상', href: '#train/judge/guide', altHref: '#train/judge/practice', altText: '실전 연습' },
        { k: 'sim:strike', type: 'sim', tier: 'core', id: 'strike', min: 80, title: '[스캘핑] 3-Strike 탈출 (지수 윗꼬리 · 15:10 청산)', goal: '실전 80점 이상', href: '#train/strike/guide', altHref: '#train/strike/practice', altText: '실전 연습' },
        { k: 'sim:tempt', type: 'sim', tier: 'core', id: 'tempt', min: 80, title: '[스캘핑] 유혹 견디기 (선취매 · FOMO · 보험혼합 금지)', goal: '실전 80점 이상', href: '#train/tempt/guide', altHref: '#train/tempt/practice', altText: '실전 연습' },
      ],
    },
    {
      id: 'st5', no: 5, title: '스캘핑 주력 기법 — 짝꿍 · 돌파 · 눌림 재돌파', tag: '⚡ 스캘핑 · 오전 주력',
      why: '오전 골든타임(09:03~10:30)에 가장 빈번하고 손익비가 뛰어난 짝꿍·돌파 원리를 익힙니다.',
      items: [
        { k: 'lm:L7+L8', type: 'lessonMulti', ids: ['L7', 'L8'], title: '[스캘핑] 짝꿍매매(L7) · 돌파매매(L8) 이론', goal: '두 레슨 완료', href: '#learn/L7', altHref: '#learn/L8', altText: 'L8 돌파' },
      ],
      drills: [
        { k: 'sim:pair', type: 'sim', tier: 'core', id: 'pair', min: 80, title: '[스캘핑] 짝꿍매매 (1등주 잠김 → 2등주)', goal: '실전 80점 이상', href: '#train/pair/guide', altHref: '#train/pair/practice', altText: '실전 연습' },
        { k: 'sim:breakout', type: 'sim', tier: 'core', id: 'breakout', min: 80, title: '[스캘핑] 돌파매매 (라운드피겨 · 시가지지 선제돌파)', goal: '실전 80점 이상', href: '#train/breakout/guide', altHref: '#train/breakout/practice', altText: '실전 연습' },
        { k: 'sim:rebreak', type: 'sim', tier: 'opt', id: 'rebreak', min: 80, title: '[스캘핑] 재돌파 · 호가창 눌림목 (물타기 금지)', goal: '실전 80점 이상', href: '#train/rebreak/guide', altHref: '#train/rebreak/practice', altText: '실전 연습' },
      ],
    },
    {
      id: 'st6', no: 6, title: '스캘핑 확장 — 상따 · 시가 베팅 · 종가 · NXT', tag: '⚡ 스캘핑 · 전 구간',
      why: '장전 NXT 프리마켓, 개장 시가 베팅, 10시 전 첫 상따, 15~17시 종가 베팅까지 하루 전 구간을 익힙니다.',
      items: [
        { k: 'lm:L9+L11', type: 'lessonMulti', ids: ['L9', 'L11'], title: '[스캘핑] 상따(L9) · 종가·시가 베팅(L11) 이론', goal: '두 레슨 완료', href: '#learn/L9', altHref: '#learn/L11', altText: 'L11 종가·시가' },
      ],
      drills: [
        { k: 'sim:jongga', type: 'sim', tier: 'core', id: 'jongga', min: 80, title: '[스캘핑] 종가 베팅 (17시 NXT · 08시 거시 반전 청산)', goal: '실전 80점 이상', href: '#train/jongga/guide', altHref: '#train/jongga/practice', altText: '실전 연습' },
        { k: 'sim:sangtta', type: 'sim', tier: 'opt', id: 'sangtta', min: 80, title: '[스캘핑] 상따 매매 (오전 10시 전 1등주 첫 상한가)', goal: '실전 80점 이상', href: '#train/sangtta/guide', altHref: '#train/sangtta/practice', altText: '실전 연습' },
        { k: 'sim:openbet', type: 'sim', tier: 'opt', id: 'openbet', min: 80, title: '[스캘핑] 시가 베팅 (프리마켓 허수 갭 · 신규주)', goal: '실전 80점 이상', href: '#train/openbet/guide', altHref: '#train/openbet/practice', altText: '실전 연습' },
      ],
    },
    {
      id: 'st7', no: 7, title: '스캘핑 상급 — VI · 대장 체인지 · 낙주 · 복기', tag: '⚡ 스캘핑 · 변동성',
      why: '급락 패닉장 낙주 기준과 0.5배속 녹화 복기·성장 로드맵을 정리합니다.',
      items: [
        { k: 'lm:L10+L15', type: 'lessonMulti', ids: ['L10', 'L15'], title: '[스캘핑] 낙주 매매(L10) · 복기 로드맵(L15) 이론', goal: '두 레슨 완료', href: '#learn/L10', altHref: '#learn/L15', altText: 'L15 복기' },
      ],
      drills: [
        { k: 'sim:vi', type: 'sim', tier: 'opt', id: 'vi', min: 80, title: '[스캘핑] VI 대응 (개장 직후 동적 VI · 해제 대응)', goal: '실전 80점 이상', href: '#train/vi/guide', altHref: '#train/vi/practice', altText: '실전 연습' },
        { k: 'sim:leader', type: 'sim', tier: 'opt', id: 'leader', min: 80, title: '[스캘핑] 대장 체인지 (2등주 역전 상한가 대응)', goal: '실전 80점 이상', href: '#train/leader/guide', altHref: '#train/leader/practice', altText: '실전 연습' },
        { k: 'sim:nakju', type: 'sim', tier: 'opt', id: 'nakju', min: 80, title: '[스캘핑] 낙주 매매 (형님주 바닥 · 가짜 바닥 구별)', goal: '실전 80점 이상', href: '#train/nakju/guide', altHref: '#train/nakju/practice', altText: '실전 연습' },
      ],
    },
    {
      id: 'st8', no: 8, title: '대형주 추세추종 — 국면 · 주도주 · JH ZONE · 청산', tag: '📈 대형주 추세',
      why: '코스피 대형주 쏠림장에서도 흔들리지 않도록 정량 필터·지수 국면·JH ZONE·칼손절 4트리거를 익힙니다.',
      items: [
        { k: 'lm:T4+T5', type: 'lessonMulti', ids: ['T4', 'T5'], store: 't-lessons', base: '#t/', title: '[대형주 추세] 정량 필터(T4) · 지수 국면 비중(T5)', goal: '두 레슨 완료', href: '#t/learn/T4', altHref: '#t/learn/T5', altText: 'T5 지수 국면' },
        { k: 'lm:T12+T14', type: 'lessonMulti', ids: ['T12', 'T14'], store: 't-lessons', base: '#t/', title: '[대형주 추세] JH ZONE 타점(T12) · 칼손절 4트리거(T14)', goal: '두 레슨 완료', href: '#t/learn/T12', altHref: '#t/learn/T14', altText: 'T14 칼손절' },
      ],
      drills: [
        { k: 'sc:t-regime', type: 'scene', tier: 'opt', course: 't', id: 't-regime', min: 80, title: '[대형주 추세] 지수 국면 판정 (공격·경계·방어·관망)', goal: '실전 80점 이상', href: '#t/train/scene/t-regime', altHref: '#t/train/scene/t-regime/practice', altText: '실전 평가' },
        { k: 'sc:t-leader', type: 'scene', tier: 'opt', course: 't', id: 't-leader', min: 80, title: '[대형주 추세] 주도주 고르기 (거래대금·시총·수급)', goal: '실전 80점 이상', href: '#t/train/scene/t-leader', altHref: '#t/train/scene/t-leader/practice', altText: '실전 평가' },
        { k: 'sc:t-zone', type: 'scene', tier: 'opt', course: 't', id: 't-zone', min: 80, title: '[대형주 추세] JH ZONE 타점 (15분봉 · 3분봉)', goal: '실전 80점 이상', href: '#t/train/scene/t-zone', altHref: '#t/train/scene/t-zone/practice', altText: '실전 평가' },
        { k: 'sc:t-exit', type: 'scene', tier: 'opt', course: 't', id: 't-exit', min: 80, title: '[대형주 추세] 청산 · 손절 · 수급 이탈 판단', goal: '실전 80점 이상', href: '#t/train/scene/t-exit', altHref: '#t/train/scene/t-exit/practice', altText: '실전 평가' },
      ],
    },
    {
      id: 'st_l1', no: 9, title: '리노 ① — 지수 기준봉 · 스마트머니 · 스윙 ABCD', tag: '🎯 리노 · 일봉·스윙',
      why: '스캘핑과 다른 관점(지수 안에 섹터, 섹터 안에 종목 · 본진은 스윙)을 일봉·스윙 레슨으로 익힙니다.',
      items: [
        { k: 'lm:R1+R2', type: 'lessonMulti', ids: ['R1', 'R2'], store: 'l-lessons', base: '#l/', title: '[리노] 3대 철학(R1) · 차트·HTS 연결(R2)', goal: '두 레슨 완료', href: '#l/learn/R1', altHref: '#l/learn/R2', altText: 'R2 차트 세팅' },
        { k: 'l:R3', type: 'lesson', id: 'R3', store: 'l-lessons', base: '#l/', title: '[리노] 지수 기준봉 · 120선 · 디커플링 (R3)', goal: '레슨 완료', href: '#l/learn/R3' },
        { k: 'lm:R4+R5', type: 'lessonMulti', ids: ['R4', 'R5'], store: 'l-lessons', base: '#l/', title: '[리노] 스마트머니 2패턴(R4) · 거래량 1~3일차(R5)', goal: '두 레슨 완료', href: '#l/learn/R4', altHref: '#l/learn/R5', altText: 'R5 거래량' },
        { k: 'l:R6', type: 'lesson', id: 'R6', store: 'l-lessons', base: '#l/', title: '[리노] 스윙 ABCD · 20일선 기울기 (R6)', goal: '레슨 완료', href: '#l/learn/R6' },
      ],
      drills: [
        { k: 'sc:l-regime', type: 'scene', tier: 'opt', course: 'l', id: 'l-regime', min: 80, title: '[리노] 지수 위치 보고 오늘 비중 정하기', goal: '실전 80점 이상', href: '#l/train/scene/l-regime', altHref: '#l/train/scene/l-regime/practice', altText: '실전 평가' },
        { k: 'sc:l-smart', type: 'scene', tier: 'opt', course: 'l', id: 'l-smart', min: 80, title: '[리노] 스마트머니 2패턴 · 주도주 소멸', goal: '실전 80점 이상', href: '#l/train/scene/l-smart', altHref: '#l/train/scene/l-smart/practice', altText: '실전 평가' },
        { k: 'sc:l-vol3', type: 'scene', tier: 'opt', course: 'l', id: 'l-vol3', min: 80, title: '[리노] 거래량 폭발 1~3일차 · 상한가 이탈', goal: '실전 80점 이상', href: '#l/train/scene/l-vol3', altHref: '#l/train/scene/l-vol3/practice', altText: '실전 평가' },
        { k: 'sc:l-abcd', type: 'scene', tier: 'opt', course: 'l', id: 'l-abcd', min: 80, title: '[리노] ABCD 구간 · D+2 · 20일선 턴', goal: '실전 80점 이상', href: '#l/train/scene/l-abcd', altHref: '#l/train/scene/l-abcd/practice', altText: '실전 평가' },
      ],
    },
    {
      id: 'st_l2', no: 10, title: '리노 ② — 호가 비율 · 관성 단타 · 종가·시초가 · 분할', tag: '🎯 리노 · 실전 대응',
      why: '호가 비율(매도:매수), 관성·털기, 종가베팅 30~50%, 시가갭과 분할·리스크 원칙을 익힙니다.',
      items: [
        { k: 'lm:R7+R8', type: 'lessonMulti', ids: ['R7', 'R8'], store: 'l-lessons', base: '#l/', title: '[리노] 호가창 비율(R7) · 관성·전고점(R8)', goal: '두 레슨 완료', href: '#l/learn/R7', altHref: '#l/learn/R8', altText: 'R8 관성' },
        { k: 'lm:R9+R10', type: 'lessonMulti', ids: ['R9', 'R10'], store: 'l-lessons', base: '#l/', title: '[리노] 종가베팅 30~50%(R9) · 시가갭·디커플링(R10)', goal: '두 레슨 완료', href: '#l/learn/R9', altHref: '#l/learn/R10', altText: 'R10 시가갭' },
        { k: 'lm:R11+R12', type: 'lessonMulti', ids: ['R11', 'R12'], store: 'l-lessons', base: '#l/', title: '[리노] 분할·리스크(R11) · 장세 매트릭스(R12)', goal: '두 레슨 완료', href: '#l/learn/R11', altHref: '#l/learn/R12', altText: 'R12 종합' },
      ],
      drills: [
        { k: 'sim:l-book', type: 'sim', tier: 'core', id: 'l-book', min: 80, title: '[리노] 호가창 비율과 전환점', goal: '실전 80점 이상', href: '#l/train/l-book/guide', altHref: '#l/train/l-book/practice', altText: '실전 연습' },
        { k: 'sim:l-inertia', type: 'sim', tier: 'core', id: 'l-inertia', min: 80, title: '[리노] 관성 · 털기 · 하락 중 함정', goal: '실전 80점 이상', href: '#l/train/l-inertia/guide', altHref: '#l/train/l-inertia/practice', altText: '실전 연습' },
        { k: 'sim:l-jongga', type: 'sim', tier: 'core', id: 'l-jongga', min: 80, title: '[리노] 종가베팅 다음 날 리듬', goal: '실전 80점 이상', href: '#l/train/l-jongga/guide', altHref: '#l/train/l-jongga/practice', altText: '실전 연습' },
        { k: 'sim:l-gap', type: 'sim', tier: 'core', id: 'l-gap', min: 80, title: '[리노] 가는 갭 · 죽는 갭 · 디커플링', goal: '실전 80점 이상', href: '#l/train/l-gap/guide', altHref: '#l/train/l-gap/practice', altText: '실전 연습' },
        { k: 'sim:l-high', type: 'sim', tier: 'opt', id: 'l-high', min: 80, title: '[리노] 전고점 — 보유자 매도 vs 돌파', goal: '실전 80점 이상', href: '#l/train/l-high/guide', altHref: '#l/train/l-high/practice', altText: '실전 연습' },
        { k: 'sim:l-leader', type: 'sim', tier: 'opt', id: 'l-leader', min: 80, title: '[리노] 같은 섹터 새 대장 출현', goal: '실전 80점 이상', href: '#l/train/l-leader/guide', altHref: '#l/train/l-leader/practice', altText: '실전 연습' },
        { k: 'sc:l-split', type: 'scene', tier: 'opt', course: 'l', id: 'l-split', min: 80, title: '[리노] 분할매매 · 리스크 관리', goal: '실전 80점 이상', href: '#l/train/scene/l-split', altHref: '#l/train/scene/l-split/practice', altText: '실전 평가' },
      ],
    },
    {
      id: 'st9', no: 11, title: '최종 정리 & 하루 실전 졸업', tag: '🏆 전 과정 통합',
      why: '절대 금지 10계명으로 배우기를 마무리한 뒤, 나중 훈련의 하루 실전 3단계로 졸업합니다.',
      items: [
        { k: 'l:L16', type: 'lesson', id: 'L16', title: '[스캘핑] 절대 금지 10계명 & 체크리스트 (L16)', goal: '레슨 완료', href: '#learn/L16' },
      ],
      drills: [
        { k: 'day:3', type: 'day', tier: 'grad', lv: 3, min: 75, title: '[하루 실전] 3단계 (실전 · 20초 타이머) 졸업', goal: '75점 이상', href: '#train/day' },
        { k: 'lday:3', type: 'day', tier: 'grad', course: 'l', lv: 3, min: 75, title: '[리노 하루] 3단계 (실전) 졸업', goal: '75점 이상', href: '#l/train/day' },
        { k: 'day:1', type: 'day', tier: 'opt', lv: 1, min: 0, title: '[하루 실전] 1단계 (가이드 모드) 예행연습', goal: '1회 이상 완료', href: '#train/day' },
        { k: 'day:2', type: 'day', tier: 'opt', lv: 2, min: 70, title: '[하루 실전] 2단계 (힌트 모드) 예행연습', goal: '70점 이상', href: '#train/day' },
        { k: 'lday:1', type: 'day', tier: 'opt', course: 'l', lv: 1, min: 0, title: '[리노 하루] 1단계 (가이드) 예행연습', goal: '1회 이상 완료', href: '#l/train/day' },
      ],
    },
  ];

  const TIER_LABEL = { core: '핵심 필수', grad: '최종 졸업', opt: '심화·판독' };
  const TIER_ORDER = { core: 0, grad: 1, opt: 2 };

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
      const all = (MT.store.get('results', []) || []).filter((x) => x.id === it.id);
      const res = all.filter((x) => x.mode !== 'guide');
      const best = res.length ? Math.max(...res.map((x) => x.score)) : null;
      const ok = best != null && best >= it.min;
      return { done: ok, status: best != null ? '실전 최고 ' + best + '점 (' + res.length + '회)' : all.length ? '가이드만 함 — 실전 미완료' : '미완료', nextHref: all.length ? it.altHref : it.href };
    }
    if (it.type === 'day') {
      const dg = it.course === 'l' ? (MT.leenoDay && MT.leenoDay.load ? MT.leenoDay.load() : MT.store.get('l-day-run', { days: [] })) : MT.day && MT.day.load ? MT.day.load() : MT.store.get('day-run', { days: [] });
      const runs = (dg.days || []).filter((d) => d.lv === it.lv);
      const best = runs.length ? Math.max(...runs.map((d) => (d.parts && d.parts.sum) || 0)) : null;
      const ok = best != null && best >= it.min;
      return { done: ok, status: best != null ? '최고 ' + best + '점 (' + runs.length + '회)' : '미완료', nextHref: it.href };
    }
    return { done: false, status: '미완료', nextHref: it.href };
  }

  function summary() {
    let total = 0, done = 0, currentStage = null, nextItem = null;
    let drillTotal = 0, drillDone = 0, coreTotal = 0, coreDone = 0, gradTotal = 0, gradDone = 0;
    const todoDrills = [];

    const stages = STAGES.map((st) => {
      const items = st.items.map((it) => {
        const ev = evalItem(it);
        total++;
        if (ev.done) done++;
        if (!ev.done && !nextItem) { nextItem = { stage: st, item: it, ev: ev }; currentStage = st.id; }
        return { item: it, ev: ev };
      });
      const drills = (st.drills || []).map((it) => {
        const ev = evalItem(it);
        drillTotal++;
        if (ev.done) drillDone++;
        if (it.tier === 'core') { coreTotal++; if (ev.done) coreDone++; }
        if (it.tier === 'grad') { gradTotal++; if (ev.done) gradDone++; }
        if (!ev.done) todoDrills.push({ stage: st, item: it, ev: ev });
        return { item: it, ev: ev };
      });
      const stDone = items.filter((x) => x.ev.done).length;
      const drDone = drills.filter((x) => x.ev.done).length;
      return {
        stage: st, items: items, drills: drills,
        done: stDone, total: items.length, pct: items.length ? Math.round(stDone / items.length * 100) : 100,
        complete: stDone === items.length,
        drillDone: drDone, drillTotal: drills.length,
      };
    });

    todoDrills.sort((a, b) => (TIER_ORDER[a.item.tier] - TIER_ORDER[b.item.tier]) || (a.stage.no - b.stage.no));
    const nextDrill = todoDrills[0] || null;
    const pct = total ? Math.round(done / total * 100) : 0;
    const allGrad = pct >= 100 && coreDone === coreTotal && gradDone === gradTotal;
    const rank = allGrad ? '🏆 실전 마스터 트레이더' : pct >= 100 ? '🎓 이론 마스터 · 실전 훈련 중' : pct >= 75 ? '🔥 상급 이론 완료 중' : pct >= 50 ? '⚡ 중급 이론 진행 중' : pct >= 25 ? '🧭 기본기 완성 중' : '🌱 입문 트레이더';
    return {
      stages: stages, total: total, done: done, pct: pct, rank: rank,
      currentStage: currentStage, nextItem: nextItem,
      drillTotal: drillTotal, drillDone: drillDone,
      coreTotal: coreTotal, coreDone: coreDone,
      gradTotal: gradTotal, gradDone: gradDone,
      nextDrill: nextDrill,
    };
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
  const RESET_KEYS = ['lessons', 'lessonAt', 't-lessons', 't-lessonAt', 'results', 'c-scene', 't-scene', 'h-scene', 'pad', 'hts', 'htsTour', 'htsTourDone', 'day-run', 'day-draft', 'l-lessons', 'l-lessonAt', 'l-scene', 'l-day-run', 'curLastKey', 'curActive'];
  function reset() {
    RESET_KEYS.forEach((k) => MT.store.remove(k));
    const old = typeof document !== 'undefined' && document.getElementById('cur-ribbon');
    if (old) old.remove();
  }
  function findItem(k) {
    for (const st of STAGES) {
      const it = st.items.find((x) => x.k === k);
      if (it) return { stage: st, item: it, kind: 'learn' };
      const dr = (st.drills || []).find((x) => x.k === k);
      if (dr) return { stage: st, item: dr, kind: 'drill' };
    }
    return null;
  }

  function renderRibbon() {
    if (typeof document === 'undefined') return;
    const viewEl = document.getElementById('view');
    if (!viewEl || !viewEl.parentNode) return;
    const old = document.getElementById('cur-ribbon');
    const hash = (location.hash || '#home').replace(/^#/, '');
    if (!isActive() || hash === 'curriculum') { if (old) old.remove(); return; }
    const sum = summary();
    const lastKey = MT.store.get('curLastKey', '');
    const curRef = findItem(lastKey);
    const curEv = curRef ? evalItem(curRef.item) : null;
    const curDone = !!(curEv && curEv.done);
    const isDrill = curRef && curRef.kind === 'drill';
    const nextTarget = isDrill ? sum.nextDrill : (sum.nextItem || sum.nextDrill);
    const label = curRef ? (curRef.stage.no + '단계 · ' + curRef.item.title) : (nextTarget ? nextTarget.stage.no + '단계 · ' + nextTarget.item.title : '전체 마스터 완료!');
    const nextHref = nextTarget ? nextTarget.ev.nextHref : '#curriculum';
    const nextKey = nextTarget ? nextTarget.item.k : '';
    const nextLabel = isDrill ? '다음 훈련 ▶' : (sum.nextItem ? '다음 배우기 ▶' : '핵심 훈련 ▶');

    const bar = h('div', { id: 'cur-ribbon', class: 'cur-ribbon' + (curDone ? ' done' : ''), role: 'region', 'aria-label': '커리큘럼 진행 상태' }, [
      h('div', { class: 'cur-rb-l' }, [
        h('span', { class: 'cur-rb-badge' }, [isDrill ? '▶ 나중 훈련' : '📖 배우기']),
        h('b', { class: 'cur-rb-now' }, [label]),
        curDone ? h('span', { class: 'cur-rb-ok' }, ['✓ 완료!']) : null,
      ].filter(Boolean)),
      h('div', { class: 'cur-rb-m' }, [
        h('div', { class: 'cur-rb-bar' }, [h('i', { style: 'width:' + sum.pct + '%' })]),
        h('span', { class: 'cur-rb-pct' }, ['배우기 ' + sum.pct + '% (' + sum.done + '/' + sum.total + ')']),
      ]),
      h('div', { class: 'cur-rb-r' }, [
        curDone && nextTarget ? h('a', { class: 'btn small cur-rb-next', href: nextHref, onclick: (e) => { e.preventDefault(); goTo(nextHref, nextKey); } }, [nextLabel]) : null,
        h('a', { class: 'btn small ghost', href: '#curriculum' }, ['🎓 커리큘럼']),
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

  const baseOf = (u) => String(u || '').replace(/^#/, '').replace(/\/(guide|practice)(\/.*)?$/, '');
  function onMissionScreen(it, hash) {
    if (hash == null) return true;
    const cur = baseOf(hash);
    const cands = [it.href, it.altHref].concat(it.ids ? it.ids.map((id) => (it.base || '#') + 'learn/' + id) : []).filter(Boolean).map(baseOf);
    return cands.some((c) => cur === c || cur.indexOf(c + '/') === 0);
  }

  function nextCard() {
    if (!isActive()) return null;
    const sum = summary();
    const lastKey = MT.store.get('curLastKey', '');
    const curRef = findItem(lastKey);
    if (curRef && !onMissionScreen(curRef.item, typeof location !== 'undefined' ? location.hash : null)) return null;
    const curEv = curRef ? evalItem(curRef.item) : null;
    const curDone = !!(curEv && curEv.done);

    if (curRef && !curDone) {
      const isMulti = curRef.item.type === 'lessonMulti';
      const goHref = isMulti ? curEv.nextHref : (curRef.item.altHref || curEv.nextHref || curRef.item.href);
      const btnText = isMulti ? '▶ 이어서 남은 레슨으로' : (curRef.item.altHref ? '▶ 바로 실전 평가 도전 (' + curRef.item.goal + ')' : '▶ 미션 다시 도전');
      return h('div', { class: 'cur-end-card' }, [
        h('div', { class: 'cur-end-t' }, [
          h('span', { class: 'cur-rb-badge' }, ['🎓 커리큘럼 진행 중']),
          h('b', null, [isMulti ? '남은 레슨까지 마치면 다음 배우기로 넘어갑니다' : '통과 기준(' + curRef.item.goal + ')을 채우면 완료됩니다']),
        ]),
        h('div', { class: 'c-btns' }, [
          h('a', { class: 'btn big', href: goHref, onclick: (e) => { e.preventDefault(); goTo(goHref, curRef.item.k); } }, [btnText]),
          h('a', { class: 'btn ghost', href: '#curriculum' }, ['🎓 커리큘럼 홈']),
        ]),
      ]);
    }

    if (curDone && curRef.kind === 'learn') {
      if (sum.nextItem) {
        const nh = sum.nextItem.ev.nextHref, nk = sum.nextItem.item.k;
        return h('div', { class: 'cur-end-card done' }, [
          h('div', { class: 'cur-end-t' }, [
            h('span', { class: 'cur-rb-ok' }, ['✓ 배우기 완료']),
            h('b', null, [curRef.stage.no + '단계 완료! (본 과정 ' + sum.pct + '%)']),
          ]),
          h('p', { class: 'muted small' }, ['다음 배우기: ' + sum.nextItem.stage.no + '단계 · ' + sum.nextItem.item.title]),
          h('div', { class: 'c-btns' }, [
            h('a', { class: 'btn big cur-rb-next', href: nh, onclick: (e) => { e.preventDefault(); goTo(nh, nk); } }, ['▶ 다음 배우기로 바로 가기']),
            h('a', { class: 'btn ghost', href: '#curriculum' }, ['🎓 커리큘럼 전체 보기']),
          ]),
        ]);
      }
      const nd = sum.nextDrill;
      return h('div', { class: 'cur-end-card done' }, [
        h('div', { class: 'cur-end-t' }, [
          h('span', { class: 'cur-rb-ok' }, ['🎓 배우기 100% 완료']),
          h('b', null, ['본 과정 ' + sum.total + '개 레슨을 모두 마쳤습니다!']),
        ]),
        h('p', { class: 'muted small' }, [nd ? '이제 나중에 해 볼 훈련으로 손에 익혀 보세요: ' + nd.item.title : '핵심 훈련과 하루 실전까지 모두 마스터했습니다!']),
        h('div', { class: 'c-btns' }, [
          nd ? h('a', { class: 'btn big cur-rb-next', href: nd.ev.nextHref, onclick: (e) => { e.preventDefault(); goTo(nd.ev.nextHref, nd.item.k); } }, ['▶ 핵심 훈련 시작하기']) : null,
          h('a', { class: 'btn ghost', href: '#curriculum' }, ['🎓 커리큘럼 홈']),
        ].filter(Boolean)),
      ]);
    }

    if (curDone && curRef.kind === 'drill') {
      const nd = sum.nextDrill;
      return h('div', { class: 'cur-end-card done' }, [
        h('div', { class: 'cur-end-t' }, [
          h('span', { class: 'cur-rb-ok' }, ['✓ 훈련 통과']),
          h('b', null, [curRef.item.title + ' 완료! (핵심 ' + sum.coreDone + '/' + sum.coreTotal + ' · 졸업 ' + sum.gradDone + '/' + sum.gradTotal + ')']),
        ]),
        nd ? h('p', { class: 'muted small' }, ['다음 추천 훈련: ' + nd.stage.no + '단계 · ' + nd.item.title]) : null,
        h('div', { class: 'c-btns' }, [
          nd ? h('a', { class: 'btn big cur-rb-next', href: nd.ev.nextHref, onclick: (e) => { e.preventDefault(); goTo(nd.ev.nextHref, nd.item.k); } }, ['▶ 다음 훈련으로']) : null,
          h('a', { class: 'btn ghost', href: '#curriculum' }, ['🎓 커리큘럼 훈련 목록']),
        ].filter(Boolean)),
      ]);
    }
    return null;
  }

  let uiTab = null; // 'learn' | 'drill'
  let drillFilter = 'core'; // 'core' | 'grad' | 'all'

  function view(rootEl) {
    const sum = summary();
    const tab = uiTab || (sum.nextItem ? 'learn' : 'drill');
    const tip = MT.tipBtn ? MT.tipBtn('배우기 본 과정을 먼저 순서대로 끝낸 뒤, "나중에 해 볼 훈련"에서 실시간 시뮬레이션과 하루 실전을 골라 손에 익힙니다. 레슨과 겹치는 단순 반복 훈련은 뺐으며, 필요하면 훈련 탭에서 언제든 할 수 있습니다.') : null;

    const resetBtn = (sum.done > 0 || sum.drillDone > 0) ? h('button', { type: 'button', class: 'btn small ghost cur-reset', onclick: (e) => {
      const b = e.currentTarget;
      if (!b.dataset.arm) { b.dataset.arm = '1'; b.textContent = '한 번 더 누르면 레슨·훈련·하루 실전 기록을 지우고 0%로 (되돌릴 수 없음)'; setTimeout(() => { if (b.isConnected) { delete b.dataset.arm; b.textContent = '↺ 처음부터 다시'; } }, 5000); return; }
      reset(); uiTab = null; view(rootEl);
    } }, ['↺ 처음부터 다시']) : null;

    const cta = sum.nextItem ? h('div', { class: 'cur-next' }, [
      h('div', { class: 'cur-next-info' }, [
        h('span', { class: 'cur-next-l' }, [(sum.done > 0 ? '다음 배우기 · ' : '1단계 배우기 시작 · ') + sum.nextItem.stage.no + '단계 ' + sum.nextItem.stage.title]),
        h('b', null, [sum.nextItem.item.title]),
        h('small', { class: 'muted' }, ['현재: ' + sum.nextItem.ev.status]),
      ]),
      h('div', { class: 'cur-next-acts' }, [
        h('a', { class: 'btn big', href: sum.nextItem.ev.nextHref, onclick: () => start(sum.nextItem.item.k) }, [sum.done > 0 ? '▶ 다음 배우기 이어하기' : '▶ 1단계 배우기 시작']),
        resetBtn,
      ].filter(Boolean)),
    ]) : h('div', { class: 'cur-next done' }, [
      h('div', { class: 'cur-next-info' }, [
        h('span', { class: 'cur-next-l' }, ['🎓 배우기 본 과정 100% 완료!']),
        h('b', null, [sum.nextDrill ? '다음 추천 훈련: ' + sum.nextDrill.item.title : '핵심 훈련과 하루 실전까지 모두 졸업했습니다!']),
      ]),
      h('div', { class: 'cur-next-acts' }, [
        sum.nextDrill ? h('a', { class: 'btn big', href: sum.nextDrill.ev.nextHref, onclick: () => start(sum.nextDrill.item.k) }, ['▶ ' + (sum.nextDrill.item.tier === 'grad' ? '하루 실전 졸업 도전' : '핵심 훈련 몰아 하기')]) : h('a', { class: 'btn big', href: '#train/day', onclick: () => start('day:3') }, ['▶ 하루 실전 3단계']),
        resetBtn,
      ].filter(Boolean)),
    ]);

    const hero = h('section', { class: 'cur-hero' }, [
      h('div', { class: 'cur-hero-top' }, [
        h('div', null, [
          h('span', { class: 'cur-rank' }, [sum.rank]),
          h('h1', null, ['마스터 커리큘럼 ', tip]),
        ]),
        h('div', { class: 'cur-pct-box' }, [
          h('b', { class: 'cur-pct' }, [sum.pct + '%']),
          h('small', null, ['배우기 ' + sum.done + ' / ' + sum.total]),
        ]),
      ]),
      h('div', { class: 'cur-bar', role: 'progressbar', 'aria-valuenow': String(sum.pct), 'aria-valuemin': '0', 'aria-valuemax': '100' }, [
        h('i', { style: 'width:' + sum.pct + '%' }),
      ]),
      h('div', { class: 'cur-sub-stats' }, [
        h('span', { class: 'cur-sub-chip' }, ['핵심 훈련 ' + sum.coreDone + '/' + sum.coreTotal]),
        h('span', { class: 'cur-sub-chip' }, ['최종 졸업 ' + sum.gradDone + '/' + sum.gradTotal]),
        h('span', { class: 'cur-sub-chip muted' }, ['전체 나중 훈련 ' + sum.drillDone + '/' + sum.drillTotal]),
      ]),
      cta,
    ]);

    const tabs = h('div', { class: 'cur-tabs', role: 'tablist', 'aria-label': '커리큘럼 보기 전환' }, [
      h('button', { type: 'button', role: 'tab', 'aria-selected': String(tab === 'learn'), class: 'cur-tab' + (tab === 'learn' ? ' on' : ''), onclick: () => { uiTab = 'learn'; view(rootEl); } }, ['📖 배우기 본 과정 (' + sum.done + '/' + sum.total + ')']),
      h('button', { type: 'button', role: 'tab', 'aria-selected': String(tab === 'drill'), class: 'cur-tab' + (tab === 'drill' ? ' on' : ''), onclick: () => { uiTab = 'drill'; view(rootEl); } }, ['▶ 나중에 해 볼 훈련 (' + sum.drillDone + '/' + sum.drillTotal + ')']),
    ]);

    let body;
    if (tab === 'learn') {
      body = h('div', { class: 'cur-stages' }, sum.stages.map((s) => {
        const isNow = sum.currentStage === s.stage.id;
        const cls = 'cur-stage' + (s.complete ? ' complete' : isNow ? ' now' : '');
        return h('details', { class: cls, open: isNow || (!sum.currentStage && s.stage.no === STAGES.length) }, [
          h('summary', { class: 'cur-st-h' }, [
            h('span', { class: 'cur-st-no' }, [s.complete ? '✓' : String(s.stage.no)]),
            h('div', { class: 'cur-st-t' }, [
              h('div', { class: 'cur-st-row' }, [
                h('b', null, [s.stage.no + '단계 · ' + s.stage.title]),
                MT.tipBtn ? MT.tipBtn(s.stage.why) : null,
                h('span', { class: 'cur-st-tag' }, [s.stage.tag]),
                h('span', { class: 'cur-st-prog' }, [s.done + '/' + s.total]),
              ].filter(Boolean)),
            ]),
          ]),
          h('ul', { class: 'cur-items' }, s.items.map(({ item, ev }) => {
            const isTarget = sum.nextItem && sum.nextItem.item.k === item.k;
            return h('li', { class: 'cur-item' + (ev.done ? ' done' : '') + (isTarget ? ' target' : '') }, [
              h('span', { class: 'cur-ck', 'aria-hidden': 'true' }, [ev.done ? '✓' : isTarget ? '▶' : '○']),
              h('div', { class: 'cur-it-b' }, [
                h('b', null, [item.title]),
                h('div', { class: 'cur-it-m' }, [
                  h('span', { class: 'cur-stat' + (ev.done ? ' ok' : '') }, [ev.status]),
                ]),
              ]),
              h('div', { class: 'cur-it-acts' }, [
                ...(item.type === 'lessonMulti' ? item.ids.map((id) => (() => {
                  const fin = !!MT.store.get(item.store || 'lessons', {})[id];
                  return h('a', { class: 'btn small' + (ev.done || fin ? ' ghost' : ''), href: (item.base || '#') + 'learn/' + id, onclick: () => start(item.k), 'aria-label': id + (fin ? ' 완료' : ' 미완료') }, [(fin ? '✓ ' : '') + id]);
                })()) : [
                  h('a', { class: 'btn small' + (ev.done ? ' ghost' : ''), href: item.href, onclick: () => start(item.k) }, [ev.done ? '복습' : '읽기']),
                ]),
              ]),
            ]);
          })),
        ]);
      }));
    } else {
      const fBtn = (k, label) => h('button', { type: 'button', class: 'chip' + (drillFilter === k ? ' on' : ''), 'aria-pressed': String(drillFilter === k), onclick: () => { drillFilter = k; view(rootEl); } }, [label]);
      const filterBar = h('div', { class: 'cur-dfilter' }, [
        fBtn('core', '핵심 필수 (' + sum.coreDone + '/' + sum.coreTotal + ')'),
        fBtn('grad', '최종 졸업 (' + sum.gradDone + '/' + sum.gradTotal + ')'),
        fBtn('all', '전체 (' + sum.drillDone + '/' + sum.drillTotal + ')'),
      ]);

      const groups = sum.stages.map((s) => {
        const list = s.drills.filter(({ item }) => drillFilter === 'all' || item.tier === drillFilter);
        if (!list.length) return null;
        const doneN = list.filter((x) => x.ev.done).length;
        return h('details', { class: 'cur-stage' + (doneN === list.length ? ' complete' : ''), open: true }, [
          h('summary', { class: 'cur-st-h' }, [
            h('span', { class: 'cur-st-no' }, [doneN === list.length ? '✓' : String(s.stage.no)]),
            h('div', { class: 'cur-st-t' }, [
              h('div', { class: 'cur-st-row' }, [
                h('b', null, [s.stage.no + '단계 · ' + s.stage.title]),
                h('span', { class: 'cur-rec' + (s.complete ? ' ready' : '') }, [s.complete ? '✓ 배움 완료' : s.stage.no + '단계 배우기 권장']),
                h('span', { class: 'cur-st-prog' }, [doneN + '/' + list.length]),
              ]),
            ]),
          ]),
          h('ul', { class: 'cur-items' }, list.map(({ item, ev }) => {
            const isTarget = sum.nextDrill && sum.nextDrill.item.k === item.k;
            return h('li', { class: 'cur-item' + (ev.done ? ' done' : '') + (isTarget ? ' target' : '') }, [
              h('span', { class: 'cur-ck', 'aria-hidden': 'true' }, [ev.done ? '✓' : isTarget ? '▶' : '○']),
              h('div', { class: 'cur-it-b' }, [
                h('b', null, [h('span', { class: 'cur-tier ' + item.tier }, [TIER_LABEL[item.tier]]), ' ', item.title]),
                h('div', { class: 'cur-it-m' }, [
                  h('span', { class: 'cur-goal' }, ['기준: ' + item.goal]),
                  h('span', { class: 'cur-stat' + (ev.done ? ' ok' : '') }, [ev.status]),
                ]),
              ]),
              h('div', { class: 'cur-it-acts' }, [
                h('a', { class: 'btn small' + (ev.done ? ' ghost' : ''), href: item.href, onclick: () => start(item.k) }, [item.altHref ? '가이드' : (ev.done ? '다시' : '시작')]),
                item.altHref ? h('a', { class: 'btn small ' + (ev.done ? 'ghost' : 'alt'), href: item.altHref, onclick: () => start(item.k) }, [item.altText || '실전']) : null,
              ].filter(Boolean)),
            ]);
          })),
        ]);
      }).filter(Boolean);

      const foot = h('p', { class: 'muted small cur-omit-note' }, [
        '호가창 둘러보기·클릭 주문·단순 규칙 확인은 레슨에 이미 들어 있어 뺐습니다. 원하면 ',
        h('a', { href: '#train' }, ['훈련 탭']), '에서 언제든 할 수 있습니다.',
      ]);
      body = h('div', { class: 'cur-drills-wrap' }, [filterBar, h('div', { class: 'cur-stages' }, groups), foot]);
    }

    rootEl.replaceChildren();
    MT.put(rootEl, hero, tabs, body);
  }

  MT.curriculum = { STAGES: STAGES, RESET_KEYS: RESET_KEYS, onMissionScreen: onMissionScreen, evalItem: evalItem, summary: summary, isActive: isActive, start: start, stop: stop, reset: reset, renderRibbon: renderRibbon, nextCard: nextCard, view: view };
})(typeof window !== 'undefined' ? window : globalThis);
```

---

## 2. `scalping-trainer/js/lessons.js` (97~105줄 수정 초안)

커리큘럼 진행 중에는 레슨 끝 '배운 것 실습 (선택)'을 접힌 `<details class="l-prac-fold">`로 보여 주어 배우기 흐름이 끊기지 않게 합니다. 일반 모드에서는 기존처럼 펼쳐진 카드를 유지합니다.

```js
        const hasPrac = !!(L.train || L.train2 || sc || L.drill || L.guides);
        const pracBtns = hasPrac ? h('div', { class: 'c-btns' }, [
          L.train ? h('a', { class: 'btn ghost', href: (C.simBase || '#') + 'train/' + L.train + '/guide' }, ['이 장 훈련 해 보기']) : null,
          L.train2 ? h('a', { class: 'btn ghost', href: (C.simBase || '#') + 'train/' + L.train2 + '/guide' }, [MT.scenarioById(L.train2).title + ' 훈련']) : null,
          sc ? h('a', { class: 'btn ghost', href: C.base + 'train/scene/' + sc.id }, [sc.title.replace(/ \(.*\)$/, '') + ' 훈련']) : null,
          L.drill ? h('a', { class: 'btn ghost', href: C.base + 'quiz/drill/' + L.drill }, [C.drillNames[L.drill] + ' 계산 연습']) : null,
        ].concat((L.guides || []).map((g) => h('a', { class: 'btn ghost', href: (g[0][0] === '#' ? '' : C.base) + g[0] }, [g[1]])))) : null;
        const pracDesc = later ? '이 실습은 뒤 레슨 "' + later.title + '" 내용까지 나옵니다. 거기까지 읽고 해도 됩니다.' : '설명을 보면서 따라 하는 방식으로 열립니다.';
        const curOn = !!(MT.curriculum && MT.curriculum.isActive && MT.curriculum.isActive());
        const pracBox = !hasPrac ? null : curOn
          ? h('details', { class: 'l-prac l-prac-fold' }, [h('summary', null, ['이 장 훈련 바로 해 보기 (선택 · 나중에 몰아서 해도 됩니다)']), h('p', null, [pracDesc]), pracBtns])
          : h('div', { class: 'l-prac' }, [h('b', null, ['배운 것 실습 (선택)']), h('p', null, [pracDesc]), pracBtns]);
        MT.put(wrap,
          h('div', { class: 'fb ' + (ok ? 'ok' : 'no') }, [h('b', null, [ok ? '✓ 맞았습니다. ' : '✗ 틀렸습니다. ']), q.why]),
          MT.curriculum && MT.curriculum.nextCard ? MT.curriculum.nextCard() : null,
          h('div', { class: 'c-btns' }, [
            nxt ? h('a', { class: 'btn', href: C.base + 'learn/' + nxt.id }, ['다음 레슨: ' + nxt.title + ' →']) : h('a', { class: 'btn', href: C.base + 'learn' }, ['레슨 목록 →']),
            h('button', { class: 'btn ghost', onclick: () => { i = 0; show(); } }, ['처음부터 다시 읽기']),
          ]),
          pracBox);
```

---

## 3. `scalping-trainer/css/curriculum.css` (끝에 추가 초안)

344px 모바일 가로 넘침 방지, 40px 이상 터치 타깃, 다크 모드 대비 대응을 포함합니다.

```css
/* v24 배우기 중심 커리큘럼 — 보조 지표 · 2탭 · 나중 훈련 필터 · 344px 대응 */
.cur-sub-stats { display: flex; flex-wrap: wrap; gap: 6px; margin: -6px 0 14px; }
.cur-sub-chip { font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 999px; background: #eef3fb; color: var(--ink2, #374151); font-variant-numeric: tabular-nums; }
.cur-sub-chip.muted { background: #f3f4f6; color: var(--muted, #5b6573); }

.cur-tabs { display: flex; gap: 8px; margin: 0 0 14px; flex-wrap: wrap; }
.cur-tab { flex: 1 1 150px; min-height: 44px; padding: 8px 12px; border-radius: 12px; border: 1.5px solid #cbd5e1; background: var(--card, #fff); color: var(--ink2, #374151); font-weight: 800; font-size: 14px; cursor: pointer; text-align: center; }
.cur-tab.on { background: var(--accent2, #2457c5); border-color: var(--accent2, #2457c5); color: #fff; }

.cur-dfilter { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
.cur-dfilter .chip { min-height: 40px; padding: 0 12px; font-size: 13px; }

.cur-tier { display: inline-block; font-size: 11px; font-weight: 800; padding: 2px 7px; border-radius: 999px; margin-right: 4px; vertical-align: 1px; }
.cur-tier.core { background: #dbeafe; color: #1d4ed8; }
.cur-tier.grad { background: #fef3c7; color: #92400e; }
.cur-tier.opt { background: #f1f5f9; color: #475569; }

.cur-rec { font-size: 12px; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: #f1f5f9; color: var(--muted, #5b6573); }
.cur-rec.ready { background: #dcfce7; color: #166534; }
.cur-omit-note { margin: 14px 2px 0; line-height: 1.5; }

.l-prac-fold summary { cursor: pointer; font-weight: 700; min-height: 40px; display: flex; align-items: center; }

@media (max-width: 600px) {
  .cur-it-acts { flex-wrap: wrap; }
  .cur-st-row b { font-size: 15px; }
}

html[data-theme="dark"] .cur-sub-chip { background: #1f2937; color: var(--ink2); }
html[data-theme="dark"] .cur-tab { background: var(--card); border-color: var(--line); color: var(--ink2); }
html[data-theme="dark"] .cur-tab.on { background: #1d4ed8; border-color: #1d4ed8; color: #fff; }
html[data-theme="dark"] .cur-tier.core { background: #1e3a8a; color: #dbeafe; }
html[data-theme="dark"] .cur-tier.grad { background: #78350f; color: #fef3c7; }
html[data-theme="dark"] .cur-tier.opt { background: #1f2937; color: #cbd5e1; }
html[data-theme="dark"] .cur-rec { background: #1f2937; color: #cbd5e1; }
html[data-theme="dark"] .cur-rec.ready { background: #14532d; color: #dcfce7; }
```

---

## 4. 시험 갱신 초안

### 4.1 `scalping-trainer/tests/v12-test.js` (30~76줄 교체 초안)

```js
  // 3단계(v24): 배우기 중심 마스터 커리큘럼 — 본 과정 11단계 18레슨 + 나중 훈련 33개(핵심 10·졸업 2·심화 21), 중복 9개 제외
  const CU = MT.curriculum;
  const sum0 = CU.summary();
  ok(CU.STAGES.length === 11 && sum0.total === 18 && sum0.drillTotal === 33 && sum0.coreTotal === 10 && sum0.gradTotal === 2,
    'v24 curriculum 11 stages 18 learn + 33 later drills',
    CU.STAGES.length + '/' + sum0.total + '/' + sum0.drillTotal + '/' + sum0.coreTotal + '/' + sum0.gradTotal);
  const allLearn = CU.STAGES.flatMap((st) => st.items);
  const allDrills = CU.STAGES.flatMap((st) => st.drills || []);
  ok(allLearn.every((it) => it.type === 'lesson' || it.type === 'lessonMulti'), 'v24 main curriculum has lessons only');
  const omitted = ['hts', 'pad', 'sc:h-sit', 'sc:c-sort', 'sc:c-money', 'sc:c-check', 'sc:c-news', 'sc:c-event', 'sc:l-matrix'];
  const allKeys = allLearn.concat(allDrills).map((x) => x.k);
  ok(omitted.every((k) => allKeys.indexOf(k) < 0), 'v24 duplicate drills excluded from curriculum');
  const lessonIds = MT.courses.s.lessons.map((l) => l.id), lLessonIds = MT.courses.l.lessons.map((l) => l.id), tLessonIds = MT.courses.t.lessons.map((l) => l.id);
  const missing = [];
  for (const it of allLearn.concat(allDrills)) {
    const ids = it.store === 'l-lessons' ? lLessonIds : it.store === 't-lessons' ? tLessonIds : lessonIds;
    if (it.type === 'lesson' && ids.indexOf(it.id) < 0) missing.push(it.k);
    if (it.type === 'lessonMulti') it.ids.forEach((x) => { if (ids.indexOf(x) < 0) missing.push(it.k + ':' + x); });
    if (it.type === 'sim' && !MT.scenarioById(it.id)) missing.push(it.k);
    const scenes = MT.courses[it.course] ? MT.courses[it.course].scenes : [];
    if (it.type === 'scene' && !scenes.some((d) => d && d.id === it.id)) missing.push(it.k);
  }
  ok(!missing.length, 'v24 curriculum mission ids exist in app', missing.join(','));

  const keep = {};
  ['lessons', 't-lessons', 'l-lessons', 'results', 'hts', 'htsTour', 'htsTourDone', 'pad', 'c-scene', 'day-run', 'l-day-run', 'b-lessons', 'b-scene', 'curActive', 'curLastKey'].forEach((k) => { keep[k] = MT.store.get(k, null); });
  CU.reset();
  ok(CU.summary().done === 0 && CU.summary().drillDone === 0, 'v24 curriculum starts at 0 after reset');
  // 1단계 레슨 완료 → 다음 미션이 훈련이 아니라 2단계 레슨인지 검사
  CU.start('lm:L0+L5');
  MT.store.set('lessons', { L0: { correct: true, at: 1 }, L5: { correct: true, at: 2 } });
  const sumAfter1 = CU.summary();
  ok(sumAfter1.done === 1 && sumAfter1.nextItem && sumAfter1.nextItem.item.k === 'lm:L1+L13+L14' && sumAfter1.nextItem.item.type === 'lessonMulti',
    'v24 after stage 1 lesson, next item is stage 2 lesson (not drill)');
  // 8단계 대형주 추세 레슨 저장 키(t-lessons) 인식 검사
  const t45 = CU.STAGES.find((x) => x.id === 'st8').items.find((x) => x.k === 'lm:T4+T5');
  MT.store.set('t-lessons', { T4: { correct: true, at: 1 }, T5: { correct: true, at: 2 } });
  ok(CU.evalItem(t45).done, 'v24 trend lessonMulti uses t-lessons');
  // 나중 훈련 통과가 본 과정 진도율을 오염시키지 않고 drillDone/coreDone만 올리는지 검사
  const judge = CU.STAGES[3].drills.find((x) => x.k === 'sim:judge');
  MT.addResult({ id: 'judge', mode: 'guide', score: 95, at: 0 });
  ok(!CU.evalItem(judge).done && CU.evalItem(judge).nextHref === judge.altHref, 'v24 guide score does not pass sim drill');
  MT.addResult({ id: 'judge', mode: 'practice', score: 80, at: 1 });
  const sumAfterDrill = CU.summary();
  ok(CU.evalItem(judge).done && sumAfterDrill.coreDone === 1 && sumAfterDrill.done === 2, 'v24 drill completion counted separately from main learn progress');
  // 리노 레슨·리노 하루 졸업 검사
  const lr = CU.STAGES.find((x) => x.id === 'st_l1').items.find((x) => x.k === 'lm:R1+R2');
  const ld3 = CU.STAGES[10].drills.find((x) => x.k === 'lday:3');
  MT.store.set('l-lessons', { R1: { correct: true, at: 1 } });
  ok(!CU.evalItem(lr).done && CU.evalItem(lr).nextHref === '#l/learn/R2', 'v24 leeno lessonMulti uses l-lessons');
  MT.store.set('l-day-run', { days: [{ lv: 3, parts: { sum: 75 } }] });
  ok(CU.evalItem(ld3).done, 'v24 leeno day 3 passes at 75');
  MT.store.set('b-lessons', { B1: { correct: true } }); MT.store.set('b-scene', [{ id: 'b-buy', score: 90 }]);
  CU.reset();
  ok(!!MT.store.get('b-lessons', {}).B1 && !MT.store.get('t-lessons', {}).T4 && !CU.isActive(), 'v24 reset clears t-lessons and keeps BK');
  Object.keys(keep).forEach((k) => { if (keep[k] == null) MT.store.remove(k); else MT.store.set(k, keep[k]); });
```

### 4.2 `scalping-trainer/tests/leeno-test.js` (131~140줄 교체 초안)

```js
  // v24: 전체 커리큘럼의 리노 항목(본 과정 레슨 + 나중 훈련)이 실제 레슨·장면·대본을 가리킨다
  const cbad2 = [];
  const allCur = (MT.curriculum.STAGES || []).flatMap((stg) => stg.items.concat(stg.drills || []));
  allCur.forEach((it) => {
    if (it.store === 'l-lessons') (it.ids || [it.id]).forEach((id) => { if (!L.lessons.some((x) => x.id === id)) cbad2.push(it.k); });
    if (it.course === 'l' && it.type === 'scene' && !L.scenes.some((d) => d.id === it.id)) cbad2.push(it.k);
    if (it.type === 'sim' && /^l-/.test(it.id) && !L.scenarios.some((x) => x.id === it.id)) cbad2.push(it.k);
  });
  const lk = allCur.map((i) => i.k);
  ok(MT.curriculum.STAGES && !cbad2.length && new Set(lk).size === lk.length && lk.includes('lday:3') && lk.includes('sim:l-gap'), 'curriculum: leeno items resolve and keys unique', cbad2.join(','));
```
