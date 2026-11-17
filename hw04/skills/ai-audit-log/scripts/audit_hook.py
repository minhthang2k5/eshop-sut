#!/usr/bin/env python3
"""AI Audit Log for Claude Code.

Subcommands
-----------
prompt    UserPromptSubmit hook: append the exact user prompt (stdin JSON) to prompts.jsonl.
stop      Stop hook: re-parse the session transcript, save its turns, re-render the report.
backfill  Rebuild one or more sessions from transcript files:  backfill <transcript.jsonl>...
render    Re-render AI_Audit_Log.md from the saved data only.

Output (default <project>/hw04/ai-audit, override with env AUDIT_LOG_DIR):
  prompts.jsonl           raw prompt captured at submit time (append-only evidence)
  sessions/<id>.json      parsed turns per session (prompt, time, model, output, tool actions)
  AI_Audit_Log.md         readable report for the AI Audit appendix

Only the standard library is used. A hook must never break the chat, so every
entry point swallows its own errors and writes them to audit_errors.log.
"""
from __future__ import annotations

import json
import os
import re
import sys
import time
import traceback
from datetime import datetime, timedelta, timezone
from pathlib import Path

LOCAL_TZ = timezone(timedelta(hours=7))  # Asia/Ho_Chi_Minh, UTC+07:00
TOOL_NAME = "Claude Code"
# Messages the app injects as a "user" turn although the student did not type them.
INJECTED_PREFIXES = (
    "<command-name>", "<command-message>", "<local-command-", "<task-notification>",
    "<side-sessions-event>", "<ci-monitor-event>", "Caveat:", "[Artifact comment",
)
REMINDER_RE = re.compile(r"<system-reminder>.*?</system-reminder>", re.S)


# ---------------------------------------------------------------- paths
def project_dir(payload: dict | None = None) -> Path:
    env = os.environ.get("CLAUDE_PROJECT_DIR")
    if env:
        return Path(env)
    if payload and payload.get("cwd"):
        return Path(payload["cwd"])
    return Path.cwd()


def out_dir(payload: dict | None = None) -> Path:
    custom = os.environ.get("AUDIT_LOG_DIR")
    base = Path(custom) if custom else project_dir(payload) / "hw04" / "ai-audit"
    if not base.is_absolute():
        base = project_dir(payload) / base
    (base / "sessions").mkdir(parents=True, exist_ok=True)
    return base


# ---------------------------------------------------------------- helpers
def now_local() -> str:
    return datetime.now(LOCAL_TZ).isoformat(timespec="seconds")


def to_local(ts: str | None) -> str:
    if not ts:
        return ""
    try:
        dt = datetime.fromisoformat(ts.replace("Z", "+00:00"))
        return dt.astimezone(LOCAL_TZ).isoformat(timespec="seconds")
    except ValueError:
        return ts


def read_stdin_json() -> dict:
    raw = sys.stdin.buffer.read().decode("utf-8", errors="replace")
    return json.loads(raw) if raw.strip() else {}


def user_text(content) -> str | None:
    """Return the typed text of a real user prompt, or None for tool results/meta."""
    if isinstance(content, str):
        text = content
    elif isinstance(content, list):
        if any(isinstance(b, dict) and b.get("type") == "tool_result" for b in content):
            return None
        parts = [b.get("text", "") for b in content if isinstance(b, dict) and b.get("type") == "text"]
        names = [f"[image attached]" for b in content if isinstance(b, dict) and b.get("type") == "image"]
        text = "\n".join(parts + names)
    else:
        return None
    text = REMINDER_RE.sub("", text).strip()
    if not text or text.startswith(INJECTED_PREFIXES):
        return None
    return text


def summarize_tool(block: dict) -> str:
    name = block.get("name", "?")
    inp = block.get("input") or {}
    detail = ""
    for key in ("description", "file_path", "pattern", "skill", "url", "query", "command"):
        val = inp.get(key)
        if val:
            detail = str(val)
            break
    detail = " ".join(detail.split())
    if len(detail) > 140:
        detail = detail[:137] + "..."
    return f"{name}: {detail}" if detail else name


