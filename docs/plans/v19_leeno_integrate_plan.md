# v19 계획서: 리노 과정 전체 커리큘럼 편입 및 리노 하루 실전 구축

- 작성일: 2026-12-20
- 대상: `scalping-trainer/` (전체 커리큘럼 `js/curriculum.js`, 리노 과정 `js/leeno/`, 하루 실전 `js/day/`)
- 원칙: 기존 매매 채점·돈 계산(`js/sim/score.js`, `js/sim/engine.js`)과 기존 사용자 진행 기록(`lessons`, `results`, `day-run`, `curLastKey`)은 깨지지 않게 유지합니다. 화면 문구에는 사람 이름을 쓰지 않습니다(과정·탭 이름 "리노"만 예외).

---

## 1. 의사결정 ① — 전체 커리큘럼 배치

### 대안 비교

| 안 | 구성 방식 | 장점 | 단점 |
|---|---|---|---|
| **(가) 기존 단계(st2~st8) 분산 편입** | 지수 기준봉→st3, 호가 비율·관성→st4/5, 종가·시가→st6, 분할→st2 등으로 흩어 넣기 | 같은 주제를 한 단계에서 나란히 비교할 수 있습니다. | ① **관점 충돌**: 스캘핑 st7은 낙주 매매를 가르치지만 리노 R8은 낙주 매매를 원칙 배제합니다. 스캘핑 st6 종가 베팅(52주 신고가 돌파형)과 리노 R9(저점 안전구간 30~50% 분할→익일 리듬 불타기)도 구조가 다릅니다. ② **호가 비율 표기 순서 차이**: 스캘핑은 `총매도:총매수`, 리노는 `매수:매도`로 반대 순서여서 한 단계에 섞이면 초보자가 혼동합니다. ③ 기존 st1~st7을 완료한 사용자의 완료 표시(✓)가 단계마다 풀려 피로감이 큽니다. |
| **(나) 리노 전용 2단계 신설 (st8 뒤, 최종 졸업 앞)** | 기존 `st1`~`st8`(HTS·공통·스캘핑·대형주 추세) 유지 → **`st_l1`(9단계: 일봉·스윙) · `st_l2`(10단계: 호가·관성·종가/시가·종합)** 신설 → 기존 `st9`(11단계: 최종 졸업) | ① 이미 `st8`(대형주 추세추종)이 독립 단계로 분리된 기존 커리큘럼 설계와 일관됩니다. ② 스캘핑과 다른 철학("단타는 간식, 본진은 스윙·중장기", 낙주 배제, 종베 30~50%)을 독립된 맥락에서 정리할 수 있습니다. ③ 기존 st1~st8의 항목·`k` 키가 전혀 바뀌지 않아 기존 진행 기록이 100% 보존됩니다. | 전체 단계가 9단계→11단계, 총 미션 수가 37개→58개로 늘어납니다. |

### 추천안: **(나) 리노 전용 2단계(`st_l1`, `st_l2`) 신설 + 최종 졸업(`st9`)에 리노 하루 연결**
- 리노 8단원 구조를 그대로 2등분하여 **9단계(`st_l1`: 1~4부 일봉·지수·종목·ABCD, 8미션)**와 **10단계(`st_l2`: 5~8부 호가·관성·종가/시가·분할·종합, 11미션)**로 배치합니다.
- 기존 최종 졸업 단계는 `id: 'st9'`를 유지하고 표시 번호만 `no: 11`로 바꿉니다. 기존 사용자의 `curLastKey`·`curActive`는 `k` 값으로 항목을 찾으므로(`curriculum.js:167` `findItem`), 기존 항목의 `k`를 유지하면 호환성이 완전히 지켜집니다.

### 커리큘럼 항목 배치표 (신규 21미션: `st_l1` 8 + `st_l2` 11 + `st9` 추가 2)

