# v14 최종 코드 리뷰 보고서

- 검수 기준: `before-v14..HEAD` (`docs/review/work/diff-v14-all.txt` 기준, 계획서 `docs/plans/v14_plan.md` 및 12절 포함 · 셸 명령 미실행으로 `git log --oneline -1` 해시는 생략)
- 검수 방식: diff 전체와 관련 원본 파일을 직접 읽어 확인함 (실행 불가 환경이므로 모두 `코드로 확인`)
- 총 항목: 7건 (높음 2 · 중간 4 · 낮음 1)

---

### R1. 첫 가이드 전 기본 힌트(`openBaseHint`)가 카드를 제자리에 배치하지 않고 스페이스바로 시뮬레이션이 뒤에서 재개됨
- 심각도: 높음
- 위치: `js/sim/view.js:383-391`, `js/sim/view.js:571`
- 증상: 2단계(힌트 모드)에서 첫 가이드 시점 전에 `💡 힌트`를 누르면 ① PC 넓은 화면(1060px 이상)에서는 힌트 카드가 오른쪽 해설 칸(`.g-coach`)으로 가지 않고 아래 주문 칸(`.sim-acts`)에 갇히며, 모바일(344px)에서도 `.sim-acts`에 `docked` 클래스가 붙지 않아 매수·매도 단추가 그대로 남아 화면을 차지하고 실수로 주문할 수 있습니다. ② 또한 `guideOn`이 `-1`인 채로 열려 있어, PC에서 스페이스바를 누르면 힌트 카드가 열린 상태로 시뮬레이션이 다시 흐릅니다.
- 재현: 하루 실전 2단계(힌트)에서 초반 첫 가이드가 늦은 판(예: `rebreak:거래량급감방어벽눌림` 0~14초)을 시작하자마자 `💡 힌트` 클릭 → PC(1280px)·모바일(344px)에서 카드 위치와 주문 단추 노출 확인 → PC에서 스페이스바를 누르면 힌트 카드가 열린 채 시계가 다시 흐름.
- 근거:
  - `js/sim/view.js:389`: `dock.hidden = false; showCard(dock);` (`placeCard()`/`toDock(dock)` 호출이 빠져 있음)
  - `js/sim/view.js:571`: `if (k === ' ') { e.preventDefault(); if (guideOn < 0) setPause(!paused); else if (!gWait()) closeGuide(); }` (일시정지 버튼 `:126`과 달리 `dock.hidden`·`calcOn`을 검사하지 않음)
- 확인: 코드로 확인
- 제안: `openBaseHint()` 끝에서 `placeCard()`(또는 `toDock(dock)`)를 호출하고, `onKey`의 스페이스바 분기에서 `!calcOn && dock.hidden`일 때만 `setPause(!paused)`를 실행하게 막습니다.

---

### R2. 새로 연결된 `vi:대장VI` 판에서 1등주와 2등주에 같은 종목 이름이 배정될 수 있음
- 심각도: 높음
- 위치: `js/day/day-run.js:126-143`
- 증상: v14에서 `D.POOL`에 추가된 `vi:대장VI`는 1등주(`lead`)와 2등주(`tgt`) 두 호가창을 나란히 보는 짝꿍 판이지만, `D.namesFor`가 `vi`를 2종목 쌍 대상(`pair`·`pair-vi`·`leader`)으로 처리하지 않습니다. 그래서 1종목 테마가 걸리거나 `r.pick(g.list)`가 첫 종목을 고르면 신호 카드와 두 호가창 모두에 1등주와 2등주가 똑같은 종목 이름으로 나옵니다.
- 재현: 하루 실전(장세 0 또는 2)에서 `vi:대장VI` 판이 나올 때 `D.namesFor(day, round)` 실행 → `g`가 1종목 테마거나 `r.pick(g.list)`가 `g.list[0]`을 뽑으면 `n.lead === n.tgt`가 됨.
- 근거:
  - `js/day/day-run.js:128`: `const g = (round.id === 'pair' || round.id === 'pair-vi' || round.id === 'leader') ? (pairs.length ? r.pick(pairs) : null) : any ? r.pick(any) : null;`
  - `js/day/day-run.js:138-143`: `if (round.id === 'pair' || round.id === 'pair-vi') return { lead: lead.name, tgt: second.name, ... }; ... const x = r.pick(g.list); return { lead: lead.name, tgt: x.name, ... };`
- 확인: 코드로 확인
- 제안: `D.namesFor`에서 `round.id === 'vi' && round.variant === '대장VI'`를 `pair`·`pair-vi`와 같은 2종목 쌍 분기에 넣어 `lead`와 `second`가 항상 서로 다른 종목으로 배정되게 합니다.

---

