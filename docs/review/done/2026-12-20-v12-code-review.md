# v12·v12.5 최종 코드 리뷰 보고서

- 검수 기준: `before-v12..HEAD` (`docs/review/work/diff-v12-all.txt`, 셸 명령 미실행으로 커밋 해시 생략)
- 검수 범위: v12(차트 전일가격 기준선 · 장면 훈련 개편 · 마스터 커리큘럼) 및 v12.5(BK 과정 삭제) 전체 변경분과 연결된 화면·시험 파일

---

### R1. 커리큘럼 홈 `[↺ 처음부터 다시]` 실행 시 화면이 통째로 중복 출력됨
- 심각도: 높음
- 위치: `js/curriculum.js:304`, `js/curriculum.js:318`, `js/curriculum.js:353` (`js/core.js:149`)
- 증상: 커리큘럼 홈(`#curriculum`)에서 `[↺ 처음부터 다시]`를 두 번 눌러 초기화하면 이전 화면이 지워지지 않고, 그 아래에 0% 커리큘럼 홈과 9단계 목록이 한 번 더 붙어 화면이 두 배로 겹칩니다.
- 재현: 미션을 1개 이상 완료한 상태에서 `#curriculum` 접속 → `[↺ 처음부터 다시]` 단추를 두 번 누름.
- 근거: `js/curriculum.js:304` `reset(); view(rootEl);` / `js/curriculum.js:353` `MT.put(rootEl, hero, list);` (`js/core.js:149`의 `MT.put`은 `el.append(...)`만 수행하고 기존 자식을 비우지 않음).
- 확인: 코드로 확인
- 제안: `view(rootEl)` 마지막 줄을 `rootEl.replaceChildren(hero, list);`로 바꾸거나 시작 부분에서 `rootEl.replaceChildren();`을 호출합니다.

### R2. 하루 실전(`#train/day`) 복기 화면에 커리큘럼 다음 미션 카드(`nextCard`) 누락
- 심각도: 중간
- 위치: `js/day/day-view.js:371-428` (`js/curriculum.js:90-95`)
- 증상: 커리큘럼 9단계(하루 실전 1·2·3단계)를 끝까지 마쳐 복기 화면에 도달해도, 다른 완료 화면(레슨·HTS·패드·장면·시뮬)과 달리 커리큘럼 통과·다음 미션·졸업장 카드가 나오지 않아 흐름이 끊깁니다.
- 재현: `#curriculum`에서 9단계 `day:1`~`day:3` 시작 → 하루 실전 한 판을 ⑥ 복기 화면까지 완료.
- 근거: `js/day/day-view.js:371-428` `review()` 안에 `MT.curriculum.nextCard()` 호출이 없음 (`tests/v12-test.js:78`의 검사 목록에도 `js/day/day-view.js`가 빠져 있음).
- 확인: 코드로 확인
- 제안: `js/day/day-view.js`의 `review()` 출력에 `MT.curriculum && MT.curriculum.nextCard ? MT.curriculum.nextCard() : null`을 추가합니다.

### R3. 커리큘럼 진행 중 다른 화면을 끝내면 엉뚱한 미션의 통과/재도전 카드가 표시됨
- 심각도: 중간
- 위치: `js/curriculum.js:231-269`
- 증상: 커리큘럼 모드가 켜진 채 사용자가 메뉴에서 다른 레슨·훈련을 열어 끝내면, 방금 마친 항목이 아니라 마지막으로 저장된 `curLastKey` 기준으로 카드가 뜹니다(예: 레슨 완료 화면에 `실전 80점 이상` 도전 카드가 뜨거나, 실패한 다른 훈련 화면에 이전 미션의 `✓ 미션 통과` 카드가 뜸).
- 재현: `#curriculum`에서 1단계 `pad`(호가창 클릭 주문) 시작 → 리본이 켜진 상태로 주 메뉴 `배우기` → `L3` 레슨 완료 → `L3` 결과 화면에 `실전 통과 기준(실전 80점 이상)` 카드 표시.
- 근거: `js/curriculum.js:234-237` `const lastKey = MT.store.get('curLastKey', ''); const curRef = findItem(lastKey);` — 현재 주소(`location.hash`)가 `curRef` 미션과 일치하는지 확인하지 않음.
- 확인: 코드로 확인
- 제안: `nextCard()`에서 현재 주소가 `curRef` 미션의 주소(`href`/`altHref`/`ids`)와 맞을 때만 현재 미션 판정 카드를 띄우고, 다르면 현재 주소에 맞는 미션을 찾거나 '진행 중인 커리큘럼으로 돌아가기' 안내만 보여 줍니다.

