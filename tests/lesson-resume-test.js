// 배우기: 어디까지 배웠는지 기억 (js/course.js lessonSave · lessonResume)
module.exports = function (MT, ok) {
  ['s', 't', 'c', 'b'].forEach((k) => {
    const C = MT.courses[k], A = C.lessons, key = C.key + 'lessons', clear = () => { MT.store.remove(key); MT.store.remove(C.key + 'lessonAt'); };
    const old = [MT.store.get(key, {}), MT.store.get(C.key + 'lessonAt', {})], R = () => MT.lessonResume(C);
    clear();
    ok(R().lesson === A[0] && !R().reading && /첫 레슨/.test(R().text), 'resume: starts at first lesson ' + k);
    MT.lessonSave(C, A[1], 2); ok(R().lesson === A[1] && R().card === 2 && /3\//.test(R().text), 'resume: same lesson and card ' + k);
    MT.lessonSave(C, A[1], A[1].cards.length); ok(/확인 문제/.test(R().text), 'resume: at the check question ' + k);
    MT.store.set(key, { [A[1].id]: { correct: true } }); MT.lessonSave(C, A[1], null);
    ok(R().lesson === A[2] && R().card === 0, 'resume: after finishing goes to the next lesson ' + k);
    MT.lessonSave(C, A[1], 0); ok(R().lesson === A[2], 'resume: opening a finished lesson is not progress ' + k);
    MT.lessonSave(C, A[2], 99); ok(MT.lessonPos(C, A[2]) === A[2].cards.length, 'resume: bad card number is clamped ' + k);
    MT.store.set(C.key + 'lessonAt', { last: 'gone', pos: { gone: 1 } }); ok(R().lesson === A[0], 'resume: removed lesson falls back ' + k);
    const all = {}; A.forEach((l) => { all[l.id] = { correct: true }; }); MT.store.set(key, all); ok(R() === null, 'resume: all done ' + k);
    clear(); MT.store.set(key, old[0]); MT.store.set(C.key + 'lessonAt', old[1]);
  });
};
