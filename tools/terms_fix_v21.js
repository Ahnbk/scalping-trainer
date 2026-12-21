/* v21 리뷰 반영 (한 번 실행): js/terms/terms-data.js 의 용어를 고친다. 다시 실행해도 같은 결과. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const F = path.join(__dirname, '..', 'js', 'terms', 'terms-data.js');
const src = fs.readFileSync(F, 'utf8');
const g = {}; g.window = g; vm.runInNewContext(src, g);
const T = g.MT.terms;
const get = (id) => T.find((t) => t.id === id);
const add = (t) => { if (!get(t.id)) T.push(t); };
// R1 디커플링: 과정마다 뜻이 다름 → 리노(지수 역행) / 스캘핑(2등주 이탈) 따로
get('decoupling').courses = ['l']; get('decoupling').aka = ['지수 역행'];
add({ id: 'pair-decoupling', name: '디커플링', aka: [], courses: ['s', 'c'], short: '1등주는 강한데 2등주만 따라오지 않고 따로 떨어지는 짝꿍 함정입니다.',
  body: '짝꿍매매에서 디커플링은 1등주가 여전히 강한데 2등주가 따라오지 않거나, 2등주에서 프로그램 매도가 먼저 나오며 혼자 떨어지는 경우를 말합니다. 호가창에서는 1등주가 상한가로 가는데 2등주 매수 잔량이 줄고 프로그램 순매수가 꺾이는 모습으로 먼저 보이고, 가격은 그 뒤에 빠집니다. 짝꿍매매는 두 종목이 함께 움직인다는 전제로 들어가므로, 그 전제가 깨지는 순간이 바로 정리 신호입니다. 실전 화면 대응 과정의 "디커플링(지수를 거슬러 강한 종목)"과는 반대 뜻이니 헷갈리지 않아야 합니다.',
  see: ['1등주와 2등주의 등락률 차이가 갑자기 벌어지는지 봅니다.', '2등주 프로그램 순매수가 가격보다 먼저 꺾이는지 확인합니다.', '전제가 깨지면 이유를 찾지 말고 먼저 정리합니다.'], example: null, lesson: 's:L7', video: null });
// R2 양매수는 잠정치가 아님 → 따로
get('provisional-flow').aka = ['잠정치 시간표'];
add({ id: 'dual-buy', name: '양매수', aka: [], courses: ['t', 'c', 'h', 's'], short: '외국인과 기관이 같은 날 함께 순매수하는 것입니다.',
  body: '양매수는 외국인과 기관이 같은 종목을 같은 날 함께 순매수하는 것을 말합니다. HTS에서는 [0763] 기관/외국인 연속 매매 현황에서 두 주체의 순매수가 함께 쌓이는 모습으로 확인합니다. 한쪽만 사는 것보다 받쳐 주는 돈이 두텁다는 뜻이라 추세 과정에서는 후보를 고를 때 가장 먼저 봅니다. 다만 장중 숫자는 잠정치라 바뀔 수 있으니 확정은 장 마감 뒤에 봅니다.',
  see: ['[0763]에서 외국인·기관 순매수가 며칠 연속 함께 쌓이는지 봅니다.', '장중 값은 잠정치이므로 장 마감 확정치로 다시 확인합니다.'], example: null, lesson: 't:T3', video: null });
// R3 역배열 따로
get('bullish-alignment').aka = ['60·120 정배열'];
add({ id: 'bearish-alignment', name: '역배열', aka: [], courses: ['t', 'c'], short: '긴 이동평균선이 짧은 이동평균선 위에 놓인 하락 추세 배열입니다.',
  body: '역배열은 정배열의 반대로, 120일선이 60일선 위에 있는 것처럼 긴 이동평균선이 짧은 선보다 위에 놓인 배열입니다. 차트에서는 이평선들이 위에서부터 긴 선 → 짧은 선 순서로 내려가며 주가를 눌러 누르는 모양으로 보입니다. 추세 과정에서는 지수나 종목이 역배열이면 추세 매매를 쉬고 현금 비중을 높입니다. 역배열에서 짧은 선이 긴 선을 뚫는 골든크로스가 나와도 정배열로 완전히 돌기 전까지는 반등으로 봅니다.',
  see: ['코스피 일봉 60일선이 120일선 아래인지 먼저 봅니다.', '역배열이면 눌림 매수를 하지 않고 기다립니다.'], example: null, lesson: 't:T8', video: null });
// R4 일반 명사와 겹치는 별칭 좁히기
get('program-trading').aka = ['프로그램 비중', '프로그램 매도 선출회', '프로그램 순매수'];
get('inertia').short = '주가가 한 방향으로 힘을 받아 목표 지점까지 밀고 나가는 추진력입니다 (이 과정에서는 주로 상승 관성).';
// R5 과정 기준 밝히기
get('pullback').courses = ['t', 'c'];
get('ma120-bottom').see = get('ma120-bottom').see.map((s) => s.replace('비중은 50% → 70% → 100%처럼', '실전 화면 대응 과정에서는 비중을 50% → 70% → 100%처럼'));
// R6 원문에 없는 숫자
const tp = get('three-peaks'); tp.body = tp.body.replace('봉우리 3개 뒤 15% 이상 내려온 바닥에서', '봉우리 3개 뒤 내려온 바닥에서(원 자료에 정해진 하락폭은 없습니다)');
fs.writeFileSync(F, src.replace(/\.terms = \[[\s\S]*\]; \}\)\(/, '.terms = ' + JSON.stringify(T).replace(/\},\{/g, '},\n{') + '; })('));
console.log(T.length, 'terms');
