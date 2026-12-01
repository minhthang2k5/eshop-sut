"""Runs the gate on the three real CI-smoke results in demo/results/jtl and prints the verdicts.

    python hw05/ci-proposal/run_demo_gate.py > hw05/ci-proposal/demo/gate_results.txt

1 vs 1 uses the whole 90 s hold of each run. 3 vs 3 splits each hold into three 30 s windows and treats them as repeat runs
(the real workflow would use three separate runs; this is the closest check possible with one run per side).
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import perf_gate as G  # noqa: E402

sys.stdout.reconfigure(encoding="utf-8")
D = HERE / "demo" / "results" / "jtl"
rows = {n: G.plateau(G.load_rows(D / f"{n}.jtl")) for n in ("ci_baseline_main", "ci_candidate_unchanged", "ci_candidate_regressed_apply_coupon_8ms")}


def thirds(rs):
    t0 = min(r["t"] for r in rs)
    span = (max(r["t"] for r in rs) - t0) / 3
    return [G.summarize([r for r in rs if t0 + i * span <= r["t"] < t0 + (i + 1) * span]) for i in range(3)]


for cand in ("ci_candidate_unchanged", "ci_candidate_regressed_apply_coupon_8ms"):
    print(f"== {cand} vs ci_baseline_main  ({len(rows['ci_baseline_main'])} / {len(rows[cand])} samples in the hold)")
    for mode, base, c in (("1 run vs 1 run", [G.summarize(rows["ci_baseline_main"])], [G.summarize(rows[cand])]),
                          ("3 windows vs 3 windows", thirds(rows["ci_baseline_main"]), thirds(rows[cand]))):
        res = G.judge(base, c)
        flagged = sorted(((d["delta"], k) for k, d in res["labels"].items() if d["verdict"] != "PASS"), reverse=True)
        print(f"  {mode:<24} verdict {res['verdict']:<5} flagged: " + (", ".join(f"{k} (+{d:.0f} ms, {res['labels'][k]['verdict']})" for d, k in flagged) or "none"))
    print()
