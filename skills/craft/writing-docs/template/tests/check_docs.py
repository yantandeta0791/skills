"""Check the built site: MkDocs --strict does not validate raw-HTML iframe targets."""
import re
from pathlib import Path
from urllib.parse import urlsplit

SITE = Path(__file__).resolve().parent.parent / "site"
VIEWER = 'name="generator" content="archify'

html_files = {p: p.read_text(encoding="utf-8") for p in SITE.rglob("*.html")}
pages = {p: html for p, html in html_files.items() if VIEWER not in html}
assert pages, "no built pages: run mkdocs build first"

embeds = 0
for page, html in pages.items():
    assert "stylesheets/extra.css" in html, f"{page}: theme CSS is not linked"
    for src in re.findall(r'<iframe[^>]*\ssrc="([^"]+)"', html):
        url = urlsplit(src)
        if url.netloc:
            continue
        target = (page.parent / url.path).resolve()
        assert target.is_file(), f"{page}: missing diagram {src}"
        assert VIEWER in html_files.get(target, ""), f"{target}: not an Archify viewer"
        embeds += 1

assert embeds, "no Archify diagram is embedded"
print(f"OK: {len(pages)} pages, {embeds} diagrams")
