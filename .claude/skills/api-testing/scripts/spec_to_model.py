#!/usr/bin/env python3
"""Bước 0 — trích model endpoint từ đặc tả API dạng Markdown.

Đọc file như `api_specification.md` (heading ## / ###, dòng chứa `METHOD /path`,
khối ```json``` làm body mẫu, backtick JSON trên dòng "Phản hồi" làm response mẫu)
và (tùy chọn) README chứa FR-xx và bảng SEC-xx. Kết quả là model.json để AI và
người học dùng ở Bước 1. Những gì script ĐOÁN (auth, kiểu dữ liệu) được đánh dấu
trong `guessed` để người dùng xác nhận.

Ví dụ:
  python spec_to_model.py api_specification.md --requirements README.md \
      --filter "/api/products" --out hw06/ai-draft/api1-products/model.json
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

METHOD_RE = re.compile(r"\b(GET|POST|PUT|PATCH|DELETE)\s+`?(/[^\s`)*]+)")
BACKTICK_JSON_RE = re.compile(r"`(\{.*?\})`")
LABEL_RE = re.compile(r"\*\*([^*]+?):?\*\*")
AUTH_HINT_RE = re.compile(r"Authorization|Bearer|Token", re.I)
ADMIN_HINT_RE = re.compile(r"admin", re.I)


def json_type(v) -> str:
    if isinstance(v, bool):
        return "boolean"
    if isinstance(v, int):
        return "integer"
    if isinstance(v, float):
        return "number"
    if isinstance(v, str):
        return "string"
    if isinstance(v, list):
        return "array"
    if isinstance(v, dict):
        return "object"
    return "null"


def describe_fields(sample) -> dict:
    """Map field -> {type, sample}; recurse one level into arrays of objects."""
    out = {}
    if isinstance(sample, dict):
        for k, v in sample.items():
            entry = {"type": json_type(v), "sample": v}
            if isinstance(v, list) and v and isinstance(v[0], dict):
                entry["items"] = describe_fields(v[0])
            out[k] = entry
    return out


def try_json(text: str):
    try:
        return json.loads(text)
    except Exception:
        return None


def parse_spec(path: Path) -> list[dict]:
    lines = path.read_text(encoding="utf-8").splitlines()
    endpoints: list[dict] = []
    h2 = h3 = ""
    h2_auth = False
    pending_body_targets: list[dict] = []  # endpoints in current h3 waiting for a json block
    i = 0
    while i < len(lines):
        line = lines[i]
        if line.startswith("## "):
            h2 = line[3:].strip()
            h3 = ""
            h2_auth = False
            pending_body_targets = []
        elif line.startswith("### "):
            h3 = line[4:].strip()
            pending_body_targets = []
        elif h2 and not h3 and AUTH_HINT_RE.search(line):
            h2_auth = True  # section-level note such as "yêu cầu Authorization: Bearer"

        if line.strip().startswith("```json"):
            block = []
            i += 1
            while i < len(lines) and not lines[i].strip().startswith("```"):
                block.append(lines[i])
                i += 1
            body = try_json("\n".join(block))
            targets = [e for e in pending_body_targets if e["method"] in ("POST", "PUT", "PATCH") and e["body_sample"] is None]
            for e in targets or pending_body_targets[-1:]:
                e["body_sample"] = body
                e["body_fields"] = describe_fields(body)
            i += 1
            continue

        m = METHOD_RE.search(line)
        if m:
            method, raw_path = m.group(1), m.group(2)
            path_only, _, qs = raw_path.partition("?")
            label = LABEL_RE.search(line)
            name = (label.group(1).strip() if label and label.group(1).strip().lower() != "endpoint" else h3) or h3
            local_auth = bool(AUTH_HINT_RE.search(line))
            is_admin = bool(ADMIN_HINT_RE.search(h2) or ADMIN_HINT_RE.search(h3) or "/admin/" in path_only)
            ep = {
                "id": f"{method} {path_only}",
                "section": f"{h2} > {h3}".strip(" >"),
                "name": name,
                "method": method,
                "path": path_only,
                "path_params": re.findall(r":(\w+)", path_only),
                "query_params": {},
                "auth": "admin" if is_admin else ("token" if (h2_auth or local_auth) else "none"),
                "body_sample": None,
                "body_fields": {},
                "response_sample": None,
                "notes": [],
                "guessed": ["auth"],
            }
            if qs:
                for kv in qs.split("&"):
                    k, _, v = kv.partition("=")
                    ep["query_params"][k] = {"type": "string", "sample": v, "required": False}
            inline = BACKTICK_JSON_RE.search(line[m.end():])
            if inline and method in ("POST", "PUT", "PATCH"):
                ep["body_sample"] = try_json(inline.group(1))
                ep["body_fields"] = describe_fields(ep["body_sample"])
            endpoints.append(ep)
            pending_body_targets.append(ep)
        elif pending_body_targets:
            cur = pending_body_targets[-1]
            low = line.lower()
            if "query" in low and "?" in line:
                for q in re.findall(r"\?([\w-]+)=([^`\s]*)", line):
                    for e in pending_body_targets:
                        e["query_params"][q[0]] = {"type": "string", "sample": q[1], "required": False}
            if "body" in low and cur["body_sample"] is None and cur["method"] in ("POST", "PUT", "PATCH"):
                js = BACKTICK_JSON_RE.search(line)
                if js:
                    cur["body_sample"] = try_json(js.group(1))
                    cur["body_fields"] = describe_fields(cur["body_sample"])
            if "phản hồi" in low or "response" in low:
                js = BACKTICK_JSON_RE.search(line)
                if js:
                    cur["response_sample"] = try_json(js.group(1))
                status = re.search(r"\((\d{3})[^)]*\)", line)
                if status:
                    cur["success_status"] = int(status.group(1))
            if "header" in low and AUTH_HINT_RE.search(line) and cur["auth"] == "none":
                cur["auth"] = "token"
            tokens = re.findall(r"`([a-z_]+)`", line)
            if len(tokens) >= 3:  # enumerations such as order statuses
                for e in pending_body_targets:
                    for fname, f in e["body_fields"].items():
                        if f.get("type") == "string" and f.get("sample") in tokens:
                            f["enum"] = tokens
            text = line.strip(" -*>")
            if text and not text.startswith(("```", "{", "}", '"')) and len(text) > 3:
                cur["notes"].append(text)
        i += 1
    return endpoints


def parse_requirements(path: Path) -> dict:
    reqs: dict[str, dict | str] = {}
    lines = path.read_text(encoding="utf-8").splitlines()
    cur = None
    for line in lines:
        fr = re.match(r"#+\s*(FR-\d+)\s*[:\-—]\s*(.+)", line)
        if fr:
            cur = fr.group(1)
            reqs[cur] = {"title": fr.group(2).strip(), "bullets": []}
            continue
        if line.startswith("#"):
            cur = None
        elif cur and line.strip().startswith(("-", "*")):
            reqs[cur]["bullets"].append(line.strip()[1:].strip())
        sec = re.match(r"\|\s*(SEC-\d+)\s*\|\s*(.+?)\s*\|\s*$", line)
        if sec:
            reqs[sec.group(1)] = sec.group(2)
    return reqs


def main() -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8")
        except Exception:
            pass
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("spec", type=Path)
    ap.add_argument("--requirements", type=Path, help="README chứa FR-xx và bảng SEC-xx")
    ap.add_argument("--filter", action="append", default=[], help="chỉ giữ endpoint có path chứa chuỗi này (lặp được)")
    ap.add_argument("--base-url", default=None)
    ap.add_argument("--out", type=Path)
    a = ap.parse_args()

    eps = parse_spec(a.spec)
    if a.filter:
        eps = [e for e in eps if any(f in e["path"] or f in e["id"] for f in a.filter)]
    base = a.base_url
    if not base:
        m = re.search(r"Base URL:\**\s*`?(https?://[^`\s]+)", a.spec.read_text(encoding="utf-8"))
        base = m.group(1) if m else "http://localhost:3000"
    model = {"source": str(a.spec), "base_url": base, "endpoints": eps}
    if a.requirements:
        model["requirements"] = parse_requirements(a.requirements)

    text = json.dumps(model, ensure_ascii=False, indent=2)
    if a.out:
        a.out.parent.mkdir(parents=True, exist_ok=True)
        a.out.write_text(text + "\n", encoding="utf-8")
    print(f"{len(eps)} endpoint(s) — base {base}", file=sys.stderr)
    print("| Endpoint | Auth (đoán) | Body fields | Query | Response mẫu |", file=sys.stderr)
    print("|---|---|---|---|---|", file=sys.stderr)
    for e in eps:
        print(f"| {e['id']} | {e['auth']} | {', '.join(e['body_fields']) or '-'} | {', '.join(e['query_params']) or '-'} | {'có' if e['response_sample'] else '-'} |", file=sys.stderr)
    if not a.out:
        print(text)
    return 0


if __name__ == "__main__":
    sys.exit(main())