### R4. `css/scene.css`의 `.sc-gd` 기본 규칙이 `@media` 뒤에 있어 태블릿·PC 확대가 무효화됨
- 심각도: 중간
- 위치: `css/scene.css:97-104`, `css/scene.css:122-125`, `css/scene.css:135-139`
- 증상: 장면 훈련의 '대응 가이드' 상자(`.sc-gd`, `.sc-gd-t`, `.sc-gd dt`, `.sc-gd dd`)가 768px 이상 태블릿과 1280px 이상 PC에서도 커지지 않고 모바일 크기(14~15px, 좁은 여백)로 고정됩니다.
- 재현: 화면 너비 768px 또는 1280px 이상에서 장면 훈련 문제를 푼 뒤 '대응 가이드' 상자 확인.
- 근거: `css/scene.css:122-125` `@media (min-width: 1280px) { ... .sc-gd dd { font-size: 17px; ... } }` 뒤에 같은 선택자 가중치로 `css/scene.css:135-139` `.sc-gd { margin: 8px 0; padding: 10px 12px; ... } .sc-gd dd { margin: 0; font-size: 15px; }`가 다시 선언되어 앞의 미디어 쿼리 값을 덮어씀.
- 확인: 코드로 확인
- 제안: `css/scene.css:135-139`의 `.sc-gd` 기본 규칙을 `@media (min-width: 768px)` 블록 위로 옮깁니다.

### R5. 커리큘럼 초기화(`reset`)와 전체 삭제 시 하루 실전 임시 저장(`day-draft`)이 남음
- 심각도: 낮음
- 위치: `js/curriculum.js:176`, `js/app.js:228` (`js/day/day-run.js:225`)
- 증상: 하루 실전을 중간에 나가 임시 저장(`day-draft`)이 있는 상태에서 커리큘럼 `[↺ 처음부터 다시]`나 기록 탭 `[기록 모두 지우기]`를 눌러도 임시 저장이 지워지지 않아, `#train/day`에 들어가면 초기화 전의 `이어하기` 상자가 그대로 남습니다.
- 재현: `#train/day`에서 1단계 1판 진행 후 이탈(`day-draft` 저장) → `#curriculum` `[↺ 처음부터 다시]` 두 번 클릭 → `#train/day` 접속.
- 근거: `js/curriculum.js:176` `RESET_KEYS`와 `js/app.js:228` 삭제 목록에 `'day-run'`만 있고 `'day-draft'`가 없음 (`js/day/day-run.js:225` `const KEY = 'day-run', DRAFT = 'day-draft';`).
- 확인: 코드로 확인
- 제안: `js/curriculum.js:176`의 `RESET_KEYS`와 `js/app.js:228` 삭제 목록에 `'day-draft'`를 추가합니다.

### R6. 다크 모드에서 커리큘럼 파란 배지·현재 단계 번호의 흰 글자 대비 부족
- 심각도: 낮음
- 위치: `css/curriculum.css:29`, `css/curriculum.css:77`, `css/curriculum.css:108-109` (`css/theme.css:500`)
- 증상: 다크 모드에서 초록 배지는 어두운 초록(`#15803d`)으로 보정되었으나, 파란 배지(`.cur-rb-badge`)와 현재 단계 원형 번호(`.cur-stage.now .cur-st-no`)는 밝은 하늘색(`--accent2: #60a5fa`) 배경 위에 흰 글자(`#fff`)가 쓰여 대비가 약합니다(약 2.5:1, WCAG AA 4.5:1 미달).
- 재현: 다크 모드 전환 → `#curriculum`의 현재 단계 번호 원 및 다른 화면 상단 리본의 `🎓 커리큘럼` 배지 확인.
- 근거: `css/theme.css:500` `--accent2: #60a5fa;` / `css/curriculum.css:29,77` `background: var(--accent2, #2457c5); color: #fff;` (다크 모드 배경 보정 없음).
- 확인: 코드로 확인
- 제안: `css/curriculum.css` 다크 모드 구간에 `.cur-stage.now .cur-st-no`, `.cur-rb-badge`, `.cur-it-acts .btn.alt`의 배경을 어두운 파랑(`#1d4ed8` 등)으로 보정합니다.

