"""p95 regression gate for the continuous performance-testing proposal (Task 3).

Two decisions, both runnable offline on .jtl files:

  1. should-run : given the files changed by a commit, decide whether a performance run is worth its cost.
       python perf_gate.py should-run backend/database.js docs/readme.md
  2. compare    : given baseline and candidate .jtl files (same runner, same load shape), flag p95 regressions.
       python perf_gate.py compare --baseline b1.jtl b2.jtl b3.jtl --candidate c1.jtl c2.jtl c3.jtl

Exit code: 0 = PASS, 1 = WARN (one run over the line, re-run once), 2 = FAIL (regression confirmed or hard error).
Stdlib only; reads the compact CSV that jmeter-perf-testing writes (timeStamp, elapsed, label, success, allThreads...).
"""
from __future__ import annotations

import argparse
import csv
import fnmatch
import math
import statistics
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

# ----------------------------------------------------------------------------- 1. should we run at all?
# Rules are checked in order; the first match decides. Everything is a path glob relative to the repo root.
RUN_ALWAYS = ["backend/server.js", "backend/database.js", "backend/package.json", "backend/package-lock.json",
              "hw05/test-plans/*", "hw05/design/*", "hw05/data/*"]       # code that serves requests, or the load itself
RUN_IF_IMPORTED = ["backend/*.js", "backend/**/*.js"]                       # any other backend source file
SKIP = ["docs/*", "*.md", "frontend-*/*", "hw0[1-4]/*", "hw05/results/*", "hw05/ai-audit/*", "hw05/analysis/*",
        "hw05/presentation/*", "hw05/evidence/*", "hw05/bug-evidence/*", ".claude/*"]  # cannot change backend latency


def _match(path: str, patterns: list[str]) -> bool:
    path = path.replace("\\", "/")
    return any(fnmatch.fnmatch(path, p) for p in patterns)


def should_run(changed: list[str], labels: list[str] | None = None) -> tuple[bool, str]:
    labels = labels or []
    if "perf:skip" in labels:
        return False, "label perf:skip"
    if "perf:run" in labels:
        return True, "label perf:run (manual override)"
    hits = [f for f in changed if _match(f, RUN_ALWAYS)]
    if hits:
        return True, f"touches request-serving code or the load model: {hits[0]}" + (f" (+{len(hits) - 1} more)" if len(hits) > 1 else "")
    hits = [f for f in changed if _match(f, RUN_IF_IMPORTED) and not _match(f, SKIP)]
    if hits:
        return True, f"backend source changed: {hits[0]}"
    return False, "only docs, frontend, results or tooling changed; cannot move backend p95"


# ----------------------------------------------------------------------------- 2. p95 comparison
ABS_FLOOR_MS = 3.0     # a p95 change smaller than this is below the 1-ms timer resolution plus run-to-run noise
REL_THRESHOLD = 0.30   # and must also be at least +30 % of the baseline p95 (matters for slow endpoints)
HARD_ERROR_RATE = 0.001  # >0.1 % failed samples fails the gate outright (4xx that the plan expects are "success")
MIN_SAMPLES = 30       # per-endpoint p95 from fewer samples is not trusted


def p95(values: list[int]) -> float:
    v = sorted(values)
    return v[min(len(v) - 1, max(0, round(0.95 * len(v)) - 1))]


def load_rows(path: Path) -> list[dict]:
    """Non-setUp samples with time (s) since the first one."""
    rows = []
    with path.open(encoding="utf-8", newline="") as fh:
        for r in csv.DictReader(fh):
            if r["label"].upper().startswith("SETUP"):
                continue
            rows.append({"t": int(r["timeStamp"]), "el": int(r["elapsed"]), "label": r["label"],
                         "ok": r["success"].lower() == "true", "vu": int(r.get("allThreads") or 0)})
    t0 = min(r["t"] for r in rows)
    for r in rows:
        r["t"] = (r["t"] - t0) / 1000
    return rows


def plateau(rows: list[dict], frac: float = 0.95) -> list[dict]:
    """Samples taken while the VU count is at its plateau (the 'hold'), so ramps do not pollute the percentile."""
    top = max(r["vu"] for r in rows)
    return [r for r in rows if r["vu"] >= frac * top]


def window(rows: list[dict], t_from: float, t_to: float) -> list[dict]:
    return [r for r in rows if t_from <= r["t"] < t_to]


def summarize(rows: list[dict]) -> dict:
    """p95 overall and per endpoint, error rate, sample count."""
    by: dict[str, list[int]] = {}
    for r in rows:
        by.setdefault(r["label"], []).append(r["el"])
    return {"n": len(rows), "err": sum(1 for r in rows if not r["ok"]) / max(1, len(rows)),
            "p95": {"ALL": p95([r["el"] for r in rows]), **{k: p95(v) for k, v in by.items() if len(v) >= MIN_SAMPLES}}}


