# v17 코드 제안서: 심리·수급 해석 해설 (`MT.psych*`)

> 계획서: [`docs/plans/v17_psych_plan.md`](v17_psych_plan.md)
> 원칙: 기존 엔진(`engine.js`), 채점(`score.js`), 대본(`scenarios.js`, `scen-*.js`)은 건드리지 않는다. 전역 네임스페이스 `MT`와 700줄 파일 한도, 정적 PWA 구조를 그대로 따른다.

---

## 1. 파일 구성 및 700줄 분할 전략

총 13개 훈련 × 101개 상황의 데이터를 한 파일에 넣으면 1,500줄을 넘으므로, **출처 사전 + 공용 로직 + 기법군 3개 파일**로 나눈다.

| 파일 경로 (신규) | 역할 | 예상 줄 수 | 비고 |
|---|---|---:|---|
| `js/sim/psych-sources.js` | 출처 사전(`MT.psychSources`) + 기법 공통 배경(`MT.psychCommon`) | ~140줄 | 원전·문헌 메타, 확인 범위, 화면용 라벨 |
| `js/sim/psych-core.js` | 조회·병합·렌더링 함수(`MT.psychOf`, `MT.psychCard`, `MT.psychTipText`) | ~110줄 | UI 4곳이 공통으로 호출 |
| `js/sim/psych-data-a.js` | 데이터 ①: `jongga`(16), `openbet`(7), `sangtta`(9), `nakju`(7) = **39종** | ~580줄 | 종가·시가·상따·낙주 (오버나잇·급락군) |
| `js/sim/psych-data-b.js` | 데이터 ②: `pair`(6), `pair-vi`(4), `vi`(5), `leader`(4), `breakout`(12), `rebreak`(6) = **37종** | ~560줄 | 짝꿍·VI·대장·돌파·재돌파 (모멘텀군) |
| `js/sim/psych-data-c.js` | 데이터 ③: `strike`(9), `tempt`(14), `judge`(2) = **25종** | ~420줄 | 탈출·유혹·판별 (방어·심리군) |

### `index.html` 로드 위치
`js/sim/variant-info.js`(`index.html:54`) 바로 뒤, `js/sim/view.js`(`index.html:63`) 앞에 5개 스크립트를 순서대로 추가한다.

```html
<!-- index.html:54~55 사이 -->
<script src="js/sim/variant-info.js?v=..."></script>
<script src="js/sim/psych-sources.js?v=..."></script>
<script src="js/sim/psych-core.js?v=..."></script>
<script src="js/sim/psych-data-a.js?v=..."></script>
<script src="js/sim/psych-data-b.js?v=..."></script>
<script src="js/sim/psych-data-c.js?v=..."></script>
```
*(구현 후 `tools/stamp_versions.py`로 `?v=` 해시 갱신)*

---

## 2. 데이터 모양 (Schema)

### 2.1 출처 사전 (`js/sim/psych-sources.js`)
화면에는 `label`만 노출하고, 개인·채널 실명이나 서지 원문은 `ref`·`verified`에 내부 기록용으로 둔다.

```js
(function (root) {
  const MT = root.MT;

  MT.psychSources = {
    src_jg_17: {
      kind: 'practice',                       // 'practice'(실전 원전) | 'lit'(학술 문헌)
      label: '실전 원전 (종배 정석: 재료 선반영·익일 분할)', // 화면 표시용 (실명·채널명 금지)
      ref: '특별강의 #17 정석 종베 (docs/jongga_standard.md 1·2장)',
      verified: 'transcript_summary',         // 'transcript_summary' | 'book_summary' | 'title_only' | 'paper_verified'
    },
    lit_george2004: {
      kind: 'lit',
      label: '행동재무: 52주 신고가 앵커링 (George & Hwang, 2004)',
      ref: 'George & Hwang (2004), The 52-Week High and Momentum Investing, Journal of Finance 59(5)',
      verified: 'paper_verified',
    },
    // ... 나머지 출처 ID
  };

  // 기법 공통 심리·수급 배경 (상황마다 반복하지 않고 1회 정의)
  MT.psychCommon = {
    jongga: '종가 베팅은 마감까지 큰손 수급이 유지된 종목이 다음 날 시초가 주의력 매수와 맞물려 갭을 만드는 구조를 노립니다.',
    pair: '짝꿍매매는 1등주가 상한가에 잠겨 거래가 막힐 때, 사지 못한 대기 자금이 같은 테마 2등주로 단기 이동하는 대체 수요를 노립니다.',
    // ... 13개 기법 전체
  };
})(typeof window !== 'undefined' ? window : globalThis);
```

