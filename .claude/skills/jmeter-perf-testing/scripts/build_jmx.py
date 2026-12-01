#!/usr/bin/env python3
"""Build a JMeter test plan (.jmx) from a workflow spec + a load profile.

    python build_jmx.py --spec <workflow.spec.json> --profile <profile.json> --out <plan.jmx> [--lint-only]

* The workflow spec describes ONE end-to-end user journey (requests, data, extractors,
  assertions, think-time, SLOs).  See references/spec-format.md.
* The profile describes the load SHAPE with k6-style stages, exactly like the course slides:
      "stages": [{"duration": "2m", "target": 50}, {"duration": "5m", "target": 50}, {"duration": "2m", "target": 0}]
  JMeter's stock Thread Group cannot follow such a curve, so the builder approximates it
  (no plugins needed): VU k starts when the curve first reaches k and stops when it falls
  below k again; VUs are grouped into "batch" Thread Groups that share a start window and
  a stop time.  A profile may instead use "loops" (smoke runs: N VUs x N iterations).
* The same spec + different profiles = Load / Stress / Spike / Soak plans that exercise the
  same workflow (assignment requirement).

Only the Python standard library is used.
"""
from __future__ import annotations

import argparse
import json
import math
import os
import re
import sys
from pathlib import Path
from xml.sax.saxutils import escape

LISTENERS = {
    # key: (guiclass, default testname)
    "aggregate": ("StatVisualizer", "Aggregate Report"),
    "summary": ("SummaryReport", "Summary Report"),
    "tree": ("ViewResultsFullVisualizer", "View Results Tree (errors only)"),
    "graph": ("GraphVisualizer", "Graph Results"),
    "table": ("TableVisualizer", "View Results in Table"),
    "response_time_graph": ("RespTimeGraphVisualizer", "Response Time Graph"),
}


# ---------------------------------------------------------------- helpers
def x(v) -> str:
    return escape(str(v), {'"': "&quot;"})


def prop(kind: str, name: str, value) -> str:
    if kind == "bool":
        value = "true" if value else "false"
    return f'<{kind}Prop name="{x(name)}">{x(value)}</{kind}Prop>'


def dur_to_s(v) -> int:
    """'90s', '2m', '1h30m', 45 -> seconds."""
    if isinstance(v, (int, float)):
        return int(v)
    total, matched = 0, False
    for num, unit in re.findall(r"(\d+(?:\.\d+)?)\s*([hms])", str(v)):
        matched = True
        total += float(num) * {"h": 3600, "m": 60, "s": 1}[unit]
    if not matched:
        raise ValueError(f"bad duration: {v!r}")
    return int(round(total))


def csv_rows(path: Path) -> int:
    with path.open(encoding="utf-8") as fh:
        return max(0, sum(1 for line in fh if line.strip()) - 1)


# ---------------------------------------------------------------- load shape
def curve_points(stages: list[dict], start: int = 0) -> list[tuple[int, float]]:
    pts = [(0, float(start))]
    t = 0
    for st in stages:
        t += dur_to_s(st["duration"])
        pts.append((t, float(st["target"])))
    return pts


def target_at(pts, t: float) -> float:
    for (t0, v0), (t1, v1) in zip(pts, pts[1:]):
        if t0 <= t <= t1:
            return v1 if t1 == t0 else v0 + (v1 - v0) * (t - t0) / (t1 - t0)
    return pts[-1][1]


