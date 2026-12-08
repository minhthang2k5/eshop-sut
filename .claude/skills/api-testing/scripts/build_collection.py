#!/usr/bin/env python3
"""Bước 9 — chuyển cases.json thành Postman Collection v2.1 (+ environment).

- Pre-request cấp collection gắn header `X-Student-Id` và console.log giá trị
  (bằng chứng chống gian lận của HW06).
- Folder `00 Setup`: smoke-call + (đăng ký) + đăng nhập từng auth profile, lưu token.
- Mỗi case → một request (1 step) hoặc một folder (nhiều step), xếp theo technique.
- Assertion sinh từ `expect` (status, schema, max_ms, assert[]), tên test có ID case
  để đối chiếu với báo cáo Newman.

Ví dụ:
  python build_collection.py hw06/ai-draft/api1-products/cases.json --student-id 23120354 \
      --out hw06/postman/API1.postman_collection.json --env-out hw06/postman/local.postman_environment.json
"""
from __future__ import annotations

import argparse
import base64
import fnmatch
import hashlib
import hmac
import json
import sys
import time
import uuid
from pathlib import Path
from urllib.parse import quote

TECH_ORDER = ["EP", "BVA", "STATE", "SEC", "SCHEMA", "NFR", "BASELINE", "LAST"]
TECH_NAME = {
    "EP": "01 Domain partitions (EP)",
    "BVA": "02 Boundary values (BVA)",
    "STATE": "03 State transitions",
    "SEC": "04 Security",
    "SCHEMA": "05 Schema & contract",
    "NFR": "06 Non-functional",
    "BASELINE": "07 Baseline",
    "LAST": "99 Run last (may crash server)",
}

HELPERS = r"""
const __txt = pm.response.text();
let __json; try { __json = pm.response.json(); } catch (e) { __json = undefined; }
function __tok(p) { const t = []; String(p || '').replace(/\[(\d+)\]|([^.\[\]]+)/g, (m, i, k) => { t.push(i !== undefined ? Number(i) : k); return m; }); return t; }
function __vals(obj, p) { let cur = [obj]; let multi = false; for (const k of __tok(p)) { const nxt = []; for (const o of cur) { if (k === '*') { multi = true; if (Array.isArray(o)) o.forEach(x => nxt.push(x)); } else if (o !== null && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k)) { nxt.push(o[k]); } } cur = nxt; } return { vals: cur, multi }; }
function __has(obj, p) { const t = __tok(p); if (!t.length) return { parents: [obj], key: null }; const last = t.pop(); const parentPath = t.map(x => typeof x === 'number' ? '[' + x + ']' : x).join('.').replace(/\.\[/g, '['); return { parents: __vals(obj, parentPath).vals, key: last }; }
function __type(v) { if (v === null) return 'null'; if (Array.isArray(v)) return 'array'; if (typeof v === 'number') return Number.isInteger(v) ? 'integer' : 'number'; return typeof v; }
function __isType(v, t) { const a = __type(v); return a === t || (t === 'number' && a === 'integer'); }
function __r(v) { return typeof v === 'string' ? pm.variables.replaceIn(v) : v; }
function __eq(a, b, tmpl) { if (JSON.stringify(a) === JSON.stringify(b)) return true; return tmpl && (typeof a !== 'object') && String(a) === String(b); }
""".strip("\n")


def b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def make_jwt(role: str, alg_none: bool = False) -> str:
    payload = {"id": 1, "role": role, "iat": int(time.time())}
    if alg_none:
        head = {"alg": "none", "typ": "JWT"}
        return f"{b64url(json.dumps(head).encode())}.{b64url(json.dumps(payload).encode())}."
    head = {"alg": "HS256", "typ": "JWT"}
    signing = f"{b64url(json.dumps(head).encode())}.{b64url(json.dumps(payload).encode())}"
    sig = hmac.new(b"not-the-real-secret", signing.encode(), hashlib.sha256).digest()
    return f"{signing}.{b64url(sig)}"


def auth_header(auth: str | None) -> str | None:
    if not auth or auth == "none":
        return None
    if auth == "invalid":
        return "Bearer invalid.token.value"
    if auth == "malformed":
        return "Bearer"
    if auth.startswith("forged:"):
        return "Bearer " + make_jwt(auth.split(":", 1)[1])
    if auth.startswith("alg_none:"):
        return "Bearer " + make_jwt(auth.split(":", 1)[1], alg_none=True)
    if auth.startswith("raw:"):
        return auth[4:]
    if auth.startswith("{{"):
        return "Bearer " + auth
    return "Bearer {{token_" + auth + "}}"


