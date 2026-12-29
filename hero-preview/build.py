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
ROADS = [  # stylised London roads, viewBox 1440x800, routed around the headline block; 1 = tail-light (red)
    ("M-40 700 C 200 690, 360 640, 560 680 S 900 760, 1100 650 S 1330 470, 1500 500", 1),
    ("M-60 150 C 160 170, 330 120, 520 170 S 760 300, 900 260 S 1200 160, 1500 210", 0),
    ("M770 -40 C 740 160, 820 300, 760 430 S 700 640, 760 860", 1),
    ("M980 -40 C 940 140, 1040 260, 1000 420 S 860 680, 900 860", 0),
    ("M-40 40 C 260 70, 520 0, 760 60 S 1180 120, 1500 40", 1),
    ("M1500 720 C 1240 700, 1100 760, 860 700 S 420 740, -40 770", 0),
    ("M1180 -40 C 1240 120, 1180 300, 1300 400 S 1420 600, 1480 860", 1),
]
SVG = ('<div class="hp-b__stage"><svg width="1440" height="800" viewBox="0 0 1440 800" focusable="false">'
       '<g class="hp-b__roads" fill="none">' + "".join(f'<path d="{d}"/>' for d,_ in ROADS) + '</g></svg>'
       + "".join(f'<i class="hp-car g{i+1}{" t" if t else ""}" style="offset-path:path(\'{d}\')"></i>' for i,(d,t) in enumerate(ROADS))
       + '</div>')
FX = FX.replace("{{SVG}}", SVG)

out = out.replace("<title>", '<meta name="robots" content="noindex" />\n<title>', 1)
out = out.replace("</head>", "<style>/* hero-preview */\n" + CSS + "</style>\n</head>", 1)
assert out.count('<section class="x-hero">') == 1
out = out.replace('<section class="x-hero">', '<section class="x-hero" data-hp="a">\n' + FX, 1)
out = out.replace("</body>", "<script>/* hero-preview */\n" + JS + "</script>\n</body>", 1)
(here / "index.html").write_text(out, encoding="utf-8")
print("ok", len(CSS) + len(JS) + len(FX), "bytes of hero fx")