#### 9단계 (`id: 'st_l1'`, `no: 9`): 리노 ① — 철학 · 지수 기준봉 · 스마트머니 · 스윙 ABCD (`🎯 리노 · 일봉·스윙`)
| `k` | type | 제목 | 통과 기준 | 주소 (`href` / `altHref`) |
|---|---|---|---|---|
| `lm:R1+R2` | `lessonMulti` (`store: 'l-lessons'`, `base: '#l/'`) | `[리노] 3대 철학(R1) · 차트·HTS 연결(R2)` | 두 레슨 완료 | `#l/learn/R1` / `#l/learn/R2` |
| `l:R3` | `lesson` (`store: 'l-lessons'`, `base: '#l/'`) | `[리노] 지수 기준봉 · 120선 · 디커플링 (R3)` | 레슨 완료 | `#l/learn/R3` |
| `sc:l-regime` | `scene` (`course: 'l'`) | `[리노] 지수 기준봉 · 장세별 비중` | 실전 80점 이상 | `#l/train/scene/l-regime` / `#l/train/scene/l-regime/practice` |
| `lm:R4+R5` | `lessonMulti` (`store: 'l-lessons'`, `base: '#l/'`) | `[리노] 스마트머니(R4) · 거래량 1~3일차(R5)` | 두 레슨 완료 | `#l/learn/R4` / `#l/learn/R5` |
| `sc:l-smart` | `scene` (`course: 'l'`) | `[리노] 스마트머니 2패턴 · 주도주 소멸` | 실전 80점 이상 | `#l/train/scene/l-smart` / `#l/train/scene/l-smart/practice` |
| `sc:l-vol3` | `scene` (`course: 'l'`) | `[리노] 거래량 폭발 1~3일차 · 상한가 이탈` | 실전 80점 이상 | `#l/train/scene/l-vol3` / `#l/train/scene/l-vol3/practice` |
| `l:R6` | `lesson` (`store: 'l-lessons'`, `base: '#l/'`) | `[리노] 스윙 ABCD · 20일선 기울기 (R6)` | 레슨 완료 | `#l/learn/R6` |
| `sc:l-abcd` | `scene` (`course: 'l'`) | `[리노] ABCD 구간 · D+2 · 20일선 턴` | 실전 80점 이상 | `#l/train/scene/l-abcd` / `#l/train/scene/l-abcd/practice` |

#### 10단계 (`id: 'st_l2'`, `no: 10`): 리노 ② — 호가창 · 관성 단타 · 종가·시초가 · 종합 (`🎯 리노 · 실전 대응`)
| `k` | type | 제목 | 통과 기준 | 주소 (`href` / `altHref`) |
|---|---|---|---|---|
| `lm:R7+R8` | `lessonMulti` (`store: 'l-lessons'`, `base: '#l/'`) | `[리노] 호가 비율(R7) · 관성·전고점(R8)` | 두 레슨 완료 | `#l/learn/R7` / `#l/learn/R8` |
| `sim:l-book` | `sim` | `[리노] 호가창 비율과 전환점` | 실전 80점 이상 | `#l/train/l-book/guide` / `#l/train/l-book/practice` |
| `sim:l-inertia` | `sim` | `[리노] 관성 · 털기 · 하락 함정` | 실전 80점 이상 | `#l/train/l-inertia/guide` / `#l/train/l-inertia/practice` |
| `sim:l-high` | `sim` | `[리노] 전고점 돌파 — 추격 vs 매도` | 실전 80점 이상 | `#l/train/l-high/guide` / `#l/train/l-high/practice` |
| `lm:R9+R10` | `lessonMulti` (`store: 'l-lessons'`, `base: '#l/'`) | `[리노] 종가 30~50%(R9) · 시가갭(R10)` | 두 레슨 완료 | `#l/learn/R9` / `#l/learn/R10` |
| `sim:l-jongga` | `sim` | `[리노] 종가베팅 다음 날 시초가` | 실전 80점 이상 | `#l/train/l-jongga/guide` / `#l/train/l-jongga/practice` |
| `sim:l-leader` | `sim` | `[리노] 대장주 출현 — 후발주 정리` | 실전 80점 이상 | `#l/train/l-leader/guide` / `#l/train/l-leader/practice` |
| `sim:l-gap` | `sim` | `[리노] 가는 갭 · 죽는 갭 · 디커플링` | 실전 80점 이상 | `#l/train/l-gap/guide` / `#l/train/l-gap/practice` |
| `lm:R11+R12` | `lessonMulti` (`store: 'l-lessons'`, `base: '#l/'`) | `[리노] 분할·리스크(R11) · 장세 매트릭스(R12)` | 두 레슨 완료 | `#l/learn/R11` / `#l/learn/R12` |
| `sc:l-split` | `scene` (`course: 'l'`) | `[리노] 분할매매 · 리스크 관리` | 실전 80점 이상 | `#l/train/scene/l-split` / `#l/train/scene/l-split/practice` |
| `sc:l-matrix` | `scene` (`course: 'l'`) | `[리노] 장세 매트릭스 종합 — 섞어 풀기` | 실전 80점 이상 | `#l/train/scene/l-matrix` / `#l/train/scene/l-matrix/practice` |