def threshold(base: float, floor: float = ABS_FLOOR_MS, rel: float = REL_THRESHOLD) -> float:
    return max(floor, rel * base)


def judge(base_runs: list[dict], cand_runs: list[dict], floor: float = ABS_FLOOR_MS, rel: float = REL_THRESHOLD) -> dict:
    """base_runs / cand_runs: lists of summarize() dicts. Returns per-label verdicts and the overall verdict.

    A label regresses when the candidate's p95 exceeds the baseline median by max(floor, rel x baseline) in the median AND in
    at least 2 individual candidate runs (or in the only run when only one is available -> WARN, because one run cannot
    separate a regression from noise).
    """
    if max(r["err"] for r in cand_runs) > HARD_ERROR_RATE:
        return {"verdict": "FAIL", "reason": f"error rate {max(r['err'] for r in cand_runs):.2%} > {HARD_ERROR_RATE:.1%}", "labels": {}}
    labels = sorted(set.intersection(*[set(r["p95"]) for r in base_runs + cand_runs]))
    out, worst = {}, "PASS"
    for lab in labels:
        b = statistics.median(r["p95"][lab] for r in base_runs)
        c = statistics.median(r["p95"][lab] for r in cand_runs)
        thr = threshold(b, floor, rel)
        over = [r["p95"][lab] - b >= thr for r in cand_runs]
        if c - b >= thr and (sum(over) >= 2 or len(cand_runs) == 1):
            v = "FAIL" if len(cand_runs) > 1 else "WARN"
        elif any(over):
            v = "WARN"
        else:
            v = "PASS"
        out[lab] = {"base": b, "cand": c, "delta": c - b, "threshold": thr, "verdict": v}
        worst = max(worst, v, key=["PASS", "WARN", "FAIL"].index)
    return {"verdict": worst, "reason": "", "labels": out}


def drift(rows: list[dict], minutes: int = 2, ratio: float = 1.5) -> dict:
    """Nightly soak check: p95 of the last N minutes of the hold vs the first N minutes (tolerance 1.5x, plus the floor)."""
    hold = plateau(rows)
    t0, t1 = min(r["t"] for r in hold), max(r["t"] for r in hold)
    first = p95([r["el"] for r in window(hold, t0, t0 + 60 * minutes)])
    last = p95([r["el"] for r in window(hold, t1 - 60 * minutes, t1 + 1)])
    bad = last > ratio * first and last - first >= ABS_FLOOR_MS
    return {"first": first, "last": last, "ratio": last / first if first else math.inf, "verdict": "FAIL" if bad else "PASS"}


# ----------------------------------------------------------------------------- CLI
def cmd_compare(a) -> int:
    summ = lambda paths: [summarize(plateau(load_rows(Path(p)))) for p in paths]  # noqa: E731
    res = judge(summ(a.baseline), summ(a.candidate), a.floor, a.rel)
    print(f"verdict: {res['verdict']} {res['reason']}")
    for lab, d in res["labels"].items():
        flag = "" if d["verdict"] == "PASS" else f"  <-- {d['verdict']}"
        print(f"  {lab:<26} base p95 {d['base']:>6.0f} ms  cand {d['cand']:>6.0f} ms  delta {d['delta']:+.0f} (limit +{d['threshold']:.1f}){flag}")
    sus = sorted(((d["delta"], lab) for lab, d in res["labels"].items() if d["verdict"] != "PASS" and lab != "ALL"), reverse=True)
    if sus:  # a blocking handler also slows its neighbours (shared event loop), so rank by size of the jump
        print("  suspects, largest p95 jump first: " + ", ".join(f"{lab} (+{d:.0f} ms)" for d, lab in sus))
    return {"PASS": 0, "WARN": 1, "FAIL": 2}[res["verdict"]]


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("should-run"); s.add_argument("files", nargs="*"); s.add_argument("--label", action="append", default=[])
    c = sub.add_parser("compare"); c.add_argument("--baseline", nargs="+", required=True); c.add_argument("--candidate", nargs="+", required=True)
    c.add_argument("--floor", type=float, default=ABS_FLOOR_MS); c.add_argument("--rel", type=float, default=REL_THRESHOLD)
    d = sub.add_parser("drift"); d.add_argument("jtl")
    a = ap.parse_args()
    if a.cmd == "should-run":
        run, why = should_run(a.files, a.label)
        print(("RUN" if run else "SKIP") + ": " + why)
        sys.exit(0 if run else 3)
    if a.cmd == "drift":
        r = drift(load_rows(Path(a.jtl)))
        print(f"{r['verdict']}: p95 first 2 min {r['first']:.0f} ms, last 2 min {r['last']:.0f} ms (x{r['ratio']:.2f})")
        sys.exit(0 if r["verdict"] == "PASS" else 2)
    sys.exit(cmd_compare(a))


if __name__ == "__main__":
    main()
