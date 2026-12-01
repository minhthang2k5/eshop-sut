"""Re-computes, from the raw .jtl files, the specific claims in the external AI's analysis that are NOT
already in ground_truth.md (Task 2). Output is pasted into AI_Analysis_Review.md.

    python hw05/scripts/verify_ai_claims.py > hw05/analysis/verify_ai_claims_output.txt
"""
from __future__ import annotations

import csv
import statistics
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parents[2]
JTL = ROOT / "hw05" / "results" / "jtl"


def load(name: str):
    rows = [r for r in csv.DictReader((JTL / f"23120354_{name}_20261201.jtl").open(encoding="utf-8"))
            if not r["label"].upper().startswith("SETUP")]
    t0 = min(int(r["timeStamp"]) for r in rows)
    for r in rows:
        r["t"] = (int(r["timeStamp"]) - t0) / 1000
        r["el"] = int(r["elapsed"])
    return rows


def pct(v, p):
    v = sorted(v)
    return v[min(len(v) - 1, max(0, round(p / 100 * len(v)) - 1))]


def autocorr(x, lag):
    m = statistics.fmean(x)
    den = sum((a - m) ** 2 for a in x)
    return sum((x[i] - m) * (x[i + lag] - m) for i in range(len(x) - lag)) / den if den else 0.0


print("== Total non-setUp samples over the 4 runs ==")
tot = {n: len(load(n)) for n in ["Load", "Stress", "Spike", "Soak"]}
print(tot, "sum =", sum(tot.values()), "(AI said ~660,000)")

print("\n== Spike: periodicity claim 'autocorrelation peak 0.82 at lag 23 s' ==")
sp = load("Spike")
for lo, hi in [(70, 128), (60, 139)]:
    per = {}
    for r in sp:
        if lo <= r["t"] < hi:
            per.setdefault(int(r["t"]), []).append(r["el"])
    series = [statistics.fmean(per[s]) for s in sorted(per)]
    ac = {k: autocorr(series, k) for k in range(1, 41)}
    top = sorted(ac.items(), key=lambda kv: -kv[1])[:5]
    print(f"seconds {lo}-{hi}: n={len(series)}  lag23={ac[23]:.2f}  lags20-22={[round(ac[k], 2) for k in (20, 21, 22)]}  top5 lags={[(k, round(v, 2)) for k, v in top]}")

print("\n== Stress: peak throughput and VU ==")
st = load("Stress")
sec = {}
for r in st:
    sec[int(r["t"])] = sec.get(int(r["t"]), 0) + 1
best10 = max(range(0, max(sec) - 9), key=lambda s: sum(sec.get(i, 0) for i in range(s, s + 10)))
print(f"best 10 s window: {sum(sec.get(i, 0) for i in range(best10, best10 + 10)) / 10:.1f} req/s at seconds {best10}-{best10 + 10}; best 1 s: {max(sec.values())} req/s")
print("max allThreads:", max(int(r["allThreads"]) for r in st))

print("\n== Soak: per-minute p99 in the 12-minute hold (seconds 60-780) and ramp-up vs ramp-down ==")
sk = load("Soak")
print("p99/min:", [pct([r["el"] for r in sk if 60 + 60 * m <= r["t"] < 120 + 60 * m], 99) for m in range(12)])
up = [r["el"] for r in sk if r["t"] < 57]
down = [r["el"] for r in sk if r["t"] > 780]
print(f"ramp-up p95={pct(up, 95)} (n={len(up)})  ramp-down p95={pct(down, 95)} (n={len(down)})")

print("\n== Soak: is there any WAL / journal file or PRAGMA in the SUT? ==")
be = ROOT / "backend"
print("files:", sorted(p.name for p in be.glob("database.sqlite*")))
src = (be / "database.js").read_text(encoding="utf-8") + (be / "server.js").read_text(encoding="utf-8")
print("'pragma' in source:", "pragma" in src.lower(), "| 'WAL' in source:", "WAL" in src)
print("initDatabase DROPs tables at every start:", "DROP TABLE IF EXISTS" in (be / "database.js").read_text(encoding="utf-8"))