#### 11단계 (`id: 'st9'`, `no: 11`): 최종 졸업 — 하루 실전 풀코스 (기존 4미션 + 리노 하루 2미션)
- 기존 `l:L16`, `day:1`, `day:2`, `day:3` 유지
- 추가:
  - `lday:1` (`type: 'day'`, `course: 'l'`, `lv: 1`, `min: 0`): `[리노 하루] 1단계 (가이드 모드) 완주` (`#l/train/day`)
  - `lday:3` (`type: 'day'`, `course: 'l'`, `lv: 3`, `min: 75`): `[리노 하루] 3단계 (실전 · 20초 타이머) 졸업` (`#l/train/day`)

### 저장 키·주소 처리 방법 (`js/curriculum.js`)
1. `evalItem(it)`:
   - `lesson`/`lessonMulti`가 `it.store || 'lessons'`에서 읽고, `nextHref`에 `(it.base || '#') + 'learn/' + firstTodo`를 쓰도록 확장합니다.
   - `day`가 `it.course === 'l'`일 때 `MT.leenoDay ? MT.leenoDay.load() : MT.store.get('l-day-run', { days: [] })`를 읽도록 분기합니다.
   - `scene`(`course: 'l'` → `l-scene`)과 `sim`(`results`에서 `x.id === it.id && x.mode !== 'guide'`)은 기존 코드 그대로 동작합니다.
2. `onMissionScreen(it, hash)` (`curriculum.js:203-208`) 및 `view` 내 `lessonMulti` 칩 렌더 (`curriculum.js:378`):
   - 하드코딩된 `'#learn/'`과 `'lessons'`를 각각 `(it.base || '#') + 'learn/'`과 `it.store || 'lessons'`로 바꿉니다.
3. `RESET_KEYS` (`curriculum.js:162`):
   - `'l-lessons'`, `'l-lessonAt'`, `'l-scene'`, `'l-day-run'`, `'l-day-draft'`를 추가해 "처음부터 다시"가 리노 커리큘럼 기록도 함께 초기화하도록 합니다(`l-srs` 복습 기록은 다른 과정과 마찬가지로 보존).
4. `course-l.js` 주석·문구 정리 (`js/leeno/course-l.js:1-3`):
   - "전체 커리큘럼·길잡이에는 넣지 않는다" 주석을 "전체 커리큘럼(#curriculum) 9~11단계에 통합되며 리노 하루 실전(#l/train/day)과 연동된다"로 수정합니다. (화면 본문에는 해당 문구가 없음을 확인했습니다.)

---

## 2. 의사결정 ② — 하루 실전 연결 방식

### 대안 비교

| 안 | 구성 방식 | 장점 | 단점 |
|---|---|---|---|
| **(가) 기존 하루 실전 `POOL`·`TECH`에 리노 섞기** | `day-run.js`의 `TECH`(6종)에 리노 기법을 추가하고 `POOL` 6대 장세에 `l-book`~`l-gap`을 혼합 | 새 화면 파일 없이 코드량이 적습니다. | ① **흐름 불일치**: 기존 하루 실전은 스캘핑 전날 DB(+15%·500억 1·2등주 서열)와 스캘핑 6대 장세를 전제로 합니다. 리노의 지수 기준봉·스마트머니·거래량 1~3일차·스윙 ABCD·종베 30~50% 익일 리듬을 억지로 끼워 넣으면 앞 단계 판단이 뒤 단계로 이어지지 않습니다. ② **규칙 모순**: 같은 하루에 스캘핑 낙주(매수)와 리노 하락중먹기(낙주 배제)가 공존합니다. ③ **UX 악화**: 신호 카드 선택지가 9~10개로 늘어나 20초 타이머와 344px 화면에서 답답합니다. ④ 기존 `day-run` 도감·기법 정답률·회귀 시험을 건드립니다. |
| **(나) 별도 "리노 하루 실전" 모드 (`#l/train/day`)** | 리노 5단계 흐름을 독립 모드로 구성하되 기존 `MT.trainView`, `MT.day.guide`, `MT.day.LEVELS`, `MT.dailyChart`, `MT.leeno.scenes`를 복사 없이 불러 씀 | ① 리노 원리("지수 안에 섹터, 섹터 안에 종목" → 호가·관성 → 종베 30~50% → 익일 리듬 → 복기)를 한 판으로 온전히 체화합니다. ② 기존 하루 실전(`day-run.js`, `day-view.js`)의 채점·기록·도감을 전혀 건드리지 않습니다. ③ `app.js:255` 라우터가 이미 `#l/train/day`를 `MT.leenoRoute`로 넘겨 주어 `app.js` 수정이 불필요합니다. | 새 파일 2개(`day-l-run.js`, `day-l-view.js`)를 추가해야 합니다. |

