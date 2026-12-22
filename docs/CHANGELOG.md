# 업데이트 내역

> 다른 Claude 계정·세션이 "무엇이 왜 바뀌었는지" 빨리 보는 곳입니다. 새 버전을 맨 위에 적습니다. 지금 상태와 다음 할 일은 `docs/STATUS.md`.
> 적는 것: 바뀐 점(쓰는 사람 눈으로) · 바뀐 파일 · 확인한 것 · 안 한 것·주의. 되돌리기: `git checkout before-<버전>`.

## v24.2 — 2026-12-22 · "책 17장"의 정체와 원문 영상 단추
사용자: "이 책 17장은 뭐야? 내용보기를 해주던가 내용을 넣던가" · "HTS 세팅은 원문 출처 영상을 클릭해서 볼 수 있게". 되돌릴 태그 `before-v24-2`.

**바뀐 점**
| 무엇 | 전 | 후 | 파일 |
|---|---|---|---|
| 레슨 카드 출처 줄 | "책 17장 (ep.57 보강)"만 있고 볼 수 없음. 가이드가 이 줄도 한 줄로 셈 | 출처 줄을 빼고 카드 아래 '📖 원문 내용 더 보기'(정리본에서 카드에 없는 내용) + 영상 단추 | `js/lesson-src.js`(새 파일), `js/lessons-data.js`, `js/lessons.js`, `js/lesson-guide.js`, `css/leeno.css` |
| HTS 세팅 카드 | "영상 출처"라고만 적힘 | 🎬 원문 영상·참고 영상 단추 (새 탭, 확인된 것은 그 부분부터 재생) | `js/lesson-src.js`, `js/setup/setup-course.js` |
| 퀴즈·장면·훈련 해설의 "(책 ○장)" | 볼 수 없는 책 번호 | 뺌 | `js/quiz-data.js`, `js/scene/drills.js`, `js/sim/scen-vi.js`, `js/sim/scen-leader.js`, `js/day/day-data.js`, `js/game/pair-view.js`, `js/trend/views.js` |
| 장세별 기법 창 '근거' | "책 7장 시황표" 글자 | 그 내용을 배우는 레슨 링크 | `js/market-guide.js` |

- 정리본 = `C:\DATA\cording\batman-book\manju-bible` (장별 md). 영상을 더할 때는 `js/lesson-src.js`의 `LESSON_SRC`에 '레슨#카드 제목'으로 한 줄.
- 영상 주소는 모두 oEmbed로 채널·제목 확인. 시작 시각은 설명란 챕터가 있는 것만. 영상 안의 내용까지 본 것은 아님.

**못 찾은 것**: 방어형(H6)·심플 수급형(H7)·대형주 추세형(H8)의 원문 세팅 영상(3시간 51분 합본, 유안타 심플 5창 등). 참고 영상으로 넣고 카드에 그렇게 적음.

**확인**: 시험 6,544개 통과(새 `tests/lesson-src-test.js`) · 정적 검사 0건 · 상자 28개를 6가지 크기에서 옆 넘침 0, 단추 높이 40px 이상. Neon은 영상 찾기만 맡김(주소 1건 확인, 나머지는 Claude가 유튜브 채널 검색으로 찾음), 코드 리뷰는 안 돌림.

## v24.1 — 2026-12-22 · v19~v24 통합 리뷰 수정
이번 한 번만 Claude와 Neon이 따로 리뷰하고 Claude가 두 보고서를 확인했습니다 (보통은 Neon 리뷰 한 번). 되돌릴 태그 `before-v24-1`.

