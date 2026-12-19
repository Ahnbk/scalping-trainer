# v13 코드 제안서

기준: `scalping-trainer` v12.7 vs `AGscalping-trainer` 직접 대조 (`docs/plans/v13_plan.md`와 짝).
원칙: 직접 확인한 `파일:줄`만 적고, 확인하지 못한 값은 `확인: 추정`으로 표시합니다.

---

## 1. 기본안 (권장): 포크 이식 코드 변경 없음 (0건)

포크(`AGscalping-trainer`)의 `js/` · `css/` · `index.html`을 본 앱(`scalping-trainer`)과 전수 대조한 결과, **옮길 가치 높음·중간 항목은 0건**입니다. 아래 파일들은 본 앱이 이미 더 나은 상태이므로 수정하지 않습니다.

- `js/sim/panels.js:173-181`: 본 앱 유지 (실제 키움 기준선 `'전일가격'` + `measureText` 우측 잘림 방지).
- `js/market-guide.js:107-109`: 본 앱 유지 (거래대금 기준 주의 문구 + `#train/day` 정상 링크; 포크는 깨진 `#day`).
- `js/sim/scen-day-extra.js:237,347,407,635,685`: 본 앱 유지 (보유 손익 0% 시작 안내 + `'차트의 시가 점선 이탈'` 중복 키 수정).
- `js/app.js:232,243`: 본 앱 유지 (전체 삭제 시 `day-draft`·`curLastKey`·`curActive` 포함 + `#b/` 홈 리다이렉트).
- `js/setup/setup-course.js:1`: 본 앱 유지 (`네 번째 과정` 주석 갱신).
- `css/scene.css:86-90,147-154`: 본 앱 유지 (`.sc-gd` 미디어 쿼리 순서 수정 + 다크 모드 대비 보정).
- `css/curriculum.css:20,51,58,86,88,107-111`: 본 앱 유지 (40px+ 터치 크기 보정 + 좁은 화면 줄바꿈 + 다크 모드 대비).
- `css/trend.css:42`: 본 앱 유지 (BK 전용 CSS 7줄 제거 완료).
- `js/sim/view.js` · `js/day/*` · `js/sim/sound.js` · `js/common/taboo.js` · `js/curriculum.js` · `js/scene/view.js`: 본 앱 유지 (v11.5·v12 반영 완료).
- `js/formats-data.js` · `js/pad/view.js` · `js/hts/hts-view.js`: 내용 동일 (줄바꿈 CRLF/LF 차이만).

---

## 2. 선택안 (사용자 결정 시): 오프라인 Pretendard 글꼴 내장

> [!IMPORTANT]
> 포크 `index.html:15-16`의 외부 CDN(`cdn.jsdelivr.net`)은 오프라인 원칙에 어긋나므로 **넣지 않습니다.** 사용자가 Pretendard 글꼴 적용을 선택한 경우에만 아래 1단계 변경을 적용합니다.

### 1단계 — 저장소 내 글꼴 배치 · CSS 연결 · 오프라인 캐시 추가

#### (1) 새 파일 추가
- `fonts/PretendardVariable.woff2` (Pretendard v1.3.9 가변 woff2 파일, `확인: 추정` — 실제 내려받은 파일명·크기 확인 후 경로 일치시킬 것)
- `fonts/LICENSE` (SIL OFL 1.1 라이선스 파일, `확인: 추정`)

#### (2) `css/theme.css` — `@font-face` 선언 추가
- 바꿀 파일: `css/theme.css`
- 함수/위치: 본 앱 지금 줄 `css/theme.css:15-17`
  ```css
  /* 현재 (css/theme.css:15-17) */
  }
  body { font-family: 'Pretendard Variable', 'Pretendard', 'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', system-ui, sans-serif; letter-spacing: -0.015em; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
  h1 { font-size: 26px; font-weight: 800; letter-spacing: -0.03em; }
  ```
- 바꿀 내용 (`body` 바로 위에 `@font-face` 1블록 추가, `font-family` 선언은 본 앱 `css/theme.css:16`에 이미 있으므로 그대로 유지):
  ```diff
   }
  +@font-face {
  +  font-family: 'Pretendard Variable';
  +  font-weight: 45 920;
  +  font-style: normal;
  +  font-display: swap;
  +  src: url('../fonts/PretendardVariable.woff2') format('woff2-variations');
  +}
   body { font-family: 'Pretendard Variable', 'Pretendard', 'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', system-ui, sans-serif; letter-spacing: -0.015em; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
  ```

#### (3) `sw.js` — 오프라인 캐시 대상에 글꼴 포함
- 바꿀 파일: `sw.js`
- 함수/위치: 본 앱 지금 줄 `sw.js:4-5`
  ```js
  /* 현재 (sw.js:4-5) */
  const CACHE = 'scalping-trainer-v3';
  const CORE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];
  ```
- 바꿀 내용:
  ```diff
  -const CACHE = 'scalping-trainer-v3';
  -const CORE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];
  +const CACHE = 'scalping-trainer-v4';
  +const CORE = ['./', './index.html', './manifest.webmanifest', './fonts/PretendardVariable.woff2', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];
  ```

#### (4) `index.html` — 수정 없음
- `css/theme.css?v=...` 해시는 `python tools/stamp_versions.py` 실행 시 자동 갱신됩니다. 외부 CDN `<link>`는 추가하지 않습니다.

### 2단계 — 검증 순서 (선택안 적용 시)
1. `python tools/stamp_versions.py` (`css/theme.css?v=` 갱신)
2. `node tests/run.js` → `OK … 0 failed`
3. `.tools/eslint` (`bugs.config.mjs`) → 0건
4. 6가지 화면 크기(`1366×768`, `1280×620`, `800×1280`, `690×800`, `344×880`, `844×390`) 옆 넘침 0건 및 오프라인 글꼴 표시 확인