### 추천안: **(나) 별도 "리노 하루 실전" 모드 (`#l/train/day`)**

#### 리노 하루 5단계 흐름 (한 판 10~15분)
| 단계 | 시각 | 할 일 | 재사용 모듈 |
|---|---|---|---|
| **① 장 전 지수 국면 · 비중** | 08:30 | 코스피 일봉(지수 기준봉·저항선·이평선) + 수급·해외선물·재료일정 칩을 보고 리노 5대 장세(`MT.leeno.MATRIX`) 중 오늘 국면과 목표 비중 결정 (20점) | `MT.leeno.scenes` (`l-regime` 생성기), `MT.dailyChart`, `MT.day.guide` |
| **② 종목 선별 (일봉·주봉)** | 08:45 | 3~4개 가상 종목 차트(스마트머니 2패턴, 거래량 1~3일차, ABCD 20일선 턴, 주봉 20선 이탈 소멸주)에서 오늘 공략·추적할 종목과 제외할 종목 판별 (20점) | `MT.leeno.scenes` (`l-smart`, `l-vol3`, `l-abcd` 문제 재사용), `MT.dailyChart` |
| **③ 장 초반·장중 실전 판들** | 09:00~11:00 | 기법 이름을 숨기고 시각순으로 섞은 2~4판 진행(1단계 3판 / 2단계 4판 / 3단계 4~5판). 어제 종베(30~50%) 익일 대응(`l-jongga`, `l-leader`) + 시가갭·디커플링(`l-gap`) + 호가·관성·전고점(`l-book`, `l-inertia`, `l-high`). 매 판 "대응 유형(5종) + 비중(4단계)" 고르기 후 매매 화면 실행 (40점) | `MT.trainView`, `MT.scoreRun`, `MT.scenarioById`, `MT.day.LEVELS` |
| **④ 오후 종가 · 오버나이트 점검** | 14:50 | 당일 장세와 미국 선물·기준선(60일선)·윗꼬리 상황을 보고 종가베팅 30~50% 진입 vs 절반 이상 축소·휴식 판정 (10점) | `MT.leeno.scenes` (`l-split`) + `l-jongga:미선물급락` 대본 |
| **⑤ 장 뒤 복기** | 15:30 | 5개 고리 사슬 점수(100점) + 규칙 위반 감점(10점: 연속 손절 브레이크 무시, 매수 우위·하락 중 함정 진입 등) + 가장 약한 고리→리노 레슨/장면/훈련 링크 + 판마다 해설(가이드)·다시 풀기 + 리노 회고 태그 + `MT.curriculum.nextCard()` | `MT.sceneTable`, `MT.curriculum.nextCard` |

#### 도움 3단계 대응
- **1단계 (가이드)**: `MT.day.guide`로 지수·종목·신호 카드를 짚어 주고, 매매 화면은 `MT.trainView(mode: 'guide')`로 멈춰 짚습니다. 기본 3판, 연속 손절 한도 3회.
- **2단계 (힌트)**: 기준 상자는 접힘(ⓘ), 상단에 `💡 장세 매트릭스 보기` 힌트 단추(읽기 전용, 사용 횟수 기록), 매매 화면은 `mode: 'hint'`. 기본 4판.
- **3단계 (실전)**: 도움 없음, 신호 카드 20초 타이머(`dy-timer-w` 재사용), 매매 화면 `mode: 'practice'`, 연속 손절 2회 시 매매 중단(브레이크) 확인. 기본 5판.

#### 새 파일 구성 (모두 700줄 이하, 복사 없이 기존 모듈 호출)
1. `scalping-trainer/js/leeno/day-l-run.js` (약 280~330줄, DOM 의존 없음 → Node 단위 시험 가능)
   - `LTECH`(5종: `book` 호가·관성 / `gap` 시가갭·디커플링 / `jongga` 종베 익일 대응 / `high` 전고점 대응 / `none` 관망·함정 배제), `LSIZES`(4종: `full` 80~100% / `std` 50~70% / `half` 40~50% / `small` 15~20%·소액 / `zero` 안 함), `LPOOL`(5대 장세별 판 후보).
   - `plan(seed, lv, o)`, `buildRound`, `scoreRegime`, `scorePick`, `scoreRound`, `total`, `weakest`, `record`, `load`/`save` (`l-day-run` 최근 30일, `l-day-draft` 임시 저장).
