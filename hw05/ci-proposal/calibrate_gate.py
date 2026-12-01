"""Calibrates and tests perf_gate.py on the REAL .jtl files of this homework (no synthetic traffic except where labelled).

    python hw05/ci-proposal/calibrate_gate.py > hw05/ci-proposal/calibration_output.txt

A. Null experiments (nothing changed, same load): how often does each rule raise a false alarm?
B. Detection delay: Soak shows a real, slow degradation at constant load; when does the gate see it?
C. Sensitivity: add a known delay to one endpoint (labelled SYNTHETIC) and find the smallest delay the gate catches.
"""
from __future__ import annotations

import itertools
import random
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import perf_gate as G  # noqa: E402

JTL = HERE.parents[0] / "results" / "jtl"
sys.stdout.reconfigure(encoding="utf-8")
load = lambda n: G.load_rows(JTL / f"23120354_{n}_20261201.jtl")  # noqa: E731
LOAD, SOAK, SPIKE, STRESS = load("Load"), load("Soak"), load("Spike"), load("Stress")


def hold_start(rows):  # first time the VU count reaches its plateau
    return min(r["t"] for r in G.plateau(rows))


def windows(rows, t0, length, count):
    return [G.summarize(G.window(rows, t0 + i * length, t0 + (i + 1) * length)) for i in range(count)]


def naive(base, cand):  # the rule many teams start with: overall p95 up by 10 %
    return cand["p95"]["ALL"] > 1.10 * base["p95"]["ALL"]