def plan_threads(stages: list[dict], max_groups: int = 24, start: int = 0) -> tuple[list[dict], int]:
    """Turn a k6-style stage curve into batches of JMeter Thread Groups."""
    pts = curve_points(stages, start)
    end = pts[-1][0]
    peak = int(math.ceil(max(v for _, v in pts)))
    windows = []  # (start_s, stop_s) per VU, VU k = 1..peak
    for k in range(1, peak + 1):
        st = next((t for t in range(0, end + 1) if target_at(pts, t) >= k - 1e-9), None)
        if st is None:
            continue
        sp = next((t for t in range(st, end + 1) if target_at(pts, t) < k - 1e-9), end)
        windows.append((st, max(sp, st + 1)))
    # group VUs that have the same (rounded) stop time and contiguous start times
    groups: list[list[tuple[int, int]]] = []
    for w in windows:
        if groups and groups[-1][-1][1] == w[1]:
            groups[-1].append(w)
        else:
            groups.append([w])
    # too many groups (smooth ramp-down) -> merge neighbours, keep the mean stop time
    while len(groups) > max_groups:
        i = min(range(len(groups) - 1), key=lambda j: len(groups[j]) + len(groups[j + 1]))
        groups[i:i + 2] = [groups[i] + groups[i + 1]]
    out = []
    for g in groups:
        starts = [s for s, _ in g]
        stop = round(sum(e for _, e in g) / len(g))
        delay = min(starts)
        out.append({"threads": len(g), "delay": delay, "ramp": max(starts) - delay,
                    "duration": max(1, stop - delay)})
    return out, end


# ---------------------------------------------------------------- elements
def header_manager(name: str, headers: dict) -> str:
    rows = "".join(
        f'<elementProp name="" elementType="Header">{prop("string", "Header.name", k)}'
        f'{prop("string", "Header.value", v)}</elementProp>' for k, v in headers.items())
    return (f'<HeaderManager guiclass="HeaderPanel" testclass="HeaderManager" testname="{x(name)}">'
            f'<collectionProp name="HeaderManager.headers">{rows}</collectionProp></HeaderManager><hashTree/>')


def csv_dataset(c: dict, data_dir: Path, out_dir: Path, share: str) -> str:
    f = (data_dir / c["file"]).resolve()
    if not f.exists():
        raise FileNotFoundError(f)
    try:  # relative to the .jmx so the plan stays portable inside the repo / submission zip
        rel = os.path.relpath(f, out_dir).replace("\\", "/")
    except ValueError:  # different drive (Windows): fall back to an absolute path
        rel = f.as_posix()
    return (f'<CSVDataSet guiclass="TestBeanGUI" testclass="CSVDataSet" testname="CSV {x(c["file"])}">'
            f'{prop("string", "filename", rel)}{prop("string", "fileEncoding", "UTF-8")}'
            f'{prop("string", "variableNames", ",".join(c["vars"]))}{prop("bool", "ignoreFirstLine", True)}'
            f'{prop("string", "delimiter", ",")}{prop("bool", "quotedData", c.get("quoted", False))}'
            f'{prop("bool", "recycle", c.get("recycle", True))}{prop("bool", "stopThread", c.get("stop_thread", False))}'
            f'{prop("string", "shareMode", share)}</CSVDataSet><hashTree/>')


def jsr223(tag: str, name: str, script: str) -> str:
    return (f'<{tag} guiclass="TestBeanGUI" testclass="{tag}" testname="{x(name)}">'
            f'{prop("string", "scriptLanguage", "groovy")}{prop("string", "parameters", "")}'
            f'{prop("string", "filename", "")}{prop("string", "cacheKey", "true")}'
            f'{prop("string", "script", script)}</{tag}><hashTree/>')


def assertion_script(step: dict) -> str:
    allowed = step.get("expect_status", [200])
    need_json = step.get("expect_json", True)
    custom = step.get("assert", "")
    return f"""// generated by build_jmx.py -- status + JSON checks, then step-specific checks
def allowed = {sorted(set(int(c) for c in allowed))} as Set
def ok = true
def msgs = []
def fail = {{ String m -> ok = false; msgs << m }}
def code = prev.getResponseCode()
def status = code.isInteger() ? code as int : -1
if (!allowed.contains(status)) fail("HTTP " + code + " not in " + allowed)
def json = null
def body = prev.getResponseDataAsString()
try {{ json = new groovy.json.JsonSlurper().parseText(body) }} catch (Exception e) {{
    if ({str(bool(need_json)).lower()}) fail("response is not JSON: " + body.take(80))
}}
if (ok) {{
{custom}
}}
prev.setSuccessful(ok)
AssertionResult.setFailure(!ok)
AssertionResult.setFailureMessage(msgs.join("; "))
"""


