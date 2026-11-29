#!/usr/bin/env python3
"""Baut index.html aus src/. Aufruf: python3 build.py"""
import base64, json, pathlib

R = pathlib.Path(__file__).parent
S = R / "src"
rd = lambda p: (S / p).read_text(encoding="utf-8")

manifest = {
    "name": "Triathlon Xanten 2027", "short_name": "Training", "start_url": ".", "display": "standalone",
    "background_color": "#eceff2", "theme_color": "#13202a",
}
icons = rd("vendor/icons.html")
# Icon aus dem bestehenden Link auch ins Manifest übernehmen
src_icon = icons.split('rel="icon" href="')[1].split('"')[0]
manifest["icons"] = [{"src": src_icon, "sizes": "192x192", "type": "image/png"}]
man = base64.b64encode(json.dumps(manifest, ensure_ascii=False).encode()).decode()

app = "(function(){\n" + rd("vendor/lib.js") + ";\n" + rd("plan.js") + "\n" + rd("app.js") + "\n})();"

html = f"""<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Triathlon Xanten 2027</title><meta name="theme-color" content="#13202a">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Training">
<link rel="manifest" href="data:application/manifest+json;base64,{man}">
{icons}
<style>{rd("vendor/base.css")}{rd("extra.css")}</style></head><body>
<div id="root"></div>
<script>{rd("vendor/react.js")}</script>
<script>{rd("vendor/react-dom.js")}</script>
<script>{app}</script>
</body></html>
"""
(R / "index.html").write_text(html, encoding="utf-8")
print("index.html:", len(html), "Bytes")