def enc(v) -> str:
    return quote(str(v), safe="{}")


def build_request(req: dict) -> dict:
    method = req.get("method", "GET").upper()
    path = req.get("path", "/")
    segs = [s for s in path.split("/") if s]
    q = req.get("query") or {}
    pairs = q.items() if isinstance(q, dict) else [tuple(p) for p in q]  # list of [key, value] allows repeated keys
    query = [{"key": k, "value": enc(v)} for k, v in pairs]
    raw = "{{baseUrl}}" + path + ("?" + "&".join(f"{q['key']}={q['value']}" for q in query) if query else "")
    headers = []
    ah = auth_header(req.get("auth"))
    if ah is not None:
        headers.append({"key": "Authorization", "value": ah})
    body = None
    if "raw_body" in req and req["raw_body"] is not None:
        body = {"mode": "raw", "raw": req["raw_body"]}
    elif req.get("body") is not None:
        headers.append({"key": "Content-Type", "value": "application/json"})
        body = {"mode": "raw", "raw": json.dumps(req["body"], ensure_ascii=False, indent=2), "options": {"raw": {"language": "json"}}}
    for k, v in (req.get("headers") or {}).items():
        headers = [h for h in headers if h["key"].lower() != k.lower()]
        headers.append({"key": k, "value": str(v)})
    out = {"method": method, "header": headers, "url": {"raw": raw, "host": ["{{baseUrl}}"], "path": segs}}
    if query:
        out["url"]["query"] = query
    if body:
        out["body"] = body
    return out


def js(v) -> str:
    return json.dumps(v, ensure_ascii=False)


def assertion_js(cid: str, label: str, a: dict) -> list[str]:
    op, path, val = a.get("op"), a.get("path", ""), a.get("value")
    name = js(f"[{cid}] {label}{op} {path} {'' if val is None else json.dumps(val, ensure_ascii=False)}".strip())
    tmpl = isinstance(val, str) and "{{" in val
    v = f"__r({js(val)})"
    body = {
        "equals": f"const r=__vals(__json,{js(path)}).vals; pm.expect(r.length,'path not found').to.be.above(0); pm.expect(__eq(r[0],{v},{js(tmpl)}),'got '+JSON.stringify(r[0])).to.be.true;",
        "not_equals": f"const r=__vals(__json,{js(path)}).vals; pm.expect(r.length ? __eq(r[0],{v},{js(tmpl)}) : false).to.be.false;",
        "type": f"const r=__vals(__json,{js(path)}).vals; pm.expect(r.length,'path not found').to.be.above(0); pm.expect(__isType(r[0],{v}),'type '+__type(r[0])).to.be.true;",
        "exists": f"const h=__has(__json,{js(path)}); pm.expect(h.parents.length,'no parent').to.be.above(0); h.parents.forEach((o,i)=>pm.expect(o!==null&&typeof o==='object'&&Object.prototype.hasOwnProperty.call(o,h.key),'missing at #'+i).to.be.true);",
        "not_exists": f"const h=__has(__json,{js(path)}); h.parents.forEach((o,i)=>pm.expect(o!==null&&typeof o==='object'&&Object.prototype.hasOwnProperty.call(o,h.key),'present at #'+i).to.be.false);",
        "contains": f"const r=__vals(__json,{js(path)}).vals; pm.expect(r.length,'path not found').to.be.above(0); const x=r[0]; const e={v}; pm.expect(Array.isArray(x)?x.some(y=>__eq(y,e,{js(tmpl)})):String(x).includes(String(e))).to.be.true;",
        "not_contains": f"const r=__vals(__json,{js(path)}).vals; const x=r[0]; const e={v}; pm.expect(x===undefined?false:(Array.isArray(x)?x.some(y=>__eq(y,e,{js(tmpl)})):String(x).includes(String(e)))).to.be.false;",
        "every_type": f"const r=__vals(__json,{js(path)}).vals; pm.expect(r.length,'no values').to.be.above(0); r.forEach((x,i)=>pm.expect(__isType(x,{v}),'#'+i+' is '+__type(x)+' '+JSON.stringify(x)).to.be.true);",
        "every_contains_ci": f"const r=__vals(__json,{js(path)}).vals; pm.expect(r.length,'no values').to.be.above(0); r.forEach((x,i)=>pm.expect(String(x).toLowerCase(),'#'+i).to.include(String({v}).toLowerCase()));",
        "every_equals": f"const r=__vals(__json,{js(path)}).vals; pm.expect(r.length,'no values').to.be.above(0); r.forEach((x,i)=>pm.expect(__eq(x,{v},{js(tmpl)}),'#'+i+' '+JSON.stringify(x)).to.be.true);",
        "length_eq": f"const r=__vals(__json,{js(path)}).vals; pm.expect(r.length,'path not found').to.be.above(0); pm.expect(r[0].length).to.eql(Number({v}));",
        "length_gte": f"const r=__vals(__json,{js(path)}).vals; pm.expect(r.length,'path not found').to.be.above(0); pm.expect(r[0].length).to.be.at.least(Number({v}));",
        "length_lte": f"const r=__vals(__json,{js(path)}).vals; pm.expect(r.length,'path not found').to.be.above(0); pm.expect(r[0].length).to.be.at.most(Number({v}));",
        "gte": f"const r=__vals(__json,{js(path)}).vals; pm.expect(Number(r[0])).to.be.at.least(Number({v}));",
        "lte": f"const r=__vals(__json,{js(path)}).vals; pm.expect(Number(r[0])).to.be.at.most(Number({v}));",
        "matches": f"const r=__vals(__json,{js(path)}).vals; pm.expect(String(r[0])).to.match(new RegExp({v}));",
        "body_not_contains": f"pm.expect(__txt.toLowerCase()).to.not.include(String({v}).toLowerCase());",
        "json_body": "pm.expect(__json,'body is not JSON: '+__txt.slice(0,120)).to.not.equal(undefined);",
        "header_contains": f"pm.expect(String(pm.response.headers.get({js(path)})||'').toLowerCase()).to.include(String({v}).toLowerCase());",
    }.get(op)
    if body is None:
        raise SystemExit(f"{cid}: unknown assert op '{op}'")
    return [f"pm.test({name}, function () {{ {body} }});"]


