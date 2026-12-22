# 검수 보고서: v24.2 원문 내용·영상 단추 + v24.3 배우기 카드 즐겨찾기

- 검수 기준 버전: **확인 불가** (이번 일은 명령 실행이 금지되어 `git log --oneline -1`을 못 했습니다). 기준은 `docs/review/work/v24-3.diff`입니다 (v24.1 뒤 변경).
- 시험(`node tests/run.js`)도 실행하지 못했습니다. 아래는 모두 diff와 원본 줄을 읽어서 확인한 것입니다.
- 읽은 것: diff 전체, `js/lessons.js`, `js/course.js`, `js/app.js`(route·courseUI), `js/curriculum.js`(onMissionScreen·nextCard·view), `js/core.js`(store), 네 과정 라우터(`trend/views.js`, `setup/setup-course.js`, `leeno/course-l.js`, `common/course-c.js`), `js/lesson-guide.js`, `js/market-guide.js`. `js/gate.js`와 키 파일은 열지 않았습니다.

## 요약
고칠 만한 것은 R1 하나입니다 (즐겨찾기로 연 레슨의 확인 문제가 커리큘럼 진행을 바꿉니다). 나머지는 낮음입니다. 경로(주소) 처리와 저장값 깨짐 방어는 잘 되어 있습니다.

---

### R1. 즐겨찾기로 연 레슨에서 확인 문제를 풀면 레슨 완료·학습일·커리큘럼 진행이 바뀝니다
- 심각도: 중간
- 위치: js/lessons.js:93-95 (answer 안), js/lessons.js:98 (nextCard 호출), js/curriculum.js `onMissionScreen` (약 316-321)
- 증상: `#learn/L3/fav/5`처럼 카드만 훑어보려고 연 레슨인데, 마지막 카드에서 `확인 문제 →`를 눌러 답하면 그 레슨이 "완료"로 기록됩니다. 배우기 진도(%)가 오르고, 이어 배우기(`lessonResume`)가 그 레슨을 건너뛰며, 연속 학습일도 갱신됩니다. 화면에는 "공부하던 위치는 그대로입니다"라고 적혀 있어 사용자는 아무것도 안 바뀐다고 믿습니다.
- 재현: 레슨 L3을 읽지 않은 상태에서 L3 카드 하나를 ☆로 담기 → `#fav`에서 `레슨에서 보기 →` → 마지막 카드까지 `다음 →` → 확인 문제 답하기 → `#curriculum` 또는 홈의 레슨 진도 확인.
- 근거: `ls[L.id] = { correct: …, at: Date.now() }; MT.store.set(C.key + 'lessons', ls); if (!peek) MT.lessonSave(C, L, null);` — `peek`는 `lessonSave`에만 걸려 있고 `lessons` 저장과 `MT.markStudy()`에는 안 걸려 있습니다. 또 `onMissionScreen`은 `cur.indexOf(c + '/') === 0`로 비교해서 `learn/L3/fav/5`도 `learn/L3`의 미션 화면으로 봅니다. 그래서 커리큘럼이 켜져 있으면 peek 화면에서도 "✓ 완료! … 다음 배우기로 바로 가기" 카드가 뜹니다. `tests/favorites-test.js`의 시험은 `MT.lessonSave(` 줄 수만 세어서 이 구멍을 못 잡습니다.
- 확인: 코드로 확인
- 제안: peek일 때는 `lessons` 저장·`markStudy`를 하지 않고(정오 표시만), `nextCard()`도 부르지 않습니다. 시험은 `lessons` 저장 줄에도 `peek` 조건이 있는지 보게 넓힙니다. (가이드 모드의 `바로 확인`은 복습 기록(`srs`)에 쓰는데, 이건 퀴즈와 같은 규칙이라 그대로 두어도 됩니다.)

