#!/usr/bin/env python3
"""Compute performance metrics straight from a raw JMeter .jtl (CSV) -- the "ground truth"
used to check any AI analysis.

    python jtl_stats.py results.jtl [--profile profile.json] [--spec spec.json]
                        [--monitor resources.csv] [--out report.md] [--charts DIR]
                        [--json summary.json] [--slo p95_ms=2000,error_rate=0.01] [--gate]

What it reports (course slides: "percentiles, not averages", "trend, not one snapshot"):
* per-label table: samples, errors, p50/p90/p95/p99, min/avg/max, throughput
* per-phase table: one row per profile stage (ramp / hold / spike / recovery ...),
  so steady-state (hold) numbers are separated from warm-up and ramp-down
* SLO check on the hold window (load/soak) or whole run, exit code 1 with --gate (CI)
* stress: response time vs concurrency table and the knee (where p95 turns up / errors climb)
* spike: recovery time after the burst ends
* soak: drift of p95 and of backend memory over time
* resources: CPU and memory of the monitored processes (from monitor_process.ps1)

Percentiles use the same estimator as the JMeter HTML dashboard (Apache Commons Math,
"legacy" definition: position = p * (n + 1)).  The GUI Aggregate Report uses a nearest-rank
rule, so its p90/p95/p99 can differ slightly on small samples; --method nearest reproduces it.
Labels starting with "SETUP" are excluded unless --include-setup is given.
"""
from __future__ import annotations

import argparse
import csv
import json
import math
import statistics
import sys
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_jmx import curve_points, dur_to_s, plan_threads, target_at  # noqa: E402

METHOD = "dashboard"


# ---------------------------------------------------------------- maths
def pct(sorted_vals: list[float], p: float) -> float:
    n = len(sorted_vals)
    if n == 0:
        return float("nan")
    if METHOD == "nearest":
        k = max(1, math.ceil(p / 100 * n))
        return sorted_vals[k - 1]
    pos = p / 100 * (n + 1)
    if pos < 1:
        return sorted_vals[0]
    if pos >= n:
        return sorted_vals[-1]
    lo = int(math.floor(pos))
    return sorted_vals[lo - 1] + (pos - lo) * (sorted_vals[lo] - sorted_vals[lo - 1])


def summarize(rows: list[dict], seconds: float | None = None) -> dict:
    el = sorted(r["elapsed"] for r in rows)
    n = len(el)
    if n == 0:
        return {"samples": 0}
    errs = sum(1 for r in rows if not r["success"])
    span = seconds or max(1e-3, (max(r["end"] for r in rows) - min(r["start"] for r in rows)) / 1000)
    return {"samples": n, "errors": errs, "error_rate": errs / n, "avg": statistics.fmean(el), "min": el[0],
            "p50": pct(el, 50), "p90": pct(el, 90), "p95": pct(el, 95), "p99": pct(el, 99), "max": el[-1],
            "throughput": n / span, "seconds": span}


def slope(xs: list[float], ys: list[float]) -> float:
    if len(xs) < 2:
        return float("nan")
    mx, my = statistics.fmean(xs), statistics.fmean(ys)
    den = sum((a - mx) ** 2 for a in xs)
    return sum((a - mx) * (b - my) for a, b in zip(xs, ys)) / den if den else float("nan")


# ---------------------------------------------------------------- io
def load_jtl(path: Path, include_setup: bool) -> list[dict]:
    rows = []
    with path.open(encoding="utf-8", newline="") as fh:
        for r in csv.DictReader(fh):
            label = r["label"]
            if not include_setup and label.upper().startswith("SETUP"):
                continue
            if "threadName" in r and r["threadName"].lower().startswith("setup"):
                if not include_setup:
                    continue
            ts, el = int(r["timeStamp"]), int(r["elapsed"])
            rows.append({"label": label, "start": ts, "end": ts + el, "elapsed": el,
                         "success": r["success"].lower() == "true", "code": r["responseCode"],
                         "msg": r.get("failureMessage", "") or r.get("responseMessage", ""),
                         "threads": int(r.get("allThreads") or 0)})
    rows.sort(key=lambda r: r["start"])
    return rows


