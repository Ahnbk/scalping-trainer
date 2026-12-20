(function (root) {
  const MT = root.MT;

  MT.psychSources = {
    src_jg_ep58: {
      kind: 'practice',
      label: '실전 원전 (종배 시간·비중·장 뒤 대응)',
      ref: '부부 트레이더 솔루션 ep.58 (docs/jongga_standard.md 1·2장)',
      verified: 'transcript_summary',
    },
    src_jg_02: {
      kind: 'practice',
      label: '실전 원전 (종배 4요소·수급 연장)',
      ref: '특별강의 #02 종베 (docs/jongga_standard.md 1·2장)',
      verified: 'transcript_summary',
    },
    src_jg_17: {
      kind: 'practice',
      label: '실전 원전 (재료 선반영·전고점 아래 분할)',
      ref: '특별강의 #17 정석 종베 (docs/jongga_standard.md 1·2장)',
      verified: 'transcript_summary',
    },
    src_jg_18: {
      kind: 'practice',
      label: '실전 원전 (정기변경 동시호가 되돌림)',
      ref: '특별강의 #18 승률 높은 종베 (docs/jongga_standard.md 1·2장)',
      verified: 'transcript_summary',
    },
    src_bible: {
      kind: 'practice',
      label: '실전 원전 (단타·종배 기준)',
      ref: '단타·종배 기준 원고 2·3·7~14장 (docs/jongga_standard.md 1·6장)',
      verified: 'book_summary',
    },
    src_danser: {
      kind: 'practice',
      label: '시황 매뉴얼 (2구간 짝꿍·재돌파·방향성 일관성)',
      ref: '시황 매뉴얼 5·12·17장, 부록 B (docs/danser_plan.md)',
      verified: 'book_summary',
    },
    src_yt_meta: {
      kind: 'practice',
      label: '실전 원전 (참고 목록)',
      ref: '특별강의 #03·#04·#14·#15·#16 제목·요약 (자막 미열람)',
      verified: 'title_only',
    },
    src_scenario: {
      kind: 'practice',
      label: '실전 원전 (시나리오 매매: 조건→행동 약속)',
      ref: '강의 "주식 시나리오 매매, 원칙 세우는 방법과 대응" (2026-09-03)',
      verified: 'transcript_summary',
    },
    lit_george2004: {
      kind: 'lit',
      label: '행동재무: 52주 신고가 앵커링 (George & Hwang, 2004)',
      ref: 'George & Hwang (2004), The 52-Week High and Momentum Investing, Journal of Finance 59(5)',
      verified: 'paper_verified',
    },
    lit_lou2019: {
      kind: 'lit',
      label: '시장 구조: 밤사이·장중 수급 분리 (Lou 등, 2019)',
      ref: 'Lou, Polk, & Skouras (2019), A Tug of War: Overnight Versus Intraday Expected Returns, Journal of Financial Economics',
      verified: 'paper_verified',
    },
    lit_berkman2012: {
      kind: 'lit',
      label: '행동재무: 시초가 과열과 장중 되돌림 (Berkman 등, 2012)',
      ref: 'Berkman, Koch, Tuttle, & Zhang (2012), Paying Attention: Overnight Returns and the Hidden Cost of Buying at the Open, JFQA 47(4)',
      verified: 'paper_verified',
    },
    lit_bhatt2012: {
      kind: 'lit',
      label: '행동재무: 마디 가격 불균형 (Bhattacharya 등, 2012)',
      ref: 'Bhattacharya, Holden, & Jacobsen (2012), Penny Wise, Dollar Foolish: Buy-Sell Imbalances On and Around Round Numbers, Management Science 58(2)',
      verified: 'paper_verified',
    },
    lit_cho2003: {
      kind: 'lit',
      label: '시장 구조: 가격제한폭 자석 효과 (Cho 등, 2003)',
      ref: 'Cho, Russell, Tiao, & Tsay (2003), The Magnet Effect of Price Limits, Journal of Empirical Finance 10(1-2)',
      verified: 'paper_verified',
    },
    lit_barber2008: {
      kind: 'lit',
      label: '행동재무: 주의력 유발 매수 (Barber & Odean, 2008)',
      ref: 'Barber & Odean (2008), All That Glitters: The Effect of Attention and News on the Buying Behavior of Individual and Institutional Investors, RFS 21(2)',
      verified: 'paper_verified',
    },
    lit_odean1998: {
      kind: 'lit',
      label: '행동재무: 처분 효과·손실 회피 (Odean, 1998)',
      ref: 'Odean (1998), Are Investors Reluctant to Realize Their Losses?, Journal of Finance 53(5)',
      verified: 'paper_verified',
    },
    lit_thaler1990: {
      kind: 'lit',
      label: '행동재무: 하우스 머니·본전 심리 (Thaler & Johnson, 1990)',
      ref: 'Thaler & Johnson (1990), Gambling with the House Money and Trying to Break Even, Management Science 36(6)',
      verified: 'paper_verified',
    },
    lit_lee2013: {
      kind: 'lit',
      label: '시장 구조: KRX 허수 주문 연구 (Lee 등, 2013)',
      ref: 'Lee, Eom, & Park (2013), Microstructure-based Manipulation: Strategic Behavior and Performance of Spoofing Traders, Journal of Financial Markets 16(2)',
      verified: 'paper_verified',
    },
    lit_harris1986: {
      kind: 'lit',
      label: '시장 구조: 지수 변경 가격 압력 (Harris & Gurel, 1986)',
      ref: 'Harris & Gurel (1986), Price and Volume Effects Associated with Changes in the S&P 500 List, Journal of Finance 41(4)',
      verified: 'paper_verified',
    },
    lit_nagel2012: {
      kind: 'lit',
      label: '시장 구조: 급락 시 유동성 증발과 단기 반전 (Nagel, 2012)',
      ref: 'Nagel (2012), Evaporating Liquidity, Review of Financial Studies 25(7)',
      verified: 'paper_verified',
    },
    lit_pagano2003: {
      kind: 'lit',
      label: '시장 구조: 마감 동시호가 가격 발견 (Pagano & Schwartz, 2003)',
      ref: 'Pagano & Schwartz (2003), A Closing Call\'s Impact on Market Quality, Journal of Financial Economics 68(3)',
      verified: 'paper_verified',
    },
    lit_harris2003: {
      kind: 'lit',
      label: '시장 미시구조 교재 (Harris, 2003)',
      ref: 'Larry Harris (2003), Trading and Exchanges: Market Microstructure for Practitioners, Oxford Univ. Press',
      verified: 'paper_verified',
    },
  };

  MT.psychCommon = {
    jongga: '종가 베팅은 마감까지 큰손 수급이 유지된 종목이 다음 날 시초가의 주의력 매수와 맞물려 갭을 만드는 밤사이 구조를 노립니다.',
    openbet: '시가 베팅은 개장 직후 쏟아지는 차익 발매도가 멈추고 당일 시가를 다시 넘길 때, 강한 매수 주체가 아침 물량을 소화했다는 확인을 바탕으로 진입하는 기법입니다.',
    sangtta: '상따 매매는 가격제한폭에 가까워질수록 몰리는 자석 효과와 상한가 잠김으로 이월된 미체결 수요가 다음 날 시초가 갭으로 이어지는 구조를 노립니다.',
    nakju: '낙주 매매는 개별 악재 없이 시장 공포로 유동성이 순간 증발해 과도하게 밀린 종목에서, 투매가 멈출 때 나오는 단기 기술적 반등을 소액으로 노립니다.',
    pair: '짝꿍매매는 1등주가 상한가에 잠겨 더 이상 살 수 없을 때, 사지 못한 대기 자금이 같은 테마 2등주로 단기 이동하는 대체 수요를 노립니다.',
    'pair-vi': '짝꿍 VI 타점은 1등주가 2차 VI와 상한가 직전 구간에 들어설 때 자금 이동이 가장 뚜렷해진다는 점을 이용해, 확인 단계별로 3분할 진입해 위험을 나누는 방식입니다.',
    vi: 'VI 대응은 2분간 거래가 멈추는 변동성완화장치 구간에서 대기 주문이 한쪽에 쏠린 뒤, 해제 순간 방향이 급격히 갈리는 미시구조 특성을 이용합니다.',
    leader: '대장 체인지는 단타 자금이 과거 서열이 아니라 지금 가장 강한 종목으로 즉시 쏠리기 때문에, 1등주 지위가 흔들릴 때 미련 없이 방어하는 원칙입니다.',
    breakout: '돌파매매는 마디 가격이나 전고점에 몰린 매도벽이 실제 붉은 체결로 소화될 때, 그 위 얇아진 호가 구간에서 나오는 단기 탄력을 노립니다.',
    rebreak: '재돌파는 1차 돌파의 흔들림을 피하고 돌파선 위 지지와 매물 소화를 확인한 뒤 직전 고점을 다시 넘을 때 들어가 손익비를 높이는 기법입니다.',
    strike: '3-Strike 탈출은 가격보다 먼저 흔들리는 수급·체결·기준선 신호를 보고, 손실 회피 심리에 갇히기 전에 선제적으로 수익을 지키거나 손실을 끊는 방어 규칙입니다.',
    tempt: '유혹 견디기는 FOMO·본전 심리·지루함이 만드는 충동 매매를 걸러내어, 조건이 맞지 않는 자리에서 계좌가 깎이는 일을 막는 훈련입니다.',
    judge: '허수·진성 판별은 호가창의 두꺼운 잔량 숫자에 속지 않고, 실제 붉은 체결이 위 매도 호가를 먹는지로 진짜 매수 의도를 가려내는 기본기입니다.',
  };
})(typeof window !== 'undefined' ? window : globalThis);