### R2. 즐겨찾기 화면에서 빼기가 다른 탭에서 이미 바뀐 경우, 되돌리기가 거짓으로 보입니다
- 심각도: 낮음
- 위치: js/favorites.js:35-43 (`remove`), 188-192 (`rm` 단추)
- 증상: 다른 탭에서 이미 뺀 카드를 이 탭에서 ★로 빼면, `remove`가 `null`을 돌려주는데도 "뺐습니다 + 되돌리기"가 뜹니다. 되돌리기를 누르면 `restore(null)`은 아무것도 안 하고, 카드는 ★로 다시 보이지만 저장값에는 없습니다.
- 재현: 탭 A·B에서 `#fav`를 연다 → A에서 카드 X를 뺀다 → B에서 같은 X의 ★를 누르고 되돌리기를 누른다 → 새로고침하면 X가 없다.
- 근거: `const gone = remove(it.c, it.l, it.t);` 뒤에 `gone` 검사 없이 `back` 단추를 만들고, `onclick: () => { restore(gone); undo.replaceWith(art); … }`.
- 확인: 코드로 확인
- 제안: `gone`이 `null`이면 되돌리기 단추 없이 "이미 빠진 카드입니다"만 보이게 하고, `restore`가 `false`이면 카드를 되살리지 않습니다.

### R3. 직접 주소로 카드가 0장인 레슨을 `/fav/0`으로 열면 오류가 납니다
- 심각도: 낮음
- 위치: js/lessons.js:43, 55-56 (가이드 모드), 66-68 (한 번에 읽기)
- 증상: `L.cards.length`가 0이면 `i`가 `-1`이 되어 `i < L.cards.length`가 참이고 `L.cards[-1]`이 `undefined`라 `c.b`에서 멈춥니다. 보통 방식(`lessonPos`)은 `i = 0`이라 곧장 확인 문제로 갑니다.
- 재현: 카드가 비어 있는 레슨 id로 `#learn/<id>/fav/0`을 연다. (지금 데이터에 카드 0장 레슨이 있는지는 확인하지 못했습니다. `#fav` 화면 안의 링크는 `resolve`가 `missing`으로 막아서 이 길로는 안 옵니다. 직접 주소 입력·옛 북마크만 해당합니다.)
- 근거: `let i = peek ? Math.min(L.cards.length - 1, +pk[1]) : MT.lessonPos(C, L)`
- 확인: 코드로 확인 (카드 0장 레슨의 존재는 추정)
- 제안: `Math.max(0, Math.min(...))`로 아래쪽도 막습니다. 범위 밖 번호(예: `/fav/99`)는 지금 마지막 카드로 조용히 붙는데, 이것은 괜찮습니다.

### R4. 제목이 바뀐 카드는 별이 "비어 있음"으로 보여, 눌러서 같은 카드가 두 번 담길 수 있습니다
- 심각도: 낮음
- 위치: js/favorites.js:18-21 (`has`), 55-66 (`resolve`의 인덱스 보조 탐색), 69-85 (`btn`)
- 증상: 담아 둔 뒤 카드 제목이 바뀌면 `#fav`에는 "제목 변경" 표시로 나오지만, 레슨 화면의 그 카드는 새 제목으로 찾기 때문에 ☆(미담김)로 보입니다. 누르면 옛 제목 항목과 새 제목 항목이 둘 다 남습니다. 또 인덱스 보조는 카드가 끼어들거나 빠졌으면 전혀 다른 카드를 "같은 자리의 카드"로 보여 줄 수 있습니다 (안내 문구는 있음).
- 재현: 즐겨찾기에 담은 카드의 `t`를 코드에서 바꾼 새 버전을 올린 뒤 그 카드를 연다.
- 근거: `keyOf(c, l, t)`가 제목만으로 열쇠를 만듭니다. 이번 diff에서는 카드 제목 변경이 없어서 지금 당장 생기는 일은 아닙니다 (같은 레슨 안 제목 중복은 `tests/favorites-test.js`가 막고 있습니다).
- 확인: 코드로 확인 (실제 재현은 안 함)
- 제안: 지금은 두어도 됩니다. 제목을 바꿀 때 담긴 항목을 옮기는 규칙만 `docs/`에 적어 둡니다.

### R5. 외부 영상 링크에 `rel="noreferrer"`가 없습니다
- 심각도: 낮음
- 위치: js/lesson-src.js:54 (`rel: 'noopener'`)
- 증상: 새 창으로 YouTube를 열 때 `noopener`만 있어 `Referer`로 앱 주소가 넘어갑니다. 탈취(tabnabbing) 위험은 막혀 있습니다.
- 근거: `target: '_blank', rel: 'noopener'`
- 확인: 코드로 확인
- 제안: `rel: 'noopener noreferrer'`. (시험은 영상 주소 모양만 검사하고 `rel`은 안 봅니다.)

