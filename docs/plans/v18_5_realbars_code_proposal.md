# v18.5 실제 시세 차트 코드 초안 (Python 추출 도구 + JS 연결)

> 이 문서는 구현 전 검토용 초안입니다. 기존 앱 파일은 수정하지 않았습니다.

---

## 1. 오프라인 표본 추출 도구 초안 (`scalping-trainer/tools/build_real_bars.py`)

표준 라이브러리만 사용하며, `badak-bot/cache/`의 파일은 읽기만 합니다.

```python
#!/usr/bin/env python3
"""리노 과정 실제 시세 표본 추출 도구 (오프라인 · 표준 라이브러리 전용).

읽기 전용 입력:
  - C:/DATA/cording/badak-bot/cache/dailystore.json.gz
  - C:/DATA/cording/badak-bot/cache/index_daily.json
출력:
  - scalping-trainer/js/leeno/real-bars.js
"""
from __future__ import annotations

import datetime as dt
import gzip
import json
import math
import random
import statistics
from pathlib import Path

DAILY_PATH = Path(r"C:\DATA\cording\badak-bot\cache\dailystore.json.gz")
INDEX_PATH = Path(r"C:\DATA\cording\badak-bot\cache\index_daily.json")
OUT_PATH = Path(__file__).resolve().parent.parent / "js" / "leeno" / "real-bars.js"

SEED = 20261220
TARGET_PER_KIND = 8       # 종류당 목표 표본 수
MAX_PER_STOCK_KIND = 1    # 같은 종목·같은 종류 최대 1개
MAX_PER_STOCK_TOTAL = 2   # 전체 종류 합산 같은 종목 최대 2개
MIN_GAP_DAILY = 40        # 같은 종목 내 구간 최소 이격(거래일)
MIN_GAP_WEEKLY = 15       # 같은 종목 내 주봉 최소 이격(주)
NORM_BASE = 10000         # 종목 정규화 기준가 (1틱 = 10원 = 0.1%)
NORM_TICK = 10
IDX_BASE = 250000         # 지수 정규화 기준가 (2500.00pt * 100)


# ---------- 공용 수치 도우미 (JS sceneGen과 동일 기준) ----------
def ma(bars: list[dict], n: int, idx: int | None = None) -> float | None:
    i = len(bars) - 1 if idx is None else idx
    if i + 1 < n:
        return None
    return sum(bars[k]["c"] for k in range(i - n + 1, i + 1)) / n


def slope(bars: list[dict], n: int, k: int) -> float | None:
    a = ma(bars, n)
    b = ma(bars, n, len(bars) - 1 - k)
    return None if (a is None or b is None) else a - b


def avg_v(bars: list[dict], idx: int | None = None, n: int = 20) -> float:
    i = len(bars) - 1 if idx is None else idx
    s = bars[max(0, i - n + 1) : i + 1]
    return sum(x["v"] for x in s) / len(s) if s else 0.0


def high_before(bars: list[dict], start: int, end: int) -> float:
    return max(bars[k]["h"] for k in range(max(0, start), end))


def tick_size(p: float) -> int:
    if p < 2000: return 1
    if p < 5000: return 5
    if p < 20000: return 10
    if p < 50000: return 50
    if p < 200000: return 100
    if p < 500000: return 500
    return 1000


def limit_up(prev: float) -> int:
    raw = prev * 1.3
    t = tick_size(raw)
    return int(math.floor(raw / t) * t)


# ---------- 이상 구간 필터 · 주봉 변환 ----------
def is_clean_window(win: list[dict], is_index: bool = False) -> bool:
    """거래정지·액면분할·병합·오류 봉 포함 구간을 제거합니다."""
    if not win:
        return False
    flat_run = 0
    for i, b in enumerate(win):
        if b["c"] <= 0:
            return False
        if not is_index:
            if b["o"] <= 0 or b["h"] <= 0 or b["l"] <= 0 or b["v"] <= 0:
                return False
            if b["h"] < max(b["o"], b["c"]) or b["l"] > min(b["o"], b["c"]):
                return False
            if b["c"] < 1000:  # 초저가 동전주 제외
                return False
            flat_run = flat_run + 1 if b["h"] == b["l"] else 0
            if flat_run >= 3:  # 연속 3일 시고저종 동일(거래정지 의심)
                return False
        if i > 0:
            ratio = b["c"] / win[i - 1]["c"]
            # 한국장 가격제한폭 ±30% 초과 변동(액면분할·병합·권리락 등) 차단
            if ratio < 0.68 or ratio > 1.32:
                return False
    if not is_index:
        # 일평균 거래대금 3억 원 미만 극저유동성 구간 제외
        avg_val = sum(b["c"] * b["v"] for b in win[-20:]) / min(20, len(win))
        if avg_val < 3e8:
            return False
    return True


def to_weekly(daily: list[dict]) -> list[dict]:
    """일봉을 ISO 주차별 실제 주봉으로 집계합니다."""
    weeks: list[dict] = []
    cur_key = None
    for b in daily:
        y, m, d = map(int, b["d"].split("-"))
        wk = dt.date(y, m, d).isocalendar()[:2]
        if wk != cur_key:
            cur_key = wk
            weeks.append({"d": b["d"], "o": b["o"], "h": b["h"], "l": b["l"], "c": b["c"], "v": b["v"]})
        else:
            w = weeks[-1]
            w["h"] = max(w["h"], b["h"])
            w["l"] = min(w["l"], b["l"])
            w["c"] = b["c"]
            w["v"] += b["v"]
    return weeks


# ---------- 24종 패턴 매처 (JS drills-a/b.js 조건과 1:1 대응) ----------
# 반환값: None(불일치) 또는 dict(메타 정보, 예: {"k": kIdx, "score": 품질점수})

def match_regime(kind: str, w: list[dict]) -> dict | None:
    # w: 길이 210 (120일선 워밍업 + 90일 표시), 종가만 사용 (o=h=l=c)
    n = len(w)
    m20, m60 = ma(w, 20), ma(w, 60)
    if m20 is None or m60 is None:
        return None
    c_now = w[-1]["c"]
    if kind == "bull":
        hi = max(x["c"] for x in w[n - 70 : n - 25])
        if c_now > hi * 1.005 and m20 > m60 * 1.005 and c_now > m20:
            return {"score": (c_now / hi - 1.0)}
    elif kind == "box":
        c60 = [x["c"] for x in w[-60:]]
        rng = (max(c60) - min(c60)) / m60
        if abs(c_now / m60 - 1.0) < 0.025 and 0.04 <= rng <= 0.14:
            return {"score": -abs(c_now / m60 - 1.0)}
    elif kind == "resist":
        hi30 = max(x["c"] for x in w[-30:])
        if hi30 * 0.92 < c_now < hi30 * 0.982 and m20 >= m60 * 0.99:
            return {"score": (hi30 / c_now - 1.0)}
    elif kind == "base":
        # 끝에서 4~8거래일 전에 −5% 이하 급락일(k) 발생, 현재는 k-1 종가 아래 반등 중
        for k in range(n - 9, n - 4):
            drop = w[k]["c"] / w[k - 1]["c"] - 1.0
            if drop <= -0.05 and w[k]["c"] * 1.015 < c_now < w[k - 1]["c"] * 0.992:
                return {"k": k, "score": -drop}
    elif kind == "panic":
        day_chg = c_now / w[-2]["c"] - 1.0
        drop18 = c_now / w[-19]["c"] - 1.0
        if day_chg <= -0.035 and drop18 <= -0.06:
            return {"score": -day_chg}
    return None


def match_smart(kind: str, w: list[dict]) -> dict | None:
    n = len(w)
    if kind in ("dead", "alive"):
        # 주봉 (길이 65~80)
        m20 = ma(w, 20)
        if m20 is None or n < 55:
            return None
        if kind == "dead":
            # 앞 25주 이상 상승(저점 대비 고점 1.45배↑) 뒤 이번 주 20주선 −4% 이탈
            prev_hi = max(x["h"] for x in w[-35:-5])
            prev_lo = min(x["l"] for x in w[-55:-25])
            was_above = sum(1 for i in range(n - 20, n - 3) if w[i]["c"] > (ma(w, 20, i) or 1e18))
            if prev_hi / prev_lo >= 1.45 and was_above >= 12 and w[-1]["c"] < m20 * 0.955 and w[-2]["c"] >= (ma(w, 20, n - 2) or 0) * 0.98:
                return {"score": prev_hi / prev_lo}
        else:  # alive
            if all(w[i]["c"] > (ma(w, 20, i) or 1e18) * 1.005 for i in range(n - 30, n)):
                gain = w[-1]["c"] / w[-30]["c"] - 1.0
                if gain >= 0.25:
                    return {"score": gain}
        return None

    # 일봉 (길이 150)
    if kind == "A":
        for k in range(n - 45, n - 20):
            av = avg_v(w, k - 1, 20)
            if av <= 0:
                continue
            chg = w[k]["c"] / w[k - 1]["c"] - 1.0
            if chg >= 0.12 and w[k]["c"] > w[k]["o"] and w[k]["v"] >= av * 4.0:
                peak = max(x["h"] for x in w[k + 1 : n - 5])
                if peak >= w[k]["c"] * 1.35 and 0.975 <= w[-1]["c"] / w[k]["c"] <= 1.045:
                    return {"k": k, "score": peak / w[k]["c"]}
    elif kind in ("B", "Bdown"):
        up = kind == "B"
        s3 = slope(w, 20, 3)
        m7, m11 = ma(w, 20, n - 7), ma(w, 20, n - 11)
        if s3 is None or m7 is None or m11 is None:
            return None
        past = m7 - m11
        if up and not (s3 > 0 and past < 0):
            return None
        if not up and not (s3 < 0):
            return None
        for k in range(n - 38, n - 15):
            av = avg_v(w, k - 1, 20)
            if av <= 0:
                continue
            chg = w[k]["c"] / w[k - 1]["c"] - 1.0
            if chg >= 0.14 and w[k]["c"] > w[k]["o"] and w[k]["v"] >= av * 4.0:
                after = w[k + 1 :]
                lo_after = min(x["l"] for x in after)
                avg_after_v = sum(x["v"] for x in after) / len(after)
                if lo_after > w[k]["o"] * 1.005 and w[-1]["c"] < w[k]["c"] * 0.995 and avg_after_v < w[k]["v"] * 0.35:
                    return {"k": k, "score": chg}
    return None


def match_vol3(kind: str, w: list[dict]) -> dict | None:
    # 일봉 (길이 110: 60일 워밍업 + 50일 표시)
    n = len(w)
    if kind == "limit":
        b, prev = w[-1], w[-2]
        if b["c"] >= limit_up(prev["c"]) and b["c"] == b["h"] and b["v"] >= avg_v(w, n - 2, 20) * 3.0:
            return {"k": n - 1, "score": b["v"] / max(1.0, avg_v(w, n - 2, 20))}
    elif kind == "d1":
        b, prev = w[-1], w[-2]
        av = avg_v(w, n - 2, 20)
        if b["c"] > b["o"] and b["c"] / prev["c"] - 1.0 >= 0.12 and b["v"] >= av * 6.0:
            return {"k": n - 1, "score": b["v"] / av}
    elif kind in ("d2clean", "d2wick"):
        k = n - 2
        b1, prev1, b2 = w[k], w[k - 1], w[-1]
        av = avg_v(w, k - 1, 20)
        if not (b1["c"] > b1["o"] and b1["c"] / prev1["c"] - 1.0 >= 0.12 and b1["v"] >= av * 5.0):
            return None
        if not (b2["c"] < b2["o"]):
            return None
        body = b2["o"] - b2["c"]
        wick = b2["h"] - b2["o"]
        drop = b2["c"] / b2["o"] - 1.0
        if kind == "d2clean":
            if drop <= -0.025 and wick / max(1.0, body) <= 0.25 and wick / b2["o"] <= 0.012:
                return {"k": k, "score": -drop}
        else:
            if wick / b2["o"] >= 0.04 and wick >= body * 0.8:
                return {"k": k, "score": wick / b2["o"]}
    return None


def match_abcd(kind: str, w: list[dict]) -> dict | None:
    # 일봉 (길이 130: 60일 워밍업 + 70일 표시)
    n = len(w)
    if kind in ("A", "fall"):
        s2 = slope(w, 20, 2)
        m8, m12 = ma(w, 20, n - 8), ma(w, 20, n - 12)
        if s2 is None or m8 is None or m12 is None:
            return None
        if kind == "A":
            if s2 > 0 and m8 < m12 and w[-1]["c"] > (ma(w, 20) or 0):
                return {"score": s2 / w[-1]["c"]}
        else:
            if s2 < 0 and w[-1]["c"] < (ma(w, 20) or 0) * 0.985:
                return {"score": -s2 / w[-1]["c"]}
    elif kind in ("D2ok", "D2bad"):
        # 앞 20일 상승 → D(-3), D+1(-2) 하락 조정 → D+2(-1) 판별
        if w[-4]["c"] / w[-24]["c"] < 1.12:
            return None
        if not (w[-3]["c"] < w[-4]["c"] and w[-2]["c"] < w[-3]["c"]):
            return None
        res = high_before(w, n - 35, n - 3)
        t, prev = w[-1], w[-2]
        if res <= t["c"] * 1.02:
            return None
        if kind == "D2ok":
            if t["c"] >= prev["c"] * 1.003 and t["c"] > t["o"] * 1.003:
                return {"score": t["c"] / prev["c"] - 1.0}
        else:
            if t["c"] < prev["c"] * 0.99 and t["c"] < t["o"] * 0.99:
                return {"score": prev["c"] / t["c"] - 1.0}
    elif kind == "E":
        res = high_before(w, n - 31, n - 1)
        t, prev = w[-1], w[-2]
        av = avg_v(w, n - 2, 20)
        if t["c"] > res * 1.01 and t["c"] > t["o"] and t["c"] / prev["c"] - 1.0 >= 0.08 and t["v"] >= av * 3.0:
            return {"score": t["c"] / prev["c"] - 1.0}
    return None


def match_split(kind: str, w: list[dict]) -> dict | None:
    # 일봉 (길이 120: 60일 워밍업 + 60일 표시)
    n = len(w)
    m60 = ma(w, 60)
    if m60 is None:
        return None
    t, prev = w[-1], w[-2]
    if kind == "pyramid":
        res = high_before(w, n - 26, n - 1)
        av = avg_v(w, n - 2, 20)
        if t["c"] > res * 1.008 and t["c"] > t["o"] and t["c"] / prev["c"] - 1.0 >= 0.04 and t["v"] >= av * 2.0:
            return {"score": t["v"] / av}
    elif kind == "wick":
        for k in range(n - 30, n - 10):
            av = avg_v(w, k - 1, 20)
            wick_pct = (w[k]["h"] - max(w[k]["o"], w[k]["c"])) / w[k]["c"]
            if w[k]["v"] >= av * 3.0 and wick_pct >= 0.05:
                mid_lo = min(x["c"] for x in w[k + 1 : n - 3])
                if mid_lo < w[k]["h"] * 0.90 and 0.935 <= t["c"] / w[k]["h"] <= 0.99:
                    return {"k": k, "score": wick_pct}
    elif kind == "cut":
        m60_prev = ma(w, 60, n - 2)
        if m60_prev and t["c"] < m60 * 0.992 and prev["c"] > m60_prev * 0.995 and t["c"] / prev["c"] - 1.0 <= -0.025:
            return {"score": -(t["c"] / prev["c"] - 1.0)}
    elif kind == "fut":
        m20 = ma(w, 20)
        if m20 and t["c"] > m20 and t["c"] > t["o"] and t["c"] / prev["c"] - 1.0 >= 0.025 and t["c"] > w[-20]["c"] * 1.05:
            return {"score": t["c"] / prev["c"] - 1.0}
    elif kind == "avg":
        if t["c"] < m60 * 0.965 and t["c"] < w[-15]["c"] * 0.92:
            return {"score": 1.0 - t["c"] / m60}
    return None


# ---------- 익명화 및 델타 인코딩 ----------
def encode_ohlcv(win: list[dict], meta: dict) -> dict:
    """종목코드·날짜 제거 + 기준가 10,000원 정규화 + 틱 델타 평탄화."""
    scale = NORM_BASE / win[0]["c"]
    med_v = max(1.0, statistics.median(b["v"] for b in win))
    flat: list[int] = []
    prev_t = NORM_BASE // NORM_TICK  # 1000틱 (= 10,000원)
    for i, b in enumerate(win):
        o = round(b["o"] * scale / NORM_TICK)
        h = round(b["h"] * scale / NORM_TICK)
        l = round(b["l"] * scale / NORM_TICK)
        c = round(b["c"] * scale / NORM_TICK)
        h = max(h, o, c)
        l = min(l, o, c)
        vr = max(1, round(b["v"] / med_v * 100))
        if i == 0:
            prev_t = c
            flat.extend([o - c, h - c, l - c, 0, vr])
        else:
            flat.extend([o - prev_t, h - prev_t, l - prev_t, c - prev_t, vr])
            prev_t = c
    out = {"d": flat}
    if "k" in meta:
        out["k"] = meta["k"]
    return out


def encode_index(win: list[dict], meta: dict) -> dict:
    """코스피 종가 전용 델타 인코딩 (가짜 OHLCV 생성 없음)."""
    scale = IDX_BASE / win[0]["c"]
    prev = IDX_BASE
    deltas: list[int] = []
    for i, b in enumerate(win):
        cur = round(b["c"] * scale)
        deltas.append(0 if i == 0 else cur - prev)
        prev = cur
    out = {"c": deltas}
    if "k" in meta:
        out["k"] = meta["k"]
    return out


# ---------- 메인 파이프라인 ----------
def main() -> None:
    rng = random.Random(SEED)
    pools: dict[str, list[dict]] = {}
    stock_used: dict[str, int] = {}

    # 1) 지수 스캔 (l-regime)
    idx_raw = json.loads(INDEX_PATH.read_text(encoding="utf-8"))["kospi"]
    idx_bars = [{"d": d, "o": c, "h": c, "l": c, "c": float(c), "v": 0} for d, c in idx_raw if c and c > 0]
    for kind in ("bull", "box", "resist", "base", "panic"):
        key = f"l-regime:{kind}"
        cands = []
        last_end = -999
        for end in range(210, len(idx_bars), 5):
            if end - last_end < MIN_GAP_DAILY:
                continue
            win = idx_bars[end - 210 : end]
            if not is_clean_window(win, is_index=True):
                continue
            m = match_regime(kind, win)
            if m:
                cands.append((m["score"], win, m))
                last_end = end
        rng.shuffle(cands)
        cands.sort(key=lambda x: x[0], reverse=True)
        pools[key] = [encode_index(w, m) for _, w, m in cands[:TARGET_PER_KIND]]
        print(f"{key:18s} 후보={len(cands):4d} 선정={len(pools[key]):2d}")

    # 2) 개별 종목 스캔 (dailystore.json.gz)
    with gzip.open(DAILY_PATH, "rt", encoding="utf-8") as f:
        codes = json.load(f)["codes"]

    specs = [
        ("l-smart", ("A", "B", "Bdown"), 150, False, match_smart),
        ("l-smart", ("dead", "alive"), 70, True, match_smart),
        ("l-vol3", ("limit", "d1", "d2clean", "d2wick"), 110, False, match_vol3),
        ("l-abcd", ("A", "fall", "D2ok", "D2bad", "E"), 130, False, match_abcd),
        ("l-split", ("pyramid", "wick", "cut", "fut", "avg"), 120, False, match_split),
    ]
    # 종목 순서를 고정 시드로 섞어 특정 대형주 편중 방지
    code_list = sorted(codes.keys())
    rng.shuffle(code_list)

    for scene_id, kinds, win_len, weekly, matcher in specs:
        for kind in kinds:
            key = f"{scene_id}:{kind}"
            cands = []
            for code in code_list:
                if stock_used.get(code, 0) >= MAX_PER_STOCK_TOTAL:
                    continue
                raw = codes[code].get("bars") or []
                bars = [{"d": r[0], "o": r[1], "h": r[2], "l": r[3], "c": r[4], "v": r[5]} for r in raw]
                if weekly:
                    bars = to_weekly(bars)
                if len(bars) < win_len:
                    continue
                gap = MIN_GAP_WEEKLY if weekly else MIN_GAP_DAILY
                step = 1 if weekly else 3
                best_for_stock = None
                for end in range(win_len, len(bars) + 1, step):
                    win = bars[end - win_len : end]
                    if not is_clean_window(win):
                        continue
                    m = matcher(kind, win)
                    if m and (best_for_stock is None or m["score"] > best_for_stock[0]):
                        best_for_stock = (m["score"], code, win, m)
                if best_for_stock:
                    cands.append(best_for_stock)
            cands.sort(key=lambda x: x[0], reverse=True)
            picked = []
            for _, code, win, m in cands:
                if len(picked) >= TARGET_PER_KIND:
                    break
                if stock_used.get(code, 0) >= MAX_PER_STOCK_TOTAL:
                    continue
                stock_used[code] = stock_used.get(code, 0) + 1
                picked.append(encode_ohlcv(win, m))
            pools[key] = picked
            print(f"{key:18s} 후보={len(cands):4d} 선정={len(picked):2d}")

    # 3) JS 파일 출력 (표본당 1줄로 700줄 제한 준수)
    lines = [
        "/* 리노 과정 실제 시세 표본 (종목코드·날짜 제거 · 정규화 델타 인코딩 · 자동 생성). */",
        "(function (root) {",
        "  const MT = root.MT;",
        "  const L = MT.leeno = MT.leeno || {};",
        "  const D = L.realBars = {",
    ]
    for key, items in pools.items():
        lines.append(f"    {json.dumps(key)}: [")
        for it in items:
            lines.append("      " + json.dumps(it, separators=(",", ":")) + ",")
        lines.append("    ],")
    lines.extend([
        "  };",
        "  // 디코더: seed 기반으로 기준가·거래량 스케일링 후 {o,h,l,c,v} 배열 복원",
        "  L.pickReal = function (r, key, opts) {",
        "    const pool = D[key];",
        "    if (!pool || !pool.length) return null;",
        "    const item = r.pick(pool);",
        "    const rt = MT.roundTick;",
        "    if (item.c) { // 지수 종가 전용",
        "      const s0 = (opts && opts.base) || r.int(2300, 2900);",
        "      let cur = 250000;",
        "      const out = item.c.map((dc) => { cur += dc; const p = Math.round(cur / 250000 * s0 * 100) / 100; return { o: p, h: p, l: p, c: p, v: 0 }; });",
        "      if (item.k != null) out.kIdx = item.k; out.real = true; out.lineOnly = true;",
        "      return out;",
        "    }",
        "    const s0 = (opts && opts.base) || r.int(30, 150) * 100;",
        "    const baseV = r.int(80, 160) * 1000;",
        "    const scale = s0 / 10000;",
        "    let prevT = 1000;",
        "    const out = [];",
        "    const a = item.d;",
        "    for (let i = 0; i < a.length; i += 5) {",
        "      const o = rt((prevT + a[i]) * 10 * scale);",
        "      const h0 = rt((prevT + a[i + 1]) * 10 * scale);",
        "      const l0 = rt((prevT + a[i + 2]) * 10 * scale);",
        "      const c = rt((prevT + a[i + 3]) * 10 * scale);",
        "      out.push({ o, h: Math.max(o, c, h0), l: Math.min(o, c, l0), c, v: Math.max(1, Math.round(baseV * a[i + 4] / 100)) });",
        "      prevT += a[i + 3];",
        "    }",
        "    if (item.k != null) out.kIdx = item.k; out.real = true;",
        "    return out;",
        "  };",
        "})(typeof window !== 'undefined' ? window : globalThis);",
    ])
    text = "\n".join(lines) + "\n"
    OUT_PATH.write_text(text, encoding="utf-8")
    print(f"출력 완료: {OUT_PATH} ({len(text.encode('utf-8'))/1024:.1f} KB, {len(lines)}줄)")


if __name__ == "__main__":
    main()
```

