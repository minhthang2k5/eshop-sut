#!/usr/bin/env python3
"""Bước 7 — kiểm tra cấu trúc và độ phủ của cases.json.

ERROR (phải sửa): thiếu trường bắt buộc, ID trùng, technique/type/source/op sai,
schema/partition được tham chiếu nhưng không định nghĩa.
WARNING (phải giải thích hoặc xử lý): chưa đủ số case AI, thiếu kỹ thuật, EC chưa
được phủ, tham số không có cặp Valid/Invalid, requirement chưa có case, endpoint
cần auth mà thiếu auth matrix, case trùng request + kỳ vọng.

Ví dụ:
  python coverage_check.py hw06/ai-draft/api1-products/cases.json \
      --model hw06/ai-draft/api1-products/model.json --out hw06/ai-draft/api1-products/07-coverage.md
"""
from __future__ import annotations

import argparse
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path

TECHS = {"EP", "BVA", "STATE", "SEC", "SCHEMA", "NFR", "BASELINE"}
CORE_TECHS = ["EP", "BVA", "STATE", "SEC", "SCHEMA"]
TYPES = {"Spec", "Baseline", "Exploratory"}
SOURCES = {"AI", "Student"}
VERDICTS = {"", "VALID", "INVALID", "INCOMPLETE"}
OPS = {"equals", "not_equals", "type", "exists", "not_exists", "contains", "not_contains", "every_type",
       "every_contains_ci", "every_equals", "length_eq", "length_gte", "length_lte", "gte", "lte", "matches",
       "body_not_contains", "json_body", "header_contains"}
AUTH_MATRIX = {"none": "không token", "invalid": "token rác", "forged": "token ký sai khóa"}


def norm_path(p: str) -> str:
    """'/api/admin/users/{{x}}' and '/api/admin/users/:id' -> '/api/admin/users/*'."""
    segs = []
    for s in p.split("?")[0].strip("/").split("/"):
        segs.append("*" if (s.startswith(":") or "{{" in s or s.isdigit() or s in ("abc", "-1", "0")) else s)
    return "/" + "/".join(segs)


