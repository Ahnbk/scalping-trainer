# v19~v24 통합 리뷰 (버전끼리 맞물리는 곳)

- 검수 기준 버전: `70d315e` (v24)
- 대상: `docs/review/work/diff-v19-v24.txt` 및 연동 파일(`js/app.js`, `js/core.js`, `js/curriculum.js`, `js/lessons.js`, `js/lesson-guide.js`, `js/lessonfig/fig-view.js`, `js/terms/terms-view.js`, `js/case/case-view.js`, `js/leeno/day-l-run.js`, `js/leeno/day-l-view.js`, `js/leeno/course-l.js`, `js/sim/view.js`, `js/scene/view.js`, `js/day/day-run.js`, `sw.js`, `index.html`, `tests/*.js`)

---

### R1. 스캘핑 홈 '훈련 평균'과 '기록 모두 지우기'에 리노 과정 훈련 기록(`l-*`)이 섞임
- 심각도: 중간
- 위치: `js/app.js:28-30`, `js/app.js:239` (비교: `js/leeno/course-l.js:3`, `js/leeno/course-l.js:164`)
- 증상: 리노 과정의 움직이는 훈련(`l-book` 등 6개)을 풀면 스캘핑 홈의 '훈련 평균'에 리노 점수가 섞여 계산됩니다. 또한 스캘핑 기록 화면에서 '기록 모두 지우기'를 누르면 리노의 레슨·장면·리노 하루 기록은 남는데 리노의 움직이는 훈련 기록(`results` 안 `l-*`)만 함께 지워집니다.
- 재현: `#l/train/l-book/practice`를 1회 끝낸 뒤 `#home`을 열면 '훈련 평균'이 바뀝니다. 이어서 `#stats`에서 '기록 모두 지우기'를 두 번 누르고 `#l/stats`로 가면 움직이는 훈련 기록이 모두 사라져 있습니다.
- 근거:
  ```js
  // js/app.js:28-30
  const res = MT.store.get('results', []);
  const recent = res.slice(-20);
  // js/app.js:239
  ['results', 'srs', 'lessons', 'lessonAt', 'days', 'day-run', 'day-draft', 'curLastKey', 'curActive'].forEach((k) => MT.store.remove(k));
  ```
- 확인: 코드로 확인
- 제안: `js/app.js`의 홈 평균은 `!/^l-/.test(r.id)`로 거르고, 스캘핑 기록 지우기도 `js/leeno/course-l.js:164`와 반대로 `results`에서 `l-*`만 남기고 스캘핑 항목만 지우도록 맞춥니다.

### R2. `results` 300건·하루 기록 30일 상한에 밀려 이미 통과한 커리큘럼 훈련이 미완료로 되돌아감
- 심각도: 중간
- 위치: `js/core.js:90-97`, `js/curriculum.js:182-194`, `js/leeno/day-l-run.js:77-79`, `js/day/day-run.js:249-250`
- 증상: v19에서 리노 훈련 6개가 추가되면서 스캘핑 10개 + 리노 6개(가이드·실전 모두)가 `results` 한 배열(최대 300건)을 나눠 씁니다. 한 훈련을 반복해 총 300건을 넘기면 예전에 80점 이상으로 통과한 다른 훈련 기록이 앞에서 밀려나 커리큘럼에서 '미완료'로 바뀝니다. 하루 실전(`day-run`)·리노 하루(`l-day-run`)도 3단계만 30회 넘게 하면 1·2단계 통과 기록이 밀려납니다.
- 재현: `sim:judge`를 80점 이상 통과한 뒤 다른 훈련(예: `l-book`)을 300회 저장하거나, `day:1`·`lday:1` 완주 뒤 3단계를 30회 기록한 뒤 `#curriculum`을 확인합니다.
- 근거:
  ```js
  // js/core.js:90-94 (참고: 같은 파일 addScene은 id당 30건으로 따로 제한)
  MT.MAX_RESULTS = 300;
  MT.addResult = function (r) { ... while (list.length > MT.MAX_RESULTS) list.shift(); ... };
  // js/leeno/day-l-run.js:79
  if (g.days.length > 30) g.days = g.days.slice(-30);
  ```