### R7. 복수 레슨 미션(`lessonMulti`)의 개별 레슨 완료 여부가 색으로만 구분됨
- 심각도: 낮음
- 위치: `js/curriculum.js:342`
- 증상: `L1·L13·L14`처럼 여러 레슨을 묶은 미션에서 일부만 끝냈을 때, 완료된 레슨과 미완료 레슨 단추의 글자가 모두 `L1`, `L13`으로 같고 배경색(`ghost` 클래스)으로만 구분되어 색만으로 상태를 판단해야 합니다.
- 재현: `L1`만 완료한 뒤 `#curriculum` 2단계 첫 미션(`lm:L1+L13+L14`)의 `L1`·`L13`·`L14` 단추 확인.
- 근거: `js/curriculum.js:342` `h('a', { class: 'btn small' + (ev.done || (MT.store.get('lessons', {})[id]) ? ' ghost' : ''), href: '#learn/' + id, onclick: () => start(item.k) }, [id])`
- 확인: 코드로 확인
- 제안: 완료된 개별 레슨 단추 글자에 `✓ `를 함께 표시합니다(예: `(done ? '✓ ' : '') + id`).

### R8. `tests/v12-test.js`의 커리큘럼 검증이 항진식과 누락 경로를 포함함
- 심각도: 낮음
- 위치: `tests/v12-test.js:67-79`
- 증상: `CU.nextCard === CU.nextCard`처럼 항상 참인 식이 들어 있고, `day:2`(70점)·`day:3`(75점) 경계값, `js/day/day-view.js`의 `nextCard` 연결, `view(rootEl)` 재호출 시 중복 여부 검증이 빠져 있어 R1·R2 같은 결함을 잡지 못합니다.
- 재현: `tests/v12-test.js:67-79` 코드 확인.
- 근거: `tests/v12-test.js:73` `ok(CU.isActive() && CU.nextCard === CU.nextCard, 'v12 curriculum start');` / `tests/v12-test.js:78` 5개 파일만 검사(`js/day/day-view.js` 미포함).
- 확인: 코드로 확인
- 제안: `typeof CU.nextCard === 'function'` 확인, `day:2`/`day:3` 경계 점수(69/70·74/75) 검증, `js/day/day-view.js` 연결 검사, `view(rootEl)` 중복 렌더 방지 검증을 추가합니다.

---

## Claude 확인 결과 (2026-12-20, v12.7)

| 항목 | 판정 | 처리 |
|---|---|---|
| R1 | 맞음 | 고침: 커리큘럼 홈을 다시 그리기 전에 비움 (`MT.put`은 덧붙이기만 함) |
| R2 | 맞음 | 고침: 하루 실전 복기 화면에 다음 미션 카드 |
| R3 | 맞음 | 고침: 지금 주소가 진행 중 미션의 화면(가이드·실전·레슨 묶음)일 때만 카드, 다른 화면이면 카드 없음 (리본은 유지) |
| R4 | 맞음 | 고침: 대응 가이드 상자 기본값을 미디어 쿼리 앞으로 옮김 |
| R5 | 맞음 | 고침: 처음부터 다시·기록 모두 지우기에 `day-draft` 포함 |
| R6 | 맞음 | 고침: 다크 모드 파란 배지·현재 단계 번호·실전 단추 배경 #1d4ed8 |
| R7 | 맞음 | 고침: 끝낸 레슨 단추에 ✓와 '완료' 읽어 주기 |
| R8 | 맞음 | 고침: 항상 참인 식 제거, 하루 실전 2·3단계 경계(69/70·74/75), 복기 화면 연결, 다시 그리기 겹침, 미션 화면 판정 시험 추가 |