### 2.2 상황별 심리·수급 데이터 (`js/sim/psych-data-a/b/c.js`)
```js
(function (root) {
  const MT = root.MT;
  const P = MT.psychData = MT.psychData || {};

  P.jongga = {
    '갭상승': {
      mind: '52주 신고가 바로 아래에서 밀리지 않고 마감하면, 기존 보유자는 본전 매물 압박이 적어 팔 이유가 줄어들고 장중에 놓친 매수 대기자는 "내일 더 비싸지기 전에 사야겠다"는 조급함을 느낍니다.',
      flow: '큰손(외국인·기관 프로그램)이 마감까지 물량을 쥐고 넘어가면 매도 호가가 얇아진 상태에서 다음 날 시초가에 개인의 주의력 매수가 겹쳐 갭상승이 나오기 쉽습니다.',
      why: '밤사이 수익은 시초가 부근에 집중되는 경향이 있고 전날 산 외국인·기관이 갭상승에서 차익 실현에 나서는 일이 잦으므로, 09:00~09:30에 절반을 먼저 확정하고 나머지는 시가 이탈을 기준선으로 끊는 것이 합리적입니다.',
      trap: '재료가 이미 장중에 과도하게 선반영됐거나 밤사이 미국장·업종 악재가 나오면 시초가부터 갭하락으로 시작해 시가 대응이 통하지 않을 수 있습니다.',
      sources: ['src_jg_17', 'src_bible', 'lit_george2004', 'lit_lou2019', 'lit_berkman2012'],
    },
    // ... 나머지 15개 상황
  };
})(typeof window !== 'undefined' ? window : globalThis);
```

### 2.3 공용 조회·렌더링 함수 (`js/sim/psych-core.js`)
| 함수 | 시그니처 | 역할 |
|---|---|---|
| `MT.psychOf` | `(scenId, variant) => { common, mind, flow, why, trap, sources } \| null` | `MT.psychData[scenId][variant]`와 `MT.psychCommon[scenId]`, `MT.psychSources`를 해석해 반환. 없으면 `null`. |
| `MT.psychCard` | `(h, scenId, variant, opt) => HTMLElement \| null` | `<details class="psych-box ...">` 생성. `opt`: `{ cls: 'r-psych' \| 'g-psych' \| 'dy-psych', open: boolean, compact: boolean }`. |
| `MT.psychTipText` | `(scenId, variant) => string` | `MT.tipBtn` 말풍선/시트용 간결 텍스트(4문장 요약 + 출처 라벨). |

`MT.psychCard`가 만드는 DOM 구조 예시:
```html
<details class="psych-box r-psych" open>
  <summary>왜 이렇게 대응하나 (심리·수급)</summary>
  <p class="psych-common">종가 베팅은 마감까지 큰손 수급이 유지된 종목이...</p> <!-- compact:true일 땐 생략 -->
  <dl class="psych-dl">
    <div><dt>참여자 심리</dt><dd>...</dd></div>
    <div><dt>가격·수급 흐름</dt><dd>...</dd></div>
    <div><dt>대응이 맞는 이유</dt><dd>...</dd></div>
    <div class="psych-trap"><dt>틀리는 경우(함정)</dt><dd>...</dd></div>
  </dl>
  <p class="psych-src">근거: 실전 원전 (종배 정석: 재료 선반영·익일 분할) · 행동재무: 52주 신고가 앵커링 (George &amp; Hwang, 2004)</p>
</details>
```

---

## 3. 화면에 붙이는 위치 (`파일:줄`)

### 3.1 가이드 말풍선 — `js/sim/view.js:367` (가이드 모드 전용, 힌트·실전 제외)
- **현재 코드 (`js/sim/view.js:367`)**:
  ```js
  isHint ? h('p', { class: 'g-think g-q' }, [h('span', { class: 'g-lab' }, ['스스로 묻기']), MT.hintPrompt(scen, g)])
         : h('details', { class: 'g-why' }, [h('summary', null, ['왜 그런가요?']), h('p', null, [g.why])]),
  ```
- **추가 위치**: `js/sim/view.js:367` 바로 다음 줄 (`368` 삽입).
- **제안 코드**:
  ```js
  !isHint && MT.psychCard ? MT.psychCard(h, scen.id, built.variantName, { cls: 'g-psych', open: false, compact: true }) : null,
  ```