---

## 2. JS 차트 선 모드 및 출처 범례 초안 (`js/scene/chart-daily.js`, `css/scene.css`)

지수 차트(`index_daily.json`)처럼 종가만 있는 자료에서 가짜 봉·거래량을 지어내지 않도록 `mode: 'line'`을 추가합니다.

```js
// js/scene/chart-daily.js (MT.dailyChart 내부 변경 요약)
const lineOnly = o.mode === 'line';
const W = 640, PH = 240, VH = lineOnly ? 0 : 56, PAD = 6, RIGHT = 84;
// ... (hi/lo, X, Y, 눈금, spots, 이동평균선 동일) ...

if (lineOnly) {
  // 종가 꺾은선 + 오늘 점
  let cd = '';
  for (let i = from; i <= end; i++) {
    cd += (cd ? ' L' : 'M') + X(i).toFixed(1) + ' ' + Y(bars[i].c).toFixed(1);
  }
  el('path', { d: cd, class: 'dc-close' }, svg);
  el('circle', { cx: X(end).toFixed(1), cy: Y(bars[end].c).toFixed(1), r: 3.5, class: 'dc-close-dot', 'data-spot': 'today' }, svg);
} else {
  // 기존 봉 + 거래량 막대 로직 그대로 유지
}

// 범례(.dc-leg) 끝 문구
const tail = lineOnly
  ? '코스피 종가 선 · 이동평균선'
  : (o.unit === '주' ? '봉 하나 = 1주 · 아래 = 거래량' : '빨강 = 오른 날 · 파랑 = 내린 날 · 아래 = 거래량');
const realNote = o.real ? ' · 과거 실제 차트(종목·날짜 가림)' : '';
// leg 끝에 tail + realNote 표시
```