### R3. `jongga:15시25분_예상가허수취소`에서 15:25 급락 직후 바로 손절하면 오히려 15점 감점됨
- 심각도: 중간
- 위치: `js/sim/scen-day-extra2.js:228-230`, `js/sim/scen-day-extra2.js:252`
- 증상: 예상체결가 급락 구간이 `t = 40~40.8초`인데 `checks.exit`가 `at: 41`에 `early: true`가 빠져 있습니다. 15:25 급락을 보고 40.25~40.75초에 재빨리 `[전량 매도]`를 누른 사용자가 "신호가 나오기 전에 너무 빨리 팔았다"며 탈출 점수 40점 대신 25점(−15점)을 받습니다. 같은 유형인 `jongga:동시호가폭탄`(`js/sim/scen-jongga.js:88`)에는 `early: true`가 있습니다.
- 재현: `jongga:15시25분_예상가허수취소`에서 1·2차 분할 매수 후 `t = 40.0`(15:25) 예상체결가 급락이 보이자마자 `t = 40.5`에 `[전량 매도]` → `MT.scoreRun`(`js/sim/score.js:110-113`)에서 `x < st && !ex.early` 분기로 25점 감점.
- 근거:
  - `js/sim/scen-day-extra2.js:228`: `{ from: 40, to: 40.8, auction: true, pct: 3.8, prog: -6, status: '15:25 예상가 급락', ... }`
  - `js/sim/scen-day-extra2.js:252`: `checks: { entry: { from: 5, to: 30, lateTo: 35 }, split: { by: 30 }, exit: { at: 41, within: 6, label: '15:25 예상가 -3% 훼손' } },`
- 확인: 코드로 확인
- 제안: `checks.exit`의 `at`을 `40`으로 앞당기거나 `scen-jongga.js:88`처럼 `early: true`를 추가합니다.

---

### R4. 다크 모드에서 2단계 힌트 카드의 `스스로 묻기`(`.g-think`) 글자가 거의 보이지 않음
- 심각도: 중간
- 위치: `js/sim/view.js:367`, `css/theme.css:235`, `css/theme.css:498-546`
- 증상: 다크 모드(`data-theme="dark"`)에서는 `--ink`가 밝은 흰색(`#f1f5f9`)으로 바뀌지만 `.g-think`에는 다크 모드 배경 규칙이 없습니다. v14에서 2단계 힌트 카드의 핵심 질문 칸으로 `g-think g-q`를 쓰면서, 다크 모드에서 밝은 연보라 바탕(`#f3f0ff`) 위에 흰색 글자가 겹쳐 읽을 수 없습니다.
- 재현: 다크 모드 켜기 → 하루 실전 2단계(힌트) 매매 판에서 가이드 시점 뒤 `💡 힌트` 클릭 → `스스로 묻기` 영역 확인.
- 근거:
  - `js/sim/view.js:367`: `isHint ? h('p', { class: 'g-think g-q' }, [h('span', { class: 'g-lab' }, ['스스로 묻기']), MT.hintPrompt(scen, g)])`
  - `css/theme.css:235`: `.g-think { margin: 8px 0; padding: 8px 10px; background: #f3f0ff; border-left: 4px solid #7c5cff; ... color: var(--ink); }` (`html[data-theme="dark"]`에 `.g-think` 규칙 없음)
- 확인: 코드로 확인
- 제안: `css/theme.css`의 다크 모드 영역에 `html[data-theme="dark"] .g-think`용 어두운 배경색을 추가합니다.

---

### R5. 집중 연습 추이 탭(`.dy-chip`)이 선택·미선택 모두 채움 파란 단추라 색 농도로만 구분되고 다크 모드 대비가 낮음
- 심각도: 중간
- 위치: `js/day/day-trend.js:58`, `css/day.css:37-38`, `css/theme.css:37, 501`
- 증상: 기법별 추이 탭 단추에 `ghost` 없이 `btn dy-chip`을 써서, 선택 안 된 탭(`var(--accent2)`)과 선택된 탭(`.on`, `var(--accent)`)이 모두 파란 채움 바탕 + 흰 글자로 그려집니다. 선택 상태가 색 농도 차이로만 구분되며, 다크 모드에서는 미선택 탭(`#60a5fa` 위 흰 글자)의 명도 대비도 낮습니다.
- 재현: 집중 연습 1회 이상 완료 → 하루 실전 메뉴(`#train/day`) 또는 기록 탭(`#stats`)의 `📈 집중 연습 실력 추이` 기법 탭 6개 확인.
- 근거:
  - `js/day/day-trend.js:58`: `D.TECH.forEach((t) => chips.append(h('button', { type: 'button', role: 'tab', class: 'btn dy-chip', 'data-t': t[0], ... })))`
  - `css/day.css:37-38`: `.dy-chip { min-height: 44px; font-size: 15px; cursor: pointer; } .dy-chip.on { background: var(--accent); color: #fff; border-color: var(--accent); }`
