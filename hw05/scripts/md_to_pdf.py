"""Markdown -> HTML (marked + mermaid from CDN) for printing to PDF with headless Edge. Needs internet.

    python hw05/scripts/md_to_pdf.py hw05/Main_Report.md out.html
    msedge --headless=new --no-pdf-header-footer --virtual-time-budget=30000 --print-to-pdf=hw05/Main_Report.pdf file:///<abs path>/out.html
"""
import json, sys
from pathlib import Path
src, out = Path(sys.argv[1]), Path(sys.argv[2])
md = src.read_text(encoding="utf-8")
html = """<!doctype html><html><head><meta charset="utf-8"><title>HW05</title>
<style>body{font-family:'Segoe UI',Arial,sans-serif;font-size:11pt;line-height:1.45;margin:0 8px}
table{border-collapse:collapse;margin:8px 0;font-size:9.5pt}th,td{border:1px solid #999;padding:3px 6px;vertical-align:top}th{background:#eee}
code{background:#f3f3f3;padding:0 3px;font-size:9.5pt}pre{background:#f6f6f6;padding:8px;overflow:auto;white-space:pre-wrap}
blockquote{border-left:4px solid #bbb;margin-left:0;padding-left:10px;color:#444}h1,h2{page-break-after:avoid}.mermaid{text-align:center;page-break-inside:avoid}
a{color:#0645ad;text-decoration:none}</style>
<script src="https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js"></script></head><body><div id="c"></div>
<script>
const md = %s;
const r = new marked.Renderer(); const oc = r.code.bind(r);
r.code = function(code, lang){ const c = (typeof code==='object')?code.text:code; const l=(typeof code==='object')?code.lang:lang;
  if(l==='mermaid') return '<pre class="mermaid">'+c.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</pre>'; return oc(code, lang); };
document.getElementById('c').innerHTML = marked.parse(md, {renderer: r, gfm: true});
mermaid.initialize({startOnLoad:false, theme:'default', flowchart:{htmlLabels:true}});
mermaid.run({querySelector:'.mermaid'}).then(()=>{document.title='READY'});
</script></body></html>""" % json.dumps(md)
out.write_text(html, encoding="utf-8")
