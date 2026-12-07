#!/usr/bin/env python3
"""Xuất test case (một hoặc nhiều cases.json) ra Excel .xlsx — không cần openpyxl.

Sheet `Summary`: số case theo API / technique / source / verdict, và (nếu đưa báo cáo
Newman JSON) số case executed / passed / failed. Mỗi API một sheet chi tiết.
Kết quả PASS/FAIL của case = tất cả assertion có tiền tố `[ID]` trong Newman đều đạt.

Ví dụ:
  python cases_to_xlsx.py hw06/ai-draft/api*/cases.json --newman hw06/reports/newman/all.json \
      --out hw06/testcases/23120354_TestCases.xlsx
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import zipfile
from collections import Counter, defaultdict
from pathlib import Path
from xml.sax.saxutils import escape

COLS = [("ID", 14), ("Title", 40), ("Technique", 11), ("Type", 11), ("Source", 9), ("Refs", 18),
        ("Partitions", 14), ("Preconditions", 28), ("Steps / Request", 60), ("Expected", 50), ("Oracle", 40),
        ("AI verdict", 12), ("Audit reason", 40), ("Fix", 36), ("Missed reason", 36), ("Known bug", 14),
        ("Result", 10), ("Failed assertions", 50)]


def col_letter(i: int) -> str:
    s = ""
    i += 1
    while i:
        i, r = divmod(i - 1, 26)
        s = chr(65 + r) + s
    return s


def clean(v) -> str:
    s = "" if v is None else str(v)
    return re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", s)[:32000]


def sheet_xml(rows: list[list], widths: list[int], header: bool = True) -> str:
    out = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
           '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">']
    if header:
        out.append('<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>')
    out.append("<cols>" + "".join(f'<col min="{i+1}" max="{i+1}" width="{w}" customWidth="1"/>' for i, w in enumerate(widths)) + "</cols>")
    out.append("<sheetData>")
    for r, row in enumerate(rows, 1):
        cells = []
        for c, v in enumerate(row):
            ref = f"{col_letter(c)}{r}"
            style = 1 if (header and r == 1) else 2
            if isinstance(v, (int, float)) and not isinstance(v, bool):
                cells.append(f'<c r="{ref}" s="{style}"><v>{v}</v></c>')
            else:
                cells.append(f'<c r="{ref}" s="{style}" t="inlineStr"><is><t xml:space="preserve">{escape(clean(v))}</t></is></c>')
        out.append(f'<row r="{r}">' + "".join(cells) + "</row>")
    out.append("</sheetData>")
    if header and rows:
        out.append(f'<autoFilter ref="A1:{col_letter(len(rows[0]) - 1)}{len(rows)}"/>')
    out.append("</worksheet>")
    return "".join(out)


def write_xlsx(path: Path, sheets: list[tuple[str, str]]) -> None:
    ct = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
          '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">',
          '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
          '<Default Extension="xml" ContentType="application/xml"/>',
          '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>',
          '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>']
    ct += [f'<Override PartName="/xl/worksheets/sheet{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' for i in range(1, len(sheets) + 1)]
    ct.append("</Types>")
    rels = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')
    wb = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>']
    wb += [f'<sheet name="{escape(n[:31])}" sheetId="{i}" r:id="rId{i}"/>' for i, (n, _) in enumerate(sheets, 1)]
    wb.append("</sheets></workbook>")
    wbrels = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">']
    wbrels += [f'<Relationship Id="rId{i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{i}.xml"/>' for i in range(1, len(sheets) + 1)]
    wbrels.append(f'<Relationship Id="rId{len(sheets)+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>')
    styles = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
              '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>'
              '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'
              '<fill><patternFill patternType="solid"><fgColor rgb="FF0B3C49"/><bgColor indexed="64"/></patternFill></fill></fills>'
              '<borders count="2"><border/><border><left style="thin"><color rgb="FFBFBFBF"/></left><right style="thin"><color rgb="FFBFBFBF"/></right>'
              '<top style="thin"><color rgb="FFBFBFBF"/></top><bottom style="thin"><color rgb="FFBFBFBF"/></bottom></border></borders>'
              '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
              '<cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
              '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>'
              '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs>'
              '</styleSheet>')
    path.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", "".join(ct))
        z.writestr("_rels/.rels", rels)
        z.writestr("xl/workbook.xml", "".join(wb))
        z.writestr("xl/_rels/workbook.xml.rels", "".join(wbrels))
        z.writestr("xl/styles.xml", styles)
        for i, (_, xml) in enumerate(sheets, 1):
            z.writestr(f"xl/worksheets/sheet{i}.xml", xml)


def fmt_steps(case: dict) -> str:
    out = []
    for i, s in enumerate(case.get("steps") or [], 1):
        r = s.get("request") or {}
        qq = r.get("query") or {}
        q = "&".join(f"{k}={v}" for k, v in (qq.items() if isinstance(qq, dict) else qq))
        line = f"{i}. {r.get('method', '')} {r.get('path', '')}{'?' + q if q else ''} [auth: {r.get('auth', 'none')}]"
        if r.get("body") is not None:
            line += f" body={json.dumps(r['body'], ensure_ascii=False)}"
        if r.get("raw_body") is not None:
            line += f" raw={r['raw_body']!r}"
        if r.get("repeat"):
            line += f" ×{r['repeat']}"
        if s.get("save"):
            line += f" → save {json.dumps(s['save'], ensure_ascii=False)}"
        out.append(line)
    return "\n".join(out)


def fmt_expected(case: dict) -> str:
    out = []
    for i, s in enumerate(case.get("steps") or [], 1):
        e = s.get("expect") or {}
        parts = [f"status {e.get('status')}"]
        if e.get("schema"):
            parts.append(f"schema {e['schema']}")
        if e.get("max_ms"):
            parts.append(f"< {e['max_ms']} ms")
        for asr in e.get("assert") or []:
            parts.append(f"{asr.get('op')} {asr.get('path', '')} {json.dumps(asr.get('value'), ensure_ascii=False) if 'value' in asr else ''}".strip())
        out.append(f"{i}. " + "; ".join(parts))
    return "\n".join(out)


def load_newman(paths: list[Path]) -> dict[str, dict]:
    res: dict[str, dict] = defaultdict(lambda: {"pass": 0, "fail": 0, "errors": []})
    for p in paths:
        data = json.loads(p.read_text(encoding="utf-8"))
        for ex in data.get("run", {}).get("executions", []):
            for asr in ex.get("assertions") or []:
                m = re.match(r"\[([^\]]+)\]", asr.get("assertion", ""))
                if not m or m.group(1) == "SETUP":
                    continue
                r = res[m.group(1)]
                if asr.get("error"):
                    r["fail"] += 1
                    r["errors"].append(f"{asr['assertion']} — {asr['error'].get('message', '')}")
                else:
                    r["pass"] += 1
    return res


def main() -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8")
        except Exception:
            pass
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cases", type=Path, nargs="+")
    ap.add_argument("--newman", type=Path, action="append", default=[], help="báo cáo Newman JSON (-r json)")
    ap.add_argument("--out", type=Path, required=True)
    a = ap.parse_args()

    results = load_newman(a.newman) if a.newman else {}
    sheets = []
    summary = [["API", "Endpoints", "Total", "AI generated", "Student added", "VALID", "INVALID", "INCOMPLETE",
                "Not audited", "Executed", "Passed", "Failed", "Not run", "Known bugs"]]
    tech_rows = defaultdict(Counter)
    for p in a.cases:
        doc = json.loads(p.read_text(encoding="utf-8"))
        api = doc.get("api", p.stem)
        rows = [[c for c, _ in COLS]]
        cnt = Counter()
        for c in doc.get("cases", []):
            au = c.get("audit") or {}
            r = results.get(c["id"])
            result = "" if not results else ("NOT RUN" if not r else ("FAIL" if r["fail"] else "PASS"))
            cnt["total"] += 1
            cnt[c.get("source", "")] += 1
            if c.get("source") == "AI":
                cnt[au.get("verdict") or "none"] += 1
            if result:
                cnt[result] += 1
            if c.get("known_bug"):
                cnt["bug"] += 1
            tech_rows[api][c.get("technique", "")] += 1
            rows.append([c.get("id"), c.get("title"), c.get("technique"), c.get("type"), c.get("source"),
                         ", ".join(c.get("refs", [])), ", ".join(c.get("partitions", [])), c.get("preconditions", ""),
                         fmt_steps(c), fmt_expected(c), c.get("oracle", ""), au.get("verdict", ""), au.get("reason", ""),
                         au.get("fix", ""), c.get("missed_reason", ""), c.get("known_bug", ""), result,
                         "\n".join(r["errors"][:8]) if r else ""])
        sheets.append((f"{api} cases", sheet_xml(rows, [w for _, w in COLS])))
        executed = cnt["PASS"] + cnt["FAIL"]
        summary.append([api, ", ".join(doc.get("endpoints", [])), cnt["total"], cnt["AI"], cnt["Student"], cnt["VALID"],
                        cnt["INVALID"], cnt["INCOMPLETE"], cnt["none"], executed if results else "", cnt["PASS"] if results else "",
                        cnt["FAIL"] if results else "", cnt["NOT RUN"] if results else "", cnt["bug"]])
    if len(summary) > 2:
        tot = ["TOTAL", ""] + [sum(r[i] for r in summary[1:] if isinstance(r[i], int)) for i in range(2, len(summary[0]))]
        summary.append(tot)
    techs = sorted({t for c in tech_rows.values() for t in c})
    summary += [[], ["Technique"] + list(tech_rows)]
    summary += [[t] + [tech_rows[api][t] for api in tech_rows] for t in techs]
    sheets.insert(0, ("Summary", sheet_xml(summary, [16, 40] + [12] * 12)))
    write_xlsx(a.out, sheets)
    print(f"xlsx: {a.out} — {len(sheets) - 1} API sheet(s)", file=sys.stderr)
    for r in summary[: len(a.cases) + 2]:
        print(" | ".join(str(x) for x in r), file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