def http_sampler(step: dict, server: dict) -> str:
    method = step.get("method", "GET").upper()
    body = step.get("body")
    params = step.get("params", {})
    if body is not None:
        raw = body if isinstance(body, str) else json.dumps(body, ensure_ascii=False)
        args = (f'<elementProp name="" elementType="HTTPArgument">{prop("bool", "HTTPArgument.always_encode", False)}'
                f'{prop("string", "Argument.value", raw)}{prop("string", "Argument.metadata", "=")}</elementProp>')
        raw_flag = True
    else:
        args = "".join(
            f'<elementProp name="{x(k)}" elementType="HTTPArgument">{prop("bool", "HTTPArgument.always_encode", True)}'
            f'{prop("string", "Argument.value", v)}{prop("string", "Argument.metadata", "=")}'
            f'{prop("bool", "HTTPArgument.use_equals", True)}{prop("string", "Argument.name", k)}</elementProp>'
            for k, v in params.items())
        raw_flag = False
    return (f'<HTTPSamplerProxy guiclass="HttpTestSampleGui" testclass="HTTPSamplerProxy" testname="{x(step["label"])}">'
            f'{prop("bool", "HTTPSampler.postBodyRaw", raw_flag)}'
            f'<elementProp name="HTTPsampler.Arguments" elementType="Arguments"><collectionProp name="Arguments.arguments">{args}</collectionProp></elementProp>'
            f'{prop("string", "HTTPSampler.path", step["path"])}{prop("string", "HTTPSampler.method", method)}'
            f'{prop("string", "HTTPSampler.contentEncoding", "UTF-8")}{prop("bool", "HTTPSampler.follow_redirects", True)}'
            f'{prop("bool", "HTTPSampler.use_keepalive", True)}</HTTPSamplerProxy>')


def step_xml(step: dict, spec: dict) -> str:
    children = []
    if step.get("auth"):
        children.append(header_manager("Bearer token", {"Authorization": "Bearer ${%s}" % spec.get("token_var", "token")}))
    if step.get("pre"):
        children.append(jsr223("JSR223PreProcessor", "pre: " + step["label"], step["pre"]))
    for e in step.get("extract", []):
        children.append(
            f'<JSONPostProcessor guiclass="JSONPostProcessorGui" testclass="JSONPostProcessor" testname="extract {x(e["var"])}">'
            f'{prop("string", "JSONPostProcessor.referenceNames", e["var"])}'
            f'{prop("string", "JSONPostProcessor.jsonPathExprs", e["path"])}'
            f'{prop("string", "JSONPostProcessor.match_numbers", e.get("match", 1))}'
            f'{prop("string", "JSONPostProcessor.defaultValues", e.get("default", "NOT_FOUND"))}'
            f'</JSONPostProcessor><hashTree/>')
    if step.get("post"):
        children.append(jsr223("JSR223PostProcessor", "post: " + step["label"], step["post"]))
    children.append(jsr223("JSR223Assertion", "assert: " + step["label"], assertion_script(step)))
    think = step.get("think_time_ms", spec.get("think_time_ms"))
    if think and (think.get("max", 0) > 0):
        lo, hi = int(think.get("min", 0)), int(think.get("max", 0))
        children.append(
            f'<UniformRandomTimer guiclass="UniformRandomTimerGui" testclass="UniformRandomTimer" testname="think {lo}-{hi} ms">'
            f'{prop("string", "ConstantTimer.delay", lo)}{prop("string", "RandomTimer.range", max(0, hi - lo))}'
            f'</UniformRandomTimer><hashTree/>')
    sampler = http_sampler(step, spec["server"]) + "<hashTree>" + "".join(children) + "</hashTree>"
    if step.get("if"):
        sampler = (f'<IfController guiclass="IfControllerPanel" testclass="IfController" testname="if: {x(step["label"])}">'
                   f'{prop("string", "IfController.condition", step["if"])}{prop("bool", "IfController.evaluateAll", False)}'
                   f'{prop("bool", "IfController.useExpression", True)}</IfController><hashTree>{sampler}</hashTree>')
    if step.get("percent") is not None:
        sampler = (f'<ThroughputController guiclass="ThroughputControllerGui" testclass="ThroughputController" '
                   f'testname="{x(step["percent"])}% of iterations: {x(step["label"])}">'
                   f'<intProp name="ThroughputController.style">1</intProp>{prop("bool", "ThroughputController.perThread", False)}'
                   f'<intProp name="ThroughputController.maxThroughput">1</intProp>'
                   f'<FloatProperty><name>ThroughputController.percentThroughput</name><value>{float(step["percent"])}</value>'
                   f'<savedValue>0.0</savedValue></FloatProperty></ThroughputController><hashTree>{sampler}</hashTree>')
    return sampler