- 확인: 코드로 확인
- 제안: `MT.addResult`를 `addScene`처럼 `id`(또는 `id+mode`)별 최근 N건 보관으로 바꾸거나, 훈련·단계별 최고 점수를 별도 객체에 누적해 `curriculum.evalItem`이 함께 보도록 합니다.

### R3. 오프라인(`sw.js`)에서 늦게 불러오는 `js/case/case-charts.js`가 미리 캐시되지 않고 버전 교체 시 캐시 정리가 어긋남
- 심각도: 중간
- 위치: `sw.js:6-13`, `sw.js:50-55`, `js/case/case-view.js:6`, `js/case/case-view.js:18`
- 증상: 앱을 설치·갱신한 뒤 사례 차트를 열기 전에 오프라인이 되면 `case-charts.js`가 캐시에 없어 모든 사례 차트와 용어 확대 봉이 뜨지 않습니다(글만 표시). 또한 `CASE_V`가 16진수(`98b30e9c`)라 `sw.js`의 `\?v=\d+$` 정리 규칙에 걸리지 않아 버전이 바뀔 때마다 예전 `case-charts.js`(약 150~240KB)가 캐시에 계속 남습니다. 반대로 `CASE_V`가 우연히 숫자만으로 바뀌면 다음 새로고침 때 `index.html` 목록에 없다는 이유로 방금 캐시한 파일이 삭제됩니다.
- 재현: 온라인에서 앱 첫 화면만 연 뒤 오프라인으로 전환해 `#l/learn/R4` 4번째 카드나 용어 창을 엽니다. 또는 `CASE_V`를 바꾼 뒤 재접속해 Cache Storage를 확인합니다.
- 근거:
  ```js
  // sw.js:7, 12
  const urls = [...html.matchAll(/(?:src|href)="([^"#]+\.(?:js|css)\?v=\d+)"/g)].map((m) => m[1]);
  for (const k of await cache.keys()) if (/\.(js|css)\?v=\d+$/.test(k.url) && !keep.has(k.url)) await cache.delete(k);
  // js/case/case-view.js:6, 18
  const CASE_V = '98b30e9c'; ... s.src = 'js/case/case-charts.js?v=' + CASE_V;
  ```
- 확인: 코드로 확인
- 제안: `sw.js`가 `case-charts.js`의 현재 `CASE_V` 경로를 알거나 구버전 `case-charts.js?v=[0-9a-f]+`를 교체 정리하도록 맞추고, `sw.js:53`의 `fetch(req)` 실패 시 `.catch(() => Response.error())`로 안전하게 돌려줍니다.

### R4. 사례 차트(`caseChartBox`)를 닫거나 카드를 넘겨도 `window`의 `resize` 리스너가 바로 떨어지지 않음
- 심각도: 낮음
- 위치: `js/case/case-view.js:56-74` (호출: `js/lessons.js:73`, `js/lesson-guide.js:59`, `js/cases.js:60`, `js/scene/view.js:84`)
- 증상: 사례 차트가 있는 레슨 카드·장면 문제·사례 화면을 보고 다른 카드나 화면으로 이동해도 `window`에 붙은 `resize` 리스너(`place`)가 바로 해제되지 않습니다. 창 크기를 바꾸기 전까지 닫힌 차트의 DOM(`plot`·`stage`·`box`)이 클로저에 붙잡힌 채 누적됩니다.
- 재현: 창 크기를 바꾸지 않고 `#l/learn/R4` 등 사례 차트가 있는 카드와 다른 화면을 여러 번 오갑니다.
- 근거:
  ```js
  // js/case/case-view.js:59, 71-73
  if (!plot.isConnected) return offResize && offResize();
  requestAnimationFrame(place);
  window.addEventListener('resize', place);
  ```
- 확인: 코드로 확인
- 제안: `js/lessonfig/fig-view.js`처럼 `window` `resize` 대신 `ResizeObserver`를 쓰거나, 정리 함수를 노출해 카드·화면 전환 시 `offResize()`를 호출합니다.