### R6. 접근성: 제목 안의 별 단추가 제목 읽기에 섞이고, 단추 이름과 눌림 상태가 겹칩니다
- 심각도: 낮음
- 위치: js/lessons.js:74, js/lesson-guide.js:59 (`h2` 안에 `fav-btn`), js/favorites.js:72-77 (`sync`)
- 증상: (a) `h2` 안에 단추가 들어가 화면 낭독기가 제목을 "카드 제목 이 카드 즐겨찾기 추가"로 읽습니다. (b) `aria-pressed`를 쓰면서 이름도 "추가/해제"로 바꿔, "즐겨찾기 해제, 눌림"처럼 상태가 두 번 말해집니다. (c) 다크 모드에서 `.fav-btn:hover` 규칙이 `html[data-theme="dark"] .fav-btn`보다 약해 마우스를 올려도 색이 안 바뀝니다 (보기만의 문제).
- 근거: `h('h2', { class: 'lc-h' }, [h('span', { class: 'lc-h-t' }, …), favBtn])`, `el.setAttribute('aria-label', on ? '이 카드 즐겨찾기 해제' : '이 카드 즐겨찾기 추가')` + `aria-pressed`.
- 확인: 코드로 확인 (낭독기 실제 소리는 안 들어 봄: 추정)
- 제안: 이름은 고정("즐겨찾기")하고 `aria-pressed`로만 상태를 알리거나, 단추를 `h2` 밖(같은 줄 flex 묶음)으로 뺍니다.

### R7. 344px 하단 메뉴 칸 높이가 44px에 못 미칠 수 있습니다
- 심각도: 낮음
- 위치: css/favorites.css:3-6
- 증상: 6칸으로 줄이면서 `padding: 4px 1px; font-size: 11px`로 맞췄습니다. 글자 한 줄 + 아이콘(18px) + 위아래 4px이면 칸 높이가 대략 40px 안팎입니다. 시험도 "칸 54×61px"로 적어 두었는데, 61px은 기존 `.nav` 높이 값이 따로 있어야 나오는 수치라 이 CSS만으로는 확인하지 못했습니다.
- 근거: `.nav a { padding: 4px 1px; font-size: 11px; … }`, `.nav a .ni { font-size: 18px; line-height: 1.1; }`
- 확인: 추정 (화면에서 재 보지 못함. 기존 `.nav` 규칙의 `min-height`가 있으면 해당 없음)
- 제안: `.nav a { min-height: 44px }`를 한 줄 더하면 안전합니다.

### R8. "책" 표현을 지우다 남은 곳: `책에는 없음`, 그리고 용어가 섞여 있습니다
- 심각도: 낮음
- 위치: js/market-guide.js:76 (diff 문맥에 그대로 남음), js/lessons-data.js의 L12 `장세별 7대 매매법 ②`의 `tip` ("원문은 …"), js/market-guide.js의 `⚠ 원문과 다른 점` 제목과 안의 문장("정리본은 …")
- 증상: 사용자가 열 수 없는 "책"을 화면에서 없애는 것이 이번 목표인데, 09:05 줄에 `(사용자 기준 · 책에는 없음)`이 남았습니다. 같은 뜻을 어떤 곳은 "원문", 어떤 곳은 "정리본", 어떤 곳은 "책"으로 불러 읽는 사람이 헷갈립니다 (`lesson-src.js`는 "정리본"으로 통일).
- 근거: `['09:05', '삼성전자·SK하이닉스 점검: … (사용자 기준 · 책에는 없음)']` — 이번 diff에서 안 바뀐 문맥 줄. `tests/lesson-src-test.js`의 `cite` 검사는 레슨 카드·`quiz-data.js`·`scene/drills.js`만 훑고 `market-guide.js`는 안 훑습니다.
- 확인: 코드로 확인
- 제안: `책에는 없음` → `정리본에는 없음`, "원문/정리본" 중 하나로 통일, `cite` 시험 대상에 `market-guide.js`를 더합니다. (책 표시를 지워서 뜻이 달라진 문장은 보이는 범위에서는 못 찾았습니다. 아래 "이상 없음" 참고.)

---

