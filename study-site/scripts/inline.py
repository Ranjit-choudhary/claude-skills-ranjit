#!/usr/bin/env python3
"""Inline the kit into a page: python3 inline.py page.html out.html
Replaces /*KIT_CSS*/ and /*KIT_JS*/ with assets/kit.css and assets/kit.js, and warns about leftover {{placeholders}}."""
import pathlib, re, sys
A = pathlib.Path(__file__).resolve().parent.parent / 'assets'
src, out = sys.argv[1], sys.argv[2]
html = pathlib.Path(src).read_text(encoding='utf-8')
html = html.replace('/*KIT_CSS*/', (A / 'kit.css').read_text(encoding='utf-8'))
html = html.replace('/*KIT_JS*/', (A / 'kit.js').read_text(encoding='utf-8'))
pathlib.Path(out).write_text(html, encoding='utf-8')
left = sorted(set(re.findall(r'\{\{[^}]{1,60}\}\}', html)))
print(f'wrote {out} ({len(html)//1024} KB)' + (f' · {len(left)} placeholders left: {left[:8]}' if left else ''))