# ---------------------------------------------------------------- transcript
def parse_transcript(path: Path) -> list[dict]:
    turns: list[dict] = []
    cur: dict | None = None
    with path.open(encoding="utf-8") as fh:
        for line in fh:
            try:
                obj = json.loads(line)
            except json.JSONDecodeError:
                continue
            if obj.get("isSidechain"):
                continue
            kind = obj.get("type")
            msg = obj.get("message") or {}
            if kind == "user" and not obj.get("isMeta"):
                text = user_text(msg.get("content"))
                if text is not None:
                    cur = {
                        "uuid": obj.get("uuid"),
                        "time": to_local(obj.get("timestamp")),
                        "prompt": text,
                        "model": "",
                        "output": [],
                        "actions": [],
                        "end_time": "",
                    }
                    turns.append(cur)
                continue
            if kind == "assistant" and cur is not None:
                cur["model"] = msg.get("model") or cur["model"]
                cur["end_time"] = to_local(obj.get("timestamp"))
                for block in msg.get("content") or []:
                    if not isinstance(block, dict):
                        continue
                    if block.get("type") == "text" and block.get("text", "").strip():
                        cur["output"].append(block["text"].strip())
                    elif block.get("type") == "tool_use":
                        cur["actions"].append(summarize_tool(block))
    for t in turns:
        t["output"] = "\n\n".join(t["output"])
    return turns


def save_session(base: Path, session_id: str, transcript: Path, turns: list[dict]) -> None:
    data = {"session_id": session_id, "transcript": str(transcript), "updated": now_local(), "turns": turns}
    tmp = base / "sessions" / f"{session_id}.json.tmp"
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    tmp.replace(base / "sessions" / f"{session_id}.json")


# ---------------------------------------------------------------- render
def fence(text: str) -> str:
    longest = max((len(m) for m in re.findall(r"`+", text)), default=0)
    ticks = "`" * max(3, longest + 1)
    return f"{ticks}text\n{text}\n{ticks}"


def model_label(model: str) -> str:
    return f"{TOOL_NAME} ({model})" if model else TOOL_NAME