def test_script(cid: str, step: dict, schemas: dict, assert_on: bool = True) -> list[str]:
    exp = step.get("expect") or {}
    label = (step.get("name") + ": ") if step.get("name") else ""
    lines = HELPERS.splitlines()
    if assert_on:
        st = exp.get("status")
        if isinstance(st, list):
            lines.append(f"pm.test({js(f'[{cid}] {label}status in {st}')}, function () {{ pm.expect(pm.response.code).to.be.oneOf({js(st)}); }});")
        elif st is not None:
            lines.append(f"pm.test({js(f'[{cid}] {label}status {st}')}, function () {{ pm.response.to.have.status({int(st)}); }});")
        if exp.get("schema"):
            sch = schemas.get(exp["schema"])
            if sch is None:
                raise SystemExit(f"{cid}: schema '{exp['schema']}' not defined")
            lines.append(f"const __schema = {js(sch)};")
            lines.append(f"pm.test({js(f'[{cid}] {label}schema ' + exp['schema'])}, function () {{ pm.response.to.have.jsonSchema(__schema); }});")
        if exp.get("max_ms"):
            ms = int(exp["max_ms"])
            lines.append(f"pm.test({js(f'[{cid}] {label}response time < {ms} ms')}, function () {{ pm.expect(pm.response.responseTime).to.be.below({ms}); }});")
        for a in exp.get("assert") or []:
            lines += assertion_js(cid, label, a)
        if exp.get("script"):
            lines += exp["script"].splitlines() if isinstance(exp["script"], str) else list(exp["script"])
    for var, path in (step.get("save") or {}).items():
        lines.append(f"if (__json !== undefined) {{ const __s = __vals(__json, {js(path)}).vals; if (__s.length) pm.collectionVariables.set({js(var)}, __s[0]); }}")
    return lines


def event(listen: str, lines: list[str]) -> dict:
    return {"listen": listen, "script": {"type": "text/javascript", "exec": lines}}