2. `scalping-trainer/js/leeno/day-l-view.js` (약 420~480줄)
   - `#l/train/day` 메뉴(3단계 선택 · 이어하기 · 실력표 · 상황 도감 19종) → 5단계 진행 화면 → 복기·판별 재도전.
   - 기존 `css/day.css`의 `dy-*` 클래스를 그대로 써서 스타일 중복을 없앱니다.

---

## 3. 단계별 구현 순서

> 수량·돈 계산(`js/sim/engine.js`, `js/sim/score.js`)은 한 줄도 수정하지 않습니다.

### 1단계: 커리큘럼 엔진 확장 및 리노 2단계 편입
- **수정 파일**:
  - `scalping-trainer/js/curriculum.js`
    - `L1~L100`: `STAGES`에 `st_l1`(no: 9, 8미션), `st_l2`(no: 10, 11미션) 추가. `st9`를 `no: 11`로 조정하고 `lday:1`, `lday:3` 추가(2단계 완료 전까지는 `l-day-run` 미완료로 안전하게 0% 표시).
    - `L102~L150`: `evalItem`에서 `lesson`/`lessonMulti`가 `it.store || 'lessons'`·`it.base || '#'`를 쓰도록 수정, `day`가 `it.course === 'l'`이면 `l-day-run`을 읽도록 분기.
    - `L162`: `RESET_KEYS`에 `'l-lessons'`, `'l-lessonAt'`, `'l-scene'`, `'l-day-run'`, `'l-day-draft'` 추가.
    - `L203~L208`: `onMissionScreen`의 `ids.map`에 `(it.base || '#') + 'learn/' + id` 적용.
    - `L237`, `L274`, `L295`, `L360`: 하드코딩된 `9단계`·`4개 과정`을 `STAGES.length + '단계'`·`5개 과정(🎯 리노 포함)`으로 수정.
    - `L378`: `lessonMulti` 칩 링크·완료 조회에 `item.store || 'lessons'`와 `item.base || '#'` 적용.
  - `scalping-trainer/js/leeno/course-l.js`
    - `L1~L3`: "전체 커리큘럼에 넣지 않는다" 주석 정리.
- **시험**: Node 스크립트로 `STAGES` 전 항목의 `id`/`href`/`altHref`가 실제 레슨(`MT.lessons`/`MT.leeno.lessons`), 장면(`scenes`), 대본(`MT.scenarioById`)에 존재하는지 검증. 기존 `lessons`·`results`·`day-run` 저장 데이터로 `summary()`를 돌려 기존 st1~st8 진도가 그대로 유지되는지 검증.

### 2단계: 리노 하루 실전 코어(`day-l-run.js`) 작성
- **신규 파일**:
  - `scalping-trainer/js/leeno/day-l-run.js` (약 300줄)
    - 5대 장세별 판 후보(`LPOOL`), `LTECH`/`LSIZES`, `plan(seed, lv, o)`, `buildRound`, `scoreRegime`·`scorePick`·`scoreRound`·`total`·`weakest`, `load`/`save`/`record`/`saveDraft` (`l-day-run`, `l-day-draft`).
- **시험**: Node 스크립트로 5대 장세 × 3단계(총 15조합) `plan()` 실행 → 모든 판이 `MT.scenarioById`로 오류 없이 `build()` 되는지, 장세별 `sizeOk()`가 `MT.leeno.MATRIX` 비중과 일치하는지, 30일 상한 절삭과 점수 합계(0~100)가 맞는지 검증.

### 3단계: 리노 하루 실전 화면(`day-l-view.js`) 및 진입점 연결
- **신규 파일**:
  - `scalping-trainer/js/leeno/day-l-view.js` (약 450줄)
    - 메뉴(단계 선택 · 임시 저장 이어하기 · 실력표 · 19상황 도감), 5단계 흐름(① 지수 국면 → ② 종목 선별 → ③ 장중 판 + `MT.trainView` → ④ 종가/리스크 → ⑤ 복기 + `MT.curriculum.nextCard()`).
