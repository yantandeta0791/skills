"""Check the built site: MkDocs --strict does not validate raw-HTML iframes and links."""
import re
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
CATALOG = ROOT / "catalog-info.yaml"
TECHDOCS = CATALOG.is_file() and "techdocs-ref" in CATALOG.read_text(encoding="utf-8")
VIEWER = 'name="generator" content="archify'

html_files = {p: p.read_text(encoding="utf-8") for p in SITE.rglob("*.html")}
pages = {p: html for p, html in html_files.items() if VIEWER not in html}
assert pages, "no built pages: run mkdocs build first"

embeds = 0
for page, html in pages.items():
    for tag, src in re.findall(r"""<(iframe|a)\b[^>]*\s(?:src|href)=["']([^"']+)""", html):
        url = urlsplit(src)
        if url.netloc:
            continue
        # Links: only the relative ones to a viewer file. MkDocs checks its own page links.
        if tag == "a" and not re.match(r"(\.\./)*diagrams/.+\.html$", url.path):
            continue
        target = (page.parent / url.path).resolve()
        assert target.is_file(), f"{page}: missing diagram {src}"
        if tag == "iframe" and VIEWER in html_files.get(target, ""):
            assert "stylesheets/extra.css" in html, f"{page}: theme CSS is not linked"
            embeds += 1
            # Backstage TechDocs removes the iframe and shows only the image after it.
            image = re.search(re.escape(src) + r"""["'][^>]*>\s*</iframe>\s*<img\b[^>]*\ssrc=["']([^"']+)""", html)
            assert not TECHDOCS or image and (page.parent / image[1]).is_file(), f"{page}: {src} has no PNG"

assert embeds, "no Archify diagram is embedded"
print(f"OK: {len(pages)} pages, {embeds} diagrams")