def thread_group(tag: str, gui: str, name: str, threads: int, ramp: int, loops: int,
                 duration: int | None, delay: int, body: str, on_error: str) -> str:
    sched = duration is not None
    return (f'<{tag} guiclass="{gui}" testclass="{tag}" testname="{x(name)}">'
            f'{prop("string", "ThreadGroup.on_sample_error", on_error)}'
            f'<elementProp name="ThreadGroup.main_controller" elementType="LoopController" guiclass="LoopControlPanel" testclass="LoopController">'
            f'{prop("bool", "LoopController.continue_forever", False)}{prop("string", "LoopController.loops", loops)}</elementProp>'
            f'{prop("string", "ThreadGroup.num_threads", threads)}{prop("string", "ThreadGroup.ramp_time", ramp)}'
            f'{prop("bool", "ThreadGroup.scheduler", sched)}{prop("string", "ThreadGroup.duration", duration if sched else "")}'
            f'{prop("string", "ThreadGroup.delay", delay if sched else "")}'
            f'{prop("bool", "ThreadGroup.same_user_on_next_iteration", True)}</{tag}><hashTree>{body}</hashTree>')


def listener(kind: str) -> str:
    gui, name = LISTENERS[kind]
    save = ("<time>true</time><latency>true</latency><timestamp>true</timestamp><success>true</success><label>true</label>"
            "<code>true</code><message>true</message><threadName>true</threadName><dataType>false</dataType>"
            "<encoding>false</encoding><assertions>true</assertions><subresults>false</subresults>"
            "<responseData>false</responseData><samplerData>false</samplerData><xml>false</xml><fieldNames>true</fieldNames>"
            "<responseHeaders>false</responseHeaders><requestHeaders>false</requestHeaders>"
            "<responseDataOnError>false</responseDataOnError><saveAssertionResultsFailureMessage>true</saveAssertionResultsFailureMessage>"
            "<assertionsResultsToSave>0</assertionsResultsToSave><bytes>true</bytes><sentBytes>true</sentBytes><url>false</url>"
            "<threadCounts>true</threadCounts><idleTime>true</idleTime><connectTime>true</connectTime>")
    return (f'<ResultCollector guiclass="{gui}" testclass="ResultCollector" testname="{x(name)}">'
            f'{prop("bool", "ResultCollector.error_logging", kind == "tree")}'
            f'<objProp><name>saveConfig</name><value class="SampleSaveConfiguration">{save}</value></objProp>'
            f'{prop("string", "filename", "")}</ResultCollector><hashTree/>')