def describe(case: dict) -> str:
    rows = [
        f"**{case['id']} — {case.get('title', '')}**",
        "",
        f"- Technique: {case.get('technique', '')} · Type: {case.get('type', '')} · Source: {case.get('source', '')}",
        f"- Refs: {', '.join(case.get('refs', []))}",
        f"- Partitions: {', '.join(case.get('partitions', []))}",
        f"- Oracle: {case.get('oracle', '')}",
    ]
    if case.get("preconditions"):
        rows.append(f"- Preconditions: {case['preconditions']}")
    if case.get("known_bug"):
        rows.append(f"- Known bug: {case['known_bug']}")
    return "\n".join(rows)


def split_endpoint(s: str) -> tuple[str, str]:
    m, _, p = s.strip().partition(" ")
    return m.upper(), p.strip()


def setup_folder(doc: dict) -> dict:
    items = []
    smoke = doc.get("smoke") or next((e for e in doc.get("endpoints", []) if e.upper().startswith("GET ") and ":" not in e), None)
    init_pre = ["pm.collectionVariables.set('runId', String(Date.now()));", "console.log('runId =', pm.collectionVariables.get('runId'));"]
    if smoke:
        m, p = split_endpoint(smoke)
        req = build_request({"method": m, "path": p, "auth": "none"})
        items.append({"name": "00 Smoke-call & init run", "event": [event("prerequest", init_pre), event("test", [
            "pm.test('[SETUP] smoke-call reachable', function () { pm.expect(pm.response.code).to.be.below(500); });"])], "request": req})
    login_m, login_p = split_endpoint(doc.get("login_endpoint", "POST /api/login"))
    reg_m, reg_p = split_endpoint(doc.get("register_endpoint", "POST /api/register"))
    token_path = doc.get("token_path", "token")
    first = not items
    for name, prof in (doc.get("auth_profiles") or {}).items():
        if prof.get("register"):
            req = build_request({"method": reg_m, "path": reg_p, "body": prof["register"], "auth": "none"})
            ev = [event("test", [f"console.log('register {name}:', pm.response.code, pm.response.text().slice(0,120));"])]
            if first:
                ev.insert(0, event("prerequest", init_pre))
                first = False
            items.append({"name": f"Register {name}", "event": ev, "request": req})
        if not prof.get("login"):
            continue  # register-only profile: test data fixture, no token needed
        req = build_request({"method": login_m, "path": login_p, "body": prof["login"], "auth": "none"})
        tl = [
            "let j; try { j = pm.response.json(); } catch (e) {}",
            f"pm.test('[SETUP] login {name}', function () {{ pm.response.to.have.status(200); pm.expect(j && j.{token_path}).to.be.a('string'); }});",
            f"if (j && j.{token_path}) pm.collectionVariables.set('token_{name}', j.{token_path});",
            f"if (j && j.user && j.user.id !== undefined) pm.collectionVariables.set('userId_{name}', j.user.id);",
        ]
        ev = [event("test", tl)]
        if first:
            ev.insert(0, event("prerequest", init_pre))
            first = False
        items.append({"name": f"Login {name}", "event": ev, "request": req})
    return {"name": "00 Setup", "item": items}


def case_items(case: dict, schemas: dict) -> list[dict]:
    cid = case["id"]
    out = []
    steps = case.get("steps") or []
    for si, step in enumerate(steps, 1):
        rep = int(step["request"].get("repeat", 1) or 1)
        each = bool(step["request"].get("assert_each"))
        base_name = f"{cid} — {case.get('title', '')}" if len(steps) == 1 else f"{cid} · {si}. {step.get('name', '')}"
        for r in range(1, rep + 1):
            last = r == rep or each
            name = base_name if rep == 1 else f"{base_name} ({r}/{rep})"
            item = {"name": name, "event": [event("test", test_script(cid, step, schemas, assert_on=last) if last else [f"console.log('{cid} repeat {r}:', pm.response.code);"])],
                    "request": build_request(step["request"])}
            if si == 1 and r == 1:
                item["request"]["description"] = describe(case)
            out.append(item)
    if len(steps) > 1:
        return [{"name": f"{cid} — {case.get('title', '')}", "description": describe(case), "item": out}]
    return out


def selected(case: dict, a) -> bool:
    if case.get("manual"):
        return False  # needs a human step Newman cannot do (e.g. restart the server): kept in Excel, never built
    if a.include and not any(fnmatch.fnmatch(case["id"], p) for p in a.include):
        return False
    if a.exclude and any(fnmatch.fnmatch(case["id"], p) for p in a.exclude):
        return False
    if a.exclude_known_bugs and case.get("known_bug") and not any(fnmatch.fnmatch(case["id"], p) for p in a.allow_known_bug):
        return False
    if a.exclude_invalid and (case.get("audit") or {}).get("verdict") == "INVALID":
        return False
    return True