def load_monitor(path: Path) -> list[dict]:
    out = []
    with path.open(encoding="utf-8-sig", newline="") as fh:
        for r in csv.DictReader(fh):
            try:
                out.append({k: (float(v) if k not in ("time", "role", "name") else v) for k, v in r.items()})
            except ValueError:
                continue
    return out


def fmt(v, d=0) -> str:
    if v is None or (isinstance(v, float) and math.isnan(v)):
        return "–"
    return f"{v:,.{d}f}"


# ---------------------------------------------------------------- phases
def phases_from_profile(profile: dict) -> list[dict]:
    if "stages" not in profile:
        return []
    start = int(profile.get("start", 0))
    pts = curve_points(profile["stages"], start)
    out, t, prev = [], 0, float(start)
    hold_seen = 0
    for st in profile["stages"]:
        d = dur_to_s(st["duration"])
        tgt = float(st["target"])
        if tgt == prev:
            kind = "hold" if tgt > 0 else "idle"
            if profile.get("type") == "spike" and out and out[-1]["kind"] == "drop":
                kind = "recovery"
            elif profile.get("type") == "spike" and tgt > float(start) and hold_seen == 0 and out and out[-1]["kind"] == "jump":
                kind = "burst"
            elif profile.get("type") == "spike" and not out:
                kind = "baseline"
            elif profile.get("type") == "stress" and out and out[-1]["kind"] in ("ramp-down", "drop"):
                kind = "recovery"
        elif tgt > prev:
            kind = "jump" if (profile.get("type") == "spike" and d <= 15) else "ramp-up"
        else:
            kind = "drop" if (profile.get("type") == "spike" and d <= 15) else "ramp-down"
        if kind == "hold":
            hold_seen += 1
        out.append({"kind": kind, "from": prev, "to": tgt, "t0": t, "t1": t + d,
                    "name": f"{kind} {int(prev)}→{int(tgt)} VU" if tgt != prev else f"{kind} {int(tgt)} VU"})
        t += d
        prev = tgt
    return out


def test_start_ms(rows: list[dict], profile: dict) -> int:
    """Estimate when the main thread groups started (t=0 of the profile)."""
    first = rows[0]["start"]
    if "stages" in profile:
        groups, _ = plan_threads(profile["stages"], int(profile.get("max_groups", 24)), int(profile.get("start", 0)))
        return first - 1000 * min(g["delay"] for g in groups)
    return first


