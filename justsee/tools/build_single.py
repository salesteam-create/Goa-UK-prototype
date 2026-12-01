#!/usr/bin/env python3
"""Bundle the Justsee prototype (home + product page) into ONE self-contained HTML file.

Everything is inlined: CSS, JS, Google Fonts (woff2), logo, product/brand images and videos.
Both pages live in the same file; product pages are reached with  #product=<id>.

Usage (from the justsee/ folder):  python3 tools/build_single.py [output.html]
"""
import base64, io, json, re, sys, urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "dist" / "justsee-single-file.html"
FONT_CSS = ("https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700"
            "&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap")
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
MIME = {".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".mp4": "video/mp4"}


def read(p):
    return (ROOT / p).read_text(encoding="utf-8")


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def asset_bytes(rel):
    """Return (mime, bytes); recompress images so the single file stays a sensible size."""
    path = ROOT / rel
    ext = path.suffix.lower()
    data = path.read_bytes()
    if ext == ".webp":
        im = Image.open(io.BytesIO(data))
        max_w = 1000 if "/products/" in rel else 1600
        if im.width > max_w:
            im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=80, method=6)
        if buf.tell() < len(data):
            data = buf.getvalue()
    return MIME[ext], data


def inline_fonts():
    css = fetch(FONT_CSS).decode()
    blocks = re.findall(r"/\* ([\w-]+) \*/\s*(@font-face\s*{[^}]*})", css)
    out = []
    for subset, block in blocks:
        if subset not in ("latin", "latin-ext"):
            continue
        url = re.search(r"url\((https://[^)]+\.woff2)\)", block).group(1)
        b64 = base64.b64encode(fetch(url)).decode()
        out.append(block.replace(url, f"data:font/woff2;base64,{b64}"))
    return "\n".join(out)


def rewrite_links(s):
    s = re.sub(r"product\.html\?id=", "#product=", s)
    s = s.replace("product.html#faq", "#product=gi37-valencia-dusk&faq")
    s = re.sub(r"index\.html(#[\w-]+)", r"\1", s)
    s = s.replace('href="index.html"', 'href="#home"')
    return s


def js_assets(s):
    """Turn literal asset paths in JS into A('path') lookups (resolved to blob URLs at runtime)."""
    s = re.sub(r"`(assets/products/\$\{h\}/\w+\.webp)`", r"A(`\1`)", s)
    s = re.sub(r"'(assets/[\w/.-]+)'", r"A('\1')", s)
    s = re.sub(r'="(assets/[\w/.-]+)"', r"=\"${A('\1')}\"", s)
    return s


def main_of(html):
    return re.search(r"<main>(.*)</main>", html, re.S).group(1)


def build():
    index, product = read("index.html"), read("product.html")
    css = read("css/style.css")
    data_js = js_assets(read("js/data.js"))
    main_js = js_assets(rewrite_links(read("js/main.js")))
    home_js = js_assets(rewrite_links(read("js/home.js"))).replace("JS_boot(function () {", "window.__home = (function () {", 1)
    prod_js = js_assets(rewrite_links(read("js/product.js"))).replace("JS_boot(function () {", "window.__product = (function () {", 1)
    prod_js = prod_js.replace("new URLSearchParams(location.search).get('id')", "(location.hash.match(/product=([\\w-]+)/) || [])[1]")
    prod_js = prod_js.replace("location.hash === '#faq'", "/faq/.test(location.hash)")
    prod_js = re.sub(r"if \(document\.referrer[^)]*\)[^)]*\) \{", "if (false) {", prod_js)

    home_main = rewrite_links(main_of(index))
    prod_main = rewrite_links(main_of(product))

    # every asset referenced anywhere
    refs = set()
    for src in (home_main, prod_main, data_js, main_js, home_js, prod_js):
        refs |= set(re.findall(r"assets/[\w/.-]+\.(?:webp|jpg|png|svg|mp4)", src))
    prod_ids = re.findall(r"id: '([\w-]+)'", read("js/data.js"))
    for pid in prod_ids:
        for k in ("front", "perspective", "side", "back", "male", "female"):
            refs.add(f"assets/products/{pid}/{k}.webp")
    refs = {r for r in refs if "${" not in r}
    missing = [r for r in refs if not (ROOT / r).exists()]
    if missing:
        raise SystemExit(f"Missing assets: {missing}")

    assets = {}
    total = 0
    for r in sorted(refs):
        mime, b = asset_bytes(r)
        total += len(b)
        assets[r] = [mime, base64.b64encode(b).decode()]
    print(f"{len(assets)} assets, {total / 1e6:.1f} MB before base64")

    logo_svg = (ROOT / "assets/logo.svg").read_text()
    favicon = "data:image/svg+xml;base64," + base64.b64encode(logo_svg.encode()).decode()

    runtime = r"""
window.__ASSETS = %s;
(function () {
  var cache = {};
  window.A = function (p) {
    if (cache[p]) return cache[p];
    var a = window.__ASSETS[p];
    if (!a) return p;
    var bin = atob(a[1]), n = bin.length, u = new Uint8Array(n);
    for (var i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
    return (cache[p] = URL.createObjectURL(new Blob([u], { type: a[0] })));
  };
})();
""" % json.dumps(assets, separators=(",", ":"))

    router = r"""
(function () {
  var isP = function (h) { return /^#product=/.test(h); };
  var route = function (h) { return isP(h) ? 'p:' + ((h.match(/product=([\w-]+)/) || [])[1]) : 'home'; };
  var current = route(location.hash);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var tpl = document.getElementById(isP(location.hash) ? 'tpl-product' : 'tpl-home');
  var main = document.createElement('main');
  main.innerHTML = tpl.innerHTML.replace(/assets\/[\w\/.-]+\.(?:webp|jpg|png|svg|mp4)/g, function (p) { return A(p); });
  document.getElementById('site-header').after(main);
  JS_boot(isP(location.hash) ? window.__product : window.__home);
  if (!location.hash || isP(location.hash) || location.hash === '#home') window.scrollTo(0, 0);
  window.addEventListener('hashchange', function () {
    if (route(location.hash) !== current) location.reload();
  });
})();
"""

    title = re.search(r"<title>(.*?)</title>", index).group(1)
    desc = re.search(r'<meta name="description" content="([^"]*)">', index).group(1)
    html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="icon" href="{favicon}" type="image/svg+xml">
<style>
{inline_fonts()}
{css}
</style>
</head>
<body>
<header id="site-header"></header>
<template id="tpl-home">{home_main}</template>
<template id="tpl-product">{prod_main}</template>
<footer id="site-footer"></footer>
<script>{runtime}</script>
<script>{data_js}</script>
<script>{main_js}</script>
<script>{home_js}</script>
<script>{prod_js}</script>
<script>{router}</script>
</body>
</html>
"""
    leftovers = re.findall(r"(?<![\w(`'])(?:product|index)\.html", html)
    if leftovers:
        raise SystemExit(f"Unrewritten page links remain: {leftovers[:5]}")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(html, encoding="utf-8")
    print(f"Wrote {OUT} ({OUT.stat().st_size / 1e6:.1f} MB)")


if __name__ == "__main__":
    build()
