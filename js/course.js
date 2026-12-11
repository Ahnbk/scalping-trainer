/* 과정(코스): 스캘핑 단타 / 대형주 추세. 같은 화면(배우기·퀴즈·장면 훈련)을 과정 값만 바꿔 쓴다.
   base = 주소 앞부분, key = 저장 키 앞부분. 내용은 늦게 읽히는 파일에 있어 getter로 가져온다. */
(function (root) {
  const MT = root.MT;
  MT.courses = {
    s: { id: 's', name: '스캘핑 단타', short: '스캘핑', brand: '스캘핑 훈련', base: '#', key: '', book: '책', mental: true,
      get lessons() { return MT.lessons; }, get bank() { return MT.quizBank; }, get drills() { return MT.drills; },
      get drillNames() { return MT.drillNames; }, get scenes() { return MT.sceneDrills || []; },
      drillDesc: '안전 베팅 한도, 프로그램 강도, 기대값, 호가 비율, 시간대, 종가 베팅 판단 등. 매번 숫자가 바뀝니다.' },
    t: { id: 't', name: '대형주 추세추종', short: '대형주 추세', brand: '대형주 추세', base: '#t/', key: 't-', book: '마스터북', mental: false,
      get lessons() { return (MT.trend && MT.trend.lessons) || []; }, get bank() { return (MT.trend && MT.trend.quizBank) || []; },
      get drills() { return (MT.trend && MT.trend.drills) || {}; }, get drillNames() { return (MT.trend && MT.trend.drillNames) || {}; },
      get scenes() { return (MT.trend && MT.trend.scenes) || []; },
      drillDesc: '손실 역산 비중, 지수 국면별 비중, 정량 필터, 30% 페이백·-10% 휴식, 50% 인출, 손익비 기대값. 매번 숫자가 바뀝니다.' },
  };
  MT.course = (id) => MT.courses[id] || MT.courses.s;
})(typeof window !== 'undefined' ? window : globalThis);