### R5. `localStorage`에 형식이 깨진 JSON(`"null"`, `days: null` 등)이 있으면 커리큘럼·리노 하루 화면이 멈춤
- 심각도: 낮음
- 위치: `js/core.js:76-78`, `js/curriculum.js:154-156`, `js/curriculum.js:175`, `js/curriculum.js:182`, `js/leeno/day-l-run.js:74`, `js/leeno/day-l-view.js:24-25`
- 증상: `localStorage`에 문법은 맞지만 형식이 다른 JSON 값(`lessons`가 `"null"`, `results`가 `"{}"`, `l-day-run`이 `{"days":null}`)이 들어 있으면 `MT.store.get`이 기본값 대신 그 값을 그대로 돌려주어, `#curriculum`·`#l/train/day`·`#l/train` 진입 시 `TypeError`로 화면이 멈춥니다.
- 재현: 콘솔에서 `localStorage.setItem('scalping-trainer:lessons', 'null')` 또는 `localStorage.setItem('scalping-trainer:l-day-run', '{"days":null}')`을 넣고 `#curriculum`이나 `#l/train/day`로 이동합니다.
- 근거:
  ```js
  // js/core.js:77
  try { const v = ls.getItem(PFX + key); return v == null ? dflt : JSON.parse(v); } catch (e) { return dflt; }
  // js/curriculum.js:154-156
  const lessons = MT.store.get(it.store || 'lessons', {}); ... const ok = !!lessons[it.id];
  // js/leeno/day-l-run.js:74 & js/leeno/day-l-view.js:24
  LD.load = () => Object.assign({ level: 1, days: [] }, MT.store.get(KEY, {})); ... const days = g.days.slice(-10).reverse();
  ```
- 확인: 코드로 확인
- 제안: `MT.store.get`에서 `dflt`가 배열·일반 객체일 때 파싱 결과 형식이 다르면 `dflt`를 돌려주고, `LD.load()`에서도 `Array.isArray(g.days)`를 확인해 복구합니다.

### R6. 훈련 화면(`trainView`) 가이드가 뜬 직후 0.5초 안에 화면을 떠나면 `ghostHand` 타이머가 남아 실행될 수 있음
- 심각도: 낮음
- 위치: `js/sim/view.js:387`, `js/sim/view.js:417`, `js/sim/view.js:654`
- 증상: 가이드 모드에서 주문 안내가 뜬 직후 350~500ms 안에 다른 화면으로 이동하면, `cleanup()`이 `guideOn`을 `-1`로 내리지 않아 지연 타이머(`setTimeout`)가 끝난 뒤에도 `demo(g.wait)`를 실행해 `ghostHand` 요소를 다시 만들 수 있습니다.
- 재현: 가이드 모드 훈련에서 매수·매도 가이드가 뜬 직후 0.5초 안에 상단 메뉴로 `#home`에 이동합니다.
- 근거:
  ```js
  // js/sim/view.js:387
  if (!isHint && bookMode && !fold && MT.ghostHand) setTimeout(() => { if (guideOn === i) demo(g.wait); }, 500);
  // js/sim/view.js:654
  return function cleanup() { ended = true; if (ob) ob.stop(); dimOthers(null); if (strip2) strip2.remove(); if (hand) hand.remove(); ... };
  ```
- 확인: 코드로 확인
- 제안: `cleanup()`에서 `guideOn = -1;`을 함께 초기화하고, `setTimeout` 콜백에서 `!ended && guideOn === i`를 확인합니다.

### R7. 통합 시험에 빠진 경계·연동 검증 항목
- 심각도: 낮음
- 위치: `tests/leeno-test.js:115-130`, `tests/v12-test.js:35-115`
- 증상: ① `LD.record`(30일 상한·70점 이상 단계 승급)·`LD.weakest`·`LD.parts` 부분 점수(종가 5점 + 다음 날 15점) 검증이 없습니다. ② `localStorage`에 `"null"`이나 형식 오류 값이 들었을 때 `curriculum.summary()`·`leenoDay.load()`가 멈추지 않는지 시험이 없습니다. ③ `app.js` 스캘핑 홈 평균·삭제에서 `l-*` 격리 및 `sw.js`의 `case-charts.js?v=` 캐시 규칙 시험이 없습니다.
- 재현: `tests/leeno-test.js`와 `tests/v12-test.js`의 시험 코드 확인.
- 근거:
  ```js
  // tests/leeno-test.js:124-126 (100점·0점만 검사, LD.record·LD.weakest 미검사)
  const full = LD.parts({ pre: { right: 1, n: 1 }, pick: { right: 3, n: 3 }, rounds: [{ score: 100 }], close: { right: 1, n: 1 }, next: { score: 100 } });
  const zero = LD.parts({ rounds: [] });
  ```