print("# A. Null experiment: Load hold at 100 VU (300 s), split into equal windows, every ordered pair (baseline, candidate)")
t0 = hold_start(LOAD)
print(f"Load hold starts at {t0:.0f} s; p95 over the whole hold = {G.p95([r['el'] for r in G.plateau(LOAD)])} ms\n")
print("| Window | Pairs | Naive rule (overall p95 > +10 %) false alarms | Gate rule, 1 run vs 1 run (WARN or FAIL) | Gate rule, 3 vs 3 runs (WARN or FAIL) |")
print("|---|---:|---:|---:|---:|")
for length in (20, 50, 100):
    n = int(300 // length)
    ws = windows(LOAD, t0, length, n)
    pairs = [(a, b) for a, b in itertools.permutations(range(n), 2)]
    fa_naive = sum(naive(ws[a], ws[b]) for a, b in pairs)
    fa_gate = sum(G.judge([ws[a]], [ws[b]])["verdict"] != "PASS" for a, b in pairs)
    tri = ""
    if n >= 6:
        idx = range(n)
        splits = [(c, [i for i in idx if i not in c]) for c in itertools.combinations(idx, 3)]
        splits = [(b, c[:3]) for b, c in splits]
        bad = sum(G.judge([ws[i] for i in b], [ws[i] for i in c])["verdict"] != "PASS" for b, c in splits)
        tri = f"{bad} / {len(splits)}"
    print(f"| {length} s ({n} windows) | {len(pairs)} | {fa_naive} ({fa_naive / len(pairs):.0%}) | {fa_gate} ({fa_gate / len(pairs):.0%}) | {tri or 'n/a'} |")

ws50 = windows(LOAD, t0, 50, 6)
worst = {}
for a_, b_ in itertools.permutations(range(6), 2):
    for lab, v in ws50[b_]["p95"].items():
        if lab in ws50[a_]["p95"]:
            worst[lab] = max(worst.get(lab, -99), v - ws50[a_]["p95"][lab])
print(f"\nLargest p95 increase between any two 50 s windows with NO code change (ms): {dict(sorted(worst.items()))}")
print(f"Gate limit for an endpoint with a 4 ms p95 baseline: +{G.threshold(4):.1f} ms; with a 100 ms baseline: +{G.threshold(100):.1f} ms")

print("\nOther same-load comparisons that must PASS (different runs, nothing changed in the code):")
base = G.summarize(G.plateau(LOAD))
st100 = [r for r in STRESS if r["t"] > 380 and r["vu"] == 100]
sp_base = [r for r in SPIKE if r["t"] < 60]
sp_post = [r for r in SPIKE if r["t"] > 145 and r["vu"] <= 55]
for name, a_rows, b_rows in [("Load hold (100 VU) vs Stress tail (100 VU, %d samples)" % len(st100), G.plateau(LOAD), st100),
                             ("Spike baseline (50 VU, %d samples) vs Spike after the burst (%d samples)" % (len(sp_base), len(sp_post)), sp_base, sp_post)]:
    r = G.judge([G.summarize(a_rows)], [G.summarize(b_rows)])
    print(f"- {name}: overall p95 {G.p95([x['el'] for x in a_rows])} -> {G.p95([x['el'] for x in b_rows])} ms, gate verdict {r['verdict']}, naive rule fires: "
          f"{naive(G.summarize(a_rows), G.summarize(b_rows))}")

print("\n# B. Detection delay on a real degradation: Soak, 1000 VU constant, baseline = minutes 1-3 of the hold, candidate = 3 minutes later in the run")
s0 = hold_start(SOAK)
b = windows(SOAK, s0, 60, 3)
print(f"Soak hold starts at {s0:.0f} s; per-minute overall p95 = {[G.summarize(G.window(SOAK, s0 + 60 * m, s0 + 60 * (m + 1)))['p95']['ALL'] for m in range(12)]}\n")
print("| Candidate = minutes | Overall p95 base -> cand (ms) | Gate (3 vs 3 runs) | Endpoints flagged FAIL (3 vs 3) | Gate (1 vs 1 run, minute k vs minute 1) |")
print("|---|---|---|---|---|")
for k in range(3, 10):
    c = windows(SOAK, s0 + 60 * k, 60, 3)
    res = G.judge(b, c)
    one = G.judge([b[0]], [G.summarize(G.window(SOAK, s0 + 60 * k, s0 + 60 * (k + 1)))])
    print(f"| {k + 1}-{k + 3} | {G.p95([x['el'] for x in G.window(SOAK, s0, s0 + 180)])} -> {G.p95([x['el'] for x in G.window(SOAK, s0 + 60 * k, s0 + 60 * (k + 3))])} | {res['verdict']} | {', '.join(l[:2] for l, d in res['labels'].items() if d['verdict'] == 'FAIL') or '-'} | {one['verdict']} |")
print(f"\nNightly drift check (last 2 min vs first 2 min of the hold, tolerance x1.5): {G.drift(SOAK)}")
print(f"Same check on Load (5 min hold): {G.drift(LOAD)}")

print("\n# C. SYNTHETIC sensitivity: add X ms to every sample of ONE endpoint in the candidate windows (Load hold, 50 s windows, 3 vs 3)")
ws_rows = [G.window(LOAD, t0 + i * 50, t0 + (i + 1) * 50) for i in range(6)]
random.seed(1)
print("| Endpoint (baseline p95 ms) | Smallest delay caught (3 vs 3) | Smallest delay caught (1 vs 1) |")
print("|---|---:|---:|")
for lab in ["03 Search", "09 Apply coupon", "10 Checkout", "12 My orders"]:
    lab_full = next(r["label"] for r in LOAD if r["label"].endswith(lab[3:]) or r["label"] == lab)
    def bump(rows, x):
        return [dict(r, el=r["el"] + x) if r["label"] == lab_full else r for r in rows]
    found3 = found1 = None
    for x in range(0, 41):
        base3 = [G.summarize(ws_rows[i]) for i in range(3)]
        cand3 = [G.summarize(bump(ws_rows[i], x)) for i in range(3, 6)]
        if found3 is None and G.judge(base3, cand3)["labels"].get(lab_full, {}).get("verdict") == "FAIL":
            found3 = x
        if found1 is None and G.judge([base3[0]], [cand3[0]])["labels"].get(lab_full, {}).get("verdict") in ("WARN", "FAIL"):
            found1 = x
    p = base3[0]["p95"].get(lab_full)
    print(f"| {lab_full} ({p:.0f}) | +{found3} ms | +{found1} ms |")