def main() -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8")
        except Exception:
            pass
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cases", type=Path, nargs="+", help="một hoặc nhiều cases.json (gộp thành một collection)")
    ap.add_argument("--student-id", required=True)
    ap.add_argument("--name", help="tên collection")
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--env-out", type=Path)
    ap.add_argument("--base-url")
    ap.add_argument("--include", action="append", default=[], help="chỉ lấy case có ID khớp glob (lặp được)")
    ap.add_argument("--exclude", action="append", default=[], help="bỏ case có ID khớp glob (lặp được)")
    ap.add_argument("--exclude-invalid", action="store_true", help="bỏ case có audit.verdict = INVALID (đã loại ở Bước 8)")
    ap.add_argument("--exclude-known-bugs", action="store_true", help="bỏ case có trường known_bug (bộ regression xanh cho CI)")
    ap.add_argument("--allow-known-bug", action="append", default=[], help="giữ lại case known_bug có ID khớp glob dù có --exclude-known-bugs (demo CI có đúng một case fail)")
    a = ap.parse_args()

    docs = [json.loads(p.read_text(encoding="utf-8")) for p in a.cases]
    variables = {"baseUrl": a.base_url or "http://localhost:3000", "studentId": a.student_id, "runId": ""}
    top_items = []
    n_cases = n_req = 0
    for doc in docs:
        for k, v in (doc.get("variables") or {}).items():
            if not (k == "baseUrl" and a.base_url):
                variables[k] = v
        schemas = doc.get("schemas") or {}
        by_tech: dict[str, list] = {}
        last: list = []
        for case in doc.get("cases", []):
            if not selected(case, a):
                continue
            items = case_items(case, schemas)
            n_cases += 1
            n_req += sum(len(i.get("item", [i])) for i in items)
            if case.get("run_last"):
                last.append((int(case["run_last"]), len(last), items))  # run_last: true = 1; a larger number runs later
                continue
            by_tech.setdefault(case.get("technique", "BASELINE").upper(), []).extend(items)
        for _, _, items in sorted(last, key=lambda x: x[:2]):
            by_tech.setdefault("LAST", []).extend(items)
        folders = [setup_folder(doc)]
        for t in TECH_ORDER + sorted(set(by_tech) - set(TECH_ORDER)):
            if by_tech.get(t):
                folders.append({"name": TECH_NAME.get(t, t), "item": by_tech[t]})
        top_items.append({"name": f"{doc.get('api', 'API')} — {doc.get('title', '')}", "description": ", ".join(doc.get("endpoints", [])), "item": folders})

    pre = [
        "// HW06 anti-cheat evidence: every request carries the student id header",
        "const sid = pm.variables.get('studentId');",
        "pm.request.headers.upsert({ key: 'X-Student-Id', value: sid });",
        "console.log(`[X-Student-Id: ${sid}] ${pm.request.method} ${pm.variables.replaceIn(pm.request.url.toString())}`);",
    ]
    col = {
        "info": {
            "_postman_id": str(uuid.uuid4()),
            "name": a.name or " + ".join(d.get("api", "API") for d in docs),
            "description": "Sinh bởi skill api-testing (build_collection.py) từ " + ", ".join(str(p) for p in a.cases),
            "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
        },
        "event": [event("prerequest", pre)],
        "variable": [{"key": k, "value": v} for k, v in variables.items()],
        "item": top_items if len(top_items) > 1 else top_items[0]["item"],
    }
    a.out.parent.mkdir(parents=True, exist_ok=True)
    a.out.write_text(json.dumps(col, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"collection: {a.out} — {n_cases} case(s), {n_req} request(s) + setup", file=sys.stderr)
    if a.env_out:
        env = {"id": str(uuid.uuid4()), "name": "EShop local", "_postman_variable_scope": "environment",
               "values": [{"key": "baseUrl", "value": variables["baseUrl"], "enabled": True},
                          {"key": "studentId", "value": a.student_id, "enabled": True}]}
        a.env_out.parent.mkdir(parents=True, exist_ok=True)
        a.env_out.write_text(json.dumps(env, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"environment: {a.env_out}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