## 이상 없음으로 확인한 항목
- **네 과정 라우터**: `trendRoute`·`setupRoute`·`leenoRoute`·`commonRoute` 모두 `learn`이면 `parts[1]`만 레슨 id로 넘기고, 스캘핑은 `parts = all`이라 `#learn/L3/fav/2`도 맞습니다. `lessonView`가 `location.hash`에서 `/fav/숫자`를 읽으므로 과정마다 같은 주소 모양이 동작합니다.
- **보던 위치 보호**: peek일 때 `MT.lessonSave`는 두 곳 모두 `!peek`로 막혀 있습니다 (`js/lessons.js:52`, `:94`). `처음부터 다시 읽기`·`처음부터 보기`는 `i = 0; show()`만 하고 peek라서 저장하지 않습니다. 다음 레슨 링크(`C.base + 'learn/' + nxt.id`)는 `/fav`를 안 붙여 평소처럼 열립니다.
- **잘못된 번호**: `/fav/abc`·`/fav/-1`은 정규식(`\d+$`)에 안 걸려 peek가 아닌 평소 모드로 열리고, 범위 밖 큰 숫자는 마지막 카드로 붙습니다.
- **저장값 깨짐**: `MT.store.get('favorites', [])`는 배열이 아니면 기본값 `[]`로 돌려주고(`core.js` get), `load()`가 `c`·`l`·`t`가 없는 항목을 걸러 냅니다. 모르는 과정·레슨은 `resolve`가 `missing`으로 안전하게 처리합니다.
- **겹침**: 빠르게 두 번 눌러도 `toggle`이 매번 저장값을 새로 읽어 마지막 상태가 일관됩니다. 여러 카드를 차례로 빼고 되돌려도 각 항목이 자기 `at`으로 복원되고 자리 그대로 DOM이 되돌아갑니다. (다른 탭 문제는 R2.)
- **기록 지우기와 즐겨찾기**: 어느 "기록 모두 지우기"도 `favorites` 열쇠를 건드리지 않고, 시험이 같은 것을 확인합니다.
- **`lesson-src.js`**: 열쇠(`레슨id#제목`)가 시험으로 카드와 맞는지 확인됩니다. 대화 상자 안에서 누른 링크는 `hashchange`에서 닫힙니다(`market-guide.js` `close`). 재생 시각은 `&t=…s`로 `watch?v=` 뒤에 붙어 맞고, `v`가 비었거나 `b`가 없어도 `MT.h`가 `null` 자식을 건너뜁니다. 지금 데이터에는 빈 상자(영상 0개)가 없습니다 (시험이 `v` 비었는지 검사). 링크 모양은 `https://www.youtube.com/watch?v=<11자>`만 허용합니다.
- **책 표시 삭제로 뜻이 바뀐 문장**: 이 diff에서 보이는 `lessons-data.js`·`quiz-data.js`·`scene/drills.js`·`market-guide.js`·`scen-vi.js`·`scen-leader.js`의 수정은 모두 "(책 …)" 괄호나 "책 N장은"을 빼거나 "정리본/원문"으로 바꾼 것으로, 숫자·조건은 그대로입니다. (`day-data.js`의 `close` 제목도 같습니다.)
- **다크 모드·344px**: `.fav-*`, `.l-src` 모두 다크 색을 따로 두었고, 목록은 `minmax(0, 1fr)` + `overflow-wrap: anywhere`라 좁은 화면에서 가로로 넘치지 않는 것으로 코드에서 확인했습니다 (실제 화면은 보지 않음: 추정).

## Claude 확인 결과 (2026-12-22) — 리뷰는 Gemini 몫이 9%라 Sonnet이 대신 함
| 항목 | 판단 | 한 일 |
|---|---|---|
| R1 확인 문제로 진도 바뀜 | 맞음 | 즐겨찾기에서 연 레슨은 완료·학습일·다음 카드를 남기지 않음. 브라우저에서 저장값이 그대로인지 확인 |
| R2 다른 탭에서 뺀 카드 되돌리기 | 맞음 | 이미 빠졌어도 되돌리기를 누르면 화면의 항목으로 다시 담음 |
| R3 카드 0장 | 맞음 (지금 그런 레슨은 없음) | 번호 아래쪽도 막음 |
| R4 제목 바뀐 카드 | 맞음, 지금은 둠 | 카드 제목을 바꿀 때 주의 (CHANGELOG에 적음) |
| R5 noreferrer | 안 함 | 넘어가는 것은 앱 주소뿐이고 용어 창 링크와 같은 방식 |
| R6 단추 이름 | 맞음 | 이름은 "즐겨찾기"로 고정, 상태는 aria-pressed로만 |
| R7 메뉴 칸 높이 | 아님 | 344px에서 재 보니 54×61px |
| R8 "책" 남은 곳 | 맞음 | "정리본"으로 통일 |