# ---------------------------------------------------------------- main analysis
def analyse(a) -> tuple[str, dict, int]:
    rows = load_jtl(a.jtl, a.include_setup)
    if not rows:
        raise SystemExit("no samples in " + str(a.jtl))
    profile = json.loads(Path(a.profile).read_text(encoding="utf-8-sig")) if a.profile else {}
    spec = json.loads(Path(a.spec).read_text(encoding="utf-8-sig")) if a.spec else {}
    slo = dict(spec.get("slo", {}))
    if a.slo:
        for kv in a.slo.split(","):
            k, v = kv.split("=")
            slo[k.strip()] = float(v)
    t0 = test_start_ms(rows, profile)
    for r in rows:
        r["t"] = (r["start"] - t0) / 1000
    md: list[str] = []
    summary: dict = {"jtl": str(a.jtl), "percentile_method": METHOD, "profile_type": profile.get("type")}
    run_s = (rows[-1]["end"] - rows[0]["start"]) / 1000

    md += [f"# Kết quả phân tích `{a.jtl.name}`", "",
           f"- Số mẫu (không tính setUp): **{len(rows):,}** · thời gian chạy ≈ **{run_s:,.0f} s** · "
           f"hồ sơ tải: **{profile.get('type', 'không khai báo')}**",
           f"- Percentile tính theo {'cách của JMeter HTML dashboard (p·(n+1))' if METHOD == 'dashboard' else 'nearest-rank (như Aggregate Report GUI)'}; đơn vị thời gian: ms.", ""]

    # overall + per label
    overall = summarize(rows)
    summary["overall"] = overall
    by_label = defaultdict(list)
    for r in rows:
        by_label[r["label"]].append(r)
    md += ["## Theo từng request (toàn bộ lần chạy)", "",
           "| Label | Mẫu | Lỗi | Error % | p50 | p90 | p95 | p99 | Min | Avg | Max | Throughput (req/s) |",
           "|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|"]
    summary["labels"] = {}
    for label in sorted(by_label):
        s = summarize(by_label[label], run_s)
        summary["labels"][label] = s
        md.append(f"| {label} | {s['samples']:,} | {s['errors']:,} | {fmt(100 * s['error_rate'], 2)} | {fmt(s['p50'])} | "
                  f"{fmt(s['p90'])} | {fmt(s['p95'])} | {fmt(s['p99'])} | {fmt(s['min'])} | {fmt(s['avg'], 1)} | "
                  f"{fmt(s['max'])} | {fmt(s['throughput'], 2)} |")
    md.append(f"| **TOTAL** | **{overall['samples']:,}** | **{overall['errors']:,}** | **{fmt(100 * overall['error_rate'], 2)}** | "
              f"**{fmt(overall['p50'])}** | **{fmt(overall['p90'])}** | **{fmt(overall['p95'])}** | **{fmt(overall['p99'])}** | "
              f"{fmt(overall['min'])} | {fmt(overall['avg'], 1)} | {fmt(overall['max'])} | **{fmt(overall['throughput'], 2)}** |")
    md.append("")

    # errors
    err_rows = [r for r in rows if not r["success"]]
    if err_rows:
        cnt = defaultdict(int)
        for r in err_rows:
            cnt[(r["label"], r["code"], (r["msg"] or "")[:90])] += 1
        md += ["## Lỗi (gộp theo label, mã, thông điệp)", "", "| Label | Mã | Thông điệp | Số lần |", "|---|---|---|---:|"]
        for (lb, code, msg), n in sorted(cnt.items(), key=lambda kv: -kv[1])[:25]:
            md.append(f"| {lb} | {code} | {msg.replace('|', '/')} | {n:,} |")
        md.append("")
        summary["errors_top"] = [{"label": k[0], "code": k[1], "message": k[2], "count": v}
                                 for k, v in sorted(cnt.items(), key=lambda kv: -kv[1])[:25]]

    # phases
    phases = phases_from_profile(profile)
    summary["phases"] = []
    if phases:
        md += ["## Theo từng chặng của hồ sơ tải", "",
               "Mốc thời gian tính từ lúc thread group chính bắt đầu (ước lượng từ mẫu đầu tiên).", "",
               "| Chặng | Từ (s) | Đến (s) | Mẫu | Error % | p50 | p95 | p99 | Throughput (req/s) |",
               "|---|---:|---:|---:|---:|---:|---:|---:|---:|"]
        for ph in phases:
            sel = [r for r in rows if ph["t0"] <= r["t"] < ph["t1"]]
            s = summarize(sel, ph["t1"] - ph["t0"]) if sel else {"samples": 0}
            ph["stats"] = s
            summary["phases"].append({**{k: v for k, v in ph.items() if k != "stats"}, **s})
            md.append(f"| {ph['name']} | {ph['t0']} | {ph['t1']} | {s.get('samples', 0):,} | {fmt(100 * s.get('error_rate', float('nan')), 2)} | "
                      f"{fmt(s.get('p50'))} | {fmt(s.get('p95'))} | {fmt(s.get('p99'))} | {fmt(s.get('throughput'), 2)} |")
        md.append("")

    # SLO
    gate_fail = 0
    if slo and profile.get("type") != "stress":  # Stress has no hard SLO: see the per-level SLO note instead
        holds = [p for p in phases if p["kind"] == "hold"]
        win = holds[0] if holds and profile.get("type") in ("load", "soak") else None
        sel = [r for r in rows if win["t0"] <= r["t"] < win["t1"]] if win else rows
        s = summarize(sel, (win["t1"] - win["t0"]) if win else None)
        checks = []
        if "p95_ms" in slo:
            checks.append(("p95 latency", f"< {slo['p95_ms']:,.0f} ms", f"{s['p95']:,.0f} ms", s["p95"] < slo["p95_ms"]))
        if "p99_ms" in slo:
            checks.append(("p99 latency", f"< {slo['p99_ms']:,.0f} ms", f"{s['p99']:,.0f} ms", s["p99"] < slo["p99_ms"]))
        if "error_rate" in slo:
            checks.append(("error rate", f"< {100 * slo['error_rate']:.2f}%", f"{100 * s['error_rate']:.2f}%", s["error_rate"] < slo["error_rate"]))
        if "min_throughput" in slo:
            checks.append(("throughput", f"≥ {slo['min_throughput']:,.1f} req/s", f"{s['throughput']:,.1f} req/s", s["throughput"] >= slo["min_throughput"]))
        md += [f"## Kiểm tra SLO ({'cửa sổ ' + win['name'] + f' {win["t0"]}–{win["t1"]} s' if win else 'toàn bộ lần chạy'})", "",
               "| SLI | SLO | Đo được | Kết quả |", "|---|---|---|---|"]
        for name, target, got, ok in checks:
            md.append(f"| {name} | {target} | {got} | {'✅ PASS' if ok else '❌ FAIL'} |")
            gate_fail |= (not ok)
        md.append("")
        summary["slo"] = {"window": win["name"] if win else "all", "checks": [
            {"sli": c[0], "slo": c[1], "measured": c[2], "pass": c[3]} for c in checks]}

    # timeline per second
    sec = defaultdict(list)
    for r in rows:
        sec[int(r["t"])].append(r)
    timeline = []
    for t in sorted(sec):
        rs = sec[t]
        el = sorted(r["elapsed"] for r in rs)
        timeline.append({"t": t, "rps": len(rs), "err": sum(not r["success"] for r in rs), "p95": pct(el, 95),
                         "vu": max(r["threads"] for r in rs),
                         "target": target_at(curve_points(profile["stages"], int(profile.get("start", 0))), t) if "stages" in profile else None})
    summary["peak_rps_1s"] = max(x["rps"] for x in timeline)

    # stress: response time vs concurrency
    if profile.get("type") in ("stress", "breakpoint") or a.concurrency:
        step = max(5, int(max(x["vu"] for x in timeline) / 12))
        buckets = defaultdict(list)
        for r in rows:
            buckets[(r["threads"] // step) * step].append(r)
        md += ["## Response time theo mức tải (concurrency)", "",
               f"Nhóm mẫu theo số VU đang chạy (`allThreads`, bước {step} VU). Knee = mức đầu tiên p95 tăng vọt (> 2× mức nền) hoặc error % > 1% hoặc throughput ngừng tăng.", "",
               "| VU | Mẫu | Throughput (req/s) | Error % | p50 | p95 | p99 |", "|---:|---:|---:|---:|---:|---:|---:|"]
        levels = []
        for vu in sorted(buckets):
            rs = buckets[vu]
            secs = len({int(r["t"]) for r in rs}) or 1
            s = summarize(rs, secs)
            levels.append({"vu": vu, **s})
        base = next((l for l in levels if l["samples"] >= 30), levels[0])
        reasons = []
        best_tp = 0
        for l in levels:
            if l["samples"] < 30:
                continue
            reason = None
            if l["error_rate"] > 0.01:
                reason = f"error {100 * l['error_rate']:.1f}%"
            elif l["p95"] > 2 * max(base["p95"], 1) and l["p95"] - base["p95"] > 50:
                reason = f"p95 {l['p95']:.0f} ms > 2x nen ({base['p95']:.0f} ms)"
            elif base["vu"] > 0 and l["vu"] > base["vu"] and l["throughput"] / l["vu"] < 0.85 * (base["throughput"] / base["vu"]):
                # plateau = requests per VU fall clearly below the baseline ratio (comparing absolute throughput of two
                # neighbouring VU buckets is noisy on a continuous ramp and produced a false knee in the Stress run)
                reason = f"throughput/VU giam ({l['throughput'] / l['vu']:.3f} so voi {base['throughput'] / base['vu']:.3f} req/s moi VU)"
            best_tp = max(best_tp, l["throughput"])
            reasons.append((l, reason))
        # a knee is the first level whose symptom persists at the next level (or the last level):
        # one noisy bucket is not a knee
        knee = None
        for i, (l, reason) in enumerate(reasons):
            if reason and (i == len(reasons) - 1 or reasons[i + 1][1]):
                knee = {**l, "reason": reason}
                break
        for l in levels:
            mark = " ⬅ knee" if knee and l["vu"] == knee["vu"] else ""
            md.append(f"| {l['vu']}{mark} | {l['samples']:,} | {fmt(l['throughput'], 1)} | {fmt(100 * l['error_rate'], 2)} | "
                      f"{fmt(l['p50'])} | {fmt(l['p95'])} | {fmt(l['p99'])} |")
        md.append("")
        if knee:
            md += [f"**Knee:** khoảng **{knee['vu']} VU** ({knee['reason']}).", ""]
        solid = [l for l in levels if l["samples"] >= 1000]
        if solid:
            best = max(solid, key=lambda l: l["throughput"])
            md += [f"**Throughput cao nhất đo được:** {best['throughput']:,.1f} req/s ở khoảng {best['vu']} VU "
                   f"(p95 {best['p95']:,.0f} ms, lỗi {100 * best['error_rate']:.2f}%). Nhóm cuối thường chỉ là một phần của chặng hạ tải nên số của nó kém tin cậy.", ""]
            summary["peak_throughput"] = {"rps": best["throughput"], "vu": best["vu"], "p95": best["p95"]}
            w10 = max(range(int(timeline[0]["t"]), int(timeline[-1]["t"]) - 8), key=lambda s0: sum(x["rps"] for x in timeline if s0 <= x["t"] < s0 + 10), default=None)
            if w10 is not None:
                r10 = sum(x["rps"] for x in timeline if w10 <= x["t"] < w10 + 10) / 10
                vu10 = max((x["vu"] for x in timeline if w10 <= x["t"] < w10 + 10), default=0)
                md += [f"**Throughput cao nhất theo cửa sổ 10 giây:** {r10:,.1f} req/s (giây {w10}–{w10 + 10}, khoảng {vu10:,} VU); cao nhất theo 1 giây: {max(x['rps'] for x in timeline):,} req/s. "
                       "Số theo nhóm VU ở trên là trung bình của cả nhóm nên thấp hơn đỉnh thật.", ""]
                summary["peak_throughput_10s"] = {"rps": r10, "vu": vu10}
        if slo.get("p95_ms"):
            over = next((l for l in levels if l["samples"] >= 30 and l["p95"] >= slo["p95_ms"]), None)
            worst = max((l["p95"] for l in levels if l["samples"] >= 30), default=float("nan"))
            md += [f"**SLO p95 < {slo['p95_ms']:,.0f} ms (của bài Load):** "
                   + (f"vượt ở khoảng **{over['vu']} VU** (p95 {over['p95']:,.0f} ms)." if over
                      else f"**không bị vượt ở mức tải nào** (p95 cao nhất theo mức tải: {worst:,.0f} ms)."), ""]
            summary["slo_breach_vu"] = over["vu"] if over else None
        summary["concurrency_levels"] = levels
        summary["knee"] = knee

    # recovery (spike, stress)
    rec_phase = next((p for p in phases if p["kind"] == "recovery"), None)
    base_phase = next((p for p in phases if p["kind"] in ("baseline", "hold")), None)
    if base_phase is None and profile.get("type") == "stress":  # baseline = the first (normal-load) phase
        base_phase = next((p for p in phases if p.get("stats", {}).get("samples")), None)
    if rec_phase and base_phase and base_phase.get("stats", {}).get("samples"):
        b95 = base_phase["stats"]["p95"]
        limit = max(b95 * 1.2, b95 + 20)
        rec_t = None
        win = [x for x in timeline if rec_phase["t0"] <= x["t"] < rec_phase["t1"]]
        for i in range(len(win)):
            nxt = win[i:i + 10]
            if len(nxt) >= 5 and all(x["err"] == 0 and x["p95"] <= limit for x in nxt):
                rec_t = win[i]["t"] - rec_phase["t0"]
                break
        md += ["## Hồi phục sau khi giảm tải", "",
               f"Mức nền: p95 = {b95:,.0f} ms ({base_phase['name']}). Coi là đã hồi phục khi 10 giây liên tiếp không lỗi và p95 ≤ {limit:,.0f} ms.", "",
               f"- **Thời gian hồi phục:** {'**' + str(rec_t) + ' s** sau khi tải giảm' if rec_t is not None else '**chưa hồi phục** trong chặng ' + rec_phase['name']}", ""]
        summary["recovery_s"] = rec_t

    # soak drift
    if profile.get("type") == "soak" or a.drift:
        hold = next((p for p in phases if p["kind"] == "hold"), None)
        win = [x for x in timeline if (not hold) or hold["t0"] <= x["t"] < hold["t1"]]
        per_min = defaultdict(list)
        for x in win:
            per_min[x["t"] // 60].append(x)
        mins, p95m = [], []
        for m in sorted(per_min):
            rs = [r for r in rows if int(r["t"]) // 60 == m]
            mins.append(m)
            p95m.append(pct(sorted(r["elapsed"] for r in rs), 95))
        sl = slope(mins, p95m)
        md += ["## Độ trôi theo thời gian (soak)", "", "| Phút | p95 (ms) |", "|---:|---:|"]
        md += [f"| {m} | {fmt(v)} |" for m, v in zip(mins, p95m)]
        md += ["", f"- Độ dốc p95: **{fmt(sl, 2)} ms/phút** (gần 0 = ổn định, dương rõ rệt = suy giảm dần).", ""]
        summary["drift_p95_ms_per_min"] = sl
        if hold:
            hs = [r for r in rows if hold["t0"] <= r["t"] < hold["t1"]]
            h = summarize(hs, hold["t1"] - hold["t0"])
            per_sec = defaultdict(int)
            for r in hs:
                per_sec[int(r["t"])] += 1
            rps = sorted(per_sec.values())
            md += ["### Chặng giữ (soak) — ngưỡng bền vững đo được", "",
                   f"- Chặng giữ: **{hold['name']}**, {hold['t1'] - hold['t0']} s, {h['samples']:,} mẫu, lỗi **{100 * h['error_rate']:.2f}%**.",
                   f"- **Throughput ổn định:** trung bình **{h['throughput']:,.1f} req/s**; theo từng giây p5–p95 = {pct(rps, 5):,.0f}–{pct(rps, 95):,.0f} req/s, tối đa {max(rps):,} req/s.",
                   f"- **Thời gian phản hồi:** p50 {h['p50']:,.0f} · p95 {h['p95']:,.0f} · p99 {h['p99']:,.0f} · max {h['max']:,.0f} ms.", ""]
            summary["soak_hold"] = {"rps_avg": h["throughput"], "rps_max_1s": max(rps), "p95": h["p95"], "p99": h["p99"], "error_rate": h["error_rate"]}

    # resources
    if a.monitor:
        mon = load_monitor(Path(a.monitor))
        roles = defaultdict(list)
        for m in mon:
            roles[m.get("role", "process")].append(m)
        md += ["## Tài nguyên (monitor_process.ps1)", "",
               "| Process | Mẫu | CPU trung bình (% máy) | CPU đỉnh (% máy) | CPU đỉnh (% 1 nhân) | RAM đầu (MB) | RAM đỉnh (MB) | RAM cuối (MB) | Độ dốc RAM (MB/phút) |",
               "|---|---:|---:|---:|---:|---:|---:|---:|---:|"]
        summary["resources"] = {}
        for role, ms in roles.items():
            cpu = [m["cpu_pct"] for m in ms]
            core = [m.get("cpu_pct_core", float("nan")) for m in ms]
            mem = [m["ws_mb"] for m in ms]
            ts = [(m["epoch_ms"] - ms[0]["epoch_ms"]) / 60000 for m in ms]
            res = {"samples": len(ms), "cpu_avg": statistics.fmean(cpu), "cpu_max": max(cpu), "cpu_core_max": max(core),
                   "mem_start": mem[0], "mem_peak": max(mem), "mem_end": mem[-1], "mem_slope_mb_min": slope(ts, mem)}
            summary["resources"][role] = res
            md.append(f"| {role} | {len(ms):,} | {fmt(res['cpu_avg'], 1)} | {fmt(res['cpu_max'], 1)} | {fmt(res['cpu_core_max'], 1)} | "
                      f"{fmt(res['mem_start'], 1)} | {fmt(res['mem_peak'], 1)} | {fmt(res['mem_end'], 1)} | {fmt(res['mem_slope_mb_min'], 2)} |")
        md.append("")
        if profile.get("type") == "soak":
            hold = next((p for p in phases if p["kind"] == "hold"), None)
            if hold:
                lo, hi = t0 + 1000 * hold["t0"], t0 + 1000 * hold["t1"]
                md += ["### Tài nguyên trong chặng giữ (soak)", "",
                       "RAM đầu/cuối là trung bình 60 giây đầu và 60 giây cuối của chặng giữ; độ dốc là hồi quy tuyến tính chỉ trong chặng giữ (không tính setUp và tăng tải).", "",
                       "| Process | RAM đầu chặng giữ (MB) | RAM cuối chặng giữ (MB) | Chênh (MB) | Độ dốc (MB/phút) | RAM đỉnh trong chặng (MB) | CPU trung bình (% máy) |",
                       "|---|---:|---:|---:|---:|---:|---:|"]
                summary["soak_resources"] = {}
                for role, ms in roles.items():
                    w = [m for m in ms if lo <= m["epoch_ms"] < hi]
                    if len(w) < 20:
                        continue
                    first = statistics.fmean(m["ws_mb"] for m in w if m["epoch_ms"] < lo + 60000)
                    last = statistics.fmean(m["ws_mb"] for m in w if m["epoch_ms"] >= hi - 60000)
                    sl2 = slope([(m["epoch_ms"] - lo) / 60000 for m in w], [m["ws_mb"] for m in w])
                    summary["soak_resources"][role] = {"mem_first_min": first, "mem_last_min": last, "slope_mb_min": sl2,
                                                       "mem_peak": max(m["ws_mb"] for m in w), "cpu_avg": statistics.fmean(m["cpu_pct"] for m in w)}
                    md.append(f"| {role} | {fmt(first, 1)} | {fmt(last, 1)} | {fmt(last - first, 1)} | {fmt(sl2, 2)} | "
                              f"{fmt(max(m['ws_mb'] for m in w), 1)} | {fmt(statistics.fmean(m['cpu_pct'] for m in w), 1)} |")
                md.append("")
        summary["_monitor_rows"] = len(mon)

    # charts
    if a.charts:
        charts(Path(a.charts), a.jtl.stem, timeline, summary, Path(a.monitor) if a.monitor else None, t0)
        md += ["## Biểu đồ", "", f"Xem thư mục `{Path(a.charts).as_posix()}`: `{a.jtl.stem}_timeline.png`"
               + (f", `{a.jtl.stem}_concurrency.png`" if "concurrency_levels" in summary else "")
               + (f", `{a.jtl.stem}_resources.png`" if a.monitor else "") + ".", ""]
    summary.pop("_monitor_rows", None)
    return "\n".join(md), summary, gate_fail


def charts(out: Path, stem: str, timeline: list[dict], summary: dict, monitor: Path | None, t0: int) -> None:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    out.mkdir(parents=True, exist_ok=True)
    t = [x["t"] for x in timeline]
    fig, ax = plt.subplots(3, 1, figsize=(11, 8), sharex=True)
    ax[0].plot(t, [x["rps"] for x in timeline], lw=1, color="#2563eb")
    ax[0].set_ylabel("req/s")
    ax[0].set_title(f"{stem} — throughput, p95 latency, VUs over time")
    ax[1].plot(t, [x["p95"] for x in timeline], lw=1, color="#dc2626", label="p95 per second")
    ax[1].set_ylabel("p95 (ms)")
    err = [x["err"] for x in timeline]
    if any(err):
        ax1b = ax[1].twinx()
        ax1b.bar(t, err, color="#f59e0b", alpha=0.4, width=1, label="errors/s")
        ax1b.set_ylabel("errors/s")
    ax[2].plot(t, [x["vu"] for x in timeline], lw=1, color="#16a34a", label="active VUs (allThreads)")
    if timeline and timeline[0]["target"] is not None:
        ax[2].plot(t, [x["target"] for x in timeline], lw=1, ls="--", color="#6b7280", label="profile target")
    ax[2].set_ylabel("VU")
    ax[2].set_xlabel("seconds from start of main load")
    ax[2].legend(loc="upper right", fontsize=8)
    for a_ in ax:
        a_.grid(alpha=0.3)
    fig.tight_layout()
    fig.savefig(out / f"{stem}_timeline.png", dpi=110)
    plt.close(fig)
    if "concurrency_levels" in summary:
        lv = [l for l in summary["concurrency_levels"] if l["samples"] >= 30]
        fig, ax = plt.subplots(figsize=(9, 4.5))
        ax.plot([l["vu"] for l in lv], [l["p95"] for l in lv], marker="o", color="#dc2626", label="p95 (ms)")
        ax.set_xlabel("concurrent VUs")
        ax.set_ylabel("p95 (ms)")
        ax2 = ax.twinx()
        ax2.plot([l["vu"] for l in lv], [l["throughput"] for l in lv], marker="s", color="#2563eb", label="throughput (req/s)")
        ax2.set_ylabel("req/s")
        if summary.get("knee"):
            ax.axvline(summary["knee"]["vu"], color="#6b7280", ls="--")
            ax.text(summary["knee"]["vu"], ax.get_ylim()[1] * 0.9, " knee", color="#374151")
        ax.set_title(f"{stem} — response time vs concurrency")
        ax.grid(alpha=0.3)
        fig.tight_layout()
        fig.savefig(out / f"{stem}_concurrency.png", dpi=110)
        plt.close(fig)
    if monitor:
        mon = load_monitor(monitor)
        roles = defaultdict(list)
        for m in mon:
            roles[m.get("role", "process")].append(m)
        fig, ax = plt.subplots(2, 1, figsize=(11, 6), sharex=True)
        for role, ms in roles.items():
            ts = [(m["epoch_ms"] - t0) / 1000 for m in ms]
            ax[0].plot(ts, [m["cpu_pct"] for m in ms], lw=1, label=role)
            ax[1].plot(ts, [m["ws_mb"] for m in ms], lw=1, label=role)
        ax[0].set_ylabel("CPU (% of machine)")
        ax[1].set_ylabel("working set (MB)")
        ax[1].set_xlabel("seconds from start of main load")
        ax[0].set_title(f"{stem} — process resources")
        for a_ in ax:
            a_.grid(alpha=0.3)
            a_.legend(fontsize=8)
        fig.tight_layout()
        fig.savefig(out / f"{stem}_resources.png", dpi=110)
        plt.close(fig)


def main() -> None:
    global METHOD
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except AttributeError:
        pass
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("jtl", type=Path)
    ap.add_argument("--profile")
    ap.add_argument("--spec")
    ap.add_argument("--monitor")
    ap.add_argument("--out", type=Path)
    ap.add_argument("--json", type=Path)
    ap.add_argument("--charts")
    ap.add_argument("--slo", help="e.g. p95_ms=2000,error_rate=0.01")
    ap.add_argument("--gate", action="store_true", help="exit 1 when an SLO fails (CI gate)")
    ap.add_argument("--method", choices=["dashboard", "nearest"], default="dashboard")
    ap.add_argument("--include-setup", action="store_true")
    ap.add_argument("--concurrency", action="store_true", help="add the response-time-vs-concurrency table")
    ap.add_argument("--drift", action="store_true", help="add the per-minute drift table")
    a = ap.parse_args()
    METHOD = a.method
    md, summary, gate_fail = analyse(a)
    if a.out:
        a.out.parent.mkdir(parents=True, exist_ok=True)
        a.out.write_text(md + "\n", encoding="utf-8")
        print(f"Wrote {a.out}")
    else:
        print(md)
    if a.json:
        a.json.parent.mkdir(parents=True, exist_ok=True)
        a.json.write_text(json.dumps(summary, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    if a.gate and gate_fail:
        print("SLO GATE: FAIL", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