**바뀐 점**
| 무엇 | 전 | 후 | 파일 |
|---|---|---|---|
| 통과 기록 | 훈련 300번·하루 30번이 넘으면 예전에 통과한 훈련이 '미완료'로 돌아감 | 훈련·상황별 실전 최고 기록과 하루 단계별 최고 기록은 남김 | `js/core.js`(`MT.trimKeepBest`), `js/day/day-run.js`, `js/leeno/day-l-run.js` |
| 오프라인 사례 차트 | 온라인에서 한 번 열어 봐야 보임, 옛 자료가 기기에 쌓임 | 앱이 미리 담음, 옛 자료는 지움 | `index.html`(`<link data-lazy>`), `sw.js`, `js/case/case-view.js`, `tools/build_case_charts.js` |
| 깨진 저장값 | 커리큘럼·하루 화면이 멈춤 | 기본값으로 열림 | `js/core.js`(`MT.store.get`) |
| 스캘핑 홈 '훈련 평균' | 리노 훈련 점수가 섞임 | 리노 제외 | `js/app.js` |
| 스캘핑 '기록 모두 지우기' | 리노 훈련 기록까지 지우고, 장면·클릭 연습·HTS 기록은 남김 | 스캘핑 것만 빠짐없이 지움 | `js/app.js` |
| '보완 의견' 카드 | 가이드로 읽으면 구분 표시 없음 | 회색 구분 표시 | `js/lesson-guide.js` |
| 화면을 떠난 뒤 남던 것 | 사례 차트 크기 감시, 손 모양 타이머 | 스스로 멈춤 | `js/case/case-view.js`, `js/sim/view.js` |

**개발용**: 빠른 시험 `node tools/test_fast.js` (2분 → 약 15초, 개수는 `tests/run.js`와 같음). 새 시험 `tests/review-v24-test.js`. 사례 차트를 다시 만들면 이제 `tools/stamp_versions.py`도 돌려야 새 번호가 붙음.

**확인**: 시험 6,540개 통과 · 정적 검사 0건 · 6가지 크기에서 화면 6곳(커리큘럼·홈·기록·리노 하루·리노 레슨 2장) 옆 넘침 0 · 지우기 단추와 오프라인 담기는 브라우저에서 확인.

**안 한 것·주의**
- 앱 페이지(아티팩트)는 만든 계정에서만 올릴 수 있음 → 2026-12-22 v24.1 반영함 (8개 파일). `sw.js`는 앱 페이지에 원래 없는 파일이라 올리지 않음 → 오프라인 담기는 GitHub Pages 쪽에만 해당.
- 이미 밀려나 사라진 통과 기록은 되살릴 수 없음 (다시 통과하면 남음).
- 인터넷을 끊은 실제 휴대폰에서는 확인하지 않음.

보고서: `docs/review/done/2026-12-22-v19-v24-integrated-review.md`(Neon 7건) · `docs/review/done/2026-12-22-v19-v24-claude-review.md`(Claude 4건, 2건은 Neon과 같음).

## v18~v24 — 2026-12-20~21 (요약, 자세한 내용은 STATUS '이전'과 각 계획서)
| 버전 | 바뀐 점 | 계획서 · 리뷰 |
|---|---|---|
| v24 | 커리큘럼을 배우기 18장 중심으로, 훈련 33개는 '나중에 해 볼 훈련' 탭 | `plans/v24_learn_first_plan.md` · `2026-12-21-v24-review.md` |
| v22~v23 | 배우기 카드에 실제 훈련 화면 그림과 줄 번호표 | `plans/v22_lesson_fig_plan.md` · `2026-12-21-v22-review.md`, `v23` |
| v21 | 사례 참고 차트, 용어 설명 창·용어 사전 | `plans/v21_case_periods.md` · `2026-12-21-v21-review.md` |
| v20 | 레슨 [과거 사례]에 실제 일봉·주봉 | `plans/v20_case_charts_plan.md` · `2026-12-21-v20-review.md` |
| v19 | 리노를 커리큘럼에 넣고 '리노 하루' 추가 | `plans/v19_leeno_integrate_plan.md` · `2026-12-20-v19-review.md` |
| v18 | '리노' 탭: 레슨 12·퀴즈 48·훈련 | `plans/v18_leeno_plan.md` · `2026-12-20-v18-review.md` |

그 전 버전은 `git log --oneline`.
