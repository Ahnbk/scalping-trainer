/* 실시간 해설: 시장이 바뀌는 순간(상한가 잠김·잔량 급감·프로그램 전환·체결 끊김·벽 소진·시가 이탈·동시호가 등)을
   찾아 짧은 문장으로 돌려준다. 화면(가이드 모드)과 끝난 뒤 복기에서 같이 쓴다. 판정·점수에는 쓰지 않는다. */
(function (root) {
  const MT = root.MT;
  const BAD = ['급락', '풀림', '매도', '이탈', '하락', '끊', '주춤', '밀림', '약세', '투매', '취소', '흘러', '무반응', '횡보'];
  const GOOD = ['상승', '돌파', '반등', '멈춤', '갭상승', '안착', '직행', '소화', '고가권', '붉은', '강보합', '안정'];
  const STRONG = ['이탈', '풀림', '폭탄', '급락', '취소', '끊김', '무반응', '실패'];
  function toneOf(text) {
    if (STRONG.some((w) => text.indexOf(w) >= 0)) return 'bad';
    if (GOOD.some((w) => text.indexOf(w) >= 0)) return 'good';
    if (BAD.some((w) => text.indexOf(w) >= 0)) return 'bad';
    if (GOOD.some((w) => text.indexOf(w) >= 0)) return 'good';
    return 'info';
  }
  const eok = (x) => MT.eok(x);

  MT.makeCommentator = function (sim) {
    const st = {};
    for (const k in sim.stocks) st[k] = { seg: -1, locked: false, peak: 0, lockWarn: false, sign: 0, gapWarnSeg: -1, wallWarn: {}, above: {}, belowOpen: false, vi: false, auction: false, spoofDone: false, day: 0, closed: -1 };
    const tradeKey = sim.spec.trade || 'tgt';
    const multi = Object.keys(sim.stocks).length > 1;

    return function tick() {
      const out = [];
      const t = sim.t;
      for (const k in sim.stocks) {
        const s = sim.stocks[k], m = st[k], seg = s.curSeg; if (!seg) continue;
        const who = multi ? s.def.name : '';
        const say = (tone, text) => out.push({ t: t, tone: tone, who: who, text: text });
        const isT = k === tradeKey;
        const lockedNow = s.status === 'locked';

        // 다음 날
        if (s.dayNo !== m.day) {
          m.day = s.dayNo; m.belowOpen = false;
          say('info', (seg.nxtPre ? '다음 날 장 시작 전 값 ' : '다음 날 시초가 ') + MT.fmt(s.price) + '원 (어제 종가 대비 ' + MT.arrow(s.pctNow()) + MT.fmtPct(s.pctNow()) + ')');
        }
        // 구간이 바뀜: 대본의 상태·이유
        if (s.segIdx !== m.seg) {
          m.seg = s.segIdx;
          if (seg.reopen) say('info', '09:00 시가 ' + MT.fmt(s.openPx) + '원 (어제 종가 대비 ' + MT.arrow(s.pctNow()) + MT.fmtPct(s.pctNow()) + ')에 한꺼번에 체결되었습니다');
          else if (seg.why) say(toneOf((seg.status || '') + seg.why), (seg.status ? seg.status + ' — ' : '') + seg.why);
          else if (seg.status && !seg.newDay && seg.status !== '동시호가') say(toneOf(seg.status), seg.status);
        }
        // 상한가
        if (lockedNow && !m.locked) {
          m.locked = true; m.peak = s.book.lockedQty || 0; m.lockWarn = false;
          say('good', '상한가 잠김 · 매수잔량 ' + eok(m.peak * s.limit) + (isT ? '' : ' → 짝꿍(2등주)으로 돈이 옮겨 갈 차례'));
        } else if (lockedNow) {
          const q = s.book.lockedQty || 0;
          if (q > m.peak) m.peak = q;
          if (!m.lockWarn && q < m.peak * 0.7) { m.lockWarn = true; say('bad', '상한가 매수잔량 급감 ' + eok(m.peak * s.limit) + ' → ' + eok(q * s.limit) + ' — 상풀림 조짐'); }
        } else if (m.locked) {
          m.locked = false;
          if (!seg.why) say('bad', '상한가가 풀렸습니다 (상풀림)');
        }
        // VI · 동시호가
        if (s.status === 'vi' && !m.vi) { m.vi = true; say('info', 'VI 발동 — 2분 단일가, 체결이 멈춥니다'); }
        if (s.status !== 'vi' && m.vi) { m.vi = false; say('info', 'VI 해제 — 다시 체결이 시작됩니다'); }
        if (s.status === 'auction' && !m.auction) { m.auction = true; if (!seg.newDay && !seg.reopen && !seg.why) say('info', '동시호가 시작 — 체결은 멈추고 예상체결가만 움직입니다'); }
        if (s.status !== 'auction' && m.auction) { m.auction = false; }
        const over = seg.newDay ? s.dayNo - 1 : seg.after ? s.dayNo : -1; // 방금 끝난 날 (종가는 날마다 한 번만 알린다)
        if (over > m.closed && !(s.def.closePx && !over)) { m.closed = over; out.unshift({ t: seg.from - 0.25, tone: 'info', who: who, text: '15:30 종가 ' + MT.fmt(seg.after ? s.closeCand : s.dayClose) + '원에 한꺼번에 체결되었습니다' }); }

        // 프로그램 전환 (최근 5초, 1억 넘게)
        const hs = s.hist;
        if (hs.length > 6) {
          const d5 = s.progCum - s.progBefore();
          const sign = d5 > 1 ? 1 : d5 < -1 ? -1 : 0;
          if (sign && sign !== m.sign) {
            if (m.sign) say(sign > 0 ? 'good' : 'bad', '프로그램 ' + (sign > 0 ? '매도 → 매수' : '매수 → 매도') + ' 전환 ([0778] 증감 ' + (d5 > 0 ? '+' : '') + d5.toFixed(1) + '억)');
            m.sign = sign;
          }
        }
        if (s.def.display === 'summary') continue;

        // 매도벽 소진·돌파·재이탈
        if (seg.wall) {
          const wp = seg.wall.price || MT.roundTick(s.prev * (1 + seg.wall.pct / 100));
          const row = s.book.asks.find((x) => x.price === wp);
          if (row && !m.wallWarn[wp] && row.qty < seg.wall.shares * 0.3) {
            m.wallWarn[wp] = true;
            const real = s.recentBuys(t, 3) >= 4;
            say(real ? 'good' : 'bad', MT.fmt(wp) + '원 매도벽 70% 넘게 사라짐 (' + MT.fmt(seg.wall.shares) + ' → ' + MT.fmt(row.qty) + '주) — ' + (real ? '붉은 체결로 실제로 먹힘' : '체결 없이 사라짐 = 주문 취소, 허수벽 의심'));
          }
          if (m.above[wp] == null) m.above[wp] = s.price >= wp;
        }
        for (const wp in m.above) {
          const ab = s.price >= Number(wp);
          if (ab !== m.above[wp]) { m.above[wp] = ab; say(ab ? 'good' : 'bad', MT.fmt(Number(wp)) + '원 ' + (ab ? '돌파' : '재이탈 — 돌파선 아래로 내려옴')); }
        }
        // 허수 받침 취소
        if (seg.spoof && !m.spoofDone && t >= seg.spoof.cancelAt) { m.spoofDone = true; say('bad', '매수 1~2호가의 큰 받침이 한꺼번에 사라짐 — 허수 취소'); }
        if (!isT) continue;
        // 체결 끊김 (같은 구간에서 한 번만)
        if (!s.status.match(/locked|vi|auction/) && t - s.lastTradeT >= 2.5 && m.gapWarnSeg !== s.segIdx && t > 3) {
          m.gapWarnSeg = s.segIdx; say('bad', '체결이 ' + (t - s.lastTradeT).toFixed(0) + '초째 끊김 — 템포가 죽고 있음');
        }
        // 시가 이탈 (시가선을 보여 주는 종목만)
        if (MT.openKnown(s)) {
          const below = s.price < s.openPx;
          if (below && !m.belowOpen) say('bad', '당일 시가 ' + MT.fmt(s.openPx) + '원 이탈');
          m.belowOpen = below;
        }
      }
      return out;
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