- **동작 보장**:
  - `mode === 'guide'`일 때만(`!isHint`) 기존 `'왜 그런가요?'` 아래에 **접힌 상태**로 별도 항목이 붙는다.
  - `mode === 'hint'`(2단계 힌트)에서는 `isHint === true`이므로 생성되지 않는다.
  - `mode === 'practice'`에서는 `openGuide()` 자체가 호출되지 않는다.

### 3.2 훈련 결과·복기 화면 — `js/sim/view.js:607~608` (모든 모드 종료 후)
- **현재 코드 (`js/sim/view.js:607~611`)**:
  ```js
  h('ul', { class: 'r-items' }, res.items.map((it) => h('li', { class: it.mark === '✓' ? 'ok' : it.mark === '✗' ? 'no' : 'mid' }, [h('b', null, [it.mark + ' ']), it.text]))),
  h('details', { class: 'r-review', open: mode !== 'guide' }, [
  ```
- **추가 위치**: `r-items`(`607`)와 `r-review`(`608`) 사이.
- **제안 코드**:
  ```js
  MT.psychCard ? MT.psychCard(h, scen.id, built.variantName, { cls: 'r-psych', open: mode !== 'guide' }) : null,
  ```
- **효과**: 실전 연습·힌트 모드를 끝낸 직후에는 기본으로 펼쳐져 있어 복기 집중도가 높고, 가이드 모드에서는 이미 판 중에 볼 수 있었으므로 접힌 상태로 결과창 길이를 깔끔하게 유지한다.

### 3.3 하루 실전 복기 화면 — `js/day/day-view.js:425~445`
1. **`replayList()` (`js/day/day-view.js:425~433`)**:
   - 현재 각 판 행(`.dy-rp`)은 `[제목, 해설 버튼, 다시 풀기 버튼]`으로 구성되어 있다(`427~429`).
   - 장중 판(`x.id`, `x.variant`)과 종가 베팅(`day.close.id`, `st.close.variant`) 각각에 **`심리` 토글 버튼**(또는 `MT.psychCard`를 `.dy-rp` 아래 접이식으로 붙이거나 `MT.tipBtn(MT.psychTipText(x.id, x.variant))` 배치)을 추가한다.
   - 추천: 모바일 좁은 폭에서도 버튼 3개가 넘치지 않도록, 각 `.dy-rp` 항목을 `<div class="dy-rp-wrap">`으로 감싸고 `심리` 버튼을 누르면 바로 아래에 `MT.psychCard(h, x.id, x.variant, { cls: 'dy-psych', open: true })`가 토글되게 한다.
2. **`replay()` 다시 풀기 결과 (`js/day/day-view.js:439~443`)**:
   - 현재 `dy-card` 안에 `다시 풀기 ○○점`과 `r-items`만 표시된다(`440`).
   - `r-items` 바로 아래에 `MT.psychCard(h, targetId, r.built.variantName, { cls: 'r-psych', open: true })`를 함께 렌더링한다.

### 3.4 훈련 목록 '상황 고르기' — `js/app.js:146~163`
- **현재 코드 (`js/app.js:154`)**:
  ```js
  desc.textContent = v ? (info[v] ? info[v][1] : '') + ' · 결말을 알고 시작합니다' : '매번 상황이 바뀝니다. 실전 연습은 무작위를 권합니다.';
  ```
- **변경 위치**: `js/app.js:154` (상황 설명 `desc` 갱신 시점).
- **제안 동작**:
  - `v`가 빈 문자열(`무작위`)이면 지금과 동일하게 텍스트만 표시한다.
  - 특정 상황 `v`를 선택했을 때 `MT.psychTipText && MT.psychTipText(s.id, v)`가 있으면 `desc` 내용을 `MT.put`으로 채우면서 끝에 `MT.tipBtn(MT.psychTipText(s.id, v))`를 붙인다.
  - PC에서는 클릭 시 바로 옆 말풍선(`.pop`), 휴대폰에서는 하단 시트(`#sheet`)로 떠서 기존 UI 패턴과 100% 일치한다.

---

## 4. 스타일 추가 (`css/sim.css`)

- **`css/sim.css:131~133`** (`.g-why` 근처) 및 **`css/sim.css:174~176`** (`.r-review` 근처)에 아래 클래스를 추가한다.
- 기존 `'왜 그런가요?'`(노란 계열 `#fffdf3`)와 시각적으로 구분되도록, 심리·수급 해설은 차분한 청회색 톤(`#f5f7fc` / 테두리 `#cbd6ec`)을 쓴다.