# ---------------------------------------------------------------- lint (AI pitfalls that a machine can see)
def lint(spec: dict, profile: dict) -> list[str]:
    w = []
    steps = spec.get("steps", [])
    if not spec.get("slo"):
        w.append("No 'slo' block: define SLIs/SLOs (e.g. p95_ms, error_rate) before running (slides: Model -> SLOs).")
    if not spec.get("think_time_ms") and not any(s.get("think_time_ms") for s in steps):
        w.append("No think-time anywhere: back-to-back requests distort results (slides: modeling).")
    if not spec.get("csv"):
        w.append("No CSV data: the workflow must be data-driven (assignment).")
    for s in steps:
        if s.get("expect_status", [200]) == [200] and not s.get("assert") and s.get("method", "GET") != "GET":
            w.append(f"'{s['label']}': only checks HTTP 200 -- weak assertion for a transactional step.")
        if s.get("auth") and not any(e.get("var") == spec.get("token_var", "token") for t in steps for e in t.get("extract", [])):
            w.append(f"'{s['label']}' needs a token but no step extracts '{spec.get('token_var', 'token')}'.")
    if "stages" in profile:
        st = profile["stages"]
        if profile.get("type") == "load" and not any(a["target"] == b["target"] and a["target"] > 0 for a, b in zip(st, st[1:])):
            w.append("Load profile has no hold stage (ramp -> HOLD -> ramp-down).")
        if profile.get("type") == "spike" and not any(dur_to_s(s["duration"]) <= 15 and s["target"] > 0 for s in st):
            w.append("Spike profile has no near-instant jump (<= 15 s).")
        if profile.get("type") in ("load", "stress", "spike") and st[0].get("target", 0) > 0 and dur_to_s(st[0]["duration"]) < 10:
            w.append("First stage jumps instantly to load: no warm-up/ramp (slides: pitfalls).")
    if profile.get("listener") not in LISTENERS:
        w.append(f"Unknown listener '{profile.get('listener')}'. Use one of {list(LISTENERS)}.")
    return w


# ---------------------------------------------------------------- build
def build(spec_path: Path, profile_path: Path, out: Path) -> tuple[str, list[str], list[dict]]:
    spec = json.loads(spec_path.read_text(encoding="utf-8-sig"))
    profile = json.loads(profile_path.read_text(encoding="utf-8-sig"))
    if "think_time_ms" in profile:  # a profile may override think-time (fast functional smoke, isolation tests)
        spec["think_time_ms"] = profile["think_time_ms"]
    data_dir = (spec_path.parent / spec.get("data_dir", ".")).resolve()
    out_dir = out.parent.resolve()
    server = spec["server"]
    on_error = spec.get("on_sample_error", "startnextloop")

    defaults = (f'<ConfigTestElement guiclass="HttpDefaultsGui" testclass="ConfigTestElement" testname="HTTP Request Defaults">'
                f'<elementProp name="HTTPsampler.Arguments" elementType="Arguments" guiclass="HTTPArgumentsPanel" testclass="Arguments">'
                f'<collectionProp name="Arguments.arguments"/></elementProp>'
                f'{prop("string", "HTTPSampler.domain", "${__P(host,%s)}" % server.get("host", "localhost"))}'
                f'{prop("string", "HTTPSampler.port", "${__P(port,%s)}" % server.get("port", 80))}'
                f'{prop("string", "HTTPSampler.protocol", server.get("protocol", "http"))}'
                f'{prop("string", "HTTPSampler.contentEncoding", "UTF-8")}'
                f'{prop("string", "HTTPSampler.connect_timeout", server.get("connect_timeout_ms", 5000))}'
                f'{prop("string", "HTTPSampler.response_timeout", server.get("response_timeout_ms", 30000))}'
                f'</ConfigTestElement><hashTree/>')
    common = defaults + header_manager("JSON headers", spec.get("headers", {"Content-Type": "application/json"}))

    parts = [common]
    # setUp thread groups: one per data file to register/prepare (labels must start with "SETUP")
    for i, su in enumerate(spec.get("setup", []), 1):
        rows = csv_rows(data_dir / su["csv"]["file"])
        threads = int(su.get("threads", 1))
        loops = math.ceil(rows / threads) if rows else 1
        body = csv_dataset({**su["csv"], "recycle": False, "stop_thread": True}, data_dir, out_dir, "shareMode.group")
        body += "".join(step_xml({**st, "think_time_ms": {"min": 0, "max": 0}}, spec) for st in su["steps"])
        parts.append(thread_group("SetupThreadGroup", "SetupThreadGroupGui", f"setUp {i}: {su['csv']['file']} ({rows} rows)",
                                  threads, 1, loops, None, 0, body, "continue"))

    main_body = "".join(csv_dataset(c, data_dir, out_dir, "shareMode.all") for c in spec.get("csv", []))
    main_body += "".join(step_xml(s, spec) for s in spec["steps"])

    groups = []
    if "stages" in profile:
        groups, total = plan_threads(profile["stages"], int(profile.get("max_groups", 24)), int(profile.get("start", 0)))
        for gi, g in enumerate(groups, 1):
            parts.append(thread_group("ThreadGroup", "ThreadGroupGui",
                                      f"{spec['name']} batch {gi:02d}: {g['threads']} VU, start {g['delay']}s (+{g['ramp']}s ramp), stop {g['delay'] + g['duration']}s",
                                      g["threads"], g["ramp"], -1, g["duration"], g["delay"], main_body, on_error))
    else:
        parts.append(thread_group("ThreadGroup", "ThreadGroupGui", f"{spec['name']} ({profile.get('threads', 1)} VU x {profile.get('loops', 1)})",
                                  int(profile.get("threads", 1)), int(profile.get("ramp_s", 0)), int(profile.get("loops", 1)),
                                  None, 0, main_body, on_error))
        total = None
    parts.append(listener(profile.get("listener", "aggregate")))

    comment = (f"Generated by jmeter-perf-testing/build_jmx.py from {spec_path.name} + {profile_path.name}. "
               f"Profile type: {profile.get('type')}. Stages: {json.dumps(profile.get('stages', 'loops'))}. "
               f"SLO: {json.dumps(spec.get('slo', {}))}. {profile.get('rationale', '')}")
    plan_name = profile.get("plan_name") or out.stem
    xml = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<jmeterTestPlan version="1.2" properties="5.0" jmeter="5.6.3"><hashTree>'
           f'<TestPlan guiclass="TestPlanGui" testclass="TestPlan" testname="{x(plan_name)}">'
           f'{prop("string", "TestPlan.comments", comment)}{prop("bool", "TestPlan.functional_mode", False)}'
           f'{prop("bool", "TestPlan.tearDown_on_shutdown", True)}{prop("bool", "TestPlan.serialize_threadgroups", False)}'
           '<elementProp name="TestPlan.user_defined_variables" elementType="Arguments" guiclass="ArgumentsPanel" testclass="Arguments">'
           '<collectionProp name="Arguments.arguments"/></elementProp></TestPlan>'
           f'<hashTree>{"".join(parts)}</hashTree></hashTree></jmeterTestPlan>\n')
    return xml, lint(spec, profile), groups