```css
/* css/scene.css 추가 (2줄) */
.dc-close { fill: none; stroke: #0f172a; stroke-width: 2; }
.dc-close-dot { fill: #0f172a; }
```

---

## 3. 리노 문제 생성기 연결 초안 (`js/leeno/drills-a.js`, `js/leeno/drills-b.js`)

표본이 있으면 실제 표본을 쓰고, 없으면 기존 가짜 봉 생성기로 자동 폴백합니다. 모든 정답용 가로선(`line`)·구간(`spots`)은 선택된 표본 `b`에서 계산합니다.

```js
// js/leeno/drills-a.js — regimeQ 연결 예시
function regimeQ(r, kind) {
  const s0 = r.int(2300, 2900);
  const real = L.pickReal ? L.pickReal(r, 'l-regime:' + kind, { base: s0 }) : null;
  let b = real, line = null, chips = [], a, why, look;

  if (kind === 'bull') {
    if (!b) b = retry(/* 기존 가짜 봉 생성 */, /* 기존 조건 */);
    line = { price: G.highBefore(b, b.length - 70, b.length - 25), label: '뚫어 낸 저항', spot: 'res' };
    // ... chips, a, why, look 동일 ...
  } else if (kind === 'base') {
    if (!b) b = retry(/* 기존 가짜 봉 생성 */, /* 기존 조건 */);
    // 선 차트(실제 코스피)는 시가가 없으므로 급락 직전 종가를 기준선으로 표시
    const basePrice = b.lineOnly ? b[b.kIdx - 1].c : b[b.kIdx].o;
    const baseLabel = b.lineOnly ? '급락 직전 종가' : '지수 기준봉 시가';
    line = { price: basePrice, label: baseLabel, spot: 'base' };
    chips = [ch('급락 뒤 ' + (b.length - 1 - b.kIdx) + '거래일째 반등', 'days')];
    // ...
  }
  // screen():
  // MT.dailyChart(b, { show: 90, mas: [5, 20, 60, 120], lines, spots,
  //   mode: b.lineOnly ? 'line' : null, real: !!b.real, label: '코스피 90일' })
}
```