- 확인: 코드로 확인
- 제안: `tests/leeno-test.js`에 `LD.record`·`LD.weakest`·부분 점수 시험을, `tests/v12-test.js`에 깨진 저장값·`l-*` 격리·`sw.js` 캐시 정리 시험을 추가합니다.

---

## 이상 없음으로 확인한 항목
- **가이드 읽기 × 용어 단추 × 그림 × 사례 차트 충돌**: `MT.termize(body)` 뒤에 `MT.lessonSteps(body)`가 `innerHTML`을 다시 써도 `.term[data-term]`은 문서 클릭 위임으로 정상 동작합니다. `lesson-guide.js:76`과 `fig-view.js:98` 모두 `ev.target.closest('a,button')`을 걸러 용어 단추 클릭이 줄 넘김이나 번호 선택을 방해하지 않습니다. `terms-view.js`의 `tm-wrap`(`z-index: 900`)은 고정 그림(`lf-pin`, `z-index: 4`) 위에 뜨며, `hashchange`와 `Escape`로 창과 `keydown` 리스너가 정상 정리됩니다. `fig-view.js`의 `ResizeObserver`도 `!box.isConnected` 시 `ro.disconnect()`로 정리됩니다.
- **리노 하루(`day-l-run.js` · `day-l-view.js`) 채점·중단·화면 정리**: `LD.parts`는 지수 20 · 종목 20 · 장중 40 · 종가 5 + 다음 날 15 = 100점으로 합산되며, `ratio`/`avg` 모두 빈 값·0 나눗셈을 막고 있습니다. 도중 '그만'을 누르면 `LD.record`가 불리지 않고, `trainView`의 `ended` 가드로 같은 판이 두 번 저장되지 않습니다. `MT.leenoDayView`가 `stop()`을 돌려주어 화면 이탈 시 하위 `sceneView`/`trainView`가 정상 정리됩니다.
- **커리큘럼 v24 × 리노·추세 연동 및 처음부터 다시**: `RESET_KEYS`에 `l-lessons`·`l-lessonAt`·`l-scene`·`l-day-run`·`t-lessons`·`t-lessonAt` 등 v19~v24 키가 빠짐없이 들어 있고, `onMissionScreen`·`nextCard`·`nextAfter`에서 `#l/learn/`·`#t/learn/`·`#l/train/day` 판정이 맞게 동작합니다.
- **오프라인 기본 자산(`index.html` × `sw.js`)**: v19~v24에 추가된 CSS 4개·JS 9개는 모두 `index.html`에 `?v=숫자` 형식으로 실려 있어 `sw.js`의 `cacheAssetsFrom` 대상에 정상 포함됩니다(`case-charts.js` 제외, R3 참고).

---

## Claude 확인 결과 (v24.1)
| 항목 | 판정 | 처리 |
|---|---|---|
| R1 리노 훈련 기록 섞임 | 맞음 | 홈 평균에서 `l-*` 제외, 스캘핑 지우기는 `l-*`를 남김 (브라우저에서 눌러 확인) |
| R2 통과 기록 유실 | 맞음 (실행으로 재현, Claude C1과 같음) | `MT.trimKeepBest` |
| R3 사례 자료 오프라인·정리 | 맞음 (Claude C2와 같음) | `<link data-lazy>` + sw.js 정리 규칙. `fetch` 실패에 `.catch` 추가는 안 함: 지금도 결과가 같은 네트워크 오류임 |
| R4 resize 리스너 잔존 | 맞음 | `ResizeObserver`로 바꿔 차트가 화면에서 빠지면 스스로 멈춤 |
| R5 깨진 저장값 | 맞음 (4가지 모두 재현) | `MT.store.get`이 모양이 다르면 기본값, 하루 기록 `days`·`tech`·`codex`·`reflect` 확인 |
| R6 떠난 뒤 손 모양 타이머 | 맞음 (코드로 확인) | `demo()`가 끝난 화면이면 바로 돌아감 |
| R7 시험 빠짐 | 맞음 | `tests/review-v24-test.js` 13개 |
