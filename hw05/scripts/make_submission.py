"""Builds GIT_COMMIT_LOG.txt and the submission zip for HW05.

    python hw05/scripts/make_submission.py --grade 089

Zip name: 23120354_HW05_AI_Performance_<grade>.zip (3-digit self-assessed grade), written next to the repo root's parent
(../ of eshop-sut) so it is never committed. Large .jtl files are included in full (never truncated); if the zip exceeds
the Moodle per-file limit the script also writes the heavy parts as separate zips (see --limit-mb).
"""
from __future__ import annotations
import argparse, subprocess, sys, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HW = ROOT / "hw05"
SID = "23120354"
sys.stdout.reconfigure(encoding="utf-8")

ap = argparse.ArgumentParser()
ap.add_argument("--grade", default="089")
ap.add_argument("--since", default="2026-11-28")
ap.add_argument("--limit-mb", type=float, default=20.0)
a = ap.parse_args()

# ---- Git commit log (text) -------------------------------------------------------------------------------------------
log = subprocess.run(["git", "log", "--reverse", f"--since={a.since}", "--date=iso", "--format=%h | %ad | %an | %s"],
                     cwd=ROOT, capture_output=True, text=True, encoding="utf-8").stdout
branch = subprocess.run(["git", "rev-parse", "--abbrev-ref", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
head = [f"HW05 Performance Testing - Git commit log ({SID})", f"Repository: https://github.com/minhthang2k5/eshop-sut   Branch: {branch}",
        f"Commits since {a.since} (one commit per step: skill, data, each scenario, bug report, Task 2, Task 3, reports)",
        "Format: hash | date | author | subject", "-" * 100]
(HW / "GIT_COMMIT_LOG.txt").write_text("\n".join(head) + "\n" + log, encoding="utf-8")
print("commits:", len(log.splitlines()))

# ---- Zip -------------------------------------------------------------------------------------------------------------
INCLUDE = ["Main_Report.md", "Main_Report.pdf", "README.md", "AI_Audit_Report.md", "AI_Audit_Report.pdf", "AI_Critique.md", "AI_Critique.pdf",
           "AI_Use_Disclosure_Form.md", "AI_Use_Disclosure_Form.pdf", "AI_Privacy_Checklist.md", "AI_Privacy_Checklist.pdf",
           "Bug_Report.md", "Bug_Report.pdf", "GIT_COMMIT_LOG.txt", "Link_video_demo.txt", "scope.md", "PLAN.md", "RUN_GUIDE.md",
           "test-plans", "data", "design", "review", "ai-draft", "analysis", "ci-proposal", "presentation", "scripts", "skills", "evidence",
           "bug-evidence", "ai-audit", "demo-skill-quick",
           "results/jtl", "results/html", "results/analysis", "results/monitor", "results/logs"]
SKIP_PARTS = {"__pycache__", "node_modules", ".gitkeep"}
# keeps the zip under the Moodle 20 MB limit; all of it stays in the Git repository
SKIP_PREFIX = ("ci-proposal/demo/results", "ai-audit/sessions", "demo-skill-quick/results", "results/html/23120354_Soak_20261201")
files = []
for item in INCLUDE:
    p = HW / item
    if p.is_file(): files.append(p)
    elif p.is_dir(): files += [f for f in p.rglob("*") if f.is_file() and not (SKIP_PARTS & set(f.parts))]
    else: print("missing:", item)
files = [f for f in files if not f.relative_to(HW).as_posix().startswith(SKIP_PREFIX)]
heavy = [f for f in files if f.suffix == ".jtl" and f.name.startswith(SID)]
out = ROOT.parent / f"{SID}_HW05_AI_Performance_{a.grade}.zip"

def write(path, fs, prefix=""):
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for f in fs: z.write(f, prefix + f.relative_to(HW).as_posix())
    return path.stat().st_size / 1e6

mb = write(out, files)
print(f"{out.name}: {mb:.1f} MB, {len(files)} files")
if mb > a.limit_mb:
    out.unlink()
    rest = [f for f in files if f not in heavy]
    mb1 = write(out, rest)
    print(f"over {a.limit_mb} MB -> main zip without .jtl: {mb1:.1f} MB")
    for f in heavy:
        zp = ROOT.parent / f"{SID}_HW05_jtl_{f.stem.split('_')[1]}.zip"
        print(f"{zp.name}: {write(zp, [f], 'results/jtl/'):.1f} MB")