```js
// js/leeno/drills-a.js — smartQ 연결 예시
function smartQ(r, kind) {
  const name = r.pick(NAMES), s0 = r.int(30, 150) * 100;
  let b = L.pickReal ? L.pickReal(r, 'l-smart:' + kind, { base: s0 }) : null;
  // b가 있으면 b.kIdx로 lines / spots 계산, 없으면 기존 G.daily + retry 폴백
  if (kind === 'A') {
    if (!b) { /* 기존 생성 코드 */ }
    const k = b.kIdx;
    lines = [{ price: b[k].c, label: '기준봉 몸통 상단', spot: 'sm' }];
    spots = { smbar: [k, k] };
  }
  // ... B, Bdown, dead, alive 동일 패턴 ...
  // screen(): MT.dailyChart(b, { show, mas: ..., lines, spots, unit, real: !!b.real, label: ... })
}
```

```js
// js/leeno/drills-b.js — abcdQ / splitQ 연결 예시
function abcdQ(r, kind) {
  const name = r.pick(NAMES), s0 = r.int(30, 150) * 100;
  let b = L.pickReal ? L.pickReal(r, 'l-abcd:' + kind, { base: s0 }) : null;
  if (kind === 'D2ok' || kind === 'D2bad') {
    if (!b) { /* 기존 생성 코드 */ }
    const res = G.highBefore(b, Math.max(0, b.length - 35), b.length - 3);
    lines = [
      { price: res, label: '위 매물대', spot: 'res' },
      { price: b[b.length - 2].c, label: '전일 종가(보합)', spot: 'prev' },
    ];
    spots = { dzone: [b.length - 3, b.length - 1] };
  }
  // ...
}
```