def main() -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8")
        except Exception:
            pass
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cases", type=Path)
    ap.add_argument("--model", type=Path, help="model.json từ spec_to_model.py (để kiểm auth matrix theo endpoint)")
    ap.add_argument("--min", type=int, help="ghi đè target_min_cases")
    ap.add_argument("--out", type=Path)
    a = ap.parse_args()

    doc = json.loads(a.cases.read_text(encoding="utf-8"))
    cases = doc.get("cases", [])
    schemas = doc.get("schemas") or {}
    parts = {p["id"]: p for p in doc.get("partitions", [])}
    profiles = set((doc.get("auth_profiles") or {}).keys())
    errors: list[str] = []
    warns: list[str] = []

    # ---- structure
    ids = Counter(c.get("id") for c in cases)
    for cid, n in ids.items():
        if n > 1:
            errors.append(f"ID `{cid}` xuất hiện {n} lần")
    for c in cases:
        cid = c.get("id", "?")
        for f in ("id", "title", "technique", "type", "source", "oracle", "steps"):
            if not c.get(f):
                errors.append(f"{cid}: thiếu `{f}`")
        if c.get("technique") and c["technique"].upper() not in TECHS:
            errors.append(f"{cid}: technique `{c['technique']}` không hợp lệ")
        if c.get("type") and c["type"] not in TYPES:
            errors.append(f"{cid}: type `{c['type']}` không hợp lệ")
        if c.get("source") and c["source"] not in SOURCES:
            errors.append(f"{cid}: source `{c['source']}` không hợp lệ")
        if (c.get("audit") or {}).get("verdict", "") not in VERDICTS:
            errors.append(f"{cid}: audit.verdict `{c['audit']['verdict']}` không hợp lệ")
        if c.get("source") == "Student" and not c.get("missed_reason"):
            warns.append(f"{cid}: case Student nên có `missed_reason` (vì sao AI bỏ sót)")
        for pid in c.get("partitions", []):
            if pid not in parts:
                errors.append(f"{cid}: partition `{pid}` chưa định nghĩa trong `partitions`")
        if not c.get("refs"):
            warns.append(f"{cid}: không có `refs`")
        for i, s in enumerate(c.get("steps") or [], 1):
            req, exp = s.get("request") or {}, s.get("expect") or {}
            if not req.get("method") or not req.get("path"):
                errors.append(f"{cid} step {i}: request thiếu method/path")
            if "status" not in exp:
                errors.append(f"{cid} step {i}: expect thiếu `status`")
            if exp.get("schema") and exp["schema"] not in schemas:
                errors.append(f"{cid} step {i}: schema `{exp['schema']}` chưa định nghĩa")
            for asr in exp.get("assert") or []:
                if asr.get("op") not in OPS:
                    errors.append(f"{cid} step {i}: assert op `{asr.get('op')}` không hỗ trợ")
            au = req.get("auth") or "none"
            base = au.split(":")[0]
            if not (base in ("none", "invalid", "malformed", "forged", "alg_none", "raw") or au.startswith("{{") or au in profiles):
                errors.append(f"{cid} step {i}: auth `{au}` không phải profile đã khai báo")
            if len(c.get("steps")) == 1 and exp.get("status") in (200, 201, [200], [201]) and not (exp.get("schema") or exp.get("assert")):
                warns.append(f"{cid}: chỉ assert status thành công — thiếu body/schema (slide 9: 'not just 200')")

    # ---- counts
    ai = [c for c in cases if c.get("source") == "AI"]
    st = [c for c in cases if c.get("source") == "Student"]
    target = a.min or doc.get("target_min_cases", 35)
    if len(ai) < target:
        warns.append(f"Mới có {len(ai)} case AI, mục tiêu ≥ {target}")
    if len(st) < 5:
        warns.append(f"Mới có {len(st)} case Student, đề yêu cầu ≥ 5")
    tech = Counter(c.get("technique", "").upper() for c in cases)
    for t in CORE_TECHS:
        if not tech.get(t):
            warns.append(f"Chưa có case kỹ thuật {t}")

    # ---- partitions
    covered = defaultdict(list)
    for c in cases:
        for pid in c.get("partitions", []):
            covered[pid].append(c["id"])
    for pid, p in parts.items():
        if not covered.get(pid):
            warns.append(f"{pid} ({p.get('param')}: {p.get('desc')}) chưa có case phủ")
    by_param = defaultdict(set)
    for p in parts.values():
        if p.get("io", "Input") == "Input":
            by_param[p.get("param")].add(p.get("class"))
    for param, classes in by_param.items():
        if "Valid" not in classes or "Invalid" not in classes:
            warns.append(f"Tham số `{param}` chỉ có lớp {sorted(classes)} — thiếu Valid hoặc Invalid (S04: phần bù)")

    # ---- requirements
    refs = Counter(r for c in cases for r in c.get("refs", []))
    for r in doc.get("requirements", []):
        if not refs.get(r):
            warns.append(f"Requirement {r} chưa có case nào tham chiếu")

    # ---- auth matrix per endpoint
    auth_by_ep = defaultdict(set)
    for c in cases:
        for s in c.get("steps") or []:
            req = s.get("request") or {}
            key = f"{req.get('method', '').upper()} {norm_path(req.get('path', ''))}"
            auth_by_ep[key].add((req.get("auth") or "none").split(":")[0])
    if a.model:
        model = json.loads(a.model.read_text(encoding="utf-8"))
        for e in model.get("endpoints", []):
            if e.get("auth") in ("token", "admin"):
                key = f"{e['method']} {norm_path(e['path'])}"
                if key not in auth_by_ep:
                    continue
                have = auth_by_ep[key]
                miss = [v for k, v in AUTH_MATRIX.items() if k not in have]
                if miss:
                    warns.append(f"{key} cần auth nhưng thiếu case: {', '.join(miss)}")
                if e["auth"] == "admin" and not (have & (profiles - {"admin"})):
                    warns.append(f"{key} là API admin nhưng chưa có case gọi bằng token user thường (SEC-03/BFLA)")

    # ---- duplicates
    sig = defaultdict(list)
    for c in cases:
        if len(c.get("steps") or []) == 1:
            s = c["steps"][0]
            sig[json.dumps([s.get("request"), s.get("expect")], sort_keys=True, ensure_ascii=False)].append(c["id"])
    for k, v in sig.items():
        if len(v) > 1:
            warns.append(f"Case có request + kỳ vọng giống hệt nhau (trùng): {', '.join(v)}")

    # ---- state isolation: STATE cases must not share accounts/data with other cases
    def data_keys(c: dict) -> set[str]:
        keys = set()
        for s in c.get("steps") or []:
            req = s.get("request") or {}
            au = req.get("auth") or "none"
            if au in profiles:
                keys.add(f"profile {au}")
            body = req.get("body")
            if isinstance(body, dict) and isinstance(body.get("email"), str):
                keys.add(f"email {body['email']}")
        return keys

    other_keys = defaultdict(list)
    for c in cases:
        if c.get("technique", "").upper() != "STATE":
            for k in data_keys(c):
                other_keys[k].append(c["id"])
    for c in cases:
        if c.get("technique", "").upper() == "STATE":
            shared = [f"{k} (cũng dùng ở {', '.join(other_keys[k][:3])})" for k in sorted(data_keys(c)) if k in other_keys]
            if shared:
                warns.append(f"{c['id']} (STATE) dùng chung dữ liệu với case khác — kết quả phụ thuộc thứ tự chạy: {'; '.join(shared)}")

    # ---- report
    verdict = Counter((c.get("audit") or {}).get("verdict") or "chưa audit" for c in ai)
    out = [f"# Coverage report — {doc.get('api', '')} {doc.get('title', '')}", "",
           f"Nguồn: `{a.cases}`", "",
           "| Chỉ số | Giá trị |", "|---|---:|",
           f"| Tổng case | {len(cases)} |", f"| Case AI | {len(ai)} (mục tiêu ≥ {target}) |",
           f"| Case Student | {len(st)} (≥ 5) |",
           f"| Partitions định nghĩa / được phủ | {len(parts)} / {sum(1 for p in parts if covered.get(p))} |", "",
           "| Technique | Số case |", "|---|---:|"]
    out += [f"| {t} | {tech.get(t, 0)} |" for t in sorted(TECHS)]
    out += ["", "| Type | Số case |", "|---|---:|"]
    out += [f"| {t} | {n} |" for t, n in Counter(c.get('type') for c in cases).most_common()]
    out += ["", "| Audit (case AI) | Số case |", "|---|---:|"]
    out += [f"| {t} | {n} |" for t, n in verdict.most_common()]
    out += ["", "| Requirement / ref | Số case |", "|---|---:|"]
    out += [f"| {r} | {n} |" for r, n in sorted(refs.items())]
    out += ["", "| Endpoint | Kiểu auth đã dùng |", "|---|---|"]
    out += [f"| {k} | {', '.join(sorted(v))} |" for k, v in sorted(auth_by_ep.items())]
    out += ["", f"## ERROR ({len(errors)})", ""] + [f"- {e}" for e in errors or ["Không có"]]
    out += ["", f"## WARNING ({len(warns)})", ""] + [f"- {w}" for w in warns or ["Không có"]]
    text = "\n".join(out) + "\n"
    if a.out:
        a.out.parent.mkdir(parents=True, exist_ok=True)
        a.out.write_text(text, encoding="utf-8")
    print(text)
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