- **수정 파일**:
  - `scalping-trainer/js/leeno/course-l.js`
    - `L88~L100` (`home`), `L125~L136` (`trainList`): "📅 리노 하루 실전" 진입 카드 추가.
    - `L139~L163` (`stats`): 리노 하루 실전 요약 표 추가, '이 과정 기록 지우기' 키 목록에 `'l-day-run'`, `'l-day-draft'` 추가.
    - `L165~L174` (`MT.leenoRoute`): `else if (top === 'train' && parts[1] === 'day' && MT.leenoDayView) return MT.leenoDayView(view);` 1줄 추가.
  - `scalping-trainer/index.html`
    - `L161` 부근 (`course-l.js` 앞): `day-l-run.js`, `day-l-view.js` 스크립트 태그 2줄 추가.
  - `scalping-trainer/css/leeno.css` (필요 시 20줄 이내)
    - 리노 하루 종목 선별 카드(일봉 차트 2~3개 나열)의 344px 반응형 여백 보정. (`확인: 추정` — 기존 `css/day.css`의 `dy-*` 클래스만으로 대부분 대응 가능하나 차트 카드 폭은 실제 브라우저 확인 필요)
- **시험**: 브라우저 자동화(Playwright 등)로 `#curriculum` 렌더, `#l/train/day` 1단계 가이드 완주 및 3단계 실전 완주, 커리큘럼 `lday:1`·`lday:3` 통과 반영, 콘솔 오류 0건 확인.

### 4단계: 반응형(6가지 크기) 및 문구 점검
- **점검 대상**: 344×880(초소형 모바일) 포함 6가지 뷰포트에서 `#curriculum`(9~11단계 펼침), `#l/home`, `#l/train`, `#l/train/day`(5단계 각 화면 + 복기)의 가로 넘침(`scrollWidth <= clientWidth`) 0건 확인.
- **문구 점검**: 추가·수정한 모든 파일에서 사람 이름 미포함(과정·탭 이름 "리노"만 예외) 확인.

---

## 4. 시험 계획 요약

| 영역 | 검증 항목 | 통과 기준 |
|---|---|---|
| **커리큘럼 정합성 (Node)** | `STAGES` 모든 항목의 `href`/`altHref` 파싱 및 대상 존재 여부 | 레슨(L0~L16, R1~R12), 장면(`h-*`,`c-*`,`t-*`,`l-*`), 대본(`MT.scenarioById`) 누락·오타 0건 |
| **기존 기록 호환 (Node)** | 기존 `lessons`/`results`/`day-run`/`curLastKey`만 있는 상태에서 `curriculum.summary()` 호출 | `st1`~`st8` 및 `st9` 기존 4미션 완료 상태 100% 보존, `curLastKey` 깨짐 0건 |
| **리노 하루 로직 (Node)** | 5대 장세 × 3단계 `plan()`·`buildRound()`·`total()`·`record()` | 예외 0건, 합계 0~100 범위, `l-day-run` 30일 상한 준수, `l-book`~`l-gap` 19개 변형 전부 도달 가능 |
| **브라우저 E2E** | `#l/train/day` 1단계(가이드) 끝까지 완주, 3단계(실전) 완주, 임시 저장 후 이어하기, `#curriculum` 리본·`nextCard()` 동작 | 콘솔 오류 0건, 완료 후 `curriculum.evalItem` 통과 반영 |
| **화면 6가지 크기** | 344×880 포함 6가지 크기에서 `#curriculum`, `#l/train/day` 전 단계 | 가로 넘침(`scrollWidth > clientWidth`) 0건, 버튼 겹침·잘림 0건 |
| **문구 규칙** | 신규·수정 파일 문자열 검사 | 사람 이름 0건 (탭·과정 이름 "리노"만 예외) |

---
## Claude 메모 (2026-12-20)
- 동의: 커리큘럼 (나) 리노 전용 9·10단계 + 졸업 단계에 리노 하루 1·3단계, 하루 실전은 (나) 별도 리노 하루.
- 바꿈: 리노 하루는 계획서보다 가볍게 — 장 전·종목·종가 전은 리노 장면 문제를 `MT.sceneView(…, o)`로 끼워 쓰고, 장중·다음 날은 `MT.trainView(onFinish)`. 파일 2개 합 약 210줄.
- 안 함: 임시 저장·이어하기(하루가 10~15분으로 짧음), 기법·비중 고르기 카드와 20초 타이머(장중 판 자체가 매매 판단을 채점), 연속 손절 멈춤·규칙 위반 감점(교육자료에 없는 규칙을 만들지 않음), 상황 도감.