---

## 4. 파이썬-JS 교차 검증 및 시험 초안 (`tests/leeno-test.js`)

파이썬에서 추출한 표본이 JS 규칙·호가 반올림 후에도 100% 통과하는지 `node tests/run.js`에서 자동 검증합니다.

```js
// js/leeno/drills-b.js 끝부분 (또는 별도 헬퍼)에 등록하는 JS 검증 규칙 예시
L.realCheck = {
  'l-regime:bull': (b) => b[b.length - 1].c > G.highBefore(b, b.length - 70, b.length - 25) && ma(b, 20) > ma(b, 60),
  'l-regime:box': (b) => Math.abs(b[b.length - 1].c / ma(b, 60) - 1) < 0.03,
  'l-regime:resist': (b) => b[b.length - 1].c < G.highBefore(b, b.length - 30, b.length) * 0.985,
  'l-regime:base': (b) => b.kIdx != null && b[b.length - 1].c < (b.lineOnly ? b[b.kIdx - 1].c : b[b.kIdx].o),
  'l-regime:panic': (b) => b[b.length - 1].c / b[b.length - 2].c - 1 <= -0.03,
  'l-smart:B': (b) => b.kIdx != null && Math.min(...b.slice(b.kIdx + 1).map((x) => x.l)) > b[b.kIdx].o && slope(b, 20, 3) > 0,
  'l-smart:Bdown': (b) => b.kIdx != null && Math.min(...b.slice(b.kIdx + 1).map((x) => x.l)) > b[b.kIdx].o && slope(b, 20, 3) < 0,
  'l-smart:dead': (b) => b[b.length - 1].c < ma(b, 20) * 0.96,
  'l-smart:alive': (b) => b.slice(-30).every((y, i) => y.c > ma(b, 20, b.length - 30 + i)),
  'l-abcd:A': (b) => slope(b, 20, 2) > 0 && ma(b, 20, b.length - 8) < ma(b, 20, b.length - 12),
  'l-abcd:fall': (b) => slope(b, 20, 2) < 0,
  'l-abcd:D2ok': (b) => { const t = b[b.length - 1]; return t.c >= b[b.length - 2].c && t.c > t.o; },
  'l-abcd:D2bad': (b) => { const t = b[b.length - 1]; return t.c < b[b.length - 2].c && t.c < t.o; },
  'l-split:cut': (b) => b[b.length - 1].c < ma(b, 60) && b[b.length - 2].c > ma(b, 60, b.length - 2) * 0.99,
  'l-split:avg': (b) => b[b.length - 1].c < ma(b, 60) * 0.97,
  // 나머지 9종도 동일하게 등록
};
```