```css
/* 심리·수급 해석 별도 항목 */
.psych-box { margin: 8px 0 10px; border: 1px solid #cbd6ec; background: #f5f7fc; border-radius: 10px; padding: 6px 10px; font-size: 14px; }
.psych-box summary { cursor: pointer; font-weight: 700; color: #24447a; min-height: 30px; display: flex; align-items: center; }
.psych-box.g-psych { margin: 4px 0 6px; padding: 4px 8px; }
.psych-common { margin: 4px 0 6px; color: #3c4654; font-size: 13px; border-bottom: 1px dashed #d5dfef; padding-bottom: 6px; }
.psych-dl { margin: 6px 0 4px; display: grid; gap: 5px; }
.psych-dl dt { font-weight: 700; color: #1f3a68; font-size: 13px; }
.psych-dl dd { margin: 1px 0 0; color: #2a3340; line-height: 1.5; }
.psych-dl .psych-trap dt { color: #8a2d00; }
.psych-src { margin: 6px 0 2px; font-size: 12px; color: var(--muted); }
```

---

## 5. 자동 시험 제안 (`tests/test_psych.js` 또는 기존 Node 시험 통합)

기존 Node 기반 시험 러너에 아래 검증 스위트를 추가한다.

```js
// 1. 전수 커버리지 + 스키마 검증
const FORBIDDEN_ADVICE = /반드시\s*(오른|수익|성공)|무조건\s*(수익|상승|오른)|100%\s*(승률|수익)|확정\s*수익|매수\s*추천|지금\s*사세요/;
const FORBIDDEN_NAMES = /만쥬|수급단타왕|디앤서|전황/; // 화면 노출 텍스트 한정

MT.scenarios.forEach((sc) => {
  assert(MT.psychCommon[sc.id], `공통 배경 누락: ${sc.id}`);
  sc.variants.forEach((v) => {
    const p = MT.psychOf(sc.id, v);
    assert(p, `심리 해설 누락: ${sc.id}/${v}`);
    ['mind', 'flow', 'why', 'trap'].forEach((k) => {
      assert(typeof p[k] === 'string' && p[k].length >= 15 && p[k].length <= 240, `길이 위반: ${sc.id}/${v}.${k}`);
      assert(!FORBIDDEN_ADVICE.test(p[k]), `금지 표현 적발: ${sc.id}/${v}.${k}`);
      assert(!FORBIDDEN_NAMES.test(p[k]), `화면 실명 적발: ${sc.id}/${v}.${k}`);
    });
    assert(Array.isArray(p.sources) && p.sources.length >= 1, `출처 누락: ${sc.id}/${v}`);
    p.sources.forEach((s) => {
      assert(s && s.label && s.verified, `출처 메타 불완전: ${sc.id}/${v}`);
      assert(!FORBIDDEN_NAMES.test(s.label), `출처 라벨 실명 적발: ${s.label}`);
    });
  });
});

// 2. 파일 줄 수 700줄 제한 검증
['psych-sources.js', 'psych-core.js', 'psych-data-a.js', 'psych-data-b.js', 'psych-data-c.js']
  .forEach((f) => assert(lineCount('js/sim/' + f) <= 700, `700줄 초과: ${f}`));

// 3. 스포일러 방지(DOM) 검증 (브라우저/E2E 시험)
// - mode: 'hint' 및 'practice' 진행 중: box.querySelector('.g-psych') === null
// - finish() 이후: box.querySelector('.r-psych') !== null
```

---

## 6. 구현 시 주의사항 체크리스트
- [ ] `scen-day-extra*.js`의 `extend()`가 실행된 뒤에도 모든 `sc.variants`가 `MT.psychData`에 1:1 매핑되는지(총 101개) 확인한다.
- [ ] `view.js`에서 `openGuide()`의 PC 2열 그리드(`.d-guide.has-calc`) 안에 `.g-psych`가 들어가도 계산표(`.g-calc`)와 겹치지 않도록 `grid-column: 1` 규칙을 유지한다(`css/sim.css:138`).
- [ ] `app.js`의 `variantPicker()`에서 `MT.tipBtn`을 다시 그릴 때 기존 열려 있는 `.pop`을 닫아 중복 말풍선이 남지 않게 한다.
- [ ] 모든 작업 완료 후 `tools/stamp_versions.py`로 캐시 버전 해시를 갱신한다.
