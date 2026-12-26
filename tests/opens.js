/* 주소가 실제로 열리는 화면인지 (v32-test · decide-test가 같이 쓴다) */
module.exports = function (MT) {
  const all = (id) => MT.courses[id];
  // 주소가 실제로 열리는 화면인지 (app.js의 갈래와 같은 규칙)
  return (href) => {
    const a = String(href).replace(/^#/, '').split('/'), C = MT.courses[a[0]] || all('s'), p = (MT.courses[a[0]] ? a.slice(1) : a).map(decodeURIComponent);
    if (p[0] === 'curriculum' || p[0] === 'book' || p[0] === 'home' || p[0] === 'fav') return true;
    if (p[0] === 'learn') return !p[1] || C.lessons.some((l) => l.id === p[1]);
    if (p[0] === 'view') return C.id === 't'; if (p[0] === 'pick') return C.id === 'h';
    if (p[0] === 'cases') return C.id === 's' && (!p[1] || !!MT.caseById(p[1]));
    if (p[0] === 'quiz') return !p[1] || ['review', 'path', 'mental'].includes(p[1]) || (p[1] === 'drill' && (!p[2] || !!C.drills[p[2]]));
    if (p[0] !== 'train') return false;
    if (!p[1]) return true;
    if (p[1] === 'by') return MT.hub.KINDS.some((k) => k.id === p[2]);
    if (p[1] === 'scene') return C.scenes.some((s) => s.id === p[2]);
    if (C.id === 'h') return ['tour', 'config'].includes(p[1]);
    if (p[1] === 'day') return C.id === 's' || C.id === 'l';
    if (C.id === 's' && ['pad', 'hts'].includes(p[1])) return true;
    if (C.id === 's' && p[1] === 'game') return p[2] === 'pair';
    if (C.id === 's' && p[1] === 'decide') return !p[2] || !!MT.decide.caseOf(p[2]);
    if (C.id === 's' && p[1] === 'case') return !p[2] || !!MT.replay.caseOf(p[2]);
    const s = MT.scenarioById(p[1]); return !!s && (!p[3] || s.variants.includes(p[3]));
  };
};