```js
// tests/leeno-test.js 추가 항목 초안
const rbPath = path.join(ROOT, 'js/leeno/real-bars.js');
if (fs.existsSync(rbPath)) {
  const rbRaw = fs.readFileSync(rbPath, 'utf8');
  ok(Buffer.byteLength(rbRaw, 'utf8') <= 320 * 1024, 'leeno: real-bars <= 320KB');
  ok(!/"\d{6}"|\b20\d{2}-\d{2}-\d{2}\b/.test(rbRaw), 'leeno: real-bars anonymized (no code/date)');
  const rbad = [];
  Object.keys(L.realBars || {}).forEach((key) => {
    const pool = L.realBars[key];
    for (let s = 1; s <= 10; s++) {
      const b = L.pickReal(MT.rng(s), key);
      if (!b) continue;
      for (let i = 0; i < b.length; i++) {
        const x = b[i];
        if (!(x.c > 0 && x.h >= Math.max(x.o, x.c) && x.l <= Math.min(x.o, x.c))) rbad.push(key + ':ohlc');
        if (!b.lineOnly && x.v <= 0) rbad.push(key + ':vol');
        if (i > 0 && (x.c / b[i - 1].c < 0.68 || x.c / b[i - 1].c > 1.32)) rbad.push(key + ':jump');
      }
      if (L.realCheck && L.realCheck[key] && !L.realCheck[key](b)) rbad.push(key + ':check@' + s);
    }
  });
  ok(!rbad.length, 'leeno: real-bars pass JS rules', rbad.slice(0, 5).join(', '));
}
```
