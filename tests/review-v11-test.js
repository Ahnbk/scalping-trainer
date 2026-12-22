// 검수 보고서 docs/review/done/2026-12-19-v11-review.md (Neon) 항목을 고친 뒤 다시 생기지 않게 하는 시험
const fs = require('fs');
const path = require('path');
module.exports = function (MT, ok) {
  const D = MT.day;
  const src = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const view = src('js/sim/view.js'), dv = src('js/day/day-view.js');
  // R1 힌트·읽기 전용 가이드는 열린 가이드의 실제 대기값 하나만 본다 (닫기 단추가 사라지지 않게)
  ok(/const gWait = \(\) => \(guideOn >= 0 && curG && curG\.wait\)/.test(view) && !/built\.guides\[guideOn\]\.wait/.test(view), 'R1 one effective wait for open guide');
  // R2 결과가 반영된 판 뒤 임시 저장 → 이어하기는 다음 판부터
  ok(/curRoundIdx = i \+ 1;[^\n]*\r?\n\s*saveSnap\(\);/.test(dv), 'R2 resume starts at next round');
  // R3 풍향계는 고른 뒤에야 끝난 것
  ok(/const pick = \(down\) => \{\r?\n(?:\s*if \(gd\) \{[^]{0,400}?gd\.stop\(\); gd = null;\r?\n\s*\}\r?\n)?\s*st\.windSeen = true;/.test(dv) && dv.split('st.windSeen = true').length === 3, 'R3 wind done only after choice');
  // R4 소리 테스트는 꺼져 있어도 재생, 새 파일은 풀린 뒤 재생
  const snd = src('js/sim/sound.js');
  ok(/play\(key, force\)/.test(snd) && /MT\.sound\.play\(k, true\)/.test(snd) && /await decodeSlot\(k, buf\)/.test(snd), 'R4 sound test and decode order');
  // R5 보유 판은 화면에 없는 손익을 말하지 않는다
  ok(!/수익 중입니다|수익권/.test(src('js/sim/scen-day-extra.js') + src('js/day/day-data.js')), 'R5 no P&L claim in hold rounds');
  // R6 손실 한도·페이백 경고는 손실이 더 늘 때만 다시
  ok(/st\.brakeAt = st\.won/.test(dv) && /const fresh = st\.brakeAt == null \|\| st\.won < st\.brakeAt/.test(dv), 'R6 brake asks again only after more loss');
  // R7 유혹 상황은 대본 목록 그대로, 놓친 종목 추격 유혹이 하루 실전에 나온다
  ok(D.drillPlan(3, 2, 'none', {}).rounds.every((x) => x.id === 'tempt'), 'R7 none drill uses tempt');
  ok([0, 2].every((ri) => D.POOL[ri].trap.includes('FOMO급등추격')), 'R7 FOMO chase reachable');
  // R8 실전 판단 혼합 한 세트 안에 같은 문제 두 번 없음
  const cs = ((MT.cc && MT.cc.drills) || []).concat(MT.sceneDrills || []).find((x) => x.id === 'c-sort');
  ok(!!cs, 'R8 c-sort found');
  if (cs) {
    let dup = 0;
    for (let s = 1; s <= 80; s++) { const qs = cs.set(MT.rng(s)).map((q) => JSON.stringify(q)); if (new Set(qs).size !== qs.length) dup++; }
    ok(dup === 0, 'R8 no duplicate question in a c-sort set', dup);
  }
  // R9 회고 태그를 바꿔도 한 번만 센다
  const mem = {}, og = MT.store.get, os = MT.store.set;
  MT.store.get = (k, d) => (k in mem ? JSON.parse(mem[k]) : d); MT.store.set = (k, v) => { mem[k] = JSON.stringify(v); };
  D.saveReflect('#a'); D.saveReflect('#a', '#a'); const g = D.saveReflect('#b', '#a');
  ok(g.reflect['#a'] === 0 && g.reflect['#b'] === 1, 'R9 reflect counts once', JSON.stringify(g.reflect));
  MT.store.get = og; MT.store.set = os;
  // R10 DB 도움말은 L4
  ok(!/레슨 L5/.test(src('js/day/day-db.js')), 'R10 DB help says L4');
};
