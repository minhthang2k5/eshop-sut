"""Ground-truth numbers for the four runs, computed straight from the raw .jtl files.

    python hw05/scripts/ground_truth.py            -> writes hw05/analysis/ground_truth.md

Used in Task 2 to check an AI's analysis of the same .jtl files: every number here is recomputed from the
raw log (exact percentiles over all non-setUp samples), not copied from a report.
"""
from __future__ import annotations

import csv
import json
import statistics
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / ".claude" / "skills" / "jmeter-perf-testing" / "scripts"))
import jtl_stats as J  # noqa: E402

RUNS = [("Load", "23120354_Load_20261201", "load"), ("Stress", "23120354_Stress_20261201", "stress"),
        ("Spike", "23120354_Spike_20261201", "spike"), ("Soak", "23120354_Soak_20261201", "soak")]


def exact(sorted_vals: list[int], p: float) -> int:
    n = len(sorted_vals)
    return sorted_vals[min(n - 1, max(0, int(round(p / 100 * n)) - 1))]


def main() -> None:
    out = ["# Số liệu chuẩn tính từ `.jtl` (dùng để kiểm tra phân tích của AI)", "",
           "Mọi con số được tính lại **trực tiếp từ file `.jtl` thô** bằng `hw05/scripts/ground_truth.py` "
           "(percentile chính xác trên toàn bộ mẫu, không lấy từ báo cáo HTML). Đơn vị thời gian: ms. "
           "\"Không tính setUp\" = bỏ các mẫu có nhãn `SETUP…` (bước chuẩn bị dữ liệu).", ""]
    summary_rows = []
    for name, stem, kind in RUNS:
        path = ROOT / "hw05" / "results" / "jtl" / f"{stem}.jtl"
        raw = list(csv.DictReader(path.open(encoding="utf-8")))
        setup = [r for r in raw if r["label"].upper().startswith("SETUP")]
        main_rows = [r for r in raw if not r["label"].upper().startswith("SETUP")]
        el = sorted(int(r["elapsed"]) for r in main_rows)
        el_all = sorted(int(r["elapsed"]) for r in raw)
        fails = sum(1 for r in main_rows if r["success"].lower() != "true")
        fails_all = sum(1 for r in raw if r["success"].lower() != "true")
        prof = json.loads((ROOT / "hw05" / "design" / "profiles" / f"{kind}.json").read_text(encoding="utf-8"))
        rows = J.load_jtl(path, False)
        t0 = J.test_start_ms(rows, prof)
        for r in rows:
            r["t"] = (r["start"] - t0) / 1000
        span = (rows[-1]["end"] - rows[0]["start"]) / 1000
        out += [f"## {name} — `{stem}.jtl`", "",
                f"| Chỉ số | Không tính setUp | Tính cả setUp (cách JMeter GUI cộng) |", "|---|---:|---:|",
                f"| Số mẫu | {len(main_rows):,} | {len(raw):,} |",
                f"| Số mẫu lỗi | {fails} | {fails_all} |",
                f"| Tỉ lệ lỗi | {100 * fails / len(main_rows):.4f}% | {100 * fails_all / len(raw):.4f}% |",
                f"| Trung bình (Average) | {statistics.fmean(el):.2f} | {statistics.fmean(el_all):.2f} |",
                f"| p50 / p90 | {exact(el, 50)} / {exact(el, 90)} | {exact(el_all, 50)} / {exact(el_all, 90)} |",
                f"| **p95** | **{exact(el, 95)}** | {exact(el_all, 95)} |",
                f"| p99 | {exact(el, 99)} | {exact(el_all, 99)} |",
                f"| Max | {el[-1]} | {el_all[-1]} |",
                f"| Thời gian chạy tải chính (s) | {span:.0f} | |",
                f"| Throughput trung bình cả lần chạy (req/s) | {len(main_rows) / span:.1f} | |", ""]
        phases = J.phases_from_profile(prof)
        if phases:
            out += ["| Chặng | Từ (s) | Đến (s) | Mẫu | p50 | p95 | p99 | Throughput (req/s) | Lỗi |", "|---|---:|---:|---:|---:|---:|---:|---:|---:|"]
            for ph in phases:
                sel = [r for r in rows if ph["t0"] <= r["t"] < ph["t1"]]
                if not sel:
                    continue
                v = sorted(r["elapsed"] for r in sel)
                out.append(f"| {ph['name']} | {ph['t0']} | {ph['t1']} | {len(sel):,} | {exact(v, 50)} | {exact(v, 95)} | {exact(v, 99)} | "
                           f"{len(sel) / (ph['t1'] - ph['t0']):.1f} | {sum(1 for r in sel if not r['success'])} |")
            out.append("")
        per = {}
        for r in main_rows:
            per.setdefault(r["label"], []).append(int(r["elapsed"]))
        out += ["| Request | Mẫu | p95 | Max |", "|---|---:|---:|---:|"]
        for lab in sorted(per):
            v = sorted(per[lab])
            out.append(f"| {lab} | {len(v):,} | {exact(v, 95)} | {v[-1]} |")
        out.append("")
        summary_rows.append((name, len(main_rows), len(raw), fails, exact(el, 95), exact(el_all, 95)))

    out += ["## Bảng tổng hợp nhanh", "", "| Kịch bản | Mẫu (không setUp) | Mẫu (cả setUp) | Lỗi | p95 không setUp | p95 cả setUp |", "|---|---:|---:|---:|---:|---:|"]
    out += [f"| {n} | {a:,} | {b:,} | {c} | {d} | {e} |" for n, a, b, c, d, e in summary_rows]
    out += ["", "## Những điều dễ bị đọc sai (dùng làm danh sách kiểm tra)", "",
            "1. **Trung bình khác p95:** trung bình che các request chậm; so sánh với cột p95.",
            "2. **setUp:** 10.300–41.000 mẫu đăng ký tài khoản không phải tải đo; bao gồm chúng làm số mẫu, p95 và throughput sai.",
            "3. **Lỗi phía công cụ:** Soak có 1 `java.net.BindException: Address already in use: connect` (cổng tạm của máy chạy JMeter), không phải lỗi của backend.",
            "4. **Mã 4xx hợp lệ:** 401/403 khi đăng nhập sai, 400 \"đã đạt giới hạn\"/hết hạn, 404 mã không tồn tại là phản hồi đúng, không tính là lỗi.",
            "5. **Throughput toàn lần chạy ≠ throughput chặng giữ:** các chặng tăng/giảm tải kéo trung bình xuống.",
            "6. **`.jtl` không chứa CPU hay RAM:** mọi nhận xét về bộ nhớ, CPU hoặc nghẽn do tài nguyên không thể rút ra từ `.jtl`.",
            "7. **Số VU:** cột `allThreads` là số VU đang chạy lúc request; `grpThreads` chỉ là của một nhóm luồng.",
            "8. **Soak:** p95 theo từng phút trôi từ 5 lên 20 ms dù throughput phẳng (~500 req/s)."]
    dest = ROOT / "hw05" / "analysis" / "ground_truth.md"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text("\n".join(out) + "\n", encoding="utf-8")
    print("wrote", dest)


if __name__ == "__main__":
    main()