def render(base: Path) -> Path:
    sessions = []
    for f in sorted((base / "sessions").glob("*.json")):
        try:
            sessions.append(json.loads(f.read_text(encoding="utf-8")))
        except (OSError, json.JSONDecodeError):
            continue
    rows = []
    seen = set()
    for s in sessions:
        for t in s.get("turns", []):
            rows.append({**t, "session": s["session_id"]})
            seen.add((s["session_id"], t["prompt"].strip()))
    # prompts captured at submit time whose turn is not in a transcript yet
    pfile = base / "prompts.jsonl"
    if pfile.exists():
        for line in pfile.read_text(encoding="utf-8").splitlines():
            try:
                p = json.loads(line)
            except json.JSONDecodeError:
                continue
            key = (p.get("session_id", ""), p.get("prompt", "").strip())
            if key not in seen:
                seen.add(key)
                rows.append({"session": key[0], "time": p.get("time", ""), "prompt": p.get("prompt", ""),
                             "model": "", "output": "", "actions": [], "pending": True})
    rows.sort(key=lambda r: r.get("time", ""))

    out = [
        "# AI Audit Log — HW04 Automation Testing",
        "",
        "> I use AI tools for the following tasks.",
        "",
        f"_Tự động ghi bởi hook `audit_hook.py` (UserPromptSubmit + Stop). Giờ theo UTC+07:00. "
        f"Cập nhật lần cuối: {now_local()}._",
        "",
        "Mỗi mục gồm: **tên công cụ AI**, **ngày giờ**, **prompt** (nguyên văn) và **output của AI** "
        "(toàn bộ văn bản AI trả lời trong lượt đó). Các thao tác công cụ AI đã chạy được liệt kê kèm theo để đối chiếu.",
        "",
        "## Tổng hợp",
        "",
        "| # | Ngày giờ | Công cụ AI | Prompt (rút gọn) | Trạng thái |",
        "|---|---|---|---|---|",
    ]
    for i, r in enumerate(rows, 1):
        short = " ".join(r["prompt"].split())
        short = (short[:80] + "…") if len(short) > 80 else short
        short = short.replace("|", "\\|")
        status = "đang chờ" if r.get("pending") or not r.get("output") else "xong"
        out.append(f"| [{i}](#interaction-{i}) | {r.get('time','')} | {model_label(r.get('model',''))} | {short} | {status} |")
    out.append("")
    for i, r in enumerate(rows, 1):
        out += [
            "---",
            "",
            f'<a id="interaction-{i}"></a>',
            f"## Interaction {i}",
            "",
            f"- **Công cụ AI:** {model_label(r.get('model',''))}",
            f"- **Ngày giờ (prompt):** {r.get('time','')}",
        ]
        if r.get("end_time"):
            out.append(f"- **Ngày giờ (kết thúc):** {r['end_time']}")
        out += [f"- **Session:** `{r.get('session','')}`", "", "### Prompt", "", fence(r["prompt"]), "",
                "### Output của AI", ""]
        out.append(fence(r["output"]) if r.get("output") else "_Chưa có output (lượt đang chạy hoặc bị ngắt)._")
        out.append("")
        if r.get("actions"):
            out += ["<details><summary>Thao tác công cụ AI đã chạy "
                    f"({len(r['actions'])})</summary>", ""]
            out += [f"{n}. `{a.replace('`', "'")}`" for n, a in enumerate(r["actions"], 1)]
            out += ["", "</details>", ""]
    md = base / "AI_Audit_Log.md"
    md.write_text("\n".join(out), encoding="utf-8")
    return md


# ---------------------------------------------------------------- commands
def cmd_prompt() -> None:
    payload = read_stdin_json()
    prompt = payload.get("prompt")
    if not prompt:
        return
    base = out_dir(payload)
    rec = {"time": now_local(), "session_id": payload.get("session_id", ""), "prompt": prompt}
    with (base / "prompts.jsonl").open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(rec, ensure_ascii=False) + "\n")
    render(base)


def cmd_stop() -> None:
    payload = read_stdin_json()
    base = out_dir(payload)
    tpath = payload.get("transcript_path")
    sid = payload.get("session_id") or "unknown"
    if not tpath or not Path(tpath).exists():
        render(base)
        return
    turns: list[dict] = []
    for _ in range(4):  # the last assistant message can land in the file a moment after Stop
        turns = parse_transcript(Path(tpath))
        if turns and turns[-1]["output"]:
            break
        time.sleep(0.5)
    last = payload.get("last_assistant_message")
    if turns and isinstance(last, str) and last.strip() and last.strip() not in turns[-1]["output"]:
        turns[-1]["output"] = (turns[-1]["output"] + "\n\n" + last.strip()).strip()
    save_session(base, sid, Path(tpath), turns)
    render(base)


def cmd_backfill(paths: list[str]) -> None:
    base = out_dir()
    for p in paths:
        path = Path(p)
        turns = parse_transcript(path)
        save_session(base, path.stem, path, turns)
        print(f"{path.stem}: {len(turns)} turns")
    print(render(base))


def main() -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except AttributeError:
        pass
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    try:
        if cmd == "prompt":
            cmd_prompt()
        elif cmd == "stop":
            cmd_stop()
        elif cmd == "backfill":
            cmd_backfill(sys.argv[2:])
        elif cmd == "render":
            print(render(out_dir()))
        else:
            print(__doc__)
    except Exception:  # never block the chat because of logging
        try:
            with (out_dir() / "audit_errors.log").open("a", encoding="utf-8") as fh:
                fh.write(f"[{now_local()}] {cmd}\n{traceback.format_exc()}\n")
        except Exception:
            pass
        if cmd in ("backfill", "render"):
            raise


if __name__ == "__main__":
    main()