- 확인: 코드로 확인
- 제안: 추이 탭 단추에 `ghost` 클래스를 붙여(`btn ghost dy-chip`) 미선택은 테두리형·선택(`.on`)은 채움형으로 분명히 구분합니다.

---

### R6. 2단계 힌트 단추 2곳(`💡 힌트`, `💡 장세표 보기 (힌트)`)의 터치 높이가 36px로 40px 미만임
- 심각도: 중간
- 위치: `js/sim/view.js:45`, `js/day/day-market.js:40`, `css/app.css:40`
- 증상: 계획서 6절에서 `💡 힌트` 단추 높이 40px 이상을 기준으로 정했으나, `sim-hint`와 `day-market.js`의 `💡 장세표 보기 (힌트)` 모두 `.btn.small`(`min-height: 36px`)을 그대로 써서 모바일 터치 최소 크기(40px)에 못 미칩니다.
- 재현: 모바일(344px)에서 2단계 하루 실전 ① 전날 장세 판단의 `💡 장세표 보기 (힌트)`와 ④ 매매 화면 상단 `💡 힌트` 단추 높이 확인.
- 근거:
  - `js/sim/view.js:45`: `mode === 'hint' ? h('button', { class: 'btn small ghost sim-hint', 'data-act': 'hint', 'aria-label': '힌트 보기' }, ['💡 힌트']) : null,`
  - `js/day/day-market.js:40`: `L.n === 2 && MT.openMarketGuide ? h('button', { class: 'btn small ghost', onclick: () => { st.hints++; MT.openMarketGuide(); } }, ['💡 장세표 보기 (힌트)']) : null`
  - `css/app.css:40`: `.btn.small { min-height: 36px; padding: 4px 12px; font-size: 14px; }`
- 확인: 코드로 확인
- 제안: `css/sim.css`의 `.sim-hint`(또는 `.sim-ctrl .btn.small`)와 `css/day.css`의 `.dy-stage-h .btn.small`에 `min-height: 40px`을 지정합니다.

---

### R7. `tests/v14-test.js`가 2종목 이름 분리·즉시 손절·기본 힌트 배치/단축키를 검증하지 못함
- 심각도: 낮음
- 위치: `tests/v14-test.js:15-17`, `tests/v14-test.js:41-51`
- 증상: v14 시험이 `vi:대장VI`의 `names.lead !== names.tgt`를 확인하지 않아 R2를 놓쳤고, `jongga:15시25분_예상가허수취소`의 15:25 직후(40.5초) 손절 채점을 검증하지 않아 R3를 놓쳤습니다. 또한 `view.js` 힌트 검증이 단순 문자열 매칭에 그쳐 `openBaseHint()`의 배치 누락과 스페이스바 재개(R1)를 잡지 못했습니다.
- 재현: `tests/v14-test.js:15-17, 41-51` 확인.
- 근거:
  - `tests/v14-test.js:17`: `ok(!/'data-act': 'hint', disabled: true/.test(view) && /if \(i < 0\) \{ openBaseHint\(\); return; \}/.test(view) && ...)`
  - `tests/v14-test.js:51`: `['거래대금부족_상따함정', '이미튄_2등주추격함정'].forEach((v) => { ... })`
- 확인: 코드로 확인
- 제안: `tests/v14-test.js`에 ① `vi:대장VI`의 `names.lead !== names.tgt` 확인, ② `jongga:15시25분_예상가허수취소` 40.5초 즉시 손절 점수 확인, ③ `openBaseHint`의 `placeCard`/`toDock` 호출 및 `onKey` 스페이스바 `dock.hidden` 가드 확인을 추가합니다.

---

## Claude 확인 결과 (2026-12-20)

| 항목 | 판정 | 처리 |
|---|---|---|
| R1 | 맞음 — `openBaseHint`가 `placeCard()`를 부르지 않고, 스페이스바는 칸이 열려 있어도 멈춤을 풂 | 다른 안내와 같은 자리로 배치(주문 단추 접힘), 스페이스바도 칸이 열려 있으면 멈춤 유지 |
| R2 | 맞음 — `namesFor`가 `vi:대장VI`를 두 종목 판으로 보지 않음 | 짝꿍 판과 같은 분기, 한 종목 테마면 새 이름 두 개 |
| R3 | 맞음 — 급락 0.8초 안에 판 사용자가 '너무 빨리 팔았다'로 감점 | 신호 시각을 40.2초로(가격이 이미 무너지는 시점). 40.5초 매도 = 만점 시험 |
| R4 | 맞음 | 다크 모드 `.g-think` 어두운 바탕 |
| R5 | 맞음 | 고르지 않은 탭은 테두리형(ghost), 고른 탭은 채움형 |
| R6 | 맞음 — `.btn.small` 36px | 힌트 단추 2곳 40px (`.btn.small.sim-hint`로 우선순위 맞춤) |
| R7 | 맞음 | R1~R6 시험 추가 |
