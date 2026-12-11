/* 대형주 추세추종 과정 — 계산·판단 문제(무한). drill(rng) → { q, opts, a, why, kind }
   숫자는 매번 바뀌고, 정답은 같은 식으로 계산해 보기와 어긋나지 않게 한다. */
(function (root) {
  const MT = root.MT;
  MT.trend = MT.trend || {};
  const won = (x) => MT.wonText(x);
  function mix(r, correct, wrongs) { // 정답 + 겹치지 않는 오답 3개, 섞기
    const all = [correct];
    wrongs.forEach((w) => { if (all.length < 4 && all.indexOf(w) < 0) all.push(w); });
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    return { opts: all, a: all.indexOf(correct) };
  }
  const pct1 = (x) => (Math.round(x * 10) / 10).toFixed(1);

  const REGIMES = [
    ['60일선이 120일선 위(정배열)이고 지수가 20일선 위, 외국인 선물 순매수', '공격 — 원금 100%까지 (레버리지는 검증 뒤)', '정배열 + 20일선 위는 자산 증식 골든타임입니다.'],
    ['60일선이 120일선 위(정배열)인데 지수가 20일선 아래로 잠깐 내려옴', '경계 — 신규 추격 금지, 20일선 회복을 기다림', '강세장 속 흔들기 구간. 깊은 눌림만 비중을 줄여 대응합니다.'],
    ['지수가 60일선·120일선 아래, 60일선이 120일선 아래로 역배열', '방어 — 약 70% 인출, 30% 이하 관망 또는 휴식', '지수를 이기는 종목은 없습니다.'],
    ['관세 충격·공매도 재개가 겹쳐 외국인·기관이 관망, 지수 위치는 애매함', '관망 — 1~2주~1개월 현금', '거시 불확실성 장에서는 큰 자금이 멈춥니다.'],
  ];
  const REGIME_OPTS = MT.trend.regimeOpts = REGIMES.map((x) => x[1]); // 장면 훈련(지수 국면)도 같은 보기를 쓴다

  MT.trend.drills = {
    // 손실 금액 역산 비중: 비중 = 최대 손실 ÷ 손절폭
    size(r) {
      const loss = r.pick([100, 200, 300, 500, 1000, 2000]) * 1e4; // 금액 표시는 100만 원 단위
      const stop = r.pick([2, 2.5, 3, 4, 5, 10]);
      const size = loss / (stop / 100);
      const c = mix(r, won(size), [won(loss * stop), won(size / 10), won(size * 2), won(loss * 10)]);
      return { kind: '손실 역산 비중', q: '감당할 최대 손실 ' + won(loss) + ', 예상 손절폭 ' + stop + '%. 매수 비중은?', opts: c.opts, a: c.a,
        why: '매수 비중 = 최대 손실 ÷ 손절폭 = ' + won(loss) + ' ÷ ' + stop + '% = ' + won(size) + '. 계산이 안 서는 종목은 매매하지 않습니다.' };
    },
    // 지수 국면 → 비중
    regime(r) {
      const k = r.int(0, REGIMES.length - 1);
      const c = mix(r, REGIMES[k][1], REGIME_OPTS.filter((_, i) => i !== k));
      return { kind: '지수 국면 비중', q: '코스피 상태: ' + REGIMES[k][0] + '. 오늘 운용은?', opts: c.opts, a: c.a, why: REGIMES[k][2] };
    },
    // 정량 필터 통과 여부
    filter(r) {
      const mk = (pass) => {
        const v = { val: pass ? r.int(1, 35) : r.int(1, 80), rise: pass ? r.int(1, 100) : r.int(1, 300), cap: pass ? r.int(30, 600) / 10 : r.int(5, 600) / 10, both: pass ? true : r() < 0.6 };
        if (!pass) { // 최소 한 가지는 확실히 어긋나게
          const f = r.int(0, 3);
          if (f === 0) v.val = r.int(36, 90); else if (f === 1) v.rise = r.int(101, 400); else if (f === 2) v.cap = r.int(5, 29) / 10; else v.both = false;
        }
        return v;
      };
      const pass = r() < 0.4;
      const v = mk(pass);
      const ok = v.val <= 35 && v.rise <= 100 && v.cap >= 3 && v.both;
      const fails = [];
      if (v.val > 35) fails.push('거래대금 35위 밖');
      if (v.rise > 100) fails.push('상승률 100위 밖');
      if (v.cap < 3) fails.push('시총 3조 미만');
      if (!v.both) fails.push('기관·외국인 양매수 아님');
      const correct = ok ? '1차 후보 통과' : '제외 — ' + fails[0];
      const c = mix(r, correct, ['1차 후보 통과', '제외 — 거래대금 35위 밖', '제외 — 상승률 100위 밖', '제외 — 시총 3조 미만', '제외 — 기관·외국인 양매수 아님']);
      return { kind: '정량 필터', q: '거래대금 ' + v.val + '위 · 상승률 ' + v.rise + '위 · 시총 ' + v.cap.toFixed(1) + '조 · [0763] ' + (v.both ? '기관·외국인 양매수' : '외국인만 순매수') + '. 정량 필터 결과는?', opts: c.opts, a: c.a,
        why: ok ? '거래대금 35위 안 · 상승률 100위 안 · 시총 3조 이상 · 양매수를 모두 만족합니다.' : '어긋난 조건: ' + fails.join(', ') + '. 하나라도 어긋나면 1차 후보에서 뺍니다.' };
    },
    // 월간 30% 페이백
    payback(r) {
      const peak = r.int(5, 40) * 1000; // 만 원 단위
      const cut = r() < 0.5;
      const now = cut ? Math.round(peak * r.range(0.55, 0.69) / 100) * 100 : Math.round(peak * r.range(0.74, 0.95) / 100) * 100;
      const drop = (1 - now / peak) * 100;
      const correct = drop >= 30 ? '전량 정리하고 이번 달 마감' : '추세 끝까지 계속 (아직 페이백 선 전)';
      const c = mix(r, correct, ['전량 정리하고 이번 달 마감', '추세 끝까지 계속 (아직 페이백 선 전)', '비중을 두 배로 늘려 복구', '본전(0원)까지 버틴다']);
      return { kind: '30% 페이백', q: '이번 달 수익이 고점 ' + won(peak * 1e4) + '까지 갔다가 지금 ' + won(now * 1e4) + '입니다. 월간 30% 페이백 룰대로라면?', opts: c.opts, a: c.a,
        why: '고점 대비 ' + pct1(drop) + '% 줄었습니다. 30%(= ' + won(peak * 0.3 * 1e4) + ') 깎이면 "이번 추세는 여기까지"로 정리합니다.' };
    },
    // 전체 자산 고점 대비 -10%
    drawdown(r) {
      const peak = r.int(20, 300) * 100; // 만 원 (100만 원 단위)
      const hit = r() < 0.5;
      const now = Math.round(peak * (hit ? r.range(0.84, 0.9) : r.range(0.915, 0.98)) / 100) * 100;
      const dd = (1 - now / peak) * 100;
      const correct = dd >= 10 ? '전 종목 일괄 청산 + 비중 축소·1~2주 휴식' : '규칙대로 계속 (아직 -10% 전)';
      const c = mix(r, correct, ['전 종목 일괄 청산 + 비중 축소·1~2주 휴식', '규칙대로 계속 (아직 -10% 전)', '손실 종목에 물타기', '레버리지로 빠르게 복구']);
      return { kind: '계좌 -10% 휴식', q: '운용 자산 고점 ' + won(peak * 1e4) + ', 지금 ' + won(now * 1e4) + '. 어떻게 합니까?', opts: c.opts, a: c.a,
        why: '고점 대비 -' + pct1(dd) + '%. -10%가 되면 이평선과 상관없이 전량 청산하고 쉽니다.' };
    },
    // 50% 인출
    withdraw(r) {
      const p = r.int(1, 50) * 400 * 1e4;
      const c = mix(r, won(p / 2), [won(p), won(p / 4), won(p * 0.75)]);
      return { kind: '50% 인출', q: '이번 매매로 ' + won(p) + ' 수익이 났습니다. 50% 출금 복리 룰대로 바로 인출할 금액은?', opts: c.opts, a: c.a,
        why: '수익의 절반(' + won(p / 2) + ')은 즉시 인출해 확정하고, 나머지 절반만 계좌에 남겨 시드를 불립니다.' };
    },
    // 손익비 기대값
    rr(r) {
      const win = r.pick([25, 30, 35, 40, 45, 50]);
      const tp = r.pick([4, 5, 6, 8, 10]);
      const sl = r.pick([2, 2.5, 3, 5]);
      const ev = win / 100 * tp - (1 - win / 100) * sl;
      const f = (x) => (x >= 0 ? '+' : '') + x.toFixed(2) + '%';
      const c = mix(r, f(ev), [f(win / 100 * tp), f(ev + sl), f(-ev), f(tp - sl)]);
      return { kind: '손익비 기대값', q: '승률 ' + win + '%, 평균 익절 +' + tp + '%, 평균 손절 -' + sl + '%. 한 번 매매의 기대값은?', opts: c.opts, a: c.a,
        why: win + '% × ' + tp + ' − ' + (100 - win) + '% × ' + sl + ' = ' + f(ev) + (ev > 0 ? '. 승률이 낮아도 손절을 짧게·익절을 길게 하면 +가 됩니다.' : '. 이대로면 반복할수록 잃습니다 — 손절을 줄이거나 익절을 늘려야 합니다.') };
    },
    // 15분봉 고유 변동폭 → 다음 구역
    band(r) {
      const hi = r.int(300, 3000) * 100;
      const w = r.pick([2, 3, 4, 5, 6]);
      const zone = MT.roundTick(hi * (1 - w / 100));
      const fm = (x) => MT.fmt(x) + '원';
      const c = mix(r, fm(zone), [fm(MT.roundTick(hi * (1 + w / 100))), fm(MT.roundTick(hi * (1 - w * 2 / 100))), fm(hi), fm(MT.roundTick(hi * (1 - w / 1000)))]);
      return { kind: '변동폭 구역', q: '15분봉 고유 변동폭이 약 ' + w + '%인 주도주가 오늘 고점 ' + fm(hi) + '을 찍었습니다. 다음 매수 구역(JH ZONE)은 대략?', opts: c.opts, a: c.a,
        why: '고점에서 고유 변동폭만큼 내려온 자리: ' + fm(hi) + ' × (1 − ' + w + '%) ≈ ' + fm(zone) + '. 15분봉 120선을 지키는지 함께 봅니다.' };
    },
  };
  MT.trend.drillNames = { size: '손실 역산 비중', regime: '지수 국면 비중', filter: '정량 필터', payback: '30% 페이백', drawdown: '계좌 -10% 휴식', withdraw: '50% 인출', rr: '손익비 기대값', band: '변동폭 구역' };
})(typeof window !== 'undefined' ? window : globalThis);
