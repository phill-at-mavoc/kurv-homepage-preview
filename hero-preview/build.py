#!/usr/bin/env python3
"""Builds hero-preview/index.html from ../index.html. Only the hero changes.
Re-run after the homepage changes:  python3 hero-preview/build.py"""
import re, pathlib
here = pathlib.Path(__file__).resolve().parent
src = (here.parent / "index.html").read_text(encoding="utf-8")

SKIP = re.compile(r'^(https?:|//|#|/|mailto:|tel:|data:|javascript:|sms:|\?|\.\./|\{|\')', re.I)
def fix(m):
    attr, q, val = m.group(1), m.group(2), m.group(3)
    if not val or SKIP.match(val):
        return m.group(0)
    return f'{attr}={q}../{val}{q}'
out = re.sub(r'\b(src|href|action|poster)=(["\'])([^"\']*)\2', fix, src)
def fixurl(m):
    q, val = m.group(1), m.group(2)
    if SKIP.match(val) or val.startswith(('"', "'")):
        return m.group(0)
    return f'url({q}../{val}{q})'
out = re.sub(r'url\((["\']?)([^)"\']+)\1\)', fixurl, out)

CSS = (here / "hero-fx.css").read_text(encoding="utf-8")
JS = (here / "hero-fx.js").read_text(encoding="utf-8")
FX = (here / "hero-fx.html").read_text(encoding="utf-8")

out = out.replace("<title>", '<meta name="robots" content="noindex" />\n<title>', 1)
out = out.replace("</head>", "<style>/* hero-preview */\n" + CSS + "</style>\n</head>", 1)
assert out.count('<section class="x-hero">') == 1
out = out.replace('<section class="x-hero">', '<section class="x-hero" data-hp="a">\n' + FX, 1)
out = out.replace("</body>", "<script>/* hero-preview */\n" + JS + "</script>\n</body>", 1)
(here / "index.html").write_text(out, encoding="utf-8")
print("ok", len(CSS) + len(JS) + len(FX), "bytes of hero fx")