def main() -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except AttributeError:
        pass
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--spec", required=True, type=Path)
    ap.add_argument("--profile", required=True, type=Path)
    ap.add_argument("--out", required=True, type=Path)
    ap.add_argument("--lint-only", action="store_true")
    a = ap.parse_args()
    xml, warnings, groups = build(a.spec, a.profile, a.out)
    import xml.dom.minidom as md
    md.parseString(xml.encode("utf-8"))  # well-formed check
    for w in warnings:
        print(f"LINT  {w}")
    if groups:
        peak = max(sum(g["threads"] for g in groups if g["delay"] <= t < g["delay"] + g["duration"])
                   for t in range(0, max(g["delay"] + g["duration"] for g in groups) + 1))
        print(f"Load shape: {len(groups)} thread-group batches, peak {peak} VU, "
              f"total {max(g['delay'] + g['duration'] for g in groups)} s")
        for g in groups:
            print(f"  {g['threads']:>4} VU  start {g['delay']:>5}s  ramp {g['ramp']:>4}s  stop {g['delay'] + g['duration']:>5}s")
    if a.lint_only:
        return
    a.out.parent.mkdir(parents=True, exist_ok=True)
    pretty = md.parseString(xml.encode("utf-8")).toprettyxml(indent="  ", encoding="UTF-8").decode("utf-8")
    pretty = "\n".join(line for line in pretty.splitlines() if line.strip())
    a.out.write_text(pretty + "\n", encoding="utf-8")
    print(f"Wrote {a.out}")


if __name__ == "__main__":
    main()
